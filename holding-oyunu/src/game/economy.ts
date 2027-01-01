import { ASSETS, ASSET_IDS, DAYS_PER_YEAR, REGIMES, SECTOR_IDS, FX_HIGH, FX_LOW } from './data';
import { monthOf, pct } from './format';
import { chance, clamp, normal, rand } from './rng';
import { MINE_CUT, MINE_CUT_AT, RIPPLES, WORLD_EVENTS, type WorldEvent } from './newsEvents';
import { stepScenario } from './scenarios';
import { stepMeme } from './memes';
import { fadePush } from './whale';
import type { AssetId, GameState, NewsItem, Regime } from './types';

const HISTORY = 180;
/** Geçmiş fiyatlar yalnız grafik içindir; altı haneye yuvarlanınca kayıt yarı yarıya küçülür */
const push = (h: number[], x: number) => {
  const v = Number(x.toPrecision(6));
  return h.length >= HISTORY ? [...h.slice(1 - HISTORY), v] : [...h, v];
};
/** Finans haberleri sık gelir; oyuncunun kendi haberlerini listeden itmesin */
const KEEP = 80;

export function addNews(s: GameState, item: Omit<NewsItem, 'id' | 'day'>) {
  s.newsSeq += 1;
  const market = item.kind === 'borsa';
  let room = KEEP;
  s.news = [{ ...item, id: s.newsSeq, day: s.day }, ...s.news].filter((n) => (n.kind === 'borsa') !== market || room-- > 0);
}

export const moveOf = (s: GameState, id: AssetId, r: number) => ({ id, r: Math.round(r * 1e4) / 1e4, p: Number(s.assets[id].price.toPrecision(6)) });

/** Varlığın bir satış biriminin ₺ fiyatı */
export const priceTry = (s: GameState, id: AssetId) =>
  (s.assets[id].price * (ASSETS[id].currency === 'USD' ? s.macro.fx : 1)) / ASSETS[id].div;

/** Uzun vadeli denge fiyatı: enflasyon, büyüme ve şirketin kendi gelişimi */
export const trend = (s: GameState, id: AssetId) =>
  ASSETS[id].base * (ASSETS[id].currency === 'USD' ? s.macro.usCpi : s.macro.cpi) *
  Math.exp((ASSETS[id].drift * s.day) / DAYS_PER_YEAR + (s.companies[id]?.f ?? 0));

/** Kur bandın içinde yaşar: uçlara yaklaştıkça aynı kuvvet onu daha az oynatır */
export const nudgeFx = (fx: number, dy: number) => {
  const x = clamp(fx, FX_LOW + 0.2, FX_HIGH - 0.2);
  return clamp(FX_LOW + (FX_HIGH - FX_LOW) / (1 + Math.exp(Math.log((FX_HIGH - x) / (x - FX_LOW)) - dy)), FX_LOW + 0.2, FX_HIGH - 0.2);
};
/** Fiyat farkının haklı çıkardığı kur */
export const fairFx = (s: GameState) => (s.macro.par * s.macro.cpi) / s.macro.usCpi;

function stepRegime(s: GameState) {
  const next = REGIMES[s.macro.regime].next;
  let roll = rand(s);
  for (const key of Object.keys(next) as Regime[]) {
    const p = next[key] ?? 0;
    if (roll < p) {
      s.macro.regime = key;
      const text: Record<Regime, [string, string, NewsItem['tone']]> = {
        genisleme: ['Ekonomi hızlanıyor', 'Tüketim ve yatırım artıyor. Talep güçlü, borsa iştahlı.', 'iyi'],
        normal: ['Ekonomi dengeleniyor', 'Göstergeler uzun dönem ortalamasına döndü.', 'notr'],
        durgunluk: ['Durgunluk sinyali', 'Tüketici harcamayı kısıyor. Stok ve borç yönetimi önem kazandı.', 'kotu'],
        kriz: ['Ekonomik kriz', 'Bankalar kredi musluklarını kısıyor, talep sert düşüyor. Nakit kraldır.', 'kotu'],
      };
      const [title, body, tone] = text[key];
      addNews(s, { title, body, tone, kind: 'ekonomi' });
      return;
    }
    roll -= p;
  }
}

function centralBank(s: GameState) {
  const m = s.macro;
  const target = m.inflation + (m.regime === 'kriz' ? 0.06 : m.regime === 'durgunluk' ? 0.01 : 0.025);
  const step = clamp(Math.round((target - m.rate) * 0.5 * 200) / 200, -0.03, 0.05);
  if (step === 0) return;
  m.rate = clamp(m.rate + step, 0.03, 0.7);
  const up = step > 0;
  s.assets = { ...s.assets };
  for (const id of ASSET_IDS) {
    const k = ASSETS[id].rate;
    if (k) s.assets[id] = { ...s.assets[id], price: s.assets[id].price * Math.exp(k * step) };
  }
  addNews(s, {
    title: up ? `Merkez Bankası faizi ${pct(m.rate, 1)} yaptı` : `Merkez Bankası faizi ${pct(m.rate, 1)} seviyesine indirdi`,
    body: up ? 'Kredi pahalandı, mevduat cazipleşti.' : 'Kredi ucuzluyor; kredili satış yapan sektörler canlanabilir.',
    tone: up ? 'kotu' : 'iyi', kind: 'ekonomi',
  });
}

