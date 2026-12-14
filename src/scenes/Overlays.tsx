// 盖在校园上的文字与界面点缀（8～80 秒）。全部用代码重绘，不贴 App 截图。
import React from 'react';
import { Easing, Img } from 'remotion';
import { artOf, asset } from '../campus/art';
import { FAMILY_ART } from '../campus/layout';
import { plotCenter, tileOf } from '../campus/plan';
import { CitizenPortrait } from '../campus/Walker';
import { KIDS } from '../campus/walkers';
import { Bubble, Caption, Chip, CoinIcon, Mascot, Plate } from '../components/Bits';
import { RECEIPTS, Receipt, type ReceiptData } from '../components/Receipt';
import { clamp01, keys, popIn, ramp } from '../lib/anim';
import { fontCn, fontFamily, theme } from '../theme';
import { buildingScreen, toScreen, type View } from './Campus';

// ---------- 通用：飞进校园的小票 ----------
const Flight: React.FC<{
  t: number; data: ReceiptData; t0: number; t1: number; from: { x: number; y: number }; to: { x: number; y: number };
  width?: number; rot?: number;
}> = ({ t, data, t0, t1, from, to, width = 300, rot = -14 }) => {
  if (t < t0 || t > t1) return null;
  const k = ramp(t, t0, t1 - t0, Easing.inOut(Easing.cubic));
  const x = from.x + (to.x - from.x) * k;
  const y = from.y + (to.y - from.y) * k - Math.sin(Math.PI * k) * 160;
  const fade = 1 - ramp(t, t1 - 0.14, 0.14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', zIndex: 43 }}>
      <Receipt data={data} width={width} scale={1 - 0.45 * k} rotate={rot * (1 - k)} opacity={fade} glow={k > 0.6 ? (k - 0.6) / 0.4 : 0} />
    </div>
  );
};

// ---------- 第 2 段：记一笔账，校园里就多一栋楼 ----------
const First: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 8 || t > 22.2) return null;
  const target = toScreen(plotCenter(1), view);
  return (
    <>
      <Caption t={t} fps={fps} start={8.7} end={10.2} y={230} lines={[{ text: '记一笔账' }]} plate />
      <Caption t={t} fps={fps} start={10.5} end={16.0} y={230} lines={[{ text: '校园里就多一栋楼', color: theme.logoGreen }]} plate size={88} />
      <Flight t={t} data={RECEIPTS[0]} t0={9.0} t1={10.0} from={{ x: 860, y: -220 }} to={target} />
      <Mascot t={t} fps={fps} src="xiaohe-reward.png" size={330} x={200} y={1640} start={11.3} end={21.2} />
      <Bubble t={t} fps={fps} text="记一笔账，校园就多一栋楼！" x={380} y={1555} width={620} start={11.7} end={21.0} />
      <Caption t={t} fps={fps} start={16.6} end={21.6} y={230} lines={[{ text: '每记一笔，就多一栋' }]} plate size={88} />
    </>
  );
};

