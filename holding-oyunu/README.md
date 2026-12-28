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

- **13 sektör ve internet siteleri:** gıda, tekstil, mobilya, elektronik, otomotiv, kozmetik, tarım, yapı malzemesi, taşımacılık, turizm, restoran, yazılım, sağlık. Her birinin hammadde bağımlılığı, mevsimi, fiyat esnekliği ve kriz duyarlılığı farklıdır.
- **6 aşama:** dükkân → imalathane → fabrika → entegre tesis → sanayi grubu → küresel marka. İhracat fabrikada, halka arz entegre tesiste açılır.
- **İçeri gir:** her sektörün dört boy mağazası ve üç boy üretim yeri vardır. Müşteriler gezer, kasada öder ya da nedenini söyleyip çıkar; bantlar gerçek doluluğa göre hızlanır.
- **Mağaza, şube, kampanya:** mağaza aşamadan bağımsız büyür; şube ve beş kampanya iç talebi artırır.
- **Günlük satış raporu:** ciro, müşteri, kaçan satış ve kazancı hesaplanmış, tek dokunuşla uygulanan öneriler.
- **Kayıt:** otomatik kayda ek olarak üç yuva.
- **Ekonomi:** büyüme/durgunluk/kriz döngüsü, enflasyon, merkez bankası faizi, dolar kuru, navlun.
- **52 yatırım aracı:** 26 hayalî hisse, emtia, döviz, büyük kriptolar ve yedi küçük coin, endeks fonu, dünya fonu ve devlet tahvili. Hiçbiri yok olmaz; küçük coin %99 düşüp aylar sonra dirilebilir.
- **Kur bandı:** dolar ₺45 ile ₺55 arasında gezer (`economy.ts › nudgeFx`); enflasyon da buna uygun düşüktür.
- **Balina:** büyük emir fiyatı iter; kalabalık peşine takılabilir ya da oyun ters tepebilir. Hissede Kurul incelemesi, ceza ve alım yasağı vardır (`whale.ts`).
- **Emirler:** zarar kes, kâr al, iz süren, limit alış/satış ve düzenli alım (`orders.ts`).
- **Yatırım masası:** dört kademe analist ekibi haberi, bilançoyu ve değerlemeyi okuyup karşı görüşüyle birlikte olumlu/olumsuz rapor yazar, portföydeki yığılmayı uyarır; raporları körü körüne izlemek ortalamada endeks fonundan belirgin iyi değildir, istenirse kendi bütçesiyle uygular (`desk.ts`).
- **Vadeli işlem:** 2, 3 ve 5 kat kaldıraç, yükselişe ya da düşüşe (`futures.ts`).
- **Kendi coinin:** havuz, reklam, borsa listesi, güven ve kurucu payı (`coin.ts`).
- **Finans haberleri:** şirketler üç ayda bir bilanço açıklar, temettü dağıtır, fabrika kurar, ihaleye girer, ürün çıkarır, soruşturma geçirir, birleşir. Süren işler haftalar sonra iyi ya da kötü sonuçlanır; her haber fiyatı ne kadar oynattığını gösterir ve kalıcı kısmı şirketin değerine işler.
- **Hile kapıları:** bugün alınan yatırım ertesi gün satılır; büyük emir sığ piyasada kendi fiyatını bozar; küçük coinin beklenen getirisi dibin üstünde eksidir, dipte ise ancak küçük para girebilir (`memes.ts`); söylenti fiyata önceden yansır; yuvadan yükleme geleceği yeniden karar. Boş duran zarar eder: etiket ve maaş enflasyona yenilir, tesis yıpranır, ürün eskir, patronun geçim gideri işler.
- **İşe alım:** işçi zamanla bulunur, acemi başlar, mutsuzsa ayrılır. Dört kilit koltuk için her ay üç aday; özgeçmiş yanıltabilir, görüşme gerçeği gösterir. Yılda en çok iki ikramiye.
- **Bankalar:** dört banka, farklı kredi ve mevduat faizi, kredi notu, sabit taksitli kredi, 1–12 ay vadeli hesap.
- **Çatı holding:** üç farklı işten sonra açılır; Yönetim merkezinden toplu bakım, yenileme, etiket ve ikramiye.
- **Grup:** Türkiye 100 şirketlerinden ve sektör rakiplerinden %25, %50, %100 pay; Rekabet Kurulu onayı ve kuruluş stratejisi.
- **Finans şirketi:** $3 milyar net servette açılır; faiz, politika, mevduat, geciken alacak, yapılandırma ve icra.
- **Dünyadaki işletmeler:** Ülkelerin petrol, gaz, maden, liman gibi haklarını satın alma, borca sayma ya da rüşvet (şansa bağlı) ile alır; tempo, ekip, bakım, yatırım ve yöre payıyla yönetir (`src/game/fields.ts`, ekran `src/app/saha/[id].tsx`).
- **Dünya reklamı:** Yılda bir kez bütün dünyaya reklam (`src/game/worldAd.ts`, ekran `src/app/reklam.tsx`). Sitelere bir günde kitle, işletmelere geçici talep getirir; geçici kitle sitenin satış değerini şişirmez.
- **Devletler:** 2 milyar dolarlık oyuncu 64 gerçek ülkeye (olaylar kurgudur) kredi verir (`src/game/nations.ts`, ülke listesi `nationData.ts`, ekran `src/app/(tabs)/devlet.tsx`, alt menüde Ülkeler sekmesi). Savunma kredisi cepheyi, barış şartlı kredi ateşkesi iter; yenilen tarafın borcu batar. Etki, seçim ve halk hareketiyle yönetim değişir, dünya gücü 100’e kadar çıkar. Savaşın sonu fiyatlara adım adım yazılır ve taraf olan oyuncu ilgili piyasalarda kaldıraç kullanamaz.
- **Fon grubu:** oyuncunun verdiği parayı dört masa gerçek oyun fiyatlarından işletir (`src/game/fund.ts`, ekran `src/app/fon.tsx`). Pay sistemi, yönetim ücreti ve prim, üç yönetim tarzı, izne bağlı fiyat şişirme operasyonları ve Kurul cezası vardır.
- **İnternet siteleri:** altı tür; sunucu, ekip, tanıtım, reklam yoğunluğu ve yeni özellik kararları. Ziyaretçinin gördüğü sayfa canlı vitrinde izlenir (`src/ui/SitePreview.tsx`). Altı bölgeye yerel ekiple ya da makine çevirisiyle açılma, üç yabancı reklam ajansı, on iki hayalî yabancı ünlü, ücretli üyelik ve kullanıcı plaketleri `src/game/global.ts` içindedir.
- **Filo:** taşımacılıkta altı kara aracı, hava kargo aşamasında dört uçak; satın alma ya da kiralama.
- **Dünya gündemi:** savaş, salgın, enerji krizi, ticaret savaşı, finans krizi, kıtlık, yapay zekâ furyası; aylarca sürer, sektörleri ve hisseleri ayrı yönlere iter.
- **Tempo:** normal hızda bir gün 12 saniye sürer (sakin 15, hızlı 10); Ayarlar'dan sakin ya da hızlı seçilir.
- **Haberler ve söylentiler:** söylentilerin yaklaşık üçte ikisi gerçekleşir.
- **27 karar kartı, 85 dünya haberi:** grev, yangın, vergi incelemesi, siber saldırı, bavulla gelen ortak…
- **Rakipler:** her sektörde fiyat kıran, reklam atağına geçen ve batabilen üç hayalî firma.
- **Genel müdür:** üretimci, satışçı ya da maliyetçi; yetki verilirse şirketi kendisi yönetir.
- **Yaşam tarzı:** klasik otomobilden futbol kulübüne yedi prestij varlığı; marka gücü verir, bakım ister.
- **Raporlar:** aylık karne, yıl sonu raporu, istatistik ekranı.
- **Öğretici:** Nermin Usta ilk ayı 14 adımda birlikte oynatır, gereken ekrana kendisi götürür; Ayarlar'dan yeniden başlatılır.
- **İflas:** kasa 90 gün ekside kalırsa haciz gelir.

