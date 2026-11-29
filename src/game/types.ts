export type ShapeType = 'triangle' | 'square' | 'circle' | 'diamond';

export type GamePhase =
  | 'title'
  | 'boss_cutscene'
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
  | 'gold';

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
  | 'twilight';

export type PowerupType = 'shield' | 'doubleCoins' | 'slowTime';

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

export const MAX_HEARTS = 5;
export const BOSS_MAX_HEARTS = 10;
export const LEVELS_PER_ISLAND = 15;
export const TOTAL_LEVELS = 225;

export const SHAPE_ORDER: readonly ShapeType[] = [
  'triangle',
  'square',
  'circle',
  'diamond',
] as const;

export interface ShapeSpec {
  type: ShapeType;
  label: string;
  hex: string;
  color: number;
  emissive: number;
  rimColor: number;
}

export const SHAPE_SPECS: Record<ShapeType, ShapeSpec> = {
  triangle: {
    type: 'triangle',
    label: 'Triangle',
    hex: '#F59E0B',
    color: 0xf59e0b,
    emissive: 0xd97706,
    rimColor: 0xfcd34d,
  },
  square: {
    type: 'square',
    label: 'Square',
    hex: '#22C55E',
    color: 0x4ade80,
    emissive: 0x16a34a,
    rimColor: 0x86efac,
  },
  circle: {
    type: 'circle',
    label: 'Circle',
    hex: '#06B6D4',
    color: 0x22d3ee,
    emissive: 0x0891b2,
    rimColor: 0x67e8f9,
  },
  diamond: {
    type: 'diamond',
    label: 'Diamond',
    hex: '#EF4444',
    color: 0xef4444,
    emissive: 0xdc2626,
    rimColor: 0xfca5a5,
  },
};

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

const BASE_SPEED = 2.05;

export function computeDifficultyState(
  score: number,
  streak: number,
  levelOffset = 0,
): DifficultyState {
  // Permanent score curve + dynamic streak surge + progressive level pacing
  const effectiveScore = Math.max(0, score) + Math.max(0, levelOffset) * 2.0;
  const scoreFactor = 1 - Math.exp(-effectiveScore / 54);
  const streakFactor = 1 - Math.exp(-Math.max(0, streak) / 14);
  const combined = Math.min(1, scoreFactor * 0.62 + streakFactor * 0.38);

  // Endless mastery tail past score 120
  const endlessBonus = Math.max(0, effectiveScore - 120) * 0.0055;

  const speed = Math.min(6.8, BASE_SPEED + combined * 3.85 + endlessBonus);
  const speedScale = Math.round((speed / BASE_SPEED) * 10) / 10;
  const spawnInterval = Math.max(0.88, 2.15 - combined * 1.12);
  const telegraphDuration = Math.max(0.16, 0.28 - combined * 0.11);
  const level = 1 + Math.floor(combined * 8) + Math.floor(endlessBonus * 2);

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
  nextShape: ShapeType | null;
  turnCount: number;
  activeIsland: IslandId;
  activeLevel: number;
  globalLevel: number;
  unlockedIslands: IslandId[];
  completedIslands: IslandId[];
  highestLevelByIsland: Record<IslandId, number>;
  completedLevelsByIsland: Record<IslandId, number[]>;
  newlyUnlockedIsland: IslandId | null;
  stageGoal: number | null;
  equippedSkin: StoneSkinId;
  unlockedSkins: StoneSkinId[];
  powerupCounts: PowerupCounts;
  activePowerups: ActivePowerupTimers;
  dailyMissions: DailyMission[];
  dailyMissionsDate: string;
  isBossLevel: boolean;
  bossName: string | null;
  bossHp: number;
  bossMaxHp: number;
  bossState: BossState;
  bossStunShape: ShapeType | null;
  bossStunProgress: number;
  bossBarrageProgress: number;
  cutsceneProgress: number;
}
