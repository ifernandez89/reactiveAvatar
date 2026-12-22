// Solo geometría y pistas JSON v2 para Episodio 05 (La teoría sintérgica — Jacobo Grinberg-Zylberbaum).
// El único dibujante es drawPulse. Prohibido spoilear episodios futuros en rótulos o motivos.

function buildLatticePath(cols = 6, rows = 4, bend = 0) {
  const parts = [];
  const W = 120;
  const H = 80;
  const cx = W / 2;
  const cy = H / 2;

  const warp = (x, y) => {
    if (!bend) return [x, y];
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.hypot(dx, dy);
    const pull = bend * 14 * Math.exp(-(r * r) / (30 * 30));
    const factor = r > 0.1 ? (r - pull) / r : 1;
    return [cx + dx * factor, cy + dy * factor + pull * 0.55];
  };

  for (let r = 0; r <= rows; r++) {
    const y0 = (r / rows) * H;
    const seg = [];
    for (let s = 0; s <= 12; s++) {
      const x0 = (s / 12) * W;
      const [wx, wy] = warp(x0, y0);
      seg.push(`${s === 0 ? 'M' : 'L'}${wx.toFixed(1)} ${wy.toFixed(1)}`);
    }
    parts.push(seg.join(' '));
  }
  for (let c = 0; c <= cols; c++) {
    const x0 = (c / cols) * W;
    const seg = [];
    for (let s = 0; s <= 10; s++) {
      const y0 = (s / 10) * H;
      const [wx, wy] = warp(x0, y0);
      seg.push(`${s === 0 ? 'M' : 'L'}${wx.toFixed(1)} ${wy.toFixed(1)}`);
    }
    parts.push(seg.join(' '));
  }
  return parts.join(' ');
}

function buildRingPath(cx, cy, r, steps = 28) {
  const seg = [];
  for (let k = 0; k <= steps; k++) {
    const a = (k / steps) * Math.PI * 2;
    const x = (cx + r * Math.cos(a)).toFixed(1);
    const y = (cy + r * Math.sin(a)).toFixed(1);
    seg.push(`${k === 0 ? 'M' : 'L'}${x} ${y}`);
  }
  return seg.join(' ') + ' Z';
}

function buildPondInterferencePath() {
  const parts = [];
  for (const r of [14, 26, 38, 50]) {
    parts.push(buildRingPath(36, 50, r, 24));
    parts.push(buildRingPath(84, 50, r, 24));
  }
  // Zona de interferencia constructiva en el centro
  parts.push('M60 22 L74 50 L60 78 L46 50 Z');
  return parts.join(' ');
}

function buildOrbitalsPath() {
  const parts = [
    buildRingPath(50, 50, 12, 20),
    buildRingPath(50, 50, 24, 24),
    buildRingPath(50, 50, 36, 28),
    buildRingPath(50, 50, 48, 32),
  ];
  // Muescas discretas mostrando saltos de banda
  parts.push('M50 2 V12 M50 88 V98 M2 50 H12 M88 50 H98');
  return parts.join(' ');
}

function buildCymatics3DPath() {
  const parts = ['M8 8 H92 V92 H8 Z', buildRingPath(50, 50, 36, 28), buildRingPath(50, 50, 18, 20)];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const x1 = (50 + 18 * Math.cos(a)).toFixed(1);
    const y1 = (50 + 18 * Math.sin(a)).toFixed(1);
    const x2 = (50 + 42 * Math.cos(a)).toFixed(1);
    const y2 = (50 + 42 * Math.sin(a)).toFixed(1);
    parts.push(`M${x1} ${y1} L${x2} ${y2}`);
  }
  return parts.join(' ');
}

