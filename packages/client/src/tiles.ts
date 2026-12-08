import type { TileType } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';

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
  waterFrames: HTMLCanvasElement[];
  fountainFrames: HTMLCanvasElement[];
  treeCanopies: HTMLCanvasElement[]; // 32x40 tall detailed trees drawn over grass!
  grassOverDirt: EdgeOverlaySet;
  grassOverStone: EdgeOverlaySet;
  bankOverWater: EdgeOverlaySet;
}

function drawGrassTuft(ctx: CanvasRenderingContext2D, x: number, y: number, bright = false): void {
  px(ctx, x, y + 2, '#2b4f17', 3, 1);
  px(ctx, x - 1, y + 1, '#39691f', 1, 1);
  px(ctx, x + 1, y + 1, bright ? '#75b83c' : '#5e9c2f', 1, 1);
  px(ctx, x + 3, y + 1, '#39691f', 1, 1);
  px(ctx, x, y, bright ? '#8dd14b' : '#6cb035', 1, 2);
  px(ctx, x + 2, y, bright ? '#7ec441' : '#63a331', 1, 2);
}

function drawWildflowerCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  petal: string,
  highlight: string
): void {
  // Small dark leafy base
  px(ctx, x, y + 2, '#274a15', 5, 2);
  px(ctx, x + 1, y + 1, '#3c6e20', 3, 2);
  // Two or three vibrant pixel blossoms
  px(ctx, x, y + 1, petal, 2, 1);
  px(ctx, x + 1, y, highlight, 1, 1);
  px(ctx, x + 3, y + 1, petal, 2, 1);
  px(ctx, x + 4, y + 1, highlight, 1, 1);
  px(ctx, x + 2, y + 3, petal, 1, 1);
}

function buildGrassVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 6; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Lush sunlit 16-bit RPG meadow base
        px(ctx, 0, 0, '#497a26', 32, 32);

        // Organic dappled light/shadow patches (no grid lines)
        for (let y = 0; y < 32; y += 2) {
          for (let x = 0; x < 32; x += 2) {
            const h = hash2d(x, y, 100 + v * 37) % 100;
            if (h < 18) {
              px(ctx, x, y, '#406f20', 2, 2);
            } else if (h < 32) {
              px(ctx, x, y, '#538a2c', 2, 2);
            } else if (h < 38) {
              px(ctx, x, y, '#38621c', 1, 2);
            }
          }
        }

        // Hand-placed crisp grass blade tufts varied across 6 meadow tiles
        const tufts: Array<[number, number, boolean]> =
          v === 0
            ? [
                [4, 5, true],
                [19, 8, false],
                [10, 19, true],
                [24, 23, false]
              ]
            : v === 1
              ? [
                  [6, 12, false],
                  [22, 4, true],
                  [14, 24, true],
                  [26, 16, false]
                ]
              : v === 2
                ? [
                    [3, 18, true],
                    [20, 11, false],
                    [11, 5, false],
                    [25, 25, true]
                  ]
                : v === 3
                  ? [
                      [7, 6, false],
                      [23, 20, true],
                      [15, 13, false],
                      [4, 24, false]
                    ]
                  : v === 4
                    ? [
                        [5, 8, true],
                        [21, 14, false],
                        [10, 23, false]
                      ]
                    : [
                        [8, 7, false],
                        [24, 19, true],
                        [14, 15, false]
                      ];
        for (const [tx, ty, bright] of tufts) {
          drawGrassTuft(ctx, tx, ty, bright);
        }

        // Restrained wildflowers on only 1 in 6 tiles so meadow stays lush & calm like classic SNES RPGs
        if (v === 5) {
          drawWildflowerCluster(ctx, 18, 22, '#e69b29', '#ffe875');
        }
      })
    );
  }
  return variants;
}

function buildDirtVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm woodland packed-earth base matching classic 16-bit village trails
        px(ctx, 0, 0, '#7c4f31', 32, 32);

        // Organic soil clods & warm ochre mottling
        for (let y = 0; y < 32; y += 2) {
          for (let x = 0; x < 32; x += 2) {
            const h = hash2d(x, y, 250 + v * 53) % 100;
            if (h < 22) {
              px(ctx, x, y, '#6b4227', 2, 2);
            } else if (h < 40) {
              px(ctx, x, y, '#8f5e3b', 2, 2);
            } else if (h < 48) {
              px(ctx, x, y, '#59351f', 2, 1);
            } else if (h < 53) {
              px(ctx, x, y, '#a47049', 2, 1);
            }
          }
        }

        // Crisp rounded dirt pebbles with highlight + bottom shadow
        const pebbleCount = 5 + (v % 3);
        for (let i = 0; i < pebbleCount; i++) {
          const px0 = 2 + (hash2d(i, v, 311) % 26);
          const py0 = 2 + (hash2d(i, v, 379) % 26);
          px(ctx, px0, py0 + 2, '#472816', 3, 1);
          px(ctx, px0, py0, '#9e6d47', 3, 2);
          px(ctx, px0 + 1, py0, '#ba885e', 1, 1);
        }
      })
    );
  }
  return variants;
}

function buildStoneVariants(): HTMLCanvasElement[] {
  const variants: HTMLCanvasElement[] = [];
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm recessed stone mortar
        px(ctx, 0, 0, '#3e3832', 32, 32);

        // Hand-cut interlocking courtyard flagstones
        const stones: Array<[number, number, number, number, string]> = [
          [1, 1, 14, 9, '#736c63'],
          [16, 1, 15, 9, '#6a635b'],
          [1, 11, 9, 10, '#69625a'],
          [11, 11, 13, 10, '#787067'],
          [25, 11, 6, 10, '#6c655c'],
          [1, 22, 15, 9, '#6e675e'],
          [17, 22, 14, 9, '#756e65']
        ];

        for (let i = 0; i < stones.length; i++) {
          const [sx, sy, sw, sh, base] = stones[i];
          const shadeShift = hash2d(i, v, 409) % 3;
          const fill = shadeShift === 0 ? base : shadeShift === 1 ? '#7d756b' : '#655e56';
          // Main paver body with chamfered corners
          px(ctx, sx + 1, sy, fill, sw - 2, sh);
          px(ctx, sx, sy + 1, fill, sw, sh - 2);
          // Warm sunlit top-left bevel
          px(ctx, sx + 1, sy, '#91897d', sw - 3, 1);
          px(ctx, sx, sy + 1, '#867e73', 1, sh - 3);
          // Shaded bottom-right bevel
          px(ctx, sx + 1, sy + sh - 1, '#524c45', sw - 2, 1);
          px(ctx, sx + sw - 1, sy + 1, '#524c45', 1, sh - 2);
        }

        // Subtle courtyard moss specks in mortar seams on variants 1 & 3
        if (v === 1 || v === 3) {
          px(ctx, 15, 10, '#497528', 2, 2);
          px(ctx, 16, 10, '#669e37', 1, 1);
          px(ctx, 10, 21, '#3d6321', 2, 1);
        }
      })
    );
  }
  return variants;
}

function buildWaterFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 3; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 0, 0, '#225478', 32, 32);
        for (let y = 0; y < 32; y += 2) {
          for (let x = 0; x < 32; x += 4) {
            const wave = (x + y * 2 + f * 4) % 16;
            if (wave < 4) {
              px(ctx, x, y, '#2b6791', 3, 1);
            } else if (wave === 8) {
              px(ctx, x, y, '#1d4766', 2, 1);
            }
          }
        }
        // Animated shimmering water crests
        const shift = f * 3;
        const ripples: Array<[number, number, number]> = [
          [(4 + shift) % 24, 6, 7],
          [(18 - shift + 24) % 24, 15, 8],
          [(9 + shift) % 24, 25, 6]
        ];
        for (const [rx, ry, rw] of ripples) {
          px(ctx, rx, ry + 1, '#1a425e', rw, 1);
          px(ctx, rx, ry, '#4d98c7', rw, 1);
          px(ctx, rx + 2, ry, '#9de3ff', Math.max(2, rw - 4), 1);
        }
      })
    );
  }
  return frames;
}

