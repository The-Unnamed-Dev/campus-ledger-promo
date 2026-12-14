import timelineData from '../timeline.json';

export const TIMELINE = timelineData;
export const FPS = timelineData.fps;
export const BPM = timelineData.bpm;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const SCENES = timelineData.scenes;

export const v2Asset = (name: string) => `v2/${name}`;
