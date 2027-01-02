/**
 * Flagship Era 3 (Ashen Borderlands) & 8-Player Guild Raid OSMS-inspired
 * multi-movement compositions for Lutik (Tracks 25–28).
 *
 * - `ashwatch_camp`   ("Hearth of the Ashwatch")      — Era 3 Safe Hub (104 BPM, E Major, Cozy Acoustic Folk)
 * - `cinder_springs`  ("Steam & Amber")               — Era 3 Hot-Spring Plains (98 BPM, A Dorian, Bossa Nu-Jazz)
 * - `foundry_viaduct` ("Brass & Basalt")              — Era 3 Magma Viaduct & Trenches (120 BPM, F# Minor, Clockwork Forge)
 * - `ashen_raid`      ("Throne of the Ember Sovereign") — Flagship 8-Player Guild Raid (134 BPM, D Minor, Symphonic Metal Baroque)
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
  type ChordBar,
  type PhraseStep
} from './musicTracksOsms.js';

// ============================================================================
// 25. ASHWATCH VANGUARD CAMP — "Hearth of the Ashwatch" (E Major • 104 BPM • 32 Bars)
// Inspired by OSMS *Perion / Leafre / Nautilus* warm acoustic frontier sanctuary!
// ============================================================================
export function buildOsmsAshwatchCampTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): E -> C#m7 -> Aadd9 -> B7sus4
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 },
    { bass: 37, mid: [49, 52, 56, 59], walk: 40 },
    { bass: 45, mid: [52, 57, 59, 61], walk: 44 },
    { bass: 47, mid: [54, 57, 59, 64], walk: 42 },

    // A — Campfire Hearth (Bars 4–11)
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 },
    { bass: 39, mid: [51, 54, 59, 63], walk: 37 },
    { bass: 37, mid: [49, 52, 56, 59], walk: 40 },
    { bass: 44, mid: [51, 56, 59, 63], walk: 42 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 44 },
    { bass: 44, mid: [52, 56, 59, 64], walk: 42 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 45 },
    { bass: 47, mid: [54, 57, 59, 63], walk: 42 },

    // A' — Watchtower Harmony (Bars 12–19)
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 },
    { bass: 39, mid: [51, 54, 59, 63], walk: 37 },
    { bass: 37, mid: [49, 52, 56, 59], walk: 40 },
    { bass: 44, mid: [51, 56, 59, 63], walk: 42 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 44 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 45, mid: [52, 57, 59, 61], walk: 47 },
    { bass: 47, mid: [54, 57, 59, 63], walk: 45 },

    // B — Ember Twilight Bridge (Bars 20–27): Amaj7 -> Am6 (plagal nostalgia!) -> E/G# -> C#m7 | F#m7 -> G#m7 -> Cmaj7 (bVI!) -> B7
    { bass: 45, mid: [52, 56, 57, 61], walk: 45 },
    { bass: 45, mid: [52, 54, 57, 60], walk: 44 },
    { bass: 44, mid: [52, 56, 59, 64], walk: 40 },
    { bass: 37, mid: [49, 52, 56, 59], walk: 40 },
    { bass: 42, mid: [52, 54, 57, 61], walk: 44 },
    { bass: 44, mid: [51, 54, 56, 59], walk: 47 },
    { bass: 36, mid: [48, 52, 55, 59], walk: 43 },
    { bass: 47, mid: [54, 57, 59, 63], walk: 42 },

    // A'' — Vanguard Resolve (Bars 28–31)
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 },
    { bass: 37, mid: [49, 52, 56, 59], walk: 40 },
    { bass: 45, mid: [52, 56, 57, 61], walk: 47 },
    { bass: 47, mid: [54, 57, 59, 63], walk: 42 }
  ];

  const fingerpickPat = [0, 2, 3, 1, 2, 3, 1, 2];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isSecondA = bar >= 12 && bar < 20;
    const isOutro = bar >= 28;

    // Warm acoustic steel-guitar fingerpicking bed throughout
    addBarArp(notes, bar, c.mid, 'steel_guitar', fingerpickPat, 0.5, 0.88, isIntro ? 0.28 : 0.30);

    // Rhodes electric piano mellow campfire voicings
    addRolledChord(notes, b, c.mid, 'epiano', isIntro ? 0.20 : 0.23, 2.2, 0.045);
    if (!isIntro) {
      addRolledChord(notes, b + 2.5, c.mid.slice(1), 'epiano', 0.16, 1.35, 0.035);
    }

    // Bass foundation
    if (isIntro) {
      if (bar >= 2) {
        addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.28, 'ebass');
      }
    } else if (isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'lyrical', 0.36, 'ebass');
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'pop_bounce', 0.38, 'ebass');
    }

    // Lush strings swell in A', Bridge & Outro
    if (isSecondA || isBridge || isOutro) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'strings', isBridge ? 0.17 : 0.13, 4.2);
    }

    // Delicate music-box campfire embers in Intro & Bridge
    if (isIntro || isBridge) {
      addBarArp(notes, bar, c.mid.map((m) => m + 24), 'musicbox', [0, -1, 2, -1, 3, -1, 1, -1], 0.5, 0.95, 0.16);
    }

    // Drums & percussion
    if (isIntro) {
      if (bar === 3) {
        perc.push({ beat: b + 2.5, kind: 'rim', vel: 0.14 });
        perc.push({ beat: b + 3.0, kind: 'shaker', vel: 0.15 });
        perc.push({ beat: b + 3.5, kind: 'tamb', vel: 0.18 });
      } else {
        perc.push({ beat: b + 1, kind: 'shaker', vel: 0.09 });
        perc.push({ beat: b + 3, kind: 'shaker', vel: 0.09 });
      }
    } else if (isBridge) {
      addOsmsGroove(perc, bar, 'gentle_shimmer', 0.95, bar === 27, bar === 20, c.bass);
      perc.push({ beat: b, kind: 'kick', vel: 0.18 });
      perc.push({ beat: b + 2, kind: 'rim', vel: 0.17 });
    } else {
      addOsmsGroove(
        perc,
        bar,
        'coastal_breeze',
        isOutro ? 0.98 : 0.88,
        bar === 11 || bar === 19 || bar === 31,
        bar === 4 || bar === 12 || bar === 28,
        c.bass
      );
    }
  }

  // Intro harmonica lantern call (Bars 1–3)
  const introCall: PhraseStep[] = [
    [null, 2], [71, 0.5, 0.34], [73, 0.5, 0.36], [76, 1.0, 0.42],
    [73, 1.5, 0.38], [71, 0.5, 0.35], [68, 2.0, 0.36],
    [69, 1.5, 0.38], [71, 1.0, 0.40], [73, 0.5, 0.38], [71, 1.0, 0.36]
  ];
  addPhrase(notes, 4, 'harmonica', introCall, 0.38);

  // Section A — Warm Folk Harmonica Melody (Bars 4–11)
  const themeA: PhraseStep[] = [
    // Bars 4–7
    [76, 1.0, 0.44], [75, 0.5, 0.40], [76, 0.5, 0.42], [71, 1.5, 0.44], [68, 0.5, 0.38],
    [71, 1.5, 0.42], [75, 1.0, 0.45], [76, 1.5, 0.44],
    [73, 1.0, 0.42], [71, 0.5, 0.40], [73, 0.5, 0.42], [76, 1.0, 0.46], [80, 1.0, 0.48],
    [78, 1.5, 0.45], [76, 0.5, 0.40], [75, 2.0, 0.42],
    // Bars 8–11
    [73, 1.0, 0.44], [76, 0.5, 0.42], [81, 1.5, 0.48], [80, 1.0, 0.44],
    [76, 1.5, 0.43], [73, 0.5, 0.39], [71, 2.0, 0.42],
    [73, 1.0, 0.43], [75, 0.5, 0.41], [76, 0.5, 0.43], [78, 1.0, 0.46], [76, 1.0, 0.44],
    [75, 2.5, 0.45], [null, 0.5], [71, 0.5, 0.38], [73, 0.5, 0.40]
  ];
  addPhrase(notes, 16, 'harmonica', themeA, 0.43);

  // Section A' — Bright Flute Lead + Expressive Solo Cello Countermelody (Bars 12–19)
  const themeA2Flute: PhraseStep[] = [
    [76, 1.0, 0.46], [80, 0.5, 0.44], [83, 1.5, 0.50], [80, 1.0, 0.44],
    [78, 1.5, 0.44], [75, 0.5, 0.40], [71, 2.0, 0.42],
    [73, 1.0, 0.44], [76, 0.5, 0.42], [80, 1.0, 0.46], [85, 1.5, 0.50],
    [83, 1.5, 0.46], [80, 0.5, 0.42], [78, 2.0, 0.44],
    [81, 1.0, 0.48], [80, 0.5, 0.44], [76, 1.0, 0.44], [73, 1.5, 0.44],
    [76, 1.0, 0.44], [78, 1.0, 0.46], [80, 2.0, 0.46],
    [81, 1.5, 0.48], [83, 1.0, 0.48], [80, 1.5, 0.45],
    [78, 2.5, 0.44], [null, 1.5]
  ];
  addPhrase(notes, 48, 'flute', themeA2Flute, 0.45);

  const celloCounter: PhraseStep[] = [
    [null, 2], [56, 2.0, 0.36],
    [59, 2.0, 0.38], [54, 2.0, 0.34],
    [52, 2.0, 0.36], [56, 2.0, 0.38],
    [59, 2.0, 0.38], [63, 2.0, 0.36],
    [61, 2.0, 0.38], [57, 2.0, 0.36],
    [54, 2.0, 0.36], [56, 2.0, 0.38],
    [57, 2.0, 0.40], [59, 2.0, 0.40],
    [63, 3.0, 0.40], [null, 1.0]
  ];
  addPhrase(notes, 48, 'cello', celloCounter, 0.38);

  // Lush Harp glissando into Bridge at Bar 19
  addHarpGliss(notes, 78.5, [59, 63, 66, 68, 71, 75, 78, 83], 0.30, 0.14, 1.7);

  // Section B — Emotional Solo Violin & Cello Twilight Bridge (Bars 20–27)
  const bridgeViolin: PhraseStep[] = [
    [81, 1.5, 0.48], [80, 0.5, 0.44], [76, 1.0, 0.45], [73, 1.0, 0.42],
    [81, 1.5, 0.48], [79, 0.5, 0.44], [76, 2.0, 0.45], // F#/G-natural modal sigh over Am6!
    [80, 1.5, 0.46], [76, 0.5, 0.42], [71, 2.0, 0.42],
    [73, 1.0, 0.42], [76, 1.0, 0.44], [80, 2.0, 0.46],
    [78, 1.5, 0.46], [76, 0.5, 0.42], [73, 1.0, 0.42], [78, 1.0, 0.45],
    [80, 1.5, 0.46], [78, 0.5, 0.42], [75, 2.0, 0.44],
    [79, 1.5, 0.50], [83, 1.0, 0.52], [84, 1.5, 0.50], // Luminous Cmaj7 (bVI) lift!
    [83, 2.5, 0.48], [80, 0.5, 0.42], [78, 1.0, 0.44]
  ];
  addPhrase(notes, 80, 'violin', bridgeViolin, 0.46);

  const bridgeCello: PhraseStep[] = [
    [61, 2.0, 0.36], [57, 2.0, 0.36],
    [60, 2.0, 0.38], [57, 2.0, 0.36],
    [59, 2.0, 0.36], [56, 2.0, 0.34],
    [52, 2.0, 0.36], [56, 2.0, 0.36],
    [54, 2.0, 0.36], [57, 2.0, 0.36],
    [56, 2.0, 0.38], [59, 2.0, 0.38],
    [60, 2.0, 0.40], [64, 2.0, 0.42],
    [63, 3.0, 0.42], [59, 1.0, 0.36]
  ];
  addPhrase(notes, 80, 'cello', bridgeCello, 0.38);

  // Section A'' — Warm Hearth Reprise (Bars 28–31)
  const outroHook: PhraseStep[] = [
    [76, 1.0, 0.46], [80, 0.5, 0.44], [83, 1.5, 0.50], [80, 1.0, 0.45],
    [85, 1.0, 0.48], [83, 0.5, 0.44], [80, 0.5, 0.42], [76, 2.0, 0.44],
    [81, 1.0, 0.48], [80, 0.5, 0.44], [76, 1.0, 0.45], [73, 1.5, 0.44],
    [75, 2.0, 0.45], [71, 1.0, 0.40], [75, 1.0, 0.42]
  ];
  addPhrase(notes, 112, 'harmonica', outroHook, 0.45);
  addPhrase(notes, 112, 'flute', outroHook.map(([m, d, v]) => [m, d, (v ?? 0.4) * 0.78]), 0.35);

  return {
    id: 'ashwatch_camp',
    title: 'Hearth of the Ashwatch',
    vibe: 'Warm Era 3 frontier camp — acoustic steel guitar, campfire harmonica, singing cello & Rhodes',
    bpm: 104,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'cozy',
    reverbMix: 0.36,
    delayMix: 0.16,
    delayBeats: 0.75,
    swing: 0.04,
    sections: [
      { name: 'Intro — Lanterns at Dusk', startBeat: 0 },
      { name: 'A — Campfire Hearth', startBeat: 16 },
      { name: "A' — Watchtower Duet", startBeat: 48 },
      { name: 'B — Ember Twilight Bridge', startBeat: 80 },
      { name: "A'' — Vanguard Resolve", startBeat: 112 }
    ],
    notes,
    perc
  };
}

// ============================================================================
// 26. CINDER FLATS HOT SPRINGS — "Steam & Amber" (A Dorian • 98 BPM • 32 Bars)
// Dreamy OSMS *Sleepywood / Ellinia / Florina* nu-jazz mineral-spring chill!
// ============================================================================
export function buildOsmsCinderSpringsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Am9 -> D13 -> Fmaj7 -> E7sus4
    { bass: 45, mid: [55, 57, 60, 64], walk: 43 },
    { bass: 38, mid: [54, 57, 60, 64], walk: 40 },
    { bass: 41, mid: [52, 57, 60, 64], walk: 40 },
    { bass: 40, mid: [52, 57, 59, 64], walk: 43 },

    // A — Mineral Mist (Bars 4–11)
    { bass: 45, mid: [55, 57, 60, 64], walk: 43 },
    { bass: 38, mid: [54, 57, 60, 64], walk: 43 },
    { bass: 43, mid: [54, 59, 62, 67], walk: 40 },
    { bass: 36, mid: [52, 55, 59, 64], walk: 41 },
    { bass: 41, mid: [52, 57, 60, 64], walk: 43 },
    { bass: 47, mid: [53, 57, 59, 62], walk: 45 },
    { bass: 40, mid: [52, 56, 59, 62], walk: 43 },
    { bass: 45, mid: [55, 57, 60, 64], walk: 43 },

    // A' — Amber Cascades (Bars 12–19)
    { bass: 45, mid: [55, 57, 60, 64], walk: 43 },
    { bass: 38, mid: [54, 57, 60, 64], walk: 43 },
    { bass: 43, mid: [54, 59, 62, 67], walk: 40 },
    { bass: 36, mid: [52, 55, 59, 64], walk: 41 },
    { bass: 41, mid: [52, 57, 60, 64], walk: 40 },
    { bass: 38, mid: [53, 57, 60, 64], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 62], walk: 45 },
    { bass: 45, mid: [55, 57, 60, 64], walk: 41 },

    // B — Thermal Sanctuary Bridge (Bars 20–27): Fmaj7#11 -> Em7 -> Dm9 -> Cmaj7 | Bbmaj7 -> Am9 -> D9 -> E7sus4
    { bass: 41, mid: [52, 57, 60, 64], walk: 40 },
    { bass: 40, mid: [50, 55, 59, 64], walk: 38 },
    { bass: 38, mid: [52, 57, 60, 65], walk: 36 },
    { bass: 36, mid: [52, 55, 59, 64], walk: 34 },
    { bass: 34, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 45, mid: [55, 57, 60, 64], walk: 38 },
    { bass: 38, mid: [54, 57, 60, 64], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 43 },

    // C — Driftwood Return (Bars 28–31)
    { bass: 45, mid: [55, 57, 60, 64], walk: 43 },
    { bass: 38, mid: [54, 57, 60, 64], walk: 41 },
    { bass: 41, mid: [52, 57, 60, 64], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 62], walk: 43 }
  ];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isA2 = bar >= 12 && bar < 20;

    // Liquid Rhodes electric piano jazz comping
    addRolledChord(notes, b, c.mid, 'epiano', isIntro ? 0.25 : 0.28, 2.3, 0.048);
    addRolledChord(notes, b + 2.5, c.mid, 'epiano', isIntro ? 0.17 : 0.20, 1.35, 0.04);

    // Sparkling Vibraphone mineral ripples
    addBarArp(
      notes,
      bar,
      c.mid.map((m) => m + 12),
      'vibes',
      isIntro ? [0, -1, 2, 3, -1, 1, -1, 2] : [0, -1, 3, -1, 2, -1, 3, 1],
      0.5,
      0.95,
      isIntro ? 0.26 : 0.22
    );

    // Nylon guitar bossa arpeggio in A' & Outro
    if (isA2 || bar >= 28) {
      addBarArp(notes, bar, c.mid, 'guitar', [0, 1, 2, 3, 2, 1, 3, 2], 0.5, 0.72, 0.22);
    }

    // Ethereal fantasia steam pad in A' & Bridge
    if (isA2 || isBridge) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'fantasia', isBridge ? 0.16 : 0.12, 4.2);
    }

    // Waterbell hot-spring droplets in Intro & Bridge
    if (isIntro || isBridge) {
      notes.push({ beat: b + 1.5, midi: c.mid[3] + 24, dur: 1.4, vel: 0.18, inst: 'waterbell' });
      if (bar % 2 === 1) {
        notes.push({ beat: b + 3.5, midi: c.mid[2] + 24, dur: 1.2, vel: 0.15, inst: 'waterbell' });
      }
    }

    // Warm fingered electric bass bossa pulse
    if (isIntro) {
      if (bar >= 2) addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.28, 'ebass');
    } else if (isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'lyrical', 0.35, 'ebass');
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'bossa', 0.38, 'ebass');
    }

    // Bossa-cafe & gentle shimmer percussion
    if (isIntro) {
      perc.push({ beat: b + 1, kind: 'ride', vel: 0.10 });
      perc.push({ beat: b + 3, kind: 'shaker', vel: 0.10 });
      if (bar === 3) perc.push({ beat: b + 3.5, kind: 'chime', midi: 81, vel: 0.22 });
    } else if (isBridge) {
      addOsmsGroove(perc, bar, 'gentle_shimmer', 1.0, bar === 27, bar === 20, c.bass);
      perc.push({ beat: b, kind: 'kick', vel: 0.18 });
      perc.push({ beat: b + 2.5, kind: 'rim', vel: 0.16 });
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

  // Section A — Breathy Pan Flute Mineral-Spring Theme (Bars 4–11)
  const panThemeA: PhraseStep[] = [
    [76, 1.5, 0.44], [79, 0.5, 0.42], [81, 1.5, 0.48], [76, 0.5, 0.40],
    [78, 1.5, 0.46], [76, 0.5, 0.42], [74, 2.0, 0.42], // F# Dorian glow!
    [74, 1.0, 0.42], [76, 0.5, 0.42], [79, 1.5, 0.46], [74, 1.0, 0.42],
    [76, 2.5, 0.46], [null, 1.5],
    [72, 1.0, 0.42], [76, 0.5, 0.44], [81, 1.5, 0.48], [79, 1.0, 0.44],
    [77, 1.5, 0.44], [74, 0.5, 0.40], [71, 2.0, 0.42],
    [74, 1.0, 0.42], [76, 1.0, 0.44], [79, 1.0, 0.46], [76, 1.0, 0.42],
    [81, 2.5, 0.46], [null, 1.5]
  ];
  addPhrase(notes, 16, 'panflute', panThemeA, 0.44);

  // Section A' — Soaring Pan Flute + Warm Cello Countermelody (Bars 12–19)
  const panThemeA2: PhraseStep[] = [
    [81, 1.5, 0.48], [83, 0.5, 0.44], [84, 1.5, 0.50], [81, 0.5, 0.44],
    [78, 1.5, 0.46], [81, 0.5, 0.44], [79, 2.0, 0.44],
    [79, 1.0, 0.44], [83, 0.5, 0.46], [86, 1.5, 0.50], [83, 1.0, 0.45],
    [84, 2.5, 0.48], [null, 1.5],
    [81, 1.0, 0.46], [79, 0.5, 0.44], [76, 1.5, 0.44], [72, 1.0, 0.40],
    [74, 1.5, 0.44], [76, 0.5, 0.42], [79, 2.0, 0.45],
    [76, 1.5, 0.44], [74, 0.5, 0.40], [71, 2.0, 0.42],
    [69, 2.5, 0.44], [null, 1.5]
  ];
  addPhrase(notes, 48, 'panflute', panThemeA2, 0.45);

  const springsCello: PhraseStep[] = [
    [57, 2.0, 0.34], [60, 2.0, 0.36],
    [57, 2.0, 0.34], [54, 2.0, 0.34],
    [55, 2.0, 0.34], [59, 2.0, 0.36],
    [60, 2.0, 0.38], [55, 2.0, 0.34],
    [57, 2.0, 0.36], [60, 2.0, 0.38],
    [57, 2.0, 0.36], [53, 2.0, 0.34],
    [52, 2.0, 0.36], [56, 2.0, 0.36],
    [57, 3.0, 0.38], [null, 1.0]
  ];
  addPhrase(notes, 48, 'cello', springsCello, 0.36);

  // Shimmering Harp Glissando into Bridge at Bar 19
  addHarpGliss(notes, 78.5, [57, 60, 64, 67, 69, 72, 76, 81], 0.28, 0.14, 1.8);

  // Section B — Luminous Concert Flute Sanctuary Bridge (Bars 20–27)
  const bridgeFlute: PhraseStep[] = [
    [81, 1.5, 0.46], [83, 0.5, 0.44], [84, 1.0, 0.48], [88, 1.0, 0.50],
    [86, 1.5, 0.46], [83, 0.5, 0.42], [79, 2.0, 0.44],
    [81, 1.5, 0.46], [79, 0.5, 0.42], [76, 1.0, 0.44], [74, 1.0, 0.42],
    [76, 2.5, 0.46], [null, 1.5],
    [82, 1.5, 0.48], [81, 0.5, 0.44], [77, 1.0, 0.44], [74, 1.0, 0.42], // Bbmaj7 dreamy modal lift!
    [76, 1.5, 0.44], [79, 0.5, 0.44], [81, 2.0, 0.46],
    [78, 1.5, 0.46], [81, 1.0, 0.48], [86, 1.5, 0.50],
    [83, 2.5, 0.48], [79, 0.5, 0.42], [76, 1.0, 0.42]
  ];
  addPhrase(notes, 80, 'flute', bridgeFlute, 0.46);

  // Section C — Driftwood Return (Bars 28–31)
  const springsOutro: PhraseStep[] = [
    [76, 1.5, 0.46], [79, 0.5, 0.44], [81, 1.5, 0.48], [76, 0.5, 0.42],
    [78, 1.5, 0.46], [76, 0.5, 0.42], [74, 2.0, 0.44],
    [76, 1.0, 0.44], [79, 0.5, 0.44], [81, 1.5, 0.48], [76, 1.0, 0.42],
    [74, 1.5, 0.42], [71, 1.0, 0.40], [74, 1.5, 0.42]
  ];
  addPhrase(notes, 112, 'panflute', springsOutro, 0.45);

  return {
    id: 'cinder_springs',
    title: 'Steam & Amber',
    vibe: 'Dreamy Era 3 thermal-spring nu-jazz — Rhodes, vibraphone, pan flute & bossa chill',
    bpm: 98,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'cozy',
    reverbMix: 0.44,
    delayMix: 0.24,
    delayBeats: 0.75,
    swing: 0.055,
    sections: [
      { name: 'Intro — Thermal Mist', startBeat: 0 },
      { name: 'A — Mineral Springs', startBeat: 16 },
      { name: "A' — Amber Cascades", startBeat: 48 },
      { name: 'B — Steam Sanctuary', startBeat: 80 },
      { name: 'C — Driftwood Return', startBeat: 112 }
    ],
    notes,
    perc
  };
}

// ============================================================================
// 27. FOUNDRY VIADUCT & SLAG TRENCHES — "Brass & Basalt" (F# Minor • 120 BPM • 32 Bars)
// Kinetic OSMS *Ludibrium / Magatia* industrial clockwork + volcanic forge energy!
// ============================================================================
export function buildOsmsFoundryViaductTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): F#m -> Dmaj7 -> Bm7 -> C#7
    { bass: 42, mid: [54, 57, 61, 66], walk: 45 },
    { bass: 38, mid: [54, 57, 61, 62], walk: 40 },
    { bass: 35, mid: [50, 54, 57, 59], walk: 37 },
    { bass: 37, mid: [53, 56, 59, 61], walk: 44 },

    // A — Piston Viaduct (Bars 4–11)
    { bass: 42, mid: [54, 57, 61, 66], walk: 44 },
    { bass: 44, mid: [52, 56, 59, 64], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 44 },
    { bass: 44, mid: [53, 56, 59, 61], walk: 42 },
    { bass: 38, mid: [54, 57, 61, 62], walk: 37 },
    { bass: 37, mid: [52, 56, 59, 61], walk: 35 },
    { bass: 35, mid: [50, 54, 57, 59], walk: 37 },
    { bass: 37, mid: [53, 56, 59, 61], walk: 40 },

    // A' — Smelter Choir (Bars 12–19)
    { bass: 42, mid: [54, 57, 61, 66], walk: 44 },
    { bass: 44, mid: [52, 56, 59, 64], walk: 45 },
    { bass: 45, mid: [52, 57, 61, 64], walk: 44 },
    { bass: 44, mid: [53, 56, 59, 61], walk: 42 },
    { bass: 38, mid: [54, 57, 61, 62], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 42 },
    { bass: 35, mid: [50, 54, 57, 59], walk: 37 },
    { bass: 37, mid: [53, 56, 59, 61], walk: 38 },

    // B — Magma Overpass (Bars 20–27): Symphonic-rock surge!
    { bass: 38, mid: [54, 57, 61, 62], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 42 },
    { bass: 42, mid: [54, 57, 61, 66], walk: 44 },
    { bass: 37, mid: [52, 56, 59, 61], walk: 35 },
    { bass: 35, mid: [50, 54, 57, 59], walk: 38 },
    { bass: 38, mid: [54, 57, 62, 66], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 37 },
    { bass: 37, mid: [53, 56, 59, 61], walk: 40 },

    // A'' — Foundry Drive (Bars 28–31)
    { bass: 42, mid: [54, 57, 61, 66], walk: 45 },
    { bass: 38, mid: [54, 57, 61, 62], walk: 40 },
    { bass: 40, mid: [52, 56, 59, 64], walk: 37 },
    { bass: 37, mid: [53, 56, 59, 61], walk: 40 }
  ];

  const gearArp = [0, 2, 1, 3, 2, 0, 3, 1];

  for (let bar = 0; bar < 32; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isOutro = bar >= 28;

    // Kinetic marimba & harpsichord foundry gears
    addBarArp(notes, bar, c.mid, 'marimba', gearArp, 0.5, 0.44, isBridge ? 0.24 : 0.30);
    if (isIntro || bar >= 12) {
      addBarArp(notes, bar, c.mid.map((m) => m + 12), 'harpsichord', [0, -1, 1, 2, 3, -1, 2, 1], 0.5, 0.46, 0.22);
    }

    // Driving bass
    if (isIntro) {
      addBarArp(notes, bar, [c.bass + 12, c.bass + 19], 'pizz', [0, -1, 1, 0, 0, -1, 1, 0], 0.5, 0.4, 0.32);
      if (bar >= 2) addElectricBass(notes, bar, c.bass, c.walk, 'pop_bounce', 0.32, 'ebass');
    } else if (isBridge || isOutro) {
      addElectricBass(notes, bar, c.bass, c.walk, 'rock_drive', 0.40, 'ebass');
      addPowerChords(notes, bar, c.bass, isBridge ? 'chug' : 'anthem', 0.24);
    } else {
      addElectricBass(notes, bar, c.bass, c.walk, 'pop_bounce', 0.38, 'ebass');
      addBarArp(notes, bar, [c.bass + 12, c.bass + 19, c.mid[1]], 'pizz', [0, 1, 2, 1, 0, 1, 2, 1], 0.5, 0.36, 0.26);
    }

    // Strings & brass weight
    if (bar >= 12) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'strings', isBridge ? 0.19 : 0.14, 4.15);
    }

    // Rhythmic Foundry Anvil strikes on strong offbeats (signature industrial charm!)
    if (bar % 2 === 0 || isBridge) {
      perc.push({ beat: b + 1.5, kind: 'anvil', vel: isIntro ? 0.22 : 0.20 });
    }
    if (bar === 3 || bar === 11 || bar === 19 || bar === 27) {
      perc.push({ beat: b + 3.5, kind: 'anvil', vel: 0.26 });
    }

    // Percussion groove
    if (isIntro) {
      perc.push({ beat: b, kind: 'wood', midi: 85, vel: 0.22 });
      perc.push({ beat: b + 2, kind: 'wood', midi: 79, vel: 0.20 });
      perc.push({ beat: b + 3, kind: 'rim', vel: 0.18 });
      if (bar === 3) {
        perc.push({ beat: b + 3.25, kind: 'snare', vel: 0.22 });
        perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.26 });
        perc.push({ beat: b + 3.75, kind: 'snare', vel: 0.30 });
      }
    } else if (isBridge) {
      addOsmsGroove(perc, bar, 'symphonic_rock', 0.88, bar === 27, bar === 20, c.bass);
    } else {
      addOsmsGroove(
        perc,
        bar,
        'clockwork',
        isOutro ? 1.0 : 0.92,
        bar === 11 || bar === 19 || bar === 31,
        bar === 4 || bar === 12 || bar === 28,
        c.bass
      );
      if (isOutro) {
        perc.push({ beat: b, kind: 'timpani', midi: c.bass, vel: 0.32 });
      }
    }
  }

  // Section A — Crisp Oboe Mechanical Adventure Lead (Bars 4–11)
  const oboeA: PhraseStep[] = [
    [73, 0.5, 0.44], [74, 0.5, 0.42], [78, 1.0, 0.48], [76, 0.5, 0.42], [73, 0.5, 0.42], [71, 1.0, 0.44],
    [76, 1.0, 0.46], [74, 0.5, 0.42], [73, 0.5, 0.42], [71, 1.5, 0.44], [null, 0.5],
    [73, 0.5, 0.44], [76, 0.5, 0.44], [81, 1.0, 0.50], [80, 0.5, 0.44], [78, 0.5, 0.44], [76, 1.0, 0.44],
    [77, 1.5, 0.46], [76, 0.5, 0.42], [73, 2.0, 0.44], // E# leading-tone spice!
    [74, 1.0, 0.45], [73, 0.5, 0.42], [74, 0.5, 0.42], [78, 1.0, 0.48], [76, 1.0, 0.44],
    [73, 1.0, 0.44], [71, 0.5, 0.40], [73, 0.5, 0.42], [76, 2.0, 0.44],
    [74, 0.5, 0.42], [73, 0.5, 0.42], [71, 1.0, 0.44], [69, 1.0, 0.42], [71, 1.0, 0.44],
    [73, 2.5, 0.46], [null, 1.5]
  ];
  addPhrase(notes, 16, 'oboe', oboeA, 0.45);

  // Section A' — Soaring Violin + Flute Unison/Harmony + Horn Punctuations (Bars 12–19)
  const violinA2: PhraseStep[] = [
    [78, 0.5, 0.48], [80, 0.5, 0.46], [81, 1.0, 0.50], [80, 0.5, 0.46], [78, 0.5, 0.46], [76, 1.0, 0.46],
    [80, 1.0, 0.48], [78, 0.5, 0.44], [76, 0.5, 0.44], [74, 1.5, 0.46], [null, 0.5],
    [81, 0.5, 0.48], [83, 0.5, 0.48], [85, 1.0, 0.52], [83, 0.5, 0.46], [81, 0.5, 0.46], [80, 1.0, 0.48],
    [81, 1.5, 0.50], [80, 0.5, 0.44], [77, 2.0, 0.46],
    [78, 1.0, 0.48], [81, 0.5, 0.46], [86, 1.5, 0.52], [85, 1.0, 0.48],
    [83, 1.0, 0.48], [80, 0.5, 0.44], [76, 1.5, 0.46], [78, 1.0, 0.46],
    [74, 1.0, 0.46], [78, 0.5, 0.46], [81, 1.0, 0.48], [80, 1.5, 0.48],
    [77, 2.5, 0.48], [null, 1.5]
  ];
  addPhrase(notes, 48, 'violin', violinA2, 0.48);
  addPhrase(notes, 48, 'flute', violinA2.map(([m, d, v]) => [m, d, (v ?? 0.42) * 0.72]), 0.34);

  // Section B — Heroic Brass & Violin Magma Overpass Surge (Bars 20–27)
  const bridgeBrass: PhraseStep[] = [
    [66, 1.5, 0.46], [69, 0.5, 0.44], [74, 2.0, 0.50],
    [76, 1.5, 0.48], [74, 0.5, 0.44], [71, 2.0, 0.46],
    [73, 1.5, 0.48], [76, 0.5, 0.46], [78, 2.0, 0.50],
    [76, 1.5, 0.46], [73, 0.5, 0.42], [71, 2.0, 0.44],
    [71, 1.0, 0.46], [73, 1.0, 0.46], [74, 2.0, 0.50],
    [78, 1.5, 0.50], [76, 0.5, 0.46], [74, 2.0, 0.48],
    [76, 1.5, 0.50], [78, 1.0, 0.52], [80, 1.5, 0.52],
    [81, 2.0, 0.52], [77, 2.0, 0.48]
  ];
  addPhrase(notes, 80, 'brass_ens', bridgeBrass, 0.48);

  // Section A'' — Kinetic Finale Reprise (Bars 28–31)
  const finaleLead: PhraseStep[] = [
    [78, 0.5, 0.48], [80, 0.5, 0.46], [81, 1.0, 0.50], [85, 1.0, 0.52], [81, 1.0, 0.48],
    [86, 1.5, 0.52], [85, 0.5, 0.48], [81, 2.0, 0.48],
    [83, 1.0, 0.50], [80, 0.5, 0.46], [76, 1.0, 0.46], [80, 1.5, 0.48],
    [81, 1.5, 0.50], [80, 0.5, 0.46], [77, 2.0, 0.48]
  ];
  addPhrase(notes, 112, 'violin', finaleLead, 0.49);
  addPhrase(notes, 112, 'oboe', finaleLead.map(([m, d, v]) => [m !== null ? m - 12 : null, d, (v ?? 0.44) * 0.85]), 0.39);

  return {
    id: 'foundry_viaduct',
    title: 'Brass & Basalt',
    vibe: 'Kinetic Era 3 magma viaduct — marimba clockwork, foundry anvil, oboe/violin duet & overdrive surge',
    bpm: 120,
    loopBeats: 128,
    introBeats: 16,
    acousticSpace: 'hall',
    reverbMix: 0.40,
    delayMix: 0.18,
    delayBeats: 0.5,
    sections: [
      { name: 'Intro — Basalt Pistons', startBeat: 0 },
      { name: 'A — Viaduct Clockwork', startBeat: 16 },
      { name: "A' — Smelter Duel", startBeat: 48 },
      { name: 'B — Magma Overpass', startBeat: 80 },
      { name: "A'' — Foundry Drive", startBeat: 112 }
    ],
    notes,
    perc
  };
}

// ============================================================================
// 28. ASHEN CITADEL 8-PLAYER GUILD RAID — "Throne of the Ember Sovereign"
// (D Minor • 134 BPM • 36 Bars = 144 Beats • 4-Bar Gothic Pipe Organ Intro!)
// Flagship OSMS *Zakum / Horntail / Pink Bean* symphonic-metal raid anthem!
// ============================================================================
export function buildOsmsAshenRaidTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro — Obsidian Gate Opens (Bars 0–3): Dm -> Bb -> Gm -> A7
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 34, mid: [50, 53, 58, 62], walk: 41 },
    { bass: 43, mid: [50, 55, 58, 62], walk: 46 },
    { bass: 45, mid: [52, 55, 57, 61], walk: 40 },

    // A — Crucible March (Bars 4–11)
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 36, mid: [48, 52, 55, 60], walk: 43 },
    { bass: 34, mid: [46, 50, 53, 58], walk: 41 },
    { bass: 45, mid: [52, 55, 57, 61], walk: 40 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 41, mid: [53, 57, 60, 65], walk: 48 },
    { bass: 43, mid: [50, 55, 58, 62], walk: 46 },
    { bass: 45, mid: [52, 55, 57, 61], walk: 40 },

    // A' — Sovereign Fury (Bars 12–19)
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 36, mid: [48, 52, 55, 60], walk: 43 },
    { bass: 34, mid: [46, 50, 53, 58], walk: 41 },
    { bass: 36, mid: [48, 52, 55, 60], walk: 43 },
    { bass: 43, mid: [50, 55, 58, 62], walk: 46 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 34, mid: [46, 50, 53, 58], walk: 45 },
    { bass: 45, mid: [52, 55, 57, 61], walk: 40 },

    // B — Third Starloom Anchor Cathedral Breakdown (Bars 20–27)
    { bass: 34, mid: [50, 53, 57, 58], walk: 41 },
    { bass: 36, mid: [48, 52, 55, 60], walk: 43 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 36, mid: [48, 52, 57, 60], walk: 43 },
    { bass: 34, mid: [50, 53, 57, 58], walk: 41 },
    { bass: 43, mid: [50, 55, 58, 62], walk: 46 },
    { bass: 45, mid: [50, 52, 57, 62], walk: 45 },
    { bass: 45, mid: [52, 55, 57, 61], walk: 40 },

    // C — Final Phase 8-Player Climax (Bars 28–35)
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 34, mid: [46, 50, 53, 58], walk: 41 },
    { bass: 36, mid: [48, 52, 55, 60], walk: 43 },
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 },
    { bass: 43, mid: [50, 55, 58, 62], walk: 46 },
    { bass: 34, mid: [46, 50, 53, 58], walk: 41 },
    { bass: 36, mid: [48, 52, 55, 60], walk: 45 },
    { bass: 45, mid: [52, 55, 57, 61], walk: 40 }
  ];

  const baroqueArp = [0, 1, 2, 3, 2, 1, 3, 2];

  for (let bar = 0; bar < 36; bar++) {
    const c = chords[bar];
    const b = bar * 4;
    const isIntro = bar < 4;
    const isBridge = bar >= 20 && bar < 28;
    const isClimax = bar >= 28;

    // Gothic Cathedral Pipe Organ in Intro, Bridge & Climax
    if (isIntro || isBridge || isClimax) {
      addRolledChord(notes, b, [c.bass + 12, ...c.mid], 'pipe_organ', isIntro ? 0.28 : isBridge ? 0.24 : 0.22, 3.85, 0.025);
    }

    // Baroque Harpsichord arpeggio engine (iconic *Pink Bean / Horntail* texture!)
    if (!isBridge) {
      addBarArp(notes, bar, c.mid.map((m) => m + 12), 'harpsichord', baroqueArp, 0.5, 0.44, isIntro ? 0.28 : 0.24);
    }

    // Symphonic Metal Overdrive Guitars + Driving Electric Bass
    if (!isIntro && !isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'rock_drive', 0.42, 'ebass');
      addPowerChords(notes, bar, c.bass, isClimax ? 'anthem' : 'chug', isClimax ? 0.30 : 0.27);
    } else if (isBridge) {
      addElectricBass(notes, bar, c.bass, c.walk, 'sustained', 0.34, 'ebass');
    }

    // Monumental Choir & Strings
    addBarPad(notes, bar, c.mid.map((m) => m + 12), 'strings', isBridge ? 0.20 : 0.16, 4.15);
    if (isIntro || isBridge || isClimax || bar >= 12) {
      addBarPad(notes, bar, c.mid.map((m) => m + 12), 'choir', isClimax ? 0.20 : isBridge ? 0.19 : 0.15, 4.15);
    }

    // Percussion
    if (isIntro) {
      perc.push({ beat: b, kind: 'timpani', midi: c.bass, vel: 0.44 });
      if (bar === 0) perc.push({ beat: b, kind: 'cymbal', vel: 0.34 });
      if (bar === 3) {
        perc.push({ beat: b + 2.0, kind: 'timpani', midi: 45, vel: 0.38 });
        perc.push({ beat: b + 2.5, kind: 'timpani', midi: 45, vel: 0.42 });
        perc.push({ beat: b + 3.0, kind: 'snare', vel: 0.34 });
        perc.push({ beat: b + 3.25, kind: 'snare', vel: 0.36 });
        perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.40 });
        perc.push({ beat: b + 3.75, kind: 'timpani', midi: 38, vel: 0.48 });
      }
    } else if (isBridge) {
      // Dramatic half-time cathedral timpani pulse
      perc.push({ beat: b, kind: 'timpani', midi: c.bass, vel: 0.36 });
      perc.push({ beat: b + 2, kind: 'kick', vel: 0.26 });
      perc.push({ beat: b + 2, kind: 'snare', vel: 0.24 });
      if (bar === 20) perc.push({ beat: b, kind: 'cymbal', vel: 0.32 });
      if (bar === 27) {
        perc.push({ beat: b + 2.5, kind: 'timpani', midi: 45, vel: 0.40 });
        perc.push({ beat: b + 3.0, kind: 'snare', vel: 0.36 });
        perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.42 });
        perc.push({ beat: b + 3.75, kind: 'timpani', midi: 38, vel: 0.48 });
      }
    } else {
      addOsmsGroove(
        perc,
        bar,
        'symphonic_rock',
        isClimax ? 1.0 : 0.92,
        bar === 11 || bar === 19 || bar === 35,
        bar === 4 || bar === 12 || bar === 28,
        c.bass
      );
    }
  }

  // Section A — Monumental Brass Section Raid Anthem (Bars 4–11)
  const brassA: PhraseStep[] = [
    [62, 1.0, 0.48], [65, 0.5, 0.46], [69, 1.5, 0.52], [70, 1.0, 0.50],
    [72, 1.5, 0.52], [70, 0.5, 0.46], [67, 2.0, 0.48],
    [65, 1.0, 0.48], [69, 0.5, 0.48], [70, 1.5, 0.52], [69, 1.0, 0.48],
    [69, 1.5, 0.48], [67, 0.5, 0.44], [64, 2.0, 0.48],
    [62, 1.0, 0.48], [69, 0.5, 0.48], [74, 1.5, 0.54], [72, 1.0, 0.50],
    [72, 1.5, 0.52], [69, 0.5, 0.46], [65, 2.0, 0.48],
    [67, 1.0, 0.48], [70, 1.0, 0.50], [74, 1.0, 0.52], [70, 1.0, 0.48],
    [73, 2.5, 0.52], [69, 1.5, 0.46]
  ];
  addPhrase(notes, 16, 'brass_ens', brassA, 0.50);

  // Section A' — Virtuoso Solo Violin Soaring Above the Crucible (Bars 12–19)
  const violinA2: PhraseStep[] = [
    [74, 0.5, 0.50], [76, 0.5, 0.48], [77, 1.0, 0.52], [81, 1.0, 0.54], [79, 0.5, 0.48], [77, 0.5, 0.48],
    [79, 1.0, 0.50], [77, 0.5, 0.46], [76, 0.5, 0.46], [72, 2.0, 0.48],
    [74, 0.5, 0.48], [77, 0.5, 0.48], [82, 1.0, 0.54], [81, 0.5, 0.50], [79, 0.5, 0.48], [77, 1.0, 0.50],
    [79, 1.5, 0.52], [76, 0.5, 0.46], [72, 2.0, 0.48],
    [79, 1.0, 0.50], [82, 0.5, 0.50], [86, 1.5, 0.56], [84, 1.0, 0.52],
    [81, 1.0, 0.52], [79, 0.5, 0.48], [77, 0.5, 0.48], [74, 2.0, 0.50],
    [77, 1.0, 0.50], [79, 1.0, 0.50], [82, 1.0, 0.54], [81, 1.0, 0.52],
    [85, 2.5, 0.54], [81, 1.5, 0.48]
  ];
  addPhrase(notes, 48, 'violin', violinA2, 0.51);

  // Sweeping Harp Glissando into Cathedral Breakdown (Bar 19)
  addHarpGliss(notes, 78.5, [57, 61, 64, 67, 69, 73, 76, 81], 0.34, 0.14, 1.9);

  // Section B — Heart-Wrenching Solo Cello + Violin Anchor Breakdown (Bars 20–27)
  const bridgeCello: PhraseStep[] = [
    [62, 2.0, 0.44], [65, 1.0, 0.44], [69, 1.0, 0.46],
    [67, 2.0, 0.44], [64, 2.0, 0.42],
    [65, 1.5, 0.44], [64, 0.5, 0.40], [62, 2.0, 0.44],
    [60, 2.0, 0.42], [64, 2.0, 0.44],
    [62, 1.5, 0.44], [65, 0.5, 0.42], [70, 2.0, 0.48],
    [67, 1.5, 0.46], [65, 0.5, 0.42], [62, 2.0, 0.44],
    [64, 2.0, 0.46], [67, 2.0, 0.48],
    [69, 2.5, 0.50], [61, 1.5, 0.44]
  ];
  addPhrase(notes, 80, 'cello', bridgeCello, 0.45);

  const bridgeViolinAnswer: PhraseStep[] = [
    [null, 4],
    [null, 2], [76, 1.0, 0.44], [79, 1.0, 0.48],
    [81, 2.0, 0.50], [77, 2.0, 0.46],
    [76, 2.0, 0.46], [72, 2.0, 0.44],
    [74, 1.5, 0.48], [77, 0.5, 0.46], [82, 2.0, 0.52],
    [81, 1.5, 0.50], [79, 0.5, 0.46], [77, 2.0, 0.48],
    [76, 2.0, 0.50], [79, 2.0, 0.52],
    [81, 2.0, 0.54], [85, 2.0, 0.54]
  ];
  addPhrase(notes, 80, 'violin', bridgeViolinAnswer, 0.50);

  // Section C — Final Phase All-Out 8-Player Climax (Bars 28–35)
  const climaxAnthem: PhraseStep[] = [
    [74, 1.0, 0.52], [77, 0.5, 0.50], [81, 1.5, 0.56], [86, 1.0, 0.58],
    [82, 1.5, 0.54], [81, 0.5, 0.50], [77, 2.0, 0.52],
    [79, 1.0, 0.52], [81, 0.5, 0.52], [84, 1.5, 0.56], [79, 1.0, 0.52],
    [81, 2.5, 0.54], [77, 1.5, 0.50],
    [79, 1.0, 0.52], [82, 0.5, 0.52], [86, 1.5, 0.58], [84, 1.0, 0.54],
    [82, 1.0, 0.54], [81, 0.5, 0.50], [79, 0.5, 0.50], [77, 2.0, 0.52],
    [79, 1.0, 0.52], [81, 1.0, 0.54], [84, 1.0, 0.56], [86, 1.0, 0.58],
    [85, 2.5, 0.58], [81, 1.5, 0.52]
  ];
  addPhrase(notes, 112, 'violin', climaxAnthem, 0.54);
  addPhrase(notes, 112, 'brass_ens', climaxAnthem.map(([m, d, v]) => [m !== null ? m - 12 : null, d, (v ?? 0.48) * 0.92]), 0.48);

  return {
    id: 'ashen_raid',
    title: 'Throne of the Ember Sovereign',
    vibe: 'Monumental 8-Player Ashen Citadel Guild Raid — pipe organ, harpsichord, choir, brass & symphonic metal',
    bpm: 134,
    loopBeats: 144,
    introBeats: 16,
    acousticSpace: 'hall',
    reverbMix: 0.44,
    delayMix: 0.16,
    delayBeats: 0.5,
    sections: [
      { name: 'Intro — Obsidian Gate Opens', startBeat: 0 },
      { name: 'A — Crucible March', startBeat: 16 },
      { name: "A' — Sovereign Fury", startBeat: 48 },
      { name: 'B — Third Starloom Anchor', startBeat: 80 },
      { name: 'C — Final Phase Climax', startBeat: 112 }
    ],
    notes,
    perc
  };
}
