import React from 'react';
import { Composition } from 'remotion';
import './fonts';
import { Promo } from './Promo';
import timeline from './timeline.json';
import { PROMO_DURATION } from './v2/timeline';
import { COVER_LEAD_SECONDS } from './v2/CoverIntro';

export const Root: React.FC = () => (
  <Composition
    id="Promo"
    component={Promo}
    width={timeline.width}
    height={timeline.height}
    fps={timeline.fps}
    durationInFrames={Math.round(PROMO_DURATION * timeline.fps) + Math.round(COVER_LEAD_SECONDS * timeline.fps)}
    defaultProps={{ bgm: 0.78, sfx: 1 }}
  />
);
