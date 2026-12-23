import type { AssetId, CountryId, Regime, SectorId, UpgradeId } from './types';

export const START_CASH = 750_000;
export const START_FX = 45;
export const DAYS_PER_MONTH = 30;
export const DAYS_PER_YEAR = 360;
export const START_YEAR = 2027;
export const BASE_WAGE = 36_000;

/** Hammadde maliyetinin küresel emtiaya bağlı kısmı; kalan kısım yerli (enflasyonla artar). */
export type MaterialMix = Partial<Record<'petrol' | 'bakir' | 'bugday' | 'usd', number>>;

export interface Sector {
  id: SectorId;
  name: string;
  tagline: string;
  icon: string;
  color: string;
  unit: string;
  /** Birim piyasa fiyatı (₺, başlangıç yılı) */
  price: number;
  /** Dükkân aşamasında günlük kapasite */
  cap: number;
  workers: number;
  wage: number;
  material: number;
  energy: number;
  mix: MaterialMix;
  /** Fiyat esnekliği: yüksekse müşteri zamma daha sert tepki verir */
  elasticity: number;
  /** Ekonomik dalgaya duyarlılık */
  cyclical: number;
  /** Aylık mevsim çarpanları (Ocak → Aralık) */
  season: number[];
  /** Aşama adları */
  stages: string[];
  risk: 'Düşük' | 'Orta' | 'Yüksek';
  note: string;
}

const flat = Array(12).fill(1) as number[];

