{
/* ================= helpers ================= */
const C = window.CAFES;
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = (n, cls='') => `<img class="ic ${cls}" src="a/${n}.svg" alt="">`;
const gl = (n, cls='') => `<img class="${cls}" src="a/g-${n}.svg" alt="" style="width:20px;height:20px">`;
const P = o => esc(JSON.stringify(o));
const now = new Date();
const DAY = now.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase();
const HOUR = now.getHours();
const GREET = HOUR < 12 ? 'Good morning' : HOUR < 18 ? 'Good afternoon' : 'Good evening';
const TIME = now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).replace(' ',' ').replace(' ',' ');

/* ================= state ================= */
let S = {
  saved:{paper:true,bluedoor:true,fern:true,moss:true,owl:true,kiln:true,sunny:true},
  filters:{noise:'Library quiet',must:['Wifi','Outlets'],when:['Open now'],walk:'10 min'},
  query:'', location:true, visited:['paper','moss'], name:'Sam', companion:'spot',
  review:{}, prefs:null, onboarded:false
};
try{ const s = JSON.parse(localStorage.getItem('cafe-proto')||'null'); if(s) S = Object.assign(S, s); }catch(e){}
const save = () => { try{ localStorage.setItem('cafe-proto', JSON.stringify(S)); }catch(e){} };
window.S = S;

/* ================= shared pieces ================= */
const sbar = (light) => `<div class="sbar ${light?'light':''}"><span>9:41</span><svg width="72" height="14" viewBox="0 0 72 14" fill="currentColor"><rect x="0" y="9" width="3" height="4" rx="1"/><rect x="5" y="6" width="3" height="7" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" y="0" width="3" height="13" rx="1"/><path d="M33 4.5a9 9 0 0 1 12 0l-1.6 1.7a6.6 6.6 0 0 0-8.8 0zM35.7 7.4a5 5 0 0 1 6.6 0L39 11z"/><rect x="50" y="1" width="20" height="11" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="52.5" y="3.5" width="15" height="6" rx="1.8"/></svg></div>`;
const mascot = (cls='') => `<img class="${cls}" src="a/mascot-${S.companion||'spot'}.svg" alt="Spot, your café buddy">`;
const backBtn = () => `<button class="ib sk" data-back aria-label="Back">${gl('back','back')}</button>`;
const dock = (on) => `<nav class="dock" aria-label="Main">${[['home','home','Home'],['map','map','Map'],['passport','passport','Passport'],['me','me','Me']].map(([k,i,l]) =>
  `<button class="tab sk ${on===k?'on':''}" data-tab="${k}" aria-label="${l}"><span class="ni" style="--m:url(a/nav-${i}.svg)"></span></button>`).join('')}</nav>`;
const buddy = (k) => `<button class="buddy sk" data-go="chat" data-p='${P({k})}' aria-label="Ask Spot"><span class="tag">Ask</span>${mascot()}</button>`;
const pill = (t, i) => `<span class="pill sk">${ic(i,'s34')}${esc(t)}</span>`;
const btn = (label, icon='arrow', attrs='') => `<button class="btn" ${attrs}><span class="well"><img src="${icon.includes('/')?icon:'a/'+(icon==='passport'?'passport':'g-'+icon)}.svg" alt=""></span><span class="lb">${label}</span></button>`;
const heart = (id) => `<button class="hearttog" data-act="save" data-id="${id}" aria-label="Save">${ic(S.saved[id]?'g-heart':'heart','s22')}</button>`;
const ccard = (c, rank, o={}) => `<button class="ccard sk" data-go="${o.go||'cafe'}" data-p='${P({id:c.id})}' style="${o.w?`width:${o.w}px`:''}">
  ${rank?`<span class="rank sk">${rank}</span>`:''}
  <span class="photo sk">photo</span>
  <span class="info"><span class="nm">${esc(c.name)}</span><span class="cap">${esc(c.area)} · ${c.walk} min walk</span>
  <span class="ds">${esc(o.line||c.desc)}</span><span style="padding:4px 0 3px">${pill(o.pill?o.pill[0]:c.pill.t, o.pill?o.pill[1]:c.pill.i)}</span></span></button>`;
