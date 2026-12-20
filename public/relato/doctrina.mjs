// Láminas del episodio 02. Coordenadas de diseño en 1280 × 720.
export const plates = [
  'círculo|hoja|línea|interior|raíz|papel|identidad',
  'agua|vibración|rayo|huevo|germen|átomo|poema',
  'voz|pausa|manvantara|pralaya|globo|panadería|ritmos',
  'rondas|razas raíz|quinta|calendario|jerarquía|dignidad|impulsos',
  'mensaje|pantalla|Kama|mente|deseo|amistad|enviar',
  'captura|borrar|causas|cadena|vidas|daño|llamar',
  'mañana|conversación|recuerdos|destellos|peregrinación|memoria|origen',
  'viajeros|Alfa Centauri|colores|versos|creador|segundo círculo|puntos',
].flatMap((row) => row.split('|'));

const tau = Math.PI * 2;
const clamp = (x) => Math.min(1, Math.max(0, x));
const gold = '#f4c477',
  aqua = '#83e0d6',
  ivory = '#fff1ce',
  ink = '#192e40',
  red = '#ff907a';

export function illustrate(c, n, elapsed, span) {
  const p = clamp(elapsed / span);
  const ease = (start, end) => {
    const t = clamp((p - start) / (end - start));
    return t * t * (3 - 2 * t);
  };
  const phase = tau * p;
  const line = (coords, color = gold, width = 3) => {
    c.beginPath();
    for (let j = 0; j < coords.length; j += 2) c.lineTo(coords[j], coords[j + 1]);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  };
  function oval(x, y, rx, ry, color, fill = false, width = 3) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
  }
  const dot = (x, y, r, color = gold) => oval(x, y, r, r, color, true);
  const ring = (x, y, r, color = gold, w = 3) => oval(x, y, r, r, color, false, w);
  function rect(x, y, w, h, color, r = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function label(text, x, y, color = ivory, size = 35) {
    c.fillStyle = color;
    c.font = '500 ' + size + 'px Georgia, serif';
    c.textAlign = 'center';
    c.fillText(text, x, y);
  }
  function rays(x, y, r, num = 24) {
    for (let j = 0; j < num; j++) {
      const a = (tau * j) / num + p * 0.22,
        dx = Math.cos(a),
        dy = Math.sin(a);
      const l = r * (1.12 + 0.14 * Math.sin(phase + j * 4));
      line([x + r * dx, y + r * dy, x + l * dx, y + l * dy], gold, 2);
    }
  }
  c.lineJoin = c.lineCap = 'round';
  const night = c.createLinearGradient(0, 0, 0, 720);
  night.addColorStop(0, '#070f22');
  night.addColorStop(1, '#15364a');
  rect(0, 0, 1280, 720, night);
  for (let j = 1; j < 210; j++)
    dot((j * 3191) % 1280, (j * j * 29) % 720, 1 + 0.6 * Math.sin(j + phase), '#b7e7ff75');
  function paper() {
    c.shadowBlur = 36;
    c.shadowColor = '#0009';
    c.shadowOffsetY = 15;
    const g = c.createLinearGradient(218, 65, 1050, 650);
    g.addColorStop(0, '#fff9e7');
    g.addColorStop(1, '#e8d5aa');
    rect(222, 65, 836, 590, g, 4);
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    for (let j = 0; j < 3500; j++)
      rect(224 + ((j * 2791) % 831), 68 + ((j * j * 83) % 584), 1 + (j % 4), 1, '#7856270b');
    line([1000, 655, 1000, 597, 1058, 597], '#beab80', 2);
    c.fillStyle = '#173346';
    c.beginPath();
    c.moveTo(1000, 655);
    c.lineTo(1058, 597);
    c.lineTo(1058, 655);
    c.fill();
  }
  function pencil(x, y) {
    c.save();
    c.translate(x, y);
    c.rotate(-0.88);
    c.shadowColor = '#301c1055';
    c.shadowBlur = 6;
    c.shadowOffsetY = 6;
    rect(34, -12, 175, 24, '#cc7128', 2);
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    rect(35, -10, 170, 7, '#ffce5b');
    rect(185, -12, 20, 24, '#81909a');
    rect(205, -12, 19, 24, '#bc6060', 3);
    line([0, 0, 35, -12, 35, 12, 0, 0], '#af814b', 1);
    c.fillStyle = '#e9b878';
    c.fill();
    line([0, 0, 8, 0], ink, 5);
    c.restore();
  }
  if (n < 7 || n >= 54) {
    paper();
    const pair = n >= 54;
    const x = pair ? 463 : 640,
      r = pair ? 142 : 188;
    if (n === 5) {
      ring(455, 360, 132, ink, 5);
      dot(455, 360, 7, ink);
      c.beginPath();
      c.moveTo(652, 360);
      c.quadraticCurveTo(808, 204, 964, 360);
      c.quadraticCurveTo(808, 516, 652, 360);
      c.strokeStyle = ink;
      c.lineWidth = 4;
      c.stroke();
      ring(808, 360, 59, ink);
      dot(805 - 21 * p, 360, 27, ink);
      dot(819 - 21 * p, 349, 7, ivory);
      return;
    }
    if (n === 6) {
      for (let j = 0; j < 3; j++) ring(640, 360, 67 + j * 70 + 12 * p, ink, 2);
      label('¿Quién soy?', 640, 371, ink, 22);
      for (let j = 0; j < 3; j++)
        dot(
          640 + Math.cos(phase + j * 2) * (67 + j * 70 + 12 * p),
          360 + Math.sin(phase + j * 2) * (67 + j * 70 + 12 * p),
          8,
          '#a03520',
        );
      return;
    }
    ring(x, 360, r, ink, 5);
    if (n === 0) {
      // La circunferencia completa permanece visible incluso antes de reproducir.
      const a = tau * ease(0.04, 0.16);
      const move = ease(0.21, 0.29);
      pencil(
        x + r * Math.cos(a) * (1 - move) + 185 * ease(0.32, 0.48),
        360 + r * Math.sin(a) * (1 - move) + 180 * ease(0.32, 0.48),
      );
      if (p >= 0.29) dot(x, 360, 8, '#a03520');
      for (let j = 1; j <= 14 * ease(0.76, 0.94); j++)
        dot(
          x + Math.cos(j * 2.4) * 41 * Math.sqrt(j),
          360 + Math.sin(j * 2.4) * 41 * Math.sqrt(j),
          4,
          '#a03520',
        );
    } else if (pair) {
      dot(x, 360, 7, ink);
      const amount = n === 55 ? 1 : ease(0.12, 0.5);
      c.beginPath();
      c.arc(817, 360, r, 0, tau * amount);
      c.strokeStyle = ink;
      c.lineWidth = 5;
      c.stroke();
      if (n === 55 || p > 0.58) dot(817, 360, 7, ink);
      if (n === 54) {
        const shift = 1 - ease(0.5, 0.58);
        pencil(
          817 + r * Math.cos(tau * amount) * shift,
          360 + r * Math.sin(tau * amount) * shift + 185 * ease(0.63, 0.82),
        );
      } else
        label(['Los puntos', 'Los círculos', 'El papel'][Math.min(2, Math.floor(p * 3))], 640, 595, ink, 30);
    } else if (n === 1) {
      label('La doctrina secreta', 640, 365, ink, 36);
      label('Helena Blavatsky', 640, 410, '#86462c', 23);
      line([640 - 115 * p, 384, 640 + 115 * p, 384], ink, 1);
    } else if (n === 2) {
      line([315, 490, 315 + 650 * p, 230], ink, 4);
      pencil(315 + 650 * p, 490 - 260 * p);
    } else if (n === 3) {
      dot(640 + 305 * ease(0.15, 0.85), 360, 9, '#b04e36');
      label('Interior', 640, 415, ink);
      label('Exterior', 931, 415, ink);
    } else {
      dot(x, 360, 8, ink);
      line([652, 352, 790 + 80 * p, 204, 952, 204], ink, 2);
      label('Raíz', 885, 184, ink, 28);
    }
    return;
  }
  function water(y) {
    for (let j = 0; j < 14; j++) {
      const points = [];
      for (let x = 0; x <= 1280; x += 5)
        points.push(
          x,
          y +
            j * 19 +
            Math.sin(x / 75 + phase + j * 0.32) * (n === 7 ? 2 : 8) +
            3 * Math.sin(x / 28 - phase + j),
        );
      line(points, j % 4 ? '#407e95' : aqua, 2);
    }
  }
  function egg(x, y, r) {
    c.beginPath();
    c.moveTo(x, y - r);
    for (const d of [1, -1]) {
      c.bezierCurveTo(x + d * r * 0.66, y - r, x + d * r * 1.18, y + r, x, y + r);
      c.moveTo(x, y - r);
    }
    c.fillStyle = '#173c51';
    c.fill();
    c.strokeStyle = ivory;
    c.lineWidth = 4;
    c.stroke();
  }
  if (n < 14) {
    if (n === 7) {
      water(350);
      for (let j = 0; j < 6; j++) oval(640, 460, j * 49 + 35 * p, j * 8 + 5 * p, '#abe3ee88', false, 1);
    }
    if (n === 8) {
      dot(640, 370, 12, aqua);
      for (const d of [-1, 1])
        for (let j = 0; j < 12; j++) {
          c.beginPath();
          c.moveTo(640, 370);
          c.quadraticCurveTo(
            640 + d * 130,
            120 + j * 23,
            640 + d * (390 - j * 18),
            170 + j * 20 + 40 * Math.sin(phase),
          );
          c.strokeStyle = j % 3 ? ivory : gold;
          c.lineWidth = 2;
          c.stroke();
        }
      water(475);
    }
    if (n === 9) {
      water(362);
      rays(640, 152, 45);
      dot(640, 152, 32, ivory);
      line([640, 152, 640, 152 + 455 * ease(0.18, 0.78)], gold, 7);
    }
    if (n === 10 || n === 11) {
      const x = 640 + (n === 10 ? 5 * Math.sin(phase * 12) : 0);
      egg(x, 350, 211);
      line([x, 30, x, 350], gold, 4);
      const y = 350 + (n === 10 ? 97 * ease(0.5, 0.91) : 97 * (1 - p));
      dot(x, y, 13 + (n === 11 ? 80 * p : 0), aqua);
      rays(x, y, n === 10 ? 32 : 26 + 80 * p);
      water(578);
    }
    if (n === 12)
      for (let j = 0; j < 9; j++) {
        const x = 310 + (j % 3) * 330,
          y = 152 + Math.floor(j / 3) * 204;
        dot(x, y, 10, ivory);
        ring(x, y, 70, aqua);
        dot(x + 70 * Math.cos(j + phase), y + 70 * Math.sin(j + phase), 6);
      }
    if (n === 13) {
      book();
      water(520);
      label('Una lectura simbólica', 640, 138, gold);
    }
    return;
  }
  function book() {
    for (const d of [-1, 1]) {
      const x = d < 0 ? 277 : 641;
      rect(x, 218, 362, 288, ivory, 8);
      for (let j = 0; j < 8; j++)
        line([x + 45, 260 + j * 27, x + 240 + 48 * Math.sin(j * 3 + phase), 260 + j * 27], ink, 2);
    }
    line([640, 215, 640, 516], gold, 6);
  }
  if (n === 14 || n === 15) {
    const amp = n === 14 ? 1 - ease(0.35, 0.67) : ease(0.47, 0.87);
    for (let j = -61; j <= 61; j++) {
      const h =
        2 + amp * 160 * Math.pow(Math.cos(j * 0.067 + phase), 2) * Math.abs(Math.sin(j * 6.85 + phase));
      line([640 + j * 8, 360 - h, 640 + j * 8, 360 + h], j < 122 * p - 61 ? gold : aqua, 4);
    }
    if (n === 15) {
      rect(607, 280, 20, 160, ivory);
      rect(653, 280, 20, 160, ivory);
    }
    return;
  }
  if (n === 19 || n === 42) {
    const dawn = n === 42;
    if (dawn) dot(640, 510 - 260 * p, 102, gold);
    else {
      dot(935, 139, 60, ivory);
      dot(960, 123, 58, '#0b182b');
    }
    for (let j = 0; j < 9; j++) {
      const x = j * 150 - 22,
        y = 344 + 76 * Math.sin(5 * j);
      rect(x, y, 143, 480, ink);
      line([x, y, x + 71, y - 58, x + 143, y], aqua, 3);
      for (let k = 0; k < 3; k++)
        rect(x + 18 + 40 * k, y + 32, 25, 54, dawn || j < 6 - p * 9 ? gold : '#305067');
    }
    rect(740, 395, 270, 272, '#502e2a', 8);
    rect(726, 383, 298, 53, ivory, 5);
    label('PANADERÍA', 875, 420, ink, 30);
    rect(780, 467, 190, 171, p > 0.4 || dawn ? '#ffbd61' : '#241f28', 78);
    for (let k = 0; k < 3; k++) oval(823 + k * 52, 575, 21, 33, '#a55b2f', true);
    return;
  }
  if (n === 17) {
    dot(395, 330, 102, gold);
    rays(395, 330, 127);
    dot(875, 330, 110, ivory);
    dot(918 - 50 * p, 300, 104, '#102539');
    label('Actividad', 395, 548);
    label('Reposo', 875, 548);
    return;
  }
  if (n < 21) {
    const count = n === 20 ? 5 : n === 18 ? 3 : 1;
    for (let j = 0; j < count; j++) {
      const r = count === 1 ? 205 : 78 + j * 43,
        a = phase * (1 + j * 0.33);
      ring(640, 350, r, '#426478', 3);
      c.beginPath();
      c.arc(640, 350, r, -Math.PI / 2, Math.PI / 2);
      c.strokeStyle = gold;
      c.lineWidth = 5;
      c.stroke();
      dot(640 + r * Math.cos(a), 350 + r * Math.sin(a), count === 1 ? 26 : 13, aqua);
    }
    if (n <= 17) {
      label('Manvantara', 972, 339, gold);
      label('Actividad', 972, 383, ivory, 26);
      label('Pralaya', 313, 339, aqua);
      label('Reposo', 313, 383, ivory, 26);
    } else {
      dot(640, 350, 41);
      rays(640, 350, 46);
    }
    return;
  }
  function person(x, y, color) {
    dot(x, y - 69, 26, color);
    rect(x - 41, y - 31, 82, 105, color, 29);
  }
  if (n < 28) {
    if (n === 21) {
      for (let j = 0; j < 7; j++) {
        const x = 173 + j * 155;
        ring(x, 345, 58, j === 3 ? gold : aqua);
        dot(x, 345, 8 + 40 * (1 - Math.abs(j - 3) / 3) + 4 * Math.sin(phase + j), ivory);
        label(String(j + 1), x, 465);
      }
      label('Siete rondas en el relato', 640, 186, gold);
    } else if (n === 23) {
      label('¿Por qué la quinta?', 640, 200);
      for (let j = 0; j < 5; j++) {
        rect(252 + j * 160, 278, 136, 160, j === 4 ? gold : ivory, 7);
        label(j === 4 ? '5' : '?', 320 + j * 160, 390, ink, 80);
      }
      line([255, 481, 255 + 768 * p, 481], red, 5);
      label('Una categoría de la doctrina', 640, 569);
    } else if (n === 24) {
      rect(418, 157, 444, 380, ivory, 17);
      rect(418, 157, 444, 76, red, 12);
      label('Calendario de la doctrina', 640, 205, ink, 27);
      for (let j = 0; j < 28; j++)
        rect(449 + (j % 7) * 56, 263 + Math.floor(j / 7) * 64, 43, 49, j < 28 * p ? ink : '#d3c6ac', 5);
      label('¿Cómo se comprueba?', 640, 613);
    } else if (n === 22) {
      book();
      rect(287, 226, 340, 269, ivory);
      rect(651, 226, 340, 269, ivory);
      label('«Razas raíz»', 455, 359, ink);
      label('¿Etapas?', 822, 359, ink);
      line([698, 390, 698 + 243 * p, 390], '#a73322', 4);
      label('Clasificación esotérica sin fundamento científico', 640, 608, gold, 30);
    } else if (n === 27) {
      person(640, 359, ivory);
      for (const d of [-1, 1])
        line([640 + d * 70, 350, 640 + d * (240 + 100 * p), 350], d === 1 ? red : aqua, 9);
      label('¿Cuál de los dos soy yo?', 640, 550);
    } else {
      for (let j = 0; j < 5; j++) {
        const x = 270 + 185 * j,
          y = 365 + (n === 25 ? (2 - j) * 64 * (1 - ease(0.15, 0.82)) : 8 * Math.sin(phase + j));
        person(x, y, j % 2 ? aqua : ivory);
        line([x - 70, y + 85, x + 70, y + 85], gold);
      }
      label(n === 25 ? 'El peligro de jerarquizar' : 'La misma dignidad', 640, 610, gold);
    }
    return;
  }
  function phone(x, y, mode) {
    rect(x - 144, y - 250, 288, 500, '#819db1', 37);
    rect(x - 140, y - 246, 280, 492, '#091b2c', 35);
    rect(x - 37, y - 227, 74, 8, '#426478', 5);
    if (mode === 'call') {
      person(x, y - 42, ivory);
      label('Llamando…', x, y + 85, aqua, 26);
      ring(x, y + 154, 31 + 10 * p, aqua);
      line([x - 16, y + 157, x - 9, y + 168, x + 4, y + 165, x + 17, y + 151], aqua, 8);
      return;
    }
    label(n === 28 ? '23:00    Amigos' : 'Amigos', x, y - 166, ivory, 23);
    for (let j = 0; j < 3; j++) {
      const left = x - 111 + (j % 2) * 48,
        top = y - 131 + j * 77;
      rect(left, top, 175, 57, j % 2 ? '#315a72' : '#214155', 15);
      for (let k = 0; k < 2; k++)
        line([left + 19, top + 19 + k * 16, left + 137 - 42 * k, top + 19 + k * 16], ivory, 3);
    }
    if (mode === 'deleted') label('Mensaje eliminado', x, y + 150, red, 23);
    else {
      const send = n === 34 ? ease(0.52, 0.8) : 0;
      rect(x - 114, y + 148 - 55 * send, 169, 55, '#235467', 22);
      for (let j = 0; j < 3; j++)
        dot(x - 67 + 33 * j, y + 175 - 55 * send + 5 * Math.sin(phase * 3 + j), 5, aqua);
      dot(x + 89, y + 175, 26, gold);
      line([x + 81, y + 165, x + 99, y + 175, x + 81, y + 185], ink, 4);
      if (n === 29 || n === 34) {
        const v = 42 * (n === 34 ? 1 - ease(0.34, 0.55) : 0.8 + 0.2 * Math.sin(phase));
        rect(x + 74 + v, y + 163 + v, 34, 176, '#efb48e', 17);
      }
    }
  }
  if ([28, 29, 34, 35, 36, 40, 41, 43].includes(n)) {
    if (n === 35 || n === 36 || n === 40) {
      phone(368, 360, n === 36 ? 'deleted' : 'chat');
      phone(912, 360, 'chat');
      const x = 560 + 160 * (n === 35 ? p : 1);
      rect(x - 68, 276, 136, 168, ivory, 8);
      for (let j = 0; j < 5; j++)
        rect(x - 51 + (j % 2) * 27, 294 + j * 28, 76, 18, j % 2 ? ink : '#437d89', 6);
      label('Captura', 640, 517, gold, 27);
    } else phone(640, 360, n === 41 ? 'call' : 'chat');
    return;
  }
  if (n === 31) {
    rect(304, 192, 672, 259, ivory, 28);
    for (let j = 0; j < 3; j++) line([369, 252 + j * 62, 369 + 504 * clamp(3 * p - j), 252 + j * 62], ink, 7);
    pencil(369 + 504 * ((3 * p) % 1), 252 + 62 * Math.floor(3 * p));
    label('¿Quién escribió la respuesta?', 640, 565);
    return;
  }
  if (n === 33) {
    person(364, 360, aqua);
    person(916, 360, gold);
    const reach = 218 * ease(0.1, 0.9);
    line([425, 360, 425 + reach, 360], aqua, 5);
    line([855, 360, 855 - reach, 360], gold, 5);
    label('¿Qué queda de la amistad?', 640, 563);
    return;
  }
  if (n === 30 || n === 32) {
    const dx = 75 * Math.sin(phase);
    label('Kama', 307, 286, red, 52);
    label('Deseo', 307, 330, ivory, 28);
    label('Manas', 973, 286, aqua, 52);
    label('Mente', 973, 330, ivory, 28);
    line([307, 400, 973, 400], ivory, 3);
    dot(640 + dx, 400, 18);
    label(
      [
        'Dos principios',
        '¿Quién escribió la respuesta?',
        'La atracción del deseo',
        '¿Qué queda de la amistad?',
      ][n - 30],
      640,
      565,
      gold,
    );
    return;
  }
  if (n === 38) {
    for (let j = 0; j < 5; j++) {
      const y = 128 + 116 * j;
      line([365, 360, 365 + 480 * p, 360 + (y - 360) * p], aqua, 2);
      dot(845, y, 22, j < 5 * p ? gold : aqua);
    }
    person(280, 360, ivory);
    label('Decisiones', 1000, 369);
    return;
  }
  if (n === 39) {
    for (let j = 0; j < 3; j++) {
      const x = 338 + j * 302;
      ring(x, 350, 143, aqua);
      person(x, 350, ivory);
      dot(x + 143 * Math.cos(phase + j), 350 + 143 * Math.sin(phase + j), 10);
    }
    label('Distintas vidas, según la doctrina', 640, 585, gold);
    return;
  }
  if (n === 37) {
    for (let j = 0; j < 8; j++) {
      c.save();
      c.translate(209 + j * 123, 340 + 38 * Math.sin(j + phase));
      c.rotate(j % 2 ? 0.38 : -0.38);
      oval(0, 0, 84, 33, j <= p * 8 ? gold : aqua, false, 9);
      c.restore();
    }
    label('Causa y efecto', 640, 559);
    return;
  }
  if (n === 44 || n === 47) {
    for (let j = 0; j < 3; j++) {
      const x = 324 + 316 * j;
      rect(x - 113, 203, 226, 264, ivory, 4);
      rect(x - 97, 220, 194, 196, ink);
      person(x, 334, [gold, aqua, ivory][j]);
      label(['Nombre', 'Cuerpo', 'Memoria'][j], x, 454, ink, 25);
    }
    label(n === 44 ? '¿Qué recordás?' : '¿Qué prueba una imagen?', 640, 571 + 6 * Math.sin(phase), gold);
    return;
  }
  if (n === 45 || n === 46 || n === 51) {
    dot(640, 360, 60, ivory);
    rays(640, 360, 68);
    for (let j = 0; j < 36; j++) {
      const a = j * 2.4 + p * 0.77,
        r = 111 + ((j * 13 + 152 * p) % 152);
      const x = 640 + 1.75 * r * Math.cos(a),
        y = 360 + r * Math.sin(a);
      const color = n === 51 ? 'hsl(' + j * 10 + ' 78% 69%)' : aqua;
      if (n === 46) line([x, y, x - 45 * Math.cos(a), y - 26 * Math.sin(a)], gold, 2);
      dot(x, y, 5 + (j % 5), color);
    }
    return;
  }
  if (n === 49) {
    dot(640, 986, 653, '#255c74');
    ring(640, 986, 653, aqua, 7);
    for (let j = 0; j < 3; j++) person(472 + j * 161, 478 + 9 * Math.sin(phase + j), [gold, ivory, aqua][j]);
    label('Los viajeros', 640, 182);
    return;
  }
  if (n === 52) {
    book();
    label('Diálogo', 455, 162, aqua);
    label('Versos y comentario', 833, 162, gold);
    return;
  }
  if (n === 53) {
    for (let j = 0; j < 30; j++)
      dot(
        640 + 400 * Math.cos(j * 2.4) * (1 - 0.95 * p),
        360 + 234 * Math.sin(j * 2.4) * (1 - 0.95 * p),
        7,
        j % 2 ? gold : aqua,
      );
    return;
  }
  // Regreso a los viajeros del episodio 01.
  dot(1052, 642, 315, '#216480');
  ring(1052, 642, 320, aqua, 5);
  const x = 180 + 450 * p,
    y = 430 - 162 * p;
  line([x - 152, y, x - 60, y], aqua, 6);
  line([x - 67, y - 33, x + 80, y, x - 67, y + 33, x - 39, y, x - 67, y - 33], ivory, 5);
  dot(923, 170, 16);
  rays(923, 170, 30);
  label(n === 50 ? 'Alfa Centauri' : n === 49 ? 'Los viajeros' : '¿De dónde venimos?', 480, 142);
}
