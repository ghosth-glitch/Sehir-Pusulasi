import {
  ASSETS, ASSET_IDS, CAMPAIGNS, COUNTRIES, DAYS_PER_YEAR, EXPORT_STAGE, IPO_STAGE, SECTORS, SECTOR_IDS, STAGES, START_CASH, START_FX, STORE_SIZES, UPGRADES,
} from './data';
import { CHOICES } from './choices';
import { isStale, maintainCost, renewCost, stepCare } from './care';
import { makeCompanies, stepCompanies } from './companies';
import { addNews, nudgeFx, priceTry, stepEconomy, trend } from './economy';
import {
  branchCost, branchRefund, brandTarget, campaignCost, campaignWait, exportEntryCost, firmDay, firmValue, maxBranches, maxLevel, monthlyWage, moraleTarget,
  newFirm, qualityTarget, setupCost, stageUpCost, storeUpCost, upgradeCost, workersNeeded,
} from './firm';
import { pct, tl } from './format';
import { goalReward, GOALS } from './goals';
import { bankRoom, stepCredits, stepScore, stepTerms } from './bank';
import { START_SCORE } from './banks';
import { financeValue, stepFinance } from './finance';
import { fleetMonth, leaseFee, mergeFleet, MODELS, slotsOf, usedSlots, vehiclePrice, vehicleValue } from './fleet';
import { closeSites, siteValue, stepSites } from './sites';
import { stepWorldAd } from './worldAd';
import { approvalOdds, CONTROL, rivalPrice, stakePrice, stepDeals, stepGroup, subValue, takeStake } from './group';
import {
  LUXURIES, luxuryPrice, luxuryUpkeep, makeRivals, managerCandidates, managerCost, managerWork, prestige, SKILLS, stepRivals,
} from './people';
import { makeRich, rankIn, renameRich, stepRich, makeWorld } from './rich';
import { COMMISSION } from './market';
import { runOrders } from './orders';
import { newDesk, closeDesk, stepDesk } from './desk';
import { stepCoin } from './coin';
import { futuresValue, stepFutures } from './futures';
import { seizeFund, stepFund } from './fund';
import { closeNations, fillNations, seizeNations, stepNations } from './nations';
import { stepWhales } from './whale';
import { clamp, normal, pick, rand } from './rng';
import { candidates, firePay, hireFee, interviewFee, stepCrew, stepTeam } from './staff';
import { debtOf, depositRate, livingCost, loanRate, netWorth, netWorthUsd, positionValue } from './wealth';
import type { AssetId, AssetState, CampaignId, CountryId, Firm, GameState, LuxuryId, ManagerSkill, SectorId, StaffRole, SubPlan, UpgradeId, VehicleId } from './types';
import { campaignOf, WORDING } from './wording';

export const SAVE_VERSION = 6;
export { COMMISSION };
export { addLimit, buyAsset, cancelLimit, sellAsset, setOrder, setBuyPlan } from './orders';
const CORPORATE_TAX = 0.25;
/** Genç girişimci istisnası: ilk yıl ayda bu kadar kazanç vergisizdir */
export const START_TAX_FREE = 250_000;
const OVERDRAFT_RATE_EXTRA = 0.25;
export const DISTRESS_LIMIT = 90;

const emptyToday = (): GameState['today'] => ({ revenue: 0, cost: 0, profit: 0, sold: 0, customers: 0 });
const emptyStats = (): GameState['stats'] => ({ revenue: 0, exportRevenue: 0, profit: 0, tax: 0, interest: 0, decisions: 0, trades: 0, tradeProfit: 0, peakUsd: 0 });

const yearSnapshot = (s: GameState): GameState['yearStart'] => ({
  worthUsd: netWorthUsd(s), cpi: s.macro.cpi,
  prices: Object.fromEntries(ASSET_IDS.map((id) => [id, priceTry(s, id)])),
});

/** Yatırım ekranlarının boş hâli */
const tradeDesk = (): Pick<GameState, 'push' | 'ops' | 'probe' | 'limits' | 'plans' | 'fills' | 'futures' | 'desk' | 'coin' | 'coinRest' | 'watch'> => ({
  push: {}, ops: [], probe: { cases: [], banUntil: 0 }, limits: [], plans: [], fills: [], futures: [], desk: newDesk(), coin: null, coinRest: 0, watch: [],
});
/** Kur geçmişini, son günü `end` olacak biçimde bandın içine taşır */
const bandHist = (hist: number[], end: number) => {
  const last = hist[hist.length - 1] ?? end;
  return hist.map((x) => Number(nudgeFx(end, Math.log(x / last) * 12).toPrecision(6)));
};

