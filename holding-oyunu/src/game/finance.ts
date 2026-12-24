import { addNews } from './economy';
import { num, pct, tl } from './format';
import { clamp } from './rng';
import type { FinanceCo, FinancePolicy, GameState } from './types';
import { netWorthUsd } from './wealth';

/* Kendi finans şirketin: halka tüketici kredisi verir. Ödeyenin faizi kâr, ödemeyenin borcu zarardır. */

export const FINANCE_UNLOCK_USD = 3e9;
export const POLICIES: Record<FinancePolicy, { name: string; note: string; pd: number; reach: number }> = {
  siki: { name: 'Sıkı', note: 'Yalnız geliri sağlam olana verir. Az müşteri, az batık.', pd: 0.004, reach: 0.45 },
  dengeli: { name: 'Dengeli', note: 'Makul risk, makul büyüme.', pd: 0.01, reach: 1 },
  gevsek: { name: 'Gevşek', note: 'Kapıdan giren kredi alır. Hızlı büyür, krizde çok can yakar.', pd: 0.026, reach: 1.7 },
};
export const RATE_ADD = [0, 0.4] as const;
export const LEVERAGES = [0, 1, 2, 4] as const;
/** Kişi başı ortalama kredi (₺) */
export const loanSize = (s: GameState) => 80_000 * s.macro.cpi;
export const people = (s: GameState, amount: number) => Math.round(amount / loanSize(s));
export const minCapital = (s: GameState) => 5e7 * s.macro.fx;
export const customerRate = (s: GameState, c: FinanceCo) => s.macro.rate + 0.06 + c.rateAdd;
/** Ayda ödemeyi aksatanların oranı; durgunlukta ve yüksek faizde artar */
export const defaultRate = (s: GameState, c: FinanceCo) => POLICIES[c.policy].pd * clamp(3 - 2 * s.macro.mood, 0.6, 2.4) * (1 + c.rateAdd * 2.5);
export const financeValue = (s: { finance: FinanceCo | null }) => (s.finance ? s.finance.cash + s.finance.book + s.finance.late * 0.6 + s.finance.legal * 0.35 - s.finance.funds : 0);
export const canOpenFinance = (s: GameState) => !s.finance && netWorthUsd(s) >= FINANCE_UNLOCK_USD;

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });
const NONE = 'Finans şirketin yok.';

export function openFinance(prev: GameState, name: string, capital: number): Result {
  if (!canOpenFinance(prev)) return fail('Lisans için $3 milyar net servet gerekir.');
  if (!(capital >= minCapital(prev))) return fail(`En az ${tl(minCapital(prev))} sermaye gerekir.`);
  if (prev.cash < capital) return fail('Kasada yeterli nakit yok.');
  const clean = name.trim() || `${prev.holdingName} Finans`;
  const finance: FinanceCo = {
    name: clean, since: prev.day, cash: capital, funds: 0, leverage: 0, book: 0, late: 0, legal: 0, rateAdd: 0.1, policy: 'dengeli', rep: 50, auto: false,
    called: -99, served: 0, repaid: 0, lost: 0, hist: [], last: null,
  };
  const s = { ...prev, cash: prev.cash - capital, finance };
  addNews(s, { title: `${clean} lisansını aldı`, body: 'Artık kredi çeken değil, kredi veren taraftasın.', tone: 'iyi', kind: 'zirve' });
  return { ok: true, state: s, message: `${clean} kapılarını açtı.` };
}
const change = (prev: GameState, patch: Partial<FinanceCo>, message = '', cash = 0): Result =>
  prev.finance ? { ok: true, state: { ...prev, cash: prev.cash + cash, finance: { ...prev.finance, ...patch } }, message } : fail(NONE);

export const tuneFinance = (prev: GameState, patch: Partial<Pick<FinanceCo, 'rateAdd' | 'policy' | 'leverage' | 'auto'>>): Result =>
  change(prev, patch.rateAdd === undefined ? patch : { ...patch, rateAdd: clamp(Math.round(patch.rateAdd * 100) / 100, ...RATE_ADD) });
export function addCapital(prev: GameState, amount: number): Result {
  if (!prev.finance) return fail(NONE);
  if (!(amount >= 1) || prev.cash < amount) return fail('Kasada yeterli nakit yok.');
  return change(prev, { cash: prev.finance.cash + amount }, `${tl(amount)} sermaye eklendi.`, -amount);
}
/** Mevduat sahibinin parası çekilemez: yalnız özkaynağın boşta duran kısmı alınır */
export const freeCapital = (s: GameState) => (s.finance ? Math.max(0, Math.min(s.finance.cash - s.finance.funds * 0.1, financeValue(s) - minCapital(s) * 0.5)) : 0);
export function takeCapital(prev: GameState, amount: number): Result {
  if (!prev.finance) return fail(NONE);
  const x = Math.min(amount, freeCapital(prev));
  if (!(x >= 1)) return fail('Şirketin yasal sınırın üstünde boş nakdi yok.');
  return change(prev, { cash: prev.finance.cash - x }, `${tl(x)} holding kasasına geçti.`, x);
}
export const callCost = (c: FinanceCo) => c.late * 0.004;
/** Gecikenleri arar: ayda bir */
export function callLate(prev: GameState): Result {
  const c = prev.finance;
  if (!c || c.late < 1) return fail('Geciken müşteri yok.');
  if (prev.day - c.called < 30) return fail('Bu ay arandılar. Fazla ısrar müşteri kaçırır.');
  const paid = c.late * 0.3;
  return change(prev, { late: c.late - paid, cash: c.cash + paid - callCost(c), called: prev.day }, `${num(people(prev, paid))} kişi ödemesini yaptı.`);
}
/** Borcu yeniden taksitlendirir: bir kısmı silinir, çoğu yeniden ödemeye başlar */
export function restructure(prev: GameState): Result {
  const c = prev.finance;
  if (!c || c.late < 1) return fail('Geciken müşteri yok.');
  const moved = c.late * 0.6;
  return change(prev, { late: c.late - moved, book: c.book + moved * 0.8, lost: c.lost + moved * 0.2, rep: Math.min(100, c.rep + 2) }, `${num(people(prev, moved))} kişinin borcu yeniden taksitlendi. Faturası: ${tl(moved * 0.2)} silindi.`);
}
export function enforce(prev: GameState): Result {
  const c = prev.finance;
  if (!c || c.late < 1) return fail('Geciken müşteri yok.');
  return change(prev, { late: 0, legal: c.legal + c.late, cash: c.cash - c.late * 0.04, rep: Math.max(0, c.rep - 3) }, `${num(people(prev, c.late))} kişi için icra başladı. Sonuç aylar sürer.`);
}
export function closeFinance(prev: GameState): Result {
  if (!prev.finance) return fail(NONE);
  const got = financeValue(prev) * 0.9;
  return { ok: true, state: { ...prev, cash: prev.cash + got, finance: null }, message: `${prev.finance.name} ${tl(got)} bedelle devredildi.` };
}

