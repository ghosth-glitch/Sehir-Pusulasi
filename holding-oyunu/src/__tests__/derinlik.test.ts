import { CHOICES } from '@/game/choices';
import {
  advanceDay, buyLuxury, closeYearReport, createGame, fireManager, hireManager, migrate, openFirm, SAVE_VERSION, sellLuxury, setManagerAuto, setTutorial, type Result,
} from '@/game/engine';
import { forecastMonth } from '@/game/firm';
import { WORLD_EVENTS } from '@/game/newsEvents';
import { LUXURIES, LUXURY_IDS, managerCandidates, marketShares, rivalFactor } from '@/game/people';
import { TUTORIAL } from '@/game/tutorial';
import type { GameState } from '@/game/types';
import { netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const base = (cash = 5e6): GameState => ok(openFirm({ ...createGame('Test', 'Test Holding', 11), tutorial: null, cash }, 'gida', 'Fırın'));
const run = (s: GameState, days: number) => {
  for (let i = 0; i < days; i++) s = advanceDay({ ...s, pending: null, yearReport: null });
  return s;
};

test('öğretici sürerken karar kartı ve yıl raporu gelmez, bitince oyun kaldığı yerden akar', () => {
  let s: GameState = { ...base(), tutorial: 3 };
  for (let i = 0; i < 400; i++) {
    s = advanceDay(s);
    expect(s.pending).toBeNull();
    expect(s.yearReport).toBeNull();
  }
  s = setTutorial(s, null);
  expect(s.nextChoiceDay).toBeGreaterThanOrEqual(s.day + 15);
});

test('öğretici adımları tekil ve yeni oyunda baştan başlar', () => {
  expect(new Set(TUTORIAL.map((t) => t.id)).size).toBe(TUTORIAL.length);
  const s = createGame('A', 'B', 1);
  expect(s.tutorial).toBe(0);
  // Yeni oyunda hiçbir hamle adımı kendiliğinden bitmiş sayılmaz
  for (const t of TUTORIAL) expect(t.done?.(s, '/') ?? false).toBe(false);
  for (const t of TUTORIAL) expect(!!t.done !== (t.readOn !== undefined)).toBe(true);
});

test('yıl sonu raporu zamanı durdurur, kapatınca sürer', () => {
  let s = base();
  while (!s.yearReport) s = advanceDay({ ...s, pending: null });
  expect(s.day).toBe(360);
  expect(s.yearReport.year).toBe(1);
  expect(advanceDay(s)).toBe(s);
  expect(advanceDay({ ...ok(closeYearReport(s)), pending: null }).day).toBe(361);
});

test('gün ilerletmek önceki durumu değiştirmez ve aynı tohumla aynı sonucu verir', () => {
  const s = ok(hireManager(run(base(), 29), base().firms[0].id, 'satis'));
  const before = JSON.stringify(s);
  const a = run(s, 400);
  expect(JSON.stringify(s)).toBe(before);
  expect(JSON.stringify(run(JSON.parse(before), 400))).toBe(JSON.stringify(a));
});

test('eski (v1) kayıt silinmeden taşınır, öğretici kendiliğinden başlamaz', () => {
  const now = run(base(), 200);
  const old: Record<string, unknown> = JSON.parse(JSON.stringify({ ...now, version: 1 }));
  for (const k of ['rivals', 'luxuries', 'worthHist', 'stats', 'yearStart', 'yearReport', 'tutorial']) delete old[k];
  for (const f of old.firms as Record<string, unknown>[]) {
    delete f.manager;
    delete (f.last as Record<string, unknown>).management;
  }
  const s = migrate(old);
  if (!s) throw new Error('kayıt taşınamadı');
  expect(s.version).toBe(SAVE_VERSION);
  expect(s.tutorial).toBeNull();
  expect(s.cash).toBe(now.cash);
  expect(s.firms[0].name).toBe('Fırın');
  expect(s.worthHist).toHaveLength(s.ledger.length);
  const later = run(s, 400);
  expect(Number.isFinite(netWorth(later))).toBe(true);
  expect(migrate({ version: 99, firms: [], macro: {} })).toBeNull();
  expect(migrate(null)).toBeNull();
  expect(migrate(now)).toBe(now);
});

test('rakibin hamlesi talebi düşürür, batması artırır', () => {
  const s = base();
  const calm = rivalFactor(s, 'gida');
  const [a, ...rest] = s.rivals.gida;
  const attack: GameState = { ...s, rivals: { ...s.rivals, gida: [{ ...a, move: { kind: 'fiyat', days: 60 } }, ...rest] } };
  const gone: GameState = { ...s, rivals: { ...s.rivals, gida: [{ ...a, goneUntil: 999 }, ...rest] } };
  expect(rivalFactor(attack, 'gida')).toBeLessThan(calm);
  expect(rivalFactor(gone, 'gida')).toBeGreaterThan(calm);
  const shares = marketShares(run(s, 5), run(s, 5).firms[0]);
  expect(shares.reduce((n, x) => n + x.share, 0)).toBeCloseTo(1);
});

test('genel müdür tutulur, yönetir, ayrılır; kötü kararları toparlar', () => {
  let s = base();
  const id = s.firms[0].id;
  expect(managerCandidates(s, s.firms[0])).toEqual(managerCandidates(s, s.firms[0]));
  // Tek dünyanın şansına kalmasın: sekiz ayrı dünyada, gerçekten kötü yönetilen dükkânla
  for (let seed = 1; seed <= 8; seed++) {
    const start = ok(openFirm({ ...createGame('Test', 'Test Holding', seed), tutorial: null, cash: 5e6 }, 'gida', 'Fırın'));
    const bad = { ...start, firms: [{ ...start.firms[0], price: 0.75, marketing: 4, staffing: 1 }] };
    const lazy = run(bad, 240);
    const fixed = run(ok(hireManager(bad, bad.firms[0].id, 'satis')), 240);
    expect(forecastMonth(fixed, fixed.firms[0]).profit).toBeGreaterThan(forecastMonth(lazy, lazy.firms[0]).profit);
  }
  const managed = run(ok(hireManager(s, id, 'satis')), 60);
  expect(ok(setManagerAuto(managed, id, false)).firms[0].manager?.auto).toBe(false);
  expect(ok(fireManager(managed, id)).firms[0].manager).toBeNull();
});

test('prestij varlığı alıp satmak hep zarar ettirir', () => {
  const s = base(1e13);
  for (const id of LUXURY_IDS) {
    expect(LUXURIES[id].keep).toBeLessThan(0.95);
    const back = ok(sellLuxury(ok(buyLuxury(s, id)), id));
    expect(back.cash).toBeLessThan(s.cash);
    expect(netWorth(back)).toBeLessThan(netWorth(s));
    expect(buyLuxury(ok(buyLuxury(s, id)), id).ok).toBe(false);
  }
});

test('kart ve haber havuzu geniş, kimlikler tekil', () => {
  expect(CHOICES.length).toBeGreaterThanOrEqual(24);
  expect(WORLD_EVENTS.length).toBeGreaterThanOrEqual(40);
  expect(new Set(CHOICES.map((c) => c.id)).size).toBe(CHOICES.length);
  expect(new Set(WORLD_EVENTS.map((e) => e.id)).size).toBe(WORLD_EVENTS.length);
});
