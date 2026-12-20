import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { resolve } from 'node:path';
import { validateEpisode as validate } from '../public/relato/episodio.mjs';
const script = validate(JSON.parse(readFileSync('public/relato/ep2-pulso.json')));
const fps = 24,
  duration = Math.ceil(script.duration * fps) / fps;
const audio = execFileSync(
  'ffmpeg',
  ['-v', 'error', '-i', 'public/relato/ep2-pulso.mp3', '-ar', '24000', '-ac', '1', '-f', 's16le', '-'],
  { maxBuffer: 100000000 },
);
const times = [
  { start: 0, at: 0 },
  { start: duration, at: duration },
];
const encoder = spawn(
  'ffmpeg',
  [
    '-y',
    '-loglevel',
    'error',
    '-f',
    'image2pipe',
    '-framerate',
    fps,
    '-vcodec',
    'mjpeg',
    '-i',
    '-',
    '-i',
    'public/relato/ep2-pulso.mp3',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '96k',
    '-movflags',
    '+faststart',
    'exports/La-Doctrina-Secreta-revision.mp4',
  ],
  { stdio: ['pipe', 'ignore', 'inherit'] },
);
async function render(fps, script, times, duration) {
  const { draw } = await import('/scene.mjs');
  const canvas = document.createElement('canvas');
  canvas.width = 1920;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d', { alpha: false });
  const pcm = new Int16Array(await (await fetch('/audio')).arrayBuffer());
  const levels = { energy: 0, bass: 0, bands: Array(32).fill(0) };
  for (let n = 0; n < fps * duration; n++) {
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
      const v = Math.min(1, Math.log1p(Math.sqrt(x * x + y * y - a * x * y)) / 3);
      levels.bands[k] = levels.bands[k] * 0.55 + 0.45 * v;
      total += v;
    }
    levels.energy = 0.7 * levels.energy + 0.3 * Math.min(1, total / 16);
    levels.bass = levels.bands[3];
    const t = n / fps;
    const i = times.findIndex((p) => p.start > t);
    const a = times[i - 1],
      b = times[i];
    const sceneTime = a.at + ((t - a.start) * (b.at - a.at)) / (b.start - a.start);
    draw(ctx, script, sceneTime, levels, { subtitles: false });
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.95));
    await fetch('/frame', { method: 'POST', body: blob });
  }
}
let count = 0;
const server = createServer(async (req, res) => {
  if (req.method === 'POST' && req.headers.origin !== 'http://127.0.0.1:' + server.address().port) {
    res.writeHead(403);
    return res.end();
  }
  if (req.url === '/') res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (req.url === '/')
    return res.end(
      '<meta charset=utf-8><script type=module>(' +
        render +
        ')(' +
        fps +
        ',' +
        JSON.stringify(script).replaceAll('<', '\u005cu003c') +
        ',' +
        JSON.stringify(times) +
        ',' +
        duration +
        ').catch(e=>fetch("/error",{method:"POST",body:String(e)}))</script>',
    );
  if (req.url === '/audio') return res.end(audio);
  if (/^\/[a-z]+\.mjs$/.test(req.url) && existsSync('public/relato' + req.url)) {
    res.setHeader('Content-Type', 'text/javascript');
    return res.end(readFileSync('public/relato' + req.url));
  }
  if (req.url === '/frame' && req.method === 'POST') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const frame = Buffer.concat(chunks);
    if ([120, 10320, fps * duration - 96].includes(count))
      writeFileSync('exports/ep2/frame' + count + '.jpg', frame);
    if (!encoder.stdin.write(frame)) await once(encoder.stdin, 'drain');

    if (++count % 240 === 0) console.log(count / fps, new Date());
    if (count === fps * duration) encoder.stdin.end();
  }
  if (req.url === '/error') {
    console.error('Render interrumpido');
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
    '--headless',
    '--no-first-run',
    '--disable-background-networking',
    '--user-data-dir=' + resolve('exports/browser-ep2'),
    'http://127.0.0.1:' + server.address().port,
  ],
  { stdio: 'inherit' },
);
chrome.on('exit', () => encoder.stdin.end());
encoder.on('exit', (code) => {
  chrome.kill();
  server.close();
  process.exitCode = code || Number(count !== fps * duration);
});
