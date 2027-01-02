/**
 * Procedural whimsical fantasy OST & zone soundtrack engine for Lutik.
 * Features an iconic 16-bar Login / Character Select anthem ("Dawn Over Valenhold")
 * plus 16 distinct area-themed compositions with rich polyphonic layers
 * (glockenspiel, grand piano, legato strings, singing wooden flute, pizzicato violin,
 * acoustic guitar, walking bass, sparkling waterbells, celesta, desert oud, and
 * soft acoustic percussion) routed through a stereo hall reverb bus with smooth zone crossfading.
 */

import { isBuildingInteriorZone } from '@lutik/shared';
import {
  getSharedAudioContext,
  onSharedAudioRunning,
  onSharedAudioStateChange,
  unlockSharedAudioContext
} from './audioContext.js';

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
  | 'desert'
  | 'frostpeak'
  | 'dungeon'
  | 'sunken_sanctum'
  | 'rift';

export interface MusicTrackMeta {
  id: MusicTrackId;
  title: string;
  vibe: string;
}

type InstrumentKind =
  | 'glock'
  | 'piano'
  | 'strings'
  | 'flute'
  | 'pizz'
  | 'guitar'
  | 'bass'
  | 'waterbell'
  | 'celesta'
  | 'oud';

type PercKind = 'kick' | 'snare' | 'tamb' | 'wood' | 'triangle' | 'goblet' | 'anvil';

interface NoteEvent {
  /** Beat position within the loop (0-indexed quarter notes) */
  beat: number;
  /** MIDI note number (60 = C4) */
  midi: number;
  /** Duration in beats */
  dur: number;
  /** Relative loudness (0..1) */
  vel?: number;
  inst: InstrumentKind;
}

interface PercEvent {
  beat: number;
  kind: PercKind;
  vel?: number;
}

interface TrackComposition extends MusicTrackMeta {
  bpm: number;
  /** Total loop length in beats */
  loopBeats: number;
  /** Wet hall reverb blend (0..0.75) */
  reverbMix: number;
  notes: NoteEvent[];
  perc: PercEvent[];
}

const MUSIC_ENABLED_KEY = 'lutik_music_enabled';
const MUSIC_VOLUME_KEY = 'lutik_music_volume';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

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
    out.push({ beat: startBeat + i * stepBeats, midi, dur, vel, inst });
  }
}

function addBarStrings(
  out: NoteEvent[],
  barIndex: number,
  chordMidis: number[],
  vel = 0.16,
  dur = 4.25
): void {
  const startBeat = barIndex * 4;
  for (const midi of chordMidis) {
    out.push({ beat: startBeat, midi, dur, vel, inst: 'strings' });
  }
}

function addGuitarStrum(
  out: NoteEvent[],
  beat: number,
  chordMidis: number[],
  vel = 0.24,
  dur = 1.1
): void {
  chordMidis.forEach((midi, idx) => {
    out.push({ beat: beat + idx * 0.035, midi, dur, vel: vel * (1 - idx * 0.06), inst: 'guitar' });
  });
}

function addPhrase(
  out: NoteEvent[],
  startBeat: number,
  inst: InstrumentKind,
  phrase: Array<[number | null, number, number?]>,
  defaultVel = 0.44
): void {
  let b = startBeat;
  for (const [midi, dur, vel] of phrase) {
    if (midi !== null) {
      out.push({ beat: b, midi, dur: Math.max(0.22, dur * 0.94), vel: vel ?? defaultVel, inst });
    }
    b += dur;
  }
}

// ============================================================================
// 1. ICONIC LOGIN / CHARACTER SELECT ANTHEM — "Dawn Over Valenhold"
// Inspired by the unforgettable nostalgic sparkle of MapleStory's Title theme:
// Radiant F Major (108 BPM, 16 full bars = 64 beats), sparkling music-box &
// grand piano signature hook -> soaring flute + strings + tambourine chorus!
// ============================================================================
function buildLobbyTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  // 16-bar classic heartwarming progression (F -> C/E -> Dm7 -> Am7 -> Bb -> F/A -> Gm7 -> C7)
  // Section A (Bars 0–7): Nostalgic glistening music-box & grand piano story
  // Section B (Bars 8–15): Triumphant soaring chorus with flute, strings & joyful groove
  const chords: Array<{ bass: number; mid: number[]; walk: number }> = [
    { bass: 41, mid: [53, 57, 60, 65], walk: 45 }, // F
    { bass: 40, mid: [52, 55, 60, 64], walk: 43 }, // C/E
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bb
    { bass: 45, mid: [53, 57, 60, 65], walk: 41 }, // F/A
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 58, 60, 64], walk: 43 }, // C7
    // Section B — Chorus!
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bbmaj7
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 43, mid: [53, 58, 62, 65], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 60, 62, 64], walk: 47 }, // C9
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 } // Csus4 -> resolve to F
  ];

  chords.forEach((ch, bar) => {
    const isChorus = bar >= 8;
    // Rolling warm grand piano accompaniment
    addBarArp(
      notes,
      bar,
      ch.mid,
      'piano',
      isChorus ? [0, 1, 2, 3, 2, 1, 3, 2] : [0, 2, 1, 3, 2, 1, 2, 3],
      0.5,
      1.15,
      isChorus ? 0.34 : 0.3
    );

    // Expressive walking bassline
    notes.push({ beat: bar * 4, midi: ch.bass, dur: 1.8, vel: isChorus ? 0.42 : 0.32, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.bass + 7, dur: 1.1, vel: isChorus ? 0.34 : 0.24, inst: 'bass' });
    notes.push({ beat: bar * 4 + 3, midi: ch.walk, dur: 0.9, vel: isChorus ? 0.34 : 0.24, inst: 'bass' });

    // Bright acoustic guitar strums on beats 2 & 4
    addGuitarStrum(notes, bar * 4 + 1, [ch.mid[0], ch.mid[1], ch.mid[2]], isChorus ? 0.24 : 0.16, 0.85);
    addGuitarStrum(notes, bar * 4 + 3, [ch.mid[1], ch.mid[2], ch.mid[3]], isChorus ? 0.22 : 0.15, 0.85);

    // Sweeping legato strings swell (soft in A, lush & soaring in B!)
    if (bar % 2 === 0 || isChorus) {
      addBarStrings(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], isChorus ? 0.21 : 0.11, 4.3);
    }

    // Light nostalgic MapleStory pulse (gentle triangle sparkle in A, joyful groove in B!)
    if (isChorus) {
      perc.push({ beat: bar * 4, kind: 'kick', vel: 0.28 });
      perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.16 });
      perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.18 });
      perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.18 });
      perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.18 });
      if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.16 });
    } else {
      if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.14 });
      perc.push({ beat: bar * 4 + 2, kind: 'tamb', vel: 0.1 });
    }
  });

  // SECTION A (Bars 0–7): THE UNFORGETTABLE ICONIC RISING GLOCKENSPIEL HOOK!
  addPhrase(
    notes,
    0,
    'glock',
    [
      // Bar 0-1: Iconic sparkling opening call (C5->F5->G5->A5 | C6->A5->G5)
      [72, 0.5], [77, 0.5], [79, 0.5], [81, 1.5], [84, 1],
      [81, 0.75], [79, 0.75], [76, 1.5], [79, 1],
      // Bar 2-3: Sweet tender step down & lift
      [77, 0.5], [79, 0.5], [81, 1], [74, 1], [77, 1],
      [76, 1.5], [72, 1], [74, 0.5], [76, 1],
      // Bar 4-5: Warm climbing answer
      [74, 0.5], [77, 0.5], [82, 1], [81, 1], [79, 1],
      [81, 1.5], [77, 1], [72, 0.5], [77, 1],
      // Bar 6-7: Hopeful cadence into chorus
      [79, 0.75], [81, 0.75], [82, 1], [81, 0.5], [79, 1],
      [79, 2], [76, 1], [79, 1]
    ],
    0.44
  );

  // Sweet MapleStory parallel-third piano echo in Section A
  addPhrase(
    notes,
    0,
    'piano',
    [
      [69, 0.5], [72, 0.5], [74, 0.5], [77, 1.5], [79, 1],
      [76, 0.75], [74, 0.75], [72, 1.5], [null, 1],
      [74, 1], [77, 1], [69, 2],
      [72, 2], [null, 2],
      [70, 1], [74, 1], [77, 2],
      [77, 2], [69, 2],
      [74, 1.5], [77, 1.5], [74, 1],
      [72, 3], [null, 1]
    ],
    0.24
  );

  // SECTION B (Bars 8–15): SOARING SINGING FLUTE + GLOCKENSPIEL CHORUS!
  addPhrase(
    notes,
    32,
    'flute',
    [
      // Bar 8-9: Soaring uplifting theme (Bb -> C)
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [81, 1],
      [79, 1.5], [76, 0.5], [79, 1], [84, 1],
      // Bar 10-11: Emotional sweet descent (Am -> Dm)
      [84, 1], [81, 0.5], [79, 0.5], [76, 1], [79, 1],
      [77, 1.5], [74, 1], [77, 0.5], [81, 1],
      // Bar 12-13: Joyful climax climb to D6! (Gm -> C9)
      [79, 0.75], [81, 0.75], [82, 1], [86, 1.5],
      [84, 1], [82, 0.5], [81, 0.5], [79, 2],
      // Bar 14-15: Warm triumphant homecoming on F + turnaround sparkle
      [81, 1.5], [79, 0.5], [77, 2],
      [79, 1], [81, 1], [79, 1.5], [null, 0.5]
    ],
    0.46
  );

  // Twinkling glockenspiel crown harmony over the chorus!
  addPhrase(
    notes,
    32,
    'glock',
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
    0.32
  );

  return {
    id: 'lobby',
    title: 'Dawn Over Valenhold',
    vibe: 'Iconic sparkling music-box, piano & strings',
    bpm: 108,
    loopBeats: 64,
    reverbMix: 0.48,
    notes,
    perc
  };
}

