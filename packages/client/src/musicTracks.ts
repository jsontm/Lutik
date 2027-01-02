/**
 * Original multi-section chamber-orchestral soundtrack library for Lutik.
 *
 * Includes 22 distinct zone & instance themes (16–24 full bars each) spanning
 * sunlit starter islands, bustling town squares, cozy taverns, Frontier Bastion,
 * pastoral meadows, shimmering lakes, moonlit harbors, enchanted groves, dwarven highlands,
 * desert bazaars, aurora summits, volcanic crucibles, the clockwork Fractured Belfry PQ,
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
  inst: 'strings' | 'choir' = 'strings',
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
  vel = 0.38
): void {
  const b = barIndex * 4;
  const targetWalk = walk ?? bass + 7;
  if (style === 'sustained') {
    out.push({ beat: b, midi: bass, dur: 2.8, vel: vel * 0.92, inst: 'bass' });
    out.push({ beat: b + 3, midi: targetWalk, dur: 1.0, vel: vel * 0.72, inst: 'bass' });
    return;
  }
  if (style === 'bouncy') {
    out.push({ beat: b, midi: bass, dur: 0.9, vel, inst: 'bass' });
    out.push({ beat: b + 1.5, midi: bass + 7, dur: 0.55, vel: vel * 0.76, inst: 'bass' });
    out.push({ beat: b + 2, midi: bass + 12, dur: 0.85, vel: vel * 0.82, inst: 'bass' });
    out.push({ beat: b + 3, midi: targetWalk, dur: 0.85, vel: vel * 0.80, inst: 'bass' });
    return;
  }
  if (style === 'driving') {
    out.push({ beat: b, midi: bass, dur: 0.85, vel: vel * 1.05, inst: 'bass' });
    out.push({ beat: b + 1, midi: bass + 7, dur: 0.75, vel: vel * 0.82, inst: 'bass' });
    out.push({ beat: b + 2, midi: bass, dur: 0.85, vel: vel * 0.96, inst: 'bass' });
    out.push({ beat: b + 3, midi: targetWalk, dur: 0.85, vel: vel * 0.88, inst: 'bass' });
    return;
  }
  // 'lyrical'
  out.push({ beat: b, midi: bass, dur: 1.85, vel, inst: 'bass' });
  out.push({ beat: b + 2, midi: bass + 7, dur: 1.05, vel: vel * 0.80, inst: 'bass' });
  out.push({ beat: b + 3, midi: targetWalk, dur: 0.95, vel: vel * 0.80, inst: 'bass' });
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
    opts?.legatoGlide ?? (inst === 'flute' || inst === 'oboe' || inst === 'violin');

  let b = startBeat;
  let prevMidi: number | null = null;
  let prevBeatEnd = -999;

  for (let i = 0; i < phrase.length; i++) {
    const [midi, dur, explicitVel, articulation] = phrase[i];
    if (midi !== null) {
      // Gentle 4-bar phrasing arch so melodies breathe naturally instead of firing at flat volume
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
          // Gentle expressive upward scoop from 2 semitones below target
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
  // Clamp any micro-staggered rolled-chord events cleanly inside [0, loopBeats)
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

// ============================================================================
// 1. LOGIN / TITLE ANTHEM — "Dawn Over Valenhold"
// Radiant F Major (108 BPM, 24 full bars = 96 beats, ~53s orchestral overture):
//   Section A (Bars 0–7):  Glistening celesta & music-box glockenspiel introducing
//                          the Lutik Starfall Motif over rolled harp & warm piano
//   Section B (Bars 8–15): Soaring flute & singing violin chorus with sweeping strings
//   Section C (Bars 16–23): Heartwarming bridge with noble French horn, chamber choir
//                           halo, concert harp glissando, & tender dawn resolution
// ============================================================================
function buildLobbyTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A (0-7)
    { bass: 41, mid: [53, 57, 60, 65], walk: 45 }, // F
    { bass: 40, mid: [52, 55, 60, 64], walk: 43 }, // C/E
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 45, mid: [53, 57, 60, 65], walk: 41 }, // F/A
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 58, 60, 64], walk: 43 }, // C7
    // Section B — Soaring Chorus (8-15)
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bbmaj7
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 43, mid: [53, 58, 62, 65], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 60, 62, 64], walk: 47 }, // C9
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 41, mid: [53, 57, 62, 65], walk: 45 }, // Fadd9
    // Section C — Golden Sky Bridge & Nostalgic Plagal Cadence (16-23)
    { bass: 38, mid: [50, 57, 60, 64], walk: 41 }, // Dm9
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 41, mid: [53, 57, 60, 65], walk: 40 }, // F/A
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm9
    { bass: 46, mid: [53, 56, 61, 65], walk: 46 }, // Bbm6 (nostalgic minor plagal!)
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 } // Csus4 -> F dawn
  ];

  chords.forEach((ch, bar) => {
    const isChorus = bar >= 8 && bar < 16;
    const isBridge = bar >= 16;

    // Rolling grand piano bed + glistening concert harp interplay
    addBarArp(
      notes,
      bar,
      ch.mid,
      'piano',
      isChorus ? [0, 1, 2, 3, 2, 1, 3, 2] : [0, 2, 1, 3, 2, 1, 2, 3],
      0.5,
      1.2,
      isChorus ? 0.30 : 0.27
    );
    addRolledChord(
      notes,
      bar * 4,
      [ch.mid[0], ch.mid[1], ch.mid[2], ch.mid[3]],
      'harp',
      isBridge ? 0.32 : 0.24,
      2.1,
      0.045
    );
    if (isBridge) {
      addBarArp(notes, bar, ch.mid, 'harp', [-1, -1, 1, 2, 3, 4, 3, 2], 0.5, 1.35, 0.26);
    }

    addWalkingBass(notes, bar, ch.bass, ch.walk, isBridge ? 'sustained' : 'lyrical', isChorus ? 0.40 : 0.32);

    // Warm acoustic guitar strums on offbeats in A & B
    if (!isBridge) {
      addRolledChord(notes, bar * 4 + 1, [ch.mid[0], ch.mid[1], ch.mid[2]], 'guitar', isChorus ? 0.22 : 0.14, 0.85, 0.032);
      addRolledChord(notes, bar * 4 + 3, [ch.mid[1], ch.mid[2], ch.mid[3]], 'guitar', isChorus ? 0.20 : 0.13, 0.85, 0.032);
    }

    // Sweeping stereo chamber strings (intimate in A, soaring in B & C)
    if (bar % 2 === 0 || isChorus || isBridge) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isBridge ? 0.24 : isChorus ? 0.21 : 0.11, 4.35);
    }

    // Ethereal chamber choir halo during the bridge climax (bars 16-22)
    if (bar >= 16 && bar <= 22) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'choir', 0.17, 4.4);
    }

    // Orchestral percussion phrasing
    if (isChorus) {
      perc.push({ beat: bar * 4, kind: 'kick', vel: 0.26 });
      perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.16 });
      perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.17 });
      perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.16 });
      perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.17 });
      if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.15 });
      if (bar === 15) perc.push({ beat: bar * 4 + 3, kind: 'cymbal', vel: 0.22 });
    } else if (isBridge) {
      if (bar % 2 === 0) {
        perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.30 });
        perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.16 });
      }
      if (bar === 16 || bar === 22) perc.push({ beat: bar * 4, kind: 'chime', midi: 81, vel: 0.26 });
      perc.push({ beat: bar * 4 + 2, kind: 'shaker', vel: 0.11 });
    } else {
      if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.14 });
      perc.push({ beat: bar * 4 + 2, kind: 'tamb', vel: 0.09 });
    }
  });

  // Shimmering upward concert harp glissandos leading into Section B and back into Dawn!
  addHarpGliss(notes, 30.8, [60, 62, 64, 65, 67, 69, 72, 74, 77], 0.30, 0.12, 1.8);
  addHarpGliss(notes, 94.8, [60, 62, 65, 67, 69, 72, 77, 81], 0.28, 0.13, 1.9);

  // SECTION A (0-31): Iconic sparkling celesta + glockenspiel Lutik Starfall Motif
  addPhrase(
    notes,
    0,
    'glock',
    [
      [72, 0.5], [77, 0.5], [79, 0.5], [81, 1.5, 0.48, 'accent'], [84, 1],
      [81, 0.75], [79, 0.75], [76, 1.5], [79, 1],
      [77, 0.5], [79, 0.5], [81, 1], [74, 1], [77, 1],
      [76, 1.5], [72, 1], [74, 0.5], [76, 1],
      [74, 0.5], [77, 0.5], [82, 1], [81, 1], [79, 1],
      [81, 1.5], [77, 1], [72, 0.5], [77, 1],
      [79, 0.75], [81, 0.75], [82, 1], [81, 0.5], [79, 1],
      [79, 2], [76, 1], [79, 1]
    ],
    0.42
  );

  // Tender pastoral oboe answer counter-line in Section A
  addPhrase(
    notes,
    8,
    'oboe',
    [
      [null, 2], [69, 1], [74, 1],
      [72, 1.5], [69, 1], [72, 1.5],
      [70, 1.5], [74, 1], [77, 1.5],
      [77, 1.5], [72, 1], [69, 1.5],
      [74, 1.5], [77, 1.5], [74, 1],
      [72, 3], [null, 1]
    ],
    0.26
  );

  // SECTION B (32-63): Soaring singing flute + solo violin duet chorus!
  addPhrase(
    notes,
    32,
    'flute',
    [
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [81, 1],
      [79, 1.5], [76, 0.5], [79, 1], [84, 1],
      [84, 1], [81, 0.5], [79, 0.5], [76, 1], [79, 1],
      [77, 1.5], [74, 1], [77, 0.5], [81, 1],
      [79, 0.75], [81, 0.75], [82, 1], [86, 1.5, 0.5, 'accent'],
      [84, 1], [82, 0.5], [81, 0.5], [79, 2],
      [81, 1.5], [79, 0.5], [77, 2],
      [79, 1], [81, 1], [77, 1.5], [null, 0.5]
    ],
    0.44
  );

  // Singing solo violin warm third/sixth harmony underneath flute in Chorus
  addPhrase(
    notes,
    32,
    'violin',
    [
      [74, 1.5], [77, 1], [74, 1.5],
      [76, 1.5], [72, 1], [76, 1.5],
      [76, 1.5], [72, 1], [76, 1.5],
      [74, 2], [69, 1], [74, 1],
      [74, 1.5], [77, 1], [82, 1.5],
      [79, 1.5], [76, 1], [72, 1.5],
      [77, 2], [72, 2],
      [74, 2], [72, 1.5], [null, 0.5]
    ],
    0.30
  );

  // Twinkling celesta crown over the Chorus
  addPhrase(
    notes,
    32,
    'celesta',
    [
      [86, 1], [null, 1], [81, 1], [86, 1],
      [84, 1.5], [null, 1.5], [88, 1],
      [88, 1], [null, 1], [84, 1], [81, 1],
      [81, 1.5], [null, 1.5], [84, 1],
      [82, 1.5], [86, 1], [89, 1.5],
      [88, 1.5], [84, 1], [86, 1.5],
      [89, 2], [84, 1], [81, 1],
      [84, 1], [81, 1], [79, 1], [76, 1]
    ],
    0.30
  );

  // SECTION C (64-95): Noble French horn + solo violin soaring bridge -> tender celesta cadence
  addPhrase(
    notes,
    64,
    'violin',
    [
      [81, 1.5], [79, 0.5], [77, 1], [74, 1],
      [76, 2], [72, 1], [76, 1],
      [77, 1.5], [81, 0.5], [82, 1], [86, 1],
      [84, 2.5], [81, 1.5],
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [74, 1],
      [77, 1.5], [76, 0.5], [73, 2],
      [77, 2], [81, 1], [79, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.42
  );

  addPhrase(
    notes,
    64,
    'horn',
    [
      [62, 2], [65, 2],
      [64, 2], [60, 2],
      [65, 2], [70, 2],
      [69, 3], [65, 1],
      [67, 2], [70, 2],
      [68, 2.5], [65, 1.5],
      [69, 3], [65, 1],
      [67, 3], [null, 1]
    ],
    0.30
  );

  return finalizeTrack({
    id: 'lobby',
    title: 'Dawn Over Valenhold',
    vibe: 'Chamber orchestra overture with celesta, concert harp, flute & choir',
    bpm: 108,
    loopBeats: 96,
    reverbMix: 0.50,
    delayMix: 0.22,
    delayBeats: 0.75,
    sections: [
      { name: 'Dawn Music-Box', startBeat: 0 },
      { name: 'Soaring Horizon', startBeat: 32 },
      { name: 'Starfall Bridge', startBeat: 64 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 2. VALENHOLD HAVEN — "Floral Square of Valenhold"
// Joyful sunlit fantasy town square (G Major, 116 BPM, 20 bars = 80 beats, gentle swing):
//   Section A (0–7):   Bouncy pizzicato, rosewood marimba, & cheerful wooden flute
//   Section B (8–15):  Festive folk accordion + soaring strings & twinkling glockenspiel
//   Section C (16–19): Cozy cobblestone harp & guitar promenade turnaround
// ============================================================================
function buildValenholdTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A (0-7)
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 42, mid: [54, 57, 62, 66], walk: 45 }, // D/F#
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 45, mid: [55, 57, 60, 64], walk: 48 }, // Am7
    { bass: 50, mid: [54, 57, 60, 66], walk: 45 }, // D7
    // Section B — Festive Market Square (8-15)
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 50, mid: [54, 57, 62, 66], walk: 45 }, // D
    { bass: 47, mid: [54, 59, 62, 66], walk: 43 }, // Bm7
    { bass: 40, mid: [52, 55, 59, 64], walk: 42 }, // Em7
    { bass: 45, mid: [55, 57, 60, 64], walk: 47 }, // Am7
    { bass: 50, mid: [54, 57, 60, 66], walk: 45 }, // D9
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 43, mid: [55, 59, 62, 69], walk: 45 }, // Gadd9
    // Section C — Cozy Tavern Promenade (16-19)
    { bass: 48, mid: [55, 60, 64, 69], walk: 47 }, // C6
    { bass: 48, mid: [55, 60, 63, 67], walk: 45 }, // Cm6 (warm nostalgic turn!)
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G/D
    { bass: 50, mid: [54, 57, 62, 67], walk: 45 } // Dsus4 -> G
  ];

  chords.forEach((ch, bar) => {
    const isMarket = bar >= 8 && bar < 16;
    const isPromenade = bar >= 16;

    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 2, 3, 1, 2], 0.5, 0.44, isPromenade ? 0.24 : 0.33);
    if (!isPromenade) {
      addBarArp(notes, bar, ch.mid, 'marimba', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 0.36, 0.24);
      addRolledChord(notes, bar * 4 + 0.5, [ch.mid[0], ch.mid[1], ch.mid[2]], 'guitar', 0.20, 0.65, 0.03);
      addRolledChord(notes, bar * 4 + 2.5, [ch.mid[1], ch.mid[2], ch.mid[3]], 'guitar', 0.20, 0.65, 0.03);
    } else {
      addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.30, 1.9, 0.05);
      addBarArp(notes, bar, ch.mid, 'guitar', [0, 2, 1, 3, 2, 1, 2, 3], 0.5, 0.9, 0.26);
    }

    addWalkingBass(notes, bar, ch.bass, ch.walk, isPromenade ? 'lyrical' : 'bouncy', 0.38);

    if (isMarket || isPromenade) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isPromenade ? 0.17 : 0.14, 4.15);
    }

    // Playful village groove
    perc.push({ beat: bar * 4, kind: 'kick', vel: isPromenade ? 0.18 : 0.25 });
    perc.push({ beat: bar * 4 + 1, kind: 'shaker', vel: 0.15 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', midi: bar % 2 === 0 ? 84 : 79, vel: 0.18 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: isMarket ? 0.20 : 0.15 });
    if (bar % 2 === 1) perc.push({ beat: bar * 4 + 3.5, kind: 'triangle', vel: 0.15 });
  });

  addHarpGliss(notes, 31.0, [62, 66, 67, 69, 71, 74, 78, 79], 0.26, 0.11, 1.4);

  // Section A — Joyful wooden flute melody (with subtle Lutik Starfall call in bar 4)
  addPhrase(
    notes,
    0,
    'flute',
    [
      [79, 0.5], [78, 0.5], [79, 1], [83, 1], [79, 1],
      [78, 0.5], [74, 0.5], [78, 1], [81, 1.5], [null, 0.5],
      [76, 0.5], [79, 0.5], [83, 1], [81, 0.5], [79, 0.5], [76, 1],
      [74, 1.5], [78, 1], [74, 1.5],
      [76, 0.5], [79, 0.5], [84, 1], [83, 1], [81, 1],
      [79, 1], [74, 0.5], [76, 0.5], [79, 2],
      [81, 0.75], [79, 0.75], [76, 0.5], [79, 1], [81, 1],
      [78, 2.5], [null, 1.5]
    ],
    0.43
  );

  // Section B — Charming folk accordion + flute call-and-response!
  addPhrase(
    notes,
    32,
    'accordion',
    [
      [72, 1], [76, 0.5], [79, 0.5], [76, 1], [72, 1],
      [74, 1.5], [78, 1], [74, 1.5],
      [71, 1], [74, 0.5], [78, 0.5], [74, 1], [71, 1],
      [76, 1.5], [71, 1], [76, 1.5],
      [72, 1], [76, 1], [79, 1], [76, 1],
      [78, 1.5], [74, 0.5], [78, 2],
      [79, 1], [74, 1], [71, 1], [74, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.32
  );

  addPhrase(
    notes,
    32,
    'flute',
    [
      [84, 1], [83, 0.5], [81, 0.5], [79, 1], [84, 1],
      [86, 1.5], [81, 1], [78, 1.5],
      [83, 1], [81, 0.5], [79, 0.5], [78, 1], [83, 1],
      [79, 1.5], [76, 1], [79, 1.5],
      [81, 0.5], [83, 0.5], [84, 1], [83, 1], [81, 1],
      [86, 1.5], [83, 0.5], [81, 2],
      [79, 1], [83, 1], [86, 1], [83, 1],
      [79, 3], [null, 1]
    ],
    0.42
  );

  // Sparkling glockenspiel bells over Section B
  addPhrase(
    notes,
    32,
    'glock',
    [
      [88, 1], [null, 2], [84, 1],
      [90, 1.5], [null, 2.5],
      [86, 1], [null, 2], [83, 1],
      [83, 1.5], [null, 2.5],
      [84, 1], [88, 1], [86, 1], [84, 1],
      [90, 1.5], [null, 2.5],
      [91, 1.5], [86, 1], [83, 1.5],
      [91, 2], [null, 2]
    ],
    0.26
  );

  // Section C (64-79): Warm pastoral oboe + accordion promenade home
  addPhrase(
    notes,
    64,
    'oboe',
    [
      [76, 1], [79, 0.5], [81, 0.5], [84, 1.5], [81, 0.5],
      [79, 1.5], [75, 1], [72, 1.5],
      [74, 1], [79, 1], [83, 1.5], [79, 0.5],
      [81, 2], [78, 1.5], [null, 0.5]
    ],
    0.38
  );

  return finalizeTrack({
    id: 'valenhold',
    title: 'Floral Square of Valenhold',
    vibe: 'Sunny town square accordion, wooden flute, pizzicato & marimba',
    bpm: 116,
    loopBeats: 80,
    reverbMix: 0.36,
    delayMix: 0.14,
    delayBeats: 0.5,
    swing: 0.045,
    sections: [
      { name: 'Morning Cobblestones', startBeat: 0 },
      { name: 'Market Square Dance', startBeat: 32 },
      { name: 'Lantern Promenade', startBeat: 64 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 3. STARFALL ISLE — "Breeze of Starfall Isle"
// Bright coastal starter-island wonder (G Major, 112 BPM, 16 bars = 64 beats):
//   Section A (0–7):  Fingerpicked guitar, sea-glass waterbells & singing flute
//   Section B (8–15): Joyful coastal accordion & soaring strings with Starfall Motif echo!
// ============================================================================
function buildStarfallDawnTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 47, mid: [59, 62, 66, 71], walk: 45 }, // Bm7
    { bass: 48, mid: [60, 64, 67, 71], walk: 47 }, // Cmaj7
    { bass: 50, mid: [62, 66, 69, 72], walk: 45 }, // D7
    { bass: 40, mid: [55, 59, 64, 67], walk: 43 }, // Em7
    { bass: 48, mid: [60, 64, 67, 72], walk: 47 }, // C
    { bass: 45, mid: [57, 60, 64, 69], walk: 48 }, // Am7
    { bass: 50, mid: [62, 66, 69, 74], walk: 45 }, // D
    // Section B — Sunlit Harbor Horizon!
    { bass: 48, mid: [60, 64, 67, 71], walk: 50 }, // Cmaj7
    { bass: 50, mid: [62, 66, 69, 74], walk: 47 }, // D
    { bass: 47, mid: [59, 62, 66, 71], walk: 43 }, // Bm7
    { bass: 40, mid: [55, 59, 64, 67], walk: 45 }, // Em7
    { bass: 45, mid: [57, 60, 64, 69], walk: 48 }, // Am9
    { bass: 50, mid: [62, 66, 67, 71], walk: 45 }, // D13
    { bass: 43, mid: [55, 59, 62, 69], walk: 47 }, // Gadd9
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 } // G
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'guitar', [0, 1, 2, 3, 2, 1, 2, 3], 0.5, 0.78, 0.31);
    addBarArp(notes, bar, ch.mid, 'waterbell', isB ? [3, 2, 4, 2, 1, 3, 2, 4] : [3, -1, 2, -1, 1, -1, 2, -1], 0.5, 1.1, 0.24);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.20 : 0.12, 4.25);
    addWalkingBass(notes, bar, ch.bass, ch.walk, isB ? 'bouncy' : 'lyrical', 0.35);

    if (isB) {
      addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.24, 1.8, 0.04);
      addBarArp(notes, bar, ch.mid, 'marimba', [-1, 1, -1, 2, -1, 3, -1, 2], 0.5, 0.38, 0.22);
    }

    perc.push({ beat: bar * 4, kind: 'kick', vel: isB ? 0.26 : 0.20 });
    perc.push({ beat: bar * 4 + 1, kind: 'shaker', vel: 0.15 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', midi: 81, vel: 0.16 });
    perc.push({ beat: bar * 4 + 3, kind: isB ? 'tamb' : 'triangle', vel: 0.16 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 86, vel: 0.24 });
  });

  addPhrase(
    notes,
    0,
    'flute',
    [
      // Section A
      [79, 1], [81, 0.5], [83, 0.5], [86, 1.5], [83, 0.5],
      [81, 1], [79, 1], [78, 2],
      [76, 1], [79, 1], [83, 1.5], [81, 0.5],
      [79, 1], [78, 1], [74, 2],
      [79, 1], [83, 1], [86, 1], [88, 1],
      [86, 1.5], [83, 0.5], [81, 2],
      [79, 1], [81, 1], [83, 1], [81, 1],
      [78, 2.5], [null, 1.5],
      // Section B — Open Sea Adventure!
      [84, 1], [83, 0.5], [81, 0.5], [79, 1], [83, 1],
      [86, 1.5], [83, 0.5], [81, 2],
      [83, 1], [86, 0.5], [88, 0.5], [86, 1], [83, 1],
      [79, 1.5], [76, 1], [79, 1.5],
      [81, 0.5], [83, 0.5], [84, 1], [88, 1], [86, 1],
      [86, 1.5], [83, 0.5], [81, 2],
      [74, 0.5], [79, 0.5], [81, 0.5], [83, 1.5], [86, 1],
      [79, 3], [null, 1]
    ],
    0.42
  );

  // Folk accordion sunny harbor harmony in Section B
  addPhrase(
    notes,
    32,
    'accordion',
    [
      [76, 2], [72, 2],
      [78, 2], [74, 2],
      [74, 2], [71, 2],
      [71, 2], [76, 2],
      [72, 2], [76, 2],
      [78, 2], [74, 2],
      [71, 2], [74, 2],
      [71, 3], [null, 1]
    ],
    0.26
  );

  return finalizeTrack({
    id: 'starfall_dawn',
    title: 'Breeze of Starfall Isle',
    vibe: 'Sunlit coastal flute, folk accordion, guitar & sea-glass bells',
    bpm: 112,
    loopBeats: 64,
    reverbMix: 0.44,
    delayMix: 0.20,
    delayBeats: 0.75,
    swing: 0.03,
    sections: [
      { name: 'Starfall Beach', startBeat: 0 },
      { name: 'Sunlit Harbor Sail', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 4. EMERALD MEADOWS — "Breeze Over Greenhill"
// Open pastoral hillside adventure (D Major, 106 BPM, 16 bars = 64 beats):
//   Warm acoustic guitar, flute & pastoral oboe duet, grand piano, meadow strings & marimba
// ============================================================================
function buildMeadowsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 38, mid: [50, 57, 62, 66], walk: 42 }, // D
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 }, // A
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 }, // G
    { bass: 38, mid: [50, 57, 62, 66], walk: 40 }, // D
    { bass: 43, mid: [50, 55, 59, 66], walk: 42 }, // Gmaj7
    { bass: 45, mid: [52, 57, 62, 64], walk: 43 }, // Asus4
    { bass: 45, mid: [52, 57, 61, 64], walk: 40 }, // A
    // Section B — Open Hillside Horizon!
    { bass: 43, mid: [50, 55, 59, 66], walk: 45 }, // Gmaj7
    { bass: 45, mid: [52, 57, 61, 64], walk: 47 }, // A
    { bass: 42, mid: [54, 57, 61, 66], walk: 45 }, // F#m7
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 }, // A
    { bass: 38, mid: [50, 57, 62, 66], walk: 43 }, // D
    { bass: 38, mid: [50, 57, 62, 69], walk: 45 } // Dadd9
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'guitar', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 1.0, 0.29);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.19 : 0.12, 4.3);
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'lyrical', 0.36);

    notes.push({ beat: bar * 4, midi: ch.mid[1], dur: 2.1, vel: 0.24, inst: 'piano' });
    notes.push({ beat: bar * 4 + 2, midi: ch.mid[3], dur: 1.8, vel: 0.22, inst: 'piano' });

    if (isB) {
      addBarArp(notes, bar, ch.mid, 'marimba', [0, -1, 2, -1, 3, -1, 2, 1], 0.5, 0.42, 0.22);
      addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.22, 1.7, 0.04);
    }

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.22 });
    perc.push({ beat: bar * 4 + 1, kind: 'shaker', vel: 0.13 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.15 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.15 });
  });

  // Singing flute lead across A & B
  addPhrase(
    notes,
    0,
    'flute',
    [
      [74, 0.75], [76, 0.75], [78, 1.5], [81, 1],
      [76, 1.5], [73, 1], [69, 1.5],
      [71, 0.75], [74, 0.75], [78, 1.5], [76, 1],
      [79, 2], [78, 1], [74, 1],
      [81, 1], [78, 0.5], [76, 0.5], [74, 1], [78, 1],
      [79, 1.5], [76, 1], [71, 1.5],
      [74, 1.5], [76, 1.5], [78, 1],
      [76, 3], [null, 1],
      // B Section
      [79, 1], [81, 0.5], [83, 0.5], [81, 1], [78, 1],
      [76, 1.5], [73, 0.5], [76, 2],
      [78, 1], [81, 0.5], [85, 0.5], [81, 1], [78, 1],
      [74, 2], [78, 1], [76, 1],
      [79, 1.5], [76, 0.5], [74, 1], [71, 1],
      [73, 1], [76, 1], [81, 1], [76, 1],
      [74, 3], [78, 1],
      [74, 3], [null, 1]
    ],
    0.42
  );

  // Pastoral oboe & solo violin warm countermelody in Section B
  addPhrase(
    notes,
    32,
    'oboe',
    [
      [71, 1.5], [74, 1], [78, 1.5],
      [73, 2], [69, 2],
      [73, 1.5], [76, 1], [73, 1.5],
      [71, 2], [74, 2],
      [71, 2], [67, 2],
      [69, 2], [73, 2],
      [78, 2.5], [74, 1.5],
      [78, 2.5], [null, 1.5]
    ],
    0.29
  );

  addPhrase(
    notes,
    32,
    'glock',
    [
      [83, 1.5], [null, 1.5], [81, 1],
      [85, 1.5], [null, 2.5],
      [81, 1.5], [null, 1.5], [85, 1],
      [86, 2], [null, 2],
      [83, 1.5], [null, 2.5],
      [85, 1], [88, 1], [85, 2],
      [86, 3], [null, 1],
      [86, 2], [81, 1], [78, 1]
    ],
    0.25
  );

  return finalizeTrack({
    id: 'meadows',
    title: 'Breeze Over Greenhill',
    vibe: 'Pastoral acoustic guitar, flute & oboe duet, piano & strings',
    bpm: 106,
    loopBeats: 64,
    reverbMix: 0.44,
    delayMix: 0.16,
    delayBeats: 0.75,
    sections: [
      { name: 'Sunlit Trail', startBeat: 0 },
      { name: 'Greenhill Vista', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 5. MIRRORLAKE SHORES — "Silverlake Ripple"
// Sparkling lakeside serenity (F Lydian, 88 BPM, 16 bars = 64 beats):
//   Concert harp cascades, shimmering waterbells, flute & oboe reflections, ethereal choir
// ============================================================================
function buildMirrorlakeTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 41, mid: [53, 57, 60, 64, 67] }, // Fmaj9
    { bass: 43, mid: [55, 59, 62, 64, 67] }, // G6
    { bass: 45, mid: [52, 57, 60, 64, 67] }, // Am7
    { bass: 48, mid: [55, 60, 64, 67, 72] }, // C
    { bass: 41, mid: [53, 57, 60, 64, 69] }, // Fmaj7
    { bass: 43, mid: [55, 59, 62, 67, 71] }, // G
    { bass: 40, mid: [52, 55, 59, 64, 67] }, // Em7
    { bass: 45, mid: [52, 57, 60, 64, 67] }, // Am7
    // Section B — Sunlit Reflections
    { bass: 41, mid: [53, 57, 60, 64, 67] }, // Fmaj9
    { bass: 43, mid: [55, 59, 62, 67, 71] }, // G
    { bass: 48, mid: [55, 60, 64, 67, 72] }, // C
    { bass: 45, mid: [52, 57, 60, 64, 67] }, // Am7
    { bass: 38, mid: [50, 57, 60, 65, 69] }, // Dm7
    { bass: 43, mid: [55, 59, 62, 64, 67] }, // G6
    { bass: 41, mid: [53, 57, 60, 64, 69] }, // Fmaj7
    { bass: 48, mid: [55, 60, 62, 67, 72] } // Csus2
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.17 : 0.12, 4.5);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[3], ch.mid[4]], 'choir', 0.15, 4.5);
    }
    addBarArp(notes, bar, ch.mid, 'harp', [0, 1, 2, 3, 4, 3, 2, 1], 0.5, 1.5, 0.28);
    addBarArp(notes, bar, ch.mid, 'waterbell', [-1, 3, -1, 4, -1, 2, -1, 4], 0.5, 1.2, 0.30);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.30);

    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.16 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 84, vel: 0.26 });
    perc.push({ beat: bar * 4 + 2, kind: 'shaker', vel: 0.08 });
  });

  addPhrase(
    notes,
    2,
    'flute',
    [
      [72, 1], [76, 1], [79, 1.5], [76, 0.5],
      [74, 1.5], [79, 1], [76, 1.5],
      [72, 1], [69, 1], [72, 1], [76, 1],
      [79, 3], [null, 1],
      [81, 1], [79, 0.5], [76, 0.5], [72, 2],
      [74, 1], [79, 1], [83, 1.5], [79, 0.5],
      [76, 2], [72, 1], [74, 1],
      [72, 3], [null, 1],
      // B Section
      [77, 1], [79, 0.5], [81, 0.5], [84, 1.5], [81, 0.5],
      [79, 1.5], [76, 1], [74, 1.5],
      [76, 1], [79, 1], [84, 1], [79, 1],
      [76, 2.5], [null, 1.5],
      [74, 1], [77, 1], [81, 1], [77, 1],
      [79, 1.5], [83, 1], [79, 1.5],
      [77, 1.5], [76, 0.5], [72, 2],
      [76, 2]
    ],
    0.38
  );

  // Delicate celesta mirror reflection in Section B
  addPhrase(
    notes,
    32,
    'celesta',
    [
      [88, 1.5], [84, 2.5],
      [86, 1.5], [83, 2.5],
      [88, 1.5], [84, 2.5],
      [81, 2], [84, 2],
      [86, 1.5], [81, 2.5],
      [83, 1.5], [86, 2.5],
      [84, 2], [81, 2],
      [84, 2.5], [null, 1.5]
    ],
    0.26
  );

  return finalizeTrack({
    id: 'mirrorlake',
    title: 'Silverlake Ripple',
    vibe: 'Shimmering concert harp, waterbells, flute & misty choir',
    bpm: 88,
    loopBeats: 64,
    reverbMix: 0.60,
    delayMix: 0.28,
    delayBeats: 0.75,
    sections: [
      { name: 'Still Waters', startBeat: 0 },
      { name: 'Sunlit Reflections', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 6. STARLIGHT COVE & SHOALS — "Moonbeam Harbor"
// Nostalgic twilight seaside romance (Eb Major, 82 BPM, 16 bars = 64 beats):
//   Grand piano, concert harp, Parisian celesta, singing solo violin, warm horn & choir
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
    if (isB) {
      addBarPad(notes, bar, [ch.mid[2] + 12, ch.mid[4] + 12], 'choir', 0.15, 4.6);
    }
    addBarArp(notes, bar, ch.mid, 'piano', [0, 1, 2, 4, 3, 2, 1, 3], 0.5, 1.4, 0.29);
    addRolledChord(notes, bar * 4, ch.mid.slice(0, 4), 'harp', 0.25, 2.3, 0.055);
    addBarArp(notes, bar, ch.mid, 'waterbell', [-1, 3, -1, 4, -1, 2, -1, 4], 0.5, 1.3, 0.20);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.30);

    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.14 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 82, vel: 0.26 });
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
    vibe: 'Nostalgic moonlit piano, solo violin, concert harp & celesta',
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
// 7. WHISPERWOOD GROVE — "Emerald Canopy Whispers"
// Enchanted woodland whimsy (A Dorian, 108 BPM, 16 bars = 64 beats, lilting swing):
//   Pizzicato & rosewood marimba bounce, flute & oboe forest sprites, harp sparkles
// ============================================================================
function buildWhisperwoodTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 45, mid: [52, 57, 60, 64], walk: 48 }, // Am
    { bass: 50, mid: [54, 57, 62, 66], walk: 45 }, // D (Dorian sparkle!)
    { bass: 48, mid: [52, 55, 60, 64], walk: 47 }, // C
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [52, 57, 60, 64], walk: 48 }, // Am
    { bass: 50, mid: [54, 57, 62, 66], walk: 45 }, // D
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em
    // Section B — Enchanted Sprite Dance
    { bass: 41, mid: [53, 57, 60, 64], walk: 45 }, // Fmaj7
    { bass: 43, mid: [50, 55, 59, 64], walk: 47 }, // G6
    { bass: 48, mid: [52, 55, 60, 64], walk: 47 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am
    { bass: 40, mid: [52, 55, 59, 66], walk: 43 } // Em9
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 2, 3, 1, 2], 0.5, 0.48, 0.31);
    addBarArp(notes, bar, ch.mid, 'marimba', [0, -1, 2, 3, -1, 1, 2, -1], 0.5, 0.42, 0.25);
    addBarArp(notes, bar, ch.mid, 'harp', [0, -1, -1, 2, 3, -1, 1, -1], 0.5, 1.15, 0.22);
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'lyrical', 0.34);

    if (isB) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.16, 4.25);
    }

    perc.push({ beat: bar * 4, kind: 'wood', midi: 82, vel: 0.19 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'tamb', vel: 0.14 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'wood', midi: 77, vel: 0.16 });
    if (bar % 2 === 1) perc.push({ beat: bar * 4 + 3.5, kind: 'triangle', vel: 0.13 });
  });

  addPhrase(
    notes,
    0,
    'flute',
    [
      [69, 0.5], [72, 0.5], [76, 1], [74, 0.5], [72, 0.5], [71, 1],
      [74, 1], [78, 1], [76, 1.5], [null, 0.5],
      [79, 0.75], [76, 0.75], [74, 0.5], [72, 1], [74, 1],
      [71, 1.5], [69, 0.5], [67, 1.5], [null, 0.5],
      [69, 0.5], [72, 0.5], [76, 0.5], [79, 0.5], [81, 1], [79, 1],
      [78, 1], [74, 1], [76, 1.5], [null, 0.5],
      [77, 0.75], [76, 0.75], [72, 0.5], [74, 1], [71, 1],
      [69, 2.5], [null, 1.5],
      // B Section
      [77, 0.75], [81, 0.75], [84, 1], [81, 0.5], [79, 1],
      [79, 1], [83, 1], [79, 1.5], [null, 0.5],
      [84, 0.75], [83, 0.75], [79, 0.5], [76, 1], [79, 1],
      [81, 2], [76, 1.5], [null, 0.5],
      [77, 1], [74, 0.5], [76, 0.5], [77, 1], [81, 1],
      [79, 1.5], [74, 1], [71, 1.5],
      [72, 0.75], [74, 0.75], [76, 1], [74, 0.5], [71, 1],
      [69, 3], [null, 1]
    ],
    0.43
  );

  // Cheeky pastoral oboe woodland counterpoint
  addPhrase(
    notes,
    32,
    'oboe',
    [
      [72, 1.5], [76, 1], [72, 1.5],
      [74, 1.5], [79, 1], [74, 1.5],
      [76, 1.5], [72, 1], [76, 1.5],
      [72, 2], [69, 2],
      [69, 1.5], [72, 1], [74, 1.5],
      [71, 1.5], [74, 1], [67, 1.5],
      [69, 2], [71, 2],
      [69, 2.5], [null, 1.5]
    ],
    0.29
  );

  addPhrase(
    notes,
    32,
    'celesta',
    [
      [89, 1], [null, 2], [84, 1],
      [86, 1.5], [null, 2.5],
      [88, 1], [null, 2], [84, 1],
      [81, 2], [null, 2],
      [86, 1], [null, 2], [81, 1],
      [83, 1.5], [null, 2.5],
      [81, 2], [79, 1], [76, 1],
      [81, 2], [null, 2]
    ],
    0.25
  );

  return finalizeTrack({
    id: 'whisperwood',
    title: 'Emerald Canopy Whispers',
    vibe: 'Enchanted forest flute & oboe, marimba, pizzicato & harp',
    bpm: 108,
    loopBeats: 64,
    reverbMix: 0.46,
    delayMix: 0.22,
    delayBeats: 0.75,
    swing: 0.035,
    sections: [
      { name: 'Mossy Path', startBeat: 0 },
      { name: 'Canopy Sprites', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 8. BRIARWOOD THICKET & GOBLIN OUTPOST — "Shadowed Briarwood Patrol"
// Mischievous twilight woodland patrol (D Dorian, 114 BPM, 16 bars = 64 beats):
//   Staccato pizzicato, baroque harpsichord, nimble oboe & flute, stealth timpani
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
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.20 : 0.14, 4.2);
    addWalkingBass(notes, bar, ch.bass, ch.walk, isB ? 'driving' : 'bouncy', 0.36);

    perc.push({ beat: bar * 4, kind: isB ? 'timpani' : 'kick', midi: ch.bass, vel: isB ? 0.34 : 0.24 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', midi: 80, vel: 0.21 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'tamb', vel: 0.15 });
    if (isB) perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.19 });
    if (bar % 2 === 1) perc.push({ beat: bar * 4 + 3.5, kind: 'wood', midi: 75, vel: 0.18 });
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
    vibe: 'Dorian pizzicato, harpsichord, nimble oboe & solo violin',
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
//   Noble French horn, grand piano, highland guitar, pitched timpani & forge anvil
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
    addBarArp(notes, bar, ch.mid, 'guitar', [0, 1, 2, 1, 0, 2, 3, 2], 0.5, 0.85, 0.29);
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'driving', 0.39);

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.38 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'kick', vel: 0.24 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'wood', midi: 74, vel: 0.14 });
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
    vibe: 'Noble French horn, highland violin, grand piano & forge anvil',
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
// 10. ASHEN RUINS & CITADEL — "Sands of the Ashen Citadel"
// Ancient mystical Phrygian ruins (E Phrygian Dominant, 98 BPM, 16 bars = 64 beats):
//   Double-course oud, mystic oboe & flute, baroque harpsichord, goblet drum & strings
// ============================================================================
function buildRuinsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    { bass: 45, mid: [52, 57, 60, 64] }, // Am
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 43, mid: [50, 55, 59, 62] }, // G
    { bass: 41, mid: [53, 56, 60, 65] }, // Fm
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    // Section B — Shimmering Citadel Caravan
    { bass: 45, mid: [52, 57, 60, 64] }, // Am
    { bass: 43, mid: [50, 55, 59, 62] }, // G
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    { bass: 38, mid: [50, 53, 57, 62] }, // Dm
    { bass: 41, mid: [53, 57, 60, 65] }, // F
    { bass: 40, mid: [52, 56, 59, 64] }, // E
    { bass: 40, mid: [52, 56, 59, 65] } // E(b9)
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB ? 0.19 : 0.13, 4.3);
    addBarArp(notes, bar, ch.mid, 'oud', [0, -1, 1, 2, 0, 2, 3, 2], 0.5, 0.72, 0.34);
    if (isB) {
      addBarArp(notes, bar, ch.mid, 'harp', [0, 2, 3, 4, 3, 2, 1, 2], 0.5, 1.1, 0.24);
    }
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'lyrical', 0.34);

    perc.push({ beat: bar * 4, kind: 'goblet', vel: 0.34 });
    perc.push({ beat: bar * 4 + 1, kind: 'goblet', vel: 0.22 }); // crisp tek
    perc.push({ beat: bar * 4 + 1.5, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.28 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'tamb', vel: 0.18 });
  });

  // Section A — Catchy Phrygian oud & mystic oboe
  addPhrase(
    notes,
    0,
    'oud',
    [
      [64, 0.75], [65, 0.75], [68, 1], [65, 0.5], [64, 1],
      [69, 1], [68, 0.5], [65, 1], [64, 1.5],
      [64, 0.5], [68, 0.5], [71, 1], [72, 0.5], [71, 0.5], [68, 1],
      [69, 2], [64, 1.5], [null, 0.5],
      [77, 1], [76, 0.5], [72, 0.5], [71, 1], [68, 1],
      [74, 1.5], [71, 0.5], [67, 2],
      [69, 1], [72, 0.5], [71, 0.5], [68, 1], [65, 1],
      [64, 3], [null, 1]
    ],
    0.42
  );

  // Section B — Singing mystic oboe + wooden flute unison octave shimmer
  addPhrase(
    notes,
    32,
    'oboe',
    [
      [76, 1], [81, 1], [80, 0.5], [76, 0.5], [72, 1],
      [74, 1.5], [79, 1], [74, 1.5],
      [72, 1], [77, 1], [76, 0.5], [72, 0.5], [69, 1],
      [71, 2], [68, 1.5], [null, 0.5],
      [74, 1], [77, 0.5], [76, 0.5], [74, 1], [69, 1],
      [72, 1], [77, 1], [76, 1], [72, 1],
      [71, 0.75], [72, 0.75], [76, 1], [71, 0.5], [68, 1],
      [64, 3], [null, 1]
    ],
    0.38
  );

  return finalizeTrack({
    id: 'ruins',
    title: 'Mirage of the Ashen Dunes',
    vibe: 'Desert oud, mystic oboe, concert harp & goblet drums',
    bpm: 98,
    loopBeats: 64,
    reverbMix: 0.50,
    delayMix: 0.22,
    delayBeats: 0.75,
    sections: [
      { name: 'Sunbleached Pillars', startBeat: 0 },
      { name: 'Citadel Mirage', startBeat: 32 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 11. SUNSCORCHED DUNES & MIRAGE CANYON — "Mirage Bazaar of the Dunes"
// Spirited caravan oasis bazaar (D Phrygian Dominant, 114 BPM, 16 bars = 64 beats):
//   Double-course oud, folk accordion, oasis flute, solo violin, marimba & goblet groove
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
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'goblet', vel: 0.23 });
    perc.push({ beat: bar * 4 + 2, kind: 'shaker', vel: 0.15 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.30 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.20 });
  });

  // Singing desert flute across A & B
  addPhrase(
    notes,
    0,
    'flute',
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
    vibe: 'Sunlit desert oud, accordion, oasis flute & goblet drums',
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
//   Parisian celesta, concert harp, chamber choir, solo violin, flute & ice-chimes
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
    addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.28, 2.2, 0.05);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB ? 0.22 : 0.17, 4.4);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'choir', 0.18, 4.5);
    }
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.33);

    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.18 });
    if (bar === 8) perc.push({ beat: bar * 4, kind: 'chime', midi: 88, vel: 0.28 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', midi: 84, vel: 0.12 });
    if (bar >= 4) perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: isB ? 0.28 : 0.20 });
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
    vibe: 'Crystalline celesta, aurora choir, solo violin & winter harp',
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
    addBarArp(notes, bar, ch.mid, 'oud', [0, 1, 2, 1, 3, 2, 1, 0], 0.5, 0.52, 0.36);
    addBarArp(notes, bar, ch.mid, 'piano', [0, 2, 3, 2], 1, 0.85, 0.29);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[1], ch.mid[3]], 'strings', isB ? 0.26 : 0.21, 4.3);
    if (isB) {
      addBarPad(notes, bar, [ch.mid[0] + 12, ch.mid[2] + 12], 'choir', 0.16, 4.3);
    }
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'driving', 0.45);

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.44 });
    perc.push({ beat: bar * 4 + 1, kind: 'goblet', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.28 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.34 });
    perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.26 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'goblet', vel: 0.22 });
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
    vibe: 'Volcanic brass horns, blazing oud, timpani & forge anvils',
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
//   Driving pizzicato & harpsichord, French horn fanfare, solo violin & snare march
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
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 0, 2, 3, 1], 0.5, 0.42, 0.38);
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 3, 2, 3, 1, 2, 3, 2], 0.5, 0.42, 0.25);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[1], ch.mid[3]], 'strings', isB ? 0.25 : 0.20, 4.15);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'driving', 0.46);

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.46 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'tamb', vel: 0.20 });
    perc.push({ beat: bar * 4 + 1, kind: 'snare', vel: 0.30 });
    perc.push({ beat: bar * 4 + 2, kind: 'kick', vel: 0.42 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.32 });
    perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.34 });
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
    vibe: 'Heroic solo violin, French horn fanfare, harpsichord & timpani',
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
// 15. FRACTURED BELFRY PQ — "Clockwork Belfry Waltz" (NEW Dedicated Theme!)
// Whimsical enchanted clocktower & astrolabe puzzle (C Minor / Eb Major, 118 BPM, 16 bars):
//   Baroque harpsichord, ticking dual-pitch woodblock pendulum, Parisian celesta,
//   playful oboe, whimsical folk accordion lift in upper belfry, & chiming bells!
// ============================================================================
function buildBelfryTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A — Pendulum Gears (C minor baroque whimsy)
    { bass: 36, mid: [48, 51, 55, 60], walk: 43 }, // Cm
    { bass: 43, mid: [50, 55, 59, 62], walk: 41 }, // G
    { bass: 44, mid: [51, 56, 60, 63], walk: 43 }, // Abmaj7
    { bass: 43, mid: [50, 55, 59, 65], walk: 41 }, // G7
    { bass: 41, mid: [53, 56, 60, 65], walk: 43 }, // Fm
    { bass: 36, mid: [48, 51, 55, 60], walk: 41 }, // Cm
    { bass: 38, mid: [50, 53, 56, 60], walk: 43 }, // Dm7b5
    { bass: 43, mid: [50, 55, 59, 62], walk: 41 }, // G
    // Section B — Astrolabe Spire (Bright Eb Major whimsical lift!)
    { bass: 39, mid: [51, 55, 58, 63], walk: 43 }, // Eb
    { bass: 46, mid: [53, 58, 62, 65], walk: 43 }, // Bb
    { bass: 36, mid: [48, 51, 55, 60], walk: 41 }, // Cm7
    { bass: 43, mid: [50, 55, 58, 62], walk: 41 }, // Gm7
    { bass: 44, mid: [51, 56, 60, 63], walk: 46 }, // Abmaj7
    { bass: 39, mid: [51, 55, 58, 63], walk: 41 }, // Eb/G
    { bass: 41, mid: [53, 56, 60, 65], walk: 43 }, // Fm7
    { bass: 43, mid: [50, 55, 59, 65], walk: 41 } // G7 -> Cm
  ];

  chords.forEach((ch, bar) => {
    const isB = bar >= 8;
    // Crisp baroque harpsichord + playful pizzicato clockwork pulse
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 2, 1, 3, 2, 3, 1, 2], 0.5, 0.44, 0.30);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, -1, 2, -1, 1, -1, 3, -1], 0.5, 0.38, 0.28);
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'bouncy', 0.36);

    if (isB) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.16, 4.2);
      addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.24, 1.5, 0.035);
    }

    // Iconic clockwork tick-tock pendulum percussion (alternating high/low woodblock!)
    perc.push({ beat: bar * 4, kind: 'wood', midi: 88, vel: 0.22 });
    perc.push({ beat: bar * 4 + 1, kind: 'wood', midi: 81, vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', midi: 88, vel: 0.20 });
    perc.push({ beat: bar * 4 + 3, kind: 'wood', midi: 81, vel: 0.16 });
    perc.push({ beat: bar * 4, kind: 'kick', vel: isB ? 0.24 : 0.18 });
    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.17 });
    if (bar === 8 || bar === 15) perc.push({ beat: bar * 4, kind: 'chime', midi: 87, vel: 0.25 });
  });

  // Section A — Sparkling celesta & glockenspiel clocktower music-box theme
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [72, 0.5], [75, 0.5], [79, 1], [75, 0.5], [74, 0.5], [72, 1],
      [71, 0.5], [74, 0.5], [79, 1], [74, 1], [71, 1],
      [72, 0.5], [75, 0.5], [80, 1], [79, 0.5], [75, 0.5], [72, 1],
      [74, 1.5], [79, 1], [74, 1.5],
      [77, 0.5], [80, 0.5], [84, 1], [80, 0.5], [77, 0.5], [75, 1],
      [79, 0.5], [75, 0.5], [72, 1], [75, 1], [79, 1],
      [80, 0.75], [77, 0.75], [74, 0.5], [77, 1], [74, 1],
      [71, 2.5], [74, 1.5]
    ],
    0.42
  );

  // Cheeky staccato oboe counter-phrases in A
  addPhrase(
    notes,
    0,
    'oboe',
    [
      [null, 2], [72, 0.5, 0.30, 'staccato'], [75, 0.5, 0.30, 'staccato'], [79, 1],
      [null, 2], [71, 0.5, 0.30, 'staccato'], [74, 0.5, 0.30, 'staccato'], [79, 1],
      [null, 2], [75, 0.5, 0.30, 'staccato'], [79, 0.5, 0.30, 'staccato'], [80, 1],
      [79, 1.5], [74, 1], [71, 1.5],
      [null, 2], [77, 0.5, 0.30, 'staccato'], [80, 0.5, 0.30, 'staccato'], [77, 1],
      [null, 2], [75, 0.5, 0.30, 'staccato'], [72, 0.5, 0.30, 'staccato'], [75, 1],
      [74, 1.5], [77, 1], [74, 1.5],
      [74, 2], [71, 2]
    ],
    0.30
  );

  // Section B — Whimsical folk accordion & glockenspiel spire waltz!
  addPhrase(
    notes,
    32,
    'accordion',
    [
      [75, 1], [79, 0.5], [82, 0.5], [79, 1], [75, 1],
      [77, 1.5], [74, 1], [70, 1.5],
      [72, 1], [75, 0.5], [79, 0.5], [75, 1], [72, 1],
      [74, 1.5], [70, 1], [74, 1.5],
      [75, 1], [80, 0.5], [79, 0.5], [75, 1], [72, 1],
      [75, 1.5], [79, 1], [82, 1.5],
      [80, 1], [77, 0.5], [75, 0.5], [74, 1], [72, 1],
      [71, 2], [74, 1], [79, 1]
    ],
    0.36
  );

  addPhrase(
    notes,
    32,
    'glock',
    [
      [87, 1], [null, 2], [82, 1],
      [86, 1.5], [null, 2.5],
      [84, 1], [null, 2], [79, 1],
      [82, 1.5], [null, 2.5],
      [87, 1], [84, 1], [80, 2],
      [87, 1.5], [null, 2.5],
      [89, 1], [84, 1], [80, 2],
      [86, 2], [83, 2]
    ],
    0.28
  );

  return finalizeTrack({
    id: 'belfry',
    title: 'Clockwork Belfry Waltz',
    vibe: 'Whimsical baroque harpsichord, clockwork chimes, celesta & accordion',
    bpm: 118,
    loopBeats: 64,
    reverbMix: 0.48,
    delayMix: 0.24,
    delayBeats: 0.5,
    swing: 0.04,
    sections: [
      { name: 'Pendulum Gears', startBeat: 0 },
      { name: 'Astrolabe Spire', startBeat: 32 }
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
    if (sunken && isB) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[3] + 12], 'choir', 0.16, 4.4);
    }
    addBarArp(notes, bar, ch.mid, ostinatoInst, [0, 2, 3, 2, 1, 2, 3, 1], 0.5, sunken ? 0.9 : 0.48, 0.32);
    addBarArp(notes, bar, ch.mid, colorInst, [0, -1, 1, -1, 2, -1, 3, -1], 0.5, sunken ? 1.4 : 0.4, 0.24);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 10, sunken ? 'lyrical' : 'bouncy', 0.39);

    perc.push({ beat: bar * 4, kind: sunken ? 'timpani' : 'kick', midi: ch.bass, vel: 0.32 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', midi: sunken ? 74 : 80, vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: sunken ? 0.16 : 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: sunken ? 'triangle' : 'tamb', vel: 0.16 });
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
      ? 'Flooded temple waterbells, concert harp, choir & echoing flute'
      : 'Mischievous vault pizzicato, rosewood marimba, oboe & celesta',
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
//   Harpsichord & celesta arcane engine, soaring violin + flute + French horn,
//   dramatic chamber choir & heroic minor transformation of the Lutik Starfall Motif!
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
    if (isB) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[3] + 12], 'choir', 0.18, 4.25);
    }
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 0.48, 0.26);
    addBarArp(notes, bar, ch.mid, 'celesta', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 0.65, 0.25);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 0, 3, 1, 2, 0, 2], 0.5, 0.42, 0.29);
    addWalkingBass(notes, bar, ch.bass, ch.bass + 7, 'driving', 0.42);

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.40 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.24 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.18 });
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
    vibe: 'Cosmic harpsichord, solo violin, French horn, choir & arcane bells',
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

/**
 * 19. Frontier Bastion Garrison (Era 2 Safe Hub — 108 BPM, G Major / D Mixolydian)
 * Proud rustic garrison theme with acoustic guitar strums, noble French horn melody,
 * nimble flute counter-phrases, harp arpeggios, warm strings, and crisp march percussion.
 */
function buildFrontierBastionTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  // 16-bar two-section harmonic progression (G Maj -> D/F# -> Em -> C -> G -> C -> Am -> D7,
  // then B section lifts through C -> D -> Bm -> Em -> C -> Am -> D7 -> G)
  const chords: ChordBar[] = [
    // Section A: Watchtower Courtyard
    { bass: 43, mid: [55, 59, 62], walk: 42 }, // G
    { bass: 42, mid: [54, 57, 62], walk: 40 }, // D/F#
    { bass: 40, mid: [55, 59, 64], walk: 43 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [57, 60, 64], walk: 47 }, // Am
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    // Section B: Bastion Banner March
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 62], walk: 45 }, // Bm
    { bass: 40, mid: [55, 59, 64], walk: 43 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [57, 60, 64], walk: 48 }, // Am
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    { bass: 43, mid: [55, 59, 62], walk: 50 }  // G
  ];

  chords.forEach((ch, bar) => {
    const b = bar * 4;
    addWalkingBass(notes, bar, ch.bass, ch.walk, bar >= 8 ? 'bouncy' : 'lyrical', 0.36);
    addBarArp(notes, bar, ch.mid, 'guitar', [0, 1, 2, 1, 0, 2, 1, 2], 0.5, 0.85, 0.31);
    addBarArp(notes, bar, ch.mid, 'harp', [0, -1, 2, -1, 1, -1, 3, -1], 0.5, 1.3, 0.25);
    addBarPad(notes, bar, ch.mid, 'strings', bar >= 8 ? 0.19 : 0.14, 4.15);

    // Crisp rustic garrison march pulse
    perc.push({ beat: b, kind: 'kick', vel: 0.34 });
    perc.push({ beat: b + 1.5, kind: 'tamb', vel: 0.22 });
    perc.push({ beat: b + 2, kind: 'snare', vel: bar >= 8 ? 0.28 : 0.2 });
    perc.push({ beat: b + 3.5, kind: 'tamb', vel: 0.24 });
    if (bar % 4 === 3) {
      perc.push({ beat: b + 3, kind: 'timpani', midi: ch.bass, vel: 0.34 });
      perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.24 });
    }
  });

  // Heroic sentinel French horn theme (Section A + soaring octave lift in Section B)
  addPhrase(
    notes,
    0,
    'horn',
    [
      // Section A
      [62, 0.5], [67, 1.5, 0.44, 'accent'], [71, 1], [69, 1],
      [66, 2], [62, 1.5], [64, 0.5],
      [67, 1.5], [71, 1], [74, 1.5],
      [72, 2.5], [null, 1.5],
      [71, 1], [67, 1], [69, 1], [71, 1],
      [72, 1.5], [74, 0.5], [72, 1], [69, 1],
      [67, 1.5], [69, 1], [71, 1.5],
      [69, 3], [null, 1],
      // Section B
      [72, 1.5, 0.46, 'accent'], [71, 0.5], [72, 1], [76, 1],
      [74, 2], [71, 1], [69, 1],
      [71, 1.5], [74, 1], [71, 1.5],
      [67, 2.5], [null, 1.5],
      [72, 1], [74, 1], [76, 1.5], [74, 0.5],
      [72, 1.5], [69, 1], [72, 1.5],
      [74, 2], [72, 1], [69, 1],
      [67, 3], [null, 1]
    ],
    0.42
  );

  // Airy fife/flute counter-melody dancing above the bastion
  addPhrase(
    notes,
    0,
    'flute',
    [
      [null, 2], [74, 0.5], [76, 0.5], [79, 1],
      [78, 1.5], [74, 1.5], [null, 1],
      [null, 2], [79, 1], [83, 1],
      [84, 1.5], [83, 0.5], [79, 2],
      [null, 4],
      [84, 1], [83, 0.5], [81, 0.5], [79, 2],
      [81, 1], [83, 1], [84, 1], [81, 1],
      [78, 2.5], [null, 1.5],
      // B section bright unison/sixth harmony
      [76, 1.5], [74, 0.5], [76, 1], [79, 1],
      [81, 2], [78, 1], [74, 1],
      [78, 1.5], [79, 1], [83, 1.5],
      [79, 2.5], [null, 1.5],
      [84, 1], [83, 1], [81, 1], [79, 1],
      [81, 1.5], [79, 1], [76, 1.5],
      [78, 2], [79, 1], [81, 1],
      [79, 3], [null, 1]
    ],
    0.34
  );

  addHarpGliss(notes, 30.8, [55, 59, 62, 66, 67, 71, 74, 79], 0.28, 0.12, 1.5);
  addHarpGliss(notes, 62.6, [55, 59, 62, 67, 71, 74, 79], 0.26, 0.14, 1.4);

  return finalizeTrack({
    id: 'frontier_bastion',
    title: 'Frontier Bastion Garrison',
    vibe: 'Proud frontier French horn, acoustic guitar, fife flute & warm garrison strings',
    bpm: 108,
    loopBeats: 64,
    reverbMix: 0.44,
    delayMix: 0.15,
    delayBeats: 0.75,
    sections: [
      { name: 'Watchtower Courtyard', startBeat: 0 },
      { name: 'Bastion Banner March', startBeat: 32 }
    ],
    notes,
    perc
  });
}

