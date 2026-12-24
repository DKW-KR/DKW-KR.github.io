// 소리: 공개본의 합성 소리를 그대로 옮겼다. 음원 파일은 없다.
export const Sfx = {
  ctx: null, master: null, muted: false, noiseBuf: null,
  init() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      // white noise buffer (충돌/슈웅용)
      const len = Math.floor(this.ctx.sampleRate * 0.5);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    } catch (e) { this.ctx = null; }
  },
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.55;
  },
  now() { return this.ctx.currentTime; },
  tone(freq, dur, type, gain, when, endFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.now() + (when || 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t0);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + Math.min(0.012, dur * 0.28));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  },
  noise(dur, gain, filterType, f0, f1, q, when) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const t0 = this.now() + (when || 0);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType || "bandpass";
    flt.Q.value = q || 1;
    flt.frequency.setValueAtTime(f0, t0);
    if (f1) flt.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.1, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.02);
  },
  ui() { this.tone(520, 0.05, "triangle", 0.05); },
  tap() { this.tone(880, 0.05, "square", 0.035, 0, 1180); this.tone(440, 0.03, "sine", 0.03); },
  escape(combo) {
    const base = 1 + Math.min(6, (combo || 1) - 1) * 0.16;
    this.noise(0.24, 0.085, "bandpass", 1800 * base, 520, 1.6);
    this.tone(660 * base, 0.18, "sine", 0.05, 0, 1320 * base);
    this.tone(990 * base, 0.12, "triangle", 0.028, 0.02, 1480 * base);
  },
  bump() {
    this.tone(150, 0.16, "triangle", 0.14, 0, 62);
    this.tone(96, 0.2, "sine", 0.12, 0, 48);
    this.noise(0.13, 0.11, "lowpass", 900, 200, 1);
  },
  clear() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, 0.34, "triangle", 0.085, i * 0.085);
      this.tone(f * 2, 0.2, "sine", 0.03, i * 0.085);
    });
    this.noise(0.7, 0.045, "highpass", 2500, 6000, 1, 0.05);
  },
  fail() {
    [392, 329.6, 261.6, 196].forEach((f, i) => this.tone(f, 0.32, "sine", 0.09, i * 0.11, f * 0.94));
  },
  reward() {
    [659.25, 880, 1174.7].forEach((f, i) => this.tone(f, 0.26, "triangle", 0.075, i * 0.07));
  }
};
