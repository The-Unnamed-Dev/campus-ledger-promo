// 从 app/src/game/Walker.tsx 移植：同学用 SVG 画，四肢各一层按相位摆动。
import React from 'react';
import type { Facing, Kid } from './walkers';

/** 同学图层在本地坐标里的范围（脚底中心为原点）。 */
export const BOX = { left: -26, top: -92, width: 52, height: 100 };
const VIEWBOX = `${BOX.left} ${BOX.top} ${BOX.width} ${BOX.height}`;
const SKIN = '#ffd9b8', HAND = '#f6c6a0', SHOE = '#2e2d36', OUT = '#7a3f22', FACE = '#3b2a20', BLUSH = '#f49a9a', STRAP = '#c98a1e';

type Palette = Kid & { skin: string; hand: string; shoe: string; out: string; face: string; blush: string; strap: string };
const palette = (kid: Kid): Palette => ({ ...kid, skin: SKIN, hand: HAND, shoe: SHOE, out: OUT, face: FACE, blush: BLUSH, strap: STRAP });

interface Motion { phase: number; amp: number }

/** 绕 (px, py) 摆动 ±deg 度；sign 决定与另一侧反相。 */
const swing = ({ phase, amp }: Motion, px: number, py: number, deg: number, sign: 1 | -1) =>
  `rotate(${sign * deg * Math.cos(2 * Math.PI * phase) * amp} ${px} ${py})`;

/** 正面 / 背面走：两腿轮流抬起、两手轮流前后（缩短），half 为 0 或 0.5 表示哪一侧先动。 */
const lift = ({ phase, amp }: Motion, half: number) => {
  const p = (phase + half) % 1;
  return `translate(0 ${(p < 0.5 ? -4 * Math.sin(2 * Math.PI * p) : 0) * amp})`;
};
const pump = ({ phase, amp }: Motion, half: number, px: number) => {
  const p = (phase + half) % 1;
  const sy = 1 - (p < 0.5 ? 0.18 * Math.sin(2 * Math.PI * p) : 0) * amp;
  return `translate(${px} -45) scale(1 ${sy}) translate(${-px} 45)`;
};

/** 侧面（朝右；朝左时整体水平翻转）。 */
function Side({ c, ...m }: Motion & { c: Palette }) {
  const arm = (fill: string) => (
    <>
      <rect x={-3.5} y={-45} width={7} height={19} rx={3.5} fill={fill} stroke={c.out} strokeWidth={2} />
      <circle cx={0} cy={-24.5} r={3.6} fill={c.hand} stroke={c.out} strokeWidth={1.5} />
    </>
  );
  const leg = (fill: string) => (
    <>
      <rect x={-3.5} y={-21} width={7} height={17} rx={3} fill={fill} />
      <path d="M-4.5 -6h8.5a3.6 3.6 0 0 1 0 7.2h-8.5z" fill={c.shoe} />
    </>
  );
  return (
    <>
      <g transform={swing(m, 0, -45, 24, -1)}>{arm(c.shirtD)}</g>
      <g transform={swing(m, 1.55, -21, 28, 1)}>{leg(c.pantsD)}</g>
      <g transform={swing(m, 1.55, -21, 28, -1)}>{leg(c.pants)}</g>
      <g>
        <rect x={-19} y={-45} width={10} height={21} rx={4} fill={c.bag} stroke={c.out} strokeWidth={2} />
        <rect x={-11} y={-48} width={22} height={29} rx={8} fill={c.shirt} stroke={c.out} strokeWidth={2.5} />
        <path d="M-8 -46L-5 -23" stroke={c.strap} strokeWidth={3} strokeLinecap="round" />
        <circle cx={1} cy={-64} r={17} fill={c.skin} stroke={c.out} strokeWidth={2.5} />
        <path d="M18.6 -67Q18 -81 3 -82.5Q-13 -84 -17 -69Q-19 -56 -11 -48.5Q-6 -52 -5 -58Q-3 -66 5 -70Q12 -72 18.6 -67Z" fill={c.hair} />
        <ellipse cx={-2} cy={-59} rx={2.6} ry={3.4} fill={c.hand} />
        <ellipse cx={10.5} cy={-63} rx={2.1} ry={2.7} fill={c.face} />
        <ellipse cx={9} cy={-56.5} rx={3.4} ry={2} fill={c.blush} opacity={0.6} />
      </g>
      <g transform={swing(m, 0, -45, 24, 1)}>{arm(c.shirt)}</g>
    </>
  );
}

