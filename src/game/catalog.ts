import {
  AchievementKind,
  DailyMission,
  DailyMissionKind,
  IslandId,
  LEVELS_PER_ISLAND,
  PowerupType,
  StoneAccessoryId,
  StoneSkinId,
} from './types';

export interface StoneSkinSpec {
  id: StoneSkinId;
  name: string;
  tagline: string;
  cost: number;
  albedoBase: string;
  albedoFleckLight: string;
  albedoFleckDark: string;
  fissureColor: string;
  tintHex: number;
  roughness: number;
  metalness: number;
  bumpScale: number;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchAccent: string;
}

export const STONE_SKINS: readonly StoneSkinSpec[] = [
  {
    id: 'limestone',
    name: 'Limestone',
    tagline: 'Weathered relic stone',
    cost: 0,
    albedoBase: '#978f7f',
    albedoFleckLight: 'rgba(255, 248, 232, 0.08)',
    albedoFleckDark: 'rgba(62, 56, 46, 0.1)',
    fissureColor: 'rgba(58, 52, 43, 0.3)',
    tintHex: 0xa8a090,
    roughness: 0.85,
    metalness: 0.06,
    bumpScale: 0.04,
    swatchPrimary: '#978f7f',
    swatchSecondary: '#6b6355',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    tagline: 'Dark volcanic glass',
    cost: 50,
    albedoBase: '#1e293b',
    albedoFleckLight: 'rgba(148, 163, 184, 0.12)',
    albedoFleckDark: 'rgba(2, 6, 23, 0.35)',
    fissureColor: 'rgba(56, 189, 248, 0.32)',
    tintHex: 0x334155,
    roughness: 0.32,
    metalness: 0.36,
    bumpScale: 0.025,
    swatchPrimary: '#1e293b',
    swatchSecondary: '#0f172a',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'jade',
    name: 'Imperial Jade',
    tagline: 'Polished emerald mineral',
    cost: 120,
    albedoBase: '#15803d',
    albedoFleckLight: 'rgba(167, 243, 208, 0.16)',
    albedoFleckDark: 'rgba(6, 78, 59, 0.22)',
    fissureColor: 'rgba(110, 231, 183, 0.25)',
    tintHex: 0x34d399,
    roughness: 0.26,
    metalness: 0.15,
    bumpScale: 0.02,
    swatchPrimary: '#10b981',
    swatchSecondary: '#065f46',
    swatchAccent: '#67e8f9',
  },
  {
    id: 'sandstone',
    name: 'Sun Sandstone',
    tagline: 'Desert carved ochre',
    cost: 200,
    albedoBase: '#d97706',
    albedoFleckLight: 'rgba(254, 243, 199, 0.14)',
    albedoFleckDark: 'rgba(120, 53, 15, 0.18)',
    fissureColor: 'rgba(146, 64, 14, 0.32)',
    tintHex: 0xf59e0b,
    roughness: 0.78,
    metalness: 0.08,
    bumpScale: 0.048,
    swatchPrimary: '#f59e0b',
    swatchSecondary: '#b45309',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'amethyst',
    name: 'Amethyst Quartz',
    tagline: 'Royal violet crystal',
    cost: 320,
    albedoBase: '#6b21a8',
    albedoFleckLight: 'rgba(233, 213, 255, 0.16)',
    albedoFleckDark: 'rgba(59, 7, 100, 0.24)',
    fissureColor: 'rgba(216, 180, 254, 0.28)',
    tintHex: 0xa855f7,
    roughness: 0.22,
    metalness: 0.28,
    bumpScale: 0.03,
    swatchPrimary: '#9333ea',
    swatchSecondary: '#4c1d95',
    swatchAccent: '#7dd3fc',
  },
  {
    id: 'gold',
    name: 'Astral Gold',
    tagline: 'Gilded relic alloy',
    cost: 480,
    albedoBase: '#eab308',
    albedoFleckLight: 'rgba(254, 249, 195, 0.22)',
    albedoFleckDark: 'rgba(133, 77, 14, 0.16)',
    fissureColor: 'rgba(161, 98, 7, 0.25)',
    tintHex: 0xfacc15,
    roughness: 0.2,
    metalness: 0.88,
    bumpScale: 0.018,
    swatchPrimary: '#facc15',
    swatchSecondary: '#ca8a04',
    swatchAccent: '#38bdf8',
  },
  {
    id: 'marble',
    name: 'Ivory Marble',
    tagline: 'Olympian temple stone',
    cost: 85,
    albedoBase: '#e2e8f0',
    albedoFleckLight: 'rgba(255, 255, 255, 0.3)',
    albedoFleckDark: 'rgba(100, 116, 139, 0.18)',
    fissureColor: 'rgba(71, 85, 105, 0.34)',
    tintHex: 0xf1f5f9,
    roughness: 0.28,
    metalness: 0.12,
    bumpScale: 0.018,
    swatchPrimary: '#f8fafc',
    swatchSecondary: '#cbd5e1',
    swatchAccent: '#0ea5e9',
  },
  {
    id: 'cobalt',
    name: 'Deep Cobalt',
    tagline: 'Starlight lapis lazuli',
    cost: 160,
    albedoBase: '#1d4ed8',
    albedoFleckLight: 'rgba(147, 197, 253, 0.2)',
    albedoFleckDark: 'rgba(23, 37, 84, 0.32)',
    fissureColor: 'rgba(250, 204, 21, 0.32)',
    tintHex: 0x3b82f6,
    roughness: 0.3,
    metalness: 0.25,
    bumpScale: 0.028,
    swatchPrimary: '#2563eb',
    swatchSecondary: '#1e3a8a',
    swatchAccent: '#fde047',
  },
  {
    id: 'bronze',
    name: 'Forged Bronze',
    tagline: 'Clockwork citadel alloy',
    cost: 260,
    albedoBase: '#b45309',
    albedoFleckLight: 'rgba(253, 186, 116, 0.22)',
    albedoFleckDark: 'rgba(69, 26, 3, 0.28)',
    fissureColor: 'rgba(251, 146, 60, 0.26)',
    tintHex: 0xd97706,
    roughness: 0.34,
    metalness: 0.72,
    bumpScale: 0.025,
    swatchPrimary: '#d97706',
    swatchSecondary: '#78350f',
    swatchAccent: '#67e8f9',
  },
  {
    id: 'ruby',
    name: 'Crimson Ruby',
    tagline: 'Molten garnet crystal',
    cost: 380,
    albedoBase: '#9f1239',
    albedoFleckLight: 'rgba(253, 164, 175, 0.2)',
    albedoFleckDark: 'rgba(76, 5, 25, 0.34)',
    fissureColor: 'rgba(251, 113, 133, 0.42)',
    tintHex: 0xf43f5e,
    roughness: 0.2,
    metalness: 0.32,
    bumpScale: 0.024,
    swatchPrimary: '#e11d48',
    swatchSecondary: '#881337',
    swatchAccent: '#fef08a',
  },
  {
    id: 'glacier',
    name: 'Glacier Ice',
    tagline: 'Frosted aurora prism',
    cost: 540,
    albedoBase: '#0891b2',
    albedoFleckLight: 'rgba(224, 242, 254, 0.3)',
    albedoFleckDark: 'rgba(12, 74, 110, 0.26)',
    fissureColor: 'rgba(186, 230, 253, 0.48)',
    tintHex: 0x22d3ee,
    roughness: 0.16,
    metalness: 0.22,
    bumpScale: 0.02,
    swatchPrimary: '#22d3ee',
    swatchSecondary: '#0e7490',
    swatchAccent: '#ffffff',
  },
  {
    id: 'neonite',
    name: 'Prism Neonite',
    tagline: 'Electric dubstep synthstone',
    cost: 720,
    albedoBase: '#18181b',
    albedoFleckLight: 'rgba(236, 72, 153, 0.26)',
    albedoFleckDark: 'rgba(9, 9, 11, 0.45)',
    fissureColor: 'rgba(34, 211, 238, 0.68)',
    tintHex: 0xc084fc,
    roughness: 0.22,
    metalness: 0.45,
    bumpScale: 0.026,
    swatchPrimary: '#ec4899',
    swatchSecondary: '#1e1b4b',
    swatchAccent: '#22d3ee',
  },
];

