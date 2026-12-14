// 校园世界层：地面 + 景物 + 楼（含会动的小部件）+ 同学，按脚底 y 排前后。
// 几何、层次与部件动效都照 app/src/game/CampusMap.tsx 的做法移植，只是把 React Native 换成 DOM。
import React from 'react';
import { Img } from 'remotion';
import { artOf, asset, GLOW, SCENERY, type Part } from './art';
import { placeBuildingBox, siteOf, widthFor, type BuildingLayout, type Family } from './camera';
import { WORLD } from './layout';
import { partMotion, phaseAt } from './motion';
import { WalkerSprite } from './Walker';
import { objectZ, walkerZ, type Facing, type Kid } from './walkers';

export interface Camera { x: number; y: number; zoom: number }

export interface Sprite extends BuildingLayout {
  key: string;
  /** 额外位移（世界单位），用于落地、飞向合成对象。 */
  dx?: number;
  dy?: number;
  /** 围绕脚底中心缩放。 */
  scale?: number;
  opacity?: number;
  /** 楼上的小部件是否动；停用时蒸汽不显示。 */
  animate?: boolean;
  /** 飞行中的楼盖在所有东西上面。 */
  lift?: boolean;
  /** 脚下的光圈：金色=选中，绿色=可合成，灰色=币不足。 */
  ring?: 'selected' | 'mate' | 'muted' | null;
  /** 光圈呼吸相位（0～1），mate 用。 */
  pulse?: number;
}

export interface WalkerInstance {
  key: string;
  kid: Kid;
  x: number;
  y: number;
  facing: Facing;
  phase: number;
  amp: number;
}

export interface WorldLabel {
  key: string;
  /** 标签锚点（世界坐标），通常在楼顶上方。 */
  x: number;
  y: number;
  text: string;
  opacity: number;
  scale?: number;
}

const TOP_Z = 1_000_000;
const CLOUD = { x: -220, y: 340, width: 1380, height: 540 };

const RING_COLOR = { selected: '#885611', mate: '#236543', muted: '#60685A' } as const;

function PartView({ part, rect, unit, time, animate }: { part: Part; rect: { x: number; y: number; width: number; height: number }; unit: number; time: number; animate: boolean }) {
  const m = partMotion(part.anim, phaseAt(time, part.period, part.delay));
  const [ox, oy] = part.box.origin;
  return (
    <Img
      src={asset(part.day)}
      style={{
        position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height,
        opacity: animate ? m.opacity : (part.anim === 'steam' ? 0 : 1),
        transformOrigin: `${ox * 100}% ${oy * 100}%`,
        transform: animate
          ? `translate(${m.tx * unit}px, ${m.ty * unit}px) rotate(${m.rot}deg) scale(${m.sx}, ${m.sy}) skew(${m.kx}deg, ${m.ky}deg)`
          : undefined,
      }}
    />
  );
}

function BuildingSprite({ sprite, time }: { sprite: Sprite; time: number }) {
  const art = artOf(sprite.family, sprite.level);
  const site = siteOf(sprite.tile);
  const width = widthFor(site, sprite.family, sprite.level);
  const rect = placeBuildingBox(sprite, art.box);
  const animate = sprite.animate !== false;
  const z = sprite.lift ? TOP_Z : objectZ(site.footY);
  const { dx = 0, dy = 0, scale = 1, opacity = 1 } = sprite;
  return (
    <div
      style={{
        position: 'absolute', left: 0, top: 0, width: 0, height: 0, zIndex: z, opacity,
        transformOrigin: `${site.footX}px ${site.footY}px`,
        transform: dx || dy || scale !== 1 ? `translate(${dx}px, ${dy}px) scale(${scale})` : undefined,
      }}
    >
      <Img src={asset(art.day)} style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height }} />
      {art.parts.map((part, index) => (
        <PartView key={index} part={part} rect={placeBuildingBox(sprite, part.box)} unit={part.unit * width} time={time} animate={animate} />
      ))}
    </div>
  );
}

function Ring({ sprite }: { sprite: Sprite }) {
  const site = siteOf(sprite.tile);
  const width = widthFor(site, sprite.family, sprite.level);
  const rx = width * 0.6, ry = rx * 0.34;
  const color = RING_COLOR[sprite.ring ?? 'selected'];
  const rect = { x: site.footX - rx - 6, y: site.footY - ry - 6, width: rx * 2 + 12, height: ry * 2 + 12 };
  const pulse = sprite.ring === 'mate' ? 0.45 + 0.55 * (sprite.pulse ?? 1) : 1;
  return (
    <svg
      viewBox={`0 0 ${rect.width} ${rect.height}`}
      style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.width, height: rect.height, zIndex: objectZ(site.footY) - 1, opacity: pulse, overflow: 'visible' }}
    >
      <ellipse cx={rect.width / 2} cy={rect.height / 2} rx={rx} ry={ry} fill={color} fillOpacity={0.22} stroke={color} strokeWidth={8} />
    </svg>
  );
}

