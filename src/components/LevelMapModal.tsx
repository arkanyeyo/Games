import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  Music,
  Play,
  Skull,
  Sparkles,
  X,
} from 'lucide-react';
import { getIslandSpec, getLevelSpec, ISLANDS } from '../game/catalog';
import {
  getLocalizedBoss,
  getLocalizedIsland,
  getUiStrings,
} from '../game/i18n';
import {
  HudSnapshot,
  IslandId,
  LEVELS_PER_ISLAND,
  TOTAL_LEVELS,
} from '../game/types';
import { GemCoinIcon } from './ShapeIcons';

interface LevelMapModalProps {
  open: boolean;
  hud: HudSnapshot;
  onClose: () => void;
  onSelectLevel: (islandId: IslandId, level: number, autoStart?: boolean) => void;
  onSelectMinigame: (islandId: IslandId, branchNode: 5 | 10) => void;
}

// 15 scenic S-curve waypoints across a 1080 x 440 island panorama
const PATH_POINTS: readonly { x: number; y: number }[] = [
  { x: 76, y: 315 }, // 1
  { x: 145, y: 235 }, // 2
  { x: 224, y: 175 }, // 3
  { x: 306, y: 196 }, // 4
  { x: 374, y: 274 }, // 5
  { x: 444, y: 336 }, // 6
  { x: 526, y: 318 }, // 7
  { x: 590, y: 235 }, // 8
  { x: 652, y: 158 }, // 9
  { x: 730, y: 154 }, // 10
  { x: 794, y: 228 }, // 11
  { x: 846, y: 305 }, // 12
  { x: 912, y: 325 }, // 13
  { x: 966, y: 256 }, // 14
  { x: 1002, y: 162 }, // 15 (Boss Titan)
];

const BRANCH_NODES: readonly {
  parentLevel: 5 | 10;
  x: number;
  y: number;
  ctrlX: number;
  ctrlY: number;
  label: string;
  rewardGems: number;
}[] = [
  {
    parentLevel: 5,
    x: 382,
    y: 112,
    ctrlX: 348,
    ctrlY: 192,
    label: '5B',
    rewardGems: 25,
  },
  {
    parentLevel: 10,
    x: 716,
    y: 318,
    ctrlX: 690,
    ctrlY: 238,
    label: '10B',
    rewardGems: 40,
  },
];

