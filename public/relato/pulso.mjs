/**
 * Pulso Austral 2D — contorno luminoso reactivo para cualquier forma.
 *
 * Portado desde la escena `pulsoAustral()` de AetherWalls (aether_frag.glsl):
 *  - Se conserva SOLO el anillo de 3 colores (violeta → lavanda → cian), con su
 *    ondulación lenta (3 lóbulos), el rizado fino y la respuesta a graves/bandas.
 *  - Se elimina la línea naranja de eco (`echo`).
 *  - En lugar de un círculo polar, el pulso recorre cualquier contorno: polígonos,
 *    geometría sagrada, sólidos platónicos en 3D y siluetas humanoides.
 *
 * Los sólidos platónicos y su relación con los elementos vienen de
 * ArcheoScope (viewer3d/systems/SacredGeometrySystem.ts). Cada elemento se
 * asocia a un chakra para colorear las animaciones según el guion.
 *
 * Este módulo no toca el DOM al importarse: las funciones geométricas se pueden
 * probar con Node.
 */

const TAU = Math.PI * 2;
const PHI = (1 + Math.sqrt(5)) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const norm = (s) =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

// ─── CHAKRAS ────────────────────────────────────────────────────────────────

export const CHAKRAS = [
  { id: 'raiz', name: 'Raíz · Muladhara', element: 'tierra', color: '#ff2b3a', solid: 'cube' },
  { id: 'sacro', name: 'Sacro · Svadhisthana', element: 'agua', color: '#ff8a1c', solid: 'icosahedron' },
  { id: 'plexo', name: 'Plexo solar · Manipura', element: 'fuego', color: '#ffd52a', solid: 'tetrahedron' },
  { id: 'corazon', name: 'Corazón · Anahata', element: 'aire', color: '#2bea6a', solid: 'octahedron' },
  { id: 'garganta', name: 'Garganta · Vishuddha', element: 'eter', color: '#22b8ff', solid: 'dodecahedron' },
  { id: 'tercerOjo', name: 'Tercer ojo · Ajna', element: 'luz', color: '#5b48ff', solid: 'merkaba' },
  { id: 'corona', name: 'Corona · Sahasrara', element: 'cosmos', color: '#c34bff', solid: 'sphere' },
];

const CHAKRA_ALIASES = [
  ['raiz', 'root', 'muladhara', 'tierra', 'earth', 'rojo', 'red', 'supervivencia', 'materia', 'cuerpo'],
  ['sacro', 'sacral', 'svadhisthana', 'agua', 'water', 'naranja', 'orange', 'creatividad', 'placer', 'emocion'],
  ['plexo', 'plexosolar', 'solar', 'manipura', 'fuego', 'fire', 'amarillo', 'yellow', 'voluntad', 'poder'],
  ['corazon', 'heart', 'anahata', 'aire', 'air', 'verde', 'green', 'amor', 'compasion'],
  ['garganta', 'throat', 'vishuddha', 'eter', 'ether', 'aether', 'azul', 'celeste', 'blue', 'voz', 'palabra'],
  ['tercerojo', 'thirdeye', 'ajna', 'luz', 'light', 'indigo', 'intuicion', 'vision', 'mente'],
  ['corona', 'crown', 'sahasrara', 'cosmos', 'violeta', 'violet', 'espiritu', 'conciencia', 'divino'],
];
const CHAKRA_LOOKUP = new Map();
CHAKRA_ALIASES.forEach((names, i) => names.forEach((n) => CHAKRA_LOOKUP.set(n, i)));

/**
 * Convierte un chakra declarado en el guion a un índice continuo 0..6.
 * Acepta 1..7 (también fraccionario, para transiciones), nombres, elementos o colores.
 * Devuelve `null` para usar la paleta Austral original (violeta/lavanda/cian).
 */
export function resolveChakra(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'number') return Number.isFinite(value) ? clamp(value, 1, 7) - 1 : null;
  const key = norm(value);
  if (/^[1-7]$/.test(key)) return Number(key) - 1;
  return CHAKRA_LOOKUP.has(key) ? CHAKRA_LOOKUP.get(key) : null;
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHsl([r, g, b]) {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb([h, s, l]) {
  h = (((h % 360) + 360) % 360) / 360;
  const f = (t) => {
    t = (t + 1) % 1;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
}

/** Color RGB de un índice de chakra continuo (permite fundidos rojo → verde, etc.). */
export function chakraColor(index) {
  const i = clamp(index, 0, 6);
  const a = Math.floor(i);
  const b = Math.min(6, a + 1);
  const ca = hexToRgb(CHAKRAS[a].color);
  const cb = hexToRgb(CHAKRAS[b].color);
  const k = i - a;
  return ca.map((v, j) => lerp(v, cb[j], k));
}

/** Paleta Austral original del fondo de pantalla (sin el naranja del eco). */
const AUSTRAL = [
  [98, 52, 255],
  [168, 186, 255],
  [22, 248, 214],
];

/** Tres tonos para el anillo: el color del chakra abierto ±26° y un brillo central. */
export function pulsePalette(chakraIndex) {
  if (chakraIndex === null || chakraIndex === undefined) return AUSTRAL;
  const [h, s, l] = rgbToHsl(chakraColor(chakraIndex));
  return [
    hslToRgb([h - 26, Math.min(1, s * 1.05), clamp(l, 0.45, 0.6)]),
    hslToRgb([h, s * 0.55, Math.min(0.86, l + 0.27)]),
    hslToRgb([h + 26, Math.min(1, s * 1.05), clamp(l, 0.45, 0.6)]),
  ];
}

const css = (rgb, a = 1) =>
  `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(a, 0, 1).toFixed(3)})`;
const lighten = (rgb, k) => rgb.map((v) => lerp(v, 255, k));

// ─── NIVELES DE AUDIO ───────────────────────────────────────────────────────

const BAND_COUNT = 32;

/**
 * Niveles deterministas para cuando no hay análisis real (voz del navegador o
 * pausa). Así el seek y la exportación siguen siendo reproducibles.
 */
export function syntheticLevels(time) {
  const energy = clamp(0.34 + 0.2 * Math.sin(time * 2.3) * Math.sin(time * 0.73 + 1) + 0.08 * Math.sin(time * 5.1), 0, 1);
  const bass = clamp(0.22 + 0.3 * Math.pow(Math.max(0, Math.sin(time * 3.4)), 3), 0, 1);
  const bands = new Array(BAND_COUNT);
  for (let k = 0; k < BAND_COUNT; k++) {
    bands[k] = clamp((0.3 + 0.28 * Math.sin(time * (1.3 + k * 0.17) + k * 1.7)) * (1 - k / 44), 0, 1);
  }
  return { energy, bass, bands };
}

function bandAt(levels, x) {
  const b = levels.bands;
  if (!b || !b.length) return levels.energy || 0;
  const f = clamp(x, 0.025, 0.975) * (b.length - 1);
  const i = Math.floor(f);
  return lerp(b[i], b[Math.min(b.length - 1, i + 1)], f - i);
}

// ─── CATÁLOGO DE FORMAS (espacio unitario) ─────────────────────────────────

const SHAPE_ALIASES = {
  circle: ['circle', 'circulo', 'circunferencia', 'anillo', 'ring', 'pulso', 'pulse', 'origen'],
  triangle: ['triangle', 'triangulo'],
  square: ['square', 'cuadrado', 'box'],
  diamond: ['diamond', 'rombo'],
  pentagon: ['pentagon', 'pentagono'],
  hexagon: ['hexagon', 'hexagono'],
  octagon: ['octagon', 'octagono', 'octogono'],
  star: ['star', 'estrella', 'pentagrama', 'pentagram'],
  hexagram: ['hexagram', 'hexagrama', 'estrelladedavid', 'sello', 'sellodesalomon'],
  heart: ['heart', 'corazon'],
  vesica: ['vesica', 'vesicapiscis'],
  seedOfLife: ['seedoflife', 'semilladelavida', 'semilla'],
  flowerOfLife: ['floweroflife', 'flordelavida', 'flor'],
  metatron: ['metatron', 'cubodemetatron', 'metatroncube'],
  spiral: ['spiral', 'espiral', 'espiralaurea', 'goldenspiral'],
  infinity: ['infinity', 'infinito', 'lemniscata', 'lemniscate'],
  tetrahedron: ['tetrahedron', 'tetraedro', 'piramide'],
  cube: ['cube', 'cubo', 'hexaedro', 'hexahedron'],
  octahedron: ['octahedron', 'octaedro'],
  dodecahedron: ['dodecahedron', 'dodecaedro'],
  icosahedron: ['icosahedron', 'icosaedro'],
  merkaba: ['merkaba', 'merkabah', 'estrellatetraedrica', 'startetrahedron'],
  sphere: ['sphere', 'esfera', 'globo', 'void', 'vacio'],
  // Formas narrativas cósmicas y simbólicas para relatos guionados
  ship: ['ship', 'nave', 'crucero', 'flota', 'ayapliano', 'vessel'],
  planet: ['planet', 'planeta', 'mundo', 'tera', 'tierra', 'world'],
  ringedPlanet: ['ringedplanet', 'planetaanillado', 'mundoanillado', 'saturno'],
  galaxy: ['galaxy', 'galaxia', 'nebulosa', 'cosmos', 'alfacentauri'],
  magnet: ['magnet', 'magnetismo', 'campo', 'campomagnetico', 'toroide', 'torus'],
  gravity: ['gravity', 'gravedad', 'pozo', 'vortice', 'vortex', 'descenso'],
  neuron: ['neuron', 'neurona', 'sinapsis', 'mente', 'circuito', 'red', 'pensamiento'],
  nimeo: ['nimeo', 'atomo', 'atom', 'particula', 'celula', 'orbita'],
  wave: ['wave', 'onda', 'vibracion', 'frecuencia', 'ritmo'],
  dna: ['dna', 'adn', 'helice', 'helix', 'evolucion'],
  book: ['book', 'libro', 'arcano', 'pergamino', 'thoth', 'conocimiento'],
  eye: ['eye', 'ojo', 'conciencia', 'vision', 'despertar'],
  wings: ['wings', 'alas', 'elevacion', 'espiritu', 'serenergetico'],
  pillar: ['pillar', 'pilar', 'columna', 'templo'],
  horizon: ['horizon', 'horizonte', 'suelo', 'superficie', 'terreno'],
  barrier: ['barrier', 'barrera', 'aislamiento', 'cuarentena', 'escudo', 'domo'],
  man: ['man', 'hombre', 'male', 'masculino', 'varon', 'humano', 'human', 'humanoid', 'humanoide', 'persona', 'person'],
  woman: ['woman', 'mujer', 'female', 'femenino', 'dama'],
};
const SHAPE_LOOKUP = new Map();
for (const [id, names] of Object.entries(SHAPE_ALIASES)) names.forEach((n) => SHAPE_LOOKUP.set(n, id));

export const SHAPES = Object.keys(SHAPE_ALIASES);
export const SOLIDS = ['tetrahedron', 'cube', 'octahedron', 'dodecahedron', 'icosahedron', 'merkaba', 'sphere'];

/** Normaliza un nombre de forma (en español o inglés). Formas desconocidas → círculo. */
export function normalizeShape(name) {
  return SHAPE_LOOKUP.get(norm(name ?? '')) ?? 'circle';
}

/** Chakra por defecto de cada sólido según su elemento (tabla de ArcheoScope). */
export function defaultChakraForShape(shape) {
  const i = CHAKRAS.findIndex((c) => c.solid === shape);
  return i >= 0 ? i : null;
}

function circlePts(cx, cy, r, n = 96) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

function regular(n, rot = -Math.PI / 2, r = 1) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}

/** Subdivide polilíneas rectas para que el pulso pueda ondular a lo largo de cada lado. */
function resample(pts, closed, step = 0.045) {
  const out = [];
  const n = pts.length;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < k; j++) out.push([lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)]);
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}

