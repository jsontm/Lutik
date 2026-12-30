import type { ClassId, TileType } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';
import { buildSceneryAtlas, type SceneryAtlas } from './scenery';
import { buildTileAtlas, type TileAtlas } from './tiles';
import {
  AGED_WOOD,
  CANVAS_CLOTH,
  DARK_SLATE_STONE,
  FORGED_STEEL,
  LANTERN_GLOW,
  MOSS_GREEN,
  OAK_WOOD,
  WARM_BRASS,
  WEATHERED_STONE,
  WORLD_INK,
  WROUGHT_IRON
} from './worldPalette';

type WalkPose = 'idle' | 'strideL' | 'pass' | 'strideR';

/**
 * Draws our 32x32 16-bit Knight with crisp dark warm outline, plumed steel helm,
 * matching steel armored arms under gold pauldrons, gleaming upright broadsword,
 * gold-rimmed crimson kite shield, grounded boots (bottom row 30-31), and subtle walk shading.
 */
function drawKnight32(pose: WalkPose): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    const dip = pose === 'strideL' || pose === 'strideR' ? 1 : 0;
    const shieldBob = pose === 'strideL' ? 1 : 0;
    const swordBob = pose === 'strideR' ? 1 : 0;

    // Subtle (~10%) trailing-leg shadow palette matching PR #9 user preference
    const steel = '#dce3ee';
    const steelHi = '#f5f9ff';
    const steelMid = '#b8c4d6';
    const steelTrail = '#c8d1df';
    const boot = '#4a3322';
    const bootHi = '#694a33';
    const bootTrail = '#3f2c1d';

    // === 1. LEGS & BOOTS (anchored flush on bottom rows 27..30, outline on row 31) ===
    if (pose === 'idle') {
      // Left greave & boot
      px(ctx, 11, 22, steel, 4, 5);
      px(ctx, 11, 22, steelHi, 1, 5);
      px(ctx, 14, 22, steelMid, 1, 5);
      px(ctx, 10, 27, boot, 5, 4);
      px(ctx, 10, 27, bootHi, 4, 1);
      // Right greave & boot
      px(ctx, 17, 22, steel, 4, 5);
      px(ctx, 17, 22, steelHi, 1, 5);
      px(ctx, 20, 22, steelMid, 1, 5);
      px(ctx, 17, 27, boot, 5, 4);
      px(ctx, 17, 27, bootHi, 4, 1);
    } else if (pose === 'pass') {
      // Passing mid-stride: legs close together, trailing right slightly subtle-shaded
      px(ctx, 12, 22, steel, 4, 5);
      px(ctx, 12, 22, steelHi, 1, 5);
      px(ctx, 16, 22, steelTrail, 4, 5);
      px(ctx, 11, 27, boot, 5, 4);
      px(ctx, 11, 27, bootHi, 4, 1);
      px(ctx, 16, 27, bootTrail, 5, 4);
    } else if (pose === 'strideL') {
      // Left leg forward & planted firmly on row 30; right leg trails & bends up 2px
      px(ctx, 9, 23, steel, 4, 4);
      px(ctx, 9, 23, steelHi, 1, 4);
      px(ctx, 8, 27, boot, 5, 4);
      px(ctx, 8, 27, bootHi, 4, 1);
      // Trailing right leg (subtle ~10% shadow)
      px(ctx, 18, 23, steelTrail, 4, 3);
      px(ctx, 18, 26, bootTrail, 5, 3);
    } else {
      // Stride R: right leg forward & planted firmly on row 30; left leg trails & bends up 2px
      px(ctx, 10, 23, steelTrail, 4, 3);
      px(ctx, 9, 26, bootTrail, 5, 3);
      // Forward right leg
      px(ctx, 19, 23, steel, 4, 4);
      px(ctx, 19, 23, steelHi, 1, 4);
      px(ctx, 19, 27, boot, 5, 4);
      px(ctx, 19, 27, bootHi, 4, 1);
    }

    // === 2. TORSO: Royal Steel-Blue Surcoat, Gold Crest, Leather Belt & Tassets ===
    const ty = 13 + dip;
    px(ctx, 10, ty, '#3f5b85', 12, 10);
    px(ctx, 11, ty, '#5172a3', 9, 6); // sunlit chest highlight
    px(ctx, 10, ty + 7, '#31486b', 12, 3); // lower skirt shade
    // Gold collar & bold heraldic chest emblem
    px(ctx, 13, ty, '#e8bc4f', 6, 1);
    px(ctx, 13, ty + 3, '#f5d269', 6, 2);
    px(ctx, 15, ty + 2, '#f5d269', 2, 4);
    px(ctx, 13, ty + 5, '#b88627', 6, 1);
    // Leather belt & brass buckle
    px(ctx, 10, ty + 6, '#4d3220', 12, 2);
    px(ctx, 14, ty + 6, '#f2ca5c', 4, 2);
    px(ctx, 15, ty + 6, '#b88627', 2, 1);
    // Tasset trim
    px(ctx, 11, ty + 9, '#d6a438', 10, 1);

    // === 3. MATCHING GOLD PAULDRONS & POLISHED STEEL ARMS ON BOTH SIDES ===
    // Left pauldron + left armored steel arm
    px(ctx, 7, ty, '#d9a434', 4, 3);
    px(ctx, 7, ty, '#f7d972', 3, 1);
    px(ctx, 7, ty + 2, '#9e6f1c', 4, 1);
    px(ctx, 7, ty + 3, steel, 3, 5);
    px(ctx, 7, ty + 3, steelHi, 1, 4);
    px(ctx, 9, ty + 3, steelMid, 1, 5);

    // Right pauldron + right armored steel arm + gauntlet gripping sword hilt
    px(ctx, 21, ty, '#d9a434', 4, 3);
    px(ctx, 22, ty, '#f7d972', 3, 1);
    px(ctx, 21, ty + 2, '#9e6f1c', 4, 1);
    px(ctx, 22, ty + 3, steel, 3, 5 + swordBob);
    px(ctx, 22, ty + 3, steelHi, 1, 4);
    px(ctx, 24, ty + 3, steelMid, 1, 4 + swordBob);
    // Right steel gauntlet extending outward to wrap around the sword grip
    px(ctx, 24, ty + 5 + swordBob, steel, 3, 3);
    px(ctx, 24, ty + 5 + swordBob, steelHi, 2, 1);

    // === 4. PLUMED STEEL GREATHELM ===
    const hy = 3 + dip;
    // Flowing golden helm crest plume
    px(ctx, 12, hy, '#d9a434', 8, 3);
    px(ctx, 13, hy - 1, '#f7d972', 6, 2);
    px(ctx, 11, hy + 1, '#b88322', 2, 2);
    px(ctx, 19, hy + 1, '#b88322', 2, 2);
    // Rounded polished steel helmet dome
    px(ctx, 10, hy + 2, steel, 12, 8);
    px(ctx, 9, hy + 4, steel, 14, 5);
    // Bright top-left metallic helm specular gleam
    px(ctx, 11, hy + 2, steelHi, 6, 2);
    px(ctx, 10, hy + 4, steelHi, 3, 3);
    // Sculpted cheek & chin bevel shade
    px(ctx, 20, hy + 4, steelMid, 3, 5);
    px(ctx, 11, hy + 8, steelMid, 10, 2);
    px(ctx, 12, hy + 9, '#a4b2c7', 8, 1);
    // Dark recessed visor slit & crisp alert eyes
    px(ctx, 11, hy + 5, '#2a303b', 10, 2);
    px(ctx, 12, hy + 5, '#15181f', 2, 2);
    px(ctx, 18, hy + 5, '#15181f', 2, 2);
    px(ctx, 15, hy + 5, steel, 2, 2); // steel nasal bridge!
    px(ctx, 12, hy + 5, '#596b85', 1, 1); // subtle eye glint
    px(ctx, 18, hy + 5, '#596b85', 1, 1);

    // === 5. GOLD-RIMMED CRIMSON HERALDIC KITE SHIELD (LEFT ARM) ===
    const sy = ty + 3 + shieldBob;
    // Gold outer rim tapering cleanly into a kite shield point
    px(ctx, 1, sy, '#f5d269', 8, 2);
    px(ctx, 1, sy + 2, '#e3b242', 8, 5);
    px(ctx, 2, sy + 7, '#c99328', 6, 2);
    px(ctx, 3, sy + 9, '#b37e1e', 4, 2);
    px(ctx, 4, sy + 11, '#9e6b16', 2, 1);
    // Shaded heraldic crimson field
    px(ctx, 2, sy + 1, '#c9382e', 6, 6);
    px(ctx, 2, sy + 1, '#e04f43', 3, 2); // upper-left shine
    px(ctx, 3, sy + 7, '#99221d', 4, 2);
    px(ctx, 4, sy + 9, '#7d1915', 2, 1);
    // Embossed golden cross emblem in center of shield
    px(ctx, 4, sy + 2, '#fae084', 2, 6);
    px(ctx, 3, sy + 4, '#f5d269', 4, 2);

    // === 6. UNMISTAKABLE UPRIGHT GLEAMING LONGSWORD (RIGHT HAND) ===
    const wy = ty + 3 + swordBob; // Crossguard Y (~16-17)
    // Tall double-edged steel blade rising straight up cleanly beside the helmet!
    const tipY = Math.max(1, wy - 14);
    px(ctx, 27, tipY, '#ffffff', 1, 2); // Razor point
    px(ctx, 27, tipY + 2, '#ffffff', 1, wy - tipY - 2); // Bright sunlit cutting edge
    px(ctx, 28, tipY + 1, '#dbe4f2', 1, wy - tipY - 1); // Steel center ridge
    px(ctx, 29, tipY + 2, '#91a1b8', 1, wy - tipY - 2); // Shaded right bevel
    // Ornate wide golden crossguard
    px(ctx, 25, wy, '#f7d972', 6, 2);
    px(ctx, 25, wy + 1, '#c28c25', 6, 1);
    // Dark wrapped leather grip held by steel gauntlet
    px(ctx, 27, wy + 2, '#4a2e1b', 2, 3);
    px(ctx, 26, wy + 2, steelHi, 2, 2); // Gauntlet fingers gripping hilt!
    // Gleaming gold pommel
    px(ctx, 27, wy + 5, '#f5d269', 2, 2);
    px(ctx, 28, wy + 6, '#b88322', 1, 1);
  });

  return applyPixelOutline(c, '#1c1511');
}

/**
 * Draws our 32x32 16-bit Wizard with pointed starlight hat, flowing layered sapphire robes,
 * ornate arcane oak staff topped with a pulsing cyan starlight crystal (floats above ground!).
 */
function drawWizard32(frame: number): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    const sway = frame === 1 ? 1 : 0;

    // === 1. POINTED STARLIGHT HAT ===
    px(ctx, 14 + sway, 1, '#3268ab', 5, 2);
    px(ctx, 16 + sway, 1, '#589be0', 2, 1);
    px(ctx, 12, 3, '#2b5b96', 8, 3);
    px(ctx, 13, 3, '#4c8bd1', 4, 2);
    px(ctx, 10, 6, '#234c80', 12, 3);
    px(ctx, 11, 6, '#3b76bd', 6, 2);
    // Golden arcane hatband & buckle
    px(ctx, 10, 8, '#e8bc4f', 12, 2);
    px(ctx, 14, 8, '#fff099', 4, 2);
    px(ctx, 15, 8, '#a6741e', 2, 1);
    // Wide sweeping hat brim
    px(ctx, 6, 10, '#1f4473', 20, 2);
    px(ctx, 7, 10, '#3a75bd', 16, 1);

    // === 2. EXPRESSIVE SHADED FACE ===
    px(ctx, 11, 12, '#e6b896', 10, 5);
    px(ctx, 11, 12, '#c99773', 10, 1); // soft brim shadow
    px(ctx, 12, 13, '#f7d4b7', 7, 3);
    // Bright dark eyes with glint & rosy cheeks
    px(ctx, 13, 14, '#1b1817', 2, 2);
    px(ctx, 18, 14, '#1b1817', 2, 2);
    px(ctx, 13, 14, '#5ec8f2', 1, 1);
    px(ctx, 18, 14, '#5ec8f2', 1, 1);
    // Short sage beard / collar tuft
    px(ctx, 13, 16, '#dbe6f5', 6, 2);
    px(ctx, 14, 17, '#ffffff', 4, 1);

    // === 3. FLOWING LAYERED SAPPHIRE ROBES & ARMS ===
    px(ctx, 9, 17, '#27548a', 14, 11);
    px(ctx, 10, 17, '#356eb3', 10, 9);
    px(ctx, 11, 18, '#4e8ed4', 4, 7); // sunlit robe fold
    // Left & right flowing wizard sleeves
    px(ctx, 6, 18, '#2b5b96', 4, 6);
    px(ctx, 6, 18, '#4884c9', 2, 4);
    px(ctx, 6, 23, '#e8bc4f', 4, 1);
    px(ctx, 22, 18, '#2b5b96', 4, 5);
    px(ctx, 22, 18, '#4884c9', 2, 3);
    px(ctx, 22, 22, '#e8bc4f', 4, 1);
    px(ctx, 25, 20, '#f2cca8', 2, 2); // right hand gripping staff!

    // Gold vertical arcane embroidery & sash
    px(ctx, 14, 18, '#e8bc4f', 4, 10);
    px(ctx, 15, 18, '#fff099', 2, 9);
    px(ctx, 10, 21, '#c99328', 12, 2);
    px(ctx, 14, 21, '#5ec8f2', 4, 2); // sapphire belt gem

    // Billowing floating robe hem (lifts off bottom rows 29-31 so Wizard visibly levitates!)
    const hemShift = frame === 1 ? -1 : 1;
    px(ctx, 8 + hemShift, 26, '#3c7cc7', 16, 2);
    px(ctx, 9 + hemShift, 28, '#66aef5', 5, 1);
    px(ctx, 17 + hemShift, 28, '#66aef5', 5, 1);

    // === 4. GNARLED OAK ARCANE STAFF & GLOWING STARLIGHT CRYSTAL ===
    px(ctx, 27, 13, '#6b4222', 2, 16);
    px(ctx, 27, 13, '#9c673b', 1, 15);
    // Golden cradle prongs
    px(ctx, 25, 11, '#e8bc4f', 6, 2);
    px(ctx, 25, 9, '#f5d269', 1, 3);
    px(ctx, 30, 9, '#f5d269', 1, 3);
    // Faceted glowing cyan crystal
    const glow = frame === 1 ? '#b8f5ff' : '#7ae3ff';
    px(ctx, 26, 7, '#2f9ed6', 4, 5);
    px(ctx, 27, 6, glow, 2, 5);
    px(ctx, 27, 7, '#ffffff', 1, 2);
  });

  return applyPixelOutline(c, '#161b26');
}

/**
 * Draws our 32x32 16-bit Ranger with layered emerald hood & cloak, feathered shoulder quiver,
 * stitched leather jerkin, curved recurve hunter's bow, grounded boots on row 30-31, and subtle walk shading.
 */
function drawRanger32(pose: WalkPose): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    const dip = pose === 'strideL' || pose === 'strideR' ? 1 : 0;
    const leg = '#594a3c';
    const legHi = '#736150';
    const legTrail = '#4e4135';
    const boot = '#422e1f';
    const bootHi = '#614530';
    const bootTrail = '#38271a';

    // === 1. LEGS & BOOTS (flush on bottom rows 27..30, outline row 31) ===
    if (pose === 'idle') {
      px(ctx, 11, 22, leg, 4, 5);
      px(ctx, 11, 22, legHi, 1, 5);
      px(ctx, 10, 27, boot, 5, 4);
      px(ctx, 10, 27, bootHi, 4, 1);

      px(ctx, 17, 22, leg, 4, 5);
      px(ctx, 17, 22, legHi, 1, 5);
      px(ctx, 17, 27, boot, 5, 4);
      px(ctx, 17, 27, bootHi, 4, 1);
    } else if (pose === 'pass') {
      px(ctx, 12, 22, leg, 4, 5);
      px(ctx, 12, 22, legHi, 1, 5);
      px(ctx, 16, 22, legTrail, 4, 5);
      px(ctx, 11, 27, boot, 5, 4);
      px(ctx, 11, 27, bootHi, 4, 1);
      px(ctx, 16, 27, bootTrail, 5, 4);
    } else if (pose === 'strideL') {
      px(ctx, 9, 23, leg, 4, 4);
      px(ctx, 9, 23, legHi, 1, 4);
      px(ctx, 8, 27, boot, 5, 4);
      px(ctx, 8, 27, bootHi, 4, 1);
      px(ctx, 18, 23, legTrail, 4, 3);
      px(ctx, 18, 26, bootTrail, 5, 3);
    } else {
      px(ctx, 10, 23, legTrail, 4, 3);
      px(ctx, 9, 26, bootTrail, 5, 3);
      px(ctx, 19, 23, leg, 4, 4);
      px(ctx, 19, 23, legHi, 1, 4);
      px(ctx, 19, 27, boot, 5, 4);
      px(ctx, 19, 27, bootHi, 4, 1);
    }

    const ty = 13 + dip;

    // === 2. FEATHERED ARROW QUIVER PEEKING OVER LEFT SHOULDER ===
    px(ctx, 6, ty - 5, '#8c5a30', 3, 7);
    px(ctx, 5, ty - 7, '#f2ede4', 2, 3);
    px(ctx, 8, ty - 6, '#d9534f', 2, 2);

    // === 3. EMERALD CLOAK & STITCHED LEATHER JERKIN ===
    // Flowing green forest cloak behind torso
    px(ctx, 7, ty, '#2b6136', 18, 10);
    px(ctx, 7, ty, '#3f874c', 4, 9);
    px(ctx, 8, ty, '#58ad63', 2, 5);
    px(ctx, 21, ty, '#3a7d46', 4, 9);
    // Stitched tan leather jerkin center
    px(ctx, 11, ty + 1, '#785031', 10, 9);
    px(ctx, 12, ty + 1, '#946640', 6, 5);
    // Diagonal quiver strap & golden belt clasp
    px(ctx, 11, ty + 1, '#4a2f1a', 2, 2);
    px(ctx, 13, ty + 3, '#4a2f1a', 2, 2);
    px(ctx, 15, ty + 5, '#4a2f1a', 2, 2);
    px(ctx, 11, ty + 6, '#4a2f1a', 10, 2);
    px(ctx, 14, ty + 6, '#f0c654', 4, 2);
    // Matching gauntleted hands
    px(ctx, 7, ty + 6, '#6e4729', 3, 3);
    px(ctx, 22, ty + 5, '#6e4729', 4, 3);
    px(ctx, 24, ty + 5, '#f0c8a4', 2, 2); // hand gripping recurve bow!

    // === 4. FOREST HOOD & SHADED FACE ===
    const hy = 3 + dip;
    // Layered peaked emerald hood
    px(ctx, 11, hy, '#2e6638', 10, 2);
    px(ctx, 12, hy, '#4ea157', 6, 1);
    px(ctx, 9, hy + 2, '#3a7d46', 14, 8);
    px(ctx, 10, hy + 2, '#54ab5e', 7, 3);
    px(ctx, 20, hy + 3, '#26542f', 3, 6);
    // Face tucked inside hood
    px(ctx, 11, hy + 4, '#ecc39e', 10, 6);
    px(ctx, 11, hy + 4, '#cfa27e', 10, 1); // hood shadow
    px(ctx, 12, hy + 5, '#f7d5b5', 7, 4);
    // Crisp dark eyes & warm brow
    px(ctx, 13, hy + 6, '#1f1b18', 2, 2);
    px(ctx, 18, hy + 6, '#1f1b18', 2, 2);
    px(ctx, 13, hy + 6, '#ffffff', 1, 1);
    px(ctx, 18, hy + 6, '#ffffff', 1, 1);
    // Emerald neck scarf clasp
    px(ctx, 10, hy + 9, '#2b6136', 12, 2);
    px(ctx, 15, hy + 9, '#f0c654', 2, 2);

    // === 5. CURVED LAMINATED RECURVE HUNTER'S BOW (RIGHT HAND) ===
    const by = ty - 1;
    const bowShift = pose === 'strideL' ? 1 : 0;
    // Taut bowstring
    px(ctx, 25 + bowShift, by + 1, '#e6dfd1', 1, 12);
    // Upper curved bow limb
    px(ctx, 25 + bowShift, by, '#c99352', 2, 2);
    px(ctx, 27 + bowShift, by + 1, '#a87139', 2, 3);
    px(ctx, 28 + bowShift, by + 4, '#8f5b2c', 2, 6);
    px(ctx, 28 + bowShift, by + 5, '#d6a465', 1, 4); // sunlit highlight
    // Lower curved bow limb
    px(ctx, 27 + bowShift, by + 10, '#a87139', 2, 3);
    px(ctx, 25 + bowShift, by + 12, '#c99352', 2, 2);
    // Knocked steel-tipped arrow ready!
    px(ctx, 24 + bowShift, by + 6, '#754e2b', 6, 1);
    px(ctx, 29 + bowShift, by + 5, '#e8f0fa', 2, 3);
  });

  return applyPixelOutline(c, '#181f16');
}

function shadeNpcHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Painterly 3/4 NPC primitive matching characterSprites.ts: uses warm material-tinted
 * internal seams (no harsh black internal grids!) with top-left world sunlight,
 * rounded shoulder chamfer on torsos, and bottom-right bounce shading, while
 * applyPixelOutline() wraps each finished NPC in one crisp #1c140f silhouette.
 */
function npcBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  hi: string | null,
  dark: string | null,
  _outline: string = WORLD_INK.primary
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rw = Math.round(w);
  const rh = Math.round(h);
  if (rw <= 0 || rh <= 0) return;
  const seam = dark ? shadeNpcHex(dark, 0.72) : shadeNpcHex(fill, 0.58);
  // Hero-matched sloped shoulders & subtle waist taper on torso-sized blocks (no stiff rectangular bricks!)
  if (rw >= 10 && rh >= 10) {
    const chestH = Math.min(6, Math.max(4, Math.floor(rh * 0.5)));
    const waistH = Math.max(2, rh - chestH);
    px(ctx, rx + 1, ry, fill, rw - 2, 1);
    px(ctx, rx, ry + 1, fill, rw, chestH - 1);
    px(ctx, rx + 1, ry + chestH, fill, rw - 2, waistH);
    if (hi) {
      px(ctx, rx + 1, ry, hi, Math.max(2, Math.floor((rw - 2) * 0.48)), 1);
      px(ctx, rx, ry + 1, hi, Math.max(2, Math.floor(rw * 0.36)), Math.max(2, chestH - 1));
      px(ctx, rx + 1, ry + chestH, hi, Math.max(1, Math.floor((rw - 2) * 0.28)), Math.max(1, waistH - 1));
    }
    if (dark) {
      px(ctx, rx + rw - 2, ry + 1, dark, 2, chestH - 1);
      px(ctx, rx + rw - 3, ry + chestH, dark, 2, waistH);
      px(ctx, rx + 1, ry + rh - 1, dark, rw - 2, 1);
      // Subtle under-chin neck cast shadow anchoring head onto collarbone
      px(ctx, rx + Math.floor(rw / 2) - 2, ry, dark, 4, 1);
    }
    return;
  }
  px(ctx, rx, ry, seam, rw, rh);
  if (rw > 2 && rh > 2) {
    px(ctx, rx + 1, ry + 1, fill, rw - 2, rh - 2);
    if (hi && rw > 3) {
      px(ctx, rx + 1, ry + 1, hi, Math.max(1, Math.floor((rw - 2) * 0.52)), 1);
    }
    if (hi && rh > 3) {
      px(ctx, rx + 1, ry + 1, hi, 1, Math.max(1, rh - 3));
    }
    if (dark && rh > 3) {
      px(ctx, rx + 1, ry + rh - 2, dark, rw - 2, 1);
    }
    if (dark && rw > 3) {
      px(ctx, rx + rw - 2, ry + 2, dark, 1, Math.max(1, rh - 3));
    }
  }
}

export type NpcPose = 'idle0' | 'idle1' | 'blink' | 'work0' | 'work1' | 'walkL' | 'walkR';

function renderNpcLegs(
  ctx: CanvasRenderingContext2D,
  cx: number,
  hipY: number,
  opts: {
    kind: 'trousers' | 'gown' | 'robe';
    main: string;
    hi: string;
    dark: string;
    trim?: string;
    bootM?: string;
    bootH?: string;
    bootD?: string;
  },
  stride: -1 | 0 | 1 = 0
): void {
  const bM = opts.bootM ?? OAK_WOOD.dark;
  const bH = opts.bootH ?? OAK_WOOD.mid;
  const bD = opts.bootD ?? OAK_WOOD.deep;

  if (opts.kind === 'trousers') {
    const lDx = stride === -1 ? -2 : stride === 1 ? 1 : 0;
    const lDy = stride === -1 ? -1 : 0;
    const rDx = stride === 1 ? 2 : stride === -1 ? -1 : 0;
    const rDy = stride === 1 ? -1 : 0;
    // Hero-matched pelvic waist bridge + sleek 4px thighs tapering cleanly to 3px ankles & symmetrical fitted 4x3 boots!
    px(ctx, cx - 4, hipY - 1, opts.dark, 9, 2);
    px(ctx, cx - 4, hipY - 1, opts.main, 7, 1);
    px(ctx, cx - 4, hipY - 1, opts.hi, 3, 1);
    const lx = cx - 4 + Math.round(lDx * 0.5);
    const rx = cx + 1 + Math.round(rDx * 0.5);
    // Upper thighs (4px) + subtle knee fold crease + tapered shins (3px) matching characterSprites.ts!
    px(ctx, lx, hipY, opts.main, 4, 5);
    px(ctx, lx, hipY, opts.hi, 1, 5);
    px(ctx, lx + 3, hipY, opts.dark, 1, 5);
    px(ctx, lx + 1, hipY + 3, opts.dark, 2, 1); // left knee crease
    px(ctx, lx + 1, hipY + 5, opts.main, 3, 3);
    px(ctx, lx + 1, hipY + 5, opts.hi, 1, 2);
    px(ctx, lx + 3, hipY + 5, opts.dark, 1, 3);

    px(ctx, rx, hipY, opts.main, 4, 5);
    px(ctx, rx, hipY, opts.hi, 1, 5);
    px(ctx, rx + 3, hipY, opts.dark, 1, 5);
    px(ctx, rx + 1, hipY + 3, opts.dark, 2, 1); // right knee crease
    px(ctx, rx, hipY + 5, opts.main, 3, 3);
    px(ctx, rx, hipY + 5, opts.hi, 1, 2);
    px(ctx, rx + 2, hipY + 5, opts.dark, 1, 3);

    // Symmetrical fitted front-view boots flush on row 43 (matches player front boots!)
    px(ctx, cx - 4 + lDx, 41 + lDy, bM, 4, 3);
    px(ctx, cx - 4 + lDx, 41 + lDy, bH, 2, 1);
    px(ctx, cx - 1 + lDx, 41 + lDy, bD, 1, 3);
    px(ctx, cx - 4 + lDx, 43 + lDy, bD, 4, 1);

    px(ctx, cx + 1 + rDx, 41 + rDy, bM, 4, 3);
    px(ctx, cx + 1 + rDx, 41 + rDy, bH, 2, 1);
    px(ctx, cx + 4 + rDx, 41 + rDy, bD, 1, 3);
    px(ctx, cx + 1 + rDx, 43 + rDy, bD, 4, 1);
  } else {
    const hemShift = stride;
    // Sculpted layered gown / robe skirt with smooth waist-to-hem flare & 3-tone vertical drapery folds
    px(ctx, cx - 5, hipY - 1, opts.main, 10, 4);
    px(ctx, cx - 6 + hemShift, hipY + 3, opts.main, 12, 6);
    // Top-left sunlit drapery pleats & shadowed right drapery fold
    px(ctx, cx - 5, hipY, opts.hi, 3, 4);
    px(ctx, cx - 6 + hemShift, hipY + 3, opts.hi, 3, 5);
    px(ctx, cx - 1, hipY + 1, opts.hi, 1, 7);
    px(ctx, cx + 3, hipY, opts.dark, 2, 4);
    px(ctx, cx + 3 + hemShift, hipY + 3, opts.dark, 3, 6);
    px(ctx, cx, hipY + 1, opts.dark, 1, 7);
    if (opts.trim) {
      px(ctx, cx - 6 + hemShift, hipY + 8, opts.trim, 12, 1);
      px(ctx, cx - 5 + hemShift, hipY + 8, shadeNpcHex(opts.trim, 1.18), 4, 1);
    }
    // Neat grounded slippers/boots locked flush onto row 43
    const lDy = stride === -1 ? -1 : 0;
    const rDy = stride === 1 ? -1 : 0;
    px(ctx, cx - 5 + (stride === -1 ? -1 : 0), 41 + lDy, bM, 4, 3);
    px(ctx, cx - 5 + (stride === -1 ? -1 : 0), 41 + lDy, bH, 2, 1);
    px(ctx, cx - 5 + (stride === -1 ? -1 : 0), 43 + lDy, bD, 4, 1);
    px(ctx, cx + 1 + (stride === 1 ? 1 : 0), 41 + rDy, bM, 4, 3);
    px(ctx, cx + 1 + (stride === 1 ? 1 : 0), 41 + rDy, bH, 2, 1);
    px(ctx, cx + 1 + (stride === 1 ? 1 : 0), 43 + rDy, bD, 4, 1);
  }
}

interface NpcArmGrip {
  /** Center X of the right hand grip (exact pivot for held handles, hilts & shafts). */
  hx: number;
  /** Center Y of the right hand grip. */
  hy: number;
  /** Redraws front fingers/knuckles OVER the weapon/tool handle so the NPC visibly grips it. */
  drawFingersOverGrip: () => void;
}

function npcPxLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size = 1
): void {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    px(ctx, Math.round(x0 + dx * t), Math.round(y0 + dy * t), color, size, size);
  }
}

/**
 * Draws a heroic greatsword/sword strapped diagonally across an NPC's back
 * (drawn behind cloak/torso so hilt & crossguard peek cleanly over the right shoulder
 * and leather scabbard tip peeks past the left hip).
 */
function drawNpcBackSheathedSword(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pal: {
    scabbard: string;
    scabbardHi: string;
    trim: string;
    guard: string;
    guardHi: string;
    grip: string;
    pommel: string;
    rune?: string;
  }
): void {
  const topX = cx + 11;
  const topY = cy - 11;
  const midX = cx + 7;
  const midY = cy - 6;
  const botX = cx - 9;
  const botY = cy + 16;
  const dx = botX - topX;
  const dy = botY - topY;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const perpX = -uy;
  const perpY = ux;

  // Wrapped leather scabbard + metallic tip chape extending behind torso to left hip
  npcPxLine(ctx, midX, midY, botX, botY, pal.scabbard, 3);
  npcPxLine(ctx, midX - perpX * 0.9, midY - perpY * 0.9, botX - perpX * 0.9, botY - perpY * 0.9, pal.scabbardHi, 1);
  // Decorative trim collar & metallic scabbard tip chape
  px(ctx, Math.round(botX) - 1, Math.round(botY) - 1, pal.trim, 3, 3);
  px(ctx, Math.round(botX) - 1, Math.round(botY) - 1, '#ffffff', 1, 1);

  // Leather hilt peeking over right shoulder + beveled crossguard + pommel
  npcPxLine(ctx, topX, topY, midX, midY, pal.grip, 2);
  npcPxLine(ctx, midX - perpX * 3.5, midY - perpY * 3.5, midX + perpX * 3.5, midY + perpY * 3.5, pal.guard, 2);
  npcPxLine(
    ctx,
    midX - ux - perpX * 3.2,
    midY - uy - perpY * 3.2,
    midX - ux + perpX * 3.2,
    midY - uy + perpY * 3.2,
    pal.guardHi,
    1
  );
  if (pal.rune) {
    px(ctx, Math.round(midX), Math.round(midY), pal.rune, 2, 2);
  }
  px(ctx, Math.round(topX) - 1, Math.round(topY) - 1, pal.pommel, 3, 2);
  px(ctx, Math.round(topX) - 1, Math.round(topY) - 1, '#ffffff', 1, 1);
}

/** Draws a stitched leather arrow quiver with feathered arrows strapped across an NPC's back. */
function drawNpcBackQuiver(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  // Diagonal leather quiver tube behind left shoulder
  npcPxLine(ctx, cx - 9, cy - 8, cx - 4, cy + 4, OAK_WOOD.dark, 3);
  npcPxLine(ctx, cx - 9, cy - 8, cx - 5, cy + 2, OAK_WOOD.lit, 1);
  px(ctx, cx - 10, cy - 9, WARM_BRASS.mid, 4, 2);
  // Crisp white & emerald arrow fletchings peeking over shoulder
  px(ctx, cx - 12, cy - 13, '#f8fafc', 2, 3);
  px(ctx, cx - 11, cy - 11, '#86efac', 2, 2);
  px(ctx, cx - 9, cy - 14, '#e2e8f0', 2, 3);
  px(ctx, cx - 8, cy - 12, '#4ade80', 1, 2);
  px(ctx, cx - 6, cy - 12, '#f8fafc', 2, 2);
}

/**
 * Draws an anatomically faithful held sword centered squarely ON THE LEATHER GRIP at (hx, hy):
 * pommel sits cleanly behind the hand, leather grip runs through the palm, sculpted crossguard
 * sits right at the front of the knuckles, and a 3-tone beveled steel blade tapers along angleDeg.
 */
function drawNpcHeldSword(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  angleDeg: number,
  pal: {
    edge: string;
    mid: string;
    dark: string;
    guard: string;
    guardHi: string;
    grip: string;
    pommel: string;
    rune?: string;
  },
  bladeLen = 15
): void {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const perpX = -sin;
  const perpY = cos;
  const O = WORLD_INK.primary;

  // Leather grip passing squarely through the fist at (hx, hy) + pommel cleanly behind wrist
  npcPxLine(ctx, hx - cos * 3.2, hy - sin * 3.2, hx + cos * 1.8, hy + sin * 1.8, pal.grip, 2);
  const pmX = Math.round(hx - cos * 3.8);
  const pmY = Math.round(hy - sin * 3.8);
  px(ctx, pmX - 1, pmY - 1, pal.pommel, 2, 2);
  px(ctx, pmX - 1, pmY - 1, '#ffffff', 1, 1);

  // Subtle internal ink seam right where crossguard meets blade for crisp silhouette readability
  const gx = hx + cos * 2.4;
  const gy = hy + sin * 2.4;
  npcPxLine(ctx, gx - perpX * 3.6, gy - perpY * 3.6, gx + perpX * 3.6, gy + perpY * 3.6, pal.guard, 2);
  npcPxLine(
    ctx,
    gx - cos * 0.6 - perpX * 3.3,
    gy - sin * 0.6 - perpY * 3.3,
    gx - cos * 0.6 + perpX * 3.3,
    gy - sin * 0.6 + perpY * 3.3,
    pal.guardHi,
    1
  );

  // Tapered 3-tone beveled steel blade extending cleanly along angleDeg
  npcPxLine(
    ctx,
    hx + cos * 3.5 + perpX * 1.1,
    hy + sin * 3.5 + perpY * 1.1,
    hx + cos * (bladeLen - 2.2) + perpX * 0.9,
    hy + sin * (bladeLen - 2.2) + perpY * 0.9,
    pal.dark,
    1
  );
  npcPxLine(
    ctx,
    hx + cos * 3.5,
    hy + sin * 3.5,
    hx + cos * (bladeLen - 0.8),
    hy + sin * (bladeLen - 0.8),
    pal.mid,
    2
  );
  npcPxLine(
    ctx,
    hx + cos * 3.5 - perpX * 0.9,
    hy + sin * 3.5 - perpY * 0.9,
    hx + cos * (bladeLen - 1.2) - perpX * 0.7,
    hy + sin * (bladeLen - 1.2) - perpY * 0.7,
    pal.edge,
    1
  );
  // Crisp sharp blade point & subtle fuller dark crease near guard
  px(ctx, Math.round(hx + cos * bladeLen), Math.round(hy + sin * bladeLen), '#ffffff', 1, 1);
  px(ctx, Math.round(hx + cos * 3.4), Math.round(hy + sin * 3.4), O, 1, 1);
  if (pal.rune) {
    px(ctx, Math.round(hx + cos * 6.5), Math.round(hy + sin * 6.5), pal.rune, 1, 1);
  }
}

function renderNpcArms(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: {
    sleeveM: string;
    sleeveH: string;
    sleeveD: string;
    cuff?: string;
    skinM?: string;
    skinH?: string;
    skinD?: string;
    rightPose?: 'down' | 'hold' | 'raised' | 'hip' | 'rest_low';
    leftPose?: 'down' | 'hip';
    workStyle?: 'swing' | 'lift' | 'planted' | 'sword_check' | 'free';
    pauldronM?: string;
    pauldronH?: string;
  },
  pose: NpcPose = 'idle0'
): NpcArmGrip {
  const handM = opts.skinM ?? '#f2caa4';
  const handH = opts.skinH ?? '#ffe7ce';
  const handD = opts.skinD ?? '#c28c63';
  const shY = cy + 1;
  const workStyle = opts.workStyle ?? 'lift';
  const effLeftPose = pose === 'walkL' ? 'hip' : pose === 'work0' && workStyle === 'swing' ? 'hip' : (opts.leftPose ?? 'down');

  const drawSleeve = (x: number, y: number, w: number, h: number) => {
    px(ctx, x, y, opts.sleeveM, w, h);
    px(ctx, x, y, opts.sleeveH, 1, Math.max(1, h - 1));
    px(ctx, x + w - 1, y, opts.sleeveD, 1, h);
    px(ctx, x, y + h - 1, opts.sleeveD, w, 1);
  };
  const drawHand = (x: number, y: number) => {
    px(ctx, x, y, handM, 3, 3);
    px(ctx, x, y, handH, 1, 2);
    px(ctx, x + 2, y + 1, handD, 1, 2);
  };

  // Left arm (sunlit top-left side matching unified hero arm proportions!)
  if (effLeftPose === 'hip') {
    drawSleeve(cx - 8, shY, 3, 5);
    if (opts.cuff) px(ctx, cx - 8, shY + 4, opts.cuff, 3, 1);
    drawHand(cx - 7, shY + 5);
  } else {
    const lSwing = pose === 'walkR' ? -1 : 0;
    drawSleeve(cx - 8 + lSwing, shY, 3, 6);
    if (opts.cuff) px(ctx, cx - 8 + lSwing, shY + 5, opts.cuff, 3, 1);
    drawHand(cx - 8 + lSwing, shY + 6);
  }
  if (opts.pauldronM) {
    px(ctx, cx - 9, shY - 1, opts.pauldronM, 4, 3);
    px(ctx, cx - 9, shY - 1, opts.pauldronH ?? opts.sleeveH, 2, 1);
    px(ctx, cx - 9, shY + 1, opts.sleeveD, 4, 1);
  }

  // Right arm (prop-holding side, returning exact grip center so weapons/tools NEVER detach!)
  let handTopX = cx + 10;
  let handTopY = shY + 3;

  if (workStyle === 'swing' && pose === 'work0') {
    // High heft / windup for forge hammers, felling axes & pickaxes
    drawSleeve(cx + 5, shY - 1, 4, 3);
    drawSleeve(cx + 8, shY - 3, 3, 5);
    if (opts.cuff) px(ctx, cx + 8, shY - 3, opts.cuff, 3, 1);
    handTopX = cx + 8;
    handTopY = shY - 5;
    drawHand(handTopX, handTopY);
  } else if (workStyle === 'sword_check') {
    // Relaxed natural swordsman arm at hip (idle/walk/work1) & subtle ready shift on work0
    const isCheck = pose === 'work0';
    const rSwing = pose === 'walkL' ? 1 : pose === 'walkR' ? -1 : 0;
    if (isCheck) {
      drawSleeve(cx + 5, shY, 3, 5);
      drawSleeve(cx + 7, shY + 3, 3, 3);
      if (opts.cuff) px(ctx, cx + 8, shY + 3, opts.cuff, 1, 3);
      handTopX = cx + 9;
      handTopY = shY + 3;
      drawHand(handTopX, handTopY);
    } else {
      drawSleeve(cx + 5, shY, 3, 5);
      drawSleeve(cx + 6 + rSwing, shY + 4, 3, 3);
      if (opts.cuff) px(ctx, cx + 6 + rSwing, shY + 5, opts.cuff, 3, 1);
      handTopX = cx + 8 + rSwing;
      handTopY = shY + 5;
      drawHand(handTopX, handTopY);
    }
  } else if (workStyle === 'planted') {
    // Grounded polearms/halberds: hand stays firmly locked on shaft across every pose!
    const liftY = pose === 'work0' ? -1 : 0;
    drawSleeve(cx + 5, shY, 3, 5);
    drawSleeve(cx + 7, shY + 2 + liftY, 4, 3);
    if (opts.cuff) px(ctx, cx + 9, shY + 2 + liftY, opts.cuff, 1, 3);
    handTopX = cx + 10;
    handTopY = shY + 2 + liftY;
    drawHand(handTopX, handTopY);
  } else if (workStyle === 'free') {
    // Unarmed / back-carried weapon NPCs: confident hand-on-hip or relaxed conversational gesture
    if (pose === 'work0') {
      drawSleeve(cx + 5, shY, 3, 5);
      drawSleeve(cx + 7, shY + 3, 3, 3);
      if (opts.cuff) px(ctx, cx + 8, shY + 3, opts.cuff, 1, 3);
      handTopX = cx + 9;
      handTopY = shY + 3;
      drawHand(handTopX, handTopY);
    } else {
      const rSwing = pose === 'walkL' ? 1 : 0;
      drawSleeve(cx + 5 + rSwing, shY, 3, 5);
      if (opts.cuff) px(ctx, cx + 5 + rSwing, shY + 4, opts.cuff, 3, 1);
      handTopX = cx + 4 + rSwing;
      handTopY = shY + 5;
      drawHand(handTopX, handTopY);
    }
  } else if (opts.rightPose === 'rest_low') {
    // Comfortable lowered hold (bows, low tools) with gentle 2px lift on work0
    const dy = pose === 'work0' ? -2 : pose === 'work1' ? 1 : 0;
    const dx = pose === 'work1' ? 1 : 0;
    drawSleeve(cx + 5, shY, 3, 5);
    drawSleeve(cx + 7 + dx, shY + 4 + dy, 3, 3);
    if (opts.cuff) px(ctx, cx + 8 + dx, shY + 4 + dy, opts.cuff, 1, 3);
    handTopX = cx + 9 + dx;
    handTopY = shY + 4 + dy;
    drawHand(handTopX, handTopY);
  } else if (opts.rightPose === 'hold' || workStyle === 'swing' || workStyle === 'lift') {
    const liftY = workStyle === 'lift' && pose === 'work0' ? -2 : pose === 'work1' ? 1 : 0;
    const thrustX = pose === 'work1' ? 1 : 0;
    drawSleeve(cx + 5, shY, 3, 5);
    drawSleeve(cx + 7 + thrustX, shY + 3 + liftY, 4, 3);
    if (opts.cuff) px(ctx, cx + 9 + thrustX, shY + 3 + liftY, opts.cuff, 1, 3);
    handTopX = cx + 10 + thrustX;
    handTopY = shY + 3 + liftY;
    drawHand(handTopX, handTopY);
  } else if (opts.rightPose === 'raised') {
    drawSleeve(cx + 5, shY - 1, 4, 3);
    drawSleeve(cx + 8, shY - 3, 3, 5);
    if (opts.cuff) px(ctx, cx + 8, shY - 3, opts.cuff, 3, 1);
    handTopX = cx + 8;
    handTopY = shY - 5;
    drawHand(handTopX, handTopY);
  } else {
    drawSleeve(cx + 5, shY, 3, 6);
    if (opts.cuff) px(ctx, cx + 5, shY + 5, opts.cuff, 3, 1);
    handTopX = cx + 5;
    handTopY = shY + 6;
    drawHand(handTopX, handTopY);
  }

  if (opts.pauldronM) {
    px(ctx, cx + 5, shY - 1, opts.pauldronM, 4, 3);
    px(ctx, cx + 5, shY - 1, opts.pauldronH ?? opts.sleeveH, 2, 1);
    px(ctx, cx + 5, shY + 1, opts.sleeveD, 4, 1);
  }

  const hx = handTopX + 1;
  const hy = handTopY + 1;
  return {
    hx,
    hy,
    drawFingersOverGrip: () => {
      // Crisp 2x2 front finger/knuckle wrap painted OVER the handle so the grip looks 100% solid!
      px(ctx, hx - 1, hy, handM, 2, 2);
      px(ctx, hx - 1, hy, handH, 1, 1);
      px(ctx, hx, hy + 1, handD, 1, 1);
    }
  };
}

function renderNpcFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: {
    skinM?: string;
    skinH?: string;
    skinD?: string;
    eyeColor?: string;
    blush?: boolean;
    beardColor?: string;
    beardHi?: string;
    glasses?: 'spectacles' | 'monocle';
    shadowFace?: boolean;
    blink?: boolean;
  } = {}
): void {
  const O = WORLD_INK.primary;
  const hx = cx - 5;
  const hy = cy - 11;
  const sM = opts.shadowFace ? '#2a1f26' : (opts.skinM ?? '#f2caa4');
  const sH = opts.shadowFace ? '#3d2c36' : (opts.skinH ?? '#ffe7ce');
  const sMidD = opts.shadowFace ? '#1f161c' : '#e0b189';
  const sD = opts.shadowFace ? '#171115' : (opts.skinD ?? '#c28c63');
  const neckD = opts.shadowFace ? '#120d10' : '#aa7650';
  const cheekWarm = '#e8a892';

  // Exact hero-matched sculpted 8px face: brow shadow -> sunlit cheeks -> tapered 6px chin -> slender 4px neck!
  px(ctx, hx + 1, hy + 1, sD, 8, 4);
  px(ctx, hx + 1, hy + 5, sM, 8, 3);
  px(ctx, hx + 1, hy + 5, sH, 5, 2); // top-left sunlit cheek & nose bridge
  px(ctx, hx + 8, hy + 5, sMidD, 1, 3); // subtle right temple contour shade
  // Tapered rounded jawline/chin (6px wide at hy+8) + visible slender 4px neck at hy+9..hy+10!
  px(ctx, hx + 2, hy + 8, sMidD, 6, 1);
  px(ctx, hx + 3, hy + 8, sM, 3, 1);
  px(ctx, hx + 3, hy + 9, neckD, 4, 1);
  px(ctx, hx + 3, hy + 10, sD, 4, 1);
  px(ctx, hx + 4, hy + 10, sM, 2, 1);

  // Hero-matched crisp 1x2 16-bit eyes (exact 2px nose bridge between hx+3 & hx+6, zero wide frog-eye gap!)
  const eyeTop = opts.shadowFace ? (opts.eyeColor ?? '#fb7185') : O;
  const eyeIris = opts.shadowFace ? (opts.eyeColor ?? '#f43f5e') : (opts.eyeColor ?? '#4a3326');
  if (opts.blink && !opts.shadowFace) {
    px(ctx, hx + 3, hy + 6, O, 1, 1);
    px(ctx, hx + 6, hy + 6, O, 1, 1);
  } else {
    px(ctx, hx + 3, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 3, hy + 6, eyeIris, 1, 1);
    px(ctx, hx + 6, hy + 5, eyeTop, 1, 1);
    px(ctx, hx + 6, hy + 6, eyeIris, 1, 1);
  }
  // Subtle natural warm cheek life (matching player bare faces)
  if (!opts.shadowFace) {
    px(ctx, hx + 1, hy + 7, cheekWarm, 1, 1);
    px(ctx, hx + 8, hy + 7, opts.blush ? cheekWarm : sMidD, 1, 1);
  }

  if (opts.glasses === 'spectacles') {
    px(ctx, hx + 2, hy + 4, WARM_BRASS.lit, 3, 3);
    px(ctx, hx + 5, hy + 4, WARM_BRASS.lit, 3, 3);
    px(ctx, hx + 4, hy + 5, WARM_BRASS.mid, 2, 1);
    px(ctx, hx + 3, hy + 5, O, 1, 2);
    px(ctx, hx + 6, hy + 5, O, 1, 2);
  } else if (opts.glasses === 'monocle') {
    px(ctx, hx + 5, hy + 4, WARM_BRASS.lit, 3, 3);
    px(ctx, hx + 6, hy + 5, '#fef9c3', 1, 1);
    px(ctx, hx + 6, hy + 6, O, 1, 1);
  }

  if (opts.beardColor) {
    // Sculpted jaw-hugging beard + mustache corners (leaves upper cheeks & nose warm skin — NEVER a flat white mask!)
    const bDeep = shadeNpcHex(opts.beardColor, 0.66);
    // Tapered chin beard below mouth line (hy+8..hy+10) with shaded jawline contour
    px(ctx, hx + 2, hy + 8, bDeep, 6, 2);
    px(ctx, hx + 3, hy + 10, bDeep, 4, 1);
    px(ctx, hx + 2, hy + 8, opts.beardColor, 5, 2);
    px(ctx, hx + 3, hy + 9, opts.beardColor, 3, 1);
    // Subtle mustache wings framing the mouth (center skin stays visible at hx+4..hx+5 on hy+7!)
    px(ctx, hx + 2, hy + 7, opts.beardColor, 2, 1);
    px(ctx, hx + 6, hy + 7, bDeep, 2, 1);
    if (opts.beardHi) {
      px(ctx, hx + 3, hy + 8, opts.beardHi, 2, 1);
    }
  }
}

export type NpcSpriteRole =
  | 'blacksmith'
  | 'pq'
  | 'healer'
  | 'merchant'
  | 'angler'
  | 'woodsman'
  | 'cook'
  | 'banker'
  | 'miner'
  | 'slayer'
  | 'zahra'
  | 'eirik'
  | 'exchange'
  | 'instructor_knight'
  | 'instructor_wizard'
  | 'instructor_ranger'
  | 'stylist'
  | 'pet_keeper'
  | 'librarian'
  | 'sea_captain';

function drawNpc48(role: NpcSpriteRole, pose: NpcPose = 'idle0'): HTMLCanvasElement {
  const O = WORLD_INK.primary;
  const stride: -1 | 0 | 1 = pose === 'walkL' ? -1 : pose === 'walkR' ? 1 : 0;
  const bodyDy =
    pose === 'idle1' || pose === 'work1' ? 1 : pose === 'work0' || pose === 'walkL' || pose === 'walkR' ? -1 : 0;
  const cx = 23;
  const cy = 21 + bodyDy;

  const drawNpcLegs = (
    c: CanvasRenderingContext2D,
    lx: number,
    _hipY: number,
    opts: Parameters<typeof renderNpcLegs>[3]
  ) => renderNpcLegs(c, lx, 33, opts, stride);
  const drawNpcArms = (
    c: CanvasRenderingContext2D,
    ax: number,
    ay: number,
    opts: Parameters<typeof renderNpcArms>[3]
  ) => renderNpcArms(c, ax, ay, opts, pose);
  const drawNpcFace = (
    c: CanvasRenderingContext2D,
    fx: number,
    fy: number,
    opts: Parameters<typeof renderNpcFace>[3] = {}
  ) => renderNpcFace(c, fx, fy, { ...opts, blink: pose === 'blink' });

  const raw = makeCanvas(48, 48, (ctx) => {
    if (role === 'stylist') {
      // Mira the Royal Stylist: Sculpted royal mulberry-plum gown, gilded corset sash, bouffant rose coiffure & gleaming angled shears!
      px(ctx, cx - 6, cy - 7, '#992b60', 13, 7);
      px(ctx, cx - 7, cy - 4, '#7a1f4b', 15, 4);
      px(ctx, cx - 6, cy - 6, '#c94985', 4, 5);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'gown',
        main: '#6d2c8a',
        hi: '#9346b5',
        dark: '#451a59',
        trim: WARM_BRASS.lit,
        bootM: '#3b1947',
        bootH: '#6d2c8a',
        bootD: '#210d29'
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#6d2c8a', '#9346b5', '#451a59', O);
      px(ctx, cx - 2, cy + 1, '#f3d1e6', 4, 3);
      px(ctx, cx - 5, cy + 8, WARM_BRASS.mid, 10, 3);
      px(ctx, cx - 2, cy + 8, WARM_BRASS.hi, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#7e359e',
        sleeveH: '#a65bc7',
        sleeveD: '#4c1d63',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'hip',
        workStyle: 'lift'
      });
      // Gleaming silver stylist shears gripped squarely by brass finger-loops (snips cleanly on work0/work1!)
      const snip = pose === 'work0' ? 2 : pose === 'work1' ? 0 : 1;
      px(ctx, grip.hx - 1, grip.hy, WARM_BRASS.lit, 2, 2);
      px(ctx, grip.hx + 1, grip.hy + 1, WARM_BRASS.mid, 2, 2);
      npcPxLine(ctx, grip.hx, grip.hy - 1, grip.hx + 2 - snip, grip.hy - 7, FORGED_STEEL.hi, 1);
      npcPxLine(ctx, grip.hx + 1, grip.hy - 1, grip.hx + 4 + snip, grip.hy - 6, FORGED_STEEL.lit, 1);
      px(ctx, grip.hx + 1, grip.hy - 2, FORGED_STEEL.dark, 1, 2);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { blush: true });
      // Sculpted rounded rose-berry bouffant crown + swept bangs & jeweled floral pin
      px(ctx, cx - 3, cy - 14, '#b83772', 7, 1);
      px(ctx, cx - 2, cy - 14, '#e667a1', 4, 1);
      px(ctx, cx - 4, cy - 13, '#b83772', 9, 3);
      px(ctx, cx - 5, cy - 11, '#c93e7c', 11, 3);
      px(ctx, cx - 4, cy - 12, '#eb71a7', 5, 2);
      px(ctx, cx + 3, cy - 11, '#872453', 3, 3);
      px(ctx, cx - 5, cy - 8, '#a8326a', 1, 4);
      px(ctx, cx + 5, cy - 8, '#7a1f4b', 1, 4);
      px(ctx, cx + 2, cy - 11, WARM_BRASS.hi, 3, 2);
      px(ctx, cx + 3, cy - 11, '#ffffff', 1, 1);
    } else if (role === 'exchange') {
      // Clerk Aurelia: Tailored burgundy Grand Exchange coat, antique gold guild sash, tilted velvet beret & golden balance scales!
      px(ctx, cx - 6, cy - 6, '#3d2217', 13, 6);
      px(ctx, cx - 7, cy - 4, '#2b160e', 14, 3);
      px(ctx, cx - 5, cy - 6, '#5c3524', 4, 5);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'gown',
        main: '#6e1c1c',
        hi: '#962929',
        dark: '#451010',
        trim: WARM_BRASS.lit,
        bootM: OAK_WOOD.deep,
        bootH: OAK_WOOD.dark,
        bootD: '#1f120b'
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#8f2424', '#b83737', '#591515', O);
      px(ctx, cx - 1, cy + 1, WARM_BRASS.lit, 3, 10);
      px(ctx, cx, cy + 2, WARM_BRASS.hi, 1, 8);
      px(ctx, cx - 5, cy + 9, '#3d1515', 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.hi, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#8f2424',
        sleeveH: '#b83737',
        sleeveD: '#591515',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Ornate golden Grand Exchange balance scales held squarely by central brass stem inside right hand
      const tilt = pose === 'work0' ? -1 : pose === 'work1' ? 1 : 0;
      const sx = grip.hx + 1;
      const sy = grip.hy;
      px(ctx, sx, sy - 6, WARM_BRASS.mid, 1, 9);
      px(ctx, sx - 4, sy - 6, WARM_BRASS.hi, 9, 1);
      px(ctx, sx - 4, sy - 5, WARM_BRASS.dark, 1, 4 + tilt);
      px(ctx, sx + 4, sy - 5, WARM_BRASS.dark, 1, 4 - tilt);
      px(ctx, sx - 6, sy - 1 + tilt, WARM_BRASS.mid, 5, 2);
      px(ctx, sx - 5, sy - 1 + tilt, WARM_BRASS.hi, 2, 1);
      px(ctx, sx + 2, sy - 1 - tilt, WARM_BRASS.mid, 5, 2);
      px(ctx, sx + 3, sy - 1 - tilt, WARM_BRASS.hi, 2, 1);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { blush: true });
      // Sculpted jaunty tilted burgundy velvet beret + cascading walnut side locks
      px(ctx, cx - 5, cy - 14, '#8f2424', 8, 1);
      px(ctx, cx - 4, cy - 14, '#c73e3e', 5, 1);
      px(ctx, cx - 7, cy - 13, '#8f2424', 12, 3);
      px(ctx, cx - 6, cy - 13, '#c73e3e', 6, 2);
      px(ctx, cx - 5, cy - 10, '#591515', 11, 2);
      px(ctx, cx + 2, cy - 11, WARM_BRASS.hi, 3, 2);
      px(ctx, cx + 3, cy - 11, '#ffffff', 1, 1);
      px(ctx, cx - 5, cy - 8, '#3d2217', 1, 4);
      px(ctx, cx + 5, cy - 8, '#3d2217', 1, 4);
    } else if (role === 'merchant') {
      // Bram the Quartermaster: Russet leather merchant vest, linen shirt, traveler pack strap, feathered curved hat & plump coin pouch!
      npcBox(ctx, cx - 10, cy + 1, 5, 11, OAK_WOOD.mid, OAK_WOOD.lit, OAK_WOOD.dark, O);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, OAK_WOOD.mid, OAK_WOOD.lit, OAK_WOOD.dark, O);
      px(ctx, cx - 2, cy + 1, CANVAS_CLOTH.hi, 4, 4);
      px(ctx, cx - 4, cy + 1, OAK_WOOD.deep, 2, 3);
      px(ctx, cx - 2, cy + 4, OAK_WOOD.deep, 2, 3);
      px(ctx, cx, cy + 7, OAK_WOOD.deep, 2, 3);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.deep, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.lit, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: CANVAS_CLOTH.lit,
        sleeveH: CANVAS_CLOTH.hi,
        sleeveD: CANVAS_CLOTH.dark,
        cuff: OAK_WOOD.dark,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Plump golden merchant coin pouch held squarely by its tied drawstring inside right hand
      px(ctx, grip.hx - 1, grip.hy - 1, OAK_WOOD.dark, 3, 3);
      px(ctx, grip.hx - 2, grip.hy + 2, WARM_BRASS.dark, 5, 1);
      px(ctx, grip.hx - 3, grip.hy + 3, WARM_BRASS.mid, 7, 4);
      px(ctx, grip.hx - 2, grip.hy + 7, WARM_BRASS.deep, 5, 1);
      px(ctx, grip.hx - 2, grip.hy + 3, WARM_BRASS.hi, 3, 2);
      px(ctx, grip.hx - 1, grip.hy + 4, '#fef9c3', 2, 1);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: OAK_WOOD.dark, beardHi: OAK_WOOD.mid });
      // Sculpted curved wide-brimmed traveler's hat with tapered crown & sweeping crimson feather plume
      px(ctx, cx - 9, cy - 9, OAK_WOOD.dark, 2, 1);
      px(ctx, cx + 8, cy - 9, OAK_WOOD.deep, 2, 1);
      px(ctx, cx - 8, cy - 8, OAK_WOOD.dark, 17, 2);
      px(ctx, cx - 7, cy - 8, OAK_WOOD.lit, 10, 1);
      px(ctx, cx - 3, cy - 14, OAK_WOOD.mid, 7, 1);
      px(ctx, cx - 2, cy - 14, OAK_WOOD.lit, 4, 1);
      px(ctx, cx - 4, cy - 13, OAK_WOOD.mid, 9, 2);
      px(ctx, cx - 5, cy - 11, OAK_WOOD.mid, 11, 3);
      px(ctx, cx - 4, cy - 13, OAK_WOOD.lit, 4, 3);
      px(ctx, cx + 3, cy - 12, OAK_WOOD.dark, 3, 3);
      px(ctx, cx - 5, cy - 10, OAK_WOOD.deep, 11, 1);
      px(ctx, cx - 2, cy - 10, WARM_BRASS.hi, 2, 1);
      // Sweeping curved crimson hat feather
      px(ctx, cx + 5, cy - 13, '#b91c1c', 2, 3);
      px(ctx, cx + 6, cy - 15, '#dc2626', 2, 3);
      px(ctx, cx + 7, cy - 16, '#ff7369', 2, 2);
    } else if (role === 'blacksmith') {
      // Blacksmith Orin: Crimson wool tunic, heavy riveted forge apron, muscular arms, sculpted tousled auburn hair & beveled iron forge hammer!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: '#47423e',
        hi: '#66605b',
        dark: '#2b2825',
        bootM: AGED_WOOD.deep,
        bootH: AGED_WOOD.dark,
        bootD: '#1c140f'
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#a63429', '#cc493d', '#6e1f18', O);
      // Stitched heavy leather forge apron with shoulder straps & brass rivets
      px(ctx, cx - 4, cy, AGED_WOOD.dark, 2, 3);
      px(ctx, cx + 2, cy, AGED_WOOD.dark, 2, 3);
      px(ctx, cx - 4, cy + 2, AGED_WOOD.dark, 8, 11);
      px(ctx, cx - 4, cy + 2, AGED_WOOD.mid, 4, 9);
      px(ctx, cx + 2, cy + 3, AGED_WOOD.deep, 2, 10);
      px(ctx, cx - 3, cy + 3, WARM_BRASS.lit, 1, 1);
      px(ctx, cx + 2, cy + 3, WARM_BRASS.lit, 1, 1);
      px(ctx, cx - 3, cy + 9, WARM_BRASS.lit, 6, 1);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#e3b48c',
        sleeveH: '#f5cfa8',
        sleeveD: '#b5835c',
        cuff: AGED_WOOD.deep,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'swing',
        pauldronM: '#a63429',
        pauldronH: '#cc493d'
      });
      // Beveled forged-steel blacksmith hammer gripped firmly by oak haft (hefts overhead on work0, strikes cleanly on work1!)
      const leanX = pose === 'work0' ? 1 : pose === 'work1' ? 4 : 1;
      const headX = grip.hx + leanX;
      const headY = grip.hy - (pose === 'work1' ? 7 : 8);
      npcPxLine(ctx, grip.hx - Math.sign(leanX), grip.hy + 3, headX, headY, OAK_WOOD.mid, 2);
      npcPxLine(ctx, grip.hx - Math.sign(leanX), grip.hy + 2, headX, headY, OAK_WOOD.lit, 1);
      px(ctx, headX - 3, headY - 3, FORGED_STEEL.dark, 8, 1);
      px(ctx, headX - 4, headY - 2, FORGED_STEEL.mid, 10, 4);
      px(ctx, headX - 3, headY + 2, WROUGHT_IRON.dark, 8, 1);
      px(ctx, headX - 3, headY - 2, FORGED_STEEL.hi, 5, 2);
      px(ctx, headX + 3, headY - 1, WROUGHT_IRON.dark, 3, 3);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: '#753f20', beardHi: '#9e5932' });
      // Sculpted rounded tousled auburn smith hair (zero flat brick top!)
      px(ctx, cx - 3, cy - 13, '#6e3a1d', 7, 1);
      px(ctx, cx - 2, cy - 13, '#99542e', 4, 1);
      px(ctx, cx - 4, cy - 12, '#6e3a1d', 9, 3);
      px(ctx, cx - 5, cy - 11, '#6e3a1d', 11, 3);
      px(ctx, cx - 4, cy - 12, '#99542e', 5, 2);
      px(ctx, cx + 3, cy - 11, '#4d2611', 3, 3);
      px(ctx, cx - 5, cy - 8, '#5c2f16', 1, 3);
      px(ctx, cx + 5, cy - 8, '#4d2611', 1, 3);
      px(ctx, cx - 1, cy - 9, '#99542e', 2, 1); // swept forelock
    } else if (role === 'pq') {
      // Elder Lyra / Lyra the Gatekeeper: Cerulean commander breastplate, gilded pauldrons, flowing azure tabard, circlet & tall Valenhold halberd!
      // Soft cascading auburn shoulder hair framing neck & shoulders (tapered organic silhouette)
      px(ctx, cx - 6, cy - 6, '#8c3d22', 13, 6);
      px(ctx, cx - 7, cy - 4, '#702e17', 15, 4);
      px(ctx, cx - 6, cy - 5, '#b05331', 4, 4);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'robe',
        main: '#24597a',
        hi: '#3b7ea6',
        dark: '#173b52',
        trim: WARM_BRASS.lit,
        bootM: FORGED_STEEL.dark,
        bootH: FORGED_STEEL.mid,
        bootD: FORGED_STEEL.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#296385', '#448bb5', '#194057', O);
      px(ctx, cx - 5, cy + 1, WARM_BRASS.lit, 10, 2);
      px(ctx, cx - 1, cy + 3, WARM_BRASS.hi, 3, 7);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.dark, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.hi, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#296385',
        sleeveH: '#448bb5',
        sleeveD: '#194057',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'planted',
        pauldronM: WARM_BRASS.mid,
        pauldronH: WARM_BRASS.hi
      });
      // Tall gleaming Valenhold guard halberd gripped squarely in hand & planted to boot line
      const px0 = grip.hx;
      const topPoleY = grip.hy - 15;
      const botPoleY = pose === 'work0' ? 42 : 43;
      px(ctx, px0, topPoleY, OAK_WOOD.mid, 2, Math.max(8, botPoleY - topPoleY + 1));
      px(ctx, px0, topPoleY, OAK_WOOD.lit, 1, Math.max(8, botPoleY - topPoleY));
      px(ctx, px0, topPoleY - 6, FORGED_STEEL.hi, 2, 5);
      px(ctx, px0 - 2, topPoleY - 3, FORGED_STEEL.lit, 6, 5);
      px(ctx, px0 - 3, topPoleY - 2, FORGED_STEEL.hi, 2, 4);
      px(ctx, px0 + 2, topPoleY - 2, FORGED_STEEL.dark, 3, 4);
      px(ctx, px0 - 2, topPoleY + 2, WARM_BRASS.lit, 5, 2);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { blush: true });
      // Rounded organic auburn hair crown with parted bangs & soft temple locks
      px(ctx, cx - 3, cy - 13, '#8f4024', 7, 1);
      px(ctx, cx - 2, cy - 13, '#b85a37', 4, 1);
      px(ctx, cx - 4, cy - 12, '#8f4024', 9, 4);
      px(ctx, cx - 5, cy - 11, '#8f4024', 11, 3);
      px(ctx, cx - 4, cy - 12, '#b85a37', 4, 2);
      px(ctx, cx + 3, cy - 11, '#6b2c16', 3, 3);
      px(ctx, cx - 5, cy - 8, '#7d351b', 1, 4);
      px(ctx, cx + 5, cy - 8, '#6b2c16', 1, 4);
      // Golden sapphire commander circlet nestled into the crown
      px(ctx, cx - 4, cy - 10, WARM_BRASS.lit, 9, 1);
      px(ctx, cx - 1, cy - 11, '#38bdf8', 3, 2);
      px(ctx, cx, cy - 11, '#ffffff', 1, 1);
    } else if (role === 'healer') {
      // Sister Elara: Ivory & emerald sanctuary vestments, graceful rounded veiled hood & glowing emerald healing chalice!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'gown',
        main: CANVAS_CLOTH.lit,
        hi: CANVAS_CLOTH.hi,
        dark: CANVAS_CLOTH.dark,
        trim: '#369457',
        bootM: AGED_WOOD.dark,
        bootH: AGED_WOOD.mid,
        bootD: AGED_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#e6dfd3', '#faf7f0', '#b5ad9e', O);
      px(ctx, cx - 1, cy + 1, '#2f8a4e', 3, 11);
      px(ctx, cx - 3, cy + 4, '#2f8a4e', 7, 2);
      px(ctx, cx - 1, cy + 4, WARM_BRASS.lit, 3, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#e6dfd3',
        sleeveH: '#faf7f0',
        sleeveD: '#b5ad9e',
        cuff: '#3b9c5c',
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Sculpted emerald-and-gold healing chalice cradled directly IN right hand (stem gripped cleanly in fingers!)
      px(ctx, grip.hx - 1, grip.hy - 1, WARM_BRASS.lit, 3, 3);
      px(ctx, grip.hx - 2, grip.hy + 2, WARM_BRASS.mid, 5, 1);
      px(ctx, grip.hx - 2, grip.hy - 5, '#2f8a4e', 5, 4);
      px(ctx, grip.hx - 3, grip.hy - 4, '#3b9c5c', 7, 2);
      px(ctx, grip.hx - 2, grip.hy - 5, '#86efac', 3, 2);
      px(ctx, grip.hx - 1, grip.hy - 7, '#4ade80', 3, 2);
      px(ctx, grip.hx, grip.hy - 6, '#ffffff', 1, 1);
      grip.drawFingersOverGrip();

      // Gracefully rounded draped sanctuary veil/wimple (tapered crown, zero boxy corners!)
      px(ctx, cx - 3, cy - 13, '#e6dfd3', 7, 1);
      px(ctx, cx - 2, cy - 13, '#ffffff', 4, 1);
      px(ctx, cx - 5, cy - 12, '#e6dfd3', 11, 3);
      px(ctx, cx - 6, cy - 9, '#e6dfd3', 13, 8);
      px(ctx, cx - 5, cy - 11, '#ffffff', 5, 4);
      px(ctx, cx + 4, cy - 10, '#c2b9a8', 3, 9);
      drawNpcFace(ctx, cx, cy, { blush: true });
      px(ctx, cx - 4, cy - 11, '#e6dfd3', 9, 2);
      px(ctx, cx - 4, cy - 11, '#ffffff', 5, 1);
      px(ctx, cx - 4, cy - 9, '#3b9c5c', 9, 1);
      px(ctx, cx - 5, cy - 1, '#3b9c5c', 11, 1);
    } else if (role === 'angler') {
      // Old Barnaby the Angler: Forest-teal vest, wicker creel, domed woven straw sunhat with crimson band, white beard & angled driftwood rod!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#2d6b58', '#44917a', '#1c473a', O);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.dark, 10, 2);
      px(ctx, cx - 1, cy + 9, WARM_BRASS.lit, 3, 2);
      npcBox(ctx, cx - 11, cy + 7, 6, 7, OAK_WOOD.lit, OAK_WOOD.glint, OAK_WOOD.dark, O);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#3b7d68',
        sleeveH: '#54a38a',
        sleeveD: '#224f41',
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Natural angled driftwood fishing pole gripped cleanly by cork butt handle + hanging line & red-and-white bobber!
      const tipX = grip.hx + (pose === 'work1' ? 8 : 6);
      const tipY = grip.hy - (pose === 'work0' ? 16 : 14);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 3, grip.hx + 1, grip.hy - 1, OAK_WOOD.dark, 2); // cork grip
      npcPxLine(ctx, grip.hx + 1, grip.hy - 1, tipX, tipY, AGED_WOOD.dark, 2);
      npcPxLine(ctx, grip.hx + 1, grip.hy - 1, tipX, tipY, AGED_WOOD.lit, 1);
      px(ctx, tipX, tipY + 1, '#bae6fd', 1, 13);
      px(ctx, tipX - 1, tipY + 14, '#dc2626', 3, 2);
      px(ctx, tipX - 1, tipY + 14, '#fca5a5', 1, 1);
      px(ctx, tipX - 1, tipY + 16, '#f8fafc', 3, 1);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: '#b5afa2', beardHi: '#dedad0' });
      // Weathered silver-grey temple sideburns peeking cleanly under the straw hat brim
      px(ctx, cx - 5, cy - 7, '#8f8a7e', 1, 3);
      px(ctx, cx + 4, cy - 7, '#757065', 1, 3);
      // Domed woven straw sunhat with softly curved brim & crimson band
      px(ctx, cx - 9, cy - 9, '#d4aa50', 2, 1);
      px(ctx, cx + 8, cy - 9, '#a88132', 2, 1);
      px(ctx, cx - 8, cy - 8, '#d4aa50', 17, 2);
      px(ctx, cx - 7, cy - 8, '#f5d57a', 11, 1);
      px(ctx, cx - 3, cy - 14, '#e0b85e', 7, 1);
      px(ctx, cx - 2, cy - 14, '#fae18e', 4, 1);
      px(ctx, cx - 4, cy - 13, '#e0b85e', 9, 2);
      px(ctx, cx - 5, cy - 11, '#e0b85e', 11, 3);
      px(ctx, cx - 4, cy - 13, '#fae18e', 4, 3);
      px(ctx, cx + 3, cy - 12, '#a88132', 3, 3);
      px(ctx, cx - 5, cy - 10, '#c43b31', 11, 1);
      px(ctx, cx - 4, cy - 10, '#e85d54', 4, 1);
    } else if (role === 'woodsman') {
      // Forester Rowan: Rugged crimson flannel sleeves, stitched leather lumberjack vest, coiled timber rope, rounded forest cap & curved IRON FELLING AXE!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, OAK_WOOD.dark, OAK_WOOD.mid, OAK_WOOD.deep, O);
      px(ctx, cx - 2, cy + 1, '#991b1b', 4, 4);
      px(ctx, cx - 1, cy + 1, '#dc2626', 2, 3);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.deep, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.lit, 4, 2);
      npcBox(ctx, cx - 11, cy + 7, 5, 6, CANVAS_CLOTH.mid, CANVAS_CLOTH.hi, CANVAS_CLOTH.deep, O);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#991b1b',
        sleeveH: '#dc2626',
        sleeveD: '#5c1010',
        cuff: OAK_WOOD.dark,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'swing'
      });
      // Sculpted curved bearded iron felling axe gripped firmly by oak haft (moves seamlessly with swing!)
      const axeDx = pose === 'work0' ? 2 : pose === 'work1' ? 5 : 2;
      const axeTopX = grip.hx + axeDx;
      const axeTopY = grip.hy - (pose === 'work1' ? 8 : 10);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 5, axeTopX, axeTopY, OAK_WOOD.mid, 2);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 4, axeTopX, axeTopY, OAK_WOOD.lit, 1);
      // Curved iron axe socket + tapered arched cutting edge mounted directly atop the oak haft
      px(ctx, axeTopX - 1, axeTopY, FORGED_STEEL.dark, 3, 3);
      px(ctx, axeTopX + 2, axeTopY - 1, FORGED_STEEL.dark, 2, 5);
      px(ctx, axeTopX + 4, axeTopY - 2, FORGED_STEEL.lit, 2, 7);
      px(ctx, axeTopX + 6, axeTopY - 3, FORGED_STEEL.hi, 2, 9);
      px(ctx, axeTopX + 7, axeTopY - 2, '#ffffff', 1, 5);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: OAK_WOOD.dark, beardHi: OAK_WOOD.lit });
      // Harmonized rounded forest-hunter cap (MOSS_GREEN tones) + sweeping curved gold feather
      px(ctx, cx - 7, cy - 8, MOSS_GREEN.deep, 15, 2);
      px(ctx, cx - 6, cy - 8, MOSS_GREEN.dark, 9, 1);
      px(ctx, cx - 3, cy - 14, MOSS_GREEN.dark, 7, 1);
      px(ctx, cx - 2, cy - 14, MOSS_GREEN.mid, 4, 1);
      px(ctx, cx - 4, cy - 13, MOSS_GREEN.dark, 9, 2);
      px(ctx, cx - 5, cy - 11, MOSS_GREEN.dark, 11, 3);
      px(ctx, cx - 4, cy - 13, MOSS_GREEN.lit, 4, 2);
      px(ctx, cx + 3, cy - 12, MOSS_GREEN.deep, 3, 3);
      px(ctx, cx - 5, cy - 10, OAK_WOOD.dark, 11, 1);
      px(ctx, cx + 5, cy - 13, WARM_BRASS.mid, 2, 3);
      px(ctx, cx + 6, cy - 15, LANTERN_GLOW.warm, 2, 3);
      px(ctx, cx + 7, cy - 16, LANTERN_GLOW.bright, 1, 2);
    } else if (role === 'banker') {
      // Royal Vaultkeeper: Navy tailcoat, gold waistcoat buttons, crisp cravat, sculpted flared velvet top hat, gold monocle & ornate vault key!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: '#1d2b45',
        hi: '#2e436b',
        dark: '#101829',
        bootM: WROUGHT_IRON.dark,
        bootH: WROUGHT_IRON.mid,
        bootD: WROUGHT_IRON.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#1d3761', '#2f538c', '#122340', O);
      px(ctx, cx - 2, cy + 1, '#f8fafc', 4, 3);
      px(ctx, cx - 1, cy + 4, WARM_BRASS.lit, 2, 8);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#1d3761',
        sleeveH: '#2f538c',
        sleeveD: '#122340',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Ornate scalloped golden Royal Vault key held cleanly by its bow right inside right hand
      px(ctx, grip.hx - 1, grip.hy - 3, WARM_BRASS.mid, 4, 1);
      px(ctx, grip.hx - 2, grip.hy - 2, WARM_BRASS.mid, 6, 3);
      px(ctx, grip.hx - 1, grip.hy + 1, WARM_BRASS.dark, 4, 1);
      px(ctx, grip.hx - 1, grip.hy - 1, '#1d3761', 3, 1); // bow cutout
      px(ctx, grip.hx - 1, grip.hy - 2, WARM_BRASS.hi, 2, 1);
      npcPxLine(ctx, grip.hx + 1, grip.hy + 2, grip.hx + 3, grip.hy + 8, WARM_BRASS.lit, 1);
      px(ctx, grip.hx + 3, grip.hy + 5, WARM_BRASS.hi, 3, 1);
      px(ctx, grip.hx + 4, grip.hy + 7, WARM_BRASS.hi, 2, 1);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { glasses: 'monocle' });
      // Sculpted Victorian velvet top hat with gently curved brim & flared silk crown
      px(ctx, cx - 8, cy - 9, '#1f2937', 2, 1);
      px(ctx, cx + 7, cy - 9, '#0f172a', 2, 1);
      px(ctx, cx - 7, cy - 8, '#1f2937', 15, 2);
      px(ctx, cx - 6, cy - 8, '#475569', 8, 1);
      px(ctx, cx - 5, cy - 16, '#1f2937', 11, 2);
      px(ctx, cx - 4, cy - 14, '#1f2937', 9, 5);
      px(ctx, cx - 4, cy - 16, '#475569', 3, 6);
      px(ctx, cx - 3, cy - 16, '#64748b', 1, 4);
      px(ctx, cx + 3, cy - 15, '#0f172a', 2, 6);
      px(ctx, cx - 4, cy - 11, WARM_BRASS.lit, 9, 2);
      px(ctx, cx - 3, cy - 11, WARM_BRASS.hi, 4, 1);
    } else if (role === 'miner') {
      // Quarry Miner: Earth-brown work vest, brass belt, domed iron headlamp helmet, stout beard & curved twin-pointed pickaxe!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.deep,
        bootH: OAK_WOOD.dark,
        bootD: '#1c140f'
      });
      npcBox(ctx, cx - 6, cy, 12, 13, OAK_WOOD.dark, OAK_WOOD.mid, OAK_WOOD.deep, O);
      px(ctx, cx - 5, cy + 9, WARM_BRASS.dark, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.hi, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: OAK_WOOD.mid,
        sleeveH: OAK_WOOD.lit,
        sleeveD: OAK_WOOD.dark,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'swing'
      });
      // Curved twin-pointed miner's pickaxe gripped firmly by oak haft (swings seamlessly with work0/work1!)
      const pickDx = pose === 'work0' ? 2 : pose === 'work1' ? 4 : 1;
      const pickTopX = grip.hx + pickDx;
      const pickTopY = grip.hy - (pose === 'work1' ? 7 : 9);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 4, pickTopX, pickTopY, OAK_WOOD.mid, 2);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 3, pickTopX, pickTopY, OAK_WOOD.lit, 1);
      px(ctx, pickTopX - 2, pickTopY - 2, FORGED_STEEL.mid, 6, 2);
      px(ctx, pickTopX - 4, pickTopY - 1, FORGED_STEEL.lit, 3, 2);
      px(ctx, pickTopX - 5, pickTopY, FORGED_STEEL.hi, 2, 1);
      px(ctx, pickTopX + 3, pickTopY - 1, FORGED_STEEL.dark, 3, 2);
      px(ctx, pickTopX + 5, pickTopY, FORGED_STEEL.mid, 2, 1);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: OAK_WOOD.dark, beardHi: OAK_WOOD.mid });
      // Domed iron miner's helmet with rounded crown, curved brim & faceted glowing brass headlamp!
      px(ctx, cx - 3, cy - 14, FORGED_STEEL.dark, 7, 1);
      px(ctx, cx - 2, cy - 14, FORGED_STEEL.lit, 4, 1);
      px(ctx, cx - 5, cy - 13, FORGED_STEEL.dark, 11, 2);
      px(ctx, cx - 6, cy - 11, FORGED_STEEL.dark, 13, 3);
      px(ctx, cx - 5, cy - 13, FORGED_STEEL.mid, 5, 3);
      px(ctx, cx + 3, cy - 12, FORGED_STEEL.deep, 3, 3);
      px(ctx, cx - 7, cy - 9, FORGED_STEEL.deep, 15, 1);
      px(ctx, cx - 2, cy - 13, WARM_BRASS.dark, 5, 4);
      px(ctx, cx - 1, cy - 13, LANTERN_GLOW.bright, 3, 3);
      px(ctx, cx, cy - 12, LANTERN_GLOW.core, 1, 1);
    } else if (role === 'slayer') {
      // Vex the Slayer Master: Crimson-runed Slayer Greatsword strapped diagonally across his back, layered obsidian cloak, skull pauldron & horned cowl!
      drawNpcBackSheathedSword(ctx, cx, cy, {
        scabbard: '#291a1f',
        scabbardHi: '#592935',
        trim: '#dc2626',
        guard: WARM_BRASS.mid,
        guardHi: WARM_BRASS.hi,
        grip: '#3d1c1c',
        pommel: '#f43f5e',
        rune: '#fb7185'
      });
      px(ctx, cx - 8, cy + 2, '#1f171d', 16, 17);
      px(ctx, cx - 7, cy + 17, '#7f1d1d', 14, 2);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: '#241c21',
        hi: '#3d3038',
        dark: '#140f12',
        bootM: '#261b1e',
        bootH: '#4a343a',
        bootD: '#120c0e'
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#7f1d1d', '#b91c1c', '#450a0a', O);
      // Diagonal leather greatsword baldric strap across chest
      npcPxLine(ctx, cx + 4, cy + 1, cx - 4, cy + 8, '#261b1e', 2);
      px(ctx, cx, cy + 4, WARM_BRASS.lit, 2, 2);
      px(ctx, cx - 5, cy + 9, '#1c1917', 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.lit, 4, 2);

      drawNpcArms(ctx, cx, cy, {
        sleeveM: '#261c22',
        sleeveH: '#403039',
        sleeveD: '#140e12',
        skinM: '#3b2d34',
        skinH: '#57434d',
        skinD: '#1c1418',
        rightPose: 'hip',
        leftPose: 'down',
        workStyle: 'free'
      });
      // Sculpted rounded bone skull pauldron with jaw taper on left shoulder
      px(ctx, cx - 10, cy - 1, '#e7e5e4', 5, 4);
      px(ctx, cx - 10, cy - 1, '#ffffff', 3, 2);
      px(ctx, cx - 9, cy + 3, '#d6d3d1', 3, 2);
      px(ctx, cx - 10, cy + 1, O, 1, 2);
      px(ctx, cx - 7, cy + 1, O, 1, 2);

      drawNpcFace(ctx, cx, cy, { shadowFace: true, eyeColor: '#fb7185' });
      // Peaked shadowed slayer cowl + curving ivory-bone horns
      px(ctx, cx - 2, cy - 15, '#1c161c', 5, 1);
      px(ctx, cx - 4, cy - 14, '#1c161c', 9, 2);
      px(ctx, cx - 6, cy - 12, '#1c161c', 13, 4);
      px(ctx, cx - 4, cy - 13, '#473645', 4, 2);
      px(ctx, cx - 5, cy - 10, '#991b1b', 11, 2);
      px(ctx, cx - 4, cy - 10, '#dc2626', 4, 1);
      // Curved sweeping ivory horns
      px(ctx, cx - 7, cy - 13, '#d6d3d1', 2, 2);
      px(ctx, cx - 8, cy - 15, '#f5f5f4', 2, 2);
      px(ctx, cx - 8, cy - 16, '#ffffff', 1, 1);
      px(ctx, cx + 6, cy - 13, '#a8a29e', 2, 2);
      px(ctx, cx + 7, cy - 15, '#e7e5e4', 2, 2);
      px(ctx, cx + 8, cy - 16, '#ffffff', 1, 1);
    } else if (role === 'zahra') {
      // Nomad Sage Zahra: Deep teal & saffron desert silk robes, wrapped layered sun-gold turban veil & crescent solar staff!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'gown',
        main: '#0f766e',
        hi: '#14b8a6',
        dark: '#0a4f4a',
        trim: WARM_BRASS.lit,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#0f766e', '#2dd4bf', '#0a4f4a', O);
      px(ctx, cx - 5, cy + 1, WARM_BRASS.mid, 10, 2);
      px(ctx, cx - 5, cy + 8, WARM_BRASS.lit, 10, 3);
      px(ctx, cx - 2, cy + 8, WARM_BRASS.hi, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#0f766e',
        sleeveH: '#14b8a6',
        sleeveD: '#0a4f4a',
        cuff: WARM_BRASS.lit,
        skinM: '#d9a477',
        skinH: '#edc098',
        skinD: '#a8764d',
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Sculpted crescent solar compass staff gripped cleanly in right hand
      const stX = grip.hx;
      const stTopY = grip.hy - 13;
      const stBotY = Math.min(43, grip.hy + 17);
      px(ctx, stX, stTopY, WARM_BRASS.dark, 2, Math.max(8, stBotY - stTopY + 1));
      px(ctx, stX, stTopY, WARM_BRASS.mid, 1, Math.max(8, stBotY - stTopY));
      px(ctx, stX - 2, stTopY - 6, WARM_BRASS.mid, 6, 5);
      px(ctx, stX - 1, stTopY - 7, WARM_BRASS.hi, 4, 1);
      px(ctx, stX - 1, stTopY - 5, '#0f766e', 4, 3);
      px(ctx, stX, stTopY - 5, '#38bdf8', 2, 3);
      px(ctx, stX, stTopY - 5, '#ffffff', 1, 1);
      grip.drawFingersOverGrip();

      px(ctx, cx - 6, cy - 9, WARM_BRASS.dark, 13, 9);
      px(ctx, cx - 6, cy - 9, WARM_BRASS.mid, 3, 7);
      drawNpcFace(ctx, cx, cy, { skinM: '#d9a477', skinH: '#edc098', skinD: '#a8764d' });
      // Sculpted rounded wrapped saffron-gold desert turban with sapphire sun-brooch
      px(ctx, cx - 3, cy - 14, WARM_BRASS.mid, 7, 1);
      px(ctx, cx - 2, cy - 14, WARM_BRASS.hi, 4, 1);
      px(ctx, cx - 5, cy - 13, WARM_BRASS.mid, 11, 2);
      px(ctx, cx - 6, cy - 11, WARM_BRASS.mid, 13, 3);
      px(ctx, cx - 5, cy - 13, WARM_BRASS.hi, 5, 2);
      px(ctx, cx - 4, cy - 10, WARM_BRASS.dark, 9, 1);
      px(ctx, cx - 1, cy - 12, '#38bdf8', 3, 2);
      px(ctx, cx, cy - 12, '#ffffff', 1, 1);
    } else if (role === 'eirik') {
      // Frostwarden Eirik: Scalloped snow-white fur mantle, glacier-steel plate, braided beard, domed horned helm & frost halberd!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: '#2a4566',
        hi: '#456b99',
        dark: '#18293d',
        bootM: AGED_WOOD.deep,
        bootH: AGED_WOOD.mid,
        bootD: '#211f1c'
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#25527d', '#38bdf8', '#16314d', O);
      // Tufted shaggy snow-wolf fur shoulder mantle (organic scalloped lower edge!)
      px(ctx, cx - 7, cy - 1, '#e2e8f0', 15, 4);
      px(ctx, cx - 6, cy - 1, '#ffffff', 8, 2);
      px(ctx, cx - 8, cy, '#cbd5e1', 17, 3);
      px(ctx, cx - 6, cy + 3, '#cbd5e1', 3, 1);
      px(ctx, cx - 1, cy + 3, '#e2e8f0', 3, 1);
      px(ctx, cx + 4, cy + 3, '#94a3b8', 3, 1);
      px(ctx, cx - 5, cy + 9, '#1e293b', 10, 2);
      px(ctx, cx - 2, cy + 9, '#bae6fd', 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#3b648c',
        sleeveH: '#60a5fa',
        sleeveD: '#1e3a5f',
        cuff: '#f1f5f9',
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'planted'
      });
      // Sculpted crescent glacier-frost halberd gripped cleanly in right hand & grounded to boot line
      const px0 = grip.hx;
      const topPoleY = grip.hy - 15;
      const botPoleY = pose === 'work0' ? 42 : 43;
      px(ctx, px0, topPoleY, FORGED_STEEL.dark, 2, Math.max(8, botPoleY - topPoleY + 1));
      px(ctx, px0, topPoleY, FORGED_STEEL.mid, 1, Math.max(8, botPoleY - topPoleY));
      px(ctx, px0, topPoleY - 6, '#e0f2fe', 2, 5);
      px(ctx, px0 - 2, topPoleY - 3, '#38bdf8', 7, 5);
      px(ctx, px0 - 2, topPoleY - 2, '#ffffff', 2, 3);
      px(ctx, px0 + 3, topPoleY - 2, '#0369a1', 3, 4);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: '#cbd5e1', beardHi: '#f8fafc' });
      // Rounded domed northern glacier-steel helm + sweeping curved ivory horns
      px(ctx, cx - 3, cy - 14, FORGED_STEEL.dark, 7, 1);
      px(ctx, cx - 2, cy - 14, FORGED_STEEL.hi, 4, 1);
      px(ctx, cx - 5, cy - 13, FORGED_STEEL.dark, 11, 2);
      px(ctx, cx - 6, cy - 11, FORGED_STEEL.dark, 13, 3);
      px(ctx, cx - 5, cy - 13, FORGED_STEEL.lit, 5, 3);
      px(ctx, cx - 5, cy - 9, '#38bdf8', 11, 1);
      px(ctx, cx - 7, cy - 13, '#e2e8f0', 2, 2);
      px(ctx, cx - 8, cy - 15, '#f8fafc', 2, 2);
      px(ctx, cx - 8, cy - 16, '#ffffff', 1, 1);
      px(ctx, cx + 6, cy - 13, '#cbd5e1', 2, 2);
      px(ctx, cx + 7, cy - 15, '#f1f5f9', 2, 2);
      px(ctx, cx + 8, cy - 16, '#ffffff', 1, 1);
    } else if (role === 'instructor_knight') {
      // Captain Garrick / Sir Gareth: Polished silver-gold Vanguard plate, crimson commander cloak, plumed helm & broadsword held naturally at hip!
      px(ctx, cx - 8, cy + 2, '#991b1b', 16, 17);
      px(ctx, cx - 7, cy + 2, '#c9382e', 5, 15);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: FORGED_STEEL.mid,
        hi: FORGED_STEEL.hi,
        dark: FORGED_STEEL.deep,
        bootM: FORGED_STEEL.dark,
        bootH: FORGED_STEEL.mid,
        bootD: WROUGHT_IRON.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, FORGED_STEEL.lit, FORGED_STEEL.hi, FORGED_STEEL.dark, O);
      px(ctx, cx - 1, cy + 2, WARM_BRASS.lit, 3, 8);
      px(ctx, cx - 5, cy + 9, WROUGHT_IRON.dark, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.hi, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: FORGED_STEEL.lit,
        sleeveH: FORGED_STEEL.hi,
        sleeveD: FORGED_STEEL.dark,
        cuff: WARM_BRASS.lit,
        skinM: FORGED_STEEL.mid,
        skinH: FORGED_STEEL.hi,
        skinD: FORGED_STEEL.deep,
        rightPose: 'rest_low',
        leftPose: 'hip',
        workStyle: 'sword_check',
        pauldronM: WARM_BRASS.mid,
        pauldronH: WARM_BRASS.hi
      });
      // Real swordsman grip: gauntleted hand firmly wraps the leather hilt at hip, pommel cleanly above wrist,
      // wide brass crossguard below knuckles, beveled steel blade angling naturally down-outward beside his boot!
      const swordAngleDeg = pose === 'work0' ? 46 : 64;
      drawNpcHeldSword(
        ctx,
        grip.hx,
        grip.hy,
        swordAngleDeg,
        {
          edge: '#ffffff',
          mid: FORGED_STEEL.lit,
          dark: FORGED_STEEL.dark,
          guard: WARM_BRASS.mid,
          guardHi: WARM_BRASS.hi,
          grip: OAK_WOOD.dark,
          pommel: WARM_BRASS.hi,
          rune: '#fde68a'
        },
        15
      );
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy);
      // Rounded Vanguard steel helm + sweeping arched crimson horsehair plume
      px(ctx, cx - 3, cy - 14, FORGED_STEEL.mid, 7, 1);
      px(ctx, cx - 2, cy - 14, FORGED_STEEL.hi, 4, 1);
      px(ctx, cx - 5, cy - 13, FORGED_STEEL.mid, 11, 2);
      px(ctx, cx - 6, cy - 11, FORGED_STEEL.mid, 13, 3);
      px(ctx, cx - 5, cy - 13, FORGED_STEEL.hi, 5, 3);
      px(ctx, cx + 3, cy - 12, FORGED_STEEL.deep, 3, 3);
      px(ctx, cx - 5, cy - 9, WARM_BRASS.lit, 11, 1);
      // Flowing tapered crimson horsehair crest
      px(ctx, cx - 1, cy - 18, '#dc2626', 3, 1);
      px(ctx, cx - 2, cy - 17, '#dc2626', 5, 3);
      px(ctx, cx - 1, cy - 17, '#ff7369', 2, 2);
      px(ctx, cx + 2, cy - 16, '#991b1b', 2, 2);
    } else if (role === 'instructor_wizard') {
      // Archmage Selene: Deep astral-sapphire robes, silver starlight stole, curving pointed archmage hat & faceted crystal orb staff!
      px(ctx, cx - 6, cy - 6, '#cbd5e1', 13, 7);
      px(ctx, cx - 7, cy - 4, '#94a3b8', 14, 4);
      px(ctx, cx - 6, cy - 6, '#f1f5f9', 5, 5);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'robe',
        main: '#1e3a8a',
        hi: '#3b82f6',
        dark: '#132459',
        trim: WARM_BRASS.lit,
        bootM: WROUGHT_IRON.dark,
        bootH: WROUGHT_IRON.mid,
        bootD: WROUGHT_IRON.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#1d4ed8', '#60a5fa', '#1e3a8a', O);
      px(ctx, cx - 1, cy + 1, '#93c5fd', 3, 11);
      px(ctx, cx - 1, cy + 4, WARM_BRASS.hi, 3, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#1d4ed8',
        sleeveH: '#60a5fa',
        sleeveD: '#1e3a8a',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Sculpted crystal orb staff gripped firmly in right hand
      const stX = grip.hx;
      const stTopY = grip.hy - 13;
      const stBotY = Math.min(43, grip.hy + 17);
      px(ctx, stX, stTopY, FORGED_STEEL.deep, 2, Math.max(8, stBotY - stTopY + 1));
      px(ctx, stX, stTopY, FORGED_STEEL.mid, 1, Math.max(8, stBotY - stTopY));
      px(ctx, stX - 2, stTopY - 2, WARM_BRASS.lit, 6, 2);
      px(ctx, stX - 2, stTopY - 6, '#2563eb', 6, 5);
      px(ctx, stX - 1, stTopY - 7, '#60a5fa', 4, 7);
      px(ctx, stX - 1, stTopY - 6, '#7dd3fc', 4, 4);
      px(ctx, stX, stTopY - 6, '#ffffff', 2, 2);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { blush: true });
      // Soft silver locks flanking face + gracefully curved bent pointed Archmage hat!
      px(ctx, cx - 5, cy - 8, '#cbd5e1', 1, 4);
      px(ctx, cx + 5, cy - 8, '#94a3b8', 1, 4);
      px(ctx, cx - 9, cy - 8, '#1e3a8a', 19, 2);
      px(ctx, cx - 8, cy - 8, '#3b82f6', 11, 1);
      px(ctx, cx - 5, cy - 11, '#1d4ed8', 11, 3);
      px(ctx, cx - 4, cy - 14, '#1d4ed8', 8, 3);
      px(ctx, cx - 2, cy - 16, '#1d4ed8', 5, 2);
      px(ctx, cx + 1, cy - 18, '#1e3a8a', 4, 2); // jaunty bent tip!
      px(ctx, cx - 4, cy - 13, '#60a5fa', 3, 4);
      px(ctx, cx - 1, cy - 16, '#60a5fa', 2, 2);
      px(ctx, cx - 5, cy - 10, WARM_BRASS.hi, 11, 1);
      px(ctx, cx, cy - 11, '#fef08a', 2, 2);
    } else if (role === 'instructor_ranger') {
      // Huntmaster Cael: Stitched feathered quiver across back, deep emerald forest cloak, leather brigandine & carved recurve bow gripped naturally!
      drawNpcBackQuiver(ctx, cx, cy);
      px(ctx, cx - 8, cy + 2, '#144225', 16, 17);
      px(ctx, cx - 7, cy + 2, '#1f5e34', 5, 15);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, OAK_WOOD.mid, OAK_WOOD.lit, OAK_WOOD.dark, O);
      // Quiver chest strap
      npcPxLine(ctx, cx - 4, cy + 1, cx + 4, cy + 8, OAK_WOOD.deep, 1);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.deep, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.lit, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: MOSS_GREEN.dark,
        sleeveH: MOSS_GREEN.lit,
        sleeveD: MOSS_GREEN.deep,
        cuff: OAK_WOOD.dark,
        rightPose: 'rest_low',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Carved oak recurve bow gripped squarely at leather riser (string behind wrist, limbs curving outward!)
      const bx = grip.hx;
      const by = grip.hy;
      px(ctx, bx - 2, by - 9, CANVAS_CLOTH.hi, 1, 19); // taut bowstring cleanly behind hand
      px(ctx, bx - 2, by - 10, OAK_WOOD.lit, 2, 2);
      px(ctx, bx, by - 9, OAK_WOOD.lit, 2, 4);
      px(ctx, bx + 1, by - 5, OAK_WOOD.mid, 2, 11);
      px(ctx, bx + 1, by - 5, OAK_WOOD.lit, 1, 9);
      px(ctx, bx, by + 6, OAK_WOOD.lit, 2, 4);
      px(ctx, bx - 2, by + 9, OAK_WOOD.lit, 2, 2);
      px(ctx, bx, by - 1, OAK_WOOD.deep, 3, 3); // wrapped leather bow grip
      grip.drawFingersOverGrip();

      // Tapered woodland ranger hood framing face cleanly (harmonized MOSS_GREEN palette!)
      px(ctx, cx - 2, cy - 14, MOSS_GREEN.dark, 5, 1);
      px(ctx, cx - 4, cy - 13, MOSS_GREEN.dark, 9, 2);
      px(ctx, cx - 6, cy - 11, MOSS_GREEN.dark, 13, 10);
      px(ctx, cx - 4, cy - 13, MOSS_GREEN.lit, 4, 3);
      drawNpcFace(ctx, cx, cy);
      px(ctx, cx - 5, cy - 11, MOSS_GREEN.mid, 11, 2);
      px(ctx, cx - 4, cy - 11, MOSS_GREEN.lit, 5, 1);
      px(ctx, cx - 5, cy - 9, MOSS_GREEN.deep, 11, 1);
      // Curved golden pheasant feather tucked into hood brow
      px(ctx, cx + 5, cy - 13, WARM_BRASS.lit, 2, 3);
      px(ctx, cx + 6, cy - 15, WARM_BRASS.hi, 2, 2);
    } else if (role === 'pet_keeper') {
      // Keeper Willow: Woodland-emerald sanctuary cloak, fawn tunic, golden paw clasp, sculpted chestnut waves, floral leaf circlet & glowing lantern-crook!
      px(ctx, cx - 8, cy + 2, MOSS_GREEN.deep, 16, 17);
      px(ctx, cx - 7, cy + 2, MOSS_GREEN.dark, 5, 15);

      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, OAK_WOOD.lit, OAK_WOOD.hi, OAK_WOOD.dark, O);
      px(ctx, cx - 2, cy + 2, WARM_BRASS.hi, 4, 2);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.deep, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.lit, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: MOSS_GREEN.dark,
        sleeveH: MOSS_GREEN.lit,
        sleeveD: MOSS_GREEN.deep,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Curved shepherd's lantern-crook gripped squarely in right hand
      const ckX = grip.hx;
      const ckTopY = grip.hy - 13;
      const ckBotY = Math.min(43, grip.hy + 17);
      px(ctx, ckX, ckTopY, OAK_WOOD.dark, 2, Math.max(8, ckBotY - ckTopY + 1));
      px(ctx, ckX, ckTopY, OAK_WOOD.mid, 1, Math.max(8, ckBotY - ckTopY));
      px(ctx, ckX + 1, ckTopY - 2, OAK_WOOD.mid, 4, 2);
      px(ctx, ckX + 4, ckTopY - 1, OAK_WOOD.dark, 2, 3);
      px(ctx, ckX + 3, ckTopY + 2, WARM_BRASS.dark, 4, 1);
      px(ctx, ckX + 2, ckTopY + 3, LANTERN_GLOW.warm, 6, 5);
      px(ctx, ckX + 3, ckTopY + 4, LANTERN_GLOW.bright, 4, 3);
      px(ctx, ckX + 4, ckTopY + 4, LANTERN_GLOW.core, 2, 2);
      px(ctx, ckX + 3, ckTopY + 8, WARM_BRASS.deep, 4, 1);
      grip.drawFingersOverGrip();

      px(ctx, cx - 6, cy - 6, '#7c2d12', 13, 6);
      px(ctx, cx - 7, cy - 4, '#5c1f0c', 15, 4);
      px(ctx, cx - 6, cy - 6, '#a33e1c', 4, 5);
      drawNpcFace(ctx, cx, cy, { blush: true });
      // Sculpted rounded chestnut hair waves + woven mossy-leaf & blossom circlet
      px(ctx, cx - 3, cy - 13, '#8c3718', 7, 1);
      px(ctx, cx - 2, cy - 13, '#b84f28', 4, 1);
      px(ctx, cx - 4, cy - 12, '#8c3718', 9, 3);
      px(ctx, cx - 5, cy - 11, '#8c3718', 11, 3);
      px(ctx, cx - 4, cy - 12, '#b84f28', 4, 2);
      px(ctx, cx - 5, cy - 8, '#7c2d12', 1, 4);
      px(ctx, cx + 5, cy - 8, '#5c1f0c', 1, 4);
      px(ctx, cx - 5, cy - 10, MOSS_GREEN.mid, 11, 1);
      px(ctx, cx - 3, cy - 11, MOSS_GREEN.lit, 3, 1);
      px(ctx, cx + 3, cy - 12, MOSS_GREEN.lit, 3, 2);
      px(ctx, cx + 4, cy - 12, '#fef08a', 2, 1); // tiny golden meadow flower
    } else if (role === 'sea_captain') {
      // Captain Marlowe of the Dawnrunner: Weathered Valenhold-navy captain's coat, brass buttons, cream kerchief, salt-grey beard, peaked naval cap & tapered brass spyglass!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: '#24344d',
        hi: '#3b5378',
        dark: '#141e2e',
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#1e3a5f', '#2f5a8f', '#11223b', O);
      px(ctx, cx - 3, cy + 1, CANVAS_CLOTH.hi, 6, 3);
      px(ctx, cx - 1, cy + 3, '#c43b31', 2, 2);
      px(ctx, cx - 3, cy + 5, WARM_BRASS.lit, 1, 1);
      px(ctx, cx + 2, cy + 5, WARM_BRASS.lit, 1, 1);
      px(ctx, cx - 3, cy + 7, WARM_BRASS.lit, 1, 1);
      px(ctx, cx + 2, cy + 7, WARM_BRASS.lit, 1, 1);
      px(ctx, cx - 5, cy + 9, OAK_WOOD.deep, 10, 2);
      px(ctx, cx - 2, cy + 9, WARM_BRASS.lit, 4, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#1e3a5f',
        sleeveH: '#2f5a8f',
        sleeveD: '#11223b',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'hip',
        workStyle: 'lift',
        pauldronM: WARM_BRASS.mid,
        pauldronH: WARM_BRASS.hi
      });
      // Tapered gleaming brass spyglass held naturally angled forward-up in right hand
      const spyX = grip.hx + (pose === 'work0' ? 4 : 3);
      const spyY = grip.hy - (pose === 'work0' ? 7 : 6);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 2, spyX, spyY, WARM_BRASS.mid, 2);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 1, spyX, spyY, WARM_BRASS.hi, 1);
      px(ctx, spyX - 1, spyY - 2, WARM_BRASS.dark, 4, 2);
      px(ctx, spyX - 1, spyY - 3, '#38bdf8', 4, 1);
      px(ctx, spyX, spyY - 3, '#ffffff', 1, 1);
      grip.drawFingersOverGrip();

      drawNpcFace(ctx, cx, cy, { beardColor: '#cbd5e1', beardHi: '#f8fafc' });
      // Crisp flared peaked naval officer cap with curved glossy bill & gold anchor badge
      px(ctx, cx - 6, cy - 8, '#0f172a', 13, 2);
      px(ctx, cx - 5, cy - 8, '#334155', 7, 1);
      px(ctx, cx - 6, cy - 14, '#1e3a5f', 13, 2);
      px(ctx, cx - 5, cy - 14, '#3b6ea8', 6, 1);
      px(ctx, cx - 5, cy - 12, '#1e3a5f', 11, 3);
      px(ctx, cx - 4, cy - 12, '#2f5a8f', 5, 2);
      px(ctx, cx - 5, cy - 10, WARM_BRASS.lit, 11, 1);
      px(ctx, cx - 1, cy - 13, WARM_BRASS.hi, 3, 2);
      px(ctx, cx, cy - 13, '#ffffff', 1, 1);
    } else if (role === 'cook') {
      // Pip the Camp Cook: Warm terracotta kitchen tunic, crisp pleated white chef's apron, crimson neckerchief, billowing pleated chef's toque & oak-handled brass tasting ladle!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'trousers',
        main: AGED_WOOD.dark,
        hi: AGED_WOOD.mid,
        dark: AGED_WOOD.deep,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      // Warm terracotta kitchen tunic base
      npcBox(ctx, cx - 6, cy, 12, 13, '#b4532a', '#d97142', '#7c3214', O);
      // Crisp pleated white chef's apron with shoulder straps, front waist tie & pocket crease
      px(ctx, cx - 4, cy, '#cbd5e1', 2, 3);
      px(ctx, cx + 2, cy, '#cbd5e1', 2, 3);
      px(ctx, cx - 4, cy + 2, '#f1f5f9', 8, 11);
      px(ctx, cx - 4, cy + 2, '#ffffff', 4, 9);
      px(ctx, cx + 2, cy + 3, '#cbd5e1', 2, 10);
      px(ctx, cx - 5, cy + 8, '#cbd5e1', 10, 2); // apron waist sash
      px(ctx, cx - 2, cy + 8, '#ffffff', 4, 1);
      px(ctx, cx - 3, cy + 10, '#e2e8f0', 6, 2); // apron pocket
      // Crimson chef's neckerchief knotted cleanly at the collar
      px(ctx, cx - 4, cy, '#b91c1c', 8, 2);
      px(ctx, cx - 2, cy + 1, '#dc2626', 4, 2);
      px(ctx, cx - 1, cy + 2, '#ef4444', 2, 2);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#b4532a',
        sleeveH: '#d97142',
        sleeveD: '#7c3214',
        cuff: '#f1f5f9',
        rightPose: 'hold',
        leftPose: 'hip',
        workStyle: 'lift'
      });
      // Seasoned oak-handled copper/brass kitchen tasting ladle gripped squarely inside right hand (lifts & stirs on work0/work1!)
      const stirDx = pose === 'work0' ? 1 : pose === 'work1' ? 3 : 2;
      const bowlX = grip.hx + stirDx;
      const bowlY = grip.hy - (pose === 'work0' ? 9 : pose === 'work1' ? 7 : 8);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 4, bowlX, bowlY + 1, OAK_WOOD.mid, 2);
      npcPxLine(ctx, grip.hx - 1, grip.hy + 3, bowlX, bowlY + 1, OAK_WOOD.lit, 1);
      // Rounded copper/brass ladle bowl mounted flush atop the oak handle
      px(ctx, bowlX - 2, bowlY - 2, WARM_BRASS.dark, 6, 3);
      px(ctx, bowlX - 1, bowlY - 3, WARM_BRASS.mid, 4, 4);
      px(ctx, bowlX - 1, bowlY - 2, WARM_BRASS.hi, 3, 2);
      px(ctx, bowlX, bowlY - 2, '#fef08a', 2, 1);
      grip.drawFingersOverGrip();

      // Warm chestnut side hair peeking cleanly beneath the chef's toque band + friendly rosy face
      px(ctx, cx - 5, cy - 8, '#78350f', 1, 4);
      px(ctx, cx + 5, cy - 8, '#59250a', 1, 4);
      drawNpcFace(ctx, cx, cy, { blush: true });
      // Sculpted billowing pleated white chef's toque (tall puffed crown with linen pleats & crisp headband!)
      px(ctx, cx - 5, cy - 10, '#cbd5e1', 11, 2);
      px(ctx, cx - 4, cy - 10, '#f8fafc', 7, 1);
      px(ctx, cx - 6, cy - 13, '#e2e8f0', 13, 3);
      px(ctx, cx - 5, cy - 15, '#f1f5f9', 11, 3);
      px(ctx, cx - 3, cy - 16, '#f8fafc', 7, 2);
      // Soft sunlit crown puff & vertical toque pleat shadows
      px(ctx, cx - 5, cy - 14, '#ffffff', 5, 3);
      px(ctx, cx - 2, cy - 16, '#ffffff', 3, 2);
      px(ctx, cx - 2, cy - 13, '#cbd5e1', 1, 3);
      px(ctx, cx + 2, cy - 13, '#cbd5e1', 1, 3);
      px(ctx, cx + 4, cy - 13, '#94a3b8', 2, 3);
    } else {
      // Archivist Aldous ('librarian'): Royal indigo scholar robes, gilded stole, rounded silver locks & beard, brass spectacles, domed scholar cap & illuminated Bestiary!
      drawNpcLegs(ctx, cx, cy + 12, {
        kind: 'robe',
        main: '#1e3a8a',
        hi: '#3154b8',
        dark: '#132459',
        trim: WARM_BRASS.lit,
        bootM: OAK_WOOD.dark,
        bootH: OAK_WOOD.mid,
        bootD: OAK_WOOD.deep
      });
      npcBox(ctx, cx - 6, cy, 12, 13, '#1e3a8a', '#3154b8', '#132459', O);
      px(ctx, cx - 1, cy + 1, WARM_BRASS.lit, 3, 11);
      px(ctx, cx, cy + 2, WARM_BRASS.hi, 1, 8);

      const grip = drawNpcArms(ctx, cx, cy, {
        sleeveM: '#1e3a8a',
        sleeveH: '#3154b8',
        sleeveD: '#132459',
        cuff: WARM_BRASS.lit,
        rightPose: 'hold',
        leftPose: 'down',
        workStyle: 'lift'
      });
      // Illuminated open Bestiary cradled directly atop right hand
      const bkX = grip.hx - 3;
      const bkY = grip.hy - 8;
      npcBox(ctx, bkX, bkY, 11, 9, OAK_WOOD.dark, OAK_WOOD.lit, OAK_WOOD.deep, O);
      px(ctx, bkX + 1, bkY + 1, '#fef9c3', 4, 7);
      px(ctx, bkX + 6, bkY + 1, '#fef9c3', 4, 7);
      px(ctx, bkX + 5, bkY + 1, WARM_BRASS.dark, 1, 7);
      px(ctx, bkX + 2, bkY + 3, '#dc2626', 2, 1);
      px(ctx, bkX + 7, bkY + 3, '#2563eb', 2, 1);
      px(ctx, bkX + 2, bkY + 5, OAK_WOOD.dark, 2, 1);
      px(ctx, bkX + 7, bkY + 5, OAK_WOOD.dark, 2, 1);
      grip.drawFingersOverGrip();

      px(ctx, cx - 6, cy - 7, '#cbd5e1', 13, 6);
      px(ctx, cx - 5, cy - 7, '#f1f5f9', 5, 4);
      drawNpcFace(ctx, cx, cy, { glasses: 'spectacles', beardColor: '#cbd5e1', beardHi: '#f8fafc' });
      // Soft domed indigo velvet scholar's cap with gilded rim & golden tassel
      px(ctx, cx - 3, cy - 14, '#312e81', 7, 1);
      px(ctx, cx - 2, cy - 14, '#6366f1', 4, 1);
      px(ctx, cx - 5, cy - 13, '#312e81', 11, 2);
      px(ctx, cx - 6, cy - 11, '#312e81', 13, 2);
      px(ctx, cx - 5, cy - 13, '#4f46e5', 5, 2);
      px(ctx, cx - 5, cy - 10, WARM_BRASS.hi, 11, 1);
      px(ctx, cx + 5, cy - 10, WARM_BRASS.lit, 2, 3); // scholar cap tassel
    }
  });

  return applyPixelOutline(raw, WORLD_INK.primary);
}

const standaloneNpcSpriteCache = new Map<string, HTMLCanvasElement>();

/**
 * Lightweight cached accessor for 48x48 NPC pixel sprites (used by cutscenes & dialogue portraits).
 */
export function renderNpcSprite48(role: NpcSpriteRole, pose: NpcPose = 'idle0'): HTMLCanvasElement {
  const key = `${role}:${pose}`;
  const cached = standaloneNpcSpriteCache.get(key);
  if (cached) return cached;
  const sprite = drawNpc48(role, pose);
  standaloneNpcSpriteCache.set(key, sprite);
  return sprite;
}

function buildMonsters32(): Map<string, HTMLCanvasElement> {
  const m = new Map<string, HTMLCanvasElement>();
  const INK = WORLD_INK.primary;

  // Training Dummy: Sculpted oak timber post, pleated sunlit burlap sack, twine lashings, crisp bullseye & straw wisps!
  m.set(
    'dummy',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Beveled OAK_WOOD cross-base & grain-shaded central post
        px(ctx, 8, 27, OAK_WOOD.dark, 16, 3);
        px(ctx, 9, 27, OAK_WOOD.lit, 9, 1);
        px(ctx, 21, 27, OAK_WOOD.deep, 3, 3);
        px(ctx, 14, 11, OAK_WOOD.mid, 4, 17);
        px(ctx, 14, 11, OAK_WOOD.lit, 1, 16);
        px(ctx, 17, 11, OAK_WOOD.deep, 1, 17);
        // Crossbar timber arms with warm twine lashings & sunlit straw tufts
        px(ctx, 5, 13, OAK_WOOD.mid, 22, 3);
        px(ctx, 6, 13, OAK_WOOD.hi, 12, 1);
        px(ctx, 5, 15, OAK_WOOD.deep, 22, 1);
        px(ctx, 3, 12, '#d4a33d', 3, 4);
        px(ctx, 3, 12, '#f5d77f', 2, 2);
        px(ctx, 26, 12, '#d4a33d', 3, 4);
        px(ctx, 26, 12, '#f5d77f', 2, 2);
        // Tapered stuffed burlap torso with sunlit top-left pleats, twine waist belt & hanging straw wisps
        px(ctx, 10, 12, CANVAS_CLOTH.mid, 12, 10);
        px(ctx, 11, 12, CANVAS_CLOTH.hi, 6, 6);
        px(ctx, 19, 13, CANVAS_CLOTH.dark, 3, 9);
        px(ctx, 11, 21, OAK_WOOD.dark, 10, 2); // knotted rope waist cinch
        px(ctx, 11, 21, OAK_WOOD.lit, 5, 1);
        px(ctx, 11, 23, '#d4a33d', 2, 2);
        px(ctx, 18, 23, '#b88628', 2, 2);
        // Crisp painted crimson & ivory bullseye target
        fillPixelEllipse(ctx, 16, 17, 4, 3, '#b83228');
        fillPixelEllipse(ctx, 15, 16, 3, 2, '#d94538');
        fillPixelEllipse(ctx, 16, 17, 2, 2, '#f5efe6');
        px(ctx, 15, 16, '#b83228', 2, 2);
        // Rounded stitched burlap head sack, twine neck tie & straw crown tuft
        px(ctx, 13, 10, OAK_WOOD.dark, 6, 2);
        fillPixelEllipse(ctx, 16, 6, 5, 4, CANVAS_CLOTH.mid);
        fillPixelEllipse(ctx, 15, 5, 3, 3, CANVAS_CLOTH.hi);
        px(ctx, 19, 6, CANVAS_CLOTH.dark, 2, 3);
        px(ctx, 14, 1, '#e8c45a', 4, 2);
        px(ctx, 15, 1, '#fff3b8', 2, 1);
        // Subtle stitched button eyes
        px(ctx, 14, 6, OAK_WOOD.deep, 1, 2);
        px(ctx, 18, 6, OAK_WOOD.deep, 1, 2);
      }),
      INK
    )
  );

  // Helper: wraps slimes in warm forest-ink (#172916) while softening the bottom contact row (y=30..31)
  // into a translucent wet-emerald meniscus so slimes physically hug grass & sand!
  const makeGroundedSlimeFrame = (drawFn: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
    const outlined = applyPixelOutline(makeCanvas(32, 32, drawFn), '#172916');
    const octx = outlined.getContext('2d');
    if (octx && typeof octx.getImageData === 'function') {
      const img = octx.getImageData(0, 0, 32, 32);
      const d = img.data;
      for (let y = 30; y < 32; y++) {
        for (let x = 0; x < 32; x++) {
          const idx = (y * 32 + x) * 4;
          if (d[idx + 3] > 0 && d[idx] === 23 && d[idx + 1] === 41 && d[idx + 2] === 22) {
            d[idx] = 20;
            d[idx + 1] = 62;
            d[idx + 2] = 30;
            d[idx + 3] = y === 31 ? 130 : 195;
          }
        }
      }
      octx.putImageData(img, 0, 0);
    }
    return outlined;
  };

  // Crisp non-buggy glossy dark-emerald slime eye helper (clean 2x2 oval-feel with subtle upper gleam, no giant staring bricks!)
  const drawSlimeEye = (ctx: CanvasRenderingContext2D, x: number, y: number, fierce = false, glow?: string) => {
    if (fierce) {
      px(ctx, x - 1, y - 1, '#184a26', 3, 1);
    }
    px(ctx, x, y, '#142416', 2, 2);
    px(ctx, x + 1, y + 1, '#274d2c', 1, 1);
    px(ctx, x, y, glow ?? '#d9ffe0', 1, 1);
  };

  // Emerald Slime (7 expressive 32x32 frames with sunlit jelly domes, right-flank shade & wet suction bellies!)
  m.set(
    'slime',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 4, 28, '#174f26', 24, 3);
      px(ctx, 2, 29, '#1f6632', 28, 2);
      px(ctx, 6, 29, '#2b8242', 20, 1);
      fillPixelEllipse(ctx, 16, 25, 12, 5, '#1f6635');
      fillPixelEllipse(ctx, 16, 22, 11, 7, '#318f48');
      fillPixelEllipse(ctx, 14, 20, 9, 6, '#50c764');
      fillPixelEllipse(ctx, 13, 18, 5, 3, '#82eb8c');
      px(ctx, 23, 21, '#206333', 3, 6); // right-flank depth shade
      px(ctx, 7, 30, '#369950', 6, 1);
      px(ctx, 18, 30, '#2e8747', 6, 1);
      // Curved sunlit specular jelly gleam on top-left dome
      px(ctx, 10, 16, '#e2ffe6', 4, 2);
      px(ctx, 9, 18, '#ffffff', 2, 1);
      drawSlimeEye(ctx, 13, 22);
      drawSlimeEye(ctx, 20, 22);
      px(ctx, 22, 26, '#8ff29d', 2, 2);
      px(ctx, 9, 26, '#73d982', 2, 1);
    })
  );

  // Gooey Roll Frame 0: Rear Swell Rising
  m.set(
    'slime_crawl_0',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 4, 28, '#174f26', 24, 3);
      px(ctx, 2, 29, '#1f6632', 28, 2);
      px(ctx, 6, 29, '#2b8242', 20, 1);
      fillPixelEllipse(ctx, 14, 25, 11, 5, '#1f6635');
      fillPixelEllipse(ctx, 13, 21, 10, 7, '#318f48');
      fillPixelEllipse(ctx, 12, 19, 8, 5, '#50c764');
      fillPixelEllipse(ctx, 11, 17, 4, 3, '#82eb8c');
      px(ctx, 21, 22, '#206333', 3, 5);
      px(ctx, 9, 15, '#e2ffe6', 4, 2);
      px(ctx, 8, 17, '#ffffff', 2, 1);
      drawSlimeEye(ctx, 14, 22);
      drawSlimeEye(ctx, 20, 22);
      px(ctx, 8, 24, '#8ff29d', 2, 2);
      px(ctx, 10, 20, '#73d982', 2, 1);
      px(ctx, 22, 27, '#7be888', 2, 1);
    })
  );

  // Gooey Roll Frame 1: Top Crest Rolling Over
  m.set(
    'slime_crawl_1',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 4, 28, '#174f26', 24, 3);
      px(ctx, 2, 29, '#1f6632', 28, 2);
      px(ctx, 7, 29, '#2b8242', 19, 1);
      fillPixelEllipse(ctx, 16, 25, 11, 5, '#1f6635');
      fillPixelEllipse(ctx, 17, 20, 10, 8, '#318f48');
      fillPixelEllipse(ctx, 16, 17, 8, 6, '#50c764');
      fillPixelEllipse(ctx, 16, 15, 5, 3, '#82eb8c');
      px(ctx, 24, 20, '#206333', 3, 6);
      px(ctx, 14, 13, '#e2ffe6', 5, 2);
      px(ctx, 16, 14, '#ffffff', 2, 1);
      drawSlimeEye(ctx, 15, 21);
      drawSlimeEye(ctx, 21, 21);
      px(ctx, 12, 19, '#8ff29d', 2, 2);
      px(ctx, 19, 25, '#73d982', 2, 2);
      px(ctx, 9, 27, '#7be888', 2, 1);
    })
  );

  // Gooey Roll Frame 2: Leading Nose Spilling Forward
  m.set(
    'slime_crawl_2',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 5, 28, '#174f26', 24, 3);
      px(ctx, 3, 29, '#1f6632', 28, 2);
      px(ctx, 8, 29, '#2b8242', 20, 1);
      fillPixelEllipse(ctx, 18, 25, 11, 5, '#1f6635');
      fillPixelEllipse(ctx, 19, 22, 10, 6, '#318f48');
      fillPixelEllipse(ctx, 19, 20, 8, 5, '#50c764');
      fillPixelEllipse(ctx, 20, 18, 4, 3, '#82eb8c');
      px(ctx, 26, 25, '#318f48', 4, 4);
      px(ctx, 27, 26, '#50c764', 2, 2);
      px(ctx, 19, 16, '#e2ffe6', 4, 2);
      px(ctx, 22, 18, '#ffffff', 2, 2);
      drawSlimeEye(ctx, 17, 21);
      drawSlimeEye(ctx, 23, 21);
      px(ctx, 21, 25, '#8ff29d', 2, 2);
      px(ctx, 13, 24, '#73d982', 2, 1);
    })
  );

  // Gooey Roll Frame 3: Ground Absorption & Wet Spread
  m.set(
    'slime_crawl_3',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 3, 28, '#174f26', 26, 3);
      px(ctx, 1, 29, '#1f6632', 30, 2);
      px(ctx, 6, 29, '#2b8242', 22, 1);
      fillPixelEllipse(ctx, 16, 26, 12, 4, '#1f6635');
      fillPixelEllipse(ctx, 16, 23, 11, 5, '#318f48');
      fillPixelEllipse(ctx, 15, 21, 9, 4, '#50c764');
      fillPixelEllipse(ctx, 14, 20, 5, 2, '#82eb8c');
      px(ctx, 11, 19, '#e2ffe6', 4, 1);
      px(ctx, 23, 22, '#d9ffe0', 3, 1);
      px(ctx, 10, 20, '#ffffff', 2, 1);
      drawSlimeEye(ctx, 15, 23);
      drawSlimeEye(ctx, 21, 23);
      px(ctx, 11, 26, '#8ff29d', 2, 2);
      px(ctx, 25, 26, '#73d982', 2, 1);
    })
  );

  // Battle Stance: Planted ultra-wide & flat-bellied onto the dirt, focused narrowed brows
  m.set(
    'slime_stance',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 3, 28, '#174f26', 26, 3);
      px(ctx, 1, 29, '#1f6632', 30, 2);
      px(ctx, 6, 29, '#2b8242', 20, 1);
      fillPixelEllipse(ctx, 16, 25, 12, 5, '#1f6635');
      fillPixelEllipse(ctx, 17, 23, 11, 6, '#318f48');
      fillPixelEllipse(ctx, 16, 21, 9, 5, '#50c764');
      fillPixelEllipse(ctx, 15, 19, 5, 3, '#82eb8c');
      px(ctx, 12, 17, '#e2ffe6', 4, 2);
      px(ctx, 11, 19, '#ffffff', 2, 1);
      drawSlimeEye(ctx, 15, 22, true);
      drawSlimeEye(ctx, 21, 22, true);
      px(ctx, 11, 26, '#a7f3d0', 2, 2);
      px(ctx, 23, 26, '#8ff29d', 2, 1);
    })
  );

  // Coil-Back Windup: Mass drawn back left with lime-gold tension gleam!
  m.set(
    'slime_windup',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 2, 28, '#174f26', 24, 3);
      px(ctx, 1, 29, '#1f6632', 27, 2);
      fillPixelEllipse(ctx, 13, 25, 11, 5, '#1f6635');
      fillPixelEllipse(ctx, 12, 23, 10, 5, '#318f48');
      fillPixelEllipse(ctx, 12, 22, 8, 4, '#65d96e');
      fillPixelEllipse(ctx, 12, 21, 5, 2, '#bef264');
      px(ctx, 10, 20, '#fef08a', 4, 2);
      px(ctx, 9, 21, '#ffffff', 2, 1);
      drawSlimeEye(ctx, 14, 23, true, '#fef08a');
      drawSlimeEye(ctx, 19, 23, true, '#fef08a');
    })
  );

  // Grounded Goo Lunge Strike: Heavy forward-ramming gelatinous stretch!
  m.set(
    'slime_attack',
    makeGroundedSlimeFrame((ctx) => {
      px(ctx, 2, 28, '#174f26', 27, 3);
      px(ctx, 1, 29, '#1f6632', 30, 2);
      px(ctx, 4, 27, '#1f6635', 7, 3);
      px(ctx, 6, 26, '#318f48', 5, 2);
      fillPixelEllipse(ctx, 19, 26, 11, 4, '#1f6635');
      fillPixelEllipse(ctx, 20, 23, 10, 6, '#318f48');
      fillPixelEllipse(ctx, 20, 21, 8, 5, '#50c764');
      fillPixelEllipse(ctx, 21, 19, 5, 3, '#a7f3d0');
      px(ctx, 20, 18, '#ffffff', 3, 1);
      drawSlimeEye(ctx, 21, 22, true);
      drawSlimeEye(ctx, 26, 22, true);
    })
  );

  // Briar Spider: 8 articulated dark arachnid legs, glossy obsidian-moss abdomen, crimson briar chevron & sharp ruby eyes!
  m.set(
    'spider',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        const legPairs: Array<[number, number]> = [
          [8, 4],
          [12, 2],
          [16, 2],
          [20, 4]
        ];
        for (const [y0, xOut] of legPairs) {
          // Left jointed leg (sunlit top ridge, grounded tarsus)
          px(ctx, xOut, y0, '#362d33', 6, 2);
          px(ctx, xOut + 1, y0, '#5e5059', 4, 1);
          px(ctx, xOut - 1, y0 + 2, '#241e22', 2, 4);
          px(ctx, xOut - 1, y0 + 2, '#473c43', 1, 2);
          // Right jointed leg
          px(ctx, 26 - xOut, y0, '#2c2429', 6, 2);
          px(ctx, 27 - xOut, y0, '#4f434a', 4, 1);
          px(ctx, 31 - xOut, y0 + 2, '#1f191d', 2, 4);
        }
        // Sculpted glossy abdomen with briar-moss flank tint & warning crimson hourglass
        fillPixelEllipse(ctx, 16, 13, 7, 7, '#2c242a');
        fillPixelEllipse(ctx, 15, 12, 6, 5, '#473b44');
        fillPixelEllipse(ctx, 14, 10, 4, 3, '#6b5b66');
        px(ctx, 12, 9, '#917f8b', 3, 1); // glossy chitin gleam
        px(ctx, 15, 13, '#b83228', 2, 3); // crimson woodland warning stripe
        px(ctx, 14, 14, '#e0483a', 4, 1);
        px(ctx, 19, 15, MOSS_GREEN.dark, 2, 2); // mossy briar fleck
        // Cephalothorax, curved venomous fangs & crisp ruby eye cluster
        fillPixelEllipse(ctx, 16, 21, 5, 4, '#362d33');
        px(ctx, 13, 19, '#574952', 4, 2);
        px(ctx, 13, 24, '#d9cfc0', 1, 2); // left fang
        px(ctx, 18, 24, '#d9cfc0', 1, 2); // right fang
        px(ctx, 13, 21, '#ef4444', 2, 1);
        px(ctx, 17, 21, '#ef4444', 2, 1);
        px(ctx, 15, 20, '#ff8a80', 2, 1);
        px(ctx, 13, 21, '#fecaca', 1, 1);
        px(ctx, 18, 21, '#fecaca', 1, 1);
      }),
      INK
    )
  );

  // Goblin Scout: Sculpted woodland goblin, tapered stitched oak-leather tunic, pointed creased ears & beveled dagger!
  m.set(
    'goblin',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Legs & laced leather boots
        px(ctx, 11, 23, '#4c8034', 3, 4);
        px(ctx, 11, 23, '#6ca84c', 1, 3);
        px(ctx, 18, 23, '#3f6e2b', 3, 4);
        px(ctx, 10, 27, OAK_WOOD.dark, 4, 3);
        px(ctx, 10, 27, OAK_WOOD.mid, 2, 1);
        px(ctx, 18, 27, OAK_WOOD.dark, 4, 3);
        px(ctx, 18, 27, OAK_WOOD.mid, 2, 1);
        // Tapered stitched leather jerkin & brass-buckled belt
        px(ctx, 10, 15, OAK_WOOD.mid, 12, 5);
        px(ctx, 11, 20, OAK_WOOD.dark, 10, 4);
        px(ctx, 11, 15, OAK_WOOD.lit, 6, 4);
        px(ctx, 19, 16, OAK_WOOD.deep, 3, 4);
        px(ctx, 11, 20, OAK_WOOD.deep, 10, 2);
        px(ctx, 15, 20, WARM_BRASS.lit, 2, 2);
        px(ctx, 15, 20, WARM_BRASS.hi, 1, 1);
        // Sleek arms & beveled FORGED_STEEL dagger
        px(ctx, 7, 16, '#568f3c', 3, 6);
        px(ctx, 7, 16, '#76b856', 1, 4);
        px(ctx, 22, 16, '#487a31', 3, 5);
        px(ctx, 25, 11, FORGED_STEEL.lit, 2, 8);
        px(ctx, 25, 11, FORGED_STEEL.hi, 1, 6);
        px(ctx, 24, 18, OAK_WOOD.dark, 4, 2);
        // Sculpted swept pointed ears & sunlit goblin head with slanted eyes
        px(ctx, 4, 9, '#467530', 6, 3);
        px(ctx, 6, 10, '#70ad50', 3, 1);
        px(ctx, 22, 9, '#3d6929', 6, 3);
        px(ctx, 23, 10, '#5a943e', 3, 1);
        fillPixelEllipse(ctx, 16, 10, 6, 5, '#568f3c');
        fillPixelEllipse(ctx, 14, 8, 4, 3, '#7cc259');
        px(ctx, 12, 9, '#2e521e', 3, 1); // furrowed brow
        px(ctx, 17, 9, '#2e521e', 3, 1);
        px(ctx, 13, 10, '#ff5947', 1, 2);
        px(ctx, 18, 10, '#ff5947', 1, 2);
        px(ctx, 13, 10, '#fef08a', 1, 1);
        px(ctx, 18, 10, '#fef08a', 1, 1);
        px(ctx, 14, 13, '#efe6d5', 4, 1);
      }),
      INK
    )
  );

  // Crypt Skeleton: Sculpted cranium, curved ribcage, draped tattered cloak & beveled notched sword!
  m.set(
    'skeleton',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Draped tattered midnight cape with top-left fold highlight
        px(ctx, 10, 14, '#292433', 12, 13);
        px(ctx, 11, 14, '#413a52', 4, 11);
        px(ctx, 10, 26, '#1c1824', 3, 2);
        px(ctx, 19, 26, '#1c1824', 3, 2);
        // Sculpted bone legs & ankles
        px(ctx, 12, 22, '#e3ddd1', 2, 7);
        px(ctx, 12, 22, '#ffffff', 1, 5);
        px(ctx, 18, 22, '#d4cdc0', 2, 7);
        px(ctx, 11, 28, '#bfb7a8', 3, 2);
        px(ctx, 18, 28, '#bfb7a8', 3, 2);
        // Shaded spine & arched ivory ribcage
        px(ctx, 15, 13, '#cfc8ba', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 11, ry, '#e8e2d5', 10, 2);
          px(ctx, 12, ry, '#ffffff', 5, 1);
          px(ctx, 19, ry + 1, '#b5ada0', 2, 1);
        }
        // Skeletal arms & beveled steel blade
        px(ctx, 8, 14, '#e3ddd1', 3, 7);
        px(ctx, 8, 14, '#ffffff', 1, 5);
        px(ctx, 21, 14, '#cfc8ba', 3, 7);
        px(ctx, 25, 9, FORGED_STEEL.mid, 2, 11);
        px(ctx, 25, 9, FORGED_STEEL.hi, 1, 9);
        px(ctx, 23, 19, OAK_WOOD.mid, 6, 2);
        // Sculpted cranium with shaded sockets, cheekbone & jaw
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#e8e2d5');
        px(ctx, 12, 4, '#ffffff', 5, 2);
        px(ctx, 19, 6, '#bfb7a8', 2, 4);
        px(ctx, 12, 8, INK, 3, 2);
        px(ctx, 17, 8, INK, 3, 2);
        px(ctx, 13, 12, '#cfc8ba', 6, 2);
        px(ctx, 14, 12, '#f5f0e6', 1, 2);
        px(ctx, 16, 12, '#f5f0e6', 1, 2);
      }),
      INK
    )
  );

  // Ember Imp: Sculpted crimson-charcoal demonling, ribbed bat wings, curved obsidian horns & molten chest core!
  m.set(
    'imp',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 11, '#5c1a14', 8, 9);
        px(ctx, 4, 12, '#992c22', 5, 5);
        px(ctx, 21, 11, '#4a140f', 8, 9);
        px(ctx, 22, 12, '#7d231b', 5, 5);
        px(ctx, 12, 23, '#b83525', 3, 5);
        px(ctx, 12, 23, '#de523e', 1, 4);
        px(ctx, 17, 23, '#96291c', 3, 5);
        px(ctx, 11, 28, '#2e1612', 4, 2);
        px(ctx, 17, 28, '#2e1612', 4, 2);
        fillPixelEllipse(ctx, 16, 19, 6, 6, '#c73a28');
        fillPixelEllipse(ctx, 14, 18, 4, 4, '#e6553e');
        fillPixelEllipse(ctx, 16, 19, 3, 3, '#ff982b');
        px(ctx, 15, 18, '#fff29c', 2, 2);
        px(ctx, 9, 3, '#381915', 3, 5);
        px(ctx, 10, 3, '#5c2c24', 1, 3);
        px(ctx, 20, 3, '#381915', 3, 5);
        fillPixelEllipse(ctx, 16, 10, 6, 5, '#cf3e2b');
        fillPixelEllipse(ctx, 14, 8, 4, 3, '#f06448');
        px(ctx, 13, 10, '#ffe45e', 1, 2);
        px(ctx, 18, 10, '#ffe45e', 1, 2);
        px(ctx, 13, 10, '#ffffff', 1, 1);
        px(ctx, 18, 10, '#ffffff', 1, 1);
      }),
      INK
    )
  );

  // Iron/Granite Golem: Chiseled WEATHERED_STONE & DARK_SLATE_STONE slabs, lush MOSS_GREEN shoulders & incandescent amber rune core!
  m.set(
    'golem',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heavy chiseled stone pillar legs with top-left bevels & dark right crevices
        px(ctx, 8, 22, WEATHERED_STONE.dark, 6, 8);
        px(ctx, 8, 22, WEATHERED_STONE.lit, 3, 6);
        px(ctx, 13, 23, WEATHERED_STONE.deep, 1, 7);
        px(ctx, 18, 22, WEATHERED_STONE.dark, 6, 8);
        px(ctx, 18, 22, WEATHERED_STONE.mid, 3, 6);
        px(ctx, 23, 23, WEATHERED_STONE.deep, 1, 7);
        // Massive craggy boulder torso & colossal fists
        px(ctx, 6, 10, WEATHERED_STONE.mid, 20, 12);
        px(ctx, 8, 21, WEATHERED_STONE.dark, 16, 2);
        px(ctx, 7, 10, WEATHERED_STONE.hi, 12, 3);
        px(ctx, 6, 11, WEATHERED_STONE.lit, 4, 8);
        px(ctx, 23, 12, WEATHERED_STONE.deep, 3, 10);
        px(ctx, 2, 13, WEATHERED_STONE.dark, 5, 12);
        px(ctx, 2, 13, WEATHERED_STONE.lit, 3, 7);
        px(ctx, 25, 13, WEATHERED_STONE.dark, 5, 12);
        px(ctx, 25, 13, WEATHERED_STONE.mid, 2, 7);
        px(ctx, 29, 14, WEATHERED_STONE.deep, 1, 11);
        // Carved fissure crack + glowing incandescent amber rune core
        px(ctx, 11, 14, WEATHERED_STONE.deep, 10, 6);
        px(ctx, 12, 14, '#e67e22', 8, 5);
        px(ctx, 14, 15, '#ffd447', 4, 3);
        px(ctx, 15, 16, '#fffbeb', 2, 1);
        // Chiseled brow-shaded stone head & recessed glowing eyes
        px(ctx, 10, 3, WEATHERED_STONE.mid, 12, 8);
        px(ctx, 11, 3, WEATHERED_STONE.hi, 7, 2);
        px(ctx, 20, 4, WEATHERED_STONE.deep, 2, 7);
        px(ctx, 11, 6, WEATHERED_STONE.deep, 10, 2);
        px(ctx, 12, 6, '#ffaa33', 3, 2);
        px(ctx, 17, 6, '#ffaa33', 3, 2);
        px(ctx, 13, 6, '#fffbeb', 1, 1);
        px(ctx, 18, 6, '#fffbeb', 1, 1);
        // Layered MOSS_GREEN shoulder overgrowth
        px(ctx, 6, 10, MOSS_GREEN.mid, 5, 2);
        px(ctx, 6, 10, MOSS_GREEN.hi, 3, 1);
        px(ctx, 21, 10, MOSS_GREEN.dark, 5, 2);
        px(ctx, 22, 10, MOSS_GREEN.mid, 3, 1);
      }),
      INK
    )
  );

  // Boss 1: Crypt Warden — Crowned heavy gilded dread-plate, sculpted crimson warcape & gleaming greatsword!
  m.set(
    'boss_warden',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 6, 12, '#7d1c19', 20, 17);
        px(ctx, 7, 13, '#b83228', 5, 14);
        px(ctx, 22, 13, '#54110f', 4, 15);
        px(ctx, 9, 22, DARK_SLATE_STONE.dark, 5, 8);
        px(ctx, 9, 22, DARK_SLATE_STONE.lit, 2, 6);
        px(ctx, 18, 22, DARK_SLATE_STONE.dark, 5, 8);
        px(ctx, 18, 22, DARK_SLATE_STONE.mid, 2, 6);
        px(ctx, 9, 25, WARM_BRASS.lit, 5, 2);
        px(ctx, 18, 25, WARM_BRASS.lit, 5, 2);
        px(ctx, 8, 12, DARK_SLATE_STONE.deep, 16, 11);
        px(ctx, 9, 12, DARK_SLATE_STONE.mid, 11, 7);
        px(ctx, 13, 14, WARM_BRASS.hi, 6, 6);
        px(ctx, 14, 15, '#c9382e', 4, 4);
        px(ctx, 4, 11, WARM_BRASS.mid, 5, 5);
        px(ctx, 4, 11, WARM_BRASS.hi, 3, 2);
        px(ctx, 23, 11, WARM_BRASS.mid, 5, 5);
        px(ctx, 23, 11, WARM_BRASS.lit, 3, 2);
        px(ctx, 27, 2, FORGED_STEEL.lit, 3, 18);
        px(ctx, 27, 2, FORGED_STEEL.hi, 1, 16);
        px(ctx, 25, 19, WARM_BRASS.hi, 6, 2);
        px(ctx, 10, 2, WARM_BRASS.hi, 2, 4);
        px(ctx, 15, 1, '#fffbeb', 2, 5);
        px(ctx, 20, 2, WARM_BRASS.hi, 2, 4);
        px(ctx, 10, 4, WARM_BRASS.lit, 12, 2);
        px(ctx, 9, 6, DARK_SLATE_STONE.deep, 14, 7);
        px(ctx, 10, 6, DARK_SLATE_STONE.mid, 7, 2);
        px(ctx, 11, 8, '#ff4d4d', 3, 2);
        px(ctx, 18, 8, '#ff4d4d', 3, 2);
        px(ctx, 12, 8, '#fecaca', 1, 1);
        px(ctx, 19, 8, '#fecaca', 1, 1);
      }),
      INK
    )
  );

  // Boss 2: Abyssal Archlich — Floating crowned lich with layered frost-arcane vestments & orbital crystals!
  m.set(
    'boss_lich',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 13, '#1c2b40', 16, 13);
        px(ctx, 9, 13, '#314f75', 8, 10);
        px(ctx, 21, 14, '#121d2b', 3, 11);
        px(ctx, 9, 26, '#2d4563', 3, 3);
        px(ctx, 15, 26, '#5ec8f2', 2, 4);
        px(ctx, 20, 26, '#1f334a', 3, 3);
        px(ctx, 12, 15, WARM_BRASS.lit, 8, 6);
        px(ctx, 14, 16, '#6fe6ff', 4, 4);
        px(ctx, 15, 17, '#ffffff', 2, 2);
        px(ctx, 3, 13, '#6fe6ff', 4, 5);
        px(ctx, 4, 14, '#ffffff', 2, 2);
        px(ctx, 25, 13, '#6fe6ff', 4, 5);
        px(ctx, 26, 14, '#ffffff', 2, 2);
        px(ctx, 9, 2, WARM_BRASS.hi, 2, 4);
        px(ctx, 14, 1, '#fffbeb', 4, 5);
        px(ctx, 21, 2, WARM_BRASS.hi, 2, 4);
        px(ctx, 9, 4, WARM_BRASS.mid, 14, 2);
        fillPixelEllipse(ctx, 16, 9, 6, 5, '#e8e2d5');
        px(ctx, 12, 6, '#ffffff', 4, 2);
        px(ctx, 12, 8, '#4dd2ff', 3, 2);
        px(ctx, 17, 8, '#4dd2ff', 3, 2);
        px(ctx, 13, 8, '#ffffff', 1, 1);
        px(ctx, 18, 8, '#ffffff', 1, 1);
        px(ctx, 14, 11, INK, 4, 2);
      }),
      INK
    )
  );

  // Wild Boar (facing right): Sculpted sunlit russet hide, jagged dorsal bristles, curved ivory tusks & narrow fierce eye!
  m.set(
    'boar',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 15, OAK_WOOD.dark, 2, 2);
        px(ctx, 2, 13, OAK_WOOD.mid, 2, 2);
        // Shaded muscular legs & dark cloven hooves
        px(ctx, 7, 22, '#572d1d', 3, 5);
        px(ctx, 7, 22, '#7d452e', 1, 4);
        px(ctx, 7, 27, '#241712', 3, 3);
        px(ctx, 11, 23, '#3d1e12', 3, 4);
        px(ctx, 11, 27, '#241712', 3, 3);
        px(ctx, 19, 22, '#572d1d', 3, 5);
        px(ctx, 19, 22, '#7d452e', 1, 4);
        px(ctx, 19, 27, '#241712', 3, 3);
        px(ctx, 22, 23, '#3d1e12', 3, 4);
        px(ctx, 22, 27, '#241712', 3, 3);
        // Sculpted barrel-chested boar body (sunlit back curve, shadowed belly flank)
        fillPixelEllipse(ctx, 14, 18, 9, 6, '#5c3120');
        fillPixelEllipse(ctx, 14, 16, 7, 4, '#80472e');
        px(ctx, 9, 13, '#a66344', 9, 2);
        px(ctx, 9, 22, '#3d1e12', 11, 2);
        // Jagged dark bristling spine mane
        px(ctx, 9, 10, '#361c12', 11, 3);
        px(ctx, 11, 9, '#4f2a1b', 7, 2);
        px(ctx, 13, 8, '#2b150d', 3, 1);
        // Heavy boar head, ear & sculpted snout
        px(ctx, 18, 10, '#4f2a1b', 3, 3);
        px(ctx, 19, 11, '#9c5f50', 1, 2);
        fillPixelEllipse(ctx, 22, 17, 5, 5, '#6e3c27');
        fillPixelEllipse(ctx, 22, 15, 3, 3, '#945539');
        px(ctx, 26, 17, '#ab6654', 4, 4);
        px(ctx, 26, 17, '#cc8470', 2, 2);
        px(ctx, 28, 18, '#381a14', 1, 2);
        // Narrow fierce brow eye
        px(ctx, 21, 14, '#2b150d', 4, 1);
        px(ctx, 22, 15, '#ff4f38', 2, 1);
        px(ctx, 23, 15, '#fef08a', 1, 1);
        // Curved ivory tusks with dark root shading
        px(ctx, 24, 20, '#c7b99f', 3, 2);
        px(ctx, 26, 18, '#fff8e6', 2, 3);
        px(ctx, 27, 15, '#ffffff', 2, 3);
        px(ctx, 28, 14, '#fff8e6', 1, 2);
      }),
      INK
    )
  );

  // Wild Boar Charge Pose: Head lowered low, tusks aimed ahead, splayed galloping hooves!
  m.set(
    'boar_charge',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 1, 14, '#472417', 3, 2);
        px(ctx, 4, 22, '#3b1d12', 4, 4);
        px(ctx, 2, 26, '#241712', 4, 3);
        px(ctx, 9, 23, '#572d1d', 3, 4);
        px(ctx, 8, 27, '#241712', 3, 3);
        px(ctx, 20, 22, '#572d1d', 4, 4);
        px(ctx, 22, 26, '#241712', 4, 3);
        fillPixelEllipse(ctx, 13, 18, 9, 5, '#5c3120');
        fillPixelEllipse(ctx, 13, 16, 7, 4, '#80472e');
        px(ctx, 9, 14, '#a66344', 7, 2);
        px(ctx, 7, 12, '#361c12', 12, 3);
        px(ctx, 10, 11, '#4f2a1b', 7, 2);
        px(ctx, 18, 13, '#4f2a1b', 3, 2);
        fillPixelEllipse(ctx, 22, 19, 5, 4, '#6e3c27');
        px(ctx, 25, 19, '#b56d59', 4, 4);
        px(ctx, 21, 17, '#ff3b30', 2, 1);
        px(ctx, 22, 17, '#fff3a1', 1, 1);
        px(ctx, 25, 21, '#c7b99f', 3, 2);
        px(ctx, 27, 19, '#fff8e6', 4, 2);
        px(ctx, 29, 17, '#ffffff', 2, 2);
      }),
      INK
    )
  );

  // Timber Wolf (facing right): Sleek sunlit silver-slate coat, plush cream ruff, sweeping plume tail & keen amber eye!
  m.set(
    'wolf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 2, 15, '#545c69', 6, 3);
        px(ctx, 3, 14, '#7d8899', 5, 2);
        px(ctx, 2, 16, '#dce3ed', 2, 2);
        px(ctx, 8, 21, '#545c69', 3, 6);
        px(ctx, 8, 21, '#7d8899', 1, 5);
        px(ctx, 8, 27, '#2d333d', 3, 3);
        px(ctx, 12, 22, '#3f4652', 3, 5);
        px(ctx, 12, 27, '#2d333d', 3, 3);
        px(ctx, 18, 21, '#545c69', 3, 6);
        px(ctx, 18, 21, '#7d8899', 1, 5);
        px(ctx, 18, 27, '#2d333d', 3, 3);
        px(ctx, 21, 22, '#3f4652', 3, 5);
        px(ctx, 21, 27, '#2d333d', 3, 3);
        fillPixelEllipse(ctx, 14, 18, 8, 5, '#606a78');
        fillPixelEllipse(ctx, 13, 16, 7, 3, '#8996a8');
        px(ctx, 10, 14, '#a6b3c4', 6, 1);
        px(ctx, 10, 21, '#d6dde8', 9, 2);
        px(ctx, 18, 15, '#e3e8f0', 5, 5);
        px(ctx, 18, 6, '#545c69', 2, 5);
        px(ctx, 21, 7, '#646e7d', 2, 4);
        px(ctx, 19, 8, '#b59491', 1, 2);
        fillPixelEllipse(ctx, 22, 13, 5, 4, '#737d8c');
        px(ctx, 19, 10, '#a3aebf', 5, 2);
        px(ctx, 25, 13, '#8c97a8', 5, 3);
        px(ctx, 28, 13, INK, 2, 2);
        px(ctx, 25, 16, '#f8fafc', 4, 1);
        px(ctx, 26, 17, '#ffffff', 1, 1);
        px(ctx, 28, 17, '#ffffff', 1, 1);
        // Keen narrow amber predator eye
        px(ctx, 22, 11, '#2b241d', 2, 1);
        px(ctx, 22, 12, '#ffbe3b', 2, 1);
        px(ctx, 23, 12, '#fff6c2', 1, 1);
      }),
      INK
    )
  );

  // Timber Wolf Lunge Bite Pose: Stretched leaping body with jaws snapped open wide!
  m.set(
    'wolf_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 1, 16, '#545c69', 6, 3);
        px(ctx, 1, 17, '#dce3ed', 2, 2);
        px(ctx, 4, 23, '#3f4652', 5, 3);
        px(ctx, 2, 25, '#2d333d', 3, 3);
        px(ctx, 21, 21, '#646e7d', 6, 3);
        px(ctx, 25, 23, '#2d333d', 4, 3);
        fillPixelEllipse(ctx, 13, 18, 8, 4, '#606a78');
        fillPixelEllipse(ctx, 13, 16, 7, 3, '#8996a8');
        px(ctx, 16, 16, '#e3e8f0', 5, 4);
        px(ctx, 17, 9, '#545c69', 4, 2);
        fillPixelEllipse(ctx, 22, 14, 5, 4, '#737d8c');
        px(ctx, 25, 11, '#a3aebf', 5, 3);
        px(ctx, 28, 11, INK, 2, 2);
        px(ctx, 25, 16, '#737d8c', 5, 2);
        px(ctx, 25, 14, '#7d1e2b', 4, 2);
        px(ctx, 26, 13, '#ffffff', 1, 2);
        px(ctx, 28, 13, '#ffffff', 1, 2);
        px(ctx, 27, 16, '#ffffff', 2, 1);
        px(ctx, 22, 12, '#ffbe3b', 2, 1);
        px(ctx, 23, 12, '#ffffff', 1, 1);
      }),
      INK
    )
  );

  // Crypt Skeleton Sword Slash Pose
  m.set(
    'skeleton_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 14, '#292433', 12, 13);
        px(ctx, 9, 14, '#413a52', 4, 10);
        px(ctx, 10, 22, '#e3ddd1', 2, 8);
        px(ctx, 18, 22, '#d4cdc0', 2, 8);
        px(ctx, 9, 28, '#bfb7a8', 3, 2);
        px(ctx, 18, 28, '#bfb7a8', 3, 2);
        px(ctx, 14, 13, '#cfc8ba', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 10, ry, '#e8e2d5', 10, 2);
          px(ctx, 11, ry, '#ffffff', 6, 1);
        }
        px(ctx, 7, 15, '#d9d2c5', 3, 6);
        px(ctx, 20, 15, '#e8e2d5', 5, 3);
        px(ctx, 23, 13, OAK_WOOD.mid, 2, 7);
        px(ctx, 25, 15, FORGED_STEEL.hi, 6, 2);
        px(ctx, 25, 17, FORGED_STEEL.mid, 5, 2);
        px(ctx, 24, 12, '#e8f1ff', 5, 1);
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#e8e2d5');
        px(ctx, 13, 4, '#ffffff', 5, 2);
        px(ctx, 13, 8, INK, 3, 2);
        px(ctx, 18, 8, '#ff5947', 2, 1);
        px(ctx, 13, 12, '#cfc8ba', 6, 2);
      }),
      INK
    )
  );

  // Bone Archer (facing right): Hooded amethyst cowl, quiver & drawn bone longbow!
  m.set(
    'skeleton_archer',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 6, 9, OAK_WOOD.dark, 3, 8);
        px(ctx, 5, 7, '#c47dff', 2, 3);
        px(ctx, 7, 6, '#e0b3ff', 2, 3);
        px(ctx, 9, 13, '#3b2257', 12, 14);
        px(ctx, 10, 14, '#5e3887', 5, 11);
        px(ctx, 11, 22, '#e3ddd1', 2, 8);
        px(ctx, 17, 22, '#d4cdc0', 2, 8);
        px(ctx, 10, 28, '#bfb7a8', 3, 2);
        px(ctx, 17, 28, '#bfb7a8', 3, 2);
        for (const ry of [15, 18, 20]) {
          px(ctx, 12, ry, '#e8e2d5', 7, 2);
          px(ctx, 13, ry, '#ffffff', 4, 1);
        }
        px(ctx, 10, 3, '#4a2d6b', 11, 3);
        px(ctx, 9, 5, '#5e3887', 13, 8);
        px(ctx, 11, 4, '#8757bd', 6, 2);
        fillPixelEllipse(ctx, 16, 9, 4, 4, '#e8e2d5');
        px(ctx, 14, 8, '#c47dff', 2, 1);
        px(ctx, 18, 8, '#c47dff', 2, 1);
        px(ctx, 18, 8, '#ffffff', 1, 1);
        px(ctx, 19, 16, '#e3ddd1', 6, 2);
        px(ctx, 24, 9, '#d9cfc0', 2, 3);
        px(ctx, 26, 11, '#efe8d8', 2, 4);
        px(ctx, 27, 15, '#ffffff', 2, 5);
        px(ctx, 26, 20, '#efe8d8', 2, 4);
        px(ctx, 24, 23, '#d9cfc0', 2, 3);
        px(ctx, 23, 11, '#cfc8d9', 1, 12);
        px(ctx, 21, 17, '#f2ead8', 9, 1);
        px(ctx, 28, 16, '#c47dff', 3, 3);
        px(ctx, 30, 17, '#ffffff', 1, 1);
      }),
      INK
    )
  );

  // Ashen Golem Seismic Slam Pose: Both massive boulder fists raised high overhead glowing molten orange!
  m.set(
    'golem_slam',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 22, WEATHERED_STONE.dark, 6, 8);
        px(ctx, 8, 22, WEATHERED_STONE.lit, 3, 6);
        px(ctx, 18, 22, WEATHERED_STONE.dark, 6, 8);
        px(ctx, 18, 22, WEATHERED_STONE.mid, 3, 6);
        px(ctx, 6, 11, WEATHERED_STONE.mid, 20, 12);
        px(ctx, 7, 11, WEATHERED_STONE.hi, 12, 3);
        px(ctx, 23, 12, WEATHERED_STONE.deep, 3, 10);
        px(ctx, 11, 14, '#ff6d1f', 10, 6);
        px(ctx, 13, 15, '#ffe066', 6, 4);
        px(ctx, 15, 16, '#ffffff', 2, 2);
        px(ctx, 1, 3, WEATHERED_STONE.dark, 7, 11);
        px(ctx, 2, 3, WEATHERED_STONE.hi, 4, 7);
        px(ctx, 3, 5, '#ffaa33', 3, 3);
        px(ctx, 24, 3, WEATHERED_STONE.dark, 7, 11);
        px(ctx, 25, 3, WEATHERED_STONE.lit, 4, 7);
        px(ctx, 26, 5, '#ffaa33', 3, 3);
        px(ctx, 10, 4, WEATHERED_STONE.mid, 12, 8);
        px(ctx, 11, 4, WEATHERED_STONE.hi, 8, 2);
        px(ctx, 12, 7, '#ffe066', 3, 2);
        px(ctx, 17, 7, '#ffe066', 3, 2);
      }),
      INK
    )
  );

  // Dune Scorpion: Segmented desert amber carapace, raised venomous stinger tail & snapping pincers
  m.set(
    'scorpion',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Curved raised tail arched over back with glowing jade venom barb
        px(ctx, 18, 5, '#b45309', 6, 4);
        px(ctx, 21, 8, '#d97706', 4, 8);
        px(ctx, 14, 4, '#22c55e', 5, 3);
        px(ctx, 13, 5, '#bbf7d0', 2, 2);
        // Segmented chitin body
        fillPixelEllipse(ctx, 16, 20, 8, 5, '#b45309');
        fillPixelEllipse(ctx, 16, 19, 6, 4, '#f59e0b');
        px(ctx, 13, 17, '#fde68a', 6, 2);
        // Scuttling legs
        for (const lx of [10, 14, 18, 22]) {
          px(ctx, lx, 24, '#78350f', 2, 4);
        }
        // Heavy front pincers
        px(ctx, 4, 15, '#d97706', 6, 4);
        px(ctx, 3, 13, '#f59e0b', 4, 3);
        px(ctx, 6, 21, '#d97706', 5, 4);
        px(ctx, 4, 22, '#f59e0b', 3, 3);
        // Glowing eyes
        px(ctx, 10, 18, '#fef08a', 2, 2);
      }),
      INK
    )
  );

  // Sand Djinn: Swirling golden sandstorm genie torso, turquoise arcane bracers & floating solar crown
  m.set(
    'djinn',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Swirling tapered sand cyclone tail
        px(ctx, 14, 26, '#d97706', 4, 4);
        px(ctx, 12, 22, '#f59e0b', 8, 5);
        px(ctx, 10, 18, '#fbbf24', 12, 5);
        px(ctx, 13, 21, '#fef3c7', 5, 2);
        // Broad ethereal turquoise-gold torso & sash
        px(ctx, 8, 10, '#0f766e', 16, 9);
        px(ctx, 10, 10, '#14b8a6', 12, 7);
        px(ctx, 9, 16, '#f59e0b', 14, 2);
        // Floating spell arms + golden cuffs
        px(ctx, 4, 12, '#2dd4bf', 4, 6);
        px(ctx, 24, 12, '#2dd4bf', 4, 6);
        px(ctx, 4, 16, '#facc15', 4, 2);
        px(ctx, 24, 16, '#facc15', 4, 2);
        // Turbaned head with glowing solar eyes
        px(ctx, 11, 4, '#f59e0b', 10, 4);
        px(ctx, 14, 3, '#fde047', 4, 2);
        px(ctx, 12, 7, '#0d9488', 8, 5);
        px(ctx, 13, 9, '#fef08a', 2, 2);
        px(ctx, 17, 9, '#fef08a', 2, 2);
      }),
      INK
    )
  );

  // Mirage Stalker: Sleek golden-striped desert jackal-panther built for blistering dune charges
  m.set(
    'stalker',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sleek crouched feline-jackal body
        px(ctx, 7, 15, '#c27824', 17, 8);
        px(ctx, 8, 15, '#e8a443', 13, 4);
        px(ctx, 11, 16, '#78350f', 2, 5); // dune tiger stripes
        px(ctx, 16, 16, '#78350f', 2, 5);
        // Swept golden tail
        px(ctx, 23, 12, '#e8a443', 5, 3);
        px(ctx, 26, 9, '#fde047', 3, 4);
        // Powerful sprinting legs
        px(ctx, 7, 22, '#9a5b16', 4, 7);
        px(ctx, 19, 22, '#9a5b16', 4, 7);
        px(ctx, 12, 23, '#78350f', 3, 6);
        // Sharp horned head & blazing amber eyes
        px(ctx, 4, 10, '#d98a2b', 9, 7);
        px(ctx, 5, 6, '#78350f', 2, 5);
        px(ctx, 9, 6, '#78350f', 2, 5);
        px(ctx, 5, 13, '#fef08a', 2, 2);
        px(ctx, 9, 13, '#fef08a', 2, 2);
      }),
      INK
    )
  );

  // Frost Yeti: Hulking snow-white alpine beast with glacial ice horns & frost-boulder fists
  m.set(
    'yeti',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Massive planted yeti legs
        px(ctx, 7, 22, '#94a3b8', 7, 8);
        px(ctx, 18, 22, '#94a3b8', 7, 8);
        px(ctx, 8, 22, '#e2e8f0', 4, 6);
        px(ctx, 19, 22, '#e2e8f0', 4, 6);
        // Broad shaggy snow-furred chest & glacial blue belly
        px(ctx, 5, 10, '#cbd5e1', 22, 13);
        px(ctx, 7, 10, '#f8fafc', 18, 9);
        px(ctx, 11, 15, '#7dd3fc', 10, 6);
        // Huge gorilla-like arms with icicle knuckles
        px(ctx, 2, 12, '#cbd5e1', 5, 12);
        px(ctx, 25, 12, '#cbd5e1', 5, 12);
        px(ctx, 2, 22, '#38bdf8', 5, 3);
        px(ctx, 25, 22, '#38bdf8', 5, 3);
        // Horned frost head & fierce cyan eyes
        px(ctx, 9, 4, '#f8fafc', 14, 8);
        px(ctx, 6, 3, '#38bdf8', 3, 4);
        px(ctx, 23, 3, '#38bdf8', 3, 4);
        px(ctx, 11, 7, '#0284c7', 3, 2);
        px(ctx, 18, 7, '#0284c7', 3, 2);
        px(ctx, 12, 7, '#ffffff', 1, 1);
        px(ctx, 19, 7, '#ffffff', 1, 1);
      }),
      INK
    )
  );

  // Glacier Wyrm: Coiled crystalline ice dragon with sweeping frost wings & radiant aurora breath
  m.set(
    'wyrm',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sweeping crystalline wings
        px(ctx, 2, 7, '#0284c7', 8, 10);
        px(ctx, 4, 8, '#7dd3fc', 5, 7);
        px(ctx, 22, 7, '#0284c7', 8, 10);
        px(ctx, 23, 8, '#7dd3fc', 5, 7);
        // Coiled serpentine frost tail & scaled chest
        fillPixelEllipse(ctx, 16, 23, 9, 5, '#0369a1');
        fillPixelEllipse(ctx, 16, 21, 7, 4, '#38bdf8');
        px(ctx, 12, 12, '#0284c7', 8, 10);
        px(ctx, 14, 13, '#bae6fd', 4, 8);
        // Horned drake head & glowing sapphire eyes
        px(ctx, 10, 4, '#38bdf8', 12, 8);
        px(ctx, 9, 2, '#e0f2fe', 3, 4);
        px(ctx, 20, 2, '#e0f2fe', 3, 4);
        px(ctx, 12, 7, '#fef08a', 2, 2);
        px(ctx, 18, 7, '#fef08a', 2, 2);
        px(ctx, 14, 10, '#e0f2fe', 4, 2);
      }),
      INK
    )
  );

  // Rime Knight: Towering frost-forged dark-ice paladin wielding a glowing glacier lance
  m.set(
    'rime_knight',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Armored greaves
        px(ctx, 9, 22, '#334155', 5, 8);
        px(ctx, 18, 22, '#334155', 5, 8);
        px(ctx, 10, 22, '#7dd3fc', 2, 6);
        px(ctx, 19, 22, '#7dd3fc', 2, 6);
        // Heavy glacial cuirass & cobalt cape
        px(ctx, 6, 12, '#1e3a8a', 20, 12);
        px(ctx, 9, 13, '#475569', 14, 10);
        px(ctx, 11, 14, '#94a3b8', 10, 5);
        px(ctx, 14, 15, '#38bdf8', 4, 5); // frost chest core
        // Towering crystal lance on right
        px(ctx, 25, 2, '#bae6fd', 3, 26);
        px(ctx, 26, 2, '#ffffff', 1, 20);
        px(ctx, 23, 18, '#38bdf8', 7, 2);
        // Crowned frost visor helm
        px(ctx, 10, 4, '#475569', 12, 9);
        px(ctx, 11, 2, '#7dd3fc', 2, 3);
        px(ctx, 15, 1, '#e0f2fe', 2, 4);
        px(ctx, 19, 2, '#7dd3fc', 2, 3);
        px(ctx, 11, 8, INK, 10, 3);
        px(ctx, 12, 9, '#38bdf8', 3, 2);
        px(ctx, 17, 9, '#38bdf8', 3, 2);
      }),
      INK
    )
  );

  // World Boss 1: Elder Blightwood — Towering ancient treant sovereign with glowing emerald rune-heart & thorny antlers
  m.set(
    'wb_blightwood',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Massive gnarled root legs
        px(ctx, 6, 23, '#3f2e1e', 7, 7);
        px(ctx, 19, 23, '#3f2e1e', 7, 7);
        px(ctx, 8, 24, '#5c432b', 3, 5);
        px(ctx, 21, 24, '#5c432b', 3, 5);
        // Ancient bark torso with glowing emerald heartwood core
        px(ctx, 7, 10, '#4a3520', 18, 15);
        px(ctx, 9, 11, '#6b4e31', 14, 12);
        px(ctx, 13, 14, '#22c55e', 6, 6);
        px(ctx, 14, 15, '#bbf7d0', 4, 4);
        // Heavy mossy club arms
        px(ctx, 2, 12, '#3f2e1e', 5, 12);
        px(ctx, 25, 12, '#3f2e1e', 5, 12);
        px(ctx, 2, 11, '#16a34a', 5, 3);
        px(ctx, 25, 11, '#16a34a', 5, 3);
        // Canopy crown & horned branches
        px(ctx, 4, 3, '#15803d', 24, 6);
        px(ctx, 7, 1, '#22c55e', 18, 4);
        px(ctx, 11, 2, '#86efac', 10, 2);
        // Glowing amber-jade eyes carved into bark
        px(ctx, 11, 10, '#4ade80', 3, 2);
        px(ctx, 18, 10, '#4ade80', 3, 2);
      }),
      INK
    )
  );

  // World Boss 2: Emberforged Titan — Obsidian volcanic colossus crowned in molten brass & magma fissures
  m.set(
    'wb_ember_titan',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Volcanic obsidian greaves
        px(ctx, 7, 22, '#292524', 7, 8);
        px(ctx, 18, 22, '#292524', 7, 8);
        px(ctx, 9, 24, '#f97316', 2, 4);
        px(ctx, 21, 24, '#f97316', 2, 4);
        // Colossal furnace chest & lava core
        px(ctx, 5, 10, '#1c1917', 22, 13);
        px(ctx, 7, 11, '#44403c', 18, 10);
        px(ctx, 11, 13, '#ea580c', 10, 6);
        px(ctx, 13, 14, '#fde047', 6, 4);
        px(ctx, 15, 15, '#ffffff', 2, 2);
        // Magma pauldrons & burning gauntlets
        px(ctx, 1, 9, '#9a3412', 6, 6);
        px(ctx, 25, 9, '#9a3412', 6, 6);
        px(ctx, 2, 15, '#292524', 4, 9);
        px(ctx, 26, 15, '#292524', 4, 9);
        px(ctx, 2, 21, '#fb923c', 4, 3);
        px(ctx, 26, 21, '#fb923c', 4, 3);
        // Crowned magma helm
        px(ctx, 10, 3, '#292524', 12, 8);
        px(ctx, 9, 1, '#f97316', 3, 4);
        px(ctx, 15, 1, '#fde047', 2, 4);
        px(ctx, 20, 1, '#f97316', 3, 4);
        px(ctx, 12, 6, '#fde047', 3, 2);
        px(ctx, 17, 6, '#fde047', 3, 2);
      }),
      INK
    )
  );

  // World Boss 3: Colossus of the Dunes — Gilded pharaoh sand-guardian with solar disk crown & turquoise runes
  m.set(
    'wb_dune_colossus',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sandstone pillar legs
        px(ctx, 8, 22, '#b45309', 6, 8);
        px(ctx, 18, 22, '#b45309', 6, 8);
        px(ctx, 9, 22, '#f59e0b', 4, 6);
        px(ctx, 19, 22, '#f59e0b', 4, 6);
        // Broad golden sandstone torso with turquoise scarab core
        px(ctx, 6, 10, '#92400e', 20, 13);
        px(ctx, 8, 11, '#d97706', 16, 10);
        px(ctx, 9, 11, '#facc15', 14, 3);
        px(ctx, 13, 14, '#0d9488', 6, 6);
        px(ctx, 14, 15, '#5eead4', 4, 4);
        // Winged solar pauldrons & sandstone fists
        px(ctx, 2, 10, '#facc15', 5, 5);
        px(ctx, 25, 10, '#facc15', 5, 5);
        px(ctx, 2, 15, '#b45309', 4, 8);
        px(ctx, 26, 15, '#b45309', 4, 8);
        // Radiant sun-disk crest & nemes headdress
        px(ctx, 13, 1, '#fef08a', 6, 4);
        px(ctx, 9, 4, '#f59e0b', 14, 7);
        px(ctx, 11, 5, '#0f766e', 10, 2);
        px(ctx, 12, 8, '#fef08a', 3, 2);
        px(ctx, 17, 8, '#fef08a', 3, 2);
      }),
      INK
    )
  );

  // World Boss 4: Glacier Leviathan — Winged crystalline frostcrown apex wyrm radiating aurora ice!
  m.set(
    'wb_glacier_leviathan',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Massive crystalline frost wings
        px(ctx, 1, 7, '#0284c7', 8, 13);
        px(ctx, 2, 8, '#7dd3fc', 5, 9);
        px(ctx, 23, 7, '#0284c7', 8, 13);
        px(ctx, 25, 8, '#7dd3fc', 5, 9);
        // Coiled serpent wyrm body & glacial tail
        px(ctx, 10, 22, '#0369a1', 12, 7);
        px(ctx, 12, 24, '#38bdf8', 8, 4);
        px(ctx, 8, 12, '#0c4a6e', 16, 11);
        px(ctx, 10, 13, '#38bdf8', 12, 9);
        px(ctx, 13, 15, '#e0f2fe', 6, 5);
        // Crowned dragon wyrm head & glacier horns
        px(ctx, 9, 2, '#bae6fd', 3, 5);
        px(ctx, 20, 2, '#bae6fd', 3, 5);
        px(ctx, 14, 1, '#ffffff', 4, 4);
        px(ctx, 10, 5, '#0284c7', 12, 8);
        px(ctx, 11, 6, '#7dd3fc', 10, 5);
        px(ctx, 12, 8, '#fef08a', 3, 2);
        px(ctx, 17, 8, '#fef08a', 3, 2);
      }),
      INK
    )
  );

  // Obsidian Caldera: Magma Hound — Blazing volcanic wolfhound with glowing lava spine
  m.set(
    'caldera_magma_hound',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 6, 21, '#292524', 4, 8);
        px(ctx, 12, 22, '#1c1917', 3, 7);
        px(ctx, 20, 21, '#292524', 4, 8);
        px(ctx, 7, 14, '#3f2e2b', 17, 9);
        px(ctx, 9, 13, '#57362e', 13, 6);
        // Glowing lava crest along back & blazing tail
        px(ctx, 9, 11, '#f97316', 11, 3);
        px(ctx, 11, 10, '#fde047', 6, 2);
        px(ctx, 3, 11, '#ea580c', 5, 4);
        px(ctx, 2, 9, '#fef08a', 3, 3);
        // Snarling obsidian hound head
        px(ctx, 20, 10, '#292524', 9, 8);
        px(ctx, 22, 7, '#ea580c', 2, 4);
        px(ctx, 26, 7, '#ea580c', 2, 4);
        px(ctx, 25, 12, '#fef08a', 2, 2);
        px(ctx, 26, 15, '#ef4444', 4, 2);
      }),
      INK
    )
  );

  // Obsidian Caldera: Ash Sentinel — Basalt-armored knight wielding glowing magma claymore
  m.set(
    'caldera_ash_sentinel',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 22, '#27272a', 4, 8);
        px(ctx, 17, 22, '#27272a', 4, 8);
        px(ctx, 9, 13, '#18181b', 14, 10);
        px(ctx, 11, 14, '#3f3f46', 10, 7);
        // Molten chest fissure
        px(ctx, 14, 15, '#ef4444', 4, 5);
        px(ctx, 15, 16, '#fde047', 2, 3);
        // Spiked obsidian helm & glowing visor
        px(ctx, 10, 4, '#27272a', 12, 9);
        px(ctx, 9, 2, '#f97316', 2, 4);
        px(ctx, 21, 2, '#f97316', 2, 4);
        px(ctx, 12, 8, '#fde047', 8, 2);
        // Volcanic magma greatsword
        px(ctx, 24, 3, '#ef4444', 3, 17);
        px(ctx, 25, 4, '#fef08a', 1, 14);
        px(ctx, 22, 19, '#f59e0b', 7, 2);
      }),
      INK
    )
  );

  // Obsidian Caldera: Pyro Acolyte — Hooded flame cultist channeling floating ember orb
  m.set(
    'caldera_pyro_acolyte',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 13, '#450a0a', 14, 15);
        px(ctx, 11, 14, '#7f1d1d', 10, 12);
        px(ctx, 14, 15, '#f59e0b', 4, 11);
        // Pointed crimson cult hood
        px(ctx, 12, 3, '#7f1d1d', 8, 4);
        px(ctx, 9, 6, '#450a0a', 14, 7);
        px(ctx, 11, 8, INK, 10, 5);
        px(ctx, 13, 10, '#fde047', 2, 2);
        px(ctx, 17, 10, '#fde047', 2, 2);
        // Floating magma spell orb & charred staff
        px(ctx, 24, 11, '#78350f', 2, 16);
        px(ctx, 22, 6, '#f97316', 6, 6);
        px(ctx, 23, 7, '#fef08a', 4, 4);
      }),
      INK
    )
  );

  // Obsidian Caldera: Infernal Behemoth — Towering magma-veined volcanic colossus boss
  m.set(
    'caldera_infernal_behemoth',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Massive basalt legs & wide fists
        px(ctx, 8, 22, '#27272a', 6, 8);
        px(ctx, 18, 22, '#27272a', 6, 8);
        px(ctx, 3, 12, '#3f3f46', 6, 12);
        px(ctx, 23, 12, '#3f3f46', 6, 12);
        px(ctx, 4, 20, '#f97316', 4, 4);
        px(ctx, 24, 20, '#f97316', 4, 4);
        // Hulking magma-cracked torso
        px(ctx, 7, 8, '#18181b', 18, 15);
        px(ctx, 9, 10, '#27272a', 14, 11);
        px(ctx, 12, 11, '#ef4444', 8, 8);
        px(ctx, 14, 13, '#fde047', 4, 4);
        // Crowned magma horns & blazing eyes
        px(ctx, 7, 2, '#ea580c', 4, 6);
        px(ctx, 21, 2, '#ea580c', 4, 6);
        px(ctx, 11, 5, '#27272a', 10, 6);
        px(ctx, 13, 7, '#fef08a', 2, 2);
        px(ctx, 17, 7, '#fef08a', 2, 2);
      }),
      INK
    )
  );

  // World Boss 5: Ignis, Caldera Sovereign — Winged crimson-gold molten dragonlord!
  m.set(
    'wb_caldera_wyrm',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Blazing volcanic dragon wings
        px(ctx, 1, 6, '#991b1b', 9, 14);
        px(ctx, 2, 8, '#f97316', 6, 9);
        px(ctx, 22, 6, '#991b1b', 9, 14);
        px(ctx, 24, 8, '#f97316', 6, 9);
        // Coiled obsidian-crimson wyrm body & molten core
        px(ctx, 9, 21, '#7f1d1d', 14, 8);
        px(ctx, 11, 23, '#f59e0b', 10, 4);
        px(ctx, 8, 11, '#450a0a', 16, 11);
        px(ctx, 10, 12, '#dc2626', 12, 9);
        px(ctx, 13, 14, '#fef08a', 6, 5);
        // Crowned golden horns & sovereign dragon head
        px(ctx, 8, 1, '#facc15', 3, 6);
        px(ctx, 21, 1, '#facc15', 3, 6);
        px(ctx, 14, 1, '#fb923c', 4, 4);
        px(ctx, 10, 5, '#991b1b', 12, 8);
        px(ctx, 11, 6, '#ef4444', 10, 5);
        px(ctx, 12, 8, '#fef08a', 3, 2);
        px(ctx, 17, 8, '#fef08a', 3, 2);
      }),
      INK
    )
  );

  // Skeleton Swordsman (Meadows): Sculpted bleached skeleton with steel broadsword & cracked oak buckler
  m.set(
    'skeleton_sword',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Tapered bone legs & worn boots
        px(ctx, 11, 22, '#e5dccb', 3, 6);
        px(ctx, 11, 22, '#f6efe2', 1, 5);
        px(ctx, 18, 22, '#d1c5b0', 3, 6);
        px(ctx, 18, 22, '#e5dccb', 1, 5);
        px(ctx, 10, 27, OAK_WOOD.dark, 4, 3);
        px(ctx, 10, 27, OAK_WOOD.mid, 2, 1);
        px(ctx, 18, 27, OAK_WOOD.deep, 4, 3);
        px(ctx, 18, 27, OAK_WOOD.dark, 2, 1);
        // Spine & shaded ivory ribcage with leather belt
        px(ctx, 15, 13, '#d1c5b0', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 11, ry, '#e5dccb', 10, 2);
          px(ctx, 11, ry, '#f6efe2', 6, 1);
          px(ctx, 19, ry, '#bcae99', 2, 2);
        }
        px(ctx, 11, 21, OAK_WOOD.dark, 10, 2);
        px(ctx, 15, 21, WARM_BRASS.lit, 2, 2);
        // Left arm with cracked oak round buckler
        px(ctx, 8, 15, '#d1c5b0', 3, 5);
        fillPixelEllipse(ctx, 6, 19, 4, 5, OAK_WOOD.dark);
        fillPixelEllipse(ctx, 6, 19, 3, 4, OAK_WOOD.mid);
        px(ctx, 4, 16, OAK_WOOD.hi, 3, 2);
        px(ctx, 5, 18, FORGED_STEEL.lit, 2, 2);
        px(ctx, 7, 17, OAK_WOOD.deep, 1, 5); // weathered crack
        // Right bone arm hoisting a beveled forged-steel broadsword
        px(ctx, 21, 15, '#d1c5b0', 3, 5);
        px(ctx, 25, 6, FORGED_STEEL.mid, 3, 13);
        px(ctx, 25, 6, FORGED_STEEL.hi, 1, 11);
        px(ctx, 26, 6, FORGED_STEEL.lit, 1, 12);
        px(ctx, 27, 8, FORGED_STEEL.dark, 1, 11);
        px(ctx, 23, 18, WARM_BRASS.mid, 6, 2);
        px(ctx, 23, 18, WARM_BRASS.hi, 3, 1);
        px(ctx, 25, 20, OAK_WOOD.dark, 2, 3);
        // Sculpted skull with top-left sunlit crown & recessed ember eye sockets
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#e5dccb');
        fillPixelEllipse(ctx, 15, 7, 4, 3, '#f6efe2');
        px(ctx, 13, 4, '#fffaf0', 5, 2);
        px(ctx, 19, 6, '#bcae99', 3, 5);
        px(ctx, 12, 8, INK, 3, 2);
        px(ctx, 17, 8, INK, 3, 2);
        px(ctx, 13, 8, '#ff8a4c', 1, 1);
        px(ctx, 18, 8, '#ff8a4c', 1, 1);
        px(ctx, 15, 10, '#8f8270', 2, 1); // nasal bridge
        px(ctx, 13, 12, '#cfc3ae', 6, 2);
        px(ctx, 14, 12, '#8f8270', 1, 2);
        px(ctx, 17, 12, '#8f8270', 1, 2);
      }),
      INK
    )
  );
  m.set(
    'skeleton_sword_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 22, '#e5dccb', 3, 6);
        px(ctx, 9, 22, '#f6efe2', 1, 5);
        px(ctx, 19, 22, '#d1c5b0', 3, 6);
        px(ctx, 8, 27, OAK_WOOD.dark, 4, 3);
        px(ctx, 19, 27, OAK_WOOD.deep, 4, 3);
        px(ctx, 14, 13, '#d1c5b0', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 10, ry, '#e5dccb', 10, 2);
          px(ctx, 10, ry, '#f6efe2', 5, 1);
        }
        fillPixelEllipse(ctx, 6, 18, 4, 5, OAK_WOOD.dark);
        fillPixelEllipse(ctx, 6, 18, 3, 4, OAK_WOOD.mid);
        px(ctx, 5, 17, FORGED_STEEL.lit, 2, 2);
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#e5dccb');
        fillPixelEllipse(ctx, 15, 7, 4, 3, '#f6efe2');
        px(ctx, 12, 8, INK, 3, 2);
        px(ctx, 17, 8, INK, 3, 2);
        px(ctx, 13, 8, '#ff7847', 2, 1);
        px(ctx, 18, 8, '#ff7847', 2, 1);
        px(ctx, 13, 12, '#cfc3ae', 6, 2);
        // Forward horizontal forged-steel slash
        px(ctx, 20, 16, '#e5dccb', 4, 3);
        px(ctx, 22, 13, WARM_BRASS.lit, 2, 8);
        px(ctx, 24, 15, FORGED_STEEL.hi, 7, 2);
        px(ctx, 24, 17, FORGED_STEEL.dark, 7, 1);
      }),
      INK
    )
  );

  // Goblin Footman (Meadows Melee): Spiked iron cap, round shield & heavy notched cleaver
  m.set(
    'goblin_melee',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 11, 23, '#52803a', 3, 4);
        px(ctx, 11, 23, '#72a352', 1, 3);
        px(ctx, 18, 23, '#41692d', 3, 4);
        px(ctx, 10, 27, OAK_WOOD.dark, 4, 3);
        px(ctx, 10, 27, OAK_WOOD.mid, 2, 1);
        px(ctx, 18, 27, OAK_WOOD.deep, 4, 3);
        // Studded leather jerkin
        px(ctx, 10, 15, OAK_WOOD.dark, 12, 9);
        px(ctx, 11, 15, OAK_WOOD.mid, 8, 6);
        px(ctx, 11, 15, OAK_WOOD.lit, 4, 2);
        px(ctx, 19, 16, OAK_WOOD.deep, 3, 7);
        px(ctx, 10, 20, OAK_WOOD.deep, 12, 2);
        px(ctx, 15, 20, WARM_BRASS.lit, 2, 2);
        // Round spiked iron shield on left
        fillPixelEllipse(ctx, 7, 19, 4, 5, FORGED_STEEL.dark);
        fillPixelEllipse(ctx, 7, 19, 3, 4, FORGED_STEEL.mid);
        px(ctx, 5, 16, FORGED_STEEL.hi, 3, 2);
        px(ctx, 6, 18, FORGED_STEEL.hi, 2, 2);
        // Wide notched iron cleaver on right
        px(ctx, 22, 16, '#5c9140', 3, 5);
        px(ctx, 25, 9, FORGED_STEEL.mid, 4, 10);
        px(ctx, 25, 9, FORGED_STEEL.hi, 1, 9);
        px(ctx, 28, 12, FORGED_STEEL.deep, 1, 2); // blade notch
        px(ctx, 24, 18, OAK_WOOD.mid, 4, 2);
        // Pointed ears + spiked iron cap
        px(ctx, 5, 10, '#52803a', 5, 3);
        px(ctx, 6, 10, '#72a352', 3, 1);
        px(ctx, 22, 10, '#41692d', 5, 3);
        fillPixelEllipse(ctx, 16, 11, 6, 5, '#5c9140');
        fillPixelEllipse(ctx, 14, 10, 4, 3, '#7cb359');
        px(ctx, 19, 9, '#41692d', 3, 5);
        px(ctx, 10, 5, FORGED_STEEL.dark, 12, 4);
        px(ctx, 11, 5, FORGED_STEEL.lit, 7, 2);
        px(ctx, 11, 5, FORGED_STEEL.hi, 4, 1);
        px(ctx, 15, 2, FORGED_STEEL.hi, 2, 4); // helmet spike
        // Clean dark-rimmed goblin eyes (1x2 amber iris + ink brow)
        px(ctx, 12, 10, INK, 3, 1);
        px(ctx, 17, 10, INK, 3, 1);
        px(ctx, 12, 11, INK, 2, 2);
        px(ctx, 18, 11, INK, 2, 2);
        px(ctx, 13, 11, '#f2c744', 1, 2);
        px(ctx, 18, 11, '#f2c744', 1, 2);
      }),
      INK
    )
  );
  m.set(
    'goblin_melee_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 23, '#52803a', 3, 4);
        px(ctx, 19, 23, '#41692d', 3, 4);
        px(ctx, 9, 27, OAK_WOOD.dark, 4, 3);
        px(ctx, 19, 27, OAK_WOOD.deep, 4, 3);
        px(ctx, 10, 15, OAK_WOOD.mid, 12, 9);
        px(ctx, 11, 15, OAK_WOOD.lit, 5, 3);
        fillPixelEllipse(ctx, 7, 18, 4, 5, FORGED_STEEL.mid);
        px(ctx, 5, 16, FORGED_STEEL.hi, 2, 2);
        px(ctx, 5, 10, '#52803a', 5, 3);
        fillPixelEllipse(ctx, 16, 11, 6, 5, '#5c9140');
        fillPixelEllipse(ctx, 14, 10, 4, 3, '#7cb359');
        px(ctx, 10, 5, FORGED_STEEL.dark, 12, 4);
        px(ctx, 11, 5, FORGED_STEEL.lit, 7, 2);
        px(ctx, 15, 2, FORGED_STEEL.hi, 2, 4);
        px(ctx, 12, 11, INK, 2, 2);
        px(ctx, 18, 11, INK, 2, 2);
        px(ctx, 13, 11, '#ff684a', 1, 2);
        px(ctx, 18, 11, '#ff684a', 1, 2);
        // Lunging forward cleaver chop
        px(ctx, 21, 15, '#5c9140', 4, 3);
        px(ctx, 24, 13, FORGED_STEEL.hi, 7, 3);
        px(ctx, 24, 16, FORGED_STEEL.dark, 7, 2);
      }),
      INK
    )
  );

  // Briar Brute (Meadows Heavy Melee): Broad mossy woodland troll wielding a spiked oak club
  m.set(
    'briar_brute',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Thick mossy legs
        px(ctx, 8, 22, MOSS_GREEN.dark, 6, 8);
        px(ctx, 8, 22, MOSS_GREEN.mid, 3, 5);
        px(ctx, 18, 22, MOSS_GREEN.deep, 6, 8);
        px(ctx, 18, 22, MOSS_GREEN.dark, 3, 5);
        px(ctx, 7, 27, MOSS_GREEN.deep, 7, 3);
        px(ctx, 18, 27, MOSS_GREEN.deep, 7, 3);
        // Hulking bark-and-moss torso with top-left sunlit shoulder moss
        fillPixelEllipse(ctx, 16, 17, 9, 8, MOSS_GREEN.dark);
        fillPixelEllipse(ctx, 15, 15, 7, 5, MOSS_GREEN.mid);
        px(ctx, 9, 10, MOSS_GREEN.lit, 12, 3);
        px(ctx, 10, 10, MOSS_GREEN.hi, 6, 2);
        px(ctx, 10, 21, OAK_WOOD.dark, 12, 3); // twisted vine belt
        px(ctx, 11, 21, OAK_WOOD.mid, 7, 1);
        // Heavy head with furrowed brow, compact amber eyes & ivory tusks
        fillPixelEllipse(ctx, 16, 9, 6, 5, MOSS_GREEN.mid);
        fillPixelEllipse(ctx, 14, 7, 4, 2, MOSS_GREEN.lit);
        px(ctx, 11, 7, MOSS_GREEN.deep, 10, 1); // heavy brow ridge
        px(ctx, 12, 8, INK, 2, 2);
        px(ctx, 18, 8, INK, 2, 2);
        px(ctx, 13, 8, '#f5c242', 1, 2);
        px(ctx, 18, 8, '#f5c242', 1, 2);
        px(ctx, 12, 12, '#f5eedc', 2, 2);
        px(ctx, 18, 12, '#e5dccb', 2, 2);
        // Massive thorny oak warclub
        px(ctx, 23, 14, MOSS_GREEN.dark, 4, 7);
        px(ctx, 25, 4, OAK_WOOD.dark, 5, 16);
        px(ctx, 25, 4, OAK_WOOD.lit, 2, 14);
        px(ctx, 29, 6, OAK_WOOD.deep, 1, 13);
        px(ctx, 24, 6, FORGED_STEEL.hi, 2, 2); // iron thorn spikes
        px(ctx, 29, 9, FORGED_STEEL.lit, 2, 2);
      }),
      INK
    )
  );

  // Ashen Orc Marauder (Ruins Melee): Crimson-plated tusked orc warrior with crescent battleaxe
  m.set(
    'orc_marauder',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 22, OAK_WOOD.deep, 5, 8);
        px(ctx, 10, 22, OAK_WOOD.dark, 2, 5);
        px(ctx, 17, 22, OAK_WOOD.deep, 5, 8);
        px(ctx, 9, 27, '#291c16', 6, 3);
        px(ctx, 17, 27, '#291c16', 6, 3);
        // Iron & crimson warplate torso
        px(ctx, 8, 13, '#6e2323', 16, 10);
        px(ctx, 9, 13, '#9e3535', 11, 6);
        px(ctx, 10, 14, '#c4524a', 5, 2);
        px(ctx, 6, 12, FORGED_STEEL.dark, 5, 4); // spiked steel pauldrons
        px(ctx, 6, 12, FORGED_STEEL.lit, 3, 2);
        px(ctx, 21, 12, FORGED_STEEL.dark, 5, 4);
        px(ctx, 21, 12, FORGED_STEEL.mid, 3, 2);
        px(ctx, 8, 20, OAK_WOOD.deep, 16, 2);
        px(ctx, 14, 20, WARM_BRASS.lit, 4, 2);
        // Tusked dark-green orc head
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#476e38');
        fillPixelEllipse(ctx, 14, 7, 4, 3, '#64944e');
        px(ctx, 12, 8, INK, 2, 2);
        px(ctx, 18, 8, INK, 2, 2);
        px(ctx, 13, 8, '#f05248', 1, 2);
        px(ctx, 18, 8, '#f05248', 1, 2);
        px(ctx, 12, 11, '#f6efe2', 2, 2); // upturned tusks
        px(ctx, 18, 11, '#e5dccb', 2, 2);
        // Crescent war battleaxe held upright
        px(ctx, 24, 6, OAK_WOOD.dark, 2, 18);
        px(ctx, 24, 6, OAK_WOOD.mid, 1, 16);
        px(ctx, 26, 6, FORGED_STEEL.mid, 5, 8);
        px(ctx, 29, 7, FORGED_STEEL.hi, 2, 6);
        px(ctx, 26, 8, FORGED_STEEL.dark, 2, 4);
      }),
      INK
    )
  );
  m.set(
    'orc_marauder_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 22, OAK_WOOD.deep, 5, 8);
        px(ctx, 18, 22, OAK_WOOD.deep, 5, 8);
        px(ctx, 8, 13, '#8f2d2d', 15, 10);
        px(ctx, 9, 13, '#bd4842', 7, 4);
        px(ctx, 6, 12, FORGED_STEEL.mid, 5, 4);
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#476e38');
        fillPixelEllipse(ctx, 14, 7, 4, 3, '#64944e');
        px(ctx, 13, 8, INK, 2, 2);
        px(ctx, 19, 8, INK, 2, 2);
        px(ctx, 14, 8, '#ff5947', 1, 2);
        px(ctx, 19, 8, '#ff5947', 1, 2);
        px(ctx, 13, 11, '#f6efe2', 2, 2);
        px(ctx, 19, 11, '#e5dccb', 2, 2);
        // Sweeping battleaxe cleave forward
        px(ctx, 21, 15, OAK_WOOD.mid, 6, 2);
        px(ctx, 25, 10, FORGED_STEEL.mid, 6, 10);
        px(ctx, 29, 11, FORGED_STEEL.hi, 2, 8);
      }),
      INK
    )
  );

  // Crypt Dreadblade (Ruins Heavy Melee): Horned obsidian undead knight with glowing violet greatsword
  m.set(
    'dread_knight',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 14, '#241830', 14, 14);
        px(ctx, 10, 22, DARK_SLATE_STONE.dark, 4, 8);
        px(ctx, 10, 22, DARK_SLATE_STONE.mid, 2, 6);
        px(ctx, 18, 22, DARK_SLATE_STONE.deep, 4, 8);
        // Runic dark steel chestplate
        px(ctx, 9, 13, DARK_SLATE_STONE.deep, 14, 10);
        px(ctx, 10, 14, DARK_SLATE_STONE.mid, 10, 6);
        px(ctx, 10, 14, FORGED_STEEL.lit, 5, 2);
        px(ctx, 14, 15, '#c084fc', 4, 4); // cursed chest sigil
        px(ctx, 15, 16, '#f3e8ff', 2, 2);
        px(ctx, 7, 12, FORGED_STEEL.dark, 4, 4);
        px(ctx, 7, 12, FORGED_STEEL.lit, 2, 2);
        px(ctx, 21, 12, FORGED_STEEL.dark, 4, 4);
        // Horned obsidian helm + violet visor glow
        px(ctx, 8, 2, FORGED_STEEL.lit, 3, 5);
        px(ctx, 8, 2, FORGED_STEEL.hi, 1, 3);
        px(ctx, 21, 2, FORGED_STEEL.mid, 3, 5);
        px(ctx, 10, 4, DARK_SLATE_STONE.dark, 12, 9);
        px(ctx, 11, 5, FORGED_STEEL.mid, 7, 3);
        px(ctx, 11, 8, INK, 10, 2);
        px(ctx, 12, 8, '#d8b4fe', 2, 1);
        px(ctx, 18, 8, '#d8b4fe', 2, 1);
        // Tall cursed rune greatsword
        px(ctx, 26, 2, '#9333ea', 3, 18);
        px(ctx, 27, 3, '#f3e8ff', 1, 16);
        px(ctx, 23, 19, FORGED_STEEL.lit, 8, 2);
      }),
      INK
    )
  );

  // Sunblade Marauder (Sunscorched Dunes Melee): Desert duelist with crimson turban & golden scimitar
  m.set(
    'desert_raider',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 11, 22, '#a16207', 4, 7);
        px(ctx, 17, 22, '#854d0e', 4, 7);
        px(ctx, 10, 28, OAK_WOOD.dark, 5, 2);
        px(ctx, 17, 28, OAK_WOOD.deep, 5, 2);
        px(ctx, 9, 13, '#b45309', 14, 10);
        px(ctx, 10, 14, '#e69b28', 10, 5);
        px(ctx, 9, 19, '#991b1b', 14, 3);
        px(ctx, 14, 19, WARM_BRASS.hi, 4, 3);
        fillPixelEllipse(ctx, 16, 7, 7, 5, '#c22929');
        px(ctx, 11, 4, '#f06a5b', 8, 2);
        px(ctx, 15, 5, WARM_BRASS.hi, 2, 2);
        px(ctx, 11, 9, '#d9a473', 10, 4);
        px(ctx, 13, 10, INK, 1, 2);
        px(ctx, 18, 10, INK, 1, 2);
        px(ctx, 10, 12, '#7c2d12', 12, 2);
        px(ctx, 23, 15, '#d9a473', 3, 5);
        px(ctx, 25, 6, WARM_BRASS.hi, 3, 11);
        px(ctx, 27, 4, '#fff9e6', 3, 7);
        px(ctx, 24, 17, WARM_BRASS.mid, 5, 2);
      }),
      INK
    )
  );

  // Frostfang Berserker (Frostpeak Summit Melee): Fur-mantled ice barbarian dual-wielding twin frost axes
  m.set(
    'frost_berserker',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 22, DARK_SLATE_STONE.dark, 4, 7);
        px(ctx, 18, 22, DARK_SLATE_STONE.deep, 4, 7);
        px(ctx, 9, 27, FORGED_STEEL.dark, 5, 3);
        px(ctx, 18, 27, FORGED_STEEL.deep, 5, 3);
        px(ctx, 8, 12, '#cbd5e1', 16, 4);
        px(ctx, 9, 12, '#f8fafc', 11, 2);
        px(ctx, 10, 15, '#1e3a5f', 12, 8);
        px(ctx, 11, 16, '#38bdf8', 10, 2);
        px(ctx, 10, 20, OAK_WOOD.dark, 12, 2);
        px(ctx, 8, 3, '#e2e8f0', 3, 4);
        px(ctx, 21, 3, '#cbd5e1', 3, 4);
        px(ctx, 11, 4, FORGED_STEEL.dark, 10, 5);
        px(ctx, 11, 4, FORGED_STEEL.lit, 6, 2);
        px(ctx, 11, 8, '#e2b89b', 10, 4);
        px(ctx, 13, 9, INK, 1, 2);
        px(ctx, 18, 9, INK, 1, 2);
        px(ctx, 11, 11, '#94a3b8', 10, 3);
        px(ctx, 4, 10, OAK_WOOD.dark, 2, 12);
        px(ctx, 1, 9, '#7dd3fc', 4, 6);
        px(ctx, 1, 10, '#ffffff', 1, 4);
        px(ctx, 26, 10, OAK_WOOD.dark, 2, 12);
        px(ctx, 27, 9, '#7dd3fc', 4, 6);
        px(ctx, 30, 10, '#ffffff', 1, 4);
      }),
      INK
    )
  );

  // Starfall Landing — Sand Crab (sculpted coral beach crab with curved pincers, grounded legs & delicate eye stalks)
  m.set(
    'sand_crab',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Articulated grounded legs angled down onto the sand (y=21..28)
        px(ctx, 5, 22, '#c44b29', 3, 2);
        px(ctx, 4, 24, '#9c361a', 2, 4);
        px(ctx, 8, 24, '#c44b29', 2, 4);
        px(ctx, 11, 25, '#9c361a', 2, 3);
        px(ctx, 24, 22, '#a33b1d', 3, 2);
        px(ctx, 26, 24, '#7d2a13', 2, 4);
        px(ctx, 22, 24, '#a33b1d', 2, 4);
        px(ctx, 19, 25, '#7d2a13', 2, 3);
        // Sculpted domed coral carapace with top-left sunlight & warm shaded belly rim
        fillPixelEllipse(ctx, 16, 20, 9, 5, '#cf4d29');
        fillPixelEllipse(ctx, 15, 19, 7, 4, '#e6673c');
        px(ctx, 10, 16, '#f79563', 9, 2);
        px(ctx, 11, 16, '#ffc099', 5, 1);
        px(ctx, 19, 20, '#9c361a', 5, 3); // warm bottom-right carapace shade
        px(ctx, 10, 23, '#f0cca0', 12, 2); // sandy underside rim
        px(ctx, 18, 23, '#cfa374', 4, 2);
        // Sculpted curved snipping pincers left & right
        px(ctx, 4, 16, '#c44b29', 4, 4);
        fillPixelEllipse(ctx, 5, 13, 3, 3, '#e6673c');
        px(ctx, 3, 11, '#f79563', 3, 2);
        px(ctx, 5, 10, INK, 1, 2); // crisp claw notch
        px(ctx, 24, 16, '#a33b1d', 4, 4);
        fillPixelEllipse(ctx, 27, 13, 3, 3, '#cf4d29');
        px(ctx, 26, 11, '#e6673c', 2, 2);
        px(ctx, 27, 10, INK, 1, 2);
        // Delicate coral eye stalks + compact warm-ink eyes (no giant staring black blocks!)
        px(ctx, 12, 13, '#cf4d29', 2, 3);
        px(ctx, 18, 13, '#b54020', 2, 3);
        px(ctx, 11, 11, '#e6673c', 3, 2);
        px(ctx, 18, 11, '#cf4d29', 3, 2);
        px(ctx, 12, 11, INK, 2, 2);
        px(ctx, 18, 11, INK, 2, 2);
        px(ctx, 12, 11, '#fff3db', 1, 1);
        px(ctx, 18, 11, '#fff3db', 1, 1);
      }),
      INK
    )
  );

  // Starfall Harbor Mini-Boss — King Pinch (heavy armored crimson crab wearing a burnished brass crown)
  m.set(
    'king_crab',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heavy armored walking legs planted firmly on the beach
        px(ctx, 3, 21, '#852222', 4, 3);
        px(ctx, 2, 24, '#5e1414', 3, 5);
        px(ctx, 7, 24, '#9c2828', 3, 5);
        px(ctx, 11, 26, '#7a1c1c', 2, 3);
        px(ctx, 25, 21, '#731b1b', 4, 3);
        px(ctx, 27, 24, '#521010', 3, 5);
        px(ctx, 22, 24, '#852222', 3, 5);
        px(ctx, 19, 26, '#631515', 2, 3);
        // Broad domed royal crimson carapace + ridged cream underbelly
        fillPixelEllipse(ctx, 16, 19, 11, 6, '#9c2424');
        fillPixelEllipse(ctx, 15, 18, 9, 5, '#c93434');
        px(ctx, 9, 14, '#e6554e', 11, 2);
        px(ctx, 10, 14, '#ff9482', 6, 1);
        px(ctx, 21, 18, '#731b1b', 5, 5);
        px(ctx, 8, 23, '#f2d99b', 16, 3);
        px(ctx, 10, 24, WARM_BRASS.mid, 12, 1);
        // Massive serrated crusher pincers raised high
        px(ctx, 2, 13, '#8f2222', 5, 5);
        fillPixelEllipse(ctx, 4, 10, 4, 4, '#c93434');
        px(ctx, 2, 8, '#f07167', 3, 2);
        px(ctx, 4, 6, INK, 1, 3); // pincer notch
        px(ctx, 25, 13, '#731b1b', 5, 5);
        fillPixelEllipse(ctx, 28, 10, 4, 4, '#ad2929');
        px(ctx, 27, 8, '#e6554e', 2, 2);
        px(ctx, 27, 6, INK, 1, 3);
        // Fierce sculpted brow + compact amber-gold eyes (no oversized 4x3 black boxes)
        px(ctx, 10, 16, '#5e1414', 12, 1);
        px(ctx, 11, 17, INK, 3, 2);
        px(ctx, 18, 17, INK, 3, 2);
        px(ctx, 12, 17, WARM_BRASS.hi, 2, 2);
        px(ctx, 18, 17, WARM_BRASS.hi, 2, 2);
        px(ctx, 12, 17, '#fff9db', 1, 1);
        px(ctx, 18, 17, '#fff9db', 1, 1);
        // Burnished brass jeweled crown perched proudly atop the carapace
        px(ctx, 11, 9, WARM_BRASS.dark, 10, 4);
        px(ctx, 11, 6, WARM_BRASS.lit, 2, 4);
        px(ctx, 15, 5, WARM_BRASS.hi, 2, 5);
        px(ctx, 19, 6, WARM_BRASS.mid, 2, 4);
        px(ctx, 12, 10, WARM_BRASS.hi, 8, 2);
        px(ctx, 15, 10, '#4bb8e8', 2, 2); // sapphire center gem
        px(ctx, 12, 10, '#e64949', 1, 1); // ruby gem
        px(ctx, 19, 10, '#e64949', 1, 1);
      }),
      INK
    )
  );

  // Starfall Ruin Glade — Starfall Beetle (sculpted iridescent bronze-emerald carapace beetle)
  m.set(
    'beetle',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Six planted dark-bronze legs resting solidly on the ground (y=21..28)
        px(ctx, 6, 20, OAK_WOOD.deep, 3, 2);
        px(ctx, 4, 22, OAK_WOOD.dark, 2, 5);
        px(ctx, 8, 24, OAK_WOOD.deep, 2, 4);
        px(ctx, 12, 25, OAK_WOOD.dark, 2, 3);
        px(ctx, 23, 20, OAK_WOOD.deep, 3, 2);
        px(ctx, 26, 22, OAK_WOOD.dark, 2, 5);
        px(ctx, 22, 24, OAK_WOOD.deep, 2, 4);
        px(ctx, 18, 25, OAK_WOOD.dark, 2, 3);
        // Domed iridescent bronze-amber wing shell with center elytra seam & sunlit sheen
        fillPixelEllipse(ctx, 16, 17, 9, 7, '#7d4418');
        fillPixelEllipse(ctx, 15, 16, 7, 5, '#a86022');
        px(ctx, 10, 12, WARM_BRASS.lit, 6, 3);
        px(ctx, 11, 12, WARM_BRASS.hi, 3, 2); // sunlit carapace gleam
        px(ctx, 16, 11, OAK_WOOD.deep, 1, 12); // elytra center seam
        px(ctx, 18, 15, '#4eb87a', 4, 3); // mossy emerald iridescent glint
        px(ctx, 19, 15, '#8ee0ad', 2, 1);
        // Armored head plate, compact warm eyes & curved mandibles
        fillPixelEllipse(ctx, 16, 23, 6, 3, '#4a2610');
        px(ctx, 12, 22, INK, 2, 2);
        px(ctx, 18, 22, INK, 2, 2);
        px(ctx, 12, 22, WARM_BRASS.hi, 1, 2);
        px(ctx, 18, 22, WARM_BRASS.hi, 1, 2);
        px(ctx, 9, 25, WARM_BRASS.mid, 3, 3);
        px(ctx, 10, 25, WARM_BRASS.lit, 1, 2);
        px(ctx, 20, 25, WARM_BRASS.dark, 3, 3);
        // Twin curled antennae
        px(ctx, 11, 8, OAK_WOOD.mid, 2, 3);
        px(ctx, 9, 7, WARM_BRASS.lit, 2, 2);
        px(ctx, 19, 8, OAK_WOOD.dark, 2, 3);
        px(ctx, 21, 7, WARM_BRASS.mid, 2, 2);
      }),
      INK
    )
  );

  // Starfall Ruin Glade — Moss Wisp (sculpted luminous forest-spirit teardrop with leafy crown & gentle jade eyes)
  m.set(
    'slime_crystal',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Soft sculpted emerald-teal teardrop spirit orb
        fillPixelEllipse(ctx, 16, 14, 8, 7, '#1a7a6e');
        fillPixelEllipse(ctx, 15, 13, 6, 5, '#34b59e');
        fillPixelEllipse(ctx, 14, 12, 4, 3, '#88edd8');
        px(ctx, 13, 10, '#dcfcf4', 3, 2); // sunlit top-left spirit glow
        // Sculpted mossy leaf crown
        px(ctx, 12, 5, MOSS_GREEN.mid, 3, 3);
        px(ctx, 12, 5, MOSS_GREEN.hi, 2, 1);
        px(ctx, 16, 4, MOSS_GREEN.lit, 4, 3);
        px(ctx, 17, 4, MOSS_GREEN.hi, 2, 1);
        // Gentle compact 1x2 deep-jade spirit eyes (soft mint highlight, zero glaring white bug dots!)
        px(ctx, 13, 13, '#0b3833', 2, 2);
        px(ctx, 18, 13, '#0b3833', 2, 2);
        px(ctx, 13, 13, '#bdf7ea', 1, 1);
        px(ctx, 18, 13, '#bdf7ea', 1, 1);
        // Smooth tapered spirit tail & warm firefly motes
        px(ctx, 12, 20, '#1a7a6e', 8, 3);
        px(ctx, 13, 22, '#34b59e', 6, 2);
        px(ctx, 14, 24, '#5ed6be', 4, 2);
        px(ctx, 15, 26, '#88edd8', 2, 2);
        px(ctx, 5, 11, '#f7df79', 2, 2);
        px(ctx, 25, 13, '#9cf0be', 2, 2);
        px(ctx, 7, 21, '#6fe3cb', 2, 2);
      }),
      '#142923'
    )
  );

  // Fractured Belfry PQ — Clockwork Rat (riveted bronze rodent with brass wind-up key & ruby eye)
  m.set(
    'clockwork_rat',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 11, 10, WARM_BRASS.lit, 6, 3);
        px(ctx, 13, 12, WARM_BRASS.dark, 2, 4);
        px(ctx, 12, 11, WARM_BRASS.hi, 3, 1);
        fillPixelEllipse(ctx, 15, 20, 8, 5, WARM_BRASS.dark);
        fillPixelEllipse(ctx, 15, 19, 7, 4, WARM_BRASS.mid);
        px(ctx, 10, 17, WARM_BRASS.lit, 7, 2);
        px(ctx, 12, 18, WARM_BRASS.hi, 2, 1);
        px(ctx, 21, 17, WARM_BRASS.mid, 6, 4);
        px(ctx, 26, 18, OAK_WOOD.dark, 2, 2);
        px(ctx, 22, 15, WARM_BRASS.lit, 3, 3);
        px(ctx, 23, 16, WARM_BRASS.hi, 1, 1);
        px(ctx, 23, 18, INK, 2, 2);
        px(ctx, 24, 18, '#f05248', 1, 2);
        px(ctx, 10, 24, OAK_WOOD.dark, 3, 3);
        px(ctx, 19, 24, OAK_WOOD.deep, 3, 3);
        px(ctx, 5, 18, WARM_BRASS.mid, 3, 2);
        px(ctx, 3, 16, WARM_BRASS.lit, 3, 2);
        px(ctx, 4, 14, WARM_BRASS.hi, 2, 2);
      }),
      INK
    )
  );

  // Fractured Belfry PQ — Belfry Gargoyle (weathered slate stone sentry with folded bat-wings & amber eyes)
  m.set(
    'belfry_gargoyle',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 9, DARK_SLATE_STONE.dark, 7, 9);
        px(ctx, 4, 7, DARK_SLATE_STONE.lit, 5, 4);
        px(ctx, 22, 9, DARK_SLATE_STONE.deep, 7, 9);
        px(ctx, 23, 7, DARK_SLATE_STONE.mid, 5, 4);
        px(ctx, 5, 11, WEATHERED_STONE.hi, 3, 2);
        px(ctx, 24, 11, WEATHERED_STONE.lit, 3, 2);
        px(ctx, 10, 12, DARK_SLATE_STONE.mid, 12, 11);
        px(ctx, 11, 13, WEATHERED_STONE.lit, 7, 5);
        px(ctx, 11, 22, DARK_SLATE_STONE.dark, 4, 5);
        px(ctx, 17, 22, DARK_SLATE_STONE.deep, 4, 5);
        px(ctx, 10, 26, WEATHERED_STONE.hi, 4, 2);
        px(ctx, 18, 26, WEATHERED_STONE.mid, 4, 2);
        px(ctx, 10, 4, WEATHERED_STONE.hi, 2, 4);
        px(ctx, 20, 4, WEATHERED_STONE.lit, 2, 4);
        px(ctx, 11, 6, DARK_SLATE_STONE.mid, 10, 7);
        px(ctx, 12, 7, WEATHERED_STONE.hi, 6, 3);
        px(ctx, 12, 9, INK, 3, 2);
        px(ctx, 17, 9, INK, 3, 2);
        px(ctx, 13, 9, WARM_BRASS.hi, 2, 1);
        px(ctx, 17, 9, WARM_BRASS.hi, 2, 1);
      }),
      INK
    )
  );

  // Fractured Belfry PQ — Brass Automaton Captain (gilded clockwork colossus with cyan core & halberd)
  m.set(
    'brass_automaton',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 21, WARM_BRASS.deep, 5, 8);
        px(ctx, 18, 21, WARM_BRASS.deep, 5, 8);
        px(ctx, 10, 22, WARM_BRASS.mid, 3, 5);
        px(ctx, 19, 22, WARM_BRASS.dark, 3, 5);
        px(ctx, 4, 9, WARM_BRASS.mid, 6, 7);
        px(ctx, 5, 10, WARM_BRASS.hi, 4, 3);
        px(ctx, 22, 9, WARM_BRASS.dark, 6, 7);
        px(ctx, 23, 10, WARM_BRASS.lit, 4, 3);
        px(ctx, 9, 10, WARM_BRASS.dark, 14, 12);
        px(ctx, 11, 11, WARM_BRASS.lit, 10, 8);
        px(ctx, 13, 13, '#1e88c9', 6, 5);
        px(ctx, 14, 14, '#a6e4ff', 4, 3);
        px(ctx, 15, 14, '#ffffff', 2, 2);
        px(ctx, 14, 2, WARM_BRASS.hi, 4, 3);
        px(ctx, 11, 4, WARM_BRASS.dark, 10, 7);
        px(ctx, 12, 5, WARM_BRASS.hi, 7, 2);
        px(ctx, 12, 7, '#38bdf8', 8, 2);
        px(ctx, 14, 7, '#ffffff', 4, 1);
        px(ctx, 27, 2, FORGED_STEEL.mid, 2, 26);
        px(ctx, 25, 3, FORGED_STEEL.hi, 5, 6);
        px(ctx, 26, 4, WARM_BRASS.hi, 3, 3);
      }),
      INK
    )
  );

  // Fractured Belfry PQ — Shadow Lurker (Stage 4 Dark Chamber wraith with piercing spectral eyes)
  m.set(
    'shadow_lurker',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 11, '#221c47', 14, 13);
        px(ctx, 7, 15, '#352e75', 18, 9);
        px(ctx, 8, 24, '#221c47', 4, 4);
        px(ctx, 14, 24, '#352e75', 4, 5);
        px(ctx, 20, 24, '#221c47', 4, 4);
        px(ctx, 4, 14, '#512491', 4, 3);
        px(ctx, 24, 14, '#512491', 4, 3);
        px(ctx, 26, 15, '#b066f0', 2, 2);
        fillPixelEllipse(ctx, 16, 10, 6, 5, '#130e26');
        px(ctx, 12, 6, '#3e3682', 8, 2);
        px(ctx, 12, 9, '#e879f9', 2, 2);
        px(ctx, 18, 9, '#e879f9', 2, 2);
        px(ctx, 13, 9, '#ffffff', 1, 1);
        px(ctx, 18, 9, '#ffffff', 1, 1);
        px(ctx, 6, 8, '#c084fc', 2, 2);
        px(ctx, 25, 9, '#c084fc', 2, 2);
      }),
      INK
    )
  );

  // Fractured Belfry PQ — Belfry Chronomancer (royal-indigo & brass bell-ringer with astrolabe rings)
  m.set(
    'belfry_chronomancer',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 6, 7, WARM_BRASS.lit, 20, 2);
        px(ctx, 5, 9, WARM_BRASS.hi, 2, 10);
        px(ctx, 25, 9, WARM_BRASS.mid, 2, 10);
        px(ctx, 9, 12, '#1e387a', 14, 14);
        px(ctx, 11, 13, '#3b74d6', 10, 10);
        px(ctx, 14, 13, WARM_BRASS.lit, 4, 12);
        px(ctx, 15, 14, WARM_BRASS.hi, 2, 9);
        px(ctx, 10, 26, '#1d49b8', 4, 3);
        px(ctx, 18, 26, '#1d49b8', 4, 3);
        px(ctx, 11, 3, '#1e387a', 10, 9);
        px(ctx, 12, 4, WARM_BRASS.lit, 8, 2);
        px(ctx, 12, 6, INK, 8, 5);
        px(ctx, 13, 7, '#58c7f3', 2, 2);
        px(ctx, 17, 7, '#58c7f3', 2, 2);
        px(ctx, 13, 7, '#ffffff', 1, 1);
        px(ctx, 17, 7, '#ffffff', 1, 1);
        px(ctx, 26, 4, WARM_BRASS.dark, 2, 22);
        px(ctx, 24, 3, WARM_BRASS.lit, 6, 4);
        px(ctx, 25, 4, WARM_BRASS.hi, 3, 2);
      }),
      INK
    )
  );

  // Fractured Belfry PQ — Horologium, Sovereign of the Fracture (Final Boss: gilded astrolabe titan)
  m.set(
    'boss_horologium',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 1, 7, WARM_BRASS.dark, 7, 13);
        px(ctx, 2, 9, WARM_BRASS.lit, 5, 9);
        px(ctx, 3, 11, WARM_BRASS.hi, 2, 5);
        px(ctx, 24, 7, WARM_BRASS.dark, 7, 13);
        px(ctx, 25, 9, WARM_BRASS.mid, 5, 9);
        px(ctx, 27, 11, WARM_BRASS.lit, 2, 5);
        px(ctx, 8, 11, '#1e1b4b', 16, 15);
        px(ctx, 10, 12, '#343082', 12, 12);
        px(ctx, 14, 26, WARM_BRASS.lit, 4, 4);
        px(ctx, 15, 27, WARM_BRASS.hi, 2, 2);
        px(ctx, 12, 13, WARM_BRASS.lit, 8, 9);
        px(ctx, 13, 14, '#0284c7', 6, 3);
        px(ctx, 15, 17, '#ffffff', 2, 2);
        px(ctx, 13, 19, '#38bdf8', 6, 2);
        px(ctx, 14, 14, '#e0f2fe', 3, 2);
        px(ctx, 10, 1, WARM_BRASS.hi, 2, 4);
        px(ctx, 15, 0, '#fff9db', 2, 5);
        px(ctx, 20, 1, WARM_BRASS.lit, 2, 4);
        px(ctx, 9, 4, WARM_BRASS.lit, 14, 2);
        px(ctx, 10, 6, DARK_SLATE_STONE.mid, 12, 6);
        px(ctx, 11, 7, WARM_BRASS.lit, 10, 4);
        px(ctx, 12, 8, '#38bdf8', 2, 2);
        px(ctx, 18, 8, '#38bdf8', 2, 2);
        px(ctx, 13, 8, '#ffffff', 1, 1);
        px(ctx, 18, 8, '#ffffff', 1, 1);
      }),
      INK
    )
  );

  // Synthesize crisp attack/windup pose frames for bosses & Lv.15–40 biome monsters
  const attackAccentBySprite: Record<string, string> = {
    boss_warden: '#ef4444',
    boss_lich: '#38bdf8',
    boss_horologium: '#fde047',
    clockwork_rat: '#fbbf24',
    belfry_gargoyle: '#f59e0b',
    brass_automaton: '#38bdf8',
    shadow_lurker: '#c084fc',
    belfry_chronomancer: '#7dd3fc',
    king_crab: '#facc15',
    wb_blightwood_elder: '#4ade80',
    wb_ember_titan: '#fb923c',
    wb_dune_colossus: '#facc15',
    wb_glacier_leviathan: '#7dd3fc',
    wb_caldera_wyrm: '#f97316',
    desert_raider: '#fde047',
    scorpion: '#f59e0b',
    djinn: '#fbbf24',
    yeti: '#7dd3fc',
    frost_berserker: '#bae6fd',
    glacier_wyrm: '#38bdf8',
    caldera_magma_hound: '#f97316',
    caldera_obsidian_golem: '#ef4444',
    caldera_pyro_acolyte: '#fb923c',
    ashen_dreadblade: '#c084fc'
  };
  for (const [key, accent] of Object.entries(attackAccentBySprite)) {
    const base = m.get(key);
    if (!base || m.has(`${key}_attack`)) continue;
    m.set(
      `${key}_attack`,
      makeCanvas(32, 32, (ctx) => {
        // Forward-leaning lunge shift + bright elemental strike gleam on leading edge
        ctx.drawImage(base, 2, -1);
        px(ctx, 25, 11, accent, 4, 2);
        px(ctx, 27, 9, '#fffbeb', 3, 2);
        px(ctx, 26, 13, accent, 5, 2);
        px(ctx, 28, 11, '#ffffff', 2, 2);
      })
    );
  }

  return m;
}

function buildObjects32(): Map<string, HTMLCanvasElement> {
  const obj = new Map<string, HTMLCanvasElement>();

  const makeObelisk = (lit: boolean) =>
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Stepped stone pedestal
        px(ctx, 6, 26, '#474340', 20, 4);
        px(ctx, 8, 24, '#635e59', 16, 3);
        // Tapered carved stone monolith
        px(ctx, 10, 8, '#6e6a66', 12, 17);
        px(ctx, 11, 5, '#7d7974', 10, 4);
        px(ctx, 13, 3, '#96918b', 6, 3);
        px(ctx, 15, 1, lit ? '#8ef0ff' : '#aba59e', 2, 3);
        // Left sunlight bevel & right shadow
        px(ctx, 10, 8, '#96918b', 3, 16);
        px(ctx, 19, 8, '#4a4744', 3, 16);
        // Carved runes down the center
        const runeCol = lit ? '#6fe6ff' : '#383431';
        const runeCore = lit ? '#ffffff' : '#292624';
        for (const ry of [9, 14, 19]) {
          px(ctx, 14, ry, runeCol, 4, 3);
          px(ctx, 15, ry + 1, runeCore, 2, 1);
        }
        if (lit) {
          px(ctx, 8, 24, '#e8bc4f', 16, 2);
        }
      }),
      '#181615'
    );

  obj.set('obelisk_off', makeObelisk(false));
  obj.set('obelisk_on', makeObelisk(true));

  // Cozy animated stone-ringed Campfire Hearth (3 flickering frames)
  const makeCampfire = (frame: number) =>
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Stone hearth ring
        px(ctx, 7, 22, '#5c5752', 18, 6);
        px(ctx, 5, 24, '#706a64', 22, 4);
        px(ctx, 8, 21, '#8c867f', 4, 2);
        px(ctx, 20, 21, '#8c867f', 4, 2);
        px(ctx, 13, 25, '#8c867f', 6, 3);
        px(ctx, 7, 25, '#47433f', 4, 3);
        px(ctx, 21, 25, '#47433f', 4, 3);
        // Crossed firewood logs & glowing ember bed
        px(ctx, 9, 20, '#5c361a', 14, 4);
        px(ctx, 11, 21, '#8c5328', 10, 2);
        px(ctx, 11, 22, '#ff591c', 10, 2);
        // Dancing layered pixel flame tongues
        const sway = frame === 1 ? -1 : frame === 2 ? 1 : 0;
        const tall = frame === 1 ? 2 : frame === 2 ? 1 : 0;
        px(ctx, 11, 14 - tall, '#e64219', 10, 8 + tall);
        px(ctx, 12 + sway, 10 - tall, '#ff6b1a', 8, 11 + tall);
        px(ctx, 13 + sway, 12 - tall, '#ffad29', 6, 9 + tall);
        px(ctx, 14 + sway, 15, '#fff394', 4, 6);
        // Tiny rising ember spark
        px(ctx, 15 - sway * 2, 6 - frame, '#ffe066', 2, 2);
        // Iron cooking tripod grate legs over the fire
        px(ctx, 8, 12, '#3a3d45', 2, 11);
        px(ctx, 22, 12, '#3a3d45', 2, 11);
        px(ctx, 9, 11, '#585d69', 14, 2);
      }),
      '#18120e'
    );

  obj.set('campfire_0', makeCampfire(0));
  obj.set('campfire_1', makeCampfire(1));
  obj.set('campfire_2', makeCampfire(2));

  // === SCULPTED 16-BIT GRAND CHEF'S HEARTH KITCHEN (72x48, 3 frames — Oak Butcher-Block Counter + Spice Rack + Domed Brick Oven & Chimney!) ===
  const makeCookingKitchen = (frame: number) =>
    applyPixelOutline(
      makeCanvas(72, 48, (ctx) => {
        const sway = frame === 1 ? -1 : frame === 2 ? 1 : 0;
        const tall = frame === 1 ? 2 : frame === 2 ? 1 : 0;

        // 1. Shared grounded plinth base flush down to row 45 (outline row 46 — zero floating!)
        px(ctx, 3, 43, '#3b2412', 33, 3);
        px(ctx, 36, 43, '#2d2825', 26, 3);
        px(ctx, 61, 43, '#3b2412', 8, 3);

        // 2. LEFT WING (x=2..35): Overhead Pot & Spice Rack + Oak Butcher-Block Prep Table!
        // Rear timber support posts & hanging rail
        px(ctx, 4, 13, '#543218', 3, 15);
        px(ctx, 5, 13, '#7a4b26', 1, 14);
        px(ctx, 32, 13, '#543218', 3, 15);
        px(ctx, 33, 13, '#7a4b26', 1, 14);
        px(ctx, 3, 11, '#6b401b', 33, 3);
        px(ctx, 4, 11, '#a46a35', 31, 1);
        // Spice bottles perched neatly along top wooden rack!
        px(ctx, 6, 8, '#ef4444', 3, 3); // crimson paprika jar
        px(ctx, 7, 7, '#d6b485', 1, 1);
        px(ctx, 11, 8, '#22c55e', 3, 3); // dried herb jar
        px(ctx, 12, 7, '#d6b485', 1, 1);
        px(ctx, 16, 8, '#facc15', 3, 3); // golden saffron jar
        px(ctx, 17, 7, '#d6b485', 1, 1);
        px(ctx, 21, 9, '#f5f5f4', 3, 2); // sea salt crock
        // Hanging burnished copper skillet & iron ladle under the rail
        px(ctx, 10, 14, '#333740', 1, 3);
        px(ctx, 8, 17, '#b45309', 5, 5);
        px(ctx, 9, 18, '#f59e0b', 3, 3);
        px(ctx, 10, 18, '#fde68a', 1, 1);
        px(ctx, 17, 14, '#475569', 1, 6);
        px(ctx, 16, 20, '#94a3b8', 3, 2);
        px(ctx, 24, 14, '#7a4b26', 1, 4); // hanging dried herb bundle!
        px(ctx, 23, 18, '#16a34a', 3, 4);
        px(ctx, 24, 19, '#86efac', 1, 2);

        // Butcher-block prep counter body, open under-shelf & legs
        px(ctx, 3, 31, '#5c361a', 32, 14);
        px(ctx, 5, 33, '#2b180b', 28, 10); // recessed dark under-shelf interior
        px(ctx, 5, 42, '#6b401b', 28, 2); // lower shelf plank
        // Under-shelf props: flour sack (left), copper pot (mid), stacked oak firewood (right)
        px(ctx, 6, 35, '#d6cbb5', 7, 7);
        px(ctx, 7, 36, '#f5f0e1', 4, 4);
        px(ctx, 7, 34, '#a16207', 5, 1); // sack twine tie
        px(ctx, 15, 36, '#b45309', 7, 6);
        px(ctx, 16, 37, '#f59e0b', 5, 3);
        px(ctx, 16, 35, '#94a3b8', 5, 1); // pot lid
        // Firewood stack for the oven
        px(ctx, 24, 37, '#6b401b', 8, 5);
        px(ctx, 25, 38, '#a46a35', 2, 2);
        px(ctx, 28, 38, '#b8824a', 2, 2);
        px(ctx, 26, 40, '#8f5a27', 2, 2);
        px(ctx, 29, 40, '#a46a35', 2, 2);

        // Thick warm oak butcher-block tabletop (y=26..32)
        px(ctx, 2, 26, '#8a5628', 34, 6);
        px(ctx, 3, 26, '#c99254', 32, 4);
        px(ctx, 4, 26, '#e2b67d', 30, 1);
        px(ctx, 3, 30, '#6b401b', 32, 2); // counter lip bevel

        // Ingredient basket on left end of counter
        px(ctx, 3, 22, '#7a4b26', 8, 6);
        px(ctx, 4, 23, '#a46a35', 6, 4);
        px(ctx, 4, 20, '#16a34a', 4, 3); // fresh greens
        px(ctx, 7, 21, '#f97316', 3, 2); // carrot/pepper
        px(ctx, 5, 20, '#86efac', 2, 1);

        // Maple cutting board with silvery fish fillet, diced herbs, red pepper & steel cleaver!
        px(ctx, 12, 26, '#e6c38d', 14, 4);
        px(ctx, 13, 26, '#f6dfb8', 12, 2);
        px(ctx, 14, 27, '#94a3b8', 6, 2); // fish fillet on board
        px(ctx, 15, 27, '#e0f2fe', 4, 1);
        px(ctx, 21, 27, '#22c55e', 2, 2); // chopped green herbs
        px(ctx, 23, 27, '#ef4444', 2, 1); // diced red pepper
        px(ctx, 18, 25, '#cbd5e1', 5, 2); // chef's steel cleaver blade!
        px(ctx, 19, 25, '#ffffff', 3, 1);
        px(ctx, 23, 25, '#4a301e', 2, 2); // knife handle

        // Mortar & brass spice dish on right of prep counter
        px(ctx, 28, 24, '#78716c', 6, 4);
        px(ctx, 29, 24, '#a8a29e', 4, 2);
        px(ctx, 30, 23, '#4ade80', 2, 1);

        // 3. RIGHT WING (x=36..61): Domed Stone-Brick Hearth Oven + Tapered Chimney!
        // Tapered stone chimney rising above the dome
        px(ctx, 44, 4, '#4f4a45', 10, 12);
        px(ctx, 45, 4, '#756f68', 4, 11);
        px(ctx, 43, 3, '#3b3632', 12, 2); // chimney crown cap
        px(ctx, 43, 10, '#2b2e36', 12, 2); // iron band

        // Domed stone & terracotta-brick oven upper body
        px(ctx, 39, 14, '#59534d', 20, 6);
        px(ctx, 37, 18, '#4f4944', 24, 27);
        px(ctx, 38, 18, '#6e6760', 22, 4);
        // Brick masonry courses & warm terracotta arch stones around the firebox!
        px(ctx, 38, 23, '#332e2b', 22, 1);
        px(ctx, 46, 19, '#332e2b', 1, 4);
        px(ctx, 53, 19, '#332e2b', 1, 4);
        // Terracotta arch voussoir bricks framing the oven mouth
        px(ctx, 40, 24, '#8c4a2f', 18, 16);
        px(ctx, 41, 23, '#b5603e', 16, 2);
        px(ctx, 41, 25, '#a85c3b', 2, 14);
        px(ctx, 55, 25, '#7c3f26', 2, 14);

        // Arched roaring wood-fired oven mouth!
        px(ctx, 43, 25, '#1c140f', 12, 14);
        px(ctx, 44, 24, '#1c140f', 10, 2);
        // Glowing charred wood logs & vibrant 3-frame dancing hearth flames inside oven
        px(ctx, 44, 36, '#5c361a', 10, 3);
        px(ctx, 44, 30 - tall, '#dc2626', 10, 7 + tall);
        px(ctx, 45 + sway, 27 - tall, '#f97316', 8, 10 + tall);
        px(ctx, 46 + sway, 30 - tall, '#facc15', 6, 7 + tall);
        px(ctx, 47 + sway, 33, '#fef9c3', 4, 4);
        // Heavy stone hearth sill shelf jutting out under the oven mouth!
        px(ctx, 36, 39, '#5e5852', 26, 4);
        px(ctx, 37, 39, '#8c857d', 24, 2);
        px(ctx, 37, 43, '#3a3531', 24, 2);

        // 4. FAR-RIGHT WING (x=61..69): Chef's Plating Ledge & Brass Service Bell!
        px(ctx, 61, 31, '#5c361a', 8, 14);
        px(ctx, 62, 33, '#7a4b26', 6, 9);
        px(ctx, 60, 26, '#8a5628', 10, 6);
        px(ctx, 61, 26, '#c99254', 8, 4);
        px(ctx, 61, 26, '#e2b67d', 8, 1);
        // Clean ceramic serving platter + golden service bell on plating counter!
        px(ctx, 62, 24, '#e2e8f0', 5, 2);
        px(ctx, 63, 24, '#ffffff', 3, 1);
        px(ctx, 67, 23, '#eab308', 2, 3);
        px(ctx, 67, 23, '#fef08a', 1, 1);
      }),
      '#1c140f'
    );

  obj.set('cooking_kitchen_0', makeCookingKitchen(0));
  obj.set('cooking_kitchen_1', makeCookingKitchen(1));
  obj.set('cooking_kitchen_2', makeCookingKitchen(2));

  // === COMPACT 16-BIT FIELD KITCHEN (54x44, 3 frames — Prep Counter + Stone Field Oven for tighter camp/alpine spots!) ===
  const makeFieldKitchen = (frame: number) =>
    applyPixelOutline(
      makeCanvas(54, 44, (ctx) => {
        const sway = frame === 1 ? -1 : frame === 2 ? 1 : 0;
        const tall = frame === 1 ? 2 : frame === 2 ? 1 : 0;

        // Grounded flush base down to row 41 (outline row 42!)
        px(ctx, 3, 39, '#3b2412', 23, 3);
        px(ctx, 26, 39, '#2d2825', 25, 3);

        // Left: Compact Oak Prep Counter + Cutting Board + Spice Shelf
        px(ctx, 4, 15, '#543218', 2, 12);
        px(ctx, 23, 15, '#543218', 2, 12);
        px(ctx, 3, 13, '#6b401b', 23, 3);
        px(ctx, 4, 13, '#a46a35', 21, 1);
        px(ctx, 6, 10, '#ef4444', 3, 3);
        px(ctx, 11, 10, '#22c55e', 3, 3);
        px(ctx, 16, 10, '#facc15', 3, 3);
        px(ctx, 9, 16, '#b45309', 4, 4); // hanging copper pan
        px(ctx, 10, 17, '#f59e0b', 2, 2);

        px(ctx, 3, 29, '#5c361a', 23, 12);
        px(ctx, 5, 31, '#2b180b', 19, 8);
        px(ctx, 6, 33, '#d6cbb5', 6, 6);
        px(ctx, 14, 34, '#8f5a27', 9, 5); // firewood
        px(ctx, 2, 24, '#8a5628', 24, 6);
        px(ctx, 3, 24, '#c99254', 22, 4);
        px(ctx, 4, 24, '#e2b67d', 20, 1);
        // Cutting board + fish + herbs + cleaver
        px(ctx, 6, 24, '#e6c38d', 13, 4);
        px(ctx, 8, 25, '#cbd5e1', 5, 2);
        px(ctx, 14, 25, '#22c55e', 2, 2);
        px(ctx, 16, 25, '#ef4444', 2, 1);
        px(ctx, 12, 23, '#f8fafc', 4, 1);

        // Right: Domed Stone Field Oven + Chimney + Roaring Firebox
        px(ctx, 34, 4, '#4f4a45', 9, 11);
        px(ctx, 35, 4, '#756f68', 3, 10);
        px(ctx, 33, 3, '#3b3632', 11, 2);
        px(ctx, 33, 9, '#2b2e36', 11, 2);

        px(ctx, 29, 14, '#59534d', 19, 5);
        px(ctx, 27, 17, '#4f4944', 23, 24);
        px(ctx, 28, 17, '#6e6760', 21, 3);
        px(ctx, 30, 22, '#8c4a2f', 17, 15);
        px(ctx, 31, 21, '#b5603e', 15, 2);
        px(ctx, 32, 23, '#1c140f', 13, 13);
        px(ctx, 33, 33, '#5c361a', 11, 3);
        px(ctx, 33, 28 - tall, '#dc2626', 11, 6 + tall);
        px(ctx, 34 + sway, 25 - tall, '#f97316', 9, 9 + tall);
        px(ctx, 35 + sway, 28 - tall, '#facc15', 7, 6 + tall);
        px(ctx, 36 + sway, 30, '#fef9c3', 5, 4);
        px(ctx, 26, 36, '#5e5852', 25, 4);
        px(ctx, 27, 36, '#8c857d', 23, 2);
      }),
      '#1c140f'
    );

  obj.set('field_kitchen_0', makeFieldKitchen(0));
  obj.set('field_kitchen_1', makeFieldKitchen(1));
  obj.set('field_kitchen_2', makeFieldKitchen(2));

  // Harvestable Tree Species (44x56 towering painterly sculpted trees, 5 distinct silhouettes per species!)
  const makeHarvestTree = (
    species: 'oak' | 'birch' | 'willow' | 'elderwood' | 'ashen',
    variant: 0 | 1 | 2 | 3 | 4 = 0
  ) =>
    applyPixelOutline(
      makeCanvas(44, 56, (ctx) => {
        const O = WORLD_INK.primary;
        const trunkDeep =
          species === 'birch'
            ? '#7d776c'
            : species === 'willow'
              ? '#2c3322'
              : species === 'elderwood'
                ? '#1f132b'
                : species === 'ashen'
                  ? '#141110'
                  : OAK_WOOD.deep;
        const trunkDark =
          species === 'birch'
            ? '#aba396'
            : species === 'willow'
              ? '#454f37'
              : species === 'elderwood'
                ? '#311e42'
                : species === 'ashen'
                  ? '#211c1a'
                  : OAK_WOOD.dark;
        const trunkMid =
          species === 'birch'
            ? '#dedad0'
            : species === 'willow'
              ? '#677550'
              : species === 'elderwood'
                ? '#4f356b'
                : species === 'ashen'
                  ? '#362e2b'
                  : OAK_WOOD.mid;
        const trunkHi =
          species === 'birch'
            ? '#f5f2eb'
            : species === 'willow'
              ? '#899c6b'
              : species === 'elderwood'
                ? '#76529c'
                : species === 'ashen'
                  ? '#5c504b'
                  : OAK_WOOD.lit;

        // Tapered gnarled fissured trunk & flared buttress roots hugging the ground (y=32..52)
        const baseTw =
          species === 'birch'
            ? variant === 1 || variant === 3
              ? 6
              : 7
            : variant === 2
              ? 10
              : variant === 1 || variant === 3
                ? 7
                : variant === 4
                  ? 9
                  : 8;
        const trunkOffset = variant === 1 ? -1 : variant === 2 ? 1 : variant === 3 ? -2 : variant === 4 ? 2 : 0;
        const centerX = 22 + trunkOffset;
        const topY = 32;
        const rootY = 51;
        for (let i = 0; i <= rootY - topY; i++) {
          const t = i / (rootY - topY);
          const flare = t > 0.62 ? Math.round((t - 0.62) * 10) : 0;
          const w = baseTw + flare;
          const lx = centerX - Math.floor(w / 2);
          const y = topY + i;
          px(ctx, lx, y, trunkDark, w, 1);
          px(ctx, lx + 1, y, trunkMid, Math.max(2, w - 3), 1);
          px(ctx, lx + 1, y, trunkHi, Math.max(1, Math.floor(w * 0.28)), 1);
          px(ctx, lx + w - 2, y, trunkDeep, 2, 1);
        }
        const tx = centerX - Math.floor(baseTw / 2);

        if (variant === 1) {
          // Tall leaning forked upper branch reaching right-upward
          px(ctx, tx + baseTw - 2, 28, trunkDark, 6, 7);
          px(ctx, tx + baseTw - 1, 29, trunkMid, 4, 5);
          px(ctx, tx + baseTw - 1, 29, trunkHi, 1, 3);
          px(ctx, tx - 3, 30, trunkDark, 4, 6);
          px(ctx, tx - 2, 31, trunkMid, 2, 4);
        } else if (variant === 2) {
          // Ancient gnarled low limb + dark bark owl-hollow
          px(ctx, tx - 5, 34, trunkDark, 7, 4);
          px(ctx, tx - 4, 34, trunkMid, 5, 2);
          px(ctx, tx - 4, 34, trunkHi, 2, 1);
          px(ctx, tx + 3, 41, '#1c120b', 3, 4);
          px(ctx, tx + 4, 42, '#0f0a06', 2, 2);
        } else if (variant === 3) {
          // Graceful sweeping wind-curved trunk leaning right into an airy crown
          px(ctx, tx + 2, 27, trunkDark, baseTw, 9);
          px(ctx, tx + 3, 28, trunkMid, Math.max(2, baseTw - 3), 8);
          px(ctx, tx + 3, 28, trunkHi, 1, 5);
          px(ctx, tx + 5, 23, trunkDark, 5, 7);
          px(ctx, tx + 6, 24, trunkMid, 3, 5);
        } else if (variant === 4) {
          // Twin Y-forked coppice trunk with strong spreading left bough
          px(ctx, tx - 5, 28, trunkDark, 7, 8);
          px(ctx, tx - 4, 29, trunkMid, 5, 6);
          px(ctx, tx - 4, 29, trunkHi, 1, 4);
          px(ctx, tx + baseTw - 2, 27, trunkDark, 5, 8);
          px(ctx, tx + baseTw - 1, 28, trunkMid, 3, 6);
        }

        // Splayed organic curved buttress roots gripping the turf (left, center, right)
        px(ctx, 12 + trunkOffset, 48, trunkDark, 6, 4);
        px(ctx, 13 + trunkOffset, 48, trunkMid, 4, 2);
        px(ctx, 13 + trunkOffset, 48, trunkHi, 2, 1);
        px(ctx, 9 + trunkOffset, 50, trunkDark, 5, 3);
        px(ctx, 10 + trunkOffset, 50, trunkMid, 3, 1);

        px(ctx, 26 + trunkOffset, 48, trunkDark, 6, 4);
        px(ctx, 26 + trunkOffset, 48, trunkMid, 3, 2);
        px(ctx, 30 + trunkOffset, 50, trunkDeep, 5, 3);
        px(ctx, 30 + trunkOffset, 50, trunkDark, 3, 1);

        px(ctx, 19 + trunkOffset, 50, trunkMid, 6, 3);
        px(ctx, 19 + trunkOffset, 50, trunkHi, 3, 2);
        px(ctx, 23 + trunkOffset, 51, trunkDark, 2, 2);

        // Curved deep canopy cast-shadow across upper trunk
        const canopyShadow = species === 'birch' ? '#7a746a' : '#26150a';
        px(ctx, tx, 32, canopyShadow, baseTw, 4);
        px(ctx, tx + 1, 36, trunkDeep, Math.max(2, baseTw - 2), 2);

        // Species-specific trunk texture
        if (species === 'birch') {
          px(ctx, tx + 1, 38, '#38332e', 4, 1);
          px(ctx, tx + 3, 42, '#38332e', 3, 1);
          px(ctx, tx + 1, 46, '#38332e', 4, 1);
          px(ctx, tx + 3, 49, '#38332e', 3, 1);
        } else if (species === 'elderwood') {
          px(ctx, 21 + trunkOffset, 38, '#f59e0b', 2, 7);
          px(ctx, 21 + trunkOffset, 39, '#fef08a', 1, 4);
          px(ctx, 19 + trunkOffset, 44, '#d97706', 2, 2);
        } else if (species === 'ashen') {
          px(ctx, 20 + trunkOffset, 37, '#ea580c', 2, 9);
          px(ctx, 21 + trunkOffset, 39, '#fde047', 1, 5);
          px(ctx, 23 + trunkOffset, 43, '#f97316', 1, 5);
          px(ctx, 18 + trunkOffset, 45, '#dc2626', 2, 3);
        } else {
          px(ctx, 21 + trunkOffset, 37, trunkDeep, 1, 10);
          px(ctx, 20 + trunkOffset, 38, trunkHi, 1, 5);
          px(ctx, 24 + trunkOffset, 39, trunkDeep, 1, 8);
          px(ctx, 18 + trunkOffset, 43, trunkDeep, 1, 5);
          px(ctx, 14 + trunkOffset, 50, trunkDeep, 2, 1);
        }

        // Grounding moss collar & meadow grass blades at root hollows (except volcanic ashen)
        if (species !== 'ashen') {
          px(ctx, 16 + trunkOffset, 49, MOSS_GREEN.dark, 3, 2);
          px(ctx, 16 + trunkOffset, 49, MOSS_GREEN.lit, 2, 1);
          px(ctx, 26 + trunkOffset, 49, MOSS_GREEN.deep, 2, 2);
          px(ctx, 10 + trunkOffset, 51, MOSS_GREEN.dark, 3, 2);
          px(ctx, 11 + trunkOffset, 50, MOSS_GREEN.lit, 1, 2);
          px(ctx, 30 + trunkOffset, 51, MOSS_GREEN.dark, 3, 2);
          px(ctx, 31 + trunkOffset, 50, MOSS_GREEN.mid, 1, 2);
        }

        // Species canopy palettes (5-tone sunlit storybook lighting ramp)
        const cDeep =
          species === 'birch'
            ? '#385c1b'
            : species === 'willow'
              ? '#1b4032'
              : species === 'elderwood'
                ? '#25153d'
                : species === 'ashen'
                  ? '#1f1817'
                  : '#1b3e1f';
        const cDark =
          species === 'birch'
            ? '#528024'
            : species === 'willow'
              ? '#295e47'
              : species === 'elderwood'
                ? '#3b2161'
                : species === 'ashen'
                  ? '#362a26'
                  : '#2a5f2a';
        const cMid =
          species === 'birch'
            ? '#84b833'
            : species === 'willow'
              ? '#438c67'
              : species === 'elderwood'
                ? '#603999'
                : species === 'ashen'
                  ? '#573d34'
                  : '#418533';
        const cHi =
          species === 'birch'
            ? '#c6de47'
            : species === 'willow'
              ? '#72c493'
              : species === 'elderwood'
                ? '#9866e0'
                : species === 'ashen'
                  ? '#c2410c'
                  : '#6cb342';
        const cBright =
          species === 'birch'
            ? '#e9f781'
            : species === 'willow'
              ? '#b0ebc5'
              : species === 'elderwood'
                ? '#c49eff'
                : species === 'ashen'
                  ? '#f97316'
                  : '#a2db60';

        // Painterly multi-cluster leafy bough helper (matching scenic drawSculptedBough)
        const drawBough = (cx: number, cy: number, rx: number, ry: number, topBright = false) => {
          // 1. Shaded underside mass + scalloped hanging leaf teeth along bottom rim
          fillPixelEllipse(ctx, cx, cy + 1, rx, ry, cDeep);
          if (rx >= 5) {
            const step = rx >= 8 ? 4 : 3;
            for (let dx = -rx + 2; dx <= rx - 3; dx += step) {
              const drop = ((Math.abs(dx) + cx) & 1) === 0 ? 1 : 0;
              px(ctx, cx + dx, cy + ry - 1 + drop, cDeep, 2, 2);
            }
          }
          // 2. Dark volume + broken mid-tone leaf sub-clusters
          fillPixelEllipse(ctx, cx, cy, rx, Math.max(2, ry - 1), cDark);
          const subRx = Math.max(2, Math.floor(rx * 0.62));
          const subRy = Math.max(2, Math.floor(ry * 0.62));
          fillPixelEllipse(ctx, cx - Math.floor(rx * 0.25), cy - 1, subRx, subRy, cMid);
          fillPixelEllipse(ctx, cx + Math.floor(rx * 0.22), cy - 1, Math.max(2, subRx - 1), Math.max(2, subRy - 1), cMid);
          fillPixelEllipse(ctx, cx - 1, cy - Math.floor(ry * 0.3), Math.max(2, rx - 2), Math.max(2, ry - 2), cMid);
          // 3. Sunlit top-left leaf tuft crown + organic cluster flecks + bottom-right shadow pocket
          fillPixelEllipse(
            ctx,
            cx - Math.max(1, Math.floor(rx * 0.22)),
            cy - Math.max(1, Math.floor(ry * 0.34)),
            Math.max(2, rx - 3),
            Math.max(1, ry - 3),
            cHi
          );
          if (rx >= 5 && ry >= 4) {
            px(ctx, cx - Math.floor(rx * 0.55), cy - Math.floor(ry * 0.25), cHi, 3, 2);
            px(ctx, cx + Math.floor(rx * 0.08), cy - Math.floor(ry * 0.48), cHi, 3, 2);
            px(ctx, cx + Math.floor(rx * 0.2), cy + Math.floor(ry * 0.35), cDeep, Math.max(2, Math.floor(rx * 0.38)), 2);
            px(ctx, cx - Math.floor(rx * 0.15), cy + Math.floor(ry * 0.5), cDeep, 3, 1);
          }
          // 4. Crisp top-left golden sunlit leaf-tip flecks
          if (topBright && rx >= 5 && ry >= 4) {
            const bx = cx - Math.floor(rx * 0.48);
            const by = cy - Math.floor(ry * 0.58);
            px(ctx, bx, by, cBright, Math.max(2, Math.floor(rx * 0.45)), 1);
            px(ctx, bx + 1, by + 1, cBright, Math.max(1, Math.floor(rx * 0.35)), 1);
            px(ctx, cx + Math.floor(rx * 0.06), by + 1, cBright, 2, 1);
          }
        };

        if (variant === 0) {
          // Variant 0: Classic balanced painterly dome crown
          fillPixelEllipse(ctx, 22, 31, 16, 9, cDeep);
          fillPixelEllipse(ctx, 11, 31, 8, 6, cDeep);
          fillPixelEllipse(ctx, 33, 31, 8, 6, cDeep);
          fillPixelEllipse(ctx, 22, 23, 17, 13, cDark);
          fillPixelEllipse(ctx, 10, 25, 8, 7, cDark);
          fillPixelEllipse(ctx, 34, 25, 8, 7, cDark);
          fillPixelEllipse(ctx, 22, 13, 13, 9, cDark);

          drawBough(11, 27, 7, 5);
          drawBough(33, 27, 7, 5);
          drawBough(22, 29, 8, 5);
          drawBough(14, 19, 8, 6, true);
          drawBough(30, 20, 8, 6, true);
          drawBough(22, 21, 9, 6, true);
          drawBough(17, 11, 7, 5, true);
          drawBough(27, 12, 7, 5, true);
          drawBough(22, 8, 8, 5, true);
          px(ctx, 11, 24, cDeep, 4, 1);
          px(ctx, 27, 25, cDeep, 5, 1);
          px(ctx, 18, 16, cDeep, 4, 1);
          px(ctx, 25, 17, cDeep, 4, 1);
          px(ctx, 5, 24, cDark, 2, 3);
          px(ctx, 37, 24, cDark, 2, 3);
          px(ctx, 18, 4, cBright, 4, 2);
        } else if (variant === 1) {
          // Variant 1: Tall windswept asymmetric forked crown (slender high pinnacle + side sub-bough)
          fillPixelEllipse(ctx, 21, 29, 13, 8, cDeep);
          fillPixelEllipse(ctx, 31, 25, 9, 7, cDeep);
          fillPixelEllipse(ctx, 13, 24, 9, 7, cDark);
          fillPixelEllipse(ctx, 23, 18, 13, 12, cDark);
          fillPixelEllipse(ctx, 20, 9, 10, 7, cDark);

          drawBough(12, 26, 7, 5);
          drawBough(32, 25, 7, 5);
          drawBough(22, 27, 7, 5);
          drawBough(15, 17, 7, 6, true);
          drawBough(29, 18, 7, 5, true);
          drawBough(22, 13, 8, 6, true);
          drawBough(19, 7, 6, 4, true);
          drawBough(25, 8, 5, 4, true);
          px(ctx, 15, 22, cDeep, 4, 1);
          px(ctx, 26, 21, cDeep, 4, 1);
          px(ctx, 17, 3, cBright, 4, 2);
        } else if (variant === 2) {
          // Variant 2: Broad ancient spreading twin-lobe crown (wide dramatic boughs & deep fork shadow)
          fillPixelEllipse(ctx, 13, 29, 11, 8, cDeep);
          fillPixelEllipse(ctx, 31, 28, 11, 8, cDeep);
          fillPixelEllipse(ctx, 22, 31, 13, 7, cDeep);
          fillPixelEllipse(ctx, 14, 21, 12, 10, cDark);
          fillPixelEllipse(ctx, 30, 20, 12, 10, cDark);
          fillPixelEllipse(ctx, 22, 16, 12, 9, cDark);

          drawBough(9, 27, 7, 5);
          drawBough(35, 26, 7, 5);
          drawBough(22, 28, 8, 5);
          drawBough(13, 18, 8, 6, true);
          drawBough(31, 17, 8, 6, true);
          drawBough(22, 19, 7, 5, true);
          drawBough(14, 11, 6, 4, true);
          drawBough(29, 10, 7, 5, true);
          px(ctx, 19, 14, cDeep, 5, 2);
          px(ctx, 10, 23, cDeep, 4, 1);
          px(ctx, 29, 23, cDeep, 5, 1);
          px(ctx, 27, 6, cBright, 4, 2);
        } else if (variant === 3) {
          // Variant 3: Windswept coastal crown leaning dramatically right with layered stepped shelves
          fillPixelEllipse(ctx, 24, 27, 13, 7, cDeep);
          fillPixelEllipse(ctx, 32, 21, 10, 6, cDeep);
          fillPixelEllipse(ctx, 15, 22, 9, 6, cDark);
          fillPixelEllipse(ctx, 26, 16, 13, 9, cDark);
          fillPixelEllipse(ctx, 29, 9, 9, 6, cDark);

          drawBough(13, 23, 7, 4);
          drawBough(24, 26, 8, 4);
          drawBough(34, 22, 7, 5);
          drawBough(20, 17, 8, 5, true);
          drawBough(31, 15, 8, 5, true);
          drawBough(26, 10, 7, 5, true);
          drawBough(31, 8, 5, 4, true);
          px(ctx, 18, 21, cDeep, 5, 1);
          px(ctx, 27, 18, cDeep, 5, 1);
          px(ctx, 28, 4, cBright, 4, 2);
        } else {
          // Variant 4: Tiered forked coppice woodland crown (low sweeping left shelf + high twin domes)
          fillPixelEllipse(ctx, 12, 28, 10, 7, cDeep);
          fillPixelEllipse(ctx, 28, 26, 11, 7, cDeep);
          fillPixelEllipse(ctx, 15, 18, 10, 8, cDark);
          fillPixelEllipse(ctx, 29, 16, 10, 9, cDark);
          fillPixelEllipse(ctx, 22, 10, 11, 7, cDark);

          drawBough(9, 27, 7, 5);
          drawBough(21, 29, 7, 4);
          drawBough(32, 25, 7, 5);
          drawBough(13, 18, 7, 5, true);
          drawBough(29, 16, 8, 6, true);
          drawBough(18, 11, 7, 5, true);
          drawBough(27, 9, 6, 4, true);
          px(ctx, 19, 17, cDeep, 4, 2);
          px(ctx, 11, 24, cDeep, 4, 1);
          px(ctx, 25, 22, cDeep, 4, 1);
          px(ctx, 24, 5, cBright, 4, 2);
        }

        if (species === 'willow') {
          // Organic tapered, gently swaying weeping-willow leaf fronds (never stiff straight bars!)
          // Tuple: [x, startY, length, bendDir (-1 left, 1 right)]
          const fronds: Array<[number, number, number, number]> =
            variant === 1 || variant === 3
              ? [
                  [7, 27, 15, -1],
                  [12, 29, 13, -1],
                  [18, 31, 9, -1],
                  [28, 29, 13, 1],
                  [34, 26, 15, 1]
                ]
              : variant === 2 || variant === 4
                ? [
                    [5, 28, 15, -1],
                    [9, 30, 14, -1],
                    [15, 32, 10, -1],
                    [27, 32, 10, 1],
                    [33, 29, 14, 1],
                    [37, 27, 13, 1]
                  ]
                : [
                    [6, 29, 15, -1],
                    [10, 31, 13, -1],
                    [15, 32, 9, -1],
                    [28, 32, 9, 1],
                    [32, 31, 13, 1],
                    [36, 29, 14, 1]
                  ];
          for (const [fx, fy, flen, bend] of fronds) {
            const isSunlit = fx < 22;
            const upperHalf = Math.floor(flen * 0.52);
            const lowerHalf = flen - upperHalf;
            // Upper leafy tassel attached under bough
            px(ctx, fx, fy, cDeep, 2, upperHalf);
            px(ctx, fx, fy, isSunlit ? cMid : cDark, 2, Math.max(3, upperHalf - 1));
            if (isSunlit) {
              px(ctx, fx, fy + 1, cHi, 1, Math.max(2, upperHalf - 2));
              px(ctx, fx, fy + 2, cBright, 1, 2);
            } else {
              px(ctx, fx, fy + 1, cMid, 1, Math.max(2, upperHalf - 2));
            }
            // Gently curved lower tapered wisp with organic 1px leaf clusters
            const mx = fx + bend;
            const my = fy + upperHalf - 1;
            px(ctx, mx, my, cDeep, 1, Math.max(2, lowerHalf));
            px(ctx, mx, my, isSunlit ? cMid : cDark, 1, Math.max(2, lowerHalf - 2));
            if (lowerHalf >= 4) {
              // Tiny leafy side bead midway down the draping wisp
              px(ctx, mx - bend, my + 2, isSunlit ? cHi : cMid, 1, 2);
            }
            // Delicate drooping leaf tip
            px(ctx, mx, my + lowerHalf - 1, cDeep, 1, 1);
          }
        } else if (species === 'elderwood') {
          const blossoms: Array<[number, number]> =
            variant === 1 || variant === 3
              ? [
                  [15, 11],
                  [24, 9],
                  [18, 18],
                  [29, 19],
                  [11, 25]
                ]
              : [
                  [13, 14],
                  [27, 11],
                  [20, 20],
                  [31, 22],
                  [11, 26],
                  [24, 27]
                ];
          for (const [bx, by] of blossoms) {
            px(ctx, bx, by, '#f59e0b', 2, 2);
            px(ctx, bx, by, '#fef08a', 1, 1);
          }
        } else if (species === 'ashen') {
          const embers: Array<[number, number, string]> = [
            [13, 13, '#fb923c'],
            [26, 11, '#fde047'],
            [19, 19, '#ef4444'],
            [30, 21, '#fb923c'],
            [10, 25, '#fde047'],
            [24, 26, '#f97316']
          ];
          for (const [ex, ey, col] of embers) {
            px(ctx, ex, ey, col, 2, 2);
            px(ctx, ex, ey, '#fef9c3', 1, 1);
          }
        }
      }),
      WORLD_INK.primary
    );

  const harvestSpecies = ['oak', 'birch', 'willow', 'elderwood', 'ashen'] as const;
  for (const sp of harvestSpecies) {
    const v0 = makeHarvestTree(sp, 0);
    const v1 = makeHarvestTree(sp, 1);
    const v2 = makeHarvestTree(sp, 2);
    const v3 = makeHarvestTree(sp, 3);
    const v4 = makeHarvestTree(sp, 4);
    obj.set(`tree_${sp}`, v0);
    obj.set(`tree_${sp}_v0`, v0);
    obj.set(`tree_${sp}_v1`, v1);
    obj.set(`tree_${sp}_v2`, v2);
    obj.set(`tree_${sp}_v3`, v3);
    obj.set(`tree_${sp}_v4`, v4);
  }

  // Freshly Chopped Tree Stump (shown while a harvestable tree regrows)
  obj.set(
    'tree_stump',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 20, OAK_WOOD.dark, 14, 9);
        px(ctx, 5, 25, OAK_WOOD.dark, 6, 5);
        px(ctx, 6, 25, OAK_WOOD.mid, 4, 2);
        px(ctx, 21, 25, OAK_WOOD.deep, 6, 5);
        px(ctx, 21, 25, OAK_WOOD.dark, 4, 2);
        px(ctx, 8, 28, OAK_WOOD.deep, 16, 2);
        px(ctx, 10, 21, OAK_WOOD.mid, 12, 8);
        px(ctx, 11, 21, OAK_WOOD.lit, 4, 7);
        px(ctx, 15, 22, OAK_WOOD.deep, 1, 6);
        px(ctx, 19, 23, OAK_WOOD.deep, 1, 5);
        // Fresh pale cut heartwood rings with dark bark collar
        fillPixelEllipse(ctx, 16, 19, 7, 3, OAK_WOOD.dark);
        fillPixelEllipse(ctx, 16, 19, 6, 2, '#d4a36a');
        px(ctx, 12, 19, '#ebd09b', 8, 1);
        px(ctx, 14, 19, '#9e6b3b', 4, 1);
        // Grounded moss & grass root wisps hugging the flat bottom seam
        px(ctx, 5, 29, MOSS_GREEN.dark, 3, 2);
        px(ctx, 6, 28, MOSS_GREEN.lit, 1, 2);
        px(ctx, 24, 29, MOSS_GREEN.dark, 3, 2);
        px(ctx, 25, 28, MOSS_GREEN.mid, 1, 2);
      }),
      WORLD_INK.primary
    )
  );

  // === SCULPTED 16-BIT ORE VEIN BOULDERS (36x36 — 3 distinct quarry silhouettes per ore tier!) ===
  const makeOreVein = (
    tier: 'copper' | 'iron' | 'mithril' | 'starlight' | 'obsidian',
    veinDark: string,
    veinMid: string,
    veinHi: string,
    variant: 0 | 1 | 2 = 0
  ) =>
    applyPixelOutline(
      makeCanvas(36, 36, (ctx) => {
        const isObs = tier === 'obsidian';
        const isStar = tier === 'starlight';
        const rBase = isObs ? '#14111a' : isStar ? '#221d30' : '#26221f';
        const rDeep = isObs ? '#1d1926' : isStar ? '#302942' : '#38332e';
        const rDark = isObs ? '#2b2536' : isStar ? '#433a59' : '#4f4842';
        const rMid = isObs ? '#3f384f' : isStar ? '#5e5378' : '#6e665d';
        const rHi = isObs ? '#59506b' : isStar ? '#82769e' : '#948b80';

        let seams: Array<[number, number, number, number]>;
        if (variant === 0) {
          // Variant 0: Classic towering domed bedrock outcrop
          px(ctx, 4, 29, rBase, 28, 5);
          px(ctx, 6, 25, rDeep, 24, 9);
          px(ctx, 3, 31, rBase, 30, 3);
          fillPixelEllipse(ctx, 17, 22, 12, 10, rDark);
          fillPixelEllipse(ctx, 15, 18, 9, 8, rMid);
          fillPixelEllipse(ctx, 13, 14, 5, 4, rHi);
          px(ctx, 22, 20, rDark, 9, 13);
          px(ctx, 23, 19, rMid, 6, 7);
          px(ctx, 29, 25, rDeep, 3, 9);
          px(ctx, 5, 23, rDeep, 6, 11);
          px(ctx, 6, 22, rDark, 5, 7);
          px(ctx, 4, 32, rBase, 28, 2);
          px(ctx, 15, 19, '#1c140f', 1, 9);
          px(ctx, 16, 24, '#1c140f', 5, 1);
          px(ctx, 23, 18, '#1c140f', 1, 8);
          px(ctx, 9, 26, '#1c140f', 4, 1);
          seams = [
            [9, 18, 5, 4],
            [18, 13, 6, 5],
            [24, 22, 5, 4],
            [13, 27, 6, 3]
          ];
          px(ctx, 2, 32, rDark, 3, 2);
          px(ctx, 31, 32, rDark, 3, 2);
        } else if (variant === 1) {
          // Variant 1: Jagged twin-spire crystal ridge jutting steeply out of quarry rubble
          px(ctx, 3, 30, rBase, 30, 4);
          px(ctx, 5, 27, rDeep, 26, 7);
          // Tall left-center jagged crag
          px(ctx, 7, 17, rDark, 12, 15);
          px(ctx, 9, 11, rMid, 8, 18);
          px(ctx, 11, 8, rHi, 4, 9);
          px(ctx, 15, 13, rDeep, 4, 17);
          // Secondary right angled peak separated by a deep cleft
          px(ctx, 20, 20, rDark, 11, 13);
          px(ctx, 22, 15, rMid, 7, 14);
          px(ctx, 24, 13, rHi, 3, 6);
          px(ctx, 28, 22, rDeep, 4, 11);
          // Deep cleft shadow & diagonal fault lines
          px(ctx, 19, 19, '#1c140f', 1, 12);
          px(ctx, 11, 23, '#1c140f', 5, 1);
          px(ctx, 23, 26, '#1c140f', 5, 1);
          px(ctx, 4, 32, rBase, 28, 2);
          seams = [
            [10, 14, 5, 5],
            [23, 17, 5, 4],
            [7, 25, 5, 4],
            [17, 27, 6, 3]
          ];
          px(ctx, 2, 31, rMid, 3, 3);
        } else {
          // Variant 2: Broad stepped flat-slab mineral shelf with rich horizontal ore veins
          px(ctx, 3, 29, rBase, 30, 5);
          px(ctx, 4, 23, rDeep, 28, 10);
          px(ctx, 5, 20, rDark, 26, 11);
          px(ctx, 7, 17, rMid, 21, 9);
          px(ctx, 9, 15, rHi, 14, 4);
          // Stepped flat stone shoulder on right + chunky rubble rock on left
          px(ctx, 24, 21, rMid, 7, 5);
          px(ctx, 26, 21, rHi, 4, 2);
          px(ctx, 4, 26, rDark, 6, 7);
          px(ctx, 14, 19, '#1c140f', 1, 10);
          px(ctx, 8, 24, '#1c140f', 16, 1);
          px(ctx, 25, 24, '#1c140f', 1, 7);
          px(ctx, 3, 32, rBase, 30, 2);
          seams = [
            [11, 17, 7, 4],
            [22, 22, 6, 4],
            [7, 26, 6, 3],
            [17, 27, 5, 4]
          ];
          px(ctx, 31, 31, rDark, 3, 3);
        }

        for (const [sx, sy, sw, sh] of seams) {
          px(ctx, sx, sy, veinDark, sw, sh);
          px(ctx, sx + 1, sy, veinMid, Math.max(2, sw - 2), Math.max(2, sh - 1));
          px(ctx, sx + 1, sy, veinHi, Math.max(1, sw - 3), 1);
          if (tier === 'mithril' || tier === 'starlight' || tier === 'obsidian') {
            px(ctx, sx + 1, sy - 1, veinMid, 2, 2);
            px(ctx, sx + 1, sy - 1, veinHi, 1, 1);
          }
        }
        // Bright specular mineral glints
        px(ctx, seams[0][0] + 1, seams[0][1], '#ffffff', 1, 1);
        px(ctx, seams[1][0] + 1, seams[1][1], '#ffffff', 1, 1);
      }),
      '#1c140f'
    );

  const oreSpecs: Array<['copper' | 'iron' | 'mithril' | 'starlight' | 'obsidian', string, string, string]> = [
    ['copper', '#92400e', '#d97706', '#fde68a'],
    ['iron', '#475569', '#94a3b8', '#f1f5f9'],
    ['mithril', '#0369a1', '#38bdf8', '#e0f2fe'],
    ['starlight', '#6d28d9', '#c084fc', '#fae8ff'],
    ['obsidian', '#9a3412', '#f97316', '#fef08a']
  ];
  for (const [tier, vd, vm, vh] of oreSpecs) {
    const v0 = makeOreVein(tier, vd, vm, vh, 0);
    const v1 = makeOreVein(tier, vd, vm, vh, 1);
    const v2 = makeOreVein(tier, vd, vm, vh, 2);
    obj.set(`ore_${tier}`, v0);
    obj.set(`ore_${tier}_v0`, v0);
    obj.set(`ore_${tier}_v1`, v1);
    obj.set(`ore_${tier}_v2`, v2);
  }
  obj.set(
    'ore_depleted',
    applyPixelOutline(
      makeCanvas(36, 36, (ctx) => {
        px(ctx, 5, 30, '#26221f', 26, 4);
        px(ctx, 7, 27, '#38332e', 22, 7);
        px(ctx, 9, 25, '#4f4842', 16, 6);
        px(ctx, 12, 24, '#6e665d', 9, 4);
        px(ctx, 20, 26, '#5c554e', 7, 5);
        px(ctx, 15, 28, '#1c140f', 5, 1);
        px(ctx, 5, 32, '#26221f', 26, 2);
        px(ctx, 3, 32, '#4a443e', 3, 2);
        px(ctx, 30, 32, '#4a443e', 3, 2);
      }),
      '#1c140f'
    )
  );

  // === SCULPTED 16-BIT RUNE ESSENCE MONOLITH SPIRES (36x44 — planted bedrock plinth!) ===
  const makeRuneSpire = (pure: boolean) =>
    applyPixelOutline(
      makeCanvas(36, 44, (ctx) => {
        const glowDark = pure ? '#0284c7' : '#7e22ce';
        const glowMid = pure ? '#38bdf8' : '#c084fc';
        const glowHi = pure ? '#e0f2fe' : '#fae8ff';
        // Heavy flat-seated stone foundation plinth planted flush into the earth (bottom row 41 -> outline 42!)
        px(ctx, 5, 38, '#28252e', 26, 4);
        px(ctx, 7, 35, '#3b3745', 22, 7);
        px(ctx, 9, 34, '#544f61', 18, 4);
        px(ctx, 10, 34, '#6d677d', 16, 2);
        px(ctx, 5, 40, '#232029', 26, 2);
        // Tall faceted standing megalith spire rising out of plinth
        px(ctx, 12, 14, '#4a4654', 12, 23);
        px(ctx, 13, 10, '#5d5869', 10, 26);
        px(ctx, 15, 6, '#757085', 6, 29);
        px(ctx, 17, 3, '#9791ab', 2, 7);
        // Sunlit left bevel + shaded right bevel
        px(ctx, 13, 12, '#8b859e', 2, 23);
        px(ctx, 21, 14, '#36323d', 3, 22);
        // Flanking smaller angled crystal outcrops rooted into the plinth
        px(ctx, 6, 26, '#433f4d', 6, 13);
        px(ctx, 7, 23, glowMid, 3, 6);
        px(ctx, 7, 23, glowHi, 1, 4);
        px(ctx, 24, 25, '#3a3645', 6, 14);
        px(ctx, 26, 22, glowDark, 3, 7);
        px(ctx, 26, 22, glowMid, 2, 4);
        // Carved glowing arcane rune sigil etched vertically down the monolith center
        px(ctx, 17, 11, glowDark, 2, 20);
        px(ctx, 17, 12, glowMid, 2, 17);
        px(ctx, 14, 16, glowMid, 8, 2);
        px(ctx, 15, 23, glowMid, 6, 2);
        px(ctx, 17, 13, glowHi, 1, 14);
        px(ctx, 17, 16, '#ffffff', 2, 2);
        // Tiny levitating runic crystal fleck near apex (intentionally floating magic!)
        px(ctx, 11, 8, glowMid, 2, 2);
        px(ctx, 24, 10, glowHi, 2, 2);
      }),
      '#1c140f'
    );

  obj.set('rune_essence', makeRuneSpire(false));
  obj.set('pure_essence', makeRuneSpire(true));
  obj.set(
    'rune_essence_depleted',
    applyPixelOutline(
      makeCanvas(36, 44, (ctx) => {
        px(ctx, 5, 38, '#232029', 26, 4);
        px(ctx, 8, 35, '#36333f', 20, 6);
        px(ctx, 12, 27, '#4a4654', 12, 11);
        px(ctx, 14, 25, '#5d5869', 8, 5);
        px(ctx, 17, 28, '#64748b', 2, 7);
        px(ctx, 5, 40, '#1e1b24', 26, 2);
      }),
      '#1c140f'
    )
  );

  // === SCULPTED 16-BIT ANCIENT RUNIC ALTAR (44x44, 2 animated frames — heavy grounded temple dais!) ===
  const makeRuneAltar = (frame: 0 | 1) =>
    applyPixelOutline(
      makeCanvas(44, 44, (ctx) => {
        const bob = frame === 1 ? -1 : 0;
        // Grand 2-tier carved temple dais seated flush down to row 41 (outline 42!)
        px(ctx, 3, 35, '#292633', 38, 7);
        px(ctx, 4, 34, '#3a3647', 36, 7);
        px(ctx, 5, 34, '#565169', 34, 3);
        px(ctx, 3, 40, '#221f2b', 38, 2);
        px(ctx, 8, 26, '#3e3a4a', 28, 10);
        px(ctx, 9, 26, '#645f75', 26, 3);
        // Engraved glowing arcane band around altar table
        px(ctx, 11, 30, '#7e22ce', 22, 2);
        px(ctx, 14, 30, '#c084fc', 16, 1);
        px(ctx, 19, 30, '#e0f2fe', 6, 1);
        // 4 corner carved runestone pillars with glowing tips
        for (const [px0, py0] of [[6, 23], [33, 23], [8, 31], [31, 31]]) {
          px(ctx, px0, py0, '#474354', 5, 10);
          px(ctx, px0 + 1, py0, '#6e6880', 2, 8);
          px(ctx, px0 + 1, py0 - 2, frame === 0 ? '#a855f7' : '#38bdf8', 3, 2);
          px(ctx, px0 + 2, py0 - 2, '#ffffff', 1, 1);
        }
        // Levitating diamond-cut glowing arcane obelisk crystal above the altar!
        px(ctx, 18, 9 + bob, '#6d28d9', 8, 12);
        px(ctx, 19, 6 + bob, '#a855f7', 6, 16);
        px(ctx, 21, 4 + bob, '#38bdf8', 2, 20);
        px(ctx, 20, 9 + bob, '#e9d5ff', 4, 9);
        px(ctx, 21, 11 + bob, '#ffffff', 2, 5);
        // Floating orbiting arcane sparks
        px(ctx, frame === 0 ? 13 : 14, 13 - bob, '#7dd3fc', 2, 2);
        px(ctx, frame === 0 ? 29 : 28, 15 + bob, '#e879f9', 2, 2);
      }),
      '#1c140f'
    );

  obj.set('rune_altar_0', makeRuneAltar(0));
  obj.set('rune_altar_1', makeRuneAltar(1));

  // === SCULPTED 16-BIT FLETCHING WORKBENCH (44x38 — oak bench with strung bow, feathered arrows & vice) ===
  obj.set(
    'fletching_bench',
    applyPixelOutline(
      makeCanvas(44, 38, (ctx) => {
        // Grounded heavy oak bench legs & lower cross-stretcher flush at y=35
        px(ctx, 5, 22, '#5c3317', 5, 14);
        px(ctx, 6, 22, '#7c4722', 2, 13);
        px(ctx, 34, 22, '#5c3317', 5, 14);
        px(ctx, 35, 22, '#7c4722', 2, 13);
        px(ctx, 9, 29, '#4a2711', 26, 3);
        px(ctx, 10, 29, '#6b3b1b', 24, 1);
        // Thick planed cedar workbench top
        px(ctx, 3, 15, '#6b3a19', 38, 8);
        px(ctx, 4, 15, '#a16227', 36, 5);
        px(ctx, 5, 16, '#c88a4b', 34, 2);
        px(ctx, 4, 21, '#4a2711', 36, 2);
        // Left: Iron bowyer clamp & strung ashwood recurve bow resting on tabletop
        px(ctx, 6, 12, '#475569', 4, 5);
        px(ctx, 7, 12, '#94a3b8', 2, 3);
        px(ctx, 10, 10, '#78350f', 12, 2);
        px(ctx, 8, 12, '#b45309', 4, 2);
        px(ctx, 20, 12, '#b45309', 4, 2);
        px(ctx, 10, 14, '#e2e8f0', 12, 1); // taut bowstring
        // Center: Bright emerald-fletched arrows + whittling knife
        px(ctx, 24, 12, '#d97706', 8, 2);
        px(ctx, 23, 11, '#2dd4bf', 3, 3);
        px(ctx, 31, 12, '#cbd5e1', 3, 2);
        px(ctx, 25, 17, '#94a3b8', 5, 2);
        px(ctx, 30, 17, '#78350f', 3, 2);
        // Right: Quiver bucket overflowing with white & teal fletching feathers
        px(ctx, 33, 10, '#5c3317', 6, 9);
        px(ctx, 34, 11, '#854d0e', 4, 7);
        px(ctx, 34, 7, '#f8fafc', 2, 4);
        px(ctx, 36, 6, '#2dd4bf', 2, 5);
        px(ctx, 37, 8, '#fde68a', 2, 3);
        // Lower shelf log stack
        px(ctx, 14, 25, '#78350f', 16, 4);
        px(ctx, 15, 26, '#a16227', 14, 2);
      }),
      '#1c140f'
    )
  );

  // === SCULPTED 16-BIT JEWELER & CRAFTING BENCH (44x38 — mahogany table, brass loupe lamp, gems & velvet tray) ===
  obj.set(
    'crafting_bench',
    applyPixelOutline(
      makeCanvas(44, 38, (ctx) => {
        // Grounded polished mahogany legs & tool drawer box
        px(ctx, 5, 22, '#4c1d24', 5, 14);
        px(ctx, 6, 22, '#702a34', 2, 13);
        px(ctx, 34, 22, '#4c1d24', 5, 14);
        px(ctx, 35, 22, '#702a34', 2, 13);
        px(ctx, 10, 23, '#3b151a', 24, 7);
        px(ctx, 11, 24, '#5c222a', 22, 5);
        px(ctx, 16, 26, '#fbbf24', 3, 2); // brass drawer pull
        px(ctx, 25, 26, '#fbbf24', 3, 2);
        // Smooth velvet-inset jeweler tabletop
        px(ctx, 3, 15, '#5c222a', 38, 8);
        px(ctx, 4, 15, '#88333f', 36, 5);
        px(ctx, 5, 16, '#a84452', 34, 2);
        // Velvet gem-cutting tray (center-left) holding sparkling Sapphire, Emerald, Ruby & Gold Ring!
        px(ctx, 8, 13, '#1e293b', 16, 6);
        px(ctx, 9, 14, '#312e81', 14, 4);
        px(ctx, 10, 15, '#38bdf8', 2, 2); // Sapphire
        px(ctx, 13, 15, '#22c55e', 2, 2); // Emerald
        px(ctx, 16, 15, '#ef4444', 2, 2); // Ruby
        px(ctx, 19, 14, '#fbbf24', 3, 3); // Gold ring
        px(ctx, 20, 15, '#312e81', 1, 1);
        // Brass jeweler's magnifier lamp glowing warmly on left corner
        px(ctx, 5, 9, '#b45309', 2, 7);
        px(ctx, 6, 8, '#f59e0b', 5, 2);
        px(ctx, 9, 9, '#fef08a', 4, 3);
        px(ctx, 10, 10, '#ffffff', 2, 1);
        // Right: Rolled royal-purple silk & tanned leather bolt + silver shears
        px(ctx, 26, 12, '#6d28d9', 11, 5);
        px(ctx, 27, 13, '#a855f7', 9, 2);
        px(ctx, 28, 11, '#b45309', 8, 2);
        px(ctx, 34, 13, '#f8fafc', 3, 3);
      }),
      '#1c140f'
    )
  );

  // === WAVE 2: WAYFARING TRAIL POST (40x44, 2 frames — mossy runed stone cairn + fluttering emerald pennant) ===
  const makeWayfaringPost = (frame: 0 | 1) =>
    applyPixelOutline(
      makeCanvas(40, 44, (ctx) => {
        // Grounded mossy cobblestone pedestal
        px(ctx, 10, 34, '#475569', 20, 7);
        px(ctx, 11, 34, '#64748b', 18, 3);
        px(ctx, 12, 32, '#94a3b8', 16, 3);
        px(ctx, 11, 35, '#22c55e', 4, 2); // mossy tuft
        px(ctx, 25, 36, '#16a34a', 4, 2);
        // Tall carved trail waystone & wooden trailpost
        px(ctx, 17, 7, '#6b3a19', 4, 27);
        px(ctx, 18, 7, '#a16227', 2, 26);
        px(ctx, 16, 5, '#fbbf24', 6, 3); // golden finial cap
        // Fluttering emerald Wayfarer pennant (2-frame breeze)
        px(ctx, 21, 9, '#047857', 12, 8);
        px(ctx, 21, 10, '#10b981', 11, 5);
        px(ctx, 22, 11, '#6ee7b7', 8, 2);
        px(ctx, 32, 10 + frame, '#059669', 5, 5);
        px(ctx, 35, 11 + frame, '#34d399', 3, 3);
        // Golden compass chevron painted on pennant
        px(ctx, 25, 11, '#fef08a', 2, 3);
        px(ctx, 27, 12, '#fde047', 2, 1);
        // Timber vaulting bar extending left for visual obstacle cue
        px(ctx, 5, 22, '#5c3317', 13, 4);
        px(ctx, 6, 22, '#9a5b25', 11, 2);
        px(ctx, 6, 25, '#5c3317', 3, 13);
        px(ctx, 7, 25, '#7c4722', 1, 12);
        // Emerald rune glow on base stone
        px(ctx, 17, 35, frame === 0 ? '#34d399' : '#6ee7b7', 6, 2);
      }),
      '#14211b'
    );
  obj.set('wayfaring_course_0', makeWayfaringPost(0));
  obj.set('wayfaring_course_1', makeWayfaringPost(1));

  // === WAVE 2: FARM PLOT (48x38 — timber-framed garden soil bed in empty / growing / ready states) ===
  const makeFarmPlot = (stage: 'empty' | 'growing' | 'ready') =>
    applyPixelOutline(
      makeCanvas(48, 38, (ctx) => {
        // Raised oak garden bed frame
        px(ctx, 3, 12, '#5c3317', 42, 23);
        px(ctx, 4, 12, '#8b5226', 40, 3);
        px(ctx, 4, 32, '#4a2711', 40, 3);
        // Corner wooden posts
        px(ctx, 2, 10, '#6b3a19', 4, 6);
        px(ctx, 42, 10, '#6b3a19', 4, 6);
        px(ctx, 2, 30, '#5c3317', 4, 6);
        px(ctx, 42, 30, '#5c3317', 4, 6);
        // Rich dark tilled loam soil + plowed furrows
        px(ctx, 6, 15, '#4c2d19', 36, 17);
        for (let row = 0; row < 3; row++) {
          const ry = 17 + row * 5;
          px(ctx, 8, ry, '#361f10', 32, 2);
          px(ctx, 9, ry - 1, '#683f23', 30, 1);
        }
        if (stage === 'growing') {
          // Fresh green sprouts across all 3 furrows
          for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 4; col++) {
              const sx = 10 + col * 8;
              const sy = 15 + row * 5;
              px(ctx, sx, sy, '#15803d', 3, 3);
              px(ctx, sx + 1, sy - 2, '#4ade80', 3, 3);
              px(ctx, sx - 1, sy - 1, '#86efac', 2, 2);
            }
          }
        } else if (stage === 'ready') {
          // Lush golden wheat, ruby berries & starlight blossoms overflowing the garden bed!
          for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 4; col++) {
              const sx = 10 + col * 8;
              const sy = 13 + row * 5;
              px(ctx, sx, sy + 2, '#15803d', 4, 4);
              px(ctx, sx - 1, sy, '#22c55e', 5, 3);
              px(ctx, sx, sy - 3, '#facc15', 4, 4);
              px(ctx, sx + 1, sy - 4, '#fef08a', 2, 2);
              if ((row + col) % 2 === 0) {
                px(ctx, sx + 2, sy - 1, '#fb7185', 2, 2);
              }
            }
          }
        }
      }),
      '#1e140c'
    );
  obj.set('farm_plot_empty', makeFarmPlot('empty'));
  obj.set('farm_plot_growing', makeFarmPlot('growing'));
  obj.set('farm_plot_ready', makeFarmPlot('ready'));

  // === WAVE 2: RANCH PASTURE PEN (50x42 — cozy cedar-fenced pasture with hay, water trough & happy livestock) ===
  const makeRanchPen = (stage: 'empty' | 'occupied' | 'ready') =>
    applyPixelOutline(
      makeCanvas(50, 42, (ctx) => {
        // Lush clover pasture grass inside pen
        px(ctx, 5, 13, '#3f7d2e', 40, 24);
        px(ctx, 7, 15, '#529b3b', 36, 20);
        // Back fence rail & posts
        px(ctx, 3, 10, '#6b3a19', 44, 3);
        px(ctx, 4, 10, '#a16227', 42, 1);
        for (const fx of [3, 16, 30, 43]) {
          px(ctx, fx, 7, '#5c3317', 4, 9);
          px(ctx, fx + 1, 7, '#8b5226', 2, 8);
        }
        // Golden hay bale & wooden water trough inside
        px(ctx, 8, 16, '#ca8a04', 9, 6);
        px(ctx, 9, 16, '#facc15', 7, 3);
        px(ctx, 11, 16, '#92400e', 1, 6);
        px(ctx, 32, 15, '#5c3317', 10, 5);
        px(ctx, 33, 16, '#38bdf8', 8, 3);
        px(ctx, 34, 16, '#bae6fd', 4, 1);

        if (stage !== 'empty') {
          // Cozy fluffy sheep / meadow animal happily grazing inside!
          px(ctx, 19, 21, '#f8fafc', 11, 8);
          px(ctx, 20, 19, '#ffffff', 9, 3);
          px(ctx, 21, 28, '#475569', 2, 4);
          px(ctx, 27, 28, '#475569', 2, 4);
          px(ctx, 16, 22, '#334155', 4, 5); // cute face
          px(ctx, 17, 23, '#f8fafc', 1, 1); // bright eye
          // Little golden hen beside it
          px(ctx, 33, 25, '#fef3c7', 6, 5);
          px(ctx, 34, 24, '#ef4444', 2, 2); // tiny red comb
          px(ctx, 38, 26, '#f97316', 2, 2); // beak
        }
        if (stage === 'ready') {
          // Overflowing golden homestead produce basket at front gate!
          px(ctx, 10, 25, '#92400e', 8, 7);
          px(ctx, 11, 26, '#d97706', 6, 5);
          px(ctx, 11, 24, '#fef9c3', 3, 3); // fresh egg
          px(ctx, 14, 23, '#facc15', 3, 3); // honeycomb / wool
          px(ctx, 13, 21, '#fde047', 2, 2); // sparkle
        }
        // Front fence rail & gate posts (drawn in front for crisp depth)
        px(ctx, 3, 32, '#6b3a19', 44, 3);
        px(ctx, 4, 32, '#a16227', 42, 1);
        for (const fx of [3, 18, 29, 43]) {
          px(ctx, fx, 29, '#5c3317', 4, 10);
          px(ctx, fx + 1, 29, '#8b5226', 2, 9);
        }
      }),
      '#1e140c'
    );
  obj.set('ranch_pen_empty', makeRanchPen('empty'));
  obj.set('ranch_pen_occupied', makeRanchPen('occupied'));
  obj.set('ranch_pen_ready', makeRanchPen('ready'));

  // === SCULPTED 16-BIT BLACKSMITH SMELTER KILN & HORNED ANVIL (46x42, 2 frames — heavy grounded hearth slab!) ===
  const makeAnvilForge = (frame: 0 | 1) =>
    applyPixelOutline(
      makeCanvas(46, 42, (ctx) => {
        // Shared grounded stone hearth plinth flush down to row 39 (outline 40 — zero hover gap!)
        px(ctx, 3, 37, '#292522', 21, 3);
        px(ctx, 25, 37, '#332012', 17, 3);
        // Left: Stone-brick smelter furnace + chimney stack
        px(ctx, 4, 15, '#47423e', 18, 25);
        px(ctx, 5, 15, '#66605a', 16, 4);
        px(ctx, 4, 38, '#2b2724', 18, 2);
        // Tapered stone chimney on top
        px(ctx, 8, 5, '#4f4a45', 10, 11);
        px(ctx, 9, 5, '#706a63', 4, 10);
        px(ctx, 7, 4, '#3b3632', 12, 2);
        px(ctx, 7, 11, '#2e2b29', 12, 2); // iron chimney band
        // Masonry mortar detail
        px(ctx, 5, 20, '#332e2b', 16, 1);
        px(ctx, 12, 16, '#332e2b', 1, 4);
        // Arched roaring molten firebox!
        px(ctx, 7, 24, '#1c140f', 12, 14);
        px(ctx, 8, 26, '#dc2626', 10, 11);
        px(ctx, 9, 27 - frame, '#f97316', 8, 10 + frame);
        px(ctx, 10, 30 - frame, '#facc15', 6, 7 + frame);
        px(ctx, 11, 33, '#fef9c3', 4, 4);
        // Right: Oak timber anvil block + heavy horned dark-iron blacksmith anvil seated flush at row 39!
        px(ctx, 26, 29, '#543218', 15, 11);
        px(ctx, 27, 29, '#7a4b26', 11, 10);
        px(ctx, 26, 38, '#331d0d', 15, 2);
        px(ctx, 26, 34, '#333740', 15, 2); // iron barrel hoop around stump
        // Anvil base, waist & horned steel striking top
        px(ctx, 25, 26, '#2b303a', 17, 4);
        px(ctx, 28, 22, '#3b4250', 11, 5);
        px(ctx, 23, 17, '#4b5563', 20, 6);
        px(ctx, 21, 18, '#64748b', 4, 3); // tapered anvil horn left
        px(ctx, 24, 17, '#94a3b8', 18, 2); // gleaming steel face
        px(ctx, 25, 17, '#e2e8f0', 14, 1);
        // Glowing heated orange iron ingot resting on the anvil!
        px(ctx, 29, 15, '#ea580c', 8, 2);
        px(ctx, 30, 15, frame === 0 ? '#fde047' : '#fb923c', 5, 1);
      }),
      '#1c140f'
    );

  obj.set('anvil_0', makeAnvilForge(0));
  obj.set('anvil_1', makeAnvilForge(1));

  // === SCULPTED 16-BIT QUARRY BLAST SMELTER FURNACE + ORE HOPPER + CAST-IRON INGOT MOLD TABLE (64x48, 2 frames!) ===
  const makeBlastSmelter = (frame: 0 | 1) =>
    applyPixelOutline(
      makeCanvas(64, 48, (ctx) => {
        // Shared heavy soot-darkened granite hearth foundation flush down to row 45 (outline 46!)
        px(ctx, 3, 42, '#23201e', 58, 4);
        px(ctx, 4, 41, '#36312d', 56, 3);
        // Far-Left: Iron-bound Ore & Coal Feed Hopper (x=4..16)
        px(ctx, 5, 28, '#44403c', 12, 16);
        px(ctx, 6, 28, '#57534e', 10, 3);
        px(ctx, 5, 42, '#292524', 12, 2);
        px(ctx, 6, 23, '#1c1917', 10, 6); // coal pile
        px(ctx, 7, 22, '#e08245', 3, 3); // raw copper ore chunk
        px(ctx, 11, 23, '#38bdf8', 3, 2); // raw mithril ore chunk
        px(ctx, 8, 25, '#f97316', 2, 2); // hot starter coal
        // Center: Towering Industrial Stone-Brick Blast Smelter Kiln + Tall Twin-Banded Chimney (x=18..40)
        px(ctx, 18, 14, '#3d3834', 22, 30);
        px(ctx, 19, 14, '#5c554f', 20, 4);
        px(ctx, 18, 42, '#262220', 22, 2);
        // Tall tapered blast chimney rising to row 3
        px(ctx, 23, 3, '#47423e', 12, 12);
        px(ctx, 24, 3, '#6b645c', 5, 11);
        px(ctx, 21, 2, '#332f2c', 16, 2);
        px(ctx, 22, 8, '#1e293b', 14, 2); // heavy riveted iron blast band
        px(ctx, 18, 19, '#1e293b', 22, 2); // mid furnace iron strap
        // Mortar lines
        px(ctx, 19, 25, '#2b2724', 20, 1);
        px(ctx, 29, 15, '#2b2724', 1, 4);
        // Wide roaring molten blast firebox + bubbling slag spout!
        px(ctx, 21, 26, '#140e0b', 16, 16);
        px(ctx, 22, 28, '#b91c1c', 14, 13);
        px(ctx, 23, 29 - frame, '#f97316', 12, 12 + frame);
        px(ctx, 25, 32 - frame, '#facc15', 8, 9 + frame);
        px(ctx, 27, 35, '#fef9c3', 4, 6);
        // Cast-iron crucible pouring spout jutting right from furnace belly
        px(ctx, 37, 32, '#334155', 5, 4);
        px(ctx, 38, 33, frame === 0 ? '#f97316' : '#fde047', 4, 2);
        // Right: Cast-Iron Ingot Mold Casting Table (x=42..60) with glowing freshly poured bars!
        px(ctx, 43, 30, '#4a2b16', 16, 14);
        px(ctx, 44, 30, '#6e4223', 14, 12);
        px(ctx, 42, 28, '#334155', 18, 5); // thick cast-iron casting slab top
        px(ctx, 43, 28, '#64748b', 16, 2);
        // 2 recessed bar mold channels with glowing molten orange-gold bars cooling inside!
        px(ctx, 45, 29, '#1e293b', 5, 3);
        px(ctx, 46, 29, '#ea580c', 3, 2);
        px(ctx, 46, 29, frame === 0 ? '#fde047' : '#fb923c', 2, 1);
        px(ctx, 52, 29, '#1e293b', 5, 3);
        px(ctx, 53, 29, '#f59e0b', 3, 2);
        px(ctx, 53, 29, '#fef08a', 2, 1);
        // Iron legs & lower shelf holding cooled bronze/iron ingots
        px(ctx, 44, 38, '#543218', 14, 2);
        px(ctx, 46, 36, '#e08245', 4, 2);
        px(ctx, 52, 36, '#cbd5e1', 4, 2);
      }),
      '#1c140f'
    );

  obj.set('smelter_0', makeBlastSmelter(0));
  obj.set('smelter_1', makeBlastSmelter(1));

  // === SCULPTED 16-BIT ALCHEMIST CAULDRON OVER HEARTH EMBERS (36x36, 2 frames — flush stone fire-ring!) ===
  const makeCauldron = (frame: 0 | 1, includeRestingLadle = true) =>
    applyPixelOutline(
      makeCanvas(36, 36, (ctx) => {
        // Flat grounded stone hearth ring & crackling embers down to row 33 (outline 34!)
        px(ctx, 7, 30, '#36312d', 22, 4);
        px(ctx, 9, 29, '#524b44', 18, 4);
        px(ctx, 7, 32, '#24201d', 22, 2);
        px(ctx, 11, 29, '#dc2626', 14, 3);
        px(ctx, 13, 29, frame === 0 ? '#f97316' : '#facc15', 10, 2);
        px(ctx, 15, 30, '#fef08a', 6, 1);
        // Wrought-iron cauldron legs planted directly into hearth stones
        px(ctx, 10, 27, '#1e222b', 3, 6);
        px(ctx, 23, 27, '#1e222b', 3, 6);
        // Rounded cast-iron cauldron belly + iron handles
        fillPixelEllipse(ctx, 18, 21, 10, 8, '#1e2430');
        fillPixelEllipse(ctx, 17, 20, 8, 6, '#334155');
        px(ctx, 11, 17, '#64748b', 2, 6); // curved metallic sheen
        px(ctx, 7, 17, '#334155', 3, 4); // left iron handle ring
        px(ctx, 26, 17, '#334155', 3, 4); // right iron handle ring
        // Thick rolled iron cauldron rim
        fillPixelEllipse(ctx, 18, 13, 10, 4, '#293242');
        fillPixelEllipse(ctx, 18, 12, 9, 3, '#475569');
        // Glowing bubbling emerald alchemy brew inside!
        fillPixelEllipse(ctx, 18, 12, 7, 2, '#16a34a');
        px(ctx, 13, 11, '#4ade80', 10, 2);
        px(ctx, frame === 0 ? 14 : 18, 10, '#bbf7d0', 3, 2);
        px(ctx, frame === 0 ? 20 : 15, 11, '#86efac', 2, 2);
        if (includeRestingLadle) {
          // Resting wooden stirring ladle angled out of the cauldron when idle
          px(ctx, 21, 6, '#7a4b26', 2, 7);
          px(ctx, 22, 4, '#a66b38', 2, 4);
        }
        // Tiny corked ruby & sapphire potion vials resting flush on ground beside hearth
        px(ctx, 4, 28, '#ef4444', 3, 6);
        px(ctx, 5, 27, '#b8864d', 1, 1);
        px(ctx, 5, 29, '#fca5a5', 1, 2);
        px(ctx, 29, 29, '#38bdf8', 3, 5);
        px(ctx, 30, 28, '#b8864d', 1, 1);
      }),
      '#1c140f'
    );

  obj.set('cauldron_0', makeCauldron(0, true));
  obj.set('cauldron_1', makeCauldron(1, true));
  obj.set('cauldron_active_0', makeCauldron(0, false));
  obj.set('cauldron_active_1', makeCauldron(1, false));

  // === SCULPTED 16-BIT BOTANICAL HERB BUSHES (32x32 — rooted soil bed flush at row 29!) ===
  const makeHerbBush = (
    blossomDark: string,
    blossomMid: string,
    blossomHi: string,
    leafDeep = '#1a3f1e',
    leafDark = '#2d6329',
    leafMid = '#4f9136',
    leafHi = '#8cc752'
  ) =>
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Warm grounded humus mound & woody herb stems flush to row 29 (outline 30!)
        px(ctx, 7, 27, OAK_WOOD.deep, 18, 3);
        px(ctx, 9, 26, OAK_WOOD.dark, 14, 3);
        px(ctx, 11, 25, OAK_WOOD.mid, 10, 2);
        px(ctx, 14, 22, OAK_WOOD.dark, 4, 5);
        px(ctx, 15, 22, OAK_WOOD.mid, 2, 4);

        // Deep shadowed lower foliage base with scalloped leaf tips
        px(ctx, 6, 22, leafDeep, 8, 5);
        px(ctx, 18, 22, leafDeep, 8, 5);
        px(ctx, 10, 20, leafDeep, 12, 7);
        // Radiating arched pointed botanical fronds (left, right, upper-left, upper-right, crown)
        // Left sweeping frond
        px(ctx, 5, 21, leafDark, 6, 4);
        px(ctx, 4, 22, leafMid, 3, 2);
        px(ctx, 6, 20, leafMid, 5, 3);
        px(ctx, 7, 19, leafHi, 3, 1);
        // Right sweeping frond
        px(ctx, 21, 21, leafDark, 6, 4);
        px(ctx, 25, 22, leafDark, 3, 2);
        px(ctx, 20, 20, leafMid, 5, 3);
        px(ctx, 21, 19, leafHi, 2, 1);
        // Mid-left & mid-right arched botanical rosettes
        px(ctx, 8, 15, leafDark, 7, 7);
        px(ctx, 9, 14, leafMid, 5, 6);
        px(ctx, 9, 13, leafHi, 3, 2);
        px(ctx, 17, 15, leafDark, 7, 7);
        px(ctx, 18, 14, leafMid, 5, 6);
        px(ctx, 19, 14, leafHi, 3, 2);
        // Tall central herb plume & curled sunlit leaf tips
        px(ctx, 12, 12, leafDark, 8, 11);
        px(ctx, 13, 11, leafMid, 6, 9);
        px(ctx, 13, 10, leafHi, 4, 3);
        px(ctx, 15, 9, leafHi, 2, 2);
        // Organic shaded leaf crevices so the clump reads as distinct fronds (not a smooth blob!)
        px(ctx, 11, 20, leafDeep, 2, 3);
        px(ctx, 19, 20, leafDeep, 2, 3);
        px(ctx, 15, 17, leafDeep, 2, 2);
        px(ctx, 13, 24, leafDark, 6, 2);

        // Sculpted cross-petal herb blossoms at varied organic heights
        const drawPetalStar = (bx: number, by: number, large: boolean) => {
          if (large) {
            px(ctx, bx - 1, by, blossomDark, 5, 2);
            px(ctx, bx, by - 1, blossomMid, 3, 3);
            px(ctx, bx - 1, by, blossomMid, 1, 1);
            px(ctx, bx, by - 1, blossomHi, 2, 1);
            px(ctx, bx + 1, by, '#fffef0', 1, 1);
          } else {
            px(ctx, bx, by, blossomDark, 3, 2);
            px(ctx, bx, by - 1, blossomMid, 3, 2);
            px(ctx, bx, by - 1, blossomHi, 1, 1);
            px(ctx, bx + 1, by, '#fffef0', 1, 1);
          }
        };
        drawPetalStar(15, 11, true);
        drawPetalStar(9, 16, false);
        drawPetalStar(21, 15, false);
        drawPetalStar(13, 20, false);
        drawPetalStar(20, 21, false);
      }),
      WORLD_INK.primary
    );

  obj.set('herb_sunleaf', makeHerbBush('#659418', '#c8eb49', '#fefce8', '#1a3f1e', '#2d6329', '#4f9136', '#8cc752'));
  obj.set('herb_moonpetal', makeHerbBush('#1b6fa3', '#7dd3fc', '#f0f9ff', '#143842', '#215961', '#3d8a87', '#8ce3d5'));
  obj.set('herb_emberroot', makeHerbBush('#b83e12', '#fb923c', '#fef08a', '#2b3614', '#47611d', '#73962c', '#bce05a'));
  obj.set('herb_saffron', makeHerbBush('#b0720c', '#facc15', '#fefce8', '#234214', '#3c6b20', '#679c32', '#b0d95f'));
  obj.set('herb_frostbloom', makeHerbBush('#157594', '#67e8f9', '#ffffff', '#133747', '#1f5a73', '#3f8da8', '#9ee4f5'));
  obj.set('herb_emberbloom', makeHerbBush('#b91c1c', '#f97316', '#fef08a', '#36190c', '#632f15', '#9c4e1f', '#e09234'));
  obj.set(
    'herb_depleted',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 7, 27, OAK_WOOD.deep, 18, 3);
        px(ctx, 9, 26, OAK_WOOD.dark, 14, 2);
        px(ctx, 11, 26, OAK_WOOD.mid, 8, 1);
        // Fresh tiny regrowing 2-leaf botanical sprout
        px(ctx, 15, 22, MOSS_GREEN.deep, 2, 5);
        px(ctx, 15, 22, MOSS_GREEN.dark, 1, 4);
        px(ctx, 11, 20, MOSS_GREEN.dark, 4, 2);
        px(ctx, 12, 19, MOSS_GREEN.lit, 2, 2);
        px(ctx, 17, 20, MOSS_GREEN.dark, 4, 2);
        px(ctx, 18, 19, MOSS_GREEN.mid, 2, 2);
      }),
      WORLD_INK.primary
    )
  );

  return obj;
}

/**
 * 32x32 Knight Auto-Attack Frame: Forward lunge swinging gleaming broadsword horizontally forward!
 */
function drawKnightAttack32(): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    const steel = '#dce3ee';
    const steelHi = '#f5f9ff';
    const steelMid = '#b8c4d6';
    const boot = '#4a3322';
    const bootHi = '#694a33';

    // Wide athletic lunge stance anchored flush on bottom row 30-31
    px(ctx, 8, 23, steel, 4, 4);
    px(ctx, 7, 27, boot, 5, 4);
    px(ctx, 7, 27, bootHi, 4, 1);
    px(ctx, 18, 22, steel, 4, 5);
    px(ctx, 18, 22, steelHi, 1, 5);
    px(ctx, 18, 27, boot, 5, 4);
    px(ctx, 18, 27, bootHi, 4, 1);

    // Leaning royal-blue gilded surcoat
    px(ctx, 10, 14, '#3f5b85', 12, 9);
    px(ctx, 11, 14, '#5172a3', 9, 5);
    px(ctx, 13, 17, '#f5d269', 6, 2);
    px(ctx, 10, 20, '#4d3220', 12, 2);
    px(ctx, 14, 20, '#f2ca5c', 4, 2);

    // Gold pauldrons + matching steel arms (right arm lunging straight forward!)
    px(ctx, 7, 14, '#d9a434', 4, 3);
    px(ctx, 7, 14, '#f7d972', 3, 1);
    px(ctx, 7, 17, steel, 3, 4);
    px(ctx, 20, 14, '#d9a434', 4, 3);
    px(ctx, 21, 14, '#f7d972', 3, 1);
    px(ctx, 21, 16, steel, 5, 3);
    px(ctx, 21, 16, steelHi, 4, 1);

    // Plumed helm leaning slightly forward
    px(ctx, 12, 4, '#d9a434', 8, 3);
    px(ctx, 13, 3, '#f7d972', 6, 2);
    px(ctx, 10, 6, steel, 12, 8);
    px(ctx, 9, 8, steel, 14, 5);
    px(ctx, 11, 6, steelHi, 6, 2);
    px(ctx, 20, 8, steelMid, 3, 5);
    px(ctx, 11, 12, steelMid, 10, 2);
    px(ctx, 11, 9, '#2a303b', 10, 2);
    px(ctx, 13, 9, '#15181f', 2, 2);
    px(ctx, 19, 9, '#15181f', 2, 2);
    px(ctx, 16, 9, steel, 2, 2);

    // Kite shield braced tightly on left flank
    px(ctx, 1, 16, '#f5d269', 7, 2);
    px(ctx, 1, 18, '#e3b242', 7, 5);
    px(ctx, 2, 23, '#c99328', 5, 2);
    px(ctx, 3, 25, '#b37e1e', 3, 2);
    px(ctx, 2, 17, '#c9382e', 5, 6);
    px(ctx, 4, 18, '#fae084', 1, 5);
    px(ctx, 3, 20, '#f5d269', 3, 1);

    // Broadsword swept horizontally forward with crisp motion slash!
    px(ctx, 24, 15, '#4a2e1b', 2, 4);
    px(ctx, 25, 14, '#f7d972', 2, 7);
    px(ctx, 27, 15, '#ffffff', 5, 2);
    px(ctx, 27, 17, '#dbe4f2', 4, 2);
    px(ctx, 27, 19, '#91a1b8', 3, 1);
    // Gleaming curved slash gleam right above the swinging blade
    px(ctx, 26, 12, '#fff5b8', 4, 1);
    px(ctx, 29, 13, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#1c1511');
}

/**
 * 32x32 Knight Shield Block Pose: Kite shield hoisted squarely across the front in defensive guard!
 */
function drawKnightBlock32(): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    const steel = '#dce3ee';
    const steelHi = '#f5f9ff';
    const steelMid = '#b8c4d6';
    const boot = '#4a3322';
    const bootHi = '#694a33';

    // Braced grounded stance
    px(ctx, 10, 23, steel, 4, 4);
    px(ctx, 9, 27, boot, 5, 4);
    px(ctx, 9, 27, bootHi, 4, 1);
    px(ctx, 18, 23, steel, 4, 4);
    px(ctx, 18, 27, boot, 5, 4);
    px(ctx, 18, 27, bootHi, 4, 1);

    // Braced armor & helm peeking cleanly over the raised kite shield
    px(ctx, 10, 14, '#3f5b85', 12, 9);
    px(ctx, 7, 14, '#d9a434', 4, 3);
    px(ctx, 21, 14, '#d9a434', 4, 3);
    px(ctx, 22, 17, steel, 3, 5);
    // Sword held ready behind guard
    px(ctx, 26, 4, '#ffffff', 1, 13);
    px(ctx, 27, 5, '#dbe4f2', 1, 12);
    px(ctx, 24, 16, '#f7d972', 5, 2);
    px(ctx, 26, 18, '#4a2e1b', 2, 3);

    // Helm tucked down slightly behind shield rim
    px(ctx, 12, 4, '#d9a434', 8, 3);
    px(ctx, 13, 3, '#f7d972', 6, 2);
    px(ctx, 10, 6, steel, 12, 8);
    px(ctx, 9, 8, steel, 14, 5);
    px(ctx, 11, 6, steelHi, 6, 2);
    px(ctx, 20, 8, steelMid, 3, 5);
    px(ctx, 11, 9, '#2a303b', 10, 2);
    px(ctx, 12, 9, '#15181f', 2, 2);
    px(ctx, 18, 9, '#15181f', 2, 2);
    px(ctx, 15, 9, steel, 2, 2);

    // Prominent raised Gold-Rimmed Crimson Kite Shield front & center!
    px(ctx, 10, 13, '#f7d972', 12, 2);
    px(ctx, 10, 15, '#e3b242', 12, 7);
    px(ctx, 11, 22, '#c99328', 10, 2);
    px(ctx, 13, 24, '#b37e1e', 6, 2);
    px(ctx, 15, 26, '#9e6b16', 2, 2);
    px(ctx, 12, 15, '#c9382e', 8, 7);
    px(ctx, 12, 15, '#e65447', 4, 3);
    px(ctx, 13, 22, '#99221d', 6, 2);
    px(ctx, 15, 16, '#fff099', 2, 7);
    px(ctx, 13, 18, '#f5d269', 6, 2);
  });
  return applyPixelOutline(c, '#1c1511');
}

/**
 * 32x32 Wizard Auto-Attack Frame: Thrusting oak staff forward with blazing Fireball burst!
 */
function drawWizardAttack32(): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    // Pointed starlight hat leaning forward
    px(ctx, 13, 1, '#3268ab', 5, 2);
    px(ctx, 11, 3, '#2b5b96', 8, 3);
    px(ctx, 9, 6, '#234c80', 12, 3);
    px(ctx, 9, 8, '#e8bc4f', 12, 2);
    px(ctx, 13, 8, '#fff099', 4, 2);
    px(ctx, 5, 10, '#1f4473', 20, 2);
    px(ctx, 6, 10, '#3a75bd', 16, 1);

    // Face with fiery glow glint in eyes
    px(ctx, 10, 12, '#e6b896', 10, 5);
    px(ctx, 11, 13, '#f7d4b7', 7, 3);
    px(ctx, 12, 14, '#1b1817', 2, 2);
    px(ctx, 17, 14, '#1b1817', 2, 2);
    px(ctx, 12, 14, '#ffae42', 1, 1);
    px(ctx, 17, 14, '#ffae42', 1, 1);
    px(ctx, 12, 16, '#dbe6f5', 6, 2);

    // Billowing sapphire robes + right arm extended casting!
    px(ctx, 8, 17, '#27548a', 14, 11);
    px(ctx, 9, 17, '#356eb3', 10, 9);
    px(ctx, 13, 18, '#e8bc4f', 4, 10);
    px(ctx, 5, 18, '#2b5b96', 4, 6);
    px(ctx, 21, 17, '#356eb3', 5, 4);
    px(ctx, 21, 20, '#e8bc4f', 5, 1);
    px(ctx, 25, 18, '#f2cca8', 2, 2);
    px(ctx, 7, 26, '#3c7cc7', 16, 2);
    px(ctx, 8, 28, '#66aef5', 5, 1);
    px(ctx, 16, 28, '#66aef5', 5, 1);

    // Staff angled slightly forward with blazing Fireball erupting from the tip!
    px(ctx, 26, 15, '#6b4222', 2, 13);
    px(ctx, 26, 15, '#9c673b', 1, 12);
    px(ctx, 24, 13, '#e8bc4f', 6, 2);
    // Blazing orange-gold-white fireball flare at staff tip
    fillPixelEllipse(ctx, 27, 9, 4, 4, '#d9411e');
    fillPixelEllipse(ctx, 27, 9, 3, 3, '#ff8524');
    px(ctx, 26, 8, '#ffe66d', 3, 3);
    px(ctx, 27, 8, '#ffffff', 2, 2);
  });
  return applyPixelOutline(c, '#161b26');
}

/**
 * 32x32 Ranger Auto-Attack Frame: Full-draw recurve bow release firing an arrow forward!
 */
function drawRangerAttack32(): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    const leg = '#594a3c';
    const legHi = '#736150';
    const boot = '#422e1f';
    const bootHi = '#614530';

    // Planted archer shooting stance flush on row 30-31
    px(ctx, 9, 23, leg, 4, 4);
    px(ctx, 8, 27, boot, 5, 4);
    px(ctx, 8, 27, bootHi, 4, 1);
    px(ctx, 18, 22, leg, 4, 5);
    px(ctx, 18, 22, legHi, 1, 5);
    px(ctx, 18, 27, boot, 5, 4);
    px(ctx, 18, 27, bootHi, 4, 1);

    // Quiver & emerald cloak swept slightly back
    px(ctx, 5, 8, '#8c5a30', 3, 7);
    px(ctx, 4, 6, '#f2ede4', 2, 3);
    px(ctx, 6, 14, '#2b6136', 17, 9);
    px(ctx, 6, 14, '#3f874c', 4, 8);
    px(ctx, 10, 15, '#785031', 10, 8);
    px(ctx, 11, 15, '#946640', 6, 5);
    px(ctx, 10, 20, '#4a2f1a', 10, 2);
    px(ctx, 13, 20, '#f0c654', 4, 2);

    // Hooded head focused forward
    px(ctx, 10, 4, '#2e6638', 10, 2);
    px(ctx, 8, 6, '#3a7d46', 14, 8);
    px(ctx, 9, 6, '#54ab5e', 7, 3);
    px(ctx, 10, 8, '#ecc39e', 10, 6);
    px(ctx, 11, 9, '#f7d5b5', 7, 4);
    px(ctx, 13, 10, '#1f1b18', 2, 2);
    px(ctx, 18, 10, '#1f1b18', 2, 2);
    px(ctx, 9, 13, '#2b6136', 12, 2);
    px(ctx, 14, 13, '#f0c654', 2, 2);

    // Both arms in firing position: front arm extending recurve bow, draw hand pulling string!
    px(ctx, 20, 16, '#3f874c', 6, 3);
    px(ctx, 25, 16, '#f0c8a4', 2, 3);
    // Drawn bowstring angled back cleanly
    px(ctx, 24, 12, '#e6dfd1', 1, 4);
    px(ctx, 23, 16, '#e6dfd1', 1, 3);
    px(ctx, 24, 19, '#e6dfd1', 1, 4);
    // Extended curved recurve bow
    px(ctx, 25, 11, '#c99352', 2, 2);
    px(ctx, 27, 12, '#a87139', 2, 3);
    px(ctx, 28, 15, '#8f5b2c', 2, 5);
    px(ctx, 28, 16, '#d6a465', 1, 3);
    px(ctx, 27, 20, '#a87139', 2, 3);
    px(ctx, 25, 22, '#c99352', 2, 2);
    // Arrow launching off the bow!
    px(ctx, 23, 17, '#a8e882', 8, 1);
    px(ctx, 29, 16, '#ffffff', 3, 3);
  });
  return applyPixelOutline(c, '#181f16');
}

export class SpriteAtlas {
  private _initialized = false;
  private _tileAtlas!: TileAtlas;
  private _sceneryAtlas!: SceneryAtlas;
  private readonly _tiles = new Map<TileType, HTMLCanvasElement>();
  private readonly _classes = new Map<ClassId, HTMLCanvasElement>();
  private readonly _classFrames = new Map<ClassId, HTMLCanvasElement[]>();
  private readonly _classAttackFrames = new Map<ClassId, HTMLCanvasElement>();
  private _knightBlockSprite!: HTMLCanvasElement;
  private _monsters!: Map<string, HTMLCanvasElement>;
  private readonly _monsterHitFlashes = new Map<string, HTMLCanvasElement>();
  private readonly _npcs = new Map<string, HTMLCanvasElement>();
  private _objects!: Map<string, HTMLCanvasElement>;
  private readonly monsterIconUrlCache = new Map<string, string>();

  get tileAtlas(): TileAtlas {
    this.ensureLoaded();
    return this._tileAtlas;
  }
  get sceneryAtlas(): SceneryAtlas {
    this.ensureLoaded();
    return this._sceneryAtlas;
  }
  get tiles(): Map<TileType, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._tiles;
  }
  get classes(): Map<ClassId, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._classes;
  }
  get classFrames(): Map<ClassId, HTMLCanvasElement[]> {
    this.ensureLoaded();
    return this._classFrames;
  }
  get classAttackFrames(): Map<ClassId, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._classAttackFrames;
  }
  get knightBlockSprite(): HTMLCanvasElement {
    this.ensureLoaded();
    return this._knightBlockSprite;
  }
  get monsters(): Map<string, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._monsters;
  }
  get monsterHitFlashes(): Map<string, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._monsterHitFlashes;
  }
  get npcs(): Map<string, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._npcs;
  }
  get objects(): Map<string, HTMLCanvasElement> {
    this.ensureLoaded();
    return this._objects;
  }

  getMonsterIconDataUrl(spriteKey: string): string {
    this.ensureLoaded();
    const cached = this.monsterIconUrlCache.get(spriteKey);
    if (cached) return cached;
    const canvas = this._monsters.get(spriteKey) ?? this._monsters.get('slime_green');
    if (!canvas) return '';
    const url = canvas.toDataURL();
    this.monsterIconUrlCache.set(spriteKey, url);
    return url;
  }

  ensureLoaded(): void {
    if (this._initialized) return;
    this._initialized = true;
    this._tileAtlas = buildTileAtlas();
    this._sceneryAtlas = buildSceneryAtlas();
    for (const [tileType, variants] of this._tileAtlas.variants.entries()) {
      this._tiles.set(tileType, variants[0]);
    }

    // Build all 3 high-detail 32x32 playable classes + auto-attack poses + Knight block pose
    const knightIdle = drawKnight32('idle');
    const knightStrideL = drawKnight32('strideL');
    const knightPass = drawKnight32('pass');
    const knightStrideR = drawKnight32('strideR');
    this._classes.set('knight', knightIdle);
    this._classFrames.set('knight', [knightStrideL, knightPass, knightStrideR, knightPass]);
    this._classAttackFrames.set('knight', drawKnightAttack32());
    this._knightBlockSprite = drawKnightBlock32();

    const wizardF0 = drawWizard32(0);
    const wizardF1 = drawWizard32(1);
    this._classes.set('wizard', wizardF0);
    this._classFrames.set('wizard', [wizardF0, wizardF1]);
    this._classAttackFrames.set('wizard', drawWizardAttack32());

    const rangerIdle = drawRanger32('idle');
    const rangerStrideL = drawRanger32('strideL');
    const rangerPass = drawRanger32('pass');
    const rangerStrideR = drawRanger32('strideR');
    this._classes.set('ranger', rangerIdle);
    this._classFrames.set('ranger', [rangerStrideL, rangerPass, rangerStrideR, rangerPass]);
    this._classAttackFrames.set('ranger', drawRangerAttack32());

    // Build 48x48 multi-pose living NPCs (idle breathing, blinking, work cycles & stride frames!)
    const npcRoles: NpcSpriteRole[] = [
      'blacksmith',
      'pq',
      'healer',
      'merchant',
      'angler',
      'woodsman',
      'cook',
      'banker',
      'miner',
      'slayer',
      'zahra',
      'eirik',
      'exchange',
      'instructor_knight',
      'instructor_wizard',
      'instructor_ranger',
      'stylist',
      'pet_keeper',
      'librarian'
    ];
    const npcPoses: NpcPose[] = ['idle0', 'idle1', 'blink', 'work0', 'work1', 'walkL', 'walkR'];
    for (const role of npcRoles) {
      const baseKey = `npc_${role}`;
      for (const pose of npcPoses) {
        const canvas = drawNpc48(role, pose);
        if (pose === 'idle0') {
          this._npcs.set(baseKey, canvas);
        }
        this._npcs.set(`${baseKey}:${pose}`, canvas);
      }
    }

    this._monsters = buildMonsters32();
    for (const [key, spriteCanvas] of this._monsters.entries()) {
      const flash = makeCanvas(spriteCanvas.width, spriteCanvas.height, (ctx) => {
        ctx.drawImage(spriteCanvas, 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#fff9eb';
        ctx.fillRect(0, 0, spriteCanvas.width, spriteCanvas.height);
      });
      this._monsterHitFlashes.set(key, flash);
    }
    this._objects = buildObjects32();
  }
}