function buildSmoothSvgPath(pts: readonly { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

const MiniStoneTotem: React.FC = () => (
  <svg
    viewBox="0 0 36 42"
    className="w-5 h-6 sm:w-7 sm:h-8 drop-shadow-[0_4px_10px_rgba(56,189,248,0.75)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="miniTotemBody" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#D6D3D1" />
        <stop offset="55%" stopColor="#8C8375" />
        <stop offset="100%" stopColor="#44403C" />
      </linearGradient>
      <linearGradient id="miniTotemRune" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="50%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
    </defs>
    <ellipse cx="18" cy="36" rx="13" ry="4.5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.8" />
    <polygon
      points="9,8 27,8 30,34 6,34"
      fill="url(#miniTotemBody)"
      stroke="#0F172A"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <polygon points="10,9 26,9 24.5,11 11.5,11" fill="#F5F5F4" opacity="0.55" />
    <polygon points="18,12 13,20 23,20" fill="url(#miniTotemRune)" stroke="#E0F2FE" strokeWidth="1" />
    <rect x="14.5" y="23" width="7" height="7" rx="1.2" fill="url(#miniTotemRune)" stroke="#BAE6FD" strokeWidth="0.8" />
  </svg>
);

export const LevelMapModal: React.FC<LevelMapModalProps> = ({
  open,
  hud,
  onClose,
  onSelectLevel,
  onSelectMinigame,
}) => {
  const [viewedIsland, setViewedIsland] = useState<IslandId>(hud.activeIsland);
  const [selectedLevel, setSelectedLevel] = useState<number>(hud.activeLevel);
  const [selectedBranch, setSelectedBranch] = useState<5 | 10 | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const swipeRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    startTime: number;
    axis: 'none' | 'x' | 'y';
    didSwipe: boolean;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    axis: 'none',
    didSwipe: false,
  });
  const suppressClickRef = useRef(false);
  const wheelCooldownRef = useRef(0);
  const transitionRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) {
      setViewedIsland(hud.activeIsland);
      setSelectedLevel(hud.activeLevel);
      setSelectedBranch(hud.isMinigame ? hud.minigameNode : null);
      setDragOffsetX(0);
      setIsDragging(false);
    }
  }, [open, hud.activeIsland, hud.activeLevel, hud.isMinigame, hud.minigameNode]);

  useEffect(() => {
    return () => {
      if (transitionRafRef.current !== null) {
        cancelAnimationFrame(transitionRafRef.current);
      }
    };
  }, []);

  const viewedIndex = useMemo(
    () => Math.max(0, ISLANDS.findIndex((isl) => isl.id === viewedIsland)),
    [viewedIsland],
  );

  const switchViewedIsland = useCallback(
    (nextIndex: number, enterFromOffset = 0) => {
      const clampedIdx = Math.max(0, Math.min(ISLANDS.length - 1, nextIndex));
      if (clampedIdx === viewedIndex) {
        setDragOffsetX(0);
        return;
      }
      const nextIsl = ISLANDS[clampedIdx];
      const unlocked = hud.unlockedIslands.includes(nextIsl.id);
      const maxLvl = unlocked ? hud.highestLevelByIsland[nextIsl.id] ?? 1 : 1;

      setViewedIsland(nextIsl.id);
      setSelectedBranch(null);
      setSelectedLevel(
        nextIsl.id === hud.activeIsland ? hud.activeLevel : maxLvl,
      );

      if (enterFromOffset !== 0) {
        setIsDragging(true);
        setDragOffsetX(enterFromOffset);
        if (transitionRafRef.current !== null) {
          cancelAnimationFrame(transitionRafRef.current);
        }
        transitionRafRef.current = requestAnimationFrame(() => {
          transitionRafRef.current = requestAnimationFrame(() => {
            setIsDragging(false);
            setDragOffsetX(0);
          });
        });
      } else {
        setIsDragging(false);
        setDragOffsetX(0);
      }
    },
    [
      viewedIndex,
      hud.unlockedIslands,
      hud.highestLevelByIsland,
      hud.activeIsland,
      hud.activeLevel,
    ],
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        switchViewedIsland(viewedIndex - 1, -120);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        switchViewedIsland(viewedIndex + 1, 120);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, viewedIndex, switchViewedIsland]);

  const fullPathD = useMemo(() => buildSmoothSvgPath(PATH_POINTS), []);

  if (!open) return null;

  const lang = hud.settings.language;
  const ui = getUiStrings(lang);

  const island = getIslandSpec(viewedIsland);
  const localizedIsland = getLocalizedIsland(lang, island);
  const localizedBoss = getLocalizedBoss(lang, island.id, island.boss);
  const prevIsland = viewedIndex > 0 ? ISLANDS[viewedIndex - 1] : null;
  const localizedPrevIsland = prevIsland
    ? getLocalizedIsland(lang, prevIsland)
    : null;
  const nextIsland =
    viewedIndex < ISLANDS.length - 1 ? ISLANDS[viewedIndex + 1] : null;
  const localizedNextIsland = nextIsland
    ? getLocalizedIsland(lang, nextIsland)
    : null;
  const isIslandUnlocked = hud.unlockedIslands.includes(viewedIsland);
  const highestUnlocked = isIslandUnlocked
    ? hud.highestLevelByIsland[viewedIsland] ?? 1
    : 0;
  const completedSet = new Set(hud.completedLevelsByIsland[viewedIsland] ?? []);
  const completedMinigamesSet = new Set(
    hud.completedMinigamesByIsland[viewedIsland] ?? [],
  );
  const activeLevelSpec = getLevelSpec(viewedIsland, selectedLevel);
  const isSelectedCleared = completedSet.has(selectedLevel);
  const isSelectedUnlocked = isIslandUnlocked && selectedLevel <= highestUnlocked;
  const activeBranchSpec = selectedBranch
    ? BRANCH_NODES.find((b) => b.parentLevel === selectedBranch) ?? null
    : null;
  const isSelectedBranchUnlocked =
    selectedBranch !== null && isIslandUnlocked && highestUnlocked >= selectedBranch;
  const isSelectedBranchCleared =
    selectedBranch !== null && completedMinigamesSet.has(selectedBranch);

  const totalCleared = ISLANDS.reduce(
    (sum, isl) => sum + (hud.completedLevelsByIsland[isl.id]?.length ?? 0),
    0,
  );
  const islandClearedCount = completedSet.size;

  // Build glowing progress path up to highestUnlocked level
  const unlockedPoints = PATH_POINTS.slice(0, Math.max(1, highestUnlocked));
  const unlockedPathD =
    highestUnlocked >= 2 ? buildSmoothSvgPath(unlockedPoints) : '';

  const handleMapPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    suppressClickRef.current = false;
    swipeRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      axis: 'none',
      didSwipe: false,
    };
  };

  const handleMapPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = swipeRef.current;
    if (st.pointerId !== e.pointerId) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    if (st.axis === 'none') {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      st.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (st.axis === 'x') {
        st.didSwipe = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture is unavailable
        }
      }
    }

    if (st.axis === 'x') {
      const atStart = viewedIndex === 0 && dx > 0;
      const atEnd = viewedIndex === ISLANDS.length - 1 && dx < 0;
      const resisted = atStart || atEnd ? dx * 0.25 : dx;
      const clamped = Math.max(-220, Math.min(220, resisted));
      setDragOffsetX(clamped);
    }
  };

  const finishSwipe = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = swipeRef.current;
    if (st.pointerId !== e.pointerId) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if pointer capture is unavailable
    }
    const dx = e.clientX - st.startX;
    const elapsed = Math.max(1, performance.now() - st.startTime);
    const velocity = Math.abs(dx) / elapsed;
    const shouldStep =
      st.axis === 'x' && (Math.abs(dx) >= 52 || (Math.abs(dx) >= 28 && velocity > 0.35));

    if (st.didSwipe) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    }

    swipeRef.current.pointerId = null;
    swipeRef.current.axis = 'none';
    setIsDragging(false);

    if (shouldStep) {
      if (dx < 0 && viewedIndex < ISLANDS.length - 1) {
        switchViewedIsland(viewedIndex + 1, 140);
        return;
      }
      if (dx > 0 && viewedIndex > 0) {
        switchViewedIsland(viewedIndex - 1, -140);
        return;
      }
    }

    setDragOffsetX(0);
  };

  const handleMapWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 28) {
      return;
    }
    const now = performance.now();
    if (now - wheelCooldownRef.current < 340) return;
    wheelCooldownRef.current = now;
    if (e.deltaX > 0 && viewedIndex < ISLANDS.length - 1) {
      switchViewedIsland(viewedIndex + 1, 120);
    } else if (e.deltaX < 0 && viewedIndex > 0) {
      switchViewedIsland(viewedIndex - 1, -120);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/82 p-2 sm:p-5 animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label={ui.worldMap}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-5xl h-[min(86dvh,560px)] sm:h-[min(90dvh,680px)] flex flex-col rounded-2xl sm:rounded-3xl relic-panel border border-amber-300/30 overflow-hidden">
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-3.5 border-b border-white/15 bg-gradient-to-b from-slate-900/95 to-slate-950/90">
          <div className="flex items-center gap-2 min-w-0">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <h2 className="font-display text-base sm:text-xl font-extrabold tracking-tight text-white drop-shadow-sm truncate">
                  {ui.worldMap}
                </h2>
                <span className="rounded-md bg-gradient-to-r from-cyan-500/20 to-sky-500/15 border border-cyan-300/40 px-1.5 sm:px-2.5 py-0.5 font-num text-[11px] sm:text-xs font-extrabold text-cyan-200 shadow-inner shrink-0">
                  {totalCleared}/{TOTAL_LEVELS}
                </span>
              </div>
              <p className="hidden sm:block text-xs text-slate-400">
                {ui.worldMapSubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="relic-hud-btn flex items-center gap-1.5 rounded-xl border border-cyan-300/35 px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-xs sm:text-sm font-extrabold text-cyan-200 font-num">
              <GemCoinIcon size={14} />
              <span>{hud.coins}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.close}
              className="relic-hud-btn flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/20 hover:border-white/40 text-slate-200 hover:text-white active:scale-95 transition cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Swipeable Island Banner & Progress Indicator (Non-Button) */}
        <div className="shrink-0 px-3 py-2 sm:px-6 sm:py-2.5 relic-subpanel border-b border-white/10 select-none">
          <div className="flex items-center justify-between gap-3">
            <div className="hidden sm:flex items-center gap-1 min-w-0 w-36 text-xs text-slate-400">
              {prevIsland && localizedPrevIsland ? (
                <>
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                  <span className="truncate">{localizedPrevIsland.name}</span>
                </>
              ) : (
                <span className="text-slate-600">{ui.firstIsland}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 mx-auto min-w-0">
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/60"
                style={{
                  backgroundColor: island.swatchGrass,
                  boxShadow: `0 0 10px ${island.swatchGrass}`,
                }}
              />
              <span className="font-display text-sm sm:text-base font-extrabold text-white truncate">
                {island.stageNumber}. {localizedIsland.name}
              </span>
              <span className="text-xs text-slate-400 hidden md:inline">
                · {localizedIsland.subtitle}
              </span>
              {isIslandUnlocked ? (
                <span
                  className={`rounded-md px-2 py-0.5 font-num text-[11px] font-extrabold border ${
                    islandClearedCount >= LEVELS_PER_ISLAND
                      ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                      : 'bg-slate-800/90 border-white/15 text-slate-200'
                  }`}
                >
                  {islandClearedCount}/15
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-800/90 border border-white/10 px-2 py-0.5 text-[11px] font-semibold text-slate-400">
                  <Lock className="w-3 h-3" />
                  <span>{ui.locked}</span>
                </span>
              )}
            </div>

            <div className="hidden sm:flex items-center justify-end gap-1 min-w-0 w-36 text-xs text-slate-400">
              {nextIsland && localizedNextIsland ? (
                <>
                  <span className="truncate">{localizedNextIsland.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                </>
              ) : (
                <span className="text-slate-600">{ui.finalIsland}</span>
              )}
            </div>
          </div>

          <div className="mt-2 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div
              className="flex items-center gap-0.5 sm:gap-1 w-full sm:flex-1"
              aria-hidden="true"
            >
              {ISLANDS.map((isl, idx) => {
                const active = idx === viewedIndex;
                const unlocked = hud.unlockedIslands.includes(isl.id);
                const cleared =
                  (hud.completedLevelsByIsland[isl.id]?.length ?? 0) >=
                  LEVELS_PER_ISLAND;
                return (
                  <div
                    key={isl.id}
                    className={`h-1.5 flex-1 rounded-full transition-all ${
                      active
                        ? 'bg-gradient-to-r from-amber-300 to-yellow-400 shadow-[0_0_10px_rgba(251,191,36,0.85)]'
                        : cleared
                          ? 'bg-emerald-400/80'
                          : unlocked
                            ? 'bg-slate-500/80'
                            : 'bg-slate-800/90'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-[11px] text-slate-400 shrink-0 font-medium">
              {ui.swipeMapHint}
            </span>
          </div>
        </div>

        {/* Swipeable Scenic Winding S-Curve Island Map */}
        <div
          className="relative flex-1 min-h-0 overflow-hidden bg-slate-950 touch-pan-y select-none cursor-grab active:cursor-grabbing"
          onPointerDown={handleMapPointerDown}
          onPointerMove={handleMapPointerMove}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
          onWheel={handleMapWheel}
          onClickCapture={(e) => {
            if (suppressClickRef.current) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
        >
          {/* Edge Swipe Peek Indicators */}
          {dragOffsetX > 22 && prevIsland && localizedPrevIsland && (
            <div className="pointer-events-none absolute inset-y-0 left-3 z-20 flex items-center">
              <div className="relic-hud-btn flex items-center gap-1.5 rounded-xl border border-amber-300/40 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
                <ChevronLeft className="w-4 h-4 text-amber-300" />
                <span>
                  {prevIsland.stageNumber}. {localizedPrevIsland.name}
                </span>
              </div>
            </div>
          )}
          {dragOffsetX < -22 && nextIsland && localizedNextIsland && (
            <div className="pointer-events-none absolute inset-y-0 right-3 z-20 flex items-center">
              <div className="relic-hud-btn flex items-center gap-1.5 rounded-xl border border-amber-300/40 px-3 py-1.5 text-xs font-bold text-white shadow-lg">
                <span>
                  {nextIsland.stageNumber}. {localizedNextIsland.name}
                </span>
                <ChevronRight className="w-4 h-4 text-amber-300" />
              </div>
            </div>
          )}

          <div
            className={`absolute inset-0 select-none ${
              isDragging
                ? 'transition-none'
                : 'transition-transform duration-200 ease-out'
            }`}
            style={{
              transform: `translate3d(${dragOffsetX}px, 0, 0)`,
              background: `linear-gradient(180deg, ${island.skyStops[0]} 0%, ${island.skyStops[1]} 36%, ${island.grassStops[0]} 52%, ${island.grassStops[2]} 100%)`,
            }}
          >
            {/* Scenic SVG Island Backdrop, Cliffs, Trees, & Winding Path */}
            <svg
              viewBox="0 0 1080 440"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <defs>
                <radialGradient id="mapCelestialGlow" cx="76%" cy="18%" r="36%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
                  <stop offset="35%" stopColor={island.skyStops[1]} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={island.skyStops[0]} stopOpacity="0" />
                </radialGradient>
                <linearGradient id="mapVignette" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#020617" stopOpacity="0.22" />
                  <stop offset="28%" stopColor="#020617" stopOpacity="0" />
                  <stop offset="78%" stopColor="#020617" stopOpacity="0" />
                  <stop offset="100%" stopColor="#020617" stopOpacity="0.34" />
                </linearGradient>
              </defs>

              {/* Celestial Sun/Moon Halo */}
              <rect x="0" y="0" width="1080" height="440" fill="url(#mapCelestialGlow)" />
              <circle cx="820" cy="72" r="24" fill="#FFFFFF" opacity="0.32" />
              <circle cx="820" cy="72" r="14" fill="#FFFFFF" opacity="0.58" />

              {/* Distant sky clouds */}
              <g fill="#FFFFFF" opacity="0.26">
                <ellipse cx="160" cy="64" rx="58" ry="18" />
                <ellipse cx="195" cy="58" rx="36" ry="14" />
                <ellipse cx="520" cy="48" rx="72" ry="20" />
                <ellipse cx="860" cy="70" rx="64" ry="17" />
              </g>

              {/* Island horizon ridge & floating cliff silhouette */}
              <path
                d="M 0 155 Q 160 110 340 148 T 700 135 T 1080 146 L 1080 440 L 0 440 Z"
                fill={island.grassStops[1]}
              />
              <path
                d="M 0 155 Q 160 110 340 148 T 700 135 T 1080 146"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.2"
                strokeWidth="3"
              />
              <path
                d="M 0 215 Q 240 185 490 220 T 940 205 L 1080 215 L 1080 440 L 0 440 Z"
                fill={island.grassStops[2]}
                opacity="0.72"
              />

              {/* Decorative island rocks & foliage clusters */}
              <g opacity="0.82">
                <polygon points="105,155 128,125 152,158" fill={island.swatchRock} />
                <polygon points="440,145 470,108 502,148" fill={island.swatchRock} />
                <polygon points="780,350 812,310 842,355" fill={island.swatchRock} />
                <circle cx="245" cy="340" r="28" fill={island.grassStops[0]} />
                <circle cx="272" cy="348" r="22" fill={island.grassStops[1]} />
                <circle cx="620" cy="355" r="32" fill={island.grassStops[0]} />
                <circle cx="945" cy="112" r="36" fill={island.swatchRock} opacity="0.55" />
              </g>

              {/* Outer stone trail border */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(15, 23, 42, 0.55)"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Trail dirt/stone bed */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(226, 232, 240, 0.36)"
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Unexplored center dotted track */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(255, 255, 255, 0.48)"
                strokeWidth="3"
                strokeDasharray="8 10"
                strokeLinecap="round"
              />
              {/* Unlocked golden-cyan energy path */}
              {unlockedPathD && (
                <>
                  <path
                    d={unlockedPathD}
                    fill="none"
                    stroke="#FBBF24"
                    strokeWidth="26"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.48"
                  />
                  <path
                    d={unlockedPathD}
                    fill="none"
                    stroke="#E0F2FE"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              )}

              {/* Optional 2nd Path Branches at Level 5 & Level 10 (Dubstep Rhythm Gem Stages) */}
              {BRANCH_NODES.map((b) => {
                const parent = PATH_POINTS[b.parentLevel - 1];
                const branchD = `M ${parent.x} ${parent.y} Q ${b.ctrlX} ${b.ctrlY} ${b.x} ${b.y}`;
                const branchUnlocked =
                  isIslandUnlocked && highestUnlocked >= b.parentLevel;
                return (
                  <g key={b.label}>
                    <path
                      d={branchD}
                      fill="none"
                      stroke="rgba(15, 23, 42, 0.58)"
                      strokeWidth="24"
                      strokeLinecap="round"
                    />
                    <path
                      d={branchD}
                      fill="none"
                      stroke={branchUnlocked ? '#EC4899' : 'rgba(236, 72, 153, 0.35)'}
                      strokeWidth="12"
                      strokeLinecap="round"
                      opacity={branchUnlocked ? 0.55 : 0.3}
                    />
                    <path
                      d={branchD}
                      fill="none"
                      stroke={branchUnlocked ? '#22D3EE' : 'rgba(226, 232, 240, 0.38)'}
                      strokeWidth="3.5"
                      strokeDasharray="7 8"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Subtle framing vignette inside the map */}
              <rect x="0" y="0" width="1080" height="440" fill="url(#mapVignette)" />
            </svg>

            {/* 15 Interactive Carved Stone Level Nodes */}
            {PATH_POINTS.map((pt, idx) => {
              const lvl = idx + 1;
              const isBoss = lvl === LEVELS_PER_ISLAND;
              const unlocked = isIslandUnlocked && lvl <= highestUnlocked;
              const cleared = completedSet.has(lvl);
              const isSelected = selectedBranch === null && selectedLevel === lvl;
              const isFrontier = isIslandUnlocked && lvl === highestUnlocked;

              const leftPct = (pt.x / 1080) * 100;
              const topPct = (pt.y / 440) * 100;

              return (
                <div
                  key={lvl}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                >
                  {/* Active Frontier Beacon Pedestal + Mini Stonegate Totem */}
                  {isFrontier && (
                    <div className="pointer-events-none absolute -top-6 sm:-top-9 left-1/2 -translate-x-1/2 z-10">
                      <MiniStoneTotem />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      setSelectedBranch(null);
                      setSelectedLevel(lvl);
                    }}
                    onDoubleClick={() =>
                      unlocked && onSelectLevel(viewedIsland, lvl, true)
                    }
                    aria-label={`${ui.levelWord} ${lvl}${isBoss ? ` ${ui.boss}` : ''}${
                      cleared ? ` ${ui.cleared}` : unlocked ? '' : ` ${ui.locked}`
                    }`}
                    className={`relative flex items-center justify-center rounded-full border-2 font-num font-extrabold transition-transform ${
                      isBoss
                        ? 'h-7 w-7 sm:h-12 sm:w-12 md:h-14 md:w-14'
                        : 'h-6 w-6 sm:h-10 sm:w-10 md:h-11 md:w-11'
                    } ${
                      isSelected
                        ? 'scale-115 ring-3 sm:ring-4 ring-amber-300/80 border-white shadow-[0_0_22px_rgba(251,191,36,0.85),inset_0_2px_4px_rgba(255,255,255,0.45)]'
                        : unlocked
                          ? 'hover:scale-110 border-white/90 shadow-[0_6px_14px_rgba(2,6,23,0.65),inset_0_2px_4px_rgba(255,255,255,0.4)]'
                          : 'border-slate-600/80 opacity-65 shadow-md'
                    } ${
                      isBoss
                        ? unlocked
                          ? 'bg-gradient-to-b from-rose-400 via-rose-600 to-rose-900 text-white cursor-pointer'
                          : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                        : cleared
                          ? 'bg-gradient-to-b from-emerald-300 via-emerald-500 to-emerald-800 text-slate-950 cursor-pointer'
                          : unlocked
                            ? 'bg-gradient-to-b from-amber-200 via-amber-400 to-amber-700 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isBoss ? (
                      <Skull className="w-3.5 h-3.5 sm:w-6 sm:h-6 drop-shadow" />
                    ) : unlocked ? (
                      <span className="text-[11px] sm:text-base drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]">
                        {lvl}
                      </span>
                    ) : (
                      <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    )}

                    {/* Cleared checkmark corner */}
                    {cleared && (
                      <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-slate-950 border border-emerald-400 text-emerald-300 shadow">
                        <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>

                  {isBoss && (
                    <span className="mt-0.5 sm:mt-1 rounded-md bg-slate-950/92 border border-rose-400/50 px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider text-rose-200 shadow whitespace-nowrap">
                      {ui.boss}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Optional Level 5 & Level 10 Rhythm Side-Path Nodes */}
            {BRANCH_NODES.map((b) => {
              const unlocked =
                isIslandUnlocked && highestUnlocked >= b.parentLevel;
              const cleared = completedMinigamesSet.has(b.parentLevel);
              const isSelected = selectedBranch === b.parentLevel;
              const leftPct = (b.x / 1080) * 100;
              const topPct = (b.y / 440) * 100;

              return (
                <div
                  key={b.label}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                >
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && setSelectedBranch(b.parentLevel)}
                    onDoubleClick={() =>
                      unlocked && onSelectMinigame(viewedIsland, b.parentLevel)
                    }
                    aria-label={`${ui.rhythmPath} ${b.label}${
                      cleared ? ` ${ui.cleared}` : unlocked ? '' : ` ${ui.locked}`
                    }`}
                    className={`relative flex h-6 w-6 sm:h-10 sm:w-10 md:h-11 md:w-11 items-center justify-center rounded-lg sm:rounded-xl rotate-3 border-2 font-num font-extrabold transition-transform ${
                      isSelected
                        ? 'scale-115 ring-3 sm:ring-4 ring-cyan-300/85 border-white shadow-[0_0_24px_rgba(236,72,153,0.85),inset_0_2px_4px_rgba(255,255,255,0.45)]'
                        : unlocked
                          ? 'hover:scale-110 border-cyan-200 shadow-[0_6px_14px_rgba(2,6,23,0.65),inset_0_2px_4px_rgba(255,255,255,0.35)]'
                          : 'border-slate-600/80 opacity-65 shadow-md'
                    } ${
                      unlocked
                        ? 'bg-gradient-to-br from-fuchsia-400 via-purple-600 to-cyan-500 text-white cursor-pointer'
                        : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? (
                      <Music className="w-3 h-3 sm:w-5 sm:h-5 drop-shadow" />
                    ) : (
                      <Lock className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
                    )}

                    {cleared && (
                      <span className="absolute -bottom-1 -right-1 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-slate-950 border border-cyan-400 text-cyan-300 shadow">
                        <Check className="w-2 h-2 sm:w-2.5 sm:h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                  <span className="mt-0.5 sm:mt-1 inline-flex items-center gap-0.5 sm:gap-1 rounded-md bg-slate-950/92 border border-fuchsia-400/55 px-1 sm:px-1.5 py-0.5 text-[8px] sm:text-[10px] font-bold text-cyan-200 shadow whitespace-nowrap font-num">
                    <span>{b.label}</span>
                    <span>·</span>
                    <GemCoinIcon size={9} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Selected Stage Bar */}
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 px-3 py-3 sm:px-6 sm:py-3.5 relic-subpanel border-t border-white/15">
          {activeBranchSpec ? (
            <>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-extrabold text-white">
                    {localizedIsland.name} · {ui.rhythmPath} {activeBranchSpec.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-fuchsia-500/20 border border-fuchsia-400/45 px-2 py-0.5 text-[11px] font-bold text-fuchsia-200">
                    <Music className="w-3 h-3" />
                    <span>{ui.optionalGemBonus}</span>
                  </span>
                  {isSelectedBranchCleared && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 text-[11px] font-semibold text-cyan-200">
                      <Check className="w-3 h-3" />
                      <span>{ui.cleared}</span>
                    </span>
                  )}
                </div>

                <div className="mt-0.5 flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-slate-300 font-num">
                  <span>{ui.dubstepBeatSync}</span>
                  <span className="inline-flex items-center gap-1 text-cyan-300 font-bold">
                    <GemCoinIcon size={12} />
                    <span>
                      {isSelectedBranchCleared
                        ? `${ui.replayLabel} +15 ${ui.gems}`
                        : `${ui.firstClear} +${activeBranchSpec.rewardGems} ${ui.gems}`}
                    </span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!isSelectedBranchUnlocked}
                onClick={() =>
                  isSelectedBranchUnlocked &&
                  onSelectMinigame(viewedIsland, activeBranchSpec.parentLevel)
                }
                className={`min-h-[42px] sm:min-h-[46px] w-full sm:w-auto flex items-center justify-center gap-2 px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl font-display font-extrabold text-sm sm:text-base transition-all whitespace-nowrap shrink-0 ${
                  isSelectedBranchUnlocked
                    ? 'cta-sheen bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 hover:brightness-110 active:scale-[0.98] text-slate-950 border border-white/35 cursor-pointer'
                    : 'bg-slate-800 border border-white/10 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Music className="w-4 h-4" />
                <span>
                  {!isIslandUnlocked
                    ? `${ui.unlock} ${localizedIsland.name}`
                    : !isSelectedBranchUnlocked
                      ? `${ui.reachFirst} ${ui.lvShort} ${activeBranchSpec.parentLevel} ${ui.firstWord}`
                      : ui.playRhythmBonus}
                </span>
              </button>
            </>
          ) : (
            <>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="font-display text-sm sm:text-lg font-extrabold text-white">
                    {localizedIsland.name} · {ui.lvShort} {selectedLevel}/15
                  </span>
                  <span className="rounded-md bg-slate-800/90 border border-white/15 px-1.5 sm:px-2 py-0.5 font-num text-[10px] sm:text-[11px] font-semibold text-slate-300">
                    {ui.stage} {activeLevelSpec.globalLevel}/{TOTAL_LEVELS}
                  </span>
                  {activeLevelSpec.isBoss && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 border border-rose-400/45 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-rose-200">
                      <Crown className="w-3 h-3" />
                      <span>{localizedBoss.name}</span>
                    </span>
                  )}
                  {isSelectedCleared && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 border border-emerald-400/40 px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-300">
                      <Check className="w-3 h-3" />
                      <span>{ui.cleared}</span>
                    </span>
                  )}
                </div>

                <div className="mt-0.5 flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-xs text-slate-400 font-num">
                  {activeLevelSpec.isBoss ? (
                    <span>
                      {ui.titanHp} {island.boss.maxHp} · {ui.bossFightHint}
                    </span>
                  ) : (
                    <span>
                      {ui.goalScore} {activeLevelSpec.targetScore}
                    </span>
                  )}
                  {activeLevelSpec.chestBonus > 0 && !isSelectedCleared && (
                    <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                      <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      <span>
                        +{activeLevelSpec.chestBonus} {ui.gemsBonus}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={!isSelectedUnlocked}
                onClick={() =>
                  isSelectedUnlocked &&
                  onSelectLevel(viewedIsland, selectedLevel, true)
                }
                className={`min-h-[42px] sm:min-h-[46px] w-full sm:w-auto flex items-center justify-center gap-2 px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl font-display font-extrabold text-sm sm:text-base transition-all whitespace-nowrap shrink-0 ${
                  isSelectedUnlocked
                    ? activeLevelSpec.isBoss
                      ? 'cta-sheen bg-gradient-to-r from-rose-500 via-red-500 to-rose-600 hover:brightness-110 active:scale-[0.98] text-white border border-rose-200/40 cursor-pointer'
                      : 'cta-sheen bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-110 active:scale-[0.98] text-slate-950 border border-amber-200/60 cursor-pointer'
                    : 'bg-slate-800 border border-white/10 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {!isIslandUnlocked
                    ? `${ui.unlock} ${localizedIsland.name}`
                    : !isSelectedUnlocked
                      ? `${ui.clearFirstPrefix} ${ui.lvShort} ${selectedLevel - 1} ${ui.firstWord}`
                      : activeLevelSpec.isBoss
                        ? ui.boss
                        : `${ui.play} ${ui.levelWord} ${selectedLevel}`}
                </span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
