import React from 'react';
import { Pause, RotateCcw, RotateCw, Volume2, VolumeX } from 'lucide-react';
import { HudSnapshot, SHAPE_SPECS } from '../game/types';
import { ShapeGlyph, ShieldHeartIcon } from './ShapeIcons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  tapSide: { side: 'left' | 'right'; seq: number } | null;
  onToggleMute: () => void;
  onPause: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  hud,
  muted,
  tapSide,
  onToggleMute,
  onPause,
}) => {
  const showTurnHints = hud.phase === 'playing' && hud.turnCount < 3;
  const leftSpec = SHAPE_SPECS[hud.leftShape];
  const rightSpec = SHAPE_SPECS[hud.rightShape];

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

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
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
        {/* Left: 5 Shield Hearts + Scaling Combo Multiplier Counter */}
        <div className="flex flex-col gap-1.5 justify-self-start">
          <div
            className="flex items-center gap-1 sm:gap-1.5"
            aria-label={`Shields remaining: ${hud.hearts} of ${hud.maxHearts}`}
          >
            {Array.from({ length: hud.maxHearts }).map((_, idx) => (
              <ShieldHeartIcon key={idx} active={idx < hud.hearts} />
            ))}
          </div>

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
        </div>

        {/* Center: Score + Floating Points Gain + Front-Left & Front-Right Hole Readout */}
        {hud.phase !== 'title' ? (
          <div className="flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div className="font-num text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none drop-shadow-[0_2px_6px_rgba(12,74,110,0.55)]">
                {hud.score}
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

            <div className="mt-1.5 flex items-center gap-2.5 rounded-lg bg-slate-900/80 border border-white/20 px-3 py-1 text-xs font-medium text-white whitespace-nowrap">
              <span className="flex items-center gap-1">
                <span className="text-slate-400">L</span>
                <ShapeGlyph type={hud.leftShape} size={14} />
                <span>{leftSpec.label}</span>
              </span>
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <ShapeGlyph type={hud.rightShape} size={14} />
                <span>{rightSpec.label}</span>
                <span className="text-slate-400">R</span>
              </span>
            </div>

            {hud.phase === 'playing' && hud.speedScale > 1 && (
              <div className="mt-1 text-[11px] font-semibold text-white/90 font-num drop-shadow-[0_1px_3px_rgba(15,23,42,0.75)]">
                Speed {hud.speedScale.toFixed(1)}x
              </div>
            )}
          </div>
        ) : (
          <div />
        )}

        {/* Right: Audio Mute & Pause Controls (>= 44px touch targets) */}
        <div className="pointer-events-auto flex items-center gap-2 justify-self-end">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/80 border border-white/25 text-white hover:bg-slate-900 active:scale-95 transition-transform focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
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

      {/* Bottom subtle tap guidance during first 3 turns */}
      <div
        className={`flex items-end justify-between px-6 pb-7 sm:px-12 sm:pb-8 transition-opacity duration-300 ${
          showTurnHints ? 'opacity-95' : 'opacity-0'
        }`}
      >
        <div className="flex items-center gap-2 rounded-lg bg-slate-900/75 border border-white/20 px-3 py-1.5 text-xs sm:text-sm font-medium text-white">
          <RotateCcw className="w-4 h-4 text-amber-400" />
          <span>Tap Left · 90°</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-slate-900/75 border border-white/20 px-3 py-1.5 text-xs sm:text-sm font-medium text-white">
          <span>Tap Right · 90°</span>
          <RotateCw className="w-4 h-4 text-amber-400" />
        </div>
      </div>
    </div>
  );
};
