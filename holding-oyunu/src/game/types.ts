export type SectorId = 'gida' | 'tekstil' | 'mobilya' | 'elektronik' | 'otomotiv' | 'kozmetik' | 'tarim' | 'yapi'
  | 'lojistik' | 'turizm' | 'restoran' | 'yazilim';
export type AssetId =
  | 'altin' | 'gumus' | 'petrol' | 'bakir' | 'bugday'
  | 'usd' | 'btc'
  | 'endeks' | 'enerji' | 'havayolu' | 'banka' | 'tekno' | 'gyo'
  | 'dogalgaz' | 'kahve' | 'pamuk' | 'eur' | 'eth' | 'tahvil' | 'dunya'
  | 'ruzgar' | 'denizci' | 'sigorta' | 'cip' | 'oyun' | 'telekom' | 'medya' | 'cimento' | 'celik' | 'maden' | 'oto'
  | 'savunma' | 'ilac' | 'market' | 'besin' | 'dokuma' | 'otel';
export type CountryId = 'irak' | 'balkan' | 'kazakistan' | 'korfez' | 'almanya' | 'ingiltere' | 'abd' | 'japonya';
export type Regime = 'genisleme' | 'normal' | 'durgunluk' | 'kriz';
export type CampaignId = 'indirim' | 'vitrin' | 'influencer' | 'sadakat' | 'uzunmesai';
export type UpgradeId = 'makine' | 'arge' | 'otomasyon' | 'enerji';

/** Bir günlük gelir-gider kırılımı (₺) */
export interface Flow {
  revenue: number;
  exportRevenue: number;
  material: number;
  wages: number;
  energy: number;
  rent: number;
  marketing: number;
  logistics: number;
  /** Genel müdür maaşı */
  management: number;
  profit: number;
  produced: number;
  sold: number;
  demand: number;
  capacity: number;
}

export type ManagerSkill = 'uretim' | 'satis' | 'finans';
export interface Manager {
  name: string;
  skill: ManagerSkill;
  /** 1–3 */
  level: number;
  /** Fiyat, kadro ve reklamı kendisi yönetsin mi */
  auto: boolean;
}

export interface Rival {
  name: string;
  /** Dükkân = 1 ölçeğinde büyüklük */
  size: number;
  strength: number;
  move: { kind: 'fiyat' | 'reklam'; days: number } | null;
  /** Battıysa yerine yenisinin geleceği gün */
  goneUntil: number | null;
}

export type LuxuryId = 'araba' | 'daire' | 'yali' | 'yat' | 'jet' | 'ada' | 'kulup';

export interface YearReport {
  year: number;
  revenue: number;
  exportRevenue: number;
  profit: number;
  tax: number;
  worthFrom: number;
  worthTo: number;
  inflation: number;
  bestFirm: string | null;
  bestAsset: AssetId | null;
  bestAssetGain: number;
  rankTr: number | null;
}

/** Mağazanın bir günlük kaydı; tutarlar tam liraya yuvarlanır */
export interface DayLog {
  day: number;
  revenue: number;
  profit: number;
  sold: number;
  /** İç talep + ihracat talebi (birim) */
  demand: number;
  /** Karşılanamayan talep (birim) */
  lost: number;
  /** Mağazaya giren kişi */
  customers: number;
}

export interface Firm {
  id: string;
  sector: SectorId;
  name: string;
  stage: number;
  foundedDay: number;
  workers: number;
  /** Tam kadronun ne kadarı hedefleniyor (0.25–1) */
  staffing: number;
  /** Piyasa ortalamasına göre maaş çarpanı */
  wage: number;
  /** Piyasa ortalamasına göre fiyat çarpanı */
  price: number;
  /** Pazarlama kademesi 0–4 */
  marketing: number;
  up: Record<UpgradeId, number>;
  quality: number;
  brand: number;
  morale: number;
  stock: number;
  /** Oyuncunun payı (halka arzdan sonra < 1) */
  ownership: number;
  exports: Partial<Record<CountryId, number>>;
  /** Yumuşatılmış aylık kâr */
  profitEma: number;
  monthProfit: number;
  profitHist: number[];
  closedDays: number;
  boost: { mult: number; days: number } | null;
  last: Flow;
  /** Mağaza boyu: 0 küçük, 1 orta, 2 büyük, 3 çok büyük (aşamadan bağımsız) */
  store: number;
  /** Merkez dışındaki şube sayısı */
  branches: number;
  /** Son 30 gün; en yeni sonda */
  days: DayLog[];
  /** Süren kampanya; `until` kampanyanın son günü */
  campaign: { id: CampaignId; until: number } | null;
  /** Kampanyanın yeniden açılabileceği gün */
  cooldowns: Partial<Record<CampaignId, number>>;
  manager: Manager | null;
}

