import type { BuildingKind } from './scenery';
import { fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';

const O = '#1c140f';

/** Crisp open-counter 4x6 / 5x6 architectural pixel font for unmistakably readable building plaques. */
const MINI_GLYPHS: Record<string, string[]> = {
  A: ['0110', '1001', '1001', '1111', '1001', '1001'],
  B: ['1110', '1001', '1110', '1001', '1001', '1110'],
  C: ['0111', '1000', '1000', '1000', '1000', '0111'],
  D: ['1110', '1001', '1001', '1001', '1001', '1110'],
  E: ['1111', '1000', '1110', '1000', '1000', '1111'],
  F: ['1111', '1000', '1110', '1000', '1000', '1000'],
  G: ['0111', '1000', '1000', '1011', '1001', '0111'],
  H: ['1001', '1001', '1111', '1001', '1001', '1001'],
  I: ['111', '010', '010', '010', '010', '111'],
  K: ['1001', '1010', '1100', '1010', '1001', '1001'],
  L: ['1000', '1000', '1000', '1000', '1000', '1111'],
  M: ['10001', '11011', '10101', '10001', '10001', '10001'],
  N: ['1001', '1101', '1101', '1011', '1011', '1001'],
  O: ['0110', '1001', '1001', '1001', '1001', '0110'],
  P: ['1110', '1001', '1001', '1110', '1000', '1000'],
  R: ['1110', '1001', '1001', '1110', '1010', '1001'],
  S: ['0111', '1000', '0110', '0001', '0001', '1110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100'],
  U: ['1001', '1001', '1001', '1001', '1001', '0110'],
  V: ['1001', '1001', '1001', '1001', '0110', '0110'],
  W: ['10001', '10001', '10101', '10101', '11011', '10001'],
  ' ': ['00', '00', '00', '00', '00', '00']
};

function drawPlaque(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  label: string,
  pal: { bg: string; trim: string; text: string; rivet?: string }
): void {
  const letters = label.toUpperCase().split('');
  let textW = 0;
  for (let i = 0; i < letters.length; i++) {
    const g = MINI_GLYPHS[letters[i]] ?? MINI_GLYPHS[' '];
    textW += g[0].length + (i < letters.length - 1 ? 1 : 0);
  }
  const boardW = textW + 12;
  const boardH = 14;
  const bx = Math.round(centerX - boardW / 2);
  const by = Math.round(topY);

  // Crisp 2px outer signboard drop-bevel & carved fascia frame (no muddy dark drop-shadow inside tiny letters!)
  px(ctx, bx - 1, by + boardH + 1, 'rgba(18, 13, 10, 0.34)', boardW + 3, 2);
  px(ctx, bx - 2, by - 1, O, boardW + 4, boardH + 2);
  px(ctx, bx - 1, by - 2, O, boardW + 2, boardH + 4);
  px(ctx, bx, by, pal.trim, boardW, boardH);
  px(ctx, bx + 1, by + 1, pal.bg, boardW - 2, boardH - 2);
  // Subtle recessed inner dark frame line along top of signboard cavity
  px(ctx, bx + 1, by + 1, 'rgba(10, 8, 6, 0.28)', boardW - 2, 1);

  const rv = pal.rivet ?? pal.trim;
  px(ctx, bx + 2, by + 2, rv, 1, 1);
  px(ctx, bx + boardW - 3, by + 2, rv, 1, 1);
  px(ctx, bx + 2, by + boardH - 3, rv, 1, 1);
  px(ctx, bx + boardW - 3, by + boardH - 3, rv, 1, 1);

  let cx = bx + 6;
  const ty = by + 4;
  for (const ch of letters) {
    const g = MINI_GLYPHS[ch] ?? MINI_GLYPHS[' '];
    for (let ry = 0; ry < g.length; ry++) {
      for (let rx = 0; rx < g[ry].length; rx++) {
        if (g[ry][rx] === '1') {
          px(ctx, cx + rx, ty + ry, pal.text, 1, 1);
        }
      }
    }
    cx += g[0].length + 1;
  }
}

/**
 * Draw a tight, flat grounded architectural contact shadow + subtle directional bottom-right cast shadow
 * hugging straight along a building's foundation base (NEVER a hovering oval drooping below corners!).
 */
function drawBaseShadow(ctx: CanvasRenderingContext2D, cx: number, y: number, rx: number, _ry = 6): void {
  const left = Math.round(cx - rx + 2);
  const w = Math.max(8, Math.round(rx * 2 - 4));
  // Tight 2px foundation contact ambient-occlusion seam directly touching the stone plinth
  px(ctx, left, y - 2, 'rgba(18, 13, 10, 0.34)', w, 2);
  // Subtle directional top-left sunlight cast shadow stepping slightly south-east (flat straight edge!)
  px(ctx, left + 3, y, 'rgba(18, 13, 10, 0.20)', w, 2);
  px(ctx, left + 6, y + 2, 'rgba(18, 13, 10, 0.10)', w - 2, 1);
}

/** Paint ashlar stone courses with subtle bevel highlights and staggered mortar lines. */
function fillAshlarWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: { base: string; lit: string; dark: string; mortar: string },
  courseH = 7,
  blockW = 14
): void {
  px(ctx, x, y, pal.base, w, h);
  px(ctx, x, y, pal.dark, w, 5); // top eave contact shadow
  // Subtle top-left sunlight warmth on left third & cool architectural shade on right quarter
  px(ctx, x, y + 5, 'rgba(255, 248, 232, 0.08)', Math.floor(w * 0.32), Math.max(0, h - 5));
  px(ctx, x + Math.floor(w * 0.78), y + 5, 'rgba(18, 13, 10, 0.12)', Math.ceil(w * 0.22), Math.max(0, h - 5));
  for (let cy = y + courseH; cy < y + h; cy += courseH) {
    px(ctx, x, cy, pal.mortar, w, 1);
    const rowIdx = Math.floor((cy - y) / courseH);
    const offset = (rowIdx % 2) * Math.floor(blockW / 2);
    for (let cx = x + offset; cx < x + w; cx += blockW) {
      if (cx > x && cx < x + w - 1) px(ctx, cx, cy - courseH + 1, pal.mortar, 1, courseH - 1);
      const tone = hash2d(cx, cy, 41) % 3;
      const bw = Math.min(blockW - 3, x + w - cx - 2);
      if (bw > 2) {
        if (tone === 0) px(ctx, cx + 2, cy - courseH + 2, pal.lit, bw, 1);
        if (tone === 2) px(ctx, cx + 1, cy - 2, pal.dark, bw, 1);
      }
    }
  }
}

/** Draw a detailed mullioned glass window with warm glow, shutters, and optional flowerbox. */
function drawDetailWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  w: number,
  h: number,
  pal: { glass: string; glow: string; frame: string; shutter?: string; flowers?: string[] }
): void {
  // Subtle cast shadow beneath window & sill
  px(ctx, wx, wy + h + 2, 'rgba(18, 13, 10, 0.22)', w + 2, 2);
  if (pal.shutter) {
    px(ctx, wx - 5, wy + 1, O, 5, h - 2);
    px(ctx, wx - 4, wy + 2, pal.shutter, 3, h - 4);
    px(ctx, wx - 4, wy + 2, 'rgba(255,255,255,0.14)', 1, h - 4);
    px(ctx, wx + w, wy + 1, O, 5, h - 2);
    px(ctx, wx + w + 1, wy + 2, pal.shutter, 3, h - 4);
    px(ctx, wx + w + 3, wy + 2, 'rgba(12,10,8,0.22)', 1, h - 4);
  }
  px(ctx, wx, wy, O, w, h);
  px(ctx, wx + 1, wy + 1, pal.frame, w - 2, h - 2);
  px(ctx, wx + 2, wy + 2, pal.glass, w - 4, h - 4);
  // Top-left specular catchlight & lower glowing warmth
  px(ctx, wx + 2, wy + 2, pal.glow, Math.max(2, Math.floor((w - 4) * 0.45)), Math.max(2, Math.floor((h - 4) * 0.45)));
  // Cross muntins
  px(ctx, wx + Math.floor(w / 2) - 1, wy + 1, pal.frame, 2, h - 2);
  px(ctx, wx + 1, wy + Math.floor(h / 2), pal.frame, w - 2, 1);
  // Sill
  px(ctx, wx - 2, wy + h - 1, O, w + 4, 3);
  px(ctx, wx - 1, wy + h, '#a8845d', w + 2, 1);
  if (pal.flowers && pal.flowers.length > 0) {
    px(ctx, wx - 1, wy + h - 2, '#2d6a36', w + 2, 3);
    for (let i = 0; i < pal.flowers.length; i++) {
      const fx = wx + 1 + Math.floor((i * (w - 3)) / Math.max(1, pal.flowers.length - 1));
      px(ctx, fx, wy + h - 3, pal.flowers[i], 2, 2);
    }
  }
}

/** Draw an arched lancet stained-glass window (for Wizard Spire, Chapel, Library). */
function drawArchedWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  w: number,
  h: number,
  colors: [string, string, string],
  frame = '#4a433d'
): void {
  px(ctx, wx + 2, wy, O, w - 4, 2);
  px(ctx, wx + 1, wy + 1, O, w - 2, 2);
  px(ctx, wx, wy + 3, O, w, h - 3);
  px(ctx, wx + 2, wy + 1, frame, w - 4, 2);
  px(ctx, wx + 1, wy + 3, frame, w - 2, h - 4);
  // Stained glass panes
  const iw = w - 4;
  const ih = h - 5;
  px(ctx, wx + 2, wy + 3, colors[0], iw, ih);
  px(ctx, wx + 2, wy + 3, colors[1], Math.max(2, Math.floor(iw / 2)), Math.floor(ih * 0.55));
  px(ctx, wx + Math.floor(w / 2), wy + Math.floor(h * 0.45), colors[2], Math.max(2, Math.floor(iw / 2) - 1), Math.floor(ih * 0.4));
  // Lead lattice
  px(ctx, wx + Math.floor(w / 2), wy + 2, '#1f1a18', 1, h - 3);
  px(ctx, wx + 2, wy + Math.floor(h * 0.55), '#1f1a18', iw, 1);
  px(ctx, wx - 1, wy + h - 1, O, w + 2, 3);
  px(ctx, wx, wy + h, '#9e9589', w, 1);
}

