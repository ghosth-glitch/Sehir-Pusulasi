import { normal, pick, rand } from './rng';
import type { GameState, Rich } from './types';

/** Tamamı kurgusal isimler */
const TR_FIRST = ['Nevzat', 'Selin', 'Tarık', 'Gülsüm', 'Orhan', 'Defne', 'Rıza', 'Meltem', 'Cemal', 'Aslı', 'İhsan', 'Perihan', 'Kerem', 'Nazan', 'Vedat', 'Leman', 'Bülent', 'Şirin', 'Adnan', 'Yasemin'];
const TR_LAST = ['Karataşlı', 'Denizalp', 'Yelkenci', 'Tunabaş', 'Çınaroğlu', 'Akpınarlı', 'Sarıkayalı', 'Bozoklu', 'Gökmenler', 'Taşkıran', 'Uluçay', 'Ovalı', 'Demirbilekli', 'Kavaklı', 'Saygıner', 'Erkutlu', 'Pınarbaş', 'Dağdeviren', 'Limancı', 'Kırımlıoğlu'];
const W_FIRST = ['Harlan', 'Ingrid', 'Mateo', 'Yuki', 'Priyanka', 'Oluwa', 'Celeste', 'Dmitar', 'Amara', 'Lucien', 'Hao', 'Beatriz', 'Sven', 'Noor', 'Kenji', 'Eleanor', 'Rafael', 'Mei', 'Tobias', 'Zainab'];
const W_LAST = ['Vandermoor', 'Castellane', 'Okonjola', 'Whitcombe', 'Hashimori', 'Lindqvarn', 'Raghunate', 'Moreaux', 'Al-Tahiri', 'Brannock', 'Zhengwei', 'Fontanelli', 'Eszterhaz', 'Kowalczak', 'Adeyemisi', 'Stroombach', 'Villanuez', 'Petrovane', 'Nakagami', 'Dunmarrow'];
const FIELDS = ['Enerji', 'Perakende', 'Teknoloji', 'İnşaat', 'Bankacılık', 'Gıda', 'Otomotiv', 'Lojistik', 'Turizm', 'İlaç', 'Medya', 'Madencilik'];

const LIST = 100;

function makeList(s: GameState, first: string[], last: string[], top: number, bottom: number): Rich[] {
  const used = new Set<string>();
  const k = Math.log(top / bottom) / (LIST - 1);
  return Array.from({ length: LIST }, (_, i) => {
    let name = '';
    do name = `${pick(s, first)} ${pick(s, last)}`;
    while (used.has(name));
    used.add(name);
    return { name, field: pick(s, FIELDS), worth: top * Math.exp(-k * i) * (0.94 + rand(s) * 0.12) };
  }).sort((a, b) => b.worth - a.worth);
}

export const makeRich = (s: GameState) => ({
  tr: makeList(s, TR_FIRST, TR_LAST, 9.2e9, 1.2e7),
  world: makeList(s, W_FIRST, W_LAST, 4.1e11, 7e9),
});

/** Ayda bir: servetler ekonomiyle birlikte dalgalanır */
export function stepRich(s: GameState) {
  const wind = (s.macro.mood - 1) * 0.05 + 0.002;
  const step = (list: Rich[]) =>
    list
      .map((r) => ({ ...r, worth: r.worth * Math.exp(wind + normal(s) * 0.028) }))
      .sort((a, b) => b.worth - a.worth);
  s.rich = { tr: step(s.rich.tr), world: step(s.rich.world) };
}

/** Listeye girildiyse 1–100, girilmediyse null */
export function rankIn(list: Rich[], worthUsd: number): number | null {
  const above = list.filter((r) => r.worth > worthUsd).length;
  return above < LIST ? above + 1 : null;
}
