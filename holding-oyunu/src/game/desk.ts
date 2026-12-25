import { ASSETS, ASSET_IDS, DAYS_PER_YEAR } from './data';
import { addNews, trend } from './economy';
import { pct, tl } from './format';
import { positionValue, quoteBuy, quoteSell } from './market';
import { RIPPLES, WORLD_EVENTS } from './newsEvents';
import { clamp, normal, rand } from './rng';
import { isStock, STOCKS } from './stocks';
import { logFill } from './orders';
import type { AssetId, Desk, GameState, Tip } from './types';

/* Yatırım masası: şirketleri, haberleri ve ekonomiyi okuyup karşı görüşüyle rapor yazar, portföydeki yığılmayı uyarır.
   Tavsiye gerçek işaretlere dayanır ama her analistin yanılma payı vardır; seviye arttıkça gürültü azalır, sıfırlanmaz. */

export interface DeskLevel { name: string; note: string; hire: number; wage: number; noise: number; every: number; open: number; max: number }
export const DESK: DeskLevel[] = [
  { name: 'Kurulmadı', note: '', hire: 0, wage: 0, noise: 0, every: 0, open: 0, max: 0 },
  { name: 'Genç analist', note: 'Tek kişi, hevesli. Yazı tura atmaktan biraz iyidir.', hire: 120_000, wage: 32_000, noise: 0.16, every: 12, open: 3, max: 30_000 },
  { name: 'Analist ekibi', note: 'Üç kişi: şirket bilançolarını ve haberleri birlikte okur.', hire: 900_000, wage: 150_000, noise: 0.1, every: 9, open: 5, max: 250_000 },
  { name: 'Araştırma birimi', note: 'Sahada çalışan uzmanlar; söylentinin aslını araştırır.', hire: 7_000_000, wage: 750_000, noise: 0.07, every: 6, open: 7, max: 2_000_000 },
  { name: 'Fon yönetim merkezi', note: 'Matematikçiler, eski bankacılar, dev ekranlar. Yine de kâhin değiller.', hire: 45_000_000, wage: 3_500_000, noise: 0.05, every: 5, open: 9, max: 12_000_000 },
];
export const newDesk = (): Desk => ({ level: 0, since: 0, tips: [], nextTip: 0, hit: 0, miss: 0, auto: false, budget: 0, book: {}, profit: 0 });
export const deskWage = (s: GameState) => DESK[s.desk.level].wage * s.macro.cpi;
export const deskHire = (s: GameState, level: number) => DESK[level].hire * s.macro.cpi;
export const TIP_DAYS = 45;

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

const quote = (s: GameState, id: AssetId) => s.assets[id].price;
export const bookValue = (s: GameState, id: AssetId) => {
  const b = s.desk.book[id];
  return b ? quoteSell(s, id, b.qty).money : 0;
};
export const deskValue = (s: GameState) => s.desk.budget + (Object.keys(s.desk.book) as AssetId[]).reduce((n, id) => n + bookValue(s, id), 0);
/** Tavsiyenin bugünkü sonucu: tavsiye yönünde getiri */
export const tipGain = (s: GameState, t: Tip) => t.result ?? (quote(s, t.asset) / t.price - 1) * (t.side === 'al' ? 1 : -1);

/** Tek işlemde kullanabileceği en çok para (₺) */
export const deskMax = (s: GameState) => DESK[s.desk.level].max * s.macro.usCpi * s.macro.fx;

