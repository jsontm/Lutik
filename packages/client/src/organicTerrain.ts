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

export type OrganicStoneStyle = 'civic' | 'quarry' | 'ruin';

interface BiomeTextureSheets {
  grass: Uint32Array;
  sand: Uint32Array;
  path: Uint32Array;
  stone: Uint32Array;
  stoneQuarry: Uint32Array;
  stoneRuin: Uint32Array;
  snow: Uint32Array;
  ice: Uint32Array;
}

let cachedSheets: BiomeTextureSheets | null = null;

/**
 * Painterly storybook meadow turf (128x128):
 * Harmonized with Lutik's oak/stone world palette — lush sunlit meadow swells,
 * shaded lawn hollows, organically clustered 3-blade grass tufts with grounded roots,
 * clover beds, and rare tiny wildflowers so trees & props sit physically inside the turf.
 */
function buildGrassSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#4d7d30');
  const cPatchLit = hexToPacked('#588c37');
  const cPatchCrest = hexToPacked('#62993d');
  const cPatchShade = hexToPacked('#437029');
  const cRoot = hexToPacked('#2f541d');
  const cBladeDark = hexToPacked('#3c6924');
  const cBladeMid = hexToPacked('#649c3c');
  const cBladeTip = hexToPacked('#82ba4c');
  const cCloverDark = hexToPacked('#386121');
  const cCloverLit = hexToPacked('#6ea842');
  const cButtercup = hexToPacked('#ebd067');
  const cButtercupHi = hexToPacked('#fff5b8');
  const cDaisy = hexToPacked('#f2f5df');

  buf.fill(cBase);

  // 1. Broad, soft painterly lawn swells & shaded meadow dips (organic stepped ellipses, zero harsh rings!)
  const turfSwells: Array<[number, number, number, number, number]> = [
    [14, 16, 16, 7, 1],
    [54, 10, 18, 8, -1],
    [96, 22, 16, 7, 1],
    [26, 54, 19, 8, -1],
    [76, 46, 17, 7, 1],
    [114, 62, 15, 7, -1],
    [16, 94, 18, 7, 1],
    [64, 88, 17, 8, 1],
    [106, 106, 18, 7, -1],
    [40, 118, 14, 6, -1]
  ];
  for (const [px0, py0, pw, ph, kind] of turfSwells) {
    const col = kind > 0 ? cPatchLit : cPatchShade;
    fillSheetRect(buf, px0 + 3, py0, pw - 6, ph, col);
    fillSheetRect(buf, px0 + 1, py0 + 1, pw - 2, Math.max(1, ph - 2), col);
    fillSheetRect(buf, px0, py0 + 2, pw, Math.max(1, ph - 4), col);
    if (kind > 0 && pw >= 16) {
      fillSheetRect(buf, px0 + 4, py0 + 1, pw - 9, Math.max(1, ph - 4), cPatchCrest);
    }
  }

  // 2. Subtle organic turf grain flecks (2-pixel soft horizontal soil/blade variations, never random static)
  for (let i = 0; i < 36; i++) {
    const gx = hash2d(i, 7, 131) & SHEET_MASK;
    const gy = hash2d(i, 13, 173) & SHEET_MASK;
    const lit = (i & 1) === 0;
    setSheetPx(buf, gx, gy, lit ? cPatchLit : cPatchShade);
    setSheetPx(buf, gx + 1, gy, lit ? cPatchCrest : cBladeDark);
  }

  // 3. Organically clustered 16-bit grass tufts & clover beds (natural groups with grounded root shadows!)
  const tuftClusters: Array<[number, number]> = [
    [12, 14], [20, 17],
    [46, 22], [53, 25], [49, 31],
    [88, 14], [96, 18],
    [114, 34],
    [22, 48], [30, 52],
    [68, 44], [75, 47], [71, 53],
    [106, 58], [113, 62],
    [14, 82], [21, 86], [17, 92],
    [54, 78], [62, 82],
    [92, 86], [99, 90], [95, 96],
    [36, 110], [43, 114],
    [78, 112], [85, 116],
    [116, 106], [8, 58], [104, 32]
  ];
  for (let i = 0; i < tuftClusters.length; i++) {
    const [tx, ty] = tuftClusters[i];
    const style = hash2d(i, 3, 229) % 3;
    if (style === 0) {
      // Sculpted 3-blade curved 16-bit meadow tuft with grounded root shade & sunlit tips
      setSheetPx(buf, tx, ty + 2, cRoot);
      setSheetPx(buf, tx + 1, ty + 2, cRoot);
      setSheetPx(buf, tx + 2, ty + 2, cRoot);
      setSheetPx(buf, tx, ty + 1, cBladeMid);
      setSheetPx(buf, tx + 1, ty + 1, cBladeTip);
      setSheetPx(buf, tx + 2, ty + 1, cBladeMid);
      setSheetPx(buf, tx - 1, ty, cBladeTip);
      setSheetPx(buf, tx + 1, ty, cBladeTip);
      setSheetPx(buf, tx + 3, ty, cBladeMid);
    } else if (style === 1) {
      // Compact 2-blade wisp
      setSheetPx(buf, tx, ty + 2, cRoot);
      setSheetPx(buf, tx + 1, ty + 2, cRoot);
      setSheetPx(buf, tx, ty + 1, cBladeMid);
      setSheetPx(buf, tx + 1, ty + 1, cBladeTip);
      setSheetPx(buf, tx - 1, ty, cBladeMid);
      setSheetPx(buf, tx + 2, ty, cBladeTip);
    } else {
      // Cozy tiny 3-leaf ground clover cluster
      setSheetPx(buf, tx, ty + 2, cRoot);
      setSheetPx(buf, tx + 1, ty + 2, cRoot);
      setSheetPx(buf, tx + 2, ty + 2, cRoot);
      setSheetPx(buf, tx, ty + 1, cCloverDark);
      setSheetPx(buf, tx + 1, ty + 1, cCloverLit);
      setSheetPx(buf, tx + 2, ty + 1, cCloverDark);
      setSheetPx(buf, tx, ty, cCloverLit);
      setSheetPx(buf, tx + 2, ty, cCloverLit);
      setSheetPx(buf, tx + 1, ty - 1, cBladeTip);
    }
  }

  // 4. Delicate meadow flower accents tucked beside grass clusters
  const blossoms: Array<[number, number, boolean]> = [
    [24, 15, true],
    [74, 51, false],
    [98, 88, true],
    [40, 113, false],
    [110, 26, true]
  ];
  for (const [fx, fy, isDaisy] of blossoms) {
    setSheetPx(buf, fx, fy + 1, cRoot);
    setSheetPx(buf, fx + 1, fy + 1, cRoot);
    setSheetPx(buf, fx + 2, fy + 1, cCloverDark);
    setSheetPx(buf, fx, fy, isDaisy ? cDaisy : cButtercup);
    setSheetPx(buf, fx + 1, fy - 1, isDaisy ? cDaisy : cButtercupHi);
    setSheetPx(buf, fx + 1, fy, cCloverLit);
  }
  return buf;
}

