import type { Contact, FeedingRoute, MobilityLevel, RespiratorySupport } from '@/domain/types';

export const RESP_OPTIONS: { value: RespiratorySupport; label: string }[] = [
  { value: 'trakeostomi', label: 'Trakeostomi' },
  { value: 'homevent', label: 'Ev ventilatörü' },
  { value: 'bipap', label: 'Gece BiPAP' },
  { value: 'cpap', label: 'CPAP' },
  { value: 'oksijen', label: 'Oksijen' },
];
export const FEEDING_OPTIONS: { value: FeedingRoute; label: string }[] = [
  { value: 'oral', label: 'Ağızdan' },
  { value: 'ng', label: 'NG tüp' },
  { value: 'peg', label: 'PEG / buton' },
  { value: 'nj', label: 'NJ tüp' },
];
export const MOBILITY_OPTIONS: { value: MobilityLevel; label: string }[] = [
  { value: 'bagimsiz', label: 'Bağımsız' },
  { value: 'kismi_destek', label: 'Kısmi destek' },
  { value: 'tam_bagimli', label: 'Tam bağımlı' },
];
export const CONTACT_ROLES: { value: Contact['role']; label: string }[] = [
  { value: 'merkez', label: 'Birincil merkez' },
  { value: 'doktor', label: 'Doktor' },
  { value: 'hemsire', label: 'Hemşire' },
  { value: 'evde_bakim', label: 'Evde bakım' },
  { value: 'cihaz_firmasi', label: 'Cihaz firması' },
  { value: 'yakin', label: 'Yakın' },
  { value: 'diger', label: 'Diğer' },
];