// ---------- 第 3 段：一天最多盖 5 栋 ----------
const LAND_TIMES = [10.0, 25.0, 26.0, 27.0, 28.0];
const Counter: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const count = LAND_TIMES.filter((at) => t >= at).length;
  const p = popIn(t, 22.4, fps);
  const out = ramp(t, 33.4, 0.3);
  const bump = LAND_TIMES.map((at) => (t >= at ? 1 - clamp01((t - at) / 0.35) : 0)).reduce((a, b) => Math.max(a, b), 0);
  return (
    <div style={{
      position: 'absolute', left: 540, top: 170, zIndex: 45, opacity: clamp01(p * 1.6) * (1 - out),
      transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * p) * (1 + 0.12 * bump)})`,
    }}>
      <Plate pad={18} style={{ display: 'flex', alignItems: 'center', gap: 20, borderRadius: 999 }}>
        <span style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 38, color: theme.ink }}>今日</span>
        <span style={{ display: 'flex', gap: 10 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} style={{
              width: 26, height: 26, borderRadius: '50%', boxSizing: 'border-box',
              background: n <= count ? theme.goldFill : theme.paperMuted, border: `3px solid ${n <= count ? theme.goldBorder : theme.border}`,
            }} />
          ))}
        </span>
        <span style={{ fontFamily, fontWeight: 700, fontSize: 44, color: theme.gold }}>{count}/5</span>
      </Plate>
    </div>
  );
};

const Five: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 21.8 || t > 34.2) return null;
  return (
    <>
      <Counter t={t} fps={fps} />
      {[2, 3, 4, 5].map((site, index) => (
        <Flight key={site} t={t} data={RECEIPTS[index + 1]} t0={24.0 + index} t1={25.0 + index}
          from={{ x: 180 + index * 240, y: -220 }} to={toScreen(plotCenter(site), view)} rot={index % 2 ? 12 : -12} />
      ))}
      <Caption t={t} fps={fps} start={28.8} end={33.3} y={330} lines={[{ text: '每天最多盖 5 栋' }]} plate size={84} />
      <Mascot t={t} fps={fps} src="xiaohe-loading.png" size={320} x={200} y={1640} start={29.2} end={33.5} />
      <Bubble t={t} fps={fps} text="今天的楼盖满啦，明天继续盖！" x={370} y={1560} width={650} start={29.6} end={33.3} />
    </>
  );
};

// ---------- 第 4 段：同款同级合成，越合越高 ----------
const Marker: React.FC<{ t: number; fps: number; x: number; y: number; text: string; color: string; start: number; end: number }> = ({ t, fps, x, y, text, color, start, end }) => {
  if (t < start || t > end + 0.3) return null;
  const p = popIn(t, start, fps);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, zIndex: 44, opacity: clamp01(p * 1.6) * (1 - ramp(t, end, 0.25)),
      transform: `translate(-50%, 0) scale(${0.6 + 0.4 * p})`,
      background: theme.paper, border: `3px solid ${color}`, borderRadius: 14, padding: '4px 16px',
      fontFamily: fontCn, fontWeight: 700, fontSize: 30, color, whiteSpace: 'nowrap',
    }}>{text}</div>
  );
};

const LEVEL_TIMES = [39.0, 42.0, 44.0, 46.0]; // Lv2、Lv3、Lv4、Lv5 生效时间
const Ladder: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 40.8 || t > 49.9) return null;
  const level = 1 + LEVEL_TIMES.filter((at) => t >= at).length;
  const names = FAMILY_ART.canteen.names;
  const rect = buildingScreen(1, 'canteen', level, view);
  const out = ramp(t, 49.3, 0.4);
  const changed = LEVEL_TIMES.map((at) => (t >= at ? 1 - clamp01((t - at) / 0.4) : 0)).reduce((a, b) => Math.max(a, b), 0);
  return (
    <>
      <Caption t={t} fps={fps} start={41.2} end={49.2} y={230} lines={[{ text: '越合越高' }]} plate />
      <div style={{
        position: 'absolute', left: rect.x + rect.w / 2, top: rect.y - 26, zIndex: 44,
        transform: `translate(-50%, -100%) scale(${1 + 0.14 * changed})`, opacity: clamp01(ramp(t, 41.0, 0.3)) * (1 - out),
      }}>
        <Plate pad={14} style={{ borderRadius: 999, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 40, color: theme.ink }}>{names[level - 1]}</span>
          <span style={{ fontFamily, fontWeight: 700, fontSize: 38, color: theme.gold }}>Lv{level}</span>
        </Plate>
      </div>
      <div style={{
        position: 'absolute', left: 0, top: 1560, width: 1080, display: 'flex', justifyContent: 'center', gap: 18,
        opacity: clamp01(ramp(t, 41.0, 0.3)) * (1 - out), zIndex: 44,
      }}>
        {[1, 2, 3, 4, 5].map((n) => {
          const lit = n <= level;
          const justLit = n === level ? changed : 0;
          return (
            <div key={n} style={{
              width: 150, height: 96, borderRadius: 24, boxSizing: 'border-box',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily, fontWeight: 700, fontSize: 40,
              background: lit ? theme.goldFill : theme.paper, color: lit ? theme.onGold : theme.muted,
              border: `4px solid ${lit ? theme.goldBorder : theme.border}`,
              transform: `scale(${1 + 0.18 * justLit})`, boxShadow: '0 8px 0 rgba(56,42,21,0.14)',
            }}>Lv{n}</div>
          );
        })}
      </div>
    </>
  );
};

const FAMILIES = ['canteen', 'bike_shed', 'store', 'library', 'court', 'dorm', 'clinic', 'bank', 'work_center', 'post', 'club'] as const;

const Album: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t < 49.4 || t > 54.6) return null;
  const cover = ramp(t, 49.6, 0.5) * (1 - ramp(t, 53.8, 0.5));
  return (
    <div style={{ position: 'absolute', inset: 0, background: theme.cream, opacity: cover, zIndex: 55 }}>
      <Caption t={t} fps={fps} start={50.0} end={53.6} y={220} lines={[{ text: '11 种楼 · 5 个等级', size: 80 }]} />
      <div style={{ position: 'absolute', left: 0, top: 330, width: 1080, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '18px 10px' }}>
        {FAMILIES.map((family, index) => {
          const art = artOf(family, 5);
          const p = popIn(t, 50.0 + index * 0.25, fps, { damping: 10, stiffness: 180, mass: 0.6 });
                  return (
            <div key={family} style={{
              width: 330, height: 348, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end',
              opacity: clamp01(p * 1.5), transform: `translateY(${(1 - p) * 40}px) scale(${0.7 + 0.3 * p})`,
            }}>
              <Img src={asset(art.day)} style={{ width: 300, height: 288, objectFit: 'contain', objectPosition: '50% 100%' }} />
              <div style={{ marginTop: 8, fontFamily: fontCn, fontWeight: 700, fontSize: 30, color: theme.inkSoft, whiteSpace: 'nowrap' }}>
                {FAMILY_ART[family].names[4]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Merge: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 34 || t > 54.6) return null;
  const foot = (site: number) => toScreen({ x: plotCenter(site).x, y: plotCenter(site).y + 120 }, view);
  return (
    <>
      <Flight t={t} data={RECEIPTS[0]} t0={35.0} t1={36.0} from={{ x: 900, y: -220 }} to={toScreen(plotCenter(11), view)} rot={12} />
      <Caption t={t} fps={fps} start={36.5} end={38.8} y={230} lines={[{ text: '同款同级，可以合成' }]} plate size={84} />
      <Marker t={t} fps={fps} x={foot(1).x} y={foot(1).y} text="原地升级" color={theme.gold} start={37.4} end={40.3} />
      <Marker t={t} fps={fps} x={foot(11).x} y={foot(11).y} text="参与合成" color={theme.success} start={37.6} end={38.8} />
      <Caption t={t} fps={fps} start={39.3} end={40.9} y={230} lines={[{ text: '两栋并一栋，升一级', color: theme.logoGreen }]} plate size={80} />
      <Ladder t={t} fps={fps} view={view} />
      <Album t={t} fps={fps} />
    </>
  );
};

// ---------- 第 5 段：同学来访、安排岗位、产币 ----------
const ABILITIES = [['厨艺', 4], ['学识', 3], ['运动', 2], ['社交', 5], ['动手', 3]] as const;

const CitizenCard: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 55.4 || t > 60.6) return null;
  const p = popIn(t, 55.6, fps);
  const pressed = t >= 58.0 && t < 58.25;
  const fly = ramp(t, 58.5, 0.9, Easing.in(Easing.cubic));
  const target = toScreen(plotCenter(1), view);
  const x = 540 + (target.x - 540) * fly;
  const y = 1120 + (target.y - 1120) * fly;
  const out = 1 - ramp(t, 59.0, 0.5);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: 780, zIndex: 48,
      transform: `translate(-50%, -50%) translateY(${(1 - p) * 80}px) scale(${(0.8 + 0.2 * p) * (1 - 0.75 * fly)})`,
      opacity: clamp01(p * 1.5) * out,
    }}>
      <Plate pad={30} style={{ borderRadius: 44 }}>
        <div style={{ display: 'flex', gap: 26, alignItems: 'center' }}>
          <div style={{
            width: 190, height: 190, borderRadius: 36, background: theme.budgetPanel, border: `3px solid ${theme.budgetEdge}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <CitizenPortrait kid={KIDS.orange} size={170} />
          </div>
          <div>
            <div style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 54, color: theme.ink }}>林小满</div>
            <div style={{ marginTop: 6, fontFamily: fontCn, fontWeight: 600, fontSize: 32, color: theme.inkSoft }}>热心肠 · 爱帮忙</div>
            <div style={{ marginTop: 10, fontFamily: fontCn, fontWeight: 700, fontSize: 30, color: theme.gold }}>喜欢：食堂窗口</div>
          </div>
        </div>
        <div style={{ marginTop: 24, fontFamily: fontCn, fontWeight: 700, fontSize: 32, color: theme.ink }}>能力</div>
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ABILITIES.map(([name, score]) => (
            <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 90, fontFamily: fontCn, fontWeight: 600, fontSize: 30, color: theme.inkSoft }}>{name}</span>
              <span style={{ display: 'flex', gap: 8, flex: 1 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} style={{
                    flex: 1, height: 22, borderRadius: 8, background: n <= score ? theme.success : theme.paperMuted,
                    border: `2px solid ${n <= score ? '#17472F' : theme.border}`, boxSizing: 'border-box',
                  }} />
                ))}
              </span>
              <span style={{ width: 70, textAlign: 'right', fontFamily, fontWeight: 600, fontSize: 30, color: theme.ink }}>{score}/5</span>
            </div>
          ))}
        </div>
        <div style={{
          marginTop: 26, height: 92, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: pressed ? theme.success : theme.teal, border: `4px solid ${pressed ? '#17472F' : '#2F7F88'}`,
          fontFamily: fontCn, fontWeight: 900, fontSize: 42, color: '#FFFFFF', transform: `scale(${pressed ? 0.96 : 1})`,
          boxShadow: '0 8px 0 rgba(56,42,21,0.18)',
        }}>{pressed ? '已入住 ✓' : '邀请入住'}</div>
      </Plate>
    </div>
  );
};

