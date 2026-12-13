// Contenido de la página. Para la actualización semanal:
// 1) cambia CONFIG.actualizado y CONFIG.hasta;
// 2) marca visto:true en el capítulo nuevo y llena su teoría;
// 3) agrega ejercicios de clase, lecciones o propuestos en el parcial que corresponda;
// 4) si el tema nuevo tiene generador en engine.js, agrégalo a "temas" del parcial y todo lo demás (práctica y simulacros) lo toma solo.
const CONFIG = {
  actualizado: '13 de diciembre de 2026',
  hasta: 'Cap. 5 parte 2 · prediseño y acero mínimo'
};
const n = E.n, Fg = E.F;
function semilla(seed, fn){ const o = Math.random; let a = seed >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return fn(); } finally { Math.random = o; } }

const TEMAS = {
  comb:      {n: 'Combinaciones de carga y envolvente', cap: 'Cap. 2'},
  const:     {n: 'Leyes constitutivas del hormigón', cap: 'Cap. 3'},
  axial:     {n: 'Columnas a carga axial', cap: 'Cap. 4'},
  tanteo:    {n: 'Flexión por tanteo', cap: 'Cap. 5 P01'},
  directas:  {n: 'Ecuaciones directas', cap: 'Cap. 5 P01'},
  prediseno: {n: 'Prediseño y acero mínimo', cap: 'Cap. 5 P02'}
};
// Opciones del simulacro personalizado. Vacío = al azar.
const OPC = {
  comb: [
    {k: 'apoyo', n: 'Sistema', v: [['vol','Volado'],['sa','Simplemente apoyada']]},
    {k: 'L', n: 'Luz (m)', num: [1.5, 10]},
    {k: 'forma', n: 'Cómo vienen las cargas', v: [['area','kg/m² con ancho tributario'],['lineal','kg/m sobre la viga']]},
    {k: 'ancho', n: 'Ancho tributario (m)', num: [1, 6]},
    {k: 'extra', n: 'Cargas además de D y L', v: [['ninguna','Ninguna'],['techo','Cubierta, nieve o lluvia'],['lateral','Viento o sismo (valla)']]},
    {k: 'puntual', n: 'Carga puntual', v: [['1','Sí'],['0','No']]}
  ],
  const: [
    {k: 'modelo', n: 'Ley constitutiva', v: [['ritter','Ritter'],['hognestad','Hognestad modificado'],['todeschini','Todeschini'],['thorenfeldt','Thorenfeldt']]},
    {k: 'fc', n: "f'c (kg/cm²)", num: [180, 500]},
    {k: 'dato', n: 'Dato que te dan', v: [['acortamiento','Acortamiento de la columna'],['carga','Carga axial']]},
    {k: 'acero', n: 'Pedir esfuerzo del acero', v: [['1','Sí'],['0','No']]}
  ],
  axial: [
    {k: 'modo', n: 'Qué se pide', v: [['resistencia','Resistencia de una columna dada'],['segundo','Espiral para segundo máximo'],['diseno','Diseñar la columna para un Pu']]},
    {k: 'fc', n: "f'c (kg/cm²)", num: [180, 500]},
    {k: 'forma', n: 'Forma (solo diseño)', v: [['circ','Circular con espiral'],['rect','Cuadrada con estribos']]},
    {k: 'Pu', n: 'Pu (T, solo diseño)', num: [100, 1500]}
  ],
  tanteo: [
    {k: 'fc', n: "f'c (kg/cm²)", num: [180, 500]},
    {k: 'b', n: 'b (cm)', num: [20, 60]},
    {k: 'h', n: 'h (cm)', num: [30, 90]},
    {k: 'nT', n: 'Varillas a tensión', num: [2, 6]},
    {k: 'dbT', n: 'Diámetro a tensión', v: [['16','φ16'],['18','φ18'],['20','φ20'],['22','φ22'],['25','φ25'],['28','φ28'],['32','φ32']]},
    {k: 'comp', n: 'Acero a compresión', v: [['1','Sí'],['0','No']]},
    {k: 'neg', n: 'Momento', v: [['0','Positivo'],['1','Negativo']]}
  ],
  directas: [
    {k: 'tipo', n: 'Tipo', v: [['simple','Simplemente armada'],['doble','Doblemente armada']]},
    {k: 'fc', n: "f'c (kg/cm²)", num: [180, 500]},
    {k: 'b', n: 'b (cm)', num: [20, 50]},
    {k: 'h', n: 'h (cm)', num: [35, 90]}
  ],
  prediseno: [
    {k: 'apoyo', n: 'Sistema', v: [['vol','Volado'],['sa','Simplemente apoyada']]},
    {k: 'dir', n: 'Dirección de la carga', v: [['vertical','Vertical (D y L)'],['horizontal','Horizontal (viento en valla)']]},
    {k: 'L', n: 'Luz (m)', num: [1.5, 9]},
    {k: 'fc', n: "f'c (kg/cm²)", num: [180, 500]}
  ]
};

