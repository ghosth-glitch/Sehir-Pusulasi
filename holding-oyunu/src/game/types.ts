export type SectorId = 'gida' | 'tekstil' | 'mobilya' | 'elektronik' | 'otomotiv' | 'kozmetik' | 'tarim' | 'yapi'
  | 'lojistik' | 'turizm' | 'restoran' | 'yazilim' | 'saglik';
export type AssetId =
  | 'altin' | 'gumus' | 'petrol' | 'bakir' | 'bugday'
  | 'usd' | 'btc'
  | 'endeks' | 'enerji' | 'havayolu' | 'banka' | 'tekno' | 'gyo'
  | 'dogalgaz' | 'kahve' | 'pamuk' | 'eur' | 'eth' | 'tahvil' | 'dunya'
  | 'ruzgar' | 'denizci' | 'sigorta' | 'cip' | 'oyun' | 'telekom' | 'medya' | 'cimento' | 'celik' | 'maden' | 'oto'
  | 'savunma' | 'ilac' | 'market' | 'besin' | 'dokuma' | 'otel'
  | 'sol' | 'pati' | 'simit' | 'roket' | 'dedem' | 'uzayli'
  | 'gbp' | 'lityum' | 'hastane' | 'kurye' | 'icecek' | 'uzay' | 'baklava' | 'kedi';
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
  /** Genel müdür ve kilit elemanların maaşı */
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

export type StaffRole = 'usta' | 'satis' | 'alim' | 'ik';
export type StaffTrait = 'caliskan' | 'sadik' | 'hirsli' | 'huysuz' | 'ogretici' | 'dengeli';
/** Adıyla tanınan kilit eleman */
export interface Employee {
  id: string;
  name: string;
  role: StaffRole;
  age: number;
  years: number;
  cv: number;
  /** Gerçek beceri (1–5) */
  skill: number;
  trait: StaffTrait;
  /** Aylık maliyet biriminin katı */
  pay: number;
  since: number;
  /** 0–100; düşükse ayrılır */
  loyalty: number;
  /** İşe alınmadan önce görüşüldü mü */
  known: boolean;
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
  /** Eğitimi süren işçiler (kesirli olabilir) */
  rookies: number;
  team: Employee[];
  /** Bu ay görüşülen adaylar */
  met: string[];
  /** Tesisin bakımı ve ürünün yeniliği, 0–100 */
  cond: number;
  fresh: number;
  /** Oyuncunun son belirlediği fiyat ve maaş; enflasyon bunlardan uzaklaştırır */
  priceGoal: number;
  wageGoal: number;
  /** İkramiye verilen günler; coşkunun ve motivasyon düşüşünün kalan günü */
  bonuses: number[];
  cheer: number;
  slump: number;
  /** Yalnız taşımacılıkta */
  fleet: Vehicle[];
}

export interface AssetState {
  price: number;
  hist: number[];
  /** Küçük kriptoda süren çılgınlığın kalan günü */
  heat?: number;
}

export interface Position {
  qty: number;
  /** Toplam maliyet (₺) */
  cost: number;
  /** `lockDay` günü alınan `lockQty` adet, ertesi güne kadar satılamaz */
  lockDay?: number;
  lockQty?: number;
  /** Otomatik satış: zarar (0,25 = −%25) ve kâr (1 = +%100) sınırı */
  stop?: number;
  take?: number;
  /** İz süren zarar kes: en yüksek fiyattan (`top`, ₺) bu kadar gerileyince satar */
  trail?: number;
  top?: number;
}

/** Fiyat beklenen düzeye gelince çalışan emir; `price` kotasyon fiyatıdır */
export interface LimitOrder {
  id: number;
  asset: AssetId;
  side: 'al' | 'sat';
  price: number;
  /** Alımda ₺ tutar, satışta payın oranı (0–1) */
  amount: number;
  since: number;
}
/** Düzenli alım talimatı */
export interface BuyPlan { asset: AssetId; amount: number; every: number; next: number }
/** Kendiliğinden çalışan bir emrin kaydı */
export interface Fill { day: number; asset: AssetId; kind: 'zarar kes' | 'kâr al' | 'iz süren' | 'limit alış' | 'limit satış' | 'düzenli alım' | 'masa alış' | 'masa satış'; amount: number; pl?: number }

/** Büyük işlemin ertesi gün piyasada uyandıracağı yankı; `size` fiyatı itme (log), sonuçlanan kayıt sabıka olarak kalır */
export interface WhaleOp { asset: AssetId; day: number; size: number; done: boolean; /** Fon grubunun işi */ fund?: true }
export interface ProbeCase { asset: AssetId; due: number; fine: number; fund?: true }

