import { illustrate, plates } from './doctrina.mjs';
import { frame } from './timeline.mjs';
import { drawPulse, drawCosmos } from './pulso.mjs';

function drawSubtitleBand(c, script, index, time) {
  const cue = script.cues[index];
  const series = (script.series || (script.version === 1 ? 'VISLUMBRE' : 'RELATO')).toUpperCase();

  c.fillStyle = '#080f21';
  c.fillRect(0, 578, 1280, 142);

  c.fillStyle = '#85e9d9';
  c.font = 'bold 17px Arial';
  c.fillText(`${series}     /     ${String(index + 1).padStart(2, '0')}     ${cue.label.toUpperCase()}`, 55, 612);

  c.fillStyle = 'rgba(186, 202, 220, 0.58)';
  c.font = '12px system-ui, Arial, sans-serif';
  c.textAlign = 'right';
  c.fillText('© 2026 Ignacio Gabriel Fernández · Todos los derechos reservados (metodología y motor propietarios)', 1230, 610);
  c.textAlign = 'left';

  c.fillStyle = '#fffaf0';
  const wrap = (fontSize, maxW) => {
    c.font = `${fontSize}px Georgia`;
    const lines = [];
    let row = '';
    for (const word of cue.text.split(' ')) {
      const candidate = row ? row + ' ' + word : word;
      if (row && c.measureText(candidate).width > maxW) {
        lines.push(row);
        row = word;
      } else {
        row = candidate;
      }
    }
    if (row) lines.push(row);
    return lines;
  };
  let lines = wrap(26, 1170);
  let y = 650;
  let step = 34;
  if (lines.length >= 3) {
    lines = wrap(21, 1175);
    y = 640;
    step = 26;
  }
  for (const line of lines.slice(0, 3)) {
    c.fillText(line, 55, y);
    y += step;
  }

  c.fillStyle = '#84ead6';
  c.fillRect(0, 716, (1280 * time) / script.duration, 4);
}