// ---------- Ejercicios fijos construidos con el motor (números calculados, no copiados) ----------
const X = {};
// Cap. 2, Ejercicio 01: volado 4 m con cargas puntuales en el extremo (págs. 28-31)
X.c2e1 = (() => {
  const cm = E.combos({D: 100, L: 80, R: 60});
  const fig = Fg.viga({Lt: 4, apoyos: [{x: 0, t: 'emp'}], cargas: [{t: 'P', x: 4, lab: 'PD = 100 T · PL = 80 T · PR = 60 T'}], cotas: [{x1: 0, x2: 4, lab: 'L = 4,00 m'}]});
  return {t: 'Volado con cargas puntuales', tema: 'comb', fuente: 'Capítulo 02, Ejercicio 01, págs. 28-31',
    enunciado: 'Una viga en volado de 4,00 m tiene en su extremo libre una carga muerta de 100 T, una carga viva de 80 T y una carga de lluvia de 60 T. Hallar la carga y el momento último de diseño.',
    pasos: [
      {t: 'Plantear', por: 'Hay tres tipos de carga en el mismo punto. Se pueden combinar primero las cargas (alternativa 1) o primero sacar el momento de cada una y combinar los momentos (alternativa 2). Con la misma posición, las dos dan lo mismo.', h: 'Volado, cargas en el extremo: Mu = Pu × L, momento negativo en el empotramiento.', fig},
      {t: 'Alternativa 1: combinar las cargas', por: 'Se prueban las combinaciones que tienen D, L y R. Entre Lr, S y R se usa la que exista (aquí R).', h: E.combosTabla(cm, null, 'T').replace('Mu (T)', 'Pu (T)'), k: {v: 296, u: 'T', n: 'Pu'}},
      {t: 'Momento último', por: 'Con Pu crítica, el momento en el empotramiento es Pu × L.', h: 'Mu = 296 × 4,00 = <b>1 184 T-m</b> (negativo, tracción arriba)', k: {v: 1184, u: 'T-m', n: 'Mu'}, fig: Fg.diag({Lt: 4, pts: [[0, -1184], [4, 0]], titulo: 'Momento último', labs: [[0.4, -1184, '−1 184 T-m']]})},
      {t: 'Alternativa 2: momentos por tipo de carga', por: 'Se saca el momento de cada carga sin mayorar y luego se combinan los momentos. Este camino es el que conviene cuando las cargas están en lugares distintos.', h: 'MD = 400 · ML = 320 · MR = 240 T-m<br>1,2 (400) + 1,6 (240) + 1,0 (320) = <b>1 184 T-m</b>, igual que antes.'}
    ], claves: [{n: 'Pu', v: 296, u: 'T'}, {n: 'Mu', v: 1184, u: 'T-m'}], conclusion: 'Gobierna 1,2 D + 1,6 R + 1,0 L: Pu = 296 T y Mu = −1 184 T-m.'};
})();
// Cap. 2, Ejercicio 02: viga apoyada 6 m (págs. 32-34)
X.c2e2 = (() => {
  const MD = 100 * 6 / 4, ML = 15 * 36 / 8, cm = E.combos({D: MD, L: ML});
  const fig = Fg.viga({Lt: 6, apoyos: [{x: 0, t: 'pin'}, {x: 6, t: 'rod'}], cargas: [{t: 'q', x1: 0, x2: 6, lab: 'qL = 15 T/m'}, {t: 'P', x: 3, lab: 'PD = 100 T'}], cotas: [{x1: 0, x2: 6, lab: 'L = 6,00 m'}]});
  const pts = Array.from({length: 25}, (_, i) => { const x = 6 * i / 24; return [x, 1.2 * (x <= 3 ? 50 * x : 50 * (6 - x)) + 1.6 * 7.5 * x * (6 - x)]; });
  return {t: 'Viga apoyada con carga puntual muerta y distribuida viva', tema: 'comb', fuente: 'Capítulo 02, Ejercicio 02, págs. 32-34',
    enunciado: 'Una viga simplemente apoyada de 6,00 m tiene una carga muerta puntual de 100 T en el centro y una carga viva distribuida de 15 T/m. Hallar el momento último y dibujar la envolvente.',
    pasos: [
      {t: 'Plantear', por: 'Las cargas son de distinto tipo (puntual y distribuida), así que no se pueden sumar como cargas. Se sacan los momentos de cada una y luego se combinan los momentos.', h: 'Alternativa 2: mayorar las fuerzas internas.', fig},
      {t: 'Momentos sin mayorar', por: 'Puntual al centro: P L/4. Distribuida: q L²/8. Ambos máximos en el centro.', h: `MD = 100 × 6/4 = <b>${n(MD, 0)} T-m</b> · ML = 15 × 6²/8 = <b>${n(ML, 1)} T-m</b>`, k: {v: MD, u: 'T-m', n: 'MD'}},
      {t: 'Combinaciones', por: 'Con solo D y L basta 1,4D y 1,2D + 1,6L.', h: E.combosTabla(cm, null, 'T-m'), k: {v: 288, u: 'T-m', n: 'Mu'}},
      {t: 'Envolvente', por: 'Para el momento se dibuja la curva de la combinación que gobierna en cada punto. Aquí 1,2D + 1,6L gobierna en toda la viga.', h: 'Mu máx = <b>288 T-m</b> en el centro (positivo, tracción abajo).', fig: Fg.diag({Lt: 6, pts, titulo: 'Envolvente de momento último', labs: [[3, 288, '288 T-m']]})}
    ], claves: [{n: 'Mu', v: 288, u: 'T-m'}], conclusion: 'Mu = 288 T-m por 1,2 D + 1,6 L. Los dos métodos dan lo mismo.'};
})();
// Cap. 3, ejercicio 3.1.9: parámetros de las cuatro leyes con f'c = 300 (pág. 45)
X.c3e1 = (() => {
  const ms = ['ritter', 'hognestad', 'todeschini', 'thorenfeldt'].map(m => E.modelo(m, 300)), e = 0.0015;
  return {t: "Las cuatro leyes constitutivas con f'c = 300", tema: 'const', fuente: 'Capítulo 03, ejercicio 3.1.9, pág. 45',
    enunciado: "Para un hormigón de f'c = 300 kg/cm², calcular Ec y la deformación del esfuerzo máximo según Ritter, Hognestad modificado, Todeschini y Thorenfeldt. Luego hallar el esfuerzo de cada modelo para εc = 0,0015.",
    pasos: [
      {t: 'Módulo de elasticidad', por: 'Es el mismo para los cuatro modelos.', h: `Ec = 15 100 √300 = <b>${n(ms[0].ec, 2)} kg/cm²</b>`, k: {v: ms[0].ec, u: 'kg/cm²', n: 'Ec', d: 2}},
      ...ms.map(M => ({t: M.nom, por: 'Cada autor define su propia deformación del esfuerzo máximo.', h: `${M.par}<br>Con εc = 0,0015: <b>fc = ${n(M.f(e), 2)} kg/cm²</b>`, k: {v: M.e0, u: '', n: 'ε0', d: 6}})),
      {t: 'Comparar', por: 'Las curvas suben distinto: con la misma deformación cada modelo da un esfuerzo diferente. Por eso el enunciado siempre dice qué ley usar.', h: ms.map(M => `${M.nom}: ${n(M.f(e), 1)} kg/cm²`).join('<br>'), fig: Fg.curva({M: ms[3], e, f: ms[3].f(e)})}
    ], claves: ms.map(M => ({n: `ε0 ${M.nom.split(' ')[0]}`, v: M.e0, u: '', d: 6})), conclusion: 'Valores iguales a la tabla de la pág. 45: 0,002294 (Ritter), 0,001858 (Hognestad), 0,001961 (Todeschini), 0,001905 (Thorenfeldt).'};
})();
// Cap. 4, ejercicio 4.4 (págs. 57-58)
X.c4e1 = (() => {
  const D = 35, dc = 30, As = 6 * E.BAR[25], fc = 250, Ag = Math.PI * D * D / 4, Ach = Math.PI * dc * dc / 4, rs = 0.021;
  const Pa = 0.85 * fc * Ag + 4200 * As, Pb = 0.85 * fc * (Ag - As) + 4200 * As, P2 = 0.85 * fc * (Ach - As) + 4200 * As + 2 * rs * 4200 * (Ach - As), phiPn = 0.85 * 0.75 * Pb;
  return {t: 'Columna circular con espiral', tema: 'axial', fuente: 'Capítulo 04, ejercicio 4.4, págs. 57-58',
    enunciado: "Columna circular de 35 cm de diámetro, núcleo de 30 cm hasta el borde exterior de la espiral, 6φ25 longitudinales, f'c = 250 kg/cm², fy = 4 200 kg/cm² y espiral con ρs = 0,021. Hallar las dos cargas máximas y la resistencia de diseño.",
    pasos: [
      {t: 'Áreas', por: 'Ag con el diámetro total, Ach con el diámetro del núcleo.', h: `Ag = π 35²/4 = ${n(Ag, 2)} cm²; Ach = π 30²/4 = ${n(Ach, 2)} cm²; As = 6 × 4,90 = ${n(As, 2)} cm²`, k: {v: Ach, u: 'cm²', n: 'Ach'}, fig: Fg.columna({forma: 'circ', D: 35, nb: 6, db: 25, rec: 2.5, espiral: true, tr: 'espiral'})},
      {t: 'Primer máximo', por: 'En clase se calculó sin descontar el área del acero y descontándola. La forma del ACI descuenta As.', h: `Sin descontar: 0,85 × 250 × ${n(Ag, 2)} + 4200 × ${n(As, 2)} = ${n(Pa / 1000, 2)} T<br>Descontando: Po = 0,85 × 250 (${n(Ag, 2)} − ${n(As, 2)}) + 4200 × ${n(As, 2)} = <b>${n(Pb / 1000, 2)} T</b>`, k: {v: Pb / 1000, u: 'T', n: 'Po'}},
      {t: 'Segundo máximo', por: 'Se pierde el recubrimiento y la espiral confina el núcleo: aparece el término 2 ρs fy (Ach − As).', h: `Po2 = 0,85 × 250 (${n(Ach, 2)} − ${n(As, 2)}) + 4200 × ${n(As, 2)} + 2 × 0,021 × 4200 (${n(Ach - As, 2)}) = <b>${n(P2 / 1000, 2)} T</b> ≥ Po, hay segundo máximo`, k: {v: P2 / 1000, u: 'T', n: 'Po2'}},
      {t: 'Resistencia de diseño', por: 'Espiral: φ = 0,75 y factor 0,85 (ACI 22.4.2.1).', h: `φPn,max = 0,85 × 0,75 × ${n(Pb / 1000, 2)} = <b>${n(phiPn / 1000, 2)} T</b>`, k: {v: phiPn / 1000, u: 'T', n: 'φPn,max'}}
    ], claves: [{n: 'Po', v: Pb / 1000, u: 'T'}, {n: 'Po2', v: P2 / 1000, u: 'T'}, {n: 'φPn,max', v: phiPn / 1000, u: 'T'}], conclusion: `Po = ${n(Pb / 1000, 2)} T, Po2 = ${n(P2 / 1000, 2)} T y φPn,max = ${n(phiPn / 1000, 2)} T.`};
})();
// Cap. 5 P01, método de tanteo (págs. 63-64)
X.c5e1 = (() => {
  const t = E.tanteoPasos(30, 65, 200, [{y: 60, A: 3 * E.BAR[25]}], {c1: 20});
  return {t: 'Método de tanteo, viga simplemente armada', tema: 'tanteo', fuente: 'Capítulo 05 Parte 01, método de tanteo, págs. 62-64',
    enunciado: "Viga de 30 cm de ancho con 3φ25 a d = 60 cm, f'c = 200 kg/cm², fy = 4 200 kg/cm². Hallar Mn por tanteo.",
    pasos: [{t: 'Plantear', por: 'Se usan las tres hipótesis: secciones planas (deformaciones lineales), leyes constitutivas (bloque de Whitney y acero elastoplástico) y equilibrio (C = T).', h: 'Una sola capa de acero a tensión: As = 3 × 4,90 = 14,70 cm² a d = 60 cm.', fig: Fg.seccion({b: 30, h: 65, capas: [{y: 60, n: 3, db: 25}], hTxt: 'd = 60 cm'})}, ...t.pasos],
    claves: [{n: 'c', v: t.sol.c, u: 'cm'}, {n: 'Mn', v: t.sol.Mn / 1e5, u: 'T-m'}], conclusion: `c = ${n(t.sol.c, 2)} cm y Mn = ${n(t.sol.Mn / 1e5, 2)} T-m, como en clase (33,3 T-m).`};
})();