export interface StoneAccessorySpec {
  id: StoneAccessoryId;
  name: string;
  tagline: string;
  cost: number;
  swatchPrimary: string;
  swatchSecondary: string;
  swatchAccent: string;
}

export const STONE_ACCESSORIES: readonly StoneAccessorySpec[] = [
  {
    id: 'none',
    name: 'No Crown',
    tagline: 'Pure bare monolith capstone',
    cost: 0,
    swatchPrimary: '#475569',
    swatchSecondary: '#1e293b',
    swatchAccent: '#94a3b8',
  },
  {
    id: 'sprout',
    name: 'Lucky Sprout',
    tagline: 'Fresh island leaf bud & dewdrop',
    cost: 60,
    swatchPrimary: '#22c55e',
    swatchSecondary: '#15803d',
    swatchAccent: '#bbf7d0',
  },
  {
    id: 'duck',
    name: 'Rubber Duck',
    tagline: 'Squeaky golden bathtub guardian',
    cost: 75,
    swatchPrimary: '#facc15',
    swatchSecondary: '#eab308',
    swatchAccent: '#f97316',
  },
  {
    id: 'tophat',
    name: 'Top Hat',
    tagline: 'Dapper obsidian felt & crimson band',
    cost: 110,
    swatchPrimary: '#1e293b',
    swatchSecondary: '#020617',
    swatchAccent: '#ef4444',
  },
  {
    id: 'crystal',
    name: 'Mana Crystal',
    tagline: 'Faceted arcane prism cluster',
    cost: 140,
    swatchPrimary: '#22d3ee',
    swatchSecondary: '#0284c7',
    swatchAccent: '#e0f2fe',
  },
  {
    id: 'viking',
    name: 'Viking Helm',
    tagline: 'Forged iron helm with twin horns',
    cost: 180,
    swatchPrimary: '#94a3b8',
    swatchSecondary: '#475569',
    swatchAccent: '#fef3c7',
  },
  {
    id: 'wizard',
    name: 'Wizard Hat',
    tagline: 'Starlit indigo sorcerer spire',
    cost: 210,
    swatchPrimary: '#4f46e5',
    swatchSecondary: '#1e1b4b',
    swatchAccent: '#facc15',
  },
  {
    id: 'crown',
    name: 'Royal Crown',
    tagline: 'Bejeweled golden sovereign diadem',
    cost: 240,
    swatchPrimary: '#facc15',
    swatchSecondary: '#b45309',
    swatchAccent: '#f43f5e',
  },
  {
    id: 'halo',
    name: 'Astral Halo',
    tagline: 'Levitating ring & orbiting runes',
    cost: 300,
    swatchPrimary: '#fde047',
    swatchSecondary: '#38bdf8',
    swatchAccent: '#ffffff',
  },
];

export interface IslandBossSpec {
  name: string;
  subtitle: string;
  maxHp: number;
  barrageCount: number;
  barrageSpeed: number;
  barrageInterval: number;
  bodyHex: number;
  armorHex: number;
  coreHex: number;
  eyeHex: number;
  dialog: string;
  defeatDialog: string;
}

export interface IslandSpec {
  id: IslandId;
  stageNumber: number;
  name: string;
  subtitle: string;
  targetScore: number;
  skyStops: [string, string, string, string];
  fogColor: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  keyColor: number;
  rimColor: number;
  grassStops: [string, string, string];
  grassLightFleck: string;
  grassDarkFleck: string;
  grassSideHex: number;
  grassPalette: number[];
  earthHex: number;
  rockPrimaryHex: number;
  rockSecondaryHex: number;
  cloudColorHex: number;
  swatchTop: string;
  swatchGrass: string;
  swatchRock: string;
  boss: IslandBossSpec;
}

