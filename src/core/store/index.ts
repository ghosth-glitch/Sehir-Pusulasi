/**
 * Uygulama durumu (zustand + AsyncStorage ile kalıcı, çevrimdışı öncelikli).
 *
 * Tüm veriler cihazda tutulur. Sunucu (tele-izlem) entegrasyonu
 * `src/core/services/api.ts` üzerinden yapılır; mesajlar `synced` bayrağıyla
 * kuyruklanır.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_CARE_SETTINGS, type CarePlanSettings } from '@/domain/carePlan';
import { buildFollowUps } from '@/domain/followUp';
import { deviationMinutes } from '@/domain/medication';
import { dayKey } from '@/domain/time';
import type {
  Assessment,
  CareTaskDone,
  ChildProfile,
  CustomTask,
  DailyCheck,
  DoseLog,
  DoseStatus,
  EquipmentItem,
  FeedingLog,
  FeedingSlot,
  FollowUp,
  Handover,
  Medication,
  Message,
  OutcomeEvent,
  QuizAttempt,
  ScaleResponse,
  VitalLog,
} from '@/domain/types';
import { uid } from '../id';
import { STORE_VERSION, migrate } from './migrations';

export interface Settings {
  onboarded: boolean;
  caregivers: string[];
  activeCaregiver?: string;
  notificationsEnabled: boolean;
  /** Araştırma katılımcı kodu (kişisel veri yerine) */
  participantCode?: string;
  care: CarePlanSettings;
  /** Büyük yazı tipi */
  largeText: boolean;
}

export interface WatchedVideo {
  id: string;
  at: string;
  count: number;
}

export interface AppState {
  profile?: ChildProfile;
  medications: Medication[];
  doseLogs: DoseLog[];
  handovers: Handover[];
  feedingPlan: FeedingSlot[];
  feedingLogs: FeedingLog[];
  vitals: VitalLog[];
  assessments: Assessment[];
  customTasks: CustomTask[];
  tasksDone: CareTaskDone[];
  equipment: EquipmentItem[];
  dailyChecks: DailyCheck[];
  quizAttempts: QuizAttempt[];
  watched: WatchedVideo[];
  readyEmergencies: string[];
  messages: Message[];
  followUps: FollowUp[];
  scaleResponses: ScaleResponse[];
  outcomes: OutcomeEvent[];
  settings: Settings;

  // --- eylemler ---
  saveProfile: (p: ChildProfile) => void;
  upsertMedication: (m: Omit<Medication, 'id'> & { id?: string }) => string;
  removeMedication: (id: string) => void;
  logDose: (input: { medicationId: string; date: string; scheduledTime: string; status: DoseStatus; note?: string }) => void;
  addHandover: (h: Omit<Handover, 'id' | 'at'>) => void;
  setFeedingPlan: (slots: FeedingSlot[]) => void;
  addFeedingLog: (l: Omit<FeedingLog, 'id' | 'at'> & { at?: string }) => void;
  addVital: (v: Omit<VitalLog, 'id' | 'at'> & { at?: string }) => void;
  removeVital: (id: string) => void;
  addAssessment: (a: Omit<Assessment, 'id' | 'at'>) => Assessment;
  toggleTask: (taskKey: string, date?: string) => void;
  upsertCustomTask: (t: Omit<CustomTask, 'id'> & { id?: string }) => void;
  removeCustomTask: (id: string) => void;
  upsertEquipment: (e: Omit<EquipmentItem, 'id'> & { id?: string }) => void;
  removeEquipment: (id: string) => void;
  toggleDailyCheck: (itemId: string, date?: string) => void;
  addQuizAttempt: (a: Omit<QuizAttempt, 'id' | 'at'>) => void;
  markWatched: (id: string) => void;
  toggleReady: (emergencyId: string) => void;
  sendMessage: (m: Pick<Message, 'text' | 'attachmentUri' | 'attachmentType'>) => void;
  receiveMessage: (text: string) => void;
  markMessagesSynced: (ids: string[]) => void;
  toggleFollowUp: (id: string) => void;
  addScaleResponse: (r: Omit<ScaleResponse, 'id' | 'at'>) => void;
  addOutcome: (o: Omit<OutcomeEvent, 'id' | 'at'> & { at?: string }) => void;
  removeOutcome: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  loadDemoData: () => void;
  resetAll: () => void;
}

