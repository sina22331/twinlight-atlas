// Procedural sound: a gentle plucked-string loop for the atlas office, a
// bright chime arpeggio for each find, a soft thud for a wrong mark and a
// paper stamp for a finished page. Everything is synthesised; no files.

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const CHORDS = [[0, 2, 4], [5, 0, 2], [3, 5, 0], [4, 6, 1]];

export class AtlasAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.bar = 0;
    this.step = 0;
  }

  // Browsers insist on a gesture first; call from any pointer or key handler.
  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.55;
    const comp = this.ctx.createDynamicsCompressor();
    this.master.connect(comp);
    comp.connect(this.ctx.destination);
    this.startMusic();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.55;
  }

  pluck(freq, when, gain = 0.16, decay = 1.4) {
    if (!this.ctx) return;
    const t = when ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, t);
    filter.frequency.exponentialRampToValueAtTime(700, t + decay);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.35;
    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    osc.start(t); osc2.start(t);
    osc.stop(t + decay + 0.05); osc2.stop(t + decay + 0.05);
  }

  startMusic() {
    if (this.musicTimer) return;
    const tick = () => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + 0.06;
      const chord = CHORDS[this.bar % CHORDS.length];
      // A slow arpeggio, one pluck per beat, with the odd high sparkle.
      const note = chord[this.step % chord.length];
      this.pluck(SCALE[note] / 2, now, 0.10, 2.2);
      if (this.step % 4 === 2) this.pluck(SCALE[chord[2]] * 2, now + 0.42, 0.045, 1.6);
      this.step++;
      if (this.step % 4 === 0) this.bar++;
      this.musicTimer = setTimeout(tick, 840);
    };
    tick();
  }

  find(combo = 1) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const base = 4 + Math.min(3, Math.floor(combo / 2));
    [0, 2, 4].forEach((off, i) => {
      this.pluck(SCALE[Math.min(SCALE.length - 1, base + off)] * 2, now + i * 0.07, 0.14, 1.1);
    });
  }

  wrong() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(82, now + 0.22);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(g); g.connect(this.master);
    osc.start(now); osc.stop(now + 0.3);
  }

  hint() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.pluck(SCALE[7] * 2, now, 0.08, 1.8);
    this.pluck(SCALE[5] * 2, now + 0.16, 0.08, 1.8);
  }

  stamp() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.3);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(g); g.connect(this.master);
    osc.start(now); osc.stop(now + 0.42);
    [0, 2, 4, 7].forEach((off, i) => this.pluck(SCALE[off] * 2, now + 0.1 + i * 0.09, 0.12, 1.6));
  }

  click() {
    if (!this.ctx) return;
    this.pluck(SCALE[6] * 2, this.ctx.currentTime, 0.05, 0.5);
  }
}
