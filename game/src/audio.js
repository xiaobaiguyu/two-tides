// audio.js — every sound is synthesized with WebAudio: no files, no network.
// Found chimes climb a pentatonic ladder with your combo; wrong clicks thud.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

/** One enveloped oscillator note. */
function note(freq, { type = 'sine', dur = 0.22, gain = 0.16, delay = 0, slide = 0 } = {}) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

/** Satisfying two-note chime; pitch rises with the combo step. */
export function playFound(comboStep = 0) {
  const base = LADDER[Math.min(comboStep, LADDER.length - 1)];
  note(base, { type: 'triangle', dur: 0.28, gain: 0.20 });
  note(base * 1.5, { type: 'sine', dur: 0.34, gain: 0.14, delay: 0.055 });
  note(base * 2, { type: 'sine', dur: 0.22, gain: 0.07, delay: 0.11 });
}

/** Low wooden thud for a wrong click. */
export function playWrong() {
  note(140, { type: 'sine', dur: 0.20, gain: 0.22, slide: -70 });
  note(90, { type: 'triangle', dur: 0.24, gain: 0.16, slide: -30 });
}

/** Sparkly hint shimmer. */
export function playHint() {
  for (let i = 0; i < 4; i++) note(1567.98 * Math.pow(1.122, i), { dur: 0.16, gain: 0.07, delay: i * 0.06 });
}

/** Clock tick for the last ten seconds. */
export function playTick(urgent = false) {
  note(urgent ? 1174.66 : 987.77, { type: 'square', dur: 0.05, gain: 0.045 });
}

/** Scene-clear arpeggio; stars add extra notes. */
export function playClear(stars = 1) {
  const seq = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
  const n = 3 + stars;
  for (let i = 0; i < n; i++) note(seq[i], { type: 'triangle', dur: 0.4, gain: 0.16, delay: i * 0.11 });
}

/** Time-up descending line. */
export function playTimeUp() {
  note(659.25, { type: 'triangle', dur: 0.3, gain: 0.15 });
  note(523.25, { type: 'triangle', dur: 0.3, gain: 0.15, delay: 0.18 });
  note(392.0, { type: 'triangle', dur: 0.5, gain: 0.16, delay: 0.36 });
}

/** Soft UI click. */
export function playClick() {
  note(740, { type: 'triangle', dur: 0.07, gain: 0.08 });
}
