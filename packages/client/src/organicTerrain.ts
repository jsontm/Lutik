import type { TileType } from '@lutik/shared';
import { hash2d } from './pixelArt';

/**
 * Continuous Sub-Tile 16-Bit Organic Terrain Baker (Handcrafted Pixel-Art Craft Edition)
 *
 * Breaks the visible 32x32 tile grid completely while keeping 100% calm, authentic
 * 16-bit pixel art (zero procedural camo blobs, zero spray-paint orphan pixels, zero brick-grid fatigue):
 *   1. Pre-bakes seamless 128x128 (4x4 tile!) calm handcrafted pixel-art sheets:
 *        - Meadow Grass: serene sunlit base with subtle broad warmth & hand-pixeled 3-blade grass tufts
 *        - Coastal Sand: silky warm beach base with delicate sparse curved wind-ripple arcs & shells
 *        - Packed Loam Dirt: calm sun-baked country lane earth with gentle compacted streaks & pebbles
 *        - Medieval Flagstones: quiet, varied-height irregular European sandstone pavers (soft mortar)
 *        - Alpine Snow & Glacial Ice
 *   2. Evaluates smooth multi-octave domain-warped bilinear biome contours per native pixel so roads,
 *      beaches, coastlines, lagoons, and plazas sweep diagonally & organically in any direction.
 *   3. Renders clean, cohesive, directionally-lit 16-bit pixel ledges (sunlit north/west rims,
 *      grounded south/east lip drop-shadows, smooth curved seafoam ribbons & wet tide-sand)
 *      with ZERO 1px random salt-and-pepper noise, cutting transparent curved water windows so
 *      live animated rippling water shines straight through coastlines & ponds.
 */

const SHEET_SIZE = 128;
const SHEET_MASK = SHEET_SIZE - 1;
const TILE_PX = 32;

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

/**
 * Calm, serene storybook meadow turf (128x128):
 * Pure matte 16-bit meadow base (ZERO algorithmic noise rings or blobs!) brought to life
 * by naturally grouped clusters of hand-pixeled grass tufts, subtle sunlit turf patches,
 * clover clusters, and rare tiny wildflowers (just like Minish Cap / Stardew Valley).
 */
function buildGrassSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#548333');
  const cPatchLit = hexToPacked('#5b8c38');
  const cPatchShade = hexToPacked('#4d7a2e');
  const cRoot = hexToPacked('#3f6924');
  const cBladeMid = hexToPacked('#63983b');
  const cBladeTip = hexToPacked('#79b348');
  const cCloverDark = hexToPacked('#447027');
  const cCloverLit = hexToPacked('#68a13f');
  const cButtercup = hexToPacked('#ebd067');
  const cDaisy = hexToPacked('#f2f5df');

  buf.fill(cBase);

  // 1. Hand-placed soft irregular micro-patches of sunlit/shaded grass (organic pixel shapes, zero rings!)
  const turfPatches: Array<[number, number, number, number, boolean]> = [
    [14, 18, 9, 4, true],
    [52, 12, 11, 5, false],
    [94, 24, 10, 4, true],
    [28, 56, 12, 5, false],
    [76, 48, 10, 4, true],
    [112, 64, 9, 5, false],
    [18, 96, 11, 4, true],
    [64, 90, 10, 5, true],
    [104, 108, 11, 4, false]
  ];
  for (const [px0, py0, pw, ph, lit] of turfPatches) {
    const col = lit ? cPatchLit : cPatchShade;
    fillSheetRect(buf, px0 + 1, py0, pw - 2, ph, col);
    fillSheetRect(buf, px0, py0 + 1, pw, Math.max(1, ph - 2), col);
  }

  // 2. Organically clustered 16-bit grass tufts (natural groups of 2-3 tufts with serene open lawn between!)
  const tuftClusters: Array<[number, number]> = [
    [12, 14], [19, 17],
    [46, 22], [53, 25], [49, 30],
    [88, 14], [96, 18],
    [114, 34],
    [22, 48], [29, 52],
    [68, 44], [75, 47], [71, 53],
    [106, 58], [113, 62],
    [14, 82], [21, 86], [17, 91],
    [54, 78], [62, 82],
    [92, 86], [99, 90], [95, 96],
    [36, 110], [43, 114],
    [78, 112], [85, 116],
    [116, 106]
  ];
  for (let i = 0; i < tuftClusters.length; i++) {
    const [tx, ty] = tuftClusters[i];
    const style = hash2d(i, 3, 229) % 3;
    if (style === 0) {
      // Classic 3-blade curved 16-bit meadow tuft
      setSheetPx(buf, tx, ty + 2, cRoot);
      setSheetPx(buf, tx + 1, ty + 2, cRoot);
      setSheetPx(buf, tx + 2, ty + 2, cRoot);
      setSheetPx(buf, tx, ty + 1, cBladeMid);
      setSheetPx(buf, tx + 1, ty + 1, cBladeTip);
      setSheetPx(buf, tx + 2, ty + 1, cBladeMid);
      setSheetPx(buf, tx - 1, ty, cBladeTip);
      setSheetPx(buf, tx + 3, ty, cBladeMid);
    } else if (style === 1) {
      // Compact 2-blade wisp
      setSheetPx(buf, tx, ty + 2, cRoot);
      setSheetPx(buf, tx + 1, ty + 2, cRoot);
      setSheetPx(buf, tx, ty + 1, cBladeMid);
      setSheetPx(buf, tx + 1, ty + 1, cBladeMid);
      setSheetPx(buf, tx - 1, ty, cBladeMid);
      setSheetPx(buf, tx + 2, ty, cBladeTip);
    } else {
      // Cozy tiny 3-leaf ground clover cluster
      setSheetPx(buf, tx, ty + 1, cCloverDark);
      setSheetPx(buf, tx + 1, ty + 1, cCloverDark);
      setSheetPx(buf, tx + 2, ty + 1, cCloverDark);
      setSheetPx(buf, tx, ty, cCloverLit);
      setSheetPx(buf, tx + 2, ty, cCloverLit);
      setSheetPx(buf, tx + 1, ty - 1, cBladeTip);
    }
  }

  // 3. Rare delicate meadow flower accents tucked beside grass clusters
  const blossoms: Array<[number, number, boolean]> = [
    [24, 15, true],
    [74, 51, false],
    [98, 88, true],
    [40, 113, false]
  ];
  for (const [fx, fy, isDaisy] of blossoms) {
    setSheetPx(buf, fx, fy + 1, cRoot);
    setSheetPx(buf, fx + 1, fy + 1, cRoot);
    setSheetPx(buf, fx, fy, isDaisy ? cDaisy : cButtercup);
    setSheetPx(buf, fx + 1, fy, cCloverLit);
  }
  return buf;
}

/**
 * Calm golden coastal beach sand (128x128):
 * Pure silky warm sand base (ZERO stripes or 128px vertical bands!) accented with sparse,
 * delicate hand-pixeled curved wind-ripple arcs, smooth beach pebbles, and rare tiny shells.
 */
function buildSandSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#ddc089');
  const cSoftLit = hexToPacked('#e3c792');
  const cSoftSh = hexToPacked('#d6b881');
  const cArcHi = hexToPacked('#ebd5a6');
  const cArcSh = hexToPacked('#cca972');
  const cPebDark = hexToPacked('#a38657');
  const cPebMid = hexToPacked('#c4a876');
  const cShell = hexToPacked('#f4ead6');
  const cShellHi = hexToPacked('#fffaf0');

  buf.fill(cBase);

  // Subtle hand-placed elongated wind-sculpted dune cushions (irregular, low-contrast, zero stripes!)
  const duneCushions: Array<[number, number, number, number, boolean]> = [
    [12, 16, 14, 4, true],
    [68, 22, 16, 4, false],
    [104, 44, 13, 3, true],
    [26, 62, 15, 4, false],
    [78, 72, 14, 4, true],
    [16, 102, 15, 4, true],
    [88, 108, 16, 4, false]
  ];
  for (const [dx, dy, dw, dh, lit] of duneCushions) {
    const col = lit ? cSoftLit : cSoftSh;
    fillSheetRect(buf, dx + 2, dy, dw - 4, dh, col);
    fillSheetRect(buf, dx, dy + 1, dw, Math.max(1, dh - 2), col);
  }

  // Sparse, delicate hand-pixeled curved wind-ripple wisps (asymmetric & natural!)
  const ripples: Array<[number, number, number]> = [
    [14, 14, 8], [58, 10, 7], [96, 26, 9],
    [34, 42, 7], [82, 48, 8], [114, 62, 7],
    [18, 76, 9], [64, 84, 7], [102, 92, 8],
    [42, 114, 8], [86, 118, 7]
  ];
  for (const [rx, ry, len] of ripples) {
    for (let k = 0; k < len; k++) {
      const arch = k >= 2 && k <= len - 3 ? -1 : 0;
      setSheetPx(buf, rx + k, ry + arch, cArcHi);
      if (k >= 1 && k <= len - 2) {
        setSheetPx(buf, rx + k, ry + arch + 1, cArcSh);
      }
    }
  }

  // Sparse smooth beach pebbles & rare pearlescent coastal shells
  const scatter: Array<[number, number, boolean]> = [
    [26, 28, false], [74, 34, true], [110, 18, false],
    [48, 66, false], [92, 74, true], [22, 94, false],
    [66, 104, false], [112, 112, true]
  ];
  for (const [px0, py0, isShell] of scatter) {
    if (!isShell) {
      fillSheetRect(buf, px0, py0 + 1, 2, 1, cPebDark);
      fillSheetRect(buf, px0, py0, 2, 1, cPebMid);
      setSheetPx(buf, px0, py0, cArcHi);
    } else {
      fillSheetRect(buf, px0, py0 + 1, 3, 1, cPebDark);
      fillSheetRect(buf, px0, py0, 2, 1, cShell);
      setSheetPx(buf, px0 + 1, py0, cShellHi);
    }
  }
  return buf;
}

/**
 * Calm sun-baked packed-earth country trail (128x128):
 * Pure serene matte sandy-loam clay (ZERO brown bullseye rings or camo blobs!) with
 * subtle compacted-soil grain patches, delicate footpath streaks, and sparse warm pebbles.
 */
function buildPathSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#a37e55');
  const cSoftLit = hexToPacked('#aa855c');
  const cSoftSh = hexToPacked('#9b764e');
  const cStreakHi = hexToPacked('#b28e65');
  const cStreakSh = hexToPacked('#906c46');
  const cPebShade = hexToPacked('#7a5b3b');
  const cPebBody = hexToPacked('#bc986f');
  const cPebHi = hexToPacked('#d4b68f');

  buf.fill(cBase);

  // Subtle irregular hand-placed compacted-earth patches (zero circular noise rings!)
  const earthPatches: Array<[number, number, number, number, boolean]> = [
    [10, 14, 12, 4, true],
    [56, 20, 14, 4, false],
    [98, 12, 11, 4, true],
    [28, 52, 13, 4, false],
    [74, 58, 12, 4, true],
    [110, 76, 11, 4, false],
    [18, 92, 14, 4, true],
    [66, 102, 13, 4, false]
  ];
  for (const [ex, ey, ew, eh, lit] of earthPatches) {
    const col = lit ? cSoftLit : cSoftSh;
    fillSheetRect(buf, ex + 2, ey, ew - 4, eh, col);
    fillSheetRect(buf, ex, ey + 1, ew, Math.max(1, eh - 2), col);
  }

  // Delicate hand-pixeled packed-earth streaks
  const streaks: Array<[number, number, number, boolean]> = [
    [16, 16, 6, true], [44, 12, 5, false], [86, 24, 7, true],
    [22, 38, 5, false], [64, 42, 6, true], [104, 46, 5, false],
    [14, 68, 6, true], [52, 72, 7, false], [92, 78, 5, true],
    [32, 98, 6, false], [76, 108, 7, true], [112, 114, 5, false]
  ];
  for (const [sx, sy, len, bright] of streaks) {
    fillSheetRect(buf, sx, sy, len, 1, bright ? cStreakHi : cStreakSh);
  }

  // Sparse hand-sculpted warm trail pebbles (organically clustered, never grid-stamped!)
  const pebbles: Array<[number, number, number]> = [
    [24, 24, 2], [29, 27, 2],
    [72, 18, 3],
    [106, 34, 2],
    [40, 56, 2], [46, 59, 3],
    [86, 62, 2],
    [18, 84, 3],
    [64, 88, 2], [70, 91, 2],
    [102, 102, 2],
    [34, 118, 2]
  ];
  for (const [px0, py0, pw] of pebbles) {
    fillSheetRect(buf, px0, py0 + 1, pw, 1, cPebShade);
    fillSheetRect(buf, px0, py0, pw, 1, cPebBody);
    setSheetPx(buf, px0, py0, cPebHi);
  }
  return buf;
}

