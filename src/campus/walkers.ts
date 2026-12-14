// 从 app/src/game/walkers.ts 移植：同学在道路网上行走。
// 视频是逐帧独立渲染的，所以把「随机挑路 → 走 → 停」预先排成一条时间线，
// 任意帧只做纯函数插值，不依赖 Math.random。
import art from './art.json';
import { ROAD_EDGES, ROAD_NODES } from './roads';
import type { Rect } from './layout';

export type Point = readonly [number, number];
export type Facing = 'left' | 'right' | 'front' | 'back';

/** 走路速度（世界单位 / 秒）。App 里是 32，宣传片里调快一点更有生气。 */
export const SPEED = 32;

const ADJ: number[][] = ROAD_NODES.map(() => []);
for (const [a, b] of ROAD_EDGES) { ADJ[a].push(b); ADJ[b].push(a); }
const dist = (a: number, b: number) => Math.abs(ROAD_NODES[a][0] - ROAD_NODES[b][0]) + Math.abs(ROAD_NODES[a][1] - ROAD_NODES[b][1]);

/** 两个路口之间的最短路（含起点和终点）；不连通时返回只有起点的路线。 */
export function route(from: number, to: number): number[] {
  const best = ROAD_NODES.map(() => Infinity), prev = ROAD_NODES.map(() => -1), done = ROAD_NODES.map(() => false);
  best[from] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < ROAD_NODES.length; i++) if (!done[i] && best[i] < Infinity && (u < 0 || best[i] < best[u])) u = i;
    if (u < 0 || u === to) break;
    done[u] = true;
    for (const v of ADJ[u]) if (best[u] + dist(u, v) < best[v]) { best[v] = best[u] + dist(u, v); prev[v] = u; }
  }
  if (best[to] === Infinity) return [from];
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return path;
}

/** 下一个目的地：随机挑一个离得不太近的路口，免得原地打转。 */
export function pickDestination(at: number, rand: () => number): number {
  const far = ROAD_NODES.map((_, i) => i).filter(i => i !== at && dist(at, i) >= 300);
  const pool = far.length ? far : ROAD_NODES.map((_, i) => i).filter(i => i !== at);
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}

/** 到了目的地停多久（秒）：大多停一两秒，偶尔站久一点。 */
export function pauseSec(rand: () => number) {
  return rand() < 0.25 ? 3 + rand() * 3 : 0.9 + rand() * 1.4;
}

export function facing(from: Point, to: Point): Facing {
  if (to[0] !== from[0]) return to[0] > from[0] ? 'right' : 'left';
  return to[1] > from[1] ? 'front' : 'back';
}

/** 一段直路走多久（秒）。 */
export const legSec = (from: Point, to: Point, speed = SPEED) => (Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1])) / speed;

// ---------- 互相避让：靠右走，停下时站到路边 ----------
export const LANE = 12;
export const REST = 28;
const FEET = 10;      // 两脚各占的半宽（与道路自检一致）
const TRUNK_GAP = 14; // 离树干、灯柱的最小距离

const OBSTACLES = art.obstacles as Rect[];
const TRUNKS = art.trunks as { x: number; y: number; kind: string }[];

/** 朝 from → to 走时，右手边的单位方向（屏幕坐标：x 向右、y 向下）。 */
export function rightOf(from: Point, to: Point): Point {
  if (to[0] !== from[0]) return to[0] > from[0] ? [0, 1] : [0, -1];
  return to[1] > from[1] ? [-1, 0] : [1, 0];
}

const clearLane = (p: Point, q: Point) => {
  const lane = { x: Math.min(p[0], q[0]) - FEET, y: Math.min(p[1], q[1]) - 4, x1: Math.max(p[0], q[0]) + FEET, y1: Math.max(p[1], q[1]) + 2 };
  for (const o of OBSTACLES) {
    if (lane.x < o.x + o.width - 1 && o.x < lane.x1 - 1 && lane.y < o.y + o.height - 1 && o.y < lane.y1 - 1) return false;
  }
  for (const trunk of TRUNKS) {
    const cx = Math.max(Math.min(p[0], q[0]), Math.min(trunk.x, Math.max(p[0], q[0])));
    const cy = Math.max(Math.min(p[1], q[1]), Math.min(trunk.y, Math.max(p[1], q[1])));
    if (Math.hypot(trunk.x - cx, trunk.y - cy) < TRUNK_GAP) return false;
  }
  return true;
};
const ROOM = new Map<string, number>();
/** 路段 a → b 往右手边最多能让出多远还不踩到地块、花坛，不碰树干灯柱（逐单位试，结果缓存）。 */
export function roomRight(a: number, b: number): number {
  const key = `${a}>${b}`;
  const cached = ROOM.get(key);
  if (cached !== undefined) return cached;
  const p = ROAD_NODES[a], q = ROAD_NODES[b], [rx, ry] = rightOf(p, q);
  let d = 0;
  while (d < REST && clearLane([p[0] + rx * (d + 1), p[1] + ry * (d + 1)], [q[0] + rx * (d + 1), q[1] + ry * (d + 1)])) d++;
  ROOM.set(key, d);
  return d;
}
const offset = (a: number, b: number, want: number): Point => {
  const [rx, ry] = rightOf(ROAD_NODES[a], ROAD_NODES[b]), d = Math.min(want, roomRight(a, b));
  return [rx * d, ry * d];
};

