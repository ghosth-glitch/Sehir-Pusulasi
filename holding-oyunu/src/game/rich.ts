import { normal, pick, rand, type HasRng } from './rng';
import type { GameState, Rich } from './types';

/* Listedeki bütün şirketler kurgusaldır. Ad, alanla birlikte üretilir ki “… Lojistik” gerçekten lojistikçi olsun. */

interface Field {
  /** Türkçe ad ekleri */
  tr: string[];
  /** Uluslararası ad ekleri */
  en: string[];
  /** “-san” gibi sanayi kısaltması yakışır mı */
  maker?: boolean;
}
const FIELDS: Record<string, Field> = {
  Enerji: { tr: ['Enerji', 'Elektrik Üretim', 'Enerji Yatırımları'], en: ['Energy', 'Power', 'Petroleum'] },
  Perakende: { tr: ['Mağazacılık', 'Perakende', 'Market Zinciri'], en: ['Retail', 'Stores', 'Department Stores'] },
  Teknoloji: { tr: ['Teknoloji', 'Yazılım', 'Bilişim'], en: ['Technologies', 'Software', 'Semiconductor'] },
  İnşaat: { tr: ['İnşaat', 'Yapı', 'Taahhüt'], en: ['Construction', 'Engineering', 'Infrastructure'] },
  Bankacılık: { tr: ['Bankası', 'Yatırım Bankası', 'Finans'], en: ['Bank', 'Capital', 'Financial'] },
  Gıda: { tr: ['Gıda', 'Un ve Bisküvi', 'Süt Ürünleri'], en: ['Foods', 'Beverages', 'Dairy'], maker: true },
  Otomotiv: { tr: ['Otomotiv', 'Motor', 'Oto Sanayi'], en: ['Motors', 'Automotive', 'Mobility'], maker: true },
  Lojistik: { tr: ['Lojistik', 'Nakliyat', 'Denizcilik', 'Kargo'], en: ['Logistics', 'Shipping', 'Freight'] },
  Turizm: { tr: ['Turizm', 'Otelcilik', 'Otelleri'], en: ['Hotels', 'Resorts', 'Hospitality'] },
  İlaç: { tr: ['İlaç', 'Ecza', 'Biyoteknoloji'], en: ['Pharma', 'Biosciences', 'Laboratories'] },
  Medya: { tr: ['Medya', 'Yayıncılık', 'Yapım'], en: ['Media', 'Studios', 'Broadcasting'] },
  Madencilik: { tr: ['Madencilik', 'Maden', 'Mermer'], en: ['Mining', 'Resources', 'Minerals'], maker: true },
  Tekstil: { tr: ['Tekstil', 'İplik', 'Giyim'], en: ['Textiles', 'Apparel', 'Fashion House'], maker: true },
  Kimya: { tr: ['Kimya', 'Boya', 'Plastik'], en: ['Chemicals', 'Materials', 'Coatings'], maker: true },
  Tarım: { tr: ['Tarım', 'Tohumculuk', 'Çiftlikleri'], en: ['Agriculture', 'Farms', 'Grain'] },
};
const FIELD_NAMES = Object.keys(FIELDS);

