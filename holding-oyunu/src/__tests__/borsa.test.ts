import { adCoin, burnCoin, closeCoin, coinPrice, crowdOf, launchCoin, listCoin, sellTreasury, SUPPLY } from '@/game/coin';
import { ASSETS, ASSET_IDS, FX_HIGH, FX_LOW } from '@/game/data';
import { checkup, deskWage, fundDesk, hireDesk, modestBuy, shrinkDesk } from '@/game/desk';
import { priceTry } from '@/game/economy';
import { addLimit, advanceDay, buyAsset, cancelLimit, createGame, migrate, sellAsset, setBuyPlan, setOrder, type Result } from '@/game/engine';
import { parseAmount, tidyAmount } from '@/game/format';
import { closeFuture, futureValue, liquidAt, MARGIN_CAP, openFuture, stepFutures } from '@/game/futures';
import { holdingShare, positionValue, quoteBuy, quoteSell } from '@/game/market';
import { inDip, stepMeme } from '@/game/memes';
import { runOrders } from '@/game/orders';
import { STOCK_IDS } from '@/game/stocks';
import type { AssetId, GameState } from '@/game/types';
import { netWorth } from '@/game/wealth';
import { applyPush, bustOdds, fadePush, herdOdds, stepWhales } from '@/game/whale';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const rich = (seed = 1, cash = 1e9): GameState => ({ ...createGame('A', 'B', seed), tutorial: null, cash, nextChoiceDay: 1e9 });
const day = (s: GameState) => advanceDay({ ...s, pending: null, yearReport: null });
/** Fiyatı elle değiştirilmiş taslak */
const priced = (s: GameState, id: AssetId, k: number): GameState => ({ ...s, assets: { ...s.assets, [id]: { ...s.assets[id], price: s.assets[id].price * k } } });

describe('kur ve piyasanın sınırları', () => {
  test('sekiz yılda dolar banttan çıkmaz, hiçbir şirket ve coin yok olmaz', () => {
    for (const seed of [1, 2, 3]) {
      let s = rich(seed);
      let [lo, hi] = [99, 0];
      for (let d = 0; d < 2880; d++) {
        s = day(s);
        lo = Math.min(lo, s.macro.fx);
        hi = Math.max(hi, s.macro.fx);
        for (const id of ASSET_IDS) if (!(s.assets[id].price > 0)) throw new Error(`${id} ${d}. gün fiyatsız`);
      }
      expect(lo).toBeGreaterThanOrEqual(FX_LOW);
      expect(hi).toBeLessThanOrEqual(FX_HIGH);
      // Gerçekten oynar: sabit kur değildir
      expect(hi - lo).toBeGreaterThan(2);
      for (const id of STOCK_IDS) expect(s.assets[id].price / ASSETS[id].base).toBeGreaterThan(0.05);
      expect(s.news.some((n) => /borsadan çık|iflas etti.*hisse|yeniden çıkar/i.test(n.title))).toBe(false);
    }
  });
  test('dibe çakılan coin bir gün ansızın dirilir', () => {
    let woke = 0;
    let days = 0;
    for (let k = 1; k <= 30; k++) {
      const s = rich(k);
      let p = ASSETS.pati.base * 0.012;
      let heat = 0;
      for (let d = 0; d < 720; d++) {
        const next = stepMeme({ ...s, rng: k * 9973 + d * 31 }, 'pati', { price: p, hist: [], heat });
        if (inDip('pati', p) && next.price > p * 1.8) woke++;
        p = next.price;
        heat = next.heat ?? 0;
        days++;
        expect(p).toBeGreaterThan(0);
      }
    }
    expect(woke).toBeGreaterThan(5);
    expect(woke / days).toBeLessThan(0.02);
  });
});

