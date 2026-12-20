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
  telefono:
    'M10 0 H70 Q80 0 80 10 V145 Q80 155 70 155 H10 Q0 155 0 145 V10 Q0 0 10 0 Z M30 9 H50 M33 145 H47 M10 24 H61 V50 H20 L10 58 Z M19 34 H51 M19 41 H39',
  burbuja:
    'M10 0 H110 Q120 0 120 10 V60 Q120 70 110 70 H37 L10 94 V70 Q0 70 0 60 V10 Q0 0 10 0 Z M19 24 H101 M19 45 H76',
  enviar: 'M0 0 L120 36 L0 72 L20 36 Z M20 36 H120',
  captura:
    'M0 25 V0 H25 M75 0 H100 V25 M100 75 V100 H75 M25 100 H0 V75 M15 31 H85 V69 H15 Z M26 44 H74 M26 56 H59',
  borrar: 'M0 0 L60 60 M60 0 L0 60',
  llamada: 'M0 8 L18 0 L35 30 L22 42 Q36 69 61 78 L72 65 L100 80 L92 100 Q16 92 0 8 Z',
  eslabon: 'M20 0 H80 C110 0 110 40 80 40 H20 C-10 40 -10 0 20 0 Z',
  foto: 'M0 0 H100 V120 H0 Z M10 10 H90 V88 H10 Z M10 75 L35 48 L60 68 L74 54 L90 74 M32 103 H68',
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
      pair('heart', 'neuron');
      break;
    case 28:
      put('telefono', 640, 245, 160, { text: '23:00' });
      put('burbuja', 669, 291, 51, { from: 0.32, chakra: 3 });
      break;
    case 29:
      put('telefono', 640, 289, 200);
      put('enviar', 682, 406, 32, { chakra: 4 });
      break;
    case 30:
      pair('heart', 'neuron', ['Kama · Deseo', 'Manas · Mente']);
      break;
    case 31:
      pair('burbuja', 'lapiz');
      break;
    case 32:
      pair('magnet', 'neuron');
      break;
    case 33:
      pair('woman', 'man', ['Amistad']);
      put('heart', 640, 246, 74, { from: 0.48, chakra: 4 });
      break;
    case 34:
      put('telefono', 360);
      put('enviar', 382, 349, 47, { from: 0.51, dx: 553, dy: -117, scale: 1.7, chakra: 3 });
      break;
    case 35:
    case 36:
    case 40:
      pair('telefono', 'telefono');
      put('captura', i === 35 ? 402 : 640, 298, 67, { dx: i === 35 ? 481 : 0, chakra: 3 });
      if (i === 36) put('borrar', 373, 338, 44, { from: 0.25, chakra: 1 });
      if (i === 40) put('barrier', 640, 297, 125, { from: 0.4, chakra: 1 });
      break;
    case 37:
      for (let j = 0; j < 7; j++)
        put('eslabon', 250 + j * 130, 289, 92, { from: j * 0.08, turn: j % 2 ? 28 : -28, chakra: j + 1 });
      break;
    case 38:
      for (let j = -1; j <= 1; j++) put('burbuja', 398, 290, 72, { dx: 427, dy: j * 180, chakra: 4 + j });
      break;
    case 39:
      pair('infinity', 'man');
      break;
    case 41:
      put('llamada', 640, 289, 133, { turn: 15, chakra: 4 });
      put('circle', 640, 289, 173, { scale: 1.44 });
      break;
    case 42:
      put('estrella', 640, 351, 98, { dy: -192, chakra: 3 });
      put('horizon', 640, 377, 246);
      break;
    case 43:
      pair('telefono', 'burbuja');
      break;
    case 44:
      pair('foto', 'woman');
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
      pair('foto', 'neuron');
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
      pair('burbuja', 'book', ['Diálogo', 'Versos y comentario']);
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
