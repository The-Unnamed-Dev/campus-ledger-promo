// Mono one-shots from VSCO 2 Community Edition, tuned and trimmed for this score.
// Sam Gossner and Simon Dalzell, sample editing by Elan Hickler. CC0 1.0.
// https://github.com/sgossner/VSCO-2-CE/tree/440300901dfe9275fd84e0b7763af1f8443ae62e
// orchestra.json lists source paths and offsets in 44.1 kHz, 16-bit PCM frames.
import { readFileSync } from 'node:fs';

const sampleRate = 44100;
const bank = JSON.parse(readFileSync(new URL('./instruments/orchestra.json', import.meta.url), 'utf8'));
const wav = readFileSync(new URL('./instruments/orchestra.wav', import.meta.url));
if (wav.readUInt32LE(24) !== sampleRate || wav.readUInt16LE(22) !== 1 || wav.toString('ascii', 36, 40) !== 'data') {
  throw new Error('Expected 44.1 kHz mono instrument bank');
}
const pcm = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2);

const pitchClass = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function key(note) {
  if (typeof note === 'number') return note;
  const match = /^([A-G])([#b]?)([0-8])$/.exec(note);
  if (!match) throw new Error('Unknown pitch ' + note);
  const accidental = match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0;
  return 12 * (Number(match[3]) + 1) + pitchClass[match[1]] + accidental;
}

// Gain, seat in the stereo field, release and attack compensation in seconds.
const seats = {
  piano:    [0.94,  0.16, 0.14, 0.002],
  clarinet: [0.94, -0.08, 0.065, 0.020],
  reed:     [0.88, -0.08, 0.06, 0.017],
  flute:    [0.82,  0.10, 0.07, 0.027],
  cello:    [1.05,  0.23, 0.10, 0.010],
  violin:   [0.90, -0.35, 0.10, 0.008],
  bass:     [1.18,  0.00, 0.12, 0.008],
  harp:     [0.90, -0.22, 0.22, 0.005],
  marimba:  [0.85,  0.26, 0.09, 0.003],
  glock:    [0.54, -0.14, 0.19, 0.001],
  bassoon:  [0.83,  0.29, 0.07, 0.014],
  snare:    [0.76, -0.15, 0.06, 0.002],
};

export function ensemble(track, random) {
  return function play(instrument, note, time, length, velocity, panOffset = 0) {
    const pitch = key(note);
    const [gain, seat, release, lead] = seats[instrument];
    const source = bank[instrument].reduce((a, b) => Math.abs(a.key - pitch) <= Math.abs(b.key - pitch) ? a : b);
    const speed = 2 ** ((pitch - source.key - source.tuning / 100) / 12);
    const start = Math.max(0, Math.round((time - lead + (random() - 0.5) * 0.009) * sampleRate));
    const duration = Math.min(track.l.length - start, Math.floor((source.length - 1) / speed),
      Math.round((length + lead + release) * sampleRate));
    const releaseFrames = Math.min(duration * 0.65, release * sampleRate);
    const pan = Math.max(-0.9, Math.min(0.9, seat + panOffset));
    const level = velocity * gain * (0.965 + random() * 0.07) / 32768;
    const left = level * Math.cos((pan + 1) * Math.PI / 4);
    const right = level * Math.sin((pan + 1) * Math.PI / 4);
    const wind = instrument === 'clarinet' || instrument === 'flute';
    for (let i = 0; i < duration; i++) {
      const pos = source.start + i * speed;
      const index = Math.floor(pos);
      const value = pcm[index] + (pcm[index + 1] - pcm[index]) * (pos - index);
      const off = Math.min(1, (duration - i) / releaseFrames);
      const attack = Math.min(1, i / (wind ? 410 : 34));
      const sample = value * attack * off * off * (3 - 2 * off);
      track.l[start + i] += sample * left;
      track.r[start + i] += sample * right;
    }
  };
}

// Short, damped stereo room. The reflections soften note releases without obscuring UI cues.
export function room(track) {
  const delays = [1493, 1699, 1873, 2111].map((size) => new Float32Array(size));
  const damped = new Float32Array(4);
  for (let i = 0; i < track.l.length; i++) {
    for (let j = 0; j < 4; j++) {
      const delay = delays[j];
      damped[j] += 0.38 * (delay[i % delay.length] - damped[j]);
    }
    const sum = 0.5 * (damped[0] + damped[1] + damped[2] + damped[3]);
    const l = track.l[i];
    const r = track.r[i];
    for (let j = 0; j < 4; j++) {
      const delay = delays[j];
      delay[i % delay.length] = (j % 2 ? r : l) + 0.67 * (sum - damped[j]);
    }
    track.l[i] += 0.139 * (damped[0] - damped[2]) + 0.066 * damped[1];
    track.r[i] += 0.139 * (damped[1] - damped[3]) + 0.066 * damped[2];
  }
}
