const V1_TRACKS = ['glow', 'rise', 'turn', 'sky', 'light'];
const V2_BASE_PROPS = ['x', 'y', 'opacity', 'scale'];
// Pistas extra usadas por las entidades `pulse` (Pulso Austral) y figuras humanoides.
const V2_EXTRA_PROPS = ['rotation', 'size', 'arms', 'armL', 'armR', 'legs', 'chakra', 'wave', 'glow', 'morph'];
const V2_ANIMATABLE_PROPS = [...V2_BASE_PROPS, ...V2_EXTRA_PROPS];
const TRACK_BOUNDS = {
  opacity: { min: 0, max: 1 },
  scale: { min: 0, max: 10 },
  size: { min: 0, max: 2000 },
  arms: { min: 0, max: 1 },
  armL: { min: 0, max: 1 },
  armR: { min: 0, max: 1 },
  legs: { min: 0, max: 1 },
  chakra: { min: 1, max: 7 },
  wave: { min: 0, max: 4 },
  glow: { min: 0, max: 3 },
  morph: { min: 0, max: 1 },
};

export const KNOWN_ENTITY_TYPES = [
  'sun',
  'cloud',
  'mountain',
  'path',
  'house',
  'tree',
  'person',
  'arrow',
  'label',
  'symbol',
  'pulse',
];

function isFiniteNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function validateCues(s) {
  if (
    typeof s?.title !== 'string' ||
    !s.title.trim() ||
    !isFiniteNum(s.duration) ||
    s.duration <= 0 ||
    !Array.isArray(s.cues) ||
    s.cues.length === 0 ||
    s.cues[0]?.at !== 0 ||
    s.cues.some(
      ({ at, label, text, spoken }, i) =>
        !isFiniteNum(at) ||
        at >= s.duration ||
        (i && at <= s.cues[i - 1].at) ||
        typeof label !== 'string' ||
        typeof text !== 'string' ||
        (spoken !== undefined && typeof spoken !== 'string')
    )
  ) {
    throw Error('Revisá la duración y el orden de los fragmentos del guion.');
  }
}

function validateTrackPoints(points, duration, name, { requireZeroStart = false, min = -Infinity, max = Infinity } = {}) {
  if (!Array.isArray(points) || points.length === 0) {
    throw Error('Pista inválida: ' + name);
  }
  if (requireZeroStart && points[0]?.[0] !== 0) {
    throw Error('Pista inválida: ' + name);
  }
  for (let i = 0; i < points.length; i++) {
    const pair = points[i];
    if (!Array.isArray(pair) || pair.length !== 2) {
      throw Error('Pista inválida: ' + name);
    }
    const [t, v] = pair;
    if (
      !isFiniteNum(t) ||
      !isFiniteNum(v) ||
      t < 0 ||
      t > duration ||
      v < min ||
      v > max ||
      (i > 0 && t <= points[i - 1][0])
    ) {
      throw Error('Pista inválida: ' + name);
    }
  }
}

function validateV1(s) {
  validateCues(s);
  for (const key of V1_TRACKS) {
    validateTrackPoints(s.tracks?.[key], s.duration, key, {
      requireZeroStart: true,
      min: 0,
      max: 1,
    });
  }
  return s;
}

function validateV2(s) {
  validateCues(s);
  if (!Array.isArray(s.entities) || s.entities.length === 0) {
    throw Error('El guion v2 necesita al menos una entidad en "entities".');
  }

  const seenIds = new Set();
  for (const ent of s.entities) {
    if (!ent || typeof ent !== 'object') {
      throw Error('Entidad inválida en el guion.');
    }
    if (typeof ent.id !== 'string' || !ent.id.trim()) {
      throw Error('Cada entidad debe tener un "id" de texto no vacío.');
    }
    if (seenIds.has(ent.id)) {
      throw Error('Identificador de entidad repetido: ' + ent.id);
    }
    seenIds.add(ent.id);

    if (typeof ent.type !== 'string' || !ent.type.trim()) {
      throw Error('Entidad sin tipo válido: ' + ent.id);
    }

    for (const numField of [
      'x', 'y', 'toX', 'toY', 'scale', 'opacity', 'z', 'width', 'height',
      'size', 'rotation', 'arms', 'armL', 'armR', 'legs', 'wave', 'glow', 'spin', 'morph',
    ]) {
      if (ent[numField] !== undefined && !isFiniteNum(ent[numField])) {
        throw Error(`Propiedad numérica inválida "${numField}" en entidad "${ent.id}".`);
      }
    }
    if (ent.opacity !== undefined && (ent.opacity < 0 || ent.opacity > 1)) {
      throw Error(`Opacidad fuera de rango en entidad "${ent.id}".`);
    }
    if (ent.scale !== undefined && ent.scale < 0) {
      throw Error(`Escala negativa en entidad "${ent.id}".`);
    }
    if (typeof ent.chakra === 'number' && !(ent.chakra >= 1 && ent.chakra <= 7)) {
      throw Error(`Chakra fuera de rango (1..7) en entidad "${ent.id}".`);
    }

    if (ent.tracks !== undefined) {
      if (!ent.tracks || typeof ent.tracks !== 'object') {
        throw Error(`Pistas inválidas en entidad "${ent.id}".`);
      }
      for (const [prop, pts] of Object.entries(ent.tracks)) {
        if (!V2_ANIMATABLE_PROPS.includes(prop)) {
          throw Error(`Propiedad animable no permitida "${prop}" en entidad "${ent.id}".`);
        }
        validateTrackPoints(pts, s.duration, `${ent.id}.${prop}`, TRACK_BOUNDS[prop] || {});
      }
    }
  }

  if (s.backdropTracks !== undefined) {
    if (!s.backdropTracks || typeof s.backdropTracks !== 'object') {
      throw Error('Pistas de fondo inválidas.');
    }
    for (const [key, pts] of Object.entries(s.backdropTracks)) {
      if (!['warmth', 'dusk'].includes(key)) {
        throw Error('Pista de fondo no permitida: ' + key);
      }
      validateTrackPoints(pts, s.duration, `backdrop.${key}`, { min: 0, max: 1 });
    }
  }

  return s;
}

