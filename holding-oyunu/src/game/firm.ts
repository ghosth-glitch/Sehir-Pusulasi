import {
  ASSETS, BASE_WAGE, CAMPAIGNS, COUNTRIES, COUNTRY_IDS, MARKETING, SECTORS, STAGES, STORE_SIZES, UPGRADES, UPGRADE_IDS,
} from './data';
import { condFactor, freshFactor } from './care';
import { fleetValue } from './fleet';
import { synergy } from './group';
import { managerCost, rivalFactor } from './people';
import { skilledCrew, staffCost, staffEffect } from './staff';
import { monthOf } from './format';
import { clamp } from './rng';
import type { CampaignId, CountryId, Firm, Flow, GameState, ManagerSkill, SectorId, UpgradeId } from './types';

/** Çatı holdingin toplu satın alma indirimi */
export const ROOF_SAVING = 0.98;
export const emptyFlow = (): Flow => ({
  revenue: 0, exportRevenue: 0, material: 0, wages: 0, energy: 0, rent: 0, marketing: 0, logistics: 0, management: 0,
  profit: 0, produced: 0, sold: 0, demand: 0, capacity: 0,
});

/** Aşamanın günlük taban cirosu (güncel fiyatlarla ₺) */
export const baseRevenue = (sector: SectorId, stage: number, cpi: number) =>
  SECTORS[sector].price * SECTORS[sector].cap * STAGES[stage].mult * cpi;

export const setupCost = (sector: SectorId, stage: number, cpi: number) =>
  baseRevenue(sector, stage, cpi) * STAGES[stage].costDays;

const totalLevels = (f: Firm) => UPGRADE_IDS.reduce((n, k) => n + f.up[k], 0);

/** Büyüme bedeli: mevcut geliştirmeler, mağaza ve şubeler de yeni tesise taşınır */
export const stageUpCost = (f: Firm, cpi: number) =>
  f.stage + 1 < STAGES.length ? setupCost(f.sector, f.stage + 1, cpi) * (1 + 0.03 * totalLevels(f) + 0.04 * f.store + 0.01 * f.branches) : Infinity;

export const maxLevel = (stage: number) => 2 * (stage + 1);
export const upgradeCost = (f: Firm, id: UpgradeId, cpi: number) =>
  setupCost(f.sector, f.stage, cpi) * UPGRADES[id].cost * (1 + 0.12 * f.up[id]);
export const exportEntryCost = (f: Firm, c: CountryId, cpi: number) =>
  setupCost(f.sector, f.stage, cpi) * (0.03 + COUNTRIES[c].size * 0.16);

/** Mağazanın bir sonraki boya geçiş bedeli; en büyük boydaysa Infinity */
export const storeUpCost = (f: Firm, cpi: number) =>
  f.store + 1 < STORE_SIZES.length ? setupCost(f.sector, f.stage, cpi) * STORE_SIZES[f.store + 1].cost : Infinity;

/** Şube tavanı mağaza boyu ve aşamayla büyür */
export const maxBranches = (f: Firm) => f.store * branchBase(f.stage);
const branchBase = (stage: number) => 2 * (stage + 1);
/** Şube ağının işin büyüklüğüne göre yoğunluğu (0–3) */
const network = (f: Firm) => f.branches / branchBase(f.stage);
const branchPrice = (f: Firm, cpi: number) => (baseRevenue(f.sector, f.stage, cpi) * 7) / branchBase(f.stage);
export const branchCost = (f: Firm, cpi: number) => branchPrice(f, cpi) * (1 + 0.15 * network(f));
/** Şube devredilince ele geçen tutar */
export const branchRefund = (f: Firm, cpi: number) => branchPrice(f, cpi) * 0.25;

export const campaignCost = (f: Firm, id: CampaignId, cpi: number) => baseRevenue(f.sector, f.stage, cpi) * CAMPAIGNS[id].cost;
/** Kampanyanın yeniden açılmasına kalan gün; 0 ise hazır */
export const campaignWait = (s: { day: number }, f: Firm, id: CampaignId) => Math.max(0, (f.cooldowns[id] ?? 0) - s.day);

/** Mağaza boyu ve şubelerin iç talebe etkisi; her yeni şube bir öncekinden az katar */
export const storeReach = (f: Firm) => STORE_SIZES[f.store].demand * (1 + (0.12 * network(f)) / (1 + 0.45 * network(f)));