// ---------- Lecciones anteriores ----------
const LA = {};
LA.l24b2 = (() => {
  const M = {D: 400, L: 250, Lr: 800, R: 1000}, V = {D: 800, L: 500, Lr: 800, R: 1000}, cm = E.combos(M), cv = E.combos(V);
  const fig = Fg.viga({Lt: 7, apoyos: [{x: 2, t: 'pin'}, {x: 7, t: 'rod'}], cargas: [{t: 'q', x1: 0, x2: 7, lab: 'qD = 800 kg/m'}, {t: 'q', x1: 0, x2: 2, lab: 'qL = 500 kg/m'}, {t: 'P', x: 0, lab: 'PLr = 800 kg · PR = 1 000 kg'}], cotas: [{x1: 0, x2: 2, lab: '2,00 m'}, {x1: 2, x2: 7, lab: '5,00 m'}], corte: 1});
  return {t: 'Volado con tramo apoyado, sección a 1 m del extremo', tema: 'comb', fuente: 'Lección 02, semestre B-2024',
    enunciado: 'Viga con un volado de 2,00 m y un tramo apoyado de 5,00 m. En el extremo del volado actúan una carga viva de cubierta PLr = 800 kg y una carga de lluvia PR = 1 000 kg. En el volado hay qL = 500 kg/m y en toda la viga qD = 800 kg/m. Hallar el momento último y el cortante último en x = 1 m medido desde el extremo libre.',
    pasos: [
      {t: 'Plantear', por: 'La sección está en el volado. Si se corta ahí y se mira el lado libre, solo cuentan las cargas que están entre el extremo y el corte: no hace falta resolver las reacciones.', h: 'Tramo libre de 1 m: qD, qL y las dos puntuales.', fig},
      {t: 'Fuerzas internas por tipo de carga', por: 'Distribuida en 1 m: M = q (1)²/2, V = q (1). Puntual en el extremo: M = P (1), V = P.', h: 'MD = 800/2 = 400 kg-m · VD = 800 kg<br>ML = 500/2 = 250 kg-m · VL = 500 kg<br>MLr = 800 kg-m · VLr = 800 kg<br>MR = 1 000 kg-m · VR = 1 000 kg', k: {v: 400, u: 'kg-m', n: 'MD'}},
      {t: 'Combinaciones', por: 'Entre Lr y R se toma la que produce más efecto (R). En la combinación c se compara 1,0L con 0,5W; no hay viento, manda 1,0L.', h: E.combosTabla(cm, cv)},
      {t: 'Resultado', por: 'Las dos fuerzas internas salen de la misma combinación.', h: `Mu = <b>${n(cm.max.v, 0)} kg-m</b> (negativo) · Vu = <b>${n(cv.max.v, 0)} kg</b>, con ${cm.max.f}`, k: {v: cm.max.v, u: 'kg-m', n: 'Mu'}}
    ], claves: [{n: 'Mu', v: cm.max.v, u: 'kg-m'}, {n: 'Vu', v: cv.max.v, u: 'kg'}], conclusion: `Mu = ${n(cm.max.v / 1000, 2)} T-m y Vu = ${n(cv.max.v / 1000, 2)} T.`};
})();
LA.l24b3a = (() => {
  const fcv = 380000 / 1600, res = [250, 280, 300].map(fc => { const M = E.modelo('ritter', fc); return {fc, M, x: 1 - Math.sqrt(1 - fcv / fc), e: E.invModelo(M, fcv)}; });
  return {t: 'Ritter con tres resistencias', tema: 'const', fuente: 'Lección 03, problema 01, semestre B-2024',
    enunciado: "¿Qué deformación unitaria tendría una columna de 40 × 40 cm sometida a 380 T si el hormigón sigue la ley de Ritter? Considerar f'c = 250, 280 y 300 kg/cm².",
    pasos: [
      {t: 'Esfuerzo actuante', por: 'Hormigón simple: fc = P/A. Es igual para los tres casos.', h: `fc = 380 000 / 1 600 = <b>${n(fcv, 2)} kg/cm²</b>`, k: {v: fcv, u: 'kg/cm²', n: 'fc'}},
      {t: 'Despeje de Ritter', por: 'fc/f\'c = 2x − x², con x = εc/ε\'c. Se resuelve la cuadrática y se toma la raíz menor que 1 (tramo ascendente).', h: 'x = 1 − √(1 − fc/f\'c); εc = x · ε\'c con ε\'c = 2 f\'c/Ec'},
      ...res.map(r => ({t: `f'c = ${r.fc} kg/cm²`, por: 'Se repite con cada resistencia.', h: `Ec = ${n(r.M.ec, 0)}; ε'c = ${n(r.M.e0, 6)}; x = 1 − √(1 − ${n(fcv / r.fc, 4)}) = ${n(r.x, 4)}<br><b>εc = ${n(r.e, 6)}</b>`, k: {v: r.e, u: '', n: `εc (${r.fc})`, d: 6}})),
      {t: 'Comentar', por: 'Más f\'c: el mismo esfuerzo queda más lejos del máximo y la deformación baja.', h: 'A mayor resistencia, menor deformación para la misma carga.', fig: Fg.curva({M: res[0].M, e: res[0].e, f: fcv})}
    ], claves: res.map(r => ({n: `εc f'c ${r.fc}`, v: r.e, u: '', d: 6})), conclusion: res.map(r => `f'c ${r.fc}: εc = ${n(r.e, 6)}`).join(' · ')};
})();
LA.l24b3b = (() => {
  const M = E.modelo('thorenfeldt', 420), e = 16 / 5000, f = M.f(e), A = Math.PI * 50 * 50 / 4, P = 4 * f * A;
  return {t: 'Pila de puente con Thorenfeldt', tema: 'const', fuente: 'Lección 03, problema 02, semestre B-2024',
    enunciado: "La pila de un puente se deformó 16 mm por carga axial. Tiene 4 columnas de 5 m de altura y 50 cm de diámetro, de hormigón f'c = 420 kg/cm². Con la ley de Thorenfeldt, hallar la carga axial total.",
    pasos: [
      {t: 'Deformación', por: 'Todas las columnas se acortan lo mismo.', h: `εc = 16 / 5 000 = <b>${n(e, 4)}</b>`, k: {v: e, u: '', n: 'εc', d: 4}},
      {t: 'Parámetros de Thorenfeldt', por: 'n, ε\'c y k dependen de f\'c.', h: M.par, k: {v: M.e0, u: '', n: "ε'c", d: 6}},
      {t: 'Esfuerzo', por: `εc/ε'c = ${n(e / M.e0, 4)} > 1: estamos pasado el máximo, se usa k = ${n(M.k2, 4)}.`, h: `fc = 420 × ${n(M.nn, 2)} × ${n(e / M.e0, 4)} / [${n(M.nn - 1, 2)} + ${n(e / M.e0, 4)}^(${n(M.nn * M.k2, 4)})] = <b>${n(f, 2)} kg/cm²</b>`, k: {v: f, u: 'kg/cm²', n: 'fc'}, fig: Fg.curva({M, e, f})},
      {t: 'Carga total', por: 'Cuatro columnas iguales.', h: `A = π 50²/4 = ${n(A, 2)} cm²; P = 4 × ${n(f, 2)} × ${n(A, 2)} = <b>${n(P / 1000, 1)} T</b>`, k: {v: P / 1000, u: 'T', n: 'P total'}}
    ], claves: [{n: 'fc', v: f, u: 'kg/cm²'}, {n: 'P total', v: P / 1000, u: 'T'}], conclusion: `fc = ${n(f, 2)} kg/cm² y carga total ${n(P / 1000, 1)} T.`};
})();
LA.l24a3 = (() => {
  const A = Math.PI * 25 * 25 / 4, fcv = 112000 / A, M = E.modelo('ritter', 250), e = E.invModelo(M, fcv);
  const T = E.modelo('thorenfeldt', 420), e2 = 1.2 * T.e0, f2 = T.f(e2);
  return {t: 'Deformación con Ritter y esfuerzo con Thorenfeldt', tema: 'const', fuente: 'Lección 03, semestre A-2024',
    enunciado: "1) Hallar la deformación unitaria de una columna circular de 25 cm de diámetro, f'c = 250 kg/cm², sometida a 112 T. 2) Hallar el esfuerzo del hormigón según Thorenfeldt cuando εc = 1,20 ε'c, con f'c = 420 kg/cm².",
    pasos: [
      {t: 'Parte 1: esfuerzo', por: 'El enunciado no dice qué ley usar; aquí se resuelve con Ritter (la más usada en clase). Anótalo en la hoja.', h: `A = π 25²/4 = ${n(A, 2)} cm²; fc = 112 000 / ${n(A, 2)} = <b>${n(fcv, 2)} kg/cm²</b>`, k: {v: fcv, u: 'kg/cm²', n: 'fc'}},
      {t: 'Parte 1: deformación', por: 'x = 1 − √(1 − fc/f\'c), εc = x ε\'c.', h: `ε'c = 2 × 250 / ${n(M.ec, 0)} = ${n(M.e0, 6)}; x = ${n(e / M.e0, 4)}; <b>εc = ${n(e, 6)}</b>`, k: {v: e, u: '', n: 'εc', d: 6}},
      {t: 'Parte 2: parámetros', por: 'Con f\'c = 420.', h: T.par},
      {t: 'Parte 2: esfuerzo', por: 'εc/ε\'c = 1,20 > 1, así que k ≠ 1.', h: `fc = 420 × ${n(T.nn, 2)} × 1,20 / [${n(T.nn - 1, 2)} + 1,20^(${n(T.nn * T.k2, 4)})] = <b>${n(f2, 2)} kg/cm²</b>`, k: {v: f2, u: 'kg/cm²', n: 'fc (1,2 ε\'c)'}, fig: Fg.curva({M: T, e: e2, f: f2})}
    ], claves: [{n: 'εc', v: e, u: '', d: 6}, {n: 'fc Thorenfeldt', v: f2, u: 'kg/cm²'}], conclusion: `εc = ${n(e, 6)} (Ritter) y fc = ${n(f2, 2)} kg/cm² (Thorenfeldt a 1,20 ε'c).`};
})();
LA.l25a4 = (() => { const g = E.G.axial({modo: 'diseno', forma: 'circ', Pu: 800, fc: 280, rho: 0.02}); return {...g, t: 'Columna circular con espiral para 800 T', fuente: 'Lección 04, semestre A-2025 (igual a la Lección 04 de A-2024)', enunciado: g.enunciado + ' (El enunciado original deja elegir f\'c; aquí se usa 280 kg/cm² y ρ ≈ 2 %.)'}; })();
LA.l24b4 = (() => { const g = E.G.axial({modo: 'segundo', D: 60, rec: 5, db: 20, nb: 16, fc: 280}); return {...g, t: 'Espiral para tener segundo máximo', fuente: 'Lección 04, semestre B-2024'}; })();
LA.l24b5 = (() => {
  const capas = [{y: 30, A: E.BAR[28]}, {y: 35, A: 2 * E.BAR[25] + E.BAR[32]}], t = E.tanteoPasos(20, 40, 240, capas);
  return {t: 'Tanteo con varillas de distinto diámetro en dos capas', tema: 'tanteo', fuente: 'Lección 05, semestre B-2024',
    enunciado: "Hallar la capacidad nominal de la viga de 20 × 40 cm. Capa inferior a 5 cm del borde: 2φ25 y 1φ32. Segunda capa a 10 cm del borde: 1φ28. f'c = 240 kg/cm², fy = 4 200 kg/cm². Realizar únicamente 3 intentos.",
    pasos: [{t: 'Plantear', por: 'Dos capas a tensión con áreas distintas: cada capa tiene su propia deformación. No se suman las áreas en un solo d.', h: 'Capa 1 (y = 30 cm): 1φ28 = 6,15 cm² · Capa 2 (y = 35 cm): 2φ25 + 1φ32 = 9,80 + 8,00 = 17,80 cm²', fig: Fg.seccion({b: 20, h: 40, capas: [{y: 30, n: 1, db: 28}, {y: 35, n: 3, db: 28}]})}, ...t.pasos],
    claves: [{n: 'c', v: t.sol.c, u: 'cm'}, {n: 'Mn', v: t.sol.Mn / 1e5, u: 'T-m'}], conclusion: `c = ${n(t.sol.c, 2)} cm y Mn = ${n(t.sol.Mn / 1e5, 2)} T-m.`};
})();
LA.l24a5 = (() => {
  const capas = [{y: 5, A: 4 * E.BAR[28]}, {y: 45, A: 2 * E.BAR[20]}], t = E.tanteoPasos(25, 50, 280, capas, {inv: true});
  const capa1 = t.sol.L[0];
  return {t: 'Flexión negativa con mucho acero abajo', tema: 'tanteo', fuente: 'Lección 05, semestre A-2024 (rebuscado)',
    enunciado: "Hallar la resistencia a flexión negativa de una viga de 25 × 50 cm con 2φ20 arriba y 4φ28 abajo, centros a 5 cm de los bordes. f'c a elegir entre 200 y 400; aquí 280 kg/cm². fy = 4 200 kg/cm².",
    pasos: [{t: 'Plantear', por: 'Momento negativo: tracción arriba, compresión abajo. Las 4φ28 quedan en la zona comprimida y las 2φ20 trabajan a tensión. Se mide todo desde la fibra inferior.', h: 'Tensión: 2φ20 = 6,28 cm² a 45 cm de la fibra comprimida · Compresión: 4φ28 = 24,60 cm² a 5 cm', fig: Fg.seccion({b: 25, h: 50, capas: [{y: 5, n: 2, db: 20}, {y: 45, n: 4, db: 28, cls: 'vr2'}], nota: 'Momento negativo: tracción arriba'})}, ...t.pasos,
      {t: 'Lo que hay que notar', por: 'Con tan poco acero a tensión el eje neutro queda muy abajo. El acero inferior casi no se deforma, no fluye y puede quedar incluso a tensión. Por eso aquí no sirven las ecuaciones directas.', h: `Acero inferior: ε = ${n(capa1.e, 5)}, f = ${n(capa1.f, 0)} kg/cm² ${capa1.e < 0 ? '(a tensión)' : '(a compresión, sin fluir)'}`}],
    claves: [{n: 'c', v: t.sol.c, u: 'cm'}, {n: 'Mn', v: t.sol.Mn / 1e5, u: 'T-m'}], conclusion: `Mn negativo = ${n(t.sol.Mn / 1e5, 2)} T-m.`};
})();
LA.l25a5 = (() => {
  const capas = [{y: 5, A: 2 * E.BAR[8]}, {y: 45, A: 4 * E.BAR[28]}], t = E.tanteoPasos(25, 50, 300, capas);
  return {t: 'Tanteo con 4φ28 y armado superior delgado', tema: 'tanteo', fuente: 'Lección 05, semestre A-2025',
    enunciado: "Por tanteo, hallar la resistencia nominal de una viga de 25 × 50 cm con 4φ28 abajo y 2φ8 arriba, centros a 5 cm de los bordes. f'c = 300 kg/cm², fy = 4 200 kg/cm². Después de 3 intentos, dar el momento del último eje neutro.",
    pasos: [{t: 'Plantear', por: 'Hay acero arriba: aunque sea delgado se incluye como capa. β1 con f\'c = 300 ya es menor que 0,85.', h: 'Capa superior: 2φ8 = 1,00 cm² a 5 cm · Capa inferior: 4φ28 = 24,60 cm² a 45 cm', fig: Fg.seccion({b: 25, h: 50, capas: [{y: 45, n: 4, db: 28}, {y: 5, n: 2, db: 8, cls: 'vr2'}]})}, ...t.pasos],
    claves: [{n: 'c', v: t.sol.c, u: 'cm'}, {n: 'Mn', v: t.sol.Mn / 1e5, u: 'T-m'}], conclusion: `c = ${n(t.sol.c, 2)} cm y Mn = ${n(t.sol.Mn / 1e5, 2)} T-m.`};
})();
// 2.º parcial: Lección 06 A-2026
LA.l26a6 = (() => {
  const qu = 30 * 2, L = 3, Mu = qu * L * L / 2, b = 25, h = 40, d = 40 - 4 - 1 - 0.8, A = 2 * E.BAR[16];
  const r = [200, 300, 400].map(fc => { const m = E.asminParts(fc, b, d), w = A / (b * d) * 4200 / fc, Mn = b * d * d * fc * w * (1 - 0.59 * w), a = A * 4200 / (0.85 * fc * b), c = a / E.b1(fc), et = 0.003 * (d - c) / c; return {fc, m, w, Mn, a, c, et}; });
  return {t: 'Volado con viento: comparar tres resistencias', tema: 'prediseno', fuente: 'Lección 06, semestre A-2026',
    enunciado: "Una viga en volado de 3,00 m sostiene una valla de 2,00 m de altura con presión de viento última Qu = 30 kg/m² (horizontal). Prediseñar la viga y hallar su resistencia con f'c = 200, 300 y 400 kg/cm². Comparar y comentar.",
    pasos: [
      {t: 'Plantear', por: 'La carga es horizontal: la dimensión que trabaja como h es la que está en la dirección del viento. No se suma el peso propio (es vertical).', h: `qu = 30 × 2,00 = <b>${qu} kg/m</b> · Mu = 60 × 3²/2 = <b>${n(Mu, 0)} kg-m</b>`, k: {v: Mu, u: 'kg-m', n: 'Mu'}},
      {t: 'Altura mínima y sección', por: 'Volado: h ≥ L/8. Se adopta b = 25 cm.', h: `h mín = 300/8 = 37,5 cm → <b>h = 40 cm</b>, b = 25 cm; d = 40 − 4 − 1,0 − 0,8 = <b>${n(d, 1)} cm</b>`, fig: Fg.seccion({b: 40, h: 25, bTxt: 'h = 40 cm (dirección del viento)', hTxt: 'b = 25 cm', capas: [], lado: 'viento'})},
      {t: 'Prediseño', por: 'Momento muy pequeño para la sección.', h: `As = 27 000 / (0,90 × 4200 × 0,90 × ${n(d, 1)}) = <b>${n(27000 / (0.9 * 4200 * 0.9 * d), 2)} cm²</b>`},
      {t: 'Acero mínimo para cada f\'c', por: 'Manda el mínimo. Hasta f\'c ≈ 306 manda 14/fy; con 400 manda la raíz.', h: r.map(x => `f'c ${x.fc}: ${n(x.m[0], 2)} y ${n(x.m[1], 2)} → <b>${n(Math.max(...x.m), 2)} cm²</b>`).join('<br>') + '<br>Uso <b>2φ16 = 4,00 cm²</b> en cada cara lateral (el viento cambia de sentido).', k: {v: Math.max(...r[2].m), u: 'cm²', n: "As mín (f'c 400)"}},
      {t: 'Resistencia con cada f\'c', por: 'Ecuaciones directas con el mismo acero.', h: r.map(x => `f'c ${x.fc}: ω = ${n(x.w, 4)} · Mn = <b>${n(x.Mn / 1e5, 2)} T-m</b> · c = ${n(x.c, 2)} cm · εt = ${n(x.et, 4)}`).join('<br>'), k: {v: r[0].Mn / 1e5, u: 'T-m', n: "Mn (f'c 200)"}},
      {t: 'Comparar y comentar', por: 'Es lo que el profe pide al final: la conclusión escrita.', h: `De 200 a 400 Mn sube solo ${n((r[2].Mn / r[0].Mn - 1) * 100, 1)} %: en una sección subreforzada manda el acero. Todas cumplen con mucha holgura (φMn ≈ ${n(0.9 * r[0].Mn / 1e5, 2)} T-m frente a Mu = 0,27 T-m).`}
    ], claves: [{n: 'Mu', v: Mu, u: 'kg-m'}, {n: "Mn f'c 200", v: r[0].Mn / 1e5, u: 'T-m'}, {n: "Mn f'c 400", v: r[2].Mn / 1e5, u: 'T-m'}], conclusion: 'Sección 25 × 40 (40 en la dirección del viento) con 2φ16 por cara. Subir f\'c casi no cambia Mn.'};
})();

