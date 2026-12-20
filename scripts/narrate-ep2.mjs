import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { prepareSpokenText } from '../public/relato/timeline.mjs';
const dir = 'exports/ep2/';
for (let i = 0; i < 56; i++) {
  const file = dir + 'final-' + Math.floor(i / 7) + '.json';
  for (let n = 0; n < 150 && !existsSync(file); n++) await sleep(4000);
  const line = JSON.parse(readFileSync(file)).lines[i % 7];
  if (!line.trim() || line.length > 450) throw Error('Texto inválido');
  const base = dir + i;
  if (existsSync(base + '.wav') && readFileSync(base + '.txt', 'utf8') === line) continue;
  const text = 'base64:' + Buffer.from(prepareSpokenText(line)).toString('base64');
  for (let attempt = 0; ; attempt++) {
    try {
      execFileSync(
        'python',
        [
          '../productos_crud_bkd/src/jarvis/tools/voice/edge_tts_synthesize.py',
          text,
          base + '.mp3',
          'es-AR-TomasNeural',
        ],
        { timeout: 35000 },
      );
      break;
    } catch (e) {
      if (attempt === 2) throw e;
      await sleep(2500);
    }
  }
  execFileSync('ffmpeg', [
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
  console.log(i + 1);
}
