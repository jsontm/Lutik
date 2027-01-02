/**
 * Four additional flagship OSMS-inspired 32-bar zone & guild sanctuary themes
 * for Lutik (Tracks 29–32):
 *
 * - `sunbrook_village`  ("Lanterns of Sunbrook")     — Era 1 Riverside Village (112 BPM, G Major, Cozy Folk)
 * - `highland_watch`    ("Winds of Highland Watch")  — Sweeping Cliffside Outpost (116 BPM, D Major/Mixolydian, Hall)
 * - `bonechill_barrows` ("Lanterns in the Barrows")  — Nocturnal Era 2 Crypt Moor (96 BPM, C# Minor, Cathedral)
 * - `guild_sanctuary`   ("Banner & Hearth")          — Private Guild Hall Fellowship (108 BPM, Bb Major, Cozy)
 */

import type { NoteEvent, PercEvent, TrackComposition } from './musicSynth.js';
import {
  addBarArp,
  addBarPad,
  addElectricBass,
  addHarpGliss,
  addOsmsGroove,
  addPhrase,
  addRolledChord,
  type ChordBar,
  type PhraseStep
} from './musicTracksOsms.js';

// ============================================================================
// 29. SUNBROOK VILLAGE & CROSSING — "Lanterns of Sunbrook" (G Major • 112 BPM • 32 Bars)
// Sunlit OSMS *Amherst / Southperry / Henesys* riverside waterwheel charm!
// ============================================================================
export function buildOsmsSunbrookVillageTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): G -> Em7 -> Cadd9 -> D7sus4
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 },
    { bass: 36, mid: [52, 55, 60, 62], walk: 40 },
    { bass: 38, mid: [54, 57, 60, 62], walk: 45 },

    // A — Waterwheel Crossing (Bars 4–11)
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 },
    { bass: 42, mid: [54, 57, 62, 66], walk: 40 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 },
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 },
    { bass: 36, mid: [52, 55, 60, 64], walk: 43 },
    { bass: 43, mid: [55, 59, 62, 67], walk: 40 },
    { bass: 45, mid: [52, 55, 57, 60], walk: 40 },
    { bass: 38, mid: [54, 57, 60, 62], walk: 45 },

    // A' — Sunlit Market Bridge (Bars 12–19)
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 },
    { bass: 42, mid: [54, 57, 62, 66], walk: 40 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 },
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 },
    { bass: 36, mid: [52, 55, 60, 64], walk: 40 },
    { bass: 45, mid: [52, 55, 57, 60], walk: 42 },
    { bass: 36, mid: [52, 55, 60, 62], walk: 38 },
    { bass: 38, mid: [54, 57, 60, 62], walk: 45 },

    // B — Willow Brook Bridge (Bars 20–27): Cmaj7 -> Cm6 (nostalgic OSMS plagal!) -> G/B -> Em7 | Am7 -> Bm7 -> Cmaj7 -> D7
    { bass: 36, mid: [52, 55, 59, 64], walk: 36 },
    { bass: 36, mid: [51, 55, 57, 60], walk: 47 },
    { bass: 47, mid: [55, 59, 62, 67], walk: 43 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 45 },
    { bass: 45, mid: [52, 55, 57, 60], walk: 47 },
    { bass: 47, mid: [54, 57, 59, 62], walk: 36 },
    { bass: 36, mid: [52, 55, 59, 64], walk: 40 },
    { bass: 38, mid: [54, 57, 60, 62], walk: 45 },

    // A'' — Homeward Lanterns (Bars 28–31)
    { bass: 43, mid: [55, 59, 62, 67], walk: 40 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 36 },
    { bass: 36, mid: [52, 55, 60, 64], walk: 38 },
    { bass: 38, mid: [54, 57, 60, 62], walk: 45 }
  ];

  const folkArp = [0, 2, 3, 1, 2, 3, 0, 2];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isA2 = bar >= 12 && bar < 20;

    // Acoustic guitar & crisp piano village bounce
    addBarArp(notes, bar, c.mid, 'guitar', folkArp, 0.5, 0.80, isIntro ? 0.28 : 0.30);
    addRolledChord(notes, b, c.mid, 'piano', isIntro ? 0.22 : 0.24, 1.85, 0.036);
    if (!isIntro) {
      addRolledChord(notes, b + 2.0, c.mid.slice(1), 'piano', 0.17, 1.4, 0.03);
    }

    // Riverwheel music-box & glockenspiel droplets in Intro & Bridge
    if (isIntro || isBridge) {
      addBarArp(notes, bar, c.mid.map((m) => m + 24), 'musicbox', [0, -1, 2, -1, 3, -1, 1, -1], 0.5, 0.85, 0.17);
    } else if (bar % 2 === 0) {
      notes.push({ beat: b + 3.5, midi: c.mid[3] + 12, dur: 0.9, vel: 0.16, inst: 'glock' });
    }

    // Strings warmth in A', Bridge & Outro
    if (isA2 || isBridge || bar >= 28) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'strings', isBridge ? 0.16 : 0.12, 4.15);
    }

    // Bouncy electric bass
    if (isIntro) {
      if (bar >= 2) addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.28, 'ebass');
    } else if (isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'lyrical', 0.35, 'ebass');
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'pop_bounce', 0.38, 'ebass');
    }

    // Percussion
    if (isIntro) {
      perc.push({ beat: b + 1, kind: 'shaker', vel: 0.10 });
      perc.push({ beat: b + 3, kind: 'shaker', vel: 0.10 });
      if (bar === 3) {
        perc.push({ beat: b + 2.5, kind: 'wood', midi: 84, vel: 0.16 });
        perc.push({ beat: b + 3.5, kind: 'tamb', vel: 0.18 });
      }
    } else if (isBridge) {
      addOsmsGroove(perc, bar, 'gentle_shimmer', 0.95, bar === 27, bar === 20, c.bass);
      perc.push({ beat: b, kind: 'kick', vel: 0.18 });
    } else {
      addOsmsGroove(
        perc,
        bar,
        'pop_folk',
        bar >= 28 ? 0.96 : 0.88,
        bar === 11 || bar === 19 || bar === 31,
        bar === 4 || bar === 12 || bar === 28,
        c.bass
      );
    }
  }

  // Intro Flute greeting (Bars 1–3)
  addPhrase(
    notes,
    4,
    'flute',
    [
      [null, 2], [74, 0.5, 0.36], [76, 0.5, 0.38], [79, 1.0, 0.42],
      [76, 1.5, 0.40], [74, 0.5, 0.36], [71, 2.0, 0.38],
      [72, 1.0, 0.38], [74, 1.0, 0.40], [76, 1.0, 0.42], [74, 1.0, 0.38]
    ],
    0.40
  );

  // Section A — Joyful Flute Village Melody (Bars 4–11)
  addPhrase(
    notes,
    16,
    'flute',
    [
      [79, 1.0, 0.46], [78, 0.5, 0.42], [79, 0.5, 0.44], [74, 1.5, 0.44], [71, 0.5, 0.40],
      [74, 1.0, 0.44], [76, 1.0, 0.44], [78, 2.0, 0.45],
      [76, 1.0, 0.44], [74, 0.5, 0.40], [76, 0.5, 0.42], [79, 1.0, 0.46], [83, 1.0, 0.48],
      [81, 1.5, 0.46], [79, 0.5, 0.42], [78, 2.0, 0.44],
      [76, 1.0, 0.46], [79, 0.5, 0.44], [84, 1.5, 0.50], [83, 1.0, 0.46],
      [79, 1.5, 0.44], [76, 0.5, 0.40], [74, 2.0, 0.42],
      [72, 1.0, 0.44], [74, 0.5, 0.42], [76, 0.5, 0.44], [79, 1.0, 0.46], [76, 1.0, 0.44],
      [74, 2.5, 0.45], [null, 1.5]
    ],
    0.45
  );

  // Section A' — Cheerful Folk Accordion + Flute Duet (Bars 12–19)
  const a2Lead: PhraseStep[] = [
    [79, 1.0, 0.46], [83, 0.5, 0.46], [86, 1.5, 0.50], [83, 1.0, 0.45],
    [81, 1.5, 0.45], [78, 0.5, 0.42], [74, 2.0, 0.42],
    [76, 1.0, 0.44], [79, 0.5, 0.44], [83, 1.0, 0.48], [88, 1.5, 0.50],
    [86, 1.5, 0.48], [83, 0.5, 0.44], [81, 2.0, 0.45],
    [84, 1.0, 0.48], [83, 0.5, 0.45], [79, 1.0, 0.44], [76, 1.5, 0.44],
    [79, 1.0, 0.44], [81, 1.0, 0.46], [83, 2.0, 0.46],
    [84, 1.5, 0.48], [86, 1.0, 0.50], [83, 1.5, 0.46],
    [81, 2.5, 0.46], [null, 1.5]
  ];
  addPhrase(notes, 48, 'flute', a2Lead, 0.46);
  addPhrase(notes, 48, 'accordion', a2Lead.map(([m, d, v]) => [m !== null ? m - 12 : null, d, (v ?? 0.42) * 0.78]), 0.36);

  // Harp glissando into Willow Brook Bridge
  addHarpGliss(notes, 78.5, [62, 66, 67, 69, 71, 74, 78, 83], 0.28, 0.14, 1.7);

  // Section B — Heartwarming Violin + Cello Nostalgic Bridge (Bars 20–27)
  addPhrase(
    notes,
    80,
    'violin',
    [
      [83, 1.5, 0.46], [81, 0.5, 0.42], [79, 1.0, 0.44], [76, 1.0, 0.42],
      [83, 1.5, 0.46], [79, 0.5, 0.42], [75, 2.0, 0.44], // Eb over Cm6 plagal tear-jerker!
      [79, 1.5, 0.45], [74, 0.5, 0.40], [71, 2.0, 0.42],
      [76, 1.0, 0.42], [79, 1.0, 0.44], [83, 2.0, 0.46],
      [81, 1.5, 0.46], [79, 0.5, 0.42], [76, 1.0, 0.42], [81, 1.0, 0.45],
      [83, 1.5, 0.46], [81, 0.5, 0.42], [78, 2.0, 0.44],
      [84, 1.5, 0.48], [86, 1.0, 0.50], [88, 1.5, 0.50],
      [86, 2.5, 0.48], [81, 1.5, 0.42]
    ],
    0.46
  );

  // Section A'' — Homeward Lanterns Reprise (Bars 28–31)
  const outro: PhraseStep[] = [
    [79, 1.0, 0.48], [83, 0.5, 0.46], [86, 1.5, 0.50], [83, 1.0, 0.46],
    [88, 1.0, 0.50], [86, 0.5, 0.46], [83, 0.5, 0.44], [79, 2.0, 0.46],
    [84, 1.0, 0.48], [83, 0.5, 0.46], [79, 1.0, 0.46], [76, 1.5, 0.44],
    [78, 2.0, 0.46], [74, 1.0, 0.42], [78, 1.0, 0.44]
  ];
  addPhrase(notes, 112, 'flute', outro, 0.47);

  return {
    id: 'sunbrook_village',
    title: 'Lanterns of Sunbrook',
    vibe: 'Sunlit Era 1 riverside village — acoustic guitar, folk flute, accordion & waterwheel music box',
    bpm: 112,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'cozy',
    reverbMix: 0.34,
    delayMix: 0.16,
    delayBeats: 0.75,
    swing: 0.045,
    sections: [
      { name: 'Intro — Waterwheel Dawn', startBeat: 0 },
      { name: 'A — Sunbrook Bridge', startBeat: 16 },
      { name: "A' — Village Market", startBeat: 48 },
      { name: 'B — Willow Brook Sigh', startBeat: 80 },
      { name: "A'' — Homeward Lanterns", startBeat: 112 }
    ],
    notes,
    perc
  };
}

