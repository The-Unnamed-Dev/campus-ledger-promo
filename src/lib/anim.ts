import { Easing, interpolate, spring } from 'remotion';
import { WORLD } from '../campus/layout';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 从 start 起、dur 秒内 0→1（默认缓出）。 */
export const ramp = (t: number, start: number, dur: number, easing: (n: number) => number = Easing.out(Easing.cubic)) =>
  interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** 关键帧插值：points 为 [时间, 值]。 */
export const keys = (t: number, points: readonly (readonly [number, number])[], easing: (n: number) => number = Easing.inOut(Easing.cubic)) =>
  interpolate(t, points.map((p) => p[0]), points.map((p) => p[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** 弹入：0→1 的弹簧。start 之前为 0。 */
export const popIn = (t: number, start: number, fps: number, config?: { damping?: number; stiffness?: number; mass?: number }) =>
  spring({ frame: Math.max(0, (t - start) * fps), fps, config: { damping: 12, stiffness: 170, mass: 0.7, ...config } });

/** 楼落地：从上方 220 世界单位落下并回弹；t0 是落地瞬间。返回 null 表示还没出现。 */
export function landIn(t: number, t0: number, fps: number) {
  const LEAD = 0.15;
  if (t < t0 - LEAD) return null;
  const s = spring({ frame: (t - (t0 - LEAD)) * fps, fps, config: { damping: 9, stiffness: 180, mass: 0.8 } });
  return { dy: -220 * (1 - s), opacity: clamp01((t - (t0 - LEAD)) / 0.1) };
}

/** 升级弹一下：t0 瞬间从 0.82 弹到 1。 */
export function levelPop(t: number, t0: number, fps: number) {
  if (t < t0) return 1;
  const s = spring({ frame: (t - t0) * fps, fps, config: { damping: 7, stiffness: 220, mass: 0.7 } });
  return 0.82 + 0.18 * s;
}

export interface CamKey { t: number; cx: number; cy: number; zoom: number }

/**
 * 镜头：给定「画面中心的世界坐标 + 缩放」，算出视口左上角。
 * 缩放在对数域插值，推拉看起来更匀；并夹住，保证不露出地图外面。
 */
export function cameraAt(t: number, cams: readonly CamKey[], stage: { w: number; h: number }) {
  const cx = keys(t, cams.map((c) => [c.t, c.cx]));
  const cy = keys(t, cams.map((c) => [c.t, c.cy]));
  const zoom = Math.exp(keys(t, cams.map((c) => [c.t, Math.log(c.zoom)])));
  const vw = stage.w / zoom, vh = stage.h / zoom;
  return {
    zoom,
    x: Math.min(Math.max(cx - vw / 2, 0), Math.max(0, WORLD.width - vw)),
    y: Math.min(Math.max(cy - vh / 2, 0), Math.max(0, WORLD.height - vh)),
  };
}

/** 轻微的呼吸浮动，给静态元素一点生气。 */
export const breathe = (t: number, period = 3, amount = 6) => Math.sin((t / period) * Math.PI * 2) * amount;
