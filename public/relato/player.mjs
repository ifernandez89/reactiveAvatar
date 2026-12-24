import { validateEpisode } from './episodio.mjs';
import { prepareSpokenText, validate } from './timeline.mjs';
import { draw } from './scene.mjs?arte=3';
import { narrationVoice } from './voice.mjs';
import { assemble } from './producer.mjs';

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
const narrationRate = 1.07;
const clockRate = () => voice.checked && speech ? narrationRate : 1;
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

  $('#cc').onchange = () => paint();
  function paint() {
    if (!script) return;
    const preview = script.fullCanvas && script.entities[0]?.type !== 'pulse' && !running && t === 0;
    const i = draw(ctx, script, preview ? 1 : t, audioLevels(), { subtitles: !script.fullCanvas });
    if (script.reviewPanel === '#ep6-review' && $('#cc').checked) {
      const caption = script.captions?.find(c => c.start <= t && t < c.end);
      if (caption) {
        ctx.save();
        ctx.fillStyle = 'rgba(3,9,22,.9)';
        ctx.fillRect(80, 599, 1120, 104);
        ctx.fillStyle = '#fff';
        ctx.font = '32px system-ui';
        ctx.textAlign = 'center';
        caption.text.split(/\r?\n/).forEach((line, n) => ctx.fillText(line, 640, 642 + n * 40, 1080));
        ctx.restore();
      }
    }
    seek.value = t;
    $('time').textContent = clock((t / script.duration) * duration()) + ' / ' + clock(duration());
    if (i === last) return;
    last = i;
    buttons.forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
    if (running && !audio && voice.checked && speech && t < script.duration) {
      let chosen;
      try {
        chosen = narrationVoice(speech.getVoices(), window.localStorage);
      } catch {
        status('No se pudo conservar la voz. Habilitá el almacenamiento local para narrar.');
        stop();
        return;
      }
      if (!chosen) {
        status('Voz no disponible. Volvé a intentar cuando se cargue o usá subtítulos.');
        stop();
        return;
      }
      $('#voice-name').textContent = chosen.name;
      if (speech.speaking || speech.pending) speech.cancel();
      const token = ++speechToken;
      speechBusy = true;
      speechHoldUntil = 0;
      speechStartedAt = performance.now();
      const u = new SpeechSynthesisUtterance(prepareSpokenText(script.cues[i]));
      u.voice = chosen;
      u.lang = chosen.lang;
      u.rate = narrationRate;
      u.onend = () => {
        if (token !== speechToken) return;
        speechBusy = false;
        // Breve pausa respiratoria para que no se corte la última sílaba antes del siguiente fragmento.
        speechHoldUntil = performance.now() + 300;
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
      const rate = clockRate();
      let nextT = (now - start) * rate / 1000;
      const waitingVoice =
        voice.checked &&
        speech &&
        ((speechBusy && now - speechStartedAt < 30000) || now < speechHoldUntil);
      if (waitingVoice && last >= 0) {
        const boundary = last + 1 < script.cues.length ? script.cues[last + 1].at : script.duration;
        const limit = Math.max(script.cues[last].at, boundary - 0.04);
        if (nextT >= limit) {
          nextT = limit;
          start = now - nextT * 1000 / rate;
        }
      }
      t = Math.min(script.duration, nextT);
    }
    paint();
    if (!running) return;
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
    start = performance.now() - t * 1000 / clockRate();
    paint();
  }

  async function begin() {
    if (!script) return;
    if (t >= script.duration) jump(0);
    start = performance.now() - t * 1000 / clockRate();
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
    const validated = rawScript.fullCanvas ? validateEpisode(rawScript) : validate(rawScript);
    $('#readings').hidden = true;
    if (audio) resetAudio();
    $('#approved').checked = false;
    $('#review').replaceChildren();
    $('#editor').replaceChildren(...validated.cues.map((cue,i) => {
      const row = document.createElement('label');
      row.textContent = (i+1) + ' · ' + cue.label;
      const input = document.createElement('textarea');
      input.style.cssText = 'display:block;width:98%;margin:6px 0 16px;padding:8px';
      input.rows = 4;
      input.value = cue.text;
      input.oninput = () => { $('#approved').checked = false; };
      row.append(input);
      return row;
    }));
    script = validated;
    $('#ep2-review').hidden = script.reviewPanel !== '#ep2-review';
    $('#ep3-review').hidden = script.reviewPanel !== '#ep3-review';
    $('#ep4-review').hidden = script.reviewPanel !== '#ep4-review';
    $('#ep5-review').hidden = script.reviewPanel !== '#ep5-review';
    $('#ep6-review').hidden = script.reviewPanel !== '#ep6-review';
    $('#ep6-cc').hidden = $('#ep6-review').hidden;
    canvas.setAttribute('aria-label', script.title);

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

  const NARRATED_EPISODES = {
    './ep2-pulso.json': { mp3: './ep2-pulso.mp3', fileName: 'Tomás · Episodio 02.mp3', panel: '#ep2-review' },
    './ep3-pulso.json': { mp3: './ep3-pulso.mp3', fileName: 'Tomás · Episodio 03.mp3', panel: '#ep3-review' },
    './ep4-pulso.json': { mp3: './ep4-pulso.mp3', fileName: 'Tomás · Episodio 04.mp3', panel: '#ep4-review' },
    './ep6-pulso.json': { mp3: './ep6-pulso.mp3', fileName: 'Tomás · Episodio 06.mp3', panel: '#ep6-review' },
    './ep5-pulso.json': { mp3: './ep5-pulso.mp3', fileName: 'Tomás · Episodio 05.mp3', panel: '#ep5-review' },
  };
  let storyRequest = 0;
  async function loadBuiltInStory(url) {
    const request = ++storyRequest;
    status('Cargando guion…');
    const response = await fetch(url, {cache:'no-cache'});
    if (!response.ok) {
      throw Error(`No se pudo abrir el guion (${response.status}).`);
    }
    const data = await response.json();
    if (request !== storyRequest) return;
    const narrated = NARRATED_EPISODES[url] || null;
    if (narrated) {
      data.fullCanvas = true;
      data.reviewPanel = narrated.panel;
    }
    applyScript(data, data.title || url);
    $('#readings').hidden = !url.endsWith('el-ser-uno-libro-1.json');
    if (narrated) {
      const current = script;
      play.disabled = true;
      status('Cargando narración de Tomás…');
      try {
        const response = await fetch(narrated.mp3, {cache:'no-cache'});
        if (!response.ok) throw Error('No se pudo cargar la narración.');
        const blob = await response.blob();
        if (current === script && request === storyRequest) {
          loadAudio(new File([blob], narrated.fileName, {type:'audio/mpeg'}));
        }
      } catch (error) {
        if (current === script) {
          play.disabled = false;
          status('Narración no disponible. Podés usar la voz del navegador.');
        }
      }
    }
  }

  for (const button of document.querySelectorAll('#readings button')) {
    button.onclick = () => jump(Number(button.dataset.at));
  }
  for (const button of document.querySelectorAll('#ep2-review button, #ep3-review button, #ep4-review button, #ep5-review button, #ep6-review button')) {
    button.onclick = () => jump(script.cues[Number(button.dataset.cue) - 1].at);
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

  function edited() {
    const copy = structuredClone(script);
    $('#editor').querySelectorAll('textarea').forEach((input,i) => {
      const cue = copy.cues[i];
      if (cue.text !== input.value.trim()) {
        cue.text = input.value.trim();
        delete cue.spoken;
      }
    });
    return validate(copy);
  }

  for (const action of ['apply','save','request']) {
    $('#' + action).onclick = () => {
      try {
        const draft = edited();
        if (action === 'apply') return applyScript(draft, 'Edición local');
        let payload = draft;
        if (action === 'request') {
          if (draft.version !== 2) throw Error('Producer requiere guion v2');
          const selected = speech && narrationVoice(speech.getVoices(),localStorage);
          if (!selected) throw Error('Voz no disponible');
          for (const cue of draft.cues) cue.spoken = prepareSpokenText(cue);
          payload = {script:draft, voiceURI:selected.voiceURI, approveNarration:true};
        }
        const a = document.createElement('a');
        // La solicitud incluye todas las pistas y el texto hablado. Evitar inflarla con sangrías.
        const json = JSON.stringify(payload,null,action === 'request' ? 0 : 2);
        a.href = URL.createObjectURL(new Blob([json],{type:'application/json'}));
        a.download = slugify(draft.title) + '-' + action + '.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href),60000);
      } catch (e) { status(e.message); }
    };
  }

  scriptFile.onchange = async () => {
    const f = scriptFile.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      const parsed = JSON.parse(text);
      if (parsed.clips) {
        const selected = speech && narrationVoice(speech.getVoices(),localStorage);
        if (!selected || selected.voiceURI !== parsed.voiceURI) throw Error('La voz no coincide');
        const mix = assemble(parsed);
        applyScript(mix.script,f.name);
        loadAudio(new File([mix.audio],'JarBees.wav',{type:'audio/wav'}));
        $('#review').innerText = parsed.voice + '\n' + parsed.clips.map((c,i) =>
          (i+1) + (c.review ? ' · Revisar · ' : ' · ') + c.transcript).join('\n');
      } else applyScript(parsed, f.name);
    } catch (e) {
      status(`Guion JSON inválido (${f.name}): ${e.message}`);
    } finally {
      scriptFile.value = '';
    }
  };

  function resetAudio() {
    $('#approved').checked = false;
    $('#review').replaceChildren();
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
    loadAudio(f);
  };

  function loadAudio(f) {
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
    for (const el of document.querySelectorAll('button,input,select,textarea')) el.disabled = on;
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
    if (!$('#approved').checked) return status('Primero aprobá el montaje y su audio.');
    if ([...$('#editor').querySelectorAll('textarea')].some((v,i) => v.value !== script.cues[i].text))
      return status('Hay cambios pendientes en el guion.');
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
  const position = Number(params.get('t'));
  if (position > 0 && position < script.duration) jump(position);
  voice.disabled = !speech;
  voice.checked = !!speech;
}

init().catch((e) => status(e.message));