function drawV1(c, script, t) {
  const { index, time, glow, rise, turn, sky, light } = frame(script, t);
  const box = (x, y, w, h, color, r = 0) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  const dot = (x, y, r, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const line = (color, width, ...pts) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.stroke();
  };

  c.save();
  c.scale(c.canvas.width / 1280, c.canvas.height / 720);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  const gradient = c.createLinearGradient(0, 0, 0, 640);
  gradient.addColorStop(0, '#080e29');
  gradient.addColorStop(0.7, '#365583');
  gradient.addColorStop(1, '#cc817d');
  box(0, 0, 1280, 720, gradient);

  for (let i = 0; i < 155; i++) {
    c.globalAlpha = 0.6 + 0.34 * Math.sin(time * 1.2 + i);
    dot((i * 379) % 1280, (i * i * 31 + sky * 140) % 530, 1 + (i % 3) * 0.48, '#fff5ce');
  }
  c.globalAlpha = 1;
  c.shadowColor = '#ffe8a8';
  c.shadowBlur = 34;
  dot(952, 182, 55, '#ffebbb');
  c.shadowBlur = 0;

  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 28; i++) {
      const x = i * 54 - 20;
      const y = 350 + 70 * j + Math.sin(31 * i + j) * 48 + sky * 50;
      box(x, y, 56, 400, ['#314465', '#1c3050', '#101b34'][j]);
      for (let n = 0; n < 7; n++) {
        if ((n + i + j) % 3) {
          box(x + 10 + 20 * (n % 2), y + 14 + 24 * Math.floor(n / 2), 6, 10, '#ffc89188');
        }
      }
    }
  }

  box(0, 0, 1280, 720, 'rgba(255,166,101,' + light * 0.52 + ')');
  c.save();
  c.globalAlpha = 1 - sky;
  const wall = '#16223c';
  box(0, 0, 788, 720, wall);
  box(1140, 0, 140, 720, wall);
  box(784, 0, 358, 80, wall);
  box(784, 414, 358, 320, wall);
  box(773, 410, 382, 15, '#587294', 4);
  box(862, 80, 9, 332, wall);
  box(788, 275, 352, 9, wall);
  box(0, 528, 1280, 192, '#0a1329');
  box(214, 361, 35, 194, '#855967', 12);
  box(233, 460, 660, 58, '#493950', 9);
  for (const x of [251, 845]) box(x, 510, 24, 43, '#493950');
  box(240, 434, 656, 40, '#92a7c6', 18);
  box(262, 408, 155, 35, '#c4d2df', 24);
  box(1000, 482, 133, 70, '#433249', 8);
  box(1056, 436, 8, 48, '#c29272');
  box(1022, 429, 77, 25, '#f6bf87', 9);
  c.restore();

  function human(color, ghost) {
    c.save();
    c.translate(550 + ghost * sky * 105, 399 - ghost * (rise * 172 - turn * 68 + sky * 27 + rise * 5 * Math.sin(time * 1.6)));
    c.rotate(ghost * (turn * 1.14 - sky * 0.14));
    if (ghost) {
      c.shadowColor = '#5df5ee';
      c.shadowBlur = 25;
    }
    const breath = 3 * Math.sin(time * 1.75);
    dot(-211, -16, 32, color);
    line(color, 23, [-193, -13], [-150, -5]);
    line(color, 57, [-151, -4 + breath], [-12, 5]);
    line(color, 34, [-22, 4], [87, -5 - ghost * turn * 46], [220, 14 + ghost * turn * 28]);
    line(color, 25, [217, 15 + ghost * turn * 28], [224, -10 + ghost * turn * 28]);
    line(color, 18, [-150, -10 + breath], [-74, -21 + ghost * turn * 57], [7, -13 + ghost * turn * 94]);
    c.save();
    c.translate(-211, -16);
    if (ghost) c.rotate(turn * 1.39);
    dot(3, -23, 4, ghost ? '#214059' : '#7489a6');
    c.restore();
    c.restore();
  }

  c.globalAlpha = 1 - sky;
  human('#0a1125', 0);
  c.globalAlpha = glow * 0.88;
  if (glow) human('#94fff2', 1);
  c.globalAlpha = 1;

  drawSubtitleBand(c, script, index, time);
  c.restore();
  return index;
}

function drawSun(c, ent) {
  const r = ent.width ? ent.width / 2 : 46;
  c.shadowColor = ent.accent || '#ffe49e';
  c.shadowBlur = 38;
  c.fillStyle = ent.color || '#ffe8a8';
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.shadowBlur = 0;
}

function drawCloud(c, ent) {
  const w = ent.width || 150;
  const h = ent.height || 36;
  c.fillStyle = ent.color || 'rgba(232, 241, 252, 0.22)';
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, h / 2);
  c.arc(-w * 0.18, -h * 0.35, h * 0.62, 0, Math.PI * 2);
  c.arc(w * 0.14, -h * 0.25, h * 0.48, 0, Math.PI * 2);
  c.fill();
}

function drawMountain(c, ent) {
  const w = ent.width || 460;
  const h = ent.height || 320;
  const baseColor = ent.color || '#22354f';
  const shadeColor = ent.accent || '#17253a';

  // Main peak silhouette (origin at bottom center)
  c.fillStyle = baseColor;
  c.beginPath();
  c.moveTo(-w / 2, 0);
  c.lineTo(0, -h);
  c.lineTo(w / 2, 0);
  c.closePath();
  c.fill();

  // Shaded right face
  c.fillStyle = shadeColor;
  c.beginPath();
  c.moveTo(0, -h);
  c.lineTo(w * 0.08, -h * 0.42);
  c.lineTo(w * 0.5, 0);
  c.lineTo(-w * 0.04, 0);
  c.closePath();
  c.fill();

  // Snow cap
  c.fillStyle = '#dce8f5';
  c.beginPath();
  c.moveTo(0, -h);
  c.lineTo(-w * 0.15, -h * 0.7);
  c.lineTo(-w * 0.05, -h * 0.74);
  c.lineTo(w * 0.02, -h * 0.67);
  c.lineTo(w * 0.14, -h * 0.72);
  c.closePath();
  c.fill();
}

