import {
  SAFE_REST_DIRECTION,
  normalizeActingDirection,
  resolveAvatarState,
  type ActingDirection,
  type AvatarState,
  type Emotion,
  type NormalizedActingResult,
} from '../types/acting';
import { EMPTY_AUDIO_FRAME, type AudioAnalysisFrame } from '../types/audio';

export type SilhouetteGender = 'man' | 'woman';
export type SilhouetteColorMode = 'austral' | 'chakra';

export interface AvatarControllerConfig {
  /** Configurable transition time constant in seconds for smooth pose blending */
  transitionDurationSec: number;
}

export interface SilhouettePoseState {
  gender: SilhouetteGender;
  colorMode: SilhouetteColorMode;
  /** Left arm opening outward from torso side in [0.12, 0.98] (never crosses inward) */
  armL: number;
  /** Right arm opening outward from torso side in [0.12, 0.98] (never crosses inward) */
  armR: number;
  /** Stance opening in [0.14, 0.72] */
  legs: number;
  /** Horizontal groove sway in [-0.14, 0.14] */
  swayX: number;
  /** Vertical bounce offset in [0, 0.12] */
  bobY: number;
  /** Gentle upper-body lean in radians */
  lean: number;
  /** Breathing expansion */
  breath: number;
  /** Active chakra index (0..6) or null for the 3-color Austral palette */
  chakra: number | null;
  /** Contour wave intensity */
  wave: number;
  /** Neon glow multiplier */
  glow: number;
  /** Elapsed time in seconds */
  time: number;
}

export interface AvatarSnapshot {
  state: AvatarState;
  direction: ActingDirection;
  danceTier: 0 | 1 | 2 | 3;
  gender: SilhouetteGender;
  colorMode: SilhouetteColorMode;
}

const EMOTION_CHAKRA: Record<Emotion, number> = {
  calm: 3,      // Corazón · verde
  joy: 2,       // Plexo solar · amarillo
  tension: 0,   // Raíz · rojo
  surprise: 4,  // Garganta · azul/celeste
  sadness: 5,   // Tercer ojo · índigo
};

const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

/**
 * Controlador de postura y reactividad para el bailarín de siluetas Pulso Austral.
 * Sin cara, ojos ni boca: toda la expresividad vive en la silueta luminosa,
 * sus brazos abiertos hacia los costados (nunca cruzados sobre el torso) y el pulso del audio.
 */
export class AvatarController {
  private transitionDurationSec: number;
  private direction: ActingDirection = { ...SAFE_REST_DIRECTION };
  private targetState: AvatarState = 'idle';

  private gender: SilhouetteGender = 'man';
  private colorMode: SilhouetteColorMode = 'austral';

  private elapsedSec = 0;
  private dancePhase = 0;
  private danceTier: 0 | 1 | 2 | 3 = 0;
  private smoothedAudioEnergy = 0;

  private armL = 0.16;
  private armR = 0.16;
  private legs = 0.18;
  private swayX = 0;
  private bobY = 0;
  private lean = 0;
  private chakraBlend = 3;
  private wave = 0.28;
  private glow = 0.95;

  constructor(config: Partial<AvatarControllerConfig> = {}) {
    this.transitionDurationSec = Math.max(0.08, config.transitionDurationSec ?? 0.35);
  }

  public setTransitionDuration(seconds: number): void {
    this.transitionDurationSec = Math.max(0.08, seconds);
  }

  public setGender(gender: SilhouetteGender): void {
    this.gender = gender;
  }

  public setColorMode(mode: SilhouetteColorMode): void {
    this.colorMode = mode;
  }

  public setActingDirection(rawInput: unknown): NormalizedActingResult {
    const result = normalizeActingDirection(rawInput);
    this.direction = result.direction;
    this.targetState = resolveAvatarState(this.direction);
    return result;
  }

