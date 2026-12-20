// Procedural Web Audio API synthesizer — zero external audio files!

let ctx: AudioContext | null = null;
let muted = false;
let ambientEnabled = false;
let ambientOsc: OscillatorNode | null = null;
let ambientGain: GainNode | null = null;

export function setMuted(m: boolean) {
  muted = m;
  if (ambientGain && ctx) {
    ambientGain.gain.setTargetAtTime(m || !ambientEnabled ? 0.0001 : 0.014, ctx.currentTime, 0.15);
  }
}

export function setAmbient(on: boolean) {
  ambientEnabled = on;
  const c = getCtx();
  if (!c) return;
  if (!on) {
    if (ambientGain) ambientGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.2);
    return;
  }
  if (!ambientOsc) {
    ambientOsc = c.createOscillator();
    ambientGain = c.createGain();
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    ambientOsc.type = 'sawtooth';
    ambientOsc.frequency.value = 58;
    ambientGain.gain.value = 0.0001;
    ambientOsc.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(c.destination);
    ambientOsc.start();
  }
  if (ambientGain) {
    ambientGain.gain.setTargetAtTime(muted ? 0.0001 : 0.014, c.currentTime, 0.3);
  }
}

export function isAmbient(): boolean {
  return ambientEnabled;
}

export function isMuted(): boolean {
  return muted;
}

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = 'square',
  vol = 0.08,
  slideTo?: number,
  delay = 0
) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(vol, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function sfxClick(combo = 1) {
  const pitch = 210 + Math.min(12, combo) * 28;
  tone(pitch, 0.055, 'triangle', 0.11, pitch * 0.55);
  tone(pitch * 2.1, 0.03, 'square', 0.03, pitch * 1.3);
}

export function sfxCrit() {
  tone(523.25, 0.09, 'square', 0.06, undefined, 0);
  tone(659.25, 0.09, 'square', 0.06, undefined, 0.05);
  tone(1046.5, 0.16, 'triangle', 0.09, undefined, 0.1);
}

export function sfxBuy() {
  tone(440, 0.06, 'triangle', 0.09, 660, 0);
  tone(660, 0.09, 'triangle', 0.08, 880, 0.05);
}

export function sfxError() {
  // Classic cursed retro OS error chord
  tone(190, 0.18, 'sawtooth', 0.07, 160, 0);
  tone(142, 0.22, 'sawtooth', 0.06, 120, 0.02);
}

export function sfxSiren() {
  tone(620, 0.18, 'sawtooth', 0.055, 880, 0);
  tone(880, 0.18, 'sawtooth', 0.055, 620, 0.19);
}

export function sfxFlatline() {
  tone(980, 0.28, 'sine', 0.06, 980, 0);
}

export function sfxNotify() {
  tone(784, 0.07, 'sine', 0.07, undefined, 0);
  tone(1046, 0.11, 'sine', 0.06, undefined, 0.065);
}

export function sfxEraUp() {
  const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
  notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.08, undefined, i * 0.06));
}

export function sfxStartup() {
  // Warm nostalgic retro OS boot chord
  const notes = [293.66, 369.99, 440.0, 587.33];
  notes.forEach((n, i) => tone(n, 0.42, 'sine', 0.06, undefined, i * 0.09));
}

export function sfxShutdown() {
  tone(659, 0.22, 'sine', 0.07, undefined, 0);
  tone(523, 0.22, 'sine', 0.07, undefined, 0.18);
  tone(392, 0.28, 'sine', 0.07, undefined, 0.36);
  tone(261, 0.5, 'sine', 0.08, 90, 0.56);
}