function drawHouse(c, ent) {
  const w = ent.width || 150;
  const h = ent.height || 105;
  const wallColor = ent.color || '#2c3d59';
  const roofColor = ent.accent || '#8c4c57';

  // Chimney
  c.fillStyle = '#223047';
  c.fillRect(w * 0.2, -h - 32, 18, 42);

  // Body (origin at bottom center)
  c.fillStyle = wallColor;
  c.beginPath();
  c.roundRect(-w / 2, -h, w, h, [4, 4, 0, 0]);
  c.fill();

  // Roof
  c.fillStyle = roofColor;
  c.beginPath();
  c.moveTo(-w * 0.62, -h + 4);
  c.lineTo(0, -h - 54);
  c.lineTo(w * 0.62, -h + 4);
  c.closePath();
  c.fill();

  // Door
  c.fillStyle = '#182336';
  c.beginPath();
  c.roundRect(-16, -54, 32, 54, [6, 6, 0, 0]);
  c.fill();

  // Warm lit window
  c.shadowColor = '#ffd28a';
  c.shadowBlur = 16;
  c.fillStyle = '#ffd996';
  c.beginPath();
  c.roundRect(-w * 0.38, -h * 0.72, 30, 30, 4);
  c.roundRect(w * 0.18, -h * 0.72, 30, 30, 4);
  c.fill();
  c.shadowBlur = 0;
}

function drawTree(c, ent) {
  const h = ent.height || 120;
  const w = ent.width || 56;
  // Trunk
  c.fillStyle = '#3b2e31';
  c.fillRect(-6, -h * 0.28, 12, h * 0.28);

  // Layered foliage
  c.fillStyle = ent.color || '#1f4440';
  for (let i = 0; i < 3; i++) {
    const tierW = w * (1 - i * 0.18);
    const tierY = -h * (0.24 + i * 0.23);
    c.beginPath();
    c.moveTo(-tierW / 2, tierY);
    c.lineTo(0, tierY - h * 0.42);
    c.lineTo(tierW / 2, tierY);
    c.closePath();
    c.fill();
  }
}

function drawPath(c, ent) {
  // Path is drawn in world coordinates from (x, y) to (toX, toY)
  const dx = (ent.toX ?? ent.x + 640) - ent.x;
  const dy = (ent.toY ?? ent.y - 30) - ent.y;
  const cp1x = dx * 0.34;
  const cp1y = dy * 0.15 + 36;
  const cp2x = dx * 0.68;
  const cp2y = dy * 0.85 - 32;

  c.lineCap = 'round';
  c.strokeStyle = ent.color || '#6a675c';
  c.lineWidth = ent.width || 28;
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, dx, dy);
  c.stroke();

  c.strokeStyle = ent.accent || 'rgba(255, 240, 200, 0.35)';
  c.lineWidth = 3;
  c.setLineDash([12, 16]);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, dx, dy);
  c.stroke();
  c.setLineDash([]);
}

function drawPerson(c, ent, time) {
  const moving = ent.speed > 1.5;
  const stride = moving ? Math.sin(time * 7.5) : 0;
  const bob = moving ? Math.abs(Math.sin(time * 7.5)) * 4 : Math.sin(time * 2) * 1.2;
  const body = ent.color || '#eef5ff';
  const accent = ent.accent || '#85e9d9';

  c.save();
  c.scale(ent.facing || 1, 1);
  c.translate(0, -bob);
  c.lineCap = 'round';
  c.lineJoin = 'round';

  // Soft shadow on ground
  c.fillStyle = 'rgba(5, 10, 20, 0.35)';
  c.beginPath();
  c.ellipse(0, bob, 18, 5, 0, 0, Math.PI * 2);
  c.fill();

  // Legs
  c.strokeStyle = body;
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(-2, -26);
  c.lineTo(-2 - stride * 12, -2);
  c.moveTo(3, -26);
  c.lineTo(3 + stride * 12, -2);
  c.stroke();

  // Backpack / traveler accent
  c.fillStyle = accent;
  c.beginPath();
  c.roundRect(-15, -52, 10, 22, 4);
  c.fill();

  // Torso
  c.fillStyle = body;
  c.beginPath();
  c.roundRect(-8, -56, 17, 32, 7);
  c.fill();

  // Arm swing
  c.strokeStyle = body;
  c.lineWidth = 5.5;
  c.beginPath();
  c.moveTo(1, -50);
  c.lineTo(2 + stride * 11, -30);
  c.stroke();

  // Head
  c.fillStyle = body;
  c.beginPath();
  c.arc(1, -69, 10.5, 0, Math.PI * 2);
  c.fill();

  c.restore();
}

