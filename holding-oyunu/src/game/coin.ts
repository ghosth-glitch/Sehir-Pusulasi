import { addNews } from './economy';
import { usd } from './format';
import { chance, clamp, normal, pick, rand } from './rng';
import type { GameState, OwnCoin } from './types';

/* Oyuncunun kendi kripto parası. Fiyatı bir havuz belirler: havuzdaki dolar / havuzdaki coin.
   Reklam ilgi, dürüstlük güven getirir. Kurucu payını satmak para kazandırır ama güveni yer.
   Kapatırken önce coin sahipleri havuzdan parasını alır, kalan kurucuya döner. */

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

export const SUPPLY = 1e9;
export const COIN_MIN_USD = 1e6;
const LEGAL = 25_000;
export const COIN_REST = 180;
export const SELL_GAP = 5;
const HISTORY = 180;

const cpi = (s: GameState) => s.macro.usCpi;
export const coinPrice = (c: OwnCoin) => c.usd / c.tokens;
export const crowdOf = (c: OwnCoin) => Math.max(0, SUPPLY - c.treasury - c.tokens);
export const launchCost = (s: GameState) => LEGAL * cpi(s);
export const adCost = (s: GameState, c: OwnCoin) => 5_000 * cpi(s) * (1 + c.listings * 0.5);
export const listCost = (s: GameState, c: OwnCoin) => 60_000 * cpi(s) * (1 + c.listings) ** 1.4;
/** Bu tanınırlıkta coine girebilecek en çok para ($) */
export const reachUsd = (s: GameState, c: OwnCoin) => 3e6 * cpi(s) * (1 + c.listings);
/** Bugün kapatılsa kurucuya kalan ($): herkes coinini havuza satıp çıkmış sayılır */
export const closeUsd = (c: OwnCoin) => (c.usd * c.tokens) / (c.tokens + crowdOf(c));
export const coinValue = (s: GameState) => (s.coin ? closeUsd(s.coin) * s.macro.fx : 0);
/** Hazinenin `share` kadarı satılsa gelecek dolar */
export const treasuryUsd = (c: OwnCoin, share: number) => { const t = c.treasury * share; return (c.usd * t) / (c.tokens + t); };

export function launchCoin(prev: GameState, name: string, poolUsd: number, founder: number, worthUsd: number): Result {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 14);
  if (prev.coin) return fail('Zaten bir coinin var.');
  if (clean.length < 2) return fail('Coinine en az iki harfli bir ad ver.');
  if (worthUsd < COIN_MIN_USD) return fail(`Borsalar kurucudan en az ${usd(COIN_MIN_USD)} servet istiyor.`);
  if (prev.day < prev.coinRest) return fail(`Yatırımcı son projeni unutmadı: ${prev.coinRest - prev.day} gün bekle.`);
  if (!(poolUsd >= 50_000)) return fail('Havuza en az $50.000 koymalısın.');
  if (poolUsd > 1e6 * cpi(prev)) return fail(`İlk havuz en çok ${usd(1e6 * cpi(prev))} olabilir.`);
  const price = (poolUsd + launchCost(prev)) * prev.macro.fx;
  if (price > prev.cash) return fail('Kasada yeterli nakit yok.');
  const f = clamp(founder, 0.05, 0.5);
  const coin: OwnCoin = {
    name: clean, since: prev.day, usd: poolUsd, treasury: SUPPLY * f, tokens: SUPPLY * (1 - f), trust: 72 - f * 70, hype: 30, holders: 40, listings: 0,
    spent: poolUsd + launchCost(prev), earned: 0, lastSell: prev.day, hist: [poolUsd / (SUPPLY * (1 - f))],
  };
  const s = { ...prev, cash: prev.cash - price, coin };
  addNews(s, { title: `${clean} piyasada`, body: `${s.holdingName} kendi coinini çıkardı. Kurucu payı %${Math.round(f * 100)}.`, tone: 'notr', kind: 'borsa' });
  return { ok: true, state: s, message: `${clean} işlem görmeye başladı.` };
}

const edit = (prev: GameState, f: (s: GameState, c: OwnCoin) => string | Result): Result => {
  if (!prev.coin) return fail('Henüz coinin yok.');
  const s = { ...prev, coin: { ...prev.coin } };
  const r = f(s, s.coin);
  return typeof r === 'string' ? { ok: true, state: s, message: r } : r;
};
const pay = (s: GameState, c: OwnCoin, amount: number) => {
  if (amount * s.macro.fx > s.cash) return false;
  s.cash -= amount * s.macro.fx;
  c.spent += amount;
  return true;
};

