import type { TileType } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';
import { MOSS_GREEN, OAK_WOOD, WEATHERED_STONE, WORLD_INK, WROUGHT_IRON } from './worldPalette';

/** Shared warm espresso-charcoal ink matching Heroes, NPCs, Cottages, and Fences. */
const WORLD_OUTLINE = WORLD_INK.primary;

export interface EdgeOverlaySet {
  n: HTMLCanvasElement;
  s: HTMLCanvasElement;
  e: HTMLCanvasElement;
  w: HTMLCanvasElement;
  nw: HTMLCanvasElement;
  ne: HTMLCanvasElement;
  sw: HTMLCanvasElement;
  se: HTMLCanvasElement;
  /** Concave inner-corner fillets drawn when two adjacent cardinal edges meet (rounds 90° boxes into organic curves!) */
  inNW: HTMLCanvasElement;
  inNE: HTMLCanvasElement;
  inSW: HTMLCanvasElement;
  inSE: HTMLCanvasElement;
}

export interface TileAtlas {
  variants: Map<TileType, HTMLCanvasElement[]>;
  cliffWest: HTMLCanvasElement[];
  cliffEast: HTMLCanvasElement[];
  waterFrames: HTMLCanvasElement[];
  fountainFrames: HTMLCanvasElement[];
  treeCanopies: HTMLCanvasElement[]; // 44x56 towering sculpted trees drawn over grass!
  grassOverDirt: EdgeOverlaySet;
  grassOverStone: EdgeOverlaySet;
  grassOverSand: EdgeOverlaySet;
  dirtOverStone: EdgeOverlaySet;
  dirtOverSand: EdgeOverlaySet;
  sandOverDirt: EdgeOverlaySet;
  sandOverStone: EdgeOverlaySet;
  sandOverWater: EdgeOverlaySet;
  stoneOverWater: EdgeOverlaySet;
  bankOverWater: EdgeOverlaySet;
  snowOverGrass: EdgeOverlaySet;
  snowOverDirt: EdgeOverlaySet;
  snowOverStone: EdgeOverlaySet;
  snowOverIce: EdgeOverlaySet;
}

/** Delicate 1px meadow grass wisp (2- or 3-blade) grounded cleanly on calm turf. */
function drawGrassTuft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bright = false,
  compact = false
): void {
  const rootCol = '#3b6322';
  const midCol = bright ? '#679c3b' : '#5b8f34';
  const tipCol = bright ? '#82b84c' : '#6ea33f';
  if (compact) {
    px(ctx, x, y + 2, rootCol, 2, 1);
    px(ctx, x, y + 1, midCol, 1, 1);
    px(ctx, x - 1, y, tipCol, 1, 1);
    px(ctx, x + 1, y + 1, midCol, 1, 1);
    px(ctx, x + 2, y, tipCol, 1, 1);
    return;
  }
  px(ctx, x, y + 2, rootCol, 3, 1);
  px(ctx, x - 1, y + 1, '#447027', 1, 1);
  px(ctx, x, y + 1, midCol, 1, 1);
  px(ctx, x + 1, y + 1, tipCol, 1, 1);
  px(ctx, x + 2, y + 1, midCol, 1, 1);
  px(ctx, x, y, tipCol, 1, 1);
  px(ctx, x + 2, y, bright ? '#7cb347' : '#679c3a', 1, 1);
}

/** Subtle tiny ground clover/buttercup blossom embedded in rare grass tiles. */
function drawMeadowAccentBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  petal: string,
  highlight: string
): void {
  px(ctx, x, y + 2, '#34591d', 4, 1);
  px(ctx, x + 1, y + 1, '#487529', 2, 1);
  px(ctx, x, y + 1, petal, 2, 1);
  px(ctx, x + 1, y, highlight, 1, 1);
  px(ctx, x + 3, y + 1, petal, 1, 1);
}

function buildGrassVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  // Calm, cohesive storybook meadow turf — subtle low-contrast painterly swells so 32px seams disappear
  const swells: Array<Array<[number, number, number, number, string]>> = [
    [
      [11, 12, 9, 6, '#578635'],
      [23, 22, 7, 5, '#4c782d']
    ],
    [
      [20, 11, 8, 5, '#578635'],
      [10, 22, 8, 5, '#4c782d']
    ],
    [
      [13, 20, 9, 5, '#568535'],
      [22, 10, 7, 5, '#4c782d']
    ],
    [
      [18, 17, 9, 6, '#578635'],
      [9, 10, 7, 4, '#4c782d']
    ],
    [
      [15, 13, 9, 5, '#568535'],
      [22, 23, 6, 4, '#4c782d']
    ],
    [
      [11, 15, 8, 5, '#578635'],
      [21, 18, 7, 5, '#4d792e']
    ]
  ];

  // Asymmetric, restrained tuft distribution so large fields feel natural instead of polka-dotted
  const tuftLayouts: Array<Array<[number, number, boolean, boolean]>> = [
    [
      [7, 9, true, false],
      [22, 21, false, true]
    ],
    [[18, 12, false, true]],
    [
      [6, 22, true, true],
      [21, 9, false, false]
    ],
    [[12, 16, false, true]],
    [
      [8, 11, true, true],
      [23, 23, false, true]
    ],
    [[21, 10, true, true]]
  ];

  for (let v = 0; v < 6; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Calm sunlit RPG meadow base harmonized with warm earth paths & coastal sand
        px(ctx, 0, 0, '#528032', 32, 32);

        // Soft organic sunlight & shade contours (kept gently low-contrast for seamless tiling)
        for (const [cx, cy, rx, ry, col] of swells[v]) {
          fillPixelEllipse(ctx, cx, cy, rx, ry, col);
        }

        // Restrained 1px organic blade flecks for subtle tactile grain (never blocky noise)
        for (let i = 0; i < 7; i++) {
          const gx = 2 + (hash2d(i, v, 131) % 28);
          const gy = 2 + (hash2d(i, v, 173) % 28);
          px(ctx, gx, gy, i % 2 === 0 ? '#5c8d39' : '#47722a', 1, 1);
        }

        // Hand-placed delicate 1px grass wisps
        for (const [tx, ty, bright, compact] of tuftLayouts[v]) {
          drawGrassTuft(ctx, tx, ty, bright, compact);
        }

        // Rare tiny meadow clover / buttercup accents on 2 of 6 tiles
        if (v === 5) {
          drawMeadowAccentBlossom(ctx, 13, 23, '#e8b443', '#fff2a6');
        } else if (v === 2) {
          px(ctx, 24, 24, '#406b24', 3, 2);
          px(ctx, 25, 24, '#e9f2d0', 1, 1);
        }
      })
    );
  }
  return variants;
}

function buildDirtVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  // Warm sun-baked country-lane sandy loam — naturally bridges golden coastal sand, stone plazas, and meadow grass
  const earthContours: Array<Array<[number, number, number, number, string]>> = [
    [
      [11, 11, 9, 5, '#a47d54'],
      [22, 22, 8, 5, '#916c46']
    ],
    [
      [20, 10, 9, 5, '#a47d54'],
      [10, 21, 8, 5, '#916c46']
    ],
    [
      [13, 19, 9, 5, '#a37c53'],
      [21, 11, 8, 4, '#916c46']
    ],
    [
      [17, 13, 9, 5, '#a47d54'],
      [11, 24, 7, 4, '#916c46']
    ],
    [
      [14, 15, 8, 5, '#a37c53'],
      [23, 19, 7, 4, '#926d47']
    ],
    [
      [19, 20, 9, 5, '#a47d54'],
      [9, 12, 7, 4, '#916c46']
    ]
  ];

  // Restrained, irregular trail pebbles (never stamped in a repeating grid)
  const pebbleLayouts: Array<Array<[number, number, number]>> = [
    [
      [8, 14, 3],
      [22, 8, 2]
    ],
    [[23, 20, 2]],
    [
      [10, 23, 3],
      [21, 13, 2]
    ],
    [[15, 18, 2]],
    [
      [7, 9, 2],
      [24, 24, 3]
    ],
    [[19, 10, 2]]
  ];

  for (let v = 0; v < 6; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Sun-warmed packed loam harmonized with golden sand & warm sandstone
        px(ctx, 0, 0, '#9b754c', 32, 32);

        // Soft low-contrast earth swells (zero 2x2 static)
        for (const [cx, cy, rx, ry, col] of earthContours[v]) {
          fillPixelEllipse(ctx, cx, cy, rx, ry, col);
        }

        // Delicate sunlit packed-soil grains & tiny trail specks
        for (let i = 0; i < 6; i++) {
          const sx = 2 + (hash2d(i, v, 263) % 27);
          const sy = 2 + (hash2d(i, v, 293) % 28);
          px(ctx, sx, sy, i % 3 === 0 ? '#b38c62' : '#896540', i % 2 === 0 ? 2 : 1, 1);
        }

        // Crisp 1px hand-sculpted warm trail pebbles
        for (const [px0, py0, pw] of pebbleLayouts[v]) {
          px(ctx, px0, py0 + 2, '#735334', pw, 1);
          px(ctx, px0, py0, '#b58f67', pw, 2);
          px(ctx, px0, py0, '#cfb089', Math.max(1, pw - 1), 1);
        }
      })
    );
  }
  return variants;
}

function buildStoneVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];

  // 4 genuinely distinct interlocking warm sandstone-slate flagstone layouts
  // All outer seams respect tile edges so adjacent tiles flow naturally without repetitive stripes!
  const layouts: Array<Array<[number, number, number, number, number]>> = [
    // Variant 0: Classic staggered medieval ashlar flagstones
    [
      [1, 1, 14, 10, 0],
      [16, 1, 15, 10, 1],
      [1, 12, 9, 9, 2],
      [11, 12, 13, 9, 0],
      [25, 12, 6, 9, 3],
      [1, 22, 16, 9, 1],
      [18, 22, 13, 9, 2]
    ],
    // Variant 1: Broad courtyard slab flanked by smaller weathered cobbles
    [
      [1, 1, 18, 12, 0],
      [20, 1, 11, 6, 2],
      [20, 8, 11, 11, 1],
      [1, 14, 10, 8, 3],
      [12, 14, 7, 8, 2],
      [1, 23, 14, 8, 1],
      [16, 20, 15, 11, 0]
    ],
    // Variant 2: Offset tavern-square pavers with narrow keystones
    [
      [1, 1, 11, 9, 1],
      [13, 1, 11, 9, 0],
      [25, 1, 6, 9, 2],
      [1, 11, 16, 10, 2],
      [18, 11, 13, 10, 3],
      [1, 22, 10, 9, 0],
      [12, 22, 19, 9, 1]
    ],
    // Variant 3: Wide plaza flagstone + stepped corner stones
    [
      [1, 1, 13, 11, 2],
      [15, 1, 16, 8, 0],
      [15, 10, 9, 11, 1],
      [25, 10, 6, 11, 3],
      [1, 13, 13, 8, 0],
      [1, 22, 18, 9, 1],
      [20, 22, 11, 9, 2]
    ]
  ];

  // Warm sun-weathered sandstone-cobble palette harmonizing with timber walls, loam paths & coastal grass
  const stoneTones = ['#857c6f', '#7d7468', '#8e8577', '#756d61'];

  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm recessed sandstone-earth mortar matching cottage foundations
        px(ctx, 0, 0, '#575046', 32, 32);

        const stones = layouts[v];
        for (let i = 0; i < stones.length; i++) {
          const [sx, sy, sw, sh, toneIdx] = stones[i];
          const fill = stoneTones[(toneIdx + v) % stoneTones.length];

          // Chamfered flagstone body
          px(ctx, sx + 1, sy, fill, sw - 2, sh);
          px(ctx, sx, sy + 1, fill, sw, sh - 2);

          // Soft warm sunlit top-left bevel
          px(ctx, sx + 1, sy, '#a1988a', Math.max(1, sw - 3), 1);
          px(ctx, sx, sy + 1, '#948b7e', 1, Math.max(1, sh - 3));

          // Grounded warm lower-right edge shade
          px(ctx, sx + 1, sy + sh - 1, '#665e53', Math.max(1, sw - 2), 1);
          px(ctx, sx + sw - 1, sy + 1, '#665e53', 1, Math.max(1, sh - 2));

          // Occasional subtle 1px wear speck or pitted chip on broad flagstones
          if (sw >= 12 && sh >= 8 && (i + v) % 3 === 0) {
            const wx = sx + 3 + (hash2d(i, v, 431) % Math.max(2, sw - 6));
            const wy = sy + 2 + (hash2d(i, v, 463) % Math.max(2, sh - 4));
            px(ctx, wx, wy, '#70685d', 2, 1);
            px(ctx, wx, wy + 1, '#968d80', 1, 1);
          }
        }

        // Subtle weathering hairline crack on variant 2
        if (v === 2) {
          px(ctx, 7, 14, '#5e564c', 2, 1);
          px(ctx, 9, 15, '#5e564c', 1, 2);
          px(ctx, 10, 17, '#5e564c', 2, 1);
        }

        // Restrained mortar moss sprigs tucked into seams on variants 1 & 3
        if (v === 1) {
          px(ctx, 19, 13, '#4b752c', 2, 2);
          px(ctx, 19, 13, '#6ea140', 1, 1);
          px(ctx, 11, 22, '#436927', 2, 1);
        } else if (v === 3) {
          px(ctx, 14, 9, '#4b752c', 2, 2);
          px(ctx, 15, 9, '#6ea140', 1, 1);
          px(ctx, 19, 21, '#436927', 2, 1);
        }
      })
    );
  }
  return variants;
}

function buildWaterFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 6; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        // Serene, luminous coastal cerulean water with gentle drifting current swells (seamless 32x32)
        px(ctx, 0, 0, '#296d98', 32, 32);

        const wrapPx = (x: number, y: number, col: string, w: number, h = 1) => {
          const wx = ((x % 32) + 32) % 32;
          const wy = ((y % 32) + 32) % 32;
          if (wx + w <= 32) {
            px(ctx, wx, wy, col, w, h);
          } else {
            const first = 32 - wx;
            px(ctx, wx, wy, col, first, h);
            px(ctx, 0, wy, col, w - first, h);
          }
        };

        const drift = Math.round((f / 6) * 32);
        const bob = f === 1 || f === 2 ? 1 : f === 4 || f === 5 ? -1 : 0;

        // Soft undulating current bands (sub-surface depth swells)
        wrapPx(2 + drift, 4, '#2f78a6', 12, 2);
        wrapPx(18 + drift, 12, '#24628a', 13, 2);
        wrapPx(8 + drift, 20, '#307ba8', 11, 2);
        wrapPx(22 + drift, 28, '#235e85', 12, 2);

        // Subtle curved sunlit caustic weave lines
        wrapPx(5 + drift, 6, '#3989b8', 6, 1);
        wrapPx(10 + drift, 7, '#3989b8', 4, 1);
        wrapPx(20 + drift, 22, '#3989b8', 5, 1);
        wrapPx(24 + drift, 23, '#3989b8', 4, 1);

        // Two graceful curved 16-bit sunlit wave wisps gliding across the 6-frame loop
        const rx1 = 3 + drift;
        const ry1 = 9 + (bob > 0 ? 1 : 0);
        wrapPx(rx1, ry1, '#68b9e0', 7, 1);
        wrapPx(rx1 + 1, ry1 - 1, '#58abd4', 3, 1);
        wrapPx(rx1 + 2, ry1, '#bceeff', 3, 1);
        if (f === 1 || f === 4) {
          wrapPx(rx1 + 3, ry1, '#eefbff', 1, 1);
        }

        const rx2 = 18 + drift;
        const ry2 = 24 - (bob > 0 ? 1 : 0);
        wrapPx(rx2, ry2, '#5caad1', 6, 1);
        wrapPx(rx2 + 2, ry2 + 1, '#4d9bc4', 3, 1);
        wrapPx(rx2 + 1, ry2, '#a8e3fa', 2, 1);
        if (f === 2 || f === 5) {
          wrapPx(rx2 + 2, ry2, '#e6f9ff', 1, 1);
        }
      })
    );
  }
  return frames;
}

function buildBridgeVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 2; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm weathered oak timber deck planks (shared OAK_WOOD & WROUGHT_IRON matching barrels, fences & Watchhouse!)
        px(ctx, 0, 0, OAK_WOOD.dark, 32, 32);
        for (let x = 0; x < 32; x += 6) {
          const w = Math.min(5, 32 - x);
          const tone = (Math.floor(x / 6) + v) % 3;
          const fill = tone === 0 ? OAK_WOOD.mid : tone === 1 ? '#784821' : OAK_WOOD.lit;
          px(ctx, x, 0, fill, w, 32);
          // Warm sunlit plank bevel & subtle weathered wood grain
          px(ctx, x, 0, OAK_WOOD.hi, 1, 32);
          px(ctx, x + w - 1, 0, OAK_WOOD.dark, 1, 32);
          const knotY = ((x * 7 + v * 11) % 20) + 4;
          px(ctx, x + 2, knotY, OAK_WOOD.deep, 1, 5);
          // Forged iron deck nails near cross-stringers
          px(ctx, x + 1, 4, WROUGHT_IRON.deep, 1, 1);
          px(ctx, x + 3, 4, WROUGHT_IRON.lit, 1, 1);
          px(ctx, x + 1, 27, WROUGHT_IRON.deep, 1, 1);
          px(ctx, x + 3, 27, WROUGHT_IRON.lit, 1, 1);
        }
        // Subtle recessed timber cross-beam shadow bands
        px(ctx, 0, 2, 'rgba(38, 22, 10, 0.28)', 32, 1);
        px(ctx, 0, 29, 'rgba(38, 22, 10, 0.28)', 32, 1);
        // Grounded left & right plank curb bevel
        px(ctx, 0, 0, OAK_WOOD.deep, 1, 32);
        px(ctx, 31, 0, OAK_WOOD.deep, 1, 32);
      })
    );
  }
  return variants;
}

function buildFountainFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 2; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        // Soft grounded shadow onto courtyard flagstones
        fillPixelEllipse(ctx, 16, 19, 14, 11, 'rgba(28,20,15,0.42)');
        // Warm ink rim & carved WEATHERED_STONE basin matching plaza pavers
        fillPixelEllipse(ctx, 16, 17, 14, 11, WORLD_OUTLINE);
        fillPixelEllipse(ctx, 16, 17, 13, 10, WEATHERED_STONE.lit);
        fillPixelEllipse(ctx, 16, 18, 12, 9, WEATHERED_STONE.mid);
        fillPixelEllipse(ctx, 15, 16, 12, 9, WEATHERED_STONE.hi);
        // Crystal sanctuary pool
        fillPixelEllipse(ctx, 16, 17, 10, 7, '#266d9e');
        fillPixelEllipse(ctx, 16, 16, 9, 6, '#3b90c7');
        // Animated water rings
        fillPixelEllipse(ctx, 16, 16, f === 0 ? 6 : 7, f === 0 ? 4 : 5, '#68c2f0');
        fillPixelEllipse(ctx, 16, 16, f === 0 ? 4 : 5, f === 0 ? 2 : 3, '#3b90c7');
        // Carved center pedestal with dark outline trim
        px(ctx, 12, 13, WORLD_OUTLINE, 8, 7);
        px(ctx, 13, 13, WEATHERED_STONE.mid, 6, 6);
        px(ctx, 14, 12, WEATHERED_STONE.hi, 4, 4);
        // Animated sparkling water plume
        const plumeY = f === 0 ? 6 : 5;
        px(ctx, 15, plumeY, '#8de4ff', 2, 8);
        px(ctx, 15, plumeY, '#eefcff', 1, 5);
        px(ctx, 12, plumeY + 2, '#9ce8ff', 2, 2);
        px(ctx, 18, plumeY + 2, '#9ce8ff', 2, 2);
        px(ctx, f === 0 ? 11 : 10, 12, '#ddf8ff', 1, 1);
        px(ctx, f === 0 ? 20 : 21, 11, '#ddf8ff', 1, 1);
      })
    );
  }
  return frames;
}

function buildDungeonWallVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 3; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 0, 0, WORLD_OUTLINE, 32, 32);
        // Top cap stone face (2.5D depth)
        px(ctx, 1, 1, '#5d554d', 30, 11);
        px(ctx, 1, 1, '#7a7066', 30, 2);
        px(ctx, 1, 11, '#3d3732', 30, 1);
        px(ctx, 15, 1, '#2b2521', 1, 11);
        // Chiseled front dungeon masonry blocks
        const blocks: Array<[number, number, number, number]> = [
          [1, 13, 14, 8],
          [16, 13, 15, 8],
          [1, 22, 8, 9],
          [10, 22, 13, 9],
          [24, 22, 7, 9]
        ];
        for (let i = 0; i < blocks.length; i++) {
          const [bx, by, bw, bh] = blocks[i];
          const shade = (i + v) % 2 === 0 ? '#48413b' : '#3f3934';
          px(ctx, bx, by, shade, bw, bh);
          px(ctx, bx, by, '#625a52', bw, 1);
          px(ctx, bx, by + bh - 1, '#2b2521', bw, 1);
        }
        if (v === 1) {
          px(ctx, 19, 15, WORLD_OUTLINE, 1, 4);
          px(ctx, 20, 18, WORLD_OUTLINE, 2, 1);
        } else if (v === 2) {
          px(ctx, 4, 12, MOSS_GREEN.dark, 4, 2);
          px(ctx, 5, 11, MOSS_GREEN.mid, 2, 1);
        }
      })
    );
  }
  return variants;
}

function buildCliffVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Deep earthy shadow crevices behind sculpted WEATHERED_STONE strata
        px(ctx, 0, 0, WEATHERED_STONE.deep, 32, 32);
        // Lush highland grassy plateau rim capping the cliff top (harmonized with organicTerrain grass!)
        px(ctx, 0, 0, '#4d7d30', 32, 9);
        px(ctx, 0, 0, '#6aa33e', 32, 3);
        px(ctx, 0, 7, '#2f541d', 32, 2);
        // Organic hanging mossy turf tongues draping over rock brow
        const overhangs = v % 2 === 0 ? [1, 8, 16, 24] : [3, 11, 19, 26];
        for (const ox of overhangs) {
          px(ctx, ox, 8, '#4d7d30', 5, 3);
          px(ctx, ox + 1, 11, '#2b4d19', 3, 2);
        }
        // Multi-tiered stratified sandstone-granite cliff face matching WEATHERED_STONE boulders & pavers!
        const ledges: Array<[number, number, number, number, string, string, string]> = [
          [1, 11, 14, 9, '#857b6e', WEATHERED_STONE.lit, WEATHERED_STONE.dark],
          [16, 11, 15, 10, WEATHERED_STONE.mid, '#948b7e', '#474139'],
          [1, 21, 10, 9, '#696157', '#877d70', WEATHERED_STONE.deep],
          [12, 22, 12, 8, '#7d7468', WEATHERED_STONE.lit, '#4a433b'],
          [25, 22, 6, 8, '#5e574e', '#7d7468', WEATHERED_STONE.deep]
        ];
        for (const [bx, by, bw, bh, body, hi, sh] of ledges) {
          px(ctx, bx, by, body, bw, bh);
          px(ctx, bx, by, hi, bw, 2);
          px(ctx, bx, by + bh - 2, sh, bw, 2);
          px(ctx, bx + bw - 2, by + 2, sh, 2, bh - 2);
        }
        // Natural rock fissures, hanging mossy vines & highland flora
        if (v === 0) {
          px(ctx, 6, 3, '#facc15', 2, 2);
          px(ctx, 21, 15, WEATHERED_STONE.deep, 1, 5);
          px(ctx, 22, 19, WEATHERED_STONE.deep, 2, 1);
        } else if (v === 1) {
          px(ctx, 13, 12, MOSS_GREEN.dark, 5, 3);
          px(ctx, 14, 15, MOSS_GREEN.deep, 3, 3);
          px(ctx, 24, 3, '#f1f5f9', 2, 2);
        } else if (v === 2) {
          px(ctx, 3, 17, MOSS_GREEN.dark, 4, 3);
          px(ctx, 4, 20, MOSS_GREEN.mid, 2, 2);
          px(ctx, 18, 25, WEATHERED_STONE.deep, 3, 1);
          px(ctx, 9, 4, '#fb7185', 2, 1);
        } else {
          px(ctx, 26, 13, MOSS_GREEN.mid, 3, 3);
          px(ctx, 7, 14, WEATHERED_STONE.hi, 4, 1);
        }
        // Dark grounded rock foot rim
        px(ctx, 0, 30, WEATHERED_STONE.deep, 32, 2);
      })
    );
  }
  return variants;
}

function buildVerticalCliffVariants(side: 'west' | 'east'): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Continuous weathered sandstone-granite bedrock face matching WEATHERED_STONE
        px(ctx, 0, 0, WEATHERED_STONE.deep, 32, 32);
        const isWest = side === 'west';
        const grassX = isWest ? 0 : 21;
        const grassEdgeX = isWest ? 9 : 21;
        const overhangX = isWest ? 10 : 19;
        const rockStartX = isWest ? 11 : 1;
        const rockW = 20;

        // Lush highland meadow shoulder running vertically along the outer map edge
        px(ctx, grassX, 0, '#4d7d30', 11, 32);
        px(ctx, isWest ? 0 : 28, 0, '#62993d', 4, 32);
        px(ctx, grassEdgeX, 0, '#2f541d', 2, 32);
        const tufts = v % 2 === 0 ? [3, 13, 24] : [6, 17, 27];
        for (const ty of tufts) {
          px(ctx, overhangX, ty, '#4d7d30', 3, 4);
          px(ctx, isWest ? overhangX + 2 : overhangX - 1, ty + 1, '#2b4d19', 1, 2);
        }

        // Continuous stratified limestone face running cleanly downward with zero horizontal stripes
        const blocks: Array<[number, number, number, number, string, string]> = [
          [rockStartX, 1, 10, 14, '#82786c', WEATHERED_STONE.lit],
          [rockStartX + 10, 1, rockW - 10, 10, WEATHERED_STONE.mid, '#8f8578'],
          [rockStartX, 16, 8, 15, '#6b6359', '#857b6e'],
          [rockStartX + 9, 12, rockW - 9, 19, '#7a7165', WEATHERED_STONE.lit]
        ];
        for (const [bx, by, bw, bh, body, hi] of blocks) {
          px(ctx, bx, by, body, bw, bh);
          px(ctx, bx, by, hi, bw, 1);
          px(ctx, bx + bw - 1, by, WEATHERED_STONE.deep, 1, bh);
        }

        // Subtle wildflowers & rock moss accents
        if (v === 0) {
          px(ctx, isWest ? 3 : 26, 8, '#facc15', 2, 2);
          px(ctx, rockStartX + 4, 19, MOSS_GREEN.dark, 3, 2);
        } else if (v === 1) {
          px(ctx, isWest ? 4 : 25, 22, '#e2e8f0', 2, 2);
          px(ctx, rockStartX + 12, 6, WEATHERED_STONE.deep, 1, 4);
        } else if (v === 2) {
          px(ctx, isWest ? 2 : 27, 15, '#fb7185', 2, 2);
          px(ctx, rockStartX + 11, 24, MOSS_GREEN.dark, 3, 2);
        } else {
          px(ctx, rockStartX + 3, 7, WEATHERED_STONE.hi, 3, 1);
          px(ctx, rockStartX + 14, 17, MOSS_GREEN.mid, 2, 3);
        }

        // Crisp dark ground shadow kissing the inner meadow grass edge
        px(ctx, isWest ? 30 : 0, 0, WEATHERED_STONE.deep, 2, 32);
      })
    );
  }
  return variants;
}

function buildCryptVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 0, 0, '#211d1b', 32, 32);
        const tiles: Array<[number, number, number, number]> = [
          [1, 1, 14, 14],
          [17, 1, 14, 14],
          [1, 17, 14, 14],
          [17, 17, 14, 14]
        ];
        for (let i = 0; i < tiles.length; i++) {
          const [tx, ty, tw, th] = tiles[i];
          const col = (i + v) % 2 === 0 ? '#342f2d' : '#2d2927';
          px(ctx, tx, ty, col, tw, th);
          px(ctx, tx, ty, '#423c39', tw - 1, 1);
          px(ctx, tx, ty + th - 1, '#1e1a19', tw, 1);
        }
        if (v === 2) {
          px(ctx, 7, 9, WORLD_OUTLINE, 3, 1);
          px(ctx, 9, 10, WORLD_OUTLINE, 1, 3);
        } else if (v === 3) {
          px(ctx, 21, 22, '#403936', 3, 2);
          px(ctx, 22, 22, '#524a46', 1, 1);
        }
      })
    );
  }
  return variants;
}

function buildSanctumVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 0, 0, '#19212a', 32, 32);
        px(ctx, 1, 1, '#26323f', 30, 30);
        px(ctx, 2, 2, '#334354', 28, 1);
        px(ctx, 2, 29, '#1b242e', 28, 1);
        px(ctx, 14, 10, '#3a5066', 4, 12);
        px(ctx, 10, 14, '#3a5066', 12, 4);
        if (v === 0 || v === 2) {
          px(ctx, 15, 15, '#4eb4e6', 2, 2);
          px(ctx, 15, 15, '#a8ecff', 1, 1);
        }
      })
    );
  }
  return variants;
}

function buildLavaVariants(): HTMLCanvasElement[] {
  return [
    makeCanvas(32, 32, (ctx) => {
      px(ctx, 0, 0, '#26201e', 32, 32);
      px(ctx, 1, 1, '#332b28', 14, 14);
      px(ctx, 17, 17, '#332b28', 14, 14);
      px(ctx, 6, 4, '#8c2814', 6, 12);
      px(ctx, 10, 12, '#8c2814', 12, 7);
      px(ctx, 18, 17, '#8c2814', 6, 11);
      px(ctx, 7, 5, '#d94d1e', 4, 10);
      px(ctx, 11, 13, '#d94d1e', 10, 5);
      px(ctx, 19, 18, '#d94d1e', 4, 9);
      px(ctx, 8, 7, '#ffad33', 2, 6);
      px(ctx, 12, 14, '#ffad33', 8, 3);
      px(ctx, 20, 19, '#ffdf6b', 2, 5);
    })
  ];
}

/**
 * Helper: paints a tapered, gnarled cottage-oak tree trunk & curved buttress roots
 * with shared OAK_WOOD bark shading, curved canopy shadow, mossy root hollows, and grass blades.
 */
function drawGnarledTrunk44(
  ctx: CanvasRenderingContext2D,
  barkDark: string,
  barkMid: string,
  barkHi: string,
  rootY = 51
): void {
  // Tapered organic trunk silhouette (narrower under canopy, flaring into root collar)
  const topY = 33;
  const h = rootY - topY;
  for (let i = 0; i <= h; i++) {
    const t = i / Math.max(1, h);
    const flare = t > 0.65 ? Math.round((t - 0.65) * 10) : 0;
    const w = 9 + flare;
    const lx = 22 - Math.floor(w / 2);
    const y = topY + i;
    px(ctx, lx, y, barkDark, w, 1);
    px(ctx, lx + 1, y, barkMid, Math.max(3, w - 3), 1);
    px(ctx, lx + 1, y, barkHi, Math.max(2, Math.floor(w * 0.3)), 1);
    // Warm shaded right-side bark rim
    px(ctx, lx + w - 2, y, OAK_WOOD.deep, 2, 1);
  }

  // Curved organic buttress root claws gripping the meadow turf (left, center, right)
  px(ctx, 12, rootY - 3, barkDark, 6, 4);
  px(ctx, 13, rootY - 3, barkMid, 4, 2);
  px(ctx, 13, rootY - 3, barkHi, 2, 1);
  px(ctx, 9, rootY - 1, barkDark, 5, 3);
  px(ctx, 10, rootY - 1, barkMid, 3, 1);

  px(ctx, 26, rootY - 3, barkDark, 6, 4);
  px(ctx, 26, rootY - 3, barkMid, 3, 2);
  px(ctx, 30, rootY - 1, OAK_WOOD.deep, 5, 3);
  px(ctx, 30, rootY - 1, barkDark, 3, 1);

  px(ctx, 19, rootY - 1, barkMid, 6, 4);
  px(ctx, 19, rootY - 1, barkHi, 3, 2);
  px(ctx, 23, rootY, barkDark, 2, 3);

  // Crisp 1px vertical bark fissures & sunlit bark-ridge flecks
  px(ctx, 21, 37, OAK_WOOD.deep, 1, 10);
  px(ctx, 20, 38, barkHi, 1, 5);
  px(ctx, 24, 39, OAK_WOOD.deep, 1, 9);
  px(ctx, 18, 42, OAK_WOOD.deep, 1, 6);
  px(ctx, 14, rootY - 1, OAK_WOOD.deep, 2, 1);
  px(ctx, 28, rootY - 1, OAK_WOOD.deep, 2, 1);

  // Curved deep canopy cast shadow across upper trunk beneath the lower foliage skirt
  px(ctx, 17, 33, '#26150a', 10, 4);
  px(ctx, 18, 37, '#381e0c', 8, 2);
  px(ctx, 20, 39, '#472811', 5, 1);

  // Mossy root collar & meadow grass blades anchoring roots firmly to the ground
  px(ctx, 16, rootY - 2, MOSS_GREEN.dark, 3, 2);
  px(ctx, 16, rootY - 2, MOSS_GREEN.lit, 2, 1);
  px(ctx, 26, rootY - 2, MOSS_GREEN.deep, 2, 2);
  px(ctx, 10, rootY + 1, MOSS_GREEN.dark, 3, 2);
  px(ctx, 11, rootY, MOSS_GREEN.lit, 1, 2);
  px(ctx, 30, rootY + 1, MOSS_GREEN.dark, 3, 2);
  px(ctx, 31, rootY, MOSS_GREEN.mid, 1, 2);
  px(ctx, 21, rootY + 2, MOSS_GREEN.mid, 3, 1);
}

/**
 * Helper: paints a painterly multi-cluster 16-bit leafy bough with scalloped leaf-tooth
 * undersides, directional top-left sunlit leaf tufts, dappled dark pockets, and crisp tips
 * (breaks up smooth concentric ovals into genuine SNES/GBA painterly pixel foliage!).
 */
function drawSculptedBough(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  deep: string,
  dark: string,
  mid: string,
  hi: string,
  bright?: string
): void {
  // 1. Shaded underside volume + scalloped hanging leaf teeth along bottom rim
  fillPixelEllipse(ctx, cx, cy + 1, rx, ry, deep);
  if (rx >= 5) {
    const step = rx >= 8 ? 4 : 3;
    for (let dx = -rx + 2; dx <= rx - 3; dx += step) {
      const drop = ((Math.abs(dx) + cx) & 1) === 0 ? 1 : 0;
      px(ctx, cx + dx, cy + ry - 1 + drop, deep, 2, 2);
    }
  }

  // 2. Main asymmetric foliage mass (slightly lifted toward top-left daylight)
  fillPixelEllipse(ctx, cx, cy, rx, Math.max(2, ry - 1), dark);
  // Broken mid-tone leaf sub-clusters instead of one concentric oval
  const subRx = Math.max(2, Math.floor(rx * 0.62));
  const subRy = Math.max(2, Math.floor(ry * 0.62));
  fillPixelEllipse(ctx, cx - Math.floor(rx * 0.25), cy - 1, subRx, subRy, mid);
  fillPixelEllipse(ctx, cx + Math.floor(rx * 0.22), cy - 1, Math.max(2, subRx - 1), Math.max(2, subRy - 1), mid);
  fillPixelEllipse(ctx, cx - 1, cy - Math.floor(ry * 0.3), Math.max(2, rx - 2), Math.max(2, ry - 2), mid);

  // 3. Sunlit top-left leaf tuft crown + organic cluster highlights
  fillPixelEllipse(
    ctx,
    cx - Math.max(1, Math.floor(rx * 0.22)),
    cy - Math.max(1, Math.floor(ry * 0.34)),
    Math.max(2, rx - 3),
    Math.max(1, ry - 3),
    hi
  );
  if (rx >= 5 && ry >= 4) {
    // Secondary sunlit leaf cluster breaking the smooth curve
    px(ctx, cx - Math.floor(rx * 0.55), cy - Math.floor(ry * 0.25), hi, 3, 2);
    px(ctx, cx + Math.floor(rx * 0.08), cy - Math.floor(ry * 0.48), hi, 3, 2);
    // Warm shaded leaf pocket tucked into bottom-right underside of each bough
    px(ctx, cx + Math.floor(rx * 0.2), cy + Math.floor(ry * 0.35), deep, Math.max(2, Math.floor(rx * 0.38)), 2);
    px(ctx, cx - Math.floor(rx * 0.15), cy + Math.floor(ry * 0.5), deep, 3, 1);
  }

  // 4. Crisp top-left golden sunlit leaf-tip flecks
  if (bright && rx >= 5 && ry >= 4) {
    const bx = cx - Math.floor(rx * 0.48);
    const by = cy - Math.floor(ry * 0.58);
    px(ctx, bx, by, bright, Math.max(2, Math.floor(rx * 0.45)), 1);
    px(ctx, bx + 1, by + 1, bright, Math.max(1, Math.floor(rx * 0.35)), 1);
    px(ctx, cx + Math.floor(rx * 0.06), by + 1, bright, 2, 1);
  }
}

