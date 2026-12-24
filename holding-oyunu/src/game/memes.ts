import { ASSETS } from './data';
import { addNews } from './economy';
import { chance, normal, pick, rand } from './rng';
import type { AssetId, AssetState, GameState } from './types';

/* Hayalî, küçük kripto paralar. Bir günde katlanabilir, %99 düşüp aylarca dipte sürünebilir ama hiç yok olmazlar:
   dipteki coin günün birinde ansızın dirilebilir.
   Denge kuralı: dibin üstünde ertesi günün BEKLENEN fiyatı bugünün biraz altındadır; "bekle, zıplayınca sat" para basmaz.
   Dipte beklemek kazandırabilir ama orada alıcı satıcı azdır: yalnız küçük para girebilir (market.ts › THIN). */

/** Olağan bölgede ertesi günün beklenen fiyatı / bugünkü fiyat */
export const MEME_EDGE = 0.996;
/** Fiyat başlangıcın bu katının altındayken coin "dipte" sayılır; FLOOR'un altına inmez */
export const DIP = 0.06;
export const FLOOR = 0.01;
const QUIET = { pump: 1 / 75, dump: 1 / 30, crash: 1 / 260, vol: 0.07 };
const HOT = { moon: 0.03, crash: 0.16, vol: 0.12 };
const WAKE = 1 / 90;
const between = (s: GameState, lo: number, hi: number) => lo + rand(s) * (hi - lo);
/** Çalkantının ortalaması 1 olsun ki beklenen değeri bozmasın */
const noise = (s: GameState, vol: number) => Math.exp(normal(s) * vol - (vol * vol) / 2);

const PUMP_MEAN = 0.72 * 2.1 + 0.22 * 4 + 0.06 * 10.5;
const quietDrift = (MEME_EDGE - QUIET.pump * PUMP_MEAN - QUIET.dump * 0.6 - QUIET.crash * 0.125) / (1 - QUIET.pump - QUIET.dump - QUIET.crash);
const hotDrift = (MEME_EDGE - HOT.moon * 2.4 - HOT.crash * 0.35) / (1 - HOT.moon - HOT.crash);

const UP = [
  'Bir ünlünün paylaşımı yetti. Alan çok, satan yok; ama bu kapı dar.',
  'Sosyal medyada herkes bunu konuşuyor. Kimse neye yaradığını bilmiyor.',
  'Büyük bir borsa listeye aldı. Erken gelenler kâr satışına hazırlanıyor.',
];
const DOWN = [
  'Büyük cüzdanlar satışa geçti, alıcı kalmadı.',
  'Kurucular sessizliğe gömüldü. Grup sohbetleri kapandı.',
  'Dünkü coşkudan geriye ekran görüntüleri kaldı.',
];
const AWAKE = [
  'Herkes öldü sanıyordu. Unutulmuş grup sohbeti bir gecede yüz bin kişi oldu.',
  'Eski bir şaka yeniden moda oldu; dipten alan birkaç kişi ekrana inanamıyor.',
  'Yeni bir geliştirici ekibi projeyi devraldı, alıcılar geri döndü.',
];

/** Coin dipte mi */
export const inDip = (id: AssetId, price: number) => price < ASSETS[id].base * DIP;

/** Coinin bir günü. Oyun öncesi geçmişte yazılan haberler sonradan silinir. */
export function stepMeme(s: GameState, id: AssetId, cur: AssetState): AssetState {
  const { name, base } = ASSETS[id];
  const tell = (k: number, title: string, body: string) => addNews(s, {
    title, body, tone: k > 1 ? 'iyi' : 'kotu', kind: 'borsa', moves: [{ id, r: Math.round((k - 1) * 1e4) / 1e4, p: Number((cur.price * k).toPrecision(6)) }],
  });
  const heat = cur.heat ?? 0;
  let k: number;
  let next = Math.max(0, heat - 1);
  let roll = rand(s);
  if (heat > 0) {
    if (roll < HOT.crash) {
      k = between(s, 0.2, 0.5);
      next = 0;
      tell(k, `${name} çakıldı`, pick(s, DOWN));
    } else if (roll < HOT.crash + HOT.moon) {
      k = between(s, 1.8, 3);
      tell(k, `${name} durdurulamıyor`, pick(s, UP));
    } else k = hotDrift * noise(s, HOT.vol);
  } else if (inDip(id, cur.price)) {
    if (roll < WAKE) {
      const size = rand(s);
      k = size < 0.5 ? between(s, 3, 8) : size < 0.85 ? between(s, 8, 25) : between(s, 25, 70);
      next = 4 + Math.floor(rand(s) * 8);
      tell(k, `${name} dipten dirildi: ${Math.floor(k)} katına çıktı`, pick(s, AWAKE));
    } else k = 0.985 * noise(s, QUIET.vol);
  } else if ((roll -= QUIET.crash) < 0) {
    k = between(s, 0.05, 0.2);
    tell(k, `${name} bir gecede %${Math.round((1 - k) * 100)} düştü`, 'Kurucular elindekini boşalttı. Kalanlar “bu coin ölmez” diyor.');
  } else if ((roll -= QUIET.pump) < 0) {
    const size = rand(s);
    k = size < 0.72 ? between(s, 1.6, 2.6) : size < 0.94 ? between(s, 3, 5) : between(s, 8, 13);
    next = 3 + Math.floor(rand(s) * 8);
    tell(k, k >= 3 ? `${name} bir günde ${Math.floor(k)} katına çıktı` : `${name} uçuşta`, pick(s, UP));
  } else if ((roll -= QUIET.dump) < 0) {
    k = between(s, 0.45, 0.75);
    tell(k, `${name} sert düştü`, pick(s, DOWN));
  } else k = quietDrift * noise(s, QUIET.vol);
  // Dibin de dibi var: orada satan kalmaz, fiyat yerinde sayar
  const floor = base * FLOOR * (1 + rand(s) * 0.25);
  const price = Math.max(cur.price * k, Math.min(cur.price, floor));
  if (chance(s, 0.002) && heat === 0) next = 2;
  return { price, hist: [...cur.hist.slice(-179), Number(price.toPrecision(6))], heat: next };
}