const toast = (t) => { const d=document.createElement('div'); d.className='toast'; d.textContent=t; phone.appendChild(d); setTimeout(()=>d.remove(),1800); };
window.UI = {esc, ic, gl, P, sbar, mascot, backBtn, dock, buddy, pill, btn, ccard, toast, save, C};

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
const ACTS = window.ACTS = {
  save(t){ const id=t.dataset.id; S.saved[id]=!S.saved[id]; save(); toast(S.saved[id]?'Saved to My Spots':'Removed from My Spots'); render(''); },
};

/* ================= HOME ================= */
SCREENS.home = () => `${sbar()}
<header class="hdr" style="padding-bottom:6px">
  <div class="t"><div class="eyebrow">${DAY} · WILLIAMSBURG</div><h1 class="h1">${GREET}, ${esc(S.name)}!</h1></div>
  <button class="ib sk" data-go="search" aria-label="Search">${gl('search')}</button>
  <button data-tab="me" aria-label="Profile">${ic('user')}</button>
</header>
<main class="body stack g14" style="padding-bottom:170px">
  <div class="msg-row">${mascot('mascot')}
    <div class="bubble sk" style="width:250px">${S.location?"It's raining! Want a cozy spot with big windows?":"Location's off, so I'm showing Williamsburg. Cozy spots for a rainy day?"}</div>
    <img src="a/cloud.svg" alt="" style="position:absolute;left:300px;bottom:-8px;width:40px;z-index:4"></div>
  ${S.location?'':locBanner('Turn it on for walk times and "near you" picks.')}
  <h2 class="h2" style="margin-top:4px">What's the plan?</h2>
  <div class="between">${[['work','laptop','Work','Laptop friendly'],['meet','people','Meet','Lively spots'],['taste','star','Taste','Best coffee']].map(([m,i,t,s])=>
    `<button class="tile sk stitch" data-go="mode" data-p='${P({m})}'>${ic(i,'s54')}<b>${t}</b><span class="cap">${s}</span></button>`).join('')}</div>
  <div class="between" style="padding-top:4px"><h2 class="h2">${S.location?'Quiet near you right now':'Quiet in Williamsburg'}</h2><button class="link" data-go="results">See all</button></div>
  <div class="hscroll">${['bluedoor','paper','fern'].map((id,i)=>ccard(C[id],i+1,{w:300})).join('')}</div>
</main>
<button class="chatbar sk" data-go="chat" data-p='${P({k:'home'})}'>${mascot('cb-m')}<span>Where to today?</span>${ic('mic','s36')}<span class="send sk">${gl('send')}</span></button>
${dock('home')}`;
const locBanner = (t) => `<div class="locb sk">${ic('pin','s34')}<div style="flex:1"><b>Location is off</b><div>${t}</div></div><button class="chip sk sm2" data-act="loc">Turn on</button></div>`;
ACTS.loc = () => { S.location = !S.location; save(); toast(S.location?'Location on':'Location off'); render(''); };

/* ================= SEARCH ================= */
const findHdr = (title='Find a café', eb=`${DAY} · WILLIAMSBURG`) => `<header class="hdr">${backBtn()}<div class="t"><div class="eyebrow">${eb}</div><h1 class="h1">${title}</h1></div></header>`;
const searchRow = (val, ph='Cafés, areas, vibes...') => `<form class="srow" data-search>
  <label class="field sk">${gl('search')}<input name="q" value="${esc(val||'')}" placeholder="${ph}" autocomplete="off" enterkeyhint="search" aria-label="Search cafés"></label>
  <button type="button" class="btn2 sk" data-go="filters">Filters</button></form>`;