export type TipSide = 'al' | 'sat';
/** Yatırım masasının tavsiyesi; fiyatlar kotasyon birimindedir */
export interface Tip {
  id: number;
  day: number;
  asset: AssetId;
  side: TipSide;
  price: number;
  target: number;
  stop: number;
  /** Masanın kendine güveni, 1–5 */
  conf: number;
  why: string[];
  /** Karşı görüş: raporun yanılabileceği yer */
  con?: string;
  due: number;
  /** Sonuçlandıysa tavsiye yönündeki getiri */
  result?: number;
  closed?: number;
}
export interface Desk {
  /** 0 = kurulmadı */
  level: number;
  since: number;
  tips: Tip[];
  nextTip: number;
  hit: number;
  miss: number;
  /** Masa tavsiyelerini kendi bütçesiyle uygulasın mı */
  auto: boolean;
  budget: number;
  /** Masanın kendi aldığı paylar ve toplam sonucu */
  book: Partial<Record<AssetId, { qty: number; cost: number; tip: number }>>;
  profit: number;
}

export type FundDeskId = 'hazine' | 'borsa' | 'emtia' | 'tahta';
export type FundStyle = 'temkinli' | 'dengeli' | 'atak';
export interface FundHold { asset: AssetId; qty: number; cost: number; by: FundDeskId; day: number; due: number; stop: number }
/** Fiyat şişirme operasyonu: sessizce topla, bir günde patlat, kalabalığa boşalt */
export interface FundOp { asset: AssetId; step: 'topla' | 'patlat' | 'bosalt'; day: number; left: number; qty: number; whole: number; cost: number; got: number; budget: number }
/** Fon grubu; tutarlar ₺, getiri pay fiyatıyla izlenir */
export interface Fund {
  since: number;
  style: FundStyle;
  /** Fiyatla oynama izni */
  rig: boolean;
  cash: number;
  units: number;
  /** Primin hesaplandığı en yüksek pay fiyatı ve ay başındaki fiyat */
  high: number;
  open: number;
  in: number;
  out: number;
  holds: FundHold[];
  op: FundOp | null;
  opRest: number;
  hist: number[];
  months: { day: number; r: number }[];
  pl: Record<FundDeskId, number>;
  log: { day: number; by: FundDeskId | null; text: string; pl?: number }[];
  exit: { amount: number; due: number; all: boolean } | null;
  fees: number;
  /** Kuruluş günündeki fiyat düzeyi */
  cpi: number;
}

export type NationId =
  | 'abd' | 'cin' | 'almanya' | 'japonya' | 'hindistan' | 'ingiltere' | 'fransa' | 'italya' | 'kanada' | 'brezilya'
  | 'rusya' | 'meksika' | 'avustralya' | 'guneykore' | 'ispanya' | 'endonezya' | 'hollanda' | 'suudi' | 'isvicre' | 'polonya'
  | 'belcika' | 'arjantin' | 'isvec' | 'singapur' | 'bae' | 'avusturya' | 'tayland' | 'norvec' | 'vietnam' | 'filipinler'
  | 'danimarka' | 'kolombiya' | 'malezya' | 'guneyafrika' | 'misir' | 'romanya' | 'cekya' | 'sili' | 'finlandiya' | 'kazakistan'
  | 'peru' | 'irak' | 'cezayir' | 'yunanistan' | 'macaristan' | 'katar' | 'nijerya' | 'kuveyt' | 'fas' | 'kenya'
  | 'ozbekistan' | 'bulgaristan' | 'angola' | 'hirvatistan' | 'fildisi' | 'gana' | 'tanzanya' | 'kongo' | 'tunus' | 'urdun'
  | 'zambiya' | 'mogolistan' | 'botsvana' | 'kirgizistan';
