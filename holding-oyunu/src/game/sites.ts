import { addNews } from './economy';
import { num, tl } from './format';
import { agencyOf, AGENCIES, AGENCY_DAYS, enterCost, LAUNCHES, LOOKS, MEDAL_AT, MEDAL_NAMES, medalOf, officeCost, payMix, REGIONS, STAR_DAYS, starFee, STARS, stepWorld, WORLD_QUALITY, WORLD_USERS, worldBoost } from './global';
import { chance, clamp, pick, rand } from './rng';
import type { AgencyId, GameState, RegionId, Site, SiteKind, StarId } from './types';

/* İnternet siteleri. Dükkân gibi değildir: kurması ucuz, tutması zordur. Çoğu küçük kalır, biri tutarsa dünyayı sarar. */

export interface SiteSpec {
  id: SiteKind;
  name: string;
  note: string;
  /** Kurulum bedeli (bugünkü ₺) */
  cost: number;
  /** Ulaşabileceği en çok aylık kullanıcı */
  max: number;
  /** Küçük ölçekte kullanıcı başına aylık gelir (₺); kitle büyüdükçe reklamveren çok öder */
  arpu: number;
  /** Ölçek geliri çarpanı */
  scale: number;
  /** Arkadaş arkadaşı getirir */
  network: number;
  color: string;
}
export const SITES: Record<SiteKind, SiteSpec> = {
  forum: { id: 'forum', name: 'Forum', note: 'Ucuz ve sadık bir kitle. Büyük para beklenmez.', cost: 150_000, max: 1.5e7, arpu: 1.2, scale: 2, network: 0.2, color: '#C98A4A' },
  haber: { id: 'haber', name: 'Haber sitesi', note: 'İçerik ister. Dünya karışınca okuru artar.', cost: 300_000, max: 4e7, arpu: 1.6, scale: 3, network: 0, color: '#D0402F' },
  pazar: { id: 'pazar', name: 'İlan ve pazar yeri', note: 'Alıcı satıcıyı, satıcı alıcıyı çeker. Komisyonu bereketli.', cost: 900_000, max: 1.2e8, arpu: 2.6, scale: 8, network: 0.5, color: '#2A9D8F' },
  oyun: { id: 'oyun', name: 'Oyun sitesi', note: 'Çabuk parlar, çabuk sıkar. Yeni içerik şart.', cost: 1_500_000, max: 2.5e8, arpu: 2, scale: 6, network: 0.2, color: '#8E5BD0' },
  video: { id: 'video', name: 'Video sitesi', note: 'Sunucu faturası ağırdır; tutarsa reklamveren sıraya girer.', cost: 6_000_000, max: 1.2e9, arpu: 2, scale: 26, network: 0.5, color: '#E4572E' },
  sosyal: { id: 'sosyal', name: 'Sosyal ağ', note: 'Bin denemeden biri tutar. Tutan, dünyanın en değerli şirketlerinden olur.', cost: 4_000_000, max: 3e9, arpu: 1.6, scale: 48, network: 1, color: '#3568DC' },
};
export const SITE_IDS = Object.keys(SITES) as SiteKind[];

/** Kiralık sunucu paketleri: taşıdığı aylık kullanıcı ve aylık kira (bugünkü ₺) */
export const SERVERS = [
  { name: 'Paylaşımlı', cap: 5e4, rent: 4_000 },
  { name: 'Kiralık sunucu', cap: 5e5, rent: 35_000 },
  { name: 'Sunucu kümesi', cap: 5e6, rent: 260_000 },
  { name: 'Bulut bölgesi', cap: 5e7, rent: 2_000_000 },
  { name: 'Kıtalararası bulut', cap: 5e8, rent: 1.6e7 },
  { name: 'Kendi veri merkezlerin', cap: 4e9, rent: 1.3e8 },
  // Son paket, bir sitenin çıkabileceği en çok kullanıcıyı (USERS_TOP) rahat taşımalı; yoksa uyarının çaresi kalmaz
  { name: 'Dünya sunucu ağı', cap: 8e9, rent: 5e8 },
] as const;
export const CREW = ['Tek kişi', 'Küçük ekip', 'Editör ve yazılımcı', 'Tam kadro', 'Dev ekip'] as const;
export const ADS = ['Az reklam', 'Dengeli', 'Çok reklam'] as const;
const AD_PAY = [0.5, 1, 1.55];
const AD_PAIN = [0, 7, 22];

const PREMIUM_PAIN = 6;
export const PREMIUM_USERS = 1e6;
/** Yeryüzünde bir siteyi kullanabilecek en çok kişi */
const EARTH = 3.9e9;
/** Patlama günlerinde tavanın kısa süre aşılabileceği sınır */
export const USERS_TOP = EARTH * 1.1;

