# Siftah

Mobil işletme (tycoon) oyunu. ₺750 bin sermayeyle bir dükkân açılır; dükkân imalathaneye, fabrikaya, ihracatçıya ve küresel markaya büyür. Hedef, Türkiye 100 ve Dünya 100 zenginler listelerinin tepesidir.

Bu klasör bağımsız bir Expo SDK 58 projesidir; üst dizindeki EVŞİFA uygulamasıyla kod paylaşmaz ve olduğu gibi kendi deposuna taşınabilir.

## Çalıştırma

```bash
cd holding-oyunu
npm install
npx expo start        # Telefonda Expo Go ile QR kodu okutun
npm run validate      # tip denetimi + testler
npm run lint
```

## Oyun

- **12 sektör:** gıda, tekstil, mobilya, elektronik, otomotiv, kozmetik, tarım, yapı malzemesi, taşımacılık, turizm, restoran, yazılım. Her birinin hammadde bağımlılığı, mevsimi, fiyat esnekliği ve kriz duyarlılığı farklıdır.
- **6 aşama:** dükkân → imalathane → fabrika → entegre tesis → sanayi grubu → küresel marka. İhracat fabrikada, halka arz entegre tesiste açılır.
- **İçeri gir:** her sektörün dört boy mağazası ve üç boy üretim yeri vardır. Müşteriler gezer, kasada öder ya da nedenini söyleyip çıkar; bantlar gerçek doluluğa göre hızlanır.
- **Mağaza, şube, kampanya:** mağaza aşamadan bağımsız büyür; şube ve beş kampanya iç talebi artırır.
- **Günlük satış raporu:** ciro, müşteri, kaçan satış ve kazancı hesaplanmış, tek dokunuşla uygulanan öneriler.
- **Kayıt:** otomatik kayda ek olarak üç yuva.
- **Ekonomi:** büyüme/durgunluk/kriz döngüsü, enflasyon, merkez bankası faizi, dolar kuru, navlun.
- **37 yatırım aracı:** 7 sektöre dağılmış 22 hayalî hisse, emtia, döviz, kripto, endeks fonu, dünya fonu ve devlet tahvili. Tekil hisseler tamamen batabilir.
- **Finans haberleri:** şirketler üç ayda bir bilanço açıklar, temettü dağıtır, fabrika kurar, ihaleye girer, ürün çıkarır, soruşturma geçirir, birleşir. Süren işler haftalar sonra iyi ya da kötü sonuçlanır; her haber fiyatı ne kadar oynattığını gösterir ve kalıcı kısmı şirketin değerine işler.
- **Tempo:** normal hızda bir gün 2,5 saniye sürer; Ayarlar'dan sakin ya da hızlı seçilir.
- **Haberler ve söylentiler:** söylentilerin yaklaşık üçte ikisi gerçekleşir.
- **24 karar kartı, 72 dünya haberi:** grev, yangın, vergi incelemesi, siber saldırı, bavulla gelen ortak…
- **Rakipler:** her sektörde fiyat kıran, reklam atağına geçen ve batabilen üç hayalî firma.
- **Genel müdür:** üretimci, satışçı ya da maliyetçi; yetki verilirse şirketi kendisi yönetir.
- **Yaşam tarzı:** klasik otomobilden futbol kulübüne yedi prestij varlığı; marka gücü verir, bakım ister.
- **Raporlar:** aylık karne, yıl sonu raporu, istatistik ekranı.
- **Öğretici:** Nermin Usta ilk ayı 14 adımda birlikte oynatır, gereken ekrana kendisi götürür; Ayarlar'dan yeniden başlatılır.
- **İflas:** kasa 90 gün ekside kalırsa haciz gelir.

Fiyatlar canlı piyasadan değil, oyunun ekonomi modelinden gelir. Şirketler ve zenginler listesindeki holdingler hayal ürünüdür.

## Kod

| Yol | İçerik |
| --- | --- |
| `src/game/data.ts` | Sektör, aşama, ülke ve yatırım aracı verileri; denge ayarları |
| `src/game/economy.ts` | Makro ekonomi, piyasa fiyatları, haberler |
| `src/game/stocks.ts`, `companies.ts` | Borsa şirketlerinin künyesi; bilanço, temettü ve gelişme haberleri |
| `src/game/firm.ts` | Bir şirketin günü: üretim, talep, maliyet, değerleme |
| `src/game/engine.ts` | `advanceDay` ve oyuncu hamleleri (saf fonksiyonlar) |
| `src/game/choices.ts`, `newsEvents.ts` | Karar kartları ve dünya olayları |
| `src/game/sales.ts` | Satış önerileri |
| `src/ui/sim/` | İçeri girme simülasyonu: `plan.ts` ziyaretçi yolu, `ShopFloor`, `PlantFloor`; oda koordinatları `rooms-*.json` |
| `src/store.ts` | zustand deposu, otomatik kayıt |
| `src/ui/`, `src/app/` | Arayüz ve Expo Router ekranları |
| `src/game/people.ts` | Rakipler, genel müdür adayları, prestij varlıkları |
| `src/game/tutorial.ts`, `src/ui/Tutorial.tsx` | Öğretici adımları; hedefler `<TutorialTarget id>` ile işaretlenir |
| `src/sound.ts`, `src/settings.ts`, `src/ui/fx/` | Ses, ayarlar, kutlama ve hareketler |
| `src/ui/sceneArt.ts`, `artFiles.ts` | Üretilmiş görsel listesi (`tools/gorsel/kayit.py` yazar) |
| `src/__tests__/bot.ts` | Oyunu oynayan bot; denge testi bununla yapılır |

Rastgelelik durumu kayıtta tutulur: aynı kayıt ve aynı hamleler aynı sonucu verir. Kayıt yapısı değişirse `engine.ts` içindeki `SAVE_VERSION` artırılır ve göç adımı yazılır; eski kayıtlar korunur (v1, v2 ve v3 → v4 testleri var). Depolama anahtarları ve `app.json` içindeki kimlikler oyunun eski adını (Sıfırdan Holding) taşır; kayıtlar kaybolmasın diye değiştirilmez.

## Görseller ve sesler

Tüm sahneler bu oyun için `tools/gorsel/` altındaki betiklerle Blender'da (Python `bpy` 5.x, Cycles) modellenip işlendi; hazır görsel paketi kullanılmadı. 72 işletme sahnesi, 84 oda, rehber karakter, karar kartları ve yatırım simgeleri hareketli ya da sabit WebP'dir. Her hareketli dosyanın yanında, "hareketi azalt" ayarı için bir `-sabit` kopyası durur.

```bash
cd tools/gorsel
python sahne.py KARE gida:0 tekstil:3      # sektör:aşama kareleri
python olay.py KARE_OLAY hepsi grev mentor # kart ve karakterler (kalanı ek.py, varlik2.py)
python webp.py 55 && python kayit.py       # kareleri assets/ altına çevir, listeleri yaz
```

Mağaza ve üretim odaları `magaza.py`, `uretim.py`, `kisi.py`, `arac.py` ile üretilir; `kayit_ic.py` listeyi yazar. Oda kamerası sabittir (izometrik, −45°/35°): yürüme yolları aynı projeksiyonla JSON'a yazılır.

Betiklerdeki kare klasörleri ortam değişkeniyle verilir: `KARE_KOK` (varsayılan: çalışılan klasör). Ses efektleri ve müzik `tools/ses/synth.py` ile sentezlenir.