/** Bir varlığın önündeki haftalar için okunabilen işaretler (log getiri) ve gerekçeleri */
function signals(s: GameState, id: AssetId): [number, string, string][] {
  const a = ASSETS[id];
  const span = TIP_DAYS / DAYS_PER_YEAR;
  const out: [number, string, string][] = [];
  const add = (x: number, up: string, down: string) => { if (Math.abs(x) > 0.002) out.push([x, up, down]); };
  if (a.meme) {
    add((s.assets[id].heat ?? 0) > 0 ? -0.16 : 0, '', 'Coşku gerçek ilginin çok üstünde, bu hızda alıcı kalmaz');
    return out;
  }
  const cheap = Math.log(trend(s, id) / quote(s, id));
  add(clamp(cheap * a.revert * span * 1.6, -0.12, 0.12), isStock(id) ? 'Kârına göre ucuz: fiyat değerinin altında' : 'Uzun yıllar ortalamasının altında', isStock(id) ? 'Kârına göre pahalı: fiyat değerini aşmış' : 'Uzun yıllar ortalamasının üstünde');
  add(a.regime[s.macro.regime] * span, 'Ekonominin gidişi bu alana yarıyor', 'Ekonominin gidişi bu alanı zorluyor');
  let news = 0;
  for (const e of s.impacts) news += (e.assets?.[id] ?? 0) * Math.min(TIP_DAYS, e.days);
  add(news, 'Son haberlerin etkisi sürüyor, talep güçlü', 'Son haberlerin etkisi sürüyor, satış baskısı var');
  for (const r of s.rumors) {
    const e = WORLD_EVENTS.find((x) => x.id === r.eventId);
    const jump = (e?.jump?.[id] ?? 0) + (RIPPLES[r.eventId]?.[id] ?? 0);
    // Deneyimli ekip söylentinin aslını araştırır; genç analist çoğunluğa uyar
    const sure = s.desk.level >= 3 ? (r.real ? 0.2 : -0.2) : 0.1;
    add(jump * sure, 'Piyasadaki söylenti bu yöne işaret ediyor', 'Piyasadaki söylenti aşağıyı gösteriyor');
  }
  const pushed = s.push[id] ?? 0;
  add(-pushed, 'Yapay satış baskısı geçince toparlanır', 'Fiyat büyük bir alıcı yüzünden şişik');
  if (isStock(id)) {
    const c = s.companies[id];
    const last = c?.q.at(-1);
    if (last && s.day - last.day < 40) add(clamp((last.profit / Math.max(1e-9, Math.abs(last.expected)) - 1) * 0.12, -0.04, 0.04), 'Son bilançosu beklentiyi aştı', 'Son bilançosu beklentinin altında kaldı');
    const story = s.stories.find((x) => x.asset === id || x.other === id);
    if (story) add({ yatirim: 0.03, ihale: 0.02, urun: 0.015, inceleme: 0.005, birlesme: 0.01, grev: 0.01 }[story.kind], `Süren gelişme fırsat olabilir: ${STOCKS[id].field.toLocaleLowerCase('tr-TR')} alanında gözler bu şirkette`, 'Süren gelişme risk taşıyor');
  }
  if (a.rate) add(clamp((s.macro.inflation + 0.025 - s.macro.rate) * -a.rate * 0.25, -0.05, 0.05), 'Merkez Bankası faizi indirebilir, bu varlık bundan kazanır', 'Faizin yönü bu varlığın aleyhine');
  return out;
}

const CHART: [string[], string[]] = [
  ['Grafikte destekten döndü, alıcılar güçleniyor', 'İşlem hacmi yükselişi destekliyor'],
  ['Grafikte direnci aşamadı, satıcılar güçleniyor', 'Yükselirken işlem hacmi azalıyor'],
];

const DOUBT = ['Tek bir kötü haber bu görüşü bozabilir', 'Piyasa bunu zaten fiyatlamış olabilir', 'Geçmişte benzer işaretler boşa çıktı', 'Büyük oyuncular ters yönde olabilir'];

/** Yatırımın oynaklığına göre risk: 1 düşük, 2 orta, 3 yüksek, 4 çok yüksek */
export const riskOf = (id: AssetId): 1 | 2 | 3 | 4 => (ASSETS[id].meme ? 4 : ASSETS[id].vol >= 0.45 ? 3 : ASSETS[id].vol >= 0.22 ? 2 : 1);
export const RISK_LABEL = { 1: 'Düşük', 2: 'Orta', 3: 'Yüksek', 4: 'Çok yüksek' } as const;
/** Tek bir yatırıma servetin en çok ne kadarı konmalı; fonlar ve dolar zaten dağılmış ya da sakindir */
export const safeShare = (id: AssetId) => (['endeks', 'dunya', 'tahvil', 'usd'].includes(id) ? 0.3 : { 1: 0.15, 2: 0.08, 3: 0.04, 4: 0.01 }[riskOf(id)]);

