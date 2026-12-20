// Solo geometría y pistas JSON v2. El único dibujante es drawPulse.
const paths = {
  hoja: 'M0 0 H160 L180 20 V120 H0 Z M160 0 V20 H180',
  lapiz: 'M0 40 L6 24 L79 -49 L90 -38 L17 34 Z M6 24 L17 34 M70 -40 L81 -29 M74 -44 L85 -33 M3 33 L7 37',
  linea: 'M0 20 L100 0',
  agua: 'M0 10 Q25 0 50 10 Q75 20 100 10 Q125 0 150 10 Q175 20 200 10 M0 21 Q25 11 50 21 Q75 31 100 21 Q125 11 150 21 Q175 31 200 21 M0 32 Q25 22 50 32 Q75 42 100 32 Q125 22 150 32 Q175 42 200 32',
  rayo: 'M0 0 L-11 50 L0 45 L-6 100 L16 33 L5 39 Z',
  huevo: 'M50 0 C17 0 0 58 0 85 C0 158 100 158 100 85 C100 58 83 0 50 0 Z',
  brote: 'M50 100 Q60 48 23 25 M50 70 Q0 70 0 10 Q61 12 50 70 M50 82 Q98 82 100 36 Q55 35 50 82 L84 51',
  pausa: 'M0 0 H16 V70 H0 Z M35 0 H51 V70 H35 Z',
  luna: 'M56 0 C-31 14 -4 122 95 87 C37 88 19 32 56 0 Z',
  horno:
    'M0 100 V56 C0 -15 120 -15 120 56 V100 Z M13 100 V57 C13 0 107 0 107 57 V100 M23 83 C23 48 97 48 97 83 Z M40 60 L46 69 M55 55 L61 65 M70 56 L76 68',
  calendario:
    'M0 10 H120 V103 H0 Z M0 30 H120 M26 0 V20 M94 0 V20 M20 49 H100 M20 68 H100 M20 87 H100 M40 40 V95 M80 40 V95',
  cinco: 'M85 5 H20 L13 49 Q92 15 88 77 C80 124 13 107 9 91',
  escalera: 'M0 90 H32 V60 H64 V30 H96 V0 H128',
  borrar: 'M0 0 L60 60 M60 0 L0 60',
  llama:
    'M50 0 C88 32 34 42 85 27 C123 110 32 130 10 78 Q-2 58 17 35 Q20 57 36 48 Q56 34 50 0 Z M50 98 Q28 81 55 57 Q76 82 50 98 Z',
  hilo: 'M0 0 Q50 14 100 0',
  abanico: 'M0 0 H46 L100 -30 M46 0 L100 -14 M46 0 H100 M46 0 L100 14 M46 0 L100 30',
  piedra: 'M0 63 L19 24 L66 12 L100 52 L70 85 L21 87 Z M0 63 L40 53 L66 12 M40 53 L70 85 M40 53 L100 52',
  ciervo:
    'M6 45 L60 46 L77 21 L84 24 L98 29 L94 35 L84 35 L73 64 L66 68 L68 99 H63 L54 67 L28 65 L17 80 L19 99 H14 L9 80 L15 63 Z M78 23 L64 12 L63 1 M68 15 L57 12 M81 21 L88 9 L86 1 M88 9 L98 4',
  umbral:
    'M0 100 H100 M10 100 V41 C10 -9 90 -9 90 41 V100 M21 100 V41 C21 5 79 5 79 41 V100 M6 49 H26 M74 49 H94',
  templo:
    'M0 30 L60 0 L120 30 Z M8 36 H112 M14 36 V88 H25 V36 M49 36 V88 H60 V36 M88 36 V88 H99 V36 M6 88 H114 M0 96 H120',
  lira: 'M0 0 C46 45 -26 80 50 100 C126 80 54 45 100 0 M10 20 H90 M26 20 V87 M42 20 V95 M58 20 V95 M74 20 V87',
  estrella: 'M50 0 Q52 45 100 50 Q52 55 50 100 Q48 55 0 50 Q48 45 50 0 Z',
  camino: 'M0 85 C155 93 9 23 100 0 M60 85 C156 76 40 22 100 0',
};

