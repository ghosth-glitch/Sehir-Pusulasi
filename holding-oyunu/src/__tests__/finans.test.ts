import { daysToReport, PLOTS, stepCompanies, storyLabel } from '@/game/companies';
import { ASSETS, ASSET_IDS } from '@/game/data';
import { advanceDay, createGame, migrate, SAVE_VERSION } from '@/game/engine';
import { RIPPLES, WORLD_EVENTS } from '@/game/newsEvents';
import { FIELDS, STOCK_IDS, STOCKS } from '@/game/stocks';
import type { GameState, Story } from '@/game/types';

const fresh = (seed = 7): GameState => ({ ...createGame('Deniz', 'Deniz Holding', seed), tutorial: null });
const run = (s: GameState, days: number) => { for (let i = 0; i < days; i++) s = advanceDay({ ...s, pending: null, yearReport: null }); return s; };
/** Yalnız şirket adımını, kopya üzerinde çalıştırır */
const companyDay = (s: GameState) => { const n = { ...s }; stepCompanies(n); return n; };

test('borsadaki her hissenin künyesi, her sektörün hissesi var', () => {
  expect(STOCK_IDS).toHaveLength(ASSET_IDS.filter((id) => ASSETS[id].group === 'Borsa').length);
  for (const id of STOCK_IDS) expect(ASSETS[id].group).toBe('Borsa');
  for (const f of FIELDS) expect(STOCK_IDS.some((id) => STOCKS[id].field === f)).toBe(true);
  expect(new Set(ASSET_IDS.map((id) => ASSETS[id].name)).size).toBe(ASSET_IDS.length);
});

test('olay yansımaları gerçekten var olan olaylara bağlı', () => {
  const ids = WORLD_EVENTS.map((e) => e.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(Object.keys(RIPPLES).filter((id) => !ids.includes(id))).toEqual([]);
});

test('şirket haberindeki yüzde, fiyatın o gün gerçekten oynadığı kadar', () => {
  let seen = 0;
  let s = fresh();
  for (let i = 0; i < 400; i++) {
    const n = companyDay(s);
    const news = n.news.filter((x) => x.id > s.newsSeq && x.kind === 'borsa');
    for (const id of STOCK_IDS) {
      const moves = news.flatMap((x) => x.moves ?? []).filter((m) => m.id === id);
      // Temettü günü hisse ayrıca ödenen tutar kadar geriler
      if (moves.length === 0 || daysToReport(n.day, id) === 60) continue;
      const real = n.assets[id].price / s.assets[id].price;
      expect(real).toBeCloseTo(moves.reduce((p, m) => p * (1 + m.r), 1), 2);
      seen++;
    }
    s = run(s, 1);
  }
  expect(seen).toBeGreaterThan(60);
});

test('gelişmeler vadesinde sonuçlanır ve şirketin değerine işler', () => {
  const s = fresh();
  for (const kind of Object.keys(PLOTS) as Story['kind'][]) {
    const results = new Set<string>();
    for (let rng = 1; rng < 40; rng++) {
      const story: Story = { id: 1, kind, asset: 'celik', other: kind === 'birlesme' ? 'cimento' : null, from: s.day - 30, due: s.day };
      expect(storyLabel(story).length).toBeGreaterThan(5);
      const n = companyDay({ ...s, rng: rng * 9973, stories: [story] });
      expect(n.stories.some((x) => x.id === 1 && x.due === s.day)).toBe(false);
      results.add(n.news.find((x) => x.moves?.[0]?.id === 'celik')?.tone ?? 'yok');
    }
    expect(results).toContain('iyi');
    expect(results).toContain('kotu');
  }
});

test('bilanço üç ayda bir gelir, temettü elindeki paya nakit öder', () => {
  let s = { ...fresh(), positions: { banka: { qty: 1000, cost: 1 } } } as GameState;
  const before = s.companies.banka?.q[3].day ?? 0;
  let paid = 0;
  for (let i = 0; i < 360; i++) {
    const n = companyDay(s);
    if (n.cash > s.cash) {
      paid++;
      expect(n.news.some((x) => x.title.includes('temettü') && x.moves?.[0].id === 'banka')).toBe(true);
    }
    s = run(s, 1);
  }
  const q = s.companies.banka?.q ?? [];
  expect(q.filter((x) => x.day > before && x.day > 0).length).toBeGreaterThanOrEqual(3);
  expect(q[q.length - 1].day - q[q.length - 2].day).toBe(90);
  expect(daysToReport(q[q.length - 1].day, 'banka')).toBe(90);
  expect(paid).toBeLessThanOrEqual(1);
  // Dört yılda en az bir kez ödenmiş olmalı
  let total = 0;
  for (let i = 0; i < 1080; i++) { const n = companyDay(s); if (n.cash > s.cash) total++; s = run(s, 1); }
  expect(total + paid).toBeGreaterThanOrEqual(1);
});

test('uzun yıllarda fiyatlar sonlu, haberler sınırlı, girdi değişmez', () => {
  const s0 = fresh(21);
  const copy = JSON.stringify(s0);
  const s = run(s0, 1440);
  expect(JSON.stringify(s0)).toBe(copy);
  expect(JSON.stringify(run(s0, 200))).toBe(JSON.stringify(run(s0, 200)));
  for (const id of ASSET_IDS) expect(s.assets[id].delistedUntil !== null || (Number.isFinite(s.assets[id].price) && s.assets[id].price > 0)).toBe(true);
  expect(s.news.length).toBeLessThanOrEqual(160);
  expect(s.news.some((n) => n.kind !== 'borsa')).toBe(true);
  expect(new Set(s.news.map((n) => n.id)).size).toBe(s.news.length);
  for (const n of s.news) expect(`${n.title} ${n.body}`).not.toMatch(/undefined|NaN|null/);
});

test('üçüncü sürüm kaydı yeni piyasayla açılır, eldekine dokunulmaz', () => {
  const now = run(fresh(5), 500);
  const NEW = ['dogalgaz', 'kahve', 'pamuk', 'eur', 'eth', 'tahvil', 'dunya', ...STOCK_IDS.filter((id) => !['enerji', 'havayolu', 'banka', 'tekno', 'gyo'].includes(id))];
  const { companies: _c, stories: _s, ...rest } = now;
  const old = { ...rest, version: 3, news: now.news.filter((n) => n.kind !== 'borsa'), positions: { altin: { qty: 3, cost: 900 } }, assets: Object.fromEntries(Object.entries(now.assets).filter(([id]) => !NEW.includes(id))) };
  const s = migrate(JSON.parse(JSON.stringify(old)));
  if (!s) throw new Error('kayıt açılmadı');
  expect(s.version).toBe(SAVE_VERSION);
  expect(s.cash).toBe(now.cash);
  expect(s.positions).toEqual(old.positions);
  expect(s.assets.altin).toEqual(now.assets.altin);
  expect(NEW).toHaveLength(24);
  for (const id of NEW as (typeof ASSET_IDS)[number][]) {
    expect(s.assets[id].hist.length).toBeGreaterThan(30);
    expect(s.assets[id].price / (s.assets[id].hist.at(-1) ?? 0)).toBeCloseTo(1, 3);
  }
  for (const id of STOCK_IDS) expect(s.companies[id]?.q).toHaveLength(4);
  expect(run(s, 200).news.some((n) => n.kind === 'borsa')).toBe(true);
});
