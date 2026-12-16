{
/* ================= helpers ================= */
const C = window.CAFES;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = (n, cls='') => `<img class="ic ${cls}" src="a/${n}.svg" alt="">`;
const gl = (n, cls='') => `<img class="${cls}" src="a/g-${n}.svg" alt="" style="width:20px;height:20px">`;
const P = o => esc(JSON.stringify(o));
const now = window.NOW();
const DAY = now.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase();
const HOUR = now.getHours();
const GREET = HOUR < 12 ? 'Good morning' : HOUR < 18 ? 'Good afternoon' : 'Good evening';
const HOODNAME = () => window.HOODS[S.hood].name;
const TIME = now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(' ',' ').replace(' ',' ');

/* ================= state ================= */
let S = {
  saved:{}, hood:'columbus',
  filters:{noise:'',must:['Wifi','Outlets'],when:[],walk:'10 min'},
  query:'', location:true, visited:[], name:'friend', companion:'spot',
  review:{}, prefs:null, onboarded:false
};
// Live demo: open the site with ?demo (optionally &name=Alex). Every page load starts fresh in Columbus Circle with Hopper's onboarding.
const QS = new URLSearchParams(location.search);
if(QS.has('demo')){ try{ localStorage.removeItem('cafe-proto'); }catch(e){} Object.assign(S, {demo:true, hood:'columbus', name:(QS.get('name')||'friend').slice(0,14)}); }
else try{ const s = JSON.parse(localStorage.getItem('cafe-proto')||'null'); if(s) S = Object.assign(S, s); }catch(e){}
if(!window.HOODS[S.hood]) S.hood = Object.keys(window.HOODS)[0];   // older saved data may point at an area that's gone
S.reviews = S.reviews || {};   // posted reviews: {cafeId: {face, wifi, noise, outlets, check, note, at}}
S.stampAt = S.stampAt || {};   // when each café's stamp was earned
const save = () => { try{ localStorage.setItem('cafe-proto', JSON.stringify(S)); }catch(e){} };
window.S = S;

/* ================= shared pieces ================= */
const sbar = (light) => `<div class="sbar ${light?'light':''}"><span>9:41</span><svg width="72" height="14" viewBox="0 0 72 14" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="7" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="13" rx="1"/><path d="M33 4.5a9 9 0 0 1 12 0l-1.6 1.7a6.6 6.6 0 0 0-8.8 0zM35.7 7.4a5 5 0 0 1 6.6 0L39 11z"/><rect x="50" y="1" width="20" height="11" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="52.5" y="3.5" width="15" height="6" rx="1.8"/></svg></div>`;
const mascot = (cls='') => `<img class="${cls}" src="a/mascot-${S.companion||'spot'}.svg" alt="Spot, your café buddy">`;
const backBtn = () => `<button class="ib sk" data-back aria-label="Back">${gl('back','back')}</button>`;
const dock = (on) => `<nav class="dock" aria-label="Main">${[['home','home','Home'],['map','map','Map'],['passport','passport','Passport'],['me','me','Me']].map(([k,i,l]) =>
  `<button class="tab sk ${on===k?'on':''}" data-tab="${k}" aria-label="${l}"><span class="ni" style="--m:url(a/nav-${i}.svg)"></span></button>`).join('')}</nav>`;
const buddy = (k) => `<button class="buddy sk" data-go="chat" data-p='${P({k})}' aria-label="Ask Spot"><span class="tag">Ask</span>${mascot()}</button>`;
const pill = (t, i) => `<span class="pill sk">${ic(i,'s34')}<span class="pt">${esc(t)}</span></span>`;
const btn = (label, icon='arrow', attrs='') => `<button class="btn" ${attrs}><span class="well"><img src="${icon.includes('/')?icon:'a/'+(icon==='passport'?'passport':'g-'+icon)}.svg" alt=""></span><span class="lb">${label}</span></button>`;
const heart = (id) => `<button class="hearttog" data-act="save" data-id="${id}" aria-label="Save">${ic(S.saved[id]?'g-heart':'heart','s22')}</button>`;
const photoBox = (c, size=84) => c.photo ? `<span class="photo sk" style="width:${size}px;height:${size}px;background:url('${esc(c.photo)}') center/cover"></span>` : `<span class="photo sk" style="width:${size}px;height:${size}px">${ic(c.icon, size>60?'s40':'s28')}</span>`;
const ccard = (c, rank, o={}) => `<button class="ccard sk" data-go="${o.go||'cafe'}" data-p='${P({id:c.id})}' style="${o.w?`width:${o.w}px`:''}">
  ${rank?`<span class="rank sk">${rank}</span>`:''}
  ${photoBox(c)}
  <span class="info"><span class="nm">${esc(c.name)}</span><span class="cap">${esc(c.cross.replace(/^(at|between) /,''))} · ${c.walk} min</span>
  <span class="ds">${esc(o.line||c.desc)}</span><span style="padding:4px 0 3px">${pill(o.pill?o.pill[0]:c.pill.t, o.pill?o.pill[1]:c.pill.i)}</span></span></button>`;
const toast = (t) => { const d=document.createElement('div'); d.className='toast'; d.textContent=t; phone.appendChild(d); setTimeout(()=>d.remove(),1800); };
/* A posted review, shown on the profile and on the café's Reviews tab. */
const FACE_LABEL = {'face-meh':'Meh','face-okay':'Okay','face-good':'Good','face-love':'Loved it'};
function whenLabel(iso){ const d = new Date(iso), now = window.NOW(), day = 864e5, t = d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  const dd = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / day);
  return dd <= 0 ? `Today · ${t}` : dd === 1 ? `Yesterday · ${t}` : d.toLocaleDateString('en-US',{month:'short', day:'numeric'}); }
function reviewCard(id, opt = {}){ const r = S.reviews[id], c = C[id]; if(!r || !c) return '';
  const tags = [r.wifi && `Wifi: ${r.wifi.toLowerCase()}`, r.noise && r.noise, r.outlets && (r.outlets==='None' ? 'No outlets' : `${r.outlets} outlets`), r.check && r.check!=='Not sure' && `Easy seat: ${r.check.toLowerCase()}`].filter(Boolean);
  return `<${opt.link?'button':'div'} class="myrev sk" ${opt.link?`data-go="cafe" data-p='${P({id, tab:'reviews'})}'`:''}>
    <div class="mr-top">${opt.cafe ? photoBox(c, 52) : ''}<div class="mr-who">${opt.cafe ? `<b>${esc(c.short)}</b>` : `<b>${esc(S.name)}</b>`}<span class="cap">${esc(whenLabel(r.at))}</span></div>
      <span class="mr-face">${ic(r.face,'s36')}<span>${FACE_LABEL[r.face]||''}</span></span></div>
    <div class="mr-tags"><span class="mr-ver">${ic('star')}Verified visit</span>${tags.map(t=>`<span class="mr-tag">${esc(t)}</span>`).join('')}</div>
    ${r.note ? `<p class="mr-note">“${esc(r.note)}”</p>` : ''}
  </${opt.link?'button':'div'}>`; }
window.UI = {esc, ic, gl, P, sbar, mascot, backBtn, dock, buddy, pill, btn, ccard, photoBox, toast, save, C, reviewCard, whenLabel};