export function workersNeeded(f: Firm): number {
  const base = SECTORS[f.sector].workers * STAGES[f.stage].workerMult;
  const makers = Math.ceil(base * (1 + 0.1 * f.up.makine) * (1 - 0.06 * Math.min(f.up.otomasyon, 12)));
  return Math.max(1, makers + Math.round(base * (STORE_SIZES[f.store].staff + 0.04 * network(f))));
}

export const monthlyWage = (f: Firm, cpi: number) => BASE_WAGE * SECTORS[f.sector].wage * f.wage * cpi;

/** Güncel hammadde maliyetinin başlangıçtaki reel düzeyine oranı (1 = normal) */
export function materialIndex(s: GameState, sector: SectorId): number {
  const { cpi, fx } = s.macro;
  const mix = SECTORS[sector].mix;
  let local = 1;
  let imported = 0;
  for (const key of Object.keys(mix) as (keyof typeof mix)[]) {
    const w = mix[key] ?? 0;
    local -= w;
    const rel = key === 'usd' ? s.macro.usCpi : s.assets[key].price / ASSETS[key].base;
    imported += w * rel * (fx / s.macro.par);
  }
  return local + imported / cpi;
}

/** Emtia ya da döviz %10 pahalanınca cironun yüzde kaçı eriyor (0,01 = 1 puan) */
export function exposure(sector: SectorId, key: string): number {
  const S = SECTORS[sector];
  return ((S.mix as Record<string, number>)[key] ?? 0) * S.material * 0.1 + (key === 'petrol' ? S.energy * 0.05 : 0);
}

export function sectorDemand(s: GameState, sector: SectorId): number {
  let d = s.sectorIdx[sector] * Math.pow(s.macro.mood, SECTORS[sector].cyclical) * SECTORS[sector].season[monthOf(s.day)];
  // Yüksek reel faiz, kredili alınan ürünleri soğutur
  d *= 1 - clamp((s.macro.rate - s.macro.inflation - 0.02) * SECTORS[sector].cyclical * 0.8, -0.08, 0.12);
  for (const e of s.impacts) d *= (e.sectors?.[sector] ?? 1) * (e.allDemand ?? 1);
  return d;
}

/** İşletmenin yaşı (ay) */
const age = (f: Firm, day: number) => Math.max(0, day - f.foundedDay) / 30;
/** Dükkânı ayakta tutan alışkanlıklar, dev tesiste daha az fark yaratır */
const LOCAL = [1, 1, 0.75, 0.45, 0.25, 0.1];
/** Müdavimler: kapıda geçen her ay iç talebi büyütür, en çok %24 */
export const loyalty = (f: Firm, day: number) => 0.24 * LOCAL[f.stage] * (1 - Math.exp(-age(f, day) / 9));
/** İşi öğrenmenin kaliteye kattığı puan, en çok 8 */
const craft = (f: Firm, day: number) => 8 * (1 - Math.exp(-age(f, day) / 5));
/** Ekip ustalaştıkça aynı kadro daha çok iş çıkarır, en çok %22 */
export const learned = (f: Firm, day: number) => 0.22 * LOCAL[f.stage] * (1 - Math.exp(-age(f, day) / 7));
export const qualityTarget = (f: Firm, day: number) =>
  clamp(40 + craft(f, day) + f.up.arge * 5 + (f.wage - 1) * 25 + (f.morale - 55) * 0.12, 5, 100);
/** `prestige`: patronun yaşam tarzından gelen küçük tanınırlık katkısı */
export const brandTarget = (f: Firm, prestige = 0) => clamp(MARKETING[f.marketing].brand + (f.quality - 50) * 0.4 + prestige, 0, 100);
export const moraleTarget = (f: Firm) => clamp(55 + (f.wage - 1) * 100 - (f.team.some((x) => x.trait === 'huysuz') ? 5 : 0) + (f.cheer > 0 ? 12 : 0) - (f.slump > 0 ? 18 : 0), 5, 100);

