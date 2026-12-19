// 青禾记账 · CampusLedger v2 宣传片原创配乐与拟真交互音效（132 BPM，纯 Node 可复现）
import { compose } from './score.mjs';
import { key } from './ensemble.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const timeline = JSON.parse(readFileSync(resolve(here, '../src/timeline.json'), 'utf8'));
const OUT_DIR = resolve(here, '../public/audio');

const SR = 44100;
const BPM = timeline.bpm;
const BEAT = 60 / BPM;
const NIGHT_DURATION = timeline.nightBeats * BEAT;
const NIGHT_START = timeline.scenes.season.start;
const TOTAL = timeline.duration + NIGHT_DURATION;
const N = Math.ceil(SR * TOTAL);

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Track {
  constructor() {
    this.l = new Float32Array(N);
    this.r = new Float32Array(N);
  }
  mix(samples, startSec, gain = 1, pan = 0) {
    const start = Math.round(startSec * SR);
    const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < samples.length; i++) {
      const j = start + i;
      if (j < 0 || j >= N) continue;
      this.l[j] += samples[i] * gl;
      this.r[j] += samples[i] * gr;
    }
  }
}

const hz = (name) => 440 * 2 ** ((key(name) - 69) / 12);

const fade = (out, attackSec, releaseSec) => {
  const a = Math.max(1, Math.round(attackSec * SR));
  const r = Math.max(1, Math.round(releaseSec * SR));
  for (let i = 0; i < out.length; i++) {
    if (i < a) out[i] *= i / a;
    const left = out.length - 1 - i;
    if (left < r) out[i] *= left / r;
  }
  return out;
};

// ---------- Instruments ----------
function bell(freq, dur = 1.5, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const partials = [
    [1, 1, 0.58],
    [2.756, 0.31, 0.32],
    [5.404, 0.14, 0.19],
    [8.933, 0.06, 0.1],
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const [ratio, amp, tau] of partials) {
      if (freq * ratio > SR * 0.45) continue;
      v += amp * Math.sin((2 * Math.PI * freq * ratio * i) / SR) * Math.exp(-t / tau);
    }
    out[i] = v * vel;
  }
  return fade(out, 0.001, 0.07);
}

function kick(vel = 1) {
  const dur = 0.28;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(11);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 48 + 125 * Math.exp(-t / 0.025);
    phase += (2 * Math.PI * f) / SR;
    const click = t < 0.0035 ? (rand() * 2 - 1) * 0.38 * (1 - t / 0.0035) : 0;
    out[i] = (Math.sin(phase) * Math.exp(-t / 0.095) + click) * vel;
  }
  return fade(out, 0.0005, 0.025);
}

function shaker(vel = 1, dur = 0.075, seed = 3) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(seed);
  let p1 = 0, p2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const x = rand() * 2 - 1;
    const hp = x - p1; p1 = x;
    const hp2 = hp - p2; p2 = hp;
    const env = Math.min(1, t / 0.01) * Math.exp(-t / (dur * 0.32));
    out[i] = hp2 * env * vel * 0.48;
  }
  return out;
}

// ---------- Game & UI SFX ----------
function tapClick(vel = 1, pitch = 1) {
  const dur = 0.11;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = (820 + 680 * Math.exp(-t / 0.008)) * pitch;
    ph += (2 * Math.PI * f) / SR;
    const woody = Math.sin(ph) * Math.exp(-t / 0.016);
    const sparkle = Math.sin(2 * Math.PI * 1950 * pitch * t) * Math.exp(-t / 0.025) * 0.25;
    out[i] = (woody + sparkle) * vel;
  }
  return fade(out, 0.0005, 0.015);
}

function thud(vel = 1, pitch = 1) {
  const dur = 0.38;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(23);
  let phase = 0, low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = (54 + 78 * Math.exp(-t / 0.028)) * pitch;
    phase += (2 * Math.PI * f) / SR;
    low += 0.08 * (rand() * 2 - 1 - low);
    const body = Math.sin(phase) * Math.exp(-t / 0.12);
    const dust = low * Math.exp(-t / 0.042) * 1.5;
    const popHit =
      t > 0.025 ? Math.sin((2 * Math.PI * 620 * pitch * (t - 0.025)) / SR) * Math.exp(-(t - 0.025) / 0.03) * 0.48 : 0;
    out[i] = (body + dust + popHit) * vel;
  }
  return fade(out, 0.0005, 0.035);
}

function chime(notes, gap = 0.058, vel = 1) {
  const len = Math.floor((notes.length * gap + 1.35) * SR);
  const out = new Float32Array(len);
  notes.forEach((note, index) => {
    const part = bell(hz(note), 1.15, vel * (0.76 + 0.24 * (index / Math.max(1, notes.length - 1))));
    const start = Math.round(index * gap * SR);
    for (let i = 0; i < part.length && start + i < len; i++) out[start + i] += part[i];
  });
  return out;
}

