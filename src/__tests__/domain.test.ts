import { SCALES } from '@/content/scales';
import { buildDailyTasks, DEFAULT_CARE_SETTINGS } from '@/domain/carePlan';
import { equipmentAlerts } from '@/domain/equipment';
import { buildFollowUps, within30Days } from '@/domain/followUp';
import { interpret, scaleRange, scoreScale } from '@/domain/scales';
import { isValidTime, parseUserDate, toUserDate } from '@/domain/time';

describe('bakım planı', () => {
  const profile = { respiratorySupport: ['trakeostomi' as const, 'homevent' as const], feedingRoute: 'peg' as const, mobility: 'tam_bagimli' as const };

  it('ilaç, beslenme, flush, pozisyon, trakeostomi ve cihaz görevlerini üretir', () => {
    const tasks = buildDailyTasks(
      profile,
      [{ id: 'm', name: 'X', dose: '1', route: 'peg', times: ['08:00'], active: true }],
      [{ id: 'f', time: '12:00', amountMl: 150, method: 'bolus', flushMl: 10 }],
      [],
    );
    const cats = new Set(tasks.map((t) => t.category));
    for (const c of ['ilac', 'beslenme', 'flush', 'pozisyon', 'trakeostomi', 'cihaz', 'izlem']) expect(cats.has(c as never)).toBe(true);
    expect(tasks.find((t) => t.category === 'flush')?.time).toBe('12:05');
  });

  it('görevler saate göre sıralıdır', () => {
    const tasks = buildDailyTasks(profile, [], [], []);
    const times = tasks.map((t) => t.time);
    expect([...times].sort()).toEqual(times);
  });

  it('bağımsız hareket eden çocuğa pozisyon görevi eklenmez', () => {
    const tasks = buildDailyTasks({ ...profile, mobility: 'bagimsiz' }, [], [], []);
    expect(tasks.some((t) => t.category === 'pozisyon')).toBe(false);
  });

  it('pozisyon aralığı ayarlanabilir', () => {
    const two = buildDailyTasks(profile, [], [], [], DEFAULT_CARE_SETTINGS).filter((t) => t.category === 'pozisyon');
    const four = buildDailyTasks(profile, [], [], [], { ...DEFAULT_CARE_SETTINGS, repositionEveryHours: 4 }).filter((t) => t.category === 'pozisyon');
    expect(two.length).toBeGreaterThan(four.length);
  });
});

describe('ölçekler', () => {
  it('ters maddeleri doğru puanlar', () => {
    const def = SCALES.find((s) => s.id === 'bakim-yuku')!;
    const answers = def.items.map(() => 4);
    // 6 düz madde * 4 + 1 ters madde (4 → 0)
    expect(scoreScale(def, answers)).toBe(24);
    expect(interpret(def, 24)?.tone).toBe('dikkat');
  });

  it('eksik veya geçersiz yanıtı reddeder', () => {
    const def = SCALES[0];
    expect(() => scoreScale(def, [1])).toThrow();
    expect(() => scoreScale(def, def.items.map(() => 9))).toThrow();
  });

  it('tüm ölçeklerin puan bantları tüm aralığı boşluksuz kapsar', () => {
    for (const def of SCALES) {
      const { min, max } = scaleRange(def);
      for (let s = min; s <= max; s++) expect(interpret(def, s)).toBeDefined();
    }
  });
});

describe('ekipman uyarıları', () => {
  it('stok, batarya, oksijen ve bakım uyarıları üretir; kırmızılar önce gelir', () => {
    const now = new Date(2026, 11, 16);
    const a = equipmentAlerts(
      [
        { id: '1', name: 'Kateter', category: 'sarf', quantity: 0, minQuantity: 10 },
        { id: '2', name: 'Aspiratör', category: 'solunum', batteryPercent: 25 },
        { id: '3', name: 'Tüp', category: 'solunum', fillPercent: 20 },
        { id: '4', name: 'Ventilatör', category: 'solunum', nextServiceDate: new Date(2026, 11, 20).toISOString() },
        { id: '5', name: 'Filtre', category: 'sarf', quantity: 20, minQuantity: 5 },
      ],
      now,
    );
    expect(a).toHaveLength(4);
    expect(a[0].severity).toBe('kirmizi');
  });
});

describe('takip ve tarih yardımcıları', () => {
  it('taburculuk sonrası 5 takip planlanır', () => {
    let i = 0;
    const f = buildFollowUps(new Date(2026, 11, 1).toISOString(), () => String(i++));
    expect(f).toHaveLength(5);
    expect(new Date(f[4].dueDate).getDate()).toBe(31);
  });

  it('30 gün penceresi', () => {
    const d = new Date(2026, 10, 1).toISOString();
    expect(within30Days(d, new Date(2026, 10, 20).toISOString())).toBe(true);
    expect(within30Days(d, new Date(2026, 11, 20).toISOString())).toBe(false);
    expect(within30Days(undefined, d)).toBe(false);
  });

  it('kullanıcı tarih biçimleri', () => {
    const iso = parseUserDate('05.03.2024')!;
    expect(toUserDate(iso)).toBe('05.03.2024');
    expect(parseUserDate('2024-03-05')).toBe(iso);
    expect(parseUserDate('abc')).toBeUndefined();
    expect(isValidTime('08:30')).toBe(true);
    expect(isValidTime('24:00')).toBe(false);
  });
});
