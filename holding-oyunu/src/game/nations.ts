import { ASSETS, DAYS_PER_MONTH, DAYS_PER_YEAR } from './data';
import { addNews, jolt } from './economy';
import { hasRight, NATION, NATION_IDS, OLD_NATIONS, RIGHT_IDS, rightName, RIGHTS } from './nationData';
import { pct, usd } from './format';
import { chance, clamp, normal, pick, rand } from './rng';
import { endSaga, SCENARIOS, scenarioOf } from './scenarios';
import { AUTO_CARE, BRIBES, crashOdds, MAX_LEVEL, MAX_RUN, newRun, runBooks, runWorth, seizeRisk, SHARES, wearOf, WORK } from './fields';
import type { AssetId, GameState, Nation, NationId, NationLoan, NationOp, NationRight, Nations, RightId, RightRun, War } from './types';
import { netWorth, netWorthUsd } from './wealth';

/* Devletlere kredi, savaşın seyri ve yönetim değişikliği. Tutarlar $; ülke adları gerçek, olaylar kurgudur. */

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

export const NATIONS_UNLOCK_USD = 2e9;
export const LOAN_MIN = 1e7;
/** Bir devlete verilebilecek toplam borç, ekonomisinin oranı */
const ROOM = 0.5;
/** Savaşan ülke savunma için bunun iki katına kadar borçlanır */
const WAR_ROOM = 1;
export const LOAN_CAP = 300;

export { hasRight, NATION, NATION_IDS, RIGHT_IDS, RIGHTS, rightName };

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
  yardim: { name: 'Sosyal yardım', cost: 0.0025, days: 0, note: 'Halkın geçimini rahatlatır: gerginlik düşer, sana güven artar. Hibedir, geri gelmez.' },
  medya: { name: 'Medya grubu al', cost: 0.005, days: 0, note: 'Gazeteler ve kanallar seni iyi anlatır. Etkisi yavaş yavaş söner.' },
  secim: { name: 'Seçimde aday destekle', cost: 0.02, days: 120, note: 'Kazanırsa dost bir yönetim gelir. Kaybederse para gider, açığa çıkarsa ülke kapısını kapatır.' },
  hareket: { name: 'Halk hareketini fonla', cost: 0.03, days: 40, note: 'Gergin ülkede yönetimi hızla devirebilir. Tutmazsa kredilerin dondurulur.' },
} as const;
export type OpId = keyof typeof OPS;
/** Seçim ve halk hareketinin ön şartı */
export const GRIP_FOR_VOTE = 35;
export const STRESS_FOR_CROWD = 55;
/** Dost yönetimin ödediği yıllık imtiyaz geliri, ekonominin oranı */
export const TRIBUTE = 0.018;

export const RANKS = [
  { at: 0, name: 'Alacaklı' }, { at: 10, name: 'Sözü dinlenen' }, { at: 30, name: 'Kral yapıcı' }, { at: 55, name: 'Perde arkasındaki güç' }, { at: 80, name: 'Dünyanın patronu' }, { at: 95, name: 'Dünyanın hâkimi' },
];

/* ---------- Okuma ---------- */

export const gdpOf = (s: GameState, id: NationId) => (s.nations?.list[id].gdp ?? NATION[id].gdp) * s.macro.usCpi;
const loansOf = (n: Nations, id: NationId) => n.loans.filter((l) => l.to === id);
export const lentTo = (s: GameState, id: NationId) => (s.nations ? loansOf(s.nations, id).reduce((x, l) => x + l.usd, 0) : 0);
export const roomOf = (s: GameState, id: NationId, why?: Purpose) => Math.max(0, gdpOf(s, id) * (why === 'savunma' ? WAR_ROOM : ROOM) - lentTo(s, id));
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

export const warsOf = (n: Nations): War[] => [...(n.war ? [n.war] : []), ...(n.fronts ?? [])];
export const warOf = (n: Nations, id: NationId) => warsOf(n).find((w) => w.a === id || w.b === id);
const inWar = (n: Nations, id: NationId) => !!warOf(n, id);
const inMain = (n: Nations, id: NationId) => n.war?.a === id || n.war?.b === id;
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
  const w = warOf(n, l.to);
  if (w) {
    const lose = clamp((20 - frontFor(w, l.to)) / 120, 0, 1);
    k *= 1 - lose * (l.why === 'savunma' ? 0.95 : 0.5);
  }
  return l.usd * k;
}

/* İşletme hakları */

const RIGHT_DAYS = 30 * DAYS_PER_YEAR;
const YIELD = 0.145;
/** Borca sayılırken hakkın değeri: ülkenin önerdiğinde ve senin seçtiğinde */
export const SWAP = { offer: 0.8, demand: 0.6 } as const;
/** Satın alırken ödenen ek pay ve satarken kırılan pay */
export const RIGHT_PREMIUM = 1.12;
export const RIGHT_SALE = 0.85;
export const RIGHT_TRUST = 60;

/** Emtia fiyatının hakkın gelirine etkisi */
function rightPrice(s: GameState, kind: RightId): number {
  const rel = (id: 'petrol' | 'dogalgaz' | 'bakir') => s.assets[id].price / (ASSETS[id].base * s.macro.usCpi);
  return kind === 'petrol' ? clamp(rel('petrol'), 0.4, 2.2) : kind === 'gaz' ? clamp(rel('dogalgaz'), 0.4, 2.2) : kind === 'maden' ? clamp(rel('bakir'), 0.5, 1.8) : kind === 'havayolu' ? clamp(1.4 - 0.4 * rel('petrol'), 0.4, 1.3) : 1;
}
const priceNow = (s: GameState, r: NationRight) => rightPrice(s, r.kind) * (s.nations && inWar(s.nations, r.to) ? 0.4 : 1);
/** Kendi yönettiğin işletmenin aylık tablosu, $ */
export const fieldBooks = (s: GameState, r: NationRight, run: RightRun) => runBooks((r.size * s.macro.usCpi * YIELD) / 12, priceNow(s, r), run);
export const fieldName = (r: NationRight) => r.run?.name ?? rightName(r.to, r.kind);
/** Hakkın aylık geliri, $ */
export const rightIncome = (s: GameState, r: NationRight) => {
  if (r.run && !r.run.left) return fieldBooks(s, r, r.run).profit;
  return ((r.size * s.macro.usCpi * YIELD) / 12) * priceNow(s, r) * (1 + 0.1 * (r.run?.gain ?? 0));
};
/** Kalan süreye göre bugünkü değer; fiyat dalgası değere yarım yansır */
export const rightWorth = (s: GameState, r: NationRight) => r.size * s.macro.usCpi * clamp((r.until - s.day) / RIGHT_DAYS, 0, 1) * Math.sqrt(rightPrice(s, r.kind)) * (s.nations && inWar(s.nations, r.to) ? 0.7 : 1) * runWorth(r.run);
const takenPart = (n: Nations, id: NationId, kind: RightId) => (n.rights ?? []).reduce((x, r) => x + (r.to === id && r.kind === kind ? r.part : 0), 0);
/** Ülkede henüz devredilmemiş hakkın değeri, $ */
export function freeRight(s: GameState, id: NationId, kind: RightId): number {
  if (!s.nations || !hasRight(id, kind)) return 0;
  const left = 1 - takenPart(s.nations, id, kind);
  return left < 0.005 ? 0 : gdpOf(s, id) * RIGHTS[kind].share * left * Math.sqrt(rightPrice(s, kind));
}
export const rightsMonthly = (s: GameState) => (s.nations?.rights ?? []).reduce((x, r) => x + rightIncome(s, r), 0);
export const rightsValue = (s: GameState) => (s.nations?.rights ?? []).reduce((x, r) => x + rightWorth(s, r), 0) * 0.9;

