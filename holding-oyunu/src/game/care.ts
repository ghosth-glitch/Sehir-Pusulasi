import { baseRevenue } from './firm';
import { addNews } from './economy';
import { chance, clamp, rand } from './rng';
import type { Firm, GameState } from './types';

/* Kendi hâline bırakılan işletme geriler: etiket enflasyona yenilir, makine yıpranır, ürün eskir. */

const WEAR = 0.3;
const AGING = 0.28;
/** Fiyatlar durgunken bile ilgilenilmeyen etiket ve bordro piyasanın yılda bu kadar gerisine düşer */
const DRIFT = 0.25;
/** Etiket ve bordro elle değiştirilmedikçe enflasyon kadar geride kalır */
const LABEL_FLOOR = 0.5;
const WAGE_FLOOR = 0.75;

export const maintainCost = (f: Firm, cpi: number) => (baseRevenue(f.sector, f.stage, cpi) * 3 * (100 - f.cond)) / 100;
export const renewCost = (f: Firm, cpi: number) => (baseRevenue(f.sector, f.stage, cpi) * 4 * (100 - f.fresh)) / 100;
/** Bakımsızlık kapasiteyi, eskimiş ürün talebi düşürür; 70 puanın üstünde etkisi yoktur */
export const condFactor = (f: Firm) => 0.72 + 0.28 * Math.min(1, f.cond / 70);
export const freshFactor = (f: Firm) => 0.62 + 0.38 * Math.min(1, f.fresh / 70);
export const isStale = (f: Firm) => f.price < f.priceGoal * 0.97 || f.wage < f.wageGoal * 0.97;

export function stepCare(s: GameState, f: Firm): number {
  const slip = Math.exp(-Math.max(s.macro.inflation, DRIFT) / 360);
  if (f.price > LABEL_FLOOR) f.price = Math.max(LABEL_FLOOR, f.price * slip);
  if (f.wage > WAGE_FLOOR) f.wage = Math.max(WAGE_FLOOR, f.wage * slip);
  f.cond = clamp(f.cond - WEAR, 0, 100);
  f.fresh = clamp(f.fresh - AGING, 0, 100);
  if (f.cond >= 40 || f.closedDays > 0 || !chance(s, ((40 - f.cond) / 40) * 0.03)) return 0;
  const cost = baseRevenue(f.sector, f.stage, s.macro.cpi) * (2 + rand(s) * 3);
  f.closedDays = 2 + Math.floor(rand(s) * 4);
  f.cond = 55;
  addNews(s, { title: `${f.name} arızayla durdu`, body: `Uzun süredir bakım yapılmıyordu. ${f.closedDays} gün kapalı; acil onarım, düzenli bakımdan pahalıya geldi.`, tone: 'kotu', kind: 'sirket' });
  return cost;
}
