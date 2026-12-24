import { ASSETS, START_FX } from './data';
import { clamp } from './rng';
import type { Firm, GameState, Vehicle, VehicleId } from './types';

/* Taşımacılık şirketinin araçları. Satın alınan araç daha çok kazandırır ama eskir; kiralık olan sermaye bağlamaz. */

export interface Model {
  id: VehicleId;
  name: string;
  kind: 'kara' | 'hava';
  /** Taşıma kapasitesi (ton) */
  tons: number;
  /** Kara araçları ₺, uçaklar $ */
  price: number;
  /** Tam yükte aylık getiri / fiyat */
  earn: number;
  /** Yakıtın ve sürücü, pilot, bakımın gelire oranı */
  fuel: number;
  crew: number;
  minStage: number;
  note: string;
}
export const MODELS: Record<VehicleId, Model> = {
  panelvan: { id: 'panelvan', name: 'Fort Transfer', kind: 'kara', tons: 1.4, price: 1_500_000, earn: 0.085, fuel: 0.24, crew: 0.44, minStage: 0, note: 'Şehir içi koli dağıtımının emektarı.' },
  kamyonet: { id: 'kamyonet', name: 'İvekko Gündelik', kind: 'kara', tons: 3.5, price: 2_400_000, earn: 0.08, fuel: 0.27, crew: 0.38, minStage: 0, note: 'Biraz daha büyük, biraz daha nazlı.' },
  kamyon: { id: 'kamyon', name: 'Fort Kargo', kind: 'kara', tons: 15, price: 4_200_000, earn: 0.079, fuel: 0.31, crew: 0.33, minStage: 1, note: 'Parçası her sanayide bulunur.' },
  agir: { id: 'agir', name: 'Volva FM', kind: 'kara', tons: 19, price: 6_000_000, earn: 0.075, fuel: 0.26, crew: 0.32, minStage: 1, note: 'Pahalı ama yakıtı az içer.' },
  tir: { id: 'tir', name: 'Mersedas Aktris', kind: 'kara', tons: 26, price: 8_500_000, earn: 0.076, fuel: 0.32, crew: 0.27, minStage: 2, note: 'Uzun yolun klasiği.' },
  mega: { id: 'mega', name: 'Skanya V8', kind: 'kara', tons: 30, price: 10_500_000, earn: 0.074, fuel: 0.27, crew: 0.26, minStage: 2, note: 'Sürücüler bunun için sıraya girer.' },
  pervane: { id: 'pervane', name: 'ATL 72 Kargo', kind: 'hava', tons: 9, price: 1.6e7, earn: 0.066, fuel: 0.3, crew: 0.3, minStage: 4, note: 'Kısa pistlere iner. Pilotların ilk uçağı.' },
  orta: { id: 'orta', name: 'Boying 767F', kind: 'hava', tons: 52, price: 8.5e7, earn: 0.062, fuel: 0.36, crew: 0.22, minStage: 4, note: 'Kıtalar arası kargonun iş atı.' },
  jumbo: { id: 'jumbo', name: 'Boying 747F', kind: 'hava', tons: 130, price: 1.9e8, earn: 0.065, fuel: 0.43, crew: 0.19, minStage: 4, note: 'Burnu açılır, içine fabrika sığar. Petrole çok duyarlı.' },
  yeni: { id: 'yeni', name: 'Eyrbas A350F', kind: 'hava', tons: 109, price: 2.5e8, earn: 0.058, fuel: 0.27, crew: 0.17, minStage: 5, note: 'Sınıfının en yenisi, en az yakanı.' },
};
export const MODEL_IDS = Object.keys(MODELS) as VehicleId[];
const ROAD = [2, 8, 40, 150, 500, 2000];
const AIR = [0, 0, 0, 0, 10, 50];
export const slotsOf = (f: Firm, kind: Model['kind']) => (kind === 'kara' ? ROAD : AIR)[f.stage];
export const usedSlots = (f: Firm, kind: Model['kind']) => f.fleet.reduce((n, v) => n + (MODELS[v.model].kind === kind ? v.n : 0), 0);
export const vehiclePrice = (s: GameState, id: VehicleId) => MODELS[id].price * (MODELS[id].kind === 'hava' ? s.macro.usCpi * s.macro.fx : s.macro.cpi);
export const leaseFee = (s: GameState, id: VehicleId) => vehiclePrice(s, id) * (0.012 + s.macro.rate * 0.012);
const worthOf = (s: GameState, v: Vehicle) => (v.leased ? 0 : v.n * vehiclePrice(s, v.model) * 0.92 * Math.max(0.12, Math.exp((-0.13 * (s.day - v.born)) / 360)));
export const vehicleValue = worthOf;
export const fleetValue = (s: GameState, f: Firm) => f.fleet.reduce((n, v) => n + worthOf(s, v), 0);

/** Araçların ortalama doluluğu: ekonomi, marka ve garajın kalabalığı belirler */
export const loadFactor = (s: GameState, f: Firm, kind: Model['kind']) =>
  clamp((0.62 + 0.0045 * f.brand) * (0.35 + 0.65 * s.macro.mood) * (1.08 - 0.25 * (usedSlots(f, kind) / Math.max(1, slotsOf(f, kind)))), 0.25, 1);
/** Bir aracın aylık geliri ve gideri */
export function vehicleMonth(s: GameState, f: Firm, v: Pick<Vehicle, 'model' | 'leased' | 'born'>) {
  const M = MODELS[v.model];
  const full = vehiclePrice(s, v.model) * M.earn;
  const revenue = full * loadFactor(s, f, M.kind);
  const oil = ((s.assets.petrol.price / ASSETS.petrol.base) * (s.macro.fx / START_FX)) / s.macro.cpi;
  const fuel = full * M.fuel * (0.3 + 0.7 * loadFactor(s, f, M.kind)) * (0.35 + 0.65 * oil);
  const years = v.leased ? 0 : (s.day - v.born) / 360;
  const crew = full * M.crew * (1 + 0.05 * Math.min(12, years));
  const lease = v.leased ? leaseFee(s, v.model) : 0;
  return { revenue, fuel, crew, lease, profit: revenue - fuel - crew - lease };
}
export const fleetMonth = (s: GameState, f: Firm) => f.fleet.reduce((n, v) => { const m = vehicleMonth(s, f, v); return { revenue: n.revenue + m.revenue * v.n, profit: n.profit + m.profit * v.n }; }, { revenue: 0, profit: 0 });
/** Yeni araçları aynı model ve türdekilere katar; yaş ortalaması alınır */
export function mergeFleet(fleet: Vehicle[], v: Vehicle): Vehicle[] {
  const old = fleet.find((x) => x.model === v.model && x.leased === v.leased);
  return old ? fleet.map((x) => (x === old ? { ...x, n: x.n + v.n, born: Math.round((x.born * x.n + v.born * v.n) / (x.n + v.n)) } : x)) : [...fleet, v];
}
