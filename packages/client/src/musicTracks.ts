/**
 * Original multi-section MapleStory (OSMS)-inspired orchestral soundtrack library for Lutik.
 *
 * Includes 24 distinct zone & instance themes (16–36 full bars each, with iconic one-time
 * intros on flagship zones) spanning sunlit starter islands, bustling town squares,
 * arcane Starloom libraries, cozy craft ateliers & taverns, Frontier Bastion, pastoral meadows,
 * shimmering lakes, moonlit harbors, enchanted groves, dwarven highlands, desert bazaars,
 * aurora summits, ruined foundries, volcanic crucibles, the clockwork Fractured Belfry PQ,
 * Ironfang Warfront Siege PQ, monumental World Boss clashes, sunken vaults, and cosmic rifts.
 */

import type {
  ArticulationKind,
  InstrumentKind,
  MusicTrackId,
  NoteEvent,
  PercEvent,
  TrackComposition
} from './musicSynth.js';
import {
  buildOsmsAshenRuinsTrack,
  buildOsmsAtelierTrack,
  buildOsmsBelfryTrack,
  buildOsmsFrontierBastionTrack,
  buildOsmsLibraryTrack,
  buildOsmsLobbyTrack,
  buildOsmsMeadowsTrack,
  buildOsmsMirrorlakeTrack,
  buildOsmsStarfallDawnTrack,
  buildOsmsTavernTrack,
  buildOsmsValenholdTrack,
  buildOsmsWarfrontTrack,
  buildOsmsWhisperwoodTrack,
  buildOsmsWorldBossTrack
} from './musicTracksOsms.js';

type PhraseStep = [midi: number | null, dur: number, vel?: number, articulation?: ArticulationKind];

interface ChordBar {
  bass: number;
  mid: number[];
  walk?: number;
}

const METRIC_ACCENTS = [1.06, 0.84, 0.94, 0.86, 1.0, 0.85, 0.92, 0.88];

function addBarArp(
  out: NoteEvent[],
  barIndex: number,
  chordMidis: number[],
  inst: InstrumentKind,
  pattern: number[],
  stepBeats = 0.5,
  dur = 0.85,
  vel = 0.34
): void {
  const startBeat = barIndex * 4;
  for (let i = 0; i < pattern.length; i++) {
    const idx = pattern[i];
    if (idx < 0) continue;
    const midi = chordMidis[idx % chordMidis.length] + Math.floor(idx / chordMidis.length) * 12;
    const accent = METRIC_ACCENTS[i % METRIC_ACCENTS.length];
    out.push({
      beat: startBeat + i * stepBeats,
      midi,
      dur,
      vel: vel * accent,
      inst
    });
  }
}

function addBarPad(
  out: NoteEvent[],
  barIndex: number,
  chordMidis: number[],
  inst: 'strings' | 'choir' | 'fantasia' = 'strings',
  vel = 0.16,
  dur = 4.25
): void {
  const startBeat = barIndex * 4;
  for (const midi of chordMidis) {
    out.push({ beat: startBeat, midi, dur, vel, inst });
  }
}

function addRolledChord(
  out: NoteEvent[],
  beat: number,
  chordMidis: number[],
  inst: InstrumentKind,
  vel = 0.28,
  dur = 1.4,
  spreadBeats = 0.045
): void {
  chordMidis.forEach((midi, idx) => {
    out.push({
      beat: beat + idx * spreadBeats,
      midi,
      dur,
      vel: vel * (1 - idx * 0.045),
      inst
    });
  });
}

function addHarpGliss(
  out: NoteEvent[],
  startBeat: number,
  scaleMidis: number[],
  vel = 0.28,
  stepBeats = 0.11,
  dur = 1.6
): void {
  scaleMidis.forEach((midi, idx) => {
    const swell = 0.78 + 0.3 * Math.sin((idx / Math.max(1, scaleMidis.length - 1)) * Math.PI);
    out.push({
      beat: startBeat + idx * stepBeats,
      midi,
      dur,
      vel: vel * swell,
      inst: 'harp'
    });
  });
}

function addWalkingBass(
  out: NoteEvent[],
  barIndex: number,
  bass: number,
  walk?: number,
  style: 'lyrical' | 'bouncy' | 'driving' | 'sustained' = 'lyrical',
  vel = 0.38,
  inst: 'bass' | 'ebass' = 'bass'
): void {
  const b = barIndex * 4;
  const targetWalk = walk ?? bass + 7;
  if (style === 'sustained') {
    out.push({ beat: b, midi: bass, dur: 2.8, vel: vel * 0.92, inst });
    out.push({ beat: b + 3, midi: targetWalk, dur: 1.0, vel: vel * 0.72, inst });
    return;
  }
  if (style === 'bouncy') {
    out.push({ beat: b, midi: bass, dur: 0.9, vel, inst });
    out.push({ beat: b + 1.5, midi: bass + 7, dur: 0.55, vel: vel * 0.76, inst });
    out.push({ beat: b + 2, midi: bass + 12, dur: 0.85, vel: vel * 0.82, inst });
    out.push({ beat: b + 3, midi: targetWalk, dur: 0.85, vel: vel * 0.80, inst });
    return;
  }
  if (style === 'driving') {
    out.push({ beat: b, midi: bass, dur: 0.85, vel: vel * 1.05, inst });
    out.push({ beat: b + 1, midi: bass + 7, dur: 0.75, vel: vel * 0.82, inst });
    out.push({ beat: b + 2, midi: bass, dur: 0.85, vel: vel * 0.96, inst });
    out.push({ beat: b + 3, midi: targetWalk, dur: 0.85, vel: vel * 0.88, inst });
    return;
  }
  // 'lyrical'
  out.push({ beat: b, midi: bass, dur: 1.85, vel, inst });
  out.push({ beat: b + 2, midi: bass + 7, dur: 1.05, vel: vel * 0.80, inst });
  out.push({ beat: b + 3, midi: targetWalk, dur: 0.95, vel: vel * 0.80, inst });
}

/**
 * Adds a melodic phrase with organic dynamic arching, subtle phrase-peak bloom,
 * and automatic expressive legato pitch scoops on sustained singing woodwind/violin leaps.
 */
