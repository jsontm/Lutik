import type { TileType } from '@lutik/shared';
import { hash2d } from './pixelArt';

/**
 * Continuous Sub-Tile 16-Bit Organic Terrain Baker
 *
 * Breaks the visible 32x32 tile grid completely while keeping 100% crisp integer-pixel
 * 16-bit art (zero blurry filters or alpha-splatted gradients):
 *   1. Pre-bakes seamless 128x128 (4x4 tile!) handcrafted pixel-art texture sheets for
 *      meadow grass, coastal sand, worn loam dirt, fine medieval flagstones, alpine snow,
 *      and glacial ice so large fields never show a 32px wallpaper beat.
 *   2. Evaluates domain-warped multi-octave value noise + bilinear tile-center biome weights
 *      per native pixel so coastlines, sandy beaches, country trails, ponds, and plazas curve
 *      organically across tile boundaries with sweeping 16–24px natural bends instead of 32px blocks.
 *   3. Quantizes transitions into crisp hand-crafted 16-bit pixel skirts (wet tide-sand,
 *      sparkling seafoam, turquoise shallows, coastal dune-sage, mossy earth shoulders,
 *      and scattered stepping-edge cobbles) and cuts clean transparent water windows so
 *      live animated rippling ocean/pond water shines straight through curved shorelines.
 */

const SHEET_SIZE = 128;
const SHEET_MASK = SHEET_SIZE - 1;
const TILE_PX = 32;

// Biome enum indices for ultra-fast stack-allocated scoring (zero GC per pixel!)
const B_GRASS = 0;
const B_SAND = 1;
const B_PATH = 2;
const B_STONE = 3;
const B_WATER = 4;
const B_SNOW = 5;
const B_ICE = 6;
const BIOME_COUNT = 7;

