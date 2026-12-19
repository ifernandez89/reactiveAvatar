import { prepareSpokenText, validate } from './timeline.mjs';
import { draw } from './scene.mjs';

const $ = (s) => document.querySelector(s);
const status = (msg) => ($('#status').textContent = msg);
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'relato';

const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const voice = $('#voice');
const seek = $('#seek');
const play = $('#play');
const file = $('#file');
const storySelect = $('#story');
const scriptFile = $('#script-file');
const speech = window.speechSynthesis;
const canRecord =
  window.MediaRecorder?.isTypeSupported('video/webm') && canvas.captureStream && window.AudioContext;

async function init() {
  let script = null;
  let buttons = [];
  let t = 0;
  let start = 0;
  let running = false;
  let last = -1;
  let raf = 0;
  let audio = null;
  let recording = null;
  let speechBusy = false;
  let speechHoldUntil = 0;
  let speechToken = 0;
  let speechStartedAt = 0;
  let context;
  let source;
  let destination;
  let analyser = null;
  let spectrum = null;
  const BANDS = 32;
  const live = { energy: 0, bass: 0, bands: new Array(BANDS).fill(0) };

  const duration = () => audio?.duration || script.duration;

  // Un único grafo de Web Audio para escuchar, analizar (Pulso Austral) y exportar.
  function ensureAudioGraph() {
    context ??= new AudioContext();
    destination ??= context.createMediaStreamDestination();
    if (!analyser) {
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.72;
      spectrum = new Uint8Array(analyser.frequencyBinCount);
    }
    if (!source && audio) {
      source = context.createMediaElementSource(audio);
      source.connect(context.destination);
      source.connect(destination);
      source.connect(analyser);
    }
  }

  // Niveles reales de la narración cargada; sin audio propio la escena usa niveles sintéticos deterministas.
  function audioLevels() {
    if (!running || !analyser || !source) return null;
    analyser.getByteFrequencyData(spectrum);
    const maxBin = Math.min(spectrum.length - 1, 190);
    let total = 0;
    for (let k = 0; k < BANDS; k++) {
      const a = Math.max(1, Math.floor(Math.pow(maxBin, k / BANDS)));
      const b = Math.max(a + 1, Math.floor(Math.pow(maxBin, (k + 1) / BANDS)));
      let sum = 0;
      for (let i = a; i < b; i++) sum += spectrum[i];
      const v = Math.min(1, sum / (b - a) / 210);
      live.bands[k] = live.bands[k] * 0.55 + v * 0.45;
      total += v;
    }
    let low = 0;
    for (let i = 1; i < 7; i++) low += spectrum[i];
    live.energy = live.energy * 0.7 + Math.min(1, (total / BANDS) * 1.6) * 0.3;
    live.bass = live.bass * 0.6 + Math.min(1, low / 6 / 230) * 0.4;
    return live;
  }

  let cachedVoice = null;
  function pickDefaultVoice() {
    if (!speech) return null;
    const voices = speech.getVoices();
    if (!voices.length) return cachedVoice;
    // Conserva la voz femenina predeterminada en español (es-AR prioritaria, luego es*).
    cachedVoice =
      voices.find((v) => v.lang.toLowerCase() === 'es-ar') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('es')) ||
      null;
    return cachedVoice;
  }
  if (speech) {
    pickDefaultVoice();
    speech.addEventListener?.('voiceschanged', pickDefaultVoice);
  }

  function paint() {
    if (!script) return;
    const i = draw(ctx, script, t, audioLevels());
    seek.value = t;
    $('time').textContent = clock((t / script.duration) * duration()) + ' / ' + clock(duration());
    if (i === last) return;
    last = i;
    buttons.forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
    if (running && !audio && voice.checked && speech && t < script.duration) {
      if (speech.speaking || speech.pending) speech.cancel();
      const token = ++speechToken;
      speechBusy = true;
      speechHoldUntil = 0;
      speechStartedAt = performance.now();
      const u = new SpeechSynthesisUtterance(prepareSpokenText(script.cues[i]));
      const chosen = pickDefaultVoice();
      u.voice = chosen;
      u.lang = chosen?.lang || 'es-AR';
      u.onend = () => {
        if (token !== speechToken) return;
        speechBusy = false;
        // Breve pausa respiratoria para que no se corte la última sílaba antes del siguiente fragmento.
        speechHoldUntil = performance.now() + 380;
      };
      u.onerror = (e) => {
        if (token === speechToken) {
          speechBusy = false;
          speechHoldUntil = 0;
        }
        if (!['interrupted', 'canceled'].includes(e.error)) {
          status('Voz no disponible. Podés seguir con subtítulos o cargar un audio.');
        }
      };
      speech.speak(u);
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    running = false;
    speechToken++;
    speechBusy = false;
    speechHoldUntil = 0;
    play.textContent = '▶ Reproducir';
    audio?.pause();
    speech?.cancel();
  }

  function tick() {
    if (!running || !script) return;
    if (audio) {
      t = (audio.currentTime / audio.duration) * script.duration;
    } else {
      const now = performance.now();
      let nextT = (now - start) / 1000;
      const waitingVoice =
        voice.checked &&
        speech &&
        ((speechBusy && now - speechStartedAt < 30000) || now < speechHoldUntil);
      if (waitingVoice && last >= 0) {
        const boundary = last + 1 < script.cues.length ? script.cues[last + 1].at : script.duration;
        const limit = Math.max(script.cues[last].at, boundary - 0.04);
        if (nextT >= limit) {
          nextT = limit;
          start = now - nextT * 1000;
        }
      }
      t = Math.min(script.duration, nextT);
    }
    paint();
    const stillSpeakingEnd =
      !audio &&
      voice.checked &&
      speech &&
      ((speechBusy && performance.now() - speechStartedAt < 30000) || performance.now() < speechHoldUntil);
    if ((t >= script.duration && !stillSpeakingEnd) || audio?.ended) {
      stop();
      if (recording?.state === 'recording') recording.stop();
    } else {
      raf = requestAnimationFrame(tick);
    }
  }

  function jump(pos) {
    if (!script) return;
    t = Math.max(0, Math.min(pos, script.duration));
    speechToken++;
    speechBusy = false;
    speechHoldUntil = 0;
    speech?.cancel();
    last = -1;
    if (audio) audio.currentTime = (t / script.duration) * audio.duration;
    start = performance.now() - t * 1000;
    paint();
  }

  async function begin() {
    if (!script) return;
    if (t >= script.duration) jump(0);
    start = performance.now() - t * 1000;
    last = -1;
    running = true;
    play.textContent = 'Ⅱ Pausar';
    try {
      if (audio) ensureAudioGraph();
      if (context) await context.resume();
      if (audio) await audio.play();
      cancelAnimationFrame(raf);
      tick();
    } catch (e) {
      if (e.name === 'AbortError' && !running) return;
      stop();
      if (recording) abortExport();
      status('No se pudo reproducir el audio. Revisá el formato.');
    }
  }

  function applyScript(rawScript, sourceLabel) {
    if (recording) abortExport();
    stop();
    const validated = validate(rawScript);
    script = validated;

    const series = (script.series || (script.version === 1 ? 'VISLUMBRE' : 'RELATO')).toUpperCase();
    $('#series-badge').textContent = `${series}  /  v${script.version}`;
    $('#title').textContent = script.title;
    $('#story-note').textContent =
      script.note ||
      (script.version === 1
        ? 'Ejercicio de ficción inspirado en la tradición teosófica. El texto es original y no reproduce un pasaje del libro.'
        : 'Escena generada declarativamente desde guion JSON v2.');

    seek.max = script.duration;
    const nav = $('nav');
    nav.innerHTML = '';
    buttons = script.cues.map((cue, i) => {
      const b = document.createElement('button');
      b.textContent = String(i + 1).padStart(2, '0') + ' · ' + cue.label;
      b.onclick = () => jump(cue.at);
      nav.append(b);
      return b;
    });

    jump(0);
    if (audio) {
      status(
        `Guion cargado: ${sourceLabel}. Sincronizado con el audio actual (${clock(audio.duration)}).`
      );
    } else {
      status(
        `Guion cargado: ${sourceLabel}. Voz aproximada por fragmento o cargá un audio propio para exportar.`
      );
    }
  }

  async function loadBuiltInStory(url) {
    status('Cargando guion…');
    const response = await fetch(url);
    if (!response.ok) {
      throw Error(`No se pudo abrir el guion (${response.status}).`);
    }
    const data = await response.json();
    applyScript(data, data.title || url);
  }

  play.onclick = () => (running ? stop() : begin());
  $('#reset').onclick = () => {
    stop();
    jump(0);
  };
  seek.oninput = () => jump(Number(seek.value));
  voice.onchange = () => jump(t);

  storySelect.onchange = () => {
    loadBuiltInStory(storySelect.value).catch((e) => status(e.message));
  };

  scriptFile.onchange = async () => {
    const f = scriptFile.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const parsed = JSON.parse(text);
      applyScript(parsed, f.name);
    } catch (e) {
      status(`Guion JSON inválido (${f.name}): ${e.message}`);
    } finally {
      scriptFile.value = '';
    }
  };

  function resetAudio() {
    stop();
    source?.disconnect();
    source = null;
    if (audio) URL.revokeObjectURL(audio.src);
    audio = null;
    play.disabled = false;
    voice.disabled = !speech;
    voice.checked = !!speech;
    $('#export').disabled = true;
    jump(0);
    status('Voz aproximada por fragmento. Al retomar, la voz repite el fragmento actual.');
  }

  $('#clear').onclick = () => {
    file.value = '';
    resetAudio();
  };

  file.onchange = () => {
    const f = file.files[0];
    if (!f) return;
    resetAudio();
    const clip = new Audio(URL.createObjectURL(f));
    audio = clip;
    voice.checked = false;
    voice.disabled = true;
    play.disabled = true;
    status('Leyendo audio…');
    clip.onloadedmetadata = () => {
      if (audio !== clip) return;
      if (!Number.isFinite(clip.duration) || clip.duration <= 0) return clip.onerror();
      play.disabled = false;
      $('#export').disabled = !canRecord;
      jump(0);
      status(
        f.name +
          (canRecord
            ? ' · Listo para reproducir o exportar.'
            : ' · Exportación WebM no compatible con este navegador.')
      );
    };
    clip.onerror = () => {
      if (audio !== clip) return;
      if (recording) abortExport();
      resetAudio();
      status('El archivo no contiene audio reproducible.');
    };
  };

  function lock(on) {
    for (const el of document.querySelectorAll('button,input,select')) el.disabled = on;
    voice.disabled = on || !!audio || !speech;
    $('#export').disabled = !audio || !canRecord;
    $('#export').textContent = on ? 'Cancelar exportación' : 'Exportar WebM';
  }

  function abortExport() {
    if (!recording) return;
    const rec = recording;
    recording = null;
    stop();
    if (rec.state !== 'inactive') rec.stop();
    lock(false);
    status('Exportación cancelada.');
  }

  $('#export').onclick = async () => {
    if (recording) return abortExport();
    if (!script || !audio) return;
    stop();
    jump(0);
    let stream;
    try {
      ensureAudioGraph();
      stream = canvas.captureStream(30);
      stream.addTrack(destination.stream.getAudioTracks()[0].clone());
      const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks = [];
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onerror = () => {
        if (recording === rec) abortExport();
      };
      rec.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        if (recording !== rec) return;
        recording = null;
        lock(false);
        if (!chunks.length) return status('La grabación quedó vacía.');
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
        link.download = `${slugify(script.title)}.webm`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        status(`Exportación terminada (${slugify(script.title)}.webm). Revisá la descarga.`);
      };
      recording = rec;
      lock(true);
      rec.start(1000);
      status('Exportando en tiempo real. Mantené visible la pestaña.');
      await begin();
    } catch {
      stream?.getTracks().forEach((tr) => tr.stop());
      abortExport();
      status('No se pudo iniciar la exportación en este navegador.');
    }
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && recording) abortExport();
  });
  window.addEventListener('pagehide', () => {
    stop();
    abortExport();
  });

  // Allow deep-linking via ?story=viaje-montana.json if desired
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('story');
  if (requested && Array.from(storySelect.options).some((opt) => opt.value.endsWith(requested))) {
    const match = Array.from(storySelect.options).find((opt) => opt.value.endsWith(requested));
    if (match) storySelect.value = match.value;
  }

  await loadBuiltInStory(storySelect.value);
  voice.disabled = !speech;
  voice.checked = !!speech;
}

init().catch((e) => status(e.message));
