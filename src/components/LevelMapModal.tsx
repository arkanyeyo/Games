import React, { useEffect, useMemo, useState } from 'react';
import { Check, Crown, Lock, Play, Skull, Sparkles, X } from 'lucide-react';
import { getIslandSpec, getLevelSpec, ISLANDS } from '../game/catalog';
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
}

// 15 scenic S-curve waypoints across a 1080 x 440 island panorama
const PATH_POINTS: readonly { x: number; y: number }[] = [
  { x: 76, y: 315 }, // 1
  { x: 145, y: 235 }, // 2
  { x: 224, y: 175 }, // 3
  { x: 306, y: 196 }, // 4
  { x: 374, y: 274 }, // 5 (Chest)
  { x: 444, y: 336 }, // 6
  { x: 526, y: 318 }, // 7
  { x: 590, y: 235 }, // 8
  { x: 652, y: 158 }, // 9
  { x: 730, y: 154 }, // 10 (Chest)
  { x: 794, y: 228 }, // 11
  { x: 846, y: 305 }, // 12
  { x: 912, y: 325 }, // 13
  { x: 966, y: 256 }, // 14
  { x: 1002, y: 162 }, // 15 (Boss Titan)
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

const TreasureChestBadge: React.FC<{ claimed: boolean }> = ({ claimed }) => (
  <svg
    viewBox="0 0 28 24"
    className={`w-6 h-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)] ${
      claimed ? 'opacity-50 grayscale' : 'animate-bounce'
    }`}
    aria-hidden="true"
  >
    <rect
      x="3"
      y="9"
      width="22"
      height="12"
      rx="2.5"
      fill="#B45309"
      stroke="#FEF08A"
      strokeWidth="1.6"
    />
    <path
      d="M3 10 C3 5, 25 5, 25 10 Z"
      fill="#D97706"
      stroke="#FEF08A"
      strokeWidth="1.6"
    />
    <rect x="12" y="10" width="4" height="5" rx="1" fill="#FDE047" />
  </svg>
);

const MiniStoneTotem: React.FC = () => (
  <svg
    viewBox="0 0 36 42"
    className="w-7 h-8 drop-shadow-[0_4px_8px_rgba(14,165,233,0.65)]"
    aria-hidden="true"
  >
    <ellipse cx="18" cy="36" rx="13" ry="4.5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="1.8" />
    <polygon
      points="9,8 27,8 30,34 6,34"
      fill="#A8A090"
      stroke="#0F172A"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <polygon points="18,12 13,20 23,20" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1" />
    <rect x="14.5" y="23" width="7" height="7" rx="1" fill="#38BDF8" />
  </svg>
);

export const LevelMapModal: React.FC<LevelMapModalProps> = ({
  open,
  hud,
  onClose,
  onSelectLevel,
}) => {
  const [viewedIsland, setViewedIsland] = useState<IslandId>(hud.activeIsland);
  const [selectedLevel, setSelectedLevel] = useState<number>(hud.activeLevel);

  useEffect(() => {
    if (open) {
      setViewedIsland(hud.activeIsland);
      setSelectedLevel(hud.activeLevel);
    }
  }, [open, hud.activeIsland, hud.activeLevel]);

  const fullPathD = useMemo(() => buildSmoothSvgPath(PATH_POINTS), []);

  if (!open) return null;

  const island = getIslandSpec(viewedIsland);
  const isIslandUnlocked = hud.unlockedIslands.includes(viewedIsland);
  const highestUnlocked = isIslandUnlocked
    ? hud.highestLevelByIsland[viewedIsland] ?? 1
    : 0;
  const completedSet = new Set(hud.completedLevelsByIsland[viewedIsland] ?? []);
  const activeLevelSpec = getLevelSpec(viewedIsland, selectedLevel);
  const isSelectedCleared = completedSet.has(selectedLevel);
  const isSelectedUnlocked = isIslandUnlocked && selectedLevel <= highestUnlocked;

  const totalCleared = ISLANDS.reduce(
    (sum, isl) => sum + (hud.completedLevelsByIsland[isl.id]?.length ?? 0),
    0,
  );

  // Build glowing progress path up to highestUnlocked level
  const unlockedPoints = PATH_POINTS.slice(0, Math.max(1, highestUnlocked));
  const unlockedPathD =
    highestUnlocked >= 2 ? buildSmoothSvgPath(unlockedPoints) : '';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-3 sm:p-6 animate-modal-in"
      role="dialog"
      aria-modal="true"
      aria-label="Level Progression Map"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-5xl max-h-[94dvh] flex flex-col rounded-2xl bg-[#0F172A] border border-white/20 shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 border-b border-white/15 bg-slate-900/90">
          <div className="flex items-center gap-3 min-w-0">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                  World Progression Map
                </h2>
                <span className="rounded-md bg-cyan-500/20 border border-cyan-400/35 px-2 py-0.5 font-num text-xs font-bold text-cyan-300">
                  {totalCleared}/{TOTAL_LEVELS} Cleared
                </span>
              </div>
              <p className="text-xs text-slate-400">
                15 stages per island · Defeat each Giant Titan on Stage 15 to unlock the next island
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-800 border border-white/15 px-3 py-1.5 text-sm font-bold text-amber-300 font-num">
              <GemCoinIcon size={16} />
              <span>{hud.coins}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Level Map"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 15 Island Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-1.5 max-h-32 overflow-y-auto px-3 py-2.5 sm:px-6 bg-slate-900/60 border-b border-white/10">
          {ISLANDS.map((isl) => {
            const unlocked = hud.unlockedIslands.includes(isl.id);
            const clearedCount = hud.completedLevelsByIsland[isl.id]?.length ?? 0;
            const selected = viewedIsland === isl.id;
            return (
              <button
                key={isl.id}
                type="button"
                onClick={() => {
                  setViewedIsland(isl.id);
                  const maxLvl = unlocked
                    ? hud.highestLevelByIsland[isl.id] ?? 1
                    : 1;
                  setSelectedLevel(
                    isl.id === hud.activeIsland ? hud.activeLevel : maxLvl,
                  );
                }}
                className={`flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-slate-800 border-amber-400 text-white'
                    : unlocked
                      ? 'bg-slate-900/80 border-white/10 hover:border-white/30 text-slate-200'
                      : 'bg-slate-950/80 border-white/10 text-slate-500'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="h-3 w-3 rounded-full shrink-0 border border-white/30"
                    style={{ backgroundColor: isl.swatchGrass }}
                  />
                  <span className="text-[11px] font-bold truncate">
                    {isl.stageNumber}. {isl.name}
                  </span>
                </div>
                <span className="text-[10px] font-num shrink-0 flex items-center gap-1">
                  {unlocked ? (
                    <span
                      className={
                        clearedCount >= LEVELS_PER_ISLAND
                          ? 'text-emerald-400 font-bold'
                          : 'text-slate-400'
                      }
                    >
                      {clearedCount}/15
                    </span>
                  ) : (
                    <Lock className="w-3 h-3 text-slate-500" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scenic Winding S-Curve Island Map */}
        <div className="relative flex-1 min-h-[260px] overflow-x-auto overflow-y-hidden bg-slate-950">
          <div
            className="relative h-full min-w-[780px] w-full aspect-[1080/440] max-h-[54dvh] mx-auto select-none"
            style={{
              background: `linear-gradient(180deg, ${island.skyStops[0]} 0%, ${island.skyStops[1]} 36%, ${island.grassStops[0]} 52%, ${island.grassStops[2]} 100%)`,
            }}
          >
            {/* Scenic SVG Island Backdrop, Cliffs, Trees, & Winding Path */}
            <svg
              viewBox="0 0 1080 440"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              {/* Distant sky clouds */}
              <g fill="#FFFFFF" opacity="0.28">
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
                d="M 0 215 Q 240 185 490 220 T 940 205 L 1080 215 L 1080 440 L 0 440 Z"
                fill={island.grassStops[2]}
                opacity="0.7"
              />

              {/* Decorative island rocks & foliage clusters */}
              <g opacity="0.78">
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
                stroke="rgba(15, 23, 42, 0.45)"
                strokeWidth="36"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Trail dirt/stone bed */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(226, 232, 240, 0.35)"
                strokeWidth="26"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Unexplored center dotted track */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(255, 255, 255, 0.45)"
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
                    strokeWidth="24"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.45"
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
            </svg>

            {/* 15 Interactive Carved Stone Level Nodes */}
            {PATH_POINTS.map((pt, idx) => {
              const lvl = idx + 1;
              const isBoss = lvl === LEVELS_PER_ISLAND;
              const isChest = lvl === 5 || lvl === 10;
              const unlocked = isIslandUnlocked && lvl <= highestUnlocked;
              const cleared = completedSet.has(lvl);
              const isSelected = selectedLevel === lvl;
              const isFrontier = isIslandUnlocked && lvl === highestUnlocked;

              const leftPct = (pt.x / 1080) * 100;
              const topPct = (pt.y / 440) * 100;

              return (
                <div
                  key={lvl}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                >
                  {/* Milestone Chest above levels 5 & 10 */}
                  {isChest && (
                    <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2">
                      <TreasureChestBadge claimed={cleared} />
                    </div>
                  )}

                  {/* Active Frontier Beacon Pedestal + Mini Stonegate Totem */}
                  {isFrontier && (
                    <div className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 z-10">
                      <MiniStoneTotem />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && setSelectedLevel(lvl)}
                    onDoubleClick={() =>
                      unlocked && onSelectLevel(viewedIsland, lvl, true)
                    }
                    aria-label={`Level ${lvl}${isBoss ? ' Titan Boss' : ''}${
                      cleared ? ' Cleared' : unlocked ? '' : ' Locked'
                    }`}
                    className={`relative flex items-center justify-center rounded-full border-2 font-num font-extrabold transition-transform ${
                      isBoss ? 'h-12 w-12 sm:h-14 sm:w-14' : 'h-10 w-10 sm:h-11 sm:w-11'
                    } ${
                      isSelected
                        ? 'scale-115 ring-4 ring-amber-300/75 border-white shadow-[0_0_20px_rgba(251,191,36,0.75)]'
                        : unlocked
                          ? 'hover:scale-110 border-white/85 shadow-lg'
                          : 'border-slate-600/80 opacity-65'
                    } ${
                      isBoss
                        ? unlocked
                          ? 'bg-gradient-to-b from-rose-500 to-rose-800 text-white cursor-pointer'
                          : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                        : cleared
                          ? 'bg-gradient-to-b from-emerald-400 to-emerald-700 text-slate-950 cursor-pointer'
                          : unlocked
                            ? 'bg-gradient-to-b from-amber-300 to-amber-600 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isBoss ? (
                      <Skull className="w-5 h-5 sm:w-6 sm:h-6" />
                    ) : unlocked ? (
                      <span className="text-sm sm:text-base">{lvl}</span>
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}

                    {/* Cleared checkmark corner */}
                    {cleared && (
                      <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 border border-emerald-400 text-emerald-400">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>

                  {isBoss && (
                    <span className="mt-1 rounded bg-slate-950/90 border border-rose-400/40 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200 whitespace-nowrap">
                      Boss
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Selected Stage Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 bg-slate-900 border-t border-white/15">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-base sm:text-lg font-bold text-white">
                {island.name} · Level {selectedLevel}/15
              </span>
              <span className="rounded bg-slate-800 border border-white/15 px-2 py-0.5 font-num text-[11px] font-semibold text-slate-300">
                Stage {activeLevelSpec.globalLevel}/{TOTAL_LEVELS}
              </span>
              {activeLevelSpec.isBoss && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 border border-rose-400/40 px-2 py-0.5 text-[11px] font-bold text-rose-200">
                  <Crown className="w-3 h-3" />
                  <span>{island.boss.name}</span>
                </span>
              )}
              {isSelectedCleared && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 border border-emerald-400/35 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <Check className="w-3 h-3" />
                  <span>Cleared</span>
                </span>
              )}
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-400 font-num">
              {activeLevelSpec.isBoss ? (
                <span>
                  Titan HP {island.boss.maxHp} · Defend barrages, stun, & align overhead shape to strike!
                </span>
              ) : (
                <span>Goal Score {activeLevelSpec.targetScore}</span>
              )}
              {activeLevelSpec.chestBonus > 0 && !isSelectedCleared && (
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>First Clear Bonus +{activeLevelSpec.chestBonus} Coins</span>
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
            className={`min-h-[46px] flex items-center gap-2 px-6 py-2.5 rounded-xl font-display font-bold text-sm sm:text-base transition-all whitespace-nowrap shrink-0 ${
              isSelectedUnlocked
                ? activeLevelSpec.isBoss
                  ? 'bg-rose-500 hover:bg-rose-400 text-white cursor-pointer shadow-lg'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer shadow-lg'
                : 'bg-slate-800 border border-white/10 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {!isIslandUnlocked
                ? `Unlock ${island.name}`
                : !isSelectedUnlocked
                  ? `Clear Level ${selectedLevel - 1} First`
                  : activeLevelSpec.isBoss
                    ? 'Challenge Titan Boss'
                    : `Play Level ${selectedLevel}`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