const TR_FAMILY = [
  'Karataş', 'Denizalp', 'Yelkenci', 'Tunabaş', 'Akpınarlı', 'Sarıkayalı', 'Bozoklu', 'Gökmenler', 'Taşkıranoğlu', 'Uluçaylı', 'Ovalıgil',
  'Demirbilekli', 'Kavaklıoğlu', 'Saygınerler', 'Erkutlu', 'Pınarbaşlı', 'Dağdevirenler', 'Limancıoğlu', 'Hanedaroğlu', 'Kılavuzlar',
  'Çelikkanat', 'Mersinlioğlu', 'Topçubaşı', 'Kervancılar', 'Bakırcıgil', 'Değirmencioğlu', 'Selvili', 'Yağızer', 'Atlıhanlar', 'Kuyumcugil',
  'Sandıkçıoğlu', 'Gemicioğulları', 'Alaçamlı', 'Tellioğulları', 'Bağbancı', 'Kantarcıgil', 'Yörükhan', 'Fenerlioğlu', 'Karabeyliler', 'Süvarioğlu', 'Çakıroğulları', 'Harmancıgil',
];
const TR_PLACE = [
  'Kaçkar', 'Kuzey Yakası', 'Göksu Vadisi', 'Aladağlar', 'Körfez Yakası', 'Batı Toroslar', 'Yeditepe', 'Çoruh', 'Salda', 'Ihlara', 'Ege Rüzgârı',
  'Ulukayın', 'Kızılırmak', 'Yukarı Fırat', 'Kaz Dağı', 'Sarıçam', 'Akdeniz Feneri', 'Karasu', 'Ulugöl', 'Bozkır',
];
const TR_SHORT = ['KRB', 'DZA', 'YLK', 'TNB', 'BZK', 'GKM', 'ULÇ', 'DMB', 'SYG', 'ERK', 'PNB', 'HND', 'KVC', 'ÇLK', 'MRZ', 'ARB', 'OVG', 'KLV'];
const TR_ROOT = ['Bozok', 'Deniz', 'Yelken', 'Tuna', 'Çınar', 'Turna', 'Kervan', 'Pınar', 'Volkan', 'Toprak', 'Kartal', 'Poyraz', 'Selvi', 'Ergün', 'Mavi', 'Atlı'];
const TR_GROUP = ['Holding', 'Holding', 'Grubu', 'Şirketler Topluluğu', 'Yatırım Holding'];

/** Ülke kalıpları: kökler ve şirket türü */
const WORLD: { roots: string[]; form: string[] }[] = [
  { roots: ['Harlan & Whitcombe', 'Brannock', 'Dunmarrow', 'Silver Mesa', 'Redwood Hollow', 'Lakeshore Union', 'Copperfield West'], form: ['Inc.', 'Corp.', '& Co.'] },
  { roots: ['Ashcombe', 'Thornbury & Vale', 'Kingsmoor', 'Penhallow'], form: ['plc', 'Group plc'] },
  { roots: ['Eisenbrück', 'Hallerstedt', 'Rheinfels', 'Vossberg', 'Nordhafen'], form: ['AG', 'SE', 'GmbH'] },
  { roots: ['Moreaux', 'Castellane & Fils', 'Beauvallon', 'Maison Delorge'], form: ['S.A.', 'Groupe'] },
  { roots: ['Fontanelli', 'Valmarana', 'Costa Ligure', 'Bellandi'], form: ['S.p.A.'] },
  { roots: ['Grupo Villanuez', 'Grupo Altamira Sur', 'Casa Montoya', 'Grupo Pampero'], form: ['S.A.', 'S.A. de C.V.'] },
  { roots: ['Hashimori', 'Nakagami', 'Kitahama', 'Fujisawara', 'Aozora Maru'], form: ['K.K.', 'Holdings'] },
  { roots: ['Hanbyul', 'Daesong', 'Miraeon', 'Cheongho'], form: ['Group', 'Co., Ltd.'] },
  { roots: ['Zhengwei', 'Jinhe', 'Donghai Star', 'Longquan River'], form: ['Group', 'Co., Ltd.'] },
  { roots: ['Raghunate', 'Suryavan', 'Malabar Crown', 'Devkothari'], form: ['Industries Ltd.', 'Ltd.'] },
  { roots: ['Lindqvarn', 'Norrsken Vik', 'Björkhamn', 'Fjordheim'], form: ['AB', 'A/S', 'Oyj'] },
  { roots: ['Vandermoor', 'Stroombach', 'Oosterkade'], form: ['N.V.', 'B.V.'] },
  { roots: ['Al-Tahiri', 'Al-Zubarin', 'Qasr Al-Bahr', 'Dar Al-Noor'], form: ['Holding', 'PJSC'] },
  { roots: ['Okonjola', 'Adeyemisi', 'Kilima', 'Savanna Crest'], form: ['Group', 'Ltd.'] },
  { roots: ['Serra Dourada', 'Ipanora', 'Rio Verdejante'], form: ['S.A.', 'Participações'] },
  { roots: ['Southern Cross Ridge', 'Wattlebrook', 'Maple Sound', 'Northern Prairie'], form: ['Ltd.', 'Pty Ltd'] },
];

