import React from 'react';
import {
  ArrowUp,
  Clock,
  Gem,
  Infinity as InfinityIcon,
  Pause,
  RotateCcw,
  RotateCw,
  Shield,
  Skull,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getIslandSpec, POWERUP_SPECS } from '../game/catalog';
import {
  HudSnapshot,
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
  onActivatePowerup: (typeOrSlot: PowerupType | number) => void;
  onSpaceAction: () => void;
  onHoldShieldChange: (holding: boolean) => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  tapSide,
  ripples,
  onToggleMute,
  onPause,
  onActivatePowerup,
  onSpaceAction,
  onHoldShieldChange,
}) => {
  const showTurnHints = hud.phase === 'playing' && hud.turnCount < 3;
  const stunSpec = hud.bossStunShape ? SHAPE_SPECS[hud.bossStunShape] : null;
  const activeIsland = getIslandSpec(hud.activeIsland);
  const isCutscene =
    hud.phase === 'boss_cutscene' || hud.phase === 'boss_defeat_cutscene';
  const showIntroFlash =
    hud.phase === 'boss_cutscene' &&
    hud.cutsceneProgress >= 0.48 &&
    hud.cutsceneProgress <= 0.57;
  const showDefeatFlash =
    hud.phase === 'boss_defeat_cutscene' &&
    hud.cutsceneProgress >= 0.29 &&
    hud.cutsceneProgress <= 0.4;

  const prevBossHpRef = React.useRef(hud.bossHp);
  const [bossHitPulsing, setBossHitPulsing] = React.useState(false);

  React.useEffect(() => {
    if (hud.bossHp < prevBossHpRef.current) {
      setBossHitPulsing(true);
      const t = window.setTimeout(() => setBossHitPulsing(false), 380);
      return () => clearTimeout(t);
    }
    prevBossHpRef.current = hud.bossHp;
  }, [hud.bossHp]);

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

      {/* Cinema Letterbox Bars & Impact Flash during Boss Intro / Defeat Cutscenes */}
      {isCutscene && (
        <>
          <div
            className="pointer-events-none fixed inset-x-0 top-0 z-20 h-11 sm:h-14 bg-black/95 border-b border-amber-400/25 shadow-xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-11 sm:h-14 bg-black/95 border-t border-amber-400/25 shadow-xl"
            aria-hidden="true"
          />
          {(showIntroFlash || showDefeatFlash) && (
            <div
              className="pointer-events-none fixed inset-0 z-10 bg-white/25 transition-opacity duration-150"
              aria-hidden="true"
            />
          )}
        </>
      )}

      {/* Top minimal HUD bar */}
      <div className="relative z-30 grid grid-cols-[1fr_auto_1fr] items-start gap-1.5 sm:gap-2 px-2.5 pt-2.5 sm:px-6 sm:pt-5">
        {/* Left: Gem balance on Title; Shield Hearts + Combo Counter during gameplay */}
        <div className="flex flex-col gap-1 sm:gap-1.5 justify-self-start">
          {hud.phase === 'title' ? (
            <div
              className="flex h-9 sm:h-11 items-center gap-1.5 sm:gap-2 rounded-xl bg-slate-900/85 border border-white/25 px-2.5 sm:px-3 text-white shadow-sm"
              aria-label={`Gems: ${hud.coins}`}
            >
              <GemCoinIcon size={16} />
              <span className="font-num text-xs sm:text-base font-bold leading-none">
                {hud.coins}
              </span>
            </div>
          ) : isCutscene ? null : (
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
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900/85 border border-cyan-400/50 px-2 py-0.5 text-[11px] font-bold text-cyan-300 font-num w-fit">
                        <Gem className="w-3 h-3" />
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
            hud.phase === 'title' || isCutscene
              ? 'opacity-0 -translate-y-2 pointer-events-none'
              : 'opacity-100 translate-y-0'
          }`}
        >
          {hud.isBossLevel ? (
            <>
              {/* Stylized Animated Pulsing Boss Health Bar Overlay */}
              <div
                className={`flex flex-col items-center rounded-2xl bg-slate-950/95 border-2 ${
                  bossHitPulsing
                    ? 'border-rose-300 ring-4 ring-rose-500/60 animate-boss-pulse shadow-[0_0_25px_rgba(244,63,94,0.75)]'
                    : 'border-rose-500/50 shadow-xl'
                } px-3 py-2 sm:px-4 sm:py-2.5 w-full max-w-[210px] sm:max-w-none sm:min-w-[280px] transition-all`}
              >
                <div className="flex w-full items-center justify-between gap-2 text-xs sm:text-sm font-bold text-white">
                  <span className="flex items-center gap-1.5 truncate">
                    <Skull className="w-4 h-4 text-rose-400 shrink-0" />
                    <span className="truncate">{hud.bossName ?? 'Titan Boss'}</span>
                  </span>
                  <span className="font-num text-rose-300 font-extrabold tracking-wide">
                    {hud.bossHp} / {hud.bossMaxHp} HP
                  </span>
                </div>

                <div className="mt-1.5 sm:mt-2 h-2.5 sm:h-3 w-full rounded-full bg-slate-900 border border-white/15 overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-400 transition-all duration-300 shadow-[0_0_12px_rgba(244,63,94,0.7)]"
                    style={{
                      width: `${Math.max(
                        0,
                        Math.min(
                          100,
                          (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100,
                        ),
                      )}%`,
                    }}
                  />
                </div>

                {/* Boss State Status: Attacking Barrage OR Stunned Weak-Point Prompt */}
                {hud.phase === 'playing' && hud.bossState === 'stunned' && stunSpec ? (
                  <div className="mt-1.5 sm:mt-2 w-full rounded-lg bg-amber-500/20 border border-amber-300/60 px-2 py-1 sm:px-2.5 sm:py-1.5">
                    <div className="flex items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold text-amber-200">
                      <ShapeGlyph type={stunSpec.type} size={13} />
                      <span className="truncate">STUNNED! {stunSpec.label}</span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-slate-900 overflow-hidden">
                      <div
                        className="h-full bg-amber-300 transition-all duration-100"
                        style={{ width: `${Math.round(hud.bossStunProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : hud.phase === 'playing' && hud.bossState === 'countering' ? (
                  <div className="mt-1 sm:mt-1.5 text-[10px] sm:text-[11px] font-bold text-cyan-300">
                    Launching Counter-Strike!
                  </div>
                ) : hud.phase === 'playing' ? (
                  <div className="mt-1 sm:mt-1.5 w-full">
                    <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-semibold text-slate-300 font-num">
                      <span className="truncate">Block Barrage</span>
                      <span className="shrink-0">{Math.round(hud.bossBarrageProgress * 100)}%</span>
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

              {/* Boss Mechanic Contextual Alert & Debuff Readout */}
              {hud.phase === 'playing' &&
                (hud.bossAlertText || hud.isControlsReversed || hud.isFrozen) && (
                  <div className="mt-1.5 sm:mt-2 flex flex-col items-center gap-1">
                    {hud.isControlsReversed && (
                      <div className="rounded-lg bg-fuchsia-950/90 border border-fuchsia-400/60 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-bold text-fuchsia-200 shadow-md">
                        Mirage Active: Left ↔ Right Reversed
                      </div>
                    )}
                    {hud.bossAlertText && (
                      <div
                        className={`rounded-lg border px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-xs font-bold shadow-md text-center ${
                          hud.bossAlertTone === 'jump'
                            ? 'bg-amber-950/90 border-amber-400/60 text-amber-200'
                            : hud.bossAlertTone === 'frost'
                              ? 'bg-sky-950/90 border-sky-300/60 text-sky-200'
                              : hud.bossAlertTone === 'fire'
                                ? 'bg-orange-950/90 border-orange-400/60 text-orange-200'
                                : hud.bossAlertTone === 'azure'
                                  ? 'bg-teal-950/90 border-teal-400/60 text-teal-200'
                                  : hud.bossAlertTone === 'spore' ||
                                      hud.bossAlertTone === 'sakura' ||
                                      hud.bossAlertTone === 'hydra'
                                    ? 'bg-purple-950/90 border-purple-400/60 text-purple-200'
                                    : hud.bossAlertTone === 'electric'
                                      ? 'bg-yellow-950/90 border-yellow-300/70 text-yellow-200'
                                      : 'bg-slate-900/90 border-white/25 text-white'
                        }`}
                      >
                        {hud.bossAlertText}
                      </div>
                    )}
                  </div>
                )}
            </>
          ) : (
            <>
              <div className="relative flex items-center justify-center">
                <div className="font-num text-2xl sm:text-4xl font-bold tracking-tight text-white leading-none drop-shadow-[0_2px_6px_rgba(12,74,110,0.55)]">
                  {hud.score}
                  {hud.stageGoal !== null && (
                    <span className="text-base sm:text-xl text-white/75 font-semibold">
                      /{hud.stageGoal}
                    </span>
                  )}
                </div>
                {hud.phase === 'playing' && hud.lastPoints > 0 && (
                  <span
                    key={`${hud.score}-${hud.streak}`}
                    className={`animate-points-float absolute -right-8 sm:-right-9 top-0 font-num text-xs sm:text-sm font-bold drop-shadow-[0_2px_4px_rgba(15,23,42,0.75)] ${comboTierColor}`}
                  >
                    +{hud.lastPoints}
                  </span>
                )}
              </div>

              {hud.isMinigame && hud.phase !== 'title' ? (
                <div className="mt-1 sm:mt-1.5 w-28 sm:w-44 h-1.5 rounded-full bg-slate-900/80 border border-fuchsia-400/40 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-fuchsia-500 to-cyan-400 transition-all duration-100"
                    style={{
                      width: `${Math.min(100, Math.round(hud.minigameProgress * 100))}%`,
                    }}
                  />
                </div>
              ) : (
                hud.stageGoal !== null &&
                hud.phase !== 'title' && (
                  <div className="mt-1 sm:mt-1.5 w-24 sm:w-40 h-1.5 rounded-full bg-slate-900/75 border border-white/15 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )
              )}
            </>
          )}
        </div>

        {/* Right: Live Gems + Audio Mute + Pause Controls + Top-Right Powerups below */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5 sm:gap-2 justify-self-end">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {hud.phase !== 'title' && (
              <div
                className="hidden sm:flex h-11 items-center gap-1.5 rounded-xl bg-slate-900/80 border border-white/20 px-3 text-white"
                aria-label={`Gems: ${hud.coins}`}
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
              className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-slate-900/80 border border-white/25 text-white hover:bg-slate-900 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </button>

            {hud.phase === 'playing' && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onPause}
                aria-label="Pause game"
                className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-slate-900/80 border border-white/25 text-white hover:bg-slate-900 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>

          {hud.phase === 'playing' && (
            <div
              className="flex flex-col items-end gap-1 sm:gap-1.5 rounded-xl sm:rounded-2xl bg-slate-950/85 border border-white/20 p-1 sm:p-1.5 shadow-xl"
              role="group"
              aria-label="Activatable powerups"
            >
              {POWERUP_SPECS.filter(
                (p) => !hud.isMinigame || p.id !== 'slowTime',
              ).map((p) => {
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
                      ? Gem
                      : Clock;

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={count <= 0}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onActivatePowerup(p.id)}
                    title={`${p.name} [${p.hotkey}]`}
                    className={`relative min-h-[34px] sm:min-h-[44px] w-full flex items-center justify-between gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-slate-800 border-amber-300 text-white shadow-[0_0_12px_rgba(251,191,36,0.35)]'
                        : count > 0
                          ? 'bg-slate-900 hover:bg-slate-800 border-white/15 text-white cursor-pointer active:scale-95'
                          : 'bg-slate-900/50 border-white/10 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span className="flex items-center gap-1 sm:gap-1.5">
                      <Icon
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
                        style={{
                          color: count > 0 || isActive ? p.accentHex : undefined,
                        }}
                      />
                      <span>{p.shortLabel}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      {isActive ? (
                        <span className="font-num text-[10px] sm:text-[11px] text-amber-300">
                          {Math.ceil(activeSec)}s
                        </span>
                      ) : (
                        <span className="font-num text-[10px] sm:text-[11px] text-slate-300">
                          ×{count}
                        </span>
                      )}
                      <span className="hidden sm:inline text-[10px] text-slate-400 font-num">
                        [{p.hotkey}]
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Unboxed Boss Cutscene Dialog */}
      {isCutscene && (
        <div className="pointer-events-none relative z-30 flex items-center justify-center px-4 pb-2.5 sm:pb-3.5">
          <p className="max-w-3xl text-center text-sm sm:text-base md:text-lg font-medium leading-snug text-white drop-shadow-[0_2px_6px_rgba(0,0,0,1)]">
            <span className="font-bold text-amber-300">
              {activeIsland.boss.name}:
            </span>{' '}
            {hud.phase === 'boss_cutscene'
              ? activeIsland.boss.dialog
              : activeIsland.boss.defeatDialog}
          </p>
        </div>
      )}

      {/* Bottom Action Controls (Frozen Mash / Jump / Hold-E Shark Repel Shield + First-Turn Hints) */}
      {hud.phase === 'playing' && (
        <div className="flex flex-col items-center gap-1.5 sm:gap-2 pb-3 sm:pb-6 px-2.5 sm:px-3">
          {(hud.isFrozen || hud.canJump || hud.canHoldShield) && (
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
              {hud.isFrozen ? (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onSpaceAction();
                  }}
                  className="min-h-[42px] sm:min-h-[48px] flex flex-col items-center justify-center rounded-xl sm:rounded-2xl bg-sky-500 hover:bg-sky-400 active:scale-95 border-2 border-sky-200 px-3.5 sm:px-5 py-1.5 sm:py-2 text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.6)] cursor-pointer transition-transform"
                >
                  <span className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                    <Snowflake className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>Mash [SPACE] to Thaw</span>
                  </span>
                  <div className="mt-1 h-1.5 w-32 sm:w-36 rounded-full bg-slate-950/35 overflow-hidden">
                    <div
                      className="h-full bg-white transition-all duration-75"
                      style={{ width: `${Math.round(hud.thawProgress * 100)}%` }}
                    />
                  </div>
                </button>
              ) : (
                hud.canJump && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onSpaceAction();
                    }}
                    className="min-h-[40px] sm:min-h-[46px] flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl bg-amber-400 hover:bg-amber-300 active:scale-95 border border-amber-200 px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg cursor-pointer transition-transform"
                  >
                    <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>JUMP [SPACE]</span>
                  </button>
                )
              )}

              {hud.canHoldShield && !hud.isFrozen && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onHoldShieldChange(true);
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation();
                    onHoldShieldChange(false);
                  }}
                  onPointerLeave={() => onHoldShieldChange(false)}
                  onPointerCancel={() => onHoldShieldChange(false)}
                  className={`min-h-[40px] sm:min-h-[46px] flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-extrabold shadow-lg cursor-pointer transition-all select-none ${
                    hud.isHoldingShield
                      ? 'bg-teal-400 border-teal-100 text-slate-950 scale-95 shadow-[0_0_22px_rgba(45,212,191,0.65)]'
                      : 'bg-slate-900/90 hover:bg-slate-800 border-teal-400/60 text-teal-200'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>
                    {hud.isHoldingShield
                      ? 'REPEL SHIELD ACTIVE'
                      : 'HOLD [E] · REPEL SHIELD'}
                  </span>
                </button>
              )}
            </div>
          )}

          {showTurnHints && (
            <div className="flex items-center justify-between w-full max-w-4xl mx-auto sm:px-7">
              <div className="flex items-center gap-1.5 sm:gap-2 rounded-lg bg-slate-900/75 border border-white/20 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-medium text-white whitespace-nowrap">
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
                <span>Tap Left · 90°</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 rounded-lg bg-slate-900/75 border border-white/20 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-sm font-medium text-white whitespace-nowrap">
                <span>Tap Right · 90°</span>
                <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

