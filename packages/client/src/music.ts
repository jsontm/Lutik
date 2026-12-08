/**
 * Procedural whimsical zone-themed background music synthesizer.
 * Inspired by Valheim, Old School RuneScape, Minecraft, and MapleStory:
 * warm acoustic-feeling Web Audio instruments (lute, wooden flute, felt piano,
 * water kalimba/marimba, celesta, desert oud, warm string pad, soft hand drums)
 * routed through a procedural stereo hall reverb bus with smooth crossfading
 * whenever the player moves between areas.
 */

export type MusicTrackId =
  | 'lobby'
  | 'valenhold'
  | 'meadows'
  | 'mirrorlake'
  | 'starlight_cove'
  | 'whisperwood'
  | 'ironpeak'
  | 'ruins'
  | 'dungeon'
  | 'sunken_sanctum'
  | 'rift';

export interface MusicTrackMeta {
  id: MusicTrackId;
  title: string;
  vibe: string;
}

type InstrumentKind = 'lute' | 'flute' | 'piano' | 'waterbell' | 'celesta' | 'oud' | 'pad';
type PercKind = 'bodhran' | 'wood' | 'shaker' | 'anvil' | 'goblet';

interface NoteEvent {
  /** Beat position within the loop (0-indexed, quarter notes) */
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
  /** Wet reverb blend (0..0.75) */
  reverbMix: number;
  /** Optional whisper-quiet atmospheric bed (water shimmer, forest breeze, desert wind) */
  ambience?: 'water' | 'forest' | 'desert' | 'cave';
  notes: NoteEvent[];
  perc: PercEvent[];
}

const MUSIC_ENABLED_KEY = 'lutik_music_enabled';
const MUSIC_VOLUME_KEY = 'lutik_music_volume';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/** Helper to lay down a chord pad + broken arpeggio cleanly over a 4-beat bar */
function addBarArp(
  out: NoteEvent[],
  barIndex: number,
  chordMidis: number[],
  inst: InstrumentKind,
  pattern: number[],
  stepBeats = 0.5,
  dur = 0.9,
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

function addBarPad(
  out: NoteEvent[],
  barIndex: number,
  chordMidis: number[],
  vel = 0.16,
  dur = 4.2
): void {
  const startBeat = barIndex * 4;
  for (const midi of chordMidis) {
    out.push({ beat: startBeat, midi, dur, vel, inst: 'pad' });
  }
}

function addMelodyPhrase(
  out: NoteEvent[],
  startBeat: number,
  inst: InstrumentKind,
  phrase: Array<[number | null, number, number?]>,
  defaultVel = 0.44
): void {
  let b = startBeat;
  for (const [midi, dur, vel] of phrase) {
    if (midi !== null) {
      out.push({ beat: b, midi, dur: Math.max(0.25, dur * 0.94), vel: vel ?? defaultVel, inst });
    }
    b += dur;
  }
}

// ============================================================================
// COMPOSED AREA THEMES (8-bar expressive loops, ~18–27s each)
// ============================================================================

function buildLobbyTrack(): TrackComposition {
  // C Major add9 — gentle Minecraft / Valheim campfire title lullaby (70 BPM, 8 bars = 32 beats)
  const notes: NoteEvent[] = [];
  const chords = [
    [48, 55, 62, 64], // Cadd9
    [45, 52, 59, 60], // Am9
    [41, 48, 55, 57], // Fmaj9
    [43, 50, 55, 59], // G6
    [48, 55, 62, 64], // Cadd9
    [45, 52, 57, 64], // Am7
    [41, 48, 57, 60], // Fmaj7
    [43, 50, 55, 62] // Gsus2
  ];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[1], ch[2]], 0.13, 4.3);
    notes.push({ beat: bar * 4, midi: ch[0], dur: 3.6, vel: 0.34, inst: 'piano' });
    notes.push({ beat: bar * 4 + 1, midi: ch[1], dur: 2.5, vel: 0.28, inst: 'piano' });
    notes.push({ beat: bar * 4 + 2, midi: ch[2], dur: 2.2, vel: 0.3, inst: 'piano' });
    notes.push({ beat: bar * 4 + 3, midi: ch[3], dur: 1.8, vel: 0.26, inst: 'lute' });
  });
  addMelodyPhrase(
    notes,
    2,
    'piano',
    [
      [76, 1.5], [74, 0.5], [72, 2],
      [null, 1], [69, 1.5], [72, 1.5],
      [74, 2], [72, 1], [67, 1],
      [null, 2], [69, 1], [71, 1],
      [72, 1.5], [76, 1.5], [79, 1],
      [76, 2], [74, 1], [72, 1],
      [69, 2], [72, 2],
      [74, 3], [null, 1]
    ],
    0.34
  );
  return {
    id: 'lobby',
    title: 'Journey Awaits',
    vibe: 'Warm hearthside piano',
    bpm: 70,
    loopBeats: 32,
    reverbMix: 0.52,
    notes,
    perc: []
  };
}

