/**
 * Chamber-orchestral Web Audio synthesis & studio mixing engine for Lutik.
 *
 * Features:
 * - Custom Fourier harmonic waveforms (`PeriodicWave`) modeled for acoustic & orchestral timbres
 * - 18 expressive instruments (flute, oboe, solo violin, legato strings, concert harp, grand piano,
 *   folk accordion, noble horn, baroque harpsichord, rosewood marimba, chamber choir, acoustic guitar,
 *   pizzicato, desert oud, upright bass, glockenspiel, Parisian celesta, shimmering waterbell)
 * - 11 one-shot acoustic & orchestral percussion voices (including pitched timpani & wind-chimes)
 * - True stereo soundstage panning, stereo concert hall convolution reverb, tempo-synced stereo
 *   ping-pong echo delay, warm mastering EQ, and cozy indoor acoustic filtering
 * - Zero looping noise beds (`loop = false` strictly enforced on all one-shot transients)
 */

import { PhysicalSampleBank, type PhysicalInstrumentKind } from './musicPhysicalModels.js';

export type MusicTrackId =
  | 'lobby'
  | 'starfall_dawn'
  | 'valenhold'
  | 'meadows'
  | 'mirrorlake'
  | 'starlight_cove'
  | 'whisperwood'
  | 'briarwood'
  | 'ironpeak'
  | 'ruins'
  | 'caldera'
  | 'trial_arena'
  | 'belfry'
  | 'desert'
  | 'frostpeak'
  | 'dungeon'
  | 'sunken_sanctum'
  | 'rift'
  | 'frontier_bastion'
  | 'warfront'
  | 'world_boss'
  | 'tavern'
  | 'library'
  | 'atelier'
  | 'ashwatch_camp'
  | 'cinder_springs'
  | 'foundry_viaduct'
  | 'ashen_raid'
  | 'sunbrook_village'
  | 'highland_watch'
  | 'bonechill_barrows'
  | 'guild_sanctuary';

export type AcousticSpaceKind = 'cozy' | 'hall' | 'cathedral';

export interface MusicTrackMeta {
  id: MusicTrackId;
  title: string;
  vibe: string;
}

export type InstrumentKind =
  | 'glock'
  | 'piano'
  | 'strings'
  | 'flute'
  | 'pizz'
  | 'guitar'
  | 'bass'
  | 'waterbell'
  | 'celesta'
  | 'oud'
  | 'harp'
  | 'accordion'
  | 'oboe'
  | 'violin'
  | 'cello'
  | 'horn'
  | 'brass_ens'
  | 'pipe_organ'
  | 'musicbox'
  | 'marimba'
  | 'harpsichord'
  | 'choir'
  | 'epiano'
  | 'vibes'
  | 'panflute'
  | 'harmonica'
  | 'steel_guitar'
  | 'ebass'
  | 'fantasia'
  | 'overdrive_guitar';

export type PercKind =
  | 'kick'
  | 'snare'
  | 'tamb'
  | 'wood'
  | 'triangle'
  | 'goblet'
  | 'anvil'
  | 'timpani'
  | 'shaker'
  | 'chime'
  | 'cymbal'
  | 'hat_closed'
  | 'hat_open'
  | 'ride'
  | 'rim';

export type ArticulationKind = 'legato' | 'staccato' | 'accent' | 'grace';

export interface NoteEvent {
  /** Beat position within the loop (0-indexed quarter notes) */
  beat: number;
  /** MIDI note number (60 = C4) */
  midi: number;
  /** Duration in beats */
  dur: number;
  /** Relative loudness (0..1) */
  vel?: number;
  inst: InstrumentKind;
  /** Optional explicit stereo pan override (-1..1); defaults to orchestral stage placement */
  pan?: number;
  /** Optional legato scoop/portamento origin MIDI pitch */
  slideFrom?: number;
  /** Optional expressive phrasing articulation */
  articulation?: ArticulationKind;
}

export interface PercEvent {
  beat: number;
  kind: PercKind;
  vel?: number;
  /** Optional MIDI pitch (used by pitched timpani, wind-chimes, and dual-pitch woodblocks) */
  midi?: number;
  /** Optional stereo pan override (-1..1) */
  pan?: number;
}

export interface TrackSectionMarker {
  name: string;
  startBeat: number;
}

export interface TrackComposition extends MusicTrackMeta {
  bpm: number;
  /** Total composition beat span (0 <= event.beat < loopBeats) */
  loopBeats: number;
  /**
   * Optional one-time opening intro length in beats (e.g. 16 = 4-bar OSMS intro).
   * Beats [0, introBeats) play once on track start; beats [introBeats, loopBeats) repeat seamlessly.
   */
  introBeats?: number;
  /** Studio mastering acoustic room profile (cozy studio room, symphonic hall, or shimmering cathedral) */
  acousticSpace?: AcousticSpaceKind;
  /** Wet concert-hall reverb blend (0..0.75) */
  reverbMix: number;
  /** Musical stereo ping-pong delay blend (0..0.42) */
  delayMix: number;
  /** Delay subdivision in beats (defaults to 0.75 = dotted 8th) */
  delayBeats?: number;
  /** Optional light 8th-note swing offset in beats (0 = straight, 0.03..0.09 = playful bounce) */
  swing?: number;
  /** Optional labeled sections for form structure & debugging */
  sections?: TrackSectionMarker[];
  notes: NoteEvent[];
  perc: PercEvent[];
}

export interface TrackBus {
  dry: GainNode;
  hall: GainNode;
  delay: GainNode;
}

export interface StageMixConfig {
  pan: number;
  dry: number;
  hall: number;
  delay: number;
  /** Optional subtle stereo pan drift across pitch range (like a concert piano/harp) */
  keyPanSpread?: number;
}

/**
 * Virtual chamber orchestra seating chart and per-instrument spatial send balance.
 * Bass & low percussion stay dry and centered for punch; solo winds/strings/bells bloom in hall & echo.
 */
export const INSTRUMENT_STAGE: Record<InstrumentKind, StageMixConfig> = {
  bass: { pan: 0.0, dry: 1.0, hall: 0.08, delay: 0.0 },
  ebass: { pan: 0.0, dry: 1.0, hall: 0.08, delay: 0.0 },
  piano: { pan: -0.12, dry: 0.92, hall: 0.42, delay: 0.12, keyPanSpread: 0.22 },
  epiano: { pan: -0.16, dry: 0.90, hall: 0.48, delay: 0.18, keyPanSpread: 0.20 },
  vibes: { pan: 0.24, dry: 0.88, hall: 0.56, delay: 0.28, keyPanSpread: 0.22 },
  harp: { pan: -0.36, dry: 0.84, hall: 0.62, delay: 0.34, keyPanSpread: 0.16 },
  guitar: { pan: 0.30, dry: 0.95, hall: 0.32, delay: 0.12 },
  steel_guitar: { pan: 0.28, dry: 0.95, hall: 0.34, delay: 0.14 },
  overdrive_guitar: { pan: 0.26, dry: 0.92, hall: 0.42, delay: 0.22 },
  oud: { pan: 0.26, dry: 0.94, hall: 0.38, delay: 0.16 },
  pizz: { pan: -0.28, dry: 0.96, hall: 0.28, delay: 0.08 },
  marimba: { pan: 0.32, dry: 0.94, hall: 0.34, delay: 0.18, keyPanSpread: 0.18 },
  harpsichord: { pan: 0.26, dry: 0.94, hall: 0.36, delay: 0.14 },
  flute: { pan: -0.08, dry: 0.88, hall: 0.54, delay: 0.24 },
  panflute: { pan: -0.12, dry: 0.86, hall: 0.60, delay: 0.28 },
  harmonica: { pan: 0.14, dry: 0.90, hall: 0.46, delay: 0.18 },
  oboe: { pan: 0.12, dry: 0.88, hall: 0.52, delay: 0.20 },
  violin: { pan: -0.20, dry: 0.86, hall: 0.58, delay: 0.20 },
  cello: { pan: 0.22, dry: 0.88, hall: 0.54, delay: 0.14 },
  accordion: { pan: 0.18, dry: 0.92, hall: 0.36, delay: 0.10 },
  horn: { pan: -0.24, dry: 0.82, hall: 0.62, delay: 0.16 },
  brass_ens: { pan: -0.18, dry: 0.84, hall: 0.60, delay: 0.14 },
  pipe_organ: { pan: 0.0, dry: 0.78, hall: 0.78, delay: 0.18 },
  strings: { pan: 0.0, dry: 0.78, hall: 0.74, delay: 0.14 },
  choir: { pan: 0.0, dry: 0.72, hall: 0.82, delay: 0.22 },
  fantasia: { pan: 0.0, dry: 0.74, hall: 0.80, delay: 0.36 },
  glock: { pan: 0.20, dry: 0.84, hall: 0.60, delay: 0.38, keyPanSpread: 0.24 },
  celesta: { pan: -0.18, dry: 0.82, hall: 0.64, delay: 0.42, keyPanSpread: 0.24 },
  musicbox: { pan: 0.18, dry: 0.82, hall: 0.66, delay: 0.46, keyPanSpread: 0.26 },
  waterbell: { pan: 0.14, dry: 0.80, hall: 0.68, delay: 0.48, keyPanSpread: 0.28 }
};

