// Scene 2 (7.27 – 18.18s): 记账盖楼 · 每日五栋连击
// 镜头俯冲切入 2.5D 立体浮空岛：特写食堂落地冒烟 + 小禾点赞 → 甩镜拉远，4 笔账卡点连击砸落全岛！
import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { Receipt, RECEIPTS } from '../../components/Receipt';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { ConfettiBurst } from '../Effects';
import { KineticTitle, SpeechBubble, StoryCard, XiaoheActor } from '../InteractiveUI';
import { IsoIslandStage, ISO_PLOTS, ISO_STAGE, type IsoBuildingSpec } from '../IsoIsland';
import { arcPoint, clamp01, impactShake, keys, popIn, ramp, sceneFade } from '../motion';
import { SCENES } from '../timeline';

const BUILDINGS: readonly IsoBuildingSpec[] = [
  { plot: 0, image: 'b-canteen-lv1.png', hitAt: 8.18, label: '食堂窗口', sub: '餐饮 ¥5', tone: 'gold', steam: true, scaleBoost: 1.05 },
  { plot: 3, image: 'b-bike-lv1.png', hitAt: 12.73, label: '单车棚', sub: '交通 ¥3', tone: 'teal', scaleBoost: 1.02 },
  { plot: 1, image: 'b-library-lv5.png', hitAt: 13.64, label: '校园书店', sub: '学习 ¥1.2', tone: 'green', scaleBoost: 0.98 },
  { plot: 4, image: 'b-store-lv5.png', hitAt: 14.55, label: '小卖部', sub: '购物 ¥12.5', tone: 'gold', scaleBoost: 0.96 },
  { plot: 2, image: 'b-work-lv1.png', hitAt: 15.45, label: '助学岗', sub: '兼职 +¥80', tone: 'green', scaleBoost: 0.96 },
];

const RECEIPT_FLIGHTS = [
  { idx: 0, plot: 0, t0: 7.42, t1: 8.18, from: { x: 760, y: -160 } },
  { idx: 1, plot: 3, t0: 12.15, t1: 12.73, from: { x: 960, y: -140 } },
  { idx: 2, plot: 1, t0: 13.06, t1: 13.64, from: { x: 720, y: -140 } },
  { idx: 3, plot: 4, t0: 13.97, t1: 14.55, from: { x: 540, y: -140 } },
  { idx: 4, plot: 2, t0: 14.87, t1: 15.45, from: { x: 140, y: -140 } },
];

