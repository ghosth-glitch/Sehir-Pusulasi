import AsyncStorage from '@react-native-async-storage/async-storage';
import { useReducedMotion } from 'react-native-reanimated';
import { create } from 'zustand';

const KEY = 'sifirdan-holding/ayarlar';

/** Oyun temposu: bir günün gerçek süresini çarpar */
export const PACES = { sakin: 1.25, dengeli: 1, hizli: 10 / 12 } as const;
export type Pace = keyof typeof PACES;

export interface Settings {
  pace: Pace;
  music: boolean;
  /** Müzik ve efekt sesi, 0–10 */
  musicLevel: number;
  sfxLevel: number;
  sfx: boolean;
  haptics: boolean;
  /** null: cihazın ayarına uyar */
  reduceMotion: boolean | null;
}
interface SettingsStore extends Settings {
  change: (patch: Partial<Settings>) => void;
  hydrate: () => Promise<void>;
}

export const LEVEL_MAX = 10;
export const DEFAULT_LEVEL = 5;
const level = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(LEVEL_MAX, Math.max(0, Math.round(x))) : DEFAULT_LEVEL);
const flag = (x: unknown, fallback: boolean) => (typeof x === 'boolean' ? x : fallback);

export const useSettings = create<SettingsStore>((set, get) => ({
  pace: 'dengeli',
  music: true,
  musicLevel: DEFAULT_LEVEL,
  sfxLevel: DEFAULT_LEVEL,
  sfx: true,
  haptics: true,
  reduceMotion: null,
  change: (patch) => {
    set(patch);
    const { pace, music, musicLevel, sfx, sfxLevel, haptics, reduceMotion } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ pace, music, musicLevel, sfx, sfxLevel, haptics, reduceMotion })).catch(() => {});
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Partial<Settings>;
      set({
        pace: d.pace && d.pace in PACES ? d.pace : 'dengeli',
        music: flag(d.music, true),
        musicLevel: level(d.musicLevel),
        sfxLevel: level(d.sfxLevel),
        sfx: flag(d.sfx, true),
        haptics: flag(d.haptics, true),
        reduceMotion: typeof d.reduceMotion === 'boolean' ? d.reduceMotion : null,
      });
    } catch {
      // Ayar okunamazsa varsayılanlar kalır
    }
  },
}));

/** Hareket azaltılsın mı? Oyuncunun seçimi, yoksa cihazın ayarı. */
export function useReduced(): boolean {
  const system = useReducedMotion();
  return useSettings((s) => s.reduceMotion) ?? system;
}
