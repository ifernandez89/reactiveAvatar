import * as THREE from 'three';

/**
 * Standard humanoid bone names compatible with future .glb / .vrm rigs.
 */
export type HumanoidBoneName =
  | 'Hips'
  | 'Spine'
  | 'Chest'
  | 'Neck'
  | 'Head'
  | 'LeftShoulder'
  | 'LeftUpperArm'
  | 'LeftLowerArm'
  | 'RightShoulder'
  | 'RightUpperArm'
  | 'RightLowerArm'
  | 'LeftUpperLeg'
  | 'LeftLowerLeg'
  | 'RightUpperLeg'
  | 'RightLowerLeg';

export interface AvatarFaceRig {
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  mouth: THREE.Mesh;
  accentMaterial: THREE.MeshStandardMaterial;
}

export interface HumanoidRig {
  root: THREE.Group;
  bones: Record<HumanoidBoneName, THREE.Group>;
  face: AvatarFaceRig;
  baseHipsY: number;
}

function createJoint(name: HumanoidBoneName, position: [number, number, number]): THREE.Group {
  const group = new THREE.Group();
  group.name = name;
  group.position.set(position[0], position[1], position[2]);
  return group;
}

/**
 * Builds a minimalist 3D humanoid avatar from clean geometric primitives
 * organized around standard humanoid joint hierarchy.
 */
