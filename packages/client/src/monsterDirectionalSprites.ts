import { isConstrainedMobileDevice, lruSetCanvas, trimCanvasMap } from './canvasMemory';
import type { SpriteView5 } from './directionalFacing';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';
import {
  DARK_SLATE_STONE,
  FORGED_STEEL,
  MOSS_GREEN,
  OAK_WOOD,
  WARM_BRASS,
  WEATHERED_STONE,
  WORLD_INK
} from './worldPalette';

const INK = WORLD_INK.primary;

export type MonsterWalkFrame = 0 | 1 | 2 | 3;

const MAX_MONSTER_DIR_CACHE = isConstrainedMobileDevice() ? 320 : 1200;
const MAX_MONSTER_FLASH_CACHE = isConstrainedMobileDevice() ? 160 : 600;
const monsterDirCache = new Map<string, HTMLCanvasElement>();
const monsterDirFlashCache = new Map<string, HTMLCanvasElement>();

export function trimMonsterDirectionalCaches(dirTarget = 96, flashTarget = 48): number {
  return trimCanvasMap(monsterDirCache, dirTarget) + trimCanvasMap(monsterDirFlashCache, flashTarget);
}

function lruGet(cache: Map<string, HTMLCanvasElement>, key: string): HTMLCanvasElement | undefined {
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
  }
  return hit;
}

function lruSet(cache: Map<string, HTMLCanvasElement>, key: string, value: HTMLCanvasElement, limit: number): void {
  lruSetCanvas(cache, key, value, limit);
}

/** Softens the bottom contact outline on slimes so they glue seamlessly onto grass & dirt. */
function makeGroundedSlime(drawFn: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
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
          d[idx + 1] = 54;
          d[idx + 2] = 26;
          d[idx + 3] = y === 31 ? 135 : 195;
        }
      }
    }
    octx.putImageData(img, 0, 0);
  }
  return outlined;
}

/** Clean compact 2x2 dark-pine slime eye with a soft mint sheen (zero stark white bug dots). */
function drawSlimeEye(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  px(ctx, x, y, '#142615', 2, 2);
  px(ctx, x, y, '#d8f5dc', 1, 1);
}

// ====================================================================================================
// 1. EMERALD SLIME (5 views x 4 roll frames — front eyes, 3/4 front, side roll, 3/4 back, full rear!)
// ====================================================================================================
function drawSlimeDirectional(view: SpriteView5, frame: MonsterWalkFrame, isMoving: boolean): HTMLCanvasElement {
  const pulse = isMoving ? (frame === 1 ? -1 : frame === 3 ? 1 : 0) : 0;
  const shift = isMoving ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0;
  return makeGroundedSlime((ctx) => {
    // Wide wet sticky belly glued flush on rows 28..30
    px(ctx, 4, 28, '#1a4f25', 24, 3);
    px(ctx, 2, 29, '#22632e', 28, 2);
    px(ctx, 6, 29, '#2d7a3a', 20, 1);

    const cx = view === 'down' || view === 'up' ? 16 : 16 + shift;
    const domeY = 22 + pulse;
    fillPixelEllipse(ctx, cx, 25, 12, 5, '#256932');
    fillPixelEllipse(ctx, cx, domeY, 11, 7 - pulse, '#398f46');
    fillPixelEllipse(ctx, cx - (view === 'up' ? 0 : 1), domeY - 2, 9, 6 - pulse, '#58bd60');
    fillPixelEllipse(ctx, cx - 2, domeY - 4, 5, 3, '#88e388');
    // Subtle warm bottom-right internal shadow crescent
    px(ctx, cx + 6, domeY + 2, '#246630', 4, 3);
    px(ctx, 7, 30, '#368744', 5, 1);
    px(ctx, 19, 30, '#2e783b', 6, 1);

    // Warm sunlit top-left specular gleam
    const gx = view === 'up' ? 13 : view === 'up_diag' ? 12 : 11;
    px(ctx, gx, 16 + pulse, '#d4f7d4', 4, 2);
    px(ctx, gx - 1, 18 + pulse, '#f2fff0', 2, 1);

    if (view === 'down') {
      drawSlimeEye(ctx, 11, 22 + pulse);
      drawSlimeEye(ctx, 19, 22 + pulse);
      px(ctx, 23, 26, '#92e895', 2, 2);
      px(ctx, 7, 26, '#75cf7b', 2, 1);
    } else if (view === 'down_diag') {
      drawSlimeEye(ctx, 13 + shift, 22 + pulse);
      drawSlimeEye(ctx, 20 + shift, 22 + pulse);
      px(ctx, 8, 25, '#92e895', 2, 2);
      px(ctx, 11, 27, '#75cf7b', 2, 1);
    } else if (view === 'side') {
      drawSlimeEye(ctx, 16 + shift, 22 + pulse);
      drawSlimeEye(ctx, 22 + shift, 22 + pulse);
      px(ctx, 8, 25, '#92e895', 2, 2);
      px(ctx, 10, 21, '#75cf7b', 2, 1);
    } else if (view === 'up_diag') {
      px(ctx, 23 + shift, 21 + pulse, '#142615', 2, 2);
      px(ctx, 23 + shift, 21 + pulse, '#d8f5dc', 1, 1);
      px(ctx, 9, 24, '#92e895', 3, 2);
      px(ctx, 14, 21, '#b6f0bd', 2, 2);
      px(ctx, 18, 26, '#75cf7b', 2, 1);
    } else {
      // Pure North Back: translucent rear dome with floating bubbles & zero eyes staring back
      px(ctx, 10, 23, '#92e895', 3, 2);
      px(ctx, 18, 21, '#b6f0bd', 2, 2);
      px(ctx, 14, 26, '#75cf7b', 3, 1);
      px(ctx, 21, 25, '#92e895', 2, 2);
    }
  });
}

