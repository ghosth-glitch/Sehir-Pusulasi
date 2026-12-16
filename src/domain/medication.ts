/**
 * İlaç güvenliği iş kuralları: günlük doz planı, gecikme/atlama tespiti,
 * çift doz önleme, beslenme aralığı çakışması, reçete/stok uyarıları,
 * bakımveren devri özeti.
 */
import type { DoseLog, FeedingSlot, Medication } from './types';
import { dateAtTime, daysBetween, dayKey, minutesOfDay } from './time';

/** Bu dakikadan fazla geç verilen doz "geç" sayılır (araştırma çıktısı: ilaç hatası) */
export const LATE_THRESHOLD_MIN = 60;
export const REFILL_WARN_DAYS = 5;

export type SlotState = 'bekliyor' | 'zamani_geldi' | 'gecikti' | 'verildi' | 'atlandi';

export interface DoseSlot {
  medication: Medication;
  date: string;
  time: string;
  log?: DoseLog;
  state: SlotState;
}

export function slotKey(medicationId: string, date: string, time: string): string {
  return `${medicationId}|${date}|${time}`;
}

export function findLog(logs: DoseLog[], medicationId: string, date: string, time: string): DoseLog | undefined {
  // Aynı slot için en son kayıt geçerlidir
  let found: DoseLog | undefined;
  for (const l of logs) {
    if (l.medicationId === medicationId && l.date === date && l.scheduledTime === time) {
      if (!found || l.at > found.at) found = l;
    }
  }
  return found;
}

export function slotState(date: string, time: string, log: DoseLog | undefined, now: Date): SlotState {
  if (log) {
    if (log.status === 'atlandi') return 'atlandi';
    if (log.status === 'ertelendi') return 'bekliyor';
    return 'verildi';
  }
  const due = dateAtTime(date, time).getTime();
  const diffMin = (now.getTime() - due) / 60000;
  if (diffMin < -15) return 'bekliyor';
  if (diffMin <= LATE_THRESHOLD_MIN) return 'zamani_geldi';
  return 'gecikti';
}

export function dailySlots(meds: Medication[], logs: DoseLog[], now: Date = new Date()): DoseSlot[] {
  const date = dayKey(now);
  const slots: DoseSlot[] = [];
  for (const m of meds) {
    if (!m.active) continue;
    for (const t of m.times) {
      const log = findLog(logs, m.id, date, t);
      slots.push({ medication: m, date, time: t, log, state: slotState(date, t, log, now) });
    }
  }
  return slots.sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time));
}

export function deviationMinutes(date: string, time: string, givenAt: Date): number {
  return Math.round((givenAt.getTime() - dateAtTime(date, time).getTime()) / 60000);
}

export type DoseGuard =
  | { ok: true }
  | { ok: false; reason: 'zaten_verildi'; log: DoseLog }
  | { ok: false; reason: 'erken'; minutesEarly: number };

/**
 * Doz vermeden önce güvenlik kontrolü. Çift doz ve çok erken verme engellenir
 * (kullanıcı onayı ile geçilebilir).
 */
export function guardDose(slot: DoseSlot, now: Date = new Date()): DoseGuard {
  if (slot.log && (slot.log.status === 'verildi' || slot.log.status === 'kusma_sonrasi_tekrar')) {
    return { ok: false, reason: 'zaten_verildi', log: slot.log };
  }
  const dev = deviationMinutes(slot.date, slot.time, now);
  if (dev < -60) return { ok: false, reason: 'erken', minutesEarly: -dev };
  return { ok: true };
}

export interface FeedingConflict {
  medication: Medication;
  medTime: string;
  feedingTime: string;
  gapMinutes: number;
  requiredGap: number;
}

/** İlaç saatinin beslenme saatlerine gereken aralıktan yakın olup olmadığını bulur. */
export function feedingConflicts(meds: Medication[], feeding: FeedingSlot[]): FeedingConflict[] {
  const out: FeedingConflict[] = [];
  for (const m of meds) {
    if (!m.active || !m.feedingGapMinutes) continue;
    for (const t of m.times) {
      for (const fs of feeding) {
        let gap = Math.abs(minutesOfDay(t) - minutesOfDay(fs.time));
        gap = Math.min(gap, 1440 - gap);
        if (gap < m.feedingGapMinutes) {
          out.push({ medication: m, medTime: t, feedingTime: fs.time, gapMinutes: gap, requiredGap: m.feedingGapMinutes });
        }
      }
    }
  }
  return out;
}

export interface SupplyWarning {
  medication: Medication;
  kind: 'recete_bitiyor' | 'recete_bitti' | 'stok_azaldi';
  message: string;
}

export function supplyWarnings(meds: Medication[], now: Date = new Date()): SupplyWarning[] {
  const out: SupplyWarning[] = [];
  for (const m of meds) {
    if (!m.active) continue;
    if (m.prescriptionEndDate) {
      const days = daysBetween(now, new Date(m.prescriptionEndDate));
      if (days < 0) out.push({ medication: m, kind: 'recete_bitti', message: `${m.name}: reçete süresi doldu.` });
      else if (days <= REFILL_WARN_DAYS)
        out.push({ medication: m, kind: 'recete_bitiyor', message: `${m.name}: reçete ${days} gün içinde bitiyor.` });
    }
    if (m.stockDoses !== undefined && m.times.length > 0) {
      const daysLeft = Math.floor(m.stockDoses / m.times.length);
      if (daysLeft <= REFILL_WARN_DAYS)
        out.push({ medication: m, kind: 'stok_azaldi', message: `${m.name}: yaklaşık ${daysLeft} günlük ilaç kaldı.` });
    }
  }
  return out;
}

/** Bakımveren devri için açık doz özeti */
export function handoverSummary(slots: DoseSlot[]): string {
  const given = slots.filter((s) => s.state === 'verildi');
  const late = slots.filter((s) => s.state === 'gecikti');
  const pending = slots.filter((s) => s.state === 'bekliyor' || s.state === 'zamani_geldi');
  const skipped = slots.filter((s) => s.state === 'atlandi');
  const lines: string[] = [];
  lines.push(`Verilen: ${given.length}`);
  if (late.length) lines.push(`GECİKEN: ${late.map((s) => `${s.medication.name} ${s.time}`).join(', ')}`);
  if (skipped.length) lines.push(`Atlanan: ${skipped.map((s) => `${s.medication.name} ${s.time}`).join(', ')}`);
  if (pending.length) lines.push(`Sıradaki: ${pending.map((s) => `${s.medication.name} ${s.time}`).join(', ')}`);
  return lines.join('\n');
}

/** Araştırma çıktısı: belirli bir dönemdeki ilaç uygulama hataları */
export function medicationErrorStats(logs: DoseLog[], from: Date, to: Date) {
  const inRange = logs.filter((l) => {
    const t = new Date(l.at).getTime();
    return t >= from.getTime() && t <= to.getTime();
  });
  const late = inRange.filter((l) => (l.deviationMinutes ?? 0) > LATE_THRESHOLD_MIN && l.status === 'verildi');
  const skipped = inRange.filter((l) => l.status === 'atlandi');
  const keys = new Map<string, number>();
  for (const l of inRange) {
    if (l.status !== 'verildi') continue;
    const k = slotKey(l.medicationId, l.date, l.scheduledTime);
    keys.set(k, (keys.get(k) ?? 0) + 1);
  }
  const duplicates = Array.from(keys.values()).filter((n) => n > 1).length;
  return { total: inRange.length, late: late.length, skipped: skipped.length, duplicates };
}
