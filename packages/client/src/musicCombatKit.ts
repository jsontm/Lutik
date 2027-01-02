/**
 * Studio-Sampled Orchestral Combat-Layer One-Shot Bank for Lutik.
 *
 * Streams and caches 7 ultra-compact MuseScore_General_Full.sf3 studio samples
 * (pizzicato, timpani, French horn, concert snare, brushed cymbal, shaker, ride —
 * ~75 KB total) so the adaptive Dynamic Combat & Boss Layer (`musicCombatLayer.ts`)
 * blends seamlessly into Lutik's Studio Orchestra OST with identical acoustic timbre.
 * Strictly enforces `loop = false` on every one-shot node and falls back gracefully
 * to live `OrchestralSynth` whenever offline or before decode completes.
 */

import { COMBAT_KIT_MANIFEST, type CombatKitSampleId } from './musicCombatKitManifest.js';
import type { TrackBus } from './musicSynth.js';

export { COMBAT_KIT_MANIFEST, type CombatKitSampleId };

const ALL_COMBAT_KIT_IDS = Object.keys(COMBAT_KIT_MANIFEST) as CombatKitSampleId[];

export class StudioCombatKit {
  private ctx: AudioContext | null = null;
  private cache = new Map<CombatKitSampleId, AudioBuffer>();
  private inflight = new Map<CombatKitSampleId, Promise<AudioBuffer | null>>();
  private failed = new Set<CombatKitSampleId>();

  private bindContext(ctx: AudioContext): void {
    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.cache.clear();
      this.inflight.clear();
      this.failed.clear();
    }
  }

  public isAvailable(ctx: AudioContext): boolean {
    return typeof fetch === 'function' && typeof ctx.decodeAudioData === 'function';
  }

  public getLoadedCount(ctx?: AudioContext | null): number {
    if (ctx && this.ctx !== ctx) return 0;
    return this.cache.size;
  }

  public resetFailures(): void {
    this.failed.clear();
  }

  /**
   * Lazily warms all 7 compact studio orchestral combat one-shots (~75 KB total).
   */
  public preload(ctx: AudioContext): void {
    this.bindContext(ctx);
    if (!this.isAvailable(ctx)) return;
    for (const id of ALL_COMBAT_KIT_IDS) {
      void this.fetchSample(ctx, id);
    }
  }

  private fetchSample(ctx: AudioContext, id: CombatKitSampleId): Promise<AudioBuffer | null> {
    this.bindContext(ctx);
    const cached = this.cache.get(id);
    if (cached) return Promise.resolve(cached);
    if (this.failed.has(id) || !this.isAvailable(ctx)) return Promise.resolve(null);
    const existing = this.inflight.get(id);
    if (existing) return existing;

    const entry = COMBAT_KIT_MANIFEST[id];
    if (!entry) return Promise.resolve(null);

    let reqPromise: Promise<Response>;
    try {
      reqPromise = fetch(entry.url);
    } catch {
      this.failed.add(id);
      return Promise.resolve(null);
    }

    const job = reqPromise
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const ct = res.headers?.get?.('content-type') ?? '';
        if (ct.includes('text/html')) throw new Error('HTML fallback for combat kit sample');
        return res.arrayBuffer();
      })
      .then((raw) => {
        if (this.ctx !== ctx) return null;
        return ctx.decodeAudioData(raw.slice(0));
      })
      .then((decoded) => {
        if (decoded && this.ctx === ctx) {
          this.cache.set(id, decoded);
          return decoded;
        }
        return null;
      })
      .catch(() => {
        this.failed.add(id);
        return null;
      })
      .finally(() => {
        this.inflight.delete(id);
      });

    this.inflight.set(id, job);
    return job;
  }

  /**
   * Schedules a single studio orchestral one-shot onto `bus.dry` with optional pitch shifting,
   * note duration taper, and stereo placement. Returns `true` if played from the studio kit,
   * or `false` so the caller can fall back immediately to `OrchestralSynth`.
   */
  public triggerSample(
    ctx: AudioContext,
    bus: TrackBus,
    id: CombatKitSampleId,
    when: number,
    velocity: number,
    opts?: { midi?: number; durSec?: number; pan?: number }
  ): boolean {
    this.bindContext(ctx);
    const buf = this.cache.get(id);
    if (!buf) return false;
    const entry = COMBAT_KIT_MANIFEST[id];
    if (!entry) return false;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = false;

    const rate =
      opts?.midi !== undefined && Number.isFinite(opts.midi)
        ? Math.max(0.5, Math.min(2.0, Math.pow(2, (opts.midi - entry.baseMidi) / 12)))
        : 1.0;
    if (src.playbackRate && rate !== 1) {
      src.playbackRate.value = rate;
    }

    const g = ctx.createGain();
    const peakGain = Math.max(0.01, Math.min(1.0, velocity * 1.15));
    const maxPlayDur = Math.max(0.08, (buf.duration || entry.durationSec) / rate);
    const desiredDur = opts?.durSec ? Math.min(maxPlayDur, Math.max(0.08, opts.durSec)) : maxPlayDur;
    const releaseDur = Math.min(0.18, desiredDur * 0.35);
    const releaseStart = Math.max(when + 0.01, when + desiredDur - releaseDur);

    g.gain.setValueAtTime(peakGain, when);
    if (opts?.durSec && desiredDur < maxPlayDur - 0.03) {
      g.gain.setValueAtTime(peakGain, releaseStart);
      g.gain.linearRampToValueAtTime(0.0001, when + desiredDur);
    }

    let outNode: AudioNode = g;
    if (
      opts?.pan !== undefined &&
      Math.abs(opts.pan) > 0.02 &&
      typeof ctx.createStereoPanner === 'function'
    ) {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, opts.pan)), when);
      g.connect(panner);
      outNode = panner;
    }

    src.connect(g);
    outNode.connect(bus.dry);

    try {
      src.onended = () => {
        try {
          src.disconnect();
          g.disconnect();
          if (outNode !== g) outNode.disconnect();
        } catch {
          // Already disconnected
        }
      };
    } catch {
      // Mock BufferSourceNode without onended
    }

    src.start(when);
    if (opts?.durSec && desiredDur < maxPlayDur - 0.03) {
      try {
        src.stop(when + desiredDur + 0.03);
      } catch {
        // Ignore stop on mock nodes
      }
    }
    return true;
  }
}
