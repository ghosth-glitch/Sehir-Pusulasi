import { ASSETS, ASSET_IDS, DAYS_PER_YEAR } from './data';
import { cashOutDesk, deskScore } from './desk';
import { addNews } from './economy';
import { signedPct, signedTl, tl } from './format';
import { quoteBuy, quoteSell } from './market';
import { chance, clamp, pick, rand } from './rng';
import { isStock } from './stocks';
import type { AssetId, Fund, FundDeskId, FundHold, FundOp, FundStyle, GameState } from './types';
import { applyPush, herdOdds, noticeAt } from './whale';

/* Fon grubu: oyuncunun verdiği parayı dört masa işletir. Sonuç yazı tura değildir; ekip oyundaki gerçek fiyatlardan
   alır satar, komisyon öder, yanılır. Fiyatla oynama da oyuncununkiyle aynı kurala bağlıdır (whale.ts): sürü peşine
   takılabilir, oyun bozulabilir, Kurul ceza kesebilir. Para giriş çıkışı getiriyi bozmasın diye pay sistemi kullanılır. */

export const FUND_DESKS: Record<FundDeskId, { name: string; boss: string; note: string; icon: string }> = {
  hazine: { name: 'Hazine', boss: 'Nazlı Eren', note: 'Tahvil ve döviz. Uykusunu kaçıracak işe girmez.', icon: 'safe' },
  borsa: { name: 'Borsa', boss: 'Kerem Aktuna', note: 'Bilanço okur, ucuz kalan hisseyi toplar.', icon: 'chart-line' },
  emtia: { name: 'Emtia ve kripto', boss: 'Deniz Soylu', note: 'Petrol, altın, Bitcoin. Hızlı girer, hızlı çıkar.', icon: 'barrel' },
  tahta: { name: 'Özel işlemler', boss: 'Rıza Kurt', note: 'Sessizce toplar, fiyatı şişirir, kalabalığa satar.', icon: 'incognito' },
};
export const FUND_DESK_IDS = Object.keys(FUND_DESKS) as FundDeskId[];

export const FUND_STYLES: Record<FundStyle, { name: string; note: string; share: Record<FundDeskId, number>; stop: number }> = {
  temkinli: { name: 'Temkinli', note: 'Çoğu tahvil ve döviz. Az kazanır, az kaybeder.', share: { hazine: 0.6, borsa: 0.25, emtia: 0.08, tahta: 0 }, stop: 0.07 },
  dengeli: { name: 'Dengeli', note: 'Yarısı güvenli, yarısı borsa ve emtia.', share: { hazine: 0.28, borsa: 0.42, emtia: 0.2, tahta: 0.07 }, stop: 0.11 },
  atak: { name: 'Atak', note: 'Neredeyse tamamı hisse, emtia ve kripto. Bir ayda %15 de kaybedebilir.', share: { hazine: 0.02, borsa: 0.5, emtia: 0.32, tahta: 0.13 }, stop: 0.17 },
};
export const FUND_STYLE_IDS = Object.keys(FUND_STYLES) as FundStyle[];

/** Yıllık yönetim ücreti ve rekor kârdan alınan prim */
export const FUND_FEE = 0.02;
export const FUND_BONUS = 0.2;
/** Çekilen paranın kasaya geçme süresi (gün) */
export const FUND_WAIT = 2;
export const fundMin = (s: GameState) => 250_000 * s.macro.cpi;

type Result = { ok: true; state: GameState; message: string } | { ok: false; message: string };
const fail = (message: string): Result => ({ ok: false, message });