export function createGame(playerName: string, holdingName: string, seed: number): GameState {
  const s = {
    version: SAVE_VERSION, rng: seed | 0, day: 0, playerName, holdingName,
    cash: START_CASH, loan: 0, deposit: 0, terms: [], credits: [], group: [], deals: [], saga: null, lastSaga: null, sagaRest: 0, firms: [], positions: {},
    macro: { regime: 'normal', mood: 1, inflation: 0.18, rate: 0.22, fx: START_FX, par: START_FX, fxHist: [], cpi: 1, usCpi: 1, shipping: 1 },
    assets: Object.fromEntries(
      ASSET_IDS.map((id): [AssetId, AssetState] => [id, { price: ASSETS[id].base, hist: [ASSETS[id].base] }]),
    ),
    sectorIdx: Object.fromEntries(SECTOR_IDS.map((id) => [id, 1])),
    impacts: [], rumors: [], ventures: [], news: [], newsSeq: 0, companies: {}, stories: [], pending: null, nextChoiceDay: 45,
    rich: { tr: [], world: [] }, bestRank: { tr: null, world: null },
    bank: 'kule', score: START_SCORE, finance: null, sites: [], roof: null, roofAsk: 0,
    month: { revenue: 0, exportRevenue: 0, profit: 0, interest: 0 }, today: emptyToday(), dayHist: [],
    taxLoss: 0, ledger: [], goals: [], distressDays: 0, bankrupt: false, copperPeak: 'bitti',
    luxuries: {}, worthHist: [], stats: emptyStats(), yearReport: null, tutorial: 0, ...tradeDesk(),
  } as unknown as GameState;
  for (const id of SECTOR_IDS) s.sectorIdx[id] = 0.93 + rand(s) * 0.14;
  s.rich = makeRich(s);
  s.rivals = makeRivals(s);
  // Oyuncu gelmeden önce piyasanın 120 günlük bir geçmişi olsun; makro düzey sıfırlanır.
  const macro = { ...s.macro };
  for (let i = 0; i < 120; i++) stepEconomy(s);
  for (const id of ASSET_IDS) {
    // Küçük kripto geçmişte eriyip gider; oyun açılırken yeni çıkmış fiyatındadır
    const k = ASSETS[id].meme ? ASSETS[id].base / s.assets[id].price : ASSETS[id].currency === 'USD' ? 1 / s.macro.usCpi : 1 / s.macro.cpi;
    s.assets[id] = { ...s.assets[id], heat: 0, price: s.assets[id].price * k, hist: s.assets[id].hist.map((x) => x * k) };
  }
  s.macro = { ...macro, regime: 'normal', fxHist: bandHist(s.macro.fxHist, START_FX) };
  s.push = {};
  s.impacts = [];
  s.rumors = [];
  s.saga = null;
  s.lastSaga = null;
  s.sagaRest = 0;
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
  firms: s.firms.map((f) => ({ ...f, up: { ...f.up }, exports: { ...f.exports }, cooldowns: { ...f.cooldowns }, team: [...f.team] })),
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

  const extra = stepCrew(s, f);
  s.cash -= extra;
  profit -= extra;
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
  f.quality += (qualityTarget(f, s.day) - f.quality) * 0.02;
  f.brand += (brandTarget(f, prestige(s)) - f.brand) * 0.008;
  for (const c of Object.keys(f.exports) as CountryId[]) {
    const goal = f.quality >= COUNTRIES[c].minQuality ? clamp(55 + (f.quality - COUNTRIES[c].minQuality) * 2, 0, 100) : 12;
    f.exports[c] = Math.max(1, (f.exports[c] ?? 1) + (goal - (f.exports[c] ?? 1)) * 0.012);
  }
  if (f.closedDays > 0) f.closedDays -= 1;
  if (f.fleet.length > 0) {
    const m = fleetMonth(s, f);
    s.cash += m.profit / 30;
    f.monthProfit += m.profit / 30;
    s.month.revenue += m.revenue / 30;
    s.today.revenue += m.revenue / 30;
    s.today.profit += m.profit / 30;
  }
  if (f.cheer > 0) f.cheer -= 1;
  if (f.slump > 0) f.slump -= 1;
  else if (f.cheer === 0 && s.tutorial === null && s.day - f.foundedDay > 200 && rand(s) < 1 / 800) {
    f.slump = 60;
    f.morale = Math.max(5, f.morale - 12);
    addNews(s, { title: `${f.name} ekibinde motivasyon düştü`, body: 'İşler yavaşladı. Kendi hâline bırakırsan iki ay sürer; ikramiye havayı hemen değiştirir.', tone: 'kotu', kind: 'sirket' });
  }
  const repair = stepCare(s, f);
  s.cash -= repair;
  f.monthProfit -= repair;
  s.today.profit -= repair;
  if (f.boost) f.boost = f.boost.days > 1 ? { ...f.boost, days: f.boost.days - 1 } : null;
  if (f.campaign && s.day >= f.campaign.until) f.campaign = null;
}

