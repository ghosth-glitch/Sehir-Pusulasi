import { DAYS_PER_MONTH, DAYS_PER_YEAR } from './data';
import { addNews, jolt } from './economy';
import { pct, usd } from './format';
import { chance, clamp, normal, pick, rand } from './rng';
import { endSaga, SCENARIOS, scenarioOf } from './scenarios';
import type { AssetId, GameState, Nation, NationId, NationLoan, NationOp, Nations, War } from './types';
import { netWorthUsd } from './wealth';

/* Devletlere kredi, savaşın seyri ve yönetim değişikliği. Tutarlar $; ülkelerin tamamı hayalîdir. */

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

export const NATIONS_UNLOCK_USD = 2e9;
export const LOAN_MIN = 1e7;
/** Bir devlete verilebilecek toplam borç, ekonomisinin oranı */
const ROOM = 0.1;

export interface NationInfo { name: string; of: string; dat: string; colors: [string, string]; gdp: number; stress: number; rival: NationId; note: string }
/** `of` tamlayan, `dat` yönelme hâli */
export const NATION: Record<NationId, NationInfo> = {
  tunar: { name: 'Tunar', of: 'Tunar’ın', dat: 'Tunar’a', colors: ['#D0402F', '#FFC42E'], gdp: 18e9, stress: 58, rival: 'karsova', note: 'Dağlık, yoksul, bakır zengini.' },
  karsova: { name: 'Karsova', of: 'Karsova’nın', dat: 'Karsova’ya', colors: ['#3568DC', '#FFFFFF'], gdp: 30e9, stress: 48, rival: 'tunar', note: 'Tahıl ambarı; hazinesi hep ekside.' },
  lirya: { name: 'Lirya', of: 'Lirya’nın', dat: 'Lirya’ya', colors: ['#2A9D8F', '#FFFFFF'], gdp: 45e9, stress: 40, rival: 'selvanya', note: 'Turizmle yaşayan ada ülkesi.' },
  selvanya: { name: 'Selvanya', of: 'Selvanya’nın', dat: 'Selvanya’ya', colors: ['#5B9C33', '#1D1D1D'], gdp: 60e9, stress: 52, rival: 'lirya', note: 'Boğazı elinde tutuyor, seçimleri hep gergin.' },
  meriden: { name: 'Meriden', of: 'Meriden’in', dat: 'Meriden’e', colors: ['#7A4FC0', '#FFFFFF'], gdp: 120e9, stress: 34, rival: 'aldora', note: 'Fabrikaları dünyaya parça satıyor.' },
  aldora: { name: 'Aldora', of: 'Aldora’nın', dat: 'Aldora’ya', colors: ['#D98E5F', '#22405C'], gdp: 240e9, stress: 30, rival: 'meriden', note: 'Petrolü bol, sarayı kalabalık.' },
  vestin: { name: 'Vestin', of: 'Vestin’in', dat: 'Vestin’e', colors: ['#22405C', '#D0402F'], gdp: 400e9, stress: 22, rival: 'doruk', note: 'Bankaları ve donanmasıyla ünlü.' },
  doruk: { name: 'Doruk Birliği', of: 'Doruk Birliği’nin', dat: 'Doruk Birliği’ne', colors: ['#0F5A55', '#FFC42E'], gdp: 700e9, stress: 26, rival: 'vestin', note: 'Süper güç. Kolay kolay kimseye borçlanmaz.' },
};
export const NATION_IDS = Object.keys(NATION) as NationId[];

export type Purpose = NationLoan['why'];
export const PURPOSES: Record<Purpose, { name: string; add: number; note: string }> = {
  butce: { name: 'Bütçe açığı', add: 0, note: 'Maaşlar ve faturalar ödenir, ülke biraz rahatlar.' },
  altyapi: { name: 'Altyapı', add: -0.01, note: 'Yol, liman, baraj. Ülkeyi yavaş ama kalıcı rahatlatır.' },
  imar: { name: 'Yeniden imar', add: -0.005, note: 'Savaşın yıktığını onarır, güveni en çok bu artırır.' },
  savunma: { name: 'Savunma', add: 0.05, note: 'Cepheyi bu ülkeden yana iter, barışı geciktirir. Taraf yenilirse para tamamen batar.' },
  baris: { name: 'Barış şartlı', add: -0.03, note: 'Masaya oturma şartıyla verilir, ateşkesi yaklaştırır. Ülke yenilirse yarısı yanar.' },
};
export const TERMS = [180, 360, 720] as const;

export const OPS = {
  yardim: { name: 'Sosyal yardım', cost: 0.004, days: 0, note: 'Halkın geçimini rahatlatır: gerginlik düşer, sana güven artar. Hibedir, geri gelmez.' },
  medya: { name: 'Medya grubu al', cost: 0.008, days: 0, note: 'Gazeteler ve kanallar seni iyi anlatır. Etkisi yavaş yavaş söner.' },
  secim: { name: 'Seçimde aday destekle', cost: 0.02, days: 120, note: 'Kazanırsa dost bir yönetim gelir. Kaybederse para gider, açığa çıkarsa ülke kapısını kapatır.' },
  hareket: { name: 'Halk hareketini fonla', cost: 0.03, days: 40, note: 'Gergin ülkede yönetimi hızla devirebilir. Tutmazsa kredilerin dondurulur.' },
} as const;
export type OpId = keyof typeof OPS;
/** Seçim ve halk hareketinin ön şartı */
export const GRIP_FOR_VOTE = 35;
export const STRESS_FOR_CROWD = 55;
/** Dost yönetimin ödediği yıllık imtiyaz geliri, ekonominin oranı */
export const TRIBUTE = 0.01;