// ====================================================================================================
// 2. WILD BOAR (5 views x 4 grounded articulated hoof stride frames — ZERO rock/waddle!)
// ====================================================================================================
function drawBoarDirectional(view: SpriteView5, frame: MonsterWalkFrame, isMoving: boolean): HTMLCanvasElement {
  const stepA = isMoving && frame === 0;
  const stepB = isMoving && frame === 2;
  const dip = isMoving && (frame === 1 || frame === 3) ? 1 : 0;

  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      if (view === 'down') {
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        px(ctx, 6, 22, '#3d1f14', 3, 5);
        px(ctx, 6, 27, '#241712', 3, 2);
        px(ctx, 23, 22, '#30170e', 3, 5);
        px(ctx, 23, 27, '#241712', 3, 2);
        px(ctx, 9, 22 + lLift, '#4f291a', 4, 5);
        px(ctx, 9, 27 + lLift, '#241712', 4, 3);
        px(ctx, 19, 22 + rLift, '#422014', 4, 5);
        px(ctx, 19, 27 + rLift, '#241712', 4, 3);
        // Muscular barrel shoulders with top-left sunlit fur highlight & bristled crest
        fillPixelEllipse(ctx, 16, 17 + dip, 9, 7, '#5c3120');
        fillPixelEllipse(ctx, 15, 15 + dip, 7, 5, '#7e4730');
        px(ctx, 10, 12 + dip, '#9c5d40', 6, 2);
        px(ctx, 13, 8 + dip, '#361c12', 6, 4);
        px(ctx, 14, 7 + dip, '#542d1d', 4, 2);
        // Pointed ears
        px(ctx, 8, 10 + dip, '#542d1d', 3, 4);
        px(ctx, 21, 10 + dip, '#422014', 3, 4);
        // Broad front boar head & sculpted snout
        fillPixelEllipse(ctx, 16, 17 + dip, 6, 5, '#6e3c27');
        px(ctx, 12, 19 + dip, '#a86452', 8, 4);
        px(ctx, 13, 19 + dip, '#cc8672', 5, 2);
        px(ctx, 14, 20 + dip, INK, 1, 2);
        px(ctx, 17, 20 + dip, INK, 1, 2);
        // Fierce furrowed dark-rimmed crimson eyes
        px(ctx, 10, 15 + dip, INK, 4, 1);
        px(ctx, 18, 15 + dip, INK, 4, 1);
        px(ctx, 11, 16 + dip, INK, 2, 2);
        px(ctx, 19, 16 + dip, INK, 2, 2);
        px(ctx, 12, 16 + dip, '#f26444', 1, 2);
        px(ctx, 19, 16 + dip, '#f26444', 1, 2);
        // Twin curved ivory tusks
        px(ctx, 8, 19 + dip, '#f5ebcf', 3, 3);
        px(ctx, 7, 17 + dip, '#fffdf5', 2, 3);
        px(ctx, 21, 19 + dip, '#e5d8b8', 3, 3);
        px(ctx, 23, 17 + dip, '#f5ebcf', 2, 3);
        return;
      }

      if (view === 'up') {
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        px(ctx, 9, 22 + lLift, '#4f291a', 4, 5);
        px(ctx, 9, 27 + lLift, '#241712', 4, 3);
        px(ctx, 19, 22 + rLift, '#422014', 4, 5);
        px(ctx, 19, 27 + rLift, '#241712', 4, 3);
        px(ctx, 8, 9 + dip, '#542d1d', 3, 3);
        px(ctx, 21, 9 + dip, '#422014', 3, 3);
        fillPixelEllipse(ctx, 16, 17 + dip, 9, 7, '#5c3120');
        fillPixelEllipse(ctx, 15, 15 + dip, 7, 5, '#7e4730');
        px(ctx, 10, 12 + dip, '#9c5d40', 5, 2);
        px(ctx, 14, 8 + dip, '#361c12', 4, 9);
        px(ctx, 15, 7 + dip, '#542d1d', 2, 7);
        const tailW = stepA ? -1 : stepB ? 1 : 0;
        px(ctx, 15 + tailW, 18 + dip, '#361c12', 2, 3);
        px(ctx, 16 + tailW, 17 + dip, '#7e4730', 2, 2);
        return;
      }

      if (view === 'down_diag') {
        const fShift = stepA ? 2 : stepB ? -1 : 0;
        const bShift = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 3, 15 + dip, '#4f291a', 2, 2);
        px(ctx, 6 + bShift, 22, '#3d1f14', 3, 5);
        px(ctx, 6 + bShift, 27, '#241712', 3, 2);
        px(ctx, 10 - bShift, 23, '#4f291a', 3, 4);
        px(ctx, 10 - bShift, 27, '#241712', 3, 3);
        px(ctx, 17 - fShift, 22, '#3d1f14', 3, 5);
        px(ctx, 17 - fShift, 27, '#241712', 3, 3);
        px(ctx, 21 + fShift, 22, '#4f291a', 3, 5);
        px(ctx, 21 + fShift, 27, '#241712', 3, 3);
        fillPixelEllipse(ctx, 14, 18 + dip, 8, 6, '#5c3120');
        fillPixelEllipse(ctx, 14, 16 + dip, 6, 4, '#7e4730');
        px(ctx, 9, 13 + dip, '#9c5d40', 6, 2);
        px(ctx, 10, 10 + dip, '#361c12', 9, 3);
        px(ctx, 12, 9 + dip, '#542d1d', 6, 2);
        px(ctx, 16, 10 + dip, '#542d1d', 3, 3);
        px(ctx, 22, 11 + dip, '#422014', 3, 3);
        fillPixelEllipse(ctx, 20, 17 + dip, 6, 5, '#6e3c27');
        fillPixelEllipse(ctx, 20, 16 + dip, 4, 3, '#8c5138');
        px(ctx, 21, 19 + dip, '#a86452', 7, 4);
        px(ctx, 22, 19 + dip, '#cc8672', 5, 2);
        px(ctx, 23, 20 + dip, INK, 1, 2);
        px(ctx, 26, 20 + dip, INK, 1, 2);
        px(ctx, 18, 15 + dip, INK, 2, 2);
        px(ctx, 23, 15 + dip, INK, 2, 2);
        px(ctx, 19, 15 + dip, '#f26444', 1, 2);
        px(ctx, 24, 15 + dip, '#f26444', 1, 2);
        px(ctx, 18, 20 + dip, '#f5ebcf', 2, 3);
        px(ctx, 26, 18 + dip, '#f5ebcf', 2, 3);
        px(ctx, 27, 16 + dip, '#fffdf5', 2, 3);
        return;
      }

      if (view === 'up_diag') {
        const fShift = stepA ? 2 : stepB ? -1 : 0;
        const bShift = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 7 + bShift, 22, '#4f291a', 3, 5);
        px(ctx, 7 + bShift, 27, '#241712', 3, 3);
        px(ctx, 12 - bShift, 22, '#3d1f14', 3, 5);
        px(ctx, 12 - bShift, 27, '#241712', 3, 3);
        px(ctx, 20 + fShift, 21, '#3d1f14', 3, 5);
        px(ctx, 20 + fShift, 26, '#241712', 3, 2);
        fillPixelEllipse(ctx, 14, 18 + dip, 8, 6, '#5c3120');
        fillPixelEllipse(ctx, 13, 16 + dip, 6, 4, '#7e4730');
        px(ctx, 9, 13 + dip, '#9c5d40', 5, 2);
        px(ctx, 10, 10 + dip, '#361c12', 10, 4);
        px(ctx, 13, 9 + dip, '#542d1d', 7, 2);
        px(ctx, 17, 9 + dip, '#542d1d', 3, 3);
        px(ctx, 22, 10 + dip, '#422014', 3, 3);
        fillPixelEllipse(ctx, 21, 15 + dip, 5, 4, '#6e3c27');
        px(ctx, 25, 16 + dip, '#a86452', 3, 3);
        px(ctx, 26, 14 + dip, '#f5ebcf', 2, 2);
        px(ctx, 5, 17 + dip, '#361c12', 3, 2);
        px(ctx, 4, 15 + dip, '#7e4730', 2, 2);
        return;
      }

      // Side profile with 4 articulated hooves & sunlit shoulder ridge
      const fA = stepA ? 2 : stepB ? -2 : 0;
      const bA = stepA ? -2 : stepB ? 2 : 0;
      px(ctx, 3, 15 + dip, '#4f291a', 2, 2);
      px(ctx, 2, 13 + dip, '#5c3120', 2, 2);
      px(ctx, 7 + bA, 22, '#4f291a', 3, 5);
      px(ctx, 7 + bA, 27, '#241712', 3, 3);
      px(ctx, 11 - bA, 23, '#3d1f14', 3, 4);
      px(ctx, 11 - bA, 27, '#241712', 3, 3);
      px(ctx, 19 + fA, 22, '#4f291a', 3, 5);
      px(ctx, 19 + fA, 27, '#241712', 3, 3);
      px(ctx, 22 - fA, 23, '#3d1f14', 3, 4);
      px(ctx, 22 - fA, 27, '#241712', 3, 3);
      fillPixelEllipse(ctx, 14, 18 + dip, 9, 6, '#5c3120');
      fillPixelEllipse(ctx, 14, 16 + dip, 7, 4, '#7e4730');
      px(ctx, 9, 13 + dip, '#a36243', 8, 2);
      px(ctx, 9, 10 + dip, '#361c12', 11, 3);
      px(ctx, 11, 9 + dip, '#542d1d', 7, 2);
      px(ctx, 18, 10 + dip, '#542d1d', 3, 3);
      px(ctx, 19, 11 + dip, '#8c5345', 1, 2);
      fillPixelEllipse(ctx, 22, 17 + dip, 5, 5, '#6e3c27');
      fillPixelEllipse(ctx, 22, 16 + dip, 3, 3, '#8c5138');
      px(ctx, 26, 17 + dip, '#a86452', 4, 4);
      px(ctx, 27, 17 + dip, '#cc8672', 2, 2);
      px(ctx, 28, 18 + dip, INK, 1, 2);
      px(ctx, 21, 14 + dip, INK, 4, 1);
      px(ctx, 22, 15 + dip, INK, 2, 2);
      px(ctx, 23, 15 + dip, '#f26444', 1, 2);
      px(ctx, 24, 20 + dip, '#d9ccb4', 3, 2);
      px(ctx, 26, 18 + dip, '#f5ebcf', 2, 3);
      px(ctx, 27, 15 + dip, '#fffdf5', 2, 3);
      px(ctx, 28, 14 + dip, '#f5ebcf', 1, 2);
    }),
    INK
  );
}

