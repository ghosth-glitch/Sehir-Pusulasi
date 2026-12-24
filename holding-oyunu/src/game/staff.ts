import { BASE_WAGE } from './data';
import { addNews } from './economy';
import { baseRevenue, monthlyWage, workersNeeded } from './firm';
import { chance, clamp, pick, rand } from './rng';
import type { Employee, Firm, GameState, StaffRole, StaffTrait } from './types';

/* İşe alım. İki katman vardır: kadroyu dolduran işçiler (bulunur, eğitilir, bazen ayrılır)
   ve adıyla tanınan kilit elemanlar (özgeçmiş yanıltabilir, görüşme gerçeği gösterir). */

export const ROLES: Record<StaffRole, { name: string; icon: string; rate: number; effect: (n: number) => string }> = {
  usta: { name: 'Ustabaşı', icon: 'account-hard-hat', rate: 0.03, effect: (n) => `Kapasite +%${Math.round(n * 100)}` },
  satis: { name: 'Satış sorumlusu', icon: 'handshake', rate: 0.03, effect: (n) => `İç talep +%${Math.round(n * 100)}` },
  alim: { name: 'Satın almacı', icon: 'cart-arrow-down', rate: 0.018, effect: (n) => `Hammadde gideri −%${Math.round(n * 100)}` },
  ik: { name: 'İnsan kaynakları', icon: 'account-heart', rate: 0.12, effect: (n) => `İşten ayrılma −%${Math.round(n * 100)}, alım hızı +%${Math.round(n * 100)}` },
};
export const ROLE_IDS = Object.keys(ROLES) as StaffRole[];

export const TRAITS: Record<StaffTrait, { name: string; note: string }> = {
  caliskan: { name: 'Çalışkan', note: 'İlk gelen, son çıkan. Etkisi %20 fazla.' },
  sadik: { name: 'Sadık', note: 'Önceki işinde yıllarca kalmış. Kolay ayrılmaz.' },
  hirsli: { name: 'Hırslı', note: 'Yetenekli ama gözü dışarıda. Rakipler onu arar.' },
  huysuz: { name: 'Huysuz', note: 'İşini bilir, ekibin keyfini kaçırır.' },
  ogretici: { name: 'Öğretici', note: 'Acemiler onun yanında iki kat hızlı yetişir.' },
  dengeli: { name: 'Dengeli', note: 'Sürprizi yok; ne görürsen o.' },
};
const TRAIT_IDS = Object.keys(TRAITS) as StaffTrait[];
const FIRST = ['Elif', 'Kemal', 'Zeynep', 'Okan', 'Derya', 'Hasan', 'Melis', 'Yusuf', 'Songül', 'Barış', 'Aylin', 'Cemal', 'Gizem', 'Rıza', 'Pınar', 'Ufuk', 'Nazlı', 'Tuncay', 'Ebru', 'Selim'];
const LAST = ['Karaca', 'Demirtaş', 'Aydın', 'Uçar', 'Soylu', 'Bulut', 'Şimşek', 'Çetin', 'Koçak', 'Erdem', 'Taş', 'Güneş', 'Yalçın', 'Özkan', 'Sezer', 'Durmaz'];

export interface Candidate {
  id: string;
  name: string;
  role: StaffRole;
  age: number;
  years: number;
  /** Özgeçmişe bakınca sanılan beceri (1–5) */
  cv: number;
  /** Gerçek beceri; görüşmeden önce gösterilmez */
  skill: number;
  trait: StaffTrait;
  pay: number;
}

/** Kilit elemanın aylık maliyet birimi; gerçek ücret bunun `pay` katıdır */
export const staffBase = (f: Firm, cpi: number) => Math.max(BASE_WAGE * 0.5 * cpi, baseRevenue(f.sector, f.stage, cpi) * 30 * 0.012);
export const staffPay = (f: Firm, x: { pay: number }, cpi: number) => staffBase(f, cpi) * x.pay;
export const interviewFee = (f: Firm, cpi: number) => staffBase(f, cpi) * 0.08;
export const hireFee = (f: Firm, x: { pay: number }, cpi: number) => staffPay(f, x, cpi) * 0.5;
export const firePay = (s: GameState, f: Firm, x: Employee) => staffPay(f, x, s.macro.cpi) * (1 + Math.min(6, Math.floor((s.day - x.since) / 360)));

