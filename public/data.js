// Real cafés, loaded from cafes.csv (edit that file to add or change cafés).
// Facts come from public guides (see the source columns) and can go out of date.

window.HOODS = {
  chelsea:  {name:'Chelsea', label:'CHELSEA', origin:[7,23], friend:'social',
             labels:[['W 23RD ST',7,23],['7TH AVE',7,16.2,1],['8TH AVE',8,16.2,1],['HIGH LINE',10.4,22,1],['CHELSEA MARKET',9.4,15.6]]},
  columbus: {name:'Columbus Circle', label:'COLUMBUS CIRCLE', origin:[8,59], friend:'sweet',
             labels:[['COLUMBUS CIRCLE',7.9,59.6],['CENTRAL PARK',6.6,63],['LINCOLN CENTER',9.6,63.4],['9TH AVE',9,54.2,1],['BROADWAY',8.8,67]]},
};
window.CAFES = {};
// Optional demo clock: add &time=18:30 to the URL to pin the app's time (hours, greetings, open-now) for a stage demo.
window.NOW = (() => { const m = /[?&]time=(\d{1,2}):?(\d{2})?/.exec(location.search);
  return () => { const d = new Date(); if(m) d.setHours(+m[1], +(m[2]||0), 0, 0); return d; }; })();

