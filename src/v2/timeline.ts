import timelineData from '../timeline.json';

export const TIMELINE = timelineData;
export const FPS = timelineData.fps;
export const BPM = timelineData.bpm;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const SCENES = timelineData.scenes;
export const NIGHT_DURATION = timelineData.nightBeats * BEAT;
export const DARK_TAP = SCENES.weather.end + timelineData.themeTaps.darkBeat * BEAT;
export const LIGHT_TAP = SCENES.weather.end + timelineData.themeTaps.lightBeat * BEAT;
export const PROMO_DURATION = timelineData.duration + NIGHT_DURATION;

export const v2Asset = (name: string) => `v2/${name}`;
