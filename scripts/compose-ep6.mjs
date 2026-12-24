import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { validateEpisode as validate } from '../public/relato/episodio.mjs';
import { blocks, dir } from './ep6-revision.mjs';
import { stage } from './pulso-ep6.mjs';

const story = {
  version: 2,
  title: 'El arquitecto de los sueños — Freud y Jung',
  series: 'Episodio 06 · Pulso Austral',
  note: 'El observador, el soñador y el relator. La casa se narra desde las memorias de Jung. La linterna es un recurso editorial.',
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
  const { topic, lines } = blocks[b];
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
  const gapSec = i === total - 1 ? 3.0 : k === 6 ? 2.0 : 1.25;
  const gap = Buffer.alloc(Math.round(48000 * gapSec));
  audio.push(pcm, gap);
  const at = story.duration;
  story.duration += (pcm.length + gap.length) / 48000;
  story.cues.push({ at, label: topic, text });
  story.entities.push(...stage(i, text, at, story.duration));
}

validate(story);

const base = 'public/relato/ep6-pulso';
execFileSync(
  'ffmpeg',
  ['-y', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', '-', '-b:a', '96k', base + '.mp3'],
  { input: Buffer.concat(audio) },
);
writeFileSync(base + '.json', JSON.stringify(story));
console.log(
  `COMPOSE_EP6_OK duration=${story.duration.toFixed(1)}s (${(story.duration / 60).toFixed(2)}m) cues=${story.cues.length} entities=${story.entities.length} motifs=${new Set(story.entities.map((e) => e.motif)).size}`,
);


execFileSync(process.execPath, ['scripts/generate-srt.mjs', base + '.json', 'public/relato/ep6.srt', '--embed'], {stdio:'inherit'});
