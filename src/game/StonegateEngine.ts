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
  createNeonBackdropTexture,
  createNeonTurfTexture,
  createSkyBackdropTexture,
  createStoneAlbedoTexture,
  createStoneBumpTexture,
} from './textures';
import { createStoneAccessoryRig, StoneAccessoryRig } from './accessories';
import {
  ACHIEVEMENTS,
  createInitialCompletedLevels,
  createInitialCompletedMinigames,
  createInitialHighestLevels,
  generateDailyMissionsForDate,
  getAccessorySpec,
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
  animateTitanBossSpecialParts,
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
  AchievementView,
  ActivePowerupTimers,
  BOSS_MAX_HEARTS,
  BossState,
  CLASSIC_SHAPE_ORDER,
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
  pickRandomFourShapes,
  PowerupCounts,
  PowerupType,
  SHAPE_SPECS,
  ShapeType,
  StoneAccessoryId,
  StoneSkinId,
} from './types';
import { GameSettings, loadSettings, saveSettings } from './settings';

type AttackSide = 'left' | 'right' | 'boss';

type BossSpecialKind =
  | 'normal'
  | 'icicle'
  | 'fireball'
  | 'shark'
  | 'spear'
  | 'gear'
  | 'hydra_orb'
  | 'hydra_mini'
  | 'flower_bud'
  | 'cannonball'
  | 'firecracker'
  | 'bone'
  | 'tuning_fork'
  | 'halberd'
  | 'wrecking_ball'
  | 'comet'
  | 'shuriken'
  | 'missile'
  | 'bowling_pin'
  | 'drone'
  | 'torpedo'
  | 'obelisk';

type BossBarrageStyle =
  | 'standard'
  | 'twilightMorph'
  | 'ghostMist'
  | 'knightHop'
  | 'coasterLoop'
  | 'amberCrack'
  | 'filmStutter'
  | 'melodyBounce'
  | 'royalFlip'
  | 'craneDrop'
  | 'orbitalCurve'
  | 'paperGlide'
  | 'jetAfterburner'
  | 'juggleArc'
  | 'escalatorSurge'
  | 'flakAdvance'
  | 'museumSpotlight';

interface ActiveProjectile {
  id: number;
  type: ShapeType;
  side: AttackSide;
  group: THREE.Group;
  dist: number; // distance along the lane normal from stone center
  speed: number;
  spawnAge: number;
  state: 'telegraph' | 'approaching' | 'passing' | 'deflected';
  targetBeatTime?: number;
  travelSec?: number;
  specialKind?: BossSpecialKind;
  barrageStyle?: BossBarrageStyle;
  isElectric?: boolean;
  isSporeHidden?: boolean;
  sporeRevealDist?: number;
  shapeChild?: THREE.Object3D;
  sporeMaskMesh?: THREE.Mesh;
  electricAuraMesh?: THREE.Mesh;
  twilightAuraMesh?: THREE.Mesh;
  twilightMorphTarget?: ShapeType;
  twilightMorphDone?: boolean;
  amberMaskMesh?: THREE.Mesh;
  amberCracked?: boolean;
  ghostMistMesh?: THREE.Mesh;
  ghostMistCleared?: boolean;
  budGroup?: THREE.Group;
  budPetals?: THREE.Object3D[];
  budBloomed?: boolean;
  dashSurge?: boolean;
  dashTriggered?: boolean;
  oscillatePhase?: number;
  baseSpeed?: number;
  styleTriggered?: boolean;
  stylePhase?: number;
  sharkTailPivot?: THREE.Object3D;
  sharkStartX?: number;
  sharkStartY?: number;
  sharkStartDist?: number;
  sharkArcPeak?: number;
  sharkWakeAcc?: number;
  deflectVelX?: number;
  deflectVelY?: number;
  deflectVelZ?: number;
  deflectSpinX?: number;
  deflectSpinY?: number;
  deflectSpinZ?: number;
  deflectAge?: number;
}

type GroundHazardKind =
  | 'shockwave'
  | 'tail_whip'
  | 'root_wave'
  | 'crimson_slash'
  | 'tidal_wave'
  | 'anchor_swing'
  | 'rook_charge'
  | 'fossil_skull'
  | 'film_strip'
  | 'soundwave'
  | 'royal_crest'
  | 'ibeam'
  | 'paper_fan'
  | 'sonic_boom'
  | 'fire_hoop'
  | 'laser_scan'
  | 'flak_wave'
  | 'marble_seal';

interface GroundWaveHazard {
  kind: GroundHazardKind;
  dist: number;
  speed: number;
  mesh: THREE.Group;
  resolved: boolean;
}

interface AchievementStats {
  totalMatches: number;
  totalGemsEarned: number;
  maxStreakEver: number;
  bossesDefeated: number;
  minigamesCleared: number;
  powerupsUsed: number;
  endlessBestScore: number;
  flawlessBosses: number;
  claimedIds: string[];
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
const UNLOCKED_ACCESSORIES_KEY = 'stonegate_unlocked_accessories_v1';
const EQUIPPED_ACCESSORY_KEY = 'stonegate_equipped_accessory_v1';
const UNLOCKED_ISLANDS_KEY = 'stonegate_unlocked_islands_v1';
const COMPLETED_ISLANDS_KEY = 'stonegate_completed_islands_v1';
const DEFEATED_BOSSES_KEY = 'stonegate_defeated_bosses_v1';
const ACTIVE_ISLAND_KEY = 'stonegate_active_island_v1';
const ACTIVE_LEVEL_KEY = 'stonegate_active_level_v1';
const HIGHEST_LEVEL_BY_ISLAND_KEY = 'stonegate_highest_level_by_island_v1';
const COMPLETED_LEVELS_KEY = 'stonegate_completed_levels_v1';
const GAME_MODE_KEY = 'stonegate_mode_v1';
const POWERUPS_KEY = 'stonegate_powerups_v1';
const EQUIPPED_POWERUPS_KEY = 'stonegate_equipped_powerups_v1';
const DAILY_MISSIONS_KEY = 'stonegate_daily_missions_v1';
const COMPLETED_MINIGAMES_KEY = 'stonegate_completed_minigames_v1';
const ACHIEVEMENT_STATS_KEY = 'stonegate_achievement_stats_v1';

const NEON_THEMES: readonly {
  stops: [string, string, string, string];
  fogHex: number;
  rimHex: number;
  coreHex: number;
  grassHex: number;
}[] = [
  {
    stops: ['#1a0433', '#6b0f82', '#ec4899', '#22d3ee'],
    fogHex: 0x9d174d,
    rimHex: 0xec4899,
    coreHex: 0x22d3ee,
    grassHex: 0xec4899,
  },
  {
    stops: ['#051133', '#0369a1', '#06b6d4', '#a3e635'],
    fogHex: 0x0e7490,
    rimHex: 0x22d3ee,
    coreHex: 0xa3e635,
    grassHex: 0x22d3ee,
  },
  {
    stops: ['#1e0538', '#5b21b6', '#a855f7', '#f472b6'],
    fogHex: 0x6b21a8,
    rimHex: 0xc084fc,
    coreHex: 0xf472b6,
    grassHex: 0xa855f7,
  },
  {
    stops: ['#081f1a', '#0f766e', '#22c55e', '#facc15'],
    fogHex: 0x15803d,
    rimHex: 0x84cc16,
    coreHex: 0xfacc15,
    grassHex: 0x84cc16,
  },
  {
    stops: ['#2a061c', '#be123c', '#f43f5e', '#fb923c'],
    fogHex: 0xbe123c,
    rimHex: 0xf43f5e,
    coreHex: 0xfde047,
    grassHex: 0xf43f5e,
  },
  {
    stops: ['#0c0a3e', '#3730a3', '#38bdf8', '#e879f9'],
    fogHex: 0x4338ca,
    rimHex: 0x38bdf8,
    coreHex: 0xe879f9,
    grassHex: 0x818cf8,
  },
];

const MINIGAME_TRAVEL_BEATS = 5;
const MINIGAME_TOTAL_BEATS = 64;
// Every hit lands strictly on a 4/4 dubstep Kick Drop (beat%4===0) or Heavy Snare (beat%4===2)
const MINIGAME_HIT_BEATS: readonly number[] = [
  6, 8, 12, 14, 16, 20, 22, 24, 28, 30, 32, 36, 38, 40, 44, 46, 48, 52, 54, 56,
  60,
];

const HOLE_CENTER_Y = 1.25;
const STONE_WALL_CENTER_Y = 1.35;
const STONE_WALL_RADIUS = 0.785;
const STONE_WALL_TILT = 0.142;
const STONE_ENTRY_DIST = 0.98;
const MINIGAME_FIT_DIST = 0.84;
const STONE_EXIT_DIST = -3.4;
const BOSS_Z = -14.2;
const BOSS_GATE_Z = -17.2;
const BOSS_SPAWN_DIST = 12.6;
const BOSS_COUNTER_HIT_DIST = 13.0;
const SHARK_PARRY_RANGE = 2.5;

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
  private accessoryAnchor = new THREE.Group();
  private activeAccessoryRig: StoneAccessoryRig | null = null;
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
  private neonSkyTextures: THREE.CanvasTexture[] = [];
  private neonTurfTex: THREE.CanvasTexture | null = null;
  private minigameVisualActive = false;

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

  // Atmospheric polish VFX: base arcane ring, counter-rotating rift rings, boss rune pillars, floating motes
  private baseRuneRingMesh!: THREE.Mesh;
  private baseRuneRingMat!: THREE.MeshBasicMaterial;
  private leftInnerRiftMesh!: THREE.Mesh;
  private rightInnerRiftMesh!: THREE.Mesh;
  private bossRunePillarMats: THREE.MeshStandardMaterial[] = [];
  private bossRuneCrystals: THREE.Mesh[] = [];
  private ambientMotesMesh!: THREE.InstancedMesh;
  private ambientMotes: {
    x: number;
    y: number;
    z: number;
    speed: number;
    phase: number;
    radius: number;
    scale: number;
  }[] = [];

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
  private equippedAccessory: StoneAccessoryId = 'none';
  private unlockedAccessories: StoneAccessoryId[] = ['none'];
  private activeIsland: IslandId = 'meadow';
  private activeLevel = 1;
  private unlockedIslands: IslandId[] = ['meadow'];
  private completedIslands: IslandId[] = [];
  private defeatedBosses: IslandId[] = [];
  private highestLevelByIsland: Record<IslandId, number> =
    createInitialHighestLevels();
  private completedLevelsByIsland: Record<IslandId, number[]> =
    createInitialCompletedLevels();
  private completedMinigamesByIsland: Record<IslandId, number[]> =
    createInitialCompletedMinigames();
  private newlyUnlockedIsland: IslandId | null = null;

  // Neon Rhythm Minigame & Song Beat Sync State
  private isMinigame = false;
  private minigameNode: 5 | 10 | null = null;
  private minigameSongTime = 0;
  private songTime = 0;
  private minigameBeatSec = 60 / 92;
  private minigameTotalDuration = MINIGAME_TOTAL_BEATS * (60 / 92);
  private minigameNextSpawnIdx = 0;
  private minigameLastBeatIndex = -1;
  private minigameColorIndex = 0;
  private minigameBeatPulse = 0;
  private minigameLastShapeIdx = 0;

  // Powerups, Daily Missions & Achievements State
  private powerupCounts: PowerupCounts = {
    shield: 2,
    doubleCoins: 2,
    slowTime: 2,
    shatter: 1,
    heartSurge: 1,
    focusSurge: 1,
    gemMagnet: 1,
  };
  private equippedPowerups: [PowerupType, PowerupType, PowerupType] = [
    'shield',
    'doubleCoins',
    'slowTime',
  ];
  private shieldSec = 0;
  private doubleCoinsSec = 0;
  private slowTimeSec = 0;
  private dailyMissionsDate = getLocalDateKey();
  private dailyMissions: DailyMission[] = generateDailyMissionsForDate(
    this.dailyMissionsDate,
  );
  private achievementStats: AchievementStats = {
    totalMatches: 0,
    totalGemsEarned: 0,
    maxStreakEver: 0,
    bossesDefeated: 0,
    minigamesCleared: 0,
    powerupsUsed: 0,
    endlessBestScore: 0,
    flawlessBosses: 0,
    claimedIds: [],
  };

  // Boss, Cutscene & Per-Island Boss Mechanics State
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
  private bossDefeatDuration = 5.2;
  private cutsceneTimer = 0;
  private cutsceneDuration = 4.9;
  private introEruptPlayed = false;
  private introStompPlayed = false;
  private introRoarPlayed = false;
  private defeatShatterPlayed = false;
  private defeatVictoryPlayed = false;
  private counterShot: {
    type: ShapeType;
    group: THREE.Group;
    dist: number;
    speed: number;
  } | null = null;

  private bossWaveSeq = 0;
  private bossAttackEventTimer = 1.6;
  private bossSlamAnimTimer = 0;
  private bossSlamTotal = 0.66;
  private bossSlamReleased = false;
  private bossSlamHazardKind: 'shockwave' | 'root_wave' = 'shockwave';
  private bossPreStunActive = false;
  private bossPreStunTimer = 0;
  private bossPreStunQueue: { delay: number; action: () => void }[] = [];
  private bossPreStunHasJump = false;
  private bossTwilightComboIdx = 0;
  private bossEnraged = false;
  private bossEnrageFovBoost = 0;
  private bossTailAnimTimer = 0;
  private bossTailTotal = 0.92;
  private bossTailReleased = false;
  private bossMouthGlowTimer = 0;
  private bossLightningFlashTimer = 0;
  private bossControlsReversed = false;
  private bossReverseTimer = 0;
  private stoneJumpY = 0;
  private stoneJumpVel = 0;
  private stoneFrozen = false;
  private thawProgress = 0;
  private isHoldingRepelShield = false;
  private repelPulseTimer = 0;
  private repelCooldownTimer = 0;
  private bossAlertText: string | null = null;
  private bossAlertTone: HudSnapshot['bossAlertTone'] = 'info';
  private bossAlertTimer = 0;
  private groundHazards: GroundWaveHazard[] = [];
  private settings: GameSettings;
  private damagePulseSeq = 0;

  // Special Boss Arena 3D Meshes
  private iceCageMesh!: THREE.Mesh;
  private iceCageMat!: THREE.MeshStandardMaterial;
  private repelShieldMesh!: THREE.Mesh;
  private repelShieldMat!: THREE.MeshBasicMaterial;
  private sharkAlertGroup!: THREE.Group;
  private sharkAlertRingMat!: THREE.MeshBasicMaterial;
  private mirageRingMesh!: THREE.Mesh;
  private mirageRingMat!: THREE.MeshBasicMaterial;
  private sporeCloudGroup = new THREE.Group();
  private lightningBoltMesh!: THREE.Line;
  private lightningBoltMat!: THREE.LineBasicMaterial;
  private underwaterBubblesGroup = new THREE.Group();
  private underwaterBubbles: { mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number; phase: number }[] = [];
  private underwaterSkyTex: THREE.CanvasTexture | null = null;
  private underwaterVisualActive = false;
  private cutsceneShockRingA!: THREE.Mesh;
  private cutsceneShockRingAMat!: THREE.MeshBasicMaterial;
  private cutsceneShockRingB!: THREE.Mesh;
  private cutsceneShockRingBMat!: THREE.MeshBasicMaterial;
  private cutsceneBeamMesh!: THREE.Mesh;
  private cutsceneBeamMat!: THREE.MeshBasicMaterial;
  private cutsceneRingLife = 0;
  private cutsceneRingMaxLife = 0.9;

  // Cached Special Boss Projectile & Hazard Templates (disposed cleanly on unmount)
  private icicleTemplate: THREE.Group | null = null;
  private fireballTemplate: THREE.Group | null = null;
  private sharkTemplate: THREE.Group | null = null;
  private spearTemplate: THREE.Group | null = null;
  private gearTemplate: THREE.Group | null = null;
  private shockwaveTemplate: THREE.Group | null = null;
  private tailWhipTemplate: THREE.Group | null = null;
  private rootWaveTemplate: THREE.Group | null = null;
  private crimsonSlashTemplate: THREE.Group | null = null;
  private tidalWaveTemplate: THREE.Group | null = null;
  private sporeMaskGeo: THREE.BufferGeometry | null = null;
  private sporeMaskMat: THREE.MeshStandardMaterial | null = null;
  private electricAuraGeo: THREE.BufferGeometry | null = null;
  private electricAuraMat: THREE.MeshBasicMaterial | null = null;
  private twilightAuraGeo: THREE.BufferGeometry | null = null;
  private twilightAuraMat: THREE.MeshBasicMaterial | null = null;
  private amberMaskGeo: THREE.BufferGeometry | null = null;
  private amberMaskMat: THREE.MeshStandardMaterial | null = null;
  private ghostMistGeo: THREE.BufferGeometry | null = null;
  private ghostMistMat: THREE.MeshBasicMaterial | null = null;
  private sakuraPetalGeo: THREE.BufferGeometry | null = null;
  private sakuraPetalMat: THREE.MeshStandardMaterial | null = null;
  private sakuraSepalGeo: THREE.BufferGeometry | null = null;
  private sakuraSepalMat: THREE.MeshStandardMaterial | null = null;
  private customParryTemplates = new Map<string, THREE.Group>();
  private customHazardTemplates = new Map<string, THREE.Group>();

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
  private cutsceneCamPos = new THREE.Vector3(0, 4.1, 10.2);
  private cutsceneLookTarget = new THREE.Vector3(0, 2.0, BOSS_Z);
  private baseFov = 44;
  private bossFov = 48;