export const ISLANDS: readonly IslandSpec[] = [
  {
    id: 'meadow',
    stageNumber: 1,
    name: 'Emerald Meadow',
    subtitle: 'Sunlit grassy sanctuary',
    targetScore: 35,
    skyStops: ['#0284c7', '#22b8e8', '#67e8f9', '#a5f3fc'],
    fogColor: 0x7dd3fc,
    fogDensity: 0.014,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x4d7c0f,
    keyColor: 0xfffbeb,
    rimColor: 0xbae6fd,
    grassStops: ['#72c422', '#65b51c', '#549c16'],
    grassLightFleck: 'rgba(163, 230, 53, 0.16)',
    grassDarkFleck: 'rgba(42, 92, 14, 0.12)',
    grassSideHex: 0x549c16,
    grassPalette: [0x84cc16, 0x65a30d, 0xa3e635, 0x4d9c14],
    earthHex: 0x6b5f52,
    rockPrimaryHex: 0x78716c,
    rockSecondaryHex: 0xa8a29e,
    cloudColorHex: 0xffffff,
    swatchTop: '#38bdf8',
    swatchGrass: '#65b51c',
    swatchRock: '#78716c',
    boss: {
      name: 'Mossbound Titan',
      subtitle: 'Guardian of Emerald Meadow',
      maxHp: 4,
      barrageCount: 4,
      barrageSpeed: 1.85,
      barrageInterval: 1.38,
      bodyHex: 0x6b6356,
      armorHex: 0x4d7c0f,
      coreHex: 0x38bdf8,
      eyeHex: 0xfacc15,
      dialog: 'Ancient stone bends to none. Face the roots of the sanctuary!',
      defeatDialog: 'The meadow accepts your strength... pass through the gate.',
    },
  },
  {
    id: 'autumn',
    stageNumber: 2,
    name: 'Amber Highlands',
    subtitle: 'Golden maple cliffs & sunset mist',
    targetScore: 44,
    skyStops: ['#1e3a8a', '#ea580c', '#fb923c', '#fed7aa'],
    fogColor: 0xfdba74,
    fogDensity: 0.014,
    hemiSky: 0xffedd5,
    hemiGround: 0x9a3412,
    keyColor: 0xffedd5,
    rimColor: 0xfdba74,
    grassStops: ['#d97706', '#b45309', '#92400e'],
    grassLightFleck: 'rgba(253, 224, 71, 0.16)',
    grassDarkFleck: 'rgba(124, 45, 18, 0.16)',
    grassSideHex: 0x92400e,
    grassPalette: [0xf59e0b, 0xd97706, 0xea580c, 0xfbbf24],
    earthHex: 0x573628,
    rockPrimaryHex: 0x7c5442,
    rockSecondaryHex: 0xa16207,
    cloudColorHex: 0xffedd5,
    swatchTop: '#fb923c',
    swatchGrass: '#d97706',
    swatchRock: '#7c5442',
    boss: {
      name: 'Amber Colossus',
      subtitle: 'Shockwave Slammer · Press Space to Jump',
      maxHp: 5,
      barrageCount: 4,
      barrageSpeed: 1.98,
      barrageInterval: 1.34,
      bodyHex: 0x7c5442,
      armorHex: 0xd97706,
      coreHex: 0xfb923c,
      eyeHex: 0xfef08a,
      dialog: 'My fists shatter the cliffs! Leap if you dare survive my shockwave!',
      defeatDialog: 'Even the mightiest cliffs bow to unbroken rhythm...',
    },
  },
  {
    id: 'sakura',
    stageNumber: 3,
    name: 'Sakura Shrine',
    subtitle: 'Blossom groves & stone lanterns',
    targetScore: 52,
    skyStops: ['#0369a1', '#38bdf8', '#f9a8d4', '#fce7f3'],
    fogColor: 0xfbcfe8,
    fogDensity: 0.013,
    hemiSky: 0xfce7f3,
    hemiGround: 0x0f766e,
    keyColor: 0xfff1f2,
    rimColor: 0xf9a8d4,
    grassStops: ['#34d399', '#10b981', '#059669'],
    grassLightFleck: 'rgba(251, 207, 232, 0.22)',
    grassDarkFleck: 'rgba(6, 95, 70, 0.14)',
    grassSideHex: 0x059669,
    grassPalette: [0x34d399, 0x10b981, 0xf9a8d4, 0x6ee7b7],
    earthHex: 0x645c6e,
    rockPrimaryHex: 0x94a3b8,
    rockSecondaryHex: 0xcbd5e1,
    cloudColorHex: 0xfff1f2,
    swatchTop: '#f472b6',
    swatchGrass: '#10b981',
    swatchRock: '#94a3b8',
    boss: {
      name: 'Blossom Warden',
      subtitle: 'Blooming Bud · Match the Revealed Shape',
      maxHp: 5,
      barrageCount: 5,
      barrageSpeed: 2.1,
      barrageInterval: 1.3,
      bodyHex: 0x64748b,
      armorHex: 0xf472b6,
      coreHex: 0x38bdf8,
      eyeHex: 0xfbcfe8,
      dialog: 'Watch the petals bloom—blink once and you will fall!',
      defeatDialog: 'The shrine blossoms anew for its worthy victor.',
    },
  },
  {
    id: 'frost',
    stageNumber: 4,
    name: 'Frostpeak Spire',
    subtitle: 'Glacial turf & aurora ice',
    targetScore: 60,
    skyStops: ['#0f172a', '#0284c7', '#7dd3fc', '#e0f2fe'],
    fogColor: 0xbae6fd,
    fogDensity: 0.014,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x1e3a8a,
    keyColor: 0xf0f9ff,
    rimColor: 0x38bdf8,
    grassStops: ['#e0f2fe', '#bae6fd', '#7dd3fc'],
    grassLightFleck: 'rgba(255, 255, 255, 0.25)',
    grassDarkFleck: 'rgba(14, 116, 144, 0.15)',
    grassSideHex: 0x38bdf8,
    grassPalette: [0xe0f2fe, 0xbae6fd, 0x7dd3fc, 0x38bdf8],
    earthHex: 0x334155,
    rockPrimaryHex: 0x475569,
    rockSecondaryHex: 0x7dd3fc,
    cloudColorHex: 0xe0f2fe,
    swatchTop: '#0284c7',
    swatchGrass: '#bae6fd',
    swatchRock: '#475569',
    boss: {
      name: 'Glacier Behemoth',
      subtitle: 'Frost Titan · Mash Space to Thaw Ice',
      maxHp: 6,
      barrageCount: 5,
      barrageSpeed: 2.22,
      barrageInterval: 1.26,
      bodyHex: 0x334155,
      armorHex: 0x38bdf8,
      coreHex: 0x7dd3fc,
      eyeHex: 0xe0f2fe,
      dialog: 'Permafrost claims every trespasser! Freeze beneath my spire!',
      defeatDialog: 'My frozen crown melts before your resolve...',
    },
  },
  {
    id: 'volcanic',
    stageNumber: 5,
    name: 'Caldera Forge',
    subtitle: 'Basalt crust & ember spires',
    targetScore: 68,
    skyStops: ['#1e1b4b', '#7f1d1d', '#dc2626', '#fb923c'],
    fogColor: 0x9a3412,
    fogDensity: 0.015,
    hemiSky: 0xfed7aa,
    hemiGround: 0x450a0a,
    keyColor: 0xffedd5,
    rimColor: 0xf87171,
    grassStops: ['#3f3f46', '#27272a', '#18181b'],
    grassLightFleck: 'rgba(249, 115, 22, 0.22)',
    grassDarkFleck: 'rgba(9, 9, 11, 0.35)',
    grassSideHex: 0x27272a,
    grassPalette: [0x52525b, 0xf97316, 0xef4444, 0x3f3f46],
    earthHex: 0x1c1917,
    rockPrimaryHex: 0x292524,
    rockSecondaryHex: 0xea580c,
    cloudColorHex: 0xfdba74,
    swatchTop: '#dc2626',
    swatchGrass: '#27272a',
    swatchRock: '#ea580c',
    boss: {
      name: 'Caldera Overlord',
      subtitle: 'Mouth Fireballs · Align Circle or Lose 2 Hearts',
      maxHp: 6,
      barrageCount: 5,
      barrageSpeed: 2.34,
      barrageInterval: 1.22,
      bodyHex: 0x1c1917,
      armorHex: 0xea580c,
      coreHex: 0x38bdf8,
      eyeHex: 0xf97316,
      dialog: 'Drink the fire of the forge! Burn to ash, little stone!',
      defeatDialog: 'The embers cool... the forge acknowledges you.',
    },
  },
  {
    id: 'azure',
    stageNumber: 6,
    name: 'Azure Atoll',
    subtitle: 'Turquoise waterfalls, palms & lagoons',
    targetScore: 74,
    skyStops: ['#0284c7', '#06b6d4', '#67e8f9', '#cffafe'],
    fogColor: 0x67e8f9,
    fogDensity: 0.013,
    hemiSky: 0xecfeff,
    hemiGround: 0x0e7490,
    keyColor: 0xfefce8,
    rimColor: 0x22d3ee,
    grassStops: ['#22c55e', '#16a34a', '#15803d'],
    grassLightFleck: 'rgba(254, 240, 138, 0.2)',
    grassDarkFleck: 'rgba(20, 83, 45, 0.14)',
    grassSideHex: 0xeab308,
    grassPalette: [0x4ade80, 0x22c55e, 0x2dd4bf, 0x86efac],
    earthHex: 0x92744a,
    rockPrimaryHex: 0x78716c,
    rockSecondaryHex: 0x2dd4bf,
    cloudColorHex: 0xffffff,
    swatchTop: '#06b6d4',
    swatchGrass: '#2dd4bf',
    swatchRock: '#fde047',
    boss: {
      name: 'Leviathan',
      subtitle: 'Abyssal Shark-Caller · Hold E to Repel',
      maxHp: 6,
      barrageCount: 5,
      barrageSpeed: 2.45,
      barrageInterval: 1.18,
      bodyHex: 0x0f4c5c,
      armorHex: 0x14b8a6,
      coreHex: 0x22d3ee,
      eyeHex: 0xfef08a,
      dialog: 'None command the abyss! My sharks will tear your shield apart!',
      defeatDialog: 'The tide recedes. Sail beyond the reef, challenger.',
    },
  },
  {
    id: 'mycelium',
    stageNumber: 7,
    name: 'Mycelium Grove',
    subtitle: 'Giant mushrooms & glowing flora',
    targetScore: 80,
    skyStops: ['#1e1b4b', '#4c1d95', '#7e22ce', '#c4b5fd'],
    fogColor: 0x6d28d9,
    fogDensity: 0.014,
    hemiSky: 0xe9d5ff,
    hemiGround: 0x134e4a,
    keyColor: 0xf5f3ff,
    rimColor: 0x2dd4bf,
    grassStops: ['#14b8a6', '#0d9488', '#115e59'],
    grassLightFleck: 'rgba(167, 139, 250, 0.25)',
    grassDarkFleck: 'rgba(17, 94, 89, 0.2)',
    grassSideHex: 0x0f766e,
    grassPalette: [0x2dd4bf, 0xc084fc, 0x34d399, 0xf472b6],
    earthHex: 0x3b2f4a,
    rockPrimaryHex: 0x4c3f5e,
    rockSecondaryHex: 0xa855f7,
    cloudColorHex: 0xe9d5ff,
    swatchTop: '#7e22ce',
    swatchGrass: '#14b8a6',
    swatchRock: '#c084fc',
    boss: {
      name: 'Spore King',
      subtitle: 'Cloud Veiler · Wait for Shapes to Reveal',
      maxHp: 6,
      barrageCount: 5,
      barrageSpeed: 2.56,
      barrageInterval: 1.15,
      bodyHex: 0x4c3f5e,
      armorHex: 0xc084fc,
      coreHex: 0x2dd4bf,
      eyeHex: 0xf472b6,
      dialog: 'Breathe the purple haze—how can you match what you cannot see?',
      defeatDialog: 'The spores settle... the path ahead clears.',
    },
  },
  {
    id: 'sunstone',
    stageNumber: 8,
    name: 'Sunstone Dunes',
    subtitle: 'Golden deserts, ruins & hidden oases',
    targetScore: 86,
    skyStops: ['#0369a1', '#0ea5e9', '#fcd34d', '#fef3c7'],
    fogColor: 0xfde68a,
    fogDensity: 0.013,
    hemiSky: 0xfefce8,
    hemiGround: 0xb45309,
    keyColor: 0xfffbeb,
    rimColor: 0xfbbf24,
    grassStops: ['#fbbf24', '#f59e0b', '#d97706'],
    grassLightFleck: 'rgba(254, 249, 195, 0.24)',
    grassDarkFleck: 'rgba(146, 64, 14, 0.16)',
    grassSideHex: 0xb45309,
    grassPalette: [0xfcd34d, 0xf59e0b, 0x65a30d, 0xfde68a],
    earthHex: 0x78350f,
    rockPrimaryHex: 0xb45309,
    rockSecondaryHex: 0xfbbf24,
    cloudColorHex: 0xfef3c7,
    swatchTop: '#f59e0b',
    swatchGrass: '#fbbf24',
    swatchRock: '#b45309',
    boss: {
      name: 'Desert Serpent',
      subtitle: 'Tail-Whip Terror · Press Space to Jump',
      maxHp: 7,
      barrageCount: 5,
      barrageSpeed: 2.67,
      barrageInterval: 1.12,
      bodyHex: 0xb45309,
      armorHex: 0xfacc15,
      coreHex: 0x06b6d4,
      eyeHex: 0xfef08a,
      dialog: 'These dunes bury empires! Outrun my tail if you can!',
      defeatDialog: 'The sands reclaim the fallen... journey onward.',
    },
  },
  {
    id: 'cloudhaven',
    stageNumber: 9,
    name: 'Cloudhaven',
    subtitle: 'Fluffy clouds, rainbow bridges & castles',
    targetScore: 92,
    skyStops: ['#2563eb', '#60a5fa', '#fbcfe8', '#ffffff'],
    fogColor: 0xe0e7ff,
    fogDensity: 0.012,
    hemiSky: 0xffffff,
    hemiGround: 0x60a5fa,
    keyColor: 0xffffff,
    rimColor: 0xf9a8d4,
    grassStops: ['#f8fafc', '#e0f2fe', '#c7d2fe'],
    grassLightFleck: 'rgba(255, 255, 255, 0.35)',
    grassDarkFleck: 'rgba(147, 197, 253, 0.22)',
    grassSideHex: 0x93c5fd,
    grassPalette: [0xffffff, 0xe0f2fe, 0xfde68a, 0xfbcfe8],
    earthHex: 0x64748b,
    rockPrimaryHex: 0xcbd5e1,
    rockSecondaryHex: 0xfbbf24,
    cloudColorHex: 0xffffff,
    swatchTop: '#60a5fa',
    swatchGrass: '#e0f2fe',
    swatchRock: '#f472b6',
    boss: {
      name: 'Storm Seraph',
      subtitle: 'Lightning Striker · Electric Blocks Cost 2 Hearts',
      maxHp: 7,
      barrageCount: 6,
      barrageSpeed: 2.78,
      barrageInterval: 1.09,
      bodyHex: 0xe2e8f0,
      armorHex: 0xf59e0b,
      coreHex: 0x38bdf8,
      eyeHex: 0xfde047,
      dialog: "Feel heaven's judgment! One slip beneath my lightning ends you!",
      defeatDialog: 'The storm parts... blue skies await beyond.',
    },
  },
  {
    id: 'prism',
    stageNumber: 10,
    name: 'Prism Caverns',
    subtitle: 'Colorful crystals & reflective lakes',
    targetScore: 98,
    skyStops: ['#0f172a', '#1e1b4b', '#312e81', '#0e7490'],
    fogColor: 0x312e81,
    fogDensity: 0.014,
    hemiSky: 0xa5f3fc,
    hemiGround: 0x3b0764,
    keyColor: 0xe0f2fe,
    rimColor: 0xf472b6,
    grassStops: ['#1e293b', '#0f172a', '#1e1b4b'],
    grassLightFleck: 'rgba(56, 189, 248, 0.24)',
    grassDarkFleck: 'rgba(244, 114, 182, 0.2)',
    grassSideHex: 0x312e81,
    grassPalette: [0x22d3ee, 0xf472b6, 0xa78bfa, 0x34d399],
    earthHex: 0x0f172a,
    rockPrimaryHex: 0x334155,
    rockSecondaryHex: 0x22d3ee,
    cloudColorHex: 0xa5f3fc,
    swatchTop: '#312e81',
    swatchGrass: '#22d3ee',
    swatchRock: '#ec4899',
    boss: {
      name: 'The Hydra',
      subtitle: 'Crystal Splitter · Divides Into 3 Shapes',
      maxHp: 7,
      barrageCount: 6,
      barrageSpeed: 2.89,
      barrageInterval: 1.06,
      bodyHex: 0x334155,
      armorHex: 0xec4899,
      coreHex: 0x22d3ee,
      eyeHex: 0xfef08a,
      dialog: 'Strike one crystal and three shall rise in its place!',
      defeatDialog: 'All three heads fall silent at last...',
    },
  },
  {
    id: 'olympus',
    stageNumber: 11,
    name: 'Olympus Reach',
    subtitle: 'Marble temples & giant ancient statues',
    targetScore: 104,
    skyStops: ['#0284c7', '#38bdf8', '#fde68a', '#fffbeb'],
    fogColor: 0xfef3c7,
    fogDensity: 0.012,
    hemiSky: 0xffffff,
    hemiGround: 0x65a30d,
    keyColor: 0xfffbeb,
    rimColor: 0xfacc15,
    grassStops: ['#84cc16', '#65a30d', '#4d7c0f'],
    grassLightFleck: 'rgba(254, 240, 138, 0.2)',
    grassDarkFleck: 'rgba(63, 98, 18, 0.14)',
    grassSideHex: 0xe2e8f0,
    grassPalette: [0x84cc16, 0xfef08a, 0xa3e635, 0xf1f5f9],
    earthHex: 0x94a3b8,
    rockPrimaryHex: 0xf1f5f9,
    rockSecondaryHex: 0xfacc15,
    cloudColorHex: 0xffffff,
    swatchTop: '#38bdf8',
    swatchGrass: '#f1f5f9',
    swatchRock: '#facc15',
    boss: {
      name: 'Marble Colossus',
      subtitle: 'God-Forged Titan of Olympus Reach',
      maxHp: 7,
      barrageCount: 6,
      barrageSpeed: 3.0,
      barrageInterval: 1.03,
      bodyHex: 0xe2e8f0,
      armorHex: 0xfacc15,
      coreHex: 0x38bdf8,
      eyeHex: 0xfef08a,
      dialog: 'Carved by gods to guard Olympus—prove your worth, mortal stone!',
      defeatDialog: 'Truly divine precision... enter the upper halls.',
    },
  },
  {
    id: 'crimson',
    stageNumber: 12,
    name: 'Crimson Canopy',
    subtitle: 'Red maple forests & wooden bridges',
    targetScore: 110,
    skyStops: ['#7c2d12', '#dc2626', '#fb923c', '#ffedd5'],
    fogColor: 0xfca5a5,
    fogDensity: 0.013,
    hemiSky: 0xffedd5,
    hemiGround: 0x7f1d1d,
    keyColor: 0xfff7ed,
    rimColor: 0xf87171,
    grassStops: ['#b91c1c', '#991b1b', '#7f1d1d'],
    grassLightFleck: 'rgba(251, 146, 60, 0.24)',
    grassDarkFleck: 'rgba(69, 10, 10, 0.2)',
    grassSideHex: 0x7f1d1d,
    grassPalette: [0xef4444, 0xf97316, 0xdc2626, 0xfbbf24],
    earthHex: 0x451a03,
    rockPrimaryHex: 0x57534e,
    rockSecondaryHex: 0xb45309,
    cloudColorHex: 0xfed7aa,
    swatchTop: '#dc2626',
    swatchGrass: '#b91c1c',
    swatchRock: '#f97316',
    boss: {
      name: 'Crimson Shogun',
      subtitle: 'Maple Blade of Crimson Canopy',
      maxHp: 8,
      barrageCount: 6,
      barrageSpeed: 3.1,
      barrageInterval: 1.0,
      bodyHex: 0x44403c,
      armorHex: 0xdc2626,
      coreHex: 0xfbbf24,
      eyeHex: 0xfef08a,
      dialog: 'Steel flashes faster than the falling leaf! Guard yourself!',
      defeatDialog: 'An honorable defeat... my blade bows to you.',
    },
  },
  {
    id: 'tidal',
    stageNumber: 13,
    name: 'Tidal Haven',
    subtitle: 'Lighthouses, shipwrecks & ocean waves',
    targetScore: 116,
    skyStops: ['#0f172a', '#0369a1', '#0ea5e9', '#bae6fd'],
    fogColor: 0x7dd3fc,
    fogDensity: 0.014,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x0c4a6e,
    keyColor: 0xf8fafc,
    rimColor: 0x38bdf8,
    grassStops: ['#0284c7', '#0369a1', '#075985'],
    grassLightFleck: 'rgba(224, 242, 254, 0.24)',
    grassDarkFleck: 'rgba(12, 74, 110, 0.22)',
    grassSideHex: 0x0c4a6e,
    grassPalette: [0x38bdf8, 0xe0f2fe, 0x14b8a6, 0x0284c7],
    earthHex: 0x334155,
    rockPrimaryHex: 0x475569,
    rockSecondaryHex: 0x94a3b8,
    cloudColorHex: 0xf1f5f9,
    swatchTop: '#0369a1',
    swatchGrass: '#0284c7',
    swatchRock: '#ef4444',
    boss: {
      name: 'Tidal Colossus',
      subtitle: 'Beacon Titan of Tidal Haven',
      maxHp: 8,
      barrageCount: 6,
      barrageSpeed: 3.2,
      barrageInterval: 0.97,
      bodyHex: 0x334155,
      armorHex: 0x0ea5e9,
      coreHex: 0xfef08a,
      eyeHex: 0x38bdf8,
      dialog: 'The maelstrom spins all things—hold steady or drown in the wake!',
      defeatDialog: 'Calm returns to the harbor. Weigh anchor!',
    },
  },
  {
    id: 'clockwork',
    stageNumber: 14,
    name: 'Clockwork Citadel',
    subtitle: 'Giant gears, brass towers & clock faces',
    targetScore: 122,
    skyStops: ['#1c1917', '#78350f', '#b45309', '#fde68a'],
    fogColor: 0xd97706,
    fogDensity: 0.013,
    hemiSky: 0xfef3c7,
    hemiGround: 0x451a03,
    keyColor: 0xfffbeb,
    rimColor: 0xfbbf24,
    grassStops: ['#78716c', '#57534e', '#44403c'],
    grassLightFleck: 'rgba(251, 191, 36, 0.22)',
    grassDarkFleck: 'rgba(28, 25, 23, 0.28)',
    grassSideHex: 0xb45309,
    grassPalette: [0xf59e0b, 0xd97706, 0xa8a29e, 0xfef08a],
    earthHex: 0x292524,
    rockPrimaryHex: 0x57534e,
    rockSecondaryHex: 0xd97706,
    cloudColorHex: 0xfde68a,
    swatchTop: '#b45309',
    swatchGrass: '#78716c',
    swatchRock: '#f59e0b',
    boss: {
      name: 'Chrono Automaton',
      subtitle: 'Gearwork Titan of Clockwork Citadel',
      maxHp: 8,
      barrageCount: 6,
      barrageSpeed: 3.3,
      barrageInterval: 0.94,
      bodyHex: 0x44403c,
      armorHex: 0xd97706,
      coreHex: 0x38bdf8,
      eyeHex: 0xfef08a,
      dialog: 'Every gear ticks to your ruin! Can you outlast time itself?',
      defeatDialog: 'Clockwork... winding down... the final gate opens.',
    },
  },
  {
    id: 'twilight',
    stageNumber: 15,
    name: 'Twilight Hollow',
    subtitle: 'Purple forests, fireflies & magical lakes',
    targetScore: 130,
    skyStops: ['#090d16', '#3b0764', '#6b21a8', '#a855f7'],
    fogColor: 0x4c1d95,
    fogDensity: 0.014,
    hemiSky: 0xd8b4fe,
    hemiGround: 0x1e1b4b,
    keyColor: 0xf3e8ff,
    rimColor: 0xa3e635,
    grassStops: ['#581c87', '#4c1d95', '#3b0764'],
    grassLightFleck: 'rgba(190, 242, 100, 0.25)',
    grassDarkFleck: 'rgba(15, 23, 42, 0.25)',
    grassSideHex: 0x3b0764,
    grassPalette: [0xa855f7, 0xc084fc, 0xa3e635, 0x22d3ee],
    earthHex: 0x1e1b4b,
    rockPrimaryHex: 0x312e81,
    rockSecondaryHex: 0xa855f7,
    cloudColorHex: 0xd8b4fe,
    swatchTop: '#6b21a8',
    swatchGrass: '#581c87',
    swatchRock: '#a3e635',
    boss: {
      name: 'Twilight Warden',
      subtitle: 'Final Sovereign · Combines Every Titan Attack',
      maxHp: 9,
      barrageCount: 7,
      barrageSpeed: 3.42,
      barrageInterval: 0.9,
      bodyHex: 0x1e1b4b,
      armorHex: 0xa855f7,
      coreHex: 0xa3e635,
      eyeHex: 0x22d3ee,
      dialog: "I wield every Titan's fury! Witness the end of your journey!",
      defeatDialog: 'Impossible... the whole archipelago is yours, Master of Stone!',
    },
  },
];