// ============================================================================
// 2. VALENHOLD HAVEN — "Floral Square of Valenhold"
// MapleStory Henesys ("Floral Life") joyful sunny village bounce! (G Major, 114 BPM, 16 bars)
// ============================================================================
function buildValenholdTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 43, m: [55, 59, 62, 67] }, // G
    { b: 42, m: [54, 57, 62, 66] }, // D/F#
    { b: 40, m: [52, 55, 59, 64] }, // Em
    { b: 47, m: [54, 59, 62, 66] }, // Bm
    { b: 48, m: [55, 60, 64, 67] }, // C
    { b: 43, m: [55, 59, 62, 67] }, // G
    { b: 45, m: [55, 57, 60, 64] }, // Am7
    { b: 50, m: [54, 57, 60, 66] }, // D7
    // B section — Sunny village dance!
    { b: 48, m: [55, 60, 64, 67] }, // C
    { b: 50, m: [54, 57, 62, 66] }, // D
    { b: 47, m: [54, 59, 62, 66] }, // Bm
    { b: 40, m: [52, 55, 59, 64] }, // Em
    { b: 45, m: [55, 57, 60, 64] }, // Am7
    { b: 50, m: [54, 57, 60, 66] }, // D7
    { b: 43, m: [55, 59, 62, 67] }, // G
    { b: 43, m: [55, 59, 62, 69] } // Gadd9
  ];

  chords.forEach((ch, bar) => {
    // Bouncy MapleStory pizzicato + offbeat acoustic piano comping
    addBarArp(notes, bar, ch.m, 'pizz', [0, 2, 1, 3, 2, 3, 1, 2], 0.5, 0.45, 0.34);
    addGuitarStrum(notes, bar * 4 + 0.5, [ch.m[0], ch.m[1], ch.m[2]], 0.18, 0.6);
    addGuitarStrum(notes, bar * 4 + 2.5, [ch.m[1], ch.m[2], ch.m[3]], 0.18, 0.6);

    // Hopping cheerful MapleStory bass
    notes.push({ beat: bar * 4, midi: ch.b, dur: 0.9, vel: 0.38, inst: 'bass' });
    notes.push({ beat: bar * 4 + 1.5, midi: ch.b + 7, dur: 0.6, vel: 0.28, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 12, dur: 0.85, vel: 0.3, inst: 'bass' });
    notes.push({ beat: bar * 4 + 3, midi: ch.b + 7, dur: 0.8, vel: 0.3, inst: 'bass' });

    if (bar >= 8) {
      addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.13, 4.1);
    }

    // Peppy light village beat
    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.25 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', vel: 0.18 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.18 });
    if (bar % 2 === 1) perc.push({ beat: bar * 4 + 3.5, kind: 'triangle', vel: 0.14 });
  });

  // Joyful bouncy flute melody (A + B sections)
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
      [78, 2.5], [null, 1.5],
      // B Section — Jubilant climb!
      [84, 1], [83, 0.5], [81, 0.5], [79, 1], [84, 1],
      [86, 1.5], [81, 1], [78, 1.5],
      [83, 1], [81, 0.5], [79, 0.5], [78, 1], [83, 1],
      [79, 1.5], [76, 1], [79, 1.5],
      [81, 0.5], [83, 0.5], [84, 1], [83, 1], [81, 1],
      [86, 1.5], [83, 0.5], [81, 2],
      [79, 1], [83, 1], [86, 1], [83, 1],
      [79, 3], [null, 1]
    ],
    0.44
  );

  // Sparkling glockenspiel accents on B section hooks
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
    0.28
  );

  return {
    id: 'valenhold',
    title: 'Floral Square of Valenhold',
    vibe: 'Sunny town square flute, pizzicato & bells',
    bpm: 114,
    loopBeats: 64,
    reverbMix: 0.36,
    notes,
    perc
  };
}

// ============================================================================
// 3. WHISPERING MEADOWS — "Breeze Over Greenhill"
// MapleStory Lith Harbor ("Above the Treetops") + Valheim pastoral adventure! (D Major, 104 BPM)
// ============================================================================
function buildMeadowsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 38, m: [50, 57, 62, 66] }, // D
    { b: 45, m: [52, 57, 61, 64] }, // A
    { b: 47, m: [54, 59, 62, 66] }, // Bm
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 38, m: [50, 57, 62, 66] }, // D
    { b: 43, m: [50, 55, 59, 66] }, // Gmaj7
    { b: 45, m: [52, 57, 62, 64] }, // Asus4
    { b: 45, m: [52, 57, 61, 64] }, // A
    // B section — Open hillside adventure!
    { b: 43, m: [50, 55, 59, 66] }, // Gmaj7
    { b: 45, m: [52, 57, 61, 64] }, // A
    { b: 42, m: [54, 57, 61, 66] }, // F#m
    { b: 47, m: [54, 59, 62, 66] }, // Bm
    { b: 40, m: [52, 55, 59, 64] }, // Em
    { b: 45, m: [52, 57, 61, 64] }, // A
    { b: 38, m: [50, 57, 62, 66] }, // D
    { b: 38, m: [50, 57, 62, 69] } // Dadd9
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'guitar', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 1.0, 0.28);
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], bar >= 8 ? 0.18 : 0.12, 4.3);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.8, vel: 0.36, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 1.4, vel: 0.28, inst: 'bass' });
    notes.push({ beat: bar * 4, midi: ch.m[1], dur: 2.2, vel: 0.24, inst: 'piano' });
    notes.push({ beat: bar * 4 + 2, midi: ch.m[3], dur: 1.8, vel: 0.22, inst: 'piano' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.22 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.14 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.14 });
  });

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
    0.26
  );

  return {
    id: 'meadows',
    title: 'Breeze Over Greenhill',
    vibe: 'Uplifting pastoral guitar, flute & strings',
    bpm: 104,
    loopBeats: 64,
    reverbMix: 0.44,
    notes,
    perc
  };
}

