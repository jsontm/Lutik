/**
 * Full-length Old-School MapleStory (OSMS / Studio EIM) inspired multi-movement
 * soundtrack compositions for Lutik's flagship towns, fields, dungeons, interiors,
 * and boss encounters.
 *
 * Each composition features:
 * - A signature 4-bar opening Intro (`introBeats: 16`) that plays once on entry
 *   before looping seamlessly across the 28–32 bar main body (60–90 seconds!)
 * - Authentic OSMS acoustic-pop / folk / bossa / crystal-fantasy / symphonic-rock
 *   instrumentation (Rhodes electric piano, vibraphone, pan flute, harmonica,
 *   steel-string guitar, fingered electric bass, fantasia crystal pad, overdrive
 *   electric guitar, and brushed hi-hat / ride / side-stick rimshot grooves)
 * - Expressive legato scoops (`slideFrom` -> MIDI Pitch Bend), countermelodies,
 *   harp glissandos, and nostalgic modal bridges (IVm6 plagal & bVI-bVII-I lifts)
 */

import type {
  ArticulationKind,
  InstrumentKind,
  NoteEvent,
  PercEvent,
  TrackComposition
} from './musicSynth.js';

export type PhraseStep = [midi: number | null, dur: number, vel?: number, articulation?: ArticulationKind];

export interface ChordBar {
  bass: number;
  mid: number[];
  walk?: number;
}

const METRIC_ACCENTS = [1.06, 0.84, 0.94, 0.86, 1.0, 0.85, 0.92, 0.88];