/** Draw a sturdy arched medieval wooden/bronze entrance door with recessed porch depth & iron bands. */
function drawEntranceDoor(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  w: number,
  h: number,
  pal: { frame: string; wood: string; woodLit: string; woodDark: string; metal: string },
  doubleDoor = false
): void {
  px(ctx, dx + 3, dy, O, w - 6, 2);
  px(ctx, dx + 1, dy + 1, O, w - 2, 3);
  px(ctx, dx, dy + 3, O, w, h - 3);
  px(ctx, dx + 2, dy + 2, pal.frame, w - 4, h - 3);
  // Recessed inner porch arch shadow for real architectural depth
  px(ctx, dx + 3, dy + 3, '#17100b', w - 6, 3);
  px(ctx, dx + 4, dy + 5, pal.wood, w - 8, h - 6);
  px(ctx, dx + 4, dy + 5, pal.woodLit, 3, h - 7);
  // Subtle top recess shadow cast onto upper door planks
  px(ctx, dx + 4, dy + 5, 'rgba(14, 10, 7, 0.28)', w - 8, 3);
  // Vertical plank grooves
  for (let gx = dx + 7; gx < dx + w - 5; gx += 4) {
    px(ctx, gx, dy + 5, pal.woodDark, 1, h - 6);
  }
  if (doubleDoor) {
    px(ctx, dx + Math.floor(w / 2), dy + 5, O, 1, h - 6);
    px(ctx, dx + Math.floor(w / 2) - 3, dy + Math.floor(h * 0.58), pal.metal, 2, 3);
    px(ctx, dx + Math.floor(w / 2) + 2, dy + Math.floor(h * 0.58), pal.metal, 2, 3);
  } else {
    px(ctx, dx + w - 8, dy + Math.floor(h * 0.56), pal.metal, 2, 3);
  }
  // Wrought hinge bands
  px(ctx, dx + 4, dy + Math.floor(h * 0.34), pal.metal, 5, 2);
  px(ctx, dx + 4, dy + Math.floor(h * 0.72), pal.metal, 5, 2);
  if (doubleDoor) {
    px(ctx, dx + w - 9, dy + Math.floor(h * 0.34), pal.metal, 5, 2);
    px(ctx, dx + w - 9, dy + Math.floor(h * 0.72), pal.metal, 5, 2);
  }
  // Grounded cut-stone threshold step flush with foundation base
  px(ctx, dx - 3, dy + h - 2, O, w + 6, 4);
  px(ctx, dx - 2, dy + h - 1, '#b5ac9e', w + 4, 1);
  px(ctx, dx - 2, dy + h, '#877f73', w + 4, 1);
}

/** Paint a sculpted sloped shingle/slate roof trapezoid with bold 2px outline, sunlit volume & deep eave shadow. */
function drawSlopedRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  taper: number,
  pal: { base: string; lit: string; dark: string; ridge: string; eave: string }
): void {
  // Deep under-eave cast shadow falling down onto the facade wall beneath the roof overhang
  px(ctx, x0 + 4, y0 + h + 1, 'rgba(18, 13, 10, 0.34)', Math.max(4, w - 8), 4);
  px(ctx, x0 + 6, y0 + h + 5, 'rgba(18, 13, 10, 0.15)', Math.max(4, w - 12), 2);

  for (let row = 0; row < h; row++) {
    const frac = 1 - row / Math.max(1, h - 1);
    const inset = Math.round(taper * frac);
    const rx = x0 + inset;
    const rw = w - inset * 2;
    const ry = y0 + row;
    // Bold 2px dark outer roof outline matching Lutik's 32px/tile world ink weight!
    px(ctx, rx - 2, ry, O, rw + 4, 1);
    if (row === 0 || row === h - 1) continue;
    const baseCol = row < 6 ? pal.lit : row > h - 6 ? pal.dark : pal.base;
    px(ctx, rx, ry, baseCol, rw, 1);
    // Directional top-left sunlight bevel on left 35% & cool overhang shade on right 25%
    px(ctx, rx, ry, 'rgba(255, 250, 232, 0.10)', Math.max(2, Math.floor(rw * 0.34)), 1);
    px(ctx, rx + Math.floor(rw * 0.74), ry, 'rgba(14, 18, 26, 0.16)', Math.max(2, Math.ceil(rw * 0.26)), 1);
    // Shingle scalloped courses every 5px
    if (row % 5 === 0 && row > 3 && row < h - 3) {
      px(ctx, rx + 1, ry, pal.dark, rw - 2, 1);
      const shift = (Math.floor(row / 5) % 2) * 4;
      for (let sx = rx + 2 + shift; sx < rx + rw - 4; sx += 8) {
        px(ctx, sx, ry - 3, pal.lit, 4, 1);
        px(ctx, sx + 4, ry - 2, pal.dark, 1, 2);
      }
    }
  }
  // Bold ridge cap & overhanging timber eave fascia
  const topW = w - taper * 2;
  px(ctx, x0 + taper - 3, y0 - 2, O, topW + 6, 5);
  px(ctx, x0 + taper - 1, y0, pal.ridge, topW + 2, 2);
  px(ctx, x0 - 2, y0 + h - 2, O, w + 4, 5);
  px(ctx, x0, y0 + h - 1, pal.eave, w, 2);
  px(ctx, x0, y0 + h - 1, 'rgba(255, 248, 224, 0.18)', w, 1);
}

/** Draw a striped cloth market awning with scalloped valance. */
function drawStripedAwning(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  w: number,
  h: number,
  colA: string,
  colB: string
): void {
  px(ctx, ax - 1, ay - 1, O, w + 2, h + 2);
  const stripeW = 5;
  for (let sx = 0; sx < w; sx++) {
    const isA = Math.floor(sx / stripeW) % 2 === 0;
    const col = isA ? colA : colB;
    px(ctx, ax + sx, ay, col, 1, h);
    // Top sunlit ridge + bottom dip shadow
    if (isA) px(ctx, ax + sx, ay, '#ffffff33', 1, 2);
    px(ctx, ax + sx, ay + h - 2, 'rgba(20,12,8,0.28)', 1, 2);
  }
  // Scalloped hem teeth
  for (let sx = 0; sx < w; sx += stripeW) {
    px(ctx, ax + sx + 1, ay + h + 1, O, stripeW - 2, 2);
    px(ctx, ax + sx + 1, ay + h, Math.floor(sx / stripeW) % 2 === 0 ? colA : colB, stripeW - 2, 2);
  }
}

/**
 * Builds all 12 genuinely unique, non-clone architectural town & landmark buildings at 48px/tile density.
 * Every structure has a distinct silhouette, roof architecture, wall materials, and functional exterior vignette.
 */
