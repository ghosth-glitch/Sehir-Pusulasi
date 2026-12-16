/**
 * Tanıtım/test amaçlı örnek veri (kurgusal hasta).
 * Ayarlar › "Örnek verileri yükle" ile yüklenir; gerçek kullanımda kullanılmaz.
 */
import { buildFollowUps } from '@/domain/followUp';
import { addDays, dayKey } from '@/domain/time';
import type { AppState } from '@/core/store';
import { uid } from '@/core/id';
import { DEFAULT_CARE_SETTINGS } from '@/domain/carePlan';

export function buildDemoState(): Partial<AppState> {
  const now = new Date();
  const discharge = addDays(now, -5).toISOString();
  const birth = new Date(now.getFullYear() - 4, now.getMonth(), 12).toISOString();
  const today = dayKey(now);

  const medIds = { lev: uid(), ome: uid(), bak: uid(), sal: uid() };

  return {
    profile: {
      name: 'Deniz (Örnek)',
      birthDate: birth,
      weightKg: 14,
      diagnosis: 'Spinal Musküler Atrofi Tip 1 (örnek)',
      neuroSummary: 'Baş kontrolü yok, göz teması kurar, sese yanıt verir.',
      respiratorySupport: ['trakeostomi', 'homevent', 'oksijen'],
      trachSize: '4.5 kafsız',
      ventilatorSettings: 'Gece PC modu — IPAP 16, PEEP 5, f 20 (örnek)',
      oxygenFlowLpm: 1,
      feedingRoute: 'peg',
      tubeSize: '14 Fr buton',
      mobility: 'tam_bagimli',
      positioningNeeds: '2 saatte bir sağ-sol yan; beslenme sırasında 30–45°.',
      allergies: ['Penisilin'],
      seizurePlan: {
        hasSeizureHistory: true,
        description: 'Sağ kolda ritmik kasılma, göz kayması',
        rescueAfterMinutes: 5,
        rescueMedication: 'Bukkal midazolam (ekibin belirlediği dozda)',
        callEmergencyAfterMinutes: 5,
      },
      baseline: {
        usualSpo2: 96,
        redSpo2: 90,
        usualRespRate: 24,
        usualHeartRate: 110,
        usualSuctionPerDay: 6,
        usualSecretion: 'Beyaz, akıcı',
        sleepPattern: 'Gece 22:00–07:00, gündüz 2 kısa uyku',
        dailyFeedingToleranceMl: 900,
        typicalBehaviour: 'Sabahları daha uyanık, müzikle sakinleşir.',
      },
      contacts: [
        { id: uid(), role: 'merkez', name: 'Çocuk Yoğun Bakım (örnek)', phone: '02120000000' },
        { id: uid(), role: 'hemsire', name: 'Taburculuk Hemşiresi (örnek)', phone: '05000000000' },
        { id: uid(), role: 'cihaz_firmasi', name: 'Ventilatör teknik servis (örnek)', phone: '08500000000' },
      ],
      address: 'Örnek Mah. Örnek Sok. No:1 İstanbul',
      parentPhone: '05000000001',
      dischargeDate: discharge,
    },
    medications: [
      {
        id: medIds.lev,
        name: 'Levetirasetam şurup',
        dose: '2 ml',
        route: 'peg',
        times: ['08:00', '20:00'],
        reason: 'Nöbetleri önlemek için',
        crushable: true,
        viaTube: true,
        missedDoseRule: '4 saatten az geçtiyse hemen verin, sonraki doza 4 saatten az varsa atlayın. Ekibe haber verin.',
        vomitRule: '15 dk içinde kustuysa ekibe danışın.',
        sideEffects: 'Uykululuk, huzursuzluk',
        redFlags: 'Döküntü, aşırı uykululuk',
        prescriptionEndDate: addDays(now, 4).toISOString(),
        stockDoses: 22,
        active: true,
      },
      {
        id: medIds.ome,
        name: 'Omeprazol süspansiyon',
        dose: '5 mg',
        route: 'peg',
        times: ['07:30'],
        reason: 'Mide asidini azaltmak (reflü)',
        crushable: false,
        viaTube: true,
        feedingGapMinutes: 30,
        missedDoseRule: 'Aynı gün hatırlarsanız verin.',
        active: true,
        stockDoses: 30,
      },
      {
        id: medIds.bak,
        name: 'Baklofen',
        dose: '2.5 mg',
        route: 'peg',
        times: ['08:00', '14:00', '22:00'],
        reason: 'Kas sertliğini azaltmak',
        crushable: true,
        viaTube: true,
        missedDoseRule: 'Bir sonraki doza 2 saatten az kaldıysa atlayın.',
        sideEffects: 'Kas gevşekliği, uykululuk',
        redFlags: 'Solunum yavaşlaması — 112',
        active: true,
        stockDoses: 12,
      },
      {
        id: medIds.sal,
        name: 'Salbutamol nebül',
        dose: '2.5 mg',
        route: 'nebul',
        times: ['09:00', '21:00'],
        reason: 'Hava yollarını açmak',
        active: true,
      },
    ],
    doseLogs: [
      {
        id: uid(),
        medicationId: medIds.ome,
        date: today,
        scheduledTime: '07:30',
        status: 'verildi',
        at: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 35).toISOString(),
        by: 'Anne',
        deviationMinutes: 5,
      },
    ],
    feedingPlan: [
      { id: uid(), time: '08:00', amountMl: 150, method: 'bolus', flushMl: 10 },
      { id: uid(), time: '12:00', amountMl: 150, method: 'bolus', flushMl: 10 },
      { id: uid(), time: '16:00', amountMl: 150, method: 'bolus', flushMl: 10 },
      { id: uid(), time: '22:00', amountMl: 450, method: 'pompa', rateMlH: 50, flushMl: 15 },
    ],
    vitals: Array.from({ length: 7 }).flatMap((_, i) => {
      const d = addDays(now, -6 + i);
      d.setHours(9, 0, 0, 0);
      return [
        { id: uid(), kind: 'spo2' as const, at: d.toISOString(), value: 95 + (i % 3) },
        { id: uid(), kind: 'solunum' as const, at: d.toISOString(), value: 22 + (i % 4) },
        { id: uid(), kind: 'ates' as const, at: d.toISOString(), value: 36.6 + (i % 3) * 0.2 },
        { id: uid(), kind: 'aspirasyon' as const, at: d.toISOString(), value: 5 + (i % 3), details: { renk: 'beyaz', kivam: 'akıcı' } },
      ];
    }),
    equipment: [
      { id: uid(), name: 'Yedek kanül (4.5)', category: 'solunum', quantity: 2, minQuantity: 1, unit: 'adet' },
      { id: uid(), name: 'Yedek kanül (4.0 — küçük boy)', category: 'solunum', quantity: 1, minQuantity: 1, unit: 'adet' },
      { id: uid(), name: 'Aspirasyon kateteri 8 Fr', category: 'sarf', quantity: 18, minQuantity: 30, unit: 'adet' },
      { id: uid(), name: 'HME filtre', category: 'sarf', quantity: 6, minQuantity: 5, unit: 'adet' },
      { id: uid(), name: 'Ev tipi ventilatör', category: 'solunum', batteryPercent: 85, nextServiceDate: addDays(now, 6).toISOString(), serviceContact: '08500000000' },
      { id: uid(), name: 'Portatif aspiratör', category: 'solunum', batteryPercent: 25 },
      { id: uid(), name: 'Oksijen tüpü (yedek)', category: 'solunum', fillPercent: 70 },
      { id: uid(), name: 'Mama (enteral)', category: 'beslenme', quantity: 9, minQuantity: 6, unit: 'kutu' },
    ],
    followUps: buildFollowUps(discharge, uid).map((f, i) => (i < 2 ? { ...f, done: true, doneAt: f.dueDate } : f)),
    messages: [
      { id: uid(), at: addDays(now, -2).toISOString(), from: 'ekip', text: 'Merhaba, eve geçişin 3. günündesiniz. Nasıl gidiyor? Sorunuz olursa buradan yazabilirsiniz.', synced: true },
      { id: uid(), at: addDays(now, -2).toISOString(), from: 'aile', text: 'Teşekkürler, gece 2 kez alarm çaldı ama aspirasyonla düzeldi.', synced: true },
    ],
    settings: {
      onboarded: true,
      caregivers: ['Anne', 'Baba'],
      activeCaregiver: 'Anne',
      notificationsEnabled: false,
      participantCode: 'DEMO-001',
      care: DEFAULT_CARE_SETTINGS,
      largeText: false,
    },
  };
}
