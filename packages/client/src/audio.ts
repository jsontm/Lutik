import type { TileType } from '@lutik/shared';

class RetroAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private floatNodes: {
    osc1: OscillatorNode;
    osc2: OscillatorNode;
    lfo: OscillatorNode;
    gain: GainNode;
  } | null = null;
  private floatActive = false;
  private ambienceBuffer: AudioBuffer | null = null;
  private ambienceNodes: {
    source: AudioBufferSourceNode;
    filter: BiquadFilterNode;
    lfo: OscillatorNode;
    lfoGain: GainNode;
    gain: GainNode;
  } | null = null;
  private currentAmbienceBiome: string | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private getAmbienceBuffer(ctx: AudioContext): AudioBuffer {
    if (this.ambienceBuffer) return this.ambienceBuffer;
    const len = Math.floor(ctx.sampleRate * 3.0);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    // Warm pink-tinted noise so biome wind/water beds sound soft and organic
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.06) * 2.2));
    }
    this.ambienceBuffer = buffer;
    return buffer;
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (!next) {
      this.setFloatingActive(false);
      this.stopBiomeAmbience();
    } else if (this.currentAmbienceBiome) {
      const biome = this.currentAmbienceBiome;
      this.currentAmbienceBiome = null;
      this.setBiomeAmbience(biome);
    }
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

  /**
   * Subtle terrain-aware footstep SFX for grounded classes (Knight & Ranger).
   */
  playFootstep(tile: TileType = 'stone', stepParity = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Soft filtered noise scuff tailored to ground surface
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    const nGain = ctx.createGain();

    if (tile === 'grass') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(stepParity % 2 === 0 ? 520 : 460, now);
      nGain.gain.setValueAtTime(0.032, now);
    } else if (tile === 'stone' || tile === 'floor_crypt' || tile === 'floor_sanctum') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(stepParity % 2 === 0 ? 1050 : 920, now);
      filter.Q.setValueAtTime(1.4, now);
      nGain.gain.setValueAtTime(0.036, now);
    } else {
      // Dirt path / timber bridge
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(stepParity % 2 === 0 ? 740 : 650, now);
      nGain.gain.setValueAtTime(0.034, now);
    }
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.06);

    // 2. Soft low boot thump alternating slightly left/right foot
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'triangle';
    const baseFreq = stepParity % 2 === 0 ? 128 : 112;
    thump.frequency.setValueAtTime(baseFreq, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.05);
    tGain.gain.setValueAtTime(0.028, now);
    tGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.06);
  }

  /**
   * Smooth ethereal arcane levitation hum/shimmer while the Wizard floats across the world.
   */
  setFloatingActive(active: boolean): void {
    const shouldPlay = active && this.enabled;
    if (shouldPlay === this.floatActive) return;
    this.floatActive = shouldPlay;

    if (shouldPlay) {
      const ctx = this.ensureContext();
      if (!ctx) {
        this.floatActive = false;
        return;
      }
      const now = ctx.currentTime;
      if (!this.floatNodes) {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(293.66, now); // D4 ethereal base
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(441.2, now); // Slightly detuned A4 harmonic shimmer

        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(4.2, now);
        lfoGain.gain.setValueAtTime(5.5, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc2.frequency);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(680, now);

        gain.gain.setValueAtTime(0.0001, now);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        lfo.start(now);

        this.floatNodes = { osc1, osc2, lfo, gain };
      }

      const g = this.floatNodes.gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.linearRampToValueAtTime(0.024, now + 0.14);
    } else if (this.floatNodes && this.ctx) {
      const now = this.ctx.currentTime;
      const g = this.floatNodes.gain.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.linearRampToValueAtTime(0.0001, now + 0.14);
    }
  }

  playSwordSwing(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.09);
    this.beep(360, 0.07, 'triangle', 0.04, 180);
  }

  playBowShot(): void {
    this.beep(620, 0.055, 'triangle', 0.055, 290);
    setTimeout(() => this.beep(920, 0.04, 'sine', 0.03, 1280), 20);
  }

  playFireballShot(): void {
    this.beep(280, 0.11, 'sawtooth', 0.045, 110);
    setTimeout(() => this.beep(480, 0.08, 'triangle', 0.035, 240), 25);
  }

  playShieldBlock(): void {
    this.beep(780, 0.09, 'square', 0.055, 520);
    setTimeout(() => this.beep(1120, 0.11, 'triangle', 0.05, 860), 30);
  }

  playDodgeRoll(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.09);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.1);
    this.beep(240, 0.08, 'sine', 0.04, 420);
  }

  playBlink(): void {
    this.beep(580, 0.09, 'sine', 0.06, 1240);
    setTimeout(() => this.beep(980, 0.1, 'triangle', 0.05, 1480), 40);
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

  playWarning(): void {
    this.beep(240, 0.08, 'triangle', 0.065, 190);
    setTimeout(() => this.beep(185, 0.11, 'triangle', 0.06, 145), 75);
  }

  playSplash(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.09);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.11);
    this.beep(480, 0.07, 'sine', 0.045, 290);
  }

  playReelTick(pitch = 0): void {
    this.beep(520 + Math.min(340, pitch * 260), 0.032, 'triangle', 0.03);
  }

  playCatch(): void {
    this.beep(523, 0.08, 'triangle', 0.065);
    setTimeout(() => this.beep(659, 0.09, 'triangle', 0.065), 70);
    setTimeout(() => this.beep(784, 0.15, 'triangle', 0.075), 145);
  }

  playChop(isCrit = false): void {
    this.beep(isCrit ? 220 : 165, 0.065, 'triangle', 0.075, 78);
    if (isCrit) {
      setTimeout(() => this.beep(640, 0.07, 'triangle', 0.055, 860), 35);
    }
  }

  playCook(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2200, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.12);
    setTimeout(() => this.beep(587, 0.1, 'sine', 0.055, 784), 60);
  }

  playQuestAccept(): void {
    this.beep(440, 0.08, 'triangle', 0.06);
    setTimeout(() => this.beep(554, 0.09, 'triangle', 0.06), 75);
    setTimeout(() => this.beep(659, 0.14, 'triangle', 0.07), 150);
  }

  playQuestComplete(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.beep(freq, idx === notes.length - 1 ? 0.28 : 0.11, 'triangle', 0.08);
      }, idx * 95);
    });
  }

  /**
   * Diablo/OSRS-inspired rarity chime when Rare, Epic, or Mythic loot drops on the ground.
   */
  playLootBeamChime(rarity: 'rare' | 'epic' | 'mythic'): void {
    if (rarity === 'mythic') {
      const notes = [587.3, 880, 1174.7, 1568, 1760];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.beep(freq, idx === notes.length - 1 ? 0.42 : 0.14, 'sine', 0.075);
          if (idx === 0 || idx === notes.length - 1) {
            this.beep(freq * 0.5, 0.26, 'triangle', 0.045);
          }
        }, idx * 70);
      });
    } else if (rarity === 'epic') {
      const notes = [523.3, 784, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          this.beep(freq, idx === notes.length - 1 ? 0.28 : 0.1, 'triangle', 0.065);
        }, idx * 65);
      });
    } else {
      this.beep(659.3, 0.09, 'triangle', 0.052);
      setTimeout(() => this.beep(987.8, 0.16, 'sine', 0.055), 65);
    }
  }

  playMountToggle(mounting: boolean): void {
    if (mounting) {
      this.beep(293.7, 0.07, 'triangle', 0.06, 392);
      setTimeout(() => this.beep(440, 0.09, 'triangle', 0.065, 587.3), 65);
      setTimeout(() => this.beep(587.3, 0.14, 'sine', 0.06), 135);
    } else {
      this.beep(440, 0.08, 'triangle', 0.055, 293.7);
      setTimeout(() => this.beep(261.6, 0.1, 'triangle', 0.045, 196), 65);
    }
  }

  playEmotePop(): void {
    this.beep(587.3, 0.055, 'sine', 0.045, 880);
  }

  /**
   * Soft ethereal whoosh + harmonic chord when crossing between floating-island zones.
   */
  playZoneTransition(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.34);
    filter.Q.setValueAtTime(1.6, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.linearRampToValueAtTime(0.026, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.38);
    this.beep(392, 0.14, 'sine', 0.028, 523.3);
  }

  playReadyCheckChime(): void {
    this.beep(523.3, 0.09, 'triangle', 0.06);
    setTimeout(() => this.beep(659.3, 0.09, 'triangle', 0.06), 85);
    setTimeout(() => this.beep(784.0, 0.16, 'sine', 0.065), 170);
  }

  /**
   * Gentle low-volume biome ambience bed (lake water ripples, alpine wind, desert breeze,
   * cavern drafts, sunlit forest breeze) that sits warmly beneath music and SFX.
   */
  setBiomeAmbience(zoneId: string | null | undefined): void {
    const biome = zoneId || 'lobby';
    if (biome === 'lobby') {
      this.currentAmbienceBiome = null;
      this.stopBiomeAmbience();
      return;
    }
    this.currentAmbienceBiome = biome;
    if (!this.enabled) return;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Pick subtle biome-specific spectral filter & breathing LFO
    let filterType: BiquadFilterType = 'bandpass';
    let baseFreq = 640;
    let q = 0.85;
    let lfoHz = 0.18;
    let lfoDepth = 160;
    let targetGain = 0.009;

    if (biome === 'mirrorlake' || biome === 'starlight_cove' || biome === 'tutorial_island') {
      // Gentle lakeside / coastal water lapping shimmer
      filterType = 'bandpass';
      baseFreq = 520;
      q = 1.4;
      lfoHz = 0.34;
      lfoDepth = 220;
      targetGain = 0.012;
    } else if (biome === 'frostpeak_summit' || biome === 'glacier_ridge') {
      // Crisp high-altitude mountain wind
      filterType = 'bandpass';
      baseFreq = 590;
      q = 2.1;
      lfoHz = 0.22;
      lfoDepth = 240;
      targetGain = 0.013;
    } else if (biome === 'sunscorched_dunes' || biome === 'mirage_canyon') {
      // Warm arid desert breeze
      filterType = 'bandpass';
      baseFreq = 350;
      q = 1.6;
      lfoHz = 0.16;
      lfoDepth = 120;
      targetGain = 0.011;
    } else if (biome === 'obsidian_caldera' || biome === 'caldera_core') {
      // Deep molten caldera rumble & rising thermal updraft
      filterType = 'lowpass';
      baseFreq = 185;
      q = 1.9;
      lfoHz = 0.28;
      lfoDepth = 85;
      targetGain = 0.014;
    } else if (
      biome === 'ruins' ||
      biome === 'sunken_catacombs' ||
      biome === 'ashen_citadel' ||
      biome.startsWith('pq_') ||
      biome.startsWith('rift_') ||
      biome.startsWith('trial_')
    ) {
      // Hollow subterranean dungeon/ruins draft
      filterType = 'lowpass';
      baseFreq = 210;
      q = 1.2;
      lfoHz = 0.12;
      lfoDepth = 65;
      targetGain = 0.012;
    } else if (biome === 'ironpeak') {
      // Resonant mountain quarry air
      filterType = 'bandpass';
      baseFreq = 290;
      q = 1.5;
      lfoHz = 0.15;
      lfoDepth = 95;
      targetGain = 0.01;
    } else if (biome.startsWith('valenhold_')) {
      // Warm muffled indoor hearth & stone hall room tone
      filterType = 'lowpass';
      baseFreq = 260;
      q = 0.85;
      lfoHz = 0.14;
      lfoDepth = 45;
      targetGain = 0.0055;
    } else {
      // Valenhold / Whispering Meadows / Whisperwood Grove: sunlit gentle leaf breeze
      filterType = 'bandpass';
      baseFreq = 760;
      q = 0.9;
      lfoHz = 0.21;
      lfoDepth = 190;
      targetGain = 0.0085;
    }

    if (!this.ambienceNodes) {
      const source = ctx.createBufferSource();
      source.buffer = this.getAmbienceBuffer(ctx);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(baseFreq, now);
      filter.Q.setValueAtTime(q, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(lfoHz, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(lfoDepth, now);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      source.start(now);
      lfo.start(now);

      this.ambienceNodes = { source, filter, lfo, lfoGain, gain };
    }

    const n = this.ambienceNodes;
    n.filter.type = filterType;
    n.filter.frequency.cancelScheduledValues(now);
    n.filter.frequency.setTargetAtTime(baseFreq, now, 0.25);
    n.filter.Q.setTargetAtTime(q, now, 0.25);
    n.lfo.frequency.setTargetAtTime(lfoHz, now, 0.25);
    n.lfoGain.gain.setTargetAtTime(lfoDepth, now, 0.25);
    n.gain.gain.cancelScheduledValues(now);
    n.gain.gain.setValueAtTime(Math.max(0.0001, n.gain.gain.value), now);
    n.gain.gain.linearRampToValueAtTime(targetGain, now + 0.55);
  }

  stopBiomeAmbience(): void {
    if (!this.ambienceNodes || !this.ctx) return;
    const now = this.ctx.currentTime;
    const g = this.ambienceNodes.gain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(0.0001, now + 0.3);
  }
}

export const audio = new RetroAudio();
