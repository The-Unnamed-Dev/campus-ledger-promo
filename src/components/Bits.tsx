// 片中的文字与小禾：逐字弹入的标题、小禾形象、对话气泡、标签胶囊。
import React from 'react';
import { Img } from 'remotion';
import { asset } from '../campus/art';
import { breathe, clamp01, popIn, ramp } from '../lib/anim';
import { fontCn, fontFamily, theme } from '../theme';

export interface CaptionLine { text: string; color?: string; size?: number }

/** 纸片底板：让字压在校园地图上也清楚。 */
export const Plate: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; pad?: number }> = ({ children, style, pad = 28 }) => (
  <div style={{
    background: 'rgba(255,253,246,0.94)', border: `3px solid ${theme.border}`, borderRadius: 36,
    padding: `${pad}px ${pad + 12}px`, boxShadow: '0 14px 0 rgba(136,86,17,0.14), 0 26px 40px rgba(56,42,21,0.12)',
    ...style,
  }}>{children}</div>
);

export interface CaptionProps {
  t: number;
  fps: number;
  start: number;
  end: number;
  lines: readonly CaptionLine[];
  /** 中心点（屏幕像素）。 */
  x?: number;
  y?: number;
  size?: number;
  /** 每行之间的额外停顿（秒）。 */
  lineGap?: number;
  /** 每个字的间隔（秒）。 */
  stagger?: number;
  plate?: boolean;
  weight?: number;
}