function addPhrase(
  out: NoteEvent[],
  startBeat: number,
  inst: InstrumentKind,
  phrase: PhraseStep[],
  defaultVel = 0.44,
  opts?: { legatoGlide?: boolean; gateRatio?: number }
): void {
  const gate = opts?.gateRatio ?? 0.94;
  const allowGlide =
    opts?.legatoGlide ??
    (inst === 'flute' ||
      inst === 'oboe' ||
      inst === 'violin' ||
      inst === 'panflute' ||
      inst === 'harmonica');

  let b = startBeat;
  let prevMidi: number | null = null;
  let prevBeatEnd = -999;

  for (let i = 0; i < phrase.length; i++) {
    const [midi, dur, explicitVel, articulation] = phrase[i];
    if (midi !== null) {
      const barPos = (b % 16) / 16;
      const arch = 0.92 + 0.14 * Math.sin(barPos * Math.PI);
      const longBloom = dur >= 1.5 ? 1.06 : 1.0;
      const vel = (explicitVel ?? defaultVel) * arch * longBloom;

      let slideFrom: number | undefined;
      if (
        allowGlide &&
        prevMidi !== null &&
        Math.abs(b - prevBeatEnd) < 0.08 &&
        dur >= 0.75
      ) {
        const interval = midi - prevMidi;
        if (interval >= 3 && interval <= 9) {
          slideFrom = midi - 2;
        }
      }

      out.push({
        beat: b,
        midi,
        dur: Math.max(0.18, dur * gate),
        vel,
        inst,
        slideFrom,
        articulation
      });
      prevMidi = midi;
      prevBeatEnd = b + dur;
    } else {
      prevMidi = null;
    }
    b += dur;
  }
}

function finalizeTrack(track: TrackComposition): TrackComposition {
  for (const n of track.notes) {
    if (n.beat < 0) n.beat = 0;
    if (n.beat >= track.loopBeats) {
      n.beat = n.beat % track.loopBeats;
    }
  }
  for (const p of track.perc) {
    if (p.beat < 0) p.beat = 0;
    if (p.beat >= track.loopBeats) {
      p.beat = p.beat % track.loopBeats;
    }
  }
  return track;
}

// Flagship OSMS 32–36 bar tracks (lobby, valenhold, starfall_dawn, meadows, mirrorlake,
// whisperwood, belfry, ruins, frontier_bastion, tavern, warfront, world_boss, library, atelier)
// are composed in ./musicTracksOsms.ts. The remaining 10 regional/endgame themes live below,
// enriched with the OSMS rhythm & timbre palette.

