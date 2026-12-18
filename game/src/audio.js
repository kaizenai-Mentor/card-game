// Synthesized WebAudio: paper, bells and harbour weather, no samples.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

function tone({ freq, end, type = "sine", gain = 0.12, delay = 0, length = 0.22 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (end) osc.frequency.exponentialRampToValueAtTime(end, start + length);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + length + 0.05);
}

function noise({ gain = 0.08, delay = 0, length = 0.14, lowpass = 2400 }) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * length));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

export const sfx = {
  unlock() {
    ensureContext();
  },
  deal() {
    noise({ gain: 0.05, length: 0.09, lowpass: 3200 });
  },
  play(chain) {
    const base = 392 * Math.pow(1.122, Math.min(chain, 6));
    tone({ freq: base, type: "triangle", gain: 0.14, length: 0.2 });
    tone({ freq: base * 1.5, type: "sine", gain: 0.08, delay: 0.05, length: 0.24 });
    noise({ gain: 0.04, length: 0.08, lowpass: 3800 });
  },
  hit(big) {
    tone({ freq: big ? 130 : 180, end: 55, type: "sine", gain: 0.22, length: 0.3 });
    noise({ gain: big ? 0.16 : 0.1, length: 0.18, lowpass: 900 });
  },
  ward() {
    tone({ freq: 523, type: "sine", gain: 0.1, length: 0.3 });
    tone({ freq: 784, type: "sine", gain: 0.07, delay: 0.07, length: 0.34 });
  },
  mend() {
    [440, 554, 659].forEach((freq, i) =>
      tone({ freq, type: "sine", gain: 0.08, delay: i * 0.09, length: 0.3 }));
  },
  draw() {
    noise({ gain: 0.06, length: 0.12, lowpass: 4200 });
    tone({ freq: 880, end: 1175, type: "sine", gain: 0.05, length: 0.16 });
  },
  turn() {
    tone({ freq: 659, type: "triangle", gain: 0.09, length: 0.18 });
    tone({ freq: 494, type: "triangle", gain: 0.09, delay: 0.11, length: 0.22 });
  },
  win() {
    [523, 659, 784, 1047, 1319].forEach((freq, i) =>
      tone({ freq, type: "triangle", gain: 0.13, delay: i * 0.13, length: 0.5 }));
  },
  lose() {
    [392, 330, 262, 196].forEach((freq, i) =>
      tone({ freq, type: "sine", gain: 0.13, delay: i * 0.17, length: 0.55 }));
  },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}
