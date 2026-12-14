// 账目小票：代码绘制的「记账」视觉符号，全片把「记一笔账」具象成一张小票。
import React from 'react';
import { Img } from 'remotion';
import { asset } from '../campus/art';
import { fontCn, fontFamily, theme } from '../theme';

export interface ReceiptData {
  title: string;
  amount: string;
  category: string;
  mascot: string;
  income?: boolean;
}

/** 片中用到的 5 张小票；同一批小票在开场落下，随后飞进校园变成楼。 */
export const RECEIPTS: readonly ReceiptData[] = [
  { title: '早餐', amount: '¥5.00', category: '餐饮', mascot: 'category-mascots/food-mascot-original.png' },
  { title: '地铁', amount: '¥3.00', category: '交通', mascot: 'category-mascots/transport-mascot.png' },
  { title: '打印', amount: '¥1.20', category: '学习', mascot: 'category-mascots/study-mascot-original.png' },
  { title: '奶茶', amount: '¥12.50', category: '购物', mascot: 'category-mascots/shopping-mascot.png' },
  { title: '兼职', amount: '+¥80.00', category: '兼职', mascot: 'category-mascots/part-time-mascot-v2.png', income: true },
];

const ZIGZAG = 18;

/** 底部锯齿：让小票像撕下来的纸。 */
function Zigzag({ width, color }: { width: number; color: string }) {
  const teeth = Math.max(2, Math.round(width / 26));
  const step = width / teeth;
  let d = `M0 0H${width}`;
  for (let i = teeth; i > 0; i--) d += `L${(i - 0.5) * step} ${ZIGZAG}L${(i - 1) * step} 0`;
  return (
    <svg width={width} height={ZIGZAG} style={{ display: 'block', marginTop: -1 }}>
      <path d={`${d}Z`} fill={color} />
    </svg>
  );
}

export interface ReceiptProps {
  data: ReceiptData;
  width?: number;
  /** 整体缩放（以中心为原点）。 */
  scale?: number;
  rotate?: number;
  opacity?: number;
  /** 高亮描边：飞进校园时用。 */
  glow?: number;
  style?: React.CSSProperties;
}

export const Receipt: React.FC<ReceiptProps> = ({ data, width = 300, scale = 1, rotate = 0, opacity = 1, glow = 0, style }) => {
  const k = width / 300;
  return (
    <div
      style={{
        width, opacity, transform: `rotate(${rotate}deg) scale(${scale})`, transformOrigin: '50% 50%',
        filter: `drop-shadow(0 ${14 * k}px ${22 * k}px rgba(56,42,21,0.16))${glow > 0 ? ` drop-shadow(0 0 ${24 * glow}px rgba(245,195,78,${0.9 * glow}))` : ''}`,
        ...style,
      }}
    >
      <div style={{ background: theme.paper, borderRadius: `${22 * k}px ${22 * k}px 0 0`, padding: `${22 * k}px ${24 * k}px ${18 * k}px` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 * k }}>
          <Img src={asset(data.mascot)} style={{ width: 78 * k, height: 78 * k, flexShrink: 0 }} />
          <div style={{ fontFamily: fontCn, fontWeight: 700, fontSize: 40 * k, color: theme.ink, lineHeight: 1.1 }}>{data.title}</div>
        </div>
        <div style={{
          marginTop: 12 * k, fontFamily, fontWeight: 600, fontSize: 58 * k, lineHeight: 1.05,
          color: data.income ? theme.success : theme.ink, letterSpacing: -1,
        }}>{data.amount}</div>
        <div style={{ marginTop: 14 * k, borderTop: `3px dashed ${theme.border}`, paddingTop: 12 * k, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{
            fontFamily: fontCn, fontWeight: 700, fontSize: 24 * k, color: theme.inkSoft,
            background: theme.paperMuted, borderRadius: 999, padding: `${4 * k}px ${14 * k}px`,
          }}>{data.category}</span>
          <span style={{ fontFamily, fontWeight: 500, fontSize: 22 * k, color: theme.muted }}>今日</span>
        </div>
      </div>
      <Zigzag width={width} color={theme.paper} />
    </div>
  );
};