export const RANKS = [
  { at: 0, name: 'Alacaklı' }, { at: 10, name: 'Sözü dinlenen' }, { at: 30, name: 'Kral yapıcı' }, { at: 55, name: 'Perde arkasındaki güç' }, { at: 80, name: 'Dünyanın patronu' }, { at: 99.5, name: 'Dünyanın hâkimi' },
];

/* ---------- Okuma ---------- */

export const gdpOf = (s: GameState, id: NationId) => (s.nations?.list[id].gdp ?? NATION[id].gdp) * s.macro.usCpi;
const loansOf = (n: Nations, id: NationId) => n.loans.filter((l) => l.to === id);
export const lentTo = (s: GameState, id: NationId) => (s.nations ? loansOf(s.nations, id).reduce((x, l) => x + l.usd, 0) : 0);
export const roomOf = (s: GameState, id: NationId) => Math.max(0, gdpOf(s, id) * ROOM - lentTo(s, id));
/** Oyuncunun ülkedeki etkisi, 0–100 */
export function gripOf(s: GameState, id: NationId): number {
  const x = s.nations?.list[id];
  if (!x) return 0;
  return clamp(50 * clamp(lentTo(s, id) / (gdpOf(s, id) * ROOM), 0, 1) + 0.3 * x.trust + x.sway + (x.mine ? 30 : 0), 0, 100);
}
/** Dünyadaki güç: dost yönetimler tam, ötekiler etki kadar ağırlıkla sayılır */
export function worldPower(s: GameState): number {
  if (!s.nations) return 0;
  const all = NATION_IDS.reduce((n, id) => n + NATION[id].gdp, 0);
  return NATION_IDS.reduce((n, id) => n + (NATION[id].gdp / all) * (s.nations?.list[id].mine ? 100 : gripOf(s, id) * 0.35), 0);
}
export const rankOf = (power: number) => [...RANKS].reverse().find((r) => power >= r.at) ?? RANKS[0];
export const mineCount = (s: GameState) => (s.nations ? NATION_IDS.filter((id) => s.nations?.list[id].mine).length : 0);

const inWar = (n: Nations, id: NationId) => !!n.war && (n.war.a === id || n.war.b === id);
/** Cephenin bu ülkeye göre durumu: +100 zafer, −100 yenilgi */
export const frontFor = (w: War, id: NationId) => (w.a === id ? w.front : -w.front);
/** Bir ay içinde ödemenin aksama olasılığı */
export function lateOdds(s: GameState, id: NationId): number {
  const n = s.nations;
  const x = n?.list[id];
  if (!n || !x) return 0;
  return (0.0004 + 0.04 * (x.stress / 100) ** 2.6) * (s.macro.regime === 'kriz' ? 1.5 : 1) * (inWar(n, id) ? 2 : 1) * (x.mine ? 0.35 : 1);
}
/** Yıllık dolar faizi: beklenen kaybı ve makul bir kazancı karşılar */
export const loanRateFor = (s: GameState, id: NationId, why: Purpose) => clamp(0.07 + lateOdds(s, id) * 12 * 0.5 + PURPOSES[why].add, 0.035, 0.32);
/** Alacağın bugünkü değeri; cephe kötüyse savaş kredisi eriyip gider */
export function loanWorth(s: GameState, l: NationLoan): number {
  const n = s.nations;
  if (!n) return 0;
  if (l.court) return l.usd * 0.42;
  let k = clamp(1 - lateOdds(s, l.to) * 6 * 0.5, 0.6, 0.99);
  if (l.late) k = 0.5;
  if (n.war && inWar(n, l.to)) {
    const lose = clamp((20 - frontFor(n.war, l.to)) / 120, 0, 1);
    k *= 1 - lose * (l.why === 'savunma' ? 0.95 : 0.5);
  }
  return l.usd * k;
}
export const nationsValue = (s: GameState) => (s.nations ? s.nations.loans.reduce((n, l) => n + loanWorth(s, l), 0) * s.macro.fx : 0);
export const SELL_CUT = 0.93;
export const tributeOf = (s: GameState, id: NationId) => (s.nations?.list[id].mine ? (gdpOf(s, id) * TRIBUTE * (inWar(s.nations, id) || s.nations.list[id].stress > 70 ? 0.4 : 1)) / 12 : 0);
export const monthlyInterest = (s: GameState) => (s.nations ? s.nations.loans.reduce((n, l) => n + (l.late || l.court ? 0 : (l.usd * l.rate) / 12), 0) : 0);