const worth = (s: GameState, id: AssetId, qty: number) => (qty > 0 ? quoteSell(s, id, qty).money : 0);
export const holdValue = (s: GameState, h: FundHold) => worth(s, h.asset, h.qty);
/** Operasyonu yayan fısıltı grupları, bir katı aşan kârın bu kadarını alır */
export const PARTNERS = 0.8;
const partnerCut = (cost: number, total: number) => Math.max(0, total - cost * 2) * PARTNERS;
export function opValue(s: GameState, op: FundOp | null): number {
  if (!op) return 0;
  const v = worth(s, op.asset, op.qty);
  return v - partnerCut(op.cost, op.got + v);
}
/** Fonun bugün bozulsa edeceği net tutar */
export const fundValue = (s: GameState) => (s.fund ? s.fund.cash + s.fund.holds.reduce((n, h) => n + holdValue(s, h), 0) + opValue(s, s.fund.op) : 0);
/** Bir payın fiyatı; 1 ile başlar */
export const unitPrice = (s: GameState) => (s.fund && s.fund.units > 0 ? fundValue(s) / s.fund.units : 1);
/** Oyuncunun cebine göre toplam sonuç: bugünkü değer artı çekilen eksi yatırılan */
export const fundResult = (s: GameState) => (s.fund ? fundValue(s) + s.fund.out - s.fund.in : 0);
/** Masanın biten ve süren işlemlerinin toplam sonucu */
export function deskResult(s: GameState, d: FundDeskId): number {
  const f = s.fund;
  if (!f) return 0;
  return f.pl[d] + f.holds.filter((h) => h.by === d).reduce((n, h) => n + holdValue(s, h) - h.cost, 0) + (d === 'tahta' && f.op ? opValue(s, f.op) + f.op.got - f.op.cost : 0);
}

const note = (s: GameState, f: Fund, by: FundDeskId | null, text: string, pl?: number) => { f.log = [{ day: s.day, by, text, ...(pl === undefined ? {} : { pl }) }, ...f.log].slice(0, 30); };
const tell = (s: GameState, title: string, body: string, tone: 'iyi' | 'kotu' | 'notr') => addNews(s, { title: `Fon grubu: ${title}`, body, tone, kind: 'sirket' });

/** Günlük işlem telaşı: fon, raporlardan daha çok yanılır */
const BLUR = 3;
const HOME: AssetId[] = ['tahvil', 'usd', 'eur', 'gbp'];
const POOL: Record<Exclude<FundDeskId, 'tahta'>, { ids: AssetId[]; slots: number }> = {
  hazine: { ids: HOME, slots: 2 },
  borsa: { ids: ASSET_IDS.filter((id) => isStock(id) || id === 'endeks' || id === 'dunya'), slots: 6 },
  emtia: { ids: ASSET_IDS.filter((id) => ASSETS[id].group === 'Emtia' || (ASSETS[id].group === 'Kripto' && !ASSETS[id].meme)), slots: 4 },
};
/** Fiyatı en çok %2 oynatacak alım; büyük fonun yatırabileceği para bu yüzden sınırlıdır */
function quiet(s: GameState, id: AssetId, money: number): number {
  const { move } = quoteBuy(s, id, money);
  return move > 0.02 ? (money * 0.02) / move : money;
}

function sell(s: GameState, f: Fund, h: FundHold, why: string) {
  const got = holdValue(s, h);
  f.cash += got;
  f.holds = f.holds.filter((x) => x !== h);
  f.pl = { ...f.pl, [h.by]: f.pl[h.by] + got - h.cost };
  note(s, f, h.by, `${ASSETS[h.asset].name} satıldı: ${why}`, got - h.cost);
}

