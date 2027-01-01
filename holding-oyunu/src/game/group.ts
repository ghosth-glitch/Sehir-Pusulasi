import { SECTORS } from './data';
import { addNews } from './economy';
import { baseRevenue } from './firm';
import { tl } from './format';
import { newcomer } from './rich';
import { chance, normal, rand } from './rng';
import type { Deal, GameState, Rich, Rival, SectorId, Sub, SubPlan } from './types';

/* Holding grubu: Türkiye 100'deki şirketlerden ve kendi sektöründeki rakiplerden pay almak.
   Yarısı alınınca yönetim, tamamı alınınca şirket holdingin alt kuruluşu olur. */

export const CONTROL = 0.5;
export const STEPS = [0.25, 0.5, 1] as const;
/** Satarken alıcıya bırakılan pay */
export const EXIT = 0.93;
export const PLANS: Record<SubPlan, { name: string; note: string; growth: number; yield: number }> = {
  buyume: { name: 'Büyüme', note: 'Kâr içeride kalır, şirket hızlı değerlenir.', growth: 0.0034, yield: 0.0012 },
  denge: { name: 'Denge', note: 'Biraz büyür, biraz dağıtır.', growth: 0.0008, yield: 0.004 },
  kar: { name: 'Kâr payı', note: 'Kasaya düzenli para gelir, şirket yerinde sayar.', growth: -0.0022, yield: 0.0066 },
};
/** Listedeki alanın oyundaki sektör karşılığı */
const SECTOR_OF: Partial<Record<string, SectorId>> = {
  Gıda: 'gida', Tekstil: 'tekstil', Otomotiv: 'otomotiv', Lojistik: 'lojistik', Turizm: 'turizm', Tarım: 'tarim', Teknoloji: 'yazilim', İnşaat: 'yapi', Kimya: 'kozmetik', Sağlık: 'saglik', İlaç: 'saglik',
};
export const sectorOf = (field: string): SectorId | undefined => SECTOR_OF[field] ?? (Object.values(SECTORS).find((x) => x.name === field)?.id);

export const shareOf = (s: GameState, name: string) => s.group.find((x) => x.name === name)?.share ?? 0;
const premium = (to: number) => (to >= 1 ? 1.35 : to >= CONTROL ? 1.2 : 1.06);
/** `to` paya çıkmanın bedeli (₺); yönetim payı piyasa değerinin üstünde satılır */
export const stakePrice = (s: GameState, target: { name: string; worth: number }, to: number) =>
  Math.max(0, to - shareOf(s, target.name)) * target.worth * s.macro.fx * premium(to);
export const rivalPrice = (s: GameState, sector: SectorId, r: Rival) => baseRevenue(sector, 0, s.macro.cpi) * r.size * r.strength * 110;

/** Aynı alanda büyüdükçe Rekabet Kurulu zorlaşır */
export const approvalOdds = (s: GameState, field: string) => {
  const same = s.group.filter((x) => x.share >= CONTROL && (x.field === field || (sectorOf(field) && sectorOf(x.field) === sectorOf(field)))).length;
  return Math.max(0.35, 0.88 - same * 0.18);
};
export const subValue = (s: GameState, x: Sub) => x.worth * s.macro.fx * x.share * EXIT;
export const groupValue = (s: GameState) => s.group.reduce((n, x) => n + subValue(s, x), 0) + s.deals.reduce((n, d) => n + d.price, 0);
/** Yönetimi sende olan kardeş şirketin kendi sektöründeki işletmene katkısı */
export const synergy = (s: GameState, sector: SectorId) => (s.group.some((x) => x.share >= CONTROL && sectorOf(x.field) === sector) ? 1.04 : 1);
/** Dolar cinsinden aylık kâr payı */
export const monthlyShare = (s: GameState, x: Sub) => x.worth * s.macro.fx * x.share * PLANS[x.plan].yield * s.macro.mood;

/** Payı taslağa işler; tamamı alınan şirket listeden çıkar */
export function takeStake(s: GameState, d: Pick<Deal, 'name' | 'field' | 'worth' | 'share' | 'price' | 'sector'>) {
  const old = s.group.find((x) => x.name === d.name);
  const next: Sub = old
    ? { ...old, share: d.share, cost: old.cost + d.price }
    : { id: `g${s.day}-${s.group.length}`, name: d.name, field: d.field, worth: d.worth, share: d.share, cost: d.price, since: s.day, plan: 'denge', hist: [d.worth], paid: 0 };
  s.group = old ? s.group.map((x) => (x === old ? next : x)) : [...s.group, next];
  if (d.sector) {
    s.rivals = { ...s.rivals, [d.sector]: s.rivals[d.sector].map((r) => (r.name === d.name ? { ...r, move: null, goneUntil: s.day + 1080 } : r)) };
  } else if (d.share >= 1) {
    s.rich = { ...s.rich, tr: newcomer(s, s.rich.tr.filter((r) => r.name !== d.name)) };
  }
  return next;
}

/** Kurul kararı bekleyen satın almalar */
export function stepDeals(s: GameState) {
  for (const d of s.deals.filter((x) => x.due <= s.day)) {
    if (!chance(s, approvalOdds(s, d.field))) {
      s.cash += d.price;
      addNews(s, { title: `Kurul ${d.name} satışına izin vermedi`, body: `Rekabet endişesiyle reddedildi. ${tl(d.price)} kasana döndü.`, tone: 'kotu', kind: 'sirket' });
      continue;
    }
    const sub = takeStake(s, d);
    const roll = rand(s);
    const k = roll < 0.28 ? 0.86 : roll < 0.48 ? 1.09 : 1;
    s.group = s.group.map((x) => (x.id === sub.id ? { ...x, worth: x.worth * k } : x));
    addNews(s, {
      title: d.share >= 1 ? `${d.name} artık ${s.holdingName} kuruluşu` : `${d.name} yönetimi ${s.holdingName} elinde`,
      body: k < 1 ? 'Devirden sonra gizli bir borç çıktı; değeri beklenenden düşük.' : k > 1 ? 'Defterlerde güzel bir sürpriz: şirket sanıldığından sağlam.' : 'Devir sorunsuz tamamlandı.',
      tone: k < 1 ? 'kotu' : 'iyi', kind: 'zirve',
    });
  }
  s.deals = s.deals.filter((x) => x.due > s.day);
}

/** Ayda bir: grup şirketleri değerlenir, kâr payı öder */
export function stepGroup(s: GameState) {
  let paid = 0;
  s.group = s.group.map((x) => {
    const plan = PLANS[x.share >= CONTROL ? x.plan : 'denge'];
    const sector = sectorOf(x.field);
    const demand = sector ? s.impacts.reduce((n, e) => n * (e.sectors?.[sector] ?? 1), 1) : 1;
    const worth = x.worth * Math.exp((s.macro.mood - 1) * 0.06 + plan.growth + Math.log(demand) * 0.06 + normal(s) * 0.032);
    const pay = x.worth * s.macro.fx * x.share * plan.yield * s.macro.mood * demand;
    paid += pay;
    return { ...x, worth, paid: x.paid + pay, hist: [...x.hist, worth].slice(-24) };
  });
  s.cash += paid;
  // Payı alınmış ama tamamı alınmamış şirket listede aynı değerle görünür
  const known = new Map(s.group.map((x) => [x.name, x.worth]));
  if (known.size) s.rich = { ...s.rich, tr: s.rich.tr.map((r: Rich) => (known.has(r.name) ? { ...r, worth: known.get(r.name) ?? r.worth } : r)).sort((a, b) => b.worth - a.worth) };
}