  public resetToIdle(): void {
    this.direction = { ...SAFE_REST_DIRECTION };
    this.targetState = 'idle';
    this.danceTier = 0;
  }

  public getSnapshot(): AvatarSnapshot {
    return {
      state: this.targetState,
      direction: { ...this.direction },
      danceTier: this.danceTier,
      gender: this.gender,
      colorMode: this.colorMode,
    };
  }

  public getPose(): SilhouettePoseState {
    return {
      gender: this.gender,
      colorMode: this.colorMode,
      armL: this.armL,
      armR: this.armR,
      legs: this.legs,
      swayX: this.swayX,
      bobY: this.bobY,
      lean: this.lean,
      breath: Math.sin(this.elapsedSec * 1.85) * 0.012,
      chakra: this.colorMode === 'chakra' ? this.chakraBlend : null,
      wave: this.wave,
      glow: this.glow,
      time: this.elapsedSec,
    };
  }

  public update(dt: number, audio: AudioAnalysisFrame = EMPTY_AUDIO_FRAME, narrating = false): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    this.elapsedSec += safeDt;

    const blend = 1 - Math.exp(-safeDt / (this.transitionDurationSec * 0.42));

    const canAnalyze = audio.isPlaying && audio.availability === 'realtime' && audio.hasReadableSignal;
    const envelope = canAnalyze ? audio.envelope : 0;
    const bass = canAnalyze ? audio.bass : 0;
    const mid = canAnalyze ? audio.mid : 0;
    const treble = canAnalyze ? audio.treble : 0;

    const rawMusicEnergy = bass * 0.48 + mid * 0.34 + treble * 0.18;
    this.smoothedAudioEnergy += (rawMusicEnergy - this.smoothedAudioEnergy) * Math.min(1, safeDt * 6);

    // If audio stops or CORS blocks analysis during dance mode, settle calmly to idle (no fake timer dance)
    const effectiveState: AvatarState =
      this.targetState === 'dance' && !canAnalyze ? 'idle' : this.targetState;

    if (effectiveState === 'dance') {
      if (this.smoothedAudioEnergy > 0.52) this.danceTier = 3;
      else if (this.smoothedAudioEnergy > 0.33) this.danceTier = 2;
      else if (this.smoothedAudioEnergy > 0.16) this.danceTier = 1;
      else this.danceTier = 0;

      const tempoRate = 2.4 + this.danceTier * 0.85 + bass * 2.2;
      this.dancePhase += safeDt * tempoRate;
    } else {
      this.danceTier = 0;
    }

    let targetArmL = 0.16;
    let targetArmR = 0.16;
    let targetLegs = 0.18;
    let targetSwayX = 0;
    let targetBobY = 0;
    let targetLean = 0;
    let targetWave = 0.26;
    let targetGlow = 0.94;
    let targetChakra = EMOTION_CHAKRA[this.direction.emotion];

    const t = this.elapsedSec;
    const energyBias = this.direction.energy;