const COIN_TIMES = [60.5, 61.5, 62.5, 63.5, 64.5, 65.5];
const COIN_GAIN = [12, 15, 18, 21, 24, 27];
const COIN_FROM = [1, 4, 9, 3, 6, 11];

const Coins: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 59.6 || t > 68.2) return null;
  const total = 120 + COIN_GAIN.reduce((sum, gain, i) => sum + (t >= COIN_TIMES[i] ? gain : 0), 0);
  const bump = COIN_TIMES.map((at) => (t >= at ? 1 - clamp01((t - at) / 0.3) : 0)).reduce((a, b) => Math.max(a, b), 0);
  const p = popIn(t, 60.0, fps);
  const out = ramp(t, 67.6, 0.4);
  const box = { x: 540, y: 1500 };
  return (
    <>
      {COIN_TIMES.map((at, index) => {
        if (t < at - 0.75 || t > at) return null;
        const k = ramp(t, at - 0.75, 0.75, Easing.inOut(Easing.cubic));
        const rect = buildingScreen(COIN_FROM[index], 'canteen', 3, view);
        const from = { x: rect.x + rect.w / 2, y: rect.y + 30 };
        const x = from.x + (box.x - from.x) * k;
        const y = from.y + (box.y - from.y) * k - Math.sin(Math.PI * k) * 180;
        return (
          <div key={at} style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * Math.sin(Math.PI * k)})`, zIndex: 47 }}>
            <CoinIcon size={72} />
          </div>
        );
      })}
      <div style={{
        position: 'absolute', left: box.x, top: box.y, zIndex: 46, opacity: clamp01(p * 1.6) * (1 - out),
        transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * p) * (1 + 0.1 * bump)})`,
      }}>
        <Plate pad={20} style={{ borderRadius: 999, display: 'flex', alignItems: 'center', gap: 18 }}>
          <CoinIcon size={64} />
          <span style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 36, color: theme.inkSoft }}>金库</span>
          <span style={{ fontFamily, fontWeight: 700, fontSize: 54, color: theme.gold, minWidth: 110, textAlign: 'right' }}>{total}</span>
        </Plate>
      </div>
    </>
  );
};

