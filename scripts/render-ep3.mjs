import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { validateEpisode as validate } from '../public/relato/episodio.mjs';

mkdirSync('exports/ep3', { recursive: true });

const script = validate(JSON.parse(readFileSync('public/relato/ep3-pulso.json', 'utf8')));
const fps = 24;
const totalFrames = Math.ceil(script.duration * fps);
const duration = totalFrames / fps;

const audio = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', 'public/relato/ep3-pulso.mp3', '-ar', '24000', '-ac', '1', '-f', 's16le', '-'],
  { maxBuffer: 120000000 },
);

const outFile = 'exports/El-Plano-Astral-v1.mp4';
const encoder = spawn(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    String(fps),
    '-vcodec',
    'mjpeg',
    '-i',
    '-',
    '-i',
    'public/relato/ep3-pulso.mp3',
    '-c:v',
    'h264_nvenc',
    '-preset',
    'p5',
    '-rc',
    'vbr',
    '-cq',
    '18',
    '-b:v',
    '0',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-ar',
    '48000',
    '-b:a',
    '192k',
    '-movflags',
    '+faststart',
    '-shortest',
    outFile,
  ],
  { stdio: ['pipe', 'ignore', 'inherit'] },
);

async function render(fps, script, totalFrames) {
  const { draw } = await import('/scene.mjs');
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d', { alpha: false });
  const pcm = new Int16Array(await (await fetch('/audio')).arrayBuffer());
  const levels = { energy: 0, bass: 0, bands: Array(32).fill(0) };

  for (let n = 0; n < totalFrames; n++) {
    const start = Math.floor((n * 24000) / fps);
    let total = 0;
    for (let k = 0; k < 32; k++) {
      const w = (2 * Math.PI * 80 * Math.pow(100, k / 31)) / 24000;
      const a = 2 * Math.cos(w);
      let x = 0,
        y = 0;
      for (let j = 0; j < 512; j++) {
        const z = (pcm[start + j] || 0) / 32768 + a * x - y;
        y = x;
        x = z;
      }
      const v = Math.min(1, Math.log1p(Math.sqrt(Math.max(0, x * x + y * y - a * x * y))) / 3);
      levels.bands[k] = levels.bands[k] * 0.55 + 0.45 * v;
      total += v;
    }
    levels.energy = 0.7 * levels.energy + 0.3 * Math.min(1, total / 16);
    levels.bass = levels.bands[3];
    const sceneTime = Math.min(script.duration, n / fps);
    draw(ctx, script, sceneTime, levels, { subtitles: false });
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.95));
    await fetch('/frame', { method: 'POST', body: blob });
  }
}

// Frames de verificación: apertura (plano 0), cifras 139/931 (plano 17), forma del recuerdo (plano 59), cierre (esfera)
const cueMid = (idx) => {
  const a = script.cues[idx].at;
  const b = script.cues[idx + 1]?.at ?? script.duration;
  return Math.min(totalFrames - 1, Math.floor(((a + b) / 2) * fps));
};
const checkpoints = new Set([12, cueMid(17), cueMid(59), totalFrames - 24]);

let count = 0;
let lastPct = 0;
const t0 = Date.now();

const server = createServer(async (req, res) => {
  if (req.method === 'POST' && req.headers.origin !== 'http://127.0.0.1:' + server.address().port) {
    res.writeHead(403);
    return res.end();
  }
  if (req.url === '/') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end(
      '<meta charset=utf-8><script type=module>(' +
        render +
        ')(' +
        fps +
        ',' +
        JSON.stringify(script).replaceAll('<', '\u005cu003c') +
        ',' +
        totalFrames +
        ').catch(e=>fetch("/error",{method:"POST",body:String(e)}))</script>',
    );
  }
  if (req.url === '/audio') return res.end(audio);
  if (/^\/[a-z]+\.mjs$/.test(req.url) && existsSync('public/relato' + req.url)) {
    res.setHeader('Content-Type', 'text/javascript');
    return res.end(readFileSync('public/relato' + req.url));
  }
  if (req.url === '/frame' && req.method === 'POST') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const frame = Buffer.concat(chunks);
    if (checkpoints.has(count)) {
      writeFileSync(`exports/ep3/frame-${count}.jpg`, frame);
    }
    if (!encoder.stdin.write(frame)) await once(encoder.stdin, 'drain');

    count++;
    const pct = Math.floor((count * 10) / totalFrames) * 10;
    if (pct >= lastPct + 10) {
      lastPct = pct;
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`PROGRESS ${pct}% (${count}/${totalFrames} frames, ${elapsed}s)`);
    }
    if (count === totalFrames) encoder.stdin.end();
  }
  if (req.url === '/error') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    console.error('RENDER_ERROR:', Buffer.concat(chunks).toString('utf8'));
    encoder.stdin.end();
    chrome.kill();
  }
  res.end();
});

server.listen(0, '127.0.0.1');
await once(server, 'listening');

const chrome = spawn(
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  [
    '--headless=new',
    '--no-first-run',
    '--disable-background-networking',
    '--user-data-dir=' + resolve('exports/browser-ep3'),
    'http://127.0.0.1:' + server.address().port,
  ],
  { stdio: 'ignore' },
);

chrome.on('exit', () => encoder.stdin.end());
encoder.on('exit', (code) => {
  chrome.kill();
  server.close();
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`RENDER_EP3_DONE code=${code} frames=${count}/${totalFrames} elapsed=${elapsed}s out=${outFile}`);
  process.exitCode = code || Number(count !== totalFrames);
});
