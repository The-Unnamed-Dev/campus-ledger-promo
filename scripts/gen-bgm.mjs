// 青禾记账 · CampusLedger v2 宣传片原创配乐与拟真交互音效（132 BPM，纯 Node 可复现）
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const timeline = JSON.parse(readFileSync(resolve(here, '../src/timeline.json'), 'utf8'));
const OUT_DIR = resolve(here, '../public/audio');

const SR = 44100;
const BPM = timeline.bpm;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const NIGHT_DURATION = timeline.nightBeats * BEAT;
const NIGHT_START = timeline.scenes.season.start;
const SEASON_BAR = Math.round(NIGHT_START / BAR);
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

const midi = (note) => 440 * Math.pow(2, (note - 69) / 12);
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const hz = (name) => {
  const m = /^([A-G]#?)(\d)$/.exec(name);
  return midi(NOTE[m[1]] + (Number(m[2]) + 1) * 12);
};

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
function marimba(freq, dur = 0.95, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const w = (2 * Math.PI * freq) / SR;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    out[i] =
      (Math.sin(w * i) * Math.exp(-t / 0.25) +
        0.28 * Math.sin(4 * w * i) * Math.exp(-t / 0.055) +
        0.1 * Math.sin(9.2 * w * i) * Math.exp(-t / 0.016)) *
      vel;
  }
  return fade(out, 0.0018, 0.045);
}

function epiano(freq, dur = 1.2, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const w = (2 * Math.PI * freq) / SR;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const tine = 0.22 * Math.sin(7 * w * i) * Math.exp(-t / 0.06);
    const body = (Math.sin(w * i) + 0.18 * Math.sin(2 * w * i)) * Math.exp(-t / 0.65);
    out[i] = (body + tine) * vel * 0.72;
  }
  return fade(out, 0.003, 0.08);
}

function bell(freq, dur = 1.5, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const partials = [
    [1, 1, 0.8],
    [2.756, 0.4, 0.42],
    [5.404, 0.2, 0.22],
    [8.933, 0.09, 0.1],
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

function pluck(freq, dur = 0.75, vel = 1, seed = 7) {
  const period = Math.max(2, Math.round(SR / freq));
  const rand = mulberry32(seed + Math.round(freq));
  const line = new Float32Array(period);
  for (let i = 0; i < period; i++) line[i] = rand() * 2 - 1;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  let idx = 0;
  const damp = 0.9955;
  for (let i = 0; i < n; i++) {
    const next = (idx + 1) % period;
    out[i] = line[idx];
    line[idx] = (line[idx] + line[next]) * 0.5 * damp;
    idx = next;
  }
  return fade(out, 0.001, 0.05).map((v) => v * vel);
}

function bass(freq, dur = 0.4, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const w = (2 * Math.PI * freq) / SR;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.007) * Math.exp(-t / (dur * 0.52));
    out[i] = Math.tanh((Math.sin(w * i) + 0.34 * Math.sin(2 * w * i)) * 1.45) * env * vel;
  }
  return fade(out, 0.002, 0.035);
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

function clap(vel = 1, seed = 5) {
  const dur = 0.19;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const rand = mulberry32(seed);
  let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const x = rand() * 2 - 1;
    low += 0.22 * band;
    const high = x - low - 0.34 * band;
    band += 0.22 * high;
    let env = 0;
    for (const at of [0, 0.01, 0.02]) if (t >= at) env = Math.max(env, Math.exp(-(t - at) / 0.0065));
    if (t >= 0.02) env = Math.max(env, 0.72 * Math.exp(-(t - 0.02) / 0.045));
    out[i] = band * env * vel;
  }
  return out;
}