/** İhracatta bir günlük potansiyel talep (birim) */
export function exportDemand(s: GameState, f: Firm, c: CountryId): number {
  const pen = f.exports[c] ?? 0;
  let d = SECTORS[f.sector].cap * STAGES[f.stage].mult * COUNTRIES[c].size * (pen / 100) * (0.4 + (0.8 * f.quality) / 100);
  for (const e of s.impacts) d *= e.exportDemand ?? 1;
  // Reel kur: TL değer kaybettikçe Türk malı yurt dışında rekabetçi olur
  return d * clamp((s.macro.fx * s.macro.usCpi) / (s.macro.par * s.macro.cpi), 0.6, 1.6);
}

export const exportUnitPrice = (s: GameState, f: Firm, c: CountryId) =>
  (SECTORS[f.sector].price / s.macro.par) * s.macro.usCpi * COUNTRIES[c].premium * (0.85 + (0.3 * f.quality) / 100) * s.macro.fx;

export function shippingIndex(s: GameState): number {
  let x = s.macro.shipping * (0.6 + (0.4 * s.assets.petrol.price) / (ASSETS.petrol.base * s.macro.usCpi));
  for (const e of s.impacts) x *= e.shipping ?? 1;
  return x;
}

/** Şirketin bir gününü hesaplar. `noise` yalnızca iç talebi oynatır; `steady` stok hareketini ve acemiliği dışarıda bırakır. */
export function firmDay(s: GameState, f: Firm, noise = 1, steady = false): { flow: Flow; stock: number; customers: number } {
  const S = SECTORS[f.sector];
  const st = STAGES[f.stage];
  const { cpi } = s.macro;
  const base = baseRevenue(f.sector, f.stage, cpi);
  const units = S.cap * st.mult;
  const capacity = units * (1 + 0.18 * f.up.makine) * condFactor(f) * (1 + staffEffect(f, 'usta')) * (1 + learned(f, s.day));
  const staffed = Math.min(1, (steady ? f.workers : skilledCrew(f)) / workersNeeded(f));
  const boss = (skill: ManagerSkill) => (f.manager?.skill === skill ? 0.02 + 0.02 * f.manager.level : 0);
  const output = f.closedDays > 0 ? 0 : capacity * staffed * (0.7 + 0.0055 * f.morale) * (1 + boss('uretim')) * (f.slump > 0 ? 0.88 : 1);

  const c = f.campaign && s.day <= f.campaign.until ? CAMPAIGNS[f.campaign.id] : null;
  const price = f.price * (c?.price ?? 1);
  const home =
    units * st.reach * (0.65 + (0.7 * f.brand) / 100) * (0.7 + (0.6 * f.quality) / 100) *
    Math.pow(price, -S.elasticity) * sectorDemand(s, f.sector) * rivalFactor(s, f.sector) * (1 + boss('satis')) * (1 + staffEffect(f, 'satis')) * freshFactor(f) * synergy(s, f.sector) * (f.boost?.mult ?? 1) * storeReach(f) * (1 + loyalty(f, s.day)) * (c?.demand ?? 1) * noise;
  const abroad = COUNTRY_IDS.filter((c) => (f.exports[c] ?? 0) > 0).map((id) => ({ c: id, d: exportDemand(s, f, id) }));
  const demand = home + abroad.reduce((n, x) => n + x.d, 0);

  // Bir haftalık stok hedeflenir; fazlası üretilmez. Hizmet depolanamaz: boş oda, boş masa geri gelmez.
  const fresh = steady || S.service;
  const produced = fresh ? Math.min(demand, output) : clamp(demand + (demand * 7 - f.stock) * 0.2, 0, output);
  let left = (fresh ? 0 : f.stock) + produced;

  const flow = emptyFlow();
  flow.capacity = capacity;
  flow.demand = demand;
  flow.produced = produced;
  const ship = shippingIndex(s);
  for (const { c: id, d } of abroad.sort((a, b) => COUNTRIES[b.c].premium - COUNTRIES[a.c].premium)) {
    const q = Math.min(d, left);
    left -= q;
    const gross = q * exportUnitPrice(s, f, id);
    flow.exportRevenue += gross;
    // Hizmette navlun yoktur; temsilcilik ve yerel vergi payı ödenir
    flow.logistics += gross * (S.service ? 0.6 * COUNTRIES[id].ship + 0.5 * COUNTRIES[id].tariff : COUNTRIES[id].ship * ship + COUNTRIES[id].tariff);
    flow.sold += q;
  }
  const homeSold = Math.min(home, left);
  left -= homeSold;
  flow.sold += homeSold;
  flow.revenue = homeSold * S.price * cpi * price + flow.exportRevenue;
  // Kaliteli ürün daha pahalı girdi ister
  flow.material = (0.85 + (0.35 * f.quality) / 100) * produced * S.price * cpi * S.material * materialIndex(s, f.sector) * (1 - 0.012 * f.stage) * (1 - boss('finans')) * (1 - staffEffect(f, 'alim')) * (s.roof === null ? 1 : ROOF_SAVING);
  flow.wages = (f.workers * monthlyWage(f, cpi)) / 30;
  const oilReal = (s.assets.petrol.price / ASSETS.petrol.base) * (s.macro.fx / s.macro.par) / cpi;
  flow.energy = base * S.energy * (0.5 + 0.5 * oilReal) * (0.3 + (0.7 * produced) / units) * (1 - 0.08 * Math.min(f.up.enerji, 12));
  flow.rent = base * (st.rent + STORE_SIZES[f.store].rent + 0.01 * network(f));
  flow.marketing = base * MARKETING[f.marketing].cost;
  flow.management = (f.manager ? managerCost(f, f.manager, cpi) / 30 : 0) + staffCost(f, cpi) / 30;
  flow.profit = flow.revenue - flow.material - flow.wages - flow.energy - flow.rent - flow.marketing - flow.logistics - flow.management;
  // Büyük ölçekte satışın bir kısmı bayi ve toptancıya gider, kapıdan giren kişi ciro kadar artmaz
  const customers = S.service && f.closedDays > 0 ? 0 : Math.round(home * S.visitors * Math.pow(st.mult, -0.1));
  return { flow, stock: S.service ? 0 : left, customers };
}

