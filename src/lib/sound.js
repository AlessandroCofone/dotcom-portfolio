import { storage } from './assets.js';

/** Tiny square-wave beeps generated with Web Audio — no audio files needed. */
let ctx = null;
let enabled = storage.get('mp-sound', true);
const listeners = new Set();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.06, { type = 'square', vol = 0.035, delay = 0, slide = 0 } = {}) {
  if (!enabled) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  move: () => tone(620, 0.03),
  select: () => tone(880, 0.05),
  back: () => tone(330, 0.06),
  boot: () => {
    tone(1046, 0.07, { vol: 0.05 });
    tone(2093, 0.35, { vol: 0.05, delay: 0.08 });
  },
  start: () => {
    tone(523, 0.06);
    tone(784, 0.1, { delay: 0.07 });
  },
  pause: () => tone(440, 0.08),
  hit: () => {
    tone(300, 0.25, { type: 'sawtooth', vol: 0.05, slide: -220 });
    tone(150, 0.4, { type: 'square', vol: 0.03, delay: 0.12, slide: -90 });
  },
};

export function isSoundOn() {
  return enabled;
}

export function setSound(on) {
  enabled = on;
  storage.set('mp-sound', on);
  listeners.forEach((fn) => fn(on));
  if (on) sfx.select();
}

export function onSoundChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