describe('balina', () => {
  test('büyük para fiyatı iter, küçük para itmez', () => {
    const s = rich(1, 1e10);
    expect(quoteBuy(s, 'pati', 1000).move).toBeLessThan(0.001);
    const b = ok(buyAsset(s, 'pati', 2.4e8));
    expect(b.assets.pati.price).toBeGreaterThan(s.assets.pati.price * 1.15);
    expect(quoteBuy(s, 'altin', 1e6).move).toBeLessThan(0.001);
  });
  test('aynı gün al sat kâr ettirmez, bölmek de ucuza getirmez', () => {
    const s = rich(1, 1e10);
    for (const id of ['pati', 'ruzgar', 'btc', 'altin'] as const) {
      const one = quoteBuy(s, id, 1e8);
      const half = ok(buyAsset(s, id, 5e7));
      const two = quoteBuy(half, id, 5e7);
      expect(half.positions[id]!.qty + two.qty).toBeLessThanOrEqual(one.qty * 1.0001);
      // Takas kilidi olmasa bile gidiş dönüş zarardır
      const full = ok(buyAsset(s, id, 1e8));
      expect(quoteSell(full, id, full.positions[id]!.qty).money).toBeLessThan(1e8);
    }
  });
  test('itme söner ve tekrarlanan oyun daha az tutar', () => {
    const s = rich(1);
    applyPush(s, 'pati', 0.4);
    let back = 0;
    for (let d = 0; d < 60; d++) back += fadePush(s, 'pati');
    expect(back).toBeLessThan(-0.15);
    expect(s.push.pati).toBeUndefined();
    const again = { ...s, ops: [1, 2, 3].map((k) => ({ asset: 'pati' as const, day: s.day - k * 10, size: 0.4, done: true })) };
    expect(herdOdds(again, 'pati')).toBeLessThan(herdOdds(s, 'pati') / 3);
    expect(bustOdds(again, 'pati')).toBeGreaterThan(bustOdds(s, 'pati'));
  });
  test('hissede inceleme açılabilir; ceza kesilirse alım yasaklanır, satış serbesttir', () => {
    let banned: GameState | null = null;
    let [fined, clean] = [0, 0];
    for (let k = 1; k <= 40; k++) {
      const s: GameState = { ...rich(2, 1e9), rng: k * 7919 };
      s.probe = { cases: [{ asset: 'ruzgar', due: s.day, fine: 5e6 }], banUntil: 0 };
      stepWhales(s);
      expect(s.probe.cases).toHaveLength(0);
      if (s.probe.banUntil > s.day) { fined++; banned = s; expect(s.cash).toBeCloseTo(1e9 - 5e6, 0); } else clean++;
    }
    expect(fined).toBeGreaterThan(10);
    expect(clean).toBeGreaterThan(5);
    const s = { ...banned!, positions: { oto: { qty: 100, cost: 1e4 } } };
    expect(buyAsset(s, 'oto', 1e4).ok).toBe(false);
    expect(buyAsset(s, 'altin', 1e4).ok).toBe(true);
    expect(sellAsset(s, 'oto', 1).ok).toBe(true);
  });
  test('bir şirketin yarısı borsadan toplanamaz', () => {
    let s = rich(1, 1e15);
    for (let i = 0; i < 60; i++) {
      const r = buyAsset(s, 'ruzgar', 2e9);
      if (!r.ok) break;
      s = r.state;
    }
    expect(holdingShare(s, 'ruzgar')).toBeLessThanOrEqual(0.4501);
  });
});