/**
 * Warm painted golden coastal beach sand (128x128):
 * Enriched golden ochre-sandstone warmth harmonized with shipwreck timber, oak barrels,
 * and coastal limestone rocks — sweeping sculpted wind-dunes, curved 2-tone wind-ripple arcs,
 * faceted beach pebbles, and pearlescent shells.
 */
function buildSandSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#d6b47a');
  const cSoftLit = hexToPacked('#dfc087');
  const cSoftCrest = hexToPacked('#e3c68f');
  const cSoftSh = hexToPacked('#caa66c');
  const cArcHi = hexToPacked('#ebd4a2');
  const cArcSh = hexToPacked('#bf9a61');
  const cPebDeep = hexToPacked('#8c6d42');
  const cPebDark = hexToPacked('#a38252');
  const cPebMid = hexToPacked('#c4a472');
  const cShell = hexToPacked('#f4ead6');
  const cShellHi = hexToPacked('#fffaf0');

  buf.fill(cBase);

  // 1. Broad elongated wind-sculpted golden sand cushions with sunlit crests & leeward hollows
  const duneCushions: Array<[number, number, number, number, boolean]> = [
    [10, 14, 22, 6, true],
    [66, 20, 24, 6, false],
    [100, 42, 20, 5, true],
    [22, 60, 24, 6, false],
    [74, 70, 22, 6, true],
    [14, 98, 23, 6, true],
    [84, 106, 24, 6, false],
    [48, 38, 18, 5, true],
    [44, 86, 19, 5, false]
  ];
  for (const [dx, dy, dw, dh, lit] of duneCushions) {
    const col = lit ? cSoftLit : cSoftSh;
    fillSheetRect(buf, dx + 3, dy, dw - 6, dh, col);
    fillSheetRect(buf, dx + 1, dy + 1, dw - 2, Math.max(1, dh - 2), col);
    fillSheetRect(buf, dx, dy + 2, dw, Math.max(1, dh - 4), col);
    if (lit) {
      fillSheetRect(buf, dx + 5, dy + 1, Math.max(4, dw - 12), 1, cSoftCrest);
    }
  }

  // 2. Graceful hand-pixeled curved wind-ripple arcs (sunlit top ridge + warm ochre shadow trough)
  const ripples: Array<[number, number, number]> = [
    [14, 14, 10], [58, 10, 9], [96, 26, 11],
    [32, 42, 9], [80, 48, 10], [112, 62, 9],
    [18, 76, 11], [62, 84, 9], [100, 92, 10],
    [40, 114, 10], [86, 118, 9], [6, 48, 8]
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

  // 3. Faceted coastal sandstone pebbles & pearlescent shells matching beach boulders
  const scatter: Array<[number, number, boolean]> = [
    [26, 28, false], [74, 34, true], [110, 18, false],
    [48, 66, false], [92, 74, true], [22, 94, false],
    [66, 104, false], [112, 112, true], [38, 18, false], [88, 56, false]
  ];
  for (const [px0, py0, isShell] of scatter) {
    if (!isShell) {
      fillSheetRect(buf, px0, py0 + 1, 3, 1, cPebDeep);
      fillSheetRect(buf, px0, py0, 3, 1, cPebMid);
      setSheetPx(buf, px0, py0, cArcHi);
      setSheetPx(buf, px0 + 2, py0, cPebDark);
    } else {
      fillSheetRect(buf, px0, py0 + 1, 3, 1, cPebDark);
      fillSheetRect(buf, px0, py0, 3, 1, cShell);
      setSheetPx(buf, px0 + 1, py0 - 1, cShellHi);
    }
  }
  return buf;
}