const loop = (pts, step) => ({ pts: resample(pts, true, step), closed: true });
const path = (pts, step) => ({ pts: resample(pts, false, step), closed: false });

function ellipsePts(cx, cy, rx, ry, rot = 0, n = 72) {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const x = Math.cos(a) * rx;
    const y = Math.sin(a) * ry;
    pts.push([cx + x * c - y * s, cy + x * s + y * c]);
  }
  return pts;
}

function shape2D(id, time = 0) {
  switch (id) {
    case 'triangle':
      return [loop(regular(3))];
    case 'square':
      return [loop(regular(4, Math.PI / 4))];
    case 'diamond':
      return [loop(regular(4))];
    case 'pentagon':
      return [loop(regular(5))];
    case 'hexagon':
      return [loop(regular(6))];
    case 'octagon':
      return [loop(regular(8, -Math.PI / 2 + Math.PI / 8))];
    case 'star': {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * TAU;
        const r = i % 2 ? 0.42 : 1;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      return [loop(pts)];
    }
    case 'hexagram':
      return [loop(regular(3)), loop(regular(3, Math.PI / 2))];
    case 'heart': {
      const pts = [];
      for (let i = 0; i < 120; i++) {
        const t = (i / 120) * TAU;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push([x / 16.5, -y / 16.5 - 0.1]);
      }
      return [{ pts, closed: true }];
    }
    case 'vesica':
      return [
        { pts: circlePts(-0.36, 0, 0.64), closed: true },
        { pts: circlePts(0.36, 0, 0.64), closed: true },
      ];
    case 'seedOfLife': {
      const polys = [{ pts: circlePts(0, 0, 0.5, 72), closed: true }];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * TAU;
        polys.push({ pts: circlePts(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.5, 72), closed: true });
      }
      polys.push({ pts: circlePts(0, 0, 1, 120), closed: true });
      return polys;
    }
    case 'flowerOfLife': {
      const r = 1 / 3;
      const polys = [];
      for (let q = -2; q <= 2; q++) {
        for (let s = -2; s <= 2; s++) {
          if (Math.abs(q + s) > 2) continue;
          const x = r * (q + s / 2);
          const y = r * s * (Math.sqrt(3) / 2);
          polys.push({ pts: circlePts(x, y, r, 56), closed: true });
        }
      }
      polys.push({ pts: circlePts(0, 0, 1, 140), closed: true });
      return polys;
    }
    case 'metatron': {
      const d = 0.44;
      const centers = [[0, 0]];
      for (const k of [1, 2]) {
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i / 6) * TAU;
          centers.push([Math.cos(a) * d * k, Math.sin(a) * d * k]);
        }
      }
      const polys = centers.map(([x, y]) => ({ pts: circlePts(x, y, d / 2, 44), closed: true }));
      for (let i = 0; i < centers.length; i++) {
        for (let j = i + 1; j < centers.length; j++) polys.push(path([centers[i], centers[j]], 0.08));
      }
      return polys;
    }
    case 'spiral': {
      const pts = [];
      const turns = 2.75;
      const maxT = turns * TAU;
      for (let i = 0; i <= 240; i++) {
        const u = i / 240;
        const t = u * maxT;
        const r = 0.06 + 0.94 * Math.pow(u, 1.25);
        pts.push([Math.cos(t - Math.PI / 2) * r, Math.sin(t - Math.PI / 2) * r]);
      }
      return [{ pts, closed: false }];
    }
    case 'infinity': {
      const pts = [];
      for (let i = 0; i < 140; i++) {
        const t = (i / 140) * TAU;
        const den = 1 + Math.sin(t) ** 2;
        pts.push([Math.cos(t) / den, (Math.sin(t) * Math.cos(t)) / den]);
      }
      return [{ pts, closed: true }];
    }
    case 'ship': {
      // Nave cósmica ayapliana simétrica con núcleo energético central.
      const hull = [
        [0, -1], [0.22, -0.42], [0.96, 0.28], [0.84, 0.44],
        [0.34, 0.22], [0.24, 0.62], [0, 0.42],
        [-0.24, 0.62], [-0.34, 0.22], [-0.84, 0.44], [-0.96, 0.28], [-0.22, -0.42],
      ];
      return [
        loop(hull, 0.05),
        { pts: circlePts(0, -0.08, 0.2, 40), closed: true },
      ];
    }
    case 'planet': {
      // Planeta luminoso con arcos continentales/ecuatoriales y órbita suave.
      const r = 0.78;
      const eq = [];
      const arc1 = [];
      const arc2 = [];
      for (let i = 0; i <= 36; i++) {
        const u = i / 36;
        const a = lerp(-0.92, 0.92, u);
        eq.push([a * r, Math.sin(a * 1.9 + time * 0.4) * 0.14]);
        arc1.push([lerp(-0.62, 0.56, u) * r, -0.34 * r + Math.sin(u * Math.PI) * 0.14]);
        arc2.push([lerp(-0.5, 0.66, u) * r, 0.36 * r - Math.sin(u * Math.PI) * 0.12]);
      }
      return [
        { pts: circlePts(0, 0, r, 96), closed: true },
        { pts: eq, closed: false },
        { pts: arc1, closed: false },
        { pts: arc2, closed: false },
      ];
    }
    case 'ringedPlanet':
      return [
        { pts: circlePts(0, 0, 0.54, 72), closed: true },
        { pts: ellipsePts(0, 0, 1.04, 0.27, -0.34, 84), closed: true },
      ];
    case 'galaxy': {
      const polys = [{ pts: circlePts(0, 0, 0.15, 36), closed: true }];
      const spin = time * 0.35;
      for (let arm = 0; arm < 4; arm++) {
        const pts = [];
        const base = (arm / 4) * TAU + spin;
        for (let i = 0; i <= 48; i++) {
          const u = i / 48;
          const r = 0.16 + 0.84 * u;
          const a = base + u * 2.55;
          pts.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        polys.push({ pts, closed: false });
      }
      return polys;
    }
    case 'magnet': {
      // Campo toroidal magnético (bucles bipolares a ambos lados + eje polar).
      const polys = [path([[0, -0.92], [0, 0.92]], 0.06)];
      const pulse = 0.04 * Math.sin(time * 2.4);
      for (const side of [-1, 1]) {
        for (const w of [0.56, 0.98]) {
          const pts = [];
          for (let i = 0; i <= 44; i++) {
            const a = (i / 44) * TAU;
            const x = side * ((w + pulse) * (0.5 - 0.5 * Math.cos(a)));
            const y = Math.sin(a) * (0.72 + w * 0.24);
            pts.push([x, y]);
          }
          polys.push({ pts, closed: true });
        }
      }
      return polys;
    }
    case 'gravity': {
      // Pozo gravitacional descendente: anillos concéntricos que caen y se estrechan.
      const polys = [];
      for (let k = 0; k < 5; k++) {
        const phase = (k / 5 + (time * 0.32) % 1) % 1;
        const y = lerp(-0.82, 0.82, phase);
        const rx = lerp(0.98, 0.22, phase * phase * 0.85 + phase * 0.15);
        const ry = rx * 0.28;
        polys.push({ pts: ellipsePts(0, y, rx, ry, 0, 56), closed: true });
      }
      // Líneas laterales del embudo
      for (const s of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          pts.push([s * lerp(0.98, 0.22, u * u * 0.85 + u * 0.15), lerp(-0.82, 0.82, u)]);
        }
        polys.push({ pts, closed: false });
      }
      return polys;
    }
    case 'neuron': {
      const polys = [{ pts: circlePts(0, 0, 0.22, 40), closed: true }];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i / 6) * TAU + 0.15 * Math.sin(time * 0.8 + i);
        const mx = Math.cos(a) * 0.62;
        const my = Math.sin(a) * 0.62;
        const ex = Math.cos(a) * 0.96;
        const ey = Math.sin(a) * 0.96;
        polys.push(path([[Math.cos(a) * 0.22, Math.sin(a) * 0.22], [mx, my], [ex, ey]], 0.06));
        const b1 = a + 0.36;
        const b2 = a - 0.36;
        polys.push(path([[mx, my], [mx + Math.cos(b1) * 0.34, my + Math.sin(b1) * 0.34]], 0.06));
        polys.push(path([[mx, my], [mx + Math.cos(b2) * 0.34, my + Math.sin(b2) * 0.34]], 0.06));
      }
      return polys;
    }
    case 'nimeo': {
      const spin = time * 0.55;
      return [
        { pts: circlePts(0, 0, 0.18, 36), closed: true },
        { pts: ellipsePts(0, 0, 1.0, 0.34, spin, 64), closed: true },
        { pts: ellipsePts(0, 0, 1.0, 0.34, spin + Math.PI / 3, 64), closed: true },
        { pts: ellipsePts(0, 0, 1.0, 0.34, spin + (2 * Math.PI) / 3, 64), closed: true },
      ];
    }
    case 'wave': {
      const polys = [];
      for (let k = 0; k < 2; k++) {
        const pts = [];
        for (let i = 0; i <= 72; i++) {
          const u = i / 72;
          const x = lerp(-1, 1, u);
          const env = Math.sin(Math.PI * u);
          const y = env * (0.48 - k * 0.14) * Math.sin(u * TAU * 2.2 - time * (2.6 + k * 0.9) + k * 1.4);
          pts.push([x, y]);
        }
        polys.push({ pts, closed: false });
      }
      return polys;
    }
    case 'dna': {
      const s1 = [];
      const s2 = [];
      const polys = [];
      const ph = time * 1.4;
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const y = lerp(-0.95, 0.95, u);
        const ang = u * TAU * 1.7 + ph;
        s1.push([Math.sin(ang) * 0.44, y]);
        s2.push([-Math.sin(ang) * 0.44, y]);
      }
      polys.push({ pts: s1, closed: false }, { pts: s2, closed: false });
      for (let r = 1; r <= 6; r++) {
        const idx = Math.round((r / 7) * 60);
        polys.push(path([s1[idx], s2[idx]], 0.08));
      }
      return polys;
    }
    case 'book': {
      // Libro abierto con rayos ascendentes de conocimiento.
      const leftPage = [[-0.95, 0.45], [-0.95, -0.32], [-0.52, -0.46], [0, -0.22], [0, 0.56], [-0.52, 0.34], [-0.95, 0.45]];
      const rightPage = [[0.95, 0.45], [0.95, -0.32], [0.52, -0.46], [0, -0.22], [0, 0.56], [0.52, 0.34], [0.95, 0.45]];
      return [
        path(leftPage, 0.05),
        path(rightPage, 0.05),
        path([[0, -0.4], [0, -0.95]], 0.06),
        path([[-0.22, -0.44], [-0.46, -0.88]], 0.06),
        path([[0.22, -0.44], [0.46, -0.88]], 0.06),
      ];
    }
    case 'eye': {
      const outer = [];
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const x = lerp(-1, 1, u);
        outer.push([x, -0.56 * Math.sin(Math.PI * u)]);
      }
      for (let i = 1; i < 48; i++) {
        const u = 1 - i / 48;
        const x = lerp(-1, 1, u);
        outer.push([x, 0.56 * Math.sin(Math.PI * u)]);
      }
      return [
        { pts: outer, closed: true },
        { pts: circlePts(0, 0, 0.34, 48), closed: true },
        { pts: circlePts(0, 0, 0.13, 28), closed: true },
      ];
    }
    case 'wings': {
      const polys = [];
      const flap = 0.05 * Math.sin(time * 2.2);
      for (const s of [-1, 1]) {
        const upper = [
          [s * 0.06, 0.12], [s * 0.32, -0.35 + flap], [s * 0.72, -0.78 + flap], [s * 1.0, -0.62 + flap],
          [s * 0.78, -0.18], [s * 0.56, 0.16], [s * 0.24, 0.42], [s * 0.06, 0.26],
        ];
        polys.push(loop(upper, 0.05));
        polys.push(path([[s * 0.16, 0.04], [s * 0.74, -0.38 + flap]], 0.06));
        polys.push(path([[s * 0.16, 0.18], [s * 0.56, -0.05 + flap * 0.5]], 0.06));
      }
      return polys;
    }
    case 'pillar': {
      return [
        loop([[-0.42, -0.95], [0.42, -0.95], [0.34, -0.78], [-0.34, -0.78]], 0.05),
        loop([[-0.44, 0.78], [0.44, 0.78], [0.48, 0.95], [-0.48, 0.95]], 0.05),
        path([[-0.24, -0.78], [-0.24, 0.78]], 0.06),
        path([[0, -0.78], [0, 0.78]], 0.06),
        path([[0.24, -0.78], [0.24, 0.78]], 0.06),
      ];
    }
    case 'horizon': {
      const arc1 = [];
      const arc2 = [];
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        const x = lerp(-1, 1, u);
        const curve = 0.22 * (x * x - 1);
        arc1.push([x, curve]);
        arc2.push([x * 0.92, curve + 0.1]);
      }
      return [{ pts: arc1, closed: false }, { pts: arc2, closed: false }];
    }
    case 'barrier': {
      const polys = [];
      const spin = time * 0.22;
      for (let k = 0; k < 6; k++) {
        const pts = [];
        const a0 = (k / 6) * TAU + spin;
        const a1 = a0 + (TAU / 6) * 0.74;
        for (let i = 0; i <= 16; i++) {
          const a = lerp(a0, a1, i / 16);
          pts.push([Math.cos(a), Math.sin(a)]);
        }
        polys.push({ pts, closed: false });
      }
      return polys;
    }
    case 'circle':
    default:
      return [{ pts: circlePts(0, 0, 1, 128), closed: true }];
  }
}

