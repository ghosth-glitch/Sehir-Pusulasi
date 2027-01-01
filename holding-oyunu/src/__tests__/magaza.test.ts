import { CAMPAIGNS, CAMPAIGN_IDS, SECTORS, SECTOR_IDS, STAGES, STORE_SIZES } from '@/game/data';
import {
  advanceDay, closeBranch, createGame, growFirm, growStore, migrate, openBranch, openFirm, SAVE_VERSION, sellFirm, startCampaign, tuneFirm, type Result,
} from '@/game/engine';
import { branchCost, campaignCost, firmDay, firmValue, forecastMonth, maxBranches, newFirm, storeUpCost, workersNeeded } from '@/game/firm';
import { GOALS } from '@/game/goals';
import { makeRich } from '@/game/rich';
import { salesTips } from '@/game/sales';
import type { Firm, GameState, SectorId } from '@/game/types';
import { netWorth } from '@/game/wealth';

const ok = (r: Result): GameState => {
  if (!r.ok) throw new Error(r.message);
  return r.state;
};
const open = (sector: SectorId = 'gida', cash = 1e9): GameState => ok(openFirm({ ...createGame('Test', 'Test Holding', 11), tutorial: null, cash }, sector, 'Deneme'));
const run = (s: GameState, days: number) => {
  for (let i = 0; i < days; i++) s = advanceDay({ ...s, pending: null, yearReport: null });
  return s;
};
const edit = (s: GameState, patch: Partial<Firm>): GameState => ({ ...s, firms: [{ ...s.firms[0], ...patch }, ...s.firms.slice(1)] });

test('on üç sektörün verisi eksiksiz ve mevsimleri ortalama 1 civarında', () => {
  expect(SECTOR_IDS).toHaveLength(13);
  for (const id of SECTOR_IDS) {
    const S = SECTORS[id];
    expect(S.id).toBe(id);
    expect(S.stages).toHaveLength(STAGES.length);
    expect(S.season).toHaveLength(12);
    expect(S.season.reduce((a, b) => a + b, 0) / 12).toBeCloseTo(1, 1);
    expect(S.shop && S.plant && S.note).toBeTruthy();
    // Hepsi aynı ölçekte bir dükkânla başlar
    expect(S.price * S.cap).toBe(15_000);
  }
});

test('hizmet sektörü stok tutmaz, mal üreten tutar', () => {
  for (const id of SECTOR_IDS) {
    // Fiyat biraz yüksek tutulur ki talep kapasiteyi aşıp depoyu boşaltmasın
    const s = open(id);
    const f = run(ok(tuneFirm(s, s.firms[0].id, { price: 1.15 })), 60).firms[0];
    if (SECTORS[id].service) expect(f.stock).toBe(0);
    else expect(f.stock).toBeGreaterThan(0);
  }
});

test('günlük kayıtlar tutulur, sınırlı kalır ve birbirini tutar', () => {
  let s = run(ok(openFirm(open('otomotiv'), 'restoran', 'Döner')), 75);
  s = run(s, 1);
  for (const f of s.firms) {
    expect(f.days).toHaveLength(30);
    expect(f.days[29].day).toBe(s.day);
    for (const d of f.days) {
      expect(d.lost).toBeGreaterThanOrEqual(0);
      expect(d.customers).toBeGreaterThan(d.sold);
    }
  }
  expect(s.dayHist).toHaveLength(60);
  expect(s.today.profit).toBeCloseTo(s.today.revenue - s.today.cost);
  expect(s.today.customers).toBe(s.firms.reduce((n, f) => n + f.days[29].customers, 0));
  expect(s.dayHist[59]).toMatchObject({ day: s.day, revenue: Math.round(s.today.revenue), net: Math.round(netWorth(s)) });
  // Galeriye girenin azı araba alır
  const car = s.firms[0].days[29];
  expect(car.customers / car.sold).toBeGreaterThan(8);
});

test('mağaza büyütmek talebi, kirayı ve kadroyu artırır; dördüncü boydan sonrası yok', () => {
  let s = edit(open(), { stage: 2, workers: 60 });
  const id = s.firms[0].id;
  for (let i = 1; i < STORE_SIZES.length; i++) {
    const before = s.firms[0];
    const price = storeUpCost(before, s.macro.cpi);
    const next = ok(growStore(s, id));
    expect(s.cash - next.cash).toBeCloseTo(price);
    const [a, b] = [firmDay(s, before).flow, firmDay(next, next.firms[0]).flow];
    expect(b.demand).toBeGreaterThan(a.demand);
    expect(b.rent).toBeGreaterThan(a.rent);
    expect(workersNeeded(next.firms[0])).toBeGreaterThan(workersNeeded(before));
    s = next;
  }
  expect(growStore(s, id).ok).toBe(false);
  expect(growStore({ ...open(), cash: 0 }, id).ok).toBe(false);
});

