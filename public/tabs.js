{
const {esc, ic, gl, P, sbar, mascot, backBtn, dock, buddy, pill, btn, photoBox, toast, save, C} = window.UI;
const SCREENS = window.SCREENS, ACTS = window.ACTS, NAV = window.NAV, S = window.S;
const phone = document.getElementById('phone');

/* ================= PASSPORT ================= */
// A booklet: an ID page (your café friend is the photo) and "Visas" pages where each café's ink stamp lands.
const hashN = s => { let h = 11; for(const ch of String(s)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return h; };
const mrz = (s, len) => (s.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]+/g, '<') + '<'.repeat(len)).slice(0, len);
function idPage(){
  if(!S.issued){ S.issued = window.NOW().toISOString(); save(); }
  const k = S.companion || 'spot', no = 'CP' + String(hashN(S.name + S.issued) % 9000000 + 1000000);
  const iss = window.STAMPS.dateLabel(S.issued), d = new Date(S.issued), yymmdd = String(d.getFullYear()).slice(2) + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0');
  return `<section class="pp-id sk">
    <div class="pp-top"><span class="pp-brand"><img src="brand/mark.svg" alt="">SPOTS · CAFÉ PASSPORT</span><span>NEW YORK CITY</span></div>
    <div class="pp-main"><div class="pp-photo"><img src="a/mascot-${k}.svg" alt=""></div>
      <dl class="pp-fields"><div><dt>Name</dt><dd>${esc(S.name)}</dd></div><div><dt>Café type</dt><dd>${esc(S.personality || 'Locked-in Regular')}</dd></div>
        <div><dt>Home turf</dt><dd>${esc(window.HOODS[S.hood].name)}</dd></div><div class="two"><div><dt>Issued</dt><dd>${iss}</dd></div><div><dt>No.</dt><dd>${no}</dd></div></div></dl></div>
    <div class="pp-mrz">${mrz('P<NYC' + S.name.replace(/\s+/g,'<') + '<<CAFE<FRIEND', 36)}<br>${mrz(no + '<' + yymmdd + 'NYC' + (S.companion||'spot'), 36)}</div>
  </section>`;
}
SCREENS.passport = () => {
  const h = S.hood, visited = S.visited.filter(id => C[id]);
  const ordered = visited.slice().sort((a,b) => (S.stampAt[a]||'').localeCompare(S.stampAt[b]||''));
  const pages = []; for(let i = 0; i < Math.max(1, Math.ceil((ordered.length + 1) / 6)); i++) pages.push(ordered.slice(i*6, i*6+6));
  const near = hoodCafes(h).filter(c => visited.includes(c.id)).length, friendMet = near >= 4;
  return `${sbar()}<header class="hdr" style="padding-top:8px"><div class="t"><h1 class="h1" style="font-size:var(--t-display)">Café Passport</h1><div class="cap">${visited.length ? `${visited.length} stamp${visited.length===1?'':'s'} collected` : 'Your NYC café journey'}</div></div>${ic('passport')}</header>
  <main class="body stack g14" style="padding-bottom:110px">
    ${idPage()}
    <div class="pp-friend sk">${friendMet ? `<img src="a/mascot-${window.HOODS[h].friend}.svg" alt="">` : '<span class="fm q">?</span>'}
      <div style="flex:1"><b>${friendMet ? `You met your ${esc(window.HOODS[h].name)} friend!` : `${4-near} more stamp${4-near===1?'':'s'} to meet your neighborhood friend`}</b>
      <div class="prog sk"><i style="width:${Math.min(4,near)/4*100}%"></i></div></div></div>
    ${pages.map((pg, i) => `<section class="visa sk"><div class="visa-h"><span>VISAS</span><span>· ${i+2} ·</span></div>
      <div class="visa-grid">${Array.from({length:6}, (_, j) => { const id = pg[j];
        return id ? `<button class="vslot" data-go="cafe" data-p='${P({id})}' style="--dx:${(hashN(id)%13)-6}px;--dy:${(hashN(id+'y')%11)-5}px">${window.STAMPS.stampSVG(C[id], S.stampAt[id], {size:118})}</button>`
          : `<span class="vslot empty"><i></i></span>`; }).join('')}</div>
      ${i === pages.length-1 ? `<p class="visa-hint">Check in at a café and leave a review to earn its stamp.</p>` : ''}</section>`).join('')}
  </main>${buddy('passport')}${dock('passport')}`;
};

