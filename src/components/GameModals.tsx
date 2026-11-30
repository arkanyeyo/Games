import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Gem,
  Map,
  Music,
  Palette,
  Shield,
  Skull,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import {
  getAccessorySpec,
  getIslandSpec,
  getLevelSpec,
  getNextIslandSpec,
  getSkinSpec,
  POWERUP_SPECS,
  STONE_ACCESSORIES,
  STONE_SKINS,
} from '../game/catalog';
import {
  GameMode,
  HudSnapshot,
  LEVELS_PER_ISLAND,
  PowerupType,
  StoneAccessoryId,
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
  onBuyOrEquipAccessory: (id: StoneAccessoryId) => void;
  onPreviewAccessory: (id: StoneAccessoryId | null) => void;
  onBuyPowerup: (type: PowerupType) => void;
  onEquipPowerup: (type: PowerupType, slotIndex: 0 | 1 | 2) => void;
  onClaimDailyMission: (id: string) => void;
  onClaimAchievement: (id: string) => void;
  onNextLevel: () => void;
  onOpenLevelMap: () => void;
}

type MenuDrawer = 'none' | 'shop' | 'missions' | 'achievements';
type ShopTab = 'skins' | 'accessories' | 'powerups';

const AccessorySwatchIcon: React.FC<{ id: StoneAccessoryId; accent: string }> = ({
  id,
  accent,
}) => {
  switch (id) {
    case 'none':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <circle cx="12" cy="12" r="7" stroke={accent} strokeWidth="2" opacity="0.8" />
          <line x1="7" y1="17" x2="17" y2="7" stroke={accent} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'duck':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <ellipse cx="11" cy="15.5" rx="6.5" ry="4" fill="#FEF08A" />
          <circle cx="14.5" cy="9.5" r="3.6" fill="#FEF08A" />
          <path d="M17.5 9.2L21.5 10.2L17.5 11.4Z" fill={accent} />
          <circle cx="15.6" cy="8.7" r="0.8" fill="#0F172A" />
        </svg>
      );
    case 'crystal':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <polygon points="12,3 17,11 14.5,20 9.5,20 7,11" fill={accent} />
          <polygon points="7,10 10,13 9,20 5,18" fill="#BAE6FD" opacity="0.85" />
          <polygon points="17,10 19.5,18 15,20 14,13" fill="#38BDF8" opacity="0.85" />
        </svg>
      );
    case 'tophat':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <rect x="7" y="5" width="10" height="11" rx="1.2" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="7" y="13" width="10" height="2.4" fill={accent} />
          <rect x="4" y="16.2" width="16" height="2.4" rx="1.2" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.2" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M4 17L5.5 8L10 12L12 6L14 12L18.5 8L20 17H4Z" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.2" strokeLinejoin="round" />
          <circle cx="12" cy="14" r="1.4" fill={accent} />
        </svg>
      );
    case 'halo':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <ellipse cx="12" cy="10" rx="7" ry="2.8" stroke="#FEF08A" strokeWidth="2.4" />
          <circle cx="5.5" cy="15.5" r="1.4" fill={accent} />
          <circle cx="12" cy="17.5" r="1.4" fill={accent} />
          <circle cx="18.5" cy="15.5" r="1.4" fill={accent} />
        </svg>
      );
    case 'sprout':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M12 19V11" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M12 12C12 8.5 15.5 6 19 7C18.5 10.5 15.5 12.5 12 12Z" fill={accent} />
          <path d="M12 13.5C12 10 8.5 7.5 5 8.5C5.5 12 8.5 14 12 13.5Z" fill="#86EFAC" />
        </svg>
      );
    case 'viking':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M6.5 17C6.5 12 9 9 12 9C15 9 17.5 12 17.5 17H6.5Z" fill="#CBD5E1" />
          <path d="M7 12C4.5 10.5 4 7.5 5 5.5C6.2 7.5 7.2 9.5 8.5 10.2" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M17 12C19.5 10.5 20 7.5 19 5.5C17.8 7.5 16.8 9.5 15.5 10.2" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'wizard':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M6 16.5L12.5 4.5L18 16.5H6Z" fill="#6366F1" stroke="#A5B4FC" strokeWidth="1.1" strokeLinejoin="round" />
          <ellipse cx="12" cy="17" rx="8" ry="2.2" fill="#312E81" stroke="#A5B4FC" strokeWidth="1.1" />
          <circle cx="12.2" cy="11.5" r="1.4" fill={accent} />
        </svg>
      );
  }
};