/** Nakde boğulan ya da payı aşan masayı hedefe yaklaştırır; her gün en çok bir alım yapar */
function trade(s: GameState, f: Fund, total: number) {
  const style = FUND_STYLES[f.style];
  const spare = f.cash - total * (0.03 + (f.rig ? style.share.tahta : 0));
  for (const by of ['borsa', 'emtia', 'hazine'] as const) {
    const { ids, slots } = POOL[by];
    const mine = f.holds.filter((h) => h.by === by);
    const goal = total * style.share[by];
    const now = mine.reduce((n, h) => n + holdValue(s, h), 0);
    if (now > goal * 1.6 && mine.length) {
      sell(s, f, mine.reduce((a, b) => (holdValue(s, a) / a.cost < holdValue(s, b) / b.cost ? a : b)), 'risk payı aşıldı');
      return;
    }
    const money = Math.min(goal / slots, goal - now, spare);
    if (mine.length >= slots || money < Math.max(1000, (goal / slots) * 0.4)) continue;
    let best: AssetId | null = null;
    let top = by === 'hazine' ? -Infinity : 0.015;
    for (const id of ids) {
      if (f.holds.some((h) => h.asset === id) || f.op?.asset === id || (isStock(id) && s.probe.banUntil > s.day)) continue;
      const score = deskScore(s, id, BLUR) + (id === 'tahvil' ? 0.05 : 0);
      if (score > top) { top = score; best = id; }
    }
    if (!best) continue;
    const spend = quiet(s, best, money);
    const { qty } = quoteBuy(s, best, spend);
    const wild = clamp(Math.sqrt(ASSETS[best].vol / 0.35), 0.4, 1.5);
    f.cash -= spend;
    f.holds = [...f.holds, { asset: best, qty, cost: spend, by, day: s.day, due: s.day + (by === 'hazine' ? 90 : 30 + Math.floor(rand(s) * 50)), stop: style.stop * wild }];
    note(s, f, by, `${ASSETS[best].name} alındı: ${tl(spend)}`);
    return;
  }
}

/** Fiyatı oynatılabilecek ve kimsenin (oyuncu dahil) elinde olmayan bir tahta arar */
function findOp(s: GameState, f: Fund, total: number): FundOp | null {
  const max = Math.min(f.cash * 0.95, total * FUND_STYLES[f.style].share.tahta);
  const open = ASSET_IDS.filter((id) => (ASSETS[id].meme || (isStock(id) && s.probe.banUntil <= s.day)) && !s.positions[id] && !s.futures.some((x) => x.asset === id) && !f.holds.some((h) => h.asset === id) && herdOdds(s, id) > 0.2);
  const fit: { id: AssetId; budget: number }[] = [];
  for (const id of open) {
    let budget = max;
    const lid = ASSETS[id].meme ? 0.34 : 0.13;
    for (let i = 0; i < 60 && quoteBuy(s, id, budget).move > lid; i++) budget *= 0.8;
    if (budget >= 1000 && quoteBuy(s, id, budget * 0.45).move > noticeAt(id) * 1.1) fit.push({ id, budget });
  }
  if (!fit.length) return null;
  const { id, budget } = pick(s, fit);
  return { asset: id, step: 'topla', day: s.day, left: 6, qty: 0, whole: 0, cost: 0, got: 0, budget };
}
function opBuy(s: GameState, f: Fund, op: FundOp, money: number) {
  const x = Math.min(money, f.cash);
  if (x < 1) return;
  const { qty, move } = quoteBuy(s, op.asset, x);
  f.cash -= x;
  op.qty += qty;
  op.cost += x;
  applyPush(s, op.asset, move, true);
}
function opEnd(s: GameState, f: Fund, op: FundOp) {
  const cut = Math.min(f.cash, partnerCut(op.cost, op.got));
  f.cash -= cut;
  const pl = op.got - cut - op.cost;
  f.pl = { ...f.pl, tahta: f.pl.tahta + pl };
  f.op = null;
  f.opRest = s.day + 50 + Math.floor(rand(s) * 50);
  const { name } = ASSETS[op.asset];
  note(s, f, 'tahta', `${name} operasyonu bitti`, pl);
  tell(s, `${name} operasyonu ${pl >= 0 ? 'kâr etti' : 'elde patladı'}`, `Rıza Kurt ${tl(op.cost)} ile topladı, ${tl(op.got)} ile çıktı.${cut > 0 ? ` Kârın ${tl(cut)} kadarını söylentiyi yayan ortaklar aldı.` : ''} Sonuç ${signedTl(pl)} (${signedPct(pl / op.cost)}).${pl < 0 ? ' Kalabalık bu kez peşine takılmadı.' : ''}`, pl >= 0 ? 'iyi' : 'kotu');
}
function runOp(s: GameState, f: Fund) {
  if (!f.op) return;
  const op = { ...f.op };
  f.op = op;
  if (!f.rig && op.step !== 'bosalt') op.step = 'bosalt';
  if (op.step === 'topla') {
    opBuy(s, f, op, (op.budget * 0.55) / 6);
    op.left -= 1;
    if (op.left <= 0) op.step = 'patlat';
  } else if (op.step === 'patlat') {
    opBuy(s, f, op, op.budget * 0.45);
    op.step = 'bosalt';
    op.left = 12;
  } else {
    // Yankı ertesi sabah belli olur; satış fiyatı ürkütmeyecek parçalara bölünür
    if (!op.whole) op.whole = op.qty;
    let q = op.left <= 1 ? op.qty : Math.min(op.qty, op.whole / 4);
    if (op.left > 1) for (let i = 0; i < 20 && -quoteSell(s, op.asset, q).move > noticeAt(op.asset) * 0.8; i++) q *= 0.8;
    if (op.qty - q < op.whole * 0.02) q = op.qty;
    const deal = quoteSell(s, op.asset, q);
    f.cash += deal.money;
    op.got += deal.money;
    op.qty = q >= op.qty ? 0 : op.qty - q;
    op.left -= 1;
    applyPush(s, op.asset, deal.move, true);
    if (op.qty <= 0) opEnd(s, f, op);
  }
}

