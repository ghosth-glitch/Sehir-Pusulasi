import {
  ASSETS, ASSET_IDS, CAMPAIGNS, COUNTRIES, DAYS_PER_YEAR, EXPORT_STAGE, IPO_STAGE, SECTORS, SECTOR_IDS, STAGES, START_CASH, START_FX, STORE_SIZES, UPGRADES,
} from './data';
import { CHOICES } from './choices';
import { makeCompanies, stepCompanies } from './companies';
import { addNews, priceTry, stepEconomy, trend } from './economy';
import {
  branchCost, branchRefund, brandTarget, campaignCost, campaignWait, exportEntryCost, firmDay, firmValue, maxBranches, maxLevel, monthlyWage, moraleTarget,
  newFirm, qualityTarget, setupCost, stageUpCost, storeUpCost, upgradeCost, workersNeeded,
} from './firm';
import { pct, tl } from './format';
import { GOALS } from './goals';
import {
  LUXURIES, luxuryPrice, luxuryUpkeep, makeRivals, managerCandidates, managerCost, managerWork, prestige, SKILLS, stepRivals,
} from './people';
import { makeRich, rankIn, renameRich, stepRich } from './rich';
import { clamp, normal, pick, rand } from './rng';
import { creditLimit, depositRate, loanRate, netWorth, netWorthUsd, positionValue } from './wealth';
import type { AssetId, AssetState, CampaignId, CountryId, Firm, GameState, LuxuryId, ManagerSkill, SectorId, UpgradeId } from './types';

export const SAVE_VERSION = 4;
export const COMMISSION = 0.004;
const CORPORATE_TAX = 0.25;
const OVERDRAFT_RATE_EXTRA = 0.25;
export const DISTRESS_LIMIT = 90;

const emptyToday = (): GameState['today'] => ({ revenue: 0, cost: 0, profit: 0, sold: 0, customers: 0 });
const emptyStats = (): GameState['stats'] => ({ revenue: 0, exportRevenue: 0, profit: 0, tax: 0, interest: 0, decisions: 0, trades: 0, tradeProfit: 0, peakUsd: 0 });

const yearSnapshot = (s: GameState): GameState['yearStart'] => ({
  worthUsd: netWorthUsd(s), cpi: s.macro.cpi,
  prices: Object.fromEntries(ASSET_IDS.filter((id) => s.assets[id].delistedUntil === null).map((id) => [id, priceTry(s, id)])),
});

export function createGame(playerName: string, holdingName: string, seed: number): GameState {
  const s = {
    version: SAVE_VERSION, rng: seed | 0, day: 0, playerName, holdingName,
    cash: START_CASH, loan: 0, deposit: 0, firms: [], positions: {},
    macro: { regime: 'normal', mood: 1, inflation: 0.26, rate: 0.3, fx: START_FX, fxHist: [], cpi: 1, usCpi: 1, shipping: 1 },
    assets: Object.fromEntries(
      ASSET_IDS.map((id): [AssetId, AssetState] => [id, { price: ASSETS[id].base, hist: [ASSETS[id].base], delistedUntil: null }]),
    ),
    sectorIdx: Object.fromEntries(SECTOR_IDS.map((id) => [id, 1])),
    impacts: [], rumors: [], ventures: [], news: [], newsSeq: 0, companies: {}, stories: [], pending: null, nextChoiceDay: 45,
    rich: { tr: [], world: [] }, bestRank: { tr: null, world: null },
    month: { revenue: 0, exportRevenue: 0, profit: 0, interest: 0 }, today: emptyToday(), dayHist: [],
    taxLoss: 0, ledger: [], goals: [], distressDays: 0, bankrupt: false,
    luxuries: {}, worthHist: [], stats: emptyStats(), yearReport: null, tutorial: 0,
  } as unknown as GameState;
  for (const id of SECTOR_IDS) s.sectorIdx[id] = 0.93 + rand(s) * 0.14;
  s.rich = makeRich(s);
  s.rivals = makeRivals(s);
  // Oyuncu gelmeden önce piyasanın 120 günlük bir geçmişi olsun; makro düzey sıfırlanır.
  const macro = { ...s.macro };
  for (let i = 0; i < 120; i++) stepEconomy(s);
  for (const id of ASSET_IDS) {
    if (s.assets[id].delistedUntil !== null) s.assets[id] = { price: ASSETS[id].base, hist: [ASSETS[id].base], delistedUntil: null };
    const k = ASSETS[id].currency === 'USD' ? 1 / s.macro.usCpi : 1 / s.macro.cpi;
    s.assets[id] = { ...s.assets[id], price: s.assets[id].price * k, hist: s.assets[id].hist.map((x) => x * k) };
  }
  const k = START_FX / s.macro.fx;
  s.macro = { ...macro, regime: 'normal', fxHist: s.macro.fxHist.map((x) => x * k) };
  s.impacts = [];
  s.rumors = [];
  s.news = [];
  s.companies = makeCompanies(s);
  s.yearStart = yearSnapshot(s);
  addNews(s, {
    title: `${playerName} iş dünyasına adım attı`, kind: 'sirket', tone: 'iyi',
    body: `Cebinde ${tl(START_CASH)} birikimle ${holdingName} için ilk işletmesini arıyor.`,
  });
  return s;
}

