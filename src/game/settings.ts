export type LanguageCode =
  | 'en'
  | 'es'
  | 'ms'
  | 'id'
  | 'tl'
  | 'zh'
  | 'pt'
  | 'ru'
  | 'de'
  | 'fr'
  | 'it'
  | 'th'
  | 'ar'
  | 'tr'
  | 'vi';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  flag: string;
  countryCode: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', label: 'English', flag: '🇺🇸', countryCode: 'US' },
  { code: 'es', label: 'Spanish', flag: '🇪🇸', countryCode: 'ES' },
  { code: 'ms', label: 'Melayu', flag: '🇲🇾', countryCode: 'MY' },
  { code: 'id', label: 'Bahasa Indonesia', flag: '🇮🇩', countryCode: 'ID' },
  { code: 'tl', label: 'Tagalog', flag: '🇵🇭', countryCode: 'PH' },
  { code: 'zh', label: 'Simplified Chinese', flag: '🇨🇳', countryCode: 'CN' },
  { code: 'pt', label: 'Portuguese', flag: '🇵🇹', countryCode: 'PT' },
  { code: 'ru', label: 'Russian', flag: '🇷🇺', countryCode: 'RU' },
  { code: 'de', label: 'German', flag: '🇩🇪', countryCode: 'DE' },
  { code: 'fr', label: 'French', flag: '🇫🇷', countryCode: 'FR' },
  { code: 'it', label: 'Italian', flag: '🇮🇹', countryCode: 'IT' },
  { code: 'th', label: 'Thailand', flag: '🇹🇭', countryCode: 'TH' },
  { code: 'ar', label: 'Arabic', flag: '🇸🇦', countryCode: 'SA' },
  { code: 'tr', label: 'Turkish', flag: '🇹🇷', countryCode: 'TR' },
  { code: 'vi', label: 'Vietnamese', flag: '🇻🇳', countryCode: 'VN' },
];

export interface GameSettings {
  masterVolume: number; // 0..100
  musicVolume: number; // 0..100
  sfxVolume: number; // 0..100
  screenShake: boolean;
  damageEffects: boolean;
  vibration: boolean;
  language: LanguageCode;
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 80,
  musicVolume: 70,
  sfxVolume: 100,
  screenShake: true,
  damageEffects: true,
  vibration: true,
  language: 'en',
};

const SETTINGS_STORAGE_KEY = 'stonegate_settings_v1';

const VALID_LANGS = new Set<string>(LANGUAGE_OPTIONS.map((l) => l.code));

function clampPct(v: unknown, fallback: number): number {
  if (typeof v !== 'number' || Number.isNaN(v)) return fallback;
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    return {
      masterVolume: clampPct(parsed.masterVolume, DEFAULT_SETTINGS.masterVolume),
      musicVolume: clampPct(parsed.musicVolume, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampPct(parsed.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
      screenShake:
        typeof parsed.screenShake === 'boolean'
          ? parsed.screenShake
          : DEFAULT_SETTINGS.screenShake,
      damageEffects:
        typeof parsed.damageEffects === 'boolean'
          ? parsed.damageEffects
          : DEFAULT_SETTINGS.damageEffects,
      vibration:
        typeof parsed.vibration === 'boolean'
          ? parsed.vibration
          : DEFAULT_SETTINGS.vibration,
      language:
        typeof parsed.language === 'string' && VALID_LANGS.has(parsed.language)
          ? (parsed.language as LanguageCode)
          : DEFAULT_SETTINGS.language,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
