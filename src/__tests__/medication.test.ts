import {
  dailySlots,
  feedingConflicts,
  guardDose,
  handoverSummary,
  medicationErrorStats,
  slotState,
  supplyWarnings,
} from '@/domain/medication';
import { dayKey } from '@/domain/time';
import type { DoseLog, Medication } from '@/domain/types';

const med = (over: Partial<Medication> = {}): Medication => ({
  id: 'm1',
  name: 'Levetirasetam',
  dose: '2 ml',
  route: 'peg',
  times: ['08:00', '20:00'],
  active: true,
  ...over,
});

const at = (h: number, m = 0) => new Date(2026, 11, 16, h, m);
const today = dayKey(at(0));

describe('ilaç güvenliği', () => {
  it('slot durumları saate göre hesaplanır', () => {
    expect(slotState(today, '08:00', undefined, at(7, 0))).toBe('bekliyor');
    expect(slotState(today, '08:00', undefined, at(8, 30))).toBe('zamani_geldi');
    expect(slotState(today, '08:00', undefined, at(9, 30))).toBe('gecikti');
  });

  it('günlük plan saat sırasına göre ve kayıtla birleşir', () => {
    const logs: DoseLog[] = [{ id: 'l1', medicationId: 'm1', date: today, scheduledTime: '08:00', status: 'verildi', at: at(8, 5).toISOString() }];
    const slots = dailySlots([med(), med({ id: 'm2', name: 'B', times: ['07:00'] })], logs, at(12));
    expect(slots.map((s) => s.time)).toEqual(['07:00', '08:00', '20:00']);
    expect(slots[1].state).toBe('verildi');
    expect(slots[0].state).toBe('gecikti');
  });

  it('pasif ilaçlar plana girmez', () => {
    expect(dailySlots([med({ active: false })], [], at(12))).toHaveLength(0);
  });

  it('çift doz engellenir', () => {
    const logs: DoseLog[] = [{ id: 'l1', medicationId: 'm1', date: today, scheduledTime: '08:00', status: 'verildi', at: at(8).toISOString(), by: 'Anne' }];
    const [slot] = dailySlots([med()], logs, at(9));
    const g = guardDose(slot, at(9));
    expect(g.ok).toBe(false);
    if (!g.ok) expect(g.reason).toBe('zaten_verildi');
  });

  it('1 saatten fazla erken doz uyarı verir', () => {
    const [, evening] = dailySlots([med()], [], at(12));
    const g = guardDose(evening, at(12));
    expect(g.ok).toBe(false);
    if (!g.ok) expect(g.reason).toBe('erken');
  });

  it('beslenme aralığı çakışmasını bulur', () => {
    const c = feedingConflicts([med({ times: ['07:45'], feedingGapMinutes: 30 })], [{ id: 'f', time: '08:00', amountMl: 100, method: 'bolus' }]);
    expect(c).toHaveLength(1);
    expect(c[0].gapMinutes).toBe(15);
  });

  it('gece yarısını aşan aralığı doğru hesaplar', () => {
    const c = feedingConflicts([med({ times: ['23:50'], feedingGapMinutes: 30 })], [{ id: 'f', time: '00:10', amountMl: 100, method: 'bolus' }]);
    expect(c[0].gapMinutes).toBe(20);
  });

  it('reçete ve stok uyarıları üretir', () => {
    const now = at(12);
    const w = supplyWarnings(
      [
        med({ prescriptionEndDate: new Date(2026, 11, 18).toISOString() }),
        med({ id: 'm2', stockDoses: 6 }),
        med({ id: 'm3', prescriptionEndDate: new Date(2026, 11, 1).toISOString() }),
      ],
      now,
    );
    expect(w.map((x) => x.kind).sort()).toEqual(['recete_bitiyor', 'recete_bitti', 'stok_azaldi']);
  });

  it('devir özeti geciken dozları vurgular', () => {
    const slots = dailySlots([med()], [], at(10));
    expect(handoverSummary(slots)).toMatch(/GECİKEN: Levetirasetam 08:00/);
  });

  it('ilaç hata istatistiği geç, atlanan ve çift dozu sayar', () => {
    const logs: DoseLog[] = [
      { id: '1', medicationId: 'm1', date: today, scheduledTime: '08:00', status: 'verildi', at: at(8).toISOString(), deviationMinutes: 0 },
      { id: '2', medicationId: 'm1', date: today, scheduledTime: '08:00', status: 'verildi', at: at(9).toISOString(), deviationMinutes: 60 },
      { id: '3', medicationId: 'm1', date: today, scheduledTime: '20:00', status: 'verildi', at: at(22).toISOString(), deviationMinutes: 120 },
      { id: '4', medicationId: 'm2', date: today, scheduledTime: '12:00', status: 'atlandi', at: at(12).toISOString() },
    ];
    expect(medicationErrorStats(logs, at(0), at(23, 59))).toEqual({ total: 4, late: 1, skipped: 1, duplicates: 1 });
  });
});