// ---------- Exámenes anteriores ----------
const EX1 = (() => {
  const W = 40 * 3, D = 10 * 3, Es = 60 * 3, L = 20 * 3, cq = E.combos({D, L, W, E: Es}), Mu = cq.max.v * 16 / 2;
  const p1 = {t: 'Problema 1 (2 puntos) · Valla con cuatro tipos de carga', tema: 'comb', fuente: 'Examen 1.er parcial A-2026, problema 1',
    enunciado: 'Una valla de 3,00 m de altura se sostiene con una viga en volado de 4,00 m ubicada a media altura. Sobre la valla actúan, horizontalmente, viento 40 kg/m², carga muerta 10 kg/m², sismo 60 kg/m² y carga viva 20 kg/m². Hallar el momento último de la viga.',
    pasos: [
      {t: 'Plantear', por: 'Error que marcó el profe: "La viga no está simplemente apoyada". Es un volado, Mu = qu L²/2. Todas las cargas actúan en la misma dirección, así que se combinan.', h: 'Volado, cargas horizontales repartidas en 3,00 m de altura de valla.', fig: Fg.viga({Lt: 4, apoyos: [{x: 0, t: 'emp'}], cargas: [{t: 'q', x1: 0, x2: 4, lab: 'W, D, E y L (horizontales)'}], cotas: [{x1: 0, x2: 4, lab: 'L = 4,00 m'}], titulo: 'Vista en planta'})},
      {t: 'Cargas por metro', por: 'Presión por la altura de valla que recibe la viga.', h: `W = 120 · D = 30 · E = 180 · L = 60 kg/m`, k: {v: 180, u: 'kg/m', n: 'qE'}},
      {t: 'Combinaciones', por: 'Hay viento y sismo: aparecen d, e, f y g.', h: E.combosTabla(cq, null, 'kg/m').replace('Mu (kg/m)', 'qu (kg/m)'), k: {v: cq.max.v, u: 'kg/m', n: 'qu'}},
      {t: 'Momento último', por: 'Volado.', h: `Mu = ${n(cq.max.v, 0)} × 4²/2 = <b>${n(Mu, 0)} kg-m = ${n(Mu / 1000, 2)} T-m</b>`, k: {v: Mu, u: 'kg-m', n: 'Mu'}}
    ], claves: [{n: 'qu', v: cq.max.v, u: 'kg/m'}, {n: 'Mu', v: Mu, u: 'kg-m'}], conclusion: `Gobierna ${cq.max.f}: Mu = ${n(Mu / 1000, 2)} T-m.`};
  const capas = [{y: 7, A: 2 * E.BAR[28] + E.BAR[22]}, {y: 20, A: 2 * E.BAR[25]}, {y: 33, A: 2 * E.BAR[28] + E.BAR[22]}], t = E.tanteoPasos(70, 40, 320, capas, {c1: 33 / 3});
  const p2 = {t: 'Problema 2 (5 puntos) · Tanteo en el eje débil', tema: 'tanteo', fuente: 'Examen 1.er parcial A-2026, problema 2',
    enunciado: "La viga del problema 1 tiene sección 40 × 70 cm, f'c = 320 kg/cm², fy = 4 200 kg/cm², con 4φ28 en las esquinas, 2φ25 al centro de las caras de 40 cm y 2φ22 al centro de las caras de 70 cm (separaciones 7/13/13/7 cm en el lado de 40). Hallar Mn con 3 intentos y comprobar si cumple.",
    pasos: [{t: 'Plantear: qué eje trabaja', por: 'Correcciones del profe: "Se calculó con eje fuerte, se debió hacer para eje débil" y "Falta comparar con demanda". La carga es horizontal, así que la profundidad que trabaja es 40 cm y el ancho es 70 cm.', h: 'b = 70 cm, h = 40 cm. Capas a 7, 20 y 33 cm de la cara comprimida:<br>7 cm: 2φ28 + 1φ22 = 16,10 cm² · 20 cm: 2φ25 = 9,80 cm² · 33 cm: 2φ28 + 1φ22 = 16,10 cm²', fig: Fg.seccion({b: 70, h: 40, capas: [{y: 7, n: 3, db: 28}, {y: 20, n: 2, db: 25}, {y: 33, n: 3, db: 28}], lado: 'carga', nota: 'Vista girada: la carga entra por la cara de 70 cm'})}, ...t.pasos,
      {t: 'Comparar con la demanda', por: 'Sin esta línea el problema queda incompleto.', h: `φ = ${n(t.sol.phi, 2)} (εt = ${n(t.sol.et, 4)}); φMn = <b>${n(t.sol.phi * t.sol.Mn / 1e5, 2)} T-m ≥ Mu = ${n(Mu / 1000, 2)} T-m, cumple</b>`, k: {v: t.sol.phi * t.sol.Mn / 1e5, u: 'T-m', n: 'φMn'}}],
    claves: [{n: 'c', v: t.sol.c, u: 'cm'}, {n: 'Mn', v: t.sol.Mn / 1e5, u: 'T-m'}], conclusion: `Mn = ${n(t.sol.Mn / 1e5, 2)} T-m en el eje débil; cumple con mucha holgura.`};
  const a = E.axialCalc({forma: 'circ', D: 70, nb: 16, db: 20, fc: 420, rec: 5, esp: {db: 10, s: 15}}), b = E.axialCalc({forma: 'circ', D: 70, nb: 16, db: 20, fc: 240, rec: 5, esp: {db: 10, s: 5}}), c = E.axialCalc({forma: 'circ', D: 83, nb: 16, db: 20, fc: 240, rec: 5, esp: {db: 10, s: 5}});
  const p3 = {t: 'Problema 3 (3 puntos) · Bajar el f\'c de una columna', tema: 'axial', fuente: 'Examen 1.er parcial A-2026, problema 3',
    enunciado: "Columna circular de 70 cm de diámetro con 16φ20, refuerzo helicoidal φ10 cada 15 cm y recubrimiento de 5 cm, diseñada con f'c = 420 kg/cm². En obra solo se consigue f'c = 240 kg/cm². ¿Se puede mantener la capacidad cambiando solo el acero transversal? Si no, proponer otra solución.",
    pasos: [
      {t: 'Capacidad original: ¿es espiral?', por: 'Antes de usar φ = 0,75 se revisa la cuantía de la hélice.', h: `ρs = 4 × 0,79 / (15 × 60) = ${n(a.sp.rs, 5)} &lt; ρs,min = ${n(a.sp.rsmin, 5)} y la separación libre es 14 cm &gt; 7,5 cm → <b>no es espiral, trabaja como estribos</b>`, k: {v: a.sp.rs, u: '', n: 'ρs', d: 5}, fig: Fg.columna({forma: 'circ', D: 70, nb: 16, db: 20, rec: 5, espiral: false, tr: 'φ10 c/15'})},
      {t: 'Capacidad original', por: 'Estribos: 0,80 × 0,65.', h: `Po = 0,85 × 420 (${n(a.Ag, 2)} − ${n(a.As, 2)}) + 4200 × ${n(a.As, 2)} = ${n(a.Po1 / 1000, 2)} T<br>φPn,max = 0,80 × 0,65 × ${n(a.Po1 / 1000, 2)} = <b>${n(a.phiPn / 1000, 2)} T</b> (demanda a mantener)`, k: {v: a.phiPn / 1000, u: 'T', n: 'φPn original'}},
      {t: 'Con 240 y espiral real', por: 'Lo máximo que da el acero transversal es volverla espiral (φ10 c/5) y pasar a 0,85 × 0,75.', h: `ρs = ${n(b.sp.rs, 5)} ≥ ${n(b.sp.rsmin, 5)}, es espiral<br>φPn,max = 0,85 × 0,75 × ${n(b.Po1 / 1000, 2)} = <b>${n(b.phiPn / 1000, 2)} T &lt; ${n(a.phiPn / 1000, 2)} T, no alcanza</b>`, k: {v: b.phiPn / 1000, u: 'T', n: 'φPn con 240'}},
      {t: 'Solución: agrandar la sección', por: 'Solución aceptada por el profe (3/3), con su comentario: "Respuesta válida, pero a veces arquitectura no le gusta aumentar sección". Otra opción es aumentar el acero longitudinal.', h: `D = 83 cm, 16φ20, espiral φ10 c/5: φPn,max = <b>${n(c.phiPn / 1000, 2)} T ≥ ${n(a.phiPn / 1000, 2)} T, cumple</b>`, k: {v: c.phiPn / 1000, u: 'T', n: 'φPn D = 83'}}
    ], claves: [{n: 'φPn original', v: a.phiPn / 1000, u: 'T'}, {n: 'φPn con 240', v: b.phiPn / 1000, u: 'T'}], conclusion: 'Cambiar solo el acero transversal no basta. Hay que aumentar la sección (o el acero longitudinal).'};
  return {t: 'Examen 1.er parcial A-2026', fuente: 'Examen del profesor, semestre A-2026', problemas: [p1, p2, p3]};
})();

