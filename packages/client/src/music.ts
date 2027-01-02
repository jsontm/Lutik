/**
 * Procedural chamber-orchestral OST & zone soundtrack coordinator for Lutik.
 *
 * Drives 18 multi-section original compositions via the shared Web Audio context
 * (`audioContext.ts`) and `OrchestralSynth` (`musicSynth.ts`), with smooth zone
 * crossfading, tempo-synced stereo echo, concert hall reverb, musical swing &
 * humanization, cozy indoor acoustic filtering, and iOS/mobile lifecycle recovery.
 */

import { isBuildingInteriorZone } from '@lutik/shared';
import {
  getSharedAudioContext,
  onSharedAudioRunning,
  onSharedAudioStateChange,
  unlockSharedAudioContext
} from './audioContext.js';
import {
  OrchestralSynth,
  type MusicTrackId,
  type MusicTrackMeta,
  type OrchestralMasterGraph,
  type TrackBus,
  type TrackComposition
} from './musicSynth.js';
import { TRACKS } from './musicTracks.js';

export type { MusicTrackId, MusicTrackMeta, TrackComposition };
export { TRACKS };

const MUSIC_ENABLED_KEY = 'lutik_music_enabled';
const MUSIC_VOLUME_KEY = 'lutik_music_volume';

export function resolveZoneTrackId(zoneId: string | null | undefined): MusicTrackId {
  if (!zoneId || zoneId === 'lobby') return 'lobby';
  const z = zoneId.toLowerCase();
  if (z.startsWith('tutorial_')) {
    return 'starfall_dawn';
  }
  if (
    z === 'valenhold' ||
    z.startsWith('valenhold_') ||
    z.startsWith('guild_hall_') ||
    z.includes('town') ||
    z.includes('haven')
  ) {
    return 'valenhold';
  }
  if (z.startsWith('trial_') || z.includes('arena')) {
    return 'trial_arena';
  }
  if (z.includes('belfry')) {
    return 'belfry';
  }
  if (
    z === 'briarwood_thicket' ||
    z === 'briarwood_chapel_grounds' ||
    z === 'blightwood_outskirts' ||
    z === 'blightwood_glade' ||
    z === 'goblin_outpost' ||
    z.includes('briar') ||
    z.includes('blight') ||
    z.includes('outpost')
  ) {
    return 'briarwood';
  }
  if (z === 'meadows_quarry' || z.includes('quarry')) {
    return 'ironpeak';
  }
  if (
    z === 'meadows' ||
    z === 'sunbrook_crossing' ||
    z.includes('meadow') ||
    z.includes('plain') ||
    z.includes('sunbrook')
  ) {
    return 'meadows';
  }
  if (z === 'mirrorlake' || z.includes('lake') || z.includes('river') || z.includes('shore')) {
    return 'mirrorlake';
  }
  if (
    z === 'starlight_cove' ||
    z === 'starlight_shoals' ||
    z.includes('cove') ||
    z.includes('shoal') ||
    z.includes('ocean') ||
    z.includes('sea')
  ) {
    return 'starlight_cove';
  }
  if (
    z === 'whisperwood' ||
    z === 'highland_watch' ||
    z.includes('wood') ||
    z.includes('forest') ||
    z.includes('grove') ||
    z.includes('highland')
  ) {
    return 'whisperwood';
  }
  if (
    z === 'frostpeak_summit' ||
    z === 'glacier_ridge' ||
    z.includes('frost') ||
    z.includes('snow') ||
    z.includes('glacier') ||
    z.includes('summit')
  ) {
    return 'frostpeak';
  }
  if (
    z === 'sunscorched_dunes' ||
    z === 'mirage_canyon' ||
    z.includes('desert') ||
    z.includes('sand') ||
    z.includes('dune') ||
    z.includes('mirage') ||
    z.includes('oasis')
  ) {
    return 'desert';
  }
  if (z === 'ironpeak' || z === 'ironpeak_depths' || z.includes('peak') || z.includes('mine') || z.includes('mountain')) {
    return 'ironpeak';
  }
  if (z === 'ruins' || z === 'ashen_citadel') {
    return 'ruins';
  }
  if (
    z === 'obsidian_caldera' ||
    z === 'caldera_core' ||
    z.includes('caldera') ||
    z.includes('crucible') ||
    z.includes('ash')
  ) {
    return 'caldera';
  }
  if (z === 'lair_prospector_shaft') return 'ironpeak';
  if (z === 'lair_whisper_hollow') return 'whisperwood';
  if (z === 'lair_spider_hollow' || z === 'lair_blight_burrow') return 'briarwood';
  if (z.startsWith('lair_')) return 'dungeon';
  if (z === 'sunken_catacombs' || z.includes('sunken')) return 'sunken_sanctum';
  if (z.startsWith('rift') || z.includes('rift')) return 'rift';
  if (
    z.startsWith('pq') ||
    z.includes('crypt') ||
    z.includes('vault') ||
    z.includes('catacomb') ||
    z.includes('dungeon')
  ) {
    return 'dungeon';
  }
  return 'meadows';
}

