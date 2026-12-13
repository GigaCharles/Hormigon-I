const FV = {
  arrows(x1, x2, y1, y2, n){ let o=''; for(let i=0;i<=n;i++){ const x=x1+(x2-x1)*i/n; o+=`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2-6}" class="ld"/><path d="M${x-4} ${y2-7} L${x} ${y2} L${x+4} ${y2-7}Z" class="ah"/>`; } return o+`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y1}" class="ld"/>`; },
  viga(p){
    const sup = p.tipo==='sa'
      ? `<path d="M40 82 l-9 15 h18z" class="sp"/><path d="M280 82 l-9 15 h18z" class="sp"/><line x1="268" y1="101" x2="292" y2="101" class="ln"/>`
      : `<rect x="26" y="45" width="14" height="72" class="wall"/>`;
    return `<svg viewBox="0 0 320 150" class="fg" role="img" aria-label="Esquema de cargas">
      ${p.planta?'<text x="310" y="14" class="tx s tr">Vista en planta</text>':''}
      <text x="${p.planta?120:160}" y="22" class="tx s">${p.w}</text>${FV.arrows(48,272,32,74,8)}
      <rect x="40" y="74" width="240" height="8" class="bm"/>${sup}
      <line x1="40" y1="128" x2="280" y2="128" class="ln"/><line x1="40" y1="122" x2="40" y2="134" class="ln"/><line x1="280" y1="122" x2="280" y2="134" class="ln"/>
      <text x="160" y="144" class="tx s">L = ${p.L}</text></svg>`;
  },
  momento(p){
    const path = p.tipo==='sa' ? 'M40 40 Q160 150 280 40 Z' : 'M40 40 L40 100 Q160 40 280 40 Z';
    const lx = p.tipo==='sa' ? 160 : 40, ly = p.tipo==='sa' ? 112 : 116;
    return `<svg viewBox="0 0 320 135" class="fg" role="img" aria-label="Diagrama de momento">
      <text x="10" y="20" class="tx s tl">Diagrama de momento</text>
      <path d="${path}" class="mom"/><line x1="40" y1="40" x2="280" y2="40" class="bl"/>
      <text x="${lx}" y="${ly}" class="tx s${p.tipo==='sa'?'':' tl'}">${p.M}${p.tipo==='sa'?' (centro)':' (empotramiento)'}</text></svg>`;
  },
  seccion(p){
    const W = p.rot ? p.h : p.b, H = p.rot ? p.b : p.h, k = 150/Math.max(W,H), w = W*k, h = H*k, x0 = 140-w/2, y0 = 20, r = 6*k, e = 5*k;
    let bars = '';
    const row = (n, db, y) => { const rr = Math.max(3, db/20*k); for(let i=0;i<n;i++){ const x = x0+e+rr+ (w-2*e-2*rr)*(n===1?0.5:i/(n-1)); bars += `<circle cx="${x}" cy="${y}" r="${rr}" class="${db>=12?'vr':'vr2'}"/>`; } };
    if (p.rot) { for (const x of [x0+e+4, x0+w-e-4]) for (const y of [y0+e+4, y0+h-e-4]) bars += `<circle cx="${x}" cy="${y}" r="${Math.max(3,0.8*k)}" class="vr"/>`; }
    else { if (p.top) row(p.top[0], p.top[1], y0+e+Math.max(3,p.top[1]/20*k)); if (p.bot) row(p.bot[0], p.bot[1], y0+h-e-Math.max(3,p.bot[1]/20*k)); }
    const wind = p.rot ? `<path d="M${x0-44} ${y0+h/2} h30" class="ld"/><path d="M${x0-14} ${y0+h/2-5} L${x0-5} ${y0+h/2} L${x0-14} ${y0+h/2+5}Z" class="ah"/><text x="${x0-30}" y="${y0+h/2-10}" class="tx s">viento</text>` : '';
    return `<svg viewBox="0 0 280 ${h+70}" class="fg sm" role="img" aria-label="Sección transversal">
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="hc"/><rect x="${x0+e}" y="${y0+e}" width="${w-2*e}" height="${h-2*e}" rx="${r}" class="es"/>${bars}${wind}
      <text x="140" y="${y0+h+18}" class="tx s">${W} cm</text><text x="${x0+w+14}" y="${y0+h/2}" class="tx s" transform="rotate(90 ${x0+w+14} ${y0+h/2})">${H} cm</text>
      <text x="140" y="${y0+h+38}" class="tx s">${p.nota||''}</text></svg>`;
  },
  esfuerzos(p){
    const k = 140/p.h, y0 = 34, inv = !!p.inv, Y = v => inv ? y0+140-v*k : y0+v*k;
    const yc = Y(p.c), yd = Y(p.d), ya = Y(p.a), ytop = Y(0), ym = (ytop+ya)/2, yl = inv ? ytop+14 : ytop-5;
    const n = v => String(v).replace('.',',');
    return `<svg viewBox="0 0 400 232" class="fg" role="img" aria-label="Diagrama de deformaciones y fuerzas">
      <text x="40" y="12" class="tx s">Sección</text><text x="150" y="12" class="tx s">Deformaciones</text><text x="300" y="12" class="tx s">Fuerzas</text>
      <rect x="20" y="${y0}" width="40" height="140" class="hc"/><circle cx="40" cy="${yd}" r="4" class="vr"/>
      <line x1="10" y1="${yc}" x2="390" y2="${yc}" class="na"/><text x="64" y="${yc-4}" class="tx s tl">eje neutro</text>
      <line x1="150" y1="${y0}" x2="150" y2="${y0+140}" class="bl"/>
      <path d="M150 ${ytop} L190 ${ytop} L110 ${yd} L150 ${yd}" class="st"/>
      <text x="190" y="${yl}" class="tx s">εcu = 0,003</text><text x="156" y="${yd+4}" class="tx s tl">εt = ${p.et}</text>
      <rect x="260" y="${Math.min(ytop,ya)}" width="34" height="${Math.abs(ya-ytop)}" class="blk"/>
      <text x="300" y="${ym+4}" class="tx s tl">C = 0,85 f'c · a · b</text>
      <path d="M260 ${yd} h30" class="ld"/><path d="M288 ${yd-5} L296 ${yd} L288 ${yd+5}Z" class="ah"/><text x="300" y="${yd+4}" class="tx s tl">T = As · fy</text>
      <text x="20" y="${y0+(inv?172:162)}" class="tx s tl">c = ${n(p.c)} cm · a = ${n(p.a)} cm · d = ${n(p.d)} cm</text>
      ${inv?'<text x="200" y="226" class="tx s">Volado: compresión abajo, tensión arriba</text>':''}${p.lat?'<text x="200" y="226" class="tx s">Vista en planta: compresión en la cara opuesta al viento</text>':''}</svg>`;
  },
  valla(){
    let x = ''; for (const [cx,cy] of [[60,70],[95,95],[130,70],[60,115],[130,115]]) x += `<circle cx="${cx}" cy="${cy}" r="7" class="ws"/><path d="M${cx-4} ${cy-4} l8 8 M${cx+4} ${cy-4} l-8 8" class="ln"/>`;
    return `<svg viewBox="0 0 340 200" class="fg" role="img" aria-label="Valla sobre viga en volado, en elevación y en planta">
      <text x="90" y="14" class="tx s">Elevación</text><text x="260" y="14" class="tx s">Planta</text>
      <rect x="10" y="25" width="12" height="165" class="wall"/><rect x="22" y="138" width="143" height="12" class="bm"/>
      <rect x="30" y="45" width="130" height="92" class="vl"/>${x}<text x="95" y="40" class="tx s">valla 2,50 m</text>
      <text x="95" y="170" class="tx s">viento ⊗ entra al dibujo</text>
      ${FV.arrows(215,320,45,82,5).replaceAll('class="ld"','class="ld"')}
      <rect x="190" y="82" width="15" height="40" class="wall"/><rect x="205" y="88" width="120" height="26" class="bm"/>
      <text x="265" y="105" class="tx s">viga</text><text x="262" y="140" class="tx s">50 cm en la dirección</text><text x="262" y="154" class="tx s">del viento = h</text>
      <text x="262" y="182" class="tx s">L = 3,00 m</text></svg>`;
  }
};
