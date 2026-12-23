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
  /** Bulunulan ekrana göre vurgulanacak öğe */
  target: (path: string) => string | null;
}

const onFirm = (path: string) => path.startsWith('/sirket/');
const viaFirm = (id: string) => (path: string) => (onFirm(path) ? id : path === '/' ? 'sirket-karti' : 'sekme-sirketler');

export const TUTORIAL: TutorialStep[] = [
  { id: 'merhaba', title: 'Ben Nermin Usta', text: 'Kırk yıl esnaflık yaptım. İlk ayında yanındayım: birlikte bir dükkân açıp ilk kârını göreceğiz.', readOn: '', button: 'Başlayalım', target: () => null },
  { id: 'dukkan', title: 'İlk dükkânını aç', text: 'Bir sektör seç. Gıda ve tarım sakindir, başlangıç için iyidir.', done: (s) => s.firms.length > 0, target: (p) => (p === '/yeni' ? 'sektor-listesi' : p === '/' ? 'ilk-isletme' : 'sekme-sirketler') },
  { id: 'zaman', title: 'Zamanı başlat', text: 'Üstteki oynat düğmesine bas. Her saniye bir gün geçer; istediğin an duraklatabilirsin.', done: (s) => s.day >= 4, target: () => 'hiz' },
  { id: 'sirket', title: 'Dükkâna gir', text: 'Şirket kartına dokun. Bütün kararlarını orada vereceksin.', done: (_s, p) => onFirm(p), target: (p) => (p === '/' ? 'sirket-karti' : 'sekme-sirketler') },
  { id: 'reklam', title: 'Kendini duyur', text: 'Reklamı “Ulusal”a çıkar. Marka gücü ağır yükselir ama talebi kalıcı olarak artırır.', done: (s) => s.firms.some((f) => f.marketing >= 2), target: viaFirm('karar-reklam') },
  { id: 'fiyat', title: 'Fiyatını dene', text: 'Fiyatı bir adım artır ya da azalt, “Aylık tahmin”deki kârın nasıl değiştiğine bak.', done: (s) => s.firms.some((f) => f.price !== 1), target: viaFirm('karar-fiyat') },
  { id: 'arge', title: 'Kaliteye yatır', text: 'Bir kademe “Ar-Ge ve kalite” al. Kalite yükselmeden dükkân büyüyemez.', done: (s) => s.firms.some((f) => f.up.arge > 0), target: viaFirm('arge') },
  { id: 'ay', title: 'İlk ay sonunu gör', text: 'Zamanı biraz hızlandır. Ay bitince vergi kesilir ve karnen çıkar.', done: (s) => s.ledger.length > 0, target: () => 'hiz' },
  { id: 'altin', title: 'Paranı çalıştır', text: 'Piyasadan küçük bir miktar altın al. Enflasyon kasadaki parayı eritir; hepsini de tek yere koyma.', done: (s) => Object.keys(s.positions).length > 0, target: (p) => (p.startsWith('/varlik/') ? 'satin-al' : p === '/piyasa' ? 'varlik-altin' : 'sekme-piyasa') },
  { id: 'banka', title: 'Bankayla tanış', text: 'Banka sekmesine geç.', arrived: 'Kredi büyümeyi hızlandırır ama faizi her gün işler. Kural basit: faizin kârından küçük kalsın.', readOn: '/banka', target: (p) => (p === '/banka' ? null : 'sekme-banka') },
  { id: 'haber', title: 'Haberleri izle', text: 'Haberler sekmesine geç.', arrived: 'Petrol, kur, faiz ve rakipler buradan takip edilir. Söylentilerin hepsi doğru çıkmaz.', readOn: '/haberler', target: (p) => (p === '/haberler' ? null : 'sekme-haberler') },
  { id: 'zirve', title: 'Hedefin zirve', text: 'Son olarak Zirve sekmesine geç.', arrived: 'Kalite 45 ve yeterli nakitle imalathaneye, sonra fabrikaya geç. Fabrika ihracatı açar. Gerisi sende, patron!', readOn: '/zirve', button: 'Öğreticiyi bitir', target: (p) => (p === '/zirve' ? null : 'sekme-zirve') },
];