SCREENS.search = () => `${sbar()}${findHdr()}
<main class="body stack g14">
  ${searchRow(S.query)}
  <div class="between"><h2 class="h2">Recent</h2><button class="cap" data-act="clearRecent" style="font:600 14px var(--fd)">Clear</button></div>
  <div class="card sk stack" style="padding:10px 14px;gap:2px">${(S.noRecent?[]:[['quiet + outlets','Williamsburg · 9 results','quiet outlets'],['Blue Door Coffee','Greenpoint','Blue Door'],['open late','East Village · 6 results','late']]).map(([a,b,q])=>
    `<button class="recent" data-act="runq" data-q="${q}">${ic('clock','s34')}<span style="flex:1;text-align:left"><b>${a}</b><span class="cap">${b}</span></span>${gl('arrow')}</button>`).join('')||'<p class="cap" style="margin:8px 0">No recent searches.</p>'}</div>
  <h2 class="h2" style="margin-top:6px">Quick filters</h2>
  <div class="chips">${['Quiet now','Outlets','Open late','Call-friendly','Big tables','Pastries'].map(q=>`<button class="chip sk" data-act="runq" data-q="${q}">${q}</button>`).join('')}</div>
  <div class="nudge sk">${mascot('nmg')}<span>Not sure what you want? Tell me about your day.</span><button class="chip sk" data-go="chat" data-p='${P({k:'home'})}'>Ask me</button></div>
</main>${buddy('home')}${dock('home')}`;
ACTS.clearRecent = () => { S.noRecent = true; render(''); };
ACTS.runq = (t) => { S.query = t.dataset.q; go('results'); };
phone.addEventListener('submit', e => { const f = e.target.closest('[data-search]'); if(!f) return; e.preventDefault(); S.query = f.q.value.trim(); go('results', {}, {replace: NAV.cur.name==='results'}); });

/* ================= FILTERS (sheet) ================= */
const FG = {noise:['Noise',['Library quiet','Soft buzz','Lively'],1],must:['Must-haves',['Wifi','Outlets','Restroom','Big tables','Call booth'],0],
  when:['When',['Open now','Open late','Weekend laptop OK'],0],walk:['Walk',['5 min','10 min','20 min'],1]};