function buildValenholdTrack(): TrackComposition {
  // G Major — Cozy medieval town (OSRS Harmony + MapleStory Henesys cheer, 102 BPM, 8 bars)
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    [43, 50, 55, 59], // G
    [50, 54, 57, 62], // D/F#
    [40, 47, 52, 55], // Em
    [48, 52, 55, 60], // C
    [43, 50, 55, 59], // G
    [48, 52, 55, 60], // C
    [45, 52, 57, 60], // Am
    [50, 54, 57, 62] // D
  ];
  const lutePat = [0, 1, 2, 3, 2, 1, 2, 3];
  chords.forEach((ch, bar) => {
    addBarArp(notes, bar, ch, 'lute', lutePat, 0.5, 0.85, 0.34);
    notes.push({ beat: bar * 4, midi: ch[0] - 12, dur: 1.8, vel: 0.28, inst: 'lute' });
    notes.push({ beat: bar * 4 + 2, midi: ch[1] - 12, dur: 1.6, vel: 0.22, inst: 'lute' });
    // Soft cozy tavern bodhrán pulse
    perc.push({ beat: bar * 4, kind: 'bodhran', vel: 0.26 });
    perc.push({ beat: bar * 4 + 2, kind: 'wood', vel: 0.14 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'bodhran', vel: 0.16 });
  });
  // Whimsical bouncy flute lead melody
  addMelodyPhrase(
    notes,
    0,
    'flute',
    [
      [71, 0.75], [74, 0.75], [79, 1], [78, 0.5], [76, 1],
      [74, 1.5], [71, 0.5], [69, 1.5], [null, 0.5],
      [71, 0.75], [72, 0.75], [74, 1], [76, 0.5], [74, 1],
      [72, 1.5], [71, 0.5], [67, 1.5], [null, 0.5],
      [71, 0.75], [74, 0.75], [79, 1], [81, 0.5], [79, 1],
      [76, 1], [79, 1], [76, 1], [72, 1],
      [74, 1.5], [72, 0.5], [71, 1], [69, 1],
      [71, 1.5], [69, 0.5], [67, 2]
    ],
    0.42
  );
  return {
    id: 'valenhold',
    title: 'Hearth of Valenhold',
    vibe: 'Cozy medieval lute & flute',
    bpm: 102,
    loopBeats: 32,
    reverbMix: 0.36,
    notes,
    perc
  };
}

function buildMeadowsTrack(): TrackComposition {
  // D Major — Breezy Valheim Meadows + Minecraft Sweden (84 BPM, 8 bars)
  const notes: NoteEvent[] = [];
  const chords = [
    [50, 57, 62, 66], // D
    [45, 52, 57, 61], // A
    [47, 54, 59, 62], // Bm
    [43, 50, 55, 59], // G
    [50, 57, 62, 66], // D
    [43, 50, 55, 62], // G5
    [45, 52, 57, 64], // Aadd9
    [50, 57, 62, 66] // D
  ];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[1], ch[2]], 0.16, 4.4);
    addBarArp(notes, bar, ch, 'lute', [0, 2, 1, 3, -1, 2, 1, 3], 0.5, 1.15, 0.28);
    notes.push({ beat: bar * 4, midi: ch[0], dur: 2.8, vel: 0.32, inst: 'piano' });
    notes.push({ beat: bar * 4 + 2, midi: ch[2], dur: 2.2, vel: 0.26, inst: 'piano' });
  });
  // Soaring sunlit lyrical flute phrase
  addMelodyPhrase(
    notes,
    1,
    'flute',
    [
      [74, 1.5], [76, 0.5], [78, 1.5], [76, 0.5],
      [73, 2], [69, 1.5], [null, 0.5],
      [71, 1.5], [74, 1], [78, 1.5],
      [79, 2], [78, 1], [74, 1],
      [81, 1.5], [78, 0.5], [76, 1.5], [74, 0.5],
      [79, 2], [76, 1.5], [null, 0.5],
      [76, 1.5], [78, 0.5], [76, 1], [73, 1],
      [74, 3]
    ],
    0.4
  );
  return {
    id: 'meadows',
    title: 'Sunlit Meadows',
    vibe: 'Breezy pastoral flute & piano',
    bpm: 84,
    loopBeats: 32,
    reverbMix: 0.46,
    ambience: 'forest',
    notes,
    perc: []
  };
}

