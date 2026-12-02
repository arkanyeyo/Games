export type ShapeCategory = 'classic' | 'polygon' | 'quadrilateral' | 'organic';

import { GameSettings } from './settings';

export type ShapeType =
  | 'triangle'
  | 'square'
  | 'circle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'star'
  | 'cross'
  | 'trapezoid'
  | 'parallelogram'
  | 'kite'
  | 'chevron'
  | 'heart'
  | 'crescent'
  | 'leaf'
  | 'clover'
  | 'droplet'
  | 'blob';

export type GamePhase =
  | 'title'
  | 'boss_cutscene'
  | 'boss_defeat_cutscene'
  | 'playing'
  | 'paused'
  | 'gameover'
  | 'victory';

export type GameMode = 'progressive' | 'endless';

export type BossState =
  | 'none'
  | 'attacking'
  | 'stunned'
  | 'countering'
  | 'recovering'
  | 'defeated';

export type StoneSkinId =
  | 'limestone'
  | 'obsidian'
  | 'jade'
  | 'sandstone'
  | 'amethyst'
  | 'gold'
  | 'marble'
  | 'cobalt'
  | 'bronze'
  | 'ruby'
  | 'glacier'
  | 'neonite';

export type StoneAccessoryId =
  | 'none'
  | 'duck'
  | 'crystal'
  | 'tophat'
  | 'crown'
  | 'halo'
  | 'sprout'
  | 'viking'
  | 'wizard'
  | 'headphones'
  | 'cat_ears'
  | 'pirate'
  | 'propeller'
  | 'chef'
  | 'samurai';

export type IslandId =
  | 'meadow'
  | 'autumn'
  | 'sakura'
  | 'frost'
  | 'volcanic'
  | 'azure'
  | 'mycelium'
  | 'sunstone'
  | 'cloudhaven'
  | 'prism'
  | 'olympus'
  | 'crimson'
  | 'tidal'
  | 'clockwork'
  | 'twilight'
  | 'shipwreck'
  | 'checkmate'
  | 'wonderpark'
  | 'fossil'
  | 'reelworld'
  | 'melody'
  | 'crown'
  | 'builders'
  | 'starwatch'
  | 'paperfold'
  | 'skyport'
  | 'circus'
  | 'mall'
  | 'armada'
  | 'museum';

export type PowerupType =
  | 'shield'
  | 'doubleCoins'
  | 'slowTime'
  | 'shatter'
  | 'heartSurge'
  | 'focusSurge'
  | 'gemMagnet';

export type PowerupCounts = Record<PowerupType, number>;

export interface ActivePowerupTimers {
  shieldSec: number;
  doubleCoinsSec: number;
  slowTimeSec: number;
}

export type DailyMissionKind =
  | 'clear_levels'
  | 'run_coins'
  | 'match_shapes'
  | 'combo_streak'
  | 'defeat_boss'
  | 'use_powerups';

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  kind: DailyMissionKind;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
}

export type AchievementKind =
  | 'clear_levels'
  | 'total_gems'
  | 'max_streak'
  | 'defeat_bosses'
  | 'unlock_skins'
  | 'play_minigames'
  | 'total_matches'
  | 'unlock_islands'
  | 'use_powerups'
  | 'endless_score'
  | 'flawless_boss';

export interface AchievementView {
  id: string;
  title: string;
  description: string;
  kind: AchievementKind;
  target: number;
  progress: number;
  rewardCoins: number;
  unlocked: boolean;
  claimed: boolean;
}

export const MAX_HEARTS = 5;
export const BOSS_MAX_HEARTS = 10;
export const LEVELS_PER_ISLAND = 15;
export const TOTAL_LEVELS = 450;

export const CLASSIC_SHAPE_ORDER: readonly [
  ShapeType,
  ShapeType,
  ShapeType,
  ShapeType,
] = ['triangle', 'square', 'circle', 'diamond'] as const;

