import React from 'react';
import { Easing, Img } from 'remotion';
import { asset } from '../campus/art';
import { fontCn, fontFamily, theme } from '../theme';
import { breathe, clamp01, popIn, ramp } from './motion';

/** Warm cream storybook card with crisp tactile drop shadow */
export const StoryCard: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  pad?: number | string;
  radius?: number;
}> = ({ children, style, pad = 26, radius = 36 }) => (
  <div
    style={{
      background: 'rgba(255, 253, 246, 0.96)',
      border: `3.5px solid ${theme.border}`,
      borderRadius: radius,
      padding: pad,
      boxShadow: '0 12px 0 rgba(136,86,17,0.14), 0 24px 48px rgba(45,35,20,0.14)',
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Crisp top chapter pill tag */
export const StagePill: React.FC<{
  t: number;
  fps: number;
  start: number;
  end: number;
  text: string;
  y?: number;
  tone?: 'green' | 'gold' | 'teal' | 'cream';
}> = ({ t, fps, start, end, text, y = 132, tone = 'gold' }) => {
  if (t < start - 0.05 || t > end + 0.35) return null;
  const p = popIn(t, start, fps, { damping: 12, stiffness: 230, mass: 0.6 });
  const out = 1 - ramp(t, end, 0.25);
  const styles = {
    green: { bg: theme.logoGreen, fg: '#FFFFFF', bd: '#0D3D1D' },
    gold: { bg: theme.goldFill, fg: theme.onGold, bd: theme.goldBorder },
    teal: { bg: theme.teal, fg: '#FFFFFF', bd: '#2F7F88' },
    cream: { bg: theme.paper, fg: theme.ink, bd: theme.border },
  }[tone];
  return (
    <div
      style={{
        position: 'absolute',
        left: 540,
        top: y,
        zIndex: 82,
        opacity: clamp01(p * 1.6) * out,
        transform: `translate(-50%, -50%) translateY(${(1 - p) * -28}px) scale(${0.75 + 0.25 * p})`,
        background: styles.bg,
        color: styles.fg,
        border: `3px solid ${styles.bd}`,
        borderRadius: 999,
        padding: '10px 34px',
        fontFamily: fontCn,
        fontWeight: 800,
        fontSize: 34,
        letterSpacing: 2,
        whiteSpace: 'nowrap',
        boxShadow: '0 8px 0 rgba(45,35,20,0.14)',
      }}
    >
      {text}
    </div>
  );
};

/** Studio kinetic title with punchy spring reveal & warm readability plate */
export const KineticTitle: React.FC<{
  t: number;
  fps: number;
  start: number;
  end: number;
  title: string;
  subtitle?: string;
  y?: number;
  size?: number;
  accent?: string;
  plate?: boolean;
}> = ({
  t,
  fps,
  start,
  end,
  title,
  subtitle,
  y = 250,
  size = 86,
  accent = theme.logoGreen,
  plate = true,
}) => {
  if (t < start - 0.05 || t > end + 0.35) return null;
  const enter = popIn(t, start, fps, { damping: 12, stiffness: 200, mass: 0.65 });
  const subIn = popIn(t, start + 0.14, fps, { damping: 13, stiffness: 190, mass: 0.65 });
  const out = 1 - ramp(t, end, 0.26, Easing.in(Easing.cubic));
  const rise = (1 - out) * -32;

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          fontFamily: fontCn,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.12,
          color: accent,
          letterSpacing: 2,
          whiteSpace: 'nowrap',
          textShadow: plate ? undefined : '0 6px 0 rgba(255,253,246,0.9), 0 12px 24px rgba(38,52,45,0.14)',
        }}
      >
        {[...title].map((ch, i) => {
          const cp = popIn(t, start + i * 0.032, fps, { damping: 10, stiffness: 230, mass: 0.55 });
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: clamp01(cp * 1.5),
                transform: `translateY(${(1 - cp) * 32}px) scale(${0.68 + 0.32 * cp})`,
              }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          );
        })}
      </div>
      {subtitle ? (
        <div
          style={{
            fontFamily: fontCn,
            fontWeight: 700,
            fontSize: 38,
            color: theme.inkSoft,
            letterSpacing: 1,
            whiteSpace: 'nowrap',
            opacity: clamp01(subIn * 1.5),
            transform: `translateY(${(1 - subIn) * 18}px)`,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );

  return (
    <div
      style={{
        position: 'absolute',
        left: 540,
        top: y,
        zIndex: 80,
        opacity: clamp01(enter * 1.5) * out,
        transform: `translate(-50%, -50%) translateY(${rise}px) scale(${0.92 + 0.08 * enter})`,
      }}
    >
      {plate ? (
        <StoryCard pad="22px 44px" radius={40} style={{ background: 'rgba(255,253,246,0.94)' }}>
          {content}
        </StoryCard>
      ) : (
        content
      )}
    </div>
  );
};

/** Animated tactile touch cursor with press squash & expanding double ripple */
export const TapRipple: React.FC<{
  t: number;
  tapAt: number;
  x: number;
  y: number;
  enterLead?: number;
  exitTail?: number;
  fromX?: number;
  fromY?: number;
}> = ({ t, tapAt, x, y, enterLead = 0.42, exitTail = 0.45, fromX, fromY }) => {
  if (t < tapAt - enterLead || t > tapAt + exitTail) return null;
  const moveIn = ramp(t, tapAt - enterLead, enterLead * 0.85, Easing.out(Easing.cubic));
  const fadeOut = 1 - ramp(t, tapAt + 0.16, exitTail - 0.16);
  const cx = (fromX ?? x + 70) + (x - (fromX ?? x + 70)) * moveIn;
  const cy = (fromY ?? y + 90) + (y - (fromY ?? y + 90)) * moveIn;

  const dt = t - tapAt;
  const press = dt >= -0.05 && dt < 0.16 ? Math.sin(((dt + 0.05) / 0.21) * Math.PI) : 0;
  const rippleK = dt > 0 ? clamp01(dt / 0.42) : 0;

  return (
    <div style={{ position: 'absolute', left: cx, top: cy, zIndex: 110, pointerEvents: 'none' }}>
      {rippleK > 0 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: -(26 + rippleK * 78),
              top: -(26 + rippleK * 78),
              width: (26 + rippleK * 78) * 2,
              height: (26 + rippleK * 78) * 2,
              borderRadius: '50%',
              border: `5px solid ${theme.yellow}`,
              opacity: (1 - rippleK) * 0.95,
              boxSizing: 'border-box',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: -(14 + rippleK * 46),
              top: -(14 + rippleK * 46),
              width: (14 + rippleK * 46) * 2,
              height: (14 + rippleK * 46) * 2,
              borderRadius: '50%',
              background: 'rgba(245, 195, 78, 0.32)',
              opacity: (1 - rippleK) * 0.85,
            }}
          />
        </>
      ) : null}
      {/* Crisp touch pointer dot */}
      <div
        style={{
          position: 'absolute',
          left: -26,
          top: -26,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: 'rgba(255, 253, 246, 0.95)',
          border: `5px solid ${theme.teal}`,
          boxShadow: '0 8px 18px rgba(38,52,45,0.28)',
          opacity: clamp01(moveIn * 2.5) * fadeOut,
          transform: `scale(${1 - press * 0.26})`,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 9,
            borderRadius: '50%',
            background: theme.teal,
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
};

/** Lively animated Xiaohe Mascot actor with hop, bounce, wiggle, and entrance */
export const XiaoheActor: React.FC<{
  t: number;
  fps: number;
  src: string;
  size: number;
  x: number;
  y: number;
  start: number;
  end?: number;
  from?: 'bottom' | 'left' | 'right' | 'pop';
  hopAmp?: number;
  tiltDeg?: number;
  flipX?: boolean;
  zIndex?: number;
}> = ({
  t,
  fps,
  src,
  size,
  x,
  y,
  start,
  end,
  from = 'bottom',
  hopAmp = 10,
  tiltDeg = 4,
  flipX = false,
  zIndex = 85,
}) => {
  if (t < start - 0.04) return null;
  if (end !== undefined && t > end + 0.35) return null;
  const p = popIn(t, start, fps, { damping: 9, stiffness: 190, mass: 0.72 });
  const out = end === undefined ? 1 : 1 - ramp(t, end, 0.26, Easing.in(Easing.cubic));
  const slideX = from === 'left' ? -(1 - p) * 260 : from === 'right' ? (1 - p) * 260 : 0;
  const slideY = from === 'bottom' ? (1 - p) * 240 : 0;
  const hop = Math.abs(Math.sin((t - start) * 4.4)) * -hopAmp;
  const tilt = Math.sin((t - start) * 3.1) * tiltDeg;

  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        zIndex,
        opacity: clamp01(p * 1.6) * out,
        transform: `translate(${slideX}px, ${slideY + hop + breathe(t, 2.6, 5)}px) rotate(${tilt}deg) scale(${(0.68 + 0.32 * p) * (flipX ? -1 : 1)}, ${0.68 + 0.32 * p})`,
        transformOrigin: '50% 80%',
        filter: 'drop-shadow(0 16px 24px rgba(45,35,20,0.18))',
        pointerEvents: 'none',
      }}
    >
      <Img src={asset(src)} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
  );
};

