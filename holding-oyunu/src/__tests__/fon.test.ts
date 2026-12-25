import { hireDesk, shrinkDesk } from '@/game/desk';
import { advanceDay, createGame, migrate, type Result } from '@/game/engine';
import { callFund, deskResult, FUND_DESK_IDS, FUND_WAIT, fundMin, fundResult, fundValue, moveDeskToFund, payFund, setFundRig, setFundStyle, stepFund, unitPrice } from '@/game/fund';
import type { GameState } from '@/game/types';
import { netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const rich = (seed = 1): GameState => ok(hireDesk({ ...createGame('A', 'B', seed), tutorial: null, cash: 1e10, nextChoiceDay: 1e9 }, 1));
const run = (s: GameState, days: number, each?: (s: GameState) => void) => {
  for (let i = 0; i < days; i++) {
    s = advanceDay({ ...s, pending: null, yearReport: null });
    each?.(s);
  }
  return s;
};

test('fon masa ve asgari tutar ister; kurmak net serveti değiştirmez', () => {
  const none = { ...createGame('A', 'B', 1), cash: 1e9 };
  expect(payFund(none, 1e7).ok).toBe(false);
  const s = rich();
  expect(payFund(s, fundMin(s) * 0.5).ok).toBe(false);
  const f = ok(payFund(s, 1e8));
  expect(f.cash).toBe(s.cash - 1e8);
  expect(netWorth(f)).toBeCloseTo(netWorth(s), 0);
  expect(payFund({ ...f, cash: -5 }, 100).ok).toBe(false);
});

test('para eklemek ve çekmek pay fiyatını, yani getiriyi değiştirmez', () => {
  const s = run(ok(payFund(rich(2), 1e8)), 200);
  const p = unitPrice(s);
  const more = ok(payFund(s, 5e8));
  expect(unitPrice(more)).toBeCloseTo(p, 9);
  expect(fundResult(more)).toBeCloseTo(fundResult(s), 0);
  expect(callFund(more, 1e12).ok).toBe(false);
  const g = { ...ok(callFund(more, 2e8)), day: more.day + FUND_WAIT };
  const cash = g.cash;
  stepFund(g);
  expect(g.cash - cash).toBeCloseTo(2e8, 0);
  expect(g.fund!.exit).toBeNull();
  expect(Math.abs(unitPrice(g) / p - 1)).toBeLessThan(0.02);
});

test('kapatınca bütün değer iki gün sonra kasaya geçer, fon silinir', () => {
  const s = run(ok(payFund(rich(3), 1e8)), 120);
  const shut = ok(callFund(s));
  expect(payFund(shut, 1e6).ok).toBe(false);
  expect(callFund(shut).ok).toBe(false);
  const mid = run(shut, 1);
  expect(mid.fund).toBeDefined();
  const g = { ...mid, day: mid.day + 1 };
  const [value, cash] = [fundValue(g), g.cash];
  stepFund(g);
  expect(g.fund).toBeUndefined();
  expect((g.cash - cash) / value).toBeCloseTo(1, 2);
});

test('masaların karnesi, faiz ve ücretle birlikte fonun sonucunu verir', () => {
  let s = ok(setFundStyle(ok(payFund(rich(4), 1e8)), 'atak'));
  s = run(s, 300);
  const desks = FUND_DESK_IDS.reduce((n, d) => n + deskResult(s, d), 0);
  const interest = fundResult(s) + s.fund!.fees - desks;
  // Kalan tek kalem boştaki paranın faizi: artı ve küçük
  expect(interest).toBeGreaterThan(0);
  expect(interest).toBeLessThan(1e8 * 0.1);
});

test('fon bazen kazanır bazen kaybeder; ortalaması parayı katlamaz', () => {
  const years: number[] = [];
  const months: number[] = [];
  for (let seed = 1; seed <= 12; seed++) {
    let s = ok(setFundRig(ok(setFundStyle(ok(payFund(rich(seed), 5e7)), 'atak')), true));
    s = run(s, 360, (x) => { if (x.day % 30 === 0) months.push(x.fund!.months.at(-1)!.r); });
    years.push(unitPrice(s) - 1);
  }
  const bad = months.filter((r) => r < 0).length / months.length;
  expect(bad).toBeGreaterThan(0.2);
  expect(bad).toBeLessThan(0.6);
  expect(years.some((r) => r < 0)).toBe(true);
  expect(years.some((r) => r > 0)).toBe(true);
  expect(years.reduce((a, b) => a + b, 0) / years.length).toBeLessThan(0.6);
});

test('operasyon yalnız izinle başlar, oyuncunun elindekine dokunmaz, sonunda kapanır', () => {
  const base = ok(payFund(rich(5), 1e8));
  run(base, 200, (x) => expect(x.fund!.op).toBeNull());
  let seen = 0;
  const s = run(ok(setFundRig(base, true)), 200, (x) => {
    if (!x.fund!.op) return;
    seen++;
    expect(x.positions[x.fund!.op.asset]).toBeUndefined();
    expect(x.day - x.fund!.op.day).toBeLessThan(25);
  });
  expect(seen).toBeGreaterThan(0);
  expect(s.news.some((n) => /operasyonu/.test(n.title)) || s.fund!.pl.tahta !== 0).toBe(true);
  let t = s;
  while (!t.fund!.op) t = run(t, 1);
  t = run(ok(setFundRig(t, false)), 20);
  expect(t.fund!.op).toBeNull();
});

test('Kurul cezasını önce fon, yetmezse kasa öder', () => {
  const s = ok(payFund(rich(6), 1e8));
  let hit = false;
  for (let seed = 1; seed < 30 && !hit; seed++) {
    const g = advanceDay({ ...s, rng: seed * 7919, probe: { cases: [{ asset: 'banka', due: s.day + 1, fine: 3e7, fund: true }], banUntil: 0 } });
    if (g.probe.banUntil === 0) continue;
    hit = true;
    expect(g.fund!.pl.tahta).toBe(-3e7);
    expect(fundValue(g)).toBeLessThan(7.2e7);
    expect(g.cash).toBeGreaterThan(s.cash - 1e7);
  }
  expect(hit).toBe(true);
});

test('masanın eski parası fona taşınır; fon varken masa kapanmaz', () => {
  const s: GameState = { ...rich(7) };
  s.desk = { ...s.desk, budget: 4e6, auto: true };
  const g = ok(moveDeskToFund(s));
  expect(g.cash).toBe(s.cash);
  expect(fundValue(g)).toBeCloseTo(4e6, 0);
  expect(g.desk.budget).toBe(0);
  expect(shrinkDesk(g).ok).toBe(false);
});

test('haciz fonu bozar; fonlu ve fonsuz kayıt açılır', () => {
  const s = run(ok(payFund(rich(8), 1e8)), 60);
  expect(migrate(JSON.parse(JSON.stringify(s)))?.fund?.units).toBe(s.fund!.units);
  expect(migrate(JSON.parse(JSON.stringify(rich(8))))?.fund).toBeUndefined();
  const g = advanceDay({ ...s, cash: -5e7, distressDays: 1000 });
  expect(g.fund).toBeUndefined();
  expect(g.cash).toBeGreaterThan(0);
});