/** 正面（往下走、停下时）与背面（往上走）。 */
function Front({ c, back, ...m }: Motion & { c: Palette; back: boolean }) {
  const leg = (x: number) => (
    <>
      <rect x={x} y={-21} width={7} height={17} rx={3} fill={c.pants} />
      <rect x={x - 1} y={-6} width={9} height={7} rx={3.5} fill={c.shoe} />
    </>
  );
  const arm = (x: number) => (
    <>
      <rect x={x} y={-45} width={7} height={19} rx={3.5} fill={c.shirt} stroke={c.out} strokeWidth={2} />
      <circle cx={x + 3.5} cy={-24.5} r={3.6} fill={c.hand} stroke={c.out} strokeWidth={1.5} />
    </>
  );
  return (
    <>
      <g transform={lift(m, 0)}>{leg(-8)}</g>
      <g transform={lift(m, 0.5)}>{leg(1)}</g>
      <g transform={pump(m, 0.5, -14)}>{arm(-17.5)}</g>
      <g transform={pump(m, 0, 14)}>{arm(10.5)}</g>
      <g>
        <rect x={-12} y={-48} width={24} height={29} rx={8} fill={c.shirt} stroke={c.out} strokeWidth={2.5} />
        {back ? (
          <>
            <rect x={-10} y={-46} width={20} height={23} rx={5} fill={c.bag} stroke={c.out} strokeWidth={2} />
            <rect x={-10} y={-46} width={20} height={8} rx={4} fill="#000" opacity={0.12} />
            <ellipse cx={-17.5} cy={-61} rx={3} ry={4} fill={c.hand} stroke={c.out} strokeWidth={1.5} />
            <ellipse cx={17.5} cy={-61} rx={3} ry={4} fill={c.hand} stroke={c.out} strokeWidth={1.5} />
            <circle cx={0} cy={-64} r={18} fill={c.hair} stroke={c.out} strokeWidth={2.5} />
            <path d="M-4 -80q5 3 2 8" stroke="#555" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
          </>
        ) : (
          <>
            <path d="M-8 -47V-31M8 -47V-31" stroke={c.bag} strokeWidth={3} strokeLinecap="round" />
            <FrontFace c={c} />
          </>
        )}
      </g>
    </>
  );
}

function FrontFace({ c }: { c: Palette }) {
  return (
    <>
      <circle cx={0} cy={-64} r={18} fill={c.skin} stroke={c.out} strokeWidth={2.5} />
      <path d="M-18 -63Q-19 -84 0 -84Q19 -84 18 -63Q12 -73 3 -71Q-2 -76 -8 -70Q-13 -69 -18 -63Z" fill={c.hair} />
      <ellipse cx={-6.5} cy={-61} rx={2.1} ry={2.7} fill={c.face} />
      <ellipse cx={6.5} cy={-61} rx={2.1} ry={2.7} fill={c.face} />
      <ellipse cx={-10} cy={-55} rx={3.2} ry={1.9} fill={c.blush} opacity={0.6} />
      <ellipse cx={10} cy={-55} rx={3.2} ry={1.9} fill={c.blush} opacity={0.6} />
    </>
  );
}

/** 同学头像（证件照式），用于「邀请入住」之类的界面点缀。 */
export function CitizenPortrait({ kid, size }: { kid: Kid; size: number }) {
  const c = palette(kid);
  return (
    <svg width={size} height={size} viewBox="-25 -89 50 50" style={{ display: 'block' }}>
      <rect x={-15} y={-48} width={30} height={24} rx={9} fill={c.shirt} stroke={c.out} strokeWidth={2} />
      <FrontFace c={c} />
    </svg>
  );
}

export interface WalkerSpriteProps extends Motion {
  kid: Kid;
  facing: Facing;
  /** 脚底中心的世界坐标。 */
  x: number;
  y: number;
  zIndex: number;
}

/** 地图上走动的一个同学。尺寸用世界单位，由世界层整体缩放。 */
export const WalkerSprite: React.FC<WalkerSpriteProps> = ({ kid, facing, phase, amp, x, y, zIndex }) => {
  const c = palette(kid);
  const bob = -1.25 * (1 - Math.cos(4 * Math.PI * phase)) * amp;
  const flip = facing === 'left' ? -1 : 1;
  return (
    <svg
      viewBox={VIEWBOX}
      style={{
        position: 'absolute', left: x + BOX.left, top: y + BOX.top, width: BOX.width, height: BOX.height,
        overflow: 'visible', zIndex, transform: `scaleX(${flip})`,
      }}
    >
      <ellipse cx={0} cy={1} rx={15} ry={4.5} fill="#3c2814" opacity={0.2} />
      <g transform={`translate(0 ${bob})`}>
        {facing === 'left' || facing === 'right'
          ? <Side c={c} phase={phase} amp={amp} />
          : <Front c={c} back={facing === 'back'} phase={phase} amp={amp} />}
      </g>
    </svg>
  );
};