/**
 * 20. Ironfang Warfront Siege (Era 2 Flagship 6-Chamber PQ — 126 BPM, D Minor / Dorian)
 * Urgent tactical siege march with galloping pizzicato, crisp snare & pitched timpani,
 * harpsichord drive, and dual solo violin + noble French horn battle themes.
 */
function buildWarfrontTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A: Siege Barricade Advance
    { bass: 38, mid: [50, 53, 57], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62], walk: 45 }, // Bb
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 61], walk: 43 }, // A
    { bass: 38, mid: [50, 53, 57], walk: 43 }, // Dm
    { bass: 43, mid: [55, 58, 62], walk: 45 }, // Gm
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 45, mid: [52, 57, 61], walk: 43 }, // A
    // Section B: Twin-Pylon Rampart Push
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 38, mid: [50, 53, 57], walk: 41 }, // Dm
    { bass: 41, mid: [53, 57, 60], walk: 43 }, // F
    { bass: 43, mid: [55, 58, 62], walk: 46 }, // Gm
    { bass: 38, mid: [50, 53, 57], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61], walk: 38 }  // A7 -> Dm
  ];

  chords.forEach((ch, bar) => {
    const b = bar * 4;
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'driving', 0.4);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 2, 0, 2, 1, 3], 0.5, 0.36, 0.36);
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 1, 2, 3, 2, 1, 2, 0], 0.5, 0.42, 0.22);
    addBarPad(notes, bar, ch.mid, 'strings', bar >= 8 ? 0.21 : 0.16, 4.1);

    // Tactical war-march percussion
    perc.push({ beat: b, kind: 'timpani', midi: ch.bass, vel: 0.44 });
    perc.push({ beat: b + 1, kind: 'snare', vel: 0.28 });
    perc.push({ beat: b + 2, kind: 'timpani', midi: ch.bass + 7, vel: 0.36 });
    perc.push({ beat: b + 2.5, kind: 'snare', vel: 0.22 });
    perc.push({ beat: b + 3, kind: 'snare', vel: 0.32 });
    perc.push({ beat: b + 3.5, kind: 'wood', vel: 0.2 });
    if (bar === 0 || bar === 8) {
      perc.push({ beat: b, kind: 'cymbal', vel: 0.32 });
    }
    if (bar % 4 === 3) {
      perc.push({ beat: b + 3.25, kind: 'snare', vel: 0.28 });
      perc.push({ beat: b + 3.5, kind: 'timpani', midi: ch.bass, vel: 0.42 });
      perc.push({ beat: b + 3.75, kind: 'snare', vel: 0.32 });
    }
  });

  // Urgent heroic solo violin battle theme
  addPhrase(
    notes,
    0,
    'violin',
    [
      // Section A
      [74, 0.5], [77, 0.5], [81, 1.5, 0.46, 'accent'], [79, 0.5], [77, 1],
      [74, 1.5], [70, 1], [74, 1.5],
      [76, 1], [79, 1], [76, 1], [72, 1],
      [73, 2.5], [76, 0.5], [79, 1],
      [81, 1.5, 0.48, 'accent'], [77, 0.5], [74, 1], [77, 1],
      [79, 1.5], [82, 1], [79, 1.5],
      [77, 1], [74, 1], [70, 1], [74, 1],
      [73, 3], [null, 1],
      // Section B — Rampart Breakthrough
      [70, 0.5], [74, 0.5], [77, 1.5, 0.48, 'accent'], [79, 1.5],
      [81, 1], [79, 1], [76, 1], [72, 1],
      [74, 1.5], [77, 0.5], [81, 2],
      [81, 1], [84, 1], [81, 1], [77, 1],
      [79, 1.5], [77, 0.5], [74, 1], [79, 1],
      [81, 2], [77, 1], [74, 1],
      [77, 1.5], [74, 1], [70, 1.5],
      [73, 2.5], [76, 0.5], [79, 1]
    ],
    0.43
  );

  // Brass French horn war-calls anchoring the siege
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 2], [69, 2],
      [65, 2], [62, 2],
      [64, 2], [67, 2],
      [69, 3], [null, 1],
      [62, 2], [65, 2],
      [67, 2], [70, 2],
      [70, 2], [65, 2],
      [69, 3], [null, 1],
      // B Section soaring counter-brass
      [70, 2, 0.42, 'accent'], [65, 2],
      [67, 2], [72, 2],
      [69, 2], [62, 2],
      [65, 2], [69, 2],
      [67, 2], [70, 2],
      [69, 2], [65, 2],
      [70, 2], [65, 2],
      [69, 3], [null, 1]
    ],
    0.36
  );

  return finalizeTrack({
    id: 'warfront',
    title: 'Ironfang Warfront Siege',
    vibe: 'Driving siege pizzicato, pitched timpani march, solo violin & French horn',
    bpm: 126,
    loopBeats: 64,
    reverbMix: 0.48,
    delayMix: 0.18,
    delayBeats: 0.75,
    sections: [
      { name: 'Outer Siege Barricade', startBeat: 0 },
      { name: 'Overlord Siege Deck', startBeat: 32 }
    ],
    notes,
    perc
  });
}

