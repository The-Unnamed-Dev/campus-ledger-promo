import React from 'react';
import { Easing } from 'remotion';
import { fontFamily, theme } from '../theme';
import { clamp01, ramp } from './motion';

/** Radial cream construction dust puff on building impact */
export const DustBurst: React.FC<{ x: number; y: number; progress: number; scale?: number }> = ({
  x,
  y,
  progress,
  scale = 1,
}) => {
  if (progress <= 0.001 || progress >= 0.999) return null;
  const puffs = 8;
  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 35 }}>
      {Array.from({ length: puffs }, (_, i) => {
        const ang = (i / puffs) * Math.PI * 2 + 0.25;
        const dist = (28 + 115 * Easing.out(Easing.cubic)(progress)) * scale;
        const px = Math.cos(ang) * dist;
        const py = Math.sin(ang) * dist * 0.52;
        const r = (24 + (i % 3) * 8) * (1 - progress * 0.55) * scale;
        const alpha = (1 - progress) * 0.88;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px - r,
              top: py - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: '#FFF8EA',
              border: '2px solid rgba(196,174,142,0.5)',
              opacity: alpha,
            }}
          />
        );
      })}
    </div>
  );
};

/** Continuous gentle animated steam wisps rising from canteen rooftops */
export const SteamPlume: React.FC<{ x: number; y: number; t: number; scale?: number }> = ({
  x,
  y,
  t,
  scale = 1,
}) => (
  <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 42 }}>
    {[0, 0.33, 0.66].map((offset, i) => {
      const k = (t * 0.68 + offset) % 1;
      const dx = Math.sin(k * Math.PI * 2 + i) * 14 * scale + (i - 1) * 14 * scale;
      const dy = -k * 92 * scale;
      const r = (12 + k * 24) * scale;
      const opacity = Math.sin(k * Math.PI) * 0.68;
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: dx - r,
            top: dy - r,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.92), rgba(255,250,238,0))',
            opacity,
          }}
        />
      );
    })}
  </div>
);

/** Crisp four-pointed cartoon sparkle star */
export const SparkleStar: React.FC<{
  x: number;
  y: number;
  size: number;
  color?: string;
  opacity?: number;
  rotate?: number;
}> = ({ x, y, size, color = '#FFD358', opacity = 1, rotate = 0 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    style={{
      position: 'absolute',
      left: x - size / 2,
      top: y - size / 2,
      opacity,
      transform: `rotate(${rotate}deg)`,
      pointerEvents: 'none',
    }}
  >
    <path
      d="M32 2 C34 22 42 30 62 32 C42 34 34 42 32 62 C30 42 22 34 2 32 C22 30 30 22 32 2 Z"
      fill={color}
      stroke="#885611"
      strokeWidth={2.5}
      strokeLinejoin="round"
    />
  </svg>
);

/** Confetti + starburst explosion for merge upgrades and milestone combos */
const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  ang: (i / 26) * Math.PI * 2 + (i % 3) * 0.08,
  speed: 190 + (i % 5) * 78,
  size: 14 + (i % 3) * 7,
  color: ['#F5C34E', '#52AEB8', '#E96D5E', '#7AC76E', '#FFFFFF', '#FF9F45'][i % 6],
  spin: (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 90),
}));