export function purposesFor(s: GameState, id: NationId): Purpose[] {
  if (!s.nations) return [];
  if (inWar(s.nations, id)) return ['baris', 'savunma', 'butce'];
  return s.nations.list[id].ruin > s.day ? ['imar', 'butce', 'altyapi'] : ['butce', 'altyapi'];
}
export const opCost = (s: GameState, id: NationId, op: OpId) => gdpOf(s, id) * OPS[op].cost;
export function opOdds(s: GameState, id: NationId, op: OpId): number {
  const st = (s.nations?.list[id].stress ?? 0) / 100;
  const g = gripOf(s, id) / 100;
  return op === 'secim' ? clamp(0.08 + 0.6 * g + 0.15 * st, 0.1, 0.8) : clamp(0.05 + 0.4 * g + 0.4 * st, 0.1, 0.75);
}
export function opBlock(s: GameState, id: NationId, op: OpId): string | null {
  const n = s.nations;
  if (!n) return 'Devlet masası henüz açılmadı.';
  const x = n.list[id];
  if (x.ban > s.day) return `Sınır dışı edildin: ${x.ban - s.day} gün.`;
  if (op === 'yardim') return x.aid > s.day ? `Yeni yardım için ${x.aid - s.day} gün var.` : null;
  if (op === 'medya') return x.sway >= 20 ? 'Medyada zaten güçlüsün.' : null;
  if (x.mine) return 'Yönetim zaten dostun.';
  if (n.ops.some((o) => o.to === id)) return 'Bu ülkede süren bir işin var.';
  if (inWar(n, id)) return 'Savaş bitmeden sandık kurulmaz.';
  if (op === 'secim') return gripOf(s, id) < GRIP_FOR_VOTE ? `Etkin en az ${GRIP_FOR_VOTE} olmalı.` : null;
  return x.stress < STRESS_FOR_CROWD ? `Halk sakin: gerginlik en az ${STRESS_FOR_CROWD} olmalı.` : null;
}

/** Savaşa ya da zirveye etki eden oyuncu, sonuçtan etkilenen araçlarda kaldıraç kullanamaz */
export function insiderAssets(s: GameState): AssetId[] {
  const n = s.nations;
  if (!n) return [];
  const stake = (n.war && (n.war.armed.length || n.loans.some((l) => l.why === 'baris' && inWar(n, l.to)))) || n.summit;
  return stake ? (Object.keys(scenarioOf(s)?.end.jump ?? {}) as AssetId[]) : [];
}
const openInsider = (s: GameState) => {
  const list = Object.keys(scenarioOf(s)?.end.jump ?? {});
  return s.futures.some((f) => list.includes(f.asset));
};
const INSIDER = 'Bu karar piyasayı oynatır. Önce petrol, altın, borsa gibi etkilenecek vadeli işlemlerini kapat.';

/* ---------- Oyuncu hamleleri ---------- */

const draft = (prev: GameState, n: Nations): GameState & { nations: Nations } => ({ ...prev, nations: { ...n, list: { ...n.list }, loans: [...n.loans], ops: [...n.ops], log: [...n.log] } });
const touch = (n: Nations, id: NationId, patch: Partial<Nation>) => {
  const x = { ...n.list[id], ...patch };
  n.list = { ...n.list, [id]: { ...x, stress: clamp(x.stress, 2, 98), trust: clamp(x.trust, 0, 100), sway: clamp(x.sway, 0, 40) } };
};
const note = (s: GameState, n: Nations, text: string, usdMove?: number) => { n.log = [{ day: s.day, text, ...(usdMove === undefined ? {} : { usd: usdMove }) }, ...n.log].slice(0, 30); };

export function lendTo(prev: GameState, id: NationId, amount: number, why: Purpose, days: number): Result {
  if (!prev.nations) return fail('Devlet masası henüz açılmadı.');
  if (!(TERMS as readonly number[]).includes(days) || !purposesFor(prev, id).includes(why)) return fail('Bu kredi şu an verilemez.');
  const x = prev.nations.list[id];
  const dollars = amount / prev.macro.fx;
  if (x.ban > prev.day) return fail(`${NATION[id].name} seninle ${x.ban - prev.day} gün çalışmıyor.`);
  if (!(dollars >= LOAN_MIN * 0.9999)) return fail(`En az ${usd(LOAN_MIN)} gerekir.`);
  if (amount > prev.cash) return fail('Kasada yeterli nakit yok.');
  if (dollars > roomOf(prev, id) + 1) return fail(`${NATION[id].name} en çok ${usd(roomOf(prev, id))} daha borçlanabilir.`);
  if (loansOf(prev.nations, id).some((l) => l.late || l.court)) return fail('Önce bu ülkenin geciken borcunu çöz.');
  const war = why === 'savunma' || why === 'baris';
  if (war && openInsider(prev)) return fail(INSIDER);
  const rate = loanRateFor(prev, id, why);
  const s = draft(prev, prev.nations);
  const n = s.nations;
  s.cash -= amount;
  n.seq += 1;
  n.loans.push({ id: n.seq, to: id, why, usd: dollars, rate, from: s.day, due: s.day + days, late: 0, court: 0, soft: false, got: 0 });
  n.lent += dollars;
  const size = dollars / (gdpOf(prev, id) * ROOM);
  if (why === 'butce') touch(n, id, { stress: n.list[id].stress - 6 * size });
  if (why === 'savunma' && n.war) {
    n.war = { ...n.war, armed: [...new Set([...n.war.armed, id])] };
    for (const f of (s.firms = s.firms.map((q) => ({ ...q })))) f.brand = Math.max(0, f.brand - 2);
  }
  note(s, n, `${NATION[id].dat} ${PURPOSES[why].name.toLocaleLowerCase('tr')} kredisi`, -dollars);
  addNews(s, {
    title: why === 'savunma' ? `${s.holdingName}, ${NATION[id].of} ordusunu fonluyor` : `${s.holdingName}, ${NATION[id].dat} kredi açtı`,
    body: why === 'savunma' ? `${usd(dollars)} savunma kredisi imzalandı. Kendi müşterilerin arasında tepki gösterenler var.` : `${usd(dollars)}, yıllık ${pct(rate)} faizle. Amaç: ${PURPOSES[why].name.toLocaleLowerCase('tr')}.`,
    tone: why === 'savunma' ? 'notr' : 'iyi', kind: 'sirket',
  });
  return { ok: true, state: s, message: `${NATION[id].dat} ${usd(dollars)} kredi verildi.` };
}

