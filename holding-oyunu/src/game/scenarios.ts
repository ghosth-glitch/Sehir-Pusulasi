import { applyWorldEvent } from './economy';
import type { WorldEvent } from './newsEvents';
import { chance, pick, rand } from './rng';
import type { GameState } from './types';

/* Aylarca süren dünya gündemi: başlar, belki büyür, sonunda durulur. Ne zaman ve nasıl
   biteceği belli olmadığı için hangi yatırımın kazandıracağı da önceden bilinmez. */

type Beat = Omit<WorldEvent, 'id' | 'weight'>;
export interface Scenario {
  id: string;
  name: string;
  icon: string;
  /** Oyuncuya kısa akıl */
  hint: string;
  start: Beat;
  worse: Beat[];
  end: Beat;
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'savas', name: 'Bölgesel savaş', icon: 'shield-alert', hint: 'Petrol, altın ve savunma yükselir; turizm, havayolu ve borsa zorlanır.',
    start: { title: 'Bölgede savaş çıktı', body: 'Hava sahaları kapandı. Petrol ve altın sıçradı, turistler rezervasyon iptal ediyor.', tone: 'kotu', fx: 0.05, inflation: 0.008, jump: { petrol: 0.22, dogalgaz: 0.2, altin: 0.07, savunma: 0.2, bugday: 0.12, havayolu: -0.18, otel: -0.18, endeks: -0.1, banka: -0.08, dunya: -0.05, tahvil: -0.03 }, impact: { days: 60, shipping: 1.4, exportDemand: 0.9, sectors: { turizm: 0.65, lojistik: 0.92, gida: 1.06 } } },
    worse: [
      { title: 'Cephe genişliyor', body: 'Boğazda gemi trafiği durma noktasında. Tahıl ve enerji daha da pahalı.', tone: 'kotu', fx: 0.03, inflation: 0.006, jump: { petrol: 0.12, bugday: 0.1, altin: 0.04, savunma: 0.08, denizci: 0.08, endeks: -0.06, havayolu: -0.08, otel: -0.08 }, impact: { days: 60, shipping: 1.7, exportDemand: 0.85, sectors: { turizm: 0.6, restoran: 0.92 } } },
      { title: 'Yeni yaptırımlar açıklandı', body: 'Bankalar bazı ülkelere para gönderemiyor, ihracatçı yeni pazar arıyor.', tone: 'kotu', fx: 0.02, jump: { banka: -0.08, dogalgaz: 0.1, celik: 0.06, altin: 0.03, dunya: -0.03 }, impact: { days: 60, exportDemand: 0.8, sectors: { turizm: 0.75 } } },
    ],
    end: { title: 'Ateşkes imzalandı', body: 'Hava sahaları açılıyor, petrol geriliyor. Onarım için inşaatçılara gün doğdu.', tone: 'iyi', jump: { petrol: -0.2, dogalgaz: -0.18, altin: -0.06, savunma: -0.14, bugday: -0.12, havayolu: 0.18, otel: 0.18, endeks: 0.1, cimento: 0.12, celik: 0.08, banka: 0.08 }, impact: { days: 90, exportDemand: 1.06, sectors: { yapi: 1.18, turizm: 1.12 } } },
  },
  {
    id: 'salgin', name: 'Küresel salgın', icon: 'virus', hint: 'Sağlık, market, yazılım ve kurye kazanır; otel, lokanta ve havayolu boşalır.',
    start: { title: 'Dünya yeni bir salgınla karşı karşıya', body: 'Sınırlar kapanıyor, insanlar evde. Market ve eczane önlerinde kuyruk var.', tone: 'kotu', jump: { petrol: -0.25, altin: 0.05, hastane: 0.14, kurye: 0.18, ilac: 0.24, market: 0.12, oyun: 0.18, telekom: 0.07, havayolu: -0.3, otel: -0.32, endeks: -0.14, sigorta: -0.1, oto: -0.14, dunya: -0.12 }, impact: { days: 70, allDemand: 0.88, exportDemand: 0.75, shipping: 1.3, sectors: { saglik: 1.3, gida: 1.22, yazilim: 1.3, lojistik: 1.25, kozmetik: 0.9, turizm: 0.5, restoran: 0.6 } } },
    worse: [
      { title: 'İkinci dalga geldi', body: 'Fabrikalar vardiya azaltıyor, yarı iletken ve konteyner bulunmuyor.', tone: 'kotu', inflation: 0.006, jump: { cip: 0.12, ilac: 0.1, endeks: -0.07, havayolu: -0.12, otel: -0.12, denizci: 0.12, petrol: -0.08 }, impact: { days: 70, allDemand: 0.9, exportDemand: 0.8, shipping: 1.8, sectors: { saglik: 1.25, gida: 1.15, yazilim: 1.25, lojistik: 1.3, turizm: 0.5, restoran: 0.65, otomotiv: 0.85 } } },
    ],
    end: { title: 'Aşı bulundu, kısıtlamalar kalkıyor', body: 'Oteller telefonlara yetişemiyor. Evde kalmaktan kazananlar geri veriyor.', tone: 'iyi', jump: { petrol: 0.2, havayolu: 0.3, otel: 0.32, endeks: 0.12, ilac: -0.14, oyun: -0.14, market: -0.06, dunya: 0.08, oto: 0.1 }, impact: { days: 90, allDemand: 1.05, sectors: { turizm: 1.3, restoran: 1.25, saglik: 0.95, lojistik: 0.95 } } },
  },
  {
    id: 'enerji', name: 'Enerji krizi', icon: 'lightning-bolt', hint: 'Petrol ve gaz pahalanır. Enerji hisseleri sevinir; nakliye, tarım ve sanayi faturayı öder.',
    start: { title: 'Üreticiler petrol musluğunu kıstı', body: 'Akaryakıt kuyrukları uzuyor. Fabrikaların elektrik faturası kabarıyor.', tone: 'kotu', inflation: 0.012, jump: { petrol: 0.3, dogalgaz: 0.28, enerji: 0.14, ruzgar: 0.12, havayolu: -0.14, cimento: -0.1, celik: -0.08, oto: -0.08 }, impact: { days: 60, shipping: 1.25 } },
    worse: [{ title: 'Kış erken bastırdı, stoklar eriyor', body: 'Sanayiye planlı kesinti uygulanıyor.', tone: 'kotu', inflation: 0.008, jump: { dogalgaz: 0.2, petrol: 0.1, ruzgar: 0.06, cimento: -0.07, celik: -0.07, endeks: -0.05 }, impact: { days: 50, allDemand: 0.96, shipping: 1.3 } }],
    end: { title: 'Petrolde anlaşma sağlandı', body: 'Musluklar açıldı, tanker tanker petrol yola çıktı.', tone: 'iyi', inflation: -0.006, jump: { petrol: -0.28, dogalgaz: -0.25, enerji: -0.1, havayolu: 0.14, cimento: 0.08, celik: 0.07, endeks: 0.05 } },
  },
  {
    id: 'ticaret', name: 'Ticaret savaşı', icon: 'earth', hint: 'Gümrükler artar, ihracat zorlaşır. İç piyasaya satan daha rahattır.',
    start: { title: 'İki dev birbirine gümrük duvarı ördü', body: 'Tedarik zincirleri karıştı, dolar güçlendi.', tone: 'kotu', fx: 0.04, jump: { dunya: -0.09, cip: -0.14, celik: -0.1, bakir: -0.1, denizci: -0.1, altin: 0.05, dokuma: 0.06 }, impact: { days: 70, exportDemand: 0.8, shipping: 0.9 } },
    worse: [{ title: 'Gümrük listesi uzadı', body: 'Sıra tüketici elektroniği ve otomobilde.', tone: 'kotu', jump: { oto: -0.12, cip: -0.08, dunya: -0.05, altin: 0.03 }, impact: { days: 60, exportDemand: 0.78, sectors: { elektronik: 0.92, otomotiv: 0.92 } } }],
    end: { title: 'Masada anlaştılar', body: 'Gümrükler kademeli iniyor. Limanlarda hareket var.', tone: 'iyi', jump: { dunya: 0.09, cip: 0.14, celik: 0.09, bakir: 0.09, denizci: 0.1, oto: 0.08, altin: -0.04 }, impact: { days: 80, exportDemand: 1.12 } },
  },
  {
    id: 'banka', name: 'Finans krizi', icon: 'bank-remove', hint: 'Kredi pahalanır, borçlu olan sıkışır. Nakit ve altın güçlenir.',
    start: { title: 'Dev bir yabancı banka battı', body: 'Bankalar birbirine güvenmiyor. Kredi muslukları kısılıyor.', tone: 'kotu', fx: 0.06, jump: { banka: -0.22, sigorta: -0.16, endeks: -0.13, gyo: -0.15, dunya: -0.12, altin: 0.09, btc: -0.15, eth: -0.2, sol: -0.24 }, impact: { days: 70, allDemand: 0.9 } },
    worse: [{ title: 'Panik yayılıyor', body: 'Şubelerin önünde para çekme kuyrukları oluştu.', tone: 'kotu', fx: 0.03, jump: { banka: -0.12, endeks: -0.08, gyo: -0.08, altin: 0.05 }, impact: { days: 60, allDemand: 0.88, sectors: { yapi: 0.85, otomotiv: 0.85, mobilya: 0.9 } } }],
    end: { title: 'Merkez bankaları piyasaya para verdi', body: 'Bankalar nefes aldı, risk iştahı dönüyor.', tone: 'iyi', jump: { banka: 0.2, sigorta: 0.12, endeks: 0.13, gyo: 0.12, dunya: 0.11, btc: 0.18, eth: 0.2, sol: 0.22, altin: -0.04 }, impact: { days: 80, allDemand: 1.04 } },
  },
  {
    id: 'kitlik', name: 'Kuraklık ve gıda krizi', icon: 'weather-sunny-alert', hint: 'Buğday, kahve ve pamuk pahalanır. Tarım satar, gıda ve lokanta maliyetle boğuşur.',
    start: { title: 'Son elli yılın en kurak mevsimi', body: 'Barajlar yarıya indi, hasat tahminleri düşürüldü.', tone: 'kotu', inflation: 0.01, jump: { bugday: 0.26, kahve: 0.18, pamuk: 0.16, besin: -0.1, market: -0.05, sigorta: -0.05 }, impact: { days: 70, sectors: { tarim: 1.15, restoran: 0.93 } } },
    worse: [{ title: 'Ülkeler tahıl satışını yasakladı', body: 'Un fabrikaları stok yarışında.', tone: 'kotu', inflation: 0.006, jump: { bugday: 0.18, besin: -0.07 }, impact: { days: 60, sectors: { tarim: 1.2, restoran: 0.92 }, exportDemand: 0.95 } }],
    end: { title: 'Bereketli yağmurlar geldi', body: 'Tarlalar yeşerdi, borsada tahıl çözüldü.', tone: 'iyi', inflation: -0.005, jump: { bugday: -0.26, kahve: -0.14, pamuk: -0.13, besin: 0.12, market: 0.05 } },
  },
  {
    id: 'yapayzeka', name: 'Yapay zekâ furyası', icon: 'robot', hint: 'Çip ve teknoloji uçar; furyanın ne zaman söneceğini kimse bilmez.',
    start: { title: 'Makineler artık patron gibi düşünüyor', body: 'Her şirket yapay zekâya bütçe ayırıyor. Çip siparişleri bir yıla uzadı.', tone: 'iyi', jump: { cip: 0.24, tekno: 0.18, telekom: 0.06, bakir: 0.06, dunya: 0.05, medya: -0.06 }, impact: { days: 80, sectors: { yazilim: 1.25, elektronik: 1.12 } } },
    worse: [{ title: 'Yatırımcı çipe doymuyor', body: 'Değerlemeler tarihî zirvede. Eskiler “bunu görmüştük” diyor.', tone: 'iyi', jump: { cip: 0.14, tekno: 0.1, enerji: 0.05 }, impact: { days: 70, sectors: { yazilim: 1.25, elektronik: 1.1 } } }],
    end: { title: 'Yapay zekâ balonu söndü', body: 'Beklenen kârlar gelmedi, dev siparişler iptal edildi.', tone: 'kotu', jump: { cip: -0.32, tekno: -0.24, dunya: -0.08, endeks: -0.05, bakir: -0.05 }, impact: { days: 60, sectors: { yazilim: 0.88, elektronik: 0.94 } } },
  },
];

