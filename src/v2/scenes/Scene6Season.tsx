// Scene 6 (49.09 – 56.36s): 月度赛季 · 校史馆合影
// 大广角航拍拉远俯瞰繁华校园大岛 → 取景框对焦「咔嚓」定格成 3D 拍立得相片 → 翻转叠出 10月/9月 校史馆珍藏！
import React from 'react';
import { AbsoluteFill, Easing, Img } from 'remotion';
import { asset } from '../../campus/art';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { ConfettiBurst, Viewfinder } from '../Effects';
import { KineticTitle, StagePill, StoryCard, XiaoheActor } from '../InteractiveUI';
import { IsoIslandStage } from '../IsoIsland';
import { clamp01, keys, popIn, ramp, sceneFade } from '../motion';
import { NIGHT_DURATION, SCENES, v2Asset } from '../timeline';

const OLD_SEASONS = [
  { month: '10月赛季', score: '640 分', side: -1, rot: -10, delay: 53.35 },
  { month: '9月赛季', score: '510 分', side: 1, rot: 10, delay: 53.75 },
];

export const Scene6Season: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.season;
  if (t < start - 0.15 || t > end + 0.3) return null;

  const env = sceneFade(t, start, end, 0.24, 0.28);

  // Aerial pull-back before shutter at 51.82s
  const snapped = t >= 51.82;
  const flash = t >= 51.82 && t < 52.28 ? Math.sin(((t - 51.82) / 0.46) * Math.PI) * 0.94 : 0;

  const preScale = keys(t, [[49.09, 1.16], [51.6, 0.96]], Easing.out(Easing.cubic));
  const preRotX = keys(t, [[49.09, 15], [51.6, 2]], Easing.out(Easing.cubic));
  const vfOpacity = ramp(t, 50.25, 0.45) * (snapped ? 0 : 1);

  // Polaroid card motion after shutter flash
  const cardPop = popIn(t, 51.88, fps, { damping: 12, stiffness: 165, mass: 0.85 });
  const stackTilt = ramp(t, 53.2, 0.75, Easing.out(Easing.cubic));
  const cardScale = snapped ? 0.94 + 0.06 * cardPop - stackTilt * 0.06 : 1;

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <Backdrop t={t} mood="sunny" sunbeams={0.82} petals={0.8} clouds={0.95} />

      <StagePill
        t={t}
        fps={fps}
        start={49.2}
        end={56.0}
        text={snapped ? '校史馆 · 永久珍藏' : '每月一赛季 · 校园结算'}
        y={140}
        tone="gold"
      />
      <KineticTitle
        t={t}
        fps={fps}
        start={49.3}
        end={51.7}
        title="满载而归的 11 月校园"
        subtitle="30 栋满级地标 · 即将定格合影"
        y={275}
        size={76}
        accent={theme.logoGreen}
        plate
      />
      <KineticTitle
        t={t}
        fps={fps}
        start={52.15}
        end={56.05}
        title="每月一张合影 · 存入校史馆"
        subtitle="翻开每一次坚持记账的成长印记"
        y={275}
        size={72}
        accent={theme.ink}
        plate
      />

      {/* Pre-Shutter: Grand Aerial View of the Full Island */}
      {!snapped ? (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              perspective: 1500,
              zIndex: 25,
            }}
          >
            <div
              style={{
                transform: `translate3d(0, 40px, 0) rotateX(${preRotX}deg) scale(${preScale})`,
              }}
            >
              <IsoIslandStage t={t + NIGHT_DURATION} fps={fps} variant="full" showWalkers walkerScale={0.5} floatAmp={10} />
            </div>
          </div>
          <Viewfinder x={110} y={480} w={860} h={960} opacity={vfOpacity} />
        </>
      ) : null}

      {/* Post-Shutter: 3D Polaroid Stack (Old Seasons fanning behind 11月 Snapshot!) */}
      {snapped ? (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 985,
            zIndex: 42,
            perspective: 1400,
          }}
        >
          {/* Previous Season Polaroids fanning out from behind */}
          {OLD_SEASONS.map((s) => {
            const p = popIn(t, s.delay, fps, { damping: 12, stiffness: 155 });
            if (p <= 0.01) return null;
            return (
              <div
                key={s.month}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: 780,
                  height: 980,
                  transform: `translate(-50%, -50%) translate(${s.side * 120 * p}px, ${45 * p}px) rotate(${s.rot * p}deg) scale(${0.86 * p})`,
                  opacity: clamp01(p * 1.4),
                  background: theme.paper,
                  borderRadius: 40,
                  border: `4px solid ${theme.border}`,
                  padding: 26,
                  boxShadow: '0 22px 48px rgba(45,35,20,0.18)',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    borderRadius: 24,
                    background: 'linear-gradient(155deg, #EBF5ED, #F5EBD4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <Img
                    src={asset(v2Asset('iso-island-full.png'))}
                    style={{ width: '88%', opacity: 0.45, filter: 'sepia(0.25)' }}
                  />
                </div>
                <div style={{ paddingTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 42, color: theme.inkSoft }}>{s.month}</span>
                  <span style={{ fontFamily, fontWeight: 700, fontSize: 36, color: theme.muted }}>{s.score}</span>
                </div>
              </div>
            );
          })}

          {/* Hero Front 11月 Polaroid Snapshot */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 820,
              height: 1010,
              transform: `translate(-50%, -50%) perspective(1400px) rotateY(${stackTilt * -4}deg) rotateZ(${stackTilt * -1.8}deg) scale(${cardScale})`,
              background: '#FFFDF8',
              borderRadius: 42,
              border: `5px solid ${theme.goldBorder}`,
              padding: '28px 28px 30px',
              boxShadow: '0 18px 0 rgba(136,86,17,0.18), 0 38px 75px rgba(45,35,20,0.26)',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            {/* Photo window */}
            <div
              style={{
                width: '100%',
                height: 675,
                borderRadius: 28,
                background: 'linear-gradient(175deg, #DCF2EC 0%, #F7F4E4 55%, #FAEDCF 100%)',
                border: `2.5px solid ${theme.border}`,
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Img
                src={asset(v2Asset('iso-island-full.png'))}
                style={{ width: '92%', height: '92%', objectFit: 'contain' }}
              />
              {/* Top-left gold ribbon */}
              <div
                style={{
                  position: 'absolute',
                  left: 22,
                  top: 22,
                  background: theme.goldFill,
                  border: `3px solid ${theme.goldBorder}`,
                  borderRadius: 999,
                  padding: '8px 24px',
                  fontFamily: fontCn,
                  fontWeight: 900,
                  fontSize: 30,
                  color: theme.onGold,
                }}
              >
                11月赛季 · 完美收官
              </div>
              <div
                style={{
                  position: 'absolute',
                  right: 22,
                  bottom: 22,
                  background: '#E3F4E8',
                  border: `3px solid ${theme.success}`,
                  borderRadius: 999,
                  padding: '6px 22px',
                  fontFamily: fontCn,
                  fontWeight: 800,
                  fontSize: 28,
                  color: theme.success,
                }}
              >
                预算达标 · 奖励 ×1.2 ✓
              </div>
            </div>

            {/* Bottom Polaroid Caption & Real Stats */}
            <div style={{ paddingTop: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {[
                { label: '校园建筑', val: '30', unit: '栋' },
                { label: '最高等级', val: 'Lv5', unit: '' },
                { label: '赛季成绩分', val: '775', unit: '' },
              ].map((st) => (
                <div key={st.label} style={{ textAlign: 'center', flex: 1 }}>
                  <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 28, color: theme.inkSoft }}>{st.label}</div>
                  <div style={{ fontFamily, fontWeight: 700, fontSize: 64, color: theme.gold, lineHeight: 1.08 }}>
                    {st.val}
                    <span style={{ fontFamily: fontCn, fontSize: 30, marginLeft: 4, color: theme.inkSoft }}>{st.unit}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Shutter Flash & Celebration Confetti */}
      {flash > 0 ? <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF', opacity: flash, zIndex: 98 }} /> : null}
      <ConfettiBurst x={540} y={880} t={t} hitAt={51.9} scale={1.1} />

      {/* Xiaohe popping in at bottom right */}
      <XiaoheActor
        t={t}
        fps={fps}
        src="xiaohe-reward.png"
        size={275}
        x={885}
        y={1685}
        start={52.35}
        end={56.1}
        from="right"
        hopAmp={15}
      />

      {/* Bottom concise badge */}
      {snapped ? (
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 1665,
            zIndex: 70,
            opacity: clamp01(popIn(t, 52.5, fps) * 1.5),
          }}
        >
          <StoryCard pad="16px 32px" radius={999}>
            <span style={{ fontFamily: fontCn, fontWeight: 800, fontSize: 34, color: theme.logoGreen }}>
              居民与青禾币跨赛季保留 ✨
            </span>
          </StoryCard>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
