import { ASSETS, DAYS_PER_YEAR } from './data';
import { addNews, priceTry } from './economy';
import { price as money, tl } from './format';
import { positionValue, quoteBuy, quoteSell, roomQty, sellableQty } from './market';
import { chance, clamp } from './rng';
import { isStock } from './stocks';
import { applyPush } from './whale';
import type { AssetId, Fill, GameState, LimitOrder } from './types';

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });
const NO_CASH = 'Kasada yeterli nakit yok.';
export const MAX_LIMITS = 12;
export const MAX_PLANS = 6;

const draft = (s: GameState): GameState => ({ ...s, positions: { ...s.positions }, stats: { ...s.stats } });
export const logFill = (s: GameState, f: Omit<Fill, 'day'>) => { s.fills = [{ day: s.day, ...f }, ...s.fills].slice(0, 40); };

/** Ekranda görünen fiyat: dolarda kur, ötekilerde kotasyon */
export const quoteOf = (s: GameState, id: AssetId) => (id === 'usd' ? s.macro.fx : s.assets[id].price);

/** Alımın önündeki engel; yoksa null */
export function buyBlock(s: GameState, id: AssetId, amount: number): string | null {
  if (!isStock(id)) return null;
  if (s.probe.banUntil > s.day) return `Kurul yasağı sürüyor: ${s.probe.banUntil - s.day} gün hisse alamazsın.`;
  if (quoteBuy(s, id, amount).qty > roomQty(s, id)) return 'Piyasada bu kadar pay yok: bir şirketin en çok %45’i toplanabilir.';
  return null;
}
/** Taslakta alım yapar */
export function buyInto(s: GameState, id: AssetId, amount: number) {
  const old = s.positions[id] ?? { qty: 0, cost: 0 };
  const d = quoteBuy(s, id, amount);
  const waiting = old.lockDay === s.day ? (old.lockQty ?? 0) : 0;
  s.cash -= amount;
  s.positions = { ...s.positions, [id]: { ...old, qty: old.qty + d.qty, cost: old.cost + amount, lockDay: s.day, lockQty: waiting + d.qty } };
  applyPush(s, id, d.move);
  return d;
}
/** Taslakta payın `part` kadarını satar; `at` gerçekleşen fiyatın gün sonu fiyatına oranı */
export function sellInto(s: GameState, id: AssetId, part: number, at = 1): { got: number; pl: number } {
  const old = s.positions[id];
  if (!old) return { got: 0, pl: 0 };
  const d = quoteSell(s, id, old.qty * part);
  const got = d.money * at;
  s.cash += got;
  s.positions = { ...s.positions };
  if (part >= 0.999) delete s.positions[id];
  else s.positions[id] = { ...old, qty: old.qty * (1 - part), cost: old.cost * (1 - part) };
  const pl = got - old.cost * part;
  s.stats = { ...s.stats, trades: s.stats.trades + 1, tradeProfit: s.stats.tradeProfit + pl };
  applyPush(s, id, d.move);
  return { got, pl };
}

export function buyAsset(prev: GameState, id: AssetId, amount: number): Result {
  if (!(amount >= 1)) return fail('Tutar girin.');
  if (amount > prev.cash) return fail(NO_CASH);
  const block = buyBlock(prev, id, amount);
  if (block) return fail(block);
  const s = draft(prev);
  const d = buyInto(s, id, amount);
  const pushed = d.move > 0.02 ? ` Alımın fiyatı %${Math.round((Math.exp(d.move) - 1) * 100)} yükseltti.` : '';
  return { ok: true, state: s, message: `${tl(amount)} tutarında ${ASSETS[id].name} alındı.${pushed}` };
}
export function sellAsset(prev: GameState, id: AssetId, share: number): Result {
  const old = prev.positions[id];
  if (!old) return fail('Elinizde yok.');
  // Bugün alınan pay takastadır; eldeki eski paylar satılabilir
  const part = Math.min(clamp(share, 0, 1), sellableQty(prev, id) / old.qty);
  if (!(part > 1e-9)) return fail('Bugün aldın, takas yarın tamamlanır. Ertesi gün satabilirsin.');
  const s = draft(prev);
  const { got, pl } = sellInto(s, id, part);
  return { ok: true, state: s, message: `Satıldı: ${tl(got)} (${pl >= 0 ? 'kâr' : 'zarar'} ${tl(Math.abs(pl))}).` };
}