/** Her ay yenilenen üç aday; durumu değiştirmez, aynı ayda aynı adayları verir */
export function candidates(s: GameState, f: Firm, role: StaffRole): Candidate[] {
  const month = Math.floor(s.day / 30);
  let h = month * 7919 + ROLE_IDS.indexOf(role) * 104729;
  for (const ch of f.id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const r = { rng: h };
  return [0, 1, 2].map((i) => {
    const age = 22 + Math.floor(rand(r) * 34);
    const years = Math.max(0, Math.floor((age - 21) * (0.4 + rand(r) * 0.6)));
    const skill = clamp(Math.round(1 + Math.min(years, 16) / 7 + rand(r) * 2.4 + f.stage * 0.15), 1, 5);
    const cv = clamp(skill + pick(r, [-1, 0, 0, 1, 1]), 1, 5);
    return {
      id: `${role}-${month}-${i}`, name: `${pick(r, FIRST)} ${pick(r, LAST)}`, role, age, years, skill, cv, trait: pick(r, TRAIT_IDS),
      pay: Math.round((0.5 + 0.15 * cv) * (0.88 + rand(r) * 0.26) * 100) / 100,
    };
  });
}

/** Rolün şirkete katkısı (0,09 = %9); boş koltukta 0 */
export function staffEffect(f: Firm, role: StaffRole): number {
  const x = f.team.find((e) => e.role === role);
  return x ? x.skill * ROLES[role].rate * (x.trait === 'caliskan' ? 1.2 : 1) : 0;
}
export const staffCost = (f: Firm, cpi: number) => f.team.reduce((n, x) => n + staffPay(f, x, cpi), 0);
/** Görüşülmüş ya da bir ay çalışmış elemanın gerçek becerisi bilinir */
export const isKnown = (s: { day: number }, x: Employee) => x.known || s.day - x.since >= 30;
/** Zam istemeye en yakın eleman */
export const restless = (f: Firm): Employee | undefined => [...f.team].sort((a, b) => a.loyalty - b.loyalty)[0];

/** Bir günde işe başlayabilecek işçi: maaş, iş piyasası ve İK belirler */
export const hirePace = (s: GameState, f: Firm) =>
  workersNeeded(f) * 0.06 * clamp(1 + (f.wage - 1) * 2, 0.3, 2) * clamp(1.9 - s.macro.mood * 0.9, 0.7, 1.4) * (1 + staffEffect(f, 'ik'));
/** Aylık ayrılma oranı: düşük maaş ve kötü moral insanı kaçırır */
export const quitRate = (f: Firm) =>
  (0.012 + Math.max(0, 52 - f.morale) * 0.0022 + Math.max(0, 0.95 - f.wage) * 0.25) * (1 - Math.min(0.75, staffEffect(f, 'ik')));
export const trainCost = (f: Firm, cpi: number) => monthlyWage(f, cpi) * 0.2;
/** Acemi, deneyimlinin yarısından biraz fazla iş çıkarır */
export const skilledCrew = (f: Firm) => f.workers - 0.45 * Math.min(f.rookies, f.workers);

/** Kadronun bir günü (f taslaktır); kasadan çıkan tutarı döner */
export function stepCrew(s: GameState, f: Firm): number {
  const whole = (x: number) => Math.floor(x) + (chance(s, x % 1) ? 1 : 0);
  let spent = 0;
  const target = Math.max(1, Math.round(workersNeeded(f) * f.staffing));
  const quit = Math.min(f.workers - 1, whole((f.workers * quitRate(f)) / 30));
  if (quit > 0) {
    f.workers -= quit;
    f.rookies = Math.min(f.rookies, f.workers);
  }
  if (f.workers < target) {
    const come = Math.min(target - f.workers, whole(Math.max(0.25, hirePace(s, f))));
    f.workers += come;
    f.rookies += come;
    spent += come * trainCost(f, s.macro.cpi); // ilan, evrak ve eğitim
  } else if (f.workers > target) {
    const gone = Math.min(Math.max(1, Math.ceil(workersNeeded(f) * 0.06)), f.workers - target);
    f.workers -= gone;
    f.rookies = Math.max(0, f.rookies - gone); // son giren ilk çıkar
    spent += gone * monthlyWage(f, s.macro.cpi); // kıdem tazminatı
  }
  const teacher = f.team.some((x) => x.trait === 'ogretici') ? 2 : 1;
  f.rookies = f.rookies < 0.05 ? 0 : f.rookies * (1 - 0.05 * teacher);
  return spent;
}

/** Ay sonunda kilit elemanların bağlılığı değişir; mutsuz olan ayrılır */
export function stepTeam(s: GameState, f: Firm) {
  f.team = f.team.flatMap((x) => {
    const fair = x.pay / (0.5 + 0.15 * x.skill);
    const goal = clamp(35 + (f.morale - 50) * 0.7 + (fair - 0.85) * 90 + (x.trait === 'sadik' ? 22 : x.trait === 'hirsli' ? -18 : 0), 5, 95);
    const loyalty = x.loyalty + (goal - x.loyalty) * 0.15;
    const leave = 0.004 + Math.max(0, 40 - loyalty) * 0.004 + (x.trait === 'hirsli' ? 0.012 : 0);
    if (!chance(s, leave)) return [{ ...x, loyalty }];
    addNews(s, { title: `${x.name}, ${f.name} ekibinden ayrıldı`, body: x.trait === 'hirsli' ? 'Rakip daha iyi bir teklif yaptı. Koltuğu boş.' : 'Yeni bir işe geçiyor. Koltuğu boş.', tone: 'kotu', kind: 'sirket' });
    return [];
  });
}