/** Bu yatırıma ölçülü girilecek tutar: servet payını, kasayı ve fiyatı en çok %2 oynatma sınırını aşmaz */
export function modestBuy(s: GameState, id: AssetId, worth: number): number {
  let x = Math.min(s.cash, Math.max(0, worth) * safeShare(id));
  for (let i = 0; i < 60 && x >= 1000 && quoteBuy(s, id, x).move > 0.02; i++) x *= 0.75;
  return Math.max(0, Math.floor(x));
}

export interface Check { tone: 'iyi' | 'uyari'; title: string; body: string; asset?: AssetId }
/** Portföyün sağlığı: nereye fazla yüklenildiğini söyler. `worth` net servettir */
export function checkup(s: GameState, worth: number): Check[] {
  const held = (Object.keys(s.positions) as AssetId[]).map((id) => ({ id, v: positionValue(s, id) })).sort((a, b) => b.v - a.v);
  const total = held.reduce((n, x) => n + x.v, 0);
  const out: Check[] = [];
  if (!(worth > 0) || !(total > 0)) return out;
  for (const { id, v } of held) {
    const cap = safeShare(id);
    const p = s.positions[id];
    if (v <= worth * cap * 1.5) continue;
    out.push({ tone: 'uyari', asset: id, title: `${ASSETS[id].name} payı büyük`, body: `Servetinin ${pct(v / worth, 0)} kadarı burada; riski ${RISK_LABEL[riskOf(id)].toLocaleLowerCase('tr-TR')} bir yatırım için ${pct(cap, 0)} yeter.${p?.stop || p?.trail ? '' : ' Zarar kes emri de yok.'}` });
  }
  const crypto = held.filter((x) => ASSETS[x.id].group === 'Kripto').reduce((n, x) => n + x.v, 0);
  if (crypto > worth * 0.1) out.push({ tone: 'uyari', title: 'Kripto ağırlığı yüksek', body: `Servetinin ${pct(crypto / worth, 0)} kadarı kriptoda. Bir gecede yarıya inebilir.` });
  if (s.loan > 0 && total > worth * 0.2) out.push({ tone: 'uyari', title: 'Borçla yatırım yapıyorsun', body: 'Kredi faizi her ay işler; yatırım beklerken borç büyür. Önce krediyi azalt.' });
  if (!out.length) out.push({ tone: 'iyi', title: 'Dağılım dengeli', body: 'Tek bir yatırım çakılsa bile servetin sarsılmaz.' });
  return out.slice(0, 4);
}

/** Ekibin bir yatırıma bakışı: gerçek işaretler ile seviyeye göre azalan yanılma payı */
export function deskScore(s: GameState, id: AssetId, blur = 1): number {
  const vol = ASSETS[id].meme ? 1.3 : Math.max(0.06, ASSETS[id].vol);
  return (signals(s, id).reduce((n, x) => n + x[0], 0) + normal(s) * DESK[s.desk.level].noise * blur * Math.min(1, vol * 1.6)) / Math.sqrt(vol);
}

