/**
 * Full-length 32-bar Old-School MapleStory (OSMS / Studio EIM) inspired multi-movement
 * compositions for Lutik's remaining 10 regional, dungeon, arena, and endgame themes,
 * completing the 24/24 full-length OSMS soundtrack with iconic 4-bar one-time intros.
 */

import type { NoteEvent, PercEvent, TrackComposition } from './musicSynth.js';
import {
  addBarArp,
  addBarPad,
  addElectricBass,
  addHarpGliss,
  addOsmsGroove,
  addPhrase,
  addPowerChords,
  addRolledChord,
  finalizeTrack,
  type ChordBar
} from './musicTracksOsms.js';

// ============================================================================
// 15. STARLIGHT COVE & SHOALS — "Moonbeam Harbor" (32-Bar OSMS Twilight Nocturne)
// Eb Major • 82 BPM • 4-bar Moonlit Rhodes/Harp Intro + 28-bar Loop (~93s)
//   Aqua Road / Orbis Harbor nostalgia: Rhodes epiano, fantasia twilight halo,
//   concert harp ripples, celesta shimmer, singing solo violin & warm French horn
// ============================================================================
export function buildOsmsStarlightCoveTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3): Shimmering moonbeam arpeggio over Eb maj9 -> Abmaj7 -> Fm9 -> Bb13
    { bass: 39, mid: [51, 55, 58, 62, 65], walk: 43 },
    { bass: 44, mid: [51, 56, 60, 63, 67], walk: 43 },
    { bass: 41, mid: [53, 56, 60, 63, 67], walk: 44 },
    { bass: 46, mid: [53, 56, 58, 62, 65], walk: 43 },
    // Section A — Twilight Tide (4-11)
    { bass: 39, mid: [51, 55, 58, 62, 65], walk: 41 },
    { bass: 41, mid: [53, 57, 60, 65, 69], walk: 43 },
    { bass: 43, mid: [50, 55, 58, 62, 67], walk: 46 },
    { bass: 46, mid: [53, 58, 62, 65, 70], walk: 44 },
    { bass: 44, mid: [51, 56, 60, 63, 67], walk: 43 },
    { bass: 39, mid: [51, 55, 58, 63, 67], walk: 41 },
    { bass: 41, mid: [53, 56, 60, 63, 67], walk: 44 },
    { bass: 46, mid: [53, 56, 58, 62, 65], walk: 44 },
    // Section B — Starlight Horizon Swell (12-19)
    { bass: 44, mid: [51, 56, 60, 63, 67], walk: 46 },
    { bass: 46, mid: [53, 58, 62, 65, 70], walk: 43 },
    { bass: 43, mid: [50, 55, 58, 62, 67], walk: 36 },
    { bass: 36, mid: [48, 55, 58, 63, 67], walk: 41 },
    { bass: 41, mid: [53, 56, 60, 63, 67], walk: 46 },
    { bass: 46, mid: [53, 58, 62, 65, 68], walk: 43 },
    { bass: 39, mid: [51, 55, 58, 62, 67], walk: 41 },
    { bass: 39, mid: [51, 55, 58, 65, 67], walk: 44 },
    // Bridge — Velvet Ocean Mirror (20-25: Cm9 -> Abm6 nostalgic modal shift!)
    { bass: 36, mid: [48, 55, 58, 62, 63], walk: 41 },
    { bass: 41, mid: [53, 56, 60, 63, 67], walk: 44 },
    { bass: 44, mid: [51, 56, 59, 63, 67], walk: 43 }, // Abm(maj7) twilight sigh
    { bass: 39, mid: [51, 55, 58, 62, 67], walk: 43 },
    { bass: 41, mid: [53, 56, 60, 63, 67], walk: 44 },
    { bass: 46, mid: [53, 58, 60, 65, 68], walk: 43 },
    // Reprise — Lantern Harbor Cadence (26-31)
    { bass: 44, mid: [51, 56, 60, 63, 67], walk: 46 },
    { bass: 46, mid: [53, 58, 62, 65, 70], walk: 43 },
    { bass: 43, mid: [50, 55, 58, 62, 67], walk: 36 },
    { bass: 36, mid: [48, 55, 58, 63, 67], walk: 41 },
    { bass: 41, mid: [53, 56, 60, 63, 67], walk: 46 },
    { bass: 46, mid: [53, 56, 58, 62, 65], walk: 39 }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarPad(notes, bar, [ch.mid[1], ch.mid[4]], 'fantasia', isIntro ? 0.14 : isB || isBridge ? 0.18 : 0.13, 4.5);
    addRolledChord(notes, bar * 4, ch.mid.slice(0, 4), 'harp', isIntro ? 0.28 : 0.24, 2.3, 0.055);
    addRolledChord(notes, bar * 4 + 2, ch.mid.slice(0, 4), 'epiano', isBridge ? 0.26 : 0.22, 2.0, 0.04);
    addBarArp(notes, bar, ch.mid, 'waterbell', [-1, 3, -1, 4, -1, 2, -1, 4], 0.5, 1.35, isIntro ? 0.24 : 0.20);

    if (!isIntro) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB || isReprise ? 0.21 : isBridge ? 0.24 : 0.14, 4.5);
      addBarArp(notes, bar, ch.mid, 'piano', [0, 1, 2, 4, 3, 2, 1, 3], 0.5, 1.35, isBridge ? 0.24 : 0.28);
      addElectricBass(notes, bar, ch.bass, ch.walk, isB || isReprise ? 'bossa' : 'sustained', 0.32, 'ebass');
    } else {
      addElectricBass(notes, bar, ch.bass, ch.walk, 'sustained', 0.24, 'ebass');
    }

    if (isB || isBridge) {
      addBarPad(notes, bar, [ch.mid[2] + 12, ch.mid[4] + 12], 'choir', isBridge ? 0.17 : 0.14, 4.6);
    }

    if (isIntro) {
      if (bar === 0 || bar === 2) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.14 });
      if (bar === 3) perc.push({ beat: bar * 4 + 3, kind: 'chime', midi: 87, vel: 0.24 });
    } else {
      addOsmsGroove(
        perc,
        bar,
        isB || isReprise ? 'bossa_cafe' : 'gentle_shimmer',
        isB ? 0.72 : isBridge ? 0.55 : 0.62,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12 || bar === 26,
        ch.bass
      );
    }
  });

  addHarpGliss(notes, 14.8, [58, 60, 62, 63, 65, 67, 70, 72, 75], 0.28, 0.13, 2.0);
  addHarpGliss(notes, 46.8, [58, 60, 62, 63, 65, 67, 70, 72, 75], 0.28, 0.13, 2.0);
  addHarpGliss(notes, 102.8, [58, 60, 62, 63, 65, 67, 70, 72, 75], 0.26, 0.13, 2.0);

  // Intro motif (0-15): Bell-like celesta & vibes moonbeam call
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [75, 1], [79, 1], [82, 1.5], [86, 0.5],
      [84, 1.5], [82, 1], [79, 1.5],
      [80, 1], [79, 1], [75, 1.5], [77, 0.5],
      [74, 3], [null, 1]
    ],
    0.38
  );

  // Section A + B (16-79): Sparkling celesta twilight theme
  addPhrase(
    notes,
    16,
    'celesta',
    [
      // Section A
      [75, 1.5], [79, 0.5], [82, 1], [79, 1],
      [81, 1.5], [77, 1], [75, 1.5],
      [74, 1], [77, 1], [82, 1.5], [79, 0.5],
      [77, 3], [null, 1],
      [80, 1], [79, 0.5], [75, 0.5], [72, 1], [75, 1],
      [79, 1.5], [75, 1], [70, 1.5],
      [72, 1], [75, 1], [79, 1], [77, 1],
      [74, 3], [null, 1],
      // Section B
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

  // Singing solo violin soaring over Section B & Reprise
  addPhrase(
    notes,
    48,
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
    0.38
  );

  // Bridge (80-103): Breathy pan flute & warm French horn moonlit duet
  addPhrase(
    notes,
    80,
    'panflute',
    [
      [79, 1.5], [75, 0.5], [74, 1], [72, 1],
      [75, 1.5], [77, 0.5], [80, 2],
      [79, 1.5], [75, 1], [71, 1.5],
      [75, 2.5], [79, 1.5],
      [80, 1], [79, 0.5], [77, 0.5], [75, 1], [72, 1],
      [74, 3], [null, 1]
    ],
    0.40
  );
  addPhrase(
    notes,
    80,
    'horn',
    [
      [67, 2], [63, 2],
      [65, 2], [68, 2],
      [67, 2], [63, 2],
      [67, 3], [63, 1],
      [65, 2], [68, 2],
      [70, 3], [null, 1]
    ],
    0.26
  );

  // Reprise (104-127): Violin + celesta shimmering finale home
  addPhrase(
    notes,
    104,
    'violin',
    [
      [80, 1], [82, 0.5], [84, 0.5], [82, 1], [79, 1],
      [82, 1.5], [77, 1], [74, 1.5],
      [79, 1], [82, 0.5], [86, 0.5], [82, 1], [79, 1],
      [75, 2], [79, 1], [77, 1],
      [80, 1.5], [77, 0.5], [75, 1], [72, 1],
      [74, 2.5], [75, 1.5]
    ],
    0.41
  );

  return finalizeTrack({
    id: 'starlight_cove',
    title: 'Moonbeam Harbor',
    vibe: 'Nostalgic moonlit Rhodes epiano, solo violin, pan flute, fantasia pad & celesta',
    bpm: 82,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.62,
    delayMix: 0.28,
    delayBeats: 0.75,
    sections: [
      { name: 'Moonbeam Prelude', startBeat: 0 },
      { name: 'Twilight Tide', startBeat: 16 },
      { name: 'Starlight Horizon', startBeat: 48 },
      { name: 'Velvet Ocean Mirror', startBeat: 80 },
      { name: 'Lantern Harbor Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 16. BRIARWOOD THICKET & GOBLIN OUTPOST — "Shadowed Briarwood Patrol" (32 Bars)
// D Dorian • 114 BPM • 4-bar Stealth Pizzicato Intro + 28-bar Loop (~67s)
// ============================================================================
export function buildOsmsBriarwoodTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 },
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 },
    { bass: 46, mid: [58, 62, 65, 70], walk: 45 },
    { bass: 45, mid: [57, 61, 64, 69], walk: 43 },
    // Section A — Briar Prowl (4-11)
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 },
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 },
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 },
    { bass: 45, mid: [57, 60, 64, 69], walk: 43 },
    { bass: 46, mid: [58, 62, 65, 70], walk: 45 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 38, mid: [50, 53, 57, 60], walk: 41 },
    { bass: 45, mid: [57, 61, 64, 69], walk: 43 },
    // Section B — Goblin Watch Chase (12-19)
    { bass: 46, mid: [58, 62, 65, 70], walk: 48 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 },
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 },
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 45, mid: [57, 61, 64, 67], walk: 43 },
    // Bridge — Mossy Ambush (20-25: Gm7 -> C7 -> Fmaj7 -> Bbmaj7 -> Em7b5 -> A7!)
    { bass: 43, mid: [50, 55, 58, 62], walk: 48 },
    { bass: 48, mid: [55, 58, 60, 64], walk: 45 },
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 },
    { bass: 46, mid: [53, 58, 62, 65], walk: 43 },
    { bass: 40, mid: [52, 55, 58, 62], walk: 43 },
    { bass: 45, mid: [57, 61, 64, 67], walk: 43 },
    // Reprise — Lantern Scout Sprint (26-31)
    { bass: 38, mid: [50, 53, 57, 62], walk: 43 },
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 },
    { bass: 46, mid: [58, 62, 65, 70], walk: 48 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 43 },
    { bass: 45, mid: [57, 61, 64, 67], walk: 38 }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 2, 1, 0, 2], 0.5, 0.40, isIntro ? 0.30 : 0.34);
    addBarArp(
      notes,
      bar,
      ch.mid,
      'harpsichord',
      isB || isReprise ? [0, 1, 2, 3, 2, 1, 3, 2] : [0, -1, 2, -1, 1, -1, 3, -1],
      0.5,
      0.44,
      0.24
    );
    if (isB || isBridge || isReprise) {
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 0.72, 0.22);
    }
    if (!isIntro) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isBridge ? 0.22 : isB ? 0.19 : 0.13, 4.2);
    }
    addElectricBass(notes, bar, ch.bass, ch.walk, isB || isReprise ? 'pop_bounce' : 'lyrical', isIntro ? 0.30 : 0.38, 'ebass');

    if (isIntro) {
      perc.push({ beat: bar * 4, kind: 'wood', midi: 80, vel: 0.20 });
      perc.push({ beat: bar * 4 + 2, kind: 'rim', vel: 0.17 });
      if (bar === 3) {
        perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.22 });
        perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.18 });
      }
    } else {
      addOsmsGroove(
        perc,
        bar,
        isBridge ? 'clockwork' : 'pop_folk',
        isB || isReprise ? 0.92 : 0.76,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12 || bar === 26,
        ch.bass
      );
      if (isB || isReprise) perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.28 });
    }
  });

  // Intro (0-15): Cheeky stealth pizzicato + oboe spy riff
  addPhrase(
    notes,
    0,
    'oboe',
    [
      [74, 0.5, 0.36, 'staccato'], [77, 0.5, 0.36, 'staccato'], [81, 1], [79, 0.5], [77, 1.5],
      [74, 0.5, 0.36, 'staccato'], [79, 0.5, 0.36, 'staccato'], [83, 1], [79, 2],
      [82, 1], [79, 0.5], [77, 0.5], [74, 2],
      [76, 1.5], [73, 1.5], [null, 1]
    ],
    0.38
  );

  // Section A (16-47): Nimble oboe prowl
  addPhrase(
    notes,
    16,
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
    0.40
  );

  // Section B (48-79): Soaring solo violin + celesta chase
  addPhrase(
    notes,
    48,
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
    0.42
  );

  // Bridge (80-103): Whimsical flute & vibes twilight dialogue
  addPhrase(
    notes,
    80,
    'flute',
    [
      [79, 1.5], [82, 0.5], [86, 1], [82, 1],
      [84, 1.5], [79, 1], [76, 1.5],
      [81, 1.5], [77, 0.5], [72, 2],
      [74, 1], [77, 1], [82, 2],
      [79, 1.5], [76, 0.5], [74, 1], [71, 1],
      [73, 2.5], [76, 1.5]
    ],
    0.40
  );

  // Reprise (104-127): Violin + oboe unison patrol dash
  addPhrase(
    notes,
    104,
    'violin',
    [
      [74, 0.5], [77, 0.5], [81, 1.5], [79, 0.5], [77, 1],
      [79, 1.5], [83, 1], [79, 1.5],
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [82, 1],
      [84, 1.5], [79, 1], [76, 1.5],
      [81, 1.5], [77, 0.5], [74, 2],
      [76, 1.5], [73, 1.5], [null, 1]
    ],
    0.42
  );

  return finalizeTrack({
    id: 'briarwood',
    title: 'Shadowed Briarwood Patrol',
    vibe: 'Dorian pizzicato, harpsichord, vibraphone, nimble oboe & solo violin',
    bpm: 114,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.44,
    delayMix: 0.18,
    delayBeats: 0.5,
    swing: 0.03,
    sections: [
      { name: 'Briar Stealth Intro', startBeat: 0 },
      { name: 'Briar Prowl', startBeat: 16 },
      { name: 'Goblin Watch', startBeat: 48 },
      { name: 'Mossy Ambush Bridge', startBeat: 80 },
      { name: 'Patrol Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 17. IRONPEAK MINES — "Hammer & Highland" (32-Bar OSMS Highland Forge Anthem)
// D Dorian • 104 BPM • 4-bar Forge Anvil & Horn Intro + 28-bar Loop (~74s)
// ============================================================================
export function buildOsmsIronpeakTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3): Proud forge anvil cadence & highland drones
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 },
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 },
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 },
    // Section A — Iron Ridge (4-11)
    { bass: 38, mid: [50, 53, 57, 62], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 },
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 },
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 },
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 },
    { bass: 38, mid: [50, 57, 62, 65], walk: 45 },
    // Section B — Highland Forge March (12-19)
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 },
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 },
    { bass: 38, mid: [50, 57, 62, 65], walk: 45 },
    { bass: 38, mid: [50, 57, 62, 69], walk: 43 },
    // Bridge — Hearth of the Peaks (20-25: Warm nostalgic F -> C -> Gm -> Dm -> Bb -> A7)
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 43, mid: [50, 55, 58, 62], walk: 41 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 43 },
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 },
    // Reprise — Anvil Banner Finale (26-31)
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 },
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 },
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 },
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 },
    { bass: 38, mid: [50, 57, 62, 65], walk: 43 }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isBridge ? 0.23 : isB || isReprise ? 0.22 : 0.14, 4.25);
    addBarArp(notes, bar, ch.mid, 'steel_guitar', [0, 1, 2, 1, 0, 2, 3, 2], 0.5, 0.85, isIntro ? 0.24 : 0.28);
    addElectricBass(notes, bar, ch.bass, ch.walk, isB || isReprise ? 'rock_drive' : 'lyrical', isIntro ? 0.32 : 0.40, 'ebass');

    if (isBridge) {
      addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.26, 2.0, 0.045);
    }

    perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: isIntro ? 0.34 : 0.40 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: isBridge ? 0.16 : 0.24 });
    if (!isIntro) {
      addOsmsGroove(
        perc,
        bar,
        isB || isReprise ? 'coastal_breeze' : 'pop_folk',
        isBridge ? 0.65 : isB || isReprise ? 0.90 : 0.78,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12 || bar === 26,
        ch.bass
      );
    } else if (bar === 3) {
      perc.push({ beat: bar * 4 + 3, kind: 'timpani', midi: 45, vel: 0.38 });
      perc.push({ beat: bar * 4 + 3.5, kind: 'cymbal', vel: 0.24 });
    }
  });

  // Intro (0-15): Noble French horn mountain call
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 1.5, 0.44, 'accent'], [69, 2.5],
      [67, 1.5], [71, 1], [69, 1.5],
      [70, 2], [65, 2],
      [67, 2.5], [64, 1.5]
    ],
    0.40
  );

  // Section A + B (16-79): Grand piano highland ballad + noble horn harmony
  addPhrase(
    notes,
    16,
    'piano',
    [
      // A
      [62, 1.5], [65, 0.5], [69, 1], [67, 1],
      [71, 2], [69, 1], [67, 1],
      [69, 1.5], [65, 0.5], [62, 2],
      [64, 1], [67, 1], [65, 1], [64, 1],
      [62, 1.5], [65, 0.5], [70, 1.5], [69, 0.5],
      [72, 2], [69, 1], [67, 1],
      [69, 1.5], [67, 0.5], [64, 1], [62, 1],
      [62, 3], [null, 1],
      // B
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

  addPhrase(
    notes,
    48,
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
    0.38
  );

  // Bridge (80-103): Warm harmonica & acoustic hearth melody
  addPhrase(
    notes,
    80,
    'harmonica',
    [
      [77, 1.5], [76, 0.5], [72, 2],
      [76, 1.5], [74, 0.5], [72, 2],
      [74, 1.5], [70, 0.5], [74, 1], [77, 1],
      [74, 2.5], [69, 1.5],
      [74, 1.5], [77, 0.5], [82, 2],
      [81, 2.5], [76, 1.5]
    ],
    0.39
  );

  // Reprise (104-127): Full brass horn + violin triumphant forge anthem
  addPhrase(
    notes,
    104,
    'horn',
    [
      [70, 1.5, 0.44, 'accent'], [74, 2.5],
      [72, 1.5], [67, 1], [72, 1.5],
      [74, 1.5], [77, 0.5], [81, 2],
      [79, 2], [74, 2],
      [76, 1.5], [72, 1], [67, 1.5],
      [74, 3], [null, 1]
    ],
    0.42
  );
  addPhrase(
    notes,
    104,
    'violin',
    [
      [82, 2], [77, 2],
      [79, 2], [76, 2],
      [81, 1.5], [86, 1], [81, 1.5],
      [79, 2.5], [74, 1.5],
      [79, 1.5], [76, 1], [72, 1.5],
      [74, 3], [null, 1]
    ],
    0.36
  );

  return finalizeTrack({
    id: 'ironpeak',
    title: 'Hammer & Highland',
    vibe: 'Noble French horn, highland violin, harmonica, steel guitar, piano & forge anvil',
    bpm: 104,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.48,
    delayMix: 0.16,
    delayBeats: 0.5,
    sections: [
      { name: 'Anvil & Horn Prelude', startBeat: 0 },
      { name: 'Iron Ridge', startBeat: 16 },
      { name: 'Highland Forge March', startBeat: 48 },
      { name: 'Hearth of the Peaks', startBeat: 80 },
      { name: 'Anvil Banner Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 18. SUNSCORCHED DUNES & MIRAGE CANYON — "Mirage Bazaar of the Dunes" (32 Bars)
// D Phrygian Dominant • 114 BPM • 4-bar Oud/Goblet Intro + 28-bar Loop (~67s)
//   Ariant / Nihal Desert shimmer: oud, breathy pan flute, accordion, marimba & goblet
// ============================================================================
export function buildOsmsDesertTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 45, mid: [52, 57, 61, 64] },
    // Section A — Dune Caravan (4-11)
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 43, mid: [50, 55, 58, 62] },
    { bass: 45, mid: [52, 57, 61, 64] },
    // Section B — Oasis Bazaar Dance (12-19)
    { bass: 43, mid: [50, 55, 58, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 45, mid: [52, 57, 61, 64] },
    { bass: 38, mid: [50, 54, 57, 62] },
    // Bridge — Sunfire Mirage Oasis (20-25: Lush Bbmaj7 -> Gm7 -> Eb -> Cm7 -> Eb -> A7)
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 43, mid: [50, 55, 58, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 45, mid: [52, 57, 61, 64] },
    // Reprise — Starlit Caravan (26-31)
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 43, mid: [50, 55, 58, 62] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 45, mid: [52, 57, 61, 64] },
    { bass: 38, mid: [50, 54, 57, 62] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarArp(notes, bar, ch.mid, 'oud', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 0.70, isIntro ? 0.30 : 0.34);
    if (!isIntro) {
      addBarArp(notes, bar, ch.mid, 'marimba', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 0.38, 0.22);
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, isBridge ? 'lyrical' : 'pop_bounce', 0.36, 'ebass');
    } else {
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.26, 'bass');
    }
    if (isB || isBridge || isReprise) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isBridge ? 0.21 : 0.16, 4.2);
    }
    if (isBridge) {
      addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.26, 1.8, 0.045);
    }

    // Authentic Middle-Eastern caravan goblet + OSMS hi-hat shimmer
    perc.push({ beat: bar * 4, kind: 'goblet', vel: isIntro ? 0.28 : 0.35 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'goblet', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.30 });
    if (!isIntro) {
      perc.push({ beat: bar * 4 + 0.5, kind: 'hat_closed', vel: 0.13 });
      perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
      perc.push({ beat: bar * 4 + 2, kind: 'rim', vel: 0.17 });
      perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.20 });
      perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.14 });
    } else if (bar === 3) {
      perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.24 });
      perc.push({ beat: bar * 4 + 3.5, kind: 'chime', midi: 86, vel: 0.22 });
    }
  });

  // Intro (0-15): Sparkling oud flourish
  addPhrase(
    notes,
    0,
    'oud',
    [
      [62, 0.5], [63, 0.5], [66, 1], [67, 0.5], [66, 0.5], [63, 1],
      [63, 0.5], [67, 0.5], [70, 1.5], [67, 1.5],
      [66, 1], [63, 0.5], [62, 0.5], [66, 1], [69, 1],
      [73, 2], [69, 1.5], [null, 0.5]
    ],
    0.42
  );

  // Section A + B (16-79): Breathy desert pan flute
  addPhrase(
    notes,
    16,
    'panflute',
    [
      // A
      [74, 0.75], [75, 0.75], [78, 1], [79, 0.5], [78, 1],
      [75, 1], [74, 0.5], [70, 1], [74, 1.5],
      [78, 0.75], [79, 0.75], [81, 1], [79, 0.5], [78, 1],
      [75, 1.5], [72, 1], [75, 1.5],
      [74, 0.5], [78, 0.5], [81, 1], [82, 1], [81, 1],
      [79, 1], [78, 0.5], [75, 0.5], [74, 2],
      [79, 1], [78, 0.5], [75, 0.5], [74, 1], [70, 1],
      [73, 1.5], [76, 1], [74, 1.5],
      // B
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

  // Folk accordion bazaar harmony in B
  addPhrase(
    notes,
    48,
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
    0.30
  );

  // Bridge (80-103): Expressive desert solo violin mirage
  addPhrase(
    notes,
    80,
    'violin',
    [
      [82, 1.5], [81, 0.5], [77, 2],
      [79, 1.5], [74, 0.5], [70, 2],
      [75, 1], [79, 1], [82, 1.5], [79, 0.5],
      [84, 2], [79, 2],
      [82, 1.5], [79, 0.5], [75, 2],
      [76, 1.5], [73, 1], [69, 1.5]
    ],
    0.41
  );

  // Reprise (104-127): Pan flute + accordion joyous bazaar turnaround
  addPhrase(
    notes,
    104,
    'panflute',
    [
      [74, 0.5], [78, 0.5], [81, 1], [82, 1], [81, 1],
      [79, 1], [75, 1], [74, 2],
      [79, 1], [82, 0.5], [81, 0.5], [79, 1], [78, 1],
      [75, 1.5], [79, 1], [82, 1.5],
      [81, 1], [78, 0.5], [76, 0.5], [73, 2],
      [74, 3], [null, 1]
    ],
    0.42
  );

  return finalizeTrack({
    id: 'desert',
    title: 'Mirage Bazaar of the Dunes',
    vibe: 'Sunlit desert oud, breathy pan flute, accordion, solo violin & goblet drums',
    bpm: 114,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.44,
    delayMix: 0.18,
    delayBeats: 0.5,
    sections: [
      { name: 'Caravan Prelude', startBeat: 0 },
      { name: 'Dune Caravan', startBeat: 16 },
      { name: 'Oasis Bazaar', startBeat: 48 },
      { name: 'Sunfire Mirage', startBeat: 80 },
      { name: 'Starlit Bazaar Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 19. FROSTPEAK SUMMIT — "Aurora Over Frostpeak" (32-Bar OSMS Winter Ballad)
// A Minor / C Major • 92 BPM • 4-bar Crystal Snowfall Intro + 28-bar Loop (~83s)
//   El Nath / Snowy Village magic: celesta, fantasia aurora pad, vibes, harp & choir
// ============================================================================
export function buildOsmsFrostpeakTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 45, mid: [57, 60, 64, 69] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 38, mid: [50, 57, 60, 65] },
    { bass: 40, mid: [52, 56, 59, 64] },
    // Section A — Glacier Snowfall (4-11)
    { bass: 45, mid: [57, 60, 64, 69] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 48, mid: [55, 60, 64, 67] },
    { bass: 43, mid: [55, 59, 62, 67] },
    { bass: 38, mid: [50, 57, 60, 65] },
    { bass: 45, mid: [57, 60, 64, 69] },
    { bass: 41, mid: [53, 57, 60, 64] },
    { bass: 40, mid: [52, 56, 59, 64] },
    // Section B — Aurora Borealis Swell (12-19)
    { bass: 41, mid: [53, 57, 60, 64] },
    { bass: 43, mid: [55, 59, 62, 67] },
    { bass: 48, mid: [55, 60, 64, 67] },
    { bass: 45, mid: [57, 60, 64, 69] },
    { bass: 38, mid: [50, 57, 60, 65] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 45, mid: [57, 60, 64, 69] },
    // Bridge — Frozen Harmonic (20-25: Ethereal C -> G/B -> Am7 -> Fmaj7 -> Fm6 -> E7!)
    { bass: 48, mid: [55, 60, 64, 67] },
    { bass: 47, mid: [55, 59, 62, 67] },
    { bass: 45, mid: [57, 60, 64, 69] },
    { bass: 41, mid: [53, 57, 60, 64] },
    { bass: 41, mid: [53, 56, 60, 65] }, // Fm6 icy longing
    { bass: 40, mid: [52, 56, 59, 64] },
    // Reprise — Winter Dawn Summit (26-31)
    { bass: 41, mid: [53, 57, 60, 64] },
    { bass: 43, mid: [55, 59, 62, 67] },
    { bass: 48, mid: [55, 60, 64, 67] },
    { bass: 45, mid: [57, 60, 64, 69] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 45, mid: [57, 60, 64, 69] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarArp(notes, bar, ch.mid, 'celesta', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 1.3, isIntro ? 0.32 : 0.29);
    addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', isBridge ? 0.20 : isB ? 0.17 : 0.13, 4.5);
    addRolledChord(notes, bar * 4, ch.mid, 'harp', 0.28, 2.2, 0.05);
    if (!isIntro) {
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 1.15, 0.22);
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB || isBridge ? 0.22 : 0.16, 4.4);
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.32, 'bass');
    } else {
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.24, 'bass');
    }
    if (isB || isBridge || isReprise) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'choir', isBridge ? 0.20 : 0.17, 4.5);
    }

    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.17 });
    if (bar === 3 || bar === 12 || bar === 20) perc.push({ beat: bar * 4, kind: 'chime', midi: 88, vel: 0.26 });
    if (!isIntro) {
      addOsmsGroove(
        perc,
        bar,
        'gentle_shimmer',
        isB || isReprise ? 0.90 : 0.72,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12,
        ch.bass
      );
      if (bar >= 8) perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: isB || isReprise ? 0.28 : 0.20 });
    }
  });

  addHarpGliss(notes, 14.8, [60, 62, 64, 67, 69, 71, 72, 76], 0.26, 0.13, 1.9);
  addHarpGliss(notes, 46.8, [60, 62, 64, 67, 69, 71, 72, 76], 0.28, 0.13, 1.9);

  // Intro (0-15): Delicate crystalline ice-bell cascade
  addPhrase(
    notes,
    0,
    'waterbell',
    [
      [81, 1], [84, 1], [88, 2],
      [84, 1], [81, 1], [77, 2],
      [81, 1.5], [77, 1], [74, 1.5],
      [76, 3], [null, 1]
    ],
    0.38
  );

  // Section A (16-47): Waterbell & echoing winter flute
  addPhrase(
    notes,
    16,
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
    16,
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

  // Section B (48-79): Soaring solo violin Aurora theme
  addPhrase(
    notes,
    48,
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

  // Bridge (80-103): Haunting alpine pan flute & horn harmonic
  addPhrase(
    notes,
    80,
    'panflute',
    [
      [84, 1.5], [83, 0.5], [79, 2],
      [79, 1.5], [74, 0.5], [79, 2],
      [81, 1.5], [76, 0.5], [72, 2],
      [77, 2], [81, 2],
      [80, 1.5], [77, 1], [72, 1.5],
      [76, 3], [null, 1]
    ],
    0.39
  );
  addPhrase(
    notes,
    80,
    'horn',
    [
      [67, 2], [64, 2],
      [67, 2], [62, 2],
      [64, 2], [60, 2],
      [65, 2], [69, 2],
      [68, 2.5], [65, 1.5],
      [64, 3], [null, 1]
    ],
    0.27
  );

  // Reprise (104-127): Violin + flute soaring winter finale
  addPhrase(
    notes,
    104,
    'violin',
    [
      [81, 1.5], [84, 0.5], [88, 1], [84, 1],
      [83, 1.5], [79, 1], [74, 1.5],
      [76, 1], [79, 0.5], [84, 0.5], [88, 1], [84, 1],
      [81, 2.5], [76, 1.5],
      [80, 1.5], [83, 1], [76, 1.5],
      [81, 3], [null, 1]
    ],
    0.42
  );

  return finalizeTrack({
    id: 'frostpeak',
    title: 'Aurora Over Frostpeak',
    vibe: 'Crystalline celesta, fantasia aurora pad, vibraphone, pan flute, choir & solo violin',
    bpm: 92,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.62,
    delayMix: 0.28,
    delayBeats: 0.75,
    sections: [
      { name: 'Snowfall Crystal Intro', startBeat: 0 },
      { name: 'Glacier Snowfall', startBeat: 16 },
      { name: 'Aurora Borealis', startBeat: 48 },
      { name: 'Frozen Harmonic', startBeat: 80 },
      { name: 'Summit Dawn Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 20. OBSIDIAN CALDERA — "Forge of the Obsidian Caldera" (32-Bar Volcanic Rock)
// E Phrygian • 122 BPM • 4-bar Volcanic Anvil & Horn Intro + 28-bar Loop (~63s)
// ============================================================================
export function buildOsmsCalderaTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 40, mid: [52, 55, 59, 64] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 40, mid: [52, 55, 59, 64] },
    { bass: 35, mid: [47, 51, 54, 59] },
    // Section A — Obsidian March (4-11)
    { bass: 40, mid: [52, 55, 59, 64] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 40, mid: [52, 55, 59, 64] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 36, mid: [48, 52, 55, 60] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 41, mid: [53, 57, 60, 64] },
    { bass: 35, mid: [47, 51, 54, 59] },
    // Section B — Crucible Heart (12-19)
    { bass: 36, mid: [48, 52, 55, 60] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 40, mid: [52, 55, 59, 64] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 43, mid: [50, 55, 59, 62] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 35, mid: [47, 51, 54, 59] },
    { bass: 40, mid: [52, 55, 59, 64] },
    // Bridge — Magma Sovereign Awakening (20-25)
    { bass: 45, mid: [52, 57, 60, 64] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 36, mid: [48, 52, 55, 60] },
    { bass: 35, mid: [47, 51, 54, 59] },
    // Reprise — Eruption Climax (26-31)
    { bass: 40, mid: [52, 55, 59, 64] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 43, mid: [50, 55, 59, 62] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 35, mid: [47, 51, 54, 59] },
    { bass: 40, mid: [52, 55, 59, 64] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarArp(notes, bar, ch.mid, 'oud', [0, 1, 2, 1, 3, 2, 1, 0], 0.5, 0.52, isIntro ? 0.30 : 0.34);
    addBarArp(notes, bar, ch.mid, 'piano', [0, 2, 3, 2], 1, 0.85, 0.27);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[1], ch.mid[3]], 'strings', isB || isReprise ? 0.25 : 0.19, 4.3);
    addElectricBass(notes, bar, ch.bass, ch.bass + 7, isIntro ? 'sustained' : 'rock_drive', isIntro ? 0.36 : 0.44, 'ebass');

    if (isB || isReprise) {
      addPowerChords(notes, bar, ch.bass, 'chug', 0.26);
      addBarPad(notes, bar, [ch.mid[0] + 12, ch.mid[2] + 12], 'choir', 0.17, 4.3);
    } else if (isBridge) {
      addPowerChords(notes, bar, ch.bass, 'half_time', 0.24);
      addBarPad(notes, bar, [ch.mid[0] + 12, ch.mid[2] + 12], 'choir', 0.20, 4.3);
    }

    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: isIntro ? 0.30 : 0.26 });
    if (isIntro) {
      perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.44 });
      if (bar === 3) {
        perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.32 });
        perc.push({ beat: bar * 4 + 3.5, kind: 'cymbal', vel: 0.32 });
      }
    } else {
      addOsmsGroove(
        perc,
        bar,
        'symphonic_rock',
        isBridge ? 0.82 : 0.94,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12 || bar === 26,
        ch.bass
      );
    }
  });

  // Intro (0-15): Ominous brass horn volcano call
  addPhrase(
    notes,
    0,
    'horn',
    [
      [64, 2, 0.45, 'accent'], [65, 2],
      [64, 1.5], [60, 0.5], [59, 2],
      [64, 1.5], [67, 0.5], [65, 2],
      [63, 3], [null, 1]
    ],
    0.42
  );

  // Section A + B (16-79): Blazing French horn lead
  addPhrase(
    notes,
    16,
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
      // B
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

  // Fiery solo violin in B & Reprise
  addPhrase(
    notes,
    48,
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
    0.38
  );

  // Bridge (80-103): Choir & soaring violin crucible lament
  addPhrase(
    notes,
    80,
    'violin',
    [
      [81, 1.5], [84, 0.5], [88, 2],
      [84, 1.5], [81, 0.5], [77, 2],
      [74, 1], [77, 1], [81, 2],
      [80, 2.5], [76, 1.5],
      [79, 1.5], [76, 0.5], [72, 2],
      [75, 2.5], [71, 1.5]
    ],
    0.41
  );

  // Reprise (104-127): Horn + violin volcanic triumph
  addPhrase(
    notes,
    104,
    'horn',
    [
      [71, 1], [72, 1], [76, 1.5], [72, 0.5],
      [72, 1.5], [69, 1], [65, 1.5],
      [71, 1.5], [74, 1], [71, 1.5],
      [72, 2], [69, 2],
      [71, 1.5], [66, 1], [63, 1.5],
      [64, 3], [null, 1]
    ],
    0.43
  );
  addPhrase(
    notes,
    104,
    'violin',
    [
      [83, 1], [84, 1], [88, 1.5], [84, 0.5],
      [84, 1.5], [81, 1], [77, 1.5],
      [83, 1.5], [86, 1], [83, 1.5],
      [84, 2], [81, 2],
      [83, 1.5], [78, 1], [75, 1.5],
      [76, 3], [null, 1]
    ],
    0.38
  );

  return finalizeTrack({
    id: 'caldera',
    title: 'Forge of the Obsidian Caldera',
    vibe: 'Volcanic brass horns, overdrive guitar, blazing oud, choir & forge anvils',
    bpm: 122,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.50,
    delayMix: 0.16,
    delayBeats: 0.5,
    sections: [
      { name: 'Volcanic Anvil Intro', startBeat: 0 },
      { name: 'Obsidian March', startBeat: 16 },
      { name: 'Crucible Heart', startBeat: 48 },
      { name: 'Magma Sovereign Bridge', startBeat: 80 },
      { name: 'Eruption Climax', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 21. TRIAL ARENA — "Gauntlet of the Crimson Ring" (32-Bar Heroic Dojo Anthem)
// D Minor • 130 BPM • 4-bar Snare/Horn Challenger Intro + 28-bar Loop (~59s)
// ============================================================================
export function buildOsmsTrialArenaTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 46, mid: [58, 62, 65, 70] },
    { bass: 48, mid: [60, 64, 67, 72] },
    { bass: 45, mid: [57, 61, 64, 69] },
    // Section A — Challenger's Oath (4-11)
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 43, mid: [55, 58, 62, 67] },
    { bass: 45, mid: [57, 61, 64, 69] },
    { bass: 46, mid: [58, 62, 65, 70] },
    { bass: 48, mid: [60, 64, 67, 72] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 45, mid: [57, 61, 64, 69] },
    // Section B — Champion's Surge (12-19)
    { bass: 46, mid: [58, 62, 65, 70] },
    { bass: 48, mid: [60, 64, 67, 72] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 43, mid: [55, 58, 62, 67] },
    { bass: 46, mid: [58, 62, 65, 70] },
    { bass: 45, mid: [57, 61, 64, 69] },
    { bass: 38, mid: [50, 53, 57, 62] },
    // Bridge — Sudden Death Duel (20-25)
    { bass: 43, mid: [55, 58, 62, 67] },
    { bass: 41, mid: [53, 57, 60, 65] },
    { bass: 39, mid: [51, 55, 58, 63] }, // Eb Neapolitan lift!
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 46, mid: [58, 62, 65, 70] },
    { bass: 45, mid: [57, 61, 64, 69] },
    // Reprise — Crimson Victory Push (26-31)
    { bass: 46, mid: [58, 62, 65, 70] },
    { bass: 48, mid: [60, 64, 67, 72] },
    { bass: 38, mid: [50, 53, 57, 62] },
    { bass: 43, mid: [55, 58, 62, 67] },
    { bass: 45, mid: [57, 61, 64, 69] },
    { bass: 38, mid: [50, 53, 57, 62] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 0, 2, 3, 1], 0.5, 0.42, 0.34);
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 3, 2, 3, 1, 2, 3, 2], 0.5, 0.40, 0.25);
    addBarPad(notes, bar, [ch.mid[0], ch.mid[1], ch.mid[3]], 'strings', isB || isReprise ? 0.24 : 0.19, 4.15);
    addPowerChords(notes, bar, ch.bass, isIntro || isBridge ? 'anthem' : 'chug', isIntro ? 0.24 : 0.27);
    addElectricBass(notes, bar, ch.bass, ch.bass + 7, 'rock_drive', isIntro ? 0.38 : 0.45, 'ebass');

    addOsmsGroove(
      perc,
      bar,
      'symphonic_rock',
      isIntro ? 0.78 : isBridge ? 0.88 : 0.96,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26,
      ch.bass
    );
  });

  // Intro (0-15): Colosseum horn fanfare
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 1, 0.46, 'accent'], [65, 1], [69, 2],
      [70, 1.5], [69, 0.5], [65, 2],
      [67, 1.5], [72, 1], [67, 1.5],
      [69, 3], [null, 1]
    ],
    0.42
  );

  // Section A + B (16-79): Fierce heroic solo violin lead
  addPhrase(
    notes,
    16,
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
      // B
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

  addPhrase(
    notes,
    48,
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

  // Bridge (80-103): Rapid flute & violin sword-clash counter-phrases
  addPhrase(
    notes,
    80,
    'flute',
    [
      [79, 0.5], [82, 0.5], [86, 1.5], [82, 0.5], [79, 1],
      [81, 1], [84, 1], [81, 2],
      [82, 1], [79, 0.5], [75, 0.5], [79, 1], [82, 1],
      [81, 2], [77, 2],
      [82, 1.5], [86, 1], [82, 1.5],
      [81, 2], [76, 2]
    ],
    0.41
  );

  // Reprise (104-127): Full violin + brass champion climax
  addPhrase(
    notes,
    104,
    'violin',
    [
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [82, 1],
      [84, 1.5], [81, 0.5], [79, 2],
      [86, 1], [84, 0.5], [81, 0.5], [77, 1], [81, 1],
      [82, 1.5], [79, 1], [74, 1.5],
      [81, 1], [79, 0.5], [77, 0.5], [76, 1], [73, 1],
      [74, 3], [null, 1]
    ],
    0.45
  );

  return finalizeTrack({
    id: 'trial_arena',
    title: 'Gauntlet of the Crimson Ring',
    vibe: 'Heroic solo violin, overdrive guitar, French horn fanfare, flute & timpani',
    bpm: 130,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.42,
    delayMix: 0.14,
    delayBeats: 0.5,
    sections: [
      { name: 'Challenger Fanfare', startBeat: 0 },
      { name: 'Ring Entrance', startBeat: 16 },
      { name: 'Champion Surge', startBeat: 48 },
      { name: 'Sudden Death Duel', startBeat: 80 },
      { name: 'Crimson Victory Push', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 22. DUNGEON PQ — "Shadowed Vault Groove" (32-Bar OSMS Kerning Subway Caper)
// C Minor • 114 BPM • 4-bar Rhodes/Vibes Mystery Intro + 28-bar Loop (~67s)
// ============================================================================
export function buildOsmsDungeonTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 62] },
    // Section A — Vault Entry (4-11)
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 62] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 62] },
    // Section B — Inner Treasury (12-19)
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 38, mid: [50, 53, 56, 60] },
    { bass: 43, mid: [50, 55, 59, 62] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 43, mid: [50, 55, 59, 65] },
    // Bridge — Crypt Caper (20-25: Smooth jazzy Cm9 -> F9 Dorian heist!)
    { bass: 36, mid: [48, 51, 55, 62] },
    { bass: 41, mid: [53, 57, 60, 63] },
    { bass: 36, mid: [48, 51, 55, 62] },
    { bass: 41, mid: [53, 57, 60, 63] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 65] },
    // Reprise — Vault Escape (26-31)
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 38, mid: [50, 53, 56, 60] },
    { bass: 43, mid: [50, 55, 59, 65] },
    { bass: 36, mid: [48, 51, 55, 60] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addRolledChord(notes, bar * 4 + 1, ch.mid.slice(0, 3), 'epiano', isBridge ? 0.27 : 0.22, 1.3, 0.025);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 3, 2, 1, 2, 3, 1], 0.5, 0.46, isIntro ? 0.26 : 0.31);
    if (!isIntro) {
      addBarArp(notes, bar, ch.mid, 'marimba', [0, -1, 1, -1, 2, -1, 3, -1], 0.5, 0.40, 0.23);
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB || isReprise ? 0.18 : 0.13, 4.2);
    }
    if (isIntro || isB || isBridge) {
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 3, -1, 2, -1, 3, -1, 1], 0.5, 0.78, 0.23);
    }
    addElectricBass(notes, bar, ch.bass, ch.bass + 10, isBridge ? 'bossa' : 'pop_bounce', isIntro ? 0.32 : 0.40, 'ebass');

    if (isIntro) {
      perc.push({ beat: bar * 4, kind: 'kick', vel: 0.24 });
      perc.push({ beat: bar * 4 + 2, kind: 'rim', vel: 0.20 });
      perc.push({ beat: bar * 4 + 3.5, kind: 'hat_open', vel: 0.14 });
    } else {
      addOsmsGroove(
        perc,
        bar,
        isBridge ? 'bossa_cafe' : 'clockwork',
        isB || isReprise ? 0.90 : 0.78,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12 || bar === 26,
        ch.bass
      );
    }
  });

  // Intro (0-15): Sleek Kerning Subway vibraphone hook
  addPhrase(
    notes,
    0,
    'vibes',
    [
      [72, 1], [75, 0.5], [79, 1.5], [75, 1],
      [77, 1.5], [72, 1], [68, 1.5],
      [75, 1], [72, 1], [68, 1], [70, 1],
      [71, 2.5], [null, 1.5]
    ],
    0.40
  );

  // Section A + B (16-79): Sparkling celesta vault melody
  addPhrase(
    notes,
    16,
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
      // B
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

  // Playful oboe in B
  addPhrase(
    notes,
    48,
    'oboe',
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

  // Bridge (80-103): Cool jazzy Rhodes & harmonica heist solo!
  addPhrase(
    notes,
    80,
    'harmonica',
    [
      [72, 1], [74, 0.5], [75, 1], [79, 1.5],
      [81, 1.5], [77, 1], [72, 1.5],
      [75, 1], [74, 0.5], [72, 1], [70, 1.5],
      [69, 1.5], [72, 1], [77, 1.5],
      [75, 1.5], [72, 1], [68, 1.5],
      [74, 2.5], [71, 1.5]
    ],
    0.39
  );

  // Reprise (104-127): Celesta + oboe lively treasury exit
  addPhrase(
    notes,
    104,
    'celesta',
    [
      [77, 1], [80, 0.5], [79, 0.5], [77, 1], [75, 1],
      [74, 1.5], [77, 0.5], [82, 2],
      [79, 1], [75, 0.5], [74, 0.5], [75, 1], [79, 1],
      [74, 1], [77, 0.5], [75, 0.5], [74, 1], [72, 1],
      [71, 1.5], [74, 1], [79, 1.5],
      [72, 3], [null, 1]
    ],
    0.42
  );

  return finalizeTrack({
    id: 'dungeon',
    title: 'Shadowed Vault Groove',
    vibe: 'Mischievous vault pizzicato, Rhodes epiano, vibraphone, harmonica & celesta',
    bpm: 114,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.44,
    delayMix: 0.16,
    delayBeats: 0.75,
    swing: 0.04,
    sections: [
      { name: 'Subway Vault Intro', startBeat: 0 },
      { name: 'Vault Entry', startBeat: 16 },
      { name: 'Inner Treasury', startBeat: 48 },
      { name: 'Crypt Caper Bridge', startBeat: 80 },
      { name: 'Vault Escape Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 23. SUNKEN SANCTUM DEPTHS — "Sunken Sanctum Depths" (32-Bar Abyssal Temple)
// C Minor / Dorian • 100 BPM • 4-bar Waterbell/Fantasia Intro + 28-bar Loop (~77s)
// ============================================================================
export function buildOsmsSunkenSanctumTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3)
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 43, mid: [50, 55, 59, 62] },
    // Section A — Submerged Nave (4-11)
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 62] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 62] },
    // Section B — Abyssal Altar (12-19)
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 38, mid: [50, 53, 56, 60] },
    { bass: 43, mid: [50, 55, 59, 62] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 43, mid: [50, 55, 59, 65] },
    // Bridge — Sunken Choir Reliquary (20-25: Eb -> Bb -> Fm -> Cm -> Abmaj7 -> G7)
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 36, mid: [48, 51, 55, 60] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 65] },
    // Reprise — Tide of the Sanctum (26-31)
    { bass: 41, mid: [53, 56, 60, 65] },
    { bass: 46, mid: [53, 58, 62, 65] },
    { bass: 39, mid: [51, 55, 58, 63] },
    { bass: 44, mid: [51, 56, 60, 63] },
    { bass: 43, mid: [50, 55, 59, 65] },
    { bass: 36, mid: [48, 51, 55, 60] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', isBridge ? 0.21 : 0.16, 4.5);
    addBarArp(notes, bar, ch.mid, 'waterbell', [0, 2, 3, 2, 1, 2, 3, 1], 0.5, 0.95, isIntro ? 0.30 : 0.28);
    addBarArp(notes, bar, ch.mid, 'harp', [0, -1, 1, -1, 2, -1, 3, -1], 0.5, 1.45, 0.25);
    if (!isIntro) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isB || isBridge ? 0.20 : 0.14, 4.4);
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 1.05, 0.21);
      addElectricBass(notes, bar, ch.bass, ch.bass + 10, 'lyrical', 0.36, 'bass');
    } else {
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.26, 'bass');
    }
    if (isB || isBridge || isReprise) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[3] + 12], 'choir', isBridge ? 0.21 : 0.16, 4.5);
    }

    if (!isIntro) {
      perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: isBridge ? 0.26 : 0.32 });
      addOsmsGroove(
        perc,
        bar,
        'gentle_shimmer',
        isB || isReprise ? 0.88 : 0.72,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12,
        ch.bass
      );
    } else {
      if (bar === 0) perc.push({ beat: 0, kind: 'chime', midi: 84, vel: 0.25 });
      if (bar === 3) perc.push({ beat: bar * 4 + 3, kind: 'triangle', vel: 0.18 });
    }
  });

  addHarpGliss(notes, 14.8, [60, 62, 63, 67, 68, 72, 74, 75], 0.26, 0.13, 1.9);
  addHarpGliss(notes, 78.8, [60, 62, 63, 67, 68, 72, 74, 75], 0.28, 0.13, 1.9);

  // Intro (0-15): Echoing deep-sea celesta droplets
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [72, 1.5], [75, 0.5], [79, 2],
      [80, 1.5], [75, 1], [72, 1.5],
      [77, 1.5], [72, 1], [68, 1.5],
      [71, 3], [null, 1]
    ],
    0.38
  );

  // Section A + B (16-79): Ethereal celesta + flute temple duet
  addPhrase(
    notes,
    16,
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
      // B
      [77, 1], [80, 0.5], [79, 0.5], [77, 1], [75, 1],
      [74, 1.5], [77, 0.5], [82, 2],
      [79, 1], [75, 0.5], [74, 0.5], [75, 1], [79, 1],
      [80, 2], [75, 1.5], [null, 0.5],
      [74, 1], [77, 0.5], [75, 0.5], [74, 1], [72, 1],
      [71, 1.5], [74, 1], [79, 1.5],
      [72, 1.5], [75, 0.5], [79, 2],
      [74, 1], [71, 1], [72, 2]
    ],
    0.39
  );

  addPhrase(
    notes,
    48,
    'flute',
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
    0.35
  );

  // Bridge (80-103): Haunting deep-sea pan flute & solo violin
  addPhrase(
    notes,
    80,
    'panflute',
    [
      [79, 1.5], [82, 0.5], [87, 2],
      [86, 1.5], [82, 1], [77, 1.5],
      [80, 1.5], [77, 0.5], [72, 2],
      [75, 2.5], [72, 1.5],
      [75, 1.5], [79, 1], [80, 1.5],
      [79, 2.5], [74, 1.5]
    ],
    0.40
  );

  // Reprise (104-127): Singing flute + celesta abyssal shimmer
  addPhrase(
    notes,
    104,
    'flute',
    [
      [77, 1], [80, 0.5], [79, 0.5], [77, 1], [75, 1],
      [74, 1.5], [77, 0.5], [82, 2],
      [79, 1], [75, 0.5], [74, 0.5], [75, 1], [79, 1],
      [80, 2], [75, 2],
      [74, 1.5], [71, 1], [74, 1.5],
      [72, 3], [null, 1]
    ],
    0.41
  );

  return finalizeTrack({
    id: 'sunken_sanctum',
    title: 'Sunken Sanctum Depths',
    vibe: 'Flooded temple waterbells, fantasia pad, pan flute, choir, harp & echoing flute',
    bpm: 100,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.62,
    delayMix: 0.28,
    delayBeats: 0.75,
    sections: [
      { name: 'Abyssal Droplets Intro', startBeat: 0 },
      { name: 'Submerged Nave', startBeat: 16 },
      { name: 'Abyssal Altar', startBeat: 48 },
      { name: 'Sunken Choir Bridge', startBeat: 80 },
      { name: 'Sanctum Tide Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 24. PROCEDURAL RIFTS — "Starforge Rift" (32-Bar Cosmic Symphonic Rock Endgame)
// F# Minor • 124 BPM • 4-bar Arcane Harpsichord Intro + 28-bar Loop (~62s)
//   Temple of Time / Pink Bean grandeur + dramatic minor Lutik Starfall Motif!
// ============================================================================
export function buildOsmsRiftTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (0-3): Arcane harpsichord + celestial fantasia rift opening
    { bass: 42, mid: [54, 57, 61, 66] },
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 37, mid: [49, 53, 56, 61] },
    // Section A — Astral Fracture (4-11)
    { bass: 42, mid: [54, 57, 61, 66] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 37, mid: [49, 53, 56, 61] },
    { bass: 42, mid: [54, 57, 61, 66] },
    { bass: 45, mid: [52, 57, 61, 64] },
    { bass: 47, mid: [54, 59, 62, 66] },
    { bass: 37, mid: [49, 53, 56, 61] },
    // Section B — Starforge Apex (12-19)
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 42, mid: [54, 57, 61, 66] },
    { bass: 45, mid: [52, 57, 61, 64] },
    { bass: 47, mid: [54, 59, 62, 66] },
    { bass: 37, mid: [49, 53, 56, 61] },
    { bass: 42, mid: [54, 57, 61, 66] },
    { bass: 37, mid: [49, 53, 56, 64] },
    // Bridge — Beyond the Starloom (20-25: A -> E -> Bm -> Dmaj7 -> C#7 -> F#m)
    { bass: 45, mid: [52, 57, 61, 64] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 47, mid: [54, 59, 62, 66] },
    { bass: 38, mid: [50, 54, 57, 61] },
    { bass: 37, mid: [49, 53, 56, 64] },
    { bass: 42, mid: [54, 57, 61, 66] },
    // Reprise — Astral Finale (26-31)
    { bass: 38, mid: [50, 54, 57, 62] },
    { bass: 40, mid: [52, 56, 59, 64] },
    { bass: 42, mid: [54, 57, 61, 66] },
    { bass: 47, mid: [54, 59, 62, 66] },
    { bass: 37, mid: [49, 53, 56, 64] },
    { bass: 42, mid: [54, 57, 61, 66] }
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 26;
    const isReprise = bar >= 26;

    addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', isBridge ? 0.21 : 0.16, 4.3);
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 0.48, isIntro ? 0.28 : 0.25);
    addBarArp(notes, bar, ch.mid, 'celesta', [-1, 2, -1, 3, -1, 1, -1, 3], 0.5, 0.65, 0.25);
    if (!isIntro) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isB || isReprise ? 0.24 : 0.18, 4.2);
      addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 0, 3, 1, 2, 0, 2], 0.5, 0.42, 0.28);
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, isBridge ? 'lyrical' : 'rock_drive', 0.42, 'ebass');
    } else {
      addElectricBass(notes, bar, ch.bass, ch.bass + 7, 'sustained', 0.30, 'ebass');
    }
    if (isB || isBridge || isReprise) {
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[3] + 12], 'choir', isBridge ? 0.21 : 0.18, 4.25);
      addPowerChords(notes, bar, ch.bass, isBridge ? 'half_time' : 'chug', isBridge ? 0.22 : 0.26);
    }

    if (isIntro) {
      if (bar === 0) perc.push({ beat: 0, kind: 'chime', midi: 85, vel: 0.28 });
      perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.34 });
      if (bar === 3) {
        perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.30 });
        perc.push({ beat: bar * 4 + 3.5, kind: 'cymbal', vel: 0.30 });
      }
    } else {
      addOsmsGroove(
        perc,
        bar,
        'symphonic_rock',
        isBridge ? 0.78 : 0.94,
        bar === 11 || bar === 19 || bar === 25 || bar === 31,
        bar === 12 || bar === 26,
        ch.bass
      );
    }
  });

  addHarpGliss(notes, 46.8, [61, 64, 66, 68, 69, 73, 76, 78], 0.28, 0.11, 1.6);

  // Intro (0-15): Celestial celesta Starfall Motif omen
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [73, 0.5], [78, 0.5], [80, 0.5], [81, 1.5, 0.45, 'accent'], [85, 1],
      [81, 1.5], [78, 1], [74, 1.5],
      [76, 1.5], [80, 1], [83, 1.5],
      [80, 3], [null, 1]
    ],
    0.40
  );

  // Section A + B (16-79): Soaring flute cosmic theme (quoting Starfall Motif in B!)
  addPhrase(
    notes,
    16,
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
      // B — Cosmic Starfall Motif in F# Minor!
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

  // Brass horn & solo violin climax doubling in B
  addPhrase(
    notes,
    48,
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
    0.35
  );
  addPhrase(
    notes,
    48,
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
    0.36
  );

  // Bridge (80-103): Radiant A Major Starloom memory lift before diving back into Rift
  addPhrase(
    notes,
    80,
    'violin',
    [
      [85, 1.5], [81, 0.5], [76, 2],
      [83, 1.5], [80, 0.5], [76, 2],
      [83, 1], [86, 1], [83, 1], [78, 1],
      [81, 2.5], [78, 1.5],
      [80, 1.5], [85, 1], [80, 1.5],
      [78, 3], [null, 1]
    ],
    0.42
  );

  // Reprise (104-127): Full cosmic Starfall Apex reprised with horn + violin
  addPhrase(
    notes,
    104,
    'flute',
    [
      [73, 0.5], [78, 0.5], [80, 0.5], [81, 1.5, 0.48, 'accent'], [85, 1],
      [83, 1.5], [80, 0.5], [76, 2],
      [78, 1], [81, 0.5], [85, 0.5], [81, 1], [78, 1],
      [83, 1], [81, 0.5], [78, 0.5], [74, 2],
      [80, 1.5], [85, 1], [80, 1.5],
      [78, 3], [null, 1]
    ],
    0.44
  );
  addPhrase(
    notes,
    104,
    'horn',
    [
      [66, 2], [69, 2],
      [68, 2], [64, 2],
      [66, 2], [73, 2],
      [71, 2], [66, 2],
      [68, 2], [73, 2],
      [66, 3], [null, 1]
    ],
    0.36
  );

  return finalizeTrack({
    id: 'rift',
    title: 'Starforge Rift',
    vibe: 'Cosmic harpsichord, fantasia pad, overdrive guitar, solo violin, horn & choir',
    bpm: 124,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.52,
    delayMix: 0.24,
    delayBeats: 0.75,
    sections: [
      { name: 'Rift Omen Intro', startBeat: 0 },
      { name: 'Astral Fracture', startBeat: 16 },
      { name: 'Starforge Apex', startBeat: 48 },
      { name: 'Beyond the Starloom', startBeat: 80 },
      { name: 'Astral Finale', startBeat: 104 }
    ],
    notes,
    perc
  });
}