function closeMonth(s: GameState) {
  stepCredits(s);
  const side = closeSites(s) + stepFinance(s) + closeDesk(s) + closeNations(s);
  s.month.profit += side;
  let taxable = side - s.month.interest;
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
    stepTeam(s, f);
    f.met = [];
  }
  // Geçmiş zarar, vergiye tabi kârdan düşülür
  const afterLoss = taxable - s.taxLoss;
  // Genç girişimci istisnası: ilk yıl küçük kazançtan vergi alınmaz
  const free = s.day <= DAYS_PER_YEAR ? START_TAX_FREE * s.macro.cpi : 0;
  const tax = Math.max(0, afterLoss - free) * CORPORATE_TAX;
  s.taxLoss = Math.max(0, -afterLoss);
  s.cash -= tax;
  s.cash -= luxuryUpkeep(s) + livingCost(s);
  stepRich(s);
  stepGroup(s);
  stepScore(s);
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
    if (!from || ASSETS[id].meme) continue;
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
  if (s.terms.length > 0 && s.cash < 0) {
    s.cash += s.terms.reduce((n, t) => n + t.amount, 0);
    s.terms = [];
  }
  if (s.deposit > 0 && s.cash < 0) {
    s.cash += s.deposit;
    s.deposit = 0;
  }
  if (s.cash < 0) {
    s.cash += futuresValue(s);
    s.futures = [];
    s.cash += s.desk.budget;
    s.desk = { ...s.desk, budget: 0, auto: false };
    if (s.cash < 0) seizeFund(s);
    if (s.cash < 0) seizeNations(s);
  }
  for (const id of ASSET_IDS) {
    if (s.cash >= 0) break;
    if (!s.positions[id]) continue;
    s.cash += positionValue(s, id) * 0.92;
    delete s.positions[id];
    addNews(s, { title: `Haciz: ${ASSETS[id].name} satıldı`, body: 'Alacaklılar yatırımınıza el koydu.', tone: 'kotu', kind: 'sirket' });
  }
  for (const x of [...s.group].sort((a, b) => a.worth * a.share - b.worth * b.share)) {
    if (s.cash >= 0) break;
    s.cash += subValue(s, x) * 0.85;
    s.group = s.group.filter((y) => y !== x);
    addNews(s, { title: `Haciz: ${x.name} payı satıldı`, body: 'Alacaklılar grup şirketine el koydu.', tone: 'kotu', kind: 'sirket' });
  }
  for (const x of s.sites) {
    if (s.cash >= 0) break;
    s.cash += siteValue(s, x) * 0.7;
    s.sites = s.sites.filter((y) => y !== x);
    addNews(s, { title: `Haciz: ${x.name} satıldı`, body: 'Alacaklılar siteyi devretti.', tone: 'kotu', kind: 'sirket' });
  }
  if (s.cash < 0 && s.finance) {
    s.cash += financeValue(s) * 0.8;
    addNews(s, { title: `Haciz: ${s.finance.name} devredildi`, body: 'Finans şirketin alacaklılara geçti.', tone: 'kotu', kind: 'sirket' });
    s.finance = null;
  }
  while (s.cash < 0 && s.firms.length > 0) {
    const worst = [...s.firms].sort((a, b) => a.profitEma - b.profitEma)[0];
    s.cash += firmValue(s, worst) * worst.ownership * 0.6;
    s.firms = s.firms.filter((f) => f !== worst);
    addNews(s, { title: `Haciz: ${worst.name} satıldı`, body: 'Şirket değerinin çok altında elden çıkarıldı.', tone: 'kotu', kind: 'sirket' });
  }
  if (s.firms.length === 0 && s.cash - debtOf(s) < setupCost('mobilya', 0, s.macro.cpi) * 0.3) s.bankrupt = true;
}

/** Yeni yılda asgari ücret artar: çok geride kalan maaşlar yasal sınıra çekilir */
function newYearWages(s: GameState) {
  const low = s.firms.filter((f) => f.wage < 0.9);
  for (const f of low) f.wage = 0.9;
  addNews(s, { title: 'Asgari ücret arttı', body: low.length ? `${low.map((f) => f.name).join(', ')} maaşları yasal sınıra çekildi.` : 'Maaşların zaten sınırın üstünde; bordron değişmedi.', tone: 'notr', kind: 'ekonomi' });
}

/** Birbirinden farklı işlerin sayısı */
export const businesses = (s: GameState) => s.firms.length + s.sites.length + (s.finance ? 1 : 0) + s.group.filter((x) => x.share >= CONTROL).length;
export const ROOF_AT = 3;
export const roofCost = (s: GameState) => 400_000 * s.macro.cpi;

