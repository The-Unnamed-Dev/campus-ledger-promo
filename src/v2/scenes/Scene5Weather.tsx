// Scene 5 (40.00 – 49.09s): 预算守护天气 · 晴雨光影反转
// 交互式月度预算条实时滑动：58% 晴天(+10%) → 90% 阴天 → 108% 超支雨天(-10%) + 打伞小禾 → 一键拉回预算破云见彩虹！
import React from 'react';
import { AbsoluteFill, Easing } from 'remotion';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop, RainLayer, type SkyMood } from '../Backdrop';
import { ConfettiBurst } from '../Effects';
import { KineticTitle, SpeechBubble, StoryCard, XiaoheActor } from '../InteractiveUI';
import { IsoIslandStage } from '../IsoIsland';
import { CampusWindowLights, NightSky } from '../NightLighting';
import { clamp01, keys, popIn, ramp, sceneFade } from '../motion';
import { darkButton, ThemeSwitch } from '../ThemeSwitch';
import { DARK_TAP, LIGHT_TAP, NIGHT_DURATION, SCENES, v2Asset } from '../timeline';

type WeatherState = 'sunny' | 'overcast' | 'rainy' | 'rainbow';

function getWeather(t: number): {
  state: WeatherState;
  used: number;
  rain: number;
  overcast: number;
  rainbow: number;
  label: string;
  effect: string;
  badgeColor: string;
} {
  const used = keys(
    t,
    [
      [40.0, 0.58],
      [42.6, 0.58],
      [43.25, 0.9],
      [45.0, 0.9],
      [45.55, 1.08],
      [47.35, 1.08],
      [47.82, 0.58],
      [49.1, 0.58],
    ],
    Easing.inOut(Easing.cubic),
  );
  const overcast = ramp(t, 42.9, 0.4) * (1 - ramp(t, 45.2, 0.35));
  const rain = ramp(t, 45.25, 0.35) * (1 - ramp(t, 47.45, 0.35));
  const rainbow = ramp(t, 47.68, 0.45, Easing.out(Easing.cubic));

  if (t < 43.1) {
    return { state: 'sunny', used, rain, overcast, rainbow, label: '晴空万里', effect: '产币 +10%', badgeColor: theme.gold };
  }
  if (t < 45.4) {
    return { state: 'overcast', used, rain, overcast, rainbow, label: '多云转阴', effect: '接近预算线', badgeColor: theme.inkSoft };
  }
  if (t < 47.65) {
    return { state: 'rainy', used, rain, overcast, rainbow, label: '超支阵雨', effect: '产币 −10%', badgeColor: theme.danger };
  }
  return { state: 'rainbow', used, rain, overcast, rainbow, label: '雨过天晴', effect: '产币 +10%', badgeColor: theme.logoGreen };
}

const WeatherGlyph: React.FC<{ state: WeatherState; size?: number }> = ({ state, size = 68 }) => {
  if (state === 'sunny' || state === 'rainbow') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect key={deg} x={30} y={3} width={4} height={10} rx={2} fill={theme.goldBorder} transform={`rotate(${deg} 32 32)`} />
        ))}
        <circle cx={32} cy={32} r={14} fill={theme.yellow} stroke={theme.goldBorder} strokeWidth={3} />
      </svg>
    );
  }
  if (state === 'overcast') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <path
          d="M17 44 a12 12 0 0 1 2-23 a15 15 0 0 1 28 5 a10 10 0 0 1 -2 18 z"
          fill="#DDE4E8"
          stroke="#677982"
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <path
        d="M17 36 a12 12 0 0 1 2-23 a15 15 0 0 1 28 5 a10 10 0 0 1 -2 18 z"
        fill="#CFE4EE"
        stroke="#2E6B84"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {[20, 32, 44].map((rx, i) => (
        <rect key={rx} x={rx - 2} y={42 + i * 2} width={4} height={12} rx={2} fill="#2E6B84" transform={`rotate(16 ${rx} 48)`} />
      ))}
    </svg>
  );
};

