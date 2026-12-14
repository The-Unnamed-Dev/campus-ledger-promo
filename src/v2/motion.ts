import { Easing, interpolate, spring } from 'remotion';

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** 0 -> 1 over [start, start + dur] */
export const ramp = (
  t: number,
  start: number,
  dur: number,
  easing: (n: number) => number = Easing.out(Easing.cubic),
) => interpolate(t, [start, start + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** Piecewise keyframe interpolation: points = [time, value] */
export const keys = (
  t: number,
  points: readonly (readonly [number, number])[],
  easing: (n: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(t, points.map((p) => p[0]), points.map((p) => p[1]), {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
  easing,
});

/** Snappy UI spring pop-in */
export const popIn = (
  t: number,
  start: number,
  fps: number,
  config?: { damping?: number; stiffness?: number; mass?: number },
) => {
  if (t < start) return 0;
  return spring({
    frame: (t - start) * fps,
    fps,
    config: { damping: 11, stiffness: 210, mass: 0.68, ...config },
  });
};

/** Squash-and-stretch building slam landing at exact hit time `hitAt` */
export function buildingSlam(t: number, hitAt: number, fps: number) {
  const lead = 0.24;
  if (t < hitAt - lead) return null;
  if (t < hitAt) {
    const k = clamp01((t - (hitAt - lead)) / lead);
    const fall = Easing.in(Easing.quad)(k);
    return {
      dy: -380 * (1 - fall),
      sx: 0.88 + 0.08 * fall,
      sy: 1.18 - 0.1 * fall,
      opacity: clamp01(k * 3.5),
      dust: 0,
    };
  }
  const dt = t - hitAt;
  // Elastic squash on impact -> rebound tall -> settle at 1
  const decay = Math.exp(-dt * 9.5);
  const osc = Math.sin(dt * 26);
  const impactSquash = Math.exp(-dt * 18) * 0.24;
  const sx = 1 + impactSquash - decay * osc * 0.12;
  const sy = 1 - impactSquash * 0.9 + decay * osc * 0.13;
  const bounce = spring({ frame: dt * fps, fps, config: { damping: 9, stiffness: 220, mass: 0.7 } });
  const dy = (1 - bounce) * -14;
  const dust = clamp01(dt / 0.55);
  return { dy, sx, sy, opacity: 1, dust: dt < 0.65 ? dust : 0 };
}

/** Micro camera impact shake on hitAt */
export function impactShake(t: number, hitAt: number, amp = 10, dur = 0.26) {
  if (t < hitAt || t > hitAt + dur) return { x: 0, y: 0 };
  const dt = t - hitAt;
  const k = Math.exp(-dt * 14);
  return {
    x: Math.sin(dt * 75) * amp * k,
    y: Math.cos(dt * 92) * amp * 0.75 * k,
  };
}

/** Gentle floating hover */
export const breathe = (t: number, period = 3.2, amp = 10, phase = 0) =>
  Math.sin(((t + phase) / period) * Math.PI * 2) * amp;

/** Parabolic flight between two screen points */
export function arcPoint(
  from: { x: number; y: number },
  to: { x: number; y: number },
  k: number,
  arcHeight = 220,
) {
  return {
    x: mix(from.x, to.x, k),
    y: mix(from.y, to.y, k) - Math.sin(Math.PI * k) * arcHeight,
  };
}

/** Scene envelope opacity for smooth cross-fade overlap */
export function sceneFade(t: number, start: number, end: number, fadeIn = 0.28, fadeOut = 0.3) {
  const i = fadeIn > 0 ? ramp(t, start, fadeIn, Easing.out(Easing.quad)) : 1;
  const o = fadeOut > 0 ? 1 - ramp(t, end - fadeOut, fadeOut, Easing.in(Easing.quad)) : 1;
  return clamp01(i * o);
}