export interface AssetState {
  price: number;
  hist: number[];
  /** Borsadan çıkarıldıysa yeniden işlem göreceği gün */
  delistedUntil: number | null;
}

export interface Position {
  qty: number;
  /** Toplam maliyet (₺) */
  cost: number;
}

export interface Macro {
  regime: Regime;
  mood: number;
  inflation: number;
  rate: number;
  fx: number;
  fxHist: number[];
  cpi: number;
  usCpi: number;
  shipping: number;
}

export interface Impact {
  days: number;
  /** Günlük ek getiri */
  assets?: Partial<Record<AssetId, number>>;
  /** Talep çarpanı */
  sectors?: Partial<Record<SectorId, number>>;
  allDemand?: number;
  exportDemand?: number;
  shipping?: number;
}

export interface NewsItem {
  id: number;
  day: number;
  title: string;
  body: string;
  kind: 'ekonomi' | 'piyasa' | 'borsa' | 'soylenti' | 'sirket' | 'zirve' | 'rakip';
  tone: 'iyi' | 'kotu' | 'notr';
  /** Haberin oynattığı varlıklar: `r` o anki değişim, `p` haberden hemen sonraki fiyat. İlki haberin öznesidir. */
  moves?: { id: AssetId; r: number; p: number }[];
}

/** Bir çeyreğin bilançosu (milyar ₺) */
export interface Quarter {
  day: number;
  revenue: number;
  profit: number;
  expected: number;
}

/** Borsadaki bir şirketin oyun içindeki gelişimi */
export interface Company {
  /** Gelişmelerin kalıcı değer etkisi (log); 0 = kuruluş düzeyi */
  f: number;
  /** Son sekiz çeyrek; en yeni sonda */
  q: Quarter[];
  /** Son analist raporu */
  view: { day: number; target: number } | null;
}

export type StoryKind = 'yatirim' | 'ihale' | 'urun' | 'inceleme' | 'birlesme' | 'grev';
/** Sonucu bekleyen şirket gelişmesi */
export interface Story {
  id: number;
  kind: StoryKind;
  asset: AssetId;
  other: AssetId | null;
  from: number;
  due: number;
}

export interface Pending {
  id: string;
  firmId: string | null;
  amount: number;
}

export interface Rich {
  /** Kurgusal şirket ya da holding adı */
  name: string;
  field: string;
  worth: number;
}

export interface MonthRecord {
  day: number;
  revenue: number;
  exportRevenue: number;
  profit: number;
  tax: number;
  interest: number;
  netWorth: number;
}

export interface GameState {
  version: number;
  rng: number;
  day: number;
  playerName: string;
  holdingName: string;
  cash: number;
  loan: number;
  deposit: number;
  firms: Firm[];
  positions: Partial<Record<AssetId, Position>>;
  macro: Macro;
  assets: Record<AssetId, AssetState>;
  sectorIdx: Record<SectorId, number>;
  impacts: Impact[];
  rumors: { day: number; eventId: string; real: boolean }[];
  ventures: { day: number; name: string; amount: number; mult: number }[];
  news: NewsItem[];
  newsSeq: number;
  companies: Partial<Record<AssetId, Company>>;
  stories: Story[];
  pending: Pending | null;
  nextChoiceDay: number;
  rich: { tr: Rich[]; world: Rich[] };
  bestRank: { tr: number | null; world: number | null };
  /** Son işlenen günün holding toplamı; kredi faizi gidere dâhildir, ay sonu vergisi değildir */
  today: { revenue: number; cost: number; profit: number; sold: number; customers: number };
  /** Son 60 gün; `net` o günün sonundaki net servet (₺) */
  dayHist: { day: number; revenue: number; profit: number; net: number }[];
  month: { revenue: number; exportRevenue: number; profit: number; interest: number };
  taxLoss: number;
  ledger: MonthRecord[];
  goals: string[];
  distressDays: number;
  bankrupt: boolean;
  rivals: Record<SectorId, Rival[]>;
  /** Alınan prestij varlıkları ve satın alındıkları gün */
  luxuries: Partial<Record<LuxuryId, number>>;
  /** Aylık net servet ($) */
  worthHist: number[];
  stats: { revenue: number; exportRevenue: number; profit: number; tax: number; interest: number; decisions: number; trades: number; tradeProfit: number; peakUsd: number };
  yearStart: { worthUsd: number; cpi: number; prices: Partial<Record<AssetId, number>> };
  yearReport: YearReport | null;
  /** Öğreticideki adım; null ise öğretici kapalı */
  tutorial: number | null;
}