export const SECTORS: Record<SectorId, Sector> = {
  gida: {
    id: 'gida', name: 'Gıda', tagline: 'Mahalle fırınından bisküvi devine', icon: 'bread-slice', color: '#D9822B',
    unit: 'koli', price: 300, cap: 50, workers: 3, wage: 0.92, material: 0.44, energy: 0.05,
    mix: { bugday: 0.4, petrol: 0.08 }, elasticity: 1.9, cyclical: 0.35,
    season: [1, 1, 1.08, 1.02, 0.98, 0.95, 0.93, 0.95, 1, 1.02, 1.02, 1.05],
    stages: ['Mahalle fırını', 'Unlu mamul imalathanesi', 'Bisküvi fabrikası', 'Entegre gıda tesisi', 'Gıda grubu', 'Küresel gıda devi'],
    risk: 'Düşük', note: 'Krizde bile satılır. Buğday fiyatını takip edin.',
  },
  tekstil: {
    id: 'tekstil', name: 'Tekstil', tagline: 'Terzi dükkânından dünya markasına', icon: 'tshirt-crew', color: '#B23A6B',
    unit: 'parça', price: 500, cap: 30, workers: 4, wage: 0.88, material: 0.4, energy: 0.05,
    mix: { usd: 0.35, petrol: 0.12 }, elasticity: 2.2, cyclical: 0.9,
    season: [0.88, 0.9, 1.05, 1.08, 1.05, 0.98, 0.9, 1, 1.1, 1.08, 1.02, 0.98],
    stages: ['Terzi dükkânı', 'Konfeksiyon atölyesi', 'Tekstil fabrikası', 'Entegre dokuma tesisi', 'Moda grubu', 'Küresel moda markası'],
    risk: 'Orta', note: 'Emek yoğun; ihracatta kur yükselince parlar.',
  },
  mobilya: {
    id: 'mobilya', name: 'Mobilya', tagline: 'Marangozhaneden mobilya zincirine', icon: 'sofa', color: '#8A5A34',
    unit: 'takım', price: 7500, cap: 2, workers: 3, wage: 1, material: 0.42, energy: 0.05,
    mix: { usd: 0.25, petrol: 0.1 }, elasticity: 2.1, cyclical: 1.2,
    season: [0.88, 0.9, 0.98, 1.05, 1.12, 1.12, 1.08, 1.05, 1, 0.96, 0.94, 0.92],
    stages: ['Marangozhane', 'Mobilya atölyesi', 'Mobilya fabrikası', 'Entegre panel tesisi', 'Mobilya grubu', 'Küresel ev markası'],
    risk: 'Orta', note: 'Düğün sezonunda coşar, faiz artınca yavaşlar.',
  },
  elektronik: {
    id: 'elektronik', name: 'Elektronik', tagline: 'Telefon tamircisinden çip tasarımına', icon: 'cellphone', color: '#2F5FD0',
    unit: 'cihaz', price: 1500, cap: 10, workers: 3, wage: 1.15, material: 0.46, energy: 0.03,
    mix: { usd: 0.55, bakir: 0.15 }, elasticity: 2.4, cyclical: 1.1,
    season: [0.92, 0.92, 0.95, 0.96, 0.98, 1, 1, 1.05, 1.08, 1, 1.14, 1],
    stages: ['Telefon tamircisi', 'Aksesuar atölyesi', 'Cihaz fabrikası', 'Elektronik kampüsü', 'Teknoloji grubu', 'Küresel teknoloji devi'],
    risk: 'Yüksek', note: 'İthal parça dolarla gelir. Dolar fırlarsa marj erir.',
  },
  otomotiv: {
    id: 'otomotiv', name: 'Otomotiv', tagline: 'Sanayi sitesinden otomobil markasına', icon: 'car-cog', color: '#C23B2E',
    unit: 'parça', price: 1250, cap: 12, workers: 3, wage: 1.08, material: 0.43, energy: 0.06,
    mix: { bakir: 0.3, petrol: 0.1, usd: 0.1 }, elasticity: 2.0, cyclical: 1.3,
    season: flat,
    stages: ['Oto tamirhanesi', 'Yedek parça atölyesi', 'Yan sanayi fabrikası', 'Motor ve gövde tesisi', 'Otomotiv grubu', 'Küresel otomobil markası'],
    risk: 'Yüksek', note: 'İhracat şampiyonu ama krizi ilk hisseden sektör.',
  },
  kozmetik: {
    id: 'kozmetik', name: 'Kozmetik', tagline: 'Sabun tezgâhından güzellik imparatorluğuna', icon: 'bottle-tonic', color: '#8E4FC2',
    unit: 'kutu', price: 750, cap: 20, workers: 3, wage: 0.98, material: 0.36, energy: 0.03,
    mix: { petrol: 0.2, usd: 0.3 }, elasticity: 2.3, cyclical: 0.7,
    season: [0.95, 1.08, 1.04, 0.98, 1.08, 1, 0.98, 0.96, 0.98, 0.98, 1.06, 1.06],
    stages: ['Sabun tezgâhı', 'Kozmetik atölyesi', 'Kozmetik fabrikası', 'Dermokozmetik tesisi', 'Güzellik grubu', 'Küresel güzellik markası'],
    risk: 'Orta', note: 'Hammaddesi ucuz, her şey marka. Reklamsız olmaz.',
  },
  tarim: {
    id: 'tarim', name: 'Tarım', tagline: 'Bir dönüm seradan gıda ihracatına', icon: 'sprout', color: '#4B8B2B',
    unit: 'kasa', price: 375, cap: 40, workers: 4, wage: 0.85, material: 0.38, energy: 0.07,
    mix: { petrol: 0.35, usd: 0.15 }, elasticity: 1.8, cyclical: 0.25,
    season: [0.88, 0.9, 0.96, 1.04, 1.1, 1.12, 1.1, 1.06, 1.02, 0.98, 0.93, 0.91],
    stages: ['Köy serası', 'Paketleme evi', 'Salça ve konserve fabrikası', 'Entegre tarım tesisi', 'Tarım grubu', 'Küresel tarım devi'],
    risk: 'Düşük', note: 'Talep sabittir; mazot ve gübre petrole bağlıdır.',
  },
  yapi: {
    id: 'yapi', name: 'Yapı malzemesi', tagline: 'Nalburdan çimento devine', icon: 'wall', color: '#5F6B73',
    unit: 'palet', price: 3000, cap: 5, workers: 3, wage: 1, material: 0.42, energy: 0.1,
    mix: { petrol: 0.2, bakir: 0.15 }, elasticity: 1.9, cyclical: 1.4,
    season: [0.8, 0.84, 0.98, 1.08, 1.12, 1.14, 1.12, 1.1, 1.08, 1.02, 0.9, 0.82],
    stages: ['Nalbur', 'Parke taşı atölyesi', 'Seramik fabrikası', 'Çimento tesisi', 'Yapı grubu', 'Küresel yapı devi'],
    risk: 'Yüksek', note: 'İnşaat patlarsa uçar, faiz artarsa çakılır.',
  },
};
export const SECTOR_IDS = Object.keys(SECTORS) as SectorId[];