/**
 * Rich sun-baked packed-earth country road (128x128):
 * Harmonized with OAK_WOOD, WEATHERED_STONE, and golden coastal sand — warm trodden loam swells,
 * compacted footpath streaks, grounded gravel clusters, and sculpted sandstone trail pebbles.
 */
function buildPathSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#99734b');
  const cSoftLit = hexToPacked('#a67f55');
  const cSoftCrest = hexToPacked('#b0895e');
  const cSoftSh = hexToPacked('#8c6742');
  const cStreakHi = hexToPacked('#b89268');
  const cStreakSh = hexToPacked('#7d5a38');
  const cPebDeep = hexToPacked('#66482b');
  const cPebShade = hexToPacked('#7a5938');
  const cPebBody = hexToPacked('#bd986e');
  const cPebHi = hexToPacked('#d9bb93');

  buf.fill(cBase);

  // 1. Broad worn footpath & compacted loam patches (organic stepped shapes, zero camo rings!)
  const earthPatches: Array<[number, number, number, number, boolean]> = [
    [8, 12, 20, 6, true],
    [54, 18, 22, 6, false],
    [96, 10, 18, 5, true],
    [26, 50, 21, 6, false],
    [72, 56, 20, 6, true],
    [108, 74, 18, 5, false],
    [16, 90, 22, 6, true],
    [64, 100, 21, 6, false],
    [42, 34, 16, 5, true],
    [90, 94, 17, 5, false]
  ];
  for (const [ex, ey, ew, eh, lit] of earthPatches) {
    const col = lit ? cSoftLit : cSoftSh;
    fillSheetRect(buf, ex + 3, ey, ew - 6, eh, col);
    fillSheetRect(buf, ex + 1, ey + 1, ew - 2, Math.max(1, eh - 2), col);
    fillSheetRect(buf, ex, ey + 2, ew, Math.max(1, eh - 4), col);
    if (lit) {
      fillSheetRect(buf, ex + 4, ey + 1, Math.max(4, ew - 10), 1, cSoftCrest);
    }
  }

  // 2. Sculpted 2-tone compacted footpath ruts & sunlit soil flecks
  const streaks: Array<[number, number, number, boolean]> = [
    [16, 16, 8, true], [44, 12, 7, false], [86, 24, 9, true],
    [22, 38, 7, false], [64, 42, 8, true], [104, 46, 7, false],
    [14, 68, 8, true], [52, 72, 9, false], [92, 78, 7, true],
    [32, 98, 8, false], [76, 108, 9, true], [112, 114, 7, false]
  ];
  for (const [sx, sy, len, bright] of streaks) {
    fillSheetRect(buf, sx, sy, len, 1, bright ? cStreakHi : cStreakSh);
    if (bright) fillSheetRect(buf, sx + 1, sy + 1, len - 2, 1, cSoftSh);
  }

  // 3. Hand-sculpted 3/4 warm trail pebbles & gravel clusters (shared top-left sun lighting!)
  const pebbles: Array<[number, number, number]> = [
    [24, 24, 3], [29, 27, 2],
    [72, 18, 3], [77, 20, 2],
    [106, 34, 3],
    [40, 56, 2], [46, 59, 3],
    [86, 62, 3],
    [18, 84, 3], [23, 86, 2],
    [64, 88, 3], [70, 91, 2],
    [102, 102, 3],
    [34, 118, 2], [96, 48, 2]
  ];
  for (const [px0, py0, pw] of pebbles) {
    fillSheetRect(buf, px0, py0 + 1, pw, 1, cPebDeep);
    fillSheetRect(buf, px0, py0, pw, 1, cPebBody);
    setSheetPx(buf, px0, py0, cPebHi);
    if (pw >= 3) setSheetPx(buf, px0 + 2, py0, cPebShade);
  }
  return buf;
}

/**
 * Hand-laid warm weathered sandstone-granite courtyard flagstones (128x128):
 * Pulls directly from Lutik's shared WEATHERED_STONE ramp (matching Watchhouse plinths,
 * street lamp bases, braziers, and boulders!) with interlocking 1- and 2-course medieval slabs
 * so wide plazas & training yards read as genuine hand-laid stonework instead of flat grey brick rows!
 */
function buildStoneSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  // Warm weathered sandstone-granite palette locked to worldPalette.WEATHERED_STONE!
  const mortar = hexToPacked('#5b5349');
  const mortarDeep = hexToPacked('#4c453c');
  const tones = [
    hexToPacked('#8c8274'),
    hexToPacked('#82796c'),
    hexToPacked('#948a7b'),
    hexToPacked('#7a7165'),
    hexToPacked('#877e71')
  ];
  const hiTone = hexToPacked('#a89e8f');
  const sideHi = hexToPacked('#9a9082');
  const shTone = hexToPacked('#6c6459');
  const wearDark = hexToPacked('#726a5f');
  const mossDeep = hexToPacked('#365c21');
  const mossLit = hexToPacked('#5e9438');

  buf.fill(mortar);

  // Subtle weathered earth variation inside mortar channels
  for (let y = 0; y < SHEET_SIZE; y += 2) {
    for (let x = 0; x < SHEET_SIZE; x += 2) {
      if ((hash2d(x, y, 509) & 3) === 0) setSheetPx(buf, x, y, mortarDeep);
    }
  }

  const paintFlagstone = (sx: number, sy: number, sw: number, sh: number, seedA: number, seedB: number) => {
    const bodyW = Math.max(5, sw - 1);
    const bodyH = Math.max(5, sh - 1);
    const tone = tones[(hash2d(seedA, seedB, 563) + seedB) % tones.length];

    // Chamfered sandstone flagstone body
    fillSheetRect(buf, sx + 1, sy, Math.max(3, bodyW - 2), bodyH, tone);
    fillSheetRect(buf, sx, sy + 1, bodyW, Math.max(3, bodyH - 2), tone);
    // Warm sunlit top-left bevel matching top-left world sunlight
    fillSheetRect(buf, sx + 1, sy, Math.max(2, bodyW - 2), 1, hiTone);
    fillSheetRect(buf, sx, sy + 1, 1, Math.max(2, bodyH - 3), sideHi);
    // Grounded lower-right stone bevel shade
    fillSheetRect(buf, sx + 1, sy + bodyH - 1, Math.max(2, bodyW - 2), 1, shTone);
    fillSheetRect(buf, sx + bodyW - 1, sy + 1, 1, Math.max(2, bodyH - 2), shTone);
    // Crisp dark corner crevice dot in mortar intersection
    setSheetPx(buf, sx + bodyW, sy + bodyH, mortarDeep);

    // Subtle pitted stone weathering or hairline crack on broad slabs
    if (bodyW >= 9 && bodyH >= 8) {
      const wearRoll = hash2d(seedA, seedB, 577) % 7;
      if (wearRoll === 0) {
        const wx = sx + 3 + (hash2d(seedA, seedB, 581) % Math.max(2, bodyW - 6));
        const wy = sy + 2 + (hash2d(seedA, seedB, 587) % Math.max(2, bodyH - 5));
        setSheetPx(buf, wx, wy, wearDark);
        setSheetPx(buf, wx + 1, wy, wearDark);
        setSheetPx(buf, wx + 1, wy + 1, sideHi);
      } else if (wearRoll === 1 && bodyW >= 12) {
        const cx = sx + 4 + (hash2d(seedA, seedB, 599) % Math.max(2, bodyW - 8));
        const cy = sy + 2;
        setSheetPx(buf, cx, cy, mortar);
        setSheetPx(buf, cx + 1, cy + 1, mortar);
        setSheetPx(buf, cx + 1, cy + 2, wearDark);
      }
    }
    // Restrained warm moss pockets tucked into occasional weathered mortar joints
    if ((hash2d(seedA, seedB, 593) % 15) === 0) {
      setSheetPx(buf, sx, sy + bodyH, mossDeep);
      setSheetPx(buf, sx + 1, sy + bodyH, mossDeep);
      setSheetPx(buf, sx + 2, sy + bodyH, mossDeep);
      setSheetPx(buf, sx + 1, sy + bodyH - 1, mossLit);
    }
  };

  // Varied course heights summing cleanly to 128px, with non-adjacent broad 2-course interlocking slabs
  // that break up horizontal brick-wall stripes without creating clustered tall-domino repeats!
  const courseHeights = [11, 9, 12, 10, 9, 11, 10, 12, 9, 11, 12, 12]; // sum = 128
  const occupied = new Uint8Array(courseHeights.length * SHEET_SIZE);
  let y0 = 0;

  for (let rowIdx = 0; rowIdx < courseHeights.length; rowIdx++) {
    const courseH = courseHeights[rowIdx];
    const xOffset = hash2d(rowIdx, 11, 523) % 15;
    let x = 0;
    let stoneIdx = 0;
    let prevWasTall = false;

    while (x < SHEET_SIZE) {
      const sx = (x + xOffset) & SHEET_MASK;
      if (occupied[rowIdx * SHEET_SIZE + sx]) {
        x++;
        prevWasTall = false;
        continue;
      }

      // Measure free horizontal run before next occupied cell or row wrap
      let maxRun = SHEET_SIZE - x;
      for (let k = 1; k < maxRun; k++) {
        if (occupied[rowIdx * SHEET_SIZE + ((sx + k) & SHEET_MASK)]) {
          maxRun = k;
          break;
        }
      }

      let sw = maxRun <= 16 ? maxRun : 9 + (hash2d(stoneIdx, rowIdx, 541) % 8); // 9..16px varied flagstones
      if (maxRun - sw > 0 && maxRun - sw < 7) {
        sw = Math.floor(maxRun / 2);
      }
      if (sw < 6) sw = maxRun;

      // Broad non-adjacent interlocking 2-course flagstones break horizontal brick seams organically
      let sh = courseH;
      const canSpanTwo =
        !prevWasTall &&
        rowIdx + 1 < courseHeights.length &&
        sw >= 12 &&
        sw <= 16 &&
        (hash2d(stoneIdx, rowIdx, 613) % 6) === 0;
      if (canSpanTwo) {
        let nextFree = true;
        for (let k = 0; k < sw; k++) {
          if (occupied[(rowIdx + 1) * SHEET_SIZE + ((sx + k) & SHEET_MASK)]) {
            nextFree = false;
            break;
          }
        }
        if (nextFree) {
          sh = courseH + courseHeights[rowIdx + 1];
          for (let k = 0; k < sw; k++) {
            occupied[(rowIdx + 1) * SHEET_SIZE + ((sx + k) & SHEET_MASK)] = 1;
          }
          prevWasTall = true;
        }
      } else {
        prevWasTall = false;
      }

      paintFlagstone(sx, y0, sw, sh, stoneIdx, rowIdx);
      x += sw;
      stoneIdx++;
    }
    y0 += courseH;
  }
  return buf;
}