// ============================================================================
// 6. STARLIGHT COVE & SHOALS — "Moonbeam Harbor"
// Nostalgic twilight seaside romance (Eb Major, 82 BPM, 16 bars = 64 beats):
//   Grand piano, Rhodes epiano warmth, fantasia twilight halo, concert harp & solo violin
// ============================================================================
function buildStarlightCoveTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 39, mid: [51, 55, 58, 62, 65] }, // Ebmaj9
    { bass: 41, mid: [53, 57, 60, 65, 69] }, // F
    { bass: 43, mid: [50, 55, 58, 62, 67] }, // Gm7
    { bass: 46, mid: [53, 58, 62, 65, 70] }, // Bb
    { bass: 44, mid: [51, 56, 60, 63, 67] }, // Abmaj7
    { bass: 39, mid: [51, 55, 58, 63, 67] }, // Eb/G
    { bass: 41, mid: [53, 56, 60, 63, 67] }, // Fm7
    { bass: 46, mid: [53, 56, 58, 62, 65] }, // Bb7
    // Section B — Starlit Swell
    { bass: 44, mid: [51, 56, 60, 63, 67] }, // Abmaj7
    { bass: 46, mid: [53, 58, 62, 65, 70] }, // Bb
    { bass: 43, mid: [50, 55, 58, 62, 67] }, // Gm7
    { bass: 36, mid: [48, 55, 58, 63, 67] }, // Cm7
    { bass: 41, mid: [53, 56, 60, 63, 67] }, // Fm7
    { bass: 46, mid: [53, 58, 62, 65, 68] }, // Bb7
    { bass: 39, mid: [51, 55, 58, 62, 67] }, // Ebmaj7
    { bass: 39, mid: [51, 55, 58, 65, 67] } // Ebadd9
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB ? 0.21 : 0.13, 4.6);
    addBarPad(notes, bar, [ch.mid[1], ch.mid[4]], 'fantasia', isB ? 0.16 : 0.11, 4.5);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[2] + 12, ch.mid[4] + 12], 'choir', 0.15, 4.6);
    }
    addBarArp(notes, bar, ch.mid, 'piano', [0, 1, 2, 4, 3, 2, 1, 3], 0.5, 1.4, 0.27);
    addRolledChord(notes, bar * 4 + 2, ch.mid.slice(0, 4), 'epiano', 0.22, 2.0, 0.04);
    addRolledChord(notes, bar * 4, ch.mid.slice(0, 4), 'harp', 0.25, 2.3, 0.055);
    addBarArp(notes, bar, ch.mid, 'waterbell', [-1, 3, -1, 4, -1, 2, -1, 4], 0.5, 1.3, 0.20);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.30, 'ebass');

    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.14 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 82, vel: 0.26 });
    if (isB) {
      perc.push({ beat: bar * 4, kind: 'ride', vel: 0.12 });
      perc.push({ beat: bar * 4 + 2, kind: 'ride', vel: 0.10 });
      perc.push({ beat: bar * 4 + 3, kind: 'rim', vel: 0.11 });
    }
  });

  addHarpGliss(notes, 30.8, [58, 60, 62, 63, 65, 67, 70, 72, 75], 0.26, 0.13, 2.0);

  // Shimmering celesta theme across A & B
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [75, 1.5], [79, 0.5], [82, 1], [79, 1],
      [81, 1.5], [77, 1], [75, 1.5],
      [74, 1], [77, 1], [82, 1.5], [79, 0.5],
      [77, 3], [null, 1],
      [80, 1], [79, 0.5], [75, 0.5], [72, 1], [75, 1],
      [79, 1.5], [75, 1], [70, 1.5],
      [72, 1], [75, 1], [79, 1], [77, 1],
      [74, 3], [null, 1],
      // Section B — Starlit Cascade
      [80, 1], [82, 0.5], [84, 0.5], [82, 1], [79, 1],
      [82, 1.5], [77, 1], [74, 1.5],
      [79, 1], [82, 0.5], [86, 0.5], [82, 1], [79, 1],
      [75, 2], [79, 1], [77, 1],
      [80, 1], [79, 0.5], [77, 0.5], [75, 1], [72, 1],
      [74, 1.5], [77, 1], [75, 1.5],
      [75, 3], [79, 1],
      [75, 3.5], [null, 0.5]
    ],
    0.38
  );

  // Singing solo violin emotional soar in Section B
  addPhrase(
    notes,
    32,
    'violin',
    [
      [75, 1.5], [79, 0.5], [80, 2],
      [77, 2], [74, 2],
      [74, 1.5], [77, 0.5], [79, 2],
      [72, 2.5], [75, 1.5],
      [77, 1.5], [75, 0.5], [72, 2],
      [74, 2], [70, 2],
      [75, 3], [79, 1],
      [75, 3], [null, 1]
    ],
    0.34
  );

  return finalizeTrack({
    id: 'starlight_cove',
    title: 'Moonbeam Harbor',
    vibe: 'Nostalgic moonlit piano, Rhodes epiano, solo violin, fantasia pad & celesta',
    bpm: 82,
    loopBeats: 64,
    reverbMix: 0.64,
    delayMix: 0.30,
    delayBeats: 0.75,
    sections: [
      { name: 'Twilight Tide', startBeat: 0 },
      { name: 'Starlight Horizon', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 8. BRIARWOOD THICKET & GOBLIN OUTPOST — "Shadowed Briarwood Patrol"
// Mischievous twilight woodland patrol (D Dorian, 114 BPM, 16 bars = 64 beats):
//   Staccato pizzicato, baroque harpsichord, vibraphone, nimble oboe & hi-hat groove
// ============================================================================
function buildBriarwoodTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A — Twilight Prowl
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 }, // Dm
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G (Dorian IV)
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 45, mid: [57, 60, 64, 69], walk: 43 }, // Am
    { bass: 46, mid: [58, 62, 65, 70], walk: 45 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 38, mid: [50, 53, 57, 60], walk: 41 }, // Dm7
    { bass: 45, mid: [57, 61, 64, 69], walk: 43 }, // A
    // Section B — Outpost Chase!
    { bass: 46, mid: [58, 62, 65, 70], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 }, // Dm
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7b5/Em
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 }, // Dm
    { bass: 45, mid: [57, 61, 64, 67], walk: 43 } // A7
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 2, 1, 0, 2], 0.5, 0.40, 0.33);
    addBarArp(notes, bar, ch.mid, 'harpsichord', isB ? [0, 1, 2, 3, 2, 1, 3, 2] : [0, -1, 2, -1, 1, -1, 3, -1], 0.5, 0.45, 0.24);
    if (isB) {
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 0.72, 0.22);
    }
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.20 : 0.14, 4.2);
    addWalkingBass(notes, bar, ch.bass, ch.walk, isB ? 'driving' : 'bouncy', 0.36);

    perc.push({ beat: bar * 4, kind: isB ? 'timpani' : 'kick', midi: ch.bass, vel: isB ? 0.34 : 0.24 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'hat_closed', vel: 0.12 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', midi: 80, vel: 0.21 });
    perc.push({ beat: bar * 4 + 2, kind: isB ? 'snare' : 'rim', vel: isB ? 0.19 : 0.16 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'hat_closed', vel: 0.13 });
    perc.push({ beat: bar * 4 + 3.5, kind: isB ? 'hat_open' : 'wood', midi: 75, vel: 0.16 });
  });

  // Nimble oboe in A -> soaring violin & flute patrol in B
  addPhrase(
    notes,
    0,
    'oboe',
    [
      [74, 1], [77, 0.5], [79, 0.5], [81, 1.5], [79, 0.5],
      [77, 1], [74, 0.5], [76, 1.5], [74, 1],
      [72, 1], [74, 0.5], [77, 0.5], [76, 1.5], [72, 0.5],
      [69, 2.5], [null, 1.5],
      [77, 1], [79, 0.5], [81, 0.5], [82, 1.5], [81, 0.5],
      [79, 1], [76, 1], [72, 1], [76, 1],
      [74, 1.5], [72, 0.5], [69, 1], [74, 1],
      [73, 2.5], [null, 1.5]
    ],
    0.38
  );

  addPhrase(
    notes,
    32,
    'violin',
    [
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [82, 1],
      [84, 1.5], [79, 1], [76, 1.5],
      [81, 1], [77, 0.5], [74, 0.5], [77, 1], [81, 1],
      [79, 1.5], [74, 1], [71, 1.5],
      [77, 1], [81, 0.5], [84, 0.5], [81, 1], [77, 1],
      [79, 1.5], [76, 1], [72, 1.5],
      [74, 1.5], [77, 0.5], [81, 2],
      [80, 1.5], [76, 1], [73, 1.5]
    ],
    0.40
  );

  addPhrase(
    notes,
    0,
    'celesta',
    [
      [null, 2], [86, 1], [81, 1],
      [null, 2], [83, 1], [79, 1],
      [null, 2], [81, 1], [77, 1],
      [81, 1.5], [76, 1.5], [null, 1],
      [null, 2], [86, 1], [82, 1],
      [null, 2], [84, 1], [79, 1],
      [null, 2], [81, 1], [77, 1],
      [81, 2], [null, 2]
    ],
    0.25
  );

  return finalizeTrack({
    id: 'briarwood',
    title: 'Shadowed Briarwood Patrol',
    vibe: 'Dorian pizzicato, harpsichord, vibraphone, nimble oboe & solo violin',
    bpm: 114,
    loopBeats: 64,
    reverbMix: 0.46,
    delayMix: 0.18,
    delayBeats: 0.5,
    sections: [
      { name: 'Briar Prowl', startBeat: 0 },
      { name: 'Goblin Watch', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 9. IRONPEAK MINES — "Hammer & Highland"
// Proud highland frontier & forge anthem (D Dorian, 104 BPM, 16 bars = 64 beats):
//   Noble French horn, grand piano, highland steel guitar, pitched timpani & forge anvil
// ============================================================================
function buildIronpeakTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 38, mid: [50, 53, 57, 62], walk: 43 }, // Dm
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 }, // G
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 }, // Dm
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 }, // Csus2
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am
    { bass: 38, mid: [50, 57, 62, 65], walk: 45 }, // Dm
    // Section B — Highland Summit March
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 }, // Dm
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 }, // G
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 }, // A
    { bass: 38, mid: [50, 57, 62, 65], walk: 45 }, // Dm
    { bass: 38, mid: [50, 57, 62, 69], walk: 43 } // D5
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.22 : 0.15, 4.25);
    addBarArp(notes, bar, ch.mid, 'steel_guitar', [0, 1, 2, 1, 0, 2, 3, 2], 0.5, 0.85, 0.28);
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'driving', 0.39, 'ebass');

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.38 });
    perc.push({ beat: bar * 4 + 1, kind: 'hat_closed', vel: 0.14 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'kick', vel: 0.24 });
    perc.push({ beat: bar * 4 + 3.5, kind: isB ? 'ride' : 'wood', midi: 74, vel: 0.15 });
    if (isB && bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'cymbal', vel: 0.18 });
  });

  // Grand piano highland ballad in A & B
  addPhrase(
    notes,
    0,
    'piano',
    [
      [62, 1.5], [65, 0.5], [69, 1], [67, 1],
      [71, 2], [69, 1], [67, 1],
      [69, 1.5], [65, 0.5], [62, 2],
      [64, 1], [67, 1], [65, 1], [64, 1],
      [62, 1.5], [65, 0.5], [70, 1.5], [69, 0.5],
      [72, 2], [69, 1], [67, 1],
      [69, 1.5], [67, 0.5], [64, 1], [62, 1],
      [62, 3], [null, 1],
      // B Section
      [74, 1], [77, 0.5], [74, 0.5], [70, 1], [74, 1],
      [76, 1.5], [72, 1], [67, 1.5],
      [74, 1], [77, 0.5], [81, 0.5], [77, 1], [74, 1],
      [79, 2], [74, 1], [71, 1],
      [74, 1.5], [70, 0.5], [74, 1], [77, 1],
      [76, 1.5], [73, 1], [69, 1.5],
      [74, 3], [69, 1],
      [74, 3], [null, 1]
    ],
    0.42
  );

  // Noble French horn fanfare answering in A and soaring in B!
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 2], [69, 2],
      [67, 3], [null, 1],
      [65, 2], [62, 2],
      [64, 2.5], [null, 1.5],
      [65, 2], [70, 2],
      [72, 2], [67, 2],
      [69, 2], [64, 2],
      [62, 3], [null, 1],
      // B Section proud horn lead
      [70, 2], [74, 2],
      [72, 2.5], [67, 1.5],
      [74, 2], [77, 2],
      [74, 2], [71, 2],
      [70, 2], [74, 2],
      [73, 2], [69, 2],
      [74, 3], [69, 1],
      [74, 3], [null, 1]
    ],
    0.34
  );

  // Highland solo violin lifting Section B
  addPhrase(
    notes,
    32,
    'violin',
    [
      [82, 1.5], [77, 0.5], [74, 2],
      [79, 1.5], [76, 0.5], [72, 2],
      [81, 1], [86, 1], [81, 1], [77, 1],
      [79, 2.5], [74, 1.5],
      [82, 1.5], [77, 0.5], [81, 2],
      [79, 1.5], [76, 0.5], [73, 2],
      [74, 3], [81, 1],
      [74, 3], [null, 1]
    ],
    0.34
  );

  return finalizeTrack({
    id: 'ironpeak',
    title: 'Hammer & Highland',
    vibe: 'Noble French horn, highland violin, steel guitar, piano & forge anvil',
    bpm: 104,
    loopBeats: 64,
    reverbMix: 0.48,
    delayMix: 0.14,
    delayBeats: 0.5,
    sections: [
      { name: 'Iron Ridge', startBeat: 0 },
      { name: 'Highland Forge March', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 11. SUNSCORCHED DUNES & MIRAGE CANYON — "Mirage Bazaar of the Dunes"
// Spirited caravan oasis bazaar (D Phrygian Dominant, 114 BPM, 16 bars = 64 beats):
//   Double-course oud, folk accordion, breathy panflute, solo violin & goblet groove
// ============================================================================
function buildDesertTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A — Caravan Stride
    { bass: 38, mid: [50, 54, 57, 62] }, // D
    { bass: 39, mid: [51, 55, 58, 63] }, // Eb
    { bass: 38, mid: [50, 54, 57, 62] }, // D
    { bass: 36, mid: [48, 51, 55, 60] }, // Cm
    { bass: 38, mid: [50, 54, 57, 62] }, // D
    { bass: 39, mid: [51, 55, 58, 63] }, // Eb
    { bass: 43, mid: [50, 55, 58, 62] }, // Gm
    { bass: 45, mid: [52, 57, 61, 64] }, // A
    // Section B — Spice Bazaar Dance!
    { bass: 43, mid: [50, 55, 58, 62] }, // Gm
    { bass: 39, mid: [51, 55, 58, 63] }, // Eb
    { bass: 36, mid: [48, 51, 55, 60] }, // Cm
    { bass: 38, mid: [50, 54, 57, 62] }, // D
    { bass: 46, mid: [53, 58, 62, 65] }, // Bb
    { bass: 39, mid: [51, 55, 58, 63] }, // Eb
    { bass: 45, mid: [52, 57, 61, 64] }, // A
    { bass: 38, mid: [50, 54, 57, 62] } // D
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'oud', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 0.70, 0.34);
    addBarArp(notes, bar, ch.mid, 'marimba', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 0.38, 0.22);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'bouncy', 0.36);
    if (bar % 2 === 0 || isB) addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.17 : 0.12, 4.2);

    perc.push({ beat: bar * 4, kind: 'goblet', vel: 0.35 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'hat_closed', vel: 0.13 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'goblet', vel: 0.23 });
    perc.push({ beat: bar * 4 + 2, kind: 'rim', vel: 0.16 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.30 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.20 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.13 });
  });

  // Singing desert panflute across A & B (classic Ariant / Nihal Desert warmth!)
  addPhrase(
    notes,
    0,
    'panflute',
    [
      [74, 0.75], [75, 0.75], [78, 1], [79, 0.5], [78, 1],
      [75, 1], [74, 0.5], [70, 1], [74, 1.5],
      [78, 0.75], [79, 0.75], [81, 1], [79, 0.5], [78, 1],
      [75, 1.5], [72, 1], [75, 1.5],
      [74, 0.5], [78, 0.5], [81, 1], [82, 1], [81, 1],
      [79, 1], [78, 0.5], [75, 0.5], [74, 2],
      [79, 1], [78, 0.5], [75, 0.5], [74, 1], [70, 1],
      [73, 1.5], [76, 1], [74, 1.5],
      // B Section — Festive Bazaar Swirl
      [79, 1], [82, 0.5], [81, 0.5], [79, 1], [78, 1],
      [75, 1.5], [79, 1], [82, 1.5],
      [84, 1], [82, 0.5], [79, 0.5], [75, 1], [79, 1],
      [78, 2], [74, 1.5], [null, 0.5],
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [74, 1],
      [75, 1.5], [79, 1], [75, 1.5],
      [76, 1], [79, 0.5], [78, 0.5], [76, 1], [73, 1],
      [74, 3], [null, 1]
    ],
    0.42
  );

  // Spirited folk accordion + celesta bazaar shimmer in Section B
  addPhrase(
    notes,
    32,
    'accordion',
    [
      [70, 1.5], [74, 1], [70, 1.5],
      [67, 1.5], [70, 1], [75, 1.5],
      [72, 1.5], [75, 1], [72, 1.5],
      [74, 2], [69, 2],
      [70, 1.5], [74, 1], [77, 1.5],
      [75, 2], [70, 2],
      [73, 2], [69, 2],
      [74, 3], [null, 1]
    ],
    0.29
  );

  return finalizeTrack({
    id: 'desert',
    title: 'Mirage Bazaar of the Dunes',
    vibe: 'Sunlit desert oud, breathy panflute, accordion & goblet drums',
    bpm: 114,
    loopBeats: 64,
    reverbMix: 0.44,
    delayMix: 0.18,
    delayBeats: 0.5,
    sections: [
      { name: 'Dune Caravan', startBeat: 0 },
      { name: 'Oasis Bazaar', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 12. FROSTPEAK SUMMIT — "Aurora Over Frostpeak"
// Crystalline northern aurora ballad (A Minor / C Major, 92 BPM, 16 bars = 64 beats):
//   Parisian celesta, fantasia aurora shimmer, vibraphone, chamber choir & solo violin
// ============================================================================
function buildFrostpeakTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A — Snowfall
    { bass: 45, mid: [57, 60, 64, 69] }, // Am
    { bass: 41, mid: [53, 57, 60, 65] }, // Fmaj7
    { bass: 48, mid: [55, 60, 64, 67] }, // C
    { bass: 43, mid: [55, 59, 62, 67] }, // G
    { bass: 38, mid: [50, 57, 60, 65] }, // Dm7
    { bass: 45, mid: [57, 60, 64, 69] }, // Am
    { bass: 41, mid: [53, 57, 60, 64] }, // Fmaj7
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    // Section B — Northern Lights Swell!
    { bass: 41, mid: [53, 57, 60, 64] }, // Fmaj7
    { bass: 43, mid: [55, 59, 62, 67] }, // G
    { bass: 48, mid: [55, 60, 64, 67] }, // C
    { bass: 45, mid: [57, 60, 64, 69] }, // Am7
    { bass: 38, mid: [50, 57, 60, 65] }, // Dm9
    { bass: 41, mid: [53, 57, 60, 65] }, // Fmaj7
    { bass: 40, mid: [52, 56, 59, 64] }, // E7
    { bass: 45, mid: [57, 60, 64, 69] } // Am
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'celesta', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 1.3, 0.31);
    addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 1.15, 0.21);
    addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.28, 2.2, 0.05);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB ? 0.22 : 0.17, 4.4);
    addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', isB ? 0.17 : 0.12, 4.5);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'choir', 0.18, 4.5);
    }
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.33);

    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.18 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 88, vel: 0.28 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', midi: 84, vel: 0.12 });
    if (bar >= 4) perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: isB ? 0.28 : 0.20 });
    if (isB) perc.push({ beat: bar * 4 + 3, kind: 'ride', vel: 0.11 });
  });

  addHarpGliss(notes, 30.8, [60, 62, 64, 67, 69, 71, 72, 76], 0.28, 0.13, 1.9);

  // Shimmering waterbell & crystalline flute in A, soaring solo violin in B
  addPhrase(
    notes,
    0,
    'waterbell',
    [
      [81, 1], [84, 0.5], [88, 1.5], [86, 1],
      [84, 1], [81, 0.5], [79, 1.5], [77, 1],
      [79, 1], [84, 1], [88, 1], [91, 1],
      [86, 2.5], [null, 1.5],
      [89, 1], [88, 0.5], [86, 0.5], [84, 1], [81, 1],
      [84, 1.5], [81, 1], [76, 1.5],
      [77, 1], [81, 1], [84, 1], [81, 1],
      [80, 2.5], [76, 1.5]
    ],
    0.38
  );

  addPhrase(
    notes,
    0,
    'flute',
    [
      [null, 2], [76, 2],
      [72, 2], [77, 2],
      [79, 2], [84, 2],
      [79, 3], [null, 1],
      [81, 2], [77, 2],
      [76, 2], [72, 2],
      [77, 2], [81, 2],
      [76, 3], [null, 1]
    ],
    0.34
  );

  addPhrase(
    notes,
    32,
    'violin',
    [
      [81, 1.5], [84, 0.5], [88, 1], [84, 1],
      [83, 1.5], [79, 1], [74, 1.5],
      [76, 1], [79, 0.5], [84, 0.5], [88, 1], [84, 1],
      [81, 2.5], [76, 1.5],
      [77, 1], [81, 0.5], [86, 0.5], [84, 1], [81, 1],
      [77, 1.5], [81, 1], [84, 1.5],
      [83, 1.5], [80, 1], [76, 1.5],
      [81, 3], [null, 1]
    ],
    0.42
  );

  return finalizeTrack({
    id: 'frostpeak',
    title: 'Aurora Over Frostpeak',
    vibe: 'Crystalline celesta, fantasia aurora pad, vibraphone, choir & solo violin',
    bpm: 92,
    loopBeats: 64,
    reverbMix: 0.64,
    delayMix: 0.28,
    delayBeats: 0.75,
    sections: [
      { name: 'Glacier Snowfall', startBeat: 0 },
      { name: 'Aurora Borealis', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 13. OBSIDIAN CALDERA — "Forge of the Obsidian Caldera"
// Volcanic Phrygian crucible march (E Phrygian, 122 BPM, 16 bars = 64 beats):
//   Blazing French horn brass, urgent oud & strings, pitched timpani & forge anvils
// ============================================================================
function buildCalderaTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A — Magma Pulse
    { bass: 40, mid: [52, 55, 59, 64] }, // Em
    { bass: 41, mid: [53, 57, 60, 65] }, // F (Phrygian bII!)
    { bass: 40, mid: [52, 55, 59, 64] }, // Em
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 36, mid: [48, 52, 55, 60] }, // C
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 41, mid: [53, 57, 60, 64] }, // Fmaj7
    { bass: 35, mid: [47, 51, 54, 59] }, // B7
    // Section B — Crucible Eruption!
    { bass: 36, mid: [48, 52, 55, 60] }, // C
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 40, mid: [52, 55, 59, 64] }, // Em
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 43, mid: [50, 55, 59, 62] }, // G
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 35, mid: [47, 51, 54, 59] }, // B7
    { bass: 40, mid: [52, 55, 59, 64] } // Em
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'oud', [0, 1, 2, 1, 3, 2, 1, 0], 0.5, 0.52, 0.34);
    addBarArp(notes, bar, ch.mid, 'piano', [0, 2, 3, 2], 1, 0.85, 0.28);
    if (isB) {
      // Classic OSMS El Nath / Zakum volcanic overdrive power-chord rhythm!
      addRolledChord(notes, bar * 4, [ch.mid[0], ch.mid[2]], 'overdrive_guitar', 0.28, 1.4, 0.015);
      addRolledChord(notes, bar * 4 + 2, [ch.mid[0], ch.mid[2]], 'overdrive_guitar', 0.26, 1.2, 0.015);
    }
    addBarPad(notes, bar, [ch.mid[0], ch.mid[1], ch.mid[3]], 'strings', isB ? 0.26 : 0.21, 4.3);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[0] + 12, ch.mid[2] + 12], 'choir', 0.16, 4.3);
    }
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'driving', 0.45, 'ebass');

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.44 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'hat_closed', vel: 0.16 });
    perc.push({ beat: bar * 4 + 1, kind: 'goblet', vel: 0.24 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'hat_closed', vel: 0.14 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.28 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.34 });
    perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.26 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.18 });
    if (bar === 8 || bar === 12) perc.push({ beat: bar * 4, kind: 'cymbal', vel: 0.26 });
  });

  // Heroic fiery brass horn lead across A & B
  addPhrase(
    notes,
    0,
    'horn',
    [
      [64, 1.5], [65, 0.5], [67, 1], [64, 1],
      [65, 1.5], [64, 0.5], [60, 2],
      [64, 1], [67, 1], [69, 1], [67, 1],
      [65, 2], [62, 2],
      [60, 1.5], [62, 0.5], [64, 1], [67, 1],
      [65, 1.5], [64, 0.5], [62, 2],
      [65, 1], [69, 1], [67, 1], [65, 1],
      [63, 2.5], [64, 1.5],
      // B Section — Volcanic Triumph
      [72, 1.5], [71, 0.5], [67, 1], [64, 1],
      [69, 1.5], [65, 0.5], [62, 2],
      [71, 1], [72, 1], [76, 1], [71, 1],
      [72, 2], [69, 2],
      [71, 1.5], [67, 0.5], [71, 1], [74, 1],
      [72, 1.5], [69, 0.5], [65, 2],
      [71, 1.5], [66, 1], [63, 1.5],
      [64, 3], [null, 1]
    ],
    0.42
  );

  // Fiery solo violin & glockenspiel ember sparks in Section B
  addPhrase(
    notes,
    32,
    'violin',
    [
      [84, 1.5], [83, 0.5], [79, 2],
      [81, 1.5], [77, 0.5], [74, 2],
      [83, 1], [84, 1], [88, 1], [83, 1],
      [84, 2.5], [81, 1.5],
      [83, 1.5], [79, 0.5], [83, 1], [86, 1],
      [84, 2], [81, 2],
      [83, 1.5], [78, 1], [75, 1.5],
      [76, 3], [null, 1]
    ],
    0.36
  );

  return finalizeTrack({
    id: 'caldera',
    title: 'Forge of the Obsidian Caldera',
    vibe: 'Volcanic brass horns, overdrive guitar, blazing oud, timpani & forge anvils',
    bpm: 122,
    loopBeats: 64,
    reverbMix: 0.52,
    delayMix: 0.16,
    delayBeats: 0.5,
    sections: [
      { name: 'Obsidian March', startBeat: 0 },
      { name: 'Crucible Heart', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 14. TRIAL ARENA — "Gauntlet of the Crimson Ring"
// High-energy heroic colosseum theme (D Minor / Dorian, 130 BPM, 16 bars = 64 beats):
//   Driving pizzicato, harpsichord & overdrive guitar, French horn fanfare & snare march
// ============================================================================
function buildTrialArenaTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A — Challenger's Oath
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 43, mid: [55, 58, 62, 67] }, // Gm
    { bass: 45, mid: [57, 61, 64, 69] }, // A7
    { bass: 46, mid: [58, 62, 65, 70] }, // Bb
    { bass: 48, mid: [60, 64, 67, 72] }, // C
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 45, mid: [57, 61, 64, 69] }, // A
    // Section B — Champion's Surge!
    { bass: 46, mid: [58, 62, 65, 70] }, // Bb
    { bass: 48, mid: [60, 64, 67, 72] }, // C
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 43, mid: [55, 58, 62, 67] }, // Gm
    { bass: 46, mid: [58, 62, 65, 70] }, // Bb
    { bass: 45, mid: [57, 61, 64, 69] }, // A7
    { bass: 38, mid: [50, 53, 57, 62] } // Dm
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 0, 2, 3, 1], 0.5, 0.42, 0.36);
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 3, 2, 3, 1, 2, 3, 2], 0.5, 0.42, 0.25);
    addRolledChord(notes, bar * 4, [ch.mid[0], ch.mid[2]], 'overdrive_guitar', isB ? 0.30 : 0.22, 1.3, 0.015);
    addRolledChord(notes, bar * 4 + 2, [ch.mid[0], ch.mid[2]], 'overdrive_guitar', isB ? 0.28 : 0.20, 1.1, 0.015);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[1], ch.mid[3]], 'strings', isB ? 0.25 : 0.20, 4.15);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'driving', 0.46, 'ebass');

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.46 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'hat_closed', vel: 0.17 });
    perc.push({ beat: bar * 4 + 1, kind: 'snare', vel: 0.30 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'hat_closed', vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'kick', vel: 0.42 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.32 });
    perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.34 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.19 });
    if (bar === 8 || bar === 14) perc.push({ beat: bar * 4, kind: 'cymbal', vel: 0.24 });
  });

  // Heroic solo violin lead
  addPhrase(
    notes,
    0,
    'violin',
    [
      [74, 1], [77, 0.5], [79, 0.5], [81, 1.5], [79, 0.5],
      [77, 1], [76, 1], [74, 2],
      [79, 1], [81, 1], [82, 1], [81, 1],
      [79, 1.5], [77, 0.5], [76, 2],
      [74, 1], [77, 1], [81, 1], [86, 1],
      [84, 1.5], [81, 0.5], [79, 2],
      [81, 1], [79, 1], [77, 1], [76, 1],
      [74, 2.5], [73, 1.5],
      // B Section — Climax Duel
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [82, 1],
      [84, 1.5], [81, 0.5], [79, 2],
      [86, 1], [84, 0.5], [81, 0.5], [77, 1], [81, 1],
      [84, 2], [81, 1.5], [null, 0.5],
      [82, 1], [79, 0.5], [81, 0.5], [82, 1], [86, 1],
      [86, 1.5], [82, 0.5], [77, 2],
      [81, 1], [79, 0.5], [77, 0.5], [76, 1], [73, 1],
      [74, 3], [null, 1]
    ],
    0.44
  );

  // Brass French horn counter-fanfare in Section B
  addPhrase(
    notes,
    32,
    'horn',
    [
      [70, 2], [65, 2],
      [72, 2], [67, 2],
      [74, 2], [69, 2],
      [72, 2], [69, 2],
      [70, 2], [74, 2],
      [70, 2], [65, 2],
      [69, 2], [73, 2],
      [74, 3], [null, 1]
    ],
    0.36
  );

  return finalizeTrack({
    id: 'trial_arena',
    title: 'Gauntlet of the Crimson Ring',
    vibe: 'Heroic solo violin, overdrive guitar, French horn fanfare & timpani',
    bpm: 130,
    loopBeats: 64,
    reverbMix: 0.42,
    delayMix: 0.14,
    delayBeats: 0.5,
    sections: [
      { name: 'Ring Entrance', startBeat: 0 },
      { name: 'Champion Surge', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 16 & 17. DUNGEON PQs — "Shadowed Vault Groove" & "Sunken Sanctum Depths"
// Playful quirky vault groove / ethereal flooded temple (C Minor/Dorian, 16 bars = 64 beats)
// ============================================================================
function buildDungeonTrack(sunken = false): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 36, mid: [48, 51, 55, 60] }, // Cm
    { bass: 41, mid: [53, 56, 60, 65] }, // Fm
    { bass: 44, mid: [51, 56, 60, 63] }, // Ab
    { bass: 43, mid: [50, 55, 59, 62] }, // G
    { bass: 36, mid: [48, 51, 55, 60] }, // Cm
    { bass: 46, mid: [53, 58, 62, 65] }, // Bb
    { bass: 44, mid: [51, 56, 60, 63] }, // Ab
    { bass: 43, mid: [50, 55, 59, 62] }, // G
    // Section B — Deeper Chamber Push
    { bass: 41, mid: [53, 56, 60, 65] }, // Fm
    { bass: 46, mid: [53, 58, 62, 65] }, // Bb
    { bass: 39, mid: [51, 55, 58, 63] }, // Eb
    { bass: 44, mid: [51, 56, 60, 63] }, // Ab
    { bass: 38, mid: [50, 53, 56, 60] }, // Dm7b5
    { bass: 43, mid: [50, 55, 59, 62] }, // G
    { bass: 36, mid: [48, 51, 55, 60] }, // Cm
    { bass: 43, mid: [50, 55, 59, 65] } // G7
  ];

  const ostinatoInst: InstrumentKind = sunken ? 'waterbell' : 'pizz';
  const colorInst: InstrumentKind = sunken ? 'harp' : 'marimba';

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.18 : 0.14, 4.2);
    if (sunken) {
      addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', isB ? 0.17 : 0.12, 4.4);
      if (isB) {
        addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[3] + 12], 'choir', 0.16, 4.4);
      }
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 1.0, 0.21);
    } else {
      // Classic Kerning Subway / Sleepywood jazzy Rhodes & vibraphone vault groove!
      addRolledChord(notes, bar * 4 + 1, ch.mid.slice(0, 3), 'epiano', 0.21, 1.2, 0.025);
      if (isB) {
        addBarArp(notes, bar, ch.mid, 'vibes', [-1, 3, -1, 2, -1, 3, -1, 1], 0.5, 0.72, 0.22);
      }
    }
    addBarArp(notes, bar, ch.mid, ostinatoInst, [0, 2, 3, 2, 1, 2, 3, 1], 0.5, sunken ? 0.9 : 0.48, 0.32);
    addBarArp(notes, bar, ch.mid, colorInst, [0, -1, 1, -1, 2, -1, 3, -1], 0.5, sunken ? 1.4 : 0.4, 0.24);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 10, sunken ? 'lyrical' : 'bouncy', 0.39, sunken ? 'bass' : 'ebass');

    perc.push({ beat: bar * 4, kind: sunken ? 'timpani' : 'kick', midi: ch.bass, vel: 0.32 });
    perc.push({ beat: bar * 4 + 0.5, kind: sunken ? 'ride' : 'hat_closed', vel: 0.14 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', midi: sunken ? 74 : 80, vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: sunken ? 'snare' : 'rim', vel: sunken ? 0.16 : 0.21 });
    perc.push({ beat: bar * 4 + 2.5, kind: sunken ? 'ride' : 'hat_closed', vel: 0.14 });
    perc.push({ beat: bar * 4 + 3, kind: sunken ? 'triangle' : 'tamb', vel: 0.16 });
    if (!sunken) perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.14 });
    if (sunken && bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 84, vel: 0.24 });
  });

  addPhrase(
    notes,
    0,
    'celesta',
    [
      [72, 1], [75, 0.5], [74, 0.5], [72, 1], [70, 1],
      [68, 1.5], [72, 0.5], [77, 1.5], [null, 0.5],
      [75, 1], [72, 0.5], [70, 0.5], [68, 1], [70, 1],
      [71, 2], [67, 1.5], [null, 0.5],
      [72, 0.5], [74, 0.5], [75, 1], [79, 1], [75, 1],
      [77, 1.5], [74, 0.5], [70, 2],
      [75, 1], [72, 1], [68, 1], [72, 1],
      [74, 1.5], [71, 0.5], [72, 2],
      // B Section
      [77, 1], [80, 0.5], [79, 0.5], [77, 1], [75, 1],
      [74, 1.5], [77, 0.5], [82, 2],
      [79, 1], [75, 0.5], [74, 0.5], [75, 1], [79, 1],
      [80, 2], [75, 1.5], [null, 0.5],
      [74, 1], [77, 0.5], [75, 0.5], [74, 1], [72, 1],
      [71, 1.5], [74, 1], [79, 1.5],
      [72, 1.5], [75, 0.5], [79, 2],
      [74, 1], [71, 1], [72, 2]
    ],
    0.40
  );

  // Mysterious oboe (crypt) or singing flute (sunken sanctum) counterpoint in Section B
  addPhrase(
    notes,
    32,
    sunken ? 'flute' : 'oboe',
    [
      [72, 2], [77, 2],
      [74, 2], [70, 2],
      [75, 2], [79, 2],
      [75, 2], [72, 2],
      [74, 2], [72, 2],
      [71, 2], [74, 2],
      [75, 2], [72, 2],
      [71, 2.5], [null, 1.5]
    ],
    0.31
  );

  return finalizeTrack({
    id: sunken ? 'sunken_sanctum' : 'dungeon',
    title: sunken ? 'Sunken Sanctum Depths' : 'Shadowed Vault Groove',
    vibe: sunken
      ? 'Flooded temple waterbells, fantasia pad, vibraphone, harp & echoing flute'
      : 'Mischievous vault pizzicato, Rhodes epiano, vibraphone, marimba & oboe',
    bpm: sunken ? 100 : 114,
    loopBeats: 64,
    reverbMix: sunken ? 0.62 : 0.46,
    delayMix: sunken ? 0.28 : 0.16,
    delayBeats: 0.75,
    swing: sunken ? 0 : 0.035,
    sections: [
      { name: sunken ? 'Submerged Nave' : 'Vault Entry', startBeat: 0 },
      { name: sunken ? 'Abyssal Altar' : 'Inner Treasury', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 18. PROCEDURAL RIFTS — "Starforge Rift"
// Cosmic endgame orchestral tempest (F# Minor, 124 BPM, 16 bars = 64 beats):
//   Harpsichord, fantasia cosmic pad, overdrive guitar climax, violin + horn & choir!
// ============================================================================
function buildRiftTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 42, mid: [54, 57, 61, 66] }, // F#m
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    { bass: 38, mid: [50, 54, 57, 62] }, // D
    { bass: 37, mid: [49, 53, 56, 61] }, // C#
    { bass: 42, mid: [54, 57, 61, 66] }, // F#m
    { bass: 45, mid: [52, 57, 61, 64] }, // A
    { bass: 47, mid: [54, 59, 62, 66] }, // Bm
    { bass: 37, mid: [49, 53, 56, 61] }, // C#
    // Section B — Cosmic Apex
    { bass: 38, mid: [50, 54, 57, 62] }, // D
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    { bass: 42, mid: [54, 57, 61, 66] }, // F#m
    { bass: 45, mid: [52, 57, 61, 64] }, // A
    { bass: 47, mid: [54, 59, 62, 66] }, // Bm
    { bass: 37, mid: [49, 53, 56, 61] }, // C#
    { bass: 42, mid: [54, 57, 61, 66] }, // F#m
    { bass: 37, mid: [49, 53, 56, 64] } // C#7
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB ? 0.24 : 0.16, 4.2);
    addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', isB ? 0.18 : 0.13, 4.3);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[3] + 12], 'choir', 0.18, 4.25);
      addRolledChord(notes, bar * 4, [ch.mid[0], ch.mid[2]], 'overdrive_guitar', 0.26, 1.3, 0.015);
      addRolledChord(notes, bar * 4 + 2, [ch.mid[0], ch.mid[2]], 'overdrive_guitar', 0.24, 1.1, 0.015);
    }
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 0.48, 0.26);
    addBarArp(notes, bar, ch.mid, 'celesta', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 0.65, 0.25);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 0, 3, 1, 2, 0, 2], 0.5, 0.42, 0.29);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'driving', 0.42, 'ebass');

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.40 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'hat_closed', vel: 0.16 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'hat_closed', vel: 0.15 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.24 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.17 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'cymbal', vel: 0.26 });
  });

  // Soaring flute + solo violin heroic theme
  addPhrase(
    notes,
    0,
    'flute',
    [
      [78, 1], [81, 0.5], [80, 0.5], [78, 1], [76, 1],
      [76, 1.5], [73, 0.5], [71, 2],
      [74, 1], [78, 1], [76, 1], [74, 1],
      [73, 2.5], [null, 1.5],
      [78, 0.5], [80, 0.5], [81, 1], [85, 1], [81, 1],
      [83, 1.5], [81, 0.5], [78, 2],
      [74, 1], [78, 1], [76, 1], [73, 1],
      [78, 3], [null, 1],
      // B Section — Cosmic Apex (quoting the Lutik Starfall Motif in dramatic F# minor!)
      [73, 0.5], [78, 0.5], [80, 0.5], [81, 1.5, 0.48, 'accent'], [85, 1],
      [83, 1.5], [80, 0.5], [76, 2],
      [78, 1], [81, 0.5], [85, 0.5], [81, 1], [78, 1],
      [85, 2], [81, 1.5], [null, 0.5],
      [83, 1], [81, 0.5], [78, 0.5], [74, 1], [78, 1],
      [80, 1.5], [85, 1], [80, 1.5],
      [78, 2.5], [81, 0.5], [80, 1],
      [78, 3], [null, 1]
    ],
    0.43
  );

  // Noble French horn + solo violin climax doubling in Section B
  addPhrase(
    notes,
    32,
    'horn',
    [
      [66, 2], [69, 2],
      [68, 2], [64, 2],
      [66, 2], [73, 2],
      [73, 2], [69, 2],
      [71, 2], [66, 2],
      [68, 2], [73, 2],
      [66, 3], [69, 1],
      [66, 3], [null, 1]
    ],
    0.34
  );

  addPhrase(
    notes,
    32,
    'violin',
    [
      [81, 1.5], [85, 1], [86, 1.5],
      [83, 2], [80, 2],
      [85, 1.5], [81, 1], [78, 1.5],
      [85, 2], [81, 2],
      [83, 1.5], [78, 1], [74, 1.5],
      [80, 2], [85, 2],
      [81, 2.5], [80, 1.5],
      [78, 3], [null, 1]
    ],
    0.34
  );

  return finalizeTrack({
    id: 'rift',
    title: 'Starforge Rift',
    vibe: 'Cosmic harpsichord, fantasia pad, overdrive guitar, violin, horn & choir',
    bpm: 124,
    loopBeats: 64,
    reverbMix: 0.54,
    delayMix: 0.24,
    delayBeats: 0.75,
    sections: [
      { name: 'Astral Fracture', startBeat: 0 },
      { name: 'Starforge Apex', startBeat: 32 }
    ],
    notes,
    perc
  });
}