export interface Nation {
  /** Yıllık ekonomi büyüklüğü ($, başlangıç fiyatlarıyla) */
  gdp: number;
  /** Gerginlik ve oyuncuya güven, 0–100 */
  stress: number;
  trust: number;
  /** Medyadan gelen, zamanla sönen etki */
  sway: number;
  /** Dost yönetimin kurulduğu gün; yoksa 0 */
  mine: number;
  /** Oyuncunun ülkeye giremediği son gün */
  ban: number;
  /** Yeni sosyal yardımın ilk günü ve savaş yıkıntısının son günü */
  aid: number;
  ruin: number;
}
/** Devlete verilen kredi, $. `late` gecikmenin, `court` kararın günü; yoksa 0 */
export interface NationLoan { id: number; to: NationId; why: 'butce' | 'altyapi' | 'imar' | 'savunma' | 'baris'; usd: number; rate: number; from: number; due: number; late: number; court: number; soft: boolean; got: number; /** Ödeyemeyen ülkenin borca karşılık önerdiği hak */ offer?: RightId }
export type RightId = 'petrol' | 'gaz' | 'maden' | 'elektrik' | 'otoyol' | 'telekom' | 'liman' | 'havayolu';
/** İşletme hakkı: `part` ülkedeki varlığın payı, `size` hakkın ilk değeri ($, başlangıç fiyatlarıyla) */
export interface NationRight { id: number; to: NationId; kind: RightId; part: number; size: number; from: number; until: number; got: number; run?: RightRun }
/** Oyuncunun kendisinin yönettiği işletme */
export interface RightRun {
  name?: string;
  tempo: 0 | 1 | 2;
  crew: 0 | 1 | 2;
  share: 0 | 1 | 2;
  /** Donanımın durumu, 0–100 */
  cond: number;
  /** Yapılan yatırım sayısı ve gelire etkisi (hak büyürse etki seyrelir) */
  level: number;
  gain: number;
  auto: boolean;
  since: number;
  hist: number[];
  /** Yerel müdüre bırakıldı */
  left?: boolean;
}
export interface Bribe { to: NationId; kind: RightId; tier: number; usd: number; due: number }
export interface NationOp { to: NationId; op: 'secim' | 'hareket'; due: number }
export interface War {
  a: NationId;
  b: NationId;
  from: number;
  /** +100 a kazanır, −100 b kazanır */
  front: number;
  peace: number;
  skill: [number, number];
  /** Oyuncunun silah parası verdiği taraflar */
  armed: NationId[];
  help: number;
  /** Bitişin fiyatlara şimdiden yazılmış payı */
  priced: number;
  called: boolean;
  exposed: boolean;
}
export interface Nations {
  list: Record<NationId, Nation>;
  loans: NationLoan[];
  ops: NationOp[];
  rights?: NationRight[];
  /** Yanıtı beklenen rüşvetler */
  bribes?: Bribe[];
  /** Dünya gündemini belirleyen büyük savaş ve bölgesel çatışmalar */
  war: War | null;
  fronts?: War[];
  summit: { due: number; saga: string } | null;
  summitRest: number;
  seq: number;
  lent: number;
  earned: number;
  lost: number;
  spent: number;
  /** Bu ay batan, henüz vergiden düşülmemiş para */
  owed: number;
  wars: number;
  /** Oyuncunun aracı olduğu barışlar */
  peace: number;
  rank: number;
  log: { day: number; text: string; usd?: number }[];
}

/** Kaldıraçlı vadeli işlem; `dir` 1 yükselişe, −1 düşüşe oynar */
export interface Future { id: number; asset: AssetId; dir: 1 | -1; lev: number; margin: number; open: number; day: number; paid: number; stop?: number; take?: number }

/** Oyuncunun çıkardığı kripto para; tutarlar $ */
export interface OwnCoin {
  name: string;
  since: number;
  /** Havuzdaki dolar ve coin; fiyat = usd / tokens */
  usd: number;
  tokens: number;
  /** Kurucuda duran, dolaşımda olmayan coin */
  treasury: number;
  /** 0–100 */
  trust: number;
  hype: number;
  holders: number;
  listings: number;
  spent: number;
  earned: number;
  lastSell: number;
  hist: number[];
}

export interface Macro {
  regime: Regime;
  mood: number;
  inflation: number;
  rate: number;
  fx: number;
  fxHist: number[];
  /** Fiyatların dengede sayıldığı kur; maliyet ve ihracat buna göre ölçülür */
  par: number;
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
  /** Kararın ilgili olduğu devlet kredisi */
  ref?: number;
}

export interface Rich {
  /** Kurgusal şirket ya da holding adı */
  name: string;
  field: string;
  worth: number;
}

