import { bankLock, closeCredit, creditRate, openTerm, takeCredit, TERM_DAYS, termRate } from '@/game/bank';
import { BANK_IDS, START_SCORE } from '@/game/banks';
import { ASSETS, ASSET_IDS } from '@/game/data';
import { advanceDay, answerChoice, buyAsset, buyStake, buyVehicles, createGame, dropVehicles, fireStaff, forAllFirms, giveBonus, hireManager, hireStaff, interview, maintainFirm, migrate, openFirm, relabel, sellAsset, sellStake, setOrder, type Result, tuneFirm } from '@/game/engine';
import { callLate, closeFinance, enforce, financeValue, openFinance, stepFinance, tuneFinance } from '@/game/finance';
import { fleetMonth } from '@/game/fleet';
import { addFeature, openSite, sellSite, siteCeiling, siteMonth, tuneSite } from '@/game/sites';
import { TUTORIAL } from '@/game/tutorial';
import { forecastMonth } from '@/game/firm';
import { groupValue, rivalPrice } from '@/game/group';
import { positionValue, quoteBuy } from '@/game/market';
import { MEME_EDGE, stepMeme } from '@/game/memes';
import { managerCandidates } from '@/game/people';
import { SCENARIOS, stepScenario } from '@/game/scenarios';
import { candidates } from '@/game/staff';
import type { AssetId, GameState } from '@/game/types';
import { netWorth, netWorthUsd } from '@/game/wealth';
import { priceTry } from '@/game/economy';

import { playBot } from './bot';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const fresh = (seed = 1): GameState => ({ ...createGame('A', 'B', seed), tutorial: null });
const shop = (seed = 1) => ok(openFirm(fresh(seed), 'gida', 'Dükkân'));
/** Hiçbir şeye karışmayan oyuncu */
function idle(s: GameState, days: number, daily?: (s: GameState) => GameState): GameState {
  for (let d = 0; d < days && !s.bankrupt; d++) s = daily ? daily(advanceDay({ ...s, pending: null, yearReport: null })) : advanceDay({ ...s, pending: null, yearReport: null });
  return s;
}
const MEMES = ASSET_IDS.filter((id) => ASSETS[id].meme);

test('bugün alınan yarın satılır; eldeki eski pay bugün de satılabilir', () => {
  const s = ok(buyAsset(fresh(), 'pati', 10_000));
  expect(sellAsset(s, 'pati', 1).ok).toBe(false);
  const next = { ...s, day: s.day + 1 };
  const more = ok(buyAsset(next, 'pati', 10_000));
  const left = ok(sellAsset(more, 'pati', 1));
  expect(left.positions.pati?.qty).toBeCloseTo((more.positions.pati?.qty ?? 0) - (s.positions.pati?.qty ?? 0), 3);
  expect(sellAsset(left, 'pati', 1).ok).toBe(false);
});

test('küçük coin sakin günde de çılgınlıkta da ortalamada kaybettirir', () => {
  const s = fresh(5);
  for (const heat of [0, 5]) {
    let sum = 0;
    const n = 150_000;
    for (let i = 0; i < n; i++) sum += stepMeme(s, 'pati', { price: 1, hist: [], heat }).price;
    expect(Math.abs(sum / n - MEME_EDGE)).toBeLessThan(0.006);
  }
});

test('coin bir günde on katına çıkabilir, %90 çakılabilir ama yok olmaz', () => {
  const s = fresh(3);
  const days = Array.from({ length: 60_000 }, () => stepMeme(s, 'simit', { price: 1, hist: [] }).price);
  expect(Math.max(...days)).toBeGreaterThan(10);
  expect(Math.min(...days)).toBeLessThan(0.1);
  expect(Math.min(...days)).toBeGreaterThan(0.04);
  expect(days.filter((x) => x >= 2).length).toBeGreaterThan(100);
});

test('emri bölmek fiyat kaymasından kurtarmaz', () => {
  const s = { ...fresh(), cash: 1e9 };
  const one = ok(buyAsset(s, 'pati', 8e7)).positions.pati?.qty ?? 0;
  let t = s;
  for (let i = 0; i < 8; i++) t = ok(buyAsset(t, 'pati', 1e7));
  expect(t.positions.pati?.qty).toBeCloseTo(one, -1);
  expect(quoteBuy(s, 'pati', 8e7).slip).toBeGreaterThan(1e6);
  expect(quoteBuy(s, 'altin', 8e7).slip).toBeLessThan(1);
  expect(positionValue(t, 'pati')).toBeLessThan((t.positions.pati?.qty ?? 0) * priceTry(t, 'pati'));
});

