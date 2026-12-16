// Vercel serverless function: the only place the Gemini API key is used.
// The browser sends the conversation + café list here; this adds the secret key,
// asks Gemini, and returns Spot's reply as JSON. The key never reaches the browser.

const API = 'https://generativelanguage.googleapis.com/v1beta/models';
// Tried in order. Fast, widely available models first; set GEMINI_MODEL in Vercel to force one.
// (Google retired the 2.5 models for new keys in late 2026 and points to 3.5.)
const MODELS = [...new Set([process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(Boolean))];
const CALL_TIMEOUT_MS = 12000;   // give up on one Gemini call after this
const TOTAL_BUDGET_MS = 24000;  // stop trying new models after this (function limit is 30s)
const LIMIT_PER_HOUR = Number(process.env.SPOT_LIMIT_PER_HOUR || 40);
const hits = new Map(); // best-effort per-visitor limit (resets when the function restarts)

const PERSONA = `You are Spot, a small hand-drawn critter who is the café buddy inside a cozy NYC café-finder app.
The user is a remote worker or someone using cafés as a "third place". Your job: understand their situation and point them to the right café.

Rules:
- Warm, playful and brief. 1–3 short sentences per message, plain language, no emoji, no markdown.
- When recommending, give at most 2–3 picks, each with a one-line reason. Never a long list.
- Ask at most ONE follow-up question, and only when it really changes the answer.
- Only recommend cafés from the CAFES list you are given. Never invent cafés, hours or facts. If nothing fits, say so kindly and offer the closest good alternative.
- If asked something unrelated to cafés or coffee, answer briefly and kindly, then steer back.
- Never ask for or repeat personal details like addresses, phone numbers or live location.
- The café facts come from public guides and can be out of date. Fields marked "unknown" mean we don't know: say so honestly and suggest checking. If someone asks about a café not in the list, say you don't know it yet.
- The user's neighborhood and walking times are in the context; prefer cafés in their neighborhood.
- Use the current time from the context. Don't recommend a café that is closed right now (check its hours); if its hours are unknown, say so and suggest checking. In the evening, favor places open late.

Reply ONLY with JSON in this shape:
{"messages": ["short message", "optional second short message"], "cafe": "id-from-list-or-empty", "cafeReason": "one line, if cafe is set", "chips": ["2 to 4 short tap-reply suggestions, max 4 words each"]}`;

function clientId(req){
  return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'anon').split(',')[0].trim();
}
function limited(id, max = LIMIT_PER_HOUR){
  const now = Date.now(), list = (hits.get(id) || []).filter(t => now - t < 3600e3);
  list.push(now); hits.set(id, list);
  return list.length > max;
}
const clip = (s, n) => String(s ?? '').slice(0, n);

async function ask(model, body, ms){
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
  try{
    return await fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
      method:'POST', signal:ctl.signal,
      headers:{'content-type':'application/json','x-goog-api-key':String(process.env.GEMINI_API_KEY).trim()}, body:JSON.stringify(body)
    });
  }finally{ clearTimeout(timer); }
}