// ============================================================================
// 4. MIRRORLAKE SHORES — "Silverlake Ripple"
// MapleStory Aquaroad / Orbis sparkling water serenity! (F Lydian, 90 BPM, 16 bars)
// ============================================================================
function buildMirrorlakeTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 41, m: [53, 57, 60, 64, 67] }, // Fmaj9
    { b: 43, m: [55, 59, 62, 64, 67] }, // G6
    { b: 45, m: [52, 57, 60, 64, 67] }, // Am7
    { b: 48, m: [55, 60, 64, 67, 72] }, // C
    { b: 41, m: [53, 57, 60, 64, 69] }, // Fmaj7
    { b: 43, m: [55, 59, 62, 67, 71] }, // G
    { b: 40, m: [52, 55, 59, 64, 67] }, // Em7
    { b: 45, m: [52, 57, 60, 64, 67] }, // Am7
    // B section — Sparkling sunlit ripples!
    { b: 41, m: [53, 57, 60, 64, 67] }, // Fmaj9
    { b: 43, m: [55, 59, 62, 67, 71] }, // G
    { b: 48, m: [55, 60, 64, 67, 72] }, // C
    { b: 45, m: [52, 57, 60, 64, 67] }, // Am7
    { b: 38, m: [50, 57, 60, 65, 69] }, // Dm7
    { b: 43, m: [55, 59, 62, 64, 67] }, // G6
    { b: 41, m: [53, 57, 60, 64, 69] }, // Fmaj7
    { b: 48, m: [55, 60, 62, 67, 72] } // Csus2
  ];

  chords.forEach((ch, bar) => {
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.13, 4.4);
    addBarArp(notes, bar, ch.m, 'waterbell', [0, 1, 2, 3, 4, 3, 2, 4], 0.5, 1.15, 0.34);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 3.4, vel: 0.3, inst: 'bass' });
    notes.push({ beat: bar * 4 + 1.5, midi: ch.m[4] + 12, dur: 1.0, vel: 0.22, inst: 'glock' });
    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'tamb', vel: 0.08 });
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
    0.36
  );

  return {
    id: 'mirrorlake',
    title: 'Silverlake Ripple',
    vibe: 'Shimmering waterbells, flute & gentle waves',
    bpm: 90,
    loopBeats: 64,
    reverbMix: 0.58,
    notes,
    perc
  };
}

// ============================================================================
// 5. STARLIGHT COVE — "Moonbeam Harbor"
// MapleStory Ellinia ("Missing You") emotional sparkling piano & music-box! (Eb Major, 84 BPM)
// ============================================================================
function buildStarlightCoveTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 39, m: [51, 55, 58, 62, 65] }, // Ebmaj9
    { b: 41, m: [53, 57, 60, 65, 69] }, // F
    { b: 43, m: [50, 55, 58, 62, 67] }, // Gm7
    { b: 46, m: [53, 58, 62, 65, 70] }, // Bb
    { b: 44, m: [51, 56, 60, 63, 67] }, // Abmaj7
    { b: 39, m: [51, 55, 58, 63, 67] }, // Eb/G
    { b: 41, m: [53, 56, 60, 63, 67] }, // Fm7
    { b: 46, m: [53, 56, 58, 62, 65] }, // Bb7
    // B section — Starlit swell!
    { b: 44, m: [51, 56, 60, 63, 67] }, // Abmaj7
    { b: 46, m: [53, 58, 62, 65, 70] }, // Bb
    { b: 43, m: [50, 55, 58, 62, 67] }, // Gm7
    { b: 36, m: [48, 55, 58, 63, 67] }, // Cm7
    { b: 41, m: [53, 56, 60, 63, 67] }, // Fm7
    { b: 46, m: [53, 58, 62, 65, 68] }, // Bb7
    { b: 39, m: [51, 55, 58, 62, 67] }, // Ebmaj7
    { b: 39, m: [51, 55, 58, 65, 67] } // Ebadd9
  ];

  chords.forEach((ch, bar) => {
    addBarStrings(notes, bar, [ch.m[0], ch.m[2], ch.m[3]], bar >= 8 ? 0.19 : 0.13, 4.5);
    addBarArp(notes, bar, ch.m, 'piano', [0, 1, 2, 4, 3, 2, 1, 3], 0.5, 1.35, 0.3);
    addBarArp(notes, bar, ch.m, 'waterbell', [-1, 3, -1, 4, -1, 2, -1, 4], 0.5, 1.25, 0.22);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 3.6, vel: 0.3, inst: 'bass' });
    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.14 });
  });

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
      // B Section — Sparkling starlight cascade
      [80, 1], [82, 0.5], [84, 0.5], [82, 1], [79, 1],
      [82, 1.5], [77, 1], [74, 1.5],
      [79, 1], [82, 0.5], [86, 0.5], [82, 1], [79, 1],
      [75, 2], [79, 1], [77, 1],
      [80, 1], [79, 0.5], [77, 0.5], [75, 1], [72, 1],
      [74, 1.5], [77, 1], [75, 1.5],
      [75, 3], [79, 1],
      [75, 3.5], [null, 0.5]
    ],
    0.4
  );

  return {
    id: 'starlight_cove',
    title: 'Moonbeam Harbor',
    vibe: 'Nostalgic moonlit piano & starlight chimes',
    bpm: 84,
    loopBeats: 64,
    reverbMix: 0.62,
    notes,
    perc
  };
}

// ============================================================================
// 6. WHISPERWOOD GROVE — "Ellinwood Whispers"
// MapleStory Ellinia ("When the Morning Comes") + OSRS Flute Salad woodland magic! (A Dorian, 106 BPM)
// ============================================================================
function buildWhisperwoodTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 50, m: [54, 57, 62, 66] }, // D (Dorian sparkle!)
    { b: 48, m: [52, 55, 60, 64] }, // C
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 50, m: [54, 57, 62, 66] }, // D
    { b: 41, m: [53, 57, 60, 64] }, // Fmaj7
    { b: 40, m: [52, 55, 59, 64] }, // Em
    // B section — Dancing forest sprites!
    { b: 41, m: [53, 57, 60, 64] }, // Fmaj7
    { b: 43, m: [50, 55, 59, 64] }, // G6
    { b: 48, m: [52, 55, 60, 64] }, // C
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 38, m: [50, 57, 60, 65] }, // Dm7
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 40, m: [52, 55, 59, 66] } // Em9
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'pizz', [0, 2, 1, 3, 2, 3, 1, 2], 0.5, 0.5, 0.32);
    addBarArp(notes, bar, ch.m, 'guitar', [0, -1, 2, 3, -1, 1, 2, -1], 0.5, 0.85, 0.24);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.6, vel: 0.34, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 1.2, vel: 0.28, inst: 'bass' });
    if (bar >= 8) addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.14, 4.2);

    perc.push({ beat: bar * 4, kind: 'wood', vel: 0.18 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'tamb', vel: 0.14 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'wood', vel: 0.16 });
    if (bar % 2 === 1) perc.push({ beat: bar * 4 + 3.5, kind: 'triangle', vel: 0.12 });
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
      // B Section — Enchanted flutter!
      [77, 0.75], [81, 0.75], [84, 1], [81, 0.5], [79, 1],
      [79, 1], [83, 1], [79, 1.5], [null, 0.5],
      [84, 0.75], [83, 0.75], [79, 0.5], [76, 1], [79, 1],
      [81, 2], [76, 1.5], [null, 0.5],
      [77, 1], [74, 0.5], [76, 0.5], [77, 1], [81, 1],
      [79, 1.5], [74, 1], [71, 1.5],
      [72, 0.75], [74, 0.75], [76, 1], [74, 0.5], [71, 1],
      [69, 3], [null, 1]
    ],
    0.44
  );

  addPhrase(
    notes,
    32,
    'glock',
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
    0.26
  );

  return {
    id: 'whisperwood',
    title: 'Emerald Canopy Whispers',
    vibe: 'Whimsical forest flute, pizzicato & chimes',
    bpm: 106,
    loopBeats: 64,
    reverbMix: 0.44,
    notes,
    perc
  };
}

// ============================================================================
// 7. IRONPEAK MINES — "Hammer & Highland"
// MapleStory Perion / El Nath proud mountain adventure! (D Dorian, 102 BPM, 16 bars)
// ============================================================================
function buildIronpeakTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 38, m: [50, 57, 62, 65] }, // Dm
    { b: 48, m: [55, 60, 62, 67] }, // Csus2
    { b: 46, m: [53, 58, 62, 65] }, // Bb
    { b: 48, m: [55, 60, 64, 67] }, // C
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 38, m: [50, 57, 62, 65] }, // Dm
    // B section — Heroic highland march!
    { b: 46, m: [53, 58, 62, 65] }, // Bb
    { b: 48, m: [55, 60, 64, 67] }, // C
    { b: 38, m: [50, 57, 62, 65] }, // Dm
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 46, m: [53, 58, 62, 65] }, // Bb
    { b: 45, m: [52, 57, 61, 64] }, // A
    { b: 38, m: [50, 57, 62, 65] }, // Dm
    { b: 38, m: [50, 57, 62, 69] } // D5
  ];

  chords.forEach((ch, bar) => {
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], bar >= 8 ? 0.2 : 0.15, 4.2);
    addBarArp(notes, bar, ch.m, 'guitar', [0, 1, 2, 1, 0, 2, 3, 2], 0.5, 0.85, 0.3);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.4, vel: 0.4, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 0.9, vel: 0.34, inst: 'bass' });
    notes.push({ beat: bar * 4 + 3, midi: ch.b + 5, dur: 0.8, vel: 0.32, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.34 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'kick', vel: 0.24 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'wood', vel: 0.14 });
  });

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
      // B Section — Soaring mountain peak!
      [74, 1], [77, 0.5], [74, 0.5], [70, 1], [74, 1],
      [76, 1.5], [72, 1], [67, 1.5],
      [74, 1], [77, 0.5], [81, 0.5], [77, 1], [74, 1],
      [79, 2], [74, 1], [71, 1],
      [74, 1.5], [70, 0.5], [74, 1], [77, 1],
      [76, 1.5], [73, 1], [69, 1.5],
      [74, 3], [69, 1],
      [74, 3], [null, 1]
    ],
    0.44
  );

  return {
    id: 'ironpeak',
    title: 'Hammer & Highland',
    vibe: 'Heroic highland piano, strings & forge anvil',
    bpm: 102,
    loopBeats: 64,
    reverbMix: 0.48,
    notes,
    perc
  };
}