/**
 * Builds 8 genuinely distinct 44x56 painterly 16-bit RPG tree species & silhouettes
 * (Grand Oak, Silver Birch, Tiered Pine, Orchard Blossom Oak, Windswept Coastal Cedar,
 * Forked Coppice Maple, Slender Blue-Fir, Ancient Mossy Hollow Willow-Oak) so forests
 * feel handcrafted, sunlit, and never copy-pasted.
 */
function buildTreeCanopies(): HTMLCanvasElement[] {
  const trees: HTMLCanvasElement[] = [];

  for (let v = 0; v < 8; v++) {
    const c = makeCanvas(44, 56, (ctx) => {
      // ── Variant 1: Tall Slender Silver Birch (papery cream bark + airy golden-lime crown!) ──
      if (v === 1) {
        // Slender tapered birch trunk with dark horizontal lenticel bark dashes & splayed roots
        px(ctx, 19, 31, '#9c9689', 6, 22);
        px(ctx, 20, 31, '#ded9cc', 4, 21);
        px(ctx, 20, 32, '#f7f4ec', 2, 19);
        px(ctx, 15, 50, '#9c9689', 5, 3);
        px(ctx, 16, 50, '#ded9cc', 3, 2);
        px(ctx, 24, 50, '#857f74', 5, 3);
        px(ctx, 20, 51, '#ded9cc', 4, 3);
        px(ctx, 19, 31, '#787268', 6, 3); // canopy shade on upper birch trunk
        // Signature dark horizontal birch lenticel bark marks
        px(ctx, 20, 36, '#36312c', 3, 1);
        px(ctx, 22, 40, '#36312c', 3, 1);
        px(ctx, 19, 44, '#36312c', 3, 1);
        px(ctx, 21, 48, '#36312c', 3, 1);
        // Slender upper side fork peeking into airy foliage + root grass
        px(ctx, 17, 29, '#ded9cc', 2, 5);
        px(ctx, 25, 30, '#bdb7aa', 2, 4);
        px(ctx, 14, 51, MOSS_GREEN.dark, 2, 2);
        px(ctx, 28, 51, MOSS_GREEN.dark, 2, 2);

        // Airy, tall, asymmetric sunlit golden-lime birch leaf clusters
        drawSculptedBough(ctx, 15, 27, 7, 6, '#234a1e', '#346b26', '#4f9131', '#77b842');
        drawSculptedBough(ctx, 29, 25, 7, 6, '#234a1e', '#346b26', '#4f9131', '#77b842');
        drawSculptedBough(ctx, 22, 23, 8, 7, '#234a1e', '#346b26', '#569c35', '#82c449', '#b0e05e');
        drawSculptedBough(ctx, 18, 14, 7, 6, '#2d5c22', '#47852d', '#6fb03e', '#98d152', '#c3eb73');
        drawSculptedBough(ctx, 26, 15, 6, 5, '#2d5c22', '#47852d', '#6fb03e', '#98d152', '#c3eb73');
        drawSculptedBough(ctx, 21, 8, 6, 5, '#346b26', '#569c35', '#82c449', '#b0e05e', '#d6f589');
        px(ctx, 9, 24, '#346b26', 2, 3);
        px(ctx, 33, 21, '#346b26', 2, 3);
        px(ctx, 18, 3, '#98d152', 4, 2);
        px(ctx, 19, 2, '#d6f589', 2, 1);
        return;
      }

      // ── Variant 2: Towering Sculpted Woodland Pine / Conifer with 4 tiered jagged needle boughs ──
      if (v === 2) {
        drawGnarledTrunk44(ctx, OAK_WOOD.dark, OAK_WOOD.mid, OAK_WOOD.lit, 52);

        const tiers: Array<[number, number, number]> = [
          [35, 16, 6],
          [26, 14, 6],
          [17, 11, 6],
          [9, 7, 5]
        ];
        for (let t = 0; t < tiers.length; t++) {
          const [cy, rx, ry] = tiers[t];
          fillPixelEllipse(ctx, 22, cy + 2, rx, ry, '#163621');
          fillPixelEllipse(ctx, 22, cy, rx - 1, ry - 1, '#23522e');
          // Jagged drooping pine-needle tufts along the skirt of every tier
          for (let bx = 22 - rx + 2; bx <= 22 + rx - 3; bx += 3) {
            const drop = ((bx + t) & 1) === 0 ? 1 : 0;
            px(ctx, bx, cy + ry - 1 + drop, '#163621', 2, 3);
            px(ctx, bx, cy + ry - 2 + drop, '#2e6937', 2, 2);
            if (bx < 22) {
              px(ctx, bx, cy + ry - 2 + drop, '#4b8f48', 1, 1);
            }
          }
          // Sunlit left-facing needle clusters
          fillPixelEllipse(ctx, 20, cy - 1, Math.max(3, rx - 3), Math.max(2, ry - 2), '#3b7d3e');
          fillPixelEllipse(ctx, 19, cy - 2, Math.max(2, rx - 5), Math.max(1, ry - 3), '#62a84d');
          px(ctx, 19 - Math.max(1, Math.floor(rx * 0.35)), cy - ry + 2, '#8cd164', Math.max(2, rx - 4), 1);
          if (t < tiers.length - 1) {
            px(ctx, 22 - rx + 5, cy - ry + 1, '#122918', (rx - 5) * 2, 1);
          }
        }
        px(ctx, 21, 3, '#3b7d3e', 2, 3);
        px(ctx, 21, 2, '#8cd164', 1, 2);
        return;
      }

      // ── Variant 4: Windswept Coastal Cedar / Cypress (curving trunk + asymmetric windswept layered shelves!) ──
      if (v === 4) {
        for (let row = 0; row < 24; row++) {
          const y = 29 + row;
          const leanX = Math.round(23 - row * 0.22);
          const w = row > 17 ? 9 : 7;
          px(ctx, leanX, y, '#4a321f', w, 1);
          px(ctx, leanX + 1, y, '#6e4e33', Math.max(2, w - 3), 1);
          px(ctx, leanX + 1, y, '#96704c', 2, 1);
        }
        px(ctx, 13, 50, '#4a321f', 6, 3);
        px(ctx, 24, 50, '#3d2818', 7, 3);
        px(ctx, 19, 51, '#6e4e33', 6, 3);
        px(ctx, 12, 51, MOSS_GREEN.dark, 2, 2);
        // Sculpted windswept layered cedar pads (skewed right like ocean breeze!)
        drawSculptedBough(ctx, 15, 31, 9, 4, '#153626', '#1f4f35', '#317045', '#4c9455');
        drawSculptedBough(ctx, 30, 29, 10, 5, '#153626', '#1f4f35', '#317045', '#4c9455', '#6eb868');
        drawSculptedBough(ctx, 22, 23, 12, 5, '#153626', '#215438', '#387d4b', '#58a15c', '#7bc472');
        drawSculptedBough(ctx, 28, 16, 10, 5, '#1a422d', '#296340', '#428c53', '#67b065', '#8cd480');
        drawSculptedBough(ctx, 18, 15, 7, 4, '#1a422d', '#296340', '#428c53', '#67b065');
        drawSculptedBough(ctx, 25, 9, 8, 4, '#215438', '#387d4b', '#58a15c', '#7bc472', '#a3e394');
        px(ctx, 37, 27, '#296340', 3, 2);
        px(ctx, 36, 15, '#387d4b', 4, 2);
        px(ctx, 32, 8, '#58a15c', 3, 2);
        return;
      }

      // ── Variant 5: Twin-Trunk Forked Coppice Maple (warm sunlit olive-gold canopy contrast!) ──
      if (v === 5) {
        px(ctx, 16, 42, OAK_WOOD.dark, 12, 11);
        px(ctx, 17, 42, OAK_WOOD.mid, 8, 10);
        px(ctx, 18, 43, OAK_WOOD.lit, 3, 8);
        for (let i = 0; i < 12; i++) {
          px(ctx, 17 - Math.round(i * 0.25), 42 - i, OAK_WOOD.dark, 5, 1);
          px(ctx, 18 - Math.round(i * 0.25), 42 - i, OAK_WOOD.lit, 2, 1);
          px(ctx, 23 + Math.round(i * 0.28), 42 - i, OAK_WOOD.dark, 5, 1);
          px(ctx, 24 + Math.round(i * 0.28), 42 - i, OAK_WOOD.mid, 2, 1);
        }
        px(ctx, 11, 50, OAK_WOOD.dark, 6, 3);
        px(ctx, 27, 50, OAK_WOOD.deep, 6, 3);
        px(ctx, 12, 51, MOSS_GREEN.dark, 2, 2);
        drawSculptedBough(ctx, 13, 28, 8, 6, '#234517', '#35661f', '#4e8a29', '#73b036');
        drawSculptedBough(ctx, 31, 29, 9, 6, '#234517', '#35661f', '#4e8a29', '#73b036');
        drawSculptedBough(ctx, 15, 18, 9, 7, '#234517', '#386e20', '#58962c', '#82bd3c', '#b3db56');
        drawSculptedBough(ctx, 29, 21, 9, 6, '#234517', '#386e20', '#58962c', '#82bd3c', '#b3db56');
        drawSculptedBough(ctx, 22, 13, 8, 6, '#2b541a', '#498226', '#6fa832', '#99c944', '#c9e663');
        drawSculptedBough(ctx, 14, 10, 6, 5, '#35661f', '#58962c', '#82bd3c', '#b3db56', '#d9f07a');
        px(ctx, 6, 20, '#386e20', 2, 3);
        px(ctx, 37, 25, '#35661f', 2, 3);
        return;
      }

      // ── Variant 6: Tall Narrow Alpine Blue-Fir (dramatic slender spire silhouette!) ──
      if (v === 6) {
        px(ctx, 19, 36, OAK_WOOD.deep, 6, 17);
        px(ctx, 20, 36, OAK_WOOD.dark, 3, 16);
        px(ctx, 20, 38, OAK_WOOD.mid, 1, 12);
        px(ctx, 16, 50, OAK_WOOD.deep, 4, 3);
        px(ctx, 24, 50, '#291509', 4, 3);
        const firTiers: Array<[number, number, number]> = [
          [40, 11, 5],
          [32, 10, 5],
          [24, 9, 5],
          [16, 7, 5],
          [9, 5, 4]
        ];
        for (let t = 0; t < firTiers.length; t++) {
          const [cy, rx, ry] = firTiers[t];
          fillPixelEllipse(ctx, 22, cy + 1, rx, ry, '#122e28');
          fillPixelEllipse(ctx, 22, cy, Math.max(2, rx - 1), Math.max(2, ry - 1), '#1e4a3e');
          fillPixelEllipse(ctx, 20, cy - 1, Math.max(2, rx - 3), Math.max(1, ry - 2), '#33755d');
          px(ctx, 19 - Math.max(1, Math.floor(rx * 0.3)), cy - ry + 2, '#5ca883', Math.max(2, rx - 3), 1);
          for (let bx = 22 - rx + 2; bx <= 22 + rx - 3; bx += 3) {
            px(ctx, bx, cy + ry - 1, '#122e28', 2, 2);
          }
        }
        px(ctx, 21, 2, '#33755d', 2, 4);
        px(ctx, 21, 1, '#75c49b', 1, 2);
        return;
      }

      // ── Variant 7: Ancient Mossy Hollow-Trunk Willow-Oak (owl hollow + organically tapered draping fronds!) ──
      if (v === 7) {
        drawGnarledTrunk44(ctx, OAK_WOOD.dark, OAK_WOOD.mid, OAK_WOOD.lit, 52);
        fillPixelEllipse(ctx, 22, 43, 2, 3, '#1a0f08');
        px(ctx, 20, 42, OAK_WOOD.lit, 1, 3);
        px(ctx, 17, 39, MOSS_GREEN.dark, 3, 3);
        px(ctx, 18, 39, MOSS_GREEN.lit, 2, 1);

        fillPixelEllipse(ctx, 22, 26, 18, 12, '#1a3d1f');
        drawSculptedBough(ctx, 10, 29, 7, 7, '#15331a', '#214f26', '#337330', '#4d963b');
        drawSculptedBough(ctx, 34, 29, 7, 7, '#15331a', '#214f26', '#337330', '#4d963b');
        drawSculptedBough(ctx, 22, 24, 11, 7, '#1a3d1f', '#265c29', '#3b8233', '#5ba840', '#83cc54');
        drawSculptedBough(ctx, 15, 16, 8, 6, '#1f4a23', '#306e2d', '#499438', '#6fb847', '#96db60');
        drawSculptedBough(ctx, 29, 17, 8, 6, '#1f4a23', '#306e2d', '#499438', '#6fb847', '#96db60');
        drawSculptedBough(ctx, 22, 10, 8, 5, '#265c29', '#3b8233', '#5ba840', '#83cc54', '#a8e670');
        // Tapered, gently swaying willow fronds draping down flanks (organic leaf clusters, not stiff bars!)
        for (const [wx, wy, wh, bend] of [
          [6, 32, 9, -1],
          [10, 34, 8, 0],
          [32, 34, 8, 0],
          [36, 32, 9, 1]
        ]) {
          for (let dy = 0; dy < wh; dy++) {
            const sway = dy > wh * 0.55 ? bend : 0;
            const w = dy < wh - 2 ? 2 : 1;
            px(ctx, wx + sway, wy + dy, dy < 3 ? '#3b8233' : dy < wh - 2 ? '#214f26' : '#15331a', w, 1);
            if (dy % 3 === 0 && dy < wh - 2) {
              px(ctx, wx + sway, wy + dy, '#76bf4b', 1, 1);
            }
          }
        }
        return;
      }

      // ── Variants 0 & 3: Classic Grand Meadow Oak & Sunlit Orchard Blossom Oak ──
      drawGnarledTrunk44(ctx, OAK_WOOD.dark, OAK_WOOD.mid, OAK_WOOD.lit, 52);

      const deep = v === 3 ? '#1c4021' : '#1b3e1f';
      const dark = v === 3 ? '#285e2a' : '#265927';
      const mid = v === 3 ? '#3e8532' : '#3a7d2e';
      const hi = v === 3 ? '#5ca83d' : '#56a139';
      const bright = v === 3 ? '#86cc50' : '#7ec449';
      const crownTip = v === 3 ? '#abe36b' : '#a1de62';
      const sx = v === 3 ? 1 : -1;

      fillPixelEllipse(ctx, 22, 32, 16, 9, deep);
      fillPixelEllipse(ctx, 11, 32, 8, 6, deep);
      fillPixelEllipse(ctx, 33, 32, 8, 6, deep);

      fillPixelEllipse(ctx, 22, 24, 17, 13, dark);
      fillPixelEllipse(ctx, 10, 26, 8, 7, dark);
      fillPixelEllipse(ctx, 34, 26, 8, 7, dark);
      fillPixelEllipse(ctx, 22 + sx, 14, 13, 9, dark);

      drawSculptedBough(ctx, 11, 28, 7, 5, deep, dark, mid, hi);
      drawSculptedBough(ctx, 33, 28, 7, 5, deep, dark, mid, hi);
      drawSculptedBough(ctx, 22, 30, 8, 5, deep, dark, mid, hi);

      drawSculptedBough(ctx, 14 + sx, 20, 8, 6, deep, dark, mid, hi, bright);
      drawSculptedBough(ctx, 30 + sx, 21, 8, 6, deep, dark, mid, hi, bright);
      drawSculptedBough(ctx, 22 + sx, 22, 9, 6, deep, dark, mid, hi, bright);

      drawSculptedBough(ctx, 17 + sx, 12, 7, 5, dark, mid, hi, bright, crownTip);
      drawSculptedBough(ctx, 27 + sx, 13, 7, 5, dark, mid, hi, bright, crownTip);
      drawSculptedBough(ctx, 22 + sx, 9, 8, 5, dark, mid, hi, bright, crownTip);

      // Painterly interior shadow pockets separating foreground & background leaf clusters
      px(ctx, 11, 25, deep, 4, 1);
      px(ctx, 15, 26, deep, 3, 1);
      px(ctx, 27, 26, deep, 5, 1);
      px(ctx, 18, 17, '#1d4520', 4, 1);
      px(ctx, 25, 18, '#1d4520', 4, 1);
      px(ctx, 15, 34, WORLD_OUTLINE, 3, 1);
      px(ctx, 26, 34, WORLD_OUTLINE, 3, 1);

      // Organic silhouette-breaking stray leaf tufts around canopy perimeter
      px(ctx, 4, 26, dark, 2, 3);
      px(ctx, 5, 23, mid, 2, 2);
      px(ctx, 38, 25, dark, 2, 3);
      px(ctx, 36, 22, mid, 2, 2);
      px(ctx, 13 + sx, 6, hi, 3, 2);
      px(ctx, 27 + sx, 7, mid, 3, 2);
      px(ctx, 20 + sx, 4, bright, 4, 2);
      px(ctx, 19 + sx, 5, crownTip, 3, 1);

      // Warm sunlit leaf-dapple flecks
      px(ctx, 10, 18, bright, 2, 1);
      px(ctx, 28, 15, bright, 2, 1);
      px(ctx, 20, 20, bright, 2, 1);
      px(ctx, 9, 27, hi, 2, 1);
      px(ctx, 32, 27, hi, 2, 1);

      if (v === 3) {
        const blossoms: Array<[number, number, string]> = [
          [14, 14, '#ffe885'],
          [26, 11, '#fff6cc'],
          [19, 22, '#f7b2b7'],
          [31, 21, '#ffe885'],
          [12, 26, '#fff6cc'],
          [24, 28, '#f7b2b7']
        ];
        for (const [bx, by, col] of blossoms) {
          px(ctx, bx, by + 1, '#234a20', 2, 1);
          px(ctx, bx, by, col, 2, 1);
          px(ctx, bx, by - 1, '#ffffff', 1, 1);
        }
      }
    });

    applyPixelOutline(c, WORLD_OUTLINE);
    trees.push(c);
  }
  return trees;
}