const draftOf = (s: GameState): GameState => ({
  ...s,
  firms: s.firms.map((f) => ({ ...f, up: { ...f.up }, exports: { ...f.exports }, cooldowns: { ...f.cooldowns } })),
  positions: { ...s.positions },
  luxuries: { ...s.luxuries },
  stats: { ...s.stats },
});

const round2 = (x: number) => Math.round(x * 100) / 100;

function stepFirm(s: GameState, f: Firm) {
  const { flow, stock, customers } = firmDay(s, f, Math.max(0.6, 1 + normal(s) * 0.07));
  f.last = flow;
  f.stock = stock * (f.sector === 'gida' || f.sector === 'tarim' ? 0.995 : 1);
  s.cash += flow.profit;
  s.month.revenue += flow.revenue;
  s.month.exportRevenue += flow.exportRevenue;
  let { profit } = flow;

  const target = Math.max(1, Math.round(workersNeeded(f) * f.staffing));
  const move = Math.max(1, Math.ceil(workersNeeded(f) * 0.06));
  if (f.workers < target) f.workers = Math.min(target, f.workers + move);
  else if (f.workers > target) {
    const gone = Math.min(move, f.workers - target);
    f.workers -= gone;
    const severance = gone * monthlyWage(f, s.macro.cpi); // kıdem tazminatı
    s.cash -= severance;
    profit -= severance;
  }
  f.monthProfit += profit;
  f.days = [...f.days, {
    day: s.day, revenue: Math.round(flow.revenue), profit: Math.round(profit), sold: round2(flow.sold), demand: round2(flow.demand),
    lost: round2(Math.max(0, flow.demand - flow.sold)), customers,
  }].slice(-30);
  s.today.revenue += flow.revenue;
  s.today.profit += profit;
  s.today.sold += flow.sold;
  s.today.customers += customers;
  f.morale += (moraleTarget(f) - f.morale) * 0.03;
  f.quality += (qualityTarget(f) - f.quality) * 0.02;
  f.brand += (brandTarget(f, prestige(s)) - f.brand) * 0.008;
  for (const c of Object.keys(f.exports) as CountryId[]) {
    const goal = f.quality >= COUNTRIES[c].minQuality ? clamp(55 + (f.quality - COUNTRIES[c].minQuality) * 2, 0, 100) : 12;
    f.exports[c] = Math.max(1, (f.exports[c] ?? 1) + (goal - (f.exports[c] ?? 1)) * 0.012);
  }
  if (f.closedDays > 0) f.closedDays -= 1;
  if (f.boost) f.boost = f.boost.days > 1 ? { ...f.boost, days: f.boost.days - 1 } : null;
  if (f.campaign && s.day >= f.campaign.until) f.campaign = null;
}