test('şube, orta boy mağaza ister; sayısı sınırlıdır ve aç-kapa zarar ettirir', () => {
  let s = open();
  const id = s.firms[0].id;
  expect(openBranch(s, id).ok).toBe(false);
  s = ok(growStore(s, id));
  const cash = s.cash;
  while (s.firms[0].branches < maxBranches(s.firms[0])) s = ok(openBranch(s, id));
  expect(openBranch(s, id).ok).toBe(false);
  while (s.firms[0].branches > 0) s = ok(closeBranch(s, id));
  expect(closeBranch(s, id).ok).toBe(false);
  expect(s.cash).toBeLessThan(cash);
});

test('mağaza, şube ve büyüme yatırımı şirket değerini harcanandan fazla artırmaz', () => {
  for (const sector of SECTOR_IDS) {
    for (let stage = 0; stage < STAGES.length; stage++) {
      const s = edit(open(sector, 1e15), { stage, store: 1, quality: 90 });
      const { id } = s.firms[0];
      for (const move of [growStore, openBranch]) {
        const next = ok(move(s, id));
        expect(firmValue(next, next.firms[0]) - firmValue(s, s.firms[0])).toBeLessThan(s.cash - next.cash);
        expect(ok(sellFirm(next, id)).cash).toBeLessThan(ok(sellFirm(s, id)).cash);
      }
      // Küçükken ucuza açılan şubeyi büyüyünce kapatmak da kazandırmaz
      if (stage + 1 < STAGES.length) {
        const plain = ok(growFirm(s, id));
        const flip = ok(closeBranch(ok(growFirm(ok(openBranch(s, id)), id)), id));
        expect(flip.cash).toBeLessThan(plain.cash);
      }
    }
  }
});

test('kampanya süresi, bekleme süresi ve tekliği korunur', () => {
  let s = edit(open(), { workers: 3 });
  const id = s.firms[0].id;
  const calm = firmDay(s, s.firms[0]).flow.demand;
  const cash = s.cash;
  s = ok(startCampaign(s, id, 'indirim'));
  expect(cash - s.cash).toBeCloseTo(campaignCost(s.firms[0], 'indirim', s.macro.cpi));
  expect(firmDay(s, s.firms[0]).flow.demand).toBeGreaterThan(calm * 1.2);
  expect(startCampaign(s, id, 'vitrin').ok).toBe(false);
  s = run(s, CAMPAIGNS.indirim.days - 1);
  expect(s.firms[0].campaign).not.toBeNull();
  s = run(s, 1);
  expect(s.firms[0].campaign).toBeNull();
  expect(startCampaign(s, id, 'indirim').ok).toBe(false);
  expect(startCampaign(s, id, 'vitrin').ok).toBe(true);
  s = run(s, CAMPAIGNS.indirim.cooldown);
  expect(startCampaign(s, id, 'indirim').ok).toBe(true);
});

test('kampanyayı durmadan açmak sürekli büyük kazanç sağlamaz', () => {
  for (const sector of ['gida', 'otomotiv', 'yazilim'] as const) {
    const s = edit(open(sector), { brand: 40, quality: 45 });
    for (const id of CAMPAIGN_IDS) {
      const c = CAMPAIGNS[id];
      const f = s.firms[0];
      const base = forecastMonth(s, f);
      const on = firmDay(s, { ...f, campaign: { id, until: 1 }, brand: f.brand + c.brand }, 1, true).flow.profit - base.profit / 30;
      const net = on * c.days - campaignCost(f, id, 1);
      expect(net).toBeLessThan(((c.days + c.cooldown) * base.revenue) / 30 * 0.05);
    }
  }
});

test('süreli etki aylık tahmine yalnızca kalan günü kadar yansır', () => {
  const s = open();
  const f = s.firms[0];
  const plain = forecastMonth(s, f);
  const on = { ...f, campaign: { id: 'vitrin' as const, until: s.day + 15 } };
  const half = forecastMonth(s, on);
  const full = forecastMonth(s, { ...on, campaign: { id: 'vitrin', until: s.day + 40 } });
  expect(half.demand).toBeCloseTo((plain.demand + full.demand) / 2);
});

test('petrol taşımacılığı her sektörden çok sarsar', () => {
  const s = createGame('A', 'B', 5);
  const shock = { ...s, assets: { ...s.assets, petrol: { ...s.assets.petrol, price: s.assets.petrol.price * 1.8 } } };
  const loss = (id: SectorId) => {
    const f = newFirm(s, id, 'x');
    return forecastMonth(s, f).profit - forecastMonth(shock, f).profit;
  };
  for (const id of SECTOR_IDS) if (id !== 'lojistik') expect(loss('lojistik')).toBeGreaterThan(loss(id));
});

