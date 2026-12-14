// Scene 4 (30.91 – 40.00s): 同学打工 · 校园自动产币
// 低视角街头景深运镜（前景花叶虚化）→ 3D 同学档案卡一键「邀请入住」飞入餐厅 → 立体青禾币喷泉涌入金库！
import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { CitizenPortrait } from '../../campus/Walker';
import { KIDS } from '../../campus/walkers';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { ConfettiBurst, SpinningCoin } from '../Effects';
import { KineticTitle, SpeechBubble, StagePill, StoryCard, TapRipple, XiaoheActor } from '../InteractiveUI';
import { IsoIslandStage, ISO_STAGE } from '../IsoIsland';
import { arcPoint, clamp01, keys, popIn, ramp, sceneFade } from '../motion';
import { SCENES } from '../timeline';

const ABILITIES = [
  { name: '厨艺', score: 5, highlight: true },
  { name: '社交', score: 4, highlight: false },
  { name: '学识', score: 3, highlight: false },
  { name: '动手', score: 4, highlight: false },
];

/** Rooftop origin positions on iso-island-full.png (normalized to 1000x758 stage) */
const COIN_WAVES = [
  { at: 35.45, from: { x: 215, y: 245 }, gain: 18, label: '+18' }, // Canteen
  { at: 36.14, from: { x: 390, y: 155 }, gain: 24, label: '+24' }, // Library
  { at: 36.82, from: { x: 800, y: 360 }, gain: 20, label: '+20' }, // Supermart
  { at: 37.5, from: { x: 280, y: 405 }, gain: 26, label: '+26' }, // Club
  { at: 38.18, from: { x: 830, y: 215 }, gain: 30, label: '+30' }, // Dorm
  { at: 38.86, from: { x: 660, y: 230 }, gain: 32, label: '+32' }, // Basketball Court
];