export const nationsValue = (s: GameState) => (s.nations ? (s.nations.loans.reduce((n, l) => n + loanWorth(s, l), 0) + rightsValue(s)) * s.macro.fx : 0);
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
  const stake = (n.war && (n.war.armed.length || n.loans.some((l) => l.why === 'baris' && inMain(n, l.to)))) || n.summit;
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

/** Savaşın yeni hâlini yerine koyar; boş verilirse savaşı kaldırır */
function putWar(n: Nations, old: War, next: War | null) {
  if (n.war === old) n.war = next;
  else n.fronts = (n.fronts ?? []).flatMap((w) => (w !== old ? [w] : next ? [next] : []));
}

export function lendTo(prev: GameState, id: NationId, amount: number, why: Purpose, days: number): Result {
  if (!prev.nations) return fail('Devlet masası henüz açılmadı.');
  if (!(TERMS as readonly number[]).includes(days) || !purposesFor(prev, id).includes(why)) return fail('Bu kredi şu an verilemez.');
  const x = prev.nations.list[id];
  const dollars = amount / prev.macro.fx;
  if (x.ban > prev.day) return fail(`${NATION[id].name} seninle ${x.ban - prev.day} gün çalışmıyor.`);
  if (!(dollars >= LOAN_MIN * 0.9999)) return fail(`En az ${usd(LOAN_MIN)} gerekir.`);
  if (amount > prev.cash) return fail('Kasada yeterli nakit yok.');
  if (prev.nations.loans.length >= LOAN_CAP) return fail('Çok fazla açık kredin var. Önce bir kısmının kapanmasını bekle.');
  if (dollars > roomOf(prev, id, why) * 1.000001) return fail(`${NATION[id].name} en çok ${usd(roomOf(prev, id, why))} daha borçlanabilir.`);
  if (loansOf(prev.nations, id).some((l) => l.late || l.court)) return fail('Önce bu ülkenin geciken borcunu çöz.');
  const war = (why === 'savunma' || why === 'baris') && inMain(prev.nations, id);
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
  const w = warOf(n, id);
  if (why === 'savunma' && w) {
    putWar(n, w, { ...w, armed: [...new Set([...w.armed, id])] });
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

/** Hakkı oyuncuya yazar; `worth` bugünkü $ değeridir */
function grant(s: GameState, n: Nations, id: NationId, kind: RightId, worth: number) {
  const whole = gdpOf(s, id) * RIGHTS[kind].share * Math.sqrt(rightPrice(s, kind));
  const part = Math.min(1 - takenPart(n, id, kind), worth / whole);
  const size = worth / s.macro.usCpi / Math.sqrt(rightPrice(s, kind));
  const old = n.rights?.find((r) => r.to === id && r.kind === kind);
  if (old) {
    // Aynı hakkın yeni payı eskisiyle birleşir; süre, toplam değer değişmeyecek biçimde ortalanır
    const until = Math.round((old.until * old.size + (s.day + RIGHT_DAYS) * size) / (old.size + size));
    const run = old.run && { ...old.run, gain: (old.run.gain * old.size) / (old.size + size) };
    n.rights = n.rights?.map((r) => (r === old ? { ...old, part: old.part + part, size: old.size + size, until, ...(run ? { run } : {}) } : r));
    return;
  }
  n.seq += 1;
  n.rights = [...(n.rights ?? []), { id: n.seq, to: id, kind, part, size, from: s.day, until: s.day + RIGHT_DAYS, got: 0 }];
}

/** Hak karşılığında silinecek borç */
export function swapCover(s: GameState, l: NationLoan, kind: RightId): { debt: number; worth: number } {
  const rate = l.offer === kind ? SWAP.offer : SWAP.demand;
  const worth = Math.min(freeRight(s, l.to, kind), l.usd * rate);
  return { debt: Math.min(l.usd, worth / rate), worth };
}
/** Geciken borca karşılık ülkenin varlığını işletme hakkını alır */
export function swapRight(prev: GameState, loan: number, kind: RightId): Result {
  const l = prev.nations?.loans.find((x) => x.id === loan);
  if (!prev.nations || !l || !l.late || l.court) return fail('Bekleyen bir gecikme yok.');
  const { debt, worth } = swapCover(prev, l, kind);
  if (!(worth > 0)) return fail('Bu hak kalmadı.');
  const s = draft(prev, prev.nations);
  const n = s.nations;
  const rest = l.usd - debt;
  const whole = rest < l.usd * 0.001;
  n.loans = n.loans.flatMap((x) => (x.id !== loan ? [x] : whole ? [] : [{ ...x, usd: rest, offer: undefined }]));
  grant(s, n, l.to, kind, worth);
  n.lost += debt - worth;
  n.owed += debt - worth;
  touch(n, l.to, { trust: n.list[l.to].trust + (l.offer === kind ? 3 : -8), stress: n.list[l.to].stress + (l.offer === kind ? 0 : 4) });
  note(s, n, `${rightName(l.to, kind)} borca karşılık devralındı`, worth);
  addNews(s, { title: `${rightName(l.to, kind)} artık ${s.holdingName} yönetiminde`, body: `${usd(debt)} borca karşılık 30 yıllık işletme hakkı devredildi.${whole ? '' : ` Geriye ${usd(rest)} borç kaldı.`}`, tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${rightName(l.to, kind)} 30 yıl senin.${whole ? ' Borç kapandı.' : ` Kalan borç ${usd(rest)}.`}` };
}

export function rightBlock(s: GameState, id: NationId): string | null {
  const x = s.nations?.list[id];
  if (!s.nations || !x) return 'Devlet masası henüz açılmadı.';
  if (x.ban > s.day) return `Sınır dışı edildin: ${x.ban - s.day} gün.`;
  if (inWar(s.nations, id)) return 'Savaş bitmeden hak satılmaz.';
  return x.mine || x.trust >= RIGHT_TRUST ? null : `Dost yönetim ya da en az ${RIGHT_TRUST} güven gerekir. Ödeyemeyen ülke ise borcuna karşılık verir.`;
}
export function buyRight(prev: GameState, id: NationId, kind: RightId, amount: number): Result {
  const block = rightBlock(prev, id);
  if (block || !prev.nations) return fail(block ?? '');
  const worth = amount / prev.macro.fx / RIGHT_PREMIUM;
  if (!(amount / prev.macro.fx >= LOAN_MIN * 0.9999)) return fail(`En az ${usd(LOAN_MIN)} gerekir.`);
  if (amount > prev.cash) return fail('Kasada yeterli nakit yok.');
  if (worth > freeRight(prev, id, kind) * 1.000001) return fail('Ülkede bu kadar hak kalmadı.');
  const s = draft(prev, prev.nations);
  s.cash -= amount;
  grant(s, s.nations, id, kind, worth);
  note(s, s.nations, `${rightName(id, kind)} satın alındı`, -amount / s.macro.fx);
  addNews(s, { title: `${rightName(id, kind)}: ${s.holdingName} ortak oldu`, body: `${usd(amount / s.macro.fx)} karşılığında 30 yıllık işletme hakkı alındı.`, tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${rightName(id, kind)} için 30 yıllık hak alındı.` };
}
export function sellRight(prev: GameState, right: number): Result {
  const r = prev.nations?.rights?.find((x) => x.id === right);
  if (!prev.nations || !r) return fail('Hak bulunamadı.');
  const got = rightWorth(prev, r) * RIGHT_SALE;
  const s = draft(prev, prev.nations);
  s.nations.rights = (s.nations.rights ?? []).filter((x) => x.id !== right);
  s.cash += got * s.macro.fx;
  note(s, s.nations, `${rightName(r.to, r.kind)} hakkı satıldı`, got);
  return { ok: true, state: s, message: `Hak ${usd(got)} karşılığında satıldı.` };
}

/* Rüşvet: güven ya da dost yönetim olmadan hak kapmanın şansa bağlı yolu */

/** Etkin ve ülkenin gerginliği şansı biraz değiştirir; beklenen kazanç verilen paraya yakındır, para basmaz */
export const bribeOdds = (s: GameState, id: NationId, tier: number) => BRIBES[tier].ratio * clamp(0.6 + (0.35 * gripOf(s, id)) / 100 + (0.25 * (s.nations?.list[id].stress ?? 0)) / 100, 0.6, 1.1);
/** Tutmayan rüşvetin ortaya çıkma olasılığı */
export const bribeRisk = (s: GameState, id: NationId) => (s.nations?.list[id].mine ? 0.1 : 0.3);
export const BRIBE_BAN = 180;
export function bribeBlock(s: GameState, id: NationId): string | null {
  const n = s.nations;
  if (!n) return 'Devlet masası henüz açılmadı.';
  if (n.list[id].ban > s.day) return `Sınır dışı edildin: ${n.list[id].ban - s.day} gün.`;
  if (inWar(n, id)) return 'Savaşta kimse imza atmıyor.';
  const wait = n.bribes?.find((b) => b.to === id);
  return wait ? `Zarfın cevabı bekleniyor, en geç ${Math.max(1, wait.due - s.day)} gün.` : null;
}
export function bribe(prev: GameState, id: NationId, kind: RightId, tier: number, amount: number): Result {
  const block = bribeBlock(prev, id);
  if (block || !prev.nations || !BRIBES[tier]) return fail(block ?? '');
  const cost = amount / prev.macro.fx;
  if (!(cost >= LOAN_MIN * 0.9999)) return fail(`En az ${usd(LOAN_MIN)} gerekir.`);
  if (amount > prev.cash) return fail('Kasada yeterli nakit yok.');
  if (cost > freeRight(prev, id, kind) * BRIBES[tier].ratio * 1.000001) return fail('Ülkede bu kadar hak kalmadı.');
  const s = draft(prev, prev.nations);
  const n = s.nations;
  s.cash -= amount;
  n.spent += cost;
  n.bribes = [...(n.bribes ?? []), { to: id, kind, tier, usd: cost, due: s.day + 5 + Math.floor(rand(s) * 6) }];
  note(s, n, `${NATION[id].name}: zarf verildi`, -cost);
  return { ok: true, state: s, message: `Zarf yerine ulaştı. ${NATION[id].name} birkaç gün içinde cevap verir.` };
}
function openEnvelopes(s: GameState, n: Nations) {
  for (const b of (n.bribes ?? []).filter((x) => x.due <= s.day)) {
    n.bribes = (n.bribes ?? []).filter((x) => x !== b);
    const name = rightName(b.to, b.kind);
    const worth = Math.min(b.usd / BRIBES[b.tier].ratio, freeRight(s, b.to, b.kind));
    if (inWar(n, b.to)) {
      addNews(s, { title: `${NATION[b.to].name}: zarf savaşta kayboldu`, body: `Savaş çıkınca rüşveti alan memur ortadan kayboldu. ${usd(b.usd)} gitti.`, tone: 'kotu', kind: 'sirket' });
    } else if (!(worth > 0)) {
      s.cash += b.usd * s.macro.fx;
      n.spent -= b.usd;
      addNews(s, { title: `${NATION[b.to].name}: zarf geri döndü`, body: `${name} için devredilecek pay kalmamış. Paran iade edildi.`, tone: 'notr', kind: 'sirket' });
    } else if (chance(s, bribeOdds(s, b.to, b.tier))) {
      grant(s, n, b.to, b.kind, worth);
      // Elinde yer varsa işletmenin başına doğrudan sen geçersin
      if (runningFields(s).length < MAX_RUN) n.rights = n.rights?.map((r) => (r.to === b.to && r.kind === b.kind && !r.run ? { ...r, run: newRun(s.day) } : r));
      note(s, n, `${name} rüşvetle alındı`, worth);
      addNews(s, { title: `${name} artık ${s.holdingName} yönetiminde`, body: `${usd(b.usd)} tutan zarf işe yaradı: ${usd(worth)} değerinde 30 yıllık işletme hakkı senin. Ülkeler sekmesinde, Haklar bölümünden yönet.`, tone: 'iyi', kind: 'sirket' });
    } else if (chance(s, bribeRisk(s, b.to))) {
      const fine = Math.min(b.usd * 0.5, (Math.max(0, s.cash) / s.macro.fx) * 0.5);
      s.cash -= fine * s.macro.fx;
      n.spent += fine;
      touch(n, b.to, { ban: s.day + BRIBE_BAN, trust: n.list[b.to].trust - 20, stress: n.list[b.to].stress + 4 });
      note(s, n, `${NATION[b.to].name}: rüşvet ortaya çıktı, ceza`, -fine);
      addNews(s, { title: `${NATION[b.to].name}: rüşvet ortaya çıktı`, body: `Zarfın fotoğrafı gazetelerde. ${usd(fine)} ceza kesildi, ülkeye ${BRIBE_BAN} gün giremezsin.`, tone: 'kotu', kind: 'sirket' });
    } else {
      addNews(s, { title: `${NATION[b.to].name}: rüşvet sonuç vermedi`, body: `Memur parayı aldı, telefonunu kapattı. ${usd(b.usd)} gitti.`, tone: 'kotu', kind: 'sirket' });
    }
  }
}

/* Sahayı şirket gibi yönetmek */

export const runningFields = (s: GameState) => (s.nations?.rights ?? []).filter((r) => r.run && !r.run.left);
const editField = (prev: GameState, id: number, cost: number, fn: (r: RightRun) => RightRun, message: string): Result => {
  const r = prev.nations?.rights?.find((x) => x.id === id);
  if (!prev.nations || !r?.run || r.run.left) return fail('Bu işletmeyi şu an sen yönetmiyorsun.');
  if (prev.cash < cost * prev.macro.fx) return fail('Kasada yeterli nakit yok.');
  const run = fn(r.run);
  const s = draft(prev, prev.nations);
  s.cash -= cost * s.macro.fx;
  s.nations.rights = s.nations.rights?.map((x) => (x === r ? { ...r, run } : x));
  return { ok: true, state: s, message };
};
export function takeOver(prev: GameState, id: number): Result {
  const r = prev.nations?.rights?.find((x) => x.id === id);
  if (!prev.nations || !r) return fail('Hak bulunamadı.');
  if (r.run && !r.run.left) return fail('Zaten sen yönetiyorsun.');
  if (runningFields(prev).length >= MAX_RUN) return fail(`Aynı anda en çok ${MAX_RUN} işletme yönetebilirsin. Birini yerel müdüre bırak.`);
  const s = draft(prev, prev.nations);
  const run: RightRun = r.run ? { ...r.run, left: undefined, since: s.day } : newRun(s.day);
  s.nations.rights = s.nations.rights?.map((x) => (x === r ? { ...r, run } : x));
  return { ok: true, state: s, message: `${fieldName(r)} artık senin yönetiminde.` };
}
export const leaveField = (prev: GameState, id: number) => editField(prev, id, 0, (r) => ({ ...r, left: true }), 'İşletme yerel müdüre bırakıldı. Geliri gelmeye devam eder.');
export function tuneField(prev: GameState, id: number, patch: Partial<Pick<RightRun, 'tempo' | 'crew' | 'share' | 'auto' | 'name'>>): Result {
  const { name, ...rest } = patch;
  const clean = name?.trim().slice(0, 28);
  return editField(prev, id, 0, (r) => ({ ...r, ...rest, ...(name === undefined ? {} : { name: clean || undefined }) }), name === undefined ? '' : 'İşletmenin adı değişti.');
}
export const careCost = (s: GameState, r: NationRight) => r.size * s.macro.usCpi * 0.0004 * (100 - (r.run?.cond ?? 100));
export function careField(prev: GameState, id: number): Result {
  const r = prev.nations?.rights?.find((x) => x.id === id);
  if (r?.run && r.run.cond > 98) return fail('Donanım zaten yeni gibi.');
  return editField(prev, id, r ? careCost(prev, r) : 0, (x) => ({ ...x, cond: 100 }), 'Bakım bitti, donanım yenilendi.');
}
/** Yatırımın bedeli kalan süreden bağımsızdır; süresi azalan hakta geri dönmeyebilir */
export const growCost = (s: GameState, r: NationRight) => r.size * s.macro.usCpi * 0.07 * (1 + 0.15 * (r.run?.level ?? 0));
export function growField(prev: GameState, id: number): Result {
  const r = prev.nations?.rights?.find((x) => x.id === id);
  if (!r) return fail('Hak bulunamadı.');
  if ((r.run?.level ?? 0) >= MAX_LEVEL) return fail('Bu işletme en büyük hâline ulaştı.');
  return editField(prev, id, growCost(prev, r), (x) => ({ ...x, level: x.level + 1, gain: x.gain + 1 }), WORK[r.kind].grew);
}
/** Sahanın ay sonu: olaylar, gelir, yıpranma, otomatik bakım. `r` taslaktır; aylık geliri $ olarak döner */
function closeField(s: GameState, n: Nations, r: NationRight, run: RightRun, share: number): number {
  r.run = run;
  const books = fieldBooks(s, r, run);
  let got = books.profit * share;
  const W = WORK[r.kind];
  const name = fieldName(r);
  const tell = (title: string, body: string, tone: 'iyi' | 'kotu') => addNews(s, { title, body, tone, kind: 'sirket' });
  if (chance(s, crashOdds(run))) {
    const bill = books.sales * 0.4;
    got -= bill;
    run.cond -= 25;
    touch(n, r.to, { stress: n.list[r.to].stress + 3, trust: n.list[r.to].trust - 3 });
    tell(`${name}: kaza`, `${W.crash}. Onarım ve tazminat ${usd(bill)} tuttu. Usta ekip ve iyi bakım kazayı azaltır.`, 'kotu');
  } else if (run.share === 0 && n.list[r.to].stress > 60 && chance(s, 0.03)) {
    got = -(books.crew + books.run) * 0.5 * share;
    tell(`${name}: işçiler grevde`, 'Halk “buradan bize ne kalıyor?” diye soruyor. Bu ay satış yok. Yöreye pay ayırmak grevi önler.', 'kotu');
  } else if (W.find && chance(s, 0.006)) {
    r.size *= 1.08;
    tell(`${name}: ${W.find} bulundu`, 'İşletmenin geliri kalıcı olarak yüzde 8 arttı.', 'iyi');
  }
  run.cond = clamp(run.cond - wearOf(run), 15, 100);
  if (run.auto && run.cond < AUTO_CARE) {
    got -= careCost(s, r) * 1.15;
    run.cond = 100;
  }
  touch(n, r.to, { trust: n.list[r.to].trust + SHARES[run.share].trust, stress: n.list[r.to].stress + (run.tempo === 2 ? 0.3 : 0) });
  run.hist = [...run.hist, Math.round(got)].slice(-24);
  return got;
}

/** Ülke hakları geri alır; `pay` ödenen tazminatın oranı */
function takeBack(s: GameState, n: Nations, id: NationId, only: number | null, pay: number, why: string) {
  const gone = (n.rights ?? []).filter((r) => r.to === id && (only === null || r.id === only));
  if (!gone.length) return;
  const worth = gone.reduce((x, r) => x + rightWorth(s, r), 0);
  n.rights = (n.rights ?? []).filter((r) => !gone.includes(r));
  s.cash += worth * pay * s.macro.fx;
  n.lost += worth * (1 - pay);
  note(s, n, `${gone.length > 1 ? `${NATION[id].name}: ${gone.length} hak` : rightName(id, gone[0].kind)} geri alındı`, -worth * (1 - pay));
  addNews(s, { title: gone.length > 1 ? `${NATION[id].name} haklarını geri aldı` : `${rightName(id, gone[0].kind)} kamulaştırıldı`, body: `${why} ${pay ? `Değerinin ${pct(pay, 0)} kadarı tazminat olarak ödendi.` : 'Tazminat ödenmedi.'}`, tone: 'kotu', kind: 'sirket' });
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

/* Toplu işlemler */

const openTo = (s: GameState, id: NationId) => {
  const n = s.nations;
  return !!n && n.list[id].ban <= s.day && !inWar(n, id) && !n.loans.some((l) => l.to === id && (l.late || l.court)) && roomOf(s, id) >= LOAN_MIN;
};
/** Barıştaki bütün ülkelere verilebilecek toplam bütçe kredisi, $ */
export const totalRoom = (s: GameState) => NATION_IDS.reduce((x, id) => x + (openTo(s, id) ? roomOf(s, id) : 0), 0);
/** Tutarı barıştaki ülkelere borçlanma haklarına göre böler */
export function lendAll(prev: GameState, amount: number, days: number): Result {
  if (!prev.nations) return fail('Devlet masası henüz açılmadı.');
  if (!(amount > 0) || amount > prev.cash) return fail('Kasada yeterli nakit yok.');
  const dollars = amount / prev.macro.fx;
  const list = NATION_IDS.filter((id) => openTo(prev, id)).map((id) => ({ id, room: roomOf(prev, id) })).sort((a, b) => b.room - a.room);
  const sum = () => list.reduce((x, c) => x + c.room, 0);
  if (!list.length) return fail('Şu an borçlanabilecek ülke yok.');
  if (dollars > sum() * 1.000001) return fail(`Ülkeler toplam en çok ${usd(sum())} borçlanabilir.`);
  // Payı asgari tutarın altında kalan küçük ülkeler sıradan çıkar
  while (list.length > 1 && (dollars * list[list.length - 1].room) / sum() < LOAN_MIN) list.pop();
  const total = sum();
  if (dollars > total) return fail('Bu tutar dağıtılamıyor, biraz azalt.');
  const { news, newsSeq } = prev;
  const log = prev.nations.log;
  let s = prev;
  for (const c of list) {
    const r = lendTo(s, c.id, ((dollars * c.room) / total) * prev.macro.fx * (1 - 1e-12), 'butce', days);
    if (!r.ok) return r;
    s = r.state;
  }
  s = { ...s, news, newsSeq, nations: { ...s.nations!, log } };
  note(s, s.nations!, `${list.length} ülkeye bütçe kredisi`, -dollars);
  addNews(s, { title: `${s.holdingName}, ${list.length} ülkeye kredi açtı`, body: `Toplam ${usd(dollars)} dağıtıldı. Maliye bakanları kapında sıra oldu.`, tone: 'iyi', kind: 'sirket' });
  return { ok: true, state: s, message: `${list.length} ülkeye toplam ${usd(dollars)} kredi verildi.` };
}

export type BulkOp = 'yardim' | 'medya' | 'secim';
/** Toplu işlemin uygulanacağı ülkeler: ucuzdan pahalıya, kasanın yettiği kadar */
export function bulkPlan(s: GameState, op: BulkOp): { ids: NationId[]; cost: number } {
  const n = s.nations;
  const ids: NationId[] = [];
  let cost = 0;
  if (!n) return { ids, cost };
  const fit = NATION_IDS.filter((id) => !opBlock(s, id, op) && (op === 'yardim' ? n.list[id].mine > 0 && n.list[id].stress > 20 : !n.list[id].mine));
  for (const id of fit.sort((a, b) => gdpOf(s, a) - gdpOf(s, b))) {
    const c = opCost(s, id, op);
    if ((cost + c) * s.macro.fx > s.cash) break;
    ids.push(id);
    cost += c;
  }
  return { ids, cost };
}
export function bulkOp(prev: GameState, op: BulkOp): Result {
  const { ids, cost } = bulkPlan(prev, op);
  if (!prev.nations || !ids.length) return fail('Uygun ülke yok ya da kasan yetmiyor.');
  const log = prev.nations.log;
  let s = prev;
  for (const id of ids) {
    const r = startOp(s, id, op);
    if (!r.ok) continue;
    s = r.state;
  }
  s = { ...s, nations: { ...s.nations!, log } };
  note(s, s.nations!, `${ids.length} ülkede ${OPS[op].name.toLocaleLowerCase('tr')}`, -cost);
  return { ok: true, state: s, message: `${ids.length} ülkede uygulandı: ${usd(cost)}.` };
}

/** Yönetimi dost ülkenin masaya oturmasını ister */
export function callTruce(prev: GameState, id: NationId): Result {
  const n0 = prev.nations;
  const w = n0 && warOf(n0, id);
  if (!n0 || !w) return fail('Süren bir savaş yok.');
  if (!n0.list[w.a].mine && !n0.list[w.b].mine) return fail('Taraflardan birinin yönetimi dostun olmalı.');
  if (w.called) return fail('Bu savaşta çağrını zaten yaptın.');
  if (w === n0.war && openInsider(prev)) return fail(INSIDER);
  const s = draft(prev, n0);
  putWar(s.nations, w, { ...w, called: true, peace: Math.min(97, w.peace + 30) });
  addNews(s, { title: `${s.holdingName} ateşkes çağrısı yaptı`, body: 'Dost yönetim masaya oturmayı kabul etti. Karşı taraf şartları inceliyor.', tone: 'iyi', kind: 'piyasa' });
  return { ok: true, state: s, message: 'Barış görüşmeleri hızlandı.' };
}

export const SUMMIT_POWER = 55;
export const summitCost = (s: GameState) => 40e9 * s.macro.usCpi;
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
  addNews(s, { title: `${s.holdingName} dünya zirvesi topluyor`, body: 'Ülkelerin liderleri bir ay sonra aynı masada. Anlaşma çıkacağı kesin değil.', tone: 'notr', kind: 'piyasa' });
  return { ok: true, state: s, message: 'Davetiyeler gitti. Zirve 30 gün sonra.' };
}

/* ---------- Zamanın akışı ---------- */

const fresh = (id: NationId): Nation => ({ gdp: NATION[id].gdp, stress: NATION[id].stress, trust: 30, sway: 0, mine: 0, ban: 0, aid: 0, ruin: 0 });
/** Eski kaydı bugünkü ülke listesine taşır: ilk sürümün hayalî ülkeleri gerçek karşılığına döner, eksikler eklenir */
export function fillNations(s: GameState): GameState {
  const n = s.nations;
  if (!n || NATION_IDS.every((id) => n.list[id])) return s;
  const to = (id: NationId): NationId => OLD_NATIONS[id]?.id ?? id;
  const war = (w: War): War => ({ ...w, a: to(w.a), b: to(w.b), armed: w.armed.map(to) });
  const list = Object.fromEntries(NATION_IDS.map((id) => [id, n.list[id] ?? fresh(id)])) as Record<NationId, Nation>;
  for (const [old, x] of Object.entries(OLD_NATIONS)) {
    const was = (n.list as Record<string, Nation | undefined>)[old];
    if (was) list[x.id] = { ...was, gdp: (was.gdp / x.gdp) * NATION[x.id].gdp };
  }
  return {
    ...s,
    nations: { ...n, list, rank: Math.min(n.rank, 1), log: [], loans: n.loans.map((l) => ({ ...l, to: to(l.to) })), ops: n.ops.map((o) => ({ ...o, to: to(o.to) })), war: n.war && war(n.war), ...(n.fronts ? { fronts: n.fronts.map(war) } : {}) },
  };
}

function open(s: GameState) {
  s.nations = {
    list: Object.fromEntries(NATION_IDS.map((id) => [id, { ...fresh(id), stress: clamp(NATION[id].stress + normal(s) * 5, 5, 90), trust: 25 + rand(s) * 10 }])) as Record<NationId, Nation>,
    loans: [], ops: [], war: null, summit: null, summitRest: 0, seq: 0, lent: 0, earned: 0, lost: 0, spent: 0, owed: 0, wars: 0, peace: 0, rank: 0, log: [],
  };
  if (!s.saga) s.sagaRest = Math.min(s.sagaRest, s.day + 20);
  addNews(s, { title: 'Devletler kapını çalıyor', body: `${s.holdingName} artık ülkelere borç verecek kadar büyük. Alt menüden Ülkeler sekmesine gir.`, tone: 'iyi', kind: 'sirket' });
}

/** Kimin kiminle savaşacağını belirler; `main` dünya gündemi olan büyük savaştır */
function startWar(s: GameState, n: Nations, main: boolean) {
  // İki dost yönetim birbiriyle savaşmaz
  const pairs = NATION_IDS.filter((id) => id < NATION[id].rival && !(n.list[id].mine && n.list[NATION[id].rival].mine) && !inWar(n, id));
  if (!pairs.length) return false;
  // Büyük savaş oyuncunun ölçeğine yakın ülkeler arasında çıkar: üç adaydan serveti en çok zorlayanı
  const far = (id: NationId) => Math.abs(Math.log((gdpOf(s, id) + gdpOf(s, NATION[id].rival)) / Math.max(1e9, netWorthUsd(s) * 3)));
  const a = main ? [pick(s, pairs), pick(s, pairs), pick(s, pairs)].sort((x, y) => far(x) - far(y))[0] : pick(s, pairs);
  const b = NATION[a].rival;
  const w: War = { a, b, from: s.day, front: normal(s) * 8, peace: 0, skill: [0.7 + rand(s) * 0.8, 0.7 + rand(s) * 0.8], armed: [], help: 0, priced: 0, called: false, exposed: false };
  if (main) n.war = w;
  else n.fronts = [...(n.fronts ?? []), w];
  n.wars += 1;
  for (const id of [a, b]) touch(n, id, { stress: n.list[id].stress + 12 });
  addNews(s, { title: `${NATION[a].name} ile ${NATION[b].name} savaşa girdi`, body: main ? 'İki taraf da para arıyor. Ülkeler sekmesinden birini fonlayabilir ya da barışı destekleyebilirsin.' : 'Bölgesel bir çatışma; piyasalar şimdilik sakin. İki taraf da para arıyor.', tone: 'kotu', kind: 'piyasa' });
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
  const base = (id: NationId, i: 0 | 1) => mean * (gdpOf(s, id) / mean) ** 0.4 * 0.04 * w.skill[i] + reached(s, n, id, 'savunma') * 0.06;
  const [a, b] = [base(w.a, 0), base(w.b, 1)];
  // Zayıf kalan tarafa dış destek gelebilir
  return a < b ? [a + w.help * (b - a), b] : [a, b + w.help * (a - b)];
}

function stepWar(s: GameState, n: Nations, old: War) {
  const main = old === n.war;
  const w = { ...old };
  putWar(n, old, w);
  const sides = [w.a, w.b];
  const [a, b] = powers(s, w);
  const push = (a - b) / (a + b);
  // Savaşta kesinlik yoktur: ara sıra cephe bir günde yön değiştirir
  const turn = chance(s, 1 / 45) ? (chance(s, clamp(0.5 + push * 0.6, 0.2, 0.8)) ? 1 : -1) * (18 + rand(s) * 22) : 0;
  w.front = clamp(w.front + push * 2.4 + normal(s) * 3 + turn, -100, 100);
  if (turn && Math.abs(w.front) < 100) addNews(s, { title: `${NATION[turn > 0 ? w.a : w.b].name} cepheyi yardı`, body: 'Bir gecede savaşın yönü değişti. Karşı taraf geri çekiliyor.', tone: 'notr', kind: 'piyasa' });
  const calm = sides.reduce((x, id) => x + reached(s, n, id, 'baris') / (gdpOf(s, id) * ROOM), 0);
  const arms = sides.reduce((x, id) => x + reached(s, n, id, 'savunma') / (gdpOf(s, id) * ROOM), 0);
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
  if (main) {
    const goal = 0.8 * clamp(Math.max(w.peace, Math.abs(w.front)) / 100, 0, 1);
    const end = SCENARIOS.find((x) => x.id === 'savas')?.end;
    if (end) jolt(s, { ...end, id: 'gundem-savas', weight: 0 }, goal - w.priced);
    w.priced = goal;
  }
  if (Math.abs(w.front) >= 100) endWar(s, n, w, w.front > 0 ? w.a : w.b);
  else if (w.peace >= 100) endWar(s, n, w, null);
}

function endWar(s: GameState, n: Nations, w: War, winner: NationId | null) {
  const main = w === n.war;
  putWar(n, w, null);
  const close = (title: string, body: string) => (main ? endSaga(s, title, body, 1 - w.priced) : addNews(s, { title, body, tone: 'iyi', kind: 'piyasa' }));
  const mediator = w.called || n.loans.some((l) => l.why === 'baris' && (l.to === w.a || l.to === w.b));
  for (const id of [w.a, w.b]) touch(n, id, { ruin: s.day + 540, gdp: n.list[id].gdp * (winner && id !== winner ? 0.9 : 0.96) });
  if (!winner) {
    if (mediator) {
      n.peace += 1;
      for (const id of [w.a, w.b]) touch(n, id, { trust: n.list[id].trust + 15 });
      s.firms = s.firms.map((f) => ({ ...f, brand: Math.min(100, f.brand + 4) }));
    }
    note(s, n, `${NATION[w.a].name} ile ${NATION[w.b].name} ateşkes imzaladı`);
    close(`${NATION[w.a].name} ile ${NATION[w.b].name} ateşkes imzaladı`, mediator ? 'İmza töreninde senin adın da geçti. Sınırlar açılıyor, onarım başlıyor.' : main ? 'Hava sahaları açılıyor, petrol geriliyor. Onarım için inşaatçılara gün doğdu.' : 'Sınır kapıları açılıyor, iki ülke de yaralarını sarıyor.');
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
  else takeBack(s, n, loser, null, 0, 'Savaşı kaybeden ülkenin yeni yönetimi eski sözleşmeleri yırttı.');
  note(s, n, `${NATION[winner].name} savaşı kazandı`);
  close(`Savaş bitti: ${NATION[winner].name} kazandı`, `${NATION[loser].name} teslim oldu. ${seat ? 'Yeni yönetim senin dostların.' : 'Başkentte yeni bir yönetim kuruluyor.'}`);
  if (lost + halved > 0) {
    note(s, n, `${NATION[loser].dat} verdiğin para battı`, -(lost + halved));
    addNews(s, { title: `${NATION[loser].dat} verdiğin para battı`, body: `Yenilen ülkenin yeni yönetimi eski borcu tanımıyor. ${usd(lost + halved)} silindi.`, tone: 'kotu', kind: 'sirket' });
  }
}

/** Seçimin ya da halk hareketinin sonucu; `quiet` haberi toplu özete bırakır */
function finishOp(s: GameState, n: Nations, o: NationOp, quiet: boolean): 'zafer' | 'kayip' | null {
  const x = n.list[o.to];
  const name = NATION[o.to].name;
  if (inWar(n, o.to)) {
    // Savaş çıkınca sandık ertelenir
    n.ops.push({ ...o, due: s.day + 30 });
    return null;
  }
  if (chance(s, opOdds(s, o.to, o.op))) {
    touch(n, o.to, { mine: s.day, trust: x.trust + 10, stress: x.stress - 10 });
    if (quiet) return 'zafer';
    note(s, n, `${name} yönetimi artık dostun`);
    addNews(s, { title: `${name}: yönetim değişti`, body: `${o.op === 'secim' ? 'Desteklediğin aday sandıktan birinci çıktı.' : 'Meydanlar kazandı, eski yönetim ülkeyi terk etti.'} Maden ve liman imtiyazları sana açıldı.`, tone: 'iyi', kind: 'sirket' });
    return 'zafer';
  }
  const caught = chance(s, o.op === 'secim' ? 0.35 : 0.7);
  if (caught) {
    touch(n, o.to, { trust: x.trust - 40, sway: 0, ban: s.day + 360, stress: x.stress + 5 });
    if (o.op === 'hareket') n.loans = n.loans.map((l) => (l.to === o.to && !l.court ? { ...l, late: l.late || s.day } : l));
  } else touch(n, o.to, { trust: x.trust - 10 });
  if (quiet) return 'kayip';
  note(s, n, `${name}: ${OPS[o.op].name.toLocaleLowerCase('tr')} tutmadı`);
  addNews(s, {
    title: caught ? `${name} ${s.holdingName} adını sınır dışı etti` : `${name}: desteklediğin taraf kaybetti`,
    body: caught ? `İçişlerine karıştığın ortaya çıktı. Bir yıl boyunca bu ülkede iş yapamazsın.${o.op === 'hareket' ? ' Alacakların donduruldu.' : ''}` : 'Harcadığın para gitti ama adın temiz kaldı.',
    tone: 'kotu', kind: 'sirket',
  });
  return 'kayip';
}

const goLate = (s: GameState, n: Nations, l: NationLoan) => {
  l.late = s.day;
  // Ülke, borcun en az üçte birini karşılayan haklardan birini önerir; yoksa elindeki en değerliyi
  const kinds = RIGHT_IDS.map((k) => ({ k, v: freeRight(s, l.to, k) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
  const fit = kinds.filter((x) => x.v >= l.usd * SWAP.offer * 0.33);
  if (kinds.length) l.offer = (fit.length ? pick(s, fit) : kinds[0]).k;
  // Büyük alacakta karar oyuncunun önüne gelir
  if (l.offer && !s.pending && s.firms.length && l.usd * s.macro.fx > netWorth(s) * 0.003) s.pending = { id: 'devlet_borc', firmId: null, amount: l.usd * s.macro.fx, ref: l.id };
  touch(n, l.to, { stress: n.list[l.to].stress + 4 });
  addNews(s, { title: `${NATION[l.to].name} borcunu ödeyemiyor`, body: `${usd(l.usd)} alacağın gecikti. ${l.offer ? `Borca karşılık hak öneriyorlar: ${rightName(l.to, l.offer)}.` : 'Uzatabilir, indirimle kapatabilir ya da dava açabilirsin.'}`, tone: 'kotu', kind: 'sirket' });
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
  if (s.saga?.id === 'savas' && !n.war && !startWar(s, n, true)) endSaga(s, 'Kriz büyümeden kapandı', 'Bütün komşular aynı masada anlaştı.', 1);
  if ((n.fronts?.length ?? 0) < 2 && s.day >= s.sagaRest - 100 && chance(s, 1 / 70)) startWar(s, n, false);
  for (const w of warsOf(n)) stepWar(s, n, w);

  if (n.bribes?.length) openEnvelopes(s, n);

  const due = n.ops.filter((o) => o.due <= s.day);
  n.ops = n.ops.filter((o) => o.due > s.day);
  const many = due.length > 3;
  const ends = due.map((o) => finishOp(s, n, o, many));
  if (many) {
    const won = ends.filter((x) => x === 'zafer').length;
    const gone = ends.filter((x) => x === 'kayip').length;
    note(s, n, `Seçimler bitti: ${won} zafer, ${gone} yenilgi`);
    addNews(s, { title: `Seçim gecesi: ${won} ülkede yönetim değişti`, body: `Desteklediğin adaylar ${won} ülkede kazandı, ${gone} ülkede kaybetti.${gone ? ' Adın ortaya çıkan ülkeler kapısını bir yıl kapattı.' : ''}`, tone: won >= gone ? 'iyi' : 'kotu', kind: 'sirket' });
  }

  if (n.summit && n.summit.due <= s.day) {
    const same = s.saga?.id === n.summit.saga;
    n.summit = null;
    if (!same) addNews(s, { title: 'Zirve tebrik törenine döndü', body: 'Kriz, liderler gelmeden kendiliğinden bitti.', tone: 'notr', kind: 'piyasa' });
    else if (chance(s, 0.55)) endSaga(s, undefined, `${s.holdingName} zirvesinden ortak karar çıktı. Kriz geride kalıyor.`, 1);
    else addNews(s, { title: 'Zirveden anlaşma çıkmadı', body: 'Liderler el sıkıştı, fotoğraf çektirdi, dağıldı. Kriz sürüyor.', tone: 'kotu', kind: 'piyasa' });
  }

  const paid = n.loans.filter((l) => !l.court && !l.late && l.due <= s.day).length > 3;
  let back = 0;
  let count = 0;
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
        back += l.usd;
        count += 1;
        if (!paid) note(s, n, `${NATION[l.to].name} borcunu kapattı`, l.usd);
        if (!paid) addNews(s, { title: `${NATION[l.to].name} borcunu ödedi`, body: `${usd(l.usd)} ana para kasana döndü. Toplam faiz kazancın ${usd(l.got)}.`, tone: 'iyi', kind: 'sirket' });
        l.usd = 0;
      }
    }
  }
  n.loans = n.loans.filter((l) => l.usd > 0);
  if (paid && count) {
    note(s, n, `${count} ülke borcunu kapattı`, back);
    addNews(s, { title: `${count} ülke borcunu ödedi`, body: `Toplam ${usd(back)} ana para kasana döndü.`, tone: 'iyi', kind: 'sirket' });
  }

  const power = worldPower(s);
  const rank = RANKS.indexOf(rankOf(power));
  if (rank > n.rank) {
    n.rank = rank;
    addNews(s, { title: `Yeni unvanın: ${RANKS[rank].name}`, body: rank === RANKS.length - 1 ? 'Büyük başkentlerin hepsinde dostların yönetimde. Dünyada senden habersiz karar alınmıyor.' : `Dünya gücün ${Math.round(power)} oldu. Başkentlerde adın fısıldanıyor.`, tone: 'iyi', kind: 'zirve' });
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
  for (const old of n.rights ?? []) {
    const r = { ...old };
    n.rights = (n.rights ?? []).map((q) => (q.id === r.id ? r : q));
    const x = n.list[r.to];
    const share = Math.min(DAYS_PER_MONTH, s.day - r.from) / DAYS_PER_MONTH;
    const got = r.run && !r.run.left ? closeField(s, n, r, { ...r.run }, share) : rightIncome(s, r) * share;
    r.got += got;
    income += got;
    if (r.until <= s.day) {
      n.rights = n.rights.filter((q) => q.id !== r.id);
      addNews(s, { title: `${fieldName(r)}: süre doldu`, body: `30 yılda ${usd(r.got)} kazandırdı ve ülkeye geri döndü.`, tone: 'notr', kind: 'sirket' });
    } else if (!inWar(n, r.to) && chance(s, (0.0008 + 0.012 * (x.stress / 100) ** 2 * (1 - x.trust / 100)) * (x.mine ? 0.2 : 1) * seizeRisk(r.run))) {
      takeBack(s, n, r.to, r.id, 0.4, 'Meclis “kaynaklarımız bizimdir” diyerek hakkı iptal etti.');
    }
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
  if (!n || (!n.loans.length && !n.rights?.length)) return;
  const got = nationsValue(s) * 0.7;
  s.cash += got;
  s.nations = { ...n, loans: [], rights: [], lost: n.lost + Math.max(0, n.loans.reduce((x, l) => x + l.usd, 0) + rightsValue(s) - got / s.macro.fx) };
  addNews(s, { title: 'Haciz: devlet alacakların satıldı', body: 'Alacaklılar kredi sözleşmelerine ve işletme haklarına el koydu.', tone: 'kotu', kind: 'sirket' });
}
