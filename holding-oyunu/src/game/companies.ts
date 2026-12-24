import { ASSETS } from './data';
import { addNews, moveOf, trend } from './economy';
import { num, price as money, signedPct, tl } from './format';
import { chance, clamp, normal, pick, rand } from './rng';
import { isStock, STOCK_IDS, STOCKS, type StockId } from './stocks';
import type { AssetId, Company, GameState, NewsItem, Regime, Story, StoryKind } from './types';

/* Borsadaki şirketlerin hayatı: bilanço, temettü, yatırım, ihale, birleşme… Haber fiyatı o gün oynatır;
   kalıcı kısmı `Company.f` üzerinden şirketin uzun vadeli değerine işler. */

const QUARTER = 90;
const MAX_STORIES = 7;
/** Net kârın ekonomiye göre sapması */
const CYCLE: Record<Regime, number> = { genisleme: 0.12, normal: 0, durgunluk: -0.2, kriz: -0.5 };

const cap = (x: string) => x.charAt(0).toLocaleUpperCase('tr-TR') + x.slice(1);
const alive = (s: GameState, id: AssetId) => s.assets[id].delistedUntil === null;
const stateOf = (s: GameState, id: StockId): Company => s.companies[id] ?? { f: 0, q: [], view: null };
const patch = (s: GameState, id: StockId, c: Partial<Company>) => { s.companies = { ...s.companies, [id]: { ...stateOf(s, id), ...c } }; };

/** Bugünden bilanço açıklanmasına kalan gün */
export const daysToReport = (day: number, id: StockId) => QUARTER - ((day + STOCK_IDS.indexOf(id) * 4) % QUARTER);

/** Olağan çeyrek kârı (milyar ₺) */
const usualProfit = (s: GameState, id: StockId) => (trend(s, id) * STOCKS[id].shares) / STOCKS[id].pe / 4;

/** Yeni oyunda da eski kayıtta da şirketlerin son bir yılı hazır gelsin */
export function makeCompanies(s: GameState): GameState['companies'] {
  const out: GameState['companies'] = {};
  for (const id of STOCK_IDS) {
    const q = Array.from({ length: 4 }, (_, i) => {
      const expected = usualProfit(s, id) * (0.84 + i * 0.045);
      const profit = expected * (1 + normal(s) * 0.1);
      return { day: s.day - daysToReport(0, id) - (3 - i) * QUARTER, profit, expected, revenue: expected / STOCKS[id].margin };
    });
    out[id] = { f: 0, q, view: null };
  }
  return out;
}

/** Haberin fiyat etkisi: `jump` bugünkü sıçrama, `lasting` uzun vadeli değere işleyen kısım (log) */
function hit(s: GameState, id: StockId, jump: number, lasting = 0) {
  const r = jump * (0.7 + rand(s) * 0.6);
  s.assets = { ...s.assets, [id]: { ...s.assets[id], price: s.assets[id].price * Math.exp(r) }, endeks: { ...s.assets.endeks, price: s.assets.endeks.price * Math.exp(r * 0.04) } };
  if (lasting) patch(s, id, { f: clamp(stateOf(s, id).f + lasting, -1.4, 1.4) });
  return moveOf(s, id, Math.exp(r) - 1);
}
const report = (s: GameState, title: string, body: string, tone: NewsItem['tone'], moves: NewsItem['moves']) => addNews(s, { title, body, tone, kind: 'borsa', moves });