export interface LevelSpec {
  islandId: IslandId;
  levelNumber: number; // 1..15 within island
  globalLevel: number; // 1..225 overall
  isBoss: boolean;
  targetScore: number | null;
  difficultyOffset: number;
  chestBonus: number;
}

export function getLevelSpec(
  islandId: IslandId,
  levelNumber: number,
): LevelSpec {
  const island = getIslandSpec(islandId);
  const clamped = Math.max(1, Math.min(LEVELS_PER_ISLAND, Math.floor(levelNumber)));
  const islandIdx = Math.max(0, island.stageNumber - 1);
  const globalLevel = islandIdx * LEVELS_PER_ISLAND + clamped;
  const isBoss = clamped === LEVELS_PER_ISLAND;

  const baseGoal = Math.min(44, 8 + islandIdx * 3);
  const targetScore = isBoss ? null : baseGoal + (clamped - 1) * 2;
  const difficultyOffset = islandIdx * 4.5 + (clamped - 1) * 1.0;
  const chestBonus = isBoss ? 100 : 0;

  return {
    islandId: island.id,
    levelNumber: clamped,
    globalLevel,
    isBoss,
    targetScore,
    difficultyOffset,
    chestBonus,
  };
}

export function getSkinSpec(id: StoneSkinId): StoneSkinSpec {
  return STONE_SKINS.find((s) => s.id === id) ?? STONE_SKINS[0];
}

