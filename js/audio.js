// =============================================================================
// Web Audio API Synthesized Game SFX & Ambient Synth (Zero external assets)
// =============================================================================

export class GameAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.ambientNodes = null;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playClick();
    }
    return this.enabled;
  }

  tone(freq, duration = 0.12, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.tone(520, 0.07, 'triangle', 0.07);
    this.tone(780, 0.08, 'sine', 0.05, 0.03);
  }

  playHover() {
    this.tone(660, 0.04, 'sine', 0.025);
  }

  playOpen() {
    this.tone(440, 0.09, 'triangle', 0.06, 0);
    this.tone(554.37, 0.09, 'triangle', 0.06, 0.05);
    this.tone(659.25, 0.14, 'sine', 0.07, 0.1);
  }

  playClose() {
    this.tone(520, 0.08, 'triangle', 0.05, 0);
    this.tone(360, 0.1, 'sine', 0.05, 0.04);
  }

  playStartGame() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => this.tone(n, 0.18, 'triangle', 0.08, idx * 0.075));
  }

  playAchievement() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => this.tone(n, 0.2, 'sine', 0.075, idx * 0.07));
  }

  playRobotBeep() {
    this.tone(880, 0.07, 'square', 0.035, 0);
    this.tone(1320, 0.06, 'square', 0.035, 0.08);
    this.tone(1046, 0.1, 'triangle', 0.045, 0.15);
  }

  playOscarWave() {
    this.tone(493.88, 0.09, 'sine', 0.06, 0);
    this.tone(659.25, 0.12, 'sine', 0.06, 0.07);
  }

  // --- Story mode ---
  tick() { this.tone(340, 0.06, 'triangle', 0.06); }
  good() { this.tone(587.33, 0.1, 'triangle', 0.07); this.tone(880, 0.16, 'sine', 0.06, 0.07); }
  bad() { this.tone(196, 0.16, 'sawtooth', 0.035); this.tone(155.56, 0.2, 'sawtooth', 0.03, 0.09); }
  thud() { this.tone(92, 0.2, 'sine', 0.2); this.tone(180, 0.07, 'triangle', 0.08); }
  rise(k) { this.tone(220 * Math.pow(2, k * 2), 0.14, 'triangle', 0.05); }
  robot() { this.playRobotBeep(); }
  win() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((n, i) => this.tone(n, 0.3, 'triangle', 0.07, i * 0.08)); }
  travel() { [293.66, 369.99, 440, 587.33, 739.99].forEach((n, i) => this.tone(n, 0.7, 'sine', 0.035, i * 0.2)); }

  playTypeBlip() {
    this.tone(420 + Math.random() * 140, 0.025, 'triangle', 0.015);
  }
}