test('zarar kes emri kendiliğinden satar', () => {
  let s = ok(buyAsset(fresh(), 'altin', 100_000));
  s = ok(setOrder(s, 'altin', { stop: 0.1 }));
  s = { ...s, assets: { ...s.assets, altin: { ...s.assets.altin, price: s.assets.altin.price * 0.7 } } };
  s = advanceDay(s);
  expect(s.positions.altin).toBeUndefined();
  expect(s.news.some((n) => n.title.startsWith('Otomatik satış'))).toBe(true);
});

test('hiçbir şey yapmadan zaman geçirmek kaybettirir', () => {
  for (const seed of [1, 2, 3]) {
    const s = shop(seed);
    const real = (x: GameState) => netWorth(x) / x.macro.cpi;
    expect(real(idle(s, 720))).toBeLessThan(real(s) * 0.6);
    // Parayı faize koyup beklemek de enflasyona yenilir
    const saver = { ...fresh(seed), cash: 0, deposit: 750_000 };
    expect(real(idle(saver, 720))).toBeLessThan(real(saver));
  }
});

test('işi yalnızca müdüre bırakan, kendisi yöneteni yakalayamaz', () => {
  const lazy = [1, 2, 3].map((seed) => netWorthUsd(idle(shop(seed), 1440, (s) => {
    const f = s.firms[0];
    if (!f || f.manager || s.day % 30) return s;
    const r = hireManager(s, f.id, managerCandidates(s, f)[0].skill);
    return r.ok ? r.state : s;
  })));
  const active = [1, 2, 3].map((seed) => netWorthUsd(playBot(seed, 'gida', 4)));
  const mid = (x: number[]) => [...x].sort((a, b) => a - b)[1];
  expect(mid(lazy)).toBeLessThan(mid(active) * 0.4);
});

test('etiket enflasyonla geride kalır, tek hamleyle güncellenir', () => {
  const s = idle(shop(), 120);
  const f = s.firms[0];
  expect(f.price).toBeLessThan(0.97);
  const t = ok(relabel(s, f.id));
  expect(t.firms[0].price).toBe(1);
  expect(forecastMonth(t, t.firms[0]).revenue).toBeGreaterThan(0);
});

test('işe alım: görüşme gerçeği gösterir, koltuk tektir, tazminat ödenir', () => {
  let s = shop();
  const { id } = s.firms[0];
  const [a, b] = candidates(s, s.firms[0], 'usta');
  expect(candidates(s, s.firms[0], 'usta')).toEqual(candidates(s, s.firms[0], 'usta'));
  s = ok(interview(s, id, a.id));
  expect(interview(s, id, a.id).ok).toBe(false);
  const before = forecastMonth(s, s.firms[0]).capacity;
  s = ok(hireStaff(s, id, a.id));
  expect(s.firms[0].team[0]).toMatchObject({ name: a.name, known: true });
  expect(forecastMonth(s, s.firms[0]).capacity).toBeGreaterThan(before);
  expect(hireStaff(s, id, b.id).ok).toBe(false);
  const cash = s.cash;
  s = ok(fireStaff(s, id, a.id));
  expect(s.cash).toBeLessThan(cash);
  expect(s.firms[0].team).toHaveLength(0);
});

