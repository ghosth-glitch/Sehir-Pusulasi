import type { EquipmentItem } from './types';
import { daysBetween } from './time';

export interface EquipmentAlert {
  item: EquipmentItem;
  severity: 'sari' | 'kirmizi';
  message: string;
}

export const LOW_BATTERY = 30;
export const CRITICAL_BATTERY = 15;
export const LOW_OXYGEN = 25;
export const SERVICE_WARN_DAYS = 7;

export function equipmentAlerts(items: EquipmentItem[], now: Date = new Date()): EquipmentAlert[] {
  const out: EquipmentAlert[] = [];
  for (const it of items) {
    if (it.quantity !== undefined && it.minQuantity !== undefined && it.quantity <= it.minQuantity) {
      out.push({
        item: it,
        severity: it.quantity === 0 ? 'kirmizi' : 'sari',
        message: `${it.name}: stok ${it.quantity} ${it.unit ?? 'adet'} (en az ${it.minQuantity}).`,
      });
    }
    if (it.batteryPercent !== undefined && it.batteryPercent <= LOW_BATTERY) {
      out.push({
        item: it,
        severity: it.batteryPercent <= CRITICAL_BATTERY ? 'kirmizi' : 'sari',
        message: `${it.name}: batarya %${it.batteryPercent}.`,
      });
    }
    if (it.fillPercent !== undefined && it.fillPercent <= LOW_OXYGEN) {
      out.push({
        item: it,
        severity: it.fillPercent <= 10 ? 'kirmizi' : 'sari',
        message: `${it.name}: doluluk %${it.fillPercent} — yedek tüpü hazırlayın.`,
      });
    }
    if (it.nextServiceDate) {
      const d = daysBetween(now, new Date(it.nextServiceDate));
      if (d < 0) out.push({ item: it, severity: 'sari', message: `${it.name}: bakım tarihi ${-d} gün geçti.` });
      else if (d <= SERVICE_WARN_DAYS) out.push({ item: it, severity: 'sari', message: `${it.name}: bakım ${d} gün içinde.` });
    }
  }
  return out.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'kirmizi' ? -1 : 1));
}