// ============================================================================
// 30. HIGHLAND WATCH — "Winds of Highland Watch" (D Major / Mixolydian • 116 BPM • 32 Bars)
// Panoramic cliffside adventure (*Orbis Sky / Victoria Highland* freedom!)
// ============================================================================
export function buildOsmsHighlandWatchTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): D -> C/D (Mixolydian breeze!) -> G/D -> A7sus4
    { bass: 38, mid: [50, 54, 57, 62], walk: 45 },
    { bass: 36, mid: [52, 55, 60, 62], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 47 },
    { bass: 45, mid: [52, 55, 57, 62], walk: 40 },

    // A — Cliffside Overlook (Bars 4–11)
    { bass: 38, mid: [50, 54, 57, 62], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 47 },
    { bass: 47, mid: [54, 59, 62, 66], walk: 42 },
    { bass: 42, mid: [54, 57, 61, 66], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 42 },
    { bass: 38, mid: [50, 54, 57, 62], walk: 40 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 40 },

    // A' — Skyward Ridge (Bars 12–19)
    { bass: 38, mid: [50, 54, 57, 62], walk: 45 },
    { bass: 36, mid: [52, 55, 60, 64], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 47 },
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 47 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 40 },

    // B — Mixolydian Panorama Bridge (Bars 20–27): Cmaj7 -> G -> D -> A | Cmaj7 -> G -> Em7 -> A7sus4
    { bass: 36, mid: [52, 55, 59, 64], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 47 },
    { bass: 38, mid: [50, 54, 57, 62], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 40 },
    { bass: 36, mid: [52, 55, 59, 64], walk: 43 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 40 },
    { bass: 40, mid: [52, 55, 59, 64], walk: 45 },
    { bass: 45, mid: [52, 55, 57, 62], walk: 40 },

    // A'' — Ranger Banner Reprise (Bars 28–31)
    { bass: 38, mid: [50, 54, 57, 62], walk: 45 },
    { bass: 43, mid: [50, 55, 59, 62], walk: 47 },
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 40 }
  ];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isA2 = bar >= 12 && bar < 20;

    // Windswept steel-string guitar & concert harp
    addBarArp(notes, bar, c.mid, 'steel_guitar', [0, 1, 2, 3, 2, 1, 3, 2], 0.5, 0.85, isIntro ? 0.28 : 0.30);
    if (isIntro || isBridge) {
      addBarArp(notes, bar, c.mid.map((m) => m + 12), 'harp', [0, 2, 3, 1, 2, 3, 1, 2], 0.5, 1.05, 0.24);
    }

    // Lush strings & heroic horn support
    if (!isIntro) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'strings', isBridge ? 0.19 : 0.14, 4.15);
    }
    if (isBridge && bar % 2 === 0) {
      addRolledChord(notes, b, [c.bass + 24, c.bass + 31], 'horn', 0.28, 3.2, 0.03);
    }

    // Bass
    if (isIntro) {
      if (bar >= 2) addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.30, 'ebass');
    } else if (isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'lyrical', 0.38, 'ebass');
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'pop_bounce', 0.38, 'ebass');
    }

    // Percussion
    if (isIntro) {
      if (bar >= 2) perc.push({ beat: b, kind: 'timpani', midi: c.bass, vel: 0.28 });
      perc.push({ beat: b + 1, kind: 'shaker', vel: 0.11 });
      perc.push({ beat: b + 3, kind: 'shaker', vel: 0.11 });
      if (bar === 3) {
        perc.push({ beat: b + 3.0, kind: 'snare', vel: 0.22 });
        perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.26 });
      }
    } else {
      addOsmsGroove(
        perc,
        bar,
        'coastal_breeze',
        isBridge || bar >= 28 ? 0.98 : 0.88,
        bar === 11 || bar === 19 || bar === 27 || bar === 31,
        bar === 4 || bar === 12 || bar === 20 || bar === 28,
        c.bass
      );
      if (isBridge || isA2) {
        perc.push({ beat: b, kind: 'timpani', midi: c.bass, vel: 0.28 });
      }
    }
  }

  // Intro Pan Flute wind call (Bars 0–3)
  addPhrase(
    notes,
    0,
    'panflute',
    [
      [74, 1.5, 0.38], [76, 0.5, 0.36], [78, 2.0, 0.42],
      [79, 1.5, 0.42], [76, 0.5, 0.38], [72, 2.0, 0.40], // C Mixolydian breeze!
      [74, 1.5, 0.40], [78, 1.0, 0.44], [79, 1.5, 0.44],
      [81, 2.5, 0.44], [null, 1.5]
    ],
    0.42
  );

  // Section A — Soaring Solo Violin Highland Theme (Bars 4–11)
  addPhrase(
    notes,
    16,
    'violin',
    [
      [74, 1.0, 0.46], [78, 0.5, 0.44], [81, 1.5, 0.50], [78, 1.0, 0.44],
      [76, 1.5, 0.45], [73, 0.5, 0.40], [69, 2.0, 0.42],
      [71, 1.0, 0.44], [74, 0.5, 0.44], [78, 1.5, 0.48], [83, 1.0, 0.50],
      [81, 1.5, 0.48], [78, 0.5, 0.44], [76, 2.0, 0.44],
      [79, 1.0, 0.46], [78, 0.5, 0.44], [74, 1.5, 0.45], [71, 1.0, 0.42],
      [74, 1.5, 0.44], [78, 1.0, 0.46], [81, 1.5, 0.48],
      [79, 1.0, 0.46], [76, 0.5, 0.42], [74, 0.5, 0.42], [76, 1.0, 0.44], [79, 1.0, 0.46],
      [81, 2.5, 0.48], [null, 1.5]
    ],
    0.46
  );

  // Section A' — Pan Flute + Violin Skyward Duet + Cello Counterline (Bars 12–19)
  const ridgeLead: PhraseStep[] = [
    [86, 1.0, 0.50], [85, 0.5, 0.46], [81, 1.5, 0.48], [78, 1.0, 0.44],
    [84, 1.5, 0.50], [83, 0.5, 0.46], [79, 2.0, 0.46], // Mixolydian C-natural soar!
    [79, 1.0, 0.46], [81, 0.5, 0.46], [83, 1.5, 0.50], [86, 1.0, 0.52],
    [83, 1.5, 0.48], [78, 0.5, 0.44], [74, 2.0, 0.44],
    [79, 1.0, 0.46], [83, 0.5, 0.48], [86, 1.5, 0.52], [83, 1.0, 0.48],
    [85, 1.5, 0.50], [81, 0.5, 0.44], [76, 2.0, 0.46],
    [79, 1.5, 0.48], [83, 1.0, 0.50], [86, 1.5, 0.52],
    [85, 2.5, 0.50], [null, 1.5]
  ];
  addPhrase(notes, 48, 'violin', ridgeLead, 0.49);
  addPhrase(notes, 48, 'panflute', ridgeLead.map(([m, d, v]) => [m, d, (v ?? 0.44) * 0.72]), 0.35);

  addHarpGliss(notes, 78.5, [57, 61, 62, 64, 67, 69, 73, 76], 0.30, 0.14, 1.8);

  // Section B — Sweeping Panorama Violin & Cello Bridge (Bars 20–27)
  addPhrase(
    notes,
    80,
    'violin',
    [
      [84, 1.5, 0.50], [83, 0.5, 0.46], [79, 1.0, 0.46], [76, 1.0, 0.44],
      [79, 1.5, 0.48], [83, 1.0, 0.50], [86, 1.5, 0.52],
      [86, 1.5, 0.50], [81, 0.5, 0.46], [78, 2.0, 0.46],
      [76, 1.5, 0.46], [79, 0.5, 0.46], [81, 2.0, 0.48],
      [84, 1.5, 0.50], [86, 1.0, 0.52], [88, 1.5, 0.54],
      [86, 1.5, 0.50], [83, 0.5, 0.46], [79, 2.0, 0.48],
      [79, 1.5, 0.48], [81, 1.0, 0.50], [83, 1.5, 0.50],
      [85, 2.5, 0.52], [81, 1.5, 0.46]
    ],
    0.50
  );

  // Section A'' — Banner Reprise (Bars 28–31)
  addPhrase(
    notes,
    112,
    'violin',
    [
      [86, 1.0, 0.52], [81, 0.5, 0.48], [78, 1.5, 0.50], [81, 1.0, 0.48],
      [83, 1.5, 0.50], [86, 1.0, 0.52], [83, 1.5, 0.48],
      [86, 1.5, 0.52], [83, 0.5, 0.48], [78, 2.0, 0.48],
      [81, 2.0, 0.50], [76, 1.0, 0.44], [81, 1.0, 0.46]
    ],
    0.50
  );

  return {
    id: 'highland_watch',
    title: 'Winds of Highland Watch',
    vibe: 'Panoramic cliffside outlook — windswept steel guitar, soaring violin, pan flute & noble horn',
    bpm: 116,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'hall',
    reverbMix: 0.42,
    delayMix: 0.20,
    delayBeats: 0.75,
    sections: [
      { name: 'Intro — Cliffside Gust', startBeat: 0 },
      { name: 'A — Watchtower Ridge', startBeat: 16 },
      { name: "A' — Skyward Horizon", startBeat: 48 },
      { name: 'B — Mixolydian Panorama', startBeat: 80 },
      { name: "A'' — Ranger Banner", startBeat: 112 }
    ],
    notes,
    perc
  };
}