// ─── SÓLIDOS PLATÓNICOS (3D girando, proyectados) ──────────────────────────

/**
 * Vértices en la esfera unitaria. Basado en getPlatonicVertices() de ArcheoScope,
 * corrigiendo el dodecaedro: sus 12 vértices áureos son (0, ±1/φ, ±φ) y permutaciones
 * cíclicas (ArcheoScope usaba ±1 en lugar de ±1/φ).
 */
export function solidVertices(id) {
  const s = 1 / Math.sqrt(3);
  switch (id) {
    case 'tetrahedron':
      return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((c) => c * s));
    case 'cube': {
      const v = [];
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x * s, y * s, z * s]);
      return v;
    }
    case 'octahedron':
      return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    case 'dodecahedron': {
      const v = [];
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x * s, y * s, z * s]);
      const a = s / PHI;
      const b = s * PHI;
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          v.push([0, i * a, j * b]);
          v.push([i * a, j * b, 0]);
          v.push([j * b, 0, i * a]);
        }
      }
      return v;
    }
    case 'icosahedron': {
      const v = [];
      const n = 1 / Math.sqrt(1 + PHI * PHI);
      const m = PHI * n;
      for (const i of [-1, 1]) {
        for (const j of [-1, 1]) {
          v.push([0, i * n, j * m]);
          v.push([i * n, j * m, 0]);
          v.push([j * m, 0, i * n]);
        }
      }
      return v;
    }
    default:
      return [];
  }
}

