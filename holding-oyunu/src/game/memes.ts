import { ASSETS } from './data';
import { addNews } from './economy';
import { chance, normal, pick, rand } from './rng';
import type { AssetId, AssetState, GameState } from './types';

/* Hayalî, küçük kripto paralar. Bir günde katlanabilir, bir günde sıfırlanabilirler.
   Denge kuralı: hangi hâlde olursa olsun ertesi günün BEKLENEN fiyatı bugünün biraz altındadır.
   Bu yüzden "bekle, zıplayınca sat" dâhil hiçbir al-sat düzeni uzun vadede para basmaz; şans yine de güler. */

/** Ertesi günün beklenen fiyatı / bugünkü fiyat */
export const MEME_EDGE = 0.994;
const QUIET = { pump: 1 / 75, dump: 1 / 30, rug: 1 / 260, vol: 0.07 };
const HOT = { moon: 0.03, crash: 0.16, vol: 0.12 };
const between = (s: GameState, lo: number, hi: number) => lo + rand(s) * (hi - lo);
/** Çalkantının ortalaması 1 olsun ki beklenen değeri bozmasın */
const noise = (s: GameState, vol: number) => Math.exp(normal(s) * vol - (vol * vol) / 2);

const PUMP_MEAN = 0.72 * 2.1 + 0.22 * 4 + 0.06 * 10.5;
const quietDrift = (MEME_EDGE - QUIET.pump * PUMP_MEAN - QUIET.dump * 0.6) / (1 - QUIET.pump - QUIET.dump - QUIET.rug);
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

/** Coinin bir günü. `news` kapalıyken (oyun öncesi geçmiş) haber yazılmaz. */
export function stepMeme(s: GameState, id: AssetId, cur: AssetState): AssetState {
  const { name, base } = ASSETS[id];
  const tell = (k: number, title: string, body: string) => addNews(s, {
    title, body, tone: k > 1 ? 'iyi' : 'kotu', kind: 'borsa', moves: [{ id, r: Math.round((k - 1) * 1e4) / 1e4, p: cur.price * k }],
  });
  const dead = (title: string, body: string): AssetState => {
    const held = s.positions[id];
    if (held) {
      s.positions = { ...s.positions };
      delete s.positions[id];
      s.stats = { ...s.stats, tradeProfit: s.stats.tradeProfit - held.cost };
    }
    tell(0, title, held ? `${body} Elindekiler değersiz kaldı.` : body);
    return { price: 0, hist: [...cur.hist, 0].slice(-180), delistedUntil: s.day + 45 + Math.floor(rand(s) * 45), heat: 0 };
  };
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
  } else if ((roll -= QUIET.rug) < 0) {
    return dead(`${name} bir gecede sıfırlandı`, 'Kurucular kasayı boşaltıp kayboldu.');
  } else if ((roll -= QUIET.pump) < 0) {
    const size = rand(s);
    k = size < 0.72 ? between(s, 1.6, 2.6) : size < 0.94 ? between(s, 3, 5) : between(s, 8, 13);
    next = 3 + Math.floor(rand(s) * 8);
    tell(k, k >= 3 ? `${name} bir günde ${Math.floor(k)} katına çıktı` : `${name} uçuşta`, pick(s, UP));
  } else if ((roll -= QUIET.dump) < 0) {
    k = between(s, 0.45, 0.75);
    tell(k, `${name} sert düştü`, pick(s, DOWN));
  } else k = quietDrift * noise(s, QUIET.vol);
  const price = cur.price * k;
  if (price < base * 0.004) return dead(`${name} unutuldu`, 'Alan satan kalmadı, borsalar listeden çıkardı.');
  // Eski başarılar coine taraftar kazandırmaz; yalnız yeni alıcı bulunduğu sürece yaşar
  if (chance(s, 0.002) && heat === 0) next = 2;
  return { price, hist: [...cur.hist.slice(-179), Number(price.toPrecision(6))], delistedUntil: null, heat: next };
}
