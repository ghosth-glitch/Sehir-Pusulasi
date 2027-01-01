import { createGame, withGoals } from '@/game/engine';
import { heading, planVisit } from '@/ui/sim/plan';
import { shopRoom } from '@/ui/sim/rooms';

declare const require: (name: string) => any;
declare const __dirname: string;
const fs = require('fs');
const path = require('path');

const files = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e: any) => (e.isDirectory() ? files(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));

test('yardımcı worklet içinde ortak değer okunmaz (okunursa stil yenilenmez, karakter ilk yönünde kalır)', () => {
  const bad: string[] = [];
  for (const file of files(path.join(__dirname, '..')).filter((f) => !f.includes('__tests__'))) {
    const lines: string[] = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((line, i) => {
      if (!/^\s*'worklet';/.test(line)) return;
      const pad = line.length - line.trimStart().length;
      for (let k = i + 1; k < lines.length && (lines[k].trim() === '' || lines[k].length - lines[k].trimStart().length >= pad); k++) if (/\.(get\(\)|value\b)/.test(lines[k])) bad.push(`${path.basename(file)}:${k + 1}`);
    });
  }
  expect(bad).toEqual([]);
});

test('ziyaretçi her adımda gittiği yöne bakar', () => {
  const room = shopRoom('restoran', 1)!;
  let n = 0;
  const v = planVisit(room, true, () => ((n += 0.37) % 1));
  v.walk.forEach((walk, i) => {
    if (walk) expect(v.dir[i]).toBe(heading([v.x[i], v.y[i]], [v.x[i + 1], v.y[i + 1]]));
  });
});

test('hedef ödülü bir kez ödenir', () => {
  const g = createGame('A', 'B', 1);
  const s = { ...g, ledger: [{ profit: 1 } as never] };
  const once = withGoals(s);
  expect(once.goals).toContain('kar');
  expect(once.cash).toBeGreaterThan(s.cash);
  expect(once.news[0].title).toContain('Girişimci desteği');
  expect(withGoals(once).cash).toBe(once.cash);
  expect(s.cash).toBe(g.cash);
});
