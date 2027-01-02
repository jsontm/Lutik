#!/usr/bin/env node
/**
 * Studio Orchestral SFX Fanfare Render Pipeline for Lutik.
 *
 * Composes 7 signature orchestral gameplay stings (Level Up, Skill Level Up,
 * Job Advancement, Quest Complete, Mythic Drop, PQ Clear, and Boss Horn),
 * renders them through FluidSynth using the MIT-licensed `FluidR3_GM.sf2`
 * SoundFont (concert harp, celesta, glockenspiel, French horn, trumpet,
 * flute, strings, choir, timpani, and cymbal), applies cohesive studio
 * mastering via FFmpeg, writes compact stereo MP3 assets under
 * `packages/client/public/sfx/`, and regenerates
 * `packages/client/src/sfxStingManifest.ts`.
 *
 * Usage:
 *   node scripts/render-orchestral-sfx.mjs
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const OUT_DIR = join(REPO_ROOT, 'packages/client/public/sfx');
const MANIFEST_TS = join(REPO_ROOT, 'packages/client/src/sfxStingManifest.ts');
const DEFAULT_SOUNDFONTS = [
  process.env.LUTIK_SOUNDFONT_PATH,
  '/usr/share/sounds/sf3/MuseScore_General_Full.sf3',
  '/usr/share/sounds/sf3/MuseScore_General.sf3',
  '/usr/share/sounds/sf2/FluidR3_GM.sf2'
].filter(Boolean);
const SOUNDFONT_PATH = DEFAULT_SOUNDFONTS.find((p) => existsSync(p)) || DEFAULT_SOUNDFONTS[0];

const PPQ = 480;
const BPM = 120; // 1 beat = 0.500s exact

const GM_PATCHES = {
  celesta: { program: 8, volume: 112, pan: 72, reverb: 86, chorus: 24 },
  glock: { program: 9, volume: 102, pan: 84, reverb: 82, chorus: 18 },
  harp: { program: 46, volume: 112, pan: 42, reverb: 84, chorus: 22, sustain: true },
  timpani: { program: 47, volume: 118, pan: 52, reverb: 56, chorus: 0 },
  strings: { program: 49, volume: 92, pan: 64, reverb: 92, chorus: 40 },
  choir: { program: 52, volume: 88, pan: 64, reverb: 98, chorus: 44 },
  pipe_organ: { program: 19, volume: 92, pan: 64, reverb: 92, chorus: 24 },
  trumpet: { program: 56, volume: 92, pan: 74, reverb: 74, chorus: 14 },
  horn: { program: 60, volume: 114, pan: 46, reverb: 80, chorus: 18 },
  brass_ens: { program: 61, volume: 102, pan: 58, reverb: 80, chorus: 18 },
  flute: { program: 73, volume: 108, pan: 60, reverb: 76, chorus: 16 }
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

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

function buildTrackChunk(events) {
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

function note(inst, startSec, durSec, midi, vel = 0.8) {
  return { inst, startSec, durSec, midi, vel };
}

function chord(inst, startSec, durSec, midis, vel = 0.72) {
  return midis.map((m) => note(inst, startSec, durSec, m, vel));
}

function arp(inst, startSec, stepSec, durSec, midis, velStart = 0.72, velEnd = 0.92) {
  return midis.map((m, idx) => {
    const frac = midis.length > 1 ? idx / (midis.length - 1) : 1;
    return note(inst, startSec + idx * stepSec, durSec, m, velStart + (velEnd - velStart) * frac);
  });
}

function perc(startSec, gmNote, vel = 0.75) {
  return { perc: true, startSec, gmNote, vel };
}

/**
 * 7 signature studio orchestral SFX fanfares & boss cues.
 * Duration kept crisp (1.15s–2.10s) so all 7 MP3 stings stay ~50–60 KB total
 * while retaining lush concert-hall reverberation tails.
 */