const People: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => {
  if (t < 54 || t > 68.2) return null;
  return (
    <>
      <Chip t={t} fps={fps} text="连续记账 7 天" x={540} y={170} start={54.4} end={67.4} tone="gold" size={40} />
      <Caption t={t} fps={fps} start={54.8} end={58.1} y={330} lines={[{ text: '同学来访' }]} plate />
      <CitizenCard t={t} fps={fps} view={view} />
      <Caption t={t} fps={fps} start={60.6} end={67.2} y={330} lines={[{ text: '安排岗位，校园自己产币' }]} plate size={74} />
      <Coins t={t} fps={fps} view={view} />
    </>
  );
};

// ---------- 第 6 段：预算决定天气 ----------
export type WeatherKind = 'sunny' | 'overcast' | 'rainy';
export const WEATHER_TEXT: Record<WeatherKind, { name: string; effect: string; tone: 'gold' | 'plain' | 'teal' }> = {
  sunny: { name: '晴', effect: '产量 +10%', tone: 'gold' },
  overcast: { name: '阴', effect: '产量不变', tone: 'plain' },
  rainy: { name: '雨', effect: '产量 −10%', tone: 'teal' },
};

/** 预算已用比例与天气：70 秒晴、73 秒阴、76 秒雨，最后回到晴。 */
export function weatherAt(t: number): { kind: WeatherKind; used: number; strength: number } {
  const used = keys(t, [[68.0, 0.58], [72.6, 0.58], [73.0, 0.9], [75.6, 0.9], [76.0, 1.08], [77.8, 1.08], [78.3, 0.58], [80.5, 0.58]]);
  if (t < 72.85) return { kind: 'sunny', used, strength: 0 };
  if (t < 75.85) return { kind: 'overcast', used, strength: ramp(t, 72.85, 0.35) * (1 - ramp(t, 75.6, 0.25)) };
  if (t < 78.05) return { kind: 'rainy', used, strength: ramp(t, 75.85, 0.35) * (1 - ramp(t, 77.8, 0.3)) };
  return { kind: 'sunny', used, strength: 0 };
}

