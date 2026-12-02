import React from 'react';
import {
  ArrowUp,
  Clock,
  Flame,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  Magnet,
  Pause,
  RotateCcw,
  RotateCw,
  Settings,
  Shield,
  Skull,
  Snowflake,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { getIslandSpec, getPowerupSpec } from '../game/catalog';
import {
  getLocalizedBoss,
  getLocalizedBossAlert,
  getLocalizedPowerup,
  getLocalizedShapeLabel,
  getUiStrings,
} from '../game/i18n';
import {
  HudSnapshot,
  PowerupType,
  SHAPE_SPECS,
} from '../game/types';
import { GemCoinIcon, ShapeGlyph, ShieldHeartIcon } from './ShapeIcons';

function getPowerupIconComponent(id: PowerupType) {
  switch (id) {
    case 'shield':
      return Shield;
    case 'doubleCoins':
      return Gem;
    case 'slowTime':
      return Clock;
    case 'shatter':
      return Zap;
    case 'heartSurge':
      return Heart;
    case 'focusSurge':
      return Flame;
    case 'gemMagnet':
      return Magnet;
  }
}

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
  onOpenSettings: () => void;
  onPause: () => void;
  onActivatePowerup: (typeOrSlot: PowerupType | number) => void;
  onSpaceAction: () => void;
  onRepelParry: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  tapSide,
  ripples,
  onToggleMute,
  onOpenSettings,
  onPause,
  onActivatePowerup,
  onSpaceAction,
  onRepelParry,
}) => {
  const lang = hud.settings.language;
  const ui = getUiStrings(lang);
  const showTurnHints = hud.phase === 'playing' && hud.turnCount < 3;
  const stunSpec = hud.bossStunShape ? SHAPE_SPECS[hud.bossStunShape] : null;
  const activeIsland = getIslandSpec(hud.activeIsland);
  const localizedBoss = getLocalizedBoss(lang, activeIsland.id, activeIsland.boss);
  const localizedBossAlert = getLocalizedBossAlert(lang, hud.bossAlertText);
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
  const bossHpPct = Math.max(
    0,
    Math.min(100, (hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100),
  );
  const [delayedBossHpPct, setDelayedBossHpPct] = React.useState(bossHpPct);

  React.useEffect(() => {
    if (hud.bossHp < prevBossHpRef.current) {
      setBossHitPulsing(true);
      const t = window.setTimeout(() => setBossHitPulsing(false), 380);
      const trailTimer = window.setTimeout(() => setDelayedBossHpPct(bossHpPct), 260);
      prevBossHpRef.current = hud.bossHp;
      return () => {
        clearTimeout(t);
        clearTimeout(trailTimer);
      };
    }
    setDelayedBossHpPct(bossHpPct);
    prevBossHpRef.current = hud.bossHp;
  }, [hud.bossHp, bossHpPct]);

  const prevDamageSeqRef = React.useRef(hud.damagePulseSeq);
  const [damageVignetteOn, setDamageVignetteOn] = React.useState(false);

  React.useEffect(() => {
    if (
      hud.damagePulseSeq > prevDamageSeqRef.current &&
      hud.settings.damageEffects
    ) {
      setDamageVignetteOn(true);
      prevDamageSeqRef.current = hud.damagePulseSeq;
      const t = window.setTimeout(() => setDamageVignetteOn(false), 340);
      return () => clearTimeout(t);
    }
    prevDamageSeqRef.current = hud.damagePulseSeq;
  }, [hud.damagePulseSeq, hud.settings.damageEffects]);

  const comboTierColor =
    hud.multiplier >= 5
      ? 'text-rose-300 drop-shadow-[0_0_12px_rgba(244,63,94,0.8)]'
      : hud.multiplier >= 4
        ? 'text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.75)]'
        : hud.multiplier >= 3
          ? 'text-cyan-300 drop-shadow-[0_0_10px_rgba(34,211,238,0.7)]'
          : hud.multiplier >= 2
            ? 'text-lime-300 drop-shadow-[0_0_8px_rgba(163,230,53,0.6)]'
            : 'text-white';

  const comboScaleStyle = {
    fontSize: `${Math.min(26, 15 + hud.multiplier * 2)}px`,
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

      {/* Red Damage Vignette Overlay (gated by Display -> Damage Effects) */}
      {hud.settings.damageEffects && damageVignetteOn && (
        <div
          className="pointer-events-none fixed inset-0 z-30 transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at center, rgba(239,68,68,0) 46%, rgba(239,68,68,0.42) 86%, rgba(185,28,28,0.72) 100%)',
          }}
          aria-hidden="true"
        />
      )}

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
            className="pointer-events-none fixed inset-x-0 top-0 z-20 h-11 sm:h-14 bg-gradient-to-b from-black via-slate-950/95 to-slate-950/90 border-b border-amber-400/35 shadow-[0_8px_24px_rgba(0,0,0,0.85)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-11 sm:h-14 bg-gradient-to-t from-black via-slate-950/95 to-slate-950/90 border-t border-amber-400/35 shadow-[0_-8px_24px_rgba(0,0,0,0.85)]"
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
              className="relic-hud-btn flex h-9 sm:h-11 items-center gap-1.5 sm:gap-2 rounded-xl border border-cyan-300/35 px-2.5 sm:px-3.5 text-white"
              aria-label={`${ui.gems}: ${hud.coins}`}
            >
              <GemCoinIcon size={17} />
              <span className="font-num text-xs sm:text-base font-extrabold tracking-tight text-cyan-100 leading-none">
                {hud.coins}
              </span>
            </div>
          ) : isCutscene ? null : (
            <>
              {hud.isTutorialUnlimitedHearts ? (
                <div
                  className="relic-hud-btn inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 px-2.5 py-1.5 text-white"
                  aria-label={ui.tutorial}
                >
                  <ShieldHeartIcon active compact />
                  <InfinityIcon className="w-4 h-4 text-emerald-300" />
                  <span className="text-[11px] font-bold text-emerald-200 whitespace-nowrap">
                    {ui.tutorial}
                  </span>
                </div>
              ) : (
                <div
                  className={
                    hud.maxHearts > 5
                      ? 'grid grid-cols-5 gap-0.5 sm:gap-1'
                      : 'flex items-center gap-1 sm:gap-1.5'
                  }
                  aria-label={`${hud.hearts}/${hud.maxHearts}`}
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
                    {ui.combo} {hud.streak}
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
              {/* Stylized Animated Pulsing Titan Health Bar Overlay */}
              <div
                className={`relic-panel relative flex flex-col items-center rounded-xl sm:rounded-2xl border-2 ${
                  bossHitPulsing
                    ? 'border-rose-300 ring-4 ring-rose-500/60 animate-boss-pulse shadow-[0_0_28px_rgba(244,63,94,0.8)]'
                    : hud.bossEnraged
                      ? 'border-rose-400 ring-2 ring-rose-500/45 shadow-[0_0_30px_rgba(244,63,94,0.65)]'
                      : 'border-rose-400/45 shadow-[0_12px_28px_rgba(2,6,23,0.75)]'
                } px-3 py-1.5 sm:px-4 sm:py-2 w-full max-w-[260px] sm:max-w-none sm:w-[360px] md:w-[420px] transition-all`}
              >
                <div className="flex w-full items-center justify-between gap-2 text-[11px] sm:text-xs font-bold text-white">
                  <span className="flex items-center gap-1.5 truncate">
                    <span
                      className={`flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-md shrink-0 border ${
                        hud.bossEnraged
                          ? 'bg-rose-500/35 border-amber-300/70'
                          : 'bg-rose-500/20 border-rose-400/45'
                      }`}
                    >
                      <Skull
                        className={`w-3 h-3 ${
                          hud.bossEnraged ? 'text-amber-200' : 'text-rose-300'
                        }`}
                      />
                    </span>
                    <span className="font-display tracking-wide truncate">
                      {localizedBoss.name}
                    </span>
                    {hud.bossEnraged && (
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-gradient-to-r from-rose-600 to-amber-500 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white shadow-[0_0_10px_rgba(244,63,94,0.65)] shrink-0">
                        <Flame className="w-2.5 h-2.5" />
                        <span>{ui.bossEnragedBadge}</span>
                      </span>
                    )}
                  </span>
                  <span className="font-num text-rose-200 font-extrabold tracking-wide shrink-0 text-[10px] sm:text-[11px]">
                    {hud.bossHp} / {hud.bossMaxHp} {ui.hp}
                  </span>
                </div>

                {/* Segmented HP Gauge with Delayed White Damage Trail */}
                <div className="relative mt-1 sm:mt-1.5 h-2.5 sm:h-3 w-full rounded-full bg-slate-950 border border-white/20 overflow-hidden p-0.5 shadow-inner">
                  <div
                    className="absolute inset-y-0.5 left-0.5 rounded-full bg-amber-100/80 transition-all duration-300"
                    style={{ width: `calc(${delayedBossHpPct}% - 4px)` }}
                  />
                  <div
                    className="relative h-full rounded-full bg-gradient-to-r from-rose-600 via-rose-500 to-amber-400 transition-all duration-200 shadow-[0_0_12px_rgba(244,63,94,0.85)]"
                    style={{ width: `${bossHpPct}%` }}
                  />
                  {/* HP Chunk Notches */}
                  {hud.bossMaxHp > 1 && (
                    <div
                      className="pointer-events-none absolute inset-0 flex justify-evenly"
                      aria-hidden="true"
                    >
                      {Array.from({ length: hud.bossMaxHp - 1 }).map((_, idx) => (
                        <span
                          key={idx}
                          className="h-full w-px bg-slate-950/65"
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Boss State Status: Stunned Weak-Point Prompt or Countering */}
                {hud.phase === 'playing' && hud.bossState === 'stunned' && stunSpec ? (
                  <div className="mt-1 sm:mt-1.5 w-full rounded-lg sm:rounded-xl bg-amber-500/18 border border-amber-300/65 px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                    <div className="flex items-center justify-center gap-1.5 text-[10px] sm:text-xs font-extrabold text-amber-200">
                      <ShapeGlyph type={stunSpec.type} size={13} />
                      <span className="truncate">
                        {ui.stunned} {getLocalizedShapeLabel(lang, stunSpec.type)}
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-slate-950/90 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-100"
                        style={{ width: `${Math.round(hud.bossStunProgress * 100)}%` }}
                      />
                    </div>
                  </div>
                ) : hud.phase === 'playing' && hud.bossState === 'countering' ? (
                  <div className="mt-1 text-[10px] sm:text-[11px] font-bold text-cyan-200 tracking-wide">
                    {ui.launchingCounter}
                  </div>
                ) : null}
              </div>

              {/* Boss Mechanic Contextual Alert & Debuff Readout */}
              {hud.phase === 'playing' &&
                (localizedBossAlert || hud.isControlsReversed || hud.isFrozen) && (
                  <div className="mt-1.5 sm:mt-2 flex flex-col items-center gap-1">
                    {hud.isControlsReversed && (
                      <div className="animate-boss-alert rounded-xl bg-fuchsia-950/95 border border-fuchsia-400/70 px-3 py-1 text-[10px] sm:text-xs font-bold text-fuchsia-100 shadow-[0_6px_18px_rgba(192,38,211,0.45)]">
                        {ui.mirageReversed}
                      </div>
                    )}
                    {localizedBossAlert && (
                      <div
                        key={localizedBossAlert}
                        className={`animate-boss-alert inline-flex items-center gap-1.5 rounded-xl border px-3 py-1 text-[10px] sm:text-xs font-bold shadow-lg text-center ${
                          hud.bossAlertTone === 'enrage'
                            ? 'bg-rose-950/95 border-rose-400/85 text-rose-100 shadow-rose-950/70'
                            : hud.bossAlertTone === 'jump'
                              ? 'bg-amber-950/95 border-amber-400/70 text-amber-100 shadow-amber-950/60'
                              : hud.bossAlertTone === 'frost'
                                ? 'bg-sky-950/95 border-sky-300/70 text-sky-100 shadow-sky-950/60'
                                : hud.bossAlertTone === 'fire'
                                  ? 'bg-orange-950/95 border-orange-400/70 text-orange-100 shadow-orange-950/60'
                                  : hud.bossAlertTone === 'azure'
                                    ? 'bg-teal-950/95 border-teal-300/75 text-teal-100 shadow-teal-950/60'
                                    : hud.bossAlertTone === 'spore' ||
                                        hud.bossAlertTone === 'sakura' ||
                                        hud.bossAlertTone === 'hydra'
                                      ? 'bg-purple-950/95 border-purple-400/70 text-purple-100 shadow-purple-950/60'
                                      : hud.bossAlertTone === 'electric'
                                        ? 'bg-yellow-950/95 border-yellow-300/80 text-yellow-100 shadow-yellow-950/60'
                                        : 'bg-slate-900/95 border-white/30 text-white'
                        }`}
                      >
                        {hud.bossAlertTone === 'azure' && (
                          <Shield className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                        )}
                        {hud.bossAlertTone === 'jump' && (
                          <ArrowUp className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        )}
                        {hud.bossAlertTone === 'frost' && (
                          <Snowflake className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                        )}
                        {(hud.bossAlertTone === 'fire' ||
                          hud.bossAlertTone === 'enrage') && (
                          <Flame
                            className={`w-3.5 h-3.5 shrink-0 ${
                              hud.bossAlertTone === 'enrage'
                                ? 'text-rose-300'
                                : 'text-orange-300'
                            }`}
                          />
                        )}
                        {hud.bossAlertTone === 'electric' && (
                          <Zap className="w-3.5 h-3.5 text-yellow-300 shrink-0" />
                        )}
                        <span>{localizedBossAlert}</span>
                      </div>
                    )}
                  </div>
                )}
            </>
          ) : (
            <>
              <div className="relative flex items-center justify-center">
                <div className="font-num text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-none drop-shadow-[0_3px_10px_rgba(2,6,23,0.85)]">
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
                    className={`animate-points-float absolute -right-8 sm:-right-9 top-0 font-num text-xs sm:text-sm font-extrabold ${comboTierColor}`}
                  >
                    +{hud.lastPoints}
                  </span>
                )}
              </div>

              {hud.isMinigame && hud.phase !== 'title' ? (
                <div className="mt-1 sm:mt-1.5 w-28 sm:w-44 h-2 rounded-full bg-slate-950/90 border border-fuchsia-400/45 overflow-hidden p-0.5 shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-fuchsia-500 via-purple-400 to-cyan-300 transition-all duration-100 shadow-[0_0_10px_rgba(236,72,153,0.75)]"
                    style={{
                      width: `${Math.min(100, Math.round(hud.minigameProgress * 100))}%`,
                    }}
                  />
                </div>
              ) : (
                hud.stageGoal !== null &&
                hud.phase !== 'title' && (
                  <div className="mt-1 sm:mt-1.5 w-28 sm:w-44 h-2 rounded-full bg-slate-950/90 border border-white/20 overflow-hidden p-0.5 shadow-inner">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-200 shadow-[0_0_10px_rgba(251,191,36,0.7)]"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )
              )}
            </>
          )}
        </div>

        {/* Right: Live Gems + Audio Mute + Icon-Only Settings + Pause Controls + Powerups */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5 sm:gap-2 justify-self-end">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {hud.phase !== 'title' && (
              <div
                className="relic-hud-btn hidden sm:flex h-11 items-center gap-1.5 rounded-xl border border-cyan-300/30 px-3 text-white"
                aria-label={`${ui.gems}: ${hud.coins}`}
              >
                <GemCoinIcon size={16} />
                <span className="font-num text-sm font-extrabold leading-none text-cyan-100">
                  {hud.coins}
                </span>
              </div>
            )}

            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onToggleMute}
              aria-label={muted ? ui.unmuteSound : ui.muteSound}
              className="relic-hud-btn flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-white/25 text-white hover:border-amber-300/60 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300" />
              ) : (
                <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-sky-200" />
              )}
            </button>

            {!isCutscene && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onOpenSettings}
                aria-label={ui.settings}
                className="relic-hud-btn flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-white/25 text-white hover:border-amber-300/60 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-amber-200" />
              </button>
            )}

            {hud.phase === 'playing' && (
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onPause}
                aria-label={ui.paused}
                className="relic-hud-btn flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl border border-white/25 text-white hover:border-amber-300/60 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>

          {hud.phase === 'playing' && (
            <div
              className="relic-panel flex flex-col items-end gap-1 sm:gap-1.5 rounded-xl sm:rounded-2xl border border-white/20 p-1 sm:p-1.5"
              role="group"
              aria-label={ui.powerups}
            >
              {hud.equippedPowerups.map((powerupId, slotIndex) => {
                const p = getPowerupSpec(powerupId);
                const locP = getLocalizedPowerup(lang, p);
                const count = hud.powerupCounts[p.id] ?? 0;
                const activeSec =
                  p.id === 'shield'
                    ? hud.activePowerups.shieldSec
                    : p.id === 'doubleCoins'
                      ? hud.activePowerups.doubleCoinsSec
                      : p.id === 'slowTime'
                        ? hud.activePowerups.slowTimeSec
                        : 0;
                const isActive = activeSec > 0;
                const disabledInMinigame = hud.isMinigame && p.id === 'slowTime';
                const isDisabled = count <= 0 || disabledInMinigame;
                const Icon = getPowerupIconComponent(p.id);
                const slotHotkey = slotIndex + 1;

                return (
                  <button
                    key={`${slotIndex}-${p.id}`}
                    type="button"
                    disabled={isDisabled}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => onActivatePowerup(slotIndex)}
                    title={`${locP.name} [${slotHotkey}]`}
                    aria-label={`${locP.name} [${slotHotkey}]`}
                    className={`relative min-h-[34px] sm:min-h-[42px] flex items-center justify-between gap-2 sm:gap-2.5 rounded-lg sm:rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'cta-sheen bg-slate-800 border-amber-300 text-white shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                        : !isDisabled
                          ? 'relic-subpanel hover:border-amber-300/50 border-white/15 text-white cursor-pointer active:scale-95'
                          : 'bg-slate-950/60 border-white/10 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Icon
                      className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0"
                      style={{
                        color: !isDisabled || isActive ? p.accentHex : undefined,
                      }}
                    />
                    {isActive ? (
                      <span className="font-num text-[11px] sm:text-xs text-amber-300">
                        {Math.ceil(activeSec)}s
                      </span>
                    ) : disabledInMinigame ? (
                      <span className="font-num text-[11px] text-slate-500">
                        —
                      </span>
                    ) : (
                      <span className="font-num text-[11px] sm:text-xs text-slate-200">
                        ×{count}
                      </span>
                    )}
                    <span className="inline-flex items-center justify-center rounded bg-slate-950/90 border border-white/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] text-slate-300 font-num leading-none">
                      {slotHotkey}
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
        <div
          className="pointer-events-none relative z-30 flex items-center justify-center px-4 pb-3 sm:pb-4 pt-6"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.72) 100%)',
          }}
        >
          <p className="max-w-3xl text-center text-sm sm:text-base md:text-lg font-medium leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,1)]">
            <span className="font-display font-extrabold text-amber-300">
              {localizedBoss.name}:
            </span>{' '}
            {hud.phase === 'boss_cutscene'
              ? localizedBoss.dialog
              : localizedBoss.defeatDialog}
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
                  className="cta-sheen min-h-[44px] sm:min-h-[50px] flex flex-col items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-b from-sky-300 to-sky-500 hover:brightness-110 active:scale-95 border-2 border-sky-100 px-4 sm:px-6 py-1.5 sm:py-2 text-slate-950 shadow-[0_0_28px_rgba(56,189,248,0.65)] cursor-pointer transition-all"
                >
                  <span className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide">
                    <Snowflake className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{ui.mashToThaw}</span>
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
                    className="cta-sheen min-h-[42px] sm:min-h-[48px] flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 active:scale-95 border border-amber-100 px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 shadow-[0_0_22px_rgba(251,191,36,0.5)] cursor-pointer transition-all"
                  >
                    <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>{ui.jumpSpace}</span>
                  </button>
                )
              )}

              {hud.canHoldShield && !hud.isFrozen && (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    onRepelParry();
                  }}
                  className={`relative min-h-[42px] sm:min-h-[48px] flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer transition-all select-none ${
                    hud.isHoldingShield
                      ? 'cta-sheen bg-gradient-to-b from-teal-300 to-teal-500 border-teal-100 text-slate-950 scale-95 shadow-[0_0_28px_rgba(45,212,191,0.85)]'
                      : hud.sharkParryAlert
                        ? 'cta-sheen bg-gradient-to-b from-amber-300 to-teal-400 border-yellow-100 text-slate-950 shadow-[0_0_28px_rgba(250,204,21,0.85)]'
                        : 'relic-hud-btn hover:border-teal-300/80 border-teal-400/60 text-teal-200 shadow-[0_0_18px_rgba(20,184,166,0.3)]'
                  }`}
                >
                  {hud.sharkParryAlert && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-950 text-amber-300 font-num text-xs font-black border border-amber-300">
                      !
                    </span>
                  )}
                  <Shield className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>
                    {hud.isHoldingShield
                      ? ui.repelShieldActive
                      : ui.holdERepelShield}
                  </span>
                </button>
              )}
            </div>
          )}

          {showTurnHints && (
            <div className="flex items-center justify-between w-full max-w-4xl mx-auto sm:px-7">
              <div className="relic-hud-btn flex items-center gap-1.5 sm:gap-2 rounded-xl border border-white/20 px-3 py-1.5 text-[11px] sm:text-sm font-semibold text-white whitespace-nowrap">
                <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
                <span>{ui.tapLeftHint}</span>
              </div>
              <div className="relic-hud-btn flex items-center gap-1.5 sm:gap-2 rounded-xl border border-white/20 px-3 py-1.5 text-[11px] sm:text-sm font-semibold text-white whitespace-nowrap">
                <span>{ui.tapRightHint}</span>
                <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