/** Cute speech bubble beside Xiaohe */
export const SpeechBubble: React.FC<{
  t: number;
  fps: number;
  start: number;
  end: number;
  x: number;
  y: number;
  text: string;
  width?: number;
  tail?: 'left' | 'right' | 'bottom';
  zIndex?: number;
}> = ({ t, fps, start, end, x, y, text, width = 560, tail = 'left', zIndex = 86 }) => {
  if (t < start - 0.04 || t > end + 0.3) return null;
  const p = popIn(t, start, fps, { damping: 11, stiffness: 210, mass: 0.65 });
  const out = 1 - ramp(t, end, 0.24);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        zIndex,
        opacity: clamp01(p * 1.7) * out,
        transform: `translateY(${(1 - p) * 24}px) scale(${0.82 + 0.18 * p})`,
        transformOrigin: tail === 'left' ? '0% 50%' : tail === 'right' ? '100% 50%' : '50% 100%',
      }}
    >
      <div
        style={{
          position: 'relative',
          background: theme.paper,
          border: `3.5px solid ${theme.border}`,
          borderRadius: 30,
          padding: '20px 28px',
          fontFamily: fontCn,
          fontWeight: 800,
          fontSize: 36,
          lineHeight: 1.35,
          color: theme.ink,
          boxShadow: '0 10px 0 rgba(136,86,17,0.14), 0 18px 30px rgba(45,35,20,0.12)',
        }}
      >
        {text}
        <div
          style={{
            position: 'absolute',
            left: tail === 'left' ? -13 : tail === 'right' ? 'auto' : '50%',
            right: tail === 'right' ? -13 : 'auto',
            top: tail === 'bottom' ? 'auto' : '50%',
            bottom: tail === 'bottom' ? -13 : 'auto',
            marginTop: tail === 'bottom' ? 0 : -11,
            marginLeft: tail === 'bottom' ? -11 : 0,
            width: 22,
            height: 22,
            background: theme.paper,
            border: `3.5px solid ${theme.border}`,
            borderRight: tail === 'left' ? 'none' : undefined,
            borderTop: tail === 'left' || tail === 'bottom' ? 'none' : undefined,
            borderLeft: tail === 'right' || tail === 'bottom' ? 'none' : undefined,
            borderBottom: tail === 'right' ? 'none' : undefined,
            transform: 'rotate(45deg)',
          }}
        />
      </div>
    </div>
  );
};