function earnings(s: GameState, id: StockId) {
  const x = STOCKS[id];
  const c = stateOf(s, id);
  const surprise = clamp(normal(s) * 0.11 + c.f * 0.03, -0.4, 0.4);
  const expected = usualProfit(s, id) * (1 + CYCLE[s.macro.regime]);
  const profit = expected + usualProfit(s, id) * surprise * 1.5;
  const q = { day: s.day, profit, expected, revenue: (usualProfit(s, id) / x.margin) * (1 + CYCLE[s.macro.regime] * 0.3 + surprise * 0.4) };
  patch(s, id, { q: [...c.q, q].slice(-8) });
  const move = hit(s, id, surprise * 0.45, surprise * 0.3);
  const { name } = ASSETS[id];
  const held = !!s.positions[id];
  // Sıradan bilanço haber olmaz; elinde hissen varsa hepsini duyarsın
  if (Math.abs(surprise) > 0.07 || profit < 0 || held) {
    const amount = tl(Math.abs(profit) * 1e9);
    const past = c.q[c.q.length - 4];
    const yearly = past && past.profit > 0 && profit > 0 ? ` Geçen yılın aynı çeyreğine göre ${signedPct(profit / past.profit - 1, 0)}.` : '';
    report(s, profit < 0 ? `${name} üç ayda ${amount} zarar yazdı` : `${name} üç ayda ${amount} kâr açıkladı`,
      `Piyasa ${tl(expected * 1e9)} bekliyordu.${yearly}`, surprise > 0.02 ? 'iyi' : surprise < -0.02 ? 'kotu' : 'notr', [move]);
  }
}

/** Yıllık temettü: bilançodan bir ay sonra ödenir, hisse ödenen tutar kadar geriler */
function dividend(s: GameState, id: StockId) {
  const x = STOCKS[id];
  const last = stateOf(s, id).q.at(-1);
  if (!x.yield || !last || last.profit <= 0) return;
  const rate = x.yield * (0.8 + rand(s) * 0.4);
  const own = s.positions[id];
  const before = s.assets[id].price;
  s.assets = { ...s.assets, [id]: { ...s.assets[id], price: before * (1 - rate) } };
  if (!own) return;
  const pay = own.qty * before * rate;
  s.cash += pay;
  s.stats = { ...s.stats, tradeProfit: s.stats.tradeProfit + pay };
  report(s, `${ASSETS[id].name} sana ${tl(pay)} temettü ödedi`, `Pay başına ₺${money(before * rate)}. Hisse, ödenen tutar kadar düşük açıldı.`, 'iyi', [moveOf(s, id, -rate)]);
}