/** Aristas = pares de vértices a la distancia mínima. */
export function solidEdges(verts) {
  let min = Infinity;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 0; i < verts.length; i++) for (let j = i + 1; j < verts.length; j++) min = Math.min(min, dist(verts[i], verts[j]));
  const edges = [];
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) if (dist(verts[i], verts[j]) < min * 1.02) edges.push([i, j]);
  }
  return edges;
}

const SOLID_CACHE = new Map();
function solidModel(id) {
  if (SOLID_CACHE.has(id)) return SOLID_CACHE.get(id);
  let model;
  if (id === 'merkaba') {
    const up = solidVertices('tetrahedron');
    const down = up.map(([x, y, z]) => [-x, -y, -z]);
    const verts = [...up, ...down];
    const edges = [];
    for (const off of [0, 4]) for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) edges.push([off + i, off + j]);
    model = { verts, edges, rings: [] };
  } else if (id === 'sphere') {
    const rings = [];
    const ring = (fn) => {
      const pts = [];
      for (let i = 0; i < 64; i++) pts.push(fn((i / 64) * TAU));
      rings.push(pts);
    };
    ring((a) => [Math.cos(a), 0, Math.sin(a)]);
    ring((a) => [Math.cos(a), Math.sin(a), 0]);
    ring((a) => [0, Math.sin(a), Math.cos(a)]);
    for (const lat of [-0.62, 0.62]) {
      const r = Math.sqrt(1 - lat * lat);
      ring((a) => [Math.cos(a) * r, lat, Math.sin(a) * r]);
    }
    model = { verts: [], edges: [], rings };
  } else {
    const verts = solidVertices(id);
    model = { verts, edges: solidEdges(verts), rings: [] };
  }
  SOLID_CACHE.set(id, model);
  return model;
}

function project(v, ay, ax) {
  const [x0, y0, z0] = v;
  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const x1 = x0 * cy + z0 * sy;
  const z1 = -x0 * sy + z0 * cy;
  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  const y2 = y0 * cx - z1 * sx;
  const z2 = y0 * sx + z1 * cx;
  const f = 1 / (1 + z2 * 0.22);
  return [x1 * f, -y2 * f];
}

function shape3D(id, time, spin) {
  const model = solidModel(id);
  const ay = time * 0.42 * spin;
  const ax = 0.42 + 0.22 * Math.sin(time * 0.31);
  const p = model.verts.map((v) => project(v, ay, ax));
  const polys = model.edges.map(([i, j]) => path([p[i], p[j]], 0.06));
  for (const ring of model.rings) polys.push({ pts: ring.map((v) => project(v, ay, ax)), closed: true });
  return { polys, dots: p };
}

// ─── SILUETAS HUMANOIDES ───────────────────────────────────────────────────
// Espacio del cuerpo: pies en y = 0, coronilla en y ≈ -2, x hacia la derecha.

const BODY = {
  man: {
    headR: 0.15, headRy: 1.0, headY: -1.83, neck: 0.064, neckY: -1.665,
    shoulder: 0.3, shoulderY: -1.585, armX: 0.255, armY: -1.53, armLen: 0.68,
    armW: [0.08, 0.064, 0.046], hand: 0.058, pitX: 0.205, pitY: -1.4,
    torso: [[0.228, -1.3], [0.2, -1.13], [0.182, -1.0], [0.198, -0.86]],
    legX: 0.105, legY: -0.8, legLen: 0.8, legW: [0.102, 0.072, 0.066, 0.046], foot: 0.052, crotchY: -0.72,
  },
  woman: {
    headR: 0.138, headRy: 1.1, headY: -1.84, neck: 0.05, neckY: -1.672,
    shoulder: 0.24, shoulderY: -1.6, armX: 0.205, armY: -1.55, armLen: 0.64,
    armW: [0.064, 0.052, 0.037], hand: 0.05, pitX: 0.168, pitY: -1.42,
    torso: [[0.186, -1.34], [0.208, -1.25], [0.168, -1.13], [0.128, -1.0], [0.19, -0.9], [0.245, -0.78]],
    legX: 0.122, legY: -0.78, legLen: 0.78, legW: [0.12, 0.07, 0.066, 0.04], foot: 0.046, crotchY: -0.7,
  },
};

const ARM_T = [0, 0.5, 1];
const LEG_T = [0, 0.48, 0.7, 1];
function profile(ws, ts, t) {
  for (let i = 1; i < ts.length; i++) {
    if (t <= ts[i]) return lerp(ws[i - 1], ws[i], (t - ts[i - 1]) / (ts[i] - ts[i - 1]));
  }
  return ws[ws.length - 1];
}

