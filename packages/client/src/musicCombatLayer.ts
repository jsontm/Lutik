/**
 * Beat-synchronized Dynamic Combat Intensity Stem Layer for Lutik.
 *
 * Automatically derives each bar's harmonic root, fifth, and chord color directly
 * from any `TrackComposition` so adaptive combat percussion, urgent rhythmic pizzicato,
 * and heroic French horn brass swells lock seamlessly in key and tempo over BOTH
 * streamed Studio Orchestral stems and the live procedural synthesizer.
 */

import type { OrchestralSynth, TrackBus, TrackComposition } from './musicSynth.js';

export interface BarHarmony {
  bar: number;
  rootMidi: number;
  fifthMidi: number;
  colorMidi: number;
}

const harmonicCache = new WeakMap<TrackComposition, BarHarmony[]>();

/**
 * Extracts a bar-by-bar harmonic skeleton (bass root, fifth, and mid-register chord color)
 * directly from the track's own bass & harmony events. Works across Major, Minor, Dorian,
 * Lydian, and Phrygian Dominant modes without hardcoding separate chord tables.
 */
export function getTrackHarmonicMap(track: TrackComposition): BarHarmony[] {
  const cached = harmonicCache.get(track);
  if (cached) return cached;

  const numBars = Math.max(1, Math.floor(track.loopBeats / 4));
  const map: BarHarmony[] = [];
  let lastRoot = 40; // E2 fallback

  for (let bar = 0; bar < numBars; bar++) {
    const start = bar * 4;
    const end = start + 4;

    // Prefer the bar's downbeat bass note for exact harmonic grounding
    let rootMidi: number | null = null;
    for (const n of track.notes) {
      if ((n.inst === 'bass' || n.inst === 'ebass') && n.beat >= start && n.beat < start + 1.1) {
        rootMidi = n.midi;
        break;
      }
    }
    if (rootMidi === null) {
      for (const n of track.notes) {
        if (n.beat >= start && n.beat < end && n.midi < 54) {
          rootMidi = n.midi;
          break;
        }
      }
    }
    const resolvedRoot = rootMidi !== null ? rootMidi : lastRoot;
    lastRoot = resolvedRoot;

    // Pick a consonant upper chord tone (3rd/5th) from the bar's accompaniment voices
    let colorMidi = resolvedRoot + 19; // octave + fifth fallback
    for (const n of track.notes) {
      if (
        n.beat >= start &&
        n.beat < start + 2 &&
        n.midi >= 52 &&
        n.midi <= 69 &&
        n.inst !== 'bass' &&
        n.inst !== 'ebass'
      ) {
        const pcDiff = ((n.midi - resolvedRoot) % 12 + 12) % 12;
        if (pcDiff === 3 || pcDiff === 4 || pcDiff === 7) {
          colorMidi = n.midi;
          break;
        }
      }
    }

    map.push({
      bar,
      rootMidi: Math.max(33, Math.min(50, resolvedRoot)),
      fifthMidi: Math.max(40, Math.min(57, resolvedRoot + 7)),
      colorMidi
    });
  }

  harmonicCache.set(track, map);
  return map;
}

/**
 * Schedules synchronized adaptive combat & boss intensity stem events within
 * `[windowStartBeat, windowEndBeat)` onto the dedicated `combatBus`.
 *
 * - `intensity` in `(0.05..0.64]`: Active combat tier (urgent pizzicato pulse, pitched timpani, shaker)
 * - `intensity` in `[0.65..1.0]`: Boss / Elite / World Boss tier (adds snare march, French horn war calls,
 *   cymbal downbeats, and dramatic timpani turnaround rolls)
 */