export const scenarioOf = (s: GameState) => (s.saga ? SCENARIOS.find((x) => x.id === s.saga?.id) : undefined);

/** Gündemi bitirir; `k` bitişin henüz fiyatlanmamış payı */
export function endSaga(s: GameState, title?: string, body?: string, k = 1) {
  const x = scenarioOf(s);
  if (!x || !s.saga) return;
  applyWorldEvent(s, { ...x.end, id: `gundem-${x.id}`, weight: 0, ...(title ? { title } : {}), ...(body ? { body } : {}) }, k);
  s.lastSaga = x.id;
  s.saga = null;
  // Devletlerle iş tutan oyuncu için dünya daha hareketlidir
  s.sagaRest = s.day + (s.nations ? 120 : 200);
}

/** Gündemi bir gün ilerletir */
export function stepScenario(s: GameState) {
  const apply = (id: string, b: Beat) => applyWorldEvent(s, { ...b, id: `gundem-${id}`, weight: 0 });
  if (!s.saga) {
    if (s.day < 270 || s.day < s.sagaRest || !chance(s, 1 / (s.nations ? 50 : 150))) return;
    const all = !!s.nations && Object.values(s.nations.list).every((n) => n.mine > 0);
    const war = SCENARIOS.find((c) => c.id === 'savas');
    const x = s.nations && war && !all && (!s.nations.wars || (s.lastSaga !== 'savas' && chance(s, 0.6))) ? war : pick(s, SCENARIOS.filter((c) => c.id !== s.lastSaga && !(all && c.id === 'savas')));
    s.saga = { id: x.id, step: 0, from: s.day, next: s.day + 25 + Math.floor(rand(s) * 35) };
    apply(x.id, x.start);
    return;
  }
  if (s.day < s.saga.next) return;
  const x = SCENARIOS.find((c) => c.id === s.saga?.id);
  if (x && s.saga.step < 3 && chance(s, 0.45)) {
    apply(x.id, pick(s, x.worse));
    s.saga = { ...s.saga, step: s.saga.step + 1, next: s.day + 25 + Math.floor(rand(s) * 35) };
    return;
  }
  // Tarafları belli savaşın sonunu cephe ve barış masası yazar
  if (s.nations?.war) s.saga = { ...s.saga, next: s.day + 30 };
  else if (x) endSaga(s);
  else s.saga = null;
}