// The six collections form a counter-melody over A7, D6 and Em7.
const rewards = ['A5', 'C#6', 'D6', 'F#6', 'E6', 'B5'];
function coin(index, vel = 1) {
  const dur = 0.44;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const target = hz(rewards[index % rewards.length]);
  const tones = [[target * 0.75, 0, 0.065], [target, 0.065, 0.35]];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const [f, at, len] of tones) {
      if (t < at || t > at + len) continue;
      const lt = t - at;
      const w = (2 * Math.PI * f) / SR;
      v +=
        (Math.sin(w * i) + 0.21 * Math.sin(3 * w * i)) *
        Math.exp(-lt / (len * 0.38)) * Math.min(1, (len - lt) / 0.006) *
        (lt < 0.0025 ? lt / 0.0025 : 1);
    }
    out[i] = v * vel * 0.52;
  }
  return out;
}

function pop(vel = 1, pitch = 1) {
  const dur = 0.13;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = (450 + 560 * Math.exp(-t / 0.017)) * pitch;
    phase += (2 * Math.PI * f) / SR;
    out[i] = Math.sin(phase) * Math.exp(-t / 0.028) * vel;
  }
  return fade(out, 0.001, 0.02);
}

function whoosh(dur = 0.5, vel = 1, seed = 31) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(seed);
  let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const fc = 320 + (2400 + 215 * (seed % 5)) * Math.sin(Math.PI * k);
    const f = 2 * Math.sin((Math.PI * fc) / SR);
    const x = rand() * 2 - 1;
    low += f * band;
    const high = x - low - 0.58 * band;
    band += f * high;
    out[i] = band * Math.sin(Math.PI * k) * vel * 0.62;
  }
  return out;
}

function rainTexture(dur = 2.3, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(89);
  let lp = 0, hp = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const x = rand() * 2 - 1;
    hp = x - prev; prev = x;
    lp += 0.14 * (hp - lp);
    const drop = rand() > 0.996 ? (rand() * 2 - 1) * 1.9 : 0;
    out[i] = (lp * 0.75 + drop * 0.3) * vel;
  }
  return fade(out, 0.25, 0.35);
}

function scanBeamSfx(dur = 1.6, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  let ph1 = 0, ph2 = 0;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const f1 = 520 + 660 * Math.sin(Math.PI * k);
    const f2 = f1 * 1.5;
    ph1 += (2 * Math.PI * f1) / SR;
    ph2 += (2 * Math.PI * f2) / SR;
    const trem = 0.65 + 0.35 * Math.sin(2 * Math.PI * 14 * (i / SR));
    out[i] = (Math.sin(ph1) * 0.5 + Math.sin(ph2) * 0.25) * trem * Math.sin(Math.PI * k) * vel * 0.45;
  }
  return out;
}

function shutter(vel = 1) {
  const dur = 0.2;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(41);
  let p = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const x = rand() * 2 - 1;
    const hp = x - p; p = x;
    const a = Math.exp(-t / 0.006);
    const b = t > 0.055 ? Math.exp(-(t - 0.055) / 0.011) : 0;
    out[i] = hp * (a + 0.85 * b) * vel * 0.55;
  }
  return out;
}

// ---------- WAV Export ----------
function master(track, gain) {
  for (let i = 0; i < N; i++) {
    track.l[i] = Math.tanh(track.l[i] * gain);
    track.r[i] = Math.tanh(track.r[i] * gain);
  }
}

function writeWav(path, track) {
  const data = Buffer.alloc(N * 4);
  let peak = 0;
  for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(track.l[i]), Math.abs(track.r[i]));
  for (let i = 0; i < N; i++) {
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(track.l[i] * 32767))), i * 4);
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(track.r[i] * 32767))), i * 4 + 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(2, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 4, 28);
  header.writeUInt16LE(4, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([header, data]));
  return peak;
}

const bgm = new Track();
compose({ track: bgm, timeline, random: mulberry32(132), kick, shaker });
// Smooth fade-out tail
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const k = t > TOTAL - 1.6 ? Math.max(0, (TOTAL - t) / 1.6) : 1;
  bgm.l[i] *= k;
  bgm.r[i] *= k;
}