export function scheduleCombatIntensityWindow(
  synth: OrchestralSynth,
  combatBus: TrackBus,
  track: TrackComposition,
  windowStartBeat: number,
  windowEndBeat: number,
  loopStartTime: number,
  secPerBeat: number,
  now: number,
  intensity: number
): void {
  if (intensity <= 0.05) return;

  const harmony = getTrackHarmonicMap(track);
  const startBar = Math.floor(windowStartBeat / 4);
  const endBar = Math.min(harmony.length - 1, Math.floor((windowEndBeat - 0.0001) / 4));
  const bossFactor = intensity >= 0.65 ? Math.min(1, (intensity - 0.55) / 0.45) : 0;

  const scheduleAt = (beat: number): number | null => {
    if (beat < windowStartBeat || beat >= windowEndBeat) return null;
    return Math.max(now + 0.005, loopStartTime + beat * secPerBeat);
  };

  for (let bar = startBar; bar <= endBar; bar++) {
    const h = harmony[bar];
    if (!h) continue;
    const b0 = bar * 4;
    const isPhraseEnd = bar % 4 === 3;
    const isSectionDownbeat = bar % 8 === 0;

    // ----------------------------------------------------------------------
    // TIER 1: Active Combat Pulse (urgent pizzicato ostinato + timpani + shaker)
    // ----------------------------------------------------------------------
    const ostinatoPattern: Array<[number, number, number]> = [
      [0.0, h.rootMidi + 12, 0.36],
      [0.5, h.fifthMidi + 12, 0.26],
      [1.0, h.rootMidi + 12, 0.32],
      [1.5, h.colorMidi, 0.28],
      [2.0, h.rootMidi + 12, 0.36],
      [2.5, h.fifthMidi + 12, 0.30],
      [3.0, h.colorMidi, 0.32],
      [3.5, h.fifthMidi + 12, 0.28]
    ];

    for (const [offset, midi, baseVel] of ostinatoPattern) {
      const when = scheduleAt(b0 + offset);
      if (when === null) continue;
      synth.triggerNote(
        combatBus,
        {
          beat: b0 + offset,
          midi,
          dur: 0.42,
          vel: baseVel,
          inst: 'pizz',
          articulation: 'staccato'
        },
        when,
        Math.max(0.08, 0.38 * secPerBeat),
        baseVel * Math.min(1, 0.7 + intensity * 0.35)
      );
    }

    // Grounded orchestral timpani hits locked to bar's chord root
    const timpBeats: Array<[number, number, number]> = [
      [0.0, h.rootMidi, 0.44],
      [2.0, h.rootMidi, 0.36],
      [2.5, h.fifthMidi - 12 >= 33 ? h.fifthMidi - 12 : h.fifthMidi, 0.30]
    ];
    for (const [offset, midi, vel] of timpBeats) {
      const when = scheduleAt(b0 + offset);
      if (when !== null) {
        synth.triggerPerc(combatBus, { beat: b0 + offset, kind: 'timpani', midi, vel }, when, vel);
      }
    }

    // Offbeat rhythmic tension shaker
    for (const offset of [0.5, 1.5, 2.5, 3.5]) {
      const when = scheduleAt(b0 + offset);
      if (when !== null) {
        synth.triggerPerc(combatBus, { beat: b0 + offset, kind: 'shaker', vel: 0.16 }, when, 0.16);
      }
    }

    // ----------------------------------------------------------------------
    // TIER 2: Boss / World Boss / Miniboss Surge (Snare march, French horn, Cymbal, Timpani rolls)
    // ----------------------------------------------------------------------
    if (bossFactor > 0.05) {
      // Crisp military concert snare accents on beats 2 & 4
      for (const offset of [1.0, 3.0]) {
        const when = scheduleAt(b0 + offset);
        if (when !== null) {
          synth.triggerPerc(
            combatBus,
            { beat: b0 + offset, kind: 'snare', vel: 0.28 * bossFactor },
            when,
            0.28 * bossFactor
          );
        }
      }

      // Dramatic snare pickup & timpani roll leading into next 4-bar phrase
      if (isPhraseEnd) {
        for (const [offset, scale] of [
          [3.25, 0.22],
          [3.5, 0.28],
          [3.75, 0.36]
        ] as Array<[number, number]>) {
          const when = scheduleAt(b0 + offset);
          if (when !== null) {
            synth.triggerPerc(
              combatBus,
              { beat: b0 + offset, kind: 'timpani', midi: h.rootMidi, vel: scale * bossFactor },
              when,
              scale * bossFactor
            );
          }
        }
      }

      // Grand brushed orchestral cymbal on section downbeats
      if (isSectionDownbeat) {
        const when = scheduleAt(b0);
        if (when !== null) {
          synth.triggerPerc(
            combatBus,
            { beat: b0, kind: 'cymbal', vel: 0.28 * bossFactor },
            when,
            0.28 * bossFactor
          );
        }
      }

      // Noble heroic French horn swells harmonized to the active bar's chord
      if (bar % 2 === 0) {
        const when = scheduleAt(b0);
        if (when !== null) {
          const hornRoot = Math.min(72, Math.max(55, h.rootMidi + 24));
          const hornVel = 0.30 * bossFactor;
          synth.triggerNote(
            combatBus,
            { beat: b0, midi: hornRoot, dur: 2.4, vel: hornVel, inst: 'horn' },
            when,
            2.4 * secPerBeat,
            hornVel
          );
        }
        const when2 = scheduleAt(b0 + 2.5);
        if (when2 !== null) {
          const hornFifth = Math.min(76, Math.max(58, h.fifthMidi + 24));
          const hornVel = 0.26 * bossFactor;
          synth.triggerNote(
            combatBus,
            { beat: b0 + 2.5, midi: hornFifth, dur: 1.4, vel: hornVel, inst: 'horn' },
            when2,
            1.4 * secPerBeat,
            hornVel
          );
        }
      }
    }
  }
}
