import {
  EMPTY_AUDIO_FRAME,
  SPECTRUM_BAND_COUNT,
  type AnalysisAvailability,
  type AudioAnalysisFrame,
} from '../types/audio';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

export interface AudioStatusEvent {
  status: PlaybackStatus;
  message: string;
  availability: AnalysisAvailability;
}

export interface AudioEngineCallbacks {
  onStatusChange?: (event: AudioStatusEvent) => void;
  onEnded?: () => void;
}

export interface PlaySourceOptions {
  url: string;
  label: string;
  isLiveStream?: boolean;
}

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private corsAudio: HTMLAudioElement;
  private fallbackAudio: HTMLAudioElement;
  private sourceNode: MediaElementAudioSourceNode | null = null;

  private activeElement: HTMLAudioElement;
  private availability: AnalysisAvailability = 'idle';
  private isLiveStream = false;
  private currentUrl: string | null = null;
  private currentLabel = '';
  private status: PlaybackStatus = 'idle';
  private callbacks: AudioEngineCallbacks;

  private freqData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(0));
  private timeData: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(0));

  // Exponential smoothing states to avoid jittery motion
  private smoothEnvelope = 0;
  private smoothBass = 0;
  private smoothMid = 0;
  private smoothTreble = 0;
  private smoothBands: number[] = new Array<number>(SPECTRUM_BAND_COUNT).fill(0);
  private silentFramesWhilePlaying = 0;
  private hasWarnedSilentCors = false;
  private playbackGeneration = 0;

  constructor(callbacks: AudioEngineCallbacks = {}) {
    this.callbacks = callbacks;

    this.corsAudio = new Audio();
    this.corsAudio.crossOrigin = 'anonymous';
    this.corsAudio.preload = 'auto';

    this.fallbackAudio = new Audio();
    this.fallbackAudio.preload = 'none';

    this.activeElement = this.corsAudio;
    this.bindAudioEvents(this.corsAudio, true);
    this.bindAudioEvents(this.fallbackAudio, false);
  }

  private bindAudioEvents(element: HTMLAudioElement, isCorsElement: boolean): void {
    element.addEventListener('playing', () => {
      if (this.activeElement !== element) return;
      this.silentFramesWhilePlaying = 0;
      this.hasWarnedSilentCors = false;
      this.status = 'playing';

      if (isCorsElement) {
        this.availability = 'realtime';
        this.emitStatus('playing', `Reproduciendo: ${this.currentLabel}`);
      } else {
        this.availability = 'unavailable-cors';
        this.emitStatus(
          'playing',
          `Reproduciendo ${this.currentLabel} sin análisis Web Audio (CORS bloqueado por el servidor: el baile reactivo no está disponible para esta emisora).`
        );
      }
    });

    element.addEventListener('pause', () => {
      if (this.activeElement !== element) return;
      if (element.ended || this.status === 'idle' || this.status === 'error') return;
      this.status = 'paused';
      this.emitStatus('paused', `En pausa: ${this.currentLabel}`);
    });

    element.addEventListener('waiting', () => {
      if (this.activeElement !== element) return;
      if (this.status === 'playing' || this.status === 'loading') {
        this.emitStatus('loading', `Almacenando en búfer: ${this.currentLabel}…`);
      }
    });

    element.addEventListener('ended', () => {
      if (this.activeElement !== element) return;
      this.status = 'ended';
      this.resetSmoothedMeters();
      this.emitStatus('ended', `Finalizado: ${this.currentLabel}`);
      this.callbacks.onEnded?.();
    });
  }

  private ensureWebAudioGraph(): void {
    if (!this.audioContext) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AudioCtx();
    }

    if (!this.analyser) {
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0.78;
      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.timeData = new Uint8Array(new ArrayBuffer(this.analyser.fftSize));
    }

    if (!this.sourceNode) {
      this.sourceNode = this.audioContext.createMediaElementSource(this.corsAudio);
      this.sourceNode.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);
    }
  }

  private emitStatus(status: PlaybackStatus, message: string): void {
    this.status = status;
    this.callbacks.onStatusChange?.({
      status,
      message,
      availability: this.availability,
    });
  }

  private resetSmoothedMeters(): void {
    this.smoothEnvelope = 0;
    this.smoothBass = 0;
    this.smoothMid = 0;
    this.smoothTreble = 0;
    this.smoothBands.fill(0);
    this.silentFramesWhilePlaying = 0;
  }

  public getStatus(): PlaybackStatus {
    return this.status;
  }

  public getCurrentTime(): number {
    return Number.isFinite(this.activeElement.currentTime) ? this.activeElement.currentTime : 0;
  }

  public getDuration(): number {
    return Number.isFinite(this.activeElement.duration) ? this.activeElement.duration : 0;
  }

  public isSameSource(url: string): boolean {
    return this.currentUrl === url;
  }

  public async playSource(options: PlaySourceOptions): Promise<boolean> {
    const generation = ++this.playbackGeneration;
    this.stopInternal(false);

    this.currentUrl = options.url;
    this.currentLabel = options.label;
    this.isLiveStream = Boolean(options.isLiveStream);
    this.availability = 'idle';
    this.emitStatus('loading', `Cargando audio: ${options.label}…`);

    this.ensureWebAudioGraph();
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }

    // Attempt 1: play with crossOrigin="anonymous" so Web Audio AnalyserNode can inspect frequencies
    this.activeElement = this.corsAudio;
    this.corsAudio.src = options.url;
    this.corsAudio.currentTime = 0;

    try {
      await this.corsAudio.play();
      if (generation !== this.playbackGeneration) {
        this.corsAudio.pause();
        return false;
      }
      return true;
    } catch (corsError) {
      if (generation !== this.playbackGeneration) {
        return false;
      }

      // If this is a remote live stream, CORS headers may block crossOrigin="anonymous"
      // while standard playback without CORS still works. Try fallback and report analysis limitation honestly.
      if (this.isLiveStream) {
        this.corsAudio.pause();
        this.corsAudio.removeAttribute('src');
        this.corsAudio.load();

        this.activeElement = this.fallbackAudio;
        this.fallbackAudio.src = options.url;

        try {
          await this.fallbackAudio.play();
          if (generation !== this.playbackGeneration) {
            this.fallbackAudio.pause();
            return false;
          }
          this.availability = 'unavailable-cors';
          return true;
        } catch (fallbackError) {
          const reason = fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
          this.availability = 'idle';
          this.emitStatus(
            'error',
            `No se pudo reproducir "${options.label}". El stream puede estar caído, bloqueado o en formato no compatible (${reason}).`
          );
          return false;
        }
      }

      const reason = corsError instanceof Error ? corsError.message : String(corsError);
      this.availability = 'idle';
      this.emitStatus('error', `Error al reproducir "${options.label}": ${reason}`);
      return false;
    }
  }

  public async resume(): Promise<boolean> {
    if (!this.currentUrl) return false;
    if (this.audioContext && this.audioContext.state === 'suspended') {
      await this.audioContext.resume();
    }
    try {
      await this.activeElement.play();
      return true;
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      this.emitStatus('error', `No se pudo reanudar el audio: ${reason}`);
      return false;
    }
  }

  public pause(): void {
    if (!this.activeElement.paused) {
      this.activeElement.pause();
    }
  }

  public stop(): void {
    this.playbackGeneration++;
    this.stopInternal(true);
  }

  private stopInternal(emitIdle: boolean): void {
    this.corsAudio.pause();
    this.fallbackAudio.pause();

    if (!this.isLiveStream) {
      try {
        this.corsAudio.currentTime = 0;
        this.fallbackAudio.currentTime = 0;
      } catch {
        // Ignore seek errors on unloaded media elements
      }
    } else {
      this.corsAudio.removeAttribute('src');
      this.corsAudio.load();
      this.fallbackAudio.removeAttribute('src');
      this.fallbackAudio.load();
    }

    this.resetSmoothedMeters();
    this.availability = 'idle';

    if (emitIdle) {
      this.currentUrl = null;
      this.emitStatus('idle', 'En reposo. Selecciona un modo y pulsa reproducir.');
    }
  }

  public sample(): AudioAnalysisFrame {
    const isPlaying = !this.activeElement.paused && !this.activeElement.ended && this.status === 'playing';

    if (!isPlaying) {
      this.smoothEnvelope *= 0.85;
      this.smoothBass *= 0.85;
      this.smoothMid *= 0.85;
      this.smoothTreble *= 0.85;
      for (let k = 0; k < this.smoothBands.length; k++) this.smoothBands[k] *= 0.85;
      return {
        ...EMPTY_AUDIO_FRAME,
        availability: this.availability,
      };
    }

    if (this.activeElement !== this.corsAudio || !this.analyser || !this.audioContext) {
      return {
        ...EMPTY_AUDIO_FRAME,
        isPlaying: true,
        hasReadableSignal: false,
        availability: 'unavailable-cors',
      };
    }

    this.analyser.getByteFrequencyData(this.freqData);
    this.analyser.getByteTimeDomainData(this.timeData);

    // Compute time-domain RMS for voice/overall envelope
    let sumSquares = 0;
    let maxDeviation = 0;
    for (let i = 0; i < this.timeData.length; i++) {
      const normalized = (this.timeData[i] - 128) / 128;
      sumSquares += normalized * normalized;
      const absDev = Math.abs(normalized);
      if (absDev > maxDeviation) maxDeviation = absDev;
    }
    const rms = Math.sqrt(sumSquares / Math.max(1, this.timeData.length));

    // Check whether the buffer is completely flat (e.g., CORS-tainted zeroed media output)
    let freqSum = 0;
    for (let i = 0; i < this.freqData.length; i++) {
      freqSum += this.freqData[i];
    }

    if (freqSum === 0 && maxDeviation < 0.001) {
      this.silentFramesWhilePlaying++;
    } else {
      this.silentFramesWhilePlaying = 0;
    }

    // If a live stream produces ~120 consecutive frames (~2s) of pure digital zeros, warn about CORS/silence
    if (this.isLiveStream && this.silentFramesWhilePlaying > 120) {
      if (!this.hasWarnedSilentCors) {
        this.hasWarnedSilentCors = true;
        this.availability = 'unavailable-cors';
        this.emitStatus(
          'playing',
          `Reproduciendo ${this.currentLabel}, pero el navegador devuelve silencio al analizador (restricción CORS o stream sin señal). El baile reactivo no está disponible.`
        );
      }
      return {
        ...EMPTY_AUDIO_FRAME,
        isPlaying: true,
        hasReadableSignal: false,
        availability: 'unavailable-cors',
      };
    }

    // Compute frequency band averages using real sampleRate and fftSize
    const binHz = this.audioContext.sampleRate / this.analyser.fftSize;
    const bassRaw = this.averageBand(20, 250, binHz);
    const midRaw = this.averageBand(250, 2000, binHz);
    const trebleRaw = this.averageBand(2000, 8000, binHz);
    const envRaw = Math.min(1, rms * 2.6);

    // Smooth values to keep avatar movement organic and non-jittery
    const alpha = 0.24;
    this.smoothEnvelope += (envRaw - this.smoothEnvelope) * alpha;
    this.smoothBass += (bassRaw - this.smoothBass) * alpha;
    this.smoothMid += (midRaw - this.smoothMid) * alpha;
    this.smoothTreble += (trebleRaw - this.smoothTreble) * alpha;

    const maxBin = Math.min(this.freqData.length - 1, 220);
    for (let k = 0; k < SPECTRUM_BAND_COUNT; k++) {
      const a = Math.max(1, Math.floor(Math.pow(maxBin, k / SPECTRUM_BAND_COUNT)));
      const b = Math.max(a + 1, Math.floor(Math.pow(maxBin, (k + 1) / SPECTRUM_BAND_COUNT)));
      let sum = 0;
      for (let i = a; i < b; i++) sum += this.freqData[i];
      const v = Math.min(1, sum / (b - a) / 210);
      this.smoothBands[k] = this.smoothBands[k] * 0.58 + v * 0.42;
    }

    return {
      envelope: this.smoothEnvelope,
      bass: this.smoothBass,
      mid: this.smoothMid,
      treble: this.smoothTreble,
      bands: this.smoothBands,
      isPlaying: true,
      hasReadableSignal: true,
      availability: 'realtime',
    };
  }

  private averageBand(minHz: number, maxHz: number, binHz: number): number {
    const startBin = Math.max(0, Math.floor(minHz / binHz));
    const endBin = Math.min(this.freqData.length - 1, Math.ceil(maxHz / binHz));
    if (endBin < startBin) return 0;

    let sum = 0;
    for (let i = startBin; i <= endBin; i++) {
      sum += this.freqData[i];
    }
    return sum / ((endBin - startBin + 1) * 255);
  }
}
