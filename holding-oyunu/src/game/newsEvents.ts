import type { AssetId, GameState, Impact, NewsItem } from './types';

/** Dünya haberleri: veri olarak tanımlanır, motor uygular. */
export interface WorldEvent {
  id: string;
  title: string;
  body: string;
  tone: NewsItem['tone'];
  weight: number | ((s: GameState) => number);
  /** Varsa önce söylenti olarak düşer; söylentilerin ~2/3'ü gerçekleşir */
  rumor?: string;
  /** Anlık fiyat sıçraması (log getiri) */
  jump?: Partial<Record<AssetId, number>>;
  fx?: number;
  inflation?: number;
  impact?: Impact;
}

const crisisOnly = (s: GameState) => (s.macro.regime === 'kriz' ? 2.5 : s.macro.regime === 'durgunluk' ? 0.8 : 0.15);
const goodTimes = (s: GameState) => (s.macro.regime === 'genisleme' ? 1.6 : s.macro.regime === 'normal' ? 0.8 : 0.2);

export const WORLD_EVENTS: WorldEvent[] = [
  { id: 'opec_kis', title: 'Petrol üreticileri üretimi kısıyor', body: 'Günlük arz 1,5 milyon varil azalıyor. Nakliye ve enerji giderleri artabilir.', tone: 'kotu', weight: 1.1, rumor: 'Petrol üreticilerinin üretim kısıntısı konuştuğu iddia ediliyor', jump: { petrol: 0.09, havayolu: -0.05, enerji: 0.04 }, inflation: 0.004, impact: { days: 25, assets: { petrol: 0.004 } } },
  { id: 'opec_art', title: 'Petrol musluğu açıldı', body: 'Üreticiler pazar payı için üretimi artırdı, varil fiyatı geriliyor.', tone: 'iyi', weight: 1, rumor: 'Büyük bir üreticinin petrol arzını artıracağı konuşuluyor', jump: { petrol: -0.1, havayolu: 0.05, enerji: -0.04 }, impact: { days: 25, assets: { petrol: -0.004 } } },
  { id: 'korfez_gerilim', title: 'Boğazda tanker gerilimi', body: 'Tanker geçişleri aksıyor. Petrol ve altın sert yükseldi, nakliye sigortası katlandı.', tone: 'kotu', weight: 0.5, jump: { petrol: 0.17, altin: 0.035, endeks: -0.04, havayolu: -0.09, btc: -0.05 }, impact: { days: 30, shipping: 1.5, assets: { petrol: 0.003 }, sectors: { turizm: 0.9 } } },
  { id: 'baris', title: 'Ateşkes imzalandı', body: 'Jeopolitik risk azaldı. Petrol ve altın geriledi, borsalar yükseldi.', tone: 'iyi', weight: 0.6, rumor: 'Diplomatik kaynaklar ateşkese yakın olunduğunu söylüyor', jump: { petrol: -0.08, altin: -0.035, endeks: 0.035, havayolu: 0.06 }, impact: { days: 40, exportDemand: 1.06 } },
  { id: 'altin_talep', title: 'Merkez bankaları altın topluyor', body: 'Rezervlerini çeşitlendiren ülkeler alımları hızlandırdı.', tone: 'iyi', weight: 0.8, rumor: 'Büyük bir merkez bankasının sessizce altın aldığı konuşuluyor', jump: { altin: 0.03, gumus: 0.03 }, impact: { days: 45, assets: { altin: 0.0018 } } },
  { id: 'altin_dus', title: 'Altında sert satış', body: 'ABD faiz beklentisi yükselince fonlar altından çıktı.', tone: 'kotu', weight: 0.9, rumor: 'Fonların altın pozisyonlarını boşaltmaya hazırlandığı söyleniyor', jump: { altin: -0.055, gumus: -0.08 }, impact: { days: 30, assets: { altin: -0.0018 } } },
  { id: 'fed_artis', title: 'ABD Merkez Bankası faiz artırdı', body: 'Dolar güçlendi, gelişen ülkelerden para çıkışı var.', tone: 'kotu', weight: 0.8, rumor: 'ABD tarafında sürpriz faiz artışı fısıldanıyor', jump: { altin: -0.02, btc: -0.08, endeks: -0.03, tekno: -0.05 }, fx: 0.025 },
  { id: 'fed_indirim', title: 'ABD Merkez Bankası faiz indirdi', body: 'Risk iştahı arttı, para gelişen ülkelere akıyor.', tone: 'iyi', weight: 0.8, rumor: 'ABD’de faiz indirimi beklentisi güçleniyor', jump: { altin: 0.02, btc: 0.07, endeks: 0.03, tekno: 0.05 }, fx: -0.01 },
  { id: 'kur_soku', title: 'Türk lirasında sert değer kaybı', body: 'Dolar bir günde fırladı. İhracatçı sevinçli, ithalatçı kara kara düşünüyor.', tone: 'kotu', weight: crisisOnly, rumor: 'Piyasada büyük dolar talebi olduğu konuşuluyor', jump: { endeks: -0.05, banka: -0.1 }, fx: 0.13, inflation: 0.03 },
  { id: 'kripto_cok', title: 'Dev kripto borsası battı', body: 'Müşteri paraları kayıp. Kripto piyasasında panik satışı.', tone: 'kotu', weight: 0.5, rumor: 'Bir kripto borsasının ödeme güçlüğünde olduğu söyleniyor', jump: { btc: -0.28, tekno: -0.03 }, impact: { days: 25, assets: { btc: -0.004 } } },
  { id: 'kripto_ralli', title: 'Emeklilik fonları Bitcoin alacak', body: 'Kurumsal alım izni çıktı, fiyat rekor deniyor.', tone: 'iyi', weight: goodTimes, rumor: 'Dev fonların kriptoya gireceği iddia ediliyor', jump: { btc: 0.16 }, impact: { days: 25, assets: { btc: 0.004 } } },
  { id: 'kuraklik', title: 'Kuraklık hasadı vurdu', body: 'Buğday rekoltesi düştü. Gıda üreticilerinin maliyeti artıyor.', tone: 'kotu', weight: 0.8, rumor: 'Tarım uzmanları kuraklık uyarısı yapıyor', jump: { bugday: 0.16 }, inflation: 0.005, impact: { days: 50, assets: { bugday: 0.0025 }, sectors: { tarim: 1.12 } } },
  { id: 'bereket', title: 'Rekor hasat', body: 'Ambarlar doldu, buğday ucuzladı.', tone: 'iyi', weight: 0.8, jump: { bugday: -0.14 }, impact: { days: 40, sectors: { gida: 1.05 } } },
  { id: 'kanal', title: 'Konteyner gemisi kanalı tıkadı', body: 'Yüzlerce gemi bekliyor. Navlun fiyatları ikiye katlandı.', tone: 'kotu', weight: 0.5, jump: { petrol: 0.04 }, impact: { days: 20, shipping: 2.1 } },
  { id: 'cip', title: 'Küresel çip kıtlığı', body: 'Elektronik ve otomotivde ürün bulunamıyor; elinde mal olan kazanıyor.', tone: 'notr', weight: 0.5, rumor: 'Asya’daki çip fabrikalarında üretim aksıyor', jump: { bakir: 0.03, tekno: 0.08 }, impact: { days: 60, sectors: { elektronik: 1.22, otomotiv: 0.86 } } },
  { id: 'konut', title: 'Konut kredisi kampanyası', body: 'Kamu bankaları faiz indirdi. İnşaat ve mobilya hareketlendi.', tone: 'iyi', weight: goodTimes, rumor: 'Konut kredisi paketi hazırlandığı konuşuluyor', jump: { gyo: 0.1, bakir: 0.02 }, impact: { days: 75, sectors: { yapi: 1.24, mobilya: 1.18 } } },
  { id: 'otv', title: 'Otomobilde vergi indirimi', body: 'Galerilerde kuyruk var; fabrikalar vardiya ekliyor.', tone: 'iyi', weight: 0.6, impact: { days: 60, sectors: { otomotiv: 1.22 } } },
  { id: 'moda', title: 'Türk dizileri modayı belirliyor', body: 'Yerli tasarım ve kozmetik sosyal medyada yükselişte.', tone: 'iyi', weight: 0.7, impact: { days: 60, sectors: { tekstil: 1.17, kozmetik: 1.2 }, exportDemand: 1.06 } },
  { id: 'ucuz_ithal', title: 'Ucuz ithal ürün akını', body: 'E-ticaret siteleri düşük fiyatlı ürünle doldu, yerli üretici zorda.', tone: 'kotu', weight: 0.7, impact: { days: 60, sectors: { tekstil: 0.84, elektronik: 0.88, kozmetik: 0.9 } } },
  { id: 'salgin', title: 'Yeni salgın dalgası', body: 'Sokaklar boşaldı. Oteller ve lokantalar sinek avlıyor; gıda, kargo ve yazılım ayakta.', tone: 'kotu', weight: 0.15, jump: { petrol: -0.18, altin: 0.05, havayolu: -0.22, endeks: -0.09 }, impact: { days: 90, allDemand: 0.82, exportDemand: 0.75, sectors: { saglik: 1.3, gida: 1.22, tarim: 1.18, turizm: 0.6, restoran: 0.72, lojistik: 1.25, yazilim: 1.35 }, shipping: 1.3 } },
  { id: 'banka_krizi', title: 'Boğaz Bankası’nda likidite sıkıntısı', body: 'Mevduat sahipleri şubelere koştu. Hisse tavan üstü satış gördü.', tone: 'kotu', weight: crisisOnly, rumor: 'Bir bankanın batık kredilerinin saklandığı iddia ediliyor', jump: { banka: -0.35, endeks: -0.05, altin: 0.015 } },
  { id: 'tekno_soz', title: 'Göktürk Teknoloji’den dev savunma sözleşmesi', body: 'Şirket on yıllık anlaşma imzaladı.', tone: 'iyi', weight: 0.6, rumor: 'Göktürk Teknoloji’nin büyük bir ihaleyi kazandığı konuşuluyor', jump: { tekno: 0.2 } },
  { id: 'tekno_skandal', title: 'Göktürk Teknoloji’de bilanço skandalı', body: 'Denetçi raporu şişirilmiş gelirleri ortaya çıkardı.', tone: 'kotu', weight: 0.45, rumor: 'Göktürk Teknoloji’nin bilançosu hakkında soru işaretleri var', jump: { tekno: -0.33 } },
  { id: 'asgari', title: 'Asgari ücrete ara zam', body: 'Hane geliri arttı, tüketim canlandı; enflasyon beklentisi de yükseldi.', tone: 'notr', weight: 0.5, inflation: 0.012, impact: { days: 45, allDemand: 1.05 } },
  { id: 'gumruk', title: 'Avrupa’da yeşil sınır vergisi tartışması', body: 'İhracatçılar siparişlerin yavaşladığını söylüyor.', tone: 'kotu', weight: 0.6, impact: { days: 50, exportDemand: 0.86 } },
  { id: 'fuar', title: 'İstanbul fuarında rekor alıcı', body: 'Yabancı alım heyetleri Türk üreticilerle masaya oturdu.', tone: 'iyi', weight: 0.8, impact: { days: 50, exportDemand: 1.16 } },
  { id: 'lityum', title: 'Yeni batarya teknolojisi', body: 'Bakır tüketimi artacak, elektronik üreticileri yeni ürün yarışında.', tone: 'iyi', weight: 0.6, rumor: 'Batarya alanında büyük bir buluş konuşuluyor', jump: { bakir: 0.07, tekno: 0.08 }, impact: { days: 50, sectors: { elektronik: 1.12 } } },
  { id: 'maden_grev', title: 'Bakır madeninde grev', body: 'Dünyanın en büyük madeninde kepçeler durdu.', tone: 'kotu', weight: 0.8, rumor: 'Maden işçileri grev oylamasına gidiyor', jump: { bakir: 0.11 }, impact: { days: 25, assets: { bakir: 0.002 } } },
  { id: 'cin_yavas', title: 'Çin’de büyüme yavaşladı', body: 'Sanayi metallerine ve petrole talep düşüyor.', tone: 'kotu', weight: 0.8, jump: { bakir: -0.09, petrol: -0.06, endeks: -0.02 }, impact: { days: 40, exportDemand: 0.95 } },
  { id: 'cin_paket', title: 'Çin’den dev teşvik paketi', body: 'Altyapı yatırımları metal fiyatlarını yukarı itti.', tone: 'iyi', weight: 0.7, rumor: 'Asya’dan büyük bir teşvik paketi bekleniyor', jump: { bakir: 0.09, petrol: 0.04, endeks: 0.02 }, impact: { days: 40, exportDemand: 1.05 } },
  { id: 'gumus_panel', title: 'Güneş paneli üretimi rekor kırdı', body: 'Panellerde kullanılan gümüşe talep arttı.', tone: 'iyi', weight: 0.7, jump: { gumus: 0.12 }, impact: { days: 30, assets: { gumus: 0.002 } } },
  { id: 'kripto_yasa', title: 'Kripto için sıkı yasa', body: 'Borsalara lisans zorunluluğu geldi, yatırımcı tedirgin.', tone: 'kotu', weight: 0.6, rumor: 'Kripto borsalarına yeni yasa hazırlanıyor', jump: { btc: -0.14 } },
  { id: 'turizm', title: 'Turizmde rekor sezon', body: 'Uçaklar ve oteller dolu; lokantadan kozmetiğe herkes payını alıyor.', tone: 'iyi', weight: 0.8, jump: { havayolu: 0.09 }, impact: { days: 60, sectors: { turizm: 1.25, restoran: 1.12, gida: 1.06, tekstil: 1.06, kozmetik: 1.08 } } },
  { id: 'kis', title: 'Sert kış bastırdı', body: 'Şantiyeler durdu, ısınma talebi petrolü yükseltti.', tone: 'kotu', weight: 0.6, jump: { petrol: 0.06, bugday: 0.04 }, impact: { days: 40, sectors: { yapi: 0.84, tarim: 0.95, turizm: 0.92, lojistik: 0.94 } } },
  { id: 'kentsel', title: 'Kentsel dönüşüm hızlanıyor', body: 'Binlerce bina yenilenecek.', tone: 'iyi', weight: 0.6, rumor: 'Kentsel dönüşüm desteğinin genişletileceği söyleniyor', jump: { gyo: 0.07 }, impact: { days: 90, sectors: { yapi: 1.2, mobilya: 1.06 } } },
  { id: 'evlilik', title: 'Düğün mevsimi erken açıldı', body: 'Mobilya mağazaları dolup taşıyor.', tone: 'iyi', weight: 0.6, impact: { days: 50, sectors: { mobilya: 1.16, tekstil: 1.06 } } },
  { id: 'elektrikli', title: 'Elektrikli araçlar pazarı ele geçiriyor', body: 'Galerilerdeki benzinli araçlar bekliyor; sektör dönüşmek zorunda.', tone: 'notr', weight: 0.5, jump: { bakir: 0.05, petrol: -0.04 }, impact: { days: 70, sectors: { otomotiv: 0.88, elektronik: 1.08 } } },
  { id: 'organik', title: 'Doğal beslenme rüzgârı', body: 'Tüketici yerel ve katkısız ürüne yöneldi.', tone: 'iyi', weight: 0.7, impact: { days: 60, sectors: { tarim: 1.14, gida: 1.05 } } },
  { id: 'not_artis', title: 'Türkiye’nin kredi notu yükseldi', body: 'Yabancı yatırımcı geri dönüyor, lira değer kazanıyor.', tone: 'iyi', weight: goodTimes, rumor: 'Kredi notu için olumlu karar bekleniyor', jump: { endeks: 0.06, banka: 0.1, gyo: 0.04 }, fx: -0.04 },
  { id: 'not_dusus', title: 'Türkiye’nin kredi notu düştü', body: 'Borçlanma pahalanıyor, lira baskı altında.', tone: 'kotu', weight: crisisOnly, rumor: 'Derecelendirme kuruluşundan olumsuz karar gelebilir', jump: { endeks: -0.06, banka: -0.1 }, fx: 0.05 },
  { id: 'eticaret', title: 'İnternetten alışverişte rekor ay', body: 'Kargo şubeleri gece yarısına kadar açık, kurye ilanları ikiye katlandı.', tone: 'iyi', weight: 0.7, impact: { days: 50, sectors: { lojistik: 1.2, kozmetik: 1.05, yazilim: 1.06 } } },
  { id: 'sofor', title: 'Tır şoförü bulunamıyor', body: 'Yük var, direksiyona geçecek kimse yok. Navlun pazarlığı uzuyor.', tone: 'kotu', weight: 0.6, rumor: 'Nakliyeciler şoför açığının büyüdüğünü söylüyor', impact: { days: 45, shipping: 1.2, sectors: { lojistik: 0.87 } } },
  { id: 'vize', title: 'Turiste vize kolaylığı', body: 'Kalabalık iki ülkeyle vizeler kalktı, rezervasyon hatları kilitlendi.', tone: 'iyi', weight: 0.6, rumor: 'Bazı ülkelerle vizelerin kaldırılacağı konuşuluyor', jump: { havayolu: 0.08 }, impact: { days: 75, sectors: { turizm: 1.22, restoran: 1.06 } } },
  { id: 'orman', title: 'Sahilde orman yangınları', body: 'Alevler tatil beldelerine yaklaştı, iptaller peş peşe geliyor.', tone: 'kotu', weight: (s) => (s.day % 360 >= 150 && s.day % 360 < 270 ? 0.9 : 0), impact: { days: 35, sectors: { turizm: 0.76, tarim: 0.95 } } },
  { id: 'yemek_karti', title: 'Yemek kartı limitleri yükseldi', body: 'Öğle arasında lokantaların önünde sıra var.', tone: 'iyi', weight: 0.7, rumor: 'Yemek kartı limitlerine zam yapılacağı söyleniyor', impact: { days: 60, sectors: { restoran: 1.16 } } },
  { id: 'gida_denetim', title: 'Lokantalara sıkı denetim', body: 'Mutfaklara habersiz giriliyor; müşteri evde yemeyi seçiyor.', tone: 'kotu', weight: 0.5, impact: { days: 40, sectors: { restoran: 0.87, gida: 1.03 } } },
  { id: 'yapay_zeka', title: 'Şirketler yapay zekâ yarışında', body: 'Her patron aynı şeyi istiyor: “Bize de yazılım yapın.”', tone: 'iyi', weight: 0.7, rumor: 'Büyük şirketlerin yazılım bütçelerini ikiye katlayacağı konuşuluyor', jump: { tekno: 0.09 }, impact: { days: 75, sectors: { yazilim: 1.22, elektronik: 1.05 } } },
  { id: 'veri_yasasi', title: 'Kişisel veri yasası sıkılaştı', body: 'Yazılım projeleri hukukçu masasında bekliyor.', tone: 'kotu', weight: 0.5, rumor: 'Yeni bir veri yasasının hazırlandığı söyleniyor', jump: { tekno: -0.05 }, impact: { days: 50, sectors: { yazilim: 0.86 } } },
  { id: 'savunma_butce', title: 'Savunma bütçesi büyüyor', body: 'Meclis yerli sistemlere ayrılan payı artırdı.', tone: 'iyi', weight: 0.7, rumor: 'Savunma harcamalarının artırılacağı konuşuluyor', jump: { savunma: 0.12, celik: 0.03, cip: 0.03 } },
  { id: 'ilac_zam', title: 'İlaç fiyatları güncellendi', body: 'Üreticilerin beklediği kur ayarı geldi.', tone: 'iyi', weight: 0.7, rumor: 'İlaç fiyatlarına kur ayarı yapılacağı söyleniyor', jump: { ilac: 0.11 } },
  { id: 'ilac_kesinti', title: 'Devlet ilaçta indirim istedi', body: 'Toplu alımlarda ek iskonto uygulanacak.', tone: 'kotu', weight: 0.6, jump: { ilac: -0.1 } },
  { id: 'bes_g', title: '5G ihalesi tamamlandı', body: 'Operatörler yüklü lisans bedeli ödeyecek; yonga ve yazılımcıya iş çıktı.', tone: 'notr', weight: 0.5, jump: { telekom: -0.06, cip: 0.07, tekno: 0.04 }, impact: { days: 60, sectors: { yazilim: 1.08, elektronik: 1.08 } } },
  { id: 'fatura_zammi', title: 'Telefon ve internet tarifelerine zam', body: 'Operatörlerin geliri artıyor, abone söyleniyor.', tone: 'notr', weight: 0.6, jump: { telekom: 0.08 }, inflation: 0.002 },
  { id: 'celik_kota', title: 'Avrupa çeliğe kota koydu', body: 'İhracatçı yeni pazar arıyor, içeride fiyat geriliyor.', tone: 'kotu', weight: 0.6, rumor: 'Avrupa’nın çelik ithalatını sınırlayacağı konuşuluyor', jump: { celik: -0.11 }, impact: { days: 50, sectors: { yapi: 1.05 }, exportDemand: 0.96 } },
  { id: 'gaz_kesinti', title: 'Boru hattında arıza', body: 'Doğalgaz akışı yarıya indi. Sanayiye kısıntı konuşuluyor.', tone: 'kotu', weight: 0.6, rumor: 'Gaz akışında düşüş olduğu söyleniyor', jump: { dogalgaz: 0.22, ruzgar: 0.05, celik: -0.04, cimento: -0.05 }, inflation: 0.004 },
  { id: 'gaz_kesif', title: 'Karadeniz’de yeni gaz rezervi', body: 'Üretim üç yıl içinde başlayacak. Enerji faturası hafifleyebilir.', tone: 'iyi', weight: 0.5, rumor: 'Karadeniz’de müjdeli haber beklentisi var', jump: { dogalgaz: -0.12, enerji: 0.14, celik: 0.03 } },
  { id: 'kahve_don', title: 'Brezilya’da don vurdu', body: 'Kahve ağaçlarının beşte biri zarar gördü.', tone: 'kotu', weight: 0.6, rumor: 'Brezilya’da don uyarısı yapıldı', jump: { kahve: 0.2, besin: -0.04 }, impact: { days: 40, assets: { kahve: 0.002 }, sectors: { restoran: 0.95 } } },
  { id: 'kahve_bol', title: 'Kahvede bereketli yıl', body: 'Vietnam ve Brezilya’dan rekor hasat geldi.', tone: 'iyi', weight: 0.6, jump: { kahve: -0.15, besin: 0.03 }, impact: { days: 40, sectors: { restoran: 1.04 } } },
  { id: 'pamuk_zarar', title: 'Pamuk tarlalarını kurt bastı', body: 'Rekolte tahmini düşürüldü, iplikçiler stok peşinde.', tone: 'kotu', weight: 0.6, jump: { pamuk: 0.15, dokuma: -0.06 }, impact: { days: 40, sectors: { tekstil: 0.95 } } },
  { id: 'euro_kriz', title: 'Avrupa’da bütçe krizi', body: 'Euro geriledi, ihracatçı siparişlerini erteliyor.', tone: 'kotu', weight: 0.6, rumor: 'Bir Avrupa ülkesinin borcunu ödeyemeyeceği konuşuluyor', jump: { eur: -0.045, dunya: -0.04, altin: 0.015, dokuma: -0.04 }, impact: { days: 50, exportDemand: 0.92 } },
  { id: 'euro_guc', title: 'Avrupa sanayisi toparlanıyor', body: 'Siparişler arttı, euro değer kazandı.', tone: 'iyi', weight: 0.7, jump: { eur: 0.035, dunya: 0.02, dokuma: 0.05, oto: 0.04 }, impact: { days: 50, exportDemand: 1.08 } },
  { id: 'dizi_ihrac', title: 'Türk dizisi dünya listesinde birinci', body: 'Platformlar yeni sezon için şimdiden sıraya girdi.', tone: 'iyi', weight: 0.6, jump: { medya: 0.15, otel: 0.03 }, impact: { days: 50, sectors: { turizm: 1.07 } } },
  { id: 'reklam_dus', title: 'Şirketler reklamı kıstı', body: 'Ekran ve dijital reklam gelirleri düşüyor.', tone: 'kotu', weight: (s) => (s.macro.mood < 0.95 ? 1.2 : 0.3), jump: { medya: -0.12, oyun: -0.05 } },
  { id: 'oyun_milyar', title: 'Yerli oyun stüdyosu milyar dolara satıldı', body: 'Yatırımcı şimdi “sıradaki kim?” diye soruyor.', tone: 'iyi', weight: 0.6, rumor: 'Dev bir oyun şirketinin İstanbul’da alışverişte olduğu söyleniyor', jump: { oyun: 0.18, tekno: 0.05 }, impact: { days: 50, sectors: { yazilim: 1.1 } } },
  { id: 'oyun_yasa', title: 'Oyunlara süre sınırı', body: 'Çocukların oyun süresi ve harcaması sınırlandı.', tone: 'kotu', weight: 0.5, jump: { oyun: -0.15 } },
  { id: 'dolu', title: 'İstanbul’da ceviz büyüklüğünde dolu', body: 'Binlerce araç hasarlı. Sigortacının telefonu susmuyor.', tone: 'kotu', weight: 0.5, jump: { sigorta: -0.09 }, impact: { days: 25, sectors: { otomotiv: 1.06 } } },
  { id: 'market_ceza', title: 'Zincir marketlere fiyat denetimi', body: 'Etiketler tek tek kontrol ediliyor, kâr marjları daralıyor.', tone: 'kotu', weight: 0.6, rumor: 'Marketlere yönelik yeni düzenleme hazırlandığı konuşuluyor', jump: { market: -0.09, besin: -0.03 } },
  { id: 'ruzgar_tesvik', title: 'Yeşil enerjiye alım garantisi', body: 'Devlet, rüzgâr ve güneş elektriğini on yıl sabit fiyattan alacak.', tone: 'iyi', weight: 0.7, rumor: 'Yenilenebilir enerjiye yeni destek konuşuluyor', jump: { ruzgar: 0.14, bakir: 0.02 } },
  { id: 'ruzgarsiz', title: 'Rüzgârsız sonbahar', body: 'Türbinler ağır dönüyor, elektrik üretimi beklentinin altında.', tone: 'kotu', weight: 0.5, jump: { ruzgar: -0.08, dogalgaz: 0.05 } },
  { id: 'halka_arz', title: 'Halka arz çılgınlığı', body: 'Taksiciden berbere herkes hisse konuşuyor. Tecrübeliler tedirgin.', tone: 'notr', weight: goodTimes, jump: { endeks: 0.05, banka: 0.05, tekno: 0.06, oyun: 0.06 }, impact: { days: 20, assets: { endeks: 0.001 } } },
  { id: 'balon', title: 'Teknoloji hisselerinde balon patladı', body: 'Kâr etmeyen şirketlerden kaçış başladı, satış dalgası yayılıyor.', tone: 'kotu', weight: 0.4, rumor: 'Ünlü bir fon yöneticisi teknolojide balon uyarısı yaptı', jump: { tekno: -0.17, cip: -0.2, oyun: -0.13, dunya: -0.07, endeks: -0.04 } },
  { id: 'eth_guncelleme', title: 'Ethereum büyük güncellemeyi geçti', body: 'İşlem ücretleri düştü, geliştiriciler geri dönüyor.', tone: 'iyi', weight: 0.6, jump: { eth: 0.17, btc: 0.03 } },
  { id: 'saglik_turizm', title: 'Sağlık turizminde patlama', body: 'Diş, göz ve saç ekimi için gelenler otelleri de dolduruyor.', tone: 'iyi', weight: 0.7, rumor: 'Sağlık turizmine yeni teşvik hazırlandığı söyleniyor', jump: { hastane: 0.12, havayolu: 0.03, otel: 0.03 }, impact: { days: 70, sectors: { saglik: 1.2, turizm: 1.06 } } },
  { id: 'hekim_acigi', title: 'Hastaneler hekim bulamıyor', body: 'Genç doktorlar yurt dışına gidiyor, randevular aylar sonraya veriliyor.', tone: 'kotu', weight: 0.6, jump: { hastane: -0.09 }, impact: { days: 50, sectors: { saglik: 0.86 } } },
  { id: 'saglik_odeme', title: 'Devlet özel hastane ödemelerini artırdı', body: 'Anlaşmalı hastanelerin eline geçen tutar yükseldi.', tone: 'iyi', weight: 0.6, rumor: 'Özel hastane ödemelerine zam beklentisi var', jump: { hastane: 0.1, ilac: 0.03 }, impact: { days: 60, sectors: { saglik: 1.14 } } },
  { id: 'grip', title: 'Grip salgını erken başladı', body: 'Bekleme salonları dolu, ofisler yarı boş.', tone: 'notr', weight: (s) => ([0, 1, 2, 10, 11].includes(Math.floor((s.day % 360) / 30)) ? 0.9 : 0), jump: { ilac: 0.05, hastane: 0.05 }, impact: { days: 35, sectors: { saglik: 1.2, restoran: 0.95 } } },
  { id: 'batarya', title: 'Batarya devi fabrika kuruyor', body: 'Dünyadaki lityumun onda birini tek başına alacak.', tone: 'iyi', weight: 0.6, rumor: 'Büyük bir batarya yatırımı konuşuluyor', jump: { lityum: 0.18, oto: 0.04, bakir: 0.02 }, impact: { days: 35, assets: { lityum: 0.003 } } },
  { id: 'lityum_bol', title: 'Çölde dev lityum yatağı bulundu', body: 'Alıcılar sözleşme imzalamak için bekliyor; fiyat geriledi.', tone: 'notr', weight: 0.6, jump: { lityum: -0.17, oto: 0.03 }, impact: { days: 35, assets: { lityum: -0.0025 } } },
  { id: 'roket_firlatma', title: 'Yerli uydu yörüngede', body: 'Fırlatma canlı yayında izlendi; siparişler gelmeye başladı.', tone: 'iyi', weight: 0.5, rumor: 'Göksel Uzay’ın fırlatmaya hazırlandığı söyleniyor', jump: { uzay: 0.24, savunma: 0.04, telekom: 0.03 } },
  { id: 'roket_kaza', title: 'Roket fırlatmada infilak etti', body: 'Can kaybı yok ama üç yıllık emek denize düştü.', tone: 'kotu', weight: 0.4, jump: { uzay: -0.28, sigorta: -0.03 } },
  { id: 'sicak_dalga', title: 'Sıcaklık rekoru kırıldı', body: 'Marketlerde su ve ayran rafları boş.', tone: 'notr', weight: (s) => ([5, 6, 7].includes(Math.floor((s.day % 360) / 30)) ? 0.9 : 0), jump: { icecek: 0.09, enerji: 0.03 }, impact: { days: 25, sectors: { yapi: 0.93, turizm: 1.05 } } },
  { id: 'kurye_yasa', title: 'Kuryelere yeni çalışma kuralları', body: 'Sigorta ve mola zorunluluğu dağıtım maliyetini artırıyor.', tone: 'kotu', weight: 0.5, rumor: 'Kuryeler için yeni yasa hazırlanıyor', jump: { kurye: -0.13 }, impact: { days: 40, sectors: { lojistik: 0.95 } } },
  { id: 'sterlin_faiz', title: 'İngiltere sürpriz faiz artırdı', body: 'Sterlin toparlandı, Londra borsası geriledi.', tone: 'notr', weight: 0.6, jump: { gbp: 0.03, dunya: -0.01 } },
  { id: 'coin_moda', title: 'Küçük coin çılgınlığı', body: 'Berberden bakkala herkes coin konuşuyor. Tecrübeliler sessizce satıyor.', tone: 'notr', weight: goodTimes, jump: { pati: 0.35, simit: 0.3, roket: 0.35, dedem: 0.3, uzayli: 0.4, baklava: 0.3, kedi: 0.35, sol: 0.06 } },
  { id: 'coin_denetim', title: 'Şaka coinlerine denetim', body: 'Reklamı yapılan coinler için kurucular ifadeye çağrıldı.', tone: 'kotu', weight: 0.8, jump: { pati: -0.45, simit: -0.4, roket: -0.45, dedem: -0.4, uzayli: -0.5, baklava: -0.4, kedi: -0.45 } },
];

