// Solo geometría y pistas JSON v2 para Episodio 03 (El plano astral). El único dibujante es drawPulse.
export const paths = {
  hoja: 'M0 0 H160 L180 20 V120 H0 Z M160 0 V20 H180',
  habitacion:
    'M0 100 H180 M12 100 V14 H168 V100 M26 28 H66 V64 H26 Z M46 28 V64 M26 46 H66 M92 84 H158 V100 M92 84 V72 H112 V84',
  cama: 'M0 70 H160 M10 70 V42 H22 V56 H148 V48 H158 V70 M24 52 H56 V56 H24 Z',
  plano: 'M15 36 L90 6 L165 36 L90 66 Z',
  cebolla:
    'M50 8 C22 18 10 46 10 66 C10 92 28 106 50 106 C72 106 90 92 90 66 C90 46 78 18 50 8 Z M50 24 C32 32 24 52 24 68 C24 85 36 95 50 95 C64 95 76 85 76 68 C76 52 68 32 50 24 Z M50 42 C41 48 37 59 37 69 C37 78 43 84 50 84 C57 84 63 78 63 69 C63 59 59 48 50 42 Z',
  cubo_plano: 'M18 32 H78 V92 H18 Z M18 32 L42 12 H102 L78 32 M102 12 V72 L78 92',
  // Cifras vectoriales limpias y legibles: 139 y 931
  num139:
    'M16 24 L30 10 V92 M16 92 H44 M68 18 C76 8 104 8 104 28 C104 42 90 48 78 50 C94 52 108 60 108 76 C108 94 78 96 66 84 M168 32 C168 12 134 12 134 32 C134 52 168 52 168 32 V72 C168 92 142 96 134 86',
  num931:
    'M50 32 C50 12 16 12 16 32 C16 52 50 52 50 32 V72 C50 92 24 96 16 86 M74 18 C82 8 110 8 110 28 C110 42 96 48 84 50 C100 52 114 60 114 76 C114 94 84 96 72 84 M140 24 L154 10 V92 M140 92 H168',
  huevo_aureo: 'M50 0 C18 0 0 46 0 88 C0 142 20 170 50 170 C80 170 100 142 100 88 C100 46 82 0 50 0 Z',
  calle:
    'M0 100 L68 34 H92 L160 100 M80 34 V100 M10 100 V36 L44 50 V100 M150 100 V36 L116 50 V100 M58 34 V18 H64',
  casa: 'M10 48 L60 8 L110 48 M20 48 V100 H100 V48 M48 100 V70 H72 V100 M28 60 H42 V74 H28 Z M78 60 H92 V74 H78 Z',
  corriente:
    'M0 30 Q35 0 70 30 Q105 60 140 30 Q175 0 210 30 M10 56 Q45 26 80 56 Q115 86 150 56 Q185 26 220 56',
  nube_mental:
    'M28 72 C10 72 4 56 14 44 C10 26 28 14 46 20 C56 6 84 6 94 22 C112 18 128 34 122 52 C130 64 118 76 102 74 H28 Z',
  amanecer:
    'M0 84 H180 M54 84 C54 58 126 58 126 84 M90 46 V24 M62 56 L48 40 M118 56 L132 40 M40 72 L20 66 M140 72 L160 66',
  hilo: 'M0 0 Q50 14 100 0',
  estrella: 'M50 0 Q52 45 100 50 Q52 55 50 100 Q48 55 0 50 Q48 45 50 0 Z',
  borrar: 'M0 0 L60 60 M60 0 L0 60',
  fragmento: 'M10 18 L52 4 L72 34 L36 62 L6 46 Z',
};

