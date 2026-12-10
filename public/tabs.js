{
const {esc, ic, gl, P, sbar, mascot, backBtn, dock, buddy, pill, btn, photoBox, toast, save, C} = window.UI;
const SCREENS = window.SCREENS, ACTS = window.ACTS, NAV = window.NAV, S = window.S;
const phone = document.getElementById('phone');

/* ================= PASSPORT ================= */
SCREENS.passport = () => {
  const hs = Object.keys(window.HOODS);
  const pages = hs.map(h => { const v = hoodCafes(h).filter(c => S.visited.includes(c.id)); return [h, window.HOODS[h].name, v.map(c=>c.icon), ['#FBEBC0','#E3EDCB'][hs.indexOf(h)%2], v.length>=4]; });
  const stamps = S.visited.length, met = pages.filter(x=>x[4]).length;
  return `${sbar()}<header class="hdr" style="padding-top:8px"><div class="t"><h1 class="h1" style="font-size:var(--t-display)">Café Passport</h1><div class="cap">Your NYC café journey</div></div>${ic('passport')}</header>
  <main class="body stack g14">
    <div class="pstats">${[[stamps,'stamps','#FBEBC0'],[pages.filter(x=>x[2].length).length,'neighborhoods','#E3EDCB'],[met,'friends met','#F6D3CF']].map(([n,l,b])=>`<div class="pst sk" style="background:${b}"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    <h2 class="h2">Neighborhood friends</h2>
    <div class="friends" style="justify-content:flex-start;gap:28px">${pages.map(([h,name,,,done])=>
      `<div class="fr">${done?`<span class="fm"><img src="a/mascot-${window.HOODS[h].friend}.svg" alt=""><img class="fs" src="a/d-sparkle.svg" alt=""></span>`:'<span class="fm q">?</span>'}<span>${esc(name)}</span></div>`).join('')}
      <div class="fr"><span class="fm q" style="opacity:.5">+</span><span>More soon</span></div></div>
    ${pages.map(([h,name,st,bg,done])=>{ const left = Math.max(0,4-st.length); return `<div class="hpage"><span class="htag sk">${ic('map','s28')}${esc(name)}</span>
      <div class="hp sk stitch" style="background:${st.length?bg:'#FFF8EB'}">
        <div class="hs">${[0,1,2,3].map(i=>st[i]?`<span class="ring sk sm">${ic(st[i],'s28')}</span>`:'<span class="ring empty sm"></span>').join('')}</div>
        <div class="hr">${done?'<span class="fmet sk">Friend met!</span><span class="cap">All 4 stamps</span>':`<b>${st.length} / 4</b><span class="cap">${left} to go</span>`}</div></div></div>`}).join('')}
    <p class="cap" style="text-align:center">Check in at a café and leave a review to earn its stamp.</p>
  </main>${buddy('passport')}${dock('passport')}`;
};

SCREENS.me = () => {
  const spots = Object.keys(S.saved).filter(k=>S.saved[k] && C[k]);
  return `${sbar()}<header class="hdr" style="justify-content:flex-end"><button class="ib sk" data-go="settings" aria-label="Settings"><svg width="22" height="6" viewBox="0 0 22 6" fill="var(--cocoa)"><circle cx="3" cy="3" r="2.6"/><circle cx="11" cy="3" r="2.6"/><circle cx="19" cy="3" r="2.6"/></svg></button></header>
  <main class="body stack g12" style="align-items:center;text-align:center;padding-top:0">
    <div class="meav">${mascot('')}<img class="s1" src="a/d-sparkle.svg" alt=""><img class="h1i" src="a/g-heart.svg" alt=""></div>
    <h1 class="h1" style="font-size:var(--t-display)">${esc(S.name)}</h1>
    <div class="cap" style="margin-top:-8px">${S.visited.length} review${S.visited.length===1?'':'s'} · ${S.visited.length} stamp${S.visited.length===1?'':'s'} · exploring ${esc(window.HOODS[S.hood].name)}</div>
    <div class="pers sk stitch">${ic('moon','s54')}<div style="text-align:left"><div class="eyebrow" style="font-size:var(--t-caption)">Your café personality</div>
      <b class="h1" style="font-size:var(--t-heading)">${S.personality||'Locked-in Regular'}</b><p class="cap" style="margin:4px 0 8px">Based on what you told ${esc(S.friendName||'Spot')} in the forest</p>
      <button class="chip sk sm2" data-act="share">Share</button></div></div>
    <div class="between" style="width:100%;margin-top:6px"><h2 class="h2">My Spots</h2><span class="link">${spots.length} saved</span></div>
    ${spots.length?`<div class="hscroll" style="width:calc(100% + 48px)">${spots.map(k=>`<button class="spot sk" data-go="cafe" data-p='${P({id:k})}'><span class="sph">${ic(C[k].icon,'s40')}</span><span class="shb">${ic('g-heart','s18')}</span><b>${esc(C[k].short)}</b><span class="cap">${esc(C[k].area)}</span></button>`).join('')}</div>`
      :`<div class="card sk" style="width:100%"><span class="cap">Tap the heart on any café to save it here.</span></div>`}
  </main>${buddy('home')}${dock('me')}`;
};
ACTS.share = () => toast('Card copied, ready to share');

SCREENS.settings = () => `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Settings</h1></header>
  <main class="body stack g12">
    <button class="setrow sk" data-act="hood">${ic('map','s40')}<span><b>Neighborhood</b><span class="cap">${esc(window.HOODS[S.hood].name)} (tap to switch)</span></span>${gl('arrow')}</button>
    <button class="setrow sk" data-act="loc">${ic('pin','s40')}<span><b>Location</b><span class="cap">${S.location?'On while using the app':'Off: walk times are hidden'}</span></span><i class="tg ${S.location?'on':''}"></i></button>
    <button class="setrow sk" data-go="ob1" data-p='${P({fresh:1})}'>${ic('fern','s40')}<span><b>Replay onboarding</b><span class="cap">Walk into the forest again</span></span>${gl('arrow')}</button>
    <button class="setrow sk" data-go="ob10">${ic('book','s40')}<span><b>Preferences</b><span class="cap">Your friend's notes on you</span></span>${gl('arrow')}</button>
    <button class="setrow sk" data-act="reset">${ic('cloud','s40')}<span><b>Reset prototype</b><span class="cap">Clear saved spots, stamps and answers</span></span>${gl('arrow')}</button>
    <p class="cap" style="text-align:center;margin-top:10px">Café info comes from public guides and may be out of date.</p>
  </main>${dock('me')}`;
ACTS.reset = () => { try{ localStorage.removeItem('cafe-proto'); }catch(e){} location.hash=''; location.reload(); };

/* ================= MAP ================= */
let pan = null;
SCREENS.map = (p) => {
  if(p.sel && C[p.sel] && C[p.sel].nb !== S.hood){ S.hood = C[p.sel].nb; save(); }
  const H = window.HOODS[S.hood], f = S.mapF || '', picks = Array.isArray(p.picks) ? p.picks : null, sel = p.sel;
  const ids = hoodCafes(S.hood).map(c=>c.id);
  const show = id => picks ? picks.includes(id) : f==='Quiet' ? C[id].quiet : f==='Outlets' ? !!C[id].good.outlet : f==='Patio' ? C[id].outdoor : true;
  const count = ids.filter(show).length;
  const cnt = picks ? '' : f ? `${count} ${f==='Quiet'?'quiet spots':f==='Outlets'?'with outlets':'with a patio'}` : `${count} cafés in ${H.name}`;
  const lx = (a,st) => H.proj.X(a), ly = (a,st) => H.proj.Y(st);
  return `<div class="mapv" id="mapv"><div class="mapc" id="mapc">
      <svg class="streets" width="1000" height="1500" aria-hidden="true"><defs><pattern id="blk" width="62" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect x="4" y="5" width="52" height="22" rx="7" fill="#FFF8EB" stroke="#EEDDBF" stroke-width="1.5"/></pattern>
        <pattern id="blk2" width="62" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-28) translate(31 17)"><rect x="4" y="5" width="52" height="22" rx="7" fill="#FFF8EB" stroke="#EEDDBF" stroke-width="1.5"/></pattern></defs>
        <rect width="1000" height="1500" fill="#F7EBD5"/><rect width="1000" height="1500" fill="url(#blk)"/>
        <path d="M0 760 L1000 230" stroke="#FBEBC0" stroke-width="10" opacity=".7"/><path d="M0 1240 L1000 700" stroke="#FBEBC0" stroke-width="10" opacity=".7"/>
        <path d="M900 0 C 880 300 990 500 960 800 S 900 1300 1000 1500 L1000 0Z" fill="#D7F0E5" stroke="#9CE0C2" stroke-width="2"/>
        ${S.hood==='columbus'?`<path d="M${lx(8)} 0 L${lx(5)} 0 L${lx(5)} ${ly(0,59.4)} L${lx(8)} ${ly(0,59.4)} Z" fill="#E3EDCB" stroke="#A9C47F" stroke-width="2"/><circle cx="${lx(7.9)}" cy="${ly(0,59)}" r="34" fill="#FBEBC0" stroke="#E6B88A" stroke-width="2"/>`:`<path d="M${lx(10.5)} 0 L${lx(10.2)} 1500" stroke="#C9DCA4" stroke-width="22" stroke-linecap="round" opacity=".9"/>`}
        <g transform="translate(142 368) rotate(-28)" style="display:none"><rect x="-34" y="-30" width="68" height="60" rx="12" fill="#E3EDCB" stroke="#A9C47F" stroke-width="2"/><circle cx="-14" cy="-10" r="8" fill="#C9DCA4" stroke="#7F9E56" stroke-width="2"/><circle cx="10" cy="2" r="9" fill="#C9DCA4" stroke="#7F9E56" stroke-width="2"/><circle cx="-8" cy="16" r="6" fill="#C9DCA4" stroke="#7F9E56" stroke-width="2"/></g>
        <g transform="translate(230 1000) rotate(-28)" style="display:none"><rect x="-80" y="-45" width="160" height="90" rx="18" fill="#E3EDCB" stroke="#A9C47F" stroke-width="2"/><circle cx="-40" cy="-8" r="10" fill="#C9DCA4" stroke="#7F9E56" stroke-width="2"/><circle cx="20" cy="12" r="12" fill="#C9DCA4" stroke="#7F9E56" stroke-width="2"/><circle cx="50" cy="-18" r="8" fill="#C9DCA4" stroke="#7F9E56" stroke-width="2"/></g>
      </svg>
      ${H.labels.map(([t,a,st,v])=>`<span class="mlab" style="left:${lx(a)}px;top:${ly(a,st)}px;${v?'writing-mode:vertical-rl':''}">${t}</span>`).join('')}
      ${S.location?`<span class="you-h" style="left:${H.you.x-32}px;top:${H.you.y-32}px"></span><span class="you" style="left:${H.you.x-11}px;top:${H.you.y-11}px"></span>`:''}
      ${ids.map(id=>{const c=C[id];return `<button class="mk sk ${sel===id?'on push':''} ${show(id)?'':'faded'}" style="left:${c.map.x}px;top:${c.map.y}px" data-act="pin" data-id="${id}">${ic(c.icon,'s28')}<b>${esc(c.short)}</b>${c.status&&!picks?`<span>· ${c.status}</span>`:picks&&c.outdoor?'<span>· Patio</span>':''}</button>`}).join('')}
    </div></div>
  ${sbar()}
  <div class="mtop">
    <div class="msearch sk">${mascot('cb-m')}<button class="mst" data-go="search">Search this area...</button>${ic('mic','s36')}<button class="send sk" data-go="search" aria-label="Search">${gl('send')}</button></div>
    <div class="chips row" style="padding-top:12px"><button class="chip sk" data-act="hood">${ic('map','s22')}${esc(H.name)} ▾</button>${['Quiet','Outlets','Patio'].map(x=>`<button class="chip sk ${f===x&&!picks?'on':''}" data-act="mapf" data-f="${x}">${x}</button>`).join('')}${['work','meet','taste'].map(m=>`<button class="chip sk" data-go="mode" data-p='${P({m})}'>${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
    ${picks?`<div class="picks sk">${mascot('')}<div style="flex:1"><div class="eyebrow" style="font-size:var(--t-caption)">Spot's picks</div><b>${picks?picks.map(i=>esc(C[i].short)).join(' · '):''}</b></div><button class="link" data-go="map" data-replace>Clear</button></div>`
      : S.location ? `<div style="text-align:center"><span class="mcount sk">${cnt}</span></div>` : `<div class="locb sk" style="margin-top:4px">${ic('pin','s34')}<div style="flex:1"><b>Location is off</b><div>Showing ${esc(H.name)} from your preferences. Walk times are hidden.</div></div><button class="chip sk sm2" data-act="loc">Turn on</button></div>`}
  </div>
  <button class="locate sk" data-act="recenter" aria-label="Recenter">${ic('pin','s28')}</button>
  ${sel?mapCard(C[sel]):buddyMap()}
  ${dock('map')}`;
};
const buddyMap = () => `<button class="buddy sk" data-go="chat" data-p='${P({k:'map'})}' aria-label="Ask Spot"><span class="tag">Ask</span>${mascot()}</button>`;
const mapCard = (c) => `<section class="mcardp sk"><div class="row g12">${photoBox(c,58)}<div style="flex:1"><b class="h2">${esc(c.name)}</b><span class="cap" style="display:block">${esc(c.addr)} · ${c.walk} min walk</span></div>
  <button class="ib sk" data-go="map" data-replace aria-label="Close preview">${gl('back','down')}</button></div>
  <div class="stats" style="margin:12px 0">${[['moon','NOISE',c.noise==='unknown'?'Not sure':c.status],['wifi','WIFI',LAB(c.wifi)],['star','KNOWN FOR',c.knownFor||'Coffee']].map(([i,l,v])=>`<span class="stat"><b>${ic(i,'s18')}${l}</b><span>${v}</span></span>`).join('')}</div>
  ${btn('Open café page','arrow',`data-go="cafe" data-p='${P({id:c.id})}'`)}
  <div class="row" style="justify-content:center;gap:8px;margin-top:12px"><button class="chip sk" data-go="checkin" data-p='${P({id:c.id})}'>Directions</button><button class="chip sk ${S.saved[c.id]?'on':''}" data-act="save" data-id="${c.id}">${S.saved[c.id]?'Saved':'Save'}</button><button class="chip sk" data-go="chat" data-p='${P({k:'cafe',id:c.id})}'>Ask buddy</button></div></section>`;
SCREENS.map.after = (p) => {
  const v = document.getElementById('mapv'), c = document.getElementById('mapc'); if(!v) return;
  const W = v.clientWidth, H = v.clientHeight;
  let target = Array.isArray(p.picks) && p.picks.length ? {x: W/2 - C[p.picks[0]].map.x - 70, y: 330 - C[p.picks[0]].map.y} : p.sel ? {x: Math.min(0,Math.max(W-1000, W/2 - C[p.sel].map.x - 70)), y: Math.min(0,Math.max(H-1500, 300 - C[p.sel].map.y))} : (S.mapPos || {x: W/2 - window.HOODS[S.hood].you.x, y: H/2 - window.HOODS[S.hood].you.y - 60});
  const clamp = o => ({x:Math.min(0,Math.max(W-1000,o.x)), y:Math.min(0,Math.max(H-1500,o.y))});
  let pos = clamp(target); c.style.transform = `translate(${pos.x}px,${pos.y}px)`;
  let start = null, moved = false;
  v.addEventListener('pointerdown', e => { start = {x:e.clientX, y:e.clientY, px:pos.x, py:pos.y}; moved = false; });
  v.addEventListener('pointermove', e => { if(!start) return; const k=window.PHONE_SCALE||1, dx=(e.clientX-start.x)/k, dy=(e.clientY-start.y)/k; if(!moved && Math.hypot(dx,dy)>6){ moved=true; try{v.setPointerCapture(e.pointerId)}catch(_){} }
    if(moved){ pos = clamp({x:start.px+dx, y:start.py+dy}); c.style.transform = `translate(${pos.x}px,${pos.y}px)`; } });
  const end = () => { if(start && moved){ S.mapPos = pos; v.querySelectorAll('.mk').forEach(m=>{m.dataset.drag='1'; setTimeout(()=>m.dataset.drag='',50);}); } start = null; };
  v.addEventListener('pointerup', end); v.addEventListener('pointercancel', end);
};
ACTS.pin = (t) => NAV.go('map', {sel:t.dataset.id, picks:NAV.cur.p.picks}, {replace:1});
ACTS.mapf = (t) => { S.mapF = S.mapF===t.dataset.f ? '' : t.dataset.f; NAV.go('map', {}, {replace:1}); };
ACTS.recenter = () => { S.mapPos = null; NAV.render(''); };

/* ================= SPOT CHAT ================= */
let chat = null;
/* Scripted Spot conversations, built from the real café list. Each step: bot (messages), chips [label, what you say, action], optional card. */
const best = (h, k, filt) => window.ranked(h, k).filter(filt || (()=>true))[0];
const cardOf = (c, sub) => c && {id:c.id, sub: sub || `${c.cross} · ${c.walk} min walk`, d:c.desc, pill:[c.pill.t, c.pill.i]};
window.CHATS = {
  cafe: (p) => { const c = C[p.id] || best(S.hood,'work'); return {ctx:['pin','Looking at '+c.short], caption:'Ask about this café', loop:true, steps:[
    {bot:[`Curious about ${c.short}? Ask me anything, about this café or not.`],
     chips:[['Wifi & outlets?',null,{act:'say',t:()=>ANSWER.wifi(c)}],['Good for calls?',null,{act:'say',t:()=>ANSWER.calls(c)}],['Is there a bathroom?',null,{act:'say',t:()=>ANSWER.bathroom(c)}],['What should I order?',null,{act:'say',t:()=>ANSWER.order(c)}],['Somewhere similar',null,{go:'results'}]]}]}; },
  home: () => ({ctx:['house','On Home'], caption:'Ask about anything', steps:[
    {bot:[`Hi ${S.name}! What can I help with today?`], chips:[['Find me a quiet spot'],['Somewhere to work'],['Meet a friend'],['Best coffee nearby']]},
    {bot:["On it! What's it for: working, reading, or a call?"], chips:[['Working',"Working. I've got a deadline today."],['Reading'],['A call']]},
    {bot:['Got it. How far are you happy to walk?'], chips:[['Under 5 min'],['Up to 15 min','Up to 15 min.'],['Anywhere nearby']]},
    {bot:['Anything else that matters today?'], chips:[['Food','Something to eat would be nice.'],['Outdoor seats'],["That's it"]]},
    {bot: a => { const c = pickHome(a); return [c ? `Try ${c.short}: ${c.desc}` : `Hmm, nothing in ${window.HOODS[S.hood].name} fits all of that. Here's the closest:`]; },
     card: a => cardOf(pickHome(a) || best(S.hood,'work')),
     chips: a => { const c = pickHome(a) || best(S.hood,'work'); return [['Take me there',null,{go:'checkin',p:{id:c.id}}],['Show on map',null,{go:'map',p:{sel:c.id}}],['See all options',null,{go:'results'}]]; }}]}),
  passport: () => ({ctx:['passport','On your Passport'], night:true, caption:'Ask about anything', steps:[
    {bot:[`Evening, ${S.name}! Anything on your mind?`], chips:[['Plan my weekend'],['Pour-over tips?','How do I make a decent pour-over at home?'],['Next friend unlock?']]},
    {bot:['Start with about 20g of coffee to 320g of water, just off the boil. Bloom for 30 seconds, then pour slowly.','Do you have a grinder, or are you buying pre-ground?'], chips:[['I have a grinder'],['Pre-ground','Pre-ground for now.'],['Which grinder?']]},
    {bot:['Totally fine. Ask the café to grind it medium-fine for pour-over.','Want a spot that sells good beans to take home?'], chips:[['Yes please'],['Maybe later']]},
    {bot: () => { const c = beansPick(); return [`${c.short} is a good bet: ${c.knownFor}.`]; }, card: () => cardOf(beansPick()),
     chips: () => [['Show on map',null,{go:'map',p:{sel:beansPick().id}}],['Thanks!',null,{back:1}]]}]}),
  map: () => ({ctx:['map','Looking at the map · '+window.HOODS[S.hood].name], caption:'Ask about this area', steps:[
    {bot:['Looking for something specific around here? Tell me what you need.'], chips:[['Outdoor seats',"Somewhere with outdoor seating nearby?"],['Quiet & close'],['Good for a group'],['Best espresso']]},
    {bot: () => { const ps = patioPicks(); return ps.length ? [`Found ${ps.length} with outdoor seating: ${ps.map(c=>c.short).join(', ')}.`, 'Want me to pin them on your map?'] : ['I don’t know of outdoor seating here yet.']; },
     chips: () => [['Show me on the map',null,{go:'map',p:{picks:patioPicks().map(c=>c.id)},replace:1}],['Only the closest',null,{go:'map',p:{picks:patioPicks().slice(0,1).map(c=>c.id)},replace:1}]]}]}),
};
function pickHome(a){ const why = a[1]||'', far = a[2]||'', extra = a[3]||'';
  const max = /Under 5/.test(far) ? 5 : /15/.test(far) ? 15 : 99;
  const k = /Working/.test(why) ? 'work' : 'taste';
  return window.ranked(S.hood, k).filter(c => c.walk <= max && (!/Food/.test(extra) || c.food) && (!/Outdoor/.test(extra) || c.outdoor) && (!/call|Reading/.test(why) || c.quiet))[0]; }