export function addBarArp(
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

export function addBarPad(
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

export function addRolledChord(
  out: NoteEvent[],
  beat: number,
  chordMidis: number[],
  inst: InstrumentKind,
  vel = 0.28,
  dur = 1.4,
  spreadBeats = 0.042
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

export function addHarpGliss(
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

export function addElectricBass(
  out: NoteEvent[],
  barIndex: number,
  bass: number,
  walk?: number,
  style: 'pop_bounce' | 'bossa' | 'lyrical' | 'rock_drive' | 'sustained' = 'pop_bounce',
  vel = 0.38,
  inst: 'ebass' | 'bass' = 'ebass'
): void {
  const b = barIndex * 4;
  const targetWalk = walk ?? bass + 7;
  if (style === 'sustained') {
    out.push({ beat: b, midi: bass, dur: 2.9, vel: vel * 0.92, inst });
    out.push({ beat: b + 3, midi: targetWalk, dur: 0.95, vel: vel * 0.74, inst });
    return;
  }
  if (style === 'bossa') {
    out.push({ beat: b, midi: bass, dur: 1.35, vel, inst });
    out.push({ beat: b + 1.5, midi: bass + 7, dur: 0.45, vel: vel * 0.76, inst });
    out.push({ beat: b + 2.0, midi: bass + 7, dur: 1.35, vel: vel * 0.88, inst });
    out.push({ beat: b + 3.5, midi: targetWalk, dur: 0.45, vel: vel * 0.80, inst });
    return;
  }
  if (style === 'pop_bounce') {
    out.push({ beat: b, midi: bass, dur: 0.85, vel, inst });
    out.push({ beat: b + 1.5, midi: bass + 12, dur: 0.48, vel: vel * 0.76, inst });
    out.push({ beat: b + 2.0, midi: bass + 7, dur: 0.85, vel: vel * 0.86, inst });
    out.push({ beat: b + 3.0, midi: targetWalk, dur: 0.5, vel: vel * 0.82, inst });
    out.push({ beat: b + 3.5, midi: bass + 7, dur: 0.42, vel: vel * 0.72, inst });
    return;
  }
  if (style === 'rock_drive') {
    for (let s = 0; s < 8; s++) {
      const m = s === 7 ? targetWalk : s === 3 || s === 6 ? bass + 7 : bass;
      const accent = s === 0 || s === 4 ? 1.05 : s % 2 === 0 ? 0.92 : 0.78;
      out.push({ beat: b + s * 0.5, midi: m, dur: 0.44, vel: vel * accent, inst });
    }
    return;
  }
  // 'lyrical'
  out.push({ beat: b, midi: bass, dur: 1.85, vel, inst });
  out.push({ beat: b + 2, midi: bass + 7, dur: 1.05, vel: vel * 0.80, inst });
  out.push({ beat: b + 3, midi: targetWalk, dur: 0.95, vel: vel * 0.80, inst });
}

export function addPowerChords(
  out: NoteEvent[],
  barIndex: number,
  bassMidi: number,
  pattern: 'chug' | 'anthem' | 'half_time' = 'chug',
  vel = 0.28
): void {
  const b = barIndex * 4;
  const root = bassMidi + 12;
  const fifth = root + 7;
  const oct = root + 12;
  if (pattern === 'anthem') {
    addRolledChord(out, b, [root, fifth, oct], 'overdrive_guitar', vel, 1.85, 0.02);
    addRolledChord(out, b + 2, [root, fifth, oct], 'overdrive_guitar', vel * 0.92, 1.35, 0.02);
    addRolledChord(out, b + 3.5, [root, fifth], 'overdrive_guitar', vel * 0.84, 0.45, 0.015);
    return;
  }
  if (pattern === 'half_time') {
    addRolledChord(out, b, [root, fifth, oct], 'overdrive_guitar', vel * 1.05, 3.6, 0.025);
    return;
  }
  // 'chug' — rhythmic 8th-note OSMS boss rock pulse
  const hits: Array<[number, number, number]> = [
    [0, 0.85, 1.04],
    [1.0, 0.42, 0.78],
    [1.5, 0.42, 0.86],
    [2.0, 0.85, 0.98],
    [3.0, 0.42, 0.80],
    [3.5, 0.42, 0.90]
  ];
  for (const [off, dur, mult] of hits) {
    out.push({ beat: b + off, midi: root, dur, vel: vel * mult, inst: 'overdrive_guitar' });
    out.push({ beat: b + off + 0.012, midi: fifth, dur, vel: vel * mult * 0.92, inst: 'overdrive_guitar' });
  }
}

export type OsmsGrooveStyle =
  | 'pop_folk'
  | 'bossa_cafe'
  | 'coastal_breeze'
  | 'clockwork'
  | 'symphonic_rock'
  | 'gentle_shimmer';

export function addOsmsGroove(
  perc: PercEvent[],
  bar: number,
  style: OsmsGrooveStyle,
  intensity = 1.0,
  isFillBar = false,
  isSectionStart = false,
  bassMidi = 40
): void {
  const b = bar * 4;
  if (style === 'gentle_shimmer') {
    if (bar % 2 === 0) perc.push({ beat: b, kind: 'triangle', vel: 0.14 * intensity });
    perc.push({ beat: b + 1, kind: 'ride', vel: 0.11 * intensity });
    perc.push({ beat: b + 2.5, kind: 'shaker', vel: 0.10 * intensity });
    perc.push({ beat: b + 3, kind: 'ride', vel: 0.12 * intensity });
    if (isFillBar) perc.push({ beat: b + 3.5, kind: 'chime', midi: 84, vel: 0.22 * intensity });
    return;
  }

  if (style === 'bossa_cafe') {
    // Classic OSMS *Cava Bien / Henesys Shop* acoustic bossa groove
    perc.push({ beat: b, kind: 'kick', vel: 0.26 * intensity });
    perc.push({ beat: b + 1.5, kind: 'kick', vel: 0.17 * intensity });
    perc.push({ beat: b + 2.0, kind: 'kick', vel: 0.24 * intensity });
    perc.push({ beat: b + 3.5, kind: 'kick', vel: 0.18 * intensity });
    // Syncopated 2-bar bossa clave rimshot
    if (bar % 2 === 0) {
      perc.push({ beat: b + 0.5, kind: 'rim', vel: 0.20 * intensity });
      perc.push({ beat: b + 2.0, kind: 'rim', vel: 0.23 * intensity });
      perc.push({ beat: b + 3.5, kind: 'rim', vel: 0.19 * intensity });
    } else {
      perc.push({ beat: b + 1.0, kind: 'rim', vel: 0.22 * intensity });
      perc.push({ beat: b + 2.5, kind: 'rim', vel: 0.20 * intensity });
    }
    for (let s = 0; s < 8; s++) {
      perc.push({
        beat: b + s * 0.5,
        kind: s === 6 && isFillBar ? 'hat_open' : 'ride',
        vel: (s % 2 === 0 ? 0.16 : 0.11) * intensity
      });
    }
    perc.push({ beat: b + 1, kind: 'shaker', vel: 0.13 * intensity });
    perc.push({ beat: b + 3, kind: 'shaker', vel: 0.13 * intensity });
    return;
  }

  if (style === 'pop_folk') {
    // Iconic *Floral Life* upbeat sunlit town square bounce
    perc.push({ beat: b, kind: 'kick', vel: 0.28 * intensity });
    perc.push({ beat: b + 2.5, kind: 'kick', vel: 0.22 * intensity });
    perc.push({ beat: b + 1, kind: 'rim', vel: 0.22 * intensity });
    perc.push({ beat: b + 3, kind: 'snare', vel: 0.20 * intensity });
    for (let s = 0; s < 8; s++) {
      const open = s === 7 && bar % 2 === 1;
      perc.push({
        beat: b + s * 0.5,
        kind: open ? 'hat_open' : 'hat_closed',
        vel: (s % 2 === 0 ? 0.17 : 0.12) * intensity
      });
    }
    perc.push({ beat: b + 1, kind: 'tamb', vel: 0.15 * intensity });
    perc.push({ beat: b + 3, kind: 'tamb', vel: 0.17 * intensity });
    if (isSectionStart) perc.push({ beat: b, kind: 'cymbal', vel: 0.20 * intensity });
    if (isFillBar) {
      perc.push({ beat: b + 3.25, kind: 'wood', midi: 84, vel: 0.18 * intensity });
      perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.20 * intensity });
      perc.push({ beat: b + 3.75, kind: 'rim', vel: 0.22 * intensity });
    }
    return;
  }

  if (style === 'coastal_breeze') {
    // Sunny *Lith Harbor / Victoria Road* traveling rhythm
    perc.push({ beat: b, kind: 'kick', vel: 0.27 * intensity });
    perc.push({ beat: b + 1.5, kind: 'kick', vel: 0.17 * intensity });
    perc.push({ beat: b + 2.5, kind: 'kick', vel: 0.20 * intensity });
    perc.push({ beat: b + 1, kind: 'rim', vel: 0.21 * intensity });
    perc.push({ beat: b + 3, kind: 'snare', vel: 0.19 * intensity });
    for (let s = 0; s < 8; s++) {
      perc.push({
        beat: b + s * 0.5,
        kind: s === 3 ? 'hat_open' : s % 2 === 0 ? 'ride' : 'hat_closed',
        vel: (s % 2 === 0 ? 0.16 : 0.12) * intensity
      });
    }
    if (bar % 2 === 0) perc.push({ beat: b, kind: 'triangle', vel: 0.15 * intensity });
    if (isSectionStart) perc.push({ beat: b, kind: 'cymbal', vel: 0.22 * intensity });
    if (isFillBar) {
      perc.push({ beat: b + 3.5, kind: 'snare', vel: 0.22 * intensity });
      perc.push({ beat: b + 3.75, kind: 'tamb', vel: 0.22 * intensity });
    }
    return;
  }

  if (style === 'clockwork') {
    // Whimsical *Ludibrium* ticking clocktower bounce
    perc.push({ beat: b, kind: 'kick', vel: 0.26 * intensity });
    perc.push({ beat: b + 2, kind: 'kick', vel: 0.22 * intensity });
    perc.push({ beat: b + 1, kind: 'wood', midi: 85, vel: 0.22 * intensity });
    perc.push({ beat: b + 3, kind: 'wood', midi: 79, vel: 0.22 * intensity });
    perc.push({ beat: b + 2, kind: 'rim', vel: 0.20 * intensity });
    for (let s = 0; s < 8; s++) {
      perc.push({
        beat: b + s * 0.5,
        kind: s === 7 ? 'hat_open' : 'hat_closed',
        vel: (s % 2 === 0 ? 0.15 : 0.11) * intensity
      });
    }
    if (bar % 2 === 0) perc.push({ beat: b, kind: 'triangle', vel: 0.16 * intensity });
    if (isFillBar) {
      perc.push({ beat: b + 3.25, kind: 'wood', midi: 86, vel: 0.20 * intensity });
      perc.push({ beat: b + 3.5, kind: 'wood', midi: 82, vel: 0.22 * intensity });
      perc.push({ beat: b + 3.75, kind: 'chime', midi: 86, vel: 0.24 * intensity });
    }
    return;
  }

  // 'symphonic_rock' — *Zakum / Horntail / Warfront* driving rock-orchestral kit!
  perc.push({ beat: b, kind: 'kick', vel: 0.38 * intensity });
  perc.push({ beat: b + 0.5, kind: 'kick', vel: 0.24 * intensity });
  perc.push({ beat: b + 1, kind: 'snare', vel: 0.32 * intensity });
  perc.push({ beat: b + 2, kind: 'kick', vel: 0.36 * intensity });
  perc.push({ beat: b + 2.5, kind: 'kick', vel: 0.28 * intensity });
  perc.push({ beat: b + 3, kind: 'snare', vel: 0.34 * intensity });
  perc.push({ beat: b, kind: 'timpani', midi: bassMidi, vel: 0.42 * intensity });
  perc.push({ beat: b + 2, kind: 'timpani', midi: bassMidi + 7, vel: 0.34 * intensity });
  for (let s = 0; s < 8; s++) {
    perc.push({
      beat: b + s * 0.5,
      kind: s === 6 || s === 7 ? 'hat_open' : 'hat_closed',
      vel: (s % 2 === 0 ? 0.21 : 0.15) * intensity
    });
  }
  if (isSectionStart) perc.push({ beat: b, kind: 'cymbal', vel: 0.36 * intensity });
  if (isFillBar) {
    perc.push({ beat: b + 3.25, kind: 'snare', vel: 0.30 * intensity });
    perc.push({ beat: b + 3.5, kind: 'timpani', midi: bassMidi, vel: 0.44 * intensity });
    perc.push({ beat: b + 3.75, kind: 'snare', vel: 0.35 * intensity });
  }
}

/**
 * Adds a melodic phrase with organic 4-bar dynamic arching, phrase-peak bloom,
 * and automatic expressive legato pitch scoops (`slideFrom`) on singing woodwind,
 * pan flute, harmonica, and violin leaps!
 */
export function addPhrase(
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
      inst === 'panflute' ||
      inst === 'harmonica' ||
      inst === 'oboe' ||
      inst === 'violin' ||
      inst === 'cello');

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
      if (allowGlide && prevMidi !== null && Math.abs(b - prevBeatEnd) < 0.08 && dur >= 0.75) {
        const interval = midi - prevMidi;
        if (interval >= 3 && interval <= 9) {
          slideFrom = midi - 2;
        } else if (interval <= -4 && interval >= -9) {
          slideFrom = midi + 1;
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

export function finalizeTrack(track: TrackComposition): TrackComposition {
  for (const n of track.notes) {
    if (n.beat < 0) n.beat = 0;
    if (n.beat >= track.loopBeats) n.beat = n.beat % track.loopBeats;
    n.midi = Math.max(24, Math.min(108, Math.round(n.midi)));
  }
  for (const p of track.perc) {
    if (p.beat < 0) p.beat = 0;
    if (p.beat >= track.loopBeats) p.beat = p.beat % track.loopBeats;
  }
  return track;
}

// ============================================================================
// 1. LOGIN / TITLE ANTHEM — "Dawn Over Valenhold" (OSMS 36-Bar Overture)
// F Major • 108 BPM • 4-bar Iconic Music-Box Intro + 32-bar Multi-Movement Loop (~80s)
// ============================================================================
export function buildOsmsLobbyTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sparkling Dawn Music-Box Prelude
    { bass: 41, mid: [53, 57, 60, 65], walk: 45 }, // F
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 }, // Csus4 -> F
    // Section A (Bars 4–11): Starfall Motif — Celesta, Pan Flute & Warm Rhodes
    { bass: 41, mid: [53, 57, 60, 65], walk: 45 }, // F
    { bass: 40, mid: [52, 55, 60, 64], walk: 43 }, // C/E
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 45, mid: [53, 57, 60, 65], walk: 41 }, // F/A
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 58, 60, 64], walk: 43 }, // C7
    // Section B (Bars 12–19): Soaring Horizon Chorus — Flute, Violin & Folk-Pop Groove
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bbmaj7
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 43, mid: [53, 58, 62, 65], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 60, 62, 64], walk: 47 }, // C9
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 41, mid: [53, 57, 62, 65], walk: 45 }, // Fadd9
    // Section C (Bars 20–27): Golden Sky Bridge & Nostalgic Bbm6 Plagal Turn
    { bass: 38, mid: [50, 57, 60, 64], walk: 41 }, // Dm9
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 41, mid: [53, 57, 60, 65], walk: 40 }, // F/A
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm9
    { bass: 46, mid: [53, 56, 61, 65], walk: 46 }, // Bbm6 (pure nostalgia!)
    { bass: 41, mid: [53, 57, 60, 65], walk: 43 }, // F
    { bass: 48, mid: [55, 60, 62, 67], walk: 45 }, // Csus4 -> Chorus lift!
    // Section D (Bars 28–35): Grand Dawn Reprise — Full Ensemble Crown
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bbmaj7
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 38, mid: [50, 57, 60, 65], walk: 41 }, // Dm7
    { bass: 43, mid: [53, 58, 62, 67], walk: 45 }, // Gm7
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 46, mid: [53, 58, 62, 65], walk: 41 }, // Bbmaj7
    { bass: 48, mid: [55, 60, 62, 67], walk: 41 }  // C9 -> Bar 4 Dawn!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isA = bar >= 4 && bar < 12;
    const isB = bar >= 12 && bar < 20;
    const isBridge = bar >= 20 && bar < 28;
    const isFinale = bar >= 28;

    addBarArp(
      notes,
      bar,
      ch.mid,
      isIntro || isA ? 'epiano' : 'piano',
      isB || isFinale ? [0, 1, 2, 3, 2, 1, 3, 2] : [0, 2, 1, 3, 2, 1, 2, 3],
      0.5,
      1.25,
      isIntro ? 0.24 : isB || isFinale ? 0.30 : 0.27
    );
    addRolledChord(notes, bar * 4, ch.mid, 'harp', isIntro || isBridge ? 0.30 : 0.24, 2.1, 0.045);
    if (isBridge || isFinale) {
      addBarArp(notes, bar, ch.mid, 'harp', [-1, -1, 1, 2, 3, 4, 3, 2], 0.5, 1.35, 0.25);
    }

    if (!isIntro) {
      addElectricBass(
        notes,
        bar,
        ch.bass,
        ch.walk,
        isB || isFinale ? 'pop_bounce' : isBridge ? 'sustained' : 'lyrical',
        isB || isFinale ? 0.38 : 0.31,
        isBridge ? 'bass' : 'ebass'
      );
    }

    if (isB || isFinale) {
      addRolledChord(notes, bar * 4 + 1, [ch.mid[0], ch.mid[1], ch.mid[2]], 'steel_guitar', 0.22, 0.8, 0.028);
      addRolledChord(notes, bar * 4 + 3, [ch.mid[1], ch.mid[2], ch.mid[3]], 'steel_guitar', 0.20, 0.8, 0.028);
    }

    if (isIntro) {
      addBarPad(notes, bar, [ch.mid[1], ch.mid[3]], 'fantasia', 0.14, 4.3);
      if (bar === 0 || bar === 2) perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.15 });
      if (bar === 3) perc.push({ beat: bar * 4 + 2, kind: 'chime', midi: 81, vel: 0.25 });
    } else if (isA) {
      if (bar % 2 === 0) addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.13, 4.3);
      addBarPad(notes, bar, [ch.mid[1] + 12], 'fantasia', 0.10, 4.2);
      addOsmsGroove(perc, bar, 'gentle_shimmer', 0.9, bar === 11);
    } else if (isB) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.21, 4.3);
      addOsmsGroove(perc, bar, 'coastal_breeze', 0.95, bar === 19, bar === 12);
    } else if (isBridge) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.24, 4.35);
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'choir', 0.17, 4.4);
      if (bar % 2 === 0) {
        perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.28 });
        perc.push({ beat: bar * 4, kind: 'triangle', vel: 0.15 });
      }
      if (bar === 20 || bar === 25) perc.push({ beat: bar * 4, kind: 'chime', midi: 81, vel: 0.24 });
      perc.push({ beat: bar * 4 + 2, kind: 'ride', vel: 0.12 });
    } else {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.24, 4.35);
      addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'choir', 0.15, 4.3);
      addOsmsGroove(perc, bar, 'pop_folk', 1.0, bar === 35, bar === 28);
    }
  });

  addHarpGliss(notes, 14.8, [60, 62, 65, 67, 69, 72, 74, 77], 0.29, 0.12, 1.7);
  addHarpGliss(notes, 46.8, [60, 62, 64, 65, 67, 69, 72, 74, 77], 0.30, 0.12, 1.8);
  addHarpGliss(notes, 110.8, [60, 62, 65, 67, 69, 72, 77, 81], 0.30, 0.12, 1.8);
  addHarpGliss(notes, 142.8, [60, 62, 65, 67, 69, 72, 77, 81], 0.28, 0.12, 1.8);

  // INTRO (0–15): Iconic sparkling music-box celesta & glockenspiel calling Dawn Over Valenhold
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [72, 0.5], [77, 0.5], [79, 0.5], [81, 1.5, 0.46, 'accent'], [84, 1],
      [82, 1], [81, 0.5], [79, 0.5], [77, 2],
      [74, 0.75], [77, 0.75], [81, 1], [79, 1.5],
      [79, 2.5], [76, 0.5], [79, 1]
    ],
    0.42
  );

  // SECTION A (16–47): Starfall Motif on Glockenspiel + singing Pan Flute counter-melody
  addPhrase(
    notes,
    16,
    'glock',
    [
      [72, 0.5], [77, 0.5], [79, 0.5], [81, 1.5, 0.46, 'accent'], [84, 1],
      [81, 0.75], [79, 0.75], [76, 1.5], [79, 1],
      [77, 0.5], [79, 0.5], [81, 1], [74, 1], [77, 1],
      [76, 1.5], [72, 1], [74, 0.5], [76, 1],
      [74, 0.5], [77, 0.5], [82, 1], [81, 1], [79, 1],
      [81, 1.5], [77, 1], [72, 0.5], [77, 1],
      [79, 0.75], [81, 0.75], [82, 1], [81, 0.5], [79, 1],
      [79, 2], [76, 1], [79, 1]
    ],
    0.39
  );
  addPhrase(
    notes,
    24,
    'panflute',
    [
      [null, 2], [69, 1], [74, 1],
      [72, 1.5], [69, 1], [72, 1.5],
      [70, 1.5], [74, 1], [77, 1.5],
      [77, 1.5], [72, 1], [69, 1.5],
      [74, 1.5], [77, 1.5], [74, 1],
      [72, 3], [null, 1]
    ],
    0.34
  );

  // SECTION B (48–79): Soaring Flute + Violin Duet Chorus + Celesta Crown
  const chorusFlute: PhraseStep[] = [
    [82, 1], [81, 0.5], [79, 0.5], [77, 1], [81, 1],
    [79, 1.5], [76, 0.5], [79, 1], [84, 1],
    [84, 1], [81, 0.5], [79, 0.5], [76, 1], [79, 1],
    [77, 1.5], [74, 1], [77, 0.5], [81, 1],
    [79, 0.75], [81, 0.75], [82, 1], [86, 1.5, 0.5, 'accent'],
    [84, 1], [82, 0.5], [81, 0.5], [79, 2],
    [81, 1.5], [79, 0.5], [77, 2],
    [79, 1], [81, 1], [77, 1.5], [null, 0.5]
  ];
  addPhrase(notes, 48, 'flute', chorusFlute, 0.44);
  addPhrase(
    notes,
    48,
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
    0.31
  );

  // SECTION C (80–111): Golden Sky Bridge (Violin + Noble French Horn + Oboe answer)
  addPhrase(
    notes,
    80,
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
    80,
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
    0.31
  );

  // SECTION D (112–143): Radiant Grand Finale Refrain (Flute + Violin + Celesta Sparkle!)
  addPhrase(notes, 112, 'flute', chorusFlute, 0.45);
  addPhrase(notes, 112, 'violin', chorusFlute.map(([m, d, v, a]) => [m !== null ? m - 12 : null, d, v, a]), 0.34);
  addPhrase(
    notes,
    112,
    'celesta',
    [
      [86, 1], [null, 1], [81, 1], [86, 1],
      [84, 1.5], [null, 1.5], [88, 1],
      [88, 1], [null, 1], [84, 1], [81, 1],
      [81, 1.5], [null, 1.5], [84, 1],
      [82, 1.5], [86, 1], [89, 1.5],
      [88, 1.5], [84, 1], [86, 1.5],
      [86, 2], [82, 1], [81, 1],
      [84, 1], [81, 1], [79, 1], [76, 1]
    ],
    0.30
  );

  return finalizeTrack({
    id: 'lobby',
    title: 'Dawn Over Valenhold',
    vibe: 'OSMS overture with celesta, pan flute, Rhodes, concert harp, soaring strings & choir',
    bpm: 108,
    introBeats: 16,
    loopBeats: 144,
    reverbMix: 0.48,
    delayMix: 0.22,
    delayBeats: 0.75,
    sections: [
      { name: 'Dawn Prelude (Intro)', startBeat: 0 },
      { name: 'Starfall Music-Box', startBeat: 16 },
      { name: 'Soaring Horizon Chorus', startBeat: 48 },
      { name: 'Golden Sky Bridge', startBeat: 80 },
      { name: 'Dawn Finale Reprise', startBeat: 112 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 2. VALENHOLD HAVEN — "Floral Square of Valenhold" (OSMS *Floral Life* 36-Bar Anthem)
// G Major • 116 BPM • 4-bar Town-Square Intro + 32-bar Festive Folk-Pop Loop (~74s)
// ============================================================================
export function buildOsmsValenholdTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sunny Marimba, Vibes & Steel Guitar Pickup
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 45, mid: [55, 57, 60, 64], walk: 48 }, // Am7
    { bass: 50, mid: [54, 57, 60, 66], walk: 45 }, // D7 -> G!
    // Section A (Bars 4–11): Floral Square — Wooden Flute, Pizzicato & Crisp Pop-Folk Bounce
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 42, mid: [54, 57, 62, 66], walk: 45 }, // D/F#
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 45, mid: [55, 57, 60, 64], walk: 48 }, // Am7
    { bass: 50, mid: [54, 57, 60, 66], walk: 45 }, // D7
    // Section B (Bars 12–19): Festive Market Square — Harmonica, Accordion & Vibraphone!
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 50, mid: [54, 57, 62, 66], walk: 45 }, // D
    { bass: 47, mid: [54, 59, 62, 66], walk: 43 }, // Bm7
    { bass: 40, mid: [52, 55, 59, 64], walk: 42 }, // Em7
    { bass: 45, mid: [55, 57, 60, 64], walk: 47 }, // Am7
    { bass: 50, mid: [54, 57, 60, 66], walk: 45 }, // D9
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 43, mid: [55, 59, 62, 69], walk: 45 }, // Gadd9
    // Section C (Bars 20–27): Golden Cobblestone Promenade (Warm Rhodes + Nostalgic Cm6!)
    { bass: 48, mid: [55, 60, 64, 69], walk: 47 }, // C6
    { bass: 48, mid: [55, 60, 63, 67], walk: 45 }, // Cm6 (nostalgic bittersweet turn!)
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G/D
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 45, mid: [55, 57, 60, 64], walk: 47 }, // Am7
    { bass: 48, mid: [55, 60, 64, 67], walk: 50 }, // Cmaj7
    { bass: 45, mid: [57, 60, 64, 67], walk: 48 }, // Am9
    { bass: 50, mid: [54, 57, 62, 67], walk: 45 }, // Dsus4 -> Encore!
    // Section D (Bars 28–35): Sunlit Square Encore — Flute + Harmonica + Glockenspiel Joy!
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 42, mid: [54, 57, 62, 66], walk: 45 }, // D/F#
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 48, mid: [55, 60, 64, 67], walk: 50 }, // Cmaj7
    { bass: 50, mid: [54, 57, 62, 66], walk: 45 }, // D
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 50, mid: [54, 57, 60, 66], walk: 43 }  // D7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isPromenade = bar >= 20 && bar < 28;
    const isMarket = (bar >= 12 && bar < 20) || bar >= 28;

    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 3, 2, 3, 1, 2], 0.5, 0.42, isPromenade ? 0.22 : 0.30);
    if (!isPromenade) {
      addBarArp(notes, bar, ch.mid, 'marimba', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 0.36, 0.24);
      addRolledChord(notes, bar * 4 + 0.5, [ch.mid[0], ch.mid[1], ch.mid[2]], 'steel_guitar', 0.23, 0.65, 0.028);
      addRolledChord(notes, bar * 4 + 2.5, [ch.mid[1], ch.mid[2], ch.mid[3]], 'steel_guitar', 0.22, 0.65, 0.028);
    } else {
      addRolledChord(notes, bar * 4, ch.mid, 'epiano', 0.28, 2.2, 0.04);
      addBarArp(notes, bar, ch.mid, 'harp', [0, 2, 1, 3, 2, 1, 2, 3], 0.5, 1.1, 0.26);
    }

    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isPromenade ? 'bossa' : 'pop_bounce', 0.38, 'ebass');
    } else {
      addElectricBass(notes, bar, ch.bass, ch.walk, 'lyrical', 0.30, 'ebass');
    }

    if (isMarket) {
      addRolledChord(notes, bar * 4 + 1, [ch.mid[0], ch.mid[1], ch.mid[2]], 'accordion', 0.21, 0.7, 0.025);
      addRolledChord(notes, bar * 4 + 3, [ch.mid[1], ch.mid[2], ch.mid[3]], 'accordion', 0.20, 0.7, 0.025);
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.14, 4.15);
    } else if (isPromenade) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.17, 4.2);
    }

    addOsmsGroove(
      perc,
      bar,
      isPromenade ? 'bossa_cafe' : 'pop_folk',
      isIntro ? 0.72 : 0.95,
      bar === 3 || bar === 11 || bar === 19 || bar === 27 || bar === 35,
      bar === 4 || bar === 12 || bar === 28
    );
  });

  addHarpGliss(notes, 15.0, [62, 66, 67, 69, 71, 74, 78, 79], 0.27, 0.11, 1.4);
  addHarpGliss(notes, 111.0, [62, 66, 67, 69, 71, 74, 78, 79], 0.28, 0.11, 1.5);

  // INTRO (0–15): Bouncy Vibraphone & Glockenspiel Town-Square Greeting
  addPhrase(
    notes,
    0,
    'vibes',
    [
      [79, 0.5], [78, 0.5], [79, 1], [83, 1], [79, 1],
      [84, 1], [83, 0.5], [81, 0.5], [79, 2],
      [76, 0.5], [79, 0.5], [81, 1], [83, 1], [81, 1],
      [78, 2.5], [74, 0.5], [78, 1]
    ],
    0.40
  );

  // SECTION A (16–47): Sunny Wooden Flute Melody
  const floralThemeA: PhraseStep[] = [
    [79, 0.5], [78, 0.5], [79, 1], [83, 1], [79, 1],
    [78, 0.5], [74, 0.5], [78, 1], [81, 1.5], [null, 0.5],
    [76, 0.5], [79, 0.5], [83, 1], [81, 0.5], [79, 0.5], [76, 1],
    [74, 1.5], [78, 1], [74, 1.5],
    [76, 0.5], [79, 0.5], [84, 1], [83, 1], [81, 1],
    [79, 1], [74, 0.5], [76, 0.5], [79, 2],
    [81, 0.75], [79, 0.75], [76, 0.5], [79, 1], [81, 1],
    [78, 2.5], [null, 1.5]
  ];
  addPhrase(notes, 16, 'flute', floralThemeA, 0.44);

  // SECTION B (48–79): Festive Market — Sunny Harmonica Lead + Twinkling Vibes Counter!
  addPhrase(
    notes,
    48,
    'harmonica',
    [
      [76, 0.5], [79, 0.5], [84, 1.5, 0.46, 'accent'], [83, 0.5], [79, 1],
      [81, 1.5], [78, 0.5], [74, 1], [78, 1],
      [79, 0.5], [83, 0.5], [86, 1.5], [83, 0.5], [79, 1],
      [76, 2], [79, 1], [83, 1],
      [84, 1], [83, 0.5], [81, 0.5], [79, 1], [76, 1],
      [78, 1.5], [81, 1], [78, 1.5],
      [79, 1], [83, 1], [86, 1.5], [83, 0.5],
      [79, 2.5], [null, 1.5]
    ],
    0.42
  );
  addPhrase(
    notes,
    48,
    'vibes',
    [
      [null, 2], [88, 1], [84, 1],
      [86, 1], [81, 1], [null, 2],
      [null, 2], [86, 1], [83, 1],
      [83, 1], [79, 1], [null, 2],
      [84, 1], [null, 1], [81, 1], [76, 1],
      [78, 1.5], [81, 1], [86, 1.5],
      [83, 1], [86, 1], [91, 1.5], [null, 0.5],
      [86, 2], [null, 2]
    ],
    0.30
  );

  // SECTION C (80–111): Golden Cobblestone Promenade — Singing Solo Violin + Warm Flute Answer
  addPhrase(
    notes,
    80,
    'violin',
    [
      [84, 1.5], [83, 0.5], [79, 1], [76, 1],
      [84, 1.5], [82, 0.5], [79, 2],
      [83, 1.5], [79, 0.5], [74, 1], [79, 1],
      [76, 2.5], [null, 1.5],
      [81, 1], [79, 0.5], [76, 0.5], [79, 1], [81, 1],
      [84, 1.5], [83, 0.5], [79, 2],
      [81, 1.5], [79, 1], [76, 1.5],
      [78, 2.5], [74, 0.5], [78, 1]
    ],
    0.40
  );

  // SECTION D (112–143): Jubilant Encore — Flute + Harmonica Harmony + Glock Sparkle
  addPhrase(notes, 112, 'flute', floralThemeA, 0.45);
  addPhrase(
    notes,
    112,
    'harmonica',
    [
      [74, 1], [79, 1], [78, 1], [74, 1],
      [74, 1.5], [71, 1], [74, 1.5],
      [71, 1], [76, 1], [74, 1], [71, 1],
      [71, 1.5], [74, 1], [71, 1.5],
      [72, 1], [76, 1], [79, 1], [76, 1],
      [74, 1.5], [78, 1], [74, 1.5],
      [79, 1], [74, 1], [79, 1], [83, 1],
      [81, 2.5], [null, 1.5]
    ],
    0.31
  );

  return finalizeTrack({
    id: 'valenhold',
    title: 'Floral Square of Valenhold',
    vibe: 'Sunlit OSMS town square flute, harmonica, accordion, steel guitar, vibes & crisp folk-pop groove',
    bpm: 116,
    introBeats: 16,
    loopBeats: 144,
    reverbMix: 0.36,
    delayMix: 0.14,
    delayBeats: 0.5,
    swing: 0.045,
    sections: [
      { name: 'Morning Bell Intro', startBeat: 0 },
      { name: 'Floral Square', startBeat: 16 },
      { name: 'Festive Market', startBeat: 48 },
      { name: 'Cobblestone Promenade', startBeat: 80 },
      { name: 'Sunlit Square Encore', startBeat: 112 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 3. STARFALL ISLE — "Breeze of Starfall Isle" (OSMS *Lith Harbor* 32-Bar Coastal Theme)
// C Major • 112 BPM • 4-bar Sea-Glass Intro + 28-bar Coastal Adventure Loop (~69s)
// ============================================================================
export function buildOsmsStarfallDawnTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sea-Glass Celesta & Steel Guitar Wave
    { bass: 48, mid: [60, 64, 67, 72], walk: 47 }, // C
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 45, mid: [57, 60, 64, 67], walk: 43 }, // Am7
    { bass: 43, mid: [55, 59, 62, 67], walk: 48 }, // G
    // Section A (Bars 4–11): Sunlit Harbor — Breathy Pan Flute & Steel Guitar Bounce
    { bass: 48, mid: [60, 64, 67, 72], walk: 47 }, // C
    { bass: 47, mid: [55, 59, 62, 67], walk: 45 }, // G/B
    { bass: 45, mid: [57, 60, 64, 67], walk: 43 }, // Am7
    { bass: 43, mid: [55, 60, 64, 67], walk: 41 }, // C/G
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 40, mid: [52, 55, 59, 64], walk: 45 }, // Em7
    { bass: 38, mid: [50, 53, 57, 60], walk: 43 }, // Dm7
    { bass: 43, mid: [55, 59, 62, 65], walk: 48 }, // G7
    // Section B (Bars 12–19): Open Sails Chorus — Sunny Harmonica + Accordion + Flute!
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 43, mid: [55, 59, 62, 67], walk: 40 }, // G
    { bass: 40, mid: [52, 55, 59, 64], walk: 45 }, // Em7
    { bass: 45, mid: [57, 60, 64, 67], walk: 43 }, // Am7
    { bass: 38, mid: [50, 53, 57, 60], walk: 41 }, // Dm7
    { bass: 43, mid: [55, 59, 62, 65], walk: 47 }, // G7
    { bass: 48, mid: [60, 64, 67, 72], walk: 43 }, // C
    { bass: 48, mid: [60, 64, 67, 74], walk: 45 }, // Cadd9
    // Section C (Bars 20–31): Horizon Bridge & Joyful Departure Reprise
    { bass: 41, mid: [53, 57, 60, 64], walk: 41 }, // Fmaj7
    { bass: 41, mid: [53, 56, 60, 63], walk: 43 }, // Fm7 (coastal sunset chill!)
    { bass: 40, mid: [52, 55, 59, 64], walk: 45 }, // Em7
    { bass: 45, mid: [57, 60, 64, 67], walk: 43 }, // Am7
    { bass: 38, mid: [50, 53, 57, 60], walk: 43 }, // Dm7
    { bass: 43, mid: [55, 59, 62, 67], walk: 47 }, // G
    { bass: 48, mid: [60, 64, 67, 72], walk: 43 }, // C
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 43, mid: [55, 59, 62, 67], walk: 48 }, // G
    { bass: 48, mid: [60, 64, 67, 72], walk: 45 }, // C
    { bass: 43, mid: [55, 59, 62, 65], walk: 48 }  // G7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isChorus = (bar >= 12 && bar < 20) || bar >= 26;
    const isSunset = bar >= 20 && bar < 26;

    addRolledChord(notes, bar * 4, [ch.mid[0], ch.mid[1], ch.mid[2]], 'steel_guitar', 0.27, 1.0, 0.03);
    addRolledChord(notes, bar * 4 + 2, [ch.mid[1], ch.mid[2], ch.mid[3]], 'steel_guitar', 0.24, 0.9, 0.03);
    addBarArp(notes, bar, ch.mid, isSunset ? 'epiano' : 'harp', [0, 2, 1, 3, 2, 1, 2, 3], 0.5, 1.15, 0.24);

    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isSunset ? 'bossa' : 'pop_bounce', 0.37, 'ebass');
    }

    if (isChorus) {
      addRolledChord(notes, bar * 4 + 1, [ch.mid[0], ch.mid[1], ch.mid[2]], 'accordion', 0.20, 0.75, 0.024);
      addRolledChord(notes, bar * 4 + 3, [ch.mid[1], ch.mid[2], ch.mid[3]], 'accordion', 0.19, 0.75, 0.024);
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.16, 4.2);
    } else if (isSunset) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.19, 4.25);
      addBarPad(notes, bar, [ch.mid[1] + 12], 'fantasia', 0.11, 4.2);
    }

    addOsmsGroove(
      perc,
      bar,
      isIntro ? 'gentle_shimmer' : isSunset ? 'bossa_cafe' : 'coastal_breeze',
      isIntro ? 0.75 : 0.95,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26
    );
  });

  addHarpGliss(notes, 14.8, [60, 62, 64, 67, 69, 72, 74, 76], 0.28, 0.11, 1.5);
  addHarpGliss(notes, 102.8, [60, 62, 64, 67, 69, 72, 76, 79], 0.28, 0.11, 1.5);

  // INTRO (0–15): Sparkling Celesta Sea-Glass Arpeggio
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [72, 0.5], [76, 0.5], [79, 1], [84, 1], [79, 1],
      [81, 1], [79, 0.5], [76, 0.5], [72, 2],
      [76, 0.5], [79, 0.5], [81, 1], [79, 1], [76, 1],
      [74, 2.5], [79, 1.5]
    ],
    0.40
  );

  // SECTION A (16–47): Breezy Pan Flute Coastal Melody
  addPhrase(
    notes,
    16,
    'panflute',
    [
      [76, 0.5], [79, 0.5], [84, 1.5, 0.46, 'accent'], [83, 0.5], [79, 1],
      [79, 1], [76, 0.5], [74, 0.5], [79, 2],
      [76, 0.5], [79, 0.5], [81, 1], [79, 1], [76, 1],
      [72, 2], [74, 1], [76, 1],
      [77, 1], [76, 0.5], [74, 0.5], [72, 1], [77, 1],
      [76, 1.5], [79, 1], [76, 1.5],
      [74, 0.5], [76, 0.5], [77, 1], [79, 1], [81, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.44
  );

  // SECTION B (48–79): Open Sails Chorus — Sunny Harmonica + Flute Harmony
  addPhrase(
    notes,
    48,
    'harmonica',
    [
      [81, 1], [84, 1], [81, 0.5], [79, 0.5], [77, 1],
      [79, 1.5], [74, 0.5], [79, 2],
      [79, 0.5], [83, 0.5], [86, 1.5], [83, 0.5], [79, 1],
      [81, 2], [76, 1], [79, 1],
      [77, 1], [76, 0.5], [74, 0.5], [77, 1], [81, 1],
      [79, 1.5], [74, 1], [79, 1.5],
      [84, 1.5, 0.48, 'accent'], [83, 0.5], [79, 2],
      [81, 1], [79, 1], [76, 1.5], [null, 0.5]
    ],
    0.42
  );
  addPhrase(
    notes,
    48,
    'flute',
    [
      [null, 2], [84, 1], [81, 1],
      [83, 1.5], [79, 1], [null, 1.5],
      [null, 2], [86, 1], [83, 1],
      [84, 2], [null, 2],
      [81, 1], [null, 1], [77, 1], [81, 1],
      [83, 1.5], [79, 1], [83, 1.5],
      [88, 1.5], [86, 0.5], [84, 2],
      [84, 1], [83, 1], [79, 1.5], [null, 0.5]
    ],
    0.31
  );

  // SECTION C (80–127): Harbor Sunset Violin Bridge -> Joyful Flute & Vibes Departure
  addPhrase(
    notes,
    80,
    'violin',
    [
      [81, 1.5], [79, 0.5], [77, 1], [72, 1],
      [80, 1.5], [79, 0.5], [77, 2],
      [79, 1.5], [76, 0.5], [71, 1], [76, 1],
      [79, 2], [81, 1], [79, 1],
      [77, 1.5], [76, 0.5], [74, 1], [77, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.41
  );
  addPhrase(
    notes,
    104,
    'flute',
    [
      [76, 0.5], [79, 0.5], [84, 1.5, 0.48, 'accent'], [83, 0.5], [79, 1],
      [81, 1], [79, 0.5], [76, 0.5], [74, 2],
      [77, 0.5], [81, 0.5], [84, 1.5], [81, 0.5], [77, 1],
      [79, 1.5], [83, 1], [86, 1.5],
      [84, 2], [79, 1], [76, 1],
      [74, 2.5], [null, 1.5]
    ],
    0.44
  );

  return finalizeTrack({
    id: 'starfall_dawn',
    title: 'Breeze of Starfall Isle',
    vibe: 'Sunlit coastal pan flute, harmonica, steel guitar, sea-glass celesta & breezy harbor groove',
    bpm: 112,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.42,
    delayMix: 0.16,
    delayBeats: 0.75,
    swing: 0.03,
    sections: [
      { name: 'Sea-Glass Intro', startBeat: 0 },
      { name: 'Sunlit Harbor', startBeat: 16 },
      { name: 'Open Sails Chorus', startBeat: 48 },
      { name: 'Sunset Pier Bridge', startBeat: 80 },
      { name: 'Fair Winds Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 4. WHISPERING MEADOWS — "Breeze Over Greenhill" (OSMS *Victoria Road* 32-Bar Field)
// D Major • 108 BPM • 4-bar Acoustic Trail Intro + 28-bar Pastoral Adventure (~71s)
// ============================================================================
export function buildOsmsMeadowsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sunlit Trailhead Guitar & Vibes
    { bass: 38, mid: [50, 54, 57, 62], walk: 42 }, // D
    { bass: 43, mid: [55, 59, 62, 66], walk: 45 }, // Gmaj7
    { bass: 40, mid: [52, 55, 59, 62], walk: 45 }, // Em7
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 }, // A
    // Section A (Bars 4–11): Greenhill Trail — Pan Flute & Oboe Duet
    { bass: 38, mid: [50, 54, 57, 62], walk: 42 }, // D
    { bass: 45, mid: [52, 57, 61, 64], walk: 47 }, // A
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 42, mid: [54, 57, 61, 66], walk: 43 }, // F#m7
    { bass: 43, mid: [55, 59, 62, 66], walk: 45 }, // Gmaj7
    { bass: 38, mid: [50, 54, 57, 62], walk: 40 }, // D/F#
    { bass: 40, mid: [52, 55, 59, 62], walk: 45 }, // Em7
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 }, // A7
    // Section B (Bars 12–19): Open Sky Hunting Chorus — Flute + Violin + Harmonica
    { bass: 43, mid: [55, 59, 62, 66], walk: 45 }, // Gmaj7
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 }, // A
    { bass: 42, mid: [54, 57, 61, 66], walk: 47 }, // F#m7
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 40, mid: [52, 55, 59, 62], walk: 43 }, // Em7
    { bass: 45, mid: [52, 57, 61, 64], walk: 47 }, // A7
    { bass: 38, mid: [50, 54, 57, 62], walk: 45 }, // D
    { bass: 38, mid: [50, 54, 59, 62], walk: 43 }, // D6
    // Section C (Bars 20–31): Clover Brook Rhodes Solo -> Sunlit Finale
    { bass: 43, mid: [55, 59, 62, 66], walk: 43 }, // Gmaj7
    { bass: 43, mid: [55, 58, 62, 65], walk: 45 }, // Gm7 (warm meadow breeze!)
    { bass: 38, mid: [50, 54, 57, 62], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 40, mid: [52, 55, 59, 62], walk: 45 }, // Em7
    { bass: 45, mid: [52, 57, 61, 64], walk: 42 }, // A
    { bass: 43, mid: [55, 59, 62, 66], walk: 45 }, // Gmaj7
    { bass: 45, mid: [52, 57, 61, 64], walk: 47 }, // A
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 40, mid: [52, 55, 59, 62], walk: 45 }, // Em7
    { bass: 43, mid: [55, 59, 62, 66], walk: 45 }, // Gmaj7
    { bass: 45, mid: [52, 57, 61, 64], walk: 38 }  // A7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isChorus = (bar >= 12 && bar < 20) || bar >= 26;
    const isBrook = bar >= 20 && bar < 26;

    addBarArp(notes, bar, ch.mid, 'steel_guitar', [0, 1, 2, 3, 2, 1, 2, 3], 0.5, 0.9, 0.28);
    addRolledChord(notes, bar * 4, ch.mid, 'epiano', isBrook ? 0.30 : 0.22, 2.0, 0.04);
    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isBrook ? 'bossa' : 'pop_bounce', 0.37, 'ebass');
    }
    if (isChorus || isBrook) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', isChorus ? 0.17 : 0.15, 4.2);
    }
    addOsmsGroove(
      perc,
      bar,
      isIntro ? 'gentle_shimmer' : isBrook ? 'bossa_cafe' : 'coastal_breeze',
      isIntro ? 0.72 : 0.95,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26
    );
  });

  addHarpGliss(notes, 15.0, [57, 61, 62, 64, 66, 69, 73, 74], 0.26, 0.11, 1.4);

  // INTRO (0–15): Sunny Vibes & Pan Flute Trail Call
  addPhrase(
    notes,
    0,
    'vibes',
    [
      [74, 0.5], [78, 0.5], [81, 1], [78, 1], [74, 1],
      [79, 1], [78, 0.5], [76, 0.5], [74, 2],
      [71, 0.5], [74, 0.5], [76, 1], [79, 1], [76, 1],
      [73, 2.5], [76, 1.5]
    ],
    0.38
  );

  // SECTION A (16–47): Pastoral Pan Flute + Oboe Answer
  addPhrase(
    notes,
    16,
    'panflute',
    [
      [74, 0.5], [76, 0.5], [78, 1.5, 0.45, 'accent'], [81, 0.5], [78, 1],
      [76, 1.5], [73, 0.5], [76, 2],
      [74, 0.5], [78, 0.5], [83, 1.5], [81, 0.5], [78, 1],
      [73, 2], [76, 1], [78, 1],
      [79, 1], [78, 0.5], [76, 0.5], [74, 1], [71, 1],
      [74, 1.5], [78, 1], [74, 1.5],
      [76, 0.75], [78, 0.75], [79, 1], [76, 1.5],
      [73, 2.5], [null, 1.5]
    ],
    0.43
  );
  addPhrase(
    notes,
    24,
    'oboe',
    [
      [null, 2], [71, 1], [74, 1],
      [73, 1.5], [69, 1], [73, 1.5],
      [71, 1.5], [74, 1], [79, 1.5],
      [74, 2], [69, 2],
      [71, 1.5], [74, 1], [76, 1.5],
      [76, 2.5], [null, 1.5]
    ],
    0.29
  );

  // SECTION B (48–79): Open-Sky Chorus — Flute + Singing Violin + Harmonica Accents
  const meadowsChorus: PhraseStep[] = [
    [79, 1], [83, 1], [86, 1.5, 0.48, 'accent'], [83, 0.5],
    [81, 1.5], [76, 0.5], [81, 2],
    [81, 0.5], [78, 0.5], [73, 1], [78, 1], [81, 1],
    [83, 2], [78, 1], [74, 1],
    [76, 1], [79, 1], [83, 1], [81, 1],
    [76, 1.5], [79, 1], [81, 1.5],
    [86, 2, 0.48, 'accent'], [81, 1], [78, 1],
    [74, 2.5], [null, 1.5]
  ];
  addPhrase(notes, 48, 'flute', meadowsChorus, 0.44);
  addPhrase(
    notes,
    48,
    'violin',
    [
      [71, 2], [74, 2],
      [73, 2], [76, 2],
      [73, 2], [78, 2],
      [74, 2], [71, 2],
      [71, 2], [74, 2],
      [73, 2], [76, 2],
      [78, 2], [74, 2],
      [74, 2.5], [null, 1.5]
    ],
    0.31
  );

  // SECTION C (80–127): Clover Brook Vibes & Harmonica Solo -> Sunlit Chorus Reprise
  addPhrase(
    notes,
    80,
    'harmonica',
    [
      [79, 1.5], [78, 0.5], [74, 1], [71, 1],
      [77, 1.5], [74, 0.5], [70, 2],
      [74, 1.5], [78, 0.5], [81, 2],
      [83, 1.5], [81, 0.5], [78, 2],
      [76, 1], [79, 1], [83, 1.5], [81, 0.5],
      [76, 2.5], [null, 1.5]
    ],
    0.40
  );
  addPhrase(
    notes,
    104,
    'flute',
    [
      [79, 1], [83, 1], [86, 1.5, 0.48, 'accent'], [83, 0.5],
      [81, 1.5], [76, 0.5], [81, 2],
      [83, 1], [81, 0.5], [78, 0.5], [74, 1], [78, 1],
      [76, 1.5], [79, 1], [83, 1.5],
      [86, 1.5], [83, 0.5], [79, 2],
      [81, 2.5], [null, 1.5]
    ],
    0.45
  );

  return finalizeTrack({
    id: 'meadows',
    title: 'Breeze Over Greenhill',
    vibe: 'Sunny OSMS hunting-field pan flute, steel guitar, Rhodes, harmonica, vibes & breezy ride groove',
    bpm: 108,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.42,
    delayMix: 0.16,
    delayBeats: 0.75,
    sections: [
      { name: 'Trailhead Intro', startBeat: 0 },
      { name: 'Greenhill Trail', startBeat: 16 },
      { name: 'Open Sky Chorus', startBeat: 48 },
      { name: 'Clover Brook Solo', startBeat: 80 },
      { name: 'Sunlit Road Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 5. MIRRORLAKE SHORES — "Silverlake Ripple" (OSMS *Ellinia / Missing You* 32-Bar Ballad)
// A Major • 88 BPM • 4-bar Waterbell Intro + 28-bar Dreamy Rhodes & Pan Flute (~87s)
// ============================================================================
export function buildOsmsMirrorlakeTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sparkling Waterbell & Harp Ripples
    { bass: 45, mid: [57, 61, 64, 69], walk: 44 }, // A
    { bass: 38, mid: [50, 57, 61, 66], walk: 40 }, // Dmaj7
    { bass: 42, mid: [54, 57, 61, 64], walk: 40 }, // F#m7
    { bass: 40, mid: [52, 56, 59, 64], walk: 45 }, // E
    // Section A (Bars 4–11): Morning Mist — Rhodes, Pan Flute & Fantasia Halo
    { bass: 45, mid: [57, 61, 64, 69], walk: 44 }, // A
    { bass: 44, mid: [56, 59, 64, 68], walk: 42 }, // E/G#
    { bass: 42, mid: [54, 57, 61, 64], walk: 40 }, // F#m7
    { bass: 40, mid: [52, 57, 61, 64], walk: 38 }, // A/E
    { bass: 38, mid: [50, 57, 61, 66], walk: 42 }, // Dmaj7
    { bass: 49, mid: [56, 61, 64, 68], walk: 47 }, // C#m7
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm7
    { bass: 40, mid: [52, 56, 59, 62], walk: 45 }, // E7
    // Section B (Bars 12–19): Moonlit Reflection Chorus — Singing Violin + Flute + Choir
    { bass: 38, mid: [50, 57, 61, 66], walk: 40 }, // Dmaj7
    { bass: 40, mid: [52, 56, 59, 64], walk: 49 }, // E
    { bass: 49, mid: [56, 61, 64, 68], walk: 42 }, // C#m7
    { bass: 42, mid: [54, 57, 61, 64], walk: 40 }, // F#m7
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm7
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 }, // E
    { bass: 45, mid: [57, 61, 64, 69], walk: 40 }, // A
    { bass: 45, mid: [57, 61, 64, 71], walk: 42 }, // Amaj9
    // Section C (Bars 20–31): Starlight Water Bridge (Dm6 Plagal!) -> Tender Reprise
    { bass: 38, mid: [50, 57, 61, 66], walk: 38 }, // Dmaj7
    { bass: 38, mid: [50, 57, 60, 65], walk: 40 }, // Dm7 (achingly nostalgic!)
    { bass: 45, mid: [57, 61, 64, 69], walk: 44 }, // A
    { bass: 42, mid: [54, 57, 61, 64], walk: 47 }, // F#m7
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm7
    { bass: 40, mid: [52, 56, 59, 64], walk: 44 }, // E
    { bass: 38, mid: [50, 57, 61, 66], walk: 40 }, // Dmaj7
    { bass: 40, mid: [52, 56, 59, 64], walk: 42 }, // E
    { bass: 42, mid: [54, 57, 61, 64], walk: 47 }, // F#m7
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm7
    { bass: 38, mid: [50, 57, 61, 66], walk: 40 }, // Dmaj7
    { bass: 40, mid: [52, 56, 59, 64], walk: 45 }  // E -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isChorus = (bar >= 12 && bar < 20) || bar >= 26;
    const isBridge = bar >= 20 && bar < 26;

    addBarArp(notes, bar, ch.mid, 'harp', [0, 1, 2, 3, 2, 1, 3, 2], 0.5, 1.5, isIntro ? 0.27 : 0.24);
    addRolledChord(notes, bar * 4, ch.mid, 'epiano', isBridge ? 0.30 : 0.25, 3.2, 0.055);
    addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'fantasia', isIntro ? 0.13 : 0.11, 4.35);

    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isChorus ? 'lyrical' : 'sustained', 0.32, 'ebass');
    }
    if (isChorus || isBridge) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isChorus ? 0.20 : 0.16, 4.35);
      if (isChorus) addBarPad(notes, bar, [ch.mid[1] + 12], 'choir', 0.13, 4.35);
    }

    addOsmsGroove(perc, bar, 'gentle_shimmer', isChorus ? 0.95 : 0.72, bar === 11 || bar === 19 || bar === 31);
  });

  addHarpGliss(notes, 14.8, [57, 59, 61, 64, 66, 69, 73, 76], 0.28, 0.12, 1.9);
  addHarpGliss(notes, 102.8, [57, 59, 61, 64, 66, 69, 73, 76], 0.27, 0.12, 1.9);

  // INTRO (0–15): Crystalline Waterbell Droplets
  addPhrase(
    notes,
    0,
    'waterbell',
    [
      [81, 1], [76, 0.5], [73, 0.5], [76, 1], [81, 1],
      [78, 1.5], [76, 0.5], [73, 2],
      [73, 1], [76, 0.5], [81, 0.5], [85, 2],
      [83, 3], [null, 1]
    ],
    0.36
  );

  // SECTION A (16–47): Dreamy Breathy Pan Flute + Waterbell Echo
  addPhrase(
    notes,
    16,
    'panflute',
    [
      [76, 1], [81, 1.5, 0.44, 'accent'], [80, 0.5], [76, 1],
      [76, 1.5], [71, 0.5], [76, 2],
      [73, 1], [76, 1], [81, 1.5], [78, 0.5],
      [76, 2.5], [null, 1.5],
      [78, 1], [76, 0.5], [73, 0.5], [78, 1], [81, 1],
      [80, 1.5], [76, 1], [73, 1.5],
      [74, 1], [76, 1], [78, 1], [81, 1],
      [80, 3], [null, 1]
    ],
    0.42
  );

  // SECTION B (48–79): Soaring Solo Violin + Flute Duet over Choir
  addPhrase(
    notes,
    48,
    'violin',
    [
      [78, 1], [81, 1], [85, 1.5, 0.46, 'accent'], [83, 0.5],
      [80, 1.5], [76, 0.5], [80, 2],
      [80, 1], [83, 1], [85, 1.5], [81, 0.5],
      [78, 2.5], [null, 1.5],
      [74, 1], [78, 1], [81, 1], [78, 1],
      [80, 1.5], [76, 1], [83, 1.5],
      [81, 2.5], [76, 1.5],
      [81, 3], [null, 1]
    ],
    0.42
  );
  addPhrase(
    notes,
    48,
    'flute',
    [
      [null, 2], [81, 1], [78, 1],
      [76, 2], [83, 2],
      [null, 2], [88, 1], [85, 1],
      [81, 2.5], [null, 1.5],
      [78, 1.5], [74, 1], [78, 1.5],
      [76, 2], [80, 2],
      [85, 2], [81, 2],
      [85, 2.5], [null, 1.5]
    ],
    0.31
  );

  // SECTION C (80–127): Nostalgic Vibraphone & Waterbell Bridge -> Pan Flute Dawn
  addPhrase(
    notes,
    80,
    'vibes',
    [
      [81, 1.5], [78, 0.5], [73, 1], [78, 1],
      [81, 1.5], [77, 0.5], [72, 2],
      [76, 1.5], [81, 0.5], [85, 2],
      [81, 1.5], [78, 0.5], [73, 2],
      [74, 1], [78, 1], [81, 1.5], [78, 0.5],
      [80, 3], [null, 1]
    ],
    0.38
  );
  addPhrase(
    notes,
    104,
    'panflute',
    [
      [78, 1], [81, 1.5, 0.45, 'accent'], [85, 1.5],
      [83, 2], [80, 1], [76, 1],
      [78, 1.5], [81, 0.5], [76, 2],
      [74, 1], [78, 1], [81, 1], [78, 1],
      [78, 2], [81, 2],
      [80, 3], [null, 1]
    ],
    0.42
  );

  return finalizeTrack({
    id: 'mirrorlake',
    title: 'Silverlake Ripple',
    vibe: 'Dreamy Ellinia-style Rhodes, waterbells, pan flute, concert harp, fantasia pad & singing violin',
    bpm: 88,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.58,
    delayMix: 0.28,
    delayBeats: 0.75,
    sections: [
      { name: 'Waterbell Ripples (Intro)', startBeat: 0 },
      { name: 'Morning Mist', startBeat: 16 },
      { name: 'Moonlit Reflection', startBeat: 48 },
      { name: 'Starlight Bridge', startBeat: 80 },
      { name: 'Silver Dawn Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 6. WHISPERWOOD GLADE — "Emerald Canopy Whispers" (OSMS *Ellinia Forest* 32-Bar)
// E Minor / G Major • 110 BPM • 4-bar Sprite Vibes Intro + 28-bar Forest Bounce (~70s)
// ============================================================================
export function buildOsmsWhisperwoodTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sparkling Vibes & Marimba Sprites
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm7
    // Section A (Bars 4–11): Enchanted Grove — Flute, Marimba & Bossa Forest Groove
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 47, mid: [54, 59, 62, 66], walk: 45 }, // Bm7
    { bass: 45, mid: [52, 57, 60, 64], walk: 43 }, // Am7
    { bass: 40, mid: [52, 55, 59, 64], walk: 42 }, // Em7
    { bass: 42, mid: [54, 57, 60, 64], walk: 47 }, // F#m7b5
    { bass: 47, mid: [54, 57, 59, 63], walk: 40 }, // B7
    // Section B (Bars 12–19): Sunbeam Clearing (Bright G Major Lift!)
    { bass: 43, mid: [55, 59, 62, 67], walk: 42 }, // G
    { bass: 50, mid: [54, 57, 62, 66], walk: 47 }, // D
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 45, mid: [52, 57, 60, 64], walk: 47 }, // Am7
    { bass: 47, mid: [54, 59, 62, 66], walk: 48 }, // Bm7
    { bass: 48, mid: [55, 60, 64, 67], walk: 50 }, // Cmaj7
    { bass: 50, mid: [54, 57, 62, 66], walk: 40 }, // D -> Forest Mystery
    // Section C (Bars 20–31): Ancient Boughs Bridge -> Emerald Reprise
    { bass: 45, mid: [52, 57, 60, 64], walk: 48 }, // Am9
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em9
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm7
    { bass: 45, mid: [52, 57, 60, 64], walk: 47 }, // Am7
    { bass: 47, mid: [54, 57, 59, 63], walk: 40 }, // B7
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64, 67], walk: 50 }, // Cmaj7
    { bass: 50, mid: [54, 57, 62, 66], walk: 47 }, // D
    { bass: 45, mid: [52, 57, 60, 64], walk: 47 }, // Am7
    { bass: 47, mid: [54, 57, 59, 63], walk: 40 }  // B7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isSunbeam = bar >= 12 && bar < 20;
    const isMystery = bar >= 20 && bar < 26;

    addBarArp(notes, bar, ch.mid, 'marimba', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 0.42, 0.25);
    addRolledChord(notes, bar * 4, ch.mid, 'epiano', 0.24, 2.2, 0.04);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, -1, 2, -1, 1, -1, 3, -1], 0.5, 0.38, 0.26);
    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isSunbeam ? 'pop_bounce' : 'bossa', 0.36, 'ebass');
    }
    if (isSunbeam || isMystery) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.16, 4.2);
      addBarPad(notes, bar, [ch.mid[1] + 12], 'fantasia', 0.11, 4.2);
    }
    addOsmsGroove(
      perc,
      bar,
      isIntro ? 'gentle_shimmer' : isSunbeam ? 'pop_folk' : 'bossa_cafe',
      isIntro ? 0.72 : 0.92,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26
    );
  });

  // INTRO (0–15): Sprite Vibraphone Call
  addPhrase(
    notes,
    0,
    'vibes',
    [
      [76, 0.5], [79, 0.5], [83, 1], [79, 1], [76, 1],
      [84, 1], [83, 0.5], [79, 0.5], [76, 2],
      [76, 0.5], [79, 0.5], [81, 1], [79, 1], [76, 1],
      [74, 2.5], [78, 1.5]
    ],
    0.39
  );

  // SECTION A (16–47): Playful Forest Flute & Pan Flute Leapfrog
  addPhrase(
    notes,
    16,
    'flute',
    [
      [76, 0.5], [79, 0.5], [83, 1.5, 0.45, 'accent'], [81, 0.5], [79, 1],
      [79, 1], [74, 0.5], [76, 0.5], [79, 2],
      [84, 1], [83, 0.5], [79, 0.5], [76, 1], [79, 1],
      [78, 2], [74, 1], [78, 1],
      [81, 1], [79, 0.5], [76, 0.5], [72, 1], [76, 1],
      [79, 1.5], [76, 1], [71, 1.5],
      [72, 1], [76, 1], [79, 1], [81, 1],
      [78, 2.5], [null, 1.5]
    ],
    0.43
  );

  // SECTION B (48–79): Bright G-Major Sunbeam Clearing (Pan Flute + Vibes Harmony)
  addPhrase(
    notes,
    48,
    'panflute',
    [
      [79, 0.5], [83, 0.5], [86, 1.5, 0.46, 'accent'], [83, 0.5], [79, 1],
      [81, 1.5], [78, 0.5], [74, 2],
      [76, 0.5], [79, 0.5], [84, 1.5], [83, 0.5], [79, 1],
      [83, 2], [79, 1], [74, 1],
      [76, 1], [79, 1], [81, 1], [84, 1],
      [83, 1.5], [78, 1], [83, 1.5],
      [84, 1.5], [83, 0.5], [79, 2],
      [81, 2.5], [null, 1.5]
    ],
    0.44
  );

  // SECTION C (80–127): Whispering Boughs Oboe/Violin Mystery -> Emerald Reprise
  addPhrase(
    notes,
    80,
    'oboe',
    [
      [76, 1.5], [79, 0.5], [81, 1], [76, 1],
      [79, 2], [74, 1], [71, 1],
      [72, 1.5], [76, 0.5], [79, 2],
      [78, 2], [74, 2],
      [76, 1.5], [72, 0.5], [76, 1], [81, 1],
      [78, 2.5], [null, 1.5]
    ],
    0.39
  );
  addPhrase(
    notes,
    104,
    'flute',
    [
      [76, 0.5], [79, 0.5], [83, 1.5, 0.46, 'accent'], [81, 0.5], [79, 1],
      [83, 1], [86, 1], [83, 1], [79, 1],
      [84, 1.5], [83, 0.5], [79, 2],
      [81, 1.5], [78, 1], [74, 1.5],
      [76, 1], [79, 1], [81, 1], [84, 1],
      [83, 2.5], [null, 1.5]
    ],
    0.44
  );

  return finalizeTrack({
    id: 'whisperwood',
    title: 'Emerald Canopy Whispers',
    vibe: 'Whimsical Ellinia-forest flute, pan flute, vibraphone, marimba, Rhodes & bossa groove',
    bpm: 110,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.46,
    delayMix: 0.20,
    delayBeats: 0.75,
    swing: 0.035,
    sections: [
      { name: 'Sprite Bells (Intro)', startBeat: 0 },
      { name: 'Enchanted Canopy', startBeat: 16 },
      { name: 'Sunbeam Clearing', startBeat: 48 },
      { name: 'Whispering Boughs', startBeat: 80 },
      { name: 'Emerald Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 7. FRACTURED BELFRY PQ — "Clockwork Belfry Waltz" (OSMS *Ludibrium* 32-Bar)
// C Minor / Eb Major • 118 BPM • 4-bar Clockwork Wind-Up Intro + 28-bar Baroque Pop (~65s)
// ============================================================================
export function buildOsmsBelfryTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Music-Box & Harpsichord Cogwheel Wind-Up
    { bass: 36, mid: [48, 51, 55, 60], walk: 43 }, // Cm
    { bass: 44, mid: [51, 56, 60, 63], walk: 43 }, // Abmaj7
    { bass: 41, mid: [53, 56, 60, 63], walk: 43 }, // Fm7
    { bass: 43, mid: [55, 59, 62, 65], walk: 36 }, // G7
    // Section A (Bars 4–11): Clockwork Gearworks — Harpsichord, Vibes & Crisp Ticking Bounce
    { bass: 36, mid: [48, 51, 55, 60], walk: 43 }, // Cm
    { bass: 43, mid: [55, 59, 62, 65], walk: 39 }, // G7
    { bass: 39, mid: [51, 55, 58, 63], walk: 46 }, // Eb
    { bass: 46, mid: [53, 58, 62, 65], walk: 44 }, // Bb
    { bass: 44, mid: [51, 56, 60, 63], walk: 39 }, // Abmaj7
    { bass: 39, mid: [51, 55, 58, 63], walk: 41 }, // Eb
    { bass: 41, mid: [53, 56, 60, 63], walk: 43 }, // Fm7
    { bass: 43, mid: [55, 59, 62, 65], walk: 36 }, // G7
    // Section B (Bars 12–19): Toy-Tower Grand Pendulum (Bright Eb Major Swing!)
    { bass: 39, mid: [51, 55, 58, 63], walk: 46 }, // Eb
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 63, 67], walk: 43 }, // Cm7
    { bass: 43, mid: [55, 58, 62, 67], walk: 44 }, // Gm7
    { bass: 44, mid: [51, 56, 60, 63], walk: 46 }, // Abmaj7
    { bass: 39, mid: [51, 55, 58, 63], walk: 41 }, // Eb
    { bass: 41, mid: [53, 56, 60, 63], walk: 43 }, // Fm7
    { bass: 46, mid: [53, 58, 62, 65], walk: 43 }, // Bb7
    // Section C (Bars 20–31): Fractured Time Fugue -> Chime Climax
    { bass: 44, mid: [51, 56, 60, 63], walk: 46 }, // Abmaj7
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 63, 67], walk: 46 }, // Cm
    { bass: 43, mid: [55, 59, 62, 65], walk: 44 }, // G7
    { bass: 41, mid: [53, 56, 60, 63], walk: 43 }, // Fm7
    { bass: 43, mid: [55, 59, 62, 65], walk: 36 }, // G7
    { bass: 36, mid: [48, 51, 55, 60], walk: 43 }, // Cm
    { bass: 39, mid: [51, 55, 58, 63], walk: 46 }, // Eb
    { bass: 44, mid: [51, 56, 60, 63], walk: 46 }, // Abmaj7
    { bass: 46, mid: [53, 58, 62, 65], walk: 43 }, // Bb
    { bass: 41, mid: [53, 56, 60, 63], walk: 43 }, // Fm7
    { bass: 43, mid: [55, 59, 62, 65], walk: 36 }  // G7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isPendulum = bar >= 12 && bar < 20;
    const isFugue = bar >= 20 && bar < 26;

    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 2, 1, 3, 2, 1, 3, 2], 0.5, 0.48, 0.25);
    addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 0.5, 0.24);
    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, 'pop_bounce', 0.37, 'ebass');
    }
    if (isPendulum || bar >= 26) {
      addRolledChord(notes, bar * 4 + 1, [ch.mid[0], ch.mid[1], ch.mid[2]], 'accordion', 0.22, 0.7, 0.025);
      addRolledChord(notes, bar * 4 + 3, [ch.mid[1], ch.mid[2], ch.mid[3]], 'accordion', 0.21, 0.7, 0.025);
    }
    if (isFugue || bar >= 26) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.18, 4.2);
      if (isFugue) addBarPad(notes, bar, [ch.mid[1] + 12], 'choir', 0.14, 4.2);
    }
    addOsmsGroove(
      perc,
      bar,
      'clockwork',
      isIntro ? 0.75 : 0.96,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26
    );
  });

  // INTRO (0–15): Clockwork Celesta & Glockenspiel Chime
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [72, 0.5], [75, 0.5], [79, 0.5], [84, 0.5], [79, 1], [75, 1],
      [75, 0.5], [80, 0.5], [84, 1], [80, 1], [75, 1],
      [77, 0.5], [80, 0.5], [84, 1], [80, 1], [77, 1],
      [79, 1], [74, 1], [71, 1], [79, 1]
    ],
    0.42
  );

  // SECTION A (16–47): Playful Clocktower Flute & Oboe
  addPhrase(
    notes,
    16,
    'flute',
    [
      [72, 0.5], [74, 0.5], [75, 1], [79, 1], [84, 1],
      [83, 1.5], [79, 0.5], [74, 2],
      [75, 0.5], [77, 0.5], [79, 1], [82, 1], [87, 1],
      [86, 1.5], [82, 0.5], [77, 2],
      [80, 1], [79, 0.5], [75, 0.5], [72, 1], [75, 1],
      [79, 1.5], [75, 1], [70, 1.5],
      [72, 0.5], [74, 0.5], [75, 1], [77, 1], [80, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.43
  );

  // SECTION B (48–79): Grand Pendulum Swing — Accordion + Violin Duet
  addPhrase(
    notes,
    48,
    'violin',
    [
      [79, 0.5], [82, 0.5], [87, 1.5, 0.46, 'accent'], [86, 0.5], [82, 1],
      [82, 1], [77, 0.5], [79, 0.5], [82, 2],
      [84, 1], [82, 0.5], [79, 0.5], [75, 1], [79, 1],
      [77, 2], [74, 1], [79, 1],
      [80, 1], [84, 1], [87, 1.5], [84, 0.5],
      [82, 1.5], [79, 1], [75, 1.5],
      [77, 1], [80, 1], [84, 1], [80, 1],
      [82, 2.5], [null, 1.5]
    ],
    0.43
  );

  // SECTION C (80–127): Fractured Time Fugue (Violin + Oboe) -> Celesta Rebound
  addPhrase(
    notes,
    80,
    'oboe',
    [
      [80, 1.5], [79, 0.5], [75, 1], [72, 1],
      [77, 1.5], [74, 0.5], [70, 2],
      [72, 1], [75, 1], [79, 1.5], [84, 0.5],
      [83, 2], [79, 2],
      [77, 1.5], [80, 0.5], [84, 1], [80, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.41
  );
  addPhrase(
    notes,
    104,
    'celesta',
    [
      [72, 0.5], [75, 0.5], [79, 1], [84, 1.5, 0.48, 'accent'], [82, 0.5],
      [79, 1], [82, 1], [87, 2],
      [84, 1], [80, 1], [75, 1], [80, 1],
      [82, 1.5], [77, 1], [82, 1.5],
      [80, 1], [77, 1], [75, 1], [72, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.44
  );

  return finalizeTrack({
    id: 'belfry',
    title: 'Clockwork Belfry Waltz',
    vibe: 'Ludibrium-inspired baroque harpsichord, celesta chimes, vibraphone, accordion & ticking groove',
    bpm: 118,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.46,
    delayMix: 0.22,
    delayBeats: 0.75,
    swing: 0.04,
    sections: [
      { name: 'Cogwheel Wind-Up (Intro)', startBeat: 0 },
      { name: 'Clockwork Gearworks', startBeat: 16 },
      { name: 'Grand Pendulum Swing', startBeat: 48 },
      { name: 'Fractured Time Fugue', startBeat: 80 },
      { name: 'Belfry Chime Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 8. ASHEN RUINS & CITADEL — "Cinders of the First Foundry" (REBUILT Era 3 Theme!)
// D Minor / Phrygian • 118 BPM • 4-bar Anvil & Choir Intro + 28-bar Symphonic Rock (~65s)
// ============================================================================
export function buildOsmsAshenRuinsTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Toll of the First Foundry — Forge Anvil, Choir & Horn
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bb
    { bass: 43, mid: [55, 58, 62, 67], walk: 45 }, // Gm
    { bass: 45, mid: [52, 57, 61, 64], walk: 38 }, // A7
    // Section A (Bars 4–11): Cinder March — Overdrive Guitar, Driving Bass & Fierce Violin
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 }, // A
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 }, // Dm
    { bass: 43, mid: [55, 58, 62, 67], walk: 45 }, // Gm
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61, 64], walk: 38 }, // A7
    // Section B (Bars 12–19): First Foundry Anthem — Heroic Horn + Violin + Choir Climax
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 41 }, // C
    { bass: 41, mid: [53, 57, 60, 65], walk: 40 }, // F
    { bass: 38, mid: [50, 53, 57, 62], walk: 43 }, // Dm
    { bass: 43, mid: [55, 58, 62, 67], walk: 45 }, // Gm
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61, 64], walk: 38 }, // A
    // Section C (Bars 20–31): Ember Requiem Bridge -> Blazing Citadel Reprise
    { bass: 38, mid: [50, 53, 57, 62], walk: 41 }, // Dm9
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 43, mid: [55, 58, 62, 67], walk: 45 }, // Gm7
    { bass: 45, mid: [52, 57, 61, 64], walk: 43 }, // A
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 38, mid: [50, 53, 57, 62], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 43, mid: [55, 58, 62, 67], walk: 46 }, // Gm
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61, 64], walk: 38 }  // A7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isRequiem = bar >= 20 && bar < 26;
    const isChorus = (bar >= 12 && bar < 20) || bar >= 26;

    if (isIntro) {
      addPowerChords(notes, bar, ch.bass, 'half_time', 0.25);
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.20, 4.3);
      addBarPad(notes, bar, [ch.mid[1] + 12], 'choir', 0.16, 4.3);
      perc.push({ beat: bar * 4, kind: 'anvil', vel: 0.30 });
      perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.40 });
      if (bar === 3) {
        perc.push({ beat: bar * 4 + 3, kind: 'snare', vel: 0.28 });
        perc.push({ beat: bar * 4 + 3.5, kind: 'timpani', midi: ch.bass, vel: 0.42 });
      }
    } else if (isRequiem) {
      addBarArp(notes, bar, ch.mid, 'harp', [0, 1, 2, 3, 2, 1, 2, 3], 0.5, 1.3, 0.25);
      addRolledChord(notes, bar * 4, ch.mid, 'epiano', 0.24, 3.0, 0.045);
      addElectricBass(notes, bar, ch.bass, ch.walk, 'sustained', 0.34, 'ebass');
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.20, 4.25);
      perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.32 });
      perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.22 });
    } else {
      addPowerChords(notes, bar, ch.bass, isChorus ? 'anthem' : 'chug', isChorus ? 0.30 : 0.26);
      addElectricBass(notes, bar, ch.bass, ch.walk, 'rock_drive', 0.40, 'ebass');
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', 0.19, 4.2);
      if (isChorus) addBarPad(notes, bar, [ch.mid[1] + 12], 'choir', 0.16, 4.2);
      if (bar % 2 === 0) perc.push({ beat: bar * 4 + 2, kind: 'anvil', vel: 0.24 });
      addOsmsGroove(
        perc,
        bar,
        'symphonic_rock',
        isChorus ? 0.96 : 0.86,
        bar === 11 || bar === 19 || bar === 31,
        bar === 4 || bar === 12 || bar === 26,
        ch.bass
      );
    }
  });

  // INTRO (0–15): Noble French Horn Call over Ringing Forge Anvil
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 1.5, 0.46, 'accent'], [65, 0.5], [69, 2],
      [70, 1.5], [69, 0.5], [65, 2],
      [67, 2], [62, 1], [65, 1],
      [64, 3], [null, 1]
    ],
    0.42
  );

  // SECTION A (16–47): Fierce Solo Violin Lament
  addPhrase(
    notes,
    16,
    'violin',
    [
      [74, 0.5], [77, 0.5], [81, 1.5, 0.46, 'accent'], [79, 0.5], [77, 1],
      [74, 1.5], [70, 1], [74, 1.5],
      [76, 1], [79, 1], [76, 1], [72, 1],
      [73, 2.5], [76, 0.5], [79, 1],
      [81, 1.5], [77, 0.5], [74, 1], [77, 1],
      [79, 1.5], [82, 1], [79, 1.5],
      [77, 1], [74, 1], [70, 1], [74, 1],
      [73, 3], [null, 1]
    ],
    0.43
  );

  // SECTION B (48–79): First Foundry Chorus — Heroic Horn + High Violin + Overdrive Lead
  addPhrase(
    notes,
    48,
    'horn',
    [
      [70, 1.5, 0.48, 'accent'], [74, 0.5], [77, 2],
      [76, 1.5], [72, 0.5], [76, 2],
      [77, 1.5], [72, 0.5], [69, 1], [72, 1],
      [74, 2.5], [null, 1.5],
      [74, 1], [70, 1], [67, 1], [70, 1],
      [72, 1.5], [76, 1], [79, 1.5],
      [77, 2], [74, 2],
      [73, 3], [null, 1]
    ],
    0.44
  );
  addPhrase(
    notes,
    48,
    'violin',
    [
      [82, 1.5], [86, 0.5], [89, 2],
      [88, 1.5], [84, 0.5], [88, 2],
      [89, 1.5], [84, 0.5], [81, 1], [84, 1],
      [86, 2.5], [null, 1.5],
      [86, 1], [82, 1], [79, 1], [82, 1],
      [84, 1.5], [88, 1], [91, 1.5],
      [89, 2], [86, 2],
      [85, 3], [null, 1]
    ],
    0.36
  );

  // SECTION C (80–127): Tragic Oboe Requiem -> Blazing Foundry Reprise
  addPhrase(
    notes,
    80,
    'oboe',
    [
      [74, 1.5], [77, 0.5], [81, 2],
      [77, 1.5], [74, 0.5], [70, 2],
      [74, 1.5], [70, 0.5], [67, 2],
      [69, 2.5], [null, 1.5],
      [70, 1.5], [74, 1], [77, 1.5],
      [79, 2.5], [null, 1.5]
    ],
    0.41
  );
  addPhrase(
    notes,
    104,
    'violin',
    [
      [81, 1.5, 0.48, 'accent'], [79, 0.5], [77, 1], [74, 1],
      [77, 1.5], [82, 1], [77, 1.5],
      [79, 1], [84, 1], [79, 1], [76, 1],
      [79, 1.5], [74, 1], [70, 1.5],
      [74, 1], [77, 1], [82, 1.5], [77, 0.5],
      [76, 2.5], [null, 1.5]
    ],
    0.44
  );

  return finalizeTrack({
    id: 'ruins',
    title: 'Cinders of the First Foundry',
    vibe: 'Ashen Borderlands symphonic-rock overdrive guitar, forge anvils, French horn, violin & choir',
    bpm: 118,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.50,
    delayMix: 0.20,
    delayBeats: 0.75,
    sections: [
      { name: 'Foundry Toll (Intro)', startBeat: 0 },
      { name: 'Cinder March', startBeat: 16 },
      { name: 'First Foundry Anthem', startBeat: 48 },
      { name: 'Ember Requiem', startBeat: 80 },
      { name: 'Ashen Citadel Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 9. FRONTIER BASTION — "Frontier Bastion Garrison" (Expanded 32-Bar OSMS Garrison)
// G Major • 108 BPM • 4-bar Banner Horn Intro + 28-bar Proud Garrison (~71s)
// ============================================================================
export function buildOsmsFrontierBastionTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Bastion Banner Call
    { bass: 43, mid: [55, 59, 62, 67], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64, 67], walk: 50 }, // C
    { bass: 45, mid: [57, 60, 64, 67], walk: 47 }, // Am7
    { bass: 50, mid: [57, 62, 66, 69], walk: 43 }, // D
    // Section A (Bars 4–11): Watchtower Courtyard
    { bass: 43, mid: [55, 59, 62], walk: 42 }, // G
    { bass: 42, mid: [54, 57, 62], walk: 40 }, // D/F#
    { bass: 40, mid: [55, 59, 64], walk: 43 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [57, 60, 64], walk: 47 }, // Am
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    // Section B (Bars 12–19): Bastion Banner March
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 62], walk: 45 }, // Bm
    { bass: 40, mid: [55, 59, 64], walk: 43 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [57, 60, 64], walk: 48 }, // Am
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    { bass: 43, mid: [55, 59, 62], walk: 50 }, // G
    // Section C (Bars 20–31): Campfire Watch Bridge (Harmonica!) -> Proud Reprise
    { bass: 40, mid: [52, 55, 59, 64], walk: 43 }, // Em7
    { bass: 48, mid: [55, 60, 64, 67], walk: 47 }, // Cmaj7
    { bass: 43, mid: [55, 59, 62, 67], walk: 42 }, // G
    { bass: 50, mid: [54, 57, 62, 66], walk: 45 }, // D
    { bass: 45, mid: [57, 60, 64, 67], walk: 48 }, // Am7
    { bass: 50, mid: [54, 57, 62, 66], walk: 43 }, // D
    { bass: 48, mid: [55, 60, 64, 67], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66, 69], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 62, 66], walk: 40 }, // Bm
    { bass: 40, mid: [55, 59, 64, 67], walk: 48 }, // Em
    { bass: 45, mid: [57, 60, 64, 67], walk: 50 }, // Am
    { bass: 50, mid: [57, 62, 66, 69], walk: 43 }  // D -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isCampfire = bar >= 20 && bar < 26;
    const isMarch = (bar >= 12 && bar < 20) || bar >= 26;

    addBarArp(notes, bar, ch.mid, 'steel_guitar', [0, 1, 2, 1, 0, 2, 1, 2], 0.5, 0.85, 0.29);
    addBarArp(notes, bar, ch.mid, 'harp', [0, -1, 2, -1, 1, -1, 2, -1], 0.5, 1.3, 0.24);
    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isCampfire ? 'lyrical' : 'pop_bounce', 0.36, 'ebass');
    }
    addBarPad(notes, bar, ch.mid, 'strings', isMarch ? 0.19 : 0.14, 4.15);

    addOsmsGroove(
      perc,
      bar,
      isIntro ? 'gentle_shimmer' : isCampfire ? 'bossa_cafe' : 'coastal_breeze',
      isIntro ? 0.72 : 0.94,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26
    );
    if (isMarch && bar % 2 === 0) perc.push({ beat: bar * 4, kind: 'timpani', midi: ch.bass, vel: 0.30 });
  });

  // INTRO (0–15): Proud Horn Fanfare
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 0.5], [67, 1.5, 0.44, 'accent'], [71, 1], [74, 1],
      [72, 2], [67, 2],
      [69, 1.5], [71, 0.5], [72, 1], [69, 1],
      [66, 3], [null, 1]
    ],
    0.42
  );

  // SECTION A & B (16–79): Heroic Horn + Fife Flute Countermelody
  addPhrase(
    notes,
    16,
    'horn',
    [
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
  addPhrase(
    notes,
    48,
    'flute',
    [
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

  // SECTION C (80–127): Campfire Harmonica Watch -> Full Banner Reprise
  addPhrase(
    notes,
    80,
    'harmonica',
    [
      [76, 1.5], [74, 0.5], [71, 1], [67, 1],
      [72, 1.5], [76, 1], [79, 1.5],
      [74, 2], [71, 1], [67, 1],
      [69, 2.5], [null, 1.5],
      [72, 1], [76, 1], [79, 1.5], [76, 0.5],
      [74, 2.5], [null, 1.5]
    ],
    0.40
  );
  addPhrase(
    notes,
    104,
    'flute',
    [
      [79, 1.5, 0.45, 'accent'], [76, 0.5], [79, 1], [84, 1],
      [86, 2], [81, 1], [78, 1],
      [83, 1.5], [81, 0.5], [78, 2],
      [79, 1.5], [76, 1], [79, 1.5],
      [81, 1], [83, 1], [84, 1], [81, 1],
      [78, 2.5], [null, 1.5]
    ],
    0.43
  );

  return finalizeTrack({
    id: 'frontier_bastion',
    title: 'Frontier Bastion Garrison',
    vibe: 'Proud frontier French horn, steel guitar, harmonica watch, fife flute & garrison percussion',
    bpm: 108,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.44,
    delayMix: 0.16,
    delayBeats: 0.75,
    sections: [
      { name: 'Banner Fanfare (Intro)', startBeat: 0 },
      { name: 'Watchtower Courtyard', startBeat: 16 },
      { name: 'Bastion Banner March', startBeat: 48 },
      { name: 'Campfire Watch', startBeat: 80 },
      { name: 'Frontier Reprise', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 10. TAVERN — "Hearth & Tankard Tavern" (Expanded 32-Bar OSMS Folk-Bossa Inn)
// D Major • 114 BPM • 4-bar Fireside Intro + 28-bar Cozy Hearthside Jig (~67s)
// ============================================================================
export function buildOsmsTavernTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Acoustic Strum & Accordion Pickup
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    // Section A (Bars 4–11): Fireside Jig
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 62], walk: 45 }, // Bm
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 43 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    // Section B (Bars 12–19): Tankard Toast — Fiddle & Flute Duet!
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 47, mid: [54, 59, 62], walk: 45 }, // Bm
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 45, mid: [57, 61, 64], walk: 45 }, // A
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    // Section C (Bars 20–31): Hearthside Harmonica & Vibes Solo -> Merry Encore
    { bass: 47, mid: [54, 59, 62], walk: 43 }, // Bm
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 50, mid: [57, 62, 66], walk: 45 }, // D
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 43, mid: [55, 59, 62], walk: 43 }, // G
    { bass: 43, mid: [55, 58, 62], walk: 45 }, // Gm (warm tavern smile!)
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 47 }, // A
    { bass: 47, mid: [54, 59, 62], walk: 43 }, // Bm
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [57, 61, 64], walk: 50 }  // A -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isSolo = bar >= 20 && bar < 26;
    const b = bar * 4;

    addElectricBass(notes, bar, ch.bass, ch.walk, isSolo ? 'bossa' : 'pop_bounce', 0.36, 'bass');
    addBarArp(notes, bar, ch.mid, 'steel_guitar', [0, 1, 2, 1, 0, 2, 1, 2], 0.5, 0.72, 0.32);
    addRolledChord(notes, b + 1, ch.mid, 'accordion', isSolo ? 0.19 : 0.24, 0.78, 0.024);
    addRolledChord(notes, b + 3, ch.mid, 'accordion', isSolo ? 0.18 : 0.23, 0.74, 0.024);
    addBarArp(notes, bar, ch.mid, isSolo ? 'vibes' : 'pizz', [0, -1, 2, -1, 1, -1, 2, -1], 0.5, 0.42, 0.24);

    addOsmsGroove(
      perc,
      bar,
      isSolo ? 'bossa_cafe' : 'pop_folk',
      isIntro ? 0.74 : 0.92,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31,
      bar === 4 || bar === 12 || bar === 26
    );
  });

  // INTRO (0–15): Welcoming Steel-Guitar & Flute Call
  addPhrase(
    notes,
    0,
    'flute',
    [
      [74, 0.5], [76, 0.5], [78, 1], [81, 1], [78, 1],
      [79, 1], [83, 1], [79, 2],
      [76, 0.5], [78, 0.5], [79, 1], [76, 1], [73, 1],
      [74, 3], [null, 1]
    ],
    0.40
  );

  // SECTION A & B (16–79): Rollicking Flute + Fiddler Violin Duet
  addPhrase(
    notes,
    16,
    'flute',
    [
      [74, 0.5], [76, 0.5], [78, 1], [81, 1], [78, 1],
      [79, 1], [83, 1], [79, 1], [74, 1],
      [76, 0.5], [78, 0.5], [79, 1], [76, 1], [73, 1],
      [74, 2.5], [null, 1.5],
      [78, 1], [81, 1], [83, 1], [81, 1],
      [79, 1.5], [78, 0.5], [74, 2],
      [76, 1], [78, 1], [79, 1], [76, 1],
      [74, 3], [null, 1],
      // Section B
      [79, 1], [83, 1], [86, 1], [83, 1],
      [81, 1.5], [78, 0.5], [74, 2],
      [76, 1], [79, 1], [81, 1], [76, 1],
      [78, 2.5], [null, 1.5],
      [79, 1], [83, 1], [86, 1.5], [83, 0.5],
      [81, 1.5], [78, 1], [81, 1.5],
      [79, 1], [76, 1], [73, 1], [76, 1],
      [74, 3], [null, 1]
    ],
    0.43
  );
  addPhrase(
    notes,
    48,
    'violin',
    [
      [74, 1], [79, 1], [83, 1], [79, 1],
      [78, 1.5], [74, 0.5], [69, 2],
      [73, 1], [76, 1], [73, 1], [69, 1],
      [74, 2.5], [null, 1.5],
      [74, 1], [79, 1], [83, 1.5], [79, 0.5],
      [78, 1.5], [74, 1], [78, 1.5],
      [76, 1], [73, 1], [69, 1], [73, 1],
      [74, 3], [null, 1]
    ],
    0.34
  );

  // SECTION C (80–127): Hearthside Harmonica Solo -> Merry Violin & Flute Finale
  addPhrase(
    notes,
    80,
    'harmonica',
    [
      [78, 1.5], [74, 0.5], [71, 1], [74, 1],
      [79, 1.5], [78, 0.5], [74, 2],
      [81, 1.5], [78, 0.5], [74, 1], [78, 1],
      [76, 2.5], [null, 1.5],
      [79, 1.5], [78, 0.5], [74, 2],
      [77, 1.5], [74, 0.5], [70, 2]
    ],
    0.41
  );
  addPhrase(
    notes,
    104,
    'violin',
    [
      [74, 0.5], [76, 0.5], [78, 1], [81, 1], [86, 1],
      [83, 1.5], [79, 0.5], [74, 2],
      [76, 1], [79, 1], [81, 1], [76, 1],
      [78, 1.5], [81, 0.5], [83, 2],
      [86, 1.5], [83, 0.5], [79, 2],
      [81, 2.5], [null, 1.5]
    ],
    0.43
  );

  return finalizeTrack({
    id: 'tavern',
    title: 'Hearth & Tankard Tavern',
    vibe: 'Cozy fireside accordion, steel guitar, fiddle, harmonica, vibes & lively folk-bossa groove',
    bpm: 114,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.34,
    delayMix: 0.12,
    delayBeats: 0.5,
    swing: 0.04,
    sections: [
      { name: 'Hearthside Intro', startBeat: 0 },
      { name: 'Fireside Jig', startBeat: 16 },
      { name: 'Tankard Toast', startBeat: 48 },
      { name: 'Harmonica Tall-Tale', startBeat: 80 },
      { name: 'Last Round Encore', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 11. IRONFANG WARFRONT PQ — "Ironfang Warfront Siege" (Expanded 32-Bar OSMS Siege)
// D Minor • 126 BPM • 4-bar Siege Horn & Guitar Intro + 28-bar Baroque-Rock Push (~61s)
// ============================================================================
export function buildOsmsWarfrontTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Barricade Charge Pickup
    { bass: 38, mid: [50, 53, 57], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 61], walk: 38 }, // A7
    // Section A (Bars 4–11): Outer Siege Barricade
    { bass: 38, mid: [50, 53, 57], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62], walk: 45 }, // Bb
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 61], walk: 43 }, // A
    { bass: 38, mid: [50, 53, 57], walk: 43 }, // Dm
    { bass: 43, mid: [55, 58, 62], walk: 45 }, // Gm
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 45, mid: [52, 57, 61], walk: 43 }, // A
    // Section B (Bars 12–19): Twin-Pylon Rampart Breakthrough
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 38, mid: [50, 53, 57], walk: 41 }, // Dm
    { bass: 41, mid: [53, 57, 60], walk: 43 }, // F
    { bass: 43, mid: [55, 58, 62], walk: 46 }, // Gm
    { bass: 38, mid: [50, 53, 57], walk: 45 }, // Dm
    { bass: 46, mid: [53, 58, 62], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61], walk: 38 }, // A7
    // Section C (Bars 20–31): Overlord Siege Deck Assault
    { bass: 43, mid: [55, 58, 62], walk: 45 }, // Gm
    { bass: 38, mid: [50, 53, 57], walk: 46 }, // Dm
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 45, mid: [52, 57, 61], walk: 43 }, // A
    { bass: 46, mid: [53, 58, 62], walk: 48 }, // Bb
    { bass: 48, mid: [55, 60, 64], walk: 41 }, // C
    { bass: 41, mid: [53, 57, 60], walk: 40 }, // F
    { bass: 38, mid: [50, 53, 57], walk: 43 }, // Dm
    { bass: 43, mid: [55, 58, 62], walk: 46 }, // Gm
    { bass: 48, mid: [55, 60, 64], walk: 45 }, // C
    { bass: 46, mid: [53, 58, 62], walk: 45 }, // Bb
    { bass: 45, mid: [52, 57, 61], walk: 38 }  // A7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isChorus = (bar >= 12 && bar < 20) || bar >= 24;

    addElectricBass(notes, bar, ch.bass, ch.walk, isIntro ? 'sustained' : 'rock_drive', 0.41, 'ebass');
    addPowerChords(notes, bar, ch.bass, isIntro ? 'half_time' : isChorus ? 'anthem' : 'chug', isIntro ? 0.25 : 0.29);
    addBarArp(notes, bar, ch.mid, 'harpsichord', [0, 1, 2, 3, 2, 1, 2, 0], 0.5, 0.40, 0.22);
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 2, 1, 2, 0, 2, 1, 3], 0.5, 0.34, 0.30);
    addBarPad(notes, bar, ch.mid, 'strings', isChorus ? 0.21 : 0.16, 4.1);

    addOsmsGroove(
      perc,
      bar,
      'symphonic_rock',
      isIntro ? 0.78 : 0.98,
      bar === 3 || bar === 11 || bar === 19 || bar === 23 || bar === 31,
      bar === 0 || bar === 4 || bar === 12 || bar === 24,
      ch.bass
    );
  });

  // INTRO (0–15): Warhorn Call
  addPhrase(
    notes,
    0,
    'horn',
    [
      [62, 1.5, 0.46, 'accent'], [65, 0.5], [69, 2],
      [70, 2], [65, 2],
      [67, 2], [72, 2],
      [69, 3], [null, 1]
    ],
    0.42
  );

  // SECTIONS A & B (16–79): Urgent Solo Violin + French Horn Counter-Calls
  addPhrase(
    notes,
    16,
    'violin',
    [
      [74, 0.5], [77, 0.5], [81, 1.5, 0.46, 'accent'], [79, 0.5], [77, 1],
      [74, 1.5], [70, 1], [74, 1.5],
      [76, 1], [79, 1], [76, 1], [72, 1],
      [73, 2.5], [76, 0.5], [79, 1],
      [81, 1.5, 0.48, 'accent'], [77, 0.5], [74, 1], [77, 1],
      [79, 1.5], [82, 1], [79, 1.5],
      [77, 1], [74, 1], [70, 1], [74, 1],
      [73, 3], [null, 1],
      // Section B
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
  addPhrase(
    notes,
    48,
    'horn',
    [
      [70, 2, 0.44, 'accent'], [65, 2],
      [67, 2], [72, 2],
      [69, 2], [62, 2],
      [65, 2], [69, 2],
      [67, 2], [70, 2],
      [69, 2], [65, 2],
      [70, 2], [65, 2],
      [69, 3], [null, 1]
    ],
    0.38
  );

  // SECTION C (80–127): Overlord Siege Deck — Blistering High Violin + Horn Finale
  addPhrase(
    notes,
    80,
    'violin',
    [
      [79, 1], [82, 1], [86, 1.5, 0.48, 'accent'], [82, 0.5],
      [81, 1.5], [77, 0.5], [74, 2],
      [77, 1], [82, 1], [86, 1], [82, 1],
      [85, 2.5], [null, 1.5],
      [82, 1], [86, 1], [89, 1.5], [86, 0.5],
      [84, 1.5], [79, 0.5], [84, 2],
      [89, 2], [84, 1], [81, 1],
      [86, 2], [81, 1], [77, 1],
      [82, 1.5], [79, 0.5], [74, 2],
      [79, 1], [84, 1], [88, 2],
      [86, 1.5], [82, 1], [77, 1.5],
      [81, 2.5], [null, 1.5]
    ],
    0.44
  );

  return finalizeTrack({
    id: 'warfront',
    title: 'Ironfang Warfront Siege',
    vibe: 'OSMS boss-rush overdrive guitar, harpsichord drive, pitched timpani, fierce violin & war horns',
    bpm: 126,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.48,
    delayMix: 0.18,
    delayBeats: 0.75,
    sections: [
      { name: 'Siege Horn (Intro)', startBeat: 0 },
      { name: 'Outer Siege Barricade', startBeat: 16 },
      { name: 'Rampart Breakthrough', startBeat: 48 },
      { name: 'Overlord Siege Deck', startBeat: 80 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 12. WORLD BOSS — "Sovereign of the Realm" (Expanded 32-Bar *Horntail / Zakum* Epic)
// E Minor • 132 BPM • 4-bar Sovereign Choir Intro + 28-bar Symphonic-Rock Clash (~58s)
// ============================================================================
export function buildOsmsWorldBossTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sovereign Awakening — Thunderous Timpani, Choir & Power Chords
    { bass: 40, mid: [52, 55, 59], walk: 47 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 45, mid: [52, 57, 60], walk: 47 }, // Am
    { bass: 47, mid: [54, 59, 63], walk: 40 }, // B7
    // Section A (Bars 4–11): First Clash — Horn Leitmotif, Violin & Overdrive Guitar
    { bass: 40, mid: [52, 55, 59], walk: 47 }, // Em
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 45, mid: [52, 57, 60], walk: 47 }, // Am
    { bass: 47, mid: [54, 59, 63], walk: 45 }, // B
    { bass: 40, mid: [52, 55, 59], walk: 43 }, // Em
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 47, mid: [54, 59, 63], walk: 40 }, // B
    // Section B (Bars 12–19): Titan Choir Climax
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 40, mid: [52, 55, 59], walk: 43 }, // Em
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 45, mid: [52, 57, 60], walk: 48 }, // Am
    { bass: 48, mid: [55, 60, 64], walk: 47 }, // C
    { bass: 47, mid: [54, 59, 63], walk: 47 }, // B
    { bass: 47, mid: [54, 59, 63], walk: 40 }, // B7
    // Section C (Bars 20–31): Phase-2 Half-Time Choir Drop -> Relentless Finale
    { bass: 40, mid: [52, 55, 59], walk: 43 }, // Em
    { bass: 43, mid: [55, 59, 62], walk: 45 }, // G
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 47, mid: [54, 59, 63], walk: 40 }, // B7
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66], walk: 40 }, // D
    { bass: 40, mid: [52, 55, 59], walk: 43 }, // Em
    { bass: 45, mid: [52, 57, 60], walk: 48 }, // Am
    { bass: 48, mid: [55, 60, 64], walk: 50 }, // C
    { bass: 50, mid: [57, 62, 66], walk: 47 }, // D
    { bass: 47, mid: [54, 59, 63], walk: 47 }, // B
    { bass: 47, mid: [54, 59, 63], walk: 40 }  // B7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isHalfTime = bar >= 20 && bar < 24;
    const isClimax = (bar >= 12 && bar < 20) || bar >= 24;

    addElectricBass(notes, bar, ch.bass, ch.walk, isIntro || isHalfTime ? 'sustained' : 'rock_drive', 0.44, 'ebass');
    addPowerChords(
      notes,
      bar,
      ch.bass,
      isIntro || isHalfTime ? 'half_time' : isClimax ? 'anthem' : 'chug',
      isClimax ? 0.32 : 0.27
    );
    addBarArp(notes, bar, ch.mid, 'pizz', [0, 1, 2, 1, 0, 2, 1, 3], 0.5, 0.32, 0.32);
    addBarPad(notes, bar, ch.mid, 'strings', 0.22, 4.15);
    addBarPad(notes, bar, ch.mid.map((m) => m + 12), 'choir', isClimax || isHalfTime ? 0.22 : 0.15, 4.15);

    addOsmsGroove(
      perc,
      bar,
      'symphonic_rock',
      isIntro || isHalfTime ? 0.84 : 1.0,
      bar === 3 || bar === 11 || bar === 19 || bar === 23 || bar === 31,
      bar === 0 || bar === 4 || bar === 12 || bar === 20 || bar === 24,
      ch.bass
    );
  });

  addHarpGliss(notes, 46.8, [52, 55, 59, 63, 64, 67, 71, 76], 0.30, 0.11, 1.4);
  addHarpGliss(notes, 94.8, [52, 55, 59, 63, 64, 67, 71, 76], 0.30, 0.11, 1.4);

  // INTRO (0–15): Sovereign Brass Call
  addPhrase(
    notes,
    0,
    'horn',
    [
      [64, 1.5, 0.5, 'accent'], [67, 0.5], [71, 2],
      [72, 2], [67, 2],
      [69, 2], [72, 2],
      [71, 3], [null, 1]
    ],
    0.46
  );

  // SECTIONS A & B (16–79): Epic Horn & Fierce Violin Duet
  addPhrase(
    notes,
    16,
    'horn',
    [
      [64, 1.5, 0.48, 'accent'], [67, 0.5], [71, 2],
      [72, 1.5], [71, 0.5], [67, 2],
      [69, 1.5], [72, 1], [69, 1.5],
      [66, 3], [null, 1],
      [64, 1], [67, 1], [71, 1.5], [74, 0.5],
      [71, 2], [67, 2],
      [72, 1.5], [71, 1], [69, 1.5],
      [66, 3], [null, 1],
      // Section B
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
  addPhrase(
    notes,
    16,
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

  // SECTION C (80–127): Phase-2 Half-Time Choir Breakdown -> Blazing Octave Climax
  addPhrase(
    notes,
    80,
    'violin',
    [
      [76, 2], [83, 2],
      [86, 2], [83, 2],
      [84, 2], [88, 2],
      [87, 3], [null, 1],
      [84, 1.5, 0.48, 'accent'], [88, 1], [91, 1.5],
      [90, 1.5], [86, 1], [83, 1.5],
      [88, 2], [83, 1], [79, 1],
      [81, 1.5], [84, 1], [88, 1.5],
      [84, 1.5], [88, 1], [91, 1.5],
      [90, 2], [86, 2],
      [87, 2.5], [83, 1.5],
      [87, 3], [null, 1]
    ],
    0.44
  );

  return finalizeTrack({
    id: 'world_boss',
    title: 'Sovereign of the Realm',
    vibe: 'Zakum/Horntail-style symphonic rock overdrive guitar, epic choir, dual horns, violin & timpani',
    bpm: 132,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.54,
    delayMix: 0.20,
    delayBeats: 0.75,
    sections: [
      { name: 'Sovereign Awakening (Intro)', startBeat: 0 },
      { name: 'First Clash', startBeat: 16 },
      { name: 'Titan Choir Climax', startBeat: 48 },
      { name: 'Phase-2 Breakdown & Finale', startBeat: 80 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 13. NEW THEME — VALENHOLD GRAND LIBRARY: "Tome of the Starloom" (Vesper's Theme!)
// Pure *Ellinia Magic Library* magic!
// Bb Major / G Minor • 92 BPM • 4-bar Celesta/Harp Intro + 28-bar Dreamy Rhodes & Pan Flute (~83s)
// ============================================================================
export function buildOsmsLibraryTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Sparkling Archive Music-Box & Rolled Harp
    { bass: 46, mid: [58, 62, 65, 69], walk: 45 }, // Bbmaj7
    { bass: 43, mid: [55, 58, 62, 65], walk: 41 }, // Gm7
    { bass: 39, mid: [51, 55, 58, 62], walk: 41 }, // Ebmaj7
    { bass: 41, mid: [53, 57, 60, 65], walk: 46 }, // F
    // Section A (Bars 4–11): Illuminated Stacks — Rhodes, Celesta & Breathy Pan Flute
    { bass: 46, mid: [58, 62, 65, 69], walk: 45 }, // Bbmaj7
    { bass: 45, mid: [57, 60, 65, 69], walk: 43 }, // F/A
    { bass: 43, mid: [55, 58, 62, 65], walk: 41 }, // Gm7
    { bass: 41, mid: [53, 58, 62, 65], walk: 39 }, // Bb/F
    { bass: 39, mid: [51, 55, 58, 62], walk: 38 }, // Ebmaj7
    { bass: 38, mid: [50, 53, 57, 60], walk: 43 }, // Dm7
    { bass: 36, mid: [48, 51, 55, 58], walk: 41 }, // Cm7
    { bass: 41, mid: [53, 57, 60, 63], walk: 46 }, // F7
    // Section B (Bars 12–19): Astral Chart Room — Vibraphone + Flute + Lush Strings
    { bass: 39, mid: [51, 55, 58, 62], walk: 41 }, // Ebmaj7
    { bass: 41, mid: [53, 57, 60, 65], walk: 38 }, // F
    { bass: 38, mid: [50, 53, 57, 60], walk: 43 }, // Dm7
    { bass: 43, mid: [55, 58, 62, 65], walk: 41 }, // Gm7
    { bass: 36, mid: [48, 51, 55, 58], walk: 41 }, // Cm7
    { bass: 41, mid: [53, 57, 60, 65], walk: 45 }, // F
    { bass: 46, mid: [58, 62, 65, 69], walk: 41 }, // Bbmaj7
    { bass: 46, mid: [58, 62, 65, 72], walk: 43 }, // Bbadd9
    // Section C (Bars 20–31): Vesper's Cipher (Mysterious G Minor Violin Bridge!) -> Warm Sanctuary
    { bass: 43, mid: [55, 58, 62, 65], walk: 41 }, // Gm7
    { bass: 39, mid: [51, 55, 58, 62], walk: 41 }, // Ebmaj7
    { bass: 36, mid: [48, 51, 55, 58], walk: 38 }, // Cm7
    { bass: 38, mid: [50, 54, 57, 60], walk: 43 }, // D7 (enigmatic Starloom hint!)
    { bass: 39, mid: [51, 55, 58, 62], walk: 39 }, // Ebmaj7
    { bass: 39, mid: [51, 54, 58, 61], walk: 41 }, // Ebm7 (bittersweet magic!)
    { bass: 46, mid: [58, 62, 65, 69], walk: 43 }, // Bbmaj7
    { bass: 43, mid: [55, 58, 62, 65], walk: 39 }, // Gm7
    { bass: 39, mid: [51, 55, 58, 62], walk: 41 }, // Ebmaj7
    { bass: 36, mid: [48, 51, 55, 58], walk: 41 }, // Cm7
    { bass: 41, mid: [53, 57, 60, 65], walk: 45 }, // F
    { bass: 41, mid: [53, 57, 60, 63], walk: 46 }  // F7 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isCipher = bar >= 20 && bar < 26;
    const isChart = (bar >= 12 && bar < 20) || bar >= 26;

    addRolledChord(notes, bar * 4, ch.mid, 'epiano', isCipher ? 0.28 : 0.26, 3.2, 0.05);
    addBarArp(notes, bar, ch.mid, 'harp', [0, 2, 1, 3, 2, 1, 2, 3], 0.5, 1.45, 0.25);
    addBarPad(notes, bar, [ch.mid[1] + 12, ch.mid[2] + 12], 'fantasia', isCipher ? 0.14 : 0.11, 4.35);

    if (!isIntro) {
      addElectricBass(notes, bar, ch.bass, ch.walk, isChart ? 'lyrical' : 'sustained', 0.31, 'ebass');
    }
    if (isChart || isCipher) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2], ch.mid[3]], 'strings', isCipher ? 0.19 : 0.16, 4.3);
    }
    if (isChart) {
      addBarArp(notes, bar, ch.mid, 'vibes', [-1, 2, -1, 3, -1, 1, -1, 2], 0.5, 0.9, 0.22);
    }
    addOsmsGroove(perc, bar, 'gentle_shimmer', isIntro ? 0.65 : 0.85, bar === 11 || bar === 19 || bar === 31);
  });

  addHarpGliss(notes, 14.8, [58, 60, 62, 65, 67, 70, 74, 77], 0.27, 0.12, 1.8);
  addHarpGliss(notes, 102.8, [58, 60, 62, 65, 67, 70, 74, 77], 0.26, 0.12, 1.8);

  // INTRO (0–15): Iconic Ellinia-Library Celesta Music-Box
  addPhrase(
    notes,
    0,
    'celesta',
    [
      [74, 0.5], [77, 0.5], [82, 1], [81, 1], [77, 1],
      [79, 1.5], [74, 0.5], [77, 2],
      [75, 0.5], [79, 0.5], [82, 1], [81, 1], [79, 1],
      [77, 3], [null, 1]
    ],
    0.40
  );

  // SECTION A (16–47): Illuminated Stacks — Breathy Pan Flute + Twinkling Celesta Echo
  addPhrase(
    notes,
    16,
    'panflute',
    [
      [77, 1], [82, 1.5, 0.44, 'accent'], [81, 0.5], [77, 1],
      [77, 1.5], [72, 0.5], [77, 2],
      [74, 1], [77, 1], [82, 1.5], [79, 0.5],
      [77, 2.5], [null, 1.5],
      [79, 1], [77, 0.5], [74, 0.5], [79, 1], [82, 1],
      [81, 1.5], [77, 1], [74, 1.5],
      [75, 1], [77, 1], [79, 1], [82, 1],
      [81, 3], [null, 1]
    ],
    0.42
  );

  // SECTION B (48–79): Astral Chart Room — Singing Flute + Vibes Counter
  addPhrase(
    notes,
    48,
    'flute',
    [
      [79, 1], [82, 1], [86, 1.5, 0.46, 'accent'], [84, 0.5],
      [81, 1.5], [77, 0.5], [81, 2],
      [81, 1], [84, 1], [86, 1.5], [82, 0.5],
      [79, 2.5], [null, 1.5],
      [75, 1], [79, 1], [82, 1], [79, 1],
      [81, 1.5], [77, 1], [84, 1.5],
      [82, 2.5], [77, 1.5],
      [82, 3], [null, 1]
    ],
    0.43
  );

  // SECTION C (80–127): Vesper's Cipher (Enigmatic Solo Violin + Oboe) -> Celesta Starlight
  addPhrase(
    notes,
    80,
    'violin',
    [
      [79, 1.5], [77, 0.5], [74, 1], [70, 1],
      [75, 1.5], [79, 0.5], [82, 2],
      [79, 1.5], [75, 0.5], [72, 1], [75, 1],
      [78, 2.5], [null, 1.5],
      [79, 1.5], [77, 0.5], [75, 2],
      [78, 1.5], [75, 0.5], [73, 2]
    ],
    0.42
  );
  addPhrase(
    notes,
    104,
    'celesta',
    [
      [77, 1], [82, 1.5, 0.44, 'accent'], [86, 1.5],
      [82, 2], [79, 1], [74, 1],
      [75, 1.5], [79, 0.5], [82, 2],
      [79, 1], [75, 1], [72, 1], [75, 1],
      [77, 2], [81, 2],
      [77, 3], [null, 1]
    ],
    0.41
  );

  return finalizeTrack({
    id: 'library',
    title: 'Tome of the Starloom',
    vibe: 'Ellinia Magic Library Rhodes, celesta music-box, pan flute, concert harp, fantasia pad & mystery violin',
    bpm: 92,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.56,
    delayMix: 0.26,
    delayBeats: 0.75,
    sections: [
      { name: 'Archive Music-Box (Intro)', startBeat: 0 },
      { name: 'Illuminated Stacks', startBeat: 16 },
      { name: 'Astral Chart Room', startBeat: 48 },
      { name: "Vesper's Cipher", startBeat: 80 },
      { name: 'Starloom Sanctuary', startBeat: 104 }
    ],
    notes,
    perc
  });
}

// ============================================================================
// 14. NEW THEME — CRAFT HALLS & SHOPS: "Hearth & Anvil Atelier" (*Cava Bien* Bossa!)
// F Major • 110 BPM • 4-bar Vibes/Guitar Intro + 28-bar Cozy Acoustic Jazz-Bossa (~70s)
// ============================================================================
export function buildOsmsAtelierTrack(): TrackComposition {
  const notes: NoteEvent[] = [];
  const perc: PercEvent[] = [];

  const chords: ChordBar[] = [
    // Intro (Bars 0–3): Cozy Boutique Vibraphone & Nylon/Steel Guitar
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 43, mid: [53, 58, 62, 65], walk: 48 }, // Gm7
    { bass: 48, mid: [55, 58, 62, 64], walk: 45 }, // C9
    { bass: 41, mid: [53, 57, 60, 64], walk: 48 }, // Fmaj7
    // Section A (Bars 4–11): Artisan Counter — Bossa Guitar, Rhodes, Vibes & Flute
    { bass: 41, mid: [53, 57, 60, 64], walk: 45 }, // Fmaj7
    { bass: 38, mid: [50, 57, 60, 64], walk: 43 }, // Dm9
    { bass: 43, mid: [53, 58, 62, 65], walk: 48 }, // Gm7
    { bass: 48, mid: [55, 58, 62, 64], walk: 45 }, // C9
    { bass: 45, mid: [52, 57, 60, 64], walk: 38 }, // Am7
    { bass: 38, mid: [50, 54, 57, 60], walk: 43 }, // D7 (jaunty jazz secondary dom!)
    { bass: 43, mid: [53, 58, 62, 65], walk: 48 }, // Gm7
    { bass: 48, mid: [55, 58, 62, 64], walk: 41 }, // C9
    // Section B (Bars 12–19): Workshop Waltz — Sunny Harmonica + Vibraphone Duet!
    { bass: 46, mid: [53, 58, 62, 65], walk: 45 }, // Bbmaj7
    { bass: 46, mid: [53, 56, 61, 65], walk: 45 }, // Bbm6 (pure *Cava Bien* jazz!)
    { bass: 45, mid: [52, 57, 60, 64], walk: 38 }, // Am7
    { bass: 38, mid: [50, 57, 60, 64], walk: 43 }, // Dm9
    { bass: 43, mid: [53, 58, 62, 65], walk: 48 }, // Gm7
    { bass: 48, mid: [55, 58, 62, 64], walk: 45 }, // C9
    { bass: 41, mid: [53, 57, 60, 64], walk: 43 }, // Fmaj7
    { bass: 48, mid: [55, 58, 62, 64], walk: 41 }, // C9
    // Section C (Bars 20–31): Cozy Café Vibes Solo -> Warm Counter Reprise
    { bass: 46, mid: [53, 58, 62, 65], walk: 48 }, // Bbmaj7
    { bass: 48, mid: [55, 60, 64, 67], walk: 45 }, // C
    { bass: 45, mid: [52, 57, 60, 64], walk: 38 }, // Am7
    { bass: 38, mid: [50, 57, 60, 64], walk: 43 }, // Dm7
    { bass: 43, mid: [53, 58, 62, 65], walk: 48 }, // Gm7
    { bass: 48, mid: [55, 58, 62, 64], walk: 41 }, // C9
    { bass: 41, mid: [53, 57, 60, 64], walk: 45 }, // Fmaj7
    { bass: 38, mid: [50, 57, 60, 64], walk: 43 }, // Dm9
    { bass: 46, mid: [53, 58, 62, 65], walk: 46 }, // Bbmaj7
    { bass: 46, mid: [53, 56, 61, 65], walk: 45 }, // Bbm6
    { bass: 43, mid: [53, 58, 62, 65], walk: 48 }, // Gm7
    { bass: 48, mid: [55, 58, 62, 64], walk: 41 }  // C9 -> Bar 4!
  ];

  chords.forEach((ch, bar) => {
    const isIntro = bar < 4;
    const isChorus = bar >= 12 && bar < 20;

    // Classic bossa-nova comping on Rhodes & steel-string guitar!
    addRolledChord(notes, bar * 4, ch.mid, 'epiano', 0.27, 1.35, 0.036);
    addRolledChord(notes, bar * 4 + 1.5, ch.mid, 'epiano', 0.22, 1.25, 0.036);
    addRolledChord(notes, bar * 4 + 3.0, [ch.mid[1], ch.mid[2], ch.mid[3]], 'epiano', 0.21, 0.9, 0.03);
    addBarArp(notes, bar, ch.mid, 'steel_guitar', [0, -1, 2, 1, -1, 3, 2, 1], 0.5, 0.72, 0.26);

    addElectricBass(notes, bar, ch.bass, ch.walk, 'bossa', isIntro ? 0.31 : 0.37, 'ebass');
    if (isChorus || bar >= 26) {
      addBarPad(notes, bar, [ch.mid[0], ch.mid[2]], 'strings', 0.13, 4.15);
    }

    addOsmsGroove(
      perc,
      bar,
      'bossa_cafe',
      isIntro ? 0.74 : 0.94,
      bar === 3 || bar === 11 || bar === 19 || bar === 25 || bar === 31
    );
  });

  // INTRO (0–15): Sparkling Boutique Vibraphone Greeting
  addPhrase(
    notes,
    0,
    'vibes',
    [
      [76, 0.5], [79, 0.5], [81, 1.5], [79, 0.5], [76, 1],
      [77, 1], [74, 0.5], [77, 0.5], [81, 2],
      [79, 0.5], [81, 0.5], [82, 1], [79, 1], [76, 1],
      [77, 3], [null, 1]
    ],
    0.40
  );

  // SECTION A (16–47): Cozy Café Flute Melody
  addPhrase(
    notes,
    16,
    'flute',
    [
      [76, 0.5], [77, 0.5], [81, 1.5, 0.44, 'accent'], [79, 0.5], [76, 1],
      [77, 1.5], [72, 0.5], [74, 2],
      [74, 0.5], [77, 0.5], [81, 1.5], [79, 0.5], [77, 1],
      [76, 2], [72, 1], [76, 1],
      [79, 1], [81, 0.5], [79, 0.5], [76, 1], [72, 1],
      [78, 1.5], [74, 1], [78, 1.5],
      [77, 1], [79, 1], [81, 1], [82, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.43
  );

  // SECTION B (48–79): Sunny Harmonica + Vibes Jazz Counter
  addPhrase(
    notes,
    48,
    'harmonica',
    [
      [81, 1.5, 0.44, 'accent'], [79, 0.5], [77, 1], [74, 1],
      [80, 1.5], [77, 0.5], [73, 2],
      [76, 1.5], [79, 0.5], [81, 1], [76, 1],
      [77, 2.5], [null, 1.5],
      [74, 1], [77, 1], [81, 1], [82, 1],
      [79, 1.5], [76, 1], [79, 1.5],
      [81, 2], [77, 1], [76, 1],
      [79, 2.5], [null, 1.5]
    ],
    0.41
  );

  // SECTION C (80–127): Vibraphone Lounge Solo -> Breezy Flute Finale
  addPhrase(
    notes,
    80,
    'vibes',
    [
      [82, 1], [81, 0.5], [79, 0.5], [77, 1], [81, 1],
      [79, 1.5], [76, 0.5], [72, 2],
      [76, 1], [79, 1], [81, 1.5], [79, 0.5],
      [77, 2], [74, 2],
      [74, 0.5], [77, 0.5], [82, 1], [81, 1], [79, 1],
      [76, 2.5], [null, 1.5]
    ],
    0.40
  );
  addPhrase(
    notes,
    104,
    'flute',
    [
      [76, 0.5], [77, 0.5], [81, 1.5, 0.45, 'accent'], [79, 0.5], [76, 1],
      [77, 1.5], [74, 1], [72, 1.5],
      [74, 1], [77, 1], [82, 1.5], [81, 0.5],
      [80, 1.5], [77, 1], [73, 1.5],
      [74, 1], [77, 1], [81, 1], [79, 1],
      [76, 2.5], [null, 1.5]
    ],
    0.43
  );

  return finalizeTrack({
    id: 'atelier',
    title: 'Hearth & Anvil Atelier',
    vibe: 'Cava Bien-inspired acoustic bossa Rhodes, vibraphone, steel guitar, harmonica, flute & brushed ride',
    bpm: 110,
    introBeats: 16,
    loopBeats: 128,
    reverbMix: 0.36,
    delayMix: 0.16,
    delayBeats: 0.5,
    swing: 0.04,
    sections: [
      { name: 'Boutique Chime (Intro)', startBeat: 0 },
      { name: 'Artisan Counter', startBeat: 16 },
      { name: 'Workshop Bossa', startBeat: 48 },
      { name: 'Vibraphone Lounge', startBeat: 80 },
      { name: 'Hearthside Encore', startBeat: 104 }
    ],
    notes,
    perc
  });
}
