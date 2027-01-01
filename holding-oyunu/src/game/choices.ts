import { SECTORS, UPGRADES } from './data';
import { monthlyWage, setupCost, workersNeeded } from './firm';
import { tl, usd } from './format';
import { PLEA } from './nationData';
import { NATION, solveLate, swapCover, swapRight } from './nations';
import { chance, clamp, rand } from './rng';
import { CONTROL } from './group';
import { restless, ROLES, staffPay } from './staff';
import type { Firm, GameState } from './types';

export interface ChoiceOption {
  label: string;
  /** Uygular ve sonucu tek cümleyle anlatır. s ve f taslaktır, doğrudan değiştirilir. */
  run: (s: GameState, f: Firm, amount: number, ref?: number) => string;
}
export interface Choice {
  id: string;
  icon: string;
  /** Kendi görseli yoksa kullanılacak görsel */
  art?: string;
  needsFirm: boolean;
  when?: (s: GameState, f: Firm | null) => boolean;
  amount: (s: GameState, f: Firm) => number;
  title: (f: Firm, s?: GameState) => string;
  body: (amount: number, f: Firm, s?: GameState) => string;
  options: ChoiceOption[];
}

const service = (f: Firm) => SECTORS[f.sector].service;
const cost = (f: Firm, s: GameState, share: number) => setupCost(f.sector, f.stage, s.macro.cpi) * share;
const pay = (s: GameState, x: number) => void (s.cash -= x);
const morale = (f: Firm, x: number) => void (f.morale = clamp(f.morale + x, 5, 100));
const brand = (f: Firm, x: number) => void (f.brand = clamp(f.brand + x, 0, 100));

/** Yönetimi oyuncuda olan en büyük grup şirketi */
const flagship = (s: GameState) => s.group.filter((x) => x.share >= CONTROL).sort((a, b) => b.worth - a.worth)[0];
const revalue = (s: GameState, k: number) => { const x = flagship(s); if (x) s.group = s.group.map((g) => (g === x ? { ...g, worth: g.worth * k } : g)); return x?.name ?? 'Grup şirketi'; };

const lateLoan = (s?: GameState) => s?.nations?.loans.find((l) => l.id === s.pending?.ref);
/** Saf hamlenin sonucunu taslağa yazar */
const apply = (s: GameState, r: { ok: true; state: GameState; message: string } | { ok: false; message: string }) => { if (r.ok) Object.assign(s, r.state); return r.message; };

