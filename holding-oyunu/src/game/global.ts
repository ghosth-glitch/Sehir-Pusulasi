import { addNews } from './economy';
import { tl } from './format';
import { chance, clamp } from './rng';
import type { AgencyId, GameState, RegionId, Site, StarId } from './types';

/* Sitenin dünyaya açılması: bölge ofisleri, yabancı reklam ajansları ve ünlü anlaşmaları. Adların hepsi hayal ürünüdür. */

export interface Region { id: RegionId; name: string; lang: string; hello: string; note: string; /** Tavana kattığı pay */ weight: number; /** Kullanıcının Türkiye'dekine göre reklam değeri */ pay: number }
export const REGIONS: Record<RegionId, Region> = {
  avrupa: { id: 'avrupa', name: 'Avrupa', lang: 'EN', hello: 'Welcome', note: 'Reklamı iyi öder. Kişisel veri kuralları sıkıdır, tam kadro ister.', weight: 0.24, pay: 1.7 },
  amerika: { id: 'amerika', name: 'Kuzey Amerika', lang: 'EN', hello: 'Hey there', note: 'En pahalı reklam pazarı; girmesi de en pahalısı.', weight: 0.2, pay: 2.2 },
  latin: { id: 'latin', name: 'Latin Amerika', lang: 'ES', hello: 'Hola', note: 'Çabuk benimser, futbol ve müzikle yürür.', weight: 0.18, pay: 0.8 },
  korfez: { id: 'korfez', name: 'Orta Doğu ve Afrika', lang: 'AR', hello: 'Marhaba', note: 'Türk içeriğini sever, kitlesi genç.', weight: 0.2, pay: 0.75 },
  hint: { id: 'hint', name: 'Güney Asya', lang: 'HI', hello: 'Namaste', note: 'Dev kalabalık, kişi başı reklam geliri düşük.', weight: 0.34, pay: 0.4 },
  dogu: { id: 'dogu', name: 'Doğu Asya', lang: 'JA', hello: 'Konnichiwa', note: 'Yerel rakibi güçlü. Yerel ekip olmadan tutunmak zor.', weight: 0.24, pay: 1.4 },
};
export const REGION_IDS = Object.keys(REGIONS) as RegionId[];

export interface Agency { id: AgencyId; name: string; city: string; note: string; /** En az kullanıcı */ need: number; revenue: number; pain: number; speed: number }
export const AGENCIES: Record<AgencyId, Agency> = {
  fjord: { id: 'fjord', name: 'Fjord & Lind', city: 'Oslo', note: 'Az ve şık reklam. Kullanıcıyı yormaz.', need: 2e5, revenue: 1.1, pain: 0, speed: 1 },
  lotus: { id: 'lotus', name: 'Lotus Dijital', city: 'Singapur', note: 'Gelirden pay alır ama yeni ülkelerde seni iki kat hızlı tanıtır.', need: 5e5, revenue: 0.93, pain: 0, speed: 2 },
  brodvey: { id: 'brodvey', name: 'Grand & Ninth', city: 'New York', note: 'En çok parayı getirir, sayfayı reklama boğar.', need: 5e6, revenue: 1.35, pain: 9, speed: 1.1 },
};
export const AGENCY_IDS = Object.keys(AGENCIES) as AgencyId[];
export const AGENCY_DAYS = 360;

