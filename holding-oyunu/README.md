# Sıfırdan Holding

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

- **8 sektör:** gıda, tekstil, mobilya, elektronik, otomotiv, kozmetik, tarım, yapı malzemesi. Her birinin hammadde bağımlılığı, mevsimi, fiyat esnekliği ve kriz duyarlılığı farklıdır.
- **6 aşama:** dükkân → imalathane → fabrika → entegre tesis → sanayi grubu → küresel marka. İhracat fabrikada, halka arz entegre tesiste açılır.
- **Ekonomi:** büyüme/durgunluk/kriz döngüsü, enflasyon, merkez bankası faizi, dolar kuru, navlun.
- **13 yatırım aracı:** altın, gümüş, petrol, bakır, buğday, dolar, Bitcoin, endeks fonu ve 5 hayalî hisse. Tekil hisseler tamamen batabilir.
- **Haberler ve söylentiler:** söylentilerin yaklaşık üçte ikisi gerçekleşir.
- **Karar kartları:** grev, yangın, vergi incelemesi, dolandırıcı teklifi, tohum yatırımı…
- **İflas:** kasa 90 gün ekside kalırsa haciz gelir.

Fiyatlar canlı piyasadan değil, oyunun ekonomi modelinden gelir. Şirketler ve zenginler listesindeki kişiler hayal ürünüdür.

## Kod

| Yol | İçerik |
| --- | --- |
| `src/game/data.ts` | Sektör, aşama, ülke ve yatırım aracı verileri; denge ayarları |
| `src/game/economy.ts` | Makro ekonomi, piyasa fiyatları, haberler |
| `src/game/firm.ts` | Bir şirketin günü: üretim, talep, maliyet, değerleme |
| `src/game/engine.ts` | `advanceDay` ve oyuncu hamleleri (saf fonksiyonlar) |
| `src/game/choices.ts`, `newsEvents.ts` | Karar kartları ve dünya olayları |
| `src/store.ts` | zustand deposu, otomatik kayıt |
| `src/ui/`, `src/app/` | Arayüz ve Expo Router ekranları |
| `src/__tests__/bot.ts` | Oyunu oynayan bot; denge testi bununla yapılır |

Rastgelelik durumu kayıtta tutulur: aynı kayıt ve aynı hamleler aynı sonucu verir. Kayıt yapısı değişirse `engine.ts` içindeki `SAVE_VERSION` artırılmalıdır (şu an eski sürüm kayıtlar yüklenmez, oyun baştan başlar).
