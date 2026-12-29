import type { AssetId, CampaignId, CountryId, Regime, SectorId, UpgradeId } from './types';

export const START_CASH = 750_000;
/** Dolar kuru bu bandın dışına çıkmaz; Merkez Bankası uçlara yaklaşınca devreye girer */
export const FX_LOW = 45;
export const FX_HIGH = 55;
export const START_FX = 48;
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
  /** Hizmet sektörü: stok tutmaz, o gün satılamayan kapasite kaybolur */
  service: boolean;
  /** Müşterinin girdiği yerin adı */
  shop: string;
  /** Üretimin yapıldığı yerin adı (1. aşamadan itibaren vardır) */
  plant: string;
  /** Satılan her birim için harcanan şeyin bu sektördeki adı */
  input: string;
  /** Fiyat ayarının adı; yazılmazsa “Satış fiyatı” */
  priceName?: string;
  /** Yurt dışı satışın bu sektördeki karşılığı ve ilk adımın haberi */
  abroad: { label: string; first: string };
  /** Bir birim satış için dükkâna giren kişi sayısı */
  visitors: number;
  note: string;
}

const GOODS_ABROAD = { label: 'İhracat', first: 'İlk konteyner yola çıktı.' };

export const SECTORS: Record<SectorId, Sector> = {
  gida: {
    id: 'gida', name: 'Gıda', tagline: 'Mahalle fırınından bisküvi devine', icon: 'bread-slice', color: '#D9822B',
    unit: 'koli', price: 300, cap: 50, workers: 3, wage: 0.92, material: 0.44, energy: 0.05,
    mix: { bugday: 0.4, petrol: 0.08 }, elasticity: 1.9, cyclical: 0.35,
    season: [1, 1, 1.08, 1.02, 0.98, 0.95, 0.93, 0.95, 1, 1.02, 1.02, 1.05],
    stages: ['Mahalle fırını', 'Unlu mamul imalathanesi', 'Bisküvi fabrikası', 'Entegre gıda tesisi', 'Gıda grubu', 'Küresel gıda devi'],
    risk: 'Düşük', note: 'Krizde bile satılır. Buğday fiyatını takip edin.',
    service: false, input: 'Hammadde', shop: 'Fırın', plant: 'Fırın ve paketleme hattı', visitors: 5, abroad: GOODS_ABROAD,
  },
  tekstil: {
    id: 'tekstil', name: 'Tekstil', tagline: 'Terzi dükkânından dünya markasına', icon: 'tshirt-crew', color: '#B23A6B',
    unit: 'parça', price: 500, cap: 30, workers: 4, wage: 0.88, material: 0.4, energy: 0.05,
    mix: { usd: 0.35, petrol: 0.12 }, elasticity: 2.2, cyclical: 0.9,
    season: [0.88, 0.9, 1.05, 1.08, 1.05, 0.98, 0.9, 1, 1.1, 1.08, 1.02, 0.98],
    stages: ['Terzi dükkânı', 'Konfeksiyon atölyesi', 'Tekstil fabrikası', 'Entegre dokuma tesisi', 'Moda grubu', 'Küresel moda markası'],
    risk: 'Orta', note: 'Emek yoğun; ihracatta kur yükselince parlar.',
    service: false, input: 'Hammadde', shop: 'Mağaza', plant: 'Dikim katı', visitors: 7, abroad: GOODS_ABROAD,
  },
  mobilya: {
    id: 'mobilya', name: 'Mobilya', tagline: 'Marangozhaneden mobilya zincirine', icon: 'sofa', color: '#8A5A34',
    unit: 'takım', price: 7500, cap: 2, workers: 3, wage: 1, material: 0.42, energy: 0.05,
    mix: { usd: 0.25, petrol: 0.1 }, elasticity: 2.1, cyclical: 1.2,
    season: [0.88, 0.9, 0.98, 1.05, 1.12, 1.12, 1.08, 1.05, 1, 0.96, 0.94, 0.92],
    stages: ['Marangozhane', 'Mobilya atölyesi', 'Mobilya fabrikası', 'Entegre panel tesisi', 'Mobilya grubu', 'Küresel ev markası'],
    risk: 'Orta', note: 'Düğün sezonunda coşar, faiz artınca yavaşlar.',
    service: false, input: 'Hammadde', shop: 'Teşhir salonu', plant: 'Mobilya fabrikası', visitors: 10, abroad: GOODS_ABROAD,
  },
  elektronik: {
    id: 'elektronik', name: 'Elektronik', tagline: 'Telefon tamircisinden çip tasarımına', icon: 'cellphone', color: '#2F5FD0',
    unit: 'cihaz', price: 1500, cap: 10, workers: 3, wage: 1.12, material: 0.42, energy: 0.03,
    mix: { usd: 0.55, bakir: 0.15 }, elasticity: 2.3, cyclical: 1.1,
    season: [0.92, 0.92, 0.95, 0.96, 0.98, 1, 1, 1.05, 1.08, 1, 1.14, 1],
    stages: ['Telefon tamircisi', 'Aksesuar atölyesi', 'Cihaz fabrikası', 'Elektronik kampüsü', 'Teknoloji grubu', 'Küresel teknoloji devi'],
    risk: 'Yüksek', note: 'İthal parça dolarla gelir. Dolar fırlarsa marj erir.',
    service: false, input: 'Parça ve malzeme', shop: 'Teknoloji mağazası', plant: 'Montaj hattı', visitors: 9, abroad: GOODS_ABROAD,
  },
  otomotiv: {
    id: 'otomotiv', name: 'Otomotiv', tagline: 'Oto galeriden otomobil markasına', icon: 'car-side', color: '#C23B2E',
    unit: 'araç', price: 7500, cap: 2, workers: 3, wage: 1.08, material: 0.42, energy: 0.05,
    mix: { bakir: 0.25, petrol: 0.1, usd: 0.15 }, elasticity: 2.0, cyclical: 1.3,
    season: [0.9, 0.93, 1.03, 1.05, 1.05, 1.03, 1, 0.98, 1.02, 1, 1, 1.01],
    stages: ['Oto galeri', 'Modifiye ve montaj atölyesi', 'Otomobil fabrikası', 'Entegre otomobil tesisi', 'Otomotiv grubu', 'Küresel otomobil markası'],
    risk: 'Yüksek', note: 'Tutarlar araç başına size kalan paydır, aracın etiketi değil. Krizi ilk hisseden sektör budur.',
    service: false, input: 'Parça ve malzeme', priceName: 'Fiyat (araç başına pay)', shop: 'Galeri', plant: 'Otomobil fabrikası', visitors: 12, abroad: { label: 'İhracat', first: 'İlk araçlar gemiye yüklendi.' },
  },
  kozmetik: {
    id: 'kozmetik', name: 'Kozmetik', tagline: 'Sabun tezgâhından güzellik imparatorluğuna', icon: 'bottle-tonic', color: '#8E4FC2',
    unit: 'kutu', price: 750, cap: 20, workers: 3, wage: 1.02, material: 0.4, energy: 0.03,
    mix: { petrol: 0.2, usd: 0.3 }, elasticity: 2.3, cyclical: 0.7,
    season: [0.95, 1.08, 1.04, 0.98, 1.08, 1, 0.98, 0.96, 0.98, 0.98, 1.06, 1.06],
    stages: ['Sabun tezgâhı', 'Kozmetik atölyesi', 'Kozmetik fabrikası', 'Dermokozmetik tesisi', 'Güzellik grubu', 'Küresel güzellik markası'],
    risk: 'Orta', note: 'Hammaddesi ucuz, her şey marka. Reklamsız olmaz.',
    service: false, input: 'Hammadde', shop: 'Güzellik mağazası', plant: 'Dolum hattı', visitors: 6, abroad: GOODS_ABROAD,
  },
  tarim: {
    id: 'tarim', name: 'Tarım', tagline: 'Bir dönüm seradan gıda ihracatına', icon: 'sprout', color: '#4B8B2B',
    unit: 'kasa', price: 375, cap: 40, workers: 4, wage: 0.85, material: 0.38, energy: 0.07,
    mix: { petrol: 0.35, usd: 0.15 }, elasticity: 1.8, cyclical: 0.25,
    season: [0.88, 0.9, 0.96, 1.04, 1.1, 1.12, 1.1, 1.06, 1.02, 0.98, 0.93, 0.91],
    stages: ['Köy serası', 'Paketleme evi', 'Salça ve konserve fabrikası', 'Entegre tarım tesisi', 'Tarım grubu', 'Küresel tarım devi'],
    risk: 'Düşük', note: 'Talep sabittir; mazot ve gübre petrole bağlıdır.',
    service: false, input: 'Hammadde', shop: 'Tezgâh', plant: 'Paketleme tesisi', visitors: 5, abroad: GOODS_ABROAD,
  },
  yapi: {
    id: 'yapi', name: 'Yapı malzemesi', tagline: 'Nalburdan çimento devine', icon: 'wall', color: '#5F6B73',
    unit: 'palet', price: 3000, cap: 5, workers: 3, wage: 1, material: 0.41, energy: 0.08,
    mix: { petrol: 0.2, bakir: 0.15 }, elasticity: 1.9, cyclical: 1.4,
    season: [0.8, 0.84, 0.98, 1.08, 1.12, 1.14, 1.12, 1.1, 1.08, 1.02, 0.9, 0.82],
    stages: ['Nalbur', 'Parke taşı atölyesi', 'Seramik fabrikası', 'Çimento tesisi', 'Yapı grubu', 'Küresel yapı devi'],
    risk: 'Yüksek', note: 'İnşaat patlarsa uçar, faiz artarsa çakılır.',
    service: false, input: 'Hammadde', shop: 'Satış salonu', plant: 'Pres ve fırın hattı', visitors: 7, abroad: GOODS_ABROAD,
  },
  lojistik: {
    id: 'lojistik', name: 'Taşımacılık', tagline: 'Kurye motosikletinden küresel kargo ağına', icon: 'truck-fast', color: '#1F7A8C',
    unit: 'teslimat', price: 750, cap: 20, workers: 3, wage: 1, material: 0.41, energy: 0.02,
    mix: { petrol: 0.65, usd: 0.1 }, elasticity: 2.0, cyclical: 0.85,
    season: [0.9, 0.92, 0.97, 0.98, 1, 1, 0.98, 0.98, 1.03, 1.03, 1.13, 1.08],
    stages: ['Kurye bürosu', 'Kamyon garajı', 'Kamyon filosu', 'Aktarma merkezi', 'Hava kargo grubu', 'Küresel lojistik ağı'],
    risk: 'Orta', note: 'En büyük gideriniz mazot. Petrol haberini herkesten önce okuyun.',
    service: true, input: 'Yakıt ve yol', shop: 'Garaj', plant: 'Aktarma merkezi', visitors: 3, abroad: { label: 'Yurt dışı hat', first: 'İlk uluslararası sefer yola çıktı.' },
  },
  turizm: {
    id: 'turizm', name: 'Turizm', tagline: 'Aile pansiyonundan otel zincirine', icon: 'bed', color: '#D9577A',
    unit: 'oda', price: 1500, cap: 10, workers: 4, wage: 0.85, material: 0.32, energy: 0.08,
    mix: { usd: 0.1, bugday: 0.1, petrol: 0.1 }, elasticity: 1.9, cyclical: 1.15,
    season: [0.68, 0.7, 0.8, 0.95, 1.1, 1.28, 1.42, 1.42, 1.18, 0.95, 0.74, 0.78],
    stages: ['Aile pansiyonu', 'Butik otel', 'Şehir oteli', 'Tatil köyü', 'Otel zinciri', 'Küresel otel markası'],
    risk: 'Orta', note: 'Yazın kazanır, kışın idare eder. Kadro ve fiyatı mevsime göre ayarlayın.',
    service: true, input: 'Oda ve kahvaltı', shop: 'Resepsiyon', plant: 'Oda katı', visitors: 4, abroad: { label: 'Yurt dışı otel', first: 'Kapıda ilk yabancı misafirler karşılandı.' },
  },
  restoran: {
    id: 'restoran', name: 'Restoran', tagline: 'Köşe dönercisinden dünya zincirine', icon: 'silverware-fork-knife', color: '#B5541C',
    unit: 'masa', price: 750, cap: 20, workers: 4, wage: 0.85, material: 0.37, energy: 0.05,
    mix: { bugday: 0.2, petrol: 0.08 }, elasticity: 2.1, cyclical: 0.8,
    season: [0.92, 0.95, 0.94, 0.98, 1.04, 1.06, 1.06, 1.06, 1.02, 1, 0.97, 1],
    stages: ['Köşe dönercisi', 'Lokanta', 'Restoran zinciri', 'Merkez mutfaklı zincir', 'Yeme içme grubu', 'Küresel restoran markası'],
    risk: 'Orta', note: 'Boş masa geri gelmez. Lezzet ve güler yüz reklamdan önce gelir.',
    service: true, input: 'Mutfak malzemesi', shop: 'Salon', plant: 'Merkez mutfak', visitors: 3.2, abroad: { label: 'Yurt dışı şube', first: 'İlk yurt dışı şubesi servise başladı.' },
  },
  yazilim: {
    id: 'yazilim', name: 'Yazılım', tagline: 'Garaj girişiminden yazılım devine', icon: 'laptop', color: '#5B4BC4',
    unit: 'lisans', price: 1500, cap: 10, workers: 3, wage: 1.6, material: 0.27, energy: 0.02,
    mix: { usd: 0.7 }, elasticity: 2.3, cyclical: 0.7,
    season: [1.05, 1, 1.02, 0.98, 0.97, 0.95, 0.92, 0.93, 1.03, 1.03, 1.05, 1.07],
    stages: ['Garaj girişimi', 'Uygulama stüdyosu', 'Yazılım evi', 'Bulut ve veri merkezi', 'Teknoloji holdingi', 'Küresel yazılım devi'],
    risk: 'Yüksek', note: 'Sermayeniz ekibinizdir: maaş yüksek, diğer giderler az. Sunucu faturası dolarla gelir.',
    service: true, input: 'Sunucu kirası', shop: 'Ofis', plant: 'Yazılım katı', visitors: 6, abroad: { label: 'Yurt dışı abonelik', first: 'Yurt dışından ilk abonelikler geldi.' },
  },
  saglik: {
    id: 'saglik', name: 'Sağlık', tagline: 'Muayenehaneden hastane zincirine', icon: 'hospital-building', color: '#17A398',
    unit: 'muayene', price: 1200, cap: 12.5, workers: 3, wage: 1.42, material: 0.355, energy: 0.04,
    mix: { usd: 0.45 }, elasticity: 1.9, cyclical: 0.35,
    season: [1.12, 1.1, 1.04, 0.98, 0.95, 0.9, 0.86, 0.86, 0.96, 1.03, 1.09, 1.11],
    stages: ['Muayenehane', 'Poliklinik', 'Tıp merkezi', 'Özel hastane', 'Hastane zinciri', 'Küresel sağlık grubu'],
    risk: 'Düşük', note: 'Krizde bile hasta gelir. Hekim maaşı yüksek, cihaz ve ilaç dolarla alınır.',
    service: true, input: 'İlaç ve sarf malzemesi', shop: 'Hasta kabul', plant: 'Hastane katı', visitors: 1.6, abroad: { label: 'Sağlık turizmi', first: 'Yurt dışından ilk hasta kafilesi karşılandı.' },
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
  { label: 'Dükkân', mult: 1, workerMult: 1, costDays: 26, reach: 1.34, rent: 0.06, minQuality: 0, multiple: 1 },
  { label: 'İmalathane', mult: 5, workerMult: 4.2, costDays: 8, reach: 1.26, rent: 0.055, minQuality: 43, multiple: 2.5 },
  { label: 'Fabrika', mult: 28, workerMult: 20, costDays: 16, reach: 1.14, rent: 0.05, minQuality: 50, multiple: 4.5 },
  { label: 'Entegre tesis', mult: 150, workerMult: 95, costDays: 50, reach: 1.03, rent: 0.045, minQuality: 58, multiple: 7 },
  { label: 'Sanayi grubu', mult: 750, workerMult: 420, costDays: 170, reach: 0.95, rent: 0.04, minQuality: 70, multiple: 9 },
  { label: 'Küresel marka', mult: 3500, workerMult: 1700, costDays: 500, reach: 0.9, rent: 0.035, minQuality: 82, multiple: 11 },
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

/** Mağaza boyları. Talep çarpanı iç satışa uygulanır; kira taban ciroya, kadro taban kadroya oranlıdır. */
export interface StoreSize {
  label: 'Küçük' | 'Orta' | 'Büyük' | 'Çok büyük';
  desc: string;
  /** İç talep çarpanı */
  demand: number;
  rent: number;
  staff: number;
  /** Bu boya geçiş bedeli, aşama kurulum bedeline oranla */
  cost: number;
}
export const STORE_SIZES: StoreSize[] = [
  { label: 'Küçük', desc: 'Küçük ama sıcak, tanıdık yüzler.', demand: 1, rent: 0, staff: 0, cost: 0 },
  { label: 'Orta', desc: 'Daha ferah ve düzenli. Şube açmanın ilk şartı.', demand: 1.12, rent: 0.012, staff: 0.06, cost: 0.24 },
  { label: 'Büyük', desc: 'Geniş salon, ayrı bölümler, daha çok ziyaretçi.', demand: 1.22, rent: 0.024, staff: 0.12, cost: 0.3 },
  { label: 'Çok büyük', desc: 'Şehrin konuştuğu amiral adres.', demand: 1.3, rent: 0.036, staff: 0.18, cost: 0.36 },
];

export interface Campaign {
  name: string;
  icon: string;
  desc: string;
  days: number;
  /** Bittikten sonra yeniden açılana kadar geçen gün */
  cooldown: number;
  /** Kaç günlük taban ciro tutar */
  cost: number;
  /** İç talep çarpanı (fiyat indiriminin getirdiği talep ayrıca eklenir) */
  demand: number;
  /** İç satış fiyatı çarpanı */
  price: number;
  /** Başlarken gelen marka ve moral puanı */
  brand: number;
  morale: number;
}
export const CAMPAIGNS: Record<CampaignId, Campaign> = {
  indirim: { name: 'İndirim haftası', icon: 'sale', desc: '7 gün %15 indirim. Boş kapasite varsa kasayı doldurur, yoksa kârı böler.', days: 7, cooldown: 60, cost: 0.15, demand: 1.12, price: 0.85, brand: 0, morale: 0 },
  vitrin: { name: 'Ön cephe yenileme', icon: 'storefront', desc: 'Yenilenen giriş 30 gün boyunca gelen geçeni içeri çeker.', days: 30, cooldown: 120, cost: 0.8, demand: 1.1, price: 1, brand: 2, morale: 2 },
  influencer: { name: 'Influencer iş birliği', icon: 'cellphone-play', desc: 'Tanınan bir yüz sizi anlatır: 14 gün yoğun ilgi, kalıcı biraz marka gücü.', days: 14, cooldown: 120, cost: 0.9, demand: 1.18, price: 1, brand: 4, morale: 0 },
  sadakat: { name: 'Sadakat programı', icon: 'card-account-details-star', desc: '60 gün düzenli müşteriye %3 avantaj; gelen bir daha gelir.', days: 60, cooldown: 180, cost: 0.8, demand: 1.07, price: 0.97, brand: 3, morale: 0 },
  uzunmesai: { name: 'Uzun mesai', icon: 'weather-night', desc: '20 gün akşam da hizmet: masrafı az, satışı artırır ama ekibi yorar.', days: 20, cooldown: 75, cost: 0.25, demand: 1.12, price: 1, brand: 0, morale: -9 },
};
export const CAMPAIGN_IDS = Object.keys(CAMPAIGNS) as CampaignId[];

export const UPGRADES: Record<UpgradeId, { name: string; icon: string; desc: string; cost: number }> = {
  makine: { name: 'Donanım ve kapasite', icon: 'cog', desc: 'Kapasite +%18, biraz daha fazla çalışan ister', cost: 0.18 },
  arge: { name: 'Ar-Ge ve kalite', icon: 'flask', desc: 'Kalite hedefi +5; yeni aşamaların ve yurt dışının anahtarı', cost: 0.11 },
  otomasyon: { name: 'Otomasyon', icon: 'robot-industrial', desc: 'Çalışan ihtiyacı −%6', cost: 0.12 },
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
  group: 'Emtia' | 'Döviz' | 'Kripto' | 'Fon ve tahvil' | 'Borsa';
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
  /** Fiyat dengenin altındayken dönüş kaç kat hızlanır */
  lift?: number;
  risk: number;
  oil: number;
  regime: Record<Regime, number>;
  /** Hayalî küçük kripto: `memes.ts` kurallarıyla oynar */
  meme?: true;
  /** Merkez Bankası faizi 1 puan artınca yüzde kaç oynar */
  rate?: number;
  note: string;
}
export const ASSETS: Record<AssetId, Asset> = {
  altin: { id: 'altin', name: 'Altın', icon: 'gold', group: 'Emtia', currency: 'USD', base: 4200, unit: 'gram', quoteUnit: 'ons', div: 31.1035, vol: 0.16, drift: 0.02, revert: 0.35, risk: -0.35, oil: 0.05, regime: { genisleme: -0.06, normal: 0.01, durgunluk: 0.1, kriz: 0.32 }, note: 'Kriz sığınağı; ekonomi iyiyken gerileyebilir.' },
  gumus: { id: 'gumus', name: 'Gümüş', icon: 'circle-multiple', group: 'Emtia', currency: 'USD', base: 55, unit: 'gram', quoteUnit: 'ons', div: 31.1035, vol: 0.32, drift: 0.01, revert: 0.45, risk: 0.05, oil: 0.1, regime: { genisleme: 0.06, normal: 0.01, durgunluk: -0.02, kriz: 0.05 }, note: 'Altından oynak, sanayi talebine bağlı.' },
  petrol: { id: 'petrol', name: 'Brent petrol', icon: 'barrel', group: 'Emtia', currency: 'USD', base: 68, unit: 'varil', quoteUnit: 'varil', div: 1, vol: 0.36, drift: 0, revert: 1.6, risk: 0.2, oil: 0.9, regime: { genisleme: 0.18, normal: 0, durgunluk: -0.25, kriz: -0.7 }, note: 'Savaş ve kesintide fırlar, durgunlukta çöker. Giderlerinizi de etkiler.' },
  bakir: { id: 'bakir', name: 'Bakır', icon: 'pipe', group: 'Emtia', currency: 'USD', base: 10500, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.24, drift: 0, revert: 1.0, lift: 2, risk: 0.35, oil: 0.15, regime: { genisleme: 0.2, normal: 0.01, durgunluk: -0.2, kriz: -0.45 }, note: 'Sanayinin nabzı; büyümeyle yükselir. Çok düşerse madenler üretimi kısar.' },
  bugday: { id: 'bugday', name: 'Buğday', icon: 'barley', group: 'Emtia', currency: 'USD', base: 230, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.28, drift: 0, revert: 1.4, risk: 0, oil: 0.15, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0.1 }, note: 'Kuraklık ve liman haberleriyle oynar.' },
  dogalgaz: { id: 'dogalgaz', name: 'Doğalgaz', icon: 'fire', group: 'Emtia', currency: 'USD', base: 420, unit: 'm³', quoteUnit: 'bin m³', div: 1000, vol: 0.48, drift: 0, revert: 1.8, risk: 0.1, oil: 0.45, regime: { genisleme: 0.08, normal: 0, durgunluk: -0.12, kriz: -0.3 }, note: 'En oynak emtia; soğuk kış ve boru hattı haberleriyle fırlar.' },
  kahve: { id: 'kahve', name: 'Kahve', icon: 'coffee', group: 'Emtia', currency: 'USD', base: 6200, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.34, drift: 0, revert: 1.2, risk: 0.05, oil: 0.05, regime: { genisleme: 0.03, normal: 0, durgunluk: 0, kriz: -0.05 }, note: 'Brezilya’daki bir don gecesi fiyatı uçurur.' },
  pamuk: { id: 'pamuk', name: 'Pamuk', icon: 'flower', group: 'Emtia', currency: 'USD', base: 1650, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.24, drift: 0, revert: 1.2, risk: 0.2, oil: 0.15, regime: { genisleme: 0.1, normal: 0, durgunluk: -0.1, kriz: -0.25 }, note: 'Tekstilin hammaddesi; hasat ve moda sipariş takvimini izler.' },
  usd: { id: 'usd', name: 'Dolar', icon: 'currency-usd', group: 'Döviz', currency: 'USD', base: 1, unit: 'dolar', quoteUnit: 'dolar', div: 1, vol: 0, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, note: 'Kur riskine karşı kalkan. Bant içinde gider gelir, faiz getirmez.' },
  btc: { id: 'btc', name: 'Bitcoin', icon: 'bitcoin', group: 'Kripto', currency: 'USD', base: 90000, unit: 'BTC', quoteUnit: 'BTC', div: 1, vol: 0.62, drift: 0.04, revert: 0.5, risk: 0.45, oil: 0, regime: { genisleme: 0.45, normal: 0.05, durgunluk: -0.35, kriz: -0.8 }, note: 'Bir yılda ikiye katlayabilir, yarıya da inebilir.' },
  eur: { id: 'eur', name: 'Euro', icon: 'currency-eur', group: 'Döviz', currency: 'USD', base: 1.14, unit: 'euro', quoteUnit: 'euro', div: 1, vol: 0.075, drift: -0.01, revert: 0.6, risk: 0.15, oil: 0, regime: { genisleme: 0.02, normal: 0, durgunluk: -0.01, kriz: -0.04 }, note: 'Dolara karşı da oynar; Avrupa haberlerine bakar.' },
  eth: { id: 'eth', name: 'Ethereum', icon: 'ethereum', group: 'Kripto', currency: 'USD', base: 3200, unit: 'ETH', quoteUnit: 'ETH', div: 1, vol: 0.78, drift: 0.05, revert: 0.5, risk: 0.5, oil: 0, regime: { genisleme: 0.5, normal: 0.05, durgunluk: -0.4, kriz: -0.9 }, note: 'Bitcoin’den bile oynak. Yutkunmadan bakamayan uzak dursun.' },
  sol: { id: 'sol', name: 'Solana', icon: 'alpha-s-circle', group: 'Kripto', currency: 'USD', base: 150, unit: 'SOL', quoteUnit: 'SOL', div: 1, vol: 1, drift: 0.04, revert: 0.6, risk: 0.5, oil: 0, regime: { genisleme: 0.55, normal: 0, durgunluk: -0.5, kriz: -1 }, note: 'Hızlı ve oynak. Bitcoin nezle olursa o yatağa düşer.' },
  pati: { id: 'pati', name: 'PatiCoin', icon: 'paw', group: 'Kripto', currency: 'USD', base: 0.042, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: 'Logosu şirin bir köpek. Başka bir özelliği yok.' },
  simit: { id: 'simit', name: 'SimitCoin', icon: 'bread-slice', group: 'Kripto', currency: 'USD', base: 0.18, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: 'Kahvaltı masasında çıkarılmış, üstü susamlı.' },
  roket: { id: 'roket', name: 'AyRoketi', icon: 'rocket-launch', group: 'Kripto', currency: 'USD', base: 1.2, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: '“Aya gidiyoruz” diyorlar. Dönüş bileti satılmıyor.' },
  dedem: { id: 'dedem', name: 'DedemCoin', icon: 'glasses', group: 'Kripto', currency: 'USD', base: 0.0065, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: 'Emekli bir dedenin fıkralarıyla ünlendi.' },
  uzayli: { id: 'uzayli', name: 'UzaylıCoin', icon: 'alien', group: 'Kripto', currency: 'USD', base: 0.75, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: 'Tanıtım belgesi boş bir sayfa. Alıcısı çok.' },
  endeks: { id: 'endeks', name: 'Borsa endeks fonu', icon: 'chart-line', group: 'Fon ve tahvil', currency: 'TRY', base: 100, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.24, drift: 0.05, revert: 0.3, risk: 0.85, oil: -0.05, regime: { genisleme: 0.18, normal: 0.03, durgunluk: -0.2, kriz: -0.6 }, rate: -0.7, note: 'Tüm borsaya dağılmış risk. Tek hisse kadar oynamaz.' },
  tahvil: { id: 'tahvil', name: 'Devlet tahvili fonu', icon: 'file-certificate', group: 'Fon ve tahvil', currency: 'TRY', base: 50, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.05, drift: 0, revert: 0, risk: 0.25, oil: 0, regime: { genisleme: 0.01, normal: 0, durgunluk: 0.02, kriz: -0.06 }, rate: -2.2, note: 'Faiz kadar kazandırır. Faiz düşünce değerlenir, yükselince geriler.' },
  dunya: { id: 'dunya', name: 'Dünya hisse fonu', icon: 'earth', group: 'Fon ve tahvil', currency: 'USD', base: 140, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.17, drift: 0.045, revert: 0.3, risk: 0.7, oil: -0.05, regime: { genisleme: 0.1, normal: 0.02, durgunluk: -0.12, kriz: -0.4 }, note: 'Dünyanın en büyük 500 şirketi, dolar cinsinden.' },
  enerji: { id: 'enerji', name: 'Toros Enerji', icon: 'lightning-bolt', group: 'Borsa', currency: 'TRY', base: 85, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.36, drift: 0.04, revert: 0.35, risk: 0.4, oil: 0.55, regime: { genisleme: 0.15, normal: 0.02, durgunluk: -0.15, kriz: -0.45 }, note: 'Petrol yükseldikçe kazanır.' },
  havayolu: { id: 'havayolu', name: 'Anka Havayolları', icon: 'airplane', group: 'Borsa', currency: 'TRY', base: 210, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.42, drift: 0.05, revert: 0.35, risk: 0.5, oil: -0.5, regime: { genisleme: 0.25, normal: 0.03, durgunluk: -0.3, kriz: -0.8 }, note: 'Petrol düşerse uçar, krizde yere çakılır.' },
  banka: { id: 'banka', name: 'Boğaz Bankası', icon: 'bank', group: 'Borsa', currency: 'TRY', base: 32, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.34, drift: 0.04, revert: 0.35, risk: 0.75, oil: 0, regime: { genisleme: 0.2, normal: 0.03, durgunluk: -0.25, kriz: -0.8 }, rate: -1.2, note: 'Faiz indirimi sever; bankacılık krizinde sert düşer.' },
  tekno: { id: 'tekno', name: 'Göktürk Teknoloji', icon: 'chip', group: 'Borsa', currency: 'TRY', base: 140, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.52, drift: 0.08, revert: 0.25, risk: 0.6, oil: 0, regime: { genisleme: 0.4, normal: 0.05, durgunluk: -0.3, kriz: -0.75 }, rate: -0.8, note: 'Yüksek büyüme beklentisi, sert düşüşler.' },
  gyo: { id: 'gyo', name: 'Marmara GYO', icon: 'office-building', group: 'Borsa', currency: 'TRY', base: 18, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.28, drift: 0.05, revert: 0.35, risk: 0.45, oil: 0, regime: { genisleme: 0.18, normal: 0.03, durgunluk: -0.18, kriz: -0.45 }, rate: -1.4, note: 'Gayrimenkul ortaklığı. Yüksek faiz sevmez.' },
  ruzgar: { id: 'ruzgar', name: 'Bozcatepe Rüzgâr', icon: 'wind-turbine', group: 'Borsa', currency: 'TRY', base: 64, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.4, drift: 0.07, revert: 0.35, risk: 0.45, oil: -0.15, regime: { genisleme: 0.22, normal: 0.03, durgunluk: -0.18, kriz: -0.4 }, rate: -1.3, note: 'Petrol pahalıyken ve faiz düşerken parlar.' },
  denizci: { id: 'denizci', name: 'Karayel Denizcilik', icon: 'ferry', group: 'Borsa', currency: 'TRY', base: 118, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.4, drift: 0.04, revert: 0.35, risk: 0.45, oil: 0.2, regime: { genisleme: 0.2, normal: 0.02, durgunluk: -0.25, kriz: -0.55 }, note: 'Navlun yükselince kazanır, ticaret yavaşlayınca demir atar.' },
  sigorta: { id: 'sigorta', name: 'Şemsiye Sigorta', icon: 'umbrella', group: 'Borsa', currency: 'TRY', base: 47, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.27, drift: 0.04, revert: 0.35, risk: 0.55, oil: 0, regime: { genisleme: 0.12, normal: 0.03, durgunluk: -0.12, kriz: -0.4 }, rate: -0.4, note: 'Sakin ve temettücü; büyük afet yılı bilançosunu bozar.' },
  cip: { id: 'cip', name: 'Mikra Yonga', icon: 'memory', group: 'Borsa', currency: 'TRY', base: 310, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.58, drift: 0.1, revert: 0.35, risk: 0.6, oil: 0, regime: { genisleme: 0.45, normal: 0.06, durgunluk: -0.3, kriz: -0.75 }, rate: -1.0, note: 'Çip kıtlığında uçar, teknoloji satışında ilk düşen odur.' },
  oyun: { id: 'oyun', name: 'Kırmızı Balon Oyun', icon: 'gamepad-variant', group: 'Borsa', currency: 'TRY', base: 88, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.6, drift: 0.08, revert: 0.35, risk: 0.4, oil: 0, regime: { genisleme: 0.25, normal: 0.05, durgunluk: -0.05, kriz: -0.4 }, rate: -0.7, note: 'Bir oyun tutarsa ikiye katlar, tutmazsa yarıya iner.' },
  telekom: { id: 'telekom', name: 'Yankı Telekom', icon: 'access-point-network', group: 'Borsa', currency: 'TRY', base: 39, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.22, drift: 0.03, revert: 0.35, risk: 0.45, oil: 0, regime: { genisleme: 0.08, normal: 0.02, durgunluk: -0.05, kriz: -0.25 }, rate: -0.5, note: 'Fatura her ay ödenir: krize dayanıklı, büyümesi yavaş.' },
  medya: { id: 'medya', name: 'Perde Yapım', icon: 'movie-open', group: 'Borsa', currency: 'TRY', base: 56, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.42, drift: 0.04, revert: 0.35, risk: 0.4, oil: 0, regime: { genisleme: 0.2, normal: 0.03, durgunluk: -0.2, kriz: -0.5 }, rate: -0.3, note: 'Reklam bütçesiyle yaşar; bir dizi kaderini değiştirir.' },
  cimento: { id: 'cimento', name: 'Peribacası Çimento', icon: 'home-city', group: 'Borsa', currency: 'TRY', base: 27, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.33, drift: 0.04, revert: 0.35, risk: 0.45, oil: -0.15, regime: { genisleme: 0.24, normal: 0.03, durgunluk: -0.25, kriz: -0.55 }, rate: -1.0, note: 'Konut ve altyapı hareketlenince kazanır.' },
  celik: { id: 'celik', name: 'Ocaklı Çelik', icon: 'anvil', group: 'Borsa', currency: 'TRY', base: 74, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.38, drift: 0.03, revert: 0.35, risk: 0.6, oil: 0.05, regime: { genisleme: 0.28, normal: 0.02, durgunluk: -0.28, kriz: -0.6 }, rate: -0.4, note: 'Dünya büyümesine bağlı; Çin haberlerine dikkat.' },
  maden: { id: 'maden', name: 'Derin Damar Madencilik', icon: 'pickaxe', group: 'Borsa', currency: 'TRY', base: 96, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.42, drift: 0.05, revert: 0.35, risk: 0.05, oil: 0.05, regime: { genisleme: 0, normal: 0.03, durgunluk: 0.03, kriz: 0.1 }, rate: -0.3, note: 'Altın yükseldikçe kazanır; krizde sığınak olabilir.' },
  oto: { id: 'oto', name: 'Alageyik Otomotiv', icon: 'car-side', group: 'Borsa', currency: 'TRY', base: 520, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.37, drift: 0.05, revert: 0.35, risk: 0.6, oil: -0.15, regime: { genisleme: 0.3, normal: 0.03, durgunluk: -0.3, kriz: -0.65 }, rate: -1.0, note: 'Faiz düşünce araç satışı, araç satışıyla hisse yükselir.' },
  savunma: { id: 'savunma', name: 'Kartalgöz Savunma', icon: 'shield-airplane', group: 'Borsa', currency: 'TRY', base: 165, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.4, drift: 0.09, revert: 0.35, risk: 0.2, oil: 0.05, regime: { genisleme: 0.08, normal: 0.05, durgunluk: 0.05, kriz: 0.02 }, rate: -0.4, note: 'Gerilim haberlerinde yükselir, barışta soluklanır.' },
  ilac: { id: 'ilac', name: 'Şifahane İlaç', icon: 'pill', group: 'Borsa', currency: 'TRY', base: 132, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.28, drift: 0.05, revert: 0.35, risk: 0.2, oil: 0, regime: { genisleme: 0.03, normal: 0.04, durgunluk: 0.04, kriz: 0.05 }, rate: -0.3, note: 'Savunmacı hisse: ekonomi kötüleşince aranır.' },
  market: { id: 'market', name: 'Dolu File Market', icon: 'cart', group: 'Borsa', currency: 'TRY', base: 285, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.26, drift: 0.05, revert: 0.35, risk: 0.3, oil: 0, regime: { genisleme: 0.04, normal: 0.04, durgunluk: 0.06, kriz: 0 }, rate: -0.3, note: 'Kriz de olsa herkes alışveriş yapar.' },
  besin: { id: 'besin', name: 'Yedi Başak Gıda', icon: 'food-croissant', group: 'Borsa', currency: 'TRY', base: 58, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.25, drift: 0.04, revert: 0.35, risk: 0.3, oil: 0, regime: { genisleme: 0.05, normal: 0.03, durgunluk: 0.02, kriz: -0.1 }, rate: -0.3, note: 'Buğday ve kahve ucuzlayınca kârı artar.' },
  dokuma: { id: 'dokuma', name: 'Mekik Dokuma', icon: 'tshirt-crew', group: 'Borsa', currency: 'TRY', base: 21, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.36, drift: 0.03, revert: 0.35, risk: 0.4, oil: -0.1, regime: { genisleme: 0.18, normal: 0.02, durgunluk: -0.2, kriz: -0.35 }, rate: -0.4, note: 'İhracatçı: dolar yükselince rahatlar.' },
  otel: { id: 'otel', name: 'Turkuaz Koy Otelleri', icon: 'beach', group: 'Borsa', currency: 'TRY', base: 76, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.4, drift: 0.05, revert: 0.35, risk: 0.45, oil: -0.1, regime: { genisleme: 0.26, normal: 0.03, durgunluk: -0.28, kriz: -0.65 }, rate: -0.6, note: 'Yaz sezonu haberleriyle hareketlenir.' },
  gbp: { id: 'gbp', name: 'Sterlin', icon: 'currency-gbp', group: 'Döviz', currency: 'USD', base: 1.31, unit: 'sterlin', quoteUnit: 'sterlin', div: 1, vol: 0.085, drift: -0.005, revert: 0.6, risk: 0.2, oil: 0, regime: { genisleme: 0.02, normal: 0, durgunluk: -0.02, kriz: -0.05 }, note: 'Londra finans piyasalarının nabzını tutar.' },
  lityum: { id: 'lityum', name: 'Lityum', icon: 'battery-charging', group: 'Emtia', currency: 'USD', base: 14200, unit: 'kg', quoteUnit: 'ton', div: 1000, vol: 0.46, drift: 0.01, revert: 0.9, risk: 0.3, oil: 0.05, regime: { genisleme: 0.25, normal: 0.02, durgunluk: -0.25, kriz: -0.5 }, note: 'Elektrikli araç bataryasının hammaddesi; talep dalga dalga gelir.' },
  hastane: { id: 'hastane', name: 'Merhem Hastaneleri', icon: 'hospital-building', group: 'Borsa', currency: 'TRY', base: 92, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.27, drift: 0.06, revert: 0.35, risk: 0.25, oil: 0, regime: { genisleme: 0.05, normal: 0.04, durgunluk: 0.03, kriz: 0.02 }, rate: -0.5, note: 'Kırk hastaneli zincir: ekonomi ne olursa olsun kapısı açık.' },
  kurye: { id: 'kurye', name: 'Hızır Kurye', icon: 'truck-fast', group: 'Borsa', currency: 'TRY', base: 44, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.44, drift: 0.07, revert: 0.35, risk: 0.45, oil: -0.2, regime: { genisleme: 0.24, normal: 0.04, durgunluk: -0.15, kriz: -0.35 }, rate: -0.7, note: 'İnternet alışverişi artınca kazanır, akaryakıt zammında terler.' },
  icecek: { id: 'icecek', name: 'Pınarbaşı İçecek', icon: 'cup-water', group: 'Borsa', currency: 'TRY', base: 67, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.24, drift: 0.04, revert: 0.35, risk: 0.3, oil: 0, regime: { genisleme: 0.06, normal: 0.03, durgunluk: 0.01, kriz: -0.1 }, rate: -0.3, note: 'Sıcak yazı ve turisti sever; sakin seyreder.' },
  uzay: { id: 'uzay', name: 'Göksel Uzay', icon: 'satellite-variant', group: 'Borsa', currency: 'TRY', base: 18, unit: 'pay', quoteUnit: 'pay', div: 1, vol: 0.72, drift: 0.11, revert: 0.35, risk: 0.4, oil: 0, regime: { genisleme: 0.45, normal: 0.05, durgunluk: -0.3, kriz: -0.7 }, rate: -1.1, note: 'Uydu fırlatıyor. Ya yörüngeye çıkar ya rampada kalır.' },
  baklava: { id: 'baklava', name: 'BaklavaCoin', icon: 'cupcake', group: 'Kripto', currency: 'USD', base: 0.31, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: 'Kırk kat yufka, sıfır kat proje.' },
  kedi: { id: 'kedi', name: 'MırmırCoin', icon: 'cat', group: 'Kripto', currency: 'USD', base: 0.0024, unit: 'adet', quoteUnit: 'adet', div: 1, vol: 1.6, drift: 0, revert: 0, risk: 0, oil: 0, regime: { genisleme: 0, normal: 0, durgunluk: 0, kriz: 0 }, meme: true, note: 'PatiCoin’in ezeli rakibi. Kurucusu bir kedi.' },
};
export const ASSET_IDS = Object.keys(ASSETS) as AssetId[];

export const REGIMES: Record<Regime, { label: string; mood: number; next: Partial<Record<Regime, number>> }> = {
  genisleme: { label: 'Büyüme', mood: 1.12, next: { normal: 0.09, durgunluk: 0.02, kriz: 0.012 } },
  normal: { label: 'Dengeli', mood: 1, next: { genisleme: 0.06, durgunluk: 0.04, kriz: 0.008 } },
  durgunluk: { label: 'Durgunluk', mood: 0.88, next: { normal: 0.13, kriz: 0.03 } },
  kriz: { label: 'Kriz', mood: 0.76, next: { durgunluk: 0.14, normal: 0.07 } },
};
