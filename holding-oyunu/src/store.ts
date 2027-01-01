import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

import { resetClock } from '@/clock';
import { advanceDay, createGame, migrate, setTutorial, withGoals, type Result } from '@/game/engine';
import { ASSETS } from '@/game/data';
import { signedPct } from '@/game/format';
import type { GameState } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';

const KEY = 'sifirdan-holding/kayit';
const TIME_KEY = `${KEY}/zaman`;
export const SLOTS = 3;
const slotKey = (i: number) => `${KEY}/yuva-${i + 1}`;
const validSlot = (i: number) => Number.isInteger(i) && i >= 0 && i < SLOTS;

export interface SlotMeta {
  /** Kaydın gerçek zamanı (ms) */
  savedAt: number;
  day: number;
  holdingName: string;
  playerName: string;
  worthUsd: number;
  firms: number;
}
interface SlotFile {
  savedAt: number;
  game: unknown;
}

const metaOf = (g: GameState, savedAt: number): SlotMeta => ({
  savedAt, day: g.day, holdingName: g.holdingName, playerName: g.playerName, worthUsd: netWorthUsd(g), firms: g.firms.length,
});

/** Yuvayı okur ve göçten geçirir; boş ya da bozuksa null */
function readSlot(raw: string | null): { game: GameState; meta: SlotMeta } | null {
  if (!raw) return null;
  try {
    const file = JSON.parse(raw) as SlotFile;
    const game = migrate(file.game);
    return game ? { game, meta: metaOf(game, Number(file.savedAt) || 0) } : null;
  } catch {
    return null;
  }
}

export type Speed = 0 | 1 | 2 | 3;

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
  /** Kayıt yuvalarının özeti; boş ya da okunamayan yuva null */
  slots: (SlotMeta | null)[];
  /** Son başarılı otomatik kaydın zamanı (ms) */
  lastSaved: number | null;
  /** Açık oyunu yuvaya yazar */
  saveSlot: (i: number) => Promise<boolean>;
  /** Yuvadaki oyunu açar; otomatik kaydın yerini alır */
  loadSlot: (i: number) => Promise<boolean>;
  deleteSlot: (i: number) => Promise<boolean>;
}

let toastId = 0;
const emptySlots = (): (SlotMeta | null)[] => Array.from({ length: SLOTS }, () => null);

export const useGame = create<Store>((set, get) => ({
  ready: false,
  game: null,
  speed: 0,
  toast: null,
  slots: emptySlots(),
  lastSaved: null,
  hydrate: async () => {
    let game: GameState | null = null;
    let lastSaved: number | null = null;
    let slots = emptySlots();
    try {
      const raw = await AsyncStorage.getItem(KEY);
      game = raw ? migrate(JSON.parse(raw)) : null;
    } catch {
      // Bozuk ya da erişilemeyen kayıt: yeni oyunla başlanır
    }
    try {
      const [time, ...files] = await Promise.all([TIME_KEY, ...slots.map((_, i) => slotKey(i))].map((k) => AsyncStorage.getItem(k)));
      lastSaved = game && Number(time) > 0 ? Number(time) : null;
      slots = files.map((raw) => readSlot(raw)?.meta ?? null);
    } catch {
      // Yuvalar okunamazsa boş görünür; otomatik kayıt etkilenmez
    }
    set({ game, slots, lastSaved, ready: true });
  },
  start: (player, holding) => {
    resetClock();
    set({ game: createGame(player, holding, Date.now() & 0x7fffffff), speed: 0, toast: null });
    get().save();
  },
  reset: () => {
    set({ game: null, speed: 0, toast: null, lastSaved: null });
    AsyncStorage.multiRemove([KEY, TIME_KEY]).catch(() => {});
  },
  setSpeed: (speed) => set({ speed }),
  tick: () => {
    const prev = get().game;
    if (!prev) return;
    const game = advanceDay(prev);
    if (game === prev) return;
    set({ game });
    resetClock();
    // Elindeki yatırımı sert oynatan haber gözden kaçmasın
    if (game.tutorial === null) {
      const hot = game.news.filter((n) => n.id > prev.newsSeq).flatMap((n) => (n.moves ?? []).filter((m) => prev.positions[m.id] && Math.abs(m.r) >= 0.05).map((m) => ({ n, m }))).sort((a, b) => Math.abs(b.m.r) - Math.abs(a.m.r))[0];
      const sold = game.news.find((n) => n.id > prev.newsSeq && /^(Otomatik satış|Teminat tükendi|Limit alış)|manipülasyon cezası$/.test(n.title));
      if (sold) set({ toast: { text: `${sold.title}. ${sold.body}`, bad: sold.tone === 'kotu', id: ++toastId } });
      else if (hot) set({ toast: { text: `${signedPct(hot.m.r)} ${ASSETS[hot.m.id].name}: ${hot.n.title}`, bad: hot.m.r < 0, id: ++toastId } });
    }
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
    if (!game) return;
    const now = Date.now();
    AsyncStorage.multiSet([[KEY, JSON.stringify(game)], [TIME_KEY, String(now)]])
      .then(() => get().game && set({ lastSaved: now }))
      .catch(() => {});
  },
  saveSlot: async (i) => {
    const { game } = get();
    if (!game || !validSlot(i)) return false;
    const savedAt = Date.now();
    try {
      await AsyncStorage.setItem(slotKey(i), JSON.stringify({ savedAt, game } satisfies SlotFile));
    } catch {
      return false;
    }
    set((st) => ({ slots: st.slots.map((m, n) => (n === i ? metaOf(game, savedAt) : m)) }));
    return true;
  },
  loadSlot: async (i) => {
    if (!validSlot(i)) return false;
    let found: ReturnType<typeof readSlot> = null;
    try {
      found = readSlot(await AsyncStorage.getItem(slotKey(i)));
    } catch {
      return false;
    }
    if (!found) return false;
    // Aynı yarını iki kez yaşamak yok: yuvaya dönüp geleceği bilerek yatırım yapılamaz
    set({ game: { ...found.game, rng: (found.game.rng ^ Date.now()) | 0 }, speed: 0, toast: null });
    get().save();
    return true;
  },
  deleteSlot: async (i) => {
    if (!validSlot(i)) return false;
    try {
      await AsyncStorage.removeItem(slotKey(i));
    } catch {
      return false;
    }
    set((st) => ({ slots: st.slots.map((m, n) => (n === i ? null : m)) }));
    return true;
  },
}));

/** Oyun ekranları yalnızca oyun varken açılır (kök düzen bunu sağlar). */
export function useGameState(): GameState {
  const game = useGame((s) => s.game);
  if (!game) throw new Error('Oyun başlamadan ekran açıldı');
  return game;
}
