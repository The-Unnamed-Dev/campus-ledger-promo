import React from 'react';
import { AbsoluteFill } from 'remotion';
import { breathe, clamp01 } from './motion';

export type SkyMood = 'cream' | 'sunny' | 'stage' | 'overcast' | 'rainy' | 'ai';

const GRADIENTS: Record<SkyMood, string> = {
  cream: 'linear-gradient(170deg, #FDF9F0 0%, #F6EFE0 52%, #EAE2CE 100%)',
  sunny: 'linear-gradient(175deg, #E2F4EE 0%, #F5F7E8 42%, #FAF0D8 100%)',
  stage: 'radial-gradient(ellipse at 50% 44%, #FFFDF5 0%, #F7ECCD 45%, #E6DCBE 100%)',
  overcast: 'linear-gradient(175deg, #C7D3D9 0%, #DDE3E4 48%, #E5E1D4 100%)',
  rainy: 'linear-gradient(175deg, #4B6684 0%, #6A859E 45%, #8BA2B3 100%)',
  ai: 'linear-gradient(168deg, #EAF6F3 0%, #F7F3E7 50%, #F2EBDA 100%)',
};

const CLOUDS = [
  { x: 120, y: 180, scale: 1.15, speed: 18, opacity: 0.78 },
  { x: 760, y: 290, scale: 0.9, speed: 13, opacity: 0.65 },
  { x: 260, y: 1480, scale: 1.35, speed: 22, opacity: 0.55 },
  { x: 880, y: 1240, scale: 1.0, speed: 16, opacity: 0.6 },
  { x: 520, y: 660, scale: 0.72, speed: 11, opacity: 0.42 },
];

const PETALS = Array.from({ length: 16 }, (_, i) => ({
  x0: (i * 197.3) % 1080,
  y0: (i * 263.7) % 1920,
  size: 10 + (i % 4) * 5,
  speedX: 28 + (i % 5) * 9,
  speedY: 36 + (i % 3) * 14,
  hue: i % 3 === 0 ? '#F6C958' : i % 3 === 1 ? '#87CE7E' : '#F4A9A8',
}));

const CloudShape: React.FC<{ fill: string }> = ({ fill }) => (
  <svg width={320} height={120} viewBox="0 0 320 120" style={{ overflow: 'visible' }}>
    <path
      d="M52 94 H268 C292 94 306 78 302 58 C298 40 280 30 262 34 C252 14 226 4 202 12 C188 -2 152 -2 134 16 C114 8 86 18 78 38 C52 38 32 54 34 74 C36 86 44 94 52 94 Z"
      fill={fill}
    />
  </svg>
);

export interface BackdropProps {
  t: number;
  mood?: SkyMood;
  /** Optional blend overlay from another mood (0..1) */
  tintMood?: SkyMood;
  tintAmount?: number;
  /** Show diagonal warm golden sunbeams */
  sunbeams?: number;
  /** Show subtle isometric dot/diamond blueprint grid */
  isoGrid?: number;
  /** Show drifting spring petals / sparkles */
  petals?: number;
  /** Show fluffy parallax clouds */
  clouds?: number;
  /** Rainbow arc opacity (0..1) */
  rainbow?: number;
  /** Foreground blurred leaves framing top/bottom corners (0..1) */
  bokehLeaves?: number;
}