Fiyatlar canlı piyasadan değil, oyunun ekonomi modelinden gelir. Şirketler ve listelerdeki holdingler hayal ürünüdür; Dünya 100'ün adları gerçek devleri çağrıştırır, büyüklükleri Aralık 2026 piyasa değerlerine yakındır (`world.ts`).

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
| `src/game/market.ts`, `memes.ts`, `scenarios.ts` | Alım satım sürtünmesi, küçük coinler, dünya gündemi |
| `src/game/staff.ts`, `care.ts` | İşe alım ve kilit ekip; bakım, yenilik, etiket erimesi |
| `src/game/banks.ts`, `bank.ts`, `finance.ts` | Bankalar ve kredi notu; vadeli hesap ve taksit; oyuncunun finans şirketi |
| `src/game/group.ts`, `fleet.ts`, `sites.ts`, `global.ts`, `world.ts` | Grup şirketleri, taşımacılık filosu, internet siteleri ve yurt dışı, Dünya 100 |
| `src/clock.ts` | Oyun saati: gün içi an duraklatınca korunur |
| `src/ui/sim/` | İçeri girme simülasyonu: `plan.ts` ziyaretçi yolu, `ShopFloor`, `PlantFloor`; oda koordinatları `rooms-*.json` |
| `src/store.ts` | zustand deposu, otomatik kayıt |
| `src/ui/`, `src/app/` | Arayüz ve Expo Router ekranları |
| `src/game/people.ts` | Rakipler, genel müdür adayları, prestij varlıkları |
| `src/game/tutorial.ts`, `src/ui/Tutorial.tsx` | Öğretici adımları; hedefler `<TutorialTarget id>` ile işaretlenir |
| `src/sound.ts`, `src/settings.ts`, `src/ui/fx/` | Ses, ayarlar, kutlama ve hareketler |
| `src/ui/sceneArt.ts`, `artFiles.ts` | Üretilmiş görsel listesi (`tools/gorsel/kayit.py` yazar) |
| `src/__tests__/bot.ts` | Oyunu oynayan bot; denge testi bununla yapılır |

Rastgelelik durumu kayıtta tutulur: aynı kayıt ve aynı hamleler aynı sonucu verir. Kayıt yapısı değişirse `engine.ts` içindeki `SAVE_VERSION` artırılır ve göç adımı yazılır; eski kayıtlar korunur (v1–v4 → v5 testleri var). Depolama anahtarları ve `app.json` içindeki kimlikler oyunun eski adını (Sıfırdan Holding) taşır; kayıtlar kaybolmasın diye değiştirilmez.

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
