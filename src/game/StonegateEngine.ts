import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameAudio } from './audio';
import {
  createAttackingShapeGroup,
  createHoleRimGeometry,
  createMonolithWallGeometry,
} from './geometry';
import {
  createContactShadowTexture,
  createGrassTurfTexture,
  createSkyBackdropTexture,
  createStoneAlbedoTexture,
  createStoneBumpTexture,
} from './textures';
import {
  computeDifficultyState,
  GamePhase,
  getComboMultiplier,
  HudSnapshot,
  MAX_HEARTS,
  SHAPE_ORDER,
  SHAPE_SPECS,
  ShapeType,
} from './types';

type AttackSide = 'left' | 'right';

interface ActiveProjectile {
  id: number;
  type: ShapeType;
  side: AttackSide;
  group: THREE.Group;
  dist: number; // distance along the 45-degree lane normal from stone center
  speed: number;
  spawnAge: number;
  state: 'telegraph' | 'approaching' | 'passing';
}

interface ShardParticle {
  mesh: THREE.Mesh;
  active: boolean;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
  startScale: number;
}

const BEST_SCORE_KEY = 'stonegate_best_score_v1';
const HOLE_CENTER_Y = 1.25;
const STONE_WALL_CENTER_Y = 1.35;
const STONE_WALL_RADIUS = 0.785;
const STONE_WALL_TILT = 0.142;
const STONE_ENTRY_DIST = 0.98;
const STONE_EXIT_DIST = -3.4;

// Unit normals for the two 45-degree front-facing lanes
const LANE_DIR: Record<AttackSide, { nx: number; nz: number; rotY: number }> = {
  // Front-Left (-X, +Z) at -135 deg from +X
  left: { nx: -Math.SQRT1_2, nz: Math.SQRT1_2, rotY: (-3 * Math.PI) / 4 },
  // Front-Right (+X, +Z) at -45 deg from +X
  right: { nx: Math.SQRT1_2, nz: Math.SQRT1_2, rotY: -Math.PI / 4 },
};

// Pre-allocated scratch helpers (zero GC in render loop)
const _color = new THREE.Color();
const _targetColor = new THREE.Color();
const _targetEdgeColor = new THREE.Color();
const _dummy = new THREE.Object3D();

export class StonegateEngine {
  private container: HTMLElement;
  private onHudChange: (snapshot: HudSnapshot) => void;
  public audio: GameAudio;

  private isSoftwareGl = false;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private pmremEnvTex: THREE.Texture | null = null;

