import { advanceDay, createGame, type Result } from '@/game/engine';
import { closeSites, openSite, SERVERS, siteAdvice, siteValue, stepSites, USERS_TOP } from '@/game/sites';
import type { GameState, Site } from '@/game/types';
import { adCost, adCrowd, AD_REST, adWait, runWorldAd, WORLD_ADS } from '@/game/worldAd';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const big = (seed = 1, patch: Partial<Site> = {}): GameState => {
  const s = ok(openSite({ ...createGame('A', 'B', seed), tutorial: null, cash: 1e15, nextChoiceDay: 1e9 }, 'sosyal', 'Kapan'));
  return { ...s, sites: [{ ...s.sites[0], users: 2e7, quality: 85, potential: 0.1, server: 3, crew: 4, promo: 1, ...patch }] };
};
const run = (s: GameState, days: number) => {
  let g = s;
  for (let i = 0; i < days; i++) g = advanceDay({ ...g, pending: null, yearReport: null });
  return g;
};
/** Yalnız siteleri ilerletir; piyasa oynaklığı ölçümü bozmasın */
const soft = (s: GameState, days: number) => {
  const g = { ...s, today: { ...s.today }, month: { ...s.month } };
  for (let i = 0; i < days; i++) {
    g.day += 1;
    stepSites(g);
    if (g.day % 30 === 0) closeSites(g);
  }
  return g;
};

test('reklam bir günde büyük kitle getirir, sunucuyu yetirir, bedelini kasadan düşer', () => {
  const s = big();
  let last = 0;
  WORLD_ADS.forEach((_, i) => {
    const g = ok(runWorldAd(s, i, 'site'));
    const more = g.sites[0].users - s.sites[0].users;
    expect(more).toBeGreaterThan(last);
    expect(more).toBeGreaterThanOrEqual(adCrowd(s.sites[0], i) * 0.699);
    expect(more).toBeLessThanOrEqual(adCrowd(s.sites[0], i) * 1.301);
    expect(s.cash - g.cash).toBeCloseTo(adCost(s, i, 'site'), -1);
    expect(siteAdvice(g.sites[0]).text).not.toMatch(/Sunucu/);
    last = more;
  });
  expect(last).toBeGreaterThan(2e7);
});

test('yılda bir kez verilir, süre dolunca haber gelir', () => {
  const g = ok(runWorldAd(big(2), 0, 'site'));
  expect(runWorldAd(g, 0, 'site').ok).toBe(false);
  const early = run(g, AD_REST - 1);
  expect(runWorldAd(early, 0, 'site').ok).toBe(false);
  const next = run(early, 1);
  expect(adWait(next)).toBe(0);
  expect(next.news.some((n) => n.title === 'Dünya reklamı yeniden hazır')).toBe(true);
  expect(runWorldAd(next, 0, 'site').ok).toBe(true);
});

test('dünya sınırı aşılmaz; parası ya da işi olmayan reklam veremez', () => {
  const full = big(3, { users: 4.26e9, potential: 1, server: 5 });
  const g = ok(runWorldAd(full, 2, 'site')).sites[0];
  expect(g.users).toBeLessThanOrEqual(USERS_TOP);
  expect(g.users).toBeLessThan(SERVERS[g.server].cap);
  expect(runWorldAd({ ...big(), cash: 10 }, 0, 'site').ok).toBe(false);
  expect(runWorldAd({ ...big(), sites: [], firms: [] }, 0, 'hepsi').ok).toBe(false);
});

test('reklam verip siteyi pahalıya satmak para basmaz', () => {
  const gain = [0, 0];
  for (let seed = 1; seed <= 40; seed++) {
    // Kitlesi tavanda duran, dengeli bir site
    const s = soft(big(seed, { users: 2.5e8, potential: 0.3, ads: 1, server: 6 }), 360);
    const a = { ...ok(runWorldAd(s, 2, 'site')), rng: s.rng };
    const worth = (g: GameState) => g.cash + siteValue(g, g.sites[0]);
    [30, 90].forEach((days, i) => { gain[i] += (worth(soft(a, days)) - worth(soft(s, days))) / siteValue(s, s.sites[0]) / 40; });
  }
  expect(gain[0]).toBeLessThan(0);
  // Kitle kalırsa kazandırır, ama üç ayda siteyi ikiye katlamaz
  expect(gain[1]).toBeLessThan(0.35);
});