// ====================================================================================================
// 3. TIMBER WOLF (5 views x 4 articulated bounding/trotting paw frames!)
// ====================================================================================================
function drawWolfDirectional(view: SpriteView5, frame: MonsterWalkFrame, isMoving: boolean): HTMLCanvasElement {
  const stepA = isMoving && frame === 0;
  const stepB = isMoving && frame === 2;
  const dip = isMoving && (frame === 1 || frame === 3) ? 1 : 0;

  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      if (view === 'down') {
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        px(ctx, 21, 14 + dip, '#595f6b', 4, 3);
        px(ctx, 23, 13 + dip, '#ded8cc', 2, 2);
        px(ctx, 10, 21 + lLift, '#595f6b', 3, 6);
        px(ctx, 10, 27 + lLift, '#2e3138', 3, 3);
        px(ctx, 19, 21 + rLift, '#494e59', 3, 6);
        px(ctx, 19, 27 + rLift, '#2e3138', 3, 3);
        fillPixelEllipse(ctx, 16, 18 + dip, 6, 5, '#686f7d');
        px(ctx, 12, 17 + dip, '#e3ddd0', 8, 5);
        px(ctx, 9, 5 + dip, '#595f6b', 3, 5);
        px(ctx, 20, 5 + dip, '#494e59', 3, 5);
        px(ctx, 10, 7 + dip, '#b38d89', 1, 2);
        px(ctx, 21, 7 + dip, '#9c7874', 1, 2);
        fillPixelEllipse(ctx, 16, 12 + dip, 6, 5, '#767e8c');
        px(ctx, 12, 8 + dip, '#9ea7b5', 6, 2);
        px(ctx, 13, 13 + dip, '#a3abb8', 6, 4);
        px(ctx, 14, 15 + dip, INK, 4, 2);
        px(ctx, 12, 11 + dip, INK, 2, 2);
        px(ctx, 18, 11 + dip, INK, 2, 2);
        px(ctx, 13, 11 + dip, '#f5c242', 1, 2);
        px(ctx, 18, 11 + dip, '#f5c242', 1, 2);
        px(ctx, 13, 17 + dip, '#f6efe2', 1, 1);
        px(ctx, 18, 17 + dip, '#f6efe2', 1, 1);
        return;
      }

      if (view === 'up') {
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        px(ctx, 10, 21 + lLift, '#595f6b', 3, 6);
        px(ctx, 10, 27 + lLift, '#2e3138', 3, 3);
        px(ctx, 19, 21 + rLift, '#494e59', 3, 6);
        px(ctx, 19, 27 + rLift, '#2e3138', 3, 3);
        px(ctx, 10, 5 + dip, '#595f6b', 3, 5);
        px(ctx, 19, 5 + dip, '#494e59', 3, 5);
        fillPixelEllipse(ctx, 16, 11 + dip, 5, 4, '#767e8c');
        px(ctx, 13, 8 + dip, '#9ea7b5', 5, 2);
        fillPixelEllipse(ctx, 16, 18 + dip, 6, 6, '#686f7d');
        px(ctx, 12, 14 + dip, '#8e97a6', 6, 4);
        const wag = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 14 + wag, 19 + dip, '#595f6b', 4, 5);
        px(ctx, 15 + wag, 23 + dip, '#ded8cc', 3, 3);
        return;
      }

      if (view === 'down_diag') {
        const fA = stepA ? 2 : stepB ? -2 : 0;
        const bA = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 3, 15 + dip, '#595f6b', 5, 3);
        px(ctx, 3, 16 + dip, '#ded8cc', 2, 2);
        px(ctx, 7 + bA, 21, '#595f6b', 3, 6);
        px(ctx, 7 + bA, 27, '#2e3138', 3, 3);
        px(ctx, 11 - bA, 22, '#434852', 3, 5);
        px(ctx, 11 - bA, 27, '#2e3138', 3, 3);
        px(ctx, 17 - fA, 21, '#434852', 3, 6);
        px(ctx, 17 - fA, 27, '#2e3138', 3, 3);
        px(ctx, 20 + fA, 21, '#595f6b', 3, 6);
        px(ctx, 20 + fA, 27, '#2e3138', 3, 3);
        fillPixelEllipse(ctx, 14, 18 + dip, 7, 5, '#686f7d');
        fillPixelEllipse(ctx, 13, 16 + dip, 6, 3, '#8e97a6');
        px(ctx, 16, 16 + dip, '#e3ddd0', 6, 5);
        px(ctx, 15, 6 + dip, '#595f6b', 2, 4);
        px(ctx, 21, 6 + dip, '#686f7d', 2, 4);
        fillPixelEllipse(ctx, 20, 12 + dip, 5, 4, '#767e8c');
        px(ctx, 17, 9 + dip, '#9ea7b5', 5, 2);
        px(ctx, 21, 13 + dip, '#a3abb8', 6, 3);
        px(ctx, 25, 14 + dip, INK, 2, 2);
        px(ctx, 17, 11 + dip, INK, 2, 2);
        px(ctx, 22, 11 + dip, INK, 2, 2);
        px(ctx, 18, 11 + dip, '#f5c242', 1, 2);
        px(ctx, 23, 11 + dip, '#f5c242', 1, 2);
        px(ctx, 22, 16 + dip, '#f6efe2', 4, 1);
        return;
      }

      if (view === 'up_diag') {
        const fA = stepA ? 2 : stepB ? -2 : 0;
        const bA = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 7 + bA, 21, '#595f6b', 3, 6);
        px(ctx, 7 + bA, 27, '#2e3138', 3, 3);
        px(ctx, 12 - bA, 22, '#434852', 3, 5);
        px(ctx, 12 - bA, 27, '#2e3138', 3, 3);
        px(ctx, 19 + fA, 20, '#434852', 3, 6);
        px(ctx, 19 + fA, 26, '#2e3138', 3, 2);
        fillPixelEllipse(ctx, 14, 18 + dip, 7, 5, '#686f7d');
        fillPixelEllipse(ctx, 13, 16 + dip, 6, 3, '#8e97a6');
        px(ctx, 17, 6 + dip, '#595f6b', 2, 4);
        px(ctx, 21, 6 + dip, '#686f7d', 2, 4);
        fillPixelEllipse(ctx, 20, 12 + dip, 5, 4, '#767e8c');
        px(ctx, 24, 12 + dip, '#a3abb8', 3, 2);
        px(ctx, 26, 12 + dip, INK, 2, 2);
        px(ctx, 3, 17 + dip, '#595f6b', 6, 3);
        px(ctx, 2, 18 + dip, '#ded8cc', 3, 2);
        return;
      }

      // Side profile with 4 articulated legs
      const fA = stepA ? 2 : stepB ? -2 : 0;
      const bA = stepA ? -2 : stepB ? 2 : 0;
      px(ctx, 2, 15 + dip, '#595f6b', 6, 3);
      px(ctx, 3, 14 + dip, '#767e8c', 5, 2);
      px(ctx, 2, 16 + dip, '#ded8cc', 2, 2);
      px(ctx, 8 + bA, 21, '#595f6b', 3, 6);
      px(ctx, 8 + bA, 27, '#2e3138', 3, 3);
      px(ctx, 12 - bA, 22, '#434852', 3, 5);
      px(ctx, 12 - bA, 27, '#2e3138', 3, 3);
      px(ctx, 18 + fA, 21, '#595f6b', 3, 6);
      px(ctx, 18 + fA, 27, '#2e3138', 3, 3);
      px(ctx, 21 - fA, 22, '#434852', 3, 5);
      px(ctx, 21 - fA, 27, '#2e3138', 3, 3);
      fillPixelEllipse(ctx, 14, 18 + dip, 8, 5, '#686f7d');
      fillPixelEllipse(ctx, 13, 16 + dip, 7, 3, '#8e97a6');
      px(ctx, 9, 14 + dip, '#adb6c4', 6, 2);
      px(ctx, 10, 21 + dip, '#ded8cc', 9, 2);
      px(ctx, 18, 15 + dip, '#e3ddd0', 5, 5);
      px(ctx, 18, 6 + dip, '#595f6b', 2, 5);
      px(ctx, 21, 7 + dip, '#686f7d', 2, 4);
      px(ctx, 19, 8 + dip, '#b38d89', 1, 2);
      fillPixelEllipse(ctx, 22, 13 + dip, 5, 4, '#767e8c');
      px(ctx, 20, 10 + dip, '#a3abb8', 5, 2);
      px(ctx, 25, 13 + dip, '#8e97a6', 5, 3);
      px(ctx, 28, 13 + dip, INK, 2, 2);
      px(ctx, 25, 16 + dip, '#f6efe2', 4, 1);
      px(ctx, 22, 11 + dip, INK, 2, 2);
      px(ctx, 23, 11 + dip, '#f5c242', 1, 2);
    }),
    INK
  );
}