/** Alacağı iskontoyla bankaya devreder */
export function sellLoan(prev: GameState, loan: number): Result {
  const l = prev.nations?.loans.find((x) => x.id === loan);
  if (!prev.nations || !l) return fail('Kredi bulunamadı.');
  if (l.late || l.court) return fail('Geciken borcu kimse almaz.');
  const got = loanWorth(prev, l) * SELL_CUT;
  const s = draft(prev, prev.nations);
  s.nations.loans = s.nations.loans.filter((x) => x.id !== loan);
  s.nations.lost += l.usd - got;
  s.cash += got * s.macro.fx;
  s.nations.owed += l.usd - got;
  note(s, s.nations, `${NATION[l.to].name} alacağı devredildi`, got);
  return { ok: true, state: s, message: `Alacak ${usd(got)} karşılığında devredildi.` };
}

export const SETTLE = 0.4;
/** Geciken borç için karar */
export function solveLate(prev: GameState, loan: number, how: 'uzat' | 'indirim' | 'dava'): Result {
  const l = prev.nations?.loans.find((x) => x.id === loan);
  if (!prev.nations || !l || !l.late || l.court) return fail('Bekleyen bir gecikme yok.');
  if (how === 'uzat' && l.soft) return fail('Bu borç bir kez uzatıldı.');
  const s = draft(prev, prev.nations);
  const n = s.nations;
  const put = (patch: Partial<NationLoan>) => { n.loans = n.loans.map((x) => (x.id === loan ? { ...x, ...patch } : x)); };
  const x = n.list[l.to];
  if (how === 'uzat') {
    put({ late: 0, soft: true, due: s.day + 360, rate: Math.max(0.03, l.rate - 0.02) });
    touch(n, l.to, { trust: x.trust + 10, stress: x.stress - 5 });
    note(s, n, `${NATION[l.to].of} borcu bir yıl uzatıldı`);
    return { ok: true, state: s, message: 'Borç bir yıl uzadı, faizi 2 puan indi. Ülke rahatladı.' };
  }
  if (how === 'indirim') {
    n.loans = n.loans.filter((q) => q.id !== loan);
    n.lost += l.usd * (1 - SETTLE);
    n.owed += l.usd * (1 - SETTLE);
    s.cash += l.usd * SETTLE * s.macro.fx;
    note(s, n, `${NATION[l.to].name} borcu indirimle kapandı`, l.usd * SETTLE);
    return { ok: true, state: s, message: `${usd(l.usd * SETTLE)} alındı, dosya kapandı.` };
  }
  put({ court: s.day + 240 });
  touch(n, l.to, { trust: x.trust - 40 });
  note(s, n, `${NATION[l.to].name} tahkime verildi`);
  return { ok: true, state: s, message: 'Dava açıldı. Karar yaklaşık 8 ay sürer.' };
}

export function startOp(prev: GameState, id: NationId, op: OpId): Result {
  const block = opBlock(prev, id, op);
  if (block || !prev.nations) return fail(block ?? '');
  const cost = opCost(prev, id, op) * prev.macro.fx;
  if (prev.cash < cost) return fail('Kasada yeterli nakit yok.');
  const s = draft(prev, prev.nations);
  const n = s.nations;
  const x = n.list[id];
  s.cash -= cost;
  n.spent += cost / s.macro.fx;
  note(s, n, `${NATION[id].name}: ${OPS[op].name.toLocaleLowerCase('tr')}`, -cost / s.macro.fx);
  if (op === 'yardim') {
    touch(n, id, { stress: x.stress - 12, trust: x.trust + 8, aid: s.day + 60 });
    return { ok: true, state: s, message: `${NATION[id].dat} yardım ulaştı. Gerginlik düştü.` };
  }
  if (op === 'medya') {
    touch(n, id, { sway: x.sway + 20 });
    return { ok: true, state: s, message: `${NATION[id].of} en çok izlenen kanalı artık senin.` };
  }
  n.ops.push({ to: id, op, due: s.day + OPS[op].days });
  return { ok: true, state: s, message: op === 'secim' ? 'Kampanya başladı. Sandık 4 ay sonra kuruluyor.' : 'Meydanlar hareketleniyor. Sonuç 40 gün içinde belli olur.' };
}

/** Yönetimi dost ülkenin masaya oturmasını ister */
export function callTruce(prev: GameState): Result {
  const n0 = prev.nations;
  if (!n0?.war) return fail('Süren bir savaş yok.');
  if (!n0.list[n0.war.a].mine && !n0.list[n0.war.b].mine) return fail('Taraflardan birinin yönetimi dostun olmalı.');
  if (n0.war.called) return fail('Bu savaşta çağrını zaten yaptın.');
  if (openInsider(prev)) return fail(INSIDER);
  const s = draft(prev, n0);
  s.nations.war = { ...n0.war, called: true, peace: Math.min(97, n0.war.peace + 30) };
  addNews(s, { title: `${s.holdingName} ateşkes çağrısı yaptı`, body: 'Dost yönetim masaya oturmayı kabul etti. Karşı taraf şartları inceliyor.', tone: 'iyi', kind: 'piyasa' });
  return { ok: true, state: s, message: 'Barış görüşmeleri hızlandı.' };
}

