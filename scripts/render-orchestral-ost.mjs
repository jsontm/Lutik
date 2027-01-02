#!/usr/bin/env node
/**
 * Studio Orchestral & OSMS-Style OST Render Pipeline for Lutik.
 *
 * Reads all canonical multi-section compositions directly from
 * `packages/client/src/musicTracks.ts`, generates expressive Type-1 MIDI
 * (MuseScore_General_Full.sf3 / FluidR3_GM patches spanning orchestral + OSMS
 * Rhodes, vibraphone, pan flute, harmonica, steel guitar, electric bass,
 * fantasia pad, overdrive guitar, and crisp pop/bossa drum kits; MIDI Pitch-Bend
 * legato scoops from `slideFrom`; 4-bar phrase-arc CC11 expression swells;
 * chord-aware sustain pedaling; and delayed solo vibrato), renders through
 * FluidSynth, applies custom studio stereo Concert Hall Convolution Reverb
 * (`ffmpeg afir`), warm multi-band studio EQ, gentle stereo widening & glue
 * compression, constant linear -16 LUFS mastering (zero seam jump), encodes
 * 128 kbps stereo MP3 stems under `packages/client/public/music/`, and writes
 * `packages/client/src/musicStemManifest.ts`.
 *
 * Usage:
 *   node scripts/render-orchestral-ost.mjs                # render all 32 tracks
 *   node scripts/render-orchestral-ost.mjs lobby library  # render specific tracks
 */

import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import * as esbuild from 'esbuild';

const execFileAsync = promisify(execFile);

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const TRACKS_TS = join(REPO_ROOT, 'packages/client/src/musicTracks.ts');
const OUT_DIR = join(REPO_ROOT, 'packages/client/public/music');
const MANIFEST_TS = join(REPO_ROOT, 'packages/client/src/musicStemManifest.ts');

const DEFAULT_SOUNDFONTS = [
  process.env.LUTIK_SOUNDFONT_PATH,
  '/usr/share/sounds/sf3/MuseScore_General_Full.sf3',
  '/usr/share/sounds/sf3/MuseScore_General.sf3',
  '/usr/share/sounds/sf2/FluidR3_GM.sf2'
].filter(Boolean);

const SOUNDFONT_PATH = DEFAULT_SOUNDFONTS.find((p) => existsSync(p)) || DEFAULT_SOUNDFONTS[0];
const USING_MUSESCORE_SF = SOUNDFONT_PATH.toLowerCase().includes('musescore');

const PPQ = 480;
const OVERLAP_TAIL_SEC = 1.4;
const SAMPLE_RATE = 44100;

/**
 * Curated OSMS & Chamber-Orchestral GM patch & studio console mix table.
 * Tuned for MuseScore_General_Full (Splendid Grand, VSCO2 Strings, MDL Drums)
 * with balanced stereo seating (CC10), fader gain (CC7), subtle room sheen (CC91 —
 * primary hall space comes from our biome-matched stereo convolution IR!), chorus
 * width (CC93), and musical velocity scaling.
 */
const GM_PATCHES = {
  // Acoustic & Orchestral Classics
  piano: { program: 0, volume: 100, pan: 56, reverb: 22, chorus: 8, velScale: 1.04, sustainPedal: true },
  harpsichord: { program: 6, volume: 86, pan: 82, reverb: 20, chorus: 8, velScale: 0.94 },
  celesta: { program: 8, volume: 104, pan: 50, reverb: 32, chorus: 18, velScale: 1.08 },
  glock: { program: 9, volume: 92, pan: 80, reverb: 30, chorus: 14, velScale: 0.98 },
  musicbox: { program: 10, volume: 98, pan: 78, reverb: 34, chorus: 18, velScale: 1.04 },
  waterbell: { program: 10, volume: 100, pan: 74, reverb: 34, chorus: 24, velScale: 1.04, layerProgram: 98, layerVol: 44 },
  marimba: { program: 12, volume: 104, pan: 86, reverb: 18, chorus: 6, velScale: 1.08 },
  pipe_organ: { program: 19, volume: 88, pan: 64, reverb: 40, chorus: 24, velScale: 0.96, swell: true },
  accordion: { program: 21, volume: 92, pan: 78, reverb: 22, chorus: 22, velScale: 0.94 },
  guitar: { program: 24, volume: 104, pan: 84, reverb: 18, chorus: 8, velScale: 1.08 },
  bass: { program: 32, volume: 112, pan: 64, reverb: 6, chorus: 0, velScale: 1.12 },
  violin: { program: 40, volume: 96, pan: 46, reverb: 28, chorus: 14, velScale: 1.04, vibrato: true },
  cello: { program: 42, volume: 102, pan: 78, reverb: 28, chorus: 12, velScale: 1.06, vibrato: true },
  pizz: { program: 45, volume: 104, pan: 44, reverb: 18, chorus: 8, velScale: 1.10 },
  harp: { program: 46, volume: 104, pan: 36, reverb: 30, chorus: 16, velScale: 1.08, sustainPedal: true },
  strings: { program: 49, volume: 86, pan: 64, reverb: 36, chorus: 28, velScale: 0.94, swell: true },
  choir: { program: 52, volume: 84, pan: 64, reverb: 40, chorus: 34, velScale: 0.92, swell: true },
  horn: { program: 60, volume: 98, pan: 44, reverb: 30, chorus: 14, velScale: 1.04, vibrato: true },
  brass_ens: { program: 61, volume: 96, pan: 48, reverb: 30, chorus: 14, velScale: 1.02 },
  oboe: { program: 68, volume: 92, pan: 72, reverb: 26, chorus: 12, velScale: 0.98, vibrato: true },
  flute: { program: 73, volume: 104, pan: 58, reverb: 28, chorus: 14, velScale: 1.06, vibrato: true },
  oud: { program: 107, volume: 96, pan: 82, reverb: 22, chorus: 12, velScale: 1.04 },
  timpani: { program: 47, volume: 112, pan: 50, reverb: 24, chorus: 0, velScale: 1.14 },

  // Signature OSMS (MapleStory / Studio EIM) Acoustic-Pop & Crystal-Fantasy Palette
  epiano: { program: 4, volume: 100, pan: 52, reverb: 26, chorus: 26, velScale: 1.04, sustainPedal: true },
  vibes: { program: 11, volume: 100, pan: 76, reverb: 30, chorus: 22, velScale: 1.04 },
  panflute: { program: 75, volume: 102, pan: 56, reverb: 32, chorus: 16, velScale: 1.04, vibrato: true },
  harmonica: { program: 22, volume: 92, pan: 74, reverb: 24, chorus: 16, velScale: 0.96, vibrato: true },
  steel_guitar: { program: 25, volume: 102, pan: 86, reverb: 20, chorus: 12, velScale: 1.06 },
  ebass: { program: 33, volume: 114, pan: 64, reverb: 4, chorus: 0, velScale: 1.14 },
  fantasia: { program: 88, volume: 82, pan: 64, reverb: 40, chorus: 38, velScale: 0.90, swell: true },
  overdrive_guitar: { program: 29, volume: 94, pan: 80, reverb: 24, chorus: 18, velScale: 0.98 }
};

