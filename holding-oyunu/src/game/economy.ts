import { ASSETS, ASSET_IDS, DAYS_PER_YEAR, REGIMES, SECTOR_IDS, START_FX } from './data';
import { pct } from './format';
import { chance, clamp, normal, rand } from './rng';
import { RIPPLES, WORLD_EVENTS, type WorldEvent } from './newsEvents';
import { stepScenario } from './scenarios';
import { stepMeme } from './memes';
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
  const target = m.inflation + (m.regime === 'kriz' ? 0.07 : m.regime === 'durgunluk' ? 0.02 : 0.045);
  const step = clamp(Math.round((target - m.rate) * 0.5 * 200) / 200, -0.03, 0.05);
  if (step === 0) return;
  m.rate = clamp(m.rate + step, 0.04, 0.7);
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
function jolt(s: GameState, e: WorldEvent, k: number): NonNullable<NewsItem['moves']> {
  s.assets = { ...s.assets };
  const jumps = { ...e.jump, ...RIPPLES[e.id] };
  const moves: NonNullable<NewsItem['moves']> = [];
  for (const id of Object.keys(jumps) as AssetId[]) {
    if (s.assets[id].delistedUntil !== null) continue;
    const r = k * (jumps[id] ?? 0) * (0.7 + rand(s) * 0.6);
    s.assets[id] = { ...s.assets[id], price: s.assets[id].price * Math.exp(r) };
    moves.push(moveOf(s, id, Math.exp(r) - 1));
  }
  return moves.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
}

export function applyWorldEvent(s: GameState, e: WorldEvent, k = 1) {
  const moves = jolt(s, e, k);
  if (e.fx) s.macro.fx *= 1 + e.fx * (0.7 + rand(s) * 0.6);
  if (e.inflation) s.macro.inflation += e.inflation;
  if (e.impact) s.impacts = [...s.impacts, { ...e.impact }];
  addNews(s, { title: e.title, body: e.body, tone: e.tone, kind: 'piyasa', ...(moves.length ? { moves: moves.slice(0, 5) } : {}) });
}

function stepWorldNews(s: GameState) {
  for (const r of s.rumors.filter((x) => x.day <= s.day)) {
    const e = WORLD_EVENTS.find((x) => x.id === r.eventId);
    if (!e) continue;
    // Söylenti etkinin yarısını önceden fiyata yazmıştı: doğruysa kalanı gelir, yanlışsa geri alınır
    if (r.real) applyWorldEvent(s, e, r.priced ? 0.5 : 1);
    else addNews(s, { title: 'Söylenti boş çıktı', body: `“${e.rumor}” iddiası yalanlandı.`, tone: 'notr', kind: 'soylenti', moves: r.priced ? jolt(s, e, -0.5).slice(0, 5) : [] });
  }
  s.rumors = s.rumors.filter((x) => x.day > s.day);

  if (!chance(s, 1 / 14)) return;
  const pool = WORLD_EVENTS.filter(
    (e) => !s.rumors.some((r) => r.eventId === e.id) && !s.news.some((n) => n.title === e.title && s.day - n.day < 150),
  );
  const w = pool.map((e) => (typeof e.weight === 'function' ? e.weight(s) : e.weight));
  let roll = rand(s) * w.reduce((a, b) => a + b, 0);
  const e = pool[Math.max(0, w.findIndex((x) => (roll -= x) < 0))];
  if (e.rumor && chance(s, 0.65)) {
    s.rumors = [...s.rumors, { day: s.day + 5 + Math.floor(rand(s) * 9), eventId: e.id, real: chance(s, 0.66), priced: true }];
    addNews(s, { title: e.rumor, body: 'Doğrulanmamış bilgi; piyasa yarısını şimdiden fiyatladı. Yalan çıkarsa geri alır.', tone: 'notr', kind: 'soylenti', moves: jolt(s, e, 0.5).slice(0, 5) });
  } else applyWorldEvent(s, e);
}

