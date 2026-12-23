import type { TileType } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';

/** Shared warm espresso-charcoal ink matching Heroes, NPCs, Cottages, and Fences. */
const WORLD_OUTLINE = '#1c140f';

export interface EdgeOverlaySet {
  n: HTMLCanvasElement;
  s: HTMLCanvasElement;
  e: HTMLCanvasElement;
  w: HTMLCanvasElement;
  nw: HTMLCanvasElement;
  ne: HTMLCanvasElement;
  sw: HTMLCanvasElement;
  se: HTMLCanvasElement;
}

export interface TileAtlas {
  variants: Map<TileType, HTMLCanvasElement[]>;
  cliffWest: HTMLCanvasElement[];
  cliffEast: HTMLCanvasElement[];
  waterFrames: HTMLCanvasElement[];
  shallowWaterFrames: HTMLCanvasElement[];
  shoreFoamFrames: EdgeOverlaySet[];
  fountainFrames: HTMLCanvasElement[];
  treeCanopies: HTMLCanvasElement[]; // 44x56 towering sculpted trees drawn over grass!
  grassOverDirt: EdgeOverlaySet;
  grassOverStone: EdgeOverlaySet;
  grassOverSand: EdgeOverlaySet;
  pathOverSand: EdgeOverlaySet;
  sandOverStone: EdgeOverlaySet;
  snowOverStone: EdgeOverlaySet;
  snowOverGrass: EdgeOverlaySet;
  dirtOverStone: EdgeOverlaySet;
  bankOverWater: EdgeOverlaySet;
  sandBankOverWater: EdgeOverlaySet;
}

/** Delicate 1px meadow grass wisp (2- or 3-blade) grounded cleanly on calm turf. */
function drawGrassTuft(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bright = false,
  compact = false
): void {
  const rootCol = '#355c1e';
  const midCol = bright ? '#67a13b' : '#588c31';
  const tipCol = bright ? '#85bf4b' : '#6ea83e';
  if (compact) {
    px(ctx, x, y + 2, rootCol, 2, 1);
    px(ctx, x, y + 1, midCol, 1, 1);
    px(ctx, x - 1, y, tipCol, 1, 1);
    px(ctx, x + 1, y + 1, midCol, 1, 1);
    px(ctx, x + 2, y, tipCol, 1, 1);
    return;
  }
  px(ctx, x, y + 2, rootCol, 3, 1);
  px(ctx, x - 1, y + 1, '#416e24', 1, 1);
  px(ctx, x, y + 1, midCol, 1, 1);
  px(ctx, x + 1, y + 1, tipCol, 1, 1);
  px(ctx, x + 2, y + 1, midCol, 1, 1);
  px(ctx, x, y, tipCol, 1, 1);
  px(ctx, x + 2, y, bright ? '#7cb545' : '#669e38', 1, 1);
}

/** Subtle tiny ground clover/buttercup blossom embedded in rare grass tiles. */
function drawMeadowAccentBlossom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  petal: string,
  highlight: string
): void {
  px(ctx, x, y + 2, '#2d4f19', 4, 1);
  px(ctx, x + 1, y + 1, '#427024', 2, 1);
  px(ctx, x, y + 1, petal, 2, 1);
  px(ctx, x + 1, y, highlight, 1, 1);
  px(ctx, x + 3, y + 1, petal, 1, 1);
}

function buildGrassVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  // Calm, cohesive storybook meadow turf — broad painterly swells instead of noisy 2x2 static
  const swells: Array<Array<[number, number, number, number, string]>> = [
    [
      [10, 11, 7, 5, '#558733'],
      [23, 21, 6, 4, '#477329'],
      [19, 8, 5, 3, '#48752a']
    ],
    [
      [20, 10, 7, 5, '#558733'],
      [9, 22, 6, 4, '#477329'],
      [15, 16, 5, 3, '#528230']
    ],
    [
      [12, 20, 7, 5, '#558733'],
      [22, 10, 6, 4, '#477329'],
      [7, 9, 4, 3, '#48752a']
    ],
    [
      [18, 18, 7, 5, '#558733'],
      [9, 10, 6, 4, '#477329'],
      [24, 24, 4, 3, '#528230']
    ],
    [
      [15, 12, 8, 5, '#548532'],
      [22, 23, 5, 4, '#477329'],
      [8, 20, 5, 3, '#48752a']
    ],
    [
      [11, 14, 6, 5, '#558733'],
      [21, 19, 6, 4, '#477329'],
      [17, 7, 5, 3, '#528230']
    ]
  ];

  const tuftLayouts: Array<Array<[number, number, boolean, boolean]>> = [
    [
      [6, 7, true, false],
      [21, 14, false, true],
      [12, 23, false, false]
    ],
    [
      [8, 16, false, true],
      [22, 6, true, false],
      [16, 25, true, true]
    ],
    [
      [5, 20, true, true],
      [19, 10, false, false],
      [25, 23, false, true]
    ],
    [
      [9, 7, false, false],
      [23, 19, true, false]
    ],
    [
      [6, 10, true, true],
      [18, 22, false, false],
      [25, 11, false, true]
    ],
    [
      [8, 8, false, true],
      [23, 14, true, true]
    ]
  ];

  for (let v = 0; v < 6; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Calm sunlit RPG meadow base (harmonizes with Valenhold cottages & hero armor)
        px(ctx, 0, 0, '#4e7d2e', 32, 32);

        // Soft organic sunlight & shade contours (kept inside tile interior for seamless tiling)
        for (const [cx, cy, rx, ry, col] of swells[v]) {
          fillPixelEllipse(ctx, cx, cy, rx, ry, col);
        }

        // Restrained 1px organic blade flecks for subtle tactile grain (never blocky noise)
        for (let i = 0; i < 6; i++) {
          const gx = 2 + (hash2d(i, v, 131) % 28);
          const gy = 2 + (hash2d(i, v, 173) % 28);
          px(ctx, gx, gy, i % 2 === 0 ? '#5c9137' : '#416b25', 1, 1);
        }

        // Hand-placed delicate 1px grass wisps
        for (const [tx, ty, bright, compact] of tuftLayouts[v]) {
          drawGrassTuft(ctx, tx, ty, bright, compact);
        }

        // Rare tiny buttercup accent on only 1 in 6 tiles so meadows stay serene & readable
        if (v === 5) {
          drawMeadowAccentBlossom(ctx, 16, 22, '#e8a838', '#fff099');
        }
      })
    );
  }
  return variants;
}

function buildDirtVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  // Smooth warm packed-earth medieval village trails — calm backdrop that lets characters & slashes pop
  const earthContours: Array<Array<[number, number, number, number, string]>> = [
    [
      [11, 10, 8, 4, '#956a44'],
      [22, 22, 7, 4, '#805836'],
      [16, 17, 6, 3, '#916742']
    ],
    [
      [20, 9, 8, 4, '#956a44'],
      [10, 21, 8, 4, '#805836'],
      [18, 25, 5, 3, '#845b38']
    ],
    [
      [13, 19, 8, 4, '#956a44'],
      [21, 11, 7, 4, '#805836'],
      [8, 9, 5, 3, '#916742']
    ],
    [
      [17, 13, 8, 4, '#956a44'],
      [10, 24, 6, 3, '#805836'],
      [23, 21, 6, 4, '#845b38']
    ]
  ];

  const pebbleLayouts: Array<Array<[number, number, number]>> = [
    [
      [7, 13, 3],
      [22, 7, 2],
      [18, 24, 3]
    ],
    [
      [12, 8, 2],
      [24, 18, 3],
      [6, 25, 2]
    ],
    [
      [9, 22, 3],
      [20, 14, 2]
    ],
    [
      [6, 9, 2],
      [16, 19, 3],
      [25, 25, 2]
    ]
  ];

  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm packed-earth base harmonized with cottage timbering & sandstone plazas
        px(ctx, 0, 0, '#8c623e', 32, 32);

        // Soft sculpted earth contours (zero 2x2 static)
        for (const [cx, cy, rx, ry, col] of earthContours[v]) {
          fillPixelEllipse(ctx, cx, cy, rx, ry, col);
        }

        // Subtle sunlit packed-soil wisps & gentle trail depressions
        for (let i = 0; i < 6; i++) {
          const sx = 2 + (hash2d(i, v, 263) % 26);
          const sy = 2 + (hash2d(i, v, 293) % 28);
          px(ctx, sx, sy, i % 3 === 0 ? '#a3774f' : '#785131', i % 2 === 0 ? 2 : 1, 1);
        }

        // Crisp 1px hand-sculpted trail pebbles
        for (const [px0, py0, pw] of pebbleLayouts[v]) {
          px(ctx, px0, py0 + 2, '#5c3b22', pw, 1);
          px(ctx, px0, py0, '#a67b54', pw, 2);
          px(ctx, px0, py0, '#c4996e', Math.max(1, pw - 1), 1);
        }
      })
    );
  }
  return variants;
}

function buildStoneVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];

  // 4 genuinely distinct interlocking Valenhold sandstone-slate flagstone layouts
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

  const stoneTones = ['#787166', '#70695e', '#80796d', '#696258'];

  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm recessed sandstone-earth mortar matching cottage foundations
        px(ctx, 0, 0, '#4a433b', 32, 32);

        const stones = layouts[v];
        for (let i = 0; i < stones.length; i++) {
          const [sx, sy, sw, sh, toneIdx] = stones[i];
          const fill = stoneTones[(toneIdx + v) % stoneTones.length];

          // Chamfered flagstone body
          px(ctx, sx + 1, sy, fill, sw - 2, sh);
          px(ctx, sx, sy + 1, fill, sw, sh - 2);

          // Soft warm sunlit top-left bevel
          px(ctx, sx + 1, sy, '#948c80', Math.max(1, sw - 3), 1);
          px(ctx, sx, sy + 1, '#877f74', 1, Math.max(1, sh - 3));

          // Grounded warm lower-right edge shade
          px(ctx, sx + 1, sy + sh - 1, '#585148', Math.max(1, sw - 2), 1);
          px(ctx, sx + sw - 1, sy + 1, '#585148', 1, Math.max(1, sh - 2));

          // Occasional subtle 1px wear speck or pitted chip on broad flagstones
          if (sw >= 12 && sh >= 8 && (i + v) % 3 === 0) {
            const wx = sx + 3 + (hash2d(i, v, 431) % Math.max(2, sw - 6));
            const wy = sy + 2 + (hash2d(i, v, 463) % Math.max(2, sh - 4));
            px(ctx, wx, wy, '#625b52', 2, 1);
            px(ctx, wx, wy + 1, '#898176', 1, 1);
          }
        }

        // Subtle weathering hairline crack on variant 2
        if (v === 2) {
          px(ctx, 7, 14, '#524b43', 2, 1);
          px(ctx, 9, 15, '#524b43', 1, 2);
          px(ctx, 10, 17, '#524b43', 2, 1);
        }

        // Restrained mortar moss sprigs tucked into seams on variants 1 & 3
        if (v === 1) {
          px(ctx, 19, 13, '#436e26', 2, 2);
          px(ctx, 19, 13, '#679c3a', 1, 1);
          px(ctx, 11, 22, '#3c6322', 2, 1);
        } else if (v === 3) {
          px(ctx, 14, 9, '#436e26', 2, 2);
          px(ctx, 15, 9, '#679c3a', 1, 1);
          px(ctx, 19, 21, '#3c6322', 2, 1);
        }
      })
    );
  }
  return variants;
}

function buildWaterFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 4; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        // Deep sapphire-cerulean ocean/lake body (hue-shifted shadows toward rich indigo-teal)
        px(ctx, 0, 0, '#1d537a', 32, 32);
        // Smooth undulating depth caustics (4-frame phase shift for silky flow)
        for (let y = 0; y < 32; y += 4) {
          const bandShift = (f * 4 + Math.floor(y / 4) * 5) % 24;
          px(ctx, (bandShift + 1) % 24, y, '#266794', 9, 2);
          px(ctx, (bandShift + 11) % 24, y + 1, '#2d75a6', 5, 1);
          px(ctx, (bandShift + 15) % 24, y + 2, '#174466', 8, 1);
        }
        // Subtle submerged caustic shimmer meshes
        const shift = f * 4;
        const ripples: Array<[number, number, number]> = [
          [(3 + shift) % 23, 5, 8],
          [(18 - shift + 24) % 23, 14, 9],
          [(8 + shift) % 23, 24, 7]
        ];
        for (const [rx, ry, rw] of ripples) {
          px(ctx, rx, ry + 1, '#153d5c', rw, 1);
          px(ctx, rx, ry, '#4ca0d4', rw, 1);
          px(ctx, rx + 2, ry, '#a8e6ff', Math.max(2, rw - 4), 1);
          px(ctx, rx + 3, ry, '#e8fbff', Math.max(1, rw - 6), 1);
        }
      })
    );
  }
  return frames;
}

function buildShallowWaterFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 4; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        // Translucent sunlit turquoise-aquamarine shallows (Sea of Stars / coastal lagoon glow!)
        px(ctx, 0, 0, '#2c7e9c', 32, 32);
        // Soft sunlit sandy-lagoon subsurface caustic bands
        for (let y = 0; y < 32; y += 4) {
          const bandShift = (f * 4 + Math.floor(y / 4) * 6) % 24;
          px(ctx, (bandShift + 2) % 24, y, '#3896b3', 10, 2);
          px(ctx, (bandShift + 13) % 24, y + 1, '#4fb2c9', 6, 1);
          px(ctx, (bandShift + 16) % 24, y + 2, '#246b87', 7, 1);
        }
        // Crisp crystalline sunlit ripple crests + delicate pebble glints below
        const shift = f * 4;
        const ripples: Array<[number, number, number]> = [
          [(4 + shift) % 22, 6, 8],
          [(17 - shift + 24) % 22, 16, 8],
          [(9 + shift) % 22, 25, 7]
        ];
        for (const [rx, ry, rw] of ripples) {
          px(ctx, rx, ry + 1, '#236680', rw, 1);
          px(ctx, rx, ry, '#72cee0', rw, 1);
          px(ctx, rx + 2, ry, '#cef6ff', Math.max(2, rw - 4), 1);
        }
      })
    );
  }
  return frames;
}

function buildBridgeVariants(): HTMLCanvasElement[] {
  return [
    makeCanvas(32, 32, (ctx) => {
      // Water visible beneath plank gaps
      px(ctx, 0, 0, '#1e4c6e', 32, 32);
      // Warm cottage-matching oak timber planks
      for (let x = 0; x < 32; x += 6) {
        const w = Math.min(5, 32 - x);
        px(ctx, x, 3, '#82522b', w, 26);
        px(ctx, x, 3, '#a66e41', w - 1, 2);
        px(ctx, x, 27, '#59361a', w, 2);
        // Wood grain & forged iron nail heads
        px(ctx, x + 2, 7, '#694020', 1, 18);
        px(ctx, x + 1, 5, WORLD_OUTLINE, 1, 1);
        px(ctx, x + 1, 25, WORLD_OUTLINE, 1, 1);
        px(ctx, x + 3, 5, '#8c857d', 1, 1);
      }
      // Top & bottom timber side rails with crisp warm ink outline
      px(ctx, 0, 0, WORLD_OUTLINE, 32, 1);
      px(ctx, 0, 1, '#b37b4b', 32, 2);
      px(ctx, 0, 3, '#543218', 32, 1);
      px(ctx, 0, 28, '#543218', 32, 1);
      px(ctx, 0, 29, '#966136', 32, 2);
      px(ctx, 0, 31, WORLD_OUTLINE, 32, 1);
    })
  ];
}

function buildFountainFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 2; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        // Soft grounded shadow onto courtyard flagstones
        fillPixelEllipse(ctx, 16, 19, 14, 11, 'rgba(28,20,15,0.42)');
        // Warm ink rim & carved Valenhold sandstone-slate basin
        fillPixelEllipse(ctx, 16, 17, 14, 11, WORLD_OUTLINE);
        fillPixelEllipse(ctx, 16, 17, 13, 10, '#968f83');
        fillPixelEllipse(ctx, 16, 18, 12, 9, '#756e64');
        fillPixelEllipse(ctx, 15, 16, 12, 9, '#aba396');
        // Crystal sanctuary pool
        fillPixelEllipse(ctx, 16, 17, 10, 7, '#266d9e');
        fillPixelEllipse(ctx, 16, 16, 9, 6, '#3b90c7');
        // Animated water rings
        fillPixelEllipse(ctx, 16, 16, f === 0 ? 6 : 7, f === 0 ? 4 : 5, '#68c2f0');
        fillPixelEllipse(ctx, 16, 16, f === 0 ? 4 : 5, f === 0 ? 2 : 3, '#3b90c7');
        // Carved center pedestal with dark outline trim
        px(ctx, 12, 13, WORLD_OUTLINE, 8, 7);
        px(ctx, 13, 13, '#736c62', 6, 6);
        px(ctx, 14, 12, '#b3aba0', 4, 4);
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
          px(ctx, 4, 12, '#3d6625', 4, 2);
          px(ctx, 5, 11, '#5d9137', 2, 1);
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
        // Dark earthy crevice foundation
        px(ctx, 0, 0, '#2c241d', 32, 32);
        // Lush meadow-green grassy crown capping the top ridge
        px(ctx, 0, 0, '#4e7d2e', 32, 10);
        px(ctx, 0, 0, '#62963b', 32, 3);
        px(ctx, 0, 8, '#3b6321', 32, 2);
        // Scalloped turf overhangs spilling slightly onto the rock ledge
        const overhangs = v % 2 === 0 ? [2, 9, 17, 25] : [4, 12, 20, 27];
        for (const ox of overhangs) {
          px(ctx, ox, 9, '#4e7d2e', 4, 2);
          px(ctx, ox + 1, 11, '#365b1e', 2, 1);
        }
        // Stratified weathered limestone & boulder cliff face
        const ledges: Array<[number, number, number, number, string, string]> = [
          [1, 11, 13, 9, '#7a6c5b', '#938370'],
          [15, 11, 16, 10, '#6b5e4f', '#857563'],
          [1, 21, 9, 9, '#625648', '#796a5a'],
          [11, 22, 12, 8, '#736555', '#8c7c69'],
          [24, 22, 7, 8, '#5c5043', '#756757']
        ];
        for (const [bx, by, bw, bh, body, hi] of ledges) {
          px(ctx, bx, by, body, bw, bh);
          px(ctx, bx, by, hi, bw, 1);
          px(ctx, bx, by + bh - 1, '#3b322a', bw, 1);
        }
        // Natural rock fissures, moss tufts & tiny highland wildflowers
        if (v === 0) {
          px(ctx, 6, 4, '#facc15', 2, 2);
          px(ctx, 21, 15, '#3b322a', 1, 4);
          px(ctx, 22, 18, '#3b322a', 2, 1);
        } else if (v === 1) {
          px(ctx, 13, 12, '#4a7a2c', 4, 2);
          px(ctx, 14, 14, '#365b1e', 2, 1);
          px(ctx, 24, 3, '#e2e8f0', 2, 2);
        } else if (v === 2) {
          px(ctx, 3, 18, '#4a7a2c', 3, 2);
          px(ctx, 18, 25, '#3b322a', 3, 1);
          px(ctx, 9, 5, '#fb7185', 2, 1);
        } else {
          px(ctx, 26, 13, '#4e7d2e', 3, 2);
          px(ctx, 7, 14, '#9e8e7a', 3, 1);
        }
        // Soft mossy soil shadow at bottom edge
        px(ctx, 0, 30, '#2e261f', 32, 2);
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
        // Continuous weathered limestone bedrock face spanning top-to-bottom seamlessly
        px(ctx, 0, 0, '#2c241d', 32, 32);
        const isWest = side === 'west';
        const grassX = isWest ? 0 : 21;
        const grassEdgeX = isWest ? 9 : 21;
        const overhangX = isWest ? 10 : 19;
        const rockStartX = isWest ? 11 : 1;
        const rockW = 20;

        // Lush highland meadow shoulder running vertically along the outer map edge
        px(ctx, grassX, 0, '#4e7d2e', 11, 32);
        px(ctx, isWest ? 0 : 28, 0, '#62963b', 4, 32);
        px(ctx, grassEdgeX, 0, '#3b6321', 2, 32);
        const tufts = v % 2 === 0 ? [3, 13, 24] : [6, 17, 27];
        for (const ty of tufts) {
          px(ctx, overhangX, ty, '#4e7d2e', 3, 4);
          px(ctx, isWest ? overhangX + 2 : overhangX - 1, ty + 1, '#365b1e', 1, 2);
        }

        // Continuous stratified limestone face running cleanly downward with zero horizontal stripes
        const blocks: Array<[number, number, number, number, string, string]> = [
          [rockStartX, 1, 10, 14, '#7a6c5b', '#938370'],
          [rockStartX + 10, 1, rockW - 10, 10, '#6b5e4f', '#857563'],
          [rockStartX, 16, 8, 15, '#625648', '#796a5a'],
          [rockStartX + 9, 12, rockW - 9, 19, '#736555', '#8c7c69']
        ];
        for (const [bx, by, bw, bh, body, hi] of blocks) {
          px(ctx, bx, by, body, bw, bh);
          px(ctx, bx, by, hi, bw, 1);
          px(ctx, bx + bw - 1, by, '#3b322a', 1, bh);
        }

        // Subtle wildflowers & rock moss accents
        if (v === 0) {
          px(ctx, isWest ? 3 : 26, 8, '#facc15', 2, 2);
          px(ctx, rockStartX + 4, 19, '#4a7a2c', 3, 2);
        } else if (v === 1) {
          px(ctx, isWest ? 4 : 25, 22, '#e2e8f0', 2, 2);
          px(ctx, rockStartX + 12, 6, '#3b322a', 1, 4);
        } else if (v === 2) {
          px(ctx, isWest ? 2 : 27, 15, '#fb7185', 2, 2);
          px(ctx, rockStartX + 11, 24, '#4a7a2c', 3, 2);
        } else {
          px(ctx, rockStartX + 3, 7, '#9e8e7a', 3, 1);
          px(ctx, rockStartX + 14, 17, '#4e7d2e', 2, 3);
        }

        // Crisp dark ground shadow kissing the inner meadow grass edge
        px(ctx, isWest ? 30 : 0, 0, '#2e261f', 2, 32);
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
 * Helper: paints a gnarled cottage-oak tree trunk & splayed twisting roots with deep canopy
 * cast shadow, 1px vertical bark fissures, root moss, and meadow grass blades hugging the roots.
 */
