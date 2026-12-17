import type { TileType } from '@lutik/shared';
import { unlockSharedAudioContext } from './audioContext.js';

const SFX_VOLUME_STORAGE_KEY = 'lutik.settings.sfxVolume';

export interface SpatialCoords {
  worldX: number;
  worldY: number;
  listenerX: number;
  listenerY: number;
}

export function computeSpatialMix(spatial?: SpatialCoords): { pan: number; atten: number } {
  if (!spatial) return { pan: 0, atten: 1 };
  const dx = spatial.worldX - spatial.listenerX;
  const dy = spatial.worldY - spatial.listenerY;
  const dist = Math.hypot(dx, dy);
  const pan = Math.max(-0.85, Math.min(0.85, dx / 10));
  const atten = Math.max(0.16, Math.min(1, 1 - dist / 18));
  return { pan, atten };
}

class RetroAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPlayedAt = new Map<string, number>();
  private floatNodes: {
    osc1: OscillatorNode;
    osc2: OscillatorNode;
    lfo: OscillatorNode;
    gain: GainNode;
  } | null = null;
  private floatActive = false;
  public enabled = true;
  public volume = 0.75;

  constructor() {
    this.volume = this.readSavedVolume();
  }

  private readSavedVolume(): number {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return 0.75;
      const raw = window.localStorage.getItem(SFX_VOLUME_STORAGE_KEY);
      if (raw === null) return 0.75;
      const parsed = Number(raw);
      if (Number.isFinite(parsed)) {
        return Math.max(0, Math.min(1, parsed));
      }
    } catch {
      // ignore storage errors
    }
    return 0.75;
  }

  setVolume(next: number): void {
    const clamped = Math.max(0, Math.min(1, next));
    this.volume = clamped;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? clamped : 0, this.ctx.currentTime, 0.02);
    }
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(SFX_VOLUME_STORAGE_KEY, clamped.toFixed(2));
      }
    } catch {
      // ignore storage errors
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || this.volume <= 0.001) return null;
    const ctx = unlockSharedAudioContext();
    if (!ctx) return null;
    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.masterGain = ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, ctx.currentTime);
      this.masterGain.connect(ctx.destination);
      this.noiseBuffer = null;
      this.floatNodes = null;
      this.floatActive = false;
    } else if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, ctx.currentTime);
    }
    return ctx;
  }

  private getOutputNode(ctx: AudioContext, pan = 0): AudioNode {
    const dest = this.masterGain ?? ctx.destination;
    if (Math.abs(pan) > 0.03 && typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
      panner.connect(dest);
      return panner;
    }
    return dest;
  }

  private canPlay(tag: string, cooldownMs = 50): boolean {
    const now = Date.now();
    const prev = this.lastPlayedAt.get(tag) ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayedAt.set(tag, now);
    return true;
  }

  private jitter(freq: number, pct = 0.06): number {
    return freq * (1 + (Math.random() * 2 - 1) * pct);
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

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(next ? this.volume : 0, this.ctx.currentTime, 0.02);
    }
    if (!next) {
      this.setFloatingActive(false);
    }
  }

  private beepAt(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainVal = 0.06,
    slideTo?: number,
    delaySec = 0,
    spatial?: SpatialCoords
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const startAt = ctx.currentTime + Math.max(0, delaySec);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), startAt);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), startAt + duration);
    }
    const peakGain = Math.max(0.002, gainVal * atten);
    gain.gain.setValueAtTime(peakGain, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);
    osc.connect(gain);
    gain.connect(this.getOutputNode(ctx, pan));
    osc.start(startAt);
    osc.stop(startAt + duration + 0.005);
  }

  /**
   * Subtle terrain-aware footstep SFX for grounded classes (Knight & Bowman) with ±6% organic pitch jitter.
   */
  playFootstep(tile: TileType = 'stone', stepParity = 0): void {
    if (!this.canPlay('footstep', 45)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx, 0);

    // 1. Soft filtered noise scuff tailored to ground surface
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    const nGain = ctx.createGain();
    let thumpBase = stepParity % 2 === 0 ? 128 : 112;
    let thumpGain = 0.028;

    if (tile === 'grass') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 520 : 460), now);
      nGain.gain.setValueAtTime(0.032, now);
    } else if (tile === 'sand') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 1650 : 1480), now);
      filter.Q.setValueAtTime(0.9, now);
      nGain.gain.setValueAtTime(0.034, now);
      thumpBase = stepParity % 2 === 0 ? 96 : 86;
      thumpGain = 0.018;
    } else if (tile === 'snow') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 390 : 340), now);
      nGain.gain.setValueAtTime(0.038, now);
      thumpBase = stepParity % 2 === 0 ? 88 : 78;
      thumpGain = 0.022;
    } else if (tile === 'ice') {
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 2200 : 1950), now);
      nGain.gain.setValueAtTime(0.026, now);
      thumpBase = stepParity % 2 === 0 ? 210 : 186;
      thumpGain = 0.02;
    } else if (tile === 'bridge') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 640 : 580), now);
      filter.Q.setValueAtTime(1.8, now);
      nGain.gain.setValueAtTime(0.034, now);
      thumpBase = stepParity % 2 === 0 ? 156 : 140;
      thumpGain = 0.034;
    } else if (tile === 'stone' || tile === 'floor_crypt' || tile === 'floor_sanctum' || tile === 'lava_crack') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 1050 : 920), now);
      filter.Q.setValueAtTime(1.4, now);
      nGain.gain.setValueAtTime(0.036, now);
    } else {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.jitter(stepParity % 2 === 0 ? 740 : 650), now);
      nGain.gain.setValueAtTime(0.034, now);
    }
    nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    noise.start(now);
    noise.stop(now + 0.06);

    // 2. Soft low boot thump alternating slightly left/right foot
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(this.jitter(thumpBase), now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.05);
    tGain.gain.setValueAtTime(thumpGain, now);
    tGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
    thump.connect(tGain);
    tGain.connect(out);
    thump.start(now);
    thump.stop(now + 0.06);
  }

  /**
   * Smooth ethereal arcane levitation hum/shimmer while the Wizard floats across the world.
   */
  setFloatingActive(active: boolean): void {
    const shouldPlay = active && this.enabled && this.volume > 0.001;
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
        osc1.frequency.setValueAtTime(293.66, now);
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(441.2, now);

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
        gain.connect(this.masterGain ?? ctx.destination);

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

  playSwordSwing(
    spatial?: SpatialCoords,
    variant: 'swipe_l' | 'swipe_r' | 'poke' | 'cleave' | 'bonk' | 'circle' | 'focus' = 'swipe_l'
  ): void {
    if (!this.canPlay(`swing_${variant}`, 45)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const now = ctx.currentTime;

    if (variant === 'circle') {
      // Sacred sword salute shimmer + resonant stone plunge chime!
      this.beepAt(523, 0.14, 'triangle', 0.055 * atten, 784, 0, spatial);
      this.beepAt(784, 0.18, 'sine', 0.05 * atten, 1046, 0.09, spatial);
      this.beepAt(150, 0.14, 'triangle', 0.065 * atten, 65, 0.14, spatial);
      return;
    }

    if (variant === 'focus') {
      // Taut archer breath-in + crystalline lock-in ring!
      this.beepAt(420, 0.12, 'sine', 0.045 * atten, 880, 0, spatial);
      this.beepAt(1180, 0.1, 'triangle', 0.035 * atten, 1480, 0.08, spatial);
      return;
    }

    if (variant === 'bonk') {
      // High leap whoosh -> heavy comic ground slam!
      this.beepAt(260, 0.1, 'triangle', 0.045 * atten, 480, 0, spatial);
      this.beepAt(185, 0.14, 'sawtooth', 0.065 * atten, 56, 0.11, spatial);
      this.beepAt(420, 0.07, 'square', 0.035 * atten, 240, 0.12, spatial);
      return;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const gain = ctx.createGain();

    if (variant === 'cleave') {
      // Heavy 360-degree double-whoosh + bright golden steel ring!
      filter.frequency.setValueAtTime(this.jitter(2200), now);
      filter.frequency.exponentialRampToValueAtTime(340, now + 0.16);
      gain.gain.setValueAtTime(Math.max(0.002, 0.075 * atten), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputNode(ctx, pan));
      noise.start(now);
      noise.stop(now + 0.18);
      this.beepAt(this.jitter(520), 0.11, 'triangle', 0.05 * atten, 240, 0, spatial);
      this.beepAt(this.jitter(820), 0.12, 'sine', 0.04 * atten, 1080, 0.05, spatial);
      return;
    }

    if (variant === 'poke') {
      // Razor piercing whistle + weighty thrust punch!
      filter.frequency.setValueAtTime(this.jitter(2500), now);
      filter.frequency.exponentialRampToValueAtTime(920, now + 0.075);
      gain.gain.setValueAtTime(Math.max(0.002, 0.068 * atten), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputNode(ctx, pan));
      noise.start(now);
      noise.stop(now + 0.09);
      this.beepAt(this.jitter(260), 0.09, 'sawtooth', 0.052 * atten, 115, 0, spatial);
      this.beepAt(this.jitter(960), 0.05, 'triangle', 0.032 * atten, 620, 0.02, spatial);
      return;
    }

    const isBackhand = variant === 'swipe_r';
    filter.frequency.setValueAtTime(this.jitter(isBackhand ? 2050 : 1550), now);
    filter.frequency.exponentialRampToValueAtTime(isBackhand ? 700 : 460, now + 0.08);
    gain.gain.setValueAtTime(Math.max(0.002, 0.06 * atten), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, pan));
    noise.start(now);
    noise.stop(now + 0.09);
    this.beepAt(
      this.jitter(isBackhand ? 430 : 320),
      0.07,
      'triangle',
      0.044 * atten,
      isBackhand ? 225 : 155,
      0,
      spatial
    );
  }

  playBowShot(spatial?: SpatialCoords): void {
    if (!this.canPlay('bow', 50)) return;
    this.beepAt(this.jitter(620), 0.055, 'triangle', 0.055, 290, 0, spatial);
    this.beepAt(this.jitter(920), 0.04, 'sine', 0.03, 1280, 0.02, spatial);
  }

  playFireballShot(spatial?: SpatialCoords): void {
    if (!this.canPlay('fireball', 50)) return;
    this.beepAt(this.jitter(280), 0.11, 'sawtooth', 0.045, 110, 0, spatial);
    this.beepAt(this.jitter(480), 0.08, 'triangle', 0.035, 240, 0.025, spatial);
  }

  playShieldBlock(spatial?: SpatialCoords): void {
    if (!this.canPlay('block', 50)) return;
    this.beepAt(this.jitter(780), 0.09, 'square', 0.055, 520, 0, spatial);
    this.beepAt(this.jitter(1120), 0.11, 'triangle', 0.05, 860, 0.03, spatial);
  }

  playHeavyStun(spatial?: SpatialCoords): void {
    if (!this.canPlay('heavy_stun', 80)) return;
    // Deep heavy impact thud + bright golden bell stun chime!
    this.beepAt(this.jitter(140), 0.14, 'triangle', 0.09, 58, 0, spatial);
    this.beepAt(this.jitter(660), 0.11, 'square', 0.045, 440, 0.02, spatial);
    this.beepAt(this.jitter(1320), 0.16, 'sine', 0.055, 990, 0.045, spatial);
  }

  playDodgeRoll(): void {
    if (!this.canPlay('dodge', 50)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.jitter(900), now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.09);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, 0));
    noise.start(now);
    noise.stop(now + 0.1);
    this.beepAt(this.jitter(240), 0.08, 'sine', 0.04, 420);
  }

  playBlink(): void {
    if (!this.canPlay('blink', 50)) return;
    this.beepAt(580, 0.09, 'sine', 0.06, 1240, 0);
    this.beepAt(980, 0.1, 'triangle', 0.05, 1480, 0.04);
  }

  playHit(isCrit = false, spatial?: SpatialCoords): void {
    if (!this.canPlay(isCrit ? 'crit' : 'hit', 50)) return;
    if (isCrit) {
      this.beepAt(this.jitter(520), 0.08, 'sawtooth', 0.07, 780, 0, spatial);
      this.beepAt(this.jitter(880), 0.09, 'square', 0.06, 620, 0.045, spatial);
    } else {
      this.beepAt(this.jitter(260), 0.06, 'triangle', 0.06, 130, 0, spatial);
    }
  }

  playSpell(spatial?: SpatialCoords): void {
    if (!this.canPlay('spell', 50)) return;
    this.beepAt(this.jitter(420), 0.14, 'sine', 0.07, 860, 0, spatial);
  }

  playHeal(spatial?: SpatialCoords): void {
    if (!this.canPlay('heal', 50)) return;
    this.beepAt(520, 0.1, 'sine', 0.06, 660, 0, spatial);
    this.beepAt(660, 0.12, 'sine', 0.06, 880, 0.08, spatial);
  }

  playLoot(spatial?: SpatialCoords): void {
    if (!this.canPlay('loot', 50)) return;
    this.beepAt(this.jitter(680), 0.07, 'triangle', 0.06, 980, 0, spatial);
  }

  playLevelUp(): void {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, i) => {
      this.beepAt(n, 0.13, 'triangle', 0.07, undefined, i * 0.085);
    });
  }

  playUpgrade(success: boolean): void {
    if (success) {
      this.beepAt(500, 0.09, 'triangle', 0.07, 750, 0);
      this.beepAt(750, 0.16, 'triangle', 0.08, 1050, 0.09);
    } else {
      this.beepAt(240, 0.14, 'sawtooth', 0.06, 110, 0);
    }
  }

  playWarning(spatial?: SpatialCoords): void {
    if (!this.canPlay('warning', 80)) return;
    this.beepAt(240, 0.08, 'triangle', 0.065, 190, 0, spatial);
    this.beepAt(185, 0.11, 'triangle', 0.06, 145, 0.075, spatial);
  }

  /**
   * Deep double-horn warning chime when a boss telegraphs a lethal phase/slam attack.
   */
  playBossWarning(spatial?: SpatialCoords): void {
    if (!this.canPlay('boss_warn', 180)) return;
    this.beepAt(146.8, 0.16, 'sawtooth', 0.055, 130.8, 0, spatial);
    this.beepAt(220.0, 0.16, 'triangle', 0.045, 196.0, 0, spatial);
    this.beepAt(130.8, 0.24, 'sawtooth', 0.06, 110.0, 0.17, spatial);
    this.beepAt(196.0, 0.24, 'triangle', 0.05, 164.8, 0.17, spatial);
  }

  /**
   * Bright affectionate chime when tapping your follower pet in the world.
   */
  playPetChime(): void {
    if (!this.canPlay('pet', 90)) return;
    this.beepAt(this.jitter(784, 0.04), 0.07, 'sine', 0.05, 988, 0);
    this.beepAt(this.jitter(1046.5, 0.04), 0.11, 'triangle', 0.055, 1318.5, 0.065);
  }

  playSplash(spatial?: SpatialCoords): void {
    if (!this.canPlay('splash', 50)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(this.jitter(1100), now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.09);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.002, 0.06 * atten), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, pan));
    noise.start(now);
    noise.stop(now + 0.11);
    this.beepAt(this.jitter(480), 0.07, 'sine', 0.045, 290, 0, spatial);
  }

  playReelTick(pitch = 0): void {
    this.beepAt(520 + Math.min(340, pitch * 260), 0.032, 'triangle', 0.03);
  }

  playCatch(): void {
    this.beepAt(523, 0.08, 'triangle', 0.065, undefined, 0);
    this.beepAt(659, 0.09, 'triangle', 0.065, undefined, 0.07);
    this.beepAt(784, 0.15, 'triangle', 0.075, undefined, 0.145);
  }

  playChop(isCrit = false, spatial?: SpatialCoords): void {
    if (!this.canPlay('chop', 50)) return;
    this.beepAt(this.jitter(isCrit ? 220 : 165), 0.065, 'triangle', 0.075, 78, 0, spatial);
    if (isCrit) {
      this.beepAt(this.jitter(640), 0.07, 'triangle', 0.055, 860, 0.035, spatial);
    }
  }

  playCook(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook', 50)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2200, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(Math.max(0.002, 0.045 * atten), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, pan));
    noise.start(now);
    noise.stop(now + 0.12);
    this.beepAt(587, 0.1, 'sine', 0.055, 784, 0.06, spatial);
  }

  playQuestAccept(): void {
    this.beepAt(440, 0.08, 'triangle', 0.06, undefined, 0);
    this.beepAt(554, 0.09, 'triangle', 0.06, undefined, 0.075);
    this.beepAt(659, 0.14, 'triangle', 0.07, undefined, 0.15);
  }

  playQuestComplete(): void {
    const notes = [523, 659, 784, 1046];
    notes.forEach((freq, idx) => {
      this.beepAt(freq, idx === notes.length - 1 ? 0.28 : 0.11, 'triangle', 0.08, undefined, idx * 0.095);
    });
  }

  /**
   * Rare / Epic / Mythic ground drop arpeggio chime scheduled accurately on the Web Audio clock.
   */
  playLootBeamChime(rarity: 'rare' | 'epic' | 'mythic'): void {
    if (rarity === 'mythic') {
      const notes = [587.3, 880, 1174.7, 1568, 1760];
      notes.forEach((freq, idx) => {
        const delay = idx * 0.07;
        this.beepAt(freq, idx === notes.length - 1 ? 0.42 : 0.14, 'sine', 0.075, undefined, delay);
        if (idx === 0 || idx === notes.length - 1) {
          this.beepAt(freq * 0.5, 0.26, 'triangle', 0.045, undefined, delay);
        }
      });
    } else if (rarity === 'epic') {
      const notes = [523.3, 784, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        this.beepAt(freq, idx === notes.length - 1 ? 0.28 : 0.1, 'triangle', 0.065, undefined, idx * 0.065);
      });
    } else {
      this.beepAt(659.3, 0.09, 'triangle', 0.052, undefined, 0);
      this.beepAt(987.8, 0.16, 'sine', 0.055, undefined, 0.065);
    }
  }

  playMountToggle(mounting: boolean): void {
    if (mounting) {
      this.beepAt(293.7, 0.07, 'triangle', 0.06, 392, 0);
      this.beepAt(440, 0.09, 'triangle', 0.065, 587.3, 0.065);
      this.beepAt(587.3, 0.14, 'sine', 0.06, undefined, 0.135);
    } else {
      this.beepAt(440, 0.08, 'triangle', 0.055, 293.7, 0);
      this.beepAt(261.6, 0.1, 'triangle', 0.045, 196, 0.065);
    }
  }

  playEmotePop(): void {
    this.beepAt(587.3, 0.055, 'sine', 0.045, 880);
  }

  playZoneTransition(): void {
    this.beepAt(392, 0.14, 'sine', 0.028, 523.3);
  }

  playReadyCheckChime(): void {
    this.beepAt(523.3, 0.09, 'triangle', 0.06, undefined, 0);
    this.beepAt(659.3, 0.09, 'triangle', 0.06, undefined, 0.085);
    this.beepAt(784.0, 0.16, 'sine', 0.065, undefined, 0.17);
  }

  playMiss(spatial?: SpatialCoords): void {
    if (!this.canPlay('miss', 65)) return;
    this.beepAt(this.jitter(290), 0.075, 'sine', 0.032, 160, 0, spatial);
  }

  playGlance(spatial?: SpatialCoords): void {
    if (!this.canPlay('glance', 60)) return;
    this.beepAt(this.jitter(420), 0.06, 'triangle', 0.042, 260, 0, spatial);
    this.beepAt(this.jitter(610), 0.045, 'sine', 0.028, 340, 0.02, spatial);
  }

  playInterrupt(spatial?: SpatialCoords): void {
    if (!this.canPlay('interrupt', 120)) return;
    this.beepAt(784, 0.07, 'square', 0.075, 1175, 0, spatial);
    this.beepAt(1318, 0.11, 'triangle', 0.085, 1568, 0.05, spatial);
    this.beepAt(1760, 0.18, 'sine', 0.065, undefined, 0.12, spatial);
  }

  playBossPhase2(): void {
    if (!this.canPlay('boss_phase2', 500)) return;
    this.beepAt(146.8, 0.24, 'sawtooth', 0.075, 110, 0);
    this.beepAt(220, 0.2, 'sawtooth', 0.065, 196, 0.14);
    this.beepAt(293.7, 0.34, 'triangle', 0.08, 440, 0.28);
  }

  playAnvilClang(spatial?: SpatialCoords): void {
    if (!this.canPlay('anvil', 80)) return;
    this.beepAt(this.jitter(1240), 0.09, 'triangle', 0.07, 980, 0, spatial);
    this.beepAt(this.jitter(2480), 0.14, 'sine', 0.048, 1820, 0.015, spatial);
    this.beepAt(this.jitter(620), 0.08, 'square', 0.04, 420, 0.01, spatial);
  }

  playAlchemyBrew(spatial?: SpatialCoords): void {
    if (!this.canPlay('alchemy', 80)) return;
    this.beepAt(this.jitter(360), 0.07, 'sine', 0.055, 580, 0, spatial);
    this.beepAt(this.jitter(480), 0.08, 'sine', 0.055, 760, 0.07, spatial);
    this.beepAt(this.jitter(680), 0.12, 'triangle', 0.06, 980, 0.14, spatial);
  }

  playRuneAttune(spatial?: SpatialCoords): void {
    if (!this.canPlay('rune', 80)) return;
    this.beepAt(440, 0.11, 'sine', 0.055, 659.3, 0, spatial);
    this.beepAt(659.3, 0.13, 'triangle', 0.055, 880, 0.07, spatial);
    this.beepAt(1046.5, 0.2, 'sine', 0.05, 1318.5, 0.14, spatial);
  }
}

export const audio = new RetroAudio();
