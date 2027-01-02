import type { TileType } from '@lutik/shared';
import {
  getMusicQualityPreference,
  onSharedAudioRunning,
  requestMusicDuck,
  unlockSharedAudioContext
} from './audioContext.js';
import { SFX_STING_MANIFEST, type SfxStingEntry, type SfxStingId } from './sfxStingManifest.js';

export type { SfxStingEntry, SfxStingId };
export { SFX_STING_MANIFEST };

const SFX_VOLUME_STORAGE_KEY = 'lutik.settings.sfxVolume';
const ALL_STING_IDS = Object.keys(SFX_STING_MANIFEST) as SfxStingId[];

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
  private stingCache = new Map<SfxStingId, AudioBuffer>();
  private stingFetches = new Map<SfxStingId, Promise<AudioBuffer | null>>();
  private failedStings = new Set<SfxStingId>();
  private stingsPreloadedForCtx: AudioContext | null = null;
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
    if (typeof window !== 'undefined') {
      onSharedAudioRunning((ctx) => {
        if (this.enabled && this.volume > 0.001) {
          this.preloadStudioStings(ctx);
        }
      });
    }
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
      this.stingCache.clear();
      this.stingFetches.clear();
      this.failedStings.clear();
      this.stingsPreloadedForCtx = null;
      this.floatNodes = null;
      this.floatActive = false;
    } else if (this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.enabled ? this.volume : 0, ctx.currentTime);
    }
    if (this.stingsPreloadedForCtx !== ctx) {
      this.preloadStudioStings(ctx);
    }
    return ctx;
  }

  private canLoadStudioStings(ctx: AudioContext): boolean {
    return (
      getMusicQualityPreference() === 'studio' &&
      typeof fetch === 'function' &&
      typeof ctx.decodeAudioData === 'function'
    );
  }

  private fetchStingBuffer(ctx: AudioContext, id: SfxStingId): Promise<AudioBuffer | null> {
    const cached = this.stingCache.get(id);
    if (cached) return Promise.resolve(cached);
    if (this.failedStings.has(id) || !this.canLoadStudioStings(ctx)) {
      return Promise.resolve(null);
    }
    const existing = this.stingFetches.get(id);
    if (existing) return existing;

    const entry = SFX_STING_MANIFEST[id];
    if (!entry) return Promise.resolve(null);

    let fetchPromise: Promise<Response>;
    try {
      fetchPromise = fetch(entry.url);
    } catch {
      this.failedStings.add(id);
      return Promise.resolve(null);
    }

    const req = fetchPromise
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const contentType = res.headers?.get?.('content-type') ?? '';
        if (contentType.includes('text/html')) {
          throw new Error('Unexpected HTML fallback for SFX sting');
        }
        return res.arrayBuffer();
      })
      .then((raw) => {
        if (this.ctx && this.ctx !== ctx) return null;
        return ctx.decodeAudioData(raw.slice(0));
      })
      .then((decoded) => {
        if (decoded && (!this.ctx || this.ctx === ctx)) {
          this.stingCache.set(id, decoded);
          return decoded;
        }
        return null;
      })
      .catch(() => {
        this.failedStings.add(id);
        return null;
      })
      .finally(() => {
        this.stingFetches.delete(id);
      });

    this.stingFetches.set(id, req);
    return req;
  }

  private preloadStudioStings(ctx: AudioContext): void {
    if (this.stingsPreloadedForCtx === ctx || !this.canLoadStudioStings(ctx)) return;
    this.stingsPreloadedForCtx = ctx;
    for (const id of ALL_STING_IDS) {
      void this.fetchStingBuffer(ctx, id);
    }
  }

  private playDecodedStingBuffer(
    ctx: AudioContext,
    buf: AudioBuffer,
    gainLevel: number,
    rate: number,
    spatial?: SpatialCoords
  ): void {
    const { pan, atten } = computeSpatialMix(spatial);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = false;
    if (src.playbackRate && Number.isFinite(rate) && rate !== 1) {
      src.playbackRate.value = Math.max(0.5, Math.min(2.0, rate));
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.01, gainLevel * atten), ctx.currentTime);
    src.connect(g);
    g.connect(this.getOutputNode(ctx, pan));
    src.onended = () => {
      try {
        src.disconnect();
        g.disconnect();
      } catch {
        // Ignore teardown disconnects
      }
    };
    src.start(ctx.currentTime);
  }

  /**
   * Plays a pre-rendered MuseScore_General_Full studio orchestral SFX sting if decoded (triggering smooth
   * 350ms BGM ducking for player-centered fanfares), or falls back immediately to zero-latency
   * Web Audio synthesis while warming the studio buffer for future triggers.
   */
  private playStudioSting(
    id: SfxStingId,
    opts: {
      gain?: number;
      rate?: number;
      spatial?: SpatialCoords;
      duck?: boolean;
      duckDepth?: number;
      duckHoldMs?: number;
      fallback: () => void;
    }
  ): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    const entry = SFX_STING_MANIFEST[id];

    const shouldDuck = opts.duck !== false && !opts.spatial;
    if (shouldDuck && entry) {
      const depth = opts.duckDepth ?? entry.duckDepth;
      const holdMs = opts.duckHoldMs ?? entry.duckHoldMs;
      if (depth < 0.99 && holdMs > 0) {
        requestMusicDuck({
          depth,
          holdMs,
          attackMs: 350,
          releaseMs: 350
        });
      }
    }

    if (this.canLoadStudioStings(ctx)) {
      const cached = this.stingCache.get(id);
      if (cached) {
        this.playDecodedStingBuffer(ctx, cached, opts.gain ?? 0.88, opts.rate ?? 1, opts.spatial);
        return true;
      }
      // Warm buffer asynchronously for subsequent triggers and play fallback immediately
      void this.fetchStingBuffer(ctx, id);
    }

    opts.fallback();
    return false;
  }

  public getStudioSfxDebugState(): {
    cachedStings: number;
    totalStings: number;
    manifestIds: SfxStingId[];
  } {
    return {
      cachedStings: this.stingCache.size,
      totalStings: ALL_STING_IDS.length,
      manifestIds: [...ALL_STING_IDS]
    };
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
    const len = Math.floor(ctx.sampleRate * 0.6);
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

  playWeaponSheath(sheathing: boolean): void {
    if (!this.canPlay(sheathing ? 'weapon_sheath' : 'weapon_draw', 160)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (sheathing) {
      // Soft leather-and-steel stow slide + gentle latch clink onto the hero's back
      this.noiseBurstAt(0.09, 'bandpass', 2200, 2.4, 0.022, 0, undefined, 820);
      this.beepAt(this.jitter(520), 0.055, 'triangle', 0.02, 260, 0.05);
    } else {
      // Crisp bright metallic draw shimmer as sword & shield snap ready into battle stance
      this.noiseBurstAt(0.085, 'bandpass', 1200, 2.2, 0.026, 0, undefined, 3300);
      this.beepAt(this.jitter(960), 0.07, 'sine', 0.018, 1460, 0.015);
    }
  }

  playSwordSwing(
    spatial?: SpatialCoords,
    variant:
      | 'swipe_l'
      | 'swipe_r'
      | 'poke'
      | 'cleave'
      | 'bonk'
      | 'circle'
      | 'focus'
      | 'paladin_cut'
      | 'paladin_shield_bash'
      | 'paladin_sun_chop'
      | 'zerk_wide_rip'
      | 'zerk_heavy_chop' = 'swipe_l'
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

    if (variant === 'paladin_shield_bash') {
      // Heavy steel kite-shield forward shove: bass thud + crisp iron clang!
      this.beepAt(this.jitter(160), 0.11, 'square', 0.068 * atten, 74, 0, spatial);
      this.beepAt(this.jitter(820), 0.09, 'triangle', 0.052 * atten, 520, 0.015, spatial);
      this.noiseBurstAt(0.08, 'bandpass', 1450, 1.8, 0.055, 0, spatial, 580);
      return;
    }

    if (variant === 'paladin_sun_chop') {
      // Radiant Paladin finisher: weighty golden overhead chop + cathedral bell shimmer!
      this.noiseBurstAt(0.11, 'bandpass', 1600, 1.2, 0.06, 0, spatial, 520);
      this.beepAt(this.jitter(230), 0.12, 'triangle', 0.062 * atten, 98, 0, spatial);
      this.beepAt(this.jitter(784), 0.14, 'sine', 0.048 * atten, 1174.7, 0.03, spatial);
      return;
    }

    if (variant === 'zerk_wide_rip') {
      // Heavy Berserker Greataxe horizontal sweep: deep tearing air whoosh + low steel growl!
      this.noiseBurstAt(0.15, 'bandpass', 920, 0.95, 0.075, 0, spatial, 280);
      this.beepAt(this.jitter(175), 0.13, 'sawtooth', 0.064 * atten, 78, 0, spatial);
      return;
    }

    if (variant === 'zerk_heavy_chop') {
      // Brutal Berserker 2nd-hit overhead execution chop: heavy heave + seismic crunch!
      this.noiseBurstAt(0.16, 'lowpass', 780, 0.9, 0.08, 0.02, spatial, 190);
      this.beepAt(this.jitter(142), 0.16, 'sawtooth', 0.074 * atten, 52, 0.02, spatial);
      this.beepAt(this.jitter(310), 0.09, 'square', 0.048 * atten, 120, 0.03, spatial);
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

    if (variant === 'paladin_cut') {
      // Noble Paladin opening cut: crisp steel arc + warm subtle brass glint!
      filter.frequency.setValueAtTime(this.jitter(1900), now);
      filter.frequency.exponentialRampToValueAtTime(620, now + 0.09);
      gain.gain.setValueAtTime(Math.max(0.002, 0.062 * atten), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.getOutputNode(ctx, pan));
      noise.start(now);
      noise.stop(now + 0.1);
      this.beepAt(this.jitter(380), 0.08, 'triangle', 0.046 * atten, 210, 0, spatial);
      this.beepAt(this.jitter(760), 0.08, 'sine', 0.028 * atten, 980, 0.015, spatial);
      return;
    }

    const isBackhand = variant === 'swipe_r';
    noise.loop = false;
    filter.frequency.setValueAtTime(this.jitter(isBackhand ? 2050 : 1550), now);
    filter.frequency.exponentialRampToValueAtTime(isBackhand ? 700 : 460, now + 0.08);
    gain.gain.setValueAtTime(Math.max(0.002, 0.062 * atten), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, pan));
    noise.start(now);
    noise.stop(now + 0.09);
    this.beepAt(
      this.jitter(isBackhand ? 430 : 320),
      0.072,
      'triangle',
      0.044 * atten,
      isBackhand ? 225 : 155,
      0,
      spatial
    );
    // Subtle bright steel edge-glint harmonic
    this.beepAt(
      this.jitter(isBackhand ? 1280 : 1040, 0.04),
      0.048,
      'sine',
      0.02 * atten,
      isBackhand ? 1560 : 1320,
      0.012,
      spatial
    );
  }

  playBowShot(spatial?: SpatialCoords): void {
    if (!this.canPlay('bow', 50)) return;
    // Taut wooden bowstring snap + feathered arrow air-slice + crisp harmonic release
    this.beepAt(this.jitter(220, 0.04), 0.048, 'triangle', 0.044, 138, 0, spatial);
    this.beepAt(this.jitter(640, 0.04), 0.055, 'triangle', 0.052, 290, 0, spatial);
    this.noiseBurstAt(0.058, 'highpass', 2400, 1.5, 0.036, 0.006, spatial, 4200);
    this.beepAt(this.jitter(1080, 0.04), 0.042, 'sine', 0.026, 1460, 0.018, spatial);
  }

  playFireballShot(spatial?: SpatialCoords): void {
    if (!this.canPlay('fireball', 50)) return;
    // Warm crackling flame ignition whoosh + ember tail
    this.noiseBurstAt(0.11, 'bandpass', 1150, 1.05, 0.046, 0, spatial, 420);
    this.beepAt(this.jitter(290), 0.11, 'sawtooth', 0.042, 115, 0, spatial);
    this.beepAt(this.jitter(520), 0.085, 'triangle', 0.034, 260, 0.022, spatial);
  }

  playShieldBlock(spatial?: SpatialCoords): void {
    if (!this.canPlay('block', 50)) return;
    // Crisp metallic shield deflect ping + solid wooden/iron brace
    this.noiseBurstAt(0.045, 'bandpass', 2400, 2.2, 0.045, 0, spatial, 1100);
    this.beepAt(this.jitter(780), 0.09, 'square', 0.05, 520, 0, spatial);
    this.beepAt(this.jitter(1180), 0.12, 'triangle', 0.048, 880, 0.024, spatial);
    this.beepAt(this.jitter(2360), 0.08, 'sine', 0.022, 1760, 0.018, spatial);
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
    noise.loop = false;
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
      // Snappy OSMS critical strike: crisp impact crack + bright harmonic bell pop
      this.noiseBurstAt(0.048, 'bandpass', 2200, 1.5, 0.052, 0, spatial, 820);
      this.beepAt(this.jitter(190, 0.04), 0.07, 'triangle', 0.068, 92, 0, spatial);
      this.beepAt(this.jitter(587.3, 0.04), 0.075, 'sawtooth', 0.055, 880, 0.005, spatial);
      this.beepAt(this.jitter(1174.7, 0.03), 0.11, 'sine', 0.046, 1568, 0.032, spatial);
    } else {
      // Crisp percussive contact thud + subtle woody/leather slap
      this.noiseBurstAt(0.032, 'bandpass', 1450, 1.4, 0.036, 0, spatial, 520);
      this.beepAt(this.jitter(245, 0.05), 0.058, 'triangle', 0.062, 118, 0, spatial);
    }
  }

  /** Snappy bare-knuckle punch whoosh + muffled leather thud (heavier crack on 3rd-hit uppercut!) */
  playPunch(comboStep = 1, spatial?: SpatialCoords): void {
    if (!this.canPlay('punch', 55)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const now = ctx.currentTime;
    const isUppercut = comboStep >= 3;
    const isCross = comboStep === 2;

    // Quick air-cut fist whoosh
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    noise.loop = false;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.6, now);
    filter.frequency.setValueAtTime(this.jitter(isUppercut ? 620 : isCross ? 740 : 880), now);
    filter.frequency.exponentialRampToValueAtTime(isUppercut ? 1280 : 280, now + (isUppercut ? 0.095 : 0.065));
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(Math.max(0.002, (isUppercut ? 0.09 : 0.065) * atten), now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + (isUppercut ? 0.105 : 0.075));
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.getOutputNode(ctx, pan));
    noise.start(now);
    noise.stop(now + (isUppercut ? 0.11 : 0.08));

    // Snappy low-mid knuckle pop / meaty thud
    if (isUppercut) {
      this.beepAt(this.jitter(175), 0.08, 'triangle', 0.085, 92, 0.012, spatial);
      this.beepAt(this.jitter(340), 0.065, 'sine', 0.055, 520, 0.025, spatial);
    } else if (isCross) {
      this.beepAt(this.jitter(195), 0.065, 'triangle', 0.075, 96, 0.01, spatial);
    } else {
      this.beepAt(this.jitter(235), 0.05, 'triangle', 0.065, 118, 0.008, spatial);
    }
  }

  playSpell(spatial?: SpatialCoords): void {
    if (!this.canPlay('spell', 50)) return;
    // Shimmering arcane sweep + airy crystalline fifth sparkle
    const root = this.jitter(440, 0.04);
    this.beepAt(root, 0.13, 'sine', 0.062, root * 1.95, 0, spatial);
    this.beepAt(root * 1.5, 0.12, 'triangle', 0.036, root * 2.4, 0.028, spatial);
    this.noiseBurstAt(0.075, 'highpass', 2600, 1.4, 0.024, 0.01, spatial, 4400);
  }

  playHeal(spatial?: SpatialCoords): void {
    if (!this.canPlay('heal', 50)) return;
    // Warm OSMS Cleric-style ascending crystal chime triad + octave shimmer
    const root = this.jitter(523.25, 0.025);
    this.beepAt(root, 0.11, 'sine', 0.054, root * 1.12, 0, spatial);
    this.beepAt(root * 1.2599, 0.12, 'triangle', 0.048, root * 1.33, 0.055, spatial);
    this.beepAt(root * 1.4983, 0.17, 'sine', 0.058, root * 1.68, 0.11, spatial);
    this.beepAt(root * 2.0, 0.21, 'sine', 0.032, undefined, 0.14, spatial);
  }

  playLoot(spatial?: SpatialCoords): void {
    if (!this.canPlay('loot', 50)) return;
    // Signature MapleStory-inspired crisp bubbly pickup pop + warm coin/crystal twinkle!
    const root = this.jitter(659.25, 0.04);
    this.beepAt(root, 0.058, 'triangle', 0.056, root * 1.48, 0, spatial);
    this.beepAt(root * 1.5, 0.085, 'sine', 0.046, root * 2.0, 0.038, spatial);
    this.beepAt(root * 2.25, 0.07, 'sine', 0.022, undefined, 0.062, spatial);
  }

  private playFireworkPopAt(
    delaySec: number,
    sparkleFreq: number,
    gainScale: number,
    spatial?: SpatialCoords
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const out = this.getOutputNode(ctx, pan);
    const burstAt = ctx.currentTime + Math.max(0, delaySec);

    // Subtle rising rocket whistle right before detonation
    const whistleStart = Math.max(0, delaySec - 0.14);
    this.beepAt(680, 0.12, 'sine', 0.015 * gainScale, 1340, whistleStart, spatial);

    // Crisp airy firework pop via short bandpass-filtered noise burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, burstAt);
    filter.frequency.exponentialRampToValueAtTime(520, burstAt + 0.08);
    filter.Q.setValueAtTime(1.15, burstAt);
    const nGain = ctx.createGain();
    const peak = Math.max(0.002, 0.055 * gainScale * atten);
    nGain.gain.setValueAtTime(peak, burstAt);
    nGain.gain.exponentialRampToValueAtTime(0.0008, burstAt + 0.085);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(out);
    noise.start(burstAt);
    noise.stop(burstAt + 0.09);

    // Sparkling crackle chimes fluttering right after the pop
    this.beepAt(sparkleFreq, 0.085, 'sine', 0.026 * gainScale, sparkleFreq * 1.18, delaySec + 0.01, spatial);
    this.beepAt(sparkleFreq * 1.25, 0.075, 'triangle', 0.02 * gainScale, sparkleFreq * 1.48, delaySec + 0.055, spatial);
  }

  playLevelUp(variant: 'grand' | 'skill' = 'grand', spatial?: SpatialCoords): void {
    const key = variant === 'grand' ? 'levelup_grand' : 'levelup_skill';
    if (!this.canPlay(key, 120)) return;
    if (variant === 'grand') {
      this.playStudioSting('level_up', {
        gain: 0.9,
        spatial,
        duck: !spatial,
        fallback: () => {
          // Warm radiant arpeggio + harmonic foundation + starlight shimmer fallback
          const lead = [440, 554.37, 659.25, 880];
          const harmony = [220, 329.63, 440, 554.37];
          lead.forEach((n, i) => {
            const at = i * 0.085;
            const dur = i === lead.length - 1 ? 0.34 : 0.14;
            this.beepAt(n, dur, 'triangle', 0.072, undefined, at, spatial);
            this.beepAt(harmony[i], dur * 1.1, 'sine', 0.04, undefined, at, spatial);
          });
          this.beepAt(1318.5, 0.28, 'sine', 0.028, 1760, 0.26, spatial);
        }
      });
      // Three subtle firework bursts timed with the overhead visual rockets (2450ms * 0.16 / 0.27 / 0.42)
      this.playFireworkPopAt(0.39, 1568, 0.72, spatial);
      this.playFireworkPopAt(0.66, 1760, 0.78, spatial);
      this.playFireworkPopAt(1.03, 2093, 0.86, spatial);
    } else {
      this.playStudioSting('skill_level_up', {
        gain: 0.8,
        spatial,
        duck: !spatial,
        fallback: () => {
          const lead = [392, 493.88, 587.33, 783.99];
          lead.forEach((n, i) => {
            const at = i * 0.078;
            const dur = i === lead.length - 1 ? 0.26 : 0.12;
            this.beepAt(n, dur, 'triangle', 0.064, undefined, at, spatial);
            if (i === lead.length - 1) {
              this.beepAt(587.33, 0.26, 'sine', 0.032, undefined, at, spatial);
            }
          });
        }
      });
      this.playFireworkPopAt(0.37, 1480, 0.62, spatial);
      this.playFireworkPopAt(0.7, 1760, 0.7, spatial);
    }
  }

  /**
   * Ceremonial royal brass, concert harp & timpani fanfare for 1st/2nd Job Advancement & Starfall Graduation.
   */
  playJobAdvance(spatial?: SpatialCoords): void {
    if (!this.canPlay('job_advance', 320)) return;
    this.playStudioSting('job_advance', {
      gain: 0.94,
      spatial,
      duck: !spatial,
      fallback: () => {
        const horn = [293.66, 440, 587.33, 659.25, 739.99];
        horn.forEach((f, i) => {
          const at = i * 0.12;
          const dur = i === horn.length - 1 ? 0.52 : 0.18;
          this.beepAt(f, dur, 'triangle', 0.075, undefined, at, spatial);
          this.beepAt(f * 0.5, dur * 1.1, 'sine', 0.045, undefined, at, spatial);
        });
      }
    });
    this.playFireworkPopAt(0.45, 1760, 0.78, spatial);
    this.playFireworkPopAt(0.82, 2093, 0.88, spatial);
  }

  /**
   * Celebratory party victory brass, timpani & harp fanfare for Party Quest, Rift, and Diary clears.
   */
  playPqClear(spatial?: SpatialCoords): void {
    if (!this.canPlay('pq_clear', 320)) return;
    this.playStudioSting('pq_clear', {
      gain: 0.92,
      spatial,
      duck: !spatial,
      fallback: () => {
        const notes = [261.63, 349.23, 440, 523.25, 698.46];
        notes.forEach((f, i) => {
          const at = i * 0.1;
          const dur = i === notes.length - 1 ? 0.45 : 0.16;
          this.beepAt(f, dur, 'triangle', 0.075, undefined, at, spatial);
          this.beepAt(f * 0.5, dur, 'sine', 0.04, undefined, at, spatial);
        });
      }
    });
    this.playFireworkPopAt(0.42, 1568, 0.76, spatial);
    this.playFireworkPopAt(0.76, 2093, 0.85, spatial);
  }

  playUpgrade(success: boolean): void {
    if (success) {
      if (!this.canPlay('upgrade_ok', 220)) return;
      this.playStudioSting('forge_success', {
        gain: 0.88,
        duck: true,
        fallback: () => {
          this.beepAt(523.3, 0.09, 'triangle', 0.07, 784, 0);
          this.beepAt(784, 0.16, 'triangle', 0.08, 1046.5, 0.085);
          this.beepAt(1318.5, 0.22, 'sine', 0.055, undefined, 0.16);
        }
      });
    } else {
      if (!this.canPlay('upgrade_fail', 200)) return;
      // Heavy muted tempered-iron crack + solemn descending minor third
      this.noiseBurstAt(0.11, 'bandpass', 540, 1.4, 0.065, 0, undefined, 220);
      this.beepAt(233.1, 0.14, 'triangle', 0.065, 196, 0);
      this.beepAt(174.6, 0.24, 'sawtooth', 0.048, 130.8, 0.09);
    }
  }

  /**
   * Solemn minor-key low-strings & descending harp elegy played when your hero falls in battle.
   */
  playDefeat(): void {
    if (!this.canPlay('hero_defeat', 800)) return;
    this.playStudioSting('defeat', {
      gain: 0.9,
      duck: true,
      fallback: () => {
        const notes = [392, 349.23, 329.63, 293.66];
        notes.forEach((f, idx) => {
          this.beepAt(f, idx === notes.length - 1 ? 0.55 : 0.2, 'triangle', 0.065, undefined, idx * 0.18);
          this.beepAt(f * 0.5, 0.35, 'sine', 0.04, undefined, idx * 0.18);
        });
      }
    });
  }

  /**
   * Distant resonant French horn & rolling timpani herald when a World Boss enters the realm.
   */
  playBossSpawnHerald(): void {
    if (!this.canPlay('boss_spawn', 1200)) return;
    this.playStudioSting('boss_spawn', {
      gain: 0.92,
      duck: true,
      fallback: () => {
        this.beepAt(146.8, 0.28, 'sawtooth', 0.06, undefined, 0);
        this.beepAt(220.0, 0.34, 'triangle', 0.07, undefined, 0.28);
        this.beepAt(293.7, 0.55, 'triangle', 0.08, undefined, 0.62);
      }
    });
  }

  /**
   * Monumental orchestral victory brass, choir & harp chord when a World Boss is vanquished.
   */
  playBossVictory(): void {
    if (!this.canPlay('boss_victory', 1200)) return;
    this.playStudioSting('boss_victory', {
      gain: 0.96,
      duck: true,
      fallback: () => {
        const notes = [392, 493.88, 587.33, 783.99];
        notes.forEach((f, idx) => {
          this.beepAt(f, idx === notes.length - 1 ? 0.56 : 0.16, 'triangle', 0.08, undefined, idx * 0.12);
          this.beepAt(f * 0.5, 0.4, 'sine', 0.05, undefined, idx * 0.12);
        });
      }
    });
  }

  /**
   * Monumental 8-Player Guild Raid victory fanfare (pipe organ, brass, choir & harp in D Major).
   */
  playRaidVictory(spatial?: SpatialCoords): void {
    if (!this.canPlay('raid_victory', 1200)) return;
    this.playStudioSting('raid_victory', {
      gain: 0.98,
      spatial,
      duck: !spatial,
      fallback: () => {
        const notes = [293.66, 369.99, 440, 587.33, 739.99];
        notes.forEach((f, idx) => {
          this.beepAt(f, idx === notes.length - 1 ? 0.65 : 0.16, 'triangle', 0.085, undefined, idx * 0.11, spatial);
          this.beepAt(f * 0.5, 0.45, 'sine', 0.05, undefined, idx * 0.11, spatial);
        });
      }
    });
  }

  /**
   * Storybook Region Diary completion cadence (concert harp, celesta, flute & strings).
   */
  playDiaryComplete(spatial?: SpatialCoords): void {
    if (!this.canPlay('diary_complete', 500)) return;
    this.playStudioSting('diary_complete', {
      gain: 0.92,
      spatial,
      duck: !spatial,
      fallback: () => {
        const notes = [392, 493.88, 587.33, 783.99];
        notes.forEach((f, idx) => {
          this.beepAt(f, idx === notes.length - 1 ? 0.42 : 0.13, 'triangle', 0.075, undefined, idx * 0.095, spatial);
        });
      }
    });
  }

  /**
   * Airy MapleStory-inspired crystalline Harp + Celesta portal transition shimmer (never ducks BGM).
   */
  playPortalChime(spatial?: SpatialCoords): void {
    if (!this.canPlay('portal_chime', 260)) return;
    this.playStudioSting('portal_chime', {
      gain: 0.72,
      spatial,
      duck: false,
      fallback: () => {
        const notes = [587.33, 739.99, 880, 1174.66];
        notes.forEach((f, idx) => {
          this.beepAt(f, 0.18, 'sine', 0.045, undefined, idx * 0.045, spatial);
        });
      }
    });
  }

  /**
   * Crisp twin gold-coin ring + warm acoustic harp triad when completing a player-to-player trade.
   */
  playTradeComplete(): void {
    if (!this.canPlay('trade_complete', 300)) return;
    this.beepAt(1318.5, 0.075, 'sine', 0.055, 1760, 0);
    this.beepAt(1568.0, 0.085, 'sine', 0.058, 2093, 0.06);
    this.beepAt(523.3, 0.16, 'triangle', 0.05, undefined, 0.1);
    this.beepAt(659.3, 0.18, 'triangle', 0.05, undefined, 0.155);
    this.beepAt(784.0, 0.28, 'sine', 0.06, undefined, 0.21);
  }

  /**
   * Sparkling crystalline celesta/harp shimmer for rare gathering procs (Bird's Nest, Cracked Geode, uncut gems, masterworks).
   */
  playGatherRareProc(spatial?: SpatialCoords): void {
    if (!this.canPlay('gather_rare', 220)) return;
    const isNear = !spatial;
    this.playStudioSting('forge_success', {
      gain: isNear ? 0.66 : 0.54,
      rate: 1.18,
      spatial,
      duck: false,
      fallback: () => {
        const notes = [880, 1174.7, 1318.5, 1760];
        notes.forEach((f, idx) => {
          this.beepAt(f, idx === notes.length - 1 ? 0.28 : 0.11, 'sine', 0.056, undefined, idx * 0.055, spatial);
        });
      }
    });
  }

  playWarning(spatial?: SpatialCoords): void {
    if (!this.canPlay('warning', 80)) return;
    this.beepAt(240, 0.08, 'triangle', 0.065, 190, 0, spatial);
    this.beepAt(185, 0.11, 'triangle', 0.06, 145, 0.075, spatial);
  }

  /**
   * Deep orchestral French horn & timpani war-call when a boss telegraphs a lethal phase/slam attack.
   */
  playBossWarning(spatial?: SpatialCoords): void {
    if (!this.canPlay('boss_warn', 260)) return;
    const isClose = !spatial || Math.hypot(spatial.worldX - spatial.listenerX, spatial.worldY - spatial.listenerY) <= 10;
    this.playStudioSting('boss_horn', {
      gain: 0.8,
      rate: 1.06,
      spatial,
      duck: isClose,
      duckDepth: 0.44,
      duckHoldMs: 850,
      fallback: () => {
        this.beepAt(146.8, 0.16, 'sawtooth', 0.055, 130.8, 0, spatial);
        this.beepAt(220.0, 0.16, 'triangle', 0.045, 196.0, 0, spatial);
        this.beepAt(130.8, 0.24, 'sawtooth', 0.06, 110.0, 0.17, spatial);
        this.beepAt(196.0, 0.24, 'triangle', 0.05, 164.8, 0.17, spatial);
      }
    });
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

  playRodDraw(): void {
    if (!this.canPlay('rod_draw', 120)) return;
    // Soft wooden rod unclip + brisk upwards slide
    this.beepAt(this.jitter(230), 0.065, 'triangle', 0.04, 390, 0);
    this.beepAt(this.jitter(520), 0.04, 'sine', 0.028, 660, 0.055);
  }

  playBaitHook(): void {
    if (!this.canPlay('bait_hook', 120)) return;
    // Tactile pouch rustle + delicate metal hook click
    this.beepAt(this.jitter(310), 0.04, 'triangle', 0.032, 240, 0);
    this.beepAt(this.jitter(920), 0.032, 'sine', 0.03, 1180, 0.06);
  }

  playRodCast(): void {
    if (!this.canPlay('rod_cast', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.11);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.048, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, 0));
    noise.start(now);
    noise.stop(now + 0.15);
    this.beepAt(380, 0.09, 'sine', 0.036, 760, 0);
  }

  playFishNibble(): void {
    if (!this.canPlay('fish_nibble', 400)) return;
    // Soft bubbly water-bloop tease when a fish bumps the bobber or brushes the net
    this.beepAt(this.jitter(360, 0.05), 0.055, 'sine', 0.026, 250, 0);
    this.beepAt(this.jitter(440, 0.04), 0.04, 'sine', 0.018, 520, 0.055);
  }

  playFishBite(): void {
    if (!this.canPlay('fish_bite', 120)) return;
    this.playSplash();
    // Sharp alert double-plink when fish strikes the bobber!
    this.beepAt(660, 0.065, 'triangle', 0.065, 880, 0.02);
    this.beepAt(988, 0.09, 'triangle', 0.06, 1175, 0.085);
  }

  playReelTick(pitch = 0, speed = 0.8): void {
    const clampedSpeed = Math.max(0.25, Math.min(1.6, speed));
    const freq = 460 + Math.min(340, pitch * 240) + (clampedSpeed - 0.5) * 140;
    const dur = Math.max(0.022, 0.042 - clampedSpeed * 0.011);
    this.beepAt(this.jitter(freq, 0.03), dur, 'triangle', 0.028 + clampedSpeed * 0.01);
  }

  playCatch(): void {
    // Warm rising acoustic chime with subtle overtone sparkle
    const root = this.jitter(523.25, 0.025);
    this.beepAt(root, 0.09, 'triangle', 0.062, undefined, 0);
    this.beepAt(root * 1.26, 0.1, 'triangle', 0.064, undefined, 0.068);
    this.beepAt(root * 1.5, 0.18, 'sine', 0.072, undefined, 0.14);
    this.beepAt(root * 2.0, 0.22, 'sine', 0.036, undefined, 0.155);
  }

  playBagStow(): void {
    if (!this.canPlay('bag_stow', 150)) return;
    // Soft leather satchel rustle + cozy tuck thump + warm stow chime
    this.noiseBurstAt(0.052, 'lowpass', 1100, 0.9, 0.022, 0, undefined, 540);
    this.beepAt(this.jitter(195), 0.07, 'triangle', 0.054, 130, 0.008);
    this.beepAt(this.jitter(440), 0.065, 'sine', 0.04, 587.3, 0.072);
    this.beepAt(this.jitter(880), 0.07, 'sine', 0.018, undefined, 0.088);
  }

  playNetThrow(): void {
    if (!this.canPlay('net_throw', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    noise.loop = false;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.19);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, 0));
    noise.start(now);
    noise.stop(now + 0.22);
    this.beepAt(this.jitter(220), 0.11, 'triangle', 0.036, 150, 0);
  }

  playFlyWhip(): void {
    if (!this.canPlay('fly_whip', 120)) return;
    // Graceful twin whistle-whip false cast!
    this.beepAt(this.jitter(720), 0.065, 'sine', 0.03, 1380, 0);
    this.beepAt(this.jitter(920), 0.07, 'sine', 0.032, 1680, 0.085);
  }

  playSpearPlunge(): void {
    if (!this.canPlay('spear_plunge', 120)) return;
    // Sharp wooden dart whistle + heavy downward plunge stab!
    this.beepAt(this.jitter(620), 0.055, 'sawtooth', 0.038, 185, 0);
    this.beepAt(this.jitter(140), 0.085, 'triangle', 0.065, 76, 0.04);
  }

  playHarpoonLaunch(): void {
    if (!this.canPlay('harpoon_launch', 120)) return;
    // Heavy metallic launch + humming taut rope snap!
    this.beepAt(this.jitter(190), 0.095, 'sawtooth', 0.055, 92, 0);
    this.beepAt(this.jitter(510), 0.07, 'triangle', 0.045, 290, 0.035);
    this.beepAt(this.jitter(820), 0.05, 'sine', 0.03, 460, 0.085);
  }

  playFishBreach(): void {
    if (!this.canPlay('fish_breach', 260)) return;
    this.playSplash();
    this.beepAt(this.jitter(540), 0.075, 'sine', 0.038, 840, 0.02);
  }

  private gatherStrikeCycle = 0;

  playChop(isCrit = false, spatial?: SpatialCoords): void {
    if (!this.canPlay('chop', 50)) return;
    // 4-step organic round-robin pitch & woody/mineral transient variation so long skilling feels natural
    const step = this.gatherStrikeCycle++ & 3;
    const basePitch = (isCrit ? 226 : 162) * [0.95, 1.03, 0.99, 1.07][step];
    this.beepAt(this.jitter(basePitch, 0.035), 0.068, 'triangle', 0.072, basePitch * 0.48, 0, spatial);
    this.noiseBurstAt(0.034, 'bandpass', 1180 + step * 190, 1.65, 0.038, 0, spatial, 520);
    if (isCrit) {
      this.noiseBurstAt(0.042, 'highpass', 2600, 1.5, 0.032, 0.014, spatial, 4200);
      this.beepAt(this.jitter(659.3, 0.03), 0.075, 'triangle', 0.054, 880, 0.028, spatial);
      this.beepAt(this.jitter(1318.5, 0.03), 0.095, 'sine', 0.038, 1760, 0.052, spatial);
    }
  }

  playGatherGlance(isRock = true, spatial?: SpatialCoords): void {
    if (!this.canPlay('chop', 50)) return;
    if (isRock) {
      // Short high metallic ricochet 'tink' off hard rock
      this.beepAt(this.jitter(1420), 0.045, 'sine', 0.048, 1780, 0, spatial);
    } else {
      // Dull woody thud off a tough knot
      this.beepAt(this.jitter(118), 0.05, 'triangle', 0.052, 72, 0, spatial);
    }
  }

  playHerbSnip(isHeavy = false, spatial?: SpatialCoords): void {
    if (!this.canPlay('chop', 50)) return;
    this.noiseBurstAt(0.035, 'highpass', 3200, 1.4, 0.055, 0, spatial, 5200);
    this.beepAt(this.jitter(isHeavy ? 880 : 690), 0.04, 'triangle', 0.038, isHeavy ? 1160 : 540, 0.01, spatial);
  }

  playRuneSiphon(isHeavy = false, spatial?: SpatialCoords): void {
    if (!this.canPlay('chop', 50)) return;
    this.beepAt(this.jitter(isHeavy ? 520 : 410), 0.11, 'sine', 0.055, isHeavy ? 860 : 620, 0, spatial);
    if (isHeavy) {
      this.beepAt(this.jitter(920), 0.12, 'triangle', 0.048, 1280, 0.04, spatial);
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

  playCookChop(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_chop', 110)) return;
    // Crisp butcher-block wood 'tok!' + quick steel blade slice
    this.beepAt(this.jitter(290), 0.032, 'triangle', 0.068, 125, 0, spatial);
    this.noiseBurstAt(0.028, 'highpass', 3400, 1.2, 0.042, 0, spatial, 5400);
  }

  playOvenRoar(spatial?: SpatialCoords): void {
    if (!this.canPlay('oven_roar', 400)) return;
    // Deep roaring brick-oven fire whoosh & warm crackling flare!
    this.noiseBurstAt(0.42, 'bandpass', 420, 0.85, 0.11, 0, spatial, 180);
    this.beepAt(130, 0.24, 'sawtooth', 0.04, 82, 0.02, spatial);
  }

  playCookLoadLogs(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_logs', 180)) return;
    // Hollow split-oak wood clack followed by bright crackling fire kindling!
    this.beepAt(this.jitter(220), 0.048, 'triangle', 0.085, 95, 0, spatial);
    this.beepAt(this.jitter(275), 0.042, 'triangle', 0.068, 118, 0.065, spatial);
    this.noiseBurstAt(0.24, 'bandpass', 1200, 1.0, 0.075, 0.09, spatial, 520);
  }

  playCookServe(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_serve', 350)) return;
    // Gleaming brass kitchen service-bell 'DING!' + savory flourish chord
    this.beepAt(1318, 0.18, 'sine', 0.065, 1318, 0, spatial);
    this.beepAt(2637, 0.14, 'triangle', 0.032, 2637, 0.01, spatial);
    this.beepAt(1568, 0.16, 'sine', 0.045, 1976, 0.07, spatial);
  }

  playCookSlice(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_slice', 110)) return;
    // Razor-sleek sashimi / carving fillet knife 'shing!' glide
    this.noiseBurstAt(0.065, 'highpass', 4200, 1.8, 0.052, 0, spatial, 7200);
    this.beepAt(this.jitter(1480), 0.055, 'triangle', 0.036, 2320, 0.005, spatial);
  }

  playCookBellows(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_bellows', 190)) return;
    // Breathy leather hearth bellows 'huff-whoosh!' fanning glowing embers
    this.noiseBurstAt(0.22, 'bandpass', 680, 1.15, 0.085, 0, spatial, 310);
    this.beepAt(this.jitter(175), 0.14, 'triangle', 0.035, 118, 0.01, spatial);
  }

  playCookBaste(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_baste', 150)) return;
    // Wet butter/honey glaze spooning 'tsss-pop!' over a hot skillet
    this.noiseBurstAt(0.14, 'bandpass', 2500, 1.5, 0.062, 0, spatial, 1450);
    this.beepAt(this.jitter(520), 0.048, 'sine', 0.04, 780, 0.025, spatial);
  }

  playCookSpice(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_spice', 120)) return;
    // Crisp spice shaker & mortar scatter 'chk-chk!'
    this.noiseBurstAt(0.042, 'highpass', 5200, 2.2, 0.055, 0, spatial, 6800);
    this.noiseBurstAt(0.036, 'highpass', 4800, 2.0, 0.04, 0.045, spatial, 6400);
  }

  playCookStew(spatial?: SpatialCoords): void {
    if (!this.canPlay('cook_stew', 180)) return;
    // Cozy simmering cauldron ladle stir & bubbling 'bloop-bloop!'
    this.beepAt(this.jitter(310), 0.065, 'sine', 0.058, 560, 0, spatial);
    this.beepAt(this.jitter(420), 0.06, 'sine', 0.045, 740, 0.075, spatial);
    this.noiseBurstAt(0.09, 'bandpass', 900, 1.1, 0.026, 0.02, spatial, 600);
  }

  playQuestAccept(): void {
    // Warm storybook harp triad + bright flute pickup
    this.beepAt(440, 0.13, 'triangle', 0.056, undefined, 0);
    this.beepAt(554.37, 0.14, 'triangle', 0.058, undefined, 0.068);
    this.beepAt(659.25, 0.19, 'sine', 0.068, undefined, 0.136);
    this.beepAt(880, 0.22, 'sine', 0.04, undefined, 0.17);
  }

  playQuestComplete(spatial?: SpatialCoords): void {
    if (!this.canPlay('quest_complete', 380)) return;
    this.playStudioSting('quest_complete', {
      gain: 0.9,
      spatial,
      duck: !spatial,
      fallback: () => {
        const notes = [523, 659, 784, 1046];
        notes.forEach((freq, idx) => {
          this.beepAt(freq, idx === notes.length - 1 ? 0.28 : 0.11, 'triangle', 0.08, undefined, idx * 0.095, spatial);
        });
      }
    });
  }

  /**
   * Rare / Epic / Mythic ground drop chime — Mythic triggers the full FluidR3_GM celestial sting
   * with smooth 350ms BGM ducking; Epic plays a brisk luminous studio chime without ducking.
   */
  playLootBeamChime(rarity: 'rare' | 'epic' | 'mythic'): void {
    if (rarity === 'mythic') {
      if (!this.canPlay('loot_mythic', 320)) return;
      this.playStudioSting('mythic_drop', {
        gain: 0.92,
        duck: true,
        fallback: () => {
          const notes = [587.3, 880, 1174.7, 1568, 1760];
          notes.forEach((freq, idx) => {
            const delay = idx * 0.07;
            this.beepAt(freq, idx === notes.length - 1 ? 0.42 : 0.14, 'sine', 0.075, undefined, delay);
            if (idx === 0 || idx === notes.length - 1) {
              this.beepAt(freq * 0.5, 0.26, 'triangle', 0.045, undefined, delay);
            }
          });
        }
      });
    } else if (rarity === 'epic') {
      if (!this.canPlay('loot_epic', 180)) return;
      this.playStudioSting('mythic_drop', {
        gain: 0.66,
        rate: 1.08,
        duck: false,
        fallback: () => {
          const notes = [523.3, 784, 1046.5, 1318.5];
          notes.forEach((freq, idx) => {
            this.beepAt(freq, idx === notes.length - 1 ? 0.28 : 0.1, 'triangle', 0.065, undefined, idx * 0.065);
          });
        }
      });
    } else {
      this.beepAt(659.3, 0.09, 'triangle', 0.052, undefined, 0);
      this.beepAt(987.8, 0.16, 'sine', 0.055, undefined, 0.065);
    }
  }

  /**
   * Auditions any Studio Orchestral SFX fanfare directly from Settings (fetches if not yet warm,
   * then plays with smooth 350ms BGM ducking so players can preview the cohesive mix anytime).
   */
  playStudioFanfarePreview(id: SfxStingId): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const entry = SFX_STING_MANIFEST[id];
    if (!entry) return;

    const triggerDuck = (): void => {
      if (entry.duckDepth < 0.99 && entry.duckHoldMs > 0) {
        requestMusicDuck({
          depth: entry.duckDepth,
          holdMs: entry.duckHoldMs,
          attackMs: 350,
          releaseMs: 350
        });
      }
    };

    const runFallback = (): void => {
      switch (id) {
        case 'level_up':
          this.playLevelUp('grand');
          break;
        case 'skill_level_up':
          this.playLevelUp('skill');
          break;
        case 'job_advance':
          this.playJobAdvance();
          break;
        case 'quest_complete':
          this.playQuestComplete();
          break;
        case 'mythic_drop':
          this.playLootBeamChime('mythic');
          break;
        case 'pq_clear':
          this.playPqClear();
          break;
        case 'boss_horn':
          this.playBossPhase2();
          break;
        case 'defeat':
          this.playDefeat();
          break;
        case 'boss_spawn':
          this.playBossSpawnHerald();
          break;
        case 'boss_victory':
          this.playBossVictory();
          break;
        case 'forge_success':
          this.playUpgrade(true);
          break;
        case 'raid_victory':
          this.playRaidVictory();
          break;
        case 'diary_complete':
          this.playDiaryComplete();
          break;
        case 'portal_chime':
          this.playPortalChime();
          break;
      }
    };

    if (!this.canLoadStudioStings(ctx)) {
      runFallback();
      return;
    }

    const cached = this.stingCache.get(id);
    if (cached) {
      triggerDuck();
      this.playDecodedStingBuffer(ctx, cached, 0.92, 1);
      return;
    }

    void this.fetchStingBuffer(ctx, id).then((decoded) => {
      if (!this.enabled || this.volume <= 0.001) return;
      if (decoded && (!this.ctx || this.ctx === ctx)) {
        triggerDuck();
        this.playDecodedStingBuffer(ctx, decoded, 0.92, 1);
      } else {
        runFallback();
      }
    });
  }

  playMountToggle(mounting: boolean): void {
    if (mounting) {
      // Soft saddle leather whoosh + bright adventurous horn/harp flourish
      this.noiseBurstAt(0.08, 'bandpass', 720, 1.0, 0.026, 0, undefined, 1400);
      this.beepAt(293.7, 0.075, 'triangle', 0.056, 392, 0);
      this.beepAt(440, 0.095, 'triangle', 0.06, 587.3, 0.062);
      this.beepAt(587.3, 0.16, 'sine', 0.058, undefined, 0.13);
      this.beepAt(1174.7, 0.18, 'sine', 0.026, undefined, 0.145);
    } else {
      this.noiseBurstAt(0.065, 'lowpass', 950, 0.9, 0.022, 0, undefined, 420);
      this.beepAt(440, 0.08, 'triangle', 0.052, 293.7, 0);
      this.beepAt(261.6, 0.1, 'triangle', 0.044, 196, 0.065);
    }
  }

  playEmotePop(): void {
    // Cozy OSMS bubble-pop + airy crystalline overtone
    const root = this.jitter(587.33, 0.035);
    this.beepAt(root, 0.052, 'sine', 0.044, root * 1.48, 0);
    this.beepAt(root * 1.5, 0.068, 'triangle', 0.026, root * 2.0, 0.032);
  }

  playZoneTransition(): void {
    // Route zone portals straight through Lutik's studio MuseScore Concert Harp + Celesta portal chime (zero BGM ducking)
    this.playPortalChime();
  }

  playDialogueBlip(pitch = 480): void {
    if (!this.canPlay('dialogue_blip', 45)) return;
    // Warm storybook woody syllable + delicate octave marimba overtone
    const base = this.jitter(pitch, 0.03);
    this.beepAt(base, 0.042, 'triangle', 0.042, base * 1.15, 0);
    this.beepAt(base * 2.0, 0.026, 'sine', 0.014, base * 2.18, 0.004);
  }

  playThunderCrack(heavy = false): void {
    if (!this.canPlay('thunder_crack', 220)) return;
    // Sharp arcane-lightning crack + deep rolling sea-storm thunder boom
    this.noiseBurstAt(heavy ? 0.11 : 0.08, 'highpass', 2400, 1.3, heavy ? 0.11 : 0.075, 0, undefined, 900);
    this.noiseBurstAt(heavy ? 0.42 : 0.28, 'lowpass', 260, 0.85, heavy ? 0.14 : 0.095, 0.04, undefined, 95);
    this.beepAt(heavy ? 92 : 112, heavy ? 0.38 : 0.24, 'sawtooth', heavy ? 0.055 : 0.036, 44, 0.03);
    // Faint violet arcane hum ringing underneath the squall
    this.beepAt(311, 0.18, 'sine', heavy ? 0.036 : 0.022, 185, 0.02);
  }

  playReadyCheckChime(): void {
    // Crisp crystalline celesta-style orchestral bell triad for party ready checks
    this.beepAt(523.25, 0.14, 'triangle', 0.056, undefined, 0);
    this.beepAt(1046.5, 0.14, 'sine', 0.034, undefined, 0.005);
    this.beepAt(659.25, 0.14, 'triangle', 0.058, undefined, 0.082);
    this.beepAt(1318.5, 0.14, 'sine', 0.036, undefined, 0.088);
    this.beepAt(783.99, 0.26, 'sine', 0.068, undefined, 0.165);
    this.beepAt(1567.98, 0.28, 'sine', 0.04, undefined, 0.17);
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
    this.playStudioSting('boss_horn', {
      gain: 0.94,
      rate: 0.96,
      duck: true,
      fallback: () => {
        this.beepAt(146.8, 0.24, 'sawtooth', 0.075, 110, 0);
        this.beepAt(220, 0.2, 'sawtooth', 0.065, 196, 0.14);
        this.beepAt(293.7, 0.34, 'triangle', 0.08, 440, 0.28);
      }
    });
  }

  private anvilStrikeCycle = 0;

  playAnvilClang(spatial?: SpatialCoords): void {
    if (!this.canPlay('anvil', 80)) return;
    // 4-step studio smithy hammer strike: crisp iron transient + resonant dual-octave bell ring
    const step = this.anvilStrikeCycle++ & 3;
    const mult = [0.97, 1.04, 0.99, 1.06][step];
    this.noiseBurstAt(0.028, 'highpass', 3600, 1.8, 0.032, 0, spatial, 1800);
    this.beepAt(this.jitter(1240 * mult, 0.03), 0.095, 'triangle', 0.07, 980 * mult, 0, spatial);
    this.beepAt(this.jitter(2480 * mult, 0.03), 0.155, 'sine', 0.048, 1860 * mult, 0.012, spatial);
    this.beepAt(this.jitter(3720 * mult, 0.02), 0.17, 'sine', 0.02, 2980 * mult, 0.016, spatial);
    this.beepAt(this.jitter(620 * mult, 0.03), 0.082, 'square', 0.036, 420 * mult, 0.008, spatial);
  }

  /** Metallic raw-ore shovel clatter + dark coal rumble into blast furnace! */
  playSmithLoadOre(spatial?: SpatialCoords): void {
    if (!this.canPlay('smith_load', 120)) return;
    this.noiseBurstAt(0.11, 'bandpass', 620, 1.4, 0.06, 0, spatial, 320);
    this.beepAt(this.jitter(310), 0.06, 'triangle', 0.05, 190, 0.02, spatial);
    this.beepAt(this.jitter(440), 0.05, 'triangle', 0.042, 260, 0.065, spatial);
  }

  /** Heavy molten liquid metal crucible pour into cast-iron ingot mold! */
  playSmithPour(spatial?: SpatialCoords): void {
    if (!this.canPlay('smith_pour', 140)) return;
    this.noiseBurstAt(0.24, 'bandpass', 920, 1.1, 0.058, 0, spatial, 540);
    this.beepAt(this.jitter(220), 0.16, 'sine', 0.045, 340, 0.02, spatial);
    this.beepAt(this.jitter(380), 0.14, 'triangle', 0.036, 260, 0.1, spatial);
  }

  /** Dramatic steam hiss (TSSSSS!) as white-hot steel plunges into quench water! */
  playSmithQuench(spatial?: SpatialCoords): void {
    if (!this.canPlay('smith_quench', 220)) return;
    this.noiseBurstAt(0.36, 'highpass', 2400, 0.9, 0.095, 0, spatial, 950);
    this.noiseBurstAt(0.28, 'bandpass', 1500, 1.6, 0.065, 0.04, spatial, 680);
    this.beepAt(this.jitter(190), 0.12, 'sine', 0.05, 95, 0, spatial);
  }

  /** Crisp high-pitched armorer's ball-peen rivet & planishing tap! */
  playSmithRivet(spatial?: SpatialCoords): void {
    if (!this.canPlay('smith_rivet', 75)) return;
    this.beepAt(this.jitter(1720), 0.055, 'triangle', 0.055, 1360, 0, spatial);
    this.beepAt(this.jitter(3120), 0.075, 'sine', 0.038, 2400, 0.01, spatial);
  }

  /** Gritty sandstone grindstone blade-honing spark whir! */
  playSmithGrind(spatial?: SpatialCoords): void {
    if (!this.canPlay('smith_grind', 110)) return;
    this.noiseBurstAt(0.18, 'bandpass', 2650, 2.4, 0.062, 0, spatial, 3200);
    this.beepAt(this.jitter(820), 0.14, 'sawtooth', 0.025, 960, 0, spatial);
  }

  playAlchemyBrew(spatial?: SpatialCoords): void {
    if (!this.canPlay('alchemy', 80)) return;
    this.beepAt(this.jitter(360), 0.07, 'sine', 0.055, 580, 0, spatial);
    this.beepAt(this.jitter(480), 0.08, 'sine', 0.055, 760, 0.07, spatial);
    this.beepAt(this.jitter(680), 0.12, 'triangle', 0.06, 980, 0.14, spatial);
  }

  private noiseBurstAt(
    duration: number,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    gainVal: number,
    delaySec = 0,
    spatial?: SpatialCoords,
    endFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const { pan, atten } = computeSpatialMix(spatial);
    const startAt = ctx.currentTime + Math.max(0, delaySec);
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    noise.loop = false;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(Math.max(40, freq), startAt);
    if (endFreq !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startAt + duration);
    }
    filter.Q.setValueAtTime(Math.max(0.2, q), startAt);
    const gain = ctx.createGain();
    const peakGain = Math.max(0.002, gainVal * atten);
    gain.gain.setValueAtTime(peakGain, startAt);
    gain.gain.exponentialRampToValueAtTime(0.0008, startAt + duration);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.getOutputNode(ctx, pan));
    noise.start(startAt);
    noise.stop(startAt + duration + 0.01);
  }

  /**
   * Unique, layered per-ability & per-mutator sound engine so every skill has its own acoustic identity
   * and higher-tier Lv.30/34 Paladin & Berserker abilities ring with unmistakable power and weight.
   */
  playSpellCast(spellId?: string, mutatorId?: string, spatial?: SpatialCoords): void {
    if (!spellId) {
      this.playSpell();
      return;
    }
    if (!this.canPlay(`spell_${spellId}`, 65)) return;

    switch (spellId) {
      case 'knight_shield_block': {
        // Heavy steel kite-shield plant + iron lock
        this.beepAt(this.jitter(195), 0.08, 'square', 0.075, 118, 0, spatial);
        this.beepAt(this.jitter(640), 0.11, 'triangle', 0.065, 420, 0.01, spatial);
        this.noiseBurstAt(0.07, 'bandpass', 1400, 2.2, 0.05, 0, spatial, 720);
        if (mutatorId === 'kn_mut_block_riposte') {
          // Sharp counter-blade steel ring!
          this.beepAt(1480, 0.14, 'triangle', 0.055, 2240, 0.055, spatial);
        } else if (mutatorId === 'kn_mut_block_ward') {
          // Warm emerald sanctuary ward chime
          this.beepAt(523.3, 0.12, 'sine', 0.05, 659.3, 0.055, spatial);
          this.beepAt(784, 0.16, 'sine', 0.045, undefined, 0.11, spatial);
        }
        return;
      }

      case 'knight_aegis_strike': {
        // Crisp noble sword flick + shimmering golden crescent beam!
        this.noiseBurstAt(0.11, 'bandpass', 1800, 1.4, 0.055, 0, spatial, 2900);
        this.beepAt(this.jitter(587.3), 0.12, 'triangle', 0.07, 880, 0.015, spatial);
        this.beepAt(this.jitter(880), 0.17, 'sine', 0.06, 1174.7, 0.05, spatial);
        if (mutatorId === 'kn_mut_wave_pierce') {
          // Cleaver: razor platinum air-slice!
          this.noiseBurstAt(0.14, 'highpass', 2400, 1.2, 0.06, 0.03, spatial, 4200);
          this.beepAt(1568, 0.12, 'triangle', 0.048, 2093, 0.04, spatial);
        } else if (mutatorId === 'kn_mut_wave_nova') {
          // Solar: crackling fiery amber flare!
          this.beepAt(260, 0.16, 'sawtooth', 0.048, 520, 0.02, spatial);
          this.noiseBurstAt(0.16, 'bandpass', 950, 1.0, 0.055, 0.04, spatial, 1900);
        }
        return;
      }

      case 'knight_sanctuary_mend': {
        // Reverent warm hearth harp triad ascending gently
        this.beepAt(392, 0.13, 'sine', 0.055, undefined, 0, spatial);
        this.beepAt(493.9, 0.14, 'triangle', 0.055, undefined, 0.065, spatial);
        this.beepAt(587.3, 0.18, 'sine', 0.06, 784, 0.13, spatial);
        if (mutatorId === 'kn_mut_mend_aegis') {
          this.beepAt(1046.5, 0.2, 'triangle', 0.048, undefined, 0.17, spatial);
        } else if (mutatorId === 'kn_mut_mend_beacon') {
          this.beepAt(293.7, 0.28, 'sine', 0.055, 587.3, 0.09, spatial);
          this.beepAt(1174.7, 0.24, 'sine', 0.045, undefined, 0.18, spatial);
        }
        return;
      }

      case 'knight_mystic_taunt': {
        // Unmistakable DOUBLE CLANG-CLANG sword slamming onto shield + war shout!
        for (const d of [0, 0.115]) {
          this.beepAt(this.jitter(920), 0.09, 'square', 0.055, 620, d, spatial);
          this.beepAt(this.jitter(1640), 0.11, 'triangle', 0.055, 1180, d + 0.008, spatial);
          this.noiseBurstAt(0.06, 'bandpass', 2100, 2.5, 0.055, d, spatial, 1100);
        }
        this.beepAt(156, 0.18, 'sawtooth', 0.055, 110, 0.08, spatial);
        if (mutatorId === 'kn_mut_taunt_bulwark') {
          this.beepAt(110, 0.24, 'triangle', 0.065, 72, 0.12, spatial);
        } else if (mutatorId === 'kn_mut_taunt_shock') {
          this.beepAt(140, 0.22, 'sawtooth', 0.065, 52, 0.11, spatial);
          this.noiseBurstAt(0.18, 'lowpass', 520, 0.8, 0.065, 0.11, spatial, 180);
        }
        return;
      }

      case 'knight_radiant_cleave': {
        // Wide golden 360° blade sweep!
        this.noiseBurstAt(0.16, 'bandpass', 1200, 1.1, 0.065, 0, spatial, 2400);
        this.beepAt(this.jitter(360), 0.14, 'triangle', 0.07, 680, 0.015, spatial);
        this.beepAt(this.jitter(720), 0.16, 'sine', 0.05, 540, 0.06, spatial);
        if (mutatorId === 'kn_mut_cleave_whirl') {
          // Double cyclone sweep!
          this.noiseBurstAt(0.15, 'bandpass', 1450, 1.1, 0.06, 0.12, spatial, 2800);
          this.beepAt(440, 0.14, 'triangle', 0.06, 820, 0.12, spatial);
        } else if (mutatorId === 'kn_mut_cleave_leech') {
          // Bloodletter ruby siphon pulse
          this.beepAt(220, 0.18, 'sawtooth', 0.048, 146.8, 0.04, spatial);
          this.beepAt(622.3, 0.12, 'sine', 0.042, 466.2, 0.1, spatial);
        }
        return;
      }

      case 'knight_circle_of_protection': {
        // Sacred salute chime -> grounded blade plunge thud -> golden ward chord!
        this.beepAt(784, 0.11, 'sine', 0.05, 1046.5, 0, spatial);
        this.beepAt(156, 0.18, 'triangle', 0.08, 62, 0.12, spatial);
        this.noiseBurstAt(0.11, 'lowpass', 620, 1.0, 0.055, 0.12, spatial, 190);
        this.beepAt(392, 0.28, 'triangle', 0.055, undefined, 0.14, spatial);
        this.beepAt(587.3, 0.3, 'sine', 0.052, undefined, 0.17, spatial);
        this.beepAt(784, 0.32, 'sine', 0.048, undefined, 0.2, spatial);
        if (mutatorId === 'kn_mut_circle_wide') {
          this.beepAt(261.6, 0.38, 'triangle', 0.055, undefined, 0.14, spatial);
        } else if (mutatorId === 'kn_mut_circle_pulse') {
          this.noiseBurstAt(0.14, 'bandpass', 1900, 1.4, 0.06, 0.13, spatial, 780);
          this.beepAt(1174.7, 0.18, 'square', 0.042, 784, 0.14, spatial);
        }
        return;
      }

      case 'knight_war_cry': {
        // Heroic brass war-horn fifth + rallying war-drum!
        this.beepAt(110, 0.12, 'triangle', 0.075, 58, 0, spatial);
        this.beepAt(196, 0.14, 'sawtooth', 0.055, 293.7, 0.02, spatial);
        this.beepAt(293.7, 0.28, 'sawtooth', 0.06, 392, 0.12, spatial);
        this.beepAt(392, 0.3, 'triangle', 0.065, undefined, 0.14, spatial);
        if (mutatorId === 'kn_mut_warcry_valor') {
          this.beepAt(587.3, 0.26, 'sawtooth', 0.048, 784, 0.15, spatial);
        } else if (mutatorId === 'kn_mut_warcry_rally') {
          this.beepAt(659.3, 0.16, 'sine', 0.05, 880, 0.16, spatial);
          this.beepAt(1046.5, 0.22, 'sine', 0.048, undefined, 0.23, spatial);
        }
        return;
      }

      case 'knight_lance_flurry': {
        // Rapid razor-bright spear-jab zip! Twin quick piercing steel thrusts
        this.noiseBurstAt(0.065, 'highpass', 2400, 1.8, 0.055, 0, spatial, 1150);
        this.beepAt(this.jitter(680), 0.06, 'triangle', 0.052, 340, 0, spatial);
        this.noiseBurstAt(0.055, 'highpass', 2800, 1.9, 0.048, 0.05, spatial, 1400);
        this.beepAt(this.jitter(1180), 0.065, 'sine', 0.042, 740, 0.045, spatial);
        return;
      }

      case 'knight_crushing_breaker': {
        // Weighty overhead seismic breaker slam + rocky earth-crack crunch!
        this.beepAt(this.jitter(220), 0.08, 'triangle', 0.055, 360, 0, spatial);
        this.beepAt(this.jitter(132), 0.18, 'sawtooth', 0.082, 46, 0.065, spatial);
        this.beepAt(this.jitter(280), 0.12, 'square', 0.05, 96, 0.075, spatial);
        this.noiseBurstAt(0.16, 'lowpass', 720, 0.9, 0.078, 0.065, spatial, 180);
        return;
      }

      case 'paladin_holy_smite': {
        // Lv.30 GRAND: Celestial choir call -> THUNDEROUS sky-pillar judgment crash + cathedral bell!
        this.beepAt(880, 0.14, 'sine', 0.055, 1318.5, 0, spatial);
        this.beepAt(1318.5, 0.14, 'triangle', 0.045, 1760, 0.02, spatial);
        // Heavy sky-crash impact
        this.beepAt(118, 0.28, 'sawtooth', 0.085, 40, 0.12, spatial);
        this.noiseBurstAt(0.24, 'bandpass', 1500, 0.7, 0.08, 0.12, spatial, 320);
        // Resonant cathedral victory chord
        this.beepAt(523.3, 0.36, 'triangle', 0.065, undefined, 0.14, spatial);
        this.beepAt(784, 0.38, 'sine', 0.058, undefined, 0.15, spatial);
        this.beepAt(1046.5, 0.42, 'sine', 0.052, undefined, 0.17, spatial);
        if (mutatorId === 'pld_mut_smite_pillar') {
          // Colossal second solar boom!
          this.beepAt(92, 0.3, 'sawtooth', 0.075, 36, 0.22, spatial);
          this.noiseBurstAt(0.26, 'bandpass', 1900, 0.8, 0.07, 0.22, spatial, 420);
        } else if (mutatorId === 'pld_mut_smite_grace') {
          // Angelic harp cascade!
          this.beepAt(1318.5, 0.14, 'sine', 0.048, undefined, 0.22, spatial);
          this.beepAt(1568, 0.2, 'sine', 0.048, undefined, 0.28, spatial);
        }
        return;
      }

      case 'paladin_divine_aegis': {
        // Lv.30 GRAND: Cathedral organ chord + unfurling seraph wing air-rush + high angel chime!
        this.noiseBurstAt(0.26, 'bandpass', 820, 0.9, 0.065, 0, spatial, 2100);
        this.beepAt(130.8, 0.44, 'triangle', 0.072, undefined, 0.03, spatial);
        this.beepAt(196, 0.42, 'triangle', 0.062, undefined, 0.05, spatial);
        this.beepAt(261.6, 0.42, 'sine', 0.06, undefined, 0.07, spatial);
        this.beepAt(329.6, 0.4, 'sine', 0.055, undefined, 0.09, spatial);
        this.beepAt(1046.5, 0.32, 'sine', 0.052, 1568, 0.14, spatial);
        if (mutatorId === 'pld_mut_aegis_bastion') {
          this.beepAt(98, 0.46, 'sawtooth', 0.052, 65.4, 0.06, spatial);
        } else if (mutatorId === 'pld_mut_aegis_wrath') {
          this.noiseBurstAt(0.18, 'highpass', 2200, 1.2, 0.07, 0.12, spatial, 900);
          this.beepAt(880, 0.2, 'sawtooth', 0.058, 293.7, 0.12, spatial);
        }
        return;
      }

      case 'paladin_aegis_consecration': {
        // Lv.34 RADIANT: Crystalline glass-harp sunburst cascading skyward!
        const notes = [659.3, 880, 1174.7, 1568, 2093];
        notes.forEach((f, idx) => {
          this.beepAt(f, idx === notes.length - 1 ? 0.34 : 0.13, 'sine', 0.055, undefined, idx * 0.045, spatial);
        });
        this.noiseBurstAt(0.2, 'highpass', 2600, 1.0, 0.048, 0.04, spatial, 4400);
        if (mutatorId === 'pld_mut_purify_radiance') {
          this.beepAt(1318.5, 0.36, 'triangle', 0.048, 1760, 0.16, spatial);
        } else if (mutatorId === 'pld_mut_purify_rebuke') {
          // Booming radiant knockback blast!
          this.beepAt(165, 0.24, 'sawtooth', 0.08, 48, 0.11, spatial);
          this.noiseBurstAt(0.2, 'bandpass', 1350, 0.9, 0.075, 0.11, spatial, 380);
        }
        return;
      }

      case 'berserker_bloodlust': {
        // Lv.30 SAVAGE: Primal sub-bass rumble erupting into a fiery berserker rage roar!
        this.beepAt(84, 0.18, 'triangle', 0.085, 52, 0, spatial);
        this.beepAt(146.8, 0.28, 'sawtooth', 0.072, 233, 0.07, spatial);
        this.beepAt(110, 0.32, 'sawtooth', 0.068, 73.4, 0.14, spatial);
        this.noiseBurstAt(0.3, 'bandpass', 640, 0.9, 0.08, 0.08, spatial, 1450);
        if (mutatorId === 'bsk_mut_bloodlust_fury') {
          // Crackling scarlet rage-lightning!
          this.beepAt(1380, 0.16, 'sawtooth', 0.052, 480, 0.12, spatial);
          this.noiseBurstAt(0.16, 'highpass', 2100, 1.4, 0.06, 0.14, spatial, 950);
        } else if (mutatorId === 'bsk_mut_bloodlust_siphon') {
          // Blood-surge inward siphon hum
          this.beepAt(293.7, 0.26, 'sine', 0.055, 440, 0.12, spatial);
        }
        return;
      }

      case 'berserker_whirlwind': {
        // Lv.30 LETHAL: Roaring 3-beat jagged sawblade cyclone!
        for (let b = 0; b < 3; b++) {
          const d = b * 0.125;
          this.noiseBurstAt(0.13, 'bandpass', 980 + b * 240, 1.0, 0.078, d, spatial, 2100);
          this.beepAt(this.jitter(175 + b * 28), 0.12, 'sawtooth', 0.068, 118, d, spatial);
        }
        if (mutatorId === 'bsk_mut_whirl_vortex') {
          this.noiseBurstAt(0.36, 'lowpass', 480, 1.2, 0.085, 0.02, spatial, 220);
        } else if (mutatorId === 'bsk_mut_whirl_reave') {
          this.beepAt(523.3, 0.18, 'triangle', 0.048, 349.2, 0.14, spatial);
          this.beepAt(698.5, 0.18, 'sine', 0.045, 440, 0.24, spatial);
        }
        return;
      }

      case 'berserker_crimson_rend': {
        // Lv.34 VISCERAL: Heavy metallic heave -> BRUTAL serrated ground-tearing RIP + bass crunch!
        // Zero resemblance to Aegis Strike's noble golden chime!
        this.beepAt(156, 0.11, 'triangle', 0.065, 215, 0, spatial);
        this.noiseBurstAt(0.08, 'bandpass', 720, 1.3, 0.055, 0, spatial, 1150);
        // Serrated crimson rip
        this.beepAt(260, 0.22, 'sawtooth', 0.082, 58, 0.095, spatial);
        this.beepAt(130, 0.24, 'square', 0.062, 46, 0.1, spatial);
        this.noiseBurstAt(0.22, 'bandpass', 1650, 0.85, 0.085, 0.095, spatial, 420);
        if (mutatorId === 'bsk_mut_rend_artery') {
          // Double-barbed arterial tear sting!
          this.noiseBurstAt(0.15, 'highpass', 1800, 1.1, 0.07, 0.16, spatial, 680);
          this.beepAt(392, 0.15, 'sawtooth', 0.058, 110, 0.16, spatial);
        } else if (mutatorId === 'bsk_mut_rend_siphon') {
          // Crimson-violet soul-scythe harvest hum
          this.beepAt(440, 0.24, 'triangle', 0.055, 293.7, 0.14, spatial);
          this.beepAt(659.3, 0.18, 'sine', 0.045, 392, 0.18, spatial);
        }
        return;
      }

      case 'beginner_wild_swing': {
        if (mutatorId === 'bg_mut_bash_crushing') {
          // Heavy comical BONK gong!
          this.beepAt(330, 0.09, 'triangle', 0.075, 165, 0, spatial);
          this.beepAt(140, 0.22, 'square', 0.08, 64, 0.06, spatial);
          this.noiseBurstAt(0.11, 'lowpass', 700, 1.0, 0.065, 0.06, spatial, 220);
        } else if (mutatorId === 'bg_mut_bash_wide') {
          this.noiseBurstAt(0.15, 'bandpass', 1100, 1.2, 0.06, 0, spatial, 2100);
          this.beepAt(310, 0.14, 'triangle', 0.065, 490, 0.02, spatial);
        } else {
          this.noiseBurstAt(0.09, 'lowpass', 900, 1.0, 0.055, 0, spatial, 420);
          this.beepAt(260, 0.1, 'triangle', 0.065, 130, 0.01, spatial);
        }
        return;
      }

      case 'beginner_pebble_toss': {
        this.beepAt(480, 0.07, 'triangle', 0.055, 860, 0, spatial);
        this.noiseBurstAt(0.06, 'bandpass', 1800, 1.8, 0.04, 0.01, spatial, 950);
        return;
      }

      case 'beginner_quick_patch':
      case 'ranger_natures_mend': {
        this.beepAt(440, 0.1, 'sine', 0.052, 587.3, 0, spatial);
        this.beepAt(659.3, 0.14, 'triangle', 0.052, 880, 0.07, spatial);
        return;
      }

      case 'ranger_piercing_shot': {
        this.noiseBurstAt(0.09, 'highpass', 2200, 1.4, 0.055, 0, spatial, 3800);
        this.beepAt(this.jitter(680), 0.11, 'triangle', 0.065, 290, 0, spatial);
        return;
      }

      case 'sniper_deadeye_shot': {
        // Lv.30 PRECISION: Taut draw snap -> supersonic steel crack + crystalline bullseye overtone
        this.beepAt(this.jitter(392, 0.025), 0.055, 'triangle', 0.05, 587.3, 0, spatial);
        this.noiseBurstAt(0.11, 'highpass', 2800, 1.8, 0.072, 0.04, spatial, 5400);
        this.beepAt(this.jitter(920, 0.025), 0.12, 'sawtooth', 0.058, 220, 0.04, spatial);
        this.beepAt(1760, 0.16, 'sine', 0.048, 1318.5, 0.065, spatial);
        return;
      }

      case 'sniper_marked_barrage': {
        // Lv.34 VOLLEY: Lock-on telemetry chime -> 4 rapid whistling precision bolts
        this.beepAt(1568, 0.07, 'sine', 0.052, 2093, 0, spatial);
        for (let i = 0; i < 4; i++) {
          const d = 0.055 + i * 0.05;
          this.noiseBurstAt(0.05, 'highpass', 2500 + i * 260, 1.6, 0.046, d, spatial, 4200);
          this.beepAt(this.jitter(820 + i * 110, 0.03), 0.06, 'triangle', 0.052, 340, d, spatial);
        }
        return;
      }

      case 'sniper_eagle_eye': {
        // Sharp hawk-cry focus sweep + golden harmonic lock chord
        this.beepAt(1046.5, 0.11, 'sine', 0.048, 1568, 0, spatial);
        this.beepAt(784, 0.16, 'triangle', 0.05, 1174.7, 0.055, spatial);
        this.beepAt(1568, 0.22, 'sine', 0.042, undefined, 0.1, spatial);
        return;
      }

      case 'ranger_volley':
      case 'ranger_thorn_rain': {
        for (let i = 0; i < 3; i++) {
          this.beepAt(this.jitter(620 + i * 90), 0.065, 'triangle', 0.05, 310, i * 0.045, spatial);
          this.noiseBurstAt(0.05, 'bandpass', 2100, 1.5, 0.038, i * 0.045, spatial, 1200);
        }
        return;
      }

      case 'warden_venom_barrage': {
        // Lv.30 TOXIC: 3 swift venom-fletched shafts + emerald acid-mist hiss
        for (let i = 0; i < 3; i++) {
          const d = i * 0.048;
          this.beepAt(this.jitter(540 + i * 80, 0.03), 0.06, 'triangle', 0.052, 260, d, spatial);
          this.noiseBurstAt(0.06, 'bandpass', 2600 + i * 250, 2.0, 0.044, d, spatial, 1500);
        }
        this.noiseBurstAt(0.16, 'highpass', 3200, 1.3, 0.042, 0.08, spatial, 1800);
        return;
      }

      case 'warden_shadow_veil': {
        // Lv.30 STEALTH: Soft velvet shadow cloak rush + hushed obsidian fifth
        this.noiseBurstAt(0.18, 'bandpass', 960, 1.1, 0.055, 0, spatial, 420);
        this.beepAt(293.7, 0.16, 'sine', 0.046, 220, 0.02, spatial);
        this.beepAt(440, 0.18, 'triangle', 0.036, 329.6, 0.06, spatial);
        return;
      }

      case 'warden_eclipse_snare': {
        // Lv.34 BIND: Razor bramble whip -> resonant twilight snare snap + rooted bass thump
        this.noiseBurstAt(0.1, 'bandpass', 1750, 1.4, 0.056, 0, spatial, 780);
        this.beepAt(659.3, 0.09, 'triangle', 0.058, 392, 0.03, spatial);
        this.beepAt(146.8, 0.18, 'triangle', 0.068, 73.4, 0.075, spatial);
        this.beepAt(880, 0.16, 'sine', 0.044, 659.3, 0.09, spatial);
        return;
      }

      case 'ranger_shadowstep':
      case 'ranger_wind_haste': {
        this.noiseBurstAt(0.14, 'bandpass', 1400, 1.2, 0.048, 0, spatial, 2600);
        this.beepAt(523.3, 0.11, 'sine', 0.055, 784, 0, spatial);
        this.beepAt(1046.5, 0.16, 'triangle', 0.048, 1318.5, 0.06, spatial);
        return;
      }

      case 'wizard_frost_nova': {
        this.noiseBurstAt(0.16, 'highpass', 2600, 1.5, 0.055, 0, spatial, 4600);
        this.beepAt(1174.7, 0.12, 'sine', 0.055, 1760, 0, spatial);
        this.beepAt(1568, 0.18, 'triangle', 0.052, 880, 0.05, spatial);
        return;
      }

      case 'cryo_glacial_blizzard': {
        // Lv.30 GLACIAL: Sweeping frost gale + cascading crystal chime triad + ice-shelf crack
        this.noiseBurstAt(0.28, 'bandpass', 2400, 1.2, 0.062, 0, spatial, 4800);
        this.beepAt(1046.5, 0.12, 'sine', 0.048, 1568, 0, spatial);
        this.beepAt(1318.5, 0.13, 'triangle', 0.048, 1975.5, 0.06, spatial);
        this.beepAt(1568, 0.2, 'sine', 0.05, 2093, 0.12, spatial);
        this.beepAt(165, 0.16, 'triangle', 0.055, 82, 0.08, spatial);
        return;
      }

      case 'cryo_shatter_lance': {
        // Lv.34 SHATTER: High-velocity crystalline spear whistle -> razor diamond shatter ring
        this.noiseBurstAt(0.09, 'highpass', 3000, 1.7, 0.058, 0, spatial, 5800);
        this.beepAt(this.jitter(1480, 0.025), 0.1, 'triangle', 0.058, 2217.5, 0, spatial);
        this.noiseBurstAt(0.11, 'highpass', 4200, 2.0, 0.06, 0.075, spatial, 2200);
        this.beepAt(2093, 0.16, 'sine', 0.05, 1174.7, 0.08, spatial);
        return;
      }

      case 'cryo_frost_armor': {
        // Lv.30 WARD: Solidifying frosted crystal chord + crisp glacial shield seal
        this.beepAt(784, 0.15, 'sine', 0.048, undefined, 0, spatial);
        this.beepAt(1174.7, 0.18, 'triangle', 0.046, undefined, 0.05, spatial);
        this.beepAt(1568, 0.24, 'sine', 0.044, undefined, 0.1, spatial);
        this.noiseBurstAt(0.11, 'highpass', 3400, 1.8, 0.04, 0.04, spatial, 5200);
        return;
      }

      case 'pyro_inferno_meteor': {
        // Lv.30 CATACLYSM: Descending sky-shriek -> seismic magma slam + crackling cinder roar
        this.beepAt(980, 0.12, 'sawtooth', 0.042, 220, 0, spatial);
        this.noiseBurstAt(0.12, 'bandpass', 1900, 1.2, 0.052, 0, spatial, 620);
        this.beepAt(128, 0.28, 'sawtooth', 0.084, 42, 0.1, spatial);
        this.beepAt(256, 0.22, 'triangle', 0.064, 88, 0.11, spatial);
        this.noiseBurstAt(0.28, 'lowpass', 780, 0.85, 0.082, 0.1, spatial, 210);
        return;
      }

      case 'pyro_cinder_nova': {
        // Lv.34 DETONATION: Explosive solar flare burst + scorching harmonic ember shimmer
        this.beepAt(220, 0.18, 'sawtooth', 0.072, 73.4, 0, spatial);
        this.noiseBurstAt(0.22, 'bandpass', 1350, 0.9, 0.075, 0.015, spatial, 360);
        this.beepAt(587.3, 0.15, 'triangle', 0.052, 392, 0.04, spatial);
        this.noiseBurstAt(0.14, 'highpass', 2600, 1.3, 0.048, 0.08, spatial, 1400);
        return;
      }

      case 'pyro_flame_aura': {
        // Lv.30 IGNITE: Hearth-torch ignition whoosh + warm golden solar resonance
        this.noiseBurstAt(0.2, 'bandpass', 760, 0.95, 0.062, 0, spatial, 1650);
        this.beepAt(293.7, 0.18, 'triangle', 0.052, 440, 0.02, spatial);
        this.beepAt(440, 0.22, 'sine', 0.048, 587.3, 0.08, spatial);
        return;
      }

      case 'wizard_starfall':
      case 'wizard_arcane_bolt':
      case 'wizard_mana_barrier':
      case 'wizard_arcane_brilliance':
      case 'wizard_mana_well': {
        this.beepAt(523.3, 0.12, 'sine', 0.058, 1046.5, 0, spatial);
        this.beepAt(784, 0.16, 'triangle', 0.052, 1318.5, 0.045, spatial);
        this.noiseBurstAt(0.12, 'highpass', 2200, 1.2, 0.036, 0.02, spatial, 3600);
        return;
      }

      default:
        this.playSpell();
    }
  }

  playRuneAttune(spatial?: SpatialCoords): void {
    if (!this.canPlay('rune', 80)) return;
    this.beepAt(440, 0.11, 'sine', 0.055, 659.3, 0, spatial);
    this.beepAt(659.3, 0.13, 'triangle', 0.055, 880, 0.07, spatial);
    this.beepAt(1046.5, 0.2, 'sine', 0.05, 1318.5, 0.14, spatial);
  }

  /**
   * Warm MapleStory-inspired wooden/parchment open chime for floating RPG panels, the menu dock, and the world map.
   */
  playMenuOpen(kind: 'window' | 'dock' | 'map' = 'window'): void {
    if (!this.canPlay('menu_open', 85)) return;
    if (kind === 'map') {
      // Soft parchment map unfurl + warm inviting fifth
      this.noiseBurstAt(0.085, 'bandpass', 1550, 1.0, 0.028, 0, undefined, 720);
      this.beepAt(this.jitter(329.63, 0.02), 0.065, 'triangle', 0.036, 440, 0);
      this.beepAt(this.jitter(493.88, 0.02), 0.095, 'sine', 0.034, 659.25, 0.038);
      return;
    }
    if (kind === 'dock') {
      // Brisk cozy satchel-dock pop
      this.noiseBurstAt(0.038, 'bandpass', 1900, 1.3, 0.02, 0, undefined, 1100);
      this.beepAt(this.jitter(440, 0.02), 0.048, 'triangle', 0.038, 587.33, 0);
      this.beepAt(this.jitter(659.25, 0.02), 0.072, 'sine', 0.032, 880, 0.032);
      return;
    }
    // Crisp wooden-scroll RPG window unfurl
    this.noiseBurstAt(0.046, 'bandpass', 1750, 1.25, 0.022, 0, undefined, 980);
    this.beepAt(this.jitter(392, 0.02), 0.052, 'triangle', 0.04, 523.25, 0);
    this.beepAt(this.jitter(587.33, 0.02), 0.078, 'sine', 0.034, 783.99, 0.034);
  }

  /**
   * Warm descending wooden latch shut when closing a floating RPG window or collapsing the menu dock.
   */
  playMenuClose(kind: 'window' | 'dock' = 'window'): void {
    if (!this.canPlay('menu_close', 85)) return;
    const base = kind === 'dock' ? 523.25 : 493.88;
    this.noiseBurstAt(0.034, 'lowpass', 920, 0.9, 0.018, 0, undefined, 420);
    this.beepAt(this.jitter(base, 0.02), 0.045, 'triangle', 0.036, base * 0.75, 0);
    this.beepAt(this.jitter(base * 0.67, 0.02), 0.062, 'sine', 0.03, base * 0.5, 0.028);
  }

  /**
   * Crisp wooden-marimba tab tick when switching sub-tabs inside RPG windows or the login screen.
   */
  playUiTab(): void {
    if (!this.canPlay('ui_tab', 45)) return;
    const root = this.jitter(659.25, 0.025);
    this.beepAt(root, 0.032, 'triangle', 0.034, root * 1.28, 0);
    this.beepAt(root * 2.0, 0.028, 'sine', 0.014, undefined, 0.008);
  }

  /**
   * Subtle tactile UI button click ('soft' general tap, 'confirm' action, 'cancel' back/dismiss).
   */
  playUiClick(variant: 'soft' | 'confirm' | 'cancel' = 'soft'): void {
    if (variant === 'confirm') {
      if (!this.canPlay('ui_click_confirm', 55)) return;
      this.beepAt(this.jitter(523.25, 0.02), 0.046, 'triangle', 0.04, 659.25, 0);
      this.beepAt(this.jitter(783.99, 0.02), 0.075, 'sine', 0.036, 1046.5, 0.036);
      return;
    }
    if (variant === 'cancel') {
      if (!this.canPlay('ui_click_cancel', 45)) return;
      this.beepAt(this.jitter(392, 0.02), 0.04, 'triangle', 0.034, 293.66, 0);
      return;
    }
    if (!this.canPlay('ui_click_soft', 38)) return;
    const root = this.jitter(540, 0.03);
    this.beepAt(root, 0.024, 'triangle', 0.028, root * 1.18, 0);
    this.beepAt(root * 2.0, 0.018, 'sine', 0.011, undefined, 0.004);
  }

  /**
   * Musical MapleStory-style spotlight chime when selecting or toggling characters on the roster hill.
   */
  playCharSelect(slotIndex = 0): void {
    if (!this.canPlay('char_select', 60)) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880];
    const root = scale[Math.abs(Math.floor(slotIndex)) % scale.length];
    this.beepAt(root, 0.075, 'triangle', 0.044, root * 1.03, 0);
    this.beepAt(root * 1.5, 0.11, 'sine', 0.034, undefined, 0.032);
    this.beepAt(root * 2.0, 0.12, 'sine', 0.02, undefined, 0.048);
  }

  /**
   * Uplifting sparkling harp/celesta "Enter Realm" chord as your chosen hero steps into Valenhold.
   */
  playEnterWorld(): void {
    if (!this.canPlay('enter_world', 300)) return;
    const chord = [293.66, 369.99, 440, 587.33, 739.99, 1174.66];
    chord.forEach((freq, idx) => {
      const delay = idx * 0.042;
      const dur = idx >= chord.length - 2 ? 0.34 : 0.16;
      this.beepAt(freq, dur, idx < 3 ? 'triangle' : 'sine', idx === chord.length - 1 ? 0.036 : 0.05, undefined, delay);
    });
  }
}

export const audio = new RetroAudio();