export const SHAPE_ORDER = CLASSIC_SHAPE_ORDER;

export const POLYGON_SHAPES: readonly ShapeType[] = [
  'pentagon',
  'hexagon',
  'octagon',
  'star',
  'cross',
] as const;

export const QUADRILATERAL_SHAPES: readonly ShapeType[] = [
  'trapezoid',
  'parallelogram',
  'kite',
  'chevron',
] as const;

export const ORGANIC_SHAPES: readonly ShapeType[] = [
  'heart',
  'crescent',
  'leaf',
  'clover',
  'droplet',
  'blob',
] as const;

export const ALL_SHAPE_TYPES: readonly ShapeType[] = [
  ...CLASSIC_SHAPE_ORDER,
  ...POLYGON_SHAPES,
  ...QUADRILATERAL_SHAPES,
  ...ORGANIC_SHAPES,
] as const;

export interface ShapeSpec {
  type: ShapeType;
  category: ShapeCategory;
  label: string;
  hex: string;
  color: number;
  emissive: number;
  rimColor: number;
}

export const SHAPE_SPECS: Record<ShapeType, ShapeSpec> = {
  triangle: {
    type: 'triangle',
    category: 'classic',
    label: 'Triangle',
    hex: '#F59E0B',
    color: 0xf59e0b,
    emissive: 0xd97706,
    rimColor: 0xfcd34d,
  },
  square: {
    type: 'square',
    category: 'classic',
    label: 'Square',
    hex: '#22C55E',
    color: 0x4ade80,
    emissive: 0x16a34a,
    rimColor: 0x86efac,
  },
  circle: {
    type: 'circle',
    category: 'classic',
    label: 'Circle',
    hex: '#06B6D4',
    color: 0x22d3ee,
    emissive: 0x0891b2,
    rimColor: 0x67e8f9,
  },
  diamond: {
    type: 'diamond',
    category: 'classic',
    label: 'Diamond',
    hex: '#EF4444',
    color: 0xef4444,
    emissive: 0xdc2626,
    rimColor: 0xfca5a5,
  },
  pentagon: {
    type: 'pentagon',
    category: 'polygon',
    label: 'Pentagon',
    hex: '#EC4899',
    color: 0xec4899,
    emissive: 0xbe185d,
    rimColor: 0xf9a8d4,
  },
  hexagon: {
    type: 'hexagon',
    category: 'polygon',
    label: 'Hexagon',
    hex: '#8B5CF6',
    color: 0x8b5cf6,
    emissive: 0x6d28d9,
    rimColor: 0xc4b5fd,
  },
  octagon: {
    type: 'octagon',
    category: 'polygon',
    label: 'Octagon',
    hex: '#3B82F6',
    color: 0x3b82f6,
    emissive: 0x1d4ed8,
    rimColor: 0x93c5fd,
  },
  star: {
    type: 'star',
    category: 'polygon',
    label: 'Star',
    hex: '#EAB308',
    color: 0xfacc15,
    emissive: 0xca8a04,
    rimColor: 0xfef08a,
  },
  cross: {
    type: 'cross',
    category: 'polygon',
    label: 'Cross',
    hex: '#10B981',
    color: 0x10b981,
    emissive: 0x047857,
    rimColor: 0x6ee7b7,
  },
  trapezoid: {
    type: 'trapezoid',
    category: 'quadrilateral',
    label: 'Trapezoid',
    hex: '#14B8A6',
    color: 0x14b8a6,
    emissive: 0x0f766e,
    rimColor: 0x5eead4,
  },
  parallelogram: {
    type: 'parallelogram',
    category: 'quadrilateral',
    label: 'Slant Quad',
    hex: '#6366F1',
    color: 0x6366f1,
    emissive: 0x4338ca,
    rimColor: 0xa5b4fc,
  },
  kite: {
    type: 'kite',
    category: 'quadrilateral',
    label: 'Kite',
    hex: '#F43F5E',
    color: 0xf43f5e,
    emissive: 0xbe123c,
    rimColor: 0xfda4af,
  },
  chevron: {
    type: 'chevron',
    category: 'quadrilateral',
    label: 'Chevron',
    hex: '#F97316',
    color: 0xf97316,
    emissive: 0xc2410c,
    rimColor: 0xfdba74,
  },
  heart: {
    type: 'heart',
    category: 'organic',
    label: 'Heart',
    hex: '#FB7185',
    color: 0xfb7185,
    emissive: 0xe11d48,
    rimColor: 0xfecdd3,
  },
  crescent: {
    type: 'crescent',
    category: 'organic',
    label: 'Crescent',
    hex: '#FDE047',
    color: 0xfde047,
    emissive: 0xca8a04,
    rimColor: 0xfef9c3,
  },
  leaf: {
    type: 'leaf',
    category: 'organic',
    label: 'Leaf',
    hex: '#4ADE80',
    color: 0x4ade80,
    emissive: 0x15803d,
    rimColor: 0xbbf7d0,
  },
  clover: {
    type: 'clover',
    category: 'organic',
    label: 'Clover',
    hex: '#C084FC',
    color: 0xc084fc,
    emissive: 0x7e22ce,
    rimColor: 0xe9d5ff,
  },
  droplet: {
    type: 'droplet',
    category: 'organic',
    label: 'Droplet',
    hex: '#38BDF8',
    color: 0x38bdf8,
    emissive: 0x0369a1,
    rimColor: 0xbae6fd,
  },
  blob: {
    type: 'blob',
    category: 'organic',
    label: 'Coral',
    hex: '#FB923C',
    color: 0xfb923c,
    emissive: 0xc2410c,
    rimColor: 0xfed7aa,
  },
};

