// 《青禾的一天》 — an original chamber-pop cue for the 132 BPM picture edit.
// Each bar number refers to the source timeline. The night interlude adds four bars.
import { ensemble, key, room } from './ensemble.mjs';

const voicings = {
  D:    'D2 A2 F#3 A3 D4 E4',
  D6:   'D2 A2 F#3 B3 D4 A4',
  Dmaj: 'D2 A2 F#3 A3 C#4 E4',
  DF:   'F#2 A2 A3 D4 E4 F#4',
  Bm:   'B1 F#2 F#3 A3 D4 F#4',
  B7:   'B1 F#2 A3 B3 D#4 F#4',
  Em:   'E2 B2 G3 B3 D4 F#4',
  A:    'A1 E2 G3 A3 C#4 E4',
  AC:   'C#2 E2 A3 C#4 E4 A4',
  Asus: 'A1 E2 G3 A3 D4 E4',
  G:    'G2 D3 G3 B3 D4 A4',
  G6:   'G2 D3 G3 B3 D4 E4',
  Gm:   'G2 D3 G3 Bb3 D4 E4',
  Fsm:  'F#2 C#3 F#3 A3 C#4 E4',
};
const harmony = [
  'D6', 'G', 'Em', 'Asus A',                          // hook
  'D', 'Fsm', 'Bm', 'G6', 'Em A', 'D6 A',             // construction
  'G', 'Em Asus', 'D6', 'G', 'Bm', 'Em A', 'D6',      // merge and album
  'G6', 'DF', 'Em A', 'D6', 'Em A',                   // jobs and rewards
  'Dmaj', 'Fsm', 'Bm', 'Gm', 'Asus D6',               // weather
  'D6', 'AC', 'Bm', 'G6 A',                           // scrapbook
  'G6', 'A', 'Fsm B7', 'Em A', 'Dmaj', 'G6', 'Em', 'Asus A',
  'D6', 'G6 A', 'D6', 'D6',                          // brand
].map((bar) => bar.split(' ').map((name) => voicings[name].split(' ').map(key)));