// ====================================================================================================
// 4. BRIAR SPIDER (5 views x 4 alternating 8-leg scurry frames!)
// ====================================================================================================
function drawSpiderDirectional(view: SpriteView5, frame: MonsterWalkFrame, isMoving: boolean): HTMLCanvasElement {
  const scurry = isMoving ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0;
  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      if (view === 'side') {
        const xs = [6, 11, 16, 21];
        xs.forEach((lx, i) => {
          const dy = i % 2 === 0 ? scurry : -scurry;
          px(ctx, lx, 19, '#362a30', 2, 5);
          px(ctx, lx + (i < 2 ? -2 : 1), 23 + dy, '#241c20', 2, 5);
          px(ctx, lx, 19, '#5e4c56', 1, 3);
        });
        fillPixelEllipse(ctx, 11, 16, 7, 6, '#362b33');
        fillPixelEllipse(ctx, 10, 14, 5, 4, '#54434f');
        px(ctx, 8, 12, '#7d6876', 4, 2);
        px(ctx, 10, 16, '#b83d3d', 2, 2); // woodland spider marking
        fillPixelEllipse(ctx, 21, 19, 5, 4, '#42343d');
        px(ctx, 23, 18, '#f05248', 2, 2);
        px(ctx, 25, 19, '#ff9c8a', 1, 1);
        px(ctx, 24, 22, '#7d6876', 2, 2);
        return;
      }

      if (view === 'down_diag' || view === 'up_diag') {
        const isBack = view === 'up_diag';
        const pairs: Array<[number, number]> = [
          [9, 4],
          [13, 2],
          [18, 2],
          [22, 5]
        ];
        pairs.forEach(([y0, xOut], i) => {
          const d = i % 2 === 0 ? scurry : -scurry;
          px(ctx, xOut, y0 + d, '#362a30', 6, 2);
          px(ctx, xOut - 1, y0 + 2 + d, '#241c20', 2, 3);
          px(ctx, 26 - xOut, y0 - d, '#362a30', 6, 2);
          px(ctx, 31 - xOut, y0 + 2 - d, '#241c20', 2, 3);
        });
        if (!isBack) {
          fillPixelEllipse(ctx, 13, 13, 7, 6, '#362b33');
          fillPixelEllipse(ctx, 12, 11, 5, 4, '#54434f');
          px(ctx, 10, 9, '#7d6876', 3, 2);
          fillPixelEllipse(ctx, 19, 20, 5, 4, '#42343d');
          px(ctx, 18, 20, '#f05248', 2, 2);
          px(ctx, 21, 20, '#f05248', 2, 2);
          px(ctx, 20, 19, '#ff9c8a', 1, 1);
        } else {
          fillPixelEllipse(ctx, 19, 13, 5, 4, '#42343d');
          fillPixelEllipse(ctx, 13, 19, 7, 6, '#362b33');
          fillPixelEllipse(ctx, 12, 17, 5, 4, '#54434f');
          px(ctx, 11, 16, '#7d6876', 3, 2);
        }
        return;
      }

      const legPairs: Array<[number, number]> = [
        [7, 4],
        [11, 2],
        [16, 2],
        [21, 5]
      ];
      legPairs.forEach(([y0, xOut], i) => {
        const d = i % 2 === 0 ? scurry : -scurry;
        px(ctx, xOut, y0 + d, '#362a30', 6, 2);
        px(ctx, xOut, y0 + d, '#5e4c56', 4, 1);
        px(ctx, xOut - 1, y0 + 2 + d, '#241c20', 2, 3);
        px(ctx, 26 - xOut, y0 - d, '#362a30', 6, 2);
        px(ctx, 28 - xOut, y0 - d, '#5e4c56', 4, 1);
        px(ctx, 31 - xOut, y0 + 2 - d, '#241c20', 2, 3);
      });
      if (view === 'down') {
        fillPixelEllipse(ctx, 16, 14, 7, 7, '#362b33');
        fillPixelEllipse(ctx, 15, 12, 5, 5, '#54434f');
        px(ctx, 14, 10, '#7d6876', 3, 2);
        px(ctx, 15, 14, '#b83d3d', 2, 2);
        fillPixelEllipse(ctx, 16, 21, 5, 4, '#42343d');
        px(ctx, 13, 21, '#f05248', 2, 2);
        px(ctx, 17, 21, '#f05248', 2, 2);
        px(ctx, 15, 20, '#ff9c8a', 2, 1);
      } else {
        fillPixelEllipse(ctx, 16, 10, 5, 4, '#42343d');
        fillPixelEllipse(ctx, 16, 18, 7, 7, '#362b33');
        fillPixelEllipse(ctx, 15, 16, 5, 5, '#54434f');
        px(ctx, 14, 15, '#7d6876', 3, 2);
      }
    }),
    INK
  );
}

// ====================================================================================================
// 5. CRABS (sand_crab & king_crab) — 5 views x 4 articulated scuttle frames!
// ====================================================================================================
function drawCrabDirectional(
  isKing: boolean,
  view: SpriteView5,
  frame: MonsterWalkFrame,
  isMoving: boolean
): HTMLCanvasElement {
  const sc = isMoving ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0;
  const shell = isKing ? '#bd2a2a' : '#df5d36';
  const shellD = isKing ? '#8f1f1f' : '#b83e1f';
  const shellHi = isKing ? '#e6554e' : '#f79563';
  const shine = isKing ? '#ff9c8a' : '#ffc49c';
  const legA = isKing ? '#852222' : '#c44b29';
  const legB = isKing ? '#5e1414' : '#943217';
  const belly = isKing ? '#f2d99b' : '#f0cca0';
  const bellyD = isKing ? '#cfa963' : '#cfa374';

  const drawCrabEye = (ctx: CanvasRenderingContext2D, x: number, y: number): void => {
    px(ctx, x, y, INK, 2, 2);
    px(ctx, x, y, isKing ? WARM_BRASS.hi : '#fff3db', 1, 1);
  };

  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Grounded scuttling legs angled naturally onto the sand (y=21..28)
      px(ctx, 5, 22 + sc, legA, 3, 2);
      px(ctx, 4, 24 + sc, legB, 2, 4);
      px(ctx, 8, 24 - sc, legA, 2, 4);
      px(ctx, 11, 25 + sc, legB, 2, 3);
      px(ctx, 24, 22 - sc, legB, 3, 2);
      px(ctx, 26, 24 - sc, legB, 2, 4);
      px(ctx, 22, 24 + sc, legA, 2, 4);
      px(ctx, 19, 25 - sc, legB, 2, 3);

      const isBack = view === 'up' || view === 'up_diag';
      const isSide = view === 'side';
      const sx = view === 'down_diag' ? 1 : isSide ? 2 : view === 'up_diag' ? -1 : 0;

      // Sculpted domed carapace (smooth ellipse with sunlit top-left ridge & warm bottom-right shade)
      const rx = isKing ? 10 : 9;
      const ry = isKing ? 6 : 5;
      fillPixelEllipse(ctx, 16, 20, rx, ry, shellD);
      fillPixelEllipse(ctx, 15, 19, rx - 2, ry - 1, shell);
      px(ctx, 10 + Math.min(sx, 1), 15, shellHi, isKing ? 10 : 8, 2);
      px(ctx, 11 + Math.min(sx, 1), 15, shine, 5, 1);
      px(ctx, 20, 20, legB, 4, 3);
      if (!isBack) {
        px(ctx, 10, 23, belly, 12, 2);
        px(ctx, 18, 23, bellyD, 4, 2);
      }

      // Sculpted curved pincers positioned per direction
      if (isSide) {
        px(ctx, 22, 16, shellD, 4, 4);
        fillPixelEllipse(ctx, 26, 13 + sc, 3, 3, shell);
        px(ctx, 24, 11 + sc, shellHi, 3, 2);
        px(ctx, 27, 10 + sc, INK, 1, 2);
        fillPixelEllipse(ctx, 21, 13 - sc, 2, 2, shellD);
      } else if (view === 'down_diag') {
        px(ctx, 5, 16, shellD, 3, 3);
        fillPixelEllipse(ctx, 6, 13 - sc, 2, 2, shell);
        px(ctx, 23, 15, shellD, 4, 4);
        fillPixelEllipse(ctx, 26, 12 + sc, 3, 3, shell);
        px(ctx, 25, 10 + sc, shellHi, 3, 2);
        px(ctx, 27, 10 + sc, INK, 1, 2);
      } else if (view === 'up_diag') {
        px(ctx, 23, 14, shellD, 3, 3);
        fillPixelEllipse(ctx, 26, 12 + sc, 2, 2, shell);
      } else if (view === 'down') {
        px(ctx, 4, 16, shellD, 4, 3);
        fillPixelEllipse(ctx, 5, 13 + sc, 3, 3, shell);
        px(ctx, 3, 11 + sc, shellHi, 3, 2);
        px(ctx, 5, 10 + sc, INK, 1, 2);
        px(ctx, 24, 16, shellD, 4, 3);
        fillPixelEllipse(ctx, 27, 13 - sc, 3, 3, shellD);
        px(ctx, 26, 11 - sc, shell, 2, 2);
        px(ctx, 27, 10 - sc, INK, 1, 2);
      } else {
        // North back: rounded pincer shoulders visible outside rear carapace
        fillPixelEllipse(ctx, 6, 15 + sc, 2, 2, shellD);
        fillPixelEllipse(ctx, 26, 15 - sc, 2, 2, shellD);
      }

      // Delicate coral eye stalks + compact 2x2 warm-ink eyes (no giant 3x3 black boxes!)
      if (view === 'down') {
        px(ctx, 12, 13, shellD, 2, 3);
        px(ctx, 18, 13, shellD, 2, 3);
        px(ctx, 11, 11, shell, 3, 2);
        px(ctx, 18, 11, shellD, 3, 2);
        drawCrabEye(ctx, 12, 11);
        drawCrabEye(ctx, 18, 11);
      } else if (view === 'down_diag') {
        px(ctx, 13, 13, shellD, 2, 3);
        px(ctx, 19, 13, shellD, 2, 3);
        px(ctx, 12, 11, shell, 3, 2);
        px(ctx, 19, 11, shellD, 3, 2);
        drawCrabEye(ctx, 13, 11);
        drawCrabEye(ctx, 20, 11);
      } else if (view === 'side') {
        px(ctx, 17, 13, shellD, 2, 3);
        px(ctx, 21, 13, shellD, 2, 3);
        px(ctx, 17, 11, shell, 2, 2);
        px(ctx, 21, 11, shellD, 2, 2);
        drawCrabEye(ctx, 18, 11);
        drawCrabEye(ctx, 21, 11);
      } else if (view === 'up_diag') {
        px(ctx, 20, 13, shellD, 2, 2);
        px(ctx, 20, 11, INK, 2, 2);
      }

      // Burnished brass jeweled crown for King Pinch
      if (isKing) {
        px(ctx, 11 + sx, 9, WARM_BRASS.dark, 10, 4);
        px(ctx, 11 + sx, 6, WARM_BRASS.lit, 2, 4);
        px(ctx, 15 + sx, 5, WARM_BRASS.hi, 2, 5);
        px(ctx, 19 + sx, 6, WARM_BRASS.mid, 2, 4);
        px(ctx, 12 + sx, 10, WARM_BRASS.hi, 8, 2);
        if (!isBack) px(ctx, 15 + sx, 10, '#4bb8e8', 2, 2);
      }
    }),
    INK
  );
}