export const Scene2BuildCombo: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.build;
  if (t < start - 0.15 || t > end + 0.3) return null;

  const env = sceneFade(t, start, end, 0.25, 0.26);

  // Dynamic Multi-Angle 3D Camera Choreography:
  // 1) Swoop tight onto Back-Left Plot 0 (Canteen close-up with oblique 3D pitch!)
  // 2) Whip pull-back & yaw swing to frame the whole 5-plot floating island for the beat-synced combo!
  const camScale = keys(t, [
    [7.27, 1.48],
    [8.2, 1.68],
    [11.6, 1.62],
    [12.35, 1.04],
    [15.6, 1.07],
    [17.6, 1.12],
    [18.18, 1.2],
  ]);
  const camX = keys(t, [
    [7.27, 165],
    [8.2, 195],
    [11.6, 180],
    [12.35, 0],
    [14.2, -16],
    [16.0, 12],
    [18.18, 0],
  ]);
  const camY = keys(t, [
    [7.27, 125],
    [8.2, 145],
    [11.6, 130],
    [12.35, 20],
    [16.0, 0],
    [18.18, -10],
  ]);
  const camRotX = keys(t, [[7.27, 11], [8.5, 6], [11.8, 5], [12.5, 9], [16.4, 3], [18.18, 0]]);
  const camRotY = keys(t, [[7.27, -7], [9.5, -3], [12.4, 7], [14.5, -5], [16.5, 2], [18.18, 0]]);
  const camRotZ = keys(t, [[7.27, -2.5], [8.5, -1], [12.4, 1.8], [15.5, -1], [18.18, 0]]);

  // Sum micro-shakes from every building landing impact!
  const shake = BUILDINGS.reduce(
    (acc, b) => {
      const s = impactShake(t, b.hitAt, b.plot === 0 ? 14 : 10, 0.25);
      return { x: acc.x + s.x, y: acc.y + s.y };
    },
    { x: 0, y: 0 },
  );

  // Convert island-stage coordinates into approximate screen coords for flying receipts
  const islandCenterScreen = { x: 540 + camX, y: 985 + camY };
  const plotToScreen = (plotIdx: number) => {
    const p = ISO_PLOTS[plotIdx];
    return {
      x: islandCenterScreen.x + (p.x - ISO_STAGE.width / 2) * camScale,
      y: islandCenterScreen.y + (p.y - ISO_STAGE.height / 2 - 70) * camScale,
    };
  };

  // Daily 5/5 counter
  const builtCount = BUILDINGS.filter((b) => t >= b.hitAt).length;
  const counterIn = popIn(t, 11.95, fps);
  const counterOut = 1 - ramp(t, 17.7, 0.35);
  const lastBump = BUILDINGS.reduce(
    (max, b) => Math.max(max, t >= b.hitAt ? 1 - clamp01((t - b.hitAt) / 0.32) : 0),
    0,
  );

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <Backdrop t={t} mood="sunny" sunbeams={0.78} petals={0.75} clouds={0.9} />

      {/* 3D Camera Rig containing our dynamic Floating Isometric Campus Island */}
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
            transform: `translate3d(${camX + shake.x}px, ${camY + 25 + shake.y}px, 0) rotateX(${camRotX}deg) rotateY(${camRotY}deg) rotateZ(${camRotZ}deg) scale(${camScale})`,
            transformStyle: 'preserve-3d',
          }}
        >
          <IsoIslandStage
            t={t}
            fps={fps}
            variant="base"
            buildings={BUILDINGS}
            showWalkers={t >= 12.6}
            walkerScale={0.6}
            floatAmp={8}
            labelFadeAfter={3.4}
          />
        </div>
      </div>

      {/* Parabolic Flying Receipts hitting each plot on the exact beat! */}
      {RECEIPT_FLIGHTS.map((f) => {
        if (t < f.t0 || t > f.t1 + 0.04) return null;
        const k = ramp(t, f.t0, f.t1 - f.t0, Easing.in(Easing.cubic));
        const pos = arcPoint(f.from, plotToScreen(f.plot), k, 120);
        const fade = 1 - ramp(t, f.t1 - 0.1, 0.1);
        return (
          <div
            key={f.idx}
            style={{
              position: 'absolute',
              left: pos.x,
              top: pos.y,
              zIndex: 70,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <Receipt
              data={RECEIPTS[f.idx]}
              width={250}
              scale={1.0 - 0.45 * k}
              rotate={(f.idx % 2 === 0 ? -16 : 16) * (1 - k)}
              opacity={fade}
              glow={k}
            />
          </div>
        );
      })}

      {/* Shot A Titles & Xiaohe */}
      <KineticTitle
        t={t}
        fps={fps}
        start={8.35}
        end={11.7}
        title="一笔账 · 一栋楼"
        subtitle="不同消费分类，解锁专属校园建筑"
        y={250}
        size={84}
        accent={theme.logoGreen}
        plate
      />
      <XiaoheActor
        t={t}
        fps={fps}
        src="xiaohe-reward.png"
        size={310}
        x={205}
        y={1625}
        start={9.15}
        end={11.8}
        from="left"
        hopAmp={14}
      />
      <SpeechBubble
        t={t}
        fps={fps}
        start={9.42}
        end={11.75}
        x={380}
        y={1540}
        width={610}
        text="早餐入账！热腾腾的食堂开张啦～"
      />

      {/* Shot B: Top Daily 5/5 Combo HUD */}
      {t >= 11.9 ? (
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 155,
            zIndex: 86,
            opacity: clamp01(counterIn * 1.6) * counterOut,
            transform: `translate(-50%, -50%) scale(${(0.75 + 0.25 * counterIn) * (1 + 0.12 * lastBump)})`,
          }}
        >
          <StoryCard pad="16px 34px" radius={999} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 34, color: theme.ink }}>今日建造</span>
            <span style={{ display: 'flex', gap: 12 }}>
              {[1, 2, 3, 4, 5].map((n) => {
                const lit = n <= builtCount;
                return (
                  <span
                    key={n}
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      background: lit ? theme.goldFill : theme.paperMuted,
                      border: `3.5px solid ${lit ? theme.goldBorder : theme.border}`,
                      boxShadow: lit ? '0 0 12px rgba(242,207,121,0.85)' : 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                );
              })}
            </span>
            <span style={{ fontFamily, fontWeight: 700, fontSize: 44, color: theme.gold }}>{builtCount}/5</span>
          </StoryCard>
        </div>
      ) : null}

      <KineticTitle
        t={t}
        fps={fps}
        start={12.45}
        end={17.75}
        title="每日 5 笔 · 空岛瞬间热闹"
        subtitle="餐饮 / 交通 / 学习 / 购物 / 兼职全联动"
        y={318}
        size={74}
        accent={theme.ink}
        plate
      />

      {/* Combo 5/5 Celebration Confetti & Xiaohe */}
      <ConfettiBurst x={540} y={960} t={t} hitAt={16.36} scale={1.1} />
      <XiaoheActor
        t={t}
        fps={fps}
        src="xiaohe-import-success.png"
        size={305}
        x={210}
        y={1625}
        start={16.0}
        end={17.8}
        from="bottom"
        hopAmp={16}
      />
      <SpeechBubble
        t={t}
        fps={fps}
        start={16.25}
        end={17.75}
        x={385}
        y={1545}
        width={600}
        text="5 栋满格！空岛秒变活力校园！"
      />
    </AbsoluteFill>
  );
};