function drawArrow(c, ent) {
  const dx = (ent.toX ?? ent.x + 120) - ent.x;
  const dy = (ent.toY ?? ent.y) - ent.y;
  const angle = Math.atan2(dy, dx);
  const head = 16;

  c.strokeStyle = ent.color || '#85e9d9';
  c.fillStyle = ent.color || '#85e9d9';
  c.lineWidth = ent.width || 5;
  c.lineCap = 'round';

  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(dx, dy);
  c.stroke();

  c.beginPath();
  c.moveTo(dx, dy);
  c.lineTo(dx - head * Math.cos(angle - 0.45), dy - head * Math.sin(angle - 0.45));
  c.lineTo(dx - head * Math.cos(angle + 0.45), dy - head * Math.sin(angle + 0.45));
  c.closePath();
  c.fill();
}

function drawLabel(c, ent) {
  const text = ent.text || ent.label || ent.id;
  c.font = '600 18px system-ui, Arial, sans-serif';
  const paddingX = 16;
  const w = Math.max(80, c.measureText(text).width + paddingX * 2);
  const h = 36;

  c.fillStyle = ent.color || 'rgba(13, 24, 44, 0.86)';
  c.strokeStyle = ent.accent || '#85e9d9';
  c.lineWidth = 2;
  c.beginPath();
  c.roundRect(-w / 2, -h / 2, w, h, 18);
  c.fill();
  c.stroke();

  c.fillStyle = '#f5f9ff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 0, 1);
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
}

function drawSymbol(c, ent) {
  const r = ent.width ? ent.width / 2 : 28;
  const label = ent.text || ent.label || ent.id;

  c.fillStyle = ent.color || 'rgba(133, 233, 217, 0.2)';
  c.strokeStyle = ent.accent || '#85e9d9';
  c.lineWidth = 2.5;
  c.beginPath();
  if (ent.shape === 'diamond') {
    c.moveTo(0, -r);
    c.lineTo(r, 0);
    c.lineTo(0, r);
    c.lineTo(-r, 0);
    c.closePath();
  } else if (ent.shape === 'box') {
    c.roundRect(-r, -r, r * 2, r * 2, 8);
  } else {
    c.arc(0, 0, r, 0, Math.PI * 2);
  }
  c.fill();
  c.stroke();

  if (label) {
    c.fillStyle = '#eef5ff';
    c.font = '600 14px system-ui, Arial, sans-serif';
    c.textAlign = 'center';
    c.fillText(label, 0, r + 20);
    c.textAlign = 'left';
  }
}

function drawEntity(c, ent, time, levels) {
  if (ent.opacity <= 0.002 || ent.scale <= 0.002) return;
  c.save();
  c.globalAlpha = ent.opacity;
  c.translate(ent.x, ent.y);
  c.scale(ent.scale, ent.scale);

  switch (ent.type) {
    case 'sun':
      drawSun(c, ent);
      break;
    case 'cloud':
      drawCloud(c, ent);
      break;
    case 'mountain':
      drawMountain(c, ent);
      break;
    case 'path':
      drawPath(c, ent);
      break;
    case 'house':
      drawHouse(c, ent);
      break;
    case 'tree':
      drawTree(c, ent);
      break;
    case 'person':
      if (ent.style === 'pulse') drawPulse(c, ent, time, levels);
      else drawPerson(c, ent, time);
      break;
    case 'pulse':
      drawPulse(c, ent, time, levels);
      break;
    case 'arrow':
      drawArrow(c, ent);
      break;
    case 'label':
      drawLabel(c, ent);
      break;
    case 'symbol':
    default:
      // Graceful fallback for any unknown entity type proposed by an LLM
      drawSymbol(c, ent);
      break;
  }

  c.restore();
}