/** Stok birikimi/erimesi etkisi olmadan mevcut kararlarla beklenen 30 günlük tablo. Süreli etkiler yalnızca kalan günleri kadar sayılır. */
export function forecastMonth(s: GameState, f: Firm): Flow {
  const out = emptyFlow();
  let cur: Firm = { ...f, closedDays: 0 };
  let campaign = cur.campaign ? cur.campaign.until - s.day : 0;
  let boost = cur.boost?.days ?? 0;
  for (let left = 30; left > 0; ) {
    if (campaign <= 0) cur = { ...cur, campaign: null };
    if (boost <= 0) cur = { ...cur, boost: null };
    const span = Math.min(left, campaign > 0 ? campaign : left, boost > 0 ? boost : left);
    const { flow } = firmDay(s, cur, 1, true);
    for (const k of Object.keys(out) as (keyof Flow)[]) out[k] += flow[k] * span;
    left -= span;
    campaign -= span;
    boost -= span;
  }
  return out;
}

export function firmValue(s: GameState, f: Firm): number {
  const book = setupCost(f.sector, f.stage, s.macro.cpi) * (0.9 + 0.05 * totalLevels(f) + 0.08 * f.store) + branchRefund(f, s.macro.cpi) * f.branches;
  // Küçük esnafın kârı kişiye bağlıdır, büyük markanınki yıllarca sürer
  const pe = STAGES[f.stage].multiple * s.macro.mood * clamp(0.98 - (s.macro.rate - 0.05) * 1.6, 0.7, 1.05);
  const earnings = f.profitEma * 12 * 0.75 * pe;
  return Math.max(book * 0.7, book * 0.35 + earnings * 0.8) + fleetValue(s, f);
}

export function newFirm(s: GameState, sector: SectorId, name: string): Firm {
  return {
    id: `${sector}-${s.day}`, sector, name, stage: 0, foundedDay: s.day, workers: SECTORS[sector].workers, staffing: 1,
    wage: 1, price: 1, marketing: 1, up: { makine: 0, arge: 0, otomasyon: 0, enerji: 0 },
    quality: 42, brand: 22, morale: 58, stock: 0, ownership: 1, exports: {},
    profitEma: 0, monthProfit: 0, profitHist: [], closedDays: 0, boost: null, last: emptyFlow(), manager: null,
    store: 0, branches: 0, days: [], campaign: null, cooldowns: {},
    rookies: 0, team: [], met: [], cond: 100, fresh: 100, priceGoal: 1, wageGoal: 1, bonuses: [], cheer: 0, slump: 0, fleet: [],
  };
}
