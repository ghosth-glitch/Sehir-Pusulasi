import type { NationId, RightId } from './types';

export const REGIONS = ['Amerika', 'Avrupa', 'Asya', 'Orta Doğu', 'Afrika'] as const;
export type Region = (typeof REGIONS)[number];
export interface NationInfo { name: string; of: string; dat: string; flag: string; region: Region; color: string; gdp: number; stress: number; rival: NationId; note: string }

/** Gerçek ülkeler, büyükten küçüğe; olaylar ve eşleşmeler kurgudur. Süren gerçek savaşların tarafları eşleştirilmez.
    `of` tamlayan, `dat` yönelme hâli; gdp yaklaşık yıllık ekonomi, $ */
export const NATION: Record<NationId, NationInfo> = {
  abd: { name: 'ABD', of: 'ABD’nin', dat: 'ABD’ye', flag: '🇺🇸', region: 'Amerika', color: '#22407C', gdp: 29e12, stress: 22, rival: 'cin', note: 'Dünyanın en büyük ekonomisi, doların evi.' },
  cin: { name: 'Çin', of: 'Çin’in', dat: 'Çin’e', flag: '🇨🇳', region: 'Asya', color: '#D0402F', gdp: 18.7e12, stress: 28, rival: 'abd', note: 'Dünyanın üretim merkezi.' },
  almanya: { name: 'Almanya', of: 'Almanya’nın', dat: 'Almanya’ya', flag: '🇩🇪', region: 'Avrupa', color: '#3B3B3B', gdp: 4.7e12, stress: 18, rival: 'fransa', note: 'Otomobil ve makine sanayisinin lideri.' },
  japonya: { name: 'Japonya', of: 'Japonya’nın', dat: 'Japonya’ya', flag: '🇯🇵', region: 'Asya', color: '#C2417C', gdp: 4.1e12, stress: 20, rival: 'guneykore', note: 'Teknoloji ve otomobil devi.' },
  hindistan: { name: 'Hindistan', of: 'Hindistan’ın', dat: 'Hindistan’a', flag: '🇮🇳', region: 'Asya', color: '#E08A2E', gdp: 3.9e12, stress: 36, rival: 'avustralya', note: 'En kalabalık ülke, hızla büyüyor.' },
  ingiltere: { name: 'Birleşik Krallık', of: 'Birleşik Krallık’ın', dat: 'Birleşik Krallık’a', flag: '🇬🇧', region: 'Avrupa', color: '#22407C', gdp: 3.6e12, stress: 24, rival: 'ispanya', note: 'Finansın başkentlerinden biri burada.' },
  fransa: { name: 'Fransa', of: 'Fransa’nın', dat: 'Fransa’ya', flag: '🇫🇷', region: 'Avrupa', color: '#3568DC', gdp: 3.2e12, stress: 28, rival: 'almanya', note: 'Havacılık, lüks tüketim ve nükleer enerji.' },
  italya: { name: 'İtalya', of: 'İtalya’nın', dat: 'İtalya’ya', flag: '🇮🇹', region: 'Avrupa', color: '#2A9D55', gdp: 2.4e12, stress: 30, rival: 'isvicre', note: 'Moda, makine ve turizm.' },
  kanada: { name: 'Kanada', of: 'Kanada’nın', dat: 'Kanada’ya', flag: '🇨🇦', region: 'Amerika', color: '#D0402F', gdp: 2.2e12, stress: 15, rival: 'rusya', note: 'Orman, petrol ve maden zengini.' },
  brezilya: { name: 'Brezilya', of: 'Brezilya’nın', dat: 'Brezilya’ya', flag: '🇧🇷', region: 'Amerika', color: '#2A9D55', gdp: 2.2e12, stress: 42, rival: 'arjantin', note: 'Demir, soya ve kahve ihracatçısı.' },
  rusya: { name: 'Rusya', of: 'Rusya’nın', dat: 'Rusya’ya', flag: '🇷🇺', region: 'Avrupa', color: '#3568DC', gdp: 2.1e12, stress: 44, rival: 'kanada', note: 'Petrol, doğalgaz ve maden zengini.' },
  meksika: { name: 'Meksika', of: 'Meksika’nın', dat: 'Meksika’ya', flag: '🇲🇽', region: 'Amerika', color: '#2A7D4F', gdp: 1.85e12, stress: 40, rival: 'kolombiya', note: 'Otomobil fabrikaları kuzey komşusuna çalışır.' },
  avustralya: { name: 'Avustralya', of: 'Avustralya’nın', dat: 'Avustralya’ya', flag: '🇦🇺', region: 'Asya', color: '#22407C', gdp: 1.8e12, stress: 14, rival: 'hindistan', note: 'Demir cevheri ve doğalgaz ihracatçısı.' },
  guneykore: { name: 'Güney Kore', of: 'Güney Kore’nin', dat: 'Güney Kore’ye', flag: '🇰🇷', region: 'Asya', color: '#3568DC', gdp: 1.75e12, stress: 22, rival: 'japonya', note: 'Çip, gemi ve elektronik üretir.' },
  ispanya: { name: 'İspanya', of: 'İspanya’nın', dat: 'İspanya’ya', flag: '🇪🇸', region: 'Avrupa', color: '#D9A021', gdp: 1.7e12, stress: 27, rival: 'ingiltere', note: 'Turizm ve rüzgâr enerjisinde önde.' },
  endonezya: { name: 'Endonezya', of: 'Endonezya’nın', dat: 'Endonezya’ya', flag: '🇮🇩', region: 'Asya', color: '#D0402F', gdp: 1.4e12, stress: 38, rival: 'malezya', note: 'Binlerce ada, dev nikel yatakları.' },
  hollanda: { name: 'Hollanda', of: 'Hollanda’nın', dat: 'Hollanda’ya', flag: '🇳🇱', region: 'Avrupa', color: '#E08A2E', gdp: 1.2e12, stress: 15, rival: 'belcika', note: 'Avrupa’nın en büyük limanı burada.' },
  suudi: { name: 'Suudi Arabistan', of: 'Suudi Arabistan’ın', dat: 'Suudi Arabistan’a', flag: '🇸🇦', region: 'Orta Doğu', color: '#2A7D4F', gdp: 1.1e12, stress: 26, rival: 'bae', note: 'Dünyanın en büyük petrol ihracatçılarından.' },
  isvicre: { name: 'İsviçre', of: 'İsviçre’nin', dat: 'İsviçre’ye', flag: '🇨🇭', region: 'Avrupa', color: '#D0402F', gdp: 940e9, stress: 8, rival: 'italya', note: 'Bankacılık, saat ve ilaç.' },
  polonya: { name: 'Polonya', of: 'Polonya’nın', dat: 'Polonya’ya', flag: '🇵🇱', region: 'Avrupa', color: '#C2417C', gdp: 910e9, stress: 26, rival: 'cekya', note: 'Avrupa’nın hızlı büyüyen sanayisi.' },
  belcika: { name: 'Belçika', of: 'Belçika’nın', dat: 'Belçika’ya', flag: '🇧🇪', region: 'Avrupa', color: '#3B3B3B', gdp: 660e9, stress: 22, rival: 'hollanda', note: 'Kimya, elmas ve çikolata.' },
  arjantin: { name: 'Arjantin', of: 'Arjantin’in', dat: 'Arjantin’e', flag: '🇦🇷', region: 'Amerika', color: '#5AA9E0', gdp: 630e9, stress: 60, rival: 'brezilya', note: 'Tahıl, et ve lityum zengini.' },
  isvec: { name: 'İsveç', of: 'İsveç’in', dat: 'İsveç’e', flag: '🇸🇪', region: 'Avrupa', color: '#3568DC', gdp: 610e9, stress: 12, rival: 'norvec', note: 'Demir, orman ve teknoloji.' },
  singapur: { name: 'Singapur', of: 'Singapur’un', dat: 'Singapur’a', flag: '🇸🇬', region: 'Asya', color: '#D0402F', gdp: 550e9, stress: 7, rival: 'filipinler', note: 'Asya’nın liman ve finans merkezi.' },
  bae: { name: 'BAE', of: 'BAE’nin', dat: 'BAE’ye', flag: '🇦🇪', region: 'Orta Doğu', color: '#3B3B3B', gdp: 540e9, stress: 14, rival: 'suudi', note: 'Petrol, havacılık ve ticaret.' },
  avusturya: { name: 'Avusturya', of: 'Avusturya’nın', dat: 'Avusturya’ya', flag: '🇦🇹', region: 'Avrupa', color: '#D0402F', gdp: 530e9, stress: 14, rival: 'macaristan', note: 'Makine, turizm ve hidroelektrik.' },
  tayland: { name: 'Tayland', of: 'Tayland’ın', dat: 'Tayland’a', flag: '🇹🇭', region: 'Asya', color: '#22407C', gdp: 530e9, stress: 40, rival: 'vietnam', note: 'Turizm ve otomobil üretimi.' },
  norvec: { name: 'Norveç', of: 'Norveç’in', dat: 'Norveç’e', flag: '🇳🇴', region: 'Avrupa', color: '#D0402F', gdp: 480e9, stress: 6, rival: 'isvec', note: 'Petrol gelirini fonda biriktirir.' },
  vietnam: { name: 'Vietnam', of: 'Vietnam’ın', dat: 'Vietnam’a', flag: '🇻🇳', region: 'Asya', color: '#D9A021', gdp: 480e9, stress: 32, rival: 'tayland', note: 'Elektronik ve tekstil fabrikaları büyüyor.' },
  filipinler: { name: 'Filipinler', of: 'Filipinler’in', dat: 'Filipinler’e', flag: '🇵🇭', region: 'Asya', color: '#3568DC', gdp: 460e9, stress: 41, rival: 'singapur', note: 'Genç nüfus, güçlü hizmet sektörü.' },
  danimarka: { name: 'Danimarka', of: 'Danimarka’nın', dat: 'Danimarka’ya', flag: '🇩🇰', region: 'Avrupa', color: '#D0402F', gdp: 430e9, stress: 9, rival: 'finlandiya', note: 'Deniz taşımacılığı, ilaç ve rüzgâr.' },
  kolombiya: { name: 'Kolombiya', of: 'Kolombiya’nın', dat: 'Kolombiya’ya', flag: '🇨🇴', region: 'Amerika', color: '#D9A021', gdp: 420e9, stress: 45, rival: 'meksika', note: 'Kahve, kömür ve petrol.' },
  malezya: { name: 'Malezya', of: 'Malezya’nın', dat: 'Malezya’ya', flag: '🇲🇾', region: 'Asya', color: '#22407C', gdp: 420e9, stress: 30, rival: 'endonezya', note: 'Elektronik, palmiye yağı ve petrol.' },
  guneyafrika: { name: 'Güney Afrika', of: 'Güney Afrika’nın', dat: 'Güney Afrika’ya', flag: '🇿🇦', region: 'Afrika', color: '#D9A021', gdp: 400e9, stress: 48, rival: 'nijerya', note: 'Altın, platin ve kömür.' },
  misir: { name: 'Mısır', of: 'Mısır’ın', dat: 'Mısır’a', flag: '🇪🇬', region: 'Afrika', color: '#D0402F', gdp: 390e9, stress: 52, rival: 'cezayir', note: 'Süveyş Kanalı’ndan geçen gemiler döviz getirir.' },
  romanya: { name: 'Romanya', of: 'Romanya’nın', dat: 'Romanya’ya', flag: '🇷🇴', region: 'Avrupa', color: '#3568DC', gdp: 380e9, stress: 34, rival: 'bulgaristan', note: 'Tarım, otomotiv ve doğalgaz.' },
  cekya: { name: 'Çekya', of: 'Çekya’nın', dat: 'Çekya’ya', flag: '🇨🇿', region: 'Avrupa', color: '#22407C', gdp: 340e9, stress: 18, rival: 'polonya', note: 'Otomobil ve makine üretir.' },
  sili: { name: 'Şili', of: 'Şili’nin', dat: 'Şili’ye', flag: '🇨🇱', region: 'Amerika', color: '#3568DC', gdp: 330e9, stress: 27, rival: 'peru', note: 'Dünyanın en büyük bakır üreticisi.' },
  finlandiya: { name: 'Finlandiya', of: 'Finlandiya’nın', dat: 'Finlandiya’ya', flag: '🇫🇮', region: 'Avrupa', color: '#3568DC', gdp: 300e9, stress: 10, rival: 'danimarka', note: 'Orman ürünleri ve teknoloji.' },
  kazakistan: { name: 'Kazakistan', of: 'Kazakistan’ın', dat: 'Kazakistan’a', flag: '🇰🇿', region: 'Asya', color: '#2AA3B5', gdp: 290e9, stress: 33, rival: 'ozbekistan', note: 'Uranyum ve petrol zengini bozkır.' },
  peru: { name: 'Peru', of: 'Peru’nun', dat: 'Peru’ya', flag: '🇵🇪', region: 'Amerika', color: '#D0402F', gdp: 290e9, stress: 44, rival: 'sili', note: 'Bakır, altın ve balıkçılık.' },
  irak: { name: 'Irak', of: 'Irak’ın', dat: 'Irak’a', flag: '🇮🇶', region: 'Orta Doğu', color: '#3B3B3B', gdp: 280e9, stress: 58, rival: 'urdun', note: 'Gelirinin büyük bölümü petrolden.' },
  cezayir: { name: 'Cezayir', of: 'Cezayir’in', dat: 'Cezayir’e', flag: '🇩🇿', region: 'Afrika', color: '#2A7D4F', gdp: 260e9, stress: 46, rival: 'misir', note: 'Avrupa’ya doğalgaz satar.' },
  yunanistan: { name: 'Yunanistan', of: 'Yunanistan’ın', dat: 'Yunanistan’a', flag: '🇬🇷', region: 'Avrupa', color: '#3568DC', gdp: 260e9, stress: 33, rival: 'hirvatistan', note: 'Turizm ve dev ticaret filosu.' },
  macaristan: { name: 'Macaristan', of: 'Macaristan’ın', dat: 'Macaristan’a', flag: '🇭🇺', region: 'Avrupa', color: '#2A7D4F', gdp: 220e9, stress: 31, rival: 'avusturya', note: 'Otomobil ve pil fabrikaları.' },
  katar: { name: 'Katar', of: 'Katar’ın', dat: 'Katar’a', flag: '🇶🇦', region: 'Orta Doğu', color: '#7B1E43', gdp: 220e9, stress: 10, rival: 'kuveyt', note: 'Sıvılaştırılmış doğalgaz devi.' },
  nijerya: { name: 'Nijerya', of: 'Nijerya’nın', dat: 'Nijerya’ya', flag: '🇳🇬', region: 'Afrika', color: '#2A9D55', gdp: 190e9, stress: 62, rival: 'guneyafrika', note: 'Afrika’nın en kalabalık ülkesi, petrol ihracatçısı.' },
  kuveyt: { name: 'Kuveyt', of: 'Kuveyt’in', dat: 'Kuveyt’e', flag: '🇰🇼', region: 'Orta Doğu', color: '#2A7D4F', gdp: 160e9, stress: 16, rival: 'katar', note: 'Küçük ülke, büyük petrol rezervi.' },
  fas: { name: 'Fas', of: 'Fas’ın', dat: 'Fas’a', flag: '🇲🇦', region: 'Afrika', color: '#2A7D4F', gdp: 155e9, stress: 34, rival: 'tunus', note: 'Fosfat, otomotiv ve turizm.' },
  kenya: { name: 'Kenya', of: 'Kenya’nın', dat: 'Kenya’ya', flag: '🇰🇪', region: 'Afrika', color: '#3B3B3B', gdp: 120e9, stress: 47, rival: 'tanzanya', note: 'Çay, çiçek ve teknoloji girişimleri.' },
  ozbekistan: { name: 'Özbekistan', of: 'Özbekistan’ın', dat: 'Özbekistan’a', flag: '🇺🇿', region: 'Asya', color: '#2A9D55', gdp: 115e9, stress: 36, rival: 'kazakistan', note: 'Pamuk, altın ve doğalgaz.' },
  bulgaristan: { name: 'Bulgaristan', of: 'Bulgaristan’ın', dat: 'Bulgaristan’a', flag: '🇧🇬', region: 'Avrupa', color: '#2A7D4F', gdp: 110e9, stress: 30, rival: 'romanya', note: 'Tarım, turizm ve yazılım.' },
  angola: { name: 'Angola', of: 'Angola’nın', dat: 'Angola’ya', flag: '🇦🇴', region: 'Afrika', color: '#D0402F', gdp: 110e9, stress: 55, rival: 'kongo', note: 'Petrol ve elmas ihracatçısı.' },
  hirvatistan: { name: 'Hırvatistan', of: 'Hırvatistan’ın', dat: 'Hırvatistan’a', flag: '🇭🇷', region: 'Avrupa', color: '#D0402F', gdp: 92e9, stress: 20, rival: 'yunanistan', note: 'Adriyatik kıyısında turizm ülkesi.' },
  fildisi: { name: 'Fildişi Sahili', of: 'Fildişi Sahili’nin', dat: 'Fildişi Sahili’ne', flag: '🇨🇮', region: 'Afrika', color: '#E08A2E', gdp: 87e9, stress: 42, rival: 'gana', note: 'Dünyanın en büyük kakao üreticisi.' },
  gana: { name: 'Gana', of: 'Gana’nın', dat: 'Gana’ya', flag: '🇬🇭', region: 'Afrika', color: '#2A7D4F', gdp: 83e9, stress: 50, rival: 'fildisi', note: 'Altın ve kakao ihracatçısı.' },
  tanzanya: { name: 'Tanzanya', of: 'Tanzanya’nın', dat: 'Tanzanya’ya', flag: '🇹🇿', region: 'Afrika', color: '#2AA3B5', gdp: 79e9, stress: 41, rival: 'kenya', note: 'Safari turizmi ve altın.' },
  kongo: { name: 'Kongo', of: 'Kongo’nun', dat: 'Kongo’ya', flag: '🇨🇩', region: 'Afrika', color: '#3568DC', gdp: 70e9, stress: 64, rival: 'angola', note: 'Dünya kobaltının çoğu buradan çıkar.' },
  tunus: { name: 'Tunus', of: 'Tunus’un', dat: 'Tunus’a', flag: '🇹🇳', region: 'Afrika', color: '#D0402F', gdp: 53e9, stress: 51, rival: 'fas', note: 'Zeytinyağı, tekstil ve turizm.' },
  urdun: { name: 'Ürdün', of: 'Ürdün’ün', dat: 'Ürdün’e', flag: '🇯🇴', region: 'Orta Doğu', color: '#2A7D4F', gdp: 53e9, stress: 37, rival: 'irak', note: 'Fosfat, potas ve turizm.' },
  zambiya: { name: 'Zambiya', of: 'Zambiya’nın', dat: 'Zambiya’ya', flag: '🇿🇲', region: 'Afrika', color: '#2A7D4F', gdp: 26e9, stress: 56, rival: 'botsvana', note: 'Ekonomisi bakıra dayanır.' },
  mogolistan: { name: 'Moğolistan', of: 'Moğolistan’ın', dat: 'Moğolistan’a', flag: '🇲🇳', region: 'Asya', color: '#D0402F', gdp: 24e9, stress: 39, rival: 'kirgizistan', note: 'Bakır, kömür ve uçsuz bucaksız bozkır.' },
  botsvana: { name: 'Botsvana', of: 'Botsvana’nın', dat: 'Botsvana’ya', flag: '🇧🇼', region: 'Afrika', color: '#5AA9E0', gdp: 19e9, stress: 21, rival: 'zambiya', note: 'Elmas geliriyle kalkındı.' },
  kirgizistan: { name: 'Kırgızistan', of: 'Kırgızistan’ın', dat: 'Kırgızistan’a', flag: '🇰🇬', region: 'Asya', color: '#D9A021', gdp: 17e9, stress: 45, rival: 'mogolistan', note: 'Altın, hidroelektrik ve yaylalar.' },
};
export const NATION_IDS = Object.keys(NATION) as NationId[];