export const TRACKS: Record<MusicTrackId, TrackComposition> = {
  lobby: buildOsmsLobbyTrack(),
  starfall_dawn: buildOsmsStarfallDawnTrack(),
  valenhold: buildOsmsValenholdTrack(),
  meadows: buildOsmsMeadowsTrack(),
  mirrorlake: buildOsmsMirrorlakeTrack(),
  starlight_cove: buildStarlightCoveTrack(),
  whisperwood: buildOsmsWhisperwoodTrack(),
  briarwood: buildBriarwoodTrack(),
  ironpeak: buildIronpeakTrack(),
  ruins: buildOsmsAshenRuinsTrack(),
  caldera: buildCalderaTrack(),
  trial_arena: buildTrialArenaTrack(),
  belfry: buildOsmsBelfryTrack(),
  desert: buildDesertTrack(),
  frostpeak: buildFrostpeakTrack(),
  dungeon: buildDungeonTrack(false),
  sunken_sanctum: buildDungeonTrack(true),
  rift: buildRiftTrack(),
  frontier_bastion: buildOsmsFrontierBastionTrack(),
  warfront: buildOsmsWarfrontTrack(),
  world_boss: buildOsmsWorldBossTrack(),
  tavern: buildOsmsTavernTrack(),
  library: buildOsmsLibraryTrack(),
  atelier: buildOsmsAtelierTrack()
};