/** Türün ulaşabileceği en çok kullanıcı: kendi hâlinde ve bütün bölgeler açıkken */
export const siteMax = (kind: SiteKind, world: boolean) => Math.min(EARTH, SITES[kind].max * (world ? 2.4 : 1));

const heavy = (x: Site) => (x.kind === 'video' ? 1.8 : 1);
export const arpuOf = (x: Pick<Site, 'kind' | 'users' | 'ads'>) => SITES[x.kind].arpu * (1 + SITES[x.kind].scale * Math.pow(Math.min(x.users, 3e9) / 3e9, 0.6)) * AD_PAY[x.ads];
export const crewCost = (x: Site, cpi: number) => x.crew * (22_000 + x.users * arpuOf({ ...x, ads: 1 }) * 0.09) * cpi;
export const promoCost = (x: Site, cpi: number) => x.promo * (18_000 + x.users * arpuOf({ ...x, ads: 1 }) * 0.08) * cpi;
export const serverRent = (x: Site, cpi: number) => SERVERS[x.server].rent * heavy(x) * cpi;
/** Aylık tablo (₺) */
export function siteMonth(s: GameState, x: Site) {
  const { cpi } = s.macro;
  const ads = x.users * arpuOf(x) * payMix(x) * (agencyOf(x)?.revenue ?? 1) * cpi * (0.6 + 0.4 * s.macro.mood);
  // Üyelik geliri memnuniyetle artar
  const members = x.premium ? ads * 0.0025 * Math.max(0, siteHappy(x) - 10) : 0;
  const revenue = ads + members;
  const server = serverRent(x, cpi);
  const crew = crewCost(x, cpi);
  const promo = promoCost(x, cpi);
  const office = officeCost(x, revenue, SITES[x.kind].cost * cpi);
  return { revenue, members, server, crew, promo, office, profit: revenue - server - crew - promo - office };
}
export const siteCost = (s: GameState, kind: SiteKind) => SITES[kind].cost * s.macro.cpi;
export const siteValue = (s: GameState, x: Site) => Math.max(siteCost(s, x.kind) * 0.3, x.profitEma * 12 * 9 * s.macro.mood);
export const sitesValue = (s: GameState) => s.sites.reduce((n, x) => n + siteValue(s, x), 0);
/** Yeni özelliğin bedeli hedeflenen kitleyle büyür: o kitlenin üç aylık geliri kadar */
export function featureCost(s: GameState, x: Site): number {
  const crowd = SITES[x.kind].max * x.potential;
  return (SITES[x.kind].cost * 0.35 + crowd * arpuOf({ kind: x.kind, users: crowd, ads: 1 }) * 2.8) * s.macro.cpi;
}
/** Her özellik tutmaz */
export const FEATURE_ODDS = 0.7;
const overload = (x: Site) => Math.max(0, x.users / SERVERS[x.server].cap - 1);
/** 0–100: sitenin kullanıcıyı elde tutma gücü */
export const siteHappy = (x: Site) => clamp(x.quality - AD_PAIN[x.ads] - (agencyOf(x)?.pain ?? 0) - (x.premium ? PREMIUM_PAIN : 0) - Math.min(45, overload(x) * 90), 0, 100);
export const siteCeiling = (x: Site) => Math.min(EARTH, SITES[x.kind].max * x.potential * (1 + worldBoost(x))) * Math.pow(clamp((siteHappy(x) - 15) / 65, 0.02, 1), 2);
/** Bugünkü kitleyi rahat taşıyan en küçük paket; eldeki yetiyorsa null */
export function serverNeeded(x: Site): number | null {
  if (x.users <= SERVERS[x.server].cap * 0.8) return null;
  const i = SERVERS.findIndex((v) => x.users <= v.cap * 0.8);
  return i > x.server ? i : null;
}
export function siteAdvice(x: Site): { text: string; bad: boolean } {
  if (overload(x) > 0) return { text: 'Sunucu yetmiyor, sayfalar geç açılıyor, kullanıcı kaçıyor. Büyük pakete geç.', bad: true };
  if (x.users > SERVERS[x.server].cap * 0.8) return { text: 'Sunucu dolmak üzere.', bad: false };
  if (x.quality < 40) return { text: 'İçerik zayıf, gelen geri dönmüyor. Ekibi büyüt.', bad: true };
  if (x.users > EARTH * 0.95) return { text: 'Dünyada ulaşabileceğin herkes burada. Memnuniyeti koru, kitle kalsın.', bad: false };
  if (x.users > siteCeiling(x) * 0.85 && x.potential >= 1) return { text: 'Bu türün sınırına yaklaştın. Yeni bir ülke ya da daha yüksek memnuniyet kitleyi büyütür.', bad: false };
  if (x.users > siteCeiling(x) * 0.85) return { text: 'Büyüme durdu. Yeni özellik ya da yeni bir ülke kitleyi büyütür.', bad: false };
  return { text: 'Kullanıcı sayısı artıyor.', bad: false };
}