test('turizm yazın kışın iki katından fazla talep görür', () => {
  const s = createGame('A', 'B', 5);
  const at = (day: number) => firmDay({ ...s, day }, newFirm(s, 'turizm', 'x')).flow.demand;
  expect(at(200)).toBeGreaterThan(at(5) * 1.8);
});

/* ------------------------------------------------------------- Öneriler */

test('önerilerin hamleleri çalışır, vaat edilen kazanç gerçektir', () => {
  for (const sector of SECTOR_IDS) {
    for (const patch of [{ price: 0.75 }, { price: 1.5 }, { stage: 2, quality: 62, brand: 55, workers: 60, marketing: 0 }, { morale: 35, wage: 0.8 }]) {
      const s = edit(open(sector, 1e12), patch);
      const before = JSON.stringify(s);
      const tips = salesTips(s, s.firms[0]);
      expect(tips.length).toBeGreaterThan(0);
      expect(new Set(tips.map((t) => t.id)).size).toBe(tips.length);
      for (const t of tips) {
        if (t.gain !== undefined) expect(t.gain).toBeGreaterThan(0);
        expect(t.title.length > 3 && t.body.length > 10 && !/NaN|undefined|Infinity/.test(t.title + t.body)).toBe(true);
        if (!t.action) continue;
        const r = t.action.run(s);
        expect(r.ok && r.message.length > 0).toBe(true);
        if (t.id === 'fiyat') {
          const after = ok(r);
          expect(forecastMonth(after, after.firms[0]).profit - forecastMonth(s, s.firms[0]).profit).toBeCloseTo(t.gain ?? NaN, 0);
        }
      }
      expect(JSON.stringify(s)).toBe(before);
    }
  }
});

test('fiyat önerisi bütün fiyatların en iyisidir', () => {
  for (const sector of SECTOR_IDS) {
    const s = edit(open(sector), { price: 0.7 });
    const f = s.firms[0];
    const profit = (price: number) => forecastMonth(s, { ...f, price }).profit;
    const top = Math.max(...Array.from({ length: 81 }, (_, i) => profit(Math.round((0.7 + i / 100) * 100) / 100)));
    const tip = salesTips(s, f).find((t) => t.id === 'fiyat');
    expect(tip?.gain).toBeCloseTo(top - profit(0.7), 0);
  }
});

test('müdür yönetirken onun kararlarına karışılmaz, kapalı dükkân en başta söylenir', () => {
  const s = edit(open(), { price: 0.7, closedDays: 5, manager: { name: 'Deneme Müdür', skill: 'satis', level: 1, auto: true } });
  const tips = salesTips(s, s.firms[0]);
  expect(tips[0].id).toBe('kapali');
  expect(tips.some((t) => ['fiyat', 'kadro', 'reklam'].includes(t.id))).toBe(false);
});

/* ------------------------------------------------------------- Şirket listesi ve göç */

test('zenginler listesi şirket adlarından oluşur: tekil, alanıyla tutarlı', () => {
  const kinds: [RegExp, string][] = [
    [/Lojistik|Nakliyat|Kargo|Logistics|Shipping|Freight/, 'Lojistik'], [/İnşaat|Taahhüt|Construction/, 'İnşaat'],
    [/Turizm|Otel|Hotels|Resorts/, 'Turizm'], [/Bank/, 'Bankacılık'], [/Tekstil|Textiles/, 'Tekstil'], [/Energy|Enerji/, 'Enerji'],
  ];
  for (const seed of [1, 2, 3, 4, 5]) {
    const { tr, world } = makeRich({ rng: seed });
    for (const list of [tr, world]) {
      expect(list).toHaveLength(100);
      expect(new Set(list.map((r) => r.name)).size).toBe(100);
      for (const r of list) for (const [re, field] of kinds) if (re.test(r.name)) expect(r.field).toBe(field);
    }
    expect(tr.some((r) => /Holding$/.test(r.name))).toBe(true);
  }
});