/** 逐字弹入的标题。 */
export const Caption: React.FC<CaptionProps> = ({
  t, fps, start, end, lines, x = 540, y = 960, size = 96, lineGap = 0.18, stagger = 0.045, plate = false, weight = 900,
}) => {
  if (t < start - 0.05 || t > end + 0.4) return null;
  const out = 1 - ramp(t, end, 0.3, (n) => n);
  const rise = ramp(t, end, 0.3, (n) => n) * -24;
  let cursor = start;
  const rows = lines.map((line) => {
    const rowStart = cursor;
    cursor += line.text.length * stagger + lineGap;
    const chars = [...line.text].map((ch, index) => {
      const p = popIn(t, rowStart + index * stagger, fps, { damping: 11, stiffness: 190, mass: 0.6 });
      return (
        <span key={index} style={{
          display: 'inline-block', opacity: clamp01(p * 1.4),
          transform: `translateY(${(1 - p) * 34}px) scale(${0.6 + 0.4 * p})`,
        }}>{ch}</span>
      );
    });
    return (
      <div key={line.text} style={{
        fontFamily: fontCn, fontWeight: weight, fontSize: line.size ?? size, lineHeight: 1.22,
        color: line.color ?? theme.ink, textAlign: 'center', whiteSpace: 'nowrap', letterSpacing: 2,
      }}>{chars}</div>
    );
  });
  const body = <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>{rows}</div>;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) translateY(${rise}px)`, opacity: out, zIndex: 50,
    }}>
      {plate ? <Plate>{body}</Plate> : body}
    </div>
  );
};

/** 小禾：弹入 + 呼吸浮动。src 是 public/assets 下的相对路径。 */
export const Mascot: React.FC<{
  t: number; fps: number; src: string; size: number; x: number; y: number; start: number; end?: number;
  /** 入场方向：从哪边弹进来。 */
  from?: 'bottom' | 'left' | 'right' | 'none';
  bob?: number;
}> = ({ t, fps, src, size, x, y, start, end, from = 'bottom', bob = 8 }) => {
  if (t < start) return null;
  const p = popIn(t, start, fps, { damping: 10, stiffness: 160, mass: 0.8 });
  const out = end === undefined ? 0 : ramp(t, end, 0.3);
  const offset = from === 'bottom' ? [0, (1 - p) * 220] : from === 'left' ? [-(1 - p) * 260, 0] : from === 'right' ? [(1 - p) * 260, 0] : [0, 0];
  return (
    <Img
      src={asset(src)}
      style={{
        position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, zIndex: 40,
        opacity: clamp01(p * 1.5) * (1 - out),
        transform: `translate(${offset[0]}px, ${offset[1] + breathe(t, 2.8, bob)}px) scale(${0.7 + 0.3 * p})`,
      }}
    />
  );
};

/** 小禾的对话气泡（照 App 首页的气泡样式）。 */
export const Bubble: React.FC<{
  t: number; fps: number; text: string; x: number; y: number; start: number; end: number; width?: number; tail?: 'left' | 'bottom';
}> = ({ t, fps, text, x, y, start, end, width = 560, tail = 'left' }) => {
  if (t < start || t > end + 0.3) return null;
  const p = popIn(t, start, fps);
  const out = ramp(t, end, 0.25);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width, zIndex: 41, opacity: clamp01(p * 1.6) * (1 - out),
      transform: `translateY(${(1 - p) * 20}px) scale(${0.85 + 0.15 * p})`, transformOrigin: tail === 'left' ? '0% 50%' : '20% 100%',
    }}>
      <div style={{
        position: 'relative', background: theme.paper, border: `3px solid ${theme.border}`, borderRadius: 30,
        padding: '22px 30px', fontFamily: fontCn, fontWeight: 700, fontSize: 40, lineHeight: 1.35, color: theme.ink,
        boxShadow: '0 10px 0 rgba(136,86,17,0.14)',
      }}>
        {text}
        <div style={{
          position: 'absolute', left: tail === 'left' ? -13 : 60, top: tail === 'left' ? '50%' : 'auto',
          bottom: tail === 'left' ? 'auto' : -13, marginTop: tail === 'left' ? -12 : 0,
          width: 24, height: 24, background: theme.paper, border: `3px solid ${theme.border}`,
          borderRight: tail === 'left' ? 'none' : undefined, borderTop: tail === 'left' ? 'none' : undefined,
          borderLeft: tail === 'left' ? undefined : 'none', borderBottom: tail === 'left' ? undefined : 'none',
          transform: 'rotate(45deg)',
        }} />
      </div>
    </div>
  );
};

/** 胶囊标签。 */
export const Chip: React.FC<{
  t: number; fps: number; text: string; x: number; y: number; start: number; end?: number;
  tone?: 'gold' | 'green' | 'plain' | 'teal';
  size?: number;
}> = ({ t, fps, text, x, y, start, end, tone = 'plain', size = 38 }) => {
  if (t < start) return null;
  const p = popIn(t, start, fps, { damping: 13, stiffness: 200, mass: 0.6 });
  const out = end === undefined ? 0 : ramp(t, end, 0.25);
  const palette = {
    gold: { bg: theme.goldFill, fg: theme.onGold, border: theme.goldBorder },
    green: { bg: theme.success, fg: '#FFFFFF', border: '#17472F' },
    teal: { bg: theme.teal, fg: '#FFFFFF', border: '#2F7F88' },
    plain: { bg: theme.paper, fg: theme.ink, border: theme.border },
  }[tone];
  return (
    <div style={{
      position: 'absolute', left: x, top: y, zIndex: 45, opacity: clamp01(p * 1.6) * (1 - out),
      transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * p})`,
      background: palette.bg, color: palette.fg, border: `3px solid ${palette.border}`, borderRadius: 999,
      padding: `${size * 0.3}px ${size * 0.75}px`, fontFamily: fontCn, fontWeight: 700, fontSize: size, whiteSpace: 'nowrap',
      boxShadow: '0 8px 0 rgba(56,42,21,0.14)',
    }}>{text}</div>
  );
};

/** 青禾币图标（代码绘制，和 App 里楼顶标签的金色一致）。 */
export const CoinIcon: React.FC<{ size: number }> = ({ size }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${theme.yellowHigh}, ${theme.yellow} 60%, #D9A22B)`,
    border: `${Math.max(2, size * 0.07)}px solid ${theme.goldBorder}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily, fontWeight: 700, fontSize: size * 0.55, color: theme.onGold, boxSizing: 'border-box',
  }}>禾</div>
);
