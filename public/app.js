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
  saved:{}, hood:'chelsea',
  filters:{noise:'',must:['Wifi','Outlets'],when:[],walk:'10 min'},
  query:'', location:true, visited:[], name:'Sam', companion:'spot',
  review:{}, prefs:null, onboarded:false
};
// Live demo: open the site with ?demo (optionally &name=Alex). Every page load starts fresh in Columbus Circle with Hopper's onboarding.
const QS = new URLSearchParams(location.search);
if(QS.has('demo')){ try{ localStorage.removeItem('cafe-proto'); }catch(e){} Object.assign(S, {demo:true, hood:'columbus', name:(QS.get('name')||'Sam').slice(0,14)}); }
else try{ const s = JSON.parse(localStorage.getItem('cafe-proto')||'null'); if(s) S = Object.assign(S, s); }catch(e){}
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
window.UI = {esc, ic, gl, P, sbar, mascot, backBtn, dock, buddy, pill, btn, ccard, photoBox, toast, save, C};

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
const openFirst = list => list.map((c,i)=>({c,i,o:window.openState(c)})).sort((a,b)=>((b.o.open?1:0)-(a.o.open?1:0)) || a.i-b.i).map(x=>x.c);
const openPill = c => { const o = window.openState(c); return o.known && o.open ? ['Open till '+o.until,'clock'] : null; };
window.UI_OPEN = {openFirst, openPill};
SCREENS.home = () => { const hc = openFirst(window.ranked(S.hood,'work')).slice(0,4);
  return `${sbar()}
<header class="hdr" style="padding-bottom:6px">
  <div class="t"><button class="eyebrow hoodbtn" data-act="hood" aria-label="Change neighborhood">${DAY} · ${window.HOODS[S.hood].label} <span>▾</span></button><h1 class="h1">${GREET}, ${esc(S.name)}!</h1></div>
  <button class="ib sk" data-go="search" aria-label="Search">${gl('search')}</button>
  <button data-tab="me" aria-label="Profile">${ic('user')}</button>
</header>
<main class="body stack g14" style="padding-bottom:170px">
  <div class="msg-row">${mascot('mascot')}
    <div class="bubble sk">${S.location?`I know ${hoodCafes(S.hood).length} cafés in ${HOODNAME()}. What are we doing ${HOUR>=17?'tonight':'today'}?`:`Location's off, so I'm showing ${HOODNAME()}. What's the plan?`}</div>
    <img src="a/cloud.svg" alt="" style="position:absolute;right:-10px;bottom:-8px;width:40px;z-index:4"></div>
  ${S.location?'':locBanner('Turn it on for walk times and "near you" picks.')}
  <h2 class="h2" style="margin-top:4px">What's the plan?</h2>
  <div class="between">${[['work','laptop','Work','Laptop friendly'],['meet','people','Meet','Catch up'],['taste','star','Taste','Best coffee']].map(([m,i,t,s])=>
    `<button class="tile sk stitch" data-go="mode" data-p='${P({m})}'>${ic(i,'s54')}<b>${t}</b><span class="cap">${s}</span></button>`).join('')}</div>
  <div class="between" style="padding-top:4px"><h2 class="h2">Good for working nearby</h2><button class="link" data-go="results">See all</button></div>
  <div class="hscroll">${hc.map((c,i)=>ccard(c,i+1,{w:300,pill:openPill(c)})).join('')}</div>
</main>
<button class="chatbar sk" data-go="chat" data-p='${P({k:'home'})}'>${mascot('cb-m')}<span>${HOUR>=17?'Where to tonight?':'Where to today?'}</span>${ic('mic','s36')}<span class="send sk">${gl('send')}</span></button>
${dock('home')}`; };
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
    <div class="between"><span class="cap" style="font-size:var(--t-small)">${list.length} café${list.length===1?'':'s'} · closest first</span>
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
SCREENS.cafe = (p) => {
  const c = C[p.id] || Object.values(C)[0], tab = p.tab || 'info';
  return `<div class="hero" ${heroBg(c)}>${sbar()}
    <div class="hero-top">${backBtn()}<span style="flex:1"></span>
      <button class="savetog sk ${S.saved[c.id]?'on':''}" data-act="save" data-id="${c.id}"><span>${S.saved[c.id]?'Saved':'Save'}</span><i>${ic(S.saved[c.id]?'g-heart':'heart','s22')}</i></button>
      <button class="ib sk" data-go="map" data-p='${P({sel:c.id})}' aria-label="Show on map">${gl('arrow','up')}</button></div>
    ${c.photo?'':`<div class="ph-label"><b>${ic(c.icon,'s54')}</b><span class="cap" style="color:var(--cocoa)">No photos yet</span></div>`}
    <div class="nameplate sk"><i class="dot"></i><div style="flex:1"><b>${esc(c.short)}</b><span>${c.walk} min walk · ${esc(c.area)}</span></div>
      <button class="going sk push-s" data-go="checkin" data-p='${P({id:c.id})}'>I'm going ${gl('arrow')}</button></div>
    <div class="ftabs">${TABS.map(([k,l,bg])=>`<button class="ftab sk ${k===tab?'on':''}" style="--tb:${bg}" data-go="cafe" data-replace data-p='${P({id:c.id,tab:k})}'><span class="ti">${TICON[k]}</span>${l}</button>`).join('')}</div>
  </div>
  <main class="body drawer">${DRAWER[tab](c)}</main>
  ${buddy('cafe')}${dock('')}`;
};
const SW = [['wifi','Wifi','wifi'],['outlet','Outlets','outlet'],['moon','Quiet','moon'],['sun','Patio','sun'],['door','Restroom','restroom']];
const srcName = u => { try{ return new URL(u).hostname.replace(/^www\./,''); }catch(e){ return u; } };
const DRAWER = {
  info: c => `<p class="about">${esc(c.desc)}</p><div class="facts">${[['clock','HOURS',c.hours],['walk','DISTANCE',c.walk+' min walk'],['star','KNOWN FOR',c.knownFor||'Coffee'],['people','SEATING',c.seats]].map(([i,l,v])=>
      `<div class="fact">${ic(i,'s40')}<div><b>${l}</b><span>${esc(v)}</span></div></div>`).join('')}</div>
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
  reviews: c => `<div class="vcard" style="align-items:center;text-align:center;padding:18px">${ic('face-good','s54')}<b class="h2">No verified reviews yet</b>
      <span class="cap">Check in when you visit and your review will be the first.</span>
      <button class="chip sk" style="margin-top:8px" data-go="checkin" data-p='${P({id:c.id})}'>I'm going</button></div>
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
ACTS.post = (t) => { const id = t.dataset.id; if(!S.visited.includes(id)) S.visited.push(id); S.lastStamp = id; save(); go('stamp', {id}, {replace:1}); };

/* ================= STAMP EARNED ================= */
SCREENS.stamp = (p) => {
  const id = p.id || S.lastStamp || Object.keys(C)[0], c = C[id], h = c.nb;
  const got = hoodCafes(h).filter(x => S.visited.includes(x.id) || x.id===id);
  const slots = got.slice(0,6).map(x=>x.id); while(slots.length<6) slots.push(null);
  const n = Math.min(4, got.length), left = Math.max(0, 4-n), tints = ['#F1E0CE','#E3EDCB','#FBEBC0'];
  return `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Café Passport</h1></header>
  <main class="body stack g16" style="padding-bottom:40px">
    <div class="sign-wrap"><img class="d1" src="a/d-sparkle.svg" alt=""><img class="d2" src="a/d-sparkle.svg" alt=""><span class="signboard sk">STAMP EARNED!</span><img class="d3" src="a/g-heart.svg" alt=""><img class="d4" src="a/d-sparkle.svg" alt=""></div>
    <div class="ppage"><span class="htag sk">${ic('map','s28')}${esc(window.HOODS[h].name)}</span><div class="pinner sk">
      ${slots.map((s,i)=>s?`<div class="stampc"><span class="ring sk" style="background:${tints[i%3]}">${ic(C[s].icon,'s40')}${s===id?'<em>NEW</em>':''}</span><b>${esc(C[s].short)}</b></div>`
        :`<div class="stampc"><span class="ring empty">?</span><b>—</b></div>`).join('')}</div></div>
    <div class="friendp sk stitch"><div class="mq">${mascot('')}<b>?</b></div><div style="flex:1"><b>${left?`${left} more ${esc(window.HOODS[h].name)} café${left>1?'s':''} to meet your neighborhood friend!`:`You've met your ${esc(window.HOODS[h].name)} friend!`}</b>
      <div class="prog sk"><i style="width:${n/4*100}%"></i></div><span class="cap">${n} / 4 cafés</span></div></div>
    ${btn('Open my passport','passport','data-tab="passport"')}
    <button class="txtbtn" data-tab="home">Back to home</button>
  </main>${buddy('passport')}`;
};
}
