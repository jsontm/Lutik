#!/usr/bin/env node
/**
 * Studio Orchestral OST Render Pipeline for Lutik.
 *
 * Reads the canonical 18 multi-section compositions directly from
 * `packages/client/src/musicTracks.ts`, generates expressive Type-1 MIDI
 * (with FluidR3_GM orchestral patches, stereo stage panning, hall reverb/chorus
 * sends, piano/harp sustain pedaling, delayed woodwind/violin vibrato, and
 * string/choir expression swells), renders 2 consecutive loops through FluidSynth
 * (`FluidR3_GM.sf2`), slices Loop #2 seamlessly so reverb tails wrap cleanly into
 * beat 0, applies linear studio loudness mastering via FFmpeg, encodes universal
 * 112 kbps stereo MP3 stems under `packages/client/public/music/`, and writes
 * `packages/client/src/musicStemManifest.ts`.
 *
 * Usage:
 *   node scripts/render-orchestral-ost.mjs             # render all 18 tracks
 *   node scripts/render-orchestral-ost.mjs lobby belfry # render specific tracks
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const TRACKS_TS = join(REPO_ROOT, 'packages/client/src/musicTracks.ts');
const OUT_DIR = join(REPO_ROOT, 'packages/client/public/music');
const MANIFEST_TS = join(REPO_ROOT, 'packages/client/src/musicStemManifest.ts');
const SOUNDFONT_PATH =
  process.env.LUTIK_SOUNDFONT_PATH || '/usr/share/sounds/sf2/FluidR3_GM.sf2';

const PPQ = 480;
const OVERLAP_TAIL_SEC = 0.32;

/**
 * Curated FluidR3_GM studio orchestral patch & console mix table.
 * Each instrument gets authentic GM program selection, stereo seating (CC10),
 * console fader level (CC7), concert hall reverb send (CC91), chorus width (CC93),
 * and velocity scaling for a balanced chamber-orchestral soundstage.
 */
const GM_PATCHES = {
  piano: { program: 0, volume: 102, pan: 56, reverb: 58, chorus: 14, velScale: 1.05, sustainPedal: true },
  harpsichord: { program: 6, volume: 88, pan: 82, reverb: 48, chorus: 10, velScale: 0.96 },
  celesta: { program: 8, volume: 106, pan: 52, reverb: 84, chorus: 24, velScale: 1.12 },
  glock: { program: 9, volume: 96, pan: 78, reverb: 80, chorus: 18, velScale: 1.02 },
  waterbell: { program: 10, volume: 102, pan: 74, reverb: 88, chorus: 34, velScale: 1.06, layerProgram: 98, layerVol: 48 },
  marimba: { program: 12, volume: 104, pan: 86, reverb: 46, chorus: 8, velScale: 1.08 },
  accordion: { program: 21, volume: 92, pan: 76, reverb: 48, chorus: 28, velScale: 0.95 },
  guitar: { program: 24, volume: 104, pan: 84, reverb: 44, chorus: 12, velScale: 1.08 },
  bass: { program: 32, volume: 112, pan: 64, reverb: 16, chorus: 0, velScale: 1.12 },
  violin: { program: 40, volume: 98, pan: 48, reverb: 72, chorus: 18, velScale: 1.04, vibrato: true },
  pizz: { program: 45, volume: 106, pan: 44, reverb: 42, chorus: 10, velScale: 1.12 },
  harp: { program: 46, volume: 106, pan: 38, reverb: 82, chorus: 22, velScale: 1.10, sustainPedal: true },
  strings: { program: 49, volume: 86, pan: 64, reverb: 92, chorus: 42, velScale: 0.96, swell: true },
  choir: { program: 52, volume: 84, pan: 64, reverb: 98, chorus: 48, velScale: 0.94, swell: true },
  horn: { program: 60, volume: 98, pan: 46, reverb: 78, chorus: 18, velScale: 1.04, vibrato: true },
  oboe: { program: 68, volume: 94, pan: 72, reverb: 68, chorus: 14, velScale: 1.0, vibrato: true },
  flute: { program: 73, volume: 106, pan: 58, reverb: 74, chorus: 16, velScale: 1.08, vibrato: true },
  oud: { program: 107, volume: 96, pan: 82, reverb: 52, chorus: 16, velScale: 1.04 },
  timpani: { program: 47, volume: 112, pan: 50, reverb: 54, chorus: 0, velScale: 1.14 }
};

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

