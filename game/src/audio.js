// Tiny WebAudio synth — no audio files, everything is generated. All sounds are
// guarded so a browser without audio (or a muted tab) never breaks the game.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null, delay = 0) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // The turkey's signature gobble: a run of low square blips.
  gobble() {
    if (this.muted) return;
    [0, 0.09, 0.18, 0.3, 0.42].forEach((d, i) => {
      this.tone(i < 3 ? 320 : 240, 0.09, 'square', 0.06, i < 3 ? 200 : 140, d);
    });
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.1, 620);
  }

  pickup(golden = false) {
    this.tone(golden ? 880 : 660, 0.09, 'triangle', 0.1);
    this.tone(golden ? 1320 : 990, 0.12, 'triangle', 0.09, null, 0.07);
  }

  hit() {
    this.tone(160, 0.25, 'sawtooth', 0.14, 60);
    this.tone(90, 0.3, 'square', 0.08, 40, 0.02);
  }

  win() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, null, i * 0.13));
  }

  lose() {
    [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.07, null, i * 0.16));
  }
}
