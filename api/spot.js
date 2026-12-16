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
function limited(id){
  const now = Date.now(), list = (hits.get(id) || []).filter(t => now - t < 3600e3);
  list.push(now); hits.set(id, list);
  return list.length > LIMIT_PER_HOUR;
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
async function generate(body, log = []){
  const t0 = Date.now();
  let last = {status:0, reason:'no model tried', model:''};
  for(const model of MODELS){
    for(const withThinking of [true, false]){
      const left = TOTAL_BUDGET_MS - (Date.now() - t0);
      if(left < 2000) return {ok:false, ...last, reason:(last.reason + ' | ran out of time').trim(), log};
      const b = structuredClone(body);
      b.generationConfig = b.generationConfig || {};
      if(withThinking) b.generationConfig.thinkingConfig = {thinkingLevel:'minimal'};
      const t = Date.now();
      let r;
      try{ r = await ask(model, b, Math.min(CALL_TIMEOUT_MS, left)); }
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
  if(limited(clientId(req))) return res.status(429).json({error:'limit'});

  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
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