/** Sitelerin bir günü (s taslaktır) */
export function stepSites(s: GameState) {
  s.sites = s.sites.map((old) => {
    const x = { ...old };
    const S = SITES[x.kind];
    const m = siteMonth(s, x);
    const day = m.profit / 30;
    s.cash += day;
    s.today.revenue += m.revenue / 30;
    s.today.profit += day;
    s.month.revenue += m.revenue / 30;
    x.monthProfit += day;
    x.quality += (18 + x.crew * 19 - x.quality) * 0.02;
    const top = siteCeiling(x);
    const news = x.kind === 'haber' && s.saga ? 1.35 : 1;
    const growth = (0.004 + 0.005 * x.promo) * (1 + S.network * Math.min(1, Math.log10(Math.max(10, x.users)) / 8)) * news * (x.users < 5e4 ? 1.6 : 1);
    x.users = Math.max(50, x.users < top ? x.users * (1 + growth * (1 - x.users / top)) : x.users + (top - x.users) * 0.012);
    const tell = (title: string, body: string, tone: 'iyi' | 'kotu') => addNews(s, { title, body, tone, kind: 'sirket' });
    stepWorld(s, x, siteHappy(x), m.revenue);
    if (chance(s, 1 / 150)) {
      const k = 1.12 + rand(s) * 0.5;
      x.users *= k;
      tell(`${x.name} bir günde patladı`, `${pick(s, ['Bir paylaşım elden ele dolaştı', 'Ünlü biri sayfanın bağlantısını verdi', 'Bir başlık gündem oldu'])}: ${num(x.users)} kullanıcı.`, 'iyi');
    } else if (x.users > 1e5 && chance(s, 1 / 420)) {
      x.users *= 0.88;
      x.quality -= 8;
      tell(`${x.name} saldırıya uğradı`, 'Site saatlerce kapalı kaldı, kullanıcıların bir kısmı geri dönmedi.', 'kotu');
    } else if (x.users > 1e6 && x.crew < 3 && chance(s, 1 / 400)) {
      const fine = m.revenue * 0.7;
      s.cash -= fine;
      x.monthProfit -= fine;
      tell(`${x.name} ceza yedi`, `Denetim, kişisel verilerin iyi korunmadığını söyledi: ${tl(fine)}. Tam kadro bu riski kaldırır.`, 'kotu');
    }
    x.users = Math.min(x.users, USERS_TOP);
    if (x.rush) x.rush = x.rush < 100 ? 0 : x.rush * 0.988;
    if (old.users <= SERVERS[old.server].cap && x.users > SERVERS[x.server].cap) tell(`${x.name} sunucusu doldu`, 'Sayfalar geç açılıyor. Daha büyük paket kiralamazsan kullanıcı kaçar.', 'kotu');
    const medal = medalOf(x);
    if (medal > (x.medals ?? 0)) {
      // Eski kayıtta çoktan geçilmiş eşikler tek haberle kapanır
      x.medals = medal;
      tell(`${x.name}: ${MEDAL_NAMES[medal - 1].toLocaleLowerCase('tr-TR')}`, `${MEDAL_AT[medal - 1]} aylık kullanıcı eşiği aşıldı.`, 'iyi');
    }
    if (s.day % 30 === 0) x.hist = [...x.hist, Math.round(x.users)].slice(-24);
    return x;
  });
}
/** Ay sonu: sitelerin toplam kârını döner */
export function closeSites(s: GameState): number {
  const total = s.sites.reduce((n, x) => n + x.monthProfit, 0);
  // Reklamla gelen geçici kalabalık sitenin satış değerini şişirmez. Üs: gelir kitleden hızlı büyür (arpuOf)
  s.sites = s.sites.map((x) => {
    const lasting = x.monthProfit > 0 ? x.monthProfit * Math.pow(1 - Math.min(0.9, (x.rush ?? 0) / x.users), 1.6) : x.monthProfit;
    return { ...x, profitEma: x.profitEma + (lasting - x.profitEma) * 0.2, monthProfit: 0 };
  });
  return total;
}

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });
const edit = (prev: GameState, id: string, fn: (x: Site) => Site, message: string, cost = 0): Result =>
  !prev.sites.some((x) => x.id === id) ? fail('Site bulunamadı.')
    : cost > 0 && prev.cash < cost ? fail('Kasada yeterli nakit yok.')
      : { ok: true, state: { ...prev, cash: prev.cash - cost, sites: prev.sites.map((x) => (x.id === id ? fn(x) : x)) }, message };