// ============================================================================
// 8. ASHEN RUINS — "Mirage of the Ashen Dunes"
// MapleStory Ariant / Nihal Desert + OSRS Al Kharid Phrygian whimsy! (E Phrygian Dominant, 98 BPM)
// ============================================================================
function buildRuinsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 40, m: [52, 56, 59, 64] }, // E
    { b: 41, m: [53, 57, 60, 65] }, // F
    { b: 40, m: [52, 56, 59, 64] }, // E
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 41, m: [53, 57, 60, 65] }, // F
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 41, m: [53, 56, 60, 65] }, // Fm (exotic tension)
    { b: 40, m: [52, 56, 59, 64] }, // E
    // B section — Shimmering desert caravan!
    { b: 45, m: [52, 57, 60, 64] }, // Am
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 41, m: [53, 57, 60, 65] }, // F
    { b: 40, m: [52, 56, 59, 64] }, // E
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 41, m: [53, 57, 60, 65] }, // F
    { b: 40, m: [52, 56, 59, 64] }, // E
    { b: 40, m: [52, 56, 59, 65] } // E(b9)
  ];

  chords.forEach((ch, bar) => {
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.13, 4.2);
    addBarArp(notes, bar, ch.m, 'oud', [0, -1, 1, 2, 0, 2, 3, 2], 0.5, 0.72, 0.34);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.6, vel: 0.34, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2.5, midi: ch.b + 7, dur: 1.1, vel: 0.28, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'goblet', vel: 0.32 });
    perc.push({ beat: bar * 4 + 1, kind: 'wood', vel: 0.16 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.26 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'tamb', vel: 0.18 });
  });

  // Section A — Catchy Phrygian oud hook + celesta shimmer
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
    0.44
  );

  // Section B — Singing mystic desert flute + sparkling qanun chimes
  addPhrase(
    notes,
    32,
    'flute',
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
    0.42
  );

  return {
    id: 'ruins',
    title: 'Mirage of the Ashen Dunes',
    vibe: 'Desert oud, mystic flute & goblet drum',
    bpm: 98,
    loopBeats: 64,
    reverbMix: 0.48,
    notes,
    perc
  };
}

// ============================================================================
// 9. DUNGEON PQs — "Shadowed Vault Groove" & "Sunken Sanctum Depths"
// MapleStory Kerning City / Ludibrium PQ quirky groove! (C Minor/Dorian, 114 BPM)
// ============================================================================
function buildDungeonTrack(sunken = false): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 36, m: [48, 51, 55, 60] }, // Cm
    { b: 41, m: [53, 56, 60, 65] }, // Fm
    { b: 44, m: [51, 56, 60, 63] }, // Ab
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 36, m: [48, 51, 55, 60] }, // Cm
    { b: 46, m: [53, 58, 62, 65] }, // Bb
    { b: 44, m: [51, 56, 60, 63] }, // Ab
    { b: 43, m: [50, 55, 59, 62] }, // G
    // B section — Adventurous PQ push!
    { b: 41, m: [53, 56, 60, 65] }, // Fm
    { b: 46, m: [53, 58, 62, 65] }, // Bb
    { b: 39, m: [51, 55, 58, 63] }, // Eb
    { b: 44, m: [51, 56, 60, 63] }, // Ab
    { b: 38, m: [50, 53, 56, 60] }, // Dm7b5
    { b: 43, m: [50, 55, 59, 62] }, // G
    { b: 36, m: [48, 51, 55, 60] }, // Cm
    { b: 43, m: [50, 55, 59, 65] } // G7
  ];

  const ostinatoInst: InstrumentKind = sunken ? 'waterbell' : 'pizz';
  chords.forEach((ch, bar) => {
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.14, 4.1);
    addBarArp(notes, bar, ch.m, ostinatoInst, [0, 2, 3, 2, 1, 2, 3, 1], 0.5, 0.55, 0.34);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 0.9, vel: 0.4, inst: 'bass' });
    notes.push({ beat: bar * 4 + 1.5, midi: ch.b + 7, dur: 0.6, vel: 0.32, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2.5, midi: ch.b + 10, dur: 0.6, vel: 0.3, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.32 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.16 });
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
    0.42
  );

  return {
    id: sunken ? 'sunken_sanctum' : 'dungeon',
    title: sunken ? 'Sunken Sanctum Depths' : 'Shadowed Vault Groove',
    vibe: sunken ? 'Mysterious aquatic dungeon chimes' : 'Playful crypt groove & sparkling celesta',
    bpm: sunken ? 104 : 114,
    loopBeats: 64,
    reverbMix: sunken ? 0.58 : 0.46,
    notes,
    perc
  };
}

// ============================================================================
// 10. PROCEDURAL RIFTS — "Starforge Rift"
// MapleStory Temple of Time / Boss energy! (F# Minor, 124 BPM, 16 bars)
// ============================================================================
function buildRiftTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    { b: 42, m: [54, 57, 61, 66] }, // F#m
    { b: 40, m: [52, 56, 59, 64] }, // E
    { b: 38, m: [50, 54, 57, 62] }, // D
    { b: 37, m: [49, 53, 56, 61] }, // C#
    { b: 42, m: [54, 57, 61, 66] }, // F#m
    { b: 45, m: [52, 57, 61, 64] }, // A
    { b: 47, m: [54, 59, 62, 66] }, // Bm
    { b: 37, m: [49, 53, 56, 61] }, // C#
    // B section — Epic arcane crest!
    { b: 38, m: [50, 54, 57, 62] }, // D
    { b: 40, m: [52, 56, 59, 64] }, // E
    { b: 42, m: [54, 57, 61, 66] }, // F#m
    { b: 45, m: [52, 57, 61, 64] }, // A
    { b: 47, m: [54, 59, 62, 66] }, // Bm
    { b: 37, m: [49, 53, 56, 61] }, // C#
    { b: 42, m: [54, 57, 61, 66] }, // F#m
    { b: 37, m: [49, 53, 56, 64] } // C#7
  ];

  chords.forEach((ch, bar) => {
    addBarStrings(notes, bar, [ch.m[0], ch.m[2], ch.m[3]], bar >= 8 ? 0.2 : 0.15, 4.1);
    addBarArp(notes, bar, ch.m, 'glock', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 0.55, 0.28);
    addBarArp(notes, bar, ch.m, 'pizz', [0, 2, 0, 3, 1, 2, 0, 2], 0.5, 0.45, 0.3);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 0.9, vel: 0.42, inst: 'bass' });
    notes.push({ beat: bar * 4 + 1, midi: ch.b + 12, dur: 0.8, vel: 0.34, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b, dur: 0.9, vel: 0.38, inst: 'bass' });
    notes.push({ beat: bar * 4 + 3, midi: ch.b + 7, dur: 0.8, vel: 0.34, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.34 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 2, kind: 'snare', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.18 });
  });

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
      // B Section
      [81, 1], [83, 0.5], [85, 0.5], [86, 1], [81, 1],
      [83, 1.5], [80, 0.5], [76, 2],
      [78, 1], [81, 0.5], [85, 0.5], [81, 1], [78, 1],
      [85, 2], [81, 1.5], [null, 0.5],
      [83, 1], [81, 0.5], [78, 0.5], [74, 1], [78, 1],
      [80, 1.5], [85, 1], [80, 1.5],
      [78, 2.5], [81, 0.5], [80, 1],
      [78, 3], [null, 1]
    ],
    0.44
  );

  return {
    id: 'rift',
    title: 'Starforge Rift',
    vibe: 'Energetic arcane bells, flute & soaring strings',
    bpm: 124,
    loopBeats: 64,
    reverbMix: 0.52,
    notes,
    perc
  };
}

function buildDesertTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  // Exotic Phrygian-dominant caravan bazaar in D (MapleStory Ariant / OSRS Al Kharid inspired!)
  const chords = [
    { b: 38, m: [50, 54, 57, 62] }, // D
    { b: 39, m: [51, 55, 58, 63] }, // Eb
    { b: 38, m: [50, 54, 57, 62] }, // D
    { b: 36, m: [48, 51, 55, 60] }, // Cm
    { b: 38, m: [50, 54, 57, 62] }, // D
    { b: 39, m: [51, 55, 58, 63] }, // Eb
    { b: 43, m: [50, 55, 58, 62] }, // Gm
    { b: 45, m: [52, 57, 61, 64] } // A
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'oud', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 0.72, 0.36);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.7, vel: 0.38, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 1.5, vel: 0.3, inst: 'bass' });
    if (bar % 2 === 0) addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.14, 4.2);

    // Warm desert goblet drum & shimmering tambourine groove
    perc.push({ beat: bar * 4, kind: 'goblet', vel: 0.34 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.18 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'goblet', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.28 });
    perc.push({ beat: bar * 4 + 3, kind: 'tamb', vel: 0.2 });
  });

  // Singing desert flute lead over Phrygian-dominant intervals (D, Eb, F#, G, A, Bb, C)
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
      [73, 1.5], [76, 1], [74, 1.5]
    ],
    0.44
  );

  // Sparkling celesta oasis shimmer accents
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [86, 1], [null, 3],
      [87, 1], [null, 3],
      [90, 1.5], [null, 2.5],
      [84, 1.5], [null, 2.5],
      [93, 1], [null, 3],
      [91, 1], [null, 3],
      [86, 1.5], [null, 2.5],
      [85, 2], [null, 2]
    ],
    0.26
  );

  return {
    id: 'desert',
    title: 'Mirage Bazaar of the Dunes',
    vibe: 'Sunlit desert oud, goblet drums & oasis flute',
    bpm: 112,
    loopBeats: 32,
    reverbMix: 0.42,
    notes,
    perc
  };
}

function buildFrostpeakTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  // Crystalline northern aurora waltz/march in A minor / C major (MapleStory El Nath inspired!)
  const chords = [
    { b: 45, m: [57, 60, 64, 69] }, // Am
    { b: 41, m: [53, 57, 60, 65] }, // Fmaj7
    { b: 48, m: [55, 60, 64, 67] }, // C
    { b: 43, m: [55, 59, 62, 67] }, // G
    { b: 38, m: [50, 57, 60, 65] }, // Dm7
    { b: 45, m: [57, 60, 64, 69] }, // Am
    { b: 41, m: [53, 57, 60, 64] }, // Fmaj7
    { b: 40, m: [52, 56, 59, 64] } // E
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'celesta', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 1.25, 0.34);
    addBarStrings(notes, bar, [ch.m[0], ch.m[2], ch.m[3]], 0.19, 4.35);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 2.4, vel: 0.34, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2.5, midi: ch.b + 7, dur: 1.4, vel: 0.24, inst: 'bass' });

    // Crystalline ice-chime pulse
    if (bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.18 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', vel: 0.14 });
    if (bar >= 4) perc.push({ beat: bar * 4, kind: 'kick', vel: 0.2 });
  });

  // Shimmering waterbell & singing flute aurora melody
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
    0.4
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

  return {
    id: 'frostpeak',
    title: 'Aurora Over Frostpeak',
    vibe: 'Crystalline celesta, aurora bells & winter strings',
    bpm: 96,
    loopBeats: 32,
    reverbMix: 0.62,
    notes,
    perc
  };
}

function buildBriarwoodTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  // Mysterious twilight forest patrol in D Dorian (Briarwood Thicket & Goblin Outpost)
  const chords = [
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 43, m: [55, 59, 62, 67] }, // G (Dorian IV)
    { b: 41, m: [53, 57, 60, 65] }, // F
    { b: 45, m: [57, 60, 64, 69] }, // Am
    { b: 46, m: [58, 62, 65, 70] }, // Bb
    { b: 48, m: [55, 60, 64, 67] }, // C
    { b: 38, m: [50, 53, 57, 60] }, // Dm7
    { b: 45, m: [57, 61, 64, 69] }  // A (tension turnaround)
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'pizz', [0, 2, 1, 3, 2, 1, 0, 2], 0.5, 0.42, 0.34);
    addBarArp(notes, bar, ch.m, 'guitar', [0, 1, 2, 3], 1, 1.35, 0.28);
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.16, 4.2);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.8, vel: 0.36, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 1.4, vel: 0.28, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.24 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', vel: 0.22 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'tamb', vel: 0.16 });
    if (bar % 2 === 1) perc.push({ beat: bar * 4 + 3.5, kind: 'wood', vel: 0.18 });
  });

  // Nimble woodland flute & celesta motif
  addPhrase(
    notes,
    0,
    'flute',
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
    0.42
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
    0.26
  );

  return {
    id: 'briarwood',
    title: 'Shadowed Briarwood Patrol',
    vibe: 'Dorian pizzicato strings, woodland flute & forest percussion',
    bpm: 114,
    loopBeats: 32,
    reverbMix: 0.46,
    notes,
    perc
  };
}

function buildCalderaTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  // Driving volcanic Phrygian march in E minor / E Phrygian (Obsidian Caldera & Ashen Citadel)
  const chords = [
    { b: 40, m: [52, 55, 59, 64] }, // Em
    { b: 41, m: [53, 57, 60, 65] }, // F (Phrygian bII!)
    { b: 40, m: [52, 55, 59, 64] }, // Em
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 36, m: [48, 52, 55, 60] }, // C
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 41, m: [53, 57, 60, 64] }, // Fmaj7
    { b: 35, m: [47, 51, 54, 59] }  // B7 tension
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'oud', [0, 1, 2, 1, 3, 2, 1, 0], 0.5, 0.55, 0.38);
    addBarArp(notes, bar, ch.m, 'piano', [0, 2, 3, 2], 1, 0.9, 0.3);
    addBarStrings(notes, bar, [ch.m[0], ch.m[1], ch.m[3]], 0.25, 4.3);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1.5, vel: 0.48, inst: 'bass' });
    notes.push({ beat: bar * 4 + 1.5, midi: ch.b, dur: 0.5, vel: 0.34, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 1.5, vel: 0.42, inst: 'bass' });

    // Heavy caldera war drums + volcanic forge anvil hits
    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.44 });
    perc.push({ beat: bar * 4 + 1, kind: 'goblet', vel: 0.24 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.28 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.34 });
    perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.26 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'goblet', vel: 0.22 });
  });

  // Heroic fiery Phrygian theme on strings & glockenspiel accents
  addPhrase(
    notes,
    0,
    'strings',
    [
      [76, 1.5], [77, 0.5], [79, 1], [76, 1],
      [77, 1.5], [76, 0.5], [72, 2],
      [76, 1], [79, 1], [81, 1], [79, 1],
      [77, 2], [74, 2],
      [72, 1.5], [74, 0.5], [76, 1], [79, 1],
      [77, 1.5], [76, 0.5], [74, 2],
      [77, 1], [81, 1], [79, 1], [77, 1],
      [75, 2.5], [76, 1.5]
    ],
    0.44
  );

  addPhrase(
    notes,
    0,
    'glock',
    [
      [88, 0.5], [null, 1.5], [89, 0.5], [null, 1.5],
      [88, 0.5], [null, 1.5], [84, 0.5], [null, 1.5],
      [88, 0.5], [null, 1.5], [91, 0.5], [null, 1.5],
      [89, 1], [86, 1], [null, 2],
      [84, 0.5], [null, 1.5], [88, 0.5], [null, 1.5],
      [86, 0.5], [null, 1.5], [81, 0.5], [null, 1.5],
      [89, 1], [88, 1], [86, 1], [84, 1],
      [83, 2], [null, 2]
    ],
    0.26
  );

  return {
    id: 'caldera',
    title: 'Forge of the Obsidian Caldera',
    vibe: 'Volcanic Phrygian strings, forge anvils & blazing oud',
    bpm: 122,
    loopBeats: 32,
    reverbMix: 0.52,
    notes,
    perc
  };
}

function buildStarfallDawnTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  // Bright sunlit coastal starter isle waltz-pop in G major (Starfall Archipelago)
  const chords = [
    { b: 43, m: [55, 59, 62, 67] }, // G
    { b: 47, m: [59, 62, 66, 71] }, // Bm
    { b: 48, m: [60, 64, 67, 71] }, // Cmaj7
    { b: 50, m: [62, 66, 69, 72] }, // D7
    { b: 52, m: [59, 64, 67, 71] }, // Em
    { b: 48, m: [60, 64, 67, 72] }, // C
    { b: 45, m: [57, 60, 64, 69] }, // Am
    { b: 50, m: [62, 66, 69, 74] }  // D
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'guitar', [0, 1, 2, 3, 2, 1, 2, 3], 0.5, 0.72, 0.34);
    addBarArp(notes, bar, ch.m, 'waterbell', [3, 2, 1, 2], 1, 1.1, 0.24);
    addBarStrings(notes, bar, [ch.m[0], ch.m[2]], 0.18, 4.2);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 2, vel: 0.36, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b + 7, dur: 1.8, vel: 0.3, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.22 });
    perc.push({ beat: bar * 4 + 1, kind: 'tamb', vel: 0.16 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', vel: 0.18 });
    perc.push({ beat: bar * 4 + 3, kind: 'triangle', vel: 0.15 });
  });

  addPhrase(
    notes,
    0,
    'flute',
    [
      [79, 1], [81, 0.5], [83, 0.5], [86, 1.5], [83, 0.5],
      [81, 1], [79, 1], [78, 2],
      [76, 1], [79, 1], [83, 1.5], [81, 0.5],
      [79, 1], [78, 1], [74, 2],
      [79, 1], [83, 1], [86, 1], [88, 1],
      [86, 1.5], [83, 0.5], [81, 2],
      [79, 1], [81, 1], [83, 1], [81, 1],
      [79, 3], [null, 1]
    ],
    0.42
  );

  addPhrase(
    notes,
    0,
    'glock',
    [
      [91, 0.5], [null, 1.5], [95, 0.5], [null, 1.5],
      [90, 0.5], [null, 1.5], [86, 0.5], [null, 1.5],
      [88, 0.5], [null, 1.5], [91, 0.5], [null, 1.5],
      [90, 1], [86, 1], [null, 2],
      [91, 0.5], [null, 1.5], [95, 0.5], [null, 1.5],
      [96, 0.5], [null, 1.5], [91, 0.5], [null, 1.5],
      [93, 1], [91, 1], [90, 1], [86, 1],
      [91, 2], [null, 2]
    ],
    0.24
  );

  return {
    id: 'starfall_dawn',
    title: 'Breeze of Starfall Isle',
    vibe: 'Sunlit coastal wooden flute, acoustic guitar & sea-glass bells',
    bpm: 112,
    loopBeats: 32,
    reverbMix: 0.44,
    notes,
    perc
  };
}

function buildTrialArenaTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  // High-energy heroic gauntlet theme in D minor / Dorian (Endless Trial Arena)
  const chords = [
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 41, m: [53, 57, 60, 65] }, // F
    { b: 43, m: [55, 58, 62, 67] }, // Gm
    { b: 45, m: [57, 61, 64, 69] }, // A7
    { b: 46, m: [58, 62, 65, 70] }, // Bb
    { b: 48, m: [60, 64, 67, 72] }, // C
    { b: 38, m: [50, 53, 57, 62] }, // Dm
    { b: 45, m: [57, 61, 64, 69] }  // A
  ];

  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch.m, 'pizz', [0, 2, 1, 3, 0, 2, 3, 1], 0.5, 0.45, 0.42);
    addBarArp(notes, bar, ch.m, 'piano', [0, 3, 2, 3], 1, 0.8, 0.34);
    addBarStrings(notes, bar, [ch.m[0], ch.m[1], ch.m[3]], 0.24, 4.1);
    notes.push({ beat: bar * 4, midi: ch.b, dur: 1, vel: 0.5, inst: 'bass' });
    notes.push({ beat: bar * 4 + 1, midi: ch.b + 7, dur: 1, vel: 0.42, inst: 'bass' });
    notes.push({ beat: bar * 4 + 2, midi: ch.b, dur: 1, vel: 0.48, inst: 'bass' });
    notes.push({ beat: bar * 4 + 3, midi: ch.b + 12, dur: 0.9, vel: 0.4, inst: 'bass' });

    perc.push({ beat: bar * 4, kind: 'kick', vel: 0.48 });
    perc.push({ beat: bar * 4 + 0.5, kind: 'tamb', vel: 0.22 });
    perc.push({ beat: bar * 4 + 1, kind: 'snare', vel: 0.32 });
    perc.push({ beat: bar * 4 + 2, kind: 'kick', vel: 0.44 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'kick', vel: 0.34 });
    perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.36 });
  });

  addPhrase(
    notes,
    0,
    'strings',
    [
      [74, 1], [77, 0.5], [79, 0.5], [81, 1.5], [79, 0.5],
      [77, 1], [76, 1], [74, 2],
      [79, 1], [81, 1], [82, 1], [81, 1],
      [79, 1.5], [77, 0.5], [76, 2],
      [74, 1], [77, 1], [81, 1], [86, 1],
      [84, 1.5], [81, 0.5], [79, 2],
      [81, 1], [79, 1], [77, 1], [76, 1],
      [74, 2.5], [73, 1.5]
    ],
    0.46
  );

  addPhrase(
    notes,
    0,
    'glock',
    [
      [86, 0.5], [null, 1.5], [93, 0.5], [null, 1.5],
      [89, 0.5], [null, 1.5], [86, 0.5], [null, 1.5],
      [91, 0.5], [null, 1.5], [94, 0.5], [null, 1.5],
      [93, 1], [88, 1], [null, 2],
      [86, 0.5], [null, 1.5], [98, 0.5], [null, 1.5],
      [96, 0.5], [null, 1.5], [91, 0.5], [null, 1.5],
      [93, 1], [91, 1], [89, 1], [88, 1],
      [86, 2], [null, 2]
    ],
    0.28
  );

  return {
    id: 'trial_arena',
    title: 'Gauntlet of the Crimson Ring',
    vibe: 'Driving arena pizzicato, heroic strings & crisp snare march',
    bpm: 132,
    loopBeats: 32,
    reverbMix: 0.42,
    notes,
    perc
  };
}

const TRACKS: Record<MusicTrackId, TrackComposition> = {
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
  desert: buildDesertTrack(),
  frostpeak: buildFrostpeakTrack(),
  dungeon: buildDungeonTrack(false),
  sunken_sanctum: buildDungeonTrack(true),
  rift: buildRiftTrack()
};