export const Scene5Weather: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.weather;
  const nightEnd = end + NIGHT_DURATION;
  if (t < start - 0.15 || t > nightEnd + 0.25) return null;

  // Keep the island under the season fade so the sky never flashes through to cream.
  const env = sceneFade(t, start, nightEnd + 0.25, 0.25, 0);
  const weatherUi = 1 - ramp(t, end - 0.12, 0.42, Easing.inOut(Easing.cubic));
  // The first tap reveals the dark campus from the selected segment, the second brings the sun up.
  const reveal = ramp(t, DARK_TAP, 1.08, Easing.inOut(Easing.sin));
  const dawn = ramp(t, LIGHT_TAP, nightEnd - LIGHT_TAP - 0.10, Easing.inOut(Easing.sin));
  const moonSet = ramp(t, LIGHT_TAP, 0.60, Easing.inOut(Easing.sin));
  const sunrise = ramp(t, LIGHT_TAP + 0.60, nightEnd - LIGHT_TAP - 0.60, Easing.out(Easing.cubic));
  const windows = ramp(t, DARK_TAP + 0.54, 1.17, Easing.linear) * (1 - dawn);
  const seasonApproach = ramp(t, nightEnd - 0.65, 0.65, Easing.inOut(Easing.sin));
  const w = getWeather(t);

  const tintMood: SkyMood | undefined = w.rain > 0.02 ? 'rainy' : w.overcast > 0.02 ? 'overcast' : undefined;
  const tintAmount = w.rain > 0.02 ? w.rain : w.overcast;
  const sunStrength = clamp01(1 - w.rain * 1.1 - w.overcast * 0.85);

  const totalBudget = 1500;
  const spent = Math.round(totalBudget * w.used);
  const over = w.used > 1;
  const barColor = over ? theme.dangerFill : w.used > 0.8 ? theme.warningFill : theme.teal;

  const panelIn = popIn(t, 40.3, fps);
  const camScale = keys(t, [[40.0, 1.0], [45.4, 1.07], [47.7, 1.02], [49.09, 1.08], [nightEnd - 0.65, 0.98]]) + seasonApproach * 0.18;
  const camRotY = keys(t, [[40.0, 4], [44.5, -4], [47.8, 3], [49.09, 0]]);

  // Switch Xiaohe cleanly between happy & umbrella-in-rain!
  const isRainyXiaohe = t >= 45.25 && t < 47.68;

  const island = (night: number) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: 1500,
        zIndex: 26,
      }}
    >
      <div
        style={{
          transform: `translate3d(0, ${-40 + 80 * seasonApproach}px, 0) rotateX(${15 * seasonApproach}deg) rotateY(${camRotY}deg) scale(${camScale})`,
        }}
      >
        <IsoIslandStage
          t={t}
          fps={fps}
          variant="full"
          showWalkers
          walkerScale={0.5}
          floatAmp={10}
          light={{
            brightness: 1 - w.rain * 0.16 - w.overcast * 0.06 - night * 0.45,
            saturation: 1 - w.overcast * 0.22 - w.rain * 0.15 - night * 0.23,
            cool: night * 0.38,
          }}
        >
          {night > 0 && windows > 0 ? <CampusWindowLights strength={windows} /> : null}
        </IsoIslandStage>
      </div>
    </div>
  );
  const radius = Math.hypot(1080 - darkButton.x, darkButton.y) * reveal;
  const nightMask = reveal < 1 ? `circle(${radius}px at ${darkButton.x}px ${darkButton.y}px)` : undefined;

  return (
    <AbsoluteFill style={{ opacity: env, isolation: 'isolate' }}>
      <Backdrop
        t={t}
        mood="sunny"
        tintMood={tintMood}
        tintAmount={tintAmount}
        sunbeams={sunStrength * 0.85}
        petals={sunStrength * 0.7}
        clouds={0.95}
        rainbow={w.rainbow * weatherUi}
      />

      {reveal < 1 ? island(0) : null}
      {reveal > 0 ? (
        <AbsoluteFill style={{ zIndex: 27, clipPath: nightMask }}>
          <NightSky elapsed={t - DARK_TAP} dawn={dawn} sunrise={sunrise} moonSet={moonSet} />
          {island(1 - dawn)}
          {reveal < 1 ? (
            <svg width={1080} height={1920} style={{ position: 'absolute', zIndex: 28 }}>
              <circle cx={darkButton.x} cy={darkButton.y} r={radius} fill="none" stroke="#FFE8AA" strokeWidth={9} />
            </svg>
          ) : null}
        </AbsoluteFill>
      ) : null}
      <ThemeSwitch t={t} fps={fps} nightMask={nightMask} />

      {/* Top Weather Status Pill */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 132,
          zIndex: 82,
          opacity: weatherUi,
          transform: 'translate(-50%, -50%)',
          whiteSpace: 'nowrap',
        }}
      >
        <StoryCard pad="10px 30px" radius={999} style={{ display: 'inline-flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
          <WeatherGlyph state={w.state} size={56} />
          <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 40, color: theme.ink, whiteSpace: 'nowrap' }}>{w.label}</span>
          <span
            style={{
              fontFamily: fontCn,
              fontWeight: 800,
              fontSize: 30,
              color: '#FFFFFF',
              background: w.badgeColor,
              borderRadius: 999,
              padding: '6px 20px',
              whiteSpace: 'nowrap',
            }}
          >
            {w.effect}
          </span>
        </StoryCard>
      </div>

      {/* Dynamic Weather Captions */}
      <KineticTitle
        t={t}
        fps={fps}
        start={40.25}
        end={42.9}
        title="预算守护校园天气"
        subtitle="消费在预算内，校园阳光明媚"
        y={305}
        size={76}
        accent={theme.logoGreen}
        plate
      />
      <KineticTitle
        t={t}
        fps={fps}
        start={43.15}
        end={45.25}
        title="快到预算警戒线…"
        subtitle="天空渐渐转阴，提醒你放慢花销"
        y={305}
        size={72}
        accent={theme.inkSoft}
        plate
      />
      <KineticTitle
        t={t}
        fps={fps}
        start={45.45}
        end={47.55}
        title="超支啦！校园下起雨"
        subtitle="产币速度下降，小禾提醒你省着点"
        y={305}
        size={72}
        accent={theme.danger}
        plate
      />
      <KineticTitle
        t={t}
        fps={fps}
        start={47.72}
        end={49.0}
        title="守住预算 · 彩虹放晴"
        subtitle="理性消费，养成好习惯"
        y={305}
        size={74}
        accent={theme.logoGreen}
        plate
      />

      {/* Atmospheric Slanting Rain + Roof Splash Rings */}
      <RainLayer t={t} strength={w.rain} />
      <ConfettiBurst x={540} y={760} t={t} hitAt={47.73} scale={1.05} />

      {/* Expressive Xiaohe switching to Umbrella Rain Pose during budget overrun! */}
      {!isRainyXiaohe ? (
        <XiaoheActor
          t={t}
          fps={fps}
          src="xiaohe-reward.png"
          size={285}
          x={195}
          y={1315}
          start={40.35}
          end={48.95}
          from="left"
          hopAmp={15}
          zIndex={76}
        />
      ) : (
        <XiaoheActor
          t={t}
          fps={fps}
          src={v2Asset('xiaohe-rain.png')}
          size={360}
          x={215}
          y={1280}
          start={45.25}
          end={47.65}
          from="pop"
          hopAmp={5}
          tiltDeg={6}
          zIndex={78}
        />
      )}

      {isRainyXiaohe ? (
        <SpeechBubble
          t={t}
          fps={fps}
          start={45.45}
          end={47.55}
          x={405}
          y={1210}
          width={585}
          text="超支下雨啦！快稳住预算呀～"
          zIndex={78}
        />
      ) : null}

      {/* Interactive Live Monthly Budget Slider Card */}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 1620,
          width: 920,
          zIndex: 82,
          opacity: clamp01(panelIn * 1.6) * weatherUi,
          transform: `translate(-50%, -50%) translateY(${(1 - panelIn) * 120}px)`,
        }}
      >
        <StoryCard pad="28px 34px" radius={44}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 40, color: theme.ink }}>本月校园预算</span>
            <span style={{ fontFamily, fontWeight: 700, fontSize: 42, color: theme.gold }}>¥{totalBudget}</span>
          </div>

          {/* Progress Bar with 80% warning tick & glowing handle */}
          <div
            style={{
              marginTop: 20,
              height: 44,
              borderRadius: 999,
              background: theme.progressTrack,
              border: `3px solid ${theme.budgetEdge}`,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${Math.min(100, w.used * 100)}%`,
                height: '100%',
                background: barColor,
                borderRadius: 999,
              }}
            />
            {/* 80% caution threshold line */}
            <div
              style={{
                position: 'absolute',
                left: '80%',
                top: 0,
                bottom: 0,
                width: 4,
                background: 'rgba(136,86,17,0.35)',
              }}
            />
          </div>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <span style={{ fontFamily: fontCn, fontWeight: 800, fontSize: 34, color: over ? theme.danger : theme.inkSoft }}>
              已支出 ¥{spent}
              {over ? ' · 超支预警!' : w.used > 0.8 ? ' · 即将触顶' : ' · 状态健康 ✓'}
            </span>
            <span style={{ fontFamily, fontWeight: 700, fontSize: 44, color: over ? theme.danger : theme.ink }}>
              {Math.round(w.used * 100)}%
            </span>
          </div>
        </StoryCard>
      </div>
    </AbsoluteFill>
  );
};