export const SUMMIT_POWER = 55;
export const summitCost = (s: GameState) => 1.5e9 * s.macro.usCpi;
export function callSummit(prev: GameState): Result {
  const n0 = prev.nations;
  if (!n0 || worldPower(prev) < SUMMIT_POWER) return fail(`Dünya gücün en az ${SUMMIT_POWER} olmalı.`);
  if (!prev.saga || prev.saga.id === 'savas' || prev.saga.id === 'yapayzeka') return fail('Zirve yalnız bir dünya krizi sırasında toplanır.');
  if (n0.summit || n0.summitRest > prev.day) return fail(n0.summit ? 'Zirve hazırlığı sürüyor.' : `Yeni zirve için ${n0.summitRest - prev.day} gün var.`);
  if (openInsider(prev)) return fail(INSIDER);
  const cost = summitCost(prev) * prev.macro.fx;
  if (prev.cash < cost) return fail('Kasada yeterli nakit yok.');
  const s = draft(prev, n0);
  s.cash -= cost;
  s.nations.spent += cost / s.macro.fx;
  s.nations.summit = { due: s.day + 30, saga: prev.saga.id };
  s.nations.summitRest = s.day + 360;
  note(s, s.nations, 'Dünya zirvesi çağrısı', -cost / s.macro.fx);
  addNews(s, { title: `${s.holdingName} dünya zirvesi topluyor`, body: 'Sekiz ülkenin liderleri bir ay sonra aynı masada. Anlaşma çıkacağı kesin değil.', tone: 'notr', kind: 'piyasa' });
  return { ok: true, state: s, message: 'Davetiyeler gitti. Zirve 30 gün sonra.' };
}

/* ---------- Zamanın akışı ---------- */

function open(s: GameState) {
  s.nations = {
    list: Object.fromEntries(NATION_IDS.map((id) => [id, { gdp: NATION[id].gdp, stress: clamp(NATION[id].stress + normal(s) * 5, 5, 90), trust: 25 + rand(s) * 10, sway: 0, mine: 0, ban: 0, aid: 0, ruin: 0 }])) as Record<NationId, Nation>,
    loans: [], ops: [], war: null, summit: null, summitRest: 0, seq: 0, lent: 0, earned: 0, lost: 0, spent: 0, owed: 0, wars: 0, peace: 0, rank: 0, log: [],
  };
  if (!s.saga) s.sagaRest = Math.min(s.sagaRest, s.day + 20);
  addNews(s, { title: 'Devletler kapını çalıyor', body: `${s.holdingName} artık ülkelere borç verecek kadar büyük. Yönetim merkezinden Devletler ekranına gir.`, tone: 'iyi', kind: 'sirket' });
}

/** Savaş gündemi çıkınca kimin kiminle savaştığını belirler */
function startWar(s: GameState, n: Nations) {
  // İki dost yönetim birbiriyle savaşmaz
  const pairs = NATION_IDS.filter((id) => id < NATION[id].rival && !(n.list[id].mine && n.list[NATION[id].rival].mine));
  if (!pairs.length) return false;
  const a = pick(s, pairs);
  const b = NATION[a].rival;
  n.war = { a, b, from: s.day, front: normal(s) * 8, peace: 0, skill: [0.7 + rand(s) * 0.8, 0.7 + rand(s) * 0.8], armed: [], help: 0, priced: 0, called: false, exposed: false };
  n.wars += 1;
  for (const id of [a, b]) touch(n, id, { stress: n.list[id].stress + 12 });
  addNews(s, { title: `${NATION[a].name} ile ${NATION[b].name} savaşa girdi`, body: 'İki taraf da para arıyor. Devletler ekranından birini fonlayabilir ya da barışı destekleyebilirsin.', tone: 'kotu', kind: 'piyasa' });
  return true;
}

/** Kredinin cepheye ulaşan kısmı: para bir ayda silaha ya da diplomasiye dönüşür */
const reached = (s: GameState, n: Nations, id: NationId, why: Purpose) => loansOf(n, id).filter((l) => l.why === why).reduce((x, l) => x + l.usd * clamp((s.day - l.from) / 30, 0, 1), 0);
/** Tarafların savaş gücü */
export function powers(s: GameState, w: War): [number, number] {
  const n = s.nations;
  if (!n) return [1, 1];
  // Büyük ülke avantajlıdır ama ordular ekonomileri kadar farklı değildir
  const mean = Math.sqrt(gdpOf(s, w.a) * gdpOf(s, w.b));
  const base = (id: NationId, i: 0 | 1) => mean * (gdpOf(s, id) / mean) ** 0.4 * 0.04 * w.skill[i] + reached(s, n, id, 'savunma') * 0.4;
  const [a, b] = [base(w.a, 0), base(w.b, 1)];
  // Zayıf kalan tarafa dış destek gelebilir
  return a < b ? [a + w.help * (b - a), b] : [a, b + w.help * (a - b)];
}