export const paths = {
  reticula: buildLatticePath(6, 4, 0),
  reticula_curva: buildLatticePath(6, 4, 1.15),
  hoja_orificio:
    'M14 14 H106 V86 H14 Z M54 50 C54 46 66 46 66 50 C66 54 54 54 54 50 Z M60 50 L18 4 M60 50 L60 2 M60 50 L102 4',
  estrella: 'M50 0 Q52 45 100 50 Q52 55 50 100 Q48 55 0 50 Q48 45 50 0 Z',
  auto_luna:
    'M12 78 H148 M26 78 V62 L40 52 H74 L86 62 V78 M38 78 C38 86 50 86 50 78 M66 78 C66 86 78 86 78 78 M114 78 V52 M104 54 L114 36 L124 54 Z M134 78 V56 M126 58 L134 42 L142 58 Z M126 10 C114 14 114 30 126 34 C118 28 118 16 126 10 Z',
  embudo_retina:
    'M6 12 L42 24 M6 32 L42 36 M6 50 L42 50 M6 68 L42 64 M6 88 L42 76 M42 18 V82 M42 24 L72 36 M42 50 L72 50 M42 76 L72 64 M72 30 V70 M72 36 L102 48 M72 64 L102 52 M102 50 H136',
  pulso_digital:
    'M4 62 H18 V26 H34 V62 H46 V26 H58 V62 H74 V26 H92 V62 H104 V26 H116 V62 H134',
  barras_tiempo:
    'M12 16 V86 M12 26 H44 M44 20 V32 M12 50 H72 M72 44 V56 M12 74 H126 M126 68 V80',
  cerebro_campo:
    'M50 22 C30 14 14 30 18 52 C14 70 30 82 48 76 V22 M52 22 C72 14 88 30 84 52 C88 70 72 82 54 76 V22 ' +
    buildRingPath(51, 50, 46, 28),
  interferencia_estanque: buildPondInterferencePath(),
  paisaje_contorno:
    'M4 76 H136 M12 76 L42 34 L66 64 L92 24 L128 76 M94 12 C102 12 102 22 94 22 C86 22 86 12 94 12 Z',
  orbitales: buildOrbitalsPath(),
  dial_radio:
    'M8 62 H132 M20 52 V72 M40 46 V72 M60 52 V72 M80 42 V72 M100 52 V72 M120 46 V72 M80 20 L74 36 H86 Z M80 36 V42',
  hemisferios:
    'M48 18 C24 12 10 32 14 54 C12 74 28 86 48 80 V18 M54 18 C78 12 92 32 88 54 C90 74 74 86 54 80 V18 M30 38 Q51 28 72 38 M28 52 Q51 42 74 52 M30 66 Q51 56 72 66',
  cimatica_2d: 'M10 10 H90 V90 H10 Z M50 10 V90 M10 50 H90 M24 24 L76 76 M76 24 L24 76',
  cimatica_3d: buildCymatics3DPath(),
  habitacion_ventana:
    'M8 88 H132 V12 H8 Z M46 24 H94 V64 H46 Z M70 24 V64 M46 44 H94 M8 88 L30 72 H110 L132 88',
  haz_enfoque:
    'M12 50 L28 40 V60 Z M28 42 L114 14 M28 58 L114 86 ' + buildRingPath(114, 50, 36, 28),
  tres_zonas:
    buildRingPath(50, 50, 14, 18) + ' ' + buildRingPath(50, 50, 30, 24) + ' ' + buildRingPath(50, 50, 46, 28) +
    ' M50 50 L96 50 M90 44 L96 50 L90 56',
  observador_centro:
    'M10 50 Q50 18 90 50 Q50 82 10 50 Z ' + buildRingPath(50, 50, 14, 20) + ' ' + buildRingPath(50, 50, 4, 12),
  cuatro_anillos:
    buildRingPath(50, 32, 22, 22) + ' ' + buildRingPath(50, 68, 22, 22) + ' ' +
    buildRingPath(32, 50, 22, 22) + ' ' + buildRingPath(68, 50, 22, 22),
  reloj_arena:
    'M20 8 H80 M20 92 H80 M26 8 L50 48 L74 8 M26 92 L50 52 L74 92 M38 22 H62 M36 80 H64',
  jaula_faraday:
    'M8 10 H92 V90 H8 Z M16 18 H84 V82 H16 Z M8 30 H16 M8 50 H16 M8 70 H16 M84 30 H92 M84 50 H92 M84 70 H92 M30 10 V18 M50 10 V18 M70 10 V18',
  destello:
    'M50 6 V28 M50 72 V94 M6 50 H28 M72 50 H94 M18 18 L34 34 M66 66 L82 82 M82 18 L66 34 M34 66 L18 82 ' +
    buildRingPath(50, 50, 14, 18),
  traza_eeg:
    'M4 54 H26 L34 46 L40 60 L48 18 L58 80 L68 38 L76 58 L84 48 L92 54 H126',
  traza_control:
    'M4 54 L22 52 L40 56 L58 53 L76 55 L94 52 L112 55 L126 54',
  lupa_critica:
    buildRingPath(42, 42, 28, 26) + ' M62 62 L92 92 M28 42 H56 M42 28 V56',
  curva_ruido:
    'M4 60 L14 48 L22 66 L30 42 L38 64 L48 52 L56 14 L64 68 L74 44 L82 62 L92 46 L102 64 L114 52 L126 58 ' +
    buildRingPath(56, 16, 12, 16),
  panel_divisor: 'M50 6 V94 M36 22 H48 M52 22 H64 M36 78 H48 M52 78 H64',
  puente_arco:
    'M6 74 H134 M18 74 V42 M122 74 V42 M18 42 Q70 8 122 42 M44 74 V32 M70 74 V26 M96 74 V32',
  umbral_eco:
    'M0 110 H120 M16 110 V46 C16 -4 104 -4 104 46 V110 M32 110 V48 C32 14 88 14 88 48 V110',
  sendero_horizonte:
    'M4 56 H136 M68 56 L22 98 M72 56 L118 98 M46 76 Q70 72 94 76 M58 65 Q70 63 82 65',
};

