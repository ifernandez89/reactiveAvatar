import * as THREE from 'three';
import {
  SAFE_REST_DIRECTION,
  normalizeActingDirection,
  resolveAvatarState,
  type ActingDirection,
  type AvatarState,
  type NormalizedActingResult,
} from '../types/acting';
import { EMPTY_AUDIO_FRAME, type AudioAnalysisFrame } from '../types/audio';
import type { HumanoidBoneName, HumanoidRig } from './HumanoidSkeleton';
import { BASE_STATE_POSES, EMOTION_VISUALS, getBoneTarget } from './poses';

export interface AvatarControllerConfig {
  /** Configurable transition time constant in seconds for smooth pose blending */
  transitionDurationSec: number;
}

export interface AvatarSnapshot {
  state: AvatarState;
  direction: ActingDirection;
  danceTier: 0 | 1 | 2 | 3;
}

const ALL_BONES: HumanoidBoneName[] = [
  'Hips',
  'Spine',
  'Chest',
  'Neck',
  'Head',
  'LeftShoulder',
  'LeftUpperArm',
  'LeftLowerArm',
  'RightShoulder',
  'RightUpperArm',
  'RightLowerArm',
  'LeftUpperLeg',
  'LeftLowerLeg',
  'RightUpperLeg',
  'RightLowerLeg',
];

export class AvatarController {
  private readonly rig: HumanoidRig;
  private transitionDurationSec: number;

  private direction: ActingDirection = { ...SAFE_REST_DIRECTION };
  private targetState: AvatarState = 'idle';
  private elapsedSec = 0;
  private dancePhase = 0;
  private danceTier: 0 | 1 | 2 | 3 = 0;
  private smoothedAudioEnergy = 0;
  private currentColor = new THREE.Color(EMOTION_VISUALS.calm.accentHex);
  private currentEmissive = new THREE.Color(EMOTION_VISUALS.calm.emissiveHex);

  constructor(rig: HumanoidRig, config: Partial<AvatarControllerConfig> = {}) {
    this.rig = rig;
    this.transitionDurationSec = Math.max(0.08, config.transitionDurationSec ?? 0.35);
    this.applyImmediatePose('idle');
  }