// ====================================================================================================
// 6. STARFALL BEETLE (5 views x 4 articulated scuttle frames!)
// ====================================================================================================
function drawBeetleDirectional(view: SpriteView5, frame: MonsterWalkFrame, isMoving: boolean): HTMLCanvasElement {
  const sc = isMoving ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0;
  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      if (view === 'side') {
        for (const [lx, i] of [
          [7, 0],
          [13, 1],
          [19, 2]
        ] as const) {
          const dy = i % 2 === 0 ? sc : -sc;
          px(ctx, lx, 22, OAK_WOOD.deep, 2, 4);
          px(ctx, lx + (i === 0 ? -1 : 1), 25 + dy, OAK_WOOD.dark, 2, 3);
        }
        fillPixelEllipse(ctx, 13, 17, 9, 6, '#7d4418');
        fillPixelEllipse(ctx, 12, 15, 7, 4, '#a86022');
        px(ctx, 8, 12, WARM_BRASS.lit, 6, 2);
        px(ctx, 9, 12, WARM_BRASS.hi, 3, 1);
        px(ctx, 14, 16, '#4eb87a', 4, 3);
        px(ctx, 15, 16, '#8ee0ad', 2, 1);
        fillPixelEllipse(ctx, 23, 19, 4, 4, '#4a2610');
        px(ctx, 23, 18, INK, 2, 2);
        px(ctx, 24, 18, WARM_BRASS.hi, 1, 2);
        px(ctx, 27, 19, WARM_BRASS.mid, 3, 3);
        px(ctx, 28, 17, WARM_BRASS.lit, 2, 2);
        px(ctx, 23, 13, WARM_BRASS.mid, 2, 3);
        return;
      }

      // Grounded 6-leg scuttle
      px(ctx, 5, 22 + sc, OAK_WOOD.dark, 2, 5);
      px(ctx, 8, 24 - sc, OAK_WOOD.deep, 2, 4);
      px(ctx, 12, 25 + sc, OAK_WOOD.dark, 2, 3);
      px(ctx, 25, 22 - sc, OAK_WOOD.dark, 2, 5);
      px(ctx, 22, 24 + sc, OAK_WOOD.deep, 2, 4);
      px(ctx, 18, 25 - sc, OAK_WOOD.dark, 2, 3);

      const isBack = view === 'up' || view === 'up_diag';
      const sx = view === 'down_diag' ? 1 : view === 'up_diag' ? -1 : 0;
      fillPixelEllipse(ctx, 16, 17, 9, 7, '#7d4418');
      fillPixelEllipse(ctx, 15, 16, 7, 5, '#a86022');
      px(ctx, 10 + sx, 12, WARM_BRASS.lit, 6, 3);
      px(ctx, 11 + sx, 12, WARM_BRASS.hi, 3, 1);
      px(ctx, 16 + sx, 11, OAK_WOOD.deep, 1, 12);
      px(ctx, 18, 15, '#4eb87a', 4, 3);
      px(ctx, 19, 15, '#8ee0ad', 2, 1);

      if (!isBack) {
        const hx = view === 'down_diag' ? 12 : 10;
        fillPixelEllipse(ctx, hx + 6, 23, 6, 3, '#4a2610');
        px(ctx, hx + 2, 22, INK, 2, 2);
        px(ctx, hx + 8, 22, INK, 2, 2);
        px(ctx, hx + 2, 22, WARM_BRASS.hi, 1, 2);
        px(ctx, hx + 8, 22, WARM_BRASS.hi, 1, 2);
        px(ctx, hx - 1, 25, WARM_BRASS.mid, 3, 3);
        px(ctx, hx + 10, 25, WARM_BRASS.dark, 3, 3);
        px(ctx, hx + 1, 8, OAK_WOOD.mid, 2, 3);
        px(ctx, hx + 9, 8, OAK_WOOD.dark, 2, 3);
      } else {
        px(ctx, 11 + (view === 'up_diag' ? 2 : 0), 8, OAK_WOOD.mid, 2, 3);
        px(ctx, 19 + (view === 'up_diag' ? 1 : 0), 8, OAK_WOOD.dark, 2, 3);
      }
    }),
    INK
  );
}

// ====================================================================================================
// 7. MOSS WISP (slime_crystal) — 5 views of sculpted hovering spirit teardrop!
// ====================================================================================================
function drawMossWispDirectional(view: SpriteView5, frame: MonsterWalkFrame): HTMLCanvasElement {
  const pulse = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const isBack = view === 'up' || view === 'up_diag';
  const drawWispEye = (ctx: CanvasRenderingContext2D, x: number, y: number): void => {
    px(ctx, x, y, '#0b3833', 2, 2);
    px(ctx, x, y, '#bdf7ea', 1, 1);
  };
  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      fillPixelEllipse(ctx, 16, 14, 8, 7, '#1a7a6e');
      fillPixelEllipse(ctx, 15, 13, 6, 5, '#34b59e');
      fillPixelEllipse(ctx, 14, 12, 4, 3, '#88edd8');
      px(ctx, 13, 10, '#dcfcf4', 3, 2);
      px(ctx, 12, 5 + pulse, MOSS_GREEN.mid, 3, 3);
      px(ctx, 12, 5 + pulse, MOSS_GREEN.hi, 2, 1);
      px(ctx, 16, 4 - pulse, MOSS_GREEN.lit, 4, 3);
      px(ctx, 17, 4 - pulse, MOSS_GREEN.hi, 2, 1);
      if (view === 'down') {
        drawWispEye(ctx, 13, 13);
        drawWispEye(ctx, 18, 13);
      } else if (view === 'down_diag') {
        drawWispEye(ctx, 14, 13);
        drawWispEye(ctx, 19, 13);
      } else if (view === 'side') {
        drawWispEye(ctx, 17, 13);
        drawWispEye(ctx, 21, 13);
      } else if (view === 'up_diag') {
        px(ctx, 21, 13, '#0b3833', 1, 2);
      }
      const tx = view === 'side' ? -2 : view === 'down_diag' || view === 'up_diag' ? -1 : 0;
      px(ctx, 12 + tx, 20, '#1a7a6e', 8, 3);
      px(ctx, 13 + tx, 22, '#34b59e', 6, 2);
      px(ctx, 14 + tx, 24, '#5ed6be', 4, 2);
      px(ctx, 15 + tx, 26, '#88edd8', 2, 2);
      px(ctx, 5 + (isBack ? 2 : 0), 11 + pulse, '#f7df79', 2, 2);
      px(ctx, 25 - (isBack ? 2 : 0), 13 - pulse, '#9cf0be', 2, 2);
    }),
    '#142923'
  );
}

