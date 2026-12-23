import type { AssetId, GameState } from '@/game/types';
import { ASSETS } from '@/game/data';

/** Kotasyon serisi: dolar için kur, diğerleri kendi para biriminde */
export const quoteHist = (s: GameState, id: AssetId) => (id === 'usd' ? s.macro.fxHist : s.assets[id].hist);
export const quoteSign = (id: AssetId) => (ASSETS[id].currency === 'USD' && id !== 'usd' ? '$' : '₺');
export const quoteNow = (s: GameState, id: AssetId) => (id === 'usd' ? s.macro.fx : s.assets[id].price);

/** Son n gündeki değişim oranı */
export function change(hist: number[], days: number): number {
  const from = hist[Math.max(0, hist.length - 1 - days)];
  return from ? hist[hist.length - 1] / from - 1 : 0;
}