/* ================= PROFILE ================= */
SCREENS.me = () => {
  const spots = Object.keys(S.saved).filter(k=>S.saved[k] && C[k]);
  const revs = Object.keys(S.reviews || {}).filter(id => C[id]).sort((a,b) => (S.reviews[b].at||'').localeCompare(S.reviews[a].at||''));
  const stamps = S.visited.filter(id => C[id]), recent = stamps.slice(-3).reverse(), pf = S.prefs || {};
  const likes = [...(pf.why||[]), ...(pf.must||[]), ...(pf.noises||[pf.noise]).filter(Boolean), ...(pf.vibes||[pf.vibe]).filter(Boolean)].slice(0, 9);
  return `${sbar()}<header class="hdr" style="justify-content:flex-end"><button class="ib sk" data-go="settings" aria-label="Settings"><svg width="22" height="6" viewBox="0 0 22 6" fill="var(--cocoa)"><circle cx="3" cy="3" r="2.6"/><circle cx="11" cy="3" r="2.6"/><circle cx="19" cy="3" r="2.6"/></svg></button></header>
  <main class="body stack g14" style="padding-top:0;padding-bottom:110px">
    <div class="me-top"><div class="meav">${mascot('')}<img class="s1" src="a/d-sparkle.svg" alt=""><img class="h1i" src="a/g-heart.svg" alt=""></div>
      <div><h1 class="h1" style="font-size:var(--t-display)">${esc(S.name)}</h1><span class="me-type">${esc(S.personality||'Locked-in Regular')}</span>
      <span class="cap" style="display:block;margin-top:4px">Exploring ${esc(window.HOODS[S.hood].name)} with ${esc(S.friendName||'Spot')}</span></div></div>
    <div class="me-stats">${[[revs.length,'Reviews','reviews'],[stamps.length,'Stamps','passport'],[spots.length,'Saved','saved']].map(([n,l,t])=>
      `<button class="sk" ${t==='passport'?'data-tab="passport"':`data-act="mescroll" data-t="${t}"`}><b>${n}</b><span>${l}</span></button>`).join('')}</div>

    <div class="between" id="me-reviews"><h2 class="h2">My reviews</h2>${revs.length?`<span class="cap">Newest first</span>`:''}</div>
    ${revs.length ? `<div class="stack g10">${revs.map(id => window.UI.reviewCard(id, {cafe:1, link:1})).join('')}</div>`
      : `<div class="card sk me-empty">${ic('face-good','s36')}<span class="cap">No reviews yet. Check in at a café and your review will show up here.</span></div>`}

    ${recent.length ? `<div class="between"><h2 class="h2">Recent stamps</h2><button class="link" data-tab="passport">Passport</button></div>
      <div class="me-stamps">${recent.map(id => `<button data-go="cafe" data-p='${P({id})}'>${window.STAMPS.stampSVG(C[id], S.stampAt[id], {size:96})}</button>`).join('')}</div>` : ''}

    <div class="between" id="me-saved"><h2 class="h2">My Spots</h2><span class="link">${spots.length} saved</span></div>
    ${spots.length?`<div class="hscroll" style="width:calc(100% + 48px)">${spots.map(k=>`<button class="spot sk" data-go="cafe" data-p='${P({id:k})}'><span class="sph">${C[k].photo?`<span class="photo" style="width:100%;height:100%;background:url('${esc(C[k].photo)}') center/cover"></span>`:ic(C[k].icon,'s40')}</span><span class="shb">${ic('g-heart','s18')}</span><b>${esc(C[k].short)}</b><span class="cap">${esc(C[k].area)}</span></button>`).join('')}</div>`
      :`<div class="card sk" style="width:100%"><span class="cap">Tap the heart on any café to save it here.</span></div>`}

    ${likes.length ? `<div class="between"><h2 class="h2">What I look for</h2><button class="link" data-go="ob10">Edit</button></div>
      <div class="chips">${likes.map(x=>`<span class="chip sk sm2 static">${esc(x)}</span>`).join('')}</div>` : ''}

    <div class="pers sk stitch">${ic('moon','s54')}<div style="text-align:left"><div class="eyebrow" style="font-size:var(--t-caption)">Your café personality</div>
      <b class="h1" style="font-size:var(--t-heading)">${S.personality||'Locked-in Regular'}</b><p class="cap" style="margin:4px 0 8px">Based on what you told ${esc(S.friendName||'Spot')} in the forest</p>
      <button class="chip sk sm2" data-act="share">Share</button></div></div>
  </main>${buddy('home')}${dock('me')}`;
};
ACTS.mescroll = (t) => { const el = document.getElementById('me-' + t.dataset.t); if(el) el.scrollIntoView({behavior:'smooth', block:'start'}); };
ACTS.share = () => toast('Card copied, ready to share');

