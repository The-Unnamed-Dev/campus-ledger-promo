// 校园主场景（7.5～94 秒）：地图、镜头、楼、同学，以及盖在上面的文字与界面点缀。
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CampusWorld, labelAnchor, type Camera, type Sprite, type WalkerInstance, type WorldLabel } from '../campus/CampusWorld';
import { buildingRect, siteOf } from '../campus/camera';
import { spritesAt, tileOf } from '../campus/plan';
import { CAST, KIDS, planWalk, walkerAt } from '../campus/walkers';
import { cameraAt, clamp01, ramp, type CamKey } from '../lib/anim';
import { theme } from '../theme';
import { Overlays, WeatherTint } from './Overlays';
import { SeasonOverlay, SeasonUnder } from './Season';

export const CAMPUS_START = 7.5;
export const CAMPUS_END = 94.6;

/** 画面容器：先是整屏，赛季结算时收成一张「校园合影」。 */
export interface Stage { x: number; y: number; w: number; h: number; r: number; card: number }
const FULL: Stage = { x: 0, y: 0, w: 1080, h: 1920, r: 0, card: 0 };
const CARD: Stage = { x: 135, y: 300, w: 810, h: 1080, r: 34, card: 1 };

export const stageAt = (t: number): Stage => {
  const k = ramp(t, 79.6, 2.0);
  const mix = (a: number, b: number) => a + (b - a) * k;
  return { x: mix(FULL.x, CARD.x), y: mix(FULL.y, CARD.y), w: mix(FULL.w, CARD.w), h: mix(FULL.h, CARD.h), r: mix(FULL.r, CARD.r), card: k };
};

const CAMS: readonly CamKey[] = [
  { t: 7.5, cx: 1095, cy: 1405, zoom: 0.72 },
  { t: 8.0, cx: 1095, cy: 1405, zoom: 0.70 },
  { t: 10.0, cx: 640, cy: 1400, zoom: 0.95 },
  { t: 15.0, cx: 660, cy: 1420, zoom: 1.02 },
  { t: 18.0, cx: 720, cy: 1480, zoom: 0.86 },
  { t: 22.0, cx: 920, cy: 1500, zoom: 0.76 },
  { t: 24.0, cx: 1010, cy: 1450, zoom: 0.78 },
  { t: 28.5, cx: 1100, cy: 1430, zoom: 0.78 },
  { t: 34.0, cx: 1100, cy: 1450, zoom: 0.76 },
  { t: 36.0, cx: 650, cy: 1620, zoom: 0.92 },
  { t: 39.6, cx: 625, cy: 1560, zoom: 1.0 },
  { t: 41.2, cx: 618, cy: 1400, zoom: 1.12 },
  { t: 48.6, cx: 618, cy: 1400, zoom: 1.14 },
  { t: 50.0, cx: 640, cy: 1420, zoom: 1.0 },
  { t: 54.0, cx: 1095, cy: 1450, zoom: 0.70 },
  { t: 58.0, cx: 1050, cy: 1500, zoom: 0.72 },
  { t: 62.0, cx: 1100, cy: 1450, zoom: 0.70 },
  { t: 68.0, cx: 1100, cy: 1480, zoom: 0.70 },
  { t: 74.0, cx: 1090, cy: 1440, zoom: 0.72 },
  { t: 79.6, cx: 1090, cy: 1440, zoom: 0.72 },
  { t: 81.6, cx: 1086, cy: 1448, zoom: 810 / 2172 },
  { t: 94.6, cx: 1086, cy: 1448, zoom: 810 / 2172 },
];

/** 楼顶标签：记一笔账，楼顶冒出来「餐饮 ¥5」。 */
const LABELS: readonly { site: number; family: Sprite['family']; level: number; text: string; t0: number; t1: number }[] = [
  { site: 1, family: 'canteen', level: 1, text: '餐饮 ¥5', t0: 10.45, t1: 14.6 },
  { site: 2, family: 'bike_shed', level: 1, text: '交通 ¥3', t0: 25.45, t1: 28.6 },
  { site: 3, family: 'library', level: 1, text: '学习 ¥1.2', t0: 26.45, t1: 29.6 },
  { site: 4, family: 'store', level: 1, text: '购物 ¥12.5', t0: 27.45, t1: 30.6 },
  { site: 5, family: 'work_center', level: 1, text: '兼职 +¥80', t0: 28.45, t1: 31.6 },
  { site: 11, family: 'canteen', level: 1, text: '餐饮 ¥12', t0: 36.45, t1: 37.2 },
];