export function validate(s) {
  if (!s || typeof s !== 'object') {
    throw Error('El guion JSON debe ser un objeto.');
  }
  if (s.version === 1) return validateV1(s);
  if (s.version === 2) return validateV2(s);
  throw Error('Versión de guion no soportada (se espera version 1 o 2).');
}

const ROMAN_ORDINALS = [
  ['VI', 'sexto'],
  ['V', 'quinto'],
  ['IV', 'cuarto'],
  ['III', 'tercero'],
  ['II', 'segundo'],
  ['I', 'primero'],
];

/**
 * Normaliza un fragmento para síntesis de voz en español sin alterar los subtítulos:
 * evita que «Libro I» se pronuncie «Libro y», reemplaza rayas por pausas suaves
 * y ajusta nombres extranjeros o siglas para una locución natural con acentos claros.
 */
export function prepareSpokenText(cue) {
  const raw = typeof cue === 'string' ? cue : cue?.spoken || cue?.text || '';
  let text = String(raw);
  for (const [roman, ord] of ROMAN_ORDINALS) {
    text = text.replace(new RegExp(`\\b(Libro|Volumen|Tomo|Capítulo|Capitulo)\\s+${roman}\\b`, 'g'), `$1 ${ord}`);
  }
  return text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/([A-Za-zÁÉÍÓÚáéíóúÑñ])-([A-Za-zÁÉÍÓÚáéíóúÑñ])/g, '$1 $2')
    .replace(/\bTERA\b/g, 'Tera')
    .replace(/\bThoth\b/g, 'Tot')
    .replace(/\bSchramm\b/g, 'Shram')
    .replace(/\bCanonico\b/g, 'Canónico')
    .replace(/\bJung\b/g, 'Yung')
    .replace(/\bjunguiana\b/gi, 'yunguiana')
    .replace(/\bKryon\b/g, 'Krión')
    .replace(/\bCyrius\b/g, 'Sirius')
    .replace(/\bEin Sof\b/gi, 'Éin Sóf')
    .replace(/\blattice\b/gi, 'látis')
    .replace(/\bZylberbaum\b/g, 'Silberbáum')
    .replace(/\bFaraday\b/g, 'Fáraday')
    .replace(/\bSunyata\b/g, 'Shuniáta')
    .replace(/\bPhysics Essays\b/g, 'Físics Éseis')
    .replace(/\bLeah Bella Attie\b/g, 'Lea Bela Atíe')
    .replace(/\bAttie\b/g, 'Atíe')
    .replace(/\bDelaflor\b/g, 'De la Flor')
    .replace(/\bEEG\b/g, 'electroencefalograma')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function sample(keys, t) {
  if (!keys || keys.length === 0) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [b, y] = keys[i];
    const [a, x] = keys[i - 1];
    if (t <= b) {
      const k = Math.max(0, (t - a) / (b - a));
      return x + (y - x) * k * k * (3 - 2 * k);
    }
  }
  return keys.at(-1)[1];
}

export function frame(s, t) {
  const time = Math.max(0, Math.min(t, s.duration));
  const index = s.cues.findLastIndex((c) => c.at <= time);

  if (s.version === 1) {
    const pose = Object.fromEntries(V1_TRACKS.map((k) => [k, sample(s.tracks[k], time)]));
    return { time, index, ...pose };
  }

  const entities = s.entities
    .map((ent, order) => {
      const tracks = ent.tracks || {};
      const x = tracks.x ? sample(tracks.x, time) : (ent.x ?? 640);
      const y = tracks.y ? sample(tracks.y, time) : (ent.y ?? 360);
      const opacity = tracks.opacity ? sample(tracks.opacity, time) : (ent.opacity ?? 1);
      const scale = tracks.scale ? sample(tracks.scale, time) : (ent.scale ?? 1);

      // Compute velocity hint (dx) deterministically from a small lookbehind so walking figures animate only while moving
      const prevX = tracks.x ? sample(tracks.x, Math.max(0, time - 0.12)) : x;
      const prevY = tracks.y ? sample(tracks.y, Math.max(0, time - 0.12)) : y;
      const speed = Math.hypot(x - prevX, y - prevY) / 0.12;

      const extra = {};
      for (const prop of V2_EXTRA_PROPS) {
        if (tracks[prop]) extra[prop] = sample(tracks[prop], time);
      }

      return {
        ...ent,
        ...extra,
        order,
        z: ent.z ?? 0,
        x,
        y,
        opacity,
        scale,
        speed,
        facing: x - prevX < -0.2 ? -1 : 1,
      };
    })
    .sort((a, b) => a.z - b.z || a.order - b.order);

  const warmth = s.backdropTracks?.warmth ? sample(s.backdropTracks.warmth, time) : 0;
  const dusk = s.backdropTracks?.dusk ? sample(s.backdropTracks.dusk, time) : 0;

  return {
    time,
    index,
    entities,
    backdrop: {
      warmth,
      dusk,
    },
  };
}