function stepWar(s: GameState, n: Nations) {
  if (!n.war) return;
  const w = { ...n.war };
  n.war = w;
  const [a, b] = powers(s, w);
  const push = (a - b) / (a + b);
  // Savaşta kesinlik yoktur: ara sıra cephe bir günde yön değiştirir
  const turn = chance(s, 1 / 45) ? (chance(s, clamp(0.5 + push * 0.6, 0.2, 0.8)) ? 1 : -1) * (18 + rand(s) * 22) : 0;
  w.front = clamp(w.front + push * 2.4 + normal(s) * 3 + turn, -100, 100);
  if (turn && Math.abs(w.front) < 100) addNews(s, { title: `${NATION[turn > 0 ? w.a : w.b].name} cepheyi yardı`, body: 'Bir gecede savaşın yönü değişti. Karşı taraf geri çekiliyor.', tone: 'notr', kind: 'piyasa' });
  const calm = NATION_IDS.reduce((x, id) => x + (inWar(n, id) ? reached(s, n, id, 'baris') / (gdpOf(s, id) * ROOM) : 0), 0);
  const arms = NATION_IDS.reduce((x, id) => x + (inWar(n, id) ? reached(s, n, id, 'savunma') / (gdpOf(s, id) * ROOM) : 0), 0);
  w.peace = clamp(w.peace + 0.75 + 0.6 * calm - 0.35 * Math.min(1.2, arms) + normal(s) * 0.7, 0, 100);
  if (w.armed.length && w.help < 0.8 && chance(s, 1 / 30)) {
    w.help = Math.min(0.8, w.help + 0.4);
    const weak = a < b ? w.a : w.b;
    addNews(s, { title: `${NATION[weak].dat} dış destek geldi`, body: 'Rakip bir fon, senin dengeyi bozmanı istemiyor. Cephede ibre yeniden oynayabilir.', tone: 'notr', kind: 'piyasa' });
  }
  if (w.armed.length === 2 && !w.exposed && chance(s, 1 / 40)) {
    w.exposed = true;
    const fine = Math.max(0, Math.min(s.cash * 0.5, loansOf(n, w.a).concat(loansOf(n, w.b)).filter((l) => l.why === 'savunma').reduce((x, l) => x + l.usd, 0) * 0.2 * s.macro.fx));
    s.cash -= fine;
    s.firms = s.firms.map((f) => ({ ...f, brand: Math.max(0, f.brand - 10) }));
    for (const id of [w.a, w.b]) touch(n, id, { trust: n.list[id].trust - 40 });
    addNews(s, { title: 'Skandal: iki orduyu da aynı holding fonluyormuş', body: `Belgeler sızdı. ${usd(fine / s.macro.fx)} ceza ödedin, iki ülke de sana güvenmiyor, markaların yara aldı.`, tone: 'kotu', kind: 'sirket' });
  }
  // Piyasa savaşın sonunu ilerledikçe fiyatlar: son gün sürpriz küçük kalır
  const goal = 0.8 * clamp(Math.max(w.peace, Math.abs(w.front)) / 100, 0, 1);
  const end = SCENARIOS.find((x) => x.id === 'savas')?.end;
  if (end) jolt(s, { ...end, id: 'gundem-savas', weight: 0 }, goal - w.priced);
  w.priced = goal;
  if (Math.abs(w.front) >= 100) endWar(s, n, w.front > 0 ? w.a : w.b);
  else if (w.peace >= 100) endWar(s, n, null);
}

function endWar(s: GameState, n: Nations, winner: NationId | null) {
  const w = n.war;
  if (!w) return;
  n.war = null;
  const mediator = w.called || n.loans.some((l) => l.why === 'baris' && (l.to === w.a || l.to === w.b));
  for (const id of [w.a, w.b]) touch(n, id, { ruin: s.day + 540, gdp: n.list[id].gdp * (winner && id !== winner ? 0.9 : 0.96) });
  if (!winner) {
    if (mediator) {
      n.peace += 1;
      for (const id of [w.a, w.b]) touch(n, id, { trust: n.list[id].trust + 15 });
      s.firms = s.firms.map((f) => ({ ...f, brand: Math.min(100, f.brand + 4) }));
    }
    note(s, n, `${NATION[w.a].name} ile ${NATION[w.b].name} ateşkes imzaladı`);
    endSaga(s, `${NATION[w.a].name} ile ${NATION[w.b].name} ateşkes imzaladı`, mediator ? 'İmza töreninde senin adın da geçti. Hava sahaları açılıyor, onarım başlıyor.' : 'Hava sahaları açılıyor, petrol geriliyor. Onarım için inşaatçılara gün doğdu.', 1 - w.priced);
    return;
  }
  const loser = winner === w.a ? w.b : w.a;
  touch(n, winner, { stress: n.list[winner].stress - 12 });
  touch(n, loser, { stress: n.list[loser].stress + 30, mine: 0, sway: 0 });
  // Yenilen tarafın yeni yönetimi savaş borcunu tanımaz
  let lost = 0;
  let halved = 0;
  n.loans = n.loans.flatMap((l) => {
    if (l.to !== loser || l.court) return [l];
    if (l.why === 'savunma') { lost += l.usd; return []; }
    halved += l.usd / 2;
    return [{ ...l, usd: l.usd / 2 }];
  });
  n.lost += lost + halved;
  n.owed += lost + halved;
  const backed = n.loans.some((l) => l.to === winner && l.why === 'savunma');
  if (backed) touch(n, winner, { trust: n.list[winner].trust + 25 });
  // Fonladığın taraf kazanırsa yenilen ülkede de senin adamların başa geçebilir
  const seat = backed && !w.exposed && !lost && n.list[loser].ban <= s.day && chance(s, n.list[winner].mine ? 0.65 : 0.4);
  if (seat) touch(n, loser, { mine: s.day, trust: 45 });
  note(s, n, `${NATION[winner].name} savaşı kazandı`);
  endSaga(s, `Savaş bitti: ${NATION[winner].name} kazandı`, `${NATION[loser].name} teslim oldu. ${seat ? 'Yeni yönetim senin dostların.' : 'Başkentte yeni bir yönetim kuruluyor.'}`, 1 - w.priced);
  if (lost + halved > 0) {
    note(s, n, `${NATION[loser].dat} verdiğin para battı`, -(lost + halved));
    addNews(s, { title: `${NATION[loser].dat} verdiğin para battı`, body: `Yenilen ülkenin yeni yönetimi eski borcu tanımıyor. ${usd(lost + halved)} silindi.`, tone: 'kotu', kind: 'sirket' });
  }
}

