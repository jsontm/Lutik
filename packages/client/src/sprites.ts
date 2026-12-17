import type { ClassId, TileType } from '@lutik/shared';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';
import { buildSceneryAtlas, type SceneryAtlas } from './scenery';
import { buildTileAtlas, type TileAtlas } from './tiles';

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

function drawNpc32(
  role:
    | 'blacksmith'
    | 'pq'
    | 'healer'
    | 'merchant'
    | 'angler'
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
): HTMLCanvasElement {
  const c = makeCanvas(32, 32, (ctx) => {
    // Grounded boots on bottom row 27..30 (outline on row 31)
    const bootCol = role === 'healer' ? '#574a3e' : '#3d2a1c';
    px(ctx, 11, 23, '#4a433d', 4, 4);
    px(ctx, 17, 23, '#4a433d', 4, 4);
    px(ctx, 10, 27, bootCol, 5, 4);
    px(ctx, 17, 27, bootCol, 5, 4);
    px(ctx, 10, 27, '#695240', 3, 1);
    px(ctx, 17, 27, '#695240', 3, 1);

    if (role === 'blacksmith') {
      // Crimson wool tunic & heavy soot-dark leather forge apron
      px(ctx, 8, 14, '#a8382c', 16, 9);
      px(ctx, 9, 14, '#cc4b3d', 5, 5);
      px(ctx, 11, 15, '#473a32', 10, 10);
      px(ctx, 12, 15, '#5e4e43', 6, 7);
      px(ctx, 12, 17, '#e5b94c', 1, 1); // brass apron rivets
      px(ctx, 19, 17, '#e5b94c', 1, 1);
      // Muscular arms & big iron forging hammer
      px(ctx, 6, 16, '#e0b38d', 3, 6);
      px(ctx, 23, 16, '#e0b38d', 3, 6);
      px(ctx, 25, 11, '#78502e', 2, 11);
      px(ctx, 23, 9, '#7a848f', 7, 4);
      px(ctx, 24, 9, '#b5c0cc', 5, 1);
      // Head, thick hair & braided auburn beard
      px(ctx, 10, 4, '#5e3920', 12, 4);
      px(ctx, 11, 4, '#825230', 7, 2);
      px(ctx, 11, 7, '#f0c49e', 10, 6);
      px(ctx, 13, 9, '#1c1714', 2, 2);
      px(ctx, 18, 9, '#1c1714', 2, 2);
      px(ctx, 10, 11, '#6b4023', 12, 5);
      px(ctx, 12, 12, '#8c5732', 8, 3);
    } else if (role === 'pq') {
      // Lyra the Gatekeeper: Cerulean mantle, gold armor trim, tall spear
      px(ctx, 8, 14, '#296385', 16, 10);
      px(ctx, 9, 14, '#3d83ab', 10, 6);
      px(ctx, 9, 14, '#e8bc4f', 14, 2);
      px(ctx, 14, 16, '#f5d269', 4, 6);
      // Gleaming halberd / spear
      px(ctx, 26, 4, '#6e4929', 2, 24);
      px(ctx, 25, 2, '#dce6f2', 4, 5);
      px(ctx, 26, 2, '#ffffff', 2, 3);
      // Flowing rounded auburn hair, golden circlet & face
      px(ctx, 11, 4, '#8f4024', 10, 2);
      px(ctx, 9, 6, '#8f4024', 14, 9);
      px(ctx, 9, 12, '#73311a', 3, 4);
      px(ctx, 20, 12, '#73311a', 3, 4);
      px(ctx, 11, 7, '#f5cfb0', 10, 6);
      px(ctx, 12, 12, '#f5cfb0', 8, 2);
      px(ctx, 10, 5, '#f5d269', 12, 2);
      px(ctx, 15, 4, '#6fe6ff', 2, 2);
      px(ctx, 13, 9, '#1e1b18', 2, 2);
      px(ctx, 18, 9, '#1e1b18', 2, 2);
    } else if (role === 'healer') {
      // Sister Elara: Ivory & emerald vestments, healing tome
      px(ctx, 8, 14, '#e6dfd3', 16, 12);
      px(ctx, 10, 14, '#f7f3eb', 10, 10);
      px(ctx, 14, 15, '#3b9c5c', 4, 10);
      px(ctx, 12, 17, '#3b9c5c', 8, 2);
      px(ctx, 15, 17, '#f5d269', 2, 2);
      // Glowing emerald healing chalice / tome in right hand
      px(ctx, 23, 17, '#3b9c5c', 5, 5);
      px(ctx, 24, 18, '#8ff5b0', 3, 2);
      // Rounded hooded ivory sanctuary veil & gentle face
      px(ctx, 11, 4, '#ebe4d8', 10, 2);
      px(ctx, 12, 4, '#ffffff', 6, 2);
      px(ctx, 9, 6, '#ebe4d8', 14, 8);
      px(ctx, 11, 7, '#f5d0b5', 10, 6);
      px(ctx, 13, 9, '#241e1a', 2, 2);
      px(ctx, 18, 9, '#241e1a', 2, 2);
      px(ctx, 11, 13, '#58b873', 10, 1);
    } else if (role === 'angler') {
      // Old Barnaby / Forester Rowan: Forest-teal vest, woven straw sunhat, bamboo rod!
      px(ctx, 8, 14, '#2f6e5b', 16, 10);
      px(ctx, 10, 14, '#438f78', 10, 7);
      px(ctx, 11, 18, '#5e3c20', 10, 2);
      px(ctx, 15, 18, '#e8bc4f', 2, 2);
      // Wicker fishing creel on left hip & fishing pole over right shoulder
      px(ctx, 5, 18, '#a67b46', 4, 5);
      px(ctx, 6, 19, '#cfa263', 2, 3);
      px(ctx, 25, 4, '#8f5d32', 2, 21);
      px(ctx, 27, 5, '#c9ecff', 1, 10);
      px(ctx, 26, 15, '#e04238', 3, 2);
      // Wide-brimmed woven straw sunhat with crimson band & friendly white beard
      px(ctx, 10, 3, '#e3be68', 12, 4);
      px(ctx, 11, 3, '#f7da88', 7, 2);
      px(ctx, 10, 6, '#c94338', 12, 1);
      px(ctx, 6, 7, '#c79e48', 20, 2);
      px(ctx, 7, 7, '#edd07c', 16, 1);
      px(ctx, 11, 9, '#f0c49e', 10, 5);
      px(ctx, 13, 10, '#1f1b18', 2, 2);
      px(ctx, 18, 10, '#1f1b18', 2, 2);
      px(ctx, 11, 12, '#e8e4dc', 10, 4);
      px(ctx, 13, 13, '#ffffff', 6, 2);
    } else if (role === 'merchant') {
      // Bram the Quartermaster: Wide-brimmed traveler's hat, russet vest, golden coin pouch
      px(ctx, 8, 14, '#6b4b30', 16, 10);
      px(ctx, 10, 14, '#8a6443', 10, 7);
      px(ctx, 11, 18, '#3d2817', 10, 2);
      px(ctx, 14, 18, '#f5cf5e', 4, 2);
      // Golden coin pouch on hip
      px(ctx, 22, 18, '#e8bc4f', 5, 5);
      px(ctx, 23, 19, '#fff099', 2, 2);
      // Wide-brimmed feathered merchant hat & smiling face
      px(ctx, 10, 3, '#75512d', 12, 4);
      px(ctx, 6, 7, '#5c3e20', 20, 2);
      px(ctx, 7, 7, '#8f653b', 16, 1);
      px(ctx, 21, 3, '#d9483b', 3, 4); // red hat feather!
      px(ctx, 11, 9, '#ecc19c', 10, 5);
      px(ctx, 13, 10, '#1f1b18', 2, 2);
      px(ctx, 18, 10, '#1f1b18', 2, 2);
    } else if (role === 'banker') {
      // Royal navy vaultkeeper frock coat with gold trim & ledger
      px(ctx, 10, 14, '#1b355c', 12, 12);
      px(ctx, 11, 15, '#2b4f82', 8, 9);
      px(ctx, 15, 15, '#f2c15a', 2, 9); // gold waistcoat buttons
      px(ctx, 10, 26, '#261d17', 5, 4);
      px(ctx, 17, 26, '#261d17', 5, 4);
      // Ornate golden vault key at hip & brass ledger
      px(ctx, 22, 16, '#ffd54f', 4, 2);
      px(ctx, 23, 18, '#e5b23a', 2, 5);
      px(ctx, 25, 20, '#ffd54f', 2, 2);
      // Tall dignified velvet top hat & monocle
      px(ctx, 10, 2, '#1f2937', 12, 5);
      px(ctx, 10, 5, '#eab308', 12, 2);
      px(ctx, 7, 7, '#111827', 18, 2);
      px(ctx, 11, 9, '#ecc19c', 10, 5);
      px(ctx, 13, 10, '#1f1b18', 2, 2);
      px(ctx, 18, 10, '#fde047', 2, 2); // gold monocle
    } else if (role === 'miner') {
      // Rugged quarry miner vest, bronze belt & steel shoulder pickaxe
      px(ctx, 10, 14, '#593b28', 12, 12);
      px(ctx, 11, 15, '#7c5238', 9, 9);
      px(ctx, 10, 21, '#d97706', 12, 2); // brass belt
      px(ctx, 15, 21, '#fde047', 2, 2);
      px(ctx, 10, 26, '#2b2019', 5, 4);
      px(ctx, 17, 26, '#2b2019', 5, 4);
      // Pickaxe resting over shoulder
      px(ctx, 22, 9, '#7c5230', 2, 13);
      px(ctx, 19, 7, '#94a3b8', 8, 2);
      px(ctx, 20, 6, '#e2e8f0', 5, 1);
      // Iron miner helmet with glowing warm lantern crystal
      px(ctx, 9, 4, '#64748b', 14, 4);
      px(ctx, 8, 7, '#475569', 16, 2);
      px(ctx, 14, 4, '#fef08a', 4, 3); // glowing headlamp
      px(ctx, 15, 5, '#ffffff', 2, 1);
      px(ctx, 11, 9, '#ecc19c', 10, 5);
      px(ctx, 13, 10, '#1f1b18', 2, 2);
      px(ctx, 18, 10, '#1f1b18', 2, 2);
      px(ctx, 12, 13, '#6b4226', 8, 2); // stout beard
    } else if (role === 'slayer') {
      // Vex the Slayer Master: Obsidian-crimson slayer cloak, skull pauldron, glowing crimson hood & twin jagged blades
      px(ctx, 8, 13, '#1f171c', 16, 13);
      px(ctx, 10, 14, '#7f1d1d', 12, 10);
      px(ctx, 11, 15, '#b91c1c', 8, 6);
      px(ctx, 11, 19, '#1c1917', 10, 2);
      px(ctx, 14, 19, '#facc15', 4, 2); // gold skull belt buckle
      // Bone skull pauldron on left shoulder
      px(ctx, 7, 13, '#e7e5e4', 5, 4);
      px(ctx, 8, 14, '#1c1917', 1, 1);
      px(ctx, 10, 14, '#1c1917', 1, 1);
      // Curved crimson-runed slayer blade held upright
      px(ctx, 24, 5, '#cbd5e1', 2, 15);
      px(ctx, 25, 5, '#ffffff', 1, 11);
      px(ctx, 24, 9, '#f43f5e', 2, 3); // glowing slayer rune on blade
      px(ctx, 22, 19, '#eab308', 6, 2);
      // Shadowed hooded head with glowing crimson hunter eyes & horned crest
      px(ctx, 9, 3, '#18141a', 14, 7);
      px(ctx, 10, 2, '#991b1b', 12, 2);
      px(ctx, 8, 2, '#e7e5e4', 2, 3); // horn left
      px(ctx, 22, 2, '#e7e5e4', 2, 3); // horn right
      px(ctx, 11, 7, '#271e24', 10, 6);
      px(ctx, 13, 9, '#fb7185', 2, 2); // glowing crimson eyes
      px(ctx, 18, 9, '#fb7185', 2, 2);
    } else if (role === 'zahra') {
      // Nomad Sage Zahra: Sun-gold & turquoise desert veil, saffron apothecary sash, glowing compass staff
      px(ctx, 8, 14, '#0f766e', 16, 12);
      px(ctx, 10, 14, '#14b8a6', 11, 10);
      px(ctx, 9, 14, '#f59e0b', 14, 2); // gold collar trim
      px(ctx, 12, 18, '#facc15', 8, 3); // desert saffron sash
      // Golden solar staff in right hand
      px(ctx, 25, 6, '#b45309', 2, 21);
      px(ctx, 23, 4, '#f59e0b', 6, 4);
      px(ctx, 25, 5, '#fef08a', 2, 2);
      // Warm desert silk headwrap & jeweled circlet
      px(ctx, 9, 4, '#f59e0b', 14, 4);
      px(ctx, 8, 7, '#d97706', 16, 6);
      px(ctx, 11, 8, '#d9a477', 10, 5);
      px(ctx, 14, 5, '#38bdf8', 4, 2); // turquoise brow gem
      px(ctx, 13, 10, '#1e1b18', 2, 2);
      px(ctx, 18, 10, '#1e1b18', 2, 2);
    } else if (role === 'eirik') {
      // Frostwarden Eirik: White fur-trimmed glacier cloak, slate plate, frost halberd & Nordic beard
      px(ctx, 7, 13, '#1e3a5f', 18, 13);
      px(ctx, 9, 14, '#38bdf8', 14, 9);
      px(ctx, 8, 13, '#f1f5f9', 16, 3); // thick snow-white fur mantle
      px(ctx, 11, 19, '#0f172a', 10, 2);
      px(ctx, 14, 19, '#bae6fd', 4, 2); // frost crystal buckle
      // Frost-forged warden spear
      px(ctx, 25, 4, '#64748b', 2, 24);
      px(ctx, 24, 2, '#7dd3fc', 4, 5);
      px(ctx, 25, 2, '#ffffff', 2, 3);
      // Frost-horned northern helm & braided silver-blonde beard
      px(ctx, 9, 4, '#64748b', 14, 5);
      px(ctx, 11, 4, '#cbd5e1', 8, 2);
      px(ctx, 7, 3, '#e2e8f0', 2, 3);
      px(ctx, 23, 3, '#e2e8f0', 2, 3);
      px(ctx, 11, 8, '#f0c8a4', 10, 5);
      px(ctx, 13, 9, '#1c1917', 2, 2);
      px(ctx, 18, 9, '#1c1917', 2, 2);
      px(ctx, 10, 12, '#e2e8f0', 12, 4);
      px(ctx, 12, 13, '#f8fafc', 8, 2);
    } else if (role === 'exchange') {
      // Clerk Aurelia: Royal burgundy & gold Grand Exchange vestment, crimson feather cap & golden balance scales
      px(ctx, 8, 14, '#7f1d1d', 16, 11);
      px(ctx, 10, 14, '#b91c1c', 12, 9);
      px(ctx, 14, 15, '#facc15', 4, 9); // gold sash
      px(ctx, 11, 18, '#450a0a', 10, 2);
      px(ctx, 14, 18, '#fef08a', 4, 2); // guild seal buckle
      // Golden balance scales held in right hand
      px(ctx, 24, 12, '#eab308', 2, 11);
      px(ctx, 21, 13, '#fde047', 8, 2);
      px(ctx, 21, 15, '#facc15', 2, 3);
      px(ctx, 27, 15, '#facc15', 2, 3);
      // Velvet burgundy merchant beret with gold clasp & flowing dark hair
      px(ctx, 9, 4, '#991b1b', 14, 4);
      px(ctx, 11, 3, '#dc2626', 9, 2);
      px(ctx, 19, 4, '#fde047', 3, 2);
      px(ctx, 9, 7, '#3b2016', 14, 7);
      px(ctx, 11, 8, '#f5d0b5', 10, 6);
      px(ctx, 13, 10, '#1e1b18', 2, 2);
      px(ctx, 18, 10, '#1e1b18', 2, 2);
    } else if (role === 'instructor_knight') {
      // Sir Gareth: Polished silver-gold Vanguard plate, crimson-trimmed commander cape & greatsword!
      px(ctx, 7, 13, '#991b1b', 18, 12); // crimson commander mantle
      px(ctx, 9, 14, '#cbd5e1', 14, 10); // steel cuirass
      px(ctx, 11, 15, '#f1f5f9', 8, 6); // specular sheen
      px(ctx, 14, 15, '#f59e0b', 4, 8); // golden knight crest
      px(ctx, 10, 20, '#334155', 12, 2);
      px(ctx, 14, 20, '#fde047', 4, 2);
      // Tall ceremonial greatsword planted at right side
      px(ctx, 25, 6, '#e2e8f0', 2, 16);
      px(ctx, 25, 6, '#ffffff', 1, 14);
      px(ctx, 23, 21, '#f59e0b', 6, 2);
      px(ctx, 25, 23, '#78350f', 2, 4);
      // Open-faced plumed knight helm & resolute face
      px(ctx, 14, 1, '#dc2626', 4, 3); // crimson crest plume
      px(ctx, 9, 4, '#94a3b8', 14, 5);
      px(ctx, 11, 4, '#e2e8f0', 8, 2);
      px(ctx, 11, 8, '#f0c49e', 10, 5);
      px(ctx, 13, 9, '#1c1714', 2, 2);
      px(ctx, 18, 9, '#1c1714', 2, 2);
    } else if (role === 'instructor_wizard') {
      // Archmage Selene: Deep astral-sapphire robes, silver starlight sash, pointed witch-sage hat & crystal orb staff
      px(ctx, 8, 14, '#1e3a8a', 16, 13);
      px(ctx, 10, 14, '#2563eb', 12, 10);
      px(ctx, 14, 15, '#93c5fd', 4, 11); // starlight stole
      px(ctx, 15, 17, '#fef08a', 2, 2); // star sigil
      // Astral spire staff with glowing sapphire orb
      px(ctx, 25, 8, '#475569', 2, 20);
      px(ctx, 23, 4, '#38bdf8', 6, 5);
      px(ctx, 24, 5, '#e0f2fe', 3, 2);
      // Pointed archmage brimmed hat & silver hair
      px(ctx, 13, 1, '#1d4ed8', 6, 3);
      px(ctx, 11, 3, '#1e40af', 10, 3);
      px(ctx, 7, 6, '#1e3a8a', 18, 2);
      px(ctx, 11, 5, '#fde047', 10, 1);
      px(ctx, 9, 8, '#e2e8f0', 14, 6); // silver hair
      px(ctx, 11, 8, '#f5d0b5', 10, 5);
      px(ctx, 13, 10, '#1e1b18', 2, 2);
      px(ctx, 18, 10, '#1e1b18', 2, 2);
    } else if (role === 'instructor_ranger') {
      // Huntmaster Cael: Deep emerald forest cloak, leather brigandine, feathered hood & recurve longbow
      px(ctx, 7, 13, '#14532d', 18, 12);
      px(ctx, 10, 14, '#78350f', 12, 9); // stitched leather jerkin
      px(ctx, 12, 15, '#92400e', 6, 6);
      px(ctx, 10, 19, '#451a03', 12, 2);
      px(ctx, 14, 19, '#facc15', 4, 2);
      // Tall carved longbow slung beside right arm
      px(ctx, 24, 6, '#b45309', 2, 3);
      px(ctx, 26, 9, '#92400e', 2, 11);
      px(ctx, 24, 20, '#b45309', 2, 3);
      px(ctx, 24, 8, '#e5e7eb', 1, 13); // bowstring
      // Forest-green ranger hood with golden hawk feather
      px(ctx, 10, 4, '#166534', 12, 4);
      px(ctx, 8, 6, '#15803d', 16, 7);
      px(ctx, 21, 2, '#facc15', 3, 4); // hawk feather
      px(ctx, 11, 8, '#ecc19c', 10, 5);
      px(ctx, 13, 10, '#1c1917', 2, 2);
      px(ctx, 18, 10, '#1c1917', 2, 2);
    } else if (role === 'stylist') {
      // Mira the Royal Stylist: Plum velvet dress, gold ribbon sash, silver shears & rose-tinted hair
      px(ctx, 8, 14, '#7e22ce', 16, 12);
      px(ctx, 10, 14, '#a855f7', 12, 9);
      px(ctx, 10, 19, '#facc15', 12, 2); // golden ribbon sash
      px(ctx, 14, 19, '#fef08a', 4, 2);
      px(ctx, 9, 24, '#581c87', 14, 3);
      // Silver stylist shears held at right hand
      px(ctx, 23, 13, '#e2e8f0', 2, 6);
      px(ctx, 25, 14, '#cbd5e1', 2, 5);
      px(ctx, 24, 19, '#facc15', 3, 2);
      // Flowing rose-magenta styled hair & pearl hairpin
      px(ctx, 9, 4, '#ec4899', 14, 5);
      px(ctx, 8, 7, '#db2777', 16, 7);
      px(ctx, 11, 4, '#fbcfe8', 6, 2);
      px(ctx, 20, 6, '#fef08a', 2, 2); // pearl hairpin
      px(ctx, 11, 8, '#f7d5b5', 10, 5);
      px(ctx, 13, 10, '#1f1b18', 2, 2);
      px(ctx, 18, 10, '#1f1b18', 2, 2);
    } else if (role === 'pet_keeper') {
      // Keeper Willow: Warm emerald-sage Sanctuary cloak, fawn leather tunic, golden paw brooch, lantern-crook & chestnut braid
      px(ctx, 7, 13, '#166534', 18, 13);
      px(ctx, 10, 14, '#a16207', 12, 9);
      px(ctx, 11, 15, '#ca8a04', 8, 5);
      px(ctx, 14, 15, '#fef08a', 4, 2); // golden paw clasp
      px(ctx, 10, 20, '#451a03', 12, 2);
      px(ctx, 14, 20, '#facc15', 4, 2);
      // Warm carved shepherd's lantern crook at right hand
      px(ctx, 24, 7, '#78350f', 2, 20);
      px(ctx, 23, 6, '#92400e', 5, 2);
      px(ctx, 26, 8, '#f59e0b', 3, 4);
      px(ctx, 27, 9, '#fef08a', 1, 2);
      // Chestnut braided hair with emerald leaf ribbon & warm smile
      px(ctx, 9, 4, '#7c2d12', 14, 5);
      px(ctx, 8, 7, '#9a3412', 16, 7);
      px(ctx, 11, 4, '#22c55e', 10, 2); // leaf headband
      px(ctx, 19, 3, '#4ade80', 3, 2);
      px(ctx, 11, 8, '#f5d0b5', 10, 5);
      px(ctx, 13, 10, '#1f1b18', 2, 2);
      px(ctx, 18, 10, '#1f1b18', 2, 2);
    } else if (role === 'librarian') {
      // Archivist Aldous: Royal sapphire-indigo scholar robes, gold trim, silver hair & beard, spectacles & open Bestiary tome
      px(ctx, 7, 14, '#1e3a8a', 18, 13);
      px(ctx, 9, 14, '#1d4ed8', 14, 11);
      px(ctx, 14, 14, '#eab308', 4, 12); // gilded scholar stole
      px(ctx, 15, 16, '#fef08a', 2, 8);
      // Open illuminated Bestiary tome held in right hand
      px(ctx, 21, 14, '#78350f', 9, 8);
      px(ctx, 22, 15, '#fef9c3', 3, 6);
      px(ctx, 26, 15, '#fef9c3', 3, 6);
      px(ctx, 25, 15, '#b45309', 1, 6);
      px(ctx, 23, 17, '#dc2626', 2, 1);
      px(ctx, 27, 17, '#2563eb', 2, 1);
      // Velvet scholar cap, silver hair, spectacles & scholarly beard
      px(ctx, 9, 3, '#312e81', 14, 4);
      px(ctx, 10, 5, '#facc15', 12, 1);
      px(ctx, 9, 7, '#cbd5e1', 14, 6);
      px(ctx, 11, 7, '#f2c9a8', 10, 5);
      // Brass reading spectacles
      px(ctx, 12, 8, '#facc15', 3, 3);
      px(ctx, 17, 8, '#facc15', 3, 3);
      px(ctx, 15, 9, '#facc15', 2, 1);
      px(ctx, 13, 9, '#0f172a', 1, 1);
      px(ctx, 18, 9, '#0f172a', 1, 1);
      // Neat silver beard
      px(ctx, 12, 12, '#e2e8f0', 8, 4);
      px(ctx, 13, 15, '#cbd5e1', 6, 2);
    }
  });

  return applyPixelOutline(c, '#1c1511');
}