const EXACT_WAVE = new Set(['circle', 'num139', 'num931', 'cubo_plano']);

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
    if (Array.isArray(opts.armsTrack)) {
      tracks.arms = opts.armsTrack.map(([p, v]) => [time(p), v]);
    }

    const w = wave ?? (EXACT_WAVE.has(symbol) ? 0.04 : paths[symbol] ? 0.12 : 0.26);
    out.push({
      type: 'pulse',
      id: 'ep3-' + i + '-' + out.length,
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

  const point = (x, y = 289, opts = {}) => put('circle', x, y, 8, { chakra: 3, scale: 1, ...opts });

  switch (i) {
    // ── CAPÍTULO 1: Más allá del papel (0..6) ─────────────────────────────────
    case 0:
      // Continuidad exacta con el plano 55 del Episodio 02
      put('hoja', 640, 289, 395, { scale: 1, chakra: 6 });
      put('circle', 475, 289, 134, { scale: 1 });
      point(475, 289);
      put('circle', 805, 289, 134, { scale: 1 });
      point(805, 289);
      break;
    case 1:
      // Uno de los puntos se levanta del papel
      put('hoja', 640, 325, 370, { scale: 1, chakra: 6 });
      put('circle', 475, 325, 120, { scale: 1 });
      point(475, 325);
      put('circle', 805, 325, 120, { scale: 1 });
      point(805, 325, { dy: -195, scale: 1.5, chakra: 5 });
      break;
    case 2:
      // Ver desde afuera el círculo, el otro círculo y hojas debajo
      put('plano', 640, 415, 240, { chakra: 1, from: 0.45, maxOpacity: 0.65 });
      put('plano', 640, 365, 250, { chakra: 2, from: 0.3, maxOpacity: 0.78 });
      put('plano', 640, 315, 260, { chakra: 6 });
      put('circle', 540, 315, 62, { scale: 1 });
      put('circle', 740, 315, 62, { scale: 1 });
      point(740, 125, { scale: 1.4, chakra: 3 });
      break;
    case 3:
      // La hoja se vuelve una habitación nocturna con cuerpo dormido
      put('habitacion', 640, 295, 330, { scale: 1.02, chakra: 6 });
      put('man', 710, 405, 84, { pose: 'lie', chakra: 5, scale: 1 });
      break;
    case 4:
      // Recorrer ciudades, personas y la sensación de volar
      put('habitacion', 420, 320, 210, { chakra: 6, maxOpacity: 0.55 });
      put('man', 450, 390, 58, { pose: 'lie', chakra: 5, maxOpacity: 0.6 });
      put('man', 540, 340, 92, { pose: 'fly', dx: 290, dy: -155, chakra: 'austral' });
      put('estrella', 940, 150, 32, { from: 0.35, chakra: 3 });
      break;
    case 5:
      // Presentación de la obra base: El plano astral, Charles Webster Leadbeater
      put('book', 640, 265, 165, { chakra: 5, text: 'El plano astral · C. W. Leadbeater' });
      put('huevo_aureo', 640, 265, 235, { from: 0.25, chakra: 6, maxOpacity: 0.55 });
      break;
    case 6:
      // Dónde falla la hoja: los planos se interpenetran en la misma habitación
      put('habitacion', 640, 295, 310, { scale: 1, chakra: 5, maxOpacity: 0.7 });
      for (let k = 0; k < 5; k++) {
        const y0 = 110 + k * 90;
        put('plano', 640, y0, 230, { dy: 295 - y0, chakra: k + 2, maxOpacity: 0.85, scale: 1 });
      }
      break;

    // ── CAPÍTULO 2: Un mundo dentro de otro (7..13) ───────────────────────────
    case 7:
      // Los siete planos de materia, del más denso al más sutil
      for (let k = 0; k < 7; k++) {
        put('circle', 640, 289, 55 + k * 34, {
          from: k * 0.08,
          chakra: k + 1,
          scale: 1.03,
          wave: 0.06,
        });
      }
      break;
    case 8:
      // No estantes ni capas separadas de una cebolla
      put('cebolla', 640, 289, 170, { chakra: 2, text: 'No capas separadas' });
      put('borrar', 640, 289, 120, { from: 0.45, chakra: 1, scale: 1 });
      break;
    case 9:
      // La materia de cada plano atraviesa la del anterior en el mismo lugar
      put('circle', 430, 289, 145, { dx: 210, chakra: 2, scale: 1 });
      put('circle', 850, 289, 145, { dx: -210, chakra: 5, scale: 1 });
      put('circle', 640, 289, 145, { from: 0.45, chakra: 7, scale: 1.08 });
      break;
    case 10:
      // Alrededor de la cama y las paredes coexisten campos invisibles
      put('habitacion', 640, 300, 310, { scale: 1, chakra: 5, maxOpacity: 0.75 });
      put('cama', 735, 395, 110, { scale: 1, chakra: 3, maxOpacity: 0.85 });
      put('wave', 640, 290, 340, { from: 0.2, chakra: 6, maxOpacity: 0.7 });
      put('wave', 640, 230, 300, { from: 0.35, chakra: 7, maxOpacity: 0.6 });
      break;
    case 11:
      // Siete subplanos del plano astral
      for (let k = 0; k < 7; k++) {
        put('plano', 640, 455 - k * 54, 190 - k * 8, {
          from: k * 0.07,
          chakra: k + 1,
          scale: 1.04,
        });
      }
      break;
    case 12:
      // No confundir las dos escalas: 7 planos vs 7 subplanos del astral
      put('circle', 380, 280, 145, { chakra: 6, text: '7 planos generales' });
      put('circle', 380, 280, 95, { chakra: 5, scale: 1 });
      put('circle', 380, 280, 48, { chakra: 4, scale: 1 });
      for (let k = 0; k < 7; k++) {
        put('plano', 900, 430 - k * 46, 130, { chakra: k + 1, scale: 1.02 });
      }
      put('circle', 900, 285, 165, { chakra: 5, text: '7 subplanos astrales', maxOpacity: 0.45 });
      break;
    case 13:
      // Aprender a mirar de otra manera
      put('eye', 640, 289, 175, { chakra: 6, scale: 1.12 });
      put('circle', 640, 289, 240, { from: 0.35, chakra: 5, maxOpacity: 0.5 });
      break;

    // ── CAPÍTULO 3: Aprender a mirar (14..20) ─────────────────────────────────
    case 14:
      // Cubo físico con caras ocultas y perspectiva
      put('cubo_plano', 640, 289, 165, { chakra: 2, text: 'Perspectiva física' });
      break;
    case 15:
      // Vista de cuarta dimensión: cubo 3D mostrando todas sus caras
      put('cube', 640, 289, 165, { chakra: 5, spin: 0.75, text: 'Todas las caras a la vez' });
      put('eye', 310, 289, 85, { from: 0.25, chakra: 6 });
      put('eye', 970, 289, 85, { from: 0.35, chakra: 6 });
      break;
    case 16:
      // Ver más no garantiza entender bien
      put('eye', 450, 289, 135, { chakra: 6 });
      put('vesica', 830, 289, 135, { chakra: 3, from: 0.25 });
      break;
    case 17:
      // Error clásico: mirar 139 y leer 931
      put('num139', 400, 289, 185, { chakra: 5, scale: 1, text: 'Lo visto: 139' });
      put('num931', 880, 289, 185, { from: 0.45, chakra: 2, scale: 1, text: 'Lo leído: 931' });
      break;
    case 18:
      // Primero aparece 139, se desvanece, y la memoria devuelve 931
      put('num139', 640, 289, 220, { from: 0, to: 0.52, chakra: 5, scale: 1 });
      put('num931', 640, 289, 220, { from: 0.48, to: 1, chakra: 2, scale: 1 });
      break;
    case 19:
      // Percepción y memoria al despertar
      put('neuron', 450, 289, 140, { chakra: 6, text: 'Memoria' });
      put('num931', 845, 289, 160, { chakra: 2, scale: 1 });
      break;
    case 20:
      // Tensión interna: si engaña con tres dígitos
      put('num139', 410, 260, 155, { chakra: 5, scale: 1, maxOpacity: 0.75 });
      put('num931', 870, 260, 155, { chakra: 2, scale: 1, maxOpacity: 0.75 });
      put('eye', 640, 415, 95, { from: 0.3, chakra: 3 });
      break;

    // ── CAPÍTULO 4: Los cuerpos invisibles (21..27) ───────────────────────────
    case 21:
      // Conjunto de vehículos que se interpenetran
      put('man', 640, 465, 130, { pose: 'open', chakra: 1, chakras: 'all' });
      put('huevo_aureo', 640, 310, 175, { from: 0.25, chakra: 5, maxOpacity: 0.65 });
      put('huevo_aureo', 640, 310, 225, { from: 0.45, chakra: 7, maxOpacity: 0.5 });
      break;
    case 22:
      // Doble etérico muy pegado al cuerpo físico
      put('man', 640, 465, 135, { pose: 'stand', chakra: 1, scale: 1 });
      put('man', 640, 465, 145, { pose: 'stand', dx: 48, chakra: 4, maxOpacity: 0.85, text: 'Doble etérico' });
      break;
    case 23:
      // Cuerpo astral que se desplaza durante el sueño
      put('man', 420, 465, 125, { pose: 'stand', chakra: 1, maxOpacity: 0.6 });
      put('man', 460, 465, 132, { pose: 'fly', dx: 340, dy: -115, chakra: 5, text: 'Cuerpo astral' });
      break;
    case 24:
      // Cuerpo mental y en el núcleo el cuerpo causal
      put('huevo_aureo', 640, 289, 235, { chakra: 5, maxOpacity: 0.55 });
      put('huevo_aureo', 640, 289, 170, { chakra: 6, text: 'Cuerpo mental' });
      put('sphere', 640, 289, 72, { from: 0.35, chakra: 7, spin: 0.5, text: 'Núcleo causal' });
      break;
    case 25:
      // Aura o huevo áureo alrededor de la silueta
      put('man', 640, 465, 128, { pose: 'meditate', chakra: 6, chakras: 'all' });
      put('huevo_aureo', 640, 325, 220, { chakra: 'austral', text: 'Huevo áureo' });
      break;
    case 26:
      // Los colores del aura cambian con miedo, enojo o afecto
      put('man', 640, 465, 128, { pose: 'open', chakraTrack: [[0, 1], [0.4, 3], [0.75, 4], [1, 6]] });
      put('huevo_aureo', 640, 315, 225, { chakraTrack: [[0, 1], [0.4, 2], [0.75, 4], [1, 6]] });
      break;
    case 27:
      // Imagen potente para emociones, sin evidencia científica de capas sutiles
      put('heart', 440, 289, 120, { chakra: 4, text: 'Emoción' });
      put('wave', 840, 289, 170, { chakra: 5, from: 0.25 });
      break;

    // ── CAPÍTULO 5: La geografía de lo invisible (28..34) ─────────────────────
    case 28:
      // Recorrido por los siete subplanos
      for (let k = 0; k < 7; k++) {
        put('plano', 640, 475 - k * 56, 200 - k * 10, { from: k * 0.06, chakra: k + 1 });
      }
      break;
    case 29:
      // Séptimo subplano: sombrío, pesado, fluido oscuro y viscoso
      put('wave', 640, 375, 390, { chakra: 1, wave: 0.42, text: 'Séptimo subplano' });
      put('wave', 640, 255, 360, { chakra: 1, wave: 0.38, maxOpacity: 0.7 });
      put('man', 640, 455, 108, { pose: 'walk', dx: 60, chakra: 1, maxOpacity: 0.85 });
      break;
    case 30:
      // Subplanos intermedios: mismas calles y casas con luz distinta
      put('calle', 640, 305, 310, { chakra: 5, text: 'Trasfondo físico' });
      break;
    case 31:
      // Tres subplanos superiores: materia plástica moldeada por habitantes
      for (let k = 0; k < 3; k++) {
        put('plano', 640, 365 - k * 95, 210 - k * 15, { chakra: 5 + k, from: k * 0.15 });
      }
      put('nube_mental', 640, 175, 115, { from: 0.45, chakra: 7 });
      break;
    case 32:
      // Calle desconocida de noche cambia al recordar tu propia casa
      put('calle', 640, 305, 300, { from: 0, to: 0.54, chakra: 6 });
      put('casa', 640, 295, 225, { from: 0.46, to: 1, chakra: 3, text: 'Tu casa' });
      break;
    case 33:
      // El paisaje responde a lo que llevás adentro
      put('man', 420, 455, 118, { pose: 'stand', chakra: 5 });
      put('casa', 840, 295, 200, { chakra: 3, from: 0.2 });
      put('wave', 630, 295, 145, { chakra: 6, from: 0.3 });
      break;
    case 34:
      // Dónde termina el paisaje y dónde empieza la memoria
      put('horizon', 430, 305, 175, { chakra: 5, text: 'Paisaje' });
      put('neuron', 860, 289, 145, { chakra: 6, text: 'Memoria' });
      break;

    // ── CAPÍTULO 6: Los viajeros de la noche (35..41) ─────────────────────────
    case 35:
      // Habitantes humanos encarnados (vivos)
      put('man', 430, 455, 115, { pose: 'stand', chakra: 4 });
      put('woman', 850, 455, 115, { pose: 'stand', chakra: 5 });
      break;
    case 36:
      // Al dormir, el cuerpo astral se desprende del cuerpo físico y flota cerca
      put('cama', 640, 435, 215, { chakra: 6, scale: 1 });
      put('man', 640, 415, 110, { pose: 'lie', chakra: 1, maxOpacity: 0.65, scale: 1 });
      put('man', 640, 385, 112, { pose: 'fly', dy: -165, chakra: 5 });
      break;
    case 37:
      // Recuerdo fragmentario que se borra al despertar
      for (let k = 0; k < 5; k++) {
        put('fragmento', 260 + k * 190, 250 + (k % 2 ? 75 : -45), 62, {
          from: k * 0.08,
          to: 0.72 + k * 0.05,
          dy: -40,
          turn: 35,
          chakra: k + 2,
          maxOpacity: 0.75,
        });
      }
      break;
    case 38:
      // Discípulos con continuidad de conciencia
      put('man', 640, 455, 130, { pose: 'meditate', chakra: 6, chakras: 'all', text: 'Continuidad' });
      put('infinity', 640, 155, 120, { from: 0.25, chakra: 5 });
      break;
    case 39:
      // Contraste entre memoria rota y memoria sin cortes
      put('fragmento', 340, 289, 80, { chakra: 2, maxOpacity: 0.65 });
      put('fragmento', 445, 345, 58, { chakra: 2, maxOpacity: 0.55 });
      put('infinity', 860, 289, 155, { chakra: 5, text: 'Sin cortes' });
      break;
    case 40:
      // Enlace con EP01 (viajeros) y EP02 (chispa y hilo)
      put('ship', 360, 289, 115, { chakra: 5, text: 'EP01 · Viajeros' });
      put('hilo', 640, 289, 210, { chakra: 3, from: 0.25 });
      put('estrella', 900, 289, 105, { chakra: 3, from: 0.3, text: 'EP02 · Chispa' });
      break;
    case 41:
      // Qué queda de las horas dormidos en la habitación
      put('habitacion', 640, 295, 310, { chakra: 6, scale: 1 });
      put('man', 710, 405, 84, { pose: 'lie', chakra: 5, scale: 1 });
      point(640, 165, { from: 0.35, chakra: 3, scale: 1.5 });
      break;

    // ── CAPÍTULO 7: Después de la muerte (42..48) ─────────────────────────────
    case 42:
      // Aparece una figura conocida (contorno memorable que volverá en Cap. 9)
      put('man', 410, 460, 122, { pose: 'stand', chakra: 5 });
      put('woman', 860, 460, 126, { pose: 'stand', from: 0.2, chakra: 3, text: 'Figura conocida' });
      break;
    case 43:
      // Capítulo III: después de la muerte en la tradición teosófica
      put('book', 410, 289, 140, { chakra: 6, text: 'Cap. III · Leadbeater' });
      put('woman', 860, 460, 124, { pose: 'stand', chakra: 3, maxOpacity: 0.85 });
      break;
    case 44:
      // Atraviesa subplanos según el peso de sus deseos y afectos
      for (let k = 0; k < 4; k++) {
        put('plano', 640, 440 - k * 82, 220, { chakra: k + 2, maxOpacity: 0.55 });
      }
      put('woman', 640, 455, 115, { pose: 'stand', dy: -115, chakra: 4 });
      break;
    case 45:
      // Duelo con respeto y cautela, sin certezas dogmáticas
      put('heart', 640, 280, 130, { chakra: 4, scale: 1.04 });
      put('circle', 640, 280, 200, { from: 0.3, chakra: 5, maxOpacity: 0.45 });
      break;
    case 46:
      // Dos remanentes: la sombra y el cascarón
      put('woman', 410, 460, 122, { pose: 'stand', chakra: 6, maxOpacity: 0.65, text: 'La sombra' });
      put('woman', 870, 460, 122, { pose: 'stand', from: 0.35, chakra: 5, maxOpacity: 0.42, text: 'El cascarón' });
      break;
    case 47:
      // La conciencia siguió; queda sombra o cascarón vacío repitiendo gestos
      put('estrella', 640, 240, 45, { dy: -165, chakra: 7 });
      put('woman', 460, 460, 118, { pose: 'stand', chakra: 6, maxOpacity: 0.55 });
      put('woman', 820, 460, 118, { pose: 'stand', dx: 35, chakra: 5, maxOpacity: 0.38, armsTrack: [[0, 0.2], [0.5, 0.55], [1, 0.2]] });
      break;
    case 48:
      // ¿Alcanza con reconocer una voz para saber quién habla?
      put('man', 380, 460, 120, { pose: 'stand', chakra: 5 });
      put('wave', 640, 290, 165, { chakra: 3, from: 0.25 });
      put('woman', 900, 460, 124, { pose: 'stand', chakra: 3, text: '¿Quién habla?' });
      break;

    // ── CAPÍTULO 8: Los habitantes invisibles (49..55) ────────────────────────
    case 49:
      // Habitantes no humanos con naturalezas muy diferentes
      put('seedOfLife', 310, 289, 105, { chakra: 3 });
      put('corriente', 640, 289, 145, { chakra: 4 });
      put('wings', 970, 260, 125, { chakra: 7 });
      break;
    case 50:
      // Esencia elemental: campo plástico que se condensa ante un pensamiento
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        put('circle', 640 + 210 * Math.cos(a), 289 + 140 * Math.sin(a), 24, {
          dx: -135 * Math.cos(a),
          dy: -90 * Math.sin(a),
          chakra: 3,
        });
      }
      put('nube_mental', 640, 289, 130, { from: 0.4, chakra: 5, text: 'Esencia elemental' });
      break;
    case 51:
      // Espíritus de la naturaleza esquivando las corrientes humanas
      put('man', 640, 460, 115, { pose: 'stand', chakra: 1, maxOpacity: 0.7 });
      put('corriente', 350, 230, 185, { dx: -75, dy: -40, chakra: 4, text: 'Espíritus de la naturaleza' });
      put('corriente', 930, 320, 185, { dx: 75, dy: -50, chakra: 4 });
      break;
    case 52:
      // Devas: evolución paralela elevada
      put('wings', 640, 340, 170, { dy: -110, chakra: 7, text: 'Devas' });
      put('merkaba', 640, 220, 95, { from: 0.25, dy: -55, chakra: 7, spin: 0.45 });
      break;
    case 53:
      // Tres presencias y tres movimientos distintos simultáneos
      put('seedOfLife', 280, 289, 95, { turn: 75, chakra: 3, text: 'Elemental' });
      put('corriente', 640, 320, 155, { dx: 55, dy: -35, chakra: 4, text: 'Naturaleza' });
      put('wings', 1000, 370, 120, { dy: -145, chakra: 7, text: 'Devas' });
      break;
    case 54:
      // Mapa simbólico de la teosofía del siglo XIX, no zoología verificable
      put('book', 640, 289, 155, { chakra: 6, text: 'Teosofía · Siglo XIX' });
      put('flowerOfLife', 640, 289, 230, { from: 0.25, chakra: 5, maxOpacity: 0.45 });
      break;
    case 55:
      // Materia plástica que obedece al pensamiento
      put('neuron', 420, 289, 125, { chakra: 6 });
      put('nube_mental', 840, 289, 150, { from: 0.25, chakra: 3, scale: 1.15 });
      break;

    // ── CAPÍTULO 9: Cuando el pensamiento adquiere forma (56..62) ─────────────
    case 56:
      // Habitantes artificiales creados por nosotros mismos
      put('man', 420, 460, 120, { pose: 'stand', chakra: 5 });
      put('nube_mental', 760, 240, 115, { dx: 120, chakra: 3, from: 0.2 });
      put('nube_mental', 790, 360, 88, { dx: 110, chakra: 6, from: 0.4 });
      break;
    case 57:
      // Enlace editorial con los seres-pensamientos de El Ser Uno (EP01)
      put('book', 380, 289, 130, { chakra: 5, text: 'EP01 · El Ser Uno' });
      put('nube_mental', 860, 289, 155, { chakra: 7, text: 'Seres-pensamientos' });
      break;
    case 58:
      // Un pensamiento intenso se reviste de esencia elemental y dura un tiempo
      put('neuron', 400, 289, 120, { chakra: 6 });
      put('circle', 840, 289, 135, { chakra: 3, from: 0.2 });
      put('nube_mental', 840, 289, 115, { chakra: 5, from: 0.45 });
      break;
    case 59:
      // El recuerdo del viajero dibuja EXACTAMENTE la figura conocida del Cap. 7
      put('man', 410, 460, 122, { pose: 'stand', chakra: 5 });
      put('wave', 635, 250, 155, { chakra: 6, from: 0.15 });
      put('woman', 860, 460, 126, { pose: 'stand', from: 0.35, chakra: 3, text: 'Forma del recuerdo' });
      break;
    case 60:
      // Presencia y forma creada se ven iguales (paralelo literario, no corroboración)
      put('woman', 430, 460, 124, { pose: 'stand', chakra: 3, text: '¿Presencia?' });
      put('woman', 850, 460, 124, { pose: 'stand', chakra: 3, text: '¿Recuerdo?' });
      break;
    case 61:
      // Reflexión cotidiana: cuánto dura una frase dicha en enojo en otra persona
      put('man', 370, 460, 118, { pose: 'stand', chakra: 1 });
      put('wave', 540, 290, 140, { dx: 175, chakra: 1, wave: 0.38 });
      put('woman', 910, 460, 118, { pose: 'stand', chakraTrack: [[0, 4], [0.55, 1], [1, 2]] });
      break;
    case 62:
      // Responsabilidad de lo que pensamos y decimos cada día
      put('man', 430, 460, 118, { pose: 'open', chakra: 4 });
      put('woman', 850, 460, 118, { pose: 'open', chakra: 4 });
      put('heart', 640, 260, 95, { from: 0.3, chakra: 4 });
      break;

    // ── CAPÍTULO 10: El regreso (63..69) ──────────────────────────────────────
    case 63:
      // Reaparece 931 en la oscuridad
      put('num931', 640, 289, 215, { chakra: 2, scale: 1 });
      break;
    case 64:
      // Se da vuelta y vuelve a mostrarse el original: 139
      put('num931', 640, 289, 215, { from: 0, to: 0.52, chakra: 2, scale: 1 });
      put('num139', 640, 289, 215, { from: 0.48, to: 1, chakra: 5, scale: 1 });
      break;
    case 65:
      // La habitación vuelve; la silueta regresa al cuerpo y entra el amanecer
      put('habitacion', 640, 300, 310, { scale: 1, chakra: 6 });
      put('man', 710, 405, 84, { pose: 'lie', chakra: 5, scale: 1 });
      put('man', 710, 250, 84, { pose: 'fly', dy: 155, chakra: 'austral', maxOpacity: 0.85 });
      put('amanecer', 355, 225, 130, { from: 0.4, chakra: 3 });
      break;
    case 66:
      // Síntesis EP01 (universo que se conoce) y EP02 (chispa + hilo)
      put('galaxy', 390, 289, 135, { chakra: 6, text: 'EP01' });
      put('hilo', 640, 289, 190, { chakra: 3, from: 0.25 });
      put('estrella', 890, 289, 115, { chakra: 3, from: 0.3, text: 'EP02' });
      break;
    case 67:
      // Leadbeater dejó un mapa minucioso; abierta la duda entre realidad externa y mente
      put('flowerOfLife', 420, 289, 140, { chakra: 5, text: 'Mapa astral' });
      put('neuron', 860, 289, 140, { chakra: 6, text: 'Mente' });
      break;
    case 68:
      // Esta noche, lugar desconocido, alguien conocido, o volar
      put('man', 540, 360, 108, { pose: 'fly', dx: 180, dy: -100, chakra: 'austral' });
      put('estrella', 380, 170, 28, { chakra: 3, from: 0.2 });
      put('estrella', 920, 160, 32, { chakra: 5, from: 0.35 });
      break;
    case 69:
      // Cierre propuesto: silencio y una única esfera luminosa pulsante sobre fondo oscuro (puente a EP04)
      put('sphere', 640, 289, 135, {
        chakra: 'austral',
        spin: 0.35,
        scale: 1.04,
        wave: 0.16,
      });
      break;
    default:
      throw Error('Falta dirección de escena ' + i);
  }
  return out;
}
