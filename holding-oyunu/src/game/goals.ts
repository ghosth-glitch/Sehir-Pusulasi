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
  { id: 'ilk', title: 'İlk işletmeni aç', hint: 'Sekiz sektörden birini seç.', done: (s) => s.firms.length > 0 },
  { id: 'kar', title: 'Bir ayı kârla kapat', hint: 'Fiyatı, kadroyu ve pazarlamayı ayarla.', done: (s) => s.ledger.some((m) => m.profit > 0) },
  { id: 'arge', title: 'Kaliteyi 45’e çıkar', hint: 'Ar-Ge ve kaliteye yatırım yap; büyümenin şartı.', done: (s) => s.firms.some((f) => f.quality >= 45) },
  { id: 'imalat', title: 'İmalathaneye geç', hint: 'Para biriktir ya da bankadan kredi kullan.', done: (s) => top(s) >= 1 },
  { id: 'yatirim', title: 'İlk yatırımını yap', hint: 'Piyasa sekmesinden altın, döviz ya da hisse al.', done: (s) => Object.keys(s.positions).length > 0 },
  { id: 'fabrika', title: 'Fabrikanı kur', hint: 'Fabrika ihracat kapısını açar.', done: (s) => top(s) >= 2 },
  { id: 'ihracat', title: 'İlk ihracatını yap', hint: 'Şirket sayfasında bir ülkeye gir.', done: (s) => s.firms.some((f) => Object.keys(f.exports).length > 0) },
  { id: 'ikinci', title: 'İkinci sektöre gir', hint: 'Riski dağıt: her sektör krize farklı tepki verir.', done: (s) => s.firms.length >= 2 },
  { id: 'milyon', title: 'Dolar milyoneri ol', hint: 'Net servetin 1 milyon doları geçsin.', done: (s) => netWorthUsd(s) >= 1e6 },
  { id: 'entegre', title: 'Entegre tesise yüksel', hint: 'ABD ve Almanya pazarları burada açılır.', done: (s) => top(s) >= 3 },
  { id: 'tr100', title: 'Türkiye 100 listesine gir', hint: 'Zirve sekmesinden sınırı takip et.', done: (s) => rankIn(s.rich.tr, netWorthUsd(s)) !== null },
  { id: 'kuresel', title: 'Küresel marka yarat', hint: 'Bir şirketi son aşamaya taşı.', done: (s) => top(s) >= 5 },
  { id: 'milyar', title: 'Dolar milyarderi ol', hint: 'Net servet 1 milyar dolar.', done: (s) => netWorthUsd(s) >= 1e9 },
  { id: 'dunya', title: 'Dünya 100 listesine gir', hint: 'Birden çok küresel marka gerekebilir.', done: (s) => rankIn(s.rich.world, netWorthUsd(s)) !== null },
  { id: 'zirve', title: 'Türkiye’nin en zengini ol', hint: 'Zirvede tek kişilik yer var.', done: (s) => rankIn(s.rich.tr, netWorthUsd(s)) === 1 },
];