export const CHOICES: Choice[] = [
  {
    // Rastgele çıkmaz: üç farklı iş kurulunca motor kendisi açar
    id: 'cati', icon: 'home-roof', art: 'olay-anlasma', needsFirm: false,
    when: () => false,
    amount: () => 0,
    title: () => 'Çatı holding olma vakti',
    body: (a) => `Üç ayrı işin oldu; her birini ayrı ayrı kovalamak zorlaşıyor. ${tl(a)} kuruluş gideriyle hepsini tek çatı altında toplayabilirsin: tek panel, toplu bakım ve ikramiye, %2 ucuz satın alma.`,
    options: [
      { label: 'Çatı holdinge geç', run: (s, _f, a) => { pay(s, a); s.roof = s.day; return `${s.holdingName} artık çatı holding. Yönetim merkezi ana sayfada.`; } },
      { label: 'Şimdi değil', run: () => 'Eskisi gibi devam. İstediğinde Yönetim merkezinden geçebilirsin.' },
    ],
  },
  {
    // Rastgele çıkmaz: büyük bir devlet kredisi gecikince motor açar
    id: 'devlet_borc', icon: 'bank', art: 'olay-devlet_kredi', needsFirm: false,
    when: () => false,
    amount: () => 0,
    title: (_f, s) => { const l = lateLoan(s); return l ? `${NATION[l.to].name} borcunu ödeyemiyor` : 'Bir ülke borcunu ödeyemiyor'; },
    body: (a, _f, s) => {
      const l = lateLoan(s);
      if (!s || !l?.offer) return `${tl(a)} alacağın gecikti. Ülke, borcuna karşılık bir işletme hakkı öneriyor.`;
      const { debt, worth } = swapCover(s, l, l.offer);
      return `Devlet başkanı arıyor: “${usd(l.usd)} borcu ödeyemeyiz. ${PLEA[l.offer]}” Hakkın değeri ${usd(worth)}, süresi 30 yıl. ${debt < l.usd * 0.999 ? `Borcun ${usd(debt)} kadarı silinir, gerisi kalır.` : 'Borcun tamamı silinir.'}`;
    },
    options: [
      { label: 'Hakkı devral', run: (s, _f, _a, ref) => { const l = s.nations?.loans.find((x) => x.id === ref); return l?.offer ? apply(s, swapRight(s, l.id, l.offer)) : 'Teklif geri çekildi.'; } },
      { label: 'Borcu 1 yıl uzat', run: (s, _f, _a, ref) => (ref === undefined ? 'Görüşme ertelendi.' : apply(s, solveLate(s, ref, 'uzat'))) },
      { label: 'Başka hak isteyeceğim', run: () => 'Ülkeler sekmesinde, Krediler bölümünde istediğin hakkı seçebilir ya da dava açabilirsin.' },
    ],
  },
  {
    id: 'grup', icon: 'domain', art: 'olay-vergi', needsFirm: false,
    when: (s) => !!flagship(s),
    amount: (s) => { const x = flagship(s); return x ? x.worth * s.macro.fx * 0.05 : 0; },
    title: () => 'Grup şirketin yardım istiyor',
    body: (a) => `En büyük kuruluşunun kasası daraldı. Yönetim, holdingden ${tl(a)} sermaye bekliyor.`,
    options: [
      { label: 'Sermaye koy', run: (s, _f, a) => { pay(s, a); return `${revalue(s, 1.07)} toparlandı, piyasa hamleyi beğendi.`; } },
      { label: 'Kemer sıkmasını iste', run: (s) => `${revalue(s, 0.93)} küçüldü ama ayakta kaldı.` },
      { label: 'Kendi hâline bırak', run: (s) => (chance(s, 0.4) ? `${revalue(s, 1)} kendi yağıyla kavruldu.` : `${revalue(s, 0.75)} büyük müşterilerini kaybetti, değeri eridi.`) },
    ],
  },
  {
    id: 'zam', icon: 'cash-plus', art: 'olay-mudur', needsFirm: true,
    when: (_s, f) => !!f && f.team.length > 0,
    amount: (s, f) => { const x = restless(f); return x ? staffPay(f, x, s.macro.cpi) * 0.18 : 0; },
    title: (f) => `${restless(f)?.name ?? 'Kilit eleman'} zam istiyor`,
    body: (a, f) => `${ROLES[restless(f)?.role ?? 'usta'].name} kapıyı çaldı: rakipten teklif almış. Kalmak için ayda ${tl(a)} fazlasını istiyor.`,
    options: [
      { label: 'Zammı ver', run: (_s, f) => { const x = restless(f); if (!x) return 'Konu kapandı.'; f.team = f.team.map((e) => (e === x ? { ...e, pay: e.pay * 1.18, loyalty: Math.min(95, e.loyalty + 30) } : e)); return `${x.name} yeni maaşıyla masasına döndü.`; } },
      { label: 'Bir defalık ikramiye öner', run: (s, f, a) => { const x = restless(f); if (!x) return 'Konu kapandı.'; pay(s, a * 2); f.team = f.team.map((e) => (e === x ? { ...e, loyalty: Math.min(95, e.loyalty + 12) } : e)); return `${x.name} ikramiyeyi aldı, şimdilik kalıyor.`; } },
      { label: 'Reddet', run: (s, f) => { const x = restless(f); if (!x) return 'Konu kapandı.'; if (chance(s, x.trait === 'sadik' ? 0.15 : 0.5)) { f.team = f.team.filter((e) => e !== x); return `${x.name} istifa etti. Koltuğu boş.`; } f.team = f.team.map((e) => (e === x ? { ...e, loyalty: Math.max(5, e.loyalty - 15) } : e)); return `${x.name} kaldı ama gönlü kırıldı.`; } },
    ],
  },
  {
    id: 'buyuk_siparis', icon: 'truck-delivery', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.08),
    title: (f) => `${f.name} için büyük sipariş`,
    body: (_a, f) => (service(f)
      ? `Kurumsal bir müşteri bir ay boyunca yüksek adetli ${SECTORS[f.sector].unit} istiyor ama vade uzun, tempo ağır.`
      : 'Büyük bir alıcı bir ay boyunca yüksek adetli alım yapmak istiyor ama vade ve teslim baskısı ağır.'),
    options: [
      { label: 'Kabul et, tam gaz çalış', run: (_s, f) => { f.boost = { mult: 1.5, days: 35 }; morale(f, -8); return 'Sipariş alındı: 35 gün talep %50 arttı, ekip yoruldu.'; } },
      { label: 'Yarısını kabul et', run: (_s, f) => { f.boost = { mult: 1.22, days: 35 }; return 'Temkinli büyüme: 35 gün talep %22 arttı.'; } },
      { label: 'Reddet', run: (_s, f) => { morale(f, 3); return 'Sipariş rakibe gitti, ekip rahat bir nefes aldı.'; } },
    ],
  },
  {
    id: 'grev', icon: 'bullhorn', needsFirm: true,
    when: (_s, f) => !!f && f.morale < 60 && f.stage >= 1,
    amount: (s, f) => f.workers * monthlyWage(f, s.macro.cpi) * 0.6,
    title: (f) => `${f.name} çalışanları greve hazırlanıyor`,
    body: (a) => `Sendika %10 zam istiyor. Bir defalık ${tl(a)} ikramiye de masada.`,
    options: [
      { label: 'Zammı ver', run: (_s, f) => { f.wage = clamp(Math.round((f.wage + 0.1) * 20) / 20, 0.8, 1.5); morale(f, 15); return 'Maaşlar %10 arttı, moral yükseldi.'; } },
      { label: 'İkramiye öde', run: (s, f, a) => { pay(s, a); morale(f, 8); return `${tl(a)} ikramiye ödendi, grev ertelendi.`; } },
      { label: 'Restini gör', run: (s, f) => { if (chance(s, 0.4)) { morale(f, -5); return 'Sendika geri adım attı ama kırgınlık kaldı.'; } f.closedDays = 12; morale(f, -12); return 'Grev başladı: işler 12 gün durdu.'; } },
    ],
  },
  {
    id: 'yangin', icon: 'fire', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.12),
    title: (f) => `${f.name}: yangın çıktı`,
    body: (a) => `Can kaybı yok. Hasarı hızla onarmak ${tl(a)} tutuyor.`,
    options: [
      { label: 'Hemen onar', run: (s, f, a) => { pay(s, a); f.closedDays = 3; return `${tl(a)} harcandı, işler 3 günde döner.`; } },
      { label: 'Kendi imkânlarımızla', run: (s, f, a) => { pay(s, a * 0.25); f.closedDays = 18; f.up.makine = Math.max(0, f.up.makine - 1); return 'İşler 18 gün duracak; bir donanım kademesi kaybedildi.'; } },
    ],
  },
  {
    id: 'vergi', icon: 'file-search', needsFirm: true, when: (s) => s.day > 120,
    amount: (s, f) => cost(f, s, 0.06),
    title: () => 'Vergi incelemesi',
    body: (a) => `Müfettişler geçmiş defterlerde eksik buldu. Uzlaşırsanız ${tl(a)} ödeyeceksiniz.`,
    options: [
      { label: 'Uzlaş ve öde', run: (s, _f, a) => { pay(s, a); return `${tl(a)} ödendi, dosya kapandı.`; } },
      { label: 'Mahkemeye git', run: (s, _f, a) => { if (chance(s, 0.45)) return 'Mahkeme sizi haklı buldu, ceza iptal.'; pay(s, a * 2); return `Dava kaybedildi: ${tl(a * 2)} ödendi.`; } },
    ],
  },
  {
    id: 'influencer', icon: 'cellphone-play', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.05),
    title: (f) => `${f.name} için ünlü yüz teklifi`,
    body: (a) => `Milyonlarca takipçili bir isim ${tl(a)} karşılığında sizi tanıtmak istiyor.`,
    options: [
      { label: 'Anlaş', run: (s, f, a) => { pay(s, a); if (chance(s, 0.68)) { brand(f, 13); return 'Video patladı! Marka gücü +13.'; } brand(f, -4); return 'Reklam samimiyetsiz bulundu. Marka gücü −4.'; } },
      { label: 'Teşekkür et, geç', run: () => 'Paranız cebinizde kaldı.' },
    ],
  },
  {
    id: 'saadet', icon: 'cash-fast', needsFirm: false, when: (s) => s.cash > 200_000,
    amount: (s) => s.cash * 0.2,
    title: () => '“Ayda %20 garanti kazanç”',
    body: (a) => `Şık takım elbiseli bir danışman, ${tl(a)} yatırırsanız paranızı dört ayda ikiye katlayacağını söylüyor.`,
    options: [
      { label: 'Yatır', run: (s, _f, a) => { pay(s, a); s.ventures = [...s.ventures, { day: s.day + 120, name: '“Garanti kazanç” fonu', amount: a, mult: chance(s, 0.08) ? 1.6 : 0 }]; return 'Para yatırıldı. Dört ay sonra belli olacak…'; } },
      { label: 'Lisansını sor', run: () => 'Danışman telefonu kapattı. Garanti getiri vaadi, dolandırıcılığın imzasıdır.' },
    ],
  },
  {
    id: 'girisim', icon: 'rocket-launch', needsFirm: false, when: (s) => s.cash > 300_000,
    amount: (s) => s.cash * 0.1,
    title: () => 'Genç girişimciler kapınızda',
    body: (a) => `Üç üniversiteli, yapay zekâlı lojistik yazılımı için ${tl(a)} tohum yatırımı arıyor. Çoğu girişim batar, bazısı uçar.`,
    options: [
      { label: 'Yatırım yap', run: (s, _f, a) => { pay(s, a); const r = rand(s); s.ventures = [...s.ventures, { day: s.day + 240, name: 'Lojistik girişimi', amount: a, mult: r < 0.6 ? 0 : r < 0.85 ? 1.4 : 7 }]; return 'Ortak oldunuz. Sonuç yaklaşık 8 ay sonra.'; } },
      { label: 'Pas geç', run: () => 'Girişimciler başka kapı çaldı.' },
    ],
  },
  {
    id: 'hammadde', icon: 'warehouse', needsFirm: true,
    amount: (s, f) => { const S = SECTORS[f.sector]; return f.last.demand * 20 * S.price * S.material * s.macro.cpi * 0.6; },
    when: (_s, f) => !!f && !service(f) && f.last.demand > 0,
    title: () => 'Batan rakipten ucuz mal',
    body: (a, f) => `Elinde kalan malı %40 indirimle satıyor. ${tl(a)} ödeyip ${f.name} deposuna 20 günlük stok koyabilirsiniz.`,
    options: [
      { label: 'Hepsini al', run: (s, f, a) => { pay(s, a); f.stock += f.last.demand * 20; return 'Depo doldu; önümüzdeki haftalarda üretim gideri düşecek.'; } },
      { label: 'Gerek yok', run: () => 'Mal başkasına satıldı.' },
    ],
  },
  {
    id: 'siber', icon: 'shield-alert', needsFirm: true, when: (_s, f) => !!f && f.stage >= 2,
    amount: (s, f) => cost(f, s, 0.05),
    title: (f) => `${f.name} sistemleri kilitlendi`,
    body: (a) => `Saldırganlar ${tl(a)} fidye istiyor. Yedekten dönmek zaman alacak.`,
    options: [
      { label: 'Yedekten dön', run: (_s, f) => { f.closedDays = 7; return 'İşler 7 gün durdu ama saldırgana para gitmedi.'; } },
      { label: 'Fidyeyi öde', run: (s, f, a) => { pay(s, a); if (chance(s, 0.35)) { f.closedDays = 9; return 'Para gitti, şifre gelmedi. İşler 9 gün durdu.'; } return 'Sistemler açıldı.'; } },
    ],
  },
  {
    id: 'mudur', icon: 'account-tie', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.1),
    title: () => 'Yetenekli kalite müdürü',
    body: (a, f) => `Rakibin yıldız kalite müdürü ${tl(a)} transfer ücretiyle ${f.name} ekibine katılabilir.`,
    options: [
      { label: 'Transfer et', run: (s, f, a) => { pay(s, a); f.up.arge = Math.min(12, f.up.arge + 1); f.quality = clamp(f.quality + 6, 0, 100); return 'Müdür geldi: Ar-Ge +1 kademe, kalite +6.'; } },
      { label: 'İçeriden terfi yap', run: (_s, f) => { morale(f, 8); return 'Ekip motive oldu: moral +8.'; } },
    ],
  },
  {
    id: 'cevre', icon: 'leaf', needsFirm: true, when: (_s, f) => !!f && !service(f) && f.stage >= 2,
    amount: (s, f) => cost(f, s, 0.07),
    title: (f) => `${f.name} bacası gündemde`,
    body: (a) => `Çevreciler filtre istiyor. Filtre sistemi ${tl(a)}.`,
    options: [
      { label: 'Filtreyi tak', run: (s, f, a) => { pay(s, a); brand(f, 6); f.up.enerji = Math.min(12, f.up.enerji + 1); return 'Örnek tesis seçildiniz: marka +6, enerji verimliliği +1.'; } },
      { label: 'Görmezden gel', run: (s, f, a) => { if (chance(s, 0.5)) { pay(s, a * 0.8); brand(f, -10); return `Ceza kesildi: ${tl(a * 0.8)}. Marka gücü −10.`; } return 'Konu şimdilik kapandı.'; } },
    ],
  },
  {
    id: 'tesvik', icon: 'hand-coin', needsFirm: true, when: (_s, f) => !!f && f.up.makine < 12,
    amount: (s, f) => cost(f, s, UPGRADES.makine.cost * 0.5),
    title: () => 'Yatırım teşviki',
    body: (a) => `Kalkınma ajansı yeni donanımın yarısını karşılıyor. Sizin payınız ${tl(a)}.`,
    options: [
      { label: 'Başvur', run: (s, f, a) => { pay(s, a); f.up.makine += 1; f.workers = Math.min(f.workers, workersNeeded(f)); return 'Donanım ve kapasite +1 kademe.'; } },
      { label: 'Şimdi değil', run: () => 'Teşvik başvuru süresi doldu.' },
    ],
  },
  {
    id: 'dayanisma', icon: 'hand-heart', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.03),
    title: () => 'Afet bölgesinden çağrı',
    body: (a) => `Yardım tırları göndermek ${tl(a)} tutuyor.`,
    options: [
      { label: 'Tırları gönder', run: (s, f, a) => { pay(s, a); brand(f, 5); morale(f, 6); return 'Yardım ulaştı. Marka +5, moral +6.'; } },
      { label: 'Bütçe yok', run: (_s, f) => { morale(f, -3); return 'Çalışanlar biraz hayal kırıklığına uğradı.'; } },
    ],
  },
  {
    id: 'kira', icon: 'key-variant', needsFirm: true, when: (_s, f) => !!f && f.stage <= 2,
    amount: (s, f) => cost(f, s, 0.05),
    title: (f) => `${f.name} için kira krizi`,
    body: (a) => `Mal sahibi ${tl(a)} hava parası istiyor, yoksa yeri başkasına verecek.`,
    options: [
      { label: 'Öde, yerinde kal', run: (s, _f, a) => { pay(s, a); return `${tl(a)} ödendi, sözleşme yenilendi.`; } },
      { label: 'Taşın', run: (_s, f) => { f.closedDays = 6; brand(f, -4); return 'Taşınma işleri 6 gün durdurdu, bazı müşteriler yeni adresi bulamadı.'; } },
    ],
  },
  {
    id: 'cirak', icon: 'school', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.03),
    title: () => 'Meslek lisesinden iş birliği',
    body: (a, f) => `Öğrenciler ${f.name} bünyesinde staj yapmak istiyor. Eğitim köşesi ${tl(a)}.`,
    options: [
      { label: 'Köşeyi kur', run: (s, f, a) => { pay(s, a); morale(f, 7); brand(f, 3); return 'Ekip gururlandı: moral +7, marka +3.'; } },
      { label: 'Şimdilik hayır', run: () => 'Okul başka bir firmayla anlaştı.' },
    ],
  },
  {
    id: 'iade', icon: 'package-variant-remove', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.06),
    title: (f) => (service(f) ? `${f.name} müşterileri şikâyetçi` : `${f.name} ürünlerinde hata çıktı`),
    body: (a, f) => (service(f) ? `Bir haftalık hizmet aksamış. Herkesin parasını iade etmek ${tl(a)} tutuyor.` : `Bir parti kusurlu. Geri toplamak ${tl(a)} tutuyor.`),
    options: [
      { label: 'Zararı üstlen, telafi et', run: (s, f, a) => { pay(s, a); brand(f, 4); return 'Dürüstlüğünüz konuşuldu. Marka +4.'; } },
      { label: 'Sessiz kal', run: (s, f) => { if (chance(s, 0.55)) { brand(f, -16); return 'Şikâyetler yayıldı. Marka gücü −16.'; } return 'Kimse fark etmedi. Bu sefer.'; } },
    ],
  },
  {
    id: 'patent', icon: 'scale-balance', needsFirm: true, when: (_s, f) => !!f && f.stage >= 1,
    amount: (s, f) => cost(f, s, 0.04),
    title: () => 'Rakip fikrinizi kopyaladı',
    body: (a) => `Avukatlar davayı güçlü buluyor. Masraf ${tl(a)}.`,
    options: [
      { label: 'Dava aç', run: (s, f, a) => { pay(s, a); if (chance(s, 0.6)) { s.cash += a * 2; brand(f, 4); return `Dava kazanıldı: ${tl(a * 2)} tazminat, marka +4.`; } return 'Mahkeme benzerliği yeterli bulmadı, masraf boşa gitti.'; } },
      { label: 'Uğraşma', run: (_s, f) => { brand(f, -4); return 'Piyasada iki benzer marka var artık. Marka −4.'; } },
    ],
  },
  {
    id: 'elektrik', icon: 'transmission-tower-off', needsFirm: true, when: (_s, f) => !!f && f.stage >= 1,
    amount: (s, f) => cost(f, s, 0.04),
    title: () => 'Bölgede elektrik kesintisi',
    body: (a, f) => `Trafo yandı. ${f.name} için jeneratör kiralamak ${tl(a)}.`,
    options: [
      { label: 'Jeneratör kirala', run: (s, _f, a) => { pay(s, a); return 'İşler aksamadan sürüyor.'; } },
      { label: 'Onarımı bekle', run: (_s, f) => { f.closedDays = 5; return 'İşler 5 gün duracak.'; } },
    ],
  },
  {
    id: 'belgesel', icon: 'television-play', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.01),
    title: () => 'Televizyon kapıda',
    body: (_a, f) => `“${service(f) ? 'Perde Arkası' : 'Nasıl Üretiliyor'}” ekibi ${f.name} bünyesinde çekim yapmak istiyor.`,
    options: [
      { label: 'Kapıları aç', run: (s, f) => { if (f.quality + f.morale > 100 || chance(s, 0.4)) { brand(f, 8); return 'Bölüm çok izlendi. Marka +8.'; } brand(f, -6); return 'Kameralar arka taraftaki dağınıklığı gösterdi. Marka −6.'; } },
      { label: 'Kibarca reddet', run: () => 'Ekip komşu işletmeye gitti.' },
    ],
  },
  {
    id: 'kres', icon: 'baby-face-outline', needsFirm: true, when: (_s, f) => !!f && f.stage >= 2,
    amount: (s, f) => cost(f, s, 0.03),
    title: (f) => `${f.name} çalışanları kreş istiyor`,
    body: (a) => `Tesis içinde kreş kurmak ${tl(a)}.`,
    options: [
      { label: 'Kreşi kur', run: (s, f, a) => { pay(s, a); morale(f, 15); brand(f, 2); return 'Moral +15, marka +2.'; } },
      { label: 'Bütçe ayıramayız', run: (_s, f) => { morale(f, -6); return 'Moral −6.'; } },
    ],
  },
  {
    id: 'tedarikci', icon: 'handshake', needsFirm: true, when: (_s, f) => !!f && !service(f) && f.last.demand > 0,
    amount: (s, f) => { const S = SECTORS[f.sector]; return f.last.demand * 12 * S.price * S.material * s.macro.cpi * 0.9; },
    title: () => 'Tedarikçi zorda',
    body: (a) => `Yılların tedarikçisi ayakta kalmak için ${tl(a)} peşin istiyor. Karşılığı 12 günlük mal.`,
    options: [
      { label: 'Destek ol', run: (s, f, a) => { pay(s, a); f.stock += f.last.demand * 12; morale(f, 3); return 'Mal depoda, dostluk baki.'; } },
      { label: 'Başkasını bul', run: (s, f) => { if (chance(s, 0.5)) { f.closedDays = 4; return 'Yeni tedarikçi gecikti, üretim 4 gün durdu.'; } return 'Yeni tedarikçi sorunsuz başladı.'; } },
    ],
  },
  {
    id: 'akraba', icon: 'account-question', needsFirm: true,
    amount: (s, f) => cost(f, s, 0.01),
    title: () => 'Kuzen iş istiyor',
    body: (_a, f) => `Bayramda söz verilmiş: kuzeniniz ${f.name} ekibinin başına geçmek istiyor.`,
    options: [
      { label: 'Aileden sayılır, al', run: (s, f) => { if (chance(s, 0.35)) { morale(f, 5); return 'Kuzen çalışkan çıktı! Moral +5.'; } morale(f, -7); f.quality = clamp(f.quality - 3, 0, 100); return 'Düzen altüst oldu: moral −7, kalite −3.'; } },
      { label: 'Herkes gibi başvursun', run: (_s, f) => { morale(f, 3); return 'Aile yemeği gergin geçti ama ekip adaletinizi takdir etti. Moral +3.'; } },
    ],
  },
  {
    id: 'fuar', icon: 'earth', needsFirm: true, when: (_s, f) => !!f && f.stage >= 2,
    amount: (s, f) => cost(f, s, 0.04),
    title: () => 'Uluslararası fuar daveti',
    body: (a, f) => `${f.name} için stant ${tl(a)}. Yabancı alıcılar orada olacak.`,
    options: [
      { label: 'Stant aç', run: (s, f, a) => {
        pay(s, a);
        const open = Object.keys(f.exports) as (keyof typeof f.exports)[];
        if (open.length === 0) { brand(f, 6); return 'Yurt dışı pazarınız yok ama tanınırlık arttı. Marka +6.'; }
        for (const c of open) f.exports[c] = Math.min(100, (f.exports[c] ?? 0) + 10);
        return 'Yeni alıcılar bulundu: açık pazarların hepsinde pay +10.';
      } },
      { label: 'Bu yıl gitme', run: () => 'Stant bir rakibe verildi.' },
    ],
  },
  {
    id: 'kara_para', icon: 'incognito', needsFirm: true, when: (s) => s.day > 200,
    amount: (s, f) => cost(f, s, 0.1),
    title: () => 'Bavulla gelen ortak',
    body: (a, f) => `Tanımadığınız biri, ${f.name} hesaplarından para geçirmenize karşılık ${tl(a)} öneriyor.`,
    options: [
      { label: 'Parayı al', run: (s, f, a) => { if (chance(s, 0.5)) { pay(s, a * 2); brand(f, -18); return `Soruşturma açıldı: ${tl(a * 2)} ceza, marka −18.`; } s.cash += a; return 'Para kasada. Uykunuz kaçtı.'; } },
      { label: 'Kapıyı göster ve ihbar et', run: (_s, f) => { brand(f, 2); return 'Doğru olanı yaptınız. Marka +2.'; } },
    ],
  },
];
