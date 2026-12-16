<p align="center"><img src="assets/splash-icon.png" width="180" alt="EVŞİFA"/></p>

# EVŞİFA

> *Şifa evinizde, güven yanınızda.*

**Teknoloji Bağımlı Pediatrik Hastalarda Evde Bakım ve Acil Durum Yönetimi için Dijital Sağlık Platformu**

Trakeostomi, ev tipi ventilatör, BiPAP/CPAP, oksijen, NG/PEG ve çoklu ilaç kullanan çocukların hastaneden eve güvenli geçişi için hemşire liderliğinde geliştirilen mobil uygulama. Orem öz-bakım ve Bandura öz-yeterlilik kuramlarına dayanan müdahalenin dijital aracıdır.

> ⚠️ **Klinik içerik taslaktır.** `src/content/` altındaki tüm rehber, acil durum protokolü, CPR adımları, sınav ve ölçek maddeleri klinik ekip tarafından gözden geçirilip onaylanmalıdır. Onaydan sonra `src/content/meta.ts` içindeki `reviewStatus` alanı `klinik_onayli` yapılır.

---

## Kullanım tasarımı: sade ve anne dostu

Uygulama, evde bakım veren ebeveynin **yorgun ve stresliyken** de kolayca kullanabileceği şekilde tasarlandı:

- **5 sekme:** Ana Sayfa · Hatırlatıcı · **📞 112** (ortada, kırmızı) · Rehber · Diğer
- **Ana sayfa:** sıradaki hatırlatma tek büyük kartta (“Yaptım / Verdim” düğmesiyle), “Çocuğum nasıl?” kontrolü ve 4 büyük kutu
- **Hatırlatıcılar:** Sabah / Öğle / Akşam / Gece gruplu, geçmiş saatler katlanır; saat seçimi yazmadan (+/– ve :00 :15 :30 :45)
- **Hareketli görseller (GIF):** el yıkama, balgam çekme, trakeostomi bakımı, tüpten ilaç, tüple beslenme, pozisyon, oksijen ölçme, nefes sayma, kalp masajı — en çok 5 kısa adım
- **Günlük dil:** “satürasyon” yerine “oksijen”, “aspirasyon” yerine “balgam çekme”, “dekanülasyon” yerine “kanül yerinden çıktı”
- **Yalnız ilgili içerik:** profilde trakeostomi yoksa trakeostomi kartları/acil durumları gösterilmez

**Nasıl yapılır videoları:** Rehber sekmesindeki her kartta oynat simgeli video alanı vardır. Video eklemek için `src/content/howto.ts` içinde ilgili karta `video: 'https://.../el-yikama.mp4'` (veya `require('../../assets/video/el-yikama.mp4')`) yazmanız yeterlidir; adresli videolar OTA güncellemesiyle de eklenebilir.

GIF'ler `tools/gif/scenes.html` içindeki SVG sahnelerinden üretilir (`node tools/gif/render.js`, Playwright + ffmpeg gerekir). Klinik ekip gerçek çekimlerle değiştirmek isterse aynı adla `assets/gif/` altına koyması yeterlidir.

## Özellikler (proje dokümanındaki modüllere göre)