/** Olayın fiyat etkisini `k` ağırlığıyla uygular */
export function jolt(s: GameState, e: WorldEvent, k: number): NonNullable<NewsItem['moves']> {
  s.assets = { ...s.assets };
  const jumps = { ...e.jump, ...RIPPLES[e.id] };
  const moves: NonNullable<NewsItem['moves']> = [];
  for (const id of Object.keys(jumps) as AssetId[]) {
    const r = k * (jumps[id] ?? 0) * (0.7 + rand(s) * 0.6);
    s.assets[id] = { ...s.assets[id], price: s.assets[id].price * Math.exp(r) };
    moves.push(moveOf(s, id, Math.exp(r) - 1));
  }
  return moves.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
}

export function applyWorldEvent(s: GameState, e: WorldEvent, k = 1) {
  const moves = jolt(s, e, k);
  if (e.fx) s.macro.fx = nudgeFx(s.macro.fx, e.fx * (0.7 + rand(s) * 0.6) * 20);
  if (e.inflation) s.macro.inflation += e.inflation;
  if (e.impact) s.impacts = [...s.impacts, { ...e.impact }];
  addNews(s, { title: e.title, body: e.body, tone: e.tone, kind: 'piyasa', ...(moves.length ? { moves: moves.slice(0, 5) } : {}) });
}

function stepWorldNews(s: GameState) {
  for (const x of s.rumors.filter((r) => r.day <= s.day)) {
    const r = { ...x };
    const e = WORLD_EVENTS.find((x) => x.id === r.eventId);
    if (!e) continue;
    // Savaş sürerken ateşkes söylentisi doğru çıkamaz
    if (e.id === 'baris' && s.saga?.id === 'savas') r.real = false;
    // Söylenti etkinin yarısını önceden fiyata yazmıştı: doğruysa kalanı gelir, yanlışsa geri alınır
    if (r.real) applyWorldEvent(s, e, r.priced ? 0.5 : 1);
    else addNews(s, { title: 'Söylenti boş çıktı', body: `“${e.rumor}” iddiası yalanlandı.`, tone: 'notr', kind: 'soylenti', moves: r.priced ? jolt(s, e, -0.5).slice(0, 5) : [] });
  }
  s.rumors = s.rumors.filter((x) => x.day > s.day);

  if (!chance(s, 1 / 14)) return;
  const pool = WORLD_EVENTS.filter(
    (e) => !(e.id === 'baris' && s.saga?.id === 'savas') && !s.rumors.some((r) => r.eventId === e.id) && !s.news.some((n) => n.title === e.title && s.day - n.day < 150),
  );
  const w = pool.map((e) => (typeof e.weight === 'function' ? e.weight(s) : e.weight));
  let roll = rand(s) * w.reduce((a, b) => a + b, 0);
  const e = pool[Math.max(0, w.findIndex((x) => (roll -= x) < 0))];
  if (e.rumor && chance(s, 0.65)) {
    s.rumors = [...s.rumors, { day: s.day + 5 + Math.floor(rand(s) * 9), eventId: e.id, real: chance(s, 0.66), priced: true }];
    addNews(s, { title: e.rumor, body: 'Doğrulanmamış bilgi; piyasa yarısını şimdiden fiyatladı. Yalan çıkarsa geri alır.', tone: 'notr', kind: 'soylenti', moves: jolt(s, e, 0.5).slice(0, 5) });
  } else applyWorldEvent(s, e);
}

/** Bakırın zirvesi: olağan fiyatın bu katına sıçrar, sonra iki ay boyunca iner */
export const PEAK = 1.9;
function copperPeak(s: GameState) {
  s.copperPeak = 'bitti';
  const { price } = s.assets.bakir;
  const to = Math.max(price * 1.4, trend(s, 'bakir') * PEAK);
  s.assets = { ...s.assets, bakir: { ...s.assets.bakir, price: to } };
  s.impacts = [...s.impacts, { days: 60, assets: { bakir: -0.006 } }];
  addNews(s, { title: 'Bakır rekor kırdı', body: 'Depolar boşaldı, fabrikalar bir gecede bakır kuyruğuna girdi. Uzmanlar bu fiyatın uzun sürmeyeceğini söylüyor.', tone: 'iyi', kind: 'piyasa', moves: [moveOf(s, 'bakir', to / price - 1)] });
}