function buildMirrorlakeTrack(): TrackComposition {
  // F Lydian/Major — Sparkling liquid water & lakeside serenity (OSRS Waterfall / Wet Hands, 76 BPM)
  const notes: NoteEvent[] = [];
  const chords = [
    [41, 48, 53, 57, 60], // Fmaj7
    [43, 50, 55, 59, 62], // G6 (Lydian brightness!)
    [45, 52, 57, 60, 64], // Am7
    [48, 55, 60, 64, 67], // C
    [41, 48, 53, 57, 64], // Fmaj7
    [43, 50, 55, 59, 64], // G6
    [41, 48, 53, 60, 64], // Fmaj7
    [48, 55, 60, 62, 67] // Csus2
  ];
  // Cascading droplet kalimba / waterbell arpeggios
  const ripplePat = [0, 1, 2, 3, 4, 3, 2, 3];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[2], ch[3]], 0.14, 4.4);
    addBarArp(notes, bar, ch, 'waterbell', ripplePat, 0.5, 1.1, 0.34);
    // Gentle octave droplet sparkle on off-beats
    notes.push({ beat: bar * 4 + 1.25, midi: ch[4] + 12, dur: 0.9, vel: 0.2, inst: 'celesta' });
    notes.push({ beat: bar * 4 + 3.25, midi: ch[3] + 12, dur: 0.9, vel: 0.18, inst: 'celesta' });
  });
  // Gentle floating lakeside flute reflection
  addMelodyPhrase(
    notes,
    2,
    'flute',
    [
      [72, 1.5], [76, 1.5], [79, 1],
      [76, 2], [74, 2],
      [72, 1.5], [69, 1.5], [72, 1],
      [76, 3], [null, 1],
      [77, 1.5], [76, 0.5], [72, 2],
      [74, 1.5], [79, 1.5], [76, 1],
      [72, 2], [69, 1.5], [null, 0.5],
      [72, 2]
    ],
    0.34
  );
  return {
    id: 'mirrorlake',
    title: 'Ripple & Reed',
    vibe: 'Sparkling lakeside kalimba & harp',
    bpm: 76,
    loopBeats: 32,
    reverbMix: 0.58,
    ambience: 'water',
    notes,
    perc: []
  };
}

function buildStarlightCoveTrack(): TrackComposition {
  // Eb Lydian — Dreamy moonlit bioluminescent water & celesta music-box (72 BPM)
  const notes: NoteEvent[] = [];
  const chords = [
    [39, 46, 51, 55, 58], // Ebmaj7
    [41, 48, 53, 57, 60], // F6 (Lydian glow)
    [43, 50, 55, 58, 62], // Gm7
    [46, 53, 58, 62, 65], // Bb
    [39, 46, 51, 55, 62], // Ebmaj7
    [44, 51, 56, 60, 63], // Abmaj7
    [41, 48, 53, 57, 62], // F6
    [46, 53, 58, 60, 65] // Bbsus2
  ];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[2], ch[4]], 0.15, 4.5);
    addBarArp(notes, bar, ch, 'waterbell', [0, 2, 4, 3, 1, 3, 4, 2], 0.5, 1.3, 0.28);
  });
  addMelodyPhrase(
    notes,
    0,
    'celesta',
    [
      [75, 1.5], [79, 1], [82, 1.5],
      [81, 1.5], [79, 1], [75, 1.5],
      [74, 2], [70, 1], [74, 1],
      [77, 3], [null, 1],
      [75, 1], [79, 1], [82, 1], [86, 1],
      [84, 1.5], [82, 1], [79, 1.5],
      [81, 2], [79, 1], [77, 1],
      [75, 3.5], [null, 0.5]
    ],
    0.38
  );
  return {
    id: 'starlight_cove',
    title: 'Starlight Tides',
    vibe: 'Moonlit celesta & shimmering tides',
    bpm: 72,
    loopBeats: 32,
    reverbMix: 0.64,
    ambience: 'water',
    notes,
    perc: []
  };
}

