import type { SectorId } from '@/game/types';

import shops from './rooms-magaza.json';
import plants from './rooms-uretim.json';
import vehicles from './sprites-arac.json';
import people from './sprites-kisi.json';

/** Görüntüye göre normalize nokta: [soldan, üstten] 0..1 */
export type P = [number, number];
/** Ekrandaki yön: 0 sağ-aşağı, 1 sol-aşağı, 2 sol-yukarı, 3 sağ-yukarı */
export type Dir = 0 | 1 | 2 | 3;
export type SpotKind = 'bak' | 'kasa' | 'otur' | 'git';

export interface ShopRoom {
  /** Bir dünya biriminin oda genişliğine oranı */
  scale: number;
  nodes: P[];
  edges: [number, number][];
  door: number;
  spots: { n: number; kind: SpotKind; dir: Dir }[];
  staff: { p: P; dir: Dir }[];
  drives?: { pts: P[]; kind: 'araba' | 'kamyon' | 'moto' | 'ucak' }[];
  front?: boolean;
}
export interface PlantRoom {
  scale: number;
  lines: { pts: P[]; stations: number[] }[];
  /** `k`: kıyafet (0–2 baretli, 3 bone ve önlük, 4 önlük, 5 ofis) */
  workers: { p: P; dir: Dir; k?: number }[];
  fx?: { p: P; kind: 'duman' | 'kivilcim' | 'isik' | 'robot'; dir?: 0 | 1 }[];
  loop?: P[];
  load?: P;
  front?: boolean;
}
export interface Sheet {
  w: number;
  h: number;
  n: number;
  ax: number;
  ay: number;
  upp: number;
}

/** Oda görselinin eni / boyu */
export const ASPECT = 0.9;

export const shopRoom = (sector: SectorId, store: number) => (shops as unknown as Record<string, ShopRoom | undefined>)[`${sector}-m${store}`];
export const plantTier = (stage: number) => (stage >= 4 ? 2 : stage >= 2 ? 1 : 0);
export const plantRoom = (sector: SectorId, tier: number) => (plants as unknown as Record<string, PlantRoom | undefined>)[`${sector}-u${tier}`];
export const SHEETS = { ...people, ...vehicles } as unknown as Record<string, Sheet | undefined>;