export const Scene4Citizens: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.citizens;
  if (t < start - 0.15 || t > end + 0.3) return null;

  const env = sceneFade(t, start, end, 0.25, 0.26);

  // Street-level immersive parallax camera: zooms close into bustling plaza -> pulls slightly back for coin rush
  const camScale = keys(t, [
    [30.91, 1.48],
    [34.2, 1.42],
    [35.4, 1.15],
    [39.4, 1.08],
    [40.0, 1.06],
  ]);
  const camX = keys(t, [[30.91, 95], [34.5, 65], [36.0, 0], [40.0, -10]]);
  const camY = keys(t, [[30.91, 60], [34.5, 40], [36.0, -25], [40.0, -35]]);
  const camRotX = keys(t, [[30.91, 12], [35.0, 8], [39.5, 4]]);
  const camRotY = keys(t, [[30.91, -7], [35.5, 5], [39.5, -3]]);

  // Resident Card interactive invite
  const cardIn = popIn(t, 31.35, fps, { damping: 12, stiffness: 185 });
  const invited = t >= 33.41;
  const flyK = ramp(t, 33.68, 0.72, Easing.in(Easing.cubic));
  const cardX = 540 + (345 - 540) * flyK;
  const cardY = 1130 + (820 - 1130) * flyK;
  const cardAlpha = clamp01(cardIn * 1.6) * (1 - ramp(t, 34.15, 0.28));

  // Vault HUD & Coin counter
  const vaultPos = { x: 640, y: 1555 };
  const totalCoins = 120 + COIN_WAVES.reduce((sum, w) => sum + (t >= w.at ? w.gain : 0), 0);
  const vaultBump = COIN_WAVES.reduce((m, w) => Math.max(m, t >= w.at ? 1 - clamp01((t - w.at) / 0.28) : 0), 0);
  const vaultIn = popIn(t, 34.7, fps);

  const stageToScreen = (p: { x: number; y: number }) => ({
    x: 540 + camX + (p.x - ISO_STAGE.width / 2) * camScale,
    y: 960 + camY + (p.y - ISO_STAGE.height / 2) * camScale,
  });

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <Backdrop t={t} mood="sunny" sunbeams={0.7} petals={0.85} clouds={0.8} bokehLeaves={0.92} />

      {/* 3D Low-Angle Bustling Campus Island */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          perspective: 1400,
          zIndex: 24,
        }}
      >
        <div
          style={{
            transform: `translate3d(${camX}px, ${camY}px, 0) rotateX(${camRotX}deg) rotateY(${camRotY}deg) scale(${camScale})`,
            transformStyle: 'preserve-3d',
          }}
        >
          <IsoIslandStage
            t={t}
            fps={fps}
            variant="full"
            showWalkers
            walkerScale={0.54}
            floatAmp={7}
          />
        </div>
      </div>

      {/* Top Pills & Titles */}
      <StagePill t={t} fps={fps} start={31.05} end={39.6} text="连续记账 7 天 · 同学慕名来访" y={142} tone="gold" />
      <KineticTitle
        t={t}
        fps={fps}
        start={31.2}
        end={34.4}
        title="邀请同学 · 匹配岗位"
        subtitle="30+ 位性格各异的校园伙伴"
        y={280}
        size={80}
        accent={theme.ink}
        plate
      />
      <KineticTitle
        t={t}
        fps={fps}
        start={34.85}
        end={39.6}
        title="同学打工 · 自动产币"
        subtitle="离线也在源源不断收获青禾币"
        y={280}
        size={80}
        accent={theme.logoGreen}
        plate
      />

      {/* 3D Tilted Interactive Citizen Profile Card */}
      {t >= 31.25 && t <= 34.5 ? (
        <div
          style={{
            position: 'absolute',
            left: cardX,
            top: cardY,
            width: 800,
            zIndex: 66,
            opacity: cardAlpha,
            transform: `translate(-50%, -50%) perspective(1200px) rotateY(${(1 - cardIn) * -18 + flyK * 14}deg) translateY(${(1 - cardIn) * 110}px) scale(${(0.84 + 0.16 * cardIn) * (1 - 0.72 * flyK)})`,
          }}
        >
          <StoryCard pad={32} radius={46}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
              <div
                style={{
                  width: 185,
                  height: 185,
                  borderRadius: 36,
                  background: theme.budgetPanel,
                  border: `3.5px solid ${theme.goldBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <CitizenPortrait kid={KIDS.orange} size={168} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 52, color: theme.ink }}>林小满</span>
                  <span
                    style={{
                      background: '#E3F4E8',
                      border: `2.5px solid ${theme.success}`,
                      color: theme.success,
                      borderRadius: 999,
                      padding: '4px 16px',
                      fontFamily: fontCn,
                      fontWeight: 800,
                      fontSize: 24,
                    }}
                  >
                    厨艺达人 ×1.5
                  </span>
                </div>
                <div style={{ marginTop: 8, fontFamily: fontCn, fontWeight: 600, fontSize: 30, color: theme.inkSoft }}>
                  热心肠 · 爱研发食堂新品
                </div>
                <div style={{ marginTop: 8, fontFamily: fontCn, fontWeight: 800, fontSize: 28, color: theme.gold }}>
                  最爱岗位：风味餐厅
                </div>
              </div>
            </div>

            {/* Ability bars */}
            <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {ABILITIES.map((ab) => (
                <div key={ab.name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ width: 84, fontFamily: fontCn, fontWeight: 700, fontSize: 28, color: theme.inkSoft }}>
                    {ab.name}
                  </span>
                  <div style={{ display: 'flex', gap: 8, flex: 1 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        style={{
                          flex: 1,
                          height: 22,
                          borderRadius: 8,
                          background:
                            n <= ab.score ? (ab.highlight ? theme.goldFill : theme.success) : theme.paperMuted,
                          border: `2px solid ${
                            n <= ab.score ? (ab.highlight ? theme.goldBorder : '#16452C') : theme.border
                          }`,
                          boxSizing: 'border-box',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ width: 64, textAlign: 'right', fontFamily, fontWeight: 700, fontSize: 28, color: theme.ink }}>
                    {ab.score}/5
                  </span>
                </div>
              ))}
            </div>

            {/* Interactive Invite CTA */}
            <div
              style={{
                marginTop: 26,
                height: 92,
                borderRadius: 999,
                background: invited ? theme.success : theme.teal,
                border: `4px solid ${invited ? '#16452C' : '#2E7E87'}`,
                boxShadow: '0 8px 0 rgba(46,126,135,0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: fontCn,
                fontWeight: 900,
                fontSize: 40,
                color: '#FFFFFF',
                transform: `scale(${invited && t < 33.62 ? 0.95 : 1})`,
              }}
            >
              {invited ? '已入驻风味餐厅 ✓' : '免费邀请入住'}
            </div>
          </StoryCard>
        </div>
      ) : null}

      <TapRipple t={t} tapAt={33.41} x={540} y={1360} fromX={680} fromY={1520} />
      <ConfettiBurst x={345} y={820} t={t} hitAt={34.35} scale={0.85} />

      {/* 3D Spinning Coin Fountains flying from buildings into the Golden Vault! */}
      {COIN_WAVES.map((w, idx) => {
        const origin = stageToScreen(w.from);
        const flyDur = 0.72;
        const t0 = w.at - flyDur;
        const showPopup = t >= t0 + 0.08 && t <= t0 + 0.95;
        const popK = clamp01((t - (t0 + 0.08)) / 0.87);

        return (
          <React.Fragment key={idx}>
            {/* Floating +18 / +24 burst above building */}
            {showPopup ? (
              <div
                style={{
                  position: 'absolute',
                  left: origin.x,
                  top: origin.y - 20 - popK * 75,
                  zIndex: 78,
                  opacity: Math.sin(popK * Math.PI),
                  transform: 'translate(-50%, -50%)',
                  fontFamily,
                  fontWeight: 700,
                  fontSize: 44,
                  color: theme.gold,
                  textShadow: '0 4px 0 #FFFDF6, 0 0 12px rgba(255,253,246,0.95)',
                  pointerEvents: 'none',
                }}
              >
                {w.label}
              </div>
            ) : null}

            {/* Trio of staggered spinning gold coins arcing to vault */}
            {[0, 0.08, 0.16].map((lag, j) => {
              const s0 = t0 + lag;
              const s1 = w.at + lag;
              if (t < s0 || t > s1) return null;
              const k = ramp(t, s0, s1 - s0, Easing.inOut(Easing.cubic));
              const pt = arcPoint(origin, vaultPos, k, 210 + j * 35);
              return (
                <div
                  key={j}
                  style={{
                    position: 'absolute',
                    left: pt.x,
                    top: pt.y,
                    zIndex: 76,
                    transform: `translate(-50%, -50%) scale(${0.7 + 0.35 * Math.sin(Math.PI * k)})`,
                  }}
                >
                  <SpinningCoin size={64} t={t} phase={idx * 0.7 + j * 0.4} />
                </div>
              );
            })}
          </React.Fragment>
        );
      })}

      {/* Golden Vault Counter Pill */}
      {t >= 34.6 ? (
        <div
          style={{
            position: 'absolute',
            left: vaultPos.x,
            top: vaultPos.y,
            zIndex: 82,
            opacity: clamp01(vaultIn * 1.6),
            transform: `translate(-50%, -50%) scale(${(0.75 + 0.25 * vaultIn) * (1 + 0.12 * vaultBump)})`,
          }}
        >
          <StoryCard pad="20px 40px" radius={999} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <SpinningCoin size={68} t={t} />
            <div>
              <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 26, color: theme.inkSoft }}>校园金库</div>
              <div style={{ fontFamily, fontWeight: 700, fontSize: 58, color: theme.gold, lineHeight: 1.0, minWidth: 135 }}>
                {totalCoins}
              </div>
            </div>
            <div
              style={{
                background: '#E3F4E8',
                border: `2.5px solid ${theme.success}`,
                borderRadius: 999,
                padding: '6px 18px',
                fontFamily: fontCn,
                fontWeight: 800,
                fontSize: 24,
                color: theme.success,
                whiteSpace: 'nowrap',
              }}
            >
              +160/时
            </div>
          </StoryCard>
        </div>
      ) : null}

      {/* Key-Hopping Xiaohe cheering beside the vault! */}
      <XiaoheActor
        t={t}
        fps={fps}
        src="login-b-key-hop.png"
        size={330}
        x={220}
        y={1590}
        start={34.9}
        end={39.7}
        from="left"
        hopAmp={20}
        tiltDeg={6}
      />
      <SpeechBubble
        t={t}
        fps={fps}
        start={35.3}
        end={39.65}
        x={380}
        y={1685}
        width={620}
        text="金库满仓！还能兑换小禾 AI 积分～"
      />
    </AbsoluteFill>
  );
};
