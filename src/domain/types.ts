/**
 * Uygulamanın temel veri modelleri.
 * Bu tipler kalıcı depolamaya yazılır; alan eklerken isteğe bağlı (optional)
 * ekleyin ya da `src/core/store/migrations.ts` içine bir göç adımı yazın.
 */

export type ID = string;
/** ISO 8601 tarih-saat metni */
export type ISODate = string;
/** "HH:MM" biçiminde saat */
export type TimeOfDay = string;

// ---------------------------------------------------------------------------
// Hasta profili
// ---------------------------------------------------------------------------

export type RespiratorySupport = 'trakeostomi' | 'homevent' | 'bipap' | 'cpap' | 'oksijen';
export type FeedingRoute = 'oral' | 'ng' | 'peg' | 'nj';
export type MobilityLevel = 'bagimsiz' | 'kismi_destek' | 'tam_bagimli';

export interface Contact {
  id: ID;
  role: 'merkez' | 'doktor' | 'hemsire' | 'evde_bakim' | 'cihaz_firmasi' | 'yakin' | 'diger';
  name: string;
  phone: string;
  note?: string;
}

export interface Baseline {
  /** Çocuğun olağan satürasyonu (%) */
  usualSpo2?: number;
  /** Bu değerin altı kırmızı alarm kabul edilir (klinik ekip belirler) */
  redSpo2?: number;
  usualRespRate?: number;
  usualHeartRate?: number;
  /** Günde olağan aspirasyon sayısı */
  usualSuctionPerDay?: number;
  usualSecretion?: string;
  sleepPattern?: string;
  dailyFeedingToleranceMl?: number;
  typicalBehaviour?: string;
}

export interface SeizurePlan {
  hasSeizureHistory: boolean;
  description?: string;
  /** Kurtarma ilacının verileceği süre (dk) */
  rescueAfterMinutes?: number;
  rescueMedication?: string;
  callEmergencyAfterMinutes?: number;
}

export interface ChildProfile {
  name: string;
  birthDate?: ISODate;
  weightKg?: number;
  diagnosis?: string;
  neuroSummary?: string;
  respiratorySupport: RespiratorySupport[];
  trachSize?: string;
  ventilatorSettings?: string;
  oxygenFlowLpm?: number;
  feedingRoute: FeedingRoute;
  tubeSize?: string;
  mobility: MobilityLevel;
  positioningNeeds?: string;
  allergies: string[];
  seizurePlan: SeizurePlan;
  baseline: Baseline;
  contacts: Contact[];
  address?: string;
  parentPhone?: string;
  dischargeDate?: ISODate;
}

// ---------------------------------------------------------------------------
// İlaç güvenliği
// ---------------------------------------------------------------------------

export type MedRoute = 'oral' | 'ng' | 'peg' | 'inhaler' | 'nebul' | 'rektal' | 'cilt' | 'diger';

export interface Medication {
  id: ID;
  name: string;
  dose: string;
  route: MedRoute;
  times: TimeOfDay[];
  reason?: string;
  crushable?: boolean;
  viaTube?: boolean;
  /** Beslenmeden önce/sonra bırakılması gereken süre (dk) */
  feedingGapMinutes?: number;
  missedDoseRule?: string;
  vomitRule?: string;
  sideEffects?: string;
  redFlags?: string;
  prescriptionEndDate?: ISODate;
  /** Kalan doz sayısı (stok) */
  stockDoses?: number;
  active: boolean;
}

export type DoseStatus = 'verildi' | 'atlandi' | 'kusma_sonrasi_tekrar' | 'ertelendi';

export interface DoseLog {
  id: ID;
  medicationId: ID;
  /** Planlanan gün (YYYY-MM-DD) */
  date: string;
  scheduledTime: TimeOfDay;
  status: DoseStatus;
  at: ISODate;
  by?: string;
  note?: string;
  /** Plan saatinden sapma (dk), pozitif = geç */
  deviationMinutes?: number;
}

export interface Handover {
  id: ID;
  at: ISODate;
  from: string;
  to: string;
  note: string;
  /** Devir anında bekleyen/eksik dozların özeti */
  pendingSummary: string;
}

// ---------------------------------------------------------------------------
// Beslenme
// ---------------------------------------------------------------------------

export interface FeedingSlot {
  id: ID;
  time: TimeOfDay;
  amountMl: number;
  method: 'bolus' | 'pompa' | 'oral';
  /** Pompa hızı (ml/saat) */
  rateMlH?: number;
  flushMl?: number;
}

export interface FeedingLog {
  id: ID;
  at: ISODate;
  amountMl: number;
  tolerated: 'iyi' | 'kismi' | 'kotu';
  symptoms: ('kusma' | 'oksurme' | 'distansiyon' | 'reflu' | 'ishal' | 'kabizlik' | 'tikanma')[];
  note?: string;
}

// ---------------------------------------------------------------------------
// Günlük izlem
// ---------------------------------------------------------------------------

