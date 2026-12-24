import { BASE_WAGE, MARKETING, SECTORS, SECTOR_IDS } from './data';
import { maintainCost, renewCost } from './care';
import { addNews } from './economy';
import { baseRevenue, brandTarget, forecastMonth, workersNeeded } from './firm';
import { chance, clamp, normal, pick, rand, type HasRng } from './rng';
import type { Firm, GameState, LuxuryId, Manager, ManagerSkill, Rival, SectorId } from './types';

/* ---------------------------------------------------------------- Rakipler */

/** Tamamı hayalî. İlk üçü açılışta piyasadadır, kalanlar batanların yerini alır. */
const RIVAL_NAMES: Record<SectorId, string[]> = {
  gida: ['Başakhan Gıda', 'Tatpınar', 'Kervan Bisküvi', 'Sofram Un', 'Başakdere', 'Lezzethan'],
  tekstil: ['İpekhan Giyim', 'Moda Merter', 'Dokuma Diyarı', 'Kumaşhane', 'Terziler Grubu', 'Pamuk Yolu'],
  mobilya: ['Cevizli Mobilya', 'Evimiz Koltuk', 'Ahşapçılar', 'Konak Mobilya', 'Yuva Tasarım', 'Meşe Grubu'],
  elektronik: ['Voltanay', 'Pusula Elektronik', 'Mikrohan', 'Devre Dünyası', 'Parlak Ekran', 'Anadolu Devre'],
  otomotiv: ['Yıldırımhan Galeri', 'Motorhan Otomotiv', 'Tekersan Oto', 'Direksiyon Dünyası', 'Bozkır Motor', 'Şanzımanoğlu'],
  kozmetik: ['Gülşah Kozmetik', 'Lavanta Evi', 'Papatyam', 'Işıltı Bakım', 'Zambak Güzellik', 'Defne Sabun'],
  tarim: ['Bereketli Ova', 'Yeşil Vadi Tarım', 'Toprakana', 'Çukurova Hasat', 'Bahçeşen', 'Günebakan'],
  yapi: ['Kaleburç Yapı', 'Taşkent Seramik', 'Betonhan', 'Temelsan', 'Çatı Dünyası', 'Granitoğlu'],
  lojistik: ['Tez Kurye', 'Yolbilen Nakliyat', 'Kervansaray Kargo', 'Uzunyol Lojistik', 'Dörtnala Kargo', 'Rampahan'],
  turizm: ['Mavi Pancur Otelleri', 'Begonvil Tatil', 'Yakamoz Konakları', 'Deniz Kapısı Otel', 'Zeytinlik Tatil Köyleri', 'Martı Yuvası Otel'],
  restoran: ['Közde Usta', 'Tandır Sokağı', 'Bol Kepçe Lokantaları', 'Lokmahane', 'Çıtır Durak', 'Ocakbaşı Meydanı'],
  yazilim: ['Kodhane', 'Bulutay Yazılım', 'Sıfır Bir Stüdyo', 'Algoritma Evi', 'Pikselgen', 'Mantıksal Yazılım'],
  saglik: ['Şifahan Hastanesi', 'Nabız Tıp Merkezi', 'Güneşli Poliklinik', 'Anadolu Hekim Evi', 'Yeni Umut Hastaneleri', 'Papatya Kliniği'],
};
const SIZES = [160, 340, 560];
/** Listede adı geçmeyen yüzlerce küçük işletme */
const OTHERS = 760;

export const makeRivals = (s: HasRng): Record<SectorId, Rival[]> =>
  Object.fromEntries(
    SECTOR_IDS.map((id) => [
      id,
      SIZES.map((size, i): Rival => ({ name: RIVAL_NAMES[id][i], size, strength: 0.92 + rand(s) * 0.16, move: null, goneUntil: null })),
    ]),
  ) as Record<SectorId, Rival[]>;

const pressure = (r: Rival) =>
  r.goneUntil !== null ? 0 : r.strength * (r.move?.kind === 'fiyat' ? 1.3 : r.move?.kind === 'reklam' ? 1.18 : 1);

/** Rakiplerin iç talebinize etkisi: 1 = normal, 1'in üstü size yarar */
export function rivalFactor(s: GameState, sector: SectorId): number {
  const list = s.rivals[sector];
  const p = list.reduce((n, r) => n + pressure(r), 0) / list.length;
  return clamp(1.35 - 0.35 * p, 0.75, 1.25);
}

/** İç pazardaki paylar (0–1); ilk kayıt oyuncunun şirketidir */
export function marketShares(s: GameState, f: Firm): { name: string; share: number; me: boolean; note: string | null }[] {
  const S = SECTORS[f.sector];
  const mine = Math.max(0, f.last.sold - (f.last.exportRevenue > 0 ? f.last.sold * (f.last.exportRevenue / Math.max(1, f.last.revenue)) : 0));
  const rows = s.rivals[f.sector].filter((r) => r.goneUntil === null).map((r) => ({
    name: r.name, units: S.cap * r.size * pressure(r), me: false,
    note: r.move ? (r.move.kind === 'fiyat' ? 'Fiyat kırıyor' : 'Reklam atağında') : null,
  }));
  rows.push({ name: 'Diğer firmalar', units: S.cap * OTHERS, me: false, note: null });
  const total = mine + rows.reduce((n, r) => n + r.units, 0);
  return [{ name: f.name, units: mine, me: true, note: null as string | null }, ...rows].map(({ units, ...r }) => ({ ...r, share: total > 0 ? units / total : 0 }));
}

