/**
 * Hybrid Studio Orchestral & Procedural OST Coordinator for Lutik.
 *
 * Combines:
 * 1. Streamed pre-rendered Studio Orchestral stems (`./music/<trackId>.mp3` via MuseScore_General_Full.sf3)
 *    with 5-track LRU caching, adjacent zone preloading, phase-locked seamless upgrade, and
 *    zero-click one-shot (`loop = false`) overlap looping routed through Lutik's indoor acoustic filter.
 * 2. Instant physical-modeling & Fourier `PeriodicWave` procedural synthesis fallback
 *    (`OrchestralSynth`) while stems stream, when offline, or when Live Synth mode is chosen.
 * 3. Beat-synchronized Studio-Sampled Dynamic Combat & Boss Intensity Layer (`musicCombatLayer.ts`
 *    + `musicCombatKit.ts`) that smoothly swells studio-sampled pizzicato, pitched timpani, concert
 *    snare, cymbals, and French horn war-calls in exact key and tempo during combat and boss encounters.
 */

import { isBuildingInteriorZone } from '@lutik/shared';
import {
  getSharedAudioContext,
  onSharedAudioRunning,
  onSharedAudioStateChange,
  registerMusicDuckHandler,
  registerMusicQualityProvider,
  unlockSharedAudioContext,
  type MusicDuckOptions
} from './audioContext.js';
import { COMBAT_KIT_MANIFEST, StudioCombatKit } from './musicCombatKit.js';
import { scheduleCombatIntensityWindow } from './musicCombatLayer.js';
import { MUSIC_STEM_MANIFEST, type MusicStemEntry } from './musicStemManifest.js';
import {
  OrchestralSynth,
  type MusicTrackId,
  type MusicTrackMeta,
  type OrchestralMasterGraph,
  type TrackBus,
  type TrackComposition
} from './musicSynth.js';
import { TRACKS } from './musicTracks.js';

export type { MusicTrackId, MusicTrackMeta, TrackComposition, MusicStemEntry };
export { TRACKS, MUSIC_STEM_MANIFEST, COMBAT_KIT_MANIFEST };

export type MusicQualityMode = 'studio' | 'synth';
export type MusicRenderSource = 'studio' | 'synth';

const MUSIC_ENABLED_KEY = 'lutik_music_enabled';
const MUSIC_VOLUME_KEY = 'lutik_music_volume';
const MUSIC_QUALITY_KEY = 'lutik_music_quality';
const MUSIC_DYNAMIC_COMBAT_KEY = 'lutik_music_dynamic_combat';
const MAX_CACHED_STEMS = 5;
const COMBAT_HOLD_MS = 4500;
const ADJACENT_PRELOAD_DELAY_MS = 900;

/**
 * Lightweight world-connectivity preload hints so walking into an adjacent town,
 * field, interior, or raid immediately starts the Studio Orchestra stem on beat 0
 * with its iconic 4-bar intro — zero Live Synth handoff delay!
 */
const ADJACENT_TRACK_HINTS: Partial<Record<MusicTrackId, MusicTrackId[]>> = {
  lobby: ['starfall_dawn', 'valenhold'],
  starfall_dawn: ['valenhold'],
  valenhold: ['meadows', 'tavern', 'atelier', 'guild_sanctuary'],
  guild_sanctuary: ['valenhold', 'tavern', 'ashwatch_camp'],
  meadows: ['valenhold', 'sunbrook_village', 'whisperwood', 'ironpeak'],
  sunbrook_village: ['meadows', 'mirrorlake', 'whisperwood'],
  mirrorlake: ['meadows', 'sunbrook_village', 'starlight_cove'],
  starlight_cove: ['mirrorlake', 'valenhold'],
  whisperwood: ['meadows', 'highland_watch', 'briarwood'],
  highland_watch: ['whisperwood', 'briarwood', 'frontier_bastion'],
  briarwood: ['whisperwood', 'highland_watch', 'frontier_bastion'],
  frontier_bastion: ['briarwood', 'highland_watch', 'sunken_sanctum', 'bonechill_barrows', 'warfront'],
  sunken_sanctum: ['frontier_bastion', 'bonechill_barrows', 'ruins'],
  bonechill_barrows: ['sunken_sanctum', 'frontier_bastion', 'ruins'],
  ruins: ['ashwatch_camp', 'cinder_springs', 'sunken_sanctum'],
  ashwatch_camp: ['ruins', 'foundry_viaduct', 'tavern'],
  cinder_springs: ['ruins', 'foundry_viaduct'],
  foundry_viaduct: ['ashwatch_camp', 'ruins', 'ashen_raid'],
  ashen_raid: ['ashwatch_camp'],
  ironpeak: ['meadows', 'frostpeak'],
  frostpeak: ['ironpeak', 'caldera'],
  desert: ['ruins'],
  tavern: ['valenhold'],
  library: ['valenhold'],
  atelier: ['valenhold']
};

