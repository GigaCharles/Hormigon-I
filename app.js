{
const $ = s => document.querySelector(s);
const SUBS = [['teoria','Teoría'],['clase','Ejercicios de clase'],['lecciones','Lecciones anteriores'],['examenes','Exámenes anteriores'],['propuestos','Propuestos'],['practica','Práctica guiada'],['simlec','Simulacro de lección'],['simex','Simulacro de examen']];
const DOCS = [['formulario-A2026.pdf','Formulario A2026','El único material permitido en lecciones y exámenes.'],['capitulo-01.pdf','Capítulo 1 · Introducción'],['capitulo-02.pdf','Capítulo 2 · Cargas y combinaciones'],['capitulo-03.pdf','Capítulo 3 · Materiales'],['capitulo-04.pdf','Capítulo 4 · Carga axial'],['capitulo-05-parte-1.pdf','Capítulo 5 parte 1 · Flexión'],['capitulo-05-parte-2.pdf','Capítulo 5 parte 2 · Requisitos de vigas'],['capitulo-06.pdf','Capítulo 6 · Flexión y carga axial'],['capitulo-07.pdf','Capítulo 7 · Cortante'],['capitulo-08.pdf','Capítulo 8 · Torsión']];
let pid = 'p2', sub = 'teoria', pr = null, pg = null, sim = {lec: null, ex: null}, cfg = {lec: {temas: [], modo: 'aleatorio', o: {}}, ex: {temas: [], modo: 'aleatorio', o: {}, nP: 0}};
const P = () => PARCIALES.find(p => p.id === pid);
const shuffle = a => { a = a.slice(); for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const figOf = f => !f ? '' : (Array.isArray(f) ? `<div class="fig">${FV[f[0]](f[1])}</div>` : `<div class="fig">${f}</div>`);
const fmtK = k => E.n(k.v, k.d ?? (Math.abs(k.v) < 0.01 ? 6 : 2));
const tituloEj = e => e.t || e.titulo;
const temaTxt = e => TEMAS[e.tema] ? `${TEMAS[e.tema].cap} · ${TEMAS[e.tema].n}` : '';
const figEnunciado = e => e.fig ? figOf(e.fig) : (e.pasos[0] && /^Plantear/.test(e.pasos[0].t) && e.pasos[0].fig ? figOf(e.pasos[0].fig) : '');
let uid = 0;
function pasosHTML(e){ return `<ol class="pasos">${e.pasos.map(p => `<li><span class="pt">${p.t}</span><p class="por">${p.por}</p><div class="calc">${p.h}</div>${figOf(p.fig)}</li>`).join('')}</ol>${e.conclusion ? `<div class="f">${e.conclusion}</div>` : ''}`; }
function ejercicio(e, {abierto = false, claves = false} = {}){
  const id = 'x' + (uid++);
  return `<div class="card"><p class="meta">${[temaTxt(e), e.fuente || e.nivel].filter(Boolean).join(' · ')}</p><h3>${tituloEj(e)}</h3><p>${e.enunciado}</p>${figEnunciado(e)}
    <div class="row">${claves && e.claves?.length ? `<button class="btn g" data-r="${id}k">Ver respuestas</button>` : ''}<button class="btn g" data-r="${id}" data-l="${abierto ? 'solución' : 'solución paso a paso'}">${abierto ? 'Ocultar solución' : 'Ver solución paso a paso'}</button></div>
    ${claves && e.claves?.length ? `<div class="fb hide" id="r-${id}k">${e.claves.map(k => `${k.n} = <b>${fmtK(k)}${k.u ? ' ' + k.u : ''}</b>`).join(' · ')}</div>` : ''}
    <div class="${abierto ? '' : 'hide'}" id="r-${id}">${pasosHTML(e)}</div></div>`;
}

function renderSel(){
  $('#upd').textContent = `Actualizado el ${CONFIG.actualizado}. Visto en clase hasta: ${CONFIG.hasta}.`;
  $('#sel').innerHTML = PARCIALES.map(p => `<button data-p="${p.id}" aria-pressed="${pid===p.id}">${p.nombre}</button>`).join('') + `<button data-p="dl" aria-pressed="${pid==='dl'}">Descargas</button>`;
  $('#intro').innerHTML = pid === 'dl' ? '<h2>Descargas</h2><p>Formulario y teoría del profesor en PDF, para tenerlos como guía.</p>' : `<h2>${P().nombre}</h2><p>${P().resumen}</p>`;
  $('#tabs').innerHTML = pid === 'dl' ? '' : SUBS.map(([k,t]) => `<button role="tab" data-t="${k}" aria-selected="${sub===k}">${t}</button>`).join('');
}

// ---------- Teoría ----------
function teoria(){
  const p = P();
  return p.caps.map(c => `<div class="cap"><h3>${c.n} ${c.visto ? '' : '<span class="badge">Pendiente</span>'}</h3>${c.nota ? `<p class="meta">${c.nota}</p>` : ''}
    ${c.visto ? c.teoria.map(x => `<details><summary>${x.t}</summary><div class="bd">${x.h}<p class="src">Fuente: ${x.s}</p></div></details>`).join('') : '<p class="meta">Se agrega cuando lo vean en clase. Mientras tanto, el PDF está en Descargas.</p>'}</div>`).join('')
    + `<div class="cap"><h3>Preguntas de criterio</h3><p class="meta">Una a la vez, con la explicación de cada respuesta.</p>${preguntas()}</div>`;
}
function preguntas(){
  const qs = P().preguntas;
  if (!pr || pr.pid !== pid) pr = {pid, list: shuffle(qs), i: 0, ok: 0, done: false};
  if (pr.i >= pr.list.length) return `<div class="card"><p class="meta">Terminaste las ${pr.list.length} preguntas</p><p class="score">${pr.ok}/${pr.list.length}</p><div class="row"><button class="btn" data-a="pr-reset">Otra vez</button></div></div>`;
  const q = pr.list[pr.i];
  return `<div class="card" id="prq"><p class="meta">Pregunta ${pr.i+1} de ${pr.list.length} · aciertos ${pr.ok}</p><h3>${q.q}</h3>
    <div class="ops">${q.o.map((o,j) => `<button data-o="${j}" ${pr.done?'disabled':''} class="${pr.done ? (j===q.a?'ok':(j===pr.pick?'bad':'')) : ''}">${o}</button>`).join('')}</div>
    ${pr.done ? `<div class="fb"><b>${pr.pick===q.a?'Correcto.':'Incorrecto.'}</b> ${q.f}<p class="src">Fuente: ${q.s}</p></div><div class="row"><button class="btn" data-a="pr-next">Siguiente</button></div>` : ''}</div>`;
}

// ---------- Listas ----------
const vacio = t => `<div class="card"><p>${t}</p></div>`;
function clase(){ const l = P().clase; return l.length ? '<p class="meta">Resueltos como en clase: qué se hace y por qué en cada paso.</p>' + l.map(e => ejercicio(e, {abierto: true})).join('') : vacio('Todavía no hay ejercicios de clase en este parcial.'); }
function lecciones(){ const l = P().lecciones; return l.length ? '<p class="meta">Enunciados de lecciones de semestres anteriores. Intenta resolverlos antes de abrir la solución.</p>' + l.map(e => ejercicio(e, {claves: true})).join('') : vacio('Se agregan conforme avance la materia.'); }
function examenes(){
  const l = P().examenes;
  if (!l.length) return vacio('Todavía no hay exámenes de este parcial en el material. Se agregan cuando avance la materia.');
  return l.map(x => `<h3 class="exh">${x.t}</h3><p class="meta">${x.fuente}</p>` + x.problemas.map(e => ejercicio(e, {claves: true})).join('')).join('');
}
function propuestos(){
  const p = P();
  let o = '<p class="meta">Ejercicios nuevos con el estilo de las lecciones. Primero resuélvelos; luego compara con las respuestas y, si hace falta, mira la solución.</p>' + p.prop.map(e => ejercicio(e, {claves: true})).join('');
  if (p.tareas) o += `<h3 class="exh">Tareas cortas</h3><p class="meta">Pedazos del proceso, de menos de un minuto con calculadora.</p>` + p.tareas.map((t,i) => `<div class="card"><h3>${i+1}. ${t.t}</h3><p>${t.e}</p><button class="btn g" data-r="t${i}">Ver respuesta</button><div class="fb hide" id="r-t${i}">${t.r}</div></div>`).join('');
  return o;
}

// ---------- Práctica guiada ----------
function genEj(tema, o = {}){ for (let i = 0; i < 6; i++){ try { const e = E.G[tema](o); if (e.claves.every(k => isFinite(k.v))) return e; } catch (err) {} } return null; }
function practica(){
  const p = P();
  const chips = `<div class="chips">${p.temas.map(t => `<button data-pg="${t}" aria-pressed="${pg?.tema===t}">${TEMAS[t].n}</button>`).join('')}</div>`;
  if (!pg || pg.pid !== pid) return `<div class="card"><h3>Práctica guiada</h3><p>Elige un tema. Te doy un ejercicio nuevo y lo resuelves paso a paso: en cada paso calculas un valor, puedes pedir una pista y, si te trabas, ver la respuesta con lo que se hizo. Al final ves en qué pasos necesitaste ayuda.</p>${chips}</div>`;
  const e = pg.ej, i = pg.i;
  let o = `<div class="card">${chips}<p class="meta">${temaTxt(e)}</p><h3>${e.titulo}</h3><p>${e.enunciado}</p>${figEnunciado(e)}</div>`;
  o += e.pasos.slice(0, i).map((s, j) => `<div class="card done"><p class="meta">Paso ${j+1} · ${({solo:'lo hiciste solo', pista:'con pista', resp:'viste la respuesta', leido:'lectura'})[pg.est[j]]}</p><h3>${s.t}</h3>${pg.est[j]==='resp' ? `<p class="por"><b>Lo que se hizo:</b> ${s.por}</p>` : ''}<div class="calc">${s.h}</div>${figOf(s.fig)}</div>`).join('');
  if (i < e.pasos.length){
    const s = e.pasos[i];
    o += `<div class="card cur"><p class="meta">Paso ${i+1} de ${e.pasos.length}</p><h3>${s.t}</h3>`;
    if (s.k){
      o += `<label class="inp">Calcula ${s.k.n}${s.k.u ? ' (' + s.k.u + ')' : ''}<input id="pgv" inputmode="decimal" autocomplete="off" value="${esc(pg.val||'')}"></label>
        ${pg.msg ? `<div class="fb ${pg.msgOk?'okb':'badb'}">${pg.msg}</div>` : ''}
        ${pg.pista ? `<div class="fb"><b>Pista:</b> ${s.por}</div>` : ''}
        <div class="row"><button class="btn" data-a="pg-check">Comprobar</button>${pg.pista ? '' : '<button class="btn g" data-a="pg-pista">Pista</button>'}<button class="btn g" data-a="pg-resp">Ver respuesta</button></div>`;
    } else {
      o += `<p class="por">${s.por}</p>${pg.ver ? `<div class="calc">${s.h}</div>${figOf(s.fig)}<div class="row"><button class="btn" data-a="pg-next">Continuar</button></div>` : '<div class="row"><button class="btn" data-a="pg-ver">Ver qué se hace</button></div>'}`;
    }
    o += '</div>';
  } else {
    const cnt = k => pg.est.filter(x => x===k).length, resp = e.pasos.map((s,j) => ({s, j})).filter(x => pg.est[x.j]==='resp');
    o += `<div class="card"><p class="meta">Resumen</p><div class="f">${e.conclusion}</div>
      <p>Pasos de cálculo: <b>${cnt('solo')}</b> solo · <b>${cnt('pista')}</b> con pista · <b>${cnt('resp')}</b> viendo la respuesta.</p>
      ${resp.length ? `<h3>Para repasar</h3><ul>${resp.map(x => `<li><b>${x.s.t}:</b> ${x.s.por}</li>`).join('')}</ul>` : '<p>Lo resolviste sin ver respuestas.</p>'}
      <div class="row"><button class="btn" data-pg="${pg.tema}">Otro ejercicio del mismo tema</button></div></div>`;
  }
  return o;
}
const cerca = (x, v) => Math.abs(x - v) <= Math.max(Math.abs(v) * 0.02, 1e-7);
const num = s => { s = String(s).trim().replace(/\s/g, '').replace(/−/g, '-'); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return s === '' ? NaN : Number(s); };

// ---------- Simulacros ----------
function cfgHTML(kind){
  const p = P(), c = cfg[kind]; if (c.pid !== pid) { c.pid = pid; c.temas = p.temas.slice(); c.o = {}; c.nP = p.nExamen; c.err = ''; }
  const opc = c.modo !== 'personalizado' ? '' : c.temas.map(t => `<fieldset><legend>${TEMAS[t].n}</legend>${OPC[t].map(f => `<label class="inp sm">${f.n}${f.v ? `<select data-o="${kind}|${t}|${f.k}"><option value="">Al azar</option>${f.v.map(([v,l]) => `<option value="${v}" ${c.o[t]?.[f.k]===v?'selected':''}>${l}</option>`).join('')}</select>` : `<input data-o="${kind}|${t}|${f.k}" inputmode="decimal" placeholder="Al azar (${E.n(f.num[0],0)} a ${E.n(f.num[1],0)})" value="${esc(c.o[t]?.[f.k] ?? '')}">`}</label>`).join('')}</fieldset>`).join('');
  return `<div class="card"><h3>${kind==='lec' ? 'Simulacro de lección' : 'Simulacro de examen'}</h3><p>${kind==='lec' ? 'Un ejercicio, como en una lección.' : 'De 2 a 4 ejercicios, como en el examen.'} Ingresas los resultados finales y al calificar ves tu nota, qué salió bien, dónde fallaste y la solución completa.</p>
    <p class="lab">Temas que entran</p><div class="chips">${p.temas.map(t => `<button data-tm="${kind}|${t}" aria-pressed="${c.temas.includes(t)}">${TEMAS[t].n}</button>`).join('')}</div>
    <p class="lab">De dónde sale el ejercicio</p><div class="chips">${[['anterior','De una lección anterior'],['aleatorio','Aleatorio'],['personalizado','Lo armo yo']].map(([m,l]) => `<button data-md="${kind}|${m}" aria-pressed="${c.modo===m}">${l}</button>`).join('')}</div>
    ${kind==='ex' ? `<p class="lab">Número de ejercicios</p><div class="chips">${[2,3,4].map(k => `<button data-np="${k}" aria-pressed="${c.nP===k}">${k}</button>`).join('')}</div>` : ''}
    ${opc}${c.err ? `<div class="fb badb">${c.err}</div>` : ''}<div class="row"><button class="btn" data-a="sim-go|${kind}">${kind==='lec' ? 'Generar lección' : 'Generar examen'}</button></div></div>`;
}
function armar(kind){
  const p = P(), c = cfg[kind], n = kind === 'lec' ? 1 : c.nP; c.err = '';
  if (!c.temas.length) { c.err = 'Elige al menos un tema.'; return null; }
  if (c.modo === 'anterior'){
    const pool = [...p.lecciones, ...p.examenes.flatMap(x => x.problemas)].filter(e => c.temas.includes(e.tema) && e.claves?.length);
    if (!pool.length) { c.err = 'No hay lecciones anteriores de esos temas todavía. Prueba con "Aleatorio".'; return null; }
    return shuffle(pool).slice(0, n).concat(n > pool.length ? Array.from({length: n - pool.length}, () => genEj(pick(c.temas))) : []);
  }
  const temas = shuffle(c.temas), out = [];
  for (let i = 0; i < n; i++){
    const t = temas[i % temas.length], o = {};
    if (c.modo === 'personalizado') for (const f of OPC[t]) { const v = c.o[t]?.[f.k]; if (v === undefined || v === '') continue;
      if (f.v) o[f.k] = (v === '1' || v === '0') && ['puntual','acero','comp','neg'].includes(f.k) ? v === '1' : (isNaN(+v) ? v : +v);
      else { const x = num(v); if (!isNaN(x)) o[f.k] = Math.min(f.num[1], Math.max(f.num[0], x)); } }
    const e = genEj(t, o); if (!e) { c.err = `Con esos datos de "${TEMAS[t].n}" no sale un ejercicio razonable. Cambia algún valor o déjalo al azar.`; return null; }
    out.push(e);
  }
  return out;
}
function simHTML(kind){
  const s = sim[kind]; if (!s || s.pid !== pid) return cfgHTML(kind);
  let o = '';
  if (!s.cal){
    o = s.list.map((e, i) => `<div class="card"><p class="meta">${kind==='ex' ? `Ejercicio ${i+1} de ${s.list.length} · ` : ''}${temaTxt(e)}</p><h3>${tituloEj(e)}</h3><p>${e.enunciado}</p>${figEnunciado(e)}
      <div class="grid">${e.claves.map((k, j) => `<label class="inp">${k.n}${k.u ? ' (' + k.u + ')' : ''}<input data-sv="${i}|${j}" inputmode="decimal" autocomplete="off" value="${esc(s.ans[i]?.[j] ?? '')}"></label>`).join('')}</div></div>`).join('');
    return o + `<div class="row"><button class="btn" data-a="sim-cal|${kind}">Calificar</button><button class="btn g" data-a="sim-new|${kind}">Cambiar ejercicio</button></div>`;
  }
  let ok = 0, tot = 0; const mal = [], bien = [];
  s.list.forEach((e, i) => e.claves.forEach((k, j) => { tot++; const x = num(s.ans[i]?.[j] ?? ''); if (cerca(x, k.v)) { ok++; bien.push({e, k}); } else mal.push({e, k, x, i, paso: e.pasos.find(p => p.k && p.k.n === k.n) || e.pasos[e.pasos.length-1]}); }));
  const nota = E.n(ok / tot * 10, 1);
  o = `<div class="card"><p class="meta">Resultado</p><p class="score">${nota}/10</p><p>${ok} de ${tot} resultados correctos (se acepta una diferencia de hasta 2 % por redondeo).</p></div>`;
  if (mal.length) o += `<div class="card"><h3>Para repasar</h3>${mal.map(m => `<div class="fb"><b>${tituloEj(m.e)} · ${m.k.n}</b><br>Pusiste: ${isNaN(m.x) ? 'nada' : E.n(m.x, m.k.d ?? 4)} · Correcto: <b>${fmtK(m.k)} ${m.k.u}</b><br>Revisa el paso «${m.paso.t}»: ${m.paso.por}</div>`).join('')}</div>`;
  if (bien.length) o += `<div class="card"><h3>Lo que hiciste bien</h3><ul>${bien.map(b => `<li>${tituloEj(b.e)} · ${b.k.n} = ${fmtK(b.k)} ${b.k.u}</li>`).join('')}</ul></div>`;
  o += s.list.map(e => `<div class="card"><p class="meta">Solución</p><h3>${tituloEj(e)}</h3>${pasosHTML(e)}</div>`).join('');
  return o + `<div class="row"><button class="btn" data-a="sim-new|${kind}">Otro simulacro</button></div>`;
}

function descargas(){
  return `<div class="card"><ul class="dl">${DOCS.map(([f,t,d]) => `<li><a href="docs/${f}" download>${t}</a>${d ? `<span class="meta"> · ${d}</span>` : ''}</li>`).join('')}</ul><p class="meta">Documentos del Ing. Jaime Hernández Barredo, compartidos como guía de estudio.</p></div>`;
}

function render(){
  renderSel();
  if (pid === 'dl') { $('#view').innerHTML = descargas(); return; }
  uid = 0;
  $('#view').innerHTML = ({teoria, clase, lecciones, examenes, propuestos, practica, simlec: () => simHTML('lec'), simex: () => simHTML('ex')})[sub]();
}
const top = () => window.scrollTo({top: $('#tabs').offsetTop - 10});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'pgv') pg.val = t.value;
  else if (t.dataset.sv) { const [i,j] = t.dataset.sv.split('|').map(Number); const s = sim[sub==='simlec'?'lec':'ex']; (s.ans[i] ||= [])[j] = t.value; }
  else if (t.dataset.o) { const [k, tm, f] = t.dataset.o.split('|'); (cfg[k].o[tm] ||= {})[f] = t.value; }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.o) { const [k, tm, f] = t.dataset.o.split('|'); (cfg[k].o[tm] ||= {})[f] = t.value; } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pgv') { e.preventDefault(); document.querySelector('[data-a="pg-check"]')?.click(); } });
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.p) { pid = d.p; if (pid !== 'dl' && !SUBS.some(s => s[0] === sub)) sub = 'teoria'; pg = null; render(); return; }
  if (d.t) { sub = d.t; render(); return; }
  if (d.r) { const x = $('#r-'+d.r); x.classList.toggle('hide'); const h = x.classList.contains('hide'); b.textContent = d.r.endsWith('k') ? (h ? 'Ver respuestas' : 'Ocultar respuestas') : (h ? (d.l === 'solución' ? 'Ver solución' : (d.l ? 'Ver solución paso a paso' : 'Ver respuesta')) : (d.l ? 'Ocultar solución' : 'Ocultar respuesta')); return; }
  if (d.o !== undefined && pr && !pr.done) { const q = pr.list[pr.i]; pr.pick = +d.o; pr.done = true; if (pr.pick === q.a) pr.ok++; render(); $('#prq')?.scrollIntoView({block: 'nearest'}); return; }
  if (d.pg) { const ej = genEj(d.pg); pg = {pid, tema: d.pg, ej, i: 0, est: [], val: '', msg: '', pista: false, ver: false}; render(); top(); return; }
  if (d.tm) { const [k, t] = d.tm.split('|'), c = cfg[k]; c.temas = c.temas.includes(t) ? c.temas.filter(x => x !== t) : [...c.temas, t]; render(); return; }
  if (d.md) { const [k, m] = d.md.split('|'); cfg[k].modo = m; cfg[k].err = ''; render(); return; }
  if (d.np) { cfg.ex.nP = +d.np; render(); return; }
  if (!d.a) return;
  const [a, kind] = d.a.split('|');
  if (a === 'pr-next') { pr.i++; pr.done = false; pr.pick = null; render(); $('#prq')?.scrollIntoView({block: 'nearest'}); return; }
  if (a === 'pr-reset') { pr = null; render(); return; }
  if (a.startsWith('pg-')){
    const s = pg.ej.pasos[pg.i];
    const adv = est => { pg.est[pg.i] = est; pg.i++; pg.val = ''; pg.msg = ''; pg.pista = false; pg.ver = false; };
    if (a === 'pg-check') { const x = num(pg.val); if (cerca(x, s.k.v)) adv(pg.pista ? 'pista' : 'solo'); else { pg.msg = isNaN(x) ? 'Escribe un número (puedes usar coma decimal).' : 'No coincide todavía. Revisa unidades y redondeos, o pide una pista.'; pg.msgOk = false; } }
    if (a === 'pg-pista') pg.pista = true;
    if (a === 'pg-resp') adv('resp');
    if (a === 'pg-ver') pg.ver = true;
    if (a === 'pg-next') adv('leido');
    render(); document.querySelector('.cur, .card:last-of-type')?.scrollIntoView({block: 'nearest'}); return;
  }
  if (a === 'sim-go') { const list = armar(kind); if (list) sim[kind] = {pid, list, ans: [], cal: false}; render(); top(); return; }
  if (a === 'sim-cal') { sim[kind].cal = true; render(); top(); return; }
  if (a === 'sim-new') { sim[kind] = null; render(); top(); return; }
});
render();
}