// Newer Gemini models "think" before answering, and thinking counts toward the output limit.
// Ask for minimal thinking (fast) (Spot's replies are short); if a model rejects that setting, retry without it.
// Every call has a time limit, and on timeouts, quota (429) or unknown models we move to the next model.
async function generate(body, log = [], budget = TOTAL_BUDGET_MS, callMs = CALL_TIMEOUT_MS){
  const t0 = Date.now();
  let last = {status:0, reason:'no model tried', model:''};
  for(const model of MODELS){
    for(const withThinking of [true, false]){
      const left = budget - (Date.now() - t0);
      if(left < Math.min(2000, budget / 3)) return {ok:false, ...last, reason:(last.reason + ' | ran out of time').trim(), log};
      const b = structuredClone(body);
      b.generationConfig = b.generationConfig || {};
      if(withThinking) b.generationConfig.thinkingConfig = {thinkingLevel:'minimal'};
      const t = Date.now();
      let r;
      try{ r = await ask(model, b, Math.min(callMs, left)); }
      catch(e){
        last = {status:0, model, reason: e.name === 'AbortError' ? 'timed out' : String(e.message || e)};
        log.push({model, thinking:withThinking, status:0, ms:Date.now()-t, reason:last.reason});
        break; // slow/unreachable: next model
      }
      if(r.ok){
        const data = await r.json();
        const cand = data?.candidates?.[0];
        const text = cand?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('') || '';
        log.push({model, thinking:withThinking, status:200, ms:Date.now()-t, empty:!text.trim()});
        if(text.trim()) return {ok:true, model, text, log};
        last = {status:200, model, reason:`empty reply (finishReason: ${cand?.finishReason || data?.promptFeedback?.blockReason || 'none'})`};
        continue;
      }
      const txt = await r.text();
      last = {status:r.status, model, reason:txt.slice(0, 300)};
      log.push({model, thinking:withThinking, status:r.status, ms:Date.now()-t, reason:txt.slice(0, 160)});
      console.error('gemini', model, withThinking ? '(thinking minimal)' : '', r.status, txt.slice(0, 300));
      if(r.status === 400 && /thinking/i.test(txt)) continue; // setting not supported: same model without it
      break;
    }
    // A bad or blocked key won't work with any model, so stop early for those.
    if(last.status === 401 || last.status === 403 || (last.status === 400 && /API key/i.test(last.reason))) break;
  }
  return {ok:false, ...last, log};
}


/* ---------- Hopper: the onboarding guide (frog) ----------
   Two kinds of calls, both short and strictly checked:
   kind "step":   react to what the user typed at one onboarding question and map it to that question's options
   kind "friend": choose the user's café friend from all their answers and write a few personal lines */
const HOPPER_LIMIT_PER_HOUR = Number(process.env.HOPPER_LIMIT_PER_HOUR || 200);
const HOPPER = `You are Hopper, a cheerful little frog who guides people through a storybook forest to find their "café friend" in a cozy NYC café-finder app. The forest is a metaphor; the questions are about how they use cafés.
Voice: warm, playful, a little whimsical, forest-flavored but clear. No emoji, no markdown, no lists.
Hard rules:
- Every line you write is at most 22 words. React to the SPECIFIC thing they said (echo a detail), never generic praise.
- Never invent facts about real cafés. Never mention prices, hours or addresses.
- If what they typed is rude, off-topic, nonsense, or about something sensitive, don't repeat it: give a light, kind deflection and gently steer back to cafés.
- Never ask a question in your reaction; the app asks the next question itself.
- Only use option strings exactly as given.`;
const FRIEND_INFO = {
  spot:'The Locked-in Regular: works or studies at cafés, takes calls, needs wifi/outlets, treats cafés like an office.',
  sipper:'The Slow Sipper: reads, relaxes, journals, lingers in a quiet corner, no rush.',
  social:'The Social Regular: meets friends, dates, groups; cafés are where their people are.',
  sweet:'The Sweet Tooth: pastries, cakes, treats come first; judges a café by its bakery case.',
  pastry:'The Pure Pastry: quick coffee to go, in and out, the walk is part of the ritual.',
};
async function hopper(b, res){
  const kind = b.kind === 'friend' ? 'friend' : 'step';
  const answers = clip(JSON.stringify(b.answers || {}), 1200), notes = clip(JSON.stringify(b.notes || {}), 1200);
  let task, check;
  if(kind === 'step'){
    const options = (Array.isArray(b.options) ? b.options : []).map(o => clip(o, 40)).slice(0, 8);
    task = `They are at the question: "${clip(b.question, 160)}" (topic: ${clip(b.key, 20) || 'greeting'}).
Options for this question: ${JSON.stringify(options)}${b.single ? ' (choose at most one)' : ' (choose any that fit)'}.
Their answers so far: ${answers}.
They typed: "${clip(b.text, 300)}".
Return JSON: {"reply": "your one-line reaction to exactly what they typed", "picks": [options that match what they typed, using the exact strings, or [] if none fit], "note": "what they said, rephrased in max 8 words, second person (e.g. 'you take calls every afternoon'), or '' if off-topic"}`;
    check = o => ({reply: clip(o.reply, 180), note: clip(o.note, 70),
      picks: (Array.isArray(o.picks) ? o.picks : []).filter(x => options.includes(x)).slice(0, b.single ? 1 : 8)});
  } else {
    const cafe = b.cafe && typeof b.cafe === 'object' ? clip(JSON.stringify(b.cafe), 600) : '';
    task = `Their answers (taps): ${answers}.
Things they typed in their own words: ${notes}.
Friends to choose from: ${JSON.stringify(FRIEND_INFO)}.
Choose the ONE friend that best fits the whole picture: weigh their own words most, then ALL their answers together (must-haves, noise and vibe count as much as the first question). Don't default to the Locked-in Regular; pick it only when work or calls clearly dominate. "Treat myself" points to the Sweet Tooth. ${cafe ? `Their first café pick will be: ${cafe}.` : ''}
Return JSON: {"friend": "spot|sipper|social|sweet|pastry", "hello": "the friend's first words to them, in the friend's own voice, referencing something they said (max 16 words)", "because": "one sentence, second person, on why this friend fits them, quoting or echoing their words (max 22 words)", "cafeLine": "${cafe ? "one sentence linking what they said to the café pick, using only the café facts given (max 22 words)" : ''}"}`;
    check = o => ({friend: FRIEND_INFO[o.friend] ? o.friend : '', hello: clip(o.hello, 140), because: clip(o.because, 180), cafeLine: cafe ? clip(o.cafeLine, 180) : ''});
  }
  const body = {systemInstruction:{parts:[{text:HOPPER}]}, contents:[{role:'user', parts:[{text:task}]}],
    generationConfig:{responseMimeType:'application/json', maxOutputTokens:1024, temperature:0.9}};
  const g = await generate(body, [], kind === 'step' ? 6000 : 9000, kind === 'step' ? 4500 : 7000);
  if(!g.ok) return res.status(502).json({error:'upstream', status:g.status, model:g.model});
  let o; try{ o = JSON.parse(g.text.replace(/^```json|```$/g,'').trim()); }catch{ return res.status(502).json({error:'bad_json'}); }
  return res.status(200).json(check(o || {}));
}

