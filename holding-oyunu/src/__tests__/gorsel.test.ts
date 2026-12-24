import { ASSET_IDS } from '@/game/data';
import { CHOICES } from '@/game/choices';
import { LUXURY_IDS } from '@/game/people';
import { artFor } from '@/ui/artNames';

test('her karar kartının, yatırımın ve prestij varlığının görseli var', () => {
  const names = [...CHOICES.map((c) => c.art ?? `olay-${c.id}`), ...ASSET_IDS.map((a) => `varlik-${a}`), ...LUXURY_IDS.map((l) => `yasam-${l}`), 'mentor', 'mentor-mutlu', 'kupa', 'hedef', 'iflas', 'kasa'];
  expect(names.filter((n) => !artFor(n))).toEqual([]);
});
