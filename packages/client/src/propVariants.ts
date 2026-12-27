import type { PropKind } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';

const O = '#1c140f';

/**
 * Shared handcrafted bulging oak-barrel helper used across barrel_cluster variants
 * so every barrel arrangement shares cohesive 16-bit curved stave shading and iron hoops.
 */
function drawBulgingOakBarrel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  bellyW: number,
  h: number,
  opts: { shadeShift?: boolean; openWater?: boolean; chalkStripe?: boolean } = {}
): void {
  const { shadeShift = false, openWater = false, chalkStripe = false } = opts;
  const woodHi = shadeShift ? '#a86f3c' : '#c2854c';
  const woodLit = shadeShift ? '#8f592c' : '#a66b38';
  const woodMid = shadeShift ? '#6e421f' : '#824f26';
  const woodShade = shadeShift ? '#4f2d14' : '#5c3517';
  const woodDark = '#381e0c';

  for (let r = 0; r < h; r++) {
    const t = h <= 1 ? 0.5 : r / (h - 1);
    const bulge = Math.sin(t * Math.PI);
    const rowW = Math.round(bellyW - 2 + bulge * 2);
    const x0 = Math.round(cx - rowW / 2);
    const y = topY + r;
    px(ctx, x0, y, woodMid, rowW, 1);
    px(ctx, x0, y, woodLit, Math.max(2, Math.round(rowW * 0.44)), 1);
    px(ctx, x0 + 1, y, woodHi, Math.max(1, Math.round(rowW * 0.2)), 1);
    px(ctx, x0 + Math.round(rowW * 0.68), y, woodShade, Math.max(2, Math.ceil(rowW * 0.32)), 1);
    px(ctx, x0 + rowW - 1, y, woodDark, 1, 1);

    px(ctx, x0 + Math.round(rowW * 0.28), y, woodShade, 1, 1);
    px(ctx, x0 + Math.round(rowW * 0.54), y, woodShade, 1, 1);
    px(ctx, x0 + Math.round(rowW * 0.78), y, woodDark, 1, 1);
  }

  for (const hoopFrac of [0.27, 0.72]) {
    const hy = topY + Math.round(h * hoopFrac);
    const rowW = Math.round(bellyW - 2 + Math.sin(hoopFrac * Math.PI) * 2);
    const x0 = Math.round(cx - rowW / 2);
    px(ctx, x0, hy, '#2a2e36', rowW, 2);
    px(ctx, x0 + 2, hy + 1, '#23272e', Math.max(2, rowW - 4), 2);
    px(ctx, x0 + 1, hy, '#687382', Math.max(2, Math.round(rowW * 0.28)), 1);
    px(ctx, x0 + 3, hy + 1, '#94a3b8', 1, 1);
  }

  if (chalkStripe) {
    px(ctx, cx - 2, topY + Math.round(h * 0.48), '#e6dec8', 4, 1);
    px(ctx, cx - 1, topY + Math.round(h * 0.48) + 1, '#c7bea8', 2, 1);
  }

  const rimRx = Math.max(4, Math.floor((bellyW - 2) / 2));
  fillPixelEllipse(ctx, cx, topY + 1, rimRx, 3, '#3b210e');
  fillPixelEllipse(ctx, cx, topY + 1, rimRx - 1, 2, '#c99059');
  if (openWater) {
    fillPixelEllipse(ctx, cx, topY + 1, Math.max(2, rimRx - 2), 2, '#2b6f99');
    px(ctx, cx - 2, topY + 1, '#7dd3fc', 3, 1);
    px(ctx, cx + 1, topY + 2, '#bae6fd', 2, 1);
  } else {
    fillPixelEllipse(ctx, cx, topY + 1, Math.max(2, rimRx - 2), 1, '#8c582b');
    px(ctx, cx - rimRx + 2, topY, '#4d2b13', Math.max(2, (rimRx - 2) * 2), 1);
    px(ctx, cx - rimRx + 3, topY + 1, '#5e3618', Math.max(2, (rimRx - 3) * 2), 1);
  }
}

function buildFlowerVariants(
  base: HTMLCanvasElement,
  petalDark: string,
  petal: string,
  hi: string,
  center: string
): HTMLCanvasElement[] {
  const drawBloom = (ctx: CanvasRenderingContext2D, fx: number, fy: number, small = false) => {
    px(ctx, fx - 1, fy + 2, '#1d3b14', small ? 4 : 5, 2);
    px(ctx, fx, fy + 1, '#3f7827', 3, 2);
    px(ctx, fx + 1, fy + 2, '#67a63c', 1, 1);
    if (small) {
      px(ctx, fx, fy, petalDark, 3, 2);
      px(ctx, fx, fy - 1, petal, 3, 2);
      px(ctx, fx, fy - 1, hi, 1, 1);
      px(ctx, fx + 1, fy, center, 1, 1);
      return;
    }
    px(ctx, fx - 2, fy + 2, '#2f5e1e', 2, 1);
    px(ctx, fx + 3, fy + 2, '#2f5e1e', 2, 1);
    px(ctx, fx - 1, fy, petalDark, 5, 1);
    px(ctx, fx, fy + 1, petalDark, 3, 1);
    px(ctx, fx, fy - 1, petal, 3, 2);
    px(ctx, fx - 1, fy, petal, 2, 1);
    px(ctx, fx, fy - 1, hi, 2, 1);
    px(ctx, fx + 1, fy, center, 1, 1);
  };

  // Variant 1: Tight lush meadow bouquet cluster (5 varied blossoms)
  const v1 = makeCanvas(32, 32, (ctx) => {
    px(ctx, 9, 17, '#2d5c1e', 14, 6);
    px(ctx, 11, 16, '#48822e', 10, 4);
    drawBloom(ctx, 12, 14, false);
    drawBloom(ctx, 19, 15, false);
    drawBloom(ctx, 15, 20, false);
    drawBloom(ctx, 8, 19, true);
    drawBloom(ctx, 22, 20, true);
  });

  // Variant 2: Asymmetric diagonal trailing drift (3 blooms + petite buds)
  const v2 = makeCanvas(32, 32, (ctx) => {
    drawBloom(ctx, 6, 12, true);
    drawBloom(ctx, 14, 16, false);
    drawBloom(ctx, 22, 22, false);
    px(ctx, 19, 12, '#3d6e22', 3, 2);
    px(ctx, 20, 11, hi, 2, 1);
    px(ctx, 9, 23, '#3d6e22', 3, 2);
    px(ctx, 10, 22, petal, 2, 1);
  });

  // Variant 3: Stemmed twin hero blooms with leafy shoots
  const v3 = makeCanvas(32, 32, (ctx) => {
    px(ctx, 11, 15, '#2b571d', 2, 9);
    px(ctx, 19, 13, '#2b571d', 2, 11);
    px(ctx, 8, 21, '#3d6e22', 16, 3);
    px(ctx, 10, 20, '#5a9434', 12, 2);
    drawBloom(ctx, 10, 13, false);
    drawBloom(ctx, 19, 11, false);
    drawBloom(ctx, 15, 20, true);
  });

  return [base, v1, v2, v3];
}