export function getAccessorySpec(id: StoneAccessoryId): StoneAccessorySpec {
  return STONE_ACCESSORIES.find((a) => a.id === id) ?? STONE_ACCESSORIES[0];
}

export function getIslandSpec(id: IslandId): IslandSpec {
  return ISLANDS.find((isl) => isl.id === id) ?? ISLANDS[0];
}

export function getNextIslandSpec(id: IslandId): IslandSpec | null {
  const idx = ISLANDS.findIndex((isl) => isl.id === id);
  if (idx < 0 || idx >= ISLANDS.length - 1) return null;
  return ISLANDS[idx + 1];
}

export function createInitialHighestLevels(): Record<IslandId, number> {
  const map = {} as Record<IslandId, number>;
  for (const isl of ISLANDS) {
    map[isl.id] = 1;
  }
  return map;
}

export function createInitialCompletedLevels(): Record<IslandId, number[]> {
  const map = {} as Record<IslandId, number[]>;
  for (const isl of ISLANDS) {
    map[isl.id] = [];
  }
  return map;
}

export function createInitialCompletedMinigames(): Record<IslandId, number[]> {
  const map = {} as Record<IslandId, number[]>;
  for (const isl of ISLANDS) {
    map[isl.id] = [];
  }
  return map;
}

export interface PowerupSpec {
  id: PowerupType;
  name: string;
  shortLabel: string;
  description: string;
  cost: number;
  durationSec: number;
  accentHex: string;
  hotkey: string;
}