test('ortaklık: %25 hemen, yönetim kurul onayıyla, tamamı listeden çıkararak alınır', () => {
  let s: GameState = { ...fresh(), cash: 1e12 };
  const { name } = s.rich.tr[60];
  s = ok(buyStake(s, name, 0.25));
  expect(s.group[0].share).toBe(0.25);
  const worth = netWorth(s);
  s = ok(buyStake(s, name, 1));
  // Bloke bedel servette görünür
  expect(netWorth(s) / worth).toBeCloseTo(1, 5);
  expect(buyStake(s, s.rich.tr[70].name, 1).ok).toBe(false);
  expect(sellStake(s, s.group[0].id).ok).toBe(false);
  let done: GameState | null = null;
  for (let k = 0; k < 20 && !done; k++) {
    const t = idle({ ...s, rng: s.rng + k * 977 }, 46);
    expect(t.deals).toHaveLength(0);
    if (t.group[0].share === 1) done = t;
    else expect(t.group[0].share).toBe(0.25);
  }
  if (!done) throw new Error('kurul hiç onay vermedi');
  expect(done.rich.tr).toHaveLength(100);
  expect(done.rich.tr.some((r) => r.name === name)).toBe(false);
  const cash = done.cash;
  const value = groupValue(done);
  const sold = ok(sellStake(done, done.group[0].id));
  expect(sold.cash - cash).toBeCloseTo(value, 0);
  expect(sold.rich.tr).toHaveLength(100);
});

test('rakip satın alınınca pazardan çekilir', () => {
  const s: GameState = { ...shop(), cash: 1e10 };
  const r = s.rivals.gida[0];
  expect(rivalPrice(s, 'gida', r)).toBeGreaterThan(0);
  const offer = ok(buyStake(s, r.name, 1, 'gida'));
  let won = false;
  for (let k = 0; k < 20 && !won; k++) {
    const t = idle({ ...offer, rng: offer.rng + k * 977 }, 46);
    won = t.group.length === 1;
    if (won) expect(t.rivals.gida.find((x) => x.name === r.name)?.goneUntil).toBeGreaterThan(t.day + 900);
  }
  expect(won).toBe(true);
});

test('vadeli hesap oranı kilitler; krizde kısa, büyümede uzun vade iyi öder', () => {
  const s = fresh();
  const at = (regime: GameState['macro']['regime']) => ({ ...s, macro: { ...s.macro, regime } });
  expect(termRate(at('kriz'), 30)).toBeGreaterThan(termRate(at('kriz'), 360));
  expect(termRate(at('genisleme'), 360)).toBeGreaterThan(termRate(at('genisleme'), 30));
  const t = idle(ok(openTerm(s, 100_000, 30)), 31);
  expect(t.terms).toHaveLength(0);
  expect(t.deposit).toBeGreaterThan(100_000 * (1 + (termRate(s, 30) * 30) / 360) - 1);
});

test('taksitli kredi vadesinde biter, erken kapanabilir', () => {
  const s = ok(takeCredit(shop(), 50_000, 12));
  expect(s.credits[0].pay * 12).toBeGreaterThan(50_000);
  expect(ok(closeCredit(s, 0)).credits).toHaveLength(0);
  expect(idle({ ...s, cash: 5e6 }, 361).credits).toHaveLength(0);
});

test('dünya gündemi başlar, biter; savaşta petrol artar, havayolu düşer', () => {
  const s = fresh(4);
  s.day = 400;
  const war = SCENARIOS.find((x) => x.id === 'savas');
  expect(war?.start.jump?.petrol).toBeGreaterThan(0);
  expect(war?.start.jump?.havayolu).toBeLessThan(0);
  let started = 0;
  let ended = 0;
  for (let d = 0; d < 6000; d++) {
    const was = s.saga?.id;
    s.day += 1;
    stepScenario(s);
    if (!was && s.saga) started += 1;
    if (was && !s.saga) ended += 1;
  }
  expect(started).toBeGreaterThan(5);
  expect(started - ended).toBeLessThanOrEqual(1);
  for (const x of SCENARIOS) for (const b of [x.start, ...x.worse, x.end]) for (const id of Object.keys(b.jump ?? {})) expect(ASSETS[id as AssetId]).toBeDefined();
});