function maybeChoice(s: GameState) {
  if (s.tutorial === null && s.roof === null && s.day >= s.roofAsk && s.firms.length > 0 && businesses(s) >= ROOF_AT) {
    s.roofAsk = s.day + 180;
    s.pending = { id: 'cati', firmId: null, amount: roofCost(s) };
    return;
  }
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
  stepWhales(s);
  runOrders(s, prev);
  stepFutures(s);
  stepDesk(s);
  stepFund(s);
  stepNations(s);
  stepCoin(s);
  if (s.day % DAYS_PER_YEAR === 0) newYearWages(s);
  for (const f of s.firms) {
    if (s.day % 15 === 0) managerWork(s, f);
    stepFirm(s, f);
  }

  stepSites(s);
  stepWorldAd(s);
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
  stepTerms(s);
  stepDeals(s);

  if (s.day % 30 === 0) closeMonth(s);
  if (s.day % DAYS_PER_YEAR === 0) closeYear(s);
  stepDistress(s);
  s.dayHist = [...s.dayHist, { day: s.day, revenue: Math.round(s.today.revenue), profit: Math.round(s.today.profit), net: Math.round(netWorth(s)) }].slice(-60);
  if (!s.bankrupt) maybeChoice(s);
  return withGoals(s);
}

/** Yeni ulaşılan hedefleri işaretler, desteğini kasaya koyar */
export function withGoals(s: GameState): GameState {
  const reached = GOALS.filter((g) => !s.goals.includes(g.id) && g.done(s));
  if (!reached.length) return s;
  const next = { ...s, goals: [...s.goals, ...reached.map((g) => g.id)], news: [...s.news] };
  for (const g of reached) {
    const gift = goalReward(g, s.macro.cpi);
    if (gift <= 0) continue;
    next.cash += gift;
    addNews(next, { title: `Girişimci desteği: ${tl(gift)}`, body: `“${g.title}” hedefi tamamlandı. Destek ödemesi kasaya geçti.`, tone: 'iyi', kind: 'sirket' });
  }
  return next;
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
    if (patch.price !== undefined) f.priceGoal = f.price;
    if (patch.wage !== undefined) f.wageGoal = f.wage;
    return '';
  });

/** Enflasyonla geride kalan etiketi ve bordroyu oyuncunun seçtiği düzeye geri getirir */
export const relabel = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (_s, f) => {
    if (!isStale(f)) return fail('Fiyat ve maaşlar güncel.');
    f.price = Math.max(f.price, f.priceGoal);
    f.wage = Math.max(f.wage, f.wageGoal);
    return 'Fiyatlar ve maaşlar güncellendi.';
  });

export const maintainFirm = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.cond > 95) return fail('Tesis yeni bakımdan çıktı.');
    const price = maintainCost(f, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.cond = 100;
    return WORDING[f.sector].maintained;
  });

export const renewProducts = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.fresh > 95) return fail(SECTORS[f.sector].service ? 'Hizmet zaten yeni.' : 'Ürünler zaten yeni.');
    const price = renewCost(f, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.fresh = 100;
    return WORDING[f.sector].renew[3];
  });