function finishOp(s: GameState, n: Nations, o: NationOp) {
  const x = n.list[o.to];
  const name = NATION[o.to].name;
  if (n.war && inWar(n, o.to)) {
    // Savaş çıkınca sandık ertelenir
    n.ops.push({ ...o, due: s.day + 30 });
    return;
  }
  if (chance(s, opOdds(s, o.to, o.op))) {
    touch(n, o.to, { mine: s.day, trust: x.trust + 10, stress: x.stress - 10 });
    note(s, n, `${name} yönetimi artık dostun`);
    addNews(s, { title: `${name}: yönetim değişti`, body: `${o.op === 'secim' ? 'Desteklediğin aday sandıktan birinci çıktı.' : 'Meydanlar kazandı, eski yönetim ülkeyi terk etti.'} Maden ve liman imtiyazları sana açıldı.`, tone: 'iyi', kind: 'sirket' });
    return;
  }
  const caught = chance(s, o.op === 'secim' ? 0.35 : 0.7);
  if (caught) {
    touch(n, o.to, { trust: x.trust - 40, sway: 0, ban: s.day + 360, stress: x.stress + 5 });
    if (o.op === 'hareket') n.loans = n.loans.map((l) => (l.to === o.to && !l.court ? { ...l, late: l.late || s.day } : l));
  } else touch(n, o.to, { trust: x.trust - 10 });
  note(s, n, `${name}: ${OPS[o.op].name.toLocaleLowerCase('tr')} tutmadı`);
  addNews(s, {
    title: caught ? `${name} ${s.holdingName} adını sınır dışı etti` : `${name}: desteklediğin taraf kaybetti`,
    body: caught ? `İçişlerine karıştığın ortaya çıktı. Bir yıl boyunca bu ülkede iş yapamazsın.${o.op === 'hareket' ? ' Alacakların donduruldu.' : ''}` : 'Harcadığın para gitti ama adın temiz kaldı.',
    tone: 'kotu', kind: 'sirket',
  });
}

const goLate = (s: GameState, n: Nations, l: NationLoan) => {
  l.late = s.day;
  touch(n, l.to, { stress: n.list[l.to].stress + 4 });
  addNews(s, { title: `${NATION[l.to].name} borcunu ödeyemiyor`, body: `${usd(l.usd)} alacağın gecikti. Uzatabilir, indirimle kapatabilir ya da dava açabilirsin.`, tone: 'kotu', kind: 'sirket' });
};

/** Taslakta bir gün */
export function stepNations(s: GameState) {
  if (!s.nations) {
    if (s.tutorial !== null || s.day % 5 !== 0 || netWorthUsd(s) < NATIONS_UNLOCK_USD) return;
    open(s);
    return;
  }
  const n: Nations = { ...s.nations, loans: s.nations.loans.map((l) => ({ ...l })) };
  s.nations = n;
  if (s.saga?.id === 'savas' && !n.war && !startWar(s, n)) endSaga(s, 'Kriz büyümeden kapandı', 'Bütün komşular aynı masada anlaştı.', 1);
  stepWar(s, n);

  const due = n.ops.filter((o) => o.due <= s.day);
  n.ops = n.ops.filter((o) => o.due > s.day);
  for (const o of due) finishOp(s, n, o);

  if (n.summit && n.summit.due <= s.day) {
    const same = s.saga?.id === n.summit.saga;
    n.summit = null;
    if (!same) addNews(s, { title: 'Zirve tebrik törenine döndü', body: 'Kriz, liderler gelmeden kendiliğinden bitti.', tone: 'notr', kind: 'piyasa' });
    else if (chance(s, 0.55)) endSaga(s, undefined, `${s.holdingName} zirvesinden ortak karar çıktı. Kriz geride kalıyor.`, 1);
    else addNews(s, { title: 'Zirveden anlaşma çıkmadı', body: 'Liderler el sıkıştı, fotoğraf çektirdi, dağıldı. Kriz sürüyor.', tone: 'kotu', kind: 'piyasa' });
  }

  for (const l of n.loans) {
    if (l.court) {
      if (l.court > s.day) continue;
      const got = l.usd * (0.25 + rand(s) * 0.5);
      s.cash += got * s.macro.fx;
      n.lost += l.usd - got;
      n.owed += l.usd - got;
      l.usd = 0;
      note(s, n, `${NATION[l.to].name} davası bitti`, got);
      addNews(s, { title: `${NATION[l.to].name} davası sonuçlandı`, body: `Mahkeme ${usd(got)} ödenmesine karar verdi. Gerisi silindi.`, tone: 'notr', kind: 'sirket' });
    } else if (l.late) {
      // Bir yıl karar verilmezse dosya kendiliğinden tahkime gider
      if (s.day - l.late >= DAYS_PER_YEAR) l.court = s.day + 240;
    } else if (l.due <= s.day) {
      // Savaştaki ülke vadesi gelen borcu savaş sonuna bırakır
      if (inWar(n, l.to)) l.due = s.day + 30;
      else if (chance(s, Math.min(0.5, lateOdds(s, l.to) * 3))) goLate(s, n, l);
      else {
        // Son ay sonundan bu yana işleyen faiz de ödenir ve ay sonunda vergilenir
        const rest = (l.usd * l.rate * Math.min((s.day - 1) % DAYS_PER_MONTH + 1, s.day - l.from)) / DAYS_PER_YEAR;
        l.got += rest;
        n.earned += rest;
        n.owed -= rest;
        s.cash += (l.usd + rest) * s.macro.fx;
        touch(n, l.to, { trust: n.list[l.to].trust + 8 });
        note(s, n, `${NATION[l.to].name} borcunu kapattı`, l.usd);
        addNews(s, { title: `${NATION[l.to].name} borcunu ödedi`, body: `${usd(l.usd)} ana para kasana döndü. Toplam faiz kazancın ${usd(l.got)}.`, tone: 'iyi', kind: 'sirket' });
        l.usd = 0;
      }
    }
  }
  n.loans = n.loans.filter((l) => l.usd > 0);

  const power = worldPower(s);
  const rank = RANKS.indexOf(rankOf(power));
  if (rank > n.rank) {
    n.rank = rank;
    addNews(s, { title: `Yeni unvanın: ${RANKS[rank].name}`, body: rank === RANKS.length - 1 ? 'Sekiz ülkenin sekizinde de dostların yönetimde. Dünyada senden habersiz karar alınmıyor.' : `Dünya gücün ${Math.round(power)} oldu. Başkentlerde adın fısıldanıyor.`, tone: 'iyi', kind: 'zirve' });
  }
}