export const POWERUP_SPECS: readonly PowerupSpec[] = [
  {
    id: 'shield',
    name: 'Aegis Shield',
    shortLabel: 'Shield',
    description: 'Absorbs mismatch hits for 10s without losing hearts or streak',
    cost: 30,
    durationSec: 10,
    accentHex: '#38bdf8',
    hotkey: '1',
  },
  {
    id: 'doubleCoins',
    name: '2x Gems',
    shortLabel: '2x Gems',
    description: 'Doubles every gem earned from matches and hits for 15s',
    cost: 40,
    durationSec: 15,
    accentHex: '#22d3ee',
    hotkey: '2',
  },
  {
    id: 'slowTime',
    name: 'Slow Time',
    shortLabel: 'Slow Time',
    description: 'Slows incoming blocks and boss barrages by half for 10s',
    cost: 35,
    durationSec: 10,
    accentHex: '#a78bfa',
    hotkey: '3',
  },
  {
    id: 'shatter',
    name: 'Shatter Blast',
    shortLabel: 'Shatter',
    description: 'Instantly destroys every incoming block currently in play',
    cost: 45,
    durationSec: 0,
    accentHex: '#f43f5e',
    hotkey: '4',
  },
  {
    id: 'heartSurge',
    name: 'Heart Surge',
    shortLabel: 'Surge',
    description: 'Instantly restores 1 shield heart to your monolith',
    cost: 50,
    durationSec: 0,
    accentHex: '#10b981',
    hotkey: '5',
  },
  {
    id: 'focusSurge',
    name: 'Focus Surge',
    shortLabel: 'Focus',
    description: 'Instantly boosts your active match streak by +5',
    cost: 35,
    durationSec: 0,
    accentHex: '#facc15',
    hotkey: '6',
  },
  {
    id: 'gemMagnet',
    name: 'Crystal Magnet',
    shortLabel: 'Magnet',
    description: 'Instantly harvests +25 bonus crystal gems',
    cost: 45,
    durationSec: 0,
    accentHex: '#38bdf8',
    hotkey: '7',
  },
];