function pad(freqs, dur, vel = 1) {
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const detunes = [-6, 0, 6];
  for (const f of freqs) {
    for (const cents of detunes) {
      const w = (2 * Math.PI * f * Math.pow(2, cents / 1200)) / SR;
      const start = Math.floor(Math.abs(Math.sin(f * 12.9898 + cents)) * 400);
      for (let i = 0; i < n; i++) {
        let v = 0;
        for (let h = 1; h <= 5; h++) v += Math.sin(w * h * (i + start)) / h;
        out[i] += v;
      }
    }
  }
  const k = 1 - Math.exp((-2 * Math.PI * 1350) / SR);
  let y = 0;
  for (let i = 0; i < n; i++) {
    y += k * (out[i] - y);
    out[i] = y;
  }
  const norm = vel / (freqs.length * detunes.length * 1.6);
  for (let i = 0; i < n; i++) out[i] *= norm;
  return fade(out, Math.min(0.45, dur * 0.25), Math.min(0.75, dur * 0.35));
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

function coin(vel = 1) {
  const dur = 0.44;
  const n = Math.floor(dur * SR);
  const out = new Float32Array(n);
  const tones = [
    [987.77, 0, 0.065],
    [1318.51, 0.065, 0.35],
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const [f, at, len] of tones) {
      if (t < at || t > at + len) continue;
      const lt = t - at;
      const w = (2 * Math.PI * f) / SR;
      v +=
        (Math.sin(w * i) + 0.3 * Math.sin(3 * w * i)) *
        Math.exp(-lt / (len * 0.38)) *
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
    const fc = 320 + 3600 * Math.sin(Math.PI * k);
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

// ---------- Arrangement ----------
const bar = (index) => index * BAR + (index >= SEASON_BAR ? NIGHT_DURATION : 0);

const CHORDS = {
  D: ['D3', 'A3', 'F#4'],
  G: ['G2', 'D3', 'B3'],
  Bm: ['B2', 'F#3', 'D4'],
  A: ['A2', 'E3', 'C#4'],
  Em: ['E3', 'B3', 'G4'],
};
const ROOTS = { D: 'D2', G: 'G2', Bm: 'B1', A: 'A1', Em: 'E2' };
const PROG = ['D', 'G', 'Bm', 'A'];
const PROG_AI = ['G', 'A', 'Bm', 'D'];

const MELODY_A = [
  [['A4', 0, 0.5], ['D5', 0.5, 0.5], ['F#5', 1, 0.75], ['E5', 2, 0.5], ['D5', 2.5, 0.5], ['A4', 3, 1]],
  [['B4', 0, 0.5], ['D5', 0.5, 0.5], ['G5', 1, 0.75], ['F#5', 2, 0.5], ['E5', 2.5, 0.5], ['D5', 3, 1]],
  [['F#5', 0, 0.5], ['B5', 0.5, 0.5], ['D6', 1, 0.75], ['C#6', 2, 0.5], ['B5', 2.5, 0.5], ['F#5', 3, 1]],
  [['E5', 0, 0.5], ['A5', 0.5, 0.5], ['C#6', 1, 0.75], ['B5', 2, 0.5], ['A5', 2.5, 0.5], ['E5', 3, 1]],
];
const MELODY_B = [
  [['G5', 0, 0.5], ['B5', 0.5, 0.5], ['D6', 1, 0.5], ['B5', 1.5, 0.5], ['G5', 2, 1], ['A5', 3, 0.5], ['B5', 3.5, 0.5]],
  [['A5', 0, 0.5], ['C#6', 0.5, 0.5], ['E6', 1, 1], ['D6', 2, 0.5], ['C#6', 2.5, 0.5], ['A5', 3, 1]],
  [['F#5', 0, 0.5], ['A5', 0.5, 0.5], ['D6', 1, 1], ['A5', 2, 0.5], ['F#5', 2.5, 0.5], ['D5', 3, 1]],
  [['B4', 0, 0.5], ['D5', 0.5, 0.5], ['F#5', 1, 1], ['E5', 2, 0.5], ['F#5', 2.5, 0.5], ['A5', 3, 1]],
];

const bgm = new Track();

function groove(index, chord, level) {
  const t0 = bar(index);
  const root = hz(ROOTS[chord]);
  const notes = CHORDS[chord].map(hz);
  if (level >= 1) {
    bgm.mix(kick(0.92), t0, 0.88, 0);
    bgm.mix(kick(0.78), t0 + 2 * BEAT, 0.88, 0);
    if (level >= 2) bgm.mix(kick(0.55), t0 + 3.5 * BEAT, 0.88, 0);
    for (let e = 0; e < 8; e++) {
      bgm.mix(shaker(e % 2 === 0 ? 0.5 : 0.85, 0.065, 3 + e), t0 + e * BEAT * 0.5, 0.48, 0.25);
    }
    if (level >= 2) {
      bgm.mix(clap(0.82, 5), t0 + 1 * BEAT, 0.58, -0.15);
      bgm.mix(clap(0.82, 6), t0 + 3 * BEAT, 0.58, 0.15);
    }
    bgm.mix(bass(root, 0.45, 1), t0, 0.74, 0);
    bgm.mix(bass(root * 1.5, 0.28, 0.78), t0 + 1.5 * BEAT, 0.68, 0);
    bgm.mix(bass(root, 0.45, 0.94), t0 + 2 * BEAT, 0.74, 0);
    bgm.mix(bass(root * 2, 0.22, 0.68), t0 + 3.5 * BEAT, 0.68, 0);
  }
  if (level >= 1) {
    for (const beat of [0.5, 1.5, 2.5, 3.5]) {
      notes.forEach((f, i) => bgm.mix(pluck(f * 2, 0.45, 0.48, 7 + i), t0 + beat * BEAT + i * 0.011, 0.3, -0.3 + i * 0.3));
    }
  } else {
    notes.forEach((f, i) => bgm.mix(pluck(f * 2, 0.95, 0.56, 7 + i), t0 + i * 0.02, 0.35, -0.3 + i * 0.3));
  }
}

function melody(index, pattern, octave = 1, gain = 0.52, pan = 0.12) {
  const t0 = bar(index);
  for (const [name, beat, len] of pattern) {
    bgm.mix(marimba(hz(name) * octave, Math.max(0.65, len * BEAT * 2.1), 1), t0 + beat * BEAT, gain, pan);
  }
}

const S = timeline.scenes;
const bAt = (name) => Math.round(S[name].start / BAR);

// Scene 1 Hook (Bars 0..3): Playful crisp marimba intro + rising fill into Scene 2 drop!
bgm.mix(pad([hz('D3'), hz('A3'), hz('F#4')], bar(4) + 0.3, 0.85), 0, 0.42, 0);
for (let b = 0; b < 4; b++) {
  const chord = PROG[b % 4];
  groove(b, chord, b >= 2 ? 1 : 0);
  melody(b, MELODY_A[b % 4], 1, 0.46, b % 2 === 0 ? -0.15 : 0.15);
}
// Pre-drop ascending celesta run at end of Bar 3
['A5', 'B5', 'C#6', 'D6', 'E6', 'F#6'].forEach((n, i) =>
  bgm.mix(marimba(hz(n), 0.75, 0.85), bar(3) + (1 + i * 0.5) * BEAT, 0.48, 0.1),
);

// Scene 2 Build Combo (Bars 4..9): Full upbeat groove + double octave punch on combo bars!
for (let b = bAt('build'); b < bAt('merge'); b++) {
  const i = b - bAt('build');
  const chord = PROG[i % 4];
  groove(b, chord, i >= 2 ? 2 : 1);
  melody(b, MELODY_A[i % 4], 1, 0.52);
  if (i >= 2) melody(b, MELODY_A[i % 4], 2, 0.22, -0.25);
  bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.25, 0.75), bar(b), 0.24, 0);
}

// Scene 3 Merge Evolution (Bars 10..16): 2-bar suspense build -> EXPLOSIVE CHORUS at Bar 12 (21.82s)!
for (let b = bAt('merge'); b < bAt('citizens'); b++) {
  const i = b - bAt('merge');
  const chord = PROG[i % 4];
  if (i < 2) {
    groove(b, chord, 0);
    bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.25, 0.95), bar(b), 0.38, 0);
    ['A4', 'D5', 'F#5', 'A5', 'B5', 'A5', 'F#5', 'D5'].forEach((n, e) =>
      bgm.mix(marimba(hz(n), 0.5, 0.72), bar(b) + e * BEAT * 0.5, 0.32, -0.2),
    );
  } else {
    groove(b, chord, 2);
    melody(b, MELODY_B[(i - 2) % 4], 1, 0.55);
    melody(b, MELODY_B[(i - 2) % 4], 2, 0.24, -0.25);
    bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.25, 0.8), bar(b), 0.25, 0);
  }
}

