import { DAYS_PER_MONTH, DAYS_PER_YEAR, START_YEAR } from './data';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const UNITS: [number, string][] = [[1e15, 'katrilyon'], [1e12, 'trilyon'], [1e9, 'milyar'], [1e6, 'milyon']];
const SHORT: [number, string][] = [[1e15, 'Kt'], [1e12, 'Tr'], [1e9, 'Mr'], [1e6, 'Mn']];

/** Hermes'in yerel ayar desteğine bağlı kalmadan Türkçe sayı yazımı (1.234,5) */
export function num(x: number, digits = 0): string {
  const [int, frac] = Math.abs(x).toFixed(digits).split('.');
  const body = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (frac ? `,${frac}` : '');
  return (x < 0 && Number(Math.abs(x).toFixed(digits)) !== 0 ? '−' : '') + body;
}

function scaled(x: number, units: [number, string][]): string {
  const a = Math.abs(x);
  for (const [size, label] of units) {
    if (a >= size) {
      const v = x / size;
      return `${num(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2)} ${label}`;
    }
  }
  return num(x);
}

const withSign = (sign: string, text: string) => (text.startsWith('−') ? `−${sign}${text.slice(1)}` : `${sign}${text}`);
export const tl = (x: number) => withSign('₺', scaled(x, SHORT));
export const usd = (x: number) => withSign('$', scaled(x, SHORT));
export const signedUsd = (x: number) => (x > 0 ? '+' : '') + usd(x);
export const usdLong = (x: number) => withSign('$', scaled(x, UNITS));
export const pct = (x: number, digits = 1) => (x < 0 ? '−' : '') + `%${num(Math.abs(x * 100), digits)}`;
export const signedPct = (x: number, digits = 1) => {
  // Yuvarlanınca sıfır kalan değişim işaretsiz yazılır
  const flat = Math.abs(x) * 100 < 0.5 * 10 ** -digits;
  return flat ? pct(0, digits) : (x > 0 ? '+' : '') + pct(x, digits);
};
export const signedTl = (x: number) => (x > 0 ? '+' : '') + tl(x);
/** Kişi ve kullanıcı sayısı: 1,2 milyon */
export const compact = (x: number) => scaled(Math.round(x), UNITS);
export const price = (x: number) => num(x, x >= 1000 ? 0 : x >= 10 ? 2 : x >= 0.1 ? 3 : x >= 0.001 ? 5 : x >= 1e-5 ? 7 : 9);

export const monthOf = (day: number) => Math.floor((day % DAYS_PER_YEAR) / DAYS_PER_MONTH);
export function date(day: number): string {
  return `${(day % DAYS_PER_MONTH) + 1} ${MONTHS[monthOf(day)]} ${START_YEAR + Math.floor(day / DAYS_PER_YEAR)}`;
}
export const monthLabel = (day: number) => `${MONTHS[monthOf(day)].slice(0, 3)} ${START_YEAR + Math.floor(day / DAYS_PER_YEAR)}`;

const WORDS: [RegExp, number][] = [[/(katrilyon|kt)$/, 1e15], [/(trilyon|tr)$/, 1e12], [/(milyar|mlr|mr|b)$/, 1e9], [/(milyon|mln|mn|m)$/, 1e6], [/(bin|k)$/, 1e3]];
/** Elle yazılan tutarı okur: "2.500.000", "1,5 milyon", "750 bin". Anlaşılmazsa null */
export function parseAmount(text: string): number | null {
  let t = text.trim().toLocaleLowerCase('tr-TR').replace(/[₺$\s]/g, '');
  let k = 1;
  const word = WORDS.find(([re]) => re.test(t));
  if (word) {
    t = t.replace(word[0], '');
    [, k] = word;
  }
  if (!/^\d[\d.,]*$/.test(t)) return null;
  // Nokta binlik ayracıdır; "1.5 milyon" gibi tek noktalı kısa kesirde ondalık sayılır
  const parts = t.split(',');
  if (parts.length > 2) return null;
  const whole = parts.length === 1 && /^\d+\.\d{1,2}$/.test(t) ? t : parts[0].replace(/\./g, '') + (parts[1] ? `.${parts[1]}` : '');
  const x = Number(whole) * k;
  return Number.isFinite(x) ? x : null;
}
/** Yazarken binlikleri ayırır; kesir ve "bin/milyon" sözcüklerine dokunmaz */
export function tidyAmount(text: string): string {
  const t = text.replace(/\.$/, ',').slice(0, 24);
  if (!/^[\d.\s]*$/.test(t)) return t;
  const digits = t.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 18);
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
