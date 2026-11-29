import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameAudio } from './audio';
import {
  createAttackingShapeGroup,
  createCrackStageGroup,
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
  createInitialCompletedLevels,
  createInitialHighestLevels,
  generateDailyMissionsForDate,
  getIslandSpec,
  getLevelSpec,
  getLocalDateKey,
  getNextIslandSpec,
  getPowerupSpec,
  getSkinSpec,
  ISLANDS,
  POWERUP_SPECS,
} from './catalog';
import {
  animateTitanBossCrumble,
  applyIslandGateTheme,
  applyTitanBossTheme,
  createIslandGateRig,
  createTitanBossRig,
  IslandGateRig,
  resetIslandGateRig,
  resetTitanBossRig,
  TitanBossRig,
  triggerTitanBossCrumble,
  updateBossCrackVisuals,
} from './boss';
import {
  buildBossIslandSceneryGroup,
  buildIslandSceneryGroup,
  IslandPropDisposable,
} from './islands';
import {
  ActivePowerupTimers,
  BOSS_MAX_HEARTS,
  BossState,
  computeDifficultyState,
  DailyMission,
  DailyMissionKind,
  GameMode,
  GamePhase,
  getComboMultiplier,
  HudSnapshot,
  IslandId,
  LEVELS_PER_ISLAND,
  MAX_HEARTS,
  PowerupCounts,
  PowerupType,
  SHAPE_ORDER,
  SHAPE_SPECS,
  ShapeType,
  StoneSkinId,
} from './types';

type AttackSide = 'left' | 'right' | 'boss';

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

interface MenuOrbitShape {
  group: THREE.Group;
  baseAngle: number;
  orbitSpeed: number;
  radius: number;
  baseY: number;
  bobAmp: number;
  bobSpeed: number;
  tiltX: number;
  tiltZ: number;
  spinY: number;
  spinX: number;
  baseScale: number;
}

interface ShatterPart {
  obj: THREE.Object3D;
  initPos: THREE.Vector3;
  initRot: THREE.Euler;
  outDir: THREE.Vector3;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  bounced: boolean;
}

interface ShatterChunk {
  mesh: THREE.Mesh;
  active: boolean;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  baseScale: number;
  bounces: number;
}

const BEST_SCORE_KEY = 'stonegate_best_score_v1';
const COINS_KEY = 'stonegate_coins_v1';
const UNLOCKED_SKINS_KEY = 'stonegate_unlocked_skins_v1';
const EQUIPPED_SKIN_KEY = 'stonegate_equipped_skin_v1';
const UNLOCKED_ISLANDS_KEY = 'stonegate_unlocked_islands_v1';
const COMPLETED_ISLANDS_KEY = 'stonegate_completed_islands_v1';
const ACTIVE_ISLAND_KEY = 'stonegate_active_island_v1';
const ACTIVE_LEVEL_KEY = 'stonegate_active_level_v1';
const HIGHEST_LEVEL_BY_ISLAND_KEY = 'stonegate_highest_level_by_island_v1';
const COMPLETED_LEVELS_KEY = 'stonegate_completed_levels_v1';
const GAME_MODE_KEY = 'stonegate_mode_v1';
const POWERUPS_KEY = 'stonegate_powerups_v1';
const DAILY_MISSIONS_KEY = 'stonegate_daily_missions_v1';

const HOLE_CENTER_Y = 1.25;
const STONE_WALL_CENTER_Y = 1.35;
const STONE_WALL_RADIUS = 0.785;
const STONE_WALL_TILT = 0.142;
const STONE_ENTRY_DIST = 0.98;
const STONE_EXIT_DIST = -3.4;
const BOSS_Z = -14.2;
const BOSS_GATE_Z = -17.2;
const BOSS_SPAWN_DIST = 12.6;
const BOSS_COUNTER_HIT_DIST = 13.0;

// Unit normals for the two 45-degree front-facing lanes and the straight -Z boss lane
const LANE_DIR: Record<AttackSide, { nx: number; nz: number; rotY: number }> = {
  // Front-Left (-X, +Z) at -135 deg from +X
  left: { nx: -Math.SQRT1_2, nz: Math.SQRT1_2, rotY: (-3 * Math.PI) / 4 },
  // Front-Right (+X, +Z) at -45 deg from +X
  right: { nx: Math.SQRT1_2, nz: Math.SQRT1_2, rotY: -Math.PI / 4 },
  // Straight -Z toward Giant Titan Stone
  boss: { nx: 0, nz: -1, rotY: Math.PI / 2 },
};

// Pre-allocated scratch helpers (zero GC in render loop)
const _color = new THREE.Color();
const _targetColor = new THREE.Color();
const _targetEdgeColor = new THREE.Color();
const _dummy = new THREE.Object3D();
const _projVec = new THREE.Vector3();

export class StonegateEngine {
  private container: HTMLElement;
  private onHudChange: (snapshot: HudSnapshot) => void;
  private onComboPulse?: (
    x: number,
    y: number,
    color: string,
    multiplier: number,
    isTierUp: boolean,
  ) => void;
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

  // Scene Actors & Dynamic Skin/Island Visuals
  private islandRoot = new THREE.Group();
  private stoneRoot = new THREE.Group();
  private stoneRotator = new THREE.Group();
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private coreLight!: THREE.PointLight;
  private rimMaterials: THREE.MeshStandardMaterial[] = [];
  private stoneBaseMat!: THREE.MeshStandardMaterial;

  private grassTopMat!: THREE.MeshStandardMaterial;
  private grassSideMat!: THREE.MeshStandardMaterial;
  private earthMat!: THREE.MeshStandardMaterial;
  private grassBladesMesh!: THREE.InstancedMesh;
  private bossGrassBladesMesh!: THREE.InstancedMesh;
  private standardIslandGroup = new THREE.Group();
  private bossIslandGroup = new THREE.Group();
  private cloudMat!: THREE.MeshStandardMaterial;
  private islandSceneryGroup: THREE.Group | null = null;
  private bossSceneryGroup: THREE.Group | null = null;
  private islandSceneryDisposables: IslandPropDisposable = {
    geometries: [],
    materials: [],
  };
  private bossSceneryDisposables: IslandPropDisposable = {
    geometries: [],
    materials: [],
  };
  private lastBossShadowState: boolean | null = null;
  private skyTexCache = new Map<IslandId, THREE.CanvasTexture>();
  private grassTexCache = new Map<IslandId, THREE.CanvasTexture>();
  private stoneTexCache = new Map<StoneSkinId, THREE.CanvasTexture>();

  // Glowing blue stone interior + progressive cracks + shatter physics
  private innerBlueMats: THREE.MeshStandardMaterial[] = [];
  private innerAuraMesh!: THREE.Mesh;
  private innerAuraMat!: THREE.MeshBasicMaterial;
  private crackGlowMat!: THREE.MeshStandardMaterial;
  private crackStageGroups: THREE.Group[][] = [[], [], [], []];
  private monolithParts: ShatterPart[] = [];
  private shatterChunks: ShatterChunk[] = [];
  private shattered = false;
  private shatterTime = 0;

  // Main menu 3D orbiting shapes
  private menuOrbitGroup = new THREE.Group();
  private menuOrbitShapes: MenuOrbitShape[] = [];
  private menuOrbitBlend = 1;
  private playRigBlend = 0;

  // 45-degree Front-Left & Front-Right lanes, rift portals, and Boss lane
  private leftLaneMesh!: THREE.Mesh;
  private leftLaneMat!: THREE.MeshBasicMaterial;
  private rightLaneMesh!: THREE.Mesh;
  private rightLaneMat!: THREE.MeshBasicMaterial;
  private bossLaneMesh!: THREE.Mesh;
  private bossLaneMat!: THREE.MeshBasicMaterial;
  private leftRiftMesh!: THREE.Mesh;
  private leftRiftMat!: THREE.MeshStandardMaterial;
  private rightRiftMesh!: THREE.Mesh;
  private rightRiftMat!: THREE.MeshStandardMaterial;
  private titanRig!: TitanBossRig;
  private islandGateRig!: IslandGateRig;
  private shieldDomeMesh!: THREE.Mesh;
  private shieldDomeMat!: THREE.MeshBasicMaterial;
  private bossGateOpenedAudioPlayed = false;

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

  // Simulation & Progression State
  private phase: GamePhase = 'title';
  private mode: GameMode = 'progressive';
  private score = 0;
  private bestScore = 0;
  private coins = 0;
  private runCoins = 0;
  private bonusChestCoins = 0;
  private hearts = MAX_HEARTS;
  private streak = 0;
  private maxStreak = 0;
  private lastPoints = 0;
  private turnCount = 0;

  private equippedSkin: StoneSkinId = 'limestone';
  private unlockedSkins: StoneSkinId[] = ['limestone'];
  private activeIsland: IslandId = 'meadow';
  private activeLevel = 1;
  private unlockedIslands: IslandId[] = ['meadow'];
  private completedIslands: IslandId[] = [];
  private highestLevelByIsland: Record<IslandId, number> =
    createInitialHighestLevels();
  private completedLevelsByIsland: Record<IslandId, number[]> =
    createInitialCompletedLevels();
  private newlyUnlockedIsland: IslandId | null = null;

  // Powerups & Daily Missions State
  private powerupCounts: PowerupCounts = {
    shield: 2,
    doubleCoins: 2,
    slowTime: 2,
  };
  private shieldSec = 0;
  private doubleCoinsSec = 0;
  private slowTimeSec = 0;
  private dailyMissionsDate = getLocalDateKey();
  private dailyMissions: DailyMission[] = generateDailyMissionsForDate(
    this.dailyMissionsDate,
  );

  // Boss & Cutscene State
  private bossState: BossState = 'none';
  private bossHp = 0;
  private bossMaxHp = 4;
  private bossStunShape: ShapeType | null = null;
  private bossStunTimer = 0;
  private bossStunDuration = 4.8;
  private bossBarrageFired = 0;
  private bossBarrageCleared = 0;
  private bossBarrageTotal = 4;
  private bossRecoverTimer = 0;
  private bossHitFlash = 0;
  private bossDefeatTimer = 0;
  private cutsceneTimer = 0;
  private cutsceneDuration = 3.6;
  private counterShot: {
    type: ShapeType;
    group: THREE.Group;
    dist: number;
    speed: number;
  } | null = null;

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
  private menuCamPos = new THREE.Vector3(0, 4.1, 10.2);
  private playCamPos = new THREE.Vector3(0, 5.1, 10.8);
  private bossCamPos = new THREE.Vector3(12.4, 6.6, -6.8);
  private currentCamPos = new THREE.Vector3(0, 4.1, 10.2);
  private menuLookTarget = new THREE.Vector3(0, 1.38, 0);
  private playLookTarget = new THREE.Vector3(0, 1.15, 0);
  private bossLookTarget = new THREE.Vector3(0, 2.0, -7.0);
  private lookTarget = new THREE.Vector3(0, 1.38, 0);
  private baseFov = 44;
  private bossFov = 48;

  // Wave Spawner
  private nextId = 1;
  private projectiles: ActiveProjectile[] = [];
  private spawnTimer = 0.5;
  private lastSpawnedType: ShapeType = 'triangle';
  private nextSideBias: 'left' | 'right' = 'right';
  private shapeTemplates = new Map<ShapeType, THREE.Group>();

  // Pooled Shard Particles
  private particles: ShardParticle[] = [];
  private lastHudKey = '';

  constructor(
    container: HTMLElement,
    onHudChange: (snapshot: HudSnapshot) => void,
    onComboPulse?: (
      x: number,
      y: number,
      color: string,
      multiplier: number,
      isTierUp: boolean,
    ) => void,
  ) {
    this.container = container;
    this.onHudChange = onHudChange;
    this.onComboPulse = onComboPulse;
    this.audio = new GameAudio();
    this.bestScore = this.loadNumber(BEST_SCORE_KEY, 0);
    this.coins = this.loadNumber(COINS_KEY, 0);
    this.mode = this.loadMode();
    this.unlockedSkins = this.loadStringArray<StoneSkinId>(UNLOCKED_SKINS_KEY, [
      'limestone',
    ]);
    this.equippedSkin = this.loadString<StoneSkinId>(
      EQUIPPED_SKIN_KEY,
      'limestone',
    );
    if (!this.unlockedSkins.includes(this.equippedSkin)) {
      this.equippedSkin = 'limestone';
    }
    this.unlockedIslands = this.loadStringArray<IslandId>(
      UNLOCKED_ISLANDS_KEY,
      ['meadow'],
    );
    this.completedIslands = this.loadStringArray<IslandId>(
      COMPLETED_ISLANDS_KEY,
      [],
    );
    this.loadLevelProgress();
    this.loadPowerups();
    this.loadDailyMissions();
    this.activeIsland = this.loadString<IslandId>(ACTIVE_ISLAND_KEY, 'meadow');
    if (!this.unlockedIslands.includes(this.activeIsland)) {
      this.activeIsland = 'meadow';
    }
    const maxUnlockedForActive = this.highestLevelByIsland[this.activeIsland] ?? 1;
    const savedLevel = this.loadNumber(ACTIVE_LEVEL_KEY, maxUnlockedForActive);
    this.activeLevel = Math.max(1, Math.min(maxUnlockedForActive, savedLevel));

    this.initRenderer();
    this.initScene();
    this.initLighting();
    this.initEnvironment();
    this.initRelicStone();
    this.initTemplatesAndParticles();
    this.applyIslandVisual(this.activeIsland);
    this.applyStoneSkinVisual(this.equippedSkin);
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

  private loadNumber(key: string, fallback: number): number {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? parseInt(raw, 10) : fallback;
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  private saveNumber(key: string, val: number): void {
    try {
      localStorage.setItem(key, String(val));
    } catch {
      // Ignore storage errors
    }
  }

  private loadString<T extends string>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return (raw as T) || fallback;
    } catch {
      return fallback;
    }
  }

