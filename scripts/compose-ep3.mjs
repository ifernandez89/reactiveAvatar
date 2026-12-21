import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { validateEpisode as validate } from '../public/relato/episodio.mjs';
import { blocks, dir } from './ep3-revision.mjs';
import { stage } from './pulso-ep3.mjs';

const story = {
  version: 2,
  title: 'El plano astral — Más allá de los sentidos',
  series: 'Episodio 03 · Pulso Austral',
  note: 'Revisión editorial de El plano astral de Charles Webster Leadbeater (edición en biblioteca JarBees). Las escenas de apertura, la figura conocida y el cierre son originales de la serie; las conexiones con EP01 y EP02 son paralelos editoriales.',
  backdrop: { style: 'cosmos' },
  cues: [],
  entities: [],
  duration: 0,
};

const audio = [];
const total = blocks.length * 7;

for (let i = 0; i < total; i++) {
  const b = Math.floor(i / 7);
  const k = i % 7;
  const { topic, lines, shots } = blocks[b];
  const text = lines[k];
  const wavPath = dir + i + '.wav';
  if (!existsSync(wavPath) || readFileSync(dir + i + '.txt', 'utf8') !== text) {
    throw Error('Revisar audio ' + i);
  }
  const pcm = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', wavPath, '-af', 'atempo=0.94', '-ar', '24000', '-ac', '1', '-f', 's16le', '-'],
    { maxBuffer: 6000000 },
  );
  // Pausa más larga al cierre de cada capítulo (k === 6) y en el silencio final (i === total - 1)
  const gapSec = i === total - 1 ? 3.0 : k === 6 ? 2.0 : 1.25;
  const gap = Buffer.alloc(Math.round(48000 * gapSec));
  audio.push(pcm, gap);
  const at = story.duration;
  story.duration += (pcm.length + gap.length) / 48000;
  story.cues.push({ at, label: topic, text });
  story.entities.push(...stage(i, shots[k], at, story.duration));
}

validate(story);

const base = 'public/relato/ep3-pulso';
execFileSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '96k', base + '.mp3'],
  { input: Buffer.concat(audio) },
);
writeFileSync(base + '.json', JSON.stringify(story));
console.log(
  `COMPOSE_EP3_OK duration=${story.duration.toFixed(1)}s (${(story.duration / 60).toFixed(2)}m) cues=${story.cues.length} entities=${story.entities.length} motifs=${new Set(story.entities.map((e) => e.motif)).size}`,
);