function bodyHalf(B, arm, leg, breath, poseName, legScale = 1) {
  const pts = [];
  const endAng = Math.acos(clamp(B.neck / B.headR, 0, 1));
  for (let k = 0; k <= 8; k++) {
    const a = -Math.PI / 2 + ((endAng + Math.PI / 2) * k) / 8;
    pts.push([B.headR * Math.cos(a), B.headY + B.headR * B.headRy * Math.sin(a)]);
  }
  pts.push([B.neck, B.neckY]);
  pts.push([B.shoulder * 0.62, B.shoulderY + 0.02 - breath]);

  // Brazo: ángulo medido desde la vertical (0 = colgando afuera, π/2 = horizontal).
  const th = lerp(0.32, 2.45, clamp(arm, 0, 1));
  const P = [B.armX, B.armY - breath];
  let d = [Math.sin(th), Math.cos(th)];
  let n = [d[1], -d[0]];
  const at = (O, t, L, w, side) => [O[0] + d[0] * t * L + n[0] * w * side, O[1] + d[1] * t * L + n[1] * w * side];
  for (const t of [0, 0.33, 0.66, 1]) pts.push(at(P, t, B.armLen, profile(B.armW, ARM_T, t), 1));
  const hand = [P[0] + d[0] * B.armLen, P[1] + d[1] * B.armLen];
  pts.push([hand[0] + d[0] * B.hand * 0.9 + n[0] * B.hand * 0.75, hand[1] + d[1] * B.hand * 0.9 + n[1] * B.hand * 0.75]);
  pts.push([hand[0] + d[0] * B.hand * 1.55, hand[1] + d[1] * B.hand * 1.55]);
  pts.push([hand[0] + d[0] * B.hand * 0.9 - n[0] * B.hand * 0.75, hand[1] + d[1] * B.hand * 0.9 - n[1] * B.hand * 0.75]);
  for (const t of [1, 0.66, 0.33, 0.14]) pts.push(at(P, t, B.armLen, profile(B.armW, ARM_T, t), -1));
  pts.push([B.pitX, B.pitY]);
  for (const [x, y] of B.torso) pts.push([x + (y < -1.15 ? breath * 0.6 : 0), y]);

  if (poseName === 'meditate') {
    // Postura de loto / meditación: piernas cruzadas apoyadas en y = 0 tras desplazar +0.46.
    const kneeX = B.legX + 0.36;
    pts.push([kneeX * 0.78, -0.74], [kneeX, -0.58], [kneeX + 0.03, -0.49], [kneeX * 0.72, -0.46], [0.16, -0.46], [0, -0.46]);
    return pts.map(([x, y]) => [x, y + 0.46]);
  }

  if (poseName === 'kneel') {
    // Postura arrodillada / recogimiento: rodillas flexionadas apoyadas en y = 0 tras desplazar +0.40.
    const kneeX = B.legX + 0.15;
    pts.push([kneeX * 1.05, -0.68], [kneeX, -0.46], [kneeX * 0.85, -0.40], [0.06, -0.40], [0, -0.44]);
    return pts.map(([x, y]) => [x, y + 0.40]);
  }

  // Pierna
  const ph = lerp(0.05, 0.50, clamp(leg, 0, 1));
  const Q = [B.legX, B.legY];
  const L = B.legLen * legScale;
  d = [Math.sin(ph), Math.cos(ph)];
  n = [d[1], -d[0]];
  for (const t of [0.12, 0.45, 0.7, 1]) pts.push(at(Q, t, L, profile(B.legW, LEG_T, t), 1));
  const foot = [Q[0] + d[0] * L, Q[1] + d[1] * L];
  pts.push([foot[0] + d[0] * B.foot * 0.8 + n[0] * B.foot * 1.1, foot[1] + d[1] * B.foot * 0.8 + n[1] * B.foot * 1.1]);
  pts.push([foot[0] + d[0] * B.foot * 1.35, foot[1] + d[1] * B.foot * 1.35]);
  pts.push([foot[0] + d[0] * B.foot * 0.8 - n[0] * B.foot * 0.6, foot[1] + d[1] * B.foot * 0.8 - n[1] * B.foot * 0.6]);
  for (const t of [1, 0.7, 0.45, 0.14]) pts.push(at(Q, t, L, profile(B.legW, LEG_T, t), -1));
  pts.push([0, B.crotchY]);
  return pts;
}

/** Catmull-Rom centrípeta cerrada: suaviza sin generar rulos en tramos desparejos. */
function smoothClosed(ctrl, step = 0.03) {
  const out = [];
  const n = ctrl.length;
  const knot = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4;
  for (let i = 0; i < n; i++) {
    const p0 = ctrl[(i - 1 + n) % n];
    const p1 = ctrl[i];
    const p2 = ctrl[(i + 1) % n];
    const p3 = ctrl[(i + 2) % n];
    const t1 = knot(p0, p1);
    const t2 = t1 + knot(p1, p2);
    const t3 = t2 + knot(p2, p3);
    const steps = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let s = 0; s < steps; s++) {
      const t = t1 + ((t2 - t1) * s) / steps;
      const mix = (a, b, ta, tb) => [
        ((tb - t) / (tb - ta)) * a[0] + ((t - ta) / (tb - ta)) * b[0],
        ((tb - t) / (tb - ta)) * a[1] + ((t - ta) / (tb - ta)) * b[1],
      ];
      const A1 = mix(p0, p1, 0, t1);
      const A2 = mix(p1, p2, t1, t2);
      const A3 = mix(p2, p3, t2, t3);
      const B1 = mix(A1, A2, 0, t2);
      const B2 = mix(A2, A3, t1, t3);
      out.push(mix(B1, B2, t1, t2));
    }
  }
  return out;
}

export const POSES = ['stand', 'walk', 'run', 'jump', 'lie', 'fly', 'meditate', 'kneel', 'open'];

const POSE_ALIASES = {
  stand: ['stand', 'pie', 'parado', 'parada', 'reposo', 'idle'],
  walk: ['walk', 'walking', 'caminar', 'caminando', 'paso'],
  run: ['run', 'running', 'correr', 'corriendo', 'carrera'],
  jump: ['jump', 'jumping', 'saltar', 'saltando', 'salto'],
  lie: ['lie', 'lying', 'acostado', 'acostada', 'acostarse', 'dormir', 'dormido', 'dormida', 'descansar', 'horizontal'],
  fly: ['fly', 'flying', 'volar', 'volando', 'vuelo', 'flotar', 'flotando', 'elevarse', 'ascender', 'levitar'],
  meditate: ['meditate', 'meditacion', 'meditando', 'meditar', 'loto', 'lotus', 'sentado', 'sentada'],
  kneel: ['kneel', 'kneeling', 'arrodillado', 'arrodillada', 'rodillas', 'reverencia', 'caida'],
  open: ['open', 'abierto', 'abierta', 'despertar', 'expansion', 'vitruvio'],
};
const POSE_LOOKUP = new Map();
for (const [id, names] of Object.entries(POSE_ALIASES)) names.forEach((n) => POSE_LOOKUP.set(n, id));

export function normalizePose(p) {
  return POSE_LOOKUP.get(norm(p ?? '')) ?? 'stand';
}

function transformPt(pt, { tilt = 0, pivotY = -1.0, shiftX = 0, shiftY = 0, lie = false }) {
  let [x, y] = pt;
  if (lie) {
    // Rotación -90° alrededor de (0, -1): cabeza a la izquierda, pies a la derecha, apoyado en y = 0.
    const dx = x;
    const dy = y - pivotY;
    x = dy;
    y = -dx - 0.34;
    return [x + shiftX, y + shiftY];
  }
  if (tilt) {
    const dx = x;
    const dy = y - pivotY;
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    x = dx * c - dy * s;
    y = pivotY + dx * s + dy * c;
  }
  return [x + shiftX, y + shiftY];
}