/** Kasada `need` olana dek pozisyon bozar; önce en sakin olanlar gider */
function raise(s: GameState, f: Fund, need: number) {
  for (const by of FUND_DESK_IDS) for (const h of f.holds.filter((x) => x.by === by)) { if (f.cash >= need) return; sell(s, f, h, 'para çekildi'); }
  if (f.cash < need && f.op) {
    const op = { ...f.op };
    const { money, move } = quoteSell(s, op.asset, op.qty);
    if (op.qty > 0) { f.cash += money; op.got += money; applyPush(s, op.asset, move, true); }
    if (op.cost > 0) opEnd(s, f, op); else f.op = null;
  }
}
function pay(s: GameState, f: Fund, amount: number, all: boolean): number {
  const price = unitPrice(s);
  raise(s, f, all ? Infinity : amount);
  const x = all ? f.cash : Math.min(amount, f.cash);
  f.cash -= x;
  f.out += x;
  f.units = Math.max(0, f.units - x / price);
  s.cash += x;
  return x;
}

const LUCK = 1 / 260;
/** İnsan işi: arada bir hata, arada bir fırsat */
function human(s: GameState, f: Fund, total: number) {
  const cap = 5e6 * s.macro.usCpi * s.macro.fx;
  const hit = (by: FundDeskId, share: number, title: string, body: string) => {
    const x = clamp(total * share, -f.cash, cap);
    if (Math.abs(x) < 1) return;
    f.cash += x;
    f.pl = { ...f.pl, [by]: f.pl[by] + x };
    note(s, f, by, title, x);
    tell(s, title, `${body} Fona etkisi ${signedTl(x)}.`, x > 0 ? 'iyi' : 'kotu');
  };
  if (chance(s, LUCK)) hit('borsa', 0.004 + rand(s) * 0.01, 'halka arzdan pay kaptı', 'Kerem Aktuna yeni halka açılan şirketten pay aldı, ilk gün tavan oldu.');
  else if (chance(s, LUCK * 0.8)) hit('borsa', -(0.003 + rand(s) * 0.008), 'yanlış tuş', 'Stajyer bir sıfır fazla yazdı; emir geri alınana kadar fiyat kaçtı.');
  else if (f.style !== 'temkinli' && chance(s, LUCK * (f.style === 'atak' ? 0.5 : 0.25))) hit('emtia', -(0.03 + rand(s) * 0.06), 'gizlenen zarar ortaya çıktı', 'Bir işlemci batan pozisyonunu haftalarca saklamış. İşine son verildi.');
}