export interface Stage {
  label: string;
  mult: number;
  workerMult: number;
  /** Kurulum/yükseltme bedeli: bu aşamanın kaç günlük taban cirosu */
  costDays: number;
  /** Aşama büyüdükçe rekabet sertleşir, talep payı daralır */
  reach: number;
  rent: number;
  minQuality: number;
  /** Şirket değerinde yıllık net kâra uygulanan çarpan */
  multiple: number;
}
export const STAGES: Stage[] = [
  { label: 'Dükkân', mult: 1, workerMult: 1, costDays: 26, reach: 1.16, rent: 0.07, minQuality: 0, multiple: 1 },
  { label: 'İmalathane', mult: 5, workerMult: 4.2, costDays: 15, reach: 1.2, rent: 0.06, minQuality: 45, multiple: 2.5 },
  { label: 'Fabrika', mult: 28, workerMult: 20, costDays: 30, reach: 1.1, rent: 0.05, minQuality: 52, multiple: 4.5 },
  { label: 'Entegre tesis', mult: 150, workerMult: 95, costDays: 60, reach: 1.02, rent: 0.045, minQuality: 60, multiple: 7 },
  { label: 'Sanayi grubu', mult: 750, workerMult: 420, costDays: 170, reach: 0.95, rent: 0.04, minQuality: 70, multiple: 9 },
  { label: 'Küresel marka', mult: 3500, workerMult: 1700, costDays: 420, reach: 0.9, rent: 0.035, minQuality: 82, multiple: 11 },
];
export const EXPORT_STAGE = 2;
export const IPO_STAGE = 3;

export const MARKETING = [
  { label: 'Yok', cost: 0, brand: 8 },
  { label: 'Yerel', cost: 0.02, brand: 28 },
  { label: 'Ulusal', cost: 0.045, brand: 50 },
  { label: 'Yoğun', cost: 0.08, brand: 70 },
  { label: 'Agresif', cost: 0.13, brand: 88 },
];

export const UPGRADES: Record<UpgradeId, { name: string; icon: string; desc: string; cost: number }> = {
  makine: { name: 'Makine parkı', icon: 'cog', desc: 'Kapasite +%18, biraz daha fazla işçi ister', cost: 0.18 },
  arge: { name: 'Ar-Ge ve kalite', icon: 'flask', desc: 'Kalite hedefi +5; yeni aşamaların ve ihracatın anahtarı', cost: 0.11 },
  otomasyon: { name: 'Otomasyon', icon: 'robot-industrial', desc: 'İşçi ihtiyacı −%6', cost: 0.12 },
  enerji: { name: 'Güneş enerjisi', icon: 'solar-power', desc: 'Enerji gideri −%8', cost: 0.06 },
};
export const UPGRADE_IDS = Object.keys(UPGRADES) as UpgradeId[];

