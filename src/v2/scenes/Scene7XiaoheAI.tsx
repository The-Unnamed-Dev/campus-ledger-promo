// Scene 7 (56.36 – 70.91s, ~14.5s): 小禾 AI 助手 · 聪明记账更懂你
// Part A (56.36–63.64s): 账单导入 + AI 扫描自动分类（原始杂乱账单 → 扫描光束一扫秒贴小禾分类标签 → 同步建楼！）
// Part B (63.64–70.91s): 小禾消费问答（真实浅色对话界面 + 脱敏保护徽章 + 流式账单分析 + 预算晴天建议！）
import React from 'react';
import { AbsoluteFill, Easing, Img } from 'remotion';
import { asset } from '../../campus/art';
import { fontCn, fontFamily, theme } from '../../theme';
import { Backdrop } from '../Backdrop';
import { ConfettiBurst, SparkleStar } from '../Effects';
import { KineticTitle, SpeechBubble, StagePill, StoryCard, TapRipple, XiaoheActor } from '../InteractiveUI';
import { breathe, clamp01, popIn, ramp, sceneFade } from '../motion';
import { SCENES } from '../timeline';

const RAW_BILLS = [
  {
    merchant: '瑞幸咖啡（校南门店）',
    time: '今天 08:42 · 微信账单',
    amount: '-¥19.00',
    cat: '餐饮',
    building: '→ 食堂窗口',
    icon: 'category-mascots/food-mascot-original.png',
    color: '#D96B2B',
    bg: '#FDEEE4',
    classifyAt: 59.15,
  },
  {
    merchant: '校园快印 · 毕业论文装订',
    time: '今天 11:15 · 微信账单',
    amount: '-¥12.50',
    cat: '学习',
    building: '→ 校园书店',
    icon: 'category-mascots/study-mascot-original.png',
    color: '#2F6C8F',
    bg: '#E5F2F8',
    classifyAt: 59.65,
  },
  {
    merchant: '地铁扫码 · 校园通勤',
    time: '今天 14:20 · 微信账单',
    amount: '-¥4.00',
    cat: '交通',
    building: '→ 单车棚',
    icon: 'category-mascots/transport-mascot.png',
    color: '#2B848E',
    bg: '#E2F4F5',
    classifyAt: 60.15,
  },
  {
    merchant: '菜鸟驿站 · 生活日用品',
    time: '今天 18:05 · 微信账单',
    amount: '-¥28.00',
    cat: '购物',
    building: '→ 小卖部',
    icon: 'category-mascots/shopping-mascot.png',
    color: '#236543',
    bg: '#E3F4E8',
    classifyAt: 60.65,
  },
] as const;

const AI_ANSWER_LINES = [
  '本月奶茶与夜宵共支出 ¥131.50（占餐饮 28%），',
  '比上月足足省了 ¥42.00，太棒啦！',
  '当前月度预算已用 58%，剩余 ¥630，',
  '稳稳守住 ☀️ 晴天校园，产币加成 +10% 持续生效！',
];

