/**
 * Günlük bakım planlayıcı: ilaç, beslenme, flush, pozisyon, trakeostomi bakımı,
 * cihaz kontrolleri ve özel görevlerden saat bazlı bir zaman çizelgesi üretir.
 */
import type { CareTask, ChildProfile, CustomTask, FeedingSlot, Medication } from './types';
import { minutesOfDay, pad } from './time';

export interface CarePlanSettings {
  /** Pozisyon değişimi aralığı (saat) — bası yarası önleme */
  repositionEveryHours: number;
  /** Uyanık saatler (pozisyon ve izlem görevleri için) */
  dayStart: string;
  dayEnd: string;
  trachCareTimes: string[];
  vitalCheckTimes: string[];
}

export const DEFAULT_CARE_SETTINGS: CarePlanSettings = {
  repositionEveryHours: 2,
  dayStart: '07:00',
  dayEnd: '23:00',
  trachCareTimes: ['09:00', '21:00'],
  vitalCheckTimes: ['08:00', '14:00', '20:00'],
};

function fromMinutes(min: number): string {
  const m = ((min % 1440) + 1440) % 1440;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

export function buildDailyTasks(
  profile: Pick<ChildProfile, 'respiratorySupport' | 'feedingRoute' | 'mobility'> | undefined,
  meds: Medication[],
  feeding: FeedingSlot[],
  custom: CustomTask[],
  settings: CarePlanSettings = DEFAULT_CARE_SETTINGS,
): CareTask[] {
  const tasks: CareTask[] = [];

  for (const m of meds) {
    if (!m.active) continue;
    for (const t of m.times) {
      tasks.push({
        key: `ilac:${m.id}:${t}`,
        time: t,
        title: `${m.name} — ${m.dose}`,
        subtitle: m.viaTube ? 'Tüpten verilir' : undefined,
        category: 'ilac',
        refId: m.id,
      });
    }
  }

  const tube = profile?.feedingRoute === 'ng' || profile?.feedingRoute === 'peg' || profile?.feedingRoute === 'nj';
  for (const f of feeding) {
    tasks.push({
      key: `beslenme:${f.id}`,
      time: f.time,
      title: `Beslenme — ${f.amountMl} ml`,
      subtitle: f.method === 'pompa' ? `Pompayla, saatte ${f.rateMlH ?? '-'} ml` : f.method === 'bolus' ? 'Enjektörle' : 'Ağızdan',
      category: 'beslenme',
      refId: f.id,
    });
    if (tube && f.flushMl) {
      tasks.push({
        key: `flush:${f.id}`,
        time: fromMinutes(minutesOfDay(f.time) + 5),
        title: `Tüpü suyla yıka — ${f.flushMl} ml`,
        category: 'flush',
        refId: f.id,
      });
    }
  }

  if (profile && profile.mobility !== 'bagimsiz' && settings.repositionEveryHours > 0) {
    const start = minutesOfDay(settings.dayStart);
    const end = minutesOfDay(settings.dayEnd);
    for (let t = start; t <= end; t += settings.repositionEveryHours * 60) {
      const time = fromMinutes(t);
      tasks.push({
        key: `pozisyon:${time}`,
        time,
        title: 'Pozisyonunu değiştir',
        subtitle: 'Cildinde kızarıklık var mı bakın',
        category: 'pozisyon',
      });
    }
  }

  if (profile?.respiratorySupport.includes('trakeostomi')) {
    for (const t of settings.trachCareTimes) {
      tasks.push({
        key: `trakeostomi:${t}`,
        time: t,
        title: 'Trakeostomi çevresi bakımı',
        subtitle: 'Temizle, gazlı bezi değiştir, bağı kontrol et',
        category: 'trakeostomi',
      });
    }
  }

  const hasDevice = (profile?.respiratorySupport ?? []).some((r) => r === 'homevent' || r === 'bipap' || r === 'cpap');
  if (hasDevice) {
    tasks.push({
      key: 'cihaz:gece',
      time: '21:30',
      title: 'Gece için cihazı hazırla',
      subtitle: 'Hortumlar, nemlendirici suyu, alarm sesi, şarj',
      category: 'cihaz',
    });
  }

  for (const t of settings.vitalCheckTimes) {
    tasks.push({
      key: `izlem:${t}`,
      time: t,
      title: 'Ölçüm: oksijen, nefes, ateş',
      subtitle: 'Sonuçları Ölçümler’e yazın',
      category: 'izlem',
    });
  }

  for (const c of custom) {
    tasks.push({ key: `ozel:${c.id}`, time: c.time, title: c.title, category: c.category, refId: c.id });
  }

  return tasks.sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time) || a.title.localeCompare(b.title, 'tr'));
}

export function doneKey(date: string, taskKey: string): string {
  return `${date}|${taskKey}`;
}
