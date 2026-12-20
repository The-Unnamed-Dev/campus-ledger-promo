# 青禾记账 · CampusLedger 宣传视频工程

本项目使用 **Remotion** + 精绘 **2.5D 立体校园岛素材** + **原创 132 BPM 卡点配乐与拟真音效**，为「青禾记账（CampusLedger）」生成 1080×1920 竖屏宣传视频（总时长 **88.7 秒**，30fps）。

## 观看成片

[<img src="out/campus-ledger-cover-weather.png" width="270" alt="青禾记账宣传片，点击观看" />](out/campus-ledger-promo.mp4)

[观看高清成片](out/campus-ledger-promo.mp4) · [下载天气版封面](out/campus-ledger-cover-weather.png)

运行 `npm run render` 后，Remotion 自带的 FFmpeg 会把天气版 PNG 嵌入 MP4。只认视频首帧的平台可在上传时单独选择这张封面。

## 原创配乐《青禾的一天》

[纯音乐](public/audio/bgm.wav)和[交互音效](public/audio/sfx.wav)是两条独立的立体声音轨。成片使用 78% 的配乐音量和 100% 的音效音量。钢琴在片头奏出六音主题，盖楼时木管和小军鼓接奏，六次收币声组成一句短旋律。天气段落后用四小节演示首页外观切换，竖琴随日出上行，木管在赛季结算时重新奏响主题。

旋律、和声和编排见 [score.mjs](scripts/score.mjs)。乐器单音取自 [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e)（CC0 1.0），已裁剪和调音，原始文件名见 [orchestra.json](scripts/instruments/orchestra.json)。工程内已包含渲染所需的音色，运行 `npm run audio` 可离线重新生成两条音轨。

## 分镜概览（88.7s · 132 BPM）

| 分镜 | 时间 | 核心内容 |
|---|---|---|
| **封面片头** | `0.0s – 4.0s` | 小禾从天气版封面起跳，翻开绿账本，纸张分三折伸出。第 3.2 秒接入正文，小禾落地后继续拉长账单 |
| **01. 破框开场 Hook** | `3.2s – 10.5s` | 小禾拉出长账单 → 3D 倾斜手机 1:1 还原真实浅色「记一笔」界面 → 小票破框飞出变身立体食堂 |
| **02. 记账盖楼连击** | `10.5s – 21.4s` | 特写食堂砸落冒烟 + 小禾欢呼 → 甩镜拉远，5 笔日常消费卡点连击铺满立体浮空岛（`5/5`） |
| **03. 高能合成进化** | `21.4s – 34.1s` | 聚光旋转台视角：两栋 Lv1 食堂合体进化为二层红灯笼 Lv5「风味餐厅」→ 3D 轮播 5 大满级立体地标 |
| **04. 同学打工产币** | `34.1s – 43.2s` | 低视角街头景深：点击 3D 同学卡入住派工 → 小人漫步校园，3D 旋转青禾币喷涌入金库 |
| **05. 预算控天气** | `43.2s – 52.3s` | 月度预算条联动晴/阴/雨光影反转（含打伞着急小禾）→ 守住预算破云见彩虹 |
| **首页外观切换** | `52.3s – 59.6s` | 点选暗色，夜幕从按钮展开，窗灯依次点亮。切回亮色，月落日出后接入赛季结算 |
| **06. 赛季校史馆** | `59.6s – 66.8s` | 大广角航拍繁华大岛 → 快门闪白定格 3D 拍立得合影，叠出校史馆历月记忆 |
| **07. 小禾 AI 助手** | `66.8s – 81.4s` | 微信账单导入 + AI 光束自动分类同步建楼 + 小禾流式消费问答与脱敏隐私守护 |
| **08. 品牌终章** | `81.4s – 88.7s` | 精致浮空主岛 + 欢呼小禾 + 「青禾记账 · CampusLedger」品牌口号收尾 |

## 关键帧预览

| 1:1 真实记账界面 | 5 笔连击满岛 | Lv5 合成进化 | 预算雨天与打伞小禾 | AI 自动分类 | 品牌终章 |
| :---: | :---: | :---: | :---: | :---: | :---: |
| ![记一笔](out/stills/t004.10.jpg) | ![五栋连击](out/stills/t016.70.jpg) | ![合成升级](out/stills/t023.60.jpg) | ![超支雨天](out/stills/t046.50.jpg) | ![AI分类](out/stills/t060.20.jpg) | ![终章](out/stills/t075.50.jpg) |

## 本地预览与重新渲染

```bash
# 1. 安装依赖
npm install

# 2. 启动 Remotion Studio 实时预览与逐帧调试
npm start

# 3. 仅重新合成配乐与音效（输出至 public/audio/bgm.wav、sfx.wav）
npm run audio

# 4. TypeScript 类型检查
npm run typecheck

# 5. 渲染最终高清 MP4（输出至 out/campus-ledger-promo.mp4）
npm run render
```

## 目录结构

```text
├── out/
│   ├── campus-ledger-cover-weather.png  # 竖版封面
│   ├── campus-ledger-promo.mp4   # 最终高清宣传片成片
│   └── stills/                   # 关键分镜抽帧预览图
├── public/
│   ├── assets/                   # 小禾、分类图标、v2 精绘 2.5D 立体校园岛与建筑素材
│   ├── audio/                    # 代码合成的 132 BPM BGM 与卡点交互音效
│   └── fonts/                    # Fredoka 与 Noto Sans SC 字体
├── scripts/
│   ├── gen-bgm.mjs               # 原创配乐与交互音效合成脚本
│   ├── score.mjs                 # 《青禾的一天》分镜乐谱
│   ├── ensemble.mjs              # 乐器采样播放与立体声混响
│   ├── instruments/              # 单音采样和索引
│   ├── stills.mjs                # 批量静帧抽帧验收脚本
│   └── process-v2-assets.py      # 2.5D 素材透明通道与去白边处理脚本
└── src/
    ├── Promo.tsx                 # 宣传片总装入口
    ├── timeline.json             # 全局时间轴与音效事件表（132 BPM / 88.7s）
    └── v2/                       # 新版 2.5D 场景、运镜、粒子动效与交互组件
```
