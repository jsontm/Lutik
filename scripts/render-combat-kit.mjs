#!/usr/bin/env node
/**
 * Studio Orchestral Combat-Layer One-Shot Kit Renderer for Lutik.
 *
 * Renders 7 ultra-compact studio orchestral one-shot samples (pizzicato, timpani,
 * French horn, concert snare, brushed cymbal, cabasa shaker, and ride cymbal)
 * through `MuseScore_General_Full.sf3` + concert-hall convolution IR so the
 * Dynamic Combat & Boss Intensity Layer (`musicCombatLayer.ts`) shares the exact
 * acoustic timbre of Lutik's Studio Orchestra OST!
 *
 * Outputs ~75 KB total under `packages/client/public/sfx/combat/` and generates
 * `packages/client/src/musicCombatKitManifest.ts`.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');
const OUT_DIR = join(REPO_ROOT, 'packages/client/public/sfx/combat');
const MANIFEST_TS = join(REPO_ROOT, 'packages/client/src/musicCombatKitManifest.ts');

const DEFAULT_SOUNDFONTS = [
  process.env.LUTIK_SOUNDFONT_PATH,
  '/usr/share/sounds/sf3/MuseScore_General_Full.sf3',
  '/usr/share/sounds/sf3/MuseScore_General.sf3',
  '/usr/share/sounds/sf2/FluidR3_GM.sf2'
].filter(Boolean);
const SOUNDFONT_PATH = DEFAULT_SOUNDFONTS.find((p) => existsSync(p)) || DEFAULT_SOUNDFONTS[0];

const PPQ = 480;
const BPM = 120; // 1 beat = 0.5s exact

const KIT_SAMPLES = [
  { id: 'pizz_c4', label: 'Studio Pizzicato (C4)', baseMidi: 60, isPerc: false, program: 45, midi: 60, noteDurSec: 0.28, durationSec: 0.48, vel: 112, hallWet: 0.16, peakDb: -2.0 },
  { id: 'timpani_e2', label: 'Studio Timpani (E2)', baseMidi: 40, isPerc: false, program: 47, midi: 40, noteDurSec: 0.72, durationSec: 0.98, vel: 116, hallWet: 0.22, peakDb: -1.5 },
  { id: 'horn_c4', label: 'Studio French Horn (C4)', baseMidi: 60, isPerc: false, program: 60, midi: 60, noteDurSec: 1.18, durationSec: 1.62, vel: 108, hallWet: 0.28, peakDb: -2.2 },
  { id: 'snare_hit', label: 'Studio Concert Snare', baseMidi: 38, isPerc: true, program: 0, midi: 38, noteDurSec: 0.24, durationSec: 0.42, vel: 110, hallWet: 0.20, peakDb: -1.8 },
  { id: 'cymbal_crash', label: 'Studio Brushed Cymbal', baseMidi: 49, isPerc: true, program: 0, midi: 49, noteDurSec: 1.35, durationSec: 1.85, vel: 100, hallWet: 0.28, peakDb: -2.5 },
  { id: 'shaker_hit', label: 'Studio Acoustic Shaker', baseMidi: 69, isPerc: true, program: 0, midi: 69, noteDurSec: 0.16, durationSec: 0.26, vel: 104, hallWet: 0.12, peakDb: -3.5 },
  { id: 'ride_hit', label: 'Studio Ride Cymbal', baseMidi: 51, isPerc: true, program: 0, midi: 51, noteDurSec: 0.42, durationSec: 0.62, vel: 102, hallWet: 0.20, peakDb: -3.0 }
];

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

function secToTicks(sec) {
  return Math.max(0, Math.round(((sec * BPM) / 60) * PPQ));
}

function buildOneShotMidi(sample) {
  const tempoUs = Math.round(60_000_000 / BPM);
  const tailTick = secToTicks(sample.durationSec + 1.4);
  const tempoChunk = buildTrackChunk([
    { tick: 0, order: 0, bytes: [0xff, 0x51, 0x03, (tempoUs >> 16) & 0xff, (tempoUs >> 8) & 0xff, tempoUs & 0xff] },
    { tick: 0, order: 1, bytes: [0xff, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08] },
    { tick: tailTick, order: 9, bytes: [0xff, 0x01, 0x00] }
  ]);

  const ch = sample.isPerc ? 9 : 0;
  const evs = [];
  if (!sample.isPerc) {
    evs.push({ tick: 0, order: 0, bytes: [0xc0 | ch, sample.program] });
  }
  evs.push({ tick: 0, order: 1, bytes: [0xb0 | ch, 7, 118] });
  evs.push({ tick: 0, order: 2, bytes: [0xb0 | ch, 10, 64] });
  evs.push({ tick: 0, order: 3, bytes: [0xb0 | ch, 91, 20] });
  evs.push({ tick: 0, order: 4, bytes: [0xb0 | ch, 93, sample.id === 'horn_c4' ? 14 : 4] });
  evs.push({ tick: 0, order: 5, bytes: [0xb0 | ch, 11, 118] });
  evs.push({ tick: 0, order: 6, bytes: [0x90 | ch, sample.midi, sample.vel] });
  evs.push({ tick: secToTicks(sample.noteDurSec), order: 1, bytes: [0x80 | ch, sample.midi, 0] });

  const noteChunk = buildTrackChunk(evs);
  const header = Buffer.from([
    0x4d, 0x54, 0x68, 0x64,
    ...writeU32(6),
    ...writeU16(1),
    ...writeU16(2),
    ...writeU16(PPQ)
  ]);
  return Buffer.concat([header, tempoChunk, noteChunk]);
}

function generateHallIrWav(outPath, durationSec = 1.25) {
  const sr = 44100;
  const numSamples = Math.floor(sr * durationSec);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  const taps = [
    [0.011, 0.38, 0.24],
    [0.019, 0.22, 0.34],
    [0.029, 0.26, 0.20],
    [0.043, 0.18, 0.22]
  ];
  for (const [sec, lA, rA] of taps) {
    const idx = Math.floor(sec * sr);
    if (idx < numSamples) {
      left[idx] += lA;
      right[idx] += rA;
    }
  }
  let sL = 44291;
  let sR = 99137;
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
    const decay = Math.exp(-t * 4.2) * 0.55 + Math.exp(-t * 8.4) * 0.45;
    const alpha = clamp(0.42 - t * 0.18, 0.14, 0.42);
    lpL += alpha * (randL() - lpL);
    lpR += alpha * (randR() - lpR);
    left[i] += lpL * decay * 0.26;
    right[i] += lpR * decay * 0.26;
  }
  let sumSq = 0;
  for (let i = 0; i < numSamples; i++) sumSq += left[i] * left[i] + right[i] * right[i];
  const scale = 0.70 / Math.max(0.001, Math.sqrt(sumSq));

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
  const workDir = mkdtempSync(join(tmpdir(), 'lutik-combat-kit-'));
  const irPath = join(workDir, 'combat_hall_ir.wav');
  generateHallIrWav(irPath, 1.25);
  console.log(`Rendering ${KIT_SAMPLES.length} studio orchestral combat-layer samples via ${SOUNDFONT_PATH}...`);

  const manifestEntries = [];
  let totalBytes = 0;

  try {
    for (const sample of KIT_SAMPLES) {
      const midPath = join(workDir, `${sample.id}.mid`);
      const rawWav = join(workDir, `${sample.id}.raw.wav`);
      const hallWav = join(workDir, `${sample.id}.hall.wav`);
      const outMp3 = join(OUT_DIR, `${sample.id}.mp3`);

      writeFileSync(midPath, buildOneShotMidi(sample));

      execFileSync(
        'fluidsynth',
        [
          '-ni',
          '-F',
          rawWav,
          '-T',
          'wav',
          '-r',
          '44100',
          '-g',
          '1.25',
          '-o',
          'synth.reverb.active=1',
          '-o',
          'synth.reverb.level=0.12',
          '-o',
          'synth.chorus.active=1',
          '-o',
          'synth.chorus.level=0.22',
          SOUNDFONT_PATH,
          midPath
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      const wet = sample.hallWet.toFixed(2);
      const dry = (1.0 - sample.hallWet * 0.3).toFixed(2);
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          rawWav,
          '-i',
          irPath,
          '-filter_complex',
          `[0:a]asplit=2[dry][toir];[toir][1:a]afir=dry=0:wet=10[wet];[dry]volume=${dry}[d1];[wet]highpass=f=150,lowpass=f=7600,volume=${wet}[w1];[d1][w1]amix=inputs=2:duration=first:normalize=0`,
          '-c:a',
          'pcm_f32le',
          hallWav
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      const trimFilter = `atrim=0:${sample.durationSec.toFixed(3)},highpass=f=32`;
      let maxDb = -6;
      const probe = spawnSync(
        'ffmpeg',
        ['-hide_banner', '-i', hallWav, '-af', `${trimFilter},volumedetect`, '-f', 'null', '-'],
        { encoding: 'utf8', stdio: ['ignore', 'ignore', 'pipe'] }
      );
      const m = (probe.stderr ?? '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/);
      if (m) maxDb = Number(m[1]);
      const boostDb = clamp(sample.peakDb - maxDb, -8, 18);
      const fadeDur = Math.min(0.22, sample.durationSec * 0.30);
      const fadeSt = Math.max(0.05, sample.durationSec - fadeDur).toFixed(3);
      const chain = [
        trimFilter,
        `volume=${boostDb.toFixed(2)}dB`,
        `afade=t=out:st=${fadeSt}:d=${fadeDur.toFixed(3)}`,
        'alimiter=limit=0.92:attack=2:release=35:level=disabled'
      ].join(',');

      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-hide_banner',
          '-loglevel',
          'error',
          '-i',
          hallWav,
          '-af',
          chain,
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
          outMp3
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] }
      );

      const bytes = statSync(outMp3).size;
      totalBytes += bytes;
      console.log(`  ✓ ${sample.id.padEnd(14)} ${sample.durationSec.toFixed(2)}s | baseMidi ${sample.baseMidi} | ${(bytes / 1024).toFixed(1).padStart(5)} KB`);
      manifestEntries.push(
        `  ${sample.id}: { url: './sfx/combat/${sample.id}.mp3', label: '${sample.label}', baseMidi: ${sample.baseMidi}, durationSec: ${sample.durationSec}, bytes: ${bytes} }`
      );
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }

  writeFileSync(
    join(OUT_DIR, 'CREDITS.txt'),
    [
      'Lutik Dynamic Combat Layer — Studio Orchestral One-Shot Kit',
      'Rendered via FluidSynth with concert-hall convolution reverb from:',
      '  MuseScore_General_HQ SoundFont — Copyright (c) 2018-2021 S. Christian Collins (MIT License / CC0 / PD)',
      '  Fluid (R3) General MIDI SoundFont — Copyright (c) 2000-2002, 2008 Frank Wen (MIT License)',
      ''
    ].join('\n'),
    'utf8'
  );

  const manifestSrc = `/**
 * Auto-generated manifest for Lutik's studio orchestral Dynamic Combat one-shot samples.
 * Regenerated by \`node scripts/render-combat-kit.mjs\`.
 */

export type CombatKitSampleId =
  | 'pizz_c4'
  | 'timpani_e2'
  | 'horn_c4'
  | 'snare_hit'
  | 'cymbal_crash'
  | 'shaker_hit'
  | 'ride_hit';

export interface CombatKitSampleEntry {
  url: string;
  label: string;
  baseMidi: number;
  durationSec: number;
  bytes: number;
}

export const COMBAT_KIT_MANIFEST: Record<CombatKitSampleId, CombatKitSampleEntry> = {
${manifestEntries.join(',\n')}
};
`;

  writeFileSync(MANIFEST_TS, manifestSrc, 'utf8');
  console.log(`\nWrote ${manifestEntries.length} studio combat-kit samples (${(totalBytes / 1024).toFixed(1)} KB total) + ${MANIFEST_TS}`);
}

main();