function drawV2(c, script, t, levels, options) {
  const { index, time, entities, backdrop } = frame(script, t);
  const bg = script.backdrop || {};
  const cosmos = bg.style === 'cosmos';
  const full = cosmos && options?.subtitles === false;
  const height = full ? 720 : 578;
  const skyPalette = Array.isArray(bg.sky) && bg.sky.length >= 3 ? bg.sky : ['#132444', '#385d8a', '#d89b78'];
  const groundY = Number.isFinite(bg.groundY) ? bg.groundY : 448;
  const groundColor = bg.ground || '#1a2d2b';

  c.save();
  c.scale(c.canvas.width / 1280, c.canvas.height / 720);

  const plate = script.entities[index];
  if (plate?.type === 'doctrina' && plate.cue === index && plates[index] === plate.motif) {
    const start = script.cues[index].at;
    const end = script.cues[index + 1]?.at ?? script.duration;
    c.save();
    if (!full) {
      c.fillStyle = '#070f22';
      c.fillRect(0, 0, 1280, height);
      c.translate(640 * (1 - height / 720), 0);
      c.scale(height / 720, height / 720);
    }
    illustrate(c, index, time - start, end - start);
    c.restore();
    if (!full) {
      drawSubtitleBand(c, script, index, time);
    }
    c.restore();
    return index;
  }

  // Sky gradient (o fondo cósmico oscuro para el Pulso Austral)
  if (cosmos) {
    drawCosmos(c, time, levels, 1280, height);
  } else {
    const grad = c.createLinearGradient(0, 0, 0, groundY + 40);
    grad.addColorStop(0, skyPalette[0]);
    grad.addColorStop(0.62, skyPalette[1]);
    grad.addColorStop(1, skyPalette[2]);
    c.fillStyle = grad;
    c.fillRect(0, 0, 1280, 578);
  }

  // Optional stars
  if (bg.stars) {
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = 0.35 + 0.35 * Math.sin(time * 1.1 + i);
      c.fillStyle = '#fff6d8';
      c.beginPath();
      c.arc((i * 389) % 1280, (i * i * 29) % Math.max(120, groundY - 60), 1 + (i % 3) * 0.45, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  // Optional warm / dusk atmospheric tint
  if (backdrop.warmth > 0) {
    c.fillStyle = `rgba(255, 184, 112, ${backdrop.warmth * 0.24})`;
    c.fillRect(0, 0, 1280, height);
  }
  if (backdrop.dusk > 0) {
    c.fillStyle = `rgba(10, 18, 42, ${backdrop.dusk * 0.38})`;
    c.fillRect(0, 0, 1280, height);
  }

  // Ground plane
  if (!cosmos) {
    c.fillStyle = groundColor;
    c.fillRect(0, groundY, 1280, 578 - groundY);

    // Subtle horizon line
    c.fillStyle = 'rgba(255, 255, 255, 0.06)';
    c.fillRect(0, groundY, 1280, 2);
  }

  // Draw all declarative entities in z-order
  if (full) c.translate(0, (height - 578) / 2);
  for (const ent of entities) {
    drawEntity(c, ent, time, levels);
  }

  if (!full) drawSubtitleBand(c, script, index, time);
  c.restore();
  return index;
}

export function draw(c, script, t, levels = null, options) {
  if (script.version === 2) {
    return drawV2(c, script, t, levels, options);
  }
  return drawV1(c, script, t);
}
