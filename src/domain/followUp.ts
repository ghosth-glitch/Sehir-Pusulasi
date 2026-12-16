import type { FollowUp } from './types';

/** Taburculuk sonrası standart izlem akışı: 48-72. saat, 7., 14., 30. gün */
export const FOLLOW_UP_PROTOCOL: { hours: number; label: string; kind: FollowUp['kind'] }[] = [
  { hours: 48, label: 'İlk 48 saat kontrolü (telefon)', kind: 'telefon' },
  { hours: 72, label: '72. saat belirti formu', kind: 'form' },
  { hours: 24 * 7, label: '7. gün görüntülü görüşme', kind: 'video' },
  { hours: 24 * 14, label: '14. gün izlem', kind: 'video' },
  { hours: 24 * 30, label: '30. gün değerlendirme ve ölçekler', kind: 'video' },
];

export function buildFollowUps(dischargeISO: string, makeId: () => string): FollowUp[] {
  const base = new Date(dischargeISO).getTime();
  return FOLLOW_UP_PROTOCOL.map((p) => ({
    id: makeId(),
    label: p.label,
    kind: p.kind,
    dueDate: new Date(base + p.hours * 3600 * 1000).toISOString(),
    done: false,
  }));
}

/** 30 günlük yeniden yatış penceresi içinde mi */
export function within30Days(dischargeISO: string | undefined, eventISO: string): boolean {
  if (!dischargeISO) return false;
  const diff = new Date(eventISO).getTime() - new Date(dischargeISO).getTime();
  return diff >= 0 && diff <= 30 * 86400000;
}