export interface Star { id: StarId; name: string; job: string; region: RegionId; art: string; /** Çektiği kitle, 1 ortalama */ pull: number; /** Anlaşma süresince günlük skandal olasılığı */ risk: number; line: string }
export const STARS: Record<StarId, Star> = {
  marin: { id: 'marin', name: 'Chloé Marin', job: 'Moda fenomeni', region: 'avrupa', art: 'olay-influencer', pull: 0.9, risk: 1 / 900, line: 'Sabah kahvemden önce açtığım tek site.' },
  brandt: { id: 'brandt', name: 'Lukas Brandt', job: 'Futbol yıldızı', region: 'avrupa', art: 'olay-site_futbolcu', pull: 1.3, risk: 1 / 500, line: 'Maçtan sonra ilk buraya bakarım.' },
  vey: { id: 'vey', name: 'Luna Vey', job: 'Pop yıldızı', region: 'amerika', art: 'olay-site_sarkici', pull: 1.4, risk: 1 / 420, line: 'Yeni şarkımı ilk burada duyurdum!' },
  cole: { id: 'cole', name: 'Dexter Cole', job: 'Aksiyon oyuncusu', region: 'amerika', art: 'olay-site_oyuncu', pull: 1, risk: 1 / 700, line: 'Dublör kullanmam, başka site de kullanmam.' },
  bravo: { id: 'bravo', name: 'Rodrigo Bravo', job: 'Gol kralı', region: 'latin', art: 'olay-site_futbolcu', pull: 1.4, risk: 1 / 400, line: '¡Golazo! Bu site de öyle.' },
  paloma: { id: 'paloma', name: 'Paloma Ríos', job: 'Dizi ve müzik yıldızı', region: 'latin', art: 'olay-site_sarkici', pull: 0.9, risk: 1 / 900, line: 'Turnedeyken bile elimden düşmüyor.' },
  selim: { id: 'selim', name: 'Yusuf El-Selim', job: 'Dizi oyuncusu', region: 'korfez', art: 'olay-site_oyuncu', pull: 1, risk: 1 / 900, line: 'Sette herkes bunu konuşuyor.' },
  zola: { id: 'zola', name: 'Amara Zola', job: 'Afrobeat yıldızı', region: 'korfez', art: 'olay-site_sarkici', pull: 1.3, risk: 1 / 550, line: 'Lagos’tan Kahire’ye herkes burada.' },
  meera: { id: 'meera', name: 'Arjun Meera', job: 'Sinema efsanesi', region: 'hint', art: 'olay-site_oyuncu', pull: 1.5, risk: 1 / 500, line: 'Yüz milyon hayranım varsa hepsi burada.' },
  tara: { id: 'tara', name: 'Tara Devi', job: 'Dans fenomeni', region: 'hint', art: 'olay-influencer', pull: 0.9, risk: 1 / 1000, line: 'Bu dansı ilk burada paylaştım.' },
  neon: { id: 'neon', name: 'NEON9', job: 'Pop grubu', region: 'dogu', art: 'olay-site_grup', pull: 1.6, risk: 1 / 600, line: 'Hayranlarımızla burada buluşuyoruz!' },
  kaito: { id: 'kaito', name: 'Kaito Mori', job: 'E-spor şampiyonu', region: 'dogu', art: 'olay-influencer', pull: 0.9, risk: 1 / 1000, line: 'Hızlı, temiz, gecikme yok.' },
};
export const STAR_IDS = Object.keys(STARS) as StarId[];
export const STAR_DAYS = 90;
/** Yurt dışına açılmak için en az kullanıcı ve içerik kalitesi */
export const WORLD_USERS = 1e5;
export const WORLD_QUALITY = 45;
/** Makine çevirisiyle ulaşılabilecek en çok tanınırlık */
export const CHEAP_CAP = 45;

