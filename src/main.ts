import './style.css';
import { AudioEngine, type AudioStatusEvent } from './audio/AudioEngine';
import { lookupStationInRadioBrowser } from './audio/radioCatalog';
import { AvatarController } from './avatar/AvatarController';
import { NARRATION_AUDIO_URL, narrationCueAt, NARRATION_TEST_TEXT } from './data/narrationFixture';
import { RADIO_STATIONS } from './data/radioStations';
import { AvatarScene } from './scene/AvatarScene';
import type { ActingDirection } from './types/acting';
import type { RadioStation } from './types/radio';

type AppMode = 'narration' | 'music';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemento DOM requerido no encontrado: #${id}`);
  return el as T;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function bootstrap(): void {
  const canvasContainer = byId<HTMLDivElement>('canvas-container');
  const pillState = byId<HTMLSpanElement>('pill-state');
  const pillEmotion = byId<HTMLSpanElement>('pill-emotion');
  const pillTier = byId<HTMLSpanElement>('pill-tier');
  const btnGenderMan = byId<HTMLButtonElement>('btn-gender-man');
  const btnGenderWoman = byId<HTMLButtonElement>('btn-gender-woman');
  const btnColorAustral = byId<HTMLButtonElement>('btn-color-austral');
  const btnColorChakra = byId<HTMLButtonElement>('btn-color-chakra');
  const statusBanner = byId<HTMLDivElement>('status-banner');

  const tabNarration = byId<HTMLButtonElement>('tab-narration');
  const tabMusic = byId<HTMLButtonElement>('tab-music');
  const panelNarration = byId<HTMLElement>('panel-narration');
  const panelMusic = byId<HTMLElement>('panel-music');

  const narrationQuote = byId<HTMLQuoteElement>('narration-text');
  const btnNarrationToggle = byId<HTMLButtonElement>('btn-narration-toggle');
  const btnNarrationStop = byId<HTMLButtonElement>('btn-narration-stop');
  const narrationProgressFill = byId<HTMLDivElement>('narration-progress-fill');
  const narrationCueLabel = byId<HTMLSpanElement>('narration-cue-label');
  const narrationTime = byId<HTMLSpanElement>('narration-time');
  const chkTtsCompanion = byId<HTMLInputElement>('chk-tts-companion');
  const inputCustomNarration = byId<HTMLInputElement>('input-custom-narration');
  const actingJsonPreview = byId<HTMLPreElement>('acting-json-preview');

  const stationListEl = byId<HTMLDivElement>('station-list');
  const inputStationUrl = byId<HTMLInputElement>('input-station-url');
  const btnResolveStation = byId<HTMLButtonElement>('btn-resolve-station');
  const stationSourceNote = byId<HTMLParagraphElement>('station-source-note');
  const btnMusicPlay = byId<HTMLButtonElement>('btn-music-play');
  const btnMusicPause = byId<HTMLButtonElement>('btn-music-pause');
  const btnMusicStop = byId<HTMLButtonElement>('btn-music-stop');

  const analysisBadge = byId<HTMLSpanElement>('analysis-badge');
  const meterEnvelope = byId<HTMLDivElement>('meter-envelope');
  const meterBass = byId<HTMLDivElement>('meter-bass');
  const meterMid = byId<HTMLDivElement>('meter-mid');
  const meterTreble = byId<HTMLDivElement>('meter-treble');

  narrationQuote.textContent = NARRATION_TEST_TEXT;

  // Clone station list so runtime catalog resolutions or manual WorldRadio URLs can update cleanly
  const stations: RadioStation[] = RADIO_STATIONS.map((s) => ({ ...s }));
  let selectedStationId = stations[1]?.id ?? stations[0].id;
  let activeMode: AppMode = 'narration';
  let narrationSourceUrl = NARRATION_AUDIO_URL;
  let narrationSourceLabel = 'Relato: La viajera en el claro';
  let customObjectUrl: string | null = null;
  let lastCueId: string | null = null;

  const scene = new AvatarScene(canvasContainer);
  const avatar = new AvatarController({ transitionDurationSec: 0.36 });

  function syncSilhouetteButtons(): void {
    const snap = avatar.getSnapshot();
    btnGenderMan.classList.toggle('is-active', snap.gender === 'man');
    btnGenderWoman.classList.toggle('is-active', snap.gender === 'woman');
    btnColorAustral.classList.toggle('is-active', snap.colorMode === 'austral');
    btnColorChakra.classList.toggle('is-active', snap.colorMode === 'chakra');
  }

  btnGenderMan.addEventListener('click', () => {
    avatar.setGender('man');
    syncSilhouetteButtons();
  });
  btnGenderWoman.addEventListener('click', () => {
    avatar.setGender('woman');
    syncSilhouetteButtons();
  });
  btnColorAustral.addEventListener('click', () => {
    avatar.setColorMode('austral');
    syncSilhouetteButtons();
  });
  btnColorChakra.addEventListener('click', () => {
    avatar.setColorMode('chakra');
    syncSilhouetteButtons();
  });
  syncSilhouetteButtons();

  function setStatusBanner(message: string, variant: 'idle' | 'loading' | 'playing' | 'paused' | 'warn' | 'error'): void {
    statusBanner.textContent = message;
    statusBanner.className = `status-banner status-${variant}`;
  }

  function stopTtsCompanion(): void {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function startTtsCompanion(): void {
    if (!chkTtsCompanion.checked || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(NARRATION_TEST_TEXT);
    utterance.lang = 'es-ES';
    utterance.rate = 0.94;
    window.speechSynthesis.speak(utterance);
  }

  function updateActingPreview(direction: ActingDirection): void {
    actingJsonPreview.textContent = JSON.stringify(direction, null, 2);
  }

  function syncNarrationControls(): void {
    const st = audioEngine.getStatus();
    const isNarrationSource = activeMode === 'narration' && audioEngine.isSameSource(narrationSourceUrl);

    if (isNarrationSource && st === 'playing') {
      btnNarrationToggle.textContent = '⏸ Pausar';
      btnNarrationStop.disabled = false;
    } else if (isNarrationSource && st === 'paused') {
      btnNarrationToggle.textContent = '▶ Reanudar relato';
      btnNarrationStop.disabled = false;
    } else {
      btnNarrationToggle.textContent = '▶ Reproducir relato';
      btnNarrationStop.disabled = true;
    }
  }

  function syncMusicControls(): void {
    const st = audioEngine.getStatus();
    const isMusicActive = activeMode === 'music' && (st === 'playing' || st === 'loading' || st === 'paused');

    btnMusicPlay.disabled = activeMode === 'music' && st === 'loading';
    btnMusicPause.disabled = !(activeMode === 'music' && st === 'playing');
    btnMusicStop.disabled = !isMusicActive;

    if (activeMode === 'music' && st === 'paused') {
      btnMusicPlay.textContent = '▶ Reanudar emisora';
    } else {
      btnMusicPlay.textContent = '▶ Reproducir emisora';
    }
  }

  const audioEngine = new AudioEngine({
    onStatusChange(event: AudioStatusEvent) {
      if (event.availability === 'unavailable-cors' && event.status === 'playing') {
        setStatusBanner(event.message, 'warn');
        avatar.resetToIdle();
      } else if (event.status === 'error') {
        setStatusBanner(event.message, 'error');
        avatar.resetToIdle();
      } else if (event.status === 'loading') {
        setStatusBanner(event.message, 'loading');
      } else if (event.status === 'playing') {
        setStatusBanner(event.message, 'playing');
      } else if (event.status === 'paused') {
        setStatusBanner(event.message, 'paused');
        avatar.resetToIdle();
      } else if (event.status === 'ended') {
        setStatusBanner('Relato finalizado. El avatar regresó a reposo.', 'idle');
      } else {
        setStatusBanner(event.message, 'idle');
      }

      syncNarrationControls();
      syncMusicControls();
    },
    onEnded() {
      stopTtsCompanion();
      lastCueId = null;
      avatar.resetToIdle();
      narrationCueLabel.textContent = 'Relato completado · En reposo';
      narrationProgressFill.style.width = '0%';
      syncNarrationControls();
      updateActingPreview(avatar.getSnapshot().direction);
    },
  });

  function getSelectedStation(): RadioStation {
    return stations.find((s) => s.id === selectedStationId) ?? stations[0];
  }

  function renderStations(): void {
    stationListEl.innerHTML = '';
    const selected = getSelectedStation();

    for (const station of stations) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `station-card${station.id === selected.id ? ' is-selected' : ''}`;
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', String(station.id === selected.id));

      const statusText = station.streamUrl ? 'URL lista para reproducir' : 'URL pendiente de WorldRadio / catálogo';

      card.innerHTML = `
        <div class="station-card-top">
          <span class="station-name">${station.name}</span>
          <span class="station-format">${station.formatLabel}</span>
        </div>
        <span class="station-meta">${statusText}</span>
      `;

      // Selecting a station NEVER auto-plays (explicit user gesture required)
      card.addEventListener('click', () => {
        selectedStationId = station.id;
        renderStations();
        setStatusBanner(
          `Emisora seleccionada: ${station.name} (${station.formatLabel}). Pulsa Reproducir para iniciar.`,
          'idle'
        );
      });

      stationListEl.appendChild(card);
    }

    inputStationUrl.value = selected.streamUrl ?? '';
    stationSourceNote.textContent = selected.sourceNote;
  }

  function switchMode(mode: AppMode): void {
    if (activeMode === mode) return;
    audioEngine.stop();
    stopTtsCompanion();
    avatar.resetToIdle();
    lastCueId = null;
    activeMode = mode;

    const isNarration = mode === 'narration';
    tabNarration.classList.toggle('is-active', isNarration);
    tabNarration.setAttribute('aria-selected', String(isNarration));
    tabMusic.classList.toggle('is-active', !isNarration);
    tabMusic.setAttribute('aria-selected', String(!isNarration));

    panelNarration.hidden = !isNarration;
    panelMusic.hidden = isNarration;

    narrationProgressFill.style.width = '0%';
    narrationCueLabel.textContent = 'Postura inicial: reposo';
    updateActingPreview(avatar.getSnapshot().direction);
    syncNarrationControls();
    syncMusicControls();
  }

  tabNarration.addEventListener('click', () => switchMode('narration'));
  tabMusic.addEventListener('click', () => switchMode('music'));

  // --- Modo Relato handlers ---
  btnNarrationToggle.addEventListener('click', async () => {
    const status = audioEngine.getStatus();
    const isSame = audioEngine.isSameSource(narrationSourceUrl);

    if (isSame && status === 'playing') {
      audioEngine.pause();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
      return;
    }

    if (isSame && status === 'paused') {
      const resumed = await audioEngine.resume();
      if (resumed && 'speechSynthesis' in window && chkTtsCompanion.checked) {
        window.speechSynthesis.resume();
      }
      return;
    }

    lastCueId = null;
    const started = await audioEngine.playSource({
      url: narrationSourceUrl,
      label: narrationSourceLabel,
      isLiveStream: false,
    });
    if (started) {
      startTtsCompanion();
    }
  });

  btnNarrationStop.addEventListener('click', () => {
    audioEngine.stop();
    stopTtsCompanion();
    avatar.resetToIdle();
    lastCueId = null;
    narrationProgressFill.style.width = '0%';
    narrationTime.textContent = customObjectUrl ? '0:00 / --:--' : '0:00 / 0:11';
    narrationCueLabel.textContent = 'Postura inicial: reposo';
    updateActingPreview(avatar.getSnapshot().direction);
    syncNarrationControls();
  });

  inputCustomNarration.addEventListener('change', () => {
    const file = inputCustomNarration.files?.[0];
    if (!file) return;
    audioEngine.stop();
    stopTtsCompanion();
    avatar.resetToIdle();
    if (customObjectUrl) {
      URL.revokeObjectURL(customObjectUrl);
    }
    customObjectUrl = URL.createObjectURL(file);
    narrationSourceUrl = customObjectUrl;
    lastCueId = null;
    chkTtsCompanion.checked = false;
    chkTtsCompanion.disabled = true;
    narrationQuote.textContent = file.name;
    narrationCueLabel.textContent = 'Voz local sin guion';
    narrationProgressFill.style.width = '0%';
    narrationTime.textContent = '0:00 / --:--';
    narrationSourceLabel = `Clip local: ${file.name}`;
    setStatusBanner(`Clip cargado: ${file.name}. Pulsa Reproducir relato para iniciar.`, 'idle');
    syncNarrationControls();
  });

  // --- Modo Música handlers ---
  inputStationUrl.addEventListener('input', () => {
    const station = getSelectedStation();
    const trimmed = inputStationUrl.value.trim();
    station.streamUrl = trimmed.length > 0 ? trimmed : null;
    // Update subtle metadata text without losing focus on input
    const selectedCardMeta = stationListEl.querySelector('.station-card.is-selected .station-meta');
    if (selectedCardMeta) {
      selectedCardMeta.textContent = station.streamUrl
        ? 'URL lista para reproducir'
        : 'URL pendiente de WorldRadio / catálogo';
    }
  });

  btnResolveStation.addEventListener('click', async () => {
    const station = getSelectedStation();
    const query = station.catalogSearchName ?? station.name;
    btnResolveStation.disabled = true;
    btnResolveStation.textContent = 'Buscando…';
    setStatusBanner(`Consultando directorio Radio Browser para "${query}"…`, 'loading');

    const resolved = await lookupStationInRadioBrowser(query);
    btnResolveStation.disabled = false;
    btnResolveStation.textContent = 'Buscar catálogo';

    if (resolved) {
      station.streamUrl = resolved.url;
      station.sourceNote = `Resuelto desde Radio Browser (${resolved.codec} ${resolved.bitrate}k): ${resolved.name}. Pulsa Reproducir para probar.`;
      renderStations();
      setStatusBanner(
        `URL encontrada para ${station.name}. Pulsa Reproducir emisora para iniciar.`,
        'idle'
      );
    } else {
      setStatusBanner(
        `No se encontró una URL activa para "${query}" en Radio Browser. Puedes pegar manualmente la URL del catálogo de WorldRadio.`,
        'warn'
      );
    }
  });

  btnMusicPlay.addEventListener('click', async () => {
    const station = getSelectedStation();
    if (!station.streamUrl) {
      setStatusBanner(
        `La emisora "${station.name}" aún no tiene URL de stream configurada. Usa "Buscar catálogo" o pega la URL exacta de WorldRadio.`,
        'warn'
      );
      return;
    }

    if (audioEngine.isSameSource(station.streamUrl) && audioEngine.getStatus() === 'paused') {
      const resumed = await audioEngine.resume();
      if (resumed) {
        avatar.setActingDirection({ emotion: 'joy', action: 'dance', energy: 0.78 });
        updateActingPreview(avatar.getSnapshot().direction);
      }
      return;
    }

    const started = await audioEngine.playSource({
      url: station.streamUrl,
      label: `${station.name} (${station.formatLabel})`,
      isLiveStream: true,
    });

    if (started) {
      avatar.setActingDirection({ emotion: 'joy', action: 'dance', energy: 0.78 });
      updateActingPreview(avatar.getSnapshot().direction);
    }
  });

  btnMusicPause.addEventListener('click', () => {
    audioEngine.pause();
    avatar.resetToIdle();
    updateActingPreview(avatar.getSnapshot().direction);
  });

  btnMusicStop.addEventListener('click', () => {
    audioEngine.stop();
    avatar.resetToIdle();
    updateActingPreview(avatar.getSnapshot().direction);
    syncMusicControls();
  });

  // Initial UI render
  renderStations();
  updateActingPreview(avatar.getSnapshot().direction);

  // --- Main animation loop ---
  let prevTimestamp = performance.now();

  function tick(now: number): void {
    const dt = (now - prevTimestamp) / 1000;
    prevTimestamp = now;

    const frame = audioEngine.sample();

    // Update acting direction cue during narration playback
    if (activeMode === 'narration' && audioEngine.getStatus() === 'playing') {
      const currentSec = audioEngine.getCurrentTime();
      const durationSec = audioEngine.getDuration();
      const pct = durationSec > 0 ? Math.min(100, (currentSec / durationSec) * 100) : 0;
      narrationProgressFill.style.width = `${pct.toFixed(1)}%`;
      narrationTime.textContent = `${formatSeconds(currentSec)} / ${formatSeconds(durationSec)}`;

      const cue = narrationCueAt(currentSec, narrationSourceUrl === NARRATION_AUDIO_URL);

      if (cue && cue.id !== lastCueId) {
        lastCueId = cue.id;
        avatar.setActingDirection(cue.direction);
        narrationCueLabel.textContent = `Dirección: ${cue.label}`;
        updateActingPreview(avatar.getSnapshot().direction);
      }
    }

    // In music mode, ensure avatar settles to idle if analysis becomes unavailable due to CORS
    if (activeMode === 'music' && frame.availability === 'unavailable-cors') {
      if (avatar.getSnapshot().state !== 'idle') {
        avatar.resetToIdle();
        updateActingPreview(avatar.getSnapshot().direction);
      }
    }

    avatar.update(dt, frame, activeMode === 'narration' && audioEngine.isSameSource(narrationSourceUrl));
    scene.updateAmbiance(dt, frame, activeMode === 'music');
    scene.render(avatar.getPose());

    // Update live telemetry pills & audio meters
    const snap = avatar.getSnapshot();
    pillState.textContent = `Estado: ${snap.state}`;
    pillEmotion.textContent = `Emoción: ${snap.direction.emotion}`;
    if (snap.state === 'dance' && frame.availability === 'realtime' && frame.isPlaying) {
      pillTier.hidden = false;
      pillTier.textContent = `Nivel baile: b${snap.danceTier}`;
    } else {
      pillTier.hidden = true;
    }

    if (frame.availability === 'unavailable-cors' && frame.isPlaying) {
      analysisBadge.textContent = 'No disponible (CORS)';
      analysisBadge.className = 'analysis-badge is-cors';
    } else if (frame.availability === 'realtime' && frame.isPlaying) {
      analysisBadge.textContent = 'Activo (tiempo real)';
      analysisBadge.className = 'analysis-badge is-live';
    } else {
      analysisBadge.textContent = 'Inactivo';
      analysisBadge.className = 'analysis-badge';
    }

    meterEnvelope.style.width = `${Math.round(frame.envelope * 100)}%`;
    meterBass.style.width = `${Math.round(frame.bass * 100)}%`;
    meterMid.style.width = `${Math.round(frame.mid * 100)}%`;
    meterTreble.style.width = `${Math.round(frame.treble * 100)}%`;

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

bootstrap();
