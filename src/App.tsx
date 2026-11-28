import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { StonegateEngine } from './game/StonegateEngine';
import { HudSnapshot, MAX_HEARTS } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  score: 0,
  bestScore: 0,
  hearts: MAX_HEARTS,
  maxHearts: MAX_HEARTS,
  streak: 0,
  maxStreak: 0,
  multiplier: 1,
  lastPoints: 0,
  speedScale: 1,
  difficultyLevel: 1,
  leftShape: 'square',
  rightShape: 'triangle',
  nextShape: null,
  turnCount: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<StonegateEngine | null>(null);
  const tapSeqRef = useRef(0);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [tapSide, setTapSide] = useState<{
    side: 'left' | 'right';
    seq: number;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new StonegateEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    setMuted(engine.audio.isMuted());

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const triggerTurn = useCallback((side: 'left' | 'right') => {
    const engine = engineRef.current;
    if (!engine || engine.getPhase() !== 'playing') return;
    engine.turnStone(side);
    tapSeqRef.current += 1;
    setTapSide({ side, seq: tapSeqRef.current });
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current?.startGame();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      const engine = engineRef.current;
      if (engine) {
        engine.audio.setMuted(next);
        if (!next) {
          engine.audio.unlock();
          engine.audio.playPause(true);
        }
      }
      return next;
    });
  }, []);

  // Keyboard support (A/D, ArrowLeft/ArrowRight, Enter/Space, Escape/P)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const engine = engineRef.current;
      if (!engine) return;
      const phase = engine.getPhase();

      if (phase === 'playing') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          triggerTurn('left');
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          triggerTurn('right');
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          engine.pauseGame();
        }
      } else if (phase === 'title' || phase === 'gameover') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.startGame();
        }
      } else if (phase === 'paused') {
        if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.resumeGame();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerTurn]);

  // Zero-latency mobile & desktop pointer tap across left/right halves of the screen
  const handleViewportPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const engine = engineRef.current;
      if (!engine || engine.getPhase() !== 'playing') return;
      // Only handle primary button for mouse; all touches trigger immediately
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const width = window.innerWidth || e.currentTarget.clientWidth;
      const side: 'left' | 'right' = e.clientX < width / 2 ? 'left' : 'right';
      triggerTurn(side);
    },
    [triggerTurn],
  );

  return (
    <main
      className="relative h-[100dvh] w-full overflow-hidden bg-[#0B0F19] select-none touch-none"
      onPointerDown={handleViewportPointerDown}
    >
      {/* Isolated Three.js WebGL Mount Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full"
        aria-label="3D Stonegate arena"
      />

      {/* Low-occlusion HUD */}
      <GameHud
        hud={hud}
        muted={muted}
        tapSide={tapSide}
        onToggleMute={handleToggleMute}
        onPause={handlePause}
      />

      {/* Title, Pause, and Game Over overlays */}
      <GameModals
        hud={hud}
        onStart={handleStart}
        onResume={handleResume}
        onRestart={handleStart}
      />
    </main>
  );
}
