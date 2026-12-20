import { stage } from './pulso-ep2.mjs';
﻿import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { validateEpisode as validate } from '../public/relato/episodio.mjs';
import { blocks, dir } from './ep2-revision.mjs';
const story = {
  version: 2,
  title: 'La Doctrina Secreta',
  series: 'Episodio 02 · Pulso Austral',
  note: 'Revisión editorial del tomo I de Helena Blavatsky a partir de pasajes de JarBees. Ensayo sobre una doctrina esotérica. La comparación con El Ser Uno se limita a la apertura del episodio 01.',
  backdrop: { style: 'cosmos' },
  cues: [],
  entities: [],
  duration: 0,
};
const audio = [];
for (let i = 0; i < 56; i++) {
  const b = Math.floor(i / 7),
    k = i % 7;
  const { topic, lines, shots } = blocks[b];
  const text = lines[k];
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
  story.entities.push(...stage(i, shots[k], at, story.duration));
}
validate(story);
const base = 'public/relato/ep2-pulso';
execFileSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '96k', base + '.mp3'],
  { input: Buffer.concat(audio) },
);
writeFileSync(base + '.json', JSON.stringify(story));
console.log(story.duration, story.cues.length, new Set(story.entities.map((e) => e.motif)).size);