describe('emirler', () => {
  const held = (id: AssetId = 'altin'): GameState => ({ ...rich(1, 1e7), positions: { [id]: { qty: 100, cost: 100 * priceTry(rich(1), id) } } });
  const run = (prev: GameState, id: AssetId, k: number) => { const s = priced(prev, id, k); runOrders(s, prev); return s; };

  test('zarar kes sınıra gelince satar, gelmeden satmaz', () => {
    const s = ok(setOrder(held(), 'altin', { stop: 0.1 }));
    expect(run(s, 'altin', 0.99).positions.altin).toBeDefined();
    const out = run(s, 'altin', 0.85);
    expect(out.positions.altin).toBeUndefined();
    expect(out.fills[0]).toMatchObject({ asset: 'altin', kind: 'zarar kes' });
    expect(out.cash - s.cash).toBeCloseTo(out.fills[0].amount, 0);
    // Gün sonu fiyatından değil, sınıra yakın bir yerden satılır; sınırdan iyi satılmaz
    expect(out.fills[0].amount).toBeGreaterThanOrEqual(positionValue(priced(s, 'altin', 0.85), 'altin') * 0.999);
    expect(out.fills[0].amount).toBeLessThan(s.positions.altin!.cost * 0.905);
  });
  test('ekranda görünen kâr, satınca ele geçenle aynıdır', () => {
    for (const id of ['altin', 'oto', 'pati'] as const) {
      const s = day(ok(buyAsset(rich(1, 1e7), id, 1e5)));
      const seen = positionValue(s, id);
      expect(ok(sellAsset(s, id, 1)).cash - s.cash).toBeCloseTo(seen, 2);
    }
  });
  test('zaten geçilmiş sınır kabul edilmez', () => {
    const s = priced(held(), 'altin', 0.8);
    expect(setOrder(s, 'altin', { stop: 0.1 }).ok).toBe(false);
    expect(setOrder(s, 'altin', { stop: 0.3 }).ok).toBe(true);
    expect(setOrder(priced(held(), 'altin', 1.5), 'altin', { take: 0.2 }).ok).toBe(false);
  });
  test('kâr al hedefte satar', () => {
    const s = ok(setOrder(held(), 'altin', { take: 0.2 }));
    expect(run(s, 'altin', 1.15).positions.altin).toBeDefined();
    const out = run(s, 'altin', 1.25);
    expect(out.positions.altin).toBeUndefined();
    expect(out.fills[0].kind).toBe('kâr al');
    expect(out.fills[0].pl).toBeGreaterThan(0);
  });
  test('iz süren zirveyi izler, sonra gerileyince satar', () => {
    let s = ok(setOrder(held(), 'altin', { trail: 0.1 }));
    s = run(s, 'altin', 1.3);
    expect(s.positions.altin!.top).toBeCloseTo(priceTry(s, 'altin'), 5);
    const out = run(s, 'altin', 0.86);
    expect(out.fills[0].kind).toBe('iz süren');
    expect(out.fills[0].pl).toBeGreaterThan(0);
  });
  test('limit alış yalnız fiyat gelince çalışır, para yoksa haber verir', () => {
    const base = rich(1, 1e7);
    const p = base.assets.altin.price;
    expect(addLimit(base, { asset: 'altin', side: 'al', price: p * 1.1, amount: 1e6 }).ok).toBe(false);
    const s = ok(addLimit(base, { asset: 'altin', side: 'al', price: p * 0.95, amount: 1e6 }));
    expect(run(s, 'altin', 0.97).limits).toHaveLength(1);
    const out = run(s, 'altin', 0.94);
    expect(out.limits).toHaveLength(0);
    expect(out.positions.altin!.cost).toBe(1e6);
    const poor = run({ ...s, cash: 10 }, 'altin', 0.94);
    expect(poor.positions.altin).toBeUndefined();
    expect(poor.news[0].title).toMatch(/çalışmadı/);
    expect(ok(cancelLimit(s, s.limits[0].id)).limits).toHaveLength(0);
  });
  test('limit satış istenen parçayı satar', () => {
    const s = held();
    const x = ok(addLimit(s, { asset: 'altin', side: 'sat', price: s.assets.altin.price * 1.1, amount: 0.5 }));
    const out = run(x, 'altin', 1.12);
    expect(out.positions.altin!.qty).toBeCloseTo(50, 6);
    expect(out.fills[0].kind).toBe('limit satış');
  });
  test('düzenli alım her hafta bir kez alır', () => {
    let s = ok(setBuyPlan(rich(1, 1e7), 'dunya', 1e4, 7));
    for (let d = 0; d < 29; d++) s = day(s);
    expect(s.fills.filter((f) => f.kind === 'düzenli alım')).toHaveLength(5);
    expect(s.positions.dunya!.cost).toBeCloseTo(5e4, 0);
  });
  test('emirler gerçek akışta da satılır: her sınır eninde sonunda çalışır', () => {
    let sold = 0;
    for (const id of ['btc', 'petrol', 'oto', 'cip'] as const) {
      let s = ok(setOrder(ok(buyAsset(rich(5, 1e7), id, 1e5)), id, { stop: 0.1, take: 0.1 }));
      for (let d = 0; d < 360 && s.positions[id]; d++) s = day(s);
      if (!s.positions[id]) sold++;
    }
    expect(sold).toBe(4);
  });
});