function drawGnarledTrunk44(
  ctx: CanvasRenderingContext2D,
  barkDark: string,
  barkMid: string,
  barkHi: string,
  rootY = 51
): void {
  // Core trunk column (x=17..26, y=33..rootY)
  px(ctx, 17, 33, barkDark, 10, rootY - 32);
  px(ctx, 18, 33, barkMid, 7, rootY - 32);
  px(ctx, 19, 34, barkHi, 3, rootY - 34);

  // Splayed organic left, center & right root claws hugging the meadow turf
  px(ctx, 12, rootY - 3, barkDark, 6, 4);
  px(ctx, 13, rootY - 3, barkMid, 4, 2);
  px(ctx, 14, rootY - 3, barkHi, 2, 1);
  px(ctx, 10, rootY - 1, barkDark, 4, 3);
  px(ctx, 11, rootY - 1, barkMid, 2, 1);

  px(ctx, 26, rootY - 3, barkDark, 6, 4);
  px(ctx, 26, rootY - 3, barkMid, 3, 2);
  px(ctx, 30, rootY - 1, barkDark, 4, 3);

  px(ctx, 19, rootY - 1, barkMid, 6, 4);
  px(ctx, 20, rootY - 1, barkHi, 3, 2);
  px(ctx, 23, rootY, barkDark, 2, 3);

  // Crisp 1px vertical bark fissures & root knot crevices
  px(ctx, 21, 37, WORLD_OUTLINE, 1, 9);
  px(ctx, 24, 39, '#331c0d', 1, 8);
  px(ctx, 18, 43, '#331c0d', 1, 5);
  px(ctx, 15, rootY - 1, '#331c0d', 2, 1);
  px(ctx, 27, rootY - 1, '#331c0d', 2, 1);

  // Deep cool canopy shadow directly under the lower foliage skirt
  px(ctx, 17, 33, '#2b190d', 10, 4);
  px(ctx, 18, 37, '#3d2312', 8, 2);

  // Subtle moss tucked into root hollow + delicate grass blades anchoring roots to the ground
  px(ctx, 16, rootY - 2, '#3d6923', 2, 2);
  px(ctx, 16, rootY - 2, '#629937', 1, 1);
  px(ctx, 11, rootY + 1, '#3d6923', 2, 2);
  px(ctx, 12, rootY, '#6ea63c', 1, 2);
  px(ctx, 29, rootY + 1, '#3d6923', 2, 2);
  px(ctx, 30, rootY, '#629937', 1, 2);
  px(ctx, 22, rootY + 2, '#4a7a28', 2, 1);
}

/**
 * Helper: paints a lush sculpted leafy bough cluster with deep underside shadow, mid woodland
 * volume, sunlit top-left crown, and crisp dark interior bough crevice for true 16-bit depth.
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
  fillPixelEllipse(ctx, cx, cy + 1, rx, ry, deep);
  fillPixelEllipse(ctx, cx, cy, rx, Math.max(2, ry - 1), dark);
  fillPixelEllipse(ctx, cx - 1, cy - 1, Math.max(2, rx - 1), Math.max(2, ry - 2), mid);
  fillPixelEllipse(ctx, cx - 1, cy - 2, Math.max(2, rx - 3), Math.max(1, ry - 3), hi);
  if (bright && rx >= 5 && ry >= 4) {
    px(ctx, cx - Math.floor(rx * 0.45), cy - Math.floor(ry * 0.55), bright, Math.max(2, rx - 4), 1);
    px(ctx, cx - Math.floor(rx * 0.3), cy - Math.floor(ry * 0.55) + 1, bright, Math.max(1, rx - 5), 1);
  }
}

/**
 * Builds towering 44x56 sculpted 16-bit RPG trees (exact 32px/tile 1:1 texel density matching
 * our 48x48 Heroes, NPCs & Valenhold Cottages) with warm #1c140f outlines, interior bough crevices,
 * notched leafy silhouettes, gnarled fissured bark, and splayed roots grounded in meadow grass.
 */
