/** Ekranlar arasında paylaşılan türetilmiş veri hook'ları */
import { useEffect, useMemo, useState } from 'react';

import { confirmAsk, notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { buildDailyTasks, doneKey } from '@/domain/carePlan';
import { equipmentAlerts } from '@/domain/equipment';
import { dailySlots, guardDose, supplyWarnings } from '@/domain/medication';
import type { CareTask } from '@/domain/types';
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
  const doseLogs = useStore((s) => s.doseLogs);
  const now = useNow();
  const today = dayKey(now);

  return useMemo(() => {
    const tasks = buildDailyTasks(profile, meds, feeding, custom, care);
    const doneSet = new Set(done.filter((d) => d.key.startsWith(today)).map((d) => d.key));
    // İlaç görevi, ilaç ekranından "verildi" kaydı girildiyse de tamamlanmış sayılır
    for (const l of doseLogs) {
      if (l.date === today && (l.status === 'verildi' || l.status === 'kusma_sonrasi_tekrar')) {
        doneSet.add(doneKey(today, `ilac:${l.medicationId}:${l.scheduledTime}`));
      }
    }
    const items = tasks.map((t) => ({ ...t, done: doneSet.has(doneKey(today, t.key)) }));
    const nowMin = minutesOfDay(nowTime(now));
    const upcoming = items.filter((t) => !t.done && minutesOfDay(t.time) >= nowMin - 30);
    const overdue = items.filter((t) => !t.done && minutesOfDay(t.time) < nowMin - 30);
    return { today, items, upcoming, overdue, doneCount: items.filter((i) => i.done).length };
  }, [profile, meds, feeding, custom, care, done, doseLogs, now, today]);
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

/**
 * Hatırlatıcıyı "yaptım" olarak işaretler. İlaçta doz kaydı da yazılır ve
 * çift doz / erken doz kontrolleri uygulanır.
 */
export function useCompleteTask() {
  const toggleTask = useStore((s) => s.toggleTask);
  const logDose = useStore((s) => s.logDose);
  const slots = useDoseSlots();
  return async (t: CareTask & { done: boolean }) => {
    if (t.category === 'ilac' && t.refId) {
      const slot = slots.find((x) => x.medication.id === t.refId && x.time === t.time);
      if (slot) {
        if (t.done) {
          notify('Bu ilaç verildi olarak kayıtlı', 'Yanlışlıkla işaretlediyseniz İlaçlar ekranından düzeltebilirsiniz.');
          return;
        }
        const g = guardDose(slot);
        if (!g.ok && g.reason === 'zaten_verildi') {
          notify('Bu doz zaten verildi', 'İkinci kez vermeyin.');
          return;
        }
        if (!g.ok && g.reason === 'erken') {
          const ok = await confirmAsk('Saatinden erken', `Bu ilacın saati ${t.time}. Şimdi verdiğinizi kaydedeyim mi?`, 'Evet, verdim');
          if (!ok) return;
        }
        logDose({ medicationId: slot.medication.id, date: slot.date, scheduledTime: slot.time, status: 'verildi' });
        return;
      }
    }
    toggleTask(t.key);
  };
}
