/**
 * Bakım rehberleri (Solunum, Beslenme, İlaç, Cihaz, Psikososyal modülleri).
 * TASLAK İÇERİK — klinik ekip onayı gerekir. Bkz. ./meta.ts
 */
import type { Guide } from './types';

export const GUIDES: Guide[] = [
  // =========================================================================
  // SOLUNUM MODÜLÜ
  // =========================================================================
  {
    id: 'trakeostomi-bakimi',
    module: 'solunum',
    title: 'Trakeostomi bakımı',
    summary: 'Günlük stoma temizliği, bağ kontrolü ve gazlı bez değişimi.',
    icon: 'medical',
    relevantFor: ['trakeostomi'],
    prepare: [
      'Ellerinizi yıkayın, eldiven giyin',
      'Steril serum fizyolojik, pamuklu çubuk, yarıklı trakeostomi gazlı bezi',
      'Yedek bağ, yedek kanül (aynı ve bir küçük boy) yanınızda',
      'Aspiratör çalışır ve hazır',
    ],
    steps: [
      { title: 'Pozisyon', text: 'Çocuğu sırtüstü, omuz altına küçük bir rulo havlu koyarak boynu hafif geriye uzatın.' },
      { title: 'Gerekirse aspirasyon', text: 'Bakıma başlamadan önce sekresyon varsa aspire edin.' },
      { title: 'Eski gazlı bezi çıkarın', text: 'Kirli bezi nazikçe çıkarın; rengini, kokusunu ve miktarını not edin.' },
      {
        title: 'Stoma çevresini temizleyin',
        text: 'Serum fizyolojikli pamuklu çubukla stomadan dışa doğru, her silişte yeni çubuk kullanarak temizleyin. Kurulayın.',
      },
      { title: 'Cildi kontrol edin', text: 'Kızarıklık, akıntı, granülasyon dokusu, yara veya kanama olup olmadığına bakın.' },
      { title: 'Yeni gazlı bez', text: 'Yarıklı bezi kanülün altına yerleştirin. Normal gazlı bezi kesip kullanmayın (lif solunum yoluna kaçabilir).' },
      {
        title: 'Bağ kontrolü / değişimi',
        text: 'Bağ değişimi iki kişiyle yapılır: biri kanülü sabit tutar. Bağ ile boyun arasına bir parmak sığmalıdır.',
        warning: 'Bağ değiştirirken kanülü asla bırakmayın.',
      },
    ],
    redFlags: [
      'Stomada kanama, yoğun kızarıklık veya kötü kokulu akıntı',
      'Kanül çevresinde ciltte yara/açılma',
      'Kanülün kısalmış/öne çıkmış görünmesi',
    ],
    skillChecklist: [
      'Malzemeleri eksiksiz hazırladım',
      'Yedek kanül ve aspiratör yanımdaydı',
      'Temizliği içten dışa doğru yaptım',
      'Bağ değişimini iki kişi yaptık',
      'Bağ gerginliğini bir parmak kuralıyla kontrol ettim',
    ],
    quizId: 'trakeostomi',
  },
  {
    id: 'aspirasyon',
    module: 'solunum',
    title: 'Aspirasyon ne zaman ve nasıl yapılır?',
    summary: 'Aspirasyon gerektiren belirtiler, güvenli derinlik ve basınç.',
    icon: 'water',
    relevantFor: ['trakeostomi'],
    prepare: ['Doğru boy aspirasyon kateteri', 'Aspiratör (basınç ekibinizin önerdiği aralıkta)', 'Steril su/serum', 'Eldiven'],
    steps: [
      {
        title: 'Ne zaman?',
        text: 'Hırıltılı/gürültülü solunum, kanülde görülen sekresyon, öksürük, huzursuzluk, satürasyon düşmesi, solunum sayısı artışı veya ventilatör yüksek basınç alarmı.',
      },
      { title: 'Derinliği belirleyin', text: 'Kateteri yalnızca kanül uzunluğu kadar (+ekibinizin önerdiği birkaç mm) ilerletin. Derin aspirasyon dokuyu zedeler.' },
      { title: 'Aspire edin', text: 'Kateteri vakum uygulamadan ilerletin; geri çekerken döndürerek aspire edin.', warning: 'Her deneme 5–10 saniyeyi geçmemelidir.' },
      { title: 'Dinlendirin', text: 'Denemeler arasında çocuğun soluklanmasına ve satürasyonun toparlanmasına izin verin. Gerekirse oksijen verin.' },
      { title: 'Kaydedin', text: 'Sekresyonun rengi, kıvamı ve miktarını “Günlük İzlem”e kaydedin.' },
    ],
    redFlags: [
      'Kateter ilerlemiyorsa → trakeostomi tıkanması olabilir (Acil Durum)',
      'Sekresyonda taze kan',
      'Aspirasyona rağmen satürasyon düzelmiyor',
      'Aspirasyon ihtiyacı olağandan belirgin fazla',
    ],
    quizId: 'trakeostomi',
  },
  {
    id: 'kanul-degisimi',
    module: 'solunum',
    title: 'İç kanül / kanül değişim adımları',
    summary: 'Planlı kanül değişimi ve iç kanül temizliği.',
    icon: 'swap-horizontal',
    relevantFor: ['trakeostomi'],
    prepare: [
      'Yeni kanül (obtüratör takılı, kafı varsa kontrol edilmiş)',
      'Bir küçük boy yedek kanül',
      'Suda çözünen kayganlaştırıcı, makas, yeni bağ, gazlı bez',
      'Aspiratör ve gerekiyorsa oksijen hazır',
      'Mümkünse iki kişi',
    ],
    steps: [
      { title: 'Beslenmeden önce', text: 'Değişimi beslenmeden önce ya da beslenmeden en az 1–2 saat sonra yapın (kusma riski).' },
      { title: 'Pozisyon', text: 'Omuz altına rulo koyarak boynu hafif uzatın.' },
      { title: 'Kafı söndürün', text: 'Kaflı kanülde kafı enjektörle tamamen söndürün.' },
      { title: 'Eski kanülü çıkarın', text: 'Bağı kesin, kanülü trakeanın eğimini izleyerek dışarı ve aşağı doğru çıkarın.' },
      {
        title: 'Yeni kanülü takın',
        text: 'Obtüratörlü yeni kanülü eğimini izleyerek yerleştirin, obtüratörü HEMEN çıkarın.',
        warning: 'Obtüratör içerdeyken çocuk nefes alamaz.',
      },
      { title: 'Kontrol', text: 'Göğüs hareketine, hava akımına ve satürasyona bakın. Bağı bağlayın, kafı ekibinizin dediği kadar şişirin.' },
      { title: 'İç kanül', text: 'İç kanüllü modellerde iç kanülü günlük en az bir kez, gerektikçe daha sık temizleyin veya değiştirin.' },
    ],
    redFlags: ['Kanül girmiyorsa bir küçük boyu deneyin; o da girmezse 112 ve Acil Durum › Kanül çıkması'],
    quizId: 'trakeostomi',
  },
  {
    id: 'ventilator-ekrani',
    module: 'cihaz',
    title: 'Ventilatör / BiPAP temel ekran açıklamaları',
    summary: 'Basınç, hacim, solunum sayısı, FiO₂ ve kaçak değerleri ne anlama gelir?',
    icon: 'pulse',
    relevantFor: ['homevent', 'bipap', 'cpap'],
    steps: [
      { title: 'Ayarlar sizin değil, ekibinizin', text: 'Cihaz ayarlarını değiştirmeyin. Ekran yalnızca okunur; değerler “Profil”de kayıtlı ayarlarla karşılaştırılır.' },
      { title: 'PIP / IPAP', text: 'Soluk verirken ulaşılan en yüksek basınç. Artış: sekresyon, bükülmüş devre, bronkospazm olabilir.' },
      { title: 'PEEP / EPAP', text: 'Nefes verme sonunda akciğerde kalan basınç. Akciğerlerin kapanmasını önler.' },
      { title: 'Vt (tidal hacim)', text: 'Her solukta verilen hava miktarı. Düşüş: kaçak veya tıkanma olabilir.' },
      { title: 'f (solunum sayısı)', text: 'Dakikadaki toplam soluk. Olağandan fazlası çocuğun zorlandığını gösterebilir.' },
      { title: 'Kaçak (leak)', text: 'Maske veya kanül çevresinden kaçan hava. Ani artış: maske kaymış ya da devre ayrılmış olabilir.' },
      { title: 'FiO₂ / O₂ girişi', text: 'Devreye eklenen oksijen. Akış hızını yalnızca reçetelenen değere ayarlayın.' },
    ],
    redFlags: ['Ekranda olağan dışı değerlerle birlikte çocukta solunum sıkıntısı → Acil Durum › Solunum cihazı alarmı'],
  },
  {
    id: 'alarmlar',
    module: 'cihaz',
    title: 'Alarm türleri ve anlamları',
    summary: 'Yüksek basınç, düşük basınç/bağlantı kopması, güç ve apne alarmları.',
    icon: 'notifications',
    relevantFor: ['homevent', 'bipap', 'cpap'],
    steps: [
      { title: 'Önce çocuğa bakın', text: 'Alarm çaldığında önce çocuğun rengine, göğüs hareketine ve satürasyona bakın; sonra cihaza.' },
      { title: 'Yüksek basınç', text: 'Sekresyon, tıkanma, bükülmüş devre, öksürük veya çocuğun cihazla “kavgası”. → Aspirasyon, devreyi düzeltin.' },
      { title: 'Düşük basınç / bağlantı kopması', text: 'Devre ayrılmış, kanül çıkmış veya büyük kaçak var. → Tüm bağlantıları çocuğa doğru kontrol edin.' },
      { title: 'Güç / batarya', text: 'Elektrik kesildi ya da batarya azaldı. → Elektrik kesintisi planını uygulayın.' },
      { title: 'Apne / düşük dakika ventilasyonu', text: 'Çocuk yeterli nefes almıyor. → Uyarın, gerekirse ambu ile solutun, 112.' },
      { title: 'Alarmı asla kalıcı susturmayın', text: 'Sesi kısmak ya da alarmı kapatmak tehlikelidir. Sebebi bulunamıyorsa çocuğu ambu ile solutun ve yardım çağırın.' },
    ],
    redFlags: ['Sebebini bulamadığınız ve çocukta sıkıntı olan her alarm → ambu ile solutun, 112'],
    quizId: 'cihaz',
  },
  {
    id: 'oksijen',
    module: 'solunum',
    title: 'Oksijen akış hızı ve güvenli kullanım',
    summary: 'Reçetelenen akış, tüp/konsantratör güvenliği, yangın riski.',
    icon: 'flame',
    relevantFor: ['oksijen'],
    steps: [
      { title: 'Akış hızı', text: 'Akışı yalnızca reçetelenen L/dk değerine ayarlayın. Değişiklik için ekibinize danışın.' },
      { title: 'Ateşten uzak', text: 'Oksijen kaynağını açık alev, soba, ocak ve sigaradan en az 2–3 metre uzak tutun. Evde sigara içilmemelidir.' },
      { title: 'Yağlı ürün yok', text: 'Yüz ve burunda vazelin gibi yağ bazlı ürün kullanmayın; su bazlı ürün tercih edin.' },
      { title: 'Tüp güvenliği', text: 'Tüpleri dik ve sabitlenmiş tutun, güneşten ve ısıdan koruyun. Doluluğu “Malzeme ve Cihaz Kontrolü”nden takip edin.' },
      { title: 'Konsantratör', text: 'Havalandırma deliklerini kapatmayın, filtreyi düzenli temizleyin. Elektrik kesintisi için dolu yedek tüp bulundurun.' },
    ],
    redFlags: ['Reçetelenen akışta satürasyon olağan değerine çıkmıyorsa ekibinizi arayın'],
  },
  {
    id: 'pulse-oksimetre',
    module: 'solunum',
    title: 'Pulse oksimetre okuma rehberi',
    summary: 'Doğru ölçüm, yanlış alarm nedenleri, değeri yorumlama.',
    icon: 'finger-print',
    relevantFor: ['trakeostomi', 'homevent', 'bipap', 'oksijen'],
    steps: [
      { title: 'Probu yerleştirin', text: 'Bebeklerde ayak, büyük çocuklarda parmak. Probu ışık kaynağı ve algılayıcı karşı karşıya gelecek şekilde takın.' },
      { title: 'Dalga formunu kontrol edin', text: 'Düzenli bir dalga/nabız sinyali yoksa ölçüm güvenilir değildir.' },
      { title: 'Yanlış düşük değer nedenleri', text: 'Hareket, soğuk el/ayak, oje, güçlü ortam ışığı, gevşek prob.' },
      { title: 'Nabzı karşılaştırın', text: 'Cihazdaki nabız çocuğun gerçek nabzıyla uyumlu olmalıdır.' },
      { title: 'Çocuğa bakın', text: 'Sayıdan önce çocuğu değerlendirin: renk, solunum çabası, bilinç.' },
      { title: 'Cilt bakımı', text: 'Probun yerini 2–4 saatte bir değiştirin; bası yarasını önler.' },
    ],
    redFlags: ['Güvenilir ölçümde olağan değerin belirgin altında satürasyon → Erken Uyarı değerlendirmesi yapın'],
  },
  {
    id: 'sekresyon',
    module: 'solunum',
    title: 'Sekresyon: renk, kıvam ve uyarı işaretleri',
    summary: 'Sekresyondaki değişiklikler neyi gösterir?',
    icon: 'color-palette',
    relevantFor: ['trakeostomi'],
    steps: [
      { title: 'Olağan', text: 'Berrak veya beyaz, akıcı, kokusuz.' },
      { title: 'Koyu / yapışkan', text: 'Yetersiz nemlendirme veya sıvı alımı olabilir. Nemlendiriciyi ve sıvı alımını kontrol edin.' },
      { title: 'Sarı / yeşil, kötü kokulu', text: 'Enfeksiyon belirtisi olabilir. Ateş, artmış aspirasyon ihtiyacı varsa ekibe bildirin.' },
      { title: 'Pembe çizgili', text: 'Sık/derin aspirasyona bağlı olabilir. Aspirasyon derinliğini kontrol edin.' },
      { title: 'Taze kan', text: 'Ekibinizi hemen arayın; fazla miktarda ise 112.' },
    ],
    redFlags: ['Kanlı sekresyon', 'Renk değişikliği + ateş + aspirasyon ihtiyacında artış'],
  },
  {
    id: 'gece-izlemi',
    module: 'solunum',
    title: 'Gece izlemi',
    summary: 'Uyku sırasında güvenli izlem ve cihaz kullanımı.',
    icon: 'moon',
    relevantFor: ['trakeostomi', 'homevent', 'bipap', 'cpap', 'oksijen'],
    steps: [
      { title: 'Alarmlar açık', text: 'Pulse oksimetre ve ventilatör alarmlarının sesi uyuyan bir kişiyi uyandıracak düzeyde olmalı.' },
      { title: 'Acil set yatak başında', text: 'Yedek kanül (aynı ve küçük boy), ambu, aspiratör, makas ve bağ yatağın yanında hazır olmalı.' },
      { title: 'Nemlendirme', text: 'Isıtmalı nemlendirici veya HME filtresinin yerinde ve işler durumda olduğunu kontrol edin.' },
      { title: 'Kayıt', text: 'Gece cihaz kullanım süresini ve uyanma/alarm sayısını “Günlük İzlem”e girin.' },
      { title: 'Nöbet paylaşımı', text: 'Uykusuzluk dikkati azaltır. Gece izlemini mümkünse bakımverenler arasında paylaşın (Destek › Görev paylaşımı).' },
    ],
  },

  // =========================================================================
  // BESLENME MODÜLÜ
  // =========================================================================
  {
    id: 'ng-beslenme',
    module: 'beslenme',
    title: 'NG tüp ile beslenme adımları',
    summary: 'Tüp yerinin kontrolü, bolus/pompa ile besleme, yıkama.',
    icon: 'nutrition',
    relevantFor: ['ng'],
    prepare: ['Reçetelenen mama, enjektör/pompa seti', 'Yıkama için su', 'pH kâğıdı (ekibiniz önerdiyse)'],
    steps: [
      { title: 'Pozisyon', text: 'Çocuğu en az 30–45° baş yukarıda konumlandırın.' },
      {
        title: 'Tüp yerini kontrol edin',
        text: 'Burundaki işaret/santimetre değeri kayıtlı değerle aynı mı? Ekibinizin öğrettiği yöntemle (ör. pH testi) yerini doğrulayın.',
        warning: 'Tüp yeri doğrulanamazsa beslemeye başlamayın.',
      },
      { title: 'Yıkama', text: 'Beslenme öncesi tüpü önerilen miktarda suyla yıkayın.' },
      { title: 'Besleme', text: 'Bolus: yerçekimiyle yavaşça, itmeden. Pompa: reçetelenen hızda.' },
      { title: 'Sonrası', text: 'Tüpü suyla yıkayın, kapağını kapatın. Çocuğu 30–60 dk dik/yarı oturur tutun.' },
      { title: 'Kayıt', text: 'Toleransı “Beslenme Toleransı” ekranına kaydedin.' },
    ],
    redFlags: ['Besleme sırasında öksürük, morarma, solunum sıkıntısı → durdurun', 'Tüp işaretinin yer değiştirmesi'],
    quizId: 'beslenme',
  },
  {
    id: 'peg-beslenme',
    module: 'beslenme',
    title: 'PEG (gastrostomi) ile beslenme adımları',
    summary: 'Gastrostomiden güvenli besleme ve yıkama.',
    icon: 'nutrition',
    relevantFor: ['peg'],
    steps: [
      { title: 'Pozisyon', text: 'Baş 30–45° yukarıda.' },
      { title: 'Kontrol', text: 'Stoma çevresinde kızarıklık, sızıntı ve tüpün dış uzunluğunu kontrol edin.' },
      { title: 'Yıkama', text: 'Uzatma setini takın, önerilen miktarda suyla yıkayın.' },
      { title: 'Besleme', text: 'Bolus veya pompa ile reçetelenen miktar ve hızda verin.' },
      { title: 'Sonrası', text: 'Suyla yıkayın, uzatma setini çıkarıp temizleyin, 30–60 dk dik tutun.' },
    ],
    redFlags: ['Stomadan mide içeriği sızıntısı', 'Besleme sırasında ağrı, ağlama, karında sertleşme'],
    quizId: 'beslenme',
  },
  {
    id: 'bolus-pompa',
    module: 'beslenme',
    title: 'Bolus ve pompa ile beslenme',
    summary: 'İki yöntemin farkları, pompa alarmları.',
    icon: 'speedometer',
    relevantFor: ['ng', 'peg'],
    steps: [
      { title: 'Bolus', text: 'Belirli öğünlerde, 15–30 dakikada yerçekimiyle verilir. Enjektör pistonuyla itmeyin.' },
      { title: 'Pompa', text: 'Belirlenen hızda (ml/saat) sürekli veya aralıklı verilir. Gece beslemelerinde sık kullanılır.' },
      { title: 'Pompa alarmı', text: 'Tıkanma (occlusion), hava, boş torba veya düşük batarya. Tüpü ve seti kontrol edin.' },
      { title: 'Hijyen', text: 'Hazırlanan mama oda ısısında ekibinizin önerdiği süreden (genellikle 4 saat) fazla bekletilmemeli; set günlük değiştirilmelidir.' },
    ],
  },
  {
    id: 'tup-tikanmasi',
    module: 'beslenme',
    title: 'Tüp tıkanırsa ne yapılır?',
    summary: 'Tıkanmayı güvenle açma ve önleme.',
    icon: 'construct',
    relevantFor: ['ng', 'peg'],
    steps: [
      { title: 'Kontrol', text: 'Klemp açık mı, tüp bükülmüş mü kontrol edin.' },
      { title: 'Ilık su', text: 'Büyük enjektörle (ör. 20–60 ml) ılık suyla nazik it-çek hareketi yapın. Zorlamayın.' },
      { title: 'Bekleyin', text: 'Suyu 10–15 dk tüpte bekletip tekrar deneyin.' },
      { title: 'Açılmazsa', text: 'Ekibinizi arayın. Kola, meyve suyu gibi sıvılar ya da tel/çubuk kullanmayın.' },
      { title: 'Önleme', text: 'Her besleme ve ilaçtan sonra yıkayın; ilaçları ayrı ayrı verin.' },
    ],
  },
  {
    id: 'tup-cikmasi-rehber',
    module: 'beslenme',
    title: 'Tüp yerinden çıkarsa ilk yaklaşım',
    summary: 'NG ve PEG tüpün çıkması durumunda ne yapılır?',
    icon: 'exit',
    relevantFor: ['ng', 'peg'],
    steps: [
      { title: 'NG tüp', text: 'Beslemeyi durdurun. Eğitim aldıysanız ve ekibiniz izin verdiyse yeniden takın; aksi halde ekibinizi arayın.' },
      {
        title: 'PEG / buton',
        text: 'Stoma birkaç saat içinde daralabilir. Temiz bir gazlı bezle kapatın ve HEMEN ekibinizi arayın ya da hastaneye başvurun.',
        warning: 'Ekip öğrettiyse yedek buton/foley ile stomayı açık tutun.',
      },
    ],
  },
  {
    id: 'kusma-aspirasyon',
    module: 'beslenme',
    title: 'Kusma, öksürük, aspirasyon şüphesi',
    summary: 'Beslenme sırasında ya da sonrasında solunum yoluna kaçma belirtileri.',
    icon: 'alert',
    relevantFor: ['ng', 'peg'],
    steps: [
      { title: 'Durdurun', text: 'Beslemeyi hemen durdurun.' },
      { title: 'Pozisyon', text: 'Çocuğu yan yatırın veya oturtun.' },
      { title: 'Aspirasyon', text: 'Trakeostomili çocukta kanülden, gerekirse ağız/burundan aspire edin.' },
      { title: 'Değerlendirin', text: 'Satürasyon, solunum sayısı ve rengi kontrol edin; Erken Uyarı değerlendirmesi yapın.' },
      { title: 'Takip', text: 'Sonraki 24–48 saatte ateş, öksürük, solunum sayısı artışı gelişirse ekibinizi arayın (aspirasyon pnömonisi).' },
    ],
    redFlags: ['Morarma, satürasyon düşmesi, solunum sıkıntısı → 112'],
  },
  {
    id: 'gis-bulgular',
    module: 'beslenme',
    title: 'Karın şişliği, kabızlık, reflü bulguları',
    summary: 'Gastrointestinal sorunların tanınması.',
    icon: 'body',
    steps: [
      { title: 'Distansiyon', text: 'Karında şişlik/sertlik, ağrı. Tüpü havaya açarak (venting) gaz çıkarın — ekibiniz önerdiyse.' },
      { title: 'Kabızlık', text: '3 günden uzun dışkılamama, sert dışkı. Sıvı alımı ve dışkı kaydını kontrol edin.' },
      { title: 'Reflü', text: 'Besleme sonrası öğürme, huzursuzluk, sırt kamburlaştırma, tekrarlayan öksürük.' },
      { title: 'Kayıt', text: 'Bulguları “Günlük İzlem › Dışkılama/GİS” bölümüne kaydedin.' },
    ],
    redFlags: ['Safralı (yeşil) kusma', 'Sert, gergin ve ağrılı karın', 'Dışkıda kan'],
  },
  {
    id: 'stoma-bakimi',
    module: 'beslenme',
    title: 'Gastrostomi stoma bakımı',
    summary: 'Günlük temizlik ve butonun döndürülmesi.',
    icon: 'ellipse',
    relevantFor: ['peg'],
    steps: [
      { title: 'Temizlik', text: 'Günde en az bir kez ılık su ve sabunla temizleyip iyice kurulayın.' },
      { title: 'Döndürme', text: 'Ekibiniz önerdiyse tüpü/butonu her gün 360° döndürün (gömülmeyi önler).' },
      { title: 'Balon', text: 'Balonlu butonlarda balon suyunu ekibinizin önerdiği sıklıkta kontrol edin.' },
    ],
    redFlags: ['Kızarıklık yayılıyorsa, şişlik, iltihaplı akıntı veya ateş', 'Granülasyon dokusunda kanama'],
  },
  {
    id: 'beslenme-pozisyon',
    module: 'beslenme',
    title: 'Beslenme öncesi/sonrası pozisyonlama',
    summary: 'Reflü ve aspirasyonu azaltan pozisyonlar.',
    icon: 'bed',
    steps: [
      { title: 'Önce', text: 'Baş-gövde 30–45° yukarıda; gerekiyorsa beslenme öncesi aspirasyon yapın.' },
      { title: 'Sırasında', text: 'Pozisyonu koruyun; çocuğu yatay pozisyona getirmeyin.' },
      { title: 'Sonra', text: '30–60 dk dik/yarı oturur tutun. Fizyoterapi ve pozisyon değişimlerini beslenmeden hemen sonra yapmayın.' },
    ],
  },

  // =========================================================================
  // İLAÇ GÜVENLİĞİ
  // =========================================================================
  {
    id: 'tupten-ilac',
    module: 'ilac',
    title: 'Tüpten ilaç verme',
    summary: 'Ezme, çözme, ayrı ayrı verme ve yıkama.',
    icon: 'medkit',
    relevantFor: ['ng', 'peg'],
    steps: [
      { title: 'Ezilebilir mi?', text: 'İlaç kartında “ezilmez” yazıyorsa (uzatılmış salınımlı, enterik kaplı) ezmeyin; eczacınıza sıvı formunu sorun.' },
      { title: 'Hazırlık', text: 'Tableti ince toz haline getirip 5–10 ml suda çözün. Kapsülü açmadan önce eczacınıza danışın.' },
      { title: 'Ayrı ayrı', text: 'Her ilacı ayrı verin, aralarında tüpü 5 ml suyla yıkayın. İlaçları mamaya karıştırmayın.' },
      { title: 'Beslenme aralığı', text: 'Bazı ilaçlar aç karnına verilmelidir. İlaç kartındaki “beslenme aralığı”na uyun.' },
      { title: 'Kayıt', text: 'Verir vermez “İlaçlarım”dan işaretleyin; böylece çift doz önlenir.' },
    ],
  },
  {
    id: 'atlanan-doz',
    module: 'ilac',
    title: 'Atlanan dozda ne yapılır?',
    summary: 'Genel kural ve ilaca özel talimat.',
    icon: 'time',
    steps: [
      { title: 'Önce ilaç kartına bakın', text: 'Her ilacın “atlanan doz” kuralı ilaç kartında yazılıdır; o kural önceliklidir.' },
      { title: 'Genel yaklaşım', text: 'Bir sonraki doza yakın değilse hatırlandığında verin; yakınsa atlanan dozu vermeyin.' },
      { title: 'Asla çift doz', text: 'Atlanan dozu telafi etmek için iki dozu birlikte vermeyin.', warning: 'Nöbet ilaçları, kalp ilaçları ve steroidlerde atlama olduysa ekibinizi arayın.' },
      { title: 'Kayıt', text: '“Atlandı” olarak işaretleyin; sağlık ekibi raporda görür.' },
    ],
  },
  {
    id: 'kusma-sonrasi-ilac',
    module: 'ilac',
    title: 'Kusma olursa ilaç tekrar verilir mi?',
    summary: 'Kusma ile ilaç arasındaki süreye göre yaklaşım.',
    icon: 'repeat',
    steps: [
      { title: 'İlaç kartı', text: 'İlaca özel “kusma kuralı” varsa ona uyun.' },
      { title: 'Genel yaklaşım', text: 'İlacın hemen sonrasında (ör. 15 dk içinde) ve ilacı görerek kustuysa tekrarı için ekibinize danışın. Uzun süre sonra kustuysa genellikle tekrar verilmez.' },
      { title: 'Kayıt', text: 'Tekrar verdiyseniz “Kusma sonrası tekrar” seçeneğiyle kaydedin.' },
    ],
  },

  // =========================================================================
  // CİHAZ / GENEL
  // =========================================================================
  {
    id: 'elektrik-plani',
    module: 'cihaz',
    title: 'Elektrik kesintisi planı',
    summary: 'Kesinti öncesi hazırlık ve kesinti anında yapılacaklar.',
    icon: 'flash-off',
    relevantFor: ['homevent', 'bipap', 'oksijen'],
    steps: [
      { title: 'Önceden kayıt', text: 'Elektrik dağıtım şirketinize evde yaşam destek cihazı kullanıldığını bildirin (öncelikli abone kaydı).' },
      { title: 'Bataryalar', text: 'Cihaz bataryalarının şarj durumunu her gün kontrol edin; dahili + harici batarya sürelerini bilin.' },
      { title: 'Yedekler', text: 'Dolu oksijen tüpü, el ile çalışan veya şarjlı aspiratör, ambu ve el feneri hazır olmalı.' },
      { title: 'Kesinti anında', text: 'Cihazın bataryaya geçtiğini doğrulayın, kalan süreyi not edin, Acil Durum › Elektrik kesintisi adımlarını izleyin.' },
    ],
  },

  // =========================================================================
  // PSİKOSOSYAL
  // =========================================================================
  {
    id: 'kaygi-aninda',
    module: 'psikososyal',
    title: 'Kaygı anında ne yapılır?',
    summary: 'Kısa nefes egzersizi ve topraklanma tekniği.',
    icon: 'leaf',
    steps: [
      { title: 'Önce güvenlik', text: 'Çocuğunuzda acil bir durum varsa önce Acil Durum ekranını açın.' },
      { title: '4-7-8 nefes', text: '4 sayıda burundan nefes alın, 7 sayı tutun, 8 sayıda ağızdan verin. 4 kez tekrarlayın.' },
      { title: '5-4-3-2-1', text: 'Gördüğünüz 5, dokunabildiğiniz 4, duyduğunuz 3, kokladığınız 2, tadını alabildiğiniz 1 şeyi sayın.' },
      { title: 'Kendinize hatırlatın', text: '“Bu duyguyu daha önce de yaşadım ve geçti. Ne yapacağımı biliyorum; plan elimde.”' },
      { title: 'Paylaşın', text: 'Güvendiğiniz biriyle ya da ekibinizle konuşun. Destek almak güçsüzlük değildir.' },
    ],
  },
  {
    id: 'tukenmislik',
    module: 'psikososyal',
    title: 'Bakım yükü ve tükenmişlik',
    summary: 'Belirtiler ve kendinize ayıracağınız küçük molalar.',
    icon: 'battery-half',
    steps: [
      { title: 'Belirtiler', text: 'Sürekli yorgunluk, uykusuzluk, öfke, kendinizi yalnız ve çaresiz hissetme, keyif alamama.' },
      { title: 'Görev paylaşımı', text: 'Bakımı paylaşabileceğiniz kişileri eğitin; gece izlemini dönüşümlü yapın.' },
      { title: 'Küçük molalar', text: 'Gün içinde 10–15 dakikalık molalar planlayın; bunu da bakım planına ekleyin.' },
      { title: 'Profesyonel destek', text: 'Tarama sonucunuz yüksekse sosyal hizmet uzmanı veya psikolog desteği isteyin.' },
    ],
  },
];

export function guidesByModule(module: Guide['module']): Guide[] {
  return GUIDES.filter((g) => g.module === module);
}

export function getGuide(id: string): Guide | undefined {
  return GUIDES.find((g) => g.id === id);
}