function buildTreeCanopies(): HTMLCanvasElement[] {
  const trees: HTMLCanvasElement[] = [];

  for (let v = 0; v < 4; v++) {
    const c = makeCanvas(44, 56, (ctx) => {
      if (v === 2) {
        // Variant 2: Towering Sculpted Woodland Pine / Conifer with 4 tiered jagged needle boughs
        drawGnarledTrunk44(ctx, '#4a2614', '#6b3a1f', '#8c502d', 52);

        const tiers: Array<[number, number, number]> = [
          [35, 16, 6],
          [26, 14, 6],
          [17, 11, 6],
          [9, 7, 5]
        ];
        for (let t = 0; t < tiers.length; t++) {
          const [cy, rx, ry] = tiers[t];
          // Shaded evergreen under-bough
          fillPixelEllipse(ctx, 22, cy + 2, rx, ry, '#173822');
          fillPixelEllipse(ctx, 22, cy, rx - 1, ry - 1, '#24542f');
          // Hanging notched pine bough tips across lower skirt
          for (let bx = 22 - rx + 2; bx <= 22 + rx - 3; bx += 4) {
            px(ctx, bx, cy + ry - 1, '#173822', 2, 3);
            px(ctx, bx, cy + ry - 2, '#2d6636', 2, 2);
          }
          // Sunlit pine needle terraces & top-left rim highlights
          fillPixelEllipse(ctx, 21, cy - 1, Math.max(3, rx - 3), Math.max(2, ry - 2), '#3b7d3e');
          fillPixelEllipse(ctx, 20, cy - 2, Math.max(2, rx - 5), Math.max(1, ry - 3), '#5da14a');
          px(ctx, 20 - Math.max(1, Math.floor(rx * 0.35)), cy - ry + 2, '#82c45e', Math.max(2, rx - 4), 1);
          // Crisp dark interior tier overhang crease separating bough tiers
          if (t < tiers.length - 1) {
            px(ctx, 22 - rx + 5, cy - ry + 1, '#13291a', (rx - 5) * 2, 1);
          }
        }
        // Pointed sunlit pine leader spire
        px(ctx, 21, 3, '#3b7d3e', 2, 3);
        px(ctx, 21, 2, '#82c45e', 1, 2);
        return;
      }

      // Variants 0, 1, 3: Towering hand-sculpted Valenhold & Meadow Oaks!
      drawGnarledTrunk44(ctx, '#4d2c15', '#734522', '#996034', 52);

      // Variant-specific emerald palettes for rich natural forest variety
      const deep = v === 1 ? '#18381d' : '#1b3e1f';
      const dark = v === 1 ? '#224f24' : '#265927';
      const mid = v === 1 ? '#336e2a' : '#3a7d2e';
      const hi = v === 1 ? '#4d9134' : '#56a139';
      const bright = v === 1 ? '#72b543' : '#7ec449';
      const crownTip = v === 1 ? '#93cf59' : '#a1de62';
      const sx = v === 1 ? -1 : v === 3 ? 1 : 0;

      // 1. Deep lower canopy skirt (gives weight & casts shadow onto the trunk)
      fillPixelEllipse(ctx, 22, 32, 16, 9, deep);
      fillPixelEllipse(ctx, 11, 32, 8, 6, deep);
      fillPixelEllipse(ctx, 33, 32, 8, 6, deep);

      // 2. Main structural mid-forest volume
      fillPixelEllipse(ctx, 22, 24, 17, 13, dark);
      fillPixelEllipse(ctx, 10, 26, 8, 7, dark);
      fillPixelEllipse(ctx, 34, 26, 8, 7, dark);
      fillPixelEllipse(ctx, 22 + sx, 14, 13, 9, dark);

      // 3. Sculpted lower & flank leafy bough clusters
      drawSculptedBough(ctx, 11, 28, 7, 5, deep, dark, mid, hi);
      drawSculptedBough(ctx, 33, 28, 7, 5, deep, dark, mid, hi);
      drawSculptedBough(ctx, 22, 30, 8, 5, deep, dark, mid, hi);

      // 4. Sculpted mid-crown leafy boughs (overlapping with crisp dark crevices beneath!)
      drawSculptedBough(ctx, 14 + sx, 20, 8, 6, deep, dark, mid, hi, bright);
      drawSculptedBough(ctx, 30 + sx, 21, 8, 6, deep, dark, mid, hi, bright);
      drawSculptedBough(ctx, 22 + sx, 22, 9, 6, deep, dark, mid, hi, bright);

      // 5. High sunlit top crown boughs
      drawSculptedBough(ctx, 17 + sx, 12, 7, 5, dark, mid, hi, bright, crownTip);
      drawSculptedBough(ctx, 27 + sx, 13, 7, 5, dark, mid, hi, bright, crownTip);
      drawSculptedBough(ctx, 22 + sx, 9, 8, 5, dark, mid, hi, bright, crownTip);

      // 6. Explicit crisp dark interior bough-crevice arcs (signature sculpted 16-bit depth!)
      px(ctx, 11, 25, deep, 4, 1);
      px(ctx, 15, 26, deep, 3, 1);
      px(ctx, 27, 26, deep, 5, 1);
      px(ctx, 18, 17, '#1e4721', 4, 1);
      px(ctx, 25, 18, '#1e4721', 4, 1);
      px(ctx, 15, 34, WORLD_OUTLINE, 3, 1);
      px(ctx, 26, 34, WORLD_OUTLINE, 3, 1);

      // 7. Hand-placed outer leafy silhouette puffs breaking geometric oval curves
      px(ctx, 5, 25, dark, 2, 3);
      px(ctx, 6, 23, mid, 2, 2);
      px(ctx, 37, 25, dark, 2, 3);
      px(ctx, 36, 22, mid, 2, 2);
      px(ctx, 14 + sx, 6, hi, 3, 2);
      px(ctx, 27 + sx, 7, mid, 3, 2);
      px(ctx, 20 + sx, 4, bright, 4, 2);
      px(ctx, 19 + sx, 5, crownTip, 3, 1);

      // 8. Leaf-dapple texture glints
      px(ctx, 11, 18, bright, 2, 1);
      px(ctx, 28, 15, bright, 2, 1);
      px(ctx, 20, 20, bright, 2, 1);
      px(ctx, 9, 27, hi, 2, 1);
      px(ctx, 32, 27, hi, 2, 1);

      // Variant 3: Charming sunlit Valenhold Orchard Oak blossoms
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

/**
 * Generates soft organic curved edge transition overlays so meadow grass overhangs dirt trails
 * and stone plazas with delicate 1px blades and gentle earthy shadows (no boxy sawtooth borders!).
 */
function buildScallopedEdges(
  outerColor: string,
  midColor: string,
  brightColor: string,
  lipShadow: string,
  depthBase: number,
  bladeTip?: string
): EdgeOverlaySet {
  // Smooth organic rounded meadow wave (avoids harsh triangular teeth)
  const wave = [2, 3, 3, 4, 4, 3, 2, 2, 3, 4, 5, 4, 3, 2, 2, 3, 4, 4, 3, 2, 2, 3, 3, 4, 4, 3, 2, 2, 3, 4, 3, 2];

  const plot = (ctx: CanvasRenderingContext2D, dir: 'n' | 's' | 'e' | 'w', i: number, k: number, col: string) => {
    if (k < 0 || k > 31) return;
    if (dir === 'n') px(ctx, i, k, col);
    else if (dir === 's') px(ctx, i, 31 - k, col);
    else if (dir === 'w') px(ctx, k, i, col);
    else px(ctx, 31 - k, i, col);
  };

  const makeSide = (dir: 'n' | 's' | 'e' | 'w') =>
    makeCanvas(32, 32, (ctx) => {
      for (let i = 0; i < 32; i++) {
        const d = Math.max(1, wave[i] + depthBase - 3);
        for (let k = 0; k <= d; k++) {
          let col = outerColor;
          if (k === d) col = lipShadow;
          else if (k === d - 1) col = midColor;
          else if (k === d - 2 && (i + k) % 3 === 0) col = brightColor;
          else if ((i * 5 + k) % 11 === 0) col = midColor;
          plot(ctx, dir, i, k, col);
        }
        // Subtle 1px overhanging meadow blade tips on crest peaks for organic blending
        if (bladeTip && wave[i] >= 4 && i % 4 === 2) {
          plot(ctx, dir, i, d, bladeTip);
          plot(ctx, dir, i, d + 1, lipShadow);
        }
      }
    });

  const makeCorner = (cx: number, cy: number) =>
    makeCanvas(32, 32, (ctx) => {
      const r = depthBase + 1.5;
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist <= r) {
            const col =
              dist >= r - 0.9
                ? lipShadow
                : dist >= r - 1.9
                  ? midColor
                  : (x + y) % 5 === 0
                    ? brightColor
                    : outerColor;
            px(ctx, x, y, col);
          }
        }
      }
    });

  return {
    n: makeSide('n'),
    s: makeSide('s'),
    e: makeSide('e'),
    w: makeSide('w'),
    nw: makeCorner(0, 0),
    ne: makeCorner(31, 0),
    sw: makeCorner(0, 31),
    se: makeCorner(31, 31)
  };
}

function buildSandVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  const swells: Array<Array<[number, number, number, number, string]>> = [
    [
      [11, 10, 9, 4, '#e3be7a'],
      [22, 22, 8, 4, '#c99d59']
    ],
    [
      [20, 11, 8, 4, '#e3be7a'],
      [10, 21, 9, 4, '#c99d59']
    ],
    [
      [13, 19, 9, 4, '#e3be7a'],
      [21, 9, 7, 4, '#c99d59']
    ],
    [
      [17, 14, 8, 4, '#e3be7a'],
      [9, 24, 7, 3, '#c99d59']
    ]
  ];

  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm golden desert sand base (zero 2x2 static)
        px(ctx, 0, 0, '#d9b16c', 32, 32);
        for (const [cx, cy, rx, ry, col] of swells[v]) {
          fillPixelEllipse(ctx, cx, cy, rx, ry, col);
        }
        // Subtle wind-swept dune ripple crests
        const ry1 = 6 + ((v * 5) % 13);
        const ry2 = 20 + ((v * 3) % 8);
        px(ctx, 4 + v * 2, ry1, '#f0d397', 11, 1);
        px(ctx, 5 + v * 2, ry1 + 1, '#ba8c4a', 9, 1);
        px(ctx, 15 - v * 2, ry2, '#f0d397', 10, 1);
        px(ctx, 16 - v * 2, ry2 + 1, '#ba8c4a', 8, 1);
        // Sculpted warm desert pebbles on variant 2
        if (v === 2) {
          px(ctx, 22, 11, '#7d5628', 3, 2);
          px(ctx, 22, 11, '#b88c52', 2, 1);
          px(ctx, 22, 10, '#e3be7a', 1, 1);
          px(ctx, 8, 25, '#7d5628', 2, 2);
          px(ctx, 8, 25, '#c29457', 1, 1);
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

function buildShoreFoamFrames(): EdgeOverlaySet[] {
  const frames: EdgeOverlaySet[] = [];
  for (let f = 0; f < 3; f++) {
    const wave = [2, 3, 3, 4, 3, 2, 2, 3, 4, 4, 3, 2, 1, 2, 3, 4, 3, 2, 2, 3, 4, 3, 2, 1, 2, 3, 4, 4, 3, 2, 2, 3];
    const foamOffset = f === 0 ? 4 : f === 1 ? 5 : 4;
    const plot = (ctx: CanvasRenderingContext2D, dir: 'n' | 's' | 'e' | 'w', i: number, k: number, col: string) => {
      if (k < 0 || k > 31) return;
      if (dir === 'n') px(ctx, i, k, col);
      else if (dir === 's') px(ctx, i, 31 - k, col);
      else if (dir === 'w') px(ctx, k, i, col);
      else px(ctx, 31 - k, i, col);
    };
    const makeSide = (dir: 'n' | 's' | 'e' | 'w') =>
      makeCanvas(32, 32, (ctx) => {
        for (let i = 0; i < 32; i++) {
          const idx = (i + f * 5) % 32;
          const crest = foamOffset + Math.floor(wave[idx] * 0.55);
          // Translucent turquoise undertow ribbon
          plot(ctx, dir, i, crest - 1, 'rgba(136, 224, 240, 0.35)');
          // Crisp animated white-aqua lapping seafoam crest
          if ((i + f * 3) % 7 !== 0) {
            plot(ctx, dir, i, crest, 'rgba(232, 251, 255, 0.72)');
          }
          if (wave[idx] >= 4 && (i + f) % 3 === 0) {
            plot(ctx, dir, i, crest + 1, 'rgba(255, 255, 255, 0.86)');
          }
          // Trailing seafoam bubbles further out
          if (f === 1 && (i * 5 + 3) % 13 === 0) {
            plot(ctx, dir, i, crest + 3, 'rgba(220, 248, 255, 0.45)');
          }
        }
      });
    const makeCorner = (cx: number, cy: number) =>
      makeCanvas(32, 32, (ctx) => {
        const r = foamOffset + 2.2;
        for (let y = 0; y < 32; y++) {
          for (let x = 0; x < 32; x++) {
            const dist = Math.hypot(x - cx, y - cy);
            if (Math.abs(dist - r) <= 0.75 && (x + y + f) % 3 !== 0) {
              px(ctx, x, y, 'rgba(236, 252, 255, 0.72)');
            }
          }
        }
      });
    frames.push({
      n: makeSide('n'),
      s: makeSide('s'),
      e: makeSide('e'),
      w: makeSide('w'),
      nw: makeCorner(0, 0),
      ne: makeCorner(31, 0),
      sw: makeCorner(0, 31),
      se: makeCorner(31, 31)
    });
  }
  return frames;
}

export function buildTileAtlas(): TileAtlas {
  const grass = buildGrassVariants();
  const path = buildDirtVariants();
  const stone = buildStoneVariants();
  const waterFrames = buildWaterFrames();
  const shallowWaterFrames = buildShallowWaterFrames();
  const shoreFoamFrames = buildShoreFoamFrames();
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

  // Organic hue-shifted transitions eliminating hard square tile seams across every Lutik biome!
  const grassOverDirt = buildScallopedEdges('#4e7d2e', '#3b6321', '#699e3c', '#634126', 3, '#588c31');
  const grassOverStone = buildScallopedEdges('#4e7d2e', '#3b6321', '#679c3a', '#403932', 2, '#558730');
  const grassOverSand = buildScallopedEdges('#4e7d2e', '#3c6622', '#6fa640', '#a67f46', 4, '#639938');
  const pathOverSand = buildScallopedEdges('#8c623e', '#744f30', '#a3774f', '#b58d52', 3);
  const sandOverStone = buildScallopedEdges('#d9b16c', '#c49854', '#ebd098', '#5e564c', 2);
  const snowOverStone = buildScallopedEdges('#deedf8', '#c6dcf0', '#ffffff', '#525b66', 3);
  const snowOverGrass = buildScallopedEdges('#deedf8', '#c4dcee', '#ffffff', '#3d5e37', 3);
  const dirtOverStone = buildScallopedEdges('#8c623e', '#785233', '#9c7049', '#574f46', 2);
  const bankOverWater = buildScallopedEdges('#6e4a2c', '#4f321c', '#4e7d2e', '#1e5e78', 3);
  const sandBankOverWater = buildScallopedEdges('#cfa35e', '#ad8140', '#ebd098', '#2c7e9c', 4);

  return {
    variants,
    cliffWest,
    cliffEast,
    waterFrames,
    shallowWaterFrames,
    shoreFoamFrames,
    fountainFrames,
    treeCanopies,
    grassOverDirt,
    grassOverStone,
    grassOverSand,
    pathOverSand,
    sandOverStone,
    snowOverStone,
    snowOverGrass,
    dirtOverStone,
    bankOverWater,
    sandBankOverWater
  };
}