/**
 * 21. Sovereign of the Realm (World Boss Confrontation & Ironfang Fortress — 132 BPM, E Minor)
 * Monumental boss-battle theme with thunderous timpani, epic choir swells, fierce French horn
 * calls, soaring solo violin, concert harp sweeps, and relentless string ostinato.
 */
function buildWorldBossTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A: Sovereign Awakening
    { bass: 40, mid: [52, 55, 59], walk: 47 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 45, mid: [52, 57, 60], walk: 47 }, // Am
    { bass: 47, mid: [54, 59, 63], walk: 45 }, // B
    { bass: 40, mid: [52, 55, 59], walk: 43 }, // Em
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 47, mid: [54, 59, 63], walk: 40 }, // B
    // Section B: Titan Clash (Epic Choir Climax)
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 40, mid: [52, 55, 59], walk: 43 }, // Em
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [52, 57, 60], walk: 48 }, // Am
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 47, mid: [54, 59, 63], walk: 47 }, // B
    { bass: 47, mid: [54, 59, 63], walk: 40 }  // B7 -> Em
  ];

  chords.forEach((ch, bar) => {
    const b = bar * 4;
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'driving', 0.44);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 1, 2, 1, 0, 2, 1, 3], 0.5, 0.34, 0.36);
    addBarPad(notes, bar, ch.mid, 'strings', 0.22, 4.15);
    addBarPad(notes, bar, ch.mid.map((m) => m + 12), 'choir', bar >= 8 ? 0.22 : 0.14, 4.15);

    // Relentless boss timpani + snare + cymbal
    perc.push({ beat: b, kind: 'timpani', midi: ch.bass, vel: 0.48 });
    perc.push({ beat: b + 0.75, kind: 'timpani', midi: ch.bass, vel: 0.32 });
    perc.push({ beat: b + 1.5, kind: 'snare', vel: 0.32 });
    perc.push({ beat: b + 2, kind: 'timpani', midi: ch.bass + 7, vel: 0.42 });
    perc.push({ beat: b + 3, kind: 'snare', vel: 0.36 });
    perc.push({ beat: b + 3.5, kind: 'timpani', midi: ch.bass, vel: 0.38 });
    if (bar === 0 || bar === 8 || bar === 14) {
      perc.push({ beat: b, kind: 'cymbal', vel: 0.38 });
    }
    if (bar % 4 === 3) {
      perc.push({ beat: b + 2.5, kind: 'snare', vel: 0.3 });
      perc.push({ beat: b + 3.25, kind: 'snare', vel: 0.32 });
      perc.push({ beat: b + 3.75, kind: 'timpani', midi: ch.bass + 7, vel: 0.44 });
    }
  });

  // Epic French Horn brass leitmotif
  addPhrase(
    notes,
    0,
    'horn',
    [
      // Section A
      [64, 1.5, 0.48, 'accent'], [67, 0.5], [71, 2],
      [72, 1.5], [71, 0.5], [67, 2],
      [69, 1.5], [72, 1], [69, 1.5],
      [66, 3], [null, 1],
      [64, 1], [67, 1], [71, 1.5], [74, 0.5],
      [71, 2], [67, 2],
      [72, 1.5], [71, 1], [69, 1.5],
      [66, 3], [null, 1],
      // Section B — Soaring Clash
      [72, 1.5, 0.5, 'accent'], [76, 1], [74, 1.5],
      [74, 1.5], [78, 1], [74, 1.5],
      [76, 2], [71, 2],
      [74, 1.5], [71, 1], [67, 1.5],
      [69, 1.5], [72, 1], [76, 1.5],
      [72, 2], [76, 2],
      [75, 2.5], [71, 1.5],
      [75, 3], [null, 1]
    ],
    0.45
  );

  // Fierce solo violin cutting across the choir
  addPhrase(
    notes,
    0,
    'violin',
    [
      [76, 1.5], [79, 0.5], [83, 2],
      [84, 1.5], [83, 0.5], [79, 2],
      [81, 1], [84, 1], [81, 1], [76, 1],
      [78, 2.5], [79, 0.5], [81, 1],
      [83, 1.5], [79, 0.5], [76, 1], [79, 1],
      [83, 2], [86, 2],
      [84, 1.5], [83, 1], [81, 1.5],
      [78, 3], [null, 1],
      // Section B — High Octaves
      [84, 1.5], [88, 1], [86, 1.5],
      [86, 1.5], [90, 1], [86, 1.5],
      [88, 2], [83, 2],
      [86, 1.5], [83, 1], [79, 1.5],
      [81, 1.5], [84, 1], [88, 1.5],
      [84, 2], [88, 2],
      [87, 2.5], [83, 1.5],
      [87, 3], [null, 1]
    ],
    0.42
  );

  addHarpGliss(notes, 30.8, [52, 55, 59, 63, 64, 67, 71, 76], 0.3, 0.11, 1.4);
  addHarpGliss(notes, 62.6, [52, 55, 59, 63, 64, 67, 71, 76], 0.3, 0.11, 1.4);

  return finalizeTrack({
    id: 'world_boss',
    title: 'Sovereign of the Realm',
    vibe: 'Monumental World Boss choir, dual French horn, fierce violin & thunderous timpani',
    bpm: 132,
    loopBeats: 64,
    reverbMix: 0.56,
    delayMix: 0.2,
    delayBeats: 0.75,
    sections: [
      { name: 'Sovereign Awakening', startBeat: 0 },
      { name: 'Titan Clash', startBeat: 32 }
    ],
    notes,
    perc
  });
}