const NO_CANDIDATE = 'Bu aday artık başvuru listesinde değil.';
const candidateOf = (s: GameState, f: Firm, id: string) => candidates(s, f, id.split('-')[0] as StaffRole).find((c) => c.id === id);
export const interview = (prev: GameState, id: string, who: string): Result =>
  withFirm(prev, id, (s, f) => {
    const c = candidateOf(s, f, who);
    if (!c) return fail(NO_CANDIDATE);
    if (f.met.includes(who)) return fail(`${c.name} ile görüştün.`);
    const price = interviewFee(f, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.met = [...f.met, who];
    return '';
  });

export const hireStaff = (prev: GameState, id: string, who: string): Result =>
  withFirm(prev, id, (s, f) => {
    const c = candidateOf(s, f, who);
    if (!c) return fail(NO_CANDIDATE);
    if (f.team.some((x) => x.role === c.role)) return fail('Bu koltuk dolu. Önce mevcut elemanla yolları ayır.');
    const price = hireFee(f, c, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.team = [...f.team, { ...c, since: s.day, loyalty: 55, known: f.met.includes(who) }];
    return `${c.name} işe başladı.`;
  });

export const fireStaff = (prev: GameState, id: string, who: string): Result =>
  withFirm(prev, id, (s, f) => {
    const x = f.team.find((e) => e.id === who);
    if (!x) return fail('Çalışan bulunamadı.');
    const pay = firePay(s, f, x);
    s.cash -= pay;
    f.team = f.team.filter((e) => e !== x);
    f.morale = clamp(f.morale - (x.trait === 'huysuz' ? -3 : 3), 5, 100);
    return `${x.name} ayrıldı, ${tl(pay)} tazminat ödendi.`;
  });

export const upgradeFirm = (prev: GameState, id: string, up: UpgradeId): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.up[up] >= maxLevel(f.stage)) return fail('Bu aşamada en üst kademedesiniz. Önce şirketi büyütün.');
    const price = upgradeCost(f, up, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.up[up] += 1;
    if (up === 'arge') f.fresh = Math.min(100, f.fresh + 25);
    if (up === 'makine') f.cond = Math.min(100, f.cond + 25);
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
    const before = f.workers;
    f.workers = Math.max(before, Math.round(workersNeeded(f) * f.staffing * 0.6));
    f.rookies += (f.workers - before) * 0.5;
    f.cond = 100;
    f.fresh = 100;
    for (const c of Object.keys(f.exports) as CountryId[]) f.exports[c] = (f.exports[c] ?? 0) * 0.6;
    const label = SECTORS[f.sector].stages[f.stage];
    addNews(s, { title: `${f.name} artık ${label.toLocaleLowerCase('tr-TR')}`, body: `${tl(price)} yatırımla kapasite yaklaşık ${Math.round(next.mult / STAGES[f.stage - 1].mult)} katına çıktı.`, tone: 'iyi', kind: 'sirket' });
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
    addNews(s, { title: `${f.name} yerini büyüttü`, body: `${shop} artık ${next.label.toLocaleLowerCase('tr-TR')} boyda. Yatırım: ${tl(price)}.`, tone: 'iyi', kind: 'sirket' });
    return `${shop} büyüdü: ${next.label}.`;
  });

export const openBranch = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (f.store < 1) return fail('Şube açmak için önce merkezi “Orta” boya büyütün.');
    if (f.branches >= maxBranches(f)) return fail('Bu ölçekte şube sınırına ulaştınız. Satış yerini ya da şirketi büyütün.');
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
    if (f.campaign) return fail(`Önce “${campaignOf(f.sector, f.campaign.id).name}” bitsin.`);
    const wait = campaignWait(s, f, campaign);
    if (wait > 0) return fail(`Bu kampanya ${wait} gün sonra yeniden açılabilir.`);
    const price = campaignCost(f, campaign, s.macro.cpi);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.campaign = { id: campaign, until: s.day + c.days };
    f.cooldowns[campaign] = s.day + c.days + c.cooldown;
    f.brand = clamp(f.brand + c.brand, 0, 100);
    f.morale = clamp(f.morale + c.morale, 5, 100);
    return `${campaignOf(f.sector, campaign).name} başladı: ${c.days} gün sürecek.`;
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

