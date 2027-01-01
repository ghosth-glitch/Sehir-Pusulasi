import { ASSETS } from './data';
import { addNews, moveOf } from './economy';
import { tl } from './format';
import { chance, clamp, pick, rand } from './rng';
import { isStock, STOCK_IDS, STOCKS } from './stocks';
import type { AssetId, GameState } from './types';

/* Balina: büyük emir fiyatı o an iter. İtmenin çoğu günler içinde söner; ama kalabalık peşine takılabilir,
   oyun anlaşılıp ters de tepebilir. Aynı numara tekrarlandıkça daha az kişi inanır.
   Hissede bunun adı manipülasyondur: Sermaye Piyasası Kurulu bakar, ceza ve yasak gelebilir. */

/** İtmenin zamanla geri verilen bölümü ve günlük sönme hızı */
const FADES = 0.7;
const FADE = 0.12;
export const MEMORY = 180;
export const BAN_DAYS = 90;
/** Bu büyüklükteki hareket gözden kaçmaz (log) */
export const noticeAt = (id: AssetId) => (ASSETS[id].meme ? 0.12 : 0.06);

/** Oyuncunun işlemi fiyatı iter; aynı günkü işlemler birbirini götürür */
export function applyPush(s: GameState, id: AssetId, move: number, fund = false) {
  if (!(Math.abs(move) > 1e-7)) return;
  s.assets = { ...s.assets, [id]: { ...s.assets[id], price: s.assets[id].price * Math.exp(move) } };
  s.push = { ...s.push, [id]: (s.push[id] ?? 0) + move * FADES };
  const today = s.ops.find((x) => x.asset === id && x.day === s.day);
  s.ops = today ? s.ops.map((x) => (x === today ? { ...x, size: x.size + move } : x)) : [...s.ops, { asset: id, day: s.day, size: move, done: false, ...(fund ? { fund: true as const } : {}) }];
}

/** İtme her gün biraz söner; dönen sayı o günkü log düzeltmedir */
export function fadePush(s: GameState, id: AssetId): number {
  const left = s.push[id];
  if (!left) return 0;
  const step = Math.abs(left) < 0.002 ? left : left * FADE;
  s.push = { ...s.push };
  if (step === left) delete s.push[id];
  else s.push[id] = left - step;
  return -step;
}

/** Bu varlıkta yakın geçmişte kaç kez dikkat çektin */
export const seenBefore = (s: GameState, id: AssetId) => s.ops.filter((x) => x.done && x.asset === id && s.day - x.day < MEMORY).length;
export const herdOdds = (s: GameState, id: AssetId) => (isStock(id) ? 0.35 : 0.42) * 0.55 ** seenBefore(s, id);
export const bustOdds = (s: GameState, id: AssetId) => Math.min(0.6, 0.2 + 0.1 * seenBefore(s, id));

const HERD = ['Kalabalık balinanın peşine takıldı. Herkes “kaçırıyorum” korkusuyla alıyor.', 'Grafiği gören aldı, alanı gören de aldı.', 'Sohbet grupları “büyük oyuncu içeride” diye çalkalanıyor.'];
const BUST = ['İzleme siteleri alımların tek cüzdandan geldiğini gösterdi. Küçük yatırımcı kaçıyor.', 'Oyunu fark eden açığa sattı, fiyat geri verdi.'];
const PANIC = ['Büyük satışı gören kapıya koştu.', 'Tek satıcı bütün tahtayı korkuttu; satış satışı doğurdu.'];
const BOUNCE = ['Satışı fırsat bilenler ucuza topladı, fiyat toparlandı.', 'Balinanın boşalttığını dipten alan çok oldu.'];

function shift(s: GameState, id: AssetId, r: number, title: string, body: string, fades: number) {
  s.assets = { ...s.assets, [id]: { ...s.assets[id], price: s.assets[id].price * Math.exp(r) } };
  if (fades) s.push = { ...s.push, [id]: (s.push[id] ?? 0) + r * fades };
  addNews(s, { title, body, tone: r > 0 ? 'iyi' : 'kotu', kind: 'borsa', moves: [moveOf(s, id, Math.exp(r) - 1)] });
}

