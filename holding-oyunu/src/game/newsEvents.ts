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
  { id: 'korfez_gerilim', title: 'Boğazda tanker gerilimi', body: 'Tanker geçişleri aksıyor. Petrol ve altın sert yükseldi, nakliye sigortası katlandı.', tone: 'kotu', weight: 0.5, jump: { petrol: 0.17, altin: 0.035, endeks: -0.04, havayolu: -0.09, btc: -0.05 }, impact: { days: 30, shipping: 1.5, assets: { petrol: 0.003 } } },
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
  { id: 'otv', title: 'Otomobilde vergi indirimi', body: 'Bayilerde kuyruk var; yan sanayi vardiya ekliyor.', tone: 'iyi', weight: 0.6, impact: { days: 60, sectors: { otomotiv: 1.22 } } },
  { id: 'moda', title: 'Türk dizileri modayı belirliyor', body: 'Yerli tasarım ve kozmetik sosyal medyada yükselişte.', tone: 'iyi', weight: 0.7, impact: { days: 60, sectors: { tekstil: 1.17, kozmetik: 1.2 }, exportDemand: 1.06 } },
  { id: 'ucuz_ithal', title: 'Ucuz ithal ürün akını', body: 'E-ticaret siteleri düşük fiyatlı ürünle doldu, yerli üretici zorda.', tone: 'kotu', weight: 0.7, impact: { days: 60, sectors: { tekstil: 0.84, elektronik: 0.88, kozmetik: 0.9 } } },
  { id: 'salgin', title: 'Yeni salgın dalgası', body: 'Sokaklar boşaldı. Gıda dayanıklı, diğer her şey yavaşladı.', tone: 'kotu', weight: 0.15, jump: { petrol: -0.18, altin: 0.05, havayolu: -0.22, endeks: -0.09 }, impact: { days: 90, allDemand: 0.82, exportDemand: 0.75, sectors: { gida: 1.22, tarim: 1.18 }, shipping: 1.3 } },
  { id: 'banka_krizi', title: 'Boğaz Bankası’nda likidite sıkıntısı', body: 'Mevduat sahipleri şubelere koştu. Hisse tavan üstü satış gördü.', tone: 'kotu', weight: crisisOnly, rumor: 'Bir bankanın batık kredilerinin saklandığı iddia ediliyor', jump: { banka: -0.35, endeks: -0.05, altin: 0.015 } },
  { id: 'tekno_soz', title: 'Göktürk Teknoloji’den dev savunma sözleşmesi', body: 'Şirket on yıllık anlaşma imzaladı.', tone: 'iyi', weight: 0.6, rumor: 'Göktürk Teknoloji’nin büyük bir ihaleyi kazandığı konuşuluyor', jump: { tekno: 0.2 } },
  { id: 'tekno_skandal', title: 'Göktürk Teknoloji’de bilanço skandalı', body: 'Denetçi raporu şişirilmiş gelirleri ortaya çıkardı.', tone: 'kotu', weight: 0.45, rumor: 'Göktürk Teknoloji’nin bilançosu hakkında soru işaretleri var', jump: { tekno: -0.33 } },
  { id: 'asgari', title: 'Asgari ücrete ara zam', body: 'Hane geliri arttı, tüketim canlandı; enflasyon beklentisi de yükseldi.', tone: 'notr', weight: 0.5, inflation: 0.012, impact: { days: 45, allDemand: 1.05 } },
  { id: 'gumruk', title: 'Avrupa’da yeşil sınır vergisi tartışması', body: 'İhracatçılar siparişlerin yavaşladığını söylüyor.', tone: 'kotu', weight: 0.6, impact: { days: 50, exportDemand: 0.86 } },
  { id: 'fuar', title: 'İstanbul fuarında rekor alıcı', body: 'Yabancı alım heyetleri Türk üreticilerle masaya oturdu.', tone: 'iyi', weight: 0.8, impact: { days: 50, exportDemand: 1.16 } },
];