export const ConfettiBurst: React.FC<{ x: number; y: number; t: number; hitAt: number; scale?: number }> = ({
  x,
  y,
  t,
  hitAt,
  scale = 1,
}) => {
  const dt = t - hitAt;
  if (dt < 0 || dt > 1.35) return null;
  const k = clamp01(dt / 1.35);
  const flash = dt < 0.28 ? Math.sin((dt / 0.28) * Math.PI) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, pointerEvents: 'none', zIndex: 75 }}>
      {/* Radial golden shockwave ring */}
      {dt < 0.55 ? (
        <div
          style={{
            position: 'absolute',
            left: -(60 + dt * 620) * scale,
            top: -(60 + dt * 620) * scale,
            width: (120 + dt * 1240) * scale,
            height: (120 + dt * 1240) * scale,
            borderRadius: '50%',
            border: `${Math.max(2, 16 * (1 - dt / 0.55))}px solid #FFD86B`,
            opacity: 1 - dt / 0.55,
            boxSizing: 'border-box',
          }}
        />
      ) : null}
      {/* Center warm burst glow */}
      {flash > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: -260 * scale,
            top: -260 * scale,
            width: 520 * scale,
            height: 520 * scale,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,252,224,0.95) 0%, rgba(255,216,107,0.5) 45%, rgba(255,216,107,0) 75%)',
            opacity: flash,
          }}
        />
      ) : null}
      {/* Flying confetti pieces */}
      {CONFETTI.map((c, i) => {
        const dist = c.speed * Easing.out(Easing.cubic)(k) * scale;
        const px = Math.cos(c.ang) * dist;
        const py = Math.sin(c.ang) * dist + k * k * 140 * scale;
        const alpha = 1 - ramp(dt, 0.75, 0.55);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: px - c.size / 2,
              top: py - c.size / 2,
              width: c.size * scale,
              height: c.size * 0.62 * scale,
              borderRadius: 4,
              background: c.color,
              opacity: alpha,
              transform: `rotate(${c.spin * k}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

/** 3D spinning golden Qinghe Coin (青禾币) */
export const SpinningCoin: React.FC<{ size: number; t: number; phase?: number }> = ({
  size,
  t,
  phase = 0,
}) => {
  const spin = Math.cos((t * 9 + phase) * Math.PI);
  const sx = 0.25 + 0.75 * Math.abs(spin);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `radial-gradient(circle at 32% 28%, ${theme.yellowHigh}, ${theme.yellow} 62%, #D49922)`,
        border: `${Math.max(3, size * 0.08)}px solid ${theme.goldBorder}`,
        boxShadow: '0 8px 16px rgba(136,86,17,0.32)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily,
        fontWeight: 700,
        fontSize: size * 0.52,
        color: theme.onGold,
        transform: `scaleX(${sx})`,
        boxSizing: 'border-box',
      }}
    >
      禾
    </div>
  );
};

/** Fast energetic diagonal color-ribbon transition wipe between scenes */
export const WhipWipe: React.FC<{ t: number; at: number; color?: string; accent?: string }> = ({
  t,
  at,
  color = '#52AEB8',
  accent = '#F5C34E',
}) => {
  const dur = 0.44;
  if (t < at - dur * 0.5 || t > at + dur * 0.5) return null;
  const k = clamp01((t - (at - dur * 0.5)) / dur);
  const pos = -1600 + k * 3400;
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 120 }}>
      <div
        style={{
          position: 'absolute',
          left: pos - 90,
          top: -300,
          width: 420,
          height: 2600,
          background: accent,
          transform: 'rotate(16deg)',
          opacity: 0.92,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: pos,
          top: -300,
          width: 340,
          height: 2600,
          background: color,
          transform: 'rotate(16deg)',
        }}
      />
    </div>
  );
};

/** Camera viewfinder brackets for Season Polaroid snapshot */
export const Viewfinder: React.FC<{ x: number; y: number; w: number; h: number; opacity: number }> = ({
  x,
  y,
  w,
  h,
  opacity,
}) => {
  if (opacity <= 0.01) return null;
  const L = 54;
  const s = 7;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ position: 'absolute', left: x, top: y, opacity, pointerEvents: 'none', zIndex: 72 }}
    >
      <path
        d={`M0 ${L} V0 H${L} M${w - L} 0 H${w} V${L} M${w} ${h - L} V${h} H${w - L} M${L} ${h} H0 V${h - L}`}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={s}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="drop-shadow(0 3px 8px rgba(38,52,45,0.4))"
      />
      <circle cx={w / 2} cy={h / 2} r={14} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
    </svg>
  );
};
