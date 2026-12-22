// Solo geometría y pistas JSON v2 para Episodio 04 (Cómo conocer los mundos superiores — Rudolf Steiner).
// El único dibujante es drawPulse.

function buildLotusPath(petals, outer = 48, inner = 14) {
  const cx = 50;
  const cy = 50;
  const parts = [];
  const halfStep = (Math.PI / petals) * 0.72;
  for (let k = 0; k < petals; k++) {
    const a = (k * 2 * Math.PI) / petals - Math.PI / 2;
    const x0 = cx + inner * Math.cos(a - halfStep * 0.55);
    const y0 = cy + inner * Math.sin(a - halfStep * 0.55);
    const x1 = cx + inner * Math.cos(a + halfStep * 0.55);
    const y1 = cy + inner * Math.sin(a + halfStep * 0.55);
    const tipX = cx + outer * Math.cos(a);
    const tipY = cy + outer * Math.sin(a);
    const c1X = cx + (outer * 0.72) * Math.cos(a - halfStep);
    const c1Y = cy + (outer * 0.72) * Math.sin(a - halfStep);
    const c2X = cx + (outer * 0.72) * Math.cos(a + halfStep);
    const c2Y = cy + (outer * 0.72) * Math.sin(a + halfStep);
    parts.push(
      `M${x0.toFixed(1)} ${y0.toFixed(1)} Q${c1X.toFixed(1)} ${c1Y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q${c2X.toFixed(1)} ${c2Y.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`,
    );
  }
  // Anillo interior del loto
  const ringPts = [];
  for (let k = 0; k <= 24; k++) {
    const a = (k * 2 * Math.PI) / 24;
    const x = (cx + inner * Math.cos(a)).toFixed(1);
    const y = (cy + inner * Math.sin(a)).toFixed(1);
    ringPts.push((k === 0 ? 'M' : 'L') + x + ' ' + y);
  }
  parts.push(ringPts.join(' ') + ' Z');
  return parts.join(' ');
}

