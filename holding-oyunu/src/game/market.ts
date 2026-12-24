import { ASSETS } from './data';
import { priceTry } from './economy';
import { isStock, STOCKS } from './stocks';
import type { AssetId, GameState } from './types';

/* Alım satımın gerçek hayattaki sürtünmeleri: komisyon, sığ piyasada fiyatı itme ve ertesi gün takas. */

export const COMMISSION = 0.004;
export const feeOf = (id: AssetId) => (ASSETS[id].meme ? 0.015 : COMMISSION);

/** Piyasanın bir günde rahat kaldırdığı tutar (₺); altın, döviz ve büyük kripto için sınırsız sayılır */
export function depthTry(s: GameState, id: AssetId): number {
  if (ASSETS[id].meme) return 3e6 * s.macro.usCpi * s.macro.fx;
  if (isStock(id)) return s.assets[id].price * STOCKS[id].shares * 1e9 * 0.25;
  return Infinity;
}
const lost = (v: number, depth: number, k: number) => (depth === Infinity || depth <= 0 ? 0 : (k * v * v) / (v + depth));
/** Aynı gün yapılmış işlemlerin üstüne `value` tutarında işlem, fiyatı iterek kaç ₺ kaybettirir */
export function impactOf(s: GameState, id: AssetId, value: number, fresh = false): number {
  const depth = depthTry(s, id);
  const before = !fresh && s.turnover?.day === s.day ? (s.turnover.by[id] ?? 0) : 0;
  const k = ASSETS[id].meme ? 0.9 : 0.5;
  return lost(before + value, depth, k) - lost(before, depth, k);
}
/** Taslakta günün işlem hacmine ekler */
export function addTurnover(s: GameState, id: AssetId, value: number) {
  const by = s.turnover?.day === s.day ? s.turnover.by : {};
  s.turnover = { day: s.day, by: { ...by, [id]: (by[id] ?? 0) + value } };
}

/** Bugün alınan pay takasta bekler, ertesi gün satılabilir */
export function lockedQty(s: GameState, id: AssetId): number {
  const p = s.positions[id];
  return p && p.lockDay === s.day ? Math.min(p.qty, p.lockQty ?? 0) : 0;
}
export const sellableQty = (s: GameState, id: AssetId) => (s.positions[id]?.qty ?? 0) - lockedQty(s, id);

/** Bugün satılsa ele geçecek değer: büyük pozisyon kendi fiyatını düşürür */
export function positionValue(s: GameState, id: AssetId): number {
  const paper = (s.positions[id]?.qty ?? 0) * priceTry(s, id);
  return paper > 0 ? paper - impactOf(s, id, paper, true) : 0;
}