test('v4 kaydı yeni alanlarla açılır, eldekiler korunur', () => {
  const s = idle(shop(), 40);
  const old = JSON.parse(JSON.stringify({ ...s, version: 4, deposit: 5_000, positions: { btc: { qty: 0.01, cost: 1_000 } } }));
  for (const k of ['terms', 'credits', 'group', 'deals', 'saga', 'lastSaga', 'sagaRest', 'turnover', 'bank', 'score', 'finance', 'sites', 'roof', 'roofAsk']) delete old[k];
  for (const id of [...MEMES, 'sol']) delete old.assets[id];
  for (const f of old.firms) for (const k of ['rookies', 'team', 'met', 'cond', 'fresh', 'priceGoal', 'wageGoal', 'bonuses', 'cheer', 'slump', 'fleet']) delete f[k];
  const t = migrate(old);
  if (!t) throw new Error('kayıt açılmadı');
  expect(t.positions).toEqual(old.positions);
  expect(t.cash).toBe(old.cash);
  expect(t.firms[0]).toMatchObject({ cond: 100, fresh: 100, team: [] });
  for (const id of MEMES) expect(t.assets[id].price).toBeGreaterThan(0);
  expect(ok(sellAsset(t, 'btc', 1)).positions.btc).toBeUndefined();
  expect(idle(t, 60).day).toBe(t.day + 60);
});

test('bankalar farklı oran verir; not düşükse ucuz banka kapıyı açmaz', () => {
  const s = shop();
  expect(creditRate(s, 12, 'cinar')).toBeLessThan(creditRate(s, 12, 'turkuaz'));
  expect(termRate(s, 90, 'turkuaz')).toBeGreaterThan(termRate(s, 90, 'cinar'));
  expect(bankLock(s, 'atlas')).toBeTruthy();
  expect(takeCredit({ ...s, score: 500 }, 1_000, 12, 'cinar').ok).toBe(false);
  // Borç alıp faize yatırarak kazanılamaz
  for (const rate of [0.08, 0.15, 0.3, 0.5]) for (const regime of ['genisleme', 'normal', 'durgunluk', 'kriz'] as const) for (const score of [600, 1900]) for (const day of [0, 30, 60, 90, 120]) {
    const g: GameState = { ...s, day, score, macro: { ...s.macro, rate, regime } };
    const best = Math.max(...BANK_IDS.flatMap((b) => TERM_DAYS.map((d) => termRate(g, d, b))));
    for (const b of BANK_IDS) expect(creditRate(g, 12, b)).toBeGreaterThan(best);
  }
});

test('eksi kasa kredi notunu düşürür, düzenli ödeme yükseltir', () => {
  const good = idle({ ...ok(takeCredit(shop(), 20_000, 12)), cash: 5e6 }, 180);
  expect(good.score).toBeGreaterThan(START_SCORE);
  expect(idle({ ...shop(), cash: -50_000, firms: [] }, 60).score).toBeLessThan(START_SCORE);
});

test('ikramiye yılda en çok iki kez verilir, morali yükseltir, motivasyon düşüşünü bitirir', () => {
  let s = shop();
  const { id } = s.firms[0];
  s = { ...s, cash: 5e6, firms: [{ ...s.firms[0], slump: 60, morale: 40 }] };
  const slow = forecastMonth(s, s.firms[0]).profit;
  s = ok(giveBonus(s, id));
  expect(s.firms[0]).toMatchObject({ slump: 0, morale: 58 });
  expect(forecastMonth(s, s.firms[0]).profit).toBeGreaterThan(slow);
  s = ok(giveBonus(s, id));
  expect(giveBonus(s, id).ok).toBe(false);
  expect(giveBonus({ ...s, day: s.day + 361 }, id).ok).toBe(true);
});

test('finans şirketi $3 milyarla açılır; ödeyen, geciken ve icralık müşteri oluşur', () => {
  expect(openFinance(shop(), 'X', 1e9).ok).toBe(false);
  let s: GameState = { ...fresh(), cash: 5e11 };
  const before = netWorth(s);
  s = ok(openFinance(s, 'Güven', 2e10));
  expect(netWorth(s)).toBeCloseTo(before, -3);
  s = idle(s, 361);
  const c = s.finance;
  if (!c) throw new Error('şirket yok');
  expect(c.book).toBeGreaterThan(0);
  expect(c.late).toBeGreaterThan(0);
  const called = ok(callLate(s));
  expect(callLate(called).ok).toBe(false);
  const sued = ok(enforce(called));
  expect(sued.finance?.late).toBe(0);
  expect(sued.finance?.legal).toBeGreaterThan(0);
  expect(ok(closeFinance(sued)).finance).toBeNull();
});

