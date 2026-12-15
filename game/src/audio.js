// Fully synthesised WebAudio sounds — no assets, no network.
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

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(combo = 1) {
    const base = 660 + Math.min(combo, 8) * 45;
    tone(base, 0.18, 'sine', 0.14);
    tone(base * 1.5, 0.28, 'sine', 0.12, 0.07);
    tone(base * 2, 0.34, 'triangle', 0.07, 0.14);
  },
  mistake() { tone(190, 0.22, 'sawtooth', 0.05, 0, 130); },
  hint() { tone(1180, 0.3, 'sine', 0.08, 0, 1560); },
  click() { tone(520, 0.07, 'triangle', 0.06); },
  levelClear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, i * 0.11)); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, i * 0.13)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'sine', 0.1, i * 0.16)); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
