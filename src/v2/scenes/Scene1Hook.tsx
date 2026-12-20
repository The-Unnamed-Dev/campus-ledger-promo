// Scene 1 (0.00 – 7.27s): 破框开场 Hook
// 小禾拉出长账单 → 3D 倾斜手机呈现 1:1 真实浅色「记一笔」界面（AddEntrySheet）→ 点击餐饮与保存 → 小票破框飞出变身立体建筑！
import React from 'react';
import { AbsoluteFill, Easing, Img } from 'remotion';
import { asset } from '../../campus/art';
import { Receipt, RECEIPTS } from '../../components/Receipt';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { COVER_LEAD_SECONDS, xiaoheJump } from '../CoverIntro';
import { ConfettiBurst, SparkleStar } from '../Effects';
import { KineticTitle, PhoneFrame3D, StagePill, TapRipple, XiaoheActor } from '../InteractiveUI';
import { arcPoint, breathe, clamp01, keys, mix, popIn, ramp, sceneFade } from '../motion';
import { SCENES, v2Asset } from '../timeline';

/** Real preset expense categories from app/src/screens/ledger/LedgerSheets.tsx (PRD order + exact colors) */
const REAL_CATEGORIES = [
  { name: '餐饮', color: '#e8804a', icon: 'category-mascots/food-mascot-original.png' },
  { name: '生活', color: '#3fae99', icon: 'category-mascots/shopping-mascot.png' },
  { name: '出行', color: '#4b8ff0', icon: 'category-mascots/transport-mascot.png' },
  { name: '学习', color: '#8b6fe0', icon: 'category-mascots/study-mascot-original.png' },
  { name: '娱乐', color: '#de5d98', icon: 'category-mascots/entertainment-mascot.png' },
  { name: '其他', color: '#7f7cb6', icon: 'category-mascots/other-expense-mascot.png' },
] as const;

const REAL_SCENES = ['无', '堂食', '外卖', '其他'] as const;
const REAL_PAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'] as const;