// ---------- Teoría por capítulos ----------
const T1 = [
  {t: 'Qué es el hormigón armado y por qué lleva acero', h: '<p>El hormigón resiste bien a compresión y muy poco a tensión (del orden del 10 % de f\'c). El acero se coloca <b>donde la pieza se tracciona</b> para tomar esa tensión; el hormigón toma la compresión.</p><p>Ventajas: forma libre, durabilidad, resistencia al fuego, bajo mantenimiento. Desventajas: peso propio alto, necesita encofrado, fisura en tensión.</p>', s: 'Capítulo 01, secciones 1.1 y 1.2'},
  {t: 'Dónde va el acero a tensión', h: '<ul><li><b>Viga simplemente apoyada</b> con carga hacia abajo: momento positivo, tracción en la cara inferior.</li><li><b>Volado</b>: momento negativo, tracción en la cara superior.</li><li><b>Viga continua</b>: abajo en el centro de los vanos, arriba sobre los apoyos.</li><li><b>Carga horizontal</b> (viento, sismo en una valla): la tracción está en la cara lateral opuesta a la carga; si la carga puede venir de los dos lados, acero en las dos caras.</li><li><b>Muros de contención</b>: en la cara del lado del relleno empujado.</li></ul>', s: 'Capítulo 01 y lecciones 01 de semestres anteriores'},
  {t: 'Zonas de tensión y compresión', h: '<p>En flexión, una parte de la sección se acorta (compresión) y otra se alarga (tensión). La fibra que no cambia de longitud es el <b>eje neutro</b>. Para ubicar las zonas, imagina la viga deformada: el lado convexo está a tensión.</p><p>Las fisuras de flexión aparecen perpendiculares al eje en la zona de tensión; las de cortante, inclinadas cerca de los apoyos.</p>', s: 'Capítulo 01; Capítulo 05 Parte 01, pág. 59'},
  {t: 'Elementos y estructuras', h: '<p>Vigas, columnas, losas, muros, zapatas y plintos, losas de cimentación, pilotes, arcos y cascarones. Estructuras: edificios, puentes, silos, piscinas. Construcción colada in situ o prefabricada.</p>', s: 'Capítulo 01, secciones 1.3 a 1.5'}
];
const T2 = [
  {t: 'Capacidad y demanda', h: '<p><b>Capacidad</b>: resistencia del elemento (materiales, dimensiones, armado). La da el <b>diseño</b>.</p><p><b>Demanda</b>: fuerzas internas que producen las cargas. La da el <b>análisis estructural</b>.</p><p>Se busca: <b>Capacidad &gt; Demanda × factor de seguridad</b>.</p>', s: 'Capítulo 02, pág. 24'},
  {t: 'Tipos de carga', h: '<ul><li><b>D, muerta</b>: permanente (peso propio, acabados).</li><li><b>L, viva</b>: transitoria (personas, muebles, vehículos).</li><li><b>Lr, viva de cubierta</b>; <b>S, nieve</b>; <b>R, lluvia</b>.</li><li><b>W, viento</b> y <b>E, sismo</b>: laterales.</li></ul>', s: 'Capítulo 02, págs. 25-26'},
  {t: 'ASD y LRFD', h: '<p><b>ASD</b>: un solo factor de seguridad, se compara con cargas de servicio.</p><p><b>LRFD</b> (el que usa el ACI): <b>φ Capacidad ≥ γ Demanda</b>. Factores de carga γ &gt; 1 por tipo de carga y φ &lt; 1 por tipo de esfuerzo.</p>', s: 'Capítulo 02, pág. 26'},
  {t: 'Combinaciones del ACI 318 (5.3.1)', h: `<table><tr><th></th><th>Combinación</th></tr><tr><td>a</td><td>1,4 D</td></tr><tr><td>b</td><td>1,2 D + 1,6 L + 0,5 (Lr o S o R)</td></tr><tr><td>c</td><td>1,2 D + 1,6 (Lr o S o R) + (1,0 L o 0,5 W)</td></tr><tr><td>d</td><td>1,2 D + 1,0 W + 1,0 L + 0,5 (Lr o S o R)</td></tr><tr><td>e</td><td>1,2 D + 1,0 E + 1,0 L + 0,2 S</td></tr><tr><td>f</td><td>0,9 D + 1,0 W</td></tr><tr><td>g</td><td>0,9 D + 1,0 E</td></tr></table><p>Donde dice "o" se usa la que produzca el mayor efecto. Las combinaciones con 0,9 D importan cuando la carga muerta ayuda (volteo, levantamiento).</p>`, s: 'Capítulo 02, pág. 27, Tabla 1 (ACI 318-19 5.3.1)'},
  {t: 'Dos maneras de combinar', h: '<p><b>Alternativa 1, mayorar cargas</b>: se combinan las cargas y con la carga última se calcula M y V. Sirve cuando todas las cargas tienen la misma forma y posición.</p><p><b>Alternativa 2, mayorar fuerzas internas</b>: se calcula M y V de cada tipo de carga sin mayorar y luego se combinan. Es la que siempre funciona, sobre todo si hay puntuales y distribuidas o cargas en tramos distintos.</p>', s: 'Capítulo 02, Ejercicios 01 y 02, págs. 28-34'},
  {t: 'De kg/m² a kg/m', h: '<p>Las cargas de uso y de viento vienen por área. La viga recibe una franja: <b>q (kg/m) = carga (kg/m²) × ancho tributario (m)</b>. En una valla el ancho tributario es la altura de valla que le toca a la viga.</p>', s: 'Formulario A2026, combinación de cargas; Examen 1.er parcial A-2026'},
  {t: 'Envolvente de momento y cortante', h: '<p>Para cada sección se toma el valor más desfavorable de todas las combinaciones. En momento se dibuja la envolvente positiva y la negativa por separado (deciden el acero de abajo y el de arriba). En cortante basta el valor absoluto máximo.</p>', s: 'Capítulo 02, págs. 33-34'},
  {t: 'Factores φ', h: '<table><tr><th>Acción</th><th>φ</th></tr><tr><td>Flexión controlada por tensión (εt ≥ 0,005)</td><td>0,90</td></tr><tr><td>Compresión con estribos</td><td>0,65</td></tr><tr><td>Compresión con espiral</td><td>0,75</td></tr><tr><td>Cortante y torsión</td><td>0,75</td></tr><tr><td>Aplastamiento</td><td>0,65</td></tr></table><p>Entre εy y 0,005 φ varía linealmente (zona de transición).</p>', s: 'Capítulo 02, págs. 35-36, Tablas 2 y 3 (ACI 318-19 21.2)'}
];
const T3 = [
  {t: 'Comportamiento a compresión', h: '<p>La curva esfuerzo-deformación sube casi recta, se curva cerca del máximo f\'c (εc ≈ 0,002) y luego baja hasta romper cerca de εcu = 0,003 a 0,004. A mayor f\'c la curva es más empinada y más frágil.</p><p>Influyen la edad, la velocidad de carga y la esbeltez de la probeta.</p>', s: 'Capítulo 03, secciones 3.1.1 a 3.1.5'},
  {t: 'Módulo de elasticidad', h: '<p class="f">Ec = 15 100 √f\'c (kg/cm²)</p>', s: 'Capítulo 03, pág. 42'},
  {t: 'Ritter', h: '<p class="f">ε\'c = 2 f\'c / Ec<br>fc = f\'c [2 (εc/ε\'c) − (εc/ε\'c)²]</p><p>Para despejar εc: x = 1 − √(1 − fc/f\'c), εc = x ε\'c.</p>', s: 'Capítulo 03, pág. 43'},
  {t: 'Hognestad modificado', h: '<p class="f">f\'\'c = 0,90 f\'c · ε0 = 1,80 f\'\'c / Ec<br>Tramo 1 (εc ≤ ε0): fc = f\'\'c [2 (εc/ε0) − (εc/ε0)²]</p><p>Después del máximo baja linealmente hasta εcu = 0,0038.</p>', s: 'Capítulo 03, pág. 43'},
  {t: 'Todeschini', h: '<p class="f">ε0 = 1,71 f\'c / Ec<br>fc = 2 f\'\'c (εc/ε0) / [1 + (εc/ε0)²], con f\'\'c = 0,90 f\'c</p>', s: 'Capítulo 03, pág. 44'},
  {t: 'Thorenfeldt, Tomaszewicz y Jensen', h: '<p class="f">n = 0,8 + f\'c/175<br>ε\'c = (f\'c / Ec) · n / (n − 1)<br>k = 1 si εc/ε\'c ≤ 1; k = 0,67 + f\'c/630 ≥ 1 si εc/ε\'c &gt; 1<br>fc = f\'c · n (εc/ε\'c) / [n − 1 + (εc/ε\'c)^(n k)]</p><p>El error más común es olvidar cambiar k después del máximo.</p>', s: 'Capítulo 03, pág. 44'},
  {t: 'Tensión y confinamiento', h: '<p>Módulo de ruptura (flexión): fr = 2 √f\'c. Ensayo brasileño: 1,59 a 1,85 √f\'c. Tensión uniforme: 1,06 √f\'c.</p><p>Compresión triaxial: f1 = f\'c + 4,1 f2. El confinamiento sube la resistencia y la ductilidad (base de la espiral del cap. 4).</p>', s: 'Capítulo 03, sección 3.1.6 y 3.1.7, pág. 45'},
  {t: 'Acero de refuerzo', h: '<p>Tramo elástico (fs = Es εs, Es = 2 100 000 kg/cm²), fluencia en fy = 4 200 (εy = 0,002), luego endurecimiento. En diseño se usa elastoplástico: fs = Es εs ≤ fy.</p><p>Áreas de varillas en Ecuador (cm²): φ8 0,50 · φ10 0,79 · φ12 1,13 · φ14 1,53 · φ16 2,00 · φ18 2,54 · φ20 3,14 · φ22 3,80 · φ25 4,90 · φ28 6,15 · φ30 7,07 · φ32 8,00.</p>', s: 'Capítulo 03, págs. 48-49, Tabla 5'}
];
const T4 = [
  {t: 'Primer máximo', h: '<p class="f">Po = 0,85 f\'c (Ag − As) + fy As</p><p>Hormigón y acero se acortan lo mismo; cuando el hormigón llega a su máximo el acero ya fluyó.</p>', s: 'Capítulo 04, págs. 51-53'},
  {t: 'Segundo máximo (espiral)', h: '<p>Al perder el recubrimiento, la espiral confina el núcleo:</p><p class="f">Po2 = 0,85 f\'c (Ach − As) + fy As + 2 ρs fy (Ach − As)<br>ρs = 4 Asp / (s · dc)</p><p>Para que exista: Po2 ≥ Po → ρs ≥ 0,85 f\'c (Ag − Ach) / [2 fy (Ach − As)].</p>', s: 'Capítulo 04, págs. 52-53'},
  {t: 'Requisitos del ACI', h: '<ul><li>Cuantía longitudinal entre 1 % y 8 %.</li><li>Mínimo 4 varillas con estribos rectangulares, 3 en triangulares, 6 con espiral.</li><li>Espiral: φ ≥ 10 mm, separación libre entre 25 y 75 mm, <b>ρs ≥ 0,45 (Ag/Ach − 1) f\'c/fy</b>.</li><li>Estribos: s ≤ menor de 16 db, 48 d estribo y el lado menor.</li><li>Recubrimiento: 40 mm al longitudinal (25 mm al transversal según el caso).</li></ul>', s: 'Capítulo 04, págs. 54-56'},
  {t: 'Resistencia de diseño', h: '<p class="f">Espiral: φPn,max = 0,85 × 0,75 × Po<br>Estribos: φPn,max = 0,80 × 0,65 × Po</p><p>Si la hélice no cumple los requisitos de espiral, la columna se calcula como de estribos.</p>', s: 'Capítulo 04, pág. 56 (ACI 318-19 22.4.2)'}
];
const T5a = [
  {t: 'Hipótesis de flexión', h: '<ol><li><b>Secciones planas</b>: las deformaciones varían linealmente con la distancia al eje neutro.</li><li><b>Compatibilidad</b>: el acero se deforma igual que el hormigón a su nivel.</li><li><b>Leyes constitutivas</b>: de las deformaciones salen los esfuerzos.</li><li><b>Equilibrio</b>: en flexión pura, C = T, y el par C-T es el momento.</li></ol>', s: 'Capítulo 05 Parte 01, págs. 59-60'},
  {t: 'Hipótesis del ACI para la capacidad última', h: '<ul><li>εcu = 0,003 en la fibra más comprimida.</li><li>Se desprecia la tensión del hormigón.</li><li>Bloque rectangular de Whitney: 0,85 f\'c en una altura a = β1 c.</li><li>Acero elastoplástico: fs = Es εs ≤ fy.</li></ul><p class="f">β1 = 0,85 − 0,05 (f\'c − 280)/70, entre 0,65 y 0,85</p>', s: 'Capítulo 05 Parte 01, págs. 61-62'},
  {t: 'Método de tanteo', h: '<ol><li>Suponer c (el profe recomienda c ≈ d/3).</li><li>Deformación de cada capa por triángulos: εs = 0,003 (d − c)/c.</li><li>Esfuerzo y fuerza de cada capa; Cc = 0,85 f\'c a b.</li><li>Comparar compresión con tensión: si C &gt; T bajar c; si C &lt; T subir c.</li><li>Con el último c, tomar momentos de todas las fuerzas respecto a un mismo punto.</li></ol><p>Sirve siempre: varias capas, acero que no fluye, momento negativo.</p>', s: 'Capítulo 05 Parte 01, págs. 62-64'},
  {t: 'Ecuaciones directas', h: '<p class="f">ρ = As/(b d) · ω = ρ fy/f\'c<br>Mn = b d² f\'c ω (1 − 0,59 ω)</p><p>Solo para sección rectangular simplemente armada en la que el acero fluye. Se comprueba con c = a/β1 y εs ≥ 0,002.</p>', s: 'Capítulo 05 Parte 01, pág. 65; Formulario A2026'},
  {t: 'Doblemente armada', h: '<p><b>Caso 1</b> (A\'s fluye): a = (As − A\'s) fy / (0,85 f\'c b); Mn = A\'s fy (d − d\') + (As − A\'s) fy (d − a/2).</p><p><b>Caso 2</b> (A\'s no fluye): (0,85 f\'c b) a² + (0,003 Es A\'s − As fy) a − 0,003 Es A\'s β1 d\' = 0; luego Mn = Cc (d − a/2) + Cs (d − d\').</p><p>Siempre se empieza suponiendo caso 1 y se revisa ε\'s.</p>', s: 'Capítulo 05 Parte 01, págs. 67-69'},
  {t: 'Viga T y cuantía balanceada', h: '<p>Viga T: si a ≤ espesor del ala, se calcula como rectangular con el ancho del ala (caso 1); si no, se separa el ala y el alma (caso 2).</p><p class="f">ρbal = 0,85 β1 f\'c / fy · 6 300 / (fy + 6 300)</p>', s: 'Capítulo 05 Parte 01, págs. 71-72'}
];