export const adCoin = (prev: GameState): Result => edit(prev, (s, c) => {
  if (!pay(s, c, adCost(s, c))) return fail('Kasada yeterli nakit yok.');
  const up = (100 - c.hype) * 0.32;
  c.hype += up;
  return `Reklam yayında: ilgi ${Math.round(up)} puan arttı.`;
});
export const listCoin = (prev: GameState): Result => edit(prev, (s, c) => {
  if (c.listings >= 5) return fail('Bütün büyük borsalarda listelisin.');
  if (c.trust < 40) return fail('Borsa güveni düşük coini listelemiyor. Güven en az 40 olmalı.');
  if (!pay(s, c, listCost(s, c))) return fail('Kasada yeterli nakit yok.');
  c.listings += 1;
  c.hype = Math.min(100, c.hype + 25);
  addNews(s, { title: `${c.name} yeni bir borsada`, body: 'Daha çok kişi alıp satabilecek.', tone: 'iyi', kind: 'borsa' });
  return 'Listeleme tamam: daha geniş kitleye ulaştın.';
});
export const burnCoin = (prev: GameState, share: number): Result => edit(prev, (s, c) => {
  const x = c.treasury * clamp(share, 0, 1);
  if (!(x > 0)) return fail('Hazinede coin kalmadı.');
  const up = Math.min(100 - c.trust, (x / SUPPLY) * 160);
  c.treasury -= x;
  c.trust += up;
  c.hype = Math.min(100, c.hype + up * 0.5);
  addNews(s, { title: `${c.name} kurucusu payını yaktı`, body: 'Kurucunun satabileceği coin azaldı, yatırımcı sevindi.', tone: 'iyi', kind: 'borsa' });
  return `Kurucu payının bir kısmı yakıldı: güven ${Math.round(up)} puan arttı.`;
});
export const sellTreasury = (prev: GameState, share: number): Result => edit(prev, (s, c) => {
  const x = c.treasury * clamp(share, 0, 1);
  if (!(x > 1)) return fail('Hazinede coin kalmadı.');
  if (s.day - c.lastSell < SELL_GAP) return fail(`Kurucu payı ${SELL_GAP - (s.day - c.lastSell)} gün kilitli.`);
  const got = treasuryUsd(c, clamp(share, 0, 1));
  const hit = Math.min(c.trust, 4 + (got / c.usd) * 45);
  c.usd -= got;
  c.tokens += x;
  c.treasury -= x;
  c.trust -= hit;
  c.hype *= 0.85;
  c.lastSell = s.day;
  c.earned += got;
  s.cash += got * s.macro.fx;
  return `Kurucu payından ${usd(got)} geldi; güven ${Math.round(hit)} puan düştü.`;
});
export const closeCoin = (prev: GameState): Result => edit(prev, (s, c) => {
  const back = closeUsd(c);
  s.cash += back * s.macro.fx;
  s.coin = null;
  s.coinRest = s.day + COIN_REST;
  const net = c.earned + back - c.spent;
  s.stats = { ...s.stats, tradeProfit: s.stats.tradeProfit + net * s.macro.fx };
  addNews(s, { title: `${c.name} kapandı`, body: 'Coin sahipleri parasını havuzdan aldı, proje dürüstçe bitti.', tone: 'notr', kind: 'borsa' });
  return `${c.name} kapandı: ${usd(back)} döndü. Toplam sonuç ${net >= 0 ? 'kâr' : 'zarar'} ${usd(Math.abs(net))}.`;
});

/** Coinin bir günü: ilgi alıcı, güvensizlik satıcı getirir */
export function stepCoin(s: GameState) {
  if (!s.coin) return;
  const c = { ...s.coin };
  if (chance(s, 1 / 110)) {
    c.hype = Math.min(100, c.hype + 35);
    addNews(s, { title: `${c.name} sosyal medyada patladı`, body: pick(s, ['Bir futbolcu gol sevincinde coinini gösterdi.', 'Kedili bir video coininin adını dünyaya duyurdu.']), tone: 'iyi', kind: 'borsa' });
  } else if (chance(s, 1 / 140)) {
    c.trust = Math.max(0, c.trust - 14);
    addNews(s, { title: `${c.name} hakkında şüphe`, body: 'Bir izleme sitesi kurucu cüzdanını mercek altına aldı.', tone: 'kotu', kind: 'borsa' });
  }
  const room = clamp(1 - c.usd / reachUsd(s, c), 0, 1);
  const buy = Math.max(0, c.usd * (0.12 * (c.hype / 100) * (c.trust / 60) + normal(s) * 0.008)) * room + reachUsd(s, c) * 0.02 * (c.hype / 100) * (c.trust / 100) * room;
  const crowd = crowdOf(c);
  const sell = crowd * clamp(0.004 + 0.02 * (1 - c.trust / 100) ** 2 + (c.hype < 12 ? 0.006 : 0) + normal(s) * 0.004, 0, 0.2);
  const out = (c.tokens * buy) / (c.usd + buy);
  c.usd += buy;
  c.tokens -= out;
  const back = (c.usd * sell) / (c.tokens + sell);
  c.usd -= back;
  c.tokens += sell;
  // Alım satımdan kesilen binde beş kurucuya gelir
  const fee = (buy + back) * 0.005;
  c.earned += fee;
  s.cash += fee * s.macro.fx;
  c.holders = Math.max(10, Math.round(c.holders + buy / 260 - c.holders * (sell / Math.max(1, crowd)) * 0.8 + rand(s) * 3));
  c.hype = Math.max(3, c.hype * 0.97);
  c.trust += (55 - c.trust) * 0.004;
  c.hist = [...c.hist, Number(coinPrice(c).toPrecision(6))].slice(-HISTORY);
  s.coin = c;
}
