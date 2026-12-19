import type { SilhouetteGender, SilhouettePoseState } from '../avatar/AvatarController';
import { EMPTY_AUDIO_FRAME, type AudioAnalysisFrame } from '../types/audio';

const TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

type RGB = [number, number, number];
type Pt = [number, number];

const LIGHT_PATTERNS = [
  'X.....',
  '.X....',
  '..X...',
  '...X..',
  '....X.',
  '.....X',
  'X..X..',
  '.X..X.',
  '..X..X',
  'X.X.X.',
  '.X.X.X',
  'XXXXXX',
] as const;

const RING_COLORS: RGB[] = [
  [56, 189, 248],
  [22, 248, 214],
  [167, 139, 250],
  [56, 189, 248],
  [22, 248, 214],
  [98, 52, 255],
];

const CHAKRA_COLORS: RGB[] = [
  [255, 43, 58],   // Raíz · rojo
  [255, 138, 28],  // Sacro · naranja
  [255, 213, 42],  // Plexo · amarillo
  [43, 234, 106],  // Corazón · verde
  [34, 184, 255],  // Garganta · azul
  [91, 72, 255],   // Tercer ojo · índigo
  [195, 75, 255],  // Corona · violeta
];

const AUSTRAL: [RGB, RGB, RGB] = [
  [98, 52, 255],
  [168, 186, 255],
  [22, 248, 214],
];

const CHAKRA_HEIGHTS = [-0.76, -0.92, -1.1, -1.31, -1.62, -1.86, -2.07];

const GLOW_PASSES = [
  { width: 20, alpha: 0.06, lift: 0 },
  { width: 10, alpha: 0.14, lift: 0 },
  { width: 5, alpha: 0.4, lift: 0.08 },
  { width: 2, alpha: 0.95, lift: 0.42 },
];

interface BodySpec {
  headR: number;
  headRy: number;
  headY: number;
  neck: number;
  neckY: number;
  shoulder: number;
  shoulderY: number;
  armX: number;
  armY: number;
  armLen: number;
  armW: [number, number, number];
  hand: number;
  pitX: number;
  pitY: number;
  torso: Pt[];
  legX: number;
  legY: number;
  legLen: number;
  legW: [number, number, number, number];
  foot: number;
  crotchY: number;
}

const BODY: Record<SilhouetteGender, BodySpec> = {
  man: {
    headR: 0.15, headRy: 1.0, headY: -1.83, neck: 0.064, neckY: -1.665,
    shoulder: 0.3, shoulderY: -1.585, armX: 0.275, armY: -1.53, armLen: 0.68,
    armW: [0.08, 0.064, 0.046], hand: 0.058, pitX: 0.21, pitY: -1.4,
    torso: [[0.228, -1.3], [0.2, -1.13], [0.182, -1.0], [0.198, -0.86]],
    legX: 0.108, legY: -0.8, legLen: 0.8, legW: [0.102, 0.072, 0.066, 0.046], foot: 0.052, crotchY: -0.72,
  },
  woman: {
    headR: 0.138, headRy: 1.1, headY: -1.84, neck: 0.05, neckY: -1.672,
    shoulder: 0.24, shoulderY: -1.6, armX: 0.225, armY: -1.55, armLen: 0.64,
    armW: [0.064, 0.052, 0.037], hand: 0.05, pitX: 0.172, pitY: -1.42,
    torso: [[0.186, -1.34], [0.208, -1.25], [0.168, -1.13], [0.128, -1.0], [0.19, -0.9], [0.245, -0.78]],
    legX: 0.122, legY: -0.78, legLen: 0.78, legW: [0.12, 0.07, 0.066, 0.04], foot: 0.046, crotchY: -0.7,
  },
};

const ARM_T = [0, 0.5, 1];
const LEG_T = [0, 0.48, 0.7, 1];

function profile(ws: number[], ts: number[], t: number): number {
  for (let i = 1; i < ts.length; i++) {
    if (t <= ts[i]) return lerp(ws[i - 1], ws[i], (t - ts[i - 1]) / (ts[i] - ts[i - 1]));
  }
  return ws[ws.length - 1];
}