function pickOne<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Picks 4 distinct random shapes for progressive levels 3..225,
 * guaranteeing variety across polygons, quadrilaterals, and organic shapes.
 */
export function pickRandomFourShapes(): [
  ShapeType,
  ShapeType,
  ShapeType,
  ShapeType,
] {
  const chosen: ShapeType[] = [];
  const tryAdd = (candidate: ShapeType) => {
    if (!chosen.includes(candidate)) {
      chosen.push(candidate);
    }
  };

  // Guarantee at least one from polygon, quadrilateral, and organic categories
  tryAdd(pickOne(POLYGON_SHAPES));
  tryAdd(pickOne(QUADRILATERAL_SHAPES));
  tryAdd(pickOne(ORGANIC_SHAPES));

  // Fill 4th slot from full pool (favoring non-classic shapes 75% of the time)
  const nonClassic = [
    ...POLYGON_SHAPES,
    ...QUADRILATERAL_SHAPES,
    ...ORGANIC_SHAPES,
  ];
  const fourthPool = Math.random() < 0.75 ? nonClassic : ALL_SHAPE_TYPES;
  let guard = 0;
  while (chosen.length < 4 && guard < 40) {
    tryAdd(pickOne(fourthPool));
    guard += 1;
  }

  // Shuffle order so faces vary around the monolith
  for (let i = chosen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = chosen[i];
    chosen[i] = chosen[j];
    chosen[j] = tmp;
  }

  return [chosen[0], chosen[1], chosen[2], chosen[3]];
}