  private saveString(key: string, val: string): void {
    try {
      localStorage.setItem(key, val);
    } catch {
      // Ignore storage errors
    }
  }

  private loadStringArray<T extends string>(key: string, fallback: T[]): T[] {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  private saveStringArray(key: string, arr: string[]): void {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch {
      // Ignore storage errors
    }
  }

  private loadMode(): GameMode {
    const raw = this.loadString<string>(GAME_MODE_KEY, 'progressive');
    return raw === 'endless' ? 'endless' : 'progressive';
  }

  private loadLevelProgress(): void {
    try {
      const rawHighest = localStorage.getItem(HIGHEST_LEVEL_BY_ISLAND_KEY);
      if (rawHighest) {
        const parsed = JSON.parse(rawHighest) as Partial<Record<IslandId, number>>;
        for (const isl of ISLANDS) {
          const val = parsed[isl.id];
          if (typeof val === 'number' && val >= 1 && val <= LEVELS_PER_ISLAND) {
            this.highestLevelByIsland[isl.id] = val;
          }
        }
      }
      const rawCompleted = localStorage.getItem(COMPLETED_LEVELS_KEY);
      if (rawCompleted) {
        const parsed = JSON.parse(rawCompleted) as Partial<
          Record<IslandId, number[]>
        >;
        for (const isl of ISLANDS) {
          const arr = parsed[isl.id];
          if (Array.isArray(arr)) {
            this.completedLevelsByIsland[isl.id] = arr.filter(
              (n) => typeof n === 'number' && n >= 1 && n <= LEVELS_PER_ISLAND,
            );
          }
        }
      }
    } catch {
      // Ignore storage errors
    }

    // Ensure pre-update completed islands carry all 15 levels forward cleanly
    for (const cid of this.completedIslands) {
      this.highestLevelByIsland[cid] = LEVELS_PER_ISLAND;
      if (this.completedLevelsByIsland[cid].length < LEVELS_PER_ISLAND) {
        this.completedLevelsByIsland[cid] = Array.from(
          { length: LEVELS_PER_ISLAND },
          (_, i) => i + 1,
        );
      }
    }
  }

  private saveLevelProgress(): void {
    try {
      localStorage.setItem(
        HIGHEST_LEVEL_BY_ISLAND_KEY,
        JSON.stringify(this.highestLevelByIsland),
      );
      localStorage.setItem(
        COMPLETED_LEVELS_KEY,
        JSON.stringify(this.completedLevelsByIsland),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private loadPowerups(): void {
    try {
      const raw = localStorage.getItem(POWERUPS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PowerupCounts>;
      this.powerupCounts = {
        shield:
          typeof parsed.shield === 'number' && parsed.shield >= 0
            ? Math.floor(parsed.shield)
            : 2,
        doubleCoins:
          typeof parsed.doubleCoins === 'number' && parsed.doubleCoins >= 0
            ? Math.floor(parsed.doubleCoins)
            : 2,
        slowTime:
          typeof parsed.slowTime === 'number' && parsed.slowTime >= 0
            ? Math.floor(parsed.slowTime)
            : 2,
      };
    } catch {
      // Ignore storage errors
    }
  }

  private savePowerups(): void {
    try {
      localStorage.setItem(POWERUPS_KEY, JSON.stringify(this.powerupCounts));
    } catch {
      // Ignore storage errors
    }
  }

  private loadDailyMissions(): void {
    const today = getLocalDateKey();
    try {
      const raw = localStorage.getItem(DAILY_MISSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          date?: string;
          missions?: DailyMission[];
        };
        if (
          parsed.date === today &&
          Array.isArray(parsed.missions) &&
          parsed.missions.length > 0
        ) {
          this.dailyMissionsDate = today;
          this.dailyMissions = parsed.missions;
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }
    this.dailyMissionsDate = today;
    this.dailyMissions = generateDailyMissionsForDate(today);
    this.saveDailyMissions();
  }

  private saveDailyMissions(): void {
    try {
      localStorage.setItem(
        DAILY_MISSIONS_KEY,
        JSON.stringify({
          date: this.dailyMissionsDate,
          missions: this.dailyMissions,
        }),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private syncDailyMissionsDate(): void {
    const today = getLocalDateKey();
    if (today !== this.dailyMissionsDate) {
      this.dailyMissionsDate = today;
      this.dailyMissions = generateDailyMissionsForDate(today);
      this.saveDailyMissions();
    }
  }

  private recordMissionProgress(
    kind: DailyMissionKind,
    amount: number,
    mode: 'add' | 'max' = 'add',
  ): void {
    this.syncDailyMissionsDate();
    let changed = false;
    this.dailyMissions = this.dailyMissions.map((m) => {
      if (m.kind !== kind || m.claimed) return m;
      const next =
        mode === 'max'
          ? Math.min(m.target, Math.max(m.progress, amount))
          : Math.min(m.target, m.progress + amount);
      if (next !== m.progress) {
        changed = true;
        return { ...m, progress: next };
      }
      return m;
    });
    if (changed) {
      this.saveDailyMissions();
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

    const island = getIslandSpec(this.activeIsland);
    const skyTex = createSkyBackdropTexture(island);
    this.skyTexCache.set(island.id, skyTex);
    this.disposables.textures.push(skyTex);
    this.scene.background = skyTex;
    this.scene.fog = new THREE.FogExp2(island.fogColor, island.fogDensity);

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
    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x4d7c0f, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfffbeb, 2.3);
    this.keyLight.position.set(6.5, 12.0, 8.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 35;
    const d = 7;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0xbae6fd, 1.0);
    this.rimLight.position.set(-6.5, 5.5, -7.0);
    this.scene.add(this.rimLight);

    // Vivid glowing blue core illumination radiating from inside the monolith
    this.coreLight = new THREE.PointLight(0x38bdf8, 3.6, 8.5, 1.6);
    this.coreLight.position.set(0, HOLE_CENTER_Y, 0);
    this.scene.add(this.coreLight);
  }

  private initEnvironment(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const island = getIslandSpec(this.activeIsland);

    // 1. Floating Diamond Grassy Island (aligned with 45-degree lanes)
    const grassTex = createGrassTurfTexture(maxAniso, island);
    this.grassTexCache.set(island.id, grassTex);
    this.disposables.textures.push(grassTex);

    const grassTopGeo = new THREE.BoxGeometry(5.2, 0.34, 5.2);
    this.disposables.geometries.push(grassTopGeo);
    this.grassTopMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.85,
      metalness: 0.02,
    });
    this.grassSideMat = new THREE.MeshStandardMaterial({
      color: island.grassSideHex,
      roughness: 0.9,
      metalness: 0.02,
    });
    this.disposables.materials.push(this.grassTopMat, this.grassSideMat);

    const grassDeck = new THREE.Mesh(grassTopGeo, [
      this.grassSideMat,
      this.grassSideMat,
      this.grassTopMat,
      this.grassSideMat,
      this.grassSideMat,
      this.grassSideMat,
    ]);
    grassDeck.position.set(0, -0.17, 0);
    grassDeck.rotation.y = Math.PI / 4;
    grassDeck.receiveShadow = true;
    grassDeck.castShadow = true;
    this.standardIslandGroup.add(grassDeck);

    const earthGeo = new THREE.CylinderGeometry(3.65, 1.0, 1.7, 4);
    this.disposables.geometries.push(earthGeo);
    this.earthMat = new THREE.MeshStandardMaterial({
      color: island.earthHex,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    });
    this.disposables.materials.push(this.earthMat);
    const earthBase = new THREE.Mesh(earthGeo, this.earthMat);
    earthBase.position.set(0, -1.16, 0);
    earthBase.castShadow = true;
    this.standardIslandGroup.add(earthBase);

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
      color: 0xffffff,
      roughness: 0.82,
      metalness: 0.02,
      flatShading: true,
    });
    this.disposables.materials.push(bladeMat);

    this.grassBladesMesh = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
    const blades = this.grassBladesMesh;
    const grassPalette = island.grassPalette;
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
    this.standardIslandGroup.add(blades);
    this.islandRoot.add(this.standardIslandGroup);

    // 2B. Expanded Octagonal Boss Battle Island (spans player stone + distant Giant Titan + perimeter arena)
    const bossDeckGeo = new THREE.CylinderGeometry(7.8, 7.8, 0.34, 8);
    const bossEarthGeo = new THREE.CylinderGeometry(7.5, 2.5, 3.6, 8);
    const bossSpireGeo = new THREE.CylinderGeometry(4.2, 0.8, 2.8, 6);
    const bossContactGeo = new THREE.PlaneGeometry(4.8, 4.8);
    this.disposables.geometries.push(
      bossDeckGeo,
      bossEarthGeo,
      bossSpireGeo,
      bossContactGeo,
    );

    const bossDeck = new THREE.Mesh(bossDeckGeo, [
      this.grassSideMat,
      this.grassTopMat,
      this.grassSideMat,
    ]);
    bossDeck.position.set(0, -0.17, -7.3);
    bossDeck.rotation.y = Math.PI / 8;
    bossDeck.scale.set(0.86, 1, 1.6);
    bossDeck.receiveShadow = true;
    bossDeck.castShadow = true;
    this.bossIslandGroup.add(bossDeck);

    const bossEarth = new THREE.Mesh(bossEarthGeo, this.earthMat);
    bossEarth.position.set(0, -2.14, -7.3);
    bossEarth.rotation.y = Math.PI / 8;
    bossEarth.scale.set(0.86, 1, 1.6);
    bossEarth.castShadow = true;
    this.bossIslandGroup.add(bossEarth);

    const bossSpire = new THREE.Mesh(bossSpireGeo, this.earthMat);
    bossSpire.position.set(0, -4.8, -7.8);
    bossSpire.castShadow = true;
    this.bossIslandGroup.add(bossSpire);

    const bossContactPlane = new THREE.Mesh(bossContactGeo, contactMat);
    bossContactPlane.rotation.x = -Math.PI / 2;
    bossContactPlane.position.set(0, 0.02, BOSS_Z);
    this.bossIslandGroup.add(bossContactPlane);

    const bossBladeCount = 320;
    this.bossGrassBladesMesh = new THREE.InstancedMesh(
      bladeGeo,
      bladeMat,
      bossBladeCount,
    );
    const bossBlades = this.bossGrassBladesMesh;
    for (let i = 0; i < bossBladeCount; i++) {
      let lx = 0;
      let lz = 0;
      if (i < 250) {
        const edge = i % 8;
        const a0 = (edge * Math.PI) / 4 + Math.PI / 8;
        const a1 = ((edge + 1) * Math.PI) / 4 + Math.PI / 8;
        const t = ((i * 73) % 100) / 100;
        const inset = 0.89 + (((i * 31) % 100) / 100) * 0.07;
        const rx =
          (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * 7.7 * inset * 0.86;
        const rz =
          -7.3 +
          (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * 7.7 * inset * 1.6;
        lx = rx;
        lz = rz;
      } else {
        const a = ((i - 250) / 70) * Math.PI * 2;
        const r = 1.28 + (((i * 41) % 100) / 100) * 0.45;
        lx = Math.cos(a) * r;
        lz = Math.sin(a) * r;
      }

      const scaleY = 0.85 + (((i * 29) % 100) / 100) * 0.72;
      const scaleXZ = 0.88 + (((i * 17) % 100) / 100) * 0.48;
      _dummy.position.set(lx, 0, lz);
      _dummy.rotation.set(
        (((i * 13) % 100) / 100 - 0.5) * 0.35,
        (((i * 53) % 100) / 100) * Math.PI,
        (((i * 19) % 100) / 100 - 0.5) * 0.35,
      );
      _dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      _dummy.updateMatrix();
      bossBlades.setMatrixAt(i, _dummy.matrix);

      _color.setHex(grassPalette[i % grassPalette.length]);
      bossBlades.setColorAt(i, _color);
    }
    bossBlades.instanceMatrix.needsUpdate = true;
    if (bossBlades.instanceColor) bossBlades.instanceColor.needsUpdate = true;
    bossBlades.computeBoundingSphere();
    this.bossIslandGroup.add(bossBlades);

    this.bossIslandGroup.visible = false;
    this.islandRoot.add(this.bossIslandGroup);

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

    // Boss -Z attack/counter lane guide
    const bossLaneGeo = new THREE.PlaneGeometry(12.0, 0.48);
    this.disposables.geometries.push(bossLaneGeo);
    this.bossLaneMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.disposables.materials.push(this.bossLaneMat);
    this.bossLaneMesh = new THREE.Mesh(bossLaneGeo, this.bossLaneMat);
    this.bossLaneMesh.rotation.order = 'YXZ';
    this.bossLaneMesh.rotation.y = Math.PI / 2;
    this.bossLaneMesh.rotation.x = -Math.PI / 2;
    this.bossLaneMesh.position.set(0, 0.05, -7.1);
    this.bossLaneMesh.visible = false;
    this.scene.add(this.bossLaneMesh);

    // Giant Titan Boss Rig at (0, 0, BOSS_Z) facing +Z toward the player's stone
    const bossBump = createStoneBumpTexture(maxAniso);
    this.disposables.textures.push(bossBump);
    this.titanRig = createTitanBossRig(island, bossBump, this.disposables);
    this.titanRig.root.position.set(0, 0, BOSS_Z);
    this.titanRig.root.visible = false;
    this.scene.add(this.titanRig.root);

    // Monumental Island Gate behind the Titan Boss (opens when Titan crumbles)
    this.islandGateRig = createIslandGateRig(island, this.disposables);
    this.islandGateRig.root.position.set(0, 0, BOSS_GATE_Z);
    this.islandGateRig.root.visible = false;
    this.scene.add(this.islandGateRig.root);

    // Translucent 3D Aegis Shield Dome around player's stone
    const shieldGeo = new THREE.IcosahedronGeometry(1.78, 1);
    this.disposables.geometries.push(shieldGeo);
    this.shieldDomeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      wireframe: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.disposables.materials.push(this.shieldDomeMat);
    this.shieldDomeMesh = new THREE.Mesh(shieldGeo, this.shieldDomeMat);
    this.shieldDomeMesh.position.set(0, 1.42, 0);
    this.shieldDomeMesh.visible = false;
    this.stoneRoot.add(this.shieldDomeMesh);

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

    // 6. Distant stylized clouds in the sky
    const cloudGeo = new THREE.SphereGeometry(1, 10, 8);
    this.disposables.geometries.push(cloudGeo);
    this.cloudMat = new THREE.MeshStandardMaterial({
      color: island.cloudColorHex,
      roughness: 0.95,
      metalness: 0,
      flatShading: true,
    });
    this.disposables.materials.push(this.cloudMat);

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
        const m = new THREE.Mesh(cloudGeo, this.cloudMat);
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
    const initialSkin = getSkinSpec(this.equippedSkin);
    const stoneAlbedo = createStoneAlbedoTexture(maxAniso, initialSkin);
    this.stoneTexCache.set(initialSkin.id, stoneAlbedo);
    const stoneBump = createStoneBumpTexture(maxAniso);
    this.disposables.textures.push(stoneAlbedo, stoneBump);

    this.stoneBaseMat = new THREE.MeshStandardMaterial({
      map: stoneAlbedo,
      bumpMap: stoneBump,
      bumpScale: initialSkin.bumpScale,
      color: initialSkin.tintHex,
      roughness: initialSkin.roughness,
      metalness: initialSkin.metalness,
    });
    this.disposables.materials.push(this.stoneBaseMat);

    // Progressive crack materials (dark fissure + glowing blue inner core vein)
    const crackDarkMat = new THREE.MeshBasicMaterial({
      color: 0x161412,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.crackGlowMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x0ea5e9,
      emissiveIntensity: 2.4,
      roughness: 0.25,
      metalness: 0.1,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.disposables.materials.push(crackDarkMat, this.crackGlowMat);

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

      // Attach 4 progressive crack stage clusters flush on the outer stone surface
      for (let stage = 0; stage < 4; stage++) {
        const crackGroup = createCrackStageGroup(
          stage,
          crackDarkMat,
          this.crackGlowMat,
          this.disposables,
        );
        crackGroup.rotation.y = Math.PI / 2;
        wallPivot.add(crackGroup);
        this.crackStageGroups[stage].push(crackGroup);
      }

      faceGroup.add(wallPivot);
      this.stoneRotator.add(faceGroup);

      this.monolithParts.push({
        obj: wallPivot,
        initPos: wallPivot.position.clone(),
        initRot: wallPivot.rotation.clone(),
        outDir: new THREE.Vector3(1, 0.28, 0).normalize(),
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        bounced: false,
      });
    });

    // Glowing Blue Stone Interior (energy floor well, ceiling crystal, inner corner rune pillars, volumetric glow)
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 2.3,
      roughness: 0.18,
      metalness: 0.1,
    });
    const innerDarkBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0369a1,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
      roughness: 0.28,
      metalness: 0.2,
    });
    this.innerBlueMats.push(innerCoreMat, innerDarkBlueMat);
    this.disposables.materials.push(innerCoreMat, innerDarkBlueMat);

    // Bottom glowing blue energy pool inside the monolith cavity
    const wellGeo = new THREE.CylinderGeometry(0.62, 0.72, 0.16, 16);
    this.disposables.geometries.push(wellGeo);
    const wellMesh = new THREE.Mesh(wellGeo, innerCoreMat);
    wellMesh.position.set(0, 0.08, 0);
    this.stoneRotator.add(wellMesh);

    // Upper glowing blue ceiling crystal inside the capstone
    const roofGeo = new THREE.CylinderGeometry(0.28, 0.48, 0.22, 8);
    this.disposables.geometries.push(roofGeo);
    const roofMesh = new THREE.Mesh(roofGeo, innerCoreMat);
    roofMesh.position.set(0, 2.38, 0);
    this.stoneRotator.add(roofMesh);
    this.monolithParts.push({
      obj: roofMesh,
      initPos: roofMesh.position.clone(),
      initRot: roofMesh.rotation.clone(),
      outDir: new THREE.Vector3(0, 1, 0),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      bounced: false,
    });

    // Volumetric glowing blue inner aura cylinder visible through all 4 holes
    const innerAuraGeo = new THREE.CylinderGeometry(0.4, 0.58, 2.24, 16, 1, true);
    this.disposables.geometries.push(innerAuraGeo);
    this.innerAuraMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.materials.push(this.innerAuraMat);
    this.innerAuraMesh = new THREE.Mesh(innerAuraGeo, this.innerAuraMat);
    this.innerAuraMesh.position.set(0, 1.24, 0);
    this.stoneRotator.add(this.innerAuraMesh);

    // 4 vertical glowing blue corner energy ribs tucked inside the stone corners (never blocking holes)
    const innerRibGeo = new THREE.CylinderGeometry(0.06, 0.09, 2.2, 6);
    this.disposables.geometries.push(innerRibGeo);
    const cornerAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    cornerAngles.forEach((a) => {
      const innerRib = new THREE.Mesh(innerRibGeo, innerDarkBlueMat);
      const ir = 0.67;
      innerRib.position.set(Math.cos(a) * ir, 1.22, Math.sin(a) * ir);
      innerRib.rotation.z = Math.cos(a) * 0.14;
      innerRib.rotation.x = -Math.sin(a) * 0.14;
      this.stoneRotator.add(innerRib);
      this.monolithParts.push({
        obj: innerRib,
        initPos: innerRib.position.clone(),
        initRot: innerRib.rotation.clone(),
        outDir: new THREE.Vector3(Math.cos(a), 0.35, Math.sin(a)).normalize(),
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        bounced: false,
      });
    });

    // 4 tapered outer corner stone ribs sitting at the 0/90/180/270 corners
    const cornerGeo = new THREE.CylinderGeometry(0.14, 0.24, 2.74, 6);
    this.disposables.geometries.push(cornerGeo);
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
      this.monolithParts.push({
        obj: col,
        initPos: col.position.clone(),
        initRot: col.rotation.clone(),
        outDir: new THREE.Vector3(Math.cos(a), 0.4, Math.sin(a)).normalize(),
        vel: new THREE.Vector3(),
        rotVel: new THREE.Vector3(),
        bounced: false,
      });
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
    this.monolithParts.push({
      obj: capMesh,
      initPos: capMesh.position.clone(),
      initRot: capMesh.rotation.clone(),
      outDir: new THREE.Vector3(0.15, 1.0, 0.15).normalize(),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      bounced: false,
    });

    this.stoneRoot.add(this.stoneRotator);
    this.scene.add(this.stoneRoot);
  }

  private initTemplatesAndParticles(): void {
    SHAPE_ORDER.forEach((type) => {
      const template = createAttackingShapeGroup(type, this.disposables);
      this.shapeTemplates.set(type, template);
    });

    // Main menu background: 3D shapes orbiting the glowing monolith
    SHAPE_ORDER.forEach((type, idx) => {
      const template = this.shapeTemplates.get(type);
      if (!template) return;

      // Hero orbiting ring (4 primary geometric shapes)
      const heroGroup = template.clone();
      heroGroup.scale.setScalar(0.82);
      this.menuOrbitGroup.add(heroGroup);
      this.menuOrbitShapes.push({
        group: heroGroup,
        baseAngle: (idx / SHAPE_ORDER.length) * Math.PI * 2,
        orbitSpeed: 0.48,
        radius: 2.75,
        baseY: 1.55,
        bobAmp: 0.34,
        bobSpeed: 1.5 + idx * 0.2,
        tiltX: 0.24,
        tiltZ: -0.18,
        spinY: 0.9,
        spinX: 0.35,
        baseScale: 0.82,
      });

      // Secondary outer counter-orbiting accent shapes
      const miniGroup = template.clone();
      miniGroup.scale.setScalar(0.42);
      this.menuOrbitGroup.add(miniGroup);
      this.menuOrbitShapes.push({
        group: miniGroup,
        baseAngle: (idx / SHAPE_ORDER.length) * Math.PI * 2 + Math.PI / 4,
        orbitSpeed: -0.34,
        radius: 3.65,
        baseY: 2.35,
        bobAmp: 0.42,
        bobSpeed: 1.15 + idx * 0.15,
        tiltX: -0.28,
        tiltZ: 0.22,
        spinY: -1.15,
        spinX: 0.45,
        baseScale: 0.42,
      });
    });
    this.scene.add(this.menuOrbitGroup);

    // 3D Stone & Blue Crystal Shatter Chunks (for full stone shatter on 0 hearts)
    const rockChunkGeo = new THREE.DodecahedronGeometry(0.24, 0);
    const blueShardGeo = new THREE.OctahedronGeometry(0.2, 0);
    this.disposables.geometries.push(rockChunkGeo, blueShardGeo);

    const blueShardMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 2.2,
      roughness: 0.15,
      metalness: 0.2,
    });
    this.disposables.materials.push(blueShardMat);

    for (let i = 0; i < 28; i++) {
      const isBlue = i % 4 === 0;
      const mesh = new THREE.Mesh(
        isBlue ? blueShardGeo : rockChunkGeo,
        isBlue ? blueShardMat : this.stoneBaseMat,
      );
      mesh.castShadow = !isBlue;
      mesh.receiveShadow = !isBlue;
      mesh.visible = false;
      this.scene.add(mesh);

      this.shatterChunks.push({
        mesh,
        active: false,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        baseScale: 0.65 + (i % 5) * 0.22,
        bounces: 0,
      });
    }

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
    const inBossArena = this.isBossArenaActive();

    this.baseFov = isPortrait ? 52 : 44;
    this.bossFov = isPortrait ? 56 : 48;
    this.camera.fov = inBossArena ? this.bossFov : this.baseFov;

    const bossTanHalf = Math.tan(THREE.MathUtils.degToRad(this.bossFov * 0.5));
    const bossSpanNeeded = isPortrait ? 9.2 : 10.2;
    const bossCamX = THREE.MathUtils.clamp(
      bossSpanNeeded / (bossTanHalf * Math.max(0.5, aspect)),
      12.4,
      30.0,
    );

    this.playCamPos.set(0, isPortrait ? 5.6 : 5.0, isPortrait ? 13.0 : 10.6);
    this.bossCamPos.set(
      bossCamX,
      6.8 + (bossCamX - 12.4) * 0.29,
      -6.6,
    );
    this.menuCamPos.set(
      isPortrait ? 0 : 0.45,
      isPortrait ? 4.35 : 3.9,
      isPortrait ? 11.6 : 9.5,
    );
    this.playLookTarget.set(0, 1.15, 0);
    this.bossLookTarget.set(0, 2.1, -8.0);
    this.menuLookTarget.set(0, 1.48, 0);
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

    if (this.phase === 'title') {
      this.currentCamPos.copy(this.menuCamPos);
      this.lookTarget.copy(this.menuLookTarget);
    } else if (inBossArena) {
      this.currentCamPos.copy(this.bossCamPos);
      this.lookTarget.copy(this.bossLookTarget);
    } else {
      this.currentCamPos.copy(this.playCamPos);
      this.lookTarget.copy(this.playLookTarget);
    }

    this.camera.position.copy(this.currentCamPos);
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

  public getBossFacingShape(): ShapeType {
    return SHAPE_ORDER[this.getRightActiveIndex()];
  }

  private isBossLevelSelected(): boolean {
    return (
      this.mode === 'progressive' &&
      getLevelSpec(this.activeIsland, this.activeLevel).isBoss
    );
  }

  private isBossArenaActive(): boolean {
    return (
      this.isBossLevelSelected() &&
      (this.phase === 'boss_cutscene' ||
        this.phase === 'playing' ||
        this.phase === 'paused' ||
        this.phase === 'gameover')
    );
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

  private getActiveMaxHearts(): number {
    return this.isBossLevelSelected() ? BOSS_MAX_HEARTS : MAX_HEARTS;
  }

  public isTutorialUnlimitedHearts(): boolean {
    return (
      this.mode === 'progressive' &&
      this.activeIsland === 'meadow' &&
      this.activeLevel <= 3
    );
  }

  private updateCrackStages(): void {
    const maxH = this.getActiveMaxHearts();
    const missing = Math.max(0, maxH - this.hearts);
    const damageLevel =
      missing <= 0
        ? 0
        : Math.min(4, Math.ceil((missing / maxH) * 4));
    for (let stage = 0; stage < this.crackStageGroups.length; stage++) {
      const visible = stage < damageLevel;
      const groups = this.crackStageGroups[stage];
      for (let g = 0; g < groups.length; g++) {
        groups[g].visible = visible;
      }
    }
  }

  private resetMonolithIntegrity(): void {
    this.shattered = false;
    this.shatterTime = 0;
    this.innerAuraMesh.visible = true;
    this.innerAuraMat.opacity = 0.26;
    this.borderBoxGroup.visible = true;

    for (const part of this.monolithParts) {
      part.obj.position.copy(part.initPos);
      part.obj.rotation.copy(part.initRot);
      part.vel.set(0, 0, 0);
      part.rotVel.set(0, 0, 0);
      part.bounced = false;
    }

    for (const chunk of this.shatterChunks) {
      chunk.active = false;
      chunk.mesh.visible = false;
    }

    this.updateCrackStages();
  }

  private triggerStoneShatter(): void {
    this.shattered = true;
    this.shatterTime = 0;
    this.innerAuraMesh.visible = false;
    this.borderBoxGroup.visible = false;
    this.comboHaloMesh.visible = false;

    for (const part of this.monolithParts) {
      const speed = 3.2 + Math.random() * 2.8;
      part.vel.set(
        part.outDir.x * speed + (Math.random() - 0.5) * 1.6,
        part.outDir.y * speed + 2.2 + Math.random() * 2.4,
        part.outDir.z * speed + (Math.random() - 0.5) * 1.6,
      );
      part.rotVel.set(
        (Math.random() - 0.5) * 7.5,
        (Math.random() - 0.5) * 7.5,
        (Math.random() - 0.5) * 7.5,
      );
      part.bounced = false;
    }

    for (let i = 0; i < this.shatterChunks.length; i++) {
      const chunk = this.shatterChunks[i];
      const angle = (i / this.shatterChunks.length) * Math.PI * 2 + Math.random() * 0.4;
      const r = 0.25 + Math.random() * 0.65;
      const y = 0.35 + Math.random() * 2.2;
      const speed = 3.5 + Math.random() * 4.5;

      chunk.active = true;
      chunk.bounces = 0;
      chunk.vx = Math.cos(angle) * speed;
      chunk.vy = 2.6 + Math.random() * 4.8;
      chunk.vz = Math.sin(angle) * speed;
      chunk.rx = (Math.random() - 0.5) * 12;
      chunk.ry = (Math.random() - 0.5) * 12;
      chunk.rz = (Math.random() - 0.5) * 12;

      chunk.mesh.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      chunk.mesh.scale.setScalar(chunk.baseScale);
      chunk.mesh.visible = true;
    }

    // Dramatic blue & stone burst from the hollow monolith core
    this.spawnBurst(0, HOLE_CENTER_Y, 0, 0x38bdf8, 28, 1.8);
    this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0xa8a090, 22, 1.5);
  }

  private applyStoneSkinVisual(skinId: StoneSkinId): void {
    const skin = getSkinSpec(skinId);
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    let tex = this.stoneTexCache.get(skin.id);
    if (!tex) {
      tex = createStoneAlbedoTexture(maxAniso, skin);
      this.stoneTexCache.set(skin.id, tex);
      this.disposables.textures.push(tex);
    }

    this.stoneBaseMat.map = tex;
    this.stoneBaseMat.color.setHex(skin.tintHex);
    this.stoneBaseMat.roughness = skin.roughness;
    this.stoneBaseMat.metalness = skin.metalness;
    this.stoneBaseMat.bumpScale = skin.bumpScale;
    this.stoneBaseMat.needsUpdate = true;
  }

  private disposeCurrentIslandScenery(): void {
    if (this.islandSceneryGroup) {
      this.standardIslandGroup.remove(this.islandSceneryGroup);
      this.islandSceneryGroup = null;
    }
    for (const g of this.islandSceneryDisposables.geometries) g.dispose();
    for (const m of this.islandSceneryDisposables.materials) m.dispose();
    this.islandSceneryDisposables.geometries.length = 0;
    this.islandSceneryDisposables.materials.length = 0;

    if (this.bossSceneryGroup) {
      this.bossIslandGroup.remove(this.bossSceneryGroup);
      this.bossSceneryGroup = null;
    }
    for (const g of this.bossSceneryDisposables.geometries) g.dispose();
    for (const m of this.bossSceneryDisposables.materials) m.dispose();
    this.bossSceneryDisposables.geometries.length = 0;
    this.bossSceneryDisposables.materials.length = 0;
  }

  private applyIslandVisual(islandId: IslandId): void {
    const island = getIslandSpec(islandId);
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

    // Sky & Fog
    let skyTex = this.skyTexCache.get(island.id);
    if (!skyTex) {
      skyTex = createSkyBackdropTexture(island);
      this.skyTexCache.set(island.id, skyTex);
      this.disposables.textures.push(skyTex);
    }
    this.scene.background = skyTex;
    this.scene.fog = new THREE.FogExp2(island.fogColor, island.fogDensity);

    // Lighting temperature
    this.hemiLight.color.setHex(island.hemiSky);
    this.hemiLight.groundColor.setHex(island.hemiGround);
    this.keyLight.color.setHex(island.keyColor);
    this.rimLight.color.setHex(island.rimColor);

    // Grass deck & earth base
    let grassTex = this.grassTexCache.get(island.id);
    if (!grassTex) {
      grassTex = createGrassTurfTexture(maxAniso, island);
      this.grassTexCache.set(island.id, grassTex);
      this.disposables.textures.push(grassTex);
    }
    this.grassTopMat.map = grassTex;
    this.grassTopMat.needsUpdate = true;
    this.grassSideMat.color.setHex(island.grassSideHex);
    this.earthMat.color.setHex(island.earthHex);

    // Grass blade tuft palette (standard + boss arena)
    const bladeCount = this.grassBladesMesh.count;
    for (let i = 0; i < bladeCount; i++) {
      _color.setHex(island.grassPalette[i % island.grassPalette.length]);
      this.grassBladesMesh.setColorAt(i, _color);
    }
    if (this.grassBladesMesh.instanceColor) {
      this.grassBladesMesh.instanceColor.needsUpdate = true;
    }

    const bossBladeCount = this.bossGrassBladesMesh.count;
    for (let i = 0; i < bossBladeCount; i++) {
      _color.setHex(island.grassPalette[i % island.grassPalette.length]);
      this.bossGrassBladesMesh.setColorAt(i, _color);
    }
    if (this.bossGrassBladesMesh.instanceColor) {
      this.bossGrassBladesMesh.instanceColor.needsUpdate = true;
    }

    // Cloud tint
    this.cloudMat.color.setHex(island.cloudColorHex);

    // Unique 3D island scenery (standard & expanded boss arena)
    this.disposeCurrentIslandScenery();
    this.islandSceneryGroup = buildIslandSceneryGroup(
      island,
      this.islandSceneryDisposables,
    );
    this.standardIslandGroup.add(this.islandSceneryGroup);

    this.bossSceneryGroup = buildBossIslandSceneryGroup(
      island,
      this.bossSceneryDisposables,
    );
    this.bossIslandGroup.add(this.bossSceneryGroup);

    if (this.titanRig) {
      applyTitanBossTheme(this.titanRig, island);
    }
    if (this.islandGateRig) {
      applyIslandGateTheme(this.islandGateRig, island);
    }
  }

  public setGameMode(mode: GameMode): void {
    if (this.mode === mode) return;
    this.mode = mode;
    this.saveString(GAME_MODE_KEY, mode);
    this.audio.unlock();
    this.audio.playPause(true);
    this.pushHud(true);
  }

  public selectIsland(id: IslandId): void {
    if (!this.unlockedIslands.includes(id)) return;
    this.activeIsland = id;
    const maxLvl = this.highestLevelByIsland[id] ?? 1;
    this.activeLevel = maxLvl;
    this.saveString(ACTIVE_ISLAND_KEY, id);
    this.saveNumber(ACTIVE_LEVEL_KEY, this.activeLevel);
    this.applyIslandVisual(id);
    this.audio.unlock();
    this.audio.playPause(true);
    this.pushHud(true);
  }

  public selectLevel(
    islandId: IslandId,
    level: number,
    autoStart = false,
  ): void {
    if (!this.unlockedIslands.includes(islandId)) return;
    const maxLvl = this.highestLevelByIsland[islandId] ?? 1;
    const clamped = Math.max(1, Math.min(maxLvl, Math.floor(level)));
    this.activeIsland = islandId;
    this.activeLevel = clamped;
    this.saveString(ACTIVE_ISLAND_KEY, islandId);
    this.saveNumber(ACTIVE_LEVEL_KEY, clamped);
    this.applyIslandVisual(islandId);

    if (autoStart) {
      this.startGame();
      return;
    }

    this.audio.unlock();
    this.audio.playPause(true);
    this.pushHud(true);
  }

  public previewStoneSkin(id: StoneSkinId | null): void {
    this.applyStoneSkinVisual(id ?? this.equippedSkin);
  }

  public buyOrEquipSkin(id: StoneSkinId): boolean {
    this.audio.unlock();
    if (this.unlockedSkins.includes(id)) {
      this.equippedSkin = id;
      this.saveString(EQUIPPED_SKIN_KEY, id);
      this.applyStoneSkinVisual(id);
      this.audio.playPause(true);
      this.pushHud(true);
      return true;
    }

    const skin = getSkinSpec(id);
    if (this.coins < skin.cost) {
      return false;
    }

    this.coins -= skin.cost;
    this.saveNumber(COINS_KEY, this.coins);
    this.unlockedSkins = [...this.unlockedSkins, id];
    this.saveStringArray(UNLOCKED_SKINS_KEY, this.unlockedSkins);
    this.equippedSkin = id;
    this.saveString(EQUIPPED_SKIN_KEY, id);
    this.applyStoneSkinVisual(id);
    this.audio.playPurchase();
    this.pushHud(true);
    return true;
  }

  public buyPowerup(type: PowerupType): boolean {
    this.audio.unlock();
    const spec = getPowerupSpec(type);
    if (this.coins < spec.cost) return false;
    this.coins -= spec.cost;
    this.saveNumber(COINS_KEY, this.coins);
    this.powerupCounts = {
      ...this.powerupCounts,
      [type]: (this.powerupCounts[type] ?? 0) + 1,
    };
    this.savePowerups();
    this.audio.playPurchase();
    this.pushHud(true);
    return true;
  }

  public activatePowerup(type: PowerupType): boolean {
    if (this.phase !== 'playing') return false;
    const count = this.powerupCounts[type] ?? 0;
    if (count <= 0) return false;

    const spec = getPowerupSpec(type);
    this.audio.unlock();
    this.powerupCounts = {
      ...this.powerupCounts,
      [type]: count - 1,
    };
    this.savePowerups();

    if (type === 'shield') {
      this.shieldSec = Math.max(this.shieldSec, spec.durationSec);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.3, 0, 0x38bdf8, 16, 1.1);
    } else if (type === 'doubleCoins') {
      this.doubleCoinsSec = Math.max(this.doubleCoinsSec, spec.durationSec);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.6, 0, 0xfacc15, 16, 1.1);
    } else {
      this.slowTimeSec = Math.max(this.slowTimeSec, spec.durationSec);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.4, 0, 0xa78bfa, 16, 1.1);
    }

