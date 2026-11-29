import React from 'react';
import {
  Clock,
  Coins,
  FastForward,
  Infinity as InfinityIcon,
  Pause,
  RotateCcw,
  RotateCw,
  Shield,
  Skull,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getIslandSpec, POWERUP_SPECS } from '../game/catalog';
import {
  HudSnapshot,
  LEVELS_PER_ISLAND,
  PowerupType,
  SHAPE_SPECS,
} from '../game/types';
import { GemCoinIcon, ShapeGlyph, ShieldHeartIcon } from './ShapeIcons';

export interface TapRipple {
  id: number;
  x: number;
  y: number;
  color: string;
  scale?: number;
}

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  tapSide: { side: 'left' | 'right'; seq: number } | null;
  ripples: TapRipple[];
  onToggleMute: () => void;
  onPause: () => void;
  onSkipCutscene: () => void;
  onActivatePowerup: (type: PowerupType) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  tapSide,
  ripples,
  onToggleMute,
  onPause,
  onSkipCutscene,
  onActivatePowerup,
}) => {
  const showTurnHints = hud.phase === 'playing' && hud.turnCount < 3;
  const leftSpec = SHAPE_SPECS[hud.leftShape];
  const rightSpec = SHAPE_SPECS[hud.rightShape];
  const bossFacingSpec = SHAPE_SPECS[hud.bossFacingShape];
  const stunSpec = hud.bossStunShape ? SHAPE_SPECS[hud.bossStunShape] : null;
  const activeIsland = getIslandSpec(hud.activeIsland);

  const comboTierColor =
    hud.multiplier >= 5
      ? 'text-rose-400'
      : hud.multiplier >= 4
        ? 'text-amber-300'
        : hud.multiplier >= 3
          ? 'text-cyan-300'
          : hud.multiplier >= 2
            ? 'text-lime-300'
            : 'text-white';

  const comboScaleStyle = {
    fontSize: `${Math.min(24, 14 + hud.multiplier * 2)}px`,
  };

  const progressPct =
    hud.stageGoal && hud.stageGoal > 0
      ? Math.min(100, Math.round((hud.score / hud.stageGoal) * 100))
      : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Visual haptic surface ripples triggered on combos */}
      <div
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
        aria-hidden="true"
      >
        {ripples.map((r) => (
          <div
            key={r.id}
            style={{
              left: r.x,
              top: r.y,
              transform: `scale(${r.scale ?? 1})`,
            }}
            className="fixed pointer-events-none"
          >
            {/* Inner tactile pressure flash */}
            <span
              style={{ backgroundColor: r.color }}
              className="absolute left-0 top-0 h-5 w-5 rounded-full animate-haptic-core shadow-[0_0_16px_rgba(255,255,255,0.65)]"
            />
            {/* Primary shockwave ring */}
            <span
              style={{ borderColor: r.color }}
              className="absolute left-0 top-0 h-20 w-20 rounded-full border-2 animate-haptic-ring-1"
            />
            {/* Secondary trailing echo wave */}
            <span
              style={{ borderColor: r.color }}
              className="absolute left-0 top-0 h-28 w-28 rounded-full border animate-haptic-ring-2"
            />
          </div>
        ))}
      </div>

      {/* Subtle tap-feedback edge flash on left or right side */}
      {tapSide && hud.phase === 'playing' && (
        <div
          key={tapSide.seq}
          className={`pointer-events-none fixed inset-y-0 w-24 ${
            tapSide.side === 'left'
              ? 'left-0 bg-gradient-to-r from-white/30 to-transparent animate-tap-left'
              : 'right-0 bg-gradient-to-l from-white/30 to-transparent animate-tap-right'
          }`}
        />
      )}

      {/* Top minimal HUD bar */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 px-3 pt-4 sm:px-6 sm:pt-5">
        {/* Left: Coin balance on Title; 5 Shield Hearts + Combo Counter during gameplay */}
        <div className="flex flex-col gap-1.5 justify-self-start">
          {hud.phase === 'title' ? (
            <div
              className="flex h-11 items-center gap-2 rounded-xl bg-slate-900/85 border border-white/25 px-3 text-white shadow-sm"
              aria-label={`Coins: ${hud.coins}`}
            >
              <GemCoinIcon size={18} />
              <span className="font-num text-sm sm:text-base font-bold leading-none">
                {hud.coins}
              </span>
            </div>
          ) : (
            <>
              {hud.isTutorialUnlimitedHearts ? (
                <div
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/80 border border-emerald-400/40 px-2.5 py-1.5 text-white shadow-sm"
                  aria-label="Tutorial: Unlimited Shields"
                >
                  <ShieldHeartIcon active compact />
                  <InfinityIcon className="w-4 h-4 text-emerald-300" />
                  <span className="text-[11px] font-bold text-emerald-200 whitespace-nowrap">
                    Tutorial
                  </span>
                </div>
              ) : (
                <div
                  className={
                    hud.maxHearts > 5
                      ? 'grid grid-cols-5 gap-0.5 sm:gap-1'
                      : 'flex items-center gap-1 sm:gap-1.5'
                  }
                  aria-label={`Shields remaining: ${hud.hearts} of ${hud.maxHearts}`}
                >
                  {Array.from({ length: hud.maxHearts }).map((_, idx) => (
                    <ShieldHeartIcon
                      key={idx}
                      active={idx < hud.hearts}
                      compact={hud.maxHearts > 5}
                    />
                  ))}
                </div>
              )}

              {hud.phase === 'playing' && hud.streak >= 1 && (
                <div
                  key={hud.streak}
                  className="animate-combo-pop origin-left flex items-baseline gap-2 drop-shadow-[0_2px_6px_rgba(15,23,42,0.65)]"
                >
                  <span
                    style={comboScaleStyle}
                    className={`font-display font-extrabold leading-none font-num ${comboTierColor}`}
                  >
                    {hud.multiplier}x
                  </span>
                  <span className="text-xs font-semibold text-white/95 font-num">
                    Combo {hud.streak}
                  </span>
                </div>
              )}

              {hud.phase === 'playing' &&
                (hud.activePowerups.shieldSec > 0 ||
                  hud.activePowerups.doubleCoinsSec > 0 ||
                  hud.activePowerups.slowTimeSec > 0) && (
                  <div className="flex flex-col gap-1 mt-0.5">
                    {hud.activePowerups.shieldSec > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/85 border border-sky-400/50 px-2 py-0.5 text-[11px] font-bold text-sky-300 font-num w-fit">
                        <Shield className="w-3 h-3" />
                        <span>{Math.ceil(hud.activePowerups.shieldSec)}s</span>
                      </div>
                    )}
                    {hud.activePowerups.doubleCoinsSec > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/85 border border-amber-400/50 px-2 py-0.5 text-[11px] font-bold text-amber-300 font-num w-fit">
                        <Coins className="w-3 h-3" />
                        <span>2x · {Math.ceil(hud.activePowerups.doubleCoinsSec)}s</span>
                      </div>
                    )}
                    {hud.activePowerups.slowTimeSec > 0 && (
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/85 border border-violet-400/50 px-2 py-0.5 text-[11px] font-bold text-violet-300 font-num w-fit">
                        <Clock className="w-3 h-3" />
                        <span>{Math.ceil(hud.activePowerups.slowTimeSec)}s</span>
                      </div>
                    )}
                  </div>
                )}
            </>
          )}
        </div>

        {/* Center: Score / Boss Bar + Hole Alignment Readout */}
        <div
          className={`flex flex-col items-center transition-all duration-400 ${
            hud.phase === 'title' || hud.phase === 'boss_cutscene'
              ? 'opacity-0 -translate-y-2'
              : 'opacity-100 translate-y-0'
          }`}
        >
          {hud.isBossLevel ? (
            <>
              {/* Giant Titan Boss Health Bar */}
              <div className="flex flex-col items-center rounded-xl bg-slate-950/90 border border-rose-400/40 px-3.5 py-2 shadow-lg min-w-[205px] sm:min-w-[260px]">
                <div className="flex w-full items-center justify-between gap-2 text-xs font-bold text-white">
                  <span className="flex items-center gap-1.5 truncate">
                    <Skull className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span className="truncate">{hud.bossName ?? 'Titan Boss'}</span>
                  </span>
                  <span className="font-num text-rose-300 shrink-0">
                    {hud.bossHp}/{hud.bossMaxHp}
                  </span>
                </div>

                <div className="mt-1.5 grid w-full gap-1" style={{ gridTemplateColumns: `repeat(${Math.max(1, hud.bossMaxHp)}, minmax(0, 1fr))` }}>
                  {Array.from({ length: hud.bossMaxHp }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-2 rounded-sm transition-colors duration-200 ${
                        idx < hud.bossHp ? 'bg-rose-500' : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>

                {/* Boss State Status: Attacking Barrage OR Stunned Weak-Point Prompt */}
                {hud.phase === 'playing' && hud.bossState === 'stunned' && stunSpec ? (
                  <div className="mt-2 w-full rounded-lg bg-amber-500/20 border border-amber-300/60 px-2.5 py-1.5">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-200">
                      <ShapeGlyph type={stunSpec.type} size={15} />
                      <span>STUNNED! Align {stunSpec.label}</span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full bg-amber-300 transition-all duration-100"
                        style={{ width: `${Math.round(hud.bossStunProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : hud.phase === 'playing' && hud.bossState === 'countering' ? (
                  <div className="mt-1.5 text-[11px] font-bold text-cyan-300">
                    Launching Counter-Strike!
                  </div>
                ) : hud.phase === 'playing' ? (
                  <div className="mt-1.5 w-full">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-slate-300 font-num">
                      <span>Block Barrage to Stun</span>
                      <span>{Math.round(hud.bossBarrageProgress * 100)}%</span>
                    </div>
                    <div className="mt-0.5 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-cyan-400 transition-all duration-150"
                        style={{ width: `${Math.round(hud.bossBarrageProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-1.5 flex items-center gap-2 rounded-lg bg-slate-900/85 border border-white/20 px-3 py-1 text-xs font-medium text-white whitespace-nowrap">
                <span className="text-slate-400">Aiming</span>
                <ShapeGlyph type={hud.bossFacingShape} size={14} />
                <span className="font-semibold">{bossFacingSpec.label}</span>
                <span className="text-slate-400">· Score {hud.score}</span>
              </div>
            </>
          ) : (
            <>
              <div className="relative flex items-center justify-center">
                <div className="font-num text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none drop-shadow-[0_2px_6px_rgba(12,74,110,0.55)]">
                  {hud.score}
                  {hud.stageGoal !== null && (
                    <span className="text-lg sm:text-xl text-white/75 font-semibold">
                      /{hud.stageGoal}
                    </span>
                  )}
                </div>
                {hud.phase === 'playing' && hud.lastPoints > 0 && (
                  <span
                    key={`${hud.score}-${hud.streak}`}
                    className={`animate-points-float absolute -right-9 top-0 font-num text-sm font-bold drop-shadow-[0_2px_4px_rgba(15,23,42,0.75)] ${comboTierColor}`}
                  >
                    +{hud.lastPoints}
                  </span>
                )}
              </div>

              {hud.stageGoal !== null && hud.phase !== 'title' && (
                <div className="mt-1.5 w-32 sm:w-40 h-1.5 rounded-full bg-slate-900/75 border border-white/15 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              )}

              <div className="mt-1.5 flex items-center gap-2.5 rounded-lg bg-slate-900/80 border border-white/20 px-3 py-1 text-xs font-medium text-white whitespace-nowrap">
                <span className="flex items-center gap-1">
                  <span className="text-slate-400">L</span>
                  <ShapeGlyph type={hud.leftShape} size={14} />
                  <span>{leftSpec.label}</span>
                </span>
                <span className="text-slate-500" aria-hidden="true">
                  ·
                </span>
                <span className="flex items-center gap-1">
                  <ShapeGlyph type={hud.rightShape} size={14} />
                  <span>{rightSpec.label}</span>
                  <span className="text-slate-400">R</span>
                </span>
              </div>

              {hud.phase === 'playing' && (
                <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-white/90 font-num drop-shadow-[0_1px_3px_rgba(15,23,42,0.75)]">
                  <span>{activeIsland.name}</span>
                  {hud.mode === 'progressive' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Lv {hud.activeLevel}/{LEVELS_PER_ISLAND}
                      </span>
                    </>
                  )}
                  {hud.speedScale > 1 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Speed {hud.speedScale.toFixed(1)}x</span>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: Live Coins + Audio Mute + Pause Controls (>= 44px touch targets) */}
        <div className="pointer-events-auto flex items-center gap-2 justify-self-end">
          {hud.phase !== 'title' && (
            <div
              className="hidden sm:flex h-11 items-center gap-1.5 rounded-xl bg-slate-900/80 border border-white/20 px-3 text-white"
              aria-label={`Coins: ${hud.coins}`}
            >
              <GemCoinIcon size={16} />
              <span className="font-num text-sm font-bold leading-none">
                {hud.coins}
              </span>
            </div>
          )}

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/80 border border-white/25 text-white hover:bg-slate-900 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {muted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          {hud.phase === 'playing' && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onPause}
              aria-label="Pause game"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/80 border border-white/25 text-white hover:bg-slate-900 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              <Pause className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Pre-Boss Rising Cutscene Banner */}
      {hud.phase === 'boss_cutscene' && (
        <div className="pointer-events-none flex flex-col items-center justify-end pb-10 px-4">
          <div className="pointer-events-auto animate-modal-in flex flex-col items-center rounded-2xl bg-slate-950/90 border border-rose-400/45 px-6 py-4 text-center shadow-2xl max-w-md w-full">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-rose-400">
              Stage 15 · Giant Titan Approaches
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white tracking-wide">
              {activeIsland.boss.name}
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-300">
              {activeIsland.boss.subtitle}
            </p>
            <p className="mt-2 text-xs text-amber-300 font-medium">
              Defend the barrage to stun it, then match the shape above its head!
            </p>

            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onSkipCutscene}
              className="mt-3 min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/20 px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5 text-amber-400" />
              <span>Skip Intro</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Powerups Dock + Subtle Tap Guidance */}
      {hud.phase !== 'boss_cutscene' && (
        <div className="flex flex-col items-center gap-2.5 pb-5 sm:pb-7 px-3 sm:px-10">
          {showTurnHints && (
            <div className="flex w-full items-center justify-between max-w-4xl">
              <div className="flex items-center gap-2 rounded-lg bg-slate-900/75 border border-white/20 px-3 py-1.5 text-xs sm:text-sm font-medium text-white">
                <RotateCcw className="w-4 h-4 text-amber-400" />
                <span>Tap Left · 90°</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-slate-900/75 border border-white/20 px-3 py-1.5 text-xs sm:text-sm font-medium text-white">
                <span>Tap Right · 90°</span>
                <RotateCw className="w-4 h-4 text-amber-400" />
              </div>
            </div>
          )}

          {hud.phase === 'playing' && (
            <div
              className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-slate-950/85 border border-white/20 p-1.5 shadow-xl"
              role="group"
              aria-label="Activatable powerups"
            >
              {POWERUP_SPECS.map((p) => {
                const count = hud.powerupCounts[p.id] ?? 0;
                const activeSec =
                  p.id === 'shield'
                    ? hud.activePowerups.shieldSec
                    : p.id === 'doubleCoins'
                      ? hud.activePowerups.doubleCoinsSec
                      : hud.activePowerups.slowTimeSec;
                const isActive = activeSec > 0;
                const Icon =
                  p.id === 'shield'
                    ? Shield
                    : p.id === 'doubleCoins'
                      ? Coins
                      : Clock;

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={count <= 0}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onActivatePowerup(p.id)}
                    title={`${p.name} [${p.hotkey}]`}
                    className={`relative min-h-[44px] flex items-center gap-1.5 sm:gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-slate-800 border-amber-300 text-white shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                        : count > 0
                          ? 'bg-slate-900 hover:bg-slate-800 border-white/15 text-white cursor-pointer active:scale-95'
                          : 'bg-slate-900/50 border-white/10 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: count > 0 || isActive ? p.accentHex : undefined }}
                    />
                    <span>{p.shortLabel}</span>
                    {isActive ? (
                      <span className="font-num text-[11px] text-amber-300">
                        {Math.ceil(activeSec)}s
                      </span>
                    ) : (
                      <span className="font-num text-[11px] text-slate-300">
                        ×{count}
                      </span>
                    )}
                    <span className="hidden sm:inline text-[10px] text-slate-400 font-num">
                      [{p.hotkey}]
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