// ====================================================================================================
// 8. HUMANOID BIPED MONSTERS (Goblin, Goblin Melee, Skeleton, Skeleton Sword, Skeleton Archer,
//    Briar Brute, Orc Marauder, Dread Knight, Golem, Imp) — True 5-View + 4-Frame Articulated Legs!
// ====================================================================================================
interface BipedMonsterPalette {
  skin: string;
  skinHi: string;
  skinShade: string;
  body: string;
  bodyHi: string;
  bodyShade: string;
  belt: string;
  buckle: string;
  leg: string;
  boot: string;
  eye: string;
  weaponBlade: string;
  weaponHilt: string;
  cape?: string;
  ears?: boolean;
  horns?: string;
  wings?: string;
  isSkeleton?: boolean;
  isArcher?: boolean;
  isGolem?: boolean;
  outline: string;
}

const BIPED_MONSTER_PALETTES: Record<string, BipedMonsterPalette> = {
  goblin: {
    skin: '#5c9140',
    skinHi: '#7cb359',
    skinShade: '#41692d',
    body: OAK_WOOD.dark,
    bodyHi: OAK_WOOD.lit,
    bodyShade: OAK_WOOD.deep,
    belt: OAK_WOOD.deep,
    buckle: WARM_BRASS.lit,
    leg: '#52803a',
    boot: OAK_WOOD.dark,
    eye: '#f2c744',
    weaponBlade: FORGED_STEEL.lit,
    weaponHilt: OAK_WOOD.mid,
    ears: true,
    outline: INK
  },
  goblin_melee: {
    skin: '#5c9140',
    skinHi: '#7cb359',
    skinShade: '#41692d',
    body: '#7a3319',
    bodyHi: '#a84f2b',
    bodyShade: '#4f1e0e',
    belt: OAK_WOOD.deep,
    buckle: WARM_BRASS.hi,
    leg: '#52803a',
    boot: OAK_WOOD.dark,
    eye: '#f2c744',
    weaponBlade: FORGED_STEEL.hi,
    weaponHilt: OAK_WOOD.mid,
    ears: true,
    outline: INK
  },
  skeleton: {
    skin: '#e5dccb',
    skinHi: '#f6efe2',
    skinShade: '#bcae99',
    body: '#e5dccb',
    bodyHi: '#f6efe2',
    bodyShade: '#bcae99',
    belt: '#2d2836',
    buckle: FORGED_STEEL.mid,
    leg: '#d9cfbd',
    boot: OAK_WOOD.dark,
    eye: '#ff8a4c',
    weaponBlade: FORGED_STEEL.mid,
    weaponHilt: OAK_WOOD.dark,
    cape: '#2d2836',
    isSkeleton: true,
    outline: INK
  },
  skeleton_sword: {
    skin: '#e5dccb',
    skinHi: '#f6efe2',
    skinShade: '#bcae99',
    body: '#e5dccb',
    bodyHi: '#f6efe2',
    bodyShade: '#bcae99',
    belt: OAK_WOOD.dark,
    buckle: WARM_BRASS.lit,
    leg: '#d9cfbd',
    boot: OAK_WOOD.dark,
    eye: '#ff8a4c',
    weaponBlade: FORGED_STEEL.hi,
    weaponHilt: WARM_BRASS.mid,
    cape: DARK_SLATE_STONE.deep,
    isSkeleton: true,
    outline: INK
  },
  skeleton_archer: {
    skin: '#e5dccb',
    skinHi: '#f6efe2',
    skinShade: '#bcae99',
    body: '#e5dccb',
    bodyHi: '#f6efe2',
    bodyShade: '#bcae99',
    belt: OAK_WOOD.dark,
    buckle: WARM_BRASS.mid,
    leg: '#d9cfbd',
    boot: OAK_WOOD.dark,
    eye: '#6fe08b',
    weaponBlade: OAK_WOOD.lit,
    weaponHilt: '#f6efe2',
    cape: '#203624',
    isSkeleton: true,
    isArcher: true,
    outline: INK
  },
  briar_brute: {
    skin: MOSS_GREEN.mid,
    skinHi: MOSS_GREEN.lit,
    skinShade: MOSS_GREEN.dark,
    body: MOSS_GREEN.dark,
    bodyHi: MOSS_GREEN.lit,
    bodyShade: MOSS_GREEN.deep,
    belt: OAK_WOOD.dark,
    buckle: MOSS_GREEN.hi,
    leg: MOSS_GREEN.dark,
    boot: MOSS_GREEN.deep,
    eye: '#f5c242',
    weaponBlade: OAK_WOOD.lit,
    weaponHilt: OAK_WOOD.dark,
    outline: INK
  },
  orc_marauder: {
    skin: '#476e38',
    skinHi: '#64944e',
    skinShade: '#324f26',
    body: '#8a2b2b',
    bodyHi: '#b8423e',
    bodyShade: '#5c1a1a',
    belt: OAK_WOOD.deep,
    buckle: WARM_BRASS.lit,
    leg: OAK_WOOD.deep,
    boot: '#291c16',
    eye: '#f05248',
    weaponBlade: FORGED_STEEL.hi,
    weaponHilt: OAK_WOOD.dark,
    outline: INK
  },
  dread_knight: {
    skin: DARK_SLATE_STONE.dark,
    skinHi: FORGED_STEEL.mid,
    skinShade: DARK_SLATE_STONE.deep,
    body: DARK_SLATE_STONE.dark,
    bodyHi: FORGED_STEEL.mid,
    bodyShade: DARK_SLATE_STONE.deep,
    belt: '#1c1926',
    buckle: '#c084fc',
    leg: DARK_SLATE_STONE.dark,
    boot: DARK_SLATE_STONE.deep,
    eye: '#d8b4fe',
    weaponBlade: '#a855f7',
    weaponHilt: FORGED_STEEL.lit,
    cape: '#241830',
    horns: FORGED_STEEL.lit,
    outline: INK
  },
  golem: {
    skin: WEATHERED_STONE.mid,
    skinHi: WEATHERED_STONE.hi,
    skinShade: WEATHERED_STONE.dark,
    body: WEATHERED_STONE.mid,
    bodyHi: WEATHERED_STONE.hi,
    bodyShade: WEATHERED_STONE.dark,
    belt: WEATHERED_STONE.dark,
    buckle: '#ffe066',
    leg: WEATHERED_STONE.dark,
    boot: WEATHERED_STONE.deep,
    eye: '#ffaa33',
    weaponBlade: WEATHERED_STONE.lit,
    weaponHilt: WEATHERED_STONE.dark,
    isGolem: true,
    outline: INK
  },
  imp: {
    skin: '#c73c2a',
    skinHi: '#eb6547',
    skinShade: '#8c2419',
    body: '#b83525',
    bodyHi: '#f59233',
    bodyShade: '#7d2117',
    belt: '#7d2117',
    buckle: WARM_BRASS.hi,
    leg: '#a62e20',
    boot: '#301712',
    eye: '#ffe45e',
    weaponBlade: '#f59233',
    weaponHilt: '#5c1a14',
    horns: '#3b1b16',
    wings: '#5c1a14',
    outline: INK
  }
};

