import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { validate, frame } from '../public/relato/timeline.mjs';
const dir = 'exports/ep2/';
const read = (f) => JSON.parse(readFileSync(dir + f + '.json'));
const story = {
  version: 2,
  title: 'La Doctrina Secreta',
  series: 'Episodio 02 · Pulso Austral',
  note: 'Ensayo en revisión generado por Qwen 3 con fragmentos del tomo I de H. P. Blavatsky recuperados de JarBees. Lectura de una doctrina esotérica, sin valor de evidencia científica. Comparación con el guion del episodio 01.',
  backdrop: { style: 'cosmos' },
  cues: [],
  entities: [],
  duration: 0,
};
const audio = [];
const human = (f) => ['man', 'woman'].includes(f);
function stage({ figura, segunda, accion }, start, end, i) {
  const span = end - start;
  const track = (...v) =>
    v.map((x, k) => [
      k === v.length - 1 ? end : start + (span * k) / (v.length - 1),
      Math.round(x * 1000) / 1000,
    ]);
  const orbit = accion === 'orbitar';
  const morph = accion === 'transformar' && figura !== segunda && !human(figura) && !human(segunda);
  for (const [j, shape] of [figura, segunda].entries()) {
    const h = human(shape),
      sign = j ? 1 : -1;
    const radius = {
      unir: [355, 290, 150, 55],
      separar: [40, 145, 270, 350],
      expandir: [140, 225, 325, 280],
      reflejar: [220, 310, 230],
      transformar: [290, 170, 105, 285],
    }[accion];
    const phase = Array.from({ length: 25 }, (_, k) => (k * Math.PI) / 12);
    const cx = orbit ? phase.map((t) => 300 * Math.cos(t)) : radius;
    const cy = orbit ? phase.map((t) => 108 * Math.sin(t)) : [0, -58, 50, 0];
    const tracks = {
      x: track(...cx.map((x) => 640 + sign * x)),
      y: track(...cy.map((y) => 288 + (h ? 106 : 0) + sign * y)),
      scale: track(...(accion === 'expandir' ? [0.38, 0.77, 1.18, 0.88] : [0.75, 1, 0.87, 1.04])),
      glow: track(0.72, 1.14, 0.83, 1.05),
      opacity: [
        [start, 0],
        [start + 0.65, 1],
        [end - 0.65, 1],
        [end, 0],
      ],
    };
    if (h) tracks.arms = track(0.1, 0.78, 0.3, 0.62);
    else
      tracks.rotation = track(
        ...(shape === 'book' || shape === 'eye' ? [-8, 7, -4] : [0, sign * (orbit ? 180 : 54)]),
      );
    if (morph) tracks.morph = track(0, 0, 1, 1);
    story.entities.push({
      type: 'pulse',
      id: 'p' + i + '-' + j,
      shape,
      size: h ? 85 : 103,
      chakra: j ? 'austral' : 1 + (Math.floor(i / 7) % 7),
      ...(morph ? { morphTo: j ? figura : segunda } : {}),
      tracks,
    });
  }
}
for (let i = 0; i < 56; i++) {
  const b = Math.floor(i / 7),
    k = i % 7;
  const { topic, lines } = read('final-' + b);
  const board = read('stage-' + b);
  const text = lines[k];
  if (board.lines[k] !== text) throw Error('Storyboard desactualizado');
  const path = dir + i + '.wav';
  if (!existsSync(path) || readFileSync(dir + i + '.txt', 'utf8') !== text) throw Error('Revisar audio ' + i);
  const pcm = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', path, '-af', 'atempo=0.94', '-ar', '24000', '-ac', '1', '-f', 's16le', '-'],
    { maxBuffer: 4000000 },
  );
  const gap = Buffer.alloc(48000 * (i === 55 ? 2 : k === 6 ? 2 : 1.25));
  audio.push(pcm, gap);
  const at = story.duration;
  story.duration += (pcm.length + gap.length) / 48000;
  story.cues.push({ at, label: topic, text });
  stage(board.shots[k], at, story.duration, i);
}
validate(story);
for (const c of story.cues) {
  const visible = (t) => frame(story, t).entities.filter((e) => e.opacity > 0.5);
  const a = visible(c.at + 1),
    b = visible(c.at + 3);
  if (a.length !== 2 || b.length !== 2 || (a[0].x === b[0].x && a[0].y === b[0].y))
    throw Error('Sin movimiento en ' + c.label);
}
const base = 'public/relato/ep2-pulso';
execFileSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '96k', base + '.mp3'],
  { input: Buffer.concat(audio) },
);
writeFileSync(base + '.json', JSON.stringify(story));
console.log(story.duration, story.cues.length, new Set(story.entities.map((e) => e.shape)).size);
