import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { advanceDay, createGame, migrate, setTutorial, withGoals, type Result } from '@/game/engine';
import type { GameState } from '@/game/types';

const KEY = 'sifirdan-holding/kayit';
export type Speed = 0 | 1 | 2 | 3;
/** Bir oyun gününün gerçek süresi (ms) */
export const SPEED_MS: Record<Speed, number> = { 0: 0, 1: 1000, 2: 330, 3: 100 };

interface Store {
  ready: boolean;
  game: GameState | null;
  speed: Speed;
  toast: { text: string; bad: boolean; id: number } | null;
  hydrate: () => Promise<void>;
  start: (player: string, holding: string) => void;
  reset: () => void;
  setSpeed: (speed: Speed) => void;
  tick: () => void;
  /** Bir hamleyi uygular; başarılıysa true döner */
  act: (move: (s: GameState) => Result) => boolean;
  clearToast: () => void;
  /** Öğreticiyi baştan başlatır */
  startTutorial: () => void;
  /** Sonraki adıma geçer; null ile kapatır */
  stepTutorial: (step: number | null) => void;
  save: () => void;
}

let toastId = 0;

export const useGame = create<Store>((set, get) => ({
  ready: false,
  game: null,
  speed: 0,
  toast: null,
  hydrate: async () => {
    let game: GameState | null = null;
    try {
      const raw = await AsyncStorage.getItem(KEY);
      game = raw ? migrate(JSON.parse(raw)) : null;
    } catch {
      // Bozuk ya da erişilemeyen kayıt: yeni oyunla başlanır
    }
    set({ game, ready: true });
  },
  start: (player, holding) => {
    set({ game: createGame(player, holding, Date.now() & 0x7fffffff), speed: 0, toast: null });
    get().save();
  },
  reset: () => {
    set({ game: null, speed: 0, toast: null });
    AsyncStorage.removeItem(KEY).catch(() => {});
  },
  setSpeed: (speed) => set({ speed }),
  tick: () => {
    const prev = get().game;
    if (!prev) return;
    const game = advanceDay(prev);
    if (game === prev) return;
    set({ game });
    if (game.day % 15 === 0 || game.bankrupt || game.pending || game.yearReport) get().save();
  },
  act: (move) => {
    const { game } = get();
    if (!game) return false;
    const r = move(game);
    if (r.ok) set({ game: withGoals(r.state) });
    // Öğretici sırasında olumlu bildirimler rehberin balonunu örtmesin
    if (r.message && !(r.ok && r.state.tutorial !== null)) set({ toast: { text: r.message, bad: !r.ok, id: ++toastId } });
    if (r.ok) get().save();
    return r.ok;
  },
  startTutorial: () => get().stepTutorial(0),
  stepTutorial: (step) => {
    const { game } = get();
    if (!game) return;
    set({ game: setTutorial(game, step) });
    get().save();
  },
  clearToast: () => set({ toast: null }),
  save: () => {
    const { game } = get();
    if (game) AsyncStorage.setItem(KEY, JSON.stringify(game)).catch(() => {});
  },
}));

/** Oyun ekranları yalnızca oyun varken açılır (kök düzen bunu sağlar). */
export function useGameState(): GameState {
  const game = useGame((s) => s.game);
  if (!game) throw new Error('Oyun başlamadan ekran açıldı');
  return game;
}
