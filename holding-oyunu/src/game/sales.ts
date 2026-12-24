import {
  ASSETS, CAMPAIGNS, CAMPAIGN_IDS, COUNTRIES, COUNTRY_IDS, EXPORT_STAGE, MARKETING, SECTORS, STAGES, STORE_SIZES,
} from './data';
import { isStale, maintainCost, renewCost } from './care';
import { bonusCost, bonusesLeft, enterCountry, giveBonus, growStore, maintainFirm, openBranch, relabel, renewProducts, startCampaign, tuneFirm, TUNING_RANGE, upgradeFirm, type Result } from './engine';
import {
  branchCost, brandTarget, campaignCost, campaignWait, exportEntryCost, firmDay, forecastMonth, materialIndex, maxBranches, maxLevel, moraleTarget,
  qualityTarget, storeUpCost, upgradeCost, workersNeeded,
} from './firm';
import { monthOf, pct, tl } from './format';
import { prestige } from './people';
import type { Firm, GameState } from './types';

export interface SalesTip {
  id: string;
  tone: 'iyi' | 'uyari' | 'kotu';
  title: string;
  body: string;
  /** Aylık kâra tahminî katkı (₺) */
  gain?: number;
  action?: { label: string; run: (s: GameState) => Result };
}

const PRICES = Array.from({ length: 81 }, (_, i) => Math.round((TUNING_RANGE.price[0] + i * 0.01) * 100) / 100);
const CREWS = [0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];

/** Hamleyi uygular ve sonucu anlatan bir bildirim ekler */
const say = (r: Result, message: string): Result => (r.ok ? { ...r, message } : r);
const crew = (f: Firm): Firm => ({ ...f, workers: Math.max(1, Math.round(workersNeeded(f) * f.staffing)) });

/** Kâr, fiyata göre önce artar sonra azalır; ikili aramayla tepe birkaç denemede bulunur */
function bestPrice(profit: (price: number) => number): { price: number; profit: number } {
  let lo = 0;
  let hi = PRICES.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (profit(PRICES[mid]) < profit(PRICES[mid + 1])) lo = mid + 1;
    else hi = mid;
  }
  return { price: PRICES[lo], profit: profit(PRICES[lo]) };
}

/** Yatırımın kendini kaç ayda çıkaracağı */
const payback = (cost: number, gain: number) => {
  const m = Math.max(1, Math.round(cost / gain));
  return m === 1 ? 'Yaklaşık bir ayda' : `Yaklaşık ${m} ayda`;
};