  // Wave Spawner & Active 4-Face Shape Set
  private nextId = 1;
  private projectiles: ActiveProjectile[] = [];
  private spawnTimer = 0.5;
  private lastSpawnedType: ShapeType = 'triangle';
  private nextSideBias: 'left' | 'right' = 'right';
  private activeShapes: [ShapeType, ShapeType, ShapeType, ShapeType] = [
    ...CLASSIC_SHAPE_ORDER,
  ];
  private wallMeshSlots: THREE.Mesh[] = [];
  private rimMeshSlots: THREE.Mesh[] = [];
  private wallGeoCache = new Map<ShapeType, THREE.ExtrudeGeometry>();
  private rimGeoCache = new Map<ShapeType, THREE.ExtrudeGeometry>();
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
    this.settings = loadSettings();
    this.audio = new GameAudio();
    this.audio.setVolumes(
      this.settings.masterVolume,
      this.settings.musicVolume,
      this.settings.sfxVolume,
    );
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
    this.unlockedAccessories = this.loadStringArray<StoneAccessoryId>(
      UNLOCKED_ACCESSORIES_KEY,
      ['none'],
    );
    if (!this.unlockedAccessories.includes('none')) {
      this.unlockedAccessories = ['none', ...this.unlockedAccessories];
    }
    this.equippedAccessory = this.loadString<StoneAccessoryId>(
      EQUIPPED_ACCESSORY_KEY,
      'none',
    );
    if (!this.unlockedAccessories.includes(this.equippedAccessory)) {
      this.equippedAccessory = 'none';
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
    const storedDefeatedBosses = this.loadStringArray<IslandId>(
      DEFEATED_BOSSES_KEY,
      [],
    );
    const mergedDefeated = new Set<IslandId>([
      ...storedDefeatedBosses,
      ...this.completedIslands,
    ]);
    for (const isl of ISLANDS) {
      if ((this.completedLevelsByIsland[isl.id] ?? []).includes(LEVELS_PER_ISLAND)) {
        mergedDefeated.add(isl.id);
      }
    }
    this.defeatedBosses = Array.from(mergedDefeated);
    if (this.isOwnerTestingEnvironment()) {
      this.unlockedIslands = ISLANDS.map((isl) => isl.id);
      for (const isl of ISLANDS) {
        this.highestLevelByIsland[isl.id] = LEVELS_PER_ISLAND;
      }
    }
    this.loadCompletedMinigames();
    this.loadPowerups();
    this.loadDailyMissions();
    this.loadAchievementStats();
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
    this.applyStoneAccessoryVisual(this.equippedAccessory);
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

  private isOwnerTestingEnvironment(): boolean {
    try {
      const host = window.location.hostname;
      const search = window.location.search;
      return (
        host.startsWith('ais-dev-') ||
        host === 'localhost' ||
        host === '127.0.0.1' ||
        search.includes('unlock=1')
      );
    } catch {
      return false;
    }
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
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PowerupCounts>;
        this.powerupCounts = {
          shield: typeof parsed.shield === 'number' && parsed.shield >= 0 ? Math.floor(parsed.shield) : 2,
          doubleCoins: typeof parsed.doubleCoins === 'number' && parsed.doubleCoins >= 0 ? Math.floor(parsed.doubleCoins) : 2,
          slowTime: typeof parsed.slowTime === 'number' && parsed.slowTime >= 0 ? Math.floor(parsed.slowTime) : 2,
          shatter: typeof parsed.shatter === 'number' && parsed.shatter >= 0 ? Math.floor(parsed.shatter) : 1,
          heartSurge: typeof parsed.heartSurge === 'number' && parsed.heartSurge >= 0 ? Math.floor(parsed.heartSurge) : 1,
          focusSurge: typeof parsed.focusSurge === 'number' && parsed.focusSurge >= 0 ? Math.floor(parsed.focusSurge) : 1,
          gemMagnet: typeof parsed.gemMagnet === 'number' && parsed.gemMagnet >= 0 ? Math.floor(parsed.gemMagnet) : 1,
        };
      }
      const validIds = new Set<PowerupType>(POWERUP_SPECS.map((s) => s.id));
      const rawEq = localStorage.getItem(EQUIPPED_POWERUPS_KEY);
      if (rawEq) {
        const parsedEq = JSON.parse(rawEq);
        if (Array.isArray(parsedEq)) {
          const deduped: PowerupType[] = [];
          for (const item of parsedEq) {
            if (validIds.has(item) && !deduped.includes(item)) {
              deduped.push(item);
            }
            if (deduped.length === 3) break;
          }
          for (const fallback of ['shield', 'doubleCoins', 'slowTime', ...POWERUP_SPECS.map((s) => s.id)] as PowerupType[]) {
            if (deduped.length >= 3) break;
            if (!deduped.includes(fallback)) deduped.push(fallback);
          }
          this.equippedPowerups = [deduped[0], deduped[1], deduped[2]];
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private savePowerups(): void {
    try {
      localStorage.setItem(POWERUPS_KEY, JSON.stringify(this.powerupCounts));
      localStorage.setItem(EQUIPPED_POWERUPS_KEY, JSON.stringify(this.equippedPowerups));
    } catch {
      // Ignore storage errors
    }
  }

  public equipPowerup(type: PowerupType, slotIndex: 0 | 1 | 2): boolean {
    if (slotIndex < 0 || slotIndex > 2) return false;
    if (this.equippedPowerups[slotIndex] === type) return false;
    this.audio.unlock();
    const next = [...this.equippedPowerups] as [PowerupType, PowerupType, PowerupType];
    const existingIdx = next.indexOf(type);
    if (existingIdx !== -1) {
      // Swap slots so all 3 equipped powerups remain distinct
      next[existingIdx] = next[slotIndex];
    }
    next[slotIndex] = type;
    this.equippedPowerups = next;
    this.savePowerups();
    this.audio.playPause(true);
    this.pushHud(true);
    return true;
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

  private loadCompletedMinigames(): void {
    try {
      const raw = localStorage.getItem(COMPLETED_MINIGAMES_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<Record<IslandId, number[]>>;
      for (const isl of ISLANDS) {
        const arr = parsed[isl.id];
        if (Array.isArray(arr)) {
          this.completedMinigamesByIsland[isl.id] = arr.filter(
            (n) => n === 5 || n === 10,
          );
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveCompletedMinigames(): void {
    try {
      localStorage.setItem(
        COMPLETED_MINIGAMES_KEY,
        JSON.stringify(this.completedMinigamesByIsland),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private loadAchievementStats(): void {
    const fallbackClearedMinigames = Object.values(
      this.completedMinigamesByIsland,
    ).reduce((sum, arr) => sum + arr.length, 0);
    try {
      const raw = localStorage.getItem(ACHIEVEMENT_STATS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AchievementStats>;
        this.achievementStats = {
          totalMatches: Math.max(0, Number(parsed.totalMatches) || 0),
          totalGemsEarned: Math.max(
            this.coins,
            Number(parsed.totalGemsEarned) || 0,
          ),
          maxStreakEver: Math.max(0, Number(parsed.maxStreakEver) || 0),
          bossesDefeated: Math.max(
            this.completedIslands.length,
            Number(parsed.bossesDefeated) || 0,
          ),
          minigamesCleared: Math.max(
            fallbackClearedMinigames,
            Number(parsed.minigamesCleared) || 0,
          ),
          powerupsUsed: Math.max(0, Number(parsed.powerupsUsed) || 0),
          endlessBestScore: Math.max(0, Number(parsed.endlessBestScore) || 0),
          flawlessBosses: Math.max(0, Number(parsed.flawlessBosses) || 0),
          claimedIds: Array.isArray(parsed.claimedIds)
            ? parsed.claimedIds.filter((id): id is string => typeof id === 'string')
            : [],
        };
        return;
      }
    } catch {
      // Ignore storage errors
    }
    this.achievementStats = {
      totalMatches: 0,
      totalGemsEarned: this.coins,
      maxStreakEver: 0,
      bossesDefeated: this.completedIslands.length,
      minigamesCleared: fallbackClearedMinigames,
      powerupsUsed: 0,
      endlessBestScore: 0,
      flawlessBosses: 0,
      claimedIds: [],
    };
  }

  private saveAchievementStats(): void {
    try {
      localStorage.setItem(
        ACHIEVEMENT_STATS_KEY,
        JSON.stringify(this.achievementStats),
      );
    } catch {
      // Ignore storage errors
    }
  }

  private buildAchievementViews(): AchievementView[] {
    const totalLevelsCleared = ISLANDS.reduce(
      (sum, isl) => sum + (this.completedLevelsByIsland[isl.id]?.length ?? 0),
      0,
    );
    const unlockedSkinCount = this.unlockedSkins.length;
    const unlockedIslandCount = this.unlockedIslands.length;
    return ACHIEVEMENTS.map((tpl) => {
      let rawProgress = 0;
      switch (tpl.kind) {
        case 'clear_levels':
          rawProgress = totalLevelsCleared;
          break;
        case 'total_gems':
          rawProgress = this.achievementStats.totalGemsEarned;
          break;
        case 'max_streak':
          rawProgress = this.achievementStats.maxStreakEver;
          break;
        case 'defeat_bosses':
          rawProgress = this.achievementStats.bossesDefeated;
          break;
        case 'unlock_skins':
          rawProgress = unlockedSkinCount;
          break;
        case 'play_minigames':
          rawProgress = this.achievementStats.minigamesCleared;
          break;
        case 'total_matches':
          rawProgress = this.achievementStats.totalMatches;
          break;
        case 'unlock_islands':
          rawProgress = unlockedIslandCount;
          break;
        case 'use_powerups':
          rawProgress = this.achievementStats.powerupsUsed;
          break;
        case 'endless_score':
          rawProgress = this.achievementStats.endlessBestScore;
          break;
        case 'flawless_boss':
          rawProgress = this.achievementStats.flawlessBosses;
          break;
      }
      const progress = Math.min(tpl.target, rawProgress);
      const unlocked = rawProgress >= tpl.target;
      const claimed = this.achievementStats.claimedIds.includes(tpl.id);
      return {
        ...tpl,
        progress,
        unlocked,
        claimed,
      };
    });
  }

  public claimAchievement(id: string): boolean {
    const view = this.buildAchievementViews().find((a) => a.id === id);
    if (!view || !view.unlocked || view.claimed) {
      return false;
    }
    this.audio.unlock();
    this.coins += view.rewardCoins;
    this.achievementStats.totalGemsEarned += view.rewardCoins;
    this.achievementStats.claimedIds = [
      ...this.achievementStats.claimedIds,
      id,
    ];
    this.saveNumber(COINS_KEY, this.coins);
    this.saveAchievementStats();
    this.audio.playMissionClaim();
    this.pushHud(true);
    return true;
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

    // Flanking floating Arcane Rune Obelisks in Boss Arena
    const obeliskGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.3, 6);
    const crystalGeo = new THREE.OctahedronGeometry(0.28, 0);
    this.disposables.geometries.push(obeliskGeo, crystalGeo);
    const pillarStoneMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.2,
      flatShading: true,
    });
    this.disposables.materials.push(pillarStoneMat);
    const pillarCoords: [number, number][] = [
      [-5.1, -4.6],
      [5.1, -4.6],
      [-5.1, -10.9],
      [5.1, -10.9],
    ];
    this.bossRunePillarMats = [];
    this.bossRuneCrystals = [];
    pillarCoords.forEach(([px, pz]) => {
      const obelisk = new THREE.Mesh(obeliskGeo, pillarStoneMat);
      obelisk.position.set(px, 1.15, pz);
      obelisk.castShadow = true;
      obelisk.receiveShadow = true;
      this.bossIslandGroup.add(obelisk);

      const crystalMat = new THREE.MeshStandardMaterial({
        color: island.boss.coreHex,
        emissive: island.boss.coreHex,
        emissiveIntensity: 1.85,
        roughness: 0.2,
        metalness: 0.3,
        flatShading: true,
      });
      this.disposables.materials.push(crystalMat);
      this.bossRunePillarMats.push(crystalMat);

      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.set(px, 2.72, pz);
      crystal.scale.set(0.95, 1.45, 0.95);
      this.bossIslandGroup.add(crystal);
      this.bossRuneCrystals.push(crystal);
    });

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

    const innerRiftGeo = new THREE.TorusGeometry(0.5, 0.025, 8, 28);
    this.disposables.geometries.push(innerRiftGeo);

    this.leftRiftMesh = new THREE.Mesh(riftGeo, this.leftRiftMat);
    this.leftRiftMesh.rotation.y = -Math.PI / 4;
    this.leftRiftMesh.position.set(
      LANE_DIR.left.nx * this.spawnDist,
      HOLE_CENTER_Y,
      LANE_DIR.left.nz * this.spawnDist,
    );
    this.leftInnerRiftMesh = new THREE.Mesh(innerRiftGeo, this.leftRiftMat);
    this.leftRiftMesh.add(this.leftInnerRiftMesh);
    this.scene.add(this.leftRiftMesh);

    this.rightRiftMesh = new THREE.Mesh(riftGeo, this.rightRiftMat);
    this.rightRiftMesh.rotation.y = Math.PI / 4;
    this.rightRiftMesh.position.set(
      LANE_DIR.right.nx * this.spawnDist,
      HOLE_CENTER_Y,
      LANE_DIR.right.nz * this.spawnDist,
    );
    this.rightInnerRiftMesh = new THREE.Mesh(innerRiftGeo, this.rightRiftMat);
    this.rightRiftMesh.add(this.rightInnerRiftMesh);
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

    // 3B. Ice Freeze Cage (Frostpeak Spire / Final Boss Icicle)
    const iceCageGeo = new THREE.OctahedronGeometry(1.85, 0);
    this.disposables.geometries.push(iceCageGeo);
    this.iceCageMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.58,
      roughness: 0.12,
      metalness: 0.2,
      flatShading: true,
    });
    this.disposables.materials.push(this.iceCageMat);
    this.iceCageMesh = new THREE.Mesh(iceCageGeo, this.iceCageMat);
    this.iceCageMesh.position.set(0, 1.45, 0);
    this.iceCageMesh.scale.set(1.02, 1.15, 1.02);
    this.iceCageMesh.visible = false;
    this.stoneRoot.add(this.iceCageMesh);

    // 3C. Hold-E Shark Repel Barrier (Azure Atoll Underwater / Final Boss)
    const repelGeo = new THREE.SphereGeometry(1.95, 16, 12);
    this.disposables.geometries.push(repelGeo);
    this.repelShieldMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.34,
      wireframe: true,
      depthWrite: false,
    });
    this.disposables.materials.push(this.repelShieldMat);
    this.repelShieldMesh = new THREE.Mesh(repelGeo, this.repelShieldMat);
    this.repelShieldMesh.position.set(0, 1.42, 0);
    this.repelShieldMesh.visible = false;
    this.stoneRoot.add(this.repelShieldMesh);

    // 3C-2. Near-Stone [!] Parry Warning Sign for Leviathan Shark Attack
    this.sharkAlertGroup = new THREE.Group();
    const alertBadgeGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.08, 8);
    alertBadgeGeo.rotateX(Math.PI / 2);
    const alertBadgeMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.92,
    });
    const alertRingGeo = new THREE.RingGeometry(0.54, 0.67, 24);
    this.sharkAlertRingMat = new THREE.MeshBasicMaterial({
      color: 0xfacc15,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const alertBarGeo = new THREE.BoxGeometry(0.15, 0.42, 0.12);
    const alertDotGeo = new THREE.SphereGeometry(0.095, 10, 10);
    const alertMarkMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
    });
    this.disposables.geometries.push(alertBadgeGeo, alertRingGeo, alertBarGeo, alertDotGeo);
    this.disposables.materials.push(alertBadgeMat, this.sharkAlertRingMat, alertMarkMat);

    const badgeMesh = new THREE.Mesh(alertBadgeGeo, alertBadgeMat);
    const ringMesh = new THREE.Mesh(alertRingGeo, this.sharkAlertRingMat);
    ringMesh.position.z = 0.05;
    const barMesh = new THREE.Mesh(alertBarGeo, alertMarkMat);
    barMesh.position.set(0, 0.14, 0.07);
    const dotMesh = new THREE.Mesh(alertDotGeo, alertMarkMat);
    dotMesh.position.set(0, -0.22, 0.07);
    this.sharkAlertGroup.add(badgeMesh, ringMesh, barMesh, dotMesh);
    this.sharkAlertGroup.position.set(0, 3.88, 0);
    this.sharkAlertGroup.visible = false;
    this.scene.add(this.sharkAlertGroup);

    // 3D. Reversed-Controls Sakura Mirage Ring
    const mirageGeo = new THREE.TorusGeometry(1.88, 0.08, 8, 32);
    this.disposables.geometries.push(mirageGeo);
    this.mirageRingMat = new THREE.MeshBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.85,
    });
    this.disposables.materials.push(this.mirageRingMat);
    this.mirageRingMesh = new THREE.Mesh(mirageGeo, this.mirageRingMat);
    this.mirageRingMesh.rotation.x = Math.PI / 2;
    this.mirageRingMesh.position.set(0, 2.75, 0);
    this.mirageRingMesh.visible = false;
    this.stoneRoot.add(this.mirageRingMesh);

    // 3E. Mid-lane Spore Cloud Veil (Mycelium Grove / Final Boss)
    const sporePuffGeo = new THREE.DodecahedronGeometry(1.05, 1);
    const sporeMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.72,
      roughness: 0.9,
      depthWrite: false,
    });
    this.disposables.geometries.push(sporePuffGeo);
    this.disposables.materials.push(sporeMat);
    const puffOffsets: [number, number, number, number][] = [
      [0, 0.25, 0, 1.45],
      [-1.35, 0.1, 0.45, 1.15],
      [1.35, 0.15, -0.35, 1.18],
      [-0.65, 0.72, -0.5, 1.0],
      [0.72, 0.65, 0.55, 0.98],
      [0, -0.35, 1.1, 1.05],
      [0, -0.25, -1.1, 1.05],
    ];
    puffOffsets.forEach(([px, py, pz, sc]) => {
      const puff = new THREE.Mesh(sporePuffGeo, sporeMat);
      puff.position.set(px, py, pz);
      puff.scale.setScalar(sc);
      this.sporeCloudGroup.add(puff);
    });
    this.sporeCloudGroup.position.set(0, 1.45, -6.9);
    this.sporeCloudGroup.visible = false;
    this.scene.add(this.sporeCloudGroup);

    // 3F. Storm Seraph Sky-to-Block Lightning Bolt
    const boltPts = [
      new THREE.Vector3(0, 9.5, -9.5),
      new THREE.Vector3(0.45, 7.0, -9.3),
      new THREE.Vector3(-0.35, 4.6, -9.1),
      new THREE.Vector3(0.28, 2.5, -8.9),
      new THREE.Vector3(0, 1.25, -8.8),
    ];
    const boltGeo = new THREE.BufferGeometry().setFromPoints(boltPts);
    this.disposables.geometries.push(boltGeo);
    this.lightningBoltMat = new THREE.LineBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.95,
    });
    this.disposables.materials.push(this.lightningBoltMat);
    this.lightningBoltMesh = new THREE.Line(boltGeo, this.lightningBoltMat);
    this.lightningBoltMesh.visible = false;
    this.scene.add(this.lightningBoltMesh);

    // 3G. Cinematic Cutscene Shockwave Rings & Vertical Energy Pillar
    const ringAGeo = new THREE.RingGeometry(0.65, 1.28, 48);
    const ringBGeo = new THREE.RingGeometry(0.38, 0.72, 48);
    const beamGeo = new THREE.CylinderGeometry(1.35, 2.35, 22, 28, 1, true);
    this.disposables.geometries.push(ringAGeo, ringBGeo, beamGeo);

    this.cutsceneShockRingAMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.cutsceneShockRingBMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.cutsceneBeamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.materials.push(
      this.cutsceneShockRingAMat,
      this.cutsceneShockRingBMat,
      this.cutsceneBeamMat,
    );

    this.cutsceneShockRingA = new THREE.Mesh(ringAGeo, this.cutsceneShockRingAMat);
    this.cutsceneShockRingA.rotation.x = -Math.PI / 2;
    this.cutsceneShockRingA.visible = false;
    this.scene.add(this.cutsceneShockRingA);

    this.cutsceneShockRingB = new THREE.Mesh(ringBGeo, this.cutsceneShockRingBMat);
    this.cutsceneShockRingB.rotation.x = -Math.PI / 2;
    this.cutsceneShockRingB.visible = false;
    this.scene.add(this.cutsceneShockRingB);

    this.cutsceneBeamMesh = new THREE.Mesh(beamGeo, this.cutsceneBeamMat);
    this.cutsceneBeamMesh.visible = false;
    this.scene.add(this.cutsceneBeamMesh);

    // 3G. Underwater Abyssal Bubbles (Azure Atoll Leviathan Boss)
    const bubbleGeo = new THREE.SphereGeometry(0.16, 8, 8);
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: 0xa5f3fc,
      transparent: true,
      opacity: 0.52,
    });
    this.disposables.geometries.push(bubbleGeo);
    this.disposables.materials.push(bubbleMat);
    for (let i = 0; i < 36; i++) {
      const bm = new THREE.Mesh(bubbleGeo, bubbleMat);
      const bx = (Math.random() - 0.5) * 14;
      const bz = 2 - Math.random() * 20;
      const by = Math.random() * 8;
      bm.position.set(bx, by, bz);
      bm.scale.setScalar(0.55 + Math.random() * 1.15);
      this.underwaterBubblesGroup.add(bm);
      this.underwaterBubbles.push({
        mesh: bm,
        speed: 0.8 + Math.random() * 1.3,
        baseX: bx,
        baseZ: bz,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.underwaterBubblesGroup.visible = false;
    this.scene.add(this.underwaterBubblesGroup);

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

    // 7. Monolith Base Arcane Rune Ring & Floating Atmospheric Island Motes
    const baseRuneGeo = new THREE.RingGeometry(1.18, 1.32, 32);
    this.disposables.geometries.push(baseRuneGeo);
    this.baseRuneRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.materials.push(this.baseRuneRingMat);
    this.baseRuneRingMesh = new THREE.Mesh(baseRuneGeo, this.baseRuneRingMat);
    this.baseRuneRingMesh.rotation.x = -Math.PI / 2;
    this.baseRuneRingMesh.position.set(0, 0.04, 0);
    this.islandRoot.add(this.baseRuneRingMesh);

    const moteCount = 55;
    const moteGeo = new THREE.OctahedronGeometry(0.055, 0);
    const moteMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.disposables.geometries.push(moteGeo);
    this.disposables.materials.push(moteMat);
    this.ambientMotesMesh = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    this.ambientMotesMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.ambientMotes = [];
    for (let i = 0; i < moteCount; i++) {
      const mx = (Math.random() - 0.5) * 14;
      const my = 0.6 + Math.random() * 5.8;
      const mz = 3.5 - Math.random() * 19;
      this.ambientMotes.push({
        x: mx,
        y: my,
        z: mz,
        speed: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        radius: 0.18 + Math.random() * 0.45,
        scale: 0.65 + Math.random() * 1.15,
      });
      _color.setHex(i % 2 === 0 ? island.boss.coreHex : 0xbae6fd);
      this.ambientMotesMesh.setColorAt(i, _color);
    }
    if (this.ambientMotesMesh.instanceColor) {
      this.ambientMotesMesh.instanceColor.needsUpdate = true;
    }
    this.scene.add(this.ambientMotesMesh);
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
    CLASSIC_SHAPE_ORDER.forEach((shapeType, idx) => {
      const spec = SHAPE_SPECS[shapeType];
      const faceGroup = new THREE.Group();
      faceGroup.rotation.y = -Math.PI / 4 - idx * (Math.PI / 2);

      const wallPivot = new THREE.Group();
      wallPivot.position.set(STONE_WALL_RADIUS, STONE_WALL_CENTER_Y, 0);
      wallPivot.rotation.z = STONE_WALL_TILT;

      const wallGeo = this.getOrCreateWallGeo(shapeType);
      const wallMesh = new THREE.Mesh(wallGeo, this.stoneBaseMat);
      wallMesh.rotation.y = Math.PI / 2;
      wallMesh.castShadow = true;
      wallMesh.receiveShadow = true;
      wallPivot.add(wallMesh);
      this.wallMeshSlots.push(wallMesh);

      const rimGeo = this.getOrCreateRimGeo(shapeType);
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
      this.rimMeshSlots.push(rimMesh);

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

    this.accessoryAnchor.position.set(0, 3.06, 0);
    this.stoneRotator.add(this.accessoryAnchor);
    this.monolithParts.push({
      obj: this.accessoryAnchor,
      initPos: this.accessoryAnchor.position.clone(),
      initRot: this.accessoryAnchor.rotation.clone(),
      outDir: new THREE.Vector3(0.08, 1.0, 0.08).normalize(),
      vel: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
      bounced: false,
    });

    this.stoneRoot.add(this.stoneRotator);
    this.scene.add(this.stoneRoot);
  }

  private getOrCreateWallGeo(type: ShapeType): THREE.ExtrudeGeometry {
    let geo = this.wallGeoCache.get(type);
    if (!geo) {
      geo = createMonolithWallGeometry(
        type,
        1.92,
        1.16,
        2.7,
        0.34,
        0.52,
        -0.1,
      );
      this.wallGeoCache.set(type, geo);
      this.disposables.geometries.push(geo);
    }
    return geo;
  }

  private getOrCreateRimGeo(type: ShapeType): THREE.ExtrudeGeometry {
    let geo = this.rimGeoCache.get(type);
    if (!geo) {
      geo = createHoleRimGeometry(type, 0.51, 0.095, 0.42);
      this.rimGeoCache.set(type, geo);
      this.disposables.geometries.push(geo);
    }
    return geo;
  }

  private getOrCreateShapeTemplate(type: ShapeType): THREE.Group {
    let template = this.shapeTemplates.get(type);
    if (!template) {
      template = createAttackingShapeGroup(type, this.disposables);
      this.shapeTemplates.set(type, template);
    }
    return template;
  }

  private applyActiveShapesToMonolith(
    shapes: [ShapeType, ShapeType, ShapeType, ShapeType],
  ): void {
    this.activeShapes = shapes;
    for (let i = 0; i < 4; i++) {
      const shapeType = shapes[i];
      const spec = SHAPE_SPECS[shapeType];
      if (this.wallMeshSlots[i]) {
        this.wallMeshSlots[i].geometry = this.getOrCreateWallGeo(shapeType);
      }
      if (this.rimMeshSlots[i]) {
        this.rimMeshSlots[i].geometry = this.getOrCreateRimGeo(shapeType);
      }
      if (this.rimMaterials[i]) {
        this.rimMaterials[i].color.setHex(spec.color);
        this.rimMaterials[i].emissive.setHex(spec.emissive);
      }
      this.getOrCreateShapeTemplate(shapeType);
    }
    this.lastSpawnedType = shapes[0];
  }

  private initTemplatesAndParticles(): void {
    CLASSIC_SHAPE_ORDER.forEach((type) => {
      this.getOrCreateShapeTemplate(type);
    });

    // Main menu background: 3D shapes orbiting the glowing monolith
    CLASSIC_SHAPE_ORDER.forEach((type, idx) => {
      const template = this.getOrCreateShapeTemplate(type);

      // Hero orbiting ring (4 primary geometric shapes)
      const heroGroup = template.clone();
      heroGroup.scale.setScalar(0.82);
      this.menuOrbitGroup.add(heroGroup);
      this.menuOrbitShapes.push({
        group: heroGroup,
        baseAngle: (idx / CLASSIC_SHAPE_ORDER.length) * Math.PI * 2,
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
        baseAngle:
          (idx / CLASSIC_SHAPE_ORDER.length) * Math.PI * 2 + Math.PI / 4,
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

    this.playCamPos.set(0, isPortrait ? 5.6 : 5.0, isPortrait ? 13.0 : 10.8);
    this.bossCamPos.set(
      bossCamX,
      6.8 + (bossCamX - 12.4) * 0.29,
      -6.6,
    );
    this.menuCamPos.set(
      isPortrait ? 0 : 0.45,
      isPortrait ? 4.55 : 4.1,
      isPortrait ? 12.4 : 10.2,
    );
    this.playLookTarget.set(0, 1.28, 0);
    this.bossLookTarget.set(0, 2.1, -8.0);
    this.menuLookTarget.set(0, 1.64, 0);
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
    return this.activeShapes[this.getRightActiveIndex()];
  }

  public getLeftActiveShape(): ShapeType {
    return this.activeShapes[this.getLeftActiveIndex()];
  }

  public getBossFacingShape(): ShapeType {
    return this.activeShapes[this.getRightActiveIndex()];
  }

  private isBossLevelSelected(): boolean {
    return (
      !this.isMinigame &&
      this.mode === 'progressive' &&
      getLevelSpec(this.activeIsland, this.activeLevel).isBoss
    );
  }

  private isBossArenaActive(): boolean {
    return (
      this.isBossLevelSelected() &&
      (this.phase === 'boss_cutscene' ||
        this.phase === 'boss_defeat_cutscene' ||
        this.phase === 'playing' ||
        this.phase === 'paused' ||
        this.phase === 'gameover')
    );
  }

  public getNextIncomingProjectile(): ActiveProjectile | null {
    let closest: ActiveProjectile | null = null;
    let bestDist = Infinity;
    for (const p of this.projectiles) {
      if (p.state === 'passing' || p.state === 'deflected') continue;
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
      !this.isMinigame &&
      this.mode === 'progressive' &&
      this.activeIsland === 'meadow' &&
      this.activeLevel <= 3
    );
  }

  private updateCrackStages(): void {
    const damageFxEnabled = this.settings.damageEffects;
    const maxH = this.getActiveMaxHearts();
    const missing = Math.max(0, maxH - this.hearts);
    const damageLevel =
      !damageFxEnabled || missing <= 0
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
    if (this.baseRuneRingMat) {
      this.baseRuneRingMat.color.setHex(island.boss.coreHex);
    }
    for (const mat of this.bossRunePillarMats) {
      mat.color.setHex(island.boss.coreHex);
      mat.emissive.setHex(island.boss.coreHex);
    }
    if (this.ambientMotesMesh) {
      for (let i = 0; i < this.ambientMotesMesh.count; i++) {
        _color.setHex(i % 2 === 0 ? island.boss.coreHex : island.rimColor);
        this.ambientMotesMesh.setColorAt(i, _color);
      }
      if (this.ambientMotesMesh.instanceColor) {
        this.ambientMotesMesh.instanceColor.needsUpdate = true;
      }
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
    this.isMinigame = false;
    this.minigameNode = null;
    this.restoreIslandFromMinigame();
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
    this.isMinigame = false;
    this.minigameNode = null;
    this.restoreIslandFromMinigame();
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

  private ensureNeonAssets(): void {
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    if (this.neonSkyTextures.length === 0) {
      for (const theme of NEON_THEMES) {
        const tex = createNeonBackdropTexture(theme.stops);
        this.neonSkyTextures.push(tex);
        this.disposables.textures.push(tex);
      }
    }
    if (!this.neonTurfTex) {
      this.neonTurfTex = createNeonTurfTexture(maxAniso);
      this.disposables.textures.push(this.neonTurfTex);
    }
  }

  private applyMinigameNeonVisual(beatIdx: number, pulse = 1): void {
    this.ensureNeonAssets();
    this.minigameVisualActive = true;
    const theme = NEON_THEMES[((beatIdx % NEON_THEMES.length) + NEON_THEMES.length) % NEON_THEMES.length];

    this.scene.background =
      this.neonSkyTextures[
        ((beatIdx % this.neonSkyTextures.length) + this.neonSkyTextures.length) %
          this.neonSkyTextures.length
      ];
    if (!(this.scene.fog instanceof THREE.FogExp2)) {
      this.scene.fog = new THREE.FogExp2(theme.fogHex, 0.013);
    } else {
      this.scene.fog.color.setHex(theme.fogHex);
      this.scene.fog.density = 0.012 + pulse * 0.004;
    }

    this.hemiLight.color.setHex(theme.coreHex);
    this.hemiLight.groundColor.setHex(theme.rimHex);
    this.keyLight.color.setHex(0xffffff);
    this.rimLight.color.setHex(theme.rimHex);
    this.rimLight.intensity = 1.15 + pulse * 1.35;

    if (this.neonTurfTex && this.grassTopMat.map !== this.neonTurfTex) {
      this.grassTopMat.map = this.neonTurfTex;
      this.grassTopMat.needsUpdate = true;
    }
    this.grassTopMat.emissive.setHex(theme.rimHex);
    this.grassTopMat.emissiveIntensity = 0.08 + pulse * 0.34;
    this.grassSideMat.color.setHex(theme.grassHex);
    this.earthMat.color.setHex(0x1e1b4b);

    this.cloudMat.color.setHex(theme.coreHex);
    this.cloudMat.emissive.setHex(theme.rimHex);
    this.cloudMat.emissiveIntensity = 0.32 + pulse * 0.65;

    const bladeCount = this.grassBladesMesh.count;
    for (let i = 0; i < bladeCount; i++) {
      _color.setHex(i % 2 === 0 ? theme.rimHex : theme.coreHex);
      this.grassBladesMesh.setColorAt(i, _color);
    }
    if (this.grassBladesMesh.instanceColor) {
      this.grassBladesMesh.instanceColor.needsUpdate = true;
    }
    if (this.baseRuneRingMat) {
      this.baseRuneRingMat.color.setHex(theme.coreHex);
    }
    if (this.ambientMotesMesh) {
      for (let i = 0; i < this.ambientMotesMesh.count; i++) {
        _color.setHex(i % 2 === 0 ? theme.rimHex : theme.coreHex);
        this.ambientMotesMesh.setColorAt(i, _color);
      }
      if (this.ambientMotesMesh.instanceColor) {
        this.ambientMotesMesh.instanceColor.needsUpdate = true;
      }
    }
  }

  private restoreIslandFromMinigame(): void {
    if (!this.minigameVisualActive) return;
    this.minigameVisualActive = false;
    this.rimLight.intensity = 1.0;
    this.grassTopMat.emissive.setHex(0x000000);
    this.grassTopMat.emissiveIntensity = 0;
    this.cloudMat.emissive.setHex(0x000000);
    this.cloudMat.emissiveIntensity = 0;
    this.applyIslandVisual(this.activeIsland);
  }

  private setBossAlert(
    text: string,
    tone: HudSnapshot['bossAlertTone'] = 'info',
    duration = 2.0,
  ): void {
    this.bossAlertText = text;
    this.bossAlertTone = tone;
    this.bossAlertTimer = duration;
  }

  private clearGroundHazards(): void {
    for (const h of this.groundHazards) {
      this.scene.remove(h.mesh);
    }
    this.groundHazards.length = 0;
  }

  private resetBossMechanicStates(): void {
    this.clearGroundHazards();
    this.bossWaveSeq = 0;
    this.bossAttackEventTimer = 1.6;
    this.bossSlamAnimTimer = 0;
    this.bossSlamReleased = false;
    this.bossSlamHazardKind = 'shockwave';
    this.bossPreStunActive = false;
    this.bossPreStunTimer = 0;
    this.bossPreStunQueue.length = 0;
    this.bossPreStunHasJump = false;
    this.bossEnraged = false;
    this.bossEnrageFovBoost = 0;
    this.bossTailAnimTimer = 0;
    this.bossTailReleased = false;
    this.bossMouthGlowTimer = 0;
    this.bossLightningFlashTimer = 0;
    this.bossControlsReversed = false;
    this.bossReverseTimer = 0;
    this.stoneJumpY = 0;
    this.stoneJumpVel = 0;
    this.stoneFrozen = false;
    this.thawProgress = 0;
    this.isHoldingRepelShield = false;
    this.repelPulseTimer = 0;
    this.repelCooldownTimer = 0;
    this.bossAlertText = null;
    this.bossAlertTone = 'info';
    this.bossAlertTimer = 0;
    if (this.iceCageMesh) this.iceCageMesh.visible = false;
    if (this.repelShieldMesh) this.repelShieldMesh.visible = false;
    if (this.sharkAlertGroup) this.sharkAlertGroup.visible = false;
    if (this.mirageRingMesh) this.mirageRingMesh.visible = false;
    if (this.sporeCloudGroup) this.sporeCloudGroup.visible = false;
    if (this.lightningBoltMesh) this.lightningBoltMesh.visible = false;
    if (this.underwaterBubblesGroup) this.underwaterBubblesGroup.visible = false;
    if (this.cutsceneShockRingA) this.cutsceneShockRingA.visible = false;
    if (this.cutsceneShockRingB) this.cutsceneShockRingB.visible = false;
    if (this.cutsceneBeamMesh) this.cutsceneBeamMesh.visible = false;
    if (this.titanRig?.enrageAuraGroup) this.titanRig.enrageAuraGroup.visible = false;
    this.cutsceneRingLife = 0;
  }

  private applyUnderwaterBossAtmosphere(): void {
    if (!this.underwaterSkyTex) {
      this.underwaterSkyTex = createNeonBackdropTexture([
        '#021324',
        '#053352',
        '#085f7a',
        '#0e7490',
      ]);
      this.disposables.textures.push(this.underwaterSkyTex);
    }
    this.underwaterVisualActive = true;
    this.scene.background = this.underwaterSkyTex;
    this.scene.fog = new THREE.FogExp2(0x064e63, 0.017);
    this.hemiLight.color.setHex(0x38bdf8);
    this.hemiLight.groundColor.setHex(0x0f766e);
    this.keyLight.color.setHex(0x7dd3fc);
    this.rimLight.color.setHex(0x2dd4bf);
    this.rimLight.intensity = 1.45;
    this.cloudMat.color.setHex(0x0d9488);
    this.underwaterBubblesGroup.visible = true;
  }

  private restoreIslandFromUnderwater(): void {
    if (!this.underwaterVisualActive) return;
    this.underwaterVisualActive = false;
    this.rimLight.intensity = 1.0;
    if (this.underwaterBubblesGroup) {
      this.underwaterBubblesGroup.visible = false;
    }
    this.applyIslandVisual(this.activeIsland);
  }

  private ensureBossSpecialTemplates(): void {
    if (!this.icicleTemplate) {
      const grp = new THREE.Group();
      const shardGeo = new THREE.ConeGeometry(0.28, 1.35, 6);
      const sideGeo = new THREE.ConeGeometry(0.16, 0.85, 5);
      const iceMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        emissiveIntensity: 0.95,
        roughness: 0.16,
        metalness: 0.18,
        flatShading: true,
      });
      this.disposables.geometries.push(shardGeo, sideGeo);
      this.disposables.materials.push(iceMat);
      const main = new THREE.Mesh(shardGeo, iceMat);
      main.rotation.z = Math.PI / 2;
      const s1 = new THREE.Mesh(sideGeo, iceMat);
      s1.rotation.z = Math.PI / 2;
      s1.position.set(0.15, 0.22, 0.16);
      const s2 = new THREE.Mesh(sideGeo, iceMat);
      s2.rotation.z = Math.PI / 2;
      s2.position.set(0.15, -0.2, -0.15);
      grp.add(main, s1, s2);
      this.icicleTemplate = grp;
    }

    if (!this.fireballTemplate) {
      const grp = new THREE.Group();
      const coreGeo = new THREE.SphereGeometry(0.42, 12, 10);
      const ringGeo = new THREE.TorusGeometry(0.56, 0.08, 8, 20);
      const fireMat = new THREE.MeshStandardMaterial({
        color: 0xfb923c,
        emissive: 0xea580c,
        emissiveIntensity: 2.1,
        roughness: 0.3,
        flatShading: true,
      });
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.78,
      });
      this.disposables.geometries.push(coreGeo, ringGeo);
      this.disposables.materials.push(fireMat, haloMat);
      const core = new THREE.Mesh(coreGeo, fireMat);
      const ring = new THREE.Mesh(ringGeo, haloMat);
      ring.rotation.y = Math.PI / 2;
      grp.add(core, ring);
      this.fireballTemplate = grp;
    }

    if (!this.sharkTemplate) {
      const grp = new THREE.Group();

      // Hydrodynamic fusiform shark torso: snout points toward -X (toward player), tail peduncle at +X
      const bodyProfile: THREE.Vector2[] = [
        new THREE.Vector2(0.0, 0.88), // sharp snout tip (-X after rotateZ(+PI/2))
        new THREE.Vector2(0.11, 0.72),
        new THREE.Vector2(0.22, 0.48),
        new THREE.Vector2(0.27, 0.16),
        new THREE.Vector2(0.25, -0.14),
        new THREE.Vector2(0.16, -0.44),
        new THREE.Vector2(0.075, -0.68), // slender tail peduncle (+X)
      ];
      const bodyGeo = new THREE.LatheGeometry(bodyProfile, 12);
      bodyGeo.rotateZ(Math.PI / 2);
      bodyGeo.scale(1, 1.08, 0.84);

      const sharkMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x0f766e,
        emissiveIntensity: 0.36,
        roughness: 0.28,
        metalness: 0.25,
        flatShading: true,
      });
      const bellyMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.38,
        metalness: 0.1,
        flatShading: true,
      });
      const toothMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe2e8f0,
        emissiveIntensity: 0.2,
        roughness: 0.25,
      });
      const eyeMat = new THREE.MeshStandardMaterial({
        color: 0x67e8f9,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.8,
      });
      const gillMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.8,
      });

      const body = new THREE.Mesh(bodyGeo, sharkMat);
      grp.add(body);

      // Counter-shaded white underbelly hull
      const bellyGeo = new THREE.SphereGeometry(0.24, 10, 8);
      bellyGeo.scale(2.35, 0.56, 0.82);
      const belly = new THREE.Mesh(bellyGeo, bellyMat);
      belly.position.set(-0.08, -0.12, 0);
      grp.add(belly);

      // Hinged open lower jaw with vicious white teeth
      const jawGeo = new THREE.ConeGeometry(0.15, 0.38, 6);
      jawGeo.rotateZ(Math.PI / 2);
      const lowerJaw = new THREE.Mesh(jawGeo, bellyMat);
      lowerJaw.position.set(-0.56, -0.11, 0);
      lowerJaw.rotation.z = 0.26;
      lowerJaw.scale.set(1, 0.52, 0.92);
      grp.add(lowerJaw);

      const toothGeo = new THREE.ConeGeometry(0.024, 0.085, 4);
      const toothOffsets: [number, number, number, number][] = [
        [-0.68, -0.05, 0.06, Math.PI],
        [-0.68, -0.05, -0.06, Math.PI],
        [-0.6, -0.07, 0.1, Math.PI],
        [-0.6, -0.07, -0.1, Math.PI],
        [-0.66, -0.12, 0.05, 0.1],
        [-0.66, -0.12, -0.05, 0.1],
        [-0.58, -0.13, 0.085, 0.1],
        [-0.58, -0.13, -0.085, 0.1],
      ];
      toothOffsets.forEach(([tx, ty, tz, rot]) => {
        const tooth = new THREE.Mesh(toothGeo, toothMat);
        tooth.position.set(tx, ty, tz);
        tooth.rotation.x = rot;
        grp.add(tooth);
      });

      // Swept sculpted dorsal fin
      const dorsalShape = new THREE.Shape();
      dorsalShape.moveTo(-0.2, 0);
      dorsalShape.quadraticCurveTo(-0.04, 0.44, 0.26, 0.54);
      dorsalShape.quadraticCurveTo(0.14, 0.22, 0.2, 0);
      dorsalShape.closePath();
      const dorsalGeo = new THREE.ExtrudeGeometry(dorsalShape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
      });
      dorsalGeo.translate(0, 0, -0.025);
      const dorsal = new THREE.Mesh(dorsalGeo, sharkMat);
      dorsal.position.set(0.02, 0.22, 0);
      grp.add(dorsal);

      // Small secondary dorsal fin near tail
      const subDorsalGeo = new THREE.ConeGeometry(0.075, 0.18, 4);
      const subDorsal = new THREE.Mesh(subDorsalGeo, sharkMat);
      subDorsal.position.set(0.45, 0.19, 0);
      subDorsal.rotation.z = -0.35;
      grp.add(subDorsal);

      // Swept pectoral wing fins
      const pecShape = new THREE.Shape();
      pecShape.moveTo(-0.14, 0);
      pecShape.quadraticCurveTo(0.05, 0.36, 0.28, 0.44);
      pecShape.quadraticCurveTo(0.16, 0.12, 0.12, 0);
      pecShape.closePath();
      const pecGeo = new THREE.ExtrudeGeometry(pecShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 1,
      });
      pecGeo.translate(0, 0, -0.02);

      const pecL = new THREE.Mesh(pecGeo, sharkMat);
      pecL.position.set(-0.16, -0.08, 0.2);
      pecL.rotation.x = Math.PI / 2 + 0.36;
      pecL.rotation.z = -0.18;

      const pecR = new THREE.Mesh(pecGeo, sharkMat);
      pecR.position.set(-0.16, -0.08, -0.2);
      pecR.rotation.x = -Math.PI / 2 - 0.36;
      pecR.rotation.z = -0.18;
      grp.add(pecL, pecR);

      // Glowing predatory eyes & dark gill slits
      const eyeGeo = new THREE.SphereGeometry(0.042, 8, 8);
      const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
      eyeL.position.set(-0.54, 0.06, 0.15);
      const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
      eyeR.position.set(-0.54, 0.06, -0.15);
      grp.add(eyeL, eyeR);

      const gillGeo = new THREE.BoxGeometry(0.02, 0.14, 0.03);
      for (let g = 0; g < 3; g++) {
        const gx = -0.32 + g * 0.055;
        const gL = new THREE.Mesh(gillGeo, gillMat);
        gL.position.set(gx, 0.0, 0.21);
        gL.rotation.z = 0.22;
        const gR = new THREE.Mesh(gillGeo, gillMat);
        gR.position.set(gx, 0.0, -0.21);
        gR.rotation.z = 0.22;
        grp.add(gL, gR);
      }

      // Asymmetric forked caudal tail fin (animated around tailPivot)
      const tailPivot = new THREE.Group();
      tailPivot.name = 'sharkTailPivot';
      tailPivot.position.set(0.64, 0.0, 0);

      const tailShape = new THREE.Shape();
      tailShape.moveTo(-0.04, 0.06);
      tailShape.quadraticCurveTo(0.2, 0.32, 0.42, 0.48);
      tailShape.quadraticCurveTo(0.24, 0.14, 0.18, 0.0);
      tailShape.quadraticCurveTo(0.22, -0.14, 0.34, -0.32);
      tailShape.quadraticCurveTo(0.14, -0.18, -0.04, -0.06);
      tailShape.closePath();
      const tailGeo = new THREE.ExtrudeGeometry(tailShape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelThickness: 0.01,
        bevelSize: 0.01,
        bevelSegments: 1,
      });
      tailGeo.translate(0, 0, -0.02);
      const caudal = new THREE.Mesh(tailGeo, sharkMat);
      tailPivot.add(caudal);
      grp.add(tailPivot);

      this.disposables.geometries.push(
        bodyGeo,
        bellyGeo,
        jawGeo,
        toothGeo,
        dorsalGeo,
        subDorsalGeo,
        pecGeo,
        eyeGeo,
        gillGeo,
        tailGeo,
      );
      this.disposables.materials.push(sharkMat, bellyMat, toothMat, eyeMat, gillMat);
      this.sharkTemplate = grp;
    }

    if (!this.shockwaveTemplate) {
      const grp = new THREE.Group();
      const waveGeo = new THREE.BoxGeometry(3.8, 0.36, 0.48);
      const crestGeo = new THREE.BoxGeometry(4.0, 0.14, 0.22);
      const waveMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 1.6,
        transparent: true,
        opacity: 0.9,
      });
      const crestMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
      });
      this.disposables.geometries.push(waveGeo, crestGeo);
      this.disposables.materials.push(waveMat, crestMat);
      const w = new THREE.Mesh(waveGeo, waveMat);
      w.position.y = 0.2;
      const c = new THREE.Mesh(crestGeo, crestMat);
      c.position.y = 0.42;
      grp.add(w, c);
      this.shockwaveTemplate = grp;
    }

    if (!this.tailWhipTemplate) {
      const grp = new THREE.Group();
      const whipGeo = new THREE.CylinderGeometry(0.14, 0.22, 4.2, 8);
      const tipGeo = new THREE.ConeGeometry(0.28, 0.65, 6);
      const whipMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xea580c,
        emissiveIntensity: 1.5,
        roughness: 0.3,
        flatShading: true,
      });
      this.disposables.geometries.push(whipGeo, tipGeo);
      this.disposables.materials.push(whipMat);
      const bar = new THREE.Mesh(whipGeo, whipMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.y = 0.28;
      const tipL = new THREE.Mesh(tipGeo, whipMat);
      tipL.rotation.z = Math.PI / 2;
      tipL.position.set(-2.2, 0.28, 0);
      const tipR = new THREE.Mesh(tipGeo, whipMat);
      tipR.rotation.z = -Math.PI / 2;
      tipR.position.set(2.2, 0.28, 0);
      grp.add(bar, tipL, tipR);
      this.tailWhipTemplate = grp;
    }

    if (!this.sporeMaskGeo || !this.sporeMaskMat) {
      this.sporeMaskGeo = new THREE.DodecahedronGeometry(0.68, 1);
      this.sporeMaskMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x9333ea,
        emissiveIntensity: 1.35,
        roughness: 0.55,
        flatShading: true,
      });
      this.disposables.geometries.push(this.sporeMaskGeo);
      this.disposables.materials.push(this.sporeMaskMat);
    }

    if (!this.electricAuraGeo || !this.electricAuraMat) {
      this.electricAuraGeo = new THREE.OctahedronGeometry(0.78, 0);
      this.electricAuraMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        wireframe: true,
        transparent: true,
        opacity: 0.9,
      });
      this.disposables.geometries.push(this.electricAuraGeo);
      this.disposables.materials.push(this.electricAuraMat);
    }

    if (!this.sakuraPetalGeo || !this.sakuraPetalMat) {
      this.sakuraPetalGeo = new THREE.ConeGeometry(0.28, 1.05, 5);
      this.sakuraPetalMat = new THREE.MeshStandardMaterial({
        color: 0xf472b6,
        emissive: 0xdb2777,
        emissiveIntensity: 0.72,
        roughness: 0.35,
        flatShading: true,
      });
      this.sakuraSepalGeo = new THREE.CylinderGeometry(0.22, 0.12, 0.35, 6);
      this.sakuraSepalMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 0.35,
        roughness: 0.5,
        flatShading: true,
      });
      this.disposables.geometries.push(this.sakuraPetalGeo, this.sakuraSepalGeo);
      this.disposables.materials.push(this.sakuraPetalMat, this.sakuraSepalMat);
    }

    if (!this.spearTemplate) {
      const grp = new THREE.Group();
      const shaftGeo = new THREE.CylinderGeometry(0.065, 0.085, 1.85, 8);
      shaftGeo.rotateZ(Math.PI / 2);
      const tipGeo = new THREE.ConeGeometry(0.22, 0.72, 4);
      tipGeo.rotateZ(Math.PI / 2);
      const collarGeo = new THREE.TorusGeometry(0.16, 0.04, 6, 12);
      collarGeo.rotateY(Math.PI / 2);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xd97706,
        emissiveIntensity: 0.85,
        roughness: 0.25,
        metalness: 0.65,
        flatShading: true,
      });
      const tipMat = new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.5,
        roughness: 0.18,
        metalness: 0.45,
        flatShading: true,
      });
      this.disposables.geometries.push(shaftGeo, tipGeo, collarGeo);
      this.disposables.materials.push(goldMat, tipMat);
      const shaft = new THREE.Mesh(shaftGeo, goldMat);
      shaft.position.x = 0.25;
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.x = -0.82;
      const collar = new THREE.Mesh(collarGeo, tipMat);
      collar.position.x = -0.45;
      grp.add(shaft, tip, collar);
      this.spearTemplate = grp;
    }

    if (!this.gearTemplate) {
      const grp = new THREE.Group();
      const rimGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.16, 12);
      rimGeo.rotateZ(Math.PI / 2);
      const hubGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.24, 10);
      hubGeo.rotateZ(Math.PI / 2);
      const toothGeo = new THREE.BoxGeometry(0.18, 0.22, 0.18);
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0x92400e,
        emissiveIntensity: 0.55,
        roughness: 0.3,
        metalness: 0.72,
        flatShading: true,
      });
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      });
      this.disposables.geometries.push(rimGeo, hubGeo, toothGeo);
      this.disposables.materials.push(brassMat, coreMat);
      const rim = new THREE.Mesh(rimGeo, brassMat);
      const hub = new THREE.Mesh(hubGeo, coreMat);
      grp.add(rim, hub);
      for (let t = 0; t < 8; t++) {
        const ang = (t / 8) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeo, brassMat);
        tooth.position.set(0, Math.cos(ang) * 0.68, Math.sin(ang) * 0.68);
        tooth.rotation.x = ang;
        grp.add(tooth);
      }
      this.gearTemplate = grp;
    }

    if (!this.rootWaveTemplate) {
      const grp = new THREE.Group();
      const ridgeGeo = new THREE.BoxGeometry(4.0, 0.32, 0.55);
      const thornGeo = new THREE.ConeGeometry(0.22, 0.78, 5);
      const barkMat = new THREE.MeshStandardMaterial({
        color: 0x15803d,
        emissive: 0x166534,
        emissiveIntensity: 0.9,
        roughness: 0.55,
        flatShading: true,
      });
      const thornMat = new THREE.MeshStandardMaterial({
        color: 0x84cc16,
        emissive: 0x4d7c0f,
        emissiveIntensity: 1.25,
        roughness: 0.35,
        flatShading: true,
      });
      this.disposables.geometries.push(ridgeGeo, thornGeo);
      this.disposables.materials.push(barkMat, thornMat);
      const ridge = new THREE.Mesh(ridgeGeo, barkMat);
      ridge.position.y = 0.16;
      grp.add(ridge);
      for (let k = -2; k <= 2; k++) {
        const thorn = new THREE.Mesh(thornGeo, thornMat);
        thorn.position.set(k * 0.82, 0.5, 0);
        thorn.rotation.z = k * -0.12;
        grp.add(thorn);
      }
      this.rootWaveTemplate = grp;
    }

    if (!this.crimsonSlashTemplate) {
      const grp = new THREE.Group();
      const outerGeo = new THREE.TorusGeometry(2.15, 0.15, 8, 22, Math.PI * 0.78);
      outerGeo.rotateX(Math.PI / 2);
      outerGeo.rotateY(-Math.PI * 0.39);
      const innerGeo = new THREE.TorusGeometry(1.9, 0.08, 6, 18, Math.PI * 0.72);
      innerGeo.rotateX(Math.PI / 2);
      innerGeo.rotateY(-Math.PI * 0.36);
      const slashMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 1.9,
        transparent: true,
        opacity: 0.92,
      });
      const edgeMat = new THREE.MeshBasicMaterial({
        color: 0xfecdd3,
      });
      this.disposables.geometries.push(outerGeo, innerGeo);
      this.disposables.materials.push(slashMat, edgeMat);
      const outer = new THREE.Mesh(outerGeo, slashMat);
      outer.position.set(0, 0.32, 1.45);
      const inner = new THREE.Mesh(innerGeo, edgeMat);
      inner.position.set(0, 0.34, 1.45);
      grp.add(outer, inner);
      this.crimsonSlashTemplate = grp;
    }

    if (!this.tidalWaveTemplate) {
      const grp = new THREE.Group();
      const bodyGeo = new THREE.BoxGeometry(4.2, 0.56, 0.62);
      const crestGeo = new THREE.ConeGeometry(0.28, 0.55, 5);
      const waveMat = new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        emissive: 0x0e7490,
        emissiveIntensity: 1.35,
        transparent: true,
        opacity: 0.88,
        flatShading: true,
      });
      const foamMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
      });
      this.disposables.geometries.push(bodyGeo, crestGeo);
      this.disposables.materials.push(waveMat, foamMat);
      const body = new THREE.Mesh(bodyGeo, waveMat);
      body.position.y = 0.28;
      grp.add(body);
      for (let k = -3; k <= 3; k++) {
        const foam = new THREE.Mesh(crestGeo, foamMat);
        foam.position.set(k * 0.58, 0.62, 0.14);
        foam.rotation.x = 0.48;
        grp.add(foam);
      }
      this.tidalWaveTemplate = grp;
    }

    if (!this.twilightAuraGeo || !this.twilightAuraMat) {
      this.twilightAuraGeo = new THREE.OctahedronGeometry(0.84, 0);
      this.twilightAuraMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        wireframe: true,
        transparent: true,
        opacity: 0.92,
      });
      this.disposables.geometries.push(this.twilightAuraGeo);
      this.disposables.materials.push(this.twilightAuraMat);
    }

    if (!this.amberMaskGeo || !this.amberMaskMat) {
      this.amberMaskGeo = new THREE.DodecahedronGeometry(0.74, 0);
      this.amberMaskMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.85,
        transparent: true,
        opacity: 0.86,
        roughness: 0.22,
        flatShading: true,
      });
      this.disposables.geometries.push(this.amberMaskGeo);
      this.disposables.materials.push(this.amberMaskMat);
    }

    if (!this.ghostMistGeo || !this.ghostMistMat) {
      this.ghostMistGeo = new THREE.IcosahedronGeometry(0.78, 1);
      this.ghostMistMat = new THREE.MeshBasicMaterial({
        color: 0x5eead4,
        wireframe: true,
        transparent: true,
        opacity: 0.72,
      });
      this.disposables.geometries.push(this.ghostMistGeo);
      this.disposables.materials.push(this.ghostMistMat);
    }

    this.buildCustomParryTemplates();
    this.buildCustomHazardTemplates();
  }

  private buildCustomParryTemplates(): void {
    if (this.customParryTemplates.size > 0) return;

    const reg = (kind: BossSpecialKind, grp: THREE.Group): void => {
      this.customParryTemplates.set(kind, grp);
    };

    // 1. Cannonball (Shipwreck Graveyard)
    {
      const grp = new THREE.Group();
      const ballGeo = new THREE.SphereGeometry(0.46, 12, 10);
      const bandGeo = new THREE.TorusGeometry(0.47, 0.05, 6, 16);
      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: 0x0f766e,
        emissiveIntensity: 0.6,
        roughness: 0.35,
        metalness: 0.75,
      });
      const fuseMat = new THREE.MeshBasicMaterial({ color: 0x5eead4 });
      this.disposables.geometries.push(ballGeo, bandGeo);
      this.disposables.materials.push(ironMat, fuseMat);
      const ball = new THREE.Mesh(ballGeo, ironMat);
      const band = new THREE.Mesh(bandGeo, fuseMat);
      band.rotation.y = Math.PI / 2;
      grp.add(ball, band);
      reg('cannonball', grp);
    }

    // 2. Firecracker Rocket (Wonderpark)
    {
      const grp = new THREE.Group();
      const bodyGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.05, 8);
      bodyGeo.rotateZ(Math.PI / 2);
      const coneGeo = new THREE.ConeGeometry(0.24, 0.42, 8);
      coneGeo.rotateZ(Math.PI / 2);
      const redMat = new THREE.MeshStandardMaterial({
        color: 0xf43f5e,
        emissive: 0xe11d48,
        emissiveIntensity: 0.9,
        flatShading: true,
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.2,
      });
      this.disposables.geometries.push(bodyGeo, coneGeo);
      this.disposables.materials.push(redMat, goldMat);
      const body = new THREE.Mesh(bodyGeo, redMat);
      const nose = new THREE.Mesh(coneGeo, goldMat);
      nose.position.x = -0.7;
      grp.add(body, nose);
      reg('firecracker', grp);
    }

    // 3. Boomerang Bone (Fossil Frontier)
    {
      const grp = new THREE.Group();
      const shaftGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.15, 8);
      const knobGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const boneMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xd97706,
        emissiveIntensity: 0.45,
        roughness: 0.5,
      });
      this.disposables.geometries.push(shaftGeo, knobGeo);
      this.disposables.materials.push(boneMat);
      const shaft = new THREE.Mesh(shaftGeo, boneMat);
      shaft.rotation.x = Math.PI / 2;
      const k1 = new THREE.Mesh(knobGeo, boneMat);
      k1.position.set(0, 0.1, 0.56);
      const k2 = new THREE.Mesh(knobGeo, boneMat);
      k2.position.set(0, -0.1, -0.56);
      grp.add(shaft, k1, k2);
      reg('bone', grp);
    }

    // 4. Tuning Fork (Melody Isles)
    {
      const grp = new THREE.Group();
      const stemGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.65, 8);
      stemGeo.rotateZ(Math.PI / 2);
      const prongGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.85, 8);
      prongGeo.rotateZ(Math.PI / 2);
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf472b6,
        emissiveIntensity: 1.1,
        metalness: 0.7,
        roughness: 0.25,
      });
      this.disposables.geometries.push(stemGeo, prongGeo);
      this.disposables.materials.push(brassMat);
      const stem = new THREE.Mesh(stemGeo, brassMat);
      stem.position.x = 0.42;
      const p1 = new THREE.Mesh(prongGeo, brassMat);
      p1.position.set(-0.28, 0.22, 0);
      const p2 = new THREE.Mesh(prongGeo, brassMat);
      p2.position.set(-0.28, -0.22, 0);
      grp.add(stem, p1, p2);
      reg('tuning_fork', grp);
    }

    // 5. Royal Halberd (Crown District)
    {
      const grp = new THREE.Group();
      const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.75, 8);
      poleGeo.rotateZ(Math.PI / 2);
      const bladeGeo = new THREE.BoxGeometry(0.55, 0.75, 0.08);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xb45309,
        emissiveIntensity: 0.9,
        metalness: 0.8,
        roughness: 0.2,
      });
      this.disposables.geometries.push(poleGeo, bladeGeo);
      this.disposables.materials.push(goldMat);
      const pole = new THREE.Mesh(poleGeo, goldMat);
      const blade = new THREE.Mesh(bladeGeo, goldMat);
      blade.position.set(-0.62, 0.16, 0);
      grp.add(pole, blade);
      reg('halberd', grp);
    }

    // 6. Spiked Wrecking Ball (Builder's Reach)
    {
      const grp = new THREE.Group();
      const coreGeo = new THREE.SphereGeometry(0.45, 10, 10);
      const spikeGeo = new THREE.ConeGeometry(0.12, 0.34, 5);
      const steelMat = new THREE.MeshStandardMaterial({
        color: 0x475569,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.75,
        metalness: 0.75,
        roughness: 0.3,
        flatShading: true,
      });
      this.disposables.geometries.push(coreGeo, spikeGeo);
      this.disposables.materials.push(steelMat);
      grp.add(new THREE.Mesh(coreGeo, steelMat));
      const dirs: [number, number, number][] = [
        [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
      ];
      dirs.forEach(([dx, dy, dz]) => {
        const sp = new THREE.Mesh(spikeGeo, steelMat);
        sp.position.set(dx * 0.48, dy * 0.48, dz * 0.48);
        if (dx !== 0) sp.rotation.z = -dx * (Math.PI / 2);
        else if (dz !== 0) sp.rotation.x = dz * (Math.PI / 2);
        else if (dy < 0) sp.rotation.z = Math.PI;
        grp.add(sp);
      });
      reg('wrecking_ball', grp);
    }

    // 7. Shooting Comet (Starwatch Observatory)
    {
      const grp = new THREE.Group();
      const headGeo = new THREE.OctahedronGeometry(0.42, 0);
      const tailGeo = new THREE.ConeGeometry(0.32, 1.1, 6);
      tailGeo.rotateZ(-Math.PI / 2);
      const starMat = new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.8,
        flatShading: true,
      });
      this.disposables.geometries.push(headGeo, tailGeo);
      this.disposables.materials.push(starMat);
      const head = new THREE.Mesh(headGeo, starMat);
      head.position.x = -0.25;
      const tail = new THREE.Mesh(tailGeo, starMat);
      tail.position.x = 0.45;
      grp.add(head, tail);
      reg('comet', grp);
    }

    // 8. Origami Shuriken (Paperfold Realm)
    {
      const grp = new THREE.Group();
      const armGeo = new THREE.ConeGeometry(0.18, 0.72, 4);
      const paperMat = new THREE.MeshStandardMaterial({
        color: 0xfef2f2,
        emissive: 0xf43f5e,
        emissiveIntensity: 0.95,
        flatShading: true,
      });
      this.disposables.geometries.push(armGeo);
      this.disposables.materials.push(paperMat);
      for (let k = 0; k < 4; k++) {
        const arm = new THREE.Mesh(armGeo, paperMat);
        const a = (k / 4) * Math.PI * 2;
        arm.position.set(0, Math.cos(a) * 0.36, Math.sin(a) * 0.36);
        arm.rotation.x = a;
        grp.add(arm);
      }
      reg('shuriken', grp);
    }

    // 9. Sky Missile (Skyport)
    {
      const grp = new THREE.Group();
      const fusGeo = new THREE.CylinderGeometry(0.16, 0.2, 1.35, 8);
      fusGeo.rotateZ(Math.PI / 2);
      const coneGeo = new THREE.ConeGeometry(0.18, 0.45, 8);
      coneGeo.rotateZ(Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.1,
        metalness: 0.6,
      });
      this.disposables.geometries.push(fusGeo, coneGeo);
      this.disposables.materials.push(mat);
      const fus = new THREE.Mesh(fusGeo, mat);
      const cone = new THREE.Mesh(coneGeo, mat);
      cone.position.x = -0.85;
      grp.add(fus, cone);
      reg('missile', grp);
    }

    // 10. Juggling Pin (Grand Circus)
    {
      const grp = new THREE.Group();
      const bodyGeo = new THREE.CylinderGeometry(0.12, 0.28, 1.1, 8);
      const capGeo = new THREE.SphereGeometry(0.16, 8, 8);
      const whiteMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xf43f5e,
        emissiveIntensity: 0.85,
      });
      this.disposables.geometries.push(bodyGeo, capGeo);
      this.disposables.materials.push(whiteMat);
      const body = new THREE.Mesh(bodyGeo, whiteMat);
      const cap = new THREE.Mesh(capGeo, whiteMat);
      cap.position.y = 0.58;
      grp.add(body, cap);
      reg('bowling_pin', grp);
    }

    // 11. Neon Delivery Drone (Mall of Wonders)
    {
      const grp = new THREE.Group();
      const boxGeo = new THREE.BoxGeometry(0.55, 0.34, 0.55);
      const ringGeo = new THREE.TorusGeometry(0.42, 0.05, 6, 14);
      ringGeo.rotateX(Math.PI / 2);
      const neonMat = new THREE.MeshStandardMaterial({
        color: 0xec4899,
        emissive: 0x22d3ee,
        emissiveIntensity: 1.4,
      });
      this.disposables.geometries.push(boxGeo, ringGeo);
      this.disposables.materials.push(neonMat);
      const box = new THREE.Mesh(boxGeo, neonMat);
      const ring = new THREE.Mesh(ringGeo, neonMat);
      ring.position.y = 0.24;
      grp.add(box, ring);
      reg('drone', grp);
    }

    // 12. Sky Torpedo (Cloud Armada)
    {
      const grp = new THREE.Group();
      const hullGeo = new THREE.CylinderGeometry(0.22, 0.22, 1.4, 8);
      hullGeo.rotateZ(Math.PI / 2);
      const noseGeo = new THREE.SphereGeometry(0.22, 8, 8);
      const mat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0xf97316,
        emissiveIntensity: 1.1,
        metalness: 0.75,
      });
      this.disposables.geometries.push(hullGeo, noseGeo);
      this.disposables.materials.push(mat);
      const hull = new THREE.Mesh(hullGeo, mat);
      const nose = new THREE.Mesh(noseGeo, mat);
      nose.position.x = -0.7;
      grp.add(hull, nose);
      reg('torpedo', grp);
    }

    // 13. Golden Obelisk Spire (The Grand Museum)
    {
      const grp = new THREE.Group();
      const shaftGeo = new THREE.CylinderGeometry(0.14, 0.32, 1.5, 4);
      shaftGeo.rotateZ(Math.PI / 2);
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xd97706,
        emissiveIntensity: 1.35,
        metalness: 0.8,
        roughness: 0.2,
        flatShading: true,
      });
      this.disposables.geometries.push(shaftGeo);
      this.disposables.materials.push(goldMat);
      grp.add(new THREE.Mesh(shaftGeo, goldMat));
      reg('obelisk', grp);
    }
  }

  private buildCustomHazardTemplates(): void {
    if (this.customHazardTemplates.size > 0) return;

    const addBarHazard = (
      kind: GroundHazardKind,
      mainHex: number,
      emissiveHex: number,
      accentHex: number,
      height = 0.44,
    ): void => {
      const grp = new THREE.Group();
      const baseGeo = new THREE.BoxGeometry(4.1, height, 0.56);
      const crestGeo = new THREE.ConeGeometry(0.22, 0.48, 4);
      const baseMat = new THREE.MeshStandardMaterial({
        color: mainHex,
        emissive: emissiveHex,
        emissiveIntensity: 1.35,
        roughness: 0.35,
        flatShading: true,
      });
      const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });
      this.disposables.geometries.push(baseGeo, crestGeo);
      this.disposables.materials.push(baseMat, accentMat);
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = height * 0.5;
      grp.add(base);
      for (let k = -2; k <= 2; k++) {
        const c = new THREE.Mesh(crestGeo, accentMat);
        c.position.set(k * 0.85, height + 0.16, 0);
        grp.add(c);
      }
      this.customHazardTemplates.set(kind, grp);
    };

    addBarHazard('anchor_swing', 0x334155, 0x14b8a6, 0x5eead4, 0.46);
    addBarHazard('rook_charge', 0x0f172a, 0x6366f1, 0xe0e7ff, 0.58);
    addBarHazard('fossil_skull', 0xfef3c7, 0xd97706, 0xfde047, 0.52);
    addBarHazard('film_strip', 0x18181b, 0xfacc15, 0xffffff, 0.44);
    addBarHazard('soundwave', 0xec4899, 0xa855f7, 0xfde047, 0.52);
    addBarHazard('royal_crest', 0xfacc15, 0xb45309, 0xfef08a, 0.5);
    addBarHazard('ibeam', 0xf97316, 0xc2410c, 0xfef08a, 0.48);
    addBarHazard('paper_fan', 0xfef2f2, 0xf43f5e, 0xfecdd3, 0.46);
    addBarHazard('sonic_boom', 0x38bdf8, 0x0284c7, 0xe0f2fe, 0.44);
    addBarHazard('fire_hoop', 0xea580c, 0xf43f5e, 0xfef08a, 0.54);
    addBarHazard('laser_scan', 0xec4899, 0x22d3ee, 0xffffff, 0.36);
    addBarHazard('flak_wave', 0x475569, 0xf97316, 0xfde047, 0.5);
    addBarHazard('marble_seal', 0xfef08a, 0xd97706, 0xffffff, 0.56);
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

  private applyStoneAccessoryVisual(accessoryId: StoneAccessoryId): void {
    if (this.activeAccessoryRig?.id === accessoryId) {
      return;
    }
    if (this.activeAccessoryRig) {
      this.accessoryAnchor.remove(this.activeAccessoryRig.group);
      this.activeAccessoryRig.dispose();
      this.activeAccessoryRig = null;
    }
    if (accessoryId !== 'none') {
      const rig = createStoneAccessoryRig(accessoryId);
      this.accessoryAnchor.add(rig.group);
      this.activeAccessoryRig = rig;
    }
  }

  public previewStoneAccessory(id: StoneAccessoryId | null): void {
    this.applyStoneAccessoryVisual(id ?? this.equippedAccessory);
  }

  public buyOrEquipAccessory(id: StoneAccessoryId): boolean {
    this.audio.unlock();
    if (this.unlockedAccessories.includes(id)) {
      this.equippedAccessory = id;
      this.saveString(EQUIPPED_ACCESSORY_KEY, id);
      this.applyStoneAccessoryVisual(id);
      this.audio.playPause(true);
      this.pushHud(true);
      return true;
    }

    const spec = getAccessorySpec(id);
    if (this.coins < spec.cost) {
      return false;
    }

    this.coins -= spec.cost;
    this.saveNumber(COINS_KEY, this.coins);
    this.unlockedAccessories = [...this.unlockedAccessories, id];
    this.saveStringArray(UNLOCKED_ACCESSORIES_KEY, this.unlockedAccessories);
    this.equippedAccessory = id;
    this.saveString(EQUIPPED_ACCESSORY_KEY, id);
    this.applyStoneAccessoryVisual(id);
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

  public getSettings(): GameSettings {
    return { ...this.settings };
  }

  public updateSettings(patch: Partial<GameSettings>): void {
    this.settings = { ...this.settings, ...patch };
    saveSettings(this.settings);
    this.audio.setVolumes(
      this.settings.masterVolume,
      this.settings.musicVolume,
      this.settings.sfxVolume,
    );
    if (!this.settings.damageEffects) {
      this.damageFlash = 0;
    }
    this.updateCrackStages();
    this.pushHud(true);
  }

  private triggerHaptic(pattern: number | number[]): void {
    if (!this.settings.vibration) return;
    try {
      navigator.vibrate?.(pattern);
    } catch {
      // Ignore unsupported vibration environments
    }
  }

  public activatePowerup(typeOrSlot: PowerupType | number): boolean {
    if (this.phase !== 'playing') return false;
    let type: PowerupType;
    if (typeof typeOrSlot === 'number') {
      if (typeOrSlot < 0 || typeOrSlot > 2) return false;
      type = this.equippedPowerups[typeOrSlot];
    } else {
      if (!this.equippedPowerups.includes(typeOrSlot)) return false;
      type = typeOrSlot;
    }

    if (this.isMinigame && type === 'slowTime') return false;
    const count = this.powerupCounts[type] ?? 0;
    if (count <= 0) return false;

    const spec = getPowerupSpec(type);
    this.audio.unlock();
    this.powerupCounts = {
      ...this.powerupCounts,
      [type]: count - 1,
    };
    this.savePowerups();

    this.recordMissionProgress('use_powerups', 1, 'add');
    this.achievementStats.powerupsUsed += 1;

    if (type === 'shield') {
      this.shieldSec = Math.max(this.shieldSec, spec.durationSec);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.3, 0, 0x38bdf8, 16, 1.1);
      this.audio.playPowerup();
    } else if (type === 'doubleCoins') {
      this.doubleCoinsSec = Math.max(this.doubleCoinsSec, spec.durationSec);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.6, 0, 0xfacc15, 16, 1.1);
      this.audio.playPowerup();
    } else if (type === 'slowTime') {
      this.slowTimeSec = Math.max(this.slowTimeSec, spec.durationSec);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.4, 0, 0xa78bfa, 16, 1.1);
      this.audio.playPowerup();
    } else if (type === 'shatter') {
      let destroyedCount = 0;
      const remainingProjectiles: typeof this.projectiles = [];
      for (const proj of this.projectiles) {
        if (proj.state === 'passing' || proj.state === 'deflected') {
          remainingProjectiles.push(proj);
          continue;
        }
        destroyedCount += 1;
        this.spawnBurst(
          proj.group.position.x,
          proj.group.position.y,
          proj.group.position.z,
          0xf43f5e,
          14,
          1.25,
        );
        this.spawnBurst(
          proj.group.position.x,
          proj.group.position.y,
          proj.group.position.z,
          SHAPE_SPECS[proj.type].rimColor,
          8,
          1.0,
        );
        this.scene.remove(proj.group);
      }
      this.projectiles = remainingProjectiles;
      const pts = destroyedCount * 2;
      if (pts > 0) {
        this.score += pts;
        this.lastPoints = pts;
        this.achievementStats.totalMatches += destroyedCount;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this.saveNumber(BEST_SCORE_KEY, this.bestScore);
        }
        if (this.mode === 'endless' && this.score > this.achievementStats.endlessBestScore) {
          this.achievementStats.endlessBestScore = this.score;
        }
      }
      this.comboRingLife = 1.0;
      this.comboRingMesh.visible = true;
      this.comboRingMesh.scale.setScalar(1.0);
      this.comboRingMat.color.setHex(0xf43f5e);
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.28);
      this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0xf43f5e, 26, 1.6);
      this.audio.playShatter();
      this.audio.playPowerup();

      if (this.isBossArenaActive() && this.bossState === 'attacking' && destroyedCount > 0) {
        this.bossBarrageCleared += destroyedCount;
        if (
          !this.bossPreStunActive &&
          this.bossBarrageCleared >= this.bossBarrageTotal
        ) {
          this.triggerBossPreStunAbility();
          this.saveAchievementStats();
          this.pushHud(true);
          return true;
        }
      }

      if (
        !this.isMinigame &&
        this.mode === 'progressive' &&
        !this.isBossLevelSelected()
      ) {
        const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
        if (levelSpec.targetScore !== null && this.score >= levelSpec.targetScore) {
          this.saveAchievementStats();
          this.completeCurrentLevel();
          return true;
        }
      }
    } else if (type === 'heartSurge') {
      const maxH = this.getActiveMaxHearts();
      if (this.hearts < maxH) {
        this.hearts = Math.min(maxH, this.hearts + 1);
      } else {
        this.shieldSec = Math.max(this.shieldSec, 4);
      }
      this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0x10b981, 20, 1.3);
      this.audio.playPowerup();
    } else if (type === 'focusSurge') {
      this.streak += 5;
      if (this.streak > this.maxStreak) {
        this.maxStreak = this.streak;
      }
      if (this.streak > this.achievementStats.maxStreakEver) {
        this.achievementStats.maxStreakEver = this.streak;
      }
      this.recordMissionProgress('combo_streak', this.streak, 'max');
      this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0xfacc15, 20, 1.3);
      this.audio.playPowerup();
    } else if (type === 'gemMagnet') {
      this.coins += 25;
      this.runCoins += 25;
      this.achievementStats.totalGemsEarned += 25;
      this.saveNumber(COINS_KEY, this.coins);
      this.recordMissionProgress('run_coins', this.runCoins, 'max');
      this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0x38bdf8, 22, 1.4);
      this.audio.playPowerup();
    }

    this.saveAchievementStats();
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
    this.achievementStats.totalGemsEarned += target.rewardCoins;
    this.saveNumber(COINS_KEY, this.coins);
    this.saveAchievementStats();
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

  public restartCurrentRun(): void {
    if (this.isMinigame && this.minigameNode !== null) {
      this.startMinigame(this.activeIsland, this.minigameNode);
      return;
    }
    this.startGame();
  }

  public startMinigame(islandId: IslandId, branchNode: 5 | 10): void {
    if (!this.unlockedIslands.includes(islandId)) return;
    const highest = this.highestLevelByIsland[islandId] ?? 1;
    if (highest < branchNode) return;

    this.audio.unlock();
    this.syncDailyMissionsDate();
    this.clearProjectiles();
    this.clearCounterShot();
    this.resetMonolithIntegrity();
    this.applyStoneSkinVisual(this.equippedSkin);

    this.activeIsland = islandId;
    this.activeLevel = branchNode;
    this.saveString(ACTIVE_ISLAND_KEY, islandId);
    this.saveNumber(ACTIVE_LEVEL_KEY, branchNode);

    this.isMinigame = true;
    this.minigameNode = branchNode;
    this.minigameSongTime = 0;
    this.minigameNextSpawnIdx = 0;
    this.minigameLastBeatIndex = -1;
    this.minigameColorIndex = 0;
    this.minigameBeatPulse = 1.0;
    this.minigameLastShapeIdx = 0;
    this.resetBossMechanicStates();

    this.score = 0;
    this.runCoins = 0;
    this.bonusChestCoins = 0;
    this.newlyUnlockedIsland = null;
    this.hearts = MAX_HEARTS;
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

    // Minigame shapes are ALWAYS the classic 4: triangle, square, circle, diamond
    this.applyActiveShapesToMonolith([...CLASSIC_SHAPE_ORDER]);

    this.phase = 'playing';
    this.bossState = 'none';
    this.bossHp = 0;
    this.bossStunShape = null;
    resetTitanBossRig(this.titanRig);
    resetIslandGateRig(this.islandGateRig);
    this.titanRig.root.visible = false;
    this.islandGateRig.root.visible = false;
    this.bossLaneMesh.visible = false;
    this.stoneRoot.rotation.y = 0;
    this.borderBoxGroup.rotation.y = Math.PI / 4;
    this.passAuraMesh.rotation.y = Math.PI / 4;

    const islandIdx = Math.max(
      0,
      ISLANDS.findIndex((isl) => isl.id === islandId),
    );
    const minigameVariant = islandIdx * 2 + (branchNode === 10 ? 1 : 0);
    this.audio.setSongVariant(minigameVariant);
    this.minigameBeatSec = this.audio.getMinigameBeatSec();
    this.minigameTotalDuration = MINIGAME_TOTAL_BEATS * this.minigameBeatSec;

    this.applyMinigameNeonVisual(0, 1);
    this.audio.setMusicMode('minigame');
    this.audio.resetMinigameClock();
    this.pushHud(true);
  }

  public startGame(): void {
    this.audio.unlock();
    this.syncDailyMissionsDate();
    this.isMinigame = false;
    this.minigameNode = null;
    this.restoreIslandFromMinigame();
    this.restoreIslandFromUnderwater();
    this.clearProjectiles();
    this.clearCounterShot();
    this.resetBossMechanicStates();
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

    const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
    const isBoss = this.isBossLevelSelected();
    const islandIdx = Math.max(
      0,
      ISLANDS.findIndex((isl) => isl.id === this.activeIsland),
    );
    const songVariant = isBoss
      ? islandIdx
      : this.mode === 'endless'
        ? 240 + (this.activeLevel % 12)
        : Math.max(0, levelSpec.globalLevel - 1);
    this.audio.setSongVariant(songVariant);
    if (isBoss || this.mode === 'endless' || levelSpec.globalLevel < 3) {
      this.applyActiveShapesToMonolith([...CLASSIC_SHAPE_ORDER]);
    } else {
      this.applyActiveShapesToMonolith(pickRandomFourShapes());
    }
    if (isBoss) {
      const island = getIslandSpec(this.activeIsland);
      resetTitanBossRig(this.titanRig);
      applyTitanBossTheme(this.titanRig, island);
      applyIslandGateTheme(this.islandGateRig, island);
      resetIslandGateRig(this.islandGateRig);
      updateBossCrackVisuals(this.titanRig, island.boss.maxHp, island.boss.maxHp);
      this.phase = 'boss_cutscene';
      this.cutsceneTimer = 0;
      this.introEruptPlayed = false;
      this.introStompPlayed = false;
      this.introRoarPlayed = false;
      this.defeatShatterPlayed = false;
      this.defeatVictoryPlayed = false;
      this.bossState = 'attacking';
      this.bossMaxHp = island.boss.maxHp;
      this.bossHp = island.boss.maxHp;
      this.bossBarrageTotal = island.boss.barrageCount;
      this.bossBarrageFired = 0;
      this.bossBarrageCleared = 0;
      this.bossWaveSeq = 0;
      this.bossTwilightComboIdx = 0;
      this.bossEnraged = false;
      this.bossEnrageFovBoost = 0;
      this.bossStunShape = null;
      this.bossStunTimer = 0;
      this.bossRecoverTimer = 0;
      this.bossHitFlash = 0;
      this.bossDefeatTimer = 0;
      this.bossGateOpenedAudioPlayed = false;
      this.titanRig.root.visible = true;
      this.titanRig.root.position.set(0, -8.8, BOSS_Z);
      this.titanRig.eyeMat.emissiveIntensity = 0.05;
      this.titanRig.coreMat.emissiveIntensity = 0.1;
      this.islandGateRig.root.visible = true;
      this.stoneRoot.rotation.y = (3 * Math.PI) / 4;
      this.borderBoxGroup.rotation.y = 0;
      this.passAuraMesh.rotation.y = 0;
      this.spawnTimer = 0.55;
      this.songTime = 0;
      if (this.activeIsland === 'azure') {
        this.applyUnderwaterBossAtmosphere();
      }
      this.audio.setMusicMode('boss');
      this.audio.resetSongClock();
      this.audio.playBossRumble();
      this.triggerCutsceneShockwave(0, 0.22, BOSS_Z, island.boss.coreHex, 1.0);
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
      this.songTime = 0;
      this.audio.playStart();
      this.audio.setMusicMode('gameplay');
      this.audio.resetSongClock();
      this.spawnTimer = this.audio.getSongBeatSec();
    }

    this.pushHud(true);
  }

  public goToMainMenu(): void {
    this.audio.unlock();
    this.syncDailyMissionsDate();
    this.audio.playPause(false);
    this.audio.setMusicMode('menu');
    this.isMinigame = false;
    this.minigameNode = null;
    this.restoreIslandFromMinigame();
    this.restoreIslandFromUnderwater();
    this.clearProjectiles();
    this.clearCounterShot();
    this.resetBossMechanicStates();
    this.resetMonolithIntegrity();
    this.applyActiveShapesToMonolith([...CLASSIC_SHAPE_ORDER]);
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
    if (this.isMinigame) {
      this.audio.pauseMinigameClock();
    } else {
      this.audio.pauseSongClock();
    }
    this.audio.setMusicMode('paused');
    this.isHoldingRepelShield = false;
    this.repelPulseTimer = 0;
    this.repelCooldownTimer = 0;
    this.phase = 'paused';
    this.pushHud(true);
  }

  public resumeGame(): void {
    if (this.phase !== 'paused') return;
    this.audio.unlock();
    this.audio.playPause(true);
    if (this.isMinigame) {
      this.audio.resumeMinigameClock();
      this.audio.setMusicMode('minigame');
    } else {
      this.audio.resumeSongClock();
      this.audio.setMusicMode(this.isBossLevelSelected() ? 'boss' : 'gameplay');
    }
    this.phase = 'playing';
    this.lastTime = performance.now();
    this.pushHud(true);
  }

  public canStoneJumpInCurrentFight(): boolean {
    if (this.phase !== 'playing' || !this.isBossArenaActive()) {
      return false;
    }
    if (
      this.bossSlamAnimTimer > 0 ||
      this.bossTailAnimTimer > 0 ||
      this.groundHazards.some((h) => !h.resolved)
    ) {
      return true;
    }
    return this.bossPreStunActive && this.bossPreStunHasJump;
  }

  public canHoldRepelShieldInCurrentFight(): boolean {
    return (
      this.phase === 'playing' &&
      this.isBossArenaActive() &&
      (this.activeIsland === 'azure' ||
        this.activeIsland === 'olympus' ||
        this.activeIsland === 'clockwork' ||
        this.activeIsland === 'shipwreck' ||
        this.activeIsland === 'wonderpark' ||
        this.activeIsland === 'fossil' ||
        this.activeIsland === 'melody' ||
        this.activeIsland === 'crown' ||
        this.activeIsland === 'builders' ||
        this.activeIsland === 'starwatch' ||
        this.activeIsland === 'paperfold' ||
        this.activeIsland === 'skyport' ||
        this.activeIsland === 'circus' ||
        this.activeIsland === 'mall' ||
        this.activeIsland === 'armada' ||
        this.activeIsland === 'museum')
    );
  }

  public handleSpaceAction(): void {
    if (this.phase !== 'playing') return;
    if (this.stoneFrozen) {
      this.mashThaw();
      return;
    }
    if (this.canStoneJumpInCurrentFight()) {
      this.jumpStone();
    }
  }

  public jumpStone(): void {
    if (!this.canStoneJumpInCurrentFight() || this.stoneFrozen) return;
    if (this.stoneJumpY > 0.08) return;
    this.audio.unlock();
    this.stoneJumpVel = 10.6;
    this.stoneJumpY = 0.09;
    this.stonePulse = 0.05;
    this.audio.playJump();
    this.triggerHaptic(12);
    this.spawnBurst(0, 0.15, 0, 0xfde047, 8, 0.75);
    this.pushHud(true);
  }

  public mashThaw(): void {
    if (this.phase !== 'playing' || !this.stoneFrozen) return;
    this.audio.unlock();
    this.thawProgress = Math.min(1, this.thawProgress + 0.17);
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.11);
    this.stonePulse = 0.035;
    this.spawnBurst(0, HOLE_CENTER_Y, 0, 0xbae6fd, 6, 0.85);
    this.audio.playTurn('right');

    if (this.thawProgress >= 1) {
      this.stoneFrozen = false;
      this.thawProgress = 0;
      this.iceCageMesh.visible = false;
      this.audio.playThaw();
      this.spawnBurst(0, HOLE_CENTER_Y, 0, 0x7dd3fc, 24, 1.6);
      this.setBossAlert('Ice Thawed!', 'frost', 1.4);
    }
    this.pushHud(true);
  }

  private isParryProjectile(p: ActiveProjectile): boolean {
    return (
      p.specialKind === 'shark' ||
      p.specialKind === 'spear' ||
      p.specialKind === 'gear' ||
      p.specialKind === 'cannonball' ||
      p.specialKind === 'firecracker' ||
      p.specialKind === 'bone' ||
      p.specialKind === 'tuning_fork' ||
      p.specialKind === 'halberd' ||
      p.specialKind === 'wrecking_ball' ||
      p.specialKind === 'comet' ||
      p.specialKind === 'shuriken' ||
      p.specialKind === 'missile' ||
      p.specialKind === 'bowling_pin' ||
      p.specialKind === 'drone' ||
      p.specialKind === 'torpedo' ||
      p.specialKind === 'obelisk'
    );
  }

  private isSharkInParryRange(): boolean {
    return this.projectiles.some(
      (p) =>
        this.isParryProjectile(p) &&
        p.state === 'approaching' &&
        p.dist <= SHARK_PARRY_RANGE,
    );
  }

  private deflectSharkProjectile(p: ActiveProjectile): void {
    p.state = 'deflected';
    p.deflectAge = 0;
    const lateralDir = p.id % 2 === 0 ? 1 : -1;
    p.deflectVelX = lateralDir * (4.6 + Math.random() * 3.4);
    p.deflectVelY = 7.4 + Math.random() * 2.6;
    p.deflectVelZ = -15.5 - Math.random() * 3.5;
    p.deflectSpinX = lateralDir * 9.5;
    p.deflectSpinY = -lateralDir * 7.5;
    p.deflectSpinZ = 11.5;

    const burstHex =
      p.specialKind === 'spear' || p.specialKind === 'halberd' || p.specialKind === 'obelisk'
        ? 0xfacc15
        : p.specialKind === 'gear' || p.specialKind === 'wrecking_ball'
          ? 0xf59e0b
          : p.specialKind === 'firecracker' || p.specialKind === 'shuriken' || p.specialKind === 'bowling_pin'
            ? 0xf43f5e
            : p.specialKind === 'comet' || p.specialKind === 'missile'
              ? 0x38bdf8
              : p.specialKind === 'drone' || p.specialKind === 'tuning_fork'
                ? 0xec4899
                : 0x2dd4bf;
    this.stonePulse = 0.08;
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.18);
    this.spawnBurst(
      p.group.position.x,
      p.group.position.y,
      p.group.position.z,
      burstHex,
      22,
      1.45,
    );
    this.spawnBurst(
      p.group.position.x,
      p.group.position.y,
      p.group.position.z,
      0xfef08a,
      10,
      1.1,
    );
    this.audio.playShieldBlock();
    this.triggerHaptic(22);
    if (p.specialKind === 'shark') {
      this.setBossAlert('Shark Deflected!', 'azure', 1.15);
    } else if (p.specialKind === 'spear' || p.specialKind === 'halberd' || p.specialKind === 'obelisk') {
      this.setBossAlert('Attack Deflected!', 'electric', 1.15);
    } else {
      this.setBossAlert('Attack Deflected!', 'jump', 1.15);
    }

    if (!this.bossPreStunActive && this.bossState === 'attacking') {
      this.bossBarrageCleared += 1;
      if (this.bossBarrageCleared >= this.bossBarrageTotal) {
        this.triggerBossPreStunAbility();
      }
    }
    this.pushHud(true);
  }

  public triggerRepelParry(): void {
    if (
      this.phase !== 'playing' ||
      !this.canHoldRepelShieldInCurrentFight() ||
      this.stoneFrozen ||
      this.repelCooldownTimer > 0
    ) {
      return;
    }

    this.audio.unlock();
    this.repelPulseTimer = 0.22;
    this.repelCooldownTimer = 0.24;
    this.isHoldingRepelShield = true;

    // Deflect the closest approaching parryable projectile within the [!] near-stone parry window
    let targetProj: ActiveProjectile | null = null;
    let minDist = Infinity;
    for (const p of this.projectiles) {
      if (
        this.isParryProjectile(p) &&
        p.state === 'approaching' &&
        p.dist <= SHARK_PARRY_RANGE &&
        p.dist < minDist
      ) {
        minDist = p.dist;
        targetProj = p;
      }
    }

    if (targetProj) {
      this.deflectSharkProjectile(targetProj);
    } else {
      this.stonePulse = Math.max(this.stonePulse, 0.03);
      this.audio.playTurn('left');
      this.pushHud(true);
    }
  }

  public turnStone(direction: 'left' | 'right'): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    if (this.stoneFrozen) {
      this.shakeIntensity = Math.max(this.shakeIntensity, 0.08);
      this.audio.playPause(false);
      this.pushHud(true);
      return;
    }

    const effectiveDir = this.bossControlsReversed
      ? direction === 'left'
        ? 'right'
        : 'left'
      : direction;
    this.audio.playTurn(effectiveDir);

    this.targetSteps += effectiveDir === 'left' ? -1 : 1;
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
    for (const t of this.activeShapes) {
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

  private getActiveIslandIndex(): number {
    if (this.mode !== 'progressive') return 0;
    return Math.max(0, getIslandSpec(this.activeIsland).stageNumber - 1);
  }

  private spawnProjectile(): void {
    const type = this.pickNextShapeType();
    const side = this.pickNextAttackSide();
    const template = this.getOrCreateShapeTemplate(type);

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
      this.getActiveIslandIndex(),
    );

    const beatSec = this.audio.getSongBeatSec();
    const rawFlightSec = (this.spawnDist - STONE_ENTRY_DIST) / diff.speed;
    let targetBeatTime: number | undefined;
    let spawnSpeed = diff.speed;

    if (this.slowTimeSec <= 0 && beatSec > 0) {
      const targetAt =
        Math.ceil(
          (this.songTime + diff.telegraphDuration + rawFlightSec) / beatSec,
        ) * beatSec;
      const exactFlightSec = Math.max(
        0.6,
        targetAt - this.songTime - diff.telegraphDuration,
      );
      targetBeatTime = targetAt;
      spawnSpeed = (this.spawnDist - STONE_ENTRY_DIST) / exactFlightSec;
    }

    this.projectiles.push({
      id: this.nextId++,
      type,
      side,
      group,
      dist: this.spawnDist,
      speed: spawnSpeed,
      spawnAge: 0,
      state: 'telegraph',
      targetBeatTime,
    });

    const spec = SHAPE_SPECS[type];
    if (side === 'left') {
      this.leftRiftMat.emissive.setHex(spec.emissive);
    } else {
      this.rightRiftMat.emissive.setHex(spec.emissive);
    }
  }

  private spawnMinigameBeatProjectile(targetBeatTime: number): void {
    // Musical 90-degree shifts keep rapid dubstep beats intuitive & readable
    const stepShift = Math.random() < 0.72 ? (Math.random() < 0.5 ? 1 : 3) : 2;
    this.minigameLastShapeIdx = (this.minigameLastShapeIdx + stepShift) % 4;
    const type = CLASSIC_SHAPE_ORDER[this.minigameLastShapeIdx];
    const side: 'left' | 'right' =
      this.minigameNextSpawnIdx % 2 === 0 ? 'right' : 'left';
    const template = this.getOrCreateShapeTemplate(type);

    const lane = LANE_DIR[side];
    const group = template.clone();
    group.position.set(
      lane.nx * this.spawnDist,
      HOLE_CENTER_Y,
      lane.nz * this.spawnDist,
    );
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.12);
    this.scene.add(group);

    const travelSec = MINIGAME_TRAVEL_BEATS * this.minigameBeatSec;
    const speed = (this.spawnDist - MINIGAME_FIT_DIST) / travelSec;

    this.projectiles.push({
      id: this.nextId++,
      type,
      side,
      group,
      dist: this.spawnDist,
      speed,
      spawnAge: 0,
      state: 'approaching',
      targetBeatTime,
      travelSec,
    });

    const spec = SHAPE_SPECS[type];
    if (side === 'left') {
      this.leftRiftMat.emissive.setHex(spec.emissive);
    } else {
      this.rightRiftMat.emissive.setHex(spec.emissive);
    }
  }

  private spawnBossProjectile(): void {
    this.ensureBossSpecialTemplates();
    const island = getIslandSpec(this.activeIsland);
    const wave = this.bossWaveSeq;
    this.bossWaveSeq += 1;
    const speed = island.boss.barrageSpeed * (this.bossEnraged ? 1.12 : 1.0);

    switch (this.activeIsland) {
      case 'twilight': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'twilightMorph' : 'standard',
          twilightMorph: wave % 2 === 1,
        });
        break;
      }
      case 'autumn': {
        this.spawnStandardBossShape({ speed });
        break;
      }
      case 'sakura': {
        this.spawnFlowerBudProjectile(speed);
        break;
      }
      case 'frost': {
        if (wave % 2 === 1) {
          this.spawnIcicleProjectile(speed);
        } else {
          this.spawnStandardBossShape({ speed });
        }
        break;
      }
      case 'volcanic': {
        if (wave % 2 === 1) {
          this.spawnFireballProjectile(speed);
        } else {
          this.spawnStandardBossShape({ speed });
        }
        break;
      }
      case 'azure': {
        this.spawnStandardBossShape({ speed });
        break;
      }
      case 'mycelium': {
        this.spawnStandardBossShape({
          speed,
          sporeHidden: true,
        });
        break;
      }
      case 'sunstone': {
        this.spawnStandardBossShape({ speed });
        break;
      }
      case 'cloudhaven': {
        this.spawnStandardBossShape({
          speed,
          electric: wave % 2 === 1,
        });
        break;
      }
      case 'prism': {
        this.spawnStandardBossShape({ speed });
        break;
      }
      case 'olympus': {
        this.spawnStandardBossShape({ speed });
        break;
      }
      case 'crimson': {
        this.spawnStandardBossShape({
          speed,
          dashSurge: wave % 3 === 1,
        });
        break;
      }
      case 'tidal': {
        this.spawnStandardBossShape({ speed });
        break;
      }
      case 'clockwork': {
        this.spawnStandardBossShape({
          speed,
          oscillate: wave % 2 === 1,
        });
        break;
      }
      case 'shipwreck': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'ghostMist' : 'standard',
        });
        break;
      }
      case 'checkmate': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'knightHop' : 'standard',
        });
        break;
      }
      case 'wonderpark': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'coasterLoop' : 'standard',
        });
        break;
      }
      case 'fossil': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'amberCrack' : 'standard',
        });
        break;
      }
      case 'reelworld': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'filmStutter' : 'standard',
        });
        break;
      }
      case 'melody': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'melodyBounce' : 'standard',
        });
        break;
      }
      case 'crown': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'royalFlip' : 'standard',
        });
        break;
      }
      case 'builders': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'craneDrop' : 'standard',
        });
        break;
      }
      case 'starwatch': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'orbitalCurve' : 'standard',
        });
        break;
      }
      case 'paperfold': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'paperGlide' : 'standard',
        });
        break;
      }
      case 'skyport': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'jetAfterburner' : 'standard',
        });
        break;
      }
      case 'circus': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'juggleArc' : 'standard',
        });
        break;
      }
      case 'mall': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'escalatorSurge' : 'standard',
        });
        break;
      }
      case 'armada': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'flakAdvance' : 'standard',
        });
        break;
      }
      case 'museum': {
        this.spawnStandardBossShape({
          speed,
          barrageStyle: wave % 2 === 1 ? 'museumSpotlight' : 'standard',
        });
        break;
      }
      default: {
        this.spawnStandardBossShape({ speed });
        break;
      }
    }
  }

  private spawnStandardBossShape(opts: {
    speed: number;
    sporeHidden?: boolean;
    electric?: boolean;
    dashSurge?: boolean;
    oscillate?: boolean;
    initialDist?: number;
    forcedType?: ShapeType;
    barrageStyle?: BossBarrageStyle;
    twilightMorph?: boolean;
  }): void {
    this.ensureBossSpecialTemplates();
    const type = opts.forcedType ?? this.pickNextShapeType();
    const template = this.getOrCreateShapeTemplate(type);
    const lane = LANE_DIR.boss;
    const startDist = opts.initialDist ?? BOSS_SPAWN_DIST;
    const style: BossBarrageStyle = opts.barrageStyle ?? 'standard';

    const wrapper = new THREE.Group();
    const shapeChild = template.clone();
    wrapper.add(shapeChild);

    let sporeMaskMesh: THREE.Mesh | undefined;
    if (opts.sporeHidden && this.sporeMaskGeo && this.sporeMaskMat) {
      sporeMaskMesh = new THREE.Mesh(this.sporeMaskGeo, this.sporeMaskMat);
      wrapper.add(sporeMaskMesh);
      shapeChild.visible = false;
      this.setBossAlert('Spore Veil! Wait for Cloud Reveal', 'spore', 2.0);
    }

    let electricAuraMesh: THREE.Mesh | undefined;
    if (opts.electric && this.electricAuraGeo && this.electricAuraMat) {
      electricAuraMesh = new THREE.Mesh(this.electricAuraGeo, this.electricAuraMat);
      wrapper.add(electricAuraMesh);
      this.bossLightningFlashTimer = 0.24;
      this.lightningBoltMesh.visible = true;
      this.audio.playLightning();
      this.setBossAlert('Lightning Strike! Electric Block = 2 Hearts', 'electric', 2.0);
    }

    let twilightAuraMesh: THREE.Mesh | undefined;
    let twilightMorphTarget: ShapeType | undefined;
    if (opts.twilightMorph && this.twilightAuraGeo && this.twilightAuraMat) {
      const altShapes = this.activeShapes.filter((s) => s !== type);
      twilightMorphTarget = altShapes[Math.floor(Math.random() * altShapes.length)];
      twilightAuraMesh = new THREE.Mesh(this.twilightAuraGeo, this.twilightAuraMat);
      wrapper.add(twilightAuraMesh);
    }

    let amberMaskMesh: THREE.Mesh | undefined;
    if (style === 'amberCrack' && this.amberMaskGeo && this.amberMaskMat) {
      amberMaskMesh = new THREE.Mesh(this.amberMaskGeo, this.amberMaskMat);
      wrapper.add(amberMaskMesh);
      shapeChild.visible = false;
    }

    let ghostMistMesh: THREE.Mesh | undefined;
    if (style === 'ghostMist' && this.ghostMistGeo && this.ghostMistMat) {
      ghostMistMesh = new THREE.Mesh(this.ghostMistGeo, this.ghostMistMat);
      wrapper.add(ghostMistMesh);
      shapeChild.scale.setScalar(0.35);
    }

    const startY =
      style === 'craneDrop'
        ? 4.4
        : style === 'paperGlide'
          ? 4.1
          : HOLE_CENTER_Y;
    wrapper.position.set(0, startY, lane.nz * startDist);
    wrapper.rotation.y = lane.rotY;
    wrapper.scale.setScalar(0.08);
    this.scene.add(wrapper);

    this.projectiles.push({
      id: this.nextId++,
      type,
      side: 'boss',
      group: wrapper,
      dist: startDist,
      speed: opts.speed,
      baseSpeed: opts.speed,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'normal',
      barrageStyle: style,
      isElectric: Boolean(opts.electric),
      isSporeHidden: Boolean(opts.sporeHidden) || style === 'amberCrack',
      sporeRevealDist: style === 'amberCrack' ? 5.3 : 4.85,
      shapeChild,
      sporeMaskMesh,
      electricAuraMesh,
      twilightAuraMesh,
      twilightMorphTarget,
      twilightMorphDone: false,
      amberMaskMesh,
      amberCracked: false,
      ghostMistMesh,
      ghostMistCleared: false,
      dashSurge: Boolean(opts.dashSurge),
      dashTriggered: false,
      styleTriggered: false,
      stylePhase: (this.nextId % 2 === 0 ? 1 : -1) * (0.85 + Math.random() * 0.45),
      oscillatePhase: opts.oscillate ? Math.random() * Math.PI * 2 : undefined,
    });

    const spec = SHAPE_SPECS[type];
    this.titanRig.coreMat.emissive.setHex(
      opts.sporeHidden || opts.twilightMorph
        ? 0xa855f7
        : opts.electric
          ? 0xfacc15
          : style === 'amberCrack'
            ? 0xf59e0b
            : spec.color,
    );
    this.spawnBurst(0, 1.48, BOSS_Z + 1.2, spec.rimColor, 7, 0.7);
  }

  private spawnCustomParryProjectile(
    kind: BossSpecialKind,
    speed: number,
    burstHex: number,
  ): void {
    this.ensureBossSpecialTemplates();
    const tpl = this.customParryTemplates.get(kind);
    if (!tpl) return;
    const lane = LANE_DIR.boss;
    const group = tpl.clone();
    group.position.set(0, HOLE_CENTER_Y + 0.14, lane.nz * BOSS_SPAWN_DIST);
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.1);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type: 'circle',
      side: 'boss',
      group,
      dist: BOSS_SPAWN_DIST,
      speed: speed * 1.42,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: kind,
    });
    this.titanRig.coreMat.emissive.setHex(burstHex);
    this.audio.playSlam();
    this.spawnBurst(0, 1.6, BOSS_Z + 1.2, burstHex, 12, 0.95);
  }

  private releaseCustomHazard(
    kind: GroundHazardKind,
    speed: number,
    burstHex: number,
  ): void {
    this.ensureBossSpecialTemplates();
    const tpl = this.customHazardTemplates.get(kind);
    if (!tpl) return;
    const mesh = tpl.clone();
    mesh.position.set(0, 0.08, -BOSS_SPAWN_DIST);
    this.scene.add(mesh);
    this.groundHazards.push({
      kind,
      dist: BOSS_SPAWN_DIST,
      speed,
      mesh,
      resolved: false,
    });
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.42);
    this.audio.playSlam();
    this.spawnBurst(0, 0.4, BOSS_Z + 1.4, burstHex, 16, 1.35);
  }

  private triggerBossGroundSlam(
    hazardKind: 'shockwave' | 'root_wave' = 'shockwave',
    showAlert = true,
  ): void {
    this.bossSlamHazardKind = hazardKind;
    this.bossSlamAnimTimer = this.bossSlamTotal;
    this.bossSlamReleased = false;
    if (showAlert) {
      this.setBossAlert(
        hazardKind === 'root_wave'
          ? 'Root Quake! Press [SPACE] to Jump Vines!'
          : 'Ground Slam! Press [SPACE] to Jump Shockwave',
        'jump',
        2.3,
      );
    }
    this.pushHud(true);
  }

  private releaseShockwaveHazard(): void {
    this.ensureBossSpecialTemplates();
    if (this.bossSlamHazardKind === 'root_wave') {
      this.releaseRootWaveHazard();
      return;
    }
    if (!this.shockwaveTemplate) return;
    const mesh = this.shockwaveTemplate.clone();
    mesh.position.set(0, 0.08, -BOSS_SPAWN_DIST);
    this.scene.add(mesh);
    this.groundHazards.push({
      kind: 'shockwave',
      dist: BOSS_SPAWN_DIST,
      speed: 11.8,
      mesh,
      resolved: false,
    });
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.56);
    this.audio.playSlam();
    this.spawnBurst(0, 0.35, BOSS_Z + 1.4, 0xf59e0b, 18, 1.45);
  }

  private releaseRootWaveHazard(): void {
    this.ensureBossSpecialTemplates();
    if (!this.rootWaveTemplate) return;
    const mesh = this.rootWaveTemplate.clone();
    mesh.position.set(0, 0.08, -BOSS_SPAWN_DIST);
    this.scene.add(mesh);
    this.groundHazards.push({
      kind: 'root_wave',
      dist: BOSS_SPAWN_DIST,
      speed: 9.6,
      mesh,
      resolved: false,
    });
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.44);
    this.audio.playSlam();
    this.spawnBurst(0, 0.35, BOSS_Z + 1.4, 0x22c55e, 18, 1.4);
  }

  private releaseCrimsonSlashHazard(): void {
    this.ensureBossSpecialTemplates();
    if (!this.crimsonSlashTemplate) return;
    const mesh = this.crimsonSlashTemplate.clone();
    mesh.position.set(0, 0.12, -BOSS_SPAWN_DIST);
    this.scene.add(mesh);
    this.groundHazards.push({
      kind: 'crimson_slash',
      dist: BOSS_SPAWN_DIST,
      speed: 10.2,
      mesh,
      resolved: false,
    });
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.36);
    this.audio.playTailWhip();
    this.spawnBurst(0, 0.48, BOSS_Z + 1.5, 0xf43f5e, 16, 1.35);
  }

  private releaseTidalWaveHazard(): void {
    this.ensureBossSpecialTemplates();
    if (!this.tidalWaveTemplate) return;
    const mesh = this.tidalWaveTemplate.clone();
    mesh.position.set(0, 0.08, -BOSS_SPAWN_DIST);
    this.scene.add(mesh);
    this.groundHazards.push({
      kind: 'tidal_wave',
      dist: BOSS_SPAWN_DIST,
      speed: 9.6,
      mesh,
      resolved: false,
    });
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.42);
    this.audio.playSlam();
    this.spawnBurst(0, 0.4, BOSS_Z + 1.5, 0x22d3ee, 18, 1.4);
  }

  private triggerBossTailWhip(showAlert = true): void {
    this.bossTailAnimTimer = this.bossTailTotal;
    this.bossTailReleased = false;
    if (showAlert) {
      this.setBossAlert('Serpent Tail Whip! Press [SPACE] to Jump', 'jump', 2.3);
    }
    this.pushHud(true);
  }

  private releaseTailWhipHazard(): void {
    this.ensureBossSpecialTemplates();
    if (!this.tailWhipTemplate) return;
    const mesh = this.tailWhipTemplate.clone();
    mesh.position.set(0, 0.14, -BOSS_SPAWN_DIST);
    this.scene.add(mesh);
    this.groundHazards.push({
      kind: 'tail_whip',
      dist: BOSS_SPAWN_DIST,
      speed: 8.1,
      mesh,
      resolved: false,
    });
    this.shakeIntensity = Math.max(this.shakeIntensity, 0.38);
    this.audio.playTailWhip();
    this.spawnBurst(0, 0.45, BOSS_Z + 1.5, 0xfbbf24, 15, 1.35);
  }

  private spawnIcicleProjectile(speed: number, showAlert = true): void {
    this.ensureBossSpecialTemplates();
    if (!this.icicleTemplate) return;
    const lane = LANE_DIR.boss;
    const group = this.icicleTemplate.clone();
    group.position.set(0, HOLE_CENTER_Y + 0.15, lane.nz * BOSS_SPAWN_DIST);
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.1);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type: 'triangle',
      side: 'boss',
      group,
      dist: BOSS_SPAWN_DIST,
      speed: speed * 1.12,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'icicle',
    });
    this.titanRig.coreMat.emissive.setHex(0x0ea5e9);
    if (showAlert) {
      this.setBossAlert('Unavoidable Icicle! Mash [SPACE] When Frozen', 'frost', 2.3);
    }
    this.spawnBurst(0, 1.55, BOSS_Z + 1.2, 0x0ea5e9, 9, 0.8);
  }

  private spawnFlowerBudProjectile(speed: number, showAlert = true): void {
    this.ensureBossSpecialTemplates();
    const type = this.pickNextShapeType();
    const template = this.getOrCreateShapeTemplate(type);
    const lane = LANE_DIR.boss;

    const wrapper = new THREE.Group();
    const shapeChild = template.clone();
    shapeChild.visible = false;
    shapeChild.scale.setScalar(0.15);
    wrapper.add(shapeChild);

    const budGroup = new THREE.Group();
    const budPetals: THREE.Object3D[] = [];
    if (
      this.sakuraPetalGeo &&
      this.sakuraPetalMat &&
      this.sakuraSepalGeo &&
      this.sakuraSepalMat
    ) {
      const sepal = new THREE.Mesh(this.sakuraSepalGeo, this.sakuraSepalMat);
      sepal.rotation.z = Math.PI / 2;
      sepal.position.set(0.46, 0, 0);
      budGroup.add(sepal);

      const petalCount = 6;
      for (let k = 0; k < petalCount; k++) {
        const anchor = new THREE.Group();
        anchor.rotation.x = (k / petalCount) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.position.set(0.32, 0.36, 0);
        pivot.rotation.z = 0.36; // closed inward toward -X front tip
        const petal = new THREE.Mesh(this.sakuraPetalGeo, this.sakuraPetalMat);
        petal.rotation.z = Math.PI / 2;
        petal.position.set(-0.5, 0, 0);
        petal.scale.set(0.85, 1, 0.55);
        pivot.add(petal);
        anchor.add(pivot);
        budGroup.add(anchor);
        budPetals.push(pivot);
      }
    }
    wrapper.add(budGroup);

    wrapper.position.set(0, HOLE_CENTER_Y, lane.nz * BOSS_SPAWN_DIST);
    wrapper.rotation.y = lane.rotY;
    wrapper.scale.setScalar(0.08);
    this.scene.add(wrapper);

    this.projectiles.push({
      id: this.nextId++,
      type,
      side: 'boss',
      group: wrapper,
      dist: BOSS_SPAWN_DIST,
      speed,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'flower_bud',
      isSporeHidden: true,
      shapeChild,
      budGroup,
      budPetals,
      budBloomed: false,
    });

    this.titanRig.coreMat.emissive.setHex(0xf472b6);
    if (showAlert) {
      this.setBossAlert('Sakura Bud! Rotate When It Blooms', 'sakura', 2.2);
    }
    this.spawnBurst(0, 1.52, BOSS_Z + 1.2, 0xf9a8d4, 9, 0.75);
  }

  private spawnFireballProjectile(speed: number, showAlert = true): void {
    this.ensureBossSpecialTemplates();
    if (!this.fireballTemplate) return;
    const lane = LANE_DIR.boss;
    const group = this.fireballTemplate.clone();
    group.position.set(0, 3.65, lane.nz * BOSS_SPAWN_DIST);
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.1);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type: 'circle',
      side: 'boss',
      group,
      dist: BOSS_SPAWN_DIST,
      speed: speed * 1.04,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'fireball',
    });
    this.bossMouthGlowTimer = 0.55;
    this.titanRig.coreMat.emissive.setHex(0xf97316);
    this.audio.playFireball();
    if (showAlert) {
      this.setBossAlert('Mouth Fireball! Align CIRCLE (2 Hearts on Miss)', 'fire', 2.3);
    }
    this.spawnBurst(0, 3.65, BOSS_Z + 1.1, 0xfb923c, 12, 1.0);
  }

  private spawnSharkProjectile(speed: number, showAlert = true): void {
    this.ensureBossSpecialTemplates();
    if (!this.sharkTemplate) return;
    const lane = LANE_DIR.boss;

    // Sample the Leviathan's actual world-space open jaw position for launch
    this.titanRig.headGroup.updateWorldMatrix(true, false);
    _projVec.set(0, -0.14, 1.02).applyMatrix4(this.titanRig.headGroup.matrixWorld);
    const jitterX = (Math.random() - 0.5) * 0.36;
    const startX = _projVec.x + jitterX;
    const startY = Math.max(2.6, _projVec.y);
    const startDist = Math.max(BOSS_SPAWN_DIST, -_projVec.z);
    const span = Math.max(0.1, startDist - STONE_ENTRY_DIST);
    const arcPeak = 2.4 + ((this.nextId % 3) * 0.26);
    const initPitch = Math.atan2(HOLE_CENTER_Y - startY + 4 * arcPeak, span);

    const group = this.sharkTemplate.clone();
    group.position.set(startX, startY, lane.nz * startDist);
    group.rotation.y = lane.rotY;
    group.rotation.z = -initPitch;
    group.scale.setScalar(0.1);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type: 'circle',
      side: 'boss',
      group,
      dist: startDist,
      speed: speed * 2.15,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'shark',
      sharkTailPivot: group.getObjectByName('sharkTailPivot') ?? undefined,
      sharkStartX: startX,
      sharkStartY: startY,
      sharkStartDist: startDist,
      sharkArcPeak: arcPeak,
      sharkWakeAcc: 0,
    });
    this.bossMouthGlowTimer = 0.5;
    this.titanRig.headGroup.rotation.x = -0.32;
    this.titanRig.coreMat.emissive.setHex(0x2dd4bf);
    this.audio.playShark();
    if (showAlert) {
      this.setBossAlert('Shark Attack! Click [E] at [!] to Deflect', 'azure', 2.4);
    }
    this.spawnBurst(startX, startY, lane.nz * startDist, 0x5eead4, 14, 1.15);
    this.spawnBurst(startX, startY + 0.15, lane.nz * startDist, 0xe0f2fe, 8, 0.9);
  }

  private spawnSpearProjectile(speed: number): void {
    this.ensureBossSpecialTemplates();
    if (!this.spearTemplate) return;
    const lane = LANE_DIR.boss;
    const group = this.spearTemplate.clone();
    group.position.set(0, HOLE_CENTER_Y + 0.15, lane.nz * BOSS_SPAWN_DIST);
    group.rotation.y = lane.rotY;
    group.scale.setScalar(0.1);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type: 'circle',
      side: 'boss',
      group,
      dist: BOSS_SPAWN_DIST,
      speed: speed * 1.45,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'spear',
    });
    this.titanRig.coreMat.emissive.setHex(0xfacc15);
    this.audio.playLightning();
    this.spawnBurst(0, 1.65, BOSS_Z + 1.2, 0xfacc15, 11, 0.95);
  }

  private spawnGearProjectile(speed: number): void {
    this.ensureBossSpecialTemplates();
    if (!this.gearTemplate) return;
    const lane = LANE_DIR.boss;
    const group = this.gearTemplate.clone();
    group.position.set(0, HOLE_CENTER_Y + 0.08, lane.nz * BOSS_SPAWN_DIST);
    group.rotation.y = lane.rotY;
    group.rotation.x = 0.25;
    group.scale.setScalar(0.1);
    this.scene.add(group);

    this.projectiles.push({
      id: this.nextId++,
      type: 'circle',
      side: 'boss',
      group,
      dist: BOSS_SPAWN_DIST,
      speed: speed * 1.45,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'gear',
    });
    this.titanRig.coreMat.emissive.setHex(0xf59e0b);
    this.audio.playSlam();
    this.spawnBurst(0, 1.55, BOSS_Z + 1.2, 0xf59e0b, 11, 0.95);
  }

  private spawnHydraOrbProjectile(speed: number, showAlert = true): void {
    const lane = LANE_DIR.boss;
    const type = this.pickNextShapeType();
    const wrapper = new THREE.Group();
    if (this.sporeMaskGeo && this.electricAuraMat) {
      const crystalMat = this.titanRig.coreMat;
      const orbMesh = new THREE.Mesh(this.sporeMaskGeo, crystalMat);
      wrapper.add(orbMesh);
    } else {
      wrapper.add(this.getOrCreateShapeTemplate(type).clone());
    }
    wrapper.position.set(0, HOLE_CENTER_Y, lane.nz * BOSS_SPAWN_DIST);
    wrapper.rotation.y = lane.rotY;
    wrapper.scale.setScalar(0.1);
    this.scene.add(wrapper);

    this.projectiles.push({
      id: this.nextId++,
      type,
      side: 'boss',
      group: wrapper,
      dist: BOSS_SPAWN_DIST,
      speed: speed * 0.98,
      spawnAge: 0,
      state: 'telegraph',
      specialKind: 'hydra_orb',
    });
    this.titanRig.coreMat.emissive.setHex(0xe879f9);
    if (showAlert) {
      this.setBossAlert('Hydra Crystal! Splits into 3 Sequential Shapes', 'hydra', 2.4);
    }
    this.spawnBurst(0, 1.55, BOSS_Z + 1.2, 0xe879f9, 10, 0.9);
  }

  private splitHydraOrb(origin: ActiveProjectile): void {
    const lane = LANE_DIR.boss;
    this.audio.playHydraSplit();
    this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * origin.dist, 0xe879f9, 20, 1.35);

    const shuffled = [...CLASSIC_SHAPE_ORDER].sort(() => Math.random() - 0.5);
    const chosen: ShapeType[] = shuffled.slice(0, 3);
    const offsets = [0, 2.8, 5.6];

    chosen.forEach((sType, idx) => {
      const template = this.getOrCreateShapeTemplate(sType);
      const group = template.clone();
      const d = origin.dist + offsets[idx];
      group.position.set(0, HOLE_CENTER_Y, lane.nz * d);
      group.rotation.y = lane.rotY;
      group.scale.setScalar(0.78);
      this.scene.add(group);

      this.projectiles.push({
        id: this.nextId++,
        type: sType,
        side: 'boss',
        group,
        dist: d,
        speed: Math.max(2.9, origin.speed * 0.9),
        spawnAge: 0.3,
        state: 'approaching',
        specialKind: 'hydra_mini',
      });
    });

    this.pushHud(true);
  }

  private computeNextSpawnInterval(): number {
    const diff = computeDifficultyState(
      this.score,
      this.streak,
      this.getActiveDifficultyOffset(),
      this.getActiveIslandIndex(),
    );
    const beatSec = this.audio.getSongBeatSec();
    if (beatSec > 0 && this.slowTimeSec <= 0) {
      const beats = Math.max(1, Math.round(diff.spawnInterval / beatSec));
      return beats * beatSec;
    }
    const jitter = (Math.random() - 0.5) * 0.14;
    return Math.max(0.86, diff.spawnInterval + jitter);
  }

  private pushHud(force = false): void {
    const leftShape = this.getLeftActiveShape();
    const rightShape = this.getRightActiveShape();
    const bossFacingShape = this.getBossFacingShape();
    const nextProj = this.getNextIncomingProjectile();
    const nextShape =
      nextProj && !nextProj.isSporeHidden ? nextProj.type : null;
    const multiplier = getComboMultiplier(this.streak);
    const diff = computeDifficultyState(
      this.score,
      this.streak,
      this.getActiveDifficultyOffset(),
      this.getActiveIslandIndex(),
    );
    const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
    const islandSpec = getIslandSpec(this.activeIsland);
    const isBossLevel =
      !this.isMinigame && this.mode === 'progressive' && levelSpec.isBoss;
    const stageGoal =
      !this.isMinigame &&
      this.mode === 'progressive' &&
      !isBossLevel
        ? levelSpec.targetScore
        : null;
    const minigameProgress = this.isMinigame
      ? Math.max(
          0,
          Math.min(1, this.minigameSongTime / this.minigameTotalDuration),
        )
      : 0;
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
        : this.phase === 'boss_defeat_cutscene'
          ? Math.max(
              0,
              Math.min(1, this.bossDefeatTimer / this.bossDefeatDuration),
            )
          : 0;

    const maxHearts = this.getActiveMaxHearts();
    const isTutorialUnlimitedHearts = this.isTutorialUnlimitedHearts();
    const activePowerups: ActivePowerupTimers = {
      shieldSec: Math.ceil(this.shieldSec * 10) / 10,
      doubleCoinsSec: Math.ceil(this.doubleCoinsSec * 10) / 10,
      slowTimeSec: Math.ceil(this.slowTimeSec * 10) / 10,
    };
    const achievements = this.buildAchievementViews();
    const canJump = this.canStoneJumpInCurrentFight();
    const canHoldShield = this.canHoldRepelShieldInCurrentFight();
    const sharkParryAlert =
      this.phase === 'playing' &&
      canHoldShield &&
      !this.stoneFrozen &&
      this.isSharkInParryRange();
    const isRepelPulseActive = this.repelPulseTimer > 0;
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
      this.activeShapes.join(','),
      nextShape ?? 'none',
      this.turnCount,
      this.activeIsland,
      this.activeLevel,
      this.unlockedIslands.join(','),
      this.completedIslands.join(','),
      this.defeatedBosses.join(','),
      JSON.stringify(this.highestLevelByIsland),
      JSON.stringify(this.completedMinigamesByIsland),
      this.isMinigame ? 1 : 0,
      this.minigameNode ?? 'none',
      Math.round(minigameProgress * 40),
      this.newlyUnlockedIsland ?? 'none',
      this.equippedSkin,
      this.unlockedSkins.join(','),
      this.equippedAccessory,
      this.unlockedAccessories.join(','),
      JSON.stringify(this.powerupCounts),
      this.equippedPowerups.join(','),
      Math.ceil(this.shieldSec),
      Math.ceil(this.doubleCoinsSec),
      Math.ceil(this.slowTimeSec),
      this.dailyMissionsDate,
      this.dailyMissions.map((m) => `${m.id}:${m.progress}:${m.claimed ? 1 : 0}`).join(','),
      achievements.map((a) => `${a.id}:${a.progress}:${a.claimed ? 1 : 0}`).join(','),
      isBossLevel ? 1 : 0,
      this.bossHp,
      this.bossState,
      this.bossEnraged ? 1 : 0,
      this.bossStunShape ?? 'none',
      Math.round(bossStunProgress * 20),
      Math.round(bossBarrageProgress * 20),
      Math.round(cutsceneProgress * 20),
      canJump ? 1 : 0,
      canHoldShield ? 1 : 0,
      this.stoneFrozen ? 1 : 0,
      Math.round(this.thawProgress * 20),
      this.bossControlsReversed ? 1 : 0,
      isRepelPulseActive ? 1 : 0,
      sharkParryAlert ? 1 : 0,
      this.underwaterVisualActive ? 1 : 0,
      this.bossAlertText ?? 'none',
      this.bossAlertTone,
      this.damagePulseSeq,
      JSON.stringify(this.settings),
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
      activeShapes: [...this.activeShapes],
      nextShape,
      turnCount: this.turnCount,
      activeIsland: this.activeIsland,
      activeLevel: this.activeLevel,
      globalLevel: levelSpec.globalLevel,
      unlockedIslands: this.unlockedIslands,
      completedIslands: this.completedIslands,
      defeatedBosses: [...this.defeatedBosses],
      highestLevelByIsland: { ...this.highestLevelByIsland },
      completedLevelsByIsland: { ...this.completedLevelsByIsland },
      completedMinigamesByIsland: { ...this.completedMinigamesByIsland },
      newlyUnlockedIsland: this.newlyUnlockedIsland,
      stageGoal,
      equippedSkin: this.equippedSkin,
      unlockedSkins: this.unlockedSkins,
      equippedAccessory: this.equippedAccessory,
      unlockedAccessories: [...this.unlockedAccessories],
      powerupCounts: { ...this.powerupCounts },
      equippedPowerups: [...this.equippedPowerups],
      activePowerups,
      dailyMissions: this.dailyMissions.map((m) => ({ ...m })),
      dailyMissionsDate: this.dailyMissionsDate,
      achievements,
      isMinigame: this.isMinigame,
      minigameNode: this.minigameNode,
      minigameProgress,
      isBossLevel,
      bossName: isBossLevel ? islandSpec.boss.name : null,
      bossHp: this.bossHp,
      bossMaxHp: this.bossMaxHp,
      bossState: this.bossState,
      bossEnraged: this.bossEnraged,
      bossStunShape: this.bossStunShape,
      bossStunProgress,
      bossBarrageProgress,
      cutsceneProgress,
      canJump,
      canHoldShield,
      isFrozen: this.stoneFrozen,
      thawProgress: this.thawProgress,
      isControlsReversed: this.bossControlsReversed,
      isHoldingShield: isRepelPulseActive,
      sharkParryAlert,
      isUnderwaterBoss: this.underwaterVisualActive,
      bossAlertText: this.bossAlertText,
      bossAlertTone: this.bossAlertTone,
      settings: { ...this.settings },
      damagePulseSeq: this.damagePulseSeq,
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
    if (this.stoneJumpY > 0 || this.stoneJumpVel !== 0) {
      this.stoneJumpVel -= 30.0 * dt;
      this.stoneJumpY += this.stoneJumpVel * dt;
      if (this.stoneJumpY <= 0) {
        this.stoneJumpY = 0;
        this.stoneJumpVel = 0;
      }
    }

    this.islandRoot.position.y = floatY;
    this.stoneRoot.position.y = floatY + this.stoneJumpY;
    this.borderBoxGroup.position.y = 1.46 + floatY + this.stoneJumpY;
    if (this.activeAccessoryRig && !this.shattered) {
      this.activeAccessoryRig.animate(elapsed);
    }
    this.leftRiftMesh.rotation.z += dt * 0.8;
    this.rightRiftMesh.rotation.z -= dt * 0.8;
    this.leftInnerRiftMesh.rotation.z -= dt * 1.45;
    this.rightInnerRiftMesh.rotation.z += dt * 1.45;
    this.baseRuneRingMesh.rotation.z += dt * 0.28;
    this.baseRuneRingMesh.position.y = 0.04 + floatY;

    for (let i = 0; i < this.ambientMotes.length; i++) {
      const m = this.ambientMotes[i];
      _dummy.position.set(
        m.x + Math.sin(elapsed * m.speed + m.phase) * m.radius,
        m.y + Math.sin(elapsed * m.speed * 1.4 + m.phase) * 0.25,
        m.z + Math.cos(elapsed * m.speed + m.phase) * m.radius,
      );
      _dummy.rotation.set(
        elapsed * 0.7 + m.phase,
        elapsed * 1.1 + m.phase,
        0,
      );
      _dummy.scale.setScalar(
        m.scale * (0.85 + Math.sin(elapsed * 2.2 + m.phase) * 0.2),
      );
      _dummy.updateMatrix();
      this.ambientMotesMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.ambientMotesMesh.instanceMatrix.needsUpdate = true;

    // Smooth blend between Main Menu (orbiting shapes + hero camera) and Gameplay (lanes + tactical camera)
    const isMenu = this.phase === 'title';
    const inBossArena = this.isBossArenaActive();
    this.standardIslandGroup.visible = !inBossArena;
    this.bossIslandGroup.visible = inBossArena;

    if (inBossArena) {
      const bossHpRatio =
        this.bossMaxHp > 0 ? this.bossHp / this.bossMaxHp : 1;
      const pulseSpeed = 2.8 + (1 - bossHpRatio) * 4.5;
      const baseIntensity =
        1.1 + (1 - bossHpRatio) * 1.6 + Math.sin(elapsed * pulseSpeed) * 0.35;
      for (let i = 0; i < this.bossRuneCrystals.length; i++) {
        const crystal = this.bossRuneCrystals[i];
        crystal.rotation.y += dt * (1.2 + i * 0.15);
        crystal.position.y = 2.65 + Math.sin(elapsed * 2.4 + i * 1.4) * 0.12;
      }
      for (let i = 0; i < this.bossRunePillarMats.length; i++) {
        this.bossRunePillarMats[i].emissiveIntensity = baseIntensity;
      }
    }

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
      inBossArena &&
      this.phase !== 'gameover' &&
      this.phase !== 'boss_cutscene' &&
      this.phase !== 'boss_defeat_cutscene';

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

    // Keep cutscene shockwave rings animating smoothly across phase handoffs
    this.updateCutsceneVfx(dt);

    // Pre-Boss Multi-Act Cinematic Intro Cutscene
    if (this.phase === 'boss_cutscene') {
      this.cutsceneTimer += dt;
      const t = Math.min(1, this.cutsceneTimer / this.cutsceneDuration);
      const islandSpec = getIslandSpec(this.activeIsland);

      // Act 1 (0..0.24): Ground crater eruption & vertical sky beam
      if (t < 0.24 && !this.introEruptPlayed) {
        this.introEruptPlayed = true;
        this.triggerCutsceneShockwave(0, 0.22, BOSS_Z, islandSpec.boss.coreHex, 1.0);
      }

      // Vertical glowing pillar around the crater while Titan ascends
      if (t < 0.78) {
        const beamAlpha =
          t < 0.14
            ? (t / 0.14) * 0.45
            : t < 0.52
              ? 0.48
              : Math.max(0, (0.78 - t) / 0.26) * 0.48;
        this.cutsceneBeamMesh.visible = beamAlpha > 0.01;
        this.cutsceneBeamMesh.position.set(0, 10.5, BOSS_Z);
        this.cutsceneBeamMesh.rotation.y += dt * 3.5;
        const beamWidth = 0.7 + Math.sin(elapsed * 14) * 0.12;
        this.cutsceneBeamMesh.scale.set(beamWidth, 1, beamWidth);
        this.cutsceneBeamMat.color.setHex(islandSpec.boss.coreHex);
        this.cutsceneBeamMat.opacity = beamAlpha;
      } else {
        this.cutsceneBeamMesh.visible = false;
      }

      // Titan vertical launch -> dramatic apex -> thunderous arena stomp at t = 0.50
      let bossY = floatY;
      if (t < 0.24) {
        const sub = t / 0.24;
        bossY = -8.8 + sub * 1.4;
      } else if (t < 0.42) {
        const sub = (t - 0.24) / 0.18;
        const launch = 1 - Math.pow(1 - sub, 2.4);
        bossY = -7.4 + launch * 8.6; // rockets up to +1.2 apex
      } else if (t < 0.51) {
        const sub = (t - 0.42) / 0.09;
        bossY = THREE.MathUtils.lerp(1.2, floatY, sub * sub);
      } else {
        bossY = floatY + Math.sin(elapsed * 3.2) * 0.06;
      }

      this.titanRig.root.visible = true;
      this.titanRig.root.position.set(0, bossY, BOSS_Z);
      this.titanRig.chestCore.rotation.y += dt * (4.0 + t * 5.0);
      animateTitanBossSpecialParts(this.titanRig, dt, elapsed);

      // Act 2 Stomp Impact at t = 0.50
      if (t >= 0.5 && !this.introStompPlayed) {
        this.introStompPlayed = true;
        this.shakeIntensity = 0.56;
        this.audio.playSlam();
        this.triggerCutsceneShockwave(0, 0.25, BOSS_Z, islandSpec.boss.coreHex, 1.05);
        this.spawnBurst(0, 0.4, BOSS_Z + 1.0, islandSpec.boss.coreHex, 28, 1.8);
        this.spawnBurst(0, 0.6, BOSS_Z + 1.0, 0xfef08a, 20, 1.5);
      }

      // Core & Eyes ignite right as Titan rises into view
      const eyeGlow =
        t < 0.28 ? 0.08 : t < 0.5 ? ((t - 0.28) / 0.22) * 3.8 : t < 0.8 ? 4.4 : 2.0;
      this.titanRig.eyeMat.emissive.setHex(islandSpec.boss.eyeHex);
      this.titanRig.eyeMat.emissiveIntensity = eyeGlow;
      this.titanRig.coreMat.emissive.setHex(islandSpec.boss.coreHex);
      this.titanRig.coreMat.emissiveIntensity = eyeGlow * 0.9;

      // Act 3 Roar & Biome Signature Flare (0.56 .. 0.80)
      if (t >= 0.56 && !this.introRoarPlayed) {
        this.introRoarPlayed = true;
        this.audio.playBossRoar();
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.44);
        this.triggerCutsceneShockwave(0, 2.2, BOSS_Z + 0.6, islandSpec.boss.eyeHex, 0.9);
        this.spawnBurst(0, 3.2, BOSS_Z + 1.2, islandSpec.boss.eyeHex, 26, 1.7);
        if (this.activeIsland === 'cloudhaven') {
          this.audio.playLightning();
          this.bossLightningFlashTimer = 0.4;
        } else if (this.activeIsland === 'twilight') {
          this.spawnBurst(0, 2.8, BOSS_Z + 1.1, 0xa855f7, 28, 1.8);
          this.spawnBurst(0, 2.6, BOSS_Z + 1.1, 0x84cc16, 20, 1.6);
        } else if (this.activeIsland === 'volcanic') {
          this.audio.playFireball();
          this.bossMouthGlowTimer = 0.8;
        } else if (this.activeIsland === 'frost') {
          this.spawnBurst(0, 2.6, BOSS_Z + 1.2, 0x7dd3fc, 28, 1.8);
        } else if (this.activeIsland === 'sakura') {
          this.spawnBurst(0, 2.8, BOSS_Z + 1.0, 0xf9a8d4, 30, 1.7);
        } else if (this.activeIsland === 'azure') {
          this.spawnBurst(0, 2.4, BOSS_Z + 1.0, 0x2dd4bf, 28, 1.6);
        }
      }

      // Titan Hero Pose Choreography (raise arms -> roar -> settle battle stance)
      if (t < 0.5) {
        const lift = Math.min(1, t / 0.42);
        this.titanRig.headGroup.rotation.x = THREE.MathUtils.lerp(0.28, -0.18, lift);
        this.titanRig.leftArm.position.y = 2.38 + lift * 1.15;
        this.titanRig.rightArm.position.y = 2.38 + lift * 1.15;
        this.titanRig.leftArm.rotation.z = -0.65 * lift;
        this.titanRig.rightArm.rotation.z = 0.65 * lift;
        this.titanRig.bodyGroup.rotation.x = 0;
      } else if (t < 0.78) {
        const roarSub = Math.sin(((t - 0.5) / 0.28) * Math.PI);
        this.titanRig.headGroup.rotation.x = -0.4 * roarSub;
        this.titanRig.bodyGroup.rotation.x = -0.16 * roarSub;
        this.titanRig.leftArm.position.y = 2.38 + roarSub * 0.95;
        this.titanRig.rightArm.position.y = 2.38 + roarSub * 0.95;
        this.titanRig.leftArm.rotation.z = -0.85 * roarSub;
        this.titanRig.rightArm.rotation.z = 0.85 * roarSub;
      } else {
        const settle = (t - 0.78) / 0.22;
        this.titanRig.headGroup.rotation.x = THREE.MathUtils.damp(
          this.titanRig.headGroup.rotation.x,
          0,
          10,
          dt,
        );
        this.titanRig.bodyGroup.rotation.x = THREE.MathUtils.damp(
          this.titanRig.bodyGroup.rotation.x,
          0,
          10,
          dt,
        );
        this.titanRig.leftArm.position.y = THREE.MathUtils.lerp(
          this.titanRig.leftArm.position.y,
          2.38,
          settle,
        );
        this.titanRig.rightArm.position.y = THREE.MathUtils.lerp(
          this.titanRig.rightArm.position.y,
          2.38,
          settle,
        );
        this.titanRig.leftArm.rotation.z = THREE.MathUtils.damp(
          this.titanRig.leftArm.rotation.z,
          0,
          10,
          dt,
        );
        this.titanRig.rightArm.rotation.z = THREE.MathUtils.damp(
          this.titanRig.rightArm.rotation.z,
          0,
          10,
          dt,
        );
      }

      // Erupting crater particles & tremors
      if (t < 0.52) {
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.22);
        if (Math.random() < dt * 24) {
          this.spawnBurst(
            (Math.random() - 0.5) * 3.0,
            0.22,
            BOSS_Z + (Math.random() - 0.5) * 1.8,
            Math.random() > 0.35
              ? islandSpec.rockSecondaryHex
              : islandSpec.boss.coreHex,
            4,
            1.25,
          );
        }
      }

      if (this.bossLightningFlashTimer > 0) {
        this.bossLightningFlashTimer = Math.max(0, this.bossLightningFlashTimer - dt);
        this.lightningBoltMesh.visible =
          this.bossLightningFlashTimer > 0 && Math.floor(elapsed * 28) % 2 === 0;
      } else {
        this.lightningBoltMesh.visible = false;
      }

      _targetColor.setHex(islandSpec.boss.coreHex);
      this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-6 * dt));
      this.borderEdgeMat.color.lerp(_targetColor, 1 - Math.exp(-6 * dt));
      this.borderBoxMat.opacity = 0.14;
      this.borderEdgeMat.opacity = 0.78;
      this.stoneRotator.rotation.y += dt * 0.35;

      if (t >= 1) {
        this.titanRig.root.position.set(0, floatY, BOSS_Z);
        this.titanRig.bodyGroup.rotation.set(0, 0, 0);
        this.titanRig.headGroup.rotation.set(0, 0, 0);
        this.titanRig.eyeMat.emissiveIntensity = 1.6;
        this.titanRig.coreMat.emissiveIntensity = 1.6;
        this.cutsceneBeamMesh.visible = false;
        this.lightningBoltMesh.visible = false;
        this.phase = 'playing';
        this.bossState = 'attacking';
        this.spawnTimer = 0.4;
        this.pushHud(true);
      } else {
        this.pushHud(false);
      }

      this.updateParticles(dt);
      this.updateCameraRig(dt, elapsed);
      return;
    }

    // Post-Boss Defeat Cutscene (Core Overload -> Shatter -> Gate Awakening -> Monolith Triumph)
    if (this.phase === 'boss_defeat_cutscene') {
      this.bossDefeatTimer += dt;
      const d = Math.min(1, this.bossDefeatTimer / this.bossDefeatDuration);
      const islandSpec = getIslandSpec(this.activeIsland);

      if (d < 0.3) {
        // Act 1: Violent core overload & glowing fissures right before detonation
        const overload = d / 0.3;
        const tremble = 0.08 + overload * 0.2;
        this.titanRig.root.visible = true;
        this.titanRig.root.position.set(
          Math.sin(elapsed * 64) * tremble,
          floatY + Math.cos(elapsed * 52) * tremble * 0.5,
          BOSS_Z,
        );
        this.titanRig.bodyGroup.rotation.x = -0.32 * overload;
        this.titanRig.headGroup.rotation.x = -0.45 * overload;
        this.titanRig.leftArm.rotation.z = -0.55 * overload;
        this.titanRig.rightArm.rotation.z = 0.55 * overload;
        this.titanRig.chestCore.scale.setScalar(1 + overload * 0.95);
        this.titanRig.chestCore.rotation.y += dt * (8 + overload * 18);
        this.titanRig.coreMat.emissive.setHex(0xfef08a);
        this.titanRig.coreMat.emissiveIntensity = 2.0 + overload * 4.5;
        this.titanRig.crackGlowMat.emissive.setHex(0xfacc15);
        this.titanRig.crackGlowMat.emissiveIntensity = 2.5 + overload * 4.5;
        this.shakeIntensity = Math.max(this.shakeIntensity, 0.14 + overload * 0.25);

        this.cutsceneBeamMesh.visible = true;
        this.cutsceneBeamMesh.position.set(0, 10.5, BOSS_Z);
        this.cutsceneBeamMesh.scale.set(0.5 + overload * 0.9, 1, 0.5 + overload * 0.9);
        this.cutsceneBeamMesh.rotation.y += dt * 7;
        this.cutsceneBeamMat.color.setHex(0xfacc15);
        this.cutsceneBeamMat.opacity = 0.25 + overload * 0.45;

        if (Math.random() < dt * 26) {
          this.spawnBurst(
            (Math.random() - 0.5) * 2.1,
            1.4 + Math.random() * 2.2,
            BOSS_Z + 0.6,
            Math.random() > 0.4 ? 0xfacc15 : islandSpec.boss.coreHex,
            5,
            1.45,
          );
        }
      } else {
        // Act 2: Cataclysmic Titan Shatter!
        if (!this.defeatShatterPlayed) {
          this.defeatShatterPlayed = true;
          this.titanRig.root.position.set(0, floatY, BOSS_Z);
          this.titanRig.chestCore.scale.setScalar(1);
          triggerTitanBossCrumble(this.titanRig);
          this.audio.playBossCrumble();
          this.audio.playSlam();
          this.shakeIntensity = 0.68;
          this.triggerCutsceneShockwave(0, 1.1, BOSS_Z, islandSpec.boss.coreHex, 1.15);
          this.spawnBurst(0, 2.0, BOSS_Z + 0.8, 0xfacc15, 32, 2.1);
          this.spawnBurst(0, 1.8, BOSS_Z + 0.8, islandSpec.boss.coreHex, 28, 1.9);
          this.spawnBurst(0, 1.5, BOSS_Z + 0.8, 0xffffff, 18, 1.7);
        }

        if (d < 0.72) {
          animateTitanBossCrumble(this.titanRig, dt);
        } else {
          this.titanRig.root.visible = false;
        }

        // Island Gate swings majestically open & portal beam erupts!
        if (d >= 0.38) {
          if (!this.bossGateOpenedAudioPlayed) {
            this.bossGateOpenedAudioPlayed = true;
            this.audio.playGateOpen();
            this.triggerCutsceneShockwave(0, 0.35, BOSS_GATE_Z, islandSpec.boss.coreHex, 1.1);
          }
          const gateT = Math.min(1, (d - 0.38) / 0.36);
          const easeGate = 1 - Math.pow(1 - gateT, 2.4);
          this.islandGateRig.leftDoorPivot.rotation.y = -easeGate * 2.25;
          this.islandGateRig.rightDoorPivot.rotation.y = easeGate * 2.25;
          this.islandGateRig.portalMesh.visible = true;
          this.islandGateRig.portalMat.opacity = Math.min(0.92, easeGate * 0.96);
          this.islandGateRig.runeMat.emissiveIntensity =
            1.8 + Math.sin(elapsed * 8) * 0.6 + easeGate * 2.4;

          this.cutsceneBeamMesh.visible = true;
          this.cutsceneBeamMesh.position.set(0, 10.5, BOSS_GATE_Z);
          this.cutsceneBeamMesh.scale.set(
            0.85 + Math.sin(elapsed * 6) * 0.12,
            1,
            0.85 + Math.sin(elapsed * 6) * 0.12,
          );
          this.cutsceneBeamMesh.rotation.y += dt * 4.5;
          this.cutsceneBeamMat.color.setHex(islandSpec.boss.coreHex);
          this.cutsceneBeamMat.opacity =
            d < 0.8 ? 0.36 * easeGate : Math.max(0, (1 - d) / 0.2) * 0.36;

          if (Math.random() < dt * 18) {
            this.spawnBurst(
              (Math.random() - 0.5) * 2.4,
              1.4 + Math.random() * 2.4,
              BOSS_GATE_Z + 0.4,
              Math.random() > 0.35 ? islandSpec.boss.coreHex : 0xfacc15,
              4,
              1.3,
            );
          }
        } else {
          this.cutsceneBeamMesh.visible = false;
        }

        // Act 3: Monolith Victory Ascension & Fanfare
        if (d >= 0.66) {
          if (!this.defeatVictoryPlayed) {
            this.defeatVictoryPlayed = true;
            this.audio.setMusicMode('menu');
            this.audio.playVictory();
            this.comboHaloMesh.visible = true;
            this.triggerCutsceneShockwave(0, 0.25, 0, 0xfacc15, 0.95);
          }
          this.stoneRotator.rotation.y += dt * 1.4;
          _targetColor.setHex(0xfacc15);
          _targetEdgeColor.setHex(0xfef08a);
          this.borderBoxMat.color.lerp(_targetColor, 1 - Math.exp(-8 * dt));
          this.borderEdgeMat.color.lerp(_targetEdgeColor, 1 - Math.exp(-8 * dt));
          this.borderBoxMat.opacity = 0.16;
          this.borderEdgeMat.opacity = 0.85;
          this.coreLight.color.setHex(0xfacc15);
          this.coreLight.intensity = 4.6 + Math.sin(elapsed * 8) * 0.6;
          if (Math.random() < dt * 16) {
            this.spawnParticle(
              (Math.random() - 0.5) * 1.6,
              0.4 + Math.random() * 1.8,
              (Math.random() - 0.5) * 1.6,
              (Math.random() - 0.5) * 1.4,
              3.2 + Math.random() * 2.4,
              (Math.random() - 0.5) * 1.4,
              Math.random() > 0.45 ? 0xfacc15 : 0x38bdf8,
              0.6 + Math.random() * 0.3,
              0.9,
              -1.2,
              1.5,
            );
          }
        }
      }

      if (d >= 1) {
        this.titanRig.root.visible = false;
        this.cutsceneBeamMesh.visible = false;
        this.completeCurrentLevel();
        return;
      }

      this.pushHud(false);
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

    if (this.damageFlash > 0.02 && this.settings.damageEffects) {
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

    // Update Transparent Square/Cube Border Color (syncs to Stun Weak-Point in Boss stun, else next incoming visible shape)
    const borderShape =
      inBossArena && this.bossState === 'stunned' && this.bossStunShape
        ? this.bossStunShape
        : nextThreat && !nextThreat.isSporeHidden
          ? nextThreat.type
          : null;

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

      // Boss Arena Special 3D Visuals (Bubbles, Spore Cloud, Ice Cage, Repel Shield, Mirage Ring, Lightning Bolt)
      if (this.underwaterVisualActive) {
        this.underwaterBubblesGroup.visible = true;
        for (const b of this.underwaterBubbles) {
          b.mesh.position.y += b.speed * dt;
          b.mesh.position.x = b.baseX + Math.sin(elapsed * 1.8 + b.phase) * 0.25;
          if (b.mesh.position.y > 8.2) {
            b.mesh.position.y = -0.3;
          }
        }
      }

      if (this.sporeCloudGroup) {
        const showSpore =
          inBossArena &&
          this.activeIsland === 'mycelium' &&
          this.bossState === 'attacking';
        this.sporeCloudGroup.visible = showSpore;
        if (showSpore) {
          this.sporeCloudGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.16;
          this.sporeCloudGroup.position.y = 1.45 + Math.sin(elapsed * 1.6) * 0.12;
        }
      }

      if (this.bossLightningFlashTimer > 0) {
        this.bossLightningFlashTimer = Math.max(0, this.bossLightningFlashTimer - dt);
        this.lightningBoltMesh.visible = this.bossLightningFlashTimer > 0;
      }

      if (this.bossAlertTimer > 0) {
        this.bossAlertTimer = Math.max(0, this.bossAlertTimer - dt);
        if (this.bossAlertTimer <= 0) {
          this.bossAlertText = null;
        }
      }

      if (this.bossControlsReversed) {
        this.bossReverseTimer -= dt;
        this.mirageRingMesh.visible = true;
        this.mirageRingMesh.rotation.z -= dt * 4.5;
        if (this.bossReverseTimer <= 0) {
          this.bossControlsReversed = false;
          this.mirageRingMesh.visible = false;
        }
      } else {
        this.mirageRingMesh.visible = false;
      }

      if (this.stoneFrozen) {
        this.iceCageMesh.visible = true;
        this.iceCageMesh.rotation.y += dt * 0.8;
        this.iceCageMat.opacity = 0.62 - this.thawProgress * 0.35;
      } else {
        this.iceCageMesh.visible = false;
      }

      if (this.repelCooldownTimer > 0) {
        this.repelCooldownTimer = Math.max(0, this.repelCooldownTimer - dt);
      }
      if (this.repelPulseTimer > 0) {
        this.repelPulseTimer = Math.max(0, this.repelPulseTimer - dt);
        this.isHoldingRepelShield = this.repelPulseTimer > 0;
      } else {
        this.isHoldingRepelShield = false;
      }

      if (
        this.repelPulseTimer > 0 &&
        this.canHoldRepelShieldInCurrentFight() &&
        !this.stoneFrozen
      ) {
        const pulseT = 1 - this.repelPulseTimer / 0.22;
        this.repelShieldMesh.visible = true;
        this.repelShieldMesh.rotation.y -= dt * 8.5;
        this.repelShieldMesh.scale.setScalar(0.95 + Math.sin(pulseT * Math.PI) * 0.24);
        this.repelShieldMat.opacity = 0.56 - pulseT * 0.25;
      } else {
        this.repelShieldMesh.visible = false;
      }

      const showSharkAlert =
        inBossArena &&
        this.canHoldRepelShieldInCurrentFight() &&
        !this.stoneFrozen &&
        this.isSharkInParryRange();
      if (this.sharkAlertGroup) {
        this.sharkAlertGroup.visible = showSharkAlert;
        if (showSharkAlert) {
          this.sharkAlertGroup.quaternion.copy(this.camera.quaternion);
          this.sharkAlertGroup.position.set(
            0,
            3.88 + this.stoneJumpY + Math.sin(elapsed * 18) * 0.09,
            0,
          );
          const alertPulse = 1 + Math.sin(elapsed * 24) * 0.14;
          this.sharkAlertGroup.scale.setScalar(alertPulse);
          this.sharkAlertRingMat.color.setHex(
            Math.floor(elapsed * 14) % 2 === 0 ? 0xfacc15 : 0x2dd4bf,
          );
        }
      }

      // Ground Hazards (Amber Slam Shockwave & Sunstone Serpent Tail Whip)
      for (let hIdx = this.groundHazards.length - 1; hIdx >= 0; hIdx--) {
        const h = this.groundHazards[hIdx];
        h.dist -= h.speed * (this.stoneFrozen ? 0.35 : 1) * dt;
        h.mesh.position.z = -h.dist;

        if (!h.resolved && h.dist <= 1.25) {
          h.resolved = true;
          if (this.stoneJumpY >= 0.4) {
            this.spawnBurst(0, 0.45, 0, 0xfde047, 14, 1.15);
            this.setBossAlert('Clean Jump Dodge!', 'jump', 1.2);
            this.audio.playFit(this.streak + 1, 'boss');
          } else {
            this.handleMismatchImpact('square', 'boss', 1);
            if (this.phase !== 'playing') break;
          }
          this.pushHud(true);
        }
        if (h.dist <= -2.4) {
          this.scene.remove(h.mesh);
          this.groundHazards.splice(hIdx, 1);
        }
      }
      if (this.phase !== 'playing') {
        this.updateParticles(dt);
        this.updateCameraRig(dt, elapsed);
        this.pushHud(false);
        return;
      }

      const slowSpeedMult =
        !this.isMinigame && this.slowTimeSec > 0 ? 0.45 : 1;
      const effectiveBossSlow = this.stoneFrozen
        ? Math.min(slowSpeedMult, 0.24)
        : slowSpeedMult;
      const slowSpawnMult =
        !this.isMinigame && this.slowTimeSec > 0 ? 0.55 : 1;

      if (this.isMinigame) {
        const audioSongTime = this.audio.getMinigameElapsedTime();
        if (audioSongTime !== null && audioSongTime >= 0) {
          this.minigameSongTime = audioSongTime;
        } else {
          this.minigameSongTime += dt;
        }

        const beatSec = this.minigameBeatSec;
        const beatIdx = Math.floor(this.minigameSongTime / beatSec);
        const beatFrac = (this.minigameSongTime % beatSec) / beatSec;
        if (beatIdx !== this.minigameLastBeatIndex) {
          this.minigameLastBeatIndex = beatIdx;
          this.minigameBeatPulse = 1.0;
          this.minigameColorIndex = (this.minigameColorIndex + 1) % NEON_THEMES.length;
          this.comboRingLife = Math.max(this.comboRingLife, 0.72);
          this.comboRingMesh.visible = true;
          this.comboRingMesh.scale.setScalar(1.0);
          const beatTheme = NEON_THEMES[this.minigameColorIndex];
          this.comboRingMat.color.setHex(beatTheme.coreHex);
          this.applyMinigameNeonVisual(this.minigameColorIndex, 1);
        } else {
          this.minigameBeatPulse = Math.exp(-beatFrac * 4.5);
          const beatTheme = NEON_THEMES[this.minigameColorIndex % NEON_THEMES.length];
          this.rimLight.intensity = 1.15 + this.minigameBeatPulse * 1.35;
          this.grassTopMat.emissiveIntensity =
            0.08 + this.minigameBeatPulse * 0.34;
          this.cloudMat.emissiveIntensity =
            0.32 + this.minigameBeatPulse * 0.65;
          if (this.scene.fog instanceof THREE.FogExp2) {
            this.scene.fog.color.setHex(beatTheme.fogHex);
            this.scene.fog.density = 0.012 + this.minigameBeatPulse * 0.004;
          }
        }

        while (this.minigameNextSpawnIdx < MINIGAME_HIT_BEATS.length) {
          const hitBeat = MINIGAME_HIT_BEATS[this.minigameNextSpawnIdx];
          const targetTime = hitBeat * beatSec;
          const spawnTime = (hitBeat - MINIGAME_TRAVEL_BEATS) * beatSec;
          if (this.minigameSongTime >= spawnTime) {
            this.spawnMinigameBeatProjectile(targetTime);
            this.minigameNextSpawnIdx += 1;
          } else {
            break;
          }
        }

        if (
          this.minigameSongTime >= this.minigameTotalDuration &&
          this.minigameNextSpawnIdx >= MINIGAME_HIT_BEATS.length &&
          this.projectiles.every((pr) => pr.state === 'passing')
        ) {
          this.completeMinigame();
          return;
        }
      } else if (inBossArena) {
        const audioSongTime = this.audio.getSongElapsedTime();
        this.songTime =
          audioSongTime !== null && audioSongTime >= 0
            ? audioSongTime
            : this.songTime + dt;
        this.animateTitanBoss(dt, elapsed, floatY);
        this.updateBossCombat(dt, targetAngle, slowSpawnMult);
      } else {
        const audioSongTime = this.audio.getSongElapsedTime();
        this.songTime =
          audioSongTime !== null && audioSongTime >= 0
            ? audioSongTime
            : this.songTime + dt;
        this.spawnTimer -= dt * slowSpawnMult;
        if (this.spawnTimer <= 0) {
          // Ensure a fair reaction gap from any shape still near the rift portal
          const tooClose = this.projectiles.some(
            (proj) => proj.state !== 'passing' && proj.dist > this.spawnDist - 2.15,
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
        this.getActiveIslandIndex(),
      );

      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        const lane = LANE_DIR[p.side];
        p.spawnAge += dt;

        if (
          !inBossArena &&
          !this.isMinigame &&
          (this.slowTimeSec > 0 || p.targetBeatTime === undefined)
        ) {
          // Smoothly adapt in-flight speed when Slow Time or free timing is active
          p.targetBeatTime = undefined;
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
          const entryDist = this.isMinigame
            ? MINIGAME_FIT_DIST
            : STONE_ENTRY_DIST;
          const speedMult = p.side === 'boss' ? effectiveBossSlow : slowSpeedMult;

          if (this.isMinigame && p.targetBeatTime !== undefined) {
            const remaining = p.targetBeatTime - this.minigameSongTime;
            p.dist = MINIGAME_FIT_DIST + remaining * p.speed;
            const scaleIn = Math.min(1, p.spawnAge / 0.16);
            p.group.scale.setScalar(0.12 + (1 - Math.pow(1 - scaleIn, 3)) * 0.88);
          } else if (
            !inBossArena &&
            this.slowTimeSec <= 0 &&
            p.targetBeatTime !== undefined
          ) {
            const remaining = p.targetBeatTime - this.songTime;
            p.dist = STONE_ENTRY_DIST + remaining * p.speed;
          } else {
            if (p.oscillatePhase !== undefined && p.baseSpeed !== undefined) {
              p.speed = p.baseSpeed * (0.86 + Math.sin(elapsed * 4.0 + p.oscillatePhase) * 0.22);
            }
            if (p.dashSurge && !p.dashTriggered && p.dist <= 7.2) {
              p.dashTriggered = true;
              p.speed *= 1.28;
              this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xf43f5e, 10, 0.9);
            }

            let stepSpeed = p.speed;
            if (p.barrageStyle === 'filmStutter') {
              const pulse = Math.sin(elapsed * 16 + p.id);
              stepSpeed = pulse > -0.25 ? p.speed * 1.48 : p.speed * 0.12;
            } else if (p.barrageStyle === 'jetAfterburner') {
              if (p.dist > 7.8) {
                stepSpeed = p.speed * 0.92;
              } else if (!p.styleTriggered) {
                p.styleTriggered = true;
                this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0x38bdf8, 14, 1.15);
              } else {
                stepSpeed = p.speed * 1.42;
              }
            } else if (p.barrageStyle === 'escalatorSurge') {
              stepSpeed = p.speed * (0.72 + 0.56 * Math.abs(Math.sin(elapsed * 5.2 + p.id)));
            } else if (p.barrageStyle === 'museumSpotlight') {
              if (p.dist <= 6.2 && p.dist >= 5.2 && !p.styleTriggered) {
                stepSpeed = p.speed * 0.28;
                if (p.spawnAge > 1.35) {
                  p.styleTriggered = true;
                  this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xfacc15, 16, 1.25);
                }
              } else if (p.styleTriggered) {
                stepSpeed = p.speed * 1.32;
              }
            } else if (p.barrageStyle === 'flakAdvance' && p.dist > 5.0) {
              if (Math.floor((p.spawnAge + dt) * 3.5) > Math.floor(p.spawnAge * 3.5)) {
                this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xf97316, 5, 0.7);
              }
            }

            p.dist -= stepSpeed * speedMult * dt;
          }

          // Twilight Hollow: close-range block morphing right before reaching the stone!
          if (p.twilightMorphTarget && !p.twilightMorphDone && p.dist <= 3.45) {
            p.twilightMorphDone = true;
            const newType = p.twilightMorphTarget;
            if (p.shapeChild) {
              p.group.remove(p.shapeChild);
            }
            const nextChild = this.getOrCreateShapeTemplate(newType).clone();
            p.group.add(nextChild);
            p.shapeChild = nextChild;
            p.type = newType;
            if (p.twilightAuraMesh) {
              p.twilightAuraMesh.visible = false;
            }
            const spec = SHAPE_SPECS[newType];
            this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xa855f7, 16, 1.15);
            this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, spec.rimColor, 10, 0.95);
            this.audio.playTurn('right');
          }

          // Fossil Frontier: golden amber encasing cracks open mid-lane
          if (p.amberMaskMesh && !p.amberCracked && p.dist <= (p.sporeRevealDist ?? 5.3)) {
            p.amberCracked = true;
            p.isSporeHidden = false;
            p.amberMaskMesh.visible = false;
            if (p.shapeChild) p.shapeChild.visible = true;
            this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xf59e0b, 14, 1.1);
          }

          // Shipwreck Graveyard: ghostly spectral mist clears into crisp view mid-lane
          if (p.ghostMistMesh && !p.ghostMistCleared && p.dist <= 5.2) {
            p.ghostMistCleared = true;
            p.ghostMistMesh.visible = false;
            if (p.shapeChild) p.shapeChild.scale.setScalar(1);
            this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0x5eead4, 12, 1.0);
          }

          // Spore King: reveal disguised shape once it exits the mid-lane spore cloud
          if (p.isSporeHidden && !p.amberMaskMesh && p.sporeRevealDist !== undefined && p.dist <= p.sporeRevealDist) {
            p.isSporeHidden = false;
            if (p.sporeMaskMesh) p.sporeMaskMesh.visible = false;
            if (p.shapeChild) p.shapeChild.visible = true;
            this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xc084fc, 12, 1.0);
          }

          // Sakura Shrine: flower bud blooms open as it approaches and reveals the shape inside
          if (p.specialKind === 'flower_bud' && p.budPetals) {
            const bloomT = THREE.MathUtils.clamp((6.6 - p.dist) / 2.1, 0, 1);
            const easeBloom = 1 - Math.pow(1 - bloomT, 2.2);
            const petalAngle = THREE.MathUtils.lerp(0.36, -0.95, easeBloom);
            for (const pivot of p.budPetals) {
              pivot.rotation.z = petalAngle;
            }
            if (bloomT > 0.15 && p.shapeChild) {
              p.shapeChild.visible = true;
              p.shapeChild.scale.setScalar(0.15 + easeBloom * 0.85);
            }
            if (!p.budBloomed && bloomT >= 0.45) {
              p.budBloomed = true;
              p.isSporeHidden = false;
              const spec = SHAPE_SPECS[p.type];
              this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, 0xf472b6, 12, 1.05);
              this.spawnBurst(0, HOLE_CENTER_Y, lane.nz * p.dist, spec.rimColor, 8, 0.9);
            }
          }

          // Prism Hydra: split crystal projectile into 3 sequential shapes mid-lane
          if (p.specialKind === 'hydra_orb' && p.dist <= 7.4) {
            this.scene.remove(p.group);
            this.projectiles.splice(i, 1);
            this.splitHydraOrb(p);
            continue;
          }

          if (p.electricAuraMesh) {
            p.electricAuraMesh.rotation.x += dt * 7;
            p.electricAuraMesh.rotation.y += dt * 9;
          }
          if (p.twilightAuraMesh && p.twilightAuraMesh.visible) {
            p.twilightAuraMesh.rotation.y += dt * 8;
            p.twilightAuraMesh.rotation.z += dt * 6;
          }
          if (p.amberMaskMesh && p.amberMaskMesh.visible) {
            p.amberMaskMesh.rotation.y += dt * 3.2;
          }
          if (p.ghostMistMesh && p.ghostMistMesh.visible) {
            p.ghostMistMesh.rotation.y -= dt * 5.2;
            p.ghostMistMesh.rotation.x += dt * 3.1;
          }
          if (p.sporeMaskMesh && p.sporeMaskMesh.visible) {
            p.sporeMaskMesh.rotation.y += dt * 2.5;
          }

          let projX = lane.nx * p.dist;
          let projY = HOLE_CENTER_Y;
          if (p.specialKind === 'fireball') {
            const arcT = Math.max(0, Math.min(1, (p.dist - 5.2) / (BOSS_SPAWN_DIST - 5.2)));
            projY = HOLE_CENTER_Y + arcT * (3.65 - HOLE_CENTER_Y);
            p.group.rotation.x += dt * 6;
          } else if (p.specialKind === 'spear' || p.specialKind === 'halberd' || p.specialKind === 'obelisk') {
            projY = HOLE_CENTER_Y + 0.15;
            p.group.rotation.x += dt * 11;
          } else if (p.specialKind === 'gear' || p.specialKind === 'shuriken' || p.specialKind === 'wrecking_ball') {
            projY = HOLE_CENTER_Y + 0.08;
            p.group.rotation.z += dt * 13;
          } else if (p.specialKind === 'bone' || p.specialKind === 'tuning_fork' || p.specialKind === 'bowling_pin') {
            projY = HOLE_CENTER_Y + 0.14 + Math.sin(elapsed * 8 + p.id) * 0.2;
            p.group.rotation.y += dt * 10;
            p.group.rotation.z += dt * 8;
          } else if (p.specialKind === 'cannonball' || p.specialKind === 'comet' || p.specialKind === 'missile' || p.specialKind === 'torpedo' || p.specialKind === 'firecracker') {
            projY = HOLE_CENTER_Y + 0.16;
            p.group.rotation.x += dt * 7;
          } else if (p.specialKind === 'drone') {
            projY = HOLE_CENTER_Y + 0.2 + Math.sin(elapsed * 12 + p.id) * 0.18;
            p.group.rotation.y = lane.rotY + Math.sin(elapsed * 6) * 0.25;
          } else if (p.specialKind === 'shark') {
            const startDist = p.sharkStartDist ?? BOSS_SPAWN_DIST;
            const startX = p.sharkStartX ?? 0;
            const startY = p.sharkStartY ?? 3.85;
            const span = Math.max(0.1, startDist - STONE_ENTRY_DIST);
            const u = THREE.MathUtils.clamp((startDist - p.dist) / span, 0, 1);
            const arcPeak = p.sharkArcPeak ?? 2.65;
            projY =
              (1 - u) * startY +
              u * HOLE_CENTER_Y +
              4 * arcPeak * u * (1 - u);
            projX = THREE.MathUtils.lerp(
              startX,
              lane.nx * p.dist,
              Math.min(1, u * 1.45),
            );

            const dydu = HOLE_CENTER_Y - startY + 4 * arcPeak * (1 - 2 * u);
            const pitchAngle = Math.atan2(dydu, span);
            const swimWave = Math.sin(elapsed * 20 + p.id);
            if (p.sharkTailPivot) {
              p.sharkTailPivot.rotation.y = swimWave * 0.44;
            }
            p.group.rotation.y = lane.rotY + swimWave * 0.06;
            p.group.rotation.z = -pitchAngle;
            p.group.rotation.x = swimWave * 0.14;

            p.sharkWakeAcc = (p.sharkWakeAcc ?? 0) + dt;
            if (p.sharkWakeAcc >= 0.055) {
              p.sharkWakeAcc = 0;
              this.spawnBurst(
                projX,
                projY,
                lane.nz * p.dist - 0.55,
                0x67e8f9,
                2,
                0.45,
              );
            }
          } else if (p.barrageStyle && p.barrageStyle !== 'standard') {
            const span = Math.max(0.1, BOSS_SPAWN_DIST - STONE_ENTRY_DIST);
            const u = THREE.MathUtils.clamp((BOSS_SPAWN_DIST - p.dist) / span, 0, 1);
            switch (p.barrageStyle) {
              case 'ghostMist':
                projY = HOLE_CENTER_Y + Math.sin(u * Math.PI * 3) * 0.25 * (1 - u);
                break;
              case 'knightHop': {
                const hopU = THREE.MathUtils.clamp((9.0 - p.dist) / 4.8, 0, 1);
                projY = HOLE_CENTER_Y + Math.sin(hopU * Math.PI) * 1.55;
                break;
              }
              case 'coasterLoop': {
                const loopU = THREE.MathUtils.clamp((8.8 - p.dist) / 4.4, 0, 1);
                projY = HOLE_CENTER_Y + Math.sin(loopU * Math.PI * 2) * 1.35;
                break;
              }
              case 'melodyBounce': {
                const bouncePhase = THREE.MathUtils.clamp((BOSS_SPAWN_DIST - p.dist) / (span * 0.78), 0, 1);
                projY = HOLE_CENTER_Y + Math.abs(Math.sin(bouncePhase * Math.PI * 3)) * 1.1;
                break;
              }
              case 'royalFlip': {
                const flipU = THREE.MathUtils.clamp((8.5 - p.dist) / 3.8, 0, 1);
                p.group.rotation.z = flipU * Math.PI * 2;
                break;
              }
              case 'craneDrop': {
                const dropU = THREE.MathUtils.clamp((BOSS_SPAWN_DIST - p.dist) / (BOSS_SPAWN_DIST - 5.2), 0, 1);
                projY = THREE.MathUtils.lerp(4.4, HOLE_CENTER_Y, 1 - Math.pow(1 - dropU, 2));
                break;
              }
              case 'orbitalCurve': {
                const curveU = THREE.MathUtils.clamp((BOSS_SPAWN_DIST - p.dist) / (BOSS_SPAWN_DIST - 4.4), 0, 1);
                const dir = p.stylePhase ?? 1;
                projX = Math.sin(curveU * Math.PI) * 2.0 * dir;
                break;
              }
              case 'paperGlide': {
                const glideU = THREE.MathUtils.clamp((BOSS_SPAWN_DIST - p.dist) / (BOSS_SPAWN_DIST - 4.2), 0, 1);
                projY = THREE.MathUtils.lerp(4.1, HOLE_CENTER_Y, glideU);
                p.group.rotation.x = Math.sin(glideU * Math.PI) * 0.45 * (p.stylePhase ?? 1);
                break;
              }
              case 'juggleArc': {
                const jugU = THREE.MathUtils.clamp((BOSS_SPAWN_DIST - p.dist) / (span * 0.85), 0, 1);
                projY = HOLE_CENTER_Y + Math.sin(jugU * Math.PI * 2) * 1.85 * Math.sin(jugU * Math.PI);
                break;
              }
              default:
                break;
            }
          }

          p.group.position.set(projX, projY, lane.nz * p.dist);

          if (p.dist <= entryDist) {
            // Frostpeak Spire unavoidable icicle -> freezes stone without losing a heart
            if (p.specialKind === 'icicle') {
              this.scene.remove(p.group);
              this.projectiles.splice(i, 1);
              if (this.shieldSec > 0) {
                this.spawnBurst(0, HOLE_CENTER_Y, -STONE_ENTRY_DIST, 0x38bdf8, 16, 1.2);
                this.audio.playShieldBlock();
              } else {
                this.stoneFrozen = true;
                this.thawProgress = 0;
                this.isHoldingRepelShield = false;
                this.iceCageMesh.visible = true;
                this.shakeIntensity = 0.28;
                this.audio.playFreeze();
                this.spawnBurst(0, HOLE_CENTER_Y, -STONE_ENTRY_DIST, 0x0ea5e9, 18, 1.2);
                this.setBossAlert('FROZEN! Mash [SPACE] to Thaw!', 'frost', 3.0);
              }
              if (!this.bossPreStunActive && this.bossState === 'attacking') {
                this.bossBarrageCleared += 1;
                if (this.bossBarrageCleared >= this.bossBarrageTotal) {
                  this.triggerBossPreStunAbility();
                }
              }
              this.pushHud(true);
              if (this.phase !== 'playing') break;
              continue;
            }

            // Azure Shark / Olympus Spear / Clockwork Gear -> Click [E] when [!] appears to deflect
            if (this.isParryProjectile(p)) {
              if (this.repelPulseTimer > 0 || this.shieldSec > 0) {
                this.deflectSharkProjectile(p);
              } else {
                this.scene.remove(p.group);
                this.projectiles.splice(i, 1);
                this.handleMismatchImpact(p.type, p.side, 1);
              }
              if (this.phase !== 'playing') break;
              continue;
            }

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
              if (p.budGroup) {
                p.budGroup.visible = false;
              }
              this.handleFitSuccess(p.type, p.side);
              if (this.phase !== 'playing') break;
            } else {
              this.scene.remove(p.group);
              this.projectiles.splice(i, 1);
              const missDamage =
                p.isElectric || p.specialKind === 'fireball' ? 2 : 1;
              this.handleMismatchImpact(p.type, p.side, missDamage);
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
          p.group.rotation.x = 0;
          p.group.rotation.z = 0;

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
          continue;
        }

        if (p.state === 'deflected') {
          p.deflectAge = (p.deflectAge ?? 0) + dt;
          p.deflectVelY = (p.deflectVelY ?? 7) - 22 * dt;
          p.group.position.x += (p.deflectVelX ?? 4.5) * dt;
          p.group.position.y += (p.deflectVelY ?? 7) * dt;
          p.group.position.z += (p.deflectVelZ ?? -15) * dt;
          p.group.rotation.x += (p.deflectSpinX ?? 9) * dt;
          p.group.rotation.y += (p.deflectSpinY ?? -7) * dt;
          p.group.rotation.z += (p.deflectSpinZ ?? 11) * dt;
          const deflectScale = Math.max(0.08, 1 - p.deflectAge / 0.85);
          p.group.scale.setScalar(deflectScale);

          p.sharkWakeAcc = (p.sharkWakeAcc ?? 0) + dt;
          if (p.sharkWakeAcc >= 0.04) {
            p.sharkWakeAcc = 0;
            this.spawnBurst(
              p.group.position.x,
              p.group.position.y,
              p.group.position.z,
              0x5eead4,
              2,
              0.55,
            );
          }

          if (
            p.deflectAge >= 0.85 ||
            p.group.position.y <= -0.6 ||
            p.group.position.z <= BOSS_Z - 2.0
          ) {
            this.spawnBurst(
              p.group.position.x,
              Math.max(0.2, p.group.position.y),
              p.group.position.z,
              0x2dd4bf,
              12,
              1.0,
            );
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
      this.titanRig.bodyGroup.rotation.y = THREE.MathUtils.damp(
        this.titanRig.bodyGroup.rotation.y,
        0,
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
      for (const sType of CLASSIC_SHAPE_ORDER) {
        const mesh = this.titanRig.stunShapes[sType];
        if (!mesh) continue;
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
    const swimSwayX =
      this.activeIsland === 'azure'
        ? Math.sin(elapsed * 2.2) * 0.55
        : this.activeIsland === 'sunstone'
          ? Math.sin(elapsed * 1.9) * 0.24
          : Math.sin(elapsed * 0.8) * 0.12;
    this.titanRig.root.position.set(
      swimSwayX,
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
    this.titanRig.leftArm.rotation.z = -0.06;

    // Ground Slam right-arm windup & smash animation
    if (this.bossSlamAnimTimer > 0) {
      this.bossSlamAnimTimer = Math.max(0, this.bossSlamAnimTimer - dt);
      const p = 1 - this.bossSlamAnimTimer / this.bossSlamTotal;
      if (p < 0.52) {
        this.titanRig.rightArm.position.y = THREE.MathUtils.lerp(2.38, 4.45, p / 0.52);
        this.titanRig.rightArm.rotation.z = THREE.MathUtils.lerp(0.06, -0.42, p / 0.52);
      } else {
        this.titanRig.rightArm.position.y = THREE.MathUtils.lerp(4.45, 0.95, (p - 0.52) / 0.48);
        this.titanRig.rightArm.rotation.z = 0.25;
        if (!this.bossSlamReleased) {
          this.bossSlamReleased = true;
          this.releaseShockwaveHazard();
        }
      }
    } else {
      this.titanRig.rightArm.position.y = 2.38 + Math.cos(elapsed * 2.6) * 0.16;
      this.titanRig.rightArm.rotation.z = 0.06;
    }

    // Serpent Tail Whip animation (works for both articulated Desert Serpent tail AND Twilight Warden)
    if (this.bossTailAnimTimer > 0) {
      this.bossTailAnimTimer = Math.max(0, this.bossTailAnimTimer - dt);
      const tp = 1 - this.bossTailAnimTimer / this.bossTailTotal;
      const segCount = this.titanRig.tailSegments.length;

      if (tp < 0.42) {
        const w = tp / 0.42;
        const easeW = w * w * (3 - 2 * w);
        this.titanRig.bodyGroup.rotation.y = THREE.MathUtils.lerp(0, -0.45, easeW);
        if (this.titanRig.serpentTailGroup.visible) {
          this.titanRig.serpentTailGroup.rotation.y = THREE.MathUtils.lerp(0, -0.95, easeW);
          this.titanRig.serpentTailGroup.rotation.z = THREE.MathUtils.lerp(0, 0.62, easeW);
          this.titanRig.tailSegments.forEach((seg, idx) => {
            seg.rotation.y = THREE.MathUtils.lerp(0.18, -0.26 - idx * 0.04, easeW);
            seg.rotation.z = THREE.MathUtils.lerp(0.04, 0.16, easeW);
          });
        }
      } else if (tp < 0.72) {
        const s = (tp - 0.42) / 0.3;
        const snap = 1 - Math.pow(1 - s, 3);
        this.titanRig.bodyGroup.rotation.y = THREE.MathUtils.lerp(-0.45, 0.52, snap);
        if (this.titanRig.serpentTailGroup.visible) {
          this.titanRig.serpentTailGroup.rotation.y = THREE.MathUtils.lerp(-0.95, 1.58, snap);
          this.titanRig.serpentTailGroup.rotation.z = THREE.MathUtils.lerp(0.62, -0.18, snap);
          this.titanRig.tailSegments.forEach((seg, idx) => {
            const frac = idx / Math.max(1, segCount - 1);
            const lag = Math.max(0, Math.min(1, s * 1.4 - frac * 0.42));
            const whipSnap = 1 - Math.pow(1 - lag, 2);
            seg.rotation.y = THREE.MathUtils.lerp(-0.26 - idx * 0.04, 0.34, whipSnap);
            seg.rotation.z = THREE.MathUtils.lerp(0.16, -0.08, whipSnap);
          });
        }
        if (tp >= 0.55 && !this.bossTailReleased) {
          this.bossTailReleased = true;
          this.releaseTailWhipHazard();
        }
      } else {
        const r = (tp - 0.72) / 0.28;
        const easeR = r * r * (3 - 2 * r);
        this.titanRig.bodyGroup.rotation.y = THREE.MathUtils.lerp(0.52, 0, easeR);
        if (this.titanRig.serpentTailGroup.visible) {
          this.titanRig.serpentTailGroup.rotation.y = THREE.MathUtils.lerp(1.58, 0, easeR);
          this.titanRig.serpentTailGroup.rotation.z = THREE.MathUtils.lerp(-0.18, 0, easeR);
          this.titanRig.tailSegments.forEach((seg, idx) => {
            const idleY = 0.18 + Math.sin(elapsed * 3.1 - idx * 0.65) * 0.1;
            seg.rotation.y = THREE.MathUtils.lerp(0.34, idleY, easeR);
            seg.rotation.z = THREE.MathUtils.lerp(-0.08, 0.04, easeR);
          });
        }
      }
    } else {
      this.titanRig.bodyGroup.rotation.y = THREE.MathUtils.damp(
        this.titanRig.bodyGroup.rotation.y,
        0,
        8,
        dt,
      );
      if (this.titanRig.serpentTailGroup.visible) {
        this.titanRig.serpentTailGroup.rotation.y = Math.sin(elapsed * 2.2) * 0.16;
        this.titanRig.serpentTailGroup.rotation.z = Math.cos(elapsed * 2.6) * 0.05;
        const rattleStart = Math.max(0, this.titanRig.tailSegments.length - 2);
        this.titanRig.tailSegments.forEach((seg, idx) => {
          const rattleJitter = idx >= rattleStart ? Math.sin(elapsed * 26 + idx) * 0.08 : 0;
          seg.rotation.y = 0.18 + Math.sin(elapsed * 3.1 - idx * 0.65) * 0.1 + rattleJitter;
          seg.rotation.z = 0.04 + Math.cos(elapsed * 2.5 - idx * 0.5) * 0.04;
        });
      }
    }

    // Leviathan fin undulation
    if (this.titanRig.leviathanFinsGroup.visible) {
      this.titanRig.leviathanFinsGroup.rotation.z = Math.sin(elapsed * 3.1) * 0.12;
    }

    // Caldera Overlord mouth glow flare
    if (this.bossMouthGlowTimer > 0) {
      this.bossMouthGlowTimer = Math.max(0, this.bossMouthGlowTimer - dt);
      this.titanRig.mouthGlowMesh.visible = true;
      this.titanRig.mouthGlowMesh.scale.setScalar(1 + (this.bossMouthGlowTimer / 0.55) * 0.45);
    } else {
      this.titanRig.mouthGlowMesh.visible = false;
    }

    animateTitanBossSpecialParts(
      this.titanRig,
      dt * (this.bossEnraged ? 1.45 : 1.0),
      elapsed,
    );
    this.titanRig.chestCore.rotation.y += dt * (this.bossEnraged ? 3.8 : 2.4);

    if (this.titanRig.enrageAuraGroup) {
      this.titanRig.enrageAuraGroup.visible = this.bossEnraged;
      if (this.bossEnraged) {
        this.titanRig.enrageAuraGroup.rotation.y += dt * 2.5;
        const auraScale = 1 + Math.sin(elapsed * 8.5) * 0.08;
        this.titanRig.enrageAuraGroup.scale.setScalar(auraScale);
        this.titanRig.enrageAuraMat.opacity = 0.52 + Math.sin(elapsed * 9.5) * 0.22;
        this.titanRig.enrageAuraMat.color.setHex(
          Math.floor(elapsed * 10) % 2 === 0 ? 0xf43f5e : island.boss.coreHex,
        );
        if (Math.random() < dt * 7) {
          this.spawnBurst(
            (Math.random() - 0.5) * 2.4,
            0.35 + Math.random() * 2.8,
            BOSS_Z + (Math.random() - 0.5) * 1.4,
            0xf43f5e,
            2,
            0.85,
          );
        }
      }
    }

    if (this.bossEnraged) {
      this.titanRig.coreMat.emissive.setHex(
        Math.floor(elapsed * 8) % 2 === 0 ? 0xf43f5e : island.boss.coreHex,
      );
      this.titanRig.coreMat.emissiveIntensity = 2.8 + Math.sin(elapsed * 9) * 0.6;
    } else {
      this.titanRig.coreMat.emissive.setHex(island.boss.coreHex);
      this.titanRig.coreMat.emissiveIntensity = 2.0 + Math.sin(elapsed * 5) * 0.4;
    }
  }

  private updateBossCombat(
    dt: number,
    targetAngle: number,
    slowSpawnMult = 1,
  ): void {
    const island = getIslandSpec(this.activeIsland);

    if (this.bossState === 'attacking') {
      if (this.bossPreStunActive) {
        this.bossPreStunTimer -= dt * (this.stoneFrozen ? 0.18 : slowSpawnMult);
        for (let q = this.bossPreStunQueue.length - 1; q >= 0; q--) {
          const item = this.bossPreStunQueue[q];
          item.delay -= dt * (this.stoneFrozen ? 0.25 : slowSpawnMult);
          if (item.delay <= 0) {
            this.bossPreStunQueue.splice(q, 1);
            item.action();
          }
        }
        const hazardRemaining = this.groundHazards.some(
          (h) => !h.resolved || h.dist > 0.15,
        );
        const projectileRemaining = this.projectiles.some(
          (p) =>
            p.side === 'boss' &&
            (p.state === 'telegraph' || p.state === 'approaching'),
        );
        if (
          (this.bossPreStunQueue.length === 0 &&
            this.bossSlamAnimTimer <= 0 &&
            this.bossTailAnimTimer <= 0 &&
            !this.stoneFrozen &&
            !hazardRemaining &&
            !projectileRemaining) ||
          this.bossPreStunTimer <= 0
        ) {
          this.enterBossStunState();
          this.pushHud(true);
        }
        return;
      }

      if (this.bossBarrageCleared < this.bossBarrageTotal) {
        const spawnPause = this.stoneFrozen ? 0.2 : slowSpawnMult;
        this.spawnTimer -= dt * spawnPause;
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
            this.spawnTimer =
              island.boss.barrageInterval * (this.bossEnraged ? 0.88 : 1.0);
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
        const template = this.getOrCreateShapeTemplate(this.bossStunShape);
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
        this.triggerHaptic([22, 24, 34]);

        const pts = this.bossHp <= 0 ? 25 : 10;
        const coinsEarned = this.doubleCoinsSec > 0 ? pts * 2 : pts;
        this.score += pts;
        this.coins += coinsEarned;
        this.runCoins += coinsEarned;
        this.lastPoints = pts;
        this.achievementStats.totalGemsEarned += coinsEarned;
        this.saveNumber(COINS_KEY, this.coins);
        this.saveAchievementStats();
        this.recordMissionProgress('run_coins', this.runCoins, 'max');
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this.saveNumber(BEST_SCORE_KEY, this.bestScore);
        }

        const hitSpec = SHAPE_SPECS[hitType];
        this.bossEnrageFovBoost = 3.8;
        this.triggerCutsceneShockwave(
          0,
          1.55,
          BOSS_Z + 0.8,
          this.bossHp <= Math.ceil(this.bossMaxHp / 2) ? 0xf43f5e : hitSpec.rimColor,
          0.72,
        );
        this.spawnBurst(0, 1.55, BOSS_Z + 1.2, hitSpec.color, 26, 1.75);
        this.spawnBurst(0, 1.65, BOSS_Z + 1.2, 0xfacc15, 18, 1.45);
        this.spawnBurst(0, 1.45, BOSS_Z + 1.2, 0x38bdf8, 16, 1.35);

        if (
          this.bossHp > 0 &&
          !this.bossEnraged &&
          this.bossHp <= Math.ceil(this.bossMaxHp / 2)
        ) {
          this.bossEnraged = true;
          this.audio.playBossEnrage();
          this.shakeIntensity = 0.62;
          this.bossEnrageFovBoost = 6.0;
          this.triggerCutsceneShockwave(0, 0.35, BOSS_Z, 0xf43f5e, 1.05);
          this.spawnBurst(0, 2.2, BOSS_Z + 1.0, 0xf43f5e, 34, 1.9);
          this.spawnBurst(0, 2.2, BOSS_Z + 1.0, 0xfacc15, 22, 1.6);
          this.setBossAlert('PHASE 2: TITAN ENRAGED!', 'enrage', 2.8);
        }

        if (this.bossHp <= 0) {
          this.phase = 'boss_defeat_cutscene';
          this.bossState = 'defeated';
          this.bossDefeatTimer = 0;
          this.bossStunShape = null;
          this.bossGateOpenedAudioPlayed = false;
          this.defeatShatterPlayed = false;
          this.defeatVictoryPlayed = false;
          this.clearProjectiles();
          this.clearCounterShot();
          this.resetBossMechanicStates();
          this.hitstopTimer = 0.12;
          this.shakeIntensity = 0.42;
          this.audio.playBossStun();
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
  }

  private clearApproachingBossProjectiles(): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      if (proj.state !== 'passing' && proj.state !== 'deflected') {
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
  }

  private triggerBossPreStunAbility(): void {
    this.clearApproachingBossProjectiles();
    const island = getIslandSpec(this.activeIsland);
    const baseSpeed = island.boss.barrageSpeed * (this.bossEnraged ? 1.12 : 1.0);

    this.bossPreStunActive = true;
    this.bossPreStunQueue = [];
    this.bossPreStunHasJump = false;
    this.bossPreStunTimer = 9.5;

    switch (this.activeIsland) {
      case 'meadow': {
        this.bossPreStunHasJump = true;
        this.bossPreStunTimer = 4.2;
        this.triggerBossGroundSlam('root_wave', false);
        this.setBossAlert('Root Quake! Press [SPACE] to Jump Vines!', 'jump', 2.6);
        break;
      }
      case 'autumn': {
        this.bossPreStunHasJump = true;
        this.bossPreStunTimer = 3.8;
        this.triggerBossGroundSlam('shockwave', false);
        this.setBossAlert('Final Ground Slam! Jump [SPACE]!', 'jump', 2.4);
        break;
      }
      case 'sakura': {
        this.bossPreStunTimer = 8.5;
        this.spawnFlowerBudProjectile(baseSpeed, false);
        this.bossPreStunQueue.push({
          delay: 1.05,
          action: () => this.spawnFlowerBudProjectile(baseSpeed, false),
        });
        this.setBossAlert('Blossom Finale! Match Both Blooming Buds!', 'sakura', 2.8);
        break;
      }
      case 'frost': {
        this.bossPreStunTimer = 11.5;
        this.spawnIcicleProjectile(baseSpeed * 1.15, false);
        this.setBossAlert('Glacial Hail! Mash [SPACE] When Frozen!', 'frost', 2.8);
        break;
      }
      case 'volcanic': {
        this.bossPreStunTimer = 8.5;
        this.spawnFireballProjectile(baseSpeed, false);
        this.bossPreStunQueue.push({
          delay: 0.95,
          action: () => this.spawnFireballProjectile(baseSpeed, false),
        });
        this.setBossAlert('Magma Eruption! Align CIRCLE for Twin Fireballs!', 'fire', 2.8);
        break;
      }
      case 'azure': {
        this.bossPreStunTimer = 12.0;
        for (let s = 0; s < 5; s++) {
          this.bossPreStunQueue.push({
            delay: s * 0.72,
            action: () => this.spawnSharkProjectile(baseSpeed * 1.25, false),
          });
        }
        this.setBossAlert('5-Shark Volley! Click [E] at [!] to Deflect!', 'azure', 3.4);
        break;
      }
      case 'mycelium': {
        this.bossPreStunTimer = 8.5;
        this.bossControlsReversed = true;
        this.bossReverseTimer = 4.8;
        this.bossPreStunQueue.push(
          {
            delay: 0.15,
            action: () =>
              this.spawnStandardBossShape({ speed: baseSpeed, sporeHidden: true }),
          },
          {
            delay: 1.35,
            action: () =>
              this.spawnStandardBossShape({ speed: baseSpeed, sporeHidden: true }),
          },
        );
        this.setBossAlert('Spore Mirage! Controls Reversed—Watch the Cloud!', 'spore', 3.0);
        break;
      }
      case 'sunstone': {
        this.bossPreStunHasJump = true;
        this.bossPreStunTimer = 4.2;
        this.triggerBossTailWhip(false);
        this.setBossAlert('Serpent Tail Whip! Press [SPACE] to Jump', 'jump', 2.6);
        break;
      }
      case 'cloudhaven': {
        this.bossPreStunTimer = 8.5;
        this.bossLightningFlashTimer = 0.45;
        this.lightningBoltMesh.visible = true;
        this.audio.playLightning();
        this.bossPreStunQueue.push(
          {
            delay: 0.1,
            action: () =>
              this.spawnStandardBossShape({ speed: baseSpeed * 1.12, electric: true }),
          },
          {
            delay: 1.05,
            action: () =>
              this.spawnStandardBossShape({ speed: baseSpeed * 1.12, electric: true }),
          },
        );
        this.setBossAlert('Lightning Tempest! Electric Surge (2 Hearts on Miss)!', 'electric', 2.8);
        break;
      }
      case 'prism': {
        this.bossPreStunTimer = 9.5;
        this.spawnHydraOrbProjectile(baseSpeed, false);
        this.setBossAlert('Hydra Crystal! Splits into 3 Sequential Shapes', 'hydra', 2.9);
        break;
      }
      case 'olympus': {
        this.bossPreStunTimer = 9.5;
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: k * 0.85,
            action: () => this.spawnSpearProjectile(baseSpeed),
          });
        }
        this.setBossAlert('Olympic Spear Volley! Click [E] at [!] to Deflect!', 'electric', 3.0);
        break;
      }
      case 'crimson': {
        this.bossPreStunHasJump = true;
        this.bossPreStunTimer = 5.5;
        this.releaseCrimsonSlashHazard();
        this.bossPreStunQueue.push({
          delay: 1.05,
          action: () => this.releaseCrimsonSlashHazard(),
        });
        this.setBossAlert('Crimson Iaido Slash! Jump [SPACE] Over Waves!', 'jump', 2.9);
        break;
      }
      case 'tidal': {
        this.bossPreStunHasJump = true;
        this.bossPreStunTimer = 5.2;
        if (!this.stoneFrozen) {
          this.targetSteps += Math.random() < 0.5 ? 1 : -1;
          this.spawnBurst(0, 0.5, 0, 0x22d3ee, 16, 1.2);
          this.audio.playTurn('right');
        }
        this.bossPreStunQueue.push({
          delay: 0.55,
          action: () => this.releaseTidalWaveHazard(),
        });
        this.setBossAlert('Maelstrom Anchor! Stone Shifted—Jump [SPACE]!', 'azure', 2.9);
        break;
      }
      case 'clockwork': {
        this.bossPreStunTimer = 9.5;
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: k * 0.85,
            action: () => this.spawnGearProjectile(baseSpeed),
          });
        }
        this.setBossAlert('Chrono Saw-Gears! Click [E] at [!] to Deflect!', 'jump', 3.0);
        break;
      }
      case 'twilight': {
        this.bossPreStunTimer = 9.0;
        this.setBossAlert('Twilight Morph! Watch Blocks Shift Close-Up!', 'spore', 3.0);
        this.bossPreStunQueue.push(
          {
            delay: 0.15,
            action: () =>
              this.spawnStandardBossShape({
                speed: baseSpeed * 1.05,
                barrageStyle: 'twilightMorph',
                twilightMorph: true,
              }),
          },
          {
            delay: 1.25,
            action: () =>
              this.spawnStandardBossShape({
                speed: baseSpeed * 1.05,
                barrageStyle: 'twilightMorph',
                twilightMorph: true,
              }),
          },
          {
            delay: 2.35,
            action: () =>
              this.spawnStandardBossShape({
                speed: baseSpeed * 1.05,
                barrageStyle: 'twilightMorph',
                twilightMorph: true,
              }),
          },
        );
        break;
      }
      case 'shipwreck': {
        this.bossPreStunTimer = 10.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('anchor_swing', 9.4, 0x5eead4);
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: 0.8 + k * 0.85,
            action: () => this.spawnCustomParryProjectile('cannonball', baseSpeed, 0x5eead4),
          });
        }
        this.setBossAlert('Ghost Broadside! Jump [SPACE] & Click [E] to Deflect!', 'azure', 3.2);
        break;
      }
      case 'checkmate': {
        this.bossPreStunTimer = 7.0;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('rook_charge', 10.2, 0x6366f1);
        this.bossPreStunQueue.push({
          delay: 1.15,
          action: () => this.releaseCustomHazard('rook_charge', 10.8, 0x6366f1),
        });
        this.setBossAlert('Royal Checkmate! Jump Rook Charge [SPACE]!', 'electric', 3.0);
        break;
      }
      case 'wonderpark': {
        this.bossPreStunTimer = 9.5;
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: 0.2 + k * 0.85,
            action: () => this.spawnCustomParryProjectile('firecracker', baseSpeed * 1.06, 0xf43f5e),
          });
        }
        this.setBossAlert('Coaster Rush! Click [E] to Deflect Firecrackers!', 'jump', 3.0);
        break;
      }
      case 'fossil': {
        this.bossPreStunTimer = 9.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('fossil_skull', 9.2, 0xf59e0b);
        this.bossPreStunQueue.push(
          { delay: 0.95, action: () => this.spawnCustomParryProjectile('bone', baseSpeed, 0xfde047) },
          { delay: 1.85, action: () => this.spawnCustomParryProjectile('bone', baseSpeed, 0xfde047) },
        );
        this.setBossAlert('Jurassic Tremor! Jump Skull [SPACE] & Deflect Bones [E]!', 'jump', 3.1);
        break;
      }
      case 'reelworld': {
        this.bossPreStunTimer = 8.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('film_strip', 9.8, 0xfacc15);
        this.bossPreStunQueue.push(
          { delay: 0.95, action: () => this.releaseCustomHazard('film_strip', 10.2, 0xfacc15) },
          {
            delay: 1.75,
            action: () =>
              this.spawnStandardBossShape({
                speed: baseSpeed * 1.08,
                barrageStyle: 'filmStutter',
              }),
          },
        );
        this.setBossAlert('Director Cut! Jump Film Reels [SPACE]!', 'spore', 3.0);
        break;
      }
      case 'melody': {
        this.bossPreStunTimer = 9.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('soundwave', 9.6, 0xec4899);
        this.bossPreStunQueue.push(
          { delay: 0.95, action: () => this.spawnCustomParryProjectile('tuning_fork', baseSpeed, 0xf472b6) },
          { delay: 1.85, action: () => this.spawnCustomParryProjectile('tuning_fork', baseSpeed, 0xf472b6) },
        );
        this.setBossAlert('Harmonic Crescendo! Jump [SPACE] & Deflect Forks [E]!', 'sakura', 3.0);
        break;
      }
      case 'crown': {
        this.bossPreStunTimer = 10.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('royal_crest', 9.8, 0xfacc15);
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: 0.85 + k * 0.82,
            action: () => this.spawnCustomParryProjectile('halberd', baseSpeed, 0xfacc15),
          });
        }
        this.setBossAlert('Imperial Phalanx! Click [E] at [!] to Deflect Halberds!', 'electric', 3.2);
        break;
      }
      case 'builders': {
        this.bossPreStunTimer = 9.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('ibeam', 9.5, 0xf97316);
        this.bossPreStunQueue.push(
          { delay: 0.95, action: () => this.spawnCustomParryProjectile('wrecking_ball', baseSpeed, 0xf59e0b) },
          { delay: 1.8, action: () => this.spawnCustomParryProjectile('wrecking_ball', baseSpeed, 0xf59e0b) },
          { delay: 2.55, action: () => this.releaseCustomHazard('ibeam', 10.0, 0xf97316) },
        );
        this.setBossAlert('Wrecking Demolition! Jump [SPACE] & Deflect Wrecking Balls [E]!', 'jump', 3.2);
        break;
      }
      case 'starwatch': {
        this.bossPreStunTimer = 10.5;
        for (let k = 0; k < 4; k++) {
          this.bossPreStunQueue.push({
            delay: 0.2 + k * 0.78,
            action: () => this.spawnCustomParryProjectile('comet', baseSpeed * 1.08, 0x38bdf8),
          });
        }
        this.setBossAlert('Comet Meteor Shower! Click [E] at [!] to Deflect!', 'frost', 3.2);
        break;
      }
      case 'paperfold': {
        this.bossPreStunTimer = 9.8;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('paper_fan', 9.6, 0xf43f5e);
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: 0.85 + k * 0.8,
            action: () => this.spawnCustomParryProjectile('shuriken', baseSpeed * 1.05, 0xf43f5e),
          });
        }
        this.setBossAlert('Origami Storm! Jump Fan [SPACE] & Deflect Shuriken [E]!', 'jump', 3.1);
        break;
      }
      case 'skyport': {
        this.bossPreStunTimer = 10.2;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('sonic_boom', 10.6, 0x38bdf8);
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: 0.8 + k * 0.82,
            action: () => this.spawnCustomParryProjectile('missile', baseSpeed * 1.08, 0x38bdf8),
          });
        }
        this.setBossAlert('Jetstream Sonic Boom! Jump [SPACE] & Deflect Missiles [E]!', 'azure', 3.2);
        break;
      }
      case 'circus': {
        this.bossPreStunTimer = 10.0;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('fire_hoop', 9.8, 0xf97316);
        this.bossPreStunQueue.push(
          { delay: 0.9, action: () => this.spawnCustomParryProjectile('bowling_pin', baseSpeed * 1.05, 0xf43f5e) },
          { delay: 1.7, action: () => this.spawnCustomParryProjectile('bowling_pin', baseSpeed * 1.05, 0xf43f5e) },
          { delay: 2.5, action: () => this.releaseCustomHazard('fire_hoop', 10.4, 0xf97316) },
        );
        this.setBossAlert('Big-Top Acrobatics! Jump Fire Hoops [SPACE] & Deflect [E]!', 'fire', 3.2);
        break;
      }
      case 'mall': {
        this.bossPreStunTimer = 9.5;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('laser_scan', 10.2, 0xec4899);
        this.bossPreStunQueue.push(
          { delay: 0.85, action: () => this.spawnCustomParryProjectile('drone', baseSpeed * 1.08, 0x22d3ee) },
          { delay: 1.7, action: () => this.spawnCustomParryProjectile('drone', baseSpeed * 1.08, 0x22d3ee) },
          { delay: 2.45, action: () => this.releaseCustomHazard('laser_scan', 10.6, 0xec4899) },
        );
        this.setBossAlert('Neon Flash Sale! Jump Lasers [SPACE] & Deflect Drones [E]!', 'electric', 3.1);
        break;
      }
      case 'armada': {
        this.bossPreStunTimer = 10.8;
        this.bossPreStunHasJump = true;
        this.releaseCustomHazard('flak_wave', 9.8, 0xf97316);
        for (let k = 0; k < 3; k++) {
          this.bossPreStunQueue.push({
            delay: 0.85 + k * 0.82,
            action: () => this.spawnCustomParryProjectile('torpedo', baseSpeed * 1.08, 0xf97316),
          });
        }
        this.setBossAlert('Sky Armada Broadside! Jump [SPACE] & Deflect Torpedoes [E]!', 'azure', 3.3);
        break;
      }
      case 'museum': {
        this.bossPreStunTimer = 11.8;
        this.bossPreStunHasJump = true;
        this.setBossAlert('Grand Exhibition! Jump Marble Seal [SPACE] & Deflect Obelisks [E]!', 'hydra', 3.4);
        this.releaseCustomHazard('marble_seal', 10.2, 0xfacc15);
        this.bossPreStunQueue.push(
          { delay: 0.85, action: () => this.spawnCustomParryProjectile('obelisk', baseSpeed * 1.1, 0xfacc15) },
          { delay: 1.65, action: () => this.spawnCustomParryProjectile('obelisk', baseSpeed * 1.1, 0xfacc15) },
          {
            delay: 2.4,
            action: () =>
              this.spawnStandardBossShape({
                speed: baseSpeed * 1.08,
                barrageStyle: 'museumSpotlight',
              }),
          },
          { delay: 3.15, action: () => this.releaseCustomHazard('marble_seal', 10.8, 0xfacc15) },
        );
        break;
      }
    }
  }

  private enterBossStunState(): void {
    this.clearGroundHazards();
    this.bossPreStunActive = false;
    this.bossPreStunTimer = 0;
    this.bossPreStunQueue.length = 0;
    this.bossPreStunHasJump = false;
    this.bossSlamHazardKind = 'shockwave';
    this.bossControlsReversed = false;
    this.bossReverseTimer = 0;
    this.mirageRingMesh.visible = false;
    this.sporeCloudGroup.visible = false;
    this.stoneFrozen = false;
    this.thawProgress = 0;
    this.iceCageMesh.visible = false;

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
    const candidates = CLASSIC_SHAPE_ORDER.filter((s) => s !== currentFacing);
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
    this.resetBossMechanicStates();
    this.restoreIslandFromUnderwater();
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
      if (!this.defeatedBosses.includes(this.activeIsland)) {
        this.defeatedBosses = [...this.defeatedBosses, this.activeIsland];
        this.saveStringArray(DEFEATED_BOSSES_KEY, this.defeatedBosses);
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
        this.achievementStats.bossesDefeated += 1;
        if (this.hearts >= this.getActiveMaxHearts()) {
          this.achievementStats.flawlessBosses += 1;
        }
      }
    }
    if (firstTimeClear && levelSpec.chestBonus > 0) {
      this.achievementStats.totalGemsEarned += levelSpec.chestBonus;
    }
    this.saveAchievementStats();
    this.recordMissionProgress('run_coins', this.runCoins, 'max');

    // Celebratory golden & cyan burst around the monolith
    this.spawnBurst(0, HOLE_CENTER_Y + 0.8, 0, 0xfacc15, 24, 1.5);
    this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0x38bdf8, 20, 1.4);
    this.audio.setMusicMode('menu');
    if (!this.defeatVictoryPlayed) {
      this.audio.playVictory();
    }
    this.defeatVictoryPlayed = false;
    this.pushHud(true);
  }

  private completeMinigame(): void {
    this.phase = 'victory';
    this.clearProjectiles();
    this.clearCounterShot();
    this.comboHaloMesh.visible = false;

    const branch = this.minigameNode ?? 5;
    const prevCleared = this.completedMinigamesByIsland[this.activeIsland] ?? [];
    const firstClear = !prevCleared.includes(branch);
    if (firstClear) {
      this.completedMinigamesByIsland[this.activeIsland] = [
        ...prevCleared,
        branch,
      ].sort((a, b) => a - b);
      this.saveCompletedMinigames();
    }

    const bonus = firstClear ? (branch === 10 ? 40 : 25) : 15;
    this.bonusChestCoins = bonus;
    this.coins += bonus;
    this.runCoins += bonus;
    this.achievementStats.totalGemsEarned += bonus;
    this.achievementStats.minigamesCleared += 1;
    this.saveNumber(COINS_KEY, this.coins);
    this.saveAchievementStats();
    this.recordMissionProgress('run_coins', this.runCoins, 'max');

    this.spawnBurst(0, HOLE_CENTER_Y + 0.8, 0, 0xec4899, 26, 1.6);
    this.spawnBurst(0, HOLE_CENTER_Y + 0.5, 0, 0x22d3ee, 24, 1.5);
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
    this.achievementStats.totalMatches += 1;
    this.achievementStats.totalGemsEarned += coinsEarned;
    if (this.streak > this.achievementStats.maxStreakEver) {
      this.achievementStats.maxStreakEver = this.streak;
    }
    if (this.mode === 'endless' && this.score > this.achievementStats.endlessBestScore) {
      this.achievementStats.endlessBestScore = this.score;
    }
    this.saveNumber(COINS_KEY, this.coins);
    this.saveAchievementStats();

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
    this.triggerHaptic(mult > prevMult ? [14, 24, 18] : 10);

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

    // Boss Battle Barrage Progress -> Trigger Boss Pre-Stun Signature Ability before Stun
    if (this.isBossArenaActive() && this.bossState === 'attacking') {
      if (!this.bossPreStunActive) {
        this.bossBarrageCleared += 1;
        if (this.bossBarrageCleared >= this.bossBarrageTotal) {
          this.triggerBossPreStunAbility();
          this.pushHud(true);
          return;
        }
      }
    }

    // Check Progressive Level 1..14 Completion (minigame ends when the song finishes)
    if (
      !this.isMinigame &&
      this.mode === 'progressive' &&
      !this.isBossLevelSelected()
    ) {
      const levelSpec = getLevelSpec(this.activeIsland, this.activeLevel);
      if (levelSpec.targetScore !== null && this.score >= levelSpec.targetScore) {
        this.completeCurrentLevel();
        return;
      }
    }

    // Always trigger the successful match clip in standard modes, muted in rhythm minigames so music stays clean;
    // in rhythm minigames, shift neon background color on every successful shape fit too
    if (this.isMinigame) {
      this.minigameColorIndex = (this.minigameColorIndex + 1) % NEON_THEMES.length;
      const fitTheme = NEON_THEMES[this.minigameColorIndex];
      this.comboRingMat.color.setHex(fitTheme.coreHex);
      this.applyMinigameNeonVisual(this.minigameColorIndex, 1.15);
    } else {
      this.audio.playFit(this.streak, side);
      if (mult > prevMult) {
        this.audio.playTierUp(mult);
      } else if (this.streak > 0 && this.streak % 10 === 0) {
        this.audio.playMilestone();
      } else if (mult >= 2) {
        this.audio.playCombo(mult, this.streak);
      }
    }

    this.pushHud(true);
  }

  private handleMismatchImpact(
    type: ShapeType,
    side: AttackSide,
    heartDamage = 1,
  ): void {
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
      this.triggerHaptic(18);
      this.pushHud(true);
      return;
    }

    if (this.isTutorialUnlimitedHearts()) {
      this.streak = 0;
      this.lastPoints = 0;
      this.hitstopTimer = 0.045;
      this.shakeIntensity = 0.24;
      this.damageFlash = 0.85;
      this.damagePulseSeq += 1;
      this.stonePulse = -0.055;
      this.comboHaloMesh.visible = false;
      this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, spec.color, 14, 1.1);
      this.spawnBurst(hitX, HOLE_CENTER_Y, hitZ, 0xef4444, 8, 0.9);
      this.audio.playHit();
      this.triggerHaptic([24, 30, 24]);
      this.pushHud(true);
      return;
    }

    this.hearts = Math.max(0, this.hearts - heartDamage);
    this.streak = 0;
    this.lastPoints = 0;

    this.hitstopTimer = 0.055;
    this.shakeIntensity = heartDamage >= 2 ? 0.5 : 0.34;
    this.damageFlash = 1.0;
    this.damagePulseSeq += 1;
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
      this.resetBossMechanicStates();
      this.titanRig.stunIndicatorGroup.visible = false;
      this.triggerStoneShatter();
      this.shakeIntensity = 0.56;
      this.audio.setMusicMode('gameover');
      this.audio.playGameOver();
      this.triggerHaptic([50, 40, 80]);
    } else {
      this.audio.playHit();
      this.triggerHaptic([28, 35, 28]);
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

  private triggerCutsceneShockwave(
    x: number,
    y: number,
    z: number,
    colorHex: number,
    maxLife = 0.95,
  ): void {
    this.cutsceneRingLife = 0.001;
    this.cutsceneRingMaxLife = maxLife;
    this.cutsceneShockRingA.position.set(x, y, z);
    this.cutsceneShockRingB.position.set(x, y + 0.04, z);
    this.cutsceneShockRingA.scale.setScalar(0.5);
    this.cutsceneShockRingB.scale.setScalar(0.4);
    this.cutsceneShockRingAMat.color.setHex(colorHex);
    this.cutsceneShockRingBMat.color.setHex(0xfef08a);
    this.cutsceneShockRingAMat.opacity = 0.92;
    this.cutsceneShockRingBMat.opacity = 0.82;
    this.cutsceneShockRingA.visible = true;
    this.cutsceneShockRingB.visible = true;
  }

  private updateCutsceneVfx(dt: number): void {
    if (this.cutsceneRingLife <= 0) return;
    this.cutsceneRingLife += dt;
    const p = Math.min(1, this.cutsceneRingLife / this.cutsceneRingMaxLife);
    const ease = 1 - Math.pow(1 - p, 2.2);
    this.cutsceneShockRingA.scale.setScalar(0.6 + ease * 11.5);
    this.cutsceneShockRingB.scale.setScalar(0.4 + Math.max(0, ease - 0.08) * 14.0);
    this.cutsceneShockRingAMat.opacity = Math.max(0, (1 - p) * 0.92);
    this.cutsceneShockRingBMat.opacity = Math.max(0, (1 - p) * 0.78);
    if (p >= 1) {
      this.cutsceneRingLife = 0;
      this.cutsceneShockRingA.visible = false;
      this.cutsceneShockRingB.visible = false;
    }
  }

  private updateCameraRig(dt: number, elapsed: number): void {
    const isMenu = this.phase === 'title' || this.phase === 'victory';
    const inBossArena = this.isBossArenaActive();
    const isCutscene =
      this.phase === 'boss_cutscene' || this.phase === 'boss_defeat_cutscene';

    let targetPos = isMenu
      ? this.menuCamPos
      : inBossArena
        ? this.bossCamPos
        : this.playCamPos;
    let targetLook = isMenu
      ? this.menuLookTarget
      : inBossArena
        ? this.bossLookTarget
        : this.playLookTarget;
    let targetFov = inBossArena ? this.bossFov : this.baseFov;

    if (this.phase === 'boss_cutscene') {
      const t = Math.min(1, this.cutsceneTimer / this.cutsceneDuration);
      if (t < 0.24) {
        const s = t / 0.24;
        const e = s * s * (3 - 2 * s);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(-4.6, 4.2, e),
          THREE.MathUtils.lerp(2.2, 3.1, e),
          THREE.MathUtils.lerp(4.6, -4.8, e),
        );
        this.cutsceneLookTarget.set(0, THREE.MathUtils.lerp(1.2, 1.0, e), BOSS_Z + 1.2);
        targetFov = THREE.MathUtils.lerp(this.baseFov, 56, e);
      } else if (t < 0.6) {
        const s = (t - 0.24) / 0.36;
        const e = s * s * (3 - 2 * s);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(4.2, -3.5, e),
          THREE.MathUtils.lerp(2.1, 2.8, e),
          THREE.MathUtils.lerp(BOSS_Z + 7.2, BOSS_Z + 6.4, e),
        );
        this.cutsceneLookTarget.set(0, THREE.MathUtils.lerp(2.0, 2.9, e), BOSS_Z);
        targetFov = 37;
      } else if (t < 0.8) {
        const s = (t - 0.6) / 0.2;
        const e = s * s * (3 - 2 * s);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(-3.5, 6.2, e),
          THREE.MathUtils.lerp(2.8, 4.8, e),
          THREE.MathUtils.lerp(BOSS_Z + 6.4, BOSS_Z + 9.2, e),
        );
        this.cutsceneLookTarget.set(0, THREE.MathUtils.lerp(2.9, 2.4, e), BOSS_Z);
        targetFov = THREE.MathUtils.lerp(37, 45, e);
      } else {
        const s = (t - 0.8) / 0.2;
        const e = s * s * (3 - 2 * s);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(6.2, this.bossCamPos.x, e),
          THREE.MathUtils.lerp(4.8, this.bossCamPos.y, e),
          THREE.MathUtils.lerp(BOSS_Z + 9.2, this.bossCamPos.z, e),
        );
        this.cutsceneLookTarget.set(
          THREE.MathUtils.lerp(0, this.bossLookTarget.x, e),
          THREE.MathUtils.lerp(2.4, this.bossLookTarget.y, e),
          THREE.MathUtils.lerp(BOSS_Z, this.bossLookTarget.z, e),
        );
        targetFov = THREE.MathUtils.lerp(45, this.bossFov, e);
      }
      targetPos = this.cutsceneCamPos;
      targetLook = this.cutsceneLookTarget;
    } else if (this.phase === 'boss_defeat_cutscene') {
      const d = Math.min(1, this.bossDefeatTimer / this.bossDefeatDuration);
      if (d < 0.3) {
        const s = d / 0.3;
        const e = 1 - Math.pow(1 - s, 2);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(8.6, -3.6, e),
          THREE.MathUtils.lerp(4.8, 2.7, e),
          THREE.MathUtils.lerp(-6.2, BOSS_Z + 6.8, e),
        );
        this.cutsceneLookTarget.set(0, 2.45, BOSS_Z);
        targetFov = THREE.MathUtils.lerp(47, 36, e);
      } else if (d < 0.62) {
        const s = (d - 0.3) / 0.32;
        const e = s * s * (3 - 2 * s);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(-3.6, 4.5, e),
          THREE.MathUtils.lerp(2.7, 4.5, e),
          THREE.MathUtils.lerp(BOSS_Z + 6.8, BOSS_Z + 9.4, e),
        );
        this.cutsceneLookTarget.set(
          0,
          THREE.MathUtils.lerp(2.45, 2.3, e),
          THREE.MathUtils.lerp(BOSS_Z, BOSS_GATE_Z, e),
        );
        targetFov = THREE.MathUtils.lerp(36, 44, e);
      } else {
        const s = (d - 0.62) / 0.38;
        const e = s * s * (3 - 2 * s);
        this.cutsceneCamPos.set(
          THREE.MathUtils.lerp(4.5, this.menuCamPos.x, e),
          THREE.MathUtils.lerp(4.5, this.menuCamPos.y, e),
          THREE.MathUtils.lerp(BOSS_Z + 9.4, this.menuCamPos.z, e),
        );
        this.cutsceneLookTarget.set(
          0,
          THREE.MathUtils.lerp(2.3, this.menuLookTarget.y, e),
          THREE.MathUtils.lerp(BOSS_GATE_Z, -2.2, e),
        );
        targetFov = THREE.MathUtils.lerp(44, this.baseFov, e);
      }
      targetPos = this.cutsceneCamPos;
      targetLook = this.cutsceneLookTarget;
    }

    const menuDriftX = isMenu ? Math.sin(elapsed * 0.35) * 0.45 : 0;
    const menuDriftY = isMenu ? Math.cos(elapsed * 0.28) * 0.14 : 0;
    const camDamp = isCutscene ? 9.5 : 4.8;
    const lookDamp = isCutscene ? 10.5 : 5.2;

    this.currentCamPos.x = THREE.MathUtils.damp(
      this.currentCamPos.x,
      targetPos.x + menuDriftX,
      camDamp,
      dt,
    );
    this.currentCamPos.y = THREE.MathUtils.damp(
      this.currentCamPos.y,
      targetPos.y + menuDriftY,
      camDamp,
      dt,
    );
    this.currentCamPos.z = THREE.MathUtils.damp(
      this.currentCamPos.z,
      targetPos.z,
      camDamp,
      dt,
    );

    this.lookTarget.x = THREE.MathUtils.damp(
      this.lookTarget.x,
      targetLook.x,
      lookDamp,
      dt,
    );
    this.lookTarget.y = THREE.MathUtils.damp(
      this.lookTarget.y,
      targetLook.y,
      lookDamp,
      dt,
    );
    this.lookTarget.z = THREE.MathUtils.damp(
      this.lookTarget.z,
      targetLook.z,
      lookDamp,
      dt,
    );

    if (this.bossEnrageFovBoost > 0.01) {
      this.bossEnrageFovBoost = THREE.MathUtils.damp(this.bossEnrageFovBoost, 0, 7.5, dt);
      if (!isCutscene) {
        targetFov = Math.max(36, targetFov - this.bossEnrageFovBoost);
      }
    }

    if (Math.abs(this.camera.fov - targetFov) > 0.01) {
      this.camera.fov = THREE.MathUtils.damp(
        this.camera.fov,
        targetFov,
        isCutscene ? 8.5 : 4.8,
        dt,
      );
      this.camera.updateProjectionMatrix();
    }

    this.shakeIntensity = THREE.MathUtils.damp(this.shakeIntensity, 0, 14, dt);
    if (this.settings.screenShake && this.shakeIntensity > 0.002) {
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
    this.clearGroundHazards();
    this.disposeCurrentIslandScenery();
    if (this.activeAccessoryRig) {
      this.accessoryAnchor.remove(this.activeAccessoryRig.group);
      this.activeAccessoryRig.dispose();
      this.activeAccessoryRig = null;
    }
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
