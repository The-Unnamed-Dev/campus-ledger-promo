import React from 'react';
import { Easing, interpolateColors } from 'remotion';
import { fontCn, theme } from '../theme';
import { StoryCard, TapRipple } from './InteractiveUI';
import { clamp01, popIn, ramp } from './motion';
import { DARK_TAP, LIGHT_TAP, NIGHT_DURATION, SCENES } from './timeline';

// The order and selection colours follow 首页外观 in the app's settings sheet.
const panelTop = 1414;
const trackTop = 110;
const segmentWidth = 370;
const segmentHeight = 120;
export const darkButton = { x: 540 - segmentWidth / 2, y: panelTop + trackTop + segmentHeight / 2 };
const lightButton = { x: 540 + segmentWidth / 2, y: darkButton.y };

const Glyph: React.FC<{ moon: boolean }> = ({ moon }) => (
  <svg width="60" height="60" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round">
    {moon ? (
      <>
        <path d="M35 8A24 24 0 1 0 56 39A20 20 0 0 1 35 8Z" strokeLinejoin="round" />
        <path d="M49 7L51 15L59 17L51 19L49 27L47 19L39 17L47 15Z" fill="currentColor" stroke="none" />
      </>
    ) : (
      <>
        <circle cx="32" cy="32" r="14" />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M32 4V11" transform={`rotate(${i * 45} 32 32)`} />
        ))}
      </>
    )}
  </svg>
);

export const ThemeSwitch: React.FC<{ t: number; fps: number; nightMask?: string }> = ({ t, fps, nightMask }) => {
  const start = SCENES.weather.end;
  const end = start + NIGHT_DURATION;
  if (t < start + 0.22 || t >= end) return null;
  const intro = popIn(t, start + 0.27, fps, { damping: 16, stiffness: 142, mass: 0.8 });
  const exit = ramp(t, end - 0.87, 0.54, Easing.inOut(Easing.sin));
  const slide = (at: number) => ramp(t, at, 0.38, Easing.inOut(Easing.cubic));
  const selected = slide(DARK_TAP) - slide(LIGHT_TAP);
  const press = Math.sin(Math.PI * ramp(t, (t < LIGHT_TAP - 0.1 ? DARK_TAP : LIGHT_TAP) - 0.07, 0.22, Easing.linear));
  const tint = (day: string, dark: string) => interpolateColors(selected, [0, 1], [day, dark]);
  const ink = selected < 0.56 ? theme.ink : '#F6F4FF';
  const active = tint(theme.goldBorder, theme.yellow);
  const text = '一键切换主题';
  // Keep the edge of the type exactly aligned with the wipe crossing the sky.
  const heading = (night: boolean) => (
    <div style={{ position: 'absolute', inset: 0, zIndex: 82, clipPath: night ? nightMask : undefined }}>
      <div style={{
        position: 'absolute', top: 131, left: 0, width: '100%', display: 'flex', justifyContent: 'center',
        fontFamily: fontCn, fontSize: 88, fontWeight: 900, lineHeight: 1.22, letterSpacing: 4,
        color: night ? '#FFF3CF' : theme.logoGreen, opacity: 1 - ramp(t, LIGHT_TAP + 0.19, 0.42),
        textShadow: night ? '0 6px 0 #111632, 0 0 32px #F4BB5F44' : '0 6px 0 #FFFDF6',
        transform: `translateY(${-ramp(t, LIGHT_TAP + 0.19, 0.42) * 32}px)`,
      }}>
        {[...text].map((letter, i) => {
          const k = popIn(t, start + 0.22 + 0.045 * i, fps, { damping: 14, stiffness: 180, mass: 0.65 });
          return <span key={letter} style={{ opacity: clamp01(k * 1.45), transform: `translateY(${(1 - k) * 40}px)` }}>{letter}</span>;
        })}
      </div>
    </div>
  );

  return (
    <>
      {nightMask && heading(false)}
      {t > DARK_TAP && heading(true)}
      <StoryCard radius={50} pad={0} style={{
        position: 'absolute', zIndex: 84, left: 120, top: panelTop, width: 840, height: 270,
        background: tint(theme.paper, '#353A60'), borderColor: tint(theme.border, '#636A99'), borderWidth: 4,
        boxShadow: '0 12px 0 rgba(29,32,56,0.16), 0 28px 46px rgba(29,32,56,0.18)',
        opacity: clamp01(intro * 1.25) * (1 - exit),
        transform: `translateY(${(1 - intro) * 128 + exit * 86}px)`, fontFamily: fontCn, fontWeight: 800,
      }}>
        <div style={{ display: 'flex', height: 96, alignItems: 'center', justifyContent: 'center', fontSize: 42, letterSpacing: 3, color: ink }}>
          首页外观
        </div>
        <div style={{
          position: 'absolute', left: 36, top: trackTop - 14, borderRadius: 44,
          width: 760, height: segmentHeight + 20, background: tint(theme.paperMuted, '#1C1B42'),
        }}>
          <div style={{
            position: 'absolute', left: 10, top: 10, width: segmentWidth, height: segmentHeight,
            borderRadius: 36, border: `6px solid ${active}`, boxSizing: 'border-box',
            background: tint('#F8F4E9', '#222A50'), boxShadow: '0 4px 8px rgba(14,18,40,0.12)',
            transform: `translateX(${segmentWidth * (1 - selected)}px) scale(${1 - press * 0.025})`,
          }} />
          {['暗色', '亮色'].map((label, i) => {
            const weight = i ? 1 - selected : selected;
            return (
              <div key={label} style={{
                position: 'absolute', left: 10 + i * segmentWidth, top: 10, width: segmentWidth, height: segmentHeight,
                display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center',
                color: ink, fontSize: 49, opacity: 0.72 + 0.28 * weight, transform: `scale(${0.93 + 0.07 * weight})`,
              }}>
                <span style={{ display: 'flex', color: weight > 0.5 ? active : ink }}><Glyph moon={i === 0} /></span>
                {label}
              </div>
            );
          })}
        </div>
      </StoryCard>
      <TapRipple t={t} tapAt={DARK_TAP} {...darkButton} fromX={520} fromY={1780} enterLead={0.53} />
      <TapRipple t={t} tapAt={LIGHT_TAP} {...lightButton} fromX={850} fromY={1780} enterLead={0.53} />
    </>
  );
};