function beansPick(){ return Object.values(C).find(c => /bean|SEY|roast|blend/i.test(c.knownFor + c.tip) && c.goodFor.includes('taste')) || best(S.hood,'taste'); }
function patioPicks(){ return window.ranked(S.hood,'meet').filter(c => c.outdoor); }
const stepOf = (st) => st && {...st, bot: typeof st.bot==='function' ? st.bot(chat.ans) : st.bot, chips: typeof st.chips==='function' ? st.chips(chat.ans) : st.chips, card: typeof st.card==='function' ? st.card(chat.ans) : st.card};
SCREENS.chat = (p) => {
  const k = window.CHATS[p.k] ? p.k : 'home';
  if(!chat || chat.k !== k || chat.fresh !== p) chat = {k, fresh:p, step:0, log:[], ans:[], busy:false, sc: window.CHATS[k](p)};
  const sc = chat.sc;
  return `<div class="chatbg ${sc.night?'night':''}"></div>${sbar(false)}
  <header class="chdr"><button class="ib sk" data-back aria-label="Minimize">${gl('back','down')}</button><div class="ctitle sk"><b>Spot</b><span>ask me anything</span></div></header>
  <div class="cctx"><span class="ctx sk">${ic(sc.ctx[0],'s22')}${esc(sc.ctx[1])}</span></div>
  <div class="clog" id="clog" aria-live="polite"></div>
  <div class="csug" id="csug"></div>
  <form class="composer sk" data-chat>${mascot('cb-m')}<textarea name="m" rows="1" placeholder="Ask anything..." autocomplete="off" enterkeyhint="send" aria-label="Message Spot"></textarea>${ic('mic','s36')}<button class="send sk" aria-label="Send">${gl('send')}</button></form>`;
};
SCREENS.chat.after = (p) => {
  aiReady();
  if(chat.log.length){ redraw(); return; }
  botSay(stepOf(chat.sc.steps[0]));
};
const sc = () => chat.sc;
function redraw(){
  const log = document.getElementById('clog'); if(!log) return;
  log.innerHTML = chat.log.map(m => m.u ? `<div class="um sk">${esc(m.t)}</div>`
    : m.card ? cardMsg(m.card) : `<div class="bm">${mascot('av')}<div class="bb sk">${esc(m.t)}</div></div>`).join('') + (chat.busy?`<div class="bm">${mascot('av')}<div class="bb sk typing"><i></i><i></i><i></i></div></div>`:'');
  const st = stepOf(sc().steps[chat.step]), sug = document.getElementById('csug');
  sug.innerHTML = chat.busy ? '' : chat.ai ? `<div class="chips">${(chat.aiChips||[]).map(c=>`<button class="chip sk" data-act="aichip" data-t="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : !st ? '' : `${chat.step===0?`<span class="capp">${sc().caption}</span>`:''}<div class="chips">${st.chips.map((c,i)=>`<button class="chip sk" data-act="cchip" data-i="${i}">${esc(c[0])}</button>`).join('')}</div>`;
  log.scrollTop = log.scrollHeight;
}
const cardMsg = (cd) => { const c = C[cd.id]; return `<button class="ccard sk chatcard" data-go="cafe" data-p='${P({id:c.id})}'>${photoBox(c)}<span class="info"><span class="nm">${esc(c.name)}</span><span class="cap">${esc(cd.sub)}</span><span class="ds">${esc(cd.d)}</span><span style="padding:4px 0 3px">${pill(cd.pill[0],cd.pill[1])}</span></span></button>`; };
function botSay(step){
  const msgs = [...step.bot]; chat.busy = true; redraw();
  const next = () => { if(!document.getElementById('clog')) return;
    if(msgs.length){ chat.log.push({t:msgs.shift()}); redraw(); setTimeout(next, msgs.length?750:450); }
    else { if(step.card) chat.log.push({card:step.card}); chat.busy = false; redraw(); } };
  setTimeout(next, 650);
}
/* ---- real AI (Gemini via /api/spot on Vercel); falls back to the script anywhere else ---- */
let AI = null; // null = not checked yet, true/false after the check
async function aiReady(){
  if(AI !== null) return AI;
  try{ const r = await fetch('api/spot', {method:'GET'}); const j = r.ok ? await r.json() : {}; AI = !!j.ok; }catch(e){ AI = false; }
  return AI;
}
const cafePayload = () => Object.values(C).map(c => ({id:c.id, name:c.name, neighborhood:c.area, address:c.addr, crossStreets:c.cross, walkMinFromUser:c.walk,
  hours:c.hours, wifi:c.wifi, outlets:c.outlets, laptops:c.laptops, restroom:c.restroom, noise:c.noise, seating:c.seats, outdoor:c.outdoor, food:c.food, knownFor:c.knownFor, about:c.desc, tip:c.tip}));
