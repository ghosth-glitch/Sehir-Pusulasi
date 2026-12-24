import { addNews } from './economy';
import { pct, tl } from './format';
import { BANKS, depAdd, loanAdd } from './banks';
import { baseLoanRate, creditLimit, debtOf, netWorthUsd } from './wealth';
import type { BankId, GameState } from './types';

/* Vadeli hesap ve sabit taksitli kredi: oranlar dönemin faizine göre kurulur, sonra değişmez.
   Faiz düşecekse uzun vadeye bağlanan, yükselecekse bekleyen kazanır. */

export const TERM_DAYS = [30, 90, 180, 360] as const;
export const CREDIT_MONTHS = [12, 24, 36] as const;
export const EARLY_FEE = 0.02;

/** Vadeli hesabın yıllık net getirisi (stopaj düşülmüş) */
export function termRate(s: GameState, days: number, bank: BankId = s.bank): number {
  const long = Math.log(days / 30) / Math.log(12); // 0 = 30 gün, 1 = 360 gün
  // Kriz ve durgunlukta banka uzun vadeye az verir: faizin ineceğini bekler
  const curve = { genisleme: 0.005 + 0.025 * long, normal: 0.01 + 0.005 * long, durgunluk: 0.015 - 0.035 * long, kriz: 0.035 - 0.075 * long }[s.macro.regime];
  // Hiçbir banka, kredi verdiğinden fazlasını mevduata ödemez
  return Math.max(0.01, Math.min(s.macro.rate + 0.01, (s.macro.rate - 0.02 + curve + depAdd(s, bank)) * 0.85));
}
/** Sabit kredinin yıllık faizi: belirsizliğin bedeli değişken krediden biraz yüksektir */
export const creditRate = (s: GameState, months: number, bank: BankId = s.bank) =>
  Math.max(s.macro.rate + 0.02, baseLoanRate(s) + 0.015 + months * 0.0005 + (s.macro.regime === 'kriz' ? 0.05 : 0) + loanAdd(s, bank));
/** Bankanın kapıyı kapatma nedeni; müşteri kabul ediyorsa null */
export const bankLock = (s: GameState, id: BankId): string | null =>
  s.score < BANKS[id].minScore ? `Kredi notu ${BANKS[id].minScore} ister` : netWorthUsd(s) < BANKS[id].minUsd ? '$20 milyon servet ister' : null;
export const owedTo = (s: GameState, id: BankId) => s.credits.reduce((n, c) => n + ((c.bank ?? 'kule') === id ? c.left : 0), 0) + (s.bank === id ? s.loan : 0);
/** Bankanın vereceği en çok ek kredi */
export const bankRoom = (s: GameState, id: BankId) => (bankLock(s, id) ? 0 : Math.max(0, Math.min(creditLimit(s) - debtOf(s), creditLimit(s) * BANKS[id].share - owedTo(s, id))));
export function instalment(amount: number, yearly: number, months: number): number {
  const r = yearly / 12;
  return (amount * r) / (1 - Math.pow(1 + r, -months));
}

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

/** Esnek kredi ve günlük hesabın durduğu bankayı değiştirir */
export function setHomeBank(prev: GameState, id: BankId): Result {
  const lock = bankLock(prev, id);
  if (lock) return fail(`${BANKS[id].name}: ${lock}.`);
  if (prev.loan > 0) return fail('Önce ana bankadaki esnek borcunu kapat.');
  return { ok: true, state: { ...prev, bank: id }, message: `Ana bankan artık ${BANKS[id].name}.` };
}
/** Ay sonu: düzenli ödeme notu yükseltir, eksi kasa ve aşırı borç düşürür */
export function stepScore(s: GameState) {
  const limit = creditLimit(s);
  const load = limit > 0 ? debtOf(s) / limit : debtOf(s) > 0 ? 2 : 0;
  const move = s.cash < 0 ? -70 : load > 0.9 ? -25 : debtOf(s) > 0 ? 16 : 3;
  s.score = Math.max(0, Math.min(1900, Math.round(s.score + move * (move > 0 ? 1 - s.score / 2100 : 1))));
}

export function openTerm(prev: GameState, amount: number, days: number, bank: BankId = prev.bank): Result {
  const x = Math.min(amount, prev.cash);
  if (!(x >= 1)) return fail('Kasada yeterli nakit yok.');
  if (prev.terms.length >= 6) return fail('En çok altı vadeli hesap açabilirsin.');
  const lock = bankLock(prev, bank);
  if (lock) return fail(`${BANKS[bank].name}: ${lock}.`);
  const rate = termRate(prev, days, bank);
  return { ok: true, state: { ...prev, cash: prev.cash - x, terms: [...prev.terms, { bank, amount: x, rate, days, until: prev.day + days }] }, message: `${tl(x)} ${days} gün için ${pct(rate)} faize bağlandı.` };
}
export function breakTerm(prev: GameState, index: number): Result {
  const t = prev.terms[index];
  if (!t) return fail('Hesap bulunamadı.');
  return { ok: true, state: { ...prev, cash: prev.cash + t.amount, terms: prev.terms.filter((_, i) => i !== index) }, message: 'Vade bozuldu: ana para döndü, faiz yandı.' };
}
export function takeCredit(prev: GameState, amount: number, months: number, bank: BankId = prev.bank): Result {
  if (!(amount >= 1)) return fail('Tutar girin.');
  const lock = bankLock(prev, bank);
  if (lock) return fail(`${BANKS[bank].name}: ${lock}.`);
  if (amount > bankRoom(prev, bank) + 1) return fail(`${BANKS[bank].name} bu kadar kredi vermiyor.`);
  if (prev.credits.length >= 5) return fail('Aynı anda en çok beş taksitli kredin olabilir.');
  const rate = creditRate(prev, months, bank);
  const pay = instalment(amount, rate, months);
  return { ok: true, state: { ...prev, cash: prev.cash + amount, credits: [...prev.credits, { bank, left: amount, rate, months, pay }] }, message: `${tl(amount)} kredi: ${months} ay, ayda ${tl(pay)}.` };
}
export function closeCredit(prev: GameState, index: number): Result {
  const c = prev.credits[index];
  if (!c) return fail('Kredi bulunamadı.');
  const due = c.left * (1 + EARLY_FEE);
  if (prev.cash < due) return fail('Kasada yeterli nakit yok.');
  return { ok: true, state: { ...prev, cash: prev.cash - due, credits: prev.credits.filter((_, i) => i !== index) }, message: `Kredi kapandı: ${tl(due)}.` };
}

/** Vadesi dolan hesaplar faiziyle günlük hesaba geçer */
export function stepTerms(s: GameState) {
  for (const t of s.terms.filter((x) => x.until <= s.day)) {
    const gain = (t.amount * t.rate * t.days) / 360;
    s.deposit += t.amount + gain;
    addNews(s, { title: 'Vadeli hesabın doldu', body: `${tl(t.amount)} ana para ve ${tl(gain)} faiz günlük hesabına geçti.`, tone: 'iyi', kind: 'sirket' });
  }
  s.terms = s.terms.filter((x) => x.until > s.day);
}
/** Ay sonu taksitleri */
export function stepCredits(s: GameState) {
  s.credits = s.credits.map((c) => {
    const interest = (c.left * c.rate) / 12;
    const pay = Math.min(c.pay, c.left + interest);
    s.cash -= pay;
    s.month.interest += interest;
    return { ...c, left: c.left + interest - pay, months: c.months - 1 };
  }).filter((c) => c.months > 0 && c.left > 1);
}