/** Ayda bir: rakipler güçlenir, zayıflar, hamle yapar, bazen batar */
export function stepRivals(s: GameState) {
  s.rivals = { ...s.rivals };
  for (const id of SECTOR_IDS) {
    const mine = s.firms.some((f) => f.sector === id);
    s.rivals[id] = s.rivals[id].map((old) => {
      if (old.goneUntil !== null) {
        if (s.day < old.goneUntil) return old;
        const used = s.rivals[id].map((r) => r.name);
        const name = pick(s, RIVAL_NAMES[id].filter((n) => !used.includes(n) && !s.group.some((x) => x.name === n)));
        if (mine) addNews(s, { title: `${name} piyasaya girdi`, body: `${SECTORS[id].name} sektöründe yeni bir rakibiniz var.`, tone: 'notr', kind: 'rakip' });
        return { ...old, name, strength: 0.8, goneUntil: null };
      }
      const r: Rival = { ...old, strength: clamp(old.strength + (1 - old.strength) * 0.05 + normal(s) * 0.025, 0.7, 1.3), move: old.move && old.move.days > 30 ? { ...old.move, days: old.move.days - 30 } : null };
      if (chance(s, s.macro.regime === 'kriz' ? 0.012 : 0.0025)) {
        if (mine) addNews(s, { title: `${r.name} iflas etti`, body: 'Müşterileri yeni adres arıyor; bir süre talebiniz artacak.', tone: 'iyi', kind: 'rakip' });
        return { ...r, move: null, goneUntil: s.day + 180 + Math.floor(rand(s) * 180) };
      }
      if (!r.move && chance(s, 0.045)) {
        const kind = chance(s, 0.55) ? 'fiyat' : 'reklam';
        if (mine) {
          addNews(s, kind === 'fiyat'
            ? { title: `${r.name} fiyat kırdı`, body: 'Birkaç ay müşterilerinizin bir kısmı ona kayabilir.', tone: 'kotu', kind: 'rakip' }
            : { title: `${r.name} reklam atağına geçti`, body: 'Her yerde onun afişleri var. Marka gücünüzü koruyun.', tone: 'kotu', kind: 'rakip' });
        }
        r.move = { kind, days: 60 + Math.floor(rand(s) * 60) };
      }
      return r;
    });
  }
}

/* ---------------------------------------------------------- Genel müdürler */

export const SKILLS: Record<ManagerSkill, { name: string; icon: string; effect: (level: number) => string }> = {
  uretim: { name: 'Operasyoncu', icon: 'cog', effect: (l) => `Günlük kapasite +%${2 + 2 * l}` },
  satis: { name: 'Satışçı', icon: 'handshake', effect: (l) => `İç talep +%${2 + 2 * l}` },
  finans: { name: 'Maliyetçi', icon: 'calculator', effect: (l) => `Girdi maliyeti −%${2 + 2 * l}` },
};
const BOSS_FIRST = ['Ayşegül', 'Murat', 'Zerrin', 'Hakan', 'Nihal', 'Serdar', 'Berna', 'Tolga', 'Filiz', 'Cihan', 'Sevgi', 'Onur'];
const BOSS_LAST = ['Aksoylu', 'Yurtsever', 'Tekinalp', 'Bozdağlı', 'Işıklar', 'Korkmazer', 'Ergüven', 'Yazıcılar', 'Toprakçı', 'Gürsoylu'];

/** Aylık maaş (₺): büyük şirketi yönetmek daha pahalıdır */
export const managerCost = (f: Firm, m: Manager, cpi: number) =>
  Math.max(BASE_WAGE * 1.2 * cpi, baseRevenue(f.sector, f.stage, cpi) * 30 * 0.012) * (0.7 + 0.3 * m.level);