async function aiSay(){
  chat.busy = true; redraw();
  const history = chat.log.map(m => m.card ? {u:0, t:`[Showed café card: ${C[m.card.id].name}]`} : m);
  let j = null, status = 0;
  try{
    const r = await fetch('api/spot', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({
      history, cafes: cafePayload(), name: S.name, prefs: S.prefs || {}, location: S.location, context: sc().ctx[1] + ' · user is in ' + window.HOODS[S.hood].name, time: new Date().toLocaleString('en-US',{weekday:'long',hour:'numeric',minute:'2-digit'})})});
    status = r.status; if(r.ok) j = await r.json(); else { try{ console.warn('Spot AI error', status, await r.json()); }catch(e){} }
  }catch(e){ console.warn('Spot AI unreachable', e); }
  if(!document.getElementById('clog')) return;
  if(!j || !j.messages?.length){
    chat.busy = false;
    chat.log.push({t: status===429 ? "Phew, that's a lot of questions! I need a little nap. Try one of these for now:" : "Hmm, my thoughts got tangled. Try one of these for now:"});
    chat.ai = false; redraw(); return;
  }
  const msgs = [...j.messages];
  const next = () => { if(!document.getElementById('clog')) return;
    if(msgs.length){ chat.log.push({t:msgs.shift()}); redraw(); setTimeout(next, msgs.length?650:300); return; }
    if(j.cafe && C[j.cafe]){ const c = C[j.cafe]; chat.log.push({card:{id:c.id, sub:`${c.area} · ${c.walk} min walk`, d:j.cafeReason||c.desc, pill:[c.pill.t,c.pill.i]}}); }
    chat.aiChips = j.chips || []; chat.ai = true; chat.busy = false; redraw(); };
  next();
}
async function userSay(text, chipIdx, aiChip){
  if(chat.busy) return;
  if(aiChip != null){
    const card = [...chat.log].reverse().find(m => m.card);
    if(card && /take me|directions|go there|let's go|i'm going/i.test(aiChip)){ chat.log.push({u:1, t:aiChip}); return NAV.go('checkin', {id:card.card.id}); }
    if(card && /show (it )?on (the )?map|on the map/i.test(aiChip)){ chat.log.push({u:1, t:aiChip}); return NAV.go('map', {sel:card.card.id}); }
    chat.log.push({u:1, t:aiChip}); return aiSay(); }
  const st = stepOf(sc().steps[chat.step]);
  const ch = (chipIdx!=null && st) ? st.chips[chipIdx] : null;
  if(ch && ch[2]){ const a = ch[2];
    if(a.go){ chat.log.push({u:1,t:ch[0]}); return NAV.go(a.go, a.p||{}, {replace:!!a.replace}); }
    if(a.back) return NAV.back();
    if(a.act==='save'){ S.saved[a.id]=true; save(); toast('Saved for Saturday'); return; }
    if(a.act==='toast'){ toast(a.t); return; }
    if(a.act==='say'){ chat.log.push({u:1,t:ch[0]}); chat.busy=true; redraw(); setTimeout(()=>{ chat.log.push({t: typeof a.t==='function' ? a.t() : a.t}); chat.busy=false; redraw(); }, 700); return; }
  }
  // Typed messages (and anything after the script ends) go to the real AI when it's available.
  if(text != null && await aiReady()){ chat.log.push({u:1, t:text}); return aiSay(); }
  if(!st){ return; }
  chat.log.push({u:1, t: ch ? (ch[1]||ch[0]) : text}); chat.ans[chat.step] = ch ? ch[0] : text;
  if(chat.step >= sc().steps.length-1){ chat.busy=true; redraw(); setTimeout(()=>{ chat.log.push({t:"I can only follow these suggestions right now. Tap an option below!"}); chat.busy=false; redraw(); }, 700); return; }
  chat.step++; botSay(stepOf(sc().steps[chat.step]));
}
ACTS.cchip = (t) => userSay(null, +t.dataset.i);
ACTS.aichip = (t) => userSay(null, null, t.dataset.t);
phone.addEventListener('submit', e => { const f = e.target.closest('[data-chat]'); if(!f) return; e.preventDefault(); const v = f.m.value.trim(); if(!v) return; f.m.value=''; userSay(v); });
}