const active = (x: Pick<Site, 'world'>) => REGION_IDS.filter((r) => x.world?.[r]);
export const openRegions = active;
/** Yurt dışının tavana kattığı oran: 0 yalnız Türkiye, 1,4 bütün dünya */
export const worldBoost = (x: Pick<Site, 'world'>) => active(x).reduce((n, r) => n + REGIONS[r].weight * ((x.world?.[r]?.reach ?? 0) / 100), 0);
/** Kitlenin ülkelere dağılımı; Türkiye dahil toplamı 1 */
export function crowdBy(x: Pick<Site, 'world'>): { id: RegionId | 'tr'; share: number }[] {
  // 'tr' payı Türkiye ile siteyi kendiliğinden bulanları birlikte tutar
  const all = 1 + worldBoost(x);
  return [{ id: 'tr' as const, share: 1 / all }, ...active(x).map((r) => ({ id: r, share: (REGIONS[r].weight * (x.world?.[r]?.reach ?? 0)) / 100 / all }))];
}
/** Süren ünlü anlaşması o bölgenin reklamını değerlendirir */
const payOf = (x: Pick<Site, 'world'>, r: RegionId) => REGIONS[r].pay * (x.world?.[r]?.star ? 1.25 : 1);
/** Kullanıcı başına gelirin ülkelere göre ortalaması */
export const payMix = (x: Pick<Site, 'world'>) => crowdBy(x).reduce((n, c) => n + c.share * (c.id === 'tr' ? 1 : payOf(x, c.id)), 0);
/** Türkiye'de internete girenlerin ulaşılabilecek kısmı; fazlası başka ülkelerden kendiliğinden gelir */
export const HOME = 6e7;
export const agencyOf = (x: Pick<Site, 'agency'>) => (x.agency ? AGENCIES[x.agency.id] : null);

/** Bir bölgeye girmenin bedeli; `rev` sitenin bugünkü aylık geliri, `base` türünün kuruluş bedeli (₺) */
export const enterCost = (r: RegionId, native: boolean, rev: number, base: number) => {
  const R = REGIONS[r];
  return (base * 0.5 + rev * 4) * R.weight * (0.6 + 0.4 * R.pay) * (native ? 1 : 0.35);
};
/** Açık bölgelerin aylık ofis gideri: sabit masraf ve o bölgenin gelirinden pay */
export function officeCost(x: Site, rev: number, base: number) {
  const mix = payMix(x);
  return crowdBy(x).reduce((n, c) => (c.id === 'tr' ? n : n + (base * 0.02 * REGIONS[c.id].weight + (rev * c.share * payOf(x, c.id) * 0.16) / mix) * (x.world?.[c.id]?.native ? 1 : 0.4)), 0);
}
export const starFee = (id: StarId, rev: number, base: number) => (base * 0.12 + rev * 0.35) * REGIONS[STARS[id].region].weight * STARS[id].pull * (0.6 + 0.4 * REGIONS[STARS[id].region].pay);

const RIVALS: Record<RegionId, string> = { avrupa: 'Klik24', amerika: 'Hooplo', latin: 'Vamos.lat', korfez: 'Souqly', hint: 'Desi Hub', dogu: 'Hanabi' };