export function getPowerupSpec(id: PowerupType): PowerupSpec {
  return POWERUP_SPECS.find((p) => p.id === id) ?? POWERUP_SPECS[0];
}

interface DailyMissionTemplate {
  id: string;
  title: string;
  description: string;
  kind: DailyMissionKind;
  target: number;
  rewardCoins: number;
}

const LEVEL_MISSIONS: DailyMissionTemplate[] = [
  {
    id: 'clear_5_levels',
    title: 'Island Runner',
    description: 'Clear 5 levels in Progressive mode',
    kind: 'clear_levels',
    target: 5,
    rewardCoins: 60,
  },
  {
    id: 'clear_3_levels',
    title: 'Steady Ascent',
    description: 'Clear 3 levels in Progressive mode',
    kind: 'clear_levels',
    target: 3,
    rewardCoins: 40,
  },
];

const COIN_MISSIONS: DailyMissionTemplate[] = [
  {
    id: 'run_50_coins',
    title: 'Treasure Hoarder',
    description: 'Collect 50 gems in a single run',
    kind: 'run_coins',
    target: 50,
    rewardCoins: 75,
  },
  {
    id: 'run_30_coins',
    title: 'Gem Rush',
    description: 'Collect 30 gems in a single run',
    kind: 'run_coins',
    target: 30,
    rewardCoins: 45,
  },
];