/**
 * Quiet, sunlit medieval sandstone-flagstone courtyard sheet (128x128):
 * Mixed-height irregular flagstones (7..14px wide x 7..11px tall — neither chunky 19px blocks
 * nor busy uniform 8px brick rows!) with soft warm mortar & calm bevel contrast so characters,
 * buildings, and market stalls pop cleanly against the ground!
 */
function buildStoneSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  // Quiet, low-contrast warm sandstone palette (eliminates chainmail/brick visual fatigue!)
  const mortar = hexToPacked('#6b6359');
  const tones = [
    hexToPacked('#877f73'),
    hexToPacked('#81796e'),
    hexToPacked('#8d8579'),
    hexToPacked('#7c7469'),
    hexToPacked('#898074')
  ];
  const hiTone = hexToPacked('#999185');
  const sideHi = hexToPacked('#91897d');
  const shTone = hexToPacked('#736b61');
  const wearDark = hexToPacked('#776f65');
  const mossDark = hexToPacked('#4c752d');
  const mossLit = hexToPacked('#6da342');

  buf.fill(mortar);

  // Varied course heights summing cleanly to 128px (breaks rigid uniform brick-row rhythm!)
  const courseHeights = [10, 8, 11, 9, 8, 10, 9, 11, 8, 10, 9, 8, 9, 8]; // sum = 128
  let y0 = 0;
  for (let rowIdx = 0; rowIdx < courseHeights.length; rowIdx++) {
    const courseH = courseHeights[rowIdx];
    let x = 0;
    let stoneIdx = 0;
    const xOffset = (hash2d(rowIdx, 11, 523) % 13);
    while (x < SHEET_SIZE) {
      const remaining = SHEET_SIZE - x;
      let sw = remaining <= 15 ? remaining : 8 + (hash2d(stoneIdx, rowIdx, 541) % 7); // 8..14px varied slabs
      if (remaining - sw > 0 && remaining - sw < 7) {
        sw = Math.floor(remaining / 2);
      }
      const sx = (x + xOffset) & SHEET_MASK;
      const bodyW = Math.max(5, sw - 1);
      const bodyH = Math.max(5, courseH - 1);
      const tone = tones[(hash2d(stoneIdx, rowIdx, 563) + rowIdx) % tones.length];

      // Chamfered sandstone flagstone body
      fillSheetRect(buf, sx + 1, y0, Math.max(3, bodyW - 2), bodyH, tone);
      fillSheetRect(buf, sx, y0 + 1, bodyW, Math.max(3, bodyH - 2), tone);
      // Whisper-soft sunlit top-left bevel
      fillSheetRect(buf, sx + 1, y0, Math.max(2, bodyW - 2), 1, hiTone);
      fillSheetRect(buf, sx, y0 + 1, 1, Math.max(2, bodyH - 3), sideHi);
      // Gentle grounded lower-right edge shade
      fillSheetRect(buf, sx + 1, y0 + bodyH - 1, Math.max(2, bodyW - 2), 1, shTone);
      fillSheetRect(buf, sx + bodyW - 1, y0 + 1, 1, Math.max(2, bodyH - 2), shTone);

      // Occasional subtle weathered flagstone speck
      if (bodyW >= 9 && (hash2d(stoneIdx, rowIdx, 577) & 3) === 0) {
        setSheetPx(buf, sx + 3, y0 + 3, wearDark);
        setSheetPx(buf, sx + 4, y0 + 3, sideHi);
      }
      // Rare tiny mortar moss pocket tucked into seams
      if ((hash2d(stoneIdx, rowIdx, 593) % 21) === 0) {
        setSheetPx(buf, sx, y0 + bodyH, mossDark);
        setSheetPx(buf, sx + 1, y0 + bodyH, mossDark);
        setSheetPx(buf, sx, y0 + bodyH - 1, mossLit);
      }

      x += sw;
      stoneIdx++;
    }
    y0 += courseH;
  }
  return buf;
}

function buildSnowSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cShade = hexToPacked('#d2e4f2');
  const cBase = hexToPacked('#e1eff9');
  const cBright = hexToPacked('#eff7fe');
  const cWhite = hexToPacked('#ffffff');
  const cGlint = hexToPacked('#a8dcf7');

  buf.fill(cBase);
  const drifts: Array<[number, number, number, number, boolean]> = [
    [12, 16, 15, 4, true], [68, 26, 14, 4, false],
    [32, 66, 16, 4, true], [92, 74, 14, 4, false],
    [18, 108, 15, 4, true], [82, 114, 15, 4, false]
  ];
  for (const [dx, dy, dw, dh, lit] of drifts) {
    const col = lit ? cBright : cShade;
    fillSheetRect(buf, dx + 2, dy, dw - 4, dh, col);
    fillSheetRect(buf, dx, dy + 1, dw, Math.max(1, dh - 2), col);
  }
  for (let i = 0; i < 12; i++) {
    const rx = hash2d(i, 1, 631) & SHEET_MASK;
    const ry = hash2d(i, 2, 647) & SHEET_MASK;
    fillSheetRect(buf, rx, ry, 7, 1, cWhite);
    fillSheetRect(buf, rx + 1, ry + 1, 5, 1, cShade);
    setSheetPx(buf, (rx + 9) & SHEET_MASK, (ry + 5) & SHEET_MASK, cGlint);
  }
  return buf;
}

function buildIceSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cDeep = hexToPacked('#66afd3');
  const cBase = hexToPacked('#74bce0');
  const cLit = hexToPacked('#86ccea');
  const cSheen = hexToPacked('#cdeffc');
  const cSpark = hexToPacked('#edfaff');

  buf.fill(cBase);
  const bands: Array<[number, number, number, number, boolean]> = [
    [14, 20, 14, 4, true], [74, 34, 15, 4, false],
    [28, 72, 14, 4, false], [88, 86, 16, 4, true]
  ];
  for (const [ix, iy, iw, ih, lit] of bands) {
    const col = lit ? cLit : cDeep;
    fillSheetRect(buf, ix + 2, iy, iw - 4, ih, col);
    fillSheetRect(buf, ix, iy + 1, iw, Math.max(1, ih - 2), col);
  }
  for (let i = 0; i < 10; i++) {
    const sx = hash2d(i, 1, 683) & SHEET_MASK;
    const sy = hash2d(i, 2, 691) & SHEET_MASK;
    for (let k = 0; k < 7; k++) {
      setSheetPx(buf, sx + k, sy + k, cSheen);
      if (k === 3) setSheetPx(buf, sx + k + 1, sy + k, cSpark);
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
 * domain-warped 16-bit organic terrain with clean directionally-lit pixel ledges and transparent curved water cutouts.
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
    sheets.sand,
    sheets.snow,
    sheets.ice
  ];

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

  // Pre-packed crisp directional 16-bit ledge & coastal rim colors (ZERO noisy spray-paint!)
  const colShallowSand = isCaldera ? packRgba(234, 88, 12, 114) : packRgba(68, 182, 218, 96);
  const colShallowBank = isCaldera ? packRgba(194, 65, 12, 104) : packRgba(48, 152, 186, 88);
  const colShallowStone = isCaldera ? packRgba(180, 56, 14, 96) : packRgba(46, 140, 174, 86);
  const colFoamCrest = isCaldera ? hexToPacked('#fef08a') : hexToPacked('#dff7ff');
  const colFoamBand = isCaldera ? hexToPacked('#fb923c') : hexToPacked('#94dcf2');
  const colFoamBank = isCaldera ? hexToPacked('#ea580c') : hexToPacked('#76c8e3');

  const colWetSandOuter = hexToPacked('#c7a770');
  const colWetSandInner = hexToPacked('#b5935d');
  const colBankEarth = isCaldera ? hexToPacked('#3b2c26') : hexToPacked('#806142');
  const colBankLip = isCaldera ? hexToPacked('#241a17') : hexToPacked('#5e452d');
  const colDampStone = isCaldera ? hexToPacked('#38302c') : hexToPacked('#665f56');

  // Crisp directional turf ledge tones (sunlit upper rim vs grounded overhanging lip + drop shadow!)
  const colGrassSunRim = hexToPacked('#679e3d');
  const colGrassLip = hexToPacked('#3f6b24');
  const colGrassDeepLip = hexToPacked('#33591d');
  const colGrassSandSage = hexToPacked('#7c9449');

  // Clean grounded shadows & warm verge tones on lower biomes (sand / path / stone)
  const colSandShadow = hexToPacked('#bfa16b');
  const colSandSoftVerge = hexToPacked('#cfb27c');
  const colPathShadow = hexToPacked('#876542');
  const colPathSoftVerge = hexToPacked('#96734d');
  const colSandPathWarm = hexToPacked('#cbb07c');
  const colSandPathMid = hexToPacked('#b99765');

  // Clean fitted medieval stone curb tones
  const colStoneCurbLit = hexToPacked('#9c9488');
  const colStoneCurbMid = hexToPacked('#756d63');
  const colStoneCurbDark = hexToPacked('#5c554c');
  const colStoneMossCrease = hexToPacked('#467028');

  const colSnowRim = hexToPacked('#f2f9fe');
  const colSnowFrost = hexToPacked('#bdd4e6');

  const weights = new Float32Array(BIOME_COUNT);

  for (let ty = 0; ty < height; ty++) {
    for (let tx = 0; tx < width; tx++) {
      const centerBiome = biomeGrid[ty * width + tx];

      // Fast-path uniform 3x3 interior tiles (~65% of every map!)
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
        if (centerBiome === B_WATER) continue;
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

      let hasWater = false;
      let hasStone = false;
      for (let ny = ty - 1; ny <= ty + 1; ny++) {
        for (let nx = tx - 1; nx <= tx + 1; nx++) {
          const nb = sampleGrid(nx, ny);
          if (nb === B_WATER) hasWater = true;
          else if (nb === B_STONE) hasStone = true;
        }
      }
      // Smooth painterly domain-warp amplitudes (always <= 0.44 tiles, safely inside 3x3 bounds!)
      const warpAmp = hasWater ? 0.28 : hasStone ? (isValenhold ? 0.14 : 0.24) : 0.42;

      for (let ly = 0; ly < TILE_PX; ly++) {
        const py = pyStart + ly;
        const dstRow = py * imgW + pxStart;
        const sheetRow = (py & SHEET_MASK) << 7;

        for (let lx = 0; lx < TILE_PX; lx++) {
          const px = pxStart + lx;
          const sheetIdx = sheetRow | (px & SHEET_MASK);

          // Smooth 2-octave painterly domain warp (clean sweeping coves & gentle organic scallops — NO high-freq static!)
          const rawWx =
            valueNoise2D(px * 0.013, py * 0.013, 701) * 1.12 +
            valueNoise2D(px * 0.045, py * 0.045, 733) * 0.36;
          const rawWy =
            valueNoise2D(px * 0.013, py * 0.013, 809) * 1.12 +
            valueNoise2D(px * 0.045, py * 0.045, 829) * 0.36;
          const wx = rawWx < -0.96 ? -0.96 : rawWx > 0.96 ? 0.96 : rawWx;
          const wy = rawWy < -0.96 ? -0.96 : rawWy > 0.96 ? 0.96 : rawWy;

          const fx = px / TILE_PX - 0.5 + wx * warpAmp;
          const fy = py / TILE_PX - 0.5 + wy * warpAmp;
          const x0 = Math.floor(fx);
          const y0 = Math.floor(fy);
          const u = fx - x0;
          const v = fy - y0;
          const su = u * 0.45 + u * u * (3 - 2 * u) * 0.55;
          const sv = v * 0.45 + v * v * (3 - 2 * v) * 0.55;

          const w00 = (1 - su) * (1 - sv);
          const w10 = su * (1 - sv);
          const w01 = (1 - su) * sv;
          const w11 = su * sv;

          const b00 = sampleGrid(x0, y0);
          const b10 = sampleGrid(x0 + 1, y0);
          const b01 = sampleGrid(x0, y0 + 1);
          const b11 = sampleGrid(x0 + 1, y0 + 1);

          weights[0] = 0;
          weights[1] = 0;
          weights[2] = 0;
          weights[3] = 0;
          weights[4] = 0;
          weights[5] = 0;
          weights[6] = 0;

          weights[b00] += w00;
          weights[b10] += w10;
          weights[b01] += w01;
          weights[b11] += w11;

          // Smooth low-frequency organic scallop (±0.032) so turf/shore edges have classic 16-bit curved tufts
          const scallop = valueNoise2D(px * 0.16, py * 0.16, 919) * 0.032;

          // ── 1. Clean Curved Water Shoreline (smooth turquoise shallows + cohesive seafoam ribbon + wet sand) ──
          const waterW = weights[B_WATER];
          if (waterW > 0.37) {
            let landBiome = B_GRASS;
            let landMax = -1;
            for (let b = 0; b < BIOME_COUNT; b++) {
              if (b === B_WATER) continue;
              if (weights[b] > landMax) {
                landMax = weights[b];
                landBiome = b;
              }
            }

            const adjWater = waterW + scallop * 0.65;
            if (adjWater > 0.565) {
              pixels[dstRow + lx] = 0;
              continue;
            }
            if (adjWater > 0.506) {
              pixels[dstRow + lx] =
                landBiome === B_SAND
                  ? colShallowSand
                  : landBiome === B_STONE
                    ? colShallowStone
                    : colShallowBank;
              continue;
            }
            if (adjWater > 0.482) {
              // Cohesive curved seafoam ribbon (clean bright crest on calm swells, ZERO 1px noise!)
              const waveCrest = valueNoise2D(px * 0.08, py * 0.08, 947) > -0.05;
              pixels[dstRow + lx] =
                landBiome === B_SAND
                  ? waveCrest
                    ? colFoamCrest
                    : colFoamBand
                  : landBiome === B_STONE
                    ? colFoamBand
                    : colFoamBank;
              continue;
            }
            if (adjWater > 0.415) {
              if (landBiome === B_SAND) {
                pixels[dstRow + lx] = adjWater > 0.454 ? colWetSandInner : colWetSandOuter;
              } else if (landBiome === B_STONE) {
                pixels[dstRow + lx] = colDampStone;
              } else {
                pixels[dstRow + lx] = adjWater > 0.455 ? colBankLip : colBankEarth;
              }
              continue;
            }
          }

          // ── 2. Clean Directionally-Lit Land-to-Land 16-Bit Pixel Ledges ──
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

          const baseCol = sheetByBiome[top1][sheetIdx];
          const margin = score1 - score2 + scallop;

          if (score2 <= 0.01 || margin > 0.12) {
            pixels[dstRow + lx] = baseCol;
            continue;
          }

          // Exact local gradient of top1 tells us top-left sunlight vs overhanging south/east cast shadow!
          const top1North = (b00 === top1 ? 1 : 0) + (b10 === top1 ? 1 : 0);
          const top1South = (b01 === top1 ? 1 : 0) + (b11 === top1 ? 1 : 0);
          const top1West = (b00 === top1 ? 1 : 0) + (b01 === top1 ? 1 : 0);
          const top1East = (b10 === top1 ? 1 : 0) + (b11 === top1 ? 1 : 0);
          // True when top1 sits NORTH or WEST of top2 (overhanging downward/rightward away from top-left sun!)
          const castsOverhang = top1North > top1South || (top1North === top1South && top1West > top1East);
          // True when top2 sits NORTH or WEST of top1 (so top2 casts a 1px grounded lip shadow onto top1!)
          const receivesShadow = !castsOverhang;

          // A. Grass <-> Dirt: crisp 16-bit overhanging meadow turf lip + grounded shadow onto packed clay!
          if ((top1 === B_GRASS && top2 === B_PATH) || (top1 === B_PATH && top2 === B_GRASS)) {
            if (top1 === B_GRASS) {
              if (margin < 0.042) {
                pixels[dstRow + lx] = castsOverhang ? colGrassDeepLip : colGrassLip;
              } else if (margin < 0.085) {
                pixels[dstRow + lx] = castsOverhang ? colGrassLip : colGrassSunRim;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            } else {
              if (margin < 0.042) {
                pixels[dstRow + lx] = receivesShadow ? colPathShadow : colPathSoftVerge;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            }
            continue;
          }

          // B. Grass <-> Sand: clean sunlit coastal meadow turf skirt + soft dune shadow (ZERO spray-paint!)
          if ((top1 === B_GRASS && top2 === B_SAND) || (top1 === B_SAND && top2 === B_GRASS)) {
            if (top1 === B_GRASS) {
              if (margin < 0.036) {
                pixels[dstRow + lx] = castsOverhang ? colGrassLip : colGrassSandSage;
              } else if (margin < 0.082) {
                pixels[dstRow + lx] = castsOverhang ? colGrassSandSage : colGrassSunRim;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            } else {
              if (margin < 0.045) {
                pixels[dstRow + lx] = receivesShadow ? colSandShadow : colSandSoftVerge;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            }
            continue;
          }

          // C. Sand <-> Dirt: smooth, clean 2-step warm sandy-loam drift ribbon (ZERO salt-and-pepper noise!)
          if ((top1 === B_SAND && top2 === B_PATH) || (top1 === B_PATH && top2 === B_SAND)) {
            if (margin < 0.048) {
              pixels[dstRow + lx] = top1 === B_SAND ? colSandPathWarm : colSandPathMid;
            } else if (margin < 0.095) {
              pixels[dstRow + lx] = top1 === B_SAND ? colSandSoftVerge : colPathSoftVerge;
            } else {
              pixels[dstRow + lx] = baseCol;
            }
            continue;
          }

          // D. Stone <-> Grass / Dirt / Sand: clean fitted medieval sandstone curb with directional sunlight bevel!
          if (top1 === B_STONE || top2 === B_STONE) {
            const other = top1 === B_STONE ? top2 : top1;
            if (top1 === B_STONE) {
              if (margin < 0.036) {
                pixels[dstRow + lx] = castsOverhang ? colStoneCurbDark : colStoneCurbMid;
              } else if (margin < 0.075) {
                pixels[dstRow + lx] = castsOverhang ? colStoneCurbMid : colStoneCurbLit;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            } else {
              if (margin < 0.036) {
                pixels[dstRow + lx] =
                  other === B_GRASS
                    ? colStoneMossCrease
                    : other === B_SAND
                      ? colSandShadow
                      : colPathShadow;
              } else {
                pixels[dstRow + lx] = baseCol;
              }
            }
            continue;
          }

          // E. Snow transitions
          if (top1 === B_SNOW || top2 === B_SNOW) {
            if (top1 === B_SNOW) {
              pixels[dstRow + lx] = margin < 0.045 ? colSnowFrost : margin < 0.09 ? colSnowRim : baseCol;
            } else if (margin < 0.04) {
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
