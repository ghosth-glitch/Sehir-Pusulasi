import { stepEconomy, trend } from '@/game/economy';
import { createGame } from '@/game/engine';
import { MINE_CUT } from '@/game/newsEvents';

const run = (seed: number, start: number, days: number) => {
  const s = createGame('A', 'B', seed);
  s.assets = { ...s.assets, bakir: { ...s.assets.bakir, price: trend(s, 'bakir') * start } };
  let cuts = 0;
  for (let i = 0; i < days; i++) {
    s.day += 1;
    stepEconomy(s);
    cuts += s.news.filter((n) => n.day === s.day && n.title === MINE_CUT.title).length;
  }
  return { at: s.assets.bakir.price / trend(s, 'bakir'), cuts };
};

test('dibe vuran bakır aylar içinde toparlanır, madenler üretimi kısar', () => {
  const all = Array.from({ length: 40 }, (_, i) => run(i + 1, 0.6, 120));
  const mid = all.map((x) => x.at).sort((a, b) => a - b)[20];
  expect(mid).toBeGreaterThan(0.8);
  expect(mid).toBeLessThan(1.15);
  expect(all.filter((x) => x.cuts > 0).length).toBeGreaterThan(36);
  expect(Math.max(...all.map((x) => x.cuts))).toBeLessThanOrEqual(2);
});

test('olağan fiyatta üretim kısma haberi çıkmaz', () => {
  expect(Array.from({ length: 20 }, (_, i) => run(i + 1, 1.1, 20)).every((x) => x.cuts === 0)).toBe(true);
});