function newTip(s: GameState): Tip | null {
  const L = DESK[s.desk.level];
  const busy = new Set(s.desk.tips.filter((t) => t.result === undefined).map((t) => t.asset));
  let best: { id: AssetId; score: number; list: [number, string, string][] } | null = null;
  for (const id of ASSET_IDS) {
    if (id === 'usd' || id === 'tahvil' || busy.has(id)) continue;
    if (s.desk.tips.some((t) => t.asset === id && s.day - t.day < 60)) continue;
    const list = signals(s, id);
    const vol = ASSETS[id].meme ? 1.3 : ASSETS[id].vol;
    const score = (list.reduce((n, x) => n + x[0], 0) + normal(s) * L.noise * Math.min(1, vol * 1.6)) / Math.sqrt(vol);
    if (ASSETS[id].meme && score > 0) continue;
    if (!best || Math.abs(score) > Math.abs(best.score)) best = { id, score, list };
  }
  if (!best || Math.abs(best.score) < 0.04) return null;
  const { id, score, list } = best;
  const up = score > 0;
  const why = list.filter((x) => x[0] > 0 === up).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).slice(0, 2).map((x) => x[up ? 1 : 2]);
  if (why.length < 2) why.push(CHART[up ? 0 : 1][Math.floor(rand(s) * 2)]);
  const against = list.filter((x) => x[0] > 0 !== up).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0];
  const con = against ? against[up ? 2 : 1] : DOUBT[Math.floor(rand(s) * DOUBT.length)];
  const price = quote(s, id);
  const reach = clamp((ASSETS[id].meme ? 1 : ASSETS[id].vol) * Math.sqrt(TIP_DAYS / DAYS_PER_YEAR) * 0.8, 0.03, 0.35);
  return {
    id: s.day * 10, day: s.day, asset: id, side: up ? 'al' : 'sat', price,
    target: price * (up ? 1 + reach : 1 - reach), stop: price * (up ? 1 - reach : 1 + reach),
    conf: clamp(Math.round(Math.abs(score) / 0.05), 1, 5), why, con, due: s.day + TIP_DAYS,
  };
}

/** Masanın kendi bütçesiyle yaptığı alım satım; küçük parçalarla çalıştığı için fiyatı oynatmaz */
function deskBuy(s: GameState, t: Tip) {
  const d = s.desk;
  let money = Math.min(d.budget, deskValue(s) * 0.25, deskMax(s));
  if (money < 1000 || d.book[t.asset] || (isStock(t.asset) && s.probe.banUntil > s.day)) return;
  const { move } = quoteBuy(s, t.asset, money);
  if (move > 0.02) money *= 0.02 / move;
  const { qty } = quoteBuy(s, t.asset, money);
  s.desk = { ...d, budget: d.budget - money, book: { ...d.book, [t.asset]: { qty, cost: money, tip: t.id } } };
  logFill(s, { asset: t.asset, kind: 'masa alış', amount: money });
}
function deskSell(s: GameState, id: AssetId) {
  const b = s.desk.book[id];
  if (!b) return;
  const got = bookValue(s, id);
  const book = { ...s.desk.book };
  delete book[id];
  s.desk = { ...s.desk, budget: s.desk.budget + got, book, profit: s.desk.profit + got - b.cost };
  logFill(s, { asset: id, kind: 'masa satış', amount: got, pl: got - b.cost });
}

/** Masanın bütün parasını nakde çevirip dışarı verir */
export function cashOutDesk(s: GameState): number {
  for (const id of Object.keys(s.desk.book) as AssetId[]) deskSell(s, id);
  const x = s.desk.budget;
  s.desk = { ...s.desk, budget: 0, auto: false };
  return x;
}

