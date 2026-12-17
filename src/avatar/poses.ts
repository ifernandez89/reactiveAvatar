import type { AvatarState, Emotion } from '../types/acting';
import type { HumanoidBoneName } from './HumanoidSkeleton';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export type BonePoseMap = Partial<Record<HumanoidBoneName, Vec3Tuple>>;

export interface StatePose {
  hipsOffsetY: number;
  bones: BonePoseMap;
}

export interface EmotionVisual {
  browTilt: number;
  browLift: number;
  mouthScaleX: number;
  mouthScaleY: number;
  accentHex: number;
  emissiveHex: number;
}

const ZERO: Vec3Tuple = { x: 0, y: 0, z: 0 };

export const BASE_STATE_POSES: Record<AvatarState, StatePose> = {
  idle: {
    hipsOffsetY: 0,
    bones: {
      Hips: { x: 0, y: 0, z: 0 },
      Spine: { x: 0.02, y: 0, z: 0 },
      Chest: { x: 0.01, y: 0, z: 0 },
      Neck: { x: 0.02, y: 0, z: 0 },
      Head: { x: 0.02, y: 0, z: 0 },
      LeftShoulder: { x: 0, y: 0, z: 0.05 },
      LeftUpperArm: { x: 0.05, y: 0, z: 0.14 },
      LeftLowerArm: { x: -0.18, y: 0, z: -0.05 },
      RightShoulder: { x: 0, y: 0, z: -0.05 },
      RightUpperArm: { x: 0.05, y: 0, z: -0.14 },
      RightLowerArm: { x: -0.18, y: 0, z: 0.05 },
      LeftUpperLeg: { x: -0.02, y: 0, z: 0.03 },
      LeftLowerLeg: { x: 0.04, y: 0, z: 0 },
      RightUpperLeg: { x: -0.02, y: 0, z: -0.03 },
      RightLowerLeg: { x: 0.04, y: 0, z: 0 },
    },
  },
  speaking: {
    hipsOffsetY: 0.005,
    bones: {
      Hips: { x: 0, y: 0.04, z: 0 },
      Spine: { x: 0.03, y: -0.02, z: 0 },
      Chest: { x: 0.04, y: 0.02, z: 0 },
      Neck: { x: -0.02, y: 0, z: 0 },
      Head: { x: 0.03, y: 0.02, z: 0.02 },
      LeftShoulder: { x: 0.04, y: 0, z: 0.08 },
      LeftUpperArm: { x: -0.28, y: 0.12, z: 0.22 },
      LeftLowerArm: { x: -0.85, y: 0.12, z: -0.18 },
      RightShoulder: { x: 0.04, y: 0, z: -0.08 },
      RightUpperArm: { x: -0.34, y: -0.12, z: -0.24 },
      RightLowerArm: { x: -0.92, y: -0.15, z: 0.18 },
      LeftUpperLeg: { x: -0.03, y: 0, z: 0.04 },
      LeftLowerLeg: { x: 0.06, y: 0, z: 0 },
      RightUpperLeg: { x: -0.02, y: 0, z: -0.04 },
      RightLowerLeg: { x: 0.05, y: 0, z: 0 },
    },
  },
  attentive: {
    hipsOffsetY: 0.01,
    bones: {
      Hips: { x: 0, y: -0.05, z: 0 },
      Spine: { x: 0.06, y: 0.03, z: 0 },
      Chest: { x: 0.07, y: 0.04, z: 0 },
      Neck: { x: -0.05, y: 0.06, z: 0.03 },
      Head: { x: -0.04, y: 0.08, z: 0.06 },
      LeftShoulder: { x: 0.04, y: 0, z: 0.06 },
      LeftUpperArm: { x: -0.14, y: 0.06, z: 0.18 },
      LeftLowerArm: { x: -0.52, y: 0, z: -0.08 },
      RightShoulder: { x: 0.04, y: 0, z: -0.06 },
      RightUpperArm: { x: -0.18, y: -0.06, z: -0.18 },
      RightLowerArm: { x: -0.58, y: 0, z: 0.08 },
      LeftUpperLeg: { x: -0.04, y: 0, z: 0.04 },
      LeftLowerLeg: { x: 0.07, y: 0, z: 0 },
      RightUpperLeg: { x: -0.02, y: 0, z: -0.04 },
      RightLowerLeg: { x: 0.05, y: 0, z: 0 },
    },
  },
  cautious: {
    hipsOffsetY: -0.045,
    bones: {
      Hips: { x: 0.05, y: -0.1, z: 0 },
      Spine: { x: 0.12, y: 0.04, z: 0 },
      Chest: { x: 0.1, y: 0.06, z: 0 },
      Neck: { x: -0.1, y: 0.04, z: 0 },
      Head: { x: -0.08, y: 0.06, z: -0.04 },
      LeftShoulder: { x: 0.1, y: 0.08, z: 0.14 },
      LeftUpperArm: { x: -0.35, y: 0.25, z: 0.2 },
      LeftLowerArm: { x: -1.05, y: 0.2, z: -0.28 },
      RightShoulder: { x: 0.1, y: -0.08, z: -0.14 },
      RightUpperArm: { x: -0.32, y: -0.25, z: -0.2 },
      RightLowerArm: { x: -1.0, y: -0.2, z: 0.28 },
      LeftUpperLeg: { x: -0.16, y: 0, z: 0.07 },
      LeftLowerLeg: { x: 0.28, y: 0, z: 0 },
      RightUpperLeg: { x: -0.12, y: 0, z: -0.07 },
      RightLowerLeg: { x: 0.24, y: 0, z: 0 },
    },
  },
  dance: {
    hipsOffsetY: -0.03,
    bones: {
      Hips: { x: 0.03, y: 0, z: 0 },
      Spine: { x: 0.04, y: 0, z: 0 },
      Chest: { x: 0.03, y: 0, z: 0 },
      Neck: { x: -0.03, y: 0, z: 0 },
      Head: { x: 0.02, y: 0, z: 0 },
      LeftShoulder: { x: 0.05, y: 0, z: 0.12 },
      LeftUpperArm: { x: -0.45, y: 0.15, z: 0.42 },
      LeftLowerArm: { x: -1.1, y: 0.1, z: -0.22 },
      RightShoulder: { x: 0.05, y: 0, z: -0.12 },
      RightUpperArm: { x: -0.45, y: -0.15, z: -0.42 },
      RightLowerArm: { x: -1.1, y: -0.1, z: 0.22 },
      LeftUpperLeg: { x: -0.12, y: 0, z: 0.09 },
      LeftLowerLeg: { x: 0.22, y: 0, z: 0 },
      RightUpperLeg: { x: -0.12, y: 0, z: -0.09 },
      RightLowerLeg: { x: 0.22, y: 0, z: 0 },
    },
  },
};