export function resolveZoneTrackId(zoneId: string | null | undefined): MusicTrackId {
  if (!zoneId || zoneId === 'lobby') return 'lobby';
  const z = zoneId.toLowerCase();
  if (z.startsWith('tutorial_')) {
    return 'starfall_dawn';
  }
  if (
    z === 'valenhold' ||
    z.startsWith('valenhold_') ||
    z === 'frontier_outpost' ||
    z.startsWith('frontier_outpost_') ||
    z.startsWith('guild_hall_') ||
    z.includes('town') ||
    z.includes('haven')
  )
    return 'valenhold';
  if (z.startsWith('trial_') || z.includes('arena')) {
    return 'trial_arena';
  }
  if (
    z === 'briarwood_thicket' ||
    z === 'blightwood_glade' ||
    z === 'goblin_outpost' ||
    z === 'ironfang_timberlands' ||
    z.includes('briar') ||
    z.includes('blight') ||
    z.includes('outpost')
  ) {
    return 'briarwood';
  }
  if (z === 'meadows' || z === 'sunbrook_crossing' || z.includes('meadow') || z.includes('plain') || z.includes('sunbrook')) {
    return 'meadows';
  }
  if (z === 'mirrorlake' || z.includes('lake') || z.includes('river') || z.includes('shore')) return 'mirrorlake';
  if (z === 'starlight_cove' || z === 'starlight_shoals' || z.includes('cove') || z.includes('shoal') || z.includes('ocean') || z.includes('sea')) return 'starlight_cove';
  if (z === 'whisperwood' || z.includes('wood') || z.includes('forest') || z.includes('grove')) return 'whisperwood';
  if (z === 'frostpeak_summit' || z === 'glacier_ridge' || z.includes('frost') || z.includes('snow') || z.includes('glacier') || z.includes('summit')) {
    return 'frostpeak';
  }
  if (z === 'sunscorched_dunes' || z === 'mirage_canyon' || z.includes('desert') || z.includes('sand') || z.includes('dune') || z.includes('mirage') || z.includes('oasis')) {
    return 'desert';
  }
  if (z === 'ironpeak' || z === 'ironpeak_depths' || z === 'lair_ironfang_mine' || z.includes('peak') || z.includes('mine') || z.includes('mountain')) return 'ironpeak';
  if (z === 'ruins' || z === 'ashen_citadel' || z === 'ironfang_fortress') {
    return 'ruins';
  }
  if (z === 'obsidian_caldera' || z === 'caldera_core' || z.includes('caldera') || z.includes('crucible') || z.includes('ash')) {
    return 'caldera';
  }
  if (z === 'lair_prospector_shaft') return 'ironpeak';
  if (z === 'lair_whisper_hollow') return 'whisperwood';
  if (z === 'lair_spider_hollow' || z === 'lair_blight_burrow' || z === 'lair_goblin_war_tunnel') return 'briarwood';
  if (z === 'lair_bone_reliquary') return 'sunken_sanctum';
  if (z.startsWith('lair_')) return 'dungeon';
  if (z === 'sunken_catacombs' || z === 'bonechill_barrows' || z.includes('sunken') || z.includes('barrow')) return 'sunken_sanctum';
  if (z.startsWith('rift') || z.includes('rift')) return 'rift';
  if (z.startsWith('pq') || z.includes('crypt') || z.includes('vault') || z.includes('catacomb') || z.includes('dungeon')) return 'dungeon';
  return 'meadows';
}

class ZoneMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmFilter: BiquadFilterNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private trackGain: GainNode | null = null;

  private schedulerTimer: number | null = null;
  private currentTrackId: MusicTrackId = 'lobby';
  private interiorAcoustics = false;
  private nextLoopStartTime = 0;
  private scheduledUntilBeat = 0;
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
      // capture-phase touch/click/key gestures OR from any SFX firing first!).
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

  public isInteriorAcousticsActive(): boolean {
    return this.interiorAcoustics;
  }

  public getDebugState(): {
    enabled: boolean;
    volume: number;
    isPlaying: boolean;
    trackId: MusicTrackId;
    interiorAcoustics: boolean;
    ctxState: string;
    currentTime: number;
  } {
    return {
      enabled: this.enabled,
      volume: this.volume,
      isPlaying: this.isPlaying,
      trackId: this.currentTrackId,
      interiorAcoustics: this.interiorAcoustics,
      ctxState: this.ctx?.state ?? 'uninitialized',
      currentTime: this.ctx ? Number(this.ctx.currentTime.toFixed(3)) : 0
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
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.warmFilter) {
      const targetFreq = this.interiorAcoustics ? 2150 : 6800;
      this.warmFilter.frequency.cancelScheduledValues(now);
      this.warmFilter.frequency.setValueAtTime(this.warmFilter.frequency.value, now);
      this.warmFilter.frequency.exponentialRampToValueAtTime(targetFreq, now + durationSec);
    }
    if (this.masterGain) {
      const targetGain = this.effectiveGain();
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(targetGain, now + durationSec);
    }
  }

  public setZone(zoneId: string | null | undefined, isInterior?: boolean): MusicTrackMeta {
    const nextId = resolveZoneTrackId(zoneId);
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
    return Math.max(0.0001, this.volume * 0.62 * indoorMult);
  }

  private ensureAudioGraph(): AudioContext | null {
    const ctx = getSharedAudioContext();
    if (!ctx) return null;

    if (this.ctx !== ctx) {
      this.ctx = ctx;
      this.noiseBuffer = null;
      this.trackGain = null;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.effectiveGain();

      const warmFilter = ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = this.interiorAcoustics ? 2150 : 6800;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 3;
      comp.attack.value = 0.015;
      comp.release.value = 0.24;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.85;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.42;

      let reverb: ConvolverNode | null = null;
      try {
        reverb = ctx.createConvolver();
        reverb.buffer = this.createHallImpulse(ctx, 1.95, 2.35);
        reverb.connect(wetGain);
        wetGain.connect(warmFilter);
      } catch {
        reverb = null;
      }

      dryGain.connect(warmFilter);
      warmFilter.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.masterGain = masterGain;
      this.warmFilter = warmFilter;
      this.dryGain = dryGain;
      this.wetGain = wetGain;
      this.reverbNode = reverb;
    }
    return this.ctx;
  }

  private createHallImpulse(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        const white = Math.random() * 2 - 1;
        prev = prev * 0.68 + white * 0.32;
        data[i] = prev * Math.pow(1 - t, decay) * 0.54;
      }
    }
    return impulse;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer) return this.noiseBuffer;
    const len = Math.floor(ctx.sampleRate * 2.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.95 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.015) * 2.2));
    }
    this.noiseBuffer = buf;
    return buf;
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
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.16);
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
    this.stopPlayback(0.7);
    this.startTrack(nextId, 0.9);
  }

  private stopPlayback(fadeSec: number): void {
    this.isPlaying = false;
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    const ctx = this.ctx;
    if (ctx && this.trackGain) {
      const oldGain = this.trackGain;
      this.trackGain = null;
      if (fadeSec <= 0 || ctx.state !== 'running') {
        try {
          oldGain.disconnect();
        } catch {
          // Already disconnected
        }
      } else {
        const now = ctx.currentTime;
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value), now);
        oldGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        window.setTimeout(() => {
          try {
            oldGain.disconnect();
          } catch {
            // Already disconnected
          }
        }, Math.ceil((fadeSec + 0.25) * 1000));
      }
    }
  }

  private startTrack(trackId: MusicTrackId, fadeInSec: number): void {
    const ctx = this.ensureAudioGraph();
    if (!ctx || ctx.state !== 'running' || !this.dryGain || !this.wetGain || !this.masterGain) {
      return;
    }
    if (this.isPlaying) {
      this.stopPlayback(0.2);
    }

    const track = TRACKS[trackId];
    const now = ctx.currentTime;
    const targetMaster = this.effectiveGain();

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(targetMaster, now + Math.min(0.25, fadeInSec));
    this.wetGain.gain.cancelScheduledValues(now);
    this.wetGain.gain.setValueAtTime(Math.max(0.0001, this.wetGain.gain.value), now);
    this.wetGain.gain.linearRampToValueAtTime(Math.max(0.0001, track.reverbMix), now + Math.max(0.15, fadeInSec));

    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.linearRampToValueAtTime(1.0, now + fadeInSec);
    trackGain.connect(this.dryGain);
    if (this.reverbNode) {
      trackGain.connect(this.reverbNode);
    }
    this.trackGain = trackGain;

    this.isPlaying = true;
    this.nextLoopStartTime = now + 0.06;
    this.scheduledUntilBeat = 0;

    const tick = () => this.scheduleAhead(track, trackGain);
    tick();
    this.schedulerTimer = window.setInterval(tick, 170);
  }

  private scheduleAhead(track: TrackComposition, dest: GainNode): void {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying || this.trackGain !== dest) return;
    if (ctx.state !== 'running') return;

    const secPerBeat = 60 / track.bpm;
    const lookaheadSec = 0.55;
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

      for (const n of track.notes) {
        if (n.beat >= windowStartBeat && n.beat < windowEndBeat) {
          const when = Math.max(now + 0.005, this.nextLoopStartTime + n.beat * secPerBeat);
          const durSec = Math.max(0.08, n.dur * secPerBeat);
          this.triggerInstrument(ctx, dest, n.inst, midiToFreq(n.midi), when, durSec, n.vel ?? 0.35);
        }
      }

      for (const p of track.perc) {
        if (p.beat >= windowStartBeat && p.beat < windowEndBeat) {
          const when = Math.max(now + 0.005, this.nextLoopStartTime + p.beat * secPerBeat);
          this.triggerPerc(ctx, dest, p.kind, when, p.vel ?? 0.2);
        }
      }

      this.scheduledUntilBeat = windowEndBeat;
      if (this.scheduledUntilBeat >= track.loopBeats) {
        this.nextLoopStartTime += track.loopBeats * secPerBeat;
        this.scheduledUntilBeat = 0;
      }
    }
  }

  private triggerInstrument(
    ctx: AudioContext,
    dest: GainNode,
    inst: InstrumentKind,
    freq: number,
    when: number,
    dur: number,
    vel: number
  ): void {
    if (inst === 'glock') {
      // Iconic MapleStory crystalline music-box / glockenspiel sparkle!
      const osc = ctx.createOscillator();
      const sparkle = ctx.createOscillator();
      const sGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      sparkle.type = 'sine';
      sparkle.frequency.setValueAtTime(freq * 3, when);
      sGain.gain.setValueAtTime(vel * 0.13, when);
      sGain.gain.exponentialRampToValueAtTime(0.0004, when + 0.16);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.42, when + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.55);

      osc.connect(gain);
      sparkle.connect(sGain);
      sGain.connect(gain);
      gain.connect(dest);

      osc.start(when);
      sparkle.start(when);
      osc.stop(when + dur + 0.6);
      sparkle.stop(when + 0.2);
      return;
    }

    if (inst === 'piano') {
      // Bright warm MapleStory grand piano (rich fundamental + hammer sparkle)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const g3 = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, when);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, when);
      g2.gain.value = 0.24;
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, when);
      g3.gain.value = 0.07;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(4400, freq * 7), when);
      filter.frequency.exponentialRampToValueAtTime(Math.max(680, freq * 2.1), when + dur + 0.35);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.46, when + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.55);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      osc3.connect(g3);
      g3.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc1.start(when);
      osc2.start(when);
      osc3.start(when);
      osc1.stop(when + dur + 0.6);
      osc2.stop(when + dur + 0.6);
      osc3.stop(when + dur + 0.6);
      return;
    }

    if (inst === 'strings') {
      // Lush sweeping MapleStory legato strings ensemble
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      osc1.frequency.setValueAtTime(freq * 0.997, when);
      osc2.frequency.setValueAtTime(freq * 1.003, when);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(720, when);
      filter.frequency.linearRampToValueAtTime(1450, when + Math.min(0.9, dur * 0.45));
      filter.frequency.linearRampToValueAtTime(860, when + dur + 0.35);

      const atk = Math.min(0.55, dur * 0.32);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.22, when + atk);
      gain.gain.setValueAtTime(vel * 0.2, when + Math.max(atk, dur * 0.72));
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.48);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + dur + 0.52);
      osc2.stop(when + dur + 0.52);
      return;
    }

    if (inst === 'pizz') {
      // Playful bouncy Henesys / Ellinia pizzicato violin!
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3600, freq * 6), when);
      filter.frequency.exponentialRampToValueAtTime(Math.max(520, freq * 1.8), when + 0.16);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.48, when + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + Math.min(0.28, dur + 0.08));

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(when);
      osc.stop(when + Math.min(0.32, dur + 0.12));
      return;
    }

    if (inst === 'guitar') {
      // Bright acoustic folk guitar / lute pluck
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const ovGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, when);
      ovGain.gain.value = 0.25;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3800, freq * 6.5), when);
      filter.frequency.exponentialRampToValueAtTime(Math.max(460, freq * 2.0), when + Math.min(dur, 0.36));

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.44, when + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.16);

      osc.connect(filter);
      overtone.connect(ovGain);
      ovGain.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(when);
      overtone.start(when);
      osc.stop(when + dur + 0.2);
      overtone.stop(when + dur + 0.2);
      return;
    }

    if (inst === 'bass') {
      // Round melodic MapleStory fretless / acoustic upright bass
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, when);
      subGain.gain.value = 0.5;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, when);
      filter.frequency.exponentialRampToValueAtTime(240, when + Math.min(dur, 0.45));

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.48, when + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.14);

      osc.connect(filter);
      sub.connect(subGain);
      subGain.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(when);
      sub.start(when);
      osc.stop(when + dur + 0.18);
      sub.stop(when + dur + 0.18);
      return;
    }

    if (inst === 'flute') {
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const hGain = ctx.createGain();
      const vib = ctx.createOscillator();
      const vibGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, when);
      hGain.gain.value = 0.1;

      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.3, when);
      vibGain.gain.setValueAtTime(0.01, when);
      vibGain.gain.linearRampToValueAtTime(freq * 0.0085, when + Math.min(0.24, dur * 0.55));
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2800, when);

      const atk = Math.min(0.065, dur * 0.28);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.36, when + atk);
      gain.gain.setValueAtTime(vel * 0.32, when + Math.max(atk, dur * 0.72));
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.12);

      osc.connect(filter);
      harm.connect(hGain);
      hGain.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(when);
      harm.start(when);
      vib.start(when);
      osc.stop(when + dur + 0.16);
      harm.stop(when + dur + 0.16);
      vib.stop(when + dur + 0.16);
      return;
    }

    if (inst === 'waterbell') {
      const osc = ctx.createOscillator();
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.985, when);
      osc.frequency.exponentialRampToValueAtTime(freq, when + 0.025);

      ping.type = 'sine';
      ping.frequency.setValueAtTime(freq * 3, when);
      pingGain.gain.setValueAtTime(vel * 0.09, when);
      pingGain.gain.exponentialRampToValueAtTime(0.0005, when + 0.09);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.42, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.28);

      osc.connect(gain);
      ping.connect(pingGain);
      pingGain.connect(gain);
      gain.connect(dest);

      osc.start(when);
      ping.start(when);
      osc.stop(when + dur + 0.32);
      ping.stop(when + 0.14);
      return;
    }

    if (inst === 'celesta') {
      const osc = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, when);
      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2.756, when);
      bellGain.gain.setValueAtTime(vel * 0.08, when);
      bellGain.gain.exponentialRampToValueAtTime(0.0005, when + 0.24);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.36, when + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.45);

      osc.connect(gain);
      bell.connect(bellGain);
      bellGain.connect(gain);
      gain.connect(dest);

      osc.start(when);
      bell.start(when);
      osc.stop(when + dur + 0.5);
      bell.stop(when + 0.28);
      return;
    }

    // 'oud' — Exotic warm desert plucked string
    const osc = ctx.createOscillator();
    const body = ctx.createBiquadFilter();
    const lp = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, when);

    body.type = 'peaking';
    body.frequency.setValueAtTime(980, when);
    body.Q.setValueAtTime(2.4, when);
    body.gain.setValueAtTime(5, when);

    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2600, freq * 5.2), when);
    lp.frequency.exponentialRampToValueAtTime(Math.max(480, freq * 1.8), when + Math.min(dur, 0.32));

    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vel * 0.26, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.14);

    osc.connect(body);
    body.connect(lp);
    lp.connect(gain);
    gain.connect(dest);

    osc.start(when);
    osc.stop(when + dur + 0.18);
  }

  private triggerPerc(ctx: AudioContext, dest: GainNode, kind: PercKind, when: number, vel: number): void {
    if (kind === 'kick' || kind === 'goblet') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const startF = kind === 'goblet' ? 168 : 118;
      const endF = kind === 'goblet' ? 76 : 48;
      osc.frequency.setValueAtTime(startF, when);
      osc.frequency.exponentialRampToValueAtTime(endF, when + 0.11);
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.42, when + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.16);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + 0.18);
      return;
    }

    if (kind === 'snare') {
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2100, when);
      bp.Q.value = 0.9;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vel * 0.24, when);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.11);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(dest);
      src.start(when, Math.random() * 1.1, 0.12);
      return;
    }

    if (kind === 'triangle') {
      // Sparkling MapleStory orchestral triangle ting!
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(2637, when);
      osc2.frequency.setValueAtTime(3951, when);
      gain.gain.setValueAtTime(vel * 0.16, when);
      gain.gain.exponentialRampToValueAtTime(0.0005, when + 0.42);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(dest);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + 0.46);
      osc2.stop(when + 0.46);
      return;
    }

    if (kind === 'wood') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(760, when);
      osc.frequency.exponentialRampToValueAtTime(510, when + 0.045);
      gain.gain.setValueAtTime(vel * 0.24, when);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.055);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + 0.065);
      return;
    }

    if (kind === 'anvil') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(1174.66, when);
      osc2.frequency.setValueAtTime(2489, when);
      gain.gain.setValueAtTime(vel * 0.18, when);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.35);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(dest);
      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + 0.38);
      osc2.stop(when + 0.38);
      return;
    }

    // 'tamb' — Joyful bright tambourine shimmer
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(5400, when);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vel * 0.18, when);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.075);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    src.start(when, Math.random() * 1.2, 0.085);
  }
}

export const music = new ZoneMusicEngine();