function buildWhisperwoodTrack(): TrackComposition {
  // A Dorian — Playful whimsical enchanted forest (MapleStory Ellinia + OSRS Flute Salad, 92 BPM)
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    [45, 52, 57, 60], // Am
    [50, 54, 57, 62], // D (Dorian #6 whimsy!)
    [48, 52, 55, 60], // C
    [43, 50, 55, 59], // G
    [45, 52, 57, 60], // Am
    [50, 54, 57, 64], // Dadd9
    [41, 48, 53, 57], // F
    [40, 47, 52, 59] // Em
  ];
  const woodPat = [0, 2, 1, 3, 2, 3, 1, 2];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[1]], 0.13, 4.2);
    addBarArp(notes, bar, ch, 'lute', woodPat, 0.5, 0.72, 0.31);
    // Playful hollow wooden marimba accent
    notes.push({ beat: bar * 4 + 1, midi: ch[3] + 12, dur: 0.45, vel: 0.24, inst: 'waterbell' });
    notes.push({ beat: bar * 4 + 3, midi: ch[2] + 12, dur: 0.45, vel: 0.22, inst: 'waterbell' });
    perc.push({ beat: bar * 4, kind: 'wood', vel: 0.18 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'shaker', vel: 0.12 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'wood', vel: 0.15 });
  });
  // Mischievous dancing forest ocarina / flute melody
  addMelodyPhrase(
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
      [69, 2.5], [null, 1.5]
    ],
    0.43
  );
  return {
    id: 'whisperwood',
    title: 'Canopy Whispers',
    vibe: 'Whimsical forest ocarina & marimba',
    bpm: 92,
    loopBeats: 32,
    reverbMix: 0.44,
    ambience: 'forest',
    notes,
    perc
  };
}

function buildIronpeakTrack(): TrackComposition {
  // D Dorian — Proud dwarven mountain forge & deep mines (OSRS Dwarven / Valheim Mountain, 94 BPM)
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    [38, 45, 50, 53], // Dm
    [43, 50, 55, 59], // G (proud Dorian)
    [38, 45, 50, 57], // D5
    [48, 55, 60, 62], // Csus2
    [46, 53, 58, 62], // Bb
    [48, 55, 60, 64], // C
    [45, 52, 57, 60], // Am
    [38, 45, 50, 57] // D5
  ];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[1], ch[2]], 0.18, 4.2);
    addBarArp(notes, bar, ch, 'lute', [0, 1, 2, 1, 0, 2, 3, 2], 0.5, 0.85, 0.34);
    // Steady dwarven forge hammer cadence
    perc.push({ beat: bar * 4, kind: 'bodhran', vel: 0.34 });
    perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'bodhran', vel: 0.24 });
  });
  addMelodyPhrase(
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
      [62, 3], [null, 1]
    ],
    0.42
  );
  return {
    id: 'ironpeak',
    title: 'Anvil of Ironpeak',
    vibe: 'Dwarven mountain forge & chime',
    bpm: 94,
    loopBeats: 32,
    reverbMix: 0.48,
    ambience: 'cave',
    notes,
    perc
  };
}

function buildRuinsTrack(): TrackComposition {
  // E Phrygian Dominant (E F G# A B C D) — Windswept desert / ancient ruins (OSRS Al Kharid whimsy, 88 BPM)
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    [40, 47, 52, 56], // E
    [41, 48, 53, 57], // F
    [40, 47, 52, 56], // E
    [45, 52, 57, 60], // Am
    [41, 48, 53, 57], // F
    [43, 50, 55, 59], // G
    [41, 48, 53, 56], // Fm/F-G# tension
    [40, 47, 52, 56] // E
  ];
  const oudPat = [0, -1, 1, 2, 0, 2, 3, 2];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[1]], 0.14, 4.3);
    addBarArp(notes, bar, ch, 'oud', oudPat, 0.5, 0.78, 0.34);
    // Warm desert goblet-drum rhythm (DUM - tak - tak - DUM - tak)
    perc.push({ beat: bar * 4, kind: 'goblet', vel: 0.3 });
    perc.push({ beat: bar * 4 + 1, kind: 'wood', vel: 0.16 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'shaker', vel: 0.14 });
    perc.push({ beat: bar * 4 + 2.5, kind: 'goblet', vel: 0.24 });
    perc.push({ beat: bar * 4 + 3.5, kind: 'wood', vel: 0.16 });
  });
  // Exotic Phrygian Dominant oud & mystic desert flute call-and-response
  addMelodyPhrase(
    notes,
    0,
    'oud',
    [
      [64, 0.75], [65, 0.75], [68, 1], [65, 0.5], [64, 1],
      [69, 1], [68, 0.5], [65, 1], [64, 1.5],
      [64, 0.5], [68, 0.5], [71, 1], [72, 0.5], [71, 0.5], [68, 1],
      [69, 2], [64, 1.5], [null, 0.5]
    ],
    0.44
  );
  addMelodyPhrase(
    notes,
    16,
    'flute',
    [
      [77, 1.5], [76, 0.5], [72, 1], [71, 1],
      [74, 1.5], [72, 0.5], [71, 1], [68, 1],
      [69, 1], [72, 0.5], [71, 0.5], [68, 1], [65, 1],
      [64, 3], [null, 1]
    ],
    0.4
  );
  return {
    id: 'ruins',
    title: 'Sands of Ashen Ruins',
    vibe: 'Mystic desert oud & Phrygian flute',
    bpm: 88,
    loopBeats: 32,
    reverbMix: 0.48,
    ambience: 'desert',
    notes,
    perc
  };
}