function closeMonth(s: GameState) {
  let taxable = -s.month.interest;
  for (const f of s.firms) {
    taxable += f.monthProfit;
    if (f.ownership < 1 && f.monthProfit > 0) s.cash -= f.monthProfit * (1 - f.ownership) * (1 - CORPORATE_TAX);
    f.profitEma += (f.monthProfit - f.profitEma) * 0.13;
    // Uzun süredir görülmeyen bir ay, gazeteye de konu olur
    const top = Math.max(...f.profitHist);
    if (f.profitHist.length >= 6 && f.stage >= 1 && f.monthProfit > top * 1.2 && !s.news.some((n) => n.title === `${f.name} rekor kırdı` && s.day - n.day < 240)) {
      addNews(s, { title: `${f.name} rekor kırdı`, body: `Bu ay ${tl(f.monthProfit)} kâr etti. ${SECTORS[f.sector].name} sektöründe herkes nasıl yaptığını soruyor.`, tone: 'iyi', kind: 'sirket' });
    }
    f.profitHist = [...f.profitHist, f.monthProfit].slice(-24);
    s.month.profit += f.monthProfit;
    f.monthProfit = 0;
  }
  // Geçmiş zarar, vergiye tabi kârdan düşülür
  const afterLoss = taxable - s.taxLoss;
  const tax = Math.max(0, afterLoss) * CORPORATE_TAX;
  s.taxLoss = Math.max(0, -afterLoss);
  s.cash -= tax;
  s.cash -= luxuryUpkeep(s);
  stepRich(s);
  stepRivals(s);

  s.ledger = [...s.ledger, {
    day: s.day, revenue: s.month.revenue, exportRevenue: s.month.exportRevenue, profit: s.month.profit - s.month.interest,
    tax, interest: s.month.interest, netWorth: netWorth(s),
  }].slice(-60);
  const st = s.stats;
  st.revenue += s.month.revenue;
  st.exportRevenue += s.month.exportRevenue;
  st.profit += s.month.profit - s.month.interest;
  st.tax += tax;
  st.interest += s.month.interest;
  st.peakUsd = Math.max(st.peakUsd, netWorthUsd(s));
  s.worthHist = [...s.worthHist, netWorthUsd(s)].slice(-360);
  s.month = { revenue: 0, exportRevenue: 0, profit: 0, interest: 0 };

  const worth = netWorthUsd(s);
  const lists = [['tr', 'Türkiye 100'], ['world', 'Dünya 100']] as const;
  s.bestRank = { ...s.bestRank };
  for (const [key, label] of lists) {
    const rank = rankIn(s.rich[key], worth);
    const best = s.bestRank[key];
    if (rank !== null && (best === null || rank < best)) {
      if (best === null || rank === 1 || (rank <= 10 && best > 10) || (rank <= 50 && best > 50)) {
        addNews(s, {
          title: `${s.holdingName}, ${label} listesinde ${rank}. sırada`, kind: 'zirve', tone: 'iyi',
          body: best === null ? 'Listeye ilk kez girdi. İş dünyası bu ismi konuşuyor.' : 'Yükseliş sürüyor.',
        });
      }
      s.bestRank[key] = rank;
    }
  }
}

/** Yıl biter: özet hazırlanır ve oyuncu okuyana kadar zaman durur */
function closeYear(s: GameState) {
  const months = s.ledger.slice(-12);
  const sum = (k: 'revenue' | 'exportRevenue' | 'profit' | 'tax') => months.reduce((n, m) => n + m[k], 0);
  let bestAsset: AssetId | null = null;
  let bestAssetGain = -Infinity;
  for (const id of ASSET_IDS) {
    const from = s.yearStart.prices[id];
    if (!from || s.assets[id].delistedUntil !== null) continue;
    const gain = priceTry(s, id) / from - 1;
    if (gain > bestAssetGain) {
      bestAsset = id;
      bestAssetGain = gain;
    }
  }
  const total = (f: Firm) => f.profitHist.slice(-12).reduce((a, b) => a + b, 0);
  const best = [...s.firms].sort((a, b) => total(b) - total(a))[0];
  const worthTo = netWorthUsd(s);
  if (s.firms.length > 0 && s.tutorial === null) {
    s.yearReport = {
      year: Math.floor(s.day / DAYS_PER_YEAR), revenue: sum('revenue'), exportRevenue: sum('exportRevenue'), profit: sum('profit'), tax: sum('tax'),
      worthFrom: s.yearStart.worthUsd, worthTo, inflation: s.macro.cpi / s.yearStart.cpi - 1,
      bestFirm: best?.name ?? null, bestAsset, bestAssetGain: bestAsset ? bestAssetGain : 0, rankTr: rankIn(s.rich.tr, worthTo),
    };
  }
  s.yearStart = yearSnapshot(s);
}

/** Nakit uzun süre eksideyse alacaklılar varlıklara el koyar */
function stepDistress(s: GameState) {
  if (s.cash >= 0) {
    s.distressDays = 0;
    return;
  }
  const interest = (-s.cash * (s.macro.rate + OVERDRAFT_RATE_EXTRA)) / DAYS_PER_YEAR;
  s.cash -= interest;
  s.month.interest += interest;
  s.distressDays += 1;
  if (s.distressDays === 1) addNews(s, { title: 'Kasa eksiye düştü', body: `${DISTRESS_LIMIT} gün içinde kapatılmazsa haciz gelir.`, tone: 'kotu', kind: 'sirket' });
  if (s.distressDays < DISTRESS_LIMIT) return;

  s.distressDays = 0;
  for (const id of Object.keys(s.luxuries) as LuxuryId[]) {
    if (s.cash >= 0) break;
    s.cash += luxuryPrice(s, id) * LUXURIES[id].keep * 0.8;
    delete s.luxuries[id];
    addNews(s, { title: `Haciz: ${LUXURIES[id].name} satıldı`, body: 'Alacaklılar önce kişisel varlıklara el koydu.', tone: 'kotu', kind: 'sirket' });
  }
  if (s.deposit > 0 && s.cash < 0) {
    s.cash += s.deposit;
    s.deposit = 0;
  }
  for (const id of ASSET_IDS) {
    if (s.cash >= 0) break;
    if (!s.positions[id]) continue;
    s.cash += positionValue(s, id) * 0.92;
    delete s.positions[id];
    addNews(s, { title: `Haciz: ${ASSETS[id].name} satıldı`, body: 'Alacaklılar yatırımınıza el koydu.', tone: 'kotu', kind: 'sirket' });
  }
  while (s.cash < 0 && s.firms.length > 0) {
    const worst = [...s.firms].sort((a, b) => a.profitEma - b.profitEma)[0];
    s.cash += firmValue(s, worst) * worst.ownership * 0.6;
    s.firms = s.firms.filter((f) => f !== worst);
    addNews(s, { title: `Haciz: ${worst.name} satıldı`, body: 'Şirket değerinin çok altında elden çıkarıldı.', tone: 'kotu', kind: 'sirket' });
  }
  if (s.firms.length === 0 && s.cash - s.loan < setupCost('mobilya', 0, s.macro.cpi) * 0.3) s.bankrupt = true;
}

