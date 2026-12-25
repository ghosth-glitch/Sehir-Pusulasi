import { advanceDay, createGame, migrate, type Result } from '@/game/engine';
import { hireDesk, deskWage } from '@/game/desk';
import { openFuture } from '@/game/futures';
import {
  callTruce, insiderAssets, lendTo, lentTo, loanWorth, mineCount, NATION, NATION_IDS, NATIONS_UNLOCK_USD, nationsValue, opBlock, opCost, RANKS, rankOf, roomOf, seizeNations, sellLoan, solveLate, startOp, stepNations, tributeOf, worldPower,
} from '@/game/nations';
import type { GameState, NationId } from '@/game/types';
import { netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const base = (seed: number, cash = 1e13): GameState => ({ ...createGame('A', 'B', seed), tutorial: null, cash, nextChoiceDay: 1e9 });
const tick = (s: GameState) => advanceDay({ ...s, pending: null, yearReport: null });
const opened = (seed = 1, cash = 1e13) => { let s = base(seed, cash); for (let i = 0; i < 10 && !s.nations; i++) s = tick(s); return s; };
const atWar = (seed = 1) => { let s = opened(seed); for (let i = 0; i < 900 && !s.nations?.war; i++) s = tick(s); if (!s.nations?.war) throw new Error('savaş çıkmadı'); return s; };
const full = (s: GameState, id: NationId, why: Parameters<typeof lendTo>[3], days = 360, part = 1) => ok(lendTo(s, id, roomOf(s, id) * part * s.macro.fx, why, days));
const all = (s: GameState): GameState => ({ ...s, nations: { ...s.nations!, list: Object.fromEntries(NATION_IDS.map((id) => [id, { ...s.nations!.list[id], mine: 1 }])) as NonNullable<GameState['nations']>['list'] } });

test('devletler yalnız büyük servete açılır', () => {
  const poor = opened(1, NATIONS_UNLOCK_USD * 0.5 * 48);
  expect(poor.nations).toBeUndefined();
  expect(lendTo(poor, 'tunar', 1e10, 'butce', 360).ok).toBe(false);
  expect(opened().nations).toBeDefined();
});

test('kredi sınırları geçersiz tutarı geri çevirir; vermek servet kazandırmaz', () => {
  const s = opened();
  for (const x of [NaN, -5, 0, 1000, roomOf(s, 'tunar') * s.macro.fx * 1.1, Infinity]) expect(lendTo(s, 'tunar', x, 'butce', 360).ok).toBe(false);
  expect(lendTo(s, 'tunar', 1e10, 'savunma', 360).ok).toBe(false);
  expect(lendTo(s, 'tunar', 1e10, 'butce', 7).ok).toBe(false);
  const t = full(s, 'tunar', 'butce');
  expect(netWorth(t)).toBeLessThan(netWorth(s));
  expect(netWorth(ok(sellLoan(t, t.nations!.loans[0].id)))).toBeLessThan(netWorth(t));
  expect(s.nations!.loans).toHaveLength(0);
});

test('vadesinde ödenen kredi ana para ve faizi tam bir kez getirir', () => {
  let s = full(opened(3), 'doruk', 'butce', 180, 0.5);
  s = { ...s, sagaRest: 1e9, saga: null };
  const lent = lentTo(s, 'doruk');
  while (s.nations!.loans.length) s = tick(s);
  expect(s.nations!.lost).toBe(0);
  expect(s.nations!.earned / lent).toBeGreaterThan(0.03);
  expect(s.nations!.earned / lent).toBeLessThan(0.06);
});

test('yenilen tarafın savunma kredisi tamamen, ötekiler yarı yarıya batar', () => {
  let s = atWar();
  const { a, b } = s.nations!.war!;
  s = full(full(s, a, 'savunma', 360, 0.5), a, 'baris', 360, 0.5);
  const [arms, peace] = s.nations!.loans.map((l) => l.usd);
  const value = nationsValue(s);
  const g: GameState = { ...s, nations: { ...s.nations!, war: { ...s.nations!.war!, front: -99.99, peace: 0, skill: [0.01, 50] } } };
  expect(nationsValue(g)).toBeLessThan(value * 0.45);
  while (g.nations!.war) stepNations(g);
  expect(g.nations!.loans).toHaveLength(1);
  expect(g.nations!.loans[0].usd).toBeCloseTo(peace / 2, 0);
  expect(g.nations!.lost).toBeCloseTo(arms + peace / 2, 0);
  expect(g.saga).toBeNull();
  expect(g.news.some((n) => n.title === `${NATION[a].dat} verdiğin para battı`)).toBe(true);
  expect(g.news.some((n) => n.title.includes(`${NATION[b].name} kazandı`))).toBe(true);
});

test('savunma parası cepheyi, barış parası ateşkesi iter; sonuç garanti değildir', () => {
  const play = (seed: number, how: 'yok' | 'silah' | 'baris') => {
    let s = atWar(seed);
    const w = s.nations!.war!;
    if (how === 'silah') s = full(s, w.a, 'savunma');
    if (how === 'baris') s = full(full(s, w.a, 'baris'), w.b, 'baris');
    let last = w;
    while (s.nations!.war) { last = s.nations!.war; s = tick(s); }
    return { days: s.day - w.from, front: last.front };
  };
  const seeds = Array.from({ length: 14 }, (_, i) => i + 1);
  const mean = (how: 'yok' | 'silah' | 'baris') => { const r = seeds.map((k) => play(k, how)); return { days: r.reduce((n, x) => n + x.days, 0) / r.length, front: r.reduce((n, x) => n + x.front, 0) / r.length, list: r }; };
  const [none, arms, peace] = [mean('yok'), mean('silah'), mean('baris')];
  expect(arms.front).toBeGreaterThan(none.front + 8);
  expect(arms.list.some((x) => x.front < 0)).toBe(true);
  expect(peace.days).toBeLessThan(none.days);
  expect(none.days).toBeLessThan(260);
});

test('savaşta taraf olan oyuncu etkilenecek piyasada kaldıraç kullanamaz', () => {
  let s = atWar();
  const { a } = s.nations!.war!;
  expect(insiderAssets(s)).toHaveLength(0);
  const bet = ok(openFuture(s, 'petrol', -1, 2, 1e6, 1e13));
  expect(lendTo(bet, a, 1e10, 'baris', 360).ok).toBe(false);
  s = full(s, a, 'baris');
  expect(openFuture(s, 'petrol', -1, 2, 1e6, 1e13).ok).toBe(false);
});

test('yönetim değişikliği etki ister, para ister ve başarınca gelir getirir', () => {
  const s = opened(2);
  expect(opBlock(s, 'lirya', 'secim')).toMatch(/Etkin/);
  let wins = 0;
  for (let k = 0; k < 24; k++) {
    let g = ok(startOp(full({ ...s, rng: k * 7919, sagaRest: 1e9 }, 'lirya', 'butce', 720), 'lirya', 'medya'));
    const cash = g.cash;
    const cost = opCost(g, 'lirya', 'secim') * g.macro.fx;
    g = ok(startOp(g, 'lirya', 'secim'));
    expect(cash - g.cash).toBeCloseTo(cost, 0);
    expect(startOp(g, 'lirya', 'hareket').ok).toBe(false);
    for (let i = 0; i < 121; i++) g = tick(g);
    if (g.nations!.list.lirya.mine) { wins++; expect(tributeOf(g, 'lirya')).toBeGreaterThan(0); } else expect(tributeOf(g, 'lirya')).toBe(0);
  }
  expect(wins).toBeGreaterThan(4);
  expect(wins).toBeLessThan(22);
});

test('sekiz dost yönetim dünya hâkimiyetidir; o zaman aralarında savaş çıkmaz', () => {
  let s = all(opened());
  expect(worldPower(s)).toBeCloseTo(100, 5);
  expect(rankOf(worldPower(s))).toBe(RANKS[RANKS.length - 1]);
  for (let i = 0; i < 1500; i++) { s = all(tick(s)); expect(s.nations!.war).toBeNull(); expect(s.saga?.id).not.toBe('savas'); }
  expect(s.goals).toEqual(expect.arrayContaining(['yonetim', 'hakim']));
  expect(mineCount(s)).toBe(8);
});

test('geciken borç: uzatma bir kez, indirim ve dava para basmaz', () => {
  const s = full(opened(), 'tunar', 'butce');
  const late: GameState = { ...s, nations: { ...s.nations!, loans: s.nations!.loans.map((l) => ({ ...l, late: s.day })) } };
  const [l] = late.nations!.loans;
  expect(solveLate(s, l.id, 'indirim').ok).toBe(false);
  expect(netWorth(ok(solveLate(late, l.id, 'indirim')))).toBeLessThan(netWorth(late));
  const again = ok(solveLate(late, l.id, 'uzat'));
  const twice: GameState = { ...again, nations: { ...again.nations!, loans: again.nations!.loans.map((x) => ({ ...x, late: 5 })) } };
  expect(solveLate(twice, l.id, 'uzat').ok).toBe(false);
  let c = ok(solveLate(late, l.id, 'dava'));
  for (let i = 0; i < 241; i++) c = tick(c);
  expect(c.nations!.loans).toHaveLength(0);
  const back = 1 - c.nations!.lost / l.usd;
  expect(back).toBeGreaterThan(0.2);
  expect(back).toBeLessThan(0.8);
});

test('ateşkes çağrısı dost yönetim ister ve bir kez yapılır', () => {
  const s = atWar();
  expect(callTruce(s).ok).toBe(false);
  const g = ok(callTruce(all(s)));
  expect(g.nations!.war!.peace).toBeGreaterThan(s.nations!.war!.peace + 25);
  expect(callTruce(g).ok).toBe(false);
});

test('kayıt, haciz ve sayılar sağlam kalır', () => {
  let s = atWar(4);
  s = full(s, s.nations!.war!.a, 'savunma', 360, 0.4);
  for (let i = 0; i < 400; i++) s = tick(s);
  expect(migrate(JSON.parse(JSON.stringify(s)))).toEqual(JSON.parse(JSON.stringify(s)));
  for (const id of NATION_IDS) for (const v of Object.values(s.nations!.list[id])) expect(Number.isFinite(v)).toBe(true);
  const g = { ...full(opened(), 'vestin', 'butce') };
  const cash = g.cash;
  const worth = loanWorth(g, g.nations!.loans[0]) * g.macro.fx;
  seizeNations(g);
  expect(g.cash - cash).toBeCloseTo(worth * 0.7, 0);
  expect(nationsValue(g)).toBe(0);
});

test('yatırım masasının maaşı kasadan gerçekten çıkar', () => {
  const s = ok(hireDesk({ ...base(1, 1e9), day: 29 }, 1));
  const without = tick({ ...s, desk: { ...s.desk, level: 0 } });
  const gap = without.cash - tick(s).cash;
  expect(gap).toBeGreaterThan(deskWage(s) * 0.7);
  expect(gap).toBeLessThan(deskWage(s) * 1.3);
});