function buildDungeonTrack(sunken = false): TrackComposition {
  // C Minor / Dorian — Quirky mysterious dungeon PQ (OSRS Spooky / MapleStory Kerning PQ, 106 BPM)
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    [36, 43, 48, 51], // Cm
    [41, 48, 53, 56], // Fm
    [44, 51, 56, 60], // Ab
    [43, 50, 55, 59], // G
    [36, 43, 48, 51], // Cm
    [46, 53, 58, 62], // Bb
    [44, 51, 56, 60], // Ab
    [43, 50, 55, 59] // G
  ];
  const ostinatoInst: InstrumentKind = sunken ? 'waterbell' : 'lute';
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[1], ch[3]], 0.15, 4.1);
    addBarArp(notes, bar, ch, ostinatoInst, [0, 2, 3, 2, 1, 2, 3, 1], 0.5, 0.65, 0.34);
    perc.push({ beat: bar * 4, kind: 'bodhran', vel: 0.32 });
    perc.push({ beat: bar * 4 + 1.5, kind: 'wood', vel: 0.15 });
    perc.push({ beat: bar * 4 + 2, kind: 'bodhran', vel: 0.22 });
    perc.push({ beat: bar * 4 + 3, kind: 'shaker', vel: 0.16 });
  });
  addMelodyPhrase(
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
      [74, 1.5], [71, 0.5], [72, 2]
    ],
    0.4
  );
  return {
    id: sunken ? 'sunken_sanctum' : 'dungeon',
    title: sunken ? 'Sunken Sanctum Depths' : 'Moonlit Catacombs',
    vibe: sunken ? 'Eerie aquatic dungeon chimes' : 'Mysterious crypt celesta & lute',
    bpm: sunken ? 98 : 106,
    loopBeats: 32,
    reverbMix: sunken ? 0.6 : 0.48,
    ambience: sunken ? 'water' : 'cave',
    notes,
    perc
  };
}

function buildRiftTrack(): TrackComposition {
  // F# Minor — Starlit arcane urgency for procedural Rifts (114 BPM)
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];
  const chords = [
    [42, 49, 54, 57], // F#m
    [40, 47, 52, 56], // E
    [38, 45, 50, 54], // D
    [37, 44, 49, 53], // C#
    [42, 49, 54, 57], // F#m
    [45, 52, 57, 61], // A
    [47, 54, 59, 62], // Bm
    [49, 56, 61, 65] // C#
  ];
  chords.forEach((ch, bar) => {
    addBarPad(notes, bar, [ch[0], ch[2]], 0.16, 4.1);
    addBarArp(notes, bar, ch, 'celesta', [0, 1, 2, 3, 2, 3, 1, 2], 0.5, 0.6, 0.28);
    addBarArp(notes, bar, ch, 'lute', [0, -1, 2, -1, 0, -1, 1, 2], 0.5, 0.65, 0.3);
    perc.push({ beat: bar * 4, kind: 'bodhran', vel: 0.34 });
    perc.push({ beat: bar * 4 + 1, kind: 'shaker', vel: 0.14 });
    perc.push({ beat: bar * 4 + 2, kind: 'goblet', vel: 0.26 });
    perc.push({ beat: bar * 4 + 3, kind: 'wood', vel: 0.18 });
  });
  addMelodyPhrase(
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
      [78, 3], [null, 1]
    ],
    0.4
  );
  return {
    id: 'rift',
    title: 'Astral Rift',
    vibe: 'Arcane crystalline delve',
    bpm: 114,
    loopBeats: 32,
    reverbMix: 0.54,
    ambience: 'cave',
    notes,
    perc
  };
}