/** Yurt dışının bir günü; `x` taslaktır, `rev` aylık gelirdir */
export function stepWorld(s: GameState, x: Site, happy: number, rev: number) {
  const tell = (title: string, body: string, tone: 'iyi' | 'kotu' | 'notr') => addNews(s, { title, body, tone, kind: 'sirket' });
  if (x.agency && s.day >= x.agency.until) {
    tell(`${AGENCIES[x.agency.id].name} anlaşması bitti`, `${x.name} için yeni bir ajansla anlaşabilir ya da yenileyebilirsin.`, 'notr');
    delete x.agency;
  }
  if (!x.world) return;
  const speed = agencyOf(x)?.speed ?? 1;
  const world = { ...x.world };
  for (const r of active(x)) {
    const w = { ...world[r]! };
    const { name } = REGIONS[r];
    const star = w.star ? STARS[w.star.id] : null;
    const cap = w.native ? 100 : CHEAP_CAP;
    const top = happy < 35 ? 10 : cap;
    w.reach = clamp(w.reach + (top - w.reach) * 0.0045 * (w.reach < top ? speed * (0.5 + happy / 100) : 1) + (star && w.reach < cap ? star.pull * 0.35 * (1 - w.reach / cap) : 0), 1, 100);
    if (w.star && star) {
      if (s.day >= w.star.until) {
        tell(`${star.name} anlaşması sona erdi`, `${x.name} yüzü olarak ${name} bölgesinde ${STAR_DAYS} gün görünmüştü.`, 'notr');
        delete w.star;
      } else if (chance(s, star.risk)) {
        w.reach *= 0.75;
        x.quality = Math.max(0, x.quality - 6);
        tell(`${star.name} skandalı ${x.name} adını da yıprattı`, `${name} bölgesinde reklam filmi yayından kaldırıldı, anlaşma bitti.`, 'kotu');
        delete w.star;
      } else if (chance(s, 1 / 80)) {
        w.reach = Math.min(cap, w.reach + 8);
        x.users *= 1.03;
        tell(`${star.name} paylaştı, ${x.name} ${name} gündeminde`, `“${star.line}”`, 'iyi');
      }
    } else if (w.reach > 25 && chance(s, 1 / 500)) {
      w.reach *= w.native ? 0.88 : 0.72;
      tell(`${name} bölgesinde yerel rakip: ${RIVALS[r]}`, `${w.native ? 'Yerel ekip kaybı sınırladı.' : 'Makine çevirisiyle rekabet etmek zor; yerel ekip kurarsan daha az etkilenirsin.'} Bir ünlü anlaşması kaybı geri getirebilir.`, 'kotu');
    }
    if (r === 'avrupa' && x.crew < 3 && w.reach > 20 && chance(s, 1 / 500)) {
      const fine = rev * 0.5;
      s.cash -= fine;
      x.monthProfit -= fine;
      tell(`${x.name} Avrupa’da ceza yedi`, `Kişisel veri kurallarına uyulmadı: ${tl(fine)}. Tam kadro bu riski kaldırır.`, 'kotu');
    }
    world[r] = w;
  }
  x.world = world;
}

export const MEDALS = [1e6, 1e7, 1e8, 1e9];
export const MEDAL_AT = ['1 milyon', '10 milyon', '100 milyon', '1 milyar'];
export const medalOf = (x: Pick<Site, 'users' | 'medals'>) => Math.max(x.medals ?? 0, MEDALS.filter((n) => x.users >= n).length);
export const MEDAL_NAMES = ['Gümüş plaket', 'Altın plaket', 'Elmas plaket', 'Dünya plaketi'];

/** Açılış biçimleri: bedel türün kuruluş bedelinin oranıdır */
export const LAUNCHES = [
  { name: 'Sessiz açılış', note: 'Ek masraf yok. Eş dost duyurur.', cost: 0, users: 1 },
  { name: 'Fenomenle aç', note: 'Tanınan biri ilk gün bağlantıyı paylaşır.', cost: 0.3, users: 4 },
  { name: 'Büyük lansman', note: 'Salon, basın, canlı yayın. Haberi her yerde.', cost: 0.8, users: 10 },
] as const;
export const LOOKS = ['#0F7A72', '#2F62D9', '#C2403A', '#7A4FC0', '#D9791E', '#26333C'] as const;

const FIRST: Record<Site['kind'], string[]> = {
  forum: ['Sohbethane', 'Bilenler Kulübü', 'Dertleş', 'Ortak Akıl'], haber: ['Gündem Postası', 'Manşet Beş', 'Son Dakika Ofisi', 'Şafak Haber'], pazar: ['Kapan Kapana', 'Tezgâh', 'Elden Ele', 'Pazarcım'],
  oyun: ['Zıpzıp', 'Oyun Bahçesi', 'Seviye Atla', 'Joystik'], video: ['İzletiyo', 'Kamera Arkası', 'Kare Kare', 'Oynatbakalım'], sosyal: ['Selamlaş', 'Çevrem', 'Mahalle', 'Paylaşım'],
};
export const nameIdeas = (kind: Site['kind']) => FIRST[kind];
/** Site adından tarayıcı adresi; uzantı oyuna özeldir ki gerçek bir siteye denk gelmesin */
export const domainOf = (name: string) => {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
  const t = name.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, (c) => map[c]).replace(/\.(com|net|org)(\.tr)?$/, '').replace(/[^a-z0-9]/g, '');
  return `${t || 'sitem'}.siftah`;
};