const STINGS = [
  {
    id: 'level_up',
    label: 'Level Up Fanfare',
    durationSec: 1.85,
    duckDepth: 0.28,
    duckHoldMs: 1200,
    events: [
      // Crisp noble timpani pickup & bloom (A2 -> E3 -> A3)
      note('timpani', 0.0, 0.3, 45, 0.65),
      note('timpani', 0.14, 0.3, 52, 0.72),
      note('timpani', 0.28, 0.85, 45, 0.92),
      // Radiant sweeping Concert Harp A-major9 arpeggio
      ...arp('harp', 0.02, 0.048, 1.05, [57, 61, 64, 69, 71, 73, 76, 81], 0.68, 0.94),
      // Warm French Horn triumphant ascent (E4 -> A4 -> C#5 -> E5)
      note('horn', 0.0, 0.15, 64, 0.74),
      note('horn', 0.14, 0.15, 69, 0.8),
      note('horn', 0.28, 0.22, 73, 0.86),
      note('horn', 0.44, 0.95, 76, 0.92),
      note('horn', 0.44, 0.95, 69, 0.72),
      // Lush Strings A-major bloom
      ...chord('strings', 0.28, 1.15, [57, 64, 69, 73], 0.68),
      // Shimmering Celesta starlight crown
      ...arp('celesta', 0.32, 0.075, 0.95, [81, 85, 88, 93], 0.78, 0.96)
    ]
  },
  {
    id: 'skill_level_up',
    label: 'Skill Level Up Chime',
    durationSec: 1.18,
    duckDepth: 0.62,
    duckHoldMs: 580,
    events: [
      // Sunlit G-major harp upward arpeggio
      ...arp('harp', 0.0, 0.055, 0.72, [67, 71, 74, 79, 83], 0.72, 0.92),
      // Airy Celesta + Glockenspiel artisan chime
      ...arp('celesta', 0.06, 0.075, 0.72, [79, 83, 86, 91], 0.74, 0.94),
      note('glock', 0.29, 0.65, 91, 0.78),
      // Subtle warm strings landing
      ...chord('strings', 0.24, 0.68, [67, 71, 74], 0.48)
    ]
  },
  {
    id: 'job_advance',
    label: 'Job Advancement Fanfare',
    durationSec: 2.15,
    duckDepth: 0.22,
    duckHoldMs: 1550,
    events: [
      // Ceremonial Timpani triple pickup + royal cymbal arrival
      note('timpani', 0.0, 0.24, 45, 0.68),
      note('timpani', 0.14, 0.24, 45, 0.74),
      note('timpani', 0.28, 0.45, 50, 0.88),
      note('timpani', 0.74, 1.05, 50, 0.96),
      perc(0.74, 49, 0.56),
      // Heroic French Horn + Trumpet royal theme in D Major
      note('horn', 0.0, 0.14, 62, 0.76),
      note('horn', 0.14, 0.14, 69, 0.82),
      note('horn', 0.28, 0.24, 74, 0.88),
      note('horn', 0.52, 0.22, 76, 0.86),
      note('horn', 0.74, 1.05, 78, 0.95),
      note('horn', 0.74, 1.05, 69, 0.78),
      note('trumpet', 0.28, 0.22, 74, 0.72),
      note('trumpet', 0.52, 0.22, 76, 0.74),
      note('trumpet', 0.74, 1.0, 81, 0.86),
      // Grand Concert Harp sweep on climax
      ...arp('harp', 0.68, 0.042, 1.15, [50, 57, 62, 66, 69, 74, 78, 81, 86], 0.72, 0.96),
      // Majestic Strings + Choir halo
      ...chord('strings', 0.28, 0.44, [50, 57, 62, 66], 0.64),
      ...chord('strings', 0.74, 1.15, [50, 57, 62, 66, 69], 0.76),
      ...chord('choir', 0.76, 1.1, [62, 66, 69, 74], 0.62),
      // Sparkling Celesta cascade
      ...arp('celesta', 0.82, 0.075, 0.95, [81, 86, 90, 93], 0.8, 0.96)
    ]
  },
  {
    id: 'quest_complete',
    label: 'Quest Complete Cadence',
    durationSec: 1.72,
    duckDepth: 0.3,
    duckHoldMs: 1100,
    events: [
      // Storybook C-major warm harp progression (C -> F -> G -> Cmaj9)
      ...arp('harp', 0.0, 0.05, 0.48, [60, 64, 67], 0.68, 0.8),
      ...arp('harp', 0.24, 0.05, 0.48, [65, 69, 72], 0.72, 0.84),
      ...arp('harp', 0.48, 0.05, 0.5, [67, 71, 74], 0.76, 0.88),
      ...arp('harp', 0.7, 0.045, 0.9, [60, 64, 67, 72, 74, 76], 0.76, 0.94),
      // Sweet Concert Flute storybook cadence (G5 -> A5 -> B5 -> C6)
      note('flute', 0.04, 0.2, 79, 0.74),
      note('flute', 0.26, 0.2, 81, 0.78),
      note('flute', 0.5, 0.2, 83, 0.82),
      note('flute', 0.72, 0.78, 84, 0.88),
      // Shimmering Celesta bell crown
      ...arp('celesta', 0.72, 0.075, 0.82, [84, 88, 91, 96], 0.78, 0.95),
      // Intimate warm strings resolution
      ...chord('strings', 0.7, 0.86, [60, 64, 67, 72], 0.66)
    ]
  },
  {
    id: 'mythic_drop',
    label: 'Mythic Drop Chime',
    durationSec: 1.78,
    duckDepth: 0.34,
    duckHoldMs: 1120,
    events: [
      // Luminous D-Lydian (G# shimmer!) crystalline Celesta + Glockenspiel spiral
      ...arp('celesta', 0.0, 0.068, 1.05, [74, 81, 86, 90, 92, 93, 98], 0.76, 0.98),
      ...arp('glock', 0.04, 0.095, 0.95, [86, 90, 93, 98], 0.7, 0.92),
      // Lush Harp waterfall
      ...arp('harp', 0.02, 0.048, 1.05, [62, 66, 69, 73, 76, 80, 81, 86], 0.72, 0.94),
      // Ethereal Choir + High Strings treasure halo
      ...chord('choir', 0.24, 1.25, [69, 74, 78, 81], 0.64),
      ...chord('strings', 0.22, 1.22, [62, 69, 74, 78], 0.58)
    ]
  },
  {
    id: 'pq_clear',
    label: 'Party Quest Victory',
    durationSec: 2.02,
    duckDepth: 0.24,
    duckHoldMs: 1450,
    events: [
      // Jubilant Timpani victory roll + bright cymbal
      note('timpani', 0.0, 0.22, 48, 0.72),
      note('timpani', 0.14, 0.22, 48, 0.76),
      note('timpani', 0.28, 0.35, 53, 0.88),
      note('timpani', 0.62, 0.98, 41, 0.96),
      perc(0.62, 49, 0.54),
      // Triumphant F-major French Horn + Trumpet fanfare
      note('horn', 0.0, 0.14, 60, 0.78),
      note('horn', 0.14, 0.14, 65, 0.84),
      note('horn', 0.28, 0.18, 69, 0.88),
      note('horn', 0.46, 0.16, 72, 0.86),
      note('horn', 0.62, 1.05, 77, 0.96),
      note('horn', 0.62, 1.05, 69, 0.78),
      note('trumpet', 0.28, 0.18, 69, 0.74),
      note('trumpet', 0.46, 0.16, 72, 0.78),
      note('trumpet', 0.62, 0.98, 77, 0.88),
      // Sweeping Victory Harp & Celesta sparkle
      ...arp('harp', 0.58, 0.044, 1.08, [53, 57, 60, 65, 69, 72, 77, 81], 0.74, 0.95),
      ...arp('celesta', 0.68, 0.072, 0.92, [81, 84, 89, 93], 0.78, 0.96),
      ...chord('strings', 0.62, 1.08, [53, 60, 65, 69], 0.74)
    ]
  },
  {
    id: 'boss_horn',
    label: 'Boss War-Horn',
    durationSec: 1.72,
    duckDepth: 0.3,
    duckHoldMs: 1120,
    events: [
      // Thunderous war-timpani strikes
      note('timpani', 0.0, 0.55, 38, 0.96),
      note('timpani', 0.42, 0.95, 34, 0.98),
      // Ominous low French Horn octave war-call (D3+D4 -> Bb2+Bb3 dark minor sixth drop!)
      note('horn', 0.0, 0.42, 50, 0.96),
      note('horn', 0.0, 0.42, 62, 0.88),
      note('horn', 0.0, 0.42, 57, 0.74),
      note('horn', 0.4, 0.98, 46, 0.98),
      note('horn', 0.4, 0.98, 58, 0.9),
      note('horn', 0.4, 0.98, 53, 0.76),
      // Dark resonant Low Strings tension swell
      ...chord('strings', 0.02, 0.42, [38, 45, 50, 53], 0.74),
      ...chord('strings', 0.4, 1.05, [34, 41, 46, 53], 0.82)
    ]
  },
  {
    id: 'defeat',
    label: 'Fallen Hero Elegy',
    durationSec: 1.85,
    duckDepth: 0.24,
    duckHoldMs: 1300,
    events: [
      // Solemn low D-minor descending strings & mournful French horn sigh
      ...chord('strings', 0.0, 0.78, [38, 45, 50, 53], 0.72),
      ...chord('strings', 0.72, 1.0, [36, 43, 48, 52], 0.66),
      note('horn', 0.04, 0.62, 57, 0.72),
      note('horn', 0.64, 0.92, 53, 0.68),
      note('horn', 0.64, 0.92, 50, 0.56),
      // Soft descending Concert Harp + muted Celesta toll
      ...arp('harp', 0.06, 0.14, 0.85, [69, 65, 62, 57, 53, 50], 0.68, 0.48),
      note('celesta', 0.76, 0.9, 62, 0.56)
    ]
  },
  {
    id: 'boss_spawn',
    label: 'World Boss Herald',
    durationSec: 2.02,
    duckDepth: 0.26,
    duckHoldMs: 1450,
    events: [
      // Rolling war-timpani thunder into realm-wide herald strike
      note('timpani', 0.0, 0.35, 38, 0.76),
      note('timpani', 0.18, 0.35, 38, 0.84),
      note('timpani', 0.36, 0.52, 45, 0.92),
      note('timpani', 0.86, 1.0, 38, 0.98),
      perc(0.86, 49, 0.56),
      // Distant resonant French Horn realm herald fifth (D3 -> A3 -> D4 -> F4)
      note('horn', 0.04, 0.34, 50, 0.88),
      note('horn', 0.36, 0.48, 57, 0.94),
      note('horn', 0.84, 1.02, 62, 0.98),
      note('horn', 0.84, 1.02, 50, 0.86),
      note('trumpet', 0.86, 0.96, 65, 0.74),
      // Epic dark choir + low strings bloom
      ...chord('strings', 0.36, 1.4, [38, 45, 50, 53], 0.74),
      ...chord('choir', 0.84, 1.0, [50, 57, 62, 65], 0.68)
    ]
  },
  {
    id: 'boss_victory',
    label: 'World Boss Vanquished',
    durationSec: 2.2,
    duckDepth: 0.2,
    duckHoldMs: 1650,
    events: [
      // Monumental Timpani & Cymbal arrival
      note('timpani', 0.0, 0.26, 43, 0.78),
      note('timpani', 0.15, 0.26, 43, 0.82),
      note('timpani', 0.3, 0.4, 50, 0.9),
      note('timpani', 0.74, 1.1, 43, 0.98),
      perc(0.74, 49, 0.64),
      // Monumental G-Major French Horn + Trumpet triumph
      note('horn', 0.0, 0.16, 62, 0.82),
      note('horn', 0.15, 0.16, 67, 0.86),
      note('horn', 0.3, 0.22, 71, 0.9),
      note('horn', 0.52, 0.22, 74, 0.9),
      note('horn', 0.74, 1.12, 79, 0.98),
      note('horn', 0.74, 1.12, 71, 0.82),
      note('trumpet', 0.3, 0.22, 71, 0.76),
      note('trumpet', 0.52, 0.22, 74, 0.82),
      note('trumpet', 0.74, 1.05, 79, 0.92),
      // Sweeping Concert Harp + Celesta + Choir climax
      ...arp('harp', 0.68, 0.04, 1.2, [55, 59, 62, 67, 71, 74, 79, 83, 86], 0.76, 0.98),
      ...arp('celesta', 0.82, 0.072, 1.0, [79, 83, 86, 91], 0.8, 0.96),
      ...chord('strings', 0.74, 1.2, [55, 62, 67, 71], 0.78),
      ...chord('choir', 0.76, 1.15, [62, 67, 71, 74], 0.72)
    ]
  },
  {
    id: 'forge_success',
    label: 'Masterwork Temper Chime',
    durationSec: 1.42,
    duckDepth: 0.58,
    duckHoldMs: 700,
    events: [
      // Bright tempered-steel ringing Glockenspiel + Celesta shimmer in E Major
      ...arp('glock', 0.0, 0.06, 0.78, [76, 80, 83, 88], 0.78, 0.96),
      ...arp('celesta', 0.04, 0.068, 0.88, [76, 80, 83, 88, 92], 0.76, 0.96),
      // Radiant Concert Harp sweep + warm French Horn resolution
      ...arp('harp', 0.02, 0.048, 0.92, [64, 68, 71, 76, 80, 83], 0.72, 0.94),
      note('horn', 0.24, 0.8, 64, 0.68),
      note('horn', 0.24, 0.8, 71, 0.62)
    ]
  },
  {
    id: 'raid_victory',
    label: 'Guild Raid Sovereign Victory',
    durationSec: 2.35,
    duckDepth: 0.18,
    duckHoldMs: 1800,
    events: [
      // Monumental 8-Player Raid victory fanfare in D Major (Organ + Brass + Choir + Harp + Celesta!)
      note('timpani', 0.0, 0.22, 45, 0.76),
      note('timpani', 0.15, 0.22, 45, 0.82),
      note('timpani', 0.30, 0.36, 50, 0.94),
      note('timpani', 0.76, 1.15, 38, 0.98),
      perc(0.76, 49, 0.62),
      // Heroic Brass Section + French Horn sovereign ascent
      note('brass_ens', 0.0, 0.14, 62, 0.78),
      note('brass_ens', 0.15, 0.14, 66, 0.84),
      note('brass_ens', 0.30, 0.22, 69, 0.90),
      note('brass_ens', 0.54, 0.20, 74, 0.92),
      note('brass_ens', 0.76, 1.18, 78, 0.96),
      note('horn', 0.30, 0.22, 62, 0.82),
      note('horn', 0.54, 0.20, 69, 0.86),
      note('horn', 0.76, 1.18, 74, 0.90),
      note('trumpet', 0.76, 1.10, 81, 0.86),
      // Cathedral Pipe Organ + Choir radiant cadence
      ...chord('pipe_organ', 0.76, 1.22, [50, 57, 62, 66, 69], 0.72),
      ...chord('choir', 0.78, 1.20, [62, 66, 69, 74], 0.70),
      ...chord('strings', 0.30, 0.44, [50, 57, 62, 66], 0.68),
      ...chord('strings', 0.76, 1.25, [50, 57, 62, 66, 74], 0.78),
      // Sweeping Victory Concert Harp & Celesta crown
      ...arp('harp', 0.70, 0.04, 1.25, [50, 57, 62, 66, 69, 74, 78, 81, 86], 0.76, 0.98),
      ...arp('celesta', 0.84, 0.072, 1.05, [81, 86, 90, 93, 98], 0.82, 0.98)
    ]
  },
  {
    id: 'diary_complete',
    label: 'Zone Diary Completion Cadence',
    durationSec: 1.85,
    duckDepth: 0.3,
    duckHoldMs: 1150,
    events: [
      // Storybook G-Major cartographer's harp cadence (G -> C -> D -> Gmaj9)
      ...arp('harp', 0.0, 0.048, 0.48, [55, 59, 62, 67], 0.70, 0.84),
      ...arp('harp', 0.28, 0.048, 0.48, [60, 64, 67, 72], 0.74, 0.88),
      ...arp('harp', 0.56, 0.048, 0.52, [62, 66, 69, 74], 0.78, 0.92),
      ...arp('harp', 0.80, 0.044, 0.95, [55, 59, 62, 66, 69, 71, 74, 79], 0.78, 0.96),
      // Sweet Concert Flute storybook ascent
      note('flute', 0.04, 0.22, 74, 0.76),
      note('flute', 0.30, 0.22, 76, 0.80),
      note('flute', 0.58, 0.20, 78, 0.84),
      note('flute', 0.82, 0.82, 79, 0.92),
      // Sparkling Celesta & Glockenspiel badge stamp
      ...arp('celesta', 0.80, 0.07, 0.88, [79, 83, 86, 91], 0.80, 0.96),
      note('glock', 1.02, 0.65, 91, 0.78),
      ...chord('strings', 0.80, 0.92, [55, 59, 62, 67], 0.68)
    ]
  },
  {
    id: 'portal_chime',
    label: 'Starloom Portal Shimmer',
    durationSec: 0.68,
    duckDepth: 1.0,
    duckHoldMs: 0,
    events: [
      // Airy MapleStory-inspired crystalline Harp + Celesta portal whoosh shimmer (zero BGM ducking)
      ...arp('harp', 0.0, 0.036, 0.52, [69, 74, 78, 81, 86], 0.66, 0.88),
      ...arp('celesta', 0.04, 0.048, 0.54, [81, 86, 90, 93], 0.72, 0.92)
    ]
  }
];