/** Ay sonu: krediler ödenir, gecikir, batar; vergi öncesi kârı döner */
export function stepFinance(s: GameState): number {
  const old = s.finance;
  if (!old) return 0;
  const c = { ...old };
  const crisis = s.macro.regime === 'kriz';
  const paidBack = c.book / 14;
  const interest = (c.book * customerRate(s, c)) / 12;
  const newLate = Math.min(c.book - paidBack, c.book * defaultRate(s, c));
  const cured = c.late * 0.2;
  const gaveUp = c.late * 0.12;
  const settled = c.legal * 0.12;
  const recovered = settled * (crisis ? 0.38 : 0.55);
  const loss = gaveUp + settled - recovered;
  const fundCost = (c.funds * (s.macro.rate + (c.rep < 40 ? 0.03 : 0))) / 12;
  const cost = (c.book * 0.025) / 12 + 2e6 * s.macro.cpi;
  c.book += -paidBack - newLate;
  c.late += newLate - cured - gaveUp;
  c.legal -= settled;
  c.cash += paidBack + interest + cured + recovered - fundCost - cost;
  // Mevduat: güven varsa hedefe akar, krizde güveni düşük şirketten kaçar
  const goal = Math.max(0, financeValue({ finance: c })) * c.leverage;
  const run = crisis && c.rep < 45;
  const flow = run ? -c.funds * 0.35 : (goal - c.funds) * (goal > c.funds ? 0.18 * (0.4 + c.rep / 80) : 0.3);
  c.funds += flow;
  c.cash += flow;
  if (run && old.funds > 0) addNews(s, { title: `${c.name} önünde kuyruk var`, body: 'Krizden korkan mevduat sahipleri parasını çekiyor. Sermaye eklemek güveni tazeler.', tone: 'kotu', kind: 'sirket' });
  const market = 6e6 * loanSize(s) * (0.25 + c.rep / 100) * Math.exp(-5 * c.rateAdd) * POLICIES[c.policy].reach * s.macro.mood;
  const lent = clamp((market - c.book) * 0.22, 0, Math.max(0, c.cash - c.funds * 0.12));
  c.cash -= lent;
  c.book += lent;
  if (c.auto && c.late > 0) {
    // Avukat bürosu yalnız iki aydan eski dosyaları alır
    const files = c.late * 0.4;
    c.late -= files;
    c.legal += files;
    c.cash -= files * 0.04;
    c.rep -= 1;
  }
  const lateShare = c.late / Math.max(1, c.book + c.late);
  c.rep = clamp(c.rep + (55 + (0.15 - c.rateAdd) * 80 - lateShare * 150 - c.rep) * 0.06, 0, 100);
  c.served += lent;
  c.repaid += paidBack + cured;
  c.lost += loss;
  const profit = interest - fundCost - cost - loss;
  c.hist = [...c.hist, profit].slice(-24);
  c.last = { lent, paid: paidBack + cured, late: newLate, recovered, loss, interest, fundCost, cost };
  if (c.cash < 0) {
    addNews(s, { title: `${c.name} kasası boşaldı`, body: `${tl(-c.cash)} açığı holding kapattı.`, tone: 'kotu', kind: 'sirket' });
    s.cash += c.cash;
    c.cash = 0;
  }
  s.finance = c;
  if (financeValue(s) < 0) {
    addNews(s, { title: `${c.name} lisansını kaybetti`, body: `Batan krediler sermayeyi yedi. Mevduat sahiplerinin ${tl(-financeValue(s))} alacağını holding ödedi.`, tone: 'kotu', kind: 'sirket' });
    s.cash += financeValue(s);
    s.finance = null;
  }
  return profit;
}
export const financeNote = (s: GameState, c: FinanceCo) => {
  const share = c.late / Math.max(1, c.book + c.late);
  return share > 0.12 ? { bad: true, text: `Geciken krediler ${pct(share, 0)}. Ara, yapılandır ya da icra başlat.` } : c.cash > c.book && c.book > 0 ? { bad: false, text: 'Kasada boş para var. Faizi düşürürsen daha çok kişi gelir.' } : { bad: false, text: 'Tahsilat yolunda.' };
};
