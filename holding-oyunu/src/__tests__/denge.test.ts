import { SECTOR_IDS } from '@/game/data';
import type { SectorId } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';

import { casualBot, playBot } from './bot';

/** Denge güvencesi: makul oynayan biri ilerler, ama oyun birkaç yılda bitmez. */
test.each<[SectorId, number]>([
  ['gida', 1], ['elektronik', 2], ['otomotiv', 3], ['kozmetik', 1], ['yapi', 2], ['tekstil', 1], ['mobilya', 2], ['tarim', 3],
  ['lojistik', 1], ['turizm', 2], ['restoran', 3], ['yazilim', 1], ['saglik', 2],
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

/** Ayar çekmeyen oyuncu da ilerlemeli: yerinde saymak oyunu sıkıcı yapıyordu. */
test.each(SECTOR_IDS)('%s: sıradan oyuncu ilk on ayda ikinci aşamaya geçer, kârı katlanır', (sector) => {
  for (const seed of [1, 2, 3]) {
    const { ups, state } = casualBot(seed, sector, 420);
    expect(state.bankrupt).toBe(false);
    expect(ups[0]).toBeLessThanOrEqual(300);
    expect(ups[0]).toBeGreaterThan(60);
    const { profitHist } = state.firms[0];
    expect(Math.max(...profitHist.slice(-4))).toBeGreaterThan(3 * profitHist[1]);
  }
});
