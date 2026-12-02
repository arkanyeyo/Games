import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Flame,
  Gem,
  Globe,
  Heart,
  Magnet,
  Map,
  Monitor,
  Music,
  Palette,
  RotateCcw,
  Settings,
  Shield,
  Skull,
  Smartphone,
  Sparkles,
  Target,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  getAccessorySpec,
  getIslandSpec,
  getLevelSpec,
  getNextIslandSpec,
  getPowerupSpec,
  getSkinSpec,
  ISLANDS,
  POWERUP_SPECS,
  STONE_ACCESSORIES,
  STONE_SKINS,
} from '../game/catalog';
import {
  getBossCodexUi,
  getLocalizedAccessory,
  getLocalizedAchievement,
  getLocalizedBoss,
  getLocalizedIsland,
  getLocalizedMission,
  getLocalizedPowerup,
  getLocalizedSkin,
  getUiStrings,
} from '../game/i18n';
import {
  DEFAULT_SETTINGS,
  GameSettings,
  LANGUAGE_OPTIONS,
} from '../game/settings';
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
import { BossCodexModal } from './BossCodexModal';

interface GameModalsProps {
  hud: HudSnapshot;
  settingsOpen: boolean;
  onCloseSettings: () => void;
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
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
}

type MenuDrawer = 'none' | 'shop' | 'missions' | 'achievements';
type ShopTab = 'skins' | 'accessories' | 'powerups';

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
    case 'headphones':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M5.5 13V11C5.5 7.4 8.4 4.5 12 4.5C15.6 4.5 18.5 7.4 18.5 11V13" stroke="#94A3B8" strokeWidth="2.3" strokeLinecap="round" />
          <rect x="3.5" y="11.5" width="3.8" height="7" rx="1.6" fill="#0F172A" stroke={accent} strokeWidth="1.3" />
          <rect x="16.7" y="11.5" width="3.8" height="7" rx="1.6" fill="#0F172A" stroke={accent} strokeWidth="1.3" />
        </svg>
      );
    case 'cat_ears':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M5 17C5 13.5 8 11.5 12 11.5C16 11.5 19 13.5 19 17" stroke="#312E81" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M5.5 14L4.5 6L10.2 11.2Z" fill="#1E1B4B" stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M18.5 14L19.5 6L13.8 11.2Z" fill="#1E1B4B" stroke={accent} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M6.4 12L5.8 8L8.8 10.8Z" fill={accent} />
          <path d="M17.6 12L18.2 8L15.2 10.8Z" fill={accent} />
        </svg>
      );
    case 'pirate':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M3.5 16L6.5 8.5L12 10.5L17.5 8.5L20.5 16C16.5 18 7.5 18 3.5 16Z" fill="#1E293B" stroke={accent} strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="12" cy="13.2" r="2" fill={accent} />
        </svg>
      );
    case 'propeller':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M5.5 18C5.5 13.5 8.4 10.5 12 10.5C15.6 10.5 18.5 13.5 18.5 18H5.5Z" fill="#EF4444" stroke="#3B82F6" strokeWidth="1.3" />
          <line x1="12" y1="10.5" x2="12" y2="7" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="8" cy="7" rx="4" ry="1.3" fill={accent} />
          <ellipse cx="16" cy="7" rx="4" ry="1.3" fill="#22C55E" />
          <circle cx="12" cy="7" r="1.4" fill="#F8FAFC" />
        </svg>
      );
    case 'chef':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M7 13C5 13 4 11 5.2 9.2C5.8 7 8 6 10 6.8C11 5.2 13 5.2 14 6.8C16 6 18.2 7 18.8 9.2C20 11 19 13 17 13V18H7V13Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.3" />
          <rect x="7" y="15.5" width="10" height="2" fill={accent} />
        </svg>
      );
    case 'samurai':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 sm:w-6 sm:h-6" fill="none">
          <path d="M5.5 17C5.5 12 8.4 9.2 12 9.2C15.6 9.2 18.5 12 18.5 17H5.5Z" fill="#1F2937" stroke="#991B1B" strokeWidth="1.4" />
          <path d="M6.5 11.2L4.5 6.5L12 10L19.5 6.5L17.5 11.2" stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};