function drawBipedMonsterDirectional(
  pal: BipedMonsterPalette,
  view: SpriteView5,
  frame: MonsterWalkFrame,
  isMoving: boolean
): HTMLCanvasElement {
  const isBack = view === 'up';
  const isBackDiag = view === 'up_diag';
  const isFrontDiag = view === 'down_diag';
  const isSide = view === 'side';
  const stepL = isMoving && frame === 0;
  const stepR = isMoving && frame === 2;
  const dip = isMoving && (frame === 1 || frame === 3) ? 1 : 0;

  /** Renders a crisp dark-rimmed 1x2 eye so biped monsters never have flat neon box eyes. */
  const drawBipedEye = (ctx: CanvasRenderingContext2D, x: number, y: number): void => {
    if (pal.isSkeleton) {
      px(ctx, x, y, INK, 2, 2);
      px(ctx, x + 1, y, pal.eye, 1, 1);
    } else {
      px(ctx, x, y, INK, 2, 2);
      px(ctx, x + 1, y, pal.eye, 1, 2);
    }
  };

  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Optional wings (imp) or cape behind body on front/side views
      if (pal.wings && !isBack) {
        const flap = frame === 0 || frame === 2 ? -1 : 1;
        if (isSide) {
          px(ctx, 4, 10 + flap, pal.wings, 9, 9);
          px(ctx, 5, 11 + flap, pal.bodyShade, 6, 4);
        } else {
          px(ctx, 3, 11 + flap, pal.wings, 8, 8);
          px(ctx, 21, 11 + flap, pal.wings, 8, 8);
        }
      }
      if (pal.cape && !isBack && !isBackDiag) {
        px(ctx, isSide ? 8 : 10, 14 + dip, pal.cape, isSide ? 9 : 12, 13);
      }

      // === 1. ARTICULATED GROUNDED LEGS (4-frame walk, grounded soles on y=29, ZERO waddle!) ===
      const legW = pal.isGolem ? 5 : pal.isSkeleton ? 2 : 3;
      if (isSide) {
        const fX = stepL ? 19 : stepR ? 11 : 15;
        const bX = stepL ? 11 : stepR ? 19 : 14;
        px(ctx, bX, 22, pal.bodyShade, legW, 5);
        px(ctx, bX - 1, 27, pal.boot, legW + 1, 3);
        px(ctx, fX, 22, pal.leg, legW, 5);
        px(ctx, fX, 22, pal.skinHi, 1, 4);
        px(ctx, fX, 27, pal.boot, legW + 1, 3);
      } else if (isFrontDiag || isBackDiag) {
        const lX = stepL ? 10 : stepR ? 13 : 11;
        const rX = stepL ? 18 : stepR ? 16 : 17;
        const lY = stepL ? 27 : stepR ? 26 : 27;
        const rY = stepR ? 27 : stepL ? 26 : 27;
        px(ctx, lX, 22, pal.leg, legW, 5);
        px(ctx, lX, 22, pal.skinHi, 1, 4);
        px(ctx, lX, lY, pal.boot, legW + 1, 3);
        px(ctx, rX, 22, pal.leg, legW, 5);
        px(ctx, rX, rY, pal.boot, legW + 1, 3);
      } else {
        const lLift = stepL ? -2 : 0;
        const rLift = stepR ? -2 : 0;
        const lx = pal.isGolem ? 9 : 11;
        const rx = pal.isGolem ? 18 : 18;
        px(ctx, lx, 22 + lLift, pal.leg, legW, 5);
        px(ctx, lx, 22 + lLift, pal.skinHi, 1, 4);
        px(ctx, lx - 1, 27 + lLift, pal.boot, legW + 1, 3);
        px(ctx, rx, 22 + rLift, pal.leg, legW, 5);
        px(ctx, rx, 27 + rLift, pal.boot, legW + 1, 3);
      }

      // === 2. TORSO (with top-left sunlit highlight & subtle bottom-right form shade) ===
      const tx = pal.isGolem ? 7 : isSide ? 11 : 10;
      const tw = pal.isGolem ? 18 : isSide ? 10 : 12;
      if (pal.isSkeleton) {
        px(ctx, 15, 13 + dip, pal.bodyShade, 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, isSide ? 12 : 11, ry + dip, pal.body, isSide ? 8 : 10, 2);
          px(ctx, isSide ? 12 : 11, ry + dip, pal.bodyHi, isSide ? 5 : 6, 1);
          px(ctx, isSide ? 18 : 19, ry + dip, pal.bodyShade, 2, 2);
        }
      } else {
        px(ctx, tx, 14 + dip, pal.body, tw, 9);
        px(ctx, tx + 1, 14 + dip, pal.bodyHi, Math.max(4, tw - 5), 4);
        px(ctx, tx + tw - 3, 15 + dip, pal.bodyShade, 3, 7);
        px(ctx, tx, 20 + dip, pal.belt, tw, 2);
        if (!isBack && !isBackDiag) {
          const bx = isSide ? tx + 6 : isFrontDiag ? 16 : 15;
          px(ctx, bx, 19 + dip, pal.buckle, pal.isGolem ? 4 : 2, pal.isGolem ? 3 : 2);
        }
      }

      // === 3. ARMS & WEAPON ===
      const armSw = stepL ? 2 : stepR ? -2 : 0;
      if (pal.isGolem) {
        px(ctx, 3, 14 + dip + armSw, pal.body, 4, 11);
        px(ctx, 3, 14 + dip + armSw, pal.bodyHi, 2, 7);
        px(ctx, 25, 14 + dip - armSw, pal.bodyShade, 4, 11);
        px(ctx, 25, 14 + dip - armSw, pal.body, 2, 7);
      } else {
        if (!isSide) {
          px(ctx, 7, 15 + dip + (stepL ? 1 : 0), pal.skin, 3, 6);
          px(ctx, 7, 15 + dip + (stepL ? 1 : 0), pal.skinHi, 1, 4);
        }
        const wepX = isSide ? 21 + armSw : 22;
        px(ctx, wepX, 15 + dip - (stepL ? 1 : 0), pal.skinShade, 3, 5);
        if (pal.isArcher) {
          px(ctx, wepX + 2, 10 + dip, pal.weaponBlade, 2, 12);
          px(ctx, wepX + 4, 12 + dip, pal.weaponHilt, 1, 8);
        } else if (!pal.wings) {
          px(ctx, wepX + 3, 9 + dip, pal.weaponBlade, 2, 10);
          px(ctx, wepX + 3, 9 + dip, '#ffffff', 1, 7);
          px(ctx, wepX + 2, 18 + dip, pal.weaponHilt, 4, 2);
        }
      }

      // === 4. HEAD (Distinct 5-view face/ears/horns/skull + sunlit crown!) ===
      if (pal.ears) {
        if (isSide) {
          px(ctx, 8, 8 + dip, pal.skin, 4, 3);
          px(ctx, 8, 8 + dip, pal.skinHi, 3, 1);
        } else {
          px(ctx, 5, 8 + dip, pal.skin, 5, 3);
          px(ctx, 6, 8 + dip, pal.skinHi, 3, 1);
          px(ctx, 22, 8 + dip, pal.skinShade, 5, 3);
        }
      }
      if (pal.horns) {
        px(ctx, 9, 2 + dip, pal.horns, 3, 5);
        px(ctx, 20, 2 + dip, pal.horns, 3, 5);
      }
      if (pal.isGolem) {
        px(ctx, 10, 4 + dip, pal.skin, 12, 8);
        px(ctx, 11, 4 + dip, pal.skinHi, 7, 2);
        px(ctx, 19, 5 + dip, pal.skinShade, 3, 6);
      } else {
        fillPixelEllipse(ctx, 16, 9 + dip, 6, 5, pal.skin);
        fillPixelEllipse(ctx, 14, 8 + dip, 4, 3, pal.skinHi);
        px(ctx, 19, 7 + dip, pal.skinShade, 3, 5);
        if (pal.isSkeleton && !isBack) {
          px(ctx, 13, 12 + dip, pal.skinShade, 6, 2);
        }
      }

      if (view === 'down') {
        drawBipedEye(ctx, 12, 9 + dip);
        drawBipedEye(ctx, 18, 9 + dip);
      } else if (view === 'down_diag') {
        drawBipedEye(ctx, 14, 9 + dip);
        drawBipedEye(ctx, 19, 9 + dip);
      } else if (view === 'side') {
        drawBipedEye(ctx, 18, 9 + dip);
      } else if (view === 'up_diag') {
        px(ctx, 21, 9 + dip, pal.eye, 1, 2);
      }

      // Back cape & wings layered cleanly OVER back torso on North & NE/NW
      if (pal.cape && (isBack || isBackDiag)) {
        px(ctx, isBackDiag ? 8 : 9, 13 + dip, pal.cape, isBackDiag ? 12 : 14, 14);
      }
      if (pal.wings && isBack) {
        const flap = frame === 0 || frame === 2 ? -1 : 1;
        px(ctx, 4, 11 + flap, pal.wings, 9, 8);
        px(ctx, 19, 11 + flap, pal.wings, 9, 8);
      }
    }),
    pal.outline
  );
}