export interface CampusWorldProps {
  camera: Camera;
  sprites: readonly Sprite[];
  /** 部件动画时钟（秒）。 */
  time: number;
  walkers?: readonly WalkerInstance[];
  labels?: readonly WorldLabel[];
  /** 云影进度 0～1；不传则不画。 */
  cloud?: number;
  /** 地面之上、所有东西之下的一层（天气滤镜等）。 */
  underlay?: React.ReactNode;
  /** 世界层之上的屏幕坐标内容（楼顶标签之外的界面点缀）。 */
  overlay?: React.ReactNode;
  style?: React.CSSProperties;
}

export const CampusWorld: React.FC<CampusWorldProps> = ({
  camera, sprites, time, walkers = [], labels = [], cloud, underlay, overlay, style,
}) => {
  const sorted = [...sprites].sort((a, b) => siteOf(a.tile).footY - siteOf(b.tile).footY);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', ...style }}>
      <div
        style={{
          position: 'absolute', left: 0, top: 0, width: WORLD.width, height: WORLD.height,
          transformOrigin: '0 0',
          transform: `translate(${-camera.x * camera.zoom}px, ${-camera.y * camera.zoom}px) scale(${camera.zoom})`,
        }}
      >
        <Img src={asset('campus/ground-day.webp')} style={{ position: 'absolute', left: 0, top: 0, width: WORLD.width, height: WORLD.height }} />
        {underlay}
        {SCENERY.map((item, index) => (
          <Img key={`s${index}`} src={asset(item.day)}
            style={{ position: 'absolute', left: item.rect.x, top: item.rect.y, width: item.rect.width, height: item.rect.height, zIndex: objectZ(item.y) }} />
        ))}
        {sorted.filter(item => item.ring).map(item => <Ring key={`r${item.key}`} sprite={item} />)}
        {sorted.map(item => <BuildingSprite key={item.key} sprite={item} time={time} />)}
        {walkers.map(item => (
          <WalkerSprite key={item.key} kid={item.kid} facing={item.facing} phase={item.phase} amp={item.amp} x={item.x} y={item.y} zIndex={walkerZ(item.y)} />
        ))}
        {cloud !== undefined ? (
          <svg viewBox={`${CLOUD.x} ${CLOUD.y} ${CLOUD.width} ${CLOUD.height}`}
            style={{ position: 'absolute', left: CLOUD.x, top: CLOUD.y, width: CLOUD.width, height: CLOUD.height, zIndex: TOP_Z - 1, transform: `translate(${-900 + 3500 * cloud}px, ${-300 + 2200 * cloud}px)`, overflow: 'visible' }}>
            <ellipse cx={400} cy={600} rx={600} ry={240} fill="#1d2440" opacity={0.07} />
            <ellipse cx={760} cy={700} rx={380} ry={170} fill="#1d2440" opacity={0.05} />
          </svg>
        ) : null}
      </div>
      {labels.map(label => (
        <div key={label.key} style={{
          position: 'absolute', left: 0, top: 0,
          transform: `translate(${(label.x - camera.x) * camera.zoom}px, ${(label.y - camera.y) * camera.zoom}px) translate(-50%, -100%) scale(${label.scale ?? 1})`,
          transformOrigin: '50% 100%', opacity: label.opacity, whiteSpace: 'nowrap',
        }}>
          <span style={{
            display: 'inline-block', padding: '8px 20px', borderRadius: 999, background: '#FFFFFF',
            border: `3px solid #F5C34E`, color: '#23214A', fontSize: 38, fontWeight: 700,
            fontFamily: 'var(--font-cn)', boxShadow: '0 6px 0 rgba(136,86,17,0.18)',
          }}>{label.text}</span>
        </div>
      ))}
      {overlay}
    </div>
  );
};

/** 楼顶标签的锚点：楼体外接框顶边中点。 */
export function labelAnchor(building: BuildingLayout & { level: number }) {
  const site = siteOf(building.tile);
  const art = artOf(building.family as Family, building.level);
  const rect = placeBuildingBox(building, art.box);
  return { x: rect.x + rect.width / 2, y: rect.y };
}

export { GLOW };