function matches(){
  const f = S.filters, q = S.query.toLowerCase();
  return Object.values(C).filter(c => {
    if(q){ const words = q.split(/[\s·+,]+/).filter(Boolean); const hay = (c.name+' '+c.area+' '+c.desc+' '+c.resultLine+' '+c.pill.t+(c.quiet?' quiet':'')+(c.good.outlet?' outlets':'')+(c.good.wifi?' wifi':'')+(/(9|10|11)pm/.test(c.hours)?' late':'')+(c.booth?' call booth':'')).toLowerCase();
      if(!words.every(w => hay.includes(w) || (w.length>3 && hay.includes(w.slice(0,-1))))) return false; }
    if(f.noise==='Library quiet' && !c.quiet) return false;
    if(f.noise==='Lively' && c.quiet) return false;
    if(f.must.includes('Wifi') && !c.good.wifi) return false;
    if(f.must.includes('Outlets') && !c.good.outlet) return false;
    if(f.must.includes('Call booth') && !c.booth) return false;
    if(f.when.includes('Open late') && !/(9|10|11)pm/.test(c.hours)) return false;
    if(f.walk && c.walk > parseInt(f.walk)) return false;
    return true;
  }).sort((a,b)=>a.walk-b.walk);
}
SCREENS.filters = () => {
  const f = S.filters, n = matches().length;
  const base = NAV.cur && hist.length>1 ? hist[hist.length-2] : {name:'search',p:{}};
  return `${SCREENS[base.name==='filters'?'search':base.name](base.p)}
  <div class="dim" data-back></div>
  <section class="sheet" aria-label="Filters"><button class="ib sk close" data-back aria-label="Close">${gl('back','down')}</button><div class="grab"></div>
    <div class="between"><h2 class="h1" style="font-size:24px">Filters</h2><button class="cap" data-act="fclear" style="font:600 14px var(--fd)">Clear all</button></div>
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
  const label = S.query || [f.noise==='Library quiet'?'quiet':f.noise.toLowerCase(), ...f.must.map(m=>m.toLowerCase())].filter(Boolean).join(' · ');
  return `${sbar()}${findHdr()}
  <main class="body stack g14">
    ${searchRow(label)}
    ${active.length?`<div class="chips row">${active.map(a=>`<button class="chip sk on" data-act="fremove" data-v="${esc(a)}">${esc(a)}</button>`).join('')}</div>`:''}
    <div class="between"><span class="cap" style="font-size:14px">${list.length} café${list.length===1?'':'s'} · closest first</span>
      <div class="seg2 sk"><button class="on">List</button><button data-go="map">Map</button></div></div>
    ${list.length? list.map((c,i)=>ccard(c,i+1,{go:'preview',line:c.resultLine})).join('') :
      `<div class="card sk stack g10" style="align-items:center;text-align:center;padding:22px">${mascot('')}<b class="h2">Hmm, nothing fits all of that.</b><span class="cap">Try loosening a filter, or tell me what matters most.</span><button class="chip sk" data-act="fclear">Clear filters</button></div>`}
    <div class="nudge sk">${mascot('nmg')}<span>${list.length>3?`${list.length} is a lot. Tell me your plans and I'll pick 3.`:'Want me to double-check these for your plans?'}</span><button class="chip sk" data-go="chat" data-p='${P({k:'home'})}'>Ask</button></div>
  </main>${buddy('home')}${dock('home')}`;
};
ACTS.fremove = (t) => { const v = t.dataset.v, f = S.filters;
  if(f.noise===v) f.noise=''; else if(v.endsWith(' walk')) f.walk=''; else { f.must=f.must.filter(x=>x!==v); f.when=f.when.filter(x=>x!==v); } save(); render(''); };

/* ================= PREVIEW (sheet) ================= */
const WHY = {paper:'Booth is free 2–4pm and outlets are at every table.',bluedoor:'Back room stays library-quiet till 1pm and has a phone booth.',moss:'Desk-height tables and wifi that held up on 97% of checks.'};
SCREENS.preview = (p) => {
  const c = C[p.id] || C.paper, base = hist.length>1 ? hist[hist.length-2] : {name:'results',p:{}};
  return `${SCREENS[base.name](base.p)}<div class="dim" data-back></div>
  <section class="sheet" aria-label="${esc(c.name)}"><button class="ib sk close" data-back aria-label="Close">${gl('back','down')}</button><div class="grab"></div>
    <div class="row g14"><span class="photo sk">photo</span><div><h2 class="h1" style="font-size:28px">${esc(c.name)}</h2><div class="cap">${esc(c.area)} · ${c.walk} min walk · ${c.hours.replace("Open 'til",'open till')}</div></div></div>
    <div class="row" style="margin:16px 0 14px;gap:6px">${pill(c.pill.t,c.pill.i)}${c.good.outlet?pill('Outlets','outlet'):''}</div>
    <div class="why">${mascot('')}<div><div class="eyebrow" style="font-size:13px">Why it fits</div><div>${esc(WHY[c.id]||c.resultLine+' Matches your must-haves.')}</div></div></div>
    <div style="height:16px"></div>${btn("I'm going",'arrow',`data-go="checkin" data-p='${P({id:c.id})}'`)}
    <div class="row" style="justify-content:center;margin-top:14px;gap:10px">
      <button class="chip sk" data-go="cafe" data-p='${P({id:c.id})}'>Full details</button>
      <button class="chip sk ${S.saved[c.id]?'on':''}" data-act="save" data-id="${c.id}">${S.saved[c.id]?'Saved':'Save'}</button>
      <button class="chip sk" data-go="chat" data-p='${P({k:'cafe',id:c.id})}'>Ask about it</button></div>
  </section>`;
};

/* ================= MODES: work / meet / taste ================= */
SCREENS.mode = (p) => {
  const m = window.MODES[p.m] || window.MODES.work, k = p.m || 'work';
  const sel = S['mode_'+k] ?? 0;
  return `${sbar()}<header class="hdr">${backBtn()}<div class="t"><div class="eyebrow">NEAR WILLIAMSBURG · ${TIME}</div><h1 class="h1">${m.title}</h1></div></header>
  <main class="body stack g12">
    <div class="seg sk">${[['work','laptop','Work'],['meet','people','Meet'],['taste','star','Taste']].map(([x,i,l])=>
      `<button class="${x===k?'on':''}" data-go="mode" data-replace data-p='${P({m:x})}'><span class="si" style="--m:url(a/s-${i}.svg)"></span>${l}</button>`).join('')}</div>
    <div class="note"><img class="spark" src="a/d-sparkle.svg" alt="">${m.note}</div>
    <div class="chips row" style="padding-bottom:4px">${m.chips.map((c,i)=>`<button class="chip sk ${i===sel?'on':''}" data-act="modechip" data-k="${k}" data-i="${i}">${c}</button>`).join('')}</div>
    <div class="between"><span class="cap" style="font-size:14px">${m.count}</span><button class="cap" style="font:600 14px var(--fd)" data-go="map">Map</button></div>
    ${m.cards.map((x,i)=>{const c=C[x.id]; return `<button class="mcard sk" data-go="preview" data-p='${P({id:c.id})}'>
      <span class="row g12"><span class="photo sk" style="width:56px;height:56px"></span><span style="flex:1;text-align:left"><b class="h2">${esc(c.name)}</b><span class="cap" style="display:block">${esc(c.area)} · ${c.walk} min walk</span></span><span class="rank sk" style="position:static">${i+1}</span></span>
      <span class="stats">${x.stats.map(([ii,l,v])=>`<span class="stat"><b>${ic(ii,'s18')}${l}</b><span>${v}</span></span>`).join('')}</span>
      <span class="tip"><img class="spark" src="a/d-sparkle.svg" alt="">${x.tip}</span>
      ${x.nope?`<span class="nope"><b>Doesn't count:</b>${x.nope.map(n=>`<i>${n}</i>`).join('')}</span>`:''}</button>`}).join('')}
  </main>${buddy('home')}${dock('home')}`;
};
ACTS.modechip = (t) => { S['mode_'+t.dataset.k] = +t.dataset.i; render(''); };

/* ================= CAFÉ PAGE ================= */
const TABS = [['info','Info','#FFF8EB'],['menu','Menu','#F6D3CF'],['vibes','Vibes','#E3EDCB'],['reviews','Reviews','#DCD6F2']];
const TICON = {info:'<svg viewBox="0 0 12 16"><rect width="12" height="16" rx="2" fill="currentColor"/><rect x="5" y="6" width="2" height="7" rx="1" fill="#FFF8EB"/><circle cx="6" cy="3.5" r="1.2" fill="#FFF8EB"/></svg>',
  menu:'<svg viewBox="0 0 16 16"><path d="M2 5h10v5a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="currentColor"/><path d="M12 6h1.5a2 2 0 0 1 0 4H12" stroke="currentColor" stroke-width="1.6" fill="none"/><path d="M5 1.5c0 1 1 1 1 2M8 1.5c0 1 1 1 1 2" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
  vibes:'<svg viewBox="0 0 16 16"><path d="M8 0c.6 4.2 3.8 7.4 8 8-4.2.6-7.4 3.8-8 8-.6-4.2-3.8-7.4-8-8 4.2-.6 7.4-3.8 8-8z" fill="currentColor"/></svg>',
  reviews:'<svg viewBox="0 0 16 15"><path d="M3 0h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H7l-4 3v-3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z" fill="currentColor"/><rect x="4" y="4" width="8" height="1.6" rx=".8" fill="#FFF8EB"/><rect x="4" y="7" width="5" height="1.6" rx=".8" fill="#FFF8EB"/></svg>'};
SCREENS.cafe = (p) => {
  const c = C[p.id] || C.paper, tab = p.tab || 'info', ph = S.photo||0;
  return `<div class="hero">${sbar()}
    <div class="hero-top">${backBtn()}<span style="flex:1"></span>
      <button class="savetog sk ${S.saved[c.id]?'on':''}" data-act="save" data-id="${c.id}"><span>${S.saved[c.id]?'Saved':'Save'}</span><i>${ic(S.saved[c.id]?'g-heart':'heart','s22')}</i></button>
      <button class="ib sk" data-go="map" data-p='${P({sel:c.id})}' aria-label="Show on map">${gl('arrow','up')}</button></div>
    <div class="ph-label"><b>café photos</b><span>${[0,1,2,3].map(i=>`<i class="${i===ph?'on':''}"></i>`).join('')}</span></div>
    <button class="ib sk ph-prev" data-act="photo" data-d="-1" aria-label="Previous photo">${gl('back','back')}</button>
    <button class="ib sk ph-next" data-act="photo" data-d="1" aria-label="Next photo">${gl('back','back fl')}</button>
    <div class="nameplate sk"><i class="dot"></i><div style="flex:1"><b>${esc(c.name)}</b><span>${c.loved}% loved it · ${c.walk} min walk</span></div>
      <button class="going sk push-s" data-go="checkin" data-p='${P({id:c.id})}'>I'm going ${gl('arrow')}</button></div>
    <div class="ftabs">${TABS.map(([k,l,bg])=>`<button class="ftab sk ${k===tab?'on':''}" style="--tb:${bg}" data-go="cafe" data-replace data-p='${P({id:c.id,tab:k})}'><span class="ti">${TICON[k]}</span>${l}</button>`).join('')}</div>
  </div>
  <main class="body drawer">${DRAWER[tab](c)}</main>
  ${buddy('cafe')}${dock('')}`;
};
ACTS.photo = (t) => { S.photo = ((S.photo||0) + +t.dataset.d + 4) % 4; render(''); };
const DRAWER = {
  info: c => `<div class="facts">${[['clock','HOURS',c.hours],['walk','DISTANCE',c.walk+' min walk'],['cup','PRICE',c.price],['people','SEATING',c.seats]].map(([i,l,v])=>
      `<div class="fact">${ic(i,'s40')}<div><b>${l}</b><span>${esc(v)}</span></div></div>`).join('')}</div>
    <h3 class="flab" style="margin-top:16px">Good for</h3>
    <div class="swatches">${[['wifi','Wifi','wifi'],['outlet','Outlets','outlet'],['moon','Quiet','moon'],['sun','Patio','sun'],['heart','Pets','heart']].map(([i,l,k])=>{const on=c.good[k];
      return `<div class="sw ${on?'':'off'}"><span class="dotw">${ic(i,'s42')}${on?`<img class="chk" src="a/g-check.svg" alt="">`:''}</span><span>${on?l:'No '+l.toLowerCase()}</span></div>`}).join('')}</div>
    <div class="addr sk"><div style="flex:1"><b>${esc(c.addr)}</b><span class="cap" style="display:block">${esc(c.sub)}</span></div>
      <button class="pinbtn sk" data-go="map" data-p='${P({sel:c.id})}' aria-label="Map">${ic('pin','s28')}</button></div>`,
  menu: c => { const cat = S.menuCat || 'Drinks', items = window.MENU[cat], cats = Object.keys(window.MENU), ci = cats.indexOf(cat);
    return `<div class="segc">${cats.map(k=>`<button class="${k===cat?'on':''}" data-act="menucat" data-c="${k}">${k}</button>`).join('')}</div>
    <div class="mgrid">${items.map(([i,n,pr,h])=>`<div class="mi">${h?`<span class="hb">${ic('g-heart','s18')}${h}</span>`:''}${ic(i,'s40')}<b>${n}</b><span>${pr}</span></div>`).join('')}</div>
    <div class="pager sk"><button data-act="menucat" data-c="${cats[(ci+2)%3]}" aria-label="Previous">${gl('back','back')}</button><b>${ci+1} / 3</b><button data-act="menucat" data-c="${cats[(ci+1)%3]}" aria-label="Next">${gl('back','back fl')}</button></div>`; },
  vibes: c => { const t = S.vibeT || 'Now', b = window.BUSY[t], max = 7, nowI = Math.min(11,Math.max(0,HOUR-7));
    const head = {Now:['Some seats free','Usually a seat until 11am · packed 12–2'],Morning:['Easy to find a seat','Quiet until about 10am'],Afternoon:['Packed at lunch','Busiest 12–2, eases off by 3'],Evening:['Calm evenings','A few regulars, plenty of seats']}[t];
    return `<div class="segc">${['Now','Morning','Afternoon','Evening'].map(k=>`<button class="${k===t?'on':''}" data-act="vibet" data-t="${k}">${k}</button>`).join('')}</div>
    <div class="vcard"><div class="row" style="align-items:flex-start">${ic('people','s28')}<div><b>${head[0]}</b><span class="cap" style="display:block">${head[1]}</span></div></div>
      <div class="bars" role="img" aria-label="How busy it gets by hour">${b.map((v,i)=>`<i style="height:${6+v/max*28}px;background:${v>=6?'#F6D3CF':v>=4?'#E6B88A':'#F6D57E'};${t==='Now'&&i===nowI?'outline:2px solid var(--cocoa)':''}"></i>`).join('')}</div></div>
    <div class="vgrid">
      <div class="vcard"><div class="vh">${ic('wifi','s18')}WIFI</div><b>Consistent</b><span class="sig"><i></i><i></i><i></i><i></i><i></i></span><span class="cap">Fast on 94% of checks</span></div>
      <div class="vcard"><div class="vh">${ic('moon','s18')}NOISE</div><b>${c.quiet?'Soft buzz':'Lively'}</b><span class="cap">Library quiet before 10am</span></div>
      <div class="vcard"><div class="vh">${ic('clock','s18')}TYPICAL STAY</div><b>1–2 hours</b><span class="cap">2-hr limit on weekends</span></div>
      <div class="vcard"><div class="vh">${ic('people','s18')}SEATS</div><b>~${(c.seats.match(/\d+/)||['40'])[0]} seats</b><span class="cap">24 tables · 10 bar · 6 couch</span></div></div>`; },
  reviews: c => { const f = S.revF || 'All'; const list = window.REVIEWS.filter(r => f==='All' || (f==='Verified'?r.v:!r.v));
    return `<div class="segc">${['All','Verified','Around the web'].map(k=>`<button class="${k===f?'on':''}" data-act="revf" data-f="${k}">${k}</button>`).join('')}</div>
    <div class="vcard"><div class="row">${ic('face-love','s40')}<div><b class="h2" style="font-size:20px">${c.loved}% loved it</b><span class="cap" style="display:block">140 reviews · 96 from verified visits</span></div></div>
      <div class="dist"><i style="flex:${c.loved}"></i><i style="flex:12"></i><i style="flex:4"></i><i style="flex:2"></i></div>
      <div class="cap" style="margin-top:6px"><b style="color:var(--cocoa)">Around the web:</b> Google 4.6 · Yelp 4.3</div></div>
    ${list.map(r=>`<div class="rcard"><div class="row">${ic('user','s28')}<b>${r.who}</b>${r.v?`<span class="vbadge">${gl('check')}VERIFIED</span>`:`<span class="wbadge">${r.src.toUpperCase()}</span>`}<span style="flex:1"></span>${ic(r.face,'s24')}</div>
      <p>${r.t}</p><span class="rmeta">${r.meta}</span></div>`).join('')}`; },
};
ACTS.menucat = (t) => { S.menuCat = t.dataset.c; render(''); };
ACTS.vibet = (t) => { S.vibeT = t.dataset.t; render(''); };
ACTS.revf = (t) => { S.revF = t.dataset.f; render(''); };

/* ================= CHECK IN (sheet) ================= */
const awning = () => `<div class="awning"><div class="valance"></div><div class="scallops">${Array.from({length:8},(_, i)=>`<i class="${i%2?'g':''}"></i>`).join('')}</div></div>`;
SCREENS.checkin = (p) => {
  const c = C[p.id] || C.bluedoor;
  return `<div class="hero" style="height:330px">${sbar()}<div class="hero-top">${backBtn()}<span style="flex:1"></span><button class="ib sk">${ic('heart','s22')}</button></div>
    <div class="ph-label" style="top:96px"><b>café photos</b><span>${[0,1,2,3].map(i=>`<i class="${i?'':'on'}"></i>`).join('')}</span></div>
    <div class="ci-name"><b>${esc(c.name)}</b><span>${esc(c.area)} · ${c.walk} min walk · $$</span></div></div>
  <div class="dim" data-back style="top:0"></div>
  <section class="sheet sk ci" aria-label="Check in">${awning()}
    <div class="ci-art">${mascot('')}<img class="sp1" src="a/d-sparkle.svg" alt=""><img class="sp2" src="a/d-sparkle.svg" alt=""><img class="pinf" src="a/pin.svg" alt=""></div>
    <h2 class="h1" style="text-align:center;font-size:26px">Made it to ${esc(c.short.replace(' Coffee',''))}?</h2>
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
  const c = C[p.id] || C.bluedoor, r = S.review[c.id] || (S.review[c.id] = {face:'face-love',wifi:'Fast',noise:'Quiet',outlets:'Plenty',check:'Yes',note:''});
  return `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Review</h1></header>
  <main class="body stack g14" style="padding-bottom:110px">
    <div class="msg-row" style="align-items:flex-end">${mascot('')}<div class="bubble sk" style="border-radius:20px">How was ${esc(c.short.replace(' Coffee',''))} today?</div></div>
    <div class="facecard sk stitch"><span class="vtag sk">${ic('star','s28')}Verified visit</span>
      ${FACES.map(([f,l])=>`<button class="face ${r.face===f?'on sk push':''}" data-act="rv" data-k="face" data-v="${f}" aria-pressed="${r.face===f}">${ic(f,'s54')}<b>${l}</b>${r.face===f?'<img class="spk" src="a/d-sparkle.svg" alt="">':''}</button>`).join('')}</div>
    <h2 class="h2">Quick tags</h2>
    ${QT.map(([k,l,o])=>`<div class="qrow"><span class="cap">${l}</span><div class="chips">${o.map(v=>`<button class="chip sk ${r[k]===v?'on':''}" data-act="rv" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
    <div class="qcheck sk stitch"><div class="row" style="align-items:flex-start">${ic('laptop','s34')}<div><div class="eyebrow" style="font-size:13px">Quick check</div><b style="font:600 17px var(--fd)">Still laptop-friendly on weekends?</b></div></div>
      <div class="chips" style="margin:10px 0 0 44px">${['Yes','No','Not sure'].map(v=>`<button class="chip sk ${r.check===v?'on':''}" data-act="rv" data-k="check" data-v="${v}">${v}</button>`).join('')}</div></div>
    <label class="noteb sk"><input placeholder="Anything else? (optional)" value="${esc(r.note)}" data-note="${c.id}" aria-label="Anything else">${ic('mic','s36')}${ic('camera','s36')}</label>
  </main>
  <div class="sticky">${btn('Post review','check',`data-act="post" data-id="${c.id}"`)}</div>`;
};
ACTS.rv = (t) => { const id = NAV.cur.p.id || 'bluedoor'; S.review[id][t.dataset.k] = t.dataset.v; const st = phone.querySelector('.body').scrollTop; render(''); phone.querySelector('.body').scrollTop = st; };
phone.addEventListener('input', e => { const n = e.target.dataset.note; if(n){ S.review[n].note = e.target.value; } });
ACTS.post = (t) => { const id = t.dataset.id; if(!S.visited.includes(id)) S.visited.push(id); S.lastStamp = id; save(); go('stamp', {id}, {replace:1}); };

/* ================= STAMP EARNED ================= */
const HOOD = {Williamsburg:['bluedoor','paper','moss','fern'],'West Village':['bean','owl','kiln','okami'],'East Village':['copper','sunny','garden','owl']};
SCREENS.stamp = (p) => {
  const id = p.id || S.lastStamp || 'bluedoor', c = C[id];
  const wb = ['bluedoor','paper','moss','fern','owl','sunny','garden','okami'];
  const got = wb.filter(x => S.visited.includes(x) || x===id);
  const slots = [...got.slice(0,6)]; while(slots.length<6) slots.push(null);
  const n = Math.min(4, got.length), left = Math.max(0, 4-n);
  return `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Café Passport</h1></header>
  <main class="body stack g16" style="padding-bottom:40px">
    <div class="sign-wrap"><img class="d1" src="a/d-sparkle.svg" alt=""><img class="d2" src="a/d-sparkle.svg" alt=""><span class="signboard sk">STAMP EARNED!</span><img class="d3" src="a/g-heart.svg" alt=""><img class="d4" src="a/d-sparkle.svg" alt=""></div>
    <div class="ppage"><span class="htag sk">${ic('map','s28')}Williamsburg</span><div class="pinner sk">
      ${slots.map(s=>s?`<div class="stampc"><span class="ring sk ${C[s].good.wifi?'':'g'}" style="background:${['#F1E0CE','#E3EDCB','#FBEBC0'][wb.indexOf(s)%3]}">${ic(C[s].icon,'s40')}${s===id?'<em>NEW</em>':''}</span><b>${esc(C[s].short.replace(' Coffee',''))}</b></div>`
        :`<div class="stampc"><span class="ring empty">?</span><b>—</b></div>`).join('')}</div></div>
    <div class="friendp sk stitch"><div class="mq">${mascot('')}<b>?</b></div><div style="flex:1"><b>${left?`${left} more Williamsburg café${left>1?'s':''} to meet your neighborhood friend!`:"You've met your Williamsburg friend!"}</b>
      <div class="prog sk"><i style="width:${n/4*100}%"></i></div><span class="cap">${n} / 4 cafés</span></div></div>
    ${btn('Open my passport','passport','data-tab="passport"')}
    <button class="txtbtn" data-tab="home">Back to home</button>
  </main>${buddy('passport')}`;
};
}
