// 从 app/src/game/camera.ts 移植：楼位几何与镜头计算。坐标单位是底图世界像素。
import { FAMILY_ART, SITES, type Rect, type Site } from './layout';

export type { Rect };
export type Family = keyof typeof FAMILY_ART;

export interface BuildingLayout {
  family: Family;
  level: number;
  tile: { x: number; y: number };
}

export interface Box { left: number; top: number; width: number; height: number }

export function siteOf(tile: { x: number; y: number }): Site {
  const site = SITES[tile.y * 5 + tile.x];
  if (!site || site.x !== tile.x || site.y !== tile.y) throw new Error('tile outside 5×6 campus');
  return site;
}

/** 楼的高宽比：高等级会长高（Lv1～Lv5）。 */
export const aspectOf = (family: Family, level = 1) => FAMILY_ART[family].aspects[Math.min(5, Math.max(1, level)) - 1];

/** 楼种 family（等级 level）放在这个楼位时的显示宽度。 */
export function widthFor(site: Site, family: Family, level = 1) {
  return Math.min(FAMILY_ART[family].width, site.maxWidth, site.maxHeight === null ? Infinity : site.maxHeight / aspectOf(family, level));
}

export function placeBuildingBox({ tile, family, level }: BuildingLayout, box: Box): Rect {
  const site = siteOf(tile);
  const width = widthFor(site, family, level);
  return { x: site.footX + box.left * width, y: site.footY + box.top * width, width: box.width * width, height: box.height * width };
}

/** 楼在世界中的外接框（楼体本身，不含影子）：脚底中心对准楼位。 */
export function buildingRect(site: Site, family: Family, level = 1): Rect {
  const width = widthFor(site, family, level);
  const height = width * aspectOf(family, level);
  return { x: site.footX - width / 2, y: site.footY - height, width, height };
}

/** 同一楼位上按画面纵深排序（楼底越靠下越在前）。 */
export function paintOrder<T extends Pick<BuildingLayout, 'tile'>>(buildings: T[]) {
  return [...buildings].sort((a, b) => siteOf(a.tile).footY - siteOf(b.tile).footY);
}

/** 下一栋新楼会放的空格（行优先、从左到右）。 */
export function nextSite(buildings: Pick<BuildingLayout, 'tile'>[]): Site | undefined {
  const used = new Set(buildings.map(item => siteOf(item.tile).order));
  return SITES.find(site => !used.has(site.order));
}