function buildBridgeVariants(): HTMLCanvasElement[] {
  return [
    makeCanvas(32, 32, (ctx) => {
      // Water visible beneath bridge gaps
      px(ctx, 0, 0, '#1d4766', 32, 32);
      // Sturdy weathered oak planks (vertical planks for E-W crossing)
      for (let x = 0; x < 32; x += 6) {
        const w = Math.min(5, 32 - x);
        px(ctx, x, 3, '#7a4f2b', w, 26);
        px(ctx, x, 3, '#96653a', w - 1, 2);
        px(ctx, x, 27, '#54341a', w, 2);
        // Wood grain & iron nail heads
        px(ctx, x + 2, 7, '#664022', 1, 18);
        px(ctx, x + 1, 5, '#2b2522', 1, 1);
        px(ctx, x + 1, 25, '#2b2522', 1, 1);
      }
      // Top & bottom timber side rails with dark outline
      px(ctx, 0, 0, '#24140b', 32, 1);
      px(ctx, 0, 1, '#a37041', 32, 2);
      px(ctx, 0, 3, '#4f3018', 32, 1);
      px(ctx, 0, 28, '#4f3018', 32, 1);
      px(ctx, 0, 29, '#8f5f35', 32, 2);
      px(ctx, 0, 31, '#24140b', 32, 1);
    })
  ];
}

function buildFountainFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 2; f++) {
    frames.push(
      makeCanvas(32, 32, (ctx) => {
        // Transparent outer background so the carved stone fountain rests seamlessly on the courtyard flagstones!
        fillPixelEllipse(ctx, 16, 19, 14, 11, 'rgba(20,16,12,0.45)');
        // Carved stone outer rim
        fillPixelEllipse(ctx, 16, 17, 14, 11, '#26221e');
        fillPixelEllipse(ctx, 16, 17, 13, 10, '#968f84');
        fillPixelEllipse(ctx, 16, 17, 11, 8, '#736c63');
        // Crystal sanctuary pool
        fillPixelEllipse(ctx, 16, 17, 10, 7, '#276d9e');
        fillPixelEllipse(ctx, 16, 16, 9, 6, '#398cc2');
        // Animated water rings
        fillPixelEllipse(ctx, 16, 16, f === 0 ? 6 : 7, f === 0 ? 4 : 5, '#5fb8e8');
        fillPixelEllipse(ctx, 16, 16, f === 0 ? 4 : 5, f === 0 ? 2 : 3, '#398cc2');
        // Carved center pedestal + sparkling jet
        px(ctx, 13, 13, '#6e675f', 6, 6);
        px(ctx, 14, 12, '#a8a196', 4, 4);
        // Animated fountain water plume
        const plumeY = f === 0 ? 6 : 5;
        px(ctx, 15, plumeY, '#8de4ff', 2, 8);
        px(ctx, 15, plumeY, '#e8fbff', 1, 5);
        px(ctx, 12, plumeY + 2, '#9ce8ff', 2, 2);
        px(ctx, 18, plumeY + 2, '#9ce8ff', 2, 2);
        px(ctx, f === 0 ? 11 : 10, 12, '#d4f6ff', 1, 1);
        px(ctx, f === 0 ? 20 : 21, 11, '#d4f6ff', 1, 1);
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
        px(ctx, 0, 0, '#1e1a18', 32, 32);
        // Top cap stone face (gives crisp 2.5D depth)
        px(ctx, 1, 1, '#59524b', 30, 11);
        px(ctx, 1, 1, '#736a61', 30, 2);
        px(ctx, 1, 11, '#3b3530', 30, 1);
        px(ctx, 15, 1, '#2b2623', 1, 11);
        // Front chiseled dungeon blocks
        const blocks: Array<[number, number, number, number]> = [
          [1, 13, 14, 8],
          [16, 13, 15, 8],
          [1, 22, 8, 9],
          [10, 22, 13, 9],
          [24, 22, 7, 9]
        ];
        for (let i = 0; i < blocks.length; i++) {
          const [bx, by, bw, bh] = blocks[i];
          const shade = (i + v) % 2 === 0 ? '#453f3a' : '#3d3733';
          px(ctx, bx, by, shade, bw, bh);
          px(ctx, bx, by, '#5c544d', bw, 1);
          px(ctx, bx, by + bh - 1, '#292421', bw, 1);
        }
        if (v === 1) {
          // Subtle crack
          px(ctx, 19, 15, '#1f1b18', 1, 4);
          px(ctx, 20, 18, '#1f1b18', 2, 1);
        } else if (v === 2) {
          // Ancient moss tuft
          px(ctx, 4, 12, '#3d6326', 4, 2);
          px(ctx, 5, 11, '#588a35', 2, 1);
        }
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
        px(ctx, 0, 0, '#221f1e', 32, 32);
        const tiles: Array<[number, number, number, number]> = [
          [1, 1, 14, 14],
          [17, 1, 14, 14],
          [1, 17, 14, 14],
          [17, 17, 14, 14]
        ];
        for (let i = 0; i < tiles.length; i++) {
          const [tx, ty, tw, th] = tiles[i];
          const col = (i + v) % 2 === 0 ? '#322e2d' : '#2c2827';
          px(ctx, tx, ty, col, tw, th);
          px(ctx, tx, ty, '#3f3a38', tw - 1, 1);
          px(ctx, tx, ty + th - 1, '#1f1c1b', tw, 1);
        }
        if (v === 2) {
          px(ctx, 7, 9, '#1b1817', 3, 1);
          px(ctx, 9, 10, '#1b1817', 1, 3);
        } else if (v === 3) {
          px(ctx, 21, 22, '#3d3735', 3, 2);
          px(ctx, 22, 22, '#4f4845', 1, 1);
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
        px(ctx, 2, 2, '#314152', 28, 1);
        px(ctx, 2, 29, '#1c252f', 28, 1);
        // Subtle etched arcane diamond inlay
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
      px(ctx, 0, 0, '#2a2422', 32, 32);
      px(ctx, 1, 1, '#332c2a', 14, 14);
      px(ctx, 17, 17, '#332c2a', 14, 14);
      // Glowing molten fissure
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
 * Builds lush 32x40 layered emerald trees with exposed gnarled roots & sunlit foliage domes,
 * inspired by classic 16-bit SNES RPG forest artwork.
 */
function buildTreeCanopies(): HTMLCanvasElement[] {
  const trees: HTMLCanvasElement[] = [];

  for (let v = 0; v < 4; v++) {
    const c = makeCanvas(32, 40, (ctx) => {
      if (v === 2) {
        // Tiered woodland pine / conifer variant
        // Exposed roots & trunk
        px(ctx, 13, 28, '#5c3319', 6, 9);
        px(ctx, 14, 28, '#875029', 3, 9);
        px(ctx, 10, 35, '#6b3d1e', 4, 3);
        px(ctx, 18, 35, '#5c3319', 4, 3);
        px(ctx, 12, 36, '#995f34', 2, 2);

        // 3 scalloped conifer tiers
        const tiers: Array<[number, number, number]> = [
          [26, 12, 6],
          [18, 10, 6],
          [10, 7, 6]
        ];
        for (const [cy, rx, ry] of tiers) {
          fillPixelEllipse(ctx, 16, cy + 2, rx, ry, '#1c4720');
          fillPixelEllipse(ctx, 16, cy, rx - 1, ry - 1, '#2c6b29');
          fillPixelEllipse(ctx, 15, cy - 1, rx - 3, ry - 2, '#438f31');
          fillPixelEllipse(ctx, 14, cy - 2, Math.max(2, rx - 6), Math.max(2, ry - 3), '#67b83c');
        }
        return;
      }

      // Classic lush rounded 16-bit oak tree with splayed gnarly roots!
      // Gnarled trunk & roots
      px(ctx, 12, 26, '#5c341a', 8, 10);
      px(ctx, 13, 26, '#874f28', 5, 9);
      px(ctx, 14, 26, '#a86939', 2, 8);
      // Splayed left, middle, right roots hugging the grass
      px(ctx, 8, 34, '#6e3e1e', 5, 3);
      px(ctx, 9, 34, '#9c6033', 3, 2);
      px(ctx, 7, 36, '#4f2b14', 3, 2);
      px(ctx, 19, 34, '#5e3419', 5, 3);
      px(ctx, 19, 34, '#874f28', 3, 2);
      px(ctx, 22, 36, '#472612', 3, 2);
      px(ctx, 14, 35, '#8f552b', 4, 3);
      px(ctx, 15, 35, '#ad6e3d', 2, 2);

      // Deep shaded lower canopy skirt
      fillPixelEllipse(ctx, 16, 22, 13, 10, '#1a4220');
      fillPixelEllipse(ctx, 9, 23, 6, 5, '#1d4a22');
      fillPixelEllipse(ctx, 23, 23, 6, 5, '#1a401f');

      // Mid forest green multi-lobe body
      fillPixelEllipse(ctx, 16, 17, 13, 11, '#2b6b28');
      fillPixelEllipse(ctx, 8, 18, 6, 6, '#2d7029');
      fillPixelEllipse(ctx, 24, 18, 6, 6, '#266124');
      fillPixelEllipse(ctx, 16, 11, 10, 8, '#327a2c');

      // Lush emerald sunlit foliage clusters
      const shiftX = v === 1 ? 1 : v === 3 ? -1 : 0;
      fillPixelEllipse(ctx, 14 + shiftX, 14, 9, 7, '#469931');
      fillPixelEllipse(ctx, 10, 17, 5, 4, '#3e8a2d');
      fillPixelEllipse(ctx, 21, 16, 5, 4, '#3b852b');
      fillPixelEllipse(ctx, 15 + shiftX, 10, 8, 5, '#59b338');

      // Bright yellow-green crown highlights & leafy texture dots
      fillPixelEllipse(ctx, 14 + shiftX, 8, 5, 3, '#78c942');
      px(ctx, 12 + shiftX, 7, '#99e05a', 4, 1);
      px(ctx, 10, 12, '#78c942', 3, 2);
      px(ctx, 19, 11, '#6abf3b', 3, 2);
      px(ctx, 7, 17, '#59b338', 2, 2);
      px(ctx, 22, 18, '#469931', 2, 2);

      // Leaf-clump shadow crevices for hand-painted pixel texture
      px(ctx, 11, 19, '#1f4f22', 2, 1);
      px(ctx, 17, 20, '#1f4f22', 3, 1);
      px(ctx, 13, 14, '#2b6b28', 2, 1);
      px(ctx, 20, 15, '#266124', 2, 1);

      if (v === 3) {
        // Subtle tiny golden/pink orchard blossoms
        px(ctx, 11, 13, '#ffe478', 2, 1);
        px(ctx, 19, 10, '#ffe478', 1, 1);
        px(ctx, 15, 17, '#ffd166', 2, 1);
      }
    });

    applyPixelOutline(c, '#152613');
    trees.push(c);
  }
  return trees;
}

/**
 * Generates scalloped organic edge transition overlays so grass overhangs dirt roads & stone curbs
 * seamlessly without harsh square tile seams!
 */
function buildScallopedEdges(
  outerColor: string,
  midColor: string,
  brightColor: string,
  lipShadow: string,
  depthBase: number
): EdgeOverlaySet {
  const wave = [3, 4, 5, 4, 3, 2, 3, 5, 6, 5, 3, 3, 4, 5, 4, 3, 2, 4, 5, 4, 3, 3, 5, 6, 4, 3, 2, 3, 4, 5, 4, 3];

  const makeSide = (dir: 'n' | 's' | 'e' | 'w') =>
    makeCanvas(32, 32, (ctx) => {
      for (let i = 0; i < 32; i++) {
        const d = Math.max(2, wave[i] + depthBase - 4);
        for (let k = 0; k <= d; k++) {
          let col = outerColor;
          if (k === d) col = lipShadow;
          else if (k === d - 1) col = midColor;
          else if ((i + k) % 5 === 0 && k < d - 1) col = brightColor;
          else if ((i * 3 + k) % 7 === 0) col = midColor;

          if (dir === 'n') px(ctx, i, k, col);
          else if (dir === 's') px(ctx, i, 31 - k, col);
          else if (dir === 'w') px(ctx, k, i, col);
          else px(ctx, 31 - k, i, col);
        }
      }
    });

  const makeCorner = (cx: number, cy: number) =>
    makeCanvas(32, 32, (ctx) => {
      const r = depthBase + 2;
      for (let y = 0; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist <= r) {
            const col =
              dist >= r - 1 ? lipShadow : dist >= r - 2.2 ? midColor : (x + y) % 4 === 0 ? brightColor : outerColor;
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
  for (let v = 0; v < 4; v++) {
    variants.push(
      makeCanvas(32, 32, (ctx) => {
        // Warm golden sunlit desert sand base
        px(ctx, 0, 0, '#d6ab67', 32, 32);
        for (let y = 0; y < 32; y += 2) {
          for (let x = 0; x < 32; x += 2) {
            const h = hash2d(x, y, 710 + v * 41) % 100;
            if (h < 22) {
              px(ctx, x, y, '#c79954', 2, 2);
            } else if (h < 38) {
              px(ctx, x, y, '#e3bc78', 2, 2);
            } else if (h < 44) {
              px(ctx, x, y, '#b58645', 2, 1);
            }
          }
        }
        // Subtle wind-swept dune ripple crests
        const ry1 = 6 + (v * 5) % 14;
        const ry2 = 20 + (v * 3) % 8;
        px(ctx, 3 + v * 2, ry1, '#efd091', 12, 1);
        px(ctx, 4 + v * 2, ry1 + 1, '#b58645', 10, 1);
        px(ctx, 14 - v * 2, ry2, '#efd091', 11, 1);
        px(ctx, 15 - v * 2, ry2 + 1, '#b58645', 9, 1);
        // Warm desert pebbles on variant 2
        if (v === 2) {
          px(ctx, 22, 11, '#8c6230', 3, 2);
          px(ctx, 22, 11, '#b88c52', 2, 1);
          px(ctx, 8, 25, '#8c6230', 2, 2);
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
        // Crisp alpine powder snow with pale glacial blue shading
        px(ctx, 0, 0, '#dceaf5', 32, 32);
        for (let y = 0; y < 32; y += 2) {
          for (let x = 0; x < 32; x += 2) {
            const h = hash2d(x, y, 820 + v * 47) % 100;
            if (h < 20) {
              px(ctx, x, y, '#c4d9eb', 2, 2);
            } else if (h < 36) {
              px(ctx, x, y, '#edf6fc', 2, 2);
            } else if (h < 42) {
              px(ctx, x, y, '#aec7de', 2, 1);
            }
          }
        }
        // Soft sculpted snowdrift ridges & frost crystal glints
        const dy = 8 + (v * 6) % 14;
        px(ctx, 4 + v, dy, '#ffffff', 11, 2);
        px(ctx, 5 + v, dy + 2, '#b3cce3', 10, 1);
        px(ctx, 18 - v, (dy + 13) % 26 + 2, '#ffffff', 9, 1);
        px(ctx, 24, 6 + v * 4, '#ffffff', 1, 1);
        px(ctx, 7, 22 - v * 2, '#99d5f5', 1, 1);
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
        // Translucent glacial blue frozen lake ice
        px(ctx, 0, 0, '#6db6db', 32, 32);
        for (let y = 0; y < 32; y += 2) {
          for (let x = 0; x < 32; x += 2) {
            const h = hash2d(x, y, 910 + v * 53) % 100;
            if (h < 22) {
              px(ctx, x, y, '#58a0c7', 2, 2);
            } else if (h < 38) {
              px(ctx, x, y, '#85c8eb', 2, 2);
            }
          }
        }
        // Diagonal crystalline sheen streaks
        for (let i = 0; i < 8; i++) {
          px(ctx, 4 + i + v * 3, 6 + i, '#d9f4ff', 2, 1);
          px(ctx, 16 + i - v * 2, 18 + i, '#bae6fd', 2, 1);
        }
        // Subtle hairline fracture
        if (v === 1) {
          px(ctx, 12, 10, '#3e7da3', 1, 5);
          px(ctx, 13, 14, '#3e7da3', 4, 1);
          px(ctx, 16, 15, '#e0f7ff', 1, 3);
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
    ['tree', grass], // Base ground under tree is grass; 32x40 canopy draws in the Y-sorted scenery layer!
    ['wall', wall],
    ['floor_crypt', crypt],
    ['floor_sanctum', sanctum],
    ['lava_crack', lava],
    ['fountain', fountainFrames],
    ['sand', sand],
    ['snow', snow],
    ['ice', ice]
  ]);

  const grassOverDirt = buildScallopedEdges('#497a26', '#355c1c', '#6fb339', '#3d2415', 4);
  const grassOverStone = buildScallopedEdges('#497a26', '#355c1c', '#69ab35', '#2e2924', 3);
  const bankOverWater = buildScallopedEdges('#5c3c24', '#3d2616', '#497a26', '#16354d', 4);

  return {
    variants,
    waterFrames,
    fountainFrames,
    treeCanopies,
    grassOverDirt,
    grassOverStone,
    bankOverWater
  };
}