export function buildUniqueBuildings(): Map<BuildingKind, HTMLCanvasElement> {
  const map = new Map<BuildingKind, HTMLCanvasElement>();

  // ═══════════════════════════════════════════════════════════════════════
  // 1. VALENHOLD ROYAL BANK (240x156, 5x2 footprint)
  //    Classical limestone treasury: fluted Ionic columns, triangular pediment
  //    with gold coin medallion, slate hipped roof + ribbed copper dome cupola,
  //    double bronze vault doors, tiered marble steps & flanking stone urns!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_bank',
    makeCanvas(240, 156, (ctx) => {
      drawBaseShadow(ctx, 120, 148, 114, 7);

      // Wide limestone masonry body
      px(ctx, 14, 72, O, 212, 76);
      fillAshlarWall(ctx, 16, 74, 208, 72, {
        base: '#dfd5c3',
        lit: '#f5efe2',
        dark: '#b8aa93',
        mortar: '#998b74'
      }, 9, 18);

      // Sculpted limestone plinth base & cornice molding
      px(ctx, 12, 138, O, 216, 10);
      px(ctx, 14, 140, '#b5a894', 212, 6);
      px(ctx, 14, 140, '#e8dfd0', 212, 2);

      // Tall arched side treasury windows (left & right wings)
      drawArchedWindow(ctx, 27, 90, 18, 30, ['#233e6e', '#4c79c4', '#fde68a'], '#786e60');
      drawArchedWindow(ctx, 52, 90, 18, 30, ['#233e6e', '#4c79c4', '#fde68a'], '#786e60');
      drawArchedWindow(ctx, 170, 90, 18, 30, ['#233e6e', '#4c79c4', '#fde68a'], '#786e60');
      drawArchedWindow(ctx, 195, 90, 18, 30, ['#233e6e', '#4c79c4', '#fde68a'], '#786e60');

      // Hipped royal-slate main roof
      drawSlopedRoof(ctx, 10, 34, 220, 42, 28, {
        base: '#2b436b',
        lit: '#47689e',
        dark: '#192945',
        ridge: '#d9ad48',
        eave: '#cfc3ae'
      });

      // Ornate copper-and-slate ribbed dome cupola crowning the treasury!
      px(ctx, 90, 26, O, 60, 14);
      px(ctx, 92, 28, '#e3d9c7', 56, 10);
      for (let cx = 98; cx <= 138; cx += 10) {
        px(ctx, cx, 29, '#2b436b', 4, 8);
      }
      // Dome curve
      for (let dy = 0; dy < 18; dy++) {
        const hw = Math.round(Math.sqrt(Math.max(0, 1 - (dy / 18) * (dy / 18))) * 29);
        const y = 26 - dy;
        px(ctx, 120 - hw - 1, y, O, hw * 2 + 2, 1);
        px(ctx, 120 - hw, y, dy > 10 ? '#4d77ad' : '#2d4b78', hw * 2, 1);
        // Gold dome ribs
        px(ctx, 120 - Math.round(hw * 0.55), y, '#e5b94c', 2, 1);
        px(ctx, 120 + Math.round(hw * 0.55) - 1, y, '#b88928', 2, 1);
        px(ctx, 119, y, '#f5d478', 2, 1);
      }
      // Golden dome spire finial
      px(ctx, 117, 2, O, 6, 8);
      px(ctx, 118, 3, '#facc15', 4, 5);
      px(ctx, 119, 1, '#fef08a', 2, 3);

      // Projecting Central Classical Portico (triangular pediment + 4 fluted columns!)
      for (let py = 0; py < 24; py++) {
        const half = Math.round(6 + py * 2.1);
        const y = 48 + py;
        px(ctx, 120 - half - 1, y, O, half * 2 + 2, 1);
        px(ctx, 120 - half, y, py < 4 ? '#f5efe2' : '#d6cab6', half * 2, 1);
        if (py > 4 && py < 21) {
          const inner = Math.max(0, half - 6);
          px(ctx, 120 - inner, y, '#263c63', inner * 2, 1);
        }
      }
      // Pediment golden coin medallion crest
      fillPixelEllipse(ctx, 120, 62, 8, 8, O);
      fillPixelEllipse(ctx, 120, 62, 6, 6, '#e5b23a');
      fillPixelEllipse(ctx, 119, 61, 4, 4, '#fef08a');
      px(ctx, 119, 59, '#a16207', 2, 6);

      // Entablature frieze beam reading BANK
      px(ctx, 64, 71, O, 112, 14);
      px(ctx, 66, 73, '#ebe3d3', 108, 10);
      drawPlaque(ctx, 120, 72, 'BANK', {
        bg: '#1c2f52',
        trim: '#eab308',
        text: '#fef08a'
      });

      // Recessed shadowy portico porch + ornate double bronze vault doors!
      px(ctx, 76, 85, '#3b332b', 88, 56);
      drawEntranceDoor(
        ctx,
        96,
        94,
        48,
        47,
        {
          frame: '#9c7838',
          wood: '#6b4222',
          woodLit: '#9e6839',
          woodDark: '#422612',
          metal: '#f0c451'
        },
        true
      );

      // 4 Tall Fluted Limestone Columns framing the grand vault portico
      for (const colX of [72, 86, 146, 160]) {
        px(ctx, colX - 1, 84, O, 11, 58);
        px(ctx, colX, 85, '#efe8da', 9, 56);
        px(ctx, colX + 2, 87, '#c7baa3', 1, 51);
        px(ctx, colX + 5, 87, '#c7baa3', 1, 51);
        px(ctx, colX + 7, 86, '#a89b84', 2, 54);
        // Ionic capital & base
        px(ctx, colX - 2, 84, O, 13, 4);
        px(ctx, colX - 1, 85, '#f7f2e6', 11, 2);
        px(ctx, colX - 2, 139, O, 13, 4);
        px(ctx, colX - 1, 140, '#dfd5c3', 11, 2);
      }

      // Tiered Marble Entrance Steps
      px(ctx, 84, 141, O, 72, 10);
      px(ctx, 86, 142, '#f2eadc', 68, 2);
      px(ctx, 82, 145, O, 76, 6);
      px(ctx, 84, 146, '#dfd5c3', 72, 2);
      px(ctx, 80, 148, '#c7baa3', 80, 2);

      // Lush Carved Stone Flower Planters flanking the steps
      for (const urnX of [24, 200]) {
        px(ctx, urnX, 132, O, 16, 12);
        px(ctx, urnX + 1, 133, '#bfb4a1', 14, 10);
        px(ctx, urnX + 1, 133, '#e8dfd0', 14, 3);
        px(ctx, urnX + 1, 127, '#266131', 14, 6);
        px(ctx, urnX + 3, 126, '#48a14d', 10, 4);
        px(ctx, urnX + 3, 125, '#facc15', 3, 2);
        px(ctx, urnX + 9, 126, '#f43f5e', 3, 2);
      }
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 2. IRONHEARTH FORGE (144x150, 3x2 footprint)
  //    Asymmetrical granite smithy: massive buttressed blast-furnace chimney
  //    on the left, charcoal-slate workshop roof, AND an open timber-beamed
  //    lean-to forge porch on the right with roaring brick furnace, anvil & sword rack!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_forge',
    makeCanvas(144, 150, (ctx) => {
      drawBaseShadow(ctx, 72, 142, 66, 6);

      // Main Dark Granite Smithy Hall (Left/Center: x=14..94)
      px(ctx, 14, 66, O, 82, 76);
      fillAshlarWall(ctx, 16, 68, 78, 72, {
        base: '#59534e',
        lit: '#7d756d',
        dark: '#3b3633',
        mortar: '#262220'
      }, 8, 14);

      // Heavy charcoal-slate steeply pitched workshop roof
      drawSlopedRoof(ctx, 10, 28, 88, 42, 16, {
        base: '#3d4450',
        lit: '#5d6778',
        dark: '#252a33',
        ridge: '#b45309',
        eave: '#2b2623'
      });

      // Massive Buttressed Stone Blast-Furnace Chimney Tower (Left: x=4..30, y=4..140!)
      px(ctx, 4, 84, O, 26, 56);
      fillAshlarWall(ctx, 6, 86, 22, 52, {
        base: '#4d4743',
        lit: '#6e6760',
        dark: '#302c29',
        mortar: '#1f1c1a'
      }, 8, 11);
      px(ctx, 7, 10, O, 20, 78);
      fillAshlarWall(ctx, 9, 12, 16, 74, {
        base: '#544e4a',
        lit: '#787069',
        dark: '#36312e',
        mortar: '#1f1c1a'
      }, 7, 10);
      // Riveted wrought-iron chimney reinforcing bands & glowing flue crown
      for (const by of [24, 52, 82]) {
        px(ctx, 6, by, O, 22, 4);
        px(ctx, 7, by + 1, '#2d2928', 20, 2);
        px(ctx, 10, by + 1, '#9ca3af', 2, 1);
        px(ctx, 20, by + 1, '#9ca3af', 2, 1);
      }
      px(ctx, 4, 6, O, 26, 6);
      px(ctx, 6, 7, '#6e6760', 22, 3);
      px(ctx, 9, 6, '#f97316', 14, 2);

      // Open Timber Lean-To Smithy Porch (Right: x=92..138, y=72..140!)
      // Stone back wall of open forge alcove
      px(ctx, 94, 78, O, 42, 62);
      fillAshlarWall(ctx, 95, 80, 40, 58, {
        base: '#403b38',
        lit: '#57504b',
        dark: '#292523',
        mortar: '#1a1716'
      }, 7, 12);

      // Roaring Vaulted Brick Hearth inside the open lean-to!
      px(ctx, 100, 88, O, 28, 34);
      px(ctx, 102, 90, '#7c3a25', 24, 30);
      px(ctx, 104, 94, '#140c0a', 20, 22);
      px(ctx, 105, 98, '#9a3412', 18, 17);
      px(ctx, 107, 102, '#ea580c', 14, 12);
      px(ctx, 109, 105, '#facc15', 10, 8);
      px(ctx, 112, 108, '#fef9c3', 4, 4);
      // Iron grate bars
      px(ctx, 109, 96, '#262120', 2, 18);
      px(ctx, 117, 96, '#262120', 2, 18);

      // Sloped Wooden Plank Lean-To Canopy & Sturdy Oak Support Post
      for (let row = 0; row < 20; row++) {
        const y = 66 + row;
        px(ctx, 90, y, O, 48 + Math.floor(row / 4), 1);
        px(ctx, 91, y, row % 4 === 0 ? '#5c381c' : '#85532c', 46 + Math.floor(row / 4), 1);
      }
      px(ctx, 90, 84, O, 52, 4);
      px(ctx, 91, 85, '#a86f3e', 50, 2);
      // Right corner timber support post
      px(ctx, 132, 87, O, 7, 54);
      px(ctx, 133, 88, '#734522', 5, 52);
      px(ctx, 133, 88, '#9e6537', 2, 52);

      // Outdoor Forged Steel Anvil on Oak Block + Quenching Barrel under the porch!
      px(ctx, 114, 130, O, 12, 11);
      px(ctx, 115, 131, '#784824', 10, 9);
      px(ctx, 112, 124, O, 17, 7);
      px(ctx, 113, 125, '#64748b', 15, 4);
      px(ctx, 115, 125, '#cbd5e1', 10, 2);
      px(ctx, 118, 129, '#334155', 6, 2);
      // Water quench barrel
      px(ctx, 97, 126, O, 12, 15);
      px(ctx, 98, 127, '#6b4222', 10, 13);
      px(ctx, 98, 128, '#38bdf8', 10, 2);
      px(ctx, 98, 132, '#334155', 10, 2);
      px(ctx, 98, 137, '#334155', 10, 2);

      // Forge Main Iron-Banded Door & Ember Window
      drawEntranceDoor(ctx, 50, 96, 30, 44, {
        frame: '#3d3733',
        wood: '#5c371c',
        woodLit: '#82502c',
        woodDark: '#38200f',
        metal: '#94a3b8'
      });
      drawDetailWindow(ctx, 32, 96, 14, 16, {
        glass: '#ea580c',
        glow: '#fde047',
        frame: '#2b2623'
      });
      // Hanging wrought-iron anvil sign & FORGE fascia plaque
      drawPlaque(ctx, 58, 63, 'FORGE', {
        bg: '#261712',
        trim: '#d97706',
        text: '#fef08a',
        rivet: '#fb923c'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 3. BRAM'S PROVISIONER SHOP (144x154, 3x2 footprint)
  //    Two-story overhanging half-timbered Tudor outfitter: jettied upper
  //    plaster floor with oak beams, pitched terracotta roof + dormer gable,
  //    striped red-and-cream cloth awning, stocked crates & swinging shop sign!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_shop',
    makeCanvas(144, 154, (ctx) => {
      drawBaseShadow(ctx, 72, 146, 65, 6);

      // Ground Floor Stone & Timber Shop Base (y=92..144)
      px(ctx, 14, 92, O, 114, 52);
      fillAshlarWall(ctx, 16, 94, 110, 48, {
        base: '#9c8f7d',
        lit: '#bab09e',
        dark: '#756a5b',
        mortar: '#574e42'
      }, 8, 16);

      // Overhanging Jettied Second Story (Half-Timbered Tudor Plaster: y=64..94!)
      px(ctx, 10, 62, O, 122, 33);
      px(ctx, 12, 64, '#efe4ce', 118, 29);
      px(ctx, 12, 64, '#d9cbb0', 118, 4);
      // Dark Tudor oak posts, sill beam & diagonal braces
      px(ctx, 12, 90, '#4f3018', 118, 4);
      for (const tx of [12, 46, 92, 126]) {
        px(ctx, tx, 64, '#59361b', 4, 29);
        px(ctx, tx + 1, 64, '#7d4f2a', 1, 29);
      }
      // Diagonal Tudor timber struts
      for (let d = 0; d < 16; d++) {
        px(ctx, 16 + d, 68 + d, '#59361b', 3, 2);
        px(ctx, 124 - d, 68 + d, '#59361b', 3, 2);
      }
      // Upper-story cozy leaded windows with flower boxes
      drawDetailWindow(ctx, 22, 70, 18, 15, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2b14',
        flowers: ['#f43f5e', '#facc15', '#f43f5e']
      });
      drawDetailWindow(ctx, 100, 70, 18, 15, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2b14',
        flowers: ['#38bdf8', '#fef08a', '#38bdf8']
      });

      // Warm Terracotta Shingle Roof + Stone Chimney + Central Gabled Dormer!
      drawSlopedRoof(ctx, 6, 24, 130, 42, 20, {
        base: '#b34c32',
        lit: '#d46b4c',
        dark: '#7d2f1d',
        ridge: '#e6c278',
        eave: '#4f3018'
      });
      // Chimney peeking on upper-left roof
      px(ctx, 20, 10, O, 16, 28);
      fillAshlarWall(ctx, 22, 12, 12, 24, {
        base: '#7a7269',
        lit: '#9c9388',
        dark: '#544e48',
        mortar: '#332e2a'
      }, 6, 8);
      px(ctx, 18, 8, O, 20, 5);
      px(ctx, 20, 9, '#9c9388', 16, 3);

      // Projecting Central Gabled Dormer Window
      for (let gy = 0; gy < 16; gy++) {
        const hw = Math.round(3 + gy * 1.1);
        px(ctx, 71 - hw - 1, 22 + gy, O, hw * 2 + 2, 1);
        px(ctx, 71 - hw, 22 + gy, gy < 4 ? '#d46b4c' : '#8c3723', hw * 2, 1);
      }
      px(ctx, 57, 36, O, 28, 24);
      px(ctx, 59, 38, '#efe4ce', 24, 20);
      drawDetailWindow(ctx, 64, 41, 14, 14, {
        glass: '#f5b942',
        glow: '#fef9c3',
        frame: '#4a2b14'
      });

      // Striped Red-and-Cream Market Awning over left shop display!
      drawStripedAwning(ctx, 14, 96, 42, 14, '#c42b2b', '#f7efe0');
      // Stocked merchant display counter + colorful potion bottles & apple baskets
      px(ctx, 17, 114, O, 36, 28);
      px(ctx, 18, 115, '#7c4d26', 34, 26);
      px(ctx, 18, 115, '#a86e3b', 34, 5);
      // Bottled wares & produce
      px(ctx, 21, 111, '#ef4444', 5, 5);
      px(ctx, 28, 111, '#22c55e', 5, 5);
      px(ctx, 35, 111, '#3b82f6', 5, 5);
      px(ctx, 43, 112, '#facc15', 6, 4);
      // Wooden barrel beside right shop corner
      px(ctx, 114, 124, O, 13, 18);
      px(ctx, 115, 125, '#825027', 11, 16);
      px(ctx, 115, 128, '#3b3633', 11, 2);
      px(ctx, 115, 136, '#3b3633', 11, 2);

      // Right shop window & Arched Shopkeeper Entrance
      drawDetailWindow(ctx, 96, 102, 16, 18, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2b14'
      });
      drawEntranceDoor(ctx, 60, 100, 30, 44, {
        frame: '#4f3018',
        wood: '#7c4c26',
        woodLit: '#a86d3d',
        woodDark: '#4f2e15',
        metal: '#e5b84b'
      });

      // Wrought-iron hanging signboard on right eave + central SHOP plaque
      px(ctx, 128, 86, O, 12, 3);
      px(ctx, 131, 89, O, 9, 10);
      px(ctx, 132, 90, '#7c4c26', 7, 8);
      px(ctx, 134, 92, '#facc15', 3, 4);

      drawPlaque(ctx, 72, 74, 'SHOP', {
        bg: '#6e1d1b',
        trim: '#eab308',
        text: '#fef08a'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 4. ARCANE WIZARD SPIRE (144x182, 3x2 footprint)
  //    Tall circular moonstone turret: curved masonry drum, exterior spiral
  //    stone buttress walkway, glowing stained-glass lancets, hanging crystal
  //    lanterns, swooping conical indigo spire + side pinnacle + brass astrolabe!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'tower_wizard',
    makeCanvas(144, 182, (ctx) => {
      drawBaseShadow(ctx, 72, 173, 56, 7);

      // Cylindrical Carved Moonstone Tower Drum (x=34..110, y=72..172)
      px(ctx, 32, 72, O, 80, 100);
      for (let x = 34; x < 110; x++) {
        const u = (x - 72) / 38;
        const col = u < -0.55 ? '#b3b0c4' : u < 0.1 ? '#918da6' : u < 0.55 ? '#6d6982' : '#4f4b63';
        px(ctx, x, 74, col, 1, 96);
      }
      // Curved horizontal stone block rings
      for (let y = 84; y < 168; y += 9) {
        px(ctx, 34, y, '#3e3b4f', 76, 1);
        const shift = ((y / 9) % 2) * 8;
        for (let bx = 40 + shift; bx < 104; bx += 16) {
          px(ctx, bx, y - 8, '#3e3b4f', 1, 8);
        }
      }

      // Exterior Spiraling Stone Buttress Band wrapping the turret!
      for (let i = 0; i < 66; i++) {
        const bx = 30 + i;
        const by = 148 - Math.round(i * 0.42);
        px(ctx, bx, by, O, 6, 10);
        px(ctx, bx + 1, by + 1, '#c4c0d4', 4, 3);
        px(ctx, bx + 1, by + 4, '#7d7991', 4, 5);
      }

      // Upper Arcane Observatory Gallery Ring (flared wider crown below roof!)
      px(ctx, 24, 62, O, 96, 18);
      px(ctx, 26, 64, '#5a5473', 92, 14);
      px(ctx, 26, 64, '#d9b44a', 92, 2);
      px(ctx, 26, 76, '#39344d', 92, 2);
      // 3 Glowing Stained-Glass Observatory Windows
      drawArchedWindow(ctx, 34, 66, 14, 11, ['#38bdf8', '#c084fc', '#fde047'], '#352f47');
      drawArchedWindow(ctx, 65, 66, 14, 11, ['#c084fc', '#38bdf8', '#fde047'], '#352f47');
      drawArchedWindow(ctx, 96, 66, 14, 11, ['#38bdf8', '#f472b6', '#fde047'], '#352f47');

      // Mid-Tower Stained-Glass Lancet Windows
      drawArchedWindow(ctx, 43, 96, 14, 24, ['#4f46e5', '#38bdf8', '#fde047'], '#3e3b4f');
      drawArchedWindow(ctx, 87, 96, 14, 24, ['#7c3aed', '#c084fc', '#fde047'], '#3e3b4f');

      // Hanging Crystal Lanterns under the gallery overhang
      for (const lx of [28, 112]) {
        px(ctx, lx, 80, O, 2, 7);
        px(ctx, lx - 2, 86, O, 6, 8);
        px(ctx, lx - 1, 87, '#38bdf8', 4, 6);
        px(ctx, lx, 88, '#e0f2fe', 2, 3);
      }

      // Swooping Conical Indigo Tile Spire (y=18..64)
      for (let row = 0; row < 46; row++) {
        const f = row / 45;
        const hw = Math.round(3 + Math.pow(f, 1.15) * 52);
        const y = 18 + row;
        px(ctx, 72 - hw - 1, y, O, hw * 2 + 2, 1);
        px(ctx, 72 - hw, y, '#29376e', hw * 2, 1);
        px(ctx, 72 - hw, y, '#455ca8', Math.max(2, Math.round(hw * 0.65)), 1);
        px(ctx, 72 + Math.round(hw * 0.3), y, '#192247', Math.max(2, Math.round(hw * 0.7)), 1);
        if (row % 6 === 0 && row > 6) {
          px(ctx, 72 - hw + 2, y, '#141b38', hw * 2 - 4, 1);
        }
      }
      // Gold brim band + twinkling arcane stars on spire
      px(ctx, 18, 62, O, 108, 4);
      px(ctx, 20, 63, '#eab308', 104, 2);
      px(ctx, 64, 34, '#fef08a', 2, 2);
      px(ctx, 81, 44, '#7dd3fc', 2, 2);
      px(ctx, 54, 51, '#fef08a', 2, 2);

      // Cute Mini Side Turret Pinnacle on Upper-Left of Spire!
      for (let r = 0; r < 18; r++) {
        const hw = Math.round(1 + (r / 17) * 9);
        px(ctx, 38 - hw - 1, 30 + r, O, hw * 2 + 2, 1);
        px(ctx, 38 - hw, 30 + r, '#3b4e91', hw * 2, 1);
      }
      px(ctx, 31, 48, O, 14, 14);
      px(ctx, 32, 49, '#918da6', 12, 12);
      px(ctx, 36, 52, '#7dd3fc', 4, 6);

      // Gleaming Golden Brass Astrolabe Finial at Peak (y=2..19)
      px(ctx, 71, 14, O, 3, 6);
      fillPixelEllipse(ctx, 72, 9, 8, 8, O);
      fillPixelEllipse(ctx, 72, 9, 6, 6, '#eab308');
      fillPixelEllipse(ctx, 72, 9, 4, 4, '#29376e');
      px(ctx, 65, 8, '#fef08a', 15, 2);
      px(ctx, 71, 2, '#fef08a', 2, 14);
      px(ctx, 71, 8, '#7dd3fc', 3, 3);

      // Arched Oak-and-Rune Tower Door + Stone Steps + MAGE plaque
      drawEntranceDoor(ctx, 57, 128, 30, 44, {
        frame: '#4f4b63',
        wood: '#3a2a54',
        woodLit: '#5b4380',
        woodDark: '#231836',
        metal: '#7dd3fc'
      });
      drawPlaque(ctx, 72, 83, 'MAGE', {
        bg: '#1c1842',
        trim: '#7dd3fc',
        text: '#e0f2fe',
        rivet: '#fde047'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 5. PET SANCTUARY BARN (144x148, 3x2 footprint)
  //    Warm gambrel-roofed timber barn: dual-slope cedar barn roof, projecting
  //    hay-loft dormer packed with golden straw, carved wooden paw emblem over
  //    double cross-braced barn doors, thatched side shelter & wooden water trough!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_pet_sanctuary',
    makeCanvas(144, 148, (ctx) => {
      drawBaseShadow(ctx, 72, 140, 65, 6);

      // Warm Vertical Oak Barn Walls (x=12..106, y=72..140)
      px(ctx, 12, 72, O, 96, 68);
      px(ctx, 14, 74, '#9c6234', 92, 64);
      px(ctx, 14, 74, '#704422', 92, 5);
      for (let bx = 20; bx < 104; bx += 7) {
        px(ctx, bx, 74, '#6b3f1e', 1, 64);
        px(ctx, bx + 2, 78, '#bd7e48', 2, 56);
      }
      // Stone foundation plinth
      px(ctx, 12, 132, O, 96, 8);
      px(ctx, 14, 134, '#857d72', 92, 4);

      // Authentic Gambrel Barn Roof (Steep lower slope + gentler upper pitch!)
      for (let row = 0; row < 48; row++) {
        const y = 26 + row;
        const inset = row < 18 ? Math.round(28 - row * 1.15) : Math.round(7 - (row - 18) * 0.25);
        const rx = 8 + inset;
        const rw = 104 - inset * 2;
        px(ctx, rx - 1, y, O, rw + 2, 1);
        const col = row < 18 ? '#c7723e' : '#a65429';
        px(ctx, rx, y, col, rw, 1);
        if (row % 5 === 0) px(ctx, rx + 1, y, '#733416', rw - 2, 1);
      }
      px(ctx, 34, 24, O, 52, 4);
      px(ctx, 35, 25, '#e5b869', 50, 2);

      // Projecting Hay-Loft Dormer Window with Golden Straw Bales!
      for (let gy = 0; gy < 13; gy++) {
        const hw = Math.round(4 + gy * 1.2);
        px(ctx, 60 - hw - 1, 34 + gy, O, hw * 2 + 2, 1);
        px(ctx, 60 - hw, 34 + gy, '#8f441f', hw * 2, 1);
      }
      px(ctx, 43, 46, O, 34, 26);
      px(ctx, 45, 48, '#784824', 30, 22);
      px(ctx, 49, 52, O, 22, 16);
      px(ctx, 51, 54, '#2b180c', 18, 12);
      // Golden hay poking out of loft!
      px(ctx, 52, 59, '#eab308', 16, 7);
      px(ctx, 54, 57, '#fde047', 12, 4);
      px(ctx, 50, 64, '#ca8a04', 20, 3);

      // Side Thatched Paddock Shelter Lean-To (Right: x=104..138, y=82..140!)
      for (let r = 0; r < 18; r++) {
        const y = 80 + r;
        const w = 28 + Math.round(r * 0.45);
        px(ctx, 104, y, O, w + 2, 1);
        px(ctx, 105, y, r % 3 === 0 ? '#b88c32' : '#e0b84c', w, 1);
      }
      // Shelter timber stalls & golden straw bedding + hay bale
      px(ctx, 130, 98, O, 6, 42);
      px(ctx, 131, 99, '#704422', 4, 40);
      px(ctx, 108, 122, O, 22, 16);
      px(ctx, 109, 123, '#d99e26', 20, 14);
      px(ctx, 110, 124, '#facc15', 18, 5);
      px(ctx, 114, 123, '#784824', 2, 14);
      px(ctx, 123, 123, '#784824', 2, 14);

      // Carved Wooden Paw Crest over Cross-Braced Double Barn Doors!
      drawEntranceDoor(
        ctx,
        38,
        94,
        44,
        46,
        {
          frame: '#4a2a12',
          wood: '#7a4923',
          woodLit: '#a66b3c',
          woodDark: '#4d2c13',
          metal: '#eab308'
        },
        true
      );
      // Cross X-bracing on barn doors
      for (let d = 0; d < 16; d++) {
        px(ctx, 43 + d, 104 + d, '#593418', 2, 2);
        px(ctx, 57 - d, 104 + d, '#593418', 2, 2);
        px(ctx, 63 + d, 104 + d, '#593418', 2, 2);
        px(ctx, 77 - d, 104 + d, '#593418', 2, 2);
      }
      // Golden paw medallion above barn doors
      fillPixelEllipse(ctx, 60, 84, 9, 8, O);
      fillPixelEllipse(ctx, 60, 84, 7, 6, '#5c3418');
      px(ctx, 58, 84, '#fde047', 4, 3);
      px(ctx, 56, 81, '#fde047', 2, 2);
      px(ctx, 59, 80, '#fde047', 2, 2);
      px(ctx, 62, 81, '#fde047', 2, 2);

      // Cozy barn window & PETS plaque
      drawDetailWindow(ctx, 18, 98, 14, 15, {
        glass: '#4ade80',
        glow: '#dcfce7',
        frame: '#4a2a12'
      });
      drawPlaque(ctx, 60, 63, 'PETS', {
        bg: '#1c4a2a',
        trim: '#eab308',
        text: '#fef08a'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 6. ADVENTURERS' GUILD HALL (144x154, 3x2 footprint)
  //    Proud Stepped-Gable Guild Lodge: golden woven thatch with timber ridge
  //    horns, stout fieldstone tavern chimney, twin hanging crimson-and-gold
  //    guild banners, wide oak double doors & leaded amber tavern windows!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_thatch',
    makeCanvas(144, 154, (ctx) => {
      drawBaseShadow(ctx, 72, 146, 65, 6);

      // Cream-Plaster & Heavy Oak Timber Hall Walls
      px(ctx, 12, 74, O, 120, 70);
      px(ctx, 14, 76, '#e6d8be', 116, 66);
      px(ctx, 14, 76, '#c7b89c', 116, 5);
      // Stone wainscot skirt
      fillAshlarWall(ctx, 14, 124, 116, 18, {
        base: '#7a7369',
        lit: '#999084',
        dark: '#575149',
        mortar: '#38332e'
      }, 6, 14);
      // Structural timber posts
      for (const tx of [14, 42, 98, 126]) {
        px(ctx, tx, 76, '#59361b', 4, 66);
      }

      // Lush Woven Golden Thatch Roof with Sculpted Central Gable Peak!
      drawSlopedRoof(ctx, 6, 30, 132, 48, 18, {
        base: '#cfa03c',
        lit: '#edd06b',
        dark: '#966c20',
        ridge: '#59361b',
        eave: '#a67b24'
      });
      // Thatch straw vertical texture streaks
      for (let sx = 18; sx < 126; sx += 5) {
        const hLen = 10 + (hash2d(sx, 7, 19) % 14);
        px(ctx, sx, 44, '#f5dc82', 1, hLen);
        px(ctx, sx + 2, 50, '#855c18', 1, hLen);
      }
      // Central timber-framed guild gable peak with crossed ridge horns!
      for (let gy = 0; gy < 28; gy++) {
        const hw = Math.round(3 + gy * 1.15);
        px(ctx, 72 - hw - 1, 14 + gy, O, hw * 2 + 2, 1);
        px(ctx, 72 - hw, 14 + gy, gy < 5 ? '#59361b' : '#cfa03c', hw * 2, 1);
        if (gy > 7) {
          const ihw = Math.max(0, hw - 6);
          px(ctx, 72 - ihw, 14 + gy, '#e6d8be', ihw * 2, 1);
        }
      }
      // Crossed timber horns at peak
      px(ctx, 65, 8, O, 4, 9);
      px(ctx, 75, 8, O, 4, 9);
      px(ctx, 66, 9, '#7d4e29', 2, 7);
      px(ctx, 76, 9, '#7d4e29', 2, 7);

      // Stout Fieldstone Hearth Chimney on right
      px(ctx, 112, 12, O, 18, 36);
      fillAshlarWall(ctx, 114, 14, 14, 32, {
        base: '#756d65',
        lit: '#998f84',
        dark: '#4f4943',
        mortar: '#2e2a26'
      }, 6, 8);
      px(ctx, 110, 10, O, 22, 5);
      px(ctx, 112, 11, '#998f84', 18, 3);

      // Warm Tavern Windows & Twin Hanging Crimson-and-Gold Guild Banners!
      drawDetailWindow(ctx, 21, 88, 17, 18, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2b14',
        shutter: '#7c2d12'
      });
      drawDetailWindow(ctx, 106, 88, 17, 18, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2b14',
        shutter: '#7c2d12'
      });
      for (const bx of [47, 89]) {
        px(ctx, bx, 86, O, 9, 28);
        px(ctx, bx + 1, 87, '#991b1b', 7, 24);
        px(ctx, bx + 3, 90, '#facc15', 3, 12);
        px(ctx, bx + 2, 111, '#991b1b', 5, 3);
      }

      // Grand Double Guild Doors & GUILD Plaque
      drawEntranceDoor(
        ctx,
        56,
        96,
        32,
        46,
        {
          frame: '#4a2b14',
          wood: '#6e4120',
          woodLit: '#996034',
          woodDark: '#422510',
          metal: '#eab308'
        },
        true
      );
      drawPlaque(ctx, 72, 68, 'GUILD', {
        bg: '#5c1412',
        trim: '#eab308',
        text: '#fef08a'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 7. SANCTUARY CHAPEL & APOTHECARY (144x162, 3x2 footprint)
  //    Serene Ivory-Stone Chapel: sage-emerald slate roof, carved stone peak
  //    bellcote belfry with brass bell, emerald rose stained-glass window,
  //    climbing flowering ivy vines & hanging apothecary herb bundles!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_sanctuary',
    makeCanvas(144, 162, (ctx) => {
      drawBaseShadow(ctx, 72, 154, 62, 6);

      // Ivory Limestone Chapel Nave Walls
      px(ctx, 16, 78, O, 112, 74);
      fillAshlarWall(ctx, 18, 80, 108, 70, {
        base: '#e8e2d5',
        lit: '#faf6ed',
        dark: '#c4baa8',
        mortar: '#9e9584'
      }, 8, 16);

      // Sage-Emerald Mossy Slate Chapel Roof
      drawSlopedRoof(ctx, 10, 40, 124, 42, 24, {
        base: '#2b6b4f',
        lit: '#489672',
        dark: '#194532',
        ridge: '#e6c278',
        eave: '#d9d1c3'
      });

      // Carved Stone Peak Bellcote Belfry with Gleaming Brass Bell! (y=6..42)
      px(ctx, 54, 14, O, 36, 30);
      px(ctx, 56, 16, '#ede7da', 32, 26);
      // Pointed stone bellcote cap + golden cross/leaf spire
      for (let ry = 0; ry < 10; ry++) {
        const hw = Math.round(3 + ry * 1.9);
        px(ctx, 72 - hw - 1, 6 + ry, O, hw * 2 + 2, 1);
        px(ctx, 72 - hw, 6 + ry, '#2b6b4f', hw * 2, 1);
      }
      px(ctx, 71, 2, '#facc15', 2, 6);
      px(ctx, 69, 4, '#facc15', 6, 2);
      // Bell arch opening + brass bell
      px(ctx, 63, 22, O, 18, 18);
      px(ctx, 65, 24, '#241f1c', 14, 14);
      px(ctx, 69, 27, '#eab308', 6, 8);
      px(ctx, 67, 33, '#facc15', 10, 3);
      px(ctx, 71, 36, '#fef08a', 2, 2);

      // Projecting Central Chapel Gable with Emerald Rose Stained-Glass Window!
      for (let gy = 0; gy < 24; gy++) {
        const hw = Math.round(4 + gy * 1.15);
        px(ctx, 72 - hw - 1, 44 + gy, O, hw * 2 + 2, 1);
        px(ctx, 72 - hw, 44 + gy, gy < 4 ? '#489672' : '#e8e2d5', hw * 2, 1);
      }
      // Circular Rose Window
      fillPixelEllipse(ctx, 72, 64, 10, 10, O);
      fillPixelEllipse(ctx, 72, 64, 8, 8, '#10b981');
      fillPixelEllipse(ctx, 72, 64, 5, 5, '#a7f3d0');
      px(ctx, 71, 56, '#1f3b2e', 2, 16);
      px(ctx, 64, 63, '#1f3b2e', 16, 2);
      px(ctx, 71, 63, '#fef08a', 2, 2);

      // Emerald Apothecary Arched Side Windows
      drawArchedWindow(ctx, 26, 98, 18, 26, ['#059669', '#34d399', '#fef08a'], '#5c554b');
      drawArchedWindow(ctx, 100, 98, 18, 26, ['#059669', '#34d399', '#fef08a'], '#5c554b');

      // Climbing Flowering Ivy Vines on Chapel Stone Corners
      for (const vx of [18, 118]) {
        for (let vy = 84; vy < 144; vy += 6) {
          px(ctx, vx + ((vy / 6) % 2) * 3, vy, '#15803d', 5, 4);
          px(ctx, vx + 1, vy + 1, '#4ade80', 3, 2);
          if (vy % 12 === 0) px(ctx, vx + 2, vy + 1, '#f9a8d4', 2, 2);
        }
      }

      // Sanctuary Arched Door & HEAL Plaque
      drawEntranceDoor(ctx, 57, 106, 30, 46, {
        frame: '#6b6358',
        wood: '#335c45',
        woodLit: '#4b8262',
        woodDark: '#1e3a2b',
        metal: '#facc15'
      });
      drawPlaque(ctx, 72, 82, 'HEAL', {
        bg: '#123d28',
        trim: '#4ade80',
        text: '#ecfdf5',
        rivet: '#fde047'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 8. MIRA'S ROYAL SALON & BOUTIQUE (144x152, 3x2 footprint)
  //    Ornate Pastel-Plaster Boutique: sculpted French mansard plum-slate
  //    roof, twin gold-trimmed arched dormer skylights, wrought-iron balcony,
  //    striped blush-cream awning & blooming rose window boxes!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_salon',
    makeCanvas(144, 152, (ctx) => {
      drawBaseShadow(ctx, 72, 144, 64, 6);

      // Warm Ivory-Blush Stucco Walls with Carved Corner Quoining
      px(ctx, 14, 72, O, 116, 72);
      px(ctx, 16, 74, '#f7e6eb', 112, 68);
      px(ctx, 16, 74, '#dec5cf', 112, 5);
      // Decorative corner limestone quoins
      for (let qy = 76; qy < 140; qy += 8) {
        px(ctx, 16, qy, '#e3d6c8', 6, 5);
        px(ctx, 122, qy, '#c9bcae', 6, 5);
      }

      // Sculpted French Mansard Plum-Slate Roof with Flat Gold-Railed Crown!
      drawSlopedRoof(ctx, 10, 26, 124, 48, 16, {
        base: '#6d3166',
        lit: '#944b8a',
        dark: '#471c42',
        ridge: '#facc15',
        eave: '#f0e2c8'
      });
      // Ornate gold cresting rail along roof crown
      for (let rx = 28; rx <= 112; rx += 8) {
        px(ctx, rx, 20, O, 3, 6);
        px(ctx, rx + 1, 21, '#facc15', 1, 4);
      }
      px(ctx, 26, 22, '#eab308', 90, 2);

      // Twin Arched Gold-Trimmed Skylight Dormers on the Mansard Roof!
      for (const dx of [36, 90]) {
        px(ctx, dx - 1, 35, O, 18, 22);
        px(ctx, dx, 36, '#f2d9b8', 16, 20);
        drawArchedWindow(ctx, dx + 2, 38, 12, 16, ['#f472b6', '#fbcfe8', '#ffffff'], '#854d0e');
      }

      // Striped Blush-and-Cream Boutique Awning over showcase window & doorway!
      drawStripedAwning(ctx, 16, 86, 112, 12, '#be185d', '#fff1f5');

      // Glowing Boutique Display Windows with Rose Planter Boxes
      drawDetailWindow(ctx, 24, 102, 22, 22, {
        glass: '#f9a8d4',
        glow: '#fff1f7',
        frame: '#6d3166',
        flowers: ['#f43f5e', '#fb7185', '#fde047', '#f43f5e']
      });
      drawDetailWindow(ctx, 98, 102, 22, 22, {
        glass: '#f9a8d4',
        glow: '#fff1f7',
        frame: '#6d3166',
        flowers: ['#fb7185', '#f43f5e', '#fde047', '#fb7185']
      });

      // Elegant Arched Boutique Entrance & SALON Plaque
      drawEntranceDoor(ctx, 57, 102, 30, 42, {
        frame: '#854d0e',
        wood: '#702459',
        woodLit: '#9e3b80',
        woodDark: '#471538',
        metal: '#fde047'
      });
      drawPlaque(ctx, 72, 70, 'SALON', {
        bg: '#4a1842',
        trim: '#f9a8d4',
        text: '#fff1f7',
        rivet: '#fde047'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 9. VALENHOLD GRAND LIBRARY (144x160, 3x2 footprint)
  //    Scholarly Sandstone Hall: oxidized copper-teal roof with bronze cresting,
  //    stepped central clock-and-tome gable pediment, tall cathedral-arch
  //    candlelit windows & carved stone reading steps!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_library',
    makeCanvas(144, 160, (ctx) => {
      drawBaseShadow(ctx, 72, 152, 64, 6);

      // Warm Honey-Sandstone Ashlar Hall
      px(ctx, 14, 76, O, 116, 74);
      fillAshlarWall(ctx, 16, 78, 112, 70, {
        base: '#d9c5a0',
        lit: '#f0e1c2',
        dark: '#b39d76',
        mortar: '#877453'
      }, 8, 16);

      // Oxidized Copper-Teal Patina Roof with Bronze Ridge Finials
      drawSlopedRoof(ctx, 10, 34, 124, 44, 20, {
        base: '#2b6b6e',
        lit: '#479496',
        dark: '#1a4547',
        ridge: '#d99a38',
        eave: '#bfa984'
      });
      // Twin bronze roof spire finials
      for (const fx of [32, 110]) {
        px(ctx, fx - 1, 20, O, 4, 14);
        px(ctx, fx, 21, '#eab308', 2, 12);
      }

      // Stepped-Gable Scholar Clock & Open-Tome Pediment Centerpiece!
      px(ctx, 48, 24, O, 48, 54);
      px(ctx, 50, 26, '#e3d0ad', 44, 50);
      px(ctx, 56, 16, O, 32, 12);
      px(ctx, 58, 18, '#efe0c2', 28, 10);
      px(ctx, 64, 10, O, 16, 8);
      px(ctx, 66, 12, '#f5e8ce', 12, 6);
      // Circular Golden Scholar Clock Dial
      fillPixelEllipse(ctx, 72, 42, 12, 12, O);
      fillPixelEllipse(ctx, 72, 42, 10, 10, '#1e3a5f');
      fillPixelEllipse(ctx, 72, 42, 8, 8, '#fef9c3');
      px(ctx, 71, 36, '#1c140f', 2, 7);
      px(ctx, 72, 41, '#b45309', 5, 2);

      // Tall Candlelit Cathedral-Arch Library Windows
      drawArchedWindow(ctx, 24, 92, 20, 34, ['#d97706', '#facc15', '#fef9c3'], '#6e5c42');
      drawArchedWindow(ctx, 100, 92, 20, 34, ['#d97706', '#facc15', '#fef9c3'], '#6e5c42');

      // Carved Mahogany Double Library Doors & TOME Plaque
      drawEntranceDoor(
        ctx,
        55,
        102,
        34,
        46,
        {
          frame: '#705c40',
          wood: '#5e2c1d',
          woodLit: '#8a4530',
          woodDark: '#3b1910',
          metal: '#facc15'
        },
        true
      );
      drawPlaque(ctx, 72, 76, 'TOME', {
        bg: '#1c3b47',
        trim: '#eab308',
        text: '#fef08a'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 10. KNIGHTS' VANGUARD BASTION (192x166, 4x2 footprint)
  //     Authentic Crenellated Medieval Stone Keep: twin taller flanking
  //     battlement watch turrets with flying crimson pennants, central recessed
  //     iron portcullis archway, arrow-slits & azure-gold heraldic banners!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'fortress_knight',
    makeCanvas(192, 166, (ctx) => {
      drawBaseShadow(ctx, 96, 158, 90, 7);

      // Central Keep Curtain Wall (x=42..150, y=56..158)
      px(ctx, 40, 54, O, 112, 104);
      fillAshlarWall(ctx, 42, 56, 108, 100, {
        base: '#7c828c',
        lit: '#9ea5b0',
        dark: '#545963',
        mortar: '#333740'
      }, 9, 16);

      // Central Keep Crenellations (Battlement Merlons)
      for (let mx = 46; mx < 144; mx += 16) {
        px(ctx, mx, 44, O, 11, 12);
        px(ctx, mx + 1, 45, '#9ea5b0', 9, 10);
        px(ctx, mx + 1, 45, '#cbd5e1', 9, 3);
      }

      // Twin Taller Flanking Battlement Watch Turrets (Left: x=10..50, Right: x=142..182)
      for (const tx of [10, 142]) {
        px(ctx, tx, 28, O, 40, 130);
        fillAshlarWall(ctx, tx + 2, 30, 36, 126, {
          base: '#717782',
          lit: '#99a0ad',
          dark: '#4a4f59',
          mortar: '#2e323b'
        }, 9, 12);
        // Flared turret crown & notched battlements
        px(ctx, tx - 3, 24, O, 46, 12);
        px(ctx, tx - 1, 26, '#99a0ad', 42, 8);
        for (let b = 0; b < 3; b++) {
          const bx = tx - 2 + b * 16;
          px(ctx, bx, 16, O, 11, 10);
          px(ctx, bx + 1, 17, '#b8c0cc', 9, 8);
          px(ctx, bx + 1, 17, '#e2e8f0', 9, 2);
        }
        // Dark arrow-slit embrasures
        px(ctx, tx + 18, 56, O, 4, 18);
        px(ctx, tx + 15, 63, O, 10, 3);
        px(ctx, tx + 18, 102, O, 4, 18);
        px(ctx, tx + 15, 109, O, 10, 3);

        // Flying Royal Crimson Pennant Flag atop each turret!
        px(ctx, tx + 19, 2, O, 3, 15);
        px(ctx, tx + 22, 3, O, 16, 9);
        px(ctx, tx + 22, 4, '#b91c1c', 14, 7);
        px(ctx, tx + 24, 6, '#facc15', 8, 3);
      }

      // Tall Azure-and-Gold Heraldic Keep Banners flanking the gate
      for (const bx of [54, 126]) {
        px(ctx, bx, 68, O, 12, 34);
        px(ctx, bx + 1, 69, '#1d4ed8', 10, 30);
        px(ctx, bx + 5, 73, '#facc15', 2, 16);
        px(ctx, bx + 3, 78, '#facc15', 6, 2);
        px(ctx, bx + 3, 98, '#1d4ed8', 6, 4);
      }

      // Recessed Stone Gatehouse Archway + Raised Iron Portcullis Teeth + Heavy Oak Gates!
      px(ctx, 70, 96, O, 52, 62);
      px(ctx, 73, 99, '#4a4f59', 46, 57);
      drawEntranceDoor(
        ctx,
        76,
        106,
        40,
        50,
        {
          frame: '#333740',
          wood: '#5c381c',
          woodLit: '#82522d',
          woodDark: '#361f0e',
          metal: '#cbd5e1'
        },
        true
      );
      // Iron portcullis teeth overhanging top of archway
      for (let gx = 79; gx <= 111; gx += 6) {
        px(ctx, gx, 99, '#1e293b', 2, 14);
        px(ctx, gx, 112, '#94a3b8', 2, 2);
      }
      px(ctx, 76, 104, '#334155', 40, 2);

      drawPlaque(ctx, 96, 66, 'KEEP', {
        bg: '#1e293b',
        trim: '#eab308',
        text: '#f8fafc'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 11. RANGERS' ARCHERY WATCHTOWER (144x172, 3x2 footprint)
  //     Elevated Woodland Lookout: sturdy mossy stone foundation supporting
  //     a cantilevered covered wooden archer's gallery with shooting slits,
  //     steep forest-pine pyramidal roof & golden stag-antler crest!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'tower_archery',
    makeCanvas(144, 172, (ctx) => {
      drawBaseShadow(ctx, 72, 164, 58, 6);

      // Sturdy Mossy Cobblestone Tower Base (x=28..116, y=92..164)
      px(ctx, 26, 92, O, 92, 72);
      fillAshlarWall(ctx, 28, 94, 88, 68, {
        base: '#7a776d',
        lit: '#9c988c',
        dark: '#545249',
        mortar: '#33312b'
      }, 8, 14);
      // Mossy stone patches hugging the base
      px(ctx, 30, 148, '#3f7d38', 16, 10);
      px(ctx, 100, 146, '#3f7d38', 14, 12);

      // Angled Timber Corbel Struts supporting the cantilevered gallery
      for (const sx of [26, 54, 86, 112]) {
        px(ctx, sx, 88, O, 6, 16);
        px(ctx, sx + 1, 89, '#6e4220', 4, 14);
      }

      // Cantilevered Covered Wooden Archer's Lookout Gallery (x=18..126, y=54..92!)
      px(ctx, 16, 54, O, 112, 38);
      px(ctx, 18, 56, '#7a4b25', 108, 34);
      for (let gx = 24; gx < 122; gx += 8) {
        px(ctx, gx, 56, '#523015', 1, 34);
        px(ctx, gx + 2, 58, '#9e6638', 2, 30);
      }
      // Open darkened lookout window gallery with archer parapets!
      px(ctx, 24, 62, O, 96, 16);
      px(ctx, 26, 64, '#24170e', 92, 12);
      // Wooden balcony posts across the open gallery
      for (const px0 of [44, 70, 96]) {
        px(ctx, px0, 62, '#7a4b25', 4, 16);
      }
      // Hanging bullseye archery target emblem on gallery parapet
      fillPixelEllipse(ctx, 34, 84, 7, 7, O);
      fillPixelEllipse(ctx, 34, 84, 5, 5, '#fef3c7');
      fillPixelEllipse(ctx, 34, 84, 3, 3, '#dc2626');
      px(ctx, 34, 84, '#facc15', 1, 1);

      // Steep Pyramidal Forest-Pine Shingle Watch Roof (y=8..56)
      for (let row = 0; row < 48; row++) {
        const hw = Math.round(4 + (row / 47) * 58);
        const y = 8 + row;
        px(ctx, 72 - hw - 1, y, O, hw * 2 + 2, 1);
        px(ctx, 72 - hw, y, '#245435', hw * 2, 1);
        px(ctx, 72 - hw, y, '#387d4e', Math.max(2, Math.round(hw * 0.6)), 1);
        if (row % 6 === 0 && row > 6) px(ctx, 72 - hw + 2, y, '#173822', hw * 2 - 4, 1);
      }
      // Carved Golden Stag-Antler Weather Finial atop roof!
      px(ctx, 70, 2, '#facc15', 4, 8);
      px(ctx, 64, 3, '#fde047', 6, 2);
      px(ctx, 74, 3, '#fde047', 6, 2);
      px(ctx, 63, 1, '#fef08a', 2, 3);
      px(ctx, 79, 1, '#fef08a', 2, 3);

      // Arched Ranger Lodge Door & BOWS Plaque
      drawEntranceDoor(ctx, 57, 118, 30, 44, {
        frame: '#4a2b14',
        wood: '#6b4121',
        woodLit: '#945d32',
        woodDark: '#422611',
        metal: '#4ade80'
      });
      drawPlaque(ctx, 72, 94, 'BOWS', {
        bg: '#163d24',
        trim: '#eab308',
        text: '#dcfce7'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 12. BARNABY'S LAKESIDE BOATHOUSE (144x148, 3x2 footprint)
  //     Weathered Coastal Cedar & Driftwood Lodge: barnacle-ringed dock pilings,
  //     slanted weathered plank-and-slate roof, side bait porch overhang, draped
  //     drying fishing nets, red-white harbor lifebuoy & brass beacon lantern!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_boathouse',
    makeCanvas(144, 148, (ctx) => {
      drawBaseShadow(ctx, 72, 141, 65, 6);

      // Barnacle-Ringed Wooden Pier Pilings & Dock Deck Foundation (y=128..144)
      for (const px0 of [16, 44, 72, 100, 124]) {
        px(ctx, px0, 128, O, 8, 15);
        px(ctx, px0 + 1, 129, '#5e432d', 6, 13);
        px(ctx, px0 + 1, 138, '#3f6b54', 6, 3); // mossy waterline algae
      }
      px(ctx, 10, 126, O, 124, 7);
      px(ctx, 12, 127, '#8f6b47', 120, 5);
      px(ctx, 12, 127, '#b58d64', 120, 2);

      // Weathered Coastal Cedar Boathouse Walls (x=14..108, y=72..128)
      px(ctx, 14, 72, O, 96, 56);
      px(ctx, 16, 74, '#6d7b85', 92, 52);
      for (let py = 80; py < 124; py += 6) {
        px(ctx, 16, py, '#4a555e', 92, 1);
        px(ctx, 18, py - 4, '#8897a3', 88, 1);
      }
      // Cedar corner trim posts
      px(ctx, 16, 74, '#6e492a', 5, 52);
      px(ctx, 103, 74, '#6e492a', 5, 52);

      // Slanted Patchwork Driftwood & Harbor-Slate Roof (asymmetrical coastal character!)
      drawSlopedRoof(ctx, 8, 28, 108, 46, 16, {
        base: '#3f5a6e',
        lit: '#5d8099',
        dark: '#263947',
        ridge: '#b58d64',
        eave: '#5e4026'
      });
      // Patchwork cedar repair planks on roof
      px(ctx, 28, 44, '#8a643d', 20, 10);
      px(ctx, 29, 45, '#b08659', 18, 3);
      px(ctx, 74, 52, '#7d5936', 18, 9);
      // Warm stove chimney on left roof
      px(ctx, 20, 12, O, 14, 26);
      px(ctx, 22, 14, '#59534e', 10, 22);
      px(ctx, 18, 10, O, 18, 4);

      // Covered Side Bait-Porch Lean-To (Right: x=106..138, y=80..128!)
      for (let r = 0; r < 14; r++) {
        px(ctx, 106, 78 + r, O, 30 + Math.floor(r / 3), 1);
        px(ctx, 107, 79 + r, r % 3 === 0 ? '#5c4028' : '#85603e', 28 + Math.floor(r / 3), 1);
      }
      px(ctx, 130, 92, O, 6, 36);
      px(ctx, 131, 93, '#755233', 4, 34);
      // Stacked wooden bait traps & coiled nautical mooring rope under the porch!
      px(ctx, 112, 112, O, 16, 15);
      px(ctx, 113, 113, '#8f653b', 14, 13);
      px(ctx, 115, 115, '#3b2614', 10, 9);
      px(ctx, 119, 115, '#b58958', 2, 9);
      // Glowing Brass Harbor Beacon Lantern hanging from right eave
      px(ctx, 128, 93, O, 6, 9);
      px(ctx, 129, 94, '#facc15', 4, 6);
      px(ctx, 130, 95, '#fef9c3', 2, 3);

      // Draped Drying Fishing Net across left boathouse wall!
      for (let ny = 82; ny < 118; ny += 4) {
        for (let nx = 22; nx < 44; nx += 4) {
          px(ctx, nx, ny, '#d6ccb8', 2, 1);
          px(ctx, nx + 2, ny + 2, '#b0a58e', 2, 1);
        }
      }
      // Classic Red-and-White Harbor Lifebuoy Ring!
      fillPixelEllipse(ctx, 94, 98, 8, 8, O);
      fillPixelEllipse(ctx, 94, 98, 6, 6, '#f8fafc');
      px(ctx, 92, 92, '#dc2626', 4, 3);
      px(ctx, 92, 101, '#dc2626', 4, 3);
      px(ctx, 88, 96, '#dc2626', 3, 4);
      px(ctx, 97, 96, '#dc2626', 3, 4);
      fillPixelEllipse(ctx, 94, 98, 2, 2, '#6d7b85');

      // Boathouse Arched Cedar Door & BAIT Plaque
      drawEntranceDoor(ctx, 48, 86, 30, 42, {
        frame: '#4a311b',
        wood: '#78502c',
        woodLit: '#a37143',
        woodDark: '#4d3119',
        metal: '#7dd3fc'
      });
      drawPlaque(ctx, 64, 66, 'BAIT', {
        bg: '#153a54',
        trim: '#eab308',
        text: '#fef08a',
        rivet: '#7dd3fc'
      });
    })
  );

  // ═══════════════════════════════════════════════════════════════════════
  // 13. STARFALL COASTAL WATCHHOUSE (144x158, 3x2 footprint)
  //     True 3/4 Top-Down Seaside Outpost Lodge: generous steeply-pitched
  //     sea-slate shingled roof overhanging warm sunlit-left/shaded-right
  //     stucco & driftwood half-timber walls, glowing harbor beacon cupola,
  //     mossy fieldstone foundation planted FLUSH into the meadow turf,
  //     crisp WATCH signboard, Starfall pennants & blooming windowboxes!
  // ═══════════════════════════════════════════════════════════════════════
  map.set(
    'cottage_watchhouse',
    makeCanvas(144, 158, (ctx) => {
      // Tight flush contact shadow hugging straight along foundation base (y=154) — zero floating oval!
      drawBaseShadow(ctx, 72, 154, 62);

      // Bold 2px-outlined Sun-Warmed Coastal Stucco & Driftwood Timber Facade (y=86..154, flush to base!)
      px(ctx, 11, 84, O, 122, 70);
      px(ctx, 13, 86, '#e6d8be', 118, 66);
      // Directional top-left sunlight across plaster (warm lit left, softly shaded cool-warm right!)
      px(ctx, 13, 86, '#f0e4cc', 40, 44);
      px(ctx, 96, 86, '#d4c3a3', 35, 44);
      // Subtle aged plaster warmth patches so the wall feels tactile instead of flat
      px(ctx, 20, 120, '#dacbb0', 10, 4);
      px(ctx, 48, 122, '#f4ebd8', 7, 3);
      px(ctx, 100, 119, '#c7b595', 14, 5);
      // Deep under-eave cast shadow band grounding the overhanging roof onto the wall
      px(ctx, 13, 86, '#b5a284', 118, 7);
      px(ctx, 13, 86, '#968469', 118, 3);

      // Rugged Mossy Coastal Fieldstone Foundation Plinth (y=131..152 — sits flush at y=154!)
      fillAshlarWall(
        ctx,
        13,
        131,
        118,
        21,
        {
          base: '#7e7669',
          lit: '#9e9587',
          dark: '#575148',
          mortar: '#38332d'
        },
        7,
        15
      );
      // Subtle grounded bottom foundation shadow row right above the grass seam
      px(ctx, 13, 149, 'rgba(20, 16, 12, 0.28)', 118, 3);
      // Natural coastal moss tucked into stone plinth seams
      px(ctx, 16, 145, '#3e6b25', 9, 5);
      px(ctx, 18, 144, '#63993a', 5, 2);
      px(ctx, 118, 145, '#3e6b25', 10, 5);
      px(ctx, 120, 144, '#63993a', 5, 2);
      px(ctx, 37, 135, '#4b782c', 6, 2);
      px(ctx, 102, 139, '#4b782c', 5, 2);

      // Stout 5px Weathered Driftwood Half-Timber Corner & Bay Posts (world-matched chunky weight!)
      for (const tx of [13, 43, 96, 126]) {
        // Subtle 1px drop shadow cast to the right of each timber post
        if (tx < 120) px(ctx, tx + 5, 88, 'rgba(28, 20, 15, 0.22)', 1, 42);
        px(ctx, tx, 86, '#4a311c', 5, 66);
        px(ctx, tx + 1, 87, '#6e4a2b', 2, 64);
        px(ctx, tx + 1, 87, '#875c38', 1, 64);
      }
      // Chunky horizontal driftwood belt beam separating stucco & stone plinth
      px(ctx, 13, 128, O, 118, 5);
      px(ctx, 13, 129, '#634226', 118, 3);
      px(ctx, 13, 129, '#8c613b', 118, 1);

      // Generous 3/4 Top-Down Sea-Weathered Teal-Slate Shingled Roof (y=30..86 — 56px deep pitch!)
      drawSlopedRoof(ctx, 4, 30, 136, 56, 20, {
        base: '#365e70',
        lit: '#56889c',
        dark: '#213f4d',
        ridge: '#8f6942',
        eave: '#5e3f24'
      });
      // Handcrafted staggered sea-slate shingle accents & sunlit salt-spray edges
      for (let sy = 40; sy <= 76; sy += 7) {
        const shift = ((sy - 40) / 7) % 2 === 0 ? 0 : 6;
        const inset = Math.round(20 * (1 - (sy - 30) / 55));
        for (let sx = 10 + inset + shift; sx < 130 - inset; sx += 12) {
          px(ctx, sx, sy, '#203c4a', 1, 5);
          px(ctx, sx + 2, sy + 1, sx < 70 ? '#6ca0b5' : '#4a7a8f', 5, 1);
        }
      }
      // Subtle timber corbel brackets supporting the overhanging eaves
      for (const cx of [18, 44, 96, 122]) {
        px(ctx, cx, 86, O, 5, 5);
        px(ctx, cx + 1, 86, '#5c3d22', 3, 4);
      }

      // Stout Fieldstone Hearth Chimney on right roof (matches chimneyFracX = 0.84)
      px(ctx, 110, 14, O, 20, 38);
      fillAshlarWall(
        ctx,
        112,
        16,
        16,
        34,
        {
          base: '#7a7268',
          lit: '#9e9589',
          dark: '#524c45',
          mortar: '#302c28'
        },
        6,
        8
      );
      px(ctx, 108, 12, O, 24, 6);
      px(ctx, 110, 13, '#9e9589', 20, 3);
      px(ctx, 110, 13, '#bab2a6', 10, 1);

      // Glowing Harbor Beacon Watch Cupola nestled into the central roof ridge!
      px(ctx, 56, 17, O, 32, 23);
      px(ctx, 58, 19, '#634226', 28, 19);
      px(ctx, 60, 21, '#f59e0b', 24, 14);
      px(ctx, 62, 22, '#fde047', 20, 11);
      px(ctx, 65, 23, '#fef9c3', 11, 7);
      // Cupola muntin mullions framing the warm harbor beacon
      px(ctx, 67, 20, '#382212', 2, 16);
      px(ctx, 75, 20, '#382212', 2, 16);
      px(ctx, 59, 27, '#382212', 26, 2);
      // Weathered verdigris-copper mini hip roof + brass compass spire finial
      for (let ry = 0; ry < 11; ry++) {
        const hw = Math.round(4 + ry * 1.5);
        px(ctx, 72 - hw - 2, 7 + ry, O, hw * 2 + 4, 1);
        px(ctx, 72 - hw, 7 + ry, ry < 3 ? '#5fa89f' : ry < 7 ? '#3d7d78' : '#265956', hw * 2, 1);
        px(ctx, 72 - hw, 7 + ry, 'rgba(255,255,255,0.14)', Math.max(2, Math.floor(hw * 0.6)), 1);
      }
      px(ctx, 71, 2, O, 2, 6);
      px(ctx, 71, 2, '#fde047', 2, 3);

      // Warm Amber Watchhouse Windows with Sea-Blue Shutters & Blooming Coastal Windowboxes
      drawDetailWindow(ctx, 23, 98, 15, 16, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2f1a',
        shutter: '#285269'
      });
      drawDetailWindow(ctx, 106, 98, 15, 16, {
        glass: '#f5b942',
        glow: '#fef3c7',
        frame: '#4a2f1a',
        shutter: '#285269'
      });
      // Lush blooming coastal windowboxes below both windows
      for (const wx of [21, 104]) {
        px(ctx, wx, 114, O, 19, 7);
        px(ctx, wx + 1, 115, '#6e4524', 17, 5);
        px(ctx, wx + 1, 115, '#915f36', 17, 1);
        px(ctx, wx + 2, 112, '#356b29', 15, 4);
        px(ctx, wx + 4, 111, '#facc15', 3, 2);
        px(ctx, wx + 8, 111, '#7dd3fc', 3, 2);
        px(ctx, wx + 13, 112, '#fef08a', 2, 2);
      }

      // Twin Azure-and-Gold Starfall Watch Pennants flanking the arched doorway
      for (const bx of [47, 89]) {
        px(ctx, bx, 96, O, 8, 25);
        px(ctx, bx + 1, 97, '#1b4970', 6, 21);
        px(ctx, bx + 2, 98, '#2b6b9e', 4, 16);
        px(ctx, bx + 3, 101, '#fde047', 2, 6);
        px(ctx, bx + 2, 103, '#fde047', 4, 2);
        px(ctx, bx + 2, 117, '#1b4970', 4, 3);
      }

      // Coiled nautical mooring rope resting on the ground against the left stone plinth
      px(ctx, 27, 141, O, 13, 11);
      px(ctx, 28, 142, '#bfa06b', 11, 9);
      px(ctx, 29, 143, '#dec28c', 9, 2);
      px(ctx, 29, 146, '#8f7245', 9, 1);
      px(ctx, 29, 148, '#dec28c', 9, 2);

      // Glowing brass entrance lantern bracket beside the right door frame
      px(ctx, 91, 124, O, 6, 9);
      px(ctx, 92, 125, '#facc15', 4, 6);
      px(ctx, 93, 126, '#fef9c3', 2, 3);

      // Sturdy Arched Oak Watchhouse Double Doors sitting flush on the ground plinth (y=106..152!)
      drawEntranceDoor(
        ctx,
        56,
        106,
        32,
        46,
        {
          frame: '#422915',
          wood: '#6e4524',
          woodLit: '#996439',
          woodDark: '#422713',
          metal: '#e5b84b'
        },
        true
      );

      // Crisp, Unmistakable Carved Navy-and-Gold WATCH Signboard mounted cleanly on the central eave header!
      drawPlaque(ctx, 72, 78, 'WATCH', {
        bg: '#132d45',
        trim: '#e5b03e',
        text: '#fff9e2',
        rivet: '#7dd3fc'
      });

      // Lush coastal garden shrubs hugging the left & right stone foundation corners straight into the grass!
      for (const [sx, sy] of [
        [13, 150],
        [131, 150]
      ] as const) {
        fillPixelEllipse(ctx, sx, sy + 1, 9, 5, '#1c140f');
        fillPixelEllipse(ctx, sx, sy, 8, 4, '#2d5720');
        fillPixelEllipse(ctx, sx, sy - 1, 7, 3, '#447a2d');
        fillPixelEllipse(ctx, sx - 1, sy - 2, 5, 2, '#649e3d');
        px(ctx, sx - 2, sy - 2, '#fde047', 2, 1);
        px(ctx, sx + 2, sy - 1, '#93c5fd', 2, 1);
      }
    })
  );

  return map;
}
