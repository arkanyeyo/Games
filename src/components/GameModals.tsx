import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Coins,
  Map,
  Palette,
  Shield,
  Skull,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  getIslandSpec,
  getLevelSpec,
  getNextIslandSpec,
  getSkinSpec,
  POWERUP_SPECS,
  STONE_SKINS,
} from '../game/catalog';
import {
  GameMode,
  HudSnapshot,
  LEVELS_PER_ISLAND,
  PowerupType,
  StoneSkinId,
  TOTAL_LEVELS,
} from '../game/types';
import {
  GemCoinIcon,
  ShapeGlyph,
  StonegateTitleLockup,
} from './ShapeIcons';

interface GameModalsProps {
  hud: HudSnapshot;
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
  onSetMode: (mode: GameMode) => void;
  onBuyOrEquipSkin: (id: StoneSkinId) => void;
  onPreviewSkin: (id: StoneSkinId | null) => void;
  onBuyPowerup: (type: PowerupType) => void;
  onClaimDailyMission: (id: string) => void;
  onNextLevel: () => void;
  onOpenLevelMap: () => void;
}

type MenuDrawer = 'none' | 'shop' | 'missions';
type ShopTab = 'skins' | 'powerups';

export const GameModals: React.FC<GameModalsProps> = ({
  hud,
  onStart,
  onResume,
  onRestart,
  onMainMenu,
  onSetMode,
  onBuyOrEquipSkin,
  onPreviewSkin,
  onBuyPowerup,
  onClaimDailyMission,
  onNextLevel,
  onOpenLevelMap,
}) => {
  const isTitle = hud.phase === 'title';
  const [drawer, setDrawer] = useState<MenuDrawer>('none');
  const [shopTab, setShopTab] = useState<ShopTab>('skins');
  const [inspectedSkinId, setInspectedSkinId] = useState<StoneSkinId>(
    hud.equippedSkin,
  );

  // Close drawers when leaving the Main Menu and reset 3D skin preview
  useEffect(() => {
    if (!isTitle) {
      setDrawer('none');
      onPreviewSkin(null);
    }
  }, [isTitle, onPreviewSkin]);

  useEffect(() => {
    if (drawer !== 'shop') {
      setInspectedSkinId(hud.equippedSkin);
    }
  }, [drawer, hud.equippedSkin]);

  const activeIsland = getIslandSpec(hud.activeIsland);
  const activeLevelSpec = getLevelSpec(hud.activeIsland, hud.activeLevel);
  const inspectedSkin = getSkinSpec(inspectedSkinId);
  const isInspectedOwned = hud.unlockedSkins.includes(inspectedSkin.id);
  const isInspectedEquipped = hud.equippedSkin === inspectedSkin.id;
  const canAffordInspected = hud.coins >= inspectedSkin.cost;
  const claimableMissionsCount = hud.dailyMissions.filter(
    (m) => !m.claimed && m.progress >= m.target,
  ).length;

  const newlyUnlockedSpec = hud.newlyUnlockedIsland
    ? getIslandSpec(hud.newlyUnlockedIsland)
    : null;
  const nextIslandSpec = getNextIslandSpec(hud.activeIsland);
  const hasNextLevelInIsland = hud.activeLevel < LEVELS_PER_ISLAND;
  const canPlayNextIsland =
    !hasNextLevelInIsland &&
    nextIslandSpec !== null &&
    hud.unlockedIslands.includes(nextIslandSpec.id);
  const hasNextStage = hasNextLevelInIsland || canPlayNextIsland;

  const openShop = () => {
    setInspectedSkinId(hud.equippedSkin);
    setShopTab('skins');
    onPreviewSkin(hud.equippedSkin);
    setDrawer('shop');
  };

  const openMissions = () => {
    onPreviewSkin(null);
    setDrawer('missions');
  };

  const closeDrawer = () => {
    onPreviewSkin(null);
    setDrawer('none');
  };

  const handleSelectSkinCard = (id: StoneSkinId) => {
    setInspectedSkinId(id);
    onPreviewSkin(id);
  };

  return (
    <>
      {/* Main Menu Overlay — keeps center 3D stone & orbiting shapes unobstructed */}
      <div
        aria-hidden={!isTitle}
        className={`fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-6 sm:px-6 sm:py-8 transition-all duration-500 ease-out ${
          isTitle
            ? 'opacity-100 scale-100 pointer-events-none'
            : 'opacity-0 scale-105 pointer-events-none'
        }`}
      >
        {/* Top lockup */}
        <div
          className={`flex flex-col items-center text-center mt-8 sm:mt-2 transition-all duration-400 ease-out ${
            isTitle
              ? drawer === 'none'
                ? 'translate-y-0 opacity-100'
                : '-translate-y-3 opacity-85 scale-90'
              : '-translate-y-6 opacity-0'
          }`}
        >
          <StonegateTitleLockup />
        </div>

        {/* Center stays completely clear so the live 3D stone, skin, and island shine */}
        <div aria-hidden="true" className="flex-1" />

        {/* Bottom Dock: Primary Controls OR Skin Shop / Islands Drawer */}
        <div
          className={`w-full flex flex-col items-center transition-transform duration-500 ease-out ${
            isTitle
              ? 'pointer-events-auto translate-y-0'
              : 'pointer-events-none translate-y-6'
          }`}
        >
          {drawer === 'none' && (
            <div className="flex flex-col items-center gap-2.5 sm:gap-3 mb-1">
              {/* Unboxed status metadata line */}
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-bold text-slate-900 bg-white/85 rounded-lg px-3.5 py-1 font-num shadow-sm">
                <span>{activeIsland.name}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {hud.mode === 'progressive'
                    ? activeLevelSpec.isBoss
                      ? `Level 15/15 · ${activeIsland.boss.name}`
                      : `Level ${hud.activeLevel}/15 · Goal ${activeLevelSpec.targetScore}`
                    : `Endless · Best ${hud.bestScore}`}
                </span>
              </div>

              {/* Segmented Game Mode Selector (Progressive vs Endless) */}
              <div
                className="flex items-center gap-1 rounded-xl bg-slate-900/90 border border-white/20 p-1"
                role="group"
                aria-label="Game mode"
              >
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={() => onSetMode('progressive')}
                  className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.mode === 'progressive'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Progressive
                </button>
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={() => onSetMode('endless')}
                  className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.mode === 'endless'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Endless
                </button>
              </div>

              {/* Primary CTA + Level Map, Stone Shop & Daily Missions buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={onOpenLevelMap}
                  className="min-h-[48px] flex items-center gap-2 px-3.5 sm:px-4 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Map className="w-4 h-4 text-cyan-300" />
                  <span>Level Map</span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={onStart}
                  className={`min-h-[48px] flex items-center gap-2 px-7 sm:px-8 py-3 rounded-xl active:scale-[0.98] font-display font-bold text-base sm:text-lg tracking-wide shadow-lg shadow-slate-900/25 border-2 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white ${
                    hud.mode === 'progressive' && activeLevelSpec.isBoss
                      ? 'bg-rose-500 hover:bg-rose-400 text-white border-rose-200'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-200'
                  }`}
                >
                  {hud.mode === 'progressive' && activeLevelSpec.isBoss && (
                    <Skull className="w-5 h-5" />
                  )}
                  <span>
                    {hud.mode === 'progressive'
                      ? activeLevelSpec.isBoss
                        ? 'Boss Fight'
                        : `Play Lv ${hud.activeLevel}`
                      : 'Start Endless'}
                  </span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openShop}
                  className="min-h-[48px] flex items-center gap-2 px-3.5 sm:px-4 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Palette className="w-4 h-4 text-amber-300" />
                  <span>Stone Shop</span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openMissions}
                  className="relative min-h-[48px] flex items-center gap-2 px-3.5 sm:px-4 py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Target className="w-4 h-4 text-emerald-300" />
                  <span>Missions</span>
                  {claimableMissionsCount > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-400 px-1 font-num text-[11px] font-extrabold text-slate-950">
                      {claimableMissionsCount}
                    </span>
                  )}
                </button>
              </div>

              <div
                className="flex items-center gap-3 text-xs font-medium text-slate-900 bg-white/80 rounded-md px-3 py-1"
                aria-hidden="true"
              >
                <span className="flex items-center gap-1.5">
                  <ShapeGlyph type="triangle" size={14} />
                  <ShapeGlyph type="square" size={14} />
                  <ShapeGlyph type="circle" size={14} />
                  <ShapeGlyph type="diamond" size={14} />
                </span>
                <span>·</span>
                <span>Tap Left or Right · A / D</span>
              </div>
            </div>
          )}

          {/* Stone Shop Drawer (Skins + Powerups) */}
          {drawer === 'shop' && (
            <div className="animate-modal-in w-full max-w-2xl rounded-2xl bg-[#0F172A] border border-white/20 p-4 sm:p-5 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    Stone Shop
                  </h2>
                  <div className="flex items-center gap-1 rounded-xl bg-slate-900 border border-white/15 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShopTab('skins');
                        onPreviewSkin(inspectedSkinId);
                      }}
                      className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        shopTab === 'skins'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Skins ({hud.unlockedSkins.length}/{STONE_SKINS.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShopTab('powerups');
                        onPreviewSkin(null);
                      }}
                      className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        shopTab === 'powerups'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Powerups
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 font-num">
                    <GemCoinIcon size={16} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close Stone Shop"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {shopTab === 'skins' ? (
                <>
                  <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {STONE_SKINS.map((skin) => {
                      const owned = hud.unlockedSkins.includes(skin.id);
                      const equipped = hud.equippedSkin === skin.id;
                      const selected = inspectedSkin.id === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => handleSelectSkinCard(skin.id)}
                          className={`flex flex-col items-center gap-1.5 rounded-xl p-2.5 text-center transition-colors cursor-pointer border ${
                            selected
                              ? 'bg-slate-800 border-amber-400'
                              : 'bg-slate-900/90 border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div
                            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/20"
                            style={{
                              background: `linear-gradient(145deg, ${skin.swatchPrimary}, ${skin.swatchSecondary})`,
                            }}
                          >
                            <span
                              className="h-3.5 w-3.5 rotate-45 rounded-[2px]"
                              style={{ backgroundColor: skin.swatchAccent }}
                            />
                          </div>

                          <span className="w-full truncate text-xs font-semibold text-white">
                            {skin.name}
                          </span>

                          <span className="flex items-center gap-1 text-[11px] font-num">
                            {equipped ? (
                              <span className="text-emerald-400 font-semibold">
                                Equipped
                              </span>
                            ) : owned ? (
                              <span className="text-slate-300">Owned</span>
                            ) : (
                              <>
                                <GemCoinIcon size={12} />
                                <span
                                  className={
                                    hud.coins >= skin.cost
                                      ? 'text-amber-300 font-bold'
                                      : 'text-slate-400'
                                  }
                                >
                                  {skin.cost}
                                </span>
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected skin action footer */}
                  <div className="mt-3 pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">
                        {inspectedSkin.name}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {inspectedSkin.tagline}
                      </div>
                    </div>

                    {isInspectedEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[44px] flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-semibold text-sm whitespace-nowrap shrink-0"
                      >
                        <Check className="w-4 h-4" />
                        <span>Equipped</span>
                      </button>
                    ) : isInspectedOwned ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipSkin(inspectedSkin.id)}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Equip Skin
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAffordInspected}
                        onClick={() => onBuyOrEquipSkin(inspectedSkin.id)}
                        className={`min-h-[44px] flex items-center gap-1.5 px-5 py-2 rounded-xl font-display font-bold text-sm transition-colors whitespace-nowrap shrink-0 ${
                          canAffordInspected
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <GemCoinIcon size={15} />
                        <span className="font-num">
                          {canAffordInspected
                            ? `Unlock · ${inspectedSkin.cost}`
                            : `Need ${inspectedSkin.cost}`}
                        </span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {POWERUP_SPECS.map((p) => {
                    const owned = hud.powerupCounts[p.id] ?? 0;
                    const canAfford = hud.coins >= p.cost;
                    const Icon =
                      p.id === 'shield'
                        ? Shield
                        : p.id === 'doubleCoins'
                          ? Coins
                          : Clock;
                    return (
                      <div
                        key={p.id}
                        className="flex flex-col justify-between gap-3 rounded-xl bg-slate-900/90 border border-white/15 p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-2 text-sm font-bold text-white">
                              <Icon
                                className="w-4 h-4 shrink-0"
                                style={{ color: p.accentHex }}
                              />
                              <span>{p.name}</span>
                            </span>
                            <span className="font-num text-xs font-bold text-slate-300">
                              Owned: {owned}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                            {p.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => onBuyPowerup(p.id)}
                          className={`min-h-[44px] w-full flex items-center justify-center gap-1.5 rounded-xl font-display font-bold text-sm transition-colors whitespace-nowrap ${
                            canAfford
                              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                              : 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <GemCoinIcon size={14} />
                          <span className="font-num">Buy +1 · {p.cost}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Daily Missions Drawer */}
          {drawer === 'missions' && (
            <div className="animate-modal-in w-full max-w-xl rounded-2xl bg-[#0F172A] border border-white/20 p-4 sm:p-5 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    Daily Missions
                  </h2>
                  <p className="text-xs text-slate-400 font-num">
                    Resets daily · {hud.dailyMissionsDate}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-sm font-bold text-amber-300 font-num">
                    <GemCoinIcon size={16} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close Daily Missions"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2.5">
                {hud.dailyMissions.map((m) => {
                  const pct = Math.min(
                    100,
                    Math.round((m.progress / Math.max(1, m.target)) * 100),
                  );
                  const ready = !m.claimed && m.progress >= m.target;
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-900/90 border border-white/15 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white truncate">
                            {m.title}
                          </span>
                          <span className="font-num text-xs font-semibold text-slate-300 shrink-0">
                            {m.progress}/{m.target}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {m.description}
                        </p>
                        <div className="mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              m.claimed || ready
                                ? 'bg-emerald-400'
                                : 'bg-amber-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {m.claimed ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-bold whitespace-nowrap shrink-0"
                        >
                          <Check className="w-4 h-4" />
                          <span>Claimed</span>
                        </button>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => onClaimDailyMission(m.id)}
                          className="min-h-[44px] flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <GemCoinIcon size={14} />
                          <span className="font-num">+{m.rewardCoins}</span>
                        </button>
                      ) : (
                        <div className="min-h-[44px] flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800/90 border border-white/10 text-amber-300 font-num text-xs font-bold whitespace-nowrap shrink-0">
                          <GemCoinIcon size={13} />
                          <span>+{m.rewardCoins}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pause Overlay */}
      {hud.phase === 'paused' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 px-6">
          <div className="animate-modal-in w-full max-w-xs rounded-2xl bg-[#0F172A] border border-white/20 p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Paused
            </h2>
            <div className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-300 font-num">
              <span>Score {hud.score}</span>
              <span aria-hidden="true">·</span>
              <span>+{hud.runCoins} Coins</span>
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
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage Complete Victory Overlay */}
      {hud.phase === 'victory' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 px-6 animate-modal-in">
          <div className="w-full max-w-xs rounded-2xl bg-[#0F172A] border border-amber-300/35 p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">
              {hud.activeLevel >= LEVELS_PER_ISLAND
                ? 'Island Cleared'
                : `Level ${hud.activeLevel} Clear`}
            </h2>
            <p className="mt-1 text-xs font-medium text-cyan-300">
              {hud.activeLevel >= LEVELS_PER_ISLAND
                ? `${activeIsland.boss.name} Defeated`
                : `${activeIsland.name} · Stage ${hud.globalLevel}/${TOTAL_LEVELS}`}
            </p>
            {hud.bonusChestCoins > 0 && (
              <p className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 text-xs font-semibold text-amber-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Chest Bonus +{hud.bonusChestCoins} Coins</span>
              </p>
            )}
            {newlyUnlockedSpec && (
              <p className="mt-2 rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                Unlocked Island: {newlyUnlockedSpec.name}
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
                <div className="text-xs text-slate-400">Coins</div>
                <div className="mt-0.5 flex items-center justify-center gap-1 font-num text-xl font-bold text-amber-400">
                  <GemCoinIcon size={15} />
                  <span>+{hud.runCoins}</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Streak</div>
                <div className="mt-0.5 font-num text-xl font-bold text-slate-200">
                  {hud.maxStreak}x
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              {hasNextStage && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className={`min-h-[48px] w-full rounded-xl active:scale-[0.98] font-display font-bold text-base transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white ${
                    hud.activeLevel === LEVELS_PER_ISLAND - 1
                      ? 'bg-rose-500 hover:bg-rose-400 text-white'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  {hasNextLevelInIsland
                    ? hud.activeLevel === LEVELS_PER_ISLAND - 1
                      ? 'Challenge Titan Boss (Lv 15)'
                      : `Next: Level ${hud.activeLevel + 1}`
                    : `Next: ${nextIslandSpec?.name}`}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenLevelMap}
                className="min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-cyan-300 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Level Map
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Replay Level
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay (delays briefly so player watches the monolith shatter in 3D) */}
      {hud.phase === 'gameover' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/55 px-6 animate-gameover-in">
          <div className="w-full max-w-xs rounded-2xl bg-[#0F172A] border border-white/20 p-6 text-center shadow-2xl">
            <h2 className="font-display text-2xl font-bold text-white">
              Stone Shattered
            </h2>
            {hud.score > 0 && hud.score >= hud.bestScore && (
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
                <div className="text-xs text-slate-400">Coins</div>
                <div className="mt-0.5 flex items-center justify-center gap-1 font-num text-xl font-bold text-amber-400">
                  <GemCoinIcon size={15} />
                  <span>+{hud.runCoins}</span>
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-400">Best</div>
                <div className="mt-0.5 font-num text-xl font-bold text-slate-200">
                  {hud.bestScore}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[48px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display font-bold text-base transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={onOpenLevelMap}
                className="min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-cyan-300 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Level Map
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