/** 沿路线走第一段（path[0] → path[1]）要去的点：靠右走，在路口按前后两段各自的右侧偏移拐弯。 */
export function legTarget(path: readonly number[]): Point {
  const [a, b, c] = path, node = ROAD_NODES[b];
  if (c === undefined) {
    const [ox, oy] = offset(a, b, REST);
    return [node[0] + ox, node[1] + oy];
  }
  const [ox, oy] = offset(a, b, LANE), [nx, ny] = offset(b, c, LANE);
  const turning = (ROAD_NODES[a][0] === node[0]) !== (node[0] === ROAD_NODES[c][0]);
  return turning ? [node[0] + ox + nx, node[1] + oy + ny] : [node[0] + ox, node[1] + oy];
}

/** 层次：画面里靠下（脚底 y 大）的东西在前面。物体用偶数层，同学用奇数层，永不打平。 */
export const objectZ = (footY: number) => Math.round(footY) * 2;
export const walkerZ = (footY: number) => Math.round(footY) * 2 + 1;

/** 同学的衣服颜色（与矢量版 VK.KIDS 一致）。 */
export const KIDS = {
  blue: { shirt: '#4f8fd6', shirtD: '#3d74b3', hair: '#3b2a20', pants: '#3c3a52', pantsD: '#2c2a3e', bag: '#f2b33d' },
  pink: { shirt: '#e8738a', shirtD: '#c95a71', hair: '#5a3a28', pants: '#4a5a8a', pantsD: '#37446b', bag: '#f2b33d' },
  green: { shirt: '#5fb48a', shirtD: '#47936e', hair: '#2a2a2a', pants: '#3c3a52', pantsD: '#2c2a3e', bag: '#f2b33d' },
  yellow: { shirt: '#f2c14e', shirtD: '#d4a234', hair: '#3b2a20', pants: '#4a5a8a', pantsD: '#37446b', bag: '#e8738a' },
  purple: { shirt: '#9a7fd1', shirtD: '#7f66b3', hair: '#2a2a2a', pants: '#3c3a52', pantsD: '#2c2a3e', bag: '#5fb48a' },
  orange: { shirt: '#ee8a4f', shirtD: '#cf6f38', hair: '#5a3a28', pants: '#3c3a52', pantsD: '#2c2a3e', bag: '#4f8fd6' },
} as const;
export type Kid = (typeof KIDS)[keyof typeof KIDS];
export type KidKey = keyof typeof KIDS;
const kidPalettes = Object.values(KIDS);

export function citizenKid(templateKey: string): Kid {
  let hash = 0;
  for (const letter of templateKey) hash = (31 * hash + letter.charCodeAt(0)) % 65521;
  return kidPalettes[hash % kidPalettes.length];
}

/** 地图上的 8 个同学：颜色与出发路口（打散在南北各处）。 */
export const CAST: readonly { kid: KidKey; start: number }[] = [
  { kid: 'blue', start: 1 }, { kid: 'pink', start: 8 }, { kid: 'green', start: 12 }, { kid: 'yellow', start: 19 },
  { kid: 'purple', start: 24 }, { kid: 'orange', start: 6 }, { kid: 'blue', start: 16 }, { kid: 'pink', start: 26 },
];

// ---------- 确定性时间线 ----------
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Leg { t0: number; t1: number; from: Point; to: Point; facing: Facing; moving: boolean }

/** 预排一个同学 seconds 秒内的完整行程（走 → 停 → 走 …）。 */
export function planWalk({ start, seconds, speed = SPEED, seed = 1 }: { start: number; seconds: number; speed?: number; seed?: number }): Leg[] {
  const rand = mulberry32(seed);
  const legs: Leg[] = [];
  let node = start, path: number[] = [start], t = 0;
  while (t < seconds) {
    if (path.length < 2) path = route(node, pickDestination(node, rand));
    if (path.length < 2) break;
    const a = ROAD_NODES[path[0]], b = ROAD_NODES[path[1]];
    const target = legTarget(path);
    const sec = legSec(a, target, speed);
    legs.push({ t0: t, t1: t + sec, from: a, to: target, facing: facing(a, b), moving: true });
    t += sec;
    path.shift();
    node = path[0];
    if (path.length < 2) {
      const pause = pauseSec(rand);
      legs.push({ t0: t, t1: t + pause, from: target, to: target, facing: 'front', moving: false });
      t += pause;
    }
  }
  return legs;
}

const STEP_SEC = 0.64; // 迈一步（两腿各摆一次）的时间

/** 某一时刻同学的状态：位置、朝向、迈步相位、摆幅。 */
export function walkerAt(legs: readonly Leg[], t: number) {
  let leg = legs[0];
  for (const item of legs) { if (t >= item.t0) leg = item; else break; }
  if (!leg) return { x: ROAD_NODES[0][0], y: ROAD_NODES[0][1], facing: 'front' as Facing, phase: 0, amp: 0 };
  const span = Math.max(1e-6, leg.t1 - leg.t0);
  const k = Math.min(1, Math.max(0, (t - leg.t0) / span));
  // 起步 / 收步的摆幅过渡，避免腿突然摆起来。
  const edge = leg.moving ? Math.min(1, (t - leg.t0) / 0.16, (leg.t1 - t) / 0.16) : 0;
  return {
    x: leg.from[0] + (leg.to[0] - leg.from[0]) * k,
    y: leg.from[1] + (leg.to[1] - leg.from[1]) * k,
    facing: leg.facing,
    phase: leg.moving ? ((t - leg.t0) / STEP_SEC) % 1 : 0,
    amp: Math.max(0, edge),
  };
}
