// 配色全部取自 app 的浅色主题（app/src/theme/homeColors.ts 的 lightHomeColors、tokens.ts）
// 与启动图 splash-c-campus-tile-v3.png 的实测取色，保证视频与新版界面同一套色调。
export const theme = {
  /** 视频底色 = 启动图背景实测值，叠启动图时不会有色块边界。 */
  cream: '#F6F1E8',
  creamDeep: '#EDE5D2',
  paper: '#FFFDF6',
  paperMuted: '#EFEADC',
  ink: '#26342D',
  inkSoft: '#45564C',
  muted: '#60685A',
  border: '#CFC1A7',
  gold: '#885611',
  goldBorder: '#AF7F33',
  goldFill: '#F2CF79',
  onGold: '#382A15',
  success: '#236543',
  danger: '#A23641',
  dangerFill: '#BA4E56',
  /** 记账按钮 / 预算进度条的青绿。 */
  teal: '#52AEB8',
  /** 预算面板与进度条（App 首页浅色主题）。 */
  budgetPanel: '#FAF2DE',
  budgetEdge: '#E0CCA2',
  progressTrack: '#F0EBDF',
  warningFill: '#C89A3C',
  /** 启动图里 CampusLedger 字样的深绿。 */
  logoGreen: '#14592C',
  yellow: '#F5C34E',
  yellowHigh: '#FFDC7D',
  onYellow: '#2B1F3D',
} as const;

/** 拉丁字母与数字用 Fredoka（App 预留的展示字体），中文回落到 Noto Sans SC。 */
export const fontFamily = "'Fredoka', 'Noto Sans SC', sans-serif";
export const fontCn = "'Noto Sans SC', sans-serif";
