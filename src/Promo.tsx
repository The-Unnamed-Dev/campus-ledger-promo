// 青禾记账 · CampusLedger 精绘 2.5D 宣传片总装
// 60s 校园经营闭环 + 14.5s 小禾 AI 助手 + 品牌终章（答辩/路演风格）
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme } from './theme';
import { COVER_LEAD_SECONDS, CoverIntro } from './v2/CoverIntro';
import { WhipWipe } from './v2/Effects';
import { Scene1Hook } from './v2/scenes/Scene1Hook';
import { Scene2BuildCombo } from './v2/scenes/Scene2BuildCombo';
import { Scene3MergeEvo } from './v2/scenes/Scene3MergeEvo';
import { Scene4Citizens } from './v2/scenes/Scene4Citizens';
import { Scene5Weather } from './v2/scenes/Scene5Weather';
import { Scene6Season } from './v2/scenes/Scene6Season';
import { Scene7XiaoheAI } from './v2/scenes/Scene7XiaoheAI';
import { Scene8Outro } from './v2/scenes/Scene8Outro';
import { NIGHT_DURATION, SCENES } from './v2/timeline';

type PromoProps = { bgm?: number; sfx?: number };

const PromoBody: React.FC<PromoProps> = ({ bgm = 0.78, sfx = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // The post-weather scenes keep their original cue times on the source timeline.
  const afterNight = t - NIGHT_DURATION;

  return (
    <AbsoluteFill style={{ background: theme.cream, overflow: 'hidden' }}>
      <Scene1Hook t={t} fps={fps} />
      <Scene2BuildCombo t={t} fps={fps} />
      <Scene3MergeEvo t={t} fps={fps} />
      <Scene4Citizens t={t} fps={fps} />
      <Scene5Weather t={t} fps={fps} />
      <Scene6Season t={afterNight} fps={fps} />
      <Scene7XiaoheAI t={afterNight} fps={fps} />
      <Scene8Outro t={afterNight} fps={fps} />

      {/* Snappy diagonal whip-wipe transitions synced on exact bar downbeats */}
      <WhipWipe t={t} at={SCENES.build.start} color={theme.teal} accent={theme.yellow} />
      <WhipWipe t={t} at={SCENES.merge.start} color={theme.goldFill} accent={theme.logoGreen} />
      <WhipWipe t={t} at={SCENES.citizens.start} color={theme.logoGreen} accent={theme.goldFill} />
      <WhipWipe t={afterNight} at={SCENES.ai.start} color={theme.teal} accent="#A2DF96" />

      <Audio src={staticFile('audio/bgm.wav')} volume={bgm} />
      <Audio src={staticFile('audio/sfx.wav')} volume={sfx} />
    </AbsoluteFill>
  );
};

export const Promo: React.FC<PromoProps> = (props) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: theme.cream, overflow: 'hidden' }}>
      <Sequence from={Math.round(COVER_LEAD_SECONDS * fps)} name="宣传片正文">
        <PromoBody {...props} />
      </Sequence>
      <CoverIntro />
    </AbsoluteFill>
  );
};