describe('vadeli işlem', () => {
  test('kaybı teminatla sınırlıdır ve sınır aşılınca kapanır', () => {
    const base = rich(1, 1e8);
    const s = ok(openFuture(base, 'altin', 1, 5, 1e6, netWorth(base)));
    expect(s.cash).toBe(1e8 - 1e6);
    const near = priced(s, 'altin', liquidAt(s.futures[0]) / s.assets.altin.price + 0.02);
    stepFutures(near);
    expect(near.futures).toHaveLength(1);
    const dead = priced(s, 'altin', 0.5);
    stepFutures(dead);
    expect(dead.futures).toHaveLength(0);
    expect(dead.cash).toBeGreaterThanOrEqual(1e8 - 1e6);
    expect(dead.news[0].title).toMatch(/Teminat tükendi/);
  });
  test('düşüşe açılan pozisyon düşünce kazanır', () => {
    const base = rich(1, 1e8);
    const s = priced(ok(openFuture(base, 'petrol', -1, 3, 1e6, netWorth(base))), 'petrol', 0.9);
    expect(futureValue(s, s.futures[0])).toBeGreaterThan(1.25e6);
    expect(ok(closeFuture(s, s.futures[0].id)).cash).toBeGreaterThan(1e8 + 2.4e5);
  });
  test('teminat servetin beşte birini geçemez; küçük coin ve hisse yoktur', () => {
    const base = rich(1, 1e8);
    expect(openFuture(base, 'altin', 1, 2, 1e8 * MARGIN_CAP * 1.2, 1e8).ok).toBe(false);
    expect(openFuture(base, 'pati', 1, 2, 1e5, 1e8).ok).toBe(false);
  });
});

describe('yatırım masası', () => {
  test('tavsiye verir, gerekçe yazar, bazen yanılır; kendi bütçesinin dışına çıkmaz', () => {
    let s = rich(3, 1e9);
    for (const k of [1, 2, 3]) s = ok(hireDesk(s, k));
    s = ok(fundDesk(s, 1e7));
    const mine = JSON.stringify(s.positions);
    for (let d = 0; d < 900; d++) {
      s = day(s);
      expect(s.desk.budget).toBeGreaterThanOrEqual(0);
    }
    expect(s.desk.hit + s.desk.miss).toBeGreaterThan(20);
    expect(s.desk.miss).toBeGreaterThan(3);
    expect(s.desk.hit).toBeGreaterThan(s.desk.miss * 0.7);
    for (const t of s.desk.tips) {
      expect(t.why.length).toBeGreaterThanOrEqual(1);
      expect(t.why.every((w) => w.length > 5)).toBe(true);
    }
    expect(JSON.stringify(s.positions)).toBe(mine);
  });
  test('tek yatırıma yığılmayı uyarır, ölçülü dağılımı onaylar; her raporda karşı görüş vardır', () => {
    let s = rich(3, 1e8);
    expect(checkup(s, netWorth(s))).toHaveLength(0);
    const all = ok(buyAsset(s, 'btc', 5e7));
    const warn = checkup(all, netWorth(all));
    expect(warn[0]).toMatchObject({ tone: 'uyari', asset: 'btc' });
    expect(warn.some((x) => x.title.startsWith('Kripto'))).toBe(true);
    const calm = ok(buyAsset(s, 'altin', 5e6));
    expect(checkup(calm, netWorth(calm))[0].tone).toBe('iyi');
    s = ok(hireDesk(s, 1));
    for (let d = 0; d < 200; d++) s = day(s);
    expect(s.desk.tips.length).toBeGreaterThan(3);
    for (const t of s.desk.tips) expect(t.con).toBeTruthy();
  });
  test('önerilen tutar fiyatı oynatmaz, servet payını aşmaz', () => {
    for (const cash of [1e6, 1e9, 1e12]) for (const id of ['oto', 'otel', 'altin'] as const) {
      const s = rich(1, cash);
      const x = modestBuy(s, id, cash);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThanOrEqual(cash * 0.15);
      expect(quoteBuy(s, id, x).move).toBeLessThanOrEqual(0.02);
    }
  });
  test('kapatınca masanın parası kasaya döner', () => {
    const s = ok(fundDesk(ok(hireDesk(rich(1, 1e8), 1)), 1e6));
    const out = ok(shrinkDesk(s));
    expect(out.cash).toBeCloseTo(s.cash + 1e6 - deskWage(s) * 2, 0);
    expect(out.desk.level).toBe(0);
  });
});

