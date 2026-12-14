import { staticFile } from 'remotion';
import art from './art.json';
import type { Box, Family } from './camera';
import type { Rect } from './layout';
import type { PartAnim } from './motion';

export interface PartBox extends Box { origin: readonly [number, number] }
export interface Part { anim: PartAnim; period: number; delay: number; unit: number; day: string; box: PartBox }
export interface LevelArt { day: string; box: Box; parts: readonly Part[] }
export interface Scenery { kind: string; y: number; x0: number; x1: number; rect: Rect; day: string }

export const BUILDING_ART = art.buildings as unknown as Record<Family, readonly LevelArt[]>;
export const SCENERY = art.scenery as unknown as readonly Scenery[];
export const GLOW = art.glow as unknown as { source: string; box: Box; centers: readonly (readonly [number, number])[] };

/** art.json 里的路径是 public/assets 下的相对路径。 */
export const asset = (path: string) => staticFile(`assets/${path}`);

/** 某栋楼当前等级的素材。 */
export const artOf = (family: Family, level: number) =>
  BUILDING_ART[family][Math.min(5, Math.max(1, level)) - 1];
