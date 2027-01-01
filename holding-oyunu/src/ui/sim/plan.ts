import { ASPECT, type Dir, type P, type ShopRoom, type SpotKind } from './rooms';

/** Bir ziyaretçinin baştan sona yolu: `t[i]` anında (ms) `x[i], y[i]` noktasında */
export interface Visit {
  t: number[];
  x: number[];
  y: number[];
  dir: Dir[];
  /** i. dilimde yürüyor mu */
  walk: boolean[];
  /** Kasada ödediği an; almadan çıktıysa null */
  payAt: number | null;
  /** Vazgeçtiği an ve yer; aldıysa null */
  quitAt: number | null;
  end: number;
}

export const heading = (a: P, b: P): Dir => (b[0] >= a[0] ? (b[1] >= a[1] ? 0 : 3) : b[1] >= a[1] ? 1 : 2);
/** Oda genişliği cinsinden uzaklık */
export const gap = (a: P, b: P) => Math.hypot(b[0] - a[0], (b[1] - a[1]) / ASPECT);

/** Düğümler arası en kısa yol (Dijkstra; odalar küçük) */
export function route(room: Pick<ShopRoom, 'nodes' | 'edges'>, from: number, to: number): number[] {
  const dist = room.nodes.map(() => Infinity);
  const prev = room.nodes.map(() => -1);
  const open = new Set(room.nodes.keys());
  dist[from] = 0;
  while (open.size) {
    let at = -1;
    for (const i of open) if (at < 0 || dist[i] < dist[at]) at = i;
    if (at === to || dist[at] === Infinity) break;
    open.delete(at);
    for (const [a, b] of room.edges) {
      const next = a === at ? b : b === at ? a : -1;
      if (next < 0) continue;
      const d = dist[at] + gap(room.nodes[at], room.nodes[next]);
      if (d < dist[next]) {
        dist[next] = d;
        prev[next] = at;
      }
    }
  }
  if (from !== to && prev[to] < 0) return [from];
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return path;
}

const WALK = 1.25; // dünya birimi / saniye
const STAY: Record<SpotKind, [number, number]> = { bak: [900, 2200], kasa: [1100, 700], otur: [5000, 5000], git: [2600, 2400] };

/** Kapıdan girip gezen, alırsa kasaya uğrayan ziyaretçi */
export function planVisit(room: ShopRoom, buys: boolean, rnd: () => number, taken: ReadonlySet<number> = new Set()): Visit {
  const v: Visit = { t: [0], x: [], y: [], dir: [], walk: [], payAt: null, quitAt: null, end: 0 };
  let at = room.door;
  let clock = 0;
  v.x.push(room.nodes[at][0]);
  v.y.push(room.nodes[at][1]);
  const add = (p: P, ms: number, dir: Dir, walk: boolean) => {
    clock += ms;
    v.t.push(clock);
    v.x.push(p[0]);
    v.y.push(p[1]);
    v.dir.push(dir);
    v.walk.push(walk);
  };
  const go = (to: number) => {
    const path = route(room, at, to);
    for (let i = 1; i < path.length; i++) {
      const a = room.nodes[path[i - 1]];
      const b = room.nodes[path[i]];
      add(b, Math.max(60, (gap(a, b) / room.scale / WALK) * 1000), heading(a, b), true);
    }
    at = path[path.length - 1];
  };
  const visit = (kind: SpotKind) => {
    const all = room.spots.filter((s) => s.kind === kind && s.n !== at);
    const free = all.filter((s) => !taken.has(s.n));
    const list = free.length ? free : all;
    if (!list.length) return false;
    const spot = list[Math.floor(rnd() * list.length)];
    go(spot.n);
    const [base, extra] = STAY[kind];
    add(room.nodes[spot.n], base + rnd() * extra, spot.dir, false);
    return true;
  };
  const looks = 1 + Math.floor(rnd() * 3);
  for (let i = 0; i < looks; i++) visit('bak');
  if (buys) {
    const paid = visit('kasa');
    v.payAt = clock - (paid ? 300 : 0);
    // Oturulan ya da kalınan yerler: lokantada masa, otelde oda
    if (room.spots.some((s) => s.kind === 'git') && rnd() < 0.7) visit('git');
    else if (room.spots.some((s) => s.kind === 'otur') && rnd() < 0.8) visit('otur');
  } else v.quitAt = clock - 400;
  go(room.door);
  v.end = clock;
  return v;
}

export interface Path { x: number[]; y: number[]; at: number[]; length: number }
/** Kırık çizgi üstünde 0..1 oranındaki noktayı hızlı bulmak için ön hesap */
export function measure(pts: P[]): Path {
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + gap(pts[i - 1], pts[i]));
  const length = at[at.length - 1] || 1;
  return { x: pts.map((p) => p[0]), y: pts.map((p) => p[1]), at: at.map((d) => d / length), length };
}