const CountryFlag: React.FC<{ countryCode: string }> = ({ countryCode }) => {
  switch (countryCode) {
    case 'US':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#B91C1C" />
          <rect y="2.8" width="28" height="2.6" fill="#FFFFFF" />
          <rect y="8.2" width="28" height="2.6" fill="#FFFFFF" />
          <rect y="13.6" width="28" height="2.6" fill="#FFFFFF" />
          <rect width="12.5" height="10.8" fill="#1E3A8A" />
          <circle cx="3.2" cy="2.8" r="0.8" fill="#FFFFFF" />
          <circle cx="6.2" cy="2.8" r="0.8" fill="#FFFFFF" />
          <circle cx="9.2" cy="2.8" r="0.8" fill="#FFFFFF" />
          <circle cx="4.7" cy="5.4" r="0.8" fill="#FFFFFF" />
          <circle cx="7.7" cy="5.4" r="0.8" fill="#FFFFFF" />
          <circle cx="3.2" cy="8.0" r="0.8" fill="#FFFFFF" />
          <circle cx="6.2" cy="8.0" r="0.8" fill="#FFFFFF" />
          <circle cx="9.2" cy="8.0" r="0.8" fill="#FFFFFF" />
        </svg>
      );
    case 'ES':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#DC2626" />
          <rect y="5" width="28" height="10" fill="#FACC15" />
          <rect x="6" y="7.5" width="3" height="5" rx="0.8" fill="#B91C1C" />
        </svg>
      );
    case 'MY':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#DC2626" />
          <rect y="2.8" width="28" height="2.6" fill="#FFFFFF" />
          <rect y="8.2" width="28" height="2.6" fill="#FFFFFF" />
          <rect y="13.6" width="28" height="2.6" fill="#FFFFFF" />
          <rect width="13.5" height="10.8" fill="#1E3A8A" />
          <circle cx="5.8" cy="5.4" r="3" fill="#FACC15" />
          <circle cx="6.9" cy="5.4" r="2.5" fill="#1E3A8A" />
          <circle cx="9.2" cy="5.4" r="1.4" fill="#FACC15" />
        </svg>
      );
    case 'ID':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="10" fill="#DC2626" />
          <rect y="10" width="28" height="10" fill="#FFFFFF" />
        </svg>
      );
    case 'PH':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="10" fill="#1D4ED8" />
          <rect y="10" width="28" height="10" fill="#DC2626" />
          <polygon points="0,0 13,10 0,20" fill="#FFFFFF" />
          <circle cx="4.8" cy="10" r="2.2" fill="#FACC15" />
        </svg>
      );
    case 'CN':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#DC2626" />
          <polygon points="5.5,2.5 6.4,5.2 9.2,5.2 6.9,6.8 7.8,9.4 5.5,7.8 3.2,9.4 4.1,6.8 1.8,5.2 4.6,5.2" fill="#FACC15" />
          <circle cx="11" cy="3.2" r="0.9" fill="#FACC15" />
          <circle cx="12.5" cy="5.4" r="0.9" fill="#FACC15" />
          <circle cx="12.2" cy="8.1" r="0.9" fill="#FACC15" />
          <circle cx="10.4" cy="10" r="0.9" fill="#FACC15" />
        </svg>
      );
    case 'PT':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="11" height="20" fill="#15803D" />
          <rect x="11" width="17" height="20" fill="#DC2626" />
          <circle cx="11" cy="10" r="3.4" fill="#FACC15" />
          <rect x="9.6" y="8.4" width="2.8" height="3.2" rx="0.6" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="0.6" />
        </svg>
      );
    case 'RU':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="6.7" fill="#FFFFFF" />
          <rect y="6.7" width="28" height="6.6" fill="#1D4ED8" />
          <rect y="13.3" width="28" height="6.7" fill="#DC2626" />
        </svg>
      );
    case 'DE':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="6.7" fill="#111827" />
          <rect y="6.7" width="28" height="6.6" fill="#DC2626" />
          <rect y="13.3" width="28" height="6.7" fill="#FACC15" />
        </svg>
      );
    case 'FR':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="9.4" height="20" fill="#1D4ED8" />
          <rect x="9.4" width="9.2" height="20" fill="#FFFFFF" />
          <rect x="18.6" width="9.4" height="20" fill="#DC2626" />
        </svg>
      );
    case 'IT':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="9.4" height="20" fill="#16A34A" />
          <rect x="9.4" width="9.2" height="20" fill="#FFFFFF" />
          <rect x="18.6" width="9.4" height="20" fill="#DC2626" />
        </svg>
      );
    case 'TH':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#DC2626" />
          <rect y="3.3" width="28" height="13.4" fill="#FFFFFF" />
          <rect y="6.6" width="28" height="6.8" fill="#1E3A8A" />
        </svg>
      );
    case 'SA':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#15803D" />
          <path d="M7 7.5H21M9 10H19" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M8 14.2H20" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
          <polygon points="20,14.2 18.2,13.2 18.2,15.2" fill="#FFFFFF" />
        </svg>
      );
    case 'TR':
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#DC2626" />
          <circle cx="11.2" cy="10" r="4.4" fill="#FFFFFF" />
          <circle cx="12.6" cy="10" r="3.5" fill="#DC2626" />
          <polygon points="17,7.6 17.6,9.4 19.4,9.4 18,10.5 18.5,12.2 17,11.2 15.5,12.2 16,10.5 14.6,9.4 16.4,9.4" fill="#FFFFFF" />
        </svg>
      );
    case 'VN':
    default:
      return (
        <svg viewBox="0 0 28 20" className="w-6 h-4 rounded-[3px] shrink-0 border border-white/20">
          <rect width="28" height="20" fill="#DC2626" />
          <polygon points="14,4.2 15.5,8.6 20.1,8.6 16.4,11.2 17.8,15.6 14,12.9 10.2,15.6 11.6,11.2 7.9,8.6 12.5,8.6" fill="#FACC15" />
        </svg>
      );
  }
};