/** Packs #rrggbb + alpha (0..255) into little-endian Uint32 ABGR pixel format for ImageData. */
export function packRgba(r: number, g: number, b: number, a = 255): number {
  return ((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255);
}

function hexToPacked(hex: string, a = 255): number {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return packRgba(r, g, b, a);
}

/** Deterministic smooth 2D value noise in [-1, 1] for continuous world-space domain warping. */
function valueNoise2D(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const n00 = (hash2d(xi, yi, seed) & 1023) / 511.5 - 1;
  const n10 = (hash2d(xi + 1, yi, seed) & 1023) / 511.5 - 1;
  const n01 = (hash2d(xi, yi + 1, seed) & 1023) / 511.5 - 1;
  const n11 = (hash2d(xi + 1, yi + 1, seed) & 1023) / 511.5 - 1;

  const nx0 = n00 + (n10 - n00) * u;
  const nx1 = n01 + (n11 - n01) * u;
  return nx0 + (nx1 - nx0) * v;
}

/** Seamless toroidal 2D value noise in [-1, 1] over period P (power of two) for 128x128 tile sheets. */
function periodicNoise2D(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const mask = period - 1;

  const x0 = xi & mask;
  const x1 = (xi + 1) & mask;
  const y0 = yi & mask;
  const y1 = (yi + 1) & mask;

  const n00 = (hash2d(x0, y0, seed) & 1023) / 511.5 - 1;
  const n10 = (hash2d(x1, y0, seed) & 1023) / 511.5 - 1;
  const n01 = (hash2d(x0, y1, seed) & 1023) / 511.5 - 1;
  const n11 = (hash2d(x1, y1, seed) & 1023) / 511.5 - 1;

  const nx0 = n00 + (n10 - n00) * u;
  const nx1 = n01 + (n11 - n01) * u;
  return nx0 + (nx1 - nx0) * v;
}

function setSheetPx(buf: Uint32Array, x: number, y: number, col: number): void {
  buf[((y & SHEET_MASK) << 7) | (x & SHEET_MASK)] = col;
}

function fillSheetRect(buf: Uint32Array, x: number, y: number, w: number, h: number, col: number): void {
  for (let dy = 0; dy < h; dy++) {
    const row = ((y + dy) & SHEET_MASK) << 7;
    for (let dx = 0; dx < w; dx++) {
      buf[row | ((x + dx) & SHEET_MASK)] = col;
    }
  }
}

interface BiomeTextureSheets {
  grass: Uint32Array;
  sand: Uint32Array;
  path: Uint32Array;
  stone: Uint32Array;
  snow: Uint32Array;
  ice: Uint32Array;
}

let cachedSheets: BiomeTextureSheets | null = null;

function buildGrassSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cDeep = hexToPacked('#48732a');
  const cMid = hexToPacked('#507e30');
  const cLit = hexToPacked('#588836');
  const cSun = hexToPacked('#60923b');
  const cRoot = hexToPacked('#3b6322');
  const cBladeMid = hexToPacked('#629639');
  const cBladeTip = hexToPacked('#7db549');
  const cButtercup = hexToPacked('#e8b748');
  const cButterHi = hexToPacked('#fff2a6');
  const cClover = hexToPacked('#dcebc2');

  // 1. Broad seamless rolling meadow sunlight & shade contours spanning 4x4 tiles
  for (let y = 0; y < SHEET_SIZE; y++) {
    const row = y << 7;
    for (let x = 0; x < SHEET_SIZE; x++) {
      const broad =
        periodicNoise2D(x / 32, y / 32, 4, 101) * 0.65 +
        periodicNoise2D(x / 16, y / 16, 8, 137) * 0.35;
      const grain = (hash2d(x, y, 173) & 31);
      let col = cMid;
      if (broad > 0.34) col = cSun;
      else if (broad > 0.08) col = cLit;
      else if (broad < -0.22) col = cDeep;
      if (grain === 0) col = cLit;
      else if (grain === 1) col = cDeep;
      buf[row | x] = col;
    }
  }

  // 2. Non-periodic delicate 1px grass wisps scattered organically across 128x128
  for (let i = 0; i < 42; i++) {
    const tx = hash2d(i, 1, 211) & SHEET_MASK;
    const ty = hash2d(i, 2, 223) & SHEET_MASK;
    const compact = i % 3 !== 0;
    setSheetPx(buf, tx, ty + 2, cRoot);
    setSheetPx(buf, tx + 1, ty + 2, cRoot);
    setSheetPx(buf, tx, ty + 1, cBladeMid);
    setSheetPx(buf, tx + 1, ty + 1, cBladeMid);
    setSheetPx(buf, tx - 1, ty, cBladeTip);
    if (!compact) {
      setSheetPx(buf, tx + 2, ty + 2, cRoot);
      setSheetPx(buf, tx + 2, ty + 1, cBladeMid);
      setSheetPx(buf, tx + 2, ty, cBladeTip);
    } else {
      setSheetPx(buf, tx + 2, ty, cBladeMid);
    }
  }

  // 3. Rare subtle wildflower / clover specks (never repetitive)
  for (let i = 0; i < 5; i++) {
    const fx = hash2d(i, 7, 251) & SHEET_MASK;
    const fy = hash2d(i, 9, 269) & SHEET_MASK;
    if (i < 3) {
      setSheetPx(buf, fx, fy + 1, cRoot);
      setSheetPx(buf, fx + 1, fy + 1, cRoot);
      setSheetPx(buf, fx, fy, cClover);
      setSheetPx(buf, fx + 2, fy + 1, cClover);
    } else {
      setSheetPx(buf, fx, fy + 1, cRoot);
      setSheetPx(buf, fx + 1, fy + 1, cRoot);
      setSheetPx(buf, fx, fy, cButtercup);
      setSheetPx(buf, fx + 1, fy, cButterHi);
    }
  }
  return buf;
}

function buildSandSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cHollow = hexToPacked('#ceb076');
  const cBase = hexToPacked('#d8b980');
  const cWarm = hexToPacked('#e0c38b');
  const cCrest = hexToPacked('#e8ce9a');
  const cSparkle = hexToPacked('#f2deb2');
  const cGrainDark = hexToPacked('#c4a46b');
  const cPebDark = hexToPacked('#997c4d');
  const cPebMid = hexToPacked('#bfa16f');
  const cShell = hexToPacked('#f4e8d2');

  // Sweeping diagonal wind-carved beach ripples spanning 4x4 tiles continuously
  for (let y = 0; y < SHEET_SIZE; y++) {
    const row = y << 7;
    for (let x = 0; x < SHEET_SIZE; x++) {
      const swell =
        periodicNoise2D(x / 32, y / 32, 4, 307) * 0.65 +
        periodicNoise2D(x / 16, y / 16, 8, 331) * 0.35;
      // Gentle wind-ripple phase tilted slightly across the beach (periodic on 128px!)
      const rippleWave = Math.sin(((x + y * 3) * Math.PI * 2) / 64 + swell * 2.1);
      const val = swell * 0.65 + rippleWave * 0.35;
      const g = hash2d(x, y, 353) & 31;
      let col = cBase;
      if (val > 0.42) col = cCrest;
      else if (val > 0.12) col = cWarm;
      else if (val < -0.26) col = cHollow;
      if (g === 0) col = cSparkle;
      else if (g === 1) col = cGrainDark;
      buf[row | x] = col;
    }
  }

  // Sparse smooth coastal pebbles & rare tiny pearlescent shells
  for (let i = 0; i < 10; i++) {
    const px0 = hash2d(i, 3, 379) & SHEET_MASK;
    const py0 = hash2d(i, 5, 397) & SHEET_MASK;
    if (i < 7) {
      fillSheetRect(buf, px0, py0 + 1, 2, 1, cPebDark);
      fillSheetRect(buf, px0, py0, 2, 1, cPebMid);
      setSheetPx(buf, px0, py0, cCrest);
    } else {
      fillSheetRect(buf, px0, py0 + 1, 3, 1, cPebDark);
      fillSheetRect(buf, px0, py0, 2, 1, cShell);
      setSheetPx(buf, px0 + 1, py0, cSparkle);
    }
  }
  return buf;
}

function buildPathSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cShade = hexToPacked('#8d6943');
  const cBase = hexToPacked('#9a754c');
  const cWarm = hexToPacked('#a57f55');
  const cDust = hexToPacked('#b28c61');
  const cPebShade = hexToPacked('#705132');
  const cPebBody = hexToPacked('#b8936a');
  const cPebHi = hexToPacked('#d1b38c');

  for (let y = 0; y < SHEET_SIZE; y++) {
    const row = y << 7;
    for (let x = 0; x < SHEET_SIZE; x++) {
      const n =
        periodicNoise2D(x / 32, y / 32, 4, 419) * 0.62 +
        periodicNoise2D(x / 16, y / 16, 8, 443) * 0.38;
      const g = hash2d(x, y, 461) & 23;
      let col = cBase;
      if (n > 0.34) col = cDust;
      else if (n > 0.08) col = cWarm;
      else if (n < -0.22) col = cShade;
      if (g === 0) col = cDust;
      else if (g === 1) col = cShade;
      buf[row | x] = col;
    }
  }

  // Asymmetric small sun-baked trail pebbles (never grid-stamped!)
  for (let i = 0; i < 16; i++) {
    const px0 = hash2d(i, 4, 487) & SHEET_MASK;
    const py0 = hash2d(i, 8, 503) & SHEET_MASK;
    const pw = i % 3 === 0 ? 3 : 2;
    fillSheetRect(buf, px0, py0 + 1, pw, 1, cPebShade);
    fillSheetRect(buf, px0, py0, pw, 1, cPebBody);
    setSheetPx(buf, px0, py0, cPebHi);
  }
  return buf;
}

/**
 * Builds a seamless 128x128 fine-scale hand-laid medieval cobblestone courtyard sheet!
 * Stones are 5–10px wide x 5–7px tall (2x finer masonry scale than chunky 19px blocks),
 * with warm sandstone-slate variation, sunlit top-left bevels, and subtle mortar moss.
 */
function buildStoneSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const mortar = hexToPacked('#595248');
  const tones = [
    hexToPacked('#867d70'),
    hexToPacked('#7d7467'),
    hexToPacked('#8e8577'),
    hexToPacked('#766e62'),
    hexToPacked('#8a8071')
  ];
  const hiTone = hexToPacked('#a39a8c');
  const sideHi = hexToPacked('#948b7e');
  const shTone = hexToPacked('#665e54');
  const wearDark = hexToPacked('#6c6459');
  const mossDark = hexToPacked('#466e28');
  const mossLit = hexToPacked('#6aa13e');

  buf.fill(mortar);

  // Lay varied courses summing seamlessly to 128px vertically (16 courses of 8px each)
  const courseH = 8;
  for (let rowIdx = 0; rowIdx < SHEET_SIZE / courseH; rowIdx++) {
    const y0 = rowIdx * courseH;
    // Generate stone widths along this course summing cleanly to 128px
    let x = 0;
    let stoneIdx = 0;
    const xOffset = (rowIdx % 2 === 0 ? 0 : 5) + ((rowIdx * 3) % 4);
    while (x < SHEET_SIZE) {
      const remaining = SHEET_SIZE - x;
      let sw = remaining <= 12 ? remaining : 7 + (hash2d(stoneIdx, rowIdx, 541) % 6);
      if (remaining - sw > 0 && remaining - sw < 6) {
        sw = Math.floor(remaining / 2);
      }
      const sx = (x + xOffset) & SHEET_MASK;
      const bodyW = Math.max(4, sw - 1);
      const bodyH = courseH - 1;
      const tone = tones[(hash2d(stoneIdx, rowIdx, 563) + rowIdx) % tones.length];

      // Chamfered sandstone paver body (rounded 1px corners via mortar peek)
      fillSheetRect(buf, sx + 1, y0, Math.max(2, bodyW - 2), bodyH, tone);
      fillSheetRect(buf, sx, y0 + 1, bodyW, Math.max(2, bodyH - 2), tone);
      // Warm sunlit top-left bevel
      fillSheetRect(buf, sx + 1, y0, Math.max(1, bodyW - 2), 1, hiTone);
      fillSheetRect(buf, sx, y0 + 1, 1, Math.max(1, bodyH - 3), sideHi);
      // Grounded warm lower-right shadow bevel
      fillSheetRect(buf, sx + 1, y0 + bodyH - 1, Math.max(1, bodyW - 2), 1, shTone);
      fillSheetRect(buf, sx + bodyW - 1, y0 + 1, 1, Math.max(1, bodyH - 2), shTone);

      // Subtle pitted sandstone grain on occasional larger pavers
      if (bodyW >= 8 && (hash2d(stoneIdx, rowIdx, 577) & 3) === 0) {
        setSheetPx(buf, sx + 3, y0 + 3, wearDark);
        setSheetPx(buf, sx + 4, y0 + 3, sideHi);
      }
      // Subtle mortar moss sprig tucked into occasional joints
      if ((hash2d(stoneIdx, rowIdx, 593) % 19) === 0) {
        setSheetPx(buf, sx, y0 + bodyH, mossDark);
        setSheetPx(buf, sx + 1, y0 + bodyH, mossDark);
        setSheetPx(buf, sx, y0 + bodyH - 1, mossLit);
      }

      x += sw;
      stoneIdx++;
    }
  }
  return buf;
}

function buildSnowSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cShade = hexToPacked('#c8deef');
  const cBase = hexToPacked('#ddecf7');
  const cBright = hexToPacked('#edf6fd');
  const cWhite = hexToPacked('#ffffff');
  const cGlint = hexToPacked('#9fd7f5');

  for (let y = 0; y < SHEET_SIZE; y++) {
    const row = y << 7;
    for (let x = 0; x < SHEET_SIZE; x++) {
      const n =
        periodicNoise2D(x / 32, y / 32, 4, 613) * 0.65 +
        periodicNoise2D(x / 16, y / 16, 8, 631) * 0.35;
      const g = hash2d(x, y, 647) & 63;
      let col = cBase;
      if (n > 0.36) col = cWhite;
      else if (n > 0.08) col = cBright;
      else if (n < -0.24) col = cShade;
      if (g === 0) col = cWhite;
      else if (g === 1) col = cGlint;
      buf[row | x] = col;
    }
  }
  return buf;
}

function buildIceSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cDeep = hexToPacked('#5aa2c7');
  const cBase = hexToPacked('#6fb8dc');
  const cLit = hexToPacked('#86cbe9');
  const cSheen = hexToPacked('#c9eefc');
  const cSpark = hexToPacked('#eaf9ff');

  for (let y = 0; y < SHEET_SIZE; y++) {
    const row = y << 7;
    for (let x = 0; x < SHEET_SIZE; x++) {
      const n = periodicNoise2D(x / 32, y / 32, 4, 673);
      const streak = Math.sin(((x - y) * Math.PI * 2) / 32 + n * 1.4);
      let col = cBase;
      if (streak > 0.86) col = cSheen;
      else if (n > 0.18) col = cLit;
      else if (n < -0.25) col = cDeep;
      if ((hash2d(x, y, 691) & 63) === 0) col = cSpark;
      buf[row | x] = col;
    }
  }
  return buf;
}

function getBiomeSheets(): BiomeTextureSheets {
  if (!cachedSheets) {
    cachedSheets = {
      grass: buildGrassSheet(),
      sand: buildSandSheet(),
      path: buildPathSheet(),
      stone: buildStoneSheet(),
      snow: buildSnowSheet(),
      ice: buildIceSheet()
    };
  }
  return cachedSheets;
}

