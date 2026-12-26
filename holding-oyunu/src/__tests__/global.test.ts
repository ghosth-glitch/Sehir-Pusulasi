import { advanceDay, createGame, type Result } from '@/game/engine';
import { AGENCIES, AGENCY_DAYS, CHEAP_CAP, crowdBy, domainOf, LAUNCHES, MEDALS, REGION_IDS, REGIONS, STAR_DAYS, STAR_IDS, STARS, worldBoost } from '@/game/global';
import { addFeature, closeSites, enterRegion, launchCost, leaveFee, leaveRegion, openSite, regionCost, serverNeeded, SERVERS, siteAdvice, setPremium, signAgency, signStar, siteCeiling, siteCost, siteHappy, siteMonth, starCost, stepSites, tuneSite, USERS_TOP } from '@/game/sites';
import type { GameState, Site } from '@/game/types';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
/** 20 milyon kullanıcılı, iyi bakılan bir pazar yeri */
const big = (seed = 1, patch: Partial<Site> = {}): GameState => {
  const s = ok(openSite({ ...createGame('A', 'B', seed), tutorial: null, cash: 1e13, nextChoiceDay: 1e9 }, 'pazar', 'Kapan'));
  return { ...s, sites: [{ ...s.sites[0], users: 2e7, quality: 80, potential: 0.5, server: 4, crew: 3, ...patch }] };
};
const run = (s: GameState, days: number) => {
  let g = { ...s, today: { ...s.today }, month: { ...s.month } };
  for (let i = 0; i < days; i++) {
    g = { ...g, day: g.day + 1 };
    stepSites(g);
  }
  return g;
};
const ID = (s: GameState) => s.sites[0].id;

test('açılış seçimi bedeli ve ilk kitleyi büyütür', () => {
  const s: GameState = { ...createGame('A', 'B', 3), cash: 1e9 };
  const quiet = ok(openSite(s, 'forum', 'Bir', 0, 0));
  const loud = ok(openSite(s, 'forum', 'Bir', 2, 2));
  expect(s.cash - quiet.cash).toBeCloseTo(siteCost(s, 'forum'), 0);
  expect(s.cash - loud.cash).toBeCloseTo(launchCost(s, 'forum', 2), 0);
  expect(loud.sites[0].users / quiet.sites[0].users).toBeCloseTo(LAUNCHES[2].users, 5);
  expect(loud.sites[0].look).toBe(2);
});

test('küçük ya da özensiz site yurt dışına çıkamaz', () => {
  const small = big(1, { users: 5000 });
  expect(enterRegion(small, ID(small), 'avrupa', true).ok).toBe(false);
  const poor = big(1, { quality: 30 });
  expect(enterRegion(poor, ID(poor), 'avrupa', true).ok).toBe(false);
});

test('bölge açmak kitle tavanını hiçbir zaman küçültmez, bedel tam bir kez düşer', () => {
  let s = big();
  for (const r of REGION_IDS) {
    const before = siteCeiling(s.sites[0]);
    const cost = regionCost(s, s.sites[0], r, true);
    const next = ok(enterRegion(s, ID(s), r, true));
    expect(s.cash - next.cash).toBeCloseTo(cost, -2);
    expect(siteCeiling(next.sites[0])).toBeGreaterThanOrEqual(before);
    s = next;
  }
  expect(enterRegion(s, ID(s), 'avrupa', true).ok).toBe(false);
  expect(crowdBy(s.sites[0]).reduce((n, c) => n + c.share, 0)).toBeCloseTo(1, 9);
  expect(siteMonth(s, s.sites[0]).office).toBeGreaterThan(0);
});

test('makine çevirisi ucuzdur ama tanınırlığı sınırlı kalır; yerel ekibe geçiş aradaki farkı öder', () => {
  const s = big(4);
  const cheap = ok(enterRegion(s, ID(s), 'latin', false));
  const native = ok(enterRegion(s, ID(s), 'latin', true));
  expect(s.cash - cheap.cash).toBeLessThan((s.cash - native.cash) * 0.5);
  const a = run(cheap, 900).sites[0];
  const b = run(native, 900).sites[0];
  expect(a.world!.latin!.reach).toBeLessThanOrEqual(CHEAP_CAP);
  expect(b.world!.latin!.reach).toBeGreaterThan(a.world!.latin!.reach);
  const up = ok(enterRegion(cheap, ID(cheap), 'latin', true));
  expect(up.sites[0].world!.latin!.native).toBe(true);
  expect(up.sites[0].world!.latin!.reach).toBe(cheap.sites[0].world!.latin!.reach);
  expect(up.cash).toBeLessThan(cheap.cash);
  expect(ok(leaveRegion(up, ID(up), 'latin')).sites[0].world!.latin).toBeUndefined();
});

test('dünyaya açılan site zamanla daha çok kazanır', () => {
  let more = 0;
  for (const seed of [1, 2, 3, 4, 5]) {
    const home = big(seed, { potential: 0.4 });
    let out = home;
    for (const r of REGION_IDS) out = ok(enterRegion(out, ID(out), r, true));
    const a = run(home, 900);
    const b = run(out, 900);
    if (siteMonth(b, b.sites[0]).profit > siteMonth(a, a.sites[0]).profit) more++;
    expect(worldBoost(b.sites[0])).toBeGreaterThan(0.5);
  }
  expect(more).toBeGreaterThanOrEqual(4);
});