/**
 * Natural rough-hewn rocky quarry bedrock & exposed granite shale (128x128):
 * Used in mountain/cliff quarries (Copper Bluff, Ironpeak, Meadows NW Quarry, Sunbrook Bluff, Frostpeak)
 * so mining outcrops read as fractured natural rock strata instead of city sidewalk bricks!
 */
function buildQuarryRockSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const cBase = hexToPacked('#787168');
  const cWarm = hexToPacked('#847b70');
  const cCrest = hexToPacked('#948a7e');
  const cShade = hexToPacked('#666058');
  const cDeep = hexToPacked('#534d47');
  const cCrack = hexToPacked('#403a35');
  const cGrit = hexToPacked('#a3988a');
  const cSlate = hexToPacked('#6f6d6c');

  buf.fill(cBase);

  // 1. Broad irregular exposed bedrock shelves & stratified granite slabs (zero brick rows!)
  const strata: Array<[number, number, number, number, number]> = [
    [6, 10, 28, 12, 1],
    [52, 6, 30, 14, -1],
    [94, 16, 26, 11, 1],
    [18, 38, 32, 13, -1],
    [68, 36, 28, 12, 1],
    [104, 52, 22, 12, -1],
    [8, 68, 28, 13, 1],
    [48, 64, 34, 14, -1],
    [90, 78, 28, 12, 1],
    [20, 98, 30, 12, -1],
    [66, 96, 32, 13, 1],
    [106, 110, 20, 10, -1],
    [34, 22, 22, 9, 0],
    [82, 54, 20, 9, 0],
    [42, 86, 22, 9, 0]
  ];
  for (const [sx, sy, sw, sh, kind] of strata) {
    const col = kind > 0 ? cWarm : kind < 0 ? cShade : cSlate;
    fillSheetRect(buf, sx + 3, sy, sw - 6, sh, col);
    fillSheetRect(buf, sx + 1, sy + 1, sw - 2, Math.max(2, sh - 2), col);
    fillSheetRect(buf, sx, sy + 2, sw, Math.max(2, sh - 4), col);
    if (kind > 0) {
      // Sunlit top-left beveled rock ridge
      fillSheetRect(buf, sx + 4, sy, Math.max(4, sw - 10), 1, cCrest);
      fillSheetRect(buf, sx + 2, sy + 1, Math.max(3, sw - 8), 1, cWarm);
      // Lower-right ledge drop shadow
      fillSheetRect(buf, sx + 3, sy + sh - 1, Math.max(4, sw - 7), 1, cDeep);
    } else if (kind < 0) {
      fillSheetRect(buf, sx + 4, sy + sh - 1, Math.max(4, sw - 9), 1, cDeep);
    }
  }

  // 2. Jagged natural rock fissures & strata cleavage cracks
  const fissures: Array<[number, number, number, number]> = [
    [14, 18, 12, 1], [62, 16, 14, -1], [102, 28, 10, 1],
    [28, 48, 15, -1], [76, 46, 11, 1], [16, 78, 13, 1],
    [56, 74, 14, -1], [98, 88, 11, 1], [32, 108, 13, -1],
    [78, 106, 12, 1]
  ];
  for (const [fx, fy, len, slope] of fissures) {
    let cy = fy;
    for (let k = 0; k < len; k++) {
      if (k > 0 && k % 4 === 0) cy += slope;
      setSheetPx(buf, fx + k, cy, cCrack);
      if ((k & 1) === 0) setSheetPx(buf, fx + k, cy - 1, cCrest);
      else setSheetPx(buf, fx + k, cy + 1, cDeep);
    }
  }

  // 3. Loose quarried gravel chips & mineral-flecked rock scree
  for (let i = 0; i < 34; i++) {
    const gx = hash2d(i, 19, 751) & SHEET_MASK;
    const gy = hash2d(i, 29, 769) & SHEET_MASK;
    const w = (i % 3 === 0) ? 3 : 2;
    fillSheetRect(buf, gx, gy + 1, w, 1, cDeep);
    fillSheetRect(buf, gx, gy, w, 1, i % 4 === 0 ? cGrit : cWarm);
    setSheetPx(buf, gx, gy, cCrest);
  }
  return buf;
}