/** 3D Tilted Light-Theme Smartphone Container */
export const PhoneFrame3D: React.FC<{
  children: React.ReactNode;
  width?: number;
  height?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  opacity?: number;
  x?: number;
  y?: number;
  zIndex?: number;
}> = ({
  children,
  width = 620,
  height = 1120,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  opacity = 1,
  x = 540,
  y = 980,
  zIndex = 40,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width,
      height,
      zIndex,
      opacity,
      perspective: 1400,
      transform: `translate(-50%, -50%) perspective(1400px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
      transformStyle: 'preserve-3d',
    }}
  >
    {/* Phone chassis */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 64,
        background: '#2E3A34',
        padding: 16,
        boxShadow:
          '0 26px 0 #1F2924, 0 54px 96px rgba(32, 44, 38, 0.34), inset 0 2px 6px rgba(255,255,255,0.22)',
        boxSizing: 'border-box',
      }}
    >
      {/* Screen interior */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius: 50,
          background: theme.cream,
          overflow: 'hidden',
        }}
      >
        {/* Top dynamic pill notch */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 16,
            width: 140,
            height: 28,
            borderRadius: 999,
            background: '#222B26',
            transform: 'translateX(-50%)',
            zIndex: 50,
          }}
        />
        {/* Status bar time */}
        <div
          style={{
            position: 'absolute',
            left: 34,
            top: 18,
            fontFamily,
            fontWeight: 700,
            fontSize: 22,
            color: theme.inkSoft,
            zIndex: 50,
          }}
        >
          09:20
        </div>
        {children}
      </div>
    </div>
  </div>
);

/** Crisp floating label pill anchored above a building on the isometric island */
export const BuildingTag: React.FC<{
  x: number;
  y: number;
  text: string;
  sub?: string;
  opacity: number;
  scale?: number;
  tone?: 'gold' | 'teal' | 'green';
}> = ({ x, y, text, sub, opacity, scale = 1, tone = 'gold' }) => {
  if (opacity <= 0.01) return null;
  const bd = tone === 'gold' ? theme.goldBorder : tone === 'teal' ? '#2F7F88' : theme.logoGreen;
  const fg = tone === 'gold' ? theme.gold : tone === 'teal' ? '#256B73' : theme.logoGreen;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 920,
        opacity,
        transform: `translate(-50%, -100%) scale(${scale})`,
        transformOrigin: '50% 100%',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(255,253,246,0.97)',
          border: `3px solid ${bd}`,
          borderRadius: 999,
          padding: '8px 22px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          boxShadow: '0 8px 0 rgba(56,42,21,0.16)',
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 30, color: theme.ink }}>{text}</span>
        {sub ? <span style={{ fontFamily, fontWeight: 700, fontSize: 30, color: fg }}>{sub}</span> : null}
      </div>
    </div>
  );
};
