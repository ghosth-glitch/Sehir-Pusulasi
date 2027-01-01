import { ASSETS } from './data';
import { priceTry } from './economy';
import { isStock, STOCKS } from './stocks';
import type { AssetId, GameState } from './types';

/* Alım satımın gerçek hayattaki sürtünmeleri: komisyon, büyük emrin fiyatı itmesi ve ertesi gün takas.
   Fiyat, piyasadan çekilen adetle üstel artar; aynı adedi geri satmak fiyatı aynı yere döndürür. Bu yüzden
   aynı gün al-sat yapan yalnız komisyon öder: büyük para fiyatı oynatır ama tek başına para basmaz. */

export const COMMISSION = 0.004;
export const feeOf = (id: AssetId) => (ASSETS[id].meme ? 0.015 : COMMISSION);
/** Bir şirketin toplanabilecek en yüksek payı: gerisi ana ortakların elinde */
export const FREE_FLOAT = 0.45;

/** Büyük kriptoyu yaklaşık üç katına çıkarmak için gereken alım ($) */
const BIG: Partial<Record<AssetId, number>> = { btc: 40e9, eth: 15e9, sol: 3e9 };
const MEME_DEPTH = 3e6;
/** Küçük coin başlangıç fiyatının bu kadarına inince alıcı satıcı da seyrelir */
const THIN = 0.6;

/** Fiyatı e katına çıkaran adet (Q) ve altında piyasanın seyreldiği fiyat; null = derinliği sınırsız */
function depthOf(id: AssetId): { Q: number; low: number } | null {
  const a = ASSETS[id];
  if (a.meme) return { Q: MEME_DEPTH / a.base, low: a.base * THIN };
  if (isStock(id)) return { Q: STOCKS[id].shares * 1e9 * 0.2, low: 0 };
  const usd = BIG[id];
  return usd ? { Q: usd / a.base, low: 0 } : null;
}
/** Fiyatı 0'dan p'ye taşımanın bedeli ve bu sırada çekilen adet */
const costAt = (Q: number, low: number, p: number) => (p >= low ? Q * p : Q * ((p * p) / (2 * low) + low / 2));
const unitsAt = (Q: number, low: number, p: number) => (p >= low ? Q * Math.log(p / (low || 1)) : Q * (p / low - 1));

function buyCurve(id: AssetId, p: number, money: number): { qty: number; to: number } {
  const d = depthOf(id);
  if (!d) return { qty: money / p, to: p };
  const { Q, low } = d;
  if (p >= low) return { qty: Q * Math.log1p(money / (Q * p)), to: p + money / Q };
  const c = costAt(Q, low, p) + money;
  const to = c >= Q * low ? c / Q : Math.sqrt((c / Q - low / 2) * 2 * low);
  return { qty: unitsAt(Q, low, to) - unitsAt(Q, low, p), to };
}
/** Tek seferde satışta fiyat en çok dörtte bire iner; kalanı o fiyattan da ucuza gider */
const SELL_FLOOR = 0.25;
function sellCurve(id: AssetId, p: number, qty: number): { got: number; to: number } {
  const d = depthOf(id);
  if (!d) return { got: qty * p, to: p };
  const { Q, low } = d;
  const min = p * SELL_FLOOR;
  if (p > low) {
    const to = p * Math.exp(-qty / Q);
    if (to >= Math.max(low, min)) return { got: -Q * p * Math.expm1(-qty / Q), to };
  }
  const x = unitsAt(Q, low, p) - qty;
  const to = Math.max(min, x >= 0 ? (low || 1) * Math.exp(x / Q) : low ? low * (x / Q + 1) : Math.exp(x / Q));
  const sold = unitsAt(Q, low, p) - unitsAt(Q, low, to);
  return { got: costAt(Q, low, p) - costAt(Q, low, to) + Math.max(0, qty - sold) * to * 0.8, to };
}

const rateOf = (s: GameState, id: AssetId) => (ASSETS[id].currency === 'USD' ? s.macro.fx : 1);
const quote = (s: GameState, id: AssetId) => (id === 'usd' ? 1 : s.assets[id].price);
export interface Deal {
  qty: number;
  /** Ele geçen ya da ödenen (₺) */
  money: number;
  fee: number;
  /** Fiyatı iterek kaybedilen (₺) */
  slip: number;
  /** Fiyatın log hareketi */
  move: number;
}
/** `amount` ₺ ile bugün kaç adet alınır, fiyat ne kadar oynar */
export function quoteBuy(s: GameState, id: AssetId, amount: number): Deal {
  const fee = amount * feeOf(id);
  const p = quote(s, id);
  const { div } = ASSETS[id];
  const { qty, to } = buyCurve(id, p / div, (amount - fee) / rateOf(s, id));
  return { qty, money: amount, fee, slip: Math.max(0, amount - fee - qty * priceTry(s, id)), move: Math.log((to * div) / p) };
}
export function quoteSell(s: GameState, id: AssetId, qty: number): Deal {
  const p = quote(s, id);
  const { div } = ASSETS[id];
  const { got, to } = sellCurve(id, p / div, qty);
  const gross = got * rateOf(s, id);
  const fee = gross * feeOf(id);
  return { qty, money: gross - fee, fee, slip: Math.max(0, qty * priceTry(s, id) - gross), move: Math.log((to * div) / p) };
}
/** Hisseden daha alınabilecek adet */
export const roomQty = (s: GameState, id: AssetId) => (isStock(id) ? Math.max(0, STOCKS[id].shares * 1e9 * FREE_FLOAT - (s.positions[id]?.qty ?? 0)) : Infinity);
/** Şirketin yüzde kaçı oyuncuda */
export const holdingShare = (s: GameState, id: AssetId) => (isStock(id) ? (s.positions[id]?.qty ?? 0) / (STOCKS[id].shares * 1e9) : 0);

/** Bugün alınan pay takasta bekler, ertesi gün satılabilir */
export function lockedQty(s: GameState, id: AssetId): number {
  const p = s.positions[id];
  return p && p.lockDay === s.day ? Math.min(p.qty, p.lockQty ?? 0) : 0;
}
export const sellableQty = (s: GameState, id: AssetId) => (s.positions[id]?.qty ?? 0) - lockedQty(s, id);

/** Bugün satılsa ele geçecek net değer: komisyon düşülmüştür, büyük pozisyon kendi fiyatını düşürür */
export function positionValue(s: GameState, id: AssetId): number {
  const { qty } = s.positions[id] ?? { qty: 0 };
  return qty > 0 ? quoteSell(s, id, qty).money : 0;
}