/**
 * Weathered ancient temple & moss-creviced ruin stonework (128x128):
 * Used in ancient overgrown ruins (Starfall Ruin Glade, Briarwood Troll Stronghold,
 * Blightwood Sanctum, Starlight Cove, Ashen Ruins/Citadel, Sunscorched Oasis) so ruins
 * feel genuinely ancient, cracked, and reclaimed by time rather than fresh city sidewalks!
 */
function buildRuinStoneSheet(): Uint32Array {
  const buf = new Uint32Array(SHEET_SIZE * SHEET_SIZE);
  const mortar = hexToPacked('#46413b');
  const mortarDeep = hexToPacked('#35312c');
  const tones = [
    hexToPacked('#7e776c'),
    hexToPacked('#746e64'),
    hexToPacked('#867f73'),
    hexToPacked('#6c665d'),
    hexToPacked('#787268')
  ];
  const hiTone = hexToPacked('#999184');
  const shTone = hexToPacked('#5c564e');
  const mossDeep = hexToPacked('#2e521c');
  const mossMid = hexToPacked('#477829');
  const mossLit = hexToPacked('#6aa140');

  buf.fill(mortar);
  for (let y = 0; y < SHEET_SIZE; y += 2) {
    for (let x = 0; x < SHEET_SIZE; x += 2) {
      if ((hash2d(x, y, 811) & 1) === 0) setSheetPx(buf, x, y, mortarDeep);
    }
  }

  // Larger, more weathered ancient temple slabs (16px courses) with chipped corners, cracks & moss seams
  const courseHeights = [16, 15, 17, 16, 16, 15, 17, 16]; // sum = 128
  let y0 = 0;
  for (let rowIdx = 0; rowIdx < courseHeights.length; rowIdx++) {
    const ch = courseHeights[rowIdx];
    const xOff = hash2d(rowIdx, 7, 823) % 19;
    let x = 0;
    let idx = 0;
    while (x < SHEET_SIZE) {
      const rem = SHEET_SIZE - x;
      let sw = rem <= 22 ? rem : 14 + (hash2d(idx, rowIdx, 839) % 10); // 14..23px broad ancient slabs
      if (rem - sw > 0 && rem - sw < 11) sw = Math.floor(rem / 2);
      const sx = (x + xOff) & SHEET_MASK;
      const bw = Math.max(8, sw - 2);
      const bh = Math.max(8, ch - 2);
      const tone = tones[hash2d(idx, rowIdx, 853) % tones.length];

      // Chipped irregular ancient slab body
      fillSheetRect(buf, sx + 2, syClamp(y0), Math.max(4, bw - 4), bh, tone);
      fillSheetRect(buf, sx + 1, syClamp(y0 + 1), Math.max(6, bw - 2), Math.max(4, bh - 2), tone);
      fillSheetRect(buf, sx, syClamp(y0 + 2), bw, Math.max(4, bh - 4), tone);
      // Weathered top-left sun rim & deep shadow base
      fillSheetRect(buf, sx + 2, syClamp(y0), Math.max(3, bw - 5), 1, hiTone);
      fillSheetRect(buf, sx + 1, syClamp(y0 + bh - 1), Math.max(4, bw - 3), 1, shTone);
      fillSheetRect(buf, sx + bw - 1, syClamp(y0 + 2), 1, Math.max(3, bh - 4), shTone);

      // Frequent weathered diagonal cracks across ancient slabs
      const crackRoll = hash2d(idx, rowIdx, 863) % 3;
      if (crackRoll === 0 && bw >= 11) {
        const cx = sx + 3 + (hash2d(idx, rowIdx, 877) % Math.max(2, bw - 6));
        const cy = y0 + 2;
        for (let k = 0; k < Math.min(6, bh - 3); k++) {
          setSheetPx(buf, cx + (k >> 1), cy + k, mortarDeep);
          if (k % 2 === 1) setSheetPx(buf, cx + (k >> 1) + 1, cy + k, shTone);
        }
      }
      // Rich mossy joints reclaiming ancient seams
      const mossRoll = hash2d(idx, rowIdx, 887) % 4;
      if (mossRoll <= 1) {
        const mx = sx + 1 + (hash2d(idx, rowIdx, 907) % Math.max(2, bw - 4));
        const my = y0 + bh;
        setSheetPx(buf, mx, my, mossDeep);
        setSheetPx(buf, mx + 1, my, mossMid);
        setSheetPx(buf, mx + 2, my, mossDeep);
        setSheetPx(buf, mx + 1, my - 1, mossLit);
        if (mossRoll === 0) {
          setSheetPx(buf, mx + 3, my, mossMid);
          setSheetPx(buf, mx + 2, my - 1, mossMid);
        }
      }
      x += sw;
      idx++;
    }
    y0 += ch;
  }
  return buf;
}