SCREENS.settings = () => `${sbar()}<header class="hdr">${backBtn()}<h1 class="h2" style="flex:1;text-align:center;margin-right:44px">Settings</h1></header>
  <main class="body stack g12">
    <button class="setrow sk" data-act="loc">${ic('pin','s40')}<span><b>Location</b><span class="cap">${S.location?'On while using the app':'Off: walk times are hidden'}</span></span><i class="tg ${S.location?'on':''}"></i></button>
    <button class="setrow sk" data-go="ob1" data-p='${P({fresh:1})}'>${ic('fern','s40')}<span><b>Replay onboarding</b><span class="cap">Walk into the forest again</span></span>${gl('arrow')}</button>
    <button class="setrow sk" data-go="ob10">${ic('book','s40')}<span><b>Preferences</b><span class="cap">Your friend's notes on you</span></span>${gl('arrow')}</button>
    <button class="setrow sk" data-act="reset">${ic('cloud','s40')}<span><b>Reset prototype</b><span class="cap">Clear saved spots, stamps and answers</span></span>${gl('arrow')}</button>
    <div class="set-brand"><img src="brand/logo.svg" alt="Spots"><span class="cap">Prototype · Café info comes from public guides and may be out of date.</span></div>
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
  const cnt = picks ? '' : f ? (count ? (f==='Quiet'?'Quiet spots':f==='Outlets'?'Spots with outlets':'Spots with a patio') : 'Nothing matches here') : `Cafés around ${H.name}`;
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
    <div class="chips row" style="padding-top:12px"><span class="chip sk">${ic('map','s22')}${esc(H.name)}</span>${['Quiet','Outlets','Patio'].map(x=>`<button class="chip sk ${f===x&&!picks?'on':''}" data-act="mapf" data-f="${x}">${x}</button>`).join('')}${['work','meet','taste'].map(m=>`<button class="chip sk" data-go="mode" data-p='${P({m})}'>${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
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
  tonight: () => ({ctx:['pin','Near Columbus Circle · '+nowLabel()], caption:'Pick one (or type anything)', steps:[
    {bot:[`${greetNow()}, ${S.name}! You're right by Columbus Circle.`, "What's the plan?"],
     chips:[['Finish some work','I need to finish some work.'],['Catch up with a friend','Meeting a friend to catch up.'],['Something sweet','Honestly? I want something sweet.']]},
    {bot: a => TONIGHT.q2[key0(a)].bot, chips: a => TONIGHT.q2[key0(a)].chips},
    {bot: a => { const r = tonightPick(a); return r.say(C[r.id]); },
     card: a => { const r = tonightPick(a), c = C[r.id]; return {id:c.id, sub:`${c.cross.replace(/^at /,'')} · ${c.walk} min walk${openBit(c)}`, d:r.why, pill:r.pill}; },
     chips: a => { const c = C[tonightPick(a).id]; return [
       ['Take me there',null,{go:'checkin',p:{id:c.id}}],
       ['Open right now?',null,{act:'say',t:()=>openAnswer(c)}],
       ['What should I order?',null,{act:'say',t:()=>orderAnswer(c)}],
       ['Show on map',null,{go:'map',p:{sel:c.id}}],
       ['Plan something else',null,{act:'restart'}]]; }}]}),
};
/* ---- "Tonight near Columbus Circle": the live demo script. Every pick is a real café that stays open into the evening. ---- */
const key0 = a => /work|laptop|outlet|wifi|quiet|study|call/i.test(a[0]||'') ? 'work' : /friend|meet|date|talk|catch/i.test(a[0]||'') ? 'friend' : 'sweet';
const nowLabel = () => window.NOW().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
const greetNow = () => { const h = window.NOW().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const openBit = c => { const o = window.openState(c); return !o.known ? '' : o.open ? ` · open till ${o.until}` : o.later ? ` · opens ${o.from}` : ' · closed now'; };
function openAnswer(c){ const o = window.openState(c);
  if(!o.known) return `I don't have ${c.short}'s hours yet, so check before you go.`;
  if(o.open) return o.soon ? `Yes, but hurry: ${c.short} closes at ${o.until}.` : `Yes! ${c.short} is open till ${o.until} tonight.`;
  return o.later ? `Not yet. It opens at ${o.from}.` : `It's closed now (it closes at ${o.until}). Want another pick?`; }
const ORDER = {
  rosetta:'Get a slice of focaccia and a bombolone. Their pizza by the slice is good too.',
  breads:'The chocolate babka is the famous one. In the last hour, the cheesecakes are $5.',
  angelina:'Bomboloni! The Italian doughnuts come filled, and they make pizza and gelato too.',
  ladym:'A slice of the signature mille crêpe, 20 paper-thin crêpes, and a tiramisu latte.',
  masseria:'A bombolone with Nutella or custard, or a pressed panino if you\'re hungry.',
};
const orderAnswer = c => ORDER[c.id] || ANSWER.order(c);
window.TONIGHT = {
  q2:{
    work:{bot:['Laptop mode, got it. How\'s your battery?'], chips:[['Fully charged','Fully charged.'],['Running low','Running low. I need an outlet.']]},
    friend:{bot:['Fun! Where are you two headed after?'], chips:[['A show at Lincoln Center','We have a show at Lincoln Center.'],['A walk in the park','A walk in Central Park after.'],['Nowhere, just talking','Nowhere, we just want to talk.']]},
    sweet:{bot:['My favorite kind of plan. What are you craving?'], chips:[['Cake'],['Doughnuts'],['Chocolate']]},
  },
  picks:{
    'work|Fully charged':{id:'rosetta', pill:['Fast wifi','wifi'], why:'Fast wifi and lots of seats. Loud, so bring headphones.',
      say:c=>[`Try ${c.short}, across from Lincoln Center. The wifi is fast and there are plenty of seats, even couches.`, 'Outlets are scarce, but you said you\'re charged, so you\'re set.']},
    'work|Running low':{id:'breads', pill:['Plugs on the patio','outlet'], why:'Covered patio with heaters and plugs.',
      say:c=>[`${c.short} it is. Their covered patio has heaters and plugs, right across from Lincoln Center.`, `It closes at 8, so plug in and finish strong.`]},
    'friend|A show at Lincoln Center':{id:'rosetta', pill:['Faces Lincoln Center','pin'], why:'Window seats look right at Lincoln Center.',
      say:c=>[`${c.short} is a short walk from the theaters. Grab the window seats facing the plaza.`, 'It gets lively, which is perfect for catching up.']},
    'friend|A walk in the park':{id:'angelina', pill:['Steps from the park','sun'], why:'On Columbus Circle, steps from the park entrance.',
      say:c=>[`${c.short} is right on Columbus Circle, steps from the park entrance.`, "It's one of the few dessert spots around here with seats at night. Grab bomboloni for the walk!"]},
    'friend|Nowhere, just talking':{id:'ladym', pill:['Cozy seats','heart'], why:'Velvet chairs and cake. Made for long talks.',
      say:c=>[`${c.short}, at Columbus Circle. Blue velvet chairs, a marble counter and cake.`, "It's open till 9, so take your time."]},
    'sweet|Cake':{id:'ladym', pill:['Mille crêpes','sparkle'], why:'Famous 20-layer mille crêpe cake.',
      say:c=>[`${c.short}, a minute away. Their mille crêpe cake has 20 paper-thin layers.`, 'If it\'s packed, Angelina Bakery is right on the circle too.']},
    'sweet|Doughnuts':{id:'angelina', pill:['Bomboloni','heart'], why:'Filled Italian doughnuts, open late.',
      say:c=>[`Bomboloni at ${c.short}! Filled Italian doughnuts, right on Columbus Circle.`, 'Masseria Caffè on 9th Ave makes great ones too, until 8.']},
    'sweet|Chocolate':{id:'breads', pill:['Chocolate babka','star'], why:'The chocolate babka everyone talks about.',
      say:c=>[`${c.short}'s chocolate babka. It's the one people line up for.`, 'Secret: in the last hour before 8, their cheesecakes are $5.']},
  },
};
function tonightPick(a){ const k = key0(a); return TONIGHT.picks[`${k}|${a[1]}`] || TONIGHT.picks[Object.keys(TONIGHT.picks).find(x=>x.startsWith(k+'|'))]; }
function pickHome(a){ const why = a[1]||'', far = a[2]||'', extra = a[3]||'';
  const max = /Under 5/.test(far) ? 5 : /15/.test(far) ? 15 : 99;
  const k = /Working/.test(why) ? 'work' : 'taste';
  return window.ranked(S.hood, k).filter(c => c.walk <= max && (!/Food/.test(extra) || c.food) && (!/Outdoor/.test(extra) || c.outdoor) && (!/call|Reading/.test(why) || c.quiet))[0]; }
function beansPick(){ return Object.values(C).find(c => /bean|SEY|roast|blend/i.test(c.knownFor + c.tip) && c.goodFor.includes('taste')) || best(S.hood,'taste'); }
function patioPicks(){ return window.ranked(S.hood,'meet').filter(c => c.outdoor); }
const stepOf = (st) => st && {...st, bot: typeof st.bot==='function' ? st.bot(chat.ans) : st.bot, chips: typeof st.chips==='function' ? st.chips(chat.ans) : st.chips, card: typeof st.card==='function' ? st.card(chat.ans) : st.card};
SCREENS.chat = (p) => {
  let k = window.CHATS[p.k] ? p.k : 'home';
  if(k==='home' && S.demo) k = 'tonight';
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
      history, cafes: cafePayload(), name: S.name, prefs: S.prefs || {}, location: S.location, context: sc().ctx[1] + ' · user is in ' + window.HOODS[S.hood].name, time: window.NOW().toLocaleString('en-US',{weekday:'long',hour:'numeric',minute:'2-digit'})})});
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
    if(a.act==='restart'){ chat.log.push({u:1,t:ch[0]}); chat.step = 0; chat.ans = []; chat.busy = true; redraw(); setTimeout(()=>{ chat.log.push({t:'Sure! Let\'s start over.'}); botSay(stepOf(sc().steps[0])); }, 600); return; }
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