/* ================= router ================= */
const phone = document.getElementById('phone');
const SCREENS = window.SCREENS = {};
const OVERLAY = new Set(['filters','preview','checkin','menuSheet']);
let hist = [];
function go(name, p={}, opt={}){
  if(!SCREENS[name]) name='home';
  if(opt.replace) hist.pop();
  if(opt.reset) hist = [];
  hist.push({name, p});
  render(OVERLAY.has(name) ? '' : 'enter');
}
function back(){
  if(hist.length > 1){ const leaving = hist.pop(); render(OVERLAY.has(leaving.name) ? '' : 'back'); }
  else go('home', {}, {reset:1});
}
function render(anim){
  const cur = hist[hist.length-1];
  phone.innerHTML = `<div class="scr ${anim}" data-screen="${cur.name}">${SCREENS[cur.name](cur.p||{})}</div><div class="homebar"></div>`;
  try{ history.replaceState(null,'','#'+cur.name); }catch(e){}
  const hook = SCREENS[cur.name].after; if(hook) hook(cur.p||{});
}
window.NAV = {go, back, render, get cur(){return hist[hist.length-1]}};
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); const c = hist[hist.length-1]; if(h && SCREENS[h] && (!c || c.name!==h)) go(h, h==='mode'?{m:'work'}:{}); });