// Preguntas de criterio del primer parcial
const PREG1 = [
  {q: 'Viga en volado con carga vertical hacia abajo. ¿Dónde va el acero principal?', o: ['Cara inferior', 'Cara superior', 'Al centro', 'En las dos caras por igual'], a: 1, f: 'El momento es negativo en todo el volado: tracción arriba.', s: 'Capítulo 01'},
  {q: 'Tienes una carga muerta puntual y una carga viva distribuida en la misma viga. ¿Qué haces?', o: ['Sumo las cargas y mayoro', 'Saco M de cada una y combino los momentos', 'Uso solo la mayor', 'Uso 1,4 a todo'], a: 1, f: 'Con cargas de forma distinta se mayoran las fuerzas internas (alternativa 2).', s: 'Capítulo 02, Ejercicio 02'},
  {q: 'En la combinación c del ACI hay Lr = 300 y R = 500 kg-m. ¿Cuál usas?', o: ['Lr', 'R', 'La suma', 'El promedio'], a: 1, f: 'Entre Lr, S y R se usa la que produce más efecto.', s: 'Capítulo 02, pág. 27'},
  {q: 'Un hormigón con εc/ε\'c = 1,15 y Thorenfeldt. ¿Qué k usas?', o: ['k = 1', 'k = 0,67 + f\'c/630 (mínimo 1)', 'k = n', 'k = 0,85'], a: 1, f: 'Pasado el máximo, k cambia.', s: 'Capítulo 03, pág. 44'},
  {q: 'Una hélice φ10 cada 15 cm en una columna de 70 cm. ¿Qué haces antes de usar φ = 0,75?', o: ['Nada, es espiral', 'Reviso ρs mínimo y separación libre', 'Uso φ = 0,90', 'Cambio a estribos de φ12'], a: 1, f: 'Si no cumple los requisitos se trata como estribos (0,65 y 0,80).', s: 'Capítulo 04, págs. 55-56; Examen 1.er parcial A-2026'},
  {q: 'En el tanteo, el intento da C = 85 T y T = 62 T. ¿Qué haces con c?', o: ['Lo aumento', 'Lo disminuyo', 'Lo dejo', 'Cambio β1'], a: 1, f: 'Sobra compresión: el eje neutro sube (c menor).', s: 'Capítulo 05 Parte 01, pág. 63'},
  {q: 'La viga recibe una carga horizontal. ¿Qué dimensión usas como h?', o: ['La vertical del dibujo', 'La que está en la dirección de la carga', 'La mayor', 'La menor'], a: 1, f: 'El eje que trabaja lo define la dirección de la carga.', s: 'Examen 1.er parcial A-2026, problema 2'},
  {q: 'Verdadero o falso: después de calcular Mn ya terminaste el problema.', o: ['Verdadero', 'Falso'], a: 1, f: 'Falta φ y comparar φMn con Mu. El profe lo descuenta.', s: 'Examen 1.er parcial A-2026'}
];

