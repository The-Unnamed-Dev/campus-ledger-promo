// Scene 8 (70.91 – 78.20s): 品牌终章 Outro（课程答辩 / 路演展示风格，不带应用商店按钮）
// 无字精致浮空主岛 (hero-splash-island.png) + 欢呼小禾 + 中文主标「青禾记账」+ 副标 CampusLedger + 品牌口号！
import React from 'react';
import { AbsoluteFill, Easing, Img } from 'remotion';
import { asset } from '../../campus/art';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { ConfettiBurst, SparkleStar } from '../Effects';
import { XiaoheActor } from '../InteractiveUI';
import { breathe, clamp01, popIn, ramp } from '../motion';
import { SCENES, v2Asset } from '../timeline';

const FEATURES = [
  { text: '记账盖楼', color: theme.logoGreen, bg: '#E3F4E8' },
  { text: '合成进化', color: theme.gold, bg: theme.budgetPanel },
  { text: '同学打工', color: '#2B7D86', bg: '#E2F4F5' },
  { text: 'AI 小禾助手', color: '#8A5226', bg: '#FBECE0' },
];

export const Scene8Outro: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.outro;
  if (t < start - 0.15) return null;

  const enter = ramp(t, start, 0.45, Easing.out(Easing.cubic));
  const fadeOut = 1 - ramp(t, end - 0.9, 0.9, Easing.in(Easing.cubic));

  const islandPop = popIn(t, start + 0.15, fps, { damping: 11, stiffness: 145, mass: 0.9 });
  const titlePop = popIn(t, 72.27, fps, { damping: 10, stiffness: 185, mass: 0.72 });
  const subPop = popIn(t, 72.65, fps, { damping: 12, stiffness: 175 });
  const sloganIn = ramp(t, 73.15, 0.55, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill style={{ opacity: enter * fadeOut }}>
      <Backdrop t={t} mood="cream" sunbeams={0.78} petals={0.85} clouds={0.85} />

      {/* Warm sunlit radial glow behind the floating hero island */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 640,
          width: 960,
          height: 960,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,244,200,0.9) 0%, rgba(235,246,232,0.52) 48%, rgba(246,241,232,0) 74%)',
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
        }}
      />

      {/* Cleanly extracted text-free Hero Floating Campus Island with reading Xiaohe */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 635 + breathe(t, 3.8, 12) + (1 - islandPop) * 90,
          width: 780,
          height: 820,
          zIndex: 25,
          opacity: clamp01(islandPop * 1.5),
          transform: `translate(-50%, -50%) scale(${0.78 + 0.22 * islandPop})`,
          filter: 'drop-shadow(0 36px 46px rgba(45,62,48,0.18))',
        }}
      >
        <Img
          src={asset(v2Asset('hero-splash-island.png'))}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      </div>

      {/* Orbiting sparkles around hero island */}
      <SparkleStar x={180} y={445} size={66} rotate={t * 65} opacity={islandPop} />
      <SparkleStar x={905} y={500} size={56} color="#52AEB8" rotate={-t * 85} opacity={islandPop} />
      <SparkleStar x={855} y={895} size={46} rotate={t * 75} opacity={islandPop} />
      <SparkleStar x={155} y={865} size={44} color="#7AC76E" rotate={-t * 60} opacity={islandPop} />

      <ConfettiBurst x={540} y={640} t={t} hitAt={72.27} scale={1.15} />

      {/* Main Chinese Brand Title: 青禾记账 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 1065,
          width: 1080,
          textAlign: 'center',
          zIndex: 45,
          opacity: clamp01(titlePop * 1.6),
          transform: `scale(${0.7 + 0.3 * titlePop})`,
        }}
      >
        <div
          style={{
            fontFamily: fontCn,
            fontWeight: 900,
            fontSize: 128,
            color: theme.logoGreen,
            letterSpacing: 10,
            lineHeight: 1.08,
            textShadow: '0 8px 0 rgba(255,253,246,0.95), 0 18px 34px rgba(20,89,44,0.16)',
          }}
        >
          青禾记账
        </div>
      </div>

      {/* English Sub-brand: CampusLedger */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 1222,
          width: 1080,
          textAlign: 'center',
          zIndex: 45,
          opacity: clamp01(subPop * 1.6),
          transform: `translateY(${(1 - subPop) * 24}px)`,
        }}
      >
        <span
          style={{
            display: 'inline-block',
            fontFamily,
            fontWeight: 700,
            fontSize: 54,
            color: theme.teal,
            letterSpacing: 3,
          }}
        >
          CampusLedger
        </span>
      </div>

      {/* Divider ornament */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 1322,
          width: 240 * sloganIn,
          height: 5,
          borderRadius: 999,
          background: `linear-gradient(90deg, transparent, ${theme.goldBorder}, transparent)`,
          transform: 'translateX(-50%)',
          opacity: sloganIn,
          zIndex: 45,
        }}
      />

      {/* Brand Slogan */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 1365,
          width: 1080,
          textAlign: 'center',
          zIndex: 45,
          opacity: sloganIn,
          transform: `translateY(${(1 - sloganIn) * 28}px)`,
          fontFamily: fontCn,
          fontWeight: 900,
          fontSize: 58,
          color: theme.ink,
          letterSpacing: 3,
        }}
      >
        记一笔账，长一座理想校园
      </div>

      {/* 4 Sleek Feature Pills (Clean Showcase Closing, NO App Store Button!) */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 1515,
          width: 960,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '18px 20px',
          zIndex: 48,
        }}
      >
        {FEATURES.map((f, idx) => {
          const p = popIn(t, 74.09 + idx * 0.22, fps, { damping: 11, stiffness: 210 });
          return (
            <span
              key={f.text}
              style={{
                background: f.bg,
                border: `3.5px solid ${f.color}`,
                borderRadius: 999,
                padding: '14px 36px',
                fontFamily: fontCn,
                fontWeight: 800,
                fontSize: 34,
                color: f.color,
                boxShadow: '0 8px 0 rgba(56,42,21,0.1)',
                opacity: clamp01(p * 1.6),
                transform: `scale(${0.72 + 0.28 * p})`,
                whiteSpace: 'nowrap',
              }}
            >
              {f.text}
            </span>
          );
        })}
      </div>

      {/* Playful cheering Xiaohe peeking at bottom corner */}
      <XiaoheActor
        t={t}
        fps={fps}
        src="xiaohe-reward.png"
        size={220}
        x={920}
        y={1780}
        start={73.6}
        from="bottom"
        hopAmp={12}
        zIndex={50}
      />
    </AbsoluteFill>
  );
};