// ---------- Synchronized SFX Track ----------
const sfx = new Track();
const darkTap = NIGHT_START + timeline.themeTaps.darkBeat * BEAT;
const lightTap = NIGHT_START + timeline.themeTaps.lightBeat * BEAT;
sfx.mix(tapClick(0.95, 0.78), darkTap, 0.87, -0.15);
sfx.mix(whoosh(0.80, 0.72, 54), darkTap + 0.06, 0.18, -0.12);
sfx.mix(tapClick(0.96, 1.06), lightTap, 0.88, 0.15);
const PITCH = ['D', 'E', 'F#', 'A', 'B', 'D', 'E', 'F#', 'A', 'B', 'D'];
for (const ev of timeline.events) {
  const t = ev.t >= NIGHT_START ? ev.t + NIGHT_DURATION : ev.t;
  switch (ev.kind) {
    case 'pop':
      sfx.mix(pop(0.58, 1 + (ev.i ?? 0) * 0.06), t, 0.75, -0.2 + ((ev.i ?? 0) % 3) * 0.2);
      break;
    case 'tap':
      sfx.mix(tapClick(0.95, 1 + (ev.i ?? 0) * 0.05), t, 0.85, 0);
      break;
    case 'whoosh':
      sfx.mix(whoosh(ev.dur ?? 0.5, 0.9, 31 + (ev.i ?? 0)), t - (ev.dur ?? 0.5) / 2,
        ev.t === NIGHT_START ? 0.18 : 0.36, ev.i % 2 ? 0.13 : -0.13);
      break;
    case 'land':
      sfx.mix(thud(1.0, 1 + (ev.i ?? 0) * 0.06), t, 0.88, 0);
      sfx.mix(chime([`${PITCH[(ev.i ?? 0) % PITCH.length]}5`, `${PITCH[(ev.i ?? 0) % PITCH.length]}6`], 0.06, 0.65), t + 0.04, 0.34, 0.1);
      break;
    case 'label':
      sfx.mix(pop(0.55, 1.45), t, 0.45, 0.1);
      break;
    case 'chime_combo':
      sfx.mix(chime(['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.055, 0.92), t, 0.32, 0);
      break;
    case 'merge':
      sfx.mix(whoosh(0.55, 0.95, 37), t - 0.55, 0.39, 0);
      sfx.mix(thud(0.9, 0.92), t, 0.75, 0);
      sfx.mix(chime(['D5', 'F#5', 'A5', 'D6', 'A6'], 0.055, 1.0), t, 0.37, 0);
      break;
    case 'upgrade':
      sfx.mix(chime([`${PITCH[ev.i ?? 0]}5`, `${PITCH[(ev.i ?? 0) + 2]}5`, `${PITCH[(ev.i ?? 0) + 4]}6`], 0.06, 0.85), t, 0.42, 0);
      break;
    case 'album':
      sfx.mix(pop(0.58, 0.92 + (ev.i ?? 0) * 0.06), t, 0.5, -0.35 + ((ev.i ?? 0) % 4) * 0.22);
      break;
    case 'coin':
      sfx.mix(coin(ev.i ?? 0, 0.85), t, 0.69, -0.3 + ((ev.i ?? 0) % 4) * 0.2);
      break;
    case 'invite':
      sfx.mix(chime(['A5', 'D6'], 0.075, 0.82), t, 0.4, 0);
      break;
    case 'weather':
      sfx.mix(bell(hz(ev.note ?? 'A5'), 1.25, 0.78), t, 0.32, 0);
      break;
    case 'rain':
      sfx.mix(rainTexture(ev.dur ?? 2.3, 0.75), t, 0.48, 0);
      break;
    case 'rainbow':
      sfx.mix(chime(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'F#6'], 0.045, 0.88), t, 0.34, 0);
      break;
    case 'shutter':
      sfx.mix(shutter(1.0), t, 1.3, 0);
      sfx.mix(shutter(0.72), t + 0.16, 1.0, 0);
      break;
    case 'scan':
      sfx.mix(scanBeamSfx(ev.dur ?? 1.6, 0.9), t, 0.26, 0);
      break;
    case 'ai_reply':
      sfx.mix(chime(['F#5', 'A5', 'D6'], 0.065, 0.78), t, 0.4, 0.1);
      break;
    case 'logo':
      sfx.mix(chime(['D5', 'A5', 'D6', 'F#6', 'A6'], 0.08, 1.0), t, 0.36, 0);
      sfx.mix(thud(0.82, 0.92), t, 0.62, 0);
      break;
    default:
      throw new Error(`未知音效 ${ev.kind}`);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
master(bgm, 1.60);
master(sfx, 0.46);
const bgmPeak = writeWav(resolve(OUT_DIR, 'bgm.wav'), bgm);
const sfxPeak = writeWav(resolve(OUT_DIR, 'sfx.wav'), sfx);
console.log(`bgm.wav  ${((N * 4) / 1048576).toFixed(1)} MB  峰值 ${bgmPeak.toFixed(2)}`);
console.log(`sfx.wav  ${((N * 4) / 1048576).toFixed(1)} MB  峰值 ${sfxPeak.toFixed(2)}  事件 ${timeline.events.length} 个`);