const WeatherIcon: React.FC<{ kind: WeatherKind; size: number }> = ({ kind, size }) => {
  if (kind === 'sunny') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect key={deg} x={30} y={2} width={4} height={10} rx={2} fill={theme.goldBorder} transform={`rotate(${deg} 32 32)`} />
        ))}
        <circle cx={32} cy={32} r={15} fill={theme.yellow} stroke={theme.goldBorder} strokeWidth={3} />
      </svg>
    );
  }
  if (kind === 'overcast') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <path d="M18 44a12 12 0 0 1 2-23 15 15 0 0 1 28 5 10 10 0 0 1-2 18z" fill={theme.paperMuted} stroke={theme.muted} strokeWidth={3} strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <path d="M18 36a12 12 0 0 1 2-23 15 15 0 0 1 28 5 10 10 0 0 1-2 18z" fill="#DCEBF0" stroke="#2F7F88" strokeWidth={3} strokeLinejoin="round" />
      {[20, 32, 44].map((x, i) => (
        <rect key={x} x={x - 2} y={42 + i * 2} width={4} height={12} rx={2} fill="#2F7F88" transform={`rotate(18 ${x} 48)`} />
      ))}
    </svg>
  );
};

const BudgetPanel: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t < 68.4 || t > 79.6) return null;
  const p = popIn(t, 68.6, fps);
  const out = ramp(t, 79.0, 0.4);
  const { used } = weatherAt(t);
  const total = 1500;
  const spent = Math.round(total * used);
  const over = used > 1;
  const barColor = over ? theme.dangerFill : used > 0.8 ? theme.warningFill : theme.teal;
  return (
    <div style={{
      position: 'absolute', left: 540, top: 1530, width: 900, zIndex: 46,
      transform: `translate(-50%, -50%) translateY(${(1 - p) * 120}px)`, opacity: clamp01(p * 1.5) * (1 - out),
    }}>
      <Plate pad={30} style={{ borderRadius: 44 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 44, color: theme.ink }}>本月预算</span>
          <span style={{ fontFamily, fontWeight: 600, fontSize: 44, color: theme.gold }}>¥{total}</span>
        </div>
        <div style={{ marginTop: 22, height: 46, borderRadius: 999, background: theme.progressTrack, border: `3px solid ${theme.budgetEdge}`, overflow: 'hidden', position: 'relative' }}>
          <div style={{ width: `${Math.min(100, used * 100)}%`, height: '100%', background: barColor, borderRadius: 999 }} />
        </div>
        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 36, color: over ? theme.danger : theme.inkSoft }}>
            已用 ¥{spent}{over ? ' · 超支' : ''}
          </span>
          <span style={{ fontFamily, fontWeight: 700, fontSize: 46, color: over ? theme.danger : theme.ink }}>{Math.round(used * 100)}%</span>
        </div>
      </Plate>
    </div>
  );
};