// ============================================================================
// 31. BONECHILL BARROWS — "Lanterns in the Barrows" (C# Minor • 96 BPM • 32 Bars)
// Haunting OSMS *Sleepywood / Haunted Mansion / Ellinia Night* nocturnal beauty!
// ============================================================================
export function buildOsmsBonechillBarrowsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): C#m9 -> Aadd9 -> F#m7 -> G#7
    { bass: 37, mid: [49, 52, 56, 61], walk: 44 },
    { bass: 45, mid: [52, 57, 59, 61], walk: 44 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 60], walk: 39 },

    // A — Misty Barrow Stones (Bars 4–11)
    { bass: 37, mid: [49, 52, 56, 61], walk: 44 },
    { bass: 35, mid: [51, 54, 59, 63], walk: 42 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 60], walk: 39 },
    { bass: 37, mid: [49, 52, 56, 61], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 60], walk: 39 },

    // A' — Echoing Cairn Mist (Bars 12–19)
    { bass: 37, mid: [49, 52, 56, 61], walk: 44 },
    { bass: 35, mid: [51, 54, 59, 63], walk: 42 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 60], walk: 39 },

    // B — Spectral Elegy Bridge (Bars 20–27): Amaj7 -> G#m7 -> F#m9 -> C#m | Dmaj7 (Neapolitan chill!) -> C#m -> F#m7 -> G#7
    { bass: 45, mid: [52, 56, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 59], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 37 },
    { bass: 37, mid: [49, 52, 56, 61], walk: 38 },
    { bass: 38, mid: [50, 54, 57, 61], walk: 37 },
    { bass: 37, mid: [49, 52, 56, 61], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 60], walk: 39 },

    // C — Lanterns Fade (Bars 28–31)
    { bass: 37, mid: [49, 52, 56, 61], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 60], walk: 39 }
  ];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isA2 = bar >= 12 && bar < 20;

    // Crystalline music-box & celesta tomb lanterns
    addBarArp(
      notes,
      bar,
      c.mid.map((m) => m + 12),
      isIntro || isBridge ? 'musicbox' : 'celesta',
      [0, 1, 2, 3, 2, 1, 3, 2],
      0.5,
      1.05,
      isIntro ? 0.24 : 0.22
    );

    // Gothic harpsichord counterpoint in A' & Outro
    if (isA2 || bar >= 28) {
      addBarArp(notes, bar, c.mid, 'harpsichord', [0, -1, 2, 1, 3, -1, 2, 0], 0.5, 0.65, 0.20);
    }

    // Ethereal choir + fantasia mist pads
    addBarPad(notes, bar, c.mid.map((m) => m + 12), 'fantasia', isIntro ? 0.14 : 0.15, 4.25);
    if (isA2 || isBridge || bar >= 28) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'choir', isBridge ? 0.18 : 0.14, 4.25);
    }

    // Deep resonant bass / cello heartbeat
    if (isIntro) {
      if (bar >= 2) addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.28, 'bass');
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'lyrical', 0.34, 'bass');
    }

    // Minimal haunting percussion
    if (!isIntro) {
      addOsmsGroove(perc, bar, 'gentle_shimmer', 0.92, bar === 11 || bar === 19 || bar === 27 || bar === 31, bar === 4 || bar === 20, c.bass);
      if (bar % 2 === 0 || isBridge) {
        perc.push({ beat: b, kind: 'timpani', midi: c.bass, vel: 0.28 });
      }
      if (isA2 || bar >= 28) {
        perc.push({ beat: b + 2.5, kind: 'rim', vel: 0.15 });
      }
    } else if (bar === 3) {
      perc.push({ beat: b + 3.5, kind: 'chime', midi: 85, vel: 0.24 });
    }
  }

  // Section A — Haunting Solo Oboe Nocturne (Bars 4–11)
  addPhrase(
    notes,
    16,
    'oboe',
    [
      [73, 1.5, 0.44], [75, 0.5, 0.42], [76, 1.5, 0.46], [73, 0.5, 0.40],
      [71, 2.0, 0.44], [75, 2.0, 0.44],
      [76, 1.5, 0.46], [73, 0.5, 0.42], [69, 2.0, 0.42],
      [72, 2.0, 0.46], [68, 2.0, 0.42], // B# harmonic minor chill!
      [73, 1.5, 0.44], [76, 0.5, 0.44], [80, 1.5, 0.48], [76, 0.5, 0.42],
      [75, 1.5, 0.46], [76, 0.5, 0.44], [79, 2.0, 0.45],
      [78, 1.5, 0.46], [76, 0.5, 0.42], [73, 2.0, 0.44],
      [72, 2.5, 0.46], [null, 1.5]
    ],
    0.45
  );

  // Section A' — Solo Violin + Cello Barrow Duet (Bars 12–19)
  addPhrase(
    notes,
    48,
    'violin',
    [
      [80, 1.5, 0.48], [78, 0.5, 0.44], [76, 1.5, 0.46], [73, 0.5, 0.42],
      [75, 1.5, 0.46], [78, 1.0, 0.48], [83, 1.5, 0.50],
      [81, 1.5, 0.48], [80, 0.5, 0.44], [76, 2.0, 0.46],
      [78, 1.5, 0.46], [76, 0.5, 0.42], [73, 2.0, 0.44],
      [80, 1.5, 0.48], [83, 0.5, 0.48], [88, 1.5, 0.52], [83, 0.5, 0.46],
      [81, 1.5, 0.48], [80, 0.5, 0.44], [76, 2.0, 0.46],
      [78, 1.5, 0.48], [80, 0.5, 0.46], [81, 2.0, 0.48],
      [80, 2.5, 0.48], [null, 1.5]
    ],
    0.48
  );

  addPhrase(
    notes,
    48,
    'cello',
    [
      [61, 2.0, 0.36], [56, 2.0, 0.36],
      [59, 2.0, 0.36], [54, 2.0, 0.34],
      [57, 2.0, 0.38], [61, 2.0, 0.38],
      [54, 2.0, 0.36], [57, 2.0, 0.36],
      [59, 2.0, 0.38], [64, 2.0, 0.40],
      [61, 2.0, 0.38], [57, 2.0, 0.36],
      [54, 2.0, 0.38], [57, 2.0, 0.38],
      [60, 3.0, 0.40], [null, 1.0]
    ],
    0.38
  );

  addHarpGliss(notes, 78.5, [56, 60, 63, 66, 68, 72, 75, 80], 0.30, 0.14, 2.0);

  // Section B — Ethereal Neapolitan Spectral Bridge (Bars 20–27)
  addPhrase(
    notes,
    80,
    'violin',
    [
      [80, 1.5, 0.48], [81, 0.5, 0.46], [85, 2.0, 0.50],
      [83, 1.5, 0.48], [80, 0.5, 0.44], [75, 2.0, 0.44],
      [76, 1.5, 0.46], [78, 0.5, 0.44], [81, 2.0, 0.48],
      [80, 2.5, 0.48], [76, 1.5, 0.44],
      [81, 1.5, 0.50], [78, 0.5, 0.46], [74, 2.0, 0.48], // D-natural Neapolitan shimmer!
      [76, 1.5, 0.46], [80, 1.0, 0.48], [85, 1.5, 0.50],
      [81, 1.5, 0.48], [78, 0.5, 0.44], [76, 2.0, 0.46],
      [80, 2.5, 0.50], [75, 1.5, 0.44]
    ],
    0.48
  );

  // Section C — Lanterns Fade Reprise (Bars 28–31)
  addPhrase(
    notes,
    112,
    'oboe',
    [
      [73, 1.5, 0.46], [76, 0.5, 0.44], [80, 1.5, 0.48], [76, 0.5, 0.42],
      [76, 1.5, 0.46], [73, 0.5, 0.42], [69, 2.0, 0.44],
      [73, 1.5, 0.46], [76, 0.5, 0.44], [78, 2.0, 0.46],
      [75, 2.5, 0.46], [72, 1.5, 0.44]
    ],
    0.45
  );

  return {
    id: 'bonechill_barrows',
    title: 'Lanterns in the Barrows',
    vibe: 'Haunting Era 2 nocturnal barrows — music box, celesta, gothic oboe/cello nocturne & choir mist',
    bpm: 96,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'cathedral',
    reverbMix: 0.52,
    delayMix: 0.26,
    delayBeats: 0.75,
    sections: [
      { name: 'Intro — Barrow Lanterns', startBeat: 0 },
      { name: 'A — Misty Cairn Nocturne', startBeat: 16 },
      { name: "A' — Echoing Elegy", startBeat: 48 },
      { name: 'B — Neapolitan Mist', startBeat: 80 },
      { name: 'C — Lanterns Fade', startBeat: 112 }
    ],
    notes,
    perc
  };
}

