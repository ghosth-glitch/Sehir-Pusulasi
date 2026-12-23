import type { SectorId } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';

import { playBot } from './bot';

/** Denge güvencesi: makul oynayan biri ilerler, ama oyun birkaç yılda bitmez. */
test.each<[SectorId, number]>([
  ['gida', 1], ['elektronik', 2], ['otomotiv', 3], ['kozmetik', 1], ['yapi', 2], ['tekstil', 1], ['mobilya', 2], ['tarim', 3],
  ['lojistik', 1], ['turizm', 2], ['restoran', 3], ['yazilim', 1],
])(
  '%s (tohum %i): 6 yılda büyür ama milyarder olmaz',
  (sector, seed) => {
    const s = playBot(seed, sector, 6);
    expect(s.bankrupt).toBe(false);
    expect(Math.max(...s.firms.map((f) => f.stage))).toBeGreaterThanOrEqual(1);
    expect(netWorthUsd(s)).toBeGreaterThan(300_000);
    expect(netWorthUsd(s)).toBeLessThan(1e9);
  },
);
