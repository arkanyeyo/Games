import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud, TapRipple } from './components/GameHud';
import { GameModals } from './components/GameModals';
import { LevelMapModal } from './components/LevelMapModal';
import {
  createInitialCompletedLevels,
  createInitialHighestLevels,
  generateDailyMissionsForDate,
  getLocalDateKey,
} from './game/catalog';
import { StonegateEngine } from './game/StonegateEngine';
import {
  GameMode,
  HudSnapshot,
  IslandId,
  MAX_HEARTS,
  PowerupType,
  StoneSkinId,
} from './game/types';

const INITIAL_DATE_KEY = getLocalDateKey();

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  mode: 'progressive',
  score: 0,
  bestScore: 0,
  coins: 0,
  runCoins: 0,
  bonusChestCoins: 0,
  hearts: MAX_HEARTS,
  maxHearts: MAX_HEARTS,
  isTutorialUnlimitedHearts: true,
  streak: 0,
  maxStreak: 0,
  multiplier: 1,
  lastPoints: 0,
  speedScale: 1,
  difficultyLevel: 1,
  leftShape: 'square',
  rightShape: 'triangle',
  bossFacingShape: 'triangle',
  nextShape: null,
  turnCount: 0,
  activeIsland: 'meadow',
  activeLevel: 1,
  globalLevel: 1,
  unlockedIslands: ['meadow'],
  completedIslands: [],
  highestLevelByIsland: createInitialHighestLevels(),
  completedLevelsByIsland: createInitialCompletedLevels(),
  newlyUnlockedIsland: null,
  stageGoal: 8,
  equippedSkin: 'limestone',
  unlockedSkins: ['limestone'],
  powerupCounts: {
    shield: 2,
    doubleCoins: 2,
    slowTime: 2,
  },
  activePowerups: {
    shieldSec: 0,
    doubleCoinsSec: 0,
    slowTimeSec: 0,
  },
  dailyMissions: generateDailyMissionsForDate(INITIAL_DATE_KEY),
  dailyMissionsDate: INITIAL_DATE_KEY,
  isBossLevel: false,
  bossName: null,
  bossHp: 0,
  bossMaxHp: 4,
  bossState: 'none',
  bossStunShape: null,
  bossStunProgress: 0,
  bossBarrageProgress: 0,
  cutsceneProgress: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<StonegateEngine | null>(null);
  const tapSeqRef = useRef(0);
  const rippleSeqRef = useRef(0);
  const rippleTimersRef = useRef<number[]>([]);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [muted, setMuted] = useState(false);
  const [levelMapOpen, setLevelMapOpen] = useState(false);
  const [tapSide, setTapSide] = useState<{
    side: 'left' | 'right';
    seq: number;
  } | null>(null);
  const [ripples, setRipples] = useState<TapRipple[]>([]);

  const spawnRipple = useCallback(
    (x: number, y: number, color: string, scale = 1) => {
      rippleSeqRef.current += 1;
      const id = rippleSeqRef.current;
      setRipples((prev) => [...prev.slice(-7), { id, x, y, color, scale }]);
      const timer = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
        rippleTimersRef.current = rippleTimersRef.current.filter((t) => t !== timer);
      }, 520);
      rippleTimersRef.current.push(timer);
    },
    [],
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new StonegateEngine(
      container,
      (snapshot) => {
        setHud(snapshot);
      },
      (x, y, color, multiplier, isTierUp) => {
        const scale = 1 + (multiplier - 1) * 0.22 + (isTierUp ? 0.3 : 0);
        spawnRipple(x, y, color, scale);
        try {
          navigator.vibrate?.(isTierUp ? [12, 24, 18] : 8);
        } catch {
          // Ignore unsupported vibration environments
        }
      },
    );
    engineRef.current = engine;
    setMuted(engine.audio.isMuted());

    return () => {
      for (const id of rippleTimersRef.current) {
        clearTimeout(id);
      }
      rippleTimersRef.current = [];
      engine.dispose();
      engineRef.current = null;
    };
  }, [spawnRipple]);

  const triggerTurn = useCallback((side: 'left' | 'right') => {
    const engine = engineRef.current;
    if (!engine || engine.getPhase() !== 'playing') return;
    engine.turnStone(side);
    tapSeqRef.current += 1;
    setTapSide({ side, seq: tapSeqRef.current });
  }, []);

  const handleStart = useCallback(() => {
    setLevelMapOpen(false);
    engineRef.current?.startGame();
  }, []);

  const handlePause = useCallback(() => {
    engineRef.current?.pauseGame();
  }, []);

  const handleResume = useCallback(() => {
    engineRef.current?.resumeGame();
  }, []);

  const handleMainMenu = useCallback(() => {
    setLevelMapOpen(false);
    engineRef.current?.goToMainMenu();
  }, []);

  const handleSetMode = useCallback((mode: GameMode) => {
    engineRef.current?.setGameMode(mode);
  }, []);

  const handleSelectLevel = useCallback(
    (islandId: IslandId, level: number, autoStart = false) => {
      setLevelMapOpen(false);
      engineRef.current?.selectLevel(islandId, level, autoStart);
    },
    [],
  );

  const handleBuyOrEquipSkin = useCallback((id: StoneSkinId) => {
    engineRef.current?.buyOrEquipSkin(id);
  }, []);

  const handlePreviewSkin = useCallback((id: StoneSkinId | null) => {
    engineRef.current?.previewStoneSkin(id);
  }, []);

  const handleActivatePowerup = useCallback((type: PowerupType) => {
    engineRef.current?.activatePowerup(type);
  }, []);

  const handleBuyPowerup = useCallback((type: PowerupType) => {
    engineRef.current?.buyPowerup(type);
  }, []);

  const handleClaimDailyMission = useCallback((id: string) => {
    engineRef.current?.claimDailyMission(id);
  }, []);

  const handleNextLevel = useCallback(() => {
    setLevelMapOpen(false);
    engineRef.current?.startNextLevel();
  }, []);

  const handleSkipCutscene = useCallback(() => {
    engineRef.current?.skipCutscene();
  }, []);

  const handleOpenLevelMap = useCallback(() => {
    setLevelMapOpen(true);
  }, []);

  const handleCloseLevelMap = useCallback(() => {
    setLevelMapOpen(false);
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
      if (levelMapOpen) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setLevelMapOpen(false);
        }
        return;
      }

      const engine = engineRef.current;
      if (!engine) return;
      const phase = engine.getPhase();

      if (phase === 'boss_cutscene') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
          e.preventDefault();
          engine.skipCutscene();
        }
      } else if (phase === 'playing') {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          e.preventDefault();
          triggerTurn('left');
        } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          e.preventDefault();
          triggerTurn('right');
        } else if (e.code === 'Digit1') {
          e.preventDefault();
          engine.activatePowerup('shield');
        } else if (e.code === 'Digit2') {
          e.preventDefault();
          engine.activatePowerup('doubleCoins');
        } else if (e.code === 'Digit3') {
          e.preventDefault();
          engine.activatePowerup('slowTime');
        } else if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          engine.pauseGame();
        }
      } else if (phase === 'gameover') {
        if (e.code === 'Enter' || e.code === 'Space') {
          e.preventDefault();
          engine.startGame();
        }
      } else if (phase === 'paused') {
        if (
          e.code === 'Escape' ||
          e.code === 'KeyP' ||
          e.code === 'Enter' ||
          e.code === 'Space'
        ) {
          e.preventDefault();
          engine.resumeGame();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [levelMapOpen, triggerTurn]);

  // Zero-latency mobile & desktop pointer tap across left/right halves of the screen
  const handleViewportPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (levelMapOpen) return;
      const engine = engineRef.current;
      if (!engine) return;
      engine.audio.unlock();
      if (engine.getPhase() !== 'playing') return;
      // Only handle primary button for mouse; all touches trigger immediately
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      const width = window.innerWidth || e.currentTarget.clientWidth;
      const side: 'left' | 'right' = e.clientX < width / 2 ? 'left' : 'right';
      triggerTurn(side);
    },
    [levelMapOpen, triggerTurn],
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
        ripples={ripples}
        onToggleMute={handleToggleMute}
        onPause={handlePause}
        onSkipCutscene={handleSkipCutscene}
        onActivatePowerup={handleActivatePowerup}
      />

      {/* Title, Shop, Missions, Pause, Victory, and Game Over overlays */}
      <GameModals
        hud={hud}
        onStart={handleStart}
        onResume={handleResume}
        onRestart={handleStart}
        onMainMenu={handleMainMenu}
        onSetMode={handleSetMode}
        onBuyOrEquipSkin={handleBuyOrEquipSkin}
        onPreviewSkin={handlePreviewSkin}
        onBuyPowerup={handleBuyPowerup}
        onClaimDailyMission={handleClaimDailyMission}
        onNextLevel={handleNextLevel}
        onOpenLevelMap={handleOpenLevelMap}
      />

      {/* 225-Level Winding Progression Map */}
      <LevelMapModal
        open={levelMapOpen}
        hud={hud}
        onClose={handleCloseLevelMap}
        onSelectLevel={handleSelectLevel}
      />
    </main>
  );
}