export const paths = {
  puerta:
    'M0 120 H140 M20 120 V10 H120 V120 M34 120 V24 H106 V120 M70 24 V120',
  puerta_abierta:
    'M0 120 H150 M18 120 V10 H132 V120 M32 120 V22 H60 L50 112 M118 120 V22 H90 L100 112 M75 26 V116',
  reloj:
    'M50 4 C76 4 96 24 96 50 C96 76 76 96 50 96 C24 96 4 76 4 50 C4 24 24 4 50 4 Z M50 14 V22 M86 50 H78 M50 86 V78 M14 50 H22 M50 50 V22 M50 50 L68 38',
  balanza:
    'M50 12 V96 M24 96 H76 M16 30 H84 M16 30 L6 62 H26 Z M84 30 L74 62 H94 Z',
  brote:
    'M50 100 Q58 50 24 24 M50 70 Q2 70 2 14 Q60 14 50 70 M50 82 Q98 82 98 36 Q54 36 50 82 L82 52',
  marchita:
    'M50 100 Q46 58 64 36 Q78 24 88 42 M54 66 Q24 62 18 82 Q44 82 54 66 M60 48 Q86 56 84 74',
  piedra:
    'M4 64 L22 24 L66 12 L98 50 L70 86 L22 88 Z M4 64 L40 52 L66 12 M40 52 L70 86 M40 52 L98 50',
  ciervo:
    'M6 45 L60 46 L77 21 L84 24 L98 29 L94 35 L84 35 L73 64 L66 68 L68 99 H63 L54 67 L28 65 L17 80 L19 99 H14 L9 80 L15 63 Z M78 23 L64 12 L63 1 M68 15 L57 12 M81 21 L88 9 L86 1 M88 9 L98 4',
  fuego:
    'M50 2 C84 30 38 42 82 28 C116 104 30 124 12 76 Q2 56 20 34 Q24 54 38 46 Q56 32 50 2 Z M50 96 Q30 78 54 56 Q74 80 50 96 Z',
  olas:
    'M0 30 Q25 12 50 30 Q75 48 100 30 Q125 12 150 30 Q175 48 200 30 M0 56 Q25 38 50 56 Q75 74 100 56 Q125 38 150 56 Q175 74 200 56 M0 82 Q25 64 50 82 Q75 100 100 82 Q125 64 150 82 Q175 100 200 82',
  viento:
    'M6 34 H126 C144 34 148 14 132 14 C118 14 118 28 128 30 M16 60 H156 C174 60 176 40 160 40 C148 40 148 52 156 54 M26 84 H110 C124 84 126 100 112 100 C100 100 100 90 108 88',
  escritura:
    'M12 20 L38 6 L64 20 L38 34 Z M82 8 V34 M70 20 H94 M16 62 Q40 44 64 62 Q88 80 112 62 M24 90 L42 74 L60 90 M78 76 C94 76 94 94 78 94 C62 94 62 76 78 76 Z',
  loto16: buildLotusPath(16, 48, 15),
  loto12: buildLotusPath(12, 48, 15),
  loto10: buildLotusPath(10, 48, 15),
  loto6: buildLotusPath(6, 48, 15),
  cama: 'M0 70 H160 M10 70 V42 H22 V56 H148 V48 H158 V70 M24 52 H56 V56 H24 Z',
  fragmento: 'M10 18 L52 4 L72 34 L36 62 L6 46 Z',
  triada: 'M50 8 L94 86 H6 Z M50 8 V58 M94 86 L50 58 M6 86 L50 58',
  vector: 'M10 50 H92 M72 32 L92 50 L72 68',
  umbral_menor:
    'M0 110 H120 M14 110 V46 C14 -6 106 -6 106 46 V110 M28 110 V46 C28 10 92 10 92 46 V110 M8 56 H32 M88 56 H112',
  umbral_mayor:
    'M0 120 H180 M12 120 V48 C12 -14 168 -14 168 48 V120 M28 120 V48 C28 4 152 4 152 48 V120 M46 120 V52 C46 22 134 22 134 52 V120',
  bifurcacion:
    'M90 115 V66 M90 66 Q88 46 28 18 M28 18 L44 14 M28 18 L34 34 M90 66 Q92 46 152 18 M152 18 L136 14 M152 18 L146 34',
  estrella: 'M50 0 Q52 45 100 50 Q52 55 50 100 Q48 55 0 50 Q48 45 50 0 Z',
  camino: 'M0 85 C155 93 9 23 100 0 M60 85 C156 76 40 22 100 0',
};

const EXACT_WAVE = new Set(['circle', 'puerta', 'puerta_abierta', 'triada', 'loto16', 'loto12', 'loto10', 'loto6']);