/** Fonun bir günü */
export function stepFund(s: GameState) {
  if (!s.fund) return;
  const f: Fund = { ...s.fund };
  s.fund = f;
  f.cash *= 1 + (Math.max(0, s.macro.rate) * 0.8) / DAYS_PER_YEAR;
  if (f.exit && s.day >= f.exit.due) {
    const { amount, all } = f.exit;
    const x = pay(s, f, amount, all);
    f.exit = null;
    if (all) {
      const total = f.out - f.in;
      tell(s, 'defter kapandı', `Son ödeme ${tl(x)} kasaya geçti. Fonun ömrü boyunca sonucu ${signedTl(total)}.`, total >= 0 ? 'iyi' : 'kotu');
      delete s.fund;
      return;
    }
    note(s, f, null, `Kasaya ${tl(x)} ödendi`);
  }
  for (const h of f.holds) {
    const r = holdValue(s, h) / h.cost - 1;
    if (r <= -h.stop) sell(s, f, h, 'zarar kes');
    else if (r >= h.stop * 2.2) sell(s, f, h, 'hedefe ulaştı');
    else if (s.day >= h.due) sell(s, f, h, 'süresi doldu');
  }
  runOp(s, f);
  const total = fundValue(s);
  if (!f.exit) {
    human(s, f, total);
    if (f.rig && !f.op && s.day >= f.opRest) {
      f.op = findOp(s, f, total);
      if (f.op) note(s, f, 'tahta', 'Yeni operasyon başladı, tahta gizli');
      else f.opRest = s.day + 10;
    }
    trade(s, f, total);
  }
  if (s.day % 5 === 0) f.hist = [...f.hist, unitPrice(s)].slice(-72);
  if (s.day % 30 === 0) closeFundMonth(s, f);
}

function closeFundMonth(s: GameState, f: Fund) {
  const before = unitPrice(s);
  const r = before / f.open - 1;
  const fee = (fundValue(s) * FUND_FEE) / 12;
  const bonus = Math.max(0, before - f.high) * f.units * FUND_BONUS;
  const cut = Math.min(f.cash, fee + bonus);
  f.cash -= cut;
  f.fees += cut;
  f.high = Math.max(f.high, before);
  const now = unitPrice(s);
  f.months = [...f.months, { day: s.day, r: now / f.open - 1 }].slice(-12);
  f.open = now;
  note(s, f, null, `Ay sonu: ücret ve prim ${tl(cut)}`, -cut);
  if (Math.abs(r) < 0.02) return;
  tell(s, r > 0 ? `ay ${signedPct(r)} ile kapandı` : `kötü bir ay, ${signedPct(r)}`, r > 0 ? (r > 0.08 ? 'Ekip ofiste baklava kesti. Aynı hızın sürmesini beklemeyin diyorlar.' : 'Rapor masanda. Kazanan masalar payını büyütmek istiyor.') : r < -0.08 ? 'Ekip savunmada: “Piyasa bizi haksız çıkardı.” Paranı çekmek iki gün sürer.' : 'Ekip zarar eden pozisyonları kapattı, yeni fırsat arıyor.', r > 0 ? 'iyi' : 'kotu');
}