export const launchCost = (s: GameState, kind: SiteKind, launch: number) => siteCost(s, kind) * (1 + LAUNCHES[launch].cost);
export function openSite(prev: GameState, kind: SiteKind, name: string, look = 0, launch = 0): Result {
  if (prev.sites.some((x) => x.kind === kind)) return fail('Bu türde bir siten zaten var.');
  const L = LAUNCHES[launch] ?? LAUNCHES[0];
  const cost = siteCost(prev, kind) * (1 + L.cost);
  if (prev.cash < cost) return fail('Kasada yeterli nakit yok.');
  const s = { ...prev, cash: prev.cash - cost };
  const clean = name.trim() || `${SITES[kind].name}`;
  // Fikrin ne kadar tutacağı baştan belli olmaz: 30 bin de olur, yarım milyon da. Özellik ekledikçe tavanı yükselir
  const potential = Math.min(0.3, (3e4 * Math.pow(10, rand(s) * 1.2) * Math.sqrt(SITES[kind].cost / 150_000)) / SITES[kind].max);
  s.sites = [...s.sites, { id: `${kind}-${s.day}`, kind, name: clean, since: s.day, users: (1200 + rand(s) * 1800) * L.users, look: clamp(Math.round(look), 0, LOOKS.length - 1), quality: 45, potential, features: 0, server: 0, crew: 1, promo: 1, ads: 0, monthProfit: 0, profitEma: 0, hist: [] }];
  addNews(s, { title: `${clean} yayında`, body: L.users > 5 ? 'Lansmanı televizyonlar da verdi. Merak eden geldi, şimdi onları tutmak gerek.' : 'İlk kullanıcılar geldi. Şimdi onları tutmak gerek.', tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${clean} yayında.` };
}
export function tuneSite(prev: GameState, id: string, patch: Partial<Pick<Site, 'crew' | 'promo' | 'ads' | 'server'>>): Result {
  const c = (v: number | undefined, hi: number) => (v === undefined ? undefined : clamp(Math.round(v), 0, hi));
  const next = { crew: c(patch.crew, 4), promo: c(patch.promo, 3), ads: c(patch.ads, 2), server: c(patch.server, SERVERS.length - 1) };
  const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== undefined));
  return edit(prev, id, (x) => ({ ...x, ...clean }), '');
}
export function addFeature(prev: GameState, id: string): Result {
  const x = prev.sites.find((y) => y.id === id);
  if (!x) return fail('Site bulunamadı.');
  if (x.potential >= 1) return fail('Bu türde ulaşılabilecek herkese ulaştın.');
  const s = { ...prev };
  const hit = chance(s, FEATURE_ODDS);
  return edit(s, id, (y) => ({ ...y, features: y.features + 1, potential: Math.min(1, y.potential * (hit ? 1.45 : 1)), quality: Math.min(100, y.quality + 5) }), hit ? 'Yeni özellik tuttu. Daha geniş bir kitleye hitap ediyorsun.' : 'Yeni özellik ilgi görmedi. Bir dahakine.', featureCost(prev, x));
}
export function sellSite(prev: GameState, id: string): Result {
  const x = prev.sites.find((y) => y.id === id);
  if (!x) return fail('Site bulunamadı.');
  const got = siteValue(prev, x) * 0.93;
  return { ok: true, state: { ...prev, cash: prev.cash + got, sites: prev.sites.filter((y) => y !== x) }, message: `${x.name} ${tl(got)} bedelle satıldı.` };
}

const spend = (prev: GameState, x: Site) => [siteMonth(prev, x).revenue, siteCost(prev, x.kind)] as const;
export const regionCost = (s: GameState, x: Site, r: RegionId, native: boolean) => enterCost(r, native, ...spend(s, x)) - (native && x.world?.[r] ? enterCost(r, false, ...spend(s, x)) : 0);
export const starCost = (s: GameState, x: Site, id: StarId) => starFee(id, ...spend(s, x));
/** Yurt dışına çıkmanın önündeki engel; yoksa null */
export const worldBlock = (x: Site): string | null =>
  x.users < WORLD_USERS ? `Önce ${num(WORLD_USERS)} kullanıcıya ulaş.` : x.quality < WORLD_QUALITY ? `İçerik kalitesi en az ${WORLD_QUALITY} olmalı; ekibi büyüt.` : null;

/** Bölgeye girer; zaten açıksa makine çevirisinden yerel ekibe geçirir */
export function enterRegion(prev: GameState, id: string, r: RegionId, native: boolean): Result {
  const x = prev.sites.find((y) => y.id === id);
  if (!x) return fail('Site bulunamadı.');
  const old = x.world?.[r];
  if (old && (old.native || !native)) return fail('Bu bölgede zaten varsın.');
  const why = old ? null : worldBlock(x);
  if (why) return fail(why);
  const { name } = REGIONS[r];
  const done = edit(prev, id, (y) => ({ ...y, world: { ...y.world, [r]: old ? { ...old, native: true } : { since: prev.day, reach: 3, native } } }), old ? `${name} için yerel ekip kuruldu.` : `${x.name} artık ${name} bölgesinde de açık.`, regionCost(prev, x, r, native));
  if (done.ok) addNews(done.state, { title: old ? `${x.name} ${name} ekibini kurdu` : `${x.name} ${name} pazarına girdi`, body: native ? 'Yerel ofis açıldı; içerik oranın diliyle hazırlanıyor.' : 'Sayfalar makine çevirisiyle açıldı. İlk yorumlar: “Anlaşılıyor sayılır.”', tone: 'iyi', kind: 'sirket' });
  return done;
}
export function leaveRegion(prev: GameState, id: string, r: RegionId): Result {
  return edit(prev, id, (y) => { const world = { ...y.world }; delete world[r]; return { ...y, world }; }, `${REGIONS[r].name} ofisi kapandı.`);
}
export function signStar(prev: GameState, id: string, star: StarId): Result {
  const x = prev.sites.find((y) => y.id === id);
  const S = STARS[star];
  const here = x?.world?.[S.region];
  if (!x || !here) return fail(`Önce ${REGIONS[S.region].name} bölgesine gir.`);
  if (here.star) return fail('Bu bölgede süren bir ünlü anlaşması var.');
  const done = edit(prev, id, (y) => ({ ...y, world: { ...y.world, [S.region]: { ...here, star: { id: star, until: prev.day + STAR_DAYS } } } }), `${S.name} ${STAR_DAYS} gün boyunca sitenin yüzü.`, starCost(prev, x, star));
  if (done.ok) addNews(done.state, { title: `${S.name} ${x.name} ile anlaştı`, body: `“${S.line}”`, tone: 'iyi', kind: 'sirket' });
  return done;
}
/** Ajans ücretini gelirden alır; erken ayrılmanın cezası on günlük gelirdir */
export const leaveFee = (s: GameState, x: Site) => siteMonth(s, x).revenue / 3;
export function signAgency(prev: GameState, id: string, agency: AgencyId | null): Result {
  const x = prev.sites.find((y) => y.id === id);
  if (!x) return fail('Site bulunamadı.');
  if (agency === null) return x.agency ? edit(prev, id, (y) => { const z = { ...y }; delete z.agency; return z; }, 'Ajansla yollar ayrıldı.', leaveFee(prev, x)) : fail('Ajans anlaşman yok.');
  if (x.agency) return fail('Süren bir ajans anlaşman var.');
  const A = AGENCIES[agency];
  if (x.users < A.need) return fail(`${A.name} en az ${num(A.need)} kullanıcı istiyor.`);
  const done = edit(prev, id, (y) => ({ ...y, agency: { id: agency, until: prev.day + AGENCY_DAYS } }), `${A.name} ile bir yıllık anlaşma imzalandı.`);
  if (done.ok) addNews(done.state, { title: `${x.name} reklamlarını ${A.name} yönetecek`, body: `${A.city} merkezli ajansla bir yıllık anlaşma yapıldı.`, tone: 'iyi', kind: 'sirket' });
  return done;
}
export function setPremium(prev: GameState, id: string, on: boolean): Result {
  const x = prev.sites.find((y) => y.id === id);
  if (on && x && x.users < PREMIUM_USERS) return fail(`Ücretli üyelik için ${num(PREMIUM_USERS)} kullanıcı gerekir.`);
  return edit(prev, id, (y) => ({ ...y, premium: on }), on ? 'Ücretli üyelik açıldı.' : 'Ücretli üyelik kapandı.');
}
export const setLook = (prev: GameState, id: string, look: number): Result => edit(prev, id, (y) => ({ ...y, look: clamp(Math.round(look), 0, LOOKS.length - 1) }), '');