const EXACT_WAVE = new Set([
  'circle',
  'reticula',
  'reticula_curva',
  'hoja_orificio',
  'embudo_retina',
  'pulso_digital',
  'barras_tiempo',
  'orbitales',
  'dial_radio',
  'cimatica_2d',
  'cimatica_3d',
  'jaula_faraday',
  'traza_eeg',
  'traza_control',
  'curva_ruido',
  'panel_divisor',
  'lupa_critica',
  'sendero_horizonte',
]);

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
      scale = 1.05,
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

    const w = wave ?? (EXACT_WAVE.has(symbol) ? 0.055 : paths[symbol] ? 0.11 : 0.2);
    out.push({
      type: 'pulse',
      id: 'ep5-' + i + '-' + out.length,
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
    // ── CAPÍTULO 1: El misterio de la luz (0..6) ──────────────────────────────
    case 0:
      // Continuidad exacta con el cierre del EP04 (punto luminoso size=18 + halo size=54)
      put('circle', 640, 289, 18, { chakra: 3, scale: 1.35, wave: 0.12 });
      put('circle', 640, 289, 54, { chakra: 'austral', scale: 1.5, maxOpacity: 0.6, wave: 0.1 });
      put('eye', 640, 289, 175, { from: 0.4, chakra: 5, maxOpacity: 0.85, wave: 0.09 });
      break;
    case 1:
      // El punto luminoso se convierte en una esfera contemplada por el observador
      put('man', 340, 465, 118, { pose: 'stand', chakra: 5 });
      put('sphere', 820, 285, 130, { chakra: 3, spin: 0.35, text: 'La experiencia de ver' });
      put('wave', 580, 285, 120, { from: 0.25, chakra: 'austral', maxOpacity: 0.65 });
      break;
    case 2:
      // Pregunta central: ¿dónde existe exactamente esa luz?
      put('sphere', 640, 285, 145, { chakra: 3, spin: 0.4, text: '¿Dónde existe la luz?' });
      put('estrella', 640, 285, 95, { from: 0.3, chakra: 5, maxOpacity: 0.75 });
      break;
    case 3:
      // Afuera: solo ondas electromagnéticas invisibles
      put('wave', 640, 170, 145, { chakra: 5 });
      put('wave', 640, 340, 140, { from: 0.18, chakra: 6, maxOpacity: 0.78, text: 'Afuera · Ondas electromagnéticas' });
      break;
    case 4:
      // Adentro: solo impulsos eléctricos entre neuronas
      put('neuron', 450, 289, 145, { chakra: 5, text: 'Adentro · Impulsos neuronales' });
      put('pulso_digital', 840, 289, 175, { from: 0.2, chakra: 3 });
      break;
    case 5:
      // Presentación de la obra base (1991, Jacobo Grinberg-Zylberbaum)
      put('book', 640, 275, 165, { chakra: 5, text: 'La teoría sintérgica · J. Grinberg (1991)' });
      put('reticula', 640, 290, 290, { from: 0.3, chakra: 6, maxOpacity: 0.35 });
      break;
    case 6:
      // Quince años de laboratorio y estudios de campo; obra abierta en 1994
      put('neuron', 370, 289, 125, { chakra: 5, text: 'Neurofisiología' });
      put('nimeo', 640, 289, 120, { from: 0.2, chakra: 6, text: 'Física teórica' });
      put('observador_centro', 910, 289, 125, { from: 0.4, chakra: 4, text: 'Contemplación' });
      break;

    // ── CAPÍTULO 2: La red del espacio (7..13) ────────────────────────────────
    case 7:
      // A simple vista el espacio parece vacío
      put('man', 340, 465, 112, { pose: 'stand', chakra: 5 });
      put('sphere', 930, 289, 105, { chakra: 3, spin: 0.25 });
      put('circle', 640, 289, 140, { from: 0.25, chakra: 6, maxOpacity: 0.28, text: '¿Espacio vacío?' });
      break;
    case 8:
      // Experimento casero literal (p. 14): hoja con un pequeño orificio mirando el cielo
      put('hoja_orificio', 640, 290, 195, { chakra: 5, text: 'Orificio en una hoja' });
      put('estrella', 450, 115, 34, { from: 0.3, chakra: 3 });
      put('estrella', 640, 95, 40, { from: 0.38, chakra: 3 });
      put('estrella', 830, 115, 34, { from: 0.46, chakra: 3 });
      break;
    case 9:
      // Cada punto del espacio concentra información del universo entero
      put('estrella', 320, 150, 40, { chakra: 3 });
      put('estrella', 640, 115, 44, { chakra: 3 });
      put('estrella', 960, 150, 40, { chakra: 3 });
      put('circle', 640, 340, 22, { chakra: 5, scale: 1.2, text: 'Información en cada punto' });
      put('circle', 640, 340, 90, { from: 0.25, chakra: 'austral', maxOpacity: 0.5 });
      break;
    case 10:
      // La lattice: trama continua energética sin huecos
      put('reticula', 640, 232, 215, { chakra: 5, scale: 1.03, text: 'La lattice · Trama del espacio' });
      break;
    case 11:
      // Aclaración editorial explícita: diagrama conceptual, no foto del vacío
      put('reticula', 640, 232, 210, { chakra: 6, scale: 1.01, maxOpacity: 0.85, text: 'Diagrama conceptual · Modelo teórico' });
      break;
    case 12:
      // Sintergia = síntesis + energía: alta sintergia (uniforme) vs baja sintergia (distorsión/materia)
      put('reticula', 345, 255, 190, { chakra: 5, scale: 1.01, text: 'Alta sintergia · Uniforme' });
      put('reticula_curva', 935, 255, 190, { from: 0.25, chakra: 2, scale: 1.02, text: 'Baja sintergia · Distorsión' });
      put('sphere', 935, 261, 44, { from: 0.45, chakra: 1, spin: 0.3 });
      break;
    case 13:
      // Ejemplo cotidiano literal (p. 17): Luna quieta vs árboles cercanos desde el auto
      put('auto_luna', 640, 245, 205, { chakra: 5, dx: 25, scale: 1.02, text: 'Lejos: coherente · Cerca: cambiante' });
      break;

    // ── CAPÍTULO 3: El cerebro que comprime (14..20) ──────────────────────────
    case 14:
      // Paso del espacio al cerebro humano
      put('reticula', 340, 268, 185, { chakra: 6, maxOpacity: 0.55 });
      put('cerebro_campo', 880, 268, 170, { from: 0.2, chakra: 5, text: 'El cerebro lector' });
      break;
    case 15:
      // Neuroalgoritmización = comprimir millones de datos en códigos compactos
      put('embudo_retina', 640, 262, 235, { chakra: 5, scale: 1.02, text: 'Neuroalgoritmización · Compresión' });
      break;
    case 16:
      // Ejemplo exacto de la retina (p. 28-29): 300 millones → 1 millón de fibras
      put('eye', 245, 270, 112, { chakra: 3, text: '300 M receptores' });
      put('embudo_retina', 640, 270, 200, { from: 0.15, chakra: 5 });
      put('pulso_digital', 1035, 270, 120, { from: 0.35, chakra: 4, text: '1 M fibras' });
      break;
    case 17:
      // Nervio óptico → tálamo → corteza polisensorial
      put('pulso_digital', 300, 270, 138, { chakra: 5, text: 'Nervio óptico' });
      put('circle', 640, 270, 64, { from: 0.2, chakra: 6, text: 'Tálamo' });
      put('cerebro_campo', 965, 270, 155, { from: 0.35, chakra: 4, text: 'Corteza polisensorial' });
      break;
    case 18:
      // Regla clave (p. 33-34): no hay copia en miniatura adentro del cráneo
      put('pulso_digital', 390, 270, 165, { chakra: 5, text: 'Pulsos eléctricos' });
      put('panel_divisor', 640, 270, 170, { from: 0.2, chakra: 2 });
      put('paisaje_contorno', 900, 270, 165, { from: 0.3, chakra: 3, text: 'Imagen percibida' });
      break;
    case 19:
      // Ventanas temporales (p. 34, 42): 30 ms sonido, 50 ms vista, 150 ms concepto
      put('barras_tiempo', 640, 258, 225, { chakra: 5, scale: 1.02, text: '30 ms sonido · 50 ms vista · 150 ms idea' });
      break;
    case 20:
      // El código digital explica el cálculo, pero no la vivencia cualitativa
      put('pulso_digital', 410, 270, 165, { chakra: 5, text: 'Sistema digital' });
      put('sphere', 880, 270, 120, { from: 0.3, chakra: 1, spin: 0.35, text: '¿Por qué sentimos rojo?' });
      break;

    // ── CAPÍTULO 4: El choque de dos ondas (21..27) ───────────────────────────
    case 21:
      // Introducción del campo neuronal
      put('cerebro_campo', 640, 260, 195, { chakra: 6, text: 'Campo neuronal · Modelo teórico' });
      break;
    case 22:
      // Miles de millones de micro-oscilaciones sumadas en una envolvente unificada
      put('neuron', 320, 268, 110, { chakra: 5 });
      put('neuron', 640, 268, 118, { from: 0.15, chakra: 6 });
      put('circle', 640, 268, 190, { from: 0.35, chakra: 'austral', maxOpacity: 0.72, text: 'Envolvente unificada' });
      put('neuron', 960, 268, 110, { from: 0.15, chakra: 5 });
      break;
    case 23:
      // Sistema analógico en contacto directo con la lattice
      put('cerebro_campo', 370, 265, 165, { chakra: 6, text: 'Campo analógico' });
      put('reticula', 900, 265, 200, { from: 0.2, chakra: 5, text: 'Lattice del espacio' });
      break;
    case 24:
      // Analogía literal del libro (p. 46): dos piedras arrojadas a un estanque
      put('circle', 430, 270, 90, { chakra: 5, scale: 1.32, text: 'Onda 1' });
      put('circle', 850, 270, 90, { chakra: 3, scale: 1.32, text: 'Onda 2' });
      break;
    case 25:
      // Patrón de interferencia emergente: geometría nueva que no existía en ninguna onda sola
      put('interferencia_estanque', 640, 255, 235, { chakra: 'austral', scale: 1.04, text: 'Patrón de interferencia' });
      break;
    case 26:
      // En la hipótesis sintérgica, colores y paisajes nacen de ese cruce
      put('reticula_curva', 640, 260, 255, { chakra: 6, maxOpacity: 0.55 });
      put('paisaje_contorno', 640, 258, 195, { from: 0.22, chakra: 3, text: 'Hipótesis · Realidad percibida' });
      break;
    case 27:
      // Frontera honesta: neurociencia activa vs hipótesis no demostrada sobre el espacio
      put('cerebro_campo', 355, 265, 150, { chakra: 4, text: 'Neurociencia · Construcción activa' });
      put('panel_divisor', 640, 265, 195, { chakra: 3 });
      put('reticula_curva', 925, 265, 180, { from: 0.25, chakra: 2, text: 'Hipótesis · No demostrada' });
      break;

    // ── CAPÍTULO 5: Sintonizar niveles de conciencia (28..34) ─────────────────
    case 28:
      // ¿Por qué cambia la percepción entre distracción, sueño y silencio?
      put('man', 640, 470, 108, { pose: 'lotus', chakra: 6 });
      put('wave', 640, 185, 185, { chakra: 5, maxOpacity: 0.65, text: 'Estados de conciencia' });
      break;
    case 29:
      // Bandas sintérgicas / Orbitales de la conciencia
      put('orbitales', 640, 258, 200, { chakra: 6, scale: 1.04, text: 'Orbitales de la conciencia' });
      break;
    case 30:
      // Analogía de la radio sintonizando frecuencias nítidas
      put('dial_radio', 640, 258, 240, { chakra: 5, scale: 1.02, text: 'Bandas discretas de sintonía' });
      break;
    case 31:
      // Coherencia cerebral e interhemisférica
      put('hemisferios', 640, 260, 195, { chakra: 4, scale: 1.04, text: 'Coherencia interhemisférica' });
      break;
    case 32:
      // Ejemplo físico literal (p. 56): cimática de Hans Jenny (2D simple → 3D complejo)
      put('cimatica_2d', 360, 262, 168, { chakra: 5, text: 'Cimática · Baja frecuencia' });
      put('cimatica_3d', 920, 262, 175, { from: 0.28, chakra: 3, text: 'Alta frecuencia · Salto de patrón' });
      break;
    case 33:
      // Concepto budista de Sunyata: red de interdependencia sin objetos aislados
      put('flowerOfLife', 640, 260, 190, { chakra: 6, text: 'Sunyata · Red de interdependencia' });
      break;
    case 34:
      // No cambiar de lugar sino de nivel de sintonía sobre la misma trama
      put('reticula', 640, 270, 275, { chakra: 5, maxOpacity: 0.45 });
      put('orbitales', 640, 270, 195, { from: 0.2, chakra: 4, scale: 1.06 });
      break;

    // ── CAPÍTULO 6: La linterna de la atención (35..41) ───────────────────────
    case 35:
      // Paradoja de la ubicuidad: si todo está en cada punto, ¿por qué no vemos todo?
      put('man', 290, 455, 106, { pose: 'stand', chakra: 5 });
      put('reticula', 800, 232, 210, { chakra: 6, maxOpacity: 0.62, text: '¿Por qué enfocamos una sola escena?' });
      put('estrella', 700, 175, 36, { chakra: 3 });
      put('planet', 900, 180, 48, { chakra: 5 });
      break;
    case 36:
      // Habitación cotidiana frente a la Luna o una galaxia lejana
      put('habitacion_ventana', 420, 265, 195, { chakra: 5, text: 'Escena focalizada' });
      put('galaxy', 910, 265, 125, { from: 0.2, chakra: 6, maxOpacity: 0.48, text: 'Información fuera de foco' });
      break;
    case 37:
      // Factor de Direccionalidad ilustrado como el haz de una linterna
      put('reticula', 640, 260, 275, { chakra: 6, maxOpacity: 0.35 });
      put('haz_enfoque', 640, 260, 235, { chakra: 3, scale: 1.03, text: 'Factor de Direccionalidad' });
      break;
    case 38:
      // Hacia adentro: retina y tálamo ocultos; solo aparece el resultado armado
      put('embudo_retina', 400, 268, 175, { chakra: 6, maxOpacity: 0.45, text: 'Proceso oculto' });
      put('eye', 880, 268, 138, { from: 0.25, chakra: 3, text: 'Percepto final' });
      break;
    case 39:
      // Tres ubicaciones del foco según Cap. V (p. 72): interno, borde, externo
      put('tres_zonas', 640, 258, 200, { chakra: 5, scale: 1.03, text: 'Interno · Borde cotidiano · Externo' });
      break;
    case 40:
      // Dilema honesto de Grinberg (p. 74): ¿automático del cerebro o alguien que apunta?
      put('cerebro_campo', 365, 265, 150, { chakra: 5, text: '¿Automático?' });
      put('panel_divisor', 640, 265, 185, { chakra: 3 });
      put('observador_centro', 915, 265, 155, { from: 0.25, chakra: 7, text: '¿O un Observador?' });
      break;
    case 41:
      // ¿Quién sostiene realmente la linterna?
      put('haz_enfoque', 740, 265, 215, { chakra: 3, maxOpacity: 0.72 });
      put('man', 330, 465, 114, { pose: 'stand', chakra: 7, text: 'El Observador' });
      break;

    // ── CAPÍTULO 7: El Observador y el presente (42..48) ──────────────────────
    case 42:
      // Vigilia cotidiana teñida por cansancio, miedo o ideas previas
      put('man', 640, 455, 96, { pose: 'stand', chakra: 2, text: 'Realidad filtrada por el ánimo' });
      put('wave', 640, 165, 160, { chakra: 1, maxOpacity: 0.72 });
      break;
    case 43:
      // Identificación con emociones fluctuantes
      put('heart', 440, 268, 125, { chakra: 1, wave: 0.28, text: 'Tristeza / Tensión' });
      put('neuron', 840, 268, 125, { from: 0.2, chakra: 2, wave: 0.25, text: 'Pensamientos' });
      break;
    case 44:
      // Atestiguar sin quedarse pegado: punto de referencia estable del Observador
      put('observador_centro', 640, 260, 188, { chakra: 5, scale: 1.02, text: 'Posición neutra del Observador' });
      put('circle', 640, 260, 210, { from: 0.25, chakra: 'austral', maxOpacity: 0.4 });
      break;
    case 45:
      // Meditación Autoalusiva: observar simultáneamente cuerpo, mente, emoción y entorno
      put('cuatro_anillos', 640, 258, 198, { chakra: 4, scale: 1.04, text: 'Meditación Autoalusiva · 4 áreas' });
      break;
    case 46:
      // Integrar contenidos sin desconectarse del mundo
      put('man', 640, 405, 92, { pose: 'lotus', chakra: 4 });
      put('circle', 640, 270, 190, { from: 0.2, chakra: 5, maxOpacity: 0.65, text: 'Frontera más lúcida' });
      break;
    case 47:
      // Apéndice sobre el tiempo: un minuto tenso se estira, una hora serena vuela
      put('reloj_arena', 640, 258, 180, { chakra: 3, scale: 1.05, text: 'Relatividad subjetiva del tiempo' });
      break;
    case 48:
      // Continuidad cada 50 ms y expansión de la duración del presente
      put('circle', 410, 265, 70, { chakra: 5, text: '50 ms' });
      put('circle', 640, 265, 115, { from: 0.2, chakra: 4 });
      put('circle', 875, 265, 155, { from: 0.4, chakra: 3, text: 'Presente expandido' });
      break;

    // ── CAPÍTULO 8: El experimento del Potencial Transferido (49..55) ─────────
    case 49:
      // ¿Qué ocurre cuando dos cerebros interactúan profundamente?
      put('cerebro_campo', 370, 270, 150, { chakra: 5 });
      put('cerebro_campo', 910, 270, 150, { chakra: 4 });
      put('wave', 640, 270, 160, { from: 0.25, chakra: 'austral' });
      break;
    case 50:
      // El Hipercampo: red de campos neuronales en el laboratorio de la UNAM
      put('reticula', 640, 232, 215, { chakra: 6, maxOpacity: 0.55, text: 'Hipercampo' });
      put('circle', 460, 210, 50, { from: 0.15, chakra: 5 });
      put('circle', 820, 260, 50, { from: 0.25, chakra: 4 });
      put('circle', 640, 232, 64, { from: 0.35, chakra: 3 });
      break;
    case 51:
      // Experimentos 1988–1994: tesis de Attie y artículo de Physics Essays
      put('book', 410, 268, 148, { chakra: 5, text: 'Potencial Transferido · UNAM (1988–1994)' });
      put('traza_eeg', 875, 268, 175, { from: 0.25, chakra: 3, text: 'Registro EEG' });
      break;
    case 52:
      // Paso 1: 20 minutos juntos en silencio intentando conexión empática no verbal
      put('man', 548, 365, 86, { pose: 'lotus', chakra: 5 });
      put('woman', 732, 365, 86, { pose: 'lotus', chakra: 4 });
      put('circle', 640, 270, 178, { from: 0.2, chakra: 'austral', maxOpacity: 0.65, text: 'Paso 1 · 20 min de interacción' });
      break;
    case 53:
      // Paso 2: Separación en dos cámaras de Faraday independientes (3 m a 14,5 m)
      put('jaula_faraday', 310, 265, 180, { chakra: 5, text: 'Cámara Faraday A' });
      put('man', 310, 342, 64, { pose: 'lotus', chakra: 5 });
      put('panel_divisor', 640, 265, 180, { from: 0.2, chakra: 3, text: 'Aislados · hasta 14,5 m' });
      put('jaula_faraday', 970, 265, 180, { chakra: 4, text: 'Cámara Faraday B' });
      put('woman', 970, 342, 64, { pose: 'lotus', chakra: 4 });
      break;
    case 54:
      // Paso 3: 100 destellos solo al sujeto A; registro EEG al sujeto B en reposo
      put('jaula_faraday', 320, 265, 180, { chakra: 3, text: '100 destellos · Sujeto A' });
      put('destello', 320, 265, 92, { chakra: 3, scale: 1.15 });
      put('jaula_faraday', 960, 265, 180, { chakra: 5, text: 'EEG en reposo · Sujeto B' });
      put('traza_eeg', 960, 265, 118, { from: 0.25, chakra: 4 });
      break;
    case 55:
      // Resultado reportado (25–40 %, ~2/7 en 1994) vs control plano + sin percepción consciente
      put('traza_eeg', 385, 260, 190, { chakra: 3, text: 'Reportado · 25–40 % (sin conciencia)' });
      put('traza_control', 895, 260, 190, { from: 0.22, chakra: 5, maxOpacity: 0.72, text: 'Sesión control · Sin señal' });
      break;

    // ── CAPÍTULO 9: Entre la audacia y la prueba (56..62) ─────────────────────
    case 56:
      // Revisión rigurosa separando evidencia de especulación
      put('lupa_critica', 640, 260, 182, { chakra: 5, text: 'Rigor y lectura crítica' });
      break;
    case 57:
      // Lo confirmado por neurociencia: construcción activa y enigma de la conciencia
      put('cerebro_campo', 400, 265, 162, { chakra: 4, text: 'Confirmado · Construcción perceptiva' });
      put('eye', 880, 265, 138, { from: 0.2, chakra: 5, text: 'Problema abierto de la conciencia' });
      break;
    case 58:
      // Hipótesis sin respaldo físico: gravedad cerebral o materialización
      put('gravity', 400, 265, 148, { chakra: 1, text: 'Gravedad · Sin respaldo físico' });
      put('cube', 880, 265, 138, { from: 0.2, chakra: 2, spin: 0.35, text: 'Materialización · Especulativo' });
      break;
    case 59:
      // Límites metodológicos del Potencial Transferido frente a la etiqueta cuántica
      put('jaula_faraday', 400, 265, 165, { chakra: 2, maxOpacity: 0.65 });
      put('lupa_critica', 870, 265, 170, { from: 0.18, chakra: 1, text: 'Límites metodológicos' });
      break;
    case 60:
      // Muestra muy reducida: N = 7 parejas en 1994
      for (let k = 0; k < 7; k++) {
        put('circle', 250 + k * 130, 265, 32, {
          from: k * 0.06,
          chakra: k < 2 ? 3 : 5,
          maxOpacity: k < 2 ? 1 : 0.45,
          ...(k === 3 ? { text: 'Muestra pequeña · N = 7 parejas (1994)' } : {}),
        });
      }
      break;
    case 61:
      // Selección de picos t en múltiples canales/latencias → riesgo de falsos positivos
      put('curva_ruido', 640, 258, 240, { chakra: 1, scale: 1.02, text: 'Selección de picos · Riesgo de falsos positivos' });
      break;
    case 62:
      // Requisito científico: estudios grandes, prerregistrados y doble ciego
      put('panel_divisor', 640, 265, 195, { chakra: 5 });
      put('traza_eeg', 355, 265, 160, { chakra: 2, text: 'Réplicas mixtas' });
      put('lupa_critica', 915, 265, 158, { from: 0.22, chakra: 4, text: 'Prerregistro y doble ciego' });
      break;

    // ── CAPÍTULO 10: Volver a abrir los ojos (63..69) ─────────────────────────
    case 63:
      // Eco breve solo de episodios ya emitidos (sin spoilers futuros)
      put('circle', 310, 270, 64, { chakra: 5 });
      put('sphere', 640, 270, 82, { from: 0.15, chakra: 'austral', spin: 0.3 });
      put('umbral_eco', 960, 275, 160, { from: 0.3, chakra: 6 });
      break;
    case 64:
      // Este instante cotidiano cuando abrís los ojos
      put('eye', 640, 262, 178, { chakra: 3, text: 'Este instante cotidiano' });
      break;
    case 65:
      // La teoría sintérgica como puente valiente e inconcluso
      put('puente_arco', 640, 268, 235, { chakra: 5, text: 'Un puente valiente e inconcluso' });
      break;
    case 66:
      // Qué parte está afuera y qué parte teje la mente
      put('reticula', 380, 265, 185, { chakra: 5, text: 'El mundo' });
      put('cerebro_campo', 900, 265, 165, { from: 0.2, chakra: 4, text: 'Nuestra mirada' });
      break;
    case 67:
      // Epílogo (p. 89): célula dentro de un organismo mayor
      put('nimeo', 640, 260, 152, { chakra: 4, text: 'Cada conciencia en la red' });
      put('circle', 640, 260, 200, { from: 0.22, chakra: 'austral', maxOpacity: 0.45 });
      break;
    case 68:
      // La retícula se despliega abriéndose en un horizonte limpio bajo la noche
      put('reticula', 640, 260, 275, { from: 0, to: 0.65, chakra: 5, maxOpacity: 0.55 });
      put('sendero_horizonte', 640, 295, 260, { from: 0.35, chakra: 3, scale: 1.04 });
      break;
    case 69:
      // Cierre abierto sin spoilers: horizonte luminoso y pregunta abierta
      put('sendero_horizonte', 640, 295, 265, { chakra: 3, scale: 1.03, wave: 0.07 });
      put('estrella', 640, 145, 42, { chakra: 'austral', scale: 1.08, maxOpacity: 0.8, wave: 0.1 });
      break;
    default:
      throw Error('Falta dirección de escena ' + i);
  }
  return out;
}
