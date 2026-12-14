// 开场（0～8 秒）：五张小票从天而降，点出「每一笔账，都会盖成一栋楼」。
import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { Caption, Mascot } from '../components/Bits';
import { RECEIPTS, Receipt } from '../components/Receipt';
import { clamp01, ramp } from '../lib/anim';
import { theme } from '../theme';

/** 五张小票的落点（中心）与姿态：两排错落，像刚记完的一把账。 */
const SLOTS = [
  { x: 250, y: 520, rot: -9 },
  { x: 545, y: 455, rot: 3 },
  { x: 835, y: 530, rot: 8 },
  { x: 395, y: 800, rot: -4 },
  { x: 705, y: 815, rot: 5 },
];
const DROP_AT = [0.4, 0.8, 1.2, 1.6, 2.0];

export const HookScene: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t > 7.75) return null;
  const exit = ramp(t, 7.2, 0.5, Easing.in(Easing.cubic));
  const drift = ramp(t, 2.4, 4.8, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{ background: theme.cream, opacity: 1 - exit }}>
      {/* 淡淡的方格纸底纹 */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.5,
        backgroundImage: `radial-gradient(${theme.border} 2px, transparent 2px)`, backgroundSize: '54px 54px',
      }} />
      {SLOTS.map((slot, index) => {
        if (t < DROP_AT[index]) return null;
        const fall = ramp(t, DROP_AT[index], 0.62, Easing.out(Easing.bounce));
        const y = -320 + (slot.y + 320) * fall;
        const float = Math.sin((t + index * 0.7) * 1.6) * 8 * drift;
        return (
          <div key={index} style={{
            position: 'absolute', left: slot.x, top: y + float - exit * 520,
            transform: `translate(-50%, -50%) rotate(${slot.rot + (1 - fall) * (index % 2 ? 22 : -22)}deg)`,
            opacity: clamp01(fall * 3), zIndex: 10 + index,
          }}>
            <Receipt data={RECEIPTS[index]} width={300} />
          </div>
        );
      })}
      <div style={{ transform: `translateY(${-exit * 260}px)` }}>
        <Caption t={t} fps={fps} start={2.5} end={7.2} y={1160} size={112}
          lines={[{ text: '每一笔账' }, { text: '都会盖成一栋楼', color: theme.logoGreen, size: 96 }]} />
      </div>
      <Mascot t={t} fps={fps} src="xiaohe-classification.png" size={470} x={540} y={1620} start={5.0} end={7.2} />
    </AbsoluteFill>
  );
};