/** Makro göstergeleri ve tüm piyasa fiyatlarını bir gün ilerletir (s üzerinde değişiklik yapar). */
export function stepEconomy(s: GameState) {
  s.macro = { ...s.macro };
  const m = s.macro;
  if (s.day % 30 === 0) stepRegime(s);
  if (s.day % 45 === 20) centralBank(s);

  const oilGap = Math.log(s.assets.petrol.price / (ASSETS.petrol.base * m.usCpi));
  const infTarget = 0.12 + oilGap * 0.03 + (m.regime === 'kriz' ? 0.08 : m.regime === 'genisleme' ? 0.02 : 0);
  m.inflation = clamp(m.inflation + (infTarget - m.inflation) * 0.0045 + normal(s) * 0.0006, 0.02, 0.9);
  m.cpi *= Math.exp(m.inflation / DAYS_PER_YEAR);
  m.usCpi *= Math.exp(0.025 / DAYS_PER_YEAR);
  m.mood += (REGIMES[m.regime].mood - m.mood) * 0.02 + normal(s) * 0.002;
  m.shipping = clamp(m.shipping + (1 - m.shipping) * 0.02 + normal(s) * 0.012, 0.6, 1.8);

  const ppp = (START_FX * m.cpi) / m.usCpi;
  const fxVol = m.regime === 'kriz' ? 0.011 : 0.0035;
  m.fx *= Math.exp((m.inflation - 0.025) / DAYS_PER_YEAR + Math.log(ppp / m.fx) * 0.0016 + normal(s) * fxVol);

  stepWorldNews(s);
  stepScenario(s);

  const riskShock = normal(s) * (chance(s, 0.02) ? 2.5 : 1);
  const oilShock = normal(s) * (chance(s, 0.02) ? 2.2 : 1);
  const assets = { ...s.assets };
  for (const id of ASSET_IDS) {
    const a = ASSETS[id];
    const cur = assets[id];
    if (cur.delistedUntil !== null) {
      if (s.day >= cur.delistedUntil) {
        const p = a.meme ? a.base * s.macro.usCpi : trend(s, id) * 0.5;
        assets[id] = { price: p, hist: [p], delistedUntil: null };
        if (a.meme) addNews(s, { title: `${a.name} yeniden çıkarıldı`, body: 'Aynı ad, yeni kurucular, aynı vaatler. Eskisiyle ilgisi yok.', tone: 'notr', kind: 'borsa', moves: [{ id, r: 0, p }] });
        else addNews(s, { title: `${a.name} yeniden borsada`, body: 'Şirket yeni ortaklarla yapılandırıldı. Eski paylar değersizdi.', tone: 'notr', kind: 'piyasa' });
      }
      continue;
    }
    if (id === 'usd') continue;
    if (a.meme) {
      assets[id] = stepMeme(s, id, cur);
      continue;
    }
    const own = Math.sqrt(Math.max(0, 1 - a.risk ** 2 - a.oil ** 2));
    let r =
      (a.vol * (m.regime === 'kriz' ? 1.5 : 1) / Math.sqrt(DAYS_PER_YEAR)) * (a.risk * riskShock + a.oil * oilShock + own * normal(s)) +
      (a.drift + a.regime[m.regime] + (id === 'tahvil' ? m.rate * 0.9 : a.currency === 'TRY' ? m.inflation : 0.025)) / DAYS_PER_YEAR +
      (Math.log(trend(s, id) / cur.price) * a.revert) / DAYS_PER_YEAR;
    for (const e of s.impacts) r += e.assets?.[id] ?? 0;
    const price = cur.price * Math.exp(clamp(r, -0.35, 0.35));
    assets[id] = { ...cur, price, hist: push(cur.hist, price) };

    // Kendi hatalarıyla değer kaybeden şirket de zayıf sayılır; bu yüzden gelişim payı hariç tutulur
    const weak = price < trend(s, id) * Math.exp(-(s.companies[id]?.f ?? 0)) * 0.35;
    const failP = m.regime === 'kriz' ? (weak ? 0.004 : 0.0003) : weak ? 0.0006 : 0.00002;
    if (a.canFail && chance(s, failP)) {
      assets[id] = { price: 0, hist: [...cur.hist, 0], delistedUntil: s.day + 360 };
      const held = s.positions[id];
      if (held) {
        s.positions = { ...s.positions };
        delete s.positions[id];
        s.stats = { ...s.stats, tradeProfit: s.stats.tradeProfit - held.cost };
      }
      addNews(s, { title: `${a.name} iflas etti`, body: held ? 'Elinizdeki paylar değersiz kaldı.' : 'Hisse borsadan çıkarıldı; yatırımcılar her şeyini kaybetti.', tone: 'kotu', kind: 'piyasa' });
    }
  }
  s.assets = assets;
  m.fxHist = push(m.fxHist, m.fx);

  s.sectorIdx = { ...s.sectorIdx };
  for (const id of SECTOR_IDS) {
    s.sectorIdx[id] = clamp(s.sectorIdx[id] * Math.exp(normal(s) * 0.006 - Math.log(s.sectorIdx[id]) * 0.008), 0.7, 1.35);
  }
  s.impacts = s.impacts.map((e) => ({ ...e, days: e.days - 1 })).filter((e) => e.days > 0);
}