function syClamp(y: number): number {
  return y & SHEET_MASK;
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
      stoneQuarry: buildQuarryRockSheet(),
      stoneRuin: buildRuinStoneSheet(),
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

export interface BuildingFootprintRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Resolves the underlying organic ground tile for every cell inside a zone's building footprints
 * from the actual surrounding ground outside each building, so houses seated on brick/stone plazas,
 * dirt roads, or sandy beaches never bleed phantom green meadow grass past their side walls or plinths.
 */
export function buildBuildingFootprintGroundMap(
  tiles: TileType[][],
  width: number,
  height: number,
  buildings: readonly BuildingFootprintRect[],
  isValenhold: boolean,
  buildingApronSet: ReadonlySet<string>
): Map<string, TileType> {
  const result = new Map<string, TileType>();
  if (buildings.length === 0) return result;

  const allBuildingCells = new Set<string>();
  for (const b of buildings) {
    for (let bx = b.x; bx < b.x + b.w; bx++) {
      for (let by = b.y; by < b.y + b.h; by++) {
        allBuildingCells.add(`${bx},${by}`);
      }
    }
  }

  const exteriorGroundAt = (gx: number, gy: number): TileType | null => {
    if (gy < 0 || gy >= height || gx < 0 || gx >= width) return null;
    const key = `${gx},${gy}`;
    if (allBuildingCells.has(key)) return null;
    const raw = tiles[gy][gx];
    if (buildingApronSet.has(key) && raw === 'grass') {
      return isValenhold ? 'stone' : 'path';
    }
    if (raw === 'wall' || raw === 'cliff' || raw === 'water' || raw === 'bridge') return null;
    if (raw === 'tree') return 'grass';
    if (raw === 'fountain') return 'stone';
    return raw;
  };

  for (const b of buildings) {
    let hasPerimeterStone = false;
    for (let bx = b.x; bx < b.x + b.w && !hasPerimeterStone; bx++) {
      if (exteriorGroundAt(bx, b.y - 1) === 'stone' || exteriorGroundAt(bx, b.y + b.h) === 'stone') {
        hasPerimeterStone = true;
      }
    }
    for (let by = b.y; by < b.y + b.h && !hasPerimeterStone; by++) {
      if (exteriorGroundAt(b.x - 1, by) === 'stone' || exteriorGroundAt(b.x + b.w, by) === 'stone') {
        hasPerimeterStone = true;
      }
    }

    for (let bx = b.x; bx < b.x + b.w; bx++) {
      for (let by = b.y; by < b.y + b.h; by++) {
        const south = by === b.y + b.h - 1 ? exteriorGroundAt(bx, by + 1) : null;
        const west = bx === b.x ? exteriorGroundAt(bx - 1, by) : null;
        const east = bx === b.x + b.w - 1 ? exteriorGroundAt(bx + 1, by) : null;
        const north = by === b.y ? exteriorGroundAt(bx, by - 1) : null;
        const edges = [south, west, east, north].filter((t): t is TileType => t !== null);

        let ground: TileType;
        if (edges.includes('stone')) {
          ground = 'stone';
        } else {
          const nonGrass = edges.find((t) => t !== 'grass');
          if (nonGrass) {
            ground = nonGrass;
          } else if (edges.length > 0) {
            ground = edges[0];
          } else {
            ground = hasPerimeterStone ? 'stone' : 'grass';
          }
        }
        result.set(`${bx},${by}`, ground);
      }
    }
  }

  return result;
}

export interface OrganicTerrainBakeInput {
  width: number;
  height: number;
  isValenhold: boolean;
  isCaldera: boolean;
  stoneStyle?: OrganicStoneStyle;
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
  const { width, height, isValenhold, isCaldera, stoneStyle = 'civic', effectiveGroundAt } = input;
  const imgW = width * TILE_PX;
  const imgH = height * TILE_PX;
  const imgData = ctx.createImageData(imgW, imgH);
  const pixels = new Uint32Array(imgData.data.buffer);
  const sheets = getBiomeSheets();
  const activeStoneSheet =
    stoneStyle === 'quarry' ? sheets.stoneQuarry : stoneStyle === 'ruin' ? sheets.stoneRuin : sheets.stone;
  const sheetByBiome: Uint32Array[] = [
    sheets.grass,
    sheets.sand,
    sheets.path,
    activeStoneSheet,
    sheets.sand,
    sheets.snow,
    sheets.ice
  ];

  const biomeGrid = new Uint8Array(width * height);
  const waterfallCliffGrid = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const rowOff = y * width;
    for (let x = 0; x < width; x++) {
      const ground = effectiveGroundAt(x, y);
      biomeGrid[rowOff + x] = tileToOrganicBiome(ground);
      if (ground === 'cliff' && y + 1 < height && effectiveGroundAt(x, y + 1) === 'water') {
        waterfallCliffGrid[rowOff + x] = 1;
      }
    }
  }

  const sampleGridForTile = (gx: number, gy: number, renderTy: number): number => {
    const cx = gx < 0 ? 0 : gx >= width ? width - 1 : gx;
    const cy = gy < 0 ? 0 : gy >= height ? height - 1 : gy;
    const idx = cy * width + cx;
    // Cliffs dropping directly into water form vertical plunge walls rather than grassy shorelines:
    // while baking tiles south of the cliff (`renderTy > cy`), sample the waterfall cliff as water
    // so open plunge water meets the cliff base cleanly without leaving dry grass under the cascade.
    if (renderTy > cy && waterfallCliffGrid[idx] === 1) {
      return B_WATER;
    }
    return biomeGrid[idx];
  };

  // Pre-packed crisp directional 16-bit ledge & coastal depth-shelf colors aligned with worldPalette!
  const colShallowSand = isCaldera ? packRgba(234, 88, 12, 122) : packRgba(78, 194, 224, 118);
  const colShallowBank = isCaldera ? packRgba(194, 65, 12, 110) : packRgba(52, 162, 194, 102);
  const colShallowStone = isCaldera ? packRgba(180, 56, 14, 102) : packRgba(50, 148, 182, 96);
  const colMidDepthSand = isCaldera ? packRgba(194, 65, 12, 68) : packRgba(44, 152, 192, 62);
  const colMidDepthBank = isCaldera ? packRgba(154, 48, 12, 60) : packRgba(34, 126, 166, 56);
  const colMidDepthStone = isCaldera ? packRgba(140, 42, 14, 56) : packRgba(34, 118, 158, 52);
  const colFoamCrest = isCaldera ? hexToPacked('#fef08a') : hexToPacked('#effcff');
  const colFoamBand = isCaldera ? hexToPacked('#fb923c') : hexToPacked('#94def2');
  const colFoamBank = isCaldera ? hexToPacked('#ea580c') : hexToPacked('#78cce4');

  const colWetSandOuter = hexToPacked('#bf9c63');
  const colWetSandInner = hexToPacked('#a37f4b');
  const colBankEarth = isCaldera ? hexToPacked('#3b2c26') : hexToPacked('#78583a');
  const colBankLip = isCaldera ? hexToPacked('#241a17') : hexToPacked('#523a24');
  const colDampStone = isCaldera ? hexToPacked('#38302c') : hexToPacked('#5c544b');

  // Crisp directional 16-bit turf ledges (sunlit top-left brow vs grounded deep overhanging lip!)
  const colGrassSunRim = hexToPacked('#6ea641');
  const colGrassLip = hexToPacked('#365e20');
  const colGrassDeepLip = hexToPacked('#284717');
  const colGrassSandSage = hexToPacked('#738f44');

  // Grounded cast shadows & warm verge tones on lower biomes (sand / path / stone)
  const colSandShadow = hexToPacked('#ad8c57');
  const colSandSoftVerge = hexToPacked('#c4a36c');
  const colPathShadow = hexToPacked('#735232');
  const colPathSoftVerge = hexToPacked('#8a6642');
  const colSandPathWarm = hexToPacked('#c4a36d');
  const colSandPathMid = hexToPacked('#b08c59');

  // Fitted weathered sandstone plaza curb tones (matching worldPalette.WEATHERED_STONE!)
  const colStoneCurbLit = hexToPacked('#aba192');
  const colStoneCurbMid = hexToPacked('#756d63');
  const colStoneCurbDark = hexToPacked('#4f4840');
  const colStoneMossCrease = hexToPacked('#33571e');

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
          if (sampleGridForTile(nx, ny, ty) !== centerBiome) {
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
          const nb = sampleGridForTile(nx, ny, ty);
          if (nb === B_WATER) hasWater = true;
          else if (nb === B_STONE) hasStone = true;
        }
      }
      // Smooth painterly domain-warp amplitudes: crisp masonry curbs for civic stone towns/quays,
      // organic broken rock contours for wilderness quarries & overgrown ancient ruins!
      const warpAmp = hasWater
        ? hasStone && stoneStyle === 'civic'
          ? 0.08
          : 0.28
        : hasStone
          ? isValenhold
            ? 0.08
            : stoneStyle === 'civic'
              ? 0.11
              : 0.30
          : 0.42;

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

          const b00 = sampleGridForTile(x0, y0, ty);
          const b10 = sampleGridForTile(x0 + 1, y0, ty);
          const b01 = sampleGridForTile(x0, y0 + 1, ty);
          const b11 = sampleGridForTile(x0 + 1, y0 + 1, ty);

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
            if (adjWater > 0.675) {
              pixels[dstRow + lx] = 0;
              continue;
            }
            if (adjWater > 0.568) {
              pixels[dstRow + lx] =
                landBiome === B_SAND
                  ? colMidDepthSand
                  : landBiome === B_STONE
                    ? colMidDepthStone
                    : colMidDepthBank;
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