/** Her çeyrekte yenilenen üç aday; durumu değiştirmez, aynı çeyrekte aynı adayları verir */
export function managerCandidates(s: GameState, f: Firm): Manager[] {
  let h = Math.floor(s.day / 90) * 7919;
  for (const ch of f.id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const r = { rng: h };
  return (['uretim', 'satis', 'finans'] as const).map((skill) => ({
    name: `${pick(r, BOSS_FIRST)} ${pick(r, BOSS_LAST)}`, skill, level: 1 + Math.floor(rand(r) * Math.min(3, 1 + f.stage)), auto: true,
  }));
}

/** Yetkili müdür iki haftada bir fiyat, kadro ve reklamı küçük adımlarla düzeltir (f taslaktır) */
export function managerWork(s: GameState, f: Firm) {
  if (!f.manager?.auto || f.closedDays > 0) return;
  const calm = { ...f, boost: null, campaign: null };
  // Tüm makul bileşimlere bakar, en iyisine doğru birer adım atar
  let best = -Infinity;
  let goal = { price: f.price, staffing: f.staffing };
  const crew = workersNeeded(f);
  for (const price of [0.85, 0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2, 1.3, 1.4]) {
    for (const staffing of [0.4, 0.55, 0.7, 0.85, 1]) {
      const p = forecastMonth(s, { ...calm, price, staffing, workers: Math.max(1, Math.round(crew * staffing)) }).profit;
      if (p > best) {
        best = p;
        goal = { price, staffing };
      }
    }
  }
  const toward = (from: number, to: number) => Math.round((from + clamp(to - from, -0.05, 0.05)) * 100) / 100;
  // İşi ayakta tutar ama ucuza getirmez: bakım ve yenileme patronun yaptırdığından pahalıdır
  if (s.cash > 0 && f.cond < 55) { s.cash -= maintainCost(f, s.macro.cpi) * 1.3; f.cond = 100; }
  if (s.cash > 0 && f.fresh < 55) { s.cash -= renewCost(f, s.macro.cpi) * 1.3; f.fresh = 90; }
  f.price = toward(f.price, goal.price);
  f.priceGoal = f.price;
  f.staffing = toward(f.staffing, goal.staffing);
  // Reklamın karşılığı marka yerleşince gelir: her kademe, varacağı marka gücüyle tartılır
  const worth = (marketing: number) => forecastMonth(s, { ...calm, ...goal, marketing, workers: Math.max(1, Math.round(crew * goal.staffing)), brand: brandTarget({ ...calm, marketing }, prestige(s)) }).profit;
  const top = s.cash < 0 ? 1 : f.manager.skill === 'satis' ? 4 : 3;
  let ads = 0;
  for (let k = 1; k <= top; k++) if (worth(k) > worth(ads)) ads = k;
  f.marketing = clamp(f.marketing + Math.sign(ads - f.marketing), 0, MARKETING.length - 1);
  if (f.wage < Math.min(1.1, f.wageGoal) - 0.03) f.wage = Math.min(1.1, f.wageGoal);
  else if (f.morale < 48 && f.wage < 1.1) f.wage = Math.round((f.wage + 0.05) * 100) / 100;
}

/* --------------------------------------------------------- Prestij yaşamı */

export interface Luxury {
  id: LuxuryId;
  name: string;
  icon: string;
  price: number;
  /** Geri satışta elde kalan oran */
  keep: number;
  /** Aylık bakım, fiyata oranla */
  upkeep: number;
  prestige: number;
  note: string;
}
export const LUXURIES: Record<LuxuryId, Luxury> = {
  araba: { id: 'araba', name: 'Klasik otomobil', icon: 'car-sports', price: 3e6, keep: 0.7, upkeep: 0.004, prestige: 0.5, note: 'Toplantıya biraz erken gelmeyi öğretir.' },
  daire: { id: 'daire', name: 'Şehir manzaralı daire', icon: 'home-city', price: 1.5e7, keep: 0.92, upkeep: 0.002, prestige: 0.5, note: 'Değerini en iyi koruyan harcama.' },
  yali: { id: 'yali', name: 'Boğaz’da yalı', icon: 'home-group', price: 3e8, keep: 0.92, upkeep: 0.002, prestige: 1, note: 'İş yemekleri artık evde.' },
  yat: { id: 'yat', name: 'Yat', icon: 'sail-boat', price: 9e8, keep: 0.65, upkeep: 0.008, prestige: 1, note: 'İki mutlu gün: aldığın gün ve sattığın gün.' },
  jet: { id: 'jet', name: 'Özel jet', icon: 'airplane', price: 3e9, keep: 0.65, upkeep: 0.008, prestige: 1.5, note: 'Üç ülkede aynı gün imza.' },
  ada: { id: 'ada', name: 'Küçük bir ada', icon: 'island', price: 1.2e10, keep: 0.88, upkeep: 0.003, prestige: 1.5, note: 'Telefonun çekmediği tek yer.' },
  kulup: { id: 'kulup', name: 'Futbol kulübü', icon: 'soccer', price: 4e10, keep: 0.75, upkeep: 0.01, prestige: 2.5, note: 'Para kazandırmaz ama herkes adını bilir.' },
};
export const LUXURY_IDS = Object.keys(LUXURIES) as LuxuryId[];
export const luxuryPrice = (s: GameState, id: LuxuryId) => LUXURIES[id].price * s.macro.cpi;
const owned = (s: GameState) => LUXURY_IDS.filter((id) => s.luxuries[id] !== undefined);
export const luxuryValue = (s: GameState) => owned(s).reduce((n, id) => n + luxuryPrice(s, id) * LUXURIES[id].keep, 0);
export const luxuryUpkeep = (s: GameState) => owned(s).reduce((n, id) => n + luxuryPrice(s, id) * LUXURIES[id].upkeep, 0);
export const prestige = (s: GameState) => owned(s).reduce((n, id) => n + LUXURIES[id].prestige, 0);