phone.addEventListener('click', e => {
  const t = e.target.closest('[data-go],[data-back],[data-tab],[data-act]'); if(!t || t.disabled) return;
  if(t.dataset.drag==='1') return;
  if(t.hasAttribute('data-back')) return back();
  if(t.dataset.tab) return go(t.dataset.tab, {}, {reset:1});
  if(t.dataset.go){ const p = t.dataset.p ? JSON.parse(t.dataset.p) : {}; return go(t.dataset.go, p, {replace: t.hasAttribute('data-replace')}); }
  const a = ACTS[t.dataset.act]; if(a) a(t, e);
});
// Chat boxes: grow with the text (up to 4 lines); Enter sends, Shift+Enter adds a line.
const grow = ta => { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; };
phone.addEventListener('submit', e => { const ta = e.target.querySelector && e.target.querySelector('.composer textarea, textarea[name=m]'); if(ta) setTimeout(() => { ta.style.height = ''; }, 0); }, true);
phone.addEventListener('input', e => { if(e.target.matches('.composer textarea')) grow(e.target); });
phone.addEventListener('keydown', e => { const t = e.target; if(t.matches('.composer textarea') && e.key==='Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); t.form.requestSubmit(); } });
const ACTS = window.ACTS = {
  save(t){ const id=t.dataset.id; S.saved[id]=!S.saved[id]; save(); toast(S.saved[id]?'Saved to My Spots':'Removed from My Spots'); render(''); },
};

/* ================= HOME ================= */
/* ================= HOME =================
   Top: Spot's bubble (tap to chat). Middle: "Picked for you" — Gemini orders the cafés and writes each card's
   reason tag (falls back to the points ranking below). Bottom: a card that changes with your café friend. */
const FRIEND_OF = () => S.companion || 'spot';
const fname = () => S.friendName || 'Spot';
const isOpen = c => { const o = window.openState(c); return o.known ? o.open : null; };
const SIGNATURE = /babka|bombol|crêpe|crepe|cake|tiramisu|pastr|croissant|doughnut|cookie|muffin|focaccia|cornett/i;
const SEATS_BIG = /lots of|plenty|spacious|communal|couches|back room|atrium|big (room|tables|space)/i;
const COZY_SEATS = /couch|plush|armchair|corner|booth|cozy|quiet room|nook|velvet/i;
// Short, fact-based reason tags. Order of preference depends on the café friend.
const TAGS = {
  late:  c => isOpen(c) && c.closes >= 20 && HOUR >= 15 && 'Open late',
  quiet: c => c.noise === 'quiet' && 'Usually quiet',
  plugs: c => c.outlets === 'yes' && 'Plugs at tables',
  wifi:  c => c.wifi === 'yes' && 'Free wifi',
  seats: c => SEATS_BIG.test(c.seats) && 'Lots of seats',
  food:  c => c.food && c.food.split(',').length >= 3 && 'Lots of food',
  espresso: c => /espresso/i.test(c.knownFor) && 'Great espresso',
  sig:   c => c.knownFor && SIGNATURE.test(c.knownFor) && sigName(c),
  near:  c => c.walk <= 3 && `${c.walk} min away`,
};
// "Signature Mille Crêpes; tiramisu latte" -> "Mille Crêpes"; "Tiramisu cups and matcha" -> "Tiramisu cups"
function sigName(c){ let t = c.knownFor.split(/[;(,]/)[0].replace(/^(signature|the|house-?made)\s+/i,'').trim();
  if(t.length > 22) t = t.split(/ and | with /)[0]; if(t.length > 22) t = t.split(' ').slice(0,3).join(' ');
  return t.charAt(0).toUpperCase() + t.slice(1); }
const TAG_ORDER = {spot:['plugs','wifi','seats','late','quiet','near'], sipper:['quiet','seats','late','sig','near'],
  social:['seats','food','late','sig','near'], sweet:['sig','food','late','near'], pastry:['near','espresso','late','sig']};
// Picks the first fitting tag that isn't already used on another card (so the carousel doesn't repeat itself).
function localTag(c, used = new Set()){ let order = [...TAG_ORDER[FRIEND_OF()]]; if(HOUR >= 17 && !order.includes('late')) order.splice(2, 0, 'late');
  const all = [...new Set([...order, 'sig', 'food', 'espresso', 'seats', 'quiet', 'wifi', 'late', 'near'])].map(k => TAGS[k](c)).filter(Boolean);
  const t = all.find(x => !used.has(x)) || all[0] || (isOpen(c) ? 'Open now' : 'Worth a visit'); used.add(t); return t; }
function localScore(c){ const f = FRIEND_OF(), p = S.prefs || {}, must = p.must || [], o = window.openState(c);
  let s = o.known ? (o.open ? 4 : -8) : -1;
  if(f==='spot') s += (c.outlets==='yes'?2:c.outlets==='limited'?.5:0) + (c.wifi==='yes'?1.5:0) + (c.laptops==='welcome'?1.5:c.laptops==='okay'?.5:0);
  if(f==='sipper') s += (c.noise==='quiet'?2:c.noise==='soft buzz'?1:0) + (COZY_SEATS.test(c.seats)?1.5:0);
  if(f==='social') s += (SEATS_BIG.test(c.seats)?2:0) + (c.food?1:0) + (c.noise==='lively'?.5:0);
  if(f==='sweet') s += (SIGNATURE.test(c.knownFor+' '+c.food)?2.5:0);
  if(f==='pastry') s += (c.walk<=3?2:0) + (/espresso/i.test(c.knownFor)?.5:0);
  s += (must.includes('Wifi')&&c.wifi==='yes'?1:0) + (must.includes('Outlets')&&c.outlets==='yes'?1:0) + (must.includes('Snacks')&&c.food?1:0) + (must.includes('Restroom')&&c.restroom==='yes'?.5:0);
  return s - .12 * c.walk; }
const localRank = () => { const used = new Set(); return hoodCafes(S.hood).sort((a,b) => localScore(b) - localScore(a)).slice(0, 6).map(c => ({id:c.id, tag:localTag(c, used)})); };
const rankKey = () => [S.hood, FRIEND_OF(), HOUR, JSON.stringify(S.prefs ? {w:S.prefs.why, m:S.prefs.must, n:S.prefs.noises, v:S.prefs.vibes} : 0)].join('|');
let RANKING = null; // {key, picks, src}
const recCard = (c, i, tag) => `<button class="hrec sk" data-go="cafe" data-p='${P({id:c.id})}'>
  <span class="rank sk">${i+1}</span>
  <span class="rtop">${photoBox(c, 96)}<span class="info"><span class="nm">${esc(c.name)}</span>
    <span class="cap">${esc(c.cross.replace(/^(at|between) /,''))} · ${c.walk} min${(o => o.known ? (o.open ? ` · till ${o.until}` : ' · closed now') : '')(window.openState(c))}</span>
    <span class="ds">${esc(c.desc)}</span></span></span>
  <span class="rtag">${ic('d-sparkle')}${esc(tag)}</span></button>`;
const recSkeleton = () => [0,1].map(() => `<div class="hrec sk skel"><span class="rtop"><span class="photo sk" style="width:96px;height:96px"></span><span class="info"><i></i><i></i><i></i></span></span><span class="rtag"><i></i></span></div>`).join('');
const recHTML = r => { const used = new Set(r.picks.map(x => x.tag).filter(Boolean)); return r.picks.map((x,i) => recCard(C[x.id], i, x.tag || localTag(C[x.id], used))).join(''); };
async function aiOn(){ if(window.__AI_ON !== undefined) return window.__AI_ON;
  try{ const r = await fetch('api/spot'); const j = r.ok ? await r.json() : {}; window.__AI_ON = !!j.ok; }catch(e){ window.__AI_ON = false; } return window.__AI_ON; }
async function ensureRank(){
  const key = rankKey(); if(RANKING && RANKING.key === key) return;
  const cached = S.ranking; if(cached && cached.key === key && cached.picks.every(x => C[x.id])){ RANKING = cached; return paintRank(); }
  let picks = null, src = 'local';
  if(await aiOn()){
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4500);
    try{
      const cafes = hoodCafes(S.hood).map(c => ({id:c.id, name:c.name, walkMin:c.walk, hours:c.hours, openNow:isOpen(c), wifi:c.wifi, outlets:c.outlets, laptops:c.laptops,
        noise:c.noise, seating:c.seats, food:c.food, knownFor:c.knownFor, goodFor:c.goodFor}));
      const r = await fetch('api/spot', {method:'POST', signal:ctl.signal, headers:{'content-type':'application/json'}, body:JSON.stringify({mode:'rank', cafes,
        friend:S.personality || FRIEND_OF(), prefs:S.prefs || {}, time:window.NOW().toLocaleString('en-US',{weekday:'long', hour:'numeric', minute:'2-digit'})})});
      const j = r.ok ? await r.json() : null;
      if(j && j.picks && j.picks.length >= 3) { picks = j.picks.filter(x => C[x.id] && C[x.id].nb === S.hood); src = 'ai'; }
    }catch(e){} finally{ clearTimeout(t); }
  }
  if(!picks || picks.length < 3){ picks = localRank(); src = 'local'; }
  RANKING = S.ranking = {key, picks, src}; save(); paintRank();
}
function paintRank(){ const el = document.getElementById('recs'); if(!el || !RANKING) return;
  el.innerHTML = recHTML(RANKING); el.classList.add('in');
  const by = document.getElementById('pickby'); if(by) by.textContent = `${fname()} picked these for ${HOUR>=17?'tonight':'today'} · best first`; }

/* ---- the card that changes with your café friend ---- */
const FRIEND_CARD = {
  spot: () => { // most outlets + seating, preferring the café you've visited most
    const visits = id => S.visited.filter(v => v === id).length;
    const c = hoodCafes(S.hood).filter(c => isOpen(c) !== false).sort((a,b) => fscore(b) - fscore(a))[0];
    function fscore(c){ return visits(c.id)*3 + (c.outlets==='yes'?3:c.outlets==='limited'?1:0) + (c.wifi==='yes'?2:0) + (c.laptops==='welcome'?2:c.laptops==='okay'?1:0) + (SEATS_BIG.test(c.seats)?2:0) - .1*c.walk; }
    return c && {c, eyebrow: visits(c.id) ? 'Your usual desk' : 'Your desk for today', title:`Best for laptops: ${c.short}`,
      stats:[['outlet','Outlets', c.outlets==='yes'?'Plenty':c.outlets==='limited'?'A few':'Not sure'], ['wifi','Wifi', c.wifi==='yes'?'Yes':c.wifi==='no'?'No':'Not sure'],
             ['laptop','Laptops', c.laptops==='welcome'?'Welcome':c.laptops==='okay'?'Okay':'Not sure'], ['people','Seats', SEATS_BIG.test(c.seats)?'Lots':'Some']], cta:'Claim a seat'}; },
  sipper: () => {
    const c = hoodCafes(S.hood).filter(c => isOpen(c)).sort((a,b) => sip(b) - sip(a))[0];
    function sip(c){ return (c.noise==='quiet'?3:c.noise==='soft buzz'?1.5:c.noise==='lively'?-1.5:0) + (COZY_SEATS.test(c.seats)?2:0) + ((c.closes||0) - HOUR)/3 - .1*c.walk; }
    const o = c && window.openState(c), left = c && c.closes ? Math.max(0, c.closes - (window.NOW().getHours() + window.NOW().getMinutes()/60)) : 0;
    return c && {c, eyebrow:'A corner to linger', title:`No rush at ${c.short}`, stats:[['moon','Noise', c.noise==='unknown'?'Not sure':c.noise.replace(/^./,m=>m.toUpperCase())],
      ['clock','Stay until', o.known?o.until:'Not sure'], ['book','Time left', left?`${Math.floor(left)}h ${Math.round((left%1)*60)}m`:'—'], ['heart','Seats', COZY_SEATS.test(c.seats)?'Cozy':'Some']], cta:'Find my corner'}; },
  social: () => {
    const c = hoodCafes(S.hood).filter(c => isOpen(c) !== false).sort((a,b) => soc(b) - soc(a))[0];
    function soc(c){ return (SEATS_BIG.test(c.seats)?3:0) + (c.food?1.5:0) + (c.noise==='lively'?1:0) + (isOpen(c)?2:0) - .1*c.walk; }
    return c && {c, eyebrow:'Bring the crew', title:`Room for everyone at ${c.short}`, stats:[['people','Seats', SEATS_BIG.test(c.seats)?'Lots':'Some'],
      ['cup','Food', c.food ? 'Yes' : 'Drinks'], ['chat','Vibe', c.noise==='unknown'?'Not sure':c.noise.replace(/^./,m=>m.toUpperCase())], ['walk','Walk', `${c.walk} min`]], cta:"Let's go", act:'meetup'}; },
  sweet: () => {
    const list = hoodCafes(S.hood).filter(c => isOpen(c) !== false && SIGNATURE.test(c.knownFor)), day = Math.floor(window.NOW().getTime()/864e5);
    const c = list.length ? list.sort((a,b)=>a.id<b.id?-1:1)[day % list.length] : null;
    return c && {c, eyebrow:'Treat of the day', title:c.knownFor.split(/[;(]/)[0].trim(), big:true, line:`at ${c.short} · ${c.walk} min walk`, cta:'Go get it'}; },
  pastry: () => {
    const list = hoodCafes(S.hood).filter(c => isOpen(c)).sort((a,b) => a.walk - b.walk), c = list[0];
    return c && {c, eyebrow:'Quickest cup', title:`${c.short}, ${c.walk} min away`, alts:list.slice(1,3), cta:'Walk there'}; },
};
function friendCard(){ const k = FRIEND_OF(), d = FRIEND_CARD[k] && FRIEND_CARD[k](); if(!d) return '';
  const c = d.c, o = window.openState(c);
  return `<section class="fcard sk fc-${k}">
    <div class="fc-head"><img src="a/mascot-${k}.svg" alt=""><div><span class="eyebrow">${esc(d.eyebrow)}</span><span class="cap">${esc(fname())}'s pick for a ${esc((S.personality||'Locked-in Regular'))}</span></div></div>
    ${d.big ? `<div class="fc-hero" style="background-image:url('${esc(c.photo||'')}')"></div>` : ''}
    <h3 class="fc-title">${esc(d.title)}</h3>
    ${d.line ? `<p class="fc-line">${esc(d.line)}${o.known&&o.open?` · open till ${o.until}`:''}</p>` : ''}
    ${d.stats ? `<div class="fc-stats">${d.stats.map(([i,l,v])=>`<div>${ic(i,'s28')}<span class="cap">${l}</span><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
    ${d.alts ? `<div class="fc-alts">${d.alts.map(a=>`<button data-go="cafe" data-p='${P({id:a.id})}'><b>${esc(a.short)}</b><span>${a.walk} min</span></button>`).join('')}</div>` : ''}
    <div class="fc-cta">${d.act?`<button class="btn2 sk sm" data-act="${d.act}" data-id="${c.id}">Invite friends</button>`:''}${btn(d.cta,'arrow',`data-go="cafe" data-p='${P({id:c.id})}'`).replace('class="btn"','class="btn sm"')}</div>
  </section>`; }
ACTS.meetup = async (t) => { const c = C[t.dataset.id], text = `Meet at ${c.name} (${c.addr})?`;
  try{ if(navigator.share){ await navigator.share({title:'Meet up?', text}); return; } await navigator.clipboard.writeText(text); toast('Invite copied. Paste it in your group chat!'); }catch(e){ toast('Invite: ' + text); } };

const openFirst = list => list.map((c,i)=>({c,i,o:window.openState(c)})).sort((a,b)=>((b.o.open?1:0)-(a.o.open?1:0)) || a.i-b.i).map(x=>x.c);
const openPill = c => { const o = window.openState(c); return o.known && o.open ? ['Open till '+o.until,'clock'] : null; };
window.UI_OPEN = {openFirst, openPill};
SCREENS.home = () => {
  const ready = RANKING && RANKING.key === rankKey() ? RANKING : (S.ranking && S.ranking.key === rankKey() && S.ranking.picks.every(x=>C[x.id]) ? (RANKING = S.ranking) : null);
  return `${sbar()}
<header class="hdr hhdr">
  <div class="t"><div class="eyebrow hoodbtn one">${DAY} · ${window.HOODS[S.hood].label}</div><h1 class="h1 one" style="--gsz:${(n => n <= 19 ? '1.625rem' : n <= 23 ? '1.375rem' : '1.2rem')((GREET + S.name).length + 3)}">${GREET}, ${esc(S.name)}!</h1></div>
  <div class="wx sk" id="wx" ${WX && WX.hood===S.hood ? '' : 'hidden'}>${WX && WX.hood===S.hood ? wxHTML(WX) : ''}</div>
</header>
<main class="body stack hbody">
  <button class="msg-row hbub" data-go="chat" data-p='${P({k:'home'})}' aria-label="Chat with ${esc(fname())}">${mascot('mascot')}
    <span class="bubble sk">${S.location?`I've got cozy spots all around ${HOODNAME()}. What are we doing ${HOUR>=17?'tonight':'today'}?`:`Location's off, so I'm showing ${HOODNAME()}. What's the plan?`}
      <span class="chatcta">${ic('chat','s22')}Chat with me</span></span>
</button>
  ${S.location?'':locBanner('Turn it on for walk times and "near you" picks.')}
  <i class="hgrow"></i>
  <div class="between hsec"><div><h2 class="h2">Picked for you</h2><div class="cap pickby" id="pickby">${ready?`${esc(fname())} picked these for ${HOUR>=17?'tonight':'today'} · best first`:`${esc(fname())} is picking the best spots for you…`}</div></div><button class="link" data-go="results">See all</button></div>
  <div class="hscroll recs ${ready?'in':''}" id="recs">${ready?recHTML(ready):recSkeleton()}</div>
  <i class="hgrow"></i>
  ${friendCard()}
  <i class="hgrow last"></i>
</main>
${dock('home')}`; };
SCREENS.home.after = () => { ensureRank(); ensureWeather(); };

/* ---- live temperature (Open-Meteo: free, no key). Hidden if it can't load. ---- */
const WX_AT = {columbus:[40.7681,-73.9819]};
let WX = null;
const wxKind = (code, day) => code <= 1 ? (day ? ['sun','Clear'] : ['moon','Clear']) : code <= 3 ? ['cloud','Cloudy'] : code <= 48 ? ['cloud','Foggy']
  : code <= 67 || (code >= 80 && code <= 82) ? ['cloud','Rain'] : code <= 77 || code === 85 || code === 86 ? ['cloud','Snow'] : ['cloud','Storms'];
const wxHTML = w => { const [i, t] = wxKind(w.code, w.day); return `${ic(i,'s28')}<span><b>${Math.round(w.temp)}°F</b><span>${t}</span></span>`; };
async function ensureWeather(){
  const h = S.hood; if(WX && WX.hood === h && Date.now() - WX.at < 15*60e3) return;
  try{
    const c = JSON.parse(sessionStorage.getItem('wx-'+h) || 'null');
    if(c && Date.now() - c.at < 15*60e3){ WX = c; return paintWx(); }
  }catch(e){}
  try{
    const [la, lo] = WX_AT[h] || WX_AT.columbus, ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&current=temperature_2m,weather_code,is_day&temperature_unit=fahrenheit&timezone=America%2FNew_York`, {signal:ctl.signal});
    clearTimeout(t); const j = await r.json(), cur = j.current;
    if(cur && typeof cur.temperature_2m === 'number'){ WX = {hood:h, temp:cur.temperature_2m, code:cur.weather_code, day:!!cur.is_day, at:Date.now()};
      try{ sessionStorage.setItem('wx-'+h, JSON.stringify(WX)); }catch(e){} paintWx(); }
  }catch(e){}
}
function paintWx(){ const el = document.getElementById('wx'); if(!el || !WX || WX.hood !== S.hood) return; el.innerHTML = wxHTML(WX); el.hidden = false; }
ACTS.hood = () => { const ks = Object.keys(window.HOODS); S.hood = ks[(ks.indexOf(S.hood)+1)%ks.length]; S.mapPos = null; save(); toast('Showing '+HOODNAME()); render(''); };
const locBanner = (t) => `<div class="locb sk">${ic('pin','s34')}<div style="flex:1"><b>Location is off</b><div>${t}</div></div><button class="chip sk sm2" data-act="loc">Turn on</button></div>`;
ACTS.loc = () => { S.location = !S.location; save(); toast(S.location?'Location on':'Location off'); render(''); };

/* ================= SEARCH ================= */
const findHdr = (title='Find a café', eb=`${DAY} · ${window.HOODS[S.hood].label}`) => `<header class="hdr">${backBtn()}<div class="t"><div class="eyebrow">${eb}</div><h1 class="h1">${title}</h1></div></header>`;
const searchRow = (val, ph='Cafés, areas, vibes...') => `<form class="srow" data-search>
  <label class="field sk">${gl('search')}<input name="q" value="${esc(val||'')}" placeholder="${ph}" autocomplete="off" enterkeyhint="search" aria-label="Search cafés"></label>
  <button type="button" class="btn2 sk" data-go="filters">Filters</button></form>`;
SCREENS.search = () => { const near = window.ranked(S.hood,'work').slice(0,3);
  return `${sbar()}${findHdr()}
<main class="body stack g14">
  ${searchRow(S.query)}
  <div class="between"><h2 class="h2">Try these</h2><button class="cap" data-act="clearRecent" style="font:600 var(--t-small) var(--fd)">${S.noRecent?'':'Clear'}</button></div>
  <div class="card sk stack" style="padding:10px 14px;gap:2px">${(S.noRecent?[]:[['wifi + outlets',HOODNAME()+' · laptop spots','wifi outlets'],[near[0]?.name||'',near[0]?.area||'',near[0]?.short||''],['patio',HOODNAME()+' · outdoor seats','patio']]).map(([a,b,q])=>
    `<button class="recent" data-act="runq" data-q="${esc(q)}">${ic('clock','s34')}<span style="flex:1;text-align:left"><b>${esc(a)}</b><span class="cap">${esc(b)}</span></span>${gl('arrow')}</button>`).join('')||'<p class="cap" style="margin:8px 0">No suggestions.</p>'}</div>
  <h2 class="h2" style="margin-top:6px">Quick filters</h2>
  <div class="chips">${['Quiet','Outlets','Wifi','Patio','Food','Restroom'].map(q=>`<button class="chip sk" data-act="runq" data-q="${q}">${q}</button>`).join('')}</div>
  <div class="nudge sk">${mascot('nmg')}<span>Not sure what you want? Tell me about your day.</span><button class="chip sk" data-go="chat" data-p='${P({k:'home'})}'>Ask me</button></div>
</main>${buddy('home')}${dock('home')}`; };
ACTS.clearRecent = () => { S.noRecent = true; render(''); };
ACTS.runq = (t) => { S.query = t.dataset.q; S.filters = {noise:'',must:[],when:[],walk:''}; go('results'); };
phone.addEventListener('submit', e => { const f = e.target.closest('[data-search]'); if(!f) return; e.preventDefault(); S.query = f.q.value.trim(); go('results', {}, {replace: NAV.cur.name==='results'}); });

/* ================= FILTERS (sheet) ================= */
const FG = {noise:['Noise',['Quiet','Soft buzz','Lively'],1],must:['Must-haves',['Wifi','Outlets','Restroom','Patio','Food'],0],
  when:['Laptops',['Laptops welcome'],0],walk:['Walk',['5 min','10 min','20 min'],1]};
function matches(){
  const f = S.filters, q = S.query.toLowerCase().trim();
  const pool = q ? Object.values(C) : hoodCafes(S.hood);
  return pool.filter(c => {
    if(q){ const words = q.split(/[\s·+,]+/).filter(Boolean);
      const hay = [c.name,c.area,c.addr,c.desc,c.tip,c.knownFor,c.food,c.seats,c.noise,c.good.wifi?'wifi':'',c.good.outlet?'outlets':'',c.outdoor?'patio outdoor':'',c.food?'food':'',c.good.restroom?'restroom bathroom':'',c.quiet?'quiet':''].join(' ').toLowerCase();
      if(!words.every(w => hay.includes(w) || (w.length>3 && hay.includes(w.slice(0,-1))))) return false; }
    if(f.noise==='Quiet' && c.noise!=='quiet') return false;
    if(f.noise==='Soft buzz' && !(c.noise==='soft buzz'||c.noise==='quiet')) return false;
    if(f.noise==='Lively' && c.noise!=='lively') return false;
    if(f.must.includes('Wifi') && !c.good.wifi) return false;
    if(f.must.includes('Outlets') && !c.good.outlet) return false;
    if(f.must.includes('Restroom') && !c.good.restroom) return false;
    if(f.must.includes('Patio') && !c.outdoor) return false;
    if(f.must.includes('Food') && !c.food) return false;
    if(f.when.includes('Laptops welcome') && !/welcome|weekday|daytime|okay/.test(c.laptops)) return false;
    if(f.walk && !q && c.walk > parseInt(f.walk)) return false;
    return true;
  }).sort((a,b)=>a.walk-b.walk);
}
SCREENS.filters = () => {
  const f = S.filters, n = matches().length;
  const base = NAV.cur && hist.length>1 ? hist[hist.length-2] : {name:'search',p:{}};
  return `${SCREENS[base.name==='filters'?'search':base.name](base.p)}
  <div class="dim" data-back></div>
  <section class="sheet" aria-label="Filters"><button class="ib sk close" data-back aria-label="Close">${gl('back','down')}</button><div class="grab"></div>
    <div class="between"><h2 class="h1" style="font-size:var(--t-heading)">Filters</h2><button class="cap" data-act="fclear" style="font:600 var(--t-small) var(--fd)">Clear all</button></div>
    <p class="cap" style="margin:4px 0 6px">Pre-set from your preferences. Change anything.</p>
    ${Object.entries(FG).map(([k,[lab,opts,single]])=>`<h3 class="flab">${lab}</h3><div class="chips">${opts.map(o=>{
      const on = single ? f[k]===o : f[k].includes(o);
      return `<button class="chip sk ${on?'on':''}" data-act="ftog" data-k="${k}" data-o="${o}">${o}</button>`}).join('')}</div>`).join('')}
    <div style="height:18px"></div>
    ${btn(n?`Show ${n} café${n>1?'s':''}`:'No matches, loosen a filter','arrow',`data-go="results" ${base.name==='results'?'data-back':''} ${n?'':'disabled style="opacity:.6"'}`)}
  </section>`;
};
SCREENS.filters.after = () => { const sh = phone.querySelector('.sheet'); if(sh && window.__sheetScroll){ sh.scrollTop = window.__sheetScroll; window.__sheetScroll=0; } };
ACTS.ftog = (t) => { const {k,o} = t.dataset, single = FG[k][2];
  if(single) S.filters[k] = S.filters[k]===o ? '' : o; else { const a=S.filters[k]; a.includes(o)?a.splice(a.indexOf(o),1):a.push(o); }
  save(); window.__sheetScroll = phone.querySelector('.sheet').scrollTop; render(''); };
ACTS.fclear = () => { S.filters = {noise:'',must:[],when:[],walk:''}; S.query=''; save(); render(''); };

/* ================= RESULTS ================= */
SCREENS.results = () => {
  const list = matches(), f = S.filters;
  const active = [f.noise, ...f.must, ...f.when, f.walk && (f.walk+' walk')].filter(Boolean);
  const label = S.query || [f.noise.toLowerCase(), ...f.must.map(m=>m.toLowerCase())].filter(Boolean).join(' · ');
  return `${sbar()}${findHdr()}
  <main class="body stack g14">
    ${searchRow(label)}
    ${active.length?`<div class="chips row">${active.map(a=>`<button class="chip sk on" data-act="fremove" data-v="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:''}
    <div class="between"><span class="cap" style="font-size:var(--t-small)">Closest first</span>
      <div class="seg2 sk"><button class="on">List</button><button data-go="map">Map</button></div></div>
    ${list.length? list.map((c,i)=>ccard(c,i+1,{go:'preview',line:c.resultLine})).join('') :
      `<div class="card sk stack g10" style="align-items:center;text-align:center;padding:22px">${mascot('')}<b class="h2">Hmm, nothing fits all of that.</b><span class="cap">Try loosening a filter, or tell me what matters most.</span><button class="chip sk" data-act="fclear">Clear filters</button></div>`}
    <div class="nudge sk">${mascot('nmg')}<span>${list.length>3?`${list.length} is a lot. Tell me your plans and I'll pick 3.`:'Want me to double-check these for your plans?'}</span><button class="chip sk" data-go="chat" data-p='${P({k:'home'})}'>Ask</button></div>
  </main>${buddy('home')}${dock('home')}`;
};
ACTS.fremove = (t) => { const v = t.dataset.v, f = S.filters;
  if(f.noise===v) f.noise=''; else if(v.endsWith(' walk')) f.walk=''; else { f.must=f.must.filter(x=>x!==v); f.when=f.when.filter(x=>x!==v); } save(); render(''); };

/* ================= PREVIEW (sheet) ================= */
SCREENS.preview = (p) => {
  const c = C[p.id] || Object.values(C)[0], base = hist.length>1 ? hist[hist.length-2] : {name:'results',p:{}};
  return `${SCREENS[base.name](base.p)}<div class="dim" data-back></div>
  <section class="sheet" aria-label="${esc(c.name)}"><button class="ib sk close" data-back aria-label="Close">${gl('back','down')}</button><div class="grab"></div>
    <div class="row g14">${photoBox(c)}<div><h2 class="h1" style="font-size:var(--t-display)">${esc(c.name)}</h2><div class="cap">${esc(c.addr)} · ${c.walk} min walk</div></div></div>
    <div class="row" style="margin:16px 0 14px;gap:6px">${pill(c.pill.t,c.pill.i)}${c.good.outlet?pill('Outlets','outlet'):''}</div>
    <div class="why">${mascot('')}<div><div class="eyebrow" style="font-size:var(--t-caption)">Why it fits</div><div>${esc(c.desc)} ${esc(c.tip)}</div></div></div>
    <div style="height:16px"></div>${btn("I'm going",'arrow',`data-go="checkin" data-p='${P({id:c.id})}'`)}
    <div class="row" style="justify-content:center;margin-top:14px;gap:10px">
      <button class="chip sk" data-go="cafe" data-p='${P({id:c.id})}'>Full details</button>
      <button class="chip sk ${S.saved[c.id]?'on':''}" data-act="save" data-id="${c.id}">${S.saved[c.id]?'Saved':'Save'}</button>
      <button class="chip sk" data-go="chat" data-p='${P({k:'cafe',id:c.id})}'>Ask about it</button></div>
  </section>`;
};

/* ================= MODES: work / meet / taste ================= */
SCREENS.mode = (p) => {
  const k = window.MODES[p.m] ? p.m : 'work', m = window.MODES[k], list = window.ranked(S.hood, k).slice(0,4);
  const sel = S['mode_'+k] ?? 0;
  return `${sbar()}<header class="hdr">${backBtn()}<div class="t"><div class="eyebrow">${window.HOODS[S.hood].label} · ${TIME}</div><h1 class="h1">${m.title}</h1></div></header>
  <main class="body stack g12">
    <div class="seg sk">${[['work','laptop','Work'],['meet','people','Meet'],['taste','star','Taste']].map(([x,i,l])=>
      `<button class="${x===k?'on':''}" data-go="mode" data-replace data-p='${P({m:x})}'><span class="si" style="--m:url(a/s-${i}.svg)"></span>${l}</button>`).join('')}</div>
    <div class="note"><img class="spark" src="a/d-sparkle.svg" alt="">${m.note}</div>
    <div class="between"><span class="cap" style="font-size:var(--t-small)">${list.length} picks in ${HOODNAME()}</span><button class="cap" style="font:600 var(--t-small) var(--fd)" data-go="map">Map</button></div>
    ${list.map((c,i)=>`<button class="mcard sk" data-go="preview" data-p='${P({id:c.id})}'>
      <span class="row g12">${photoBox(c,56)}<span style="flex:1;text-align:left"><b class="h2">${esc(c.name)}</b><span class="cap" style="display:block">${esc(c.cross)} · ${c.walk} min walk</span></span><span class="rank sk" style="position:static">${i+1}</span></span>
      <span class="stats">${m.stats(c).map(([ii,l,v])=>`<span class="stat"><b>${ic(ii,'s18')}${l}</b><span>${esc(v)}</span></span>`).join('')}</span>
      <span class="tip"><img class="spark" src="a/d-sparkle.svg" alt="">${esc(c.tip)}</span></button>`).join('')}
    <p class="cap" style="text-align:center">From public guides, checked ${esc((Object.values(C)[0]||{}).checked||'')}. Things change, so check before you go.</p>
  </main>${buddy('home')}${dock('home')}`;
};
ACTS.modechip = (t) => { S['mode_'+t.dataset.k] = +t.dataset.i; render(''); };

/* ================= CAFÉ PAGE ================= */
const TABS = [['info','Info','#FFF8EB'],['menu','Menu','#F6D3CF'],['vibes','Vibes','#E3EDCB'],['reviews','Reviews','#DCD6F2']];
const TICON = {info:'<svg viewBox="0 0 12 16"><rect width="12" height="16" rx="2" fill="currentColor"/><rect x="5" y="6" width="2" height="7" rx="1" fill="#FFF8EB"/><circle cx="6" cy="3.5" r="1.2" fill="#FFF8EB"/></svg>',
  menu:'<svg viewBox="0 0 16 16"><path d="M2 5h10v5a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="currentColor"/><path d="M12 6h1.5a2 2 0 0 1 0 4H12" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M5 1.5c0 1 1 1 1 2M8 1.5c0 1 1 1 1 2" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
  vibes:'<svg viewBox="0 0 16 16"><path d="M8 0c.6 4.2 3.8 7.4 8 8-4.2.6-7.4 3.8-8 8-.6-4.2-3.8-7.4-8-8 4.2-.6 7.4-3.8 8-8z" fill="currentColor"/></svg>',
  reviews:'<svg viewBox="0 0 16 15"><path d="M3 0h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7l-4 3v-3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z" fill="currentColor"/><rect x="4" y="4" width="8" height="1.6" rx=".8" fill="#FFF8EB"/><rect x="4" y="7" width="5" height="1.6" rx=".8" fill="#FFF8EB"/></svg>'};
const mapsUrl = c => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.name + ' ' + c.addr + ' New York NY');
// Header background: real photos fill the space; the illustrated storefronts (photos/<id>.svg) are lifted
// so the signature item sits above the name card, with the sidewalk color filling in below.
const heroBg = (c, lift = 96) => !c.photo ? '' : /\.svg$/i.test(c.photo)
  ? `style="background:url('${esc(c.photo)}') center -${lift}px/100% auto no-repeat, #E5C7AD"`
  : `style="background:url('${esc(c.photo)}') center/cover"`;
// Header pills: "Open • Until 8:30 PM" / "Closed • Opens 7 AM", or a cleaned-up hours string when we can't compute it.
const fmtT = h => window.fmtHour(h).replace(/(am|pm)$/, m => ' ' + m.toUpperCase());
function hoursPill(c){ const o = window.openState(c);
  if(o.known) return o.open ? {cls:'open', t:`Open • Until ${fmtT(c.closes)}`} : o.later ? {cls:'shut', t:`Closed • Opens ${fmtT(c.opens)}`} : {cls:'shut', t:'Closed now'};
  let h = (c.hours || '').replace(/\([^)]*\)/g, '').replace(/^about\s+/i, '').split(/[;,]/)[0].trim();
  if(!h || /not listed/i.test(h)) return {cls:'unk', t:'Hours not listed'};
  h = h.replace(/(\d)(am|pm)/gi, (m, d, ap) => d + ' ' + ap.toUpperCase());
  return {cls:'unk', t: h.length > 24 ? h.slice(0, 23).trim() + '…' : h};
}
// "Lots of seats: couches, plush chairs, and window stools; some outdoor seats" -> ["Lots of seats","Couches","Plush chairs","Window stools","Some outdoor seats"]
const toChips = v => (Array.isArray(v) ? v : String(v || '').split(/\s*[;,:]\s*|\s+and\s+|\s+plus\s+/i))
  .map(x => x.replace(/^(and|plus|with)\s+/i, '').trim()).filter(x => x && x.length > 1).map(x => x.charAt(0).toUpperCase() + x.slice(1)).slice(0, 8);
SCREENS.cafe = (p) => {
  const c = C[p.id] || Object.values(C)[0], tab = p.tab || 'info';
  return `<div class="hero" ${heroBg(c)}>${sbar()}
    <div class="hero-top">${backBtn()}<span style="flex:1"></span>
      <button class="savetog sk ${S.saved[c.id]?'on':''}" data-act="save" data-id="${c.id}"><span>${S.saved[c.id]?'Saved':'Save'}</span><i>${ic(S.saved[c.id]?'g-heart':'heart','s22')}</i></button>
      <button class="ib sk" data-go="map" data-p='${P({sel:c.id})}' aria-label="Show on map">${gl('arrow','up')}</button></div>
    ${c.photo?'':`<div class="ph-label"><b>${ic(c.icon,'s54')}</b><span class="cap" style="color:var(--cocoa)">No photos yet</span></div>`}
    <div class="nameplate sk"><div style="flex:1;min-width:0"><b>${esc(c.short)}</b><span class="hpills">${(h => `<span class="hpill ${h.cls}"><i></i>${esc(h.t)}</span>`)(hoursPill(c))}<span class="hpill walk">${ic('walk')}${c.walk} min walk</span></span></div>
      <button class="going sk push-s" data-go="checkin" data-p='${P({id:c.id})}'>I'm going ${gl('arrow')}</button></div>
    <div class="ftabs">${TABS.map(([k,l,bg])=>`<button class="ftab sk ${k===tab?'on':''}" style="--tb:${bg}" data-go="cafe" data-replace data-p='${P({id:c.id,tab:k})}'><span class="ti">${TICON[k]}</span>${l}</button>`).join('')}</div>
  </div>
  <main class="body drawer">${DRAWER[tab](c)}</main>
  ${buddy('cafe')}${dock('')}`;
};
const SW = [['wifi','Wifi','wifi'],['outlet','Outlets','outlet'],['moon','Quiet','moon'],['sun','Patio','sun'],['door','Restroom','restroom']];
const srcName = u => { try{ return new URL(u).hostname.replace(/^www\./,''); }catch(e){ return u; } };
const DRAWER = {
  info: c => `<p class="about">${esc(c.desc)}</p><div class="facts">${[['star','KNOWN FOR',c.knownFor||'Coffee','kf'],['people','SEATING',c.seats,'st']].map(([i,l,v,k])=>
      `<section class="fact"><h4>${ic(i)}${l}</h4><div class="fchips">${toChips(v).map(x=>`<span class="fchip ${k}">${esc(x)}</span>`).join('')}</div></section>`).join('')}</div>
    <h3 class="flab" style="margin-top:16px">Good for</h3>
    <div class="swatches">${SW.map(([i,l,k])=>{const v=c.good[k];
      return `<div class="sw ${v===false?'off':v===null?'unk':''}"><span class="dotw">${ic(i,'s42')}${v?`<img class="chk" src="a/g-check.svg" alt="">`:v===null?'<em class="qb">?</em>':''}</span><span>${v===false?'No '+l.toLowerCase():v===null?l+'?':l}</span></div>`}).join('')}</div>
    <div class="addr sk"><div style="flex:1"><b>${esc(c.addr)}</b><span class="cap" style="display:block">${esc(c.cross)}</span><a class="mlink" href="${mapsUrl(c)}" target="_blank" rel="noopener">Open in Google Maps ↗</a></div>
      <button class="pinbtn sk" data-go="map" data-p='${P({sel:c.id})}' aria-label="Show on Spot's map">${ic('pin','s28')}</button></div>`,
  menu: c => { const items = [c.knownFor, ...(c.food?c.food.split(/,\s*/):[])].filter(Boolean);
    return `<h3 class="flab" style="margin-top:0">What people go for</h3>
    <div class="mgrid">${items.map((n,i)=>`<div class="mi">${ic(['star','cup','heart','sun','fern','sparkle'][i%6],'s40')}<b>${esc(cap1(n))}</b></div>`).join('')}</div>
    <div class="note" style="margin-top:14px"><img class="spark" src="a/d-sparkle.svg" alt="">Full menus and prices aren't in Spot yet. Check the café's own site or Google Maps.</div>`; },
  vibes: c => `<div class="vcard"><div class="row" style="align-items:flex-start">${ic('people','s28')}<div><b>How busy it gets</b><span class="cap" style="display:block">This chart fills in as people check in. Be the first!</span></div></div>
      <div class="bars empty" role="img" aria-label="No check-ins yet">${Array.from({length:12},()=>'<i></i>').join('')}</div></div>
    <div class="vgrid">
      <div class="vcard"><div class="vh">${ic('wifi','s18')}WIFI</div><b>${LAB(c.wifi)}</b><span class="cap">${c.wifi==='limited'?'Reported slow or time-limited':c.outlets==='yes'?'Outlets available':''}</span></div>
      <div class="vcard"><div class="vh">${ic('moon','s18')}NOISE</div><b>${c.noise==='unknown'?'Not sure yet':cap1(c.noise)}</b></div>
      <div class="vcard"><div class="vh">${ic('laptop','s18')}LAPTOPS</div><b>${LAB(c.laptops)}</b></div>
      <div class="vcard"><div class="vh">${ic('sun','s18')}OUTSIDE</div><b>${c.outdoor?'Has outdoor seats':'Inside only'}</b></div></div>`,
  reviews: c => `${S.reviews[c.id] ? `<h3 class="flab" style="margin-top:0">Your review</h3>${reviewCard(c.id)}` : `<div class="vcard" style="align-items:center;text-align:center;padding:18px">${ic('face-good','s54')}<b class="h2">No verified reviews yet</b>
      <span class="cap">Check in when you visit and your review will be the first.</span>
      <button class="chip sk" style="margin-top:8px" data-go="checkin" data-p='${P({id:c.id})}'>I'm going</button></div>`}
    <h3 class="flab">What public guides say</h3>
    <div class="rcard"><p style="margin-top:0">${esc(c.tip)}</p><span class="rmeta">Sources: ${c.sources.map(u=>`<a class="mlink" href="${esc(u)}" target="_blank" rel="noopener">${esc(srcName(u))}</a>`).join(' · ')}</span></div>
    <p class="cap">Info last checked ${esc(c.checked)}. Hours and policies change, so double-check before you go.</p>`,
};
const cap1 = s => s ? s[0].toUpperCase()+s.slice(1) : s;
/* ================= CHECK IN (sheet) ================= */
const awning = () => `<div class="awning"><div class="valance"></div><div class="scallops">${Array.from({length:8},(_, i)=>`<i class="${i%2?'g':''}"></i>`).join('')}</div></div>`;
SCREENS.checkin = (p) => {
  const c = C[p.id] || Object.values(C)[0];
  return `<div class="hero" ${c.photo ? heroBg(c, 40).replace('style="','style="height:330px;') : 'style="height:330px"'}>${sbar()}<div class="hero-top">${backBtn()}<span style="flex:1"></span><button class="ib sk">${ic('heart','s22')}</button></div>
    ${c.photo?'':`<div class="ph-label" style="top:96px"><b>café photos</b><span>${[0,1,2,3].map(i=>`<i class="${i?'':'on'}"></i>`).join('')}</span></div>`}
    <div class="ci-name ${c.photo?'onphoto':''}"><b>${esc(c.name)}</b><span>${esc(c.addr)} · ${c.walk} min walk</span></div></div>
  <div class="dim" data-back style="top:0"></div>
  <section class="sheet sk ci" aria-label="Check in">${awning()}
    <div class="ci-art">${mascot('')}<img class="sp1" src="a/d-sparkle.svg" alt=""><img class="sp2" src="a/d-sparkle.svg" alt=""><img class="pinf" src="a/pin.svg" alt=""></div>
    <h2 class="h1" style="text-align:center;font-size:var(--t-display)">Made it to ${esc(c.short.replace(' Coffee',''))}?</h2>
    <p class="ci-p">Check in so your review counts as verified. You'll have 14 days to leave it, no rush.</p>
    <div style="text-align:center;margin:4px 0 18px"><span class="pill sk">${ic('pin','s34')}You're 20 m away</span></div>
    ${btn("I'm here!",'check',`data-go="review" data-replace data-p='${P({id:c.id})}'`)}
    <button class="txtbtn" data-back>Not yet</button>
  </section>`;
};

/* ================= REVIEW ================= */
const FACES = [['face-meh','Meh'],['face-okay','Okay'],['face-good','Good'],['face-love','Loved it']];
const QT = [['wifi','Wifi',['Fast','Slow']],['noise','Noise',['Quiet','Buzzy','Loud']],['outlets','Outlets',['Plenty','A few','None']]];
SCREENS.review = (p) => {
  const c = C[p.id] || Object.values(C)[0], r = S.review[c.id] || (S.review[c.id] = {face:'face-love',wifi:'Fast',noise:'Quiet',outlets:'Plenty',check:'Yes',note:''});
  return `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Review</h1></header>
  <main class="body stack g14" style="padding-bottom:110px">
    <div class="msg-row" style="align-items:flex-end">${mascot('')}<div class="bubble sk" style="border-radius:20px">How was ${esc(c.short.replace(' Coffee',''))} today?</div></div>
    <div class="facecard sk stitch"><span class="vtag sk">${ic('star','s28')}Verified visit</span>
      ${FACES.map(([f,l])=>`<button class="face ${r.face===f?'on sk push':''}" data-act="rv" data-k="face" data-v="${f}" aria-pressed="${r.face===f}">${ic(f,'s54')}<b>${l}</b>${r.face===f?'<img class="spk" src="a/d-sparkle.svg" alt="">':''}</button>`).join('')}</div>
    <h2 class="h2">Quick tags</h2>
    ${QT.map(([k,l,o])=>`<div class="qrow"><span class="cap">${l}</span><div class="chips">${o.map(v=>`<button class="chip sk ${r[k]===v?'on':''}" data-act="rv" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
    <div class="qcheck sk stitch"><div class="row" style="align-items:flex-start">${ic('laptop','s34')}<div><div class="eyebrow" style="font-size:var(--t-caption)">Quick check</div><b style="font:600 var(--t-body) var(--fd)">${HOUR>=17?'Easy to find a seat tonight?':'Still laptop-friendly on weekends?'}</b></div></div>
      <div class="chips" style="margin:10px 0 0 44px">${['Yes','No','Not sure'].map(v=>`<button class="chip sk ${r.check===v?'on':''}" data-act="rv" data-k="check" data-v="${v}">${v}</button>`).join('')}</div></div>
    <label class="noteb sk"><input placeholder="Anything else? (optional)" value="${esc(r.note)}" data-note="${c.id}" aria-label="Anything else">${ic('mic','s36')}${ic('camera','s36')}</label>
  </main>
  <div class="sticky">${btn('Post review','check',`data-act="post" data-id="${c.id}"`)}</div>`;
};
ACTS.rv = (t) => { const id = NAV.cur.p.id || Object.keys(C)[0]; S.review[id][t.dataset.k] = t.dataset.v; const st = phone.querySelector('.body').scrollTop; render(''); phone.querySelector('.body').scrollTop = st; };
phone.addEventListener('input', e => { const n = e.target.dataset.note; if(n){ S.review[n].note = e.target.value; } });
ACTS.post = (t) => { const id = t.dataset.id, at = window.NOW().toISOString();
  S.reviews[id] = {...S.review[id], at};              // keeps the latest review per café
  if(!S.visited.includes(id)) S.visited.push(id);
  if(!S.stampAt[id]) S.stampAt[id] = at;
  S.lastStamp = id; save(); go('stamp', {id}, {replace:1}); };

/* ================= STAMP EARNED ================= */
SCREENS.stamp = (p) => {
  const id = p.id || S.lastStamp || Object.keys(C)[0], c = C[id], h = c.nb;
  const got = hoodCafes(h).filter(x => S.visited.includes(x.id) || x.id===id);
  const n = Math.min(4, got.length), left = Math.max(0, 4-n);
  const others = got.filter(x => x.id !== id).slice(-3);
  return `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Café Passport</h1></header>
  <main class="body stack g16" style="padding-bottom:40px">
    <div class="sign-wrap"><img class="d1" src="a/d-sparkle.svg" alt=""><img class="d2" src="a/d-sparkle.svg" alt=""><span class="signboard sk">STAMP EARNED!</span><img class="d3" src="a/g-heart.svg" alt=""><img class="d4" src="a/d-sparkle.svg" alt=""></div>
    <section class="visa sk"><div class="visa-h"><span>VISAS</span><span>${esc(window.HOODS[h].name.toUpperCase())}</span></div>
      <div class="visa-new">${window.STAMPS.stampSVG(c, S.stampAt[id], {size:168, fresh:1})}</div>
      ${others.length ? `<div class="visa-mini">${others.map(x => window.STAMPS.stampSVG(x, S.stampAt[x.id], {size:70})).join('')}</div>` : ''}
    </section>
    <div class="friendp sk stitch"><div class="mq">${mascot('')}<b>?</b></div><div style="flex:1"><b>${left?`${left} more ${esc(window.HOODS[h].name)} café${left>1?'s':''} to meet your neighborhood friend!`:`You've met your ${esc(window.HOODS[h].name)} friend!`}</b>
      <div class="prog sk"><i style="width:${n/4*100}%"></i></div><span class="cap">${n} / 4 cafés</span></div></div>
    ${btn('Open my passport','passport','data-tab="passport"')}
    <button class="txtbtn" data-tab="home">Back to home</button>
  </main>${buddy('passport')}`;
};
}