/** 合成 / 升级时的光圈：选中金色、可合成绿色呼吸。 */
function rings(t: number, sprites: Sprite[]): Sprite[] {
  const out: Sprite[] = [];
  const pulse = 0.5 + 0.5 * Math.cos(t * Math.PI * 2 / 1.4);
  if (t > 36.6 && t < 39.0) {
    for (const item of sprites) {
      if (item.key === 'p1@10') out.push({ ...item, ring: 'selected' });
      if (item.key === 'p11@36') out.push({ ...item, ring: 'mate', pulse });
    }
  }
  for (const at of [39.0, 42.0, 44.0, 46.0]) {
    if (t > at - 0.05 && t < at + 1.2) {
      const item = sprites.find((s) => s.key === 'p1@10');
      if (item) out.push({ ...item, ring: 'selected', pulse: 1 - clamp01((t - at) / 1.2) * 0.7 });
    }
  }
  return out;
}

export interface View { camera: Camera; stage: Stage }

/** 世界坐标 → 屏幕像素。 */
export const toScreen = (p: { x: number; y: number }, view: View) => ({
  x: view.stage.x + (p.x - view.camera.x) * view.camera.zoom,
  y: view.stage.y + (p.y - view.camera.y) * view.camera.zoom,
});

const WALK = CAST.map((cast, index) => planWalk({ start: cast.start, seconds: CAMPUS_END - CAMPUS_START + 1, speed: 60, seed: index + 1 }));

export const CampusScene: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t < CAMPUS_START || t > CAMPUS_END) return null;
  const stage = stageAt(t);
  const camera = cameraAt(t, CAMS, { w: stage.w, h: stage.h });
  const view: View = { camera, stage };

  const sprites = spritesAt(t, fps);
  const withRings = [...sprites, ...rings(t, sprites)];

  const walkers: WalkerInstance[] = CAST.map((cast, index) => ({
    key: `w${index}`, kid: KIDS[cast.kid], ...walkerAt(WALK[index], t - CAMPUS_START),
  }));

  const labels: WorldLabel[] = LABELS.filter((item) => t >= item.t0 && t <= item.t1 + 0.4).map((item) => {
    const anchor = labelAnchor({ family: item.family, level: item.level, tile: tileOf(item.site) });
    const appear = ramp(t, item.t0, 0.22);
    return {
      key: `l${item.site}`, x: anchor.x, y: anchor.y - 26 / camera.zoom, text: item.text,
      opacity: appear * (1 - ramp(t, item.t1, 0.3)), scale: 0.7 + 0.3 * appear,
    };
  });

  // 入场：从开场白底里「落」进校园；退场：交给结尾的奶油底。
  const enter = ramp(t, CAMPUS_START, 0.7);
  const exit = ramp(t, CAMPUS_END - 0.55, 0.55);
  const border = stage.card * 16;

  return (
    <AbsoluteFill style={{ opacity: enter * (1 - exit) }}>
      <SeasonUnder t={t} fps={fps} />
      <div style={{
        position: 'absolute', left: stage.x - border, top: stage.y - border, width: stage.w + border * 2, height: stage.h + border * 2,
        borderRadius: stage.r + border, background: theme.paper, boxSizing: 'border-box',
        boxShadow: stage.card > 0 ? `0 ${30 * stage.card}px ${70 * stage.card}px rgba(56,42,21,${0.22 * stage.card})` : undefined,
        transform: `scale(${1.08 - 0.08 * enter})`, transformOrigin: '50% 50%',
      }}>
        <div style={{ position: 'absolute', left: border, top: border, width: stage.w, height: stage.h, borderRadius: stage.r, overflow: 'hidden' }}>
          <CampusWorld
            camera={camera}
            sprites={withRings}
            time={t}
            walkers={walkers}
            labels={labels}
            cloud={((t - CAMPUS_START) / 46) % 1}
            overlay={<WeatherTint t={t} />}
          />
        </div>
      </div>
      <Overlays t={t} fps={fps} view={view} />
      <SeasonOverlay t={t} fps={fps} view={view} />
    </AbsoluteFill>
  );
};

/** 楼体外接框的屏幕矩形，给界面点缀定位用。 */
export function buildingScreen(site: number, family: Sprite['family'], level: number, view: View) {
  const rect = buildingRect(siteOf(tileOf(site)), family, level);
  const a = toScreen({ x: rect.x, y: rect.y }, view);
  return { x: a.x, y: a.y, w: rect.width * view.camera.zoom, h: rect.height * view.camera.zoom };
}