export type SubPlan = 'buyume' | 'denge' | 'kar';
/** Holding grubundaki şirket payı */
export interface Sub {
  id: string;
  name: string;
  field: string;
  /** Şirketin tamamının değeri ($) */
  worth: number;
  share: number;
  /** Ödenen toplam (₺) */
  cost: number;
  since: number;
  plan: SubPlan;
  hist: number[];
  /** Bugüne kadar alınan kâr payı (₺) */
  paid: number;
}
/** Rekabet Kurulu onayı bekleyen satın alma; bedeli bloke */
export interface Deal {
  name: string;
  field: string;
  worth: number;
  share: number;
  price: number;
  due: number;
  /** Sektör rakibiyse */
  sector?: SectorId;
}
export type BankId = 'kule' | 'cinar' | 'turkuaz' | 'atlas';
export type FinancePolicy = 'siki' | 'dengeli' | 'gevsek';
/** Oyuncunun kredi veren şirketi; tutarlar ₺ */
export interface FinanceCo {
  name: string;
  since: number;
  cash: number;
  /** Halktan toplanan mevduat ve sermayenin kaç katına kadar toplanacağı */
  funds: number;
  leverage: number;
  /** Düzenli ödenen, geciken ve icradaki krediler */
  book: number;
  late: number;
  legal: number;
  rateAdd: number;
  policy: FinancePolicy;
  /** Güven, 0–100 */
  rep: number;
  /** Eski dosyalar kendiliğinden icraya gitsin mi */
  auto: boolean;
  called: number;
  served: number;
  repaid: number;
  lost: number;
  hist: number[];
  last: { lent: number; paid: number; late: number; recovered: number; loss: number; interest: number; fundCost: number; cost: number } | null;
}
export type SiteKind = 'forum' | 'haber' | 'pazar' | 'oyun' | 'video' | 'sosyal';
export type RegionId = 'avrupa' | 'amerika' | 'latin' | 'korfez' | 'hint' | 'dogu';
export type AgencyId = 'fjord' | 'lotus' | 'brodvey';
export type StarId = 'marin' | 'brandt' | 'vey' | 'cole' | 'bravo' | 'paloma' | 'selim' | 'zola' | 'meera' | 'tara' | 'neon' | 'kaito';
export interface Presence { since: number; /** Tanınırlık, 0–100 */ reach: number; /** Yerel ekip; yoksa makine çevirisi */ native: boolean; star?: { id: StarId; until: number } }
export interface Site {
  id: string;
  kind: SiteKind;
  name: string;
  since: number;
  /** Aylık etkin kullanıcı */
  users: number;
  quality: number;
  /** Fikrin tutma gücü (0–1) */
  potential: number;
  features: number;
  server: number;
  crew: number;
  promo: number;
  ads: number;
  monthProfit: number;
  profitEma: number;
  hist: number[];
  /** Vitrin rengi (LOOKS sırası) */
  look?: number;
  /** Yurt dışında açık bölgeler */
  world?: Partial<Record<RegionId, Presence>>;
  agency?: { id: AgencyId; until: number };
  /** Ücretli üyelik açık mı */
  premium?: boolean;
  /** Alınan plaket sayısı */
  medals?: number;
  /** Dünya reklamıyla gelip kalıcılığı henüz belli olmayanlar; değer hesabına yavaş yavaş girer */
  rush?: number;
}
export type VehicleId = 'panelvan' | 'kamyonet' | 'kamyon' | 'agir' | 'tir' | 'mega' | 'pervane' | 'orta' | 'jumbo' | 'yeni';
export interface Vehicle { model: VehicleId; n: number; leased: boolean; born: number }

export interface Term { bank?: BankId; amount: number; rate: number; days: number; until: number }
export interface Credit { bank?: BankId; left: number; rate: number; months: number; pay: number }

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
  terms: Term[];
  credits: Credit[];
  group: Sub[];
  /** Ana banka ve kredi notu (0–1900) */
  bank: BankId;
  score: number;
  finance: FinanceCo | null;
  sites: Site[];
  /** Çatı holdinge geçilen gün; teklifin yeniden sorulacağı gün */
  roof: number | null;
  roofAsk: number;
  deals: Deal[];
  /** Süren dünya gündemi */
  saga: { id: string; step: number; from: number; next: number } | null;
  lastSaga: string | null;
  /** Bu günden önce yeni gündem başlamaz */
  sagaRest: number;
  firms: Firm[];
  positions: Partial<Record<AssetId, Position>>;
  /** Büyük işlemlerin fiyatta bıraktığı, zamanla sönen itme (log) */
  push: Partial<Record<AssetId, number>>;
  ops: WhaleOp[];
  /** Sermaye Piyasası Kurulu dosyaları ve hisse alım yasağının bittiği gün */
  probe: { cases: ProbeCase[]; banUntil: number };
  limits: LimitOrder[];
  plans: BuyPlan[];
  fills: Fill[];
  futures: Future[];
  desk: Desk;
  /** Fon grubu; kurulmadıysa yok */
  fund?: Fund;
  /** Devletlerle ilişkiler; oyuncu yeterince büyüyünce açılır */
  nations?: Nations;
  /** Yılda bir verilen dünya reklamının sonuncusu */
  worldAd?: { day: number; tier: number; users: number };
  /** Tek seferlik bakır zirvesi: eski kayıtlar ilk ekimde bir kez yaşar, yeni oyunlarda yoktur */
  copperPeak?: 'bekliyor' | 'bitti';
  coin: OwnCoin | null;
  /** Yeni coin çıkarabileceği ilk gün */
  coinRest: number;
  watch: AssetId[];
  macro: Macro;
  assets: Record<AssetId, AssetState>;
  sectorIdx: Record<SectorId, number>;
  impacts: Impact[];
  rumors: { day: number; eventId: string; real: boolean; /** Söylenti fiyatın yarısını oynattı mı */ priced?: boolean }[];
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
