import { advanceDay, createGame, type Result } from '@/game/engine';
import { BRIBES, MAX_LEVEL, MAX_RUN } from '@/game/fields';
import {
  bribe, bribeBlock, bribeOdds, buyRight, careField, closeNations, freeRight, growField, leaveField, LOAN_MIN, NATION_IDS, rightIncome, rightWorth, RIGHT_SALE, runningFields, sellRight, stepNations, takeOver, tuneField,
} from '@/game/nations';
import type { GameState, NationRight } from '@/game/types';
import { netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const opened = (seed = 1) => {
  let s: GameState = { ...createGame('A', 'B', seed), tutorial: null, cash: 1e15, nextChoiceDay: 1e9 };
  for (let i = 0; i < 10 && !s.nations; i++) s = advanceDay({ ...s, pending: null });
  return s;
};
const owned = (seed = 1, kind: NationRight['kind'] = 'petrol'): GameState => {
  const s = opened(seed);
  const list = { ...s.nations!.list, suudi: { ...s.nations!.list.suudi, mine: 1 } };
  const rich = { ...s, nations: { ...s.nations!, list } };
  return ok(buyRight(rich, 'suudi', kind, 1e10 * s.macro.fx));
};
const first = (s: GameState) => s.nations!.rights![0];
/** Yalnız devlet işlerini ilerletir; barış ve sakin ülke varsayılır */
const months = (s: GameState, k: number) => {
  const g: GameState = { ...s };
  for (let i = 0; i < k; i++) {
    g.day += 30;
    closeNations(g);
  }
  return g;
};

test('rüşvet şansa bağlıdır: üç sonuç da görülür, ortalamada para basmaz', () => {
  const s = opened();
  const usd = 1e9;
  for (let tier = 0; tier < BRIBES.length; tier++) {
    const seen = { hak: 0, yasak: 0, bos: 0 };
    let back = 0;
    const N = 1500;
    for (let k = 0; k < N; k++) {
      const g = ok(bribe({ ...s, rng: s.rng + k * 7919 }, 'suudi', 'petrol', tier, usd * s.macro.fx));
      expect(g.nations!.rights ?? []).toHaveLength(0);
      const h = { ...g, day: g.nations!.bribes![0].due };
      stepNations(h);
      expect(h.nations!.bribes).toHaveLength(0);
      const r = h.nations!.rights?.[0];
      if (r) {
        seen.hak += 1;
        expect(r.run).toBeDefined();
        back += rightWorth(h, r) * RIGHT_SALE;
      } else if (h.nations!.list.suudi.ban > h.day) seen.yasak += 1;
      else seen.bos += 1;
    }
    expect(Math.abs(seen.hak / N - bribeOdds(s, 'suudi', tier))).toBeLessThan(0.05);
    expect(seen.yasak).toBeGreaterThan(0);
    expect(seen.bos).toBeGreaterThan(0);
    // Hemen satan ortalamada kaybeder
    expect(back / N / usd).toBeLessThan(1);
  }
});

test('rüşvetin sınırları: para, pay, savaş, yasak ve bekleyen zarf', () => {
  const s = opened(2);
  const { fx } = s.macro;
  expect(bribe({ ...s, cash: 1e6 }, 'suudi', 'petrol', 1, 1e9 * fx).ok).toBe(false);
  expect(bribe(s, 'suudi', 'petrol', 1, LOAN_MIN * 0.5 * fx).ok).toBe(false);
  expect(bribe(s, 'suudi', 'petrol', 1, NaN).ok).toBe(false);
  expect(bribe(s, 'almanya', 'petrol', 1, 1e9 * fx).ok).toBe(false);
  expect(bribe({ ...s, cash: 1e18 }, 'suudi', 'petrol', 1, freeRight(s, 'suudi', 'petrol') * 0.3 * fx).ok).toBe(false);
  const g = ok(bribe(s, 'suudi', 'petrol', 1, 1e9 * fx));
  expect(s.cash - g.cash).toBeCloseTo(1e9 * fx, -2);
  expect(bribeBlock(g, 'suudi')).toMatch(/Zarf/);
  expect(bribeBlock(g, 'irak')).toBeNull();
  expect(bribeBlock({ ...s, nations: { ...s.nations!, list: { ...s.nations!.list, suudi: { ...s.nations!.list.suudi, ban: s.day + 5 } } } }, 'suudi')).toMatch(/Sınır/);
});

test('yönetimi devralmak servet ve gelir basmaz; kararlar tabloyu değiştirir', () => {
  const s = owned();
  const id = first(s).id;
  expect(tuneField(s, id, { tempo: 2 }).ok).toBe(false);
  const g = ok(takeOver(s, id));
  expect(rightIncome(g, first(g)) / rightIncome(s, first(s))).toBeGreaterThan(0.7);
  expect(rightWorth(g, first(g))).toBeCloseTo(rightWorth(s, first(s)), -2);
  expect(takeOver(g, id).ok).toBe(false);
  const income = (patch: Parameters<typeof tuneField>[2]) => rightIncome(g, first(ok(tuneField(g, id, patch))));
  expect(income({ tempo: 2 })).toBeGreaterThan(income({ tempo: 1 }));
  expect(income({ tempo: 0 })).toBeLessThan(income({ tempo: 1 }));
  expect(income({ share: 2 })).toBeLessThan(income({ share: 0 }));
  expect(first(ok(tuneField(g, id, { name: '  Kara İnci  ' }))).run!.name).toBe('Kara İnci');
  const left = ok(leaveField(g, id));
  expect(runningFields(left)).toHaveLength(0);
  expect(rightIncome(left, first(left))).toBeCloseTo(rightIncome(s, first(s)), -2);
});

test('yatırım geliri kalıcı artırır ama yatırıp satmak kazandırmaz', () => {
  let g = ok(takeOver(owned(), first(owned()).id));
  const { id } = first(g);
  const start = g;
  for (let i = 0; i < MAX_LEVEL; i++) {
    const before = rightIncome(g, first(g));
    const worth = netWorth(g);
    g = ok(growField(g, id));
    expect(rightIncome(g, first(g))).toBeGreaterThan(before);
    expect(netWorth(g)).toBeLessThan(worth);
  }
  expect(growField(g, id).ok).toBe(false);
  expect(ok(sellRight(g, id)).cash).toBeLessThan(ok(sellRight(start, id)).cash);
});

test('donanım yıpranır; bakım toparlar, otomatik bakım hiç dibe düşürmez', () => {
  const g = ok(takeOver(owned(3), first(owned(3)).id));
  const { id } = first(g);
  const hard = months(ok(tuneField(g, id, { tempo: 2, crew: 0, auto: false })), 14);
  const r = hard.nations!.rights?.find((x) => x.id === id);
  if (r) {
    expect(r.run!.cond).toBeLessThan(50);
    expect(r.run!.hist).toHaveLength(14);
    expect(first(ok(careField(hard, id))).run!.cond).toBe(100);
  }
  const soft = months(g, 14).nations!.rights?.find((x) => x.id === id);
  if (soft) expect(soft.run!.cond).toBeGreaterThan(45);
  expect(r ?? soft).toBeDefined();
});

test('iyi yönetim yerel müdürü biraz geçer, para basmaz; yöneticilik sınırlıdır', () => {
  let [own, local, best] = [0, 0, 0];
  for (let k = 0; k < 40; k++) {
    const s = { ...owned(1, 'liman'), rng: 5000 + k * 7919 };
    const { id } = first(s);
    const got = (g: GameState) => months(g, 60).nations!.earned / 40;
    const run = ok(takeOver(s, id));
    local += got(s);
    own += got(run);
    best += got(ok(tuneField(run, id, { tempo: 2, crew: 2 })));
  }
  expect(own / local).toBeGreaterThan(1);
  expect(best / local).toBeLessThan(1.6);
  let g = opened(4);
  const list = Object.fromEntries(NATION_IDS.map((id) => [id, { ...g.nations!.list[id], mine: 1 }])) as NonNullable<GameState['nations']>['list'];
  g = { ...g, nations: { ...g.nations!, list, war: null, fronts: [] } };
  for (const id of NATION_IDS.slice(0, MAX_RUN + 1)) g = ok(buyRight(g, id, 'otoyol', 2e7 * g.macro.fx));
  g.nations!.rights!.forEach((r, i) => {
    const t = takeOver(g, r.id);
    expect(t.ok).toBe(i < MAX_RUN);
    if (t.ok) g = t.state;
  });
});