function maybeChoice(s: GameState) {
  if (s.tutorial !== null || s.day < s.nextChoiceDay || s.firms.length === 0) return;
  s.nextChoiceDay = s.day + 32 + Math.floor(rand(s) * 36);
  const f = pick(s, s.firms);
  const pool = CHOICES.filter((c) => c.when?.(s, f) ?? true);
  if (pool.length === 0) return;
  const c = pick(s, pool);
  s.pending = { id: c.id, firmId: c.needsFirm ? f.id : null, amount: c.amount(s, f) };
}

/** Oyunu bir gün ilerletir. Girdi değişmez; yeni durum döner. */
export function advanceDay(prev: GameState): GameState {
  if (prev.bankrupt || prev.pending || prev.yearReport) return prev;
  const s = draftOf(prev);
  s.month = { ...s.month };
  s.today = emptyToday();
  s.day += 1;
  stepEconomy(s);
  stepCompanies(s);
  for (const f of s.firms) {
    if (s.day % 15 === 0) managerWork(s, f);
    stepFirm(s, f);
  }

  if (s.loan > 0) {
    const i = (s.loan * loanRate(s)) / DAYS_PER_YEAR;
    s.cash -= i;
    s.month.interest += i;
    s.today.profit -= i;
  }
  s.today.cost = s.today.revenue - s.today.profit;
  if (s.deposit > 0) s.deposit *= 1 + depositRate(s) / DAYS_PER_YEAR;

  for (const v of s.ventures.filter((x) => x.day <= s.day)) {
    s.cash += v.amount * v.mult;
    addNews(s, v.mult === 0
      ? { title: `${v.name} battı`, body: `${tl(v.amount)} uçtu gitti.`, tone: 'kotu', kind: 'sirket' }
      : { title: `${v.name} kazandırdı`, body: `${tl(v.amount)} yatırım ${tl(v.amount * v.mult)} olarak döndü.`, tone: 'iyi', kind: 'sirket' });
  }
  s.ventures = s.ventures.filter((x) => x.day > s.day);

  if (s.day % 30 === 0) closeMonth(s);
  if (s.day % DAYS_PER_YEAR === 0) closeYear(s);
  stepDistress(s);
  s.dayHist = [...s.dayHist, { day: s.day, revenue: Math.round(s.today.revenue), profit: Math.round(s.today.profit), net: Math.round(netWorth(s)) }].slice(-60);
  if (!s.bankrupt) maybeChoice(s);
  return withGoals(s);
}

/** Yeni ulaşılan hedefleri işaretler */
export function withGoals(s: GameState): GameState {
  const reached = GOALS.filter((g) => !s.goals.includes(g.id) && g.done(s));
  return reached.length ? { ...s, goals: [...s.goals, ...reached.map((g) => g.id)] } : s;
}

/* ---------------------------------------------------------------- Hamleler */

export type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });
const NO_CASH = 'Kasada yeterli nakit yok.';

function withFirm(prev: GameState, id: string, fn: (s: GameState, f: Firm) => string | Result): Result {
  const s = draftOf(prev);
  const f = s.firms.find((x) => x.id === id);
  if (!f) return fail('Şirket bulunamadı.');
  const r = fn(s, f);
  return typeof r === 'string' ? { ok: true, state: s, message: r } : r;
}