/* ---------- CSV ---------- */
function parseCSV(text){
  const rows = []; let row = [], f = '', q = false;
  for(let i = 0; i < text.length; i++){
    const ch = text[i];
    if(q){ if(ch === '"'){ if(text[i+1] === '"'){ f += '"'; i++; } else q = false; } else f += ch; }
    else if(ch === '"') q = true;
    else if(ch === ','){ row.push(f); f = ''; }
    else if(ch === '\n' || ch === '\r'){ if(ch === '\r' && text[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if(f || row.length){ row.push(f); rows.push(row); }
  const head = rows.shift();
  return rows.filter(r => r.length > 1).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
}
const tri = v => v === 'yes' || v === 'limited' || v === 'outdoors' ? true : v === 'no' ? false : null;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;

function walkMin(c){ const o = HOODS[c.nb].origin; return Math.max(1, Math.round(Math.abs(c.av - o[0]) * 3.2 + Math.abs(c.st - o[1]) * 1.0)); }

function build(rows){
  const out = {};
  rows.forEach(r => {
    if(!r.id || !HOODS[r.neighborhood]) return;
    const c = {
      id:r.id, name:r.name, short:r.name.replace(/\s*\(.*\)$/,'').replace(/ \/ .*$/,''),
      nb:r.neighborhood, area:HOODS[r.neighborhood].name, av:parseFloat(r.avenue), st:parseFloat(r.street),
      addr:r.address, cross:r.cross_streets, sub:`${r.cross_streets} · ${HOODS[r.neighborhood].name}`,
      hours:r.hours && r.hours !== 'unknown' ? r.hours : 'Hours not listed yet',
      wifi:r.wifi, outlets:r.outlets, laptops:r.laptops, restroom:r.restroom, noise:r.noise,
      seats:r.seating !== 'unknown' ? r.seating : 'Seating info coming soon', outdoor:r.outdoor === 'yes',
      food:r.food && r.food !== 'unknown' && r.food !== 'no' ? r.food : '', goodFor:(r.good_for || '').split(',').map(s => s.trim()),
      knownFor:r.known_for, desc:r.about, resultLine:r.tip, tip:r.tip, icon:r.icon || 'cup',
      local:r.local_multi_location === 'yes', photo:r.photo, sources:[r.source_1, r.source_2].filter(Boolean), checked:r.last_checked,
      quiet:r.noise === 'quiet' || r.noise === 'soft buzz', patio:r.outdoor === 'yes',
      good:{wifi:tri(r.wifi), outlet:tri(r.outlets), moon:r.noise === 'quiet' ? true : r.noise === 'lively' ? false : r.noise === 'soft buzz' ? true : null,
            sun:r.outdoor === 'yes' ? true : r.outdoor === 'no' ? false : null, restroom:tri(r.restroom)},
      status:r.noise && r.noise !== 'unknown' ? cap(r.noise) : '',
      opens:r.opens ? parseFloat(r.opens) : null, closes:r.closes ? parseFloat(r.closes) : null,
    };
    c.walk = walkMin(c);
    c.pill = /welcome|weekday/.test(c.laptops) && c.good.wifi ? {t:'Laptop friendly', i:'laptop'}
           : r.noise === 'quiet' ? {t:'Quiet', i:'moon'}
           : c.outdoor ? {t:'Patio', i:'sun'}
           : c.food ? {t:'Good food', i:'heart'}
           : {t:'Great coffee', i:'star'};
    out[c.id] = c;
  });
  placeOnMap(out);
  return out;
}

// Lay cafés out on the illustrated map (north up, east to the right), nudging overlaps apart.
function placeOnMap(all){
  Object.keys(HOODS).forEach(h => {
    const list = Object.values(all).filter(c => c.nb === h); if(!list.length) return;
    const avs = list.map(c => c.av).concat(HOODS[h].origin[0]), sts = list.map(c => c.st).concat(HOODS[h].origin[1]);
    const a0 = Math.min(...avs), a1 = Math.max(...avs), s0 = Math.min(...sts), s1 = Math.max(...sts);
    const X = av => 90 + (a1 - av) / Math.max(1, a1 - a0) * 620, Y = st => 330 + (s1 - st) / Math.max(1, s1 - s0) * 1000;
    HOODS[h].proj = {X, Y}; HOODS[h].you = {x:X(HOODS[h].origin[0]), y:Y(HOODS[h].origin[1])};
    const placed = [];
    list.sort((a, b) => b.st - a.st).forEach(c => {
      const x0 = X(c.av), y0 = Y(c.st), w = 26 + c.short.length * 8.6 + (c.status ? 60 : 0);
      // Pins are drawn from x-24 to the right, w wide.
      const hits = (x, y) => placed.some(p => p.x - 24 < x - 24 + w + 6 && x - 24 < p.x - 24 + p.w + 6 && Math.abs(p.y - y) < 54);
      // Try the true spot first, then the nearest free spots around it (up/down, then sideways), so pins stay close to where the café really is.
      const tries = [[0,0]]; for(let r = 1; r <= 6; r++) tries.push([0,56*r],[0,-56*r],[w*0.6*r,0],[-w*0.6*r,0],[w*0.5,56*r],[-w*0.5,56*r],[w*0.5,-56*r],[-w*0.5,-56*r]);
      const ok = tries.map(([dx,dy]) => [x0+dx, y0+dy]).filter(([x,y]) => x - 24 > 10 && x - 24 + w < 990 && y > 260 && y < 1440);
      const [x, y] = ok.find(([x,y]) => !hits(x,y)) || [x0, y0];
      placed.push({x, y, w}); c.map = {x: Math.round(x - 24), y: Math.round(y)};
    });
  });
}

window.DATA_READY = fetch('cafes.csv', {cache:'no-cache'}).then(r => { if(!r.ok) throw new Error(r.status); return r.text(); })
  .then(t => { Object.assign(window.CAFES, build(parseCSV(t))); })
  .catch(e => { console.error('Could not load cafes.csv', e); window.DATA_ERROR = true; });

/* ---------- open now? (weekday hours from the opens/closes columns, 24h, e.g. 20.5 = 8:30pm) ---------- */
window.fmtHour = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60), ap = hh >= 12 && hh < 24 ? 'pm' : 'am', h12 = ((hh + 11) % 12) + 1;
  return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''}${ap}`; };
window.openState = (c, d = window.NOW()) => {
  if(c.closes == null) return {known:false};
  const t = d.getHours() + d.getMinutes() / 60, op = c.opens ?? 0;
  return {known:true, open: t >= op && t < c.closes, soon: t < c.closes && c.closes - t <= 1, until:fmtHour(c.closes), from:fmtHour(op), later: t < op};
};

/* ---------- helpers the screens use ---------- */
window.hoodCafes = (h) => Object.values(window.CAFES).filter(c => c.nb === h);
const lapScore = c => ({welcome:3, 'weekdays; laptop side on weekends':2, okay:1, 'daytime only':2, 'short stays':1, 'outdoor seats':1}[c.laptops] || 0);
window.SCORE = {
  work: c => lapScore(c) * 2 + (c.wifi === 'yes' ? 2 : c.wifi === 'limited' ? 1 : 0) + (c.outlets === 'yes' ? 2 : 0) + (c.quiet ? 1 : 0) + (c.goodFor.includes('work') ? 2 : 0),
  meet: c => (c.goodFor.includes('meet') ? 4 : 0) + (c.food ? 1 : 0) + (c.outdoor ? 1 : 0) + (c.noise === 'lively' || c.noise === 'soft buzz' ? 1 : 0),
  taste:c => (c.goodFor.includes('taste') ? 4 : 0) + (c.knownFor ? 1 : 0),
};
window.ranked = (h, k) => window.hoodCafes(h).sort((a, b) => window.SCORE[k](b) - window.SCORE[k](a) || a.walk - b.walk);
const lab = {yes:'Yes', no:'None', limited:'Spotty', unknown:'Not sure yet', outdoors:'Outside only', welcome:'Welcome', okay:'Okay', 'short stays':'Short stays', 'not ideal':'Not ideal', 'daytime only':'Daytime only', 'no wifi':'No wifi', 'outdoor seats':'Outside', 'weekdays; laptop side on weekends':'Weekdays + laptop side'};
window.LAB = v => lab[v] || cap(v || 'Not sure yet');

window.MODES = {
  work:{title:'Best for work', note:'Ranked by laptop rules, wifi, outlets and noise from public guides.', chips:['Steady wifi','Outlets','No time limit'],
    stats:c => [['wifi','WIFI',LAB(c.wifi)],['outlet','OUTLETS',LAB(c.outlets)],['laptop','LAPTOPS',LAB(c.laptops)]]},
  meet:{title:'Best for meeting up', note:'Ranked by places guides recommend for catching up, plus food and outdoor seats.', chips:['Good food','Patio','Lively'],
    stats:c => [['people','VIBE',cap(c.noise === 'unknown' ? 'Not sure yet' : c.noise)],['cup','FOOD',c.food ? cap(c.food.split(',')[0]) : 'Coffee & snacks'],['sun','OUTSIDE',c.outdoor ? 'Patio' : 'Inside only']]},
  taste:{title:'Best coffee', note:'Ranked by coffee reputation. Amenities don’t count here.', chips:['Espresso','Pour-over','Local roaster'],
    stats:c => [['star','TRY',c.knownFor || 'Coffee'],['fern','ROASTER',c.local ? 'Local NYC brand' : 'Independent'],['clock','HOURS',c.hours.replace(/ \(check.*\)/,'').split(',')[0]]]},
};

/* ---------- offline answers for Spot (used when the AI isn't connected) ---------- */
window.ANSWER = {
  wifi: c => c.wifi === 'yes' ? `Yes, ${c.short} has free wifi${c.outlets === 'yes' ? ' and outlets' : c.outlets === 'no' ? ', but no outlets' : ''}.` :
             c.wifi === 'limited' ? `There's wifi, but guides say it's limited or slow. ${c.tip}` :
             c.wifi === 'no' ? `No wifi at ${c.short}. It's more of a coffee-and-chat spot.` : `I don't have wifi info for ${c.short} yet. If you visit, tell me!`,
  calls: c => c.noise === 'quiet' ? `It's on the quiet side, so short calls with headphones should be fine. Step outside for long ones.` :
              c.noise === 'soft buzz' ? `There's a soft buzz. Fine for a quick call with headphones.` :
              c.noise === 'lively' ? `It gets lively there, so I'd take calls somewhere quieter.` : `I'm not sure how loud it gets yet.`,
  bathroom: c => c.restroom === 'yes' ? `Yes, there's a restroom.` : c.restroom === 'no' ? `No customer restroom, so plan ahead.${/Whole Foods/.test(c.tip) ? ' ' + c.tip : ''}` : `I don't know about restrooms there yet.`,
  order: c => c.knownFor ? `People go for: ${c.knownFor}.${c.food ? ' Food: ' + c.food + '.' : ''}` : `I don't have menu favorites for ${c.short} yet.`,
};
