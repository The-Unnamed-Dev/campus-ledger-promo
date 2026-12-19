import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp01, ramp } from './motion';

const STARS = [
  [163, 165, 3], [290, 247, 2], [439, 146, 2.5], [599, 207, 2],
  [719, 141, 3], [927, 232, 2.5], [1010, 326, 2], [860, 445, 3],
  [530, 421, 2.5], [106, 426, 3], [235, 497, 2.5], [631, 353, 2],
  [87, 568, 2], [437, 553, 3], [354, 327, 3], [947, 555, 3.5],
  [108, 1210, 2.5], [890, 1290, 3], [976, 1420, 2], [219, 1376, 2],
] as const;

const WINDOWS = [
  '123,263 147,275 146,293 122,280',
  '288,133 297,137 297,151 288,147',
  '327,153 336,157 336,175 327,170',
  '365,143 376,145 376,162 365,166',
  '402,122 414,116 420,122 420,134 402,141',
  '749,185 757,191 757,203 749,197',
  '771,197 779,201 779,213 771,208',
  '802,212 808,214 808,227 802,223',
  '862,202 868,195 868,208 862,215',
  '804,399 822,390 822,409 804,418',
  '823,390 839,382 839,400 823,408',
] as const;

export const NightSky: React.FC<{ elapsed: number; dawn: number; sunrise: number; moonSet: number }> = ({
  elapsed, dawn, sunrise, moonSet,
}) => {
  const moonRise = ramp(elapsed, 0.61, 0.94);
  const sunY = 845 - 465 * sunrise;
  const streak = clamp01((elapsed - 2.07) / 0.85);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{
        opacity: 1 - dawn,
        background: 'radial-gradient(ellipse at 51% 60%, #425D83 0%, #292F58 44%, #0E132F 100%)',
      }} />
      <AbsoluteFill style={{
        opacity: Math.sin(dawn * Math.PI),
        background: 'linear-gradient(175deg, transparent 4%, #f2a78b57 24%, #ffda9385 37%, transparent 63%)',
      }} />
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="star-tail">
            <stop stopColor="#fff6cf" />
            <stop offset="1" stopColor="#fff6cf" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="night-moon-glow">
            <stop offset="0" stopColor="#ffefc0" stopOpacity=".25" />
            <stop offset="1" stopColor="#ffefc0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sunrise-glow">
            <stop offset="0" stopColor="#fff4ce" stopOpacity=".95" />
            <stop offset=".42" stopColor="#ffcd93" stopOpacity=".53" />
            <stop offset="1" stopColor="#ffbd8a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sunrise-disc" x2="0%" y2="100%">
            <stop offset="0" stopColor="#fff7c1" />
            <stop offset="1" stopColor="#ffc77e" />
          </linearGradient>
        </defs>
        <g opacity={1 - moonSet}>
          {STARS.map(([x, y, r], i) => {
            const twinkle = 0.69 + 0.31 * Math.sin(elapsed * 3.7 + i * 5);
            return (
              <g key={x} transform={`translate(${x} ${y}) scale(${twinkle})`} fill="#fff0c8" opacity={twinkle}>
                {i % 3 === 0 ? <path d="M0 -13 Q1 0 10 0 Q1 0 0 13 Q-1 0 -10 0 Q-1 0 0 -13" /> : null}
                <circle r={r} />
              </g>
            );
          })}
          <g transform={`translate(${602 - streak * 372} ${310 + streak * 174}) rotate(-25)`} opacity={Math.sin(streak * Math.PI)}>
            <path d="M0 -3 L178 0 L0 3Z" fill="url(#star-tail)" />
            <circle r={5} fill="#FFF5D3" />
          </g>
          <g transform={`translate(${94 * moonSet - 25 * moonRise} ${65 + 182 * (1 - moonRise) + 200 * moonSet})`}>
            <circle cx="800" cy="315" r="180" fill="url(#night-moon-glow)" />
            <path d="M835 236 A83 83 0 1 0 895 351 A70 70 0 0 1 835 236Z" fill="#ffedbb" />
          </g>
        </g>
        <g opacity={clamp01(sunrise * 2.8)}>
          <ellipse cx="292" cy={sunY} rx="405" ry="315" fill="url(#sunrise-glow)" />
          <circle cx="292" cy={sunY} r="80" fill="url(#sunrise-disc)" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Coordinates are measured on the 951 × 753 full-island artwork. */
export const CampusWindowLights: React.FC<{ strength: number }> = ({ strength }) => (
  <svg viewBox="0 0 951 753" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: strength, zIndex: 1 }}>
    <defs>
      <radialGradient id="campus-window-glow">
        <stop offset="0" stopColor="#ffca79" stopOpacity=".48" />
        <stop offset="1" stopColor="#ffca79" stopOpacity="0" />
      </radialGradient>
    </defs>
    {[[134, 277], [373, 154], [773, 207], [822, 400], [665, 339]].map(([x, y], i) => (
      <ellipse key={x} cx={x} cy={y} rx="58" ry="49" fill="url(#campus-window-glow)" opacity={clamp01(strength * 4 - i * 0.75)} />
    ))}
    {WINDOWS.map((shape, i) => (
      <polygon
        key={shape}
        points={shape}
        fill="#ffd891"
        stroke="#ffe5a8"
        strokeWidth=".8"
        style={{ mixBlendMode: 'screen' }}
        opacity={0.91 * clamp01(strength * 5 - i * 0.4)}
      />
    ))}
  </svg>
);
