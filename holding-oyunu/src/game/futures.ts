import { insiderAssets } from './nations';
import { ASSETS, DAYS_PER_YEAR } from './data';
import { addNews } from './economy';
import { pct, tl } from './format';
import type { AssetId, Future, GameState } from './types';

/* Kaldıraçlı vadeli işlem: teminatın katı kadar pozisyon. Yükselişe de düşüşe de oynanır.
   Zarar teminatı bitirirse pozisyon kendiliğinden kapanır; kasadan ayrıca para çıkmaz. */

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

export const FUTURE_IDS: AssetId[] = ['altin', 'gumus', 'petrol', 'dogalgaz', 'bakir', 'bugday', 'eur', 'gbp', 'endeks', 'dunya', 'btc', 'eth', 'sol'];
export const LEVERS = [2, 3, 5] as const;
export const MAX_FUTURES = 6;
/** Toplam teminat servetin bu kadarını geçemez */
export const MARGIN_CAP = 0.2;
const OPEN_FEE = 0.0015;
/** Teminatın bu kadarı eriyince aracı kurum pozisyonu kapatır */
export const LIQUIDATE = 0.85;

/** Pozisyonu taşımanın yıllık bedeli, büyüklüğün oranı */
export const carry = (s: GameState, f: Pick<Future, 'asset' | 'dir'>) => {
  const money = ASSETS[f.asset].currency === 'USD' ? 0.045 : s.macro.rate;
  return f.dir > 0 ? money + 0.04 : Math.max(0.03, 0.08 - money);
};
export const futureMove = (s: GameState, f: Future) => f.dir * (s.assets[f.asset].price / f.open - 1);
/** Bugün kapatılsa ele geçecek tutar */
export const futureValue = (s: GameState, f: Future) => Math.max(0, f.margin * (1 + f.lev * futureMove(s, f)) - f.paid);
export const futuresValue = (s: GameState) => s.futures.reduce((n, f) => n + futureValue(s, f), 0);
export const marginUsed = (s: GameState) => s.futures.reduce((n, f) => n + f.margin, 0);
/** Tasfiye fiyatı (kotasyon) */
export const liquidAt = (f: Future) => f.open * (1 - (f.dir * Math.max(0, LIQUIDATE - f.paid / f.margin)) / f.lev);

export function openFuture(prev: GameState, asset: AssetId, dir: 1 | -1, lev: number, margin: number, worth: number, sl?: number, tp?: number): Result {
  if (!FUTURE_IDS.includes(asset) || !LEVERS.some((x) => x === lev)) return fail('Bu varlıkta vadeli işlem yok.');
  if (insiderAssets(prev).includes(asset)) return fail('Bu piyasayı oynatan kararın içindesin. İş bitene kadar kaldıraç yasak.');
  if (!(margin >= 1000)) return fail('Teminat en az ₺1.000 olmalı.');
  if (margin > prev.cash) return fail('Kasada yeterli nakit yok.');
  if (prev.futures.length >= MAX_FUTURES) return fail(`En çok ${MAX_FUTURES} açık pozisyon olabilir.`);
  if (marginUsed(prev) + margin > worth * MARGIN_CAP) return fail(`Aracı kurum sınırı: toplam teminat servetinin ${pct(MARGIN_CAP, 0)}’ini geçemez.`);
  const id = Math.max(0, ...prev.futures.map((f) => f.id)) + 1;
  const f: Future = { id, asset, dir, lev, margin, open: prev.assets[asset].price, day: prev.day, paid: margin * lev * OPEN_FEE, ...(sl ? { stop: sl } : {}), ...(tp ? { take: tp } : {}) };
  return { ok: true, state: { ...prev, cash: prev.cash - margin, futures: [...prev.futures, f] }, message: `${ASSETS[asset].name} ${dir > 0 ? 'yükselişine' : 'düşüşüne'} ${lev} kat kaldıraçla ${tl(margin * lev)} pozisyon açıldı.` };
}

function settle(s: GameState, f: Future): number {
  const got = futureValue(s, f) * (1 - OPEN_FEE);
  s.cash += got;
  s.futures = s.futures.filter((x) => x.id !== f.id);
  s.stats = { ...s.stats, trades: s.stats.trades + 1, tradeProfit: s.stats.tradeProfit + got - f.margin };
  return got;
}
export function closeFuture(prev: GameState, id: number): Result {
  const f = prev.futures.find((x) => x.id === id);
  if (!f) return fail('Pozisyon bulunamadı.');
  const s = { ...prev };
  const got = settle(s, f);
  return { ok: true, state: s, message: `Pozisyon kapandı: ${tl(got)} (${got >= f.margin ? 'kâr' : 'zarar'} ${tl(Math.abs(got - f.margin))}).` };
}

export function stepFutures(s: GameState) {
  if (!s.futures.length) return;
  s.futures = s.futures.map((f) => ({ ...f, paid: f.paid + (f.margin * f.lev * carry(s, f)) / DAYS_PER_YEAR }));
  for (const f of s.futures) {
    const gain = f.lev * futureMove(s, f) - f.paid / f.margin;
    const { name } = ASSETS[f.asset];
    if (gain <= -LIQUIDATE) {
      const got = settle(s, f);
      addNews(s, { title: `Teminat tükendi: ${name}`, body: `Fiyat ters gidince aracı kurum pozisyonu kapattı. ${tl(f.margin)} teminattan ${tl(got)} kaldı.`, tone: 'kotu', kind: 'sirket' });
    } else if ((f.stop && gain <= -f.stop) || (f.take && gain >= f.take)) {
      const got = settle(s, f);
      addNews(s, { title: `Otomatik satış: ${name} pozisyonu`, body: `${gain > 0 ? 'Kâr al' : 'Zarar kes'} sınırında kapandı: ${tl(got)} döndü.`, tone: gain > 0 ? 'iyi' : 'kotu', kind: 'sirket' });
    }
  }
}
