/** Ekranlar arasında paylaşılan türetilmiş veri hook'ları */
import { useEffect, useMemo, useState } from 'react';

import { useStore } from '@/core/store';
import { buildDailyTasks, doneKey } from '@/domain/carePlan';
import { equipmentAlerts } from '@/domain/equipment';
import { dailySlots, supplyWarnings } from '@/domain/medication';
import { dayKey, minutesOfDay, nowTime } from '@/domain/time';

/** Dakikada bir yenilenen "şimdi" */
export function useNow(intervalMs = 60000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

export function useTodayTasks() {
  const profile = useStore((s) => s.profile);
  const meds = useStore((s) => s.medications);
  const feeding = useStore((s) => s.feedingPlan);
  const custom = useStore((s) => s.customTasks);
  const care = useStore((s) => s.settings.care);
  const done = useStore((s) => s.tasksDone);
  const now = useNow();
  const today = dayKey(now);

  return useMemo(() => {
    const tasks = buildDailyTasks(profile, meds, feeding, custom, care);
    const doneSet = new Set(done.filter((d) => d.key.startsWith(today)).map((d) => d.key));
    const items = tasks.map((t) => ({ ...t, done: doneSet.has(doneKey(today, t.key)) }));
    const nowMin = minutesOfDay(nowTime(now));
    const upcoming = items.filter((t) => !t.done && minutesOfDay(t.time) >= nowMin - 30);
    const overdue = items.filter((t) => !t.done && minutesOfDay(t.time) < nowMin - 30);
    return { today, items, upcoming, overdue, doneCount: items.filter((i) => i.done).length };
  }, [profile, meds, feeding, custom, care, done, now, today]);
}

export function useDoseSlots() {
  const meds = useStore((s) => s.medications);
  const logs = useStore((s) => s.doseLogs);
  const now = useNow();
  return useMemo(() => dailySlots(meds, logs, now), [meds, logs, now]);
}

export function useAlerts() {
  const meds = useStore((s) => s.medications);
  const equipment = useStore((s) => s.equipment);
  return useMemo(() => ({ supply: supplyWarnings(meds), equipment: equipmentAlerts(equipment) }), [meds, equipment]);
}

export function useLastAssessment() {
  return useStore((s) => (s.assessments.length ? s.assessments[s.assessments.length - 1] : undefined));
}