    this.recordMissionProgress('use_powerups', 1, 'add');
    this.audio.playPowerup();
    this.pushHud(true);
    return true;
  }

  public claimDailyMission(id: string): boolean {
    this.syncDailyMissionsDate();
    const target = this.dailyMissions.find((m) => m.id === id);
    if (!target || target.claimed || target.progress < target.target) {
      return false;
    }

    this.audio.unlock();
    this.coins += target.rewardCoins;
    this.saveNumber(COINS_KEY, this.coins);
    this.dailyMissions = this.dailyMissions.map((m) =>
      m.id === id ? { ...m, claimed: true } : m,
    );
    this.saveDailyMissions();
    this.audio.playMissionClaim();
    this.pushHud(true);
    return true;
  }

  public startNextLevel(): void {
    if (this.activeLevel < LEVELS_PER_ISLAND) {
      const nextLvl = this.activeLevel + 1;
      const unlockedMax = this.highestLevelByIsland[this.activeIsland] ?? 1;
      if (nextLvl <= unlockedMax) {
        this.activeLevel = nextLvl;
        this.saveNumber(ACTIVE_LEVEL_KEY, nextLvl);
      }
      this.startGame();
      return;
    }

    const next = getNextIslandSpec(this.activeIsland);
    if (next && this.unlockedIslands.includes(next.id)) {
      this.activeIsland = next.id;
      this.activeLevel = 1;
      this.saveString(ACTIVE_ISLAND_KEY, next.id);
      this.saveNumber(ACTIVE_LEVEL_KEY, 1);
      this.applyIslandVisual(next.id);
    }
    this.startGame();
  }

  public startNextIsland(): void {
    this.startNextLevel();
  }

  public skipCutscene(): void {
    if (this.phase !== 'boss_cutscene') return;
    this.cutsceneTimer = this.cutsceneDuration;
    this.titanRig.root.position.y = this.islandRoot.position.y;
    this.phase = 'playing';
    this.bossState = 'attacking';
    this.spawnTimer = 0.42;
    this.shakeIntensity = 0.14;
    this.pushHud(true);
  }

  public startGame(): void {
    this.audio.unlock();
    this.syncDailyMissionsDate();
    this.clearProjectiles();
    this.clearCounterShot();
    this.resetMonolithIntegrity();
    this.applyStoneSkinVisual(this.equippedSkin);

    this.score = 0;
    this.runCoins = 0;
    this.bonusChestCoins = 0;
    this.newlyUnlockedIsland = null;
    this.hearts = this.getActiveMaxHearts();
    this.streak = 0;
    this.maxStreak = 0;
    this.lastPoints = 0;
    this.turnCount = 0;
    this.targetSteps = 0;
    this.currentAngle = 0;
    this.angularVelocity = 0;
    this.stoneRotator.rotation.y = 0;
    this.nextSideBias = 'right';
    this.damageFlash = 0;
    this.successFlash = 0;
    this.passAuraLife = 0;
    this.passAuraMesh.visible = false;
    this.comboRingLife = 0;
    this.comboRingMesh.visible = false;
    this.comboHaloMesh.visible = false;
    this.shieldSec = 0;
    this.doubleCoinsSec = 0;
    this.slowTimeSec = 0;
    this.shieldDomeMesh.visible = false;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.updateCrackStages();

    const isBoss = this.isBossLevelSelected();
    if (isBoss) {
      const island = getIslandSpec(this.activeIsland);
      applyTitanBossTheme(this.titanRig, island);
      applyIslandGateTheme(this.islandGateRig, island);
      resetTitanBossRig(this.titanRig);
      resetIslandGateRig(this.islandGateRig);
      updateBossCrackVisuals(this.titanRig, island.boss.maxHp, island.boss.maxHp);
      this.phase = 'boss_cutscene';
      this.cutsceneTimer = 0;
      this.bossState = 'attacking';
      this.bossMaxHp = island.boss.maxHp;
      this.bossHp = island.boss.maxHp;
      this.bossBarrageTotal = island.boss.barrageCount;
      this.bossBarrageFired = 0;
      this.bossBarrageCleared = 0;
      this.bossStunShape = null;
      this.bossStunTimer = 0;
      this.bossRecoverTimer = 0;
      this.bossHitFlash = 0;
      this.bossDefeatTimer = 0;
      this.bossGateOpenedAudioPlayed = false;
      this.titanRig.root.visible = true;
      this.titanRig.root.position.set(0, -7.8, BOSS_Z);
      this.islandGateRig.root.visible = true;
      this.stoneRoot.rotation.y = (3 * Math.PI) / 4;
      this.borderBoxGroup.rotation.y = 0;
      this.passAuraMesh.rotation.y = 0;
      this.spawnTimer = 0.55;
      this.audio.setMusicMode('boss');
      this.audio.playBossRumble();
    } else {
      this.phase = 'playing';
      this.bossState = 'none';
      this.bossHp = 0;
      this.bossStunShape = null;
      resetTitanBossRig(this.titanRig);
      resetIslandGateRig(this.islandGateRig);
      this.titanRig.root.visible = false;
      this.islandGateRig.root.visible = false;
      this.stoneRoot.rotation.y = 0;
      this.borderBoxGroup.rotation.y = Math.PI / 4;
      this.passAuraMesh.rotation.y = Math.PI / 4;
      this.spawnTimer = 0.72; // Smooth transition sweep before first shape spawns
      this.audio.playStart();
      this.audio.setMusicMode('gameplay');
    }

    this.pushHud(true);
  }

  public goToMainMenu(): void {
    this.audio.unlock();
    this.syncDailyMissionsDate();
    this.audio.playPause(false);
    this.audio.setMusicMode('menu');
    this.clearProjectiles();
    this.clearCounterShot();
    this.resetMonolithIntegrity();
    this.applyStoneSkinVisual(this.equippedSkin);

    this.phase = 'title';
    this.bossState = 'none';
    this.bossStunShape = null;
    resetTitanBossRig(this.titanRig);
    resetIslandGateRig(this.islandGateRig);
    this.titanRig.root.visible = false;
    this.islandGateRig.root.visible = false;
    this.bossLaneMesh.visible = false;
    this.score = 0;
    this.runCoins = 0;
    this.bonusChestCoins = 0;
    this.newlyUnlockedIsland = null;
    this.hearts = this.getActiveMaxHearts();
    this.streak = 0;
    this.lastPoints = 0;
    this.turnCount = 0;
    this.targetSteps = 0;
    this.currentAngle = 0;
    this.angularVelocity = 0;
    this.stoneRotator.rotation.y = 0;
    this.damageFlash = 0;
    this.successFlash = 0;
    this.passAuraLife = 0;
    this.passAuraMesh.visible = false;
    this.comboRingLife = 0;
    this.comboRingMesh.visible = false;
    this.comboHaloMesh.visible = false;
    this.shieldSec = 0;
    this.doubleCoinsSec = 0;
    this.slowTimeSec = 0;
    this.shieldDomeMesh.visible = false;
    this.hitstopTimer = 0;
    this.shakeIntensity = 0;
    this.updateCrackStages();

    this.pushHud(true);
  }

  public pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.audio.playPause(false);
    this.audio.setMusicMode('paused');
    this.phase = 'paused';
    this.pushHud(true);
  }

  public resumeGame(): void {
    if (this.phase !== 'paused') return;
    this.audio.unlock();
    this.audio.playPause(true);
    this.audio.setMusicMode(this.isBossLevelSelected() ? 'boss' : 'gameplay');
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

  private clearCounterShot(): void {
    if (this.counterShot) {
      this.scene.remove(this.counterShot.group);
      this.counterShot = null;
    }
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

  private pickNextAttackSide(): 'left' | 'right' {
    if (this.score < 2) {
      const side = this.nextSideBias;
      this.nextSideBias = side === 'right' ? 'left' : 'right';
      return side;
    }
    return Math.random() < 0.5 ? 'left' : 'right';
  }

  private getActiveDifficultyOffset(): number {
    if (this.mode !== 'progressive') return 0;
    return getLevelSpec(this.activeIsland, this.activeLevel).difficultyOffset;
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

    const diff = computeDifficultyState(
      this.score,
      this.streak,
      this.getActiveDifficultyOffset(),
    );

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

  private spawnBossProjectile(): void {
    const type = this.pickNextShapeType();
    const template = this.shapeTemplates.get(type);
    if (!template) return;

    const island = getIslandSpec(this.activeIsland);
    const lane = LANE_DIR.boss;
    const group = template.clone();
    group.position.set(0, HOLE_CENTER_Y, lane.nz * BOSS_SPAWN_DIST);
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.08);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type,
      side: 'boss',
      group,
      dist: BOSS_SPAWN_DIST,
      speed: island.boss.barrageSpeed,
      spawnAge: 0,
      state: 'telegraph',
    });

    const spec = SHAPE_SPECS[type];
    this.titanRig.coreMat.emissive.setHex(spec.color);
    this.spawnBurst(0, 1.48, BOSS_Z + 1.2, spec.rimColor, 7, 0.7);
  }

  private computeNextSpawnInterval(): number {
    const diff = computeDifficultyState(
      this.score,
      this.streak,
      this.getActiveDifficultyOffset(),
    );
    const jitter = (Math.random() - 0.5) * 0.12;
    return Math.max(0.72, diff.spawnInterval + jitter);
  }

  private pushHud(force = false): void {
    const leftShape = this.getLeftActiveShape();
    const rightShape = this.getRightActiveShape();
    const bossFacingShape = this.getBossFacingShape();
    const nextProj = this.getNextIncomingProjectile();
    const nextShape = nextProj ? nextProj.type : null;
    const multiplier = getComboMultiplier(this.streak);
    const diff = computeDifficultyState(
      this.score,
      this.streak,
      this.getActiveDifficultyOffset(),
    );
    const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
    const islandSpec = getIslandSpec(this.activeIsland);
    const isBossLevel = this.mode === 'progressive' && levelSpec.isBoss;
    const stageGoal =
      this.mode === 'progressive' && !isBossLevel ? levelSpec.targetScore : null;
    const bossStunProgress =
      this.bossState === 'stunned'
        ? Math.max(0, Math.min(1, this.bossStunTimer / this.bossStunDuration))
        : 0;
    const bossBarrageProgress =
      this.bossBarrageTotal > 0
        ? Math.max(0, Math.min(1, this.bossBarrageCleared / this.bossBarrageTotal))
        : 0;
    const cutsceneProgress =
      this.phase === 'boss_cutscene'
        ? Math.max(0, Math.min(1, this.cutsceneTimer / this.cutsceneDuration))
        : 0;

    const maxHearts = this.getActiveMaxHearts();
    const isTutorialUnlimitedHearts = this.isTutorialUnlimitedHearts();
    const activePowerups: ActivePowerupTimers = {
      shieldSec: Math.ceil(this.shieldSec * 10) / 10,
      doubleCoinsSec: Math.ceil(this.doubleCoinsSec * 10) / 10,
      slowTimeSec: Math.ceil(this.slowTimeSec * 10) / 10,
    };
    const key = [
      this.phase,
      this.mode,
      this.score,
      this.bestScore,
      this.coins,
      this.runCoins,
      this.bonusChestCoins,
      this.hearts,
      maxHearts,
      isTutorialUnlimitedHearts ? 1 : 0,
      this.streak,
      this.maxStreak,
      multiplier,
      this.lastPoints,
      diff.speedScale,
      diff.level,
      leftShape,
      rightShape,
      bossFacingShape,
      nextShape ?? 'none',
      this.turnCount,
      this.activeIsland,
      this.activeLevel,
      this.unlockedIslands.join(','),
      this.completedIslands.join(','),
      JSON.stringify(this.highestLevelByIsland),
      this.newlyUnlockedIsland ?? 'none',
      this.equippedSkin,
      this.unlockedSkins.join(','),
      JSON.stringify(this.powerupCounts),
      Math.ceil(this.shieldSec),
      Math.ceil(this.doubleCoinsSec),
      Math.ceil(this.slowTimeSec),
      this.dailyMissionsDate,
      this.dailyMissions.map((m) => `${m.id}:${m.progress}:${m.claimed ? 1 : 0}`).join(','),
      isBossLevel ? 1 : 0,
      this.bossHp,
      this.bossState,
      this.bossStunShape ?? 'none',
      Math.round(bossStunProgress * 20),
      Math.round(bossBarrageProgress * 20),
      Math.round(cutsceneProgress * 20),
    ].join('|');

    if (!force && key === this.lastHudKey) return;
    this.lastHudKey = key;

    this.onHudChange({
      phase: this.phase,
      mode: this.mode,
      score: this.score,
      bestScore: this.bestScore,
      coins: this.coins,
      runCoins: this.runCoins,
      bonusChestCoins: this.bonusChestCoins,
      hearts: this.hearts,
      maxHearts,
      isTutorialUnlimitedHearts,
      streak: this.streak,
      maxStreak: this.maxStreak,
      multiplier,
      lastPoints: this.lastPoints,
      speedScale: diff.speedScale,
      difficultyLevel: diff.level,
      leftShape,
      rightShape,
      bossFacingShape,
      nextShape,
      turnCount: this.turnCount,
      activeIsland: this.activeIsland,
      activeLevel: this.activeLevel,
      globalLevel: levelSpec.globalLevel,
      unlockedIslands: this.unlockedIslands,
      completedIslands: this.completedIslands,
      highestLevelByIsland: { ...this.highestLevelByIsland },
      completedLevelsByIsland: { ...this.completedLevelsByIsland },
      newlyUnlockedIsland: this.newlyUnlockedIsland,
      stageGoal,
      equippedSkin: this.equippedSkin,
      unlockedSkins: this.unlockedSkins,
      powerupCounts: { ...this.powerupCounts },
      activePowerups,
      dailyMissions: this.dailyMissions.map((m) => ({ ...m })),
      dailyMissionsDate: this.dailyMissionsDate,
      isBossLevel,
      bossName: isBossLevel ? islandSpec.boss.name : null,
      bossHp: this.bossHp,
      bossMaxHp: this.bossMaxHp,
      bossState: this.bossState,
      bossStunShape: this.bossStunShape,
      bossStunProgress,
      bossBarrageProgress,
      cutsceneProgress,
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

    // Smooth blend between Main Menu (orbiting shapes + hero camera) and Gameplay (lanes + tactical camera)
    const isMenu = this.phase === 'title';
    const inBossArena = this.isBossArenaActive();
    this.standardIslandGroup.visible = !inBossArena;
    this.bossIslandGroup.visible = inBossArena;

    if (inBossArena !== this.lastBossShadowState) {
      this.lastBossShadowState = inBossArena;
      const d = inBossArena ? 17.5 : 7;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.camera.far = inBossArena ? 56 : 35;
      if (inBossArena) {
        this.keyLight.position.set(14.0, 19.0, -3.5);
        this.keyLight.target.position.set(0, 0, -7.2);
      } else {
        this.keyLight.position.set(6.5, 12.0, 8.5);
        this.keyLight.target.position.set(0, 0, 0);
      }
      this.keyLight.target.updateMatrixWorld();
      this.keyLight.shadow.camera.updateProjectionMatrix();

      if (this.scene.fog instanceof THREE.FogExp2) {
        const island = getIslandSpec(this.activeIsland);
        this.scene.fog.density = inBossArena
          ? Math.min(island.fogDensity, 0.009)
          : island.fogDensity;
      }
    }

    this.menuOrbitBlend = THREE.MathUtils.damp(
      this.menuOrbitBlend,
      isMenu ? 1 : 0,
      isMenu ? 4.2 : 6.5,
      dt,
    );
    this.playRigBlend = THREE.MathUtils.damp(
      this.playRigBlend,
      isMenu ? 0 : 1,
      5.5,
      dt,
    );

    // Orient player monolith straight toward -Z in Boss Fight, 45-deg diamond in standard play
    const desiredStoneYaw = inBossArena ? (3 * Math.PI) / 4 : 0;
    const desiredBorderYaw = inBossArena ? 0 : Math.PI / 4;
    this.stoneRoot.rotation.y = THREE.MathUtils.damp(
      this.stoneRoot.rotation.y,
      desiredStoneYaw,
      8,
      dt,
    );
    this.borderBoxGroup.rotation.y = THREE.MathUtils.damp(
      this.borderBoxGroup.rotation.y,
      desiredBorderYaw,
      8,
      dt,
    );
    this.passAuraMesh.rotation.y = this.borderBoxGroup.rotation.y;

    // Animate 3D shapes orbiting the stone in Main Menu (and sweeping cleanly out during transition)
    if (this.menuOrbitBlend > 0.005) {
      this.menuOrbitGroup.visible = true;
      const spread = 1 + (1 - this.menuOrbitBlend) * 1.8;
      const scaleFactor = this.menuOrbitBlend;
      for (let i = 0; i < this.menuOrbitShapes.length; i++) {
        const item = this.menuOrbitShapes[i];
        const a = item.baseAngle + elapsed * item.orbitSpeed;
        const r = item.radius * spread;
        const ox = Math.cos(a) * r;
        const oz = Math.sin(a) * r;
        const tiltOffset =
          Math.sin(a) * item.tiltX * r + Math.cos(a) * item.tiltZ * r;
        const oy =
          item.baseY +
          floatY +
          tiltOffset +
          Math.sin(elapsed * item.bobSpeed + item.baseAngle) * item.bobAmp;

        item.group.position.set(ox, oy, oz);
        item.group.rotation.y += item.spinY * dt;
        item.group.rotation.x = Math.sin(elapsed * 0.9 + i) * item.spinX;
        item.group.scale.setScalar(Math.max(0.001, item.baseScale * scaleFactor));
      }
    } else {
      this.menuOrbitGroup.visible = false;
    }

    // Smoothly show/hide rift portals & lanes (or boss lane) across Menu <-> Play transition
    const riftScale = Math.max(0.001, this.playRigBlend);
    const showDualLanes = this.playRigBlend > 0.01 && !inBossArena;
    this.leftRiftMesh.visible = showDualLanes;
    this.rightRiftMesh.visible = showDualLanes;
    this.leftRiftMesh.scale.setScalar(riftScale);
    this.rightRiftMesh.scale.setScalar(riftScale);
    this.leftLaneMesh.visible = showDualLanes;
    this.rightLaneMesh.visible = showDualLanes;
    this.bossLaneMesh.visible =
      inBossArena && this.phase !== 'gameover' && this.phase !== 'boss_cutscene';

    // Glowing blue stone interior pulse (stronger as stone cracks or a shape passes through)
    const maxH = this.getActiveMaxHearts();
    const damageRatio = Math.max(0, (maxH - this.hearts) / maxH);
    const bluePulse =
      1.9 +
      Math.sin(elapsed * (2.6 + damageRatio * 5.0)) * 0.35 +
      this.successFlash * 1.4;
    for (let i = 0; i < this.innerBlueMats.length; i++) {
      this.innerBlueMats[i].emissiveIntensity = bluePulse;
    }
    this.innerAuraMat.opacity =
      0.24 + Math.sin(elapsed * 3.1) * 0.05 + this.successFlash * 0.16;
    this.crackGlowMat.emissiveIntensity =
      1.8 + Math.sin(elapsed * (3.5 + damageRatio * 6.0)) * 0.6 + damageRatio * 1.2;

    // Title & Stage Victory Showcase
    if (this.phase === 'title' || this.phase === 'victory') {
      this.stoneRotator.rotation.y += dt * (this.phase === 'victory' ? 0.65 : 0.42);
      _targetColor.setHex(this.phase === 'victory' ? 0xfacc15 : 0x38bdf8);
      _targetEdgeColor.setHex(this.phase === 'victory' ? 0xfef08a : 0x7dd3fc);
      this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-5 * dt));
      this.borderEdgeMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-5 * dt));
      this.borderBoxMat.opacity = this.phase === 'victory' ? 0.14 : 0.08;
      this.borderEdgeMat.opacity = this.phase === 'victory' ? 0.78 : 0.55;
      this.coreLight.color.setHex(0x38bdf8);
      this.coreLight.intensity = 3.4 + Math.sin(elapsed * 2.4) * 0.4;
      this.updateParticles(dt);
      this.updateCameraRig(dt, elapsed);
      return;
    }

    if (this.phase === 'paused') {
      return;
    }

    // Pre-Boss Rise Cutscene (ground shakes, Titan rises from beneath, intense music)
    if (this.phase === 'boss_cutscene') {
      this.cutsceneTimer += dt;
      const t = Math.min(1, this.cutsceneTimer / this.cutsceneDuration);
      const rise = 1 - Math.pow(1 - t, 2.35);
      this.titanRig.root.visible = true;
      this.titanRig.root.position.set(0, -7.8 * (1 - rise) + floatY, BOSS_Z);
      this.titanRig.headGroup.rotation.x = THREE.MathUtils.lerp(-0.35, 0.05, rise);
      this.titanRig.leftArm.position.y = 2.38 + Math.sin(t * Math.PI) * 0.55;
      this.titanRig.rightArm.position.y = 2.38 + Math.sin(t * Math.PI) * 0.55;
      this.titanRig.leftArm.rotation.z = -0.35 * Math.sin(t * Math.PI);
      this.titanRig.rightArm.rotation.z = 0.35 * Math.sin(t * Math.PI);
      this.titanRig.chestCore.rotation.y += dt * 3.5;

      // Continuous ground tremor & erupting stone/energy dust
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.25 * (1 - t * 0.4));
      if (t < 0.88 && Math.random() < dt * 16) {
        const islandSpec = getIslandSpec(this.activeIsland);
        this.spawnBurst(
          (Math.random() - 0.5) * 2.6,
          0.18,
          BOSS_Z + (Math.random() - 0.5) * 1.4,
          Math.random() > 0.35 ? islandSpec.rockSecondaryHex : islandSpec.boss.coreHex,
          4,
          1.15,
        );
      }

      _targetColor.setHex(getIslandSpec(this.activeIsland).boss.coreHex);
      this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-6 * dt));
      this.borderEdgeMat.color.lerp(_targetColor, 1 - Math.exp(-6 * dt));
      this.borderBoxMat.opacity = 0.12;
      this.borderEdgeMat.opacity = 0.72;

      if (t >= 1) {
        this.titanRig.root.position.y = floatY;
        this.phase = 'playing';
        this.bossState = 'attacking';
        this.spawnTimer = 0.38;
        this.pushHud(true);
      } else {
        this.pushHud(false);
      }

      this.updateParticles(dt);
      this.updateCameraRig(dt, elapsed);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.updateCameraRig(dt, elapsed);
      return;
    }

    // If shattered on Game Over, animate monolith walls, ribs & rock chunks flying apart
    if (this.shattered) {
      this.shatterTime += dt;
      for (const part of this.monolithParts) {
        part.vel.y -= 13.5 * dt;
        part.obj.position.x += part.vel.x * dt;
        part.obj.position.y += part.vel.y * dt;
        part.obj.position.z += part.vel.z * dt;
        part.obj.rotation.x += part.rotVel.x * dt;
        part.obj.rotation.y += part.rotVel.y * dt;
        part.obj.rotation.z += part.rotVel.z * dt;

        // Bounce once off the grass deck within island bounds
        const onDeck = inBossArena
          ? Math.abs(part.obj.position.x) < 5.7 &&
            part.obj.position.z > -18.0 &&
            part.obj.position.z < 3.9
          : Math.hypot(part.obj.position.x, part.obj.position.z) < 3.0;
        if (!part.bounced && onDeck && part.obj.position.y < 0.35 && part.vel.y < 0) {
          part.obj.position.y = 0.35;
          part.vel.y = Math.abs(part.vel.y) * 0.35;
          part.vel.x *= 0.65;
          part.vel.z *= 0.65;
          part.rotVel.multiplyScalar(0.5);
          part.bounced = true;
        }
      }

      for (const chunk of this.shatterChunks) {
        if (!chunk.active) continue;
        chunk.vy -= 15.0 * dt;
        chunk.mesh.position.x += chunk.vx * dt;
        chunk.mesh.position.y += chunk.vy * dt;
        chunk.mesh.position.z += chunk.vz * dt;
        chunk.mesh.rotation.x += chunk.rx * dt;
        chunk.mesh.rotation.y += chunk.ry * dt;
        chunk.mesh.rotation.z += chunk.rz * dt;

        const chunkOnDeck = inBossArena
          ? Math.abs(chunk.mesh.position.x) < 5.8 &&
            chunk.mesh.position.z > -18.2 &&
            chunk.mesh.position.z < 3.9
          : Math.abs(chunk.mesh.position.x) + Math.abs(chunk.mesh.position.z) < 3.5;
        if (chunk.bounces < 2 && chunkOnDeck && chunk.mesh.position.y < 0.14 && chunk.vy < 0) {
          chunk.mesh.position.y = 0.14;
          chunk.vy = Math.abs(chunk.vy) * 0.42;
          chunk.vx *= 0.72;
          chunk.vz *= 0.72;
          chunk.bounces += 1;
        }
        if (chunk.mesh.position.y < -8) {
          chunk.active = false;
          chunk.mesh.visible = false;
        }
      }

      this.coreLight.color.setHex(0x38bdf8);
      this.coreLight.intensity = Math.max(0.2, 6.5 * Math.exp(-this.shatterTime * 2.2));
      this.leftLaneMat.opacity = 0.06;
      this.rightLaneMat.opacity = 0.06;
      this.bossLaneMat.opacity = 0.06;
      this.updateParticles(dt);
      this.updateCameraRig(dt, elapsed);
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

    // Highlight active hole rim(s): Boss-facing hole only in boss battle, L/R holes in normal play
    const rightIdx = this.getRightActiveIndex();
    const leftIdx = this.getLeftActiveIndex();

    this.rimMaterials.forEach((mat, i) => {
      const active = inBossArena ? i === rightIdx : i === rightIdx || i === leftIdx;
      const targetEmissive = active ? (inBossArena ? 1.35 : 0.85) : 0.14;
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
      this.coreLight.intensity = 4.2 * this.damageFlash + 1.8;
    } else {
      this.stoneBaseMat.emissive.setHex(0x000000);
      this.stoneBaseMat.emissiveIntensity = 0;
      _targetColor.setHex(0x38bdf8);
      this.coreLight.color.lerp(_targetColor, 1 - Math.exp(-10 * dt));
      this.coreLight.intensity = 3.4 + this.successFlash * 2.6 + damageRatio * 0.8;
    }

    const mult = getComboMultiplier(this.streak);

    // Update Transparent Square/Cube Border Color (syncs to Stun Weak-Point in Boss stun, else next incoming shape)
    const borderShape =
      inBossArena && this.bossState === 'stunned' && this.bossStunShape
        ? this.bossStunShape
        : nextThreat?.type ?? null;

    if (borderShape) {
      const nextSpec = SHAPE_SPECS[borderShape];
      _targetColor.setHex(nextSpec.color);
      _targetEdgeColor.setHex(nextSpec.rimColor);
      this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-16 * dt));
      this.borderEdgeMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-16 * dt));
      const comboBoost = (mult - 1) * 0.025;
      this.borderBoxMat.opacity =
        0.15 + comboBoost + Math.sin(elapsed * (5 + mult)) * 0.03;
      this.borderEdgeMat.opacity = 0.92;
      this.borderBoxGroup.scale.setScalar(1.0 + this.successFlash * 0.06);

      if (inBossArena) {
        this.bossLaneMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-12 * dt));
        this.bossLaneMat.opacity = 0.38;
      } else if (nextThreat?.side === 'left') {
        this.leftLaneMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-12 * dt));
        this.leftLaneMat.opacity = 0.36 * this.playRigBlend;
        this.rightLaneMat.opacity = 0.08 * this.playRigBlend;
      } else {
        this.rightLaneMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-12 * dt));
        this.rightLaneMat.opacity = 0.36 * this.playRigBlend;
        this.leftLaneMat.opacity = 0.08 * this.playRigBlend;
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
      this.leftLaneMat.opacity = 0.1 * this.playRigBlend;
      this.rightLaneMat.opacity = 0.1 * this.playRigBlend;
      this.bossLaneMat.opacity = 0.14;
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

    // Simulate active gameplay (either Boss Battle or Dual-Lane Stonegate)
    if (this.phase === 'playing') {
      if (this.shieldSec > 0) this.shieldSec = Math.max(0, this.shieldSec - dt);
      if (this.doubleCoinsSec > 0) {
        this.doubleCoinsSec = Math.max(0, this.doubleCoinsSec - dt);
      }
      if (this.slowTimeSec > 0) {
        this.slowTimeSec = Math.max(0, this.slowTimeSec - dt);
      }

      if (this.shieldSec > 0 && !this.shattered) {
        this.shieldDomeMesh.visible = true;
        this.shieldDomeMesh.rotation.y += dt * 1.4;
        this.shieldDomeMesh.rotation.x = Math.sin(elapsed * 2.2) * 0.14;
        const pulse = 1 + Math.sin(elapsed * 6.5) * 0.035;
        this.shieldDomeMesh.scale.setScalar(pulse);
        this.shieldDomeMat.opacity =
          this.shieldSec < 2
            ? 0.12 + Math.abs(Math.sin(elapsed * 12)) * 0.2
            : 0.22;
      } else {
        this.shieldDomeMesh.visible = false;
      }

      const slowSpeedMult = this.slowTimeSec > 0 ? 0.45 : 1;
      const slowSpawnMult = this.slowTimeSec > 0 ? 0.55 : 1;

      if (inBossArena) {
        this.animateTitanBoss(dt, elapsed, floatY);
        this.updateBossCombat(dt, targetAngle, slowSpawnMult);
      } else {
        this.spawnTimer -= dt * slowSpawnMult;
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
      }

      const diff = computeDifficultyState(
        this.score,
        this.streak,
        this.getActiveDifficultyOffset(),
      );

      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        const lane = LANE_DIR[p.side];
        p.spawnAge += dt;

        if (!inBossArena) {
          // Smoothly adapt in-flight speed to progressive difficulty (score + streak)
          p.speed = THREE.MathUtils.damp(p.speed, diff.speed, 4.5, dt);
        }

        if (p.state === 'telegraph') {
          const telDur = inBossArena ? 0.14 : diff.telegraphDuration;
          const t = Math.min(1, p.spawnAge / telDur);
          const ease = 1 - Math.pow(1 - t, 3);
          p.group.scale.setScalar(0.05 + ease * 0.95);
          if (t >= 1) {
            p.state = 'approaching';
            p.group.scale.setScalar(1);
          }
          continue;
        }

        if (p.state === 'approaching') {
          p.dist -= p.speed * slowSpeedMult * dt;
          p.group.position.set(
            lane.nx * p.dist,
            HOLE_CENTER_Y,
            lane.nz * p.dist,
          );

          if (p.dist <= STONE_ENTRY_DIST) {
            const alignedShape =
              p.side === 'boss'
                ? this.getBossFacingShape()
                : p.side === 'right'
                  ? this.getRightActiveShape()
                  : this.getLeftActiveShape();
            const angleError = Math.abs(this.currentAngle - targetAngle);
            const isMatch = alignedShape === p.type && angleError < 0.72;

            if (isMatch) {
              p.state = 'passing';
              this.handleFitSuccess(p.type, p.side);
              if (this.phase !== 'playing') break;
            } else {
              this.scene.remove(p.group);
              this.projectiles.splice(i, 1);
              this.handleMismatchImpact(p.type, p.side);
              if (this.phase !== 'playing') break;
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
          const fadeStart = p.side === 'boss' ? -1.1 : -1.8;
          const exitDist = p.side === 'boss' ? -2.2 : STONE_EXIT_DIST;
          if (p.dist > fadeStart - 0.2) {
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

          if (p.dist < fadeStart) {
            const fade = Math.max(0.01, 1 - (fadeStart - p.dist) / 1.1);
            p.group.scale.setScalar(fade);
          }

          if (p.dist <= exitDist) {
            this.scene.remove(p.group);
            this.projectiles.splice(i, 1);
          }
        }
      }
    }

    this.updateParticles(dt);
    this.updateCameraRig(dt, elapsed);
    this.pushHud(false);
  }

  private animateTitanBoss(dt: number, elapsed: number, floatY: number): void {
    const island = getIslandSpec(this.activeIsland);
    this.bossHitFlash = THREE.MathUtils.damp(this.bossHitFlash, 0, 10, dt);

    if (this.bossHitFlash > 0.02) {
      _targetColor.setHex(0xffffff);
      this.titanRig.bodyMat.emissive.copy(_targetColor);
      this.titanRig.bodyMat.emissiveIntensity = this.bossHitFlash * 0.85;
    } else {
      this.titanRig.bodyMat.emissive.setHex(0x000000);
      this.titanRig.bodyMat.emissiveIntensity = 0;
    }

    if (this.bossState === 'defeated') {
      return;
    }

    if (this.bossState === 'stunned') {
      this.titanRig.root.position.set(0, floatY, BOSS_Z);
      this.titanRig.bodyGroup.rotation.x = THREE.MathUtils.damp(
        this.titanRig.bodyGroup.rotation.x,
        0.14,
        7,
        dt,
      );
      this.titanRig.headGroup.rotation.x = THREE.MathUtils.damp(
        this.titanRig.headGroup.rotation.x,
        0.34,
        8,
        dt,
      );
      this.titanRig.headGroup.rotation.y = Math.sin(elapsed * 9) * 0.12;
      this.titanRig.leftArm.position.y = 2.05;
      this.titanRig.rightArm.position.y = 2.05;
      this.titanRig.stunIndicatorGroup.visible = true;
      this.titanRig.dizzyRing.rotation.z += dt * 4.5;
      for (const sType of SHAPE_ORDER) {
        const mesh = this.titanRig.stunShapes[sType];
        const isCurrent = sType === this.bossStunShape;
        mesh.visible = isCurrent;
        if (isCurrent) {
          mesh.rotation.y += dt * 1.9;
          mesh.position.y = Math.sin(elapsed * 4.8) * 0.14;
        }
      }
      this.titanRig.coreMat.emissive.setHex(0x64748b);
      this.titanRig.coreMat.emissiveIntensity = 0.8;
      return;
    }

    this.titanRig.stunIndicatorGroup.visible = false;
    this.titanRig.root.position.set(
      Math.sin(elapsed * 0.8) * 0.12,
      floatY + Math.sin(elapsed * 2.1) * 0.08,
      BOSS_Z,
    );
    this.titanRig.bodyGroup.rotation.x = THREE.MathUtils.damp(
      this.titanRig.bodyGroup.rotation.x,
      0,
      8,
      dt,
    );
    this.titanRig.headGroup.rotation.x = THREE.MathUtils.damp(
      this.titanRig.headGroup.rotation.x,
      0.04,
      8,
      dt,
    );
    this.titanRig.headGroup.rotation.y = Math.sin(elapsed * 1.6) * 0.08;
    this.titanRig.leftArm.position.y = 2.38 + Math.sin(elapsed * 2.6) * 0.16;
    this.titanRig.rightArm.position.y = 2.38 + Math.cos(elapsed * 2.6) * 0.16;
    this.titanRig.leftArm.rotation.z = -0.06;
    this.titanRig.rightArm.rotation.z = 0.06;
    this.titanRig.chestCore.rotation.y += dt * 2.4;
    this.titanRig.coreMat.emissive.setHex(island.boss.coreHex);
    this.titanRig.coreMat.emissiveIntensity = 2.0 + Math.sin(elapsed * 5) * 0.4;
  }

  private updateBossCombat(
    dt: number,
    targetAngle: number,
    slowSpawnMult = 1,
  ): void {
    const island = getIslandSpec(this.activeIsland);

    if (this.bossState === 'attacking') {
      if (this.bossBarrageCleared < this.bossBarrageTotal) {
        this.spawnTimer -= dt * slowSpawnMult;
        if (this.spawnTimer <= 0) {
          const tooClose = this.projectiles.some(
            (p) =>
              p.side === 'boss' &&
              p.state !== 'passing' &&
              p.dist > BOSS_SPAWN_DIST - 1.5,
          );
          if (!tooClose) {
            this.spawnBossProjectile();
            this.bossBarrageFired += 1;
            this.spawnTimer = island.boss.barrageInterval;
          } else {
            this.spawnTimer = 0.1;
          }
        }
      }
      return;
    }

    if (this.bossState === 'stunned') {
      this.bossStunTimer -= dt;
      const facingShape = this.getBossFacingShape();
      const angleError = Math.abs(this.currentAngle - targetAngle);

      if (
        this.bossStunShape &&
        facingShape === this.bossStunShape &&
        angleError < 0.24
      ) {
        // Player aligned the hole to the Titan's overhead weak-point shape — launch counter block!
        const template = this.shapeTemplates.get(this.bossStunShape);
        if (template) {
          const shotGroup = template.clone();
          shotGroup.position.set(0, HOLE_CENTER_Y, -1.05);
          shotGroup.rotation.y = Math.PI / 2;
          shotGroup.scale.setScalar(1.08);
          this.scene.add(shotGroup);

          this.counterShot = {
            type: this.bossStunShape,
            group: shotGroup,
            dist: 1.05,
            speed: 21.0,
          };
          this.bossState = 'countering';
          this.titanRig.stunIndicatorGroup.visible = false;
          this.stonePulse = 0.095;
          this.successFlash = 1.0;
          this.rimMaterials[this.getRightActiveIndex()].emissiveIntensity = 3.6;
          this.spawnStoneHolePassEffects(
            this.bossStunShape,
            'boss',
            getComboMultiplier(this.streak),
          );
          this.audio.playCounterLaunch();
          this.pushHud(true);
        }
        return;
      }

      if (this.bossStunTimer <= 0) {
        this.titanRig.stunIndicatorGroup.visible = false;
        this.bossStunShape = null;
        this.bossState = 'recovering';
        this.bossRecoverTimer = 0.7;
        this.pushHud(true);
      }
      return;
    }

    if (this.bossState === 'countering') {
      if (!this.counterShot) {
        this.bossState = 'recovering';
        this.bossRecoverTimer = 0.5;
        return;
      }

      this.counterShot.dist += this.counterShot.speed * dt;
      this.counterShot.group.position.set(
        0,
        HOLE_CENTER_Y,
        -this.counterShot.dist,
      );
      this.counterShot.group.rotation.z += dt * 7;

      const shotSpec = SHAPE_SPECS[this.counterShot.type];
      this.spawnParticle(
        (Math.random() - 0.5) * 0.28,
        HOLE_CENTER_Y + (Math.random() - 0.5) * 0.28,
        -this.counterShot.dist + 0.25,
        (Math.random() - 0.5) * 1.4,
        0.7 + Math.random() * 1.1,
        1.2,
        Math.random() > 0.35 ? shotSpec.rimColor : 0xffffff,
        0.28,
        0.8,
        0.5,
        2.0,
      );

      if (this.counterShot.dist >= BOSS_COUNTER_HIT_DIST) {
        const hitType = this.counterShot.type;
        this.clearCounterShot();
        this.bossHp = Math.max(0, this.bossHp - 1);
        updateBossCrackVisuals(this.titanRig, this.bossHp, this.bossMaxHp);
        this.bossHitFlash = 1.0;
        this.hitstopTimer = 0.06;
        this.shakeIntensity = 0.45;
        this.audio.playBossHit();

        const pts = this.bossHp <= 0 ? 25 : 10;
        const coinsEarned = this.doubleCoinsSec > 0 ? pts * 2 : pts;
        this.score += pts;
        this.coins += coinsEarned;
        this.runCoins += coinsEarned;
        this.lastPoints = pts;
        this.saveNumber(COINS_KEY, this.coins);
        this.recordMissionProgress('run_coins', this.runCoins, 'max');
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this.saveNumber(BEST_SCORE_KEY, this.bestScore);
        }

        const hitSpec = SHAPE_SPECS[hitType];
        this.spawnBurst(0, 1.55, BOSS_Z + 1.2, hitSpec.color, 22, 1.6);
        this.spawnBurst(0, 1.65, BOSS_Z + 1.2, 0xfacc15, 16, 1.4);
        this.spawnBurst(0, 1.45, BOSS_Z + 1.2, 0x38bdf8, 14, 1.3);

        if (this.bossHp <= 0) {
          this.bossState = 'defeated';
          this.bossDefeatTimer = 0;
          this.bossStunShape = null;
          this.bossGateOpenedAudioPlayed = false;
          triggerTitanBossCrumble(this.titanRig);
          this.audio.playBossCrumble();
        } else {
          this.bossState = 'recovering';
          this.bossRecoverTimer = 0.85;
          this.bossStunShape = null;
        }
        this.pushHud(true);
      }
      return;
    }

    if (this.bossState === 'recovering') {
      this.bossRecoverTimer -= dt;
      if (this.bossRecoverTimer <= 0) {
        this.bossState = 'attacking';
        this.bossBarrageCleared = 0;
        this.bossBarrageFired = 0;
        this.spawnTimer = 0.35;
        this.pushHud(true);
      }
      return;
    }

    if (this.bossState === 'defeated') {
      this.bossDefeatTimer += dt;
      const d = Math.min(1, this.bossDefeatTimer / 2.2);
      animateTitanBossCrumble(this.titanRig, dt);
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.3 * (1 - d));

      if (d < 0.7 && Math.random() < dt * 20) {
        this.spawnBurst(
          (Math.random() - 0.5) * 2.8,
          1.1 + Math.random() * 2.4,
          BOSS_Z + (Math.random() - 0.5) * 1.6,
          Math.random() > 0.4 ? 0xfacc15 : 0x38bdf8,
          5,
          1.45,
        );
      }

      if (d > 0.2) {
        if (!this.bossGateOpenedAudioPlayed) {
          this.bossGateOpenedAudioPlayed = true;
          this.audio.playGateOpen();
        }
        const gateT = Math.min(1, (d - 0.2) / 0.58);
        const easeGate = 1 - Math.pow(1 - gateT, 2.2);
        this.islandGateRig.leftDoorPivot.rotation.y = -easeGate * 2.15;
        this.islandGateRig.rightDoorPivot.rotation.y = easeGate * 2.15;
        this.islandGateRig.portalMesh.visible = true;
        this.islandGateRig.portalMat.opacity = Math.min(0.88, easeGate * 0.95);

        if (Math.random() < dt * 14) {
          const coreHex = getIslandSpec(this.activeIsland).boss.coreHex;
          this.spawnBurst(
            (Math.random() - 0.5) * 2.1,
            1.4 + Math.random() * 2.1,
            BOSS_GATE_Z + 0.4,
            coreHex,
            4,
            1.2,
          );
        }
      }

      if (d >= 1) {
        this.titanRig.root.visible = false;
        this.completeCurrentLevel();
      }
    }
  }

  private enterBossStunState(): void {
    // Discard remaining approaching barrage blocks as harmless sparks
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      if (proj.state !== 'passing') {
        this.spawnBurst(
          proj.group.position.x,
          proj.group.position.y,
          proj.group.position.z,
          SHAPE_SPECS[proj.type].rimColor,
          8,
          0.9,
        );
        this.scene.remove(proj.group);
        this.projectiles.splice(i, 1);
      }
    }

    const currentFacing = this.getBossFacingShape();
    const candidates = SHAPE_ORDER.filter((s) => s !== currentFacing);
    this.bossStunShape =
      candidates[Math.floor(Math.random() * candidates.length)];
    this.bossState = 'stunned';
    this.bossStunTimer = this.bossStunDuration;
    this.audio.playBossStun();
  }

  private completeCurrentLevel(): void {
    this.phase = 'victory';
    this.clearProjectiles();
    this.clearCounterShot();
    this.comboHaloMesh.visible = false;
    this.bossLaneMesh.visible = false;

    const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
    const prevCompleted = this.completedLevelsByIsland[this.activeIsland] ?? [];
    const firstTimeClear = !prevCompleted.includes(this.activeLevel);

    if (firstTimeClear) {
      this.completedLevelsByIsland[this.activeIsland] = [
        ...prevCompleted,
        this.activeLevel,
      ].sort((a, b) => a - b);

      if (levelSpec.chestBonus > 0) {
        this.bonusChestCoins = levelSpec.chestBonus;
        this.coins += levelSpec.chestBonus;
        this.runCoins += levelSpec.chestBonus;
        this.saveNumber(COINS_KEY, this.coins);
      }
    }

    if (this.activeLevel < LEVELS_PER_ISLAND) {
      this.highestLevelByIsland[this.activeIsland] = Math.max(
        this.highestLevelByIsland[this.activeIsland] ?? 1,
        this.activeLevel + 1,
      );
      this.newlyUnlockedIsland = null;
    } else {
      this.highestLevelByIsland[this.activeIsland] = LEVELS_PER_ISLAND;
      if (!this.completedIslands.includes(this.activeIsland)) {
        this.completedIslands = [...this.completedIslands, this.activeIsland];
        this.saveStringArray(COMPLETED_ISLANDS_KEY, this.completedIslands);
      }
      const nextIsland = getNextIslandSpec(this.activeIsland);
      if (nextIsland && !this.unlockedIslands.includes(nextIsland.id)) {
        this.unlockedIslands = [...this.unlockedIslands, nextIsland.id];
        this.saveStringArray(UNLOCKED_ISLANDS_KEY, this.unlockedIslands);
        this.highestLevelByIsland[nextIsland.id] = Math.max(
          this.highestLevelByIsland[nextIsland.id] ?? 1,
          1,
        );
        this.newlyUnlockedIsland = nextIsland.id;
      } else {
        this.newlyUnlockedIsland = null;
      }
    }

    this.saveLevelProgress();

    if (this.mode === 'progressive') {
      this.recordMissionProgress('clear_levels', 1, 'add');
      if (this.activeLevel >= LEVELS_PER_ISLAND) {
        this.recordMissionProgress('defeat_boss', 1, 'add');
      }
    }
    this.recordMissionProgress('run_coins', this.runCoins, 'max');

    // Celebratory golden & cyan burst around the monolith
    this.spawnBurst(0, HOLE_CENTER_Y + 0.8, 0, 0xfacc15, 24, 1.5);
    this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0x38bdf8, 20, 1.4);
    this.audio.setMusicMode('menu');
    this.audio.playVictory();
    this.pushHud(true);
  }

  private handleFitSuccess(type: ShapeType, side: AttackSide): void {
    const spec = SHAPE_SPECS[type];
    const prevMult = getComboMultiplier(this.streak);

    this.streak += 1;
    const mult = getComboMultiplier(this.streak);
    const coinsEarned = this.doubleCoinsSec > 0 ? mult * 2 : mult;
    this.score += mult;
    this.coins += coinsEarned;
    this.runCoins += coinsEarned;
    this.lastPoints = mult;
    this.saveNumber(COINS_KEY, this.coins);

    this.recordMissionProgress('match_shapes', 1, 'add');
    this.recordMissionProgress('combo_streak', this.streak, 'max');
    this.recordMissionProgress('run_coins', this.runCoins, 'max');

    if (this.streak > this.maxStreak) {
      this.maxStreak = this.streak;
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.saveNumber(BEST_SCORE_KEY, this.bestScore);
    }

    if (
      this.streak > 0 &&
      this.streak % 15 === 0 &&
      this.hearts < this.getActiveMaxHearts()
    ) {
      this.hearts += 1;
    }

    this.successFlash = 1.0;
    this.stonePulse = 0.06 + (mult - 1) * 0.012;

    // Translucent cube aura burst
    this.passAuraLife = 1.0;
    this.passAuraMat.color.setHex(spec.color);
    this.passAuraMesh.visible = true;
    this.passAuraMesh.scale.setScalar(1.0);

    // Ground Shockwave Ring + surface haptic combo ripple whenever in a combo (streak >= 2)
    if (this.streak >= 2) {
      this.comboRingLife = 1.0;
      this.comboRingMesh.visible = true;
      this.comboRingMesh.scale.setScalar(1.0);
      this.comboRingMat.color.setHex(mult >= 3 ? 0xfde047 : spec.rimColor);

      if (this.onComboPulse) {
        const lane = LANE_DIR[side];
        _projVec
          .set(
            lane.nx * (STONE_ENTRY_DIST * 0.5),
            HOLE_CENTER_Y + this.stoneRoot.position.y,
            lane.nz * (STONE_ENTRY_DIST * 0.5),
          )
          .project(this.camera);
        const rect = this.container.getBoundingClientRect();
        const px = rect.left + (_projVec.x * 0.5 + 0.5) * rect.width;
        const py = rect.top + (-_projVec.y * 0.5 + 0.5) * rect.height;
        const pulseColor =
          mult >= 5
            ? '#fb7185'
            : mult >= 4
              ? '#fbbf24'
              : mult >= 3
                ? '#22d3ee'
                : '#a3e635';
        this.onComboPulse(px, py, pulseColor, mult, mult > prevMult);
      }
    }

    // Flare the matched carved hole rim directly on the stone
    const matchedIdx =
      side === 'left' ? this.getLeftActiveIndex() : this.getRightActiveIndex();
    if (this.rimMaterials[matchedIdx]) {
      this.rimMaterials[matchedIdx].emissiveIntensity = 3.2;
    }

    // Trigger stone hole pass-through particle system (radial rim burst + rising crown motes)
    this.spawnStoneHolePassEffects(type, side, mult);

    // Boss Battle Barrage Progress -> Stun Boss when barrage blocks are defended
    if (this.isBossArenaActive() && this.bossState === 'attacking') {
      this.bossBarrageCleared += 1;
      if (this.bossBarrageCleared >= this.bossBarrageTotal) {
        this.enterBossStunState();
        this.pushHud(true);
        return;
      }
    }

    // Check Progressive Level 1..14 Completion
    if (this.mode === 'progressive' && !this.isBossLevelSelected()) {
      const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
      if (levelSpec.targetScore !== null && this.score >= levelSpec.targetScore) {
        this.completeCurrentLevel();
        return;
      }
    }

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
    const hitX = lane.nx * (STONE_ENTRY_DIST + 0.15);
    const hitZ = lane.nz * (STONE_ENTRY_DIST + 0.15);

    if (this.shieldSec > 0) {
      this.stonePulse = 0.05;
      this.shakeIntensity = 0.16;
      this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, 0x38bdf8, 20, 1.35);
      this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, spec.rimColor, 10, 1.1);
      this.audio.playShieldBlock();
      this.pushHud(true);
      return;
    }

    if (this.isTutorialUnlimitedHearts()) {
      this.streak = 0;
      this.lastPoints = 0;
      this.hitstopTimer = 0.045;
      this.shakeIntensity = 0.24;
      this.damageFlash = 0.85;
      this.stonePulse = -0.055;
      this.comboHaloMesh.visible = false;
      this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, spec.color, 14, 1.1);
      this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, 0xef4444, 8, 0.9);
      this.audio.playHit();
      this.pushHud(true);
      return;
    }

    this.hearts = Math.max(0, this.hearts - 1);
    this.streak = 0;
    this.lastPoints = 0;

    this.hitstopTimer = 0.055;
    this.shakeIntensity = 0.34;
    this.damageFlash = 1.0;
    this.stonePulse = -0.075;
    this.comboHaloMesh.visible = false;

    this.updateCrackStages();

    this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, spec.color, 18, 1.3);
    this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, 0xef4444, 10, 1.1);
    // Stone chips & blue inner energy sparks burst out from newly formed cracks
    this.spawnBurst(hitX, HOLE_CENTER_Y + 0.25, hitZ, 0x38bdf8, 8, 0.9);

    if (this.hearts <= 0) {
      this.phase = 'gameover';
      this.clearProjectiles();
      this.clearCounterShot();
      this.titanRig.stunIndicatorGroup.visible = false;
      this.triggerStoneShatter();
      this.shakeIntensity = 0.56;
      this.audio.setMusicMode('gameover');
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

  private updateCameraRig(dt: number, elapsed: number): void {
    const isMenu = this.phase === 'title' || this.phase === 'victory';
    const inBossArena = this.isBossArenaActive();
    const targetPos = isMenu
      ? this.menuCamPos
      : inBossArena
        ? this.bossCamPos
        : this.playCamPos;
    const targetLook = isMenu
      ? this.menuLookTarget
      : inBossArena
        ? this.bossLookTarget
        : this.playLookTarget;

    const menuDriftX = isMenu ? Math.sin(elapsed * 0.35) * 0.45 : 0;
    const menuDriftY = isMenu ? Math.cos(elapsed * 0.28) * 0.14 : 0;

    this.currentCamPos.x = THREE.MathUtils.damp(
      this.currentCamPos.x,
      targetPos.x + menuDriftX,
      4.8,
      dt,
    );
    this.currentCamPos.y = THREE.MathUtils.damp(
      this.currentCamPos.y,
      targetPos.y + menuDriftY,
      4.8,
      dt,
    );
    this.currentCamPos.z = THREE.MathUtils.damp(
      this.currentCamPos.z,
      targetPos.z,
      4.8,
      dt,
    );

    this.lookTarget.x = THREE.MathUtils.damp(this.lookTarget.x, targetLook.x, 5.2, dt);
    this.lookTarget.y = THREE.MathUtils.damp(this.lookTarget.y, targetLook.y, 5.2, dt);
    this.lookTarget.z = THREE.MathUtils.damp(this.lookTarget.z, targetLook.z, 5.2, dt);

    const targetFov = inBossArena ? this.bossFov : this.baseFov;
    if (Math.abs(this.camera.fov - targetFov) > 0.01) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 4.8, dt);
      this.camera.updateProjectionMatrix();
    }

    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 14, dt);
    if (this.shakeIntensity > 0.002) {
      this.camera.position.set(
        this.currentCamPos.x + (Math.random() - 0.5) * this.shakeIntensity,
        this.currentCamPos.y + (Math.random() - 0.5) * this.shakeIntensity,
        this.currentCamPos.z,
      );
    } else {
      this.camera.position.copy(this.currentCamPos);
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
    this.clearCounterShot();
    this.disposeCurrentIslandScenery();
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