/** Ay sonu: faiz ve imtiyaz geliri kasaya girer. Dönen tutar vergiye tabi sonuçtur (₺) */
export function closeNations(s: GameState): number {
  if (!s.nations) return 0;
  const n: Nations = { ...s.nations, loans: s.nations.loans.map((l) => ({ ...l })) };
  s.nations = n;
  let income = 0;
  for (const l of n.loans) {
    if (l.court) continue;
    if (l.late) {
      if (!chance(s, 0.12)) continue;
      l.late = 0;
      l.due = Math.max(l.due, s.day + 90);
      addNews(s, { title: `${NATION[l.to].name} ödemelere yeniden başladı`, body: 'Bütçe toparlandı. Geciken borç normal takvimine döndü.', tone: 'iyi', kind: 'sirket' });
    } else if (chance(s, lateOdds(s, l.to))) {
      goLate(s, n, l);
      continue;
    }
    const x = (l.usd * l.rate * Math.min(DAYS_PER_MONTH, s.day - l.from)) / DAYS_PER_YEAR;
    l.got += x;
    income += x;
    touch(n, l.to, { trust: n.list[l.to].trust + 0.8 });
  }
  for (const id of NATION_IDS) {
    income += tributeOf(s, id);
    const x = n.list[id];
    const works = loansOf(n, id).filter((l) => l.why === 'altyapi' || l.why === 'imar').reduce((q, l) => q + l.usd, 0) / (gdpOf(s, id) * ROOM);
    // Gerginlik ülkenin olağan düzeyine döner, dünya kötüyse yükselir
    const home = NATION[id].stress + (s.macro.regime === 'kriz' ? 18 : s.macro.regime === 'durgunluk' ? 8 : 0) - 12 * Math.min(1, works) + (x.ruin > s.day ? 8 : 0);
    touch(n, id, { stress: x.stress + (home - x.stress) * 0.08 + normal(s) * 3, sway: x.sway * 0.95, trust: x.trust + (30 - x.trust) * 0.015, gdp: x.gdp * (1 + 0.0012 + 0.0015 * Math.min(1, works)) });
    // Dost yönetim de devrilebilir: gergin ülkede daha kolay
    if (x.mine && !inWar(n, id) && chance(s, 0.002 + 0.03 * (n.list[id].stress / 100) ** 2)) {
      touch(n, id, { mine: 0, sway: 0, trust: n.list[id].trust - 15 });
      note(s, n, `${NATION[id].name} yönetimi elden gitti`);
      addNews(s, { title: `${NATION[id].name}: dost yönetim devrildi`, body: 'Halk sandıkta hesap sordu. İmtiyaz gelirin kesildi; gerginliği düşük tutmak yönetimi korur.', tone: 'kotu', kind: 'sirket' });
    }
  }
  n.earned += income;
  s.cash += income * s.macro.fx;
  // Batan para vergi matrahından düşülür
  const loss = n.owed;
  n.owed = 0;
  return (income - loss) * s.macro.fx;
}

/** Haciz: alacaklar yok pahasına satılır */
export function seizeNations(s: GameState) {
  const n = s.nations;
  if (!n?.loans.length) return;
  const got = nationsValue(s) * 0.7;
  s.cash += got;
  s.nations = { ...n, loans: [], lost: n.lost + n.loans.reduce((x, l) => x + l.usd, 0) - got / s.macro.fx };
  addNews(s, { title: 'Haciz: devlet alacakların satıldı', body: 'Alacaklılar kredi sözleşmelerine el koydu.', tone: 'kotu', kind: 'sirket' });
}
