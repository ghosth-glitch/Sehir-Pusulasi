import { colors } from '@/core/theme';
import type { IconName } from '@/core/ui';
import type { CareTaskCategory } from '@/domain/types';

export const CATEGORY_META: Record<CareTaskCategory, { icon: IconName; color: string; label: string }> = {
  ilac: { icon: 'medkit', color: colors.blue, label: 'İlaç' },
  beslenme: { icon: 'nutrition', color: colors.green, label: 'Beslenme' },
  flush: { icon: 'water-outline', color: colors.accent, label: 'Tüp yıkama' },
  aspirasyon: { icon: 'water', color: colors.primary, label: 'Balgam çekme' },
  pozisyon: { icon: 'bed', color: colors.purple, label: 'Pozisyon' },
  trakeostomi: { icon: 'medical', color: colors.primary, label: 'Trakeostomi' },
  cihaz: { icon: 'hardware-chip', color: colors.yellow, label: 'Cihaz' },
  izlem: { icon: 'pulse', color: colors.red, label: 'Ölçüm' },
  diger: { icon: 'ellipsis-horizontal', color: colors.textMuted, label: 'Diğer' },
};