/** Makro göstergeleri ve tüm piyasa fiyatlarını bir gün ilerletir (s üzerinde değişiklik yapar). */
export function stepEconomy(s: GameState) {
  s.macro = { ...s.macro };
  const m = s.macro;
  if (s.day % 30 === 0) stepRegime(s);
  if (s.day % 45 === 20) centralBank(s);

  const oilGap = Math.log(s.assets.petrol.price / (ASSETS.petrol.base * m.usCpi));
  // Kur bantta tutulduğu için içeride fiyatlar dünyadan kopamaz: pahalılaşan ülkede enflasyon yavaşlar
  const infTarget = 0.025 + 0.3 * Math.log(50 / fairFx(s)) + oilGap * 0.03 + (m.regime === 'kriz' ? 0.05 : m.regime === 'genisleme' ? 0.01 : 0);
  m.inflation = clamp(m.inflation + (infTarget - m.inflation) * 0.0045 + normal(s) * 0.0004, 0.005, 0.9);
  m.cpi *= Math.exp(m.inflation / DAYS_PER_YEAR);
  m.usCpi *= Math.exp(0.025 / DAYS_PER_YEAR);
  m.mood += (REGIMES[m.regime].mood - m.mood) * 0.02 + normal(s) * 0.002;
  m.shipping = clamp(m.shipping + (1 - m.shipping) * 0.02 + normal(s) * 0.012, 0.6, 1.8);

  const goal = clamp(49.6 + (fairFx(s) - 50) * 0.5 + { genisleme: -2, normal: 0, durgunluk: 1, kriz: 3 }[m.regime], 46.5, 53.5);
  const y = (fx: number) => Math.log((fx - FX_LOW) / (FX_HIGH - fx));
  m.fx = nudgeFx(m.fx, (y(goal) - y(clamp(m.fx, FX_LOW + 0.2, FX_HIGH - 0.2))) * 0.012 + normal(s) * (m.regime === 'kriz' ? 0.13 : 0.06));

  stepWorldNews(s);
  if (s.assets.bakir.price < trend(s, 'bakir') * MINE_CUT_AT && !s.news.some((n) => n.title === MINE_CUT.title && s.day - n.day < 120) && chance(s, 0.1)) applyWorldEvent(s, MINE_CUT);
  stepScenario(s);
  // Ekim ayının beşinden sonra
  if (s.copperPeak === 'bekliyor' && monthOf(s.day) === 9 && s.day % 30 >= 4) copperPeak(s);

  const riskShock = normal(s) * (chance(s, 0.02) ? 2.5 : 1);
  const oilShock = normal(s) * (chance(s, 0.02) ? 2.2 : 1);
  const assets = { ...s.assets };
  for (const id of ASSET_IDS) {
    const a = ASSETS[id];
    const cur = assets[id];
    if (id === 'usd') continue;
    const fade = fadePush(s, id);
    if (a.meme) {
      assets[id] = stepMeme(s, id, fade ? { ...cur, price: cur.price * Math.exp(fade) } : cur);
      continue;
    }
    const own = Math.sqrt(Math.max(0, 1 - a.risk ** 2 - a.oil ** 2));
    const gap = Math.log(trend(s, id) / cur.price);
    let r =
      (a.vol * (m.regime === 'kriz' ? 1.5 : 1) / Math.sqrt(DAYS_PER_YEAR)) * (a.risk * riskShock + a.oil * oilShock + own * normal(s)) +
      (a.drift + a.regime[m.regime] + (id === 'tahvil' ? m.rate * 0.9 : a.currency === 'TRY' ? m.inflation : 0.025)) / DAYS_PER_YEAR +
      (gap * a.revert * (gap > 0 ? a.lift ?? 1 : 1)) / DAYS_PER_YEAR;
    for (const e of s.impacts) r += e.assets?.[id] ?? 0;
    // Hiçbir şirket batmaz: değeri çok düşen hisseyi fonlar ve şirketin kendisi toplar
    const cheap = Math.log((trend(s, id) * 0.25) / cur.price);
    if (cheap > 0) r += cheap * 0.03;
    const price = cur.price * Math.exp(clamp(r + fade, -0.35, 0.35));
    assets[id] = { ...cur, price, hist: push(cur.hist, price) };
  }
  s.assets = assets;
  m.fxHist = push(m.fxHist, m.fx);

  s.sectorIdx = { ...s.sectorIdx };
  for (const id of SECTOR_IDS) {
    s.sectorIdx[id] = clamp(s.sectorIdx[id] * Math.exp(normal(s) * 0.006 - Math.log(s.sectorIdx[id]) * 0.008), 0.7, 1.35);
  }
  s.impacts = s.impacts.map((e) => ({ ...e, days: e.days - 1 })).filter((e) => e.days > 0);
}
