import type { NewsItem } from '@/game/types';

/** İlk eşleşen konu kazanır */
const TOPICS: [RegExp, string][] = [
  [/rüşvet (ortaya|sonuç)|zarf (geri|savaşta)/i, 'olay-rusvet'],
  [/barış|ateşkes|zirve(den|si| )/i, 'olay-devlet_baris'],
  [/savaşa girdi|cepheyi yardı|ordusunu fonluyor|savaş bitti|iki orduyu|dış destek/i, 'olay-devlet_cephe'],
  [/petrol sahaları/i, 'varlik-petrol'], [/doğalgaz sahaları/i, 'varlik-dogalgaz'], [/ madenleri/i, 'varlik-maden'], [/millî havayolu/i, 'varlik-havayolu'],
  [/devletler kapını|kredi açtı|dost yönetim|seçim gecesi|yönetim değişti|borcunu öde|ödemelere yeniden|davası sonuç|verdiğin para battı|unvanın|sınır dışı|desteklediğin taraf|devlet alacak/i, 'olay-devlet_kredi'],
  [/savaş|cephe|ateşkes|yaptırım/i, 'varlik-savunma'],
  [/salgın|ikinci dalga|aşı bulundu/i, 'varlik-ilac'],
  [/arızayla/i, 'olay-yangin'],
  [/skandal/i, 'olay-site_oyuncu'],
  [/pazarına girdi|ekibini kurdu/i, 'olay-site_ofis'],
  [/reklamlarını .* yönetecek/i, 'olay-site_ajans'],
  [/dünya reklamı|bütün dünyada reklamda/i, 'olay-site_dunya'],
  [/plaket/i, 'kupa'],
  [/gündeminde|ile anlaştı|yerel rakip/i, 'olay-site_dunya'],
  [/fon grubu.*operasyon|manipülasyon|kurul .*incel/i, 'olay-fon_tahta'],
  [/fon grubu/i, 'olay-fon_oda'],
  [/yatırım masası/i, 'mentor'],
  [/manipülasyon|inceliyor|incelemesi/i, 'olay-vergi'],
  [/salgın|hastane|hekim|grip/i, 'varlik-hastane'],
  [/kurul|ortağı oldu|kuruluşu|payı satıldı/i, 'olay-anlasma'],
  [/iflas|haciz|battı/i, 'iflas'],
  [/petrol|opec|rafineri|akaryakıt/i, 'varlik-petrol'],
  [/altın|gümüş/i, 'varlik-altin'],
  [/bakır|maden/i, 'varlik-bakir'],
  [/buğday|tahıl|hasat|kuraklık|gıda/i, 'varlik-bugday'],
  [/bitcoin|kripto/i, 'varlik-btc'],
  [/coin/i, 'varlik-pati'],
  [/lityum|batarya/i, 'varlik-lityum'],
  [/çip|teknoloji|yapay zek|telefon|yazılım/i, 'varlik-tekno'],
  [/uçuş|havayol|turizm|turist/i, 'varlik-havayolu'],
  [/navlun|gemi|liman|kanal|ihracat|gümrük/i, 'olay-fuar'],
  [/konut|inşaat|kira/i, 'varlik-gyo'],
  [/elektrik|enerji|doğalgaz/i, 'varlik-enerji'],
  [/dolar|kur\b|lira/i, 'varlik-usd'],
  [/faiz|merkez bankası|kredi|banka/i, 'varlik-banka'],
  [/fırtına|deprem|sel\b/i, 'olay-firtina'],
  [/grev|sendika|asgari/i, 'olay-grev'],
  [/reklam|marka/i, 'olay-influencer'],
];
const FALLBACK: Record<NewsItem['kind'], string> = { ekonomi: 'varlik-endeks', piyasa: 'olay-basin', borsa: 'olay-basin', soylenti: 'olay-basin', sirket: 'olay-anlasma', zirve: 'kupa', rakip: 'olay-mudur' };

/** Borsa haberinde şirketin kendi simgesi, dünya haberinde konu görseli */
export const newsArt = (n: NewsItem): string => (n.kind === 'borsa' && n.moves?.[0] ? `varlik-${n.moves[0].id}` : null) ?? TOPICS.find(([re]) => re.test(`${n.title} ${n.body}`))?.[1] ?? (n.moves?.[0] ? `varlik-${n.moves[0].id}` : FALLBACK[n.kind]);
