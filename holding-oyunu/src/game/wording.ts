import { CAMPAIGNS, type Campaign, UPGRADES } from './data';
import type { CampaignId, SectorId, UpgradeId } from './types';

/*
 * Aynı hamlenin her sektördeki karşılığı. Sayısal etki data.ts'tedir; burada yalnız dil vardır.
 * Metindeki gün ve yüzdeler data.ts ile aynı olmalı, sektor-dili.test.ts denetler.
 */

type Text = { name: string; desc: string; icon?: string };
type Lines = [title: string, body: string, button: string, done: string];

interface Wording {
  campaigns: Record<CampaignId, Text>;
  /** Satış yerini büyütmenin karşılığı */
  bigger: string;
  /** Şubenin bu işte ne yaptığı */
  branch: string;
  /** Yenilik azalınca: uyarı, açıklama, düğme, yenilenince haber */
  renew: Lines;
  /** Bakım yapılınca söylenen */
  maintained: string;
  capacity: string;
  automation: string;
  /** Sahnenin altındaki açıklama */
  scene: string;
}

export const WORDING: Record<SectorId, Wording> = {
  gida: {
    campaigns: {
      indirim: { name: 'Kolide indirim', desc: '7 gün bütün kolilerde %15 indirim. Fırın boş duruyorsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Vitrin ve tabela yenileme', desc: 'Işıklı vitrin ve taze ekmek kokusu 30 gün boyunca yoldan geçeni içeri çeker.' },
      influencer: { name: 'Yemek sayfasında tanıtım', desc: 'Sevilen bir tarifçi ürünlerini dener: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Mahalle kartı', desc: '60 gün düzenli alana %3 indirim; bakkal da komşu da siparişi senden verir.' },
      uzunmesai: { name: 'Gece fırını', desc: '20 gün gece de pişirilir: satış artar ama ekip uykusuz kalır.' },
    },
    bigger: 'Geniş fırında daha çok tezgâh ve kasa olur, sıra kısalır; kirası ve personeli de artar.',
    branch: 'Her şube yeni bir mahalleye taze ürün satar.',
    renew: ['Tezgâh hep aynı', 'Aylardır aynı çeşidi gören müşteri başka fırına kayar.', 'Yeni çeşit çıkar', 'Yeni çeşitler tezgâhta. Müşterinin iştahı açıldı.'],
    maintained: 'Bakım tamam: fırınlar ve hamur makineleri yeni gibi.',
    capacity: 'Yeni fırın ve hamur makineleri', automation: 'Paketleme robotları',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  tekstil: {
    campaigns: {
      indirim: { name: 'Sezon indirimi', desc: '7 gün bütün parçalarda %15 indirim. Dikişhane boşsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Yeni vitrin', desc: 'Yeni mankenler ve kombinler 30 gün boyunca geçeni mağazaya sokar.' },
      influencer: { name: 'Moda fenomeniyle çekim', desc: 'Tanınan bir yüz koleksiyonunu giyer: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Gardırop kartı', desc: '60 gün kart sahibine %3 indirim; bir gömlek alan ceketi de senden alır.' },
      uzunmesai: { name: 'Akşam vardiyası', desc: '20 gün makineler akşam da diker: sipariş yetişir ama ekip yorulur.' },
    },
    bigger: 'Geniş mağazada daha çok askı ve deneme kabini olur; kirası ve personeli de artar.',
    branch: 'Her şube koleksiyonunu yeni bir semtte satar.',
    renew: ['Koleksiyon eskidi', 'Geçen sezonun modelini gören müşteri bakıp çıkar.', 'Yeni koleksiyon', 'Yeni koleksiyon askıda. Mağaza yeniden hareketli.'],
    maintained: 'Bakım tamam: dikiş ve kesim makineleri yağlandı.',
    capacity: 'Yeni dikiş ve kesim makineleri', automation: 'Otomatik kesim ve katlama',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  mobilya: {
    campaigns: {
      indirim: { name: 'Çeyiz haftası', desc: '7 gün takımlarda %15 indirim. Atölye boşsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Örnek oda kurulumu', icon: 'sofa', desc: 'Salona döşenmiş örnek odalar kurulur; 30 gün boyunca gezen kendini evinde görür.' },
      influencer: { name: 'Ev dekorasyonu programı', desc: 'Tanınan bir iç mimar evini senin takımlarınla döşer: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Yeni ev paketi', desc: '60 gün ikinci takıma %3 indirim; yatak odası alan salonu da senden döşer.' },
      uzunmesai: { name: 'Akşam vardiyası', desc: '20 gün atölye akşam da çalışır: teslimat hızlanır ama ustalar yorulur.' },
    },
    bigger: 'Geniş salonda daha çok takım sergilenir; kirası ve personeli de artar.',
    branch: 'Her şube takımlarını yeni bir semtte sergiler.',
    renew: ['Modeller eskidi', 'Salonda hep aynı takımı gören çift başka mağazaya bakar.', 'Yeni model çıkar', 'Yeni takımlar salonda. Ziyaretçiler geri geldi.'],
    maintained: 'Bakım tamam: testereler bilendi, presler ayarlandı.',
    capacity: 'Yeni kesim ve pres makineleri', automation: 'Bilgisayarlı kesim ve kaplama',
    scene: 'Sahnedeki ziyaretçiler, günlük satışın küçük bir örneğidir.',
  },
  elektronik: {
    campaigns: {
      indirim: { name: 'Teknoloji günleri', desc: '7 gün cihazlarda %15 indirim. Kapasite boşsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Deneme masaları', icon: 'cellphone', desc: 'Cihazlar kutudan çıkar, isteyen dener; 30 gün boyunca mağaza dolar.' },
      influencer: { name: 'İnceleme videosu', desc: 'Tanınan bir teknoloji kanalı cihazını inceler: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Eskiyi getir', desc: '60 gün eski cihazını getirene %3 indirim; müşteri yenisini yine senden alır.' },
      uzunmesai: { name: 'Akşam montajı', desc: '20 gün montaj ve servis akşam da sürer: satış artar ama ekip yorulur.' },
    },
    bigger: 'Geniş mağazada daha çok cihaz denenir, servis bankosu büyür; kirası ve personeli de artar.',
    branch: 'Her şube yeni bir semtte satış ve teknik servis verir.',
    renew: ['Cihazların eski nesil', 'Geçen yılın modelini gören müşteri rakibin yenisine gider.', 'Yeni model çıkar', 'Yeni nesil cihazlar satışta. Meraklılar kapıda.'],
    maintained: 'Bakım tamam: montaj ve test cihazları ayarlandı.',
    capacity: 'Yeni montaj ve test istasyonları', automation: 'Robot kollu montaj',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  otomotiv: {
    campaigns: {
      indirim: { name: 'Pazarlık haftası', desc: '7 gün araç başına payından %15 vazgeçersin. Elde satılmayan araç varsa kazandırır, yoksa kârı böler.' },
      vitrin: { name: 'Galeri yenileme', icon: 'car-wash', desc: 'Araçlar parlatılır, ışıklar yenilenir; 30 gün boyunca yoldan geçen durup bakar.' },
      influencer: { name: 'Test sürüşü videosu', desc: 'Tanınan bir otomobil kanalı aracını sürer: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Takas ve bakım paketi', desc: '60 gün aracını takasa getirene %3 avantaj; müşteri sonraki aracını da senden alır.' },
      uzunmesai: { name: 'Akşam test sürüşü', desc: '20 gün galeri akşam da açık: işten çıkan gelir ama ekip yorulur.' },
    },
    bigger: 'Geniş galeride daha çok araç sergilenir; kirası ve personeli de artar.',
    branch: 'Her şube araçlarını yeni bir semtte sergiler.',
    renew: ['Araçlar tanıdık geliyor', 'Hep aynı araçları gören alıcı başka galeriye bakar.', 'Araçları yenile', 'Yeni modeller galeride. Alıcılar test sürüşü için sırada.'],
    maintained: 'Bakım tamam: liftler ve ekipman elden geçti.',
    capacity: 'Yeni lift ve montaj istasyonu', automation: 'Kaynak ve boya robotları',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  kozmetik: {
    campaigns: {
      indirim: { name: 'Bakım haftası', desc: '7 gün bütün kutularda %15 indirim. Dolum hattı boşsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Deneme standı', icon: 'bottle-tonic', desc: 'Kokular ve kremler ücretsiz denenir; 30 gün boyunca mağaza dolar.' },
      influencer: { name: 'Makyaj videosu', desc: 'Sevilen bir güzellik uzmanı ürünlerini kullanır: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Güzellik kulübü', desc: '60 gün üyelere %3 indirim ve numune; kremi biten yenisini senden alır.' },
      uzunmesai: { name: 'Akşam dolumu', desc: '20 gün dolum akşam da sürer: satış artar ama ekip yorulur.' },
    },
    bigger: 'Geniş mağazada daha çok deneme bankosu olur; kirası ve personeli de artar.',
    branch: 'Her şube ürünlerini yeni bir semtte denetir ve satar.',
    renew: ['Seri eskidi', 'Yeni koku ve ton arayan müşteri rakibin serisine geçer.', 'Yeni seri çıkar', 'Yeni seri bankoda. Deneyenler alıp çıkıyor.'],
    maintained: 'Bakım tamam: dolum kazanları temizlendi, ayarlandı.',
    capacity: 'Yeni karışım ve dolum kazanları', automation: 'Otomatik dolum ve etiketleme',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  tarim: {
    campaigns: {
      indirim: { name: 'Hasat indirimi', desc: '7 gün kasalarda %15 indirim. Elde ürün kalıyorsa kazandırır, yoksa kârı böler.' },
      vitrin: { name: 'Tezgâh yenileme', icon: 'fruit-cherries', desc: 'Renkli kasalar ve yeni tente 30 gün boyunca pazardan geçeni durdurur.' },
      influencer: { name: 'Tarladan sofraya videosu', desc: 'Sevilen bir aşçı seranı gezer: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Haftalık sebze kasası', desc: '60 gün düzenli alana %3 indirim; manav da lokanta da kasasını senden alır.' },
      uzunmesai: { name: 'Şafak hasadı', desc: '20 gün hasat gün doğmadan başlar: daha çok ürün yetişir ama ekip yorulur.' },
    },
    bigger: 'Geniş tezgâhta daha çok çeşit durur; kirası ve personeli de artar.',
    branch: 'Her şube ürününü yeni bir pazarda satar.',
    renew: ['Çeşit azaldı', 'Hep aynı sebzeyi gören müşteri yan tezgâha geçer.', 'Yeni çeşit ek', 'Yeni çeşitler tezgâhta. Alıcılar geri geldi.'],
    maintained: 'Bakım tamam: sulama ve paketleme makineleri elden geçti.',
    capacity: 'Yeni sera ve paketleme makineleri', automation: 'Akıllı sulama ve ayıklama',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  yapi: {
    campaigns: {
      indirim: { name: 'Usta haftası', desc: '7 gün paletlerde %15 indirim. Fırınlar boşsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Örnek uygulama köşesi', icon: 'wall', desc: 'Döşenmiş örnek zemin ve duvarlar 30 gün boyunca ustayı ve ev sahibini salona çeker.' },
      influencer: { name: 'Ustadan uygulama videosu', desc: 'Tanınan bir usta malzemeni kullanır: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Müteahhit anlaşması', desc: '60 gün düzenli alan şantiyeye %3 indirim; sonraki inşaatın malzemesi de senden gider.' },
      uzunmesai: { name: 'Gece sevkiyatı', desc: '20 gün akşam da yükleme yapılır: şantiyeler beklemez ama ekip yorulur.' },
    },
    bigger: 'Geniş salonda daha çok malzeme sergilenir; kirası ve personeli de artar.',
    branch: 'Her şube yeni bir bölgenin şantiyelerine malzeme verir.',
    renew: ['Desenler eskidi', 'Hep aynı deseni gören usta ve mimar başka firmaya yönelir.', 'Yeni seri çıkar', 'Yeni desenler salonda. Mimarlar numune istiyor.'],
    maintained: 'Bakım tamam: presler ve fırınlar elden geçti.',
    capacity: 'Yeni pres ve fırın', automation: 'Otomatik istif ve paletleme',
    scene: 'Sahnedeki müşteriler, günlük satışın küçük bir örneğidir.',
  },
  lojistik: {
    campaigns: {
      indirim: { name: 'İndirimli gönderi haftası', desc: '7 gün teslimatlarda %15 indirim. Araçlar boş dönüyorsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Araç giydirme', icon: 'truck', desc: 'Araçlara logon ve numaran yazılır; 30 gün boyunca her sefer reklam olur.' },
      influencer: { name: 'Kuryeyle bir gün videosu', desc: 'Tanınan bir isim kuryene eşlik eder: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'E-ticaret anlaşması', icon: 'handshake', desc: '60 gün düzenli gönderene %3 indirim; internetten satış yapanlar kargosunu hep sana verir.' },
      uzunmesai: { name: 'Gece dağıtımı', desc: '20 gün teslimat akşam da sürer: daha çok paket gider ama ekip yorulur.' },
    },
    bigger: 'Geniş garajda daha çok paket ve araç beklemeden yüklenir; kirası ve personeli de artar.',
    branch: 'Her şube yeni bir bölgeden paket toplar ve dağıtır.',
    renew: ['Hizmetin geride kaldı', 'Canlı takip ve aynı gün teslimat arayan gönderici rakibe geçer.', 'Hizmeti yenile', 'Yeni takip sistemi ve teslimat seçenekleri açıldı.'],
    maintained: 'Bakım tamam: araçlar servisten çıktı, lastikler yenilendi.',
    capacity: 'Yeni araç ve yükleme rampası', automation: 'Paket ayırma bandı ve rota planlama',
    scene: 'Sahnedeki göndericiler, günlük işin küçük bir örneğidir.',
  },
  turizm: {
    campaigns: {
      indirim: { name: 'Erken rezervasyon', desc: '7 gün odalarda %15 indirim. Boş oda varsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Lobi ve bahçe yenileme', icon: 'flower', desc: 'Yenilenen giriş ve fotoğraflar 30 gün boyunca daha çok rezervasyon getirir.' },
      influencer: { name: 'Gezgin ağırlama', desc: 'Tanınan bir gezgin konaklar ve anlatır: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Sadık misafir kartı', desc: '60 gün eski misafire %3 indirim; memnun kalan gelecek tatilde yine gelir.' },
      uzunmesai: { name: 'Gece resepsiyonu', desc: '20 gün gece de giriş yapılır: geç gelen misafir kaçmaz ama ekip yorulur.' },
    },
    bigger: 'Geniş resepsiyonda misafir beklemeden yerleşir; kirası ve personeli de artar.',
    branch: 'Her şube başka bir semtte oda satar.',
    renew: ['Otel eskidi', 'Hep aynı odayı ve kahvaltıyı gören misafir başka otele gider.', 'Hizmeti yenile', 'Odalar ve kahvaltı yenilendi. Yorumlar güzelleşti.'],
    maintained: 'Bakım tamam: tesisat, klima ve odalar elden geçti.',
    capacity: 'Yeni oda ve yatak', automation: 'Kartsız giriş ve otomatik çamaşırhane',
    scene: 'Sahnedeki misafirler, günlük konaklamanın küçük bir örneğidir.',
  },
  restoran: {
    campaigns: {
      indirim: { name: 'Lezzet haftası', desc: '7 gün menüde %15 indirim. Masalar boşsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Salon ve menü yenileme', icon: 'silverware-fork-knife', desc: 'Yeni ışık, tabela ve menü 30 gün boyunca yoldan geçeni masaya oturtur.' },
      influencer: { name: 'Lezzet avcısı ziyareti', desc: 'Tanınan bir yemek yorumcusu masana oturur: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Müdavim kartı', desc: '60 gün sık gelene %3 indirim; öğle yemeğine gelen akşam ailesini getirir.' },
      uzunmesai: { name: 'Gece servisi', desc: '20 gün mutfak geç kapanır: gece acıkan gelir ama ekip yorulur.' },
    },
    bigger: 'Geniş salonda daha çok masa olur; kirası ve personeli de artar.',
    branch: 'Her şube yeni bir semtte masa açar.',
    renew: ['Menü hep aynı', 'Aynı menüyü ezberleyen müşteri başka lezzet arar.', 'Menüyü yenile', 'Yeni menü masalarda. Müdavimler tadına bakmaya geldi.'],
    maintained: 'Bakım tamam: ocaklar, davlumbaz ve dolaplar elden geçti.',
    capacity: 'Yeni ocak ve masa', automation: 'Tabletle sipariş ve otomatik bulaşıkhane',
    scene: 'Sahnedeki müşteriler, günlük servisin küçük bir örneğidir.',
  },
  yazilim: {
    campaigns: {
      indirim: { name: 'Lisans indirimi', desc: '7 gün yeni lisanslarda %15 indirim. Ekibin yeni müşteriye vakti varsa kazandırır, yoksa kârı böler.' },
      vitrin: { name: 'Site ve arayüz yenileme', icon: 'web', desc: 'Yeni tanıtım sitesi ve ücretsiz deneme 30 gün boyunca daha çok kayıt getirir.' },
      influencer: { name: 'Teknoloji kanalında tanıtım', desc: 'Tanınan bir yayıncı uygulamanı canlı dener: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Yıllık abonelik', icon: 'autorenew', desc: '60 gün yıllık plana geçene %3 indirim; abone rakibe geçmez, lisansını yeniler.' },
      uzunmesai: { name: 'Kod maratonu', icon: 'code-braces', desc: '20 gün akşam da kod yazılır ve destek verilir: satış artar ama ekip yorulur.' },
    },
    bigger: 'Geniş ofise daha çok ekip sığar, daha çok müşteriye tanıtım yapılır; kirası ve personeli de artar.',
    branch: 'Her şube başka bir şehirdeki şirketlere yazılım satar ve destek verir.',
    renew: ['Uygulama güncel değil', 'Aylardır güncelleme almayan kullanıcı rakip uygulamayı dener.', 'Yeni sürüm çıkar', 'Yeni sürüm yayında. Kullanıcılar yeni özellikleri deniyor.'],
    maintained: 'Bakım tamam: sunucular güncellendi, hatalar temizlendi.',
    capacity: 'Yeni sunucu ve geliştirici masası', automation: 'Otomatik test ve destek robotu',
    scene: 'Ofise gelenler tanıtım isteyen müşterilerdir; günlük satışın küçük bir örneğini gösterir.',
  },
  saglik: {
    campaigns: {
      indirim: { name: 'Genel muayene haftası', desc: '7 gün muayene ve tahlilde %15 indirim. Hekimlerin vakti varsa kazandırır, doluysa kârı böler.' },
      vitrin: { name: 'Bekleme salonu yenileme', icon: 'sofa', desc: 'Yeni tabela, ferah salon ve internetten randevu 30 gün boyunca daha çok hasta getirir.' },
      influencer: { name: 'Hekim televizyonda', desc: 'Başhekimin sabah programında soru yanıtlar: 14 gün yoğun ilgi, kalıcı biraz marka gücü.' },
      sadakat: { name: 'Aile sağlığı üyeliği', icon: 'account-group', desc: '60 gün üye ailelere %3 indirim; hasta kontrolünü başka hastaneye götürmez.' },
      uzunmesai: { name: 'Gece polikliniği', desc: '20 gün akşam da hasta bakılır: gelir artar ama ekip yorulur.' },
    },
    bigger: 'Geniş binaya daha çok muayene odası ve bekleme yeri sığar; kirası ve personeli de artar.',
    branch: 'Her şube başka bir ilçede hasta kabul eder.',
    renew: ['Cihazlar eskidi', 'Aylardır yenilenmeyen hizmeti gören hasta yeni açılan hastaneye gider.', 'Yeni bölüm aç', 'Yeni bölüm hasta kabulüne başladı. Randevular doluyor.'],
    maintained: 'Bakım tamam: cihazlar ayarlandı, odalar dezenfekte edildi.',
    capacity: 'Yeni muayene odası ve cihaz', automation: 'Tahlil robotu ve dijital hasta kaydı',
    scene: 'Bekleme salonundaki hastalar, günlük muayenenin küçük bir örneğidir.',
  },
};

export const campaignOf = (sector: SectorId, id: CampaignId): Campaign => ({ ...CAMPAIGNS[id], ...WORDING[sector].campaigns[id] });

/** Geliştirmenin etkisi ortak, ne satın alındığı sektöre özeldir */
export const upgradeDesc = (sector: SectorId, id: UpgradeId) => {
  const what = id === 'makine' ? WORDING[sector].capacity : id === 'otomasyon' ? WORDING[sector].automation : null;
  return what ? `${what}. ${UPGRADES[id].desc}` : UPGRADES[id].desc;
};