/** Maps a game TileType to its continuous organic biome index for sub-tile blending. */
function tileToOrganicBiome(t: TileType | null): number {
  switch (t) {
    case 'sand':
      return B_SAND;
    case 'path':
      return B_PATH;
    case 'stone':
    case 'fountain':
    case 'wall':
      return B_STONE;
    case 'water':
    case 'bridge':
      return B_WATER;
    case 'snow':
      return B_SNOW;
    case 'ice':
      return B_ICE;
    case 'cliff':
    case 'grass':
    case 'tree':
    default:
      return B_GRASS;
  }
}

/** Returns true for crisp architectural/interior tiles that draw over the organic pass cleanly. */
export function isArchitecturalOverlayTile(t: TileType): boolean {
  return (
    t === 'bridge' ||
    t === 'cliff' ||
    t === 'wall' ||
    t === 'floor_crypt' ||
    t === 'floor_sanctum' ||
    t === 'lava_crack' ||
    t === 'fountain'
  );
}

export interface OrganicTerrainBakeInput {
  width: number;
  height: number;
  isValenhold: boolean;
  isCaldera: boolean;
  effectiveGroundAt: (gx: number, gy: number) => TileType | null;
}

/**
 * Generates a crisp native 32px/tile pixel buffer (`width*32` x `height*32`) of continuous,
 * domain-warped 16-bit organic terrain with transparent curved water cutouts.
 */