function trName(r: HasRng, field: string): string {
  const f = FIELDS[field];
  const kind = rand(r);
  if (f.maker && kind < 0.16) return `${pick(r, TR_ROOT)}san ${f.tr[0]}`;
  if (kind < 0.42) return `${pick(r, TR_FAMILY)} ${pick(r, TR_GROUP)}`;
  if (kind < 0.62) return `${pick(r, TR_FAMILY)} ${pick(r, f.tr)}`;
  if (kind < 0.82) return `${pick(r, TR_PLACE)} ${pick(r, f.tr)}`;
  return `${pick(r, TR_SHORT)} ${rand(r) < 0.35 ? 'Holding' : pick(r, f.tr)}`;
}

function worldName(r: HasRng, field: string): string {
  const c = pick(r, WORLD);
  return `${pick(r, c.roots)} ${pick(r, FIELDS[field].en)} ${pick(r, c.form)}`;
}

/** Adlar tekildir. Aynı aile ya da kısaltma ancak havuz daralınca ikinci kez görünür; aynı ailenin iki holdingi hiç olmaz. */
function namer(r: HasRng, make: (r: HasRng, field: string) => string) {
  const names = new Set<string>();
  const heads = new Map<string, number>();
  return (field: string): string => {
    for (let i = 0; ; i++) {
      const name = make(r, field);
      const head = name.split(' ').slice(0, name.startsWith('Grupo') ? 2 : 1).join(' ');
      const group = /(Holding|Grubu|Topluluğu)$/.test(name) ? `${head} (holding)` : name;
      if (names.has(name) || names.has(group) || (heads.get(head) ?? 0) > i / 40) continue;
      names.add(name).add(group);
      heads.set(head, (heads.get(head) ?? 0) + 1);
      return name;
    }
  };
}

const LIST = 100;

function makeList(s: HasRng, make: typeof trName, top: number, bottom: number): Rich[] {
  const nameFor = namer(s, make);
  const k = Math.log(top / bottom) / (LIST - 1);
  return Array.from({ length: LIST }, (_, i) => {
    const field = pick(s, FIELD_NAMES);
    return { name: nameFor(field), field, worth: top * Math.exp(-k * i) * (0.94 + rand(s) * 0.12) };
  }).sort((a, b) => b.worth - a.worth);
}

export const makeRich = (s: HasRng): GameState['rich'] => ({
  tr: makeList(s, trName, 9.2e9, 1.2e7),
  world: makeList(s, worldName, 4.1e11, 7e9),
});

/** Eski kayıtlardaki kişi adlarını şirket adına çevirir; alan, servet ve sıra korunur */
export function renameRich(r: HasRng, rich: GameState['rich']): GameState['rich'] {
  const rename = (list: Rich[], make: typeof trName) => {
    const nameFor = namer(r, make);
    return list.map((x) => {
      const field = FIELDS[x.field] ? x.field : pick(r, FIELD_NAMES);
      return { ...x, field, name: nameFor(field) };
    });
  };
  return { tr: rename(rich.tr, trName), world: rename(rich.world, worldName) };
}

/** Ayda bir: servetler ekonomiyle birlikte dalgalanır */
export function stepRich(s: GameState) {
  const wind = (s.macro.mood - 1) * 0.05 + 0.002;
  const step = (list: Rich[]) =>
    list
      .map((r) => ({ ...r, worth: r.worth * Math.exp(wind + normal(s) * 0.028) }))
      .sort((a, b) => b.worth - a.worth);
  s.rich = { tr: step(s.rich.tr), world: step(s.rich.world) };
}

/** Listeye girildiyse 1–100, girilmediyse null */
export function rankIn(list: Rich[], worthUsd: number): number | null {
  const above = list.filter((r) => r.worth > worthUsd).length;
  return above < LIST ? above + 1 : null;
}