const L1 = LECCIONES[0];
const PARCIALES = [
  {id: 'p1', nombre: 'Primer parcial', resumen: 'Cargas y combinaciones, materiales, columnas a carga axial y flexión (tanteo y ecuaciones directas).',
    temas: ['comb', 'const', 'axial', 'tanteo', 'directas'], nExamen: 3,
    caps: [
      {id: 'c1', n: 'Cap. 1 · Introducción', visto: true, nota: 'Solo conceptos básicos; no sale como ejercicio numérico.', teoria: T1},
      {id: 'c2', n: 'Cap. 2 · Cargas y combinaciones', visto: true, nota: 'Base de casi todo lo que sigue.', teoria: T2},
      {id: 'c3', n: 'Cap. 3 · Materiales', visto: true, teoria: T3},
      {id: 'c4', n: 'Cap. 4 · Carga axial', visto: true, teoria: T4},
      {id: 'c5a', n: 'Cap. 5 parte 1 · Flexión', visto: true, teoria: T5a}
    ],
    preguntas: PREG1,
    clase: [X.c2e1, X.c2e2, X.c3e1, X.c4e1, X.c5e1],
    lecciones: [LA.l24b2, LA.l24a3, LA.l24b3a, LA.l24b3b, LA.l25a4, LA.l24b4, LA.l24b5, LA.l25a5, LA.l24a5],
    examenes: [EX1],
    propuestos: [['comb', 11], ['comb', 12], ['comb', 13], ['const', 21], ['const', 22], ['axial', 31], ['axial', 32], ['axial', 33], ['tanteo', 41], ['tanteo', 42], ['directas', 51], ['directas', 52]]
  },
  {id: 'p2', nombre: 'Segundo parcial', resumen: 'Cap. 5 parte 2 en adelante: requisitos de vigas, prediseño y acero mínimo; luego flexocompresión, cortante y torsión.',
    temas: ['prediseno', 'comb', 'directas', 'tanteo'], nExamen: 3,
    caps: [
      {id: 'c5b', n: 'Cap. 5 parte 2 · Requisitos de vigas', visto: true, nota: 'Visto hasta prediseño y acero mínimo.', teoria: L1.teoria.map(x => ({t: x.t, h: x.h, s: x.src}))},
      {id: 'c6', n: 'Cap. 6 · Flexión y carga axial', visto: false, teoria: []},
      {id: 'c7', n: 'Cap. 7 · Cortante', visto: false, teoria: []},
      {id: 'c8', n: 'Cap. 8 · Torsión', visto: false, teoria: []}
    ],
    preguntas: L1.preguntas,
    clase: L1.ejemplos.map(e => ({...e, tema: 'prediseno', fuente: 'Material de clase, Cap. 5 parte 2', old: true})),
    lecciones: [LA.l26a6],
    examenes: [],
    tareas: L1.tarea,
    propuestos: [['prediseno', 61], ['prediseno', 62], ['prediseno', 63], ['prediseno', 64]]
  }
];
// Ejercicios propuestos: generados con semilla fija para que sean siempre los mismos
const OPTS_PROP = {11: {apoyo: 'vol', extra: 'lateral', forma: 'area'}, 12: {apoyo: 'sa', extra: 'techo', puntual: true}, 13: {apoyo: 'vol', forma: 'lineal', extra: 'ninguna', puntual: true},
  21: {modelo: 'hognestad', dato: 'acortamiento', acero: true}, 22: {modelo: 'todeschini', dato: 'carga'}, 31: {modo: 'resistencia'}, 32: {modo: 'segundo'}, 33: {modo: 'diseno', forma: 'rect'},
  41: {comp: true, neg: false}, 42: {comp: true, neg: true}, 51: {tipo: 'simple'}, 52: {tipo: 'doble'},
  61: {apoyo: 'sa', dir: 'vertical'}, 62: {apoyo: 'vol', dir: 'vertical'}, 63: {apoyo: 'vol', dir: 'horizontal'}, 64: {apoyo: 'sa', dir: 'horizontal'}};
for (const P of PARCIALES) P.prop = P.propuestos.map(([g, s]) => semilla(s * 7919, () => E.G[g](OPTS_PROP[s] || {})));
