"use client";

/**
 * Generative lofi, synthesised live with the Web Audio API: warm detuned pads on a slow jazzy progression,
 * a soft sine bass, sparse bell-like keys, a lazy swung beat, tape wobble and vinyl crackle.
 * Nothing is sampled, so there is no audio file to ship and no third-party licence to honour.
 */
const BPM = 68;
const BEAT = 60 / BPM;
const SWING = 0.16; // off-beat 8ths arrive late

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

// Dm9 – Bbmaj7 – Fmaj7 – Am7 (each lasts two bars). [bass root, pad voicing…]
const CHORDS: { bass: number; pad: number[]; keys: number[] }[] = [
  { bass: 38, pad: [57, 60, 64, 67], keys: [74, 76, 77, 81, 84] },
  { bass: 34, pad: [58, 62, 65, 69], keys: [74, 77, 79, 81, 86] },
  { bass: 41, pad: [57, 60, 64, 67], keys: [72, 76, 77, 81, 84] },
  { bass: 45, pad: [55, 60, 64, 67], keys: [72, 76, 79, 81, 84] },
];

export class Lofi {
  private ctx: AudioContext;
  private bus!: GainNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private step = 0;
  private nextTime = 0;
  private nodes: AudioNode[] = [];
  private sources: AudioScheduledSourceNode[] = [];
  private wobble!: GainNode;
  private noise!: AudioBuffer;
  private delayIn!: GainNode;
  running = false;

  constructor(ctx: AudioContext, private dest: AudioNode) {
    this.ctx = ctx;
  }

  private build() {
    const c = this.ctx;
    // Everything passes a warm low-pass, the classic "muffled tape" tone.
    const tone = c.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 2600;
    tone.Q.value = 0.4;
    tone.connect(this.dest);
    this.bus = c.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(tone);

    // Soft echo for the keys.
    const delay = c.createDelay(1);
    delay.delayTime.value = BEAT * 0.75;
    const fb = c.createGain();
    fb.gain.value = 0.38;
    const dl = c.createBiquadFilter();
    dl.type = "lowpass";
    dl.frequency.value = 1500;
    this.delayIn = c.createGain();
    this.delayIn.gain.value = 0.5;
    this.delayIn.connect(delay);
    delay.connect(dl);
    dl.connect(fb);
    fb.connect(delay);
    dl.connect(this.bus);

    // Tape wobble: a slow LFO on oscillator detune.
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.35;
    this.wobble = c.createGain();
    this.wobble.gain.value = 9;
    lfo.connect(this.wobble);
    lfo.start();
    this.sources.push(lfo);

    // Noise buffer shared by hats, snare and crackle.
    const len = c.sampleRate * 2;
    this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // Vinyl crackle: sparse clicks on top of a faint hiss.
    const crack = c.createBuffer(1, len, c.sampleRate);
    const cd = crack.getChannelData(0);
    for (let i = 0; i < len; i++) {
      cd[i] = (Math.random() * 2 - 1) * 0.04;
      if (Math.random() < 0.0004) cd[i] = (Math.random() * 2 - 1) * 0.9;
    }
    const cs = c.createBufferSource();
    cs.buffer = crack;
    cs.loop = true;
    const chp = c.createBiquadFilter();
    chp.type = "highpass";
    chp.frequency.value = 1200;
    const cg = c.createGain();
    cg.gain.value = 0.05;
    cs.connect(chp);
    chp.connect(cg);
    cg.connect(this.bus);
    cs.start();
    this.sources.push(cs);
    this.nodes.push(tone, this.bus, delay, fb, dl, this.delayIn, this.wobble, chp, cg);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.build();
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.tick(), 60);
    this.tick();
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    const t = this.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setTargetAtTime(0, t, 0.15);
    const srcs = this.sources;
    const nodes = this.nodes;
    this.sources = [];
    this.nodes = [];
    setTimeout(() => {
      srcs.forEach((s) => {
        try {
          s.stop();
        } catch {}
      });
      nodes.forEach((n) => n.disconnect());
    }, 900);
  }

  private tick() {
    // Schedule a little ahead of the clock so timing stays tight even when the main thread is busy.
    while (this.nextTime < this.ctx.currentTime + 0.35) {
      this.schedule(this.step, this.nextTime);
      // 8th-note grid, odd steps swung late.
      const eighth = BEAT / 2;
      this.step++;
      this.nextTime += eighth + (this.step % 2 === 1 ? SWING * eighth : -SWING * eighth);
    }
  }

  private schedule(step: number, t: number) {
    const inBar = step % 8; // 8 eighths per bar
    const bar = Math.floor(step / 8);
    const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
    if (step % 16 === 0) {
      this.pad(chord.pad, t, BEAT * 8);
      this.bass(chord.bass, t, BEAT * 3.6);
    }
    if (inBar === 4 + 3 && bar % 2 === 1) this.bass(chord.bass + 7, t, BEAT * 0.9); // little walk to the fifth

    // Drums: kick on 1 and the "and" of 2, soft backbeat on 2 and 4, hats on 8ths.
    if (inBar === 0 || inBar === 3) this.kick(t, inBar === 0 ? 0.5 : 0.3);
    if (inBar === 2 || inBar === 6) this.snare(t);
    this.hat(t, inBar % 2 === 0 ? 0.05 : 0.025 + Math.random() * 0.02);

    // Sparse, unhurried keys.
    if (Math.random() < (inBar % 2 === 0 ? 0.22 : 0.1)) {
      const n = chord.keys[Math.floor(Math.random() * chord.keys.length)];
      this.key(n, t + Math.random() * 0.02);
    }
  }

  private pad(notes: number[], t: number, dur: number) {
    const c = this.ctx;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1000;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.085, t + 1.2);
    g.gain.setValueAtTime(0.085, t + dur - 1.5);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.6);
    lp.connect(g);
    g.connect(this.bus);
    for (const n of notes) {
      for (const det of [-6, 6]) {
        const o = c.createOscillator();
        o.type = "triangle";
        o.frequency.value = mtof(n);
        o.detune.value = det;
        this.wobble.connect(o.detune);
        o.connect(lp);
        o.start(t);
        o.stop(t + dur + 0.7);
      }
    }
  }

  private bass(note: number, t: number, dur: number) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.value = mtof(note);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.bus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private key(note: number, t: number) {
    const c = this.ctx;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.07, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 1.8);
    g.connect(this.bus);
    g.connect(this.delayIn);
    for (const [type, mul, vol] of [["sine", 1, 1], ["triangle", 2, 0.25]] as const) {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = mtof(note) * mul;
      const og = c.createGain();
      og.gain.value = vol;
      this.wobble.connect(o.detune);
      o.connect(og);
      og.connect(g);
      o.start(t);
      o.stop(t + 1.9);
    }
  }

  private kick(t: number, vol: number) {
    const c = this.ctx;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g);
    g.connect(this.bus);
    o.start(t);
    o.stop(t + 0.32);
  }

  private noiseHit(t: number, dur: number, type: BiquadFilterType, freq: number, vol: number) {
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(this.bus);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.02);
  }

  private snare(t: number) {
    this.noiseHit(t, 0.18, "bandpass", 1900, 0.13);
  }
  private hat(t: number, vol: number) {
    this.noiseHit(t, 0.05, "highpass", 7500, vol);
  }
}
