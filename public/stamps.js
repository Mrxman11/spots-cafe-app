/* Passport ink stamps: one per café, drawn as inline SVG.
   Shape, ink color and tilt come from the café id, so a café's stamp always looks the same.
   stampSVG(cafe, date, {size, fresh}) -> '<span class="istamp">…<svg>…</svg></span>' */
(function(){
  const INKS = ['#B8524B', '#3F5B93', '#4E7A55', '#8C5E3C', '#2F7F86', '#7B5BA6'];
  const SHAPES = ['circle', 'rect', 'oval', 'octagon'];
  const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  let n = 0;
  const hash = s => { let h = 7; for(const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const xml = s => String(s).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch]);
  const dateLabel = d => { d = d ? new Date(d) : new Date(); return `${String(d.getDate()).padStart(2,'0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  // a small coffee cup, drawn in ink
  const cup = (x, y, s, ink) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
    <path d="M-9 -3 h18 v6 a9 9 0 0 1 -18 0 z"/><path d="M9 -1 h3 a3.5 3.5 0 0 1 0 7 h-3"/><path d="M-4 -8 c-2 -3 2 -4 0 -7 M2 -8 c-2 -3 2 -4 0 -7"/><path d="M-12 10 h24"/></g>`;

  function stampSVG(c, date, opt = {}){
    const id = `st${++n}`, h = hash(c.id), ink = INKS[h % INKS.length], shape = SHAPES[(h >> 3) % SHAPES.length];
    const tilt = ((h >> 6) % 25) - 12, name = (c.short || c.name).toUpperCase().slice(0, 22), when = dateLabel(date);
    const ttl = name.length > 15 ? 8.2 : 9.6, fit = w => name.length > 12 ? ` textLength="${w}" lengthAdjust="spacingAndGlyphs"` : '';
    // rough edges + speckled ink so it reads as a rubber stamp, not a vector badge
    const defs = `<defs>
      <filter id="${id}f" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="${h % 97}" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${(h >> 4) % 97}" result="m"/>
        <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.65" result="mask"/>
        <feComposite in="d" in2="mask" operator="in"/>
      </filter>
      <path id="${id}t" d="M18,60 a42,42 0 0 1 84,0"/><path id="${id}b" d="M22,60 a38,38 0 0 0 76,0"/></defs>`;
    let body;
    if(shape === 'circle' || shape === 'oval'){
      const ry = shape === 'oval' ? 44 : 54, ry2 = shape === 'oval' ? 38 : 47;
      body = `<ellipse cx="60" cy="60" rx="54" ry="${ry}" fill="none" stroke="${ink}" stroke-width="3.8"/>
        <ellipse cx="60" cy="60" rx="47" ry="${ry2}" fill="none" stroke="${ink}" stroke-width="1.4"/>
        ${shape === 'circle' ? `<text font-family="Fredoka, sans-serif" font-weight="700" font-size="${ttl}" letter-spacing="1.1" fill="${ink}" text-anchor="middle"><textPath href="#${id}t" startOffset="50%">${xml(name)}</textPath></text>
        <text font-family="Fredoka, sans-serif" font-weight="600" font-size="8" letter-spacing="2" fill="${ink}" text-anchor="middle" dy="7"><textPath href="#${id}b" startOffset="50%">★ NEW YORK ★</textPath></text>`
        : `<text x="60" y="38" font-family="Fredoka, sans-serif" font-weight="700" font-size="${ttl}" letter-spacing="1" fill="${ink}" text-anchor="middle"${fit(80)}>${xml(name)}</text>
        <text x="60" y="90" font-family="Fredoka, sans-serif" font-weight="600" font-size="7.5" letter-spacing="2" fill="${ink}" text-anchor="middle">NEW YORK CITY</text>`}
        <rect x="22" y="${shape === 'oval' ? 58 : 62}" width="76" height="15" rx="2" fill="${ink}"/>
        <text x="60" y="${shape === 'oval' ? 69 : 73}" font-family="Fredoka, sans-serif" font-weight="700" font-size="9" letter-spacing="1" fill="#FFF8EB" text-anchor="middle">${when}</text>
        ${cup(60, shape === 'oval' ? 47 : 47, .95, ink)}`;
    } else {
      const frame = shape === 'rect'
        ? `<rect x="8" y="18" width="104" height="84" rx="8" fill="none" stroke="${ink}" stroke-width="3.8"/><rect x="14" y="24" width="92" height="72" rx="5" fill="none" stroke="${ink}" stroke-width="1.3" stroke-dasharray="3 2.5"/>`
        : `<path d="M38 10 H82 L110 38 V82 L82 110 H38 L10 82 V38 Z" fill="none" stroke="${ink}" stroke-width="3.8"/><path d="M41 17 H79 L103 41 V79 L79 103 H41 L17 79 V41 Z" fill="none" stroke="${ink}" stroke-width="1.3"/>`;
      body = `${frame}
        <text x="60" y="${shape === 'rect' ? 40 : 38}" font-family="Fredoka, sans-serif" font-weight="700" font-size="${ttl}" letter-spacing="1" fill="${ink}" text-anchor="middle"${fit(shape === 'rect' ? 86 : 70)}>${xml(name)}</text>
        ${cup(60, 56, .9, ink)}
        <line x1="24" y1="70" x2="96" y2="70" stroke="${ink}" stroke-width="1.3"/>
        <text x="60" y="${shape === 'rect' ? 83 : 84}" font-family="Fredoka, sans-serif" font-weight="700" font-size="9" letter-spacing="1" fill="${ink}" text-anchor="middle">${when}</text>
        <text x="60" y="${shape === 'rect' ? 94 : 95}" font-family="Fredoka, sans-serif" font-weight="600" font-size="6.5" letter-spacing="2" fill="${ink}" text-anchor="middle">VISITED · NYC</text>`;
    }
    const size = opt.size || 108;
    return `<span class="istamp${opt.fresh ? ' fresh' : ''}" style="--tilt:${tilt}deg;width:${size}px;height:${size}px" role="img" aria-label="${xml((c.short || c.name) + ' stamp, ' + when)}">
      <svg viewBox="0 0 120 120" width="${size}" height="${size}">${defs}<g filter="url(#${id}f)" opacity=".95">${body}</g></svg></span>`;
  }
  window.STAMPS = {stampSVG, dateLabel};
})();