/** Fonu kurar ya da mevcut fona para ekler */
export function payFund(prev: GameState, amount: number): Result {
  if (prev.desk.level === 0) return fail('Önce yatırım masasını kur; fonu o ekip işletir.');
  const x = Math.min(amount, prev.cash);
  if (!(x >= 1)) return fail('Kasada yeterli nakit yok.');
  if (prev.fund?.exit?.all) return fail('Fon kapanıyor; ödeme bitince yenisini kurabilirsin.');
  if (!prev.fund && x < fundMin(prev)) return fail(`Fon en az ${tl(fundMin(prev))} ile kurulur.`);
  const s = { ...prev, cash: prev.cash - x };
  if (!prev.fund) {
    s.fund = { since: s.day, style: 'dengeli', rig: false, cash: x, units: x, high: 1, open: 1, in: x, out: 0, holds: [], op: null, opRest: s.day + 10, hist: [1], months: [], pl: { hazine: 0, borsa: 0, emtia: 0, tahta: 0 }, log: [], exit: null, fees: 0, cpi: s.macro.cpi };
    tell(s, 'işe başladı', `${tl(x)} ile kuruldu. Ekip parayı birkaç haftada parça parça yatıracak.`, 'iyi');
    return { ok: true, state: s, message: 'Fon kuruldu. Ekip parayı parça parça yatıracak.' };
  }
  const price = unitPrice(prev);
  // Değeri sıfırlanmış fona para girince pay sayısı sonsuza gitmesin
  s.fund = { ...prev.fund, cash: prev.fund.cash + x, units: prev.fund.units + x / Math.max(price, 1e-6), in: prev.fund.in + x };
  return { ok: true, state: s, message: `${tl(x)} fona eklendi.` };
}
/** Çekme talimatı; para iki gün sonra kasaya geçer. Tutar verilmezse fon kapanır */
export function callFund(prev: GameState, amount?: number): Result {
  const f = prev.fund;
  if (!f) return fail('Fonun yok.');
  if (f.exit?.all) return fail('Fon zaten kapanıyor.');
  const total = fundValue(prev);
  const want = (f.exit?.amount ?? 0) + (amount ?? 0);
  if (amount !== undefined && want > total + 1) return fail(`Fonda çekilebilecek ${tl(Math.max(0, total - (f.exit?.amount ?? 0)))} var.`);
  const all = amount === undefined || want >= total * 0.98;
  if (!all && !(amount >= 1)) return fail('Bir tutar yaz.');
  const s = { ...prev, fund: { ...f, exit: { amount: all ? total : want, due: prev.day + FUND_WAIT, all } } };
  return { ok: true, state: s, message: all ? `Fon kapanıyor. Pozisyonlar satılacak, para ${FUND_WAIT} gün sonra kasanda.` : `${tl(want)} için satış emri verildi, ${FUND_WAIT} gün sonra kasanda.` };
}
export const setFundStyle = (prev: GameState, style: FundStyle): Result =>
  prev.fund ? { ok: true, state: { ...prev, fund: { ...prev.fund, style } }, message: `${FUND_STYLES[style].name} yönetim seçildi. Pozisyonlar yavaş yavaş uyarlanır.` } : fail('Fonun yok.');
export const setFundRig = (prev: GameState, rig: boolean): Result =>
  prev.fund ? { ok: true, state: { ...prev, fund: { ...prev.fund, rig } }, message: rig ? 'Rıza Kurt’a izin verdin. Sonuçlarını haberlerden öğrenirsin.' : 'İzin kalktı. Süren operasyon varsa boşaltılır.' } : fail('Fonun yok.');

/** Fonun özel işlemler için yeterince büyük olup olmadığı */
export const canRig = (s: GameState) => {
  const f = s.fund;
  if (!f) return false;
  const max = fundValue(s) * FUND_STYLES[f.style].share.tahta;
  return max > 0 && ASSET_IDS.some((id) => ASSETS[id].meme && quoteBuy(s, id, max * 0.45).move > noticeAt(id) * 1.1);
};

/** Masanın eski bütçesini ve paylarını fona taşır */
export function moveDeskToFund(prev: GameState): Result {
  const s = { ...prev };
  const x = cashOutDesk(s);
  if (x < 1) return fail('Masada taşınacak para yok.');
  if (!prev.fund && x < fundMin(prev)) return fail(`Fon en az ${tl(fundMin(prev))} ile kurulur. Masadaki parayı kasana alabilirsin.`);
  // Kasa ekside olsa bile taşınan para fona gider
  const r = payFund({ ...s, cash: x }, x);
  return r.ok ? { ...r, state: { ...r.state, cash: prev.cash } } : r;
}
/** Haciz: fon bozulur, para kasaya geçer */
export function seizeFund(s: GameState) {
  if (!s.fund) return;
  const f = { ...s.fund };
  s.fund = f;
  pay(s, f, 0, true);
  delete s.fund;
  addNews(s, { title: 'Haciz: Fon grubu tasfiye edildi', body: 'Alacaklılar fondaki paraya el koydu.', tone: 'kotu', kind: 'sirket' });
}