export function borrow(prev: GameState, amount: number): Result {
  if (!(amount >= 1)) return fail('Tutar girin.');
  if (amount > bankRoom(prev, prev.bank) + 1) return fail('Ana bankan bu kadar kredi vermiyor. Başka bankalara da bak.');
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

/** Türkiye 100 şirketinden ya da kendi sektöründeki rakipten pay alır */
export function buyStake(prev: GameState, name: string, share: number, sector?: SectorId): Result {
  const to = sector ? 1 : share; // sektör rakibi parça parça satılmaz
  const own = prev.group.find((x) => x.name === name);
  const rival = sector ? prev.rivals[sector].find((r) => r.name === name && r.goneUntil === null) : undefined;
  const listed = prev.rich.tr.find((r) => r.name === name);
  if (own && own.share >= to) return fail('Bu paya zaten sahipsin.');
  if (prev.deals.length > 0 && to >= CONTROL) return fail('Önce kurulda bekleyen satın alma sonuçlansın.');
  let target: { name: string; field: string; worth: number };
  let price: number;
  if (sector) {
    if (!rival) return fail('Bu rakip satılık değil.');
    if (!prev.firms.some((f) => f.sector === sector)) return fail('Önce bu sektörde bir işletme kur.');
    price = rivalPrice(prev, sector, rival);
    target = { name, field: SECTORS[sector].name, worth: price / 1.2 / prev.macro.fx };
  } else {
    const found = own ?? listed;
    if (!found) return fail('Şirket bulunamadı.');
    target = { name, field: found.field, worth: found.worth };
    price = stakePrice(prev, target, to);
  }
  if (prev.cash < price) return fail(NO_CASH);
  const s = draftOf(prev);
  s.cash -= price;
  const deal = { ...target, share: to, price, ...(sector ? { sector } : {}) };
  if (to < CONTROL) {
    takeStake(s, deal);
    addNews(s, { title: `${s.holdingName}, ${name} ortağı oldu`, body: `%${Math.round(to * 100)} pay için ${tl(price)} ödendi.`, tone: 'iyi', kind: 'zirve' });
    return { ok: true, state: s, message: `${name} ortağısın: %${Math.round(to * 100)}.` };
  }
  const due = s.day + 20 + Math.floor(rand(s) * 25);
  s.deals = [...s.deals, { ...deal, due }];
  addNews(s, { title: `${s.holdingName}, ${name} için teklif verdi`, body: `Bedel bloke edildi. Rekabet Kurulu kararı bekleniyor; onay olasılığı ${pct(approvalOdds(s, target.field), 0)}.`, tone: 'notr', kind: 'zirve' });
  return { ok: true, state: s, message: `Teklif kurulda. Karar ${due - s.day} gün içinde.` };
}
export function sellStake(prev: GameState, id: string): Result {
  const x = prev.group.find((g) => g.id === id);
  if (!x) return fail('Şirket bulunamadı.');
  if (prev.deals.some((d) => d.name === x.name)) return fail('Bu şirket için kurul kararı bekleniyor.');
  const s = draftOf(prev);
  const got = subValue(s, x);
  s.cash += got;
  s.group = s.group.filter((g) => g !== x);
  if (x.share >= 1 && x.worth > s.rich.tr[s.rich.tr.length - 1].worth) {
    s.rich = { ...s.rich, tr: [...s.rich.tr.slice(0, -1), { name: x.name, field: x.field, worth: x.worth }].sort((a, b) => b.worth - a.worth) };
  }
  addNews(s, { title: `${x.name} payı satıldı`, body: `${tl(got)} kasaya girdi.`, tone: 'notr', kind: 'zirve' });
  return { ok: true, state: s, message: `${x.name} payı ${tl(got)} bedelle satıldı.` };
}
export function setPlan(prev: GameState, id: string, plan: SubPlan): Result {
  const x = prev.group.find((g) => g.id === id);
  if (!x || x.share < CONTROL) return fail('Strateji için yönetim payı gerekir.');
  return { ok: true, state: { ...prev, group: prev.group.map((g) => (g === x ? { ...g, plan } : g)) }, message: '' };
}

export const BONUS_LIMIT = 2;
export const bonusCost = (s: GameState, f: Firm) => f.workers * monthlyWage(f, s.macro.cpi) * 0.5;
export const bonusesLeft = (s: { day: number }, f: Firm) => BONUS_LIMIT - f.bonuses.filter((d) => s.day - d < 360).length;
/** Yılda en çok iki kez: moral hemen yükselir, motivasyon düşüşü biter */
export const giveBonus = (prev: GameState, id: string): Result =>
  withFirm(prev, id, (s, f) => {
    if (bonusesLeft(s, f) <= 0) return fail('Bir yılda en çok iki ikramiye. Sık verilirse maaş sanılır.');
    const price = bonusCost(s, f);
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.monthProfit -= price;
    f.bonuses = [...f.bonuses, s.day].slice(-BONUS_LIMIT);
    f.slump = 0;
    f.cheer = 75;
    f.morale = Math.min(100, f.morale + 18);
    f.team = f.team.map((x) => ({ ...x, loyalty: Math.min(95, x.loyalty + 10) }));
    return `${tl(price)} ikramiye dağıtıldı. Atölyede ıslık sesleri var.`;
  });

export const buyVehicles = (prev: GameState, id: string, model: VehicleId, n: number, leased: boolean): Result =>
  withFirm(prev, id, (s, f) => {
    const M = MODELS[model];
    if (f.sector !== 'lojistik') return fail('Araç filosu taşımacılık şirketinde kurulur.');
    if (f.stage < M.minStage) return fail(`Önce “${SECTORS.lojistik.stages[M.minStage]}” aşamasına ulaş.`);
    if (!(n >= 1) || usedSlots(f, M.kind) + n > slotsOf(f, M.kind)) return fail(M.kind === 'kara' ? 'Garajda yer yok. Şirket büyüdükçe yer açılır.' : 'Hangarda yer yok.');
    const price = (leased ? leaseFee(s, model) * 2 : vehiclePrice(s, model)) * n;
    if (s.cash < price) return fail(NO_CASH);
    s.cash -= price;
    f.fleet = mergeFleet(f.fleet, { model, n, leased, born: s.day });
    if (M.kind === 'hava' && !prev.firms.some((x) => x.fleet.some((v) => MODELS[v.model].kind === 'hava'))) addNews(s, { title: `${f.name} ilk uçağını uçurdu`, body: `${M.name} pistten kalktı: ${M.tons} ton kapasite.`, tone: 'iyi', kind: 'sirket' });
    return `${n} ${M.name} ${leased ? 'kiralandı' : 'filoya katıldı'}.`;
  });
export const dropVehicles = (prev: GameState, id: string, model: VehicleId, n: number, leased: boolean): Result =>
  withFirm(prev, id, (s, f) => {
    const v = f.fleet.find((x) => x.model === model && x.leased === leased);
    if (!v || !(n >= 1) || v.n < n) return fail('Filoda bu kadar araç yok.');
    const got = leased ? 0 : (vehicleValue(s, v) * n) / v.n;
    s.cash += got;
    f.fleet = f.fleet.flatMap((x) => (x !== v ? [x] : v.n > n ? [{ ...v, n: v.n - n }] : []));
    return leased ? `${n} araç kiracıya geri verildi.` : `${n} araç ${tl(got)} bedelle satıldı.`;
  });

/** Çatı holdinge geçiş: ortak satın alma ve toplu yönetim */
export function raiseRoof(prev: GameState): Result {
  if (prev.roof !== null) return fail('Zaten çatı holdingsin.');
  if (businesses(prev) < ROOF_AT) return fail(`Önce ${ROOF_AT} farklı işin olsun.`);
  const price = roofCost(prev);
  if (prev.cash < price) return fail(NO_CASH);
  const s = draftOf(prev);
  s.cash -= price;
  s.roof = s.day;
  addNews(s, { title: `${s.holdingName} çatı holding oldu`, body: 'Bütün işler tek merkezden yönetiliyor; ortak satın alma girdileri ucuzlattı.', tone: 'iyi', kind: 'zirve' });
  return { ok: true, state: s, message: 'Artık çatı holdingsin. Yönetim merkezi ana sayfada.' };
}
/** Bir hamleyi uygun olan bütün işletmelere uygular */
export function forAllFirms(prev: GameState, move: (s: GameState, id: string) => Result, done: string): Result {
  if (prev.roof === null) return fail('Toplu yönetim çatı holdinge geçince açılır.');
  let s = prev;
  let n = 0;
  for (const { id } of prev.firms) {
    const r = move(s, id);
    if (!r.ok) continue;
    s = r.state;
    n += 1;
  }
  return n ? { ok: true, state: s, message: `${n} işletmede ${done}` } : fail('Şu an buna ihtiyacı ya da bütçesi olan işletme yok.');
}

export function answerChoice(prev: GameState, option: number): Result {
  const p = prev.pending;
  const c = CHOICES.find((x) => x.id === p?.id);
  if (!p || !c || !c.options[option]) return fail('Bekleyen karar yok.');
  const s = draftOf(prev);
  s.pending = null;
  s.stats.decisions += 1;
  const f = s.firms.find((x) => x.id === p.firmId) ?? s.firms[0];
  const title = c.title(f, prev);
  const message = c.options[option].run(s, f, p.amount, p.ref);
  addNews(s, { title, body: message, tone: 'notr', kind: 'sirket' });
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
function addAssets(s: GameState, r: { rng: number }) {
  s.assets = { ...s.assets };
  for (const id of ASSET_IDS) {
    if (s.assets[id]) continue;
    const now = trend(s, id);
    const hist = [now];
    for (let i = 0; i < 120; i++) hist.unshift(hist[0] * Math.exp((normal(r) * ASSETS[id].vol) / Math.sqrt(DAYS_PER_YEAR)));
    s.assets[id] = { price: now, hist: hist.map((x) => Number(x.toPrecision(6))) };
  }
}
function fromV3(old: GameState): GameState {
  const s: GameState = { ...old, companies: {}, stories: [] };
  const r = { rng: old.rng ^ 0x51f7 };
  addAssets(s, r);
  s.companies = makeCompanies({ ...s, rng: r.rng });
  return s;
}

/** İşletmeler bakımlı, ekipleri deneyimli sayılarak başlar; oyuncu hazırlıksız yakalanmaz */
function fromV4(old: GameState): GameState {
  const s: GameState = {
    ...old, terms: [], credits: [], group: [], deals: [], saga: null, lastSaga: null, sagaRest: old.day + 60,
    bank: 'kule', score: START_SCORE, finance: null, sites: [], roof: null, roofAsk: 0, rich: { ...old.rich, world: makeWorld({ rng: old.rng ^ 0x3c1f }) },
    firms: old.firms.map((f) => ({ ...f, rookies: 0, team: [], met: [], cond: 100, fresh: 100, priceGoal: f.price, wageGoal: f.wage, bonuses: [], cheer: 0, slump: 0, fleet: [] })),
  };
  addAssets(s, { rng: old.rng ^ 0x4e1d });
  return s;
}

/** Kur banda alındı, batan varlıklar geri döndü, sağlık sektörü ve yatırım masası eklendi.
    Oyuncunun dolar cinsi malı ₺ değerini korur: kur düştüyse adedi, grup şirketinin dolar değeri artar. */
function fromV5(old: GameState): GameState {
  const r = { rng: old.rng ^ 0x2b7d };
  const { fx, cpi, usCpi } = old.macro;
  const fair = (45 * cpi) / usCpi;
  const now = clamp(fx, 46, 54);
  const k = now / fx;
  const fresh = makeRivals(r);
  const { turnover: _gone, ...rest } = old as GameState & { turnover?: unknown };
  const s: GameState = {
    ...rest, ...tradeDesk(),
    macro: { ...old.macro, fx: now, par: fair > 46 && fair < 54 ? 45 : (50 * usCpi) / cpi, fxHist: bandHist(old.macro.fxHist, now) },
    sectorIdx: Object.fromEntries(SECTOR_IDS.map((id) => [id, old.sectorIdx[id] ?? 1])) as GameState['sectorIdx'],
    rivals: Object.fromEntries(SECTOR_IDS.map((id) => [id, old.rivals[id] ?? fresh[id]])) as GameState['rivals'],
    group: old.group.map((x) => ({ ...x, worth: x.worth / k, hist: x.hist.map((h) => h / k) })),
    deals: old.deals.map((x) => ({ ...x, worth: x.worth / k })),
    companies: { ...old.companies },
    positions: {},
  };
  s.assets = {} as GameState['assets'];
  for (const id of ASSET_IDS) {
    const a = old.assets[id];
    if (!a) continue;
    const gone = !(a.price > 0);
    const price = gone ? (ASSETS[id].meme ? ASSETS[id].base * 0.03 : trend(s, id) * 0.5) : a.price;
    s.assets[id] = { price, hist: gone ? [...a.hist.filter((x) => x > 0).slice(-60), Number(price.toPrecision(6))] : a.hist, ...(a.heat !== undefined && !gone ? { heat: a.heat } : {}) };
    const p = old.positions[id];
    const m = ASSETS[id].currency === 'USD' ? 1 / k : 1;
    if (p && !gone) s.positions[id] = { ...p, qty: p.qty * m, ...(p.lockQty ? { lockQty: p.lockQty * m } : {}) };
  }
  addAssets(s, r);
  const books = makeCompanies({ ...s, rng: r.rng });
  for (const id of Object.keys(books) as (keyof typeof books)[]) if (!s.companies[id]?.q.length) s.companies[id] = books[id];
  if (old.yearStart) {
    s.yearStart = {
      ...old.yearStart, worthUsd: old.yearStart.worthUsd / k,
      prices: Object.fromEntries(Object.entries(old.yearStart.prices).map(([id, x]) => [id, x * (ASSETS[id as AssetId]?.currency === 'USD' ? k : 1)])),
    };
  }
  s.worthHist = old.worthHist.map((x) => x / k);
  s.stats = { ...old.stats, peakUsd: old.stats.peakUsd / k };
  s.news = [...old.news];
  if (Math.abs(k - 1) > 0.02) addNews(s, { title: 'Merkez Bankası kuru banda aldı', body: 'Dolar bundan böyle ₺45 ile ₺55 arasında tutulacak. Dolar cinsi yatırımlarının lira değeri korundu.', tone: 'iyi', kind: 'ekonomi' });
  return s;
}

/** Eski sürüm kayıtlarını bugünkü yapıya taşır; tanınmayan ya da bozuk kayıtta null döner */
export function migrate(raw: unknown): GameState | null {
  const old = raw as GameState | null;
  if (!old || typeof old !== 'object' || !Array.isArray(old.firms) || !old.macro) return null;
  if (![1, 2, 3, 4, 5, SAVE_VERSION].includes(old.version)) return null;
  try {
    let s = old;
    if (old.version < 2) s = fromV1(s);
    if (old.version < 3) s = fromV2(s);
    if (old.version < 4) s = fromV3(s);
    if (old.version < 5) s = fromV4(s);
    if (old.version < 6) s = { ...fromV5(s), version: SAVE_VERSION };
    s = fillNations(s);
    if (!s.copperPeak) s = { ...s, copperPeak: 'bekliyor' };
    if (old.version < 2) {
      s.stats.peakUsd = Math.max(netWorthUsd(s), ...s.worthHist);
      s.yearStart = yearSnapshot(s);
    }
    // Eksik ya da bozuk alan burada ortaya çıkar: kayıt bir gün ilerletilebiliyorsa sağlamdır
    const probe = advanceDay({ ...s, bankrupt: false, pending: null, yearReport: null });
    const lists = [s.terms, s.credits, s.sites, s.group, s.deals, s.news, s.stories, s.ledger, s.goals, s.worthHist, s.rich.tr, s.rich.world, s.limits, s.plans, s.fills, s.futures, s.watch, s.ops, s.desk.tips];
    return Number.isFinite(netWorth(probe)) && lists.every(Array.isArray) ? s : null;
  } catch {
    return null;
  }
}