/** Otomatik satış sınırını koyar ya da kaldırır */
export function setOrder(prev: GameState, id: AssetId, patch: { stop?: number; take?: number; trail?: number }): Result {
  const old = prev.positions[id];
  if (!old) return fail('Elinizde yok.');
  const ok = (x: number | undefined, hi: number) => x === undefined || (x >= 0.01 && x <= hi);
  if (!ok(patch.stop, 0.95) || !ok(patch.trail, 0.95) || !ok(patch.take, 1000)) return fail('Yüzde en az 1 olmalı; zarar sınırı 95’i geçemez.');
  // Zaten geçilmiş bir sınır ertesi sabah sattırırdı
  const gain = positionValue(prev, id) / old.cost - 1;
  if (patch.stop && patch.stop !== old.stop && gain <= -patch.stop) return fail(`Şu an zaten %${Math.round(-gain * 100)} içeridesin (komisyon dahil). Daha geniş bir zarar sınırı yaz.`);
  if (patch.take && patch.take !== old.take && gain >= patch.take) return fail(`Kârın zaten %${Math.round(gain * 100)}. Daha yüksek bir hedef yaz ya da şimdi sat.`);
  const next = { ...old, ...patch };
  if ('trail' in patch) next.top = patch.trail ? priceTry(prev, id) : undefined;
  return { ok: true, state: { ...prev, positions: { ...prev.positions, [id]: next } }, message: '' };
}

export function addLimit(prev: GameState, x: Omit<LimitOrder, 'id' | 'since'>): Result {
  if (!(x.price > 0) || !(x.amount > 0)) return fail('Fiyat ve tutar girin.');
  if (prev.limits.length >= MAX_LIMITS) return fail(`En çok ${MAX_LIMITS} bekleyen emir olabilir.`);
  if (x.side === 'sat' && !prev.positions[x.asset]) return fail('Satacak payın yok.');
  const now = quoteOf(prev, x.asset);
  if (x.side === 'al' ? x.price >= now : x.price <= now) return fail(x.side === 'al' ? 'Alış fiyatı bugünkünün altında olmalı.' : 'Satış fiyatı bugünkünün üstünde olmalı.');
  const id = Math.max(0, ...prev.limits.map((l) => l.id)) + 1;
  return { ok: true, state: { ...prev, limits: [...prev.limits, { ...x, id, since: prev.day }] }, message: `Emir verildi: ${ASSETS[x.asset].name}, ${ASSETS[x.asset].currency === 'USD' ? '$' : '₺'}${money(x.price)} olunca ${x.side === 'al' ? 'alınacak' : 'satılacak'}.` };
}
export const cancelLimit = (prev: GameState, id: number): Result => ({ ok: true, state: { ...prev, limits: prev.limits.filter((x) => x.id !== id) }, message: 'Emir iptal edildi.' });

export function setBuyPlan(prev: GameState, asset: AssetId, amount: number, every: number): Result {
  const rest = prev.plans.filter((x) => x.asset !== asset);
  if (!(amount > 0)) return { ok: true, state: { ...prev, plans: rest }, message: 'Düzenli alım durduruldu.' };
  if (rest.length >= MAX_PLANS) return fail(`En çok ${MAX_PLANS} düzenli alım kurulabilir.`);
  return { ok: true, state: { ...prev, plans: [...rest, { asset, amount, every, next: prev.day + 1 }] }, message: `${every === 7 ? 'Her hafta' : 'Her ay'} ${tl(amount)} tutarında ${ASSETS[asset].name} alınacak.` };
}

/** Zarar sınırı gün içinde çalışır. Fiyat düzenli iniyorsa sınırdan, bir haberle boşluk açtıysa daha kötü fiyattan satar.
    Dönen sayı satış fiyatının gün sonu fiyatına oranı; sınıra değilmediyse null */
function stopFill(s: GameState, id: AssetId, open: number, close: number, level: number): number | null {
  if (open <= level) return close <= level ? 1 : null;
  const a = ASSETS[id];
  const vol = a.meme ? ((s.assets[id].heat ?? 0) > 0 ? 0.12 : 0.07) : (a.vol / Math.sqrt(DAYS_PER_YEAR)) * (s.macro.regime === 'kriz' ? 1.5 : 1) + 0.001;
  if (close > level) {
    // Gün sınırın üstünde kapansa da gün içinde değip değmediği
    const touch = Math.exp((-2 * Math.log(open / level) * Math.log(close / level)) / (vol * vol));
    return chance(s, touch) ? (level * 0.998) / close : null;
  }
  const jump = Math.log(open / close) > vol * 3;
  const at = jump ? level - (level - close) * 0.88 : level * 0.998;
  return Math.max(close, at) / close;
}