export function compose({ track, timeline, random, kick, shaker }) {
  const beat = 60 / timeline.bpm;
  const cut = Math.round(timeline.scenes.season.start / (4 * beat));
  const night = cut * 4 * beat;
  const play = ensemble(track, random);
  function at(bar, beatInBar = 0) {
    const delay = bar >= cut ? timeline.nightBeats : 0;
    // Slightly late offbeats for the toy-band swing. Downbeats stay locked to cuts.
    const swing = beatInBar % 1 === 0.5 ? 0.058 : 0;
    return (bar * 4 + beatInBar + delay + swing) * beat;
  }

  // Score tokens are beat:named pitch:duration in beats, with an optional accent.
  function line(bar, instrument, phrase, gain = 1, pan = 0) {
    for (const token of phrase.split(' ')) {
      const [position, pitch, length, accent = '1'] = token.split(':');
      const part = instrument === 'clarinet' && Number(length) <= 0.39 ? 'reed' : instrument;
      play(part, pitch, at(bar, Number(position)), Number(length) * beat, gain * Number(accent), pan);
    }
  }

  function chord(bar, position, instrument, gain, length, spread = 0.009) {
    const parts = harmony[bar];
    const notes = parts[position >= 2 && parts.length > 1 ? 1 : 0];
    notes.slice(2).forEach((note, i) => {
      play(instrument, note, at(bar, position) + i * spread, length * beat, gain * (i === 3 ? 0.68 : 1), (i - 1.5) * 0.105);
    });
  }

  function bass(bar, position, pitch, velocity, length) {
    const time = at(bar, position);
    play('bass', pitch, time, length * beat, 0.70 * velocity);
    play('cello', pitch + 12, time + 0.008, length * beat, 0.47 * velocity);
    // Soft round fundamental under the acoustic finger attack.
    const sampleRate = 44100;
    const period = 2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12) / sampleRate;
    const body = new Float32Array(Math.round((length * beat + 0.065) * sampleRate));
    for (let i = 0; i < body.length; i++) {
      const env = Math.min(i / 350, 1) * Math.exp(-1.5 * i / body.length) * Math.min(1, (body.length - i) / 2700);
      body[i] = Math.sin(period * i) * env;
    }
    track.mix(body, time, 0.15 * velocity);
  }

  function bounce(bar, strength, marching = false) {
    const [first, second] = harmony[bar];
    bass(bar, 0, first[0], strength, 0.82);
    bass(bar, 2, second ? second[0] : first[1], strength * 0.89, 0.69);
    for (const position of [1, 3]) {
      const volume = strength * (position === 1 ? 0.39 : 0.32);
      chord(bar, position, 'piano', volume, 0.30);
      chord(bar, position, 'violin', volume * 0.77, 0.24);
      play('snare', marching ? 38 : 37, at(bar, position) + 0.008, 0.15, (marching ? 0.36 : 0.19) * strength);
    }
    for (const position of [0, 2]) track.mix(kick(), at(bar, position), 0.18 * strength);
    for (let i = 0; i < 8; i++) {
      track.mix(shaker(1, 0.084, i + bar * 8), at(bar, i / 2), (i % 2 ? 0.109 : 0.045) * strength, 0.26);
    }
    if (marching) {
      play('snare', 38, at(bar, 2.5), 0.11, 0.12 * strength);
      play('snare', 40, at(bar, 3.5), 0.10, 0.17 * strength);
      play('bassoon', first[0] + 19, at(bar, 0.5), 0.15, 0.33 * strength);
    }
  }

  function sway(bar, strength) {
    const [first, second = first] = harmony[bar];
    bass(bar, 0, first[0], strength * 0.74, 1.43);
    bass(bar, 2, second === first ? first[1] : second[0], strength * 0.54, 1.04);
    chord(bar, 0, 'piano', 0.34 * strength, 1.42, 0.027);
    chord(bar, 2.5, 'harp', 0.26 * strength, 1.15, 0.047);
    play('violin', first[4], at(bar, 1.5), 0.19, 0.35 * strength);
  }

  // The skipping six-note call returns on woodwinds and in the closing cadence.
  const hello = '0:F#4:0.34 0.5:A4:0.29 1:B4:0.73:1.12 2:A4:0.31 2.5:F#4:0.33 3:E4:0.70:0.84';
  const answer = '0:D4:0.92 1:G4:0.28 1.5:B4:0.33 2:A4:1.26 3.5:F#4:0.31:0.70';
  const lift = '0:G4:0.31 0.5:B4:0.27 1:D5:0.79 2:B4:0.30 2.5:G4:0.31 3:E4:0.68';
  const resolve = '0:E4:0.30 0.5:F#4:0.27 1:A4:0.90 2.5:C#5:0.32 3:A4:0.68';
  const highHello = '0:A4:0.34 0.5:D5:0.30 1:E5:0.74 2:D5:0.32 2.5:B4:0.27 3:A4:0.78';
  const home = '0:F#4:0.39 0.5:A4:0.32 1:B4:0.71 2:A4:0.34 2.5:F#4:0.30 3:D4:0.78';

  // Opening: keys speak first. The wind picks up the answer when the phone appears.
  bounce(0, 0.74);
  line(0, 'piano', hello, 0.99);
  line(0, 'marimba', '0:F#5:0.33 1:B5:0.37 2.5:F#5:0.26', 0.42);
  line(0, 'glock', '1:B5:0.69', 0.28);
  line(0, 'violin', '3:A3:0.34 3.5:B3:0.24', 0.53);
  bounce(1, 0.78);
  line(1, 'clarinet', answer, 0.88);
  line(1, 'piano', '2.5:D5:0.29 3:E5:0.28 3.5:D5:0.31', 0.50);
  bounce(2, 0.86);
  line(2, 'clarinet', lift, 0.87);
  line(2, 'marimba', '0:G5:0.25 2:B4:0.29 3.5:G4:0.26', 0.38);
  bass(3, 0, key('A1'), 0.89, 1.4);
  chord(3, 0, 'violin', 0.42, 0.36);
  line(3, 'harp', '0.5:A3:1 0.75:D4:1 1:E4:1 1.25:A4:1 1.5:D5:1 1.75:E5:1', 0.72);
  line(3, 'flute', '2:C#5:0.84 3:A4:0.27 3.5:C#5:0.31', 0.89);
  chord(3, 3, 'piano', 0.36, 0.26);
  play('snare', 38, at(3, 3.5), 0.14, 0.17);

  // The first building gets a full beat of space. Each later landing has its own answer.
  for (let bar = 4; bar <= 9; bar++) bounce(bar, bar === 9 ? 1.01 : 0.89, bar >= 7);
  line(4, 'flute', '0:D5:0.80 1:E5:0.32 1.5:F#5:0.28 3:A4:0.33 3.5:B4:0.32', 0.90);
  line(4, 'violin', '0:F#4:0.3 0.5:A4:0.28', 0.65);
  line(5, 'clarinet', '0:C#5:0.68 1:A4:0.33 1.5:F#4:0.30 2:E4:1.12 3.5:F#4:0.33', 0.90);
  line(5, 'harp', '2.5:A4:0.80 3:C#5:0.76 3.5:E5:0.64', 0.57);
  line(6, 'clarinet', '0:B4:0.30 0.5:D5:0.32 1:F#5:0.75 2:E5:0.34 2.5:C#5:0.31 3:D5:0.54', 0.78);
  line(6, 'marimba', '0:B4:0.36 1:D5:0.36 2:F#5:0.36 3:A5:0.36', 0.43);
  line(7, 'bassoon', '0.5:G3:0.36 1:B3:0.34 2.5:D4:0.34 3:B3:0.34', 0.83);
  line(7, 'flute', '0.5:G4:0.48 1:B4:0.42 2.5:D5:0.50 3:B4:0.42', 0.71);
  line(8, 'clarinet', '0.5:G4:0.35 1:B4:0.61 2.5:A4:0.35 3:C#5:0.53 3.5:E5:0.29', 0.85);
  line(8, 'piano', '1.5:E4:0.41 3.5:A4:0.30', 0.63);
  line(9, 'flute', '0:D5:1.24 2:C#5:0.32 2.5:E5:0.30 3:A4:0.65', 0.91);
  line(9, 'clarinet', '0:F#4:1.08 2:E4:0.32 2.5:G4:0.28 3:E4:0.62', 0.63);

  // Merge: winding up the mechanism, then a miniature parade.
  sway(10, 0.92);
  line(10, 'marimba', '0:B4:0.33 0.5:G4:0.31 1:D5:0.32 2:B4:0.28 2.5:G4:0.29 3:E5:0.50', 0.79);
  line(10, 'bassoon', '1.5:G3:0.27 3.5:B3:0.34', 0.65);
  bass(11, 0, key('E2'), 0.84, 0.83);
  line(11, 'violin', '0:E4:0.32 0.5:F#4:0.29 1:G4:0.35 1.5:B4:0.32 2:D5:0.36 2.5:E5:0.35', 0.79);
  chord(11, 2, 'piano', 0.37, 0.75);
  for (let i = 0; i < 5; i++) play('snare', i % 2 ? 38 : 40, at(11, 2.5 + i * 0.25), 0.09, 0.09 + i * 0.041);
  for (let bar = 12; bar <= 16; bar++) bounce(bar, 0.99, true);
  line(12, 'clarinet', '0:F#4:1.13 1.5:A4:0.80 3:B4:0.76', 0.91);
  line(12, 'flute', '0:D5:1.02 1.5:E5:0.74 3:F#5:0.68', 0.80);
  line(13, 'flute', '0.5:G5:0.73 1.5:F#5:0.28 2:E5:0.31 2.5:B4:0.34 3:D5:0.76', 0.94);
  line(13, 'bassoon', '1:G3:0.31 2:B3:0.33 3:D4:0.30', 0.65);
  line(14, 'clarinet', highHello, 0.90);
  line(14, 'piano', '0:D4:0.32 1:F#4:0.65 2:F#4:0.31 3:D4:0.34 3.5:B3:0.29', 0.59);
  line(15, 'flute', '0:G4:0.37 0.5:B4:0.28 1:E5:0.87 2:E5:0.29 2.5:D5:0.26 3:C#5:0.78', 0.92);
  line(15, 'clarinet', '0:E4:0.38 1:G4:0.69 2:A4:0.30 3:G4:0.75', 0.67);
  line(16, 'piano', home, 0.94);
  line(16, 'flute', '0:D5:1.13 2:A4:0.32 2.5:F#4:0.31 3:D5:0.61', 0.73);
  line(16, 'glock', '0:D6:1.42 3:D5:0.53', 0.38);

  // Residents: a short bassoon reply, with the upper register reserved for the coins.
  for (let bar = 17; bar <= 21; bar++) bounce(bar, 0.92, bar < 20);
  line(17, 'bassoon', '0:G3:0.43 0.5:B3:0.29 1:D4:0.53 2:B3:0.32 2.5:G3:0.34 3:E3:0.54', 0.85);
  line(17, 'clarinet', '1:D5:0.63 3:B4:0.36 3.5:A4:0.26', 0.82);
  line(18, 'clarinet', hello, 0.93);
  line(18, 'piano', '1.5:F#5:0.33 2:E5:0.63 3.5:A4:0.38', 0.55);
  line(19, 'flute', '0:G4:0.34 0.5:B4:0.30 1:E5:0.56 2:C#5:0.67 3:A4:0.36', 0.84);
  line(19, 'cello', '2:E3:0.34 3.5:A3:0.31', 0.69);
  line(20, 'clarinet', '0:D4:0.74 1:F#4:0.76 2.5:A4:0.67 3.5:F#4:0.29', 0.87);
  line(20, 'piano', '0.5:A3:0.27 1.5:D4:0.32 2.5:F#4:0.30 3.5:B4:0.29', 0.57);
  line(21, 'clarinet', '0:G4:0.62 1.5:B4:0.79 3:A4:0.58', 0.87);
  line(21, 'harp', '2:E4:0.8 2.5:A4:0.62 3:C#5:0.56 3.5:E5:0.49', 0.52);

  // Weather changes the harmony from D major to a borrowed minor iv before the rainbow.
  for (let bar = 22; bar <= 26; bar++) sway(bar, [1, 0.97, 0.89, 0.78, 0.93][bar - 22]);
  line(22, 'flute', '0:F#5:1.08 1.5:E5:0.30 2:D5:0.81 3:A4:0.43 3.5:B4:0.37', 0.87);
  line(23, 'clarinet', '0:C#5:1.38 1.5:A4:0.34 2:F#4:0.65 3:E4:0.51 3.5:F#4:0.26', 0.83);
  line(24, 'piano', '0:D5:0.70 1:C#5:0.51 2:B4:0.54 2.5:A4:0.38 3:F#4:0.91', 0.80);
  line(24, 'clarinet', '0:B4:1.35 2:F#4:0.79 3:D4:0.79', 0.69);
  line(25, 'clarinet', '0:Bb4:1.41 2:G4:0.61 3:E4:0.56', 0.72);
  line(25, 'harp', '0.5:G4:0.94 1:D5:0.78 1.5:Bb4:0.72 2.5:D5:0.82 3:G4:0.72 3.5:E4:0.60', 0.49);
  line(26, 'flute', '0:A4:0.74 1:D5:1.20 2.5:E5:0.29 3:F#5:0.73', 0.87);
  line(26, 'piano', '0:A3:0.70 1:F#4:0.64 2:A4:0.74 3:D5:0.85', 0.64);

  // Four bars for 首页外观. Both taps fall on downbeats with a little space before them.
  const { darkBeat, lightBeat } = timeline.themeTaps;
  const moon = (instrument, pitch, position, length, gain) =>
    play(instrument, pitch, night + position * beat, length * beat, gain);

  // Daylight: the opening call in a higher register while the control settles.
  moon('piano', 'D3', 0, 2.88, 0.68);
  moon('harp', 'A3', 0.08, 2.14, 0.61);
  moon('piano', 'F#4', 0.14, 1.30, 0.56);
  moon('clarinet', 'F#4', 0, 0.36, 0.74);
  moon('clarinet', 'A4', 0.54, 0.30, 0.73);
  moon('clarinet', 'B4', 1, 0.93, 0.72);
  moon('harp', 'E5', 1.55, 0.75, 0.54);
  moon('marimba', 'D5', 2, 0.48, 0.49);
  moon('piano', 'A4', 2.54, 0.54, 0.64);
  moon('violin', 'F#4', 3, 0.41, 0.64);

  // Nightfall: plucked notes follow the lights, then a glockenspiel answers the shooting star.
  moon('piano', 'B2', darkBeat, 3.68, 0.74);
  moon('harp', 'F#3', darkBeat + 0.07, 2.94, 0.67);
  moon('piano', 'D4', darkBeat + 0.16, 2.40, 0.55);
  moon('flute', 'B4', darkBeat + 0.25, 1.58, 0.62);
  ['F#4', 'A4', 'B4', 'D5'].forEach((pitch, i) =>
    moon('harp', pitch, darkBeat + 1.25 + i * 0.50, 1.54, 0.52 + 0.06 * i));
  moon('glock', 'D6', darkBeat + 2.78, 1.65, 0.30);
  moon('clarinet', 'F#4', darkBeat + 3, 0.87, 0.55);
  moon('piano', 'G3', 8, 2.9, 0.61);
  moon('piano', 'B3', 8.08, 2.3, 0.44);
  moon('piano', 'E4', 8.16, 1.7, 0.51);
  moon('clarinet', 'G4', 8, 1.58, 0.66);
  moon('glock', 'B5', 8.75, 0.91, 0.24);
  moon('harp', 'D5', 9.08, 1.15, 0.61);
  moon('harp', 'B4', 9.53, 1.21, 0.58);
  moon('flute', 'A4', 10, 0.78, 0.59);
  moon('piano', 'G4', 11, 0.60, 0.57);

  // Daybreak: the harp climbs as the sun comes out, resolving on the season downbeat.
  moon('piano', 'A2', lightBeat, 3.4, 0.74);
  moon('clarinet', 'E4', lightBeat + 0.12, 1.26, 0.62);
  moon('piano', 'D4', lightBeat + 0.17, 1.54, 0.48);
  ['A3', 'E4', 'A4', 'C#5', 'E5', 'A5'].forEach((pitch, i) =>
    moon('harp', pitch, lightBeat + 0.75 + i * 0.51, 1.22, 0.51 + i * 0.046));
  moon('flute', 'A4', lightBeat + 1.5, 0.76, 0.66);
  moon('flute', 'C#5', lightBeat + 2.55, 1.0, 0.79);
  moon('glock', 'E6', lightBeat + 3.41, 0.94, 0.28);

  // Scrapbook: return of the theme. Leave the shutter on beat three exposed.
  bounce(27, 0.91);
  line(27, 'flute', highHello, 0.83);
  line(27, 'clarinet', hello, 0.64);
  bass(28, 0, key('C#2'), 0.82, 1.25);
  chord(28, 1, 'violin', 0.37, 0.32);
  line(28, 'piano', '0:E5:0.44 0.5:C#5:0.37 1:A4:0.57 3:E4:0.31 3.5:F#4:0.34', 0.84);
  line(28, 'glock', '3:E5:0.77', 0.34);
  bounce(29, 0.90);
  bounce(30, 0.82);
  line(29, 'clarinet', '0:B4:0.90 1:D5:0.35 1.5:C#5:0.27 2:B4:0.84 3:F#4:0.64', 0.83);
  line(29, 'harp', '0:F#4:1 1:A4:1 2:D5:1 3:B4:1', 0.56);
  line(30, 'flute', '0:G4:0.36 0.5:B4:0.34 1:E5:0.70 2:C#5:0.70 3:A4:0.74', 0.87);

  // Xiaohe: thinner orchestration and shorter answers make room for the scan and typing.
  sway(31, 0.95);
  sway(32, 0.89);
  line(31, 'piano', lift, 0.97);
  line(31, 'marimba', '0:G5:0.30 1:D5:0.33 2.5:G4:0.33', 0.45);
  line(32, 'clarinet', '0:E4:0.71 1:A4:0.28 1.5:C#5:0.28 2:E5:0.91 3.5:C#5:0.28', 0.78);
  bass(33, 0, key('F#2'), 0.79, 1.2);
  bass(33, 2, key('B1'), 0.70, 0.96);
  chord(33, 0, 'piano', 0.32, 1.53);
  chord(33, 2, 'piano', 0.34, 1.16);
  line(33, 'violin', '0.5:A3:0.26 1.5:C#4:0.32 2.5:F#4:0.31 3.5:D#4:0.35', 0.63);
  bounce(34, 0.78);
  line(34, 'flute', '0:E5:0.66 1:B4:0.38 1.5:G4:0.35 2:A4:0.63 3:C#5:0.78', 0.79);
  for (let bar = 35; bar <= 38; bar++) sway(bar, 0.91);
  line(35, 'clarinet', hello, 0.81);
  line(36, 'piano', answer, 0.95);
  line(36, 'flute', '1:B4:0.69 2:D5:1.05 3.5:A4:0.27', 0.66);
  line(37, 'clarinet', '0:G4:0.89 1:B4:0.32 1.5:D5:0.30 2:E5:0.69 3:B4:0.78', 0.80);
  line(37, 'harp', '0:B3:0.95 1:D4:0.80 2:G4:0.90 3:E4:0.80', 0.58);
  line(38, 'flute', resolve, 0.87);
  line(38, 'violin', '2:E4:0.31 2.5:G4:0.28 3:A4:0.34 3.5:C#5:0.32', 0.55);

  // Brand reprise and a hand-played ritardando ending.
  bounce(39, 0.98, true);
  bounce(40, 0.92);
  line(39, 'flute', highHello, 0.82);
  line(39, 'clarinet', hello, 0.70);
  line(39, 'marimba', '0:F#5:0.33 1:B5:0.37 2.5:F#5:0.26', 0.48);
  line(40, 'clarinet', '0:G4:0.32 0.5:B4:0.32 1:D5:0.81 2:C#5:0.37 2.5:B4:0.30 3:A4:0.71', 0.93);
  line(40, 'piano', '0:B3:0.39 1:G4:0.65 2:A4:0.40 3:E4:0.75', 0.69);
  bass(41, 0, key('D2'), 0.99, 1.59);
  chord(41, 0, 'piano', 0.47, 2.22, 0.025);
  line(41, 'clarinet', '0:F#4:1.27 2:A4:0.33 2.5:B4:0.30 3:A4:0.59', 0.82);
  line(41, 'harp', '0:A3:1.43 0.5:D4:1.33 1:F#4:1.47 2:D5:1.05 3:F#5:1.14', 0.67);
  line(42, 'piano', '0:D3:2.75 0.08:A3:2.63 0.17:D4:2.46 0.26:F#4:2.31 0.41:B4:2.15 0.57:D5:2.11', 0.63);
  line(42, 'glock', '0.59:D6:1.75', 0.41);
  line(42, 'flute', '0:D5:1.24', 0.63);
  room(track);
}
