import React from 'react';
import { HudSnapshot } from '../game/types';
import { ShapeGlyph, StonegateTitleLockup } from './ShapeIcons';

interface GameModalsProps {
  hud: HudSnapshot;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
}

export const GameModals: React.FC<GameModalsProps> = ({
  hud,
  onStart,
  onResume,
  onRestart,
}) => {
  if (hud.phase === 'title') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-6 py-8 sm:py-10">
        {/* Top negative space: bespoke SVG title lockup + quiet 1-line subtitle */}
        <div className="flex flex-col items-center text-center mt-1 sm:mt-2">
          <StonegateTitleLockup />
          <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-900 bg-white/75 rounded-lg px-3.5 py-1 max-w-xs sm:max-w-md text-balance shadow-sm">
            Turn the stone horizontally 90° to align shapes flying from the side.
          </p>
        </div>

        {/* Center stays completely clear so the live 3D island & monolith shine */}
        <div aria-hidden="true" className="flex-1" />

        {/* Bottom CTA & single flat control hint */}
        <div className="pointer-events-auto flex flex-col items-center gap-3 mb-1 sm:mb-3">
          {hud.bestScore > 0 && (
            <div className="text-xs sm:text-sm font-bold text-slate-900 bg-white/75 rounded-md px-3 py-0.5 font-num">
              Best Score · {hud.bestScore}
            </div>
          )}

          <div
            className="flex items-center gap-3.5 rounded-xl bg-slate-900/80 border border-white/20 px-4 py-1.5"
            aria-hidden="true"
          >
            <ShapeGlyph type="triangle" size={18} />
            <ShapeGlyph type="square" size={18} />
            <ShapeGlyph type="circle" size={18} />
            <ShapeGlyph type="diamond" size={18} />
          </div>

          <button
            type="button"
            onClick={onStart}
            className="min-h-[48px] px-10 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display font-bold text-base sm:text-lg tracking-wide shadow-lg shadow-slate-900/25 border-2 border-amber-200 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white"
          >
            Start Game
          </button>

          <p className="text-xs font-medium text-slate-900 bg-white/70 rounded-md px-3 py-1 text-center">
            Tap Left or Right to turn 90° · A / D or Arrow keys
          </p>
        </div>
      </div>
    );
  }

  if (hud.phase === 'paused') {
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 px-6">
        <div className="w-full max-w-xs rounded-2xl bg-[#0F172A] border border-white/20 p-6 text-center shadow-2xl">
          <h2 className="font-display text-2xl font-bold text-white">
            Paused
          </h2>
          <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-300 font-num">
            <span>Score {hud.score}</span>
            <span aria-hidden="true">·</span>
            <span>Best {hud.bestScore}</span>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={onResume}
              className="min-h-[44px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-base transition-colors cursor-pointer whitespace-nowrap"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={onRestart}
              className="min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Restart
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (hud.phase === 'gameover') {
    const isNewBest = hud.score > 0 && hud.score >= hud.bestScore;
    return (
      <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 px-6">
        <div className="w-full max-w-xs rounded-2xl bg-[#0F172A] border border-white/20 p-6 text-center shadow-2xl">
          <h2 className="font-display text-2xl font-bold text-white">
            Stone Shattered
          </h2>
          {isNewBest && (
            <p className="mt-1 text-xs font-medium text-amber-400">
              New Best Record
            </p>
          )}

          <div className="mt-5 grid grid-cols-3 gap-3 border-y border-white/15 py-4">
            <div>
              <div className="text-xs text-slate-400">Score</div>
              <div className="mt-0.5 font-num text-xl font-bold text-white">
                {hud.score}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Best</div>
              <div className="mt-0.5 font-num text-xl font-bold text-amber-400">
                {hud.bestScore}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Streak</div>
              <div className="mt-0.5 font-num text-xl font-bold text-slate-200">
                {hud.maxStreak}x
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRestart}
            className="mt-6 min-h-[48px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display font-bold text-base transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  return null;
};
