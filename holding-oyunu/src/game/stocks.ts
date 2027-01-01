import type { AssetId } from './types';

/** Borsadaki hayalî şirketin künyesi ve haber sözcükleri */
export interface Stock {
  /** Borsa sektörü */
  field: string;
  /** Pay sayısı (milyar) */
  shares: number;
  /** Olağan fiyat/kazanç oranı */
  pe: number;
  /** Net kâr / satış */
  margin: number;
  /** Yıllık temettü verimi */
  yield: number;
  about: string;
  /** “yeni … kuruyor” */
  plant: string;
  /** “… için teklif verdi” */
  deal: string;
  /** “… tanıttı” */
  product: string;
  /** “hakkında inceleme: …” */
  trouble: string;
}

export const STOCKS = {
  enerji: { field: 'Enerji', shares: 1.6, pe: 8, margin: 0.09, yield: 0.05, about: 'Rafineri, akaryakıt istasyonu ve boru hattı işletiyor.', plant: 'rafineri ünitesi', deal: 'Karadeniz arama ihalesi', product: 'yerli jet yakıtı', trouble: 'akaryakıtta fiyat anlaşması iddiası' },
  ruzgar: { field: 'Enerji', shares: 0.9, pe: 14, margin: 0.22, yield: 0.02, about: 'Ege tepelerinde rüzgâr, Konya ovasında güneş santralleri var.', plant: 'deniz üstü rüzgâr santrali', deal: 'güneş sahası ihalesi', product: 'evlere elektrik depolayan batarya', trouble: 'türbin parçalarında kalite sorunu' },
  havayolu: { field: 'Ulaştırma', shares: 1.4, pe: 7, margin: 0.08, yield: 0.02, about: 'Üç kıtada 140 noktaya uçuyor.', plant: 'uçak bakım üssü', deal: 'yeni havalimanı terminali ihalesi', product: 'ucuz bilet markası', trouble: 'uçuş güvenliği denetiminde eksikler' },
  denizci: { field: 'Ulaştırma', shares: 0.7, pe: 6, margin: 0.18, yield: 0.06, about: 'Konteyner gemileri ve iki limanı var; navlun artınca kasası dolar.', plant: 'konteyner limanı', deal: 'Doğu Akdeniz feribot hattı', product: 'metanolle çalışan gemi', trouble: 'denize yakıt sızıntısı iddiası' },
  banka: { field: 'Finans', shares: 9, pe: 5, margin: 0.28, yield: 0.05, about: 'Binden fazla şubesi olan mevduat bankası.', plant: 'dijital bankacılık merkezi', deal: 'emekli maaşı ödeme ihalesi', product: 'şubesiz banka uygulaması', trouble: 'batık kredilerin eksik bildirildiği iddiası' },
  sigorta: { field: 'Finans', shares: 1.1, pe: 7, margin: 0.12, yield: 0.06, about: 'Kasko, konut ve sağlık sigortası satıyor.', plant: 'hasar merkezi', deal: 'toplu tarım sigortası ihalesi', product: 'kilometre başına kasko', trouble: 'hasar ödemelerinin geciktirildiği iddiası' },
  tekno: { field: 'Teknoloji', shares: 0.8, pe: 22, margin: 0.18, yield: 0.005, about: 'Kurumsal yazılım ve yapay zekâ sistemleri geliştiriyor.', plant: 'veri merkezi', deal: 'e-devlet yazılım ihalesi', product: 'Türkçe yapay zekâ asistanı', trouble: 'gelirlerin erken yazıldığı iddiası' },
  cip: { field: 'Teknoloji', shares: 0.5, pe: 26, margin: 0.2, yield: 0, about: 'Otomobil ve beyaz eşya için yonga üretiyor.', plant: 'çip fabrikası', deal: 'Avrupalı otomobil üreticisinin yonga siparişi', product: 'düşük güçlü yapay zekâ çipi', trouble: 'patent ihlali davası' },
  oyun: { field: 'Teknoloji', shares: 0.3, pe: 20, margin: 0.25, yield: 0, about: 'Dünyada yüz milyon kez indirilmiş mobil oyunların stüdyosu.', plant: 'oyun stüdyosu', deal: 'dünyaca ünlü filmin oyun hakkı', product: 'çiftlik temalı yeni oyun', trouble: 'çocuklara oyun içi satış şikâyeti' },
  telekom: { field: 'İletişim', shares: 3.2, pe: 10, margin: 0.14, yield: 0.06, about: 'Kırk milyon abonesi olan telefon ve internet operatörü.', plant: 'fiber ağ hattı', deal: '5G frekans ihalesi', product: 'sınırsız internet tarifesi', trouble: 'abone verilerinin sızdığı iddiası' },
  medya: { field: 'İletişim', shares: 0.4, pe: 11, margin: 0.13, yield: 0.02, about: 'Dizileri altmış ülkede yayımlanan yapım şirketi.', plant: 'film platosu', deal: 'Süper Lig yayın ihalesi', product: 'büyük bütçeli dönem dizisi', trouble: 'reyting verileriyle oynandığı iddiası' },
  gyo: { field: 'Gayrimenkul', shares: 4, pe: 9, margin: 0.35, yield: 0.07, about: 'AVM, ofis kulesi ve kiralık konut portföyü yönetiyor.', plant: 'karma yaşam projesi', deal: 'eski liman arsası ihalesi', product: 'kiralık konut modeli', trouble: 'imar izinlerine itiraz' },
  cimento: { field: 'Sanayi', shares: 1.2, pe: 8, margin: 0.14, yield: 0.05, about: 'Dört çimento fabrikası ve yirmi beton santrali var.', plant: 'çimento fabrikası', deal: 'hızlı tren hattı beton ihalesi', product: 'karbonu düşük çimento', trouble: 'baca filtresi cezası' },
  celik: { field: 'Sanayi', shares: 2.1, pe: 7, margin: 0.09, yield: 0.05, about: 'Yassı çelik üretiyor; ana müşterisi otomotiv ve beyaz eşya.', plant: 'elektrikli ark ocağı', deal: 'asma köprü çeliği ihalesi', product: 'hafif otomobil sacı', trouble: 'iş güvenliği soruşturması' },
  maden: { field: 'Sanayi', shares: 0.6, pe: 10, margin: 0.24, yield: 0.03, about: 'Altın ve bakır madenleri işletiyor; altınla birlikte hareket eder.', plant: 'altın madeni', deal: 'nadir element sahası ihalesi', product: 'siyanürsüz ayrıştırma yöntemi', trouble: 'atık havuzunda çatlak iddiası' },
  oto: { field: 'Sanayi', shares: 0.5, pe: 9, margin: 0.08, yield: 0.04, about: 'Yılda 300 bin otomobil ve hafif ticari araç üretiyor.', plant: 'batarya fabrikası', deal: 'belediye elektrikli otobüs ihalesi', product: 'halk tipi elektrikli otomobil', trouble: 'fren sistemi nedeniyle geri çağırma' },
  savunma: { field: 'Savunma', shares: 0.9, pe: 18, margin: 0.17, yield: 0.01, about: 'Radar, insansız araç ve hava savunma sistemleri yapıyor.', plant: 'roket motoru tesisi', deal: 'Körfez ülkesine radar satışı', product: 'sürü hâlinde uçan insansız araç', trouble: 'ihracat izninin askıya alınması' },
  ilac: { field: 'Sağlık', shares: 0.6, pe: 15, margin: 0.17, yield: 0.02, about: 'İlaç ve aşı üretiyor; krizde bile satışı düşmez.', plant: 'aşı fabrikası', deal: 'devlet hastaneleri ilaç alımı', product: 'yeni şeker hastalığı ilacı', trouble: 'bir ilacın toplatılması' },
  market: { field: 'Tüketim', shares: 0.7, pe: 13, margin: 0.035, yield: 0.03, about: 'Dokuz bin şubeli indirim marketi zinciri.', plant: 'dağıtım deposu', deal: 'rakip zincirin 400 şubesi', product: 'on dakikada teslimat uygulaması', trouble: 'etiket fiyatı cezası' },
  besin: { field: 'Tüketim', shares: 1.3, pe: 12, margin: 0.09, yield: 0.04, about: 'Bisküvi, makarna ve kahve markalarının sahibi.', plant: 'çikolata fabrikası', deal: 'Kuzey Afrika bisküvi markası', product: 'şekersiz çikolata serisi', trouble: 'ürünlerde alerjen etiketi hatası' },
  dokuma: { field: 'Tüketim', shares: 0.8, pe: 8, margin: 0.08, yield: 0.04, about: 'Avrupalı moda zincirlerine kumaş ve hazır giyim üretiyor.', plant: 'geri dönüşüm ipliği tesisi', deal: 'İspanyol moda devinin yıllık siparişi', product: 'kendini temizleyen kumaş', trouble: 'taşeron atölyelerde çalışma koşulları' },
  otel: { field: 'Tüketim', shares: 0.5, pe: 11, margin: 0.16, yield: 0.03, about: 'Akdeniz kıyısında otuz beş tatil köyü işletiyor.', plant: 'yat limanlı tatil köyü', deal: 'tarihî yarımadada saray otel ihalesi', product: 'dört mevsim sağlık turizmi paketi', trouble: 'kıyı işgali davası' },
  hastane: { field: 'Sağlık', shares: 0.7, pe: 16, margin: 0.13, yield: 0.02, about: 'Yirmi ilde kırk özel hastane ve tıp merkezi işletiyor.', plant: 'şehir hastanesi', deal: 'Körfez ülkesinde hastane işletme ihalesi', product: 'evde bakım aboneliği', trouble: 'hastalara gereksiz tetkik yapıldığı iddiası' },
  kurye: { field: 'Ulaştırma', shares: 0.9, pe: 14, margin: 0.06, yield: 0.01, about: 'Günde iki milyon paket taşıyan kurye ve dağıtım şirketi.', plant: 'robotlu aktarma merkezi', deal: 'büyük internet mağazasının dağıtım sözleşmesi', product: 'dronla paket teslimatı', trouble: 'kuryelerin sigortasız çalıştırıldığı iddiası' },
  icecek: { field: 'Tüketim', shares: 0.8, pe: 13, margin: 0.12, yield: 0.05, about: 'Su, ayran ve gazoz markalarının sahibi.', plant: 'şişeleme tesisi', deal: 'Orta Asya içecek markası', product: 'şekersiz gazoz serisi', trouble: 'kaynak suyunda kirlilik iddiası' },
  uzay: { field: 'Teknoloji', shares: 0.6, pe: 34, margin: 0.1, yield: 0, about: 'Haberleşme uydusu ve fırlatma roketi geliştiriyor.', plant: 'fırlatma üssü', deal: 'Avrupa’nın haberleşme uydusu ihalesi', product: 'yeniden kullanılabilir roket', trouble: 'başarısız fırlatmanın gizlendiği iddiası' },
} satisfies Partial<Record<AssetId, Stock>>;

export type StockId = keyof typeof STOCKS;
export const STOCK_IDS = Object.keys(STOCKS) as StockId[];
export const isStock = (id: AssetId): id is StockId => id in STOCKS;
export const FIELDS = [...new Set(STOCK_IDS.map((id) => STOCKS[id].field))];