export const Scene1Hook: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.hook;
  if (t > end + 0.35) return null;

  const env = sceneFade(t, start, end, 0.0, 0.28);

  // Beat 1 (0..2.4s): Xiaohe tugging a huge receipt!
  const tugOut = ramp(t, 2.05, 0.42, Easing.in(Easing.cubic));
  const tugShake = Math.sin(t * 15) * 2.4 * (1 - tugOut);
  const jump = xiaoheJump(t + COVER_LEAD_SECONDS);
  const landIntoTug = ramp(t, 0.6, 0.58, Easing.inOut(Easing.sin));
  const tugCenterX = mix(jump.x + 156, 540, landIntoTug);
  const tugCenterY = mix(jump.y - 117, 1080, landIntoTug);
  const tugTilt = mix(jump.tilt, tugShake, landIntoTug);
  const tugScale = mix(jump.scale / 0.66, 1, landIntoTug);
  const unfold = ramp(t, 0.34, 0.68, Easing.inOut(Easing.sin));
  const tail = ramp(t, 0.73, 0.66, Easing.inOut(Easing.sin));
  const middleDepth = mix(0.12, 1, unfold);
  const tailDepth = mix(0.14, 1, tail);

  // Beat 2 (2.2..5.5s): 3D Tilted Smartphone showing 1:1 authentic AddEntrySheet
  const phoneIn = popIn(t, 2.25, fps, { damping: 12, stiffness: 155, mass: 0.85 });
  const phoneOut = ramp(t, 5.15, 0.55, Easing.in(Easing.cubic));
  const phoneRotY = keys(t, [[2.25, -26], [3.05, -9], [4.9, -6], [5.7, -26]]);
  const phoneRotX = keys(t, [[2.25, 14], [3.05, 6], [4.9, 4], [5.7, 14]]);
  const phoneRotZ = keys(t, [[2.25, -6], [3.05, -2], [4.9, -1.2], [5.7, -8]]);
  const phoneX = 540 + (1 - phoneIn) * 460 - phoneOut * 620;
  const phoneY = 1045 + breathe(t, 3.6, 7);

  const foodSelected = t >= 3.64;
  const saved = t >= 4.55;
  const savePress = t >= 4.5 && t < 4.72 ? 0.94 : 1;

  // Beat 3 (4.95..7.27s): Receipt BREAKS OUT of phone frame & morphs into 2.5D Isometric Canteen!
  const flyK = ramp(t, 4.95, 1.35, Easing.inOut(Easing.cubic));
  const flyPos = arcPoint({ x: 540, y: 1060 }, { x: 540, y: 840 }, flyK, 210);
  const morphK = ramp(t, 5.95, 0.45, Easing.out(Easing.back(1.6)));
  const diveK = ramp(t, 6.65, 0.62, Easing.in(Easing.cubic));

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <Backdrop t={t} mood="cream" sunbeams={0.62} isoGrid={0.85} petals={0.7} clouds={0.75} />

      {/* Top tag */}
      <StagePill t={t} fps={fps} start={0.18} end={2.05} text="青禾记账 · CampusLedger" y={165} tone="green" />
      <KineticTitle
        t={t}
        fps={fps}
        start={0.35}
        end={2.05}
        title="每天随手记的账"
        subtitle="如果都能长成真实校园？"
        y={340}
        size={88}
        accent={theme.ink}
        plate={false}
      />

      {/* Beat 1: Adorable Xiaohe tugging receipt! */}
      {t < 2.6 && jump.revealY < 1300 ? (
        <AbsoluteFill style={{
          zIndex: 35,
          maskImage: jump.revealY > 590
            ? `linear-gradient(to bottom, transparent ${jump.revealY - 2}px, black ${jump.revealY + 7}px)`
            : undefined,
        }}>
          <div
            style={{
              position: 'absolute',
              left: tugCenterX - tugOut * 640,
              top: tugCenterY,
              width: 780,
              height: 780,
              transformOrigin: '30% 65%',
              transform: `translate(-50%, -50%) rotate(${tugTilt}deg) scale(${tugScale * jump.stretchX}, ${tugScale * jump.stretchY})`,
              opacity: clamp01(1 - tugOut),
              filter: 'drop-shadow(0 28px 42px rgba(45,35,20,0.16))',
            }}
          >
            <Img
              src={asset('import-a-receipt-tug.png')}
              style={{
                width: '100%', height: '100%', objectFit: 'contain',
                clipPath: tail < 1
                  ? 'polygon(0 0, 100% 0, 100% 49.9%, 38.75% 63.8%, 39.8% 64.7%, 40.4% 64.95%, 40.4% 100%, 0 100%)'
                  : undefined,
              }}
            />
            {tail < 1 && (
              // Each panel pivots on its own diagonal fold. The bottom panel rides
              // with the middle one, so the outer edges stay intact as it opens.
              <AbsoluteFill style={{
                transformOrigin: '38.75% 63.6%',
                transform: `matrix(1, ${-(1 - middleDepth) * 0.227}, 0, ${middleDepth}, 0, 0)`,
                opacity: ramp(t, 0.34, 0.2, Easing.inOut(Easing.sin)),
              }}>
                <Img
                  src={asset('import-a-receipt-tug.png')}
                  style={{
                    width: '100%', height: '100%',
                    clipPath: 'polygon(38.75% 63.55%, 100% 49.65%, 100% 68.6%, 41.8% 78%, 40.3% 78%, 40.3% 64.83%, 39.8% 64.55%)',
                  }}
                />
                <Img
                  src={asset('import-a-receipt-tug.png')}
                  style={{
                    position: 'absolute', inset: 0, width: '100%', height: '100%',
                    clipPath: 'polygon(41% 77.88%, 100% 68.4%, 100% 100%, 41% 100%)',
                    transformOrigin: '42% 77.72%',
                    transform: `matrix(1, ${-(1 - tailDepth) * 0.161}, 0, ${tailDepth}, 0, 0)`,
                    opacity: ramp(t, 0.73, 0.2, Easing.inOut(Easing.sin)),
                  }}
                />
              </AbsoluteFill>
            )}
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Beat 2 Heading */}
      <KineticTitle
        t={t}
        fps={fps}
        start={2.45}
        end={4.9}
        title="轻点一笔日常账"
        subtitle="3 秒入账，立即触发校园建造"
        y={248}
        size={82}
        accent={theme.logoGreen}
        plate
      />

      {/* 3D Tilted Smartphone — 1:1 Authentic Light-Theme AddEntrySheet (LedgerSheets.tsx + AccountUI.tsx) */}
      {t >= 2.2 && t <= 5.85 ? (
        <PhoneFrame3D
          x={phoneX}
          y={phoneY}
          width={636}
          height={1175}
          rotateX={phoneRotX}
          rotateY={phoneRotY}
          rotateZ={phoneRotZ}
          scale={0.86 + 0.14 * phoneIn}
          opacity={clamp01(phoneIn * 1.6) * (1 - phoneOut)}
        >
          {/* Real AddEntrySheet LinearGradient: [surface #FFFDF6, background #F8F4E9, backgroundDeep #EDE5D2] */}
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(180deg, #FFFDF6 0%, #F8F4E9 52%, #EDE5D2 100%)',
              padding: '62px 24px 22px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxSizing: 'border-box',
              position: 'relative',
            }}
          >
            {/* Top Content Section */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              {/* Real recTypeTabs: 支出 (active dangerFill #DC544C) / 收入 */}
              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  padding: 5,
                  borderRadius: 16,
                  background: '#EDE5D2',
                  border: '1.5px solid #CFC1A7',
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: 54,
                    borderRadius: 12,
                    background: '#DC544C',
                    border: '2.5px solid #A23641',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: fontCn,
                    fontWeight: 700,
                    fontSize: 23,
                    color: '#FFFFFF',
                    boxSizing: 'border-box',
                  }}
                >
                  支出
                </div>
                <div
                  style={{
                    flex: 1,
                    height: 54,
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: fontCn,
                    fontWeight: 600,
                    fontSize: 23,
                    color: '#45564C',
                  }}
                >
                  收入
                </div>
              </div>

              {/* Real secondary Button: 分期记账 */}
              <div
                style={{
                  borderRadius: 14,
                  background: '#AF7F33',
                  paddingBottom: 3,
                }}
              >
                <div
                  style={{
                    height: 50,
                    borderRadius: 14,
                    background: 'linear-gradient(180deg, #FFFDF6 0%, #F8F4E9 100%)',
                    border: '1.5px solid #AF7F33',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: fontCn,
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#26342D',
                    boxSizing: 'border-box',
                  }}
                >
                  分期记账
                </div>
              </div>

              {/* Real Panel solid: centered recorderAmount ¥5.00 */}
              <div
                style={{
                  background: '#FFFDF6',
                  border: '1.5px solid #CFC1A7',
                  borderRadius: 18,
                  padding: '16px 20px',
                  textAlign: 'center',
                  boxShadow: '0 4px 10px rgba(207,193,167,0.22)',
                }}
              >
                <span
                  style={{
                    fontFamily: fontCn,
                    fontWeight: 700,
                    fontSize: 52,
                    color: '#26342D',
                    lineHeight: 1.1,
                    letterSpacing: -0.5,
                  }}
                >
                  ¥5.00
                </span>
              </div>

              {/* Real 5-Column Category Grid inside #F4EFE1 paper card */}
              <div
                style={{
                  background: '#F4EFE1',
                  borderRadius: 20,
                  padding: '10px 8px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: 6,
                }}
              >
                {REAL_CATEGORIES.map((cat, idx) => {
                  const selected = idx === 0 && foodSelected;
                  return (
                    <div
                      key={cat.name}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 5,
                        padding: '8px 2px',
                        borderRadius: 13,
                        background: selected ? '#FAF2DE' : 'transparent',
                        border: `2px solid ${selected ? '#885611' : 'transparent'}`,
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        style={{
                          width: 54,
                          height: 54,
                          borderRadius: 15,
                          background: cat.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Img src={asset(cat.icon)} style={{ width: 52, height: 52, objectFit: 'contain' }} />
                      </div>
                      <span style={{ fontFamily: fontCn, fontWeight: 600, fontSize: 18, color: '#2C2A52' }}>
                        {cat.name}
                      </span>
                    </div>
                  );
                })}
                {/* Real 自定义 button cell */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 5,
                    padding: '8px 2px',
                  }}
                >
                  <div
                    style={{
                      width: 54,
                      height: 54,
                      borderRadius: 15,
                      background: '#EDE5D2',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: fontCn,
                      fontWeight: 700,
                      fontSize: 32,
                      color: '#885611',
                    }}
                  >
                    ＋
                  </div>
                  <span style={{ fontFamily: fontCn, fontWeight: 600, fontSize: 18, color: '#2C2A52' }}>自定义</span>
                </div>
              </div>

              {/* Real Dining Scene Tag Row (appears when 餐饮 is selected!) */}
              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  height: 40,
                  alignItems: 'center',
                  opacity: foodSelected ? clamp01(ramp(t, 3.64, 0.2)) : 0,
                  transform: `translateY(${foodSelected ? 0 : -8}px)`,
                }}
              >
                {REAL_SCENES.map((label) => {
                  const sel = label === '堂食';
                  return (
                    <span
                      key={label}
                      style={{
                        padding: '6px 18px',
                        borderRadius: 999,
                        background: sel ? '#885611' : '#FFFDF6',
                        border: `1.5px solid ${sel ? '#F2CF79' : '#CFC1A7'}`,
                        fontFamily: fontCn,
                        fontWeight: sel ? 700 : 500,
                        fontSize: 19,
                        color: sel ? '#FFFDF6' : '#45564C',
                      }}
                    >
                      {label}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Real Footer: Two-col Merchant & Note + 4x3 NumberPad + 取消 / 保存 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Two-column fields: 商户 / 备注 */}
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { label: '商户', val: '一食堂' },
                  { label: '备注', val: '早餐' },
                ].map((f) => (
                  <div key={f.label} style={{ flex: 1 }}>
                    <div style={{ fontFamily: fontCn, fontSize: 17, color: '#45564C', marginBottom: 4 }}>{f.label}</div>
                    <div
                      style={{
                        background: '#FFFDF6',
                        border: '1.5px solid #CFC1A7',
                        borderRadius: 12,
                        padding: '10px 14px',
                        fontFamily: fontCn,
                        fontSize: 21,
                        fontWeight: 600,
                        color: '#26342D',
                      }}
                    >
                      {f.val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Real 4×3 NumberPad (1-9, ., 0, ⌫) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 7 }}>
                {REAL_PAD_KEYS.map((k) => (
                  <div
                    key={k}
                    style={{
                      height: 58,
                      borderRadius: 14,
                      background: '#FFFDF6',
                      border: '1.5px solid #CFC1A7',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: fontCn,
                      fontWeight: 700,
                      fontSize: 26,
                      color: '#26342D',
                    }}
                  >
                    {k}
                  </div>
                ))}
              </div>

              {/* Real rowButtons: 取消 (secondary) + 保存 (primary golden gradient #FFDC7D -> #F5C34E, border #B9840F) */}
              <div style={{ display: 'flex', gap: 12, marginTop: 2 }}>
                <div style={{ flex: 1, borderRadius: 16, background: '#AF7F33', paddingBottom: 4 }}>
                  <div
                    style={{
                      height: 62,
                      borderRadius: 16,
                      background: 'linear-gradient(180deg, #FFFDF6 0%, #F8F4E9 100%)',
                      border: '1.5px solid #AF7F33',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: fontCn,
                      fontWeight: 700,
                      fontSize: 24,
                      color: '#26342D',
                      boxSizing: 'border-box',
                    }}
                  >
                    取消
                  </div>
                </div>
                <div
                  style={{
                    flex: 1,
                    borderRadius: 16,
                    background: '#B9840F',
                    paddingBottom: 4,
                    transform: `scale(${savePress})`,
                  }}
                >
                    <div
                      style={{
                        height: 62,
                        borderRadius: 16,
                        background: 'linear-gradient(180deg, #FFDC7D 0%, #F5C34E 100%)',
                        border: '1.5px solid #B9840F',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: fontCn,
                        fontWeight: 800,
                        fontSize: 25,
                        color: '#2B1F3D',
                        boxSizing: 'border-box',
                      }}
                    >
                      {saved ? '已保存 ✓' : '保存'}
                    </div>
                </div>
              </div>
            </div>
          </div>
        </PhoneFrame3D>
      ) : null}

      {/* Interactive Finger Taps aligned cleanly to 餐饮 cell & 保存 button inside the real AddEntrySheet! */}
      <TapRipple t={t} tapAt={3.64} x={335} y={840} fromX={445} fromY={1020} />
      <TapRipple t={t} tapAt={4.55} x={685} y={1582} fromX={365} fromY={880} />

      {/* Beat 3: BREAKOUT Receipt -> Mid-Air Morph into Isometric Canteen! */}
      {t >= 4.9 ? (
        <>
          <KineticTitle
            t={t}
            fps={fps}
            start={5.1}
            end={7.0}
            title="记一笔 · 盖一栋楼"
            subtitle="真实消费，秒变精致校园建筑"
            y={255}
            size={84}
            accent={theme.logoGreen}
            plate
          />

          {/* Soaring Receipt dissolving into gold light */}
          {morphK < 0.85 ? (
            <div
              style={{
                position: 'absolute',
                left: flyPos.x,
                top: flyPos.y,
                zIndex: 62,
                opacity: clamp01((t - 4.9) / 0.2) * (1 - morphK),
                transform: `translate(-50%, -50%) rotate(${-14 + flyK * 24}deg) scale(${0.62 + 0.65 * flyK})`,
              }}
            >
              <Receipt data={RECEIPTS[0]} width={350} glow={clamp01(flyK * 1.4)} />
            </div>
          ) : null}

          {/* Magical Transformation Flash & Confetti */}
          <ConfettiBurst x={540} y={840} t={t} hitAt={5.95} scale={1.15} />

          {/* Morphing into our gleaming 2.5D Isometric Canteen! */}
          {t >= 5.9 ? (
            <div
              style={{
                position: 'absolute',
                left: 540,
                top: 860 + diveK * 360,
                width: 680,
                height: 680,
                zIndex: 64,
                opacity: clamp01(morphK * 1.5),
                transform: `translate(-50%, -50%) scale(${0.35 + 0.65 * morphK + diveK * 0.55}) rotate(${(1 - morphK) * -14}deg)`,
                filter: 'drop-shadow(0 32px 48px rgba(136,86,17,0.28))',
              }}
            >
              <Img
                src={asset(v2Asset('b-canteen-lv1.png'))}
                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            </div>
          ) : null}

          {/* Sparkles orbiting the newly born building */}
          {t >= 5.95 ? (
            <>
              <SparkleStar x={250} y={710} size={64} rotate={t * 90} opacity={morphK * (1 - diveK)} />
              <SparkleStar x={830} y={770} size={52} color="#52AEB8" rotate={-t * 110} opacity={morphK * (1 - diveK)} />
              <SparkleStar x={770} y={1060} size={46} rotate={t * 70} opacity={morphK * (1 - diveK)} />
            </>
          ) : null}

          {/* Xiaohe cheering at the bottom */}
          <XiaoheActor
            t={t}
            fps={fps}
            src="xiaohe-reward.png"
            size={320}
            x={540}
            y={1565}
            start={5.85}
            end={7.0}
            from="bottom"
            hopAmp={18}
          />
        </>
      ) : null}
    </AbsoluteFill>
  );
};