// ====================================================================================================
// 9. UNIVERSAL DIRECTIONAL + GROUNDED-STRIDE SYNTHESIZER FOR ALL OTHER MONSTERS & WORLD BOSSES
//    (Zero tilt-waddle; articulates lower leg rows & creates distinct down / down_diag / side / up_diag / up!)
// ====================================================================================================
function synthesizeMonsterView(
  base: HTMLCanvasElement,
  view: SpriteView5,
  frame: MonsterWalkFrame,
  isMoving: boolean
): HTMLCanvasElement {
  const w = base.width;
  const h = base.height;
  return makeCanvas(w, h, (ctx) => {
    ctx.imageSmoothingEnabled = false;
    const dip = isMoving && (frame === 1 || frame === 3) ? 1 : 0;
    const strideShift = isMoving ? (frame === 0 ? 1 : frame === 2 ? -1 : 0) : 0;

    // Upper body (rows 0..21) — crisp perspective framing per view
    const splitY = Math.round(h * 0.68);
    if (view === 'side') {
      // Slightly compact side profile shift
      ctx.drawImage(base, 0, 0, w, splitY, 1, dip, w - 2, splitY);
    } else if (view === 'down_diag') {
      ctx.drawImage(base, 0, 0, w, splitY, 1, dip, w - 1, splitY);
    } else if (view === 'up_diag') {
      ctx.drawImage(base, 0, 0, w, splitY, -1, dip, w - 1, splitY);
    } else {
      ctx.drawImage(base, 0, 0, w, splitY, 0, dip, w, splitY);
    }

    // Articulated grounded lower leg band (splitY..h): split left/right halves and alternate cleanly!
    const halfW = Math.floor(w / 2);
    const legH = h - splitY;
    if (view === 'down' || view === 'up') {
      const lLift = isMoving && frame === 0 ? -1 : 0;
      const rLift = isMoving && frame === 2 ? -1 : 0;
      ctx.drawImage(base, 0, splitY, halfW, legH, 0, splitY + lLift, halfW, legH);
      ctx.drawImage(base, halfW, splitY, w - halfW, legH, halfW, splitY + rLift, w - halfW, legH);
    } else {
      ctx.drawImage(base, 0, splitY, halfW, legH, -strideShift, splitY, halfW, legH);
      ctx.drawImage(base, halfW, splitY, w - halfW, legH, halfW + strideShift, splitY, w - halfW, legH);
    }

    // On Back / 3/4-Back views (up, up_diag), add subtle dorsal/cloak back-shading over the face/chest zone
    // so monsters retreating North clearly read as turned away rather than staring straight backwards!
    if (view === 'up' || view === 'up_diag') {
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const shadeX = view === 'up' ? Math.round(w * 0.22) : Math.round(w * 0.16);
      const shadeW = view === 'up' ? Math.round(w * 0.56) : Math.round(w * 0.52);
      ctx.fillStyle = 'rgba(18, 16, 26, 0.34)';
      ctx.fillRect(shadeX, Math.round(h * 0.22), shadeW, Math.round(h * 0.44));
      // Subtle top-shoulder rim light so the rear silhouette stays crisp and readable
      ctx.fillStyle = 'rgba(255, 248, 232, 0.14)';
      ctx.fillRect(shadeX + 1, Math.round(h * 0.2), shadeW - 2, 2);
      ctx.restore();
    }
  });
}

/**
 * Returns a lazy-cached, crisp 5-view (8-directional) pixel-art monster canvas for any monster in Lutik.
 * Bespoke hand-crafted directional art covers all Era 1 & classic monster species; all remaining
 * biome & boss species receive grounded articulated stride & perspective synthesis automatically.
 */
export function getDirectionalMonsterSprite(
  baseMonsters: Map<string, HTMLCanvasElement>,
  spriteKey: string,
  baseSprite: string,
  view: SpriteView5,
  walkFrame: MonsterWalkFrame,
  isMoving: boolean
): HTMLCanvasElement {
  // Static props & specialized attack/charge poses use their base sprite directly (with directional flip in renderer)
  if (
    baseSprite === 'dummy' ||
    spriteKey !== baseSprite ||
    spriteKey.endsWith('_attack') ||
    spriteKey.endsWith('_charge') ||
    spriteKey.endsWith('_slam') ||
    spriteKey.endsWith('_windup')
  ) {
    return baseMonsters.get(spriteKey) ?? baseMonsters.get(baseSprite) ?? baseMonsters.get('slime')!;
  }

  const effFrame: MonsterWalkFrame = isMoving ? walkFrame : 0;
  const cacheKey = `${baseSprite}|${view}|${isMoving ? 1 : 0}|${effFrame}`;
  const cached = lruGet(monsterDirCache, cacheKey);
  if (cached) return cached;

  let canvas: HTMLCanvasElement;
  if (baseSprite === 'slime') {
    canvas = drawSlimeDirectional(view, effFrame, isMoving);
  } else if (baseSprite === 'slime_crystal') {
    canvas = drawMossWispDirectional(view, effFrame);
  } else if (baseSprite === 'boar') {
    canvas = drawBoarDirectional(view, effFrame, isMoving);
  } else if (baseSprite === 'wolf') {
    canvas = drawWolfDirectional(view, effFrame, isMoving);
  } else if (baseSprite === 'spider') {
    canvas = drawSpiderDirectional(view, effFrame, isMoving);
  } else if (baseSprite === 'sand_crab') {
    canvas = drawCrabDirectional(false, view, effFrame, isMoving);
  } else if (baseSprite === 'king_crab') {
    canvas = drawCrabDirectional(true, view, effFrame, isMoving);
  } else if (baseSprite === 'beetle') {
    canvas = drawBeetleDirectional(view, effFrame, isMoving);
  } else if (BIPED_MONSTER_PALETTES[baseSprite]) {
    canvas = drawBipedMonsterDirectional(BIPED_MONSTER_PALETTES[baseSprite], view, effFrame, isMoving);
  } else {
    const base = baseMonsters.get(baseSprite) ?? baseMonsters.get('slime')!;
    canvas = synthesizeMonsterView(base, view, effFrame, isMoving);
  }

  lruSet(monsterDirCache, cacheKey, canvas, MAX_MONSTER_DIR_CACHE);
  return canvas;
}

/**
 * Returns the matching lazy-cached solid hit-flash silhouette for a directional monster frame.
 */
export function getDirectionalMonsterHitFlash(
  baseMonsters: Map<string, HTMLCanvasElement>,
  baseFlashes: Map<string, HTMLCanvasElement>,
  spriteKey: string,
  baseSprite: string,
  view: SpriteView5,
  walkFrame: MonsterWalkFrame,
  isMoving: boolean
): HTMLCanvasElement | undefined {
  if (baseSprite === 'dummy' || spriteKey !== baseSprite) {
    return baseFlashes.get(spriteKey) ?? baseFlashes.get(baseSprite);
  }
  const effFrame: MonsterWalkFrame = isMoving ? walkFrame : 0;
  const cacheKey = `${baseSprite}|${view}|${isMoving ? 1 : 0}|${effFrame}`;
  const cached = lruGet(monsterDirFlashCache, cacheKey);
  if (cached) return cached;

  const spriteCanvas = getDirectionalMonsterSprite(baseMonsters, spriteKey, baseSprite, view, effFrame, isMoving);
  const flash = makeCanvas(spriteCanvas.width, spriteCanvas.height, (ctx) => {
    ctx.drawImage(spriteCanvas, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#fff9eb';
    ctx.fillRect(0, 0, spriteCanvas.width, spriteCanvas.height);
  });
  lruSet(monsterDirFlashCache, cacheKey, flash, MAX_MONSTER_FLASH_CACHE);
  return flash;
}

export const BESPOKE_DIRECTIONAL_MONSTERS = [
  'slime',
  'slime_crystal',
  'boar',
  'wolf',
  'spider',
  'sand_crab',
  'king_crab',
  'beetle',
  'goblin',
  'goblin_melee',
  'skeleton',
  'skeleton_sword',
  'skeleton_archer',
  'briar_brute',
  'orc_marauder',
  'dread_knight',
  'golem',
  'imp'
] as const;
