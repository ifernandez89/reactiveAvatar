import * as THREE from 'three';
import type { AudioAnalysisFrame } from '../types/audio';
import { createHumanoidRig, type HumanoidRig } from '../avatar/HumanoidSkeleton';

/**
 * 6-light pattern frames inspired by LHDance/Data/lights.txt
 * (kept subtle and minimal to preserve v1's discreet studio look).
 */
const LIGHT_PATTERNS = [
  'X.....',
  '.X....',
  '..X...',
  '...X..',
  '....X.',
  '.....X',
  'X..X..',
  '.X..X.',
  '..X..X',
  'X.X.X.',
  '.X.X.X',
  'XXXXXX',
] as const;

const RING_COLORS = [0x38bdf8, 0x5eead4, 0xa78bfa, 0x38bdf8, 0x5eead4, 0xfbbf24];

export class AvatarScene {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  public readonly rig: HumanoidRig;

  private readonly floorLights: THREE.Mesh[] = [];
  private readonly floorLightMaterials: THREE.MeshStandardMaterial[] = [];
  private lightPatternTimer = 0;
  private lightPatternIndex = 0;
  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement) {
    this.container = container;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d131f);
    this.scene.fog = new THREE.Fog(0x0d131f, 5.5, 11);

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 30);
    this.camera.position.set(0, 1.38, 3.55);
    this.camera.lookAt(0, 1.06, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    container.appendChild(this.renderer.domElement);

    // Discreet studio lighting
    const hemiLight = new THREE.HemisphereLight(0xcbe4ff, 0x1e293b, 0.95);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(2.4, 4.2, 3.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2;
    keyLight.shadow.camera.right = 2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rimLight.position.set(-2.5, 2.2, -2.6);
    this.scene.add(rimLight);

    // Discreet circular studio pedestal & floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x131c2e,
      roughness: 0.85,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const pedestalRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.72, 48),
      new THREE.MeshBasicMaterial({ color: 0x26354d, side: THREE.DoubleSide })
    );
    pedestalRing.rotation.x = -Math.PI / 2;
    pedestalRing.position.y = 0.003;
    this.scene.add(pedestalRing);

    // 6 subtle reactive stage nodes around pedestal (homage to LHDance lights.txt)
    const nodeGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.018, 16);
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const mat = new THREE.MeshStandardMaterial({
        color: 0x233146,
        emissive: RING_COLORS[i],
        emissiveIntensity: 0.08,
        roughness: 0.4,
      });
      const node = new THREE.Mesh(nodeGeo, mat);
      node.position.set(Math.cos(angle) * 0.86, 0.01, Math.sin(angle) * 0.86);
      this.scene.add(node);
      this.floorLights.push(node);
      this.floorLightMaterials.push(mat);
    }

    // Humanoid avatar
    this.rig = createHumanoidRig();
    this.scene.add(this.rig.root);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  public updateAmbiance(dt: number, audio: AudioAnalysisFrame, isMusicMode: boolean): void {
    const canReact = audio.isPlaying && audio.availability === 'realtime' && audio.hasReadableSignal;

    if (canReact && isMusicMode) {
      const speed = 1.6 + audio.bass * 5.2;
      this.lightPatternTimer += dt * speed;
      if (this.lightPatternTimer >= 1) {
        this.lightPatternTimer = 0;
        this.lightPatternIndex = (this.lightPatternIndex + 1) % LIGHT_PATTERNS.length;
      }

      const pattern = LIGHT_PATTERNS[this.lightPatternIndex];
      const energy = Math.max(audio.bass, audio.mid, audio.treble);

      for (let i = 0; i < this.floorLightMaterials.length; i++) {
        const active = pattern[i] === 'X';
        const targetIntensity = active ? 0.35 + energy * 1.6 : 0.08 + audio.envelope * 0.25;
        this.floorLightMaterials[i].emissiveIntensity = THREE.MathUtils.lerp(
          this.floorLightMaterials[i].emissiveIntensity,
          targetIntensity,
          Math.min(1, dt * 10)
        );
      }
    } else {
      const calmPulse = canReact ? 0.14 + audio.envelope * 0.45 : 0.07;
      for (const mat of this.floorLightMaterials) {
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          calmPulse,
          Math.min(1, dt * 5)
        );
      }
    }
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private handleResize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose(): void {
    this.resizeObserver.disconnect();
    this.renderer.dispose();
  }
}