test('gevşek politika ve yüksek mevduat, krizde sıkı politikadan çok batırır', () => {
  const run = (policy: 'siki' | 'gevsek') => {
    let s: GameState = { ...fresh(2), cash: 5e11 };
    s = ok(tuneFinance(ok(openFinance(s, 'F', 2e10)), { policy, leverage: policy === 'siki' ? 0 : 4 }));
    for (let i = 0; i < 24; i++) {
      s = { ...s, macro: { ...s.macro, regime: 'kriz', mood: 0.7 } };
      stepFinance(s);
    }
    return financeValue(s);
  };
  expect(run('gevsek')).toBeLessThan(run('siki'));
});

test('site: sunucu dolunca kullanıcı kaçar, eksi kasada bile ayar yapılabilir', () => {
  let s = ok(openSite({ ...fresh(), cash: 5e6 }, 'forum', 'Kahvehane'));
  expect(openSite(s, 'forum', 'İkinci').ok).toBe(false);
  const x = { ...s.sites[0], users: 60_000, quality: 70, potential: 0.3 };
  s = { ...s, cash: -5, sites: [x] };
  expect(siteCeiling(ok(tuneSite(s, x.id, { server: 1 })).sites[0])).toBeGreaterThan(siteCeiling(x));
  expect(siteMonth(s, { ...x, server: 1 }).server).toBeGreaterThan(siteMonth(s, x).server);
  expect(addFeature(s, x.id).ok).toBe(false);
  expect(ok(sellSite(s, x.id)).sites).toHaveLength(0);
});

test('filo: garaj sınırlıdır, uçak hava kargo aşamasında açılır, petrol kârı düşürür', () => {
  let s: GameState = { ...ok(openFirm(fresh(), 'lojistik', 'Kargo')), cash: 1e12 };
  const { id } = s.firms[0];
  expect(buyVehicles(s, id, 'panelvan', 3, false).ok).toBe(false);
  expect(buyVehicles(s, id, 'jumbo', 1, false).ok).toBe(false);
  s = ok(buyVehicles(s, id, 'panelvan', 2, true));
  expect(ok(dropVehicles(s, id, 'panelvan', 2, true)).firms[0].fleet).toHaveLength(0);
  s = { ...s, firms: [{ ...s.firms[0], stage: 4 }] };
  s = ok(buyVehicles(s, id, 'jumbo', 2, false));
  const shock = { ...s, assets: { ...s.assets, petrol: { ...s.assets.petrol, price: s.assets.petrol.price * 1.6 } } };
  expect(fleetMonth(shock, s.firms[0]).profit).toBeLessThan(fleetMonth(s, s.firms[0]).profit);
  expect(advanceDay(s).firms[0].fleet).toHaveLength(2);
});

test('üç farklı işten sonra çatı holding teklifi gelir, toplu yönetim açılır', () => {
  let s: GameState = { ...shop(), cash: 5e7 };
  s = ok(openFirm(ok(openFirm(s, 'tarim', 'Sera')), 'restoran', 'Lokanta'));
  expect(forAllFirms(s, maintainFirm, 'x').ok).toBe(false);
  s = advanceDay(s);
  expect(s.pending?.id).toBe('cati');
  s = ok(answerChoice(s, 0));
  expect(s.roof).toBe(s.day);
  s = idle(s, 60);
  const t = ok(forAllFirms(s, maintainFirm, 'bakım yapıldı.'));
  expect(t.firms.every((f) => f.cond === 100)).toBe(true);
});

test('Dünya 100 gerçeğe yakın büyüklükte ve tekil adlıdır', () => {
  const { world } = fresh().rich;
  expect(world).toHaveLength(100);
  expect(new Set(world.map((r) => r.name)).size).toBe(100);
  expect(world[0].worth).toBeGreaterThan(4e12);
  expect(world[99].worth).toBeGreaterThan(1.5e11);
});

test('enflasyonla eriyen etiket, öğreticinin fiyat adımını kendiliğinden geçirmez', () => {
  const step = TUTORIAL.find((t) => t.id === 'fiyat');
  const s = idle(shop(), 60);
  expect(s.firms[0].price).toBeLessThan(1);
  expect(step?.done?.(s, '/')).toBe(false);
  expect(step?.done?.(ok(tuneFirm(s, s.firms[0].id, { price: s.firms[0].price + 0.05 })), '/')).toBe(true);
});
