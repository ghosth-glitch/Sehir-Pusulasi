import type { Speed } from './store';

/* Günün içindeki an. Duraklatmak ya da hız değiştirmek günü başa sarmaz, ileri de atmaz. */

/** Bir oyun gününün gerçek süresi (ms) */
export const SPEED_MS: Record<Speed, number> = { 0: 0, 1: 12_000, 2: 6_000, 3: 3_000 };

let part = 0;
/** 0 = gece yarısı, 1 = gün bitti */
export const dayPart = () => part;
export const resetClock = () => { part = 0; };
/** Geçen süreyi işler; gün dolduysa true. Uyuyan sekme uyanınca günler topluca akmasın diye tek adım sınırlıdır. */
export function advanceClock(ms: number, dayMs: number): boolean {
  part = Math.min(1, part + Math.min(ms, 1000) / dayMs);
  return part >= 1;
}
export const clockText = (x: number) => `${String(Math.min(23, Math.floor(x * 24))).padStart(2, '0')}:00`;