export function createHumanoidRig(): HumanoidRig {
  const root = new THREE.Group();
  root.name = 'ReactiveAvatarRoot';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    roughness: 0.42,
    metalness: 0.08,
  });

  const jointMat = new THREE.MeshStandardMaterial({
    color: 0x8ea4be,
    roughness: 0.48,
    metalness: 0.16,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x5eead4,
    emissive: 0x115e59,
    emissiveIntensity: 0.45,
    roughness: 0.3,
    metalness: 0.2,
  });

  const darkFaceMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.1,
  });

  const baseHipsY = 0.96;

  // --- Core hierarchy ---
  const Hips = createJoint('Hips', [0, baseHipsY, 0]);
  const Spine = createJoint('Spine', [0, 0.14, 0]);
  const Chest = createJoint('Chest', [0, 0.24, 0]);
  const Neck = createJoint('Neck', [0, 0.27, 0]);
  const Head = createJoint('Head', [0, 0.11, 0]);

  root.add(Hips);
  Hips.add(Spine);
  Spine.add(Chest);
  Chest.add(Neck);
  Neck.add(Head);

  // Pelvis mesh
  const hipsMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.1, 10, 18), jointMat);
  hipsMesh.rotation.z = Math.PI / 2;
  hipsMesh.castShadow = true;
  Hips.add(hipsMesh);

  // Lower torso
  const spineMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.12, 0.24, 20), bodyMat);
  spineMesh.position.y = 0.11;
  spineMesh.castShadow = true;
  Spine.add(spineMesh);

  // Upper torso / chest
  const chestMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.16, 12, 22), bodyMat);
  chestMesh.position.y = 0.12;
  chestMesh.scale.set(1.08, 1.0, 0.78);
  chestMesh.castShadow = true;
  Chest.add(chestMesh);

  // Subtle chest core accent
  const chestCore = new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 16), accentMaterial);
  chestCore.position.set(0, 0.13, 0.128);
  chestCore.scale.set(1, 1, 0.45);
  Chest.add(chestCore);

  // Neck cylinder
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.11, 16), jointMat);
  neckMesh.position.y = 0.05;
  neckMesh.castShadow = true;
  Neck.add(neckMesh);

  // Head mesh (smooth stylized sphere/capsule)
  const headMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.06, 14, 24), bodyMat);
  headMesh.position.y = 0.15;
  headMesh.scale.set(0.96, 1.04, 0.94);
  headMesh.castShadow = true;
  Head.add(headMesh);

  // Expressive minimal face
  const eyeGeo = new THREE.SphereGeometry(0.019, 12, 12);
  const leftEye = new THREE.Mesh(eyeGeo, darkFaceMat);
  leftEye.position.set(-0.052, 0.16, 0.13);
  Head.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, darkFaceMat);
  rightEye.position.set(0.052, 0.16, 0.13);
  Head.add(rightEye);

  const browGeo = new THREE.BoxGeometry(0.046, 0.011, 0.014);
  const leftBrow = new THREE.Mesh(browGeo, darkFaceMat);
  leftBrow.position.set(-0.052, 0.198, 0.132);
  Head.add(leftBrow);

  const rightBrow = new THREE.Mesh(browGeo, darkFaceMat);
  rightBrow.position.set(0.052, 0.198, 0.132);
  Head.add(rightBrow);

  const mouthGeo = new THREE.CapsuleGeometry(0.008, 0.036, 6, 12);
  const mouth = new THREE.Mesh(mouthGeo, darkFaceMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(0, 0.095, 0.132);
  Head.add(mouth);

  // --- Arms ---
  const LeftShoulder = createJoint('LeftShoulder', [-0.21, 0.21, 0]);
  const LeftUpperArm = createJoint('LeftUpperArm', [-0.04, -0.02, 0]);
  const LeftLowerArm = createJoint('LeftLowerArm', [0, -0.28, 0]);

  const RightShoulder = createJoint('RightShoulder', [0.21, 0.21, 0]);
  const RightUpperArm = createJoint('RightUpperArm', [0.04, -0.02, 0]);
  const RightLowerArm = createJoint('RightLowerArm', [0, -0.28, 0]);

  Chest.add(LeftShoulder, RightShoulder);
  LeftShoulder.add(LeftUpperArm);
  LeftUpperArm.add(LeftLowerArm);
  RightShoulder.add(RightUpperArm);
  RightUpperArm.add(RightLowerArm);

  const shoulderSphere = new THREE.SphereGeometry(0.055, 14, 14);
  const upperArmGeo = new THREE.CapsuleGeometry(0.044, 0.2, 10, 16);
  const lowerArmGeo = new THREE.CapsuleGeometry(0.038, 0.19, 10, 16);
  const handGeo = new THREE.SphereGeometry(0.044, 12, 12);

  for (const [shoulder, upper, lower] of [
    [LeftShoulder, LeftUpperArm, LeftLowerArm],
    [RightShoulder, RightUpperArm, RightLowerArm],
  ] as const) {
    const shMesh = new THREE.Mesh(shoulderSphere, jointMat);
    shMesh.castShadow = true;
    shoulder.add(shMesh);

    const uaMesh = new THREE.Mesh(upperArmGeo, bodyMat);
    uaMesh.position.y = -0.14;
    uaMesh.castShadow = true;
    upper.add(uaMesh);

    const elbowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 12), jointMat);
    lower.add(elbowMesh);

    const laMesh = new THREE.Mesh(lowerArmGeo, bodyMat);
    laMesh.position.y = -0.13;
    laMesh.castShadow = true;
    lower.add(laMesh);

    const handMesh = new THREE.Mesh(handGeo, jointMat);
    handMesh.position.y = -0.26;
    handMesh.scale.set(0.85, 1.05, 0.7);
    handMesh.castShadow = true;
    lower.add(handMesh);
  }

  // --- Legs ---
  const LeftUpperLeg = createJoint('LeftUpperLeg', [-0.105, -0.04, 0]);
  const LeftLowerLeg = createJoint('LeftLowerLeg', [0, -0.43, 0]);
  const RightUpperLeg = createJoint('RightUpperLeg', [0.105, -0.04, 0]);
  const RightLowerLeg = createJoint('RightLowerLeg', [0, -0.43, 0]);

  Hips.add(LeftUpperLeg, RightUpperLeg);
  LeftUpperLeg.add(LeftLowerLeg);
  RightUpperLeg.add(RightLowerLeg);

  const upperLegGeo = new THREE.CapsuleGeometry(0.062, 0.31, 10, 16);
  const lowerLegGeo = new THREE.CapsuleGeometry(0.052, 0.31, 10, 16);
  const footGeo = new THREE.BoxGeometry(0.095, 0.055, 0.18);

  for (const [upper, lower] of [
    [LeftUpperLeg, LeftLowerLeg],
    [RightUpperLeg, RightLowerLeg],
  ] as const) {
    const ulMesh = new THREE.Mesh(upperLegGeo, bodyMat);
    ulMesh.position.y = -0.21;
    ulMesh.castShadow = true;
    upper.add(ulMesh);

    const kneeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), jointMat);
    lower.add(kneeMesh);

    const llMesh = new THREE.Mesh(lowerLegGeo, bodyMat);
    llMesh.position.y = -0.21;
    llMesh.castShadow = true;
    lower.add(llMesh);

    const footMesh = new THREE.Mesh(footGeo, jointMat);
    footMesh.position.set(0, -0.44, 0.045);
    footMesh.castShadow = true;
    lower.add(footMesh);
  }

  return {
    root,
    bones: {
      Hips,
      Spine,
      Chest,
      Neck,
      Head,
      LeftShoulder,
      LeftUpperArm,
      LeftLowerArm,
      RightShoulder,
      RightUpperArm,
      RightLowerArm,
      LeftUpperLeg,
      LeftLowerLeg,
      RightUpperLeg,
      RightLowerLeg,
    },
    face: {
      leftEye,
      rightEye,
      leftBrow,
      rightBrow,
      mouth,
      accentMaterial,
    },
    baseHipsY,
  };
}