/** Şirketin satışını ve kârını artıracak öneriler; en önemlisi önce. Durumu değiştirmez. */
export function salesTips(s: GameState, f: Firm): SalesTip[] {
  const S = SECTORS[f.sector];
  const { cpi } = s.macro;
  const tips: (SalesTip & { rank: number })[] = [];
  const now = forecastMonth(s, f).profit;
  /** Anlamlı sayılacak en küçük kazanç: taban cironun %1'i */
  const floor = S.price * S.cap * STAGES[f.stage].mult * cpi * 30 * 0.01;
  const add = (t: SalesTip, rank = t.gain ?? 0) => void tips.push({ ...t, rank });
  const managed = f.manager?.auto === true;

  if (!managed && isStale(f)) {
    const gain = Math.max(floor * 1.2, forecastMonth(s, { ...f, price: f.priceGoal, wage: f.wageGoal }).profit - now);
    add({
      id: 'etiket', tone: 'uyari', title: 'Fiyatlar eski kaldı', gain,
      body: `Her şey pahalandı, sen aynı fiyattan satıyorsun. Fiyatın piyasanın ${pct(f.price, 0)}, maaşların ${pct(f.wage, 0)} düzeyine indi.`,
      action: { label: 'Fiyat ve maaşı güncelle', run: (x) => relabel(x, f.id) },
    });
  }
  for (const [id, score, ok, title, body, label, cost, run] of [
    ['bakim', f.cond, 65, 'Bakım zamanı geldi', 'Bakımsız işletme yavaşlar, sonunda durur. Arızanın onarımı daha pahalıdır.', 'Bakım yaptır', maintainCost(f, cpi), maintainFirm],
    ['yenilik', f.fresh, 65, S.service ? 'Hizmet eskidi' : 'Raflar tanıdık geliyor', S.service ? 'Hep aynı hizmeti gören müşteri uğramaz olur.' : 'Aynı ürünü gören müşteri uğramaz olur.', S.service ? 'Hizmeti yenile' : 'Ürün yenile', renewCost(f, cpi), renewProducts],
  ] as const) {
    if (score >= ok) continue;
    const gain = Math.max(floor, forecastMonth(s, { ...f, cond: id === 'bakim' ? 100 : f.cond, fresh: id === 'yenilik' ? 100 : f.fresh }).profit - now);
    add({ id, tone: score < 40 ? 'kotu' : 'uyari', title, body: `${body} Şu an ${Math.round(score)} puan.`, gain, ...(s.cash >= cost ? { action: { label: `${label} (${tl(cost)})`, run: (x: GameState) => run(x, f.id) } } : {}) });
  }

  if ((f.slump > 0 || f.morale < 42) && bonusesLeft(s, f) > 0) {
    const cost = bonusCost(s, f);
    const gain = Math.max(floor, forecastMonth(s, { ...f, slump: 0, morale: Math.min(100, f.morale + 18) }).profit - now);
    add({
      id: 'ikramiye', tone: 'uyari', title: f.slump > 0 ? 'Motivasyon düştü' : 'Ekip yorgun', gain,
      body: `Herkes ağırdan alıyor. Yarım maaş ikramiye havayı değiştirir; bu yıl ${bonusesLeft(s, f)} hakkın var.`,
      ...(s.cash >= cost ? { action: { label: `İkramiye ver (${tl(cost)})`, run: (x: GameState) => giveBonus(x, f.id) } } : {}),
    });
  }

  if (f.closedDays > 0) {
    add({
      id: 'kapali', tone: 'kotu', title: `Kapıda “kapalı” yazıyor: ${f.closedDays} gün`,
      body: S.service ? 'Hizmet durdu, maaş ve kira işliyor. Açılışa bir kampanya hazırlayın.' : 'Üretim durdu; satış yalnızca depodaki malla sürüyor.',
    }, Infinity);
  }

  /* ---- Bugünün kararları: tam olarak şirket sayfasındaki aylık tahminle ölçülür */
  const hiring = f.workers < workersNeeded(f) * f.staffing * 0.85;
  if (!managed && !hiring) {
    const best = bestPrice((price) => forecastMonth(s, { ...f, price }).profit);
    const gain = best.profit - now;
    if (gain > floor && Math.abs(best.price - f.price) >= 0.02) {
      const up = best.price > f.price;
      add({
        id: 'fiyat', tone: gain > floor * 8 ? 'kotu' : 'uyari', gain,
        title: up ? 'Ucuza satıyorsunuz' : 'Fiyatınız müşteri kaçırıyor',
        body: up
          ? `Piyasanın ${pct(best.price, 0)} seviyesinde daha az satıp daha çok kazanırsınız.`
          : `Fiyatı piyasanın ${pct(best.price, 0)} seviyesine çekin; artan satış indirimi fazlasıyla karşılıyor.`,
        action: { label: `Fiyatı ${pct(best.price, 0)} yap`, run: (x) => say(tuneFirm(x, f.id, { price: best.price }), `Yeni fiyat: piyasanın ${pct(best.price, 0)} seviyesi.`) },
      });
    }

    let team = { staffing: f.staffing, profit: now };
    for (const staffing of CREWS) {
      const p = forecastMonth(s, crew({ ...f, staffing })).profit;
      if (p > team.profit) team = { staffing, profit: p };
    }
    const save = team.profit - now;
    if (save > floor && Math.abs(team.staffing - f.staffing) >= 0.05) {
      const more = team.staffing > f.staffing;
      add({
        id: 'kadro', tone: more ? 'uyari' : 'kotu', gain: save,
        title: more ? 'Müşteri var, el yetmiyor' : 'Boş oturan kadro kârı yiyor',
        body: more
          ? `Kadroyu ${pct(team.staffing, 0)} doluluğa çıkarın, geri çevrilen müşteri kasaya dönsün.`
          : `Bugünkü talebe ${pct(team.staffing, 0)} kadro yetiyor. Ayrılanlara bir aylık tazminat ödenir.`,
        action: { label: `Kadroyu ${pct(team.staffing, 0)} yap`, run: (x) => say(tuneFirm(x, f.id, { staffing: team.staffing }), more ? 'İşe alım başladı.' : 'Kadro küçülüyor.') },
      });
    }
  }

  /* ---- Kalıcı etkiler: marka, kalite ve moral oturmuş, mevsim ortalama kabul edilir */
  const even = 1 / S.season[monthOf(s.day)];
  const settle = (x: Firm): Firm => {
    const morale = moraleTarget(x);
    const quality = qualityTarget({ ...x, morale }, s.day);
    return crew({ ...x, morale, quality, brand: brandTarget({ ...x, quality }, prestige(s)), closedDays: 0, boost: null, campaign: null });
  };
  /** Oturmuş aylık kâr; oyuncu fiyatı yeni duruma göre yeniden ayarlar varsayılır */
  const lasting = (x: Firm) => {
    const y = settle(x);
    return bestPrice((price) => firmDay(s, { ...y, price }, even, true).flow.profit).profit * 30;
  };
  const base = lasting(f);

  if (!managed) {
    let ad = { level: f.marketing, profit: base };
    MARKETING.forEach((_, level) => {
      const p = level === f.marketing ? base : lasting({ ...f, marketing: level });
      if (p > ad.profit) ad = { level, profit: p };
    });
    const gain = ad.profit - base;
    if (gain > floor && ad.level !== f.marketing) {
      const more = ad.level > f.marketing;
      const { label } = MARKETING[ad.level];
      add({
        id: 'reklam', tone: 'uyari', gain, title: more ? 'Sizi yeterince tanımıyorlar' : 'Reklam bütçesi kendini çıkarmıyor',
        body: more ? `“${label}” reklam ilk aylarda masraf yazar; marka oturunca ayda bu kadar fazla kazandırır.` : `“${label}” düzeyi bu ölçeğe yetiyor, fark kasada kalır.`,
        action: { label: `Reklam: ${label}`, run: (x) => say(tuneFirm(x, f.id, { marketing: ad.level }), `Reklam “${label}” düzeyine alındı.`) },
      });
    }
  }

  /** Bedeli olan kalıcı yatırım: makul sürede kendini çıkarıyorsa önerilir */
  const invest = (tip: SalesTip, after: Firm, cost: number, maxMonths = 36) => {
    const gain = lasting(after) - base;
    if (gain <= floor * 0.5 || cost / gain > maxMonths) return;
    const rich = s.cash >= cost;
    add({
      ...tip, gain, body: `${tip.body} ${payback(cost, gain)} kendini çıkarır.${rich ? '' : ` Bedeli ${tl(cost)}; önce kasayı doldurun.`}`,
      action: rich && tip.action ? { ...tip.action, label: `${tip.action.label} (${tl(cost)})` } : undefined,
    }, (rich ? 0.6 : 0.25) * gain);
  };

  const day = firmDay(s, crew({ ...f, boost: null, campaign: null, closedDays: 0 }), 1, true).flow;
  if (f.up.makine < maxLevel(f.stage) && day.sold < day.demand * 0.97) {
    invest({
      id: 'kapasite', tone: 'uyari', title: 'Talebe yetişemiyorsunuz',
      body: `Günde ${pct(1 - day.sold / day.demand, 0)} müşteri eli boş dönüyor. Kapasiteyi artırın.`,
      action: { label: 'Kapasite ekle', run: (x) => upgradeFirm(x, f.id, 'makine') },
    }, { ...f, up: { ...f.up, makine: f.up.makine + 1 } }, upgradeCost(f, 'makine', cpi));
  }
  if (day.demand < day.capacity * 0.7) {
    const idle = 1 - day.sold / day.capacity;
    add({
      id: 'bos', tone: 'uyari', title: `Kapasitenin ${pct(idle, 0)} kadarı boş`,
      body: S.service ? 'Boş geçen gün geri gelmez. Kampanya ve reklamla dolduramıyorsanız kadroyu kısın.' : 'Kampanya, reklam ya da daha uygun fiyatla talebi büyütün.',
    }, floor);
  }

  if (f.up.arge < maxLevel(f.stage)) {
    const next = STAGES[f.stage + 1];
    invest({
      id: 'kalite', tone: 'iyi', title: 'Kalite satışı yukarı çeker',
      body: next && f.quality < next.minQuality ? `Kaliteniz ${Math.round(f.quality)}; büyümek için ${next.minQuality} gerekiyor.` : 'Daha iyi iş, daha çok müşteri ve daha rahat fiyat demek.',
      action: { label: 'Ar-Ge yatırımı', run: (x) => upgradeFirm(x, f.id, 'arge') },
    }, { ...f, up: { ...f.up, arge: f.up.arge + 1 } }, upgradeCost(f, 'arge', cpi));
  }

  if (f.morale < 52 && f.wage < TUNING_RANGE.wage[1]) {
    const wage = Math.min(TUNING_RANGE.wage[1], Math.round((f.wage + 0.05) * 100) / 100);
    const gain = lasting({ ...f, wage }) - base;
    add({
      id: 'moral', tone: f.morale < 40 ? 'kotu' : 'uyari', title: 'Ekibin yüzü gülmüyor',
      body: `Moral ${Math.round(f.morale)}. Mutsuz ekip hem yavaş çalışır hem müşteriyi kaçırır; %5 zam havayı değiştirir.`,
      ...(gain > 0 ? { gain } : {}),
      action: { label: '%5 zam yap', run: (x) => say(tuneFirm(x, f.id, { wage }), 'Zam bordroya işlendi; moral birkaç haftada toparlanır.') },
    }, Math.max(gain, floor * (f.morale < 40 ? 6 : 1.5)));
  }

  const bigger = STORE_SIZES[f.store + 1];
  if (bigger) {
    invest({
      id: 'magaza', tone: 'iyi', title: `${S.shop} dar geliyor`,
      body: `“${bigger.label}” boy, iç talebi ${pct(bigger.demand / STORE_SIZES[f.store].demand - 1, 0)} artırır.`,
      action: { label: `${bigger.label} boya geç`, run: (x) => growStore(x, f.id) },
    }, { ...f, store: f.store + 1 }, storeUpCost(f, cpi));
  }
  if (f.branches < maxBranches(f)) {
    invest({
      id: 'sube', tone: 'iyi', title: f.branches === 0 ? 'İlk şubenin zamanı' : 'Yeni bir semt sizi bekliyor',
      body: `Şimdi ${f.branches} şubeniz var, bu ölçekte sınır ${maxBranches(f)}.`,
      action: { label: 'Şube aç', run: (x) => openBranch(x, f.id) },
    }, { ...f, branches: f.branches + 1 }, branchCost(f, cpi));
  }

  /* ---- Kampanya: masrafı düşülmüş 30 günlük fark */
  if (!f.campaign && f.closedDays === 0 && !hiring) {
    let best: { id: (typeof CAMPAIGN_IDS)[number]; gain: number; cost: number } | null = null;
    for (const id of CAMPAIGN_IDS) {
      const c = CAMPAIGNS[id];
      const cost = campaignCost(f, id, cpi);
      if (campaignWait(s, f, id) > 0 || cost > s.cash) continue;
      const on = forecastMonth(s, {
        ...f, campaign: { id, until: s.day + c.days }, brand: Math.min(100, f.brand + c.brand), morale: Math.max(5, Math.min(100, f.morale + c.morale)),
      }).profit;
      const gain = on - now - cost * Math.min(1, 30 / c.days);
      if (gain > floor * 0.3 && (!best || gain > best.gain)) best = { id, gain, cost };
    }
    if (best) {
      const { id, gain, cost } = best;
      add({
        id: 'kampanya', tone: 'iyi', gain, title: `Kampanya fırsatı: ${CAMPAIGNS[id].name}`, body: CAMPAIGNS[id].desc,
        action: { label: `Başlat (${tl(cost)})`, run: (x) => startCampaign(x, f.id, id) },
      }, gain * 0.9);
    }
  }

  /* ---- Yurt dışı: pazar oturduğunda */
  if (f.stage >= EXPORT_STAGE) {
    let best: { id: (typeof COUNTRY_IDS)[number]; gain: number } | null = null;
    for (const id of COUNTRY_IDS) {
      const c = COUNTRIES[id];
      const cost = exportEntryCost(f, id, cpi);
      if (f.exports[id] || f.stage < c.minStage || f.quality < c.minQuality || cost > s.cash) continue;
      const gain = lasting({ ...f, exports: { ...f.exports, [id]: 55 } }) - base;
      if (gain > floor * 0.5 && cost / gain < 36 && (!best || gain > best.gain)) best = { id, gain };
    }
    if (best) {
      const { id, gain } = best;
      const { name, flag } = COUNTRIES[id];
      const cost = exportEntryCost(f, id, cpi);
      add({
        id: 'ihracat', tone: 'iyi', gain, title: `${S.abroad.label}: ${name} ${flag}`,
        body: `Kaliteniz bu pazara yetiyor. Pazar bir yılda oturur. ${payback(cost, gain)} kendini çıkarır.`,
        action: { label: `Pazara gir (${tl(cost)})`, run: (x) => enterCountry(x, f.id, id) },
      }, gain * 0.6);
    }
  }

  /* ---- Uyarılar */
  const mat = materialIndex(s, f.sector);
  if (mat > 1.1) {
    const keys = Object.keys(S.mix) as (keyof typeof S.mix)[];
    const heat = (k: (typeof keys)[number]) => (S.mix[k] ?? 0) * (k === 'usd' ? s.macro.usCpi : s.assets[k].price / ASSETS[k].base);
    const worst = keys.sort((a, b) => heat(b) - heat(a))[0];
    const extra = forecastMonth(s, f).material * (1 - 1 / mat);
    add({
      id: 'hammadde', tone: mat > 1.25 ? 'kotu' : 'uyari', title: `${S.input}: normalin ${pct(mat - 1, 0)} üstünde`,
      body: `Başlıca neden: ${worst === 'usd' ? 'dolar' : ASSETS[worst].name.toLocaleLowerCase('tr-TR')}. Size ayda yaklaşık ${tl(extra)} ek yük. Fiyatı gözden geçirin, büyük yatırımı bekletin.`,
    }, extra * 0.5);
  }
  const attack = s.rivals[f.sector].find((r) => r.move && r.goneUntil === null);
  if (attack) {
    add({
      id: 'rakip', tone: 'uyari', title: `${attack.name} ${attack.move?.kind === 'fiyat' ? 'fiyat kırıyor' : 'reklam atağında'}`,
      body: 'Geçici bir dalga. Panik indirimi yerine sadakat programı ya da ön cephe yenileme daha ucuza tutar.',
    }, floor * 0.8);
  }

  if (tips.length === 0) add({ id: 'yolunda', tone: 'iyi', title: 'Her şey yolunda', body: S.note });
  return tips.sort((a, b) => b.rank - a.rank).map(({ rank: _rank, ...t }) => t);
}
