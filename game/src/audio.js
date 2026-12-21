// audio.js — every sound is synthesized with WebAudio: no files, no network.
// A lazy AudioContext (created on the first user gesture, as browsers require)
// plays short envelopes: wooden clicks, a ratchet, keypad beeps, a lock clunk,
// and the ninth bell itself.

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

export const playClick = () => { noiseBurst({ dur: 0.04, gain: 0.12, freq: 2400 }); tone(620, { type: 'triangle', dur: 0.05, gain: 0.05 }); };
export const playPickup = () => { tone(520, { type: 'triangle', dur: 0.12, gain: 0.12, slideTo: 880 }); };
export const playScrewTurn = () => { for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.03, gain: 0.1, freq: 3200, delay: i * 0.09 }); };
export const playRatchet = () => { noiseBurst({ dur: 0.05, gain: 0.16, freq: 1400 }); tone(190, { type: 'square', dur: 0.05, gain: 0.05 }); };
export const playKeypadBeep = (digit) => tone(660 + Number(digit) * 45, { type: 'sine', dur: 0.11, gain: 0.14 });
export const playKeypadReject = () => { tone(180, { type: 'sawtooth', dur: 0.22, gain: 0.1 }); tone(150, { type: 'sawtooth', dur: 0.28, gain: 0.1, delay: 0.12 }); };
export const playLockClunk = () => { tone(90, { type: 'sine', dur: 0.35, gain: 0.35, slideTo: 55 }); noiseBurst({ dur: 0.09, gain: 0.2, freq: 500 }); tone(1240, { type: 'triangle', dur: 0.18, gain: 0.08, delay: 0.05 }); };
export const playOilSquirt = () => noiseBurst({ dur: 0.35, gain: 0.08, freq: 5200 });
export const playWaterDrip = () => tone(900, { type: 'sine', dur: 0.18, gain: 0.04, slideTo: 420 });

export function ringNinthBell() {
  // A struck bell: inharmonic partials over a deep fundamental, long decay.
  const base = 196; // G3
  for (const [mult, gain, dur] of [[1, 0.32, 3.2], [2.02, 0.18, 2.4], [2.74, 0.12, 1.8], [3.76, 0.07, 1.2], [5.4, 0.04, 0.7]]) {
    tone(base * mult, { type: 'sine', dur, gain });
  }
  noiseBurst({ dur: 0.03, gain: 0.1, freq: 2600 });
}

export function playEscapeChime() {
  [392, 494, 587, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.5, gain: 0.12, delay: i * 0.14 }));
}