// ============================================================================
// Standard MIDI File (Format 1) Writer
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

function buildMidiTrackChunk(events) {
  // Sort chronologically; put note-offs and controllers cleanly before simultaneous note-ons
  events.sort((a, b) => a.tick - b.tick || a.order - b.order);
  const body = [];
  let prevTick = 0;
  for (const ev of events) {
    const tick = Math.max(prevTick, Math.round(ev.tick));
    body.push(...encodeVarLen(tick - prevTick), ...ev.bytes);
    prevTick = tick;
  }
  // End-of-track meta event
  body.push(0x00, 0xff, 0x2f, 0x00);
  return Buffer.from([0x4d, 0x54, 0x72, 0x6b, ...writeU32(body.length), ...body]);
}

function buildTrackMidi(track) {
  const bpm = track.bpm;
  const tempoUs = Math.round(60_000_000 / bpm);
  const loopsToRender = 2;
  const totalBeats = track.loopBeats * loopsToRender;
  const tailBeats = Math.ceil((4.0 / 60) * bpm);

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

  // Allocate MIDI channels dynamically (0..15 skipping channel 9 = GM percussion)
  const availableChannels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15];
  const instChannelMap = new Map();
  const layerChannelMap = new Map();
  let chCursor = 0;

  for (const inst of usedInsts) {
    instChannelMap.set(inst, availableChannels[chCursor++]);
  }
  // Allocate optional secondary sparkle layer (e.g. Crystal pad softly under Waterbell) if a channel is free
  for (const inst of usedInsts) {
    const cfg = GM_PATCHES[inst];
    if (cfg?.layerProgram !== undefined && chCursor < availableChannels.length) {
      layerChannelMap.set(inst, availableChannels[chCursor++]);
    }
  }

  const midiTracks = [buildMidiTrackChunk(tempoTrackEvents)];

  // Build one MIDI track per melodic instrument
  for (const [inst, ch] of instChannelMap.entries()) {
    const cfg = GM_PATCHES[inst] || GM_PATCHES.piano;
    const events = [];
    const reverbScale = clamp(track.reverbMix / 0.5, 0.72, 1.28);
    const reverbCC = clamp(Math.round(cfg.reverb * reverbScale), 0, 118);

    events.push({ tick: 0, order: 0, bytes: [0xc0 | ch, cfg.program] });
    events.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 7, cfg.volume] });
    events.push({ tick: 0, order: 2, bytes: [0xb0 | ch, 10, cfg.pan] });
    events.push({ tick: 0, order: 3, bytes: [0xb0 | ch, 91, reverbCC] });
    events.push({ tick: 0, order: 4, bytes: [0xb0 | ch, 93, cfg.chorus] });
    events.push({ tick: 0, order: 5, bytes: [0xb0 | ch, 11, 112] });
    events.push({ tick: 0, order: 6, bytes: [0xb0 | ch, 1, 0] });

    // Concert sustain pedaling on piano & harp (lifted cleanly before each chord bar)
    if (cfg.sustainPedal) {
      const numBars = Math.floor(totalBeats / 4);
      for (let bar = 0; bar < numBars; bar++) {
        const barTick = bar * 4 * PPQ;
        if (bar > 0) {
          events.push({ tick: Math.max(0, barTick - 24), order: 2, bytes: [0xb0 | ch, 64, 0] });
        }
        events.push({ tick: barTick + 6, order: 7, bytes: [0xb0 | ch, 64, 118] });
      }
      events.push({ tick: totalBeats * PPQ + PPQ, order: 2, bytes: [0xb0 | ch, 64, 0] });
    }

    // Lush breathing CC11 swells on sustained string & choir beds
    if (cfg.swell) {
      const numBars = Math.floor(totalBeats / 4);
      for (let bar = 0; bar < numBars; bar++) {
        const baseTick = bar * 4 * PPQ;
        const steps = 8;
        for (let s = 0; s < steps; s++) {
          const frac = s / steps;
          const expr = Math.round(92 + 30 * Math.sin(frac * Math.PI));
          events.push({
            tick: baseTick + Math.round(frac * 4 * PPQ),
            order: 4,
            bytes: [0xb0 | ch, 11, clamp(expr, 68, 124)]
          });
        }
      }
    }

    if (inst === 'timpani') {
      const timpEvents = track.perc.filter((p) => p.kind === 'timpani');
      for (let loop = 0; loop < loopsToRender; loop++) {
        for (let i = 0; i < timpEvents.length; i++) {
          const p = timpEvents[i];
          const beat = loop * track.loopBeats + p.beat + swingOffsetBeats(p.beat, track.swing);
          const startTick = Math.max(0, Math.round(beat * PPQ));
          const midi = clamp(Math.round(p.midi ?? 38), 32, 60);
          const vel = clamp(Math.round((p.vel ?? 0.36) * 127 * cfg.velScale), 28, 124);
          events.push({ tick: startTick, order: 6, bytes: [0x90 | ch, midi, vel] });
          events.push({ tick: startTick + Math.round(1.4 * PPQ), order: 1, bytes: [0x80 | ch, midi, 0] });
        }
      }
    } else {
      const instNotes = track.notes.filter((n) => n.inst === inst);
      for (let loop = 0; loop < loopsToRender; loop++) {
        for (let i = 0; i < instNotes.length; i++) {
          const n = instNotes[i];
          const swing = swingOffsetBeats(n.beat, track.swing);
          const jitterTicks = Math.round(humanHash(loop * 997 + i * 17 + n.midi) * 5);
          const velBreath = 1 + humanHash(loop * 509 + i * 31) * 0.04;
          const beat = loop * track.loopBeats + n.beat + swing;
          const startTick = Math.max(0, Math.round(beat * PPQ) + jitterTicks);
          const isStaccato = n.articulation === 'staccato';
          const isAccent = n.articulation === 'accent';
          const durBeats = isStaccato ? Math.min(n.dur, 0.35) : n.dur;
          const endTick = Math.max(startTick + 30, startTick + Math.round(durBeats * PPQ));
          const midi = clamp(Math.round(n.midi), 24, 108);
          const vel = clamp(
            Math.round((n.vel ?? 0.36) * 127 * cfg.velScale * velBreath * (isAccent ? 1.12 : 1.0)),
            18,
            124
          );

          events.push({ tick: startTick, order: 6, bytes: [0x90 | ch, midi, vel] });
          events.push({ tick: endTick, order: 1, bytes: [0x80 | ch, midi, 0] });

          // Expressive delayed vibrato on sustained solo flute/oboe/violin/horn notes
          if (cfg.vibrato && durBeats >= 0.9) {
            events.push({ tick: startTick, order: 4, bytes: [0xb0 | ch, 1, 0] });
            const vibStart = startTick + Math.round(Math.min(0.45, durBeats * 0.35) * PPQ);
            const vibPeak = startTick + Math.round(Math.min(1.1, durBeats * 0.72) * PPQ);
            events.push({ tick: vibStart, order: 4, bytes: [0xb0 | ch, 1, 22] });
            events.push({ tick: vibPeak, order: 4, bytes: [0xb0 | ch, 1, 44] });
            events.push({ tick: Math.max(vibPeak + 10, endTick - 12), order: 2, bytes: [0xb0 | ch, 1, 0] });
          }
        }
      }
    }

    midiTracks.push(buildMidiTrackChunk(events));

    // Optional delicate sparkle layer (e.g. Crystal subtly reinforcing Waterbell)
    const layerCh = layerChannelMap.get(inst);
    if (layerCh !== undefined && cfg.layerProgram !== undefined) {
      const lEvents = [
        { tick: 0, order: 0, bytes: [0xc0 | layerCh, cfg.layerProgram] },
        { tick: 0, order: 1, bytes: [0xb0 | layerCh, 7, cfg.layerVol ?? 52] },
        { tick: 0, order: 2, bytes: [0xb0 | layerCh, 10, clamp(127 - cfg.pan, 24, 104)] },
        { tick: 0, order: 3, bytes: [0xb0 | layerCh, 91, 96] },
        { tick: 0, order: 4, bytes: [0xb0 | layerCh, 93, 42] }
      ];
      const instNotes = track.notes.filter((n) => n.inst === inst);
      for (let loop = 0; loop < loopsToRender; loop++) {
        for (const n of instNotes) {
          const beat = loop * track.loopBeats + n.beat + swingOffsetBeats(n.beat, track.swing);
          const startTick = Math.max(0, Math.round(beat * PPQ));
          const endTick = startTick + Math.max(60, Math.round(n.dur * PPQ));
          const vel = clamp(Math.round((n.vel ?? 0.32) * 86), 16, 88);
          lEvents.push({ tick: startTick, order: 6, bytes: [0x90 | layerCh, clamp(n.midi, 36, 104), vel] });
          lEvents.push({ tick: endTick, order: 1, bytes: [0x80 | layerCh, clamp(n.midi, 36, 104), 0] });
        }
      }
      midiTracks.push(buildMidiTrackChunk(lEvents));
    }
  }

  // GM Channel 10 (index 9) Acoustic & Orchestral Percussion Track
  const kitPerc = track.perc.filter((p) => p.kind !== 'timpani');
  if (kitPerc.length > 0) {
    const ch = 9;
    const pEvents = [
      { tick: 0, order: 1, bytes: [0xb0 | ch, 7, 94] },
      { tick: 0, order: 2, bytes: [0xb0 | ch, 91, 46] }
    ];
    for (let loop = 0; loop < loopsToRender; loop++) {
      for (let i = 0; i < kitPerc.length; i++) {
        const p = kitPerc[i];
        const beat = loop * track.loopBeats + p.beat + swingOffsetBeats(p.beat, track.swing);
        const jitter = Math.round(humanHash(loop * 733 + i * 29) * 3);
        const startTick = Math.max(0, Math.round(beat * PPQ) + jitter);
        const v = p.vel ?? 0.22;

        let gmNote = 35;
        let velMult = 1.0;
        if (p.kind === 'kick') {
          gmNote = 35; // Acoustic Bass Drum
          velMult = 1.35;
        } else if (p.kind === 'snare') {
          gmNote = 38; // Acoustic Snare
          velMult = 1.15;
        } else if (p.kind === 'tamb') {
          gmNote = 54; // Tambourine
          velMult = 1.35;
        } else if (p.kind === 'shaker') {
          gmNote = 69; // Cabasa / fine shaker
          velMult = 1.25;
        } else if (p.kind === 'wood') {
          gmNote = (p.midi ?? 80) >= 82 ? 76 : 77; // Hi / Lo Wood Block
          velMult = 1.45;
        } else if (p.kind === 'triangle') {
          gmNote = 81; // Open Triangle
          velMult = 1.45;
        } else if (p.kind === 'goblet') {
          gmNote = v < 0.27 ? 62 : 64; // Mute Hi Conga (tek) / Low Conga (doum)
          velMult = 1.4;
        } else if (p.kind === 'chime') {
          gmNote = 84; // Orchestral Bell Tree
          velMult = 1.5;
        } else if (p.kind === 'anvil') {
          gmNote = 56; // Metallic ring strike + open triangle harmonic
          velMult = 1.25;
          const triVel = clamp(Math.round(v * 115), 24, 92);
          pEvents.push({ tick: startTick, order: 6, bytes: [0x90 | ch, 81, triVel] });
          pEvents.push({ tick: startTick + 160, order: 1, bytes: [0x80 | ch, 81, 0] });
        } else if (p.kind === 'cymbal') {
          gmNote = 49; // Soft Crash Cymbal swell
          velMult = 1.1;
        }

        const vel = clamp(Math.round(v * 127 * velMult), 20, 118);
        pEvents.push({ tick: startTick, order: 6, bytes: [0x90 | ch, gmNote, vel] });
        pEvents.push({ tick: startTick + 180, order: 1, bytes: [0x80 | ch, gmNote, 0] });
      }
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
 * Measures integrated loudness (LUFS) on the sliced seamless loop so we can apply
 * a 100% constant linear gain (zero time-varying gain jump across the loop seam!).
 */
function analyzeTrackGainDb(slicedWavPath, eqFilter) {
  const out = execFileSync(
    'sh',
    [
      '-c',
      'ffmpeg -hide_banner -i "$1" -af "$2,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1',
      '_',
      slicedWavPath,
      eqFilter
    ],
    { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }
  );
  const jsonMatch = out.match(/\{[\s\S]*"input_i"\s*:\s*"[^"]+"[\s\S]*\}/);
  if (!jsonMatch) return 0;
  try {
    const parsed = JSON.parse(jsonMatch[0]);
    const inputI = Number(parsed.input_i);
    if (!Number.isFinite(inputI)) return 0;
    // Target -16.0 LUFS with conservative clamp so soft lullabies & loud boss tracks stay balanced
    return clamp(-16.0 - inputI, -8.0, 12.0);
  } catch {
    return 0;
  }
}

async function main() {
  if (!existsSync(SOUNDFONT_PATH)) {
    console.error(`Missing SoundFont at ${SOUNDFONT_PATH}. Install fluid-soundfont-gm first.`);
    process.exit(1);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  const tracks = await loadCanonicalTracks();
  const filterIds = process.argv.slice(2);
  const trackList = Object.values(tracks).filter(
    (t) => filterIds.length === 0 || filterIds.includes(t.id)
  );

  const workDir = mkdtempSync(join(tmpdir(), 'lutik-ost-render-'));
  console.log(`Rendering ${trackList.length} Lutik studio orchestral tracks via FluidR3_GM...`);

  try {
    for (const track of trackList) {
      const loopDurationSec = track.loopBeats * (60 / track.bpm);
      const midPath = join(workDir, `${track.id}.mid`);
      const rawWavPath = join(workDir, `${track.id}.raw.wav`);
      const loopWavPath = join(workDir, `${track.id}.loop.wav`);
      const outMp3Path = join(OUT_DIR, `${track.id}.mp3`);

      const midiBuf = buildTrackMidi(track);
      writeFileSync(midPath, midiBuf);

      // 1. FluidSynth studio chamber-orchestral render (2 full loops + tail)
      const reverbLevel = clamp(0.42 + track.reverbMix * 0.45, 0.45, 0.82).toFixed(2);
      const reverbRoom = clamp(0.58 + track.reverbMix * 0.32, 0.62, 0.86).toFixed(2);
      execFileSync(
        'fluidsynth',
        [
          '-ni',
          '-F',
          rawWavPath,
          '-r',
          '44100',
          '-g',
          '0.82',
          '-o',
          'synth.reverb.active=1',
          '-o',
          `synth.reverb.room-size=${reverbRoom}`,
          '-o',
          'synth.reverb.damp=0.36',
          '-o',
          'synth.reverb.width=0.90',
          '-o',
          `synth.reverb.level=${reverbLevel}`,
          '-o',
          'synth.chorus.active=1',
          '-o',
          'synth.chorus.nr=3',
          '-o',
          'synth.chorus.level=0.38',
          '-o',
          'synth.chorus.depth=4.2',
          SOUNDFONT_PATH,
          midPath
        ],
        { stdio: ['ignore', 'ignore', 'ignore'] }
      );

      // 2. Slice Loop #2 [loopDurationSec, 2*loopDurationSec + OVERLAP_TAIL_SEC]
      //    so Loop #1's reverb & harp/bell tails naturally ring across beat 0!
      const sliceDur = (loopDurationSec + OVERLAP_TAIL_SEC).toFixed(6);
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          rawWavPath,
          '-af',
          `atrim=start=${loopDurationSec.toFixed(6)}:duration=${sliceDur},asetpts=PTS-STARTPTS`,
          '-c:a',
          'pcm_f32le',
          loopWavPath
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      // 3. Measure integrated loudness and apply 100% constant linear gain (seamless loop!)
      const warmEq =
        'highpass=f=30,equalizer=f=150:width_type=o:width=1.4:g=1.6,equalizer=f=3400:width_type=o:width=1.8:g=1.2';
      const gainDb = analyzeTrackGainDb(loopWavPath, warmEq);
      const fadeOutStart = (loopDurationSec + 0.14).toFixed(6);
      const masterChain = [
        warmEq,
        `volume=${gainDb.toFixed(2)}dB`,
        'alimiter=limit=0.89:attack=4:release=55:level=disabled',
        `afade=t=out:st=${fadeOutStart}:d=0.18`
      ].join(',');

      // 4. Encode universal 112 kbps stereo MP3 (native on iOS Safari, WKWebView, Chrome, Firefox, Edge)
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          loopWavPath,
          '-af',
          masterChain,
          '-c:a',
          'libmp3lame',
          '-b:a',
          '112k',
          '-ar',
          '44100',
          '-ac',
          '2',
          outMp3Path
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      const szKb = (statSync(outMp3Path).size / 1024).toFixed(1);
      console.log(
        `  ✓ ${track.id.padEnd(15)} ${loopDurationSec.toFixed(2).padStart(6)}s | gain ${gainDb >= 0 ? '+' : ''}${gainDb.toFixed(1)}dB | ${szKb.padStart(6)} KB`
      );
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }

  // Write MIT SoundFont attribution notice alongside the rendered stems
  writeFileSync(
    join(OUT_DIR, 'CREDITS.txt'),
    [
      'Lutik Original Soundtrack — Studio Orchestral Stems',
      `All ${Object.keys(tracks).length} musical compositions are original works created for Lutik.`,
      '',
      'Orchestral instrument samples rendered via FluidSynth using the FluidR3_GM SoundFont:',
      '  Fluid (R3) General MIDI SoundFont — Copyright (c) 2000-2002, 2008 Frank Wen',
      '  Released under the MIT License.',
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
    const loopDurationSec = Number((track.loopBeats * (60 / track.bpm)).toFixed(6));
    entries.push(
      `  ${track.id}: { url: './music/${track.id}.mp3', loopDurationSec: ${loopDurationSec}, overlapTailSec: ${OVERLAP_TAIL_SEC}, bpm: ${track.bpm}, loopBeats: ${track.loopBeats}, bytes: ${bytes} }`
    );
  }

  const manifestSource = `/**
 * Auto-generated manifest for Lutik's pre-rendered studio orchestral stems.
 * Regenerated by \`node scripts/render-orchestral-ost.mjs\`.
 */

import type { MusicTrackId } from './musicSynth.js';

export interface MusicStemEntry {
  url: string;
  /** Exact musical loop duration in seconds (loopBeats * 60 / bpm) */
  loopDurationSec: number;
  /** Natural reverb tail overhang past loopDurationSec for zero-click Web Audio overlap looping */
  overlapTailSec: number;
  bpm: number;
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