test('ünlü yalnız açık bölgede, bölge başına bir tane; süre dolunca biter ve tanınırlığı artırmıştır', () => {
  const s = big(6);
  expect(signStar(s, ID(s), 'neon').ok).toBe(false);
  const t = ok(enterRegion(s, ID(s), 'latin', true));
  const fee = starCost(t, t.sites[0], 'paloma');
  const u = ok(signStar(t, ID(t), 'paloma'));
  expect(t.cash - u.cash).toBeCloseTo(fee, -2);
  expect(signStar(u, ID(u), 'bravo').ok).toBe(false);
  expect(run(u, 40).sites[0].world!.latin!.reach).toBeGreaterThan(run(t, 40).sites[0].world!.latin!.reach);
  expect(run(u, STAR_DAYS + 1).sites[0].world!.latin!.star).toBeUndefined();
  for (const r of REGION_IDS) expect(STAR_IDS.filter((i) => STARS[i].region === r)).toHaveLength(2);
});

test('ajans şartı, geliri, memnuniyeti ve bir yıllık süresi', () => {
  const s = big(7);
  const tiny = big(7, { users: 1e5 });
  expect(signAgency(tiny, ID(tiny), 'fjord').ok).toBe(false);
  const loud = ok(signAgency(s, ID(s), 'brodvey'));
  expect(siteMonth(loud, loud.sites[0]).revenue / siteMonth(s, s.sites[0]).revenue).toBeCloseTo(AGENCIES.brodvey.revenue, 5);
  expect(siteHappy(loud.sites[0])).toBe(siteHappy(s.sites[0]) - AGENCIES.brodvey.pain);
  expect(signAgency(loud, ID(loud), 'fjord').ok).toBe(false);
  const quit = ok(signAgency(loud, ID(loud), null));
  expect(loud.cash - quit.cash).toBeCloseTo(leaveFee(loud, loud.sites[0]), -2);
  expect(quit.sites[0].agency).toBeUndefined();
  expect(run(loud, AGENCY_DAYS + 1).sites[0].agency).toBeUndefined();
});

test('ücretli üyelik kitle ister, gelir getirir, memnuniyeti düşürür', () => {
  const tiny = big(8, { users: 2e5 });
  expect(setPremium(tiny, ID(tiny), true).ok).toBe(false);
  const s = big(8);
  const p = ok(setPremium(s, ID(s), true));
  expect(siteMonth(p, p.sites[0]).members).toBeGreaterThan(0);
  expect(siteHappy(p.sites[0])).toBeLessThan(siteHappy(s.sites[0]));
  expect(ok(setPremium(p, ID(p), false)).sites[0].premium).toBe(false);
});

test('eski kayıttaki site yeni alanlar olmadan çalışır, plaketi tek haberle alır', () => {
  const s = big(9, { users: 3.5e7 });
  const old = { ...s.sites[0] };
  delete old.look;
  delete old.medals;
  const g = run({ ...s, sites: [old] }, 1);
  expect(g.sites[0].medals).toBe(MEDALS.filter((m) => m <= 3.4e7).length);
  expect(g.news.filter((n) => /plaket/.test(n.title))).toHaveLength(1);
  expect(siteMonth(g, g.sites[0]).office).toBe(0);
  expect(Number.isFinite(advanceDay(g).cash)).toBe(true);
});

test('günlük kasa akışı ay sonu kârıyla aynıdır, çift sayılmaz', () => {
  let s = big(10);
  s = ok(enterRegion(s, ID(s), 'hint', true));
  s = ok(signAgency(s, ID(s), 'lotus'));
  const g = run(s, 29);
  const diff = g.cash - s.cash;
  expect(Math.abs(diff - g.sites[0].monthProfit)).toBeLessThan(Math.abs(diff) * 1e-3 + 100);
  expect(closeSites(g)).toBeCloseTo(diff, -4);
});

test('aşırı kullanımda sayılar sonlu ve sınırlı kalır', () => {
  let s = big(11, { potential: 1, users: 1e8, server: 5 });
  for (const r of REGION_IDS) s = ok(enterRegion(s, ID(s), r, true));
  s = ok(tuneSite(s, ID(s), { crew: 4, promo: 3 }));
  expect(addFeature(s, ID(s)).ok).toBe(false);
  s = run(s, 1500);
  const x = s.sites[0];
  expect(Number.isFinite(x.users) && x.users < 5e9).toBe(true);
  for (const r of REGION_IDS) expect(x.world![r]!.reach).toBeLessThanOrEqual(100);
  expect(Object.values(REGIONS).every((r) => r.pay > 0)).toBe(true);
});

test('adres üretimi Türkçe harfleri sadeleştirir', () => {
  expect(domainOf('Çığır Şöyle Ünlü')).toBe('cigirsoyleunlu.siftah');
  expect(domainOf('sahibi.com')).toBe('sahibi.siftah');
  expect(domainOf('!!!')).toBe('sitem.siftah');
});

test('kitle ne kadar büyürse büyüsün onu taşıyan bir sunucu paketi vardır', () => {
  const s = big(12, { users: 4.26e9, server: 5, potential: 1 });
  expect(siteAdvice(s.sites[0]).bad).toBe(true);
  const up = serverNeeded(s.sites[0])!;
  const x = ok(tuneSite(s, ID(s), { server: up })).sites[0];
  expect(x.server).toBe(up);
  expect(siteAdvice(x).text).not.toMatch(/Sunucu|özellik/);
  expect(siteHappy(x)).toBeGreaterThan(siteHappy(s.sites[0]));
  // En kalabalık günde bile son paket dolmaz, her kitle için öneri vardır
  const top = SERVERS.length - 1;
  expect(siteAdvice({ ...x, users: USERS_TOP, server: top }).text).not.toMatch(/Sunucu/);
  for (let server = 0; server < top; server++) expect(serverNeeded({ ...x, server, users: SERVERS[server].cap * 1.01 })).toBeGreaterThan(server);
});
