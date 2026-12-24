import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

// Generador estándar de subtítulos .srt (codificación ANSI / Windows-1252 obligatoria) y marcas de tiempo de capítulos.
// Uso: node scripts/generate-srt.mjs public/relato/ep3-pulso.json exports/El-Plano-Astral-v1.srt

const [, , jsonPath, outSrtPath] = process.argv;
if (!jsonPath || !outSrtPath) {
  console.error('Uso: node scripts/generate-srt.mjs <guion.json> <salida.srt>');
  process.exit(1);
}

const story = JSON.parse(readFileSync(jsonPath, 'utf8'));

function sanitizeAnsi(text) {
  return String(text || '')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function fmtSrtTime(sec) {
  const msTotal = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return (
    String(h).padStart(2, '0') +
    ':' +
    String(m).padStart(2, '0') +
    ':' +
    String(s).padStart(2, '0') +
    ',' +
    String(ms).padStart(3, '0')
  );
}

function fmtChapterTime(sec) {
  const sTotal = Math.max(0, Math.floor(sec));
  const m = Math.floor(sTotal / 60);
  const s = sTotal % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// Divide una línea larga en bloques de ~2 líneas (<= 84 chars) proporcionales al número de caracteres
function splitCueText(text, maxBlockChars = 84) {
  const clean = sanitizeAnsi(text);
  if (clean.length <= maxBlockChars) return [clean];
  const words = clean.split(' ');
  const chunks = [];
  let cur = '';
  for (const w of words) {
    if (cur && cur.length + 1 + w.length > maxBlockChars) {
      chunks.push(cur);
      cur = w;
    } else {
      cur = cur ? cur + ' ' + w : w;
    }
  }
  if (cur) chunks.push(cur);
  // Balancear si el último trozo quedó demasiado corto (< 20 chars)
  if (chunks.length >= 2 && chunks.at(-1).length < 20) {
    const merged = chunks.slice(-2).join(' ').split(' ');
    const mid = Math.ceil(merged.length / 2);
    chunks.splice(-2, 2, merged.slice(0, mid).join(' '), merged.slice(mid).join(' '));
  }
  return chunks;
}

function wrapTwoLines(block, maxLine = 42) {
  if (block.length <= maxLine) return block;
  const words = block.split(' ');
  let bestIdx = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return words.slice(0, bestIdx).join(' ') + '\r\n' + words.slice(bestIdx).join(' ');
}

const srtEntries = [];
const chapters = [];
let lastLabel = null;

for (let i = 0; i < story.cues.length; i++) {
  const cue = story.cues[i];
  const nextAt = story.cues[i + 1]?.at ?? story.duration;
  if (cue.label !== lastLabel) {
    chapters.push({ at: i === 0 ? 0 : cue.at, time: fmtChapterTime(i === 0 ? 0 : cue.at), label: cue.label });
    lastLabel = cue.label;
  }
  // Descontar pausa final respiratoria (~1.0 s) para que el subtítulo termine justo con la voz
  const pauseMargin = i === story.cues.length - 1 ? 2.5 : (story.cues[i + 1]?.label !== cue.label ? 1.6 : 1.0);
  const speakEnd = Math.max(cue.at + 0.8, nextAt - pauseMargin);
  const blocks = splitCueText(cue.text, 84);
  const totalChars = blocks.reduce((acc, b) => acc + b.length, 0) || 1;
  let cursor = cue.at;

  for (let j = 0; j < blocks.length; j++) {
    const share = (blocks[j].length / totalChars) * (speakEnd - cue.at);
    const end = j === blocks.length - 1 ? speakEnd : cursor + share;
    srtEntries.push({
      index: srtEntries.length + 1,
      start: cursor,
      end: Math.max(cursor + 0.4, end - 0.04),
      text: wrapTwoLines(blocks[j], 44),
    });
    cursor = end;
  }
}

const srtContent =
  srtEntries
    .map((e) => `${e.index}\r\n${fmtSrtTime(e.start)} --> ${fmtSrtTime(e.end)}\r\n${e.text}\r\n`)
    .join('\r\n');

mkdirSync(dirname(outSrtPath), { recursive: true });
// Escritura estricta en ANSI / Windows-1252 (latin1) según regla del proyecto
writeFileSync(outSrtPath, Buffer.from(srtContent, 'latin1'));

if (process.argv.includes('--embed')) {
  story.captions = srtEntries;
  writeFileSync(jsonPath, JSON.stringify(story));
}

console.log(`SRT_OK entries=${srtEntries.length} encoding=latin1(ANSI) path=${outSrtPath}`);
console.log('CHAPTERS:');
for (const ch of chapters) {
  console.log(`${ch.time} ${ch.label}`);
}
