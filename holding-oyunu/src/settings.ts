import AsyncStorage from '@react-native-async-storage/async-storage';
import { useReducedMotion } from 'react-native-reanimated';
import { create } from 'zustand';

const KEY = 'sifirdan-holding/ayarlar';

export interface Settings {
  music: boolean;
  sfx: boolean;
  haptics: boolean;
  /** null: cihazın ayarına uyar */
  reduceMotion: boolean | null;
}
interface SettingsStore extends Settings {
  change: (patch: Partial<Settings>) => void;
  hydrate: () => Promise<void>;
}

const flag = (x: unknown, fallback: boolean) => (typeof x === 'boolean' ? x : fallback);

export const useSettings = create<SettingsStore>((set, get) => ({
  music: true,
  sfx: true,
  haptics: true,
  reduceMotion: null,
  change: (patch) => {
    set(patch);
    const { music, sfx, haptics, reduceMotion } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ music, sfx, haptics, reduceMotion })).catch(() => {});
  },
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Partial<Settings>;
      set({
        music: flag(d.music, true),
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