function buildMonsters32(): Map<string, HTMLCanvasElement> {
  const m = new Map<string, HTMLCanvasElement>();

  // Training Dummy: Straw-stuffed burlap dummy with red/white bullseye & sturdy timber stand
  m.set(
    'dummy',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Timber cross-base
        px(ctx, 9, 27, '#6b4728', 14, 3);
        px(ctx, 10, 27, '#8f6239', 10, 1);
        px(ctx, 14, 10, '#78502e', 4, 18);
        px(ctx, 15, 10, '#9e6d42', 1, 17);
        // Crossbar arms with straw wisps
        px(ctx, 5, 13, '#8a5d34', 22, 3);
        px(ctx, 6, 13, '#b37d4b', 18, 1);
        px(ctx, 3, 13, '#e8c45a', 2, 3);
        px(ctx, 27, 13, '#e8c45a', 2, 3);
        // Stuffed burlap torso & painted bullseye target
        px(ctx, 10, 12, '#cfb891', 12, 11);
        px(ctx, 11, 13, '#e3cfa8', 8, 8);
        fillPixelEllipse(ctx, 16, 17, 4, 4, '#c9382e');
        fillPixelEllipse(ctx, 16, 17, 2, 2, '#f5efe6');
        px(ctx, 15, 16, '#c9382e', 2, 2);
        // Burlap head sack & straw tuft
        fillPixelEllipse(ctx, 16, 7, 5, 5, '#cfb891');
        fillPixelEllipse(ctx, 15, 6, 3, 3, '#e8d6b3');
        px(ctx, 14, 1, '#e8c45a', 4, 2);
        px(ctx, 14, 7, '#3d2e22', 1, 1);
        px(ctx, 18, 7, '#3d2e22', 1, 1);
      }),
      '#21160e'
    )
  );

  // Emerald Slime (7 expressive 32x32 frames anchored flush on rows 29-31 so they hug the ground with zero air gap!)
  m.set(
    'slime',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        // Sticky wet base hugging the ground
        fillPixelEllipse(ctx, 16, 26, 12, 3, '#17542b');
        fillPixelEllipse(ctx, 16, 23, 12, 6, '#1f6635');
        fillPixelEllipse(ctx, 16, 20, 11, 8, '#318c48');
        fillPixelEllipse(ctx, 15, 18, 9, 6, '#4fc463');
        fillPixelEllipse(ctx, 14, 16, 5, 3, '#7be888');
        // Glossy wet specular gleam
        px(ctx, 11, 14, '#d9ffe0', 4, 2);
        px(ctx, 10, 16, '#ffffff', 2, 1);
        // Calm watchful eyes facing slightly right
        px(ctx, 13, 20, '#122416', 2, 3);
        px(ctx, 20, 20, '#122416', 2, 3);
        px(ctx, 13, 20, '#ffffff', 1, 1);
        px(ctx, 20, 20, '#ffffff', 1, 1);
        // Suspended inner jelly bubbles
        px(ctx, 22, 24, '#8ff29d', 2, 2);
        px(ctx, 9, 24, '#73d982', 2, 1);
      }),
      '#112917'
    )
  );

  // Crawl Frame 0: Goo Reach — front lip oozes low & stretches forward along the dirt while tail trails behind
  m.set(
    'slime_crawl_0',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        // Stretched sticky ground skirt reaching forward right
        fillPixelEllipse(ctx, 17, 27, 13, 2, '#17542b');
        px(ctx, 4, 26, '#1f6635', 5, 2);
        fillPixelEllipse(ctx, 18, 24, 12, 5, '#1f6635');
        fillPixelEllipse(ctx, 19, 22, 11, 5, '#318c48');
        fillPixelEllipse(ctx, 20, 20, 8, 4, '#4fc463');
        fillPixelEllipse(ctx, 20, 19, 5, 2, '#7be888');
        // Leading ooze pseudopod & wet shine
        px(ctx, 26, 24, '#318c48', 4, 3);
        px(ctx, 27, 25, '#4fc463', 2, 1);
        px(ctx, 17, 18, '#d9ffe0', 4, 1);
        px(ctx, 16, 19, '#ffffff', 2, 1);
        // Eyes leaning eagerly forward right
        px(ctx, 17, 21, '#122416', 2, 3);
        px(ctx, 23, 21, '#122416', 2, 3);
        px(ctx, 18, 21, '#ffffff', 1, 1);
        px(ctx, 24, 21, '#ffffff', 1, 1);
        // Stretched inner bubbles
        px(ctx, 11, 24, '#7be888', 3, 1);
        px(ctx, 25, 25, '#8ff29d', 2, 1);
      }),
      '#112917'
    )
  );

  // Crawl Frame 1: Goo Roll Crest — jelly dome rolls forward like a wave over its anchored front edge!
  m.set(
    'slime_crawl_1',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        // Front anchored base + trailing sticky droplet pulling forward
        fillPixelEllipse(ctx, 19, 26, 10, 3, '#17542b');
        px(ctx, 6, 26, '#318c48', 3, 2);
        fillPixelEllipse(ctx, 19, 22, 10, 6, '#1f6635');
        // Forward-rolling top crest
        fillPixelEllipse(ctx, 20, 18, 9, 7, '#318c48');
        fillPixelEllipse(ctx, 21, 16, 7, 5, '#4fc463');
        fillPixelEllipse(ctx, 22, 15, 4, 3, '#7be888');
        // Specular highlight rolling down the leading crest!
        px(ctx, 20, 13, '#d9ffe0', 4, 2);
        px(ctx, 23, 15, '#ffffff', 2, 2);
        // Eyes riding the forward roll
        px(ctx, 18, 19, '#122416', 2, 3);
        px(ctx, 24, 19, '#122416', 2, 3);
        px(ctx, 19, 19, '#ffffff', 1, 1);
        px(ctx, 25, 19, '#ffffff', 1, 1);
        // Inner bubbles shifting forward
        px(ctx, 14, 23, '#73d982', 2, 2);
        px(ctx, 21, 24, '#8ff29d', 2, 1);
      }),
      '#112917'
    )
  );

  // Crawl Frame 2: Gather — rear tail finishes pulling underneath into a plump, tall glossy mound
  m.set(
    'slime_crawl_2',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        fillPixelEllipse(ctx, 16, 26, 10, 3, '#17542b');
        fillPixelEllipse(ctx, 16, 22, 10, 7, '#1f6635');
        fillPixelEllipse(ctx, 16, 18, 9, 8, '#318c48');
        fillPixelEllipse(ctx, 15, 16, 7, 6, '#4fc463');
        fillPixelEllipse(ctx, 14, 13, 4, 3, '#7be888');
        px(ctx, 12, 12, '#d9ffe0', 3, 2);
        px(ctx, 11, 14, '#ffffff', 2, 1);
        // Upright gathered eyes
        px(ctx, 13, 18, '#122416', 2, 3);
        px(ctx, 19, 18, '#122416', 2, 3);
        px(ctx, 13, 18, '#ffffff', 1, 1);
        px(ctx, 19, 18, '#ffffff', 1, 1);
        px(ctx, 15, 24, '#8ff29d', 2, 2);
        px(ctx, 20, 22, '#73d982', 2, 1);
      }),
      '#112917'
    )
  );

  // Battle Stance: Planted low & squared up, focused narrowed brows ready to trade blows!
  m.set(
    'slime_stance',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        fillPixelEllipse(ctx, 16, 26, 13, 3, '#17542b');
        fillPixelEllipse(ctx, 16, 23, 12, 6, '#1f6635');
        fillPixelEllipse(ctx, 17, 21, 11, 6, '#318c48');
        fillPixelEllipse(ctx, 17, 19, 9, 5, '#4fc463');
        fillPixelEllipse(ctx, 16, 17, 5, 3, '#7be888');
        px(ctx, 13, 15, '#d9ffe0', 4, 2);
        px(ctx, 12, 17, '#ffffff', 2, 1);
        // Focused angled battle eyes facing right
        px(ctx, 15, 20, '#122416', 2, 2);
        px(ctx, 21, 20, '#122416', 2, 2);
        px(ctx, 14, 19, '#194d29', 3, 1);
        px(ctx, 20, 19, '#194d29', 3, 1);
        px(ctx, 16, 20, '#ffffff', 1, 1);
        px(ctx, 22, 20, '#ffffff', 1, 1);
        // Active bubbling core
        px(ctx, 11, 24, '#a7f3d0', 2, 2);
        px(ctx, 23, 24, '#8ff29d', 2, 1);
      }),
      '#112917'
    )
  );

  // Coil-Back Windup: Mass drawn back left, flattened wide with bright lime-gold tension gleam!
  m.set(
    'slime_windup',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        fillPixelEllipse(ctx, 13, 26, 12, 3, '#17542b');
        fillPixelEllipse(ctx, 13, 23, 11, 5, '#1f6635');
        fillPixelEllipse(ctx, 12, 21, 10, 5, '#318c48');
        fillPixelEllipse(ctx, 12, 20, 8, 4, '#65d96e');
        fillPixelEllipse(ctx, 12, 19, 5, 2, '#bef264');
        // Tense lime-gold telegraph core gleam
        px(ctx, 10, 18, '#fef08a', 4, 2);
        px(ctx, 9, 19, '#ffffff', 2, 1);
        // Narrowed eyes locked tightly onto the player!
        px(ctx, 14, 21, '#122416', 2, 2);
        px(ctx, 19, 21, '#122416', 2, 2);
        px(ctx, 15, 21, '#fef08a', 1, 1);
        px(ctx, 20, 21, '#fef08a', 1, 1);
      }),
      '#112917'
    )
  );

  // Grounded Goo Lunge Strike: Heavy forward-ramming gelatinous stretch with trailing wet strands!
  m.set(
    'slime_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        ctx.translate(0, 2);
        // Trailing wet goo tail behind left
        px(ctx, 3, 25, '#1f6635', 6, 3);
        px(ctx, 5, 24, '#318c48', 5, 2);
        // Heavy forward ramming mass on right
        fillPixelEllipse(ctx, 19, 25, 11, 4, '#17542b');
        fillPixelEllipse(ctx, 20, 22, 10, 6, '#1f6635');
        fillPixelEllipse(ctx, 21, 20, 9, 6, '#318c48');
        fillPixelEllipse(ctx, 22, 18, 7, 4, '#4fc463');
        fillPixelEllipse(ctx, 23, 17, 4, 2, '#a7f3d0');
        px(ctx, 21, 16, '#ffffff', 3, 1);
        // Fierce lunging eyes
        px(ctx, 21, 20, '#122416', 2, 3);
        px(ctx, 26, 20, '#122416', 2, 3);
        px(ctx, 22, 20, '#ffffff', 1, 1);
        px(ctx, 27, 20, '#ffffff', 1, 1);
      }),
      '#112917'
    )
  );

  // Briar Spider: 8 articulated dark legs, mossy-charcoal body, glowing ruby eyes
  m.set(
    'spider',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // 8 jointed spider legs
        const legPairs: Array<[number, number, number]> = [
          [7, 10, 4],
          [11, 14, 2],
          [16, 18, 2],
          [21, 24, 5]
        ];
        for (const [y0, y1, xOut] of legPairs) {
          px(ctx, xOut, y0, '#2e262b', 6, 2);
          px(ctx, xOut, y0, '#4f434a', 4, 1);
          px(ctx, xOut - 1, y0 + 2, '#241e22', 2, 3);
          px(ctx, 26 - xOut, y0, '#2e262b', 6, 2);
          px(ctx, 28 - xOut, y0, '#4f434a', 4, 1);
          px(ctx, 31 - xOut, y0 + 2, '#241e22', 2, 3);
          void y1;
        }
        // Bulbous abdomen & head
        fillPixelEllipse(ctx, 16, 14, 7, 7, '#332a30');
        fillPixelEllipse(ctx, 15, 12, 5, 5, '#4d4048');
        px(ctx, 14, 10, '#6e5e68', 3, 2);
        fillPixelEllipse(ctx, 16, 21, 5, 4, '#3d3238');
        // Glowing ruby cluster eyes
        px(ctx, 13, 21, '#ff4d4d', 2, 2);
        px(ctx, 17, 21, '#ff4d4d', 2, 2);
        px(ctx, 15, 20, '#ff8a80', 2, 1);
      }),
      '#141013'
    )
  );

  // Goblin Scout: Pointed ears, fierce eyes, stitched leather tunic, jagged steel dagger
  m.set(
    'goblin',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Legs & ragged boots
        px(ctx, 11, 23, '#528739', 3, 4);
        px(ctx, 18, 23, '#528739', 3, 4);
        px(ctx, 10, 27, '#473120', 4, 3);
        px(ctx, 18, 27, '#473120', 4, 3);
        // Patched leather armor & belt
        px(ctx, 10, 15, '#6e492b', 12, 9);
        px(ctx, 11, 15, '#8c603b', 7, 5);
        px(ctx, 10, 20, '#3d2716', 12, 2);
        px(ctx, 15, 20, '#e5b94c', 2, 2);
        // Green arms & jagged dagger
        px(ctx, 7, 16, '#5c9640', 3, 6);
        px(ctx, 22, 16, '#5c9640', 3, 5);
        px(ctx, 25, 11, '#cdd6e0', 2, 8);
        px(ctx, 25, 11, '#ffffff', 1, 6);
        px(ctx, 24, 18, '#6e492b', 4, 2);
        // Pointed goblin ears & head
        px(ctx, 5, 9, '#4c8034', 5, 3);
        px(ctx, 22, 9, '#4c8034', 5, 3);
        fillPixelEllipse(ctx, 16, 10, 6, 5, '#5c9640');
        fillPixelEllipse(ctx, 15, 9, 4, 3, '#78b856');
        px(ctx, 12, 10, '#ff5947', 2, 2);
        px(ctx, 18, 10, '#ff5947', 2, 2);
        px(ctx, 14, 13, '#f0e8d8', 4, 1);
      }),
      '#172112'
    )
  );

  // Crypt Skeleton: Bleached skull, ribcage, tattered midnight cape, rusted sword
  m.set(
    'skeleton',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Tattered cape behind bones
        px(ctx, 10, 14, '#2d2836', 12, 13);
        // Bone legs
        px(ctx, 12, 22, '#e3ddd1', 2, 8);
        px(ctx, 18, 22, '#e3ddd1', 2, 8);
        px(ctx, 11, 28, '#bfb7a8', 3, 2);
        px(ctx, 18, 28, '#bfb7a8', 3, 2);
        // Spine & ribcage
        px(ctx, 15, 13, '#e3ddd1', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 11, ry, '#e8e2d5', 10, 2);
          px(ctx, 12, ry, '#ffffff', 6, 1);
        }
        // Skeletal arms & notched sword
        px(ctx, 8, 14, '#d9d2c5', 3, 7);
        px(ctx, 21, 14, '#d9d2c5', 3, 7);
        px(ctx, 25, 9, '#9aa6b5', 2, 11);
        px(ctx, 25, 9, '#dde6f0', 1, 9);
        px(ctx, 23, 19, '#7a5a3a', 6, 2);
        // Bleached skull
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#e8e2d5');
        px(ctx, 13, 4, '#ffffff', 5, 2);
        px(ctx, 12, 8, '#1e1a18', 3, 2);
        px(ctx, 17, 8, '#1e1a18', 3, 2);
        px(ctx, 13, 12, '#cfc8ba', 6, 2);
      }),
      '#181617'
    )
  );

  // Ember Imp: Curved horns, bat wings, blazing magma chest core
  m.set(
    'imp',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Bat wings
        px(ctx, 3, 11, '#5c1a14', 8, 9);
        px(ctx, 4, 12, '#8c281f', 6, 5);
        px(ctx, 21, 11, '#5c1a14', 8, 9);
        px(ctx, 22, 12, '#8c281f', 6, 5);
        // Legs & cloven hooves
        px(ctx, 12, 23, '#b83525', 3, 5);
        px(ctx, 17, 23, '#b83525', 3, 5);
        px(ctx, 11, 28, '#2e1612', 4, 2);
        px(ctx, 17, 28, '#2e1612', 4, 2);
        // Body & blazing ember core
        fillPixelEllipse(ctx, 16, 19, 6, 6, '#c73a28');
        fillPixelEllipse(ctx, 16, 19, 3, 3, '#ff982b');
        px(ctx, 15, 18, '#ffea70', 2, 2);
        // Head & curved obsidian horns
        px(ctx, 9, 3, '#381915', 3, 5);
        px(ctx, 20, 3, '#381915', 3, 5);
        fillPixelEllipse(ctx, 16, 10, 6, 5, '#cf3e2b');
        fillPixelEllipse(ctx, 15, 8, 4, 3, '#eb5b3f');
        px(ctx, 12, 10, '#ffe45e', 2, 2);
        px(ctx, 18, 10, '#ffe45e', 2, 2);
      }),
      '#1f0c09'
    )
  );

  // Iron/Granite Golem: Massive mossy stone blocks & molten amber rune core
  m.set(
    'golem',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heavy stone legs
        px(ctx, 8, 22, '#57524e', 6, 8);
        px(ctx, 18, 22, '#57524e', 6, 8);
        px(ctx, 9, 22, '#756f6a', 3, 6);
        px(ctx, 19, 22, '#756f6a', 3, 6);
        // Massive boulder torso & giant fists
        px(ctx, 6, 10, '#69625d', 20, 13);
        px(ctx, 7, 10, '#8a827b', 14, 4);
        px(ctx, 2, 13, '#5c5652', 5, 12);
        px(ctx, 25, 13, '#5c5652', 5, 12);
        px(ctx, 3, 13, '#7d7670', 3, 8);
        px(ctx, 26, 13, '#7d7670', 3, 8);
        // Glowing amber molten rune core
        px(ctx, 12, 14, '#e67e22', 8, 5);
        px(ctx, 14, 15, '#ffd447', 4, 3);
        // Chiseled stone head & glowing eyes
        px(ctx, 10, 3, '#736c66', 12, 8);
        px(ctx, 11, 3, '#968f88', 8, 2);
        px(ctx, 12, 6, '#ffaa33', 3, 2);
        px(ctx, 17, 6, '#ffaa33', 3, 2);
        // Ancient moss shoulder accent
        px(ctx, 6, 10, '#467d29', 4, 2);
        px(ctx, 22, 10, '#467d29', 4, 2);
      }),
      '#1a1715'
    )
  );

  // Boss 1: Crypt Warden — Crowned heavy gilded dread-plate & crimson cape
  m.set(
    'boss_warden',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Flowing crimson warcape
        px(ctx, 6, 12, '#8a1f1c', 20, 17);
        px(ctx, 7, 13, '#b52e28', 4, 14);
        // Heavy armored greaves
        px(ctx, 9, 22, '#3d3942', 5, 8);
        px(ctx, 18, 22, '#3d3942', 5, 8);
        px(ctx, 9, 25, '#e5b94c', 5, 2);
        px(ctx, 18, 25, '#e5b94c', 5, 2);
        // Broad gilded dread-plate torso & horned pauldrons
        px(ctx, 8, 12, '#36323b', 16, 11);
        px(ctx, 10, 13, '#504a57', 10, 6);
        px(ctx, 13, 14, '#f2ca5c', 6, 6);
        px(ctx, 14, 15, '#c9382e', 4, 4);
        px(ctx, 4, 11, '#e5b94c', 5, 5);
        px(ctx, 23, 11, '#e5b94c', 5, 5);
        // Massive boss greatsword
        px(ctx, 27, 2, '#d6dee8', 3, 18);
        px(ctx, 27, 2, '#ffffff', 1, 16);
        px(ctx, 25, 19, '#f2ca5c', 6, 2);
        // Crowned dread-helm & blazing ruby visor
        px(ctx, 10, 2, '#f5d269', 2, 4);
        px(ctx, 15, 1, '#f5d269', 2, 5);
        px(ctx, 20, 2, '#f5d269', 2, 4);
        px(ctx, 10, 4, '#e5b94c', 12, 2);
        px(ctx, 9, 6, '#36323b', 14, 7);
        px(ctx, 11, 8, '#ff4d4d', 3, 2);
        px(ctx, 18, 8, '#ff4d4d', 3, 2);
      }),
      '#141017'
    )
  );

  // Boss 2: Abyssal Archlich — Floating crowned lich with glowing frost-arcane aura
  m.set(
    'boss_lich',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Floating tattered midnight robes
        px(ctx, 8, 13, '#1f2e42', 16, 13);
        px(ctx, 10, 14, '#2d4563', 10, 9);
        px(ctx, 9, 26, '#2d4563', 3, 3);
        px(ctx, 15, 26, '#5ec8f2', 2, 4);
        px(ctx, 20, 26, '#2d4563', 3, 3);
        // Gilded arcane ribs & frost chest core
        px(ctx, 12, 15, '#e8bc4f', 8, 6);
        px(ctx, 14, 16, '#6fe6ff', 4, 4);
        px(ctx, 15, 17, '#ffffff', 2, 2);
        // Orbiting frost-cyan crystals
        px(ctx, 3, 13, '#6fe6ff', 4, 5);
        px(ctx, 4, 14, '#ffffff', 2, 2);
        px(ctx, 25, 13, '#6fe6ff', 4, 5);
        px(ctx, 26, 14, '#ffffff', 2, 2);
        // Jagged gold lich crown & skull face
        px(ctx, 9, 2, '#ffd54f', 2, 4);
        px(ctx, 14, 1, '#ffd54f', 4, 5);
        px(ctx, 21, 2, '#ffd54f', 2, 4);
        px(ctx, 9, 4, '#e5b94c', 14, 2);
        fillPixelEllipse(ctx, 16, 9, 6, 5, '#e8e2d5');
        px(ctx, 12, 8, '#4dd2ff', 3, 2);
        px(ctx, 17, 8, '#4dd2ff', 3, 2);
        px(ctx, 14, 11, '#1a1a1f', 4, 2);
      }),
      '#0f1521'
    )
  );

  // Wild Boar (facing right): Muscular russet hide, bristled dorsal mane, curved ivory tusks, fierce eyes
  m.set(
    'boar',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Curled little tail on left rump
        px(ctx, 3, 15, '#472417', 2, 2);
        px(ctx, 2, 13, '#5c3120', 2, 2);
        // Sturdy trotting legs & obsidian hooves
        px(ctx, 7, 22, '#472417', 3, 5);
        px(ctx, 7, 27, '#241712', 3, 3);
        px(ctx, 11, 23, '#3b1d12', 3, 4);
        px(ctx, 11, 27, '#241712', 3, 3);
        px(ctx, 19, 22, '#472417', 3, 5);
        px(ctx, 19, 27, '#241712', 3, 3);
        px(ctx, 22, 23, '#3b1d12', 3, 4);
        px(ctx, 22, 27, '#241712', 3, 3);
        // Barrel-chested boar body
        fillPixelEllipse(ctx, 14, 18, 9, 6, '#5c3120');
        fillPixelEllipse(ctx, 15, 16, 7, 4, '#7a442d');
        px(ctx, 10, 14, '#96583c', 8, 2);
        // Bristling dark spine mane along arched back
        px(ctx, 9, 10, '#361c12', 11, 3);
        px(ctx, 11, 9, '#4a2618', 7, 2);
        px(ctx, 13, 8, '#2b150d', 3, 1);
        // Heavy boar head & pointed ear
        px(ctx, 18, 10, '#4a2618', 3, 3);
        px(ctx, 19, 11, '#8c5345', 1, 2);
        fillPixelEllipse(ctx, 22, 17, 5, 5, '#6b3a26');
        fillPixelEllipse(ctx, 23, 16, 3, 3, '#854b33');
        // Snout & nostrils
        px(ctx, 26, 17, '#a86452', 4, 4);
        px(ctx, 27, 17, '#c47d6a', 2, 2);
        px(ctx, 28, 18, '#381a14', 1, 2);
        // Fierce glowing crimson-amber eye & furrowed brow
        px(ctx, 21, 14, '#2b150d', 4, 1);
        px(ctx, 22, 15, '#ff4f38', 2, 2);
        px(ctx, 23, 15, '#ffe066', 1, 1);
        // Gleaming curved ivory tusks jutting upward from jaw!
        px(ctx, 24, 20, '#d9ccb4', 3, 2);
        px(ctx, 26, 18, '#fff8e6', 2, 3);
        px(ctx, 27, 15, '#ffffff', 2, 3);
        px(ctx, 28, 14, '#fff8e6', 1, 2);
      }),
      '#1a0f0a'
    )
  );

  // Wild Boar Charge Pose: Head lowered low, tusks aimed straight ahead, splayed galloping hooves!
  m.set(
    'boar_charge',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Streaming tail & splayed galloping legs
        px(ctx, 1, 14, '#472417', 3, 2);
        px(ctx, 4, 22, '#3b1d12', 4, 4);
        px(ctx, 2, 26, '#241712', 4, 3);
        px(ctx, 9, 23, '#472417', 3, 4);
        px(ctx, 8, 27, '#241712', 3, 3);
        px(ctx, 20, 22, '#472417', 4, 4);
        px(ctx, 22, 26, '#241712', 4, 3);
        // Lunging horizontal muscular torso
        fillPixelEllipse(ctx, 13, 18, 9, 5, '#5c3120');
        fillPixelEllipse(ctx, 14, 16, 7, 4, '#7a442d');
        px(ctx, 7, 12, '#361c12', 12, 3);
        px(ctx, 10, 11, '#4a2618', 7, 2);
        // Lowered battering-ram head
        px(ctx, 18, 13, '#4a2618', 3, 2);
        fillPixelEllipse(ctx, 22, 19, 5, 4, '#6b3a26');
        px(ctx, 25, 19, '#b56d59', 4, 4);
        // Blazing enraged eye
        px(ctx, 21, 17, '#ff3b30', 3, 2);
        px(ctx, 23, 17, '#fff3a1', 1, 1);
        // Tusks thrust forward like spears!
        px(ctx, 25, 21, '#d9ccb4', 3, 2);
        px(ctx, 27, 19, '#fff8e6', 4, 2);
        px(ctx, 29, 17, '#ffffff', 2, 2);
      }),
      '#1a0f0a'
    )
  );

  // Timber Wolf (facing right): Sleek silver-ash coat, pointed ears, bushy tail, glowing amber eyes
  m.set(
    'wolf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Bushy swept tail
        px(ctx, 2, 15, '#565e6b', 6, 3);
        px(ctx, 3, 14, '#737d8c', 5, 2);
        px(ctx, 2, 16, '#cfd7e3', 2, 2);
        // Athletic legs & dark paws
        px(ctx, 8, 21, '#565e6b', 3, 6);
        px(ctx, 8, 27, '#2d333d', 3, 3);
        px(ctx, 12, 22, '#434a54', 3, 5);
        px(ctx, 12, 27, '#2d333d', 3, 3);
        px(ctx, 18, 21, '#565e6b', 3, 6);
        px(ctx, 18, 27, '#2d333d', 3, 3);
        px(ctx, 21, 22, '#434a54', 3, 5);
        px(ctx, 21, 27, '#2d333d', 3, 3);
        // Lean grey body & cream chest ruff
        fillPixelEllipse(ctx, 14, 18, 8, 5, '#646e7d');
        fillPixelEllipse(ctx, 14, 16, 7, 3, '#838fa1');
        px(ctx, 10, 21, '#cfd7e3', 9, 2);
        px(ctx, 18, 15, '#d8dfe8', 5, 5);
        // Pointed wolf ears & sharp head
        px(ctx, 18, 6, '#565e6b', 2, 5);
        px(ctx, 21, 7, '#646e7d', 2, 4);
        px(ctx, 19, 8, '#a88c8c', 1, 2);
        fillPixelEllipse(ctx, 22, 13, 5, 4, '#737d8c');
        px(ctx, 20, 10, '#9aa5b5', 5, 2);
        // Snout, black nose & gleaming white fangs
        px(ctx, 25, 13, '#8c97a8', 5, 3);
        px(ctx, 28, 13, '#1e2229', 2, 2);
        px(ctx, 25, 16, '#ffffff', 4, 1);
        px(ctx, 26, 17, '#ffffff', 1, 1);
        px(ctx, 28, 17, '#ffffff', 1, 1);
        // Fierce amber predator eye
        px(ctx, 22, 11, '#ffbe3b', 2, 2);
        px(ctx, 23, 11, '#fff6c2', 1, 1);
      }),
      '#151820'
    )
  );

  // Timber Wolf Lunge Bite Pose: Stretched leaping body with jaws snapped open wide!
  m.set(
    'wolf_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Streaming tail & outstretched leaping paws
        px(ctx, 1, 16, '#565e6b', 6, 3);
        px(ctx, 1, 17, '#cfd7e3', 2, 2);
        px(ctx, 4, 23, '#434a54', 5, 3);
        px(ctx, 2, 25, '#2d333d', 3, 3);
        px(ctx, 21, 21, '#646e7d', 6, 3);
        px(ctx, 25, 23, '#2d333d', 4, 3);
        // Lunging torso
        fillPixelEllipse(ctx, 13, 18, 8, 4, '#646e7d');
        fillPixelEllipse(ctx, 14, 16, 7, 3, '#838fa1');
        px(ctx, 16, 16, '#d8dfe8', 5, 4);
        // Laid-back ears & snapping open jaws!
        px(ctx, 17, 9, '#565e6b', 4, 2);
        fillPixelEllipse(ctx, 22, 14, 5, 4, '#737d8c');
        px(ctx, 25, 11, '#9aa5b5', 5, 3);
        px(ctx, 28, 11, '#1e2229', 2, 2);
        px(ctx, 25, 16, '#737d8c', 5, 2);
        px(ctx, 25, 14, '#7d1e2b', 4, 2);
        px(ctx, 26, 13, '#ffffff', 1, 2);
        px(ctx, 28, 13, '#ffffff', 1, 2);
        px(ctx, 27, 16, '#ffffff', 2, 1);
        // Glowing amber eye
        px(ctx, 22, 12, '#ffbe3b', 2, 2);
        px(ctx, 23, 12, '#ffffff', 1, 1);
      }),
      '#151820'
    )
  );

  // Crypt Skeleton Sword Slash Pose: Notched bone-iron sword swept horizontally forward!
  m.set(
    'skeleton_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 14, '#2d2836', 12, 13);
        px(ctx, 10, 22, '#e3ddd1', 2, 8);
        px(ctx, 18, 22, '#e3ddd1', 2, 8);
        px(ctx, 9, 28, '#bfb7a8', 3, 2);
        px(ctx, 18, 28, '#bfb7a8', 3, 2);
        px(ctx, 14, 13, '#e3ddd1', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 10, ry, '#e8e2d5', 10, 2);
          px(ctx, 11, ry, '#ffffff', 6, 1);
        }
        // Lunging skeletal arm + horizontally extended sword + slash glint!
        px(ctx, 7, 15, '#d9d2c5', 3, 6);
        px(ctx, 20, 15, '#e8e2d5', 5, 3);
        px(ctx, 23, 13, '#7a5a3a', 2, 7);
        px(ctx, 25, 15, '#ffffff', 6, 2);
        px(ctx, 25, 17, '#b8c4d4', 5, 2);
        px(ctx, 24, 12, '#e8f1ff', 5, 1);
        // Bleached skull leaning forward
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#e8e2d5');
        px(ctx, 13, 4, '#ffffff', 5, 2);
        px(ctx, 13, 8, '#1e1a18', 3, 2);
        px(ctx, 18, 8, '#ff5947', 2, 2);
        px(ctx, 13, 12, '#cfc8ba', 6, 2);
      }),
      '#181617'
    )
  );

  // Bone Archer (facing right): Hooded amethyst cowl over bleached skull, quiver & drawn bone longbow!
  m.set(
    'skeleton_archer',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Quiver of violet-fletched bone arrows on back
        px(ctx, 6, 9, '#5e4028', 3, 8);
        px(ctx, 5, 7, '#c47dff', 2, 3);
        px(ctx, 7, 6, '#e0b3ff', 2, 3);
        // Tattered amethyst ranger cloak
        px(ctx, 9, 13, '#3b2257', 12, 14);
        px(ctx, 10, 14, '#593482', 6, 11);
        // Bony legs
        px(ctx, 11, 22, '#e3ddd1', 2, 8);
        px(ctx, 17, 22, '#e3ddd1', 2, 8);
        px(ctx, 10, 28, '#bfb7a8', 3, 2);
        px(ctx, 17, 28, '#bfb7a8', 3, 2);
        // Exposed ribcage beneath cloak
        for (const ry of [15, 18, 20]) {
          px(ctx, 12, ry, '#e8e2d5', 7, 2);
          px(ctx, 13, ry, '#ffffff', 4, 1);
        }
        // Hooded amethyst cowl framing skull with glowing violet eyes
        px(ctx, 10, 3, '#4a2d6b', 11, 3);
        px(ctx, 9, 5, '#5e3887', 13, 8);
        px(ctx, 11, 4, '#7d4eb0', 6, 2);
        fillPixelEllipse(ctx, 16, 9, 4, 4, '#e8e2d5');
        px(ctx, 14, 8, '#c47dff', 2, 2);
        px(ctx, 18, 8, '#c47dff', 2, 2);
        px(ctx, 18, 8, '#ffffff', 1, 1);
        // Skeletal bow arm & curved ivory bone longbow with cursed arrow nocked!
        px(ctx, 19, 16, '#e3ddd1', 6, 2);
        px(ctx, 24, 9, '#d9cfc0', 2, 3);
        px(ctx, 26, 11, '#efe8d8', 2, 4);
        px(ctx, 27, 15, '#ffffff', 2, 5);
        px(ctx, 26, 20, '#efe8d8', 2, 4);
        px(ctx, 24, 23, '#d9cfc0', 2, 3);
        // Bowstring & glowing violet-tipped bone arrow
        px(ctx, 23, 11, '#cfc8d9', 1, 12);
        px(ctx, 21, 17, '#f2ead8', 9, 1);
        px(ctx, 28, 16, '#c47dff', 3, 3);
        px(ctx, 30, 17, '#ffffff', 1, 1);
      }),
      '#16101f'
    )
  );

  // Ashen Golem Seismic Slam Pose: Both massive boulder fists raised high overhead glowing molten orange!
  m.set(
    'golem_slam',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Planted heavy legs
        px(ctx, 8, 22, '#57524e', 6, 8);
        px(ctx, 18, 22, '#57524e', 6, 8);
        px(ctx, 9, 22, '#756f6a', 3, 6);
        px(ctx, 19, 22, '#756f6a', 3, 6);
        // Massive torso with blazing magma cracks
        px(ctx, 6, 11, '#69625d', 20, 12);
        px(ctx, 7, 11, '#8a827b', 14, 4);
        px(ctx, 11, 14, '#ff6d1f', 10, 6);
        px(ctx, 13, 15, '#ffe066', 6, 4);
        px(ctx, 15, 16, '#ffffff', 2, 2);
        // Both huge boulder fists hoisted overhead ready to smash!
        px(ctx, 1, 3, '#5c5652', 7, 11);
        px(ctx, 2, 3, '#8a827b', 4, 7);
        px(ctx, 3, 5, '#ffaa33', 3, 3);
        px(ctx, 24, 3, '#5c5652', 7, 11);
        px(ctx, 25, 3, '#8a827b', 4, 7);
        px(ctx, 26, 5, '#ffaa33', 3, 3);
        // Head glowing bright molten gold
        px(ctx, 10, 4, '#736c66', 12, 8);
        px(ctx, 11, 4, '#968f88', 8, 2);
        px(ctx, 12, 7, '#ffe066', 3, 2);
        px(ctx, 17, 7, '#ffe066', 3, 2);
      }),
      '#1a1715'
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
      '#1c120a'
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
      '#16141a'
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
      '#1a130b'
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
      '#141c29'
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
      '#0f1926'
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
        px(ctx, 11, 8, '#0f172a', 10, 3);
        px(ctx, 12, 9, '#38bdf8', 3, 2);
        px(ctx, 17, 9, '#38bdf8', 3, 2);
      }),
      '#0e1624'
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
      '#131f12'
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
      '#1a0b06'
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
      '#241405'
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
      '#081526'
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
      '#1a0b08'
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
      '#140909'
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
        px(ctx, 11, 8, '#18181b', 10, 5);
        px(ctx, 13, 10, '#fde047', 2, 2);
        px(ctx, 17, 10, '#fde047', 2, 2);
        // Floating magma spell orb & charred staff
        px(ctx, 24, 11, '#78350f', 2, 16);
        px(ctx, 22, 6, '#f97316', 6, 6);
        px(ctx, 23, 7, '#fef08a', 4, 4);
      }),
      '#1a0808'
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
      '#170707'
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
      '#1c0606'
    )
  );

  // Skeleton Swordsman (Meadows): Classic bleached skeleton holding steel sword & cracked wooden buckler!
  m.set(
    'skeleton_sword',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Bone legs & rusted shin wraps
        px(ctx, 11, 22, '#e8e2d5', 3, 7);
        px(ctx, 18, 22, '#e8e2d5', 3, 7);
        px(ctx, 10, 28, '#bfb7a8', 4, 2);
        px(ctx, 18, 28, '#bfb7a8', 4, 2);
        // Spine & ivory ribcage with worn leather belt
        px(ctx, 15, 13, '#e8e2d5', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 11, ry, '#f2ece1', 10, 2);
          px(ctx, 12, ry, '#ffffff', 6, 1);
        }
        px(ctx, 11, 21, '#6e4a2a', 10, 2);
        px(ctx, 15, 21, '#d9b452', 2, 2);
        // Left arm with cracked wooden round buckler
        px(ctx, 8, 15, '#d9d2c5', 3, 6);
        fillPixelEllipse(ctx, 6, 19, 4, 5, '#6e4726');
        fillPixelEllipse(ctx, 6, 19, 3, 4, '#8f6036');
        px(ctx, 5, 18, '#b8c4d4', 2, 2);
        px(ctx, 4, 16, '#422914', 1, 5); // crack
        // Right bone arm hoisting a gleaming iron broadsword!
        px(ctx, 21, 15, '#d9d2c5', 3, 6);
        px(ctx, 25, 6, '#dbe5f0', 2, 13);
        px(ctx, 25, 6, '#ffffff', 1, 11);
        px(ctx, 27, 8, '#8d9cb0', 1, 11);
        px(ctx, 23, 18, '#c9973e', 6, 2);
        px(ctx, 25, 20, '#5c3c22', 2, 3);
        // Grinning skull with glowing ember pinpricks
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#f2ece1');
        px(ctx, 13, 4, '#ffffff', 6, 2);
        px(ctx, 12, 8, '#1a1614', 3, 2);
        px(ctx, 17, 8, '#1a1614', 3, 2);
        px(ctx, 13, 8, '#ff784f', 1, 1);
        px(ctx, 18, 8, '#ff784f', 1, 1);
        px(ctx, 13, 12, '#cfc8ba', 6, 2);
      }),
      '#181617'
    )
  );
  m.set(
    'skeleton_sword_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Lunging bone stance
        px(ctx, 9, 22, '#e8e2d5', 3, 7);
        px(ctx, 19, 22, '#e8e2d5', 3, 7);
        px(ctx, 8, 28, '#bfb7a8', 4, 2);
        px(ctx, 19, 28, '#bfb7a8', 4, 2);
        px(ctx, 14, 13, '#e8e2d5', 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, 10, ry, '#f2ece1', 10, 2);
        }
        fillPixelEllipse(ctx, 6, 18, 4, 5, '#8f6036');
        px(ctx, 5, 17, '#b8c4d4', 2, 2);
        // Skull tilted forward
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#f2ece1');
        px(ctx, 13, 8, '#ff784f', 2, 2);
        px(ctx, 18, 8, '#ff784f', 2, 2);
        // Forward horizontal sword slash!
        px(ctx, 20, 16, '#d9d2c5', 4, 3);
        px(ctx, 22, 13, '#c9973e', 2, 8);
        px(ctx, 24, 15, '#ffffff', 7, 2);
        px(ctx, 24, 17, '#9aa8ba', 7, 1);
      }),
      '#181617'
    )
  );

  // Goblin Footman (Meadows Melee): Spiked iron cap, round shield, heavy notched cleaver!
  m.set(
    'goblin_melee',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 11, 23, '#4f8536', 3, 4);
        px(ctx, 18, 23, '#4f8536', 3, 4);
        px(ctx, 10, 27, '#422c1b', 4, 3);
        px(ctx, 18, 27, '#422c1b', 4, 3);
        // Studded leather jerkin
        px(ctx, 10, 15, '#593b22', 12, 9);
        px(ctx, 11, 15, '#7a5230', 8, 5);
        px(ctx, 10, 20, '#362112', 12, 2);
        px(ctx, 15, 20, '#e5b94c', 2, 2);
        // Round spiked iron shield on left
        fillPixelEllipse(ctx, 7, 19, 4, 5, '#5b6470');
        fillPixelEllipse(ctx, 7, 19, 3, 4, '#7d8896');
        px(ctx, 6, 18, '#e2e8f0', 2, 2);
        // Wide notched cleaver sword on right
        px(ctx, 22, 16, '#5c9640', 3, 5);
        px(ctx, 25, 9, '#b8c4d1', 4, 10);
        px(ctx, 25, 9, '#ffffff', 1, 9);
        px(ctx, 28, 12, '#3d444d', 1, 2); // blade notch
        px(ctx, 24, 18, '#6e492b', 4, 2);
        // Pointed ears + spiked iron cap
        px(ctx, 5, 10, '#4c8034', 5, 3);
        px(ctx, 22, 10, '#4c8034', 5, 3);
        fillPixelEllipse(ctx, 16, 11, 6, 5, '#5c9640');
        px(ctx, 10, 5, '#5b6470', 12, 4);
        px(ctx, 11, 5, '#94a3b8', 8, 2);
        px(ctx, 15, 2, '#cbd5e1', 2, 4); // helmet spike
        px(ctx, 12, 11, '#facc15', 2, 2);
        px(ctx, 18, 11, '#facc15', 2, 2);
      }),
      '#172112'
    )
  );
  m.set(
    'goblin_melee_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 23, '#4f8536', 3, 4);
        px(ctx, 19, 23, '#4f8536', 3, 4);
        px(ctx, 9, 27, '#422c1b', 4, 3);
        px(ctx, 19, 27, '#422c1b', 4, 3);
        px(ctx, 10, 15, '#7a5230', 12, 9);
        fillPixelEllipse(ctx, 7, 18, 4, 5, '#7d8896');
        px(ctx, 5, 10, '#4c8034', 5, 3);
        fillPixelEllipse(ctx, 16, 11, 6, 5, '#5c9640');
        px(ctx, 10, 5, '#5b6470', 12, 4);
        px(ctx, 15, 2, '#cbd5e1', 2, 4);
        px(ctx, 13, 11, '#ff5947', 2, 2);
        px(ctx, 19, 11, '#ff5947', 2, 2);
        // Lunging forward cleaver chop!
        px(ctx, 21, 15, '#5c9640', 4, 3);
        px(ctx, 24, 13, '#ffffff', 7, 4);
        px(ctx, 24, 16, '#8d9cb0', 7, 2);
      }),
      '#172112'
    )
  );

  // Briar Brute (Meadows Heavy Melee): Broad mossy woodland troll wielding a spiked oak club!
  m.set(
    'briar_brute',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Thick mossy legs
        px(ctx, 8, 22, '#3c6134', 6, 8);
        px(ctx, 18, 22, '#3c6134', 6, 8);
        px(ctx, 7, 27, '#2a4524', 7, 3);
        px(ctx, 18, 27, '#2a4524', 7, 3);
        // Hulking bark-and-moss torso
        fillPixelEllipse(ctx, 16, 17, 9, 8, '#46733b');
        fillPixelEllipse(ctx, 15, 15, 7, 5, '#5d944c');
        px(ctx, 9, 10, '#74b856', 14, 3); // mossy shoulder tufts
        px(ctx, 10, 21, '#5c3c20', 12, 3); // vine belt
        // Heavy head & glowing amber eyes + tusks
        fillPixelEllipse(ctx, 16, 9, 6, 5, '#4c7a40');
        px(ctx, 12, 8, '#fbbf24', 2, 2);
        px(ctx, 18, 8, '#fbbf24', 2, 2);
        px(ctx, 13, 12, '#f5eedc', 2, 2);
        px(ctx, 17, 12, '#f5eedc', 2, 2);
        // Massive thorny oak warclub!
        px(ctx, 23, 14, '#4c7a40', 4, 7);
        px(ctx, 25, 4, '#6b4222', 5, 16);
        px(ctx, 26, 5, '#966136', 2, 13);
        px(ctx, 24, 6, '#e2e8f0', 2, 2); // thorn spike
        px(ctx, 29, 9, '#e2e8f0', 2, 2);
      }),
      '#142111'
    )
  );

  // Ashen Orc Marauder (Ruins Melee): Crimson-plated tusked orc warrior with heavy crescent battleaxe!
  m.set(
    'orc_marauder',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 22, '#3b2c2a', 5, 8);
        px(ctx, 17, 22, '#3b2c2a', 5, 8);
        px(ctx, 9, 27, '#261c1a', 6, 3);
        px(ctx, 17, 27, '#261c1a', 6, 3);
        // Iron & crimson warplate torso
        px(ctx, 8, 13, '#6e2323', 16, 10);
        px(ctx, 10, 14, '#993232', 12, 6);
        px(ctx, 6, 12, '#4b5563', 5, 4); // spiked pauldrons
        px(ctx, 21, 12, '#4b5563', 5, 4);
        px(ctx, 8, 20, '#362319', 16, 2);
        px(ctx, 14, 20, '#f59e0b', 4, 2);
        // Tusked dark-green orc head
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#476e38');
        fillPixelEllipse(ctx, 15, 7, 4, 3, '#5d8f49');
        px(ctx, 12, 8, '#ef4444', 2, 2);
        px(ctx, 18, 8, '#ef4444', 2, 2);
        px(ctx, 12, 11, '#f8fafc', 2, 2); // upturned tusks
        px(ctx, 18, 11, '#f8fafc', 2, 2);
        // Crescent war battleaxe held upright!
        px(ctx, 24, 6, '#5c3c22', 2, 18);
        px(ctx, 26, 6, '#cbd5e1', 5, 8);
        px(ctx, 29, 7, '#ffffff', 2, 6);
        px(ctx, 26, 8, '#94a3b8', 3, 4);
      }),
      '#1a1111'
    )
  );
  m.set(
    'orc_marauder_attack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 22, '#3b2c2a', 5, 8);
        px(ctx, 18, 22, '#3b2c2a', 5, 8);
        px(ctx, 8, 13, '#993232', 15, 10);
        px(ctx, 6, 12, '#4b5563', 5, 4);
        fillPixelEllipse(ctx, 16, 8, 6, 5, '#476e38');
        px(ctx, 13, 8, '#ef4444', 2, 2);
        px(ctx, 19, 8, '#ef4444', 2, 2);
        px(ctx, 13, 11, '#f8fafc', 2, 2);
        px(ctx, 19, 11, '#f8fafc', 2, 2);
        // Sweeping battleaxe cleave forward!
        px(ctx, 21, 15, '#5c3c22', 6, 2);
        px(ctx, 25, 10, '#cbd5e1', 6, 10);
        px(ctx, 29, 11, '#ffffff', 2, 8);
      }),
      '#1a1111'
    )
  );

  // Crypt Dreadblade (Ruins Heavy Melee): Horned obsidian undead knight with glowing violet greatsword!
  m.set(
    'dread_knight',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Dark tattered cloak & obsidian greaves
        px(ctx, 9, 14, '#241830', 14, 14);
        px(ctx, 10, 22, '#3b4252', 4, 8);
        px(ctx, 18, 22, '#3b4252', 4, 8);
        // Runic dark steel chestplate
        px(ctx, 9, 13, '#2e3440', 14, 10);
        px(ctx, 10, 14, '#4c566a', 10, 6);
        px(ctx, 14, 15, '#c084fc', 4, 4); // cursed chest sigil
        px(ctx, 7, 12, '#4c566a', 4, 4);
        px(ctx, 21, 12, '#4c566a', 4, 4);
        // Horned obsidian helm + violet visor glow
        px(ctx, 8, 2, '#94a3b8', 3, 5);
        px(ctx, 21, 2, '#94a3b8', 3, 5);
        px(ctx, 10, 4, '#2e3440', 12, 9);
        px(ctx, 11, 5, '#4c566a', 8, 4);
        px(ctx, 11, 8, '#110c17', 10, 2);
        px(ctx, 12, 8, '#d8b4fe', 2, 2);
        px(ctx, 18, 8, '#d8b4fe', 2, 2);
        // Tall cursed rune greatsword!
        px(ctx, 26, 2, '#a855f7', 3, 18);
        px(ctx, 27, 3, '#f3e8ff', 1, 16);
        px(ctx, 23, 19, '#94a3b8', 8, 2);
      }),
      '#120c1c'
    )
  );

  // Sunblade Marauder (Sunscorched Dunes Melee): Desert duelist with crimson turban & golden scimitar!
  m.set(
    'desert_raider',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 11, 22, '#a16207', 4, 7);
        px(ctx, 17, 22, '#a16207', 4, 7);
        px(ctx, 10, 28, '#5c3416', 5, 2);
        px(ctx, 17, 28, '#5c3416', 5, 2);
        // Desert silk vest & gilded sash
        px(ctx, 9, 13, '#b45309', 14, 10);
        px(ctx, 11, 14, '#f59e0b', 10, 6);
        px(ctx, 9, 19, '#991b1b', 14, 3);
        px(ctx, 14, 19, '#fde047', 4, 3);
        // Wrapped turban & veiled fierce eyes
        fillPixelEllipse(ctx, 16, 7, 7, 5, '#dc2626');
        px(ctx, 11, 4, '#f87171', 8, 2);
        px(ctx, 15, 5, '#fde047', 2, 2); // gold turban jewel
        px(ctx, 11, 9, '#d9a473', 10, 4);
        px(ctx, 12, 10, '#1c1917', 2, 2);
        px(ctx, 18, 10, '#1c1917', 2, 2);
        px(ctx, 10, 12, '#7c2d12', 12, 2); // face veil
        // Gleaming curved sun-scimitar!
        px(ctx, 23, 15, '#d9a473', 3, 5);
        px(ctx, 25, 6, '#fde68a', 3, 11);
        px(ctx, 27, 4, '#ffffff', 3, 7);
        px(ctx, 24, 17, '#f59e0b', 5, 2);
      }),
      '#24140a'
    )
  );

  // Frostfang Berserker (Frostpeak Summit Melee): Fur-mantled ice barbarian dual-wielding twin frost axes!
  m.set(
    'frost_berserker',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 10, 22, '#334155', 4, 7);
        px(ctx, 18, 22, '#334155', 4, 7);
        px(ctx, 9, 27, '#475569', 5, 3);
        px(ctx, 18, 27, '#475569', 5, 3);
        // Frost-fur mantle & leather harness
        px(ctx, 8, 12, '#cbd5e1', 16, 4);
        px(ctx, 9, 12, '#f8fafc', 12, 2);
        px(ctx, 10, 15, '#1e3a5f', 12, 8);
        px(ctx, 11, 16, '#38bdf8', 10, 2); // warpaint stripe
        px(ctx, 10, 20, '#473120', 12, 2);
        // Horned frost-iron helm & icy beard
        px(ctx, 8, 3, '#e2e8f0', 3, 4);
        px(ctx, 21, 3, '#e2e8f0', 3, 4);
        px(ctx, 11, 4, '#475569', 10, 5);
        px(ctx, 11, 8, '#e2b89b', 10, 4);
        px(ctx, 12, 9, '#38bdf8', 2, 2);
        px(ctx, 18, 9, '#38bdf8', 2, 2);
        px(ctx, 11, 11, '#94a3b8', 10, 3); // braided frost beard
        // Twin frost-edged handaxes (left + right!)
        px(ctx, 4, 10, '#5c3c22', 2, 12);
        px(ctx, 1, 9, '#7dd3fc', 4, 6);
        px(ctx, 1, 10, '#ffffff', 1, 4);
        px(ctx, 26, 10, '#5c3c22', 2, 12);
        px(ctx, 27, 9, '#7dd3fc', 4, 6);
        px(ctx, 30, 10, '#ffffff', 1, 4);
      }),
      '#0b1626'
    )
  );

  // Synthesize crisp attack/windup pose frames for bosses & Lv.15–40 biome monsters
  const attackAccentBySprite: Record<string, string> = {
    boss_warden: '#ef4444',
    boss_lich: '#38bdf8',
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

  // Harvestable Tree Species (32x40 tall lush trees so each woodcutting tier looks distinct!)
  const makeHarvestTree = (species: 'oak' | 'birch' | 'willow' | 'elderwood' | 'ashen') =>
    applyPixelOutline(
      makeCanvas(32, 40, (ctx) => {
        const trunkDark =
          species === 'birch'
            ? '#b0aaa0'
            : species === 'willow'
              ? '#4a523c'
              : species === 'elderwood'
                ? '#2c1e38'
                : species === 'ashen'
                  ? '#1c1917'
                  : '#4a2c16';
        const trunkMid =
          species === 'birch'
            ? '#dedad0'
            : species === 'willow'
              ? '#697554'
              : species === 'elderwood'
                ? '#49315e'
                : species === 'ashen'
                  ? '#292524'
                  : '#734522';
        const trunkHi =
          species === 'birch'
            ? '#f5f2eb'
            : species === 'willow'
              ? '#85946c'
              : species === 'elderwood'
                ? '#6b4987'
                : species === 'ashen'
                  ? '#57534e'
                  : '#965d32';

        // Gnarled roots & sturdy trunk
        px(ctx, 11, 25, trunkDark, 10, 13);
        px(ctx, 12, 24, trunkMid, 8, 13);
        px(ctx, 13, 25, trunkHi, 3, 11);
        px(ctx, 9, 35, trunkDark, 4, 3);
        px(ctx, 19, 35, trunkDark, 4, 3);
        if (species === 'birch') {
          px(ctx, 12, 28, '#36332f', 4, 1);
          px(ctx, 16, 32, '#36332f', 3, 1);
          px(ctx, 13, 35, '#36332f', 3, 1);
        } else if (species === 'elderwood') {
          px(ctx, 14, 29, '#ffae3b', 2, 4);
          px(ctx, 15, 30, '#fff099', 1, 2);
        } else if (species === 'ashen') {
          // Glowing magma fissures splitting the charred basalt trunk
          px(ctx, 14, 27, '#ea580c', 2, 7);
          px(ctx, 15, 29, '#fde047', 1, 4);
          px(ctx, 17, 32, '#f97316', 1, 3);
        }

        // Layered species canopy
        const cDark =
          species === 'birch'
            ? '#528024'
            : species === 'willow'
              ? '#245940'
              : species === 'elderwood'
                ? '#361f54'
                : species === 'ashen'
                  ? '#27201e'
                  : '#1f5425';
        const cMid =
          species === 'birch'
            ? '#88bf36'
            : species === 'willow'
              ? '#3d8f66'
              : species === 'elderwood'
                ? '#5c368f'
                : species === 'ashen'
                  ? '#443530'
                  : '#35853b';
        const cHi =
          species === 'birch'
            ? '#d9eb52'
            : species === 'willow'
              ? '#78cc99'
              : species === 'elderwood'
                ? '#a36bf0'
                : species === 'ashen'
                  ? '#c2410c'
                  : '#6cc452';

        px(ctx, 4, 12, cDark, 24, 15);
        px(ctx, 7, 6, cDark, 18, 8);
        px(ctx, 5, 11, cMid, 22, 12);
        px(ctx, 8, 5, cMid, 16, 8);
        px(ctx, 11, 3, cMid, 10, 4);
        // Sunlit leaf clusters
        px(ctx, 8, 7, cHi, 7, 4);
        px(ctx, 16, 6, cHi, 6, 4);
        px(ctx, 7, 13, cHi, 6, 3);
        px(ctx, 18, 12, cHi, 7, 3);
        px(ctx, 12, 16, cHi, 5, 3);

        if (species === 'willow') {
          // Graceful drooping willow vine fronds
          px(ctx, 5, 22, cMid, 3, 9);
          px(ctx, 9, 23, cHi, 2, 8);
          px(ctx, 21, 23, cHi, 2, 8);
          px(ctx, 24, 22, cMid, 3, 9);
        } else if (species === 'elderwood') {
          // Twinkling golden-amber spirit blossoms in canopy!
          px(ctx, 10, 9, '#ffd54f', 2, 2);
          px(ctx, 19, 8, '#ffe885', 2, 2);
          px(ctx, 14, 14, '#ffae3b', 2, 2);
          px(ctx, 21, 16, '#ffd54f', 2, 2);
          px(ctx, 8, 17, '#ffe885', 2, 2);
        } else if (species === 'ashen') {
          // Glowing smoldering ember sparks & volcanic ash fronds
          px(ctx, 9, 8, '#fb923c', 2, 2);
          px(ctx, 18, 7, '#fde047', 2, 2);
          px(ctx, 13, 13, '#ef4444', 2, 2);
          px(ctx, 21, 14, '#fb923c', 2, 2);
          px(ctx, 7, 16, '#fde047', 2, 2);
          px(ctx, 16, 17, '#f97316', 2, 2);
        }
      }),
      '#141a12'
    );

  obj.set('tree_oak', makeHarvestTree('oak'));
  obj.set('tree_birch', makeHarvestTree('birch'));
  obj.set('tree_willow', makeHarvestTree('willow'));
  obj.set('tree_elderwood', makeHarvestTree('elderwood'));
  obj.set('tree_ashen', makeHarvestTree('ashen'));

  // Freshly Chopped Tree Stump (shown while a harvestable tree regrows)
  obj.set(
    'tree_stump',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 9, 20, '#4f2f18', 14, 9);
        px(ctx, 7, 25, '#4f2f18', 4, 4);
        px(ctx, 21, 25, '#4f2f18', 4, 4);
        px(ctx, 10, 21, '#784a26', 12, 7);
        px(ctx, 11, 21, '#996236', 4, 6);
        // Fresh pale cut wood rings on top
        px(ctx, 10, 18, '#cfa46b', 12, 4);
        px(ctx, 11, 19, '#ebd09b', 10, 2);
        px(ctx, 14, 19, '#9e6f3d', 4, 1);
      }),
      '#18120e'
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

    // Build 32x32 NPCs, Monsters, Bosses & Obelisks
    this._npcs.set('npc_blacksmith', drawNpc32('blacksmith'));
    this._npcs.set('npc_pq', drawNpc32('pq'));
    this._npcs.set('npc_healer', drawNpc32('healer'));
    this._npcs.set('npc_merchant', drawNpc32('merchant'));
    this._npcs.set('npc_angler', drawNpc32('angler'));
    this._npcs.set('npc_banker', drawNpc32('banker'));
    this._npcs.set('npc_miner', drawNpc32('miner'));
    this._npcs.set('npc_slayer', drawNpc32('slayer'));
    this._npcs.set('npc_zahra', drawNpc32('zahra'));
    this._npcs.set('npc_eirik', drawNpc32('eirik'));
    this._npcs.set('npc_exchange', drawNpc32('exchange'));
    this._npcs.set('npc_instructor_knight', drawNpc32('instructor_knight'));
    this._npcs.set('npc_instructor_wizard', drawNpc32('instructor_wizard'));
    this._npcs.set('npc_instructor_ranger', drawNpc32('instructor_ranger'));
    this._npcs.set('npc_stylist', drawNpc32('stylist'));
    this._npcs.set('npc_pet_keeper', drawNpc32('pet_keeper'));
    this._npcs.set('npc_librarian', drawNpc32('librarian'));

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
