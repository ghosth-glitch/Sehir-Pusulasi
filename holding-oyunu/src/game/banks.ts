import { clamp } from './rng';
import type { BankId, GameState } from './types';

/* Dört hayalî banka. Kimi ucuz kredi verir, kimi mevduata çok öder; hepsine aynı anda müşteri olunabilir. */
export interface Bank {
  id: BankId;
  name: string;
  icon: string;
  note: string;
  /** Kredi ve mevduat faizine eklenen puan */
  loan: number;
  dep: number;
  /** Toplam kredi hakkının en çok bu kadarını verir */
  share: number;
  minScore: number;
  minUsd: number;
}
export const BANKS: Record<BankId, Bank> = {
  kule: { id: 'kule', name: 'Kule Bank', icon: 'bank', note: 'Herkese açık, ne ucuz ne pahalı.', loan: 0, dep: 0, share: 0.5, minScore: 0, minUsd: 0 },
  cinar: { id: 'cinar', name: 'Çınar Bankası', icon: 'tree', note: 'Kredisi ucuz ama kredi notuna bakar. Mevduata az öder.', loan: -0.025, dep: -0.02, share: 0.35, minScore: 1000, minUsd: 0 },
  turkuaz: { id: 'turkuaz', name: 'Turkuaz Dijital', icon: 'cellphone', note: 'Şubesi yok, mevduata en yüksek faizi verir. Kredisi pahalı.', loan: 0.03, dep: 0.02, share: 0.2, minScore: 0, minUsd: 0 },
  atlas: { id: 'atlas', name: 'Atlas Kurumsal', icon: 'domain', note: 'Büyük şirketlerin bankası. $20 milyon servetin altına kapı açmaz.', loan: -0.035, dep: 0.005, share: 0.6, minScore: 1100, minUsd: 2e7 },
};
export const BANK_IDS = Object.keys(BANKS) as BankId[];
export const START_SCORE = 1100;

/** Her ay bir banka kampanya yapar */
export const promoBank = (s: { day: number }): BankId => BANK_IDS[Math.abs(Math.imul(Math.floor(s.day / 30) + 7, 2654435761) >> 5) % BANK_IDS.length];
export const depAdd = (s: GameState, id: BankId) => BANKS[id].dep + (promoBank(s) === id ? 0.01 : 0);
/** Kredi notu iyi olan ucuza borçlanır */
export const loanAdd = (s: GameState, id: BankId) => BANKS[id].loan - (promoBank(s) === id ? 0.015 : 0) + clamp(((START_SCORE - s.score) / 1900) * 0.08, -0.03, 0.045);
export const scoreText = (x: number) => (x >= 1500 ? 'Çok iyi' : x >= 1200 ? 'İyi' : x >= 900 ? 'Orta' : x >= 600 ? 'Riskli' : 'Çok riskli');
