import { stepEconomy, trend } from '@/game/economy';
import { createGame, migrate } from '@/game/engine';
import { date } from '@/game/format';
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

test('bakır zirvesi eski kayıtta ilk ekimde bir kez olur, sonra iner; yeni oyunda olmaz', () => {
  const play = (old: boolean, seed: number) => {
    let s = createGame('A', 'B', seed);
    if (old) {
      delete s.copperPeak;
      s = migrate(JSON.parse(JSON.stringify(s)))!;
      expect(s.copperPeak).toBe('bekliyor');
    }
    const seen: string[] = [];
    let [top, later] = [0, 0];
    for (let i = 0; i < 750; i++) {
      s.day += 1;
      stepEconomy(s);
      const x = s.assets.bakir.price / trend(s, 'bakir');
      if (s.news.some((n) => n.day === s.day && n.title === 'Bakır rekor kırdı')) {
        seen.push(date(s.day));
        top = x;
        later = s.day + 90;
        // Kayıt yeniden açılınca zirve tekrarlanmaz
        s = migrate(JSON.parse(JSON.stringify(s)))!;
        expect(s.copperPeak).toBe('bitti');
      }
      if (s.day === later) expect(x).toBeLessThan(top);
    }
    return { seen, top };
  };
  for (let seed = 1; seed <= 5; seed++) {
    const { seen, top } = play(true, seed);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatch(/Ekim/);
    expect(top).toBeGreaterThan(1.7);
    expect(play(false, seed).seen).toHaveLength(0);
  }
});