export const GameModals: React.FC<GameModalsProps> = ({
  hud,
  settingsOpen,
  onCloseSettings,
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
  onUpdateSettings,
}) => {
  const lang = hud.settings.language;
  const ui = getUiStrings(lang);
  const codexUi = getBossCodexUi(lang);
  const isTitle = hud.phase === 'title';
  const [drawer, setDrawer] = useState<MenuDrawer>('none');
  const [codexOpen, setCodexOpen] = useState(false);
  const [shopTab, setShopTab] = useState<ShopTab>('skins');
  const [inspectedSkinId, setInspectedSkinId] = useState<StoneSkinId>(
    hud.equippedSkin,
  );
  const [inspectedAccessoryId, setInspectedAccessoryId] =
    useState<StoneAccessoryId>(hud.equippedAccessory);
  const [selectedPowerupSlot, setSelectedPowerupSlot] = useState<0 | 1 | 2>(0);

  // Close drawers when leaving the Main Menu and reset 3D skin/accessory preview
  useEffect(() => {
    if (!isTitle) {
      setDrawer('none');
      setCodexOpen(false);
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
  const localizedActiveIsland = getLocalizedIsland(lang, activeIsland);
  const localizedActiveBoss = getLocalizedBoss(lang, activeIsland.id, activeIsland.boss);
  const activeLevelSpec = getLevelSpec(hud.activeIsland, hud.activeLevel);
  const inspectedSkin = getSkinSpec(inspectedSkinId);
  const localizedInspectedSkin = getLocalizedSkin(lang, inspectedSkin);
  const isInspectedOwned = hud.unlockedSkins.includes(inspectedSkin.id);
  const isInspectedEquipped = hud.equippedSkin === inspectedSkin.id;
  const canAffordInspected = hud.coins >= inspectedSkin.cost;

  const inspectedAccessory = getAccessorySpec(inspectedAccessoryId);
  const localizedInspectedAccessory = getLocalizedAccessory(lang, inspectedAccessory);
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
  const localizedNewlyUnlockedIsland = newlyUnlockedSpec
    ? getLocalizedIsland(lang, newlyUnlockedSpec)
    : null;
  const nextIslandSpec = getNextIslandSpec(hud.activeIsland);
  const localizedNextIsland = nextIslandSpec
    ? getLocalizedIsland(lang, nextIslandSpec)
    : null;
  const hasNextLevelInIsland = hud.activeLevel < LEVELS_PER_ISLAND;
  const canPlayNextIsland =
    !hasNextLevelInIsland &&
    nextIslandSpec !== null &&
    hud.unlockedIslands.includes(nextIslandSpec.id);
  const hasNextStage =
    !hud.isMinigame &&
    (hasNextLevelInIsland || canPlayNextIsland);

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
            <div className="flex flex-col items-center gap-2 sm:gap-3 mb-1 w-full max-w-[338px] sm:max-w-none">
              {/* Segmented Game Mode Selector (Progressive vs Endless) */}
              <div
                className="relic-panel flex items-center gap-1 rounded-xl border border-white/20 p-1"
                role="group"
                aria-label="Game mode"
              >
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={() => onSetMode('progressive')}
                  className={`min-h-[32px] sm:min-h-[36px] px-3.5 sm:px-5 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.mode === 'progressive'
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-[0_2px_12px_rgba(251,191,36,0.45)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {ui.progressive}
                </button>
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={() => onSetMode('endless')}
                  className={`min-h-[32px] sm:min-h-[36px] px-3.5 sm:px-5 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    hud.mode === 'endless'
                      ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-[0_2px_12px_rgba(251,191,36,0.45)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {ui.endless}
                </button>
              </div>

              {/* Primary CTA + Level Map, Achievements, Stone Shop & Daily Missions buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 w-full sm:w-auto">
                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={onOpenLevelMap}
                  className="relic-hud-btn order-2 sm:order-1 min-h-[40px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-white/25 hover:border-cyan-300/60 hover:-translate-y-0.5 active:translate-y-0 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Map className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-300 shrink-0" />
                  <span>{ui.levelMap}</span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openAchievements}
                  className="relic-hud-btn order-3 sm:order-2 relative min-h-[40px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-white/25 hover:border-amber-300/60 hover:-translate-y-0.5 active:translate-y-0 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
                  <span>{ui.achievements}</span>
                  {claimableAchievementsCount > 0 && (
                    <span className="flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 font-num text-[10px] sm:text-[11px] font-extrabold text-slate-950 shadow-[0_0_10px_rgba(251,191,36,0.75)]">
                      {claimableAchievementsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={onStart}
                  className={`cta-sheen col-span-2 sm:col-span-1 order-1 sm:order-3 min-h-[44px] sm:min-h-[52px] flex items-center justify-center gap-2 px-7 sm:px-9 py-2.5 sm:py-3 rounded-xl active:scale-[0.98] hover:-translate-y-0.5 font-display font-extrabold text-sm sm:text-lg tracking-wide border-2 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white ${
                    hud.mode === 'progressive' && activeLevelSpec.isBoss
                      ? 'bg-gradient-to-b from-rose-400 via-rose-500 to-rose-600 text-white border-rose-200 shadow-[0_0_28px_rgba(244,63,94,0.55)]'
                      : 'bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-slate-950 border-amber-100 shadow-[0_0_28px_rgba(245,158,11,0.5)]'
                  }`}
                >
                  {hud.mode === 'progressive' && activeLevelSpec.isBoss && (
                    <Skull className="w-4 h-4 sm:w-5 sm:h-5" />
                  )}
                  <span>
                    {hud.mode === 'progressive'
                      ? activeLevelSpec.isBoss
                        ? ui.boss
                        : `${ui.play} ${ui.lvShort} ${hud.activeLevel}`
                      : ui.play}
                  </span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openShop}
                  className="relic-hud-btn order-4 sm:order-4 min-h-[40px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-white/25 hover:border-amber-300/60 hover:-translate-y-0.5 active:translate-y-0 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
                  <span>{ui.shop}</span>
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={openMissions}
                  className="relic-hud-btn order-5 sm:order-5 relative min-h-[40px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-white/25 hover:border-emerald-300/60 hover:-translate-y-0.5 active:translate-y-0 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300 shrink-0" />
                  <span>{ui.missions}</span>
                  {claimableMissionsCount > 0 && (
                    <span className="flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-full bg-emerald-400 px-1 font-num text-[10px] sm:text-[11px] font-extrabold text-slate-950 shadow-[0_0_10px_rgba(52,211,153,0.75)]">
                      {claimableMissionsCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  tabIndex={isTitle ? 0 : -1}
                  onClick={() => {
                    onPreviewSkin(null);
                    onPreviewAccessory(null);
                    setCodexOpen(true);
                  }}
                  className="relic-hud-btn order-6 min-h-[40px] sm:min-h-[48px] flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-xl border border-white/25 hover:border-rose-300/60 hover:-translate-y-0.5 active:translate-y-0 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-300 shrink-0" />
                  <span>{codexUi.bossCodex}</span>
                  <span className="font-num text-[11px] text-slate-400">
                    {hud.defeatedBosses.length}/{ISLANDS.length}
                  </span>
                </button>
              </div>

              <div
                className="relic-hud-btn flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-medium text-slate-200 border border-white/15 rounded-xl px-3 py-1 sm:px-3.5 sm:py-1.5"
                aria-hidden="true"
              >
                <span className="flex items-center gap-1.5">
                  <ShapeGlyph type="triangle" size={12} />
                  <ShapeGlyph type="square" size={12} />
                  <ShapeGlyph type="circle" size={12} />
                  <ShapeGlyph type="diamond" size={12} />
                </span>
                <span className="text-slate-500">·</span>
                <span>{ui.tapControlsHint}</span>
              </div>
            </div>
          )}

          {/* Stone Shop Drawer (Skins + Powerups) */}
          {drawer === 'shop' && (
            <div className="relic-panel animate-modal-in w-full max-w-2xl max-h-[76dvh] flex flex-col overflow-hidden rounded-2xl border border-amber-300/25 p-3 sm:p-5">
              <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2 sm:gap-3">
                  <h2 className="font-display text-base sm:text-xl font-extrabold tracking-wide text-white">
                    {ui.shop}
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
                      {ui.skins} ({hud.unlockedSkins.length}/{STONE_SKINS.length})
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
                      {ui.accessories} ({Math.max(0, hud.unlockedAccessories.length - 1)}/{STONE_ACCESSORIES.length - 1})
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
                      {ui.powerups}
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
                    aria-label={ui.close}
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
                      const locSkin = getLocalizedSkin(lang, skin);
                      const owned = hud.unlockedSkins.includes(skin.id);
                      const equipped = hud.equippedSkin === skin.id;
                      const selected = inspectedSkin.id === skin.id;
                      return (
                        <button
                          key={skin.id}
                          type="button"
                          onClick={() => handleSelectSkinCard(skin.id)}
                          className={`flex flex-col items-center gap-1 sm:gap-1.5 rounded-xl p-2 sm:p-2.5 text-center transition-all cursor-pointer border ${
                            selected
                              ? 'relic-hud-btn border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.3)] -translate-y-0.5'
                              : 'relic-subpanel border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div
                            className="relative flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-lg border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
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
                            {locSkin.name}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] sm:text-[11px] font-num">
                            {equipped ? (
                              <span className="text-emerald-400 font-semibold">
                                {ui.equipped}
                              </span>
                            ) : owned ? (
                              <span className="text-slate-300">{ui.owned}</span>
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
                        {localizedInspectedSkin.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-400 truncate">
                        {localizedInspectedSkin.tagline}
                      </div>
                    </div>

                    {isInspectedEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>{ui.equipped}</span>
                      </button>
                    ) : isInspectedOwned ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipSkin(inspectedSkin.id)}
                        className="min-h-[38px] sm:min-h-[44px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {ui.equipSkin}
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
                            ? `${ui.unlock} · ${inspectedSkin.cost}`
                            : `${ui.need} ${inspectedSkin.cost}`}
                        </span>
                      </button>
                    )}
                  </div>
                </>
              ) : shopTab === 'accessories' ? (
                <>
                  <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2 overflow-y-auto pr-0.5">
                    {STONE_ACCESSORIES.map((acc) => {
                      const locAcc = getLocalizedAccessory(lang, acc);
                      const owned = hud.unlockedAccessories.includes(acc.id);
                      const equipped = hud.equippedAccessory === acc.id;
                      const selected = inspectedAccessory.id === acc.id;
                      return (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => handleSelectAccessoryCard(acc.id)}
                          className={`flex flex-col items-center gap-1 sm:gap-1.5 rounded-xl p-2 sm:p-2.5 text-center transition-all cursor-pointer border ${
                            selected
                              ? 'relic-hud-btn border-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.3)] -translate-y-0.5'
                              : 'relic-subpanel border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div
                            className="relative flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-lg border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]"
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
                            {locAcc.name}
                          </span>

                          <span className="flex items-center gap-1 text-[10px] sm:text-[11px] font-num">
                            {equipped ? (
                              <span className="text-emerald-400 font-semibold">
                                {ui.equipped}
                              </span>
                            ) : owned ? (
                              <span className="text-slate-300">{ui.owned}</span>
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
                        {localizedInspectedAccessory.name}
                      </div>
                      <div className="text-[11px] sm:text-xs text-slate-400 truncate">
                        {localizedInspectedAccessory.tagline}
                      </div>
                    </div>

                    {isInspectedAccEquipped ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-semibold text-xs sm:text-sm whitespace-nowrap shrink-0"
                      >
                        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        <span>{ui.equipped}</span>
                      </button>
                    ) : isInspectedAccOwned ? (
                      <button
                        type="button"
                        onClick={() => onBuyOrEquipAccessory(inspectedAccessory.id)}
                        className="min-h-[38px] sm:min-h-[44px] px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {inspectedAccessory.id === 'none'
                          ? ui.removeTop
                          : ui.equipTop}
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
                            ? `${ui.unlock} · ${inspectedAccessory.cost}`
                            : `${ui.need} ${inspectedAccessory.cost}`}
                        </span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 flex flex-col gap-3 overflow-y-auto pr-0.5">
                  {/* Active 3-Slot Battle Loadout */}
                  <div className="relic-subpanel rounded-xl border border-amber-400/40 p-2.5 sm:p-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-white">
                        {ui.equippedLoadoutTitle}
                      </span>
                      <span className="text-[11px] font-medium text-amber-300">
                        {ui.selectSlotHint}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {hud.equippedPowerups.map((eqId, slotIdx) => {
                        const eqSpec = getPowerupSpec(eqId);
                        const locEq = getLocalizedPowerup(lang, eqSpec);
                        const EqIcon = getPowerupIconComponent(eqSpec.id);
                        const eqCount = hud.powerupCounts[eqSpec.id] ?? 0;
                        const isTargetSlot = selectedPowerupSlot === slotIdx;
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => setSelectedPowerupSlot(slotIdx as 0 | 1 | 2)}
                            className={`flex flex-col items-center justify-center rounded-xl p-2 text-center transition-all cursor-pointer border ${
                              isTargetSlot
                                ? 'relic-hud-btn border-amber-300 ring-1 ring-amber-400/50 shadow-[0_0_16px_rgba(251,191,36,0.25)]'
                                : 'bg-slate-950/85 border-white/15 hover:border-white/30'
                            }`}
                          >
                            <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider font-num">
                              {ui.slot} {slotIdx + 1} [{slotIdx + 1}]
                            </span>
                            <span className="mt-1 flex items-center gap-1 text-xs font-bold text-white max-w-full">
                              <EqIcon
                                className="w-3.5 h-3.5 shrink-0"
                                style={{ color: eqSpec.accentHex }}
                              />
                              <span className="truncate">{locEq.shortLabel}</span>
                            </span>
                            <span className="mt-0.5 font-num text-[10px] text-slate-400">
                              {ui.owned} ×{eqCount}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Powerups Catalog Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {POWERUP_SPECS.map((p) => {
                      const locP = getLocalizedPowerup(lang, p);
                      const owned = hud.powerupCounts[p.id] ?? 0;
                      const canAfford = hud.coins >= p.cost;
                      const equippedSlotIdx = hud.equippedPowerups.indexOf(p.id);
                      const isEquippedAnywhere = equippedSlotIdx !== -1;
                      const Icon = getPowerupIconComponent(p.id);

                      return (
                        <div
                          key={p.id}
                          className={`relic-subpanel flex flex-col justify-between gap-2.5 rounded-xl p-3 border transition-all ${
                            isEquippedAnywhere
                              ? 'border-emerald-400/55 shadow-[0_0_18px_rgba(52,211,153,0.16)]'
                              : 'border-white/15 hover:border-white/30'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
                                <Icon
                                  className="w-4 h-4 shrink-0"
                                  style={{ color: p.accentHex }}
                                />
                                <span>{locP.name}</span>
                              </span>
                              <span className="font-num text-[11px] font-bold text-slate-300">
                                ×{owned}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
                              {locP.description}
                            </p>
                          </div>

                          <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                            <div className="grid grid-cols-2 gap-1.5">
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => onBuyPowerup(p.id)}
                                className={`min-h-[36px] flex items-center justify-center gap-1 rounded-lg font-display font-bold text-xs transition-colors whitespace-nowrap px-2 ${
                                  canAfford
                                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                                    : 'bg-slate-800 border border-white/10 text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                <GemCoinIcon size={12} />
                                <span className="font-num">
                                  {ui.buy} · {p.cost}
                                </span>
                              </button>

                              <button
                                type="button"
                                disabled={equippedSlotIdx === selectedPowerupSlot}
                                onClick={() => onEquipPowerup(p.id, selectedPowerupSlot)}
                                className={`min-h-[36px] flex items-center justify-center gap-1 rounded-lg font-display font-bold text-xs transition-colors whitespace-nowrap px-2 border ${
                                  equippedSlotIdx === selectedPowerupSlot
                                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300 cursor-default'
                                    : 'bg-slate-800 hover:bg-slate-700 border-white/15 text-white cursor-pointer'
                                }`}
                              >
                                {equippedSlotIdx === selectedPowerupSlot ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>
                                      {ui.slot} {selectedPowerupSlot + 1}
                                    </span>
                                  </>
                                ) : isEquippedAnywhere ? (
                                  <span>
                                    {ui.swapTo} {selectedPowerupSlot + 1}
                                  </span>
                                ) : (
                                  <span>
                                    {ui.equipTo} {selectedPowerupSlot + 1}
                                  </span>
                                )}
                              </button>
                            </div>

                            <div className="grid grid-cols-3 gap-1">
                              {[0, 1, 2].map((slotIdx) => {
                                const isEquippedHere = hud.equippedPowerups[slotIdx] === p.id;
                                return (
                                  <button
                                    key={slotIdx}
                                    type="button"
                                    onClick={() => {
                                      setSelectedPowerupSlot(slotIdx as 0 | 1 | 2);
                                      onEquipPowerup(p.id, slotIdx as 0 | 1 | 2);
                                    }}
                                    className={`min-h-[28px] rounded px-1 text-[10px] font-bold transition-colors cursor-pointer ${
                                      isEquippedHere
                                        ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                                        : 'bg-slate-950/70 hover:bg-slate-800 text-slate-300 border border-white/10'
                                    }`}
                                  >
                                    {isEquippedHere
                                      ? `${ui.inSlot} ${slotIdx + 1}`
                                      : `${ui.slot} ${slotIdx + 1}`}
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
            <div className="relic-panel animate-modal-in w-full max-w-xl max-h-[76dvh] flex flex-col overflow-hidden rounded-2xl border border-emerald-300/30 p-3 sm:p-5">
              <div className="shrink-0 flex items-center justify-between gap-3 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/40 shrink-0">
                    <Target className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300" />
                  </span>
                  <div>
                    <h2 className="font-display text-base sm:text-xl font-extrabold text-white">
                      {ui.dailyMissions}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-400 font-num">
                      {ui.resetsDaily} · {hud.dailyMissionsDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="relic-hud-btn flex items-center gap-1.5 rounded-lg border border-cyan-300/30 px-2.5 py-1 text-xs sm:text-sm font-bold text-cyan-200 font-num">
                    <GemCoinIcon size={15} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label={ui.close}
                    className="relic-hud-btn flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 text-slate-200 hover:border-white/40 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 flex flex-col gap-2 sm:gap-2.5 overflow-y-auto pr-0.5">
                {hud.dailyMissions.map((m) => {
                  const locM = getLocalizedMission(lang, m);
                  const pct = Math.min(
                    100,
                    Math.round((m.progress / Math.max(1, m.target)) * 100),
                  );
                  const ready = !m.claimed && m.progress >= m.target;
                  return (
                    <div
                      key={m.id}
                      className={`relic-subpanel flex items-center justify-between gap-2.5 sm:gap-3 rounded-xl border p-2.5 sm:p-3.5 ${
                        ready
                          ? 'border-emerald-400/55 shadow-[0_0_16px_rgba(52,211,153,0.18)]'
                          : 'border-white/15'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-white truncate">
                            {locM.title}
                          </span>
                          <span className="font-num text-[11px] sm:text-xs font-semibold text-slate-300 shrink-0">
                            {m.progress}/{m.target}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                          {locM.description}
                        </p>
                        <div className="mt-1.5 sm:mt-2 h-2 w-full rounded-full bg-slate-950 border border-white/10 overflow-hidden p-0.5">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              m.claimed || ready
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                                : 'bg-gradient-to-r from-amber-500 to-yellow-300'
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
                          <span>{ui.claimed}</span>
                        </button>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => onClaimDailyMission(m.id)}
                          className="cta-sheen min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-b from-emerald-300 to-emerald-500 hover:brightness-110 text-slate-950 font-display font-extrabold text-xs sm:text-sm cursor-pointer whitespace-nowrap shrink-0 border border-emerald-100"
                        >
                          <GemCoinIcon size={13} />
                          <span className="font-num">+{m.rewardCoins}</span>
                        </button>
                      ) : (
                        <div className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-950/90 border border-white/10 text-cyan-300 font-num text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0">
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
            <div className="relic-panel animate-modal-in w-full max-w-2xl max-h-[76dvh] flex flex-col overflow-hidden rounded-2xl border border-amber-300/30 p-3 sm:p-5">
              <div className="shrink-0 flex items-center justify-between gap-3 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/40 shrink-0">
                    <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                  </span>
                  <div>
                    <h2 className="font-display text-base sm:text-xl font-extrabold text-white">
                      {ui.achievements}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-400 font-num">
                      {unlockedAchievementsCount}/{hud.achievements.length} {ui.unlocked}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="relic-hud-btn flex items-center gap-1.5 rounded-lg border border-cyan-300/30 px-2.5 py-1 text-xs sm:text-sm font-bold text-cyan-200 font-num">
                    <GemCoinIcon size={15} />
                    <span>{hud.coins}</span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    aria-label={ui.close}
                    className="relic-hud-btn flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 text-slate-200 hover:border-white/40 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 sm:mt-3 min-h-0 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 overflow-y-auto pr-0.5">
                {hud.achievements.map((a) => {
                  const locA = getLocalizedAchievement(lang, a);
                  const pct = Math.min(
                    100,
                    Math.round((a.progress / Math.max(1, a.target)) * 100),
                  );
                  const ready = a.unlocked && !a.claimed;
                  return (
                    <div
                      key={a.id}
                      className={`relic-subpanel flex items-center justify-between gap-2.5 sm:gap-3 rounded-xl border p-2.5 sm:p-3 ${
                        ready
                          ? 'border-amber-300/60 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                          : 'border-white/15'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-bold text-white truncate">
                            {locA.title}
                          </span>
                          <span className="font-num text-[11px] sm:text-xs font-semibold text-slate-300 shrink-0">
                            {a.progress}/{a.target}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] sm:text-xs text-slate-400">
                          {locA.description}
                        </p>
                        <div className="mt-1.5 sm:mt-2 h-2 w-full rounded-full bg-slate-950 border border-white/10 overflow-hidden p-0.5">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${
                              a.claimed || ready
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-300'
                                : 'bg-gradient-to-r from-amber-500 to-yellow-300'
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
                          <span>{ui.claimed}</span>
                        </button>
                      ) : ready ? (
                        <button
                          type="button"
                          onClick={() => onClaimAchievement(a.id)}
                          className="cta-sheen min-h-[38px] sm:min-h-[44px] flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 text-slate-950 font-display font-extrabold text-[11px] sm:text-xs cursor-pointer whitespace-nowrap shrink-0 border border-amber-100"
                        >
                          <GemCoinIcon size={12} />
                          <span className="font-num">+{a.rewardCoins}</span>
                        </button>
                      ) : (
                        <div className="min-h-[38px] sm:min-h-[44px] flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-slate-950/90 border border-white/10 text-cyan-300 font-num text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0">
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

      {/* Standalone Settings Modal (accessible from top-right Settings icon) */}
      {settingsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 px-3 sm:px-6"
          role="dialog"
          aria-modal="true"
          aria-label={ui.settings}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="relic-panel animate-modal-in w-full max-w-xl max-h-[84dvh] flex flex-col overflow-hidden rounded-2xl border border-sky-300/30 p-3.5 sm:p-5">
            <div className="shrink-0 flex items-center justify-between gap-3 pb-3 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/40 shrink-0">
                  <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-sky-300" />
                </span>
                <h2 className="font-display text-base sm:text-xl font-extrabold tracking-wide uppercase text-white">
                  {ui.settings}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ ...DEFAULT_SETTINGS })}
                  className="relic-hud-btn min-h-[34px] sm:min-h-[38px] flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-xl border border-white/15 hover:border-amber-300/50 text-[11px] sm:text-xs font-semibold text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                  <span>{ui.resetDefaults}</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseSettings}
                  aria-label={ui.close}
                  className="relic-hud-btn flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-white/15 text-slate-200 hover:border-white/40 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 min-h-0 flex-1 flex flex-col gap-3.5 overflow-y-auto pr-1">
              {/* Audio */}
              <section className="relic-subpanel rounded-xl border border-white/15 p-3 sm:p-3.5">
                <div className="flex items-center gap-2 mb-2.5">
                  <Volume2 className="w-4 h-4 text-amber-300 shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-300">
                    {ui.audio}
                  </h3>
                </div>

                <div className="flex flex-col gap-3">
                  {(
                    [
                      {
                        key: 'masterVolume' as const,
                        label: ui.masterVolume,
                        value: hud.settings.masterVolume,
                      },
                      {
                        key: 'musicVolume' as const,
                        label: ui.musicVolume,
                        value: hud.settings.musicVolume,
                      },
                      {
                        key: 'sfxVolume' as const,
                        label: ui.sfxVolume,
                        value: hud.settings.sfxVolume,
                      },
                    ] as const
                  ).map((slider) => (
                    <div key={slider.key} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-semibold text-white">
                          {slider.label}
                        </span>
                        <span className="font-num font-bold text-amber-300">
                          {slider.value}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={slider.value}
                        aria-label={slider.label}
                        onChange={(e) =>
                          onUpdateSettings({
                            [slider.key]: Number(e.target.value),
                          })
                        }
                        style={{
                          background: `linear-gradient(90deg, #f59e0b 0%, #fbbf24 ${slider.value}%, #0f172a ${slider.value}%, #0f172a 100%)`,
                        }}
                        className="relic-range w-full cursor-pointer border border-white/15"
                      />
                    </div>
                  ))}
                </div>
              </section>

              {/* Display */}
              <section className="relic-subpanel rounded-xl border border-white/15 p-3 sm:p-3.5">
                <div className="flex items-center gap-2 mb-2.5">
                  <Monitor className="w-4 h-4 text-cyan-300 shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-cyan-300">
                    {ui.display}
                  </h3>
                </div>

                <div className="flex flex-col gap-2">
                  {(
                    [
                      {
                        key: 'screenShake' as const,
                        label: ui.screenShake,
                        checked: hud.settings.screenShake,
                      },
                      {
                        key: 'damageEffects' as const,
                        label: ui.damageEffects,
                        checked: hud.settings.damageEffects,
                      },
                    ] as const
                  ).map((toggle) => (
                    <button
                      key={toggle.key}
                      type="button"
                      role="checkbox"
                      aria-checked={toggle.checked}
                      onClick={() =>
                        onUpdateSettings({ [toggle.key]: !toggle.checked })
                      }
                      className="flex items-center justify-between rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 px-3 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
                    >
                      <span>{toggle.label}</span>
                      <span
                        className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors ${
                          toggle.checked
                            ? 'bg-emerald-500/85 border-emerald-200'
                            : 'bg-slate-800 border-white/25'
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                            toggle.checked ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Gameplay */}
              <section className="relic-subpanel rounded-xl border border-white/15 p-3 sm:p-3.5">
                <div className="flex items-center gap-2 mb-2.5">
                  <Smartphone className="w-4 h-4 text-emerald-300 shrink-0" />
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-300">
                    {ui.gameplay}
                  </h3>
                </div>

                <button
                  type="button"
                  role="checkbox"
                  aria-checked={hud.settings.vibration}
                  onClick={() =>
                    onUpdateSettings({ vibration: !hud.settings.vibration })
                  }
                  className="w-full flex items-center justify-between rounded-xl bg-slate-950/85 hover:bg-slate-900 border border-white/10 px-3 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
                >
                  <span>{ui.vibration}</span>
                  <span
                    className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors ${
                      hud.settings.vibration
                        ? 'bg-emerald-500/85 border-emerald-200'
                        : 'bg-slate-800 border-white/25'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        hud.settings.vibration ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </span>
                </button>
              </section>

              {/* Other -> Language */}
              <section className="relic-subpanel rounded-xl border border-white/15 p-3 sm:p-3.5">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-violet-300 shrink-0" />
                    <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-violet-300">
                      {ui.other} · {ui.language}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                  {LANGUAGE_OPTIONS.map((langOpt) => {
                    const active = hud.settings.language === langOpt.code;
                    return (
                      <button
                        key={langOpt.code}
                        type="button"
                        onClick={() => onUpdateSettings({ language: langOpt.code })}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-amber-500/20 border-amber-300 text-white shadow-[0_0_14px_rgba(251,191,36,0.28)]'
                            : 'bg-slate-950/80 hover:bg-slate-900 border-white/10 text-slate-200'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <CountryFlag countryCode={langOpt.countryCode} />
                          <span className="truncate">{langOpt.label}</span>
                        </span>
                        {active && (
                          <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          </div>
        </div>
      )}

      {/* Pause Overlay */}
      {hud.phase === 'paused' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/76 px-4 sm:px-6">
          <div className="relic-panel animate-modal-in w-full max-w-[312px] sm:max-w-xs rounded-2xl border border-white/25 p-5 sm:p-6 text-center">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-wide text-white">
              {ui.paused}
            </h2>
            <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-300 font-num">
              <span>
                {ui.score} {hud.score}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-cyan-300 font-bold">
                +{hud.runCoins} {ui.gems}
              </span>
            </div>

            <div className="mt-5 sm:mt-6 flex flex-col gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onResume}
                className="cta-sheen min-h-[42px] sm:min-h-[46px] w-full rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 text-slate-950 font-display font-extrabold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap border border-amber-100"
              >
                {ui.resume}
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="relic-hud-btn min-h-[40px] sm:min-h-[44px] w-full rounded-xl border border-white/15 hover:border-white/35 text-slate-100 font-semibold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                {ui.restart}
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/15 text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {ui.mainMenu}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stage Complete Victory Overlay */}
      {hud.phase === 'victory' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/74 px-4 sm:px-6 animate-modal-in">
          <div className="relic-panel w-full max-w-[316px] sm:max-w-xs rounded-2xl border-2 border-amber-300/45 p-5 sm:p-6 text-center shadow-[0_0_40px_rgba(251,191,36,0.2)]">
            <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-300/25 to-amber-500/10 border border-amber-300/50 shadow-[0_0_20px_rgba(251,191,36,0.3)]">
              <Trophy className="w-5 h-5 text-amber-300" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {hud.isMinigame
                ? `${ui.rhythm} ${hud.minigameNode ?? 5}B ${ui.clearWord}`
                : hud.activeLevel >= LEVELS_PER_ISLAND
                  ? ui.stageCleared
                  : `${ui.levelWord} ${hud.activeLevel} ${ui.clearWord}`}
            </h2>
            <p className="mt-1 text-[11px] sm:text-xs font-semibold text-cyan-300">
              {hud.isMinigame
                ? `${localizedActiveIsland.name} · ${ui.neonDubstepBonus}`
                : hud.activeLevel >= LEVELS_PER_ISLAND
                  ? `${localizedActiveBoss.name} · ${ui.defeated}`
                  : `${localizedActiveIsland.name} · ${ui.stage} ${hud.globalLevel}/${TOTAL_LEVELS}`}
            </p>
            {hud.bonusChestCoins > 0 && (
              <p className="mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500/18 border border-amber-400/45 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-amber-200">
                {hud.isMinigame ? (
                  <Music className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>
                  {hud.isMinigame ? ui.rhythmBonus : ui.bossBonus} +{hud.bonusChestCoins} {ui.gems}
                </span>
              </p>
            )}
            {localizedNewlyUnlockedIsland && (
              <p className="mt-2 rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-3 py-1.5 text-[11px] sm:text-xs font-bold text-emerald-300">
                {ui.unlockedIsland}: {localizedNewlyUnlockedIsland.name}
              </p>
            )}

            <div className="relic-subpanel mt-4 sm:mt-5 grid grid-cols-3 gap-2 sm:gap-3 rounded-xl border border-white/15 py-3 px-2">
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">{ui.score}</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-extrabold text-white">
                  {hud.score}
                </div>
              </div>
              <div className="border-x border-white/10">
                <div className="text-[11px] sm:text-xs text-slate-400">{ui.gems}</div>
                <div className="mt-0.5 flex items-center justify-center gap-1 font-num text-lg sm:text-xl font-extrabold text-cyan-300">
                  <GemCoinIcon size={14} />
                  <span>+{hud.runCoins}</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">{ui.streak}</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-extrabold text-amber-300">
                  {hud.maxStreak}x
                </div>
              </div>
            </div>

            <div className="mt-4 sm:mt-6 flex flex-col gap-2 sm:gap-2.5">
              {hasNextStage && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className={`cta-sheen min-h-[44px] sm:min-h-[48px] w-full rounded-xl active:scale-[0.98] font-display font-extrabold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap border focus-visible:outline-2 focus-visible:outline-white ${
                    hud.activeLevel === LEVELS_PER_ISLAND - 1
                      ? 'bg-gradient-to-b from-rose-400 to-rose-600 text-white border-rose-200'
                      : 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 border-amber-100'
                  }`}
                >
                  {hasNextLevelInIsland
                    ? hud.activeLevel === LEVELS_PER_ISLAND - 1
                      ? ui.challengeTitanBoss
                      : `${ui.nextLevel}: ${hud.activeLevel + 1}`
                    : `${ui.nextLevel}: ${localizedNextIsland?.name}`}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenLevelMap}
                className="relic-hud-btn min-h-[40px] sm:min-h-[44px] w-full rounded-xl border border-white/15 hover:border-cyan-300/50 text-cyan-300 font-semibold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                {ui.levelMap}
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="relic-hud-btn min-h-[40px] sm:min-h-[44px] w-full rounded-xl border border-white/15 hover:border-white/35 text-slate-100 font-medium text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                {hud.isMinigame ? ui.replayRhythm : ui.restart}
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/15 text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {ui.mainMenu}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Overlay (delays briefly so player watches the monolith shatter in 3D) */}
      {hud.phase === 'gameover' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/78 px-4 sm:px-6 animate-gameover-in">
          <div className="relic-panel w-full max-w-[316px] sm:max-w-xs rounded-2xl border-2 border-rose-400/40 p-5 sm:p-6 text-center shadow-[0_0_40px_rgba(244,63,94,0.18)]">
            <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-400/45">
              <Skull className="w-5 h-5 text-rose-300" />
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              {ui.gameOver}
            </h2>
            {hud.score > 0 && hud.score >= hud.bestScore && (
              <p className="mt-1 text-[11px] sm:text-xs font-bold text-amber-300">
                {ui.newBestRecord}
              </p>
            )}

            <div className="relic-subpanel mt-4 sm:mt-5 grid grid-cols-3 gap-2 sm:gap-3 rounded-xl border border-white/15 py-3 px-2">
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">{ui.score}</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-extrabold text-white">
                  {hud.score}
                </div>
              </div>
              <div className="border-x border-white/10">
                <div className="text-[11px] sm:text-xs text-slate-400">{ui.gems}</div>
                <div className="mt-0.5 flex items-center justify-center gap-1 font-num text-lg sm:text-xl font-extrabold text-cyan-300">
                  <GemCoinIcon size={14} />
                  <span>+{hud.runCoins}</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] sm:text-xs text-slate-400">{ui.best}</div>
                <div className="mt-0.5 font-num text-lg sm:text-xl font-extrabold text-amber-300">
                  {hud.bestScore}
                </div>
              </div>
            </div>

            <div className="mt-4 sm:mt-6 flex flex-col gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="cta-sheen min-h-[44px] sm:min-h-[48px] w-full rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:brightness-110 active:scale-[0.98] text-slate-950 font-display font-extrabold text-sm sm:text-base transition-all cursor-pointer whitespace-nowrap border border-amber-100 focus-visible:outline-2 focus-visible:outline-white"
              >
                {ui.playAgain}
              </button>
              <button
                type="button"
                onClick={onOpenLevelMap}
                className="relic-hud-btn min-h-[40px] sm:min-h-[44px] w-full rounded-xl border border-white/15 hover:border-cyan-300/50 text-cyan-300 font-semibold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                {ui.levelMap}
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-white/15 text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {ui.mainMenu}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Boss Codex Screen (silhouettes + unlocked lore for defeated Titans) */}
      <BossCodexModal
        open={codexOpen}
        lang={lang}
        defeatedBosses={hud.defeatedBosses}
        initialIslandId={hud.activeIsland}
        onClose={() => setCodexOpen(false)}
      />
    </>
  );
};