export function stage(i, motif, start, end) {
  const out = [];
  const human = (s) => ['man', 'woman'].includes(s);
  const time = (p) => (p === 1 ? end : start + (end - start) * p);
  function put(symbol, x = 640, y = 289, size = 155, opts = {}) {
    const { from = 0, to = 1, dx = 0, dy = 0, chakra = 'austral', text, turn = 0, scale = 1.08, xy } = opts;
    const a = time(from),
      b = time(to),
      fade = Math.min(0.45, (b - a) * 0.2);
    const tracks = {
      opacity: [
        [a, 0],
        [a + fade, 1],
        [b - fade, 1],
        [b, 0],
      ],
      scale: [
        [a, 1],
        [b, scale],
      ],
      glow: [
        [a, 0.94],
        [(a + b) / 2, 1.22],
        [b, 1],
      ],
    };
    if (a === 0) tracks.opacity[0][1] = 1;
    if (b === end && i === 55) tracks.opacity.at(-1)[1] = 1;
    if (dx)
      tracks.x = [
        [a, x],
        [b, x + dx],
      ];
    if (dy)
      tracks.y = [
        [a, y],
        [b, y + dy],
      ];
    if (turn)
      tracks.rotation = [
        [a, 0],
        [b, turn],
      ];
    if (xy)
      for (const [k, key] of ['x', 'y'].entries()) tracks[key] = xy.map((pt) => [time(pt[0]), pt[k + 1]]);
    out.push({
      type: 'pulse',
      id: 'ep2-' + i + '-' + out.length,
      cue: i,
      motif,
      symbol,
      pose: opts.pose,
      ...(paths[symbol] ? { svgPath: paths[symbol] } : { shape: symbol }),
      x,
      y,
      size,
      chakra,
      text,
      wave: symbol === 'circle' ? 0.045 : paths[symbol] ? 0.135 : 0.31,
      tracks,
    });
  }
  const pair = (a, b, labels = []) => {
    put(a, 338, human(a) ? 427 : 269, 146, { dx: 82, chakra: 3, text: labels[0] });
    put(b, 942, human(b) ? 427 : 269, 146, { dx: -82, text: labels[1] });
  };
  const people = () => {
    for (let j = 0; j < 5; j++)
      put(j % 2 ? 'woman' : 'man', 240 + j * 200, 425, 105, { chakra: j + 1, dy: -24 });
  };
  const point = (x, from = 0) => put('circle', x, 289, 8, { from, chakra: 3 });
  switch (i) {
    case 0: {
      put('hoja', 640, 289, 385, { scale: 1, chakra: 6 });
      put('circle', 640, 289, 175, { scale: 1 });
      const xy = Array.from({ length: 49 }, (_, k) => [
        0.04 + (0.12 * k) / 48,
        715 + 175 * Math.cos((k * Math.PI) / 24),
        214 + 175 * Math.sin((k * Math.PI) / 24),
      ]);
      xy.push([0.21, 890, 214], [0.29, 715, 214], [0.41, 715, 214], [0.52, 975, 415]);
      put('lapiz', 890, 214, 75, { xy, scale: 1, chakra: 3, to: 0.69 });
      point(640, 0.29);
      for (let k = 1; k <= 10; k++)
        put(
          'circle',
          640 + 40 * Math.sqrt(k) * Math.cos(k * 2.4),
          289 + 40 * Math.sqrt(k) * Math.sin(k * 2.4),
          5,
          { from: 0.72 + k * 0.02, chakra: 3 },
        );
      break;
    }
    case 1:
      put('book', 640, 250, 160, { text: 'La doctrina secreta · Helena Blavatsky' });
      break;
    case 2:
      put('hoja', 640, 289, 350);
      put('linea', 640, 289, 270, { from: 0.36, turn: -26, chakra: 2 });
      break;
    case 3:
      put('circle');
      put('circle', 640, 289, 11, { dx: 335, chakra: 3 });
      break;
    case 4:
      put('circle', 640, 265, 171, { text: 'La raíz' });
      put('circle', 640, 265, 10, { from: 0.38, chakra: 3 });
      break;
    case 5:
      pair('hoja', 'eye');
      break;
    case 6:
      pair('galaxy', 'woman');
      break;
    case 7:
      put('agua', 640, 323, 443, { dy: -48 });
      break;
    case 8:
      put('wings', 640, 223, 218);
      put('brote', 640, 437, 65, { from: 0.46, chakra: 4 });
      break;
    case 9:
      put('agua', 640, 397, 390);
      put('rayo', 640, 95, 97, { dy: 201, from: 0.34, chakra: 3 });
      break;
    case 10:
      put('huevo');
      put('rayo', 640, 86, 80, { dy: 195, chakra: 3, to: 0.6 });
      put('brote', 640, 280, 66, { from: 0.55, chakra: 4 });
      break;
    case 11:
      put('huevo', 640, 289, 205);
      put('planet', 640, 289, 66, { scale: 1.85 });
      break;
    case 12:
      put('nimeo', 640, 289, 191, { turn: 65 });
      point(640);
      break;
    case 13:
      pair('book', 'agua');
      break;
    case 14:
      put('wave', 640, 289, 288, { scale: 0.2 });
      break;
    case 15:
      put('pausa', 640, 289, 125, { chakra: 6 });
      break;
    case 16:
      pair('spiral', 'luna', ['Manvantara', 'Pralaya']);
      break;
    case 17:
      pair('estrella', 'luna', ['Actividad', 'Reposo']);
      break;
    case 18:
      pair('planet', 'ringedPlanet');
      put('estrella', 401, 270, 32, { dx: 484, chakra: 3 });
      break;
    case 19:
      put('luna', 349, 138, 79, { dy: 78 });
      put('horno', 752, 296, 174, { from: 0.34, chakra: 2, text: 'Panadería' });
      break;
    case 20:
      for (let j = 1; j <= 3; j++) put('circle', 640, 289, j * 68, { chakra: 2 * j, scale: 1.18 - j * 0.09 });
      break;
    case 21:
      for (let j = 0; j < 7; j++)
        put('planet', 190 + 150 * j, 284, 59, { from: j * 0.077, chakra: j + 1, text: String(j + 1) });
      break;
    case 22:
      put('book', 640, 248, 162, { text: '«Razas raíz» · Clasificación esotérica' });
      break;
    case 23:
      put('cinco', 640, 234, 131, { text: '¿Por qué la quinta?' });
      break;
    case 24:
      put('calendario', 640, 245, 152, { text: '¿Qué lo demuestra?' });
      break;
    case 25:
      put('escalera', 640, 275, 235, { text: 'El riesgo de jerarquizar' });
      put('borrar', 640, 266, 147, { from: 0.5, chakra: 1 });
      break;
    case 26:
      people();
      break;
    case 27:
      pair('ship', 'book', ['El Ser Uno', 'Estancias de Dzyan']);
      break;
    case 28:
      put('book', 640, 252, 183, { text: 'Estancia VII · Los padres del hombre en la Tierra' });
      put('estrella', 640, 148, 38, { from: 0.28, dy: 86, chakra: 3 });
      break;
    case 29:
      put('abanico', 640, 290, 328, { to: 0.64 });
      put('hilo', 640, 288, 384, { from: 0.6 });
      for (let j = 0; j < 7; j++)
        put('circle', 340 + j * 100, 314 - 20 * ((j - 3) / 3) ** 2, 36, {
          from: 0.62 + j * 0.04,
          chakra: j + 1,
        });
      break;
    case 30:
      put('hilo', 640, 290, 389);
      for (let j = 0; j < 7; j++)
        put('circle', 340 + j * 100, 317 - 20 * ((j - 3) / 3) ** 2, 39, { chakra: j + 1 });
      put('heart', 640, 316, 97, { from: 0.6, chakra: 4 });
      break;
    case 31:
      put('luna', 640, 133, 80);
      put('agua', 640, 380, 414);
      for (let j = 0; j < 3; j++)
        put('luna', 396 + j * 244, 380, 38, { from: 0.25 + j * 0.13, dy: 18, chakra: 6 });
      break;
    case 32:
      put('llama', 640, 135, 94, { chakra: 2 });
      put('hilo', 640, 300, 108, { turn: 0, from: 0.1 });
      out.at(-1).rotation = 90;
      put('estrella', 640, 410, 48, { chakra: 3, text: 'Fohat' });
      break;
    case 33:
      put('piedra', 340, 295, 109, { chakra: 1 });
      put('brote', 640, 295, 112, { from: 0.36, chakra: 4 });
      put('ciervo', 940, 295, 119, { from: 0.68, chakra: 3 });
      break;
    case 34:
      put('man', 640, 420, 149, { pose: 'meditate', text: 'Manu · El Pensador', chakra: 7 });
      for (let j = 0; j < 7; j++)
        put(
          'estrella',
          640 + 322 * Math.cos((j * Math.PI) / 6),
          338 - 237 * Math.sin((j * Math.PI) / 6),
          25,
          { chakra: j + 1, dy: 29 },
        );
      break;
    case 35:
      put('planet', 640, 411, 117);
      for (let j = -1; j <= 1; j++) put('man', 640 + j * 260, 146, 69, { dx: -j * 98, dy: 168, chakra: 6 });
      break;
    case 36:
      put('luna', 640, 150, 95, { chakra: 6 });
      for (const d of [-1, 1]) put('man', 640 + d * 180, 452, 118, { dx: d * 59, chakra: 7 });
      break;
    case 37:
      for (const d of [-1, 1]) put('man', 640, 444, 153, { dx: d * 210, chakra: d === 1 ? 6 : 4 });
      break;
    case 38:
      for (let j = 0; j < 7; j++)
        put('planet', 190 + 150 * j, 285, j === 3 ? 84 : 54, {
          from: j * 0.04,
          chakra: j + 1,
          text: j === 3 ? 'D · Tierra' : '',
        });
      break;
    case 39:
      put('man', 411, 439, 141, { chakra: 7, text: 'Primera ronda' });
      put('man', 875, 439, 149, { from: 0.35, chakra: 2, text: 'Segunda ronda' });
      break;
    case 40:
      put('woman', 469, 413, 174, { pose: 'meditate', chakra: 6 });
      put('man', 578, 420, 134, { dx: 260, from: 0.44, chakra: 7 });
      break;
    case 41:
      put('woman', 640, 461, 162, { chakra: 7 });
      put('llama', 640, 80, 62, { dy: 173, scale: 0.45, chakra: 3 });
      break;
    case 42:
      put('umbral', 763, 282, 208, { chakra: 3 });
      put('man', 435, 456, 157, { pose: 'meditate', chakra: 7 });
      put('estrella', 765, 242, 55, { from: 0.3 });
      break;
    case 43:
      put('camino', 640, 315, 216);
      put('man', 406, 485, 89, { dx: 299, dy: -221, scale: 0.44 });
      put('estrella', 840, 115, 50, { chakra: 3 });
      break;
    case 44:
      pair('lira', 'templo', ['Las artes', 'Los cimientos']);
      break;
    case 45:
    case 51:
      put(i === 45 ? 'estrella' : 'spiral', 640, 289, 93, { turn: 90, chakra: 3 });
      for (let j = 0; j < 7; j++) {
        const a = (j * 2 * Math.PI) / 7;
        put('estrella', 640 + 93 * Math.cos(a), 289 + 64 * Math.sin(a), 26, {
          dx: 302 * Math.cos(a),
          dy: 141 * Math.sin(a),
          chakra: j + 1,
        });
      }
      break;
    case 46:
      pair('camino', 'man');
      break;
    case 47:
      pair('estrella', 'neuron');
      break;
    case 48:
      pair('ship', 'spiral');
      break;
    case 49:
      people();
      put('planet', 640, 88, 53);
      break;
    case 50:
      pair('ship', 'estrella', ['', 'Alfa Centauri']);
      break;
    case 52:
      pair('wave', 'book', ['Diálogo', 'Versos y comentario']);
      break;
    case 53:
      pair('galaxy', 'circle');
      break;
    case 54:
    case 55:
      put('hoja', 640, 289, 395, { scale: 1, chakra: 6 });
      put('circle', 475, 289, 134, { scale: 1 });
      point(475);
      put('circle', 805, 289, 134, { scale: 1, from: i === 54 ? 0.24 : 0 });
      point(805, i === 54 ? 0.56 : 0);
      break;
    default:
      throw Error('Falta dirección de escena ' + i);
  }
  return out;
}
