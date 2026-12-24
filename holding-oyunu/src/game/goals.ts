import { netWorthUsd } from './wealth';
import { rankIn } from './rich';
import type { GameState } from './types';

export interface Goal {
  id: string;
  title: string;
  hint: string;
  done: (s: GameState) => boolean;
}
const top = (s: GameState) => Math.max(-1, ...s.firms.map((f) => f.stage));

export const GOALS: Goal[] = [
  { id: 'ilk', title: 'İlk işletmeni aç', hint: 'Sektörlerden birini seç; her birinin huyu ayrı.', done: (s) => s.firms.length > 0 },
  { id: 'kar', title: 'Bir ayı kârla kapat', hint: 'Fiyatı, kadroyu ve pazarlamayı ayarla.', done: (s) => s.ledger.some((m) => m.profit > 0) },
  { id: 'arge', title: 'Kaliteyi 45’e çıkar', hint: 'Ar-Ge ve kaliteye yatırım yap; büyümenin şartı.', done: (s) => s.firms.some((f) => f.quality >= 45) },
  { id: 'kampanya', title: 'İlk kampanyanı başlat', hint: 'Boş kapasite varken yapılan kampanya en çok kazandırır.', done: (s) => s.firms.some((f) => Object.keys(f.cooldowns).length > 0) },
  { id: 'ekip', title: 'İlk kilit elemanını işe al', hint: 'Şirket sayfasındaki “Ekip ve işe alım”dan adaylarla görüş.', done: (s) => s.firms.some((f) => f.team.length > 0) },
  { id: 'magaza', title: 'Mağazanı büyüt', hint: 'Orta boy mağaza daha çok müşteri çeker, şubelerin yolunu açar.', done: (s) => s.firms.some((f) => f.store >= 1) },
  { id: 'imalat', title: 'İmalathaneye geç', hint: 'Para biriktir ya da bankadan kredi kullan.', done: (s) => top(s) >= 1 },
  { id: 'yatirim', title: 'İlk yatırımını yap', hint: 'Piyasa sekmesinden altın, döviz ya da hisse al.', done: (s) => Object.keys(s.positions).length > 0 },
  { id: 'sube', title: 'İlk şubeni aç', hint: 'Merkez orta boya gelince şube açılabilir.', done: (s) => s.firms.some((f) => f.branches >= 1) },
  { id: 'fabrika', title: 'Fabrika ölçeğine çık', hint: 'Bu ölçek yurt dışı satış kapısını açar.', done: (s) => top(s) >= 2 },
  { id: 'ihracat', title: 'İlk ihracatını yap', hint: 'Şirket sayfasında bir ülkeye gir.', done: (s) => s.firms.some((f) => Object.keys(f.exports).length > 0) },
  { id: 'ikinci', title: 'İkinci sektöre gir', hint: 'Riski dağıt: her sektör krize farklı tepki verir.', done: (s) => s.firms.length >= 2 },
  { id: 'milyon', title: 'Dolar milyoneri ol', hint: 'Net servetin 1 milyon doları geçsin.', done: (s) => netWorthUsd(s) >= 1e6 },
  { id: 'entegre', title: 'Entegre tesise yüksel', hint: 'ABD ve Almanya pazarları burada açılır.', done: (s) => top(s) >= 3 },
  { id: 'zincir', title: 'On şubeli zincir kur', hint: 'Bütün şirketlerinin şubeleri sayılır.', done: (s) => s.firms.reduce((n, f) => n + f.branches, 0) >= 10 },
  { id: 'amiral', title: 'Amiral mağazanı aç', hint: 'Bir mağazayı “Çok büyük” boya getir.', done: (s) => s.firms.some((f) => f.store >= 3) },
  { id: 'ortak', title: 'Türkiye 100’den bir şirkete ortak ol', hint: 'Zirve sekmesindeki “Holding grubu”na gir.', done: (s) => s.group.length > 0 },
  { id: 'cati', title: 'Çatı holding ol', hint: 'Üç farklı iş kur, sonra tek çatı altında topla.', done: (s) => s.roof !== null },
  { id: 'site', title: 'Yüz bin kullanıcılı siten olsun', hint: 'İnternet sitesi kur; sunucusunu ve ekibini büyüt.', done: (s) => s.sites.some((x) => x.users >= 1e5) },
  { id: 'tr100', title: 'Türkiye 100 listesine gir', hint: 'Zirve sekmesinden sınırı takip et.', done: (s) => rankIn(s.rich.tr, netWorthUsd(s)) !== null },
  { id: 'kuresel', title: 'Küresel marka yarat', hint: 'Bir şirketi son aşamaya taşı.', done: (s) => top(s) >= 5 },
  { id: 'milyar', title: 'Dolar milyarderi ol', hint: 'Net servet 1 milyar dolar.', done: (s) => netWorthUsd(s) >= 1e9 },
  { id: 'grup', title: 'Üç alt şirketli holding ol', hint: 'Tamamı senin olan üç kuruluş gerekir.', done: (s) => s.group.filter((x) => x.share >= 1).length >= 3 },
  { id: 'finans', title: 'Kendi finans şirketini aç', hint: '$3 milyar net servetle lisans alınır.', done: (s) => s.finance !== null },
  { id: 'dunya', title: 'Dünya 100 listesine gir', hint: 'Dünya devleri çok büyük. Tutan bir sosyal ağ ya da video sitesi yolu kısaltır.', done: (s) => rankIn(s.rich.world, netWorthUsd(s)) !== null },
  { id: 'zirve', title: 'Türkiye’nin bir numarası ol', hint: 'Zirvede tek holdinge yer var.', done: (s) => rankIn(s.rich.tr, netWorthUsd(s)) === 1 },
];