const initialData = {
  profile: undefined,
  medications: [] as Medication[],
  doseLogs: [] as DoseLog[],
  handovers: [] as Handover[],
  feedingPlan: [] as FeedingSlot[],
  feedingLogs: [] as FeedingLog[],
  vitals: [] as VitalLog[],
  assessments: [] as Assessment[],
  customTasks: [] as CustomTask[],
  tasksDone: [] as CareTaskDone[],
  equipment: [] as EquipmentItem[],
  dailyChecks: [] as DailyCheck[],
  quizAttempts: [] as QuizAttempt[],
  watched: [] as WatchedVideo[],
  readyEmergencies: [] as string[],
  messages: [] as Message[],
  followUps: [] as FollowUp[],
  scaleResponses: [] as ScaleResponse[],
  outcomes: [] as OutcomeEvent[],
  settings: {
    onboarded: false,
    caregivers: [],
    notificationsEnabled: true,
    care: DEFAULT_CARE_SETTINGS,
    largeText: false,
  } as Settings,
};

/** Sınırsız büyümeyi önlemek için tutulan en fazla kayıt */
const MAX_LOGS = 5000;
const cap = <T,>(arr: T[]): T[] => (arr.length > MAX_LOGS ? arr.slice(arr.length - MAX_LOGS) : arr);
const now = () => new Date().toISOString();

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialData,

      saveProfile: (p) =>
        set((s) => {
          const followUps =
            p.dischargeDate && (s.followUps.length === 0 || s.profile?.dischargeDate !== p.dischargeDate)
              ? buildFollowUps(p.dischargeDate, uid)
              : s.followUps;
          return { profile: p, followUps };
        }),

      upsertMedication: (m) => {
        const id = m.id ?? uid();
        set((s) => {
          const exists = s.medications.some((x) => x.id === id);
          const med = { ...m, id } as Medication;
          return { medications: exists ? s.medications.map((x) => (x.id === id ? med : x)) : [...s.medications, med] };
        });
        return id;
      },
      removeMedication: (id) => set((s) => ({ medications: s.medications.filter((m) => m.id !== id) })),

      logDose: ({ medicationId, date, scheduledTime, status, note }) => {
        const at = new Date();
        set((s) => {
          const log: DoseLog = {
            id: uid(),
            medicationId,
            date,
            scheduledTime,
            status,
            note,
            at: at.toISOString(),
            by: s.settings.activeCaregiver,
            deviationMinutes: deviationMinutes(date, scheduledTime, at),
          };
          const consumes = status === 'verildi' || status === 'kusma_sonrasi_tekrar';
          return {
            doseLogs: cap([...s.doseLogs, log]),
            medications: consumes
              ? s.medications.map((m) =>
                  m.id === medicationId && m.stockDoses !== undefined ? { ...m, stockDoses: Math.max(0, m.stockDoses - 1) } : m,
                )
              : s.medications,
          };
        });
      },

      addHandover: (h) => set((s) => ({ handovers: [{ ...h, id: uid(), at: now() }, ...s.handovers] })),

      setFeedingPlan: (slots) => set({ feedingPlan: slots }),
      addFeedingLog: (l) => set((s) => ({ feedingLogs: cap([...s.feedingLogs, { ...l, id: uid(), at: l.at ?? now() }]) })),

      addVital: (v) => set((s) => ({ vitals: cap([...s.vitals, { ...v, id: uid(), at: v.at ?? now() }]) })),
      removeVital: (id) => set((s) => ({ vitals: s.vitals.filter((v) => v.id !== id) })),

      addAssessment: (a) => {
        const full: Assessment = { ...a, id: uid(), at: now() };
        set((s) => ({ assessments: cap([...s.assessments, full]) }));
        return full;
      },

      toggleTask: (taskKey, date = dayKey()) =>
        set((s) => {
          const key = `${date}|${taskKey}`;
          const exists = s.tasksDone.some((t) => t.key === key);
          return {
            tasksDone: exists
              ? s.tasksDone.filter((t) => t.key !== key)
              : cap([...s.tasksDone, { key, at: now(), by: s.settings.activeCaregiver }]),
          };
        }),

      upsertCustomTask: (t) =>
        set((s) => {
          const id = t.id ?? uid();
          const task = { ...t, id };
          return {
            customTasks: s.customTasks.some((x) => x.id === id)
              ? s.customTasks.map((x) => (x.id === id ? task : x))
              : [...s.customTasks, task],
          };
        }),
      removeCustomTask: (id) => set((s) => ({ customTasks: s.customTasks.filter((t) => t.id !== id) })),

      upsertEquipment: (e) =>
        set((s) => {
          const id = e.id ?? uid();
          const item = { ...e, id };
          return {
            equipment: s.equipment.some((x) => x.id === id) ? s.equipment.map((x) => (x.id === id ? item : x)) : [...s.equipment, item],
          };
        }),
      removeEquipment: (id) => set((s) => ({ equipment: s.equipment.filter((e) => e.id !== id) })),
      toggleDailyCheck: (itemId, date = dayKey()) =>
        set((s) => {
          const existing = s.dailyChecks.find((d) => d.date === date);
          const checked = existing?.checkedIds ?? [];
          const next = checked.includes(itemId) ? checked.filter((x) => x !== itemId) : [...checked, itemId];
          const others = s.dailyChecks.filter((d) => d.date !== date).slice(-60);
          return { dailyChecks: [...others, { date, checkedIds: next }] };
        }),

      addQuizAttempt: (a) => set((s) => ({ quizAttempts: [...s.quizAttempts, { ...a, id: uid(), at: now() }] })),
      markWatched: (id) =>
        set((s) => {
          const w = s.watched.find((x) => x.id === id);
          return {
            watched: w
              ? s.watched.map((x) => (x.id === id ? { ...x, at: now(), count: x.count + 1 } : x))
              : [...s.watched, { id, at: now(), count: 1 }],
          };
        }),
      toggleReady: (emergencyId) =>
        set((s) => ({
          readyEmergencies: s.readyEmergencies.includes(emergencyId)
            ? s.readyEmergencies.filter((x) => x !== emergencyId)
            : [...s.readyEmergencies, emergencyId],
        })),

      sendMessage: (m) => set((s) => ({ messages: [...s.messages, { ...m, id: uid(), at: now(), from: 'aile', synced: false }] })),
      receiveMessage: (text) => set((s) => ({ messages: [...s.messages, { id: uid(), at: now(), from: 'ekip', text, synced: true }] })),
      markMessagesSynced: (ids) =>
        set((s) => ({ messages: s.messages.map((m) => (ids.includes(m.id) ? { ...m, synced: true } : m)) })),

      toggleFollowUp: (id) =>
        set((s) => ({
          followUps: s.followUps.map((f) => (f.id === id ? { ...f, done: !f.done, doneAt: f.done ? undefined : now() } : f)),
        })),

      addScaleResponse: (r) => set((s) => ({ scaleResponses: [...s.scaleResponses, { ...r, id: uid(), at: now() }] })),

      addOutcome: (o) => set((s) => ({ outcomes: [...s.outcomes, { ...o, id: uid(), at: o.at ?? now() }] })),
      removeOutcome: (id) => set((s) => ({ outcomes: s.outcomes.filter((o) => o.id !== id) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      loadDemoData: () => {
        // Geç yükleme: demo verisi yalnızca istenirse paketten okunur
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const { buildDemoState } = require('@/content/demo') as typeof import('@/content/demo');
        const demo = buildDemoState();
        set((s) => ({ ...initialData, ...demo, settings: { ...s.settings, ...demo.settings, onboarded: true } }));
      },

      resetAll: () => set({ ...initialData }),
    }),
    {
      name: 'bakim-pusulasi',
      version: STORE_VERSION,
      storage: createJSONStorage(() => AsyncStorage),
      migrate: (persisted, version) => migrate(persisted, version) as unknown as AppState,
      partialize: (s) => {
        // Fonksiyonları dışarıda bırak, yalnızca veriyi kaydet
        const data: Record<string, unknown> = {};
        for (const k of Object.keys(initialData)) data[k] = (s as unknown as Record<string, unknown>)[k];
        return data as unknown as AppState;
      },
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AppState>;
        return {
          ...current,
          ...p,
          settings: { ...current.settings, ...(p.settings ?? {}), care: { ...current.settings.care, ...(p.settings?.care ?? {}) } },
        };
      },
    },
  ),
);

/** Kalıcı depodan yükleme tamamlandı mı */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useStore.persist.onFinishHydration(onChange),
    () => useStore.persist.hasHydrated(),
    () => false,
  );
}
