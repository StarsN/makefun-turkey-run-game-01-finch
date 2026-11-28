// All sound is synthesized with WebAudio: short oscillator envelopes, no
// audio files, no network. The context is created lazily on the first user
// gesture so browsers allow it.

let context = null;
let muted = false;

function ensureContext() {
  if (context) return context;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  context = new AudioContext();
  return context;
}

/** Call from a user gesture (click / key) so audio is allowed to start. */
export function unlockAudio() {
  const ctx = ensureContext();
  if (ctx && ctx.state === 'suspended') void ctx.resume();
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone({ frequency, endFrequency, duration, type, volume, delay = 0 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function noise({ duration, volume, delay = 0, lowpass = 1200 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

export const sfx = {
  jump() {
    tone({ frequency: 320, endFrequency: 620, duration: 0.14, type: 'sine', volume: 0.16 });
  },
  doubleJump() {
    tone({ frequency: 420, endFrequency: 840, duration: 0.14, type: 'triangle', volume: 0.16 });
  },
  corn() {
    tone({ frequency: 880, duration: 0.09, type: 'sine', volume: 0.18 });
    tone({ frequency: 1318, duration: 0.12, type: 'sine', volume: 0.14, delay: 0.07 });
  },
  feather() {
    [523, 659, 784, 1046].forEach((frequency, i) =>
      tone({ frequency, duration: 0.12, type: 'triangle', volume: 0.14, delay: i * 0.06 }),
    );
  },
  hit() {
    noise({ duration: 0.22, volume: 0.3, lowpass: 700 });
    tone({ frequency: 160, endFrequency: 60, duration: 0.25, type: 'sawtooth', volume: 0.2 });
  },
  gobble() {
    // A three-syllable gobble: quick descending square blips.
    [420, 360, 300].forEach((frequency, i) =>
      tone({ frequency, endFrequency: frequency - 90, duration: 0.11, type: 'square', volume: 0.08, delay: i * 0.12 }),
    );
  },
  spotted() {
    tone({ frequency: 980, endFrequency: 980, duration: 0.09, type: 'square', volume: 0.1 });
    tone({ frequency: 980, endFrequency: 980, duration: 0.09, type: 'square', volume: 0.1, delay: 0.13 });
  },
  escape() {
    [523, 659, 784, 1046, 1318].forEach((frequency, i) =>
      tone({ frequency, duration: 0.22, type: 'triangle', volume: 0.16, delay: i * 0.1 }),
    );
  },
  caught() {
    [392, 370, 349, 311].forEach((frequency, i) =>
      tone({ frequency, duration: 0.3, type: 'sawtooth', volume: 0.1, delay: i * 0.22 }),
    );
  },
  click() {
    tone({ frequency: 660, duration: 0.05, type: 'sine', volume: 0.1 });
  },
};