/** Dünya olaylarının sonradan eklenen yatırım araçlarına yansıması */
/** Bakır zararına çıkarılmaz: fiyat çok düşünce madenler üretimi kısar (`stepEconomy` tetikler, rastgele havuzda değildir) */
export const MINE_CUT: WorldEvent = { id: 'maden_kis', title: 'Bakır madenleri üretimi kıstı', body: 'Bu fiyata çıkarmak kurtarmıyor. Büyük madenler ocak kapattı, bakır toparlanıyor.', tone: 'iyi', weight: 0, jump: { bakir: 0.07 }, impact: { days: 30, assets: { bakir: 0.0015 } } };
export const MINE_CUT_AT = 0.8;

export const RIPPLES: Record<string, Partial<Record<AssetId, number>>> = {
  opec_kis: { kurye: -0.03, dogalgaz: 0.04, ruzgar: 0.03, denizci: -0.02 }, opec_art: { dogalgaz: -0.03, denizci: 0.02 },
  korfez_gerilim: { kurye: -0.04, savunma: 0.08, denizci: 0.06, dogalgaz: 0.12, otel: -0.07 }, baris: { savunma: -0.06, dogalgaz: -0.06, otel: 0.05, dunya: 0.02 },
  altin_talep: { maden: 0.07 }, altin_dus: { maden: -0.08 },
  fed_artis: { gbp: -0.02, uzay: -0.05, eur: -0.02, eth: -0.1, dunya: -0.03, cip: -0.05, tahvil: -0.015 }, fed_indirim: { gbp: 0.015, uzay: 0.05, eur: 0.015, eth: 0.09, dunya: 0.03, cip: 0.05, tahvil: 0.015 },
  kur_soku: { tahvil: -0.05, dokuma: 0.05, denizci: 0.05, maden: 0.05, cimento: -0.05, sigorta: -0.05 },
  kripto_cok: { eth: -0.32 }, kripto_ralli: { eth: 0.2 }, kripto_yasa: { eth: -0.16 },
  kuraklik: { pamuk: 0.08, besin: -0.05 }, bereket: { pamuk: -0.06, besin: 0.05 },
  kanal: { denizci: 0.11, oto: -0.04 }, cip: { cip: 0.17, oto: -0.08 },
  konut: { cimento: 0.09, celik: 0.04 }, kentsel: { cimento: 0.11, celik: 0.05 }, otv: { oto: 0.12 }, elektrikli: { lityum: 0.1, oto: 0.05, ruzgar: 0.03 },
  moda: { dokuma: 0.08, medya: 0.08 }, ucuz_ithal: { dokuma: -0.1 }, gumruk: { celik: -0.07, dokuma: -0.04 }, fuar: { dokuma: 0.05 },
  salgin: { hastane: 0.1, kurye: 0.14, ilac: 0.17, otel: -0.26, oyun: 0.13, market: 0.08, telekom: 0.05, oto: -0.12, sigorta: -0.08, dunya: -0.1 },
  banka_krizi: { sigorta: -0.08, gyo: -0.06, tahvil: -0.02 }, asgari: { market: 0.06, besin: 0.03 },
  lityum: { lityum: 0.12, oto: 0.05, cip: 0.05, maden: 0.04 }, maden_grev: { maden: 0.05 },
  cin_yavas: { celik: -0.09, denizci: -0.05, dunya: -0.03 }, cin_paket: { celik: 0.09, denizci: 0.05, dunya: 0.03 },
  gumus_panel: { ruzgar: 0.06 }, turizm: { otel: 0.1, icecek: 0.04 }, vize: { otel: 0.09 }, orman: { otel: -0.09, sigorta: -0.05 },
  kis: { dogalgaz: 0.17, cimento: -0.04 }, organik: { besin: 0.05 }, yemek_karti: { besin: 0.03 },
  not_artis: { tahvil: 0.03, sigorta: 0.05, telekom: 0.04 }, not_dusus: { tahvil: -0.03, sigorta: -0.05, cimento: -0.04 },
  yapay_zeka: { uzay: 0.05, cip: 0.13, telekom: 0.04 }, veri_yasasi: { oyun: -0.04, medya: -0.03 }, eticaret: { telekom: 0.03, kurye: 0.1 },
};