// Scene 4 Citizens & Coins (Bars 17..21): Bouncy full groove + sparkling high bell melody
for (let b = bAt('citizens'); b < bAt('weather'); b++) {
  const i = b - bAt('citizens');
  const chord = PROG[i % 4];
  groove(b, chord, 2);
  melody(b, MELODY_A[i % 4], 1, 0.48);
  for (const [name, beat] of MELODY_A[(i + 2) % 4]) {
    bgm.mix(bell(hz(name) * 2, 0.8, 0.45), bar(b) + beat * BEAT, 0.16, -0.32);
  }
  bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.25, 0.75), bar(b), 0.24, 0);
}

// Scene 5 Weather (Bars 22..26): Atmospheric softer groove so weather shifts & rain pop!
for (let b = bAt('weather'); b < bAt('season'); b++) {
  const i = b - bAt('weather');
  const chord = i === 3 ? 'Em' : PROG[i % 4];
  groove(b, chord, i === 3 ? 0 : 1);
  melody(b, MELODY_A[i % 4], 1, i === 3 ? 0.3 : 0.42);
  bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.3, 0.92), bar(b), 0.38, 0);
}

// Night interlude: let the weather cue settle, then return on the next beat.
bgm.mix(pad(CHORDS.Bm.map(hz), NIGHT_DURATION + 0.15, 0.84), NIGHT_START, 0.41, 0);
bgm.mix(pluck(hz('F#5'), 0.86, 0.42, 8), NIGHT_START + 2 * BEAT, 0.27, -0.18);
bgm.mix(pluck(hz('D6'), 0.84, 0.40, 9), NIGHT_START + 4 * BEAT, 0.22, 0.18);

