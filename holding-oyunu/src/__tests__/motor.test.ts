import { ASSET_IDS, SECTOR_IDS, START_CASH } from '@/game/data';
import {
  advanceDay, answerChoice, borrow, buyAsset, createGame, DISTRESS_LIMIT, enterCountry, growFirm, openFirm, repay, sellAsset, sellFirm, tuneFirm, upgradeFirm,
  type Result,
} from '@/game/engine';
import { CHOICES } from '@/game/choices';
import { forecastMonth, newFirm, setupCost } from '@/game/firm';
import { num, pct, tl } from '@/game/format';
import { rankIn } from '@/game/rich';
import type { GameState } from '@/game/types';
import { creditLimit, netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const fresh = (seed = 7) => createGame('Deniz', 'Deniz Holding', seed);
const withShop = (seed = 7) => ok(openFirm(fresh(seed), 'gida', 'Köşe Fırın'));
const run = (s: GameState, days: number) => {
  for (let i = 0; i < days; i++) s = advanceDay({ ...s, pending: null, yearReport: null, tutorial: null });
  return s;
};

test('aynı tohum aynı dünyayı üretir ve girdi değişmez', () => {
  const s = withShop();
  const before = JSON.stringify(s);
  expect(JSON.stringify(run(s, 200))).toBe(JSON.stringify(run(s, 200)));
  expect(JSON.stringify(s)).toBe(before);
});

test('kayıt JSON üzerinden kayıpsız gidip gelir', () => {
  const s = run(withShop(), 100);
  const copy = JSON.parse(JSON.stringify(s)) as GameState;
  expect(JSON.stringify(run(copy, 60))).toBe(JSON.stringify(run(s, 60)));
});

test('uzun oyunda hiçbir sayı bozulmaz', () => {
  let s = withShop(3);
  for (let y = 0; y < 8; y++) {
    s = run(s, 360);
    expect(Number.isFinite(netWorth(s))).toBe(true);
    for (const id of ASSET_IDS) expect(Number.isFinite(s.assets[id].price)).toBe(true);
  }
});

test('her sektör açılışta kâr edebilir', () => {
  const s = fresh();
  for (const id of SECTOR_IDS) {
    const f = newFirm(s, id, 'x');
    const best = Math.max(...[0.9, 1, 1.1, 1.25].flatMap((price) => [0.7, 1].map((k) => forecastMonth(s, { ...f, price, workers: Math.round(f.workers * k) }).profit)));
    expect(best).toBeGreaterThan(0);
  }
});

test('işletme açmak kasadan düşer; aynı sektöre iki kez girilmez', () => {
  const s = withShop();
  expect(s.cash).toBeCloseTo(START_CASH - setupCost('gida', 0, 1));
  expect(openFirm(s, 'gida', 'İkinci').ok).toBe(false);
});

test('pahalı ürün daha az satar', () => {
  const s = withShop();
  const f = s.firms[0];
  expect(forecastMonth(s, { ...f, price: 1.4 }).demand).toBeLessThan(forecastMonth(s, f).demand);
});

test('petrol şoku petrole bağlı şirketin kârını düşürür', () => {
  const s = ok(openFirm(fresh(), 'tarim', 'Sera'));
  const shock = { ...s, assets: { ...s.assets, petrol: { ...s.assets.petrol, price: s.assets.petrol.price * 2 } } };
  expect(forecastMonth(shock, s.firms[0]).profit).toBeLessThan(forecastMonth(s, s.firms[0]).profit);
});

test('altın al-sat yalnızca komisyon kaybettirir', () => {
  const s = withShop();
  const bought = ok(buyAsset(s, 'altin', 100_000));
  // Takas: bugün alınan bugün satılamaz
  expect(sellAsset(bought, 'altin', 1).ok).toBe(false);
  const sold = ok(sellAsset({ ...bought, day: bought.day + 1 }, 'altin', 1));
  expect(sold.positions.altin).toBeUndefined();
  expect(s.cash - sold.cash).toBeGreaterThan(0);
  expect(s.cash - sold.cash).toBeLessThan(1_000);
  expect(buyAsset(s, 'altin', s.cash + 1).ok).toBe(false);
  expect(buyAsset(s, 'altin', NaN).ok).toBe(false);
});

test('kredi limiti aşılamaz ve net serveti değiştirmez', () => {
  const s = withShop();
  const limit = creditLimit(s);
  expect(borrow(s, limit * 1.1).ok).toBe(false);
  const b = ok(borrow(s, limit * 0.5));
  expect(netWorth(b)).toBeCloseTo(netWorth(s));
  expect(ok(repay(b, Infinity)).loan).toBe(0);
});

test('büyüme ve ihracat şartları korunur', () => {
  const rich = { ...withShop(), cash: 1e12 };
  const id = rich.firms[0].id;
  expect(growFirm(rich, id).ok).toBe(false); // kalite 42 < 45
  expect(enterCountry(rich, id, 'irak').ok).toBe(false);
  let s: GameState = { ...rich, firms: [{ ...rich.firms[0], quality: 60 }] };
  s = ok(growFirm(ok(growFirm(s, id)), id));
  s = ok(enterCountry(s, id, 'irak'));
  s = run(s, 30);
  expect(s.firms[0].last.exportRevenue).toBeGreaterThan(0);
});

test('geliştirme kademesi aşamayla sınırlı, ayarlar aralıkta kalır', () => {
  let s: GameState = { ...withShop(), cash: 1e12 };
  const id = s.firms[0].id;
  s = ok(upgradeFirm(ok(upgradeFirm(s, id, 'arge')), id, 'arge'));
  expect(upgradeFirm(s, id, 'arge').ok).toBe(false);
  expect(ok(tuneFirm(s, id, { price: 9, staffing: 0 })).firms[0]).toMatchObject({ price: 1.5, staffing: 0.25 });
});

test('kapanmayan borç hacze ve iflasa götürür', () => {
  let s: GameState = { ...withShop(), cash: -5e7 };
  s = run(s, DISTRESS_LIMIT);
  expect(s.firms).toHaveLength(0);
  expect(s.bankrupt).toBe(true);
  expect(advanceDay(s)).toBe(s);
});

test('aç-sat ile bedava para kazanılmaz', () => {
  for (const id of SECTOR_IDS) {
    const s = ok(openFirm(fresh(), id, 'x'));
    expect(ok(sellFirm(s, s.firms[0].id)).cash).toBeLessThan(START_CASH);
  }
});

test('satılan şirket parasını getirir', () => {
  const s = withShop();
  const sold = ok(sellFirm(s, s.firms[0].id));
  expect(sold.firms).toHaveLength(0);
  expect(sold.cash).toBeGreaterThan(s.cash);
});

test('bütün karar kartlarının bütün seçenekleri çalışır', () => {
  const base = run(withShop(), 40);
  for (const c of CHOICES) {
    c.options.forEach((_, i) => {
      const s = { ...base, pending: { id: c.id, firmId: base.firms[0].id, amount: c.amount(base, base.firms[0]) } };
      expect(advanceDay(s)).toBe(s); // karar verilmeden gün ilerlemez
      const r = answerChoice(s, i);
      expect(r.ok && r.message.length > 0 && r.state.pending === null).toBe(true);
    });
  }
});

test('zenginler listesi 100 kişilik ve sıralı; sıra doğru hesaplanır', () => {
  const { tr } = fresh().rich;
  expect(tr).toHaveLength(100);
  expect(new Set(tr.map((r) => r.name)).size).toBe(100);
  expect(rankIn(tr, tr[0].worth + 1)).toBe(1);
  expect(rankIn(tr, tr[99].worth + 1)).toBe(100);
  expect(rankIn(tr, 0)).toBeNull();
});

test('Türkçe sayı yazımı', () => {
  expect(num(1234567.5, 1)).toBe('1.234.567,5');
  expect(tl(-2_500_000)).toBe('−₺2,50 Mn');
  expect(pct(-0.123)).toBe('−%12,3');
  expect(num(-0.001)).toBe('0');
});
