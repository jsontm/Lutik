class RetroAudio {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private beep(freq: number, duration: number, type: OscillatorType = 'square', gainVal = 0.06, slideTo?: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playHit(isCrit = false): void {
    if (isCrit) {
      this.beep(520, 0.08, 'sawtooth', 0.07, 780);
      setTimeout(() => this.beep(880, 0.09, 'square', 0.06, 620), 45);
    } else {
      this.beep(260, 0.06, 'triangle', 0.06, 130);
    }
  }

  playSpell(): void {
    this.beep(420, 0.14, 'sine', 0.07, 860);
  }

  playHeal(): void {
    this.beep(520, 0.1, 'sine', 0.06, 660);
    setTimeout(() => this.beep(660, 0.12, 'sine', 0.06, 880), 80);
  }

  playLoot(): void {
    this.beep(680, 0.07, 'triangle', 0.06, 980);
  }

  playLevelUp(): void {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this.beep(n, 0.13, 'triangle', 0.07), i * 85);
    });
  }

  playUpgrade(success: boolean): void {
    if (success) {
      this.beep(500, 0.09, 'triangle', 0.07, 750);
      setTimeout(() => this.beep(750, 0.16, 'triangle', 0.08, 1050), 90);
    } else {
      this.beep(240, 0.14, 'sawtooth', 0.06, 110);
    }
  }
}

export const audio = new RetroAudio();