/**
 * Builds rich handcrafted multi-variant sprite catalogs for every repeating natural & world prop
 * (fallen logs, tree stumps, driftwood/twigs/wreckage, ferns/sedges, wildflowers, oak barrels,
 * cargo crates, lily pads, ruin pillars, and stone waymarkers) so outdoor scenes feel organic
 * and hand-placed rather than copy-pasted.
 */
export function buildPropVariants(
  baseProps: Map<PropKind, HTMLCanvasElement>
): Map<PropKind, HTMLCanvasElement[]> {
  const variants = new Map<PropKind, HTMLCanvasElement[]>();
  const getBase = (kind: PropKind): HTMLCanvasElement | undefined => baseProps.get(kind);

  // ── 1. FALLEN LOGS (4 radically different fallen trunks!) ──
  const baseLog = getBase('fallen_log');
  if (baseLog) {
    // Variant 1: Pale papery Silver Birch fallen hollow log with dark lenticels & creeping ivy
    const logBirch = applyPixelOutline(
      makeCanvas(48, 32, (ctx) => {
        for (let sx = 0; sx < 35; sx++) {
          const x = 6 + sx;
          const yTop = 16 + (sx < 14 ? 0 : 1);
          const yBot = 26 + (sx < 22 ? 0 : -1);
          const h = yBot - yTop;
          px(ctx, x, yTop, '#c7c1b4', 1, h);
          px(ctx, x, yTop, '#ebe6da', 1, Math.max(2, Math.floor(h * 0.45)));
          px(ctx, x, yBot - 3, '#8f897d', 1, 3);
          px(ctx, x, yBot - 1, '#666158', 1, 1);
        }
        // Signature dark horizontal birch bark lenticel bands
        for (const [lx, ly, lw] of [
          [11, 18, 4],
          [18, 21, 5],
          [26, 18, 4],
          [32, 22, 4],
          [15, 24, 3]
        ]) {
          px(ctx, lx, ly, '#36312c', lw, 1);
        }
        // Hollow dark interior cut on right end + splintered bark curl on left
        fillPixelEllipse(ctx, 40, 21, 3, 4, '#a69f92');
        fillPixelEllipse(ctx, 40, 21, 2, 3, '#211812');
        px(ctx, 4, 19, '#d9d3c5', 4, 4);
        px(ctx, 5, 19, '#f5f1e6', 2, 2);
        // Trailing emerald ivy vine wrapping around the white birch bark
        px(ctx, 19, 15, '#2b5e24', 5, 3);
        px(ctx, 20, 15, '#589e3c', 3, 2);
        px(ctx, 22, 18, '#36732b', 3, 4);
        px(ctx, 24, 21, '#589e3c', 4, 3);
        px(ctx, 27, 23, '#2b5e24', 4, 3);
      }),
      O
    );

    // Variant 2: Moss-blanketed diagonally-canted cedar trunk with forked branch & sprouting fern
    const logMossy = applyPixelOutline(
      makeCanvas(48, 32, (ctx) => {
        for (let sx = 0; sx < 32; sx++) {
          const x = 8 + sx;
          const slope = Math.round(sx * 0.14);
          const yTop = 14 + slope;
          const yBot = 24 + slope;
          px(ctx, x, yTop, '#4d321c', 1, yBot - yTop);
          px(ctx, x, yTop, '#754e2e', 1, 4);
          px(ctx, x, yBot - 3, '#331f0f', 1, 3);
        }
        // Forked upper snag branch jutting upward-left
        for (let i = 0; i < 9; i++) {
          px(ctx, 18 - i, 15 - Math.round(i * 0.55), '#593a21', 3, 3);
          px(ctx, 18 - i, 15 - Math.round(i * 0.55), '#8c603a', 2, 1);
        }
        // Thick lush emerald moss blanket draping over two-thirds of the trunk
        px(ctx, 14, 14, '#24521f', 19, 5);
        px(ctx, 16, 13, '#44822e', 15, 4);
        px(ctx, 18, 13, '#6eb043', 9, 2);
        px(ctx, 25, 19, '#2d6325', 6, 3);
        // Tiny sprouting woodland fern frond growing out of the mossy bark
        px(ctx, 27, 10, '#3b782b', 2, 4);
        px(ctx, 25, 11, '#5da33e', 3, 2);
        px(ctx, 29, 11, '#5da33e', 3, 2);
        px(ctx, 27, 9, '#84c454', 2, 2);
      }),
      O
    );

    // Variant 3: Sun-bleached silver-grey split driftwood log with golden exposed heartwood splinters
    const logDrift = applyPixelOutline(
      makeCanvas(48, 32, (ctx) => {
        for (let sx = 0; sx < 35; sx++) {
          const x = 6 + sx;
          const yTop = 17 + (sx > 18 ? 1 : 0);
          const yBot = 26;
          px(ctx, x, yTop, '#7d7569', 1, yBot - yTop);
          px(ctx, x, yTop, '#a69d8e', 1, 3);
          px(ctx, x, yTop, '#c2b9aa', 1, 1);
          px(ctx, x, yBot - 3, '#524c44', 1, 3);
        }
        // Lengthwise split revealing warm golden-tan inner heartwood!
        px(ctx, 14, 18, '#b5844c', 16, 3);
        px(ctx, 16, 18, '#d4a66c', 11, 1);
        px(ctx, 12, 22, '#3d3832', 11, 1);
        px(ctx, 27, 23, '#3d3832', 8, 1);
        // Splintered cracked ends & resting shore pebbles beside trunk
        px(ctx, 3, 20, '#948b7e', 4, 3);
        px(ctx, 40, 19, '#8c8376', 5, 3);
        px(ctx, 42, 22, '#696258', 3, 2);
        px(ctx, 11, 25, '#8a8275', 4, 3);
        px(ctx, 12, 25, '#b5ada0', 2, 1);
      }),
      O
    );

    variants.set('fallen_log', [baseLog, logBirch, logMossy, logDrift]);
  }

  // ── 2. TREE STUMPS (4 distinct stumps!) ──
  const baseStump = getBase('stump');
  if (baseStump) {
    // Variant 1: Tall jagged lightning-snapped hollow deadwood snag
    const stumpSnag = applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 10, '#59371e', 14, 18);
        px(ctx, 10, 11, '#80512d', 5, 16);
        px(ctx, 19, 11, '#3d2412', 4, 16);
        // Jagged splintered spire top
        px(ctx, 10, 6, '#704524', 4, 6);
        px(ctx, 11, 6, '#9c663a', 2, 4);
        px(ctx, 18, 8, '#59371e', 4, 4);
        // Dark split vertical hollow crack
        px(ctx, 14, 12, '#1f1209', 4, 10);
        px(ctx, 15, 14, '#120a05', 2, 7);
        // Splayed roots gripping ground
        px(ctx, 5, 25, '#472a15', 6, 4);
        px(ctx, 6, 25, '#704524', 3, 2);
        px(ctx, 21, 25, '#3b2210', 6, 4);
        px(ctx, 13, 26, '#6e4322', 6, 3);
      }),
      O
    );

    // Variant 2: Low ancient mossy stump with shelf mushrooms & sprouting green sapling twig!
    const stumpMossy = applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 6, 19, '#54351c', 20, 9);
        px(ctx, 7, 20, '#784e2b', 7, 7);
        px(ctx, 20, 20, '#3b2412', 5, 7);
        px(ctx, 4, 25, '#452b16', 5, 4);
        px(ctx, 23, 25, '#362010', 5, 4);
        // Thick mossy velvet cap blanketing top of ancient stump
        fillPixelEllipse(ctx, 16, 19, 10, 4, '#24521f');
        fillPixelEllipse(ctx, 15, 18, 8, 3, '#44822e');
        fillPixelEllipse(ctx, 14, 17, 5, 2, '#6eb043');
        // Warm amber-cream woodland bracket fungi on shaded side
        px(ctx, 19, 22, '#9e622b', 5, 2);
        px(ctx, 20, 21, '#e6cc9c', 4, 2);
        // Fresh living sapling shoot sprouting off the old stump!
        px(ctx, 12, 12, '#5c381a', 2, 6);
        px(ctx, 9, 10, '#36732b', 4, 3);
        px(ctx, 10, 9, '#6eb043', 3, 2);
        px(ctx, 14, 11, '#36732b', 4, 3);
        px(ctx, 15, 10, '#84c454', 2, 2);
      }),
      O
    );

    // Variant 3: Pale Silver Birch cut stump with dark lenticels & pale cream heartwood
    const stumpBirch = applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 15, '#9e988c', 16, 13);
        px(ctx, 9, 16, '#ded9cc', 8, 11);
        px(ctx, 10, 16, '#f5f1e6', 4, 10);
        px(ctx, 20, 16, '#757066', 4, 11);
        // Birch lenticel dashes
        px(ctx, 10, 20, '#36312c', 4, 1);
        px(ctx, 16, 23, '#36312c', 4, 1);
        px(ctx, 11, 25, '#36312c', 3, 1);
        // Pale roots
        px(ctx, 5, 25, '#9e988c', 5, 4);
        px(ctx, 6, 25, '#ded9cc', 3, 2);
        px(ctx, 22, 25, '#757066', 5, 4);
        // Fresh cut light birch heartwood top
        fillPixelEllipse(ctx, 16, 15, 8, 4, '#857f73');
        fillPixelEllipse(ctx, 16, 15, 7, 3, '#e8d4b0');
        fillPixelEllipse(ctx, 16, 15, 4, 2, '#c4a474');
        fillPixelEllipse(ctx, 16, 15, 2, 1, '#f2e4c9');
      }),
      O
    );

    variants.set('stump', [baseStump, stumpSnag, stumpMossy, stumpBirch]);
  }

  // ── 3. TWIGS, DRIFTWOOD & WRECK DEBRIS (4 distinct coastal ground scatters!) ──
  const baseDebris = getBase('wreck_debris');
  if (baseDebris) {
    // Variant 1: Sun-bleached forked driftwood branch, twigs & tiny coastal seashells
    const debrisDriftwood = makeCanvas(44, 30, (ctx) => {
      fillPixelEllipse(ctx, 22, 21, 14, 4, 'rgba(135, 108, 66, 0.20)');
      // Main curved bleached-silver driftwood branch
      for (let i = 0; i < 22; i++) {
        const bx = 9 + i;
        const by = 18 - Math.round(Math.sin(i * 0.18) * 3);
        px(ctx, bx, by, '#787064', 2, 3);
        px(ctx, bx, by, '#b5ada0', 2, 1);
      }
      // Forking twig shoot & stray small sticks
      for (let i = 0; i < 9; i++) {
        px(ctx, 21 + i, 15 - Math.round(i * 0.4), '#8f8679', 2, 2);
        px(ctx, 21 + i, 15 - Math.round(i * 0.4), '#c7bfb0', 1, 1);
      }
      px(ctx, 12, 22, '#6e4726', 8, 2);
      px(ctx, 13, 22, '#9c693c', 5, 1);
      // Tiny creamy coastal seashells & smooth shore pebbles
      px(ctx, 28, 22, '#f2e8d4', 3, 2);
      px(ctx, 29, 22, '#d4b895', 1, 1);
      px(ctx, 16, 12, '#e8dec8', 2, 2);
      px(ctx, 24, 23, '#8f877b', 3, 2);
    });

    // Variant 2: Shattered oak barrel staves, snapped iron hoop & tangled sea kelp
    const debrisStaves = makeCanvas(44, 30, (ctx) => {
      fillPixelEllipse(ctx, 22, 21, 14, 4, 'rgba(135, 108, 66, 0.22)');
      // Tangled dark sea kelp ribbon
      px(ctx, 10, 17, '#27592d', 12, 3);
      px(ctx, 13, 16, '#488c43', 7, 2);
      px(ctx, 22, 19, '#27592d', 9, 3);
      // Curved broken iron hoop half-buried in sand
      px(ctx, 17, 13, '#333842', 11, 2);
      px(ctx, 15, 15, '#333842', 3, 4);
      px(ctx, 27, 15, '#333842', 3, 5);
      px(ctx, 18, 13, '#7b8796', 5, 1);
      // Two splintered curved oak barrel staves
      for (let i = 0; i < 14; i++) {
        px(ctx, 12 + i, 22 - Math.round(i * 0.2), '#6e421f', 2, 3);
        px(ctx, 12 + i, 22 - Math.round(i * 0.2), '#a66b38', 2, 1);
      }
      px(ctx, 24, 15, '#7a4a24', 9, 2);
      px(ctx, 25, 15, '#b37640', 6, 1);
    });

    // Variant 3: Broken timber spar, torn cream-and-navy sail scrap & coiled rope
    const debrisSailScrap = makeCanvas(44, 30, (ctx) => {
      fillPixelEllipse(ctx, 22, 21, 15, 4, 'rgba(135, 108, 66, 0.22)');
      // Torn triangular canvas sail scrap crumpled on sand
      px(ctx, 14, 14, '#e6dcc5', 14, 7);
      px(ctx, 12, 17, '#d4c7ac', 12, 5);
      px(ctx, 16, 16, '#28548a', 9, 3);
      px(ctx, 18, 16, '#3b6fad', 5, 1);
      // Snapped wooden yardarm pin across corner of sail scrap
      for (let i = 0; i < 16; i++) {
        px(ctx, 18 + i, 12 + Math.round(i * 0.45), '#6b3e1d', 3, 2);
        px(ctx, 18 + i, 12 + Math.round(i * 0.45), '#a36836', 2, 1);
      }
      // Small tangled rope loop
      px(ctx, 9, 20, '#b5945e', 5, 4);
      px(ctx, 10, 21, '#785d36', 3, 2);
    });

    variants.set('wreck_debris', [baseDebris, debrisDriftwood, debrisStaves, debrisSailScrap]);
  }

  // ── 4. FERNS, SEDGES & WOODLAND GROUND FOLIAGE (4 distinct sprays!) ──
  const baseFern = getBase('fern');
  if (baseFern) {
    // Variant 1: Broad scalloped woodland hosta / bracken leaves with center veins & dew highlights
    const fernBroad = makeCanvas(32, 32, (ctx) => {
      fillPixelEllipse(ctx, 16, 23, 7, 3, 'rgba(20, 38, 15, 0.20)');
      // Left scalloped hosta leaf + pointed tip
      fillPixelEllipse(ctx, 11, 19, 5, 3, '#234d1b');
      fillPixelEllipse(ctx, 11, 18, 4, 2, '#3d7a29');
      px(ctx, 5, 19, '#3d7a29', 2, 1);
      px(ctx, 9, 17, '#6eb043', 3, 1);
      px(ctx, 10, 19, '#2b5e20', 3, 1);
      // Right scalloped hosta leaf + pointed tip
      fillPixelEllipse(ctx, 21, 19, 5, 3, '#234d1b');
      fillPixelEllipse(ctx, 21, 18, 4, 2, '#3d7a29');
      px(ctx, 25, 19, '#3d7a29', 2, 1);
      px(ctx, 20, 17, '#6eb043', 3, 1);
      px(ctx, 19, 19, '#2b5e20', 3, 1);
      // Upright center hosta plume
      fillPixelEllipse(ctx, 16, 14, 5, 4, '#2d5e22');
      fillPixelEllipse(ctx, 16, 13, 4, 3, '#539434');
      px(ctx, 15, 11, '#85c752', 2, 2);
      px(ctx, 15, 15, '#2d5e22', 2, 2);
    });

    // Variant 2: Upright wispy meadow sedge / wild grass plume clump with golden seed tips
    const fernSedge = makeCanvas(32, 32, (ctx) => {
      fillPixelEllipse(ctx, 16, 23, 6, 2, 'rgba(20, 38, 15, 0.18)');
      const blades: Array<[number, number, number, number]> = [
        [10, 14, -3, 9],
        [13, 12, -1, 11],
        [16, 11, 0, 12],
        [19, 13, 1, 10],
        [22, 15, 3, 8]
      ];
      for (const [bx, topY, lean, h] of blades) {
        for (let i = 0; i < h; i++) {
          const frac = 1 - i / h;
          const x = bx + Math.round(frac * frac * lean);
          const y = topY + i;
          const w = i < 2 ? 1 : 2;
          px(ctx, x, y, i < 3 ? '#74b342' : i < 6 ? '#46822d' : '#26521b', w, 1);
        }
        // Tiny sunlit golden-oat seed tassel on taller stalks
        if (h >= 11) {
          px(ctx, bx + lean, topY - 1, '#c9a959', 2, 2);
          px(ctx, bx + lean, topY - 1, '#f5e4a4', 1, 1);
        }
      }
    });

    // Variant 3: Spreading woodland clover & twin mossy sprouts
    const fernClover = makeCanvas(32, 32, (ctx) => {
      fillPixelEllipse(ctx, 15, 22, 7, 3, 'rgba(20, 38, 15, 0.18)');
      for (const [cx, cy] of [
        [9, 19],
        [16, 15],
        [22, 20],
        [13, 22]
      ]) {
        // 3-leaf clover rosette silhouette
        px(ctx, cx, cy, '#244f1c', 5, 3);
        px(ctx, cx + 1, cy - 1, '#4b8a2f', 3, 3);
        px(ctx, cx, cy, '#4b8a2f', 2, 2);
        px(ctx, cx + 3, cy, '#3d7325', 2, 2);
        px(ctx, cx + 1, cy - 1, '#7fc24c', 2, 1);
      }
      // Subtle tiny pale clover blossoms
      px(ctx, 18, 14, '#e6f5cc', 2, 1);
      px(ctx, 10, 18, '#f0fad9', 1, 1);
    });

    variants.set('fern', [baseFern, fernBroad, fernSedge, fernClover]);
  }

  // ── 5. WILDFLOWERS (4 unique arrangements per color!) ──
  const baseGold = getBase('flowers_gold');
  if (baseGold) {
    variants.set('flowers_gold', buildFlowerVariants(baseGold, '#b87518', '#e8a22a', '#ffeb85', '#fffbe0'));
  }
  const baseBlue = getBase('flowers_blue');
  if (baseBlue) {
    variants.set('flowers_blue', buildFlowerVariants(baseBlue, '#356fb0', '#549ce3', '#bae3ff', '#fff4ad'));
  }
  const baseRed = getBase('flowers_red');
  if (baseRed) {
    variants.set('flowers_red', buildFlowerVariants(baseRed, '#a83244', '#d94c60', '#ff9ea9', '#ffe885'));
  }

  // ── 6. BARREL CLUSTERS (3 distinct harbor & tavern barrel arrangements!) ──
  const baseBarrels = getBase('barrel_cluster');
  if (baseBarrels) {
    // Variant 1: Open-top rainwater/brine barrel + single tall cask & coiled hemp rope
    const barrelOpenWater = applyPixelOutline(
      makeCanvas(38, 32, (ctx) => {
        drawBulgingOakBarrel(ctx, 13, 9, 14, 19, { shadeShift: false, chalkStripe: true });
        drawBulgingOakBarrel(ctx, 26, 13, 13, 16, { shadeShift: true, openWater: true });
        // Coiled hemp dock rope leaning against the front-left barrel
        px(ctx, 4, 24, '#8f7245', 8, 5);
        px(ctx, 5, 24, '#c9ab73', 6, 3);
        px(ctx, 6, 25, '#6e5632', 4, 1);
        px(ctx, 5, 24, '#e3ca96', 3, 1);
      }),
      O
    );

    // Variant 2: Stacked resting horizontal cask rack + tall merchant barrel on right
    const barrelStacked = applyPixelOutline(
      makeCanvas(38, 32, (ctx) => {
        // Two resting horizontal casks on the left showing curved end-heads
        px(ctx, 5, 19, '#6e421f', 15, 10);
        px(ctx, 6, 19, '#9e6535', 13, 3);
        px(ctx, 6, 20, '#ba7e47', 10, 1);
        px(ctx, 5, 26, '#3d220e', 15, 3);
        px(ctx, 9, 19, '#2a2e36', 2, 10);
        px(ctx, 15, 19, '#2a2e36', 2, 10);
        px(ctx, 9, 20, '#687382', 1, 2);
        fillPixelEllipse(ctx, 5, 24, 3, 4, '#3b210e');
        fillPixelEllipse(ctx, 5, 24, 2, 3, '#b87d48');
        px(ctx, 4, 24, '#593317', 3, 1);

        // Smaller keg perched neatly on top of resting cask
        px(ctx, 8, 11, '#784824', 12, 8);
        px(ctx, 9, 11, '#ad713e', 10, 3);
        px(ctx, 8, 17, '#422510', 12, 2);
        px(ctx, 11, 11, '#2a2e36', 2, 8);
        px(ctx, 16, 11, '#2a2e36', 2, 8);

        // Tall standing oak barrel anchoring the right side
        drawBulgingOakBarrel(ctx, 27, 11, 14, 18, { shadeShift: true, chalkStripe: true });
      }),
      O
    );

    variants.set('barrel_cluster', [baseBarrels, barrelOpenWater, barrelStacked]);
  }

  // ── 7. SUPPLY CRATES (3 distinct cargo crate arrangements!) ──
  const baseCrates = getBase('supply_crates');
  if (baseCrates) {
    // Variant 1: Open-top slatted harvest crate overflowing with apples + burlap grain sack
    const cratesOpenHarvest = applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Open-top wooden market crate on left (x=4..20, y=13..28)
        px(ctx, 4, 15, '#6b3e1b', 16, 13);
        px(ctx, 5, 16, '#8f582c', 14, 11);
        px(ctx, 5, 20, '#4f2c12', 14, 1);
        px(ctx, 5, 24, '#4f2c12', 14, 1);
        px(ctx, 4, 15, '#c78f56', 16, 2);
        // Dark recessed crate interior brimming with crimson apples & pears!
        px(ctx, 6, 12, '#3b210e', 12, 4);
        px(ctx, 7, 11, '#dc2626', 4, 4);
        px(ctx, 8, 11, '#f87171', 2, 1);
        px(ctx, 11, 12, '#b91c1c', 4, 3);
        px(ctx, 14, 11, '#eab308', 3, 4);
        px(ctx, 15, 11, '#fef08a', 1, 1);

        // Tied burlap provision sack leaning snugly against right side of crate!
        fillPixelEllipse(ctx, 23, 22, 6, 6, '#a68b5b');
        fillPixelEllipse(ctx, 22, 21, 4, 5, '#cfb482');
        fillPixelEllipse(ctx, 21, 19, 2, 2, '#e8d2a6');
        px(ctx, 21, 14, '#8f7245', 4, 3);
        px(ctx, 20, 16, '#59381c', 6, 1); // rope cinch tie
      }),
      O
    );

    // Variant 2: Iron-strapped cargo chest-crate with tilted parcel & folded blue tarp
    const cratesStrapped = applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Wide stout iron-banded shipping crate base (x=4..27, y=14..28)
        px(ctx, 4, 14, '#a66d3b', 23, 5);
        px(ctx, 5, 15, '#c78e54', 21, 3);
        px(ctx, 4, 19, '#633919', 23, 9);
        px(ctx, 6, 20, '#855027', 19, 7);
        px(ctx, 6, 23, '#4d2b12', 19, 1);
        // Vertical dark iron straps clamping the crate
        px(ctx, 9, 14, '#2f353d', 2, 14);
        px(ctx, 21, 14, '#2f353d', 2, 14);
        px(ctx, 9, 15, '#6c7785', 1, 3);
        px(ctx, 21, 15, '#6c7785', 1, 3);
        // Smaller wooden supply parcel stacked on left-top
        px(ctx, 6, 8, '#945d30', 11, 8);
        px(ctx, 7, 9, '#bd834a', 9, 3);
        px(ctx, 7, 12, '#734520', 9, 3);
        // Folded maritime blue canvas tarp draped neatly over right half of crate lid
        px(ctx, 18, 12, '#1e4b7a', 8, 5);
        px(ctx, 19, 12, '#346ea6', 6, 3);
        px(ctx, 23, 17, '#1e4b7a', 4, 5);
      }),
      O
    );

    variants.set('supply_crates', [baseCrates, cratesOpenHarvest, cratesStrapped]);
  }

  // ── 8. LILY PADS & POND REEDS (3 distinct water-surface clusters!) ──
  const baseLily = getBase('lily_pads');
  if (baseLily) {
    // Variant 1: Open-pond trio of 3 varied notched lily pads + white lotus blossom
    const lilyTrio = makeCanvas(32, 32, (ctx) => {
      fillPixelEllipse(ctx, 10, 14, 6, 3, 'rgba(186, 238, 255, 0.22)');
      fillPixelEllipse(ctx, 10, 14, 5, 3, 'rgba(12, 38, 46, 0.28)');
      fillPixelEllipse(ctx, 10, 13, 4, 3, '#1d572c');
      fillPixelEllipse(ctx, 9, 12, 3, 2, '#419648');
      px(ctx, 8, 11, '#75cc64', 2, 1);
      px(ctx, 13, 13, 'rgba(42, 128, 172, 0.92)', 2, 1);

      fillPixelEllipse(ctx, 21, 17, 7, 4, 'rgba(186, 238, 255, 0.24)');
      fillPixelEllipse(ctx, 21, 17, 6, 4, 'rgba(12, 38, 46, 0.28)');
      fillPixelEllipse(ctx, 21, 16, 5, 3, '#1a4f28');
      fillPixelEllipse(ctx, 20, 15, 4, 2, '#4eb350');
      px(ctx, 19, 14, '#85d672', 3, 1);
      px(ctx, 21, 16, '#276e35', 2, 1);
      px(ctx, 17, 16, 'rgba(42, 128, 172, 0.92)', 2, 1);

      fillPixelEllipse(ctx, 13, 24, 5, 3, 'rgba(186, 238, 255, 0.20)');
      fillPixelEllipse(ctx, 13, 24, 4, 3, 'rgba(12, 38, 46, 0.28)');
      fillPixelEllipse(ctx, 13, 23, 4, 2, '#1d572c');
      fillPixelEllipse(ctx, 12, 22, 3, 1, '#419648');
      px(ctx, 11, 22, '#6ec45e', 2, 1);

      // White-and-gold floating lotus bloom on largest pad
      px(ctx, 19, 15, '#cbd5e1', 5, 1);
      px(ctx, 20, 14, '#e2e8f0', 4, 2);
      px(ctx, 21, 13, '#ffffff', 2, 2);
      px(ctx, 21, 14, '#fde047', 2, 1);
    });

    // Variant 2: Shoreline cattail reed tuft + single small lily pad
    const lilyReeds = makeCanvas(32, 32, (ctx) => {
      fillPixelEllipse(ctx, 11, 22, 6, 3, 'rgba(186, 238, 255, 0.22)');
      fillPixelEllipse(ctx, 11, 22, 5, 3, 'rgba(12, 38, 46, 0.28)');
      fillPixelEllipse(ctx, 11, 21, 4, 2, '#1d572c');
      fillPixelEllipse(ctx, 10, 20, 3, 1, '#459e4b');
      px(ctx, 9, 20, '#78cf67', 2, 1);
      // 3 gently leaning cattail reed stalks with shaded velvety heads
      px(ctx, 18, 12, '#225225', 2, 11);
      px(ctx, 17, 8, '#265c29', 2, 5);
      px(ctx, 17, 8, '#6e3b19', 2, 4);
      px(ctx, 17, 8, '#945326', 1, 3);

      px(ctx, 21, 5, '#317331', 2, 18);
      px(ctx, 21, 5, '#7a421e', 2, 5);
      px(ctx, 21, 5, '#a35d2c', 1, 4);

      px(ctx, 25, 13, '#225225', 2, 10);
      px(ctx, 26, 10, '#265c29', 2, 4);
      px(ctx, 26, 10, '#6e3b19', 2, 3);
      px(ctx, 26, 10, '#945326', 1, 2);

      // Tapered curved marsh reed leaves flanking stalks
      px(ctx, 16, 17, '#459e4b', 2, 5);
      px(ctx, 15, 15, '#6ec45e', 1, 3);
      px(ctx, 27, 16, '#459e4b', 2, 6);
      px(ctx, 28, 14, '#6ec45e', 1, 3);
    });

    variants.set('lily_pads', [baseLily, lilyTrio, lilyReeds]);
  }

  // ── 9. RUIN PILLARS (3 distinct ancient fractured column heights!) ──
  const basePillar = getBase('ruin_pillar');
  if (basePillar) {
    // Variant 1: Mid-height diagonally fractured column + fallen stone drum resting beside plinth
    const pillarFractured = applyPixelOutline(
      makeCanvas(32, 46, (ctx) => {
        px(ctx, 5, 37, '#6b675f', 16, 6);
        px(ctx, 6, 37, '#999489', 14, 2);
        px(ctx, 7, 34, '#7d786e', 12, 4);
        // Shorter diagonal snapped column shaft
        for (let row = 0; row < 15; row++) {
          const y = 20 + row;
          const cutW = row < 5 ? 6 + row : 11;
          px(ctx, 8, y, '#858075', cutW, 1);
          px(ctx, 8, y, '#aba598', Math.min(4, cutW), 1);
          if (cutW > 8) px(ctx, 8 + cutW - 3, y, '#545049', 3, 1);
        }
        px(ctx, 11, 24, '#5c5850', 1, 10);
        px(ctx, 9, 28, '#36732b', 6, 3);
        px(ctx, 10, 28, '#5da33e', 3, 1);
        // Fallen carved stone column drum lying sideways at bottom-right!
        px(ctx, 20, 35, '#7d786e', 9, 7);
        px(ctx, 21, 35, '#aba598', 7, 2);
        px(ctx, 20, 40, '#4f4c45', 9, 2);
        px(ctx, 24, 36, '#545049', 1, 5);
      }),
      O
    );

    // Variant 2: Low mossy ruined pedestal stump with split rubble & creeping vines
    const pillarLow = applyPixelOutline(
      makeCanvas(32, 46, (ctx) => {
        px(ctx, 6, 36, '#6b675f', 20, 7);
        px(ctx, 7, 36, '#999489', 18, 2);
        px(ctx, 9, 29, '#858075', 14, 8);
        px(ctx, 9, 29, '#aba598', 6, 7);
        px(ctx, 19, 30, '#545049', 4, 6);
        px(ctx, 14, 27, '#aba598', 5, 3);
        px(ctx, 10, 29, '#2d6629', 9, 3);
        px(ctx, 11, 28, '#58a343', 5, 2);
        px(ctx, 21, 33, '#3c8032', 4, 4);
      }),
      O
    );

    variants.set('ruin_pillar', [basePillar, pillarFractured, pillarLow]);
  }

  // ── 10. WAYMARKERS (2 distinct weathered trail stone styles!) ──
  const baseWaymarker = getBase('waymarker');
  if (baseWaymarker) {
    // Variant 1: Hand-stacked traveler's weathered balanced stone cairn with bronze-etched cap stone
    const waymarkerCairn = applyPixelOutline(
      makeCanvas(36, 42, (ctx) => {
        // Broad nested base boulders
        px(ctx, 6, 32, '#575148', 24, 7);
        px(ctx, 7, 31, '#827a6e', 22, 4);
        px(ctx, 8, 31, '#a69e90', 11, 2);
        px(ctx, 6, 37, '#3b3630', 24, 2);
        // Tier 2 wide weathered slab
        px(ctx, 9, 24, '#6b6459', 18, 8);
        px(ctx, 10, 24, '#999183', 9, 3);
        px(ctx, 22, 25, '#4c4740', 5, 6);
        // Tier 3 carved marker block with golden trail rune
        px(ctx, 11, 16, '#787166', 14, 8);
        px(ctx, 12, 16, '#aba395', 6, 4);
        px(ctx, 21, 17, '#524c44', 4, 6);
        px(ctx, 15, 18, '#36322c', 6, 4);
        px(ctx, 17, 19, '#e5b23a', 2, 2);
        px(ctx, 16, 19, '#fef08a', 1, 1);
        // Balanced top cap stone
        px(ctx, 13, 10, '#8f877b', 10, 6);
        px(ctx, 14, 9, '#bfb7a8', 7, 3);
        px(ctx, 15, 9, '#ded7ca', 3, 1);
      }),
      O
    );

    variants.set('waymarker', [baseWaymarker, waymarkerCairn]);
  }

  // =========================================================================
  // 11. FLOWER PLANTERS (3 distinct civic & garden trough variants — 36x32)
  // =========================================================================
  const basePlanter = getBase('flower_planter');
  if (basePlanter) {
    // Variant 1: Weathered cedar plank box with azure sea-thrift, white daisies & rosemary
    const planterCoastalCedar = applyPixelOutline(
      makeCanvas(36, 32, (ctx) => {
        // Horizontal slatted oak/cedar planter box with dark iron corner brackets
        px(ctx, 5, 19, '#5e3c20', 26, 10);
        px(ctx, 6, 19, '#855732', 24, 3);
        px(ctx, 6, 23, '#734a28', 24, 3);
        px(ctx, 6, 27, '#4d3019', 24, 2);
        px(ctx, 4, 17, '#a36f43', 28, 3);
        px(ctx, 5, 17, '#c28b59', 26, 1);
        // Iron corner straps & rivets
        px(ctx, 5, 19, '#374151', 3, 10);
        px(ctx, 28, 19, '#374151', 3, 10);
        px(ctx, 6, 20, '#94a3b8', 1, 1);
        px(ctx, 6, 26, '#94a3b8', 1, 1);
        px(ctx, 29, 20, '#94a3b8', 1, 1);
        px(ctx, 29, 26, '#94a3b8', 1, 1);
        // Bushy silvery-sage rosemary & tall grass plumes
        fillPixelEllipse(ctx, 18, 14, 12, 5, '#1d4a2b');
        fillPixelEllipse(ctx, 14, 12, 8, 4, '#2f6e3f');
        fillPixelEllipse(ctx, 23, 13, 7, 4, '#3d854b');
        px(ctx, 11, 7, '#4c9c56', 2, 5);
        px(ctx, 18, 6, '#5cb560', 2, 6);
        px(ctx, 24, 8, '#4c9c56', 2, 4);
        // Trailing sea-ivy
        px(ctx, 10, 18, '#296335', 2, 4);
        px(ctx, 22, 18, '#296335', 2, 3);
        // Azure bluebells & crisp white daisy clusters
        const blueBlooms: Array<[number, number]> = [
          [9, 11],
          [17, 9],
          [25, 11]
        ];
        for (const [bx, by] of blueBlooms) {
          px(ctx, bx, by, '#2563eb', 3, 2);
          px(ctx, bx + 1, by, '#93c5fd', 1, 1);
        }
        const whiteBlooms: Array<[number, number]> = [
          [13, 13],
          [21, 12],
          [27, 13]
        ];
        for (const [wx, wy] of whiteBlooms) {
          px(ctx, wx, wy, '#e2e8f0', 3, 2);
          px(ctx, wx + 1, wy, '#fde047', 1, 1);
        }
      }),
      O
    );

    // Variant 2: Moss-touched carved limestone urn-trough with golden marigolds & scarlet poppies
    const planterStoneMarigold = applyPixelOutline(
      makeCanvas(36, 32, (ctx) => {
        // Tapered stone trough with pedestal feet & mossy cracks
        px(ctx, 6, 19, '#7a7368', 24, 9);
        px(ctx, 7, 27, '#575149', 6, 3);
        px(ctx, 23, 27, '#575149', 6, 3);
        px(ctx, 4, 17, '#a89f91', 28, 3);
        px(ctx, 5, 17, '#cfc7b8', 26, 1);
        px(ctx, 8, 21, '#635d54', 20, 4);
        px(ctx, 9, 21, '#968d7f', 18, 1);
        // Living moss clinging to stone rim
        px(ctx, 6, 20, '#3e7328', 4, 2);
        px(ctx, 7, 19, '#629c3a', 2, 1);
        px(ctx, 25, 22, '#3e7328', 3, 2);
        // Tall sculpted mound of rich emerald foliage
        fillPixelEllipse(ctx, 18, 14, 11, 5, '#1d4d21');
        fillPixelEllipse(ctx, 18, 12, 9, 5, '#337530');
        fillPixelEllipse(ctx, 17, 10, 6, 3, '#53a341');
        // Golden marigolds & vibrant crimson poppies
        const marigolds: Array<[number, number]> = [
          [10, 12],
          [18, 8],
          [24, 12]
        ];
        for (const [mx, my] of marigolds) {
          px(ctx, mx, my, '#d97706', 3, 2);
          px(ctx, mx + 1, my, '#fef08a', 2, 1);
        }
        const poppies: Array<[number, number]> = [
          [14, 10],
          [21, 10],
          [16, 14]
        ];
        for (const [rx, ry] of poppies) {
          px(ctx, rx, ry, '#dc2626', 3, 2);
          px(ctx, rx + 1, ry, '#fca5a5', 1, 1);
        }
      }),
      O
    );

    variants.set('flower_planter', [basePlanter, planterCoastalCedar, planterStoneMarigold]);
  }

  return variants;
}