const SKILL_MISSIONS: DailyMissionTemplate[] = [
  {
    id: 'combo_10',
    title: 'Flow State',
    description: 'Reach a 10x match streak in one run',
    kind: 'combo_streak',
    target: 10,
    rewardCoins: 55,
  },
  {
    id: 'match_40_shapes',
    title: 'Master Sculptor',
    description: 'Align 40 incoming blocks cleanly',
    kind: 'match_shapes',
    target: 40,
    rewardCoins: 50,
  },
  {
    id: 'use_2_powerups',
    title: 'Arcane Tactician',
    description: 'Activate 2 powerups during gameplay',
    kind: 'use_powerups',
    target: 2,
    rewardCoins: 45,
  },
  {
    id: 'defeat_1_boss',
    title: 'Titan Slayer',
    description: 'Defeat any Island Titan Boss',
    kind: 'defeat_boss',
    target: 1,
    rewardCoins: 90,
  },
];

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateDailyMissionsForDate(dateKey: string): DailyMission[] {
  let seed = 0;
  for (let i = 0; i < dateKey.length; i++) {
    seed = (seed * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const m1 = LEVEL_MISSIONS[seed % LEVEL_MISSIONS.length];
  const m2 = COIN_MISSIONS[(seed >> 2) % COIN_MISSIONS.length];
  const m3 = SKILL_MISSIONS[(seed >> 4) % SKILL_MISSIONS.length];

  return [m1, m2, m3].map((tpl) => ({
    ...tpl,
    progress: 0,
    claimed: false,
  }));
}

export interface AchievementTemplate {
  id: string;
  title: string;
  description: string;
  kind: AchievementKind;
  target: number;
  rewardCoins: number;
}

export const ACHIEVEMENTS: readonly AchievementTemplate[] = [
  {
    id: 'ach_first_steps',
    title: 'Stone Apprentice',
    description: 'Clear 5 progressive levels',
    kind: 'clear_levels',
    target: 5,
    rewardCoins: 40,
  },
  {
    id: 'ach_trailblazer',
    title: 'Stone Trailblazer',
    description: 'Clear 15 progressive levels',
    kind: 'clear_levels',
    target: 15,
    rewardCoins: 75,
  },
  {
    id: 'ach_island_explorer',
    title: 'Realm Voyager',
    description: 'Clear 30 progressive levels',
    kind: 'clear_levels',
    target: 30,
    rewardCoins: 120,
  },
  {
    id: 'ach_archipelago_sage',
    title: 'Archipelago Sage',
    description: 'Clear 100 progressive levels',
    kind: 'clear_levels',
    target: 100,
    rewardCoins: 260,
  },
  {
    id: 'ach_grand_architect',
    title: 'Grand Stone Architect',
    description: 'Clear all 225 progressive levels',
    kind: 'clear_levels',
    target: 225,
    rewardCoins: 600,
  },
  {
    id: 'ach_cartographer',
    title: 'Sea Cartographer',
    description: 'Unlock 4 different islands',
    kind: 'unlock_islands',
    target: 4,
    rewardCoins: 90,
  },
  {
    id: 'ach_horizon_seeker',
    title: 'Horizon Seeker',
    description: 'Unlock 9 different islands',
    kind: 'unlock_islands',
    target: 9,
    rewardCoins: 200,
  },
  {
    id: 'ach_world_walker',
    title: 'Archipelago Sovereign',
    description: 'Unlock all 15 islands',
    kind: 'unlock_islands',
    target: 15,
    rewardCoins: 450,
  },
  {
    id: 'ach_first_titan',
    title: 'First Titan Down',
    description: 'Defeat 1 Island Titan Boss',
    kind: 'defeat_bosses',
    target: 1,
    rewardCoins: 70,
  },
  {
    id: 'ach_titan_breaker',
    title: 'Titan Vanquisher',
    description: 'Defeat 3 Island Titan Bosses',
    kind: 'defeat_bosses',
    target: 3,
    rewardCoins: 150,
  },
  {
    id: 'ach_colossus_slayer',
    title: 'Colossus Slayer',
    description: 'Defeat 8 Island Titan Bosses',
    kind: 'defeat_bosses',
    target: 8,
    rewardCoins: 300,
  },
  {
    id: 'ach_godslayer',
    title: 'Sovereign Crusher',
    description: 'Defeat 15 Island Titan Bosses',
    kind: 'defeat_bosses',
    target: 15,
    rewardCoins: 500,
  },
  {
    id: 'ach_untouchable',
    title: 'Untouchable Monolith',
    description: 'Defeat any Titan Boss without taking damage',
    kind: 'flawless_boss',
    target: 1,
    rewardCoins: 220,
  },
  {
    id: 'ach_stone_master',
    title: 'Precision Carver',
    description: 'Align 100 incoming shapes',
    kind: 'total_matches',
    target: 100,
    rewardCoins: 60,
  },
  {
    id: 'ach_shape_virtuoso',
    title: 'Geometric Virtuoso',
    description: 'Align 500 incoming shapes',
    kind: 'total_matches',
    target: 500,
    rewardCoins: 160,
  },
  {
    id: 'ach_eternal_aligner',
    title: 'Eternal Aligner',
    description: 'Align 1,500 incoming shapes',
    kind: 'total_matches',
    target: 1500,
    rewardCoins: 350,
  },
  {
    id: 'ach_combo_king',
    title: 'Unbroken Flow',
    description: 'Reach a 15x match combo streak',
    kind: 'max_streak',
    target: 15,
    rewardCoins: 80,
  },
  {
    id: 'ach_hyper_streak',
    title: 'Hyper Resonance',
    description: 'Reach a 35x match combo streak',
    kind: 'max_streak',
    target: 35,
    rewardCoins: 190,
  },
  {
    id: 'ach_rhythm_rookie',
    title: 'Neon Dancer',
    description: 'Clear 1 Dubstep Rhythm stage',
    kind: 'play_minigames',
    target: 1,
    rewardCoins: 65,
  },
  {
    id: 'ach_dubstep_virtuoso',
    title: 'Bassline Legend',
    description: 'Clear 4 Dubstep Rhythm stages',
    kind: 'play_minigames',
    target: 4,
    rewardCoins: 160,
  },
  {
    id: 'ach_rave_monolith',
    title: 'Synthwave Monarch',
    description: 'Clear 10 Dubstep Rhythm stages',
    kind: 'play_minigames',
    target: 10,
    rewardCoins: 320,
  },
  {
    id: 'ach_skin_collector',
    title: 'Relic Curator',
    description: 'Unlock 4 different stone skins',
    kind: 'unlock_skins',
    target: 4,
    rewardCoins: 90,
  },
  {
    id: 'ach_master_smith',
    title: 'Master Stonecutter',
    description: 'Unlock all 12 stone skins',
    kind: 'unlock_skins',
    target: 12,
    rewardCoins: 400,
  },
  {
    id: 'ach_arcane_tactician',
    title: 'Arcane Tactician',
    description: 'Activate 15 powerups in battle',
    kind: 'use_powerups',
    target: 15,
    rewardCoins: 110,
  },
  {
    id: 'ach_endless_titan',
    title: 'Endless Sentinel',
    description: 'Score 100 points in Endless Mode',
    kind: 'endless_score',
    target: 100,
    rewardCoins: 175,
  },
  {
    id: 'ach_gem_tycoon',
    title: 'Crystal Vault',
    description: 'Earn 500 total gems',
    kind: 'total_gems',
    target: 500,
    rewardCoins: 100,
  },
  {
    id: 'ach_treasure_emperor',
    title: 'Archipelago Treasury',
    description: 'Earn 2,500 total gems',
    kind: 'total_gems',
    target: 2500,
    rewardCoins: 300,
  },
];