/**
 * Construye la silueta humanoide + puntos transformados de chakras para cualquier pose plantilla:
 * `stand`, `walk`, `run`, `jump`, `lie`, `fly`, `meditate`, `kneel`, `open`.
 */
export function humanoidGeometry(kind, pose = {}) {
  const B = BODY[kind] || BODY.man;
  const mode = normalizePose(pose.pose);
  const time = pose.time ?? 0;
  const breath = pose.breath ?? 0;
  const facing = pose.facing === -1 ? -1 : 1;
  const moving = pose.moving !== false;
  const phase = pose.phase ?? 0;

  let armR = pose.armR ?? pose.arms;
  let armL = pose.armL ?? pose.arms;
  let legR = pose.legs;
  let legL = pose.legs;
  let legScaleR = 1;
  let legScaleL = 1;
  let tilt = 0;
  let shiftY = 0;
  let chakraShift = 0;

  if (mode === 'walk') {
    const cyc = moving ? Math.sin(time * 5.8 + phase) : 0;
    armR = armR ?? clamp(0.26 + cyc * 0.22, 0.08, 0.9);
    armL = armL ?? clamp(0.26 - cyc * 0.22, 0.08, 0.9);
    legR = legR ?? clamp(0.36 - cyc * 0.26, 0.08, 0.88);
    legL = legL ?? clamp(0.36 + cyc * 0.26, 0.08, 0.88);
    legScaleR = 1 - Math.max(0, cyc) * 0.14;
    legScaleL = 1 - Math.max(0, -cyc) * 0.14;
    shiftY = -Math.abs(cyc) * 0.055;
    tilt = moving ? facing * 0.06 : 0;
  } else if (mode === 'run') {
    const cyc = moving ? Math.sin(time * 8.8 + phase) : 0;
    armR = armR ?? clamp(0.44 + cyc * 0.32, 0.12, 0.95);
    armL = armL ?? clamp(0.44 - cyc * 0.32, 0.12, 0.95);
    legR = legR ?? clamp(0.54 - cyc * 0.34, 0.12, 0.95);
    legL = legL ?? clamp(0.54 + cyc * 0.34, 0.12, 0.95);
    legScaleR = 1 - Math.max(0, cyc) * 0.22;
    legScaleL = 1 - Math.max(0, -cyc) * 0.22;
    shiftY = moving ? -0.05 - Math.abs(cyc) * 0.12 : 0;
    tilt = moving ? facing * 0.16 : 0;
  } else if (mode === 'jump') {
    const hop = Math.abs(Math.sin(time * 3.4 + phase));
    armR = armR ?? clamp(0.72 + hop * 0.22, 0.2, 1);
    armL = armL ?? clamp(0.72 + hop * 0.22, 0.2, 1);
    legR = legR ?? clamp(0.36 + hop * 0.28, 0.15, 0.85);
    legL = legL ?? clamp(0.36 + hop * 0.28, 0.15, 0.85);
    legScaleR = 0.96 - hop * 0.14;
    legScaleL = 0.96 - hop * 0.14;
    shiftY = -0.14 - hop * 0.24;
  } else if (mode === 'fly') {
    const hover = Math.sin(time * 2.1 + phase);
    armR = armR ?? clamp(0.58 + 0.09 * Math.sin(time * 2.8 + phase), 0.25, 0.92);
    armL = armL ?? clamp(0.58 + 0.09 * Math.sin(time * 2.8 + phase), 0.25, 0.92);
    legR = legR ?? 0.12;
    legL = legL ?? 0.14;
    legScaleL = 0.94;
    shiftY = -0.16 - 0.08 * hover;
    tilt = facing * (0.20 + 0.05 * Math.sin(time * 1.4 + phase));
  } else if (mode === 'lie') {
    armR = armR ?? 0.06;
    armL = armL ?? 0.06;
    legR = legR ?? 0.08;
    legL = legL ?? 0.08;
  } else if (mode === 'meditate') {
    armR = armR ?? 0.24;
    armL = armL ?? 0.24;
    legR = legR ?? 0.2;
    legL = legL ?? 0.2;
    chakraShift = 0.46;
  } else if (mode === 'kneel') {
    armR = armR ?? 0.14;
    armL = armL ?? 0.14;
    legR = legR ?? 0.18;
    legL = legL ?? 0.18;
    chakraShift = 0.40;
  } else if (mode === 'open') {
    armR = armR ?? 0.78;
    armL = armL ?? 0.78;
    legR = legR ?? 0.52;
    legL = legL ?? 0.52;
  } else {
    armR = armR ?? 0.15;
    armL = armL ?? 0.15;
    legR = legR ?? 0.20;
    legL = legL ?? 0.20;
  }

  const right = bodyHalf(B, armR, legR, breath, mode, legScaleR);
  const left = bodyHalf(B, armL, legL, breath, mode, legScaleL).map(([x, y]) => [-x, y]);
  const ctrl = right.concat(left.slice(1, -1).reverse());
  const xform = { tilt, shiftY, lie: mode === 'lie' };
  const pts = smoothClosed(ctrl).map((p) => transformPt(p, xform));
  const baseCenter = [0, mode === 'meditate' ? -0.78 : mode === 'kneel' ? -0.82 : -1.05];
  const center = transformPt(baseCenter, xform);
  const chakraPoints = CHAKRA_HEIGHTS.map((h) => transformPt([0, h + chakraShift], xform));
  return {
    pts,
    center,
    chakraPoints,
    pose: mode,
    seated: mode === 'meditate' || mode === 'kneel',
    horizontal: mode === 'lie',
  };
}

/**
 * Silueta humanoide cerrada. `pose` admite arms/armL/armR (0 colgando → 1 arriba),
 * legs (0 juntas → 1 abiertas), breath (respiración) y pose (ver `POSES`).
 */
export function humanoidContour(kind, pose = {}) {
  return humanoidGeometry(kind, pose).pts;
}

/** Altura (en unidades del cuerpo) de cada chakra sobre la línea media. */
export const CHAKRA_HEIGHTS = [-0.76, -0.92, -1.1, -1.31, -1.62, -1.86, -2.07];

// ─── CONTORNOS SVG (M/L/H/V/Q/C/Z normalizados a [-1, 1]) ──────────────────

const SVG_CACHE = new Map();

