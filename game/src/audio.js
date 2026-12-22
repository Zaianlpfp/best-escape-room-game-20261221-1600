// audio.js — every sound is synthesized with WebAudio: no files, no network.
// A lazy AudioContext (created on the first user gesture, as browsers require)
// plays short envelopes: leaf clicks, shears snipping a vine, water pouring,
// a flytrap snap, keypad beeps, a lock clunk, and dawn birds outside the glass.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.2, slideTo = null, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.06, gain = 0.15, freq = 1800, delay = 0 } = {}) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 1.1;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const playClick = () => { noiseBurst({ dur: 0.04, gain: 0.12, freq: 2600 }); tone(740, { type: 'triangle', dur: 0.05, gain: 0.05 }); };
export const playPickup = () => { tone(587, { type: 'triangle', dur: 0.12, gain: 0.12, slideTo: 988 }); };
export const playSnip = () => { noiseBurst({ dur: 0.07, gain: 0.18, freq: 3400 }); noiseBurst({ dur: 0.09, gain: 0.14, freq: 2400, delay: 0.11 }); tone(1180, { type: 'square', dur: 0.04, gain: 0.04 }); };
export const playDoorThump = () => { tone(110, { type: 'sine', dur: 0.16, gain: 0.32, slideTo: 66 }); noiseBurst({ dur: 0.05, gain: 0.14, freq: 700 }); };
export const playRatchet = () => { noiseBurst({ dur: 0.05, gain: 0.16, freq: 1500 }); tone(210, { type: 'square', dur: 0.05, gain: 0.05 }); };
export const playKeypadBeep = (digit) => tone(660 + Number(digit) * 45, { type: 'sine', dur: 0.11, gain: 0.14 });
export const playKeypadReject = () => { tone(180, { type: 'sawtooth', dur: 0.22, gain: 0.1 }); tone(150, { type: 'sawtooth', dur: 0.28, gain: 0.1, delay: 0.12 }); };
export const playLockClunk = () => { tone(90, { type: 'sine', dur: 0.35, gain: 0.35, slideTo: 55 }); noiseBurst({ dur: 0.09, gain: 0.2, freq: 500 }); tone(1318, { type: 'triangle', dur: 0.18, gain: 0.08, delay: 0.05 }); };
export const playPour = () => { noiseBurst({ dur: 0.55, gain: 0.09, freq: 1100 }); tone(392, { type: 'sine', dur: 0.4, gain: 0.05, slideTo: 262 }); };
export const playBloom = () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'sine', dur: 0.45, gain: 0.1, delay: i * 0.13 })); noiseBurst({ dur: 0.4, gain: 0.05, freq: 3000 }); };
export const playSnap = () => { noiseBurst({ dur: 0.05, gain: 0.22, freq: 900 }); tone(160, { type: 'square', dur: 0.07, gain: 0.1, slideTo: 90 }); };
export const playBee = () => { tone(1568, { type: 'sine', dur: 0.3, gain: 0.07, slideTo: 2093 }); tone(2349, { type: 'sine', dur: 0.35, gain: 0.05, delay: 0.12 }); };

export function playMorning() {
  // Dawn outside the glass: two soft bird-like calls over a warm fundamental.
  for (const [delay, f] of [[0, 1568], [0.28, 2093], [0.52, 1568]]) {
    tone(f, { type: 'sine', dur: 0.22, gain: 0.09, delay, slideTo: f * 1.18 });
  }
  tone(392, { type: 'triangle', dur: 0.9, gain: 0.1, delay: 0.1 });
}

export function playEscapeChime() {
  [392, 494, 587, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.12, delay: i * 0.14 }));
}