| Doküman modülü | Uygulamadaki karşılığı | Ekran(lar) |
|---|---|---|
| Hasta Profili ve Kişiselleştirilmiş Özet | Tanı, solunum desteği, beslenme, hareket, alerji, nöbet planı, iletişim listesi, **çocuğun “normal hali”** (kişisel eşikler) | `profil/` |
| Günlük Bakım Planlayıcı | İlaç, beslenme, flush, pozisyon (bası yarası), trakeostomi bakımı, cihaz, izlem ve özel görevlerden **otomatik** saatlik plan + bildirimler | `(tabs)/plan` |
| Günlük izlem kayıtları | SpO₂, solunum, nabız, ateş, aspirasyon (renk/kıvam), oksijen ve ventilatör süresi, uyku, nöbet, dışkı/idrar; 7 günlük trend grafikleri | `izlem` |
| Solunum Modülü | Trakeostomi bakımı, aspirasyon, kanül değişimi, ventilatör ekranı, alarmlar, oksijen güvenliği, pulse oksimetre, sekresyon, gece izlemi | `modul/solunum`, `modul/cihaz`, `rehber/[id]` |
| Beslenme Modülü | NG/PEG adımları, bolus/pompa, tıkanma, tüp çıkması, aspirasyon şüphesi, GİS bulguları, stoma bakımı, pozisyonlama, **tolerans kaydı** | `beslenme/` |
| İlaç Güvenliği Modülü | İlaç kartları (neden, ezilebilir mi, tüpten verilir mi, beslenme aralığı, atlanan doz, kusma kuralı, yan etki, kırmızı bayrak), **çift doz engeli**, gecikme tespiti, ilaç-beslenme çakışması, reçete/stok uyarısı, **bakımveren devri** | `ilaclar/` |
| “Çocuğum Kötüleşiyor mu?” | Yeşil/sarı/kırmızı **kural tabanlı erken uyarı motoru** (11 parametre + aile sezgisi), kişisel eşikler, ilgili acil protokole yönlendirme | `erken-uyari` |
| Acil Durum Modülü | 11 protokol: tıkanma, kanül çıkması, desatürasyon, cihaz alarmı, elektrik kesintisi, oksijen bitmesi, sekresyon, boğulma, tüp çıkması, nöbet, bilinç değişikliği — süre sayacı, adım işaretleme, olay kaydı | `(tabs)/acil`, `acil/[id]` |
| CPR ve 112 Hızlı Erişim | Bebek/çocuk ayrımlı TYD, trakeostomi farkları, video, **bası ritmi metronomu (110/dk, 15:2)**, “Ben hazırım”, tek dokunuşla 112 + **otomatik açılan Acil Bilgi Ekranı**, yakınlara acil SMS | `cpr/`, `acil-bilgi` |
| Ekipman ve Sarf | Günlük kontrol listesi, stok/batarya/oksijen doluluk/bakım tarihi uyarıları, teknik servis | `ekipman/` |
| Eğitim Akademisi | Videolar (önce izle, sonra uygula), beceri kontrol listeleri, mini sınavlar (taburculuk öncesi/sonrası), simülasyon senaryoları | `egitim/` |
| Tele-izlem | Güvenli mesaj + foto/video, belirti formu, **48-72. saat, 7., 14., 30. gün takip akışı** (taburculuk tarihinden otomatik), çevrimdışı kuyruk | `tele/` |
| Psikososyal Destek | “Yalnız değilsiniz”, bakım yükü taraması, kaygı anında teknikler, destek kaynakları, görev paylaşımı, başarı geri bildirimleri | `destek/`, `olcek/[id]` |
| Raporlar / PDF | Sağlık ekibi için PDF özet, araştırma çıktıları paneli, anonim JSON dışa aktarım | `raporlar` |
| Yapay zekâ desteği | Bakım Asistanı (onaylı içerikte arama, acil ifade tanıma) + LLM entegrasyonu için hazır arayüz | `asistan` |

### Araştırma çıktılarının ölçümü

| Çıktı | Nasıl toplanıyor |
|---|---|
| Bakımveren öz-yeterlilik skoru | `olcek/oz-yeterlilik` (taslak maddeler → geçerli Türkçe ölçekle değiştirilecek) |
| Acil durum yönetim başarısı | Her acil protokolün sonunda “Düzeldi / 112-hastane gerekti” kaydı |
| İlaç uygulama hatası | Doz kayıtlarından otomatik: geç (>60 dk), atlanan, çift doz + elle olay kaydı |
| 30 gün yeniden yatış | Olay kaydı + taburculuk tarihine göre 30 gün penceresi |
| Acil başvuru oranı | Olay kaydı |
| Kullanıcı memnuniyeti | `olcek/memnuniyet` |
| CPR bilgi düzeyi | `egitim/sinav/cpr` (taburculuk öncesi/sonrası etiketli) |

Kişisel veri yerine **katılımcı kodu** kullanılır; dışa aktarılan araştırma verisinde ad/adres/telefon yoktur.

---

## Teknik mimari

- **Expo SDK 58 + React Native 0.88 + TypeScript (strict)** — tek kod tabanından iOS ve Android (+ web önizleme)
- **Expo Router** — dosya tabanlı gezinme (`src/app/`)
- **Zustand + AsyncStorage** — çevrimdışı öncelikli kalıcı durum, **sürümlü veri göçleri**
- **expo-notifications** — günlük tekrar eden yerel hatırlatıcılar
- **expo-updates (EAS Update)** — mağaza onayı beklemeden kablosuz güncelleme
- **expo-print / expo-sharing** — PDF rapor; **expo-sms** — acil SMS; **expo-video** — eğitim videoları

```
src/
├── app/            Ekranlar (Expo Router; her dosya bir rota)
├── domain/         Saf iş kuralları — UI'dan bağımsız, birim testli
│   ├── earlyWarning.ts   Erken uyarı motoru
│   ├── medication.ts     İlaç güvenliği kuralları
│   ├── carePlan.ts       Günlük plan üretimi
│   ├── scales.ts         Ölçek puanlama
│   ├── equipment.ts      Ekipman uyarıları
│   └── followUp.ts       Taburculuk sonrası takip akışı
├── content/        Klinik içerik (kod değişmeden güncellenebilir)
├── core/
│   ├── store/      Kalıcı durum + göçler
│   ├── services/   Bildirim, 112/SMS, OTA, PDF, tele-izlem API, asistan
│   ├── ui/         Ortak bileşen kütüphanesi
│   └── theme/      Renk, boşluk, tipografi
├── features/       Ekranlar arası paylaşılan hook ve bileşenler
└── __tests__/      Jest testleri
```