export function getComboMultiplier(streak: number): number {
  if (streak >= 15) return 5;
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export interface DifficultyState {
  level: number;
  speed: number;
  speedScale: number;
  spawnInterval: number;
  telegraphDuration: number;
}

const BASE_SPEED = 1.72;

export function computeDifficultyState(
  score: number,
  streak: number,
  levelOffset = 0,
  islandIndex = 0,
): DifficultyState {
  // Permanent score curve + per-level & per-island progression scaling
  const effectiveScore = Math.max(0, score) + Math.max(0, levelOffset) * 1.25;
  const scoreFactor = 1 - Math.exp(-effectiveScore / 78);
  const streakFactor = 1 - Math.exp(-Math.max(0, streak) / 16);
  const combined = Math.min(1, scoreFactor * 0.62 + streakFactor * 0.38);

  const islandStep = Math.max(0, islandIndex);
  const islandSpeedBonus = islandStep * 0.145;
  const islandSpawnReduction = Math.min(0.45, islandStep * 0.032);

  // Endless mastery tail past score 140
  const endlessBonus = Math.max(0, effectiveScore - 140) * 0.0048;

  const speed = Math.min(
    5.85,
    BASE_SPEED + combined * 2.25 + islandSpeedBonus + endlessBonus,
  );
  const speedScale = Math.round((speed / BASE_SPEED) * 10) / 10;
  const spawnInterval = Math.max(
    0.84,
    2.35 - combined * 0.95 - islandSpawnReduction,
  );
  const telegraphDuration = Math.max(0.18, 0.29 - combined * 0.1);
  const level =
    1 + Math.floor(combined * 7) + islandStep + Math.floor(endlessBonus * 2);

  return {
    level,
    speed,
    speedScale,
    spawnInterval,
    telegraphDuration,
  };
}

export interface HudSnapshot {
  phase: GamePhase;
  mode: GameMode;
  score: number;
  bestScore: number;
  coins: number;
  runCoins: number;
  bonusChestCoins: number;
  hearts: number;
  maxHearts: number;
  isTutorialUnlimitedHearts: boolean;
  streak: number;
  maxStreak: number;
  multiplier: number;
  lastPoints: number;
  speedScale: number;
  difficultyLevel: number;
  leftShape: ShapeType;
  rightShape: ShapeType;
  bossFacingShape: ShapeType;
  activeShapes: [ShapeType, ShapeType, ShapeType, ShapeType];
  nextShape: ShapeType | null;
  turnCount: number;
  activeIsland: IslandId;
  activeLevel: number;
  globalLevel: number;
  unlockedIslands: IslandId[];
  completedIslands: IslandId[];
  defeatedBosses: IslandId[];
  highestLevelByIsland: Record<IslandId, number>;
  completedLevelsByIsland: Record<IslandId, number[]>;
  newlyUnlockedIsland: IslandId | null;
  stageGoal: number | null;
  equippedSkin: StoneSkinId;
  unlockedSkins: StoneSkinId[];
  equippedAccessory: StoneAccessoryId;
  unlockedAccessories: StoneAccessoryId[];
  powerupCounts: PowerupCounts;
  equippedPowerups: [PowerupType, PowerupType, PowerupType];
  activePowerups: ActivePowerupTimers;
  dailyMissions: DailyMission[];
  dailyMissionsDate: string;
  achievements: AchievementView[];
  completedMinigamesByIsland: Record<IslandId, number[]>;
  isMinigame: boolean;
  minigameNode: 5 | 10 | null;
  minigameProgress: number;
  isBossLevel: boolean;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossEnraged: boolean;
  bossState: BossState;
  bossStunShape: ShapeType | null;
  bossStunProgress: number;
  bossBarrageProgress: number;
  cutsceneProgress: number;
  canJump: boolean;
  canHoldShield: boolean;
  isFrozen: boolean;
  thawProgress: number;
  isControlsReversed: boolean;
  isHoldingShield: boolean;
  sharkParryAlert: boolean;
  isUnderwaterBoss: boolean;
  bossAlertText: string | null;
  bossAlertTone:
    | 'info'
    | 'warning'
    | 'danger'
    | 'frost'
    | 'electric'
    | 'underwater'
    | 'jump'
    | 'fire'
    | 'azure'
    | 'spore'
    | 'sakura'
    | 'hydra'
    | 'enrage';
  settings: GameSettings;
  damagePulseSeq: number;
}
