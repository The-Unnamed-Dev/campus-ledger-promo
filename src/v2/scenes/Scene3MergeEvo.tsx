// Scene 3 (18.18 – 30.91s): 高能合成 · Lv5 进化秀
// Shot A (18.18–25.00s): 聚光旋转台视角 — 两栋 Lv1 食堂螺旋汇聚闪爆进化为华丽二层 Lv5「风味餐厅」！
// Shot B (25.00–30.91s): 3D 倾斜地标轮播秀 — 5 大满级精绘立体地标卡点连闪（11 种建筑 · 5 阶形态）！
import React from 'react';
import { AbsoluteFill, Easing, Img } from 'remotion';
import { asset } from '../../campus/art';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { ConfettiBurst, SparkleStar, SpinningCoin, SteamPlume } from '../Effects';
import { KineticTitle, StagePill, StoryCard, TapRipple, XiaoheActor } from '../InteractiveUI';
import { breathe, clamp01, impactShake, keys, popIn, ramp, sceneFade } from '../motion';
import { SCENES, v2Asset } from '../timeline';

const LANDMARKS = [
  { name: '风味餐厅', cat: '餐饮 · Lv5', img: 'b-canteen-lv5.png', color: '#D96B2B', start: 25.2, end: 26.45 },
  { name: '校园图书馆', cat: '学习 · Lv5', img: 'b-library-lv5.png', color: '#2F6C8F', start: 26.35, end: 27.6 },
  { name: '校园超市', cat: '购物 · Lv5', img: 'b-store-lv5.png', color: '#2B8A63', start: 27.5, end: 28.75 },
  { name: '综合体育馆', cat: '娱乐 · Lv5', img: 'b-court-lv5.png', color: '#C85C3A', start: 28.65, end: 29.75 },
  { name: '社团活动中心', cat: '生活 · Lv5', img: 'b-club-lv5.png', color: '#3F5D99', start: 29.65, end: 30.91 },
] as const;

const LEVEL_HITS = [21.82, 22.5, 23.18, 23.86] as const; // Lv2, Lv3, Lv4, Lv5