export interface Country {
  id: CountryId;
  name: string;
  flag: string;
  size: number;
  /** İç piyasaya göre satış fiyatı */
  premium: number;
  tariff: number;
  ship: number;
  minQuality: number;
  minStage: number;
}
export const COUNTRIES: Record<CountryId, Country> = {
  irak: { id: 'irak', name: 'Irak', flag: '🇮🇶', size: 0.14, premium: 1.02, tariff: 0.05, ship: 0.05, minQuality: 45, minStage: 2 },
  balkan: { id: 'balkan', name: 'Bulgaristan', flag: '🇧🇬', size: 0.12, premium: 1.05, tariff: 0, ship: 0.05, minQuality: 52, minStage: 2 },
  kazakistan: { id: 'kazakistan', name: 'Kazakistan', flag: '🇰🇿', size: 0.13, premium: 1.1, tariff: 0.06, ship: 0.09, minQuality: 52, minStage: 2 },
  korfez: { id: 'korfez', name: 'BAE', flag: '🇦🇪', size: 0.16, premium: 1.16, tariff: 0.05, ship: 0.08, minQuality: 60, minStage: 2 },
  almanya: { id: 'almanya', name: 'Almanya', flag: '🇩🇪', size: 0.3, premium: 1.2, tariff: 0, ship: 0.08, minQuality: 66, minStage: 3 },
  ingiltere: { id: 'ingiltere', name: 'Birleşik Krallık', flag: '🇬🇧', size: 0.22, premium: 1.24, tariff: 0.03, ship: 0.1, minQuality: 68, minStage: 3 },
  abd: { id: 'abd', name: 'ABD', flag: '🇺🇸', size: 0.5, premium: 1.36, tariff: 0.15, ship: 0.13, minQuality: 74, minStage: 3 },
  japonya: { id: 'japonya', name: 'Japonya', flag: '🇯🇵', size: 0.26, premium: 1.42, tariff: 0.04, ship: 0.15, minQuality: 82, minStage: 4 },
};
export const COUNTRY_IDS = Object.keys(COUNTRIES) as CountryId[];