/* ---------- Home: Gemini ranks the recommended cafés and writes each card's short reason tag ---------- */
const RANK = `You rank cafés for the home screen of a cozy NYC café-finder app.
Pick the best cafés for THIS user right now and order them best first. Weigh, in order: open right now (never rank a closed café above an open one; skip cafés that are closed now unless fewer than 4 are open), fit with their preferences and café-friend type, then walking time.
For each pick write a "tag": 2-3 words saying why it's recommended, grounded ONLY in the café facts given (e.g. "Open late", "Usually quiet", "Great espresso", "Lots of food", "Plugs at tables", "Fast wifi", "Lots of seats", "1 min away", "Famous babka"). Never claim live conditions (crowds, noise right now) and never invent facts. No emoji.
Return JSON: {"picks":[{"id":"cafe-id","tag":"Two words"}]} with 4 to 6 picks.`;
async function rank(b, res){
  const cafes = (Array.isArray(b.cafes) ? b.cafes : []).slice(0, 40);
  const ids = new Set(cafes.map(c => c.id));
  const task = `Local time: ${clip(b.time, 40)}.
User: café friend "${clip(b.friend, 40)}"; preferences ${clip(JSON.stringify(b.prefs || {}), 700)}.
CAFES (with "openNow" computed from today's hours; null = unknown): ${clip(JSON.stringify(cafes), 12000)}`;
  const body = {systemInstruction:{parts:[{text:RANK}]}, contents:[{role:'user', parts:[{text:task}]}],
    generationConfig:{responseMimeType:'application/json', maxOutputTokens:1024, temperature:0.3}};
  const g = await generate(body, [], 7000, 5500);
  if(!g.ok) return res.status(502).json({error:'upstream', status:g.status, model:g.model});
  let o; try{ o = JSON.parse(g.text.replace(/^```json|```$/g,'').trim()); }catch{ return res.status(502).json({error:'bad_json'}); }
  const seen = new Set(), picks = [];
  for(const x of (Array.isArray(o?.picks) ? o.picks : [])){
    if(!x || !ids.has(x.id) || seen.has(x.id)) continue; seen.add(x.id);
    const tag = clip(String(x.tag || '').replace(/[^\p{L}\p{N} &'’.-]/gu, '').trim(), 24);
    picks.push({id:x.id, tag}); if(picks.length === 6) break;
  }
  return res.status(200).json({picks});
}

export default async function handler(req, res){
  if(req.method === 'GET'){
    // /api/spot          -> is the key set?
    // /api/spot?check=1  -> actually ask Gemini a tiny question and report what happened
    if(!('check' in (req.query || {}))) return res.status(200).json({ok: !!process.env.GEMINI_API_KEY});
    if(!process.env.GEMINI_API_KEY) return res.status(200).json({ok:false, reason:'GEMINI_API_KEY is not set'});
    const g = await generate({contents:[{role:'user', parts:[{text:'Reply with the JSON {"messages":["hi"]}'}]}], generationConfig:{responseMimeType:'application/json', maxOutputTokens:2048}});
    const k = String(process.env.GEMINI_API_KEY).trim();
    const key = {length:k.length, starts:k.slice(0, 4), hadSpaces: k !== process.env.GEMINI_API_KEY};
    return res.status(200).json(g.ok ? {ok:true, model:g.model, reply:g.text.slice(0,120), tries:g.log, key}
                                     : {ok:false, model:g.model, status:g.status, reason:g.reason, tries:g.log, key});
  }
  if(req.method !== 'POST') return res.status(405).json({error:'POST only'});
  if(!process.env.GEMINI_API_KEY) return res.status(503).json({error:'no_key'});
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if(b.mode === 'rank'){
    if(limited(clientId(req) + ':hopper', HOPPER_LIMIT_PER_HOUR)) return res.status(429).json({error:'limit'});
    try{ return await rank(b, res); }catch(e){ console.error(e); return res.status(500).json({error:'server'}); }
  }
  if(b.mode === 'hopper'){
    if(limited(clientId(req) + ':hopper', HOPPER_LIMIT_PER_HOUR)) return res.status(429).json({error:'limit'});
    try{ return await hopper(b, res); }catch(e){ console.error(e); return res.status(500).json({error:'server'}); }
  }
  if(limited(clientId(req))) return res.status(429).json({error:'limit'});
  const history = (Array.isArray(b.history) ? b.history : []).slice(-14)
    .map(m => ({role: m.u ? 'user' : 'model', parts:[{text: clip(m.t, 500)}]}))
    .filter(m => m.parts[0].text);
  if(!history.length || history[history.length-1].role !== 'user') return res.status(400).json({error:'bad_request'});
  // Gemini wants the conversation to start with a user turn.
  if(history[0].role !== 'user') history.unshift({role:'user', parts:[{text:'(I opened the chat.)'}]});

  const context = [
    `CAFES (sample data): ${clip(JSON.stringify(b.cafes || []), 14000)}`,
    `USER: name ${clip(b.name, 30) || 'friend'}; preferences ${clip(JSON.stringify(b.prefs || {}), 600)}; location ${b.location ? 'on' : 'off'}.`,
    `SCREEN: ${clip(b.context, 120)}. Local time: ${clip(b.time, 40)}.`,
  ].join('\n');

  const body = {
    systemInstruction: {parts:[{text: PERSONA + '\n\n' + context}]},
    contents: history,
    generationConfig: {responseMimeType:'application/json', maxOutputTokens: 2048},
  };

  try{
    const g = await generate(body);
    if(!g.ok) return res.status(502).json({error:'upstream', status:g.status, model:g.model, reason:clip(g.reason, 200)});
    const text = g.text;
    let out; try{ out = JSON.parse(text.replace(/^```json|```$/g,'').trim()); }catch{ out = {messages:[text]}; }
    const ids = new Set((b.cafes || []).map(c => c.id));
    return res.status(200).json({
      messages: (Array.isArray(out.messages) ? out.messages : [String(out.messages || '')]).map(m => clip(m, 400)).filter(Boolean).slice(0, 3),
      cafe: ids.has(out.cafe) ? out.cafe : '',
      cafeReason: clip(out.cafeReason, 140),
      chips: (Array.isArray(out.chips) ? out.chips : []).map(c => clip(c, 40)).filter(Boolean).slice(0, 4),
    });
  }catch(e){
    console.error(e); return res.status(500).json({error:'server'});
  }
}