export const Backdrop: React.FC<BackdropProps> = ({
  t,
  mood = 'sunny',
  tintMood,
  tintAmount = 0,
  sunbeams = 0.5,
  isoGrid = 0,
  petals = 0.55,
  clouds = 0.85,
  rainbow = 0,
  bokehLeaves = 0,
}) => {
  const cloudColor =
    tintMood === 'rainy' && tintAmount > 0.45
      ? '#C3D3E0'
      : mood === 'rainy'
        ? '#BCCDD9'
        : '#FFFFFF';

  return (
    <AbsoluteFill style={{ background: GRADIENTS[mood], overflow: 'hidden' }}>
      {tintMood && tintAmount > 0.001 ? (
        <AbsoluteFill style={{ background: GRADIENTS[tintMood], opacity: clamp01(tintAmount) }} />
      ) : null}

      {/* Isometric diamond subtle drafting grid */}
      {isoGrid > 0.001 ? (
        <svg
          width={1080}
          height={1920}
          style={{ position: 'absolute', inset: 0, opacity: isoGrid * 0.24 }}
        >
          <defs>
            <pattern id="iso-pat" width="120" height="69.28" patternUnits="userSpaceOnUse">
              <path
                d="M60 0 L120 34.64 L60 69.28 L0 34.64 Z"
                fill="none"
                stroke="#BFA988"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="1080" height="1920" fill="url(#iso-pat)" />
        </svg>
      ) : null}

      {/* Diagonal warm sunbeams */}
      {sunbeams > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            left: -260,
            top: -320,
            width: 1700,
            height: 1700,
            opacity: clamp01(sunbeams) * 0.45,
            transform: `rotate(${-22 + Math.sin(t * 0.35) * 3}deg)`,
            background:
              'repeating-linear-gradient(90deg, rgba(255,244,200,0) 0px, rgba(255,244,200,0) 110px, rgba(255,244,200,0.48) 170px, rgba(255,244,200,0) 240px)',
            filter: 'blur(18px)',
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {/* Vibrant pastel rainbow arc (after rain clears!) */}
      {rainbow > 0.01 ? (
        <svg
          width={1080}
          height={960}
          viewBox="0 0 1080 960"
          style={{
            position: 'absolute',
            left: 0,
            top: 220,
            opacity: clamp01(rainbow) * 0.82,
            filter: 'blur(4px)',
            pointerEvents: 'none',
          }}
        >
          {[
            ['#F78E7D', 470],
            ['#FBC56B', 446],
            ['#F7E679', 422],
            ['#8AD68E', 398],
            ['#6AC8CF', 374],
          ].map(([stroke, r]) => (
            <path
              key={String(stroke)}
              d={`M ${540 - Number(r)} 640 A ${r} ${r} 0 0 1 ${540 + Number(r)} 640`}
              fill="none"
              stroke={String(stroke)}
              strokeWidth={24}
              strokeLinecap="round"
              strokeDasharray="1600"
              strokeDashoffset={(1 - clamp01(rainbow)) * 1600}
            />
          ))}
        </svg>
      ) : null}

      {/* Drifting fluffy clouds */}
      {clouds > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {CLOUDS.map((c, idx) => {
            const x = ((c.x + t * c.speed) % 1480) - 240;
            const y = c.y + breathe(t, 5 + idx * 0.7, 10, idx);
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  opacity: c.opacity * clouds,
                  transform: `scale(${c.scale})`,
                  filter: 'drop-shadow(0 10px 18px rgba(70,95,88,0.08))',
                }}
              >
                <CloudShape fill={cloudColor} />
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Gentle drifting petals & golden light motes */}
      {petals > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {PETALS.map((p, idx) => {
            const x = ((p.x0 + t * p.speedX + Math.sin(t * 1.4 + idx) * 24) % 1140) - 30;
            const y = ((p.y0 + t * p.speedY) % 1980) - 30;
            const rot = t * 55 + idx * 47;
            return (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: p.size,
                  height: p.size * 0.65,
                  borderRadius: '60% 40% 60% 40%',
                  background: p.hue,
                  opacity: 0.45 * petals,
                  transform: `rotate(${rot}deg)`,
                }}
              />
            );
          })}
        </div>
      ) : null}

      {/* Soft foreground bokeh leaves (street-level depth!) */}
      {bokehLeaves > 0.01 ? (
        <div style={{ position: 'absolute', inset: 0, zIndex: 90, pointerEvents: 'none', opacity: bokehLeaves }}>
          {[
            { left: -70, top: -60, rot: 28, w: 260, color: '#61A85C' },
            { left: 880, top: -40, rot: -35, w: 240, color: '#78BC69' },
            { left: -90, top: 1680, rot: -18, w: 290, color: '#4E944D' },
            { left: 870, top: 1700, rot: 22, w: 270, color: '#6BB262' },
          ].map((leaf, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: leaf.left,
                top: leaf.top,
                width: leaf.w,
                height: leaf.w * 0.6,
                borderRadius: '80% 10% 80% 10%',
                background: leaf.color,
                filter: 'blur(12px)',
                opacity: 0.42,
                transform: `rotate(${leaf.rot + breathe(t, 3.6, 5, i)}deg)`,
              }}
            />
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Rain streaks + animated splash rings on top of the campus */
const DROPS = Array.from({ length: 84 }, (_, i) => ({
  x: (i * 119.7) % 1240,
  speed: 1750 + (i % 7) * 145,
  offset: i * 277,
  len: 44 + (i % 4) * 16,
}));

const SPLASHES = [
  { x: 310, y: 760, phase: 0.0 },
  { x: 540, y: 880, phase: 0.2 },
  { x: 740, y: 740, phase: 0.45 },
  { x: 420, y: 1020, phase: 0.65 },
  { x: 660, y: 980, phase: 0.85 },
  { x: 250, y: 940, phase: 0.35 },
  { x: 820, y: 870, phase: 0.55 },
];

export const RainLayer: React.FC<{ t: number; strength: number }> = ({ t, strength }) => {
  if (strength <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 65, pointerEvents: 'none', opacity: clamp01(strength) }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(34, 56, 86, 0.28)' }} />
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        {DROPS.map((d, i) => {
          const y = ((t * d.speed + d.offset) % 2200) - 180;
          return (
            <rect
              key={i}
              x={d.x - 80}
              y={y}
              width={3.5}
              height={d.len}
              rx={2}
              fill="#DEF2FA"
              opacity={0.62}
              transform={`rotate(15 ${d.x} ${y})`}
            />
          );
        })}
        {SPLASHES.map((s, i) => {
          const k = (t * 2.4 + s.phase) % 1;
          return (
            <ellipse
              key={i}
              cx={s.x}
              cy={s.y}
              rx={8 + k * 34}
              ry={3 + k * 14}
              fill="none"
              stroke="#E5F7FF"
              strokeWidth={3 * (1 - k)}
              opacity={(1 - k) * 0.7}
            />
          );
        })}
      </svg>
    </div>
  );
};