// ============================================================================
// 32. PRIVATE GUILD HALL — "Banner & Hearth" (Bb Major • 108 BPM • 32 Bars)
// Warm OSMS *Free Market / Guild HQ / Cafe* proud cozy fellowship!
// ============================================================================
export function buildOsmsGuildSanctuaryTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Bbmaj7 -> Gm7 -> Ebmaj7 -> F7sus4
    { bass: 46, mid: [53, 57, 58, 62], walk: 43 },
    { bass: 43, mid: [50, 53, 55, 58], walk: 41 },
    { bass: 39, mid: [50, 55, 58, 62], walk: 43 },
    { bass: 41, mid: [53, 56, 58, 63], walk: 48 },

    // A — Fellowship Hearth (Bars 4–11)
    { bass: 46, mid: [53, 57, 58, 62], walk: 45 },
    { bass: 45, mid: [53, 57, 60, 65], walk: 43 },
    { bass: 43, mid: [50, 53, 55, 58], walk: 41 },
    { bass: 38, mid: [50, 53, 57, 60], walk: 39 },
    { bass: 39, mid: [50, 55, 58, 62], walk: 46 },
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 },
    { bass: 48, mid: [55, 58, 60, 63], walk: 43 },
    { bass: 41, mid: [53, 57, 60, 63], walk: 48 },

    // A' — Guild Toast (Bars 12–19)
    { bass: 46, mid: [53, 57, 58, 62], walk: 45 },
    { bass: 45, mid: [53, 57, 60, 65], walk: 43 },
    { bass: 43, mid: [50, 53, 55, 58], walk: 41 },
    { bass: 38, mid: [50, 53, 57, 60], walk: 39 },
    { bass: 39, mid: [50, 55, 58, 62], walk: 41 },
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 },
    { bass: 48, mid: [55, 58, 60, 63], walk: 41 },
    { bass: 41, mid: [53, 57, 60, 63], walk: 46 },

    // B — Raised Banners Bridge (Bars 20–27): Ebmaj7 -> Ebm6 -> Bb/D -> Gm7 | Cm7 -> Dm7 -> Ebmaj7 -> F7
    { bass: 39, mid: [50, 55, 58, 62], walk: 39 },
    { bass: 39, mid: [51, 54, 58, 60], walk: 38 },
    { bass: 38, mid: [53, 58, 62, 65], walk: 43 },
    { bass: 43, mid: [50, 53, 55, 58], walk: 48 },
    { bass: 48, mid: [55, 58, 60, 63], walk: 38 },
    { bass: 38, mid: [53, 57, 60, 62], walk: 39 },
    { bass: 39, mid: [50, 55, 58, 62], walk: 41 },
    { bass: 41, mid: [53, 57, 60, 63], walk: 48 },

    // A'' — Everlasting Guild (Bars 28–31)
    { bass: 46, mid: [53, 57, 58, 62], walk: 43 },
    { bass: 43, mid: [50, 53, 55, 58], walk: 39 },
    { bass: 39, mid: [50, 55, 58, 62], walk: 41 },
    { bass: 41, mid: [53, 57, 60, 63], walk: 48 }
  ];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isA2 = bar >= 12 && bar < 20;

    // Warm jazz-folk Rhodes + grand piano comping
    addRolledChord(notes, b, c.mid, 'epiano', isIntro ? 0.24 : 0.26, 2.2, 0.04);
    addRolledChord(notes, b + 2.5, c.mid.slice(1), 'piano', 0.19, 1.35, 0.032);

    // Sparkling Vibraphone lantern warmth
    addBarArp(
      notes,
      bar,
      c.mid.map((m) => m + 12),
      'vibes',
      isIntro ? [0, -1, 2, -1, 3, -1, 1, -1] : [0, -1, 3, 2, -1, 1, 3, -1],
      0.5,
      0.9,
      0.20
    );

    // Acoustic guitar & warm strings
    if (!isIntro) {
      addBarArp(notes, bar, c.mid, 'guitar', [0, 2, 3, 1, 2, 3, 0, 2], 0.5, 0.72, 0.22);
    }
    if (isA2 || isBridge || bar >= 28) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'strings', isBridge ? 0.16 : 0.12, 4.15);
    }

    // Upright bass walking groove
    if (isIntro) {
      if (bar >= 2) addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.30, 'bass');
    } else if (isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'lyrical', 0.36, 'bass');
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'bossa', 0.38, 'bass');
    }

    // Percussion
    if (isIntro) {
      perc.push({ beat: b + 1, kind: 'ride', vel: 0.11 });
      perc.push({ beat: b + 3, kind: 'shaker', vel: 0.11 });
      if (bar === 3) perc.push({ beat: b + 3.5, kind: 'rim', vel: 0.18 });
    } else if (isBridge) {
      addOsmsGroove(perc, bar, 'gentle_shimmer', 0.96, bar === 27, bar === 20, c.bass);
      perc.push({ beat: b, kind: 'kick', vel: 0.20 });
      perc.push({ beat: b + 2, kind: 'rim', vel: 0.18 });
    } else {
      addOsmsGroove(
        perc,
        bar,
        'bossa_cafe',
        bar >= 28 ? 0.96 : 0.88,
        bar === 11 || bar === 19 || bar === 31,
        bar === 4 || bar === 12 || bar === 28,
        c.bass
      );
    }
  }

  // Intro cozy Harmonica welcome (Bars 1–3)
  addPhrase(
    notes,
    4,
    'harmonica',
    [
      [null, 2], [74, 0.5, 0.36], [77, 0.5, 0.38], [82, 1.0, 0.42],
      [79, 1.5, 0.40], [77, 0.5, 0.36], [74, 2.0, 0.38],
      [75, 1.0, 0.38], [77, 1.0, 0.40], [79, 1.0, 0.42], [77, 1.0, 0.38]
    ],
    0.40
  );

  // Section A — Warm Accordion Fellowship Melody (Bars 4–11)
  addPhrase(
    notes,
    16,
    'accordion',
    [
      [74, 1.0, 0.44], [77, 0.5, 0.42], [82, 1.5, 0.48], [81, 1.0, 0.44],
      [77, 1.5, 0.44], [74, 0.5, 0.40], [72, 2.0, 0.42],
      [74, 1.0, 0.44], [77, 0.5, 0.42], [79, 1.5, 0.46], [77, 1.0, 0.44],
      [74, 2.5, 0.44], [null, 1.5],
      [75, 1.0, 0.44], [79, 0.5, 0.44], [82, 1.5, 0.48], [79, 1.0, 0.44],
      [77, 1.5, 0.44], [74, 0.5, 0.40], [70, 2.0, 0.42],
      [72, 1.0, 0.42], [74, 0.5, 0.42], [75, 0.5, 0.44], [79, 1.0, 0.46], [75, 1.0, 0.44],
      [77, 2.5, 0.46], [null, 1.5]
    ],
    0.44
  );

  // Section A' — Celebratory Solo Violin + Flute Duet (Bars 12–19)
  const toastLead: PhraseStep[] = [
    [82, 1.0, 0.48], [81, 0.5, 0.44], [77, 1.5, 0.46], [74, 1.0, 0.42],
    [81, 1.5, 0.46], [79, 0.5, 0.44], [77, 2.0, 0.44],
    [79, 1.0, 0.46], [82, 0.5, 0.48], [86, 1.5, 0.52], [82, 1.0, 0.46],
    [81, 1.5, 0.46], [77, 0.5, 0.42], [74, 2.0, 0.44],
    [79, 1.0, 0.46], [82, 0.5, 0.48], [87, 1.5, 0.52], [86, 1.0, 0.48],
    [81, 1.5, 0.48], [79, 0.5, 0.44], [77, 2.0, 0.46],
    [79, 1.5, 0.48], [82, 1.0, 0.50], [84, 1.5, 0.50],
    [81, 2.5, 0.48], [null, 1.5]
  ];
  addPhrase(notes, 48, 'violin', toastLead, 0.47);
  addPhrase(notes, 48, 'flute', toastLead.map(([m, d, v]) => [m, d, (v ?? 0.44) * 0.72]), 0.35);

  addHarpGliss(notes, 78.5, [65, 67, 69, 70, 72, 74, 77, 82], 0.28, 0.14, 1.7);

  // Section B — Noble French Horn + Cello Raised Banners Bridge (Bars 20–27)
  addPhrase(
    notes,
    80,
    'horn',
    [
      [70, 1.5, 0.44], [74, 0.5, 0.42], [75, 2.0, 0.46],
      [75, 1.5, 0.46], [73, 0.5, 0.42], [70, 2.0, 0.44], // Gb over Ebm6 cozy warmth!
      [74, 1.5, 0.46], [70, 0.5, 0.42], [65, 2.0, 0.44],
      [67, 1.5, 0.44], [70, 0.5, 0.44], [74, 2.0, 0.46],
      [72, 1.5, 0.46], [74, 0.5, 0.44], [75, 2.0, 0.48],
      [74, 1.5, 0.46], [72, 0.5, 0.42], [69, 2.0, 0.44],
      [75, 1.5, 0.48], [77, 1.0, 0.50], [79, 1.5, 0.50],
      [77, 2.5, 0.50], [72, 1.5, 0.44]
    ],
    0.46
  );

  // Section A'' — Everlasting Guild Reprise (Bars 28–31)
  addPhrase(
    notes,
    112,
    'violin',
    [
      [82, 1.0, 0.48], [77, 0.5, 0.44], [74, 1.5, 0.46], [77, 1.0, 0.46],
      [79, 1.5, 0.48], [82, 1.0, 0.50], [79, 1.5, 0.46],
      [82, 1.0, 0.50], [84, 0.5, 0.48], [86, 1.5, 0.52], [82, 1.0, 0.48],
      [81, 2.0, 0.48], [77, 1.0, 0.44], [81, 1.0, 0.46]
    ],
    0.48
  );

  return {
    id: 'guild_sanctuary',
    title: 'Banner & Hearth',
    vibe: 'Warm private Guild Hall — Rhodes, accordion, vibraphone, solo violin & noble fellowship horn',
    bpm: 108,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'cozy',
    reverbMix: 0.36,
    delayMix: 0.14,
    delayBeats: 0.75,
    swing: 0.05,
    sections: [
      { name: 'Intro — Guild Fireplace', startBeat: 0 },
      { name: 'A — Fellowship Hearth', startBeat: 16 },
      { name: "A' — Guild Toast", startBeat: 48 },
      { name: 'B — Raised Banners', startBeat: 80 },
      { name: "A'' — Everlasting Guild", startBeat: 112 }
    ],
    notes,
    perc
  };
}