export function buildOrganicTerrainImageData(
  ctx: CanvasRenderingContext2D,
  input: OrganicTerrainBakeInput
): ImageData {
  const { width, height, isValenhold, isCaldera, effectiveGroundAt } = input;
  const imgW = width * TILE_PX;
  const imgH = height * TILE_PX;
  const imgData = ctx.createImageData(imgW, imgH);
  const pixels = new Uint32Array(imgData.data.buffer);
  const sheets = getBiomeSheets();
  const sheetByBiome: Uint32Array[] = [
    sheets.grass,
    sheets.sand,
    sheets.path,
    sheets.stone,
    sheets.sand, // water uses alpha=0 cutout; fallback unused
    sheets.snow,
    sheets.ice
  ];

  // Pre-build flat Uint8Array biome grid for ultra-fast inner-loop indexing
  const biomeGrid = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      biomeGrid[rowOff + x] = tileToOrganicBiome(effectiveGroundAt(x, y));
    }
  }

  const sampleGrid = (gx: number, gy: number): number => {
    const cx = gx < 0 ? 0 : gx >= width ? width - 1 : gx;
    const cy = gy < 0 ? 0 : gy >= height ? height - 1 : gy;
    return biomeGrid[cy * width + cx];
  };

  // Pre-packed crisp 16-bit transition skirt colors (warm coastal-storybook palette)
  const colShallowSand = isCaldera ? packRgba(234, 88, 12, 118) : packRgba(62, 174, 212, 108);
  const colShallowBank = isCaldera ? packRgba(194, 65, 12, 108) : packRgba(44, 146, 180, 96);
  const colShallowStone = isCaldera ? packRgba(180, 56, 14, 100) : packRgba(42, 134, 168, 92);
  const colFoamMain = isCaldera ? hexToPacked('#fb923c') : hexToPacked('#9be0f5');
  const colFoamSpark = isCaldera ? hexToPacked('#fef08a') : hexToPacked('#e8fbff');
  const colFoamBank = isCaldera ? hexToPacked('#ea580c') : hexToPacked('#6dc2de');

  const colWetSandOuter = hexToPacked('#bd9960');
  const colWetSandInner = hexToPacked('#aa864f');
  const colBankEarth = isCaldera ? hexToPacked('#3b2c26') : hexToPacked('#7a5b3d');
  const colBankLip = isCaldera ? hexToPacked('#241a17') : hexToPacked('#594029');
  const colDampStone = isCaldera ? hexToPacked('#38302c') : hexToPacked('#5e574e');

  const colGrassEdge = hexToPacked('#467329');
  const colGrassSandSage = hexToPacked('#7e944a');
  const colGrassSandGold = hexToPacked('#b29e68');
  const colSandGrassShade = hexToPacked('#c5a770');

  const colGrassPathMoss = hexToPacked('#697c3e');
  const colPathGrassShade = hexToPacked('#896743');
  const colSandPathBlend = hexToPacked('#bfa06c');
  const colSandPathWarm = hexToPacked('#cbad79');

  const colStoneMossEdge = hexToPacked('#61783c');
  const colStoneCurbShade = hexToPacked('#665f55');
  const colStoneCurbLit = hexToPacked('#999083');
  const colStoneSandDust = hexToPacked('#b9a47d');
  const colStonePathDust = hexToPacked('#8c7459');

  const colSnowRim = hexToPacked('#eef7fd');
  const colSnowFrost = hexToPacked('#b8cfe0');

  // Reusable small weight buffer (zero heap allocation inside pixel loop!)
  const weights = new Float32Array(BIOME_COUNT);

  // Tile-by-tile iteration lets us fast-path uniform interior tiles (~65% of every map!)
  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      const centerBiome = biomeGrid[ty * width + tx];

      // Check 3x3 neighborhood: if completely uniform, no domain-warped border can enter this tile!
      let uniform = true;
      for (let ny = ty - 1; ny <= ty + 1 && uniform; ny++) {
        for (let nx = tx - 1; nx <= tx + 1; nx++) {
          if (sampleGrid(nx, ny) !== centerBiome) {
            uniform = false;
            break;
          }
        }
      }

      const pxStart = tx * TILE_PX;
      const pyStart = ty * TILE_PX;

      if (uniform) {
        if (centerBiome === B_WATER) {
          // Leave fully transparent (alpha = 0) so live animated water underlay shines through!
          continue;
        }
        const sheet = sheetByBiome[centerBiome];
        for (let ly = 0; ly < TILE_PX; ly++) {
          const py = pyStart + ly;
          const dstRow = py * imgW + pxStart;
          const srcRow = (py & SHEET_MASK) << 7;
          for (let lx = 0; lx < TILE_PX; lx++) {
            const px = pxStart + lx;
            pixels[dstRow + lx] = sheet[srcRow | (px & SHEET_MASK)];
          }
        }
        continue;
      }

      // Check if water or stone participates in this 3x3 block so we tune warp amplitude cleanly:
      // - Open natural land (sand/grass/path) gets sweeping organic meandering (±8.5px)
      // - Water coasts & stone plazas get graceful controlled curving (±5.5px) matching collision truth!
      let hasWater = false;
      let hasStone = false;
      for (let ny = ty - 1; ny <= ty + 1; ny++) {
        for (let nx = tx - 1; nx <= tx + 1; nx++) {
          const nb = sampleGrid(nx, ny);
          if (nb === B_WATER) hasWater = true;
          else if (nb === B_STONE) hasStone = true;
        }
      }
      // Tune organic sweep amplitude cleanly (always clamped <= 0.46 tiles to stay strictly inside 3x3 bounds!):
      // - Open natural land (sand/grass/path) gets lush sweeping painterly bends (±6–11px)
      // - Water coastlines & rural plazas get graceful natural coves (±4–7px) faithful to collisions
      // - Valenhold city plazas stay tidy with gentle hand-laid stone curves (±3–4px)
      const warpAmp = hasWater ? 0.30 : hasStone ? (isValenhold ? 0.17 : 0.28) : 0.44;

      for (let ly = 0; ly < TILE_PX; ly++) {
        const py = pyStart + ly;
        const dstRow = py * imgW + pxStart;
        const sheetRow = (py & SHEET_MASK) << 7;

        for (let lx = 0; lx < TILE_PX; lx++) {
          const px = pxStart + lx;
          const sheetIdx = sheetRow | (px & SHEET_MASK);

          // Multi-octave continuous domain warp (broad sweeping coves/bends + crisp organic pixel edge ripple)
          const rawWx =
            valueNoise2D(px * 0.013, py * 0.013, 701) * 1.1 +
            valueNoise2D(px * 0.042, py * 0.042, 733) * 0.42 +
            valueNoise2D(px * 0.13, py * 0.13, 761) * 0.16;
          const rawWy =
            valueNoise2D(px * 0.013, py * 0.013, 809) * 1.1 +
            valueNoise2D(px * 0.042, py * 0.042, 829) * 0.42 +
            valueNoise2D(px * 0.13, py * 0.13, 857) * 0.16;
          const wx = rawWx < -0.96 ? -0.96 : rawWx > 0.96 ? 0.96 : rawWx;
          const wy = rawWy < -0.96 ? -0.96 : rawWy > 0.96 ? 0.96 : rawWy;

          const fx = px / TILE_PX - 0.5 + wx * warpAmp;
          const fy = py / TILE_PX - 0.5 + wy * warpAmp;
          const x0 = Math.floor(fx);
          const y0 = Math.floor(fy);
          const u = fx - x0;
          const v = fy - y0;
          // Gentle blended smoothstep keeps sweeping diagonal curves round & natural
          const su = u * 0.5 + u * u * (3 - 2 * u) * 0.5;
          const sv = v * 0.5 + v * v * (3 - 2 * v) * 0.5;

          const w00 = (1 - su) * (1 - sv);
          const w10 = su * (1 - sv);
          const w01 = (1 - su) * sv;
          const w11 = su * sv;

          weights[0] = 0;
          weights[1] = 0;
          weights[2] = 0;
          weights[3] = 0;
          weights[4] = 0;
          weights[5] = 0;
          weights[6] = 0;

          weights[sampleGrid(x0, y0)] += w00;
          weights[sampleGrid(x0 + 1, y0)] += w10;
          weights[sampleGrid(x0, y0 + 1)] += w01;
          weights[sampleGrid(x0 + 1, y0 + 1)] += w11;

          // ── Special 1: Curved Water Shoreline (transparent deep water + shallow turquoise + seafoam + wet bank!) ──
          const waterW = weights[B_WATER];
          if (waterW > 0.36) {
            // Determine dominant adjacent land biome for biome-matched shore (sand vs stone vs meadow bank)
            let landBiome = B_GRASS;
            let landMax = -1;
            for (let b = 0; b < BIOME_COUNT; b++) {
              if (b === B_WATER) continue;
              if (weights[b] > landMax) {
                landMax = weights[b];
                landBiome = b;
              }
            }

            // Crisp micro-organic surf ripple jitter (±0.015) so foam breaks like hand-pixeled waves
            const foamJitter = ((hash2d(px >> 1, py >> 1, 911) & 15) / 15 - 0.5) * 0.025;
            const adjWater = waterW + foamJitter;

            if (adjWater > 0.57) {
              // Deep/mid animated water shines straight through!
              pixels[dstRow + lx] = 0;
              continue;
            }
            if (adjWater > 0.505) {
              // Translucent coastal shallow turquoise shelf over live animated water!
              pixels[dstRow + lx] =
                landBiome === B_SAND
                  ? colShallowSand
                  : landBiome === B_STONE
                    ? colShallowStone
                    : colShallowBank;
              continue;
            }
            if (adjWater > 0.478) {
              // Crisp 1-2px hand-pixeled seafoam wave kiss!
              const spark = (hash2d(px, py, 947) & 7) < 2;
              pixels[dstRow + lx] =
                landBiome === B_SAND
                  ? spark
                    ? colFoamSpark
                    : colFoamMain
                  : landBiome === B_STONE
                    ? spark
                      ? colFoamMain
                      : colFoamBank
                    : colFoamBank;
              continue;
            }
            if (adjWater > 0.41) {
              // Damp wet tide-sand / earthy mossy bank / dark seawall right along the water's edge!
              if (landBiome === B_SAND) {
                pixels[dstRow + lx] = adjWater > 0.448 ? colWetSandInner : colWetSandOuter;
              } else if (landBiome === B_STONE) {
                pixels[dstRow + lx] = colDampStone;
              } else {
                pixels[dstRow + lx] = adjWater > 0.452 ? colBankLip : colBankEarth;
              }
              continue;
            }
            // Gently darken dry sand approaching wet tide band (0.36..0.41)
            if (landBiome === B_SAND && (hash2d(px, py, 967) & 3) === 0) {
              pixels[dstRow + lx] = colWetSandOuter;
              continue;
            }
          }

          // ── Special 2: Crisp Organic Land-to-Land Pixel Contours ──
          // Find top-1 and top-2 non-water land biomes
          let top1 = B_GRASS;
          let score1 = -1;
          let top2 = B_GRASS;
          let score2 = -1;
          for (let b = 0; b < BIOME_COUNT; b++) {
            if (b === B_WATER) continue;
            const s = weights[b];
            if (s > score1) {
              score2 = score1;
              top2 = top1;
              score1 = s;
              top1 = b;
            } else if (s > score2) {
              score2 = s;
              top2 = b;
            }
          }

          const margin = score1 - score2;
          const baseCol = sheetByBiome[top1][sheetIdx];

          // Well inside a single biome -> pure seamless 128x128 handcrafted pixel sheet!
          if (score2 <= 0.01 || margin > 0.16) {
            pixels[dstRow + lx] = baseCol;
            continue;
          }

          // Organic 2x2 clustered pixel jitter for crisp hand-pixeled foliage/sand/cobble edge feathering
          const cluster = (hash2d(px >> 1, py >> 1, 991) & 15) / 15;
          const fine = (hash2d(px, py, 997) & 15) / 15;

          // Pair-specific crisp 16-bit transitional skirts (zero muddy blending!)
          if ((top1 === B_GRASS && top2 === B_SAND) || (top1 === B_SAND && top2 === B_GRASS)) {
            if (top1 === B_GRASS) {
              if (margin < 0.035) {
                pixels[dstRow + lx] = cluster > 0.45 ? colGrassSandGold : colGrassSandSage;
              } else if (margin < 0.095) {
                pixels[dstRow + lx] = fine > 0.6 ? colGrassEdge : colGrassSandSage;
              } else if (margin < 0.135 && fine > 0.65) {
                pixels[dstRow + lx] = colGrassEdge;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            } else {
              // Sand side kissing grass: warm dune shadow + occasional tiny 1px grass tuft speck!
              if (margin < 0.028 && cluster > 0.55) {
                pixels[dstRow + lx] = colGrassSandSage;
              } else if (margin < 0.065 && fine > 0.35) {
                pixels[dstRow + lx] = colSandGrassShade;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            }
            continue;
          }

          if ((top1 === B_GRASS && top2 === B_PATH) || (top1 === B_PATH && top2 === B_GRASS)) {
            if (top1 === B_GRASS) {
              if (margin < 0.04) {
                pixels[dstRow + lx] = cluster > 0.4 ? colGrassPathMoss : colGrassEdge;
              } else if (margin < 0.095 && fine > 0.4) {
                pixels[dstRow + lx] = colGrassEdge;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            } else {
              if (margin < 0.035 && cluster > 0.5) {
                pixels[dstRow + lx] = colGrassPathMoss;
              } else if (margin < 0.075) {
                pixels[dstRow + lx] = colPathGrassShade;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            }
            continue;
          }

          if ((top1 === B_SAND && top2 === B_PATH) || (top1 === B_PATH && top2 === B_SAND)) {
            // Wind-drifted coastal sand naturally feathering across packed loam trails!
            if (margin < 0.045) {
              pixels[dstRow + lx] = cluster > 0.5 ? colSandPathWarm : colSandPathBlend;
            } else if (margin < 0.11) {
              pixels[dstRow + lx] =
                top1 === B_SAND
                  ? cluster > 0.68
                    ? colSandPathWarm
                    : baseCol
                  : cluster > 0.58
                    ? colSandPathBlend
                    : baseCol;
            } else {
              pixels[dstRow + lx] = baseCol;
            }
            continue;
          }

          if (top1 === B_STONE || top2 === B_STONE) {
            const other = top1 === B_STONE ? top2 : top1;
            if (top1 === B_STONE) {
              // Hand-fitted mossy/dusty medieval stone curb along curved plaza edge!
              if (margin < 0.032) {
                pixels[dstRow + lx] =
                  other === B_GRASS
                    ? colStoneMossEdge
                    : other === B_SAND
                      ? colStoneSandDust
                      : colStonePathDust;
              } else if (margin < 0.072) {
                pixels[dstRow + lx] = fine > 0.52 ? colStoneCurbLit : colStoneCurbShade;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            } else {
              // Occasional scattered individual edge cobble peeking out into adjacent grass/loam!
              if (margin < 0.045 && cluster > 0.68) {
                pixels[dstRow + lx] = fine > 0.55 ? colStoneCurbLit : colStoneCurbShade;
              } else if (margin < 0.055 && other === B_GRASS && fine > 0.5) {
                pixels[dstRow + lx] = colGrassEdge;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            }
            continue;
          }

          if (top1 === B_SNOW || top2 === B_SNOW) {
            if (top1 === B_SNOW) {
              pixels[dstRow + lx] = margin < 0.05 ? colSnowFrost : margin < 0.1 ? colSnowRim : baseCol;
            } else if (margin < 0.045 && cluster > 0.55) {
              pixels[dstRow + lx] = colSnowFrost;
            } else {
              pixels[dstRow + lx] = baseCol;
            }
            continue;
          }

          pixels[dstRow + lx] = baseCol;
        }
      }
    }
  }

  return imgData;
}