interface Beat { title: string; body: string; jump: number; lasting: number }
interface Plot {
  weight: number;
  days: [number, number];
  /** Olumlu bitme olasılığı */
  odds: number;
  open: (a: string, b: string, id: StockId) => Beat;
  good: (a: string, b: string, id: StockId) => Beat;
  bad: (a: string, b: string, id: StockId) => Beat;
  /** Şirket sayfasında süren gelişme */
  label: (b: string, id: StockId) => string;
}
/** Başlayan, haftalar sonra sonuca bağlanan gelişmeler */
export const PLOTS: Record<StoryKind, Plot> = {
  yatirim: {
    weight: 1.2, days: [60, 130], odds: 0.68, label: (_b, id) => `Yeni ${STOCKS[id].plant} inşa ediliyor`,
    open: (a, _b, id) => ({ title: `${a} yeni ${STOCKS[id].plant} kuruyor`, body: 'Yönetim, yatırımın kapasiteyi belirgin büyüteceğini söylüyor. Zamanında bitmesi şart.', jump: 0.035, lasting: 0 }),
    good: (a, _b, id) => ({ title: `${a}: yeni ${STOCKS[id].plant} devrede`, body: 'Yatırım zamanında bitti, siparişler şimdiden dolu.', jump: 0.075, lasting: 0.13 }),
    bad: (a, _b, id) => ({ title: `${a} yatırımında bütçe aşıldı`, body: `Yeni ${STOCKS[id].plant} gecikiyor, maliyet ikiye katlandı.`, jump: -0.1, lasting: -0.1 }),
  },
  ihale: {
    weight: 1.2, days: [20, 50], odds: 0.52, label: (_b, id) => `Sonuç bekleniyor: ${STOCKS[id].deal}`,
    open: (a, _b, id) => ({ title: `${a} büyük işin peşinde`, body: `${cap(STOCKS[id].deal)} için teklif verildi. Kazanırsa cirosu sıçrar.`, jump: 0.03, lasting: 0 }),
    good: (a, _b, id) => ({ title: `${a} masadan kazanarak kalktı`, body: `${cap(STOCKS[id].deal)} şirkete kaldı; gelir yıllara yayılacak.`, jump: 0.1, lasting: 0.12 }),
    bad: (a, _b, id) => ({ title: `${a} eli boş döndü`, body: `${cap(STOCKS[id].deal)} rakibe gitti.`, jump: -0.065, lasting: -0.02 }),
  },
  urun: {
    weight: 1.1, days: [30, 75], odds: 0.56, label: (_b, id) => `Piyasada sınanıyor: ${STOCKS[id].product}`,
    open: (a, _b, id) => ({ title: `${a}: ${STOCKS[id].product} tanıtıldı`, body: 'İlk yorumlar iyi. Asıl notu satış rakamları verecek.', jump: 0.03, lasting: 0 }),
    good: (a, _b, id) => ({ title: `${a} talebe yetişemiyor`, body: `${cap(STOCKS[id].product)} tuttu, tahminler yukarı çekiliyor.`, jump: 0.09, lasting: 0.13 }),
    bad: (a, _b, id) => ({ title: `${a} hayal kırıklığı yarattı`, body: `${cap(STOCKS[id].product)} beklenen ilgiyi görmedi.`, jump: -0.08, lasting: -0.07 }),
  },
  inceleme: {
    weight: 0.8, days: [25, 70], odds: 0.5, label: (_b, id) => `İnceleme sürüyor: ${STOCKS[id].trouble}`,
    open: (a, _b, id) => ({ title: `${a} hakkında inceleme`, body: `Konu: ${STOCKS[id].trouble}. Şirket suçlamayı kabul etmiyor.`, jump: -0.09, lasting: 0 }),
    good: (a) => ({ title: `${a} aklandı`, body: 'İnceleme ceza çıkmadan kapandı; satanlar geri dönüyor.', jump: 0.1, lasting: 0.02 }),
    bad: (a) => ({ title: `${a} ağır ceza aldı`, body: 'Yönetimden istifalar geldi, güvenin onarılması zaman alacak.', jump: -0.12, lasting: -0.15 }),
  },
  birlesme: {
    weight: 0.45, days: [30, 60], odds: 0.55, label: (b) => `Satın alma onayı bekleniyor: ${b}`,
    open: (a, b) => ({ title: `${a}, ${b} için teklif verdi`, body: 'Teklif piyasa fiyatının üstünde. Son sözü Rekabet Kurulu söyleyecek.', jump: -0.03, lasting: 0 }),
    good: (a, b) => ({ title: `Kurul onayladı: ${b} artık ${a} çatısında`, body: 'İki şirket borsada ayrı işlem görmeyi sürdürecek, giderler ortak yönetilecek.', jump: 0.05, lasting: 0.1 }),
    bad: (a, b) => ({ title: `${a} ile ${b} evliliği yattı`, body: 'Rekabet Kurulu izin vermedi. Teklif geri çekildi.', jump: 0.01, lasting: 0 }),
  },
  grev: {
    weight: 0.5, days: [10, 30], odds: 0.65, label: () => 'Çalışanlar grevde',
    open: (a) => ({ title: `${a} çalışanları greve çıktı`, body: 'Taraflar ücrette anlaşamadı. Her gün kayıp yazılıyor.', jump: -0.06, lasting: 0 }),
    good: (a) => ({ title: `${a} grevi bitti`, body: 'Orta yolda buluşuldu, vardiyalar yeniden başladı.', jump: 0.05, lasting: 0 }),
    bad: (a) => ({ title: `${a} grevi uzuyor`, body: 'Müşteriler siparişini başka yere kaydırmaya başladı.', jump: -0.07, lasting: -0.06 }),
  },
};