// Scene 6 Season Snapshot (Bars 27..30): Bright chorus push!
for (let b = bAt('season'); b < bAt('ai'); b++) {
  const i = b - bAt('season');
  const chord = PROG[i % 4];
  groove(b, chord, 2);
  melody(b, MELODY_B[i % 4], 1, 0.54);
  melody(b, MELODY_B[i % 4], 2, 0.22, -0.25);
  bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.25, 0.78), bar(b), 0.25, 0);
}

// Scene 7 Xiaohe AI Assistant (Bars 31..38): Fresh modern crisp electric-piano + clean groove!
for (let b = bAt('ai'); b < bAt('outro'); b++) {
  const i = b - bAt('ai');
  const chord = PROG_AI[i % 4];
  groove(b, chord, i % 4 === 0 ? 1 : 2);
  const notes = CHORDS[chord].map(hz);
  notes.forEach((f, j) => {
    bgm.mix(epiano(f * 2, 1.35, 0.55), bar(b) + j * 0.025, 0.28, -0.25 + j * 0.25);
    bgm.mix(epiano(f * 2, 0.9, 0.42), bar(b) + 2.5 * BEAT + j * 0.02, 0.22, 0.2 - j * 0.2);
  });
  melody(b, MELODY_A[(i + 1) % 4], 1, 0.42, 0.2);
}

// Scene 8 Outro (Bars 39..42): Warm triumphant finale landing on a shimmering D major chord!
const oStart = bAt('outro');
for (let b = oStart; b < oStart + 2; b++) {
  const i = b - oStart;
  const chord = PROG[i % 4];
  groove(b, chord, 2);
  melody(b, MELODY_B[i % 4], 1, 0.55);
  melody(b, MELODY_B[i % 4], 2, 0.24, -0.25);
  bgm.mix(pad(CHORDS[chord].map(hz), BAR + 0.25, 0.8), bar(b), 0.26, 0);
}
const tail = bar(oStart + 2);
bgm.mix(pad([hz('D3'), hz('A3'), hz('F#4'), hz('D5')], 4.4, 1.0), tail, 0.52, 0);
['D5', 'F#5', 'A5', 'D6', 'F#6'].forEach((n, i) => bgm.mix(bell(hz(n), 3.0, 0.72), tail + i * 0.085, 0.28, -0.35 + i * 0.17));
bgm.mix(bass(hz('D2'), 1.6, 1.0), tail, 0.72, 0);

