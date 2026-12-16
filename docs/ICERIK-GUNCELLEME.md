# Klinik içerik güncelleme rehberi

Bu rehber, yazılım bilgisi olmayan klinik ekip üyelerinin (hemşire, hekim, eczacı, diyetisyen) içerik değişikliği önermesi ve yazılım ekibinin bunu yayınlaması içindir.

## Hangi dosya neyi içerir?

| Dosya | İçerik |
|---|---|
| `src/content/guides.ts` | Solunum, beslenme, ilaç, cihaz ve psikososyal rehberler (adımlar, uyarılar, kırmızı bayraklar, beceri listeleri) |
| `src/content/emergencies.ts` | Acil durum protokolleri |
| `src/content/cpr.ts` | CPR adımları, bası hızı/oranı |
| `src/content/education.ts` | Mini sınav soruları, simülasyon senaryoları, video listesi |
| `src/content/scales.ts` | Öz-yeterlilik, bakım yükü, memnuniyet ölçekleri |
| `src/content/faq.ts` | Sık sorulan sorular |
| `src/content/support.ts` | Destek kaynakları ve telefonlar |
| `src/content/checklist.ts` | Günlük ekipman kontrol listesi |
| `src/domain/earlyWarning.ts` → `DEFAULT_WARNING_CONFIG` | Erken uyarı eşikleri (SpO₂ düşüşü, solunum oranı, ateş, nöbet süresi…) |

## Süreç

1. Klinik ekip değişikliği yazılı olarak iletir (hangi rehber, hangi adım, yeni metin, kaynak).
2. Yazılım ekibi ilgili dosyayı düzenler, `src/content/meta.ts` içindeki `contentVersion` değerini artırır.
3. `npm run validate` — içerik bütünlük testleri (benzersiz kimlik, geçerli sınav cevabı, mevcut protokol bağlantıları) çalışır.
4. `preview` kanalına OTA yayınlanır; klinik ekip test cihazında kontrol eder.
5. Onay sonrası `production` kanalına yayınlanır. Onaylayan kişi ve tarih `meta.ts` içine yazılır.

## Yazım ilkeleri

- Acil adımlar **kısa, emir kipinde** ve tek eylem içermeli (“Yardım çağırın.”).
- Kritik adımlar `critical: true` ile işaretlenir (kırmızı çerçeve).
- Tıbbi terim kullanıldığında parantez içinde günlük karşılığı verilir: “desatürasyon (oksijen düşmesi)”.
- Çocuğa özel değerler (doz, cihaz ayarı, kanül boyu) içeriğe değil **profil**e yazılır.