/** Convierte un atributo SVG `d` en polilíneas centradas en [0, 0] y escaladas a radio 1. */
export function parseSvgPath(d) {
  if (typeof d !== 'string' || !d.trim()) return [];
  if (SVG_CACHE.has(d)) return SVG_CACHE.get(d);
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
  const raw = [];
  let cur = null;
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cmd = '';
  let i = 0;
  const num = () => Number(tokens[i++]);
  const isNum = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);
  const pushPt = (px, py) => {
    if (!cur) {
      cur = { pts: [[px, py]], closed: false };
      raw.push(cur);
    } else {
      cur.pts.push([px, py]);
    }
  };
  while (i < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[i])) cmd = tokens[i++];
    if (!cmd) break;
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === 'Z') {
      if (cur) cur.closed = true;
      x = sx;
      y = sy;
      cur = null;
      cmd = '';
      continue;
    }
    if (!isNum()) break;
    while (isNum()) {
      if (C === 'M') {
        const nx = num() + (rel ? x : 0);
        const ny = num() + (rel ? y : 0);
        x = sx = nx;
        y = sy = ny;
        cur = { pts: [[x, y]], closed: false };
        raw.push(cur);
        cmd = rel ? 'l' : 'L';
      } else if (C === 'L') {
        x = num() + (rel ? x : 0);
        y = num() + (rel ? y : 0);
        pushPt(x, y);
      } else if (C === 'H') {
        x = num() + (rel ? x : 0);
        pushPt(x, y);
      } else if (C === 'V') {
        y = num() + (rel ? y : 0);
        pushPt(x, y);
      } else if (C === 'Q') {
        const x1 = num() + (rel ? x : 0);
        const y1 = num() + (rel ? y : 0);
        const x2 = num() + (rel ? x : 0);
        const y2 = num() + (rel ? y : 0);
        const [x0, y0] = [x, y];
        for (let s = 1; s <= 10; s++) {
          const t = s / 10;
          const m = 1 - t;
          pushPt(m * m * x0 + 2 * m * t * x1 + t * t * x2, m * m * y0 + 2 * m * t * y1 + t * t * y2);
        }
        x = x2;
        y = y2;
      } else if (C === 'C') {
        const x1 = num() + (rel ? x : 0);
        const y1 = num() + (rel ? y : 0);
        const x2 = num() + (rel ? x : 0);
        const y2 = num() + (rel ? y : 0);
        const x3 = num() + (rel ? x : 0);
        const y3 = num() + (rel ? y : 0);
        const [x0, y0] = [x, y];
        for (let s = 1; s <= 12; s++) {
          const t = s / 12;
          const m = 1 - t;
          pushPt(
            m ** 3 * x0 + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t ** 3 * x3,
            m ** 3 * y0 + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t ** 3 * y3
          );
        }
        x = x3;
        y = y3;
      } else {
        i++;
      }
    }
  }
  const valid = raw.filter((p) => p.pts.length >= 2);
  if (!valid.length) return [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of valid) {
    for (const [px, py] of p.pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
  }
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const half = Math.max(maxX - minX, maxY - minY) / 2 || 1;
  const out = valid.map((p) => ({
    pts: resample(p.pts.map(([px, py]) => [(px - cx) / half, (py - cy) / half]), p.closed, 0.05),
    closed: p.closed,
  }));
  if (SVG_CACHE.size > 64) SVG_CACHE.clear();
  SVG_CACHE.set(d, out);
  return out;
}

/** Geometría de una forma en espacio unitario (radio 1, o medio alto 1 para humanoides). */
export function buildShape(name, { time = 0, spin = 1, arms, armL, armR, legs, breath, pose, svgPath, facing, moving, phase } = {}) {
  if (svgPath) {
    const polys = parseSvgPath(svgPath);
    if (polys.length) return { id: 'svg', human: false, seated: false, polys, dots: [], center: [0, 0] };
  }
  const id = normalizeShape(name);
  if (id === 'man' || id === 'woman') {
    const h = humanoidGeometry(id, { arms, armL, armR, legs, breath, pose, time, facing, moving, phase });
    return {
      id,
      human: true,
      seated: h.seated,
      horizontal: h.horizontal,
      pose: h.pose,
      polys: [{ pts: h.pts, closed: true }],
      dots: [],
      center: h.center,
      chakraPoints: h.chakraPoints,
    };
  }
  if (SOLIDS.includes(id)) return { id, human: false, seated: false, solid: true, center: [0, 0], ...shape3D(id, time, spin) };
  return { id, human: false, seated: false, polys: shape2D(id, time), dots: [], center: [0, 0] };
}

