import { addNews } from './economy';
import { compact, num } from './format';
import { baseRevenue } from './firm';
import { rand } from './rng';
import { featureCost, serverNeeded, siteMax, siteMonth, USERS_TOP } from './sites';
import type { Firm, GameState, Site } from './types';

/* Yılda bir kez bütün dünyaya reklam. Kitle bir anda gelir; kalıp kalmayacağı memnuniyete ve sitenin tavanına bağlıdır. */

export interface WorldAd {
  name: string;
  note: string;
  /** Peşin yayın bedeli ($, bugünkü fiyatlarla) */
  base: number;
  /** Mevcut kitlenin artış payı */
  crowd: number;
  /** Türün dünya kitlesinden ilk kez duyup gelenler (kalite 100 iken) */
  fresh: number;
  /** Sitenin tavanı ne kadar yükselir */
  lift: number;
  /** İşletmelerde talep, süre ve marka gücü */
  demand: number;
  days: number;
  brand: number;
  /** İşletme başına bedel: temel aylık ciro katı */
  firm: number;
}
export const WORLD_ADS: WorldAd[] = [
  { name: 'Dünya televizyonları', note: 'Altmış ülkede akşam haberlerinden önce.', base: 1e6, crowd: 0.25, fresh: 0.01, lift: 0.08, demand: 1.15, days: 30, brand: 4, firm: 0.6 },
  { name: 'Bütün ekranlar', note: 'Televizyon, telefon, sokak panoları ve sinema.', base: 4e6, crowd: 0.5, fresh: 0.03, lift: 0.15, demand: 1.25, days: 45, brand: 8, firm: 1.3 },
  { name: 'Dünya finali', note: 'Milyarların izlediği maçın devre arası senin.', base: 1.5e7, crowd: 1, fresh: 0.06, lift: 0.25, demand: 1.4, days: 60, brand: 12, firm: 2.3 },
];
export type AdTarget = 'hepsi' | 'site' | 'isletme';
export const AD_REST = 360;
/** Reklamın tutması baştan belli olmaz: beklenen kitlenin yüzde 70’i ile yüzde 130’u arası */
export const AD_SWING = 0.3;
export const adWait = (s: GameState) => (s.worldAd ? Math.max(0, s.worldAd.day + AD_REST - s.day) : 0);

const come = (x: Site, a: WorldAd, luck = 1) => Math.max(0, Math.min(USERS_TOP, x.users + (x.users * a.crowd + siteMax(x.kind, true) * a.fresh * (x.quality / 100)) * luck) - x.users);
/** Siteye gelmesi beklenen kullanıcı; `luck` şansı kötü ya da iyi günü gösterir */
export const adCrowd = (x: Site, tier: number, luck = 1) => come(x, WORLD_ADS[tier], luck);
const siteBill = (s: GameState, x: Site, a: WorldAd) => {
  const more = siteMonth(s, { ...x, users: x.users + come(x, a) }).revenue - siteMonth(s, x).revenue;
  const lift = Math.min(a.lift, 1 / x.potential - 1);
  return more * 3.2 + featureCost(s, x) * (lift / 0.45) * 2;
};
const firmBill = (s: GameState, f: Firm, a: WorldAd) => baseRevenue(f.sector, f.stage, s.macro.cpi) * a.firm;
const targets = (s: GameState, t: AdTarget) => ({ sites: t === 'isletme' ? [] : s.sites, firms: t === 'site' ? [] : s.firms });
export function adCost(s: GameState, tier: number, target: AdTarget): number {
  const a = WORLD_ADS[tier];
  const { sites, firms } = targets(s, target);
  return a.base * s.macro.usCpi * s.macro.fx + sites.reduce((n, x) => n + siteBill(s, x, a), 0) + firms.reduce((n, f) => n + firmBill(s, f, a), 0);
}

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });
export function runWorldAd(prev: GameState, tier: number, target: AdTarget): Result {
  const a = WORLD_ADS[tier];
  if (!a) return fail('Paket bulunamadı.');
  const wait = adWait(prev);
  if (wait > 0) return fail(`Dünya reklamı yılda bir kez verilir. ${wait} gün sonra yeniden hazır.`);
  const { sites, firms } = targets(prev, target);
  if (!sites.length && !firms.length) return fail('Reklamını yapacağın bir işin yok.');
  const cost = adCost(prev, tier, target);
  if (prev.cash < cost) return fail('Kasada yeterli nakit yok.');
  const s = { ...prev, cash: prev.cash - cost };
  const luck = 1 - AD_SWING + rand(s) * 2 * AD_SWING;
  let total = 0;
  s.sites = s.sites.map((x) => {
    if (!sites.includes(x)) return x;
    const more = come(x, a, luck);
    total += more;
    const y = { ...x, users: x.users + more, rush: (x.rush ?? 0) + more, potential: Math.min(1, x.potential * (1 + a.lift)) };
    // Kalabalık kapıda kalmasın: sunucu aynı gün yeten pakete geçer
    return { ...y, server: serverNeeded(y) ?? y.server };
  });
  s.firms = s.firms.map((f) => {
    if (!firms.includes(f)) return f;
    const now = f.boost && f.boost.mult > a.demand ? f.boost : { mult: a.demand, days: a.days };
    return { ...f, boost: now, brand: Math.min(100, f.brand + a.brand) };
  });
  s.worldAd = { day: s.day, tier, users: total };
  const mood = luck > 1.12 ? 'Reklam dillere düştü. ' : luck < 0.88 ? 'Reklam beklendiği kadar konuşulmadı. ' : '';
  const got = [total >= 1 ? `Sitelere bir günde ${compact(total)} kişi geldi.` : '', firms.length ? `${firms.length} işletmede talep ${a.days} gün boyunca yüzde ${num((a.demand - 1) * 100)} arttı.` : ''].filter(Boolean).join(' ');
  addNews(s, { title: `${s.holdingName} bütün dünyada reklamda`, body: `${mood}${got}`, tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${mood}${got}` };
}
/** Bir yıl dolunca haber verir (s taslaktır) */
export function stepWorldAd(s: GameState) {
  if (s.worldAd && s.day === s.worldAd.day + AD_REST) addNews(s, { title: 'Dünya reklamı yeniden hazır', body: 'Bir yıl doldu. Yönetim merkezinden bütün dünyaya yeniden reklam verebilirsin.', tone: 'notr', kind: 'sirket' });
}