export function stage(i, motif, start, end) {
  const out = [];
  const time = (p) => (p === 1 ? end : start + (end - start) * p);

  function put(symbol, x = 640, y = 289, size = 155, opts = {}) {
    const {
      from = 0,
      to = 1,
      dx = 0,
      dy = 0,
      chakra = 'austral',
      text,
      turn = 0,
      scale = 1.06,
      pose,
      arms,
      legs,
      spin,
      chakras,
      maxOpacity = 1,
      wave,
    } = opts;
    const a = time(from);
    const b = time(to);
    const fade = Math.min(0.45, (b - a) * 0.2);
    const tracks = {
      opacity: [
        [a, 0],
        [a + fade, maxOpacity],
        [b - fade, maxOpacity],
        [b, 0],
      ],
      scale: [
        [a, 1],
        [b, scale],
      ],
      glow: [
        [a, 0.92],
        [(a + b) / 2, 1.24],
        [b, 0.98],
      ],
    };
    if (a === 0 && i === 0) tracks.opacity[0][1] = maxOpacity;
    if (b === end && i === 69) tracks.opacity.at(-1)[1] = maxOpacity;
    if (dx) tracks.x = [[a, x], [b, x + dx]];
    if (dy) tracks.y = [[a, y], [b, y + dy]];
    if (turn) tracks.rotation = [[a, 0], [b, turn]];
    if (Array.isArray(opts.chakraTrack)) {
      tracks.chakra = opts.chakraTrack.map(([p, v]) => [time(p), v]);
    }

    const w = wave ?? (EXACT_WAVE.has(symbol) ? 0.065 : paths[symbol] ? 0.13 : 0.24);
    out.push({
      type: 'pulse',
      id: 'ep4-' + i + '-' + out.length,
      cue: i,
      motif,
      symbol,
      ...(pose ? { pose } : {}),
      ...(arms !== undefined ? { arms } : {}),
      ...(legs !== undefined ? { legs } : {}),
      ...(spin !== undefined ? { spin } : {}),
      ...(chakras !== undefined ? { chakras } : {}),
      ...(paths[symbol] ? { svgPath: paths[symbol] } : { shape: symbol }),
      x,
      y,
      size,
      chakra,
      text,
      wave: w,
      tracks,
    });
  }

  switch (i) {
    // ── CAPÍTULO 1: Del mapa al camino (0..6) ─────────────────────────────────
    case 0:
      // Continuidad exacta con el cierre del EP03 (esfera luminosa) rodeada por la nueva puerta
      put('sphere', 640, 289, 135, { chakra: 'austral', spin: 0.35, scale: 1.02, wave: 0.16 });
      put('puerta', 640, 295, 290, { from: 0.35, chakra: 5, scale: 1 });
      break;
    case 1:
      // La silueta se detiene ante la puerta frente a la esfera
      put('puerta', 640, 285, 290, { chakra: 5, scale: 1 });
      put('sphere', 640, 265, 92, { chakra: 'austral', spin: 0.35, maxOpacity: 0.85 });
      put('man', 640, 485, 108, { pose: 'stand', from: 0.2, chakra: 6 });
      break;
    case 2:
      // Presentación de la obra base (1904, Rudolf Steiner)
      put('book', 640, 265, 165, { chakra: 5, text: 'Cómo conocer los mundos superiores · R. Steiner' });
      put('puerta', 640, 265, 260, { from: 0.25, chakra: 6, maxOpacity: 0.45 });
      break;
    case 3:
      // Facultades latentes que duermen en cualquier persona
      put('man', 640, 465, 132, { pose: 'open', chakra: 6, chakras: 'all' });
      put('circle', 640, 289, 215, { from: 0.3, chakra: 5, maxOpacity: 0.55 });
      break;
    case 4:
      // Sostenerse de pie frente a la puerta entreabierta
      put('puerta_abierta', 640, 285, 300, { chakra: 5, scale: 1 });
      put('man', 440, 470, 118, { pose: 'stand', dx: 60, chakra: 4 });
      put('estrella', 640, 270, 42, { from: 0.35, chakra: 3 });
      break;
    case 5:
      // El sendero de la veneración hacia la verdad (comparado por Steiner con el sol)
      put('estrella', 640, 210, 125, { chakra: 3, turn: 45, text: 'Veneración por la verdad' });
      put('eye', 640, 390, 110, { from: 0.25, chakra: 6 });
      break;
    case 6:
      // Límites claros: no acumular saber egoísta y respeto absoluto al libre albedrío
      put('balanza', 640, 285, 185, { chakra: 4, text: 'Libre albedrío y servicio' });
      put('man', 340, 465, 105, { pose: 'stand', chakra: 5 });
      put('woman', 940, 465, 105, { pose: 'stand', chakra: 5 });
      break;

    // ── CAPÍTULO 2: El ejercicio de la quietud (7..13) ────────────────────────
    case 7:
      // Cinco minutos al día apartados de la vida habitual
      put('reloj', 640, 285, 180, { chakra: 5, turn: 30, text: '5 minutos diarios' });
      break;
    case 8:
      // Quietud interior observando alegrías, dolores y acciones
      put('man', 640, 465, 130, { pose: 'meditate', chakra: 5, text: 'Quietud interior' });
      put('circle', 640, 315, 200, { from: 0.25, chakra: 6, maxOpacity: 0.5 });
      break;
    case 9:
      // Mirarse a sí mismo como a un extraño (desdoblamiento sereno)
      put('man', 430, 465, 125, { pose: 'stand', chakra: 5, text: 'Observador' });
      put('man', 430, 465, 125, { pose: 'stand', dx: 420, chakra: 3, maxOpacity: 0.78, text: 'Como a un extraño' });
      break;
    case 10:
      // Separar lo secundario de lo esencial bajo nueva luz
      put('vesica', 640, 289, 175, { chakra: 6 });
      put('estrella', 640, 289, 75, { from: 0.35, chakra: 3 });
      break;
    case 11:
      // Devolver vigor y firmeza a los quehaceres cotidianos
      put('man', 440, 465, 122, { pose: 'walk', dx: 380, chakra: 4 });
      put('camino', 640, 445, 290, { chakra: 3, maxOpacity: 0.6 });
      break;
    case 12:
      // Pensamientos claros frente a fantasías vagas
      put('octahedron', 430, 289, 130, { chakra: 5, spin: 0.5, text: 'Pensamiento claro' });
      put('wave', 860, 289, 165, { chakra: 2, wave: 0.42, maxOpacity: 0.65, text: 'Fantasía vaga' });
      break;
    case 13:
      // Ejercicio exigente sobre nuestra propia atención
      put('eye', 640, 289, 165, { chakra: 6, text: 'Atención' });
      put('circle', 640, 289, 235, { from: 0.3, chakra: 4, maxOpacity: 0.45 });
      break;

    // ── CAPÍTULO 3: Probación, iluminación e iniciación (14..20) ──────────────
    case 14:
      // Tres grandes etapas: probación, iluminación e iniciación
      put('circle', 340, 289, 105, { chakra: 2, text: 'Probación' });
      put('circle', 640, 289, 105, { from: 0.25, chakra: 4, text: 'Iluminación' });
      put('circle', 940, 289, 105, { from: 0.5, chakra: 7, text: 'Iniciación' });
      break;
    case 15:
      // Las tres etapas se solapan como anillos
      put('circle', 490, 289, 145, { dx: 70, chakra: 2, scale: 1 });
      put('circle', 640, 289, 145, { chakra: 4, scale: 1 });
      put('circle', 790, 289, 145, { dx: -70, chakra: 7, scale: 1 });
      break;
    case 16:
      // Planta que germina y florece frente a otra que se marchita y muere
      put('brote', 420, 300, 155, { chakra: 4, text: 'Germinar y florecer' });
      put('marchita', 860, 300, 155, { from: 0.35, chakra: 2, text: 'Marchitarse' });
      break;
    case 17:
      // Comparar piedra (sin deseo) con animal (instinto y movimiento)
      put('piedra', 410, 305, 145, { chakra: 1, text: 'Piedra · Sin deseo' });
      put('ciervo', 860, 305, 155, { from: 0.3, chakra: 3, text: 'Animal · Instinto' });
      break;
    case 18:
      // Órganos sutiles de percepción como los ojos ante la luz
      put('eye', 640, 289, 175, { chakra: 6, scale: 1.1 });
      put('estrella', 640, 289, 60, { from: 0.35, chakra: 3, turn: 90 });
      break;
    case 19:
      // Cuidar la salud, deberes habituales y sentido común
      put('man', 640, 465, 128, { pose: 'stand', chakra: 4, text: 'Salud y sentido común' });
      put('balanza', 640, 185, 110, { from: 0.25, chakra: 3 });
      break;
    case 20:
      // Cuidado por el cuerpo y las personas que nos rodean
      for (let k = 0; k < 4; k++) {
        put(k % 2 ? 'woman' : 'man', 320 + k * 210, 465, 104, { pose: 'stand', chakra: k + 2 });
      }
      break;

    // ── CAPÍTULO 4: Las tres pruebas del umbral (21..27) ──────────────────────
    case 21:
      // Las tres pruebas clásicas: fuego, agua y aire
      put('fuego', 330, 289, 125, { chakra: 1, text: 'Fuego' });
      put('olas', 640, 300, 155, { from: 0.25, chakra: 5, text: 'Agua' });
      put('viento', 950, 289, 145, { from: 0.5, chakra: 6, text: 'Aire' });
      break;
    case 22:
      // Prueba del fuego: valor, serenidad y confianza frente al temor
      put('fuego', 450, 320, 165, { chakra: 1, scale: 1.12 });
      put('fuego', 830, 320, 165, { chakra: 2, scale: 1.12 });
      put('man', 640, 465, 126, { pose: 'stand', chakra: 3, text: 'Prueba del fuego' });
      break;
    case 23:
      // Escritura oculta: leer fenómenos del mundo como signos de sentido
      put('escritura', 640, 289, 255, { chakra: 6, text: 'Escritura oculta' });
      break;
    case 24:
      // Prueba del agua: como el nadador sin apoyos externos
      put('olas', 640, 385, 360, { chakra: 5, text: 'Prueba del agua' });
      put('man', 640, 345, 112, { pose: 'fly', dy: -35, chakra: 4 });
      break;
    case 25:
      // Prueba del aire: decidir con presencia de ánimo ante el vacío
      put('viento', 420, 250, 195, { dx: 120, chakra: 6 });
      put('viento', 860, 340, 195, { dx: -120, chakra: 5 });
      put('man', 640, 465, 125, { pose: 'open', chakra: 7, text: 'Prueba del aire' });
      break;
    case 26:
      // Paciencia, sinceridad y acciones constructivas
      put('seedOfLife', 640, 289, 165, { chakra: 4, turn: 40, text: 'Paciencia y sinceridad' });
      break;
    case 27:
      // Metáfora exigente: sin aplausos, sin certezas prestadas y sin red
      put('man', 640, 455, 130, { pose: 'stand', chakra: 'austral' });
      put('horizon', 640, 465, 320, { chakra: 5, maxOpacity: 0.4 });
      break;

    // ── CAPÍTULO 5: Las flores de loto (28..34) ───────────────────────────────
    case 28:
      // Órganos espirituales como flores de loto girando en el cuerpo sutil
      put('man', 640, 470, 135, { pose: 'meditate', chakra: 6, chakras: 'all' });
      put('loto16', 640, 290, 225, { from: 0.25, turn: 45, chakra: 'austral', maxOpacity: 0.6 });
      break;
    case 29:
      // Loto de 16 pétalos en la laringe (8 previos + 8 cultivados)
      put('loto16', 640, 285, 195, { turn: 38, chakra: 5, text: 'Loto de 16 pétalos · Garganta' });
      break;
    case 30:
      // Las ocho prácticas concretas del loto de 16 pétalos
      put('loto16', 640, 285, 180, { turn: 50, chakra: 5 });
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        put('circle', 640 + 215 * Math.cos(a), 285 + 150 * Math.sin(a), 14, {
          from: k * 0.08,
          chakra: 3,
          scale: 1,
        });
      }
      break;
    case 31:
      // Loto de 12 pétalos en el corazón y seis cualidades
      put('loto12', 640, 285, 195, { turn: 42, chakra: 4, text: 'Loto de 12 pétalos · Corazón' });
      break;
    case 32:
      // Calor anímico en lo que crece y frío anímico en lo que decae
      put('loto12', 640, 285, 130, { turn: 30, chakra: 4 });
      put('brote', 330, 295, 120, { chakra: 3, text: 'Calor anímico' });
      put('marchita', 950, 295, 120, { chakra: 5, text: 'Frío anímico' });
      break;
    case 33:
      // Loto de 10 pétalos (boca del estómago) y loto de 6 pétalos
      put('loto10', 420, 285, 155, { turn: 40, chakra: 3, text: 'Loto de 10 pétalos' });
      put('loto6', 860, 285, 155, { from: 0.35, turn: -40, chakra: 2, text: 'Loto de 6 pétalos' });
      break;
    case 34:
      // Advertencia contra la prisa: forzar las flores trae ilusiones y desorientación
      put('loto12', 640, 285, 185, { turn: 160, chakra: 1, wave: 0.44, text: 'No forzar el proceso' });
      break;

    // ── CAPÍTULO 6: Cuando el sueño cambia de forma (35..41) ──────────────────
    case 35:
      // Regreso a la atmósfera nocturna del EP03
      put('cama', 640, 435, 220, { chakra: 6, scale: 1 });
      put('man', 640, 415, 110, { pose: 'lie', chakra: 5, scale: 1 });
      put('estrella', 870, 155, 34, { chakra: 3 });
      break;
    case 36:
      // De sueños confusos y caprichosos a imágenes ordenadas
      for (let k = 0; k < 5; k++) {
        put('fragmento', 260 + k * 190, 220 + (k % 2 ? 95 : -50), 54, {
          dy: k % 2 ? -95 : 50,
          chakra: 5,
          scale: 1,
        });
      }
      break;
    case 37:
      // Regla de cautela: al inicio no son conocimiento fiable
      put('fragmento', 440, 289, 105, { chakra: 2, maxOpacity: 0.7 });
      put('eye', 840, 289, 130, { chakra: 6, text: 'Cautela crítica' });
      break;
    case 38:
      // Continuidad de conciencia durante el sueño sin abandonar el juicio práctico
      put('infinity', 640, 285, 195, { chakra: 5, text: 'Continuidad de conciencia' });
      break;
    case 39:
      // Estudio racional y pensamiento claro antes de la experiencia directa
      put('book', 420, 289, 135, { chakra: 5, text: 'Estudio racional' });
      put('neuron', 860, 289, 135, { chakra: 6, from: 0.25 });
      break;
    case 40:
      // Frontera tajante frente a la mediumnidad pasiva y los trances
      put('man', 370, 460, 118, { pose: 'open', chakra: 5, text: 'Conciencia autónoma' });
      put('barrier', 640, 289, 170, { chakra: 3, from: 0.2 });
      put('man', 910, 460, 118, { pose: 'lie', chakra: 1, maxOpacity: 0.55, text: 'Mediumnidad pasiva' });
      break;
    case 41:
      // Marco histórico de la antroposofía, sin prueba científica
      put('book', 640, 285, 155, { chakra: 6, text: 'Antroposofía · Marco doctrinario' });
      break;

    // ── CAPÍTULO 7: El peligro de dividirse (42..48) ──────────────────────────
    case 42:
      // Advertencia lúcida y autocrítica del desequilibrio
      put('triada', 640, 289, 195, { chakra: 4, text: 'Equilibrio en riesgo' });
      break;
    case 43:
      // Pensar, sentir y querer unidos en la vida cotidiana
      put('triada', 640, 289, 195, { chakra: 4, scale: 1 });
      put('circle', 640, 140, 22, { chakra: 5, text: 'Pensar' });
      put('circle', 480, 405, 22, { chakra: 4, text: 'Sentir' });
      put('circle', 800, 405, 22, { chakra: 1, text: 'Querer' });
      break;
    case 44:
      // La tríada se escinde en tres vectores que se alejan
      put('vector', 640, 230, 110, { dy: -115, turn: -90, chakra: 5 });
      put('vector', 560, 325, 110, { dx: -160, dy: 90, turn: 150, chakra: 2 });
      put('vector', 720, 325, 110, { dx: 160, dy: 90, turn: 30, chakra: 1 });
      break;
    case 45:
      // Despotismo del carácter (voluntad sin freno)
      put('vector', 450, 289, 175, { dx: 150, chakra: 1, wave: 0.35, text: 'Despotismo' });
      put('man', 910, 460, 115, { pose: 'stand', chakra: 1 });
      break;
    case 46:
      // Emocionalismo sentimental extremo
      put('heart', 640, 285, 165, { chakra: 2, wave: 0.46, scale: 1.18, text: 'Sentimentalismo extremo' });
      break;
    case 47:
      // Frío esfuerzo intelectual aislado de toda empatía
      put('cube', 640, 285, 160, { chakra: 5, spin: 0.3, text: 'Aislamiento intelectual' });
      put('circle', 640, 285, 230, { chakra: 5, maxOpacity: 0.4 });
      break;
    case 48:
      // Antídoto: humildad, arraigo cotidiano y equilibrio real
      put('triada', 640, 285, 185, { chakra: 4, text: 'Humildad y equilibrio' });
      put('man', 640, 465, 112, { pose: 'stand', chakra: 4 });
      break;

    // ── CAPÍTULO 8: El Guardián Menor del umbral (49..55) ─────────────────────
    case 49:
      // Eco del umbral de La doctrina secreta (EP02) con sentido propio aquí
      put('umbral_menor', 640, 295, 290, { chakra: 6, text: 'El primer umbral' });
      break;
    case 50:
      // El Guardián Menor bloquea el paso frente al aprendiz
      put('umbral_menor', 640, 295, 225, { chakra: 6, maxOpacity: 0.72 });
      put('man', 330, 465, 118, { pose: 'stand', chakra: 5 });
      put('man', 950, 465, 128, { pose: 'open', from: 0.2, chakra: 1, text: 'Guardián Menor' });
      break;
    case 51:
      // Es la manifestación del propio carácter y las acciones pasadas
      put('man', 450, 465, 124, { pose: 'stand', chakra: 5 });
      put('man', 830, 465, 124, { pose: 'stand', chakra: 2, text: 'Reflejo propio' });
      put('wave', 640, 290, 145, { chakra: 3, from: 0.25 });
      break;
    case 52:
      // Retirada de la guía inconsciente colectiva (almas colectivas en contexto histórico)
      put('man', 640, 465, 122, { pose: 'stand', chakra: 5 });
      put('woman', 460, 465, 102, { pose: 'stand', dx: -140, chakra: 4, maxOpacity: 0.55 });
      put('man', 820, 465, 102, { pose: 'stand', dx: 140, chakra: 4, maxOpacity: 0.55 });
      break;
    case 53:
      // Mirarse sin excusas: rasgos luminosos y sombras pendientes
      put('vesica', 640, 285, 175, { chakra: 6 });
      put('estrella', 520, 285, 65, { chakra: 3, text: 'Luz' });
      put('circle', 760, 285, 65, { chakra: 1, maxOpacity: 0.65, text: 'Sombra' });
      break;
    case 54:
      // Iluminar su propio sendero y asumir la transformación
      put('camino', 640, 435, 310, { chakra: 3 });
      put('man', 560, 460, 118, { pose: 'walk', dx: 160, chakra: 5 });
      put('estrella', 640, 210, 58, { dx: 160, chakra: 3 });
      break;
    case 55:
      // Puentes de temporada sin equiparar doctrinas: Castaneda y Jung
      put('umbral_menor', 340, 295, 165, { chakra: 6, text: 'Steiner' });
      put('camino', 640, 330, 165, { from: 0.25, chakra: 3, text: 'Castaneda' });
      put('circle', 940, 295, 95, { from: 0.45, chakra: 4, text: 'Jung' });
      break;

    // ── CAPÍTULO 9: El Guardián Mayor y la elección (56..62) ──────────────────
    case 56:
      // Segundo umbral más amplio: el Guardián Mayor
      put('umbral_mayor', 640, 295, 330, { chakra: 7, text: 'Guardián Mayor' });
      put('wings', 640, 235, 155, { from: 0.3, chakra: 3 });
      break;
    case 57:
      // Figura luminosa frente a la elección ética definitiva
      put('man', 400, 465, 120, { pose: 'stand', chakra: 5 });
      put('wings', 860, 260, 165, { chakra: 7 });
      put('estrella', 860, 260, 75, { chakra: 3 });
      break;
    case 58:
      // El mundo sensible transforma lo perecedero en frutos duraderos
      put('planet', 430, 289, 125, { chakra: 4, text: 'Mundo sensible' });
      put('brote', 850, 289, 135, { from: 0.25, chakra: 3, text: 'Frutos duraderos' });
      break;
    case 59:
      // Bifurcación clara entre dos caminos incompatibles
      put('bifurcacion', 640, 300, 270, { chakra: 'austral', text: 'La elección' });
      break;
    case 60:
      // Camino 1: liberación individual egoísta encerrada sobre sí
      put('man', 640, 450, 118, { pose: 'stand', chakra: 1 });
      put('circle', 640, 315, 165, { chakra: 1, scale: 0.85, text: 'Liberación aislada' });
      break;
    case 61:
      // Camino 2: colaboración desinteresada al servicio de todos los seres
      put('man', 640, 465, 122, { pose: 'open', chakra: 4, text: 'Servicio común' });
      put('woman', 360, 465, 104, { pose: 'open', from: 0.2, chakra: 5 });
      put('man', 920, 465, 104, { pose: 'open', from: 0.2, chakra: 5 });
      put('heart', 640, 195, 80, { from: 0.35, chakra: 4 });
      break;
    case 62:
      // El provecho personal cierra la puerta que decía querer abrir
      put('puerta', 640, 290, 265, { chakra: 1, scale: 0.92 });
      break;

    // ── CAPÍTULO 10: Al otro lado de la puerta (63..69) ───────────────────────
    case 63:
      // Contraste entre mapa invisible (EP03) y formación personal (EP04)
      put('sphere', 410, 289, 110, { chakra: 5, spin: 0.3, text: 'EP03 · El mapa' });
      put('puerta', 860, 289, 210, { chakra: 6, text: 'EP04 · El camino' });
      break;
    case 64:
      // Flores de loto y advertencia que resiste el paso del tiempo
      put('loto12', 640, 285, 175, { turn: 35, chakra: 4 });
      break;
    case 65:
      // Ninguna búsqueda sirve si nos vuelve rígidos o ajenos a la vida cotidiana
      put('triada', 640, 285, 175, { chakra: 4 });
      put('man', 420, 465, 108, { pose: 'stand', chakra: 5 });
      put('woman', 860, 465, 108, { pose: 'stand', chakra: 5 });
      break;
    case 66:
      // La decisión frente al umbral: guardar o poner al servicio
      put('bifurcacion', 640, 300, 250, { chakra: 4 });
      break;
    case 67:
      // El segundo umbral se desvanece; queda el punto luminoso frente a la silueta
      put('umbral_mayor', 640, 295, 320, { from: 0, to: 0.65, chakra: 7, maxOpacity: 0.6 });
      put('circle', 640, 289, 20, { chakra: 3, scale: 1.15 });
      put('man', 640, 475, 105, { pose: 'stand', from: 0, to: 0.85, chakra: 5, maxOpacity: 0.75 });
      break;
    case 68:
      // Puente explícito hacia La teoría sintérgica de Jacobo Grinberg (EP05)
      put('circle', 640, 289, 22, { chakra: 3, scale: 1.1 });
      put('flowerOfLife', 640, 289, 195, { from: 0.35, chakra: 5, maxOpacity: 0.4, text: 'Próximo · EP05 Grinberg' });
      break;
    case 69:
      // Cierre propuesto: único punto luminoso suspendido al otro lado de la puerta (puente a EP05)
      put('circle', 640, 289, 18, { chakra: 3, scale: 1.05, wave: 0.14 });
      put('circle', 640, 289, 54, { chakra: 'austral', scale: 1.08, maxOpacity: 0.55, wave: 0.12 });
      break;
    default:
      throw Error('Falta dirección de escena ' + i);
  }
  return out;
}