  public setTransitionDuration(seconds: number): void {
    this.transitionDurationSec = Math.max(0.08, seconds);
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
    };
  }

  private applyImmediatePose(state: AvatarState): void {
    const pose = BASE_STATE_POSES[state];
    this.rig.bones.Hips.position.y = this.rig.baseHipsY + pose.hipsOffsetY;
    for (const boneName of ALL_BONES) {
      const target = getBoneTarget(pose, boneName);
      this.rig.bones[boneName].rotation.set(target.x, target.y, target.z);
    }
  }

  public update(dt: number, audio: AudioAnalysisFrame = EMPTY_AUDIO_FRAME, narrating = false): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    this.elapsedSec += safeDt;

    // Exponential smoothing factor from configurable transition duration
    const blend = 1 - Math.exp(-safeDt / (this.transitionDurationSec * 0.42));

    // Only react to real analyzed audio when playing and readable
    const canAnalyze = audio.isPlaying && audio.availability === 'realtime' && audio.hasReadableSignal;
    const envelope = canAnalyze ? audio.envelope : 0;
    const bass = canAnalyze ? audio.bass : 0;
    const mid = canAnalyze ? audio.mid : 0;
    const treble = canAnalyze ? audio.treble : 0;

    // Smooth energy for dance tier selection (inspired by LHDance b0/b1/b2/b3 intensity levels)
    const rawMusicEnergy = bass * 0.48 + mid * 0.34 + treble * 0.18;
    this.smoothedAudioEnergy += (rawMusicEnergy - this.smoothedAudioEnergy) * Math.min(1, safeDt * 6);

    // If audio is paused or stopped while in dance mode, smoothly settle back to idle
    const effectiveState: AvatarState =
      this.targetState === 'dance' && !canAnalyze ? 'idle' : this.targetState;

    if (effectiveState === 'dance') {
      if (this.smoothedAudioEnergy > 0.52) {
        this.danceTier = 3;
      } else if (this.smoothedAudioEnergy > 0.3) {
        this.danceTier = 2;
      } else if (this.smoothedAudioEnergy > 0.12) {
        this.danceTier = 1;
      } else {
        this.danceTier = 0;
      }
      // Advance dance phase modulated by rhythmic energy
      const tempoFactor = 2.6 + bass * 4.4 + this.danceTier * 0.55;
      this.dancePhase += safeDt * tempoFactor;
    } else {
      this.danceTier = 0;
    }

    const basePose = BASE_STATE_POSES[effectiveState];
    const t = this.elapsedSec;
    const energy = this.direction.energy;

    // Gentle idle breathing always active, slightly deeper in calm/idle
    const breath = Math.sin(t * 1.9) * 0.018;
    let hipsOffsetY = basePose.hipsOffsetY + breath * 0.35;

    // Build additive procedural motion per bone
    const add: Partial<Record<HumanoidBoneName, { x: number; y: number; z: number }>> = {};
    const addRot = (bone: HumanoidBoneName, x: number, y: number, z: number) => {
      const curr = add[bone] ?? { x: 0, y: 0, z: 0 };
      curr.x += x;
      curr.y += y;
      curr.z += z;
      add[bone] = curr;
    };

    // Subtle idle micro-life (inspired by LHDance bbored variations)
    addRot('Chest', breath, 0, 0);
    addRot('LeftShoulder', 0, 0, breath * 0.8);
    addRot('RightShoulder', 0, 0, -breath * 0.8);

    if (effectiveState === 'idle') {
      const slowSway = Math.sin(t * 0.65);
      addRot('Hips', 0, slowSway * 0.03, slowSway * 0.012);
      addRot('Head', Math.sin(t * 0.9) * 0.03, Math.sin(t * 0.45) * 0.07, 0);
    } else if (effectiveState === 'speaking') {
      // Narration cadence driven by smoothed audio envelope
      const voiceDrive = Math.min(1, envelope * 1.9) * (0.45 + energy * 0.75);
      const gestureWave = Math.sin(t * 3.8);
      const secondaryWave = Math.cos(t * 2.5);

      addRot('Head', -voiceDrive * 0.14 + Math.sin(t * 2.1) * 0.04, secondaryWave * 0.09 * (0.4 + voiceDrive), gestureWave * 0.04);
      addRot('Chest', voiceDrive * 0.05, gestureWave * 0.04, 0);
      addRot('LeftUpperArm', -voiceDrive * 0.24 + gestureWave * 0.09 * voiceDrive, 0, voiceDrive * 0.12);
      addRot('LeftLowerArm', -voiceDrive * 0.28, 0, -gestureWave * 0.08 * voiceDrive);
      addRot('RightUpperArm', -voiceDrive * 0.28 - gestureWave * 0.1 * voiceDrive, 0, -voiceDrive * 0.14);
      addRot('RightLowerArm', -voiceDrive * 0.32, 0, gestureWave * 0.09 * voiceDrive);
    } else if (effectiveState === 'attentive') {
      // Listening / alert scan (inspired by LHDance blisten)
      const scan = Math.sin(t * 1.15);
      const voiceLift = envelope * 0.9 * (0.4 + energy * 0.7);
      addRot('Head', -0.03 - voiceLift * 0.08, scan * 0.24, scan * 0.06);
      addRot('Neck', 0, scan * 0.1, 0);
      addRot('Chest', 0.02 + voiceLift * 0.04, scan * 0.06, 0);
      addRot('LeftUpperArm', -voiceLift * 0.16, 0, voiceLift * 0.07);
      addRot('RightUpperArm', -voiceLift * 0.18, 0, -voiceLift * 0.07);
    } else if (effectiveState === 'cautious') {
      // Tense / cautious look-around during narrative tension
      const tenseScan = Math.sin(t * 1.75);
      const voiceTension = Math.min(1, envelope * 1.8) * (0.5 + energy * 0.6);
      hipsOffsetY -= voiceTension * 0.018;
      addRot('Head', -0.05 + Math.sin(t * 3.1) * 0.03 * voiceTension, tenseScan * 0.3, -tenseScan * 0.05);
      addRot('Spine', 0.03 + voiceTension * 0.04, -tenseScan * 0.06, 0);
      addRot('LeftShoulder', 0.05 * voiceTension, 0, 0.06 * voiceTension);
      addRot('RightShoulder', 0.05 * voiceTension, 0, -0.06 * voiceTension);
      addRot('LeftUpperArm', -0.1 * voiceTension, 0, 0.06);
      addRot('RightUpperArm', -0.1 * voiceTension, 0, -0.06);
    } else if (effectiveState === 'dance') {
      // Music dance mode: bass -> bounce/hips, mid -> arms/torso groove, treble -> head/wrist accents
      const p = this.dancePhase;
      const bounce = Math.abs(Math.sin(p)) * (0.04 + bass * 0.11);
      const sway = Math.sin(p * 0.5);
      const armGroove = Math.sin(p);
      const trebleAccent = Math.sin(p * 2.0) * treble;

      const tierScale = 0.55 + this.danceTier * 0.24;
      hipsOffsetY -= bounce * tierScale;

      addRot('Hips', bass * 0.08, sway * (0.14 + bass * 0.22) * tierScale, sway * (0.06 + bass * 0.09));
      addRot('Spine', bass * 0.09, -sway * 0.12 * tierScale, -sway * (0.05 + mid * 0.08));
      addRot('Chest', -bass * 0.06, sway * (0.12 + mid * 0.16), sway * 0.04);
      addRot(
        'Head',
        Math.sin(p) * (0.06 + bass * 0.16 + treble * 0.08),
        sway * (0.1 + treble * 0.16),
        trebleAccent * 0.18
      );

      // Arms driven primarily by mid frequencies + treble accents
      const midDrive = (0.22 + mid * 0.72) * tierScale;
      addRot('LeftShoulder', 0, 0, Math.max(0, armGroove) * 0.18 * midDrive);
      addRot('RightShoulder', 0, 0, -Math.max(0, -armGroove) * 0.18 * midDrive);

      addRot(
        'LeftUpperArm',
        -armGroove * 0.42 * midDrive - bass * 0.25,
        sway * 0.16 * midDrive,
        0.15 + Math.abs(armGroove) * 0.32 * midDrive
      );
      addRot('LeftLowerArm', -0.25 * midDrive + trebleAccent * 0.42, 0, -0.18 * midDrive);

      addRot(
        'RightUpperArm',
        armGroove * 0.42 * midDrive - bass * 0.25,
        sway * 0.16 * midDrive,
        -0.15 - Math.abs(armGroove) * 0.32 * midDrive
      );
      addRot('RightLowerArm', -0.25 * midDrive - trebleAccent * 0.42, 0, 0.18 * midDrive);

      // Knees bend with bass bounce so feet stay grounded visually
      const kneeBend = bounce * 3.1;
      addRot('LeftUpperLeg', -kneeBend * 0.55 + sway * 0.06, 0, sway * 0.03);
      addRot('LeftLowerLeg', kneeBend * 1.05, 0, 0);
      addRot('RightUpperLeg', -kneeBend * 0.55 - sway * 0.06, 0, sway * 0.03);
      addRot('RightLowerLeg', kneeBend * 1.05, 0, 0);
    }

    // Smoothly interpolate hips height & all humanoid bone rotations
    const targetHipsY = this.rig.baseHipsY + hipsOffsetY;
    this.rig.bones.Hips.position.y = THREE.MathUtils.lerp(
      this.rig.bones.Hips.position.y,
      targetHipsY,
      blend
    );

    for (const boneName of ALL_BONES) {
      const bone = this.rig.bones[boneName];
      const base = getBoneTarget(basePose, boneName);
      const offset = add[boneName];
      const tx = base.x + (offset?.x ?? 0);
      const ty = base.y + (offset?.y ?? 0);
      const tz = base.z + (offset?.z ?? 0);

      bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, tx, blend);
      bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, ty, blend);
      bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, tz, blend);
    }

    // Update facial expression & subtle core accent glow
    const emotionVisual = EMOTION_VISUALS[this.direction.emotion];
    const { leftBrow, rightBrow, mouth, accentMaterial } = this.rig.face;

    leftBrow.rotation.z = THREE.MathUtils.lerp(leftBrow.rotation.z, -emotionVisual.browTilt, blend);
    rightBrow.rotation.z = THREE.MathUtils.lerp(rightBrow.rotation.z, emotionVisual.browTilt, blend);
    const targetBrowY = 0.198 + emotionVisual.browLift;
    leftBrow.position.y = THREE.MathUtils.lerp(leftBrow.position.y, targetBrowY, blend);
    rightBrow.position.y = THREE.MathUtils.lerp(rightBrow.position.y, targetBrowY, blend);

    // Subtle mouth cadence modulation independent of body pose (not phoneme lipsync — simple envelope cue)
    const mouthVoiceBoost = narrating ? envelope * 1.35 : 0;
    const targetMouthScaleX = emotionVisual.mouthScaleX;
    const targetMouthScaleY = emotionVisual.mouthScaleY + mouthVoiceBoost;
    mouth.scale.x = THREE.MathUtils.lerp(mouth.scale.x, targetMouthScaleY, Math.min(1, blend * 1.4));
    mouth.scale.y = THREE.MathUtils.lerp(mouth.scale.y, targetMouthScaleX, Math.min(1, blend * 1.4));

    // Smooth accent color transition
    this.currentColor.lerp(new THREE.Color(emotionVisual.accentHex), blend);
    this.currentEmissive.lerp(new THREE.Color(emotionVisual.emissiveHex), blend);
    accentMaterial.color.copy(this.currentColor);
    accentMaterial.emissive.copy(this.currentEmissive);
    accentMaterial.emissiveIntensity = THREE.MathUtils.lerp(
      accentMaterial.emissiveIntensity,
      0.35 + (canAnalyze ? Math.max(envelope, rawMusicEnergy) * 0.95 : 0.08),
      blend
    );
  }
}
