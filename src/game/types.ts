export type ShapeType = 'triangle' | 'square' | 'circle' | 'diamond';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export const MAX_HEARTS = 5;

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

const BASE_SPEED = 2.45;

export function computeDifficultyState(
  score: number,
  streak: number,
): DifficultyState {
  // Permanent score curve + dynamic streak surge
  const scoreFactor = 1 - Math.exp(-Math.max(0, score) / 52);
  const streakFactor = 1 - Math.exp(-Math.max(0, streak) / 14);
  const combined = Math.min(1, scoreFactor * 0.62 + streakFactor * 0.38);

  // Endless mastery tail past score 120
  const endlessBonus = Math.max(0, score - 120) * 0.008;

  const speed = Math.min(8.2, BASE_SPEED + combined * 4.95 + endlessBonus);
  const speedScale = Math.round((speed / BASE_SPEED) * 10) / 10;
  const spawnInterval = Math.max(0.74, 1.95 - combined * 1.15);
  const telegraphDuration = Math.max(0.13, 0.26 - combined * 0.12);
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
  score: number;
  bestScore: number;
  hearts: number;
  maxHearts: number;
  streak: number;
  maxStreak: number;
  multiplier: number;
  lastPoints: number;
  speedScale: number;
  difficultyLevel: number;
  leftShape: ShapeType;
  rightShape: ShapeType;
  nextShape: ShapeType | null;
  turnCount: number;
}