function secToTicks(sec) {
  return Math.max(0, Math.round((sec * BPM) / 60 * PPQ));
}

function buildStingMidi(sting) {
  const tempoUs = Math.round(60_000_000 / BPM);
  const tailTick = secToTicks(sting.durationSec + 1.5);

  const tempoEvents = [
    { tick: 0, order: 0, bytes: [0xff, 0x51, 0x03, (tempoUs >> 16) & 0xff, (tempoUs >> 8) & 0xff, tempoUs & 0xff] },
    { tick: 0, order: 1, bytes: [0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08] },
    { tick: tailTick, order: 9, bytes: [0xff, 0x01, 0x00] }
  ];

  const usedInsts = [...new Set(sting.events.filter((e) => !e.perc).map((e) => e.inst))];
  const channels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
  const midiTracks = [buildTrackChunk(tempoEvents)];

  usedInsts.forEach((inst, idx) => {
    const ch = channels[idx];
    const cfg = GM_PATCHES[inst];
    const evs = [
      { tick: 0, order: 0, bytes: [0xc0 | ch, cfg.program] },
      { tick: 0, order: 1, bytes: [0xb0 | ch, 7, cfg.volume] },
      { tick: 0, order: 2, bytes: [0xb0 | ch, 10, cfg.pan] },
      { tick: 0, order: 3, bytes: [0xb0 | ch, 91, cfg.reverb] },
      { tick: 0, order: 4, bytes: [0xb0 | ch, 93, cfg.chorus] },
      { tick: 0, order: 5, bytes: [0xb0 | ch, 11, 118] }
    ];
    if (cfg.sustain) {
      evs.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 64, 120] });
      evs.push({ tick: secToTicks(sting.durationSec - 0.12), order: 2, bytes: [0xb0 | ch, 64, 0] });
    }
    for (const n of sting.events.filter((e) => !e.perc && e.inst === inst)) {
      const startTick = secToTicks(n.startSec);
      const endTick = Math.max(startTick + 24, secToTicks(n.startSec + n.durSec));
      const midi = clamp(Math.round(n.midi), 24, 108);
      const vel = clamp(Math.round(n.vel * 127), 24, 126);
      evs.push({ tick: startTick, order: 6, bytes: [0x90 | ch, midi, vel] });
      evs.push({ tick: endTick, order: 1, bytes: [0x80 | ch, midi, 0] });
    }
    midiTracks.push(buildTrackChunk(evs));
  });

  const percEvs = sting.events.filter((e) => e.perc);
  if (percEvs.length > 0) {
    const ch = 9;
    const evs = [
      { tick: 0, order: 1, bytes: [0xb0 | ch, 7, 102] },
      { tick: 0, order: 2, bytes: [0xb0 | ch, 91, 74] }
    ];
    for (const p of percEvs) {
      const t = secToTicks(p.startSec);
      const vel = clamp(Math.round(p.vel * 127), 24, 120);
      evs.push({ tick: t, order: 6, bytes: [0x90 | ch, p.gmNote, vel] });
      evs.push({ tick: t + secToTicks(0.6), order: 1, bytes: [0x80 | ch, p.gmNote, 0] });
    }
    midiTracks.push(buildTrackChunk(evs));
  }

  const header = Buffer.from([
    0x4d, 0x54, 0x68, 0x64,
    ...writeU32(6),
    ...writeU16(1),
    ...writeU16(midiTracks.length),
    ...writeU16(PPQ)
  ]);
  return Buffer.concat([header, ...midiTracks]);
}

