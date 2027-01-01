import { SECTOR_IDS, STORE_SIZES } from '@/game/data';
import { planVisit, route } from '@/ui/sim/plan';
import { ROOM_ART, SPRITE_ART } from '@/ui/sim/roomArt';
import { plantRoom, plantTier, SHEETS, shopRoom, type P } from '@/ui/sim/rooms';

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const inFrame = ([u, v]: P) => u >= 0 && u <= 1 && v >= 0 && v <= 1;
const shops = SECTOR_IDS.flatMap((s) => STORE_SIZES.map((_, i) => [s, i] as const));
const plants = SECTOR_IDS.flatMap((s) => [0, 1, 2].map((i) => [s, i] as const));

test.each(shops)('mağaza %s-%i: görsel, yollar ve ziyaret sağlam', (sector, size) => {
  const room = shopRoom(sector, size)!;
  expect(room).toBeDefined();
  expect(ROOM_ART[`${sector}-m${size}`]).toBeDefined();
  if (room.front) expect(ROOM_ART[`${sector}-m${size}-on`]).toBeDefined();
  expect(room.spots.some((s) => s.kind === 'kasa')).toBe(true);
  for (const s of room.spots) {
    // Kapıdan her noktaya yürünebilmeli
    expect(route(room, room.door, s.n).at(-1)).toBe(s.n);
    expect(inFrame(room.nodes[s.n])).toBe(true);
  }
  for (const d of room.drives ?? []) expect(SPRITE_ART[`${d.kind}-0-a`]).toBeDefined();
  const rnd = seeded(size * 100 + 7);
  for (let i = 0; i < 40; i++) {
    const v = planVisit(room, i % 3 > 0, rnd);
    expect(v.t.every((t, k) => k === 0 || t >= v.t[k - 1])).toBe(true);
    expect(v.dir.length).toBe(v.t.length - 1);
    expect(v.end).toBeGreaterThan(3000);
    expect(v.end).toBeLessThan(90000);
    expect([v.x[0], v.y[0]]).toEqual([v.x.at(-1), v.y.at(-1)]);
    expect(v.payAt === null).toBe(i % 3 === 0);
  }
});

test.each(plants)('üretim %s-%i: görsel, bant ve istasyonlar sağlam', (sector, tier) => {
  const room = plantRoom(sector, tier)!;
  expect(room).toBeDefined();
  expect(ROOM_ART[`${sector}-u${tier}`]).toBeDefined();
  if (room.front) expect(ROOM_ART[`${sector}-u${tier}-on`]).toBeDefined();
  expect(room.lines.length).toBeGreaterThan(0);
  for (const l of room.lines) {
    expect(l.pts.length).toBeGreaterThan(1);
    expect(l.stations.every((x, i) => x > 0 && x < 1 && (i === 0 || x > l.stations[i - 1]))).toBe(true);
  }
  expect(room.workers.every((w) => inFrame(w.p))).toBe(true);
});

test('bütün sprite şeritlerinin ölçüsü ve dosyası var', () => {
  const names = [
    ...Array.from({ length: 8 }, (_, i) => [`kisi-${i}-a`, `kisi-${i}-y`, `kisi-${i}-dur-a`, `kisi-${i}-dur-y`]).flat(),
    ...SECTOR_IDS.flatMap((s) => [`personel-${s}-a`, `urun-${s}`]),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => [`isci-${i}-a`, `isci-${i}-y`]), 'robot', 'forklift-a', 'forklift-y',
    ...[0, 1, 2, 3].flatMap((i) => [`araba-${i}-a`, `araba-${i}-y`]), 'kamyon-0-a', 'kamyon-1-y', 'moto-0-a', 'ucak-0-a',
  ];
  expect(names.filter((n) => !SHEETS[n] || !SPRITE_ART[n])).toEqual([]);
});

test('üretim yeri aşamayla büyür', () => expect([1, 2, 3, 4, 5].map(plantTier)).toEqual([0, 1, 1, 2, 2]));
