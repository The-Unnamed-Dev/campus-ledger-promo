// 赛季结算（80～94 秒）：整屏校园收成一张「校园合影」，快门一闪，存进校史馆。
import React from 'react';
import { ALL_PLANS } from '../campus/plan';
import { Caption, Chip } from '../components/Bits';
import { clamp01, popIn, ramp } from '../lib/anim';
import { fontCn, fontFamily, theme } from '../theme';
import type { View } from './Campus';

/** 结算数值直接按片中的 30 栋楼算出来，不编数字。 */
const LEVEL_SCORE = [0, 1, 3, 8, 20, 50];
const finalLevels = [...new Map(ALL_PLANS.map((plan) => [plan.site, plan.levels[plan.levels.length - 1][1]])).values()];
const STATS = {
  buildings: finalLevels.length,
  highest: Math.max(...finalLevels),
  score: finalLevels.reduce((sum, level) => sum + LEVEL_SCORE[level], 0),
};

const CARD = { x: 135, y: 300, w: 810, h: 1080 };

/** 压在主卡片后面的旧合影：校史馆里一张张叠起来。 */
export const SeasonUnder: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  if (t < 89.6 || t > 94.4) return null;
  const months = ['10月', '9月'];
  return (
    <>
      {months.map((month, index) => {
        const p = popIn(t, 90.2 + index * 0.35, fps, { damping: 14, stiffness: 120, mass: 0.9 });
        const side = index === 0 ? -1 : 1;
        return (
          <div key={month} style={{
            position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h,
            transform: `translate(${side * 70 * p}px, ${44 * p}px) rotate(${side * 7 * p}deg) scale(${1 - 0.08 * p})`,
            opacity: clamp01(p * 1.4) * (1 - ramp(t, 93.8, 0.5)),
            background: theme.paper, borderRadius: 34, border: `16px solid ${theme.paper}`, boxSizing: 'border-box',
            boxShadow: '0 24px 60px rgba(56,42,21,0.18)',
          }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 20, background: `linear-gradient(160deg, ${theme.creamDeep}, ${theme.paperMuted})`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 40 }}>
              <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 64, color: theme.border }}>{month}赛季</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

export const SeasonOverlay: React.FC<{ t: number; fps: number; view: View }> = ({ t, fps }) => {
  if (t < 80 || t > 94.4) return null;
  const flash = t >= 88.0 && t < 88.5 ? (1 - Math.abs((t - 88.0) / 0.25 - 1)) * 0.92 : 0;
  const resultIn = popIn(t, 85.4, fps);
  const resultOut = ramp(t, 89.6, 0.4);
  const photoIn = popIn(t, 88.3, fps);
  const out = ramp(t, 93.8, 0.5);
  return (
    <>
      <Caption t={t} fps={fps} start={81.4} end={85.9} y={170} lines={[{ text: '每月一赛季' }]} plate />
      <Chip t={t} fps={fps} text="11月赛季" x={540} y={170} start={81.8} end={89.6} tone="gold" size={42} />

      {/* 赛季结算：数值按片中校园实算 */}
      <div style={{
        position: 'absolute', left: 540, top: 1580, width: 900, zIndex: 46,
        transform: `translate(-50%, -50%) translateY(${(1 - resultIn) * 120}px)`, opacity: clamp01(resultIn * 1.5) * (1 - resultOut),
      }}>
        <div style={{
          background: 'rgba(255,253,246,0.95)', border: `3px solid ${theme.border}`, borderRadius: 40, padding: '26px 30px',
          boxShadow: '0 14px 0 rgba(136,86,17,0.14), 0 26px 40px rgba(56,42,21,0.12)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end' }}>
            {[['楼', STATS.buildings, '栋'], ['最高', `Lv${STATS.highest}`, ''], ['成绩分', STATS.score, '']].map(([label, value, unit]) => (
              <div key={String(label)} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 32, color: theme.inkSoft }}>{label}</div>
                <div style={{ fontFamily, fontWeight: 700, fontSize: 76, color: theme.gold, lineHeight: 1.1 }}>
                  {value}<span style={{ fontFamily: fontCn, fontSize: 34, marginLeft: 6, color: theme.inkSoft }}>{unit}</span>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center' }}>
            <span style={{
              fontFamily: fontCn, fontWeight: 700, fontSize: 34, color: theme.success, background: '#E4F1E8',
              border: `3px solid ${theme.success}`, borderRadius: 999, padding: '6px 26px',
            }}>预算达标 · 奖励加成 ✓</span>
          </div>
        </div>
      </div>

      {/* 快门闪光 */}
      {flash > 0 ? <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF', opacity: flash, zIndex: 80 }} /> : null}

      {/* 合影下方的说明条 */}
      <div style={{
        position: 'absolute', left: 0, top: 1560, width: 1080, zIndex: 46, textAlign: 'center', whiteSpace: 'nowrap',
        opacity: clamp01(photoIn * 1.5) * (1 - out), transform: `scale(${0.8 + 0.2 * photoIn})`,
      }}>
        <div style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 62, color: theme.ink }}>11月赛季 · 校园合影</div>
        <div style={{ marginTop: 10, fontFamily: fontCn, fontWeight: 600, fontSize: 38, color: theme.inkSoft }}>
          {STATS.buildings} 栋楼 · 最高 Lv{STATS.highest} · 成绩分 {STATS.score}
        </div>
      </div>

      <Caption t={t} fps={fps} start={90.4} end={93.6} y={170} lines={[{ text: '每月一张合影，留在校史馆', color: theme.logoGreen }]} plate size={66} />
    </>
  );
};