/** Tek seferlik haberler */
const FLASHES: { weight: number; tone: NewsItem['tone']; make: (a: string) => Beat }[] = [
  { weight: 1, tone: 'iyi', make: (a) => ({ title: `${a} kendi hisselerini topluyor`, body: 'Yönetim “hissemiz ucuz” diyor ve geri alım programı başlatıyor.', jump: 0.045, lasting: 0.02 }) },
  { weight: 0.8, tone: 'kotu', make: (a) => ({ title: `${a} bedelli sermaye artırıyor`, body: 'Şirket ortaklardan taze para istiyor; pay sahipleri memnun değil.', jump: -0.1, lasting: -0.05 }) },
  { weight: 0.8, tone: 'kotu', make: (a) => ({ title: `${a} genel müdürü ansızın ayrıldı`, body: 'Gerekçe açıklanmadı, yerine kimin geleceği belirsiz.', jump: -0.06, lasting: -0.03 }) },
  { weight: 0.9, tone: 'iyi', make: (a) => ({ title: `${a} yönetimine yıldız isim`, body: 'Sektörün en başarılı yöneticilerinden biri koltuğa oturdu.', jump: 0.05, lasting: 0.05 }) },
  { weight: 0.7, tone: 'kotu', make: (a) => ({ title: `${a} siber saldırıya uğradı`, body: 'Sistemler iki gün kapalı kaldı, zarar hesaplanıyor.', jump: -0.055, lasting: -0.02 }) },
  { weight: 0.9, tone: 'iyi', make: (a) => ({ title: `Yabancı fon ${a} ortağı oldu`, body: 'Londra merkezli fon yüzde beş pay aldığını bildirdi.', jump: 0.07, lasting: 0.04 }) },
  { weight: 0.7, tone: 'kotu', make: (a) => ({ title: `Büyük ortak ${a} payını satıyor`, body: 'Blok satış indirimli fiyattan yapıldı.', jump: -0.07, lasting: 0 }) },
  { weight: 0.8, tone: 'iyi', make: (a) => ({ title: `${a} borcunun yarısını kapattı`, body: 'Faiz yükü hafifliyor, kâr marjı rahatlayacak.', jump: 0.045, lasting: 0.05 }) },
  { weight: 0.6, tone: 'iyi', make: (a) => ({ title: `${a} yurt dışında ilk şubesini açtı`, body: 'Yönetim beş yılda gelirin üçte birini dışarıdan bekliyor.', jump: 0.04, lasting: 0.06 }) },
];

function weighted<T extends { weight: number }>(s: GameState, list: T[]): T {
  let roll = rand(s) * list.reduce((n, x) => n + x.weight, 0);
  return list.find((x) => (roll -= x.weight) < 0) ?? list[0];
}

function openStory(s: GameState) {
  const free = STOCK_IDS.filter((id) => !reporting(s, id) && alive(s, id) && !s.stories.some((x) => x.asset === id || x.other === id));
  if (free.length < 2 || s.stories.length >= MAX_STORIES) return;
  const id = pick(s, free);
  const kinds = (Object.keys(PLOTS) as StoryKind[]).map((kind) => ({ kind, weight: PLOTS[kind].weight }));
  const { kind } = weighted(s, kinds);
  const plot = PLOTS[kind];
  // Alıcı, kendinden küçük bir şirkete teklif verir
  const size = (x: StockId) => s.assets[x].price * STOCKS[x].shares;
  const other = kind === 'birlesme' ? free.filter((x) => size(x) < size(id)).sort((a, b) => size(b) - size(a))[Math.floor(rand(s) * 3)] : null;
  if (other === undefined) return;
  const beat = plot.open(ASSETS[id].name, other ? ASSETS[other].name : '', id);
  const moves = [hit(s, id, beat.jump, beat.lasting)];
  if (other) moves.push(hit(s, other, 0.14));
  report(s, beat.title, beat.body, other ? 'notr' : beat.jump > 0 ? 'iyi' : 'kotu', moves);
  s.stories = [...s.stories, { id: s.newsSeq, kind, asset: id, other, from: s.day, due: s.day + plot.days[0] + Math.floor(rand(s) * (plot.days[1] - plot.days[0])) }];
}