/** Remuestrea un contorno cerrado a N puntos equiespaciados, alineado arriba y en sentido horario. */
function sampleClosedUniform(pts, count = 160) {
  let ordered = pts.slice();
  if (signedArea(ordered) < 0) ordered.reverse();
  let topIdx = 0;
  for (let i = 1; i < ordered.length; i++) {
    if (ordered[i][1] < ordered[topIdx][1] - 1e-6 || (Math.abs(ordered[i][1] - ordered[topIdx][1]) <= 1e-6 && Math.abs(ordered[i][0]) < Math.abs(ordered[topIdx][0]))) {
      topIdx = i;
    }
  }
  ordered = ordered.slice(topIdx).concat(ordered.slice(0, topIdx));
  const n = ordered.length;
  const dist = [0];
  for (let i = 1; i <= n; i++) {
    const a = ordered[i - 1];
    const b = ordered[i % n];
    dist.push(dist[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = dist[n] || 1;
  const out = new Array(count);
  let seg = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (seg < n - 1 && dist[seg + 1] < target) seg++;
    const span = dist[seg + 1] - dist[seg] || 1;
    const f = (target - dist[seg]) / span;
    const a = ordered[seg];
    const b = ordered[(seg + 1) % n];
    out[k] = [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  }
  return out;
}

/** Interpola suavemente el contorno principal de dos formas (`t` en 0..1). */
export function morphShapes(geoA, geoB, t) {
  const k = clamp(t, 0, 1);
  if (k <= 0.001) return geoA;
  if (k >= 0.999) return geoB;
  const pA = geoA.polys[0];
  const pB = geoB.polys[0];
  if (!pA || !pB) return k < 0.5 ? geoA : geoB;
  // Al pasar entre una forma centrada y un humanoide, alinea el centro para desplegar desde el pecho.
  const offA = !geoA.human && geoB.human ? geoB.center : [0, 0];
  const offB = geoA.human && !geoB.human ? geoA.center : [0, 0];
  const a = sampleClosedUniform(pA.pts.map(([x, y]) => [x + offA[0], y + offA[1]]), 160);
  const b = sampleClosedUniform(pB.pts.map(([x, y]) => [x + offB[0], y + offB[1]]), 160);
  const pts = a.map((pa, i) => [lerp(pa[0], b[i][0], k), lerp(pa[1], b[i][1], k)]);
  return {
    id: k < 0.5 ? geoA.id : geoB.id,
    human: geoA.human || geoB.human,
    seated: k < 0.5 ? geoA.seated : geoB.seated,
    chakraPoints: geoB.chakraPoints || geoA.chakraPoints,
    solid: false,
    polys: [{ pts, closed: true }],
    dots: [],
    center: [
      lerp(geoA.center[0] + offA[0], geoB.center[0] + offB[0], k),
      lerp(geoA.center[1] + offA[1], geoB.center[1] + offB[1], k),
    ],
  };
}

// ─── DESPLAZAMIENTO DEL PULSO ──────────────────────────────────────────────

function signedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

/**
 * Aplica la ondulación del Pulso Austral a lo largo del contorno, desplazando
 * cada punto según su normal: 3 lóbulos lentos + rizado fino + espectro + graves.
 * Equivale a `radius + 0.025 sin(3a + t) + 0.012 cos(17a - t)` del shader original,
 * pero parametrizado por longitud de arco para que funcione en cualquier forma.
 */
function displace(poly, size, time, wave, levels, phase) {
  const src = poly.pts.map(([x, y]) => [x * size, y * size]);
  const n = src.length;
  if (n < 2) return src;
  const closed = poly.closed;
  const len = [0];
  for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const perimeter = len[n - 1] + (closed ? Math.hypot(src[0][0] - src[n - 1][0], src[0][1] - src[n - 1][1]) : 0) || 1;
  const ripples = Math.max(3, Math.round(perimeter / (0.34 * Math.max(size, 1))));
  const orient = closed && signedArea(src) < 0 ? -1 : 1;
  const energy = levels.energy || 0;
  const bass = levels.bass || 0;
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const prev = src[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const next = src[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl;
    ty /= tl;
    const nx = ty * orient;
    const ny = -tx * orient;
    const u = len[i] / perimeter;
    const signal = bandAt(levels, Math.abs(Math.sin(Math.PI * u)));
    // Las polilíneas abiertas (aristas, espiral) quedan fijas en sus extremos para no romper los vértices.
    const taper = closed ? 1 : Math.sin(Math.PI * u);
    const d =
      taper *
      size *
      wave *
      (0.05 * Math.sin(3 * TAU * u + time + phase) +
        (0.024 + 0.03 * energy) * Math.cos(ripples * TAU * u - time * 1.6) +
        0.15 * signal * signal +
        0.05 * bass);
    out[i] = [src[i][0] + nx * d, src[i][1] + ny * d];
  }
  return out;
}

// ─── DIBUJO ────────────────────────────────────────────────────────────────

function ringGradient(c, cx, cy, rot, cols, alpha, lift, reach) {
  const [A, B, C] = cols.map((col) => lighten(col, lift));
  if (typeof c.createConicGradient === 'function') {
    const g = c.createConicGradient(rot, cx, cy);
    g.addColorStop(0, css(A, alpha));
    g.addColorStop(0.25, css(B, alpha));
    g.addColorStop(0.5, css(C, alpha));
    g.addColorStop(0.75, css(B, alpha));
    g.addColorStop(1, css(A, alpha));
    return g;
  }
  const g = c.createLinearGradient(cx - reach, cy - reach, cx + reach, cy + reach);
  g.addColorStop(0, css(A, alpha));
  g.addColorStop(0.5, css(B, alpha));
  g.addColorStop(1, css(C, alpha));
  return g;
}

const GLOW_PASSES = [
  { width: 20, alpha: 0.06, lift: 0 },
  { width: 10, alpha: 0.14, lift: 0 },
  { width: 5, alpha: 0.4, lift: 0.08 },
  { width: 2, alpha: 0.95, lift: 0.42 },
];

/**
 * Dibuja una entidad `pulse` del guion. Coordenadas locales: origen en el centro
 * de la forma, o en los pies para humanoides (igual que `person`).
 */
export function drawPulse(c, ent, time, levels) {
  const lv = levels || syntheticLevels(time);
  const shapeName = ent.shape ?? (ent.type === 'person' ? (ent.gender === 'female' ? 'woman' : 'man') : 'circle');
  const id = normalizeShape(shapeName);
  const human = id === 'man' || id === 'woman';
  const size = ent.size ?? (human ? 110 : 72);
  const glow = ent.glow ?? 1;
  const breath = 0.012 * Math.sin(time * 1.75);
  const lift = 0.05 * (lv.bass || 0);

  const hasMoveTrack = Boolean(ent.tracks?.x || ent.tracks?.y);
  const shapeOpts = {
    time,
    spin: ent.spin ?? 1,
    arms: ent.arms !== undefined ? ent.arms + lift : undefined,
    armL: ent.armL !== undefined ? ent.armL + lift : undefined,
    armR: ent.armR !== undefined ? ent.armR + lift : undefined,
    legs: ent.legs,
    pose: ent.pose,
    breath,
    svgPath: ent.svgPath,
    facing: ent.facing,
    moving: hasMoveTrack ? (ent.speed ?? 0) > 1.2 : true,
    phase: (ent.order ?? 0) * 1.1,
  };
  let geo = buildShape(id, shapeOpts);
  const morph = ent.morph ?? 0;
  if (ent.morphTo && morph > 0) {
    const targetGeo = buildShape(ent.morphTo, { ...shapeOpts, svgPath: undefined });
    geo = morphShapes(geo, targetGeo, morph);
  }
  const isHuman = geo.human;
  const chakraPoints = geo.chakraPoints || CHAKRA_HEIGHTS.map((h) => [0, h]);

  let chakra = ent.chakra === 'austral' ? null : resolveChakra(ent.chakra ?? ent.element);
  if (chakra === null && ent.chakra === undefined && ent.element === undefined) chakra = defaultChakraForShape(id);
  const cols = pulsePalette(chakra);
  const dense = geo.polys.length > 6;
  const detailed = geo.polys.length > 1;
  const wave =
    ent.wave ??
    (isHuman ? 0.34 : geo.solid ? 0.3 : dense ? 0.2 : detailed ? 0.26 : id === 'circle' && !ent.svgPath ? 1 : 0.56);
  const phase = (ent.order ?? 0) * 1.3;

  const lines = geo.polys.map((p) => ({ pts: displace(p, size, time, wave, lv, phase), closed: p.closed }));
  const shape = new Path2D();
  for (const { pts, closed } of lines) {
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
    if (closed) shape.closePath();
  }

  const cx = geo.center[0] * size;
  const cy = geo.center[1] * size;
  const rot = (ent.rotation ?? 0) * (Math.PI / 180);
  const hueSpin = time * 0.35 + rot;
  const energy = lv.energy || 0;

  c.save();
  if (rot && !isHuman) c.rotate(rot);
  c.globalCompositeOperation = 'lighter';
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Relleno interior tenue (equivale al 0.22·exp(-6r) del shader).
  if (!geo.solid && lines.every((l) => l.closed) && lines.length <= 2) {
    const reach = size * (isHuman ? 1.25 : 1.15);
    const fill = c.createRadialGradient(cx, cy, 0, cx, cy, reach);
    fill.addColorStop(0, css(cols[1], (0.13 + 0.1 * energy) * glow));
    fill.addColorStop(0.6, css(cols[0], 0.05 * glow));
    fill.addColorStop(1, css(cols[2], 0));
    c.fillStyle = fill;
    c.fill(shape, 'nonzero');
  }

  // Anillo de 3 colores en pasadas de brillo aditivo.
  const widthScale = isHuman ? 0.85 : dense ? 0.58 : 1;
  const alphaScale = dense ? 0.65 : 1;
  for (const pass of GLOW_PASSES) {
    c.strokeStyle = ringGradient(
      c, cx, cy, hueSpin, cols, pass.alpha * alphaScale * glow * (0.85 + 0.3 * energy), pass.lift, size
    );
    c.lineWidth = pass.width * widthScale;
    c.stroke(shape);
  }

  // Vértices luminosos de los sólidos.
  if (geo.dots?.length) {
    c.fillStyle = css(lighten(cols[1], 0.5), 0.9 * glow);
    for (const [x, y] of geo.dots) {
      c.beginPath();
      c.arc(x * size, y * size, 2.6 + 2 * (lv.bass || 0), 0, TAU);
      c.fill();
    }
  }

  // Chakras sobre la línea media del cuerpo (adaptados a cualquier pose, incluso horizontal o volando).
  if (isHuman && ent.chakras !== false && ent.chakras !== 'none') {
    const showAll = ent.chakras === 'all';
    chakraPoints.forEach(([px, py], i) => {
      const weight = chakra === null ? 0 : Math.max(0, 1 - Math.abs(chakra - i));
      if (!showAll && weight <= 0.01) return;
      const col = chakraColor(i);
      const x = px * size;
      const y = py * size;
      const r = size * (0.035 + 0.04 * weight * (1 + 0.6 * energy));
      const halo = c.createRadialGradient(x, y, 0, x, y, r * 3.2);
      halo.addColorStop(0, css(lighten(col, 0.5), (showAll ? 0.35 : 0) + 0.65 * weight));
      halo.addColorStop(0.35, css(col, (showAll ? 0.18 : 0) + 0.4 * weight));
      halo.addColorStop(1, css(col, 0));
      c.fillStyle = halo;
      c.beginPath();
      c.arc(x, y, r * 3.2, 0, TAU);
      c.fill();
    });
  }
  c.restore();

  if (ent.text) {
    c.save();
    c.font = '600 15px system-ui, Arial, sans-serif';
    c.textAlign = 'center';
    c.fillStyle = css(lighten(cols[1], 0.35), 0.92);
    c.fillText(ent.text, 0, isHuman ? 26 : size * 1.25 + 18);
    c.restore();
  }
}

/** Fondo oscuro con dos nebulosas suaves, como en el fondo de pantalla. */
export function drawCosmos(c, time, levels, w = 1280, h = 578) {
  const lv = levels || syntheticLevels(time);
  c.fillStyle = '#05070f';
  c.fillRect(0, 0, w, h);
  const blob = (x, y, r, rgb, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, css(rgb, a));
    g.addColorStop(1, css(rgb, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  };
  blob(w * 0.36 + 30 * Math.sin(time * 0.11), h * 0.38, w * 0.46, [58, 22, 112], 0.6 + 0.15 * (lv.bass || 0));
  blob(w * 0.66 + 30 * Math.cos(time * 0.09), h * 0.66, w * 0.42, [8, 88, 76], 0.5 + 0.12 * (lv.energy || 0));
  blob(w * 0.5, h * 0.5, w * 0.2, [70, 60, 140], 0.12);
}
