import { CHOICES } from '@/game/choices';
import { advanceDay, answerChoice, createGame, migrate, openFirm, type Result } from '@/game/engine';
import { hireDesk, deskWage } from '@/game/desk';
import { openFuture } from '@/game/futures';
import {
  bulkOp, bulkPlan, buyRight, callTruce, closeNations, freeRight, gdpOf, insiderAssets, lendAll, RIGHT_IDS, rightWorth, sellRight, swapCover, swapRight, totalRoom, warsOf, lendTo, lentTo, loanWorth, mineCount, NATION, NATION_IDS, NATIONS_UNLOCK_USD, nationsValue, opBlock, opCost, RANKS, rankOf, roomOf, seizeNations, sellLoan, solveLate, startOp, stepNations, tributeOf, worldPower,
} from '@/game/nations';
import type { GameState, NationId } from '@/game/types';
import { netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const base = (seed: number, cash = 1e17): GameState => ({ ...createGame('A', 'B', seed), tutorial: null, cash, nextChoiceDay: 1e9 });
const tick = (s: GameState) => advanceDay({ ...s, pending: null, yearReport: null });
const opened = (seed = 1, cash = 1e17) => { let s = base(seed, cash); for (let i = 0; i < 10 && !s.nations; i++) s = tick(s); return s; };
const atWar = (seed = 1) => { let s = opened(seed); for (let i = 0; i < 2000 && !s.nations?.war; i++) s = tick(s); if (!s.nations?.war) throw new Error('savaş çıkmadı'); return s; };
const full = (s: GameState, id: NationId, why: Parameters<typeof lendTo>[3], days = 360, part = 1) => ok(lendTo(s, id, roomOf(s, id, why) * part * s.macro.fx, why, days));
const all = (s: GameState): GameState => ({ ...s, nations: { ...s.nations!, list: Object.fromEntries(NATION_IDS.map((id) => [id, { ...s.nations!.list[id], mine: 1 }])) as NonNullable<GameState['nations']>['list'] } });

test('devletler yalnız büyük servete açılır', () => {
  const poor = opened(1, NATIONS_UNLOCK_USD * 0.5 * 48);
  expect(poor.nations).toBeUndefined();
  expect(lendTo(poor, 'zambiya', 1e10, 'butce', 360).ok).toBe(false);
  expect(opened().nations).toBeDefined();
});

test('kredi sınırları geçersiz tutarı geri çevirir; vermek servet kazandırmaz', () => {
  const s = opened();
  for (const x of [NaN, -5, 0, 1000, roomOf(s, 'zambiya') * s.macro.fx * 1.1, Infinity]) expect(lendTo(s, 'zambiya', x, 'butce', 360).ok).toBe(false);
  expect(lendTo(s, 'zambiya', 1e10, 'savunma', 360).ok).toBe(false);
  expect(lendTo(s, 'zambiya', 1e10, 'butce', 7).ok).toBe(false);
  const t = full(s, 'zambiya', 'butce');
  expect(netWorth(t)).toBeLessThan(netWorth(s));
  expect(netWorth(ok(sellLoan(t, t.nations!.loans[0].id)))).toBeLessThan(netWorth(t));
  expect(s.nations!.loans).toHaveLength(0);
});

test('vadesinde ödenen kredi ana para ve faizi tam bir kez getirir', () => {
  let s = full(opened(3), 'abd', 'butce', 180, 0.5);
  s = { ...s, sagaRest: 1e9, saga: null };
  const lent = lentTo(s, 'abd');
  while (s.nations!.loans.length) s = tick(s);
  expect(s.nations!.lost).toBe(0);
  expect(s.nations!.earned / lent).toBeGreaterThan(0.03);
  expect(s.nations!.earned / lent).toBeLessThan(0.06);
});

test('yenilen tarafın savunma kredisi tamamen, ötekiler yarı yarıya batar', () => {
  let s = atWar();
  const { a, b } = s.nations!.war!;
  s = full(full(s, a, 'savunma', 360, 0.2), a, 'baris', 360, 0.5);
  const [arms, peace] = s.nations!.loans.map((l) => l.usd);
  const value = nationsValue(s);
  const g: GameState = { ...s, nations: { ...s.nations!, war: { ...s.nations!.war!, front: -99.99, peace: 0, skill: [0.01, 50] } } };
  g.nations!.fronts = [];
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
  // Hazırlık üç senaryoda aynıdır; durum değişmediği için bir kez hesaplanır
  const ready = new Map<number, GameState>();
  const play = (seed: number, how: 'yok' | 'silah' | 'baris') => {
    let s = ready.get(seed) ?? atWar(seed);
    ready.set(seed, s);
    const w = s.nations!.war!;
    if (how === 'silah') s = full(s, w.a, 'savunma');
    if (how === 'baris') s = full(full(s, w.a, 'baris'), w.b, 'baris');
    let last = w;
    while (s.nations!.war) { last = s.nations!.war; s = tick(s); }
    return { days: s.day - w.from, front: last.front };
  };
  const seeds = Array.from({ length: 30 }, (_, i) => i + 1);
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
  const bet = ok(openFuture(s, 'petrol', -1, 2, 1e6, 1e17));
  expect(lendTo(bet, a, 1e10, 'baris', 360).ok).toBe(false);
  s = full(s, a, 'baris');
  expect(openFuture(s, 'petrol', -1, 2, 1e6, 1e17).ok).toBe(false);
});

test('yönetim değişikliği etki ister, para ister ve başarınca gelir getirir', () => {
  const s = opened(2);
  expect(opBlock(s, 'yunanistan', 'secim')).toMatch(/Etkin/);
  let wins = 0;
  for (let k = 0; k < 24; k++) {
    let g = ok(startOp(full({ ...s, rng: k * 7919, sagaRest: 1e9 }, 'yunanistan', 'butce', 720), 'yunanistan', 'medya'));
    const cash = g.cash;
    const cost = opCost(g, 'yunanistan', 'secim') * g.macro.fx;
    g = ok(startOp(g, 'yunanistan', 'secim'));
    expect((cash - g.cash) / cost).toBeCloseTo(1, 6);
    expect(startOp(g, 'yunanistan', 'hareket').ok).toBe(false);
    for (let i = 0; i < 121; i++) g = tick(g);
    if (g.nations!.list.yunanistan.mine) { wins++; expect(tributeOf(g, 'yunanistan')).toBeGreaterThan(0); } else expect(tributeOf(g, 'yunanistan')).toBe(0);
  }
  expect(wins).toBeGreaterThan(4);
  expect(wins).toBeLessThan(22);
});

test('bütün ülkelerde dost yönetim dünya hâkimiyetidir; o zaman aralarında savaş çıkmaz', () => {
  let s = all(opened());
  expect(worldPower(s)).toBeCloseTo(100, 5);
  expect(rankOf(worldPower(s))).toBe(RANKS[RANKS.length - 1]);
  for (let i = 0; i < 1500; i++) { s = all(tick(s)); expect(warsOf(s.nations!)).toHaveLength(0); expect(s.saga?.id).not.toBe('savas'); }
  expect(s.goals).toEqual(expect.arrayContaining(['yonetim', 'hakim']));
  expect(mineCount(s)).toBe(NATION_IDS.length);
});

test('geciken borç: uzatma bir kez, indirim ve dava para basmaz', () => {
  const s = full(opened(), 'zambiya', 'butce');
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
  expect(callTruce(s, s.nations!.war!.a).ok).toBe(false);
  const g = ok(callTruce(all(s), s.nations!.war!.a));
  expect(g.nations!.war!.peace).toBeGreaterThan(s.nations!.war!.peace + 25);
  expect(callTruce(g, g.nations!.war!.a).ok).toBe(false);
});

test('kayıt, haciz ve sayılar sağlam kalır', () => {
  let s = atWar(4);
  s = full(s, s.nations!.war!.a, 'savunma', 360, 0.4);
  for (let i = 0; i < 400; i++) s = tick(s);
  expect(migrate(JSON.parse(JSON.stringify(s)))).toEqual(JSON.parse(JSON.stringify(s)));
  for (const id of NATION_IDS) for (const v of Object.values(s.nations!.list[id])) expect(Number.isFinite(v)).toBe(true);
  const g = { ...full(opened(), 'cin', 'butce') };
  const cash = g.cash;
  const worth = loanWorth(g, g.nations!.loans[0]) * g.macro.fx;
  seizeNations(g);
  expect((g.cash - cash) / worth).toBeCloseTo(0.7, 6);
  expect(nationsValue(g)).toBe(0);
});

test('yatırım masasının maaşı kasadan gerçekten çıkar', () => {
  const s = ok(hireDesk({ ...base(1, 1e9), day: 29 }, 1));
  const without = tick({ ...s, desk: { ...s.desk, level: 0 } });
  const gap = without.cash - tick(s).cash;
  expect(gap).toBeGreaterThan(deskWage(s) * 0.7);
  expect(gap).toBeLessThan(deskWage(s) * 1.3);
});

const lateOne = (s: GameState, offer?: 'otoyol'): GameState => ({ ...s, nations: { ...s.nations!, loans: s.nations!.loans.map((l) => ({ ...l, late: s.day, offer })) } });

test('altmış dört ülke vardır; rakipler karşılıklıdır, trilyonlar borç verilebilir', () => {
  expect(NATION_IDS).toHaveLength(64);
  for (const id of NATION_IDS) { expect(NATION[NATION[id].rival].rival).toBe(id); expect(RIGHT_IDS.length).toBeGreaterThan(7); }
  expect(new Set(NATION_IDS.map((id) => NATION[id].name)).size).toBe(64);
  expect(new Set(NATION_IDS.map((id) => NATION[id].flag)).size).toBe(64);
  for (const id of NATION_IDS) expect(NATION[id].color).not.toBe(NATION[NATION[id].rival].color);
  const s = opened();
  expect(roomOf(s, 'abd')).toBeGreaterThan(1e13);
  expect(totalRoom(s)).toBeGreaterThan(3e13);
});

test('toplu kredi parayı eksiksiz böler, toplu işlem kasayı aşmaz', () => {
  const s = opened();
  for (const x of [5e8, 1e12, totalRoom(s)]) {
    const g = ok(lendAll(s, x * s.macro.fx, 360));
    expect((s.cash - g.cash) / s.macro.fx / x).toBeCloseTo(1, 6);
    expect(g.nations!.loans.reduce((n, l) => n + l.usd, 0) / x).toBeCloseTo(1, 6);
    for (const id of NATION_IDS) expect(lentTo(g, id)).toBeLessThanOrEqual(gdpOf(g, id) * 0.5001);
  }
  expect(lendAll(s, NaN, 360).ok).toBe(false);
  expect(lendAll(s, totalRoom(s) * 1.2 * s.macro.fx, 360).ok).toBe(false);
  const poor = { ...s, cash: 1e11 };
  const plan = bulkPlan(poor, 'medya');
  const g = ok(bulkOp(poor, 'medya'));
  expect(poor.cash - g.cash).toBeCloseTo(plan.cost * s.macro.fx, -2);
  expect(g.cash).toBeGreaterThanOrEqual(0);
});

test('ödeyemeyen devlet hak devreder: borç silinir, gelir başlar, servet basılmaz', () => {
  const s = lateOne(full(opened(), 'romanya', 'butce', 360, 0.05), 'otoyol');
  const [l] = s.nations!.loans;
  const { debt, worth } = swapCover(s, l, 'otoyol');
  expect(debt).toBeCloseTo(l.usd, 0);
  expect(worth).toBeLessThan(l.usd);
  expect(swapCover(s, l, 'liman').worth).toBeLessThan(worth);
  expect(swapRight(s, l.id, 'petrol').ok).toBe(false);
  let g = ok(swapRight(s, l.id, 'otoyol'));
  expect(g.nations!.loans).toHaveLength(0);
  expect(rightWorth(g, g.nations!.rights![0])).toBeCloseTo(worth, 0);
  expect(netWorth(g)).toBeLessThan(netWorth(full(opened(), 'romanya', 'butce', 360, 0.05)));
  const before = g.cash;
  g = { ...g, day: g.day + 30 };
  closeNations(g);
  expect(g.cash).toBeGreaterThan(before);
  // Büyük borcun kalanı durur, aynı hak iki kez verilmez
  const big = lateOne(full(opened(), 'romanya', 'butce'), 'otoyol');
  const h = ok(swapRight(big, big.nations!.loans[0].id, 'otoyol'));
  expect(h.nations!.loans[0].usd).toBeGreaterThan(0);
  expect(freeRight(h, 'romanya', 'otoyol')).toBe(0);
  expect(swapRight(h, h.nations!.loans[0].id, 'otoyol').ok).toBe(false);
});

test('geciken büyük borçta karar penceresi açılır ve teklif uygulanır', () => {
  let s = ok(openFirm(opened(), 'gida', 'Deneme'));
  s = full(s, 'nijerya', 'butce', 720);
  s = { ...s, cash: 1e13, sagaRest: 1e9, nations: { ...s.nations!, list: { ...s.nations!.list } } };
  for (let i = 0; i < 700 && s.pending?.id !== 'devlet_borc'; i++) {
    s = advanceDay({ ...s, pending: null, yearReport: null });
    if (s.nations!.list.nijerya.stress < 98) s = { ...s, nations: { ...s.nations!, list: { ...s.nations!.list, nijerya: { ...s.nations!.list.nijerya, stress: 98 } } } };
  }
  expect(s.pending?.id).toBe('devlet_borc');
  const c = CHOICES.find((x) => x.id === 'devlet_borc')!;
  expect(c.title(s.firms[0], s)).toBe('Nijerya borcunu ödeyemiyor');
  expect(c.body(s.pending!.amount, s.firms[0], s)).toMatch(/30 yıl/);
  const g = ok(answerChoice(s, 0));
  expect(g.pending).toBeNull();
  expect(g.nations!.rights).toHaveLength(1);
  expect(g.nations!.rights![0].kind).toBe(s.nations!.loans[0].offer);
});

test('hak alım satımı para basmaz', () => {
  const s = all(opened());
  const cost = freeRight(s, 'suudi', 'petrol') * s.macro.fx;
  expect(buyRight(opened(), 'suudi', 'petrol', cost).ok).toBe(false);
  const g = ok(buyRight(s, 'suudi', 'petrol', cost));
  expect(netWorth(g)).toBeLessThan(netWorth(s));
  expect(ok(sellRight(g, g.nations!.rights![0].id)).cash).toBeLessThan(s.cash);
});

test('sekiz ülkeli eski kayıt gerçek ülkelere taşınır, krediler ve dostlar durur', () => {
  const s = atWar();
  const n = s.nations!;
  const eight = ['tunar', 'karsova', 'lirya', 'selvanya', 'meriden', 'aldora', 'vestin', 'doruk'];
  const list = Object.fromEntries(eight.map((id) => [id, { ...n.list.abd, mine: id === 'tunar' ? 5 : 0, gdp: id === 'doruk' ? 700e9 : 50e9 }]));
  const loan = { id: 1, to: 'doruk', why: 'butce', usd: 1e9, rate: 0.08, from: s.day, due: s.day + 300, late: 0, court: 0, soft: false, got: 0 };
  const old = JSON.parse(JSON.stringify({ ...s, nations: { ...n, list, loans: [loan], war: { ...n.war!, a: 'lirya', b: 'selvanya', armed: ['lirya'] }, fronts: undefined, rights: undefined } }));
  const g = migrate(old)!;
  expect(g.nations!.war).toMatchObject({ a: 'bulgaristan', b: 'romanya', armed: ['bulgaristan'] });
  expect(g.nations!.loans[0].to).toBe('abd');
  expect(Object.keys(g.nations!.list)).toHaveLength(64);
  expect(g.nations!.list.abd.gdp / NATION.abd.gdp).toBeCloseTo(1, 9);
  expect(g.nations!.list.botsvana.mine).toBe(5);
  expect(g.nations!.loans).toHaveLength(1);
  expect(tick(g).nations!.list.japonya.gdp).toBeGreaterThan(0);
});