/** Bekleyen bütün emirleri çalıştırır; `prev` dünün kapanışıdır */
export function runOrders(s: GameState, prev: GameState) {
  for (const id of Object.keys(s.positions) as AssetId[]) {
    const p = s.positions[id];
    if (!p || (!p.stop && !p.take && !p.trail)) continue;
    const now = priceTry(s, id);
    const open = priceTry(prev, id);
    const gain = positionValue(s, id) / p.cost - 1;
    const stopAt = p.stop ? (now * (1 - p.stop)) / Math.max(1e-6, 1 + gain) : 0;
    const top = Math.max(p.top ?? open, open);
    const trailAt = p.trail ? top * (1 - p.trail) : 0;
    const level = Math.max(stopAt, trailAt);
    const at = level > 0 ? stopFill(s, id, open, now, level) : null;
    const kind: Fill['kind'] | null = at !== null ? (trailAt > stopAt ? 'iz süren' : 'zarar kes') : p.take && gain >= p.take ? 'kâr al' : null;
    if (!kind) {
      if (p.trail) s.positions = { ...s.positions, [id]: { ...p, top: Math.max(top, now) } };
      continue;
    }
    const { got, pl } = sellInto(s, id, 1, at ?? 1);
    logFill(s, { asset: id, kind, amount: got, pl });
    const gap = at !== null && now * at < level * 0.97 ? ' Fiyat bir anda düştüğü için sınırın altından satılabildi.' : '';
    addNews(s, { title: `Otomatik satış: ${ASSETS[id].name}`, body: `${kind === 'kâr al' ? 'Kâr al' : kind === 'iz süren' ? 'İz süren' : 'Zarar kes'} emri ${tl(got)} karşılığında çalıştı (${pl >= 0 ? 'kâr' : 'zarar'} ${tl(Math.abs(pl))}).${gap}`, tone: pl >= 0 ? 'iyi' : 'kotu', kind: 'sirket' });
  }

  for (const x of s.limits) {
    const { name } = ASSETS[x.asset];
    const now = quoteOf(s, x.asset);
    const own = s.positions[x.asset];
    if (x.side === 'sat' && !own) {
      s.limits = s.limits.filter((l) => l !== x);
      continue;
    }
    if (x.side === 'al' ? now > x.price : now < x.price) continue;
    s.limits = s.limits.filter((l) => l !== x);
    if (x.side === 'al') {
      const why = s.cash < x.amount ? 'Fiyat geldi ama kasada yeterli para yoktu.' : buyBlock(s, x.asset, x.amount);
      if (why) {
        addNews(s, { title: `Limit alış çalışmadı: ${name}`, body: why, tone: 'notr', kind: 'sirket' });
        continue;
      }
      buyInto(s, x.asset, x.amount);
      logFill(s, { asset: x.asset, kind: 'limit alış', amount: x.amount });
      addNews(s, { title: `Limit alış çalıştı: ${name}`, body: `${tl(x.amount)} tutarında alındı.`, tone: 'iyi', kind: 'sirket' });
    } else {
      const { got, pl } = sellInto(s, x.asset, Math.min(1, x.amount));
      logFill(s, { asset: x.asset, kind: 'limit satış', amount: got, pl });
      addNews(s, { title: `Otomatik satış: ${name}`, body: `Limit satış ${tl(got)} karşılığında çalıştı (${pl >= 0 ? 'kâr' : 'zarar'} ${tl(Math.abs(pl))}).`, tone: pl >= 0 ? 'iyi' : 'kotu', kind: 'sirket' });
    }
  }

  if (s.plans.some((x) => x.next <= s.day)) {
    s.plans = s.plans.map((x) => {
      if (x.next > s.day) return x;
      if (s.cash >= x.amount && !buyBlock(s, x.asset, x.amount)) {
        buyInto(s, x.asset, x.amount);
        logFill(s, { asset: x.asset, kind: 'düzenli alım', amount: x.amount });
      }
      return { ...x, next: s.day + x.every };
    });
  }
}