export type VitalKind =
  | 'spo2'
  | 'nabiz'
  | 'solunum'
  | 'ates'
  | 'aspirasyon'
  | 'oksijen'
  | 'ventilator'
  | 'disari_cikis'
  | 'uyku'
  | 'nobet'
  | 'pozisyon';

export interface VitalLog {
  id: ID;
  kind: VitalKind;
  at: ISODate;
  value?: number;
  /** Ek nitelikler: sekresyon rengi/kıvamı, dışkı tipi, nöbet süresi vb. */
  details?: Record<string, string | number | boolean>;
  note?: string;
}

// ---------------------------------------------------------------------------
// Erken uyarı
// ---------------------------------------------------------------------------

export type WarningLevel = 'yesil' | 'sari' | 'kirmizi';

export interface WarningInput {
  respRate?: number;
  spo2?: number;
  heartRate?: number;
  temperature?: number;
  retractions?: boolean;
  cyanosis?: boolean;
  apnea?: boolean;
  suctionIncreased?: boolean;
  secretionChange?: boolean;
  /** Trakeostomide tıkanma şüphesi (hava geçmiyor, aspirasyon kateteri ilerlemiyor) */
  trachBlockSuspected?: boolean;
  /** Trakeostomi çevresinden hava kaçağı */
  trachAirLeak?: boolean;
  /** Kanül yerinden çıktı */
  decannulation?: boolean;
  feedingIntolerance?: boolean;
  consciousness?: 'olagan' | 'uykuya_egilim' | 'zor_uyaniyor' | 'yanitsiz';
  seizureMinutes?: number;
  reducedUrine?: boolean;
  /** Ailenin "çocuğum normalden farklı" hissi */
  parentConcern?: boolean;
}

export interface WarningFinding {
  code: string;
  level: WarningLevel;
  message: string;
  /** İlgili acil durum protokolü */
  protocolId?: string;
}

export interface WarningResult {
  level: WarningLevel;
  findings: WarningFinding[];
  actions: string[];
}

export interface Assessment {
  id: ID;
  at: ISODate;
  input: WarningInput;
  result: WarningResult;
}

// ---------------------------------------------------------------------------
// Ekipman
// ---------------------------------------------------------------------------

export interface EquipmentItem {
  id: ID;
  name: string;
  category: 'solunum' | 'beslenme' | 'izlem' | 'sarf' | 'enerji';
  /** Stoklu sarf için mevcut adet */
  quantity?: number;
  minQuantity?: number;
  unit?: string;
  /** Şarjlı cihazlar için batarya yüzdesi */
  batteryPercent?: number;
  /** Oksijen tüpü doluluk yüzdesi */
  fillPercent?: number;
  nextServiceDate?: ISODate;
  serviceContact?: string;
}

export interface DailyCheck {
  date: string;
  checkedIds: ID[];
}

// ---------------------------------------------------------------------------
// Eğitim, tele-izlem, psikososyal, araştırma çıktıları
// ---------------------------------------------------------------------------

export interface QuizAttempt {
  id: ID;
  quizId: string;
  at: ISODate;
  score: number;
  total: number;
  phase: 'taburculuk_oncesi' | 'taburculuk_sonrasi' | 'serbest';
}

export interface Message {
  id: ID;
  at: ISODate;
  from: 'aile' | 'ekip';
  text: string;
  attachmentUri?: string;
  attachmentType?: 'image' | 'video';
  /** Sunucuya gönderildi mi (çevrimdışı kuyruk) */
  synced: boolean;
}

export interface FollowUp {
  id: ID;
  label: string;
  dueDate: ISODate;
  kind: 'telefon' | 'video' | 'form';
  done: boolean;
  doneAt?: ISODate;
}

export interface ScaleResponse {
  id: ID;
  scaleId: string;
  at: ISODate;
  answers: number[];
  score: number;
}

export type OutcomeEventKind = 'acil_basvuru' | 'yeniden_yatis' | 'ilac_hatasi' | 'acil_durum_yonetimi';

export interface OutcomeEvent {
  id: ID;
  kind: OutcomeEventKind;
  at: ISODate;
  note?: string;
  /** Acil durum yönetimi için: başarıyla yönetildi mi */
  success?: boolean;
  protocolId?: string;
}

export interface CareTaskDone {
  /** `${date}|${taskKey}` */
  key: string;
  at: ISODate;
  by?: string;
}

export interface CustomTask {
  id: ID;
  title: string;
  time: TimeOfDay;
  category: CareTaskCategory;
}

export type CareTaskCategory =
  | 'ilac'
  | 'beslenme'
  | 'flush'
  | 'aspirasyon'
  | 'pozisyon'
  | 'trakeostomi'
  | 'cihaz'
  | 'izlem'
  | 'diger';

export interface CareTask {
  key: string;
  time: TimeOfDay;
  title: string;
  subtitle?: string;
  category: CareTaskCategory;
  refId?: ID;
}