**Tasarım ilkeleri**
- Klinik karar mantığı `domain/` altında saf fonksiyonlardır → test edilebilir, ileride sunucuda da kullanılabilir.
- İçerik `content/` altında koddan ayrıdır → klinik ekip güncellemesi OTA ile yayınlanabilir.
- Erken uyarı **açıklanabilir ve kural tabanlıdır**; ileride eklenecek yapay zekâ modeli bu motorun yerini almaz, üzerine eklenir (güvenlik tabanı).
- Acil ekranlar büyük dokunma alanı, yüksek kontrast ve en fazla 1 dokunuş prensibiyle tasarlanmıştır.

---

## Geliştirme

```bash
npm install
npm start             # Expo geliştirme sunucusu (QR ile telefonda açın)
npm run web           # Tarayıcıda önizleme
npm run validate      # Tip kontrolü + testler
npm run lint
```

Yerel modüller (bildirim, video vb.) içerdiği için cihazda test için **development build** önerilir:

```bash
npx eas-cli@latest build --profile development --platform android
```

**Örnek veri:** Açılışta “Örnek verilerle incele” seçeneği kurgusal bir hasta (Deniz) yükler.

---

## Sürümleme ve güncelleme stratejisi

Uygulama sürekli güncellenecek şekilde kuruldu. İki tür güncelleme vardır:

| Değişiklik | Yöntem | Kullanıcıya ulaşma |
|---|---|---|
| İçerik, metin, JS/TS kod, ekran düzeni, iş kuralı | **OTA (EAS Update)** | Uygulama bir sonraki açılışta otomatik indirir |
| Yeni yerel modül, izin, `app.json` yerel ayarı, SDK yükseltmesi | **Mağaza sürümü (EAS Build + Submit)** | App Store / Google Play onayı |

**Adımlar**

1. `CHANGELOG.md` dosyasına değişiklikleri yazın.
2. Yerel değişiklik varsa `app.json` içindeki `version` değerini artırın (`runtimeVersion` politikası `appVersion` olduğundan eski sürümlere uyumsuz OTA gönderilmez).
3. Kalıcı veri yapısı değiştiyse `src/core/store/migrations.ts` içinde `STORE_VERSION` artırıp göç adımı ekleyin.
4. Klinik içerik değiştiyse `src/content/meta.ts` içindeki `contentVersion` değerini artırın.
5. Yayınlayın:
   ```bash
   # Önce test kanalına
   npx eas-cli@latest update --channel preview --message "Beslenme rehberi güncellendi"
   # Sonra canlıya (aşamalı yayın önerilir)
   npx eas-cli@latest update --channel production --message "..." --rollout-percentage 20
   # Mağaza sürümü
   npx eas-cli@latest build --profile production --platform all
   npx eas-cli@latest submit --platform all
   ```

GitHub Actions: `CI` her push'ta tip kontrolü, lint, test ve expo-doctor çalıştırır. `OTA güncelleme yayınla` iş akışı elle tetiklenir (`EXPO_TOKEN` gizli değişkeni gerekir).

İlk kurulumda bir kez: `npx eas-cli@latest init` (Expo projesi oluşturur, `app.json`'a `projectId` ekler) ve `npx eas-cli@latest update:configure`.

---

## Yol haritası (sonraki sürümler)

- [ ] **Sunucu (tele-izlem backend):** `src/core/services/api.ts` içindeki `TeleClient` arayüzüne uygun REST API; hemşire/hekim web paneli; KVKK uyumlu yurt içi barındırma, erişim kaydı
- [ ] **Hastane eşleştirme:** taburculukta QR kod ile profil + ilaç listesinin hastaneden aktarılması
- [ ] **Push bildirimleri:** ekipten gelen mesaj ve görüşme hatırlatmaları
- [ ] **Görüntülü görüşme** entegrasyonu
- [ ] **LLM destekli asistan:** sunucu üzerinden, yalnızca onaylı içerikle sınırlı (RAG), acil ifadelerde 112 önceliği korunarak
- [ ] **Bluetooth pulse oksimetre** ile otomatik SpO₂/nabız aktarımı
- [ ] Geçerlik-güvenirliği yapılmış ölçeklerin eklenmesi (lisans izinleriyle)
- [ ] Klinik ekip tarafından çekilen eğitim videolarının eklenmesi (`src/content/education.ts` › `url`)
- [ ] Çoklu çocuk profili, çoklu dil (Arapça, İngilizce)
- [ ] Erişilebilirlik denetimi (ekran okuyucu, dinamik yazı boyutu)
- [ ] Biyometrik kilit / cihaz içi veri şifreleme

## Güvenlik ve gizlilik notları

- Tüm veriler cihazda saklanır; sunucu bağlantısı yapılandırılmadan hiçbir veri dışarı gönderilmez.
- Sağlık verisi özel nitelikli kişisel veridir (KVKK md. 6): sunucu entegrasyonunda açık rıza metni, aydınlatma metni, yurt içi barındırma ve şifreleme zorunludur.
- API anahtarları uygulama içine gömülmemelidir; LLM vb. servisler yalnızca sunucu üzerinden çağrılmalıdır.