/** 0.2.0 kaydı: yeni alanlar yok, yeni sektörler yok, otomotiv parça satıyor, listede kişiler var */
function oldSave(version: 1 | 2): { raw: GameState; now: GameState } {
  const now = run(ok(openFirm(open('otomotiv'), 'gida', 'Fırın')), 90);
  const raw = JSON.parse(JSON.stringify(now)) as GameState;
  const loose = raw as unknown as Record<string, unknown>;
  raw.version = version;
  for (const k of ['today', 'dayHist']) delete loose[k];
  for (const f of raw.firms as unknown as Record<string, unknown>[]) for (const k of ['store', 'branches', 'days', 'campaign', 'cooldowns']) delete f[k];
  for (const id of ['lojistik', 'turizm', 'restoran', 'yazilim', 'saglik'] as const) {
    delete (raw.sectorIdx as Partial<GameState['sectorIdx']>)[id];
    delete (raw.rivals as Partial<GameState['rivals']>)[id];
  }
  raw.firms[0].stock = 84;
  raw.firms[0].last.sold = 12;
  raw.rich.tr = raw.rich.tr.map((r, i) => ({ ...r, name: `Kişi Soyad${i}`, field: i % 2 ? 'Lojistik' : 'Turizm' }));
  if (version === 1) {
    for (const k of ['rivals', 'luxuries', 'worthHist', 'stats', 'yearStart', 'yearReport', 'tutorial']) delete loose[k];
    for (const f of raw.firms as unknown as Record<string, unknown>[]) delete f.manager;
  }
  return { raw, now };
}

test.each([1, 2] as const)('v%i kaydı kayıpsız göç eder', (version) => {
  const { raw, now } = oldSave(version);
  const before = JSON.stringify(raw);
  const s = migrate(raw);
  if (!s) throw new Error('göç başarısız');
  expect(JSON.stringify(raw)).toBe(before);
  expect(s.version).toBe(SAVE_VERSION);
  expect([s.cash, s.day, s.loan, s.rng]).toEqual([now.cash, now.day, now.loan, now.rng]);
  // Otomotiv stoku araca çevrilir, parasal değeri değişmez; diğer sektöre dokunulmaz
  expect(s.firms[0].stock * 7500).toBeCloseTo(84 * 1250);
  expect(s.firms[0].last.sold).toBeCloseTo(2);
  expect(s.firms[1].stock).toBe(now.firms[1].stock);
  // Kişiler şirket olur; servet ve sıra korunur
  expect(s.rich.tr.map((r) => r.worth)).toEqual(raw.rich.tr.map((r) => r.worth));
  expect(s.rich.tr.map((r) => r.field)).toEqual(raw.rich.tr.map((r) => r.field));
  expect(s.rich.tr.some((r) => r.name.startsWith('Kişi'))).toBe(false);
  expect(new Set(s.rich.tr.map((r) => r.name)).size).toBe(100);
  if (version === 2) expect(s.rivals.gida).toEqual(now.rivals.gida);
  for (const id of SECTOR_IDS) expect(s.rivals[id]).toHaveLength(3);
  const later = run(ok(openFirm(s, 'turizm', 'Pansiyon')), 400);
  expect(Number.isFinite(netWorth(later))).toBe(true);
  expect(later.firms).toHaveLength(3);
});

test('yarım kalmış kayıt çökertmez, reddedilir', () => {
  const s = run(open(), 40);
  for (const key of ['assets', 'rivals', 'rich', 'news', 'sectorIdx', 'ledger'] as const) {
    const broken = JSON.parse(JSON.stringify(s)) as Record<string, unknown>;
    delete broken[key];
    expect(migrate(broken)).toBeNull();
  }
  expect(migrate({ ...s, firms: [{ ...s.firms[0], sector: 'yok' }] })).toBeNull();
  expect(migrate('metin')).toBeNull();
});

test('on iki şirketli uzun oyunun kaydı makul boyutta kalır', () => {
  let s = open('gida', 1e10);
  for (const id of SECTOR_IDS) if (id !== 'gida') s = ok(openFirm(s, id, SECTORS[id].name));
  expect(JSON.stringify(run(s, 720)).length).toBeLessThan(250_000);
});

test('hedef kimlikleri tekildir ve eskileri durur', () => {
  const ids = GOALS.map((g) => g.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toEqual(expect.arrayContaining(['ilk', 'kar', 'arge', 'imalat', 'yatirim', 'fabrika', 'ihracat', 'ikinci', 'milyon', 'entegre', 'tr100', 'kuresel', 'milyar', 'dunya', 'zirve']));
  let s = open();
  const { id } = s.firms[0];
  s = run(ok(openBranch(ok(growStore(ok(startCampaign(s, id, 'vitrin')), id)), id)), 1);
  expect(s.goals).toEqual(expect.arrayContaining(['kampanya', 'magaza', 'sube']));
});

test('sadece fiyatı oynatmak öteki alanlara dokunmaz', () => {
  const s = ok(growStore(open(), open().firms[0].id));
  const t = ok(tuneFirm(s, s.firms[0].id, { price: 1.1 }));
  expect({ ...t.firms[0], price: 1, priceGoal: 1 }).toEqual(s.firms[0]);
  expect(branchCost(t.firms[0], 1)).toBeGreaterThan(0);
});