export const Scene7XiaoheAI: React.FC<{ t: number; fps: number }> = ({ t, fps }) => {
  const { start, end } = SCENES.ai;
  if (t < start - 0.15 || t > end + 0.3) return null;

  const env = sceneFade(t, start, end, 0.25, 0.3);

  const partA = t < 63.8;
  const partAOut = 1 - ramp(t, 63.25, 0.4, Easing.in(Easing.cubic));
  const partBIn = ramp(t, 63.45, 0.38);

  // Part A: AI scan beam sweeping down over the 4 bill rows (58.64s -> 61.1s)
  const scanK = ramp(t, 58.64, 2.35, Easing.inOut(Easing.sin));
  const scanning = t >= 58.64 && t <= 61.1;
  const allClassified = t >= 61.2;
  const cardAIn = popIn(t, 56.65, fps, { damping: 12, stiffness: 175 });

  // Part B: Chat UI timings (63.64s -> 70.91s)
  const chatIn = popIn(t, 63.72, fps, { damping: 12, stiffness: 175 });
  const sent = t >= 64.55;
  const thinking = t >= 64.95 && t < 65.91;
  const replyIn = popIn(t, 65.91, fps, { damping: 12, stiffness: 185 });
  // Smooth typewriter reveal across AI answer characters
  const fullAnswer = AI_ANSWER_LINES.join('\n');
  const revealChars = t >= 65.91 ? Math.floor(ramp(t, 65.91, 2.6, Easing.out(Easing.quad)) * fullAnswer.length) : 0;
  const visibleText = fullAnswer.slice(0, revealChars);

  return (
    <AbsoluteFill style={{ opacity: env }}>
      <Backdrop t={t} mood="ai" sunbeams={0.55} isoGrid={0.6} petals={0.45} clouds={0.65} />

      {/* ================= PART A: AI BILL AUTO-CLASSIFICATION ================= */}
      {partA ? (
        <div style={{ position: 'absolute', inset: 0, opacity: partAOut }}>
          <StagePill t={t} fps={fps} start={56.45} end={63.2} text="✦ 不止好玩，更聪明 · 小禾 AI 助手 ✦" y={142} tone="teal" />
          <KineticTitle
            t={t}
            fps={fps}
            start={56.6}
            end={63.2}
            title="微信导入 · AI 秒级分类"
            subtitle="杂乱账单自动归类，一键同步建校园"
            y={280}
            size={74}
            accent={theme.logoGreen}
            plate
          />

          {/* Detective Xiaohe holding Magnifying Glass hovering top-right of card */}
          <XiaoheActor
            t={t}
            fps={fps}
            src="xiaohe-classification.png"
            size={280}
            x={875}
            y={500}
            start={56.8}
            end={63.25}
            from="right"
            hopAmp={10}
            tiltDeg={5}
            zIndex={84}
          />

          {/* 3D Tilted Bill Classification Panel */}
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: 1030,
              width: 930,
              zIndex: 45,
              opacity: clamp01(cardAIn * 1.6),
              transform: `translate(-50%, -50%) perspective(1400px) rotateY(${(1 - cardAIn) * -14 + Math.sin(t * 1.6) * 2.5}deg) translateY(${(1 - cardAIn) * 90}px)`,
            }}
          >
            <StoryCard pad="30px 30px 32px" radius={46} style={{ position: 'relative', overflow: 'hidden' }}>
              {/* Header row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: allClassified ? theme.success : theme.teal,
                    }}
                  />
                  <span style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 38, color: theme.ink }}>
                    {allClassified ? 'AI 自动分类完成 ✓' : scanning ? '小禾 AI 正在智能识别…' : '待分类导入账单（4 笔）'}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: fontCn,
                    fontWeight: 800,
                    fontSize: 24,
                    color: theme.teal,
                    background: '#E3F4F5',
                    border: `2px solid ${theme.teal}`,
                    borderRadius: 999,
                    padding: '6px 18px',
                  }}
                >
                  脱敏处理
                </span>
              </div>

              {/* 4 Bill Rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, position: 'relative' }}>
                {RAW_BILLS.map((bill, idx) => {
                  const done = t >= bill.classifyAt;
                  const badgePop = popIn(t, bill.classifyAt, fps, { damping: 9, stiffness: 240, mass: 0.55 });
                  return (
                    <div
                      key={idx}
                      style={{
                        background: done ? '#FFFDF8' : theme.paperMuted,
                        border: `3px solid ${done ? bill.color : theme.border}`,
                        borderRadius: 28,
                        padding: '18px 22px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18,
                        boxShadow: done ? '0 8px 0 rgba(56,42,21,0.1)' : 'none',
                        transform: `scale(${done ? 1 + (1 - Math.min(1, badgePop)) * 0.05 : 1})`,
                      }}
                    >
                      {/* Left Icon: '?' before scan -> Adorable Category Xiaohe after scan! */}
                      <div
                        style={{
                          width: 86,
                          height: 86,
                          borderRadius: 24,
                          background: done ? bill.bg : '#E5DFD0',
                          border: `2.5px solid ${done ? bill.color : theme.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          transform: `scale(${done ? 0.72 + 0.28 * badgePop : 1})`,
                        }}
                      >
                        {done ? (
                          <Img src={asset(bill.icon)} style={{ width: 74, height: 74, objectFit: 'contain' }} />
                        ) : (
                          <span style={{ fontFamily, fontWeight: 700, fontSize: 44, color: theme.muted }}>?</span>
                        )}
                      </div>

                      {/* Middle Merchant Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: fontCn,
                            fontWeight: 900,
                            fontSize: 33,
                            color: theme.ink,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {bill.merchant}
                        </div>
                        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
                          {done ? (
                            <>
                              <span
                                style={{
                                  background: bill.color,
                                  color: '#FFFFFF',
                                  borderRadius: 999,
                                  padding: '3px 16px',
                                  fontFamily: fontCn,
                                  fontWeight: 800,
                                  fontSize: 23,
                                }}
                              >
                                {bill.cat}
                              </span>
                              <span style={{ fontFamily: fontCn, fontWeight: 800, fontSize: 23, color: theme.logoGreen }}>
                                {bill.building}
                              </span>
                            </>
                          ) : (
                            <span style={{ fontFamily: fontCn, fontWeight: 600, fontSize: 23, color: theme.muted }}>
                              {bill.time}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Amount */}
                      <div style={{ fontFamily, fontWeight: 700, fontSize: 38, color: theme.ink, flexShrink: 0 }}>
                        {bill.amount}
                      </div>
                    </div>
                  );
                })}

                {/* Glowing AI Scanner Beam sweeping cleanly down the list */}
                {scanning ? (
                  <div
                    style={{
                      position: 'absolute',
                      left: -30,
                      right: -30,
                      top: `${scanK * 100}%`,
                      height: 18,
                      background: 'linear-gradient(90deg, rgba(82,174,184,0), #52AEB8 22%, #FFD86B 50%, #52AEB8 78%, rgba(82,174,184,0))',
                      boxShadow: '0 0 36px 10px rgba(82,174,184,0.55)',
                      borderRadius: 999,
                      zIndex: 55,
                      pointerEvents: 'none',
                    }}
                  />
                ) : null}
              </div>

              {/* Bottom Sync Banner */}
              <div
                style={{
                  marginTop: 26,
                  height: 88,
                  borderRadius: 999,
                  background: allClassified ? theme.success : theme.paperMuted,
                  border: `3.5px solid ${allClassified ? '#16452C' : theme.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: fontCn,
                  fontWeight: 900,
                  fontSize: 36,
                  color: allClassified ? '#FFFFFF' : theme.muted,
                  transform: `scale(${allClassified ? 1 + (1 - Math.min(1, popIn(t, 61.59, fps))) * 0.08 : 1})`,
                }}
              >
                {allClassified ? '4 笔账单已分类 · 自动同步校园盖楼 ✨' : 'AI 智能识别商户与分类中...'}
              </div>
            </StoryCard>
          </div>

          <ConfettiBurst x={540} y={1360} t={t} hitAt={61.59} scale={0.95} />
        </div>
      ) : null}

      {/* ================= PART B: XIAOHE AI SPENDING Q&A ================= */}
      {t >= 63.4 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: partBIn }}>
          <StagePill t={t} fps={fps} start={63.65} end={70.5} text="小禾消费问答 · 懂你的 AI 财务搭子" y={142} tone="green" />
          <KineticTitle
            t={t}
            fps={fps}
            start={63.8}
            end={70.5}
            title="随时发问 · 秒懂花销"
            subtitle="流式智能分析 + 敏感信息脱敏守护"
            y={280}
            size={78}
            accent={theme.ink}
            plate
          />

          {/* 3D Tilted Light-Theme AI Chat Container */}
          <div
            style={{
              position: 'absolute',
              left: 540,
              top: 1030,
              width: 930,
              zIndex: 45,
              opacity: clamp01(chatIn * 1.6),
              transform: `translate(-50%, -50%) perspective(1400px) rotateY(${(1 - chatIn) * 14 + breathe(t, 4.5, 2.2)}deg) translateY(${(1 - chatIn) * 90}px)`,
            }}
          >
            <StoryCard pad="30px 30px 28px" radius={46}>
              {/* Chat Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingBottom: 20,
                  borderBottom: `2.5px solid ${theme.paperMuted}`,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: '50%',
                      background: '#E8F7E5',
                      border: `3px solid ${theme.goldBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    <Img src={asset('xiaohe-reward.png')} style={{ width: 64, height: 64, objectFit: 'contain' }} />
                  </div>
                  <div>
                    <div style={{ fontFamily: fontCn, fontWeight: 900, fontSize: 36, color: theme.ink }}>小禾 AI 助手</div>
                    <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 23, color: theme.success }}>
                      ● 在线 · 已连接脱敏账本
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    background: '#E4F1E8',
                    border: `2px solid ${theme.success}`,
                    borderRadius: 999,
                    padding: '6px 18px',
                    fontFamily: fontCn,
                    fontWeight: 800,
                    fontSize: 22,
                    color: theme.success,
                  }}
                >
                  隐私脱敏保护
                </span>
              </div>

              {/* Chat Thread Area */}
              <div style={{ marginTop: 26, minHeight: 620, display: 'flex', flexDirection: 'column', gap: 24 }}>
                {/* User Question Bubble (Gold gradient — faithful to lightChatColors!) */}
                {sent ? (
                  <div
                    style={{
                      alignSelf: 'flex-end',
                      maxWidth: '82%',
                      background: `linear-gradient(135deg, ${theme.yellowHigh}, ${theme.goldFill})`,
                      border: `3px solid ${theme.goldBorder}`,
                      borderRadius: '32px 32px 10px 32px',
                      padding: '20px 28px',
                      fontFamily: fontCn,
                      fontWeight: 800,
                      fontSize: 34,
                      lineHeight: 1.4,
                      color: theme.onGold,
                      boxShadow: '0 8px 0 rgba(175,127,51,0.18)',
                      transform: `scale(${0.75 + 0.25 * popIn(t, 64.55, fps)})`,
                      transformOrigin: '100% 100%',
                    }}
                  >
                    这个月奶茶和夜宵花了多少？预算还稳吗？
                  </div>
                ) : null}

                {/* Thinking Status */}
                {thinking ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div
                      style={{
                        background: theme.paperMuted,
                        border: `2.5px solid ${theme.border}`,
                        borderRadius: 26,
                        padding: '16px 26px',
                        fontFamily: fontCn,
                        fontWeight: 700,
                        fontSize: 30,
                        color: theme.inkSoft,
                      }}
                    >
                      小禾正在翻看脱敏账单{'.'.repeat(1 + (Math.floor(t * 6) % 3))}
                    </div>
                  </div>
                ) : null}

                {/* Streaming AI Reply Bubble */}
                {t >= 65.91 ? (
                  <div
                    style={{
                      alignSelf: 'flex-start',
                      width: '94%',
                      background: '#FFFDF6',
                      border: `3.5px solid ${theme.teal}`,
                      borderRadius: '10px 34px 34px 34px',
                      padding: '26px 28px',
                      boxShadow: '0 10px 0 rgba(82,174,184,0.15)',
                      opacity: clamp01(replyIn * 1.6),
                      transform: `translateY(${(1 - replyIn) * 24}px)`,
                    }}
                  >
                    {/* Summary KPI Mini Strip */}
                    <div style={{ display: 'flex', gap: 14, marginBottom: 18 }}>
                      <div
                        style={{
                          flex: 1,
                          background: theme.budgetPanel,
                          border: `2px solid ${theme.budgetEdge}`,
                          borderRadius: 20,
                          padding: '12px 18px',
                        }}
                      >
                        <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 22, color: theme.inkSoft }}>
                          奶茶 & 夜宵
                        </div>
                        <div style={{ fontFamily, fontWeight: 700, fontSize: 42, color: theme.gold }}>¥131.5</div>
                      </div>
                      <div
                        style={{
                          flex: 1,
                          background: '#E5F4EB',
                          border: `2px solid ${theme.success}`,
                          borderRadius: 20,
                          padding: '12px 18px',
                        }}
                      >
                        <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 22, color: theme.inkSoft }}>
                          较上月节省
                        </div>
                        <div style={{ fontFamily, fontWeight: 700, fontSize: 42, color: theme.success }}>-¥42.0</div>
                      </div>
                    </div>

                    {/* Streaming Answer Text */}
                    <div
                      style={{
                        fontFamily: fontCn,
                        fontWeight: 700,
                        fontSize: 31,
                        lineHeight: 1.5,
                        color: theme.ink,
                        whiteSpace: 'pre-line',
                        minHeight: 185,
                      }}
                    >
                      {visibleText}
                      {revealChars < fullAnswer.length ? (
                        <span style={{ color: theme.teal, fontWeight: 900 }}>▌</span>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Input Bar at Bottom */}
              <div
                style={{
                  marginTop: 18,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  background: theme.paperMuted,
                  border: `3px solid ${theme.border}`,
                  borderRadius: 999,
                  padding: '10px 14px 10px 28px',
                }}
              >
                <span style={{ flex: 1, fontFamily: fontCn, fontWeight: 600, fontSize: 28, color: theme.muted }}>
                  {sent ? '继续问问小禾吧...' : '这个月奶茶和夜宵花了多少？'}
                </span>
                <div
                  style={{
                    background: theme.teal,
                    color: '#FFFFFF',
                    borderRadius: 999,
                    padding: '12px 30px',
                    fontFamily: fontCn,
                    fontWeight: 900,
                    fontSize: 28,
                    transform: `scale(${t >= 64.5 && t < 64.72 ? 0.92 : 1})`,
                  }}
                >
                  发送
                </div>
              </div>
            </StoryCard>
          </div>

          <TapRipple t={t} tapAt={64.55} x={885} y={1450} fromX={770} fromY={1580} />

          {/* Cheering Checkmark Xiaohe */}
          <XiaoheActor
            t={t}
            fps={fps}
            src="xiaohe-import-success.png"
            size={285}
            x={875}
            y={1660}
            start={68.0}
            end={70.65}
            from="right"
            hopAmp={15}
            zIndex={84}
          />
          <SpeechBubble
            t={t}
            fps={fps}
            start={68.3}
            end={70.6}
            x={95}
            y={1595}
            width={635}
            tail="right"
            text="会记账，更能帮你省出好天气！"
            zIndex={84}
          />
          <SparkleStar x={140} y={530} size={56} rotate={t * 80} />
          <SparkleStar x={950} y={620} size={48} color="#52AEB8" rotate={-t * 95} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