const TRACKS: Record<MusicTrackId, TrackComposition> = {
  lobby: buildLobbyTrack(),
  valenhold: buildValenholdTrack(),
  meadows: buildMeadowsTrack(),
  mirrorlake: buildMirrorlakeTrack(),
  starlight_cove: buildStarlightCoveTrack(),
  whisperwood: buildWhisperwoodTrack(),
  ironpeak: buildIronpeakTrack(),
  ruins: buildRuinsTrack(),
  dungeon: buildDungeonTrack(false),
  sunken_sanctum: buildDungeonTrack(true),
  rift: buildRiftTrack()
};

/** Resolve any Lutik zone ID (including dynamic PQ/Rift instances or future biomes) to a themed soundtrack. */
export function resolveZoneTrackId(zoneId: string | null | undefined): MusicTrackId {
  if (!zoneId || zoneId === 'lobby') return 'lobby';
  const z = zoneId.toLowerCase();
  if (z === 'valenhold' || z.includes('town') || z.includes('haven')) return 'valenhold';
  if (z === 'meadows' || z.includes('meadow') || z.includes('plain')) return 'meadows';
  if (z === 'mirrorlake' || z.includes('lake') || z.includes('river') || z.includes('shore')) return 'mirrorlake';
  if (z === 'starlight_cove' || z.includes('cove') || z.includes('ocean') || z.includes('sea')) return 'starlight_cove';
  if (z === 'whisperwood' || z.includes('wood') || z.includes('forest') || z.includes('grove')) return 'whisperwood';
  if (z === 'ironpeak' || z.includes('peak') || z.includes('mine') || z.includes('mountain')) return 'ironpeak';
  if (z === 'ruins' || z.includes('desert') || z.includes('sand') || z.includes('dune') || z.includes('ash')) {
    return 'ruins';
  }
  if (z.includes('sunken')) return 'sunken_sanctum';
  if (z.startsWith('rift') || z.includes('rift')) return 'rift';
  if (z.startsWith('pq') || z.includes('crypt') || z.includes('vault') || z.includes('dungeon')) return 'dungeon';
  return 'meadows';
}

class ZoneMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private trackGain: GainNode | null = null;
  private ambienceNodes: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

  private schedulerTimer: number | null = null;
  private currentTrackId: MusicTrackId = 'lobby';
  private nextLoopStartTime = 0;
  private scheduledUntilBeat = 0;
  private isPlaying = false;
  private pageHidden = false;

  public enabled = true;
  public volume = 0.55;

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

      // Unlock Web Audio cleanly on the very first user gesture (iOS Safari / Chrome autoplay rule)
      const unlock = () => {
        this.tryResumeAndPlay();
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });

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
    this.volume = Math.max(0, Math.min(1, Number.isFinite(next) ? next : 0.55));
    try {
      window.localStorage.setItem(MUSIC_VOLUME_KEY, this.volume.toFixed(2));
    } catch {
      // Ignore storage errors
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.effectiveGain(), now, 0.08);
    }
  }

  public setZone(zoneId: string | null | undefined): MusicTrackMeta {
    const nextId = resolveZoneTrackId(zoneId);
    const changed = nextId !== this.currentTrackId;
    this.currentTrackId = nextId;

    if (changed && this.isPlaying) {
      this.crossfadeTo(nextId);
    } else if (!this.isPlaying && this.enabled && !this.pageHidden) {
      this.tryResumeAndPlay();
    }
    return this.getCurrentTrack();
  }

  private effectiveGain(): number {
    // Gentle master ceiling so music sits warmly under combat SFX
    return this.enabled && !this.pageHidden ? this.volume * 0.34 : 0.0001;
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      // Master chain: trackGain -> dry + procedural stereo hall reverb -> warm lowpass -> compressor -> masterGain
      const masterGain = this.ctx.createGain();
      masterGain.gain.value = this.effectiveGain();

      const warmFilter = this.ctx.createBiquadFilter();
      warmFilter.type = 'lowpass';
      warmFilter.frequency.value = 5400;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;
      comp.attack.value = 0.02;
      comp.release.value = 0.25;

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.78;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.42;

      const reverb = this.ctx.createConvolver();
      reverb.buffer = this.createHallImpulse(this.ctx, 1.9, 2.4);

      dryGain.connect(warmFilter);
      reverb.connect(wetGain);
      wetGain.connect(warmFilter);
      warmFilter.connect(comp);
      comp.connect(masterGain);
      masterGain.connect(this.ctx.destination);

      this.masterGain = masterGain;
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
        // One-pole low-passed noise tail for warm acoustic hall air
        const white = Math.random() * 2 - 1;
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * Math.pow(1 - t, decay) * 0.55;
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
    // Soft pink-ish noise for airy flute breath & subtle water/wind ambience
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

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (this.enabled && !this.pageHidden && !this.isPlaying) {
            this.startTrack(this.currentTrackId, 0.8);
          }
        })
        .catch(() => {
          // Still awaiting a direct user gesture
        });
      return;
    }

    if (ctx.state === 'running' && !this.isPlaying) {
      this.startTrack(this.currentTrackId, 0.8);
    }
  }

  private suspendQuietly(): void {
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
    this.stopPlayback(0.2);
  }

  private crossfadeTo(nextId: MusicTrackId): void {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') {
      this.currentTrackId = nextId;
      return;
    }
    this.stopPlayback(0.75);
    this.startTrack(nextId, 0.95);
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
      this.trackGain = null;
    }
    if (ctx && this.ambienceNodes) {
      const { src, gain } = this.ambienceNodes;
      const now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
      gain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      try {
        src.stop(now + fadeSec + 0.1);
      } catch {
        // Already stopped
      }
      this.ambienceNodes = null;
    }
  }

  private startTrack(trackId: MusicTrackId, fadeInSec: number): void {
    const ctx = this.ensureAudioGraph();
    if (!ctx || ctx.state !== 'running' || !this.dryGain || !this.reverbNode || !this.wetGain || !this.masterGain) {
      return;
    }
    const track = TRACKS[trackId];
    const now = ctx.currentTime;

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(this.effectiveGain(), now, 0.1);

    this.wetGain.gain.setTargetAtTime(track.reverbMix, now, 0.25);

    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(0.0001, now);
    trackGain.gain.linearRampToValueAtTime(1.0, now + fadeInSec);
    trackGain.connect(this.dryGain);
    trackGain.connect(this.reverbNode);
    this.trackGain = trackGain;

    if (track.ambience) {
      this.startAmbienceBed(ctx, trackGain, track.ambience, fadeInSec);
    }

    this.isPlaying = true;
    this.nextLoopStartTime = now + 0.08;
    this.scheduledUntilBeat = 0;

    // Schedule slightly ahead on a 180ms lookahead clock for rock-solid musical timing
    const tick = () => this.scheduleAhead(track, trackGain);
    tick();
    this.schedulerTimer = window.setInterval(tick, 180);
  }

  private startAmbienceBed(
    ctx: AudioContext,
    dest: GainNode,
    kind: NonNullable<TrackComposition['ambience']>,
    fadeInSec: number
  ): void {
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    if (kind === 'water') {
      filter.type = 'bandpass';
      filter.frequency.value = 680;
      filter.Q.value = 1.6;
      lfo.frequency.value = 0.22; // Slow gentle lapping waves
      lfoGain.gain.value = 240;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.048, now + fadeInSec + 0.6);
    } else if (kind === 'desert') {
      filter.type = 'bandpass';
      filter.frequency.value = 460;
      filter.Q.value = 2.6;
      lfo.frequency.value = 0.14; // Distant warm wind gusts
      lfoGain.gain.value = 180;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + fadeInSec + 0.6);
    } else if (kind === 'forest') {
      filter.type = 'bandpass';
      filter.frequency.value = 920;
      filter.Q.value = 1.2;
      lfo.frequency.value = 0.18; // Rustling canopy leaves
      lfoGain.gain.value = 220;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.028, now + fadeInSec + 0.6);
    } else {
      // cave
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      lfo.frequency.value = 0.11;
      lfoGain.gain.value = 70;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.036, now + fadeInSec + 0.6);
    }

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    src.start(now);
    lfo.start(now);
    this.ambienceNodes = { src, gain };
  }

  private scheduleAhead(track: TrackComposition, dest: GainNode): void {
    const ctx = this.ctx;
    if (!ctx || !this.isPlaying || this.trackGain !== dest) return;

    const secPerBeat = 60 / track.bpm;
    const lookaheadSec = 0.55;
    const horizonTime = ctx.currentTime + lookaheadSec;

    while (this.nextLoopStartTime + this.scheduledUntilBeat * secPerBeat < horizonTime) {
      const windowStartBeat = this.scheduledUntilBeat;
      const windowEndBeat = Math.min(track.loopBeats, windowStartBeat + 2);

      for (const n of track.notes) {
        if (n.beat >= windowStartBeat && n.beat < windowEndBeat) {
          const when = this.nextLoopStartTime + n.beat * secPerBeat;
          const durSec = Math.max(0.08, n.dur * secPerBeat);
          this.triggerInstrument(ctx, dest, n.inst, midiToFreq(n.midi), when, durSec, n.vel ?? 0.35);
        }
      }

      for (const p of track.perc) {
        if (p.beat >= windowStartBeat && p.beat < windowEndBeat) {
          const when = this.nextLoopStartTime + p.beat * secPerBeat;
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
    if (inst === 'lute') {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      const ovGain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, when);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, when);
      ovGain.gain.value = 0.22;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(3400, freq * 6.5), when);
      filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.9), when + Math.min(dur, 0.38));

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.45, when + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.14);

      osc.connect(filter);
      overtone.connect(ovGain);
      ovGain.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc.start(when);
      overtone.start(when);
      osc.stop(when + dur + 0.18);
      overtone.stop(when + dur + 0.18);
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
      hGain.gain.value = 0.09;

      // Expressive wooden flute vibrato swells smoothly into longer notes
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.1, when);
      vibGain.gain.setValueAtTime(0.01, when);
      vibGain.gain.linearRampToValueAtTime(freq * 0.0085, when + Math.min(0.28, dur * 0.6));
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2600, when);

      const atk = Math.min(0.08, dur * 0.3);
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

    if (inst === 'piano') {
      // Warm felt piano (Minecraft / Valheim hearth tone)
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, when);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, when);
      g2.gain.value = 0.14;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1750, when);
      filter.frequency.exponentialRampToValueAtTime(620, when + dur + 0.4);

      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.linearRampToValueAtTime(vel * 0.46, when + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.6);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      filter.connect(gain);
      gain.connect(dest);

      osc1.start(when);
      osc2.start(when);
      osc1.stop(when + dur + 0.65);
      osc2.stop(when + dur + 0.65);
      return;
    }

    if (inst === 'waterbell') {
      // Sparkling kalimba / water-droplet marimba
      const osc = ctx.createOscillator();
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sine';
      // Subtle liquid droplet upward micro-chirp on transient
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
      // Crystalline music-box / starlight chime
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
      gain.gain.linearRampToValueAtTime(vel * 0.34, when + 0.006);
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

    if (inst === 'oud') {
      // Exotic warm desert plucked oud (resonant nasal body filter)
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
      return;
    }

    // 'pad' — Lush dual-detuned warm meadow/forest/cave string bed
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, when);
    osc2.frequency.setValueAtTime(freq * 1.0035, when);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(860, when);

    const atk = Math.min(0.65, dur * 0.35);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.linearRampToValueAtTime(vel * 0.24, when + atk);
    gain.gain.setValueAtTime(vel * 0.22, when + Math.max(atk, dur * 0.72));
    gain.gain.exponentialRampToValueAtTime(0.0008, when + dur + 0.45);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc1.start(when);
    osc2.start(when);
    osc1.stop(when + dur + 0.5);
    osc2.stop(when + dur + 0.5);
  }

  private triggerPerc(ctx: AudioContext, dest: GainNode, kind: PercKind, when: number, vel: number): void {
    if (kind === 'bodhran' || kind === 'goblet') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const startF = kind === 'goblet' ? 168 : 118;
      const endF = kind === 'goblet' ? 76 : 52;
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
      // Soft distant rhythmic dwarven forge ping
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(1174.66, when); // D6
      osc2.frequency.setValueAtTime(2489, when); // Metallic overtone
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

    // 'shaker'
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(4200, when);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vel * 0.16, when);
    gain.gain.exponentialRampToValueAtTime(0.0008, when + 0.05);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(dest);
    src.start(when, Math.random() * 1.2, 0.06);
  }
}

export const music = new ZoneMusicEngine();