const Weather: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t < 68 || t > 80) return null;
  const { kind } = weatherAt(t);
  const info = WEATHER_TEXT[kind];
  const start = kind === 'sunny' ? (t < 72 ? 70.0 : 78.05) : kind === 'overcast' ? 73.0 : 76.0;
  const p = popIn(t, start, fps, { damping: 11, stiffness: 200, mass: 0.6 });
  const out = ramp(t, 79.0, 0.4);
  return (
    <>
      <div style={{
        position: 'absolute', left: 540, top: 190, zIndex: 46, opacity: clamp01(p * 1.6) * (1 - out),
        transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * p})`,
      }}>
        <Plate pad={16} style={{ borderRadius: 999, display: 'flex', alignItems: 'center', gap: 18 }}>
          <WeatherIcon kind={kind} size={76} />
          <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 50, color: theme.ink }}>{info.name}</span>
          <span style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 36, color: theme.inkSoft }}>{info.effect}</span>
        </Plate>
      </div>
      <Caption t={t} fps={fps} start={69.2} end={72.6} y={350} lines={[{ text: '预算没超支，校园就是晴天', color: theme.logoGreen }]} plate size={70} />
      <Caption t={t} fps={fps} start={73.0} end={75.6} y={350} lines={[{ text: '快到预算线，天就阴了' }]} plate size={74} />
      <Caption t={t} fps={fps} start={76.0} end={77.9} y={350} lines={[{ text: '超支了，校园会下雨' }]} plate size={74} />
      <BudgetPanel t={t} fps={fps} />
    </>
  );
};

/** 天气滤镜：阴天压一层灰，雨天再压一层蓝并下雨丝。画在校园之上、界面之下。 */
const RAIN = Array.from({ length: 64 }, (_, i) => ({ x: (i * 137.5) % 1160, speed: 1500 + (i % 7) * 130, offset: i * 311 }));
export const WeatherTint: React.FC<{ t: number }> = ({ t }) => {
  const { kind, strength } = weatherAt(t);
  if (strength <= 0.001) return null;
  const rain = kind === 'rainy';
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 70, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: rain ? 'rgba(52,74,110,0.36)' : 'rgba(84,90,104,0.22)', opacity: strength }} />
      {rain ? (
        <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
          {RAIN.map((drop, i) => {
            const y = ((t * drop.speed + drop.offset) % 2200) - 150;
            return <rect key={i} x={drop.x - 40} y={y} width={4} height={52} rx={2} fill="#EAF6FB" opacity={0.55 * strength} transform={`rotate(14 ${drop.x} ${y})`} />;
          })}
        </svg>
      ) : null}
    </div>
  );
};

export const Overlays: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps, view }) => (
  <>
    <First t={t} fps={fps} view={view} />
    <Five t={t} fps={fps} view={view} />
    <Merge t={t} fps={fps} view={view} />
    <People t={t} fps={fps} view={view} />
    <Weather t={t} fps={fps} />
  </>
);