    if (effectiveState === 'dance') {
      const p = this.dancePhase;
      const tierFactor = 0.35 + this.danceTier * 0.22;
      const groove = Math.sin(p);
      const halfGroove = Math.sin(p * 0.5);
      const lift = Math.abs(Math.sin(p));

      // Brazos siempre alejados hacia los costados (entre 0.20 y 0.96): jamás se cruzan hacia el torso.
      const baseArm = 0.26 + this.danceTier * 0.14 + bass * 0.18;
      const altWave = (0.14 + this.danceTier * 0.08 + mid * 0.18) * groove;
      const highLift = (this.danceTier >= 2 ? 0.12 : 0.04) * treble * Math.cos(p * 2);

      targetArmL = clamp(baseArm + altWave + highLift, 0.18, 0.96);
      targetArmR = clamp(baseArm - altWave + highLift, 0.18, 0.96);

      targetLegs = clamp(0.2 + this.danceTier * 0.09 + bass * 0.24 + lift * 0.08, 0.18, 0.68);
      targetSwayX = clamp(halfGroove * (0.04 + tierFactor * 0.06), -0.12, 0.12);
      targetBobY = clamp((lift * 0.04 + bass * 0.065) * tierFactor, 0, 0.12);
      targetLean = clamp(halfGroove * (0.04 + tierFactor * 0.05), -0.1, 0.1);
      targetWave = 0.36 + this.smoothedAudioEnergy * 0.55 + bass * 0.25;
      targetGlow = 1.0 + this.smoothedAudioEnergy * 0.45 + bass * 0.2;

      // En modo chakra durante el baile, recorre suavemente los chakras al ritmo de la música.
      targetChakra = (3 + 2.6 * Math.sin(p * 0.18) + bass * 1.1) % 6.99;
    } else if (effectiveState === 'speaking' || (narrating && canAnalyze)) {
      const voice = Math.max(envelope, mid * 0.85);
      const gesture = Math.sin(t * 2.2) * (0.06 + voice * 0.16);
      const open = 0.22 + voice * (0.28 + energyBias * 0.14);

      targetArmL = clamp(open + gesture, 0.15, 0.72);
      targetArmR = clamp(open - gesture, 0.15, 0.72);
      targetLegs = clamp(0.18 + voice * 0.08, 0.16, 0.35);
      targetSwayX = Math.sin(t * 1.1) * 0.015;
      targetBobY = voice * 0.025;
      targetLean = Math.sin(t * 1.4) * 0.02;
      targetWave = 0.28 + voice * 0.62;
      targetGlow = 0.96 + voice * 0.42;
    } else if (effectiveState === 'attentive') {
      const voice = canAnalyze ? envelope : 0;
      targetArmL = clamp(0.26 + voice * 0.18 + Math.sin(t * 1.4) * 0.04, 0.16, 0.6);
      targetArmR = clamp(0.32 + voice * 0.18 - Math.sin(t * 1.4) * 0.04, 0.16, 0.6);
      targetLegs = 0.24;
      targetLean = Math.sin(t * 0.9) * 0.035;
      targetWave = 0.3 + voice * 0.45;
      targetGlow = 1.0 + voice * 0.3;
    } else if (effectiveState === 'cautious') {
      const voice = canAnalyze ? envelope : 0;
      targetArmL = clamp(0.36 + voice * 0.2, 0.2, 0.68);
      targetArmR = clamp(0.36 + voice * 0.2, 0.2, 0.68);
      targetLegs = 0.34;
      targetBobY = Math.abs(Math.sin(t * 2.6)) * 0.015;
      targetWave = 0.36 + voice * 0.5;
      targetGlow = 1.05 + voice * 0.35;
    } else {
      // Reposo calmo con respiración suave y brazos relajados a los costados.
      const idleBreath = Math.sin(t * 1.6) * 0.025;
      targetArmL = 0.15 + idleBreath;
      targetArmR = 0.15 + idleBreath;
      targetLegs = 0.18;
      targetSwayX = Math.sin(t * 0.7) * 0.008;
      targetBobY = 0;
      targetLean = 0;
      targetWave = 0.24;
      targetGlow = 0.92;
    }

    this.armL = lerp(this.armL, targetArmL, blend);
    this.armR = lerp(this.armR, targetArmR, blend);
    this.legs = lerp(this.legs, targetLegs, blend);
    this.swayX = lerp(this.swayX, targetSwayX, blend);
    this.bobY = lerp(this.bobY, targetBobY, blend);
    this.lean = lerp(this.lean, targetLean, blend);
    this.wave = lerp(this.wave, targetWave, blend);
    this.glow = lerp(this.glow, targetGlow, blend);
    this.chakraBlend = lerp(this.chakraBlend, clamp(targetChakra, 0, 6), Math.min(1, safeDt * 2.5));
  }
}
