import { ASSET_IDS } from './data';
import { luxuryValue } from './people';
import { priceTry } from './economy';
import { firmValue } from './firm';
import { clamp } from './rng';
import type { AssetId, GameState } from './types';

export const positionValue = (s: GameState, id: AssetId) => (s.positions[id]?.qty ?? 0) * priceTry(s, id);
export const investmentsValue = (s: GameState) => ASSET_IDS.reduce((n, id) => n + positionValue(s, id), 0);
export const firmsValue = (s: GameState) => s.firms.reduce((n, f) => n + firmValue(s, f) * f.ownership, 0);
export const netWorth = (s: GameState) => s.cash + s.deposit + investmentsValue(s) + firmsValue(s) + luxuryValue(s) - s.loan;
export const netWorthUsd = (s: GameState) => netWorth(s) / s.macro.fx;

/** Banka, şirketlerin ve yatırımların bir kısmı kadar kredi açar; krizde muslukları kısar */
export function creditLimit(s: GameState): number {
  const base = firmsValue(s) * 0.45 + investmentsValue(s) * 0.5 + s.deposit * 0.8;
  return base * clamp(s.macro.mood, 0.7, 1.05);
}
export function loanRate(s: GameState): number {
  const limit = creditLimit(s);
  return s.macro.rate + 0.03 + 0.07 * clamp(limit > 0 ? s.loan / limit : 1, 0, 1.5);
}
export const depositRate = (s: GameState) => Math.max(0, s.macro.rate - 0.025);