describe('kendi coinin', () => {
  test('çıkarılır, tanıtılır, listelenir, satılır, kapanır; para yoktan var olmaz', () => {
    let s = rich(1, 1e9);
    s = ok(launchCoin(s, 'Lokum', 2e5, 0.25, 2e7));
    const first = coinPrice(s.coin!);
    s = ok(adCoin(s));
    s = ok(listCoin(s));
    for (let d = 0; d < 60; d++) s = day(s);
    const c = s.coin!;
    expect(coinPrice(c)).toBeGreaterThan(first);
    expect(c.tokens + c.treasury + crowdOf(c)).toBeCloseTo(SUPPLY, -2);
    const trust = c.trust;
    s = ok(sellTreasury(s, 0.3));
    expect(s.coin!.trust).toBeLessThan(trust);
    expect(sellTreasury(s, 0.3).ok).toBe(false);
    expect(ok(burnCoin(s, 0.5)).coin!.trust).toBeGreaterThan(s.coin!.trust);
    s = ok(closeCoin(s));
    expect(s.coin).toBeNull();
    expect(launchCoin(s, 'Lokum', 2e5, 0.25, 2e7).ok).toBe(false);
  });
  test('ilk gün kapatmak kazandırmaz', () => {
    const s = rich(1, 1e9);
    expect(ok(closeCoin(ok(launchCoin(s, 'Lokum', 2e5, 0.25, 2e7)))).cash).toBeLessThan(s.cash);
  });
});

test('beşinci sürüm kaydı: kur banda iner, lira değerler korunur, batan yatırım geri gelir', () => {
  let s = rich(4, 1e8);
  for (const id of ['btc', 'altin', 'oto', 'eur'] as const) s = ok(buyAsset(s, id, 1e6));
  for (let d = 0; d < 5; d++) s = day(s);
  const old = JSON.parse(JSON.stringify({ ...s, version: 5, macro: { ...s.macro, fx: 99 } }));
  for (const k of ['push', 'ops', 'probe', 'limits', 'plans', 'fills', 'futures', 'desk', 'coin', 'coinRest', 'watch']) delete old[k];
  delete old.macro.par;
  delete old.sectorIdx.saglik;
  delete old.rivals.saglik;
  for (const id of ['gbp', 'lityum', 'hastane', 'kurye', 'icecek', 'uzay', 'baklava', 'kedi']) { delete old.assets[id]; delete old.companies[id]; }
  for (const id of ASSET_IDS) if (old.assets[id]) old.assets[id].delistedUntil = null;
  old.assets.simit = { price: 0, hist: [...old.assets.simit.hist, 0], delistedUntil: 900 };
  const was = Object.fromEntries((['btc', 'altin', 'oto', 'eur'] as const).map((id) => [id, positionValue(old, id)]));
  const out = migrate(old)!;
  expect(out).not.toBeNull();
  expect(out.macro.fx).toBeGreaterThanOrEqual(45);
  expect(out.macro.fx).toBeLessThanOrEqual(55);
  for (const id of ['btc', 'altin', 'oto', 'eur'] as const) expect(positionValue(out, id) / was[id]).toBeCloseTo(1, 2);
  expect(out.cash).toBe(old.cash);
  expect(out.assets.simit.price).toBeGreaterThan(0);
  for (const id of ASSET_IDS) expect(out.assets[id].price).toBeGreaterThan(0);
  let g = out;
  for (let d = 0; d < 400; d++) { g = day(g); expect(g.macro.fx).toBeLessThanOrEqual(55); }
  expect(Math.max(...out.macro.fxHist)).toBeLessThanOrEqual(55);
});

test('elle yazılan tutarlar', () => {
  for (const [t, x] of [['2.500.000', 2.5e6], ['1,5 milyon', 1.5e6], ['1.5 milyon', 1.5e6], ['250 bin', 2.5e5], ['3 milyar', 3e9], ['₺750', 750], ['1.500', 1500], ['0,5', 0.5], ['12,', 12]] as const) expect(parseAmount(t)).toBeCloseTo(x, 6);
  for (const t of ['', 'abc', '1,2,3', '-5', 'milyon']) expect(parseAmount(t)).toBeNull();
  expect(tidyAmount('2500000')).toBe('2.500.000');
  expect(tidyAmount('2.5000')).toBe('25.000');
  expect(tidyAmount('1,5 milyon')).toBe('1,5 milyon');
  expect(tidyAmount('007')).toBe('7');
});