/** Dünkü büyük işlemlerin yankısı, süren incelemeler ve başka balinalar */
export function stepWhales(s: GameState) {
  const old = s.ops.filter((x) => !x.done && x.day < s.day);
  for (const op of old) {
    const { asset: id, size } = op;
    if (Math.abs(size) < noticeAt(id)) continue;
    const { name } = ASSETS[id];
    const herd = herdOdds(s, id);
    const bust = bustOdds(s, id);
    const stock = isStock(id);
    const x = Math.min(Math.abs(size), 0.8) * (stock ? 0.6 : 1);
    const roll = rand(s);
    if (roll < herd) {
      const r = clamp(x * (0.5 + rand(s) * 0.9), 0.03, 0.7);
      if (size > 0) shift(s, id, r, `Balina sürüyü peşine taktı: ${name}`, pick(s, HERD), stock ? 0.6 : 0.4);
      else shift(s, id, -r * 0.8, `${name} tahtasında panik`, pick(s, PANIC), 0.5);
    } else if (roll < herd + bust) {
      const r = clamp(x * (0.4 + rand(s) * 0.7), 0.03, 0.6);
      if (size > 0) shift(s, id, -r, `${name}: balinanın oyunu ortaya çıktı`, pick(s, BUST), 0);
      else shift(s, id, r * 0.7, `${name} satışı çabuk karşılandı`, pick(s, BOUNCE), 0.3);
    }
    if (stock && !s.probe.cases.some((c) => c.asset === id) && chance(s, 0.3)) {
      const fine = Math.abs(size) * s.assets[id].price * STOCKS[id].shares * 1e9 * 0.03;
      s.probe = { ...s.probe, cases: [...s.probe.cases, { asset: id, due: s.day + 20 + Math.floor(rand(s) * 20), fine, ...(op.fund ? { fund: true as const } : {}) }] };
      addNews(s, { title: `Kurul ${name} işlemlerini inceliyor`, body: `Olağan dışı ${size > 0 ? 'alımların' : 'satışların'} arkasında ${op.fund ? `${s.holdingName} fon grubu` : s.holdingName} olup olmadığına bakılıyor. Karar bir ay içinde çıkar.`, tone: 'kotu', kind: 'sirket' });
    }
  }
  if (old.length || s.ops.some((x) => s.day - x.day >= MEMORY)) {
    s.ops = s.ops.filter((x) => s.day - x.day < MEMORY && (x.done || x.day === s.day || Math.abs(x.size) >= noticeAt(x.asset))).map((x) => (x.day < s.day ? { ...x, done: true } : x));
  }

  const due = s.probe.cases.filter((c) => c.due <= s.day);
  if (due.length) {
    s.probe = { ...s.probe, cases: s.probe.cases.filter((c) => c.due > s.day) };
    for (const c of due) {
      const { name } = ASSETS[c.asset];
      if (chance(s, 0.4)) {
        addNews(s, { title: `${name} incelemesi kapandı`, body: 'Kurul, işlemlerinde kasıt bulmadı.', tone: 'iyi', kind: 'sirket' });
        continue;
      }
      // Fonun işlediği suçu önce fon öder, yetmezse holding tamamlar
      const own = c.fund && s.fund ? Math.min(c.fine, s.fund.cash) : 0;
      if (own > 0 && s.fund) s.fund = { ...s.fund, cash: s.fund.cash - own, pl: { ...s.fund.pl, tahta: s.fund.pl.tahta - own } };
      s.cash -= c.fine - own;
      s.probe = { ...s.probe, banUntil: s.day + BAN_DAYS };
      addNews(s, { title: `${name} için manipülasyon cezası`, body: `Kurul ${c.fund ? 'fon grubuna ' : ''}${tl(c.fine)} ceza kesti; ${BAN_DAYS} gün borsadan hisse ${c.fund ? 'almak sana da fona da yasak' : 'alamazsın'}. Elindekini satabilirsin.`, tone: 'kotu', kind: 'sirket' });
    }
  }

  // Piyasadaki öteki büyük oyuncular; haber geldiğinde hareket çoktan olmuştur
  if (chance(s, 1 / 45)) {
    const stock = chance(s, 0.35);
    const id = stock ? pick(s, STOCK_IDS) : pick(s, (Object.keys(ASSETS) as AssetId[]).filter((x) => ASSETS[x].meme));
    const up = chance(s, 0.5);
    const r = (stock ? 0.04 + rand(s) * 0.05 : 0.12 + rand(s) * 0.25) * (up ? 1 : -1);
    const { name } = ASSETS[id];
    if (stock) shift(s, id, r, up ? `${name} hissesinde gizemli alıcı` : `${name} hissesinde büyük blok satış`, up ? 'Aynı aracı kurum üç gündür topluyor. Kim olduğu bilinmiyor.' : 'Adı açıklanmayan bir fon payını boşalttı.', 0);
    else shift(s, id, r, up ? `Uyuyan cüzdan ${name} topladı` : `Eski bir cüzdan ${name} boşalttı`, up ? 'Üç yıldır kıpırdamayan cüzdan bir gecede uyandı.' : 'İlk günden beri bekleyen coinler borsaya gönderildi.', 0);
  }
}