/** İlk sürümün sekiz hayalî ülkesi: eski kayıttaki karşılığı ve o günkü ekonomisi */
export const OLD_NATIONS: Record<string, { id: NationId; gdp: number }> = {
  doruk: { id: 'abd', gdp: 700e9 }, vestin: { id: 'cin', gdp: 400e9 }, aldora: { id: 'suudi', gdp: 240e9 }, meriden: { id: 'bae', gdp: 120e9 },
  selvanya: { id: 'romanya', gdp: 60e9 }, lirya: { id: 'bulgaristan', gdp: 45e9 }, karsova: { id: 'zambiya', gdp: 30e9 }, tunar: { id: 'botsvana', gdp: 18e9 },
};

/* ---------- İşletme hakları ---------- */

export const RIGHTS: Record<RightId, { name: string; icon: string; art: string; share: number; note: string }> = {
  petrol: { name: 'Petrol sahaları', icon: 'barrel', art: 'varlik-petrol', share: 0.5, note: 'Geliri petrol fiyatıyla iner çıkar.' },
  gaz: { name: 'Doğalgaz sahaları', icon: 'fire', art: 'varlik-dogalgaz', share: 0.4, note: 'Geliri doğalgaz fiyatıyla iner çıkar.' },
  maden: { name: 'Madenler', icon: 'pickaxe', art: 'varlik-maden', share: 0.3, note: 'Geliri bakır fiyatını izler.' },
  elektrik: { name: 'Elektrik dağıtımı', icon: 'transmission-tower', art: 'varlik-enerji', share: 0.15, note: 'Faturalar düzenli gelir.' },
  otoyol: { name: 'Otoyollar', icon: 'highway', art: 'varlik-arac_tir', share: 0.12, note: 'Geçiş ücreti düzenli gelir.' },
  telekom: { name: 'Telefon şebekesi', icon: 'cellphone', art: 'varlik-telekom', share: 0.1, note: 'Abone geliri düzenlidir.' },
  liman: { name: 'Limanlar', icon: 'anchor', art: 'varlik-denizci', share: 0.08, note: 'Gemi ücretleri düzenli gelir.' },
  havayolu: { name: 'Havayolu', icon: 'airplane', art: 'varlik-havayolu', share: 0.04, note: 'Petrol pahalanınca kârı azalır.' },
};
export const RIGHT_IDS = Object.keys(RIGHTS) as RightId[];
/** Petrolü, gazı ve madeni olan ülkeler; madenin adı ülkeye göre değişir */
const OIL: NationId[] = ['abd', 'suudi', 'rusya', 'kanada', 'irak', 'bae', 'kuveyt', 'norvec', 'brezilya', 'nijerya', 'angola', 'cezayir', 'kazakistan', 'meksika', 'kolombiya', 'misir', 'malezya', 'ingiltere'];
const GAS: NationId[] = ['katar', 'rusya', 'abd', 'cezayir', 'norvec', 'avustralya', 'misir', 'ozbekistan', 'endonezya', 'malezya', 'romanya'];
const ORE: Partial<Record<NationId, string>> = {
  avustralya: 'demir', cin: 'nadir toprak', sili: 'bakır', peru: 'bakır', brezilya: 'demir', guneyafrika: 'altın', kongo: 'kobalt', zambiya: 'bakır', botsvana: 'elmas', gana: 'altın', kazakistan: 'uranyum', mogolistan: 'bakır', kirgizistan: 'altın', ozbekistan: 'altın', polonya: 'bakır', isvec: 'demir', endonezya: 'nikel', hindistan: 'demir', arjantin: 'lityum', fas: 'fosfat', urdun: 'fosfat', tunus: 'fosfat', kanada: 'potas', rusya: 'nikel', abd: 'bakır', finlandiya: 'nikel', tanzanya: 'altın', filipinler: 'nikel', kolombiya: 'kömür', fildisi: 'altın', meksika: 'gümüş', angola: 'elmas',
};
const LANDLOCKED: NationId[] = ['isvicre', 'cekya', 'avusturya', 'macaristan', 'kazakistan', 'ozbekistan', 'zambiya', 'botsvana', 'mogolistan', 'kirgizistan'];
export const hasRight = (id: NationId, kind: RightId) => (kind === 'petrol' ? OIL.includes(id) : kind === 'gaz' ? GAS.includes(id) : kind === 'maden' ? !!ORE[id] : kind === 'liman' ? !LANDLOCKED.includes(id) : true);
export function rightName(id: NationId, kind: RightId): string {
  const n = NATION[id].name;
  return { petrol: `${n} petrol sahaları`, gaz: `${n} doğalgaz sahaları`, maden: `${n} ${ORE[id] ?? 'maden'} madenleri`, elektrik: `${n} elektrik dağıtımı`, otoyol: `${n} otoyolları`, telekom: `${n} telefon şebekesi`, liman: `${n} limanları`, havayolu: `${n} millî havayolu` }[kind];
}
/** Ülkenin kendi ağzından borca karşılık teklifi */
export const PLEA: Record<RightId, string> = {
  petrol: 'Yerin altındaki petrolü çıkarma hakkı senin olsun.', gaz: 'Doğalgaz sahalarımızı sen işlet.', maden: 'Madenlerimizi çıkarma hakkını sana verelim.', elektrik: 'Elektrik dağıtımını sana devredelim, faturaları sen topla.',
  otoyol: 'Otoyollarımızın geçiş ücretini sen al.', telekom: 'Telefon şebekemizi sen işlet.', liman: 'Limanlarımızın işletmesini sana bırakalım.', havayolu: 'Millî havayolumuzu sen işlet.',
};