export function stepDesk(s: GameState) {
  if (s.desk.level === 0) return;
  for (const t of s.desk.tips) {
    if (t.result !== undefined) continue;
    const p = quote(s, t.asset);
    const up = t.side === 'al';
    const won = up ? p >= t.target : p <= t.target;
    const lost = up ? p <= t.stop : p >= t.stop;
    if (!won && !lost && s.day < t.due) continue;
    const result = tipGain(s, t);
    s.desk = { ...s.desk, hit: s.desk.hit + (result > 0 ? 1 : 0), miss: s.desk.miss + (result > 0 ? 0 : 1), tips: s.desk.tips.map((x) => (x === t ? { ...x, result, closed: s.day } : x)) };
    if (s.desk.book[t.asset]?.tip === t.id) deskSell(s, t.asset);
  }
  if (s.day < s.desk.nextTip) return;
  const L = DESK[s.desk.level];
  s.desk = { ...s.desk, nextTip: s.day + L.every };
  if (s.desk.tips.filter((t) => t.result === undefined).length >= L.open) return;
  const t = newTip(s);
  if (!t) return;
  s.desk = { ...s.desk, tips: [t, ...s.desk.tips].slice(0, 40) };
  const { name } = ASSETS[t.asset];
  if (t.conf >= 4 || s.positions[t.asset]) addNews(s, { title: `Yatırım masası: ${name} görünümü ${t.side === 'al' ? 'olumlu' : 'olumsuz'}`, body: `${t.why[0]}. Karşı görüş: ${(t.con ?? DOUBT[0]).toLocaleLowerCase('tr-TR')}.`, tone: t.side === 'al' ? 'iyi' : 'kotu', kind: 'sirket' });
  if (!s.desk.auto) return;
  if (t.side === 'al' && t.conf >= 2) deskBuy(s, t);
  else if (t.side === 'sat') deskSell(s, t.asset);
}
/** Aylık maaş; oyuncu ödeyemiyorsa ekip dağılmaz, kasa eksiye düşer */
export function closeDesk(s: GameState): number {
  const wage = deskWage(s);
  s.cash -= wage;
  return -wage;
}

export function hireDesk(prev: GameState, level: number): Result {
  if (level !== prev.desk.level + 1 || !DESK[level]) return fail('Önce bir önceki ekibi kur.');
  const price = deskHire(prev, level);
  if (prev.cash < price) return fail('Kasada yeterli nakit yok.');
  const s = { ...prev, cash: prev.cash - price, desk: { ...prev.desk, level, since: prev.day, nextTip: prev.day + 2 } };
  addNews(s, { title: level === 1 ? 'Yatırım masası kuruldu' : `Yatırım masası büyüdü: ${DESK[level].name}`, body: DESK[level].note, tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${DESK[level].name} işe başladı. İlk rapor iki gün içinde.` };
}
/** Masayı bir kademe küçültür; en alttaysa kapatır ve bütçeyi kasaya döndürür */
export function shrinkDesk(prev: GameState): Result {
  if (prev.desk.level === 0) return fail('Yatırım masası yok.');
  if (prev.fund && prev.desk.level === 1) return fail('Önce fon grubunu kapat; parayı bu ekip yönetiyor.');
  const pay = deskWage(prev) * 2;
  const s = { ...prev, cash: prev.cash - pay };
  if (prev.desk.level > 1) {
    s.desk = { ...prev.desk, level: prev.desk.level - 1 };
    return { ok: true, state: s, message: `Masa küçüldü: ${DESK[s.desk.level].name}. Tazminat ${tl(pay)}.` };
  }
  for (const id of Object.keys(s.desk.book) as AssetId[]) deskSell(s, id);
  s.cash += s.desk.budget;
  s.desk = { ...newDesk(), hit: s.desk.hit, miss: s.desk.miss, profit: s.desk.profit };
  return { ok: true, state: s, message: `Yatırım masası kapandı. Tazminat ${tl(pay)}.` };
}
export function fundDesk(prev: GameState, amount: number): Result {
  if (prev.desk.level === 0) return fail('Önce yatırım masasını kur.');
  const x = amount > 0 ? Math.min(amount, prev.cash) : -Math.min(-amount, prev.desk.budget);
  if (Math.abs(x) < 1) return fail(amount > 0 ? 'Kasada yeterli nakit yok.' : 'Masanın boşta parası yok; açık işlemler kapanınca döner.');
  return { ok: true, state: { ...prev, cash: prev.cash - x, desk: { ...prev.desk, budget: prev.desk.budget + x, auto: x > 0 ? true : prev.desk.auto } }, message: x > 0 ? `${tl(x)} masanın bütçesine eklendi.` : `${tl(-x)} kasaya döndü.` };
}
export function setDeskAuto(prev: GameState, auto: boolean): Result {
  return { ok: true, state: { ...prev, desk: { ...prev.desk, auto } }, message: auto ? 'Masa raporlarını kendi bütçesiyle uygular.' : 'Masa yalnız rapor yazar.' };
}