function closeStory(s: GameState, x: Story) {
  if (!isStock(x.asset) || !alive(s, x.asset)) return;
  if (x.other && !alive(s, x.other)) return;
  const plot = PLOTS[x.kind];
  const good = chance(s, clamp(plot.odds + stateOf(s, x.asset).f * 0.12, 0.25, 0.85));
  const beat = plot[good ? 'good' : 'bad'](ASSETS[x.asset].name, x.other ? ASSETS[x.other].name : '', x.asset);
  const moves = [hit(s, x.asset, beat.jump, beat.lasting)];
  if (x.other && isStock(x.other)) moves.push(hit(s, x.other, good ? 0.06 : -0.15, good ? 0.12 : 0));
  report(s, beat.title, beat.body, good ? 'iyi' : 'kotu', moves);
}

function analyst(s: GameState, id: StockId) {
  const now = s.assets[id].price;
  // Analist değeri kabaca bilir ama yanılma payı büyüktür
  const target = Math.sqrt(now * trend(s, id)) * Math.exp(0.08 + normal(s) * 0.14);
  const gap = target / now - 1;
  patch(s, id, { view: { day: s.day, target } });
  const up = gap > 0.12;
  const down = gap < -0.05;
  if (!up && !down) return;
  const move = hit(s, id, up ? 0.022 : -0.025);
  report(s, `Analistler ${ASSETS[id].name} için ${up ? '“al”' : '“sat”'} diyor`, `On iki aylık hedef fiyat ₺${money(target)}; bugün ₺${money(now)}. Tahminler sık sık yanılır.`, up ? 'iyi' : 'kotu', [move]);
}

/** Bilanço günü başka haber gelmez; yoksa haberdeki yüzde fiyatın o günkü hareketini tutmaz */
const reporting = (s: GameState, id: AssetId) => isStock(id) && daysToReport(s.day, id) === QUARTER;

/** Şirketlerin bir günü */
export function stepCompanies(s: GameState) {
  const closing = s.stories.filter((x) => x.due <= s.day && !reporting(s, x.asset) && !(x.other && reporting(s, x.other)));
  for (const x of closing) closeStory(s, x);
  s.stories = s.stories.filter((x) => !closing.includes(x) && alive(s, x.asset) && (!x.other || alive(s, x.other)));
  for (const id of STOCK_IDS) {
    if (!alive(s, id)) {
      // Batan şirket geri dönerse defteri temiz açılır
      if (s.companies[id]?.q.length) patch(s, id, { f: 0, q: [], view: null });
      continue;
    }
    if (daysToReport(s.day, id) === QUARTER) {
      // Eski başarı da eski hata da yıllar içinde unutulur
      patch(s, id, { f: stateOf(s, id).f * 0.94 });
      earnings(s, id);
    }
    if (daysToReport(s.day, id) === QUARTER - 30 && Math.floor((s.day + STOCK_IDS.indexOf(id) * 4) / QUARTER) % 4 === 1) dividend(s, id);
  }
  if (chance(s, 1 / 11)) openStory(s);
  const living = STOCK_IDS.filter((id) => alive(s, id) && !reporting(s, id));
  if (living.length === 0) return;
  if (chance(s, 1 / 16)) {
    const id = pick(s, living);
    const flash = weighted(s, FLASHES);
    const beat = flash.make(ASSETS[id].name);
    if (!s.news.some((n) => n.title === beat.title)) report(s, beat.title, beat.body, flash.tone, [hit(s, id, beat.jump, beat.lasting)]);
  }
  if (chance(s, 1 / 18)) analyst(s, pick(s, living));
}

/** Şirket sayfası için künye rakamları */
export function companyFacts(s: GameState, id: StockId) {
  const c = stateOf(s, id);
  const value = s.assets[id].price * STOCKS[id].shares * 1e9;
  const year = c.q.slice(-4).reduce((n, q) => n + q.profit, 0) * 1e9;
  return { ...c, value, pe: c.q.length >= 4 && year > 0 ? value / year : null, next: daysToReport(s.day, id), stories: s.stories.filter((x) => x.asset === id || x.other === id) };
}
export const storyLabel = (x: Story) => (isStock(x.asset) ? PLOTS[x.kind].label(x.other ? ASSETS[x.other].name : '', x.asset) : '');
export const inDays = (n: number) => (n <= 1 ? 'yarın' : `${num(n)} gün sonra`);
