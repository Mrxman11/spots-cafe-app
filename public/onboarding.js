{
const {esc, ic, gl, P, sbar, btn, toast, save, C} = window.UI;
const SCREENS = window.SCREENS, ACTS = window.ACTS, NAV = window.NAV, S = window.S;
const phone = document.getElementById('phone');

const FRIENDS = {
  spot:{title:'The Locked-in Regular',d:'Headphones on, cup in hand, laptop open. You treat cafés like a cozy office and always find the outlet.',name:'Spot',pers:'Locked-in Regular'},
  sipper:{title:'The Slow Sipper',d:'Book in one paw, tea going cold. You like the corner chair and nobody rushing you.',name:'Pip',pers:'Slow Sipper'},
  social:{title:'The Social Regular',d:'Knows the barista by name and the best table for six. Cafés are where your people are.',name:'Juniper',pers:'Social Regular'},
  sweet:{title:'The Sweet Tooth',d:'Pastry case first, menu second. You judge a café by its almond croissant.',name:'Mochi',pers:'Sweet Tooth'},
  pastry:{title:'The Pure Pastry',d:'In and out with something warm and flaky. The walk over is half the ritual.',name:'Bun',pers:'Pure Pastry'},
};
const NAMES = ['Spot','Pip','Juniper','Mochi','Biscuit','Fig','Clover','Bun','Maple','Pebble'];
const VIBEWORDS = {'Warm & cozy':/cozy|couch|soup|snug|tiny|family|booth/i,'Bright & airy':/bright|light|window|airy|spacious/i,'Green & leafy':/plant|patio|leafy|ivy|garden|flower/i,'Quirky & arty':/art|gallery|flower|pastel|whimsical/i};
function firstPick(p){
  const h = S.hood, vs = p.vibes || [p.vibe], ns = p.noises || [p.noise];
  const re = new RegExp(vs.map(v => (VIBEWORDS[v] || /cozy/).source).join('|'), 'i');
  const score = c => (re.test(c.seats+' '+c.desc+' '+c.knownFor) ? 4 : 0) + (p.must.includes('Wifi') && c.good.wifi ? 1 : 0) + (p.must.includes('Outlets') && c.good.outlet ? 1 : 0) + (p.must.includes('Restroom') && c.good.restroom ? 1 : 0)
    + (ns.includes('Library quiet') && c.noise==='quiet' || ns.includes('Soft buzz') && c.noise==='soft buzz' || ns.includes('Lively is fine') && c.noise==='lively' ? 2 : 0) + (/Work|calls/.test(p.why.join(' ')) ? window.SCORE.work(c)/4 : 0)
    + (S.demo ? openBoost(c) : 0) + (S.demo && /Snacks/.test(p.must.join(' ')) && c.food ? 1 : 0);
  return hoodCafes(h).sort((a,b) => score(b)-score(a) || a.walk-b.walk)[0];
}
// In the live demo, Hopper only suggests cafés that are open right now (they're shown on stage, often in the evening).
const openBoost = c => { const o = window.openState(c); return o.known ? (o.open ? 6 : -6) : -3; };
const PW = {words:'In your words',why:'Why you visit',must:'Must-haves',noise:'Noise',vibe:'Vibe',hoods:'Your clearings',loc:'Location'};

/* ---- splash + sign in (sign-in is a mock; "Continue as guest" goes on to Hopper) ---- */
SCREENS.splash = () => `<div class="splash">${sbar()}
  <div class="splash-in"><div class="sp-mascots"><img class="sp-hop" src="a/mascot-hopper.svg" alt=""><img class="sp-spot" src="a/mascot-spot.svg" alt=""></div>
    <h1 class="sp-name">Spot's Café</h1><p class="sp-tag">Your cozy café buddy for NYC</p>
    <div class="sp-paws" aria-hidden="true">${[0,1,2].map(i=>`<img src="a/paw-done.svg" alt="" style="animation-delay:${i*.25}s">`).join('')}</div></div>
  <button class="sp-tap" data-act="splashgo" aria-label="Continue"></button></div>`;
SCREENS.splash.after = () => { clearTimeout(window.__splashT); window.__splashT = setTimeout(() => { if(NAV.cur.name==='splash') NAV.go('login', {}, {replace:1}); }, 2200); };
ACTS.splashgo = () => { clearTimeout(window.__splashT); NAV.go('login', {}, {replace:1}); };
SCREENS.login = () => `<div class="obbg" style="background-image:url(a/scene-clearing.jpg)"></div>${sbar()}
  <div class="li-top"><img class="li-hop" src="a/mascot-hopper.svg" alt=""><img class="li-spot" src="a/mascot-spot.svg" alt=""></div>
  <section class="li-sheet sk">
    <h1 class="h1 li-title">Find your café, your way</h1>
    <p class="li-sub">Save spots, earn passport stamps and get picks that fit how you work.</p>
    <div class="li-btns">
      <button class="li-btn apple" data-act="signin" data-w="Apple">Continue with Apple</button>
      <button class="li-btn google" data-act="signin" data-w="Google">Continue with Google</button>
      <button class="li-btn mail" data-act="signin" data-w="email"><img src="a/user.svg" alt="">Continue with email</button>
    </div>
    <div class="li-or"><i></i><span>or</span><i></i></div>
    <button class="li-btn guest" data-act="guest">Continue as guest</button>
    <p class="li-fine">By continuing, you agree to the Terms of Service and Privacy Policy.</p>
  </section>`;
ACTS.signin = (t) => toast(`Sign in with ${t.dataset.w} isn't connected in this prototype. Continue as guest for now.`);
ACTS.guest = () => { S.guest = true; save(); NAV.go('ob1', {fresh:1}, {replace:1}); };

/* ---- the conversation with Hopper ---- */
const STEPS = [
  {scene:'edge',paw:0,ph:'Say hi...',cap:'Tap a reply or type your own',
   bot:()=>['Psst... over here!',"I'm Hopper, your guide. I'm looking for a café friend for you in these woods. Mind if I ask a few things on the way?"],
   chips:['Sure, lead the way!','Who are you?'],single:1,one:1,
   say:v=>v==='Who are you?'?'Who are you?':'Sure, lead the way!'},
  {scene:'edge',paw:0,key:'name',ph:'Type your name...',cap:'Type a name and send',
   bot:(a)=>[a.who?"Just a frog who knows every café in these woods! But first, what should I call you?":"Yay! First things first: what should I call you?"],
   q:()=>'First things first: what should I call you?',
   chips:['Skip for now'],single:1,one:1,say:v=>v},
  {scene:'edge',paw:1,key:'why',ph:'Or type your own...',cap:'Pick any that fit, then send',
   bot:()=>['First stop: what brings you to cafés?'],
   q:()=>'First stop: what brings you to cafés?',
   chips:['Work solo','Take calls','Meet people','Read & relax','Coffee to go','Treat myself'],
   say:v=>v.includes('Work solo')&&v.includes('Take calls')?'Mostly heads-down work, but I take calls most afternoons.':list(v)},
  {scene:'deep',paw:2,key:'must',ph:'Or describe your must-haves...',cap:'Pick as many as you like, then send',
   bot:(a)=>[a.why.includes('Take calls')?"Calls in the afternoon, noted. I'll look for booths!":a.why.includes('Meet people')?"A social one! I'll find tables that fit everyone.":a.why.includes('Treat myself')?"A treat seeker! I'll keep my nose out for pastry cases.":'Noted!','Now pack your satchel. What can’t you work without?'],
   q:()=>'Now pack your satchel. What can’t you go without?',
   chips:['Wifi','Outlets','Restroom','Snacks','Sunlight','Big tables'],
   say:v=>v.includes('Wifi')&&v.includes('Outlets')&&v.includes('Restroom')?'Wifi and outlets. And a clean bathroom, honestly.':list(v)},
  {scene:'deep',paw:3,key:'noise',ph:'Type your answer...',cap:'Tap one or more, then send',
   bot:()=>['Smart packing. Listen... how loud is too loud?'],q:()=>'Listen... how loud is too loud?',chips:['Library quiet','Soft buzz','Lively is fine'],
   say:v=>v.length===1?({'Soft buzz':'A soft buzz. Total silence makes me nervous.','Library quiet':'Library quiet, please. I can hear a pin drop.','Lively is fine':'Lively is fine! I like a little chaos.'})[v[0]]:v.length===3?'Honestly, any of them works for me.':list(v)},
  {scene:'deep',paw:4,key:'vibe',ph:'Type your answer...',cap:'Tap one or more, then send',
   bot:(a)=>[([].concat(a.noise).includes('Soft buzz')?'Same! ':'Got it! ')+'Pick a treasure from the path: what kind of place feels like home?'],q:()=>'Pick a treasure from the path: what kind of place feels like home?',
   chips:['Warm & cozy','Bright & airy','Green & leafy','Quirky & arty'],
   say:v=>v.length===1?({'Warm & cozy':'Warm and cozy. Wood tables, dim lamps, a good playlist.','Bright & airy':'Bright and airy. Big windows, lots of light.','Green & leafy':'Green and leafy. Plants everywhere, please.','Quirky & arty':'Quirky and arty. Mismatched chairs and art on the walls.'})[v[0]]:list(v)},
  {scene:'deep',paw:5,key:'hoods',ph:'Or type any area...',cap:'Pick a few, then send',
   bot:()=>['Ooh, I know the kind. Which parts of the forest do you wander? I know Chelsea and Columbus Circle best so far.'],q:()=>'Which parts of the forest do you wander? I know Chelsea and Columbus Circle best so far.',chips:['Chelsea','Columbus Circle','Somewhere else'],
   say:v=>v.length===2&&v.includes('Chelsea')?'Chelsea mostly, sometimes up by Columbus Circle.':list(v)},
  {scene:'night',paw:6,key:'loc',ph:'Type your answer...',cap:'Only while the app is open. You can change this anytime.',
   bot:()=>["It's getting dark... Want me to follow your footprints so I can find spots near you?"],q:()=>"It's getting dark... Want me to follow your footprints so I can find spots near you?",chips:['Sure, follow me!','Maybe later'],single:1,one:1,say:v=>v},
  {scene:'night',paw:6,ph:'Say something...',cap:'',bot:(a)=>[a.loc==='Maybe later'?"No worries, I'll use the clearings you picked. Shh... did you hear that? Something's rustling over there...":"Shh... did you hear that? Something's rustling over there..."],
   q:()=>"Shh... did you hear that? Something's rustling over there...",chips:['Peek behind the bush'],single:1,one:1,say:v=>null},
];
const list = v => { if(!v.length) return ''; if(v.length===1) return v[0]+'.'; return v.slice(0,-1).join(', ')+' and '+v[v.length-1].toLowerCase()+'.'; };

let ob = null;
const fresh = () => ({step:0, log:[], sel:[], busy:false, ans:{why:[],must:[],noise:'',vibe:'',hoods:[],loc:'',who:false}, marks:[], notes:{}, words:{}, react:null, friendAI:null});
SCREENS.ob1 = (p) => {
  if(!ob || p.fresh && ob.fresh!==p){ ob = fresh(); ob.fresh = p; }
  hopReady();
  const st = STEPS[ob.step];
  return `<div class="obbg" style="background-image:url(a/scene-${st.scene}.jpg)"></div>${sbar(st.scene==='night')}
  <header class="obh">${ob.step?`<button class="ib sk" data-act="obback" aria-label="Back">${gl('back','back')}</button>`:'<span style="width:44px"></span>'}
    <div class="paws" aria-label="Step ${st.paw} of 6">${st.paw?[1,2,3,4,5,6].map(i=>`<img src="a/paw-${i<st.paw?'done':i===st.paw?'current':'upcoming'}.svg" alt="">`).join(''):''}</div>
    <button class="skip ${st.scene==='night'?'lt':''}" data-act="obskip">Skip</button></header>
  ${ob.rustle?bush():''}
  <div class="clog oblog ${ob.rustle?'hush':''}" id="oblog" aria-live="polite"></div>
  <div class="csug" id="obsug" ${ob.rustle?'hidden':''}></div>
  <form class="composer sk" data-ob><img class="cb-m" src="a/mascot-hopper.svg" alt=""><textarea name="m" rows="1" placeholder="${st.ph}" autocomplete="off" enterkeyhint="send" aria-label="Your answer"></textarea>${ic('mic','s36')}<button class="send sk" aria-label="Send">${gl('send')}</button></form>`;
};
const bush = () => `<div class="bush ${ob.rustle===2?'peek':''}"><span class="rus r1">rustle</span><span class="rus r2">rustle...</span>
  <img class="sil" src="a/mascot-${pickFriend()}.svg" alt="">
  <svg viewBox="0 0 393 300" preserveAspectRatio="none"><g fill="#4E7A55"><ellipse cx="80" cy="190" rx="120" ry="90"/><ellipse cx="320" cy="190" rx="120" ry="90"/></g><g fill="#5F8C5E"><ellipse cx="200" cy="170" rx="150" ry="95"/><ellipse cx="60" cy="230" rx="110" ry="70"/><ellipse cx="340" cy="230" rx="110" ry="70"/></g>
  <g fill="#7BA56E"><ellipse cx="150" cy="140" rx="34" ry="16" transform="rotate(-20 150 140)"/><ellipse cx="250" cy="150" rx="30" ry="14" transform="rotate(25 250 150)"/><ellipse cx="90" cy="190" rx="28" ry="12"/><ellipse cx="310" cy="200" rx="30" ry="13" transform="rotate(-15 310 200)"/><ellipse cx="200" cy="215" rx="34" ry="14"/></g></svg></div>`;
function draw(){
  const log = document.getElementById('oblog'); if(!log) return;
  log.innerHTML = ob.log.map(m => m.u ? `<div class="um sk">${esc(m.t)}</div>` : `<div class="bm"><img class="av" src="a/mascot-hopper.svg" alt=""><div class="bb sk">${esc(m.t)}</div></div>`).join('')
    + (ob.busy?`<div class="bm"><img class="av" src="a/mascot-hopper.svg" alt=""><div class="bb sk typing"><i></i><i></i><i></i></div></div>`:'');
  const st = STEPS[ob.step], sug = document.getElementById('obsug');
  sug.innerHTML = ob.busy ? '' : `${st.cap?`<span class="capp">${st.cap}</span>`:''}<div class="chips obchips">${st.chips.map(c=>`<button class="chip obc sk ${ob.sel.includes(c)?'on':''}" data-act="obchip" data-c="${esc(c)}" aria-pressed="${ob.sel.includes(c)}">${esc(c)}</button>`).join('')}</div>`;
  const f = document.querySelector('[data-ob]'); if(f) f.classList.toggle('ready', !ob.busy && ob.sel.length > 0);
  log.scrollTop = log.scrollHeight;
}
function say(){
  const st = STEPS[ob.step]; let msgs = st.bot(ob.ans);
  // If the last answer was typed, open with Hopper's personal reaction instead of the scripted lead-in.
  if(ob.react){ msgs = [ob.react, st.q ? st.q(ob.ans) : msgs[msgs.length-1]]; ob.react = null; }
  ob.busy = true; draw();
  const next = () => { if(!document.getElementById('oblog')) return;
    if(msgs.length){ ob.log.push({t:msgs.shift()}); draw(); setTimeout(next, msgs.length?800:400); } else { ob.busy=false; draw(); } };
  setTimeout(next, 600);
}
// "my name is alex" / "I'm Sam!" / "call me jo" -> "Alex" / "Sam" / "Jo"
function cleanName(t){
  let n = String(t).trim().replace(/^(hi|hey|hello|yo)\b[\s,!.]*/i, '')
    .replace(/^(my name is|my name's|my names|name's|names|i am|i'm|im|call me|it's|its|this is)\s+/i, '')
    .replace(/[^\p{L}\p{M}' -]/gu, ' ').trim().split(/\s+/).slice(0, 2).join(' ');
  n = n.replace(/\b\p{L}/gu, ch => ch.toUpperCase());
  return n.slice(0, 14).trim();
}
function answerName(vals, typed){
  const st = STEPS[ob.step], name = typed ? cleanName(typed) : '';
  ob.log.push({u:1, t: typed || "Let's skip that for now."}); ob.sel = [];
  if(name){ S.name = name; ob.ans.name = name; save(); ob.react = `Nice to meet you, ${name}! I'll remember that.`; }
  else { const fallback = (new URLSearchParams(location.search).get('name') || '').slice(0, 14) || 'friend';
    S.name = fallback; save(); ob.react = `${typed ? "Hmm, I didn't quite catch that." : 'No worries!'} I'll call you ${fallback} for now.`; }
  advance(st);
}
function answer(vals, typed){
  const st = STEPS[ob.step];
  ob.marks[ob.step] = ob.log.length;
  if(st.key === 'name') return answerName(vals, typed);
  if(typed && ob.step < STEPS.length-1) return answerTyped(vals, typed);
  if(st.key){ ob.ans[st.key] = st.one ? (vals[0]||typed) : (vals.length?vals:[typed]); }
  if(ob.step===0 && vals[0]==='Who are you?') ob.ans.who = true;
  const text = typed || st.say(st.one?vals[0]:vals);
  if(text) ob.log.push({u:1,t:text});
  ob.sel = [];
  advance(st);
}
function advance(st){
  if(st.key==='hoods') startFriend();   // decide the friend in the background while the last two steps play
  if(st.key==='loc'){ if(ob.ans.loc==='Sure, follow me!'){ return showPerm(); } S.location = false; }
  if(ob.step === STEPS.length-1){ return rustle(); }
  ob.step++; NAV.render('');
}

/* ---- Hopper's AI: only used when someone TYPES. Taps stay instant and scripted. ---- */
let HOP_AI = null;
async function hopReady(){ if(HOP_AI !== null) return HOP_AI;
  try{ const r = await fetch('api/spot'); const j = r.ok ? await r.json() : {}; HOP_AI = !!j.ok; }catch(e){ HOP_AI = false; } return HOP_AI; }
async function hopCall(payload, ms){
  if(!(await hopReady())) return null;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try{ const r = await fetch('api/spot', {method:'POST', headers:{'content-type':'application/json'}, signal:ctl.signal, body:JSON.stringify({mode:'hopper', ...payload})});
    return r.ok ? await r.json() : null; }catch(e){ return null; }finally{ clearTimeout(t); }
}
// Instant keyword matching: the fallback when the AI is slow, off or unavailable (and it works offline).
const KW = {
  why:[['Treat myself',/treat|sweet|pastr|cake|dessert|croissant|cookie|doughnut|donut|chocolate|snack/i],['Work solo',/work|laptop|study|focus|code|coding|write|writing|email|homework|deadline|grind/i],['Take calls',/call|meeting|zoom|teams|interview|phone/i],
       ['Meet people',/friend|meet|date|people|social|group|catch up|hang/i],['Read & relax',/read|book|relax|chill|journal|unwind|people.?watch|sketch|draw/i],
       ['Coffee to go',/to.?go|grab|quick|commute|on the way|takeaway|run in/i]],
  must:[['Wifi',/wi-?fi|internet|connection/i],['Outlets',/outlet|plug|charg|power|battery/i],['Restroom',/bathroom|restroom|toilet|loo/i],
        ['Snacks',/snack|food|pastr|croissant|cake|cookie|eat|hungry|sweet|treat|bagel|sandwich/i],['Sunlight',/sun|natural light|window|daylight|bright/i],['Big tables',/big table|space|room to spread|group|spread out|desk/i]],
  noise:[['Library quiet',/quiet|silent|silence|library|calm|peace|hush|focus/i],['Lively is fine',/loud|lively|busy|music|chaos|energy|buzzing|noise is fine|don.?t mind/i],['Soft buzz',/buzz|bit of noise|some noise|background|hum|medium|in between/i]],
  vibe:[['Warm & cozy',/cozy|cosy|warm|wood|dim|candle|couch|fireplace|snug|homey/i],['Bright & airy',/bright|airy|window|minimal|clean|white|light|open|modern/i],
        ['Green & leafy',/plant|green|garden|leaf|patio|outdoor|nature|tree|flower/i],['Quirky & arty',/art|quirky|weird|funky|vintage|colou?r|eclectic|indie|record|books?\b/i]],
  hoods:[['Chelsea',/chelsea|high line|meatpacking|flatiron/i],['Columbus Circle',/columbus|lincoln|upper west|uws|central park|hell.?s kitchen|midtown west|57th|59th/i]],
  loc:[['Maybe later',/\bno\b|nah|later|don.?t|not now|nope|rather not|private/i],['Sure, follow me!',/yes|sure|ok|okay|yeah|yep|go|fine|follow/i]],
};
const DEFAULTS = {noise:'Soft buzz', vibe:'Warm & cozy', loc:'Sure, follow me!'};
const kwMatch = (key, text) => { const m = (KW[key]||[]).filter(([,re]) => re.test(text)).map(([o]) => o);
  if(key==='hoods' && !m.length && text.trim()) return ['Somewhere else']; return m; };
function fallbackReact(key, picks){ const p = picks[0];
  return ({greeting:'Ha! You and I are going to get along.',
    why:'Ooh, noted in my leaf journal!', must:'Packed it right into the satchel!',
    noise:p==='Library quiet'?'Shh... tiptoes it is.':p==='Lively is fine'?'A little chaos, love it!':'A gentle hum, got it.',
    vibe:'Ooh, I can picture it already.', hoods:'Those woods I can work with!', loc:'Got it!'})[key] || 'Got it!'; }
async function answerTyped(vals, typed){
  const st = STEPS[ob.step], idx = ob.step, key = st.key || 'greeting', t0 = Date.now();
  ob.log.push({u:1, t:typed}); ob.sel = []; ob.busy = true; draw();
  const local = kwMatch(st.key, typed);
  const j = await hopCall({kind:'step', key, question:(st.q ? st.q(ob.ans) : st.bot(ob.ans).slice(-1)[0]), options:st.chips, single:!!st.one, text:typed, answers:ob.ans}, 5500);
  await new Promise(r => setTimeout(r, Math.max(0, 900 - (Date.now() - t0))));   // let the typing dots breathe
  if(!ob || ob.step !== idx || !document.getElementById('oblog')) return;          // they went back or left
  const picks = j?.picks?.length ? j.picks : local;
  if(st.key){
    if(st.one) ob.ans[st.key] = vals[0] || picks[0] || DEFAULTS[st.key] || '';
    else ob.ans[st.key] = [...new Set([...vals, ...picks])];
  }
  if(idx===0 && /who|what are you|your name/i.test(typed)) ob.ans.who = true;
  ob.notes[key] = typed.slice(0, 240);                    // their own words, for choosing the friend
  if(j?.note) ob.words[key] = j.note;                    // short version, shown in the notebook
  ob.react = j?.reply || fallbackReact(key, picks);
  ob.busy = false;
  advance(st);
}
SCREENS.ob1.after = () => { if(ob.rustle) return draw(); const st=STEPS[ob.step]; const lastBot = ob.log.length && !ob.log[ob.log.length-1].u; if(!ob.busy && !lastBot) say(); else draw(); };
function showPerm(){
  const d = document.createElement('div'); d.className='perm-wrap';
  d.innerHTML = `<div class="perm" role="dialog" aria-label="Location permission (mock)"><b>Allow “Café Finder” to use your location?</b><p>Spot uses it to show walk times and cafés near you. (Prototype: nothing is shared.)</p>
    <button data-act="perm" data-v="1">Allow While Using App</button><button data-act="perm" data-v="0">Don’t Allow</button></div>`;
  phone.appendChild(d);
}
ACTS.perm = (t) => { S.location = t.dataset.v==='1'; save(); document.querySelector('.perm-wrap')?.remove(); ob.step++; NAV.render(''); };
async function rustle(){
  if(!ob.friendP) startFriend();
  if(!ob.friendAI){ ob.busy = true; draw(); await Promise.race([ob.friendP, new Promise(r => setTimeout(r, 3000))]); ob.busy = false; }
  ob.rustle = 1; NAV.render(''); setTimeout(()=>{ if(!ob.rustle) return; ob.rustle = 2; const b=document.querySelector('.bush'); if(b) b.classList.add('peek'); }, 1300); setTimeout(()=>{ if(NAV.cur.name==='ob1' && ob.rustle) NAV.go('ob9'); }, 2900); }
// Tapping a chip only selects it (tap again to unselect); the send button answers.
// On yes/no style steps ('one'), picking a chip swaps out the other one.
ACTS.obchip = (t) => { if(ob.busy) return; const st = STEPS[ob.step], c = t.dataset.c;
  if(st.one) ob.sel = ob.sel[0]===c ? [] : [c];
  else ob.sel.includes(c) ? ob.sel.splice(ob.sel.indexOf(c),1) : ob.sel.push(c);
  draw(); };
ACTS.obback = () => { if(ob.busy) return; ob.rustle = 0; ob.react = null; if(ob.step>0){ ob.step--; ob.log = ob.log.slice(0, ob.marks[ob.step] ?? ob.log.length); ob.sel=[]; NAV.render(''); } };
ACTS.obskip = () => { S.onboarded = true; save(); NAV.go('home', {}, {reset:1}); };
phone.addEventListener('submit', e => { const f = e.target.closest('[data-ob]'); if(!f) return; e.preventDefault(); if(ob.busy) return;
  const v = f.m.value.trim(); const st = STEPS[ob.step];
  if(!v){ if(ob.sel.length) answer([...ob.sel]); else toast('Tap an answer or type one first'); return; }
  f.m.value=''; answer([...ob.sel], v); });

/* ---- picking the friend ---- */
const arr = v => Array.isArray(v) ? v.filter(Boolean) : v ? [v] : [];
function prefs(){ const a = (ob && ob.ans) || {}; const p = S.prefs || {};
  const noises = arr(a.noise).length ? arr(a.noise) : arr(p.noises).length ? arr(p.noises) : arr(p.noise).length ? arr(p.noise) : ['Soft buzz'];
  const vibes = arr(a.vibe).length ? arr(a.vibe) : arr(p.vibes).length ? arr(p.vibes) : arr(p.vibe).length ? arr(p.vibe) : ['Warm & cozy'];
  return {why:a.why?.length?a.why:p.why||['Work solo','Take calls'], must:a.must?.length?a.must:p.must||['Wifi','Outlets','Sunlight'], noise:noises[0], noises,
    vibe:vibes[0], vibes, hoods:a.hoods?.length?a.hoods:p.hoods||[S.demo?'Columbus Circle':'Chelsea'], loc:S.location?'While using the app':'Off',
    words: ob ? myWords() : p.words || []}; }
// Short versions of what they typed (not the greeting or the location answer), for the notebook and Spot's chat.
function myWords(){ return ['why','must','noise','vibe','hoods'].filter(k => ob.notes[k]).map(k => ob.words[k] || (ob.notes[k].length > 40 ? ob.notes[k].slice(0,38)+'…' : ob.notes[k])).slice(0,4); }
// The friend is chosen from ALL answers. Hopper's AI decides when it's available (weighing what people typed);
// otherwise a points system over every answer decides, so it still changes with each audience.
// Points-based pick (public/friendscore.js has the weights): used when the AI isn't choosing.
function pickFriendLocal(){ return window.FRIEND_SCORE.score(prefs(), Object.values((ob && ob.notes) || {}).join(' ')).winner; }
function pickFriend(){ return (ob && ob.friendAI && ob.friendAI.friend) || pickFriendLocal(); }
function startFriend(){
  const seq = ob.fseq = (ob.fseq||0) + 1, p = prefs(), h0 = S.hood;
  setHood(p.hoods); const c = firstPick(p); S.hood = h0;
  ob.friendCafe = c.id; ob.friendAI = null;
  ob.friendP = hopCall({kind:'friend', answers:{why:p.why, must:p.must, noise:p.noises, vibe:p.vibes}, notes:ob.notes,
      cafe:{id:c.id, name:c.name, about:c.desc, knownFor:c.knownFor, seating:c.seats, noise:c.noise, wifi:c.wifi, food:c.food}}, 8000)
    .then(j => { if(ob && ob.fseq===seq && j && j.friend) ob.friendAI = j; return j; });
}
// Personal lines for the reveal, with simple fallbacks built from their answers.
function friendLines(k){ const a = (ob && ob.friendAI && ob.friendAI.friend===k) ? ob.friendAI : null, p = prefs();
  const lw = x => x.toLowerCase().replace(' & ',' and ');
  return {hello: a?.hello || "...hi! I've been looking for you.",
    because: a?.because || `You said ${p.why.map(lw).join(' and ')}, and you can't go without ${p.must.slice(0,2).map(lw).join(' or ')}.`,
    cafeLine: a?.cafeLine || '', cafe: ob ? ob.friendCafe : ''}; }

SCREENS.ob9 = () => {
  const k = pickFriend(), f = FRIENDS[k], p = prefs(), fl = friendLines(k);
  if(!S.friendName || S.companionPicked!==k){ S.friendName = f.name; S.companionPicked = k; }
  const chips = [p.why[0]||'Work solo', p.vibe==='Warm & cozy'?'Warm light':p.vibe==='Bright & airy'?'Big windows':p.vibe==='Green & leafy'?'Plants':'Art walls', p.noise.replace(' is fine','')];
  return `<div class="obbg" style="background-image:url(a/scene-clearing.jpg)"></div>${sbar()}
  <main class="body stack" style="padding:0 24px 110px;align-items:center;position:relative;z-index:2">
    <div class="row" style="width:100%;gap:16px">${'<button class="ib sk" data-back aria-label="Back">'+gl('back','back')+'</button>'}<span class="signboard sk">IT'S A FRIEND!</span></div>
    <div class="bubble sk" style="align-self:flex-start;margin-top:12px;border-radius:20px">${esc(fl.hello)}</div>
    <div class="reveal"><img src="a/mascot-${k}.svg" alt="${f.title}"><img class="s1" src="a/d-sparkle.svg" alt=""><img class="s2" src="a/d-sparkle.svg" alt=""><img class="s3" src="a/g-heart.svg" alt=""></div>
    <div class="found sk stitch"><div class="eyebrow" style="font-size:var(--t-caption)">You found</div><h2 class="h1" style="font-size:var(--t-display)">${f.title}</h2><p>${f.d}</p><p class="because">${esc(fl.because)}</p>
      <div class="chips" style="justify-content:center">${chips.map(c=>`<span class="chip sk on sm2">${c}</span>`).join('')}</div></div>
    <div class="namef sk"><b>Name your friend</b><label class="nmi sk"><input id="fname" value="${esc(S.friendName)}" maxlength="14" aria-label="Friend's name"><button type="button" class="chip sk sm2" data-act="surprise"><img src="a/d-sparkle.svg" alt="" style="width:14px">Surprise me</button></label></div>
  </main>
  <div class="sticky">${btn(`Hi, ${esc(S.friendName)}!`,'a/paw-done','data-act="hifriend" id="hibtn"')}</div>`;
};
phone.addEventListener('input', e => { if(e.target.id==='fname'){ S.friendName = e.target.value.trim() || FRIENDS[pickFriend()].name; const b=document.querySelector('#hibtn .lb'); if(b) b.textContent = `Hi, ${S.friendName}!`; } });
ACTS.surprise = () => { const n = NAMES.filter(x=>x!==S.friendName); S.friendName = n[Math.floor(Math.random()*n.length)]; NAV.render(''); };
ACTS.hifriend = () => { const k = pickFriend(); S.companion = k; S.personality = FRIENDS[k].pers; S.prefs = prefs(); S.hopper = friendLines(k); setHood(S.prefs.hoods); save(); NAV.go('ob10'); };
function setHood(hs){ if(S.demo) S.hood = hs.length===1 && hs[0]==='Chelsea' ? 'chelsea' : 'columbus'; else if(hs.includes('Columbus Circle') && !hs.includes('Chelsea')) S.hood='columbus'; else S.hood='chelsea'; }

SCREENS.ob10 = () => {
  const p = S.prefs || prefs(), nm = S.friendName || 'Spot';
  const rows = [...(p.words?.length?[['words',p.words]]:[]),['why',p.why],['must',p.must],['noise',p.noises||[p.noise]],['vibe',p.vibes||[p.vibe]],['hoods',p.hoods],['loc',[S.location?'While using the app':'Off']]];
  return `<div class="obbg" style="background-image:url(a/scene-clearing.jpg)"></div>${sbar()}
  <main class="body stack g12" style="padding:0 24px 110px;position:relative;z-index:2">
    <div class="msg-row"><button class="ib sk" data-back aria-label="Back" style="position:absolute;left:0;top:0;z-index:5">${gl('back','back')}</button><img src="a/mascot-${S.companion||'spot'}.svg" alt="" style="width:60px;height:62px;margin-left:8px;flex:none"><div class="bubble sk" style="border-radius:20px">I wrote down everything you love. Check it over!</div></div>
    <div class="notebook sk"><div class="rings">${'<i></i>'.repeat(14)}</div>
      <h2 class="h2" style="font-size:var(--t-heading)">${esc(nm)}’s notes about you</h2><span class="cap">Tap any line to change it</span>
      ${rows.map(([k,v])=>`<div class="nline"><div class="between"><b>${PW[k]}</b>${k==='words'?'':`<button class="cap" data-act="editpref" data-k="${k}" style="font:600 var(--t-micro) var(--fd)">edit</button>`}</div><div class="chips">${v.map(x=>`<span class="chip sk on sm2">${esc(x)}</span>`).join('')}</div></div>`).join('')}</div>
  </main>
  <div class="sticky">${btn('Save my preferences','check','data-act="savepref"')}</div>`;
};
const stepChips = k => STEPS.find(x => x.key === k).chips;
const OPTS = {why:stepChips('why'), must:stepChips('must'), noise:stepChips('noise'), vibe:stepChips('vibe'), hoods:stepChips('hoods'), loc:['While using the app','Off']};
ACTS.editpref = (t) => { const k = t.dataset.k, p = S.prefs = S.prefs || prefs(); const single = k==='loc';
  if(k==='noise') p.noises = p.noises || [p.noise]; if(k==='vibe') p.vibes = p.vibes || [p.vibe];
  const cur = k==='loc' ? [S.location?'While using the app':'Off'] : k==='noise' ? p.noises : k==='vibe' ? p.vibes : p[k];
  const d = document.createElement('div'); d.className='editw';
  d.innerHTML = `<div class="dim" data-act="editclose"></div><section class="sheet sk"><div class="grab"></div><h2 class="h2">${PW[k]}</h2><p class="cap">${single?'Pick one':'Pick as many as you like'}</p>
    <div class="chips">${OPTS[k].map(o=>`<button class="chip sk ${cur.includes(o)?'on':''}" data-act="editopt" data-k="${k}" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div style="height:16px"></div>${btn('Done','check','data-act="editclose"')}</section>`;
  phone.appendChild(d); };
ACTS.editopt = (t) => { const {k,o} = t.dataset, p = S.prefs;
  if(k==='loc'){ S.location = o!=='Off'; }
  else if(k==='hoods'){ const a = p.hoods; a.includes(o) ? (a.length>1 && a.splice(a.indexOf(o),1)) : a.push(o); setHood(a); }
  else if(['noise','vibe'].includes(k)){ const a = p[k+'s']; a.includes(o) ? (a.length>1 && a.splice(a.indexOf(o),1)) : a.push(o); p[k] = a[0]; }
  else if(k!=='hoods'){ const a = p[k]; a.includes(o) ? (a.length>1 && a.splice(a.indexOf(o),1)) : a.push(o); }
  save(); document.querySelector('.editw')?.remove(); NAV.render(''); ACTS.editpref({dataset:{k}}); };
ACTS.editclose = () => { document.querySelector('.editw')?.remove(); };
ACTS.savepref = () => { S.prefs = S.prefs || prefs(); save(); NAV.go('ob11'); };

SCREENS.ob11 = () => {
  const p = S.prefs || prefs(), nm = S.friendName || 'Spot', c = firstPick(p);
  const why = {'Warm & cozy':'warm lamps','Bright & airy':'big sunny windows','Green & leafy':'plants everywhere','Quirky & arty':'mismatched chairs'}[p.vibe]||'warm lamps';
  const m = [p.vibe.replace('&','&').toLowerCase(), p.noise.toLowerCase().replace(' is fine',''), (p.must[0]||'wifi').toLowerCase()].join(' · ');
  return `<div class="obbg" style="background-image:url(a/scene-clearing.jpg)"></div>${sbar()}
  <main class="body stack g14" style="padding:0 24px 160px;position:relative;z-index:2">
    <div class="row"><button class="ib sk" data-back aria-label="Back">${gl('back','back')}</button></div>
    <img src="a/mascot-${S.companion||'spot'}.svg" alt="" style="width:70px;height:72px;margin:-8px 0 -6px 4px">
    <div class="dlg sk stitch"><span class="nameplt sk">${esc(nm)}</span>${S.hopper?.cafeLine && S.hopper.cafe===c.id ? esc(S.hopper.cafeLine) : `I sniffed out a spot in ${esc(c.area)} you might love: ${esc(c.desc.replace(/\.$/,''))}!`}<i class="tri"></i></div>
    <div style="text-align:center;margin-top:6px"><span class="signboard sk" style="font-size:var(--t-body)">${esc(nm.toUpperCase())}’S FIRST PICK</span></div>
    ${window.UI.ccard(c,0,{go:'cafe',pill:window.UI_OPEN.openPill(c)})}
    <div style="text-align:center"><span class="mpill sk"><img src="a/d-sparkle.svg" alt="" style="width:14px">Matches: ${esc(m)}</span></div>
  </main>
  <div class="sticky" style="bottom:70px">${btn('Save to My Spots','a/g-heart',`data-act="firstsave" data-id="${c.id}"`)}</div>
  <button class="txtbtn" data-act="obhome" style="position:absolute;bottom:22px;left:0;z-index:20">Take me home</button>`;
};
ACTS.firstsave = (t) => { S.saved[t.dataset.id] = true; S.onboarded = true; save(); toast('Saved to My Spots'); setTimeout(()=>NAV.go('home',{},{reset:1}), 600); };
ACTS.obhome = () => { S.onboarded = true; save(); NAV.go('home',{},{reset:1}); };
}