export function resolveZoneTrackId(zoneId: string | null | undefined): MusicTrackId {
  if (!zoneId || zoneId === 'lobby') return 'lobby';
  const z = zoneId.toLowerCase();
  if (z.startsWith('tutorial_')) {
    return 'starfall_dawn';
  }
  if (z.includes('tavern') || z.includes('inn') || z === 'valenhold_hall') {
    return 'tavern';
  }
  if (z.includes('library') || z.includes('archive') || z === 'valenhold_wizard_tower') {
    return 'library';
  }
  if (
    z === 'valenhold_forge' ||
    z === 'valenhold_shop' ||
    z === 'valenhold_sanctuary' ||
    z === 'valenhold_bakery' ||
    z === 'valenhold_salon' ||
    z === 'valenhold_pet_sanctuary' ||
    z === 'valenhold_smithy' ||
    z === 'valenhold_apothecary' ||
    z.includes('atelier')
  ) {
    return 'atelier';
  }
  if (z === 'vanguard_mess_hall') {
    return 'tavern';
  }
  if (z === 'vanguard_foundry') {
    return 'atelier';
  }
  if (z === 'vanguard_camp' || z === 'vanguard_command_hall') {
    return 'ashwatch_camp';
  }
  if (z === 'frontier_outpost' || z.startsWith('frontier_outpost_')) {
    return 'frontier_bastion';
  }
  if (z.startsWith('guild_hall_') || z === 'guild_sanctuary') {
    return 'guild_sanctuary';
  }
  if (
    z === 'valenhold' ||
    z.startsWith('valenhold_') ||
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
  if (z.includes('warfront')) {
    return 'warfront';
  }
  if (z.startsWith('pq_ashen_citadel_raid') || z.startsWith('pq_sunspire_vault_raid')) {
    return 'ashen_raid';
  }
  if (z === 'ironfang_fortress') {
    return 'world_boss';
  }
  if (
    z === 'briarwood_thicket' ||
    z === 'briarwood_chapel_grounds' ||
    z === 'blightwood_outskirts' ||
    z === 'blightwood_glade' ||
    z === 'goblin_outpost' ||
    z === 'ironfang_timberlands' ||
    z.includes('briar') ||
    z.includes('blight') ||
    z.includes('outpost')
  ) {
    return 'briarwood';
  }
  if (z === 'meadows_quarry' || z.includes('quarry')) {
    return 'ironpeak';
  }
  if (z === 'sunbrook_crossing' || z.includes('sunbrook')) {
    return 'sunbrook_village';
  }
  if (z === 'meadows' || z.includes('meadow') || z.includes('plain')) {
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
  if (z === 'highland_watch' || z.includes('highland')) {
    return 'highland_watch';
  }
  if (z === 'whisperwood' || z.includes('wood') || z.includes('forest') || z.includes('grove')) {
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
    z === 'oasis_haven' ||
    z === 'dune_caravan_road' ||
    z === 'mirage_canyon' ||
    z === 'sunken_obelisk_basin' ||
    z === 'sunspire_approaches' ||
    z.includes('desert') ||
    z.includes('sand') ||
    z.includes('dune') ||
    z.includes('mirage') ||
    z.includes('oasis') ||
    z.includes('sunspire') ||
    z.includes('obelisk') ||
    z.includes('scarab')
  ) {
    return 'desert';
  }
  if (
    z === 'ironpeak' ||
    z === 'ironpeak_depths' ||
    z === 'lair_ironfang_mine' ||
    z.includes('peak') ||
    z.includes('mine') ||
    z.includes('mountain')
  ) {
    return 'ironpeak';
  }
  if (z === 'cinder_flats' || z === 'lair_cinder_vault') {
    return 'cinder_springs';
  }
  if (z === 'foundry_approach' || z === 'slag_trenches' || z === 'lair_slag_kiln') {
    return 'foundry_viaduct';
  }
  if (z === 'ruins' || z === 'ashen_citadel' || z === 'lair_ash_reliquary') {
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
  if (z === 'lair_spider_hollow' || z === 'lair_blight_burrow' || z === 'lair_goblin_war_tunnel') return 'briarwood';
  if (z === 'lair_bone_reliquary') return 'sunken_sanctum';
  if (z.startsWith('lair_')) return 'dungeon';
  if (z === 'bonechill_barrows' || z.includes('barrow')) return 'bonechill_barrows';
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

/**
 * Schedules a smooth equal-power (cosine/sine) gain curve when the AudioParam supports
 * `setValueCurveAtTime`, with clean linear-ramp fallback for headless mock Web Audio contexts.
 */
function equalPowerRamp(
  param: AudioParam,
  from: number,
  to: number,
  startTime: number,
  durationSec: number
): void {
  const safeFrom = Math.max(0.0001, Number.isFinite(from) ? from : 0.0001);
  const safeTo = Math.max(0.0001, Number.isFinite(to) ? to : 0.0001);
  const dur = Math.max(0.015, durationSec);
  param.cancelScheduledValues(startTime);
  if (typeof param.setValueCurveAtTime === 'function') {
    const steps = 24;
    const curve = new Float32Array(steps);
    const fadeIn = safeTo >= safeFrom;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const shaped = fadeIn ? Math.sin(t * Math.PI * 0.5) : Math.cos(t * Math.PI * 0.5);
      curve[i] = Math.max(0.0001, fadeIn ? safeFrom + (safeTo - safeFrom) * shaped : safeTo + (safeFrom - safeTo) * shaped);
    }
    try {
      param.setValueCurveAtTime(curve, startTime, dur);
      return;
    } catch {
      // Fall back to linear ramp if overlapping automation curve throws
    }
  }
  param.setValueAtTime(safeFrom, startTime);
  param.linearRampToValueAtTime(safeTo, startTime + dur);
}

interface ActiveStemSource {
  src: AudioBufferSourceNode;
  gain: GainNode;
}

interface TrackSession {
  gen: number;
  trackId: MusicTrackId;
  /** Bus carrying the live procedural synth base composition */
  synthBus: TrackBus;
  /** Bus carrying the streamed MuseScore/FluidR3 studio orchestral stem */
  stemGain: GainNode;
  /** Bus carrying the synchronized Dynamic Combat & Boss intensity layer */
  combatBus: TrackBus;
  combatMasterGain: GainNode;
  /** True once studio orchestral stem is actively sounding for this session */
  usingStudioStem: boolean;
  /** Next loop boundary time (in ctx.currentTime seconds) already scheduled for studio stem playback */
  nextStemCycleTime: number;
  activeStemSources: ActiveStemSource[];
}

class ZoneMusicEngine {
  private ctx: AudioContext | null = null;
  private synth: OrchestralSynth | null = null;
  private master: OrchestralMasterGraph | null = null;
  private session: TrackSession | null = null;
  private playbackGen = 0;

  /** Bounded 5-track LRU cache of decoded Studio Orchestra AudioBuffers (mobile RAM safe) */
  private stemCache = new Map<MusicTrackId, AudioBuffer>();
  private stemFetches = new Map<MusicTrackId, Promise<AudioBuffer | null>>();
  private failedStems = new Set<MusicTrackId>();
  /** Compact 7-sample studio orchestral combat one-shot bank (~79 KB total, lazy-loaded on combat) */
  private combatKit = new StudioCombatKit();

  private schedulerTimer: number | null = null;
  private preloadTimer: ReturnType<typeof setTimeout> | null = null;
  private zoneTrackId: MusicTrackId = 'lobby';
  private previewTrackId: MusicTrackId | null = null;
  private currentTrackId: MusicTrackId = 'lobby';
  private interiorAcoustics = false;
  private nextLoopStartTime = 0;
  private trackStartTime = 0;
  private scheduledUntilBeat = 0;
  private loopCount = 0;
  private isPlaying = false;
  private pageHidden = false;

  private activeSource: MusicRenderSource = 'synth';
  private rawCombatIntensity = 0;
  private activeCombatIntensity = 0;
  private combatHoldUntilMs = 0;
  private combatPreviewActive = false;
  private worldBossEncounterActive = false;
  private activeDuckUntilSec = 0;
  private activeDuckDepth = 1;

  public enabled = true;
  public volume = 0.58;
  public qualityMode: MusicQualityMode = 'studio';
  public dynamicCombatEnabled = true;

  constructor() {
    registerMusicDuckHandler((opts) => this.duckForFanfare(opts));
    registerMusicQualityProvider(() => this.qualityMode);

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
        const savedQuality = window.localStorage.getItem(MUSIC_QUALITY_KEY);
        if (savedQuality === 'synth' || savedQuality === 'studio') {
          this.qualityMode = savedQuality;
        }
        const savedDynamic = window.localStorage.getItem(MUSIC_DYNAMIC_COMBAT_KEY);
        if (savedDynamic === '0' || savedDynamic === 'false') {
          this.dynamicCombatEnabled = false;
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

  public getActiveRenderSource(): MusicRenderSource {
    return this.activeSource;
  }

  public isCombatPreviewActive(): boolean {
    return this.combatPreviewActive;
  }

  public getEffectiveCombatIntensity(): number {
    if (!this.dynamicCombatEnabled) return 0;
    if (this.combatPreviewActive) return 1.0;
    return this.activeCombatIntensity;
  }

  public setQualityMode(mode: MusicQualityMode): void {
    const next: MusicQualityMode = mode === 'synth' ? 'synth' : 'studio';
    if (this.qualityMode === next) return;
    this.qualityMode = next;
    try {
      window.localStorage.setItem(MUSIC_QUALITY_KEY, next);
    } catch {
      // Ignore storage errors
    }
    if (next === 'studio') {
      this.failedStems.clear();
      this.combatKit.resetFailures();
      if (this.ctx && this.getEffectiveCombatIntensity() > 0.05) {
        this.combatKit.preload(this.ctx);
      }
    }
    if (this.isPlaying) {
      this.crossfadeTo(this.currentTrackId);
    }
  }

  public setDynamicCombatEnabled(enabled: boolean): void {
    const next = Boolean(enabled);
    if (this.dynamicCombatEnabled === next) return;
    this.dynamicCombatEnabled = next;
    if (!next) {
      this.combatPreviewActive = false;
    }
    try {
      window.localStorage.setItem(MUSIC_DYNAMIC_COMBAT_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
    this.applyCombatGainRamp(0.45);
  }

  public setCombatPreview(active: boolean): void {
    const next = Boolean(active);
    this.combatPreviewActive = next;
    if (next && !this.dynamicCombatEnabled) {
      this.setDynamicCombatEnabled(true);
    }
    if (next && this.ctx && this.qualityMode === 'studio') {
      this.combatKit.preload(this.ctx);
    }
    this.applyCombatGainRamp(next ? 0.6 : 1.0);
  }

  /**
   * Drives the beat-synchronized Dynamic Combat & Boss intensity layer.
   * - `0`: peaceful exploration
   * - `0.45–0.65`: active monster combat (rhythmic pizzicato, pitched timpani, shaker)
   * - `0.75–1.0`: Elite, PQ Miniboss, World Boss, or Trial Boss Wave (adds snare march, French horn, cymbal)
   */
  public setCombatIntensity(intensity: number): void {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(intensity) ? intensity : 0));
    this.rawCombatIntensity = clamped;
    const nowMs = Date.now();

    if (clamped > 0.05 && this.ctx && this.qualityMode === 'studio') {
      this.combatKit.preload(this.ctx);
    }

    if (clamped >= this.activeCombatIntensity) {
      const prev = this.activeCombatIntensity;
      this.activeCombatIntensity = clamped;
      if (clamped > 0.05) {
        this.combatHoldUntilMs = nowMs + COMBAT_HOLD_MS;
      }
      if (Math.abs(clamped - prev) >= 0.04) {
        this.applyCombatGainRamp(1.0);
      }
    } else if (clamped > 0.05) {
      // Keep hold timer refreshed while still fighting, e.g. switching from boss to add
      this.combatHoldUntilMs = Math.max(this.combatHoldUntilMs, nowMs + COMBAT_HOLD_MS * 0.6);
    }
  }

  private evaluateCombatHysteresis(): void {
    if (this.combatPreviewActive) return;
    const nowMs = Date.now();
    if (this.activeCombatIntensity > this.rawCombatIntensity && nowMs >= this.combatHoldUntilMs) {
      this.activeCombatIntensity = this.rawCombatIntensity;
      this.applyCombatGainRamp(2.8);
    }
  }

  private applyCombatGainRamp(durationSec: number): void {
    if (!this.ctx || !this.session) return;
    const now = this.ctx.currentTime;
    const eff = this.getEffectiveCombatIntensity();
    const target = eff <= 0.05 ? 0.0001 : Math.min(0.95, 0.36 + eff * 0.56);
    const g = this.session.combatMasterGain.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.linearRampToValueAtTime(target, now + Math.max(0.05, durationSec));
  }

  private resolveEffectiveTrackId(): MusicTrackId {
    if (this.previewTrackId) return this.previewTrackId;
    if (this.worldBossEncounterActive) return 'world_boss';
    return this.zoneTrackId;
  }

  /**
   * Escalates seamlessly to the monumental World Boss theme (`world_boss`) when confronting
   * an active realm boss (e.g. Elder Blightwood or Warlord Krag) and smoothly returns to the
   * zone's natural theme once the boss falls or the player leaves encounter range.
   */
  public setWorldBossEncounter(active: boolean): void {
    const next = Boolean(active);
    if (this.worldBossEncounterActive === next) return;
    this.worldBossEncounterActive = next;
    const nextId = this.resolveEffectiveTrackId();
    if (nextId !== this.currentTrackId) {
      this.currentTrackId = nextId;
      if (this.isPlaying) {
        this.crossfadeTo(nextId);
      }
    }
  }

  public previewTrack(trackId: MusicTrackId | null): MusicTrackMeta {
    const nextPreview = trackId && TRACKS[trackId] ? trackId : null;
    this.previewTrackId = nextPreview;
    const nextId = this.resolveEffectiveTrackId();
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
    worldBossEncounter: boolean;
    ctxState: string;
    currentTime: number;
    engineVersion: string;
    activeVoices: number;
    physicalSampling: boolean;
    qualityMode: MusicQualityMode;
    activeSource: MusicRenderSource;
    dynamicCombatEnabled: boolean;
    combatIntensity: number;
    cachedStems: number;
    combatKitLoaded: number;
    isDucked: boolean;
    duckGain: number;
  } {
    const now = this.ctx?.currentTime ?? 0;
    const isDucked = Boolean(this.ctx && this.master && now < this.activeDuckUntilSec);
    return {
      enabled: this.enabled,
      volume: this.volume,
      isPlaying: this.isPlaying,
      trackId: this.currentTrackId,
      previewTrackId: this.previewTrackId,
      interiorAcoustics: this.interiorAcoustics,
      worldBossEncounter: this.worldBossEncounterActive,
      ctxState: this.ctx?.state ?? 'uninitialized',
      currentTime: this.ctx ? Number(this.ctx.currentTime.toFixed(3)) : 0,
      engineVersion: 'studio-orchestral-v5',
      activeVoices: this.synth?.getActiveVoiceCount() ?? 0,
      physicalSampling: this.synth?.isPhysicalSamplingActive() ?? false,
      qualityMode: this.qualityMode,
      activeSource: this.activeSource,
      dynamicCombatEnabled: this.dynamicCombatEnabled,
      combatIntensity: Number(this.getEffectiveCombatIntensity().toFixed(2)),
      cachedStems: this.stemCache.size,
      combatKitLoaded: this.combatKit.getLoadedCount(this.ctx),
      isDucked,
      duckGain: Number((this.master?.duckGain.gain.value ?? 1).toFixed(3))
    };
  }

  /**
   * Smoothly ducks live BGM over 350ms while a major studio orchestral fanfare sounds,
   * holds cleanly underneath the sting, and swells back smoothly over 350ms.
   * Overlapping fanfares extend the hold and preserve the deeper duck without stuttering.
   */
  public duckForFanfare(opts: MusicDuckOptions = {}): void {
    if (!this.enabled || this.pageHidden || !this.ctx || !this.master || !this.isPlaying) {
      return;
    }
    const now = this.ctx.currentTime;
    const attackSec = Math.max(0.04, Math.min(1.0, (opts.attackMs ?? 350) / 1000));
    const holdSec = Math.max(0.1, Math.min(4.0, (opts.holdMs ?? 1200) / 1000));
    const releaseSec = Math.max(0.08, Math.min(1.5, (opts.releaseMs ?? 350) / 1000));
    const requestedDepth = Math.max(0.12, Math.min(0.95, opts.depth ?? 0.28));

    const alreadyDucked = now < this.activeDuckUntilSec;
    const targetDepth = alreadyDucked ? Math.min(this.activeDuckDepth, requestedDepth) : requestedDepth;
    const holdEnd = Math.max(this.activeDuckUntilSec, now + attackSec + holdSec);

    this.activeDuckDepth = targetDepth;
    this.activeDuckUntilSec = holdEnd + releaseSec;

    const param = this.master.duckGain.gain;
    const currentVal = Math.max(0.05, Math.min(1.0, Number.isFinite(param.value) ? param.value : 1.0));
    param.cancelScheduledValues(now);
    param.setValueAtTime(currentVal, now);
    param.linearRampToValueAtTime(targetDepth, now + attackSec);
    param.setValueAtTime(targetDepth, holdEnd);
    param.linearRampToValueAtTime(1.0, holdEnd + releaseSec);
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
    this.master.masterGain.gain.setValueAtTime(
      Math.max(0.0001, this.master.masterGain.gain.value),
      now
    );
    this.master.masterGain.gain.linearRampToValueAtTime(targetGain, now + dur);
  }

  public setZone(zoneId: string | null | undefined, isInterior?: boolean): MusicTrackMeta {
    const nextId = resolveZoneTrackId(zoneId);
    this.zoneTrackId = nextId;
    this.previewTrackId = null;
    this.worldBossEncounterActive = false;
    if (
      nextId === 'lobby' ||
      nextId === 'valenhold' ||
      nextId === 'guild_sanctuary' ||
      nextId === 'frontier_bastion' ||
      nextId === 'ashwatch_camp' ||
      nextId === 'tavern' ||
      nextId === 'library' ||
      nextId === 'atelier'
    ) {
      this.rawCombatIntensity = 0;
      this.activeCombatIntensity = 0;
      this.combatHoldUntilMs = 0;
      this.applyCombatGainRamp(0.8);
    }
    const changed = nextId !== this.currentTrackId;
    this.currentTrackId = nextId;
    // Dedicated indoor themes (tavern, arcane library, craft atelier, guild sanctuary) stay
    // crisp & clear instead of low-pass muffled behind walls; bank interiors still warm-muffle Valenhold
    const inferredInterior =
      nextId === 'tavern' ||
      nextId === 'library' ||
      nextId === 'atelier' ||
      nextId === 'guild_sanctuary'
        ? false
        : typeof isInterior === 'boolean'
          ? isInterior
          : isBuildingInteriorZone(zoneId);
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

  private canStreamStudioStems(ctx: AudioContext): boolean {
    return (
      this.qualityMode === 'studio' &&
      typeof fetch === 'function' &&
      typeof ctx.decodeAudioData === 'function'
    );
  }

  private getCachedStem(trackId: MusicTrackId): AudioBuffer | null {
    const buf = this.stemCache.get(trackId);
    if (!buf) return null;
    // Refresh LRU recency
    this.stemCache.delete(trackId);
    this.stemCache.set(trackId, buf);
    return buf;
  }

  private storeCachedStem(trackId: MusicTrackId, buf: AudioBuffer): void {
    this.stemCache.delete(trackId);
    this.stemCache.set(trackId, buf);
    while (this.stemCache.size > MAX_CACHED_STEMS) {
      const oldest = this.stemCache.keys().next().value as MusicTrackId | undefined;
      if (!oldest) break;
      this.stemCache.delete(oldest);
    }
  }

  private fetchAndDecodeStem(ctx: AudioContext, trackId: MusicTrackId): Promise<AudioBuffer | null> {
    const cached = this.getCachedStem(trackId);
    if (cached) return Promise.resolve(cached);
    if (this.failedStems.has(trackId) || !this.canStreamStudioStems(ctx)) {
      return Promise.resolve(null);
    }
    const existing = this.stemFetches.get(trackId);
    if (existing) return existing;

    const entry = MUSIC_STEM_MANIFEST[trackId];
    if (!entry) return Promise.resolve(null);

    const req = fetch(entry.url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const contentType = res.headers?.get?.('content-type') ?? '';
        if (contentType.includes('text/html')) {
          throw new Error('Unexpected HTML fallback for audio stem');
        }
        return res.arrayBuffer();
      })
      .then((raw) => {
        if (this.ctx !== ctx) return null;
        return ctx.decodeAudioData(raw.slice(0));
      })
      .then((decoded) => {
        if (decoded && this.ctx === ctx) {
          this.storeCachedStem(trackId, decoded);
          return decoded;
        }
        return null;
      })
      .catch(() => {
        this.failedStems.add(trackId);
        return null;
      })
      .finally(() => {
        this.stemFetches.delete(trackId);
      });

    this.stemFetches.set(trackId, req);
    return req;
  }

  private ensureAudioGraph(): AudioContext | null {
    const ctx = getSharedAudioContext();
    if (!ctx) return null;

    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.session = null;
      this.stemCache.clear();
      this.stemFetches.clear();
      this.failedStems.clear();
      this.activeDuckUntilSec = 0;
      this.activeDuckDepth = 1;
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

  private teardownSession(oldSession: TrackSession, fadeSec: number): void {
    const ctx = this.ctx;
    const disconnectAll = (): void => {
      for (const item of oldSession.activeStemSources) {
        try {
          item.src.stop();
        } catch {
          // Already stopped
        }
        try {
          item.src.disconnect();
          item.gain.disconnect();
        } catch {
          // Already disconnected
        }
      }
      oldSession.activeStemSources.length = 0;

      for (const node of [
        oldSession.synthBus.dry,
        oldSession.synthBus.hall,
        oldSession.synthBus.delay,
        oldSession.stemGain,
        oldSession.combatBus.dry,
        oldSession.combatBus.hall,
        oldSession.combatBus.delay,
        oldSession.combatMasterGain
      ]) {
        try {
          node.disconnect();
        } catch {
          // Already disconnected
        }
      }
    };

    if (!ctx || fadeSec <= 0 || ctx.state !== 'running') {
      disconnectAll();
      return;
    }

    const now = ctx.currentTime;
    for (const node of [
      oldSession.synthBus.dry,
      oldSession.synthBus.hall,
      oldSession.synthBus.delay,
      oldSession.stemGain,
      oldSession.combatMasterGain
    ]) {
      equalPowerRamp(node.gain, node.gain.value, 0.0001, now, fadeSec);
    }

    window.setTimeout(disconnectAll, Math.ceil((fadeSec + 0.25) * 1000));
  }

  private cancelAdjacentPreload(): void {
    if (this.preloadTimer !== null) {
      globalThis.clearTimeout(this.preloadTimer);
      this.preloadTimer = null;
    }
  }

  /**
   * Quietly warms the top adjacent zone/hub/raid Studio Orchestra stem into the
   * 5-track LRU cache once the active track has settled, so stepping through a
   * portal launches Studio Orchestra immediately on beat 0 with its 4-bar intro!
   */
  private scheduleAdjacentPreload(ctx: AudioContext, trackId: MusicTrackId, gen: number): void {
    this.cancelAdjacentPreload();
    if (!this.canStreamStudioStems(ctx)) return;
    const hints = ADJACENT_TRACK_HINTS[trackId];
    if (!hints || hints.length === 0) return;

    this.preloadTimer = globalThis.setTimeout(() => {
      this.preloadTimer = null;
      if (!this.isPlaying || this.playbackGen !== gen || this.ctx !== ctx || this.pageHidden) {
        return;
      }
      for (const neighborId of hints) {
        if (
          neighborId !== trackId &&
          !this.stemCache.has(neighborId) &&
          !this.stemFetches.has(neighborId) &&
          !this.failedStems.has(neighborId)
        ) {
          void this.fetchAndDecodeStem(ctx, neighborId);
          break;
        }
      }
    }, ADJACENT_PRELOAD_DELAY_MS);
  }

  private stopPlayback(fadeSec: number): void {
    this.isPlaying = false;
    this.playbackGen += 1;
    this.cancelAdjacentPreload();
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.session) {
      const oldSession = this.session;
      this.session = null;
      this.teardownSession(oldSession, fadeSec);
    }
  }

  /**
   * Schedules a single one-shot (`loop = false`) Studio Orchestra cycle starting at `startTime`
   * from optional `offsetSec`, letting the pure 1.40s concert-hall reverb tail glide smoothly
   * over the next cycle's fresh downbeat with zero double-triggered attacks and zero click.
   * For tracks with a one-time intro (`introDurationSec > 0`), Pass 0 starts at `offsetSec = 0`
   * and plays `[0, introDurationSec + loopDurationSec + pureReverbTail]`, while repeating passes
   * start at `offsetSec = introDurationSec` for `loopDurationSec + pureReverbTail`.
   */
  private scheduleStudioStemCycle(
    ctx: AudioContext,
    session: TrackSession,
    buffer: AudioBuffer,
    entry: MusicStemEntry,
    startTime: number,
    offsetSec = 0
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = false;

    const cycleGain = ctx.createGain();
    const bufDur = Number.isFinite(buffer.duration)
      ? buffer.duration
      : buffer.length / Math.max(1, buffer.sampleRate || ctx.sampleRate || 44100);
    const introDur = Math.max(0, entry.introDurationSec ?? 0);
    const totalMusicalSec = introDur + entry.loopDurationSec;
    const maxOffset = Math.max(0, Math.min(totalMusicalSec, bufDur) - 0.1);
    const safeOffset = Math.max(0, Math.min(maxOffset, offsetSec));
    const remainingMusicalSec = Math.max(0.08, totalMusicalSec - safeOffset);
    const overhangAvail = Math.max(0, bufDur - totalMusicalSec);
    // Let the entire pure concert-hall reverb tail ring naturally past the restart boundary!
    const overlapOut = Math.min(1.32, Math.max(0.06, overhangAvail - 0.04));
    const playDur = Math.max(0.08, Math.min(Math.max(0.08, bufDur - safeOffset), remainingMusicalSec + overlapOut));
    const endTime = startTime + playDur;
    const fadeIn = Math.min(playDur * 0.25, safeOffset > 0.01 ? 0.014 : 0.012);
    const tailFadeDur = Math.min(0.42, Math.max(0.06, overlapOut * 0.42));
    const fadeOutStart = Math.max(
      startTime + fadeIn + 0.01,
      Math.min(endTime - 0.02, endTime - tailFadeDur)
    );
    const fadeOutEnd = Math.max(fadeOutStart + 0.02, endTime);

    cycleGain.gain.setValueAtTime(0.0001, startTime);
    cycleGain.gain.linearRampToValueAtTime(1.0, startTime + fadeIn);
    cycleGain.gain.setValueAtTime(1.0, fadeOutStart);
    cycleGain.gain.linearRampToValueAtTime(0.0001, fadeOutEnd);

    src.connect(cycleGain);
    cycleGain.connect(session.stemGain);

    const record: ActiveStemSource = { src, gain: cycleGain };
    session.activeStemSources.push(record);
    try {
      src.onended = () => {
        const idx = session.activeStemSources.indexOf(record);
        if (idx >= 0) session.activeStemSources.splice(idx, 1);
        try {
          cycleGain.disconnect();
        } catch {
          // Already disconnected
        }
      };
    } catch {
      // Mock BufferSourceNode without onended
    }

    src.start(startTime, safeOffset, playDur + 0.03);
    src.stop(fadeOutEnd + 0.04);
  }

  private engageStudioStemPhaseLocked(
    ctx: AudioContext,
    session: TrackSession,
    buffer: AudioBuffer,
    track: TrackComposition
  ): void {
    if (!this.isPlaying || this.session !== session || session.usingStudioStem) return;
    const entry = MUSIC_STEM_MANIFEST[track.id];
    if (!entry) return;

    const now = ctx.currentTime;
    const introDur = Math.max(0, entry.introDurationSec ?? 0);
    const loopDur = entry.loopDurationSec;
    const totalDur = introDur + loopDur;
    const startAt = now + 0.04;
    // Align exact musical phase with the running beat clock (including any one-time opening intro)
    // so the transition from Live Synth to Studio Orchestra happens seamlessly mid-phrase and
    // stays phase-locked to the Dynamic Combat Layer!
    const elapsedTotal = Math.max(0, startAt - this.trackStartTime);
    let offsetSec: number;
    let cycleBoundaryAfterCurrent: number;
    if (elapsedTotal < totalDur) {
      offsetSec = elapsedTotal;
      cycleBoundaryAfterCurrent = startAt + (totalDur - offsetSec);
    } else {
      const loopPos = (((elapsedTotal - introDur) % loopDur) + loopDur) % loopDur;
      offsetSec = introDur + loopPos;
      cycleBoundaryAfterCurrent = startAt + (loopDur - loopPos);
    }

    session.usingStudioStem = true;
    session.nextStemCycleTime = cycleBoundaryAfterCurrent;
    this.activeSource = 'studio';

    this.scheduleStudioStemCycle(ctx, session, buffer, entry, startAt, offsetSec);

    // Smooth 0.75s equal-power crossfade from Live Synth bus into Studio Orchestra stem
    const xfade = 0.75;
    equalPowerRamp(session.stemGain.gain, session.stemGain.gain.value, 1.0, now, xfade);

    for (const node of [session.synthBus.dry, session.synthBus.hall, session.synthBus.delay]) {
      equalPowerRamp(node.gain, node.gain.value, 0.0001, now, xfade);
    }

    this.scheduleAdjacentPreload(ctx, track.id, session.gen);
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
    const entry = MUSIC_STEM_MANIFEST[trackId];
    const now = ctx.currentTime;
    const secPerBeat = 60 / track.bpm;
    const targetMaster = this.effectiveGain();
    const fade = Math.max(0.08, fadeInSec);
    const gen = ++this.playbackGen;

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

    // 1. Live procedural synth base bus
    const synthBus: TrackBus = {
      dry: ctx.createGain(),
      hall: ctx.createGain(),
      delay: ctx.createGain()
    };
    synthBus.dry.connect(this.master.dryMix);
    synthBus.hall.connect(this.master.hallSend);
    synthBus.delay.connect(this.master.delaySend);

    // 2. Streamed Studio Orchestra bus (routed straight through master EQ & indoor filter)
    const stemGain = ctx.createGain();
    stemGain.gain.setValueAtTime(0.0001, now);
    stemGain.connect(this.master.dryMix);

    // 3. Synchronized Dynamic Combat & Boss Intensity bus
    const combatMasterGain = ctx.createGain();
    const initialCombatEff = this.getEffectiveCombatIntensity();
    const initialCombatLevel =
      initialCombatEff <= 0.05 ? 0.0001 : Math.min(0.95, 0.36 + initialCombatEff * 0.56);
    combatMasterGain.gain.setValueAtTime(initialCombatLevel, now);
    combatMasterGain.connect(this.master.dryMix);

    const combatHallGain = ctx.createGain();
    combatHallGain.gain.value = 0.45;
    combatMasterGain.connect(combatHallGain);
    combatHallGain.connect(this.master.hallSend);

    const combatBus: TrackBus = {
      dry: ctx.createGain(),
      hall: ctx.createGain(),
      delay: ctx.createGain()
    };
    combatBus.dry.gain.value = 1.0;
    combatBus.hall.gain.value = 0.35;
    combatBus.delay.gain.value = 0.1;
    combatBus.dry.connect(combatMasterGain);
    combatBus.hall.connect(combatMasterGain);
    combatBus.delay.connect(combatMasterGain);

    const cachedStem = this.canStreamStudioStems(ctx) ? this.getCachedStem(trackId) : null;
    const startWithStudio = Boolean(cachedStem && entry);

    if (startWithStudio) {
      for (const node of [synthBus.dry, synthBus.hall, synthBus.delay]) {
        node.gain.setValueAtTime(0.0001, now);
      }
      equalPowerRamp(stemGain.gain, 0.0001, 1.0, now, fade);
      this.activeSource = 'studio';
    } else {
      for (const node of [synthBus.dry, synthBus.hall, synthBus.delay]) {
        equalPowerRamp(node.gain, 0.0001, 1.0, now, fade);
      }
      this.activeSource = 'synth';
    }

    const anchorTime = now + 0.06;
    const firstCycleDur = entry ? Math.max(0, entry.introDurationSec ?? 0) + entry.loopDurationSec : 0;
    const session: TrackSession = {
      gen,
      trackId,
      synthBus,
      stemGain,
      combatBus,
      combatMasterGain,
      usingStudioStem: startWithStudio,
      nextStemCycleTime: startWithStudio && entry ? anchorTime + firstCycleDur : anchorTime,
      activeStemSources: []
    };
    this.session = session;

    this.isPlaying = true;
    this.nextLoopStartTime = anchorTime;
    this.trackStartTime = anchorTime;
    this.scheduledUntilBeat = 0;
    this.loopCount = 0;

    if (startWithStudio && cachedStem && entry) {
      this.scheduleStudioStemCycle(ctx, session, cachedStem, entry, anchorTime, 0);
      this.scheduleAdjacentPreload(ctx, trackId, gen);
    } else if (this.canStreamStudioStems(ctx)) {
      // Stream the Studio Orchestra MP3 asynchronously and crossfade into it phase-locked once decoded
      void this.fetchAndDecodeStem(ctx, trackId).then((decoded) => {
        if (!decoded) return;
        if (this.playbackGen !== gen || this.session !== session || !this.ctx) return;
        this.engageStudioStemPhaseLocked(this.ctx, session, decoded, track);
      });
    }

    const tick = () => this.scheduleAhead(track, session);
    tick();
    this.schedulerTimer = window.setInterval(tick, 160);
  }

  private computeSwingOffsetBeats(beat: number, swing?: number): number {
    if (!swing || swing <= 0) return 0;
    const frac = beat - Math.floor(beat);
    if (Math.abs(frac - 0.5) < 0.04) {
      return swing;
    }
    return 0;
  }

  private scheduleAhead(track: TrackComposition, session: TrackSession): void {
    const ctx = this.ctx;
    const synth = this.synth;
    if (!ctx || !synth || !this.isPlaying || this.session !== session) return;
    if (ctx.state !== 'running') return;

    this.evaluateCombatHysteresis();

    const secPerBeat = 60 / track.bpm;
    const introBeats = Math.max(0, track.introBeats ?? 0);
    const repeatBeats = Math.max(4, track.loopBeats - introBeats);
    const lookaheadSec = 0.58;
    const now = ctx.currentTime;
    const horizonTime = now + lookaheadSec;

    // Schedule upcoming Studio Orchestra seamless overlap cycle if needed
    // Repeating passes start at `introDurationSec` so the iconic intro plays once per entry!
    if (session.usingStudioStem) {
      const entry = MUSIC_STEM_MANIFEST[track.id];
      const stemBuf = this.getCachedStem(track.id);
      if (entry && stemBuf) {
        const repeatOffsetSec = Math.max(0, entry.introDurationSec ?? 0);
        if (session.nextStemCycleTime < now - 0.2) {
          session.nextStemCycleTime = now + 0.05;
        }
        while (session.nextStemCycleTime < horizonTime + 0.35) {
          this.scheduleStudioStemCycle(
            ctx,
            session,
            stemBuf,
            entry,
            session.nextStemCycleTime,
            repeatOffsetSec
          );
          session.nextStemCycleTime += entry.loopDurationSec;
        }
      }
    }

    // If timers were throttled or audio slept briefly, re-anchor cleanly forward so we
    // never burst-schedule stale notes in the past.
    if (this.nextLoopStartTime + this.scheduledUntilBeat * secPerBeat < now - 0.15) {
      const restartBeat = this.loopCount > 0 ? introBeats : 0;
      this.nextLoopStartTime = now + 0.05 - restartBeat * secPerBeat;
      this.scheduledUntilBeat = restartBeat;
    }

    const combatIntensity = this.getEffectiveCombatIntensity();

    while (this.nextLoopStartTime + this.scheduledUntilBeat * secPerBeat < horizonTime) {
      const windowStartBeat = this.scheduledUntilBeat;
      const windowEndBeat = Math.min(track.loopBeats, windowStartBeat + 2);

      // Only schedule the live procedural base composition when Studio Orchestra isn't active
      if (!session.usingStudioStem) {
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
            synth.triggerNote(session.synthBus, n, when, durSec, (n.vel ?? 0.35) * velBreath);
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
            synth.triggerPerc(session.synthBus, p, when, (p.vel ?? 0.2) * velBreath);
          }
        }
      }

      // Layer beat-synchronized Studio-Sampled Dynamic Combat & Boss Intensity Stem whenever combat is active
      if (combatIntensity > 0.05) {
        if (this.qualityMode === 'studio' && this.combatKit.getLoadedCount(ctx) === 0) {
          this.combatKit.preload(ctx);
        }
        scheduleCombatIntensityWindow(
          synth,
          session.combatBus,
          track,
          windowStartBeat,
          windowEndBeat,
          this.nextLoopStartTime,
          secPerBeat,
          now,
          combatIntensity,
          this.qualityMode === 'studio' ? { ctx, kit: this.combatKit } : undefined
        );
      }

      this.scheduledUntilBeat = windowEndBeat;
      if (this.scheduledUntilBeat >= track.loopBeats) {
        this.nextLoopStartTime += repeatBeats * secPerBeat;
        this.scheduledUntilBeat = introBeats;
        this.loopCount += 1;
      }
    }
  }
}

export const music = new ZoneMusicEngine();
