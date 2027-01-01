/** Durumu oyun kaydında tutulan mulberry32; aynı kayıt + aynı hamleler = aynı dünya. */
export interface HasRng {
  rng: number;
}

export function rand(s: HasRng): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function normal(s: HasRng): number {
  const u = Math.max(rand(s), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand(s));
}

export const chance = (s: HasRng, p: number) => rand(s) < p;
export const pick = <T>(s: HasRng, list: readonly T[]): T => list[Math.floor(rand(s) * list.length)];
export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