function css(rgb: RGB, a = 1): string {
  return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(a, 0, 1).toFixed(3)})`;
}

function lighten(rgb: RGB, k: number): RGB {
  return [lerp(rgb[0], 255, k), lerp(rgb[1], 255, k), lerp(rgb[2], 255, k)];
}

function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

function hslToRgb([h, s, l]: [number, number, number]): RGB {
  h = (((h % 360) + 360) % 360) / 360;
  const f = (t: number): number => {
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

function chakraColor(index: number): RGB {
  const i = clamp(index, 0, 6);
  const a = Math.floor(i);
  const b = Math.min(6, a + 1);
  const k = i - a;
  return [
    lerp(CHAKRA_COLORS[a][0], CHAKRA_COLORS[b][0], k),
    lerp(CHAKRA_COLORS[a][1], CHAKRA_COLORS[b][1], k),
    lerp(CHAKRA_COLORS[a][2], CHAKRA_COLORS[b][2], k),
  ];
}

function pulsePalette(chakraIndex: number | null): [RGB, RGB, RGB] {
  if (chakraIndex === null) return AUSTRAL;
  const [h, s, l] = rgbToHsl(chakraColor(chakraIndex));
  return [
    hslToRgb([h - 26, Math.min(1, s * 1.05), clamp(l, 0.45, 0.6)]),
    hslToRgb([h, s * 0.55, Math.min(0.86, l + 0.27)]),
    hslToRgb([h + 26, Math.min(1, s * 1.05), clamp(l, 0.45, 0.6)]),
  ];
}

function bodyHalf(B: BodySpec, arm: number, leg: number, breath: number): Pt[] {
  const pts: Pt[] = [];
  const endAng = Math.acos(clamp(B.neck / B.headR, 0, 1));
  for (let k = 0; k <= 8; k++) {
    const a = -Math.PI / 2 + ((endAng + Math.PI / 2) * k) / 8;
    pts.push([B.headR * Math.cos(a), B.headY + B.headR * B.headRy * Math.sin(a)]);
  }
  pts.push([B.neck, B.neckY]);
  pts.push([B.shoulder * 0.64, B.shoulderY + 0.02 - breath]);

  // Brazo siempre alejado hacia los costados: th mínimo 0.36 rad (~21° afuera), nunca cruza el torso.
  const th = lerp(0.36, 2.45, clamp(arm, 0, 1));
  const P: Pt = [B.armX, B.armY - breath];
  let d: Pt = [Math.sin(th), Math.cos(th)];
  let n: Pt = [d[1], -d[0]];
  const at = (O: Pt, t: number, L: number, w: number, side: number): Pt => [
    O[0] + d[0] * t * L + n[0] * w * side,
    O[1] + d[1] * t * L + n[1] * w * side,
  ];
  for (const t of [0, 0.33, 0.66, 1]) pts.push(at(P, t, B.armLen, profile(B.armW, ARM_T, t), 1));
  const hand: Pt = [P[0] + d[0] * B.armLen, P[1] + d[1] * B.armLen];
  pts.push([hand[0] + d[0] * B.hand * 0.9 + n[0] * B.hand * 0.75, hand[1] + d[1] * B.hand * 0.9 + n[1] * B.hand * 0.75]);
  pts.push([hand[0] + d[0] * B.hand * 1.55, hand[1] + d[1] * B.hand * 1.55]);
  pts.push([hand[0] + d[0] * B.hand * 0.9 - n[0] * B.hand * 0.75, hand[1] + d[1] * B.hand * 0.9 - n[1] * B.hand * 0.75]);
  for (const t of [1, 0.66, 0.33, 0.14]) pts.push(at(P, t, B.armLen, profile(B.armW, ARM_T, t), -1));
  pts.push([B.pitX, B.pitY]);
  for (const [x, y] of B.torso) pts.push([x + (y < -1.15 ? breath * 0.6 : 0), y]);

  // Pierna
  const ph = lerp(0.06, 0.44, clamp(leg, 0, 1));
  const Q: Pt = [B.legX, B.legY];
  d = [Math.sin(ph), Math.cos(ph)];
  n = [d[1], -d[0]];
  for (const t of [0.12, 0.45, 0.7, 1]) pts.push(at(Q, t, B.legLen, profile(B.legW, LEG_T, t), 1));
  const foot: Pt = [Q[0] + d[0] * B.legLen, Q[1] + d[1] * B.legLen];
  pts.push([foot[0] + d[0] * B.foot * 0.8 + n[0] * B.foot * 1.1, foot[1] + d[1] * B.foot * 0.8 + n[1] * B.foot * 1.1]);
  pts.push([foot[0] + d[0] * B.foot * 1.35, foot[1] + d[1] * B.foot * 1.35]);
  pts.push([foot[0] + d[0] * B.foot * 0.8 - n[0] * B.foot * 0.6, foot[1] + d[1] * B.foot * 0.8 - n[1] * B.foot * 0.6]);
  for (const t of [1, 0.7, 0.45, 0.14]) pts.push(at(Q, t, B.legLen, profile(B.legW, LEG_T, t), -1));
  pts.push([0, B.crotchY]);
  return pts;
}

function smoothClosed(ctrl: Pt[], step = 0.03): Pt[] {
  const out: Pt[] = [];
  const n = ctrl.length;
  const knot = (a: Pt, b: Pt): number => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4;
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
      const mix = (a: Pt, b: Pt, ta: number, tb: number): Pt => [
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

function signedArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

function bandAt(bands: number[], fallback: number, x: number): number {
  if (!bands.length) return fallback;
  const f = clamp(x, 0.025, 0.975) * (bands.length - 1);
  const i = Math.floor(f);
  return lerp(bands[i], bands[Math.min(bands.length - 1, i + 1)], f - i);
}

/**
 * Escenario Canvas 2D del bailarín de siluetas Pulso Austral (sin rostro, ojos ni boca).
 * Sustituye el maniquí 3D de cápsulas por una silueta luminosa de 3 colores reactiva al espectro real.
 */
export class AvatarScene {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;

  private width = 640;
  private height = 480;
  private dpr = 1;

  private readonly nodeIntensities: number[] = [0.12, 0.12, 0.12, 0.12, 0.12, 0.12];
  private lightPatternTimer = 0;
  private lightPatternIndex = 0;
  private latestAudio: AudioAnalysisFrame = EMPTY_AUDIO_FRAME;

  constructor(container: HTMLElement) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.setAttribute('aria-label', 'Silueta luminosa reactiva Pulso Austral');
    container.appendChild(this.canvas);

    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo inicializar el contexto Canvas 2D.');
    this.ctx = ctx;

    this.handleResize();
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  public updateAmbiance(dt: number, audio: AudioAnalysisFrame, isMusicMode: boolean): void {
    this.latestAudio = audio;
    const canReact = audio.isPlaying && audio.availability === 'realtime' && audio.hasReadableSignal;

    if (canReact && isMusicMode) {
      const speed = 1.6 + audio.bass * 5.2;
      this.lightPatternTimer += dt * speed;
      if (this.lightPatternTimer >= 1) {
        this.lightPatternTimer = 0;
        this.lightPatternIndex = (this.lightPatternIndex + 1) % LIGHT_PATTERNS.length;
      }

      const pattern = LIGHT_PATTERNS[this.lightPatternIndex];
      const energy = Math.max(audio.bass, audio.mid, audio.treble);

      for (let i = 0; i < this.nodeIntensities.length; i++) {
        const active = pattern[i] === 'X';
        const target = active ? 0.45 + energy * 1.25 : 0.12 + audio.envelope * 0.3;
        this.nodeIntensities[i] = lerp(this.nodeIntensities[i], target, Math.min(1, dt * 10));
      }
    } else {
      const calmPulse = canReact ? 0.18 + audio.envelope * 0.55 : 0.1;
      for (let i = 0; i < this.nodeIntensities.length; i++) {
        this.nodeIntensities[i] = lerp(this.nodeIntensities[i], calmPulse, Math.min(1, dt * 5));
      }
    }
  }

  public render(pose: SilhouettePoseState): void {
    const c = this.ctx;
    const w = this.width;
    const h = this.height;
    const audio = this.latestAudio;
    const canReact = audio.isPlaying && audio.availability === 'realtime' && audio.hasReadableSignal;
    const energy = canReact ? audio.envelope : 0.08;
    const bass = canReact ? audio.bass : 0.04;
    const bands = canReact ? audio.bands : [];
    const time = pose.time;

    c.save();
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // 1. Fondo cósmico oscuro con dos nebulosas suaves (estética Pulso Austral)
    c.fillStyle = '#05070f';
    c.fillRect(0, 0, w, h);
    this.drawBlob(w * 0.34 + 24 * Math.sin(time * 0.13), h * 0.36, Math.max(w, h) * 0.48, [58, 22, 112], 0.58 + bass * 0.18);
    this.drawBlob(w * 0.68 + 24 * Math.cos(time * 0.1), h * 0.66, Math.max(w, h) * 0.44, [8, 88, 76], 0.48 + energy * 0.16);

    const cols = pulsePalette(pose.chakra);
    const size = Math.min(h * 0.34, w * 0.28);
    const baseX = w * 0.5 + pose.swayX * size;
    const footY = h * 0.84;

    // 2. Anillo de escenario + 6 nodos luminosos reactivos (homenaje LHDance)
    this.drawStageRing(w * 0.5, footY + size * 0.04, size, cols, bass);

    // 3. Silueta humanoide Pulso Austral (sin ojos, cejas ni boca)
    const spec = BODY[pose.gender];
    const right = bodyHalf(spec, pose.armR, pose.legs, pose.breath);
    const left = bodyHalf(spec, pose.armL, pose.legs, pose.breath).map(([x, y]): Pt => [-x, y]);
    const contour = smoothClosed(right.concat(left.slice(1, -1).reverse()));

    const bobPx = pose.bobY * size;
    c.save();
    c.translate(baseX, footY - bobPx);
    if (pose.lean) c.rotate(pose.lean);

    // Desplazamiento del Pulso Austral a lo largo del contorno
    const src: Pt[] = contour.map(([x, y]) => [x * size, y * size]);
    const n = src.length;
    const len = [0];
    for (let i = 1; i < n; i++) {
      len.push(len[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
    }
    const perimeter = len[n - 1] + Math.hypot(src[0][0] - src[n - 1][0], src[0][1] - src[n - 1][1]) || 1;
    const ripples = Math.max(6, Math.round(perimeter / (0.34 * Math.max(size, 1))));
    const orient = signedArea(src) < 0 ? -1 : 1;

    const path = new Path2D();
    for (let i = 0; i < n; i++) {
      const prev = src[(i - 1 + n) % n];
      const next = src[(i + 1) % n];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      const nx = ty * orient;
      const ny = -tx * orient;
      const u = len[i] / perimeter;
      const signal = bandAt(bands, energy * 0.4, Math.abs(Math.sin(Math.PI * u)));
      const d =
        size *
        pose.wave *
        (0.038 * Math.sin(3 * TAU * u + time * 1.4) +
          (0.018 + 0.028 * energy) * Math.cos(ripples * TAU * u - time * 1.8) +
          0.14 * signal * signal +
          0.045 * bass);
      const px = src[i][0] + nx * d;
      const py = src[i][1] + ny * d;
      if (i === 0) path.moveTo(px, py);
      else path.lineTo(px, py);
    }
    path.closePath();

    const cx = 0;
    const cy = -1.05 * size;
    const hueSpin = time * 0.38;

    c.globalCompositeOperation = 'lighter';
    c.lineJoin = 'round';
    c.lineCap = 'round';

    // Aura interior tenue
    const fill = c.createRadialGradient(cx, cy, 0, cx, cy, size * 1.28);
    fill.addColorStop(0, css(cols[1], (0.14 + 0.12 * energy) * pose.glow));
    fill.addColorStop(0.6, css(cols[0], 0.055 * pose.glow));
    fill.addColorStop(1, css(cols[2], 0));
    c.fillStyle = fill;
    c.fill(path, 'nonzero');

    // Anillo luminoso de 3 colores (sin línea naranja de eco)
    for (const pass of GLOW_PASSES) {
      c.strokeStyle = this.ringGradient(cx, cy, hueSpin, cols, pass.alpha * pose.glow * (0.88 + 0.32 * energy), pass.lift, size);
      c.lineWidth = pass.width * 0.88;
      c.stroke(path);
    }

    // Centros energéticos (chakras) sutiles sobre la línea media del cuerpo
    CHAKRA_HEIGHTS.forEach((chY, idx) => {
      const weight =
        pose.chakra === null
          ? idx === 3
            ? 0.45 + energy * 0.55
            : 0.14 + bass * 0.2
          : Math.max(0.12, 1 - Math.abs(pose.chakra - idx));
      const col = pose.chakra === null ? cols[idx % 3] : chakraColor(idx);
      const y = chY * size;
      const r = size * (0.028 + 0.036 * weight * (1 + 0.55 * energy));
      const halo = c.createRadialGradient(0, y, 0, 0, y, r * 3.1);
      halo.addColorStop(0, css(lighten(col, 0.45), 0.72 * weight));
      halo.addColorStop(0.4, css(col, 0.32 * weight));
      halo.addColorStop(1, css(col, 0));
      c.fillStyle = halo;
      c.beginPath();
      c.arc(0, y, r * 3.1, 0, TAU);
      c.fill();
    });

    c.restore();
    c.restore();
  }

  private drawStageRing(cx: number, cy: number, size: number, cols: [RGB, RGB, RGB], bass: number): void {
    const c = this.ctx;
    const rx = size * 0.92;
    const ry = size * 0.17;

    c.save();
    c.globalCompositeOperation = 'lighter';

    // Anillo de suelo elíptico tenue
    c.strokeStyle = css(cols[2], 0.2 + bass * 0.28);
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    c.stroke();

    // 6 nodos luminosos reactivos alrededor de la base
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * TAU - Math.PI / 2;
      const x = cx + Math.cos(angle) * rx * 1.12;
      const y = cy + Math.sin(angle) * ry * 1.18;
      const intensity = this.nodeIntensities[i];
      const col = RING_COLORS[i];
      const r = 6 + intensity * 14;
      const g = c.createRadialGradient(x, y, 0, x, y, r * 2.2);
      g.addColorStop(0, css(lighten(col, 0.5), Math.min(1, 0.25 + intensity * 0.65)));
      g.addColorStop(0.45, css(col, Math.min(0.75, 0.12 + intensity * 0.4)));
      g.addColorStop(1, css(col, 0));
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r * 2.2, 0, TAU);
      c.fill();
    }

    c.restore();
  }

  private drawBlob(x: number, y: number, r: number, rgb: RGB, alpha: number): void {
    const c = this.ctx;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, css(rgb, alpha));
    g.addColorStop(1, css(rgb, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, this.width, this.height);
  }

  private ringGradient(
    cx: number,
    cy: number,
    rot: number,
    cols: [RGB, RGB, RGB],
    alpha: number,
    lift: number,
    reach: number
  ): CanvasGradient {
    const [A, B, C] = cols.map((col) => lighten(col, lift)) as [RGB, RGB, RGB];
    if (typeof this.ctx.createConicGradient === 'function') {
      const g = this.ctx.createConicGradient(rot, cx, cy);
      g.addColorStop(0, css(A, alpha));
      g.addColorStop(0.25, css(B, alpha));
      g.addColorStop(0.5, css(C, alpha));
      g.addColorStop(0.75, css(B, alpha));
      g.addColorStop(1, css(A, alpha));
      return g;
    }
    const g = this.ctx.createLinearGradient(cx - reach, cy - reach, cx + reach, cy + reach);
    g.addColorStop(0, css(A, alpha));
    g.addColorStop(0.5, css(B, alpha));
    g.addColorStop(1, css(C, alpha));
    return g;
  }

  private handleResize(): void {
    this.width = Math.max(1, this.container.clientWidth);
    this.height = Math.max(1, this.container.clientHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
  }

  public dispose(): void {
    this.resizeObserver.disconnect();
    this.canvas.remove();
  }
}