const PERC_STAGE: Record<PercKind, StageMixConfig> = {
  kick: { pan: 0.0, dry: 1.0, hall: 0.12, delay: 0.0 },
  timpani: { pan: -0.18, dry: 0.92, hall: 0.38, delay: 0.0 },
  snare: { pan: 0.08, dry: 0.96, hall: 0.26, delay: 0.04 },
  rim: { pan: 0.12, dry: 0.96, hall: 0.26, delay: 0.06 },
  hat_closed: { pan: -0.22, dry: 0.96, hall: 0.20, delay: 0.04 },
  hat_open: { pan: -0.22, dry: 0.92, hall: 0.28, delay: 0.08 },
  ride: { pan: 0.28, dry: 0.88, hall: 0.40, delay: 0.10 },
  goblet: { pan: -0.14, dry: 0.96, hall: 0.26, delay: 0.08 },
  wood: { pan: 0.24, dry: 0.96, hall: 0.24, delay: 0.14 },
  tamb: { pan: 0.32, dry: 0.92, hall: 0.32, delay: 0.10 },
  shaker: { pan: -0.30, dry: 0.92, hall: 0.24, delay: 0.06 },
  triangle: { pan: -0.34, dry: 0.86, hall: 0.56, delay: 0.30 },
  chime: { pan: 0.38, dry: 0.82, hall: 0.68, delay: 0.44 },
  anvil: { pan: 0.26, dry: 0.88, hall: 0.48, delay: 0.18 },
  cymbal: { pan: -0.22, dry: 0.84, hall: 0.58, delay: 0.14 }
};