const COZY_TRACK_IDS = new Set([
  'valenhold',
  'meadows',
  'tavern',
  'atelier',
  'starfall_dawn',
  'frontier_bastion',
  'ashwatch_camp',
  'cinder_springs',
  'sunbrook_village',
  'guild_sanctuary'
]);

const CATHEDRAL_TRACK_IDS = new Set([
  'mirrorlake',
  'starlight_cove',
  'frostpeak',
  'sunken_sanctum',
  'bonechill_barrows',
  'rift'
]);

function resolveAcousticSpace(track) {
  if (track.acousticSpace === 'cozy' || track.acousticSpace === 'hall' || track.acousticSpace === 'cathedral') {
    return track.acousticSpace;
  }
  if (COZY_TRACK_IDS.has(track.id)) return 'cozy';
  if (CATHEDRAL_TRACK_IDS.has(track.id)) return 'cathedral';
  return 'hall';
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function humanHash(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function swingOffsetBeats(beat, swing) {
  if (!swing || swing <= 0) return 0;
  const frac = beat - Math.floor(beat);
  return Math.abs(frac - 0.5) < 0.04 ? swing : 0;
}

/**
 * Section-level studio macro-dynamics envelope so every 32–36 bar OSMS composition
 * breathes organically across Intro → Section A → Section A' → Bridge → Final Climax
 * while returning cleanly to neutral intensity at the seamless loop boundary.
 */
function computeSectionDynamics(beat, introBeats, loopBeats) {
  if (introBeats > 0 && loopBeats > introBeats) {
    if (beat < introBeats) {
      const introFrac = clamp(beat / Math.max(1, introBeats), 0, 1);
      return 0.90 + 0.07 * introFrac;
    }
    const bodyFrac = clamp((beat - introBeats) / Math.max(1, loopBeats - introBeats), 0, 1);
    if (bodyFrac < 0.28) return 0.98;
    if (bodyFrac < 0.56) return 1.03;
    if (bodyFrac < 0.78) {
      const bridgeFrac = (bodyFrac - 0.56) / 0.22;
      return 0.95 + 0.09 * bridgeFrac;
    }
    if (bodyFrac < 0.95) return 1.08;
    const turnFrac = (bodyFrac - 0.95) / 0.05;
    return 1.06 - 0.07 * turnFrac;
  }
  const frac = clamp((beat % Math.max(1, loopBeats)) / Math.max(1, loopBeats), 0, 1);
  return 0.96 + 0.09 * Math.sin(frac * Math.PI);
}

// ============================================================================
// Biome-Matched Stereo Impulse Response Generator (Cozy Room / Hall / Cathedral)
// Replaces generic metallic reverb with tailored OSMS acoustic spaces!
// ============================================================================
function generateAcousticSpaceIrWav(outPath, profile = 'hall') {
  const cfg =
    profile === 'cozy'
      ? { durationSec: 1.18, preDelay: 0.014, fastDecay: 8.6, slowDecay: 4.5, dampStart: 0.46, dampSlope: 0.20, scale: 0.68, seedL: 24511, seedR: 88321 }
      : profile === 'cathedral'
        ? { durationSec: 2.55, preDelay: 0.032, fastDecay: 4.8, slowDecay: 2.15, dampStart: 0.52, dampSlope: 0.13, scale: 0.76, seedL: 77419, seedR: 31907 }
        : { durationSec: 1.88, preDelay: 0.022, fastDecay: 6.8, slowDecay: 3.15, dampStart: 0.42, dampSlope: 0.16, scale: 0.72, seedL: 133791, seedR: 918273 };

  const numSamples = Math.floor(SAMPLE_RATE * cfg.durationSec);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);

  const earlyScale = profile === 'cozy' ? 0.65 : profile === 'cathedral' ? 1.35 : 1.0;
  const earlyTaps = [
    [0.011 * earlyScale, 0.42, 0.24],
    [0.017 * earlyScale, 0.21, 0.39],
    [0.024 * earlyScale, 0.31, 0.19],
    [0.031 * earlyScale, 0.18, 0.28],
    [0.041 * earlyScale, 0.24, 0.22],
    [0.053 * earlyScale, 0.16, 0.20],
    [0.068 * earlyScale, 0.14, 0.13]
  ];
  for (const [sec, lAmp, rAmp] of earlyTaps) {
    const idx = Math.floor(sec * SAMPLE_RATE);
    if (idx < numSamples) {
      left[idx] += lAmp;
      right[idx] += rAmp;
    }
  }

  let sL = cfg.seedL;
  let sR = cfg.seedR;
  const nextRandL = () => {
    sL = (Math.imul(sL, 1664525) + 1013904223) >>> 0;
    return (sL / 0x100000000) * 2 - 1;
  };
  const nextRandR = () => {
    sR = (Math.imul(sR, 1664525) + 1013904223) >>> 0;
    return (sR / 0x100000000) * 2 - 1;
  };

  let lpL = 0;
  let lpR = 0;
  const preDelaySamples = Math.floor(cfg.preDelay * SAMPLE_RATE);
  for (let i = preDelaySamples; i < numSamples; i++) {
    const t = (i - preDelaySamples) / SAMPLE_RATE;
    const attack = Math.min(1, t / 0.042);
    const decay = Math.exp(-t * cfg.slowDecay) * 0.45 + Math.exp(-t * cfg.fastDecay) * 0.55;
    const dampAlpha = clamp(cfg.dampStart - t * cfg.dampSlope, 0.12, 0.55);
    lpL += dampAlpha * (nextRandL() - lpL);
    lpR += dampAlpha * (nextRandR() - lpR);
    left[i] += lpL * decay * attack * 0.28;
    right[i] += lpR * decay * attack * 0.28;
  }

  let sumSq = 0;
  for (let i = 0; i < numSamples; i++) {
    sumSq += left[i] * left[i] + right[i] * right[i];
  }
  const scale = cfg.scale / Math.max(0.001, Math.sqrt(sumSq));

  const dataBytes = numSamples * 2 * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(3, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 8, 28);
  buf.writeUInt16LE(8, 32);
  buf.writeUInt16LE(32, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    buf.writeFloatLE(left[i] * scale, off);
    buf.writeFloatLE(right[i] * scale, off + 4);
    off += 8;
  }
  writeFileSync(outPath, buf);
}

// ============================================================================
// Standard MIDI File (Format 1) Writer with Pitch-Bend Legato & Phrase Swells
// ============================================================================
function encodeVarLen(value) {
  let v = Math.max(0, Math.round(value));
  const bytes = [v & 0x7f];
  v >>= 7;
  while (v > 0) {
    bytes.unshift((v & 0x7f) | 0x80);
    v >>= 7;
  }
  return bytes;
}

function writeU16(v) {
  return [(v >> 8) & 0xff, v & 0xff];
}

function writeU32(v) {
  return [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
}

function pitchBendBytes(ch, semitonesOffset, rangeSemitones = 2) {
  const norm = clamp(semitonesOffset / rangeSemitones, -1, 1);
  const val = clamp(Math.round(8192 + norm * 8191), 0, 16383);
  return [0xe0 | ch, val & 0x7f, (val >> 7) & 0x7f];
}

function buildMidiTrackChunk(events) {
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const body = [];
  let prevTick = 0;
  for (const ev of events) {
    const tick = Math.max(prevTick, Math.round(ev.tick));
    body.push(...encodeVarLen(tick - prevTick), ...ev.bytes);
    prevTick = tick;
  }
  body.push(0x00, 0xff, 0x2f, 0x00);
  return Buffer.from([0x4d, 0x54, 0x72, 0x6b, ...writeU32(body.length), ...body]);
}

/**
 * Expands a track into chronological passes for seamless zero-doubling loop rendering:
 * - Intro tracks (`introBeats > 0`): Render ONLY Pass 0 (`[0, loopBeats)`) followed by pure
 *   acoustic tail silence so `[loopBeats, loopBeats + 1.40s]` holds 100% pure concert-hall
 *   reverb/sustain decay with ZERO re-triggered downbeat attacks! Web Audio overlaps this pure
 *   reverb tail cleanly over the next cycle's fresh downbeat at `offsetSec = introDurationSec`.
 * - Intro-less tracks (`introBeats === 0`): Render Loop #1 + Loop #2 (slice Loop #2 + pure tail).
 */
function expandEventPasses(items, introBeats, loopBeats) {
  const out = [];
  if (introBeats > 0) {
    for (const item of items) {
      out.push({ item, absBeat: item.beat, pass: 0 });
    }
    return { expanded: out, totalBeats: loopBeats };
  }
  for (let loop = 0; loop < 2; loop++) {
    for (const item of items) {
      out.push({ item, absBeat: loop * loopBeats + item.beat, pass: loop });
    }
  }
  return { expanded: out, totalBeats: loopBeats * 2 };
}

function buildTrackMidi(track) {
  const bpm = track.bpm;
  const tempoUs = Math.round(60_000_000 / bpm);
  const introBeats = Math.max(0, track.introBeats ?? 0);
  const totalBeats = introBeats > 0 ? track.loopBeats : track.loopBeats * 2;
  const tailBeats = Math.ceil((5.5 / 60) * bpm);

  const tempoTrackEvents = [
    {
      tick: 0,
      order: 0,
      bytes: [0xff, 0x51, 0x03, (tempoUs >> 16) & 0xff, (tempoUs >> 8) & 0xff, tempoUs & 0xff]
    },
    { tick: 0, order: 1, bytes: [0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08] },
    { tick: (totalBeats + tailBeats) * PPQ, order: 9, bytes: [0xff, 0x01, 0x00] }
  ];

  // Collect all melodic instruments used in this track (plus timpani if used in perc)
  const usedInsts = new Set(track.notes.map((n) => n.inst));
  const hasTimpani = track.perc.some((p) => p.kind === 'timpani');
  if (hasTimpani) usedInsts.add('timpani');

  // Detect half-bar chord changes from bass/ebass attacks for musical sustain pedaling
  const bassBeats = new Set();
  const bassEvents = expandEventPasses(
    track.notes.filter((n) => n.inst === 'bass' || n.inst === 'ebass'),
    introBeats,
    track.loopBeats
  ).expanded;
  for (const { absBeat } of bassEvents) {
    const quantized = Math.round(absBeat * 2) / 2;
    if (quantized % 2 === 0) bassBeats.add(quantized);
  }
  const pedalChangeBeats =
    bassBeats.size >= 4
      ? Array.from(bassBeats).sort((a, b) => a - b)
      : Array.from({ length: Math.floor(totalBeats / 4) }, (_, bar) => bar * 4);

  // Allocate MIDI channels dynamically (0..15 skipping channel 9 = GM percussion)
  const availableChannels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
  const instChannelMap = new Map();
  const layerChannelMap = new Map();
  let chCursor = 0;

  for (const inst of usedInsts) {
    if (chCursor >= availableChannels.length) break;
    instChannelMap.set(inst, availableChannels[chCursor++]);
  }
  for (const inst of usedInsts) {
    const cfg = GM_PATCHES[inst];
    if (cfg?.layerProgram !== undefined && chCursor < availableChannels.length) {
      layerChannelMap.set(inst, availableChannels[chCursor++]);
    }
  }

  const midiTracks = [buildMidiTrackChunk(tempoTrackEvents)];

  for (const [inst, ch] of instChannelMap.entries()) {
    const cfg = GM_PATCHES[inst] || GM_PATCHES.piano;
    const events = [];
    const reverbScale = clamp(track.reverbMix / 0.5, 0.72, 1.25);
    const reverbCC = clamp(Math.round(cfg.reverb * reverbScale), 0, 64);

    events.push({ tick: 0, order: 0, bytes: [0xc0 | ch, cfg.program] });
    events.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 7, cfg.volume] });
    events.push({ tick: 0, order: 2, bytes: [0xb0 | ch, 10, cfg.pan] });
    events.push({ tick: 0, order: 3, bytes: [0xb0 | ch, 91, reverbCC] });
    events.push({ tick: 0, order: 4, bytes: [0xb0 | ch, 93, cfg.chorus] });
    events.push({ tick: 0, order: 5, bytes: [0xb0 | ch, 11, 112] });
    events.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 1, 0] });
    // Configure RPN Pitch Bend Sensitivity = +/- 2 semitones for authentic legato scoops
    events.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 101, 0] });
    events.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 100, 0] });
    events.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 6, 2] });
    events.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 38, 0] });
    events.push({ tick: 0, order: 6, bytes: pitchBendBytes(ch, 0) });

    // Musical chord-aware sustain pedaling on piano, epiano & concert harp
    if (cfg.sustainPedal) {
      for (let idx = 0; idx < pedalChangeBeats.length; idx++) {
        const beat = pedalChangeBeats[idx];
        const tick = Math.round(beat * PPQ);
        if (idx > 0) {
          events.push({ tick: Math.max(0, tick - 22), order: 2, bytes: [0xb0 | ch, 64, 0] });
        }
        events.push({ tick: tick + 8, order: 7, bytes: [0xb0 | ch, 64, 116] });
      }
      events.push({ tick: totalBeats * PPQ + PPQ, order: 2, bytes: [0xb0 | ch, 64, 0] });
    }

    // Lush 4-bar phrase-arc CC11 expression swells on sustained strings, choir & fantasia beds
    if (cfg.swell) {
      const phraseBeats = 16; // 4-bar musical phrase arch
      const numPhrases = Math.ceil(totalBeats / phraseBeats);
      for (let p = 0; p < numPhrases; p++) {
        const baseTick = p * phraseBeats * PPQ;
        const steps = 16;
        for (let s = 0; s < steps; s++) {
          const frac = s / steps;
          const absBeat = p * phraseBeats + frac * phraseBeats;
          const macro = computeSectionDynamics(absBeat % track.loopBeats, introBeats, track.loopBeats);
          const expr = Math.round((84 + 34 * Math.sin(frac * Math.PI)) * macro);
          const tick = baseTick + Math.round(frac * phraseBeats * PPQ);
          if (tick <= totalBeats * PPQ) {
            events.push({ tick, order: 4, bytes: [0xb0 | ch, 11, clamp(expr, 68, 125)] });
          }
        }
      }
    } else if (cfg.vibrato) {
      // Gentle 2-bar air/bow expression contour for singing solo winds, strings, harmonica & horn
      const phraseBeats = 8;
      const numPhrases = Math.ceil(totalBeats / phraseBeats);
      for (let p = 0; p < numPhrases; p++) {
        const baseTick = p * phraseBeats * PPQ;
        const steps = 8;
        for (let s = 0; s < steps; s++) {
          const frac = s / steps;
          const absBeat = p * phraseBeats + frac * phraseBeats;
          const macro = computeSectionDynamics(absBeat % track.loopBeats, introBeats, track.loopBeats);
          const expr = Math.round((104 + 14 * Math.sin(frac * Math.PI)) * macro);
          const tick = baseTick + Math.round(frac * phraseBeats * PPQ);
          if (tick <= totalBeats * PPQ) {
            events.push({ tick, order: 4, bytes: [0xb0 | ch, 11, clamp(expr, 92, 125)] });
          }
        }
      }
    }

    if (inst === 'timpani') {
      const timpExp = expandEventPasses(
        track.perc.filter((p) => p.kind === 'timpani'),
        introBeats,
        track.loopBeats
      ).expanded;
      for (let i = 0; i < timpExp.length; i++) {
        const { item: p, absBeat } = timpExp[i];
        const beat = absBeat + swingOffsetBeats(p.beat, track.swing);
        const startTick = Math.max(0, Math.round(beat * PPQ));
        const midi = clamp(Math.round(p.midi ?? 38), 32, 60);
        const macro = computeSectionDynamics(p.beat, introBeats, track.loopBeats);
        const timpMacro = 1 + (macro - 1) * 0.7;
        const vel = clamp(Math.round((p.vel ?? 0.36) * 127 * cfg.velScale * timpMacro), 28, 124);
        events.push({ tick: startTick, order: 6, bytes: [0x90 | ch, midi, vel] });
        events.push({ tick: startTick + Math.round(1.4 * PPQ), order: 1, bytes: [0x80 | ch, midi, 0] });
      }
    } else {
      const instExp = expandEventPasses(
        track.notes.filter((n) => n.inst === inst),
        introBeats,
        track.loopBeats
      ).expanded;
      instExp.sort((a, b) => a.absBeat - b.absBeat || a.item.midi - b.item.midi);

      for (let i = 0; i < instExp.length; i++) {
        const { item: n, absBeat, pass } = instExp[i];
        const swing = swingOffsetBeats(n.beat, track.swing);
        const jitterTicks = Math.round(humanHash(pass * 997 + i * 17 + n.midi) * 6);
        const velBreath = 1 + humanHash(pass * 509 + i * 31) * 0.05;
        const macro = computeSectionDynamics(n.beat, introBeats, track.loopBeats);
        const beat = absBeat + swing;
        const startTick = Math.max(0, Math.round(beat * PPQ) + jitterTicks);
        const isStaccato = n.articulation === 'staccato';
        const isAccent = n.articulation === 'accent';
        const isGrace = n.articulation === 'grace';
        const durBeats = isStaccato ? Math.min(n.dur, 0.35) : n.dur;
        let endTick = Math.max(startTick + 30, startTick + Math.round(durBeats * PPQ));

        // Musical breath phrasing gap before wide melodic leaps (>= 5 semitones) on solo leads
        if (cfg.vibrato && !isStaccato && !isGrace && endTick - startTick >= 220) {
          for (let j = i + 1; j < instExp.length; j++) {
            const nxt = instExp[j];
            const nextBeat = nxt.absBeat + swingOffsetBeats(nxt.item.beat, track.swing);
            const nextTick = Math.max(0, Math.round(nextBeat * PPQ));
            if (nextTick <= startTick + 120) continue; // skip simultaneous chord voicing
            if (nextTick > endTick + 48) break;
            if (nextTick >= endTick - 48 && Math.abs(nxt.item.midi - n.midi) >= 5) {
              const breathTrim = Math.min(34, Math.round((endTick - startTick) * 0.14));
              endTick = Math.max(startTick + 160, endTick - breathTrim);
            }
            break;
          }
        }

        const midi = clamp(Math.round(n.midi), 24, 108);
        const vel = clamp(
          Math.round(
            (n.vel ?? 0.36) *
              127 *
              cfg.velScale *
              velBreath *
              macro *
              (isAccent ? 1.13 : isGrace ? 0.78 : 1.0)
          ),
          18,
          124
        );

        // Authentic singing MIDI Pitch-Bend legato scoops (from `slideFrom`!)
        if (n.slideFrom !== undefined && cfg.vibrato) {
          const offsetSemi = clamp(n.slideFrom - midi, -2, 2);
          const scoopTicks = Math.min(Math.round(0.18 * PPQ), Math.round((endTick - startTick) * 0.32));
          if (Math.abs(offsetSemi) >= 0.25 && scoopTicks >= 24) {
            events.push({ tick: Math.max(0, startTick - 4), order: 4, bytes: pitchBendBytes(ch, offsetSemi) });
            const steps = 6;
            for (let s = 1; s <= steps; s++) {
              const frac = s / steps;
              // Smooth ease-out scoop settling right onto target pitch
              const curved = offsetSemi * Math.pow(1 - frac, 1.8);
              events.push({
                tick: startTick + Math.round(frac * scoopTicks),
                order: 5,
                bytes: pitchBendBytes(ch, s === steps ? 0 : curved)
              });
            }
          }
        }

        events.push({ tick: startTick, order: 6, bytes: [0x90 | ch, midi, vel] });
        events.push({ tick: endTick, order: 1, bytes: [0x80 | ch, midi, 0] });

        // Expressive delayed vibrato bloom on sustained solo winds/strings/harmonica/horn
        if (cfg.vibrato && durBeats >= 0.85) {
          events.push({ tick: startTick, order: 4, bytes: [0xb0 | ch, 1, 0] });
          const vibStart = startTick + Math.round(Math.min(0.42, durBeats * 0.34) * PPQ);
          const vibPeak = startTick + Math.round(Math.min(1.05, durBeats * 0.70) * PPQ);
          events.push({ tick: vibStart, order: 4, bytes: [0xb0 | ch, 1, 20] });
          events.push({ tick: vibPeak, order: 4, bytes: [0xb0 | ch, 1, 42] });
          events.push({ tick: Math.max(vibPeak + 10, endTick - 12), order: 2, bytes: [0xb0 | ch, 1, 0] });
        }
      }
    }

    midiTracks.push(buildMidiTrackChunk(events));

    // Optional delicate sparkle layer (e.g. Crystal pad softly under Waterbell)
    const layerCh = layerChannelMap.get(inst);
    if (layerCh !== undefined && cfg.layerProgram !== undefined) {
      const lEvents = [
        { tick: 0, order: 0, bytes: [0xc0 | layerCh, cfg.layerProgram] },
        { tick: 0, order: 1, bytes: [0xb0 | layerCh, 7, cfg.layerVol ?? 46] },
        { tick: 0, order: 2, bytes: [0xb0 | layerCh, 10, clamp(127 - cfg.pan, 24, 104)] },
        { tick: 0, order: 3, bytes: [0xb0 | layerCh, 91, 36] },
        { tick: 0, order: 4, bytes: [0xb0 | layerCh, 93, 36] }
      ];
      const instExp = expandEventPasses(
        track.notes.filter((n) => n.inst === inst),
        introBeats,
        track.loopBeats
      ).expanded;
      for (const { item: n, absBeat } of instExp) {
        const beat = absBeat + swingOffsetBeats(n.beat, track.swing);
        const startTick = Math.max(0, Math.round(beat * PPQ));
        const endTick = startTick + Math.max(60, Math.round(n.dur * PPQ));
        const macro = computeSectionDynamics(n.beat, introBeats, track.loopBeats);
        const vel = clamp(Math.round((n.vel ?? 0.32) * 82 * macro), 16, 86);
        lEvents.push({ tick: startTick, order: 6, bytes: [0x90 | layerCh, clamp(n.midi, 36, 104), vel] });
        lEvents.push({ tick: endTick, order: 1, bytes: [0x80 | layerCh, clamp(n.midi, 36, 104), 0] });
      }
      midiTracks.push(buildMidiTrackChunk(lEvents));
    }
  }

  // GM Channel 10 (index 9) Acoustic, Orchestral & OSMS Pop/Bossa Drum Kit Track
  const kitPerc = expandEventPasses(
    track.perc.filter((p) => p.kind !== 'timpani'),
    introBeats,
    track.loopBeats
  ).expanded;
  if (kitPerc.length > 0) {
    const ch = 9;
    const pEvents = [
      { tick: 0, order: 1, bytes: [0xb0 | ch, 7, 94] },
      { tick: 0, order: 2, bytes: [0xb0 | ch, 91, 18] }
    ];
    for (let i = 0; i < kitPerc.length; i++) {
      const { item: p, absBeat, pass } = kitPerc[i];
      const beat = absBeat + swingOffsetBeats(p.beat, track.swing);
      const jitter = Math.round(humanHash(pass * 733 + i * 29) * 3);
      const startTick = Math.max(0, Math.round(beat * PPQ) + jitter);
      const v = p.vel ?? 0.22;
      const macro = computeSectionDynamics(p.beat, introBeats, track.loopBeats);
      const percMacro = 1 + (macro - 1) * 0.65;

      let gmNote = 35;
      let velMult = 1.0;
      if (p.kind === 'kick') {
        gmNote = 35; // Acoustic Bass Drum
        velMult = 1.32;
      } else if (p.kind === 'snare') {
        gmNote = 38; // Acoustic Snare
        velMult = 1.12;
      } else if (p.kind === 'rim') {
        gmNote = 37; // Side Stick Rimshot (OSMS bossa/pop signature!)
        velMult = 1.38;
      } else if (p.kind === 'hat_closed') {
        gmNote = 42; // Closed Hi-Hat
        velMult = 1.24;
      } else if (p.kind === 'hat_open') {
        gmNote = 46; // Open Hi-Hat
        velMult = 1.18;
      } else if (p.kind === 'ride') {
        gmNote = 51; // Ride Cymbal 1 (Jazz / Bossa groove!)
        velMult = 1.22;
      } else if (p.kind === 'tamb') {
        gmNote = 54; // Tambourine
        velMult = 1.30;
      } else if (p.kind === 'shaker') {
        gmNote = 69; // Cabasa / fine shaker
        velMult = 1.22;
      } else if (p.kind === 'wood') {
        gmNote = (p.midi ?? 80) >= 82 ? 76 : 77; // Hi / Lo Wood Block
        velMult = 1.40;
      } else if (p.kind === 'triangle') {
        gmNote = 81; // Open Triangle
        velMult = 1.40;
      } else if (p.kind === 'goblet') {
        gmNote = v < 0.27 ? 62 : 64; // Mute Hi Conga (tek) / Low Conga (doum)
        velMult = 1.35;
      } else if (p.kind === 'chime') {
        gmNote = 84; // Orchestral Bell Tree
        velMult = 1.45;
      } else if (p.kind === 'anvil') {
        gmNote = 56; // Metallic forge strike + bright harmonic
        velMult = 1.22;
        const triVel = clamp(Math.round(v * 112 * percMacro), 24, 90);
        pEvents.push({ tick: startTick, order: 6, bytes: [0x90 | ch, 81, triVel] });
        pEvents.push({ tick: startTick + 160, order: 1, bytes: [0x80 | ch, 81, 0] });
      } else if (p.kind === 'cymbal') {
        gmNote = 49; // Crash Cymbal 1
        velMult = 1.08;
      }

      const vel = clamp(Math.round(v * 127 * velMult * percMacro), 18, 118);
      pEvents.push({ tick: startTick, order: 6, bytes: [0x90 | ch, gmNote, vel] });
      pEvents.push({ tick: startTick + 180, order: 1, bytes: [0x80 | ch, gmNote, 0] });
    }
    midiTracks.push(buildMidiTrackChunk(pEvents));
  }

  const header = Buffer.from([
    0x4d, 0x54, 0x68, 0x64,
    ...writeU32(6),
    ...writeU16(1), // Format 1 multi-track
    ...writeU16(midiTracks.length),
    ...writeU16(PPQ)
  ]);

  return Buffer.concat([header, ...midiTracks]);
}