function generateSfxHallIrWav(outPath, durationSec = 1.45) {
  const sr = 44100;
  const numSamples = Math.floor(sr * durationSec);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const early = [
    [0.01, 0.44, 0.25],
    [0.017, 0.22, 0.40],
    [0.025, 0.30, 0.21],
    [0.036, 0.19, 0.26]
  ];
  for (const [sec, lA, rA] of early) {
    const idx = Math.floor(sec * sr);
    if (idx < numSamples) {
      left[idx] += lA;
      right[idx] += rA;
    }
  }
  let sL = 246813;
  let sR = 753191;
  const randL = () => {
    sL = (Math.imul(sL, 1664525) + 1013904223) >>> 0;
    return (sL / 0x100000000) * 2 - 1;
  };
  const randR = () => {
    sR = (Math.imul(sR, 1664525) + 1013904223) >>> 0;
    return (sR / 0x100000000) * 2 - 1;
  };
  let lpL = 0;
  let lpR = 0;
  const pre = Math.floor(0.018 * sr);
  for (let i = pre; i < numSamples; i++) {
    const t = (i - pre) / sr;
    const decay = Math.exp(-t * 3.5) * 0.48 + Math.exp(-t * 7.2) * 0.52;
    const alpha = clamp(0.45 - t * 0.18, 0.14, 0.45);
    lpL += alpha * (randL() - lpL);
    lpR += alpha * (randR() - lpR);
    left[i] += lpL * decay * 0.26;
    right[i] += lpR * decay * 0.26;
  }
  let sumSq = 0;
  for (let i = 0; i < numSamples; i++) sumSq += left[i] * left[i] + right[i] * right[i];
  const scale = 0.7 / Math.max(0.001, Math.sqrt(sumSq));
  const dataBytes = numSamples * 8;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(3, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 8, 28);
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

function main() {
  if (!existsSync(SOUNDFONT_PATH)) {
    throw new Error(`SoundFont not found at ${SOUNDFONT_PATH}`);
  }
  mkdirSync(OUT_DIR, { recursive: true });
  const workDir = mkdtempSync(join(tmpdir(), 'lutik-sfx-'));
  const irWavPath = join(workDir, 'sfx_hall_ir.wav');
  generateSfxHallIrWav(irWavPath, 1.45);
  console.log(`Rendering ${STINGS.length} studio orchestral SFX stings with ${SOUNDFONT_PATH} + Hall Convolution...`);

  const manifestEntries = [];
  let totalBytes = 0;

  try {
    for (const sting of STINGS) {
      const midiPath = join(workDir, `${sting.id}.mid`);
      const rawWavPath = join(workDir, `${sting.id}_raw.wav`);
      const hallWavPath = join(workDir, `${sting.id}_hall.wav`);
      const outMp3Path = join(OUT_DIR, `${sting.id}.mp3`);

      writeFileSync(midiPath, buildStingMidi(sting));

      execFileSync(
        'fluidsynth',
        [
          '-ni',
          '-F',
          rawWavPath,
          '-T',
          'wav',
          '-r',
          '44100',
          '-g',
          '0.82',
          '-R',
          '1',
          '-C',
          '1',
          '-o',
          'synth.reverb.room-size=0.45',
          '-o',
          'synth.reverb.damp=0.46',
          '-o',
          'synth.reverb.width=0.85',
          '-o',
          'synth.reverb.level=0.18',
          '-o',
          'synth.chorus.level=0.35',
          SOUNDFONT_PATH,
          midiPath
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      // Parallel studio concert-hall convolution reverb for lush orchestral fanfare blooms
      execFileSync(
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
          '[0:a]asplit=2[dry][toir];[toir][1:a]afir=dry=0:wet=10[wet];[dry]volume=0.88[d1];[wet]highpass=f=150,lowpass=f=8200,volume=0.34[w1];[d1][w1]amix=inputs=2:duration=first:normalize=0',
          '-c:a',
          'pcm_f32le',
          hallWavPath
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      // Clean orchestral brilliance EQ + linear peak normalization (preserves crisp harp/timpani transients!)
      const warmEq =
        'highpass=f=35,equalizer=f=160:width_type=o:width=1.4:g=1.4,equalizer=f=4400:width_type=o:width=1.6:g=2.0,stereotools=mlev=0.98:slev=1.08';
      const trimFilter = `atrim=0:${sting.durationSec.toFixed(3)},${warmEq}`;

      // Measure raw peak so every sting sits cleanly at -1.2 dBFS with zero compression pumping
      let maxDb = -6;
      const probeRes = spawnSync(
        'ffmpeg',
        ['-hide_banner', '-i', hallWavPath, '-af', `${trimFilter},volumedetect`, '-f', 'null', '-'],
        { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'] }
      );
      const peakMatch = (probeRes.stderr ?? '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
      if (peakMatch) maxDb = Number(peakMatch[1]);

      const boostDb = clamp(-1.2 - maxDb, -6, 16);
      const fadeStart = Math.max(0.35, sting.durationSec - 0.30).toFixed(3);
      const filterChain = [
        trimFilter,
        `volume=${boostDb.toFixed(2)}dB`,
        `afade=t=out:st=${fadeStart}:d=0.28`,
        'alimiter=limit=0.91:attack=2:release=35:level=disabled'
      ].join(',');

      // High-clarity 44.1 kHz 96 kbps stereo MP3 (LAME q=0) for sparkling celesta/harp/cymbal transients (~280 KB total)
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          hallWavPath,
          '-af',
          filterChain,
          '-c:a',
          'libmp3lame',
          '-b:a',
          '96k',
          '-compression_level',
          '0',
          '-ar',
          '44100',
          '-ac',
          '2',
          outMp3Path
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      const bytes = statSync(outMp3Path).size;
      totalBytes += bytes;
      console.log(
        `  ✓ ${sting.id.padEnd(15)} ${sting.durationSec.toFixed(2)}s | ${(bytes / 1024).toFixed(1).padStart(5)} KB | duck ${(sting.duckDepth * 100).toFixed(0)}% (${sting.duckHoldMs}ms)`
      );

      manifestEntries.push(
        `  ${sting.id}: { url: './sfx/${sting.id}.mp3', label: '${sting.label}', durationSec: ${sting.durationSec}, duckDepth: ${sting.duckDepth}, duckHoldMs: ${sting.duckHoldMs}, bytes: ${bytes} }`
      );
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }

  writeFileSync(
    join(OUT_DIR, 'CREDITS.txt'),
    [
      'Lutik Studio Orchestral SFX Fanfares & Boss Cues',
      `All ${STINGS.length} orchestral fanfare, boss, defeat & crafting sting compositions are original works created for Lutik.`,
      '',
      'Orchestral instrument samples rendered via FluidSynth with studio concert-hall convolution reverb:',
      '  MuseScore_General_HQ SoundFont — Copyright (c) 2018-2021 S. Christian Collins (MIT License / CC0 / PD)',
      '  Fluid (R3) General MIDI SoundFont — Copyright (c) 2000-2002, 2008 Frank Wen (MIT License)',
      ''
    ].join('\n'),
    'utf8'
  );

  const manifestSrc = `/**
 * Auto-generated manifest for Lutik's pre-rendered studio orchestral SFX stings.
 * Regenerated by \`node scripts/render-orchestral-sfx.mjs\`.
 */

export type SfxStingId =
  | 'level_up'
  | 'skill_level_up'
  | 'job_advance'
  | 'quest_complete'
  | 'mythic_drop'
  | 'pq_clear'
  | 'boss_horn'
  | 'defeat'
  | 'boss_spawn'
  | 'boss_victory'
  | 'forge_success'
  | 'raid_victory'
  | 'diary_complete'
  | 'portal_chime';

export interface SfxStingEntry {
  url: string;
  label: string;
  durationSec: number;
  /** Target BGM multiplier during fanfare (e.g. 0.28 ducks BGM to 28% smoothly over 350ms). */
  duckDepth: number;
  /** How long (ms) to hold BGM ducked before smoothly swelling back over 350ms. */
  duckHoldMs: number;
  bytes: number;
}

export const SFX_STING_MANIFEST: Record<SfxStingId, SfxStingEntry> = {
${manifestEntries.join(',\n')}
};
`;

  writeFileSync(MANIFEST_TS, manifestSrc, 'utf8');
  console.log(
    `\nWrote ${manifestEntries.length} studio orchestral SFX stings (${(totalBytes / 1024).toFixed(1)} KB total) + ${MANIFEST_TS}`
  );
}

main();
