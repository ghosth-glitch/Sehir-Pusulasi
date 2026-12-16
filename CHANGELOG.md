# Değişiklik Günlüğü

Sürümler [Anlamsal Sürümleme](https://semver.org/lang/tr/) kurallarına uyar:
- **MAJOR**: veri yapısını kıran değişiklik / büyük yeniden tasarım
- **MINOR**: yeni modül veya özellik (genellikle mağaza sürümü)
- **PATCH**: içerik ve hata düzeltmeleri (genellikle OTA)

## [0.3.1] — 2026-12-16

### Değişenler
- “Nasıl Yapılır?” bölümünde çizim yerine **video alanı** (oynat simgeli kapak). Videolar `src/content/howto.ts` › `video` alanına eklenince oynatıcıda açılır; eklenene kadar “Video yakında eklenecek” yazar

## [0.3.0] — 2026-12-16

### Değişenler — sade, anne dostu tasarım
- Ortadaki acil düğmesi artık **telefon simgesi + 112** (SOS yazısı kaldırıldı); Acil ekranında büyük “112’yi Ara” düğmesi
- Sekmeler: Ana Sayfa · Hatırlatıcı · 112 · Rehber · Diğer (İzlem sekmesi “Ölçümler” olarak ana sayfaya taşındı)
- Ana sayfa sadeleşti: sıradaki hatırlatma + “Yaptım/Verdim”, “Çocuğum nasıl?”, 4 büyük kutu
- Hatırlatıcılar ekranı: gün bölümlerine göre gruplama, geçmiş saatleri katlama, bildirim aç/kapa, yazmadan saat seçimi
- İlaç hatırlatıcısında “Verdim” doz kaydı da oluşturur (çift doz / erken doz kontrolüyle); İlaçlar ekranındaki kayıt hatırlatıcıyı da tamamlar
- Menü (Diğer) yalnızca çocuğa uyan başlıkları, günlük dille gösterir
- Acil durum listesi yalnız çocuğa uyan durumları, en acil olanlar başta gösterir
- Karşılama ekranı 2 adıma indi; araştırma katılımcı kodu yalnız Ayarlar’da

### Eklenenler
- **Hareketli bakım görselleri (GIF)** ve “Nasıl yapılır?” kartları (en çok 5 kısa adım): el yıkama, balgam çekme, trakeostomi bakımı, tüpten ilaç, tüple beslenme, pozisyon, oksijen ölçme, nefes sayma, kalp masajı
- GIF'ler ilgili rehber, acil durum ve kalp masajı ekranlarında da gösterilir
- GIF üretim aracı: `tools/gif/` (SVG sahneler → GIF)

### İçerik (contentVersion 2026.12.1)
- Acil durum protokolleri, erken uyarı soruları/sonuçları, hatırlatıcı başlıkları ve ölçüm adları günlük dile çevrildi

## [0.2.0] — 2026-12-16

### Değişenler — EVŞİFA marka kimliği
- Uygulama adı **EVŞİFA** (“Şifa evinizde, güven yanınızda.”); paket kimliği `com.evsifa.app`
- Yeni logo (ev + kalp, yeşil gradyan): uygulama simgesi, Android uyarlanabilir/tek renk simge, açılış ekranı, favicon (`assets/brand/logo.svg` kaynak)
- Yeşil tema renkleri
- Sekme çubuğunun ortasında kırmızı **SOS** düğmesi; Acil ekranında büyük “SOS 112” alanı
- Ana sayfada marka başlığı, karşılama ve çocuk kartı; karşılama ekranında logo

## [0.1.0] — 2026-12-16

İlk sürüm (MVP).

### Eklenenler
- Hasta profili ve “normal hali” ile kişisel eşikler
- Otomatik günlük bakım planlayıcı ve yerel hatırlatıcılar
- İlaç güvenliği: doz çizelgesi, ilaç kartları, çift doz engeli, gecikme tespiti, ilaç-beslenme çakışması, reçete/stok uyarıları, bakımveren devri
- Beslenme planı ve tolerans kaydı
- Günlük izlem kayıtları ve 7 günlük trend grafikleri
- “Çocuğum kötüleşiyor mu?” yeşil/sarı/kırmızı erken uyarı motoru
- 11 acil durum protokolü (süre sayacı, adım işaretleme, olay kaydı)
- CPR rehberi, bası ritmi metronomu, 112 tek dokunuş + acil bilgi ekranı, acil SMS
- Ekipman ve sarf takibi, günlük kontrol listesi
- Eğitim Akademisi: video, beceri listesi, mini sınav, simülasyon
- Tele-izlem: mesaj + foto/video, taburculuk sonrası takip akışı, çevrimdışı kuyruk
- Psikososyal destek, bakım yükü taraması
- Raporlar: PDF, araştırma çıktıları paneli, anonim veri dışa aktarımı
- Bakım Asistanı (içerik tabanlı arama)
- OTA güncelleme altyapısı, veri göç altyapısı, CI

### Bilinen sınırlamalar
- Klinik içerik ve ölçek maddeleri taslaktır (klinik onay bekliyor)
- Tele-izlem sunucusu henüz yok; mesajlar cihazda kuyruklanır
- Eğitim videoları henüz eklenmedi