async function loadCanonicalTracks() {
  const built = await esbuild.build({
    entryPoints: [TRACKS_TS],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false
  });
  const code = built.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  const mod = await import(dataUrl);
  return mod.TRACKS;
}

/**
 * Measures integrated loudness (LUFS) on the convolved loop so we can apply
 * a 100% constant linear gain (zero time-varying gain jump across the loop seam!).
 */
async function analyzeTrackGainDb(wavPath, eqFilter) {
  const { stdout, stderr } = await execFileAsync(
    'sh',
    [
      '-c',
      'ffmpeg -hide_banner -i "$1" -af "$2,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1',
      '_',
      wavPath,
      eqFilter
    ],
    { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }
  );
  const out = `${stdout ?? ''}${stderr ?? ''}`;
  const jsonMatch = out.match(/\{[\s\S]*"input_i"\s*:\s*"[^"]+"[\s\S]*\}/);
  if (!jsonMatch) return 0;
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    const inputI = Number(parsed.input_i);
    if (!Number.isFinite(inputI)) return 0;
    return clamp(-16.0 - inputI, -9.0, 18.0);
  } catch {
    return 0;
  }
}

async function renderSingleTrack(track, workDir, irPaths) {
  const introBeats = Math.max(0, track.introBeats ?? 0);
  const repeatBeats = track.loopBeats - introBeats;
  const introDurationSec = introBeats * (60 / track.bpm);
  const loopDurationSec = repeatBeats * (60 / track.bpm);
  const totalMusicalSec = introDurationSec + loopDurationSec;
  const space = resolveAcousticSpace(track);
  const irWavPath = irPaths[space] || irPaths.hall;

  const midPath = join(workDir, `${track.id}.mid`);
  const rawWavPath = join(workDir, `${track.id}.raw.wav`);
  const hallWavPath = join(workDir, `${track.id}.hall.wav`);
  const slicedWavPath = join(workDir, `${track.id}.loop.wav`);
  const outMp3Path = join(OUT_DIR, `${track.id}.mp3`);

  const midiBuf = buildTrackMidi(track);
  writeFileSync(midPath, midiBuf);

  // 1. Calibrated high-headroom FluidSynth render (MuseScore_General_Full has ~5 dB wider
  //    classical headroom than FluidR3_GM, so 1.35 feeds our convolution + glue bus cleanly!)
  const synthGain = USING_MUSESCORE_SF ? '1.35' : '0.85';
  await execFileAsync(
    'fluidsynth',
    [
      '-ni',
      '-F',
      rawWavPath,
      '-r',
      String(SAMPLE_RATE),
      '-g',
      synthGain,
      '-o',
      'synth.reverb.active=1',
      '-o',
      'synth.reverb.room-size=0.40',
      '-o',
      'synth.reverb.damp=0.50',
      '-o',
      'synth.reverb.width=0.80',
      '-o',
      'synth.reverb.level=0.14',
      '-o',
      'synth.chorus.active=1',
      '-o',
      'synth.chorus.nr=3',
      '-o',
      'synth.chorus.level=0.28',
      '-o',
      'synth.chorus.depth=3.6',
      SOUNDFONT_PATH,
      midPath
    ],
    { maxBuffer: 8 * 1024 * 1024 }
  );

  // 2. Apply Biome-Matched Stereo Convolution Reverb + Optional Tempo-Synced OSMS Shimmer Echo!
  //    Bass stays 100% dry & centered via 420Hz HPF on the echo return and 135Hz HPF on the hall.
  const spaceWetScale = space === 'cozy' ? 0.86 : space === 'cathedral' ? 1.15 : 1.0;
  const wetMix = clamp((0.17 + track.reverbMix * 0.40) * spaceWetScale, 0.20, 0.48).toFixed(3);
  const dryMix = (1.0 - Number(wetMix) * 0.34).toFixed(3);
  const wetLp = space === 'cathedral' ? 9200 : space === 'cozy' ? 6800 : 7800;
  const delayMix = Number(track.delayMix ?? 0);
  let spaceFilterComplex;
  if (delayMix >= 0.08) {
    const delayMs = clamp(Math.round((track.delayBeats ?? 0.75) * (60000 / track.bpm)), 140, 640);
    const echoDecay = clamp(0.24 + delayMix * 0.48, 0.24, 0.44).toFixed(2);
    const echoWet = clamp(delayMix * 0.35, 0.04, 0.14).toFixed(3);
    spaceFilterComplex =
      `[0:a]asplit=3[dry][toecho][toir];` +
      `[toecho]highpass=f=420,lowpass=f=4600,aecho=0.88:0.78:${delayMs}:${echoDecay},adelay=0|14,volume=${echoWet}[e1];` +
      `[toir][1:a]afir=dry=0:wet=10[wet];` +
      `[dry]volume=${dryMix}[d1];` +
      `[wet]highpass=f=135,lowpass=f=${wetLp},volume=${wetMix}[w1];` +
      `[d1][e1][w1]amix=inputs=3:duration=first:normalize=0`;
  } else {
    spaceFilterComplex =
      `[0:a]asplit=2[dry][toir];` +
      `[toir][1:a]afir=dry=0:wet=10[wet];` +
      `[dry]volume=${dryMix}[d1];` +
      `[wet]highpass=f=135,lowpass=f=${wetLp},volume=${wetMix}[w1];` +
      `[d1][w1]amix=inputs=2:duration=first:normalize=0`;
  }

  await execFileAsync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      rawWavPath,
      '-i',
      irWavPath,
      '-filter_complex',
      spaceFilterComplex,
      '-c:a',
      'pcm_f32le',
      hallWavPath
    ],
    { maxBuffer: 8 * 1024 * 1024 }
  );

  // 3. Slice exact seamless window with pure 1.40s natural hall/echo tail (ZERO re-triggered downbeat!):
  //    - Intro tracks: [0, introDurationSec + loopDurationSec + OVERLAP_TAIL_SEC]
  //    - Standard loops: [loopDurationSec, 2*loopDurationSec + OVERLAP_TAIL_SEC]
  const sliceStart = introBeats > 0 ? 0 : loopDurationSec;
  const sliceDur = (totalMusicalSec + OVERLAP_TAIL_SEC).toFixed(6);
  await execFileAsync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      hallWavPath,
      '-af',
      `atrim=start=${sliceStart.toFixed(6)}:duration=${sliceDur},asetpts=PTS-STARTPTS`,
      '-c:a',
      'pcm_f32le',
      slicedWavPath
    ],
    { maxBuffer: 8 * 1024 * 1024 }
  );

  // 4. Acoustic-Space Tailored Studio Bus EQ + Stereo Width + Gentle Glue Compression + -16 LUFS Linear Mastering
  const studioBus =
    space === 'cozy'
      ? 'highpass=f=30,equalizer=f=110:width_type=o:width=1.3:g=1.2,equalizer=f=320:width_type=o:width=1.1:g=-1.3,equalizer=f=4800:width_type=o:width=1.8:g=1.3,stereotools=mlev=0.98:slev=1.08,acompressor=threshold=-18dB:ratio=1.75:attack=18:release=140:makeup=1'
      : space === 'cathedral'
        ? 'highpass=f=28,equalizer=f=110:width_type=o:width=1.3:g=1.1,equalizer=f=340:width_type=o:width=1.1:g=-1.2,equalizer=f=6200:width_type=o:width=1.9:g=1.8,stereotools=mlev=0.97:slev=1.14,acompressor=threshold=-18dB:ratio=1.75:attack=22:release=165:makeup=1'
        : 'highpass=f=30,equalizer=f=115:width_type=o:width=1.3:g=1.4,equalizer=f=340:width_type=o:width=1.1:g=-1.1,equalizer=f=5200:width_type=o:width=1.8:g=1.5,stereotools=mlev=0.98:slev=1.11,acompressor=threshold=-18dB:ratio=1.8:attack=20:release=150:makeup=1';
  const gainDb = await analyzeTrackGainDb(slicedWavPath, studioBus);
  const tailFadeDur = 0.42;
  const fadeOutStart = (totalMusicalSec + OVERLAP_TAIL_SEC - tailFadeDur).toFixed(6);
  const masterChain = [
    studioBus,
    `volume=${gainDb.toFixed(2)}dB`,
    'alimiter=limit=0.90:attack=4:release=55:level=disabled',
    `afade=t=out:st=${fadeOutStart}:d=${tailFadeDur.toFixed(2)}`
  ].join(',');

  // 5. Encode crisp 128 kbps high-precision stereo MP3 (LAME q=0 psychoacoustic engine)
  await execFileAsync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      slicedWavPath,
      '-af',
      masterChain,
      '-c:a',
      'libmp3lame',
      '-b:a',
      '128k',
      '-compression_level',
      '0',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      '2',
      outMp3Path
    ],
    { maxBuffer: 8 * 1024 * 1024 }
  );

  const szKb = (statSync(outMp3Path).size / 1024).toFixed(1);
  const introTag = introBeats > 0 ? ` (intro ${introDurationSec.toFixed(1)}s + loop ${loopDurationSec.toFixed(1)}s | ${space})` : ` (${space})`;
  return `  ✓ ${track.id.padEnd(17)} ${totalMusicalSec.toFixed(2).padStart(6)}s | gain ${gainDb >= 0 ? '+' : ''}${gainDb.toFixed(1)}dB | ${szKb.padStart(6)} KB${introTag}`;
}