export const GameModals: React.FC<GameModalsProps> = ({
  hud,
  onStart,
  onResume,
  onRestart,
  onMainMenu,
  onSetMode,
  onBuyOrEquipSkin,
  onPreviewSkin,
  onBuyOrEquipAccessory,
  onPreviewAccessory,
  onBuyPowerup,
  onEquipPowerup,
  onClaimDailyMission,
  onClaimAchievement,
  onNextLevel,
  onOpenLevelMap,
}) => {
  const isTitle = hud.phase === 'title';
  const [drawer, setDrawer] = useState<MenuDrawer>('none');
  const [shopTab, setShopTab] = useState<ShopTab>('skins');
  const [inspectedSkinId, setInspectedSkinId] = useState<StoneSkinId>(
    hud.equippedSkin,
  );
  const [inspectedAccessoryId, setInspectedAccessoryId] =
    useState<StoneAccessoryId>(hud.equippedAccessory);

  // Close drawers when leaving the Main Menu and reset 3D skin/accessory preview
  useEffect(() => {
    if (!isTitle) {
      setDrawer('none');
      onPreviewSkin(null);
      onPreviewAccessory(null);
    }
  }, [isTitle, onPreviewSkin, onPreviewAccessory]);

  useEffect(() => {
    if (drawer !== 'shop') {
      setInspectedSkinId(hud.equippedSkin);
      setInspectedAccessoryId(hud.equippedAccessory);
    }
  }, [drawer, hud.equippedSkin, hud.equippedAccessory]);

  const activeIsland = getIslandSpec(hud.activeIsland);
  const activeLevelSpec = getLevelSpec(hud.activeIsland, hud.activeLevel);
  const inspectedSkin = getSkinSpec(inspectedSkinId);
  const isInspectedOwned = hud.unlockedSkins.includes(inspectedSkin.id);
  const isInspectedEquipped = hud.equippedSkin === inspectedSkin.id;
  const canAffordInspected = hud.coins >= inspectedSkin.cost;

  const inspectedAccessory = getAccessorySpec(inspectedAccessoryId);
  const isInspectedAccOwned = hud.unlockedAccessories.includes(
    inspectedAccessory.id,
  );
  const isInspectedAccEquipped =
    hud.equippedAccessory === inspectedAccessory.id;
  const canAffordInspectedAcc = hud.coins >= inspectedAccessory.cost;

  const claimableMissionsCount = hud.dailyMissions.filter(
    (m) => !m.claimed && m.progress >= m.target,
  ).length;
  const claimableAchievementsCount = hud.achievements.filter(
    (a) => a.unlocked && !a.claimed,
  ).length;
  const unlockedAchievementsCount = hud.achievements.filter(
    (a) => a.unlocked,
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
  const hasNextStage = !hud.isMinigame && (hasNextLevelInIsland || canPlayNextIsland);

  const openShop = () => {
    setInspectedSkinId(hud.equippedSkin);
    setInspectedAccessoryId(hud.equippedAccessory);
    setShopTab('skins');
    onPreviewSkin(hud.equippedSkin);
    onPreviewAccessory(hud.equippedAccessory);
    setDrawer('shop');
  };

  const openMissions = () => {
    onPreviewSkin(null);
    onPreviewAccessory(null);
    setDrawer('missions');
  };

  const openAchievements = () => {
    onPreviewSkin(null);
    onPreviewAccessory(null);
    setDrawer('achievements');
  };

  const closeDrawer = () => {
    onPreviewSkin(null);
    onPreviewAccessory(null);
    setDrawer('none');
  };

  const handleSelectSkinCard = (id: StoneSkinId) => {
    setInspectedSkinId(id);
    onPreviewSkin(id);
  };

  const handleSelectAccessoryCard = (id: StoneAccessoryId) => {
    setInspectedAccessoryId(id);
    onPreviewAccessory(id);
  };

  return (
    <>
      {/* Main Menu Overlay — keeps center 3D stone & orbiting shapes unobstructed */}
      <div
        aria-hidden={!isTitle}
        className={`fixed inset-0 z-20 flex flex-col items-center justify-between px-3 py-4 sm:px-6 sm:py-8 transition-all duration-500 ease-out ${
          isTitle
            ? 'opacity-100 scale-100 pointer-events-none'
            : 'opacity-0 scale-105 pointer-events-none'
        }`}
      >
        {/* Top lockup */}
        <div
          className={`flex flex-col items-center text-center mt-11 sm:mt-2 transition-all duration-400 ease-out ${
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
            <div className="flex flex-col items-center gap-2 sm:gap-3 mb-1 w-full max-w-[330px] sm:max-w-none">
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
                  className={`min-h-[32px] sm:min-h-[36px] px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
                  className={`min-h-[32px] sm:min-h-[36px] px-3 sm:px-4 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.mode === 'endless'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Endless
                </button>
              </div>

              {/* Primary CTA + Level Map, Achievements, Stone Shop & Daily Missions buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={onOpenLevelMap}
                  className="order-2 sm:order-1 min-h-[38px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Map className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300 shrink-0" />
                  <span>Level Map</span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openAchievements}
                  className="order-3 sm:order-2 relative min-h-[38px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
                  <span>Achievements</span>
                  {claimableAchievementsCount > 0 && (
                    <span className="flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 font-num text-[10px] sm:text-[11px] font-extrabold text-slate-950">
                      {claimableAchievementsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={onStart}
                  className={`col-span-2 sm:col-span-1 order-1 sm:order-3 min-h-[42px] sm:min-h-[48px] flex items-center justify-center gap-2 px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl active:scale-[0.98] font-display font-bold text-sm sm:text-lg tracking-wide shadow-lg shadow-slate-900/25 border-2 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white ${
                    hud.mode === 'progressive' && activeLevelSpec.isBoss
                      ? 'bg-rose-500 hover:bg-rose-400 text-white border-rose-200'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-200'
                  }`}
                >
                  {hud.mode === 'progressive' && activeLevelSpec.isBoss && (
                    <Skull className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                  <span>
                    {hud.mode === 'progressive'
                      ? activeLevelSpec.isBoss
                        ? 'Boss'
                        : `Play Lv ${hud.activeLevel}`
                      : 'Play'}
                  </span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openShop}
                  className="order-4 sm:order-4 min-h-[38px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
                  <span>Stone Shop</span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openMissions}
                  className="order-5 sm:order-5 relative min-h-[38px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/25 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300 shrink-0" />
                  <span>Missions</span>
                  {claimableMissionsCount > 0 && (
                    <span className="flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-full bg-emerald-400 px-1 font-num text-[10px] sm:text-[11px] font-extrabold text-slate-950">
                      {claimableMissionsCount}
                    </span>
                  )}
                </button>
              </div>

              <div
                className="flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-medium text-slate-900 bg-white/80 rounded-md px-2.5 py-0.5 sm:px-3 sm:py-1"
                aria-hidden="true"
              >
                <span className="flex items-center gap-1.5">
                  <ShapeGlyph type="triangle" size={12} />
                  <ShapeGlyph type="square" size={12} />
                  <ShapeGlyph type="circle" size={12} />
                  <ShapeGlyph type="diamond" size={12} />
                </span>
                <span>·</span>
                <span>Tap Left or Right · A / D</span>
              </div>
            </div>
          )}

          {/* Stone Shop Drawer (Skins + Powerups) */}
          {drawer === 'shop' && (
            <div className="animate-modal-in w-full max-w-2xl max-h-[76dvh] flex flex-col overflow-hidden rounded-2xl bg-[#0F172A] border border-white/20 p-3 sm:p-5 shadow-2xl">
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-2 sm:gap-3">
                  <h2 className="font-display text-base sm:text-xl font-bold text-white">
                    Stone Shop
                  </h2>
                  <div className="flex items-center gap-1 rounded-xl bg-slate-900 border border-white/15 p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShopTab('skins');
                        onPreviewSkin(inspectedSkinId);
                        onPreviewAccessory(inspectedAccessoryId);
                      }}
                      className={`min-h-[28px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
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
                        setShopTab('accessories');
                        onPreviewSkin(inspectedSkinId);
                        onPreviewAccessory(inspectedAccessoryId);
                      }}
                      className={`min-h-[28px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        shopTab === 'accessories'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Accessories ({Math.max(0, hud.unlockedAccessories.length - 1)}/{STONE_ACCESSORIES.length - 1})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShopTab('powerups');
                        onPreviewSkin(null);
                        onPreviewAccessory(null);
                      }}
                      className={`min-h-[28px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                        shopTab === 'powerups'
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Powerups
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-cyan-300 font-num">
                    <GemCoinIcon size={15} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close Stone Shop"
                    className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {shopTab === 'skins' ? (
                <>
                  <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5 sm:gap-2 overflow-y-auto pr-0.5">
                    {STONE_SKINS.map((skin) => {
                      const owned = hud.unlockedSkins.includes(skin.id);
                      const equipped = hud.equippedSkin === skin.id;
                      const selected = inspectedSkin.id === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => handleSelectSkinCard(skin.id)}
                          className={`flex flex-col items-center gap-1 sm:gap-1.5 rounded-xl p-2 sm:p-2.5 text-center transition-colors cursor-pointer border ${
                            selected
                              ? 'bg-slate-800 border-amber-400'
                              : 'bg-slate-900/90 border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div
                            className="relative flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-white/20"
                            style={{
                              background: `linear-gradient(145deg, ${skin.swatchPrimary}, ${skin.swatchSecondary})`,
                            }}
                          >
                            <span
                              className="h-3 w-3 sm:h-3.5 sm:w-3.5 rotate-45 rounded-[2px]"
                              style={{ backgroundColor: skin.swatchAccent }}
                            />
                          </div>

                          <span className="w-full truncate text-[11px] sm:text-xs font-semibold text-white">
                            {skin.name}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] sm:text-[11px] font-num">
                            {equipped ? (
                              <span className="text-emerald-400 font-semibold">
                                Equipped
                              </span>
                            ) : owned ? (
                              <span className="text-slate-300">Owned</span>
                            ) : (
                              <>
                                <GemCoinIcon size={11} />
                                <span
                                  className={
                                    hud.coins >= skin.cost
                                      ? 'text-cyan-300 font-bold'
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
                  <div className="shrink-0 mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {inspectedSkin.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-400 truncate">
                        {inspectedSkin.tagline}
                      </div>
                    </div>

                    {isInspectedEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Equipped</span>
                      </button>
                    ) : isInspectedOwned ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipSkin(inspectedSkin.id)}
                        className="min-h-[38px] sm:min-h-[44px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Equip Skin
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAffordInspected}
                        onClick={() => onBuyOrEquipSkin(inspectedSkin.id)}
                        className={`min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                          canAffordInspected
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <GemCoinIcon size={14} />
                        <span className="font-num">
                          {canAffordInspected
                            ? `Unlock · ${inspectedSkin.cost}`
                            : `Need ${inspectedSkin.cost}`}
                        </span>
                      </button>
                    )}
                  </div>
                </>
              ) : shopTab === 'accessories' ? (
                <>
                  <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2 overflow-y-auto pr-0.5">
                    {STONE_ACCESSORIES.map((acc) => {
                      const owned = hud.unlockedAccessories.includes(acc.id);
                      const equipped = hud.equippedAccessory === acc.id;
                      const selected = inspectedAccessory.id === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => handleSelectAccessoryCard(acc.id)}
                          className={`flex flex-col items-center gap-1 sm:gap-1.5 rounded-xl p-2 sm:p-2.5 text-center transition-colors cursor-pointer border ${
                            selected
                              ? 'bg-slate-800 border-amber-400'
                              : 'bg-slate-900/90 border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div
                            className="relative flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg border border-white/20"
                            style={{
                              background: `linear-gradient(145deg, ${acc.swatchPrimary}, ${acc.swatchSecondary})`,
                            }}
                          >
                            <AccessorySwatchIcon
                              id={acc.id}
                              accent={acc.swatchAccent}
                            />
                          </div>

                          <span className="w-full truncate text-[11px] sm:text-xs font-semibold text-white">
                            {acc.name}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] sm:text-[11px] font-num">
                            {equipped ? (
                              <span className="text-emerald-400 font-semibold">
                                Equipped
                              </span>
                            ) : owned ? (
                              <span className="text-slate-300">Owned</span>
                            ) : (
                              <>
                                <GemCoinIcon size={11} />
                                <span
                                  className={
                                    hud.coins >= acc.cost
                                      ? 'text-cyan-300 font-bold'
                                      : 'text-slate-400'
                                  }
                                >
                                  {acc.cost}
                                </span>
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected stone top accessory action footer */}
                  <div className="shrink-0 mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white truncate">
                        {inspectedAccessory.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-400 truncate">
                        {inspectedAccessory.tagline}
                      </div>
                    </div>

                    {isInspectedAccEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>Equipped</span>
                      </button>
                    ) : isInspectedAccOwned ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipAccessory(inspectedAccessory.id)}
                        className="min-h-[38px] sm:min-h-[44px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {inspectedAccessory.id === 'none'
                          ? 'Remove Top'
                          : 'Equip Top'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAffordInspectedAcc}
                        onClick={() => onBuyOrEquipAccessory(inspectedAccessory.id)}
                        className={`min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl font-display font-bold text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 ${
                          canAffordInspectedAcc
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <GemCoinIcon size={14} />
                        <span className="font-num">
                          {canAffordInspectedAcc
                            ? `Unlock · ${inspectedAccessory.cost}`
                            : `Need ${inspectedAccessory.cost}`}
                        </span>
                      </button>
                    )}
                  </div>
                </>
               ) : (
                <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
                  {/* Active 3-Slot Battle Loadout */}
                  <div className="rounded-xl bg-slate-900 border border-amber-400/30 p-2.5 sm:p-3 shadow-md">
                    <div className="text-xs font-bold text-white mb-2">
                      Active Battle Loadout (Choose 3 Equipped Powerups)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {hud.equippedPowerups.map((eqId, slotIdx) => {
                        const eqSpec = POWERUP_SPECS.find((s) => s.id === eqId) ?? POWERUP_SPECS[0];
                        return (
                          <div
                            key={slotIdx}
                            className="flex flex-col items-center justify-center rounded-lg bg-slate-950 border border-white/15 p-2 text-center"
                          >
                            <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">
                              Slot {slotIdx + 1}
                            </span>
                            <span className="mt-1 text-xs font-bold text-white truncate">
                              {eqSpec.shortLabel}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Powerups Catalog Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {POWERUP_SPECS.map((p) => {
                      const owned = hud.powerupCounts[p.id] ?? 0;
                      const canAfford = hud.coins >= p.cost;
                      const isEquippedSlot1 = hud.equippedPowerups[0] === p.id;
                      const isEquippedSlot2 = hud.equippedPowerups[1] === p.id;
                      const isEquippedSlot3 = hud.equippedPowerups[2] === p.id;

                      const Icon =
                        p.id === 'shield'
                          ? Shield
                          : p.id === 'doubleCoins'
                            ? Gem
                            : p.id === 'slowTime'
                              ? Clock
                              : Shield;

                      return (
                        <div
                          key={p.id}
                          className="flex flex-col justify-between gap-2.5 rounded-xl bg-slate-900/90 border border-white/15 p-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                                <Icon
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: p.accentHex }}
                                />
                                <span>{p.name}</span>
                              </span>
                              <span className="font-num text-[11px] font-bold text-slate-300">
                                Owned: {owned}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                              {p.description}
                            </p>
                          </div>

                          <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyPowerup(p.id)}
                              className={`min-h-[34px] w-full flex items-center justify-center gap-1.5 rounded-lg font-display font-bold text-xs transition-colors whitespace-nowrap ${
                                canAfford
                                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                                  : 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                              }`}
                            >
                              <GemCoinIcon size={12} />
                              <span className="font-num">Buy +1 · {p.cost}</span>
                            </button>

                            <div className="grid grid-cols-3 gap-1 pt-1">
                              {[0, 1, 2].map((slotIdx) => {
                                const isEquipped = hud.equippedPowerups[slotIdx] === p.id;
                                return (
                                  <button
                                    key={slotIdx}
                                    type="button"
                                    onClick={() => onEquipPowerup(p.id, slotIdx as 0 | 1 | 2)}
                                    className={`min-h-[28px] rounded px-1 text-[10px] font-bold transition-colors cursor-pointer ${
                                      isEquipped
                                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10'
                                    }`}
                                  >
                                    {isEquipped ? `Eq ${slotIdx + 1}` : `Slot ${slotIdx + 1}`}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Daily Missions Drawer */}
          {drawer === 'missions' && (
            <div className="animate-modal-in w-full max-w-xl max-h-[76dvh] flex flex-col overflow-hidden rounded-2xl bg-[#0F172A] border border-white/20 p-3 sm:p-5 shadow-2xl">
              <div className="shrink-0 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base sm:text-xl font-bold text-white">
                    Daily Missions
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 font-num">
                    Resets daily · {hud.dailyMissionsDate}
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-cyan-300 font-num">
                    <GemCoinIcon size={15} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close Daily Missions"
                    className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 flex flex-col gap-2 sm:gap-2.5 overflow-y-auto pr-0.5">
                {hud.dailyMissions.map((m) => {
                  const pct = Math.min(
                    100,
                    Math.round((m.progress / Math.max(1, m.target)) * 100),
                  );
                  const ready = !m.claimed && m.progress >= m.target;
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2.5 sm:gap-3 rounded-xl bg-slate-900/90 border border-white/15 p-2.5 sm:p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-white truncate">
                            {m.title}
                          </span>
                          <span className="font-num text-[11px] sm:text-xs font-semibold text-slate-300 shrink-0">
                            {m.progress}/{m.target}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                          {m.description}
                        </p>
                        <div className="mt-1.5 sm:mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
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
                          className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          <span>Claimed</span>
                        </button>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => onClaimDailyMission(m.id)}
                          className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <GemCoinIcon size={13} />
                          <span className="font-num">+{m.rewardCoins}</span>
                        </button>
                      ) : (
                        <div className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-800/90 border border-white/10 text-cyan-300 font-num text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0">
                          <GemCoinIcon size={12} />
                          <span>+{m.rewardCoins}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Achievements Drawer */}
          {drawer === 'achievements' && (
            <div className="animate-modal-in w-full max-w-2xl max-h-[76dvh] flex flex-col overflow-hidden rounded-2xl bg-[#0F172A] border border-white/20 p-3 sm:p-5 shadow-2xl">
              <div className="shrink-0 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base sm:text-xl font-bold text-white">
                    Achievements
                  </h2>
                  <p className="text-[11px] sm:text-xs text-slate-400 font-num">
                    {unlockedAchievementsCount}/{hud.achievements.length} Unlocked
                  </p>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-cyan-300 font-num">
                    <GemCoinIcon size={15} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label="Close Achievements"
                    className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-200 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 overflow-y-auto pr-0.5">
                {hud.achievements.map((a) => {
                  const pct = Math.min(
                    100,
                    Math.round((a.progress / Math.max(1, a.target)) * 100),
                  );
                  const ready = a.unlocked && !a.claimed;
                  return (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-2.5 sm:gap-3 rounded-xl bg-slate-900/90 border border-white/15 p-2.5 sm:p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-white truncate">
                            {a.title}
                          </span>
                          <span className="font-num text-[11px] sm:text-xs font-semibold text-slate-300 shrink-0">
                            {a.progress}/{a.target}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                          {a.description}
                        </p>
                        <div className="mt-1.5 sm:mt-2 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              a.claimed || ready
                                ? 'bg-emerald-400'
                                : 'bg-amber-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>

                      {a.claimed ? (
                        <button
                          type="button"
                          disabled
                          className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Claimed</span>
                        </button>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => onClaimAchievement(a.id)}
                          className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-[11px] sm:text-xs cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <GemCoinIcon size={12} />
                          <span className="font-num">+{a.rewardCoins}</span>
                        </button>
                      ) : (
                        <div className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-slate-800/90 border border-white/10 text-cyan-300 font-num text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0">
                          <GemCoinIcon size={12} />
                          <span>+{a.rewardCoins}</span>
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
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 px-4 sm:px-6">
          <div className="animate-modal-in w-full max-w-[300px] sm:max-w-xs rounded-2xl bg-[#0F172A] border border-white/20 p-4 sm:p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Paused
            </h2>
            <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-300 font-num">
              <span>Score {hud.score}</span>
              <span aria-hidden="true">·</span>
              <span>+{hud.runCoins} Gems</span>
            </div>

            <div className="mt-5 sm:mt-6 flex flex-col gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onResume}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage Complete Victory Overlay */}
      {hud.phase === 'victory' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 px-4 sm:px-6 animate-modal-in">
          <div className="w-full max-w-[300px] sm:max-w-xs rounded-2xl bg-[#0F172A] border border-amber-300/35 p-4 sm:p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {hud.isMinigame
                ? `Rhythm ${hud.minigameNode ?? 5}B Clear`
                : hud.activeLevel >= LEVELS_PER_ISLAND
                  ? 'Island Cleared'
                  : `Level ${hud.activeLevel} Clear`}
            </h2>
            <p className="mt-1 text-[11px] sm:text-xs font-medium text-cyan-300">
              {hud.isMinigame
                ? `${activeIsland.name} · Neon Dubstep Bonus`
                : hud.activeLevel >= LEVELS_PER_ISLAND
                  ? `${activeIsland.boss.name} Defeated`
                  : `${activeIsland.name} · Stage ${hud.globalLevel}/${TOTAL_LEVELS}`}
            </p>
            {hud.bonusChestCoins > 0 && (
              <p className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-400/40 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-amber-200">
                {hud.isMinigame ? (
                  <Music className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>
                  {hud.isMinigame ? 'Rhythm Bonus' : 'Boss Bonus'} +{hud.bonusChestCoins} Gems
                </span>
              </p>
            )}
            {newlyUnlockedSpec && (
              <p className="mt-2 rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-2.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold text-emerald-300">
                Unlocked Island: {newlyUnlockedSpec.name}
              </p>
            )}

            <div className="mt-4 sm:mt-5 grid grid-cols-3 gap-2 sm:gap-3 border-y border-white/15 py-3 sm:py-4">
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">Score</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-bold text-white">
                  {hud.score}
                </div>
              </div>
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">Gems</div>
                <div className="mt-0.5 flex items-center justify-center gap-1 font-num text-lg sm:text-xl font-bold text-cyan-300">
                  <GemCoinIcon size={14} />
                  <span>+{hud.runCoins}</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">Streak</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-bold text-slate-200">
                  {hud.maxStreak}x
                </div>
              </div>
            </div>

            <div className="mt-4 sm:mt-6 flex flex-col gap-2 sm:gap-2.5">
              {hasNextStage && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className={`min-h-[42px] sm:min-h-[48px] w-full rounded-xl active:scale-[0.98] font-display font-bold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white ${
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
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-cyan-300 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Level Map
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-slate-100 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {hud.isMinigame ? 'Replay Rhythm' : 'Replay Level'}
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay (delays briefly so player watches the monolith shatter in 3D) */}
      {hud.phase === 'gameover' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/55 px-4 sm:px-6 animate-gameover-in">
          <div className="w-full max-w-[300px] sm:max-w-xs rounded-2xl bg-[#0F172A] border border-white/20 p-4 sm:p-6 text-center shadow-2xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Stone Shattered
            </h2>
            {hud.score > 0 && hud.score >= hud.bestScore && (
              <p className="mt-1 text-[11px] sm:text-xs font-medium text-amber-400">
                New Best Record
              </p>
            )}

            <div className="mt-4 sm:mt-5 grid grid-cols-3 gap-2 sm:gap-3 border-y border-white/15 py-3 sm:py-4">
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">Score</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-bold text-white">
                  {hud.score}
                </div>
              </div>
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">Gems</div>
                <div className="mt-0.5 flex items-center justify-center gap-1 font-num text-lg sm:text-xl font-bold text-cyan-300">
                  <GemCoinIcon size={14} />
                  <span>+{hud.runCoins}</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">Best</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-bold text-slate-200">
                  {hud.bestScore}
                </div>
              </div>
            </div>

            <div className="mt-4 sm:mt-6 flex flex-col gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="min-h-[42px] sm:min-h-[48px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-display font-bold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={onOpenLevelMap}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/15 text-cyan-300 font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Level Map
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/15 text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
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
