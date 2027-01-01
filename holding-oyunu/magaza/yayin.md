# Mağazaya çıkış

## Hazır olanlar

- `eas.json`: `production` profili Android için AAB, iOS için mağaza derlemesi üretir; derleme numarası EAS'ta artar.
- `app.json`: iOS şifreleme beyanı ve gizlilik bildirimi (izleme yok, toplanan veri yok).
- Oyun internet istemez; veri toplamaz, reklam ve satın alma içermez. Kayıt yalnız cihazdadır.

## Hesap sahibinin yapacakları

1. Expo hesabı aç, `npx eas-cli@latest init` ile projeyi bağla.
2. Apple Developer Program ve Google Play Console hesaplarını aç.
3. `npx eas-cli@latest build --profile preview --platform android` ile APK alıp gerçek telefonda dene.
4. `npx eas-cli@latest build --profile production --platform all`, ardından `npx eas-cli@latest submit`.
5. Gizlilik metnini bir web adresinde yayımla; iki mağaza da adres ister.
6. Yaş derecelendirme formlarını doldur. Oyunda gerçek parayla bahis ya da ödül yoktur; kripto ve borsa kurgusaldır.

## Yayından önce karara bağlanacaklar

- **Kimlik:** paket adı `com.sifirdanholding.app`. İlk yayından sonra değiştirilemez.
- **Ad:** “Siftah” adının iki mağazada ve marka sicilinde boş olduğu denetlenmedi.
- **Çağrışımlı adlar:** Dünya 100 listesi (`src/game/world.ts`) ve araç modelleri (`src/game/fleet.ts`) gerçek markaları andırır. Marka sahibi itiraz edebilir, mağaza incelemesi takılabilir. Risk istenmezse bu iki dosyadaki adlar değiştirilir; kayıtlar etkilenmez.

## Mağaza metni (Türkçe)

**Ad:** Siftah

**Kısa açıklama:** Tek dükkânla başla, holding kur. Üret, yatır, büyü, zirveye çık.

**Açıklama:**
Küçük bir dükkânın kepengini aç, ilk siftahını yap. Fiyatını, ekibini ve reklamını kendin ayarla; dükkânı fabrikaya, fabrikayı dünya markasına çevir.

- 13 sektör ve 6 tür internet sitesi; siteni dünyaya aç, yabancı ajans ve ünlülerle anlaş
- Kamyondan kargo uçağına kendi filon
- Hisse, altın, döviz ve bir gecede çakılıp bir sabah dirilen coinler
- Kendi analist ekibin, otomatik emirlerin ve kendi coinin
- Savaş, salgın ve petrol krizleriyle değişen bir dünya
- Rakiplerini satın al, çatı holdingini kur, kendi finans şirketini aç

Oyundaki piyasalar ve şirketler kurgusaldır; gerçek para kazandırmaz, yatırım tavsiyesi değildir.

## Gizlilik metni taslağı

Siftah kişisel veri toplamaz, saklamaz ve kimseyle paylaşmaz. Oyun kaydı ve ayarlar yalnızca cihazında durur; uygulamayı silersen onlar da silinir. Oyunda reklam, izleme aracı ve hesap açma yoktur.
