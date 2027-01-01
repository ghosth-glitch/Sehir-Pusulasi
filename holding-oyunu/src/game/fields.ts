import type { RightId, RightRun } from './types';

/* Ülkelerden alınan işletmelerin yönetimi: petrol sahası, maden, liman... Saf hesap; hamleler nations.ts içindedir. */

export const TEMPO = [
  { name: 'Yavaş', out: 0.85, wear: 0.7, risk: 0.6 },
  { name: 'Normal', out: 1, wear: 1.6, risk: 1 },
  { name: 'Tam gaz', out: 1.15, wear: 3.5, risk: 1.6 },
] as const;
export const CREWS = [
  { name: 'Az', out: 0.94, pay: 0.62, wear: 1.4, risk: 2 },
  { name: 'Yeterli', out: 1, pay: 1, wear: 1, risk: 1 },
  { name: 'Usta', out: 1.09, pay: 1.47, wear: 0.7, risk: 0.4 },
] as const;
/** Satıştan yöre halkına ayrılan pay; hakkın geri alınma riskini azaltır */
export const SHARES = [
  { name: 'Yok', cut: 0, seize: 1, trust: 0 },
  { name: '%3', cut: 0.03, seize: 0.5, trust: 0.25 },
  { name: '%7', cut: 0.07, seize: 0.25, trust: 0.6 },
] as const;
export const MAX_RUN = 12;
export const MAX_LEVEL = 5;
export const STATE_CUT = 0.3;
/** Donanım bu düzeyin altına inince otomatik bakım devreye girer */
export const AUTO_CARE = 75;

export const WORK: Record<RightId, { art: string; grow: string; grew: string; sale: string; find: string | null; crash: string }> = {
  petrol: { art: 'olay-saha_petrol', grow: 'Yeni kuyu aç', grew: 'Yeni kuyudan petrol geldi.', sale: 'Petrol satışı', find: 'yeni petrol yatağı', crash: 'Kuyuda yangın çıktı' },
  gaz: { art: 'olay-saha_gaz', grow: 'Yeni kuyu aç', grew: 'Yeni kuyudan gaz geldi.', sale: 'Doğalgaz satışı', find: 'yeni gaz yatağı', crash: 'Boru hattı patladı' },
  maden: { art: 'olay-saha_maden', grow: 'Yeni damar aç', grew: 'Yeni damarda çıkarma başladı.', sale: 'Maden satışı', find: 'yeni maden damarı', crash: 'Ocakta göçük oldu' },
  elektrik: { art: 'olay-saha_elektrik', grow: 'Yeni hat çek', grew: 'Yeni hat elektrik taşıyor.', sale: 'Elektrik faturaları', find: null, crash: 'Trafo yandı' },
  otoyol: { art: 'olay-saha_otoyol', grow: 'Yeni yol yap', grew: 'Yeni yol trafiğe açıldı.', sale: 'Geçiş ücretleri', find: null, crash: 'Köprüde çatlak bulundu' },
  telekom: { art: 'olay-saha_telekom', grow: 'Baz istasyonu kur', grew: 'Yeni istasyonlar yayında.', sale: 'Abone gelirleri', find: null, crash: 'Şebeke çöktü' },
  liman: { art: 'olay-saha_liman', grow: 'Yeni rıhtım yap', grew: 'Yeni rıhtım gemi almaya başladı.', sale: 'Liman ücretleri', find: null, crash: 'Rıhtımda vinç devrildi' },
  havayolu: { art: 'olay-saha_havayolu', grow: 'Filoya uçak ekle', grew: 'Yeni uçaklar sefere başladı.', sale: 'Bilet satışı', find: null, crash: 'Uçaklar bakıma çekildi' },
};

export const newRun = (day: number): RightRun => ({ tempo: 1, crew: 1, share: 0, cond: 90, level: 0, gain: 0, auto: true, since: day, hist: [] });
const health = (cond: number) => 0.55 + (0.5 * cond) / 100;
/** Aylık tablo, $. `base` hakkın olağan aylık geliri, `price` emtia fiyatı ve savaşın etkisi. Olağan düzende kâr base × price’ı biraz geçer: işin başında durmanın karşılığı */
export function runBooks(base: number, price: number, r: RightRun) {
  const sales = 2.5 * base * price * TEMPO[r.tempo].out * CREWS[r.crew].out * health(r.cond) * (1 + 0.06 * r.gain);
  const state = sales * STATE_CUT;
  // İş azalınca vardiya da azalır: giderin beşte üçü satışla birlikte iner çıkar
  const slack = 0.4 + 0.6 * price;
  const crew = 0.38 * base * slack * CREWS[r.crew].pay;
  const run = 0.29 * base * slack;
  const folk = sales * SHARES[r.share].cut;
  return { sales, state, crew, run, folk, profit: sales - state - crew - run - folk };
}
/** Yatırım ve donanım hakkın satış değerine de yansır */
export const runWorth = (r?: RightRun) => (r ? (1 + 0.05 * r.gain) * (0.9 + (0.1 * r.cond) / 90) : 1);
export const wearOf = (r: RightRun) => TEMPO[r.tempo].wear * CREWS[r.crew].wear;
export const crashOdds = (r: RightRun) => 0.01 * TEMPO[r.tempo].risk * CREWS[r.crew].risk * (r.cond < 50 ? 2 : 1);
export const seizeRisk = (r?: RightRun) => (r && !r.left ? SHARES[r.share].seize * (r.tempo === 2 ? 1.25 : 1) : 1);

/** Rüşvet: `ratio` verilen paranın istenen hakka oranı, aynı zamanda şansın tabanı */
export const BRIBES = [
  { name: 'Uzun şans', ratio: 0.1, note: 'Az parayla büyük hak dene. Çoğu zaman boşa gider.' },
  { name: 'Dengeli', ratio: 0.25, note: 'Dört denemeden biri tutar gibi.' },
  { name: 'Sağlam', ratio: 0.5, note: 'Doğru kapılar çalınır. İhtimal en yüksek, zarf en kalın.' },
] as const;
