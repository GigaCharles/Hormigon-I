// Material por lección. Para agregar una lección nueva, añade otro objeto al final del arreglo.
// "Todo el parcial" junta automáticamente la teoría, ejercicios, tareas y preguntas de todas.
const FUENTES = {
  t8: 'Cap. 05 Parte 02, pág. 74, Tabla 8 (ACI 318-19 9.3.1.1)',
  t6: 'Cap. 05 Parte 02, pág. 74, Tablas 6 y 7 (ACI 318-19 21.2.2)',
  asmin: 'Cap. 05 Parte 02, pág. 75 (ACI 318-19 9.6.1.2)',
  rec: 'Cap. 05 Parte 02, pág. 75, Tabla 9 (ACI 318-19 20.5.1.3)',
  sep: 'Cap. 05 Parte 02, pág. 75 (ACI 318-19 25.2)',
  pre: 'Formulario A2026, Prediseño',
  dir: 'Formulario A2026, Ecuaciones directas y método de tanteo (β1)',
  comb: 'Formulario A2026, Combinación de cargas',
  l06: 'Lección 06 A-2026 corregida por el profesor'
};

const LECCIONES = [
{
  id: 'l1',
  fecha: 'Martes 15 de diciembre de 2026',
  titulo: 'Prediseño de vigas y acero mínimo',
  resumen: 'Leer el sistema estructural, sacar Mu, fijar h y d, prediseñar As, revisar As mínimo y separación, y comprobar φMn ≥ Mu con ecuaciones directas.',
  teoria: [
    { t: 'Cómo plantear el ejercicio', src: 'Cap. 05 y formulario A2026', h: `
      <p>Lo más difícil suele ser el inicio. Antes de calcular, responde estas preguntas:</p>
      <ol>
        <li><b>¿Diseño o revisión?</b> Si me dan cargas y debo hallar h o As, es diseño (prediseño, As mín, verificación). Si me dan la sección con su acero y preguntan si resiste, es revisión (ecuaciones directas y φMn ≥ Mu).</li>
        <li><b>¿Cómo está apoyada?</b> Volado, simplemente apoyada o continua. Eso da la fórmula de Mu, la altura mínima y la cara donde va el acero.</li>
        <li><b>¿Hacia dónde actúa la carga?</b> Vertical u horizontal. La dimensión en la dirección de la carga es la h que trabaja.</li>
        <li><b>¿En qué unidades viene la carga?</b> Si viene en kg/m², multiplícala por el ancho tributario para tenerla en kg/m. Si viene ya mayorada (Qu), no se vuelve a mayorar.</li>
        <li><b>¿Qué me piden al final?</b> Prediseñar, comprobar, comparar casos o dibujar. Responde exactamente eso.</li>
      </ol>` },
    { t: 'Primero lee el sistema estructural', src: FUENTES.l06, h: `
      <p>Antes de calcular, identifica cómo está apoyada la viga y hacia dónde actúa la carga. Es lo que más descuenta el profe.</p>
      <ul>
        <li><b>Volado:</b> el momento máximo está en el empotramiento y es negativo. El acero principal va <b>arriba</b>, que es la cara a tensión.</li>
        <li><b>Simplemente apoyada:</b> momento máximo al centro, positivo; el acero va abajo.</li>
        <li><b>Dirección de la carga:</b> diseña para el eje en el que actúa la carga. Si la carga es horizontal, la "altura" que resiste es la dimensión horizontal de la sección. Dilo por escrito.</li>
        <li>No mezcles en una misma combinación cargas que actúan en direcciones distintas.</li>
      </ul>` },
    { t: 'Combinación de cargas y momento último', src: FUENTES.comb, h: `
      <p>Con carga muerta D y viva L, revisa las dos y usa la mayor:</p>
      <div class="f">qu = 1,4 D &nbsp;&nbsp;|&nbsp;&nbsp; qu = 1,2 D + 1,6 L</div>
      <table><thead><tr><th>Caso</th><th>Mu máximo</th></tr></thead><tbody>
        <tr><td>Volado, carga uniforme</td><td>qu L² / 2</td></tr>
        <tr><td>Volado, carga puntual en el extremo</td><td>Pu L</td></tr>
        <tr><td>Simplemente apoyada, carga uniforme</td><td>qu L² / 8</td></tr>
        <tr><td>Simplemente apoyada, puntual al centro</td><td>Pu L / 4</td></tr>
      </tbody></table>
      <p class="n">Si te dan una carga por m² (kg/m²), multiplícala por el ancho que carga la viga para tenerla en kg/m. Escribe siempre las unidades del momento (kg-cm, kg-m o T-m).</p>` },
    { t: 'Altura mínima (tabla ACI)', src: FUENTES.t8, h: `
      <p>Controla deflexiones. No está en el formulario: hay que saberla de memoria.</p>
      <table><thead><tr><th>Condición de apoyo</th><th>h mínima</th></tr></thead><tbody>
        <tr><td>Simplemente apoyada</td><td>L / 16</td></tr>
        <tr><td>Un extremo continuo</td><td>L / 18,5</td></tr>
        <tr><td>Ambos extremos continuos</td><td>L / 21</td></tr>
        <tr><td>En voladizo</td><td>L / 8</td></tr>
      </tbody></table>
      <p class="n">Válido para fy = 4200 kg/cm² y hormigón de peso normal. Redondea h hacia arriba a múltiplos de 5 cm y justifica el valor que adoptas: el profe escribe "¿Razón?" cuando se asume algo sin decir por qué. La h mínima no garantiza resistencia; eso lo compruebas con φMn ≥ Mu.</p>` },
    { t: 'Peralte efectivo d y recubrimiento', src: FUENTES.rec, h: `
      <div class="f">d = h − recubrimiento − φ estribo − φ varilla / 2</div>
      <table><thead><tr><th>Exposición</th><th>Recubrimiento</th></tr></thead><tbody>
        <tr><td>Construido contra el suelo</td><td>75 mm</td></tr>
        <tr><td>Intemperie o contacto con suelo, barras No. 19 a 57</td><td>50 mm</td></tr>
        <tr><td>Intemperie o contacto con suelo, No. 16 y menores</td><td>40 mm</td></tr>
        <tr><td>No expuesto: vigas y columnas</td><td>40 mm</td></tr>
        <tr><td>No expuesto: losas, viguetas y muros (No. 36 y menores)</td><td>20 mm</td></tr>
      </tbody></table>
      <p class="n">Dibuja el detalle de cómo obtuviste d. Si cambias el diámetro de la varilla después del prediseño, recalcula d.</p>` },
    { t: 'Prediseño del acero', src: FUENTES.pre, h: `
      <div class="f">As = Mu / (φ · fy · % · d) &nbsp;&nbsp; con % = 0,85 a 0,95</div>
      <ul>
        <li>Mu en kg-cm, fy en kg/cm² y d en cm: As sale en cm².</li>
        <li>Usa φ = 0,90 (se supone que el acero fluye). El % representa el brazo interno (d − a/2) / d.</li>
        <li>Escoge varillas cuya área sea <b>mayor o igual</b> al As de prediseño. Si quedas por debajo, lo más probable es que no cumpla.</li>
      </ul>
      <table><thead><tr><th>φ (mm)</th><th>10</th><th>12</th><th>14</th><th>16</th><th>18</th><th>20</th><th>22</th><th>25</th></tr></thead><tbody>
        <tr><td>Área (cm²)</td><td>0,79</td><td>1,13</td><td>1,54</td><td>2,01</td><td>2,54</td><td>3,14</td><td>3,80</td><td>4,91</td></tr>
      </tbody></table>` },
    { t: 'Acero mínimo a flexión', src: FUENTES.asmin, h: `
      <p>Se calculan las dos fórmulas y se toma <b>la mayor</b> (kg/cm²):</p>
      <div class="f">As mín = 0,80 √f'c · bw · d / fy &nbsp;&nbsp;|&nbsp;&nbsp; As mín = 14 · bw · d / fy</div>
      <ul>
        <li>Las dos son iguales cuando 0,80 √f'c = 14, es decir, f'c ≈ 306 kg/cm².</li>
        <li>Con f'c menor a 306 manda la de 14/fy; con f'c mayor manda la de la raíz.</li>
        <li>El profe pide escribir ambas aunque una sea obviamente menor.</li>
        <li>Viga T estáticamente determinada con el ala a tracción: bw = menor de bf y 2bw.</li>
      </ul>` },
    { t: 'Separación entre varillas', src: FUENTES.sep, h: `
      <p>Separación libre mínima en una capa: <b>el mayor</b> de 25 mm, db y 4/3 del tamaño máximo del agregado. Entre capas: 25 mm.</p>
      <div class="f">s libre = (b − 2·rec − 2·φ estribo − n·db) / (n − 1)</div>` },
    { t: 'Comprobación con ecuaciones directas', src: FUENTES.dir, h: `
      <p>Viga rectangular con acero a tensión que fluye (subreforzada):</p>
      <div class="f">ρ = As / (b d) &nbsp;→&nbsp; ω = ρ fy / f'c &nbsp;→&nbsp; Mn = b d² f'c ω (1 − 0,59 ω)</div>
      <div class="f">a = As fy / (0,85 f'c b) &nbsp;→&nbsp; c = a / β1 &nbsp;→&nbsp; εt = 0,003 (d − c) / c</div>
      <ul>
        <li>β1 = 0,85 − 0,05 (f'c − 280)/70, entre 0,65 y 0,85. Para f'c ≤ 280, β1 = 0,85.</li>
        <li>Si εt ≥ εy = 0,002 el acero fluye y las ecuaciones directas valen.</li>
      </ul>` },
    { t: 'Factor de reducción φ según εt', src: FUENTES.t6, h: `
      <p>Tampoco está en el formulario.</p>
      <table><thead><tr><th>Deformación εt</th><th>Sección</th><th>φ (estribos)</th></tr></thead><tbody>
        <tr><td>εt ≤ εy (0,002)</td><td>Controlada por compresión</td><td>0,65</td></tr>
        <tr><td>0,002 &lt; εt &lt; 0,005</td><td>Transición</td><td>0,65 + 0,25 (εt − 0,002) / 0,003</td></tr>
        <tr><td>εt ≥ 0,005</td><td>Controlada por tracción</td><td>0,90</td></tr>
      </tbody></table>
      <p class="n">Cierra siempre con φMn ≥ Mu y escribe "cumple" o "no cumple".</p>` },
    { t: 'Lo que más descuenta el profe', src: FUENTES.l06, h: `
      <ul>
        <li>Usar qu L²/8 en un volado, o poner el acero abajo.</li>
        <li>Momentos y áreas sin unidades ("unidades de momento siempre").</li>
        <li>Cambiar la geometría que da el enunciado.</li>
        <li>Calcular solo una de las fórmulas de As mínimo.</li>
        <li>Asumir valores sin justificarlos ("¿Razón?").</li>
        <li>Cuando piden "comparar y comentar", no escribir la conclusión. Vale puntos y debe salir de tus números.</li>
        <li>Reutilizar un valor calculado con otro f'c en el caso siguiente.</li>
      </ul>` }
  ],
  ejemplos: [
  {
    t: 'Viga simplemente apoyada',
    nivel: 'Tipo clase',
    enunciado: `Una viga simplemente apoyada de <b>5,50 m</b> de luz y ancho <b>b = 25 cm</b> soporta una carga muerta <b>D = 1,50 T/m</b> (incluye peso propio) y una carga viva <b>L = 1,00 T/m</b>. f'c = 240 kg/cm², fy = 4200 kg/cm², estribo φ10, viga no expuesta. Prediseñe la altura y el acero, y compruebe que la viga resiste.`,
    pasos: [
      { t: 'Plantear: qué me piden y qué tengo', por: 'Antes de cualquier fórmula identifica tres cosas: es un problema de <b>diseño</b> (me dan cargas y debo hallar h y As), la viga está <b>simplemente apoyada</b> y la carga es <b>vertical y uniforme</b>. Con eso ya sé que el momento máximo está al centro, es positivo y tracciona la cara inferior.',
        h: 'Diseño · simplemente apoyada · carga uniforme vertical → acero abajo.', fig: ['viga', {tipo: 'sa', L: '5,50 m', w: 'D = 1,50 T/m · L = 1,00 T/m'}] },
      { t: 'Mayorar las cargas', por: 'La resistencia se compara con cargas mayoradas. Con D y L se revisan las dos combinaciones del formulario y se usa la mayor, porque la viga debe resistir la peor.',
        h: '1,4 D = 1,4 (1,50) = 2,10 T/m<br>1,2 D + 1,6 L = 1,2 (1,50) + 1,6 (1,00) = 3,40 T/m<br>Manda <b>qu = 3,40 T/m</b>.' },
      { t: 'Momento último', por: 'Para simplemente apoyada con carga uniforme el momento máximo está al centro y vale qu L²/8. Pásalo a kg-cm desde ya, porque las fórmulas de acero usan kg y cm.',
        h: 'Mu = 3,40 (5,50)² / 8 = <b>12,86 T-m</b> = 1 285 625 kg-cm', fig: ['momento', {tipo: 'sa', M: 'Mu = 12,86 T-m'}] },
      { t: 'Altura mínima', por: 'La tabla ACI da la altura que evita calcular deflexiones. Para simplemente apoyada es L/16. Es un mínimo: se redondea hacia arriba y conviene dejar margen porque no asegura resistencia.',
        h: 'h mín = 550 / 16 = 34,4 cm → adopto <b>h = 50 cm</b> (múltiplo de 5 y margen para la resistencia; con 45 cm la viga cumple por muy poco).' },
      { t: 'Peralte efectivo d', por: 'd es la distancia de la fibra más comprimida al centro del acero a tensión. Como el acero va abajo, se resta el recubrimiento, el estribo y medio diámetro de la varilla. Aún no sé la varilla, así que supongo φ16 y luego corrijo.',
        h: 'd = 50 − 4 − 1,0 − 1,6/2 = <b>44,2 cm</b>', fig: ['seccion', {b: 25, h: 50, bot: [3, 20], top: [2, 10], nota: "d supuesto = 44,2 cm"}] },
      { t: 'Prediseño del acero', por: 'La fórmula de prediseño sale de Mu = φ As fy (brazo). El brazo real (d − a/2) aún no se conoce, así que se aproxima como un % de d, entre 0,85 y 0,95. Uso 0,90.',
        h: 'As = 1 285 625 / (0,90 × 4200 × 0,90 × 44,2) = <b>8,55 cm²</b>' },
      { t: 'Elegir varillas que quepan', por: 'El área elegida debe ser mayor o igual a la de prediseño y las varillas deben caber en el ancho con la separación libre mínima (mayor de 2,5 cm y db).',
        h: '3φ18 = 7,62 cm² queda corto.<br>5φ16 = 10,00 cm² no cabe: s = (25 − 8 − 2 − 8)/4 = 1,75 cm &lt; 2,5 cm.<br>Uso <b>3φ20 = 9,42 cm²</b>: s = (25 − 8 − 2 − 6)/2 = 4,5 cm, cumple.<br>Corrijo d = 50 − 4 − 1,0 − 1,0 = <b>44,0 cm</b>.' },
      { t: 'Acero mínimo', por: 'El As mínimo evita que la viga falle de forma frágil al fisurarse. Se calculan las dos fórmulas y se toma la mayor; con f\'c menor a 306 manda la de 14/fy.',
        h: '0,80 √240 × 25 × 44,0 / 4200 = 3,25 cm²<br>14 × 25 × 44,0 / 4200 = 3,67 cm²<br>As mín = 3,67 cm² ≤ 9,42 cm², <b>cumple</b>.' },
      { t: 'Resistencia nominal con ecuaciones directas', por: 'Ahora que el acero es conocido, se revisa la sección. Para viga rectangular simplemente armada y subreforzada el formulario da Mn en función de ω, que mide cuánto acero hay respecto al hormigón.',
        h: 'ρ = 9,42 / (25 × 44,0) = 0,0086 → ω = 0,0086 × 4200 / 240 = 0,1499<br>Mn = 25 (44,0)² (240)(0,1499)(1 − 0,59 × 0,1499) = 1 587 621 kg-cm = <b>15,88 T-m</b>' },
      { t: 'Revisar que el acero fluye y hallar φ', por: 'Las ecuaciones directas suponen que el acero fluye y φ depende de cuánto se deforma ese acero. Se halla a (bloque de compresión), luego c = a/β1 y por triángulos semejantes εt.',
        h: 'a = 9,42 × 4200 / (0,85 × 240 × 25) = 7,76 cm; β1 = 0,85 → c = 9,13 cm<br>εt = 0,003 (44,0 − 9,13) / 9,13 = 0,0115 ≥ 0,005 → <b>φ = 0,90</b>', fig: ['esfuerzos', {h: 50, d: 44, c: 9.13, a: 7.76, et: '0,0115'}] },
      { t: 'Comparar con la demanda', por: 'El último paso responde la pregunta del ejercicio: la resistencia de diseño debe ser al menos el momento último.',
        h: 'φMn = 0,90 × 15,88 = <b>14,29 T-m ≥ Mu = 12,86 T-m, cumple</b> (11 % de margen).' }
    ],
    conclusion: 'Sección 25 × 50 cm con 3φ20 inferiores y estribos φ10. Al adoptar más altura que la mínima, el acero necesario baja y la viga queda con margen.'
  },
  {
    t: 'Viga en volado',
    nivel: 'Tipo clase',
    enunciado: `Una viga en volado de <b>2,50 m</b> y ancho <b>b = 30 cm</b> soporta <b>D = 1,20 T/m</b> (incluye peso propio) y <b>L = 0,80 T/m</b>. f'c = 280 kg/cm², fy = 4200 kg/cm², estribo φ10, viga no expuesta. Prediseñe la altura y el acero, y compruebe que resiste.`,
    pasos: [
      { t: 'Plantear', por: 'Es <b>diseño</b> y la viga es un <b>volado</b>. En un volado el momento máximo está en el empotramiento, es negativo y tracciona la cara <b>superior</b>. Este es el punto donde más se equivocan: el acero principal va arriba y el momento es qu L²/2, no qu L²/8.',
        h: 'Diseño · volado · carga uniforme vertical → acero arriba.', fig: ['viga', {tipo: 'vol', L: '2,50 m', w: 'D = 1,20 T/m · L = 0,80 T/m'}] },
      { t: 'Mayorar las cargas', por: 'Se revisan las dos combinaciones y se toma la mayor.',
        h: '1,4 D = 1,68 T/m · 1,2 D + 1,6 L = 1,44 + 1,28 = <b>2,72 T/m</b>' },
      { t: 'Momento último', por: 'En el empotramiento el momento es la carga total (qu L) por su brazo hasta el apoyo (L/2), es decir qu L²/2.',
        h: 'Mu = 2,72 (2,50)² / 2 = <b>8,50 T-m</b> = 850 000 kg-cm', fig: ['momento', {tipo: 'vol', M: 'Mu = −8,50 T-m'}] },
      { t: 'Altura mínima', por: 'Para voladizo la tabla pide L/8, más exigente que en vigas apoyadas porque un volado se deforma mucho más.',
        h: 'h mín = 250 / 8 = 31,25 cm → adopto <b>h = 40 cm</b>.' },
      { t: 'Peralte efectivo', por: 'Como el acero está arriba, d se mide desde la fibra inferior (la comprimida) hasta el centro de las varillas superiores. La cuenta es la misma: h menos recubrimiento, estribo y medio diámetro.',
        h: 'Con φ16 supuesto: d = 40 − 4 − 1,0 − 0,8 = <b>34,2 cm</b>' },
      { t: 'Prediseño y varillas', por: 'Se aplica la fórmula y se elige un área igual o mayor. Si cambia el diámetro se corrige d.',
        h: 'As = 850 000 / (0,90 × 4200 × 0,90 × 34,2) = 7,31 cm²<br>3φ16 = 6,03 cm² no alcanza → <b>3φ18 = 7,62 cm²</b>, d = 40 − 4 − 1 − 0,9 = <b>34,1 cm</b><br>s = (30 − 8 − 2 − 5,4)/2 = 7,3 cm, cumple.', fig: ['seccion', {b: 30, h: 40, top: [3, 18], bot: [2, 10], nota: "3φ18 arriba (tensión) · d = 34,1 cm"}] },
      { t: 'Acero mínimo', por: 'Mismas dos fórmulas; con f\'c = 280 todavía manda la de 14/fy.',
        h: '0,80 √280 × 30 × 34,1 / 4200 = 3,26 cm² · 14 × 30 × 34,1 / 4200 = 3,41 cm² → 3,41 ≤ 7,62, <b>cumple</b>.' },
      { t: 'Resistencia y φ', por: 'Se revisa con ecuaciones directas. El bloque de compresión ahora está abajo, pero las fórmulas no cambian.',
        h: 'ρ = 0,00745 · ω = 0,1117 · Mn = 30 (34,1)² (280)(0,1117)(1 − 0,066) = <b>10,19 T-m</b><br>a = 4,48 cm · c = 5,27 cm · εt = 0,003 (34,1 − 5,27)/5,27 = 0,0164 → φ = 0,90', fig: ['esfuerzos', {h: 40, d: 34.1, c: 5.27, a: 4.48, et: '0,0164', inv: true}] },
      { t: 'Comparar con la demanda', por: 'Cierra la pregunta.',
        h: 'φMn = 0,90 × 10,19 = <b>9,17 T-m ≥ 8,50 T-m, cumple</b>.' }
    ],
    conclusion: 'Sección 30 × 40 cm con 3φ18 superiores y estribos φ10. Las dos varillas inferiores solo sujetan los estribos.'
  },
  {
    t: 'Viga que sostiene una valla',
    nivel: 'Tipo lección',
    enunciado: `Una valla publicitaria de <b>2,50 m</b> de alto se apoya sobre una viga en volado de <b>3,00 m</b>, empotrada en una columna. La viga mide <b>25 cm de alto por 50 cm de ancho</b>. La presión de viento última sobre la valla es <b>Qu = 120 kg/m²</b> (ya mayorada). f'c = 280 kg/cm², fy = 4200 kg/cm², estribo φ10, recubrimiento 4 cm. Prediseñe el acero que resiste el viento y compruebe la sección.`,
    pasos: [
      { t: 'Plantear: hacia dónde actúa la carga', por: 'Aquí está la trampa. El viento empuja la valla en dirección <b>horizontal</b>, así que la viga se flexiona en el plano horizontal (se ve en planta). La dimensión que trabaja como "altura" es la que está en la dirección de la carga: los <b>50 cm</b>. El "ancho" b es la otra dimensión: <b>25 cm</b>. Hay que decirlo por escrito.',
        h: 'Diseño · volado · carga horizontal → flexión en el eje débil: h = 50 cm, b = 25 cm.', fig: ['valla', {}] },
      { t: 'Pasar la presión a carga por metro', por: 'La presión está en kg/m² sobre la valla. Cada metro de viga recibe el viento de una franja de 1 m de largo por 2,50 m de alto. Por eso se multiplica por la altura de la valla (el "ancho tributario").',
        h: 'wu = 120 kg/m² × 2,50 m = <b>300 kg/m</b>' },
      { t: 'Momento último', por: 'Sigue siendo un volado, ahora visto en planta. No se suma el peso propio: actúa en vertical y flexiona el otro eje, así que se revisa aparte.',
        h: 'Mu = 300 (3,00)² / 2 = 1350 kg-m = <b>1,35 T-m</b> = 135 000 kg-cm', fig: ['viga', {tipo: 'vol', L: '3,00 m', w: 'wu = 300 kg/m (horizontal)', planta: true}] },
      { t: 'Altura mínima en la dirección de la flexión', por: 'Se compara la tabla con la dimensión que flexiona, los 50 cm.',
        h: 'h mín = 300 / 8 = 37,5 cm ≤ 50 cm, cumple.' },
      { t: 'Peralte efectivo', por: 'd se mide en la dirección de la carga, desde la cara lateral comprimida hasta el acero de la cara contraria.',
        h: 'Con φ16: d = 50 − 4 − 1,0 − 0,8 = <b>44,2 cm</b>', fig: ['seccion', {b: 25, h: 50, rot: true, nota: "h = 50 cm en la dirección del viento"}] },
      { t: 'Prediseño del acero', por: 'Misma fórmula de siempre, con los valores del eje que trabaja.',
        h: 'As = 135 000 / (0,90 × 4200 × 0,90 × 44,2) = <b>0,90 cm²</b>' },
      { t: 'Acero mínimo: aquí manda', por: 'El momento es pequeño para una sección tan grande, así que el prediseño queda por debajo del mínimo. Cuando pasa eso se coloca el As mínimo, nunca el de prediseño.',
        h: '0,80 √280 × 25 × 44,2 / 4200 = 3,52 cm² · 14 × 25 × 44,2 / 4200 = 3,68 cm²<br>As mín = 3,68 cm² &gt; 0,90 cm² → se diseña con <b>3,68 cm²</b>: <b>2φ16 = 4,00 cm²</b>.' },
      { t: 'Revisar la sección', por: 'Se comprueba con ecuaciones directas como cualquier viga, usando b = 25 cm y d = 44,2 cm.',
        h: 'ρ = 4,00 / (25 × 44,2) = 0,0036 · ω = 0,0543 · Mn = <b>7,19 T-m</b><br>a = 2,82 cm · c = 3,32 cm · εt = 0,0369 → φ = 0,90<br>φMn = <b>6,47 T-m ≥ 1,35 T-m, cumple</b>.', fig: ['esfuerzos', {h: 50, d: 44.2, c: 3.32, a: 2.82, et: '0,0369', lat: true}] },
      { t: 'Ojo con el sentido del viento', por: 'El viento puede soplar desde cualquiera de los dos lados, así que la cara traccionada cambia. Por eso se coloca el mismo acero en las dos caras laterales.',
        h: '2φ16 en cada cara lateral de la viga.' }
    ],
    conclusion: 'El planteamiento decide el ejercicio: identificar que la carga es horizontal, usar h = 50 cm y b = 25 cm, convertir kg/m² a kg/m con la altura de la valla y notar que manda el As mínimo.'
  }
  ],
  tarea: [
    { t: 'Combinación', e: `D = 1,80 T/m y L = 1,10 T/m. ¿Cuánto vale qu?`, r: `1,4 D = 2,52 T/m; 1,2 D + 1,6 L = 3,92 T/m → <b>qu = 3,92 T/m</b>.` },
    { t: 'De kg/m² a kg/m', e: `Una viga recibe la carga de una losa de 650 kg/m² con ancho tributario de 3,50 m. ¿Cuál es la carga sobre la viga?`, r: `650 × 3,50 = <b>2275 kg/m = 2,28 T/m</b>.` },
    { t: 'Momento de un volado', e: `Volado de 2,20 m con qu = 3,00 T/m. Halle Mu.`, r: `Mu = 3,00 (2,20)² / 2 = <b>7,26 T-m</b>.` },
    { t: 'Momento de una viga apoyada', e: `Viga simplemente apoyada de 6,40 m con qu = 2,50 T/m. Halle Mu.`, r: `Mu = 2,50 (6,40)² / 8 = <b>12,80 T-m</b>.` },
    { t: 'Altura mínima', e: `Halle h mínima para: a) simplemente apoyada de 7,00 m; b) volado de 2,60 m; c) ambos extremos continuos de 6,30 m.`, r: `a) 700/16 = 43,75 → 45 cm. b) 260/8 = 32,5 → 35 cm. c) 630/21 = <b>30 cm</b>.` },
    { t: 'Peralte efectivo', e: `h = 50 cm, recubrimiento 4 cm, estribo φ10, varilla φ20. Halle d.`, r: `d = 50 − 4 − 1,0 − 1,0 = <b>44 cm</b>.` },
    { t: 'Prediseño', e: `Mu = 10 T-m, d = 44 cm, fy = 4200 kg/cm², % = 0,90. Halle As.`, r: `As = 1 000 000 / (0,90 × 4200 × 0,90 × 44) = <b>6,68 cm²</b>.` },
    { t: 'As mínimo con f\'c bajo', e: `b = 25 cm, d = 40 cm, f'c = 210 kg/cm². Halle As mín.`, r: `0,80 √210 × 25 × 40 / 4200 = 2,76; 14 × 25 × 40 / 4200 = 3,33 → <b>3,33 cm²</b>.` },
    { t: 'As mínimo con f\'c alto', e: `b = 30 cm, d = 45 cm, f'c = 350 kg/cm². Halle As mín.`, r: `0,80 √350 × 30 × 45 / 4200 = 4,81; 14 × 30 × 45 / 4200 = 4,50 → <b>4,81 cm²</b> (manda la raíz).` },
    { t: 'Elegir varillas', e: `Se necesitan 8,30 cm² en una viga de b = 30 cm (rec. 4 cm, estribo φ10). Proponga varillas y revise la separación.`, r: `3φ20 = 9,42 cm²; s = (30 − 8 − 2 − 6)/2 = <b>7 cm ≥ 2,5 cm</b>, cumple.` },
    { t: 'Bloque de compresión', e: `As = 7,60 cm², f'c = 280 kg/cm², b = 30 cm. Halle a y c.`, r: `a = 7,60 × 4200 / (0,85 × 280 × 30) = <b>4,47 cm</b>; c = 4,47 / 0,85 = <b>5,26 cm</b>.` },
    { t: 'β1', e: `Halle β1 para f'c = 320 y 420 kg/cm².`, r: `320: 0,85 − 0,05 (40/70) = <b>0,821</b>. 420: 0,85 − 0,05 (140/70) = <b>0,75</b>.` },
    { t: 'Deformación y φ', e: `d = 40 cm y c = 8 cm. Halle εt y φ.`, r: `εt = 0,003 (40 − 8)/8 = 0,012 ≥ 0,005 → <b>φ = 0,90</b>.` },
    { t: 'φ en transición', e: `εt = 0,0035 con fy = 4200 kg/cm². Halle φ.`, r: `φ = 0,65 + 0,25 (0,0035 − 0,002)/0,003 = <b>0,775</b>.` },
    { t: '¿Cumple?', e: `Una viga tiene φMn = 11,20 T-m y Mu = 11,90 T-m. ¿Cumple? ¿Qué cambiarías?`, r: `<b>No cumple</b> (11,20 &lt; 11,90). Aumentar As o la altura, si el enunciado lo permite.` }
  ],
  preguntas: [
    { q: 'Seleccione la incorrecta sobre la altura mínima de vigas no preesforzadas (fy = 4200 kg/cm²).',
      o: ['Simplemente apoyada: L/16', 'Un extremo continuo: L/18,5', 'Ambos extremos continuos: L/21', 'En voladizo: L/10'], a: 3,
      f: 'Para voladizo la tabla da L/8.', s: FUENTES.t8 },
    { q: 'Verdadero o falso: en una viga en volado con carga vertical el acero principal a flexión va en la cara inferior.',
      o: ['Verdadero', 'Falso'], a: 1,
      f: 'En un volado el momento es negativo y la cara traccionada es la superior.', s: 'Cap. 05, flexión en vigas' },
    { q: 'Seleccione la incorrecta sobre el momento máximo.',
      o: ['Volado con carga uniforme: qu L²/2', 'Simplemente apoyada con carga uniforme: qu L²/8', 'Volado con carga puntual en el extremo: Pu L', 'Simplemente apoyada con carga puntual al centro: Pu L/2'], a: 3,
      f: 'Con carga puntual al centro de una viga simplemente apoyada, Mu = Pu L/4.', s: 'Estática de vigas (base del cálculo de Mu)' },
    { q: 'Viga de 30 cm de ancho, d = 50 cm, f\'c = 350 kg/cm², fy = 4200 kg/cm². ¿Cuál es el As mínimo?',
      o: ['5,00 cm²', '5,35 cm²', '4,78 cm²', '10,35 cm²'], a: 1,
      f: '0,80 √350 × 30 × 50 / 4200 = 5,35 cm² y 14 × 30 × 50 / 4200 = 5,00 cm². Se toma el mayor, no la suma.', s: FUENTES.asmin },
    { q: 'Verdadero o falso: con f\'c = 240 kg/cm² manda la fórmula 14 bw d / fy del acero mínimo.',
      o: ['Verdadero', 'Falso'], a: 0,
      f: 'Para f\'c menor a unos 306 kg/cm², 0,80 √f\'c es menor que 14.', s: FUENTES.asmin },
    { q: 'Caso: el prediseño te da As = 0,90 cm² y el As mínimo es 3,68 cm². ¿Qué colocas?',
      o: ['0,90 cm², porque es lo que pide el momento', 'El promedio de los dos', 'Al menos 3,68 cm²', 'Nada, el hormigón resiste solo'], a: 2,
      f: 'Si el prediseño queda bajo el mínimo, manda el As mínimo.', s: FUENTES.asmin },
    { q: 'Caso: una viga en volado sostiene una valla y el viento la empuja horizontalmente. La viga mide 25 cm de alto y 50 cm de ancho. ¿Qué dimensión usas como h para la flexión por viento?',
      o: ['25 cm, porque es la altura del dibujo', '50 cm, porque es la dimensión en la dirección de la carga', 'El promedio, 37,5 cm', 'Cualquiera, da lo mismo'], a: 1,
      f: 'La dimensión que trabaja como altura es la que está en la dirección de la carga. El otro lado es b.', s: 'Cap. 05, flexión en vigas' },
    { q: 'Caso: en ese mismo problema, ¿sumas el peso propio de la viga a la carga de viento para sacar Mu?',
      o: ['Sí, siempre se suma todo', 'No, actúan en direcciones distintas y flexionan ejes distintos', 'Solo si el peso propio es mayor', 'Sí, mayorado por 1,4'], a: 1,
      f: 'El peso propio es vertical y el viento horizontal. Cada uno se revisa en su eje.', s: FUENTES.comb },
    { q: 'Caso: te dan una carga de 500 kg/m² sobre una losa y la viga recibe un ancho tributario de 4 m. ¿Qué haces primero?',
      o: ['Uso 500 directamente como qu', 'Multiplico 500 × 4 = 2000 kg/m y luego mayoro según el tipo de carga', 'Divido 500 / 4', 'Multiplico por la luz de la viga'], a: 1,
      f: 'La viga necesita carga por metro lineal: presión por ancho tributario.', s: FUENTES.comb },
    { q: 'Caso: te dan una viga con su sección, su acero y Mu, y preguntan si cumple. ¿Qué procedimiento sigues?',
      o: ['Prediseño As = Mu/(φ fy % d)', 'Ecuaciones directas: Mn, luego a, c, εt y φ, y comparo φMn con Mu', 'Solo reviso la altura mínima', 'Solo reviso el As mínimo'], a: 1,
      f: 'Es una revisión: el acero ya está dado, se calcula la resistencia y se compara.', s: FUENTES.dir },
    { q: 'Seleccione la incorrecta sobre el prediseño As = Mu / (φ fy % d).',
      o: ['El % va de 0,85 a 0,95', 'Con Mu en kg-cm y d en cm, As sale en cm²', 'Se usa φ = 0,90 suponiendo que el acero fluye', 'Si las varillas elegidas dan un poco menos que el As de prediseño, la sección siempre cumple'], a: 3,
      f: 'El prediseño es una estimación. Quedar por debajo suele terminar en φMn < Mu.', s: FUENTES.pre },
    { q: 'Seleccione la incorrecta sobre el recubrimiento especificado.',
      o: ['Viga no expuesta a la intemperie: 40 mm', 'Elemento construido contra el suelo: 50 mm', 'Losa no expuesta con barras No. 36 o menores: 20 mm', 'Expuesto a la intemperie con barras No. 19 a 57: 50 mm'], a: 1,
      f: 'Construido contra el suelo: 75 mm.', s: FUENTES.rec },
    { q: 'Caso: necesitas 10 cm² en una viga de 25 cm (rec. 4, estribo φ10) y propones 5φ16. ¿Qué pasa?',
      o: ['Cumple, el área alcanza', 'No caben en una capa: s = 1,75 cm < 2,5 cm', 'Hay que subir f\'c', 'Hay que bajar el recubrimiento'], a: 1,
      f: 's = (25 − 8 − 2 − 5×1,6)/4 = 1,75 cm. Se buscan menos varillas más gruesas o dos capas.', s: FUENTES.sep },
    { q: 'Con fy = 4200 kg/cm², una sección tiene εt = 0,003. ¿Cuánto vale φ?',
      o: ['0,90', '0,65', '0,73', '0,80'], a: 2,
      f: 'Transición: φ = 0,65 + 0,25 (0,001)/0,003 = 0,733.', s: FUENTES.t6 },
    { q: '¿Cuánto vale β1 para f\'c = 350 kg/cm²?',
      o: ['0,85', '0,80', '0,75', '0,65'], a: 1,
      f: 'β1 = 0,85 − 0,05 (70)/70 = 0,80.', s: FUENTES.dir },
    { q: 'Caso: una viga tiene φMn = 9,19 T-m y Mu = 8,50 T-m. ¿Qué concluyes?',
      o: ['Cumple', 'No cumple', 'Falta compararla con Mn sin φ', 'Depende del As mínimo'], a: 0,
      f: 'φMn ≥ Mu: cumple.', s: FUENTES.dir },
    { q: 'Caso: con el mismo acero comparas f\'c = 210, 280 y 350. ¿Qué conclusión es la correcta?',
      o: ['Mn sube en la misma proporción que f\'c', 'Mn sube poco, porque en una sección subreforzada manda el acero', 'Mn baja porque β1 disminuye', 'Mn no depende de f\'c'], a: 1,
      f: 'La fuerza la limita As fy; más f\'c solo alarga un poco el brazo.', s: FUENTES.dir },
    { q: 'Seleccione la incorrecta sobre las ecuaciones directas de viga rectangular simplemente armada.',
      o: ['ω = ρ fy / f\'c', 'Mn = b d² f\'c ω (1 − 0,59 ω)', 'Suponen que el acero a tensión fluye', 'Sirven para secciones sobrerreforzadas en las que el acero no fluye'], a: 3,
      f: 'Son para secciones subreforzadas. Si el acero no fluye se usa el método de tanteo.', s: FUENTES.dir },
    { q: 'Verdadero o falso: cumplir la altura mínima de la tabla garantiza que la viga resiste el momento último.',
      o: ['Verdadero', 'Falso'], a: 1,
      f: 'La altura mínima controla deflexiones; la resistencia se comprueba con φMn ≥ Mu.', s: FUENTES.t8 }
  ]
}
];
