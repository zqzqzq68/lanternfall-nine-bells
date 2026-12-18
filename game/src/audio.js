// Tiny synthesized bell-and-lantern sounds; no audio files needed.
let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(frequency, seconds, gainValue, type = "sine", delay = 0) {
  if (muted) return;
  try {
    context = context || new (window.AudioContext || window.webkitAudioContext)();
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds);
  } catch { /* Sound is decoration; the duel continues silently. */ }
}

export function playSound(kind) {
  if (kind === "play") { tone(392, 0.18, 0.05, "triangle"); tone(587, 0.24, 0.04, "sine", 0.07); }
  if (kind === "attack") { tone(180, 0.16, 0.07, "sawtooth"); tone(880, 0.3, 0.035, "sine", 0.05); }
  if (kind === "bell") { tone(1046, 0.8, 0.06); tone(1568, 0.7, 0.03, "sine", 0.08); }
  if (kind === "win") [523, 659, 784, 1046].forEach((note, i) => tone(note, 0.7, 0.05, "triangle", i * 0.16));
  if (kind === "lose") [392, 330, 262, 196].forEach((note, i) => tone(note, 0.8, 0.05, "triangle", i * 0.2));
  if (kind === "click") tone(660, 0.08, 0.03, "triangle");
}