export interface Asset {
  id: AssetId;
  name: string;
  icon: string;
  group: 'Emtia' | 'Döviz ve kripto' | 'Borsa';
  currency: 'USD' | 'TRY';
  base: number;
  unit: string;
  quoteUnit: string;
  /** Kotasyon birimindeki satış birimi sayısı (1 ons = 31,1 gram) */
  div: number;
  vol: number;
  drift: number;
  /** Uzun vadeli dengeye yıllık dönüş hızı */
  revert: number;
  risk: number;
  oil: number;
  regime: Record<Regime, number>;
  canFail: boolean;
  note: string;
}
export const ASSETS: Record<AssetId, Asset> = {
  altin: { id: 'altin', name: 'Altın', icon: 'gold', group: 'Emtia', currency: 'USD', base: 4200, unit: 'gram', quoteUnit: 'ons', div: 31.1035, vol: 0.16, drift: 0.02, revert: 0.35, risk: -0.35, oil: 0.05, regime: { genisleme: -0.06, normal: 0.01, durgunluk: 0.1, kriz: 0.32 }, canFail: false, note: 'Kriz sığınağı; ekonomi iyiyken gerileyebilir.' },
  gumus: { id: 'gumus', name: 'Gümüş', icon: 'circle-multiple', group: 'Emtia', currency: 'USD', base: 55, unit: 'gram', quoteUnit: 'ons', div: 31.1035, vol: 0.32, drift: 0.01, revert: 0.45, risk: 0.05, oil: 0.1, regime: { genisleme: 0.06, normal: 0.01, durgunluk: -0.02, kriz: 0.05 }, canFail: false, note: 'Altından oynak, sanayi talebine bağlı.' },
  petrol: { id: 'petrol', name: 'Brent petrol', icon: 'barrel', group: 'Emtia', currency: 'USD', base: 68, unit: 'varil', quoteUnit: 'varil', div: 1, vol: 0.36, drift: 0, revert: 1.6, risk: 0.2, oil: 0.9, regime: { genisleme: 0.18, normal: 0, durgunluk: -0.25, kriz: -0.7 }, canFail: false, note: 'Savaş ve kesintide fırlar, durgunlukta çöker. Giderlerinizi de etkiler.' },
  bakir: { id: 'bakir', name: 'Bakır', icon: 'pipe', group: 'Emtia', currency: 'USD', base: 10500, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.24, drift: 0, revert: 1.0, risk: 0.35, oil: 0.15, regime: { genisleme: 0.2, normal: 0.01, durgunluk: -0.2, kriz: -0.45 }, canFail: false, note: 'Sanayinin nabzı; büyümeyle birlikte yükselir.' },
  bugday: { id: 'bugday', name: 'Buğday', icon: 'barley', group: 'Emtia', currency: 'USD', base: 230, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.28, drift: 0, revert: 1.4, risk: 0, oil: 0.15, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0.1 }, canFail: false, note: 'Kuraklık ve liman haberleriyle oynar.' },
  usd: { id: 'usd', name: 'Dolar', icon: 'currency-usd', group: 'Döviz ve kripto', currency: 'USD', base: 1, unit: 'dolar', quoteUnit: 'dolar', div: 1, vol: 0, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, canFail: false, note: 'Kur riskine karşı kalkan. Faiz getirmez.' },
  btc: { id: 'btc', name: 'Bitcoin', icon: 'bitcoin', group: 'Döviz ve kripto', currency: 'USD', base: 90000, unit: 'BTC', quoteUnit: 'BTC', div: 1, vol: 0.62, drift: 0.04, revert: 0.5, risk: 0.45, oil: 0, regime: { genisleme: 0.45, normal: 0.05, durgunluk: -0.35, kriz: -0.8 }, canFail: false, note: 'Servet de yapar, batırır da.' },
  endeks: { id: 'endeks', name: 'Borsa endeks fonu', icon: 'chart-line', group: 'Borsa', currency: 'TRY', base: 100, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.24, drift: 0.05, revert: 0.3, risk: 0.85, oil: -0.05, regime: { genisleme: 0.18, normal: 0.03, durgunluk: -0.2, kriz: -0.6 }, canFail: false, note: 'Tüm borsaya dağılmış risk. Tek hisse kadar oynamaz.' },
  enerji: { id: 'enerji', name: 'Toros Enerji', icon: 'lightning-bolt', group: 'Borsa', currency: 'TRY', base: 85, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.36, drift: 0.04, revert: 0.35, risk: 0.4, oil: 0.55, regime: { genisleme: 0.15, normal: 0.02, durgunluk: -0.15, kriz: -0.45 }, canFail: true, note: 'Petrol yükseldikçe kazanır.' },
  havayolu: { id: 'havayolu', name: 'Anka Havayolları', icon: 'airplane', group: 'Borsa', currency: 'TRY', base: 210, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.42, drift: 0.05, revert: 0.35, risk: 0.5, oil: -0.5, regime: { genisleme: 0.25, normal: 0.03, durgunluk: -0.3, kriz: -0.8 }, canFail: true, note: 'Petrol düşerse uçar, krizde yere çakılır.' },
  banka: { id: 'banka', name: 'Boğaz Bankası', icon: 'bank', group: 'Borsa', currency: 'TRY', base: 32, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.34, drift: 0.04, revert: 0.35, risk: 0.75, oil: 0, regime: { genisleme: 0.2, normal: 0.03, durgunluk: -0.25, kriz: -0.8 }, canFail: true, note: 'Faiz indirimi sever; bankacılık krizinde batabilir.' },
  tekno: { id: 'tekno', name: 'Göktürk Teknoloji', icon: 'chip', group: 'Borsa', currency: 'TRY', base: 140, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.52, drift: 0.08, revert: 0.25, risk: 0.6, oil: 0, regime: { genisleme: 0.4, normal: 0.05, durgunluk: -0.3, kriz: -0.75 }, canFail: true, note: 'Yüksek büyüme beklentisi, sert düşüşler.' },
  gyo: { id: 'gyo', name: 'Marmara GYO', icon: 'office-building', group: 'Borsa', currency: 'TRY', base: 18, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.28, drift: 0.05, revert: 0.35, risk: 0.45, oil: 0, regime: { genisleme: 0.18, normal: 0.03, durgunluk: -0.18, kriz: -0.45 }, canFail: true, note: 'Gayrimenkul ortaklığı. Yüksek faiz sevmez.' },
};
export const ASSET_IDS = Object.keys(ASSETS) as AssetId[];

export const REGIMES: Record<Regime, { label: string; mood: number; next: Partial<Record<Regime, number>> }> = {
  genisleme: { label: 'Büyüme', mood: 1.12, next: { normal: 0.09, durgunluk: 0.02, kriz: 0.012 } },
  normal: { label: 'Dengeli', mood: 1, next: { genisleme: 0.06, durgunluk: 0.04, kriz: 0.008 } },
  durgunluk: { label: 'Durgunluk', mood: 0.88, next: { normal: 0.13, kriz: 0.03 } },
  kriz: { label: 'Kriz', mood: 0.76, next: { durgunluk: 0.14, normal: 0.07 } },
};
