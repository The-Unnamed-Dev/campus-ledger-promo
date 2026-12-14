// 收尾（94～108 秒）：启动图里的校园小岛 + CampusLedger + 一句主张 + 下载引导。
import React from 'react';
import { AbsoluteFill, Img } from 'remotion';
import { asset } from '../campus/art';
import { breathe, clamp01, popIn, ramp } from '../lib/anim';
import { fontCn, fontFamily, theme } from '../theme';

const FEATURES = ['记一笔盖一栋', '合成升级', '同学打工', '月度赛季'];

export const OutroScene: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t < 93.9) return null;
  const enter = ramp(t, 93.9, 0.6);
  const island = popIn(t, 94.0, fps, { damping: 13, stiffness: 120, mass: 0.9 });
  const logo = popIn(t, 96.0, fps, { damping: 9, stiffness: 180, mass: 0.7 });
  const fade = 1 - ramp(t, 106.6, 1.2);
  return (
    <AbsoluteFill style={{ background: theme.cream, opacity: enter * fade }}>
      {/* 启动图：只取上半部分的校园小岛，字样自己重画以便做动画 */}
      <Img
        src={asset('splash-c-campus-tile-v3.png')}
        style={{
          position: 'absolute', left: 90, top: -110, width: 900, height: 1944, clipPath: 'inset(0 0 31% 0)',
          opacity: clamp01(island * 1.4),
          transform: `translateY(${(1 - island) * 90 + breathe(t, 4, 10)}px) scale(${0.86 + 0.14 * island})`,
          transformOrigin: '50% 40%',
        }}
      />
      <div style={{
        position: 'absolute', left: 0, top: 1290, width: 1080, textAlign: 'center',
        fontFamily, fontWeight: 700, fontSize: 118, color: theme.logoGreen, letterSpacing: -1,
        opacity: clamp01(logo * 1.5), transform: `scale(${0.6 + 0.4 * logo})`, transformOrigin: '50% 50%',
      }}>CampusLedger</div>
      <div style={{
        position: 'absolute', left: 0, top: 1450, width: 1080, textAlign: 'center',
        fontFamily: fontCn, fontWeight: 900, fontSize: 66, color: theme.ink, letterSpacing: 2,
        opacity: ramp(t, 97.2, 0.5), transform: `translateY(${(1 - ramp(t, 97.2, 0.5)) * 30}px)`,
      }}>记账，也能盖出一座校园</div>
      <div style={{
        position: 'absolute', left: 0, top: 1600, width: 1080, display: 'flex', justifyContent: 'center', gap: 22,
        opacity: ramp(t, 99.0, 0.5),
      }}>
        {FEATURES.map((item, index) => {
          const p = popIn(t, 99.0 + index * 0.14, fps);
          return (
            <span key={item} style={{
              fontFamily: fontCn, fontWeight: 700, fontSize: 32, color: theme.inkSoft,
              background: theme.paper, border: `3px solid ${theme.border}`, borderRadius: 999, padding: '8px 22px',
              opacity: clamp01(p * 1.5), transform: `scale(${0.7 + 0.3 * p})`, whiteSpace: 'nowrap',
            }}>{item}</span>
          );
        })}
      </div>
      <div style={{
        position: 'absolute', left: 540, top: 1770, zIndex: 20,
        transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * popIn(t, 100.4, fps)})`,
        opacity: clamp01(popIn(t, 100.4, fps) * 1.5),
      }}>
        <div style={{
          background: theme.teal, border: `4px solid #2F7F88`, borderRadius: 999, padding: '20px 54px',
          fontFamily: fontCn, fontWeight: 900, fontSize: 46, color: '#FFFFFF', whiteSpace: 'nowrap',
          boxShadow: '0 10px 0 rgba(47,127,136,0.35)',
        }}>应用商店搜索「校园记账」</div>
      </div>
    </AbsoluteFill>
  );
};
