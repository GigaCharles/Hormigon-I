// Motor de cálculo y generadores de ejercicios. Sistema técnico: kg, cm, kg/cm², T, T-m.
const E = (() => {
const Es = 2100000, FY = 4200, ECU = 0.003;
// Tabla 5, Cap. 3: varillas comerciales en Ecuador (cm²)
const BAR = {8:0.50,10:0.79,12:1.13,14:1.53,16:2.00,18:2.54,20:3.14,22:3.80,25:4.90,28:6.15,30:7.07,32:8.00};
const r = (a,b) => a + Math.random()*(b-a);
const ri = (a,b) => Math.floor(r(a,b+1));
const pick = a => a[Math.floor(Math.random()*a.length)];
const round = (x,d=2) => Math.round(x*10**d)/10**d;
function fmt(x, d=2){
  if (typeof x !== 'number' || !isFinite(x)) return String(x);
  const neg = x < 0; let s = Math.abs(x).toFixed(d); let [i,f] = s.split('.');
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg?'−':'') + i + (f ? ','+f : '');
}
const n = fmt;
const b1 = fc => Math.min(0.85, Math.max(0.65, 0.85 - 0.05*(fc-280)/70));
const Ec = fc => 15100*Math.sqrt(fc);
const ey = (fy=FY) => fy/Es;
function phiEt(et, fy=FY){ const y = ey(fy); if (et <= y) return 0.65; if (et >= 0.005) return 0.90; return 0.65 + 0.25*(et-y)/(0.005-y); }
const asminParts = (fc,b,d,fy=FY) => [0.80*Math.sqrt(fc)*b*d/fy, 14*b*d/fy];
const ceil5 = x => Math.ceil(x/5 - 1e-9)*5;
const barsTxt = (k, db) => `${k}φ${db}`;
const areaTxt = (k, db) => `${k} × ${n(BAR[db])} = ${n(k*BAR[db])} cm²`;

// ---------- Combinaciones de carga (ACI 318-19, 5.3.1; Cap. 2, Tabla 1) ----------
const NOMBRE = {D:'Muerta (D)',L:'Viva (L)',Lr:'Viva de cubierta (Lr)',S:'Nieve (S)',R:'Lluvia (R)',W:'Viento (W)',E:'Sismo (E)'};
function combos(ef){ // ef: {D, L, Lr, S, R, W, E} efectos (M o V) de cada tipo
  const g = k => ef[k] || 0, has = k => ef[k] !== undefined;
  const roof = ['Lr','S','R'].filter(has), rn = roof.length ? roof.reduce((a,k) => g(k) > g(a) ? k : a, roof[0]) : null, R = rn ? g(rn) : 0;
  const lbl = terms => terms.filter(([c,k]) => k && (k==='D' || has(k))).map(([c,k]) => `${c} ${k}`).join(' + ');
  const out = [];
  out.push({eq:'5.3.1a', f:'1,4 D', v:1.4*g('D')});
  out.push({eq:'5.3.1b', f:lbl([['1,2','D'],['1,6','L'],['0,5',rn]]), v:1.2*g('D')+1.6*g('L')+0.5*R});
  const c1 = g('L'), c2 = 0.5*g('W');
  out.push({eq:'5.3.1c', f:lbl([['1,2','D'],['1,6',rn],c1>=c2?['1,0','L']:['0,5','W']]), v:1.2*g('D')+1.6*R+Math.max(c1,c2)});
  if (has('W')) out.push({eq:'5.3.1d', f:lbl([['1,2','D'],['1,0','W'],['1,0','L'],['0,5',rn]]), v:1.2*g('D')+g('W')+g('L')+0.5*R});
  if (has('E')) out.push({eq:'5.3.1e', f:lbl([['1,2','D'],['1,0','E'],['1,0','L'],['0,2','S']]), v:1.2*g('D')+g('E')+g('L')+0.2*g('S')});
  if (has('W')) out.push({eq:'5.3.1f', f:'0,9 D + 1,0 W', v:0.9*g('D')+g('W')});
  if (has('E')) out.push({eq:'5.3.1g', f:'0,9 D + 1,0 E', v:0.9*g('D')+g('E')});
  let mx = out[0]; for (const o of out) if (o.v > mx.v + 1e-9) mx = o;
  return {list: out, max: mx};
}
function combosTabla(cm, cv, uM='kg-m', uV='kg'){
  return `<table><tr><th>Combinación</th><th>ACI</th><th>Mu (${uM})</th>${cv?`<th>Vu (${uV})</th>`:''}</tr>${cm.list.map((o,i) => `<tr><td>${o.f}</td><td>${o.eq}</td><td>${o===cm.max?'<b>':''}${n(o.v)}${o===cm.max?'</b>':''}</td>${cv?`<td>${cv.list[i]===cv.max?'<b>':''}${n(cv.list[i].v)}${cv.list[i]===cv.max?'</b>':''}</td>`:''}</tr>`).join('')}</table>`;
}

// ---------- Leyes constitutivas (Cap. 3, págs. 42-45) ----------
function modelo(m, fc){
  const ec = Ec(fc);
  if (m === 'ritter'){ const e0 = 2*fc/ec; return {nom:'Ritter', ec, e0, fmax:fc, f: e => fc*(2*e/e0 - (e/e0)**2), par:`ε'c = 2 f'c / Ec = 2 × ${n(fc,0)} / ${n(ec,0)} = ${n(e0,6)}`, form:`fc = f'c [2(εc/ε'c) − (εc/ε'c)²]`}; }
  if (m === 'hognestad'){ const f2 = 0.9*fc, e0 = 1.8*f2/ec; return {nom:'Hognestad modificado', ec, e0, fmax:f2, f: e => f2*(2*e/e0 - (e/e0)**2), par:`f''c = 0,90 f'c = ${n(f2,1)} kg/cm²; ε0 = 1,80 f''c / Ec = 1,80 × ${n(f2,1)} / ${n(ec,0)} = ${n(e0,6)}`, form:`fc = f''c [2(εc/ε0) − (εc/ε0)²] (tramo 1, εc ≤ ε0)`}; }
  if (m === 'todeschini'){ const f2 = 0.9*fc, e0 = 1.71*fc/ec; return {nom:'Todeschini', ec, e0, fmax:f2, f: e => 2*f2*(e/e0)/(1+(e/e0)**2), par:`f''c = 0,90 f'c = ${n(f2,1)} kg/cm²; ε0 = 1,71 f'c / Ec = 1,71 × ${n(fc,0)} / ${n(ec,0)} = ${n(e0,6)}`, form:`fc = 2 f''c (εc/ε0) / [1 + (εc/ε0)²]`}; }
  const nn = 0.8 + fc/175, e0 = fc/ec*nn/(nn-1), k2 = Math.max(1, 0.67 + fc/630);
  return {nom:'Thorenfeldt, Tomaszewicz y Jensen', ec, e0, fmax:fc, nn, k2, f: e => { const x = e/e0, k = x <= 1 ? 1 : k2; return fc*nn*x/(nn-1+x**(nn*k)); },
    par:`n = 0,8 + f'c/175 = ${n(nn,4)}; ε'c = (f'c/Ec)·n/(n − 1) = ${n(e0,6)}; k = 1 si εc/ε'c ≤ 1, k = 0,67 + f'c/630 = ${n(k2,4)} si εc/ε'c > 1`, form:`fc = f'c · n(εc/ε'c) / [n − 1 + (εc/ε'c)^(n·k)]`};
}
function invModelo(M, f){ let lo = 0, hi = M.e0; for (let i=0;i<80;i++){ const m = (lo+hi)/2; if (M.f(m) < f) lo = m; else hi = m; } return (lo+hi)/2; }

// ---------- Flexión por capas (compatibilidad + equilibrio) ----------
// capas: [{y (cm desde la fibra comprimida), A (cm²)}]
function seccionCapas(b, h, fc, capas, c){
  const B = b1(fc), a = Math.min(B*c, h), Cc = 0.85*fc*a*b;
  const L = capas.map(l => { const e = ECU*(c - l.y)/c; const f = Math.max(-FY, Math.min(FY, Es*e)); return {...l, e, f, F: l.A*f}; });
  const N = Cc + L.reduce((s,l) => s + l.F, 0);
  return {B, a, Cc, L, N, c};
}
function resolverC(b, h, fc, capas){
  let lo = 0.01, hi = h*1.5;
  for (let i=0;i<100;i++){ const m = (lo+hi)/2; if (seccionCapas(b,h,fc,capas,m).N > 0) hi = m; else lo = m; }
  const s = seccionCapas(b,h,fc,capas,(lo+hi)/2);
  s.Mn = s.Cc*(h/2 - s.a/2) + s.L.reduce((t,l) => t + l.F*(h/2 - l.y), 0); // kg-cm, respecto al centroide
  const dt = Math.max(...capas.map(l => l.y)); s.dt = dt; s.et = ECU*(dt - s.c)/s.c; s.phi = phiEt(s.et);
  return s;
}

// ---------- Figuras ----------
const F = {
  arrows(x1, x2, y1, y2, nA, cls='ld'){ let o=''; for(let i=0;i<=nA;i++){ const x=x1+(x2-x1)*i/nA; o+=`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2-6}" class="${cls}"/><path d="M${x-4} ${y2-7} L${x} ${y2} L${x+4} ${y2-7}Z" class="ah"/>`; } return o+`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y1}" class="${cls}"/>`; },
  // Viga general: Lt (m), apoyos [{x, t:'pin'|'rod'|'emp'}], cargas [{t:'q', x1, x2, lab} | {t:'P', x, lab}], cotas [{x1,x2,lab}], corte x
  viga(p){
    const X0 = 40, W = 250, k = W/p.Lt, X = x => X0 + x*k;
    const qs = (p.cargas||[]).filter(c => c.t==='q'), Ps = (p.cargas||[]).filter(c => c.t==='P');
    const top = 18 + qs.length*24 + (Ps.length?14:0), yb = top + 8;
    let o = '';
    qs.forEach((c,i) => { const y1 = 22 + i*24; o += F.arrows(X(c.x1)+2, X(c.x2)-2, y1, top, Math.max(2, Math.round((c.x2-c.x1)*k/22))); o += `<text x="${X(c.x2)+4}" y="${y1+4}" class="tx s tl">${c.lab}</text>`; });
    Ps.forEach((c,i) => { const xx = X(c.x); o += `<line x1="${xx}" y1="${8+i*12}" x2="${xx}" y2="${top-6}" class="ld" stroke-width="2.4"/><path d="M${xx-5} ${top-8} L${xx} ${top} L${xx+5} ${top-8}Z" class="ah"/><text x="${xx+7}" y="${12+i*12}" class="tx s tl">${c.lab}</text>`; });
    o += `<rect x="${X0}" y="${top}" width="${W}" height="8" class="bm"/>`;
    for (const a of p.apoyos){ const xx = X(a.x);
      if (a.t==='emp') o += `<rect x="${xx-(a.x>0?0:14)}" y="${top-26}" width="14" height="60" class="wall"/>`;
      else { o += `<path d="M${xx} ${yb} l-9 15 h18z" class="sp"/>`; if (a.t==='rod') o += `<line x1="${xx-12}" y1="${yb+19}" x2="${xx+12}" y2="${yb+19}" class="ln"/>`; } }
    const yc = yb + 34;
    (p.cotas||[]).forEach(c => { o += `<line x1="${X(c.x1)}" y1="${yc}" x2="${X(c.x2)}" y2="${yc}" class="ln"/><line x1="${X(c.x1)}" y1="${yc-5}" x2="${X(c.x1)}" y2="${yc+5}" class="ln"/><line x1="${X(c.x2)}" y1="${yc-5}" x2="${X(c.x2)}" y2="${yc+5}" class="ln"/><text x="${(X(c.x1)+X(c.x2))/2}" y="${yc+15}" class="tx s">${c.lab}</text>`; });
    if (p.corte !== undefined){ const xx = X(p.corte); o += `<line x1="${xx}" y1="${top-14}" x2="${xx}" y2="${yb+12}" class="na"/><text x="${xx}" y="${yb+28}" class="tx s">sección</text>`; }
    const H = yc + 24;
    return `<svg viewBox="0 0 330 ${H}" class="fg" role="img" aria-label="Esquema de la viga con sus cargas">${p.titulo?`<text x="4" y="12" class="tx s tl">${p.titulo}</text>`:''}${o}</svg>`;
  },
  // Diagrama genérico: puntos [[x(m), valor]] en Lt; etiqueta
  diag(p){
    const X0 = 40, W = 250, k = W/p.Lt, X = x => X0 + x*k, vmax = Math.max(...p.pts.map(q => Math.abs(q[1])), 1e-9), sc = 45/vmax, y0 = 70, Y = v => y0 - v*sc*(p.inv?-1:1);
    const d = 'M' + X(p.pts[0][0]) + ' ' + y0 + ' ' + p.pts.map(q => `L${X(q[0])} ${Y(q[1])}`).join(' ') + ` L${X(p.pts[p.pts.length-1][0])} ${y0} Z`;
    const lab = (p.labs||[]).map(l => `<text x="${X(l[0])}" y="${Y(l[1]) + (l[1]*(p.inv?-1:1) >= 0 ? -6 : 14)}" class="tx s">${l[2]}</text>`).join('');
    return `<svg viewBox="0 0 330 140" class="fg" role="img" aria-label="${p.titulo}"><text x="4" y="14" class="tx s tl">${p.titulo}</text><path d="${d}" class="mom"/><line x1="${X0}" y1="${y0}" x2="${X0+W}" y2="${y0}" class="bl"/>${lab}</svg>`;
  },
  // Sección rectangular con capas de acero (y desde arriba en cm) y opción de comprimida abajo
  seccion(p){
    const k = 150/Math.max(p.b,p.h), w = p.b*k, h = p.h*k, x0 = 140-w/2, y0 = 20, e = 4*k;
    let bars = '';
    for (const l of (p.capas||[])){ const nB = l.n, rr = Math.max(3, l.db/20*k), y = y0 + l.y*k;
      for (let i=0;i<nB;i++){ const x = x0+e+rr+(w-2*e-2*rr)*(nB===1?0.5:i/(nB-1)); bars += `<circle cx="${x}" cy="${y}" r="${rr}" class="${l.cls||'vr'}"/>`; } }
    const lat = p.lado ? `<path d="M${x0-44} ${y0+h/2} h30" class="ld"/><path d="M${x0-14} ${y0+h/2-5} L${x0-5} ${y0+h/2} L${x0-14} ${y0+h/2+5}Z" class="ah"/><text x="${x0-30}" y="${y0+h/2-10}" class="tx s">${p.lado}</text>` : '';
    return `<svg viewBox="0 0 280 ${h+74}" class="fg sm" role="img" aria-label="Sección transversal">
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="hc"/><rect x="${x0+e}" y="${y0+e}" width="${w-2*e}" height="${h-2*e}" rx="${5*k}" class="es"/>${bars}${lat}
      <text x="140" y="${y0+h+18}" class="tx s">${p.bTxt||p.b+' cm'}</text><text x="${x0+w+14}" y="${y0+h/2}" class="tx s" transform="rotate(90 ${x0+w+14} ${y0+h/2})">${p.hTxt||p.h+' cm'}</text>
      <text x="140" y="${y0+h+36}" class="tx s">${p.nota||''}</text><text x="140" y="${y0+h+52}" class="tx s">${p.nota2||''}</text></svg>`;
  },
  // Deformaciones y fuerzas para una sección resuelta (capas)
  esfuerzos(p){
    const k = 140/p.h, y0 = 30, inv = !!p.inv, Y = v => inv ? y0+140-v*k : y0+v*k;
    const yc = Y(p.c), ytop = Y(0), ya = Y(p.a);
    let st = '', fz = '';
    const ex = Math.max(...p.capas.map(l => Math.abs(l.e)), ECU), sk = 40/ex;
    st += `<path d="M150 ${ytop} L${150+ECU*sk} ${ytop} L150 ${yc} Z" class="st"/>`;
    const yb = Y(p.h), eb = ECU*(p.c - p.h)/p.c; st += `<path d="M150 ${yc} L${150+eb*sk} ${yb} L150 ${yb} Z" class="st"/>`;
    for (const l of p.capas){ const y = Y(l.y);
      st += `<circle cx="40" cy="${y}" r="4" class="vr"/><text x="${150 + (l.e>=0? -6 : 6)}" y="${y+4}" class="tx s ${l.e>=0?'tr':'tl'}">${n(l.e,5)}</text>`;
      if (l.F < 0) fz += `<path d="M262 ${y} h30" class="ld"/><path d="M290 ${y-5} L298 ${y} L290 ${y+5}Z" class="ah"/><text x="302" y="${y+4}" class="tx s tl">${n(-l.F/1000,1)} T</text>`;
      else fz += `<path d="M298 ${y} h-30" class="ld"/><path d="M270 ${y-5} L262 ${y} L270 ${y+5}Z" class="ah"/><text x="302" y="${y+4}" class="tx s tl">${n(l.F/1000,1)} T</text>`; }
    return `<svg viewBox="0 0 400 ${y0+190}" class="fg" role="img" aria-label="Diagrama de deformaciones y fuerzas">
      <text x="40" y="12" class="tx s">Sección</text><text x="160" y="12" class="tx s">Deformaciones</text><text x="300" y="12" class="tx s">Fuerzas</text>
      <rect x="20" y="${y0}" width="40" height="140" class="hc"/>
      <line x1="10" y1="${yc}" x2="390" y2="${yc}" class="na"/><text x="64" y="${yc-4}" class="tx s tl">eje neutro</text>
      <line x1="150" y1="${y0}" x2="150" y2="${y0+140}" class="bl"/>${st}
      <text x="${150+ECU*sk}" y="${inv?ytop+14:ytop-4}" class="tx s">0,003</text>
      <rect x="240" y="${Math.min(ytop,ya)}" width="20" height="${Math.abs(ya-ytop)}" class="blk"/><text x="250" y="${inv?y0+156:y0-4}" class="tx s">Cc ${n(p.Cc/1000,1)} T</text>${fz}
      <text x="200" y="${y0+176}" class="tx s">c = ${n(p.c)} cm · a = ${n(p.a)} cm${inv?' · comprimida abajo':''}</text></svg>`;
  },
  columna(p){ // p: {forma:'circ'|'rect', D | b,h, nb, db, rec, espiral:true}
    let o = '';
    if (p.forma === 'circ'){ const R = 70, cx = 140, cy = 90, k = R/(p.D/2), rc = R - p.rec*k;
      o += `<circle cx="${cx}" cy="${cy}" r="${R}" class="hc"/><circle cx="${cx}" cy="${cy}" r="${rc}" class="es" ${p.espiral?'':'stroke-dasharray="6 4"'}/>`;
      const rb = rc - Math.max(3, p.db/20*k) - 2; for (let i=0;i<p.nb;i++){ const t = 2*Math.PI*i/p.nb; o += `<circle cx="${cx+rb*Math.cos(t)}" cy="${cy+rb*Math.sin(t)}" r="${Math.max(3,p.db/20*k)}" class="vr"/>`; }
      o += `<text x="140" y="178" class="tx s">D = ${p.D} cm · ${p.nb}φ${p.db}${p.tr?` · ${p.tr}`:''}</text>`;
      return `<svg viewBox="0 0 280 186" class="fg sm" role="img" aria-label="Columna circular">${o}</svg>`; }
    const k = 140/Math.max(p.b,p.h), w = p.b*k, h = p.h*k, x0 = 140-w/2, y0 = 14, e = p.rec*k;
    o += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="hc"/><rect x="${x0+e}" y="${y0+e}" width="${w-2*e}" height="${h-2*e}" class="es"/>`;
    const per = p.nb, side = Math.max(2, Math.round(per/4)+1); const pts = [];
    for (let i=0;i<side;i++){ const t = i/(side-1); pts.push([t,0],[t,1]); } for (let i=1;i<side-1;i++){ const t = i/(side-1); pts.push([0,t],[1,t]); }
    pts.slice(0, per).forEach(([u,v]) => { o += `<circle cx="${x0+e+4+(w-2*e-8)*u}" cy="${y0+e+4+(h-2*e-8)*v}" r="${Math.max(3,p.db/20*k)}" class="vr"/>`; });
    o += `<text x="140" y="${y0+h+18}" class="tx s">${p.b} × ${p.h} cm · ${p.nb}φ${p.db}${p.tr?` · ${p.tr}`:''}</text>`;
    return `<svg viewBox="0 0 280 ${h+40}" class="fg sm" role="img" aria-label="Columna rectangular">${o}</svg>`;
  },
  curva(p){ // p: {M (modelo), e (punto), f}
    const M = p.M, emax = Math.max(M.e0*1.6, p.e*1.1), fmax = M.fmax*1.1, X = e => 40 + e/emax*260, Y = f => 150 - f/fmax*120;
    let d = ''; for (let i=0;i<=60;i++){ const e = emax*i/60; d += (i?'L':'M') + X(e) + ' ' + Y(Math.max(0, M.f(e))); }
    return `<svg viewBox="0 0 330 180" class="fg" role="img" aria-label="Curva esfuerzo-deformación">
      <line x1="40" y1="150" x2="310" y2="150" class="bl"/><line x1="40" y1="20" x2="40" y2="150" class="bl"/>
      <text x="306" y="166" class="tx s tr">εc</text><text x="44" y="24" class="tx s tl">fc (kg/cm²)</text>
      <path d="${d}" class="ld" stroke-width="2"/><line x1="${X(p.e)}" y1="150" x2="${X(p.e)}" y2="${Y(p.f)}" class="na"/><line x1="40" y1="${Y(p.f)}" x2="${X(p.e)}" y2="${Y(p.f)}" class="na"/>
      <circle cx="${X(p.e)}" cy="${Y(p.f)}" r="5" class="vr"/><text x="${X(p.e)+8}" y="${Y(p.f)-8}" class="tx s tl">(${n(p.e,5)}; ${n(p.f,1)})</text>
      <text x="${X(M.e0)}" y="174" class="tx s">ε0 = ${n(M.e0,5)}</text><text x="170" y="12" class="tx s">${M.nom}</text></svg>`;
  }
};
const figHTML = f => f ? `<div class="fig">${f}</div>` : '';

// ---------- Generadores ----------
// Cada generador devuelve {tema, titulo, enunciado, fig, pasos:[{t, por, h, fig?, k?:{v,u,n}}], claves:[{n, v, u}], conclusion}
const G = {};

// Cap. 2: combinaciones de carga y momento/cortante últimos
G.comb = (o={}) => {
  const apoyo = o.apoyo || pick(['vol','sa']);
  const L = o.L || (apoyo==='vol' ? pick([2,2.5,3,3.5,4]) : pick([4,5,5.5,6,7]));
  const forma = o.forma || pick(['area','lineal']);
  const extra = o.extra || pick(['ninguna','techo','lateral']);
  const ancho = forma==='area' ? (o.ancho || pick([2,2.5,3,3.5,4])) : 1;
  const tipos = ['D','L'];
  if (extra==='techo') tipos.push(...(o.techo || pick([['Lr'],['R'],['S'],['Lr','R'],['S','R']])));
  if (extra==='lateral') tipos.push(...(o.lat || pick([['W'],['E'],['W','E']])));
  const rango = forma==='area' ? {D:[100,400],L:[100,500],Lr:[50,150],S:[50,200],R:[50,150],W:[30,120],E:[40,150]} : {D:[400,2000],L:[300,1500],Lr:[100,600],S:[100,600],R:[100,500],W:[100,800],E:[200,1000]};
  const val = {}; for (const t of tipos) val[t] = o.val?.[t] ?? (forma==='area' ? Math.round(r(...rango[t])/10)*10 : Math.round(r(...rango[t])/50)*50);
  const punt = o.puntual ?? (Math.random() < 0.35);
  const P = punt ? {tipo: o.Ptipo || pick(tipos.filter(t => t!=='D' || true)), v: o.Pv || Math.round(r(500,3000)/100)*100} : null;
  const u2 = forma==='area' ? 'kg/m²' : 'kg/m';
  const q = {}; for (const t of tipos) q[t] = val[t]*ancho;
  const M = {}, V = {};
  for (const t of tipos){ M[t] = apoyo==='vol' ? q[t]*L*L/2 : q[t]*L*L/8; V[t] = apoyo==='vol' ? q[t]*L : q[t]*L/2; }
  if (P){ M[P.tipo] += apoyo==='vol' ? P.v*L : P.v*L/4; V[P.tipo] += apoyo==='vol' ? P.v : P.v/2; }
  const cm = combos(M), cv = combos(V);
  const lat = extra==='lateral';
  const sit = lat ? `una viga horizontal en volado que sostiene una valla publicitaria; todas las cargas actúan perpendiculares a la valla (horizontales)` : (apoyo==='vol' ? 'una viga en volado (empotrada en un extremo)' : 'una viga simplemente apoyada');
  const apoyoL = apoyo==='vol' ? 'volado' : 'simplemente apoyada';
  const enun = `Se tiene ${lat && apoyo!=='vol' ? 'una viga horizontal simplemente apoyada que sostiene una valla; las cargas actúan horizontalmente' : sit} de ${n(L,2)} m de luz. ${forma==='area' ? `Las cargas son por metro cuadrado y la viga recibe un ancho tributario de ${n(ancho,2)} m${lat?' (altura de valla que le corresponde)':''}:` : 'Cargas distribuidas sobre la viga:'} ${tipos.map(t => `${NOMBRE[t]} = ${n(val[t],0)} ${u2}`).join('; ')}.${P ? ` Además actúa una carga puntual ${NOMBRE[P.tipo].toLowerCase()} de ${n(P.v,0)} kg ${apoyo==='vol'?'en el extremo libre':'en el centro de la luz'}.` : ''} Hallar el momento último y el cortante último de diseño con las combinaciones del ACI 318.`;
  const cargasFig = tipos.map((t,i) => ({t:'q', x1:0, x2:L, lab:`${t} = ${n(q[t],0)} kg/m`}));
  const Pfig = P ? [{t:'P', x: apoyo==='vol'?L:L/2, lab:`P${P.tipo} = ${n(P.v,0)} kg`}] : [];
  const fig = F.viga({Lt:L, apoyos: apoyo==='vol' ? [{x:0,t:'emp'}] : [{x:0,t:'pin'},{x:L,t:'rod'}], cargas:[...cargasFig,...Pfig], cotas:[{x1:0,x2:L,lab:`L = ${n(L,2)} m`}], titulo: lat?'Vista en planta (cargas horizontales)':''});
  const pasos = [];
  pasos.push({t:'Plantear: qué me piden y qué tengo', por:'Antes de calcular, se lee el sistema estructural, la dirección de las cargas y las unidades. Esto define la fórmula de momento y la forma de combinar.', h:`Viga ${apoyoL}${lat?', cargas horizontales (todas en el mismo sentido, se pueden combinar entre sí)':''}. Tipos de carga: ${tipos.join(', ')}${P?` y una puntual ${P.tipo}`:''}. Piden Mu y Vu máximos.`});
  if (forma==='area') pasos.push({t:'Pasar las cargas de kg/m² a kg/m', por:'La viga recibe la carga de una franja; se multiplica por el ancho tributario para tener carga por metro de viga.', h: tipos.map(t => `q${t} = ${n(val[t],0)} × ${n(ancho,2)} = <b>${n(q[t],0)} kg/m</b>`).join('<br>'), k:{v:q[tipos[0]], u:'kg/m', n:`q${tipos[0]}`}});
  const fM = apoyo==='vol' ? 'q L²/2' + (P?' + P L':'') : 'q L²/8' + (P?' + P L/4':''), fV = apoyo==='vol' ? 'q L' + (P?' + P':'') : 'q L/2' + (P?' + P/2':'');
  pasos.push({t:'Fuerzas internas de cada tipo de carga (sin mayorar)', por:`Se usa la alternativa de mayorar las fuerzas internas: así cada tipo de carga se calcula una sola vez aunque esté en posiciones distintas. Para una viga ${apoyoL}: M = ${fM}, V = ${fV}${apoyo==='vol'?', ambos máximos en el empotramiento':'; M máximo en el centro, V máximo en los apoyos'}.`,
    h: tipos.map(t => `M${t} = ${n(M[t],0)} kg-m · V${t} = ${n(V[t],0)} kg`).join('<br>'), fig, k:{v:M.D, u:'kg-m', n:'MD'}});
  pasos.push({t:'Aplicar las combinaciones del ACI 318', por:'Se prueban todas las combinaciones que tienen los tipos de carga presentes. Entre Lr, S y R se usa el que produzca más efecto; donde dice (1,0 L o 0,5 W) también se toma el mayor.', h: combosTabla(cm, cv)});
  pasos.push({t:'Elegir la combinación crítica', por:'La demanda de diseño es el mayor valor; momento y cortante pueden salir de combinaciones distintas.', h:`Mu = <b>${n(cm.max.v,0)} kg-m = ${n(cm.max.v/1000,2)} T-m</b> (${cm.max.f})<br>Vu = <b>${n(cv.max.v,0)} kg = ${n(cv.max.v/1000,2)} T</b> (${cv.max.f})`, k:{v:cm.max.v, u:'kg-m', n:'Mu'}});
  const pts = apoyo==='vol' ? Array.from({length:21}, (_,i) => { const x = L*i/20; return [x, -(cm.max.v*((L-x)/L)**2)]; }) : Array.from({length:21}, (_,i) => { const x = L*i/20; return [x, 4*cm.max.v*x*(L-x)/L/L]; });
  pasos.push({t:'Envolvente y dónde va el acero', por: apoyo==='vol' ? 'En el volado el momento es negativo en todo el largo: la cara traccionada es la superior (o la cara opuesta a la carga si es horizontal). Ahí va el acero principal.' : 'En la viga apoyada el momento es positivo: tracción abajo (o en la cara opuesta a la carga si es horizontal).',
    h: `Mu = ${n(cm.max.v/1000,2)} T-m en ${apoyo==='vol'?'el empotramiento':'el centro'}.`, fig: F.diag({Lt:L, pts: apoyo==='vol' ? pts : pts, titulo:'Momento último de la combinación crítica', labs:[[apoyo==='vol'?0.15*L:L/2, apoyo==='vol'?pts[0][1]:cm.max.v, `${n(cm.max.v/1000,2)} T-m`]]})});
  return {tema:'comb', titulo:`Combinaciones de carga · viga ${apoyoL}`, enunciado:enun, fig, pasos, claves:[{n:'Mu', v:cm.max.v, u:'kg-m'},{n:'Vu', v:cv.max.v, u:'kg'}], conclusion:`Mu = ${n(cm.max.v/1000,2)} T-m y Vu = ${n(cv.max.v/1000,2)} T. Gobierna ${cm.max.f} para el momento.`};
};

// Cap. 3: leyes constitutivas
G.const = (o={}) => {
  const m = o.modelo || pick(['ritter','hognestad','todeschini','thorenfeldt']);
  const fc = o.fc || pick([210,240,250,280,300,350,420]);
  const dato = o.dato || pick(['acortamiento','carga']);
  const Mo = modelo(m, fc), pasos = [];
  let enun, eps, fcv, claves, fig;
  const H = o.H || pick([3,4,5,5.5,6]);
  if (dato === 'acortamiento'){
    const lim = m==='hognestad' ? Mo.e0 : Mo.e0*1.25;
    eps = o.eps || round(r(0.45, 0.98)*lim, 5);
    const d = o.dmm ?? round(eps*H*1000, 1); eps = d/(H*1000);
    fcv = Mo.f(eps);
    const acero = o.acero ?? Math.random() < 0.5;
    enun = `Una columna de ${n(H,2)} m de altura, de hormigón f'c = ${fc} kg/cm², se acortó ${n(d,1)} mm por la carga axial. Considerando la ley constitutiva de ${Mo.nom}, hallar el esfuerzo en el hormigón${acero?' y el esfuerzo en el acero de refuerzo (fy = 4200 kg/cm²)':''}.`;
    pasos.push({t:'Plantear', por:'Si se conoce el acortamiento y la altura, la deformación unitaria es Δ/L. Con esa deformación se entra a la curva del investigador que pide el enunciado.', h:`Dato: Δ = ${n(d,1)} mm, L = ${n(H,2)} m → buscar εc y luego fc.`});
    pasos.push({t:'Deformación unitaria', por:'Las unidades de Δ y L deben ser iguales.', h:`εc = Δ / L = ${n(d,1)} / ${n(H*1000,0)} = <b>${n(eps,6)}</b>`, k:{v:eps, u:'', n:'εc', d:6}});
    pasos.push({t:'Módulo de elasticidad', por:'Se usa la fórmula del ACI para hormigón de peso normal (Cap. 3, pág. 42).', h:`Ec = 15 100 √f'c = 15 100 √${fc} = <b>${n(Mo.ec,0)} kg/cm²</b>`, k:{v:Mo.ec, u:'kg/cm²', n:'Ec', d:0}});
    pasos.push({t:`Parámetros de ${Mo.nom}`, por:'Cada investigador define su deformación del esfuerzo máximo de forma distinta. Equivocar este valor cambia todo el resultado.', h: Mo.par, k:{v:Mo.e0, u:'', n:'ε0', d:6}});
    pasos.push({t:'Esfuerzo en el hormigón', por:`Se reemplaza εc en la ecuación del modelo: ${Mo.form}.`, h:`εc / ε0 = ${n(eps/Mo.e0,4)} → fc = <b>${n(fcv,2)} kg/cm²</b>`, k:{v:fcv, u:'kg/cm²', n:'fc', d:2}, fig: F.curva({M:Mo, e:eps, f:fcv})});
    claves = [{n:'εc', v:eps, u:'', d:6},{n:'fc', v:fcv, u:'kg/cm²'}];
    if (acero){ const fs = Math.min(FY, Es*eps); pasos.push({t:'Esfuerzo en el acero', por:'Por compatibilidad, el acero se deforma igual que el hormigón que lo rodea. Si εs ≥ εy = 0,002 el acero fluye y fs = fy.', h:`fs = Es εs = 2 100 000 × ${n(eps,6)} = ${n(Es*eps,0)} kg/cm² ${Es*eps>=FY?'≥ fy → fluye, <b>fs = 4 200 kg/cm²</b>':'< fy → <b>fs = '+n(fs,0)+' kg/cm²</b>'}`, k:{v:fs, u:'kg/cm²', n:'fs', d:0}}); claves.push({n:'fs', v:fs, u:'kg/cm²'}); }
  } else {
    const forma = pick(['circ','rect']); const D = pick([25,30,35,40,50]), b = pick([25,30,40]), hh = pick([30,40,50]);
    const A = forma==='circ' ? Math.PI*D*D/4 : b*hh;
    fcv = o.fcv || round(r(0.35, 0.92)*Mo.fmax, 0); const P = round(fcv*A/1000, 0); fcv = P*1000/A;
    eps = invModelo(Mo, fcv);
    enun = `Una columna de hormigón simple ${forma==='circ'?`circular de ${D} cm de diámetro`:`de ${b} × ${hh} cm`}, con f'c = ${fc} kg/cm², está sometida a una carga axial de ${n(P,0)} T. Hallar la deformación unitaria del hormigón según la ley constitutiva de ${Mo.nom}${Math.random()<0.5?` y el acortamiento si la columna mide ${n(H,2)} m`:''}.`;
    pasos.push({t:'Plantear', por:'Ahora el dato es la carga: primero se saca el esfuerzo (P/A) y luego se despeja la deformación de la curva, en el tramo ascendente.', h:`P = ${n(P,0)} T = ${n(P*1000,0)} kg; A = ${n(A,2)} cm²`});
    pasos.push({t:'Esfuerzo en el hormigón', por:'Hormigón simple: toda la carga la toma el hormigón.', h:`fc = P / A = ${n(P*1000,0)} / ${n(A,2)} = <b>${n(fcv,2)} kg/cm²</b> (≤ ${n(Mo.fmax,1)}, la columna resiste)`, k:{v:fcv, u:'kg/cm²', n:'fc', d:2}});
    pasos.push({t:'Módulo de elasticidad y parámetros', por:'Se calculan Ec y la deformación del esfuerzo máximo del modelo.', h:`Ec = 15 100 √${fc} = ${n(Mo.ec,0)} kg/cm²<br>${Mo.par}`, k:{v:Mo.e0, u:'', n:'ε0', d:6}});
    const sol = m==='ritter' ? `fc/f'c = 2x − x² con x = εc/ε'c → x = 1 − √(1 − fc/f'c) = ${n(eps/Mo.e0,4)}` : m==='hognestad' ? `fc/f''c = 2x − x² con x = εc/ε0 → x = 1 − √(1 − fc/f''c) = ${n(eps/Mo.e0,4)}` : `se despeja x = εc/ε0 de ${Mo.form} (tramo ascendente, x ≤ 1) → x = ${n(eps/Mo.e0,4)}`;
    pasos.push({t:'Despejar la deformación', por:'En Ritter y Hognestad la ecuación es cuadrática: se toma la raíz del tramo ascendente (x ≤ 1). En los otros modelos se despeja por tanteo.', h:`${sol}<br>εc = ${n(eps/Mo.e0,4)} × ${n(Mo.e0,6)} = <b>${n(eps,6)}</b><br>Acortamiento en ${n(H,2)} m: Δ = εc L = ${n(eps*H*1000,2)} mm`, k:{v:eps, u:'', n:'εc', d:6}, fig: F.curva({M:Mo, e:eps, f:fcv})});
    claves = [{n:'fc', v:fcv, u:'kg/cm²'},{n:'εc', v:eps, u:'', d:6}];
  }
  return {tema:'const', titulo:`Leyes constitutivas · ${Mo.nom}`, enunciado:enun, fig:'', pasos, claves, conclusion:`εc = ${n(eps,6)} y fc = ${n(fcv,2)} kg/cm² según ${Mo.nom}.`};
};

// Cap. 4: carga axial
function axialCalc(p){ // p: {forma, D|b,h, nb, db, fc, rec, esp:{db, s} | null}
  const Ag = p.forma==='circ' ? Math.PI*p.D**2/4 : p.b*p.h, As = p.nb*BAR[p.db];
  const Po1 = 0.85*p.fc*(Ag-As) + FY*As;
  let sp = null;
  if (p.forma==='circ' && p.esp){ const dc = p.D - 2*p.rec, Ach = Math.PI*dc*dc/4, Asp = BAR[p.esp.db];
    const rs = 4*Asp/(p.esp.s*dc), rsmin = 0.45*(Ag/Ach - 1)*p.fc/FY, libre = p.esp.s - p.esp.db/10;
    const okS = libre >= 2.5 - 1e-9 && libre <= 7.5 + 1e-9 && p.esp.db >= 10, ok = okS && rs >= rsmin;
    const Po2 = 0.85*p.fc*(Ach-As) + FY*As + 2*rs*FY*(Ach-As);
    sp = {dc, Ach, Asp, rs, rsmin, libre, okS, ok, Po2}; }
  const espiral = sp && sp.ok, phi = espiral ? 0.75 : 0.65, fac = espiral ? 0.85 : 0.80, phiPn = fac*phi*Po1;
  return {Ag, As, rho: As/Ag, Po1, sp, espiral, phi, fac, phiPn};
}
G.axial = (o={}) => {
  const modo = o.modo || pick(['resistencia','segundo','diseno']);
  const fc = o.fc || pick([210,240,280,300,350,420]);
  const pasos = []; let enun, claves, fig, conc;
  if (modo === 'diseno'){
    const forma = o.forma || pick(['circ','rect']), Pu = o.Pu || pick([300,400,500,600,800]), rho = o.rho || pick([0.01,0.015,0.02,0.025]);
    const espiral = forma==='circ';
    const phi = espiral?0.75:0.65, fac = espiral?0.85:0.80;
    const Agr = Pu*1000/(fac*phi*(0.85*fc*(1-rho)+FY*rho));
    let D, b, Ag; if (forma==='circ'){ D = ceil5(Math.sqrt(4*Agr/Math.PI)); Ag = Math.PI*D*D/4; } else { b = ceil5(Math.sqrt(Agr)); Ag = b*b; }
    const Asr = rho*Ag; let db = 0, nb = 0; for (const d of [16,18,20,22,25,28,32]){ const k = Math.max(espiral?6:4, Math.ceil(Asr/BAR[d] - 1e-9)); if (k <= 24 || d === 32) { db = d; nb = forma==='rect' ? Math.ceil(k/4)*4 : k; break; } }
    const res = axialCalc({forma, D, b, h:b, nb, db, fc, rec:4, esp: espiral ? {db:10, s:5} : null});
    enun = `Diseñar una columna ${forma==='circ'?'circular con refuerzo en espiral':'cuadrada con estribos'} que resista una carga axial última Pu = ${Pu} T. Usar f'c = ${fc} kg/cm², fy = 4 200 kg/cm² y una cuantía de acero longitudinal cercana a ${n(rho*100,1)} %.`;
    pasos.push({t:'Plantear', por:'Es diseño: falta la sección. Se iguala la resistencia de diseño máxima del ACI a la demanda y se despeja Ag, expresando As = ρ Ag.', h:`φPn,max = ${n(fac,2)} × ${n(phi,2)} [0,85 f'c (Ag − As) + fy As] ≥ Pu, con As = ${n(rho,3)} Ag${espiral?' (espiral: φ = 0,75 y 0,85)':' (estribos: φ = 0,65 y 0,80)'}`});
    pasos.push({t:'Despejar el área bruta', por:'Todo queda en función de Ag; se despeja y se redondea la dimensión hacia arriba a múltiplo de 5 cm.', h:`${n(Pu*1000,0)} = ${n(fac*phi,4)} × [0,85 × ${fc} (1 − ${n(rho,3)}) + 4200 × ${n(rho,3)}] Ag = ${n(fac*phi*(0.85*fc*(1-rho)+FY*rho),2)} Ag<br>Ag = <b>${n(Agr,0)} cm²</b> → ${forma==='circ'?`D = √(4 Ag/π) = ${n(Math.sqrt(4*Agr/Math.PI),1)} cm → <b>D = ${D} cm</b>`:`b = √Ag = ${n(Math.sqrt(Agr),1)} cm → <b>${b} × ${b} cm</b>`} (Ag = ${n(Ag,0)} cm²)`, k:{v:Agr, u:'cm²', n:'Ag requerida', d:0}});
    pasos.push({t:'Acero longitudinal', por:`Con la sección adoptada se calcula As = ρ Ag y se eligen varillas. Mínimo ${espiral?'6 varillas dentro de espirales':'4 varillas en estribos rectangulares'} y cuantía entre 1 % y 8 % (Cap. 4, pág. 54).`, h:`As = ${n(rho,3)} × ${n(Ag,0)} = ${n(Asr,2)} cm² → <b>${nb}φ${db} = ${n(res.As,2)} cm²</b> (ρ = ${n(res.rho*100,2)} %)`});
    pasos.push({t:'Comprobar la resistencia', por:'Con la sección y el acero reales se recalcula φPn,max.', h:`Po = 0,85 × ${fc} (${n(res.Ag,0)} − ${n(res.As,2)}) + 4200 × ${n(res.As,2)} = ${n(res.Po1/1000,2)} T<br>φPn,max = ${n(fac,2)} × ${n(phi,2)} × ${n(res.Po1/1000,2)} = <b>${n(res.phiPn/1000,2)} T ${res.phiPn >= Pu*1000 ? '≥' : '<'} ${Pu} T, ${res.phiPn >= Pu*1000 ? 'cumple' : 'no cumple'}</b>`, k:{v:res.phiPn/1000, u:'T', n:'φPn,max'}});
    if (espiral){ const sp = res.sp; pasos.push({t:'Espiral', por:'Para que valga φ = 0,75 la espiral debe cumplir la cuantía volumétrica mínima y la separación libre entre 25 y 75 mm (Cap. 4, págs. 55-56).', h:`dc = ${D} − 2 × 4 = ${sp.dc} cm; ρs,min = 0,45 (Ag/Ach − 1) f'c/fy = ${n(sp.rsmin,5)}<br>Con φ10 a 5 cm: ρs = 4 × 0,79 / (5 × ${sp.dc}) = ${n(sp.rs,5)} ${sp.rs>=sp.rsmin?'≥':'<'} ρs,min; separación libre = ${n(sp.libre*10,0)} mm ${sp.okS?'(entre 25 y 75 mm)':''} → ${sp.ok?'<b>es espiral</b>':'<b>no cumple, reducir s</b>'}`}); }
    fig = F.columna(forma==='circ' ? {forma, D, nb, db, rec:4, espiral:true, tr:'espiral φ10'} : {forma, b, h:b, nb, db, rec:4, tr:'estribos φ10'});
    pasos[pasos.length-1].fig = fig;
    claves = [{n:'φPn,max', v:res.phiPn/1000, u:'T'}]; conc = `Columna ${forma==='circ'?`circular D = ${D} cm`:`${b} × ${b} cm`} con ${nb}φ${db}; φPn,max = ${n(res.phiPn/1000,2)} T.`;
    return {tema:'axial', titulo:'Carga axial · diseño de columna', enunciado:enun, fig:'', pasos, claves, conclusion:conc};
  }
  // resistencia o segundo máximo: columna circular
  const D = o.D || pick([40,45,50,55,60,70]), rec = o.rec || pick([4,5]), db = o.db || pick([16,18,20,22,25]);
  const nb = o.nb || pick([6,8,10,12,14,16]);
  if (modo === 'segundo'){
    const dc = D - 2*rec, Ag = Math.PI*D*D/4, Ach = Math.PI*dc*dc/4, As = nb*BAR[db];
    const rs2 = 0.85*fc*(Ag-Ach)/(2*FY*(Ach-As)), rsmin = 0.45*(Ag/Ach-1)*fc/FY, rs = Math.max(rs2, rsmin);
    let esp = null; for (const d of [10,12,14,16]){ const s = Math.floor(4*BAR[d]/(rs*dc)*2)/2; if (s - d/10 >= 2.5) { esp = {db:d, s: Math.min(s, 7.5 + d/10)}; break; } }
    const res = axialCalc({forma:'circ', D, nb, db, fc, rec, esp});
    enun = `Una columna circular de ${D} cm de diámetro tiene ${nb}φ${db} longitudinales, recubrimiento de ${rec} cm hasta la espiral y f'c = ${fc} kg/cm². Diseñar el refuerzo en espiral para que la columna tenga un segundo máximo de carga axial y hallar las dos cargas axiales máximas.`;
    pasos.push({t:'Plantear', por:'Para que exista segundo máximo, la resistencia del núcleo confinado debe ser al menos igual a la del primer máximo (cuando todavía existe el recubrimiento). Esa condición da la cuantía de espiral necesaria (Cap. 4, págs. 52-53).', h:`Primer máximo: Po1 = 0,85 f'c (Ag − As) + fy As<br>Segundo máximo: Po2 = 0,85 f'c (Ach − As) + fy As + 2 ρs fy (Ach − As)`});
    pasos.push({t:'Áreas', por:'El núcleo se mide hasta el borde exterior de la espiral: dc = D − 2 recubrimientos.', h:`Ag = π × ${D}²/4 = ${n(Ag,2)} cm²; dc = ${dc} cm; Ach = ${n(Ach,2)} cm²; As = ${areaTxt(nb,db)}`, k:{v:Ach, u:'cm²', n:'Ach'}});
    pasos.push({t:'Cuantía de espiral para el segundo máximo', por:'Igualando Po2 ≥ Po1, el término fy As se cancela y queda la cuantía necesaria. Luego se compara con el mínimo del ACI y se toma el mayor.', h:`ρs ≥ 0,85 f'c (Ag − Ach) / [2 fy (Ach − As)] = 0,85 × ${fc} × ${n(Ag-Ach,2)} / (2 × 4200 × ${n(Ach-As,2)}) = ${n(rs2,5)}<br>ρs,min = 0,45 (Ag/Ach − 1) f'c/fy = ${n(rsmin,5)}<br>Uso <b>ρs = ${n(rs,5)}</b>`, k:{v:rs, u:'', n:'ρs', d:5}});
    pasos.push({t:'Diámetro y paso de la espiral', por:'Con ρs = 4 Asp / (s dc) se despeja s y se redondea hacia abajo a 0,5 cm. La separación libre debe quedar entre 25 y 75 mm; si no, se sube el diámetro.', h: esp ? `φ${esp.db}: s ≤ 4 × ${n(BAR[esp.db])} / (${n(rs,5)} × ${dc}) = ${n(4*BAR[esp.db]/(rs*dc),2)} cm → <b>s = ${n(esp.s,1)} cm</b>; libre = ${n((esp.s-esp.db/10)*10,0)} mm, cumple` : 'Ningún diámetro común da separación libre ≥ 25 mm: hay que cambiar la sección.', k: esp ? {v:esp.s, u:'cm', n:'s', d:1} : undefined});
    if (esp){ pasos.push({t:'Las dos cargas máximas', por:'Se calcula ρs real con la espiral adoptada y se evalúan ambas fórmulas.', h:`ρs real = 4 × ${n(BAR[esp.db])} / (${n(esp.s,1)} × ${dc}) = ${n(res.sp.rs,5)}<br>Po1 = 0,85 × ${fc} (${n(Ag,2)} − ${n(As,2)}) + 4200 × ${n(As,2)} = <b>${n(res.Po1/1000,2)} T</b><br>Po2 = 0,85 × ${fc} (${n(Ach,2)} − ${n(As,2)}) + 4200 × ${n(As,2)} + 2 × ${n(res.sp.rs,5)} × 4200 × (${n(Ach-As,2)}) = <b>${n(res.sp.Po2/1000,2)} T</b><br>Po2 ≥ Po1: existe segundo máximo.`, k:{v:res.sp.Po2/1000, u:'T', n:'Po2'}, fig: F.columna({forma:'circ', D, nb, db, rec, espiral:true, tr:`espiral φ${esp.db} c/${n(esp.s,1)} cm`})}); }
    claves = esp ? [{n:'s', v:esp.s, u:'cm', d:1},{n:'Po1', v:res.Po1/1000, u:'T'},{n:'Po2', v:res.sp.Po2/1000, u:'T'}] : [];
    return {tema:'axial', titulo:'Carga axial · segundo máximo', enunciado:enun, fig:'', pasos, claves, conclusion: esp ? `Espiral φ${esp.db} c/${n(esp.s,1)} cm. Po1 = ${n(res.Po1/1000,2)} T y Po2 = ${n(res.sp.Po2/1000,2)} T.` : 'Cambiar la sección.'};
  }
  const esp = o.esp || pick([{db:10,s:5},{db:10,s:7},{db:10,s:15},{db:12,s:6},{db:8,s:5}]);
  const res = axialCalc({forma:'circ', D, nb, db, fc, rec, esp});
  const sp = res.sp;
  enun = `Hallar la resistencia de diseño a carga axial de una columna circular de ${D} cm de diámetro, con ${nb}φ${db} longitudinales y refuerzo transversal helicoidal φ${esp.db} cada ${esp.s} cm, recubrimiento de ${rec} cm hasta el refuerzo transversal, f'c = ${fc} kg/cm² y fy = 4 200 kg/cm².`;
  pasos.push({t:'Plantear', por:'Antes de usar φ = 0,75 hay que verificar que el refuerzo transversal realmente cumpla como espiral. Si no cumple, la columna se trata como de estribos (φ = 0,65 y 0,80).', h:'Revisar espiral → Po → φPn,max'});
  pasos.push({t:'Revisar si es espiral', por:'Diámetro mínimo 10 mm, separación libre entre 25 y 75 mm y cuantía volumétrica mayor o igual a la mínima (Cap. 4, págs. 55-56).', h:`Separación libre = ${esp.s} − ${n(esp.db/10,1)} = ${n(sp.libre,1)} cm ${sp.okS?'(cumple)':'(no cumple)'}; φ${esp.db} ${esp.db>=10?'≥ 10 mm':'< 10 mm, no cumple'}<br>dc = ${D} − 2 × ${rec} = ${sp.dc} cm; Ach = ${n(sp.Ach,2)} cm²<br>ρs = 4 Asp/(s dc) = 4 × ${n(BAR[esp.db])}/(${esp.s} × ${sp.dc}) = ${n(sp.rs,5)}; ρs,min = 0,45 (${n(res.Ag,2)}/${n(sp.Ach,2)} − 1)(${fc}/4200) = ${n(sp.rsmin,5)}<br>→ <b>${sp.ok?'Es espiral: φ = 0,75 y factor 0,85':'No es espiral: se diseña como estribos, φ = 0,65 y factor 0,80'}</b>`, k:{v:sp.rs, u:'', n:'ρs', d:5}});
  pasos.push({t:'Resistencia nominal', por:'Se descuenta el área ocupada por el acero longitudinal (ACI 22.4.2.2).', h:`Ag = ${n(res.Ag,2)} cm²; As = ${areaTxt(nb,db)}; ρ = ${n(res.rho*100,2)} % ${res.rho>=0.01&&res.rho<=0.08?'(entre 1 y 8 %)':'(fuera de 1-8 %, revisar)'}<br>Po = 0,85 × ${fc} (${n(res.Ag,2)} − ${n(res.As,2)}) + 4200 × ${n(res.As,2)} = <b>${n(res.Po1/1000,2)} T</b>`, k:{v:res.Po1/1000, u:'T', n:'Po'}});
  pasos.push({t:'Resistencia de diseño', por:'Se aplica φ y el castigo por excentricidad mínima.', h:`φPn,max = ${n(res.fac,2)} × ${n(res.phi,2)} × ${n(res.Po1/1000,2)} = <b>${n(res.phiPn/1000,2)} T</b>`, k:{v:res.phiPn/1000, u:'T', n:'φPn,max'}, fig: F.columna({forma:'circ', D, nb, db, rec, espiral:sp.ok, tr:`φ${esp.db} c/${esp.s} cm`})});
  return {tema:'axial', titulo:'Carga axial · resistencia de columna', enunciado:enun, fig:'', pasos, claves:[{n:'ρs', v:sp.rs, u:'', d:5},{n:'φPn,max', v:res.phiPn/1000, u:'T'}], conclusion:`${sp.ok?'Espiral válida':'No es espiral'}; φPn,max = ${n(res.phiPn/1000,2)} T.`};
};

// Cap. 5 (parte 1): flexión por tanteo
function tanteoPasos(b, h, fc, capas, opts={}){
  const pasos = [], B = b1(fc);
  const sol = resolverC(b, h, fc, capas);
  const fmtC = (s) => `${s.L.map((l,i) => `Capa ${i+1} (y = ${n(l.y,1)} cm): ε = 0,003 (${n(s.c,2)} − ${n(l.y,1)}) / ${n(s.c,2)} = ${n(l.e,5)} → ${Math.abs(l.e) >= ey() ? 'fluye, f = ' + (l.e>0?'':'−') + '4 200' : 'no fluye, f = ' + n(l.f,0)} kg/cm² → F = ${n(l.F,0)} kg`).join('<br>')}`;
  pasos.push({t:'β1 y peraltes', por:'β1 depende de f\'c (Cap. 5, pág. 62). Las distancias de cada capa se miden desde la fibra más comprimida.', h:`β1 = 0,85 − 0,05 (${fc} − 280)/70 = ${n(0.85 - 0.05*(fc-280)/70, 4)} → <b>β1 = ${n(B,3)}</b>${B===0.85||B===0.65?' (límite)':''}<br>${capas.map((l,i) => `Capa ${i+1}: y = ${n(l.y,1)} cm, As = ${n(l.A,2)} cm²`).join('<br>')}`, k:{v:B, u:'', n:'β1', d:3}});
  const dt = Math.max(...capas.map(l => l.y));
  let c = round(opts.c1 || dt/3, 2);
  const N = 3;
  for (let i=1;i<=N;i++){
    const s = seccionCapas(b, h, fc, capas, c);
    const Ct = s.Cc + s.L.filter(l => l.F > 0).reduce((t,l) => t + l.F, 0), Tt = -s.L.filter(l => l.F < 0).reduce((t,l) => t + l.F, 0);
    const next = i < N ? (i === N-1 ? round(sol.c, 2) : round(c*Tt/Ct, 1)) : null;
    pasos.push({t:`Intento ${i}: c = ${n(c,2)} cm`, por: i===1 ? 'Se supone el eje neutro (recomendación del profe: c ≈ d/3). Con c salen las deformaciones de cada capa por triángulos semejantes, sus esfuerzos y las fuerzas.' : (i===N ? 'Se corrige otra vez con lo que dejó el intento anterior hasta que C ≈ T; con este c se calcula el momento.' : 'Se corrige c en proporción: c nuevo ≈ c × T/C. Si sobra compresión, c baja; si falta, sube.'),
      h:`a = β1 c = ${n(s.a,2)} cm; Cc = 0,85 × ${fc} × ${n(s.a,2)} × ${b} = ${n(s.Cc,0)} kg<br>${fmtC(s)}<br>Compresión = ${n(Ct,0)} kg; tensión = ${n(Tt,0)} kg → ${Math.abs(Ct-Tt)/Tt < 0.01 ? '<b>C ≈ T, equilibrio</b>' : (Ct > Tt ? 'C > T: reducir c' : 'C < T: aumentar c')}`, fig: i===N ? F.esfuerzos({h, c:s.c, a:s.a, capas:s.L, Cc:s.Cc, inv:opts.inv}) : undefined, k: i===1 ? {v:s.Cc, u:'kg', n:'Cc (intento 1)', d:0} : undefined});
    if (next !== null) c = next;
  }
  pasos.push({t:'Momento nominal', por:'Con el último c, se toman momentos de todas las fuerzas respecto a un mismo punto (aquí el centroide, h/2). Las fuerzas de compresión y tensión deben salir con su signo.', h:`Mn = Cc (h/2 − a/2) + Σ F (h/2 − y) = <b>${n(sol.Mn,0)} kg-cm = ${n(sol.Mn/1e5,2)} T-m</b>`, k:{v:sol.Mn/1e5, u:'T-m', n:'Mn'}});
  return {pasos, sol};
}
G.tanteo = (o={}) => {
  const fc = o.fc || pick([210,240,280,300,320,350]);
  const b = o.b || pick([25,30,35]), h = o.h || pick([40,45,50,60]);
  const dbT = o.dbT || pick([18,20,22,25,28]), nT = o.nT || pick([2,3,4]);
  const comp = o.comp ?? (Math.random() < 0.5), neg = o.neg ?? (Math.random() < 0.3);
  const dbC = o.dbC || pick([12,14,16,20]), nC = o.nC || 2;
  const recy = o.recy || 5;
  // en momento positivo: tracción abajo (y = h - rec), compresión arriba
  const capas = [{y: h - recy, A: nT*BAR[dbT]}]; if (comp) capas.unshift({y: recy, A: nC*BAR[dbC]});
  const enun = `Hallar la resistencia nominal a flexión ${neg?'<b>negativa</b> ':''}de la viga de ${b} × ${h} cm por el método de tanteo (3 intentos). ${neg ? `Arriba tiene ${nT}φ${dbT} y abajo ${comp?`${nC}φ${dbC}`:'solo acero de armado despreciable'}` : `Abajo tiene ${nT}φ${dbT}${comp?` y arriba ${nC}φ${dbC}`:''}`}, centros de varilla a ${recy} cm de los bordes. f'c = ${fc} kg/cm², fy = 4 200 kg/cm².`;
  const fig = F.seccion({b, h, capas: neg ? [{y:recy, n:nT, db:dbT}, ...(comp?[{y:h-recy, n:nC, db:dbC, cls:'vr2'}]:[])] : [{y:h-recy, n:nT, db:dbT}, ...(comp?[{y:recy, n:nC, db:dbC, cls:'vr2'}]:[])], nota: neg ? 'Momento negativo: tracción arriba' : 'Momento positivo: tracción abajo'});
  const plantear = {t:'Plantear', por: neg ? 'Momento negativo: la tracción está arriba y la compresión abajo. Se mide todo desde la fibra comprimida (la inferior), así que el acero superior queda a d = h − recubrimiento.' : 'Momento positivo: compresión arriba, tracción abajo.', h:`Fibra comprimida: ${neg?'inferior':'superior'}. Acero a tensión: ${nT}φ${dbT} = ${n(nT*BAR[dbT],2)} cm² a d = ${h-recy} cm${comp?`; acero a compresión: ${nC}φ${dbC} = ${n(nC*BAR[dbC],2)} cm² a d' = ${recy} cm`:''}.`, fig};
  const t = tanteoPasos(b, h, fc, capas, {inv:neg});
  return {tema:'tanteo', titulo:`Flexión por tanteo${neg?' · momento negativo':''}${comp?' · doblemente armada':''}`, enunciado:enun, fig:'', pasos:[plantear, ...t.pasos], claves:[{n:'c', v:t.sol.c, u:'cm'},{n:'Mn', v:t.sol.Mn/1e5, u:'T-m'}], conclusion:`c = ${n(t.sol.c,2)} cm y Mn = ${n(t.sol.Mn/1e5,2)} T-m.`};
};

// Cap. 5 (parte 1): ecuaciones directas
G.directas = (o={}) => {
  const fc = o.fc || pick([210,240,280,300,350]), b = o.b || pick([25,30,35]), h = o.h || pick([45,50,60,70]);
  const tipo = o.tipo || pick(['simple','doble']);
  const dbT = o.dbT || pick([20,22,25]), nT = o.nT || pick([3,4]), d = h - (o.rec || 5), dp = 5;
  const As = nT*BAR[dbT], B = b1(fc), pasos = [];
  let enun, Mn, claves, caso;
  if (tipo === 'simple'){
    const rho = As/(b*d), w = rho*FY/fc; Mn = b*d*d*fc*w*(1-0.59*w);
    const a = As*FY/(0.85*fc*b), c = a/B, et = ECU*(d-c)/c;
    enun = `Con ecuaciones directas, hallar Mn de una viga de ${b} × ${h} cm con ${nT}φ${dbT} a d = ${d} cm. f'c = ${fc} kg/cm², fy = 4 200 kg/cm². Comprobar que el acero fluye.`;
    pasos.push({t:'Cuantía y ω', por:'La ecuación directa vale para vigas simplemente armadas subreforzadas (el acero fluye). Primero se calcula ρ y ω.', h:`ρ = As/(b d) = ${n(As,2)}/(${b} × ${d}) = ${n(rho,5)}; ω = ρ fy/f'c = <b>${n(w,4)}</b>`, k:{v:w, u:'', n:'ω', d:4}});
    pasos.push({t:'Momento nominal', por:'Mn = b d² f\'c ω (1 − 0,59 ω) (Cap. 5, pág. 65).', h:`Mn = ${b} × ${d}² × ${fc} × ${n(w,4)} (1 − 0,59 × ${n(w,4)}) = <b>${n(Mn,0)} kg-cm = ${n(Mn/1e5,2)} T-m</b>`, k:{v:Mn/1e5, u:'T-m', n:'Mn'}});
    pasos.push({t:'Comprobar que fluye', por:'Si εs ≥ εy = 0,002 la hipótesis es correcta.', h:`a = ${n(As,2)} × 4200/(0,85 × ${fc} × ${b}) = ${n(a,2)} cm; c = a/β1 = ${n(c,2)} cm<br>εs = 0,003 (${d} − ${n(c,2)})/${n(c,2)} = ${n(et,4)} ${et>=0.002?'≥ 0,002, fluye':'< 0,002, no fluye: la ecuación no aplica'}`, k:{v:c, u:'cm', n:'c'}, fig: F.esfuerzos({h, c, a, capas:[{y:d, e:-et, F:-As*FY}], Cc:0.85*fc*a*b})});
    claves = [{n:'ω', v:w, u:'', d:4},{n:'Mn', v:Mn/1e5, u:'T-m'}];
  } else {
    const dbC = o.dbC || pick([14,16,18,20]), nC = o.nC || pick([2,3]), Asp = nC*BAR[dbC];
    const a1 = (As-Asp)*FY/(0.85*fc*b), c1 = a1/B, esp = ECU*(c1-dp)/c1;
    enun = `Hallar el momento nominal de una viga doblemente armada de ${b} × ${h} cm con ${nT}φ${dbT} a tensión (d = ${d} cm) y ${nC}φ${dbC} a compresión (d' = ${dp} cm). f'c = ${fc} kg/cm², fy = 4 200 kg/cm².`;
    pasos.push({t:'Suponer que el acero de compresión fluye (caso 1)', por:'Se arranca con el caso 1; con c se comprueba si la suposición es cierta.', h:`a = (As − A's) fy/(0,85 f'c b) = (${n(As,2)} − ${n(Asp,2)}) × 4200/(0,85 × ${fc} × ${b}) = ${n(a1,2)} cm; c = ${n(c1,2)} cm`, k:{v:a1, u:'cm', n:'a (caso 1)'}});
    pasos.push({t:'Revisar el acero de compresión', por:'ε\'s = 0,003 (c − d\')/c. Si es ≥ 0,002 fluye (caso 1); si no, caso 2 con la ecuación cuadrática del formulario.', h:`ε's = 0,003 (${n(c1,2)} − ${dp})/${n(c1,2)} = ${n(esp,5)} → <b>${esp>=0.002?'fluye, caso 1':'no fluye, caso 2'}</b>`});
    if (esp >= 0.002){ caso = 1; Mn = Asp*FY*(d-dp) + (As-Asp)*FY*(d-a1/2);
      pasos.push({t:'Momento nominal (caso 1)', por:'Mn = A\'s fy (d − d\') + (As − A\'s) fy (d − a/2).', h:`Mn = ${n(Asp,2)} × 4200 × (${d} − ${dp}) + ${n(As-Asp,2)} × 4200 × (${d} − ${n(a1/2,2)}) = <b>${n(Mn/1e5,2)} T-m</b>`, k:{v:Mn/1e5, u:'T-m', n:'Mn'}}); }
    else { caso = 2; const A2 = 0.85*fc*b, B2 = ECU*Es*Asp - As*FY, C2 = -ECU*Es*Asp*B*dp; const a = (-B2 + Math.sqrt(B2*B2 - 4*A2*C2))/(2*A2);
      const Cs = ECU*Es*(1 - B*dp/a)*Asp, Cc = 0.85*fc*b*a; Mn = Cc*(d - a/2) + Cs*(d - dp);
      pasos.push({t:'Resolver el caso 2', por:'(0,85 f\'c b) a² + (0,003 Es A\'s − As fy) a − 0,003 Es A\'s β1 d\' = 0; se toma la raíz positiva.', h:`${n(A2,0)} a² + (${n(B2,0)}) a − ${n(-C2,0)} = 0 → <b>a = ${n(a,2)} cm</b><br>Cs = 0,003 Es (1 − β1 d'/a) A's = ${n(Cs,0)} kg; Cc = 0,85 f'c b a = ${n(Cc,0)} kg`, k:{v:a, u:'cm', n:'a (caso 2)'}});
      pasos.push({t:'Momento nominal (caso 2)', por:'Mn = Cc (d − a/2) + Cs (d − d\').', h:`Mn = ${n(Cc,0)} (${d} − ${n(a/2,2)}) + ${n(Cs,0)} (${d} − ${dp}) = <b>${n(Mn/1e5,2)} T-m</b>`, k:{v:Mn/1e5, u:'T-m', n:'Mn'}}); }
    claves = [{n:'Mn', v:Mn/1e5, u:'T-m'}];
  }
  return {tema:'directas', titulo:`Ecuaciones directas · ${tipo==='simple'?'simplemente armada':'doblemente armada'}`, enunciado:enun, fig: F.seccion({b, h, capas:[{y:d, n:nT, db:dbT}, ...(tipo==='doble'?[{y:dp, n:o.nC||2, db:o.dbC||16, cls:'vr2'}]:[])]}), pasos, claves, conclusion:`Mn = ${n(Mn/1e5,2)} T-m${caso?` (caso ${caso})`:''}.`};
};

// Cap. 5 (parte 2): prediseño y As mínimo
function elegirVarillas(As, b, rec=4, est=1.0){
  const opts = [];
  for (const db of [12,14,16,18,20,22,25]) for (let k=2;k<=5;k++){ const A = k*BAR[db]; if (A < As) continue; const s = (b - 2*rec - 2*est - k*db/10)/(k-1); if (s >= Math.max(2.5, db/10)) opts.push({k, db, A, s}); }
  opts.sort((x,y) => x.A - y.A); return opts[0] || null;
}
G.prediseno = (o={}) => {
  const apoyo = o.apoyo || pick(['vol','sa']);
  const dir = o.dir || (Math.random() < 0.3 ? 'horizontal' : 'vertical');
  const L = o.L || (apoyo==='vol' ? pick([2,2.5,3,3.5]) : pick([4.5,5,5.5,6,6.5]));
  const fc = o.fc || pick([210,240,280,300,350]);
  const pasos = []; let enun, qu, Mu, b, hmin, h;
  const hcoef = apoyo==='vol' ? 8 : 16;
  if (dir === 'horizontal'){
    const Q = o.Q || pick([80,100,120,150]), alt = o.alt || pick([2,2.5,3]); qu = Q*alt; b = o.b || 25;
    Mu = apoyo==='vol' ? qu*L*L/2 : qu*L*L/8;
    enun = `Una viga ${apoyo==='vol'?'en volado':'simplemente apoyada'} de ${n(L,2)} m sostiene una valla de ${n(alt,2)} m de altura. La presión de viento última es Qu = ${Q} kg/m² (ya mayorada) y actúa horizontalmente. Prediseñar la viga (el lado perpendicular al viento mide ${b} cm) y comprobar su resistencia. f'c = ${fc} kg/cm², fy = 4 200 kg/cm², estribo φ10.`;
    pasos.push({t:'Plantear', por:'La carga es horizontal: la viga se flexiona en planta. La "altura" h que se diseña es la dimensión en la dirección del viento, y el acero va en las caras laterales. No se suma el peso propio (es vertical, otra dirección).', h:`${apoyo==='vol'?'Volado: acero en la cara opuesta al viento (tracción)':'Simplemente apoyada'}; qu = Qu × altura = ${Q} × ${n(alt,2)} = <b>${n(qu,0)} kg/m</b>`, k:{v:qu, u:'kg/m', n:'qu', d:0}});
  } else {
    const D = o.D || round(r(0.8,2.2),1), Lv = o.Lv || round(r(0.4,1.6),1); b = o.b || pick([25,30]);
    const q1 = 1.4*D, q2 = 1.2*D + 1.6*Lv; qu = Math.max(q1,q2);
    Mu = (apoyo==='vol' ? qu*L*L/2 : qu*L*L/8)*1000;
    enun = `Una viga ${apoyo==='vol'?'en volado':'simplemente apoyada'} de ${n(L,2)} m y ancho b = ${b} cm soporta D = ${n(D,2)} T/m (incluye peso propio) y L = ${n(Lv,2)} T/m. f'c = ${fc} kg/cm², fy = 4 200 kg/cm², estribo φ10, viga no expuesta. Prediseñar la altura y el acero, y comprobar la resistencia.`;
    pasos.push({t:'Mayorar las cargas', por:'Con solo D y L basta comparar 1,4D y 1,2D + 1,6L.', h:`1,4 D = ${n(q1,2)} T/m; 1,2 D + 1,6 L = ${n(q2,2)} T/m → <b>qu = ${n(qu,2)} T/m</b>`, k:{v:qu, u:'T/m', n:'qu'}});
    qu = qu*1000;
  }
  pasos.push({t:'Momento último', por: apoyo==='vol' ? 'Volado: Mu = qu L²/2 en el empotramiento, tracción arriba.' : 'Simplemente apoyada: Mu = qu L²/8 en el centro, tracción abajo.', h:`Mu = ${n(qu,0)} × ${n(L,2)}² / ${apoyo==='vol'?2:8} = <b>${n(Mu,0)} kg-m = ${n(Mu/1000,2)} T-m</b>`, k:{v:Mu/1000, u:'T-m', n:'Mu'}});
  hmin = L*100/hcoef;
  // buscar h desde ceil5(hmin) que funcione con una capa
  let sel = null; h = Math.max(30, ceil5(hmin));
  for (let tries=0; tries<12; tries++, h+=5){
    const d0 = h - 4 - 1.0 - 0.8, Aspre = Mu*100/(0.9*FY*0.9*d0), bars = elegirVarillas(Math.max(Aspre, Math.max(...asminParts(fc,b,d0))), b);
    if (!bars) continue; const d = h - 4 - 1.0 - bars.db/20, w = bars.A/(b*d)*FY/fc, Mn = b*d*d*fc*w*(1-0.59*w), a = bars.A*FY/(0.85*fc*b), c = a/b1(fc), et = ECU*(d-c)/c, phi = phiEt(et);
    if (phi*Mn >= Mu*100 && et >= 0.005){ sel = {d0, Aspre, bars, d, w, Mn, a, c, et, phi}; break; }
  }
  const s = sel, mins = asminParts(fc,b,s.d0), asmin = Math.max(...mins);
  pasos.push({t:'Altura mínima', por:`ACI 9.3.1.1 (Cap. 5 P02, pág. 74): ${apoyo==='vol'?'volado L/8':'simplemente apoyada L/16'}. Se redondea a múltiplo de 5 y, si hace falta margen, se sube.`, h:`h mín = ${n(L*100,0)}/${hcoef} = ${n(hmin,1)} cm → adopto <b>h = ${h} cm</b>${h > ceil5(hmin) ? ' (se sube para que resista o para que quepa el acero)' : ''}`, k:{v:hmin, u:'cm', n:'h mín', d:1}});
  pasos.push({t:'Peralte efectivo supuesto', por:'d = h − recubrimiento (4 cm, viga no expuesta) − estribo − mitad de varilla (se supone φ16).', h:`d = ${h} − 4 − 1,0 − 0,8 = <b>${n(s.d0,1)} cm</b>`, fig: F.seccion({b: dir==='horizontal'?h:b, h: dir==='horizontal'?b:h, bTxt: dir==='horizontal'?`h = ${h} cm (dirección del viento)`:undefined, capas:[], nota:`d supuesto = ${n(s.d0,1)} cm`, lado: dir==='horizontal'?'viento':undefined})});
  pasos.push({t:'Prediseño del acero', por:'As = Mu/(φ fy % d) con φ = 0,90 y % = 0,90 (formulario).', h:`As = ${n(Mu*100,0)} / (0,90 × 4200 × 0,90 × ${n(s.d0,1)}) = <b>${n(s.Aspre,2)} cm²</b>`, k:{v:s.Aspre, u:'cm²', n:'As prediseño'}});
  pasos.push({t:'Acero mínimo', por:'Se calculan las dos expresiones y manda la mayor (para f\'c ≥ 306 manda la raíz).', h:`0,80 √${fc} × ${b} × ${n(s.d0,1)}/4200 = ${n(mins[0],2)} cm²; 14 × ${b} × ${n(s.d0,1)}/4200 = ${n(mins[1],2)} cm² → <b>As mín = ${n(asmin,2)} cm²</b>${s.Aspre < asmin ? ' > As prediseño: manda el mínimo' : ''}`, k:{v:asmin, u:'cm²', n:'As mín'}});
  pasos.push({t:'Elegir varillas que quepan', por:'Separación libre ≥ 2,5 cm y ≥ db, en una sola capa: s = (b − 2 rec − 2 estribo − n db)/(n − 1).', h:`<b>${s.bars.k}φ${s.bars.db} = ${n(s.bars.A,2)} cm²</b>, s = ${n(s.bars.s,2)} cm. d real = ${h} − 4 − 1,0 − ${n(s.bars.db/20,2)} = ${n(s.d,2)} cm`});
  pasos.push({t:'Resistencia con ecuaciones directas', por:'ρ, ω y Mn = b d² f\'c ω (1 − 0,59 ω).', h:`ω = ${n(s.bars.A,2)}/(${b} × ${n(s.d,2)}) × 4200/${fc} = ${n(s.w,4)}; Mn = <b>${n(s.Mn/1e5,2)} T-m</b>`, k:{v:s.Mn/1e5, u:'T-m', n:'Mn'}});
  pasos.push({t:'Revisar que fluye y φ', por:'a = As fy/(0,85 f\'c b), c = a/β1, εt = 0,003 (d − c)/c; φ según εt.', h:`a = ${n(s.a,2)} cm; c = ${n(s.c,2)} cm; εt = ${n(s.et,4)} → φ = ${n(s.phi,2)}`, fig: F.esfuerzos({h: dir==='horizontal'?h:h, c:s.c, a:s.a, capas:[{y:s.d, e:-s.et, F:-s.bars.A*FY}], Cc:0.85*fc*s.a*b, inv: apoyo==='vol' && dir!=='horizontal'})});
  pasos.push({t:'Comparar con la demanda', por:'Diseño aceptado si φMn ≥ Mu.', h:`φMn = ${n(s.phi,2)} × ${n(s.Mn/1e5,2)} = <b>${n(s.phi*s.Mn/1e5,2)} T-m ≥ ${n(Mu/1000,2)} T-m, cumple</b>`, k:{v:s.phi*s.Mn/1e5, u:'T-m', n:'φMn'}});
  return {tema:'prediseno', titulo:`Prediseño · ${apoyo==='vol'?'volado':'simplemente apoyada'}${dir==='horizontal'?' con carga horizontal':''}`, enunciado:enun, fig:'', pasos, claves:[{n:'Mu', v:Mu/1000, u:'T-m'},{n:'As mín', v:asmin, u:'cm²'},{n:'φMn', v:s.phi*s.Mn/1e5, u:'T-m'}], conclusion:`Sección ${b} × ${h} cm con ${s.bars.k}φ${s.bars.db}; φMn = ${n(s.phi*s.Mn/1e5,2)} T-m ≥ Mu = ${n(Mu/1000,2)} T-m.`};
};

return {Es, FY, ECU, BAR, fmt, n, b1, Ec, ey, phiEt, asminParts, combos, combosTabla, modelo, invModelo, seccionCapas, resolverC, tanteoPasos, axialCalc, F, figHTML, G, NOMBRE, round};
})();
if (typeof module !== 'undefined') module.exports = E;