export function midiToFreq(midi: number): number {
  const safeMidi = Number.isFinite(midi) ? Math.max(12, Math.min(115, midi)) : 60;
  return 440 * Math.pow(2, (safeMidi - 69) / 12);
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function safeExpTarget(val: number): number {
  return Math.max(0.0001, Number.isFinite(val) ? val : 0.0001);
}

type WaveProfileName =
  | 'flute'
  | 'oboe'
  | 'violin'
  | 'cello'
  | 'strings'
  | 'piano'
  | 'epiano'
  | 'harp'
  | 'guitar'
  | 'overdrive_guitar'
  | 'accordion'
  | 'harmonica'
  | 'horn'
  | 'brass_ens'
  | 'pipe_organ'
  | 'harpsichord'
  | 'oud'
  | 'choir'
  | 'bass'
  | 'marimba';

/**
 * Harmonic sine-partial amplitudes (index 0 = DC, index 1 = fundamental, index 2 = 2nd harmonic, ...).
 * Modeled after real acoustic spectral envelopes so tones sound warm and organic rather than harsh.
 */
const HARMONIC_PROFILES: Record<WaveProfileName, number[]> = {
  flute: [0, 1.0, 0.28, 0.09, 0.028, 0.01],
  oboe: [0, 0.44, 0.74, 0.96, 0.68, 0.42, 0.24, 0.12, 0.055, 0.025],
  violin: [0, 1.0, 0.72, 0.56, 0.40, 0.32, 0.23, 0.16, 0.10, 0.065, 0.038, 0.02],
  cello: [0, 1.0, 0.84, 0.52, 0.34, 0.20, 0.12, 0.07, 0.038, 0.018],
  strings: [0, 1.0, 0.62, 0.42, 0.28, 0.19, 0.13, 0.085, 0.055, 0.032, 0.018],
  piano: [0, 1.0, 0.54, 0.32, 0.21, 0.14, 0.09, 0.058, 0.036, 0.022, 0.012],
  epiano: [0, 1.0, 0.24, 0.14, 0.05, 0.02, 0.01],
  harp: [0, 1.0, 0.46, 0.22, 0.11, 0.06, 0.032, 0.016, 0.008],
  guitar: [0, 1.0, 0.64, 0.38, 0.22, 0.13, 0.075, 0.04, 0.02],
  overdrive_guitar: [0, 0.92, 0.78, 0.72, 0.54, 0.44, 0.34, 0.24, 0.16, 0.11, 0.07],
  accordion: [0, 0.86, 0.66, 0.58, 0.45, 0.34, 0.26, 0.19, 0.13, 0.085, 0.05, 0.03],
  harmonica: [0, 0.95, 0.62, 0.74, 0.38, 0.42, 0.22, 0.16, 0.09, 0.05],
  horn: [0, 1.0, 0.78, 0.56, 0.35, 0.19, 0.095, 0.045, 0.02],
  brass_ens: [0, 0.95, 0.88, 0.74, 0.56, 0.40, 0.26, 0.16, 0.09, 0.05],
  pipe_organ: [0, 1.0, 0.72, 0.48, 0.64, 0.18, 0.36, 0.12, 0.28, 0.08, 0.12],
  harpsichord: [0, 0.62, 0.80, 0.74, 0.60, 0.48, 0.36, 0.28, 0.21, 0.15, 0.105, 0.075, 0.05],
  oud: [0, 0.86, 0.76, 0.64, 0.48, 0.33, 0.20, 0.12, 0.065, 0.03],
  choir: [0, 1.0, 0.56, 0.40, 0.28, 0.20, 0.14, 0.085, 0.048, 0.024],
  bass: [0, 1.0, 0.46, 0.17, 0.065, 0.024],
  // Rosewood marimba bars are arch-tuned so the primary overtone lands at 4x (two octaves above fundamental)
  marimba: [0, 1.0, 0.05, 0.025, 0.24, 0.018, 0.008]
};

const FALLBACK_OSC_TYPE: Record<WaveProfileName, OscillatorType> = {
  flute: 'sine',
  oboe: 'sawtooth',
  violin: 'sawtooth',
  cello: 'sawtooth',
  strings: 'sawtooth',
  piano: 'triangle',
  epiano: 'sine',
  harp: 'triangle',
  guitar: 'triangle',
  overdrive_guitar: 'sawtooth',
  accordion: 'sawtooth',
  harmonica: 'sawtooth',
  horn: 'sawtooth',
  brass_ens: 'sawtooth',
  pipe_organ: 'sawtooth',
  harpsichord: 'sawtooth',
  oud: 'sawtooth',
  choir: 'triangle',
  bass: 'triangle',
  marimba: 'sine'
};

export interface OrchestralMasterGraph {
  dryMix: GainNode;
  hallSend: GainNode;
  delaySend: GainNode;
  hallWetGain: GainNode;
  delayWetGain: GainNode;
  warmFilter: BiquadFilterNode;
  duckGain: GainNode;
  masterGain: GainNode;
  setDelayTime: (delaySec: number, now: number) => void;
}

/**
 * Shared synthesis resources bound to one AudioContext (cached PeriodicWaves,
 * stereo concert-hall impulse, one-shot acoustic transient noise buffer, and master studio bus).
 */
export class OrchestralSynth {
  private readonly waves = new Map<WaveProfileName, PeriodicWave>();
  private readonly physicalBank: PhysicalSampleBank;
  private noiseBuffer: AudioBuffer | null = null;
  private voiceWindows: Array<{ start: number; end: number }> = [];
  private readonly maxConcurrentVoices = 48;

  constructor(private readonly ctx: AudioContext) {
    this.physicalBank = new PhysicalSampleBank(ctx);
    this.buildPeriodicWaves();
  }

  public isPhysicalSamplingActive(): boolean {
    return this.physicalBank.isSupported();
  }

  public getActiveVoiceCount(): number {
    const now = this.ctx.currentTime;
    this.pruneVoiceWindows(now);
    return this.voiceWindows.length;
  }

  private pruneVoiceWindows(now: number): void {
    if (this.voiceWindows.length === 0) return;
    let keep = 0;
    for (let i = 0; i < this.voiceWindows.length; i++) {
      if (this.voiceWindows[i].end > now) {
        this.voiceWindows[keep++] = this.voiceWindows[i];
      }
    }
    this.voiceWindows.length = keep;
  }

  private countOverlappingVoices(when: number): number {
    this.pruneVoiceWindows(this.ctx.currentTime);
    let count = 0;
    for (let i = 0; i < this.voiceWindows.length; i++) {
      const w = this.voiceWindows[i];
      if (w.start <= when + 0.01 && w.end > when) {
        count += 1;
      }
    }
    return count;
  }

  private buildPeriodicWaves(): void {
    if (typeof this.ctx.createPeriodicWave !== 'function') return;
    for (const [name, imagValues] of Object.entries(HARMONIC_PROFILES) as Array<
      [WaveProfileName, number[]]
    >) {
      try {
        const real = new Float32Array(imagValues.length);
        const imag = new Float32Array(imagValues);
        const wave = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
        this.waves.set(name, wave);
      } catch {
        // Fallback gracefully to built-in oscillator types if PeriodicWave is restricted
      }
    }
  }

  private applyWave(osc: OscillatorNode, profile: WaveProfileName): void {
    const wave = this.waves.get(profile);
    if (wave && typeof osc.setPeriodicWave === 'function') {
      osc.setPeriodicWave(wave);
    } else {
      osc.type = FALLBACK_OSC_TYPE[profile];
    }
  }

  private createPannerOrPass(pan: number): AudioNode {
    const clampedPan = clamp(pan, -0.85, 0.85);
    if (typeof this.ctx.createStereoPanner === 'function') {
      try {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = clampedPan;
        return panner;
      } catch {
        // Fallback to unity gain passthrough
      }
    }
    const g = this.ctx.createGain();
    g.gain.value = 1;
    return g;
  }

  private routeToTrackBus(
    source: AudioNode,
    bus: TrackBus,
    stage: StageMixConfig,
    panOverride?: number,
    midi?: number
  ): void {
    let pan = panOverride !== undefined ? panOverride : stage.pan;
    if (panOverride === undefined && stage.keyPanSpread && midi !== undefined) {
      const normalizedKey = clamp((midi - 66) / 24, -1, 1);
      pan = clamp(pan + normalizedKey * stage.keyPanSpread, -0.75, 0.75);
    }
    const panNode = this.createPannerOrPass(pan);
    source.connect(panNode);

    if (stage.dry > 0.001) {
      if (stage.dry >= 0.99) {
        panNode.connect(bus.dry);
      } else {
        const dg = this.ctx.createGain();
        dg.gain.value = stage.dry;
        panNode.connect(dg);
        dg.connect(bus.dry);
      }
    }

    if (stage.hall > 0.001) {
      const hg = this.ctx.createGain();
      hg.gain.value = stage.hall;
      panNode.connect(hg);
      hg.connect(bus.hall);
    }

    if (stage.delay > 0.001) {
      const eg = this.ctx.createGain();
      eg.gain.value = stage.delay;
      panNode.connect(eg);
      eg.connect(bus.delay);
    }
  }

  /**
   * Builds the master studio mixing chain:
   * - Clean dry bus
   * - Low-cut stereo concert hall convolver (early reflections + warm damped diffuse tail)
   * - Tempo-synced stereo ping-pong musical echo delay (filtered warm at 2.6kHz)
   * - Subsonic cleanup HPF + warm analog low-shelf + outdoor/indoor acoustic filter + glue compressor
   */
  public createMasterGraph(initialMasterGain: number, isInterior: boolean): OrchestralMasterGraph {
    const ctx = this.ctx;

    const masterGain = ctx.createGain();
    masterGain.gain.value = Math.max(0.0001, initialMasterGain);

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.ratio.value = 2.8;
    comp.attack.value = 0.012;
    comp.release.value = 0.22;

    const warmFilter = ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = isInterior ? 2150 : 11800;
    warmFilter.Q.value = 0.55;

    const warmShelf = ctx.createBiquadFilter();
    warmShelf.type = 'lowshelf';
    warmShelf.frequency.value = 175;
    warmShelf.gain.value = 1.8;

    const subClean = ctx.createBiquadFilter();
    subClean.type = 'highpass';
    subClean.frequency.value = 34;

    const dryMix = ctx.createGain();
    dryMix.gain.value = 0.90;

    const hallSend = ctx.createGain();
    hallSend.gain.value = 1.0;

    const hallWetGain = ctx.createGain();
    hallWetGain.gain.value = 0.44;

    try {
      const hallHPF = ctx.createBiquadFilter();
      hallHPF.type = 'highpass';
      hallHPF.frequency.value = 210;

      const reverb = ctx.createConvolver();
      reverb.buffer = this.createConcertHallImpulse(2.15, 2.45);

      hallSend.connect(hallHPF);
      hallHPF.connect(reverb);
      reverb.connect(hallWetGain);
      hallWetGain.connect(subClean);
    } catch {
      // Convolver unsupported — skip hall wet bus gracefully
    }

    const delaySend = ctx.createGain();
    delaySend.gain.value = 1.0;

    const delayWetGain = ctx.createGain();
    delayWetGain.gain.value = 0.16;

    let delayL: DelayNode | null = null;
    let delayR: DelayNode | null = null;

    if (typeof ctx.createDelay === 'function') {
      try {
        const delayHPF = ctx.createBiquadFilter();
        delayHPF.type = 'highpass';
        delayHPF.frequency.value = 360;

        const delayLPF = ctx.createBiquadFilter();
        delayLPF.type = 'lowpass';
        delayLPF.frequency.value = 2750;

        delayL = ctx.createDelay(2.0);
        delayR = ctx.createDelay(2.0);
        delayL.delayTime.value = 0.38;
        delayR.delayTime.value = 0.57;

        const fbL = ctx.createGain();
        const fbR = ctx.createGain();
        fbL.gain.value = 0.28;
        fbR.gain.value = 0.24;

        const panL = this.createPannerOrPass(-0.58);
        const panR = this.createPannerOrPass(0.58);

        delaySend.connect(delayHPF);
        delayHPF.connect(delayLPF);
        delayLPF.connect(delayL);
        delayLPF.connect(delayR);

        // Gentle stereo cross-feedback ping-pong
        delayL.connect(fbL);
        fbL.connect(delayR);
        delayR.connect(fbR);
        fbR.connect(delayL);

        delayL.connect(panL);
        delayR.connect(panR);
        panL.connect(delayWetGain);
        panR.connect(delayWetGain);
        delayWetGain.connect(subClean);
      } catch {
        delayL = null;
        delayR = null;
      }
    }

    const duckGain = ctx.createGain();
    duckGain.gain.value = 1.0;

    dryMix.connect(subClean);
    subClean.connect(warmShelf);
    warmShelf.connect(warmFilter);
    warmFilter.connect(comp);
    comp.connect(duckGain);
    duckGain.connect(masterGain);
    masterGain.connect(ctx.destination);

    const setDelayTime = (delaySec: number, now: number): void => {
      const safeSec = clamp(Number.isFinite(delaySec) ? delaySec : 0.38, 0.14, 0.85);
      if (delayL && delayR) {
        try {
          delayL.delayTime.setTargetAtTime(safeSec, now, 0.08);
          delayR.delayTime.setTargetAtTime(clamp(safeSec * 1.48, 0.2, 1.25), now, 0.08);
        } catch {
          delayL.delayTime.value = safeSec;
          delayR.delayTime.value = clamp(safeSec * 1.48, 0.2, 1.25);
        }
      }
    };

    return {
      dryMix,
      hallSend,
      delaySend,
      hallWetGain,
      delayWetGain,
      warmFilter,
      duckGain,
      masterGain,
      setDelayTime
    };
  }

  /**
   * Generates a lush stereo chamber-concert-hall impulse response with natural early wall reflections
   * (distinct left/right reflection times for spatial width) + warmly damped diffuse reverberation tail.
   */
  private createConcertHallImpulse(durationSec: number, decay: number): AudioBuffer {
    const sr = this.ctx.sampleRate;
    const len = Math.max(1024, Math.floor(sr * durationSec));
    const impulse = this.ctx.createBuffer(2, len, sr);

    const earlyReflections: Array<[number, number, number]> = [
      // [delayMs, leftAmp, rightAmp]
      [11, 0.34, 0.18],
      [19, 0.16, 0.32],
      [29, 0.28, 0.21],
      [41, 0.18, 0.27],
      [56, 0.22, 0.17],
      [73, 0.15, 0.20]
    ];

    // Deterministic LCG PRNG for smooth, consistent stereo hall sheen across sessions
    let seed = 0x5f3759df;
    const nextRand = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed / 0xffffffff) * 2 - 1;
    };

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp1 = 0;
      let lp2 = 0;

      for (let i = 0; i < len; i++) {
        const t = i / len;
        // Progressive high-frequency air absorption as the hall tail decays
        const damp = 0.56 + 0.36 * t;
        const white = nextRand();
        lp1 = lp1 * damp + white * (1 - damp);
        lp2 = lp2 * (damp * 0.85) + lp1 * (1 - damp * 0.85);
        // Gentle pre-delay swell over first 24ms so dry attacks stay crystal clear
        const preFade = i < sr * 0.024 ? i / (sr * 0.024) : 1;
        data[i] = lp2 * Math.pow(1 - t, decay) * 0.44 * preFade;
      }

      for (const [ms, ampL, ampR] of earlyReflections) {
        const idx = Math.floor((ms / 1000) * sr);
        if (idx >= 0 && idx < len - 3) {
          const amp = ch === 0 ? ampL : ampR;
          data[idx] += amp * 0.45;
          data[idx + 1] += amp * 0.25;
          data[idx + 2] -= amp * 0.12;
        }
      }
    }

    return impulse;
  }

  /**
   * Cached one-shot pink/warm noise buffer used ONLY for brief acoustic attack transients
   * (flute breath chiff, piano hammer tap, guitar pick snap, snare wires, tambourine jingles).
   * Never looped (`src.loop = false` strictly enforced everywhere).
   */
  private getTransientNoiseBuffer(): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.max(2048, Math.floor(this.ctx.sampleRate * 1.5));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.995 * b0 + white * 0.032;
      b1 = 0.980 * b1 + white * 0.038;
      b2 = 0.940 * b2 + white * 0.055;
      data[i] = clamp((b0 + b1 + b2 + white * 0.03) * 2.0, -1, 1);
    }
    this.noiseBuffer = buf;
    return buf;
  }

  private playTransientBurst(
    dest: AudioNode,
    when: number,
    durSec: number,
    filterType: BiquadFilterType,
    freqHz: number,
    q: number,
    peakGain: number
  ): void {
    const src = this.ctx.createBufferSource();
    src.buffer = this.getTransientNoiseBuffer();
    src.loop = false;

    const flt = this.ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(clamp(freqHz, 80, 14000), when);
    flt.Q.value = q;

    const g = this.ctx.createGain();
    const peak = Math.max(0.0004, peakGain);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(peak, when + Math.min(0.006, durSec * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, when + Math.max(0.015, durSec));

    src.connect(flt);
    flt.connect(g);
    g.connect(dest);

    const offset = Math.random() * 0.9;
    src.start(when, offset, Math.max(0.02, durSec + 0.01));
  }

  private trackVoiceLifecycle(osc: OscillatorNode, outputNode: AudioNode): void {
    let released = false;
    const release = (): void => {
      if (released) return;
      released = true;
      try {
        outputNode.disconnect();
      } catch {
        // Already disconnected
      }
    };
    try {
      osc.onended = release;
    } catch {
      // Mock OscillatorNode without onended setter
    }
  }

  private schedulePitch(
    osc: OscillatorNode,
    freq: number,
    when: number,
    slideFromMidi?: number,
    slideSec = 0.045
  ): void {
    if (slideFromMidi !== undefined && Number.isFinite(slideFromMidi)) {
      const startFreq = midiToFreq(slideFromMidi);
      osc.frequency.setValueAtTime(startFreq, when);
      osc.frequency.exponentialRampToValueAtTime(freq, when + slideSec);
    } else {
      osc.frequency.setValueAtTime(freq, when);
    }
  }

  private tryTriggerPhysicalSample(
    bus: TrackBus,
    inst: PhysicalInstrumentKind,
    ev: NoteEvent,
    stage: StageMixConfig,
    when: number,
    effDur: number,
    velScaled: number
  ): boolean {
    const anchor = this.physicalBank.getNearestAnchor(inst, ev.midi);
    if (!anchor) return false;

    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = anchor.buffer;
    src.loop = false;
    if (src.playbackRate) {
      src.playbackRate.setValueAtTime(anchor.playbackRate, when);
    }

    const gainScaleMap: Record<PhysicalInstrumentKind, number> = {
      piano: 0.42,
      harp: 0.40,
      guitar: 0.36,
      pizz: 0.42,
      oud: 0.34,
      harpsichord: 0.26,
      marimba: 0.44
    };
    const releaseMap: Record<PhysicalInstrumentKind, number> = {
      piano: 0.42,
      harp: 0.68,
      guitar: 0.26,
      pizz: 0.12,
      oud: 0.22,
      harpsichord: 0.18,
      marimba: 0.22
    };
    const brightBaseMap: Record<PhysicalInstrumentKind, number> = {
      piano: 1400,
      harp: 1800,
      guitar: 1500,
      pizz: 1600,
      oud: 1500,
      harpsichord: 3400,
      marimba: 2200
    };

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    const brightHz = clamp(brightBaseMap[inst] + velScaled * 4600, 1200, 9200);
    lp.frequency.setValueAtTime(brightHz, when);

    const out = ctx.createGain();
    const peakGain = Math.max(0.0004, velScaled * gainScaleMap[inst]);
    const releaseSec = releaseMap[inst];
    const bufDur = Number.isFinite(anchor.buffer.duration)
      ? anchor.buffer.duration
      : anchor.buffer.length / Math.max(1, anchor.buffer.sampleRate || ctx.sampleRate || 44100);
    const maxPlaySec = Math.max(
      0.08,
      Math.min(bufDur / Math.max(0.25, anchor.playbackRate), effDur + releaseSec)
    );
    const holdUntil = Math.max(when + 0.02, when + Math.min(effDur, maxPlaySec * 0.78));
    const endTime = Math.max(holdUntil + 0.04, when + maxPlaySec);

    out.gain.setValueAtTime(0.0001, when);
    out.gain.linearRampToValueAtTime(peakGain, when + 0.004);
    out.gain.setValueAtTime(peakGain, holdUntil);
    out.gain.exponentialRampToValueAtTime(0.0004, endTime);

    src.connect(lp);
    lp.connect(out);
    this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);

    try {
      src.onended = () => {
        try {
          out.disconnect();
        } catch {
          // Already disconnected
        }
      };
    } catch {
      // Mock BufferSourceNode without onended setter
    }

    src.start(when);
    src.stop(endTime + 0.03);
    return true;
  }

  public triggerNote(
    bus: TrackBus,
    ev: NoteEvent,
    when: number,
    durSec: number,
    vel: number
  ): void {
    const ctx = this.ctx;
    const freq = midiToFreq(ev.midi);
    const inst = ev.inst;
    const v = clamp(vel, 0.02, 1.0);
    const d = Math.max(0.06, durSec);

    // Soft polyphony protection for mobile CPU safety: drop only very quiet inner accompaniment
    // notes if the concurrent voice pool at `when` is saturated during rapid transitions.
    if (this.countOverlappingVoices(when) >= this.maxConcurrentVoices && v < 0.28) {
      return;
    }

    const stage = INSTRUMENT_STAGE[inst];
    const isStaccato = ev.articulation === 'staccato';
    const isAccent = ev.articulation === 'accent';
    const isGrace = ev.articulation === 'grace';
    const velScaled = v * (isAccent ? 1.15 : isGrace ? 0.72 : 1.0);
    const effDur = isStaccato ? Math.min(d, 0.24) : d;
    this.voiceWindows.push({ start: when, end: when + effDur + 0.45 });

    if (
      inst === 'piano' ||
      inst === 'harp' ||
      inst === 'guitar' ||
      inst === 'pizz' ||
      inst === 'oud' ||
      inst === 'harpsichord' ||
      inst === 'marimba'
    ) {
      if (this.tryTriggerPhysicalSample(bus, inst, ev, stage, when, effDur, velScaled)) {
        return;
      }
    }

    // ------------------------------------------------------------------------
    // 1. GLOCKENSPIEL / MUSIC BOX — Euler-Bernoulli metal bar partials (1, 2.756, 5.404)
    // ------------------------------------------------------------------------
    if (inst === 'glock') {
      const osc = ctx.createOscillator();
      const p2 = ctx.createOscillator();
      const p3 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const g3 = ctx.createGain();
      const out = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);

      p2.type = 'sine';
      p2.frequency.setValueAtTime(Math.min(16000, freq * 2.756), when);
      g2.gain.setValueAtTime(velScaled * 0.14, when);
      g2.gain.exponentialRampToValueAtTime(0.0002, when + 0.22);

      p3.type = 'sine';
      p3.frequency.setValueAtTime(Math.min(18000, freq * 5.404), when);
      g3.gain.setValueAtTime(velScaled * 0.045, when);
      g3.gain.exponentialRampToValueAtTime(0.0002, when + 0.085);

      const tail = Math.min(1.15, effDur + 0.65);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.36, when + 0.003);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(out);
      p2.connect(g2);
      g2.connect(out);
      p3.connect(g3);
      g3.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);

      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      p2.start(when);
      p3.start(when);
      osc.stop(when + tail + 0.05);
      p2.stop(when + 0.26);
      p3.stop(when + 0.11);
      return;
    }

    // ------------------------------------------------------------------------
    // 2. PARISIAN CELESTA — Soft velvet hammer + luminous bell bloom
    // ------------------------------------------------------------------------
    if (inst === 'celesta') {
      const osc = ctx.createOscillator();
      const oct = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const octG = ctx.createGain();
      const bellG = ctx.createGain();
      const out = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);

      oct.type = 'sine';
      oct.frequency.setValueAtTime(Math.min(15000, freq * 2.0), when);
      octG.gain.setValueAtTime(velScaled * 0.11, when);
      octG.gain.exponentialRampToValueAtTime(0.0002, when + 0.38);

      bell.type = 'sine';
      bell.frequency.setValueAtTime(Math.min(17000, freq * 3.98), when);
      bellG.gain.setValueAtTime(velScaled * 0.055, when);
      bellG.gain.exponentialRampToValueAtTime(0.0002, when + 0.18);

      const tail = Math.min(1.25, effDur + 0.58);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.34, when + 0.007);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(out);
      oct.connect(octG);
      octG.connect(out);
      bell.connect(bellG);
      bellG.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);

      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      oct.start(when);
      bell.start(when);
      osc.stop(when + tail + 0.05);
      oct.stop(when + 0.42);
      bell.stop(when + 0.22);
      return;
    }

    // ------------------------------------------------------------------------
    // 3. WATERBELL — Shimmering aqueous chime with liquid pitch bloom
    // ------------------------------------------------------------------------
    if (inst === 'waterbell') {
      const osc = ctx.createOscillator();
      const drop = ctx.createOscillator();
      const dropG = ctx.createGain();
      const out = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.986, when);
      osc.frequency.exponentialRampToValueAtTime(freq, when + 0.024);

      drop.type = 'sine';
      drop.frequency.setValueAtTime(Math.min(16500, freq * 3.0), when);
      dropG.gain.setValueAtTime(velScaled * 0.11, when);
      dropG.gain.exponentialRampToValueAtTime(0.0002, when + 0.14);

      const tail = Math.min(1.1, effDur + 0.42);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.35, when + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(out);
      drop.connect(dropG);
      dropG.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);

      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      drop.start(when);
      osc.stop(when + tail + 0.05);
      drop.stop(when + 0.18);
      return;
    }

    // ------------------------------------------------------------------------
    // 4. CONCERT GRAND PIANO — Triple-strung warmth + felt hammer transient + velocity tone
    // ------------------------------------------------------------------------
    if (inst === 'piano') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc2G = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc1, 'piano');
      this.applyWave(osc2, 'piano');
      osc1.frequency.setValueAtTime(freq, when);
      // Slight triple-string unison shimmer (+1.6 cents)
      osc2.frequency.setValueAtTime(freq * 1.00095, when);
      osc2G.gain.value = 0.36;

      // Louder velocity opens hammer brightness naturally
      const brightStart = clamp(freq * (4.2 + velScaled * 4.8), 1100, 6200);
      const brightEnd = clamp(freq * 1.85, 520, 2200);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(brightStart, when);
      lp.frequency.exponentialRampToValueAtTime(brightEnd, when + Math.min(1.4, effDur + 0.4));

      const tail = Math.min(1.8, effDur + 0.52);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.42, when + 0.008);
      out.gain.exponentialRampToValueAtTime(safeExpTarget(velScaled * 0.18), when + Math.min(0.45, effDur * 0.55));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc1.connect(lp);
      osc2.connect(osc2G);
      osc2G.connect(lp);
      lp.connect(out);

      // Subtle warm felt-hammer tap transient
      this.playTransientBurst(lp, when, 0.018, 'bandpass', clamp(freq * 2.2, 420, 2400), 1.4, velScaled * 0.075);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + tail + 0.05);
      osc2.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 5. CONCERT HARP — Luminous golden plucked strings with woody soundboard glow
    // ------------------------------------------------------------------------
    if (inst === 'harp') {
      const osc = ctx.createOscillator();
      const air = ctx.createOscillator();
      const airG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'harp');
      osc.frequency.setValueAtTime(freq, when);

      air.type = 'sine';
      air.frequency.setValueAtTime(Math.min(14000, freq * 2.0), when);
      airG.gain.setValueAtTime(velScaled * 0.16, when);
      airG.gain.exponentialRampToValueAtTime(0.0002, when + 0.24);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 6.5, 1400, 6400), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 2.1, 600, 2600), when + Math.min(0.95, effDur + 0.3));

      const tail = Math.min(2.1, effDur + 0.82);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.40, when + 0.007);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      air.connect(airG);
      airG.connect(lp);
      lp.connect(out);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      air.start(when);
      osc.stop(when + tail + 0.05);
      air.stop(when + 0.28);
      return;
    }

    // ------------------------------------------------------------------------
    // 6. CHAMBER LEGATO STRINGS — True Stereo Chorused Section Swell
    // ------------------------------------------------------------------------
    if (inst === 'strings') {
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();
      const panL = this.createPannerOrPass(-0.46);
      const panR = this.createPannerOrPass(0.46);

      this.applyWave(oscL, 'strings');
      this.applyWave(oscR, 'strings');
      // Warm orchestral ensemble detuning (±6.5 cents)
      oscL.frequency.setValueAtTime(freq * 0.9962, when);
      oscR.frequency.setValueAtTime(freq * 1.0038, when);

      const atk = Math.min(0.52, effDur * 0.34);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(760, when);
      lp.frequency.linearRampToValueAtTime(clamp(1650 + velScaled * 950, 1200, 3200), when + Math.min(0.85, effDur * 0.48));
      lp.frequency.linearRampToValueAtTime(920, when + effDur + 0.42);

      const tail = effDur + 0.52;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.22, when + atk);
      out.gain.setValueAtTime(velScaled * 0.19, when + Math.max(atk, effDur * 0.74));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      oscL.connect(panL);
      oscR.connect(panR);
      panL.connect(lp);
      panR.connect(lp);
      lp.connect(out);

      // Route already-stereo-spread strings directly into dry/hall/delay sends
      const dg = ctx.createGain();
      dg.gain.value = stage.dry;
      out.connect(dg);
      dg.connect(bus.dry);

      const hg = ctx.createGain();
      hg.gain.value = stage.hall;
      out.connect(hg);
      hg.connect(bus.hall);

      const eg = ctx.createGain();
      eg.gain.value = stage.delay;
      out.connect(eg);
      eg.connect(bus.delay);

      this.trackVoiceLifecycle(oscL, out);
      oscL.start(when);
      oscR.start(when);
      oscL.stop(when + tail + 0.05);
      oscR.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 7. ETHEREAL CHAMBER CHOIR — Dual Vocal Formants (Ah/Oh) in Stereo
    // ------------------------------------------------------------------------
    if (inst === 'choir') {
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      const form1 = ctx.createBiquadFilter();
      const form2 = ctx.createBiquadFilter();
      const f2Gain = ctx.createGain();
      const out = ctx.createGain();
      const panL = this.createPannerOrPass(-0.42);
      const panR = this.createPannerOrPass(0.42);

      this.applyWave(oscL, 'choir');
      this.applyWave(oscR, 'choir');
      oscL.frequency.setValueAtTime(freq * 0.997, when);
      oscR.frequency.setValueAtTime(freq * 1.003, when);

      // Warm "Oh/Ah" cathedral choir vocal formants
      form1.type = 'bandpass';
      form1.frequency.setValueAtTime(640, when);
      form1.Q.value = 2.4;

      form2.type = 'bandpass';
      form2.frequency.setValueAtTime(1180, when);
      form2.Q.value = 3.2;
      f2Gain.gain.value = 0.62;

      const atk = Math.min(0.68, effDur * 0.4);
      const tail = effDur + 0.68;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.34, when + atk);
      out.gain.setValueAtTime(velScaled * 0.30, when + Math.max(atk, effDur * 0.75));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      oscL.connect(panL);
      oscR.connect(panR);
      panL.connect(form1);
      panR.connect(form1);
      panL.connect(form2);
      panR.connect(form2);
      form1.connect(out);
      form2.connect(f2Gain);
      f2Gain.connect(out);

      const dg = ctx.createGain();
      dg.gain.value = stage.dry;
      out.connect(dg);
      dg.connect(bus.dry);

      const hg = ctx.createGain();
      hg.gain.value = stage.hall;
      out.connect(hg);
      hg.connect(bus.hall);

      const eg = ctx.createGain();
      eg.gain.value = stage.delay;
      out.connect(eg);
      eg.connect(bus.delay);

      this.trackVoiceLifecycle(oscL, out);
      oscL.start(when);
      oscR.start(when);
      oscL.stop(when + tail + 0.05);
      oscR.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 8. SINGING WOODEN FLUTE — Breath chiff transient + delayed expressive vibrato
    // ------------------------------------------------------------------------
    if (inst === 'flute') {
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'flute');
      this.schedulePitch(osc, freq, when, ev.slideFrom, 0.042);

      // Delayed vibrato blooms organically on held notes while passing notes stay pure
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.2, when);
      const vibDelay = Math.min(0.16, effDur * 0.42);
      vibG.gain.setValueAtTime(0.001, when);
      vibG.gain.setValueAtTime(0.001, when + vibDelay);
      vibG.gain.linearRampToValueAtTime(freq * 0.0068, when + Math.min(effDur * 0.85, vibDelay + 0.24));
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3400, when);

      const atk = Math.min(0.055, effDur * 0.26);
      const tail = effDur + 0.14;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.36, when + atk);
      out.gain.setValueAtTime(velScaled * 0.32, when + Math.max(atk, effDur * 0.74));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      lp.connect(out);

      // Delicate wooden flute breath chiff on attack (one-shot, loop = false)
      this.playTransientBurst(out, when, 0.032, 'bandpass', clamp(freq * 2.1, 1400, 3800), 2.2, velScaled * 0.045);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      vib.start(when);
      osc.stop(when + tail + 0.05);
      vib.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 9. PASTORAL OBOE / ENGLISH HORN — Reedy double-reed formant + singing vibrato
    // ------------------------------------------------------------------------
    if (inst === 'oboe') {
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      const reedFormant = ctx.createBiquadFilter();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'oboe');
      this.schedulePitch(osc, freq, when, ev.slideFrom, 0.038);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.5, when);
      const vibDelay = Math.min(0.15, effDur * 0.4);
      vibG.gain.setValueAtTime(0.001, when);
      vibG.gain.setValueAtTime(0.001, when + vibDelay);
      vibG.gain.linearRampToValueAtTime(freq * 0.0062, when + Math.min(effDur * 0.85, vibDelay + 0.22));
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      reedFormant.type = 'peaking';
      reedFormant.frequency.setValueAtTime(1180, when);
      reedFormant.Q.value = 2.1;
      reedFormant.gain.value = 4.5;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(3200, when);

      const atk = Math.min(0.048, effDur * 0.24);
      const tail = effDur + 0.14;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.26, when + atk);
      out.gain.setValueAtTime(velScaled * 0.23, when + Math.max(atk, effDur * 0.76));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(reedFormant);
      reedFormant.connect(lp);
      lp.connect(out);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      vib.start(when);
      osc.stop(when + tail + 0.05);
      vib.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 10. SOLO EXPRESSIVE VIOLIN — Bowed body formants + delayed vibrato + rosin warmth
    // ------------------------------------------------------------------------
    if (inst === 'violin') {
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      const body = ctx.createBiquadFilter();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'violin');
      this.schedulePitch(osc, freq, when, ev.slideFrom, 0.055);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.7, when);
      const vibDelay = Math.min(0.14, effDur * 0.36);
      vibG.gain.setValueAtTime(0.001, when);
      vibG.gain.setValueAtTime(0.001, when + vibDelay);
      vibG.gain.linearRampToValueAtTime(freq * 0.0075, when + Math.min(effDur * 0.85, vibDelay + 0.22));
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      body.type = 'peaking';
      body.frequency.setValueAtTime(480, when);
      body.Q.value = 1.6;
      body.gain.value = 3.5;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, when);
      lp.frequency.linearRampToValueAtTime(3800, when + Math.min(0.18, effDur * 0.45));
      lp.frequency.linearRampToValueAtTime(2600, when + effDur + 0.12);

      const atk = Math.min(0.075, effDur * 0.3);
      const tail = effDur + 0.22;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.29, when + atk);
      out.gain.setValueAtTime(velScaled * 0.25, when + Math.max(atk, effDur * 0.78));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(body);
      body.connect(lp);
      lp.connect(out);

      // Gentle bow-hair rosin attack kiss
      this.playTransientBurst(lp, when, 0.024, 'bandpass', 2600, 1.8, velScaled * 0.032);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      vib.start(when);
      osc.stop(when + tail + 0.05);
      vib.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 11. FOLK ACCORDION / CONCERTINA — Storybook Musette Detuned Reeds
    // ------------------------------------------------------------------------
    if (inst === 'accordion') {
      const reed1 = ctx.createOscillator();
      const reed2 = ctx.createOscillator();
      const r2G = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(reed1, 'accordion');
      this.applyWave(reed2, 'accordion');
      reed1.frequency.setValueAtTime(freq, when);
      // Classic bright folk musette reed tuning (+9 cents)
      reed2.frequency.setValueAtTime(freq * 1.0052, when);
      r2G.gain.value = 0.65;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2850, when);

      const atk = Math.min(0.038, effDur * 0.22);
      const tail = effDur + 0.1;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.22, when + atk);
      out.gain.setValueAtTime(velScaled * 0.20, when + Math.max(atk, effDur * 0.8));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      reed1.connect(lp);
      reed2.connect(r2G);
      r2G.connect(lp);
      lp.connect(out);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(reed1, out);
      reed1.start(when);
      reed2.start(when);
      reed1.stop(when + tail + 0.04);
      reed2.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 12. NOBLE FRENCH HORN — Warm Brass Bell Filter Bloom
    // ------------------------------------------------------------------------
    if (inst === 'horn') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const o2G = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc1, 'horn');
      this.applyWave(osc2, 'horn');
      osc1.frequency.setValueAtTime(freq * 0.9982, when);
      osc2.frequency.setValueAtTime(freq * 1.0018, when);
      o2G.gain.value = 0.6;

      // Iconic horn lip-bloom lowpass envelope
      lp.type = 'lowpass';
      lp.Q.value = 1.1;
      lp.frequency.setValueAtTime(420, when);
      lp.frequency.linearRampToValueAtTime(clamp(1300 + velScaled * 950, 950, 2400), when + Math.min(0.16, effDur * 0.35));
      lp.frequency.linearRampToValueAtTime(860, when + effDur + 0.22);

      const atk = Math.min(0.09, effDur * 0.3);
      const tail = effDur + 0.28;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.30, when + atk);
      out.gain.setValueAtTime(velScaled * 0.26, when + Math.max(atk, effDur * 0.78));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc1.connect(lp);
      osc2.connect(o2G);
      o2G.connect(lp);
      lp.connect(out);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + tail + 0.05);
      osc2.stop(when + tail + 0.05);
      return;
    }

    // ------------------------------------------------------------------------
    // 13. BAROQUE HARPSICHORD — Plucked 8'+4' double-course sparkle + quill click
    // ------------------------------------------------------------------------
    if (inst === 'harpsichord') {
      const osc = ctx.createOscillator();
      const oct = ctx.createOscillator();
      const octG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'harpsichord');
      this.applyWave(oct, 'harp');
      osc.frequency.setValueAtTime(freq, when);
      oct.frequency.setValueAtTime(Math.min(12000, freq * 2), when);
      octG.gain.value = 0.24;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 9.0, 2400, 7600), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 2.4, 900, 3200), when + Math.min(0.42, effDur + 0.14));

      const tail = Math.min(0.72, effDur + 0.16);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.26, when + 0.003);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      oct.connect(octG);
      octG.connect(lp);
      lp.connect(out);

      this.playTransientBurst(out, when, 0.012, 'highpass', 3400, 0.8, velScaled * 0.06);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      oct.start(when);
      osc.stop(when + tail + 0.04);
      oct.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 14. ROSEWOOD MARIMBA — Hollow woody fundamental + arch-tuned 4x overtone
    // ------------------------------------------------------------------------
    if (inst === 'marimba') {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'marimba');
      osc.frequency.setValueAtTime(freq, when);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 5.2, 1200, 5200), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 1.5, 420, 1800), when + 0.16);

      const tail = Math.min(0.55, effDur + 0.18);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.44, when + 0.004);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      lp.connect(out);
      this.playTransientBurst(out, when, 0.014, 'bandpass', clamp(freq * 2.8, 700, 3200), 2.0, velScaled * 0.08);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 15. PIZZICATO VIOLIN — Snappy bouncy chamber pluck
    // ------------------------------------------------------------------------
    if (inst === 'pizz') {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'guitar');
      osc.frequency.setValueAtTime(freq, when);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 6.2, 1400, 4200), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 1.75, 480, 1600), when + 0.14);

      const tail = Math.min(0.32, effDur + 0.1);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.42, when + 0.005);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      lp.connect(out);
      this.playTransientBurst(out, when, 0.011, 'bandpass', clamp(freq * 3, 900, 3200), 1.4, velScaled * 0.055);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 16. ACOUSTIC FOLK GUITAR / LUTE — Nylon warmth + body resonance + finger pluck
    // ------------------------------------------------------------------------
    if (inst === 'guitar') {
      const osc = ctx.createOscillator();
      const body = ctx.createBiquadFilter();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'guitar');
      osc.frequency.setValueAtTime(freq, when);

      body.type = 'peaking';
      body.frequency.setValueAtTime(280, when);
      body.Q.value = 1.4;
      body.gain.value = 3.0;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 6.8, 1500, 4800), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 1.9, 480, 1900), when + Math.min(effDur, 0.4));

      const tail = Math.min(1.4, effDur + 0.24);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.38, when + 0.007);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(body);
      body.connect(lp);
      lp.connect(out);
      this.playTransientBurst(lp, when, 0.013, 'bandpass', 2200, 1.3, velScaled * 0.06);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 17. UPRIGHT / STUDIO FRETLESS BASS — Tight punchy warm low anchor
    // ------------------------------------------------------------------------
    if (inst === 'bass') {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'bass');
      this.schedulePitch(osc, freq, when, ev.slideFrom, 0.05);
      sub.type = 'sine';
      this.schedulePitch(sub, freq, when, ev.slideFrom, 0.05);
      subG.gain.value = 0.52;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(620, when);
      lp.frequency.exponentialRampToValueAtTime(240, when + Math.min(effDur, 0.42));

      const tail = effDur + 0.16;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.46, when + 0.012);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      sub.connect(subG);
      subG.connect(lp);
      lp.connect(out);

      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      sub.start(when);
      osc.stop(when + tail + 0.04);
      sub.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 18. WARM RHODES ELECTRIC PIANO — Bell tine transient + silky sine body
    // ------------------------------------------------------------------------
    if (inst === 'epiano') {
      const osc = ctx.createOscillator();
      const tine = ctx.createOscillator();
      const tineG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'epiano');
      osc.frequency.setValueAtTime(freq, when);
      tine.type = 'sine';
      tine.frequency.setValueAtTime(Math.min(14000, freq * 3.0), when);
      tineG.gain.setValueAtTime(velScaled * 0.14, when);
      tineG.gain.exponentialRampToValueAtTime(0.0002, when + 0.24);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 4.2, 1100, 3800), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 1.9, 650, 1800), when + Math.min(effDur, 0.7));

      const tail = effDur + 0.32;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.34, when + 0.008);
      out.gain.exponentialRampToValueAtTime(safeExpTarget(velScaled * 0.16), when + Math.max(0.1, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      tine.connect(tineG);
      tineG.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      tine.start(when);
      osc.stop(when + tail + 0.04);
      tine.stop(when + 0.28);
      return;
    }

    // ------------------------------------------------------------------------
    // 19. CONCERT VIBRAPHONE — Warm aluminum bar with gentle motor tremolo
    // ------------------------------------------------------------------------
    if (inst === 'vibes') {
      const osc = ctx.createOscillator();
      const p4 = ctx.createOscillator();
      const p4G = ctx.createGain();
      const out = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      p4.type = 'sine';
      p4.frequency.setValueAtTime(Math.min(16000, freq * 3.98), when);
      p4G.gain.setValueAtTime(velScaled * 0.11, when);
      p4G.gain.exponentialRampToValueAtTime(0.0002, when + 0.18);

      const tail = Math.min(1.55, effDur + 0.75);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.34, when + 0.006);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(out);
      p4.connect(p4G);
      p4G.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      p4.start(when);
      osc.stop(when + tail + 0.04);
      p4.stop(when + 0.22);
      return;
    }

    // ------------------------------------------------------------------------
    // 20. BREATHY PAN FLUTE — Airy bamboo chiff + expressive singing legato scoop
    // ------------------------------------------------------------------------
    if (inst === 'panflute') {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'flute');
      if (ev.slideFrom !== undefined) {
        osc.frequency.setValueAtTime(midiToFreq(ev.slideFrom), when);
        osc.frequency.exponentialRampToValueAtTime(freq, when + Math.min(0.085, effDur * 0.35));
      } else {
        osc.frequency.setValueAtTime(freq, when);
      }

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 4.2, 1600, 5600), when);

      const tail = effDur + 0.22;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.32, when + 0.045);
      out.gain.linearRampToValueAtTime(velScaled * 0.28, when + Math.max(0.08, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      lp.connect(out);
      this.playTransientBurst(out, when, 0.055, 'bandpass', clamp(freq * 2.2, 1400, 5200), 2.2, velScaled * 0.065);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 21. SUNNY FOLK HARMONICA — Expressive free-reed warmth with legato bend
    // ------------------------------------------------------------------------
    if (inst === 'harmonica') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const o2G = ctx.createGain();
      const bp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc1, 'harmonica');
      this.applyWave(osc2, 'harmonica');
      const startF = ev.slideFrom !== undefined ? midiToFreq(ev.slideFrom) : freq;
      osc1.frequency.setValueAtTime(startF, when);
      osc2.frequency.setValueAtTime(startF * 1.003, when);
      if (ev.slideFrom !== undefined) {
        const gEnd = when + Math.min(0.08, effDur * 0.35);
        osc1.frequency.exponentialRampToValueAtTime(freq, gEnd);
        osc2.frequency.exponentialRampToValueAtTime(freq * 1.003, gEnd);
      }
      o2G.gain.value = 0.45;

      bp.type = 'peaking';
      bp.frequency.setValueAtTime(1650, when);
      bp.Q.value = 1.6;
      bp.gain.value = 3.2;

      const tail = effDur + 0.16;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.27, when + 0.032);
      out.gain.linearRampToValueAtTime(velScaled * 0.24, when + Math.max(0.06, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc1.connect(bp);
      osc2.connect(o2G);
      o2G.connect(bp);
      bp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + tail + 0.04);
      osc2.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 22. STEEL-STRING FOLK GUITAR — Bright crisp strummed acoustic guitar
    // ------------------------------------------------------------------------
    if (inst === 'steel_guitar') {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();
      this.applyWave(osc, 'guitar');
      osc.frequency.setValueAtTime(freq, when);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 6.5, 1800, 5200), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 2.1, 680, 2100), when + Math.min(effDur, 0.4));

      const tail = effDur + 0.22;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.28, when + 0.005);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      lp.connect(out);
      this.playTransientBurst(lp, when, 0.011, 'highpass', 2400, 1.2, velScaled * 0.06);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 23. FINGERED ELECTRIC BASS — Punchy warm pop/rock/bossa low-end groove
    // ------------------------------------------------------------------------
    if (inst === 'ebass') {
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'bass');
      osc.frequency.setValueAtTime(freq, when);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, when);
      subG.gain.value = 0.55;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 5.2, 420, 1600), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 2.4, 220, 720), when + Math.min(effDur, 0.26));

      const tail = effDur + 0.14;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.42, when + 0.007);
      out.gain.exponentialRampToValueAtTime(safeExpTarget(velScaled * 0.26), when + Math.max(0.08, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(lp);
      sub.connect(subG);
      subG.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      sub.start(when);
      osc.stop(when + tail + 0.04);
      sub.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 24. FANTASIA CRYSTAL PAD — Iconic 2000s shimmering bell-attack dreamy pad
    // ------------------------------------------------------------------------
    if (inst === 'fantasia') {
      const pad1 = ctx.createOscillator();
      const pad2 = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const bellG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(pad1, 'choir');
      this.applyWave(pad2, 'strings');
      pad1.frequency.setValueAtTime(freq, when);
      pad2.frequency.setValueAtTime(freq * 1.004, when);
      bell.type = 'sine';
      bell.frequency.setValueAtTime(Math.min(14000, freq * 2.0), when);
      bellG.gain.setValueAtTime(velScaled * 0.12, when);
      bellG.gain.exponentialRampToValueAtTime(0.0002, when + 0.36);

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2800, when);

      const tail = effDur + 0.45;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.24, when + 0.12);
      out.gain.linearRampToValueAtTime(velScaled * 0.21, when + Math.max(0.16, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      pad1.connect(lp);
      pad2.connect(lp);
      bell.connect(bellG);
      bellG.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(pad1, out);
      pad1.start(when);
      pad2.start(when);
      bell.start(when);
      pad1.stop(when + tail + 0.04);
      pad2.stop(when + tail + 0.04);
      bell.stop(when + 0.4);
      return;
    }

    // ------------------------------------------------------------------------
    // 25. OVERDRIVE ELECTRIC GUITAR — Heroic symphonic-rock boss lead & power chords
    // ------------------------------------------------------------------------
    if (inst === 'overdrive_guitar') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const o2G = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc1, 'overdrive_guitar');
      this.applyWave(osc2, 'overdrive_guitar');
      osc1.frequency.setValueAtTime(freq, when);
      osc2.frequency.setValueAtTime(freq * 1.0038, when);
      o2G.gain.value = 0.55;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 6.0, 1800, 4200), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 3.0, 1000, 2600), when + Math.min(effDur, 0.5));

      const tail = effDur + 0.18;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.28, when + 0.008);
      out.gain.linearRampToValueAtTime(velScaled * 0.24, when + Math.max(0.06, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc1.connect(lp);
      osc2.connect(o2G);
      o2G.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + tail + 0.04);
      osc2.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 26. EXPRESSIVE SOLO CELLO — Warm woody baritone bow with legato scoop
    // ------------------------------------------------------------------------
    if (inst === 'cello') {
      const osc = ctx.createOscillator();
      const body = ctx.createBiquadFilter();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc, 'cello');
      this.schedulePitch(osc, freq, when, ev.slideFrom, 0.09);

      body.type = 'peaking';
      body.frequency.setValueAtTime(240, when);
      body.Q.value = 1.6;
      body.gain.value = 4.2;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 4.5, 950, 2900), when);

      const tail = effDur + 0.28;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.34, when + 0.075);
      out.gain.linearRampToValueAtTime(velScaled * 0.30, when + Math.max(0.11, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(body);
      body.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 27. SYMPHONIC BRASS SECTION — Monumental heroic raid fanfare punch
    // ------------------------------------------------------------------------
    if (inst === 'brass_ens') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const o2G = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc1, 'brass_ens');
      this.applyWave(osc2, 'horn');
      osc1.frequency.setValueAtTime(freq, when);
      osc2.frequency.setValueAtTime(freq * 1.0032, when);
      o2G.gain.value = 0.52;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 2.2, 620, 1800), when);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 5.8, 1800, 4600), when + 0.09);
      lp.frequency.exponentialRampToValueAtTime(clamp(freq * 3.4, 1200, 2900), when + Math.max(0.16, effDur));

      const tail = effDur + 0.24;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.32, when + 0.035);
      out.gain.linearRampToValueAtTime(velScaled * 0.27, when + Math.max(0.08, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc1.connect(lp);
      osc2.connect(o2G);
      o2G.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + tail + 0.04);
      osc2.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 28. CATHEDRAL PIPE ORGAN — Rich principal + octave gothic majesty
    // ------------------------------------------------------------------------
    if (inst === 'pipe_organ') {
      const osc1 = ctx.createOscillator();
      const oct = ctx.createOscillator();
      const octG = ctx.createGain();
      const lp = ctx.createBiquadFilter();
      const out = ctx.createGain();

      this.applyWave(osc1, 'pipe_organ');
      this.applyWave(oct, 'pipe_organ');
      osc1.frequency.setValueAtTime(freq, when);
      oct.frequency.setValueAtTime(Math.min(12000, freq * 2.0), when);
      octG.gain.value = 0.34;

      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(clamp(freq * 6.5, 2200, 6200), when);

      const tail = effDur + 0.34;
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.28, when + 0.04);
      out.gain.linearRampToValueAtTime(velScaled * 0.25, when + Math.max(0.08, effDur));
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc1.connect(lp);
      oct.connect(octG);
      octG.connect(lp);
      lp.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      oct.start(when);
      osc1.stop(when + tail + 0.04);
      oct.stop(when + tail + 0.04);
      return;
    }

    // ------------------------------------------------------------------------
    // 29. CLOCKWORK MUSIC BOX — Delicate sparkling steel-comb chime
    // ------------------------------------------------------------------------
    if (inst === 'musicbox') {
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const overG = ctx.createGain();
      const out = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      over.type = 'sine';
      over.frequency.setValueAtTime(Math.min(16000, freq * 2.756), when);
      overG.gain.setValueAtTime(velScaled * 0.16, when);
      overG.gain.exponentialRampToValueAtTime(0.0002, when + 0.14);

      const tail = Math.min(1.6, effDur + 0.85);
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(velScaled * 0.30, when + 0.003);
      out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

      osc.connect(out);
      over.connect(overG);
      overG.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      over.start(when);
      osc.stop(when + tail + 0.04);
      over.stop(when + 0.18);
      return;
    }

    // ------------------------------------------------------------------------
    // 30. DESERT OUD — Double-course exotic plucked wooden lute
    // ------------------------------------------------------------------------
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const o2G = ctx.createGain();
    const body = ctx.createBiquadFilter();
    const lp = ctx.createBiquadFilter();
    const out = ctx.createGain();

    this.applyWave(osc1, 'oud');
    this.applyWave(osc2, 'oud');
    osc1.frequency.setValueAtTime(freq, when);
    osc2.frequency.setValueAtTime(freq * 1.0024, when);
    o2G.gain.value = 0.42;

    body.type = 'peaking';
    body.frequency.setValueAtTime(960, when);
    body.Q.value = 2.2;
    body.gain.value = 4.8;

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(clamp(freq * 5.8, 1200, 3400), when);
    lp.frequency.exponentialRampToValueAtTime(clamp(freq * 1.8, 480, 1500), when + Math.min(effDur, 0.34));

    const tail = effDur + 0.18;
    out.gain.setValueAtTime(0.0001, when);
    out.gain.linearRampToValueAtTime(velScaled * 0.25, when + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0004, when + tail);

    osc1.connect(body);
    osc2.connect(o2G);
    o2G.connect(body);
    body.connect(lp);
    lp.connect(out);
    this.playTransientBurst(body, when, 0.012, 'bandpass', 1800, 1.5, velScaled * 0.055);

    this.routeToTrackBus(out, bus, stage, ev.pan, ev.midi);
    this.trackVoiceLifecycle(osc1, out);
    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + tail + 0.04);
    osc2.stop(when + tail + 0.04);
  }

  public triggerPerc(bus: TrackBus, ev: PercEvent, when: number, vel: number): void {
    const ctx = this.ctx;
    const v = clamp(vel, 0.02, 1.0);
    const kind = ev.kind;
    const stage = PERC_STAGE[kind];

    if (kind === 'timpani') {
      // Pitched orchestral kettle drum with authentic head-tension pitch drop + felt mallet puff
      const baseFreq = midiToFreq(ev.midi ?? 38);
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const overG = ctx.createGain();
      const out = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * 1.18, when);
      osc.frequency.exponentialRampToValueAtTime(baseFreq, when + 0.075);

      over.type = 'triangle';
      over.frequency.setValueAtTime(baseFreq * 1.5, when);
      overG.gain.setValueAtTime(v * 0.16, when);
      overG.gain.exponentialRampToValueAtTime(0.0002, when + 0.28);

      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(v * 0.48, when + 0.009);
      out.gain.exponentialRampToValueAtTime(0.0004, when + 0.62);

      osc.connect(out);
      over.connect(overG);
      overG.connect(out);
      this.playTransientBurst(out, when, 0.024, 'lowpass', 580, 0.8, v * 0.16);

      this.routeToTrackBus(out, bus, stage, ev.pan);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      over.start(when);
      osc.stop(when + 0.66);
      over.stop(when + 0.32);
      return;
    }

    if (kind === 'kick' || kind === 'goblet') {
      const osc = ctx.createOscillator();
      const out = ctx.createGain();
      osc.type = 'sine';
      const isTek = kind === 'goblet' && v < 0.27;
      const startF = kind === 'goblet' ? (isTek ? 285 : 172) : 124;
      const endF = kind === 'goblet' ? (isTek ? 148 : 74) : 46;
      const decay = isTek ? 0.095 : 0.175;

      osc.frequency.setValueAtTime(startF, when);
      osc.frequency.exponentialRampToValueAtTime(endF, when + Math.min(0.11, decay));
      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(v * 0.44, when + 0.007);
      out.gain.exponentialRampToValueAtTime(0.0004, when + decay);

      osc.connect(out);
      if (isTek) {
        this.playTransientBurst(out, when, 0.022, 'bandpass', 1950, 1.8, v * 0.15);
      } else {
        this.playTransientBurst(out, when, 0.014, 'lowpass', 720, 0.7, v * 0.08);
      }

      this.routeToTrackBus(out, bus, stage, ev.pan);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + decay + 0.04);
      return;
    }

    if (kind === 'snare') {
      // Warm acoustic concert snare: shell resonance + crisp snare-wire burst (loop = false)
      const out = ctx.createGain();
      out.gain.value = 1.0;

      const shell = ctx.createOscillator();
      const shellG = ctx.createGain();
      shell.type = 'triangle';
      shell.frequency.setValueAtTime(205, when);
      shell.frequency.exponentialRampToValueAtTime(145, when + 0.055);
      shellG.gain.setValueAtTime(v * 0.16, when);
      shellG.gain.exponentialRampToValueAtTime(0.0002, when + 0.075);
      shell.connect(shellG);
      shellG.connect(out);

      this.playTransientBurst(out, when, 0.125, 'bandpass', 2250, 0.9, v * 0.25);

      this.routeToTrackBus(out, bus, stage, ev.pan);
      this.trackVoiceLifecycle(shell, out);
      shell.start(when);
      shell.stop(when + 0.14);
      return;
    }

    if (kind === 'triangle') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const out = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc3.type = 'sine';
      osc1.frequency.setValueAtTime(2637, when);
      osc2.frequency.setValueAtTime(3951, when);
      osc3.frequency.setValueAtTime(5587, when);

      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(v * 0.15, when + 0.002);
      out.gain.exponentialRampToValueAtTime(0.0003, when + 0.52);

      osc1.connect(out);
      osc2.connect(out);
      osc3.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan);

      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc3.start(when);
      osc1.stop(when + 0.56);
      osc2.stop(when + 0.56);
      osc3.stop(when + 0.42);
      return;
    }

    if (kind === 'chime') {
      // Magical wind-chime / mark-tree cascade sparkle
      const baseMidi = ev.midi ?? 84;
      const intervals = [0, 4, 7, 11];
      intervals.forEach((semi, idx) => {
        const t = when + idx * 0.042;
        const f = midiToFreq(baseMidi + semi);
        const osc = ctx.createOscillator();
        const out = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        out.gain.setValueAtTime(0.0001, t);
        out.gain.linearRampToValueAtTime(v * (0.14 - idx * 0.015), t + 0.004);
        out.gain.exponentialRampToValueAtTime(0.0003, t + 0.65);
        osc.connect(out);
        this.routeToTrackBus(out, bus, stage, clamp((ev.pan ?? stage.pan) - 0.18 + idx * 0.12, -0.7, 0.7));
        this.trackVoiceLifecycle(osc, out);
        osc.start(t);
        osc.stop(t + 0.7);
      });
      return;
    }

    if (kind === 'wood') {
      const osc = ctx.createOscillator();
      const out = ctx.createGain();
      const baseF = ev.midi ? midiToFreq(ev.midi) : 780;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseF, when);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.72, when + 0.042);

      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(v * 0.25, when + 0.003);
      out.gain.exponentialRampToValueAtTime(0.0004, when + 0.065);

      osc.connect(out);
      this.routeToTrackBus(out, bus, stage, ev.pan);
      this.trackVoiceLifecycle(osc, out);
      osc.start(when);
      osc.stop(when + 0.08);
      return;
    }

    if (kind === 'anvil') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const out = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc3.type = 'sine';
      osc1.frequency.setValueAtTime(1174.66, when);
      osc2.frequency.setValueAtTime(2489.0, when);
      osc3.frequency.setValueAtTime(3729.3, when);

      out.gain.setValueAtTime(0.0001, when);
      out.gain.linearRampToValueAtTime(v * 0.19, when + 0.003);
      out.gain.exponentialRampToValueAtTime(0.0004, when + 0.42);

      osc1.connect(out);
      osc2.connect(out);
      osc3.connect(out);
      this.playTransientBurst(out, when, 0.025, 'highpass', 3600, 1.0, v * 0.12);
      this.routeToTrackBus(out, bus, stage, ev.pan);

      this.trackVoiceLifecycle(osc1, out);
      osc1.start(when);
      osc2.start(when);
      osc3.start(when);
      osc1.stop(when + 0.46);
      osc2.stop(when + 0.46);
      osc3.stop(when + 0.24);
      return;
    }

    if (kind === 'cymbal') {
      // Soft orchestral brushed splash accent (strictly one-shot, loop = false)
      const out = ctx.createGain();
      out.gain.value = 1.0;
      this.playTransientBurst(out, when, 0.52, 'highpass', 4600, 0.7, v * 0.16);
      this.playTransientBurst(out, when, 0.34, 'bandpass', 7200, 1.2, v * 0.10);
      this.routeToTrackBus(out, bus, stage, ev.pan);
      return;
    }

    if (kind === 'shaker') {
      const out = ctx.createGain();
      out.gain.value = 1.0;
      this.playTransientBurst(out, when, 0.068, 'bandpass', 6200, 1.4, v * 0.17);
      this.routeToTrackBus(out, bus, stage, ev.pan);
      return;
    }

    if (kind === 'hat_closed' || kind === 'hat_open') {
      // Crisp OSMS pop/folk hi-hat (strictly one-shot, loop = false)
      const out = ctx.createGain();
      out.gain.value = 1.0;
      const isOpen = kind === 'hat_open';
      this.playTransientBurst(out, when, isOpen ? 0.24 : 0.048, 'highpass', 6800, 1.1, v * (isOpen ? 0.16 : 0.14));
      this.playTransientBurst(out, when, isOpen ? 0.18 : 0.035, 'bandpass', 9600, 1.8, v * 0.09);
      this.routeToTrackBus(out, bus, stage, ev.pan);
      return;
    }

    if (kind === 'ride') {
      // Airy jazz/bossa ride cymbal shimmer (strictly one-shot, loop = false)
      const out = ctx.createGain();
      out.gain.value = 1.0;
      const ping = ctx.createOscillator();
      const pingG = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(2489, when);
      pingG.gain.setValueAtTime(v * 0.055, when);
      pingG.gain.exponentialRampToValueAtTime(0.0002, when + 0.32);
      ping.connect(pingG);
      pingG.connect(out);
      this.playTransientBurst(out, when, 0.34, 'highpass', 5800, 1.0, v * 0.13);
      this.routeToTrackBus(out, bus, stage, ev.pan);
      this.trackVoiceLifecycle(ping, out);
      ping.start(when);
      ping.stop(when + 0.36);
      return;
    }

    if (kind === 'rim') {
      // Warm acoustic bossa side-stick rimshot (strictly one-shot, loop = false)
      const out = ctx.createGain();
      out.gain.value = 1.0;
      const click = ctx.createOscillator();
      const clickG = ctx.createGain();
      click.type = 'triangle';
      click.frequency.setValueAtTime(1420, when);
      click.frequency.exponentialRampToValueAtTime(520, when + 0.028);
      clickG.gain.setValueAtTime(v * 0.24, when);
      clickG.gain.exponentialRampToValueAtTime(0.0003, when + 0.045);
      click.connect(clickG);
      clickG.connect(out);
      this.playTransientBurst(out, when, 0.028, 'bandpass', 2400, 1.6, v * 0.15);
      this.routeToTrackBus(out, bus, stage, ev.pan);
      this.trackVoiceLifecycle(click, out);
      click.start(when);
      click.stop(when + 0.06);
      return;
    }

    // 'tamb' — Sparkling multi-jingle orchestral tambourine (strictly one-shot, loop = false)
    const out = ctx.createGain();
    out.gain.value = 1.0;
    this.playTransientBurst(out, when, 0.085, 'highpass', 5600, 0.8, v * 0.17);
    this.playTransientBurst(out, when + 0.015, 0.075, 'bandpass', 8200, 1.6, v * 0.11);
    this.routeToTrackBus(out, bus, stage, ev.pan);
  }
}