export function openFirm(prev: GameState, sector: SectorId, name: string): Result {
  if (prev.firms.some((f) => f.sector === sector)) return fail('Bu sektörde zaten bir şirketiniz var.');
  const price = setupCost(sector, 0, prev.macro.cpi);
  if (prev.cash < price) return fail(NO_CASH);
  const s = draftOf(prev);
  s.cash -= price;
  const clean = name.trim() || SECTORS[sector].stages[0];
  s.firms.push(newFirm(s, sector, clean));
  addNews(s, { title: `${clean} açıldı`, body: `${SECTORS[sector].name} sektörüne ${tl(price)} yatırımla girildi.`, tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${clean} kapılarını açtı.` };
}

export type FirmTuning = Partial<Pick<Firm, 'price' | 'wage' | 'staffing' | 'marketing'>>;
export const TUNING_RANGE = { price: [0.7, 1.5], wage: [0.8, 1.5], staffing: [0.25, 1], marketing: [0, 4] } as const;
export const tuneFirm = (prev: GameState, id: string, patch: FirmTuning): Result =>
  withFirm(prev, id, (_s, f) => {
    for (const k of Object.keys(patch) as (keyof FirmTuning)[]) {
      const [lo, hi] = TUNING_RANGE[k];
      f[k] = clamp(Math.round((patch[k] ?? f[k]) * 100) / 100, lo, hi);
    }
    return '';
  });

export const upgradeFirm = (prev: GameState, id: string, up: UpgradeId): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.up[up] >= maxLevel(f.stage)) return fail('Bu aşamada en üst kademedesiniz. Önce şirketi büyütün.');
    const price = upgradeCost(f, up, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.up[up] += 1;
    return `${UPGRADES[up].name} ${f.up[up]}. kademeye çıktı.`;
  });

export const growFirm = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    const next = STAGES[f.stage + 1];
    if (!next) return fail('Şirket zaten son aşamada.');
    if (f.quality < next.minQuality) return fail(`Bu aşama için kalite en az ${next.minQuality} olmalı.`);
    const price = stageUpCost(f, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.stage += 1;
    f.brand *= 0.8;
    f.stock = 0;
    // Çekirdek kadro açılışta hazır gelir, gerisi zamanla işe alınır
    f.workers = Math.max(f.workers, Math.round(workersNeeded(f) * f.staffing * 0.6));
    for (const c of Object.keys(f.exports) as CountryId[]) f.exports[c] = (f.exports[c] ?? 0) * 0.6;
    const label = SECTORS[f.sector].stages[f.stage];
    addNews(s, { title: `${f.name} artık ${label.toLocaleLowerCase('tr-TR')}`, body: `${tl(price)} yatırımla ${next.label.toLocaleLowerCase('tr-TR')} ölçeğine geçildi.`, tone: 'iyi', kind: 'sirket' });
    return `${f.name} büyüdü: ${label}.`;
  });

export const enterCountry = (prev: GameState, id: string, c: CountryId): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.stage < Math.max(EXPORT_STAGE, COUNTRIES[c].minStage)) return fail(`Önce “${SECTORS[f.sector].stages[Math.max(EXPORT_STAGE, COUNTRIES[c].minStage)]}” aşamasına ulaşın.`);
    if (f.exports[c]) return fail('Bu pazardasınız.');
    if (f.quality < COUNTRIES[c].minQuality) return fail(`Bu pazar en az ${COUNTRIES[c].minQuality} kalite istiyor.`);
    const price = exportEntryCost(f, c, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.exports[c] = 5;
    addNews(s, { title: `${f.name} ${COUNTRIES[c].name} pazarına girdi`, body: SECTORS[f.sector].abroad.first, tone: 'iyi', kind: 'sirket' });
    return `${COUNTRIES[c].name} pazarı açıldı.`;
  });

export const growStore = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    const next = STORE_SIZES[f.store + 1];
    const { shop } = SECTORS[f.sector];
    if (!next) return fail(`${shop} zaten en büyük boyda.`);
    const price = storeUpCost(f, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.store += 1;
    f.brand = Math.min(100, f.brand + 2);
    addNews(s, { title: `${f.name} mağazasını büyüttü`, body: `${shop} artık ${next.label.toLocaleLowerCase('tr-TR')} boyda. Yatırım: ${tl(price)}.`, tone: 'iyi', kind: 'sirket' });
    return `${shop} büyüdü: ${next.label}.`;
  });

export const openBranch = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.store < 1) return fail('Şube açmak için önce merkezi “Orta” boya büyütün.');
    if (f.branches >= maxBranches(f)) return fail('Bu ölçekte şube sınırına ulaştınız. Mağazayı ya da şirketi büyütün.');
    const price = branchCost(f, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.branches += 1;
    if (f.branches === 1 || f.branches % 5 === 0) {
      addNews(s, { title: f.branches === 1 ? `${f.name} ilk şubesini açtı` : `${f.name} ${f.branches} şubeye ulaştı`, body: 'Tabela artık başka semtlerde de yanıyor.', tone: 'iyi', kind: 'sirket' });
    }
    return `${f.branches}. şube açıldı.`;
  });

export const closeBranch = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.branches < 1) return fail('Kapatılacak şube yok.');
    const back = branchRefund(f, s.macro.cpi);
    s.cash += back;
    f.branches -= 1;
    return `Bir şube devredildi, ${tl(back)} geri döndü.`;
  });

export const startCampaign = (prev: GameState, id: string, campaign: CampaignId): Result =>
  withFirm(prev, id, (s, f) => {
    const c = CAMPAIGNS[campaign];
    if (f.campaign) return fail(`Önce “${CAMPAIGNS[f.campaign.id].name}” bitsin.`);
    const wait = campaignWait(s, f, campaign);
    if (wait > 0) return fail(`Bu kampanya ${wait} gün sonra yeniden açılabilir.`);
    const price = campaignCost(f, campaign, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.campaign = { id: campaign, until: s.day + c.days };
    f.cooldowns[campaign] = s.day + c.days + c.cooldown;
    f.brand = clamp(f.brand + c.brand, 0, 100);
    f.morale = clamp(f.morale + c.morale, 5, 100);
    return `${c.name} başladı: ${c.days} gün sürecek.`;
  });

export const sellFirm = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    const gain = firmValue(s, f) * f.ownership * 0.95;
    s.cash += gain;
    s.month.profit += f.monthProfit;
    s.firms = s.firms.filter((x) => x !== f);
    addNews(s, { title: `${f.name} satıldı`, body: `${tl(gain)} bedelle el değiştirdi.`, tone: 'notr', kind: 'sirket' });
    return `${f.name} ${tl(gain)} karşılığında satıldı.`;
  });

export const MIN_OWNERSHIP = 0.51;
export const IPO_SHARE = 0.15;
export const goPublic = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.stage < IPO_STAGE) return fail(`Halka arz için “${SECTORS[f.sector].stages[IPO_STAGE]}” aşaması gerekir.`);
    if (f.ownership - IPO_SHARE < MIN_OWNERSHIP) return fail('Çoğunluk hissesini kaybetmemek için daha fazla pay satamazsınız.');
    const gain = firmValue(s, f) * IPO_SHARE * (s.macro.mood > 1.03 ? 1.12 : s.macro.mood < 0.9 ? 0.75 : 0.97);
    f.ownership = Math.round((f.ownership - IPO_SHARE) * 100) / 100;
    s.cash += gain;
    addNews(s, { title: `${f.name} payları borsada`, body: `%${IPO_SHARE * 100} pay ${tl(gain)} karşılığında halka satıldı.`, tone: 'iyi', kind: 'sirket' });
    return `Halka arzdan ${tl(gain)} geldi.`;
  });

export function buyAsset(prev: GameState, id: AssetId, amount: number): Result {
  if (!(amount >= 1)) return fail('Tutar girin.');
  if (amount > prev.cash) return fail(NO_CASH);
  if (prev.assets[id].delistedUntil !== null) return fail('Bu hisse işlem görmüyor.');
  const s = draftOf(prev);
  const old = s.positions[id] ?? { qty: 0, cost: 0 };
  s.cash -= amount;
  s.positions[id] = { qty: old.qty + (amount * (1 - COMMISSION)) / priceTry(s, id), cost: old.cost + amount };
  return { ok: true, state: s, message: `${tl(amount)} tutarında ${ASSETS[id].name} alındı.` };
}

export function sellAsset(prev: GameState, id: AssetId, share: number): Result {
  const old = prev.positions[id];
  if (!old) return fail('Elinizde yok.');
  const part = clamp(share, 0, 1);
  const s = draftOf(prev);
  const gain = old.qty * part * priceTry(s, id) * (1 - COMMISSION);
  s.cash += gain;
  if (part >= 0.999) delete s.positions[id];
  else s.positions[id] = { qty: old.qty * (1 - part), cost: old.cost * (1 - part) };
  const pl = gain - old.cost * part;
  s.stats.trades += 1;
  s.stats.tradeProfit += pl;
  return { ok: true, state: s, message: `Satıldı: ${tl(gain)} (${pl >= 0 ? 'kâr' : 'zarar'} ${tl(Math.abs(pl))}).` };
}

export function borrow(prev: GameState, amount: number): Result {
  if (!(amount >= 1)) return fail('Tutar girin.');
  if (prev.loan + amount > creditLimit(prev) + 1) return fail('Banka bu kadar kredi vermiyor.');
  const s = { ...prev, loan: prev.loan + amount, cash: prev.cash + amount };
  return { ok: true, state: s, message: `${tl(amount)} kredi kullanıldı (yıllık ${pct(loanRate(s))}).` };
}
export function repay(prev: GameState, amount: number): Result {
  const x = Math.min(amount, prev.loan, Math.max(0, prev.cash));
  if (!(x > 0)) return fail(prev.loan > 0 ? NO_CASH : 'Borcunuz yok.');
  const loan = prev.loan - x;
  return { ok: true, state: { ...prev, loan: loan < 1 ? 0 : loan, cash: prev.cash - x }, message: `${tl(x)} borç kapatıldı.` };
}
export function deposit(prev: GameState, amount: number): Result {
  const x = Math.min(amount, prev.cash);
  if (!(x >= 1)) return fail(NO_CASH);
  return { ok: true, state: { ...prev, cash: prev.cash - x, deposit: prev.deposit + x }, message: `${tl(x)} mevduata yatırıldı.` };
}
export function withdraw(prev: GameState, amount: number): Result {
  const x = Math.min(amount, prev.deposit);
  if (!(x > 0)) return fail('Mevduatınız yok.');
  const rest = prev.deposit - x;
  return { ok: true, state: { ...prev, cash: prev.cash + x, deposit: rest < 1 ? 0 : rest }, message: `${tl(x)} kasaya döndü.` };
}

export function answerChoice(prev: GameState, option: number): Result {
  const p = prev.pending;
  const c = CHOICES.find((x) => x.id === p?.id);
  if (!p || !c || !c.options[option]) return fail('Bekleyen karar yok.');
  const s = draftOf(prev);
  s.pending = null;
  s.stats.decisions += 1;
  const f = s.firms.find((x) => x.id === p.firmId) ?? s.firms[0];
  const message = c.options[option].run(s, f, p.amount);
  addNews(s, { title: c.title(f), body: message, tone: 'notr', kind: 'sirket' });
  return { ok: true, state: s, message };
}

export const closeYearReport = (prev: GameState): Result =>
  prev.yearReport ? { ok: true, state: { ...prev, yearReport: null }, message: '' } : fail('Açık rapor yok.');

export const hireManager = (prev: GameState, id: string, skill: ManagerSkill): Result =>
  withFirm(prev, id, (s, f) => {
    const m = managerCandidates(s, f).find((x) => x.skill === skill);
    if (!m) return fail('Aday bulunamadı.');
    if (f.manager?.name === m.name) return fail(`${m.name} zaten görevde.`);
    const fee = managerCost(f, m, s.macro.cpi);
    if (s.cash < fee) return fail(NO_CASH);
    s.cash -= fee;
    f.manager = m;
    addNews(s, { title: `${m.name}, ${f.name} genel müdürü oldu`, body: `Uzmanlığı: ${SKILLS[m.skill].name.toLocaleLowerCase('tr-TR')}.`, tone: 'iyi', kind: 'sirket' });
    return `${m.name} işe başladı.`;
  });

export const fireManager = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (!f.manager) return fail('Genel müdür yok.');
    const pay = managerCost(f, f.manager, s.macro.cpi);
    s.cash -= pay;
    const { name } = f.manager;
    f.manager = null;
    return `${name} ayrıldı, ${tl(pay)} tazminat ödendi.`;
  });

export const setManagerAuto = (prev: GameState, id: string, auto: boolean): Result =>
  withFirm(prev, id, (_s, f) => {
    if (!f.manager) return fail('Genel müdür yok.');
    f.manager = { ...f.manager, auto };
    return auto ? 'Fiyat, kadro ve reklam artık müdürde.' : 'Kararlar yeniden sizde.';
  });

export function buyLuxury(prev: GameState, id: LuxuryId): Result {
  if (prev.luxuries[id] !== undefined) return fail('Buna zaten sahipsiniz.');
  const price = luxuryPrice(prev, id);
  if (prev.cash < price) return fail(NO_CASH);
  const s = draftOf(prev);
  s.cash -= price;
  s.luxuries[id] = s.day;
  return { ok: true, state: s, message: `${LUXURIES[id].name} sizin. Hayırlı olsun!` };
}
export function sellLuxury(prev: GameState, id: LuxuryId): Result {
  if (prev.luxuries[id] === undefined) return fail('Elinizde yok.');
  const s = draftOf(prev);
  const gain = luxuryPrice(s, id) * LUXURIES[id].keep;
  s.cash += gain;
  delete s.luxuries[id];
  return { ok: true, state: s, message: `${LUXURIES[id].name} ${tl(gain)} bedelle satıldı.` };
}

/** Öğreticinin adımını değiştirir; null öğreticiyi kapatır */
export function setTutorial(prev: GameState, step: number | null): GameState {
  // Rehber bitince ilk karar kartı hemen kapıyı çalmasın
  return { ...prev, tutorial: step, nextChoiceDay: step === null ? Math.max(prev.nextChoiceDay, prev.day + 15) : prev.nextChoiceDay };
}

/** 0.2.0'a kadar otomotiv parça satardı (₺1.250, günde 12); şimdi araç satıyor. Ciro aynı kalır, adet ölçeklenir. */
const OLD_CAR_UNIT = 1250 / 7500;

function fromV1(old: GameState): GameState {
  const s: GameState = {
    ...old,
    firms: old.firms.map((f) => ({ ...f, manager: null, last: { ...f.last, management: 0 } })),
    luxuries: {}, yearReport: null, tutorial: null,
    worthHist: old.ledger.map((m) => m.netWorth / old.macro.fx),
    stats: {
      ...emptyStats(),
      revenue: old.ledger.reduce((n, m) => n + m.revenue, 0),
      exportRevenue: old.ledger.reduce((n, m) => n + m.exportRevenue, 0),
      profit: old.ledger.reduce((n, m) => n + m.profit, 0),
      tax: old.ledger.reduce((n, m) => n + m.tax, 0),
      interest: old.ledger.reduce((n, m) => n + m.interest, 0),
    },
  };
  s.rivals = makeRivals({ rng: old.rng }); // oyunun rastgelelik akışına dokunulmaz
  return s;
}

function fromV2(old: GameState): GameState {
  const r = { rng: old.rng ^ 0x5eed };
  const fresh = makeRivals(r);
  return {
    ...old,
    firms: old.firms.map((f) => {
      const k = f.sector === 'otomotiv' ? OLD_CAR_UNIT : 1;
      const { last } = f;
      return {
        ...f, store: 0, branches: 0, days: [], campaign: null, cooldowns: {}, stock: f.stock * k,
        last: { ...last, produced: last.produced * k, sold: last.sold * k, demand: last.demand * k, capacity: last.capacity * k },
      };
    }),
    sectorIdx: Object.fromEntries(SECTOR_IDS.map((id) => [id, old.sectorIdx[id] ?? 1])) as GameState['sectorIdx'],
    rivals: Object.fromEntries(SECTOR_IDS.map((id) => [id, old.rivals[id] ?? fresh[id]])) as GameState['rivals'],
    rich: renameRich(r, old.rich),
    today: emptyToday(), dayHist: [],
  };
}

/** Piyasa genişledi: yeni yatırım araçları bugünkü fiyat düzeyinden, uydurma bir geçmişle eklenir */
function fromV3(old: GameState): GameState {
  const s: GameState = { ...old, companies: {}, stories: [], assets: { ...old.assets } };
  const r = { rng: old.rng ^ 0x51f7 };
  for (const id of ASSET_IDS) {
    if (s.assets[id]) continue;
    const now = trend(s, id);
    const hist = [now];
    for (let i = 0; i < 120; i++) hist.unshift(hist[0] * Math.exp((normal(r) * ASSETS[id].vol) / Math.sqrt(DAYS_PER_YEAR)));
    s.assets[id] = { price: now, hist: hist.map((x) => Number(x.toPrecision(6))), delistedUntil: null };
  }
  s.companies = makeCompanies({ ...s, rng: r.rng });
  return s;
}

/** Eski sürüm kayıtlarını bugünkü yapıya taşır; tanınmayan ya da bozuk kayıtta null döner */
export function migrate(raw: unknown): GameState | null {
  const old = raw as GameState | null;
  if (!old || typeof old !== 'object' || !Array.isArray(old.firms) || !old.macro) return null;
  if (![1, 2, 3, SAVE_VERSION].includes(old.version)) return null;
  try {
    let s = old;
    if (old.version < 2) s = fromV1(s);
    if (old.version < 3) s = fromV2(s);
    if (old.version < 4) s = { ...fromV3(s), version: SAVE_VERSION };
    if (old.version < 2) {
      s.stats.peakUsd = Math.max(netWorthUsd(s), ...s.worthHist);
      s.yearStart = yearSnapshot(s);
    }
    // Eksik ya da bozuk alan burada ortaya çıkar: kayıt bir gün ilerletilebiliyorsa sağlamdır
    const probe = advanceDay({ ...s, bankrupt: false, pending: null, yearReport: null });
    const lists = [s.news, s.stories, s.ledger, s.goals, s.worthHist, s.rich.tr, s.rich.world];
    return Number.isFinite(netWorth(probe)) && lists.every(Array.isArray) ? s : null;
  } catch {
    return null;
  }
}
