class PressSynth {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private droneActive = false;
  private lastTickMs = 0;

  private droneGain: GainNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.noiseBuffer && this.ctx) {
        const sampleRate = this.ctx.sampleRate;
        const len = Math.floor(sampleRate * 0.12);
        const buf = this.ctx.createBuffer(1, len, sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isDroneActive(): boolean {
    return this.droneActive;
  }

  public setEnabled(on: boolean): void {
    this.enabled = on;
    if (!on) {
      this.setDrone(false);
    }
  }

  public playShutter(seed = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const pitchOffset = (seed % 7) * 8;

      if (this.noiseBuffer) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1750 + pitchOffset * 12, now);
        filter.Q.setValueAtTime(2.6, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.038);
      }

      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(95 + pitchOffset, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.042);

      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.11, now);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.048);
    } catch {
      // Ignore blocked audio contexts
    }
  }

  public playTick(norm: number): void {
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastTickMs < 28) return;
    this.lastTickMs = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const clamped = Math.max(0, Math.min(1, norm));
      const freq = 320 + clamped * 1160;

      const osc = ctx.createOscillator();
      osc.type = clamped > 0.68 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(160, freq * 0.72), now + 0.014);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.016);
    } catch {
      // Ignore blocked audio contexts
    }
  }

  public playStamp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      const body = ctx.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime(150, now);
      body.frequency.exponentialRampToValueAtTime(45, now + 0.068);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.18, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

      body.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.075);

      if (this.noiseBuffer) {
        const slap = ctx.createBufferSource();
        slap.buffer = this.noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(920, now + 0.014);

        const slapGain = ctx.createGain();
        slapGain.gain.setValueAtTime(0.0001, now);
        slapGain.gain.setValueAtTime(0.08, now + 0.014);
        slapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.058);

        slap.connect(filter);
        filter.connect(slapGain);
        slapGain.connect(ctx.destination);
        slap.start(now + 0.012);
        slap.stop(now + 0.06);
      }
    } catch {
      // Ignore blocked audio contexts
    }
  }

  public playPatchLoad(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [520, 780, 1170];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.04;
        const osc = ctx.createOscillator();
        osc.type = idx === 2 ? 'square' : 'sine';
        osc.frequency.setValueAtTime(freq, start);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.042, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.036);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.038);
      });
    } catch {
      // Ignore blocked audio contexts
    }
  }

  public playPhaseFlip(inverted: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(inverted ? 180 : 960, now);
      osc.frequency.exponentialRampToValueAtTime(inverted ? 960 : 180, now + 0.13);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(inverted ? 1600 : 880, now);
      filter.frequency.linearRampToValueAtTime(inverted ? 2400 : 360, now + 0.13);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.048, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.132);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.135);
    } catch {
      // Ignore blocked audio contexts
    }
  }

  public setDrone(active: boolean, seed = 0): void {
    if (!active || !this.enabled) {
      this.droneActive = false;
      this.stopDroneNodes();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) return;
    this.droneActive = true;

    try {
      if (this.droneOscA && this.droneOscB && this.droneGain) {
        const base = 55 + (seed % 5) * 1.5;
        this.droneOscA.frequency.setTargetAtTime(base, ctx.currentTime, 0.12);
        this.droneOscB.frequency.setTargetAtTime(base * 1.5, ctx.currentTime, 0.12);
        return;
      }

      const now = ctx.currentTime;
      const base = 55 + (seed % 5) * 1.5;

      const oscA = ctx.createOscillator();
      oscA.type = 'sawtooth';
      oscA.frequency.setValueAtTime(base, now);

      const oscB = ctx.createOscillator();
      oscB.type = 'triangle';
      oscB.frequency.setValueAtTime(base * 1.5, now);
      oscB.detune.setValueAtTime(6, now);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(160, now);
      filter.Q.setValueAtTime(1.8, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.35);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      oscA.start(now);
      oscB.start(now);

      this.droneOscA = oscA;
      this.droneOscB = oscB;
      this.droneGain = gain;
    } catch {
      this.droneActive = false;
    }
  }

  private stopDroneNodes(): void {
    const ctx = this.ctx;
    const gain = this.droneGain;
    const oscA = this.droneOscA;
    const oscB = this.droneOscB;

    this.droneGain = null;
    this.droneOscA = null;
    this.droneOscB = null;

    if (!ctx || !gain || !oscA || !oscB) return;
    try {
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      oscA.stop(now + 0.14);
      oscB.stop(now + 0.14);
    } catch {
      // Ignore cleanup errors
    }
  }

  public dispose(): void {
    this.droneActive = false;
    this.stopDroneNodes();
  }
}

export const pressSynth = new PressSynth();