export const Scene3MergeEvo: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.merge;
  if (t < start - 0.15 || t > end + 0.3) return null;

  const env = sceneFade(t, start, end, 0.24, 0.26);

  // Shot A vs Shot B transition at 25.0s
  const shotA = t < 25.25;
  const shotAOut = 1 - ramp(t, 24.82, 0.35, Easing.in(Easing.cubic));
  const shotBIn = ramp(t, 24.95, 0.32);

  // Merge mechanics
  const pairIn = popIn(t, 18.55, fps, { damping: 11, stiffness: 180 });
  const btnIn = popIn(t, 19.65, fps);
  const btnPressed = t >= 20.62 && t < 20.88;
  const convergeK = ramp(t, 20.82, 1.0, Easing.in(Easing.cubic));
  const merged = t >= 21.82;

  // Before merge: two Lv1 Canteens spiral inward with rising excitement
  const spread = 250 * (1 - convergeK);
  const swirlY = Math.sin(convergeK * Math.PI) * 55;
  const mergeVibe = t > 20.82 && !merged ? Math.sin(t * 68) * 8 * convergeK : 0;

  // After merge: Grand Lv5 Restaurant pops huge with impact shake!
  const lv5Pop = popIn(t, 21.82, fps, { damping: 8, stiffness: 200, mass: 0.75 });
  const shake = impactShake(t, 21.82, 16, 0.34);
  const currentLv = 1 + LEVEL_HITS.filter((at) => t >= at).length;

  // Rotating sun-ray spotlight wheel behind pedestal
  const wheelRot = t * 18;

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <Backdrop t={t} mood="stage" sunbeams={0.85} petals={0.5} clouds={0.5} />

      {/* Rotating Radial Golden Spotlight Cone */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 930,
          width: 1500,
          height: 1500,
          transform: `translate(-50%, -50%) rotate(${wheelRot}deg)`,
          opacity: merged ? 0.58 : 0.34,
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,222,125,0.42) 0deg 14deg, rgba(255,222,125,0) 14deg 30deg)',
          borderRadius: '50%',
          filter: 'blur(6px)',
          pointerEvents: 'none',
          zIndex: 8,
        }}
      />

      {/* ================= SHOT A: MERGE EVOLUTION STAGE ================= */}
      {shotA ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: shotAOut,
            transform: `translate(${shake.x}px, ${shake.y}px)`,
          }}
        >
          <StagePill
            t={t}
            fps={fps}
            start={18.35}
            end={24.8}
            text={merged ? '✦ 合成大成功 · 华丽进化 ✦' : '同款同级 · 两栋合一'}
            y={145}
            tone={merged ? 'gold' : 'green'}
          />
          <KineticTitle
            t={t}
            fps={fps}
            start={18.5}
            end={21.5}
            title="同款合成 · 越合越高"
            subtitle="两栋 Lv1 食堂窗口，合体升阶"
            y={285}
            size={80}
            accent={theme.ink}
            plate
          />
          <KineticTitle
            t={t}
            fps={fps}
            start={21.9}
            end={24.8}
            title="进化！Lv5 风味餐厅"
            subtitle="二层露台 · 华灯绽放 · 产币翻倍"
            y={285}
            size={78}
            accent={theme.logoGreen}
            plate
          />

          {/* 3D Isometric Spotlight Pedestal Disk */}
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: 1120,
              width: 780,
              height: 290,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, #FFFBF0 0%, #EFE2C1 68%, #D6BE8E 100%)',
              border: `6px solid ${theme.goldBorder}`,
              boxShadow: '0 26px 0 #BA9E6B, 0 48px 80px rgba(96,65,20,0.22)',
              zIndex: 18,
            }}
          />

          {/* Pre-Merge: Twin Lv1 Canteens with Gold & Emerald Resonance Rings */}
          {!merged ? (
            <>
              {[
                { side: -1, badge: 'Lv1 原地升级', color: theme.goldBorder, bg: theme.goldFill, fg: theme.onGold },
                { side: 1, badge: 'Lv1 参与合成', color: theme.success, bg: '#DDF2E4', fg: theme.success },
              ].map((item) => {
                const bx = 540 + item.side * spread + mergeVibe;
                const by = 960 - item.side * swirlY + breathe(t, 2.4, 8, item.side);
                return (
                  <div
                    key={item.side}
                    style={{
                      position: 'absolute',
                      left: bx,
                      top: by,
                      width: 440,
                      height: 440,
                      zIndex: 32,
                      opacity: clamp01(pairIn * 1.5),
                      transform: `translate(-50%, -50%) scale(${(0.7 + 0.3 * pairIn) * (1 - convergeK * 0.25)}) rotate(${item.side * convergeK * 18}deg)`,
                      filter: `drop-shadow(0 20px 26px rgba(56,42,21,0.2))${convergeK > 0.2 ? ` drop-shadow(0 0 ${40 * convergeK}px rgba(255,215,90,0.95))` : ''}`,
                    }}
                  >
                    {/* Glowing ring underneath each canteen */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '8%',
                        bottom: '3%',
                        width: '84%',
                        height: '30%',
                        borderRadius: '50%',
                        border: `6px solid ${item.color}`,
                        background: `${item.color}24`,
                        transform: `scale(${1 + Math.sin(t * 7) * 0.05})`,
                        zIndex: 0,
                      }}
                    />
                    <Img
                      src={asset(v2Asset('b-canteen-lv1.png'))}
                      style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                    {/* Tag */}
                    <div
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: -12,
                        transform: 'translateX(-50%)',
                        background: item.bg,
                        border: `3px solid ${item.color}`,
                        borderRadius: 999,
                        padding: '6px 20px',
                        fontFamily: fontCn,
                        fontWeight: 900,
                        fontSize: 28,
                        color: item.fg,
                        whiteSpace: 'nowrap',
                        opacity: 1 - convergeK,
                      }}
                    >
                      {item.badge}
                    </div>
                  </div>
                );
              })}

              {/* Center "+" / energy fusion orb */}
              <div
                style={{
                  position: 'absolute',
                  left: 540,
                  top: 950,
                  width: 92 + convergeK * 110,
                  height: 92 + convergeK * 110,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, #FFFDF0, ${theme.yellow})`,
                  border: `5px solid ${theme.goldBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily,
                  fontWeight: 700,
                  fontSize: 56,
                  color: theme.onGold,
                  transform: `translate(-50%, -50%) scale(${pairIn}) rotate(${convergeK * 180}deg)`,
                  boxShadow: `0 0 ${30 + convergeK * 90}px rgba(255,210,80,0.9)`,
                  zIndex: 38,
                }}
              >
                +
              </div>

              {/* Interactive Merge CTA Button */}
              <div
                style={{
                  position: 'absolute',
                  left: 540,
                  top: 1470,
                  zIndex: 55,
                  opacity: clamp01(btnIn * 1.6) * (1 - convergeK),
                  transform: `translate(-50%, -50%) scale(${(0.8 + 0.2 * btnIn) * (btnPressed ? 0.93 : 1)})`,
                }}
              >
                <div
                  style={{
                    background: btnPressed ? theme.success : theme.teal,
                    border: `4.5px solid ${btnPressed ? '#15442B' : '#2A7680'}`,
                    borderRadius: 999,
                    padding: '22px 54px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    boxShadow: '0 12px 0 rgba(42,118,128,0.34)',
                  }}
                >
                  <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 44, color: '#FFFFFF' }}>
                    {btnPressed ? '合成中...' : '合成升级'}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      background: 'rgba(255,253,246,0.95)',
                      borderRadius: 999,
                      padding: '6px 18px',
                    }}
                  >
                    <SpinningCoin size={34} t={t} />
                    <span style={{ fontFamily, fontWeight: 700, fontSize: 34, color: theme.gold }}>50</span>
                  </span>
                </div>
              </div>

              <TapRipple t={t} tapAt={20.68} x={540} y={1470} fromX={680} fromY={1630} />
            </>
          ) : null}

          {/* Post-Merge: EXPLOSIVE Lv5 GRAND FLAVOR RESTAURANT! */}
          <ConfettiBurst x={540} y={920} t={t} hitAt={21.82} scale={1.35} />
          {merged ? (
            <>
              <div
                style={{
                  position: 'absolute',
                  left: 540,
                  top: 865 + breathe(t, 3.0, 9),
                  width: 720,
                  height: 760,
                  zIndex: 42,
                  transform: `translate(-50%, -50%) scale(${0.45 + 0.55 * lv5Pop})`,
                  filter: 'drop-shadow(0 30px 44px rgba(84,52,14,0.28))',
                }}
              >
                <Img
                  src={asset(v2Asset('b-canteen-lv5.png'))}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
                <SteamPlume x={365} y={85} t={t} scale={1.15} />
              </div>

              <SparkleStar x={210} y={660} size={74} rotate={t * 85} />
              <SparkleStar x={870} y={700} size={64} color="#52AEB8" rotate={-t * 95} />
              <SparkleStar x={845} y={1080} size={50} rotate={t * 60} />

              {/* 5-Stage Evolution Ladder Lighting Up in Domino Rhythm */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 1425,
                  width: 1080,
                  display: 'flex',
                  justifyContent: 'center',
                  gap: 16,
                  zIndex: 60,
                }}
              >
                {[1, 2, 3, 4, 5].map((lv) => {
                  const lit = lv <= currentLv;
                  const hitAt = lv === 1 ? 21.82 : LEVEL_HITS[lv - 2];
                  const bump = lit ? 1 - clamp01((t - hitAt) / 0.35) : 0;
                  return (
                    <div
                      key={lv}
                      style={{
                        width: 168,
                        height: 108,
                        borderRadius: 28,
                        background: lit ? theme.goldFill : theme.paper,
                        border: `4px solid ${lit ? theme.goldBorder : theme.border}`,
                        boxShadow: lit ? '0 10px 0 rgba(136,86,17,0.24), 0 0 22px rgba(245,195,78,0.65)' : '0 6px 0 rgba(56,42,21,0.1)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: `scale(${1 + bump * 0.2})`,
                        boxSizing: 'border-box',
                      }}
                    >
                      <span style={{ fontFamily, fontWeight: 700, fontSize: 42, color: lit ? theme.onGold : theme.muted }}>
                        Lv{lv}
                      </span>
                      <span style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 20, color: lit ? theme.gold : theme.border }}>
                        {lv === 5 ? '满级地标' : `×${lv} 产率`}
                      </span>
                    </div>
                  );
                })}
              </div>

              <XiaoheActor
                t={t}
                fps={fps}
                src="xiaohe-reward.png"
                size={270}
                x={895}
                y={1690}
                start={22.05}
                end={24.85}
                from="right"
                hopAmp={16}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {/* ================= SHOT B: 3D LANDMARK PARADE CAROUSEL ================= */}
      {t >= 24.9 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: shotBIn }}>
          <StagePill t={t} fps={fps} start={25.05} end={30.6} text="11 种校园建筑 · 5 阶形态进化" y={145} tone="teal" />
          <KineticTitle
            t={t}
            fps={fps}
            start={25.15}
            end={30.6}
            title="打造你的满级地标群"
            subtitle="每一类消费，都能合成震撼地标"
            y={285}
            size={78}
            accent={theme.logoGreen}
            plate
          />

          {/* 3D Tilted Showcase Cards Cycling Rapidly on Beat */}
          {LANDMARKS.map((lm, idx) => {
            if (t < lm.start - 0.1 || t > lm.end + 0.2) return null;
            const enter = popIn(t, lm.start, fps, { damping: 11, stiffness: 220, mass: 0.65 });
            const exit = ramp(t, lm.end - 0.18, 0.24, Easing.in(Easing.cubic));
            const slideX = (1 - enter) * 460 - exit * 520;
            const rotY = (1 - enter) * 26 - exit * 28 + Math.sin(t * 2.5) * 4;
            const alpha = clamp01(enter * 1.8) * (1 - exit);

            return (
              <div
                key={lm.name}
                style={{
                  position: 'absolute',
                  left: 540 + slideX,
                  top: 985,
                  width: 820,
                  height: 980,
                  zIndex: 45 + idx,
                  opacity: alpha,
                  perspective: 1400,
                  transform: `translate(-50%, -50%) perspective(1400px) rotateY(${rotY}deg) scale(${0.86 + 0.14 * enter})`,
                }}
              >
                <StoryCard
                  pad={36}
                  radius={52}
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'linear-gradient(180deg, #FFFDF7 0%, #FAF0D8 100%)',
                    border: `5px solid ${lm.color}`,
                  }}
                >
                  {/* Top Category Badge */}
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      background: lm.color,
                      color: '#FFFFFF',
                      borderRadius: 999,
                      padding: '10px 28px',
                      fontFamily: fontCn,
                      fontWeight: 800,
                      fontSize: 32,
                    }}
                  >
                    {lm.cat}
                  </div>

                  {/* Hero Isometric Lv5 Building */}
                  <div
                    style={{
                      width: 650,
                      height: 640,
                      transform: `translateY(${breathe(t, 2.2, 8, idx)}px) scale(${0.92 + 0.08 * enter})`,
                      filter: 'drop-shadow(0 28px 34px rgba(56,42,21,0.22))',
                    }}
                  >
                    <Img
                      src={asset(v2Asset(lm.img))}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                    />
                  </div>

                  {/* Building Name + 5 Gold Stars */}
                  <div style={{ textAlign: 'center', paddingBottom: 8 }}>
                    <div style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 64, color: theme.ink }}>{lm.name}</div>
                    <div style={{ marginTop: 8, fontSize: 40, letterSpacing: 10, color: theme.yellow }}>★★★★★</div>
                  </div>
                </StoryCard>
              </div>
            );
          })}

          {/* Bottom 5-dot Carousel Indicator + Xiaohe */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 1585,
              width: 1080,
              display: 'flex',
              justifyContent: 'center',
              gap: 18,
              zIndex: 65,
            }}
          >
            {LANDMARKS.map((lm) => {
              const active = t >= lm.start && t <= lm.end;
              return (
                <div
                  key={lm.name}
                  style={{
                    width: active ? 68 : 22,
                    height: 22,
                    borderRadius: 999,
                    background: active ? theme.logoGreen : theme.border,
                  }}
                />
              );
            })}
          </div>

          <XiaoheActor
            t={t}
            fps={fps}
            src="xiaohe-import-success.png"
            size={280}
            x={890}
            y={1700}
            start={25.3}
            end={30.65}
            from="bottom"
            hopAmp={14}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