/** Deterministic subtle humanization hash in [-1, 1] so ensembles breathe organically without clock drift */
function humanHash(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

class ZoneMusicEngine {
  private ctx: AudioContext | null = null;
  private synth: OrchestralSynth | null = null;
  private master: OrchestralMasterGraph | null = null;
  private trackBus: TrackBus | null = null;

  private schedulerTimer: number | null = null;
  private zoneTrackId: MusicTrackId = 'lobby';
  private previewTrackId: MusicTrackId | null = null;
  private currentTrackId: MusicTrackId = 'lobby';
  private interiorAcoustics = false;
  private nextLoopStartTime = 0;
  private scheduledUntilBeat = 0;
  private loopCount = 0;
  private isPlaying = false;
  private pageHidden = false;

  public enabled = true;
  public volume = 0.58;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedEnabled = window.localStorage.getItem(MUSIC_ENABLED_KEY);
        if (savedEnabled === '0' || savedEnabled === 'false') {
          this.enabled = false;
        }
        const savedVol = window.localStorage.getItem(MUSIC_VOLUME_KEY);
        if (savedVol !== null) {
          const parsed = Number(savedVol);
          if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
            this.volume = parsed;
          }
        }
      } catch {
        // Ignore storage errors in restricted contexts
      }

      this.pageHidden = typeof document !== 'undefined' && document.hidden;

      // Wake up automatically the instant the shared AudioContext unlocks (whether from
      // capture-phase touch/click/key gestures OR from any SFX firing first).
      onSharedAudioRunning(() => {
        if (this.enabled && !this.pageHidden && !this.isPlaying) {
          this.startTrack(this.currentTrackId, 0.55);
        }
      });

      // Handle external browser / iOS Safari 'interrupted' or 'suspended' transitions cleanly
      // so playback restarts fresh when the context returns to 'running'.
      onSharedAudioStateChange((st) => {
        if (st !== 'running' && this.isPlaying) {
          this.stopPlayback(0);
        }
      });

      document.addEventListener('visibilitychange', () => {
        this.pageHidden = document.hidden;
        if (this.pageHidden) {
          this.suspendQuietly();
        } else {
          this.tryResumeAndPlay();
        }
      });
    }
  }

  public getCurrentTrack(): MusicTrackMeta {
    const t = TRACKS[this.currentTrackId];
    return { id: t.id, title: t.title, vibe: t.vibe };
  }

  public getTrackCatalog(): MusicTrackMeta[] {
    return (Object.values(TRACKS) as TrackComposition[]).map((t) => ({
      id: t.id,
      title: t.title,
      vibe: t.vibe
    }));
  }

  public getPreviewTrackId(): MusicTrackId | null {
    return this.previewTrackId;
  }

  public previewTrack(trackId: MusicTrackId | null): MusicTrackMeta {
    const nextPreview = trackId && TRACKS[trackId] ? trackId : null;
    this.previewTrackId = nextPreview;
    const nextId = nextPreview ?? this.zoneTrackId;
    const changed = nextId !== this.currentTrackId;
    this.currentTrackId = nextId;

    if (nextPreview && !this.enabled) {
      this.setEnabled(true);
    }

    if (changed && this.isPlaying) {
      this.crossfadeTo(nextId);
    } else if (!this.isPlaying && this.enabled && !this.pageHidden) {
      this.tryResumeAndPlay();
    }
    return this.getCurrentTrack();
  }

  public isInteriorAcousticsActive(): boolean {
    return this.interiorAcoustics;
  }

  public getDebugState(): {
    enabled: boolean;
    volume: number;
    isPlaying: boolean;
    trackId: MusicTrackId;
    previewTrackId: MusicTrackId | null;
    interiorAcoustics: boolean;
    ctxState: string;
    currentTime: number;
    engineVersion: string;
    activeVoices: number;
    physicalSampling: boolean;
  } {
    return {
      enabled: this.enabled,
      volume: this.volume,
      isPlaying: this.isPlaying,
      trackId: this.currentTrackId,
      previewTrackId: this.previewTrackId,
      interiorAcoustics: this.interiorAcoustics,
      ctxState: this.ctx?.state ?? 'uninitialized',
      currentTime: this.ctx ? Number(this.ctx.currentTime.toFixed(3)) : 0,
      engineVersion: 'orchestral-v2',
      activeVoices: this.synth?.getActiveVoiceCount() ?? 0,
      physicalSampling: this.synth?.isPhysicalSamplingActive() ?? false
    };
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    try {
      window.localStorage.setItem(MUSIC_ENABLED_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    if (!next) {
      this.stopPlayback(0.35);
    } else {
      this.tryResumeAndPlay();
    }
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 0.58));
    try {
      window.localStorage.setItem(MUSIC_VOLUME_KEY, this.volume.toFixed(2));
    } catch {
      // Ignore storage errors
    }
    this.applyAcousticsRamp(0.08);
    if (this.enabled && !this.pageHidden && !this.isPlaying) {
      this.tryResumeAndPlay();
    }
  }

  public setInteriorAcoustics(isInterior: boolean): void {
    const next = Boolean(isInterior);
    if (this.interiorAcoustics === next) return;
    this.interiorAcoustics = next;
    this.applyAcousticsRamp(0.35);
  }

  private applyAcousticsRamp(durationSec: number): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const dur = Math.max(0.02, durationSec);

    const targetFreq = this.interiorAcoustics ? 2150 : 11800;
    const currentFreq = Math.max(200, this.master.warmFilter.frequency.value || targetFreq);
    this.master.warmFilter.frequency.cancelScheduledValues(now);
    this.master.warmFilter.frequency.setValueAtTime(currentFreq, now);
    this.master.warmFilter.frequency.exponentialRampToValueAtTime(targetFreq, now + dur);

    const targetGain = this.effectiveGain();
    this.master.masterGain.gain.cancelScheduledValues(now);
    this.master.masterGain.gain.setValueAtTime(Math.max(0.0001, this.master.masterGain.gain.value), now);
    this.master.masterGain.gain.linearRampToValueAtTime(targetGain, now + dur);
  }

  public setZone(zoneId: string | null | undefined, isInterior?: boolean): MusicTrackMeta {
    const nextId = resolveZoneTrackId(zoneId);
    this.zoneTrackId = nextId;
    this.previewTrackId = null;
    const changed = nextId !== this.currentTrackId;
    this.currentTrackId = nextId;
    const inferredInterior =
      typeof isInterior === 'boolean' ? isInterior : isBuildingInteriorZone(zoneId);
    this.setInteriorAcoustics(inferredInterior);

    if (changed && this.isPlaying) {
      this.crossfadeTo(nextId);
    } else if (!this.isPlaying && this.enabled && !this.pageHidden) {
      this.tryResumeAndPlay();
    }
    return this.getCurrentTrack();
  }

  private effectiveGain(): number {
    if (!this.enabled || this.pageHidden) return 0.0001;
    const indoorMult = this.interiorAcoustics ? 0.84 : 1;
    return Math.max(0.0001, this.volume * 0.64 * indoorMult);
  }

  private ensureAudioGraph(): AudioContext | null {
    const ctx = getSharedAudioContext();
    if (!ctx) return null;

    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.trackBus = null;
      this.synth = new OrchestralSynth(ctx);
      this.master = this.synth.createMasterGraph(this.effectiveGain(), this.interiorAcoustics);
    }
    return this.ctx;
  }

  private tryResumeAndPlay(): void {
    if (!this.enabled || this.pageHidden) return;
    const ctx = this.ensureAudioGraph();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      unlockSharedAudioContext();
      return;
    }

    if (!this.isPlaying) {
      this.startTrack(this.currentTrackId, 0.6);
    }
  }

  private suspendQuietly(): void {
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.masterGain.gain.cancelScheduledValues(now);
      this.master.masterGain.gain.setValueAtTime(
        Math.max(0.0001, this.master.masterGain.gain.value),
        now
      );
      this.master.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.16);
    }
    this.stopPlayback(0.2);
  }

  private crossfadeTo(nextId: MusicTrackId): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.currentTrackId = nextId;
      this.stopPlayback(0);
      return;
    }
    this.stopPlayback(0.75);
    this.startTrack(nextId, 0.95);
  }

  private disconnectBus(bus: TrackBus): void {
    for (const node of [bus.dry, bus.hall, bus.delay]) {
      try {
        node.disconnect();
      } catch {
        // Already disconnected
      }
    }
  }

  private stopPlayback(fadeSec: number): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    const ctx = this.ctx;
    if (ctx && this.trackBus) {
      const oldBus = this.trackBus;
      this.trackBus = null;
      if (fadeSec <= 0 || ctx.state !== 'running') {
        this.disconnectBus(oldBus);
      } else {
        const now = ctx.currentTime;
        for (const node of [oldBus.dry, oldBus.hall, oldBus.delay]) {
          node.gain.cancelScheduledValues(now);
          node.gain.setValueAtTime(Math.max(0.0001, node.gain.value), now);
          node.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        }
        window.setTimeout(() => {
          this.disconnectBus(oldBus);
        }, Math.ceil((fadeSec + 0.25) * 1000));
      }
    }
  }

  private startTrack(trackId: MusicTrackId, fadeInSec: number): void {
    const ctx = this.ensureAudioGraph();
    if (!ctx || ctx.state !== 'running' || !this.master || !this.synth) {
      return;
    }
    if (this.isPlaying) {
      this.stopPlayback(0.2);
    }

    const track = TRACKS[trackId];
    const now = ctx.currentTime;
    const secPerBeat = 60 / track.bpm;
    const targetMaster = this.effectiveGain();
    const fade = Math.max(0.08, fadeInSec);

    this.master.masterGain.gain.cancelScheduledValues(now);
    this.master.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.master.masterGain.gain.value),
      now
    );
    this.master.masterGain.gain.linearRampToValueAtTime(targetMaster, now + Math.min(0.25, fade));

    this.master.hallWetGain.gain.cancelScheduledValues(now);
    this.master.hallWetGain.gain.setValueAtTime(
      Math.max(0.0001, this.master.hallWetGain.gain.value),
      now
    );
    this.master.hallWetGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, track.reverbMix),
      now + Math.max(0.15, fade)
    );

    this.master.delayWetGain.gain.cancelScheduledValues(now);
    this.master.delayWetGain.gain.setValueAtTime(
      Math.max(0.0001, this.master.delayWetGain.gain.value),
      now
    );
    this.master.delayWetGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, track.delayMix),
      now + Math.max(0.15, fade)
    );
    this.master.setDelayTime((track.delayBeats ?? 0.75) * secPerBeat, now);

    const bus: TrackBus = {
      dry: ctx.createGain(),
      hall: ctx.createGain(),
      delay: ctx.createGain()
    };
    for (const node of [bus.dry, bus.hall, bus.delay]) {
      node.gain.setValueAtTime(0.0001, now);
      node.gain.linearRampToValueAtTime(1.0, now + fade);
    }
    bus.dry.connect(this.master.dryMix);
    bus.hall.connect(this.master.hallSend);
    bus.delay.connect(this.master.delaySend);
    this.trackBus = bus;

    this.isPlaying = true;
    this.nextLoopStartTime = now + 0.06;
    this.scheduledUntilBeat = 0;
    this.loopCount = 0;

    const tick = () => this.scheduleAhead(track, bus);
    tick();
    this.schedulerTimer = window.setInterval(tick, 160);
  }

  private computeSwingOffsetBeats(beat: number, swing?: number): number {
    if (!swing || swing <= 0) return 0;
    const frac = beat - Math.floor(beat);
    // Gently swing offbeat 8th notes (around x.5 beats) for lilting town/storybook bounce
    if (Math.abs(frac - 0.5) < 0.04) {
      return swing;
    }
    return 0;
  }

  private scheduleAhead(track: TrackComposition, bus: TrackBus): void {
    const ctx = this.ctx;
    const synth = this.synth;
    if (!ctx || !synth || !this.isPlaying || this.trackBus !== bus) return;
    if (ctx.state !== 'running') return;

    const secPerBeat = 60 / track.bpm;
    const lookaheadSec = 0.58;
    const now = ctx.currentTime;
    const horizonTime = now + lookaheadSec;

    // If timers were throttled or audio slept briefly, re-anchor cleanly forward so we
    // never burst-schedule stale notes in the past.
    if (this.nextLoopStartTime + this.scheduledUntilBeat * secPerBeat < now - 0.15) {
      this.nextLoopStartTime = now + 0.05;
      this.scheduledUntilBeat = 0;
    }

    while (this.nextLoopStartTime + this.scheduledUntilBeat * secPerBeat < horizonTime) {
      const windowStartBeat = this.scheduledUntilBeat;
      const windowEndBeat = Math.min(track.loopBeats, windowStartBeat + 2);

      for (let i = 0; i < track.notes.length; i++) {
        const n = track.notes[i];
        if (n.beat >= windowStartBeat && n.beat < windowEndBeat) {
          const swingBeats = this.computeSwingOffsetBeats(n.beat, track.swing);
          const jitterSec = humanHash(this.loopCount * 1009 + i * 17 + n.midi) * 0.0045;
          const velBreath = 1 + humanHash(this.loopCount * 521 + i * 31) * 0.04;
          const when = Math.max(
            now + 0.005,
            this.nextLoopStartTime + (n.beat + swingBeats) * secPerBeat + jitterSec
          );
          const durSec = Math.max(0.08, n.dur * secPerBeat);
          synth.triggerNote(bus, n, when, durSec, (n.vel ?? 0.35) * velBreath);
        }
      }

      for (let i = 0; i < track.perc.length; i++) {
        const p = track.perc[i];
        if (p.beat >= windowStartBeat && p.beat < windowEndBeat) {
          const swingBeats = this.computeSwingOffsetBeats(p.beat, track.swing);
          const jitterSec = humanHash(this.loopCount * 733 + i * 29) * 0.002;
          const velBreath = 1 + humanHash(this.loopCount * 389 + i * 19) * 0.05;
          const when = Math.max(
            now + 0.005,
            this.nextLoopStartTime + (p.beat + swingBeats) * secPerBeat + jitterSec
          );
          synth.triggerPerc(bus, p, when, (p.vel ?? 0.2) * velBreath);
        }
      }

      this.scheduledUntilBeat = windowEndBeat;
      if (this.scheduledUntilBeat >= track.loopBeats) {
        this.nextLoopStartTime += track.loopBeats * secPerBeat;
        this.scheduledUntilBeat = 0;
        this.loopCount += 1;
      }
    }
  }
}

export const music = new ZoneMusicEngine();