  private disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  } = { geometries: [], materials: [], textures: [] };

  // Scene Actors
  private islandRoot = new THREE.Group();
  private stoneRoot = new THREE.Group();
  private stoneRotator = new THREE.Group();
  private coreLight!: THREE.PointLight;
  private rimMaterials: THREE.MeshStandardMaterial[] = [];
  private stoneBaseMat!: THREE.MeshStandardMaterial;

  // 45-degree Front-Left & Front-Right lanes and rift portals
  private leftLaneMesh!: THREE.Mesh;
  private leftLaneMat!: THREE.MeshBasicMaterial;
  private rightLaneMesh!: THREE.Mesh;
  private rightLaneMat!: THREE.MeshBasicMaterial;
  private leftRiftMesh!: THREE.Mesh;
  private leftRiftMat!: THREE.MeshStandardMaterial;
  private rightRiftMesh!: THREE.Mesh;
  private rightRiftMat!: THREE.MeshStandardMaterial;

  // Transparent colored square/cube border around stone synced to next shape
  private borderBoxGroup = new THREE.Group();
  private borderBoxMat!: THREE.MeshBasicMaterial;
  private borderEdgeMat!: THREE.LineBasicMaterial;
  private passAuraMesh!: THREE.Mesh;
  private passAuraMat!: THREE.MeshBasicMaterial;

  // Combo VFX: shockwave ring + orbiting base halo when multiplier >= 2
  private comboRingMesh!: THREE.Mesh;
  private comboRingMat!: THREE.MeshBasicMaterial;
  private comboRingLife = 0;
  private comboHaloMesh!: THREE.Mesh;
  private comboHaloMat!: THREE.MeshBasicMaterial;

  private cloudsGroup = new THREE.Group();
  private spawnDist = 6.2;

  // Game Loop State
  private frameId = 0;
  private disposed = false;
  private contextLost = false;
  private lastTime = 0;

  // Simulation State
  private phase: GamePhase = 'title';
  private score = 0;
  private bestScore = 0;
  private hearts = MAX_HEARTS;
  private streak = 0;
  private maxStreak = 0;
  private lastPoints = 0;
  private turnCount = 0;

  // Horizontal 90-degree spring kinematics (Y-axis)
  private targetSteps = 0;
  private currentAngle = 0;
  private angularVelocity = 0;
  private stonePulse = 0;
  private damageFlash = 0;
  private successFlash = 0;
  private passAuraLife = 0;
  private hitstopTimer = 0;
  private shakeIntensity = 0;
  private baseCamPos = new THREE.Vector3(0, 5.1, 10.8);
  private lookTarget = new THREE.Vector3(0, 1.2, 0);

  // Wave Spawner
  private nextId = 1;
  private projectiles: ActiveProjectile[] = [];
  private spawnTimer = 0.5;
  private lastSpawnedType: ShapeType = 'triangle';
  private nextSideBias: AttackSide = 'right';
  private shapeTemplates = new Map<ShapeType, THREE.Group>();

  // Pooled Shard Particles
  private particles: ShardParticle[] = [];
  private lastHudKey = '';

  constructor(
    container: HTMLElement,
    onHudChange: (snapshot: HudSnapshot) => void,
  ) {
    this.container = container;
    this.onHudChange = onHudChange;
    this.audio = new GameAudio();
    this.bestScore = this.loadBestScore();

    this.initRenderer();
    this.initScene();
    this.initLighting();
    this.initEnvironment();
    this.initRelicStone();
    this.initTemplatesAndParticles();
    this.updateCameraForViewport();

    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener(
      'webglcontextlost',
      this.handleContextLost,
    );
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
    );

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.pushHud(true);
    this.lastTime = performance.now();
    this.scheduleNextFrame();
  }

  private loadBestScore(): number {
    try {
      const raw = localStorage.getItem(BEST_SCORE_KEY);
      const parsed = raw ? parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private saveBestScore(val: number): void {
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(val));
    } catch {
      // Ignore storage errors
    }
  }

  private initRenderer(): void {
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = this.container.clientWidth || window.innerWidth;
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    this.container.appendChild(this.renderer.domElement);
  }

  private initScene(): void {
    this.scene = new THREE.Scene();

    const skyTex = createSkyBackdropTexture();
    this.disposables.textures.push(skyTex);
    this.scene.background = skyTex;
    this.scene.fog = new THREE.FogExp2(0x7dd3fc, 0.014);

    const width = this.container.clientWidth || window.innerWidth;
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 120);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.pmremEnvTex = pmrem.fromScene(roomEnv, 0.04).texture;
    this.scene.environment = this.pmremEnvTex;
    roomEnv.dispose();
    pmrem.dispose();
  }

  private initLighting(): void {
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x4d7c0f, 0.95);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffbeb, 2.3);
    key.position.set(6.5, 12.0, 8.5);
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 35;
    const d = 7;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xbae6fd, 1.0);
    rim.position.set(-6.5, 5.5, -7.0);
    this.scene.add(rim);

    this.coreLight = new THREE.PointLight(0xf59e0b, 1.6, 7.0, 1.8);
    this.coreLight.position.set(0, HOLE_CENTER_Y, 0);
    this.scene.add(this.coreLight);
  }

  private initEnvironment(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    // 1. Floating Diamond Grassy Island (aligned with 45-degree lanes)
    const grassTex = createGrassTurfTexture(maxAniso);
    this.disposables.textures.push(grassTex);

    const grassTopGeo = new THREE.BoxGeometry(5.2, 0.34, 5.2);
    this.disposables.geometries.push(grassTopGeo);
    const grassTopMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.85,
      metalness: 0.02,
    });
    const grassSideMat = new THREE.MeshStandardMaterial({
      color: 0x549c16,
      roughness: 0.9,
      metalness: 0.02,
    });
    this.disposables.materials.push(grassTopMat, grassSideMat);

    const grassDeck = new THREE.Mesh(grassTopGeo, [
      grassSideMat,
      grassSideMat,
      grassTopMat,
      grassSideMat,
      grassSideMat,
      grassSideMat,
    ]);
    grassDeck.position.set(0, -0.17, 0);
    grassDeck.rotation.y = Math.PI / 4;
    grassDeck.receiveShadow = true;
    grassDeck.castShadow = true;
    this.islandRoot.add(grassDeck);

    const earthGeo = new THREE.CylinderGeometry(3.65, 1.0, 1.7, 4);
    this.disposables.geometries.push(earthGeo);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x6b5f52,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    });
    this.disposables.materials.push(earthMat);
    const earthBase = new THREE.Mesh(earthGeo, earthMat);
    earthBase.position.set(0, -1.16, 0);
    earthBase.castShadow = true;
    this.islandRoot.add(earthBase);

    const shadowTex = createContactShadowTexture();
    this.disposables.textures.push(shadowTex);
    const contactGeo = new THREE.PlaneGeometry(3.1, 3.1);
    this.disposables.geometries.push(contactGeo);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.75,
    });
    this.disposables.materials.push(contactMat);
    const contactPlane = new THREE.Mesh(contactGeo, contactMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.rotation.z = Math.PI / 4;
    contactPlane.position.set(0, 0.02, 0);
    this.islandRoot.add(contactPlane);

    // 2. Instanced 3D Grass Tufts around island rim & stone base
    const bladeCount = 220;
    const bladeGeo = new THREE.ConeGeometry(0.065, 0.34, 4);
    bladeGeo.translate(0, 0.17, 0);
    this.disposables.geometries.push(bladeGeo);

    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0x76c924,
      roughness: 0.82,
      metalness: 0.02,
      flatShading: true,
    });
    this.disposables.materials.push(bladeMat);

    const blades = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
    const grassPalette = [0x84cc16, 0x65a30d, 0xa3e635, 0x4d9c14];
    for (let i = 0; i < bladeCount; i++) {
      let lx = 0;
      let lz = 0;
      if (i < 150) {
        const edge = i % 4;
        const along = (((i * 73) % 100) / 100) * 4.6 - 2.3;
        const inset = 2.22 + (((i * 31) % 100) / 100) * 0.32;
        const rx = edge === 0 ? inset : edge === 1 ? -inset : along;
        const rz = edge === 2 ? inset : edge === 3 ? -inset : along;
        const c = Math.cos(Math.PI / 4);
        const s = Math.sin(Math.PI / 4);
        lx = rx * c - rz * s;
        lz = rx * s + rz * c;
      } else {
        const a = (i / 70) * Math.PI * 2;
        const r = 1.26 + (((i * 41) % 100) / 100) * 0.45;
        lx = Math.cos(a) * r;
        lz = Math.sin(a) * r;
      }

      const scaleY = 0.75 + (((i * 29) % 100) / 100) * 0.65;
      const scaleXZ = 0.8 + (((i * 17) % 100) / 100) * 0.45;
      _dummy.position.set(lx, 0, lz);
      _dummy.rotation.set(
        (((i * 13) % 100) / 100 - 0.5) * 0.35,
        (((i * 53) % 100) / 100) * Math.PI,
        (((i * 19) % 100) / 100 - 0.5) * 0.35,
      );
      _dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      _dummy.updateMatrix();
      blades.setMatrixAt(i, _dummy.matrix);

      _color.setHex(grassPalette[i % grassPalette.length]);
      blades.setColorAt(i, _color);
    }
    blades.instanceMatrix.needsUpdate = true;
    if (blades.instanceColor) blades.instanceColor.needsUpdate = true;
    blades.computeBoundingSphere();
    this.islandRoot.add(blades);

    this.scene.add(this.islandRoot);

    // 3. 45-degree Front-Left & Front-Right Attack Lane Guides & Rift Portals
    const laneGeo = new THREE.PlaneGeometry(4.4, 0.24);
    this.disposables.geometries.push(laneGeo);

    this.leftLaneMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.rightLaneMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.disposables.materials.push(this.leftLaneMat, this.rightLaneMat);

    this.leftLaneMesh = new THREE.Mesh(laneGeo, this.leftLaneMat);
    this.leftLaneMesh.rotation.order = 'YXZ';
    this.leftLaneMesh.rotation.y = Math.PI / 4;
    this.leftLaneMesh.rotation.x = -Math.PI / 2;
    this.leftLaneMesh.position.set(
      LANE_DIR.left.nx * 3.3,
      0.04,
      LANE_DIR.left.nz * 3.3,
    );
    this.scene.add(this.leftLaneMesh);

    this.rightLaneMesh = new THREE.Mesh(laneGeo, this.rightLaneMat);
    this.rightLaneMesh.rotation.order = 'YXZ';
    this.rightLaneMesh.rotation.y = -Math.PI / 4;
    this.rightLaneMesh.rotation.x = -Math.PI / 2;
    this.rightLaneMesh.position.set(
      LANE_DIR.right.nx * 3.3,
      0.04,
      LANE_DIR.right.nz * 3.3,
    );
    this.scene.add(this.rightLaneMesh);

    const riftGeo = new THREE.TorusGeometry(0.7, 0.05, 10, 40);
    this.disposables.geometries.push(riftGeo);

    this.leftRiftMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.6,
    });
    this.rightRiftMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.6,
    });
    this.disposables.materials.push(this.leftRiftMat, this.rightRiftMat);

    this.leftRiftMesh = new THREE.Mesh(riftGeo, this.leftRiftMat);
    this.leftRiftMesh.rotation.y = -Math.PI / 4;
    this.leftRiftMesh.position.set(
      LANE_DIR.left.nx * this.spawnDist,
      HOLE_CENTER_Y,
      LANE_DIR.left.nz * this.spawnDist,
    );
    this.scene.add(this.leftRiftMesh);

    this.rightRiftMesh = new THREE.Mesh(riftGeo, this.rightRiftMat);
    this.rightRiftMesh.rotation.y = Math.PI / 4;
    this.rightRiftMesh.position.set(
      LANE_DIR.right.nx * this.spawnDist,
      HOLE_CENTER_Y,
      LANE_DIR.right.nz * this.spawnDist,
    );
    this.scene.add(this.rightRiftMesh);

    // 4. Transparent Colored Cube/Square Border Around Stone (45-deg aligned with stone)
    const borderGeo = new THREE.BoxGeometry(2.68, 2.94, 2.68);
    const borderEdgesGeo = new THREE.EdgesGeometry(borderGeo);
    this.disposables.geometries.push(borderGeo, borderEdgesGeo);

    this.borderBoxMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.borderEdgeMat = new THREE.LineBasicMaterial({
      color: 0xfcd34d,
      transparent: true,
      opacity: 0.9,
    });
    this.disposables.materials.push(this.borderBoxMat, this.borderEdgeMat);

    const borderFill = new THREE.Mesh(borderGeo, this.borderBoxMat);
    const borderLines = new THREE.LineSegments(borderEdgesGeo, this.borderEdgeMat);
    this.borderBoxGroup.add(borderFill, borderLines);
    this.borderBoxGroup.rotation.y = Math.PI / 4;
    this.borderBoxGroup.position.set(0, 1.46, 0);
    this.scene.add(this.borderBoxGroup);

    const auraGeo = new THREE.BoxGeometry(2.75, 2.98, 2.75);
    this.disposables.geometries.push(auraGeo);
    this.passAuraMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.disposables.materials.push(this.passAuraMat);
    this.passAuraMesh = new THREE.Mesh(auraGeo, this.passAuraMat);
    this.passAuraMesh.rotation.y = Math.PI / 4;
    this.passAuraMesh.position.set(0, 1.46, 0);
    this.passAuraMesh.visible = false;
    this.scene.add(this.passAuraMesh);

    // 5. Combo Effects: Expanding Ground Shockwave Ring + Persistent Orbiting Combo Halo
    const shockGeo = new THREE.RingGeometry(1.15, 1.42, 48);
    this.disposables.geometries.push(shockGeo);
    this.comboRingMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.disposables.materials.push(this.comboRingMat);
    this.comboRingMesh = new THREE.Mesh(shockGeo, this.comboRingMat);
    this.comboRingMesh.rotation.x = -Math.PI / 2;
    this.comboRingMesh.position.set(0, 0.08, 0);
    this.comboRingMesh.visible = false;
    this.scene.add(this.comboRingMesh);

    const haloGeo = new THREE.RingGeometry(1.62, 1.82, 4);
    this.disposables.geometries.push(haloGeo);
    this.comboHaloMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.disposables.materials.push(this.comboHaloMat);
    this.comboHaloMesh = new THREE.Mesh(haloGeo, this.comboHaloMat);
    this.comboHaloMesh.rotation.x = -Math.PI / 2;
    this.comboHaloMesh.position.set(0, 0.06, 0);
    this.comboHaloMesh.visible = false;
    this.scene.add(this.comboHaloMesh);

    // 6. Distant stylized clouds in the cerulean sky
    const cloudGeo = new THREE.SphereGeometry(1, 10, 8);
    this.disposables.geometries.push(cloudGeo);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0,
      flatShading: true,
    });
    this.disposables.materials.push(cloudMat);

    const cloudCoords: [number, number, number, number][] = [
      [-11, 5.5, -16, 1.6],
      [-4, 7.2, -20, 2.1],
      [7, 6.2, -18, 1.8],
      [14, 4.4, -14, 1.4],
      [-14, 2.2, -12, 1.2],
    ];
    cloudCoords.forEach(([cx, cy, cz, sc]) => {
      const puffGroup = new THREE.Group();
      puffGroup.position.set(cx, cy, cz);
      const puffs: [number, number, number, number][] = [
        [0, 0, 0, 1.0],
        [-0.9, -0.15, 0.1, 0.72],
        [0.95, -0.1, -0.1, 0.78],
      ];
      puffs.forEach(([px, py, pz, r]) => {
        const m = new THREE.Mesh(cloudGeo, cloudMat);
        m.position.set(px * sc, py * sc, pz * sc);
        m.scale.set(1.25 * r * sc, 0.75 * r * sc, 0.9 * r * sc);
        puffGroup.add(m);
      });
      this.cloudsGroup.add(puffGroup);
    });
    this.scene.add(this.cloudsGroup);
  }

  private initRelicStone(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const stoneAlbedo = createStoneAlbedoTexture(maxAniso);
    const stoneBump = createStoneBumpTexture(maxAniso);
    this.disposables.textures.push(stoneAlbedo, stoneBump);

    this.stoneBaseMat = new THREE.MeshStandardMaterial({
      map: stoneAlbedo,
      bumpMap: stoneBump,
      bumpScale: 0.04,
      color: 0xa8a090,
      roughness: 0.85,
      metalness: 0.06,
    });
    this.disposables.materials.push(this.stoneBaseMat);

    // 4 tapered monolith walls aligned 45-degrees to match the diamond island & lanes:
    // 0: Front-Right (+X,+Z), 1: Front-Left (-X,+Z), 2: Back-Left (-X,-Z), 3: Back-Right (+X,-Z)
    SHAPE_ORDER.forEach((shapeType, idx) => {
      const spec = SHAPE_SPECS[shapeType];
      const faceGroup = new THREE.Group();
      faceGroup.rotation.y = -Math.PI / 4 - idx * (Math.PI / 2);

      const wallPivot = new THREE.Group();
      wallPivot.position.set(STONE_WALL_RADIUS, STONE_WALL_CENTER_Y, 0);
      wallPivot.rotation.z = STONE_WALL_TILT;

      const wallGeo = createMonolithWallGeometry(
        shapeType,
        1.92,
        1.16,
        2.7,
        0.34,
        0.52,
        -0.1,
      );
      this.disposables.geometries.push(wallGeo);
      const wallMesh = new THREE.Mesh(wallGeo, this.stoneBaseMat);
      wallMesh.rotation.y = Math.PI / 2;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      wallPivot.add(wallMesh);

      const rimGeo = createHoleRimGeometry(shapeType, 0.51, 0.095, 0.42);
      this.disposables.geometries.push(rimGeo);
      const rimMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.emissive,
        emissiveIntensity: idx === 0 || idx === 1 ? 0.72 : 0.16,
        roughness: 0.35,
        metalness: 0.25,
      });
      this.disposables.materials.push(rimMat);
      this.rimMaterials.push(rimMat);

      const rimMesh = new THREE.Mesh(rimGeo, rimMat);
      rimMesh.rotation.y = Math.PI / 2;
      rimMesh.position.set(0.02, -0.1, 0);
      wallPivot.add(rimMesh);

      faceGroup.add(wallPivot);
      this.stoneRotator.add(faceGroup);
    });

    // 4 tapered corner stone ribs sitting at the 0/90/180/270 corners
    const cornerGeo = new THREE.CylinderGeometry(0.14, 0.24, 2.74, 6);
    this.disposables.geometries.push(cornerGeo);
    const cornerAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    cornerAngles.forEach((a) => {
      const col = new THREE.Mesh(cornerGeo, this.stoneBaseMat);
      const midR = 1.09;
      col.position.set(
        Math.cos(a) * midR,
        STONE_WALL_CENTER_Y,
        Math.sin(a) * midR,
      );
      col.rotation.z = Math.cos(a) * 0.16;
      col.rotation.x = -Math.sin(a) * 0.16;
      col.castShadow = true;
      col.receiveShadow = true;
      this.stoneRotator.add(col);
    });

    // Chiseled rocky capstone
    const capGeo = new THREE.DodecahedronGeometry(0.84, 0);
    this.disposables.geometries.push(capGeo);
    const capMesh = new THREE.Mesh(capGeo, this.stoneBaseMat);
    capMesh.position.set(0, 2.72, 0);
    capMesh.scale.set(1.06, 0.56, 1.06);
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    this.stoneRotator.add(capMesh);

    this.stoneRoot.add(this.stoneRotator);
    this.scene.add(this.stoneRoot);
  }

  private initTemplatesAndParticles(): void {
    SHAPE_ORDER.forEach((type) => {
      const template = createAttackingShapeGroup(type, this.disposables);
      this.shapeTemplates.set(type, template);
    });

    const shardGeo = new THREE.TetrahedronGeometry(0.115, 0);
    const sparkGeo = new THREE.OctahedronGeometry(0.095, 0);
    this.disposables.geometries.push(shardGeo, sparkGeo);

    for (let i = 0; i < 120; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 0.9,
        roughness: 0.22,
        metalness: 0.15,
      });
      this.disposables.materials.push(mat);

      const mesh = new THREE.Mesh(i % 2 === 0 ? sparkGeo : shardGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);

      this.particles.push({
        mesh,
        active: false,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        gravity: 9.5,
        drag: 0,
        life: 0,
        maxLife: 0.5,
        startScale: 1,
      });
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    colorHex: number,
    maxLife: number,
    startScale: number,
    gravity: number,
    drag: number,
  ): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.active) continue;

      p.active = true;
      p.life = 0;
      p.maxLife = maxLife;
      p.startScale = startScale;
      p.vx = vx;
      p.vy = vy;
      p.vz = vz;
      p.gravity = gravity;
      p.drag = drag;
      p.rx = (Math.random() - 0.5) * 16;
      p.ry = (Math.random() - 0.5) * 16;

      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(startScale);
      p.mesh.visible = true;
      const mat = p.mesh.material as THREE.MeshStandardMaterial;
      mat.color.setHex(colorHex);
      mat.emissive.setHex(colorHex);
      return;
    }
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    count: number,
    speedMultiplier = 1,
  ): void {
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = (2.4 + Math.random() * 3.8) * speedMultiplier;
      this.spawnParticle(
        x,
        y,
        z,
        Math.sin(phi) * Math.cos(theta) * speed,
        (Math.cos(phi) * 0.65 + 0.65) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        colorHex,
        0.42 + Math.random() * 0.28,
        0.8 + Math.random() * 0.65,
        9.5,
        0.4,
      );
    }
  }

  /**
   * Triggers directly on the stone's carved hole when a shape fits cleanly:
   * 1) Radial starburst around the entry hole rim
   * 2) Buoyant shimmering motes rising from the stone interior & capstone
   */
  private spawnStoneHolePassEffects(
    type: ShapeType,
    side: AttackSide,
    multiplier: number,
  ): void {
    const spec = SHAPE_SPECS[type];
    const lane = LANE_DIR[side];
    // Hole plane tangent (horizontal perpendicular to lane normal)
    const tx = -lane.nz;
    const tz = lane.nx;
    const entryX = lane.nx * (STONE_ENTRY_DIST + 0.04);
    const entryZ = lane.nz * (STONE_ENTRY_DIST + 0.04);

    // 1. Radial ring burst directly off the carved hole rim
    const ringCount = 16 + (multiplier - 1) * 4;
    for (let i = 0; i < ringCount; i++) {
      const angle = (i / ringCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const radialSpeed = 2.6 + Math.random() * 2.4 + (multiplier - 1) * 0.35;
      const outwardPush = 0.65 + Math.random() * 1.1;

      const px = entryX + tx * cosA * 0.42;
      const py = HOLE_CENTER_Y + sinA * 0.42;
      const pz = entryZ + tz * cosA * 0.42;

      const vx = tx * cosA * radialSpeed + lane.nx * outwardPush;
      const vy = sinA * radialSpeed + 0.85;
      const vz = tz * cosA * radialSpeed + lane.nz * outwardPush;

      const colorHex = i % 3 === 0 ? 0xffffff : spec.rimColor;
      this.spawnParticle(
        px,
        py,
        pz,
        vx,
        vy,
        vz,
        colorHex,
        0.46 + Math.random() * 0.24,
        0.75 + Math.random() * 0.55,
        2.2,
        2.4,
      );
    }

    // 2. Buoyant sparks rising through the hollow monolith & off the stone crown
    const fountainCount = 10 + (multiplier - 1) * 3;
    for (let i = 0; i < fountainCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = 0.15 + Math.random() * 0.75;
      const px = Math.cos(angle) * r;
      const py = HOLE_CENTER_Y + Math.random() * 1.3;
      const pz = Math.sin(angle) * r;

      const colorHex =
        multiplier >= 3 && i % 2 === 0 ? 0xfde047 : spec.color;
      this.spawnParticle(
        px,
        py,
        pz,
        Math.cos(angle) * (0.6 + Math.random() * 1.1),
        2.6 + Math.random() * 2.4,
        Math.sin(angle) * (0.6 + Math.random() * 1.1),
        colorHex,
        0.55 + Math.random() * 0.3,
        0.7 + Math.random() * 0.55,
        -1.2, // buoyant upward drift
        1.5,
      );
    }
  }

  private updateCameraForViewport(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    const aspect = w / h;

    this.camera.aspect = aspect;
    const isPortrait = aspect < 0.85;

    this.camera.fov = isPortrait ? 52 : 44;
    this.baseCamPos.set(0, isPortrait ? 5.6 : 5.0, isPortrait ? 13.0 : 10.6);
    this.lookTarget.set(0, 1.15, 0);
    this.spawnDist = isPortrait ? 5.4 : 6.4;

    if (this.leftRiftMesh) {
      this.leftRiftMesh.position.set(
        LANE_DIR.left.nx * this.spawnDist,
        HOLE_CENTER_Y,
        LANE_DIR.left.nz * this.spawnDist,
      );
    }
    if (this.rightRiftMesh) {
      this.rightRiftMesh.position.set(
        LANE_DIR.right.nx * this.spawnDist,
        HOLE_CENTER_Y,
        LANE_DIR.right.nz * this.spawnDist,
      );
    }

    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.lookTarget);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    this.updateCameraForViewport();
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.contextLost = true;
  };

  private handleContextRestored = (): void => {
    this.contextLost = false;
    this.lastTime = performance.now();
  };

  /**
   * 45-degree Front-Right & Front-Left face mapping:
   * faceGroup(idx) has rotation.y = -PI/4 - idx * PI/2.
   * stoneRotator has rotation.y = targetSteps * PI/2.
   * Front-Right (-45 deg) => idx = ((targetSteps % 4) + 4) % 4.
   * Front-Left (-135 deg) => idx = (rightIdx + 1) % 4.
   */
  public getRightActiveIndex(): number {
    return ((this.targetSteps % 4) + 4) % 4;
  }

  public getLeftActiveIndex(): number {
    return (this.getRightActiveIndex() + 1) % 4;
  }

  public getRightActiveShape(): ShapeType {
    return SHAPE_ORDER[this.getRightActiveIndex()];
  }

  public getLeftActiveShape(): ShapeType {
    return SHAPE_ORDER[this.getLeftActiveIndex()];
  }

  public getNextIncomingProjectile(): ActiveProjectile | null {
    let closest: ActiveProjectile | null = null;
    let bestDist = Infinity;
    for (const p of this.projectiles) {
      if (p.state === 'passing') continue;
      const d = p.dist - STONE_ENTRY_DIST;
      if (d < bestDist) {
        bestDist = d;
        closest = p;
      }
    }
    return closest;
  }

  public getPhase(): GamePhase {
    return this.phase;
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.playStart();
    this.clearProjectiles();

    this.phase = 'playing';
    this.score = 0;
    this.hearts = MAX_HEARTS;
    this.streak = 0;
    this.maxStreak = 0;
    this.lastPoints = 0;
    this.turnCount = 0;
    this.targetSteps = 0;
    this.currentAngle = 0;
    this.angularVelocity = 0;
    this.stoneRotator.rotation.y = 0;
    this.spawnTimer = 0.35;
    this.nextSideBias = 'right';
    this.damageFlash = 0;
    this.successFlash = 0;
    this.passAuraLife = 0;
    this.passAuraMesh.visible = false;
    this.comboRingLife = 0;
    this.comboRingMesh.visible = false;
    this.comboHaloMesh.visible = false;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;

    this.pushHud(true);
  }

  public pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.audio.playPause(false);
    this.phase = 'paused';
    this.pushHud(true);
  }

  public resumeGame(): void {
    if (this.phase !== 'paused') return;
    this.audio.unlock();
    this.audio.playPause(true);
    this.phase = 'playing';
    this.lastTime = performance.now();
    this.pushHud(true);
  }

  public turnStone(direction: 'left' | 'right'): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    this.audio.playTurn(direction);

    this.targetSteps += direction === 'left' ? -1 : 1;
    this.turnCount += 1;
    this.stonePulse = Math.max(this.stonePulse, 0.035);
    this.pushHud(true);
  }

  private clearProjectiles(): void {
    for (const p of this.projectiles) {
      this.scene.remove(p.group);
    }
    this.projectiles.length = 0;
  }

  private pickNextShapeType(): ShapeType {
    const pool: ShapeType[] = [];
    for (const t of SHAPE_ORDER) {
      pool.push(t);
      if (t !== this.lastSpawnedType) {
        pool.push(t);
      }
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    this.lastSpawnedType = chosen;
    return chosen;
  }

  private pickNextAttackSide(): AttackSide {
    if (this.score < 2) {
      const side = this.nextSideBias;
      this.nextSideBias = side === 'right' ? 'left' : 'right';
      return side;
    }
    return Math.random() < 0.5 ? 'left' : 'right';
  }

  private spawnProjectile(): void {
    const type = this.pickNextShapeType();
    const side = this.pickNextAttackSide();
    const template = this.shapeTemplates.get(type);
    if (!template) return;

    const lane = LANE_DIR[side];
    const group = template.clone();
    group.position.set(
      lane.nx * this.spawnDist,
      HOLE_CENTER_Y,
      lane.nz * this.spawnDist,
    );
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.05);
    this.scene.add(group);

    const diff = computeDifficultyState(this.score, this.streak);

    this.projectiles.push({
      id: this.nextId++,
      type,
      side,
      group,
      dist: this.spawnDist,
      speed: diff.speed,
      spawnAge: 0,
      state: 'telegraph',
    });

    const spec = SHAPE_SPECS[type];
    if (side === 'left') {
      this.leftRiftMat.emissive.setHex(spec.emissive);
    } else {
      this.rightRiftMat.emissive.setHex(spec.emissive);
    }
  }

  private computeNextSpawnInterval(): number {
    const diff = computeDifficultyState(this.score, this.streak);
    const jitter = (Math.random() - 0.5) * 0.12;
    return Math.max(0.72, diff.spawnInterval + jitter);
  }

  private pushHud(force = false): void {
    const leftShape = this.getLeftActiveShape();
    const rightShape = this.getRightActiveShape();
    const nextProj = this.getNextIncomingProjectile();
    const nextShape = nextProj ? nextProj.type : null;
    const multiplier = getComboMultiplier(this.streak);
    const diff = computeDifficultyState(this.score, this.streak);

    const key = `${this.phase}|${this.score}|${this.bestScore}|${this.hearts}|${this.streak}|${this.maxStreak}|${multiplier}|${this.lastPoints}|${diff.speedScale}|${diff.level}|${leftShape}|${rightShape}|${nextShape ?? 'none'}|${this.turnCount}`;
    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    this.onHudChange({
      phase: this.phase,
      score: this.score,
      bestScore: this.bestScore,
      hearts: this.hearts,
      maxHearts: MAX_HEARTS,
      streak: this.streak,
      maxStreak: this.maxStreak,
      multiplier,
      lastPoints: this.lastPoints,
      speedScale: diff.speedScale,
      difficultyLevel: diff.level,
      leftShape,
      rightShape,
      nextShape,
      turnCount: this.turnCount,
    });
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(() => this.tick());
    } else {
      this.frameId = requestAnimationFrame(() => this.tick());
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick(): void {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    if (!this.contextLost) {
      this.updateSimulation(dt, now * 0.001);
      this.renderer.render(this.scene, this.camera);
    }

    this.scheduleNextFrame();
  }

  private updateSimulation(dt: number, elapsed: number): void {
    this.cloudsGroup.children.forEach((c, idx) => {
      c.position.x += dt * (0.14 + idx * 0.03);
      if (c.position.x > 18) c.position.x = -18;
    });

    const floatY = Math.sin(elapsed * 1.4) * 0.05;
    this.islandRoot.position.y = floatY;
    this.stoneRoot.position.y = floatY;
    this.borderBoxGroup.position.y = 1.46 + floatY;
    this.leftRiftMesh.rotation.z += dt * 0.8;
    this.rightRiftMesh.rotation.z -= dt * 0.8;

    // Title Screen showcase
    if (this.phase === 'title') {
      this.stoneRotator.rotation.y += dt * 0.45;
      const cycleIdx = Math.floor(elapsed * 0.5) % 4;
      const previewSpec = SHAPE_SPECS[SHAPE_ORDER[cycleIdx]];
      _targetColor.setHex(previewSpec.color);
      _targetEdgeColor.setHex(previewSpec.rimColor);
      this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-5 * dt));
      this.borderEdgeMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-5 * dt));
      this.borderBoxMat.opacity = 0.13;
      this.borderEdgeMat.opacity = 0.85;
      this.updateParticles(dt);
      return;
    }

    if (this.phase === 'paused') {
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateCameraShake(dt);
      return;
    }

    // Horizontal 90-degree spring rotation around Y-axis
    const targetAngle = this.targetSteps * (Math.PI / 2);
    const stiffness = 360;
    const damping = 26;
    const force = (targetAngle - this.currentAngle) * stiffness;
    this.angularVelocity += (force - this.angularVelocity * damping) * dt;
    this.currentAngle += this.angularVelocity * dt;
    this.stoneRotator.rotation.y = this.currentAngle;

    this.stonePulse = THREE.MathUtils.damp(this.stonePulse, 0, 14, dt);
    const s = 1 + this.stonePulse;
    this.stoneRoot.scale.set(s, 1 - this.stonePulse * 0.4, s);

    // Highlight Front-Right and Front-Left hole rims
    const rightIdx = this.getRightActiveIndex();
    const leftIdx = this.getLeftActiveIndex();

    this.rimMaterials.forEach((mat, i) => {
      const targetEmissive = i === rightIdx || i === leftIdx ? 0.82 : 0.14;
      mat.emissiveIntensity = THREE.MathUtils.damp(
        mat.emissiveIntensity,
        targetEmissive,
        12,
        dt,
      );
    });

    this.damageFlash = THREE.MathUtils.damp(this.damageFlash, 0, 10, dt);
    this.successFlash = THREE.MathUtils.damp(this.successFlash, 0, 10, dt);

    const nextThreat = this.getNextIncomingProjectile();

    if (this.damageFlash > 0.02) {
      _targetColor.setHex(0xef4444);
      this.stoneBaseMat.emissive.copy(_targetColor);
      this.stoneBaseMat.emissiveIntensity = this.damageFlash * 0.7;
      this.coreLight.color.setHex(0xef4444);
      this.coreLight.intensity = 3.5 * this.damageFlash + 1.2;
    } else {
      this.stoneBaseMat.emissive.setHex(0x000000);
      this.stoneBaseMat.emissiveIntensity = 0;
      const tintSpec = nextThreat
        ? SHAPE_SPECS[nextThreat.type]
        : SHAPE_SPECS[this.getRightActiveShape()];
      _targetColor.setHex(tintSpec.color);
      this.coreLight.color.lerp(_targetColor, 1 - Math.exp(-10 * dt));
      this.coreLight.intensity = 1.6 + this.successFlash * 2.8;
    }

    const mult = getComboMultiplier(this.streak);

    // Update Transparent Square/Cube Border Color to match NEXT attacking shape
    if (nextThreat) {
      const nextSpec = SHAPE_SPECS[nextThreat.type];
      _targetColor.setHex(nextSpec.color);
      _targetEdgeColor.setHex(nextSpec.rimColor);
      this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-16 * dt));
      this.borderEdgeMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-16 * dt));
      const comboBoost = (mult - 1) * 0.025;
      this.borderBoxMat.opacity =
        0.15 + comboBoost + Math.sin(elapsed * (5 + mult)) * 0.03;
      this.borderEdgeMat.opacity = 0.92;
      this.borderBoxGroup.scale.setScalar(1.0 + this.successFlash * 0.06);

      if (nextThreat.side === 'left') {
        this.leftLaneMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-12 * dt));
        this.leftLaneMat.opacity = 0.36;
        this.rightLaneMat.opacity = 0.08;
      } else {
        this.rightLaneMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-12 * dt));
        this.rightLaneMat.opacity = 0.36;
        this.leftLaneMat.opacity = 0.08;
      }
    } else {
      this.borderBoxMat.opacity = THREE.MathUtils.damp(
        this.borderBoxMat.opacity,
        0.08,
        8,
        dt,
      );
      this.borderEdgeMat.opacity = THREE.MathUtils.damp(
        this.borderEdgeMat.opacity,
        0.45,
        8,
        dt,
      );
      this.leftLaneMat.opacity = 0.1;
      this.rightLaneMat.opacity = 0.1;
    }

    // Expanding translucent aura on clean pass-through
    if (this.passAuraLife > 0) {
      this.passAuraLife = Math.max(0, this.passAuraLife - dt * 2.8);
      const t = 1 - this.passAuraLife;
      this.passAuraMesh.scale.setScalar(1.0 + t * (0.65 + mult * 0.12));
      this.passAuraMat.opacity = this.passAuraLife * 0.3;
      if (this.passAuraLife <= 0) {
        this.passAuraMesh.visible = false;
      }
    }

    // Combo Shockwave Ring animation
    if (this.comboRingLife > 0) {
      this.comboRingLife = Math.max(0, this.comboRingLife - dt * 2.4);
      const t = 1 - this.comboRingLife;
      this.comboRingMesh.scale.setScalar(1.0 + t * (1.4 + mult * 0.35));
      this.comboRingMesh.position.y = 0.08 + floatY;
      this.comboRingMat.opacity = this.comboRingLife * 0.78;
      if (this.comboRingLife <= 0) {
        this.comboRingMesh.visible = false;
      }
    }

    // Persistent orbiting Combo Halo around stone base when multiplier >= 2
    if (mult >= 2 && this.phase === 'playing') {
      this.comboHaloMesh.visible = true;
      this.comboHaloMesh.position.y = 0.06 + floatY;
      this.comboHaloMesh.rotation.z += dt * (1.2 + mult * 0.65);
      const haloScale = 1.0 + (mult - 2) * 0.08 + Math.sin(elapsed * 6) * 0.03;
      this.comboHaloMesh.scale.setScalar(haloScale);
      const haloHex =
        mult >= 5 ? 0xf43f5e : mult >= 4 ? 0xf59e0b : mult >= 3 ? 0x22d3ee : 0xfde047;
      _targetColor.setHex(haloHex);
      this.comboHaloMat.color.lerp(_targetColor, 1 - Math.exp(-10 * dt));
      this.comboHaloMat.opacity = 0.42 + (mult - 2) * 0.1;
    } else {
      this.comboHaloMesh.visible = false;
    }

    // Spawn & simulate 45-degree Front-Left & Front-Right projectiles
    if (this.phase === 'playing') {
      const diff = computeDifficultyState(this.score, this.streak);
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        // Ensure a fair reaction gap from any shape still near the rift portal
        const tooClose = this.projectiles.some(
          (proj) => proj.state !== 'passing' && proj.dist > this.spawnDist - 2.1,
        );
        if (!tooClose) {
          this.spawnProjectile();
          this.spawnTimer = this.computeNextSpawnInterval();
        } else {
          this.spawnTimer = 0.12;
        }
      }

      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        const lane = LANE_DIR[p.side];
        p.spawnAge += dt;

        // Smoothly adapt in-flight speed to progressive difficulty (score + streak)
        p.speed = THREE.MathUtils.damp(p.speed, diff.speed, 4.5, dt);

        if (p.state === 'telegraph') {
          const t = Math.min(1, p.spawnAge / diff.telegraphDuration);
          const ease = 1 - Math.pow(1 - t, 3);
          p.group.scale.setScalar(0.05 + ease * 0.95);
          if (t >= 1) {
            p.state = 'approaching';
            p.group.scale.setScalar(1);
          }
          continue;
        }

        if (p.state === 'approaching') {
          p.dist -= p.speed * dt;
          p.group.position.set(
            lane.nx * p.dist,
            HOLE_CENTER_Y,
            lane.nz * p.dist,
          );

          if (p.dist <= STONE_ENTRY_DIST) {
            const alignedShape =
              p.side === 'right'
                ? this.getRightActiveShape()
                : this.getLeftActiveShape();
            const angleError = Math.abs(this.currentAngle - targetAngle);
            const isMatch = alignedShape === p.type && angleError < 0.72;

            if (isMatch) {
              p.state = 'passing';
              this.handleFitSuccess(p.type, p.side);
            } else {
              this.scene.remove(p.group);
              this.projectiles.splice(i, 1);
              this.handleMismatchImpact(p.type, p.side);
            }
          }
          continue;
        }

        if (p.state === 'passing') {
          p.dist -= Math.max(3.2, p.speed * 0.95) * dt;
          const px = lane.nx * p.dist;
          const pz = lane.nz * p.dist;
          p.group.position.set(px, HOLE_CENTER_Y, pz);

          // Leave glowing wake trail sparks while gliding through the stone tunnel
          if (p.dist > -2.0) {
            const spec = SHAPE_SPECS[p.type];
            this.spawnParticle(
              px + (Math.random() - 0.5) * 0.35,
              HOLE_CENTER_Y + (Math.random() - 0.5) * 0.35,
              pz + (Math.random() - 0.5) * 0.35,
              lane.nx * 0.7 + (Math.random() - 0.5) * 0.9,
              0.6 + Math.random() * 1.1,
              lane.nz * 0.7 + (Math.random() - 0.5) * 0.9,
              Math.random() > 0.35 ? spec.rimColor : 0xffffff,
              0.32 + Math.random() * 0.16,
              0.65 + Math.random() * 0.35,
              0.4,
              2.2,
            );
          }

          if (p.dist < -1.8) {
            const fade = Math.max(0.01, 1 - (-1.8 - p.dist) / 1.6);
            p.group.scale.setScalar(fade);
          }

          if (p.dist <= STONE_EXIT_DIST) {
            this.scene.remove(p.group);
            this.projectiles.splice(i, 1);
          }
        }
      }
    }

    this.updateParticles(dt);
    this.updateCameraShake(dt);
    this.pushHud(false);
  }

  private handleFitSuccess(type: ShapeType, side: AttackSide): void {
    const spec = SHAPE_SPECS[type];
    const prevMult = getComboMultiplier(this.streak);

    this.streak += 1;
    const mult = getComboMultiplier(this.streak);
    this.score += mult;
    this.lastPoints = mult;

    if (this.streak > this.maxStreak) {
      this.maxStreak = this.streak;
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.saveBestScore(this.bestScore);
    }

    if (this.streak > 0 && this.streak % 15 === 0 && this.hearts < MAX_HEARTS) {
      this.hearts += 1;
    }

    this.successFlash = 1.0;
    this.stonePulse = 0.06 + (mult - 1) * 0.012;

    // Translucent cube aura burst
    this.passAuraLife = 1.0;
    this.passAuraMat.color.setHex(spec.color);
    this.passAuraMesh.visible = true;
    this.passAuraMesh.scale.setScalar(1.0);

    // Ground Shockwave Ring whenever in a combo (streak >= 2)
    if (this.streak >= 2) {
      this.comboRingLife = 1.0;
      this.comboRingMesh.visible = true;
      this.comboRingMesh.scale.setScalar(1.0);
      this.comboRingMat.color.setHex(mult >= 3 ? 0xfde047 : spec.rimColor);
    }

    // Flare the matched carved hole rim directly on the stone
    const matchedIdx =
      side === 'right' ? this.getRightActiveIndex() : this.getLeftActiveIndex();
    if (this.rimMaterials[matchedIdx]) {
      this.rimMaterials[matchedIdx].emissiveIntensity = 3.2;
    }

    // Trigger stone hole pass-through particle system (radial rim burst + rising crown motes)
    this.spawnStoneHolePassEffects(type, side, mult);

    // Always trigger the successful match clip, layered with combo / tier-up / milestone clips
    this.audio.playFit(this.streak, side);
    if (mult > prevMult) {
      this.audio.playTierUp(mult);
    } else if (this.streak > 0 && this.streak % 10 === 0) {
      this.audio.playMilestone();
    } else if (mult >= 2) {
      this.audio.playCombo(mult, this.streak);
    }

    this.pushHud(true);
  }

  private handleMismatchImpact(type: ShapeType, side: AttackSide): void {
    const spec = SHAPE_SPECS[type];
    const lane = LANE_DIR[side];

    this.hearts = Math.max(0, this.hearts - 1);
    this.streak = 0;
    this.lastPoints = 0;

    this.hitstopTimer = 0.055;
    this.shakeIntensity = 0.34;
    this.damageFlash = 1.0;
    this.stonePulse = -0.075;
    this.comboHaloMesh.visible = false;

    const hitX = lane.nx * (STONE_ENTRY_DIST + 0.15);
    const hitZ = lane.nz * (STONE_ENTRY_DIST + 0.15);
    this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, spec.color, 18, 1.3);
    this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, 0xef4444, 10, 1.1);

    if (this.hearts <= 0) {
      this.phase = 'gameover';
      this.clearProjectiles();
      this.audio.playGameOver();
    } else {
      this.audio.playHit();
    }

    this.pushHud(true);
  }

  private updateParticles(dt: number): void {
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;

      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }

      const damping = Math.exp(-p.drag * dt);
      p.vx *= damping;
      p.vz *= damping;
      p.vy = p.vy * damping - p.gravity * dt;

      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += p.rx * dt;
      p.mesh.rotation.y += p.ry * dt;

      const t = p.life / p.maxLife;
      const curve = 1 - t * t;
      p.mesh.scale.setScalar(Math.max(0.01, p.startScale * curve));
    }
  }

  private updateCameraShake(dt: number): void {
    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 14, dt);
    if (this.shakeIntensity > 0.002) {
      this.camera.position.set(
        this.baseCamPos.x + (Math.random() - 0.5) * this.shakeIntensity,
        this.baseCamPos.y + (Math.random() - 0.5) * this.shakeIntensity,
        this.baseCamPos.z,
      );
    } else {
      this.camera.position.copy(this.baseCamPos);
    }
    this.camera.lookAt(this.lookTarget);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener(
      'webglcontextlost',
      this.handleContextLost,
    );
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.handleContextRestored,
    );

    this.clearProjectiles();
    this.audio.dispose();

    for (const g of this.disposables.geometries) g.dispose();
    for (const m of this.disposables.materials) m.dispose();
    for (const t of this.disposables.textures) t.dispose();
    if (this.pmremEnvTex) this.pmremEnvTex.dispose();

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
