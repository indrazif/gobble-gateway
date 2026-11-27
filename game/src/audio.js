// Every sound is synthesised with WebAudio (no audio files); it starts on the first gesture.

let context = null;
let master = null;
let muted = false;
let musicTimer = 0;
let musicStep = 0;

function ensure() {
  if (context) return context;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  master = context.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(context.destination);
  return context;
}

/** One enveloped oscillator note. */
function tone(type, from, to, duration, volume, delay = 0) {
  const ctx = ensure();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

/** A burst of filtered noise: thuds, whooshes and oven hiss. */
function noise(duration, volume, frequency, delay = 0) {
  const ctx = ensure();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
}

/** The turkey's gobble: a fast warbling pitch slide. */
function gobble(base, delay = 0) {
  for (let i = 0; i < 5; i += 1) tone('sawtooth', base * (1.25 - i * 0.05), base * (0.9 - i * 0.04), 0.07, 0.12, delay + i * 0.065);
}

export const sound = {
  unlock() {
    const ctx = ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume();
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  isMuted: () => muted,
  jump: () => tone('square', 330, 660, 0.14, 0.12),
  flap: () => {
    noise(0.12, 0.25, 900);
    tone('triangle', 520, 880, 0.12, 0.1);
  },
  corn: () => {
    tone('sine', 880, 1320, 0.1, 0.18);
    tone('sine', 1320, 1760, 0.12, 0.14, 0.07);
  },
  hit: () => {
    noise(0.25, 0.6, 220);
    gobble(420);
  },
  nearMiss: () => noise(0.18, 0.2, 2400),
  /** Diving into hay or a cupboard: a rustle and a nervous little gobble. */
  hide: () => {
    noise(0.3, 0.45, 1400);
    gobble(300, 0.25);
  },
  /** The farmer sees Tom: a sharp two-note alarm. */
  spotted: () => {
    tone('square', 880, 880, 0.12, 0.16);
    tone('square', 660, 660, 0.18, 0.16, 0.13);
    noise(0.2, 0.3, 600, 0.05);
  },
  /** Biscuit's nose finds the hiding place: three quick sniffs and a low woof. */
  sniff: () => {
    [0, 0.12, 0.24].forEach((d) => noise(0.07, 0.3, 3200, d));
    tone('sawtooth', 160, 110, 0.22, 0.14, 0.4);
  },
  /** A corn decoy flicked out: a rattle of kernels and a happy yip. */
  decoy: () => {
    noise(0.25, 0.25, 2600);
    tone('triangle', 700, 1100, 0.12, 0.14, 0.3);
  },
  /** He gave up the search: a sly tiptoe jingle. */
  sneaky: () => [392, 466, 523, 698].forEach((f, i) => tone('triangle', f, f, 0.12, 0.12, i * 0.1)),
  /** A new stage: a short fanfare. */
  stage: () => [523, 659, 784, 659, 1046].forEach((f, i) => tone('square', f, f, i === 4 ? 0.3 : 0.11, 0.1, i * 0.1)),
  power: () => [660, 880, 1175, 1568].forEach((f, i) => tone('sine', f, f * 1.02, 0.1, 0.15, i * 0.06)),
  corner: () => {
    tone('sawtooth', 220, 440, 0.3, 0.12);
    tone('sawtooth', 233, 466, 0.3, 0.1, 0.32);
  },
  stumble: () => {
    noise(0.35, 0.6, 160);
    tone('sine', 200, 70, 0.35, 0.18, 0.05);
  },
  start: () => {
    gobble(360);
    [523, 659, 784].forEach((f, i) => tone('square', f, f, 0.12, 0.1, 0.3 + i * 0.1));
  },
  caught: () => {
    [392, 370, 349, 262].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.3, 0.14, i * 0.3));
  },
  escaped: () => {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone('square', f, f, 0.16, 0.12, i * 0.12));
    gobble(480, 0.8);
  },
  /** A light banjo-ish loop while running, stepped from the game loop. */
  music(dt, running, tempo = 1) {
    if (!running || !context || muted) return;
    musicTimer -= dt;
    if (musicTimer > 0) return;
    musicTimer = 0.18 / tempo;
    const line = [196, 0, 247, 294, 196, 0, 330, 294, 262, 0, 247, 220, 196, 220, 247, 0];
    const f = line[musicStep % line.length];
    if (f) tone('triangle', f, f * 0.99, 0.16, 0.05);
    if (musicStep % 4 === 0) tone('sine', 98, 60, 0.12, 0.08);
    musicStep += 1;
  },
};
