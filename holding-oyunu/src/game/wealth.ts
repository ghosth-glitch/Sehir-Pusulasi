import { ASSETS, ASSET_IDS } from './data';
import { depAdd, loanAdd } from './banks';
import { financeValue } from './finance';
import { sitesValue } from './sites';
import { luxuryValue } from './people';
import { groupValue } from './group';
import { firmValue } from './firm';
import { positionValue } from './market';
import { coinValue } from './coin';
import { deskValue } from './desk';
import { fundValue } from './fund';
import { nationsValue } from './nations';
import { futuresValue } from './futures';
import { clamp } from './rng';
import type { GameState } from './types';

export { positionValue };
export const investmentsValue = (s: GameState) => ASSET_IDS.reduce((n, id) => n + positionValue(s, id), 0);
export const firmsValue = (s: GameState) => s.firms.reduce((n, f) => n + firmValue(s, f) * f.ownership, 0);
export const termsValue = (s: GameState) => s.terms.reduce((n, t) => n + t.amount, 0);
/** Portföy, vadeli pozisyonlar, masanın ve fon grubunun parası ve kendi coinin */
export const tradesValue = (s: GameState) => investmentsValue(s) + futuresValue(s) + deskValue(s) + fundValue(s) + coinValue(s);
/** Değişken ve taksitli kredilerin toplam ana parası */
export const debtOf = (s: GameState) => s.loan + s.credits.reduce((n, c) => n + c.left, 0);
export const netWorth = (s: GameState) => s.cash + s.deposit + tradesValue(s) + firmsValue(s) + luxuryValue(s) + groupValue(s) + termsValue(s) + sitesValue(s) + financeValue(s) + nationsValue(s) - debtOf(s);
export const netWorthUsd = (s: GameState) => netWorth(s) / s.macro.fx;

/** Banka küçük kriptoyu teminat saymaz */
const collateral = (s: GameState) => ASSET_IDS.reduce((n, id) => n + (ASSETS[id].meme ? 0 : positionValue(s, id)), 0);
/** Patronun ev ve geçim gideri (aylık ₺) */
export const livingCost = (s: GameState) => 10_000 * s.macro.cpi;

/** Banka, şirketlerin ve yatırımların bir kısmı kadar kredi açar; krizde muslukları kısar */
export function creditLimit(s: GameState): number {
  const base = firmsValue(s) * 0.45 + collateral(s) * 0.5 + (s.deposit + termsValue(s)) * 0.8 + (groupValue(s) + sitesValue(s)) * 0.4;
  return base * clamp(s.macro.mood, 0.7, 1.05);
}
/** Banka farkı eklenmemiş kredi faizi: borç yükü arttıkça pahalanır */
export function baseLoanRate(s: GameState): number {
  const limit = creditLimit(s);
  return s.macro.rate + 0.055 + 0.07 * clamp(limit > 0 ? debtOf(s) / limit : 1, 0, 1.5);
}
/** Ana bankadaki esnek kredinin yıllık faizi */
export function loanRate(s: GameState): number {
  return Math.max(s.macro.rate + 0.035, baseLoanRate(s) + loanAdd(s, s.bank));
}
/** Stopaj düşülmüş net getiri: enflasyonu tam karşılamaz */
export const depositRate = (s: GameState) => Math.max(0, s.macro.rate - 0.025 + depAdd(s, s.bank)) * 0.85;