export const EMOTION_VISUALS: Record<Emotion, EmotionVisual> = {
  calm: {
    browTilt: 0.02,
    browLift: 0,
    mouthScaleX: 1.0,
    mouthScaleY: 0.85,
    accentHex: 0x5eead4,
    emissiveHex: 0x115e59,
  },
  joy: {
    browTilt: -0.08,
    browLift: 0.012,
    mouthScaleX: 1.25,
    mouthScaleY: 1.25,
    accentHex: 0xfde047,
    emissiveHex: 0x854d0e,
  },
  sadness: {
    browTilt: -0.22,
    browLift: -0.008,
    mouthScaleX: 0.82,
    mouthScaleY: 0.72,
    accentHex: 0x60a5fa,
    emissiveHex: 0x1e3a8a,
  },
  surprise: {
    browTilt: 0.0,
    browLift: 0.022,
    mouthScaleX: 0.72,
    mouthScaleY: 2.1,
    accentHex: 0xc084fc,
    emissiveHex: 0x581c87,
  },
  tension: {
    browTilt: 0.26,
    browLift: -0.01,
    mouthScaleX: 0.9,
    mouthScaleY: 0.65,
    accentHex: 0xfb923c,
    emissiveHex: 0x9a3412,
  },
};

export function getBoneTarget(pose: StatePose, bone: HumanoidBoneName): Vec3Tuple {
  return pose.bones[bone] ?? ZERO;
}
