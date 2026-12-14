// 整条校园时间线上的「楼」：哪块地、什么楼、什么时候盖起来、什么时候升级。
// 盖楼 / 合成 / 升级的时机与 src/timeline.json 的音效事件一一对应。
import { Easing } from 'remotion';
import type { Sprite } from './CampusWorld';
import { siteOf, type Family } from './camera';
import { clamp01, landIn, levelPop } from '../lib/anim';

export interface Plan {
  /** 楼位 1～30（行优先）。 */
  site: number;
  family: Family;
  /** 落地瞬间（秒）。 */
  builtAt: number;
  /** [生效时间, 等级]；第一项是建成时的等级。 */
  levels: readonly (readonly [number, number])[];
  /** 被合成掉的时间：此前 0.45 秒飞向 mergeTo，之后消失。 */
  removedAt?: number;
  mergeTo?: number;
}

export const tileOf = (site: number) => ({ x: (site - 1) % 5, y: Math.floor((site - 1) / 5) });

/** 第 2～6 段（8～80 秒）里出现的楼。 */
export const PLAN: readonly Plan[] = [
  // 第一天：记一笔盖一栋，五个楼位各盖一栋。
  { site: 1, family: 'canteen', builtAt: 10.0, levels: [[0, 1], [39.0, 2], [42.0, 3], [44.0, 4], [46.0, 5]] },
  { site: 2, family: 'bike_shed', builtAt: 25.0, levels: [[0, 1], [54.3, 3]] },
  { site: 3, family: 'store', builtAt: 26.0, levels: [[0, 1], [54.5, 4]] },
  { site: 4, family: 'library', builtAt: 27.0, levels: [[0, 1], [54.7, 5]] },
  { site: 5, family: 'work_center', builtAt: 28.0, levels: [[0, 1], [54.9, 3]] },
  // 第二天：再来一栋食堂窗口，和第一栋同款同级 → 合成。
  { site: 11, family: 'canteen', builtAt: 36.0, levels: [[0, 1]], removedAt: 39.0, mergeTo: 1 },
  // 之后校园越盖越热闹。
  { site: 11, family: 'court', builtAt: 54.1, levels: [[0, 4]] },
  { site: 6, family: 'dorm', builtAt: 54.2, levels: [[0, 4]] },
  { site: 7, family: 'clinic', builtAt: 54.4, levels: [[0, 3]] },
  { site: 8, family: 'post', builtAt: 54.6, levels: [[0, 4]] },
  { site: 9, family: 'club', builtAt: 54.8, levels: [[0, 5]] },
  { site: 10, family: 'bank', builtAt: 55.0, levels: [[0, 3]] },
  { site: 20, family: 'canteen', builtAt: 55.3, levels: [[0, 3]] },
  { site: 26, family: 'library', builtAt: 55.5, levels: [[0, 3]] },
  { site: 25, family: 'store', builtAt: 55.7, levels: [[0, 2]] },
];

/** 赛季合影（80 秒起）补满的楼位：30 块地全部盖满。 */const FILL: readonly (readonly [number, Family, number])[] = [
  [12, 'bike_shed', 4], [13, 'dorm', 5], [14, 'court', 5], [15, 'store', 5], [16, 'clinic', 4],
  [17, 'post', 5], [18, 'library', 4], [19, 'club', 4], [21, 'bank', 5], [22, 'work_center', 5],
  [23, 'dorm', 3], [24, 'bike_shed', 3], [27, 'court', 4], [28, 'canteen', 4], [29, 'clinic', 3], [30, 'club', 5],
];
const FILL_PLANS: Plan[] = FILL.map(([site, family, level], index) => ({
  site, family, builtAt: 80.1 + index * 0.06, levels: [[0, level]] as const,
}));

export const ALL_PLANS: readonly Plan[] = [...PLAN, ...FILL_PLANS];

const FLY = 0.45;

/** 某一时刻校园里的全部楼（含落地、合成飞行、升级弹跳）。 */
export function spritesAt(t: number, fps: number): Sprite[] {
  const sprites: Sprite[] = [];
  for (const plan of ALL_PLANS) {
    const tile = tileOf(plan.site);
    if (plan.removedAt !== undefined && t >= plan.removedAt - FLY) {
      if (t >= plan.removedAt) continue;
      // 被并掉的那栋：飞向保留的那栋并缩小消失。
      const k = Easing.in(Easing.cubic)(clamp01((t - (plan.removedAt - FLY)) / FLY));
      const from = siteOf(tile), to = siteOf(tileOf(plan.mergeTo ?? plan.site));
      sprites.push({
        key: `p${plan.site}@${plan.builtAt}`, family: plan.family, level: plan.levels[0][1], tile,
        dx: (to.footX - from.footX) * k, dy: (to.footY - from.footY) * k, scale: 1 - 0.6 * k, opacity: 1 - k, lift: true,
      });
      continue;
    }
    const land = landIn(t, plan.builtAt, fps);
    if (!land) continue;
    let level = plan.levels[0][1];
    let changedAt = -1;
    for (const [at, lv] of plan.levels) if (t >= at) { level = lv; changedAt = at; }
    sprites.push({
      key: `p${plan.site}@${plan.builtAt}`, family: plan.family, level, tile,
      dy: land.dy, opacity: land.opacity, scale: changedAt > 0 ? levelPop(t, changedAt, fps) : 1,
    });
  }
  return sprites;
}

/** 楼位 plot 的中心（世界坐标），小票飞进来时的落点。 */
export function plotCenter(site: number) {
  const { plot } = siteOf(tileOf(site));
  return { x: plot.x + plot.width / 2, y: plot.y + plot.height / 2 };
}
