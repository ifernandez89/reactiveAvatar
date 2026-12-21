import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdirSync, existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { prepareSpokenText } from '../public/relato/timeline.mjs';
import { blocks, dir } from './ep3-revision.mjs';

const execFileAsync = promisify(execFile);
mkdirSync(dir, { recursive: true });

// Validar correspondencia 1:1 de motivos antes de sintetizar
const items = [];
for (let b = 0; b < blocks.length; b++) {
  for (let k = 0; k < 7; k++) {
    const i = b * 7 + k;
    const line = blocks[b].lines[k];
    const motif = blocks[b].shots[k];
    if (!line.toLowerCase().includes(motif.toLowerCase())) {
      throw Error(`Motivo "${motif}" no aparece en línea ${i}: ${line}`);
    }
    items.push({ i, line });
  }
}

let cursor = 0;
let done = 0;
let skipped = 0;

async function synthOne({ i, line }) {
  const base = dir + i;
  if (existsSync(base + '.wav') && existsSync(base + '.txt') && readFileSync(base + '.txt', 'utf8') === line) {
    skipped++;
    return;
  }
  const text = 'base64:' + Buffer.from(prepareSpokenText(line)).toString('base64');
  for (let attempt = 0; ; attempt++) {
    try {
      await execFileAsync(
        'python',
        [
          '../productos_crud_bkd/src/jarvis/tools/voice/edge_tts_synthesize.py',
          text,
          base + '.mp3',
          'es-AR-TomasNeural',
        ],
        { timeout: 45000 },
      );
      break;
    } catch (e) {
      if (attempt === 3) throw e;
      await sleep(2000 * (attempt + 1));
    }
  }
  await execFileAsync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    base + '.mp3',
    '-ar',
    '24000',
    '-ac',
    '1',
    base + '.tmp.wav',
  ]);
  renameSync(base + '.tmp.wav', base + '.wav');
  writeFileSync(base + '.txt', line);
  done++;
}

async function worker() {
  while (cursor < items.length) {
    const item = items[cursor++];
    await synthOne(item);
  }
}

const t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, () => worker()));
console.log(`NARRATE_EP3_OK total=${items.length} generated=${done} cached=${skipped} elapsed=${((Date.now() - t0) / 1000).toFixed(1)}s`);