/**
 * 22. Hearth & Tankard Tavern (Valenhold Tavern & The Iron Mug — 114 BPM, D Major)
 * Cozy rollicking hearthside folk jig featuring warm accordion chords, acoustic guitar strums,
 * bouncy upright bass, cheerful flute & solo violin melodies, and wooden tavern percussion.
 */
function buildTavernTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Section A: Fireside Jig
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 62], walk: 45 }, // Bm
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 43 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    // Section B: Tankard Toast
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 47, mid: [54, 59, 62], walk: 45 }, // Bm
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 45, mid: [57, 61, 64], walk: 45 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 45 }  // D
  ];

  chords.forEach((ch, bar) => {
    const b = bar * 4;
    addWalkingBass(notes, bar, ch.bass, ch.walk, 'bouncy', 0.36);
    addBarArp(notes, bar, ch.mid, 'guitar', [0, 1, 2, 1, 0, 2, 1, 2], 0.5, 0.72, 0.34);
    // Cozy off-beat accordion bellows pump
    addRolledChord(notes, b + 1, ch.mid, 'accordion', 0.25, 0.8, 0.025);
    addRolledChord(notes, b + 3, ch.mid, 'accordion', 0.24, 0.75, 0.025);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, -1, 2, -1, 1, -1, 2, -1], 0.5, 0.35, 0.24);

    // Warm tavern hand-drum, woodblock, and tambourine clink
    perc.push({ beat: b, kind: 'goblet', vel: 0.32 });
    perc.push({ beat: b + 1, kind: 'tamb', vel: 0.24 });
    perc.push({ beat: b + 2, kind: 'wood', vel: 0.24 });
    perc.push({ beat: b + 3, kind: 'tamb', vel: 0.26 });
    if (bar % 2 === 1) {
      perc.push({ beat: b + 3.5, kind: 'goblet', vel: 0.22 });
    }
  });

  // Lively cheerful flute folk tune (Section A) + fiddler duet (Section B)
  addPhrase(
    notes,
    0,
    'flute',
    [
      // Section A
      [74, 0.5], [76, 0.5], [78, 1], [81, 1], [78, 1],
      [79, 1], [83, 1], [79, 1], [74, 1],
      [76, 0.5], [78, 0.5], [79, 1], [76, 1], [73, 1],
      [74, 2.5], [null, 1.5],
      [78, 1], [81, 1], [83, 1], [81, 1],
      [79, 1.5], [78, 0.5], [74, 2],
      [76, 1], [78, 1], [79, 1], [76, 1],
      [74, 3], [null, 1],
      // Section B — Cheerful Refrain
      [79, 1], [83, 1], [86, 1.5], [83, 0.5],
      [81, 1], [78, 1], [74, 2],
      [76, 1], [79, 1], [81, 1], [76, 1],
      [78, 2.5], [null, 1.5],
      [79, 1], [83, 1], [86, 1], [83, 1],
      [81, 1.5], [78, 0.5], [74, 1], [78, 1],
      [76, 1], [79, 1], [76, 1], [73, 1],
      [74, 3], [null, 1]
    ],
    0.42
  );

  // Solo violin rustic fiddle counterpoint in Section B
  addPhrase(
    notes,
    32,
    'violin',
    [
      [74, 1], [79, 1], [83, 1.5], [79, 0.5],
      [78, 1], [74, 1], [69, 2],
      [73, 1], [76, 1], [79, 1], [73, 1],
      [74, 2.5], [null, 1.5],
      [74, 1], [79, 1], [83, 1], [79, 1],
      [78, 1.5], [74, 0.5], [69, 1], [74, 1],
      [73, 1], [76, 1], [73, 1], [69, 1],
      [74, 3], [null, 1]
    ],
    0.34
  );

  return finalizeTrack({
    id: 'tavern',
    title: 'Hearth & Tankard Tavern',
    vibe: 'Cozy hearthside folk accordion, acoustic guitar, flute & lively fiddle',
    bpm: 114,
    loopBeats: 64,
    reverbMix: 0.36,
    delayMix: 0.12,
    delayBeats: 0.75,
    swing: 0.08,
    sections: [
      { name: 'Fireside Jig', startBeat: 0 },
      { name: 'Tankard Toast', startBeat: 32 }
    ],
    notes,
    perc
  });
}

export const TRACKS: Record<MusicTrackId, TrackComposition> = {
  lobby: buildLobbyTrack(),
  starfall_dawn: buildStarfallDawnTrack(),
  valenhold: buildValenholdTrack(),
  meadows: buildMeadowsTrack(),
  mirrorlake: buildMirrorlakeTrack(),
  starlight_cove: buildStarlightCoveTrack(),
  whisperwood: buildWhisperwoodTrack(),
  briarwood: buildBriarwoodTrack(),
  ironpeak: buildIronpeakTrack(),
  ruins: buildRuinsTrack(),
  caldera: buildCalderaTrack(),
  trial_arena: buildTrialArenaTrack(),
  belfry: buildBelfryTrack(),
  desert: buildDesertTrack(),
  frostpeak: buildFrostpeakTrack(),
  dungeon: buildDungeonTrack(false),
  sunken_sanctum: buildDungeonTrack(true),
  rift: buildRiftTrack(),
  frontier_bastion: buildFrontierBastionTrack(),
  warfront: buildWarfrontTrack(),
  world_boss: buildWorldBossTrack(),
  tavern: buildTavernTrack()
};