interface OrganicEdgeOptions {
  /** Primary color matching the encroaching outer biome tile */
  outerColor: string;
  /** Subtle darker grain inside the outer overhang */
  midColor: string;
  /** Subtle sunlit highlight inside the outer overhang */
  brightColor: string;
  /** Transitional intermediate color softening the boundary between the two biomes */
  blendColor: string;
  /** Outer feathered tip / gentle contact tint (avoid harsh black borders!) */
  featherColor: string;
  /** Base overhang depth offset (typically 3 or 4) */
  depthBase: number;
  /** Optional 1px overhanging foliage / dune-grass blade tips on gentle crests */
  bladeTip?: string;
  /** Optional shallow-water shelf & surf foam tint rendered just outside water shorelines */
  waterRim?: {
    foam: string;
    foamHighlight?: string;
    shallow: string;
  };
}

/**
 * Generates seamless 16-bit pixel-art biome transitions with smooth low-frequency waves,
 * 2-tone transitional fringes, rounded outer diagonal corners, AND concave inner-corner fillets
 * (`inNW`, `inNE`, `inSW`, `inSE`) so every rectangular boundary melts into organic curves.
 */
function buildOrganicEdges(opts: OrganicEdgeOptions): EdgeOverlaySet {
  const {
    outerColor,
    midColor,
    brightColor,
    blendColor,
    featherColor,
    depthBase,
    bladeTip,
    waterRim
  } = opts;

  // Smooth, low-frequency periodic wave (same depth at i=0 and i=31 so neighboring tiles stitch invisibly,
  // and calm near corners i<=9 / i>=22 so concave inner-corner fillets meet seamlessly with zero notches!)
  const wave = [
    3, 3, 3, 3, 4, 4, 4, 4, 4, 3, 3, 3, 4, 4, 5, 5,
    5, 4, 4, 3, 3, 3, 4, 4, 4, 4, 4, 3, 3, 3, 3, 3
  ];

  const plot = (ctx: CanvasRenderingContext2D, dir: 'n' | 's' | 'e' | 'w', i: number, k: number, col: string) => {
    if (k < 0 || k > 31) return;
    if (dir === 'n') px(ctx, i, k, col);
    else if (dir === 's') px(ctx, i, 31 - k, col);
    else if (dir === 'w') px(ctx, k, i, col);
    else px(ctx, 31 - k, i, col);
  };

  const pickBodyTone = (x: number, y: number): string => {
    const h = hash2d(x, y, 71) % 13;
    if (h === 0 || h === 5) return brightColor;
    if (h === 2 || h === 9) return midColor;
    return outerColor;
  };

  const makeSide = (dir: 'n' | 's' | 'e' | 'w') =>
    makeCanvas(32, 32, (ctx) => {
      for (let i = 0; i < 32; i++) {
        const d = Math.max(2, wave[i] + depthBase - 3);
        // Optional soft turquoise shallow shelf + sparkling seafoam hugging curved shorelines
        if (waterRim) {
          plot(ctx, dir, i, d + 2, waterRim.shallow);
          if ((i + wave[i]) % 2 === 0) {
            plot(ctx, dir, i, d + 3, waterRim.shallow);
          }
          const isSparkle = waterRim.foamHighlight && (i % 7 === 2 || i % 11 === 5);
          plot(ctx, dir, i, d + 1, isSparkle ? waterRim.foamHighlight! : waterRim.foam);
        }
        for (let k = 0; k <= d; k++) {
          let col: string;
          if (k === d) {
            col = featherColor;
          } else if (k === d - 1) {
            col = blendColor;
          } else {
            col = pickBodyTone(i, k);
          }
          plot(ctx, dir, i, k, col);
        }
        // Subtle scattered 1px organic blade / grain tips on gentle wave swells
        if (bladeTip && wave[i] >= 4 && (i === 6 || i === 15 || i === 16 || i === 24)) {
          plot(ctx, dir, i, d, bladeTip);
          plot(ctx, dir, i, d + 1, featherColor);
        }
      }
    });

  // Outer convex diagonal corner (drawn when !n && !w && nw neighbor matches, etc.)
  const makeOuterCorner = (cx: number, cy: number) =>
    makeCanvas(32, 32, (ctx) => {
      const baseR = depthBase + 3.0;
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist > baseR + (waterRim ? 3.2 : 0.8)) continue;
          const ang = Math.atan2(Math.abs(y - cy), Math.abs(x - cx));
          const r = baseR + Math.sin(ang * 3) * 0.35;
          if (dist <= r - 1.8) {
            px(ctx, x, y, pickBodyTone(x, y));
          } else if (dist <= r - 0.8) {
            px(ctx, x, y, blendColor);
          } else if (dist <= r + 0.15) {
            px(ctx, x, y, featherColor);
          } else if (waterRim && dist <= r + 1.2) {
            const isHi = Boolean(waterRim.foamHighlight) && (x + y) % 5 === 0;
            px(ctx, x, y, isHi && waterRim.foamHighlight ? waterRim.foamHighlight : waterRim.foam);
          } else if (waterRim && dist <= r + 2.5) {
            px(ctx, x, y, waterRim.shallow);
          }
        }
      }
    });

  // Generous concave inner-corner fillet (drawn when BOTH adjacent cardinal sides match, e.g. n && w,
  // carving a lush ~13px radius organic curve so every 90° box melts into hand-pixeled 16-bit terrain!)
  const makeInnerCorner = (isEast: boolean, isSouth: boolean) =>
    makeCanvas(32, 32, (ctx) => {
      const anchor = 17;
      const edgeD = Math.max(2, depthBase + 0.3);
      const R = anchor - edgeD;
      const cx = isEast ? 31 - anchor : anchor;
      const cy = isSouth ? 31 - anchor : anchor;

      const xStart = isEast ? 31 - anchor : 0;
      const xEnd = isEast ? 31 : anchor;
      const yStart = isSouth ? 31 - anchor : 0;
      const yEnd = isSouth ? 31 : anchor;

      for (let y = yStart; y <= yEnd; y++) {
        for (let x = xStart; x <= xEnd; x++) {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist >= R + 1.6) {
            // Solidly fills the corner triangle with the outer biome, cleanly erasing the old 90° intersection
            px(ctx, x, y, pickBodyTone(x, y));
          } else if (dist >= R + 0.5) {
            px(ctx, x, y, blendColor);
          } else if (dist >= R - 0.45) {
            px(ctx, x, y, featherColor);
          } else if (waterRim && dist >= R - 1.55) {
            const isHi = Boolean(waterRim.foamHighlight) && (x + y) % 5 === 0;
            px(ctx, x, y, isHi && waterRim.foamHighlight ? waterRim.foamHighlight : waterRim.foam);
          } else if (waterRim && dist >= R - 2.8) {
            px(ctx, x, y, waterRim.shallow);
          }
        }
      }
    });

  return {
    n: makeSide('n'),
    s: makeSide('s'),
    e: makeSide('e'),
    w: makeSide('w'),
    nw: makeOuterCorner(0, 0),
    ne: makeOuterCorner(31, 0),
    sw: makeOuterCorner(0, 31),
    se: makeOuterCorner(31, 31),
    inNW: makeInnerCorner(false, false),
    inNE: makeInnerCorner(true, false),
    inSW: makeInnerCorner(false, true),
    inSE: makeInnerCorner(true, true)
  };
}

function buildSandVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  // 6 calm sunlit coastal sand variants — gentle low-contrast dune swells & delicate grain
  // (completely eliminates the repetitive dark horizontal stripe grid!)
  const swells: Array<Array<[number, number, number, number, string]>> = [
    [
      [11, 11, 10, 5, '#e0c28c'],
      [22, 22, 9, 5, '#cfb077']
    ],
    [
      [21, 12, 9, 5, '#e0c28c'],
      [10, 21, 10, 5, '#cfb077']
    ],
    [
      [13, 20, 10, 5, '#dfc08a'],
      [21, 9, 8, 4, '#cfb077']
    ],
    [
      [17, 14, 9, 5, '#e0c28c'],
      [9, 24, 8, 4, '#cfb077']
    ],
    [
      [14, 16, 10, 5, '#dfc08a'],
      [23, 21, 7, 4, '#d0b178']
    ],
    [
      [19, 19, 9, 5, '#e0c28c'],
      [10, 11, 8, 4, '#cfb077']
    ]
  ];

  for (let v = 0; v < 6; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm golden coastal sand base harmonized with loam trails & sunlit meadow grass
        px(ctx, 0, 0, '#d8b982', 32, 32);

        // Soft low-contrast wind-sculpted dune swells
        for (const [cx, cy, rx, ry, col] of swells[v]) {
          fillPixelEllipse(ctx, cx, cy, rx, ry, col);
        }

        // Whisper-soft sunlit dune breeze lines (ultra-subtle 1px highlight only, NO harsh dark bars!)
        if (v === 0 || v === 3) {
          const ry = v === 0 ? 9 : 21;
          px(ctx, 6 + v, ry, '#e8ce9c', 9, 1);
          px(ctx, 8 + v, ry + 1, '#ceb078', 6, 1);
        } else if (v === 4) {
          px(ctx, 13, 14, '#e8ce9c', 8, 1);
          px(ctx, 14, 15, '#ceb078', 6, 1);
        }

        // Restrained 1px sunlit quartz & warm sand grains
        for (let i = 0; i < 6; i++) {
          const sx = 2 + (hash2d(i, v, 353) % 28);
          const sy = 2 + (hash2d(i, v, 389) % 28);
          px(ctx, sx, sy, i % 2 === 0 ? '#ebd3a4' : '#c5a56d', 1, 1);
        }

        // Rare tiny coastal pebble on variant 2 and delicate pearlescent shell speck on variant 5
        if (v === 2) {
          px(ctx, 22, 12, '#9c7e4e', 3, 2);
          px(ctx, 22, 12, '#bfa16e', 2, 1);
          px(ctx, 22, 11, '#e6cc9a', 1, 1);
        } else if (v === 5) {
          px(ctx, 10, 22, '#b0915d', 3, 2);
          px(ctx, 10, 21, '#f2e6cf', 2, 1);
          px(ctx, 11, 21, '#fff8eb', 1, 1);
        }
      })
    );
  }
  return variants;
}

function buildSnowVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Calm alpine powder snow with smooth sculpted drifts (zero 2x2 static)
        px(ctx, 0, 0, '#deedf8', 32, 32);
        fillPixelEllipse(ctx, 10 + v * 3, 11 + v * 2, 8, 4, '#eef7fd');
        fillPixelEllipse(ctx, 22 - v * 2, 22 - v, 7, 4, '#cadff0');
        const dy = 8 + ((v * 6) % 13);
        px(ctx, 4 + v, dy, '#ffffff', 11, 1);
        px(ctx, 5 + v, dy + 1, '#b8d1e6', 10, 1);
        px(ctx, 17 - v, ((dy + 13) % 24) + 3, '#ffffff', 9, 1);
        // Crisp 1px frost crystal glints
        px(ctx, 24, 6 + v * 4, '#ffffff', 1, 1);
        px(ctx, 7, 23 - v * 2, '#99d5f5', 1, 1);
      })
    );
  }
  return variants;
}

function buildIceVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 3; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Smooth translucent glacial lake ice
        px(ctx, 0, 0, '#6fb8dc', 32, 32);
        fillPixelEllipse(ctx, 12 + v * 4, 14, 9, 5, '#82c8ea');
        fillPixelEllipse(ctx, 22 - v * 3, 24, 8, 4, '#5ba3c9');
        // Diagonal crystalline sheen streaks
        for (let i = 0; i < 8; i++) {
          px(ctx, 4 + i + v * 3, 6 + i, '#def5ff', 2, 1);
          px(ctx, 16 + i - v * 2, 18 + i, '#bde8fd', 2, 1);
        }
        // Hairline glacial fracture on variant 1
        if (v === 1) {
          px(ctx, 12, 10, '#3e7da3', 1, 5);
          px(ctx, 13, 14, '#3e7da3', 4, 1);
          px(ctx, 16, 15, '#e6f9ff', 1, 3);
        }
      })
    );
  }
  return variants;
}

export function buildTileAtlas(): TileAtlas {
  const grass = buildGrassVariants();
  const path = buildDirtVariants();
  const stone = buildStoneVariants();
  const waterFrames = buildWaterFrames();
  const bridge = buildBridgeVariants();
  const fountainFrames = buildFountainFrames();
  const wall = buildDungeonWallVariants();
  const cliff = buildCliffVariants();
  const cliffWest = buildVerticalCliffVariants('west');
  const cliffEast = buildVerticalCliffVariants('east');
  const crypt = buildCryptVariants();
  const sanctum = buildSanctumVariants();
  const lava = buildLavaVariants();
  const sand = buildSandVariants();
  const snow = buildSnowVariants();
  const ice = buildIceVariants();
  const treeCanopies = buildTreeCanopies();

  const variants = new Map<TileType, HTMLCanvasElement[]>([
    ['grass', grass],
    ['path', path],
    ['stone', stone],
    ['water', waterFrames],
    ['bridge', bridge],
    ['tree', grass], // Base ground under tree is grass; towering 44x56 canopy draws in Y-sorted scenery layer!
    ['wall', wall],
    ['cliff', cliff],
    ['floor_crypt', crypt],
    ['floor_sanctum', sanctum],
    ['lava_crack', lava],
    ['fountain', fountainFrames],
    ['sand', sand],
    ['snow', snow],
    ['ice', ice]
  ]);

  // Complete organic 2-tone biome transitions with rounded concave inner corners (zero harsh 90° edges!)
  const grassOverDirt = buildOrganicEdges({
    outerColor: '#528032',
    midColor: '#48732b',
    brightColor: '#5f913a',
    blendColor: '#697d3e',
    featherColor: '#866b47',
    depthBase: 3,
    bladeTip: '#63963c'
  });

  const grassOverStone = buildOrganicEdges({
    outerColor: '#528032',
    midColor: '#47722a',
    brightColor: '#5f913a',
    blendColor: '#60783c',
    featherColor: '#645d52',
    depthBase: 3,
    bladeTip: '#5d8f38'
  });

  const grassOverSand = buildOrganicEdges({
    outerColor: '#528032',
    midColor: '#49752b',
    brightColor: '#62943c',
    blendColor: '#7c9149',
    featherColor: '#b39e68',
    depthBase: 4,
    bladeTip: '#6a9c42'
  });

  const dirtOverStone = buildOrganicEdges({
    outerColor: '#9b754c',
    midColor: '#8c6842',
    brightColor: '#ab845a',
    blendColor: '#8d755a',
    featherColor: '#70685c',
    depthBase: 3
  });

  const dirtOverSand = buildOrganicEdges({
    outerColor: '#9b754c',
    midColor: '#8d6943',
    brightColor: '#ab855b',
    blendColor: '#b69564',
    featherColor: '#c9aa76',
    depthBase: 4
  });

  const sandOverDirt = buildOrganicEdges({
    outerColor: '#d8b982',
    midColor: '#cfb077',
    brightColor: '#e4c895',
    blendColor: '#bfa06b',
    featherColor: '#ad8959',
    depthBase: 4
  });

  const sandOverStone = buildOrganicEdges({
    outerColor: '#d8b982',
    midColor: '#ccb078',
    brightColor: '#e4c895',
    blendColor: '#b5a079',
    featherColor: '#938876',
    depthBase: 3
  });

  // Biome-matched curved water shorelines with wet-sand/moss rim, seafoam & shallow turquoise water shelf!
  const sandOverWater = buildOrganicEdges({
    outerColor: '#d8b982',
    midColor: '#cfb077',
    brightColor: '#e3c794',
    blendColor: '#bd9a62',
    featherColor: '#a6824d',
    depthBase: 4,
    waterRim: {
      foam: '#8dd4eb',
      foamHighlight: '#dbf6ff',
      shallow: '#3585ad'
    }
  });

  const stoneOverWater = buildOrganicEdges({
    outerColor: '#7f766a',
    midColor: '#6e665b',
    brightColor: '#91887b',
    blendColor: '#605a51',
    featherColor: '#47433d',
    depthBase: 3,
    waterRim: {
      foam: '#6ab4d4',
      foamHighlight: '#bdeaff',
      shallow: '#2d7399'
    }
  });

  const bankOverWater = buildOrganicEdges({
    outerColor: '#528032',
    midColor: '#47722a',
    brightColor: '#62943c',
    blendColor: '#7d5e3f',
    featherColor: '#5c432c',
    depthBase: 3,
    waterRim: {
      foam: '#5fa8c9',
      shallow: '#2b6f94'
    }
  });

  const snowOverGrass = buildOrganicEdges({
    outerColor: '#deedf8',
    midColor: '#cde1f0',
    brightColor: '#f2f9fe',
    blendColor: '#adc6d6',
    featherColor: '#7e998a',
    depthBase: 3
  });

  const snowOverDirt = buildOrganicEdges({
    outerColor: '#deedf8',
    midColor: '#cde1f0',
    brightColor: '#f2f9fe',
    blendColor: '#bfcbd4',
    featherColor: '#a3927d',
    depthBase: 3
  });

  const snowOverStone = buildOrganicEdges({
    outerColor: '#deedf8',
    midColor: '#cde1f0',
    brightColor: '#f2f9fe',
    blendColor: '#b8c6d1',
    featherColor: '#8d9196',
    depthBase: 3
  });

  const snowOverIce = buildOrganicEdges({
    outerColor: '#deedf8',
    midColor: '#cde1f0',
    brightColor: '#f2f9fe',
    blendColor: '#a4d3ed',
    featherColor: '#83c3e3',
    depthBase: 3
  });

  return {
    variants,
    cliffWest,
    cliffEast,
    waterFrames,
    fountainFrames,
    treeCanopies,
    grassOverDirt,
    grassOverStone,
    grassOverSand,
    dirtOverStone,
    dirtOverSand,
    sandOverDirt,
    sandOverStone,
    sandOverWater,
    stoneOverWater,
    bankOverWater,
    snowOverGrass,
    snowOverDirt,
    snowOverStone,
    snowOverIce
  };
}