// Smooth fade-out tail
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const k = t > TOTAL - 1.6 ? Math.max(0, (TOTAL - t) / 1.6) : 1;
  bgm.l[i] *= k;
  bgm.r[i] *= k;
}

// ---------- Synchronized SFX Track ----------
const sfx = new Track();
sfx.mix(tapClick(0.85, 0.78), NIGHT_START + 0.38, 0.7, 0);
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
      sfx.mix(whoosh(ev.dur ?? 0.5, 0.9, 31 + (ev.i ?? 0)), t - (ev.dur ?? 0.5) / 2, 0.52, 0);
      break;
    case 'land':
      sfx.mix(thud(1.0, 1 + (ev.i ?? 0) * 0.06), t, 0.88, 0);
      sfx.mix(chime([`${PITCH[(ev.i ?? 0) % PITCH.length]}5`, `${PITCH[(ev.i ?? 0) % PITCH.length]}6`], 0.06, 0.65), t + 0.04, 0.34, 0.1);
      break;
    case 'label':
      sfx.mix(pop(0.55, 1.45), t, 0.45, 0.1);
      break;
    case 'chime_combo':
      sfx.mix(chime(['D5', 'F#5', 'A5', 'D6', 'F#6'], 0.055, 0.92), t, 0.45, 0);
      break;
    case 'merge':
      sfx.mix(whoosh(0.55, 0.95, 37), t - 0.55, 0.55, 0);
      sfx.mix(thud(0.9, 0.92), t, 0.75, 0);
      sfx.mix(chime(['D5', 'F#5', 'A5', 'D6', 'A6'], 0.055, 1.0), t, 0.5, 0);
      break;
    case 'upgrade':
      sfx.mix(chime([`${PITCH[ev.i ?? 0]}5`, `${PITCH[(ev.i ?? 0) + 2]}5`, `${PITCH[(ev.i ?? 0) + 4]}6`], 0.06, 0.85), t, 0.42, 0);
      break;
    case 'album':
      sfx.mix(pop(0.58, 0.92 + (ev.i ?? 0) * 0.06), t, 0.5, -0.35 + ((ev.i ?? 0) % 4) * 0.22);
      break;
    case 'coin':
      sfx.mix(coin(0.85), t, 0.98, -0.3 + ((ev.i ?? 0) % 4) * 0.2);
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
      sfx.mix(chime(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'F#6'], 0.045, 0.88), t, 0.46, 0);
      break;
    case 'shutter':
      sfx.mix(shutter(1.0), t, 1.3, 0);
      sfx.mix(shutter(0.72), t + 0.16, 1.0, 0);
      break;
    case 'scan':
      sfx.mix(scanBeamSfx(ev.dur ?? 1.6, 0.9), t, 0.55, 0);
      break;
    case 'ai_reply':
      sfx.mix(chime(['F#5', 'A5', 'D6'], 0.065, 0.78), t, 0.4, 0.1);
      break;
    case 'logo':
      sfx.mix(chime(['D5', 'A5', 'D6', 'F#6', 'A6'], 0.08, 1.0), t, 0.52, 0);
      sfx.mix(thud(0.82, 0.92), t, 0.62, 0);
      break;
    default:
      throw new Error(`未知音效 ${ev.kind}`);
  }
}

mkdirSync(OUT_DIR, { recursive: true });
master(bgm, 1.0);
master(sfx, 0.64);
const bgmPeak = writeWav(resolve(OUT_DIR, 'bgm.wav'), bgm);
const sfxPeak = writeWav(resolve(OUT_DIR, 'sfx.wav'), sfx);
console.log(`bgm.wav  ${((N * 4) / 1048576).toFixed(1)} MB  峰值 ${bgmPeak.toFixed(2)}`);
console.log(`sfx.wav  ${((N * 4) / 1048576).toFixed(1)} MB  峰值 ${sfxPeak.toFixed(2)}  事件 ${timeline.events.length} 个`);
