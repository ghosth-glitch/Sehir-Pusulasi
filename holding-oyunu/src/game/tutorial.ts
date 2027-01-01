import type { GameState } from './types';

export interface TutorialStep {
  id: string;
  title: string;
  text: string;
  /** Hedef ekrana gelinince gösterilen metin */
  arrived?: string;
  /** "Anladım" düğmesiyle geçilen adımın ekranı ('' = her yerde) */
  readOn?: string;
  button?: string;
  /** Hamleyle geçilen adımın koşulu */
  done?: (s: GameState, path: string) => boolean;
  /** Adım başlayınca kendiliğinden açılacak ekran */
  go?: (s: GameState) => string | null;
  /** Bulunulan ekrana göre vurgulanacak öğe */
  target: (path: string) => string | null;
}

const onFirm = (path: string) => path.startsWith('/sirket/');
const toFirm = (s: GameState) => (s.firms.length ? `/sirket/${s.firms[0].id}` : null);
const viaFirm = (id: string) => (path: string) => (onFirm(path) ? id : path === '/' ? 'sirket-karti' : 'sekme-sirketler');

export const TUTORIAL: TutorialStep[] = [
  { id: 'merhaba', title: 'Ben Nermin Usta', text: 'Kırk yıl esnaflık yaptım. İlk ayında yanındayım: birlikte bir dükkân açıp ilk kârını göreceğiz.', readOn: '', button: 'Başlayalım', target: () => null },
  { id: 'dukkan', title: 'İlk dükkânını aç', text: 'Bir sektör seç. Gıda ve tarım sakindir, başlangıç için iyidir.', done: (s) => s.firms.length > 0, go: () => '/yeni', target: (p) => (p === '/yeni' ? 'sektor-listesi' : p === '/' ? 'ilk-isletme' : 'sekme-sirketler') },
  { id: 'zaman', title: 'Zamanı başlat', text: 'Üstteki oynat düğmesine bas. Bir gün yaklaşık on iki saniye sürer; istediğin an duraklatabilir, yanındaki düğmelerle hızlandırabilirsin.', done: (s) => s.day >= 1, target: () => 'hiz' },
  { id: 'sirket', title: 'Dükkâna gir', text: 'Şirket kartına dokun. Bütün kararlarını orada vereceksin.', done: (_s, p) => onFirm(p) || p.startsWith('/icerisi/'), go: () => '/', target: (p) => (p === '/' ? 'sirket-karti' : 'sekme-sirketler') },
  { id: 'icerisi', title: 'İçeriyi seyret', text: '“İçeri gir”e dokun, müşterilerini izle.', arrived: 'Müşteri bakar, beğenirse kasaya gider. Almadan çıkan nedenini söyler; ona göre fiyatını, kaliteni ve kadronu ayarla.', readOn: '/icerisi', go: toFirm, target: (p) => (p.startsWith('/icerisi/') ? null : viaFirm('iceri-gir')(p)) },
  { id: 'reklam', title: 'Kendini duyur', text: 'Reklamı “Ulusal”a çıkar. Marka gücü ağır yükselir ama talebi kalıcı olarak artırır.', done: (s) => s.firms.some((f) => f.marketing >= 2), go: toFirm, target: viaFirm('karar-reklam') },
  { id: 'fiyat', title: 'Fiyatını dene', text: 'Fiyatı bir adım artır ya da azalt, “Aylık tahmin”deki kârın nasıl değiştiğine bak.', done: (s) => s.firms.some((f) => f.priceGoal !== 1), go: toFirm, target: viaFirm('karar-fiyat') },
  { id: 'arge', title: 'Kaliteye yatır', text: 'Bir kademe “Ar-Ge ve kalite” al. Kalite yükselmeden dükkân büyüyemez.', done: (s) => s.firms.some((f) => f.up.arge > 0), go: toFirm, target: viaFirm('arge') },
  { id: 'rapor', title: 'Satış raporunu oku', text: 'Günlük satış raporunu aç.', arrived: 'Her gün ne sattığın, kaç müşteriyi kaçırdığın ve satışı artıracak işler burada. En üstteki öneri en çok kazandırandır.', readOn: '/rapor', go: () => '/rapor', target: () => null },
  { id: 'altin', title: 'Paranı çalıştır', text: 'Küçük bir miktar altın al. Enflasyon kasadaki parayı eritir; hepsini de tek yere koyma. Bugün aldığını yarın satabilirsin.', done: (s) => Object.keys(s.positions).length > 0, go: () => '/varlik/altin', target: (p) => (p.startsWith('/varlik/') ? 'satin-al' : p === '/piyasa' ? 'varlik-altin' : 'sekme-piyasa') },
  { id: 'banka', title: 'Bankayla tanış', text: 'Banka sekmesine geç.', arrived: 'Kredi büyümeyi hızlandırır ama faizi her gün işler. Kural basit: faizin kârından küçük kalsın.', readOn: '/banka', go: () => '/banka', target: (p) => (p === '/banka' ? null : 'sekme-banka') },
  { id: 'haber', title: 'Haberleri izle', text: 'Haberler sekmesine geç.', arrived: 'Petrol, kur, faiz ve rakipler buradan takip edilir. Söylentilerin hepsi doğru çıkmaz.', readOn: '/haberler', go: () => '/haberler', target: (p) => (p === '/haberler' ? null : 'sekme-haberler') },
  { id: 'ay', title: 'İlk ay sonunu gör', text: 'En sağdaki düğmeyle zamanı hızlandır. Ay bitince vergi kesilir ve karnen çıkar. Beklerken dükkânının içini gez ya da ekibine göz at.', done: (s) => s.ledger.length > 0, target: () => 'hiz' },
  { id: 'zirve', title: 'Hedefin zirve', text: 'Son olarak Zirve sekmesine geç.', arrived: 'Kalite 45 ve yeterli nakitle ikinci aşamaya, sonra üçüncüye geç. Üçüncü aşama yurt dışını açar. Zenginleşince bu listedeki şirketleri de satın alabilirsin. Gerisi sende, patron!', readOn: '/zirve', button: 'Öğreticiyi bitir', go: () => '/zirve', target: (p) => (p === '/zirve' ? null : 'sekme-zirve') },
];

/** Oyuncu adımın istediğini yapmış ya da istenen ekrana kendisi gelmişse yeri değiştirilmez */
export const settled = (step: TutorialStep, s: GameState, path: string) => (step.readOn ? path.startsWith(step.readOn) : !!step.done?.(s, path));