async function main() {
  if (!SOUNDFONT_PATH || !existsSync(SOUNDFONT_PATH)) {
    console.error('Missing SoundFont. Install musescore-general-soundfont or fluid-soundfont-gm first.');
    process.exit(1);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const tracks = await loadCanonicalTracks();
  const filterIds = process.argv.slice(2);
  const trackList = Object.values(tracks).filter(
    (t) => filterIds.length === 0 || filterIds.includes(t.id)
  );

  const workDir = mkdtempSync(join(tmpdir(), 'lutik-ost-render-'));
  const irPaths = {
    cozy: join(workDir, 'cozy_studio_ir.wav'),
    hall: join(workDir, 'concert_hall_ir.wav'),
    cathedral: join(workDir, 'cathedral_shimmer_ir.wav')
  };
  generateAcousticSpaceIrWav(irPaths.cozy, 'cozy');
  generateAcousticSpaceIrWav(irPaths.hall, 'hall');
  generateAcousticSpaceIrWav(irPaths.cathedral, 'cathedral');

  const workers = Math.min(4, Math.max(1, cpus().length));
  console.log(
    `Rendering ${trackList.length} Lutik OSMS Studio Orchestral tracks (${workers} workers) via ${USING_MUSESCORE_SF ? 'MuseScore_General_Full' : 'FluidR3_GM'} + 3 Acoustic Spaces + Tempo-Synced Shimmer Echo...`
  );

  try {
    let cursor = 0;
    const logs = new Array(trackList.length);
    const runWorker = async () => {
      while (cursor < trackList.length) {
        const idx = cursor++;
        logs[idx] = await renderSingleTrack(trackList[idx], workDir, irPaths);
      }
    };
    await Promise.all(Array.from({ length: workers }, () => runWorker()));
    for (const line of logs) {
      if (line) console.log(line);
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }

  // Write MIT / CC0 SoundFont attribution notice alongside the rendered stems
  writeFileSync(
    join(OUT_DIR, 'CREDITS.txt'),
    [
      'Lutik Original Soundtrack — OSMS-Inspired Studio Orchestral Stems',
      `All ${Object.keys(tracks).length} musical compositions are original works created for Lutik.`,
      '',
      'Studio instrument samples rendered via FluidSynth with custom concert-hall convolution reverb:',
      '  MuseScore_General_HQ SoundFont — Copyright (c) 2018-2021 S. Christian Collins',
      '    Includes Splendid Grand Piano (Public Domain), VSCO 2.1.1 Community Edition Strings (CC0),',
      '    MuseScore Drumline (CC0), and Versilian Community Sample Library Cymbals (CC0).',
      '    Released under the MIT License (with CC0 / Public Domain sample components).',
      '  Fluid (R3) General MIDI SoundFont — Copyright (c) 2000-2002, 2008 Frank Wen',
      '    Released under the MIT License.',
      ''
    ].join('\n'),
    'utf8'
  );

  // Regenerate packages/client/src/musicStemManifest.ts from all present MP3 stems
  const entries = [];
  let totalBytes = 0;
  for (const track of Object.values(tracks)) {
    const filePath = join(OUT_DIR, `${track.id}.mp3`);
    if (!existsSync(filePath)) continue;
    const bytes = statSync(filePath).size;
    totalBytes += bytes;
    const introBeats = Math.max(0, track.introBeats ?? 0);
    const repeatBeats = track.loopBeats - introBeats;
    const introDurationSec = Number((introBeats * (60 / track.bpm)).toFixed(6));
    const loopDurationSec = Number((repeatBeats * (60 / track.bpm)).toFixed(6));
    entries.push(
      `  ${track.id}: { url: './music/${track.id}.mp3', introDurationSec: ${introDurationSec}, loopDurationSec: ${loopDurationSec}, overlapTailSec: ${OVERLAP_TAIL_SEC}, bpm: ${track.bpm}, introBeats: ${introBeats}, loopBeats: ${track.loopBeats}, bytes: ${bytes} }`
    );
  }

  const manifestSource = `/**
 * Auto-generated manifest for Lutik's pre-rendered OSMS studio orchestral stems.
 * Regenerated by \`node scripts/render-orchestral-ost.mjs\`.
 */

import type { MusicTrackId } from './musicSynth.js';

export interface MusicStemEntry {
  url: string;
  /** One-time opening intro duration in seconds before the repeating loop begins (0 if none) */
  introDurationSec: number;
  /** Exact repeating musical loop duration in seconds ((loopBeats - introBeats) * 60 / bpm) */
  loopDurationSec: number;
  /** Natural concert-hall reverb tail overhang past loop end for zero-click Web Audio overlap looping */
  overlapTailSec: number;
  bpm: number;
  /** Opening intro length in beats (0 if loop begins at beat 0) */
  introBeats: number;
  /** Total composition span in beats */
  loopBeats: number;
  bytes: number;
}

export const MUSIC_STEM_MANIFEST: Record<MusicTrackId, MusicStemEntry> = {
${entries.join(',\n')}
};
`;

  writeFileSync(MANIFEST_TS, manifestSource, 'utf8');
  console.log(
    `\nWrote ${entries.length} studio orchestral stems (${(totalBytes / (1024 * 1024)).toFixed(2)} MB total) + ${MANIFEST_TS}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
