import type { SpriteView5 } from './directionalFacing';
import { applyPixelOutline, fillPixelEllipse, makeCanvas, px } from './pixelArt';

export type MonsterWalkFrame = 0 | 1 | 2 | 3;

const MAX_MONSTER_DIR_CACHE = 1600;
const monsterDirCache = new Map<string, HTMLCanvasElement>();
const monsterDirFlashCache = new Map<string, HTMLCanvasElement>();

function lruGet(cache: Map<string, HTMLCanvasElement>, key: string): HTMLCanvasElement | undefined {
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key);
    cache.set(key, hit);
  }
  return hit;
}

function lruSet(cache: Map<string, HTMLCanvasElement>, key: string, value: HTMLCanvasElement, limit: number): void {
  if (cache.size >= limit) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, value);
}

/** Softens the bottom contact outline on slimes so they glue seamlessly onto grass & dirt. */
function makeGroundedSlime(drawFn: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const outlined = applyPixelOutline(makeCanvas(32, 32, drawFn), '#112917');
  const octx = outlined.getContext('2d');
  if (octx) {
    const img = octx.getImageData(0, 0, 32, 32);
    const d = img.data;
    for (let y = 30; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        const idx = (y * 32 + x) * 4;
        if (d[idx + 3] > 0 && d[idx] === 17 && d[idx + 1] === 41 && d[idx + 2] === 23) {
          d[idx] = 16;
          d[idx + 1] = 56;
          d[idx + 2] = 28;
          d[idx + 3] = y === 31 ? 135 : 195;
        }
      }
    }
    octx.putImageData(img, 0, 0);
  }
  return outlined;
}

// ====================================================================================================
// 1. EMERALD SLIME (5 views x 4 roll frames — front eyes, 3/4 front, side roll, 3/4 back, full rear!)
// ====================================================================================================
function drawSlimeDirectional(view: SpriteView5, frame: MonsterWalkFrame, isMoving: boolean): HTMLCanvasElement {
  const pulse = isMoving ? (frame === 1 ? -1 : frame === 3 ? 1 : 0) : 0;
  const shift = isMoving ? (frame === 0 ? -1 : frame === 2 ? 1 : 0) : 0;
  return makeGroundedSlime((ctx) => {
    // Wide wet sticky belly glued flush on rows 28..30
    px(ctx, 4, 28, '#154d26', 24, 3);
    px(ctx, 2, 29, '#1c6332', 28, 2);
    px(ctx, 6, 29, '#24783d', 20, 1);

    const cx = view === 'down' || view === 'up' ? 16 : 16 + shift;
    const domeY = 22 + pulse;
    fillPixelEllipse(ctx, cx, 25, 12, 5, '#1f6635');
    fillPixelEllipse(ctx, cx, domeY, 11, 7 - pulse, '#318c48');
    fillPixelEllipse(ctx, cx - (view === 'up' ? 0 : 1), domeY - 2, 9, 6 - pulse, '#4fc463');
    fillPixelEllipse(ctx, cx - 2, domeY - 4, 5, 3, '#7be888');
    px(ctx, 7, 30, '#2e8a47', 5, 1);
    px(ctx, 19, 30, '#2e8a47', 6, 1);

    // Glossy specular gleam
    const gx = view === 'up' ? 13 : view === 'up_diag' ? 12 : 11;
    px(ctx, gx, 16 + pulse, '#d9ffe0', 4, 2);
    px(ctx, gx - 1, 18 + pulse, '#ffffff', 2, 1);

    if (view === 'down') {
      // Symmetrical front eyes facing straight South
      px(ctx, 11, 22 + pulse, '#122416', 2, 3);
      px(ctx, 19, 22 + pulse, '#122416', 2, 3);
      px(ctx, 11, 22 + pulse, '#ffffff', 1, 1);
      px(ctx, 19, 22 + pulse, '#ffffff', 1, 1);
      px(ctx, 23, 26, '#8ff29d', 2, 2);
      px(ctx, 7, 26, '#73d982', 2, 1);
    } else if (view === 'down_diag') {
      // 3/4 front SE/SW eyes shifted slightly forward-right
      px(ctx, 13 + shift, 22 + pulse, '#122416', 2, 3);
      px(ctx, 20 + shift, 22 + pulse, '#122416', 2, 3);
      px(ctx, 14 + shift, 22 + pulse, '#ffffff', 1, 1);
      px(ctx, 21 + shift, 22 + pulse, '#ffffff', 1, 1);
      px(ctx, 8, 25, '#8ff29d', 2, 2);
      px(ctx, 11, 27, '#73d982', 2, 1);
    } else if (view === 'side') {
      // Side profile eyes looking forward-right
      px(ctx, 16 + shift, 22 + pulse, '#122416', 2, 3);
      px(ctx, 22 + shift, 22 + pulse, '#122416', 2, 3);
      px(ctx, 17 + shift, 22 + pulse, '#ffffff', 1, 1);
      px(ctx, 23 + shift, 22 + pulse, '#ffffff', 1, 1);
      px(ctx, 8, 25, '#8ff29d', 2, 2);
      px(ctx, 10, 21, '#73d982', 2, 1);
    } else if (view === 'up_diag') {
      // 3/4 Back NE/NW: glossy rear jelly mass with inner bubbles & 1 tiny eye peeking on leading right!
      px(ctx, 23 + shift, 21 + pulse, '#122416', 2, 2);
      px(ctx, 24 + shift, 21 + pulse, '#ffffff', 1, 1);
      px(ctx, 9, 24, '#8ff29d', 3, 2);
      px(ctx, 14, 21, '#a7f3d0', 2, 2);
      px(ctx, 18, 26, '#73d982', 2, 1);
    } else {
      // Pure North Back: translucent rear dome with floating bubbles & ZERO eyes staring back!
      px(ctx, 10, 23, '#8ff29d', 3, 2);
      px(ctx, 18, 21, '#a7f3d0', 2, 2);
      px(ctx, 14, 26, '#73d982', 3, 1);
      px(ctx, 21, 25, '#8ff29d', 2, 2);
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
        // Head-on charging boar: wide russet shoulders, twin upturned ivory tusks, fierce eyes, alternating front hooves!
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        // Hind hooves tucked outside
        px(ctx, 6, 22, '#3b1d12', 3, 5);
        px(ctx, 6, 27, '#241712', 3, 2);
        px(ctx, 23, 22, '#3b1d12', 3, 5);
        px(ctx, 23, 27, '#241712', 3, 2);
        // Front articulated hooves locked flush to y=29
        px(ctx, 9, 22 + lLift, '#472417', 4, 5);
        px(ctx, 9, 27 + lLift, '#241712', 4, 3);
        px(ctx, 19, 22 + rLift, '#472417', 4, 5);
        px(ctx, 19, 27 + rLift, '#241712', 4, 3);
        // Muscular barrel shoulders & bristled crest
        fillPixelEllipse(ctx, 16, 17 + dip, 9, 7, '#5c3120');
        fillPixelEllipse(ctx, 16, 15 + dip, 7, 5, '#7a442d');
        px(ctx, 13, 8 + dip, '#361c12', 6, 4);
        px(ctx, 14, 7 + dip, '#4a2618', 4, 2);
        // Pointed ears
        px(ctx, 8, 10 + dip, '#4a2618', 3, 4);
        px(ctx, 21, 10 + dip, '#4a2618', 3, 4);
        // Broad front boar head & snout
        fillPixelEllipse(ctx, 16, 17 + dip, 6, 5, '#6b3a26');
        px(ctx, 12, 19 + dip, '#a86452', 8, 4);
        px(ctx, 13, 19 + dip, '#c47d6a', 6, 2);
        px(ctx, 14, 20 + dip, '#381a14', 1, 2);
        px(ctx, 17, 20 + dip, '#381a14', 1, 2);
        // Fierce furrowed crimson eyes
        px(ctx, 10, 15 + dip, '#2b150d', 4, 1);
        px(ctx, 18, 15 + dip, '#2b150d', 4, 1);
        px(ctx, 11, 16 + dip, '#ff4f38', 2, 2);
        px(ctx, 19, 16 + dip, '#ff4f38', 2, 2);
        px(ctx, 12, 16 + dip, '#ffe066', 1, 1);
        px(ctx, 20, 16 + dip, '#ffe066', 1, 1);
        // Twin curved ivory tusks!
        px(ctx, 8, 19 + dip, '#fff8e6', 3, 3);
        px(ctx, 7, 17 + dip, '#ffffff', 2, 3);
        px(ctx, 21, 19 + dip, '#fff8e6', 3, 3);
        px(ctx, 23, 17 + dip, '#ffffff', 2, 3);
        return;
      }

      if (view === 'up') {
        // Rear rump facing North: curled tail, dark dorsal bristle spine, ears peeking top, alternating hind hooves!
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        px(ctx, 9, 22 + lLift, '#472417', 4, 5);
        px(ctx, 9, 27 + lLift, '#241712', 4, 3);
        px(ctx, 19, 22 + rLift, '#472417', 4, 5);
        px(ctx, 19, 27 + rLift, '#241712', 4, 3);
        // Ears peeking over shoulder
        px(ctx, 8, 9 + dip, '#4a2618', 3, 3);
        px(ctx, 21, 9 + dip, '#4a2618', 3, 3);
        // Broad rear rump & dorsal spine mane
        fillPixelEllipse(ctx, 16, 17 + dip, 9, 7, '#5c3120');
        fillPixelEllipse(ctx, 16, 15 + dip, 7, 5, '#7a442d');
        px(ctx, 14, 8 + dip, '#361c12', 4, 9);
        px(ctx, 15, 7 + dip, '#4a2618', 2, 7);
        // Curled corkscrew tail on rump!
        const tailW = stepA ? -1 : stepB ? 1 : 0;
        px(ctx, 15 + tailW, 18 + dip, '#361c12', 2, 3);
        px(ctx, 16 + tailW, 17 + dip, '#7a442d', 2, 2);
        return;
      }

      if (view === 'down_diag') {
        // 3/4 Front SE/SW: angled shoulders, both tusks visible, staggered 4-hoof diagonal trot!
        const fShift = stepA ? 2 : stepB ? -1 : 0;
        const bShift = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 3, 15 + dip, '#472417', 2, 2);
        px(ctx, 6 + bShift, 22, '#3b1d12', 3, 5);
        px(ctx, 6 + bShift, 27, '#241712', 3, 2);
        px(ctx, 10 - bShift, 23, '#472417', 3, 4);
        px(ctx, 10 - bShift, 27, '#241712', 3, 3);
        px(ctx, 17 - fShift, 22, '#3b1d12', 3, 5);
        px(ctx, 17 - fShift, 27, '#241712', 3, 3);
        px(ctx, 21 + fShift, 22, '#472417', 3, 5);
        px(ctx, 21 + fShift, 27, '#241712', 3, 3);
        fillPixelEllipse(ctx, 14, 18 + dip, 8, 6, '#5c3120');
        fillPixelEllipse(ctx, 15, 16 + dip, 6, 4, '#7a442d');
        px(ctx, 10, 10 + dip, '#361c12', 9, 3);
        px(ctx, 12, 9 + dip, '#4a2618', 6, 2);
        // 3/4 front head + ears + snout + twin visible tusks
        px(ctx, 16, 10 + dip, '#4a2618', 3, 3);
        px(ctx, 22, 11 + dip, '#4a2618', 3, 3);
        fillPixelEllipse(ctx, 20, 17 + dip, 6, 5, '#6b3a26');
        fillPixelEllipse(ctx, 21, 16 + dip, 4, 3, '#854b33');
        px(ctx, 21, 19 + dip, '#a86452', 7, 4);
        px(ctx, 22, 19 + dip, '#c47d6a', 5, 2);
        px(ctx, 23, 20 + dip, '#381a14', 1, 2);
        px(ctx, 26, 20 + dip, '#381a14', 1, 2);
        px(ctx, 18, 15 + dip, '#ff4f38', 2, 2);
        px(ctx, 23, 15 + dip, '#ff4f38', 2, 2);
        px(ctx, 19, 15 + dip, '#ffe066', 1, 1);
        px(ctx, 24, 15 + dip, '#ffe066', 1, 1);
        px(ctx, 18, 20 + dip, '#fff8e6', 2, 3);
        px(ctx, 26, 18 + dip, '#fff8e6', 2, 3);
        px(ctx, 27, 16 + dip, '#ffffff', 2, 3);
        return;
      }

      if (view === 'up_diag') {
        // 3/4 Back NE/NW: hind haunches & curled tail prominent rear-left, bristled mane leading up-right, subtle snout/tusk peek!
        const fShift = stepA ? 2 : stepB ? -1 : 0;
        const bShift = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 7 + bShift, 22, '#472417', 3, 5);
        px(ctx, 7 + bShift, 27, '#241712', 3, 3);
        px(ctx, 12 - bShift, 22, '#3b1d12', 3, 5);
        px(ctx, 12 - bShift, 27, '#241712', 3, 3);
        px(ctx, 20 + fShift, 21, '#3b1d12', 3, 5);
        px(ctx, 20 + fShift, 26, '#241712', 3, 2);
        fillPixelEllipse(ctx, 14, 18 + dip, 8, 6, '#5c3120');
        fillPixelEllipse(ctx, 14, 16 + dip, 6, 4, '#7a442d');
        px(ctx, 10, 10 + dip, '#361c12', 10, 4);
        px(ctx, 13, 9 + dip, '#4a2618', 7, 2);
        // Head receding up-right + rear of ears + subtle tusk/snout edge
        px(ctx, 17, 9 + dip, '#4a2618', 3, 3);
        px(ctx, 22, 10 + dip, '#4a2618', 3, 3);
        fillPixelEllipse(ctx, 21, 15 + dip, 5, 4, '#6b3a26');
        px(ctx, 25, 16 + dip, '#a86452', 3, 3);
        px(ctx, 26, 14 + dip, '#fff8e6', 2, 2);
        // Curled tail on rear-left rump
        px(ctx, 5, 17 + dip, '#361c12', 3, 2);
        px(ctx, 4, 15 + dip, '#7a442d', 2, 2);
        return;
      }

      // Side profile with real 4-frame articulated hooves!
      const fA = stepA ? 2 : stepB ? -2 : 0;
      const bA = stepA ? -2 : stepB ? 2 : 0;
      px(ctx, 3, 15 + dip, '#472417', 2, 2);
      px(ctx, 2, 13 + dip, '#5c3120', 2, 2);
      px(ctx, 7 + bA, 22, '#472417', 3, 5);
      px(ctx, 7 + bA, 27, '#241712', 3, 3);
      px(ctx, 11 - bA, 23, '#3b1d12', 3, 4);
      px(ctx, 11 - bA, 27, '#241712', 3, 3);
      px(ctx, 19 + fA, 22, '#472417', 3, 5);
      px(ctx, 19 + fA, 27, '#241712', 3, 3);
      px(ctx, 22 - fA, 23, '#3b1d12', 3, 4);
      px(ctx, 22 - fA, 27, '#241712', 3, 3);
      fillPixelEllipse(ctx, 14, 18 + dip, 9, 6, '#5c3120');
      fillPixelEllipse(ctx, 15, 16 + dip, 7, 4, '#7a442d');
      px(ctx, 10, 14 + dip, '#96583c', 8, 2);
      px(ctx, 9, 10 + dip, '#361c12', 11, 3);
      px(ctx, 11, 9 + dip, '#4a2618', 7, 2);
      px(ctx, 18, 10 + dip, '#4a2618', 3, 3);
      px(ctx, 19, 11 + dip, '#8c5345', 1, 2);
      fillPixelEllipse(ctx, 22, 17 + dip, 5, 5, '#6b3a26');
      fillPixelEllipse(ctx, 23, 16 + dip, 3, 3, '#854b33');
      px(ctx, 26, 17 + dip, '#a86452', 4, 4);
      px(ctx, 27, 17 + dip, '#c47d6a', 2, 2);
      px(ctx, 28, 18 + dip, '#381a14', 1, 2);
      px(ctx, 21, 14 + dip, '#2b150d', 4, 1);
      px(ctx, 22, 15 + dip, '#ff4f38', 2, 2);
      px(ctx, 23, 15 + dip, '#ffe066', 1, 1);
      px(ctx, 24, 20 + dip, '#d9ccb4', 3, 2);
      px(ctx, 26, 18 + dip, '#fff8e6', 2, 3);
      px(ctx, 27, 15 + dip, '#ffffff', 2, 3);
      px(ctx, 28, 14 + dip, '#fff8e6', 1, 2);
    }),
    '#1a0f0a'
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
        // Bushy tail peeking high behind shoulder
        px(ctx, 21, 14 + dip, '#565e6b', 4, 3);
        px(ctx, 23, 13 + dip, '#cfd7e3', 2, 2);
        // Legs
        px(ctx, 10, 21 + lLift, '#565e6b', 3, 6);
        px(ctx, 10, 27 + lLift, '#2d333d', 3, 3);
        px(ctx, 19, 21 + rLift, '#565e6b', 3, 6);
        px(ctx, 19, 27 + rLift, '#2d333d', 3, 3);
        // Lean chest & cream ruff
        fillPixelEllipse(ctx, 16, 18 + dip, 6, 5, '#646e7d');
        px(ctx, 12, 17 + dip, '#d8dfe8', 8, 5);
        // Pointed ears & wolf face
        px(ctx, 9, 5 + dip, '#565e6b', 3, 5);
        px(ctx, 20, 5 + dip, '#565e6b', 3, 5);
        px(ctx, 10, 7 + dip, '#a88c8c', 1, 2);
        px(ctx, 21, 7 + dip, '#a88c8c', 1, 2);
        fillPixelEllipse(ctx, 16, 12 + dip, 6, 5, '#737d8c');
        px(ctx, 13, 13 + dip, '#9aa5b5', 6, 4);
        px(ctx, 14, 15 + dip, '#1e2229', 4, 2);
        px(ctx, 12, 11 + dip, '#ffbe3b', 2, 2);
        px(ctx, 18, 11 + dip, '#ffbe3b', 2, 2);
        px(ctx, 13, 11 + dip, '#fff6c2', 1, 1);
        px(ctx, 19, 11 + dip, '#fff6c2', 1, 1);
        px(ctx, 13, 17 + dip, '#ffffff', 1, 1);
        px(ctx, 18, 17 + dip, '#ffffff', 1, 1);
        return;
      }

      if (view === 'up') {
        const lLift = stepA ? -2 : 0;
        const rLift = stepB ? -2 : 0;
        px(ctx, 10, 21 + lLift, '#565e6b', 3, 6);
        px(ctx, 10, 27 + lLift, '#2d333d', 3, 3);
        px(ctx, 19, 21 + rLift, '#565e6b', 3, 6);
        px(ctx, 19, 27 + rLift, '#2d333d', 3, 3);
        // Pointed ear backs & skull crown
        px(ctx, 10, 5 + dip, '#565e6b', 3, 5);
        px(ctx, 19, 5 + dip, '#565e6b', 3, 5);
        fillPixelEllipse(ctx, 16, 11 + dip, 5, 4, '#737d8c');
        // Silver-ash back & haunches
        fillPixelEllipse(ctx, 16, 18 + dip, 6, 6, '#646e7d');
        px(ctx, 13, 14 + dip, '#838fa1', 6, 4);
        // Bushy swept wolf tail waving cleanly
        const wag = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 14 + wag, 19 + dip, '#565e6b', 4, 5);
        px(ctx, 15 + wag, 23 + dip, '#cfd7e3', 3, 3);
        return;
      }

      if (view === 'down_diag') {
        const fA = stepA ? 2 : stepB ? -2 : 0;
        const bA = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 3, 15 + dip, '#565e6b', 5, 3);
        px(ctx, 3, 16 + dip, '#cfd7e3', 2, 2);
        px(ctx, 7 + bA, 21, '#565e6b', 3, 6);
        px(ctx, 7 + bA, 27, '#2d333d', 3, 3);
        px(ctx, 11 - bA, 22, '#434a54', 3, 5);
        px(ctx, 11 - bA, 27, '#2d333d', 3, 3);
        px(ctx, 17 - fA, 21, '#434a54', 3, 6);
        px(ctx, 17 - fA, 27, '#2d333d', 3, 3);
        px(ctx, 20 + fA, 21, '#565e6b', 3, 6);
        px(ctx, 20 + fA, 27, '#2d333d', 3, 3);
        fillPixelEllipse(ctx, 14, 18 + dip, 7, 5, '#646e7d');
        fillPixelEllipse(ctx, 14, 16 + dip, 6, 3, '#838fa1');
        px(ctx, 16, 16 + dip, '#d8dfe8', 6, 5);
        // 3/4 Front lupine head with both glowing amber eyes!
        px(ctx, 15, 6 + dip, '#565e6b', 2, 4);
        px(ctx, 21, 6 + dip, '#646e7d', 2, 4);
        fillPixelEllipse(ctx, 20, 12 + dip, 5, 4, '#737d8c');
        px(ctx, 21, 13 + dip, '#9aa5b5', 6, 3);
        px(ctx, 25, 14 + dip, '#1e2229', 2, 2);
        px(ctx, 17, 11 + dip, '#ffbe3b', 2, 2);
        px(ctx, 22, 11 + dip, '#ffbe3b', 2, 2);
        px(ctx, 18, 11 + dip, '#fff6c2', 1, 1);
        px(ctx, 23, 11 + dip, '#fff6c2', 1, 1);
        px(ctx, 22, 16 + dip, '#ffffff', 4, 1);
        return;
      }

      if (view === 'up_diag') {
        const fA = stepA ? 2 : stepB ? -2 : 0;
        const bA = stepA ? -2 : stepB ? 2 : 0;
        px(ctx, 7 + bA, 21, '#565e6b', 3, 6);
        px(ctx, 7 + bA, 27, '#2d333d', 3, 3);
        px(ctx, 12 - bA, 22, '#434a54', 3, 5);
        px(ctx, 12 - bA, 27, '#2d333d', 3, 3);
        px(ctx, 19 + fA, 20, '#434a54', 3, 6);
        px(ctx, 19 + fA, 26, '#2d333d', 3, 2);
        fillPixelEllipse(ctx, 14, 18 + dip, 7, 5, '#646e7d');
        fillPixelEllipse(ctx, 14, 16 + dip, 6, 3, '#838fa1');
        // Head receding NE + pointed ear backs + tiny nose edge
        px(ctx, 17, 6 + dip, '#565e6b', 2, 4);
        px(ctx, 21, 6 + dip, '#646e7d', 2, 4);
        fillPixelEllipse(ctx, 20, 12 + dip, 5, 4, '#737d8c');
        px(ctx, 24, 12 + dip, '#9aa5b5', 3, 2);
        px(ctx, 26, 12 + dip, '#1e2229', 2, 2);
        // Bushy tail streaming rear-left
        px(ctx, 3, 17 + dip, '#565e6b', 6, 3);
        px(ctx, 2, 18 + dip, '#cfd7e3', 3, 2);
        return;
      }

      // Side profile with 4 articulated legs!
      const fA = stepA ? 2 : stepB ? -2 : 0;
      const bA = stepA ? -2 : stepB ? 2 : 0;
      px(ctx, 2, 15 + dip, '#565e6b', 6, 3);
      px(ctx, 3, 14 + dip, '#737d8c', 5, 2);
      px(ctx, 2, 16 + dip, '#cfd7e3', 2, 2);
      px(ctx, 8 + bA, 21, '#565e6b', 3, 6);
      px(ctx, 8 + bA, 27, '#2d333d', 3, 3);
      px(ctx, 12 - bA, 22, '#434a54', 3, 5);
      px(ctx, 12 - bA, 27, '#2d333d', 3, 3);
      px(ctx, 18 + fA, 21, '#565e6b', 3, 6);
      px(ctx, 18 + fA, 27, '#2d333d', 3, 3);
      px(ctx, 21 - fA, 22, '#434a54', 3, 5);
      px(ctx, 21 - fA, 27, '#2d333d', 3, 3);
      fillPixelEllipse(ctx, 14, 18 + dip, 8, 5, '#646e7d');
      fillPixelEllipse(ctx, 14, 16 + dip, 7, 3, '#838fa1');
      px(ctx, 10, 21 + dip, '#cfd7e3', 9, 2);
      px(ctx, 18, 15 + dip, '#d8dfe8', 5, 5);
      px(ctx, 18, 6 + dip, '#565e6b', 2, 5);
      px(ctx, 21, 7 + dip, '#646e7d', 2, 4);
      px(ctx, 19, 8 + dip, '#a88c8c', 1, 2);
      fillPixelEllipse(ctx, 22, 13 + dip, 5, 4, '#737d8c');
      px(ctx, 20, 10 + dip, '#9aa5b5', 5, 2);
      px(ctx, 25, 13 + dip, '#8c97a8', 5, 3);
      px(ctx, 28, 13 + dip, '#1e2229', 2, 2);
      px(ctx, 25, 16 + dip, '#ffffff', 4, 1);
      px(ctx, 22, 11 + dip, '#ffbe3b', 2, 2);
      px(ctx, 23, 11 + dip, '#fff6c2', 1, 1);
    }),
    '#151820'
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
        // Side-crawling spider facing right: bulbous abdomen rear-left, cephalothorax & ruby eyes right, 4 visible pairs scurrying!
        const xs = [6, 11, 16, 21];
        xs.forEach((lx, i) => {
          const dy = i % 2 === 0 ? scurry : -scurry;
          px(ctx, lx, 19, '#2e262b', 2, 5);
          px(ctx, lx + (i < 2 ? -2 : 1), 23 + dy, '#241e22', 2, 5);
          px(ctx, lx, 19, '#4f434a', 1, 3);
        });
        fillPixelEllipse(ctx, 11, 16, 7, 6, '#332a30');
        fillPixelEllipse(ctx, 10, 14, 5, 4, '#4d4048');
        px(ctx, 9, 13, '#6e5e68', 3, 2);
        fillPixelEllipse(ctx, 21, 19, 5, 4, '#3d3238');
        px(ctx, 23, 18, '#ff4d4d', 2, 2);
        px(ctx, 25, 19, '#ff8a80', 1, 1);
        px(ctx, 24, 22, '#6e5e68', 2, 2);
        return;
      }

      if (view === 'down_diag' || view === 'up_diag') {
        const isBack = view === 'up_diag';
        // Angled 8 legs alternating cleanly
        const pairs: Array<[number, number]> = [
          [9, 4],
          [13, 2],
          [18, 2],
          [22, 5]
        ];
        pairs.forEach(([y0, xOut], i) => {
          const d = i % 2 === 0 ? scurry : -scurry;
          px(ctx, xOut, y0 + d, '#2e262b', 6, 2);
          px(ctx, xOut - 1, y0 + 2 + d, '#241e22', 2, 3);
          px(ctx, 26 - xOut, y0 - d, '#2e262b', 6, 2);
          px(ctx, 31 - xOut, y0 + 2 - d, '#241e22', 2, 3);
        });
        if (!isBack) {
          fillPixelEllipse(ctx, 13, 13, 7, 6, '#332a30');
          fillPixelEllipse(ctx, 12, 11, 5, 4, '#4d4048');
          fillPixelEllipse(ctx, 19, 20, 5, 4, '#3d3238');
          px(ctx, 18, 20, '#ff4d4d', 2, 2);
          px(ctx, 21, 20, '#ff4d4d', 2, 2);
          px(ctx, 20, 19, '#ff8a80', 1, 1);
        } else {
          fillPixelEllipse(ctx, 19, 13, 5, 4, '#3d3238');
          fillPixelEllipse(ctx, 13, 19, 7, 6, '#332a30');
          fillPixelEllipse(ctx, 12, 17, 5, 4, '#4d4048');
          px(ctx, 11, 16, '#6e5e68', 3, 2);
        }
        return;
      }

      // Straight South (down) or straight North (up) with 8 scurrying legs!
      const legPairs: Array<[number, number]> = [
        [7, 4],
        [11, 2],
        [16, 2],
        [21, 5]
      ];
      legPairs.forEach(([y0, xOut], i) => {
        const d = i % 2 === 0 ? scurry : -scurry;
        px(ctx, xOut, y0 + d, '#2e262b', 6, 2);
        px(ctx, xOut, y0 + d, '#4f434a', 4, 1);
        px(ctx, xOut - 1, y0 + 2 + d, '#241e22', 2, 3);
        px(ctx, 26 - xOut, y0 - d, '#2e262b', 6, 2);
        px(ctx, 28 - xOut, y0 - d, '#4f434a', 4, 1);
        px(ctx, 31 - xOut, y0 + 2 - d, '#241e22', 2, 3);
      });
      if (view === 'down') {
        fillPixelEllipse(ctx, 16, 14, 7, 7, '#332a30');
        fillPixelEllipse(ctx, 15, 12, 5, 5, '#4d4048');
        px(ctx, 14, 10, '#6e5e68', 3, 2);
        fillPixelEllipse(ctx, 16, 21, 5, 4, '#3d3238');
        px(ctx, 13, 21, '#ff4d4d', 2, 2);
        px(ctx, 17, 21, '#ff4d4d', 2, 2);
        px(ctx, 15, 20, '#ff8a80', 2, 1);
      } else {
        // Walking North: head receding up top, bulbous glossy abdomen foreground!
        fillPixelEllipse(ctx, 16, 10, 5, 4, '#3d3238');
        fillPixelEllipse(ctx, 16, 18, 7, 7, '#332a30');
        fillPixelEllipse(ctx, 15, 16, 5, 5, '#4d4048');
        px(ctx, 14, 15, '#6e5e68', 3, 2);
      }
    }),
    '#141013'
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
  const shell = isKing ? '#b91c1c' : '#e85d35';
  const shellD = isKing ? '#991b1b' : '#d44824';
  const shellHi = isKing ? '#dc2626' : '#f97d4b';
  const shine = isKing ? '#fb7185' : '#ffb284';
  const legA = isKing ? '#7f1d1d' : '#b84222';
  const legB = isKing ? '#5c1111' : '#8f2d14';
  const belly = isKing ? '#fde68a' : '#f6c89f';
  const outline = isKing ? '#1e0707' : '#240b06';

  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Grounded scuttling legs (y=22..28)
      px(ctx, 4, 23 + sc, legB, 2, 5);
      px(ctx, 8, 24 - sc, legA, 2, 4);
      px(ctx, 11, 25 + sc, legB, 2, 3);
      px(ctx, 26, 23 - sc, legB, 2, 5);
      px(ctx, 22, 24 + sc, legA, 2, 4);
      px(ctx, 19, 25 - sc, legB, 2, 3);

      const isBack = view === 'up' || view === 'up_diag';
      const isSide = view === 'side';
      const sx = view === 'down_diag' ? 1 : isSide ? 2 : view === 'up_diag' ? -1 : 0;

      // Carapace
      px(ctx, 8, 15, shell, 16, 10);
      px(ctx, 6, 17, shellD, 20, 6);
      px(ctx, 9, 14, shellHi, 14, 3);
      px(ctx, 11 + sx, 15, shine, 6, 2);
      if (!isBack) {
        px(ctx, 9, 23, belly, 14, 2);
      }

      // Pincers positioned per direction
      if (isSide) {
        px(ctx, 22, 15, shellD, 5, 4);
        px(ctx, 24, 10 + sc, shellHi, 6, 6);
        px(ctx, 27, 10 + sc, '#1a0c08', 1, 2);
        px(ctx, 19, 12 - sc, shellD, 4, 4);
      } else if (view === 'down_diag') {
        px(ctx, 5, 15, shellD, 4, 4);
        px(ctx, 4, 12 - sc, shellHi, 4, 4);
        px(ctx, 24, 14, shellD, 4, 4);
        px(ctx, 24, 10 + sc, shellHi, 6, 5);
        px(ctx, 27, 10 + sc, '#1a0c08', 1, 2);
      } else if (view === 'up_diag') {
        px(ctx, 24, 13, shellD, 4, 4);
        px(ctx, 25, 10 + sc, shellHi, 4, 4);
      } else if (view === 'down') {
        px(ctx, 4, 15, shellD, 4, 4);
        px(ctx, 2, 11 + sc, shellHi, 5, 5);
        px(ctx, 4, 11 + sc, '#1a0c08', 1, 2);
        px(ctx, 24, 15, shellD, 4, 4);
        px(ctx, 25, 11 - sc, shellHi, 5, 5);
        px(ctx, 27, 11 - sc, '#1a0c08', 1, 2);
      } else {
        // North back: trailing pincer tips visible outside front carapace
        px(ctx, 4, 13 + sc, shellD, 4, 4);
        px(ctx, 24, 13 - sc, shellD, 4, 4);
      }

      // Eyes (hidden on straight up, peeking on up_diag!)
      if (view === 'down') {
        px(ctx, 11, 11, shellD, 2, 3);
        px(ctx, 19, 11, shellD, 2, 3);
        px(ctx, 10, 9, '#18181b', 3, 3);
        px(ctx, 19, 9, '#18181b', 3, 3);
        px(ctx, 11, 9, isKing ? '#facc15' : '#ffffff', 1, 1);
        px(ctx, 20, 9, isKing ? '#facc15' : '#ffffff', 1, 1);
      } else if (view === 'down_diag') {
        px(ctx, 13, 11, shellD, 2, 3);
        px(ctx, 21, 11, shellD, 2, 3);
        px(ctx, 12, 9, '#18181b', 3, 3);
        px(ctx, 20, 9, '#18181b', 3, 3);
        px(ctx, 13, 9, isKing ? '#facc15' : '#ffffff', 1, 1);
        px(ctx, 21, 9, isKing ? '#facc15' : '#ffffff', 1, 1);
      } else if (view === 'side') {
        px(ctx, 18, 11, shellD, 2, 3);
        px(ctx, 22, 11, shellD, 2, 3);
        px(ctx, 18, 9, '#18181b', 3, 3);
        px(ctx, 22, 9, '#18181b', 2, 3);
        px(ctx, 19, 9, isKing ? '#facc15' : '#ffffff', 1, 1);
      } else if (view === 'up_diag') {
        px(ctx, 21, 11, shellD, 2, 2);
        px(ctx, 21, 10, '#18181b', 2, 2);
      }

      // Royal Golden Crown for King Pinch!
      if (isKing) {
        px(ctx, 11 + sx, 9, '#d97706', 10, 4);
        px(ctx, 11 + sx, 6, '#facc15', 2, 4);
        px(ctx, 15 + sx, 5, '#fde047', 2, 5);
        px(ctx, 19 + sx, 6, '#facc15', 2, 4);
        px(ctx, 12 + sx, 10, '#fef08a', 8, 2);
        if (!isBack) px(ctx, 15 + sx, 10, '#38bdf8', 2, 2);
      }
    }),
    outline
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
        // Side-profile armored beetle facing right
        for (const [lx, i] of [
          [7, 0],
          [13, 1],
          [19, 2]
        ] as const) {
          const dy = i % 2 === 0 ? sc : -sc;
          px(ctx, lx, 22, '#451a03', 2, 4);
          px(ctx, lx + (i === 0 ? -1 : 1), 25 + dy, '#78350f', 2, 3);
        }
        fillPixelEllipse(ctx, 13, 17, 9, 6, '#92400e');
        fillPixelEllipse(ctx, 12, 15, 7, 4, '#b45309');
        px(ctx, 9, 13, '#f59e0b', 5, 2);
        px(ctx, 10, 13, '#fde68a', 3, 1);
        px(ctx, 14, 16, '#34d399', 4, 3);
        // Head + amber eye + forward pincer horn
        px(ctx, 21, 16, '#451a03', 6, 7);
        px(ctx, 23, 18, '#facc15', 2, 2);
        px(ctx, 27, 19, '#d97706', 3, 3);
        px(ctx, 28, 17, '#f59e0b', 2, 2);
        px(ctx, 23, 13, '#d97706', 2, 3);
        return;
      }

      // Grounded 6-leg scuttle
      px(ctx, 5, 22 + sc, '#78350f', 2, 5);
      px(ctx, 8, 24 - sc, '#451a03', 2, 4);
      px(ctx, 12, 25 + sc, '#78350f', 2, 3);
      px(ctx, 25, 22 - sc, '#78350f', 2, 5);
      px(ctx, 22, 24 + sc, '#451a03', 2, 4);
      px(ctx, 18, 25 - sc, '#78350f', 2, 3);

      const isBack = view === 'up' || view === 'up_diag';
      const sx = view === 'down_diag' ? 1 : view === 'up_diag' ? -1 : 0;
      px(ctx, 8, 12, '#92400e', 16, 13);
      px(ctx, 7, 14, '#78350f', 18, 9);
      px(ctx, 10, 11, '#b45309', 12, 4);
      px(ctx, 11 + sx, 13, '#f59e0b', 5, 3);
      px(ctx, 12 + sx, 13, '#fde68a', 3, 1);
      px(ctx, 16 + sx, 12, '#451a03', 1, 12);
      px(ctx, 18, 15, '#34d399', 4, 3);

      if (!isBack) {
        const hx = view === 'down_diag' ? 12 : 10;
        px(ctx, hx, 20, '#451a03', 12, 5);
        px(ctx, hx + 2, 21, '#facc15', 2, 2);
        px(ctx, hx + 8, 21, '#facc15', 2, 2);
        px(ctx, hx - 1, 25, '#d97706', 3, 3);
        px(ctx, hx + 10, 25, '#d97706', 3, 3);
        px(ctx, hx + 1, 8, '#92400e', 2, 3);
        px(ctx, hx + 9, 8, '#92400e', 2, 3);
      } else {
        // North / NE back: curved antennae peeking above top shell, smooth rear elytra!
        px(ctx, 11 + (view === 'up_diag' ? 2 : 0), 8, '#92400e', 2, 3);
        px(ctx, 19 + (view === 'up_diag' ? 1 : 0), 8, '#92400e', 2, 3);
      }
    }),
    '#1c0a00'
  );
}

// ====================================================================================================
// 7. MOSS WISP (slime_crystal) — 5 views of hovering spirit orb!
// ====================================================================================================
function drawMossWispDirectional(view: SpriteView5, frame: MonsterWalkFrame): HTMLCanvasElement {
  const pulse = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const isBack = view === 'up' || view === 'up_diag';
  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      px(ctx, 10, 7, '#0f766e', 12, 14);
      px(ctx, 8, 9, '#0d9488', 16, 10);
      px(ctx, 11, 6, '#14b8a6', 10, 3);
      px(ctx, 11, 9, '#2dd4bf', 10, 10);
      px(ctx, 13, 10, '#99f6e4', 6, 7);
      px(ctx, 14, 11, '#ecfeff', 4, 4);
      px(ctx, 12, 5 + pulse, '#4ade80', 3, 3);
      px(ctx, 17, 4 - pulse, '#22c55e', 4, 3);
      if (view === 'down') {
        px(ctx, 12, 13, '#042f2e', 2, 3);
        px(ctx, 18, 13, '#042f2e', 2, 3);
        px(ctx, 12, 13, '#ffffff', 1, 1);
        px(ctx, 18, 13, '#ffffff', 1, 1);
      } else if (view === 'down_diag') {
        px(ctx, 14, 13, '#042f2e', 2, 3);
        px(ctx, 19, 13, '#042f2e', 2, 3);
        px(ctx, 14, 13, '#ffffff', 1, 1);
        px(ctx, 19, 13, '#ffffff', 1, 1);
      } else if (view === 'side') {
        px(ctx, 17, 13, '#042f2e', 2, 3);
        px(ctx, 21, 13, '#042f2e', 2, 3);
        px(ctx, 18, 13, '#ffffff', 1, 1);
      } else if (view === 'up_diag') {
        px(ctx, 21, 13, '#042f2e', 1, 2);
      }
      // Trailing spirit wisp tail & orbiting motes
      const tx = view === 'side' ? -2 : view === 'down_diag' || view === 'up_diag' ? -1 : 0;
      px(ctx, 12 + tx, 21, '#14b8a6', 8, 3);
      px(ctx, 14 + tx, 24, '#2dd4bf', 4, 3);
      px(ctx, 15 + tx, 27, '#5eead4', 2, 2);
      px(ctx, 5 + (isBack ? 2 : 0), 11 + pulse, '#fde047', 2, 2);
      px(ctx, 25 - (isBack ? 2 : 0), 13 - pulse, '#a7f3d0', 2, 2);
    }),
    '#042f2e'
  );
}

// ====================================================================================================
// 8. HUMANOID BIPED MONSTERS (Goblin, Goblin Melee, Skeleton, Skeleton Sword, Skeleton Archer,
//    Briar Brute, Orc Marauder, Dread Knight, Golem, Imp) — True 5-View + 4-Frame Articulated Legs!
// ====================================================================================================
interface BipedMonsterPalette {
  skin: string;
  skinHi: string;
  body: string;
  bodyHi: string;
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
    skin: '#5c9640',
    skinHi: '#78b856',
    body: '#6e492b',
    bodyHi: '#8c603b',
    belt: '#3d2716',
    buckle: '#e5b94c',
    leg: '#528739',
    boot: '#473120',
    eye: '#ff5947',
    weaponBlade: '#cdd6e0',
    weaponHilt: '#6e492b',
    ears: true,
    outline: '#172112'
  },
  goblin_melee: {
    skin: '#5c9640',
    skinHi: '#78b856',
    body: '#7c2d12',
    bodyHi: '#b45309',
    belt: '#3d2716',
    buckle: '#facc15',
    leg: '#528739',
    boot: '#473120',
    eye: '#ff5947',
    weaponBlade: '#e2e8f0',
    weaponHilt: '#78350f',
    ears: true,
    outline: '#172112'
  },
  skeleton: {
    skin: '#e8e2d5',
    skinHi: '#ffffff',
    body: '#e3ddd1',
    bodyHi: '#ffffff',
    belt: '#2d2836',
    buckle: '#9aa6b5',
    leg: '#e3ddd1',
    boot: '#bfb7a8',
    eye: '#1e1a18',
    weaponBlade: '#9aa6b5',
    weaponHilt: '#7a5a3a',
    cape: '#2d2836',
    isSkeleton: true,
    outline: '#181617'
  },
  skeleton_sword: {
    skin: '#e8e2d5',
    skinHi: '#ffffff',
    body: '#e3ddd1',
    bodyHi: '#ffffff',
    belt: '#334155',
    buckle: '#cbd5e1',
    leg: '#e3ddd1',
    boot: '#bfb7a8',
    eye: '#38bdf8',
    weaponBlade: '#cbd5e1',
    weaponHilt: '#b45309',
    cape: '#1e293b',
    isSkeleton: true,
    outline: '#181617'
  },
  skeleton_archer: {
    skin: '#e8e2d5',
    skinHi: '#ffffff',
    body: '#e3ddd1',
    bodyHi: '#ffffff',
    belt: '#3f2e21',
    buckle: '#d97706',
    leg: '#e3ddd1',
    boot: '#bfb7a8',
    eye: '#4ade80',
    weaponBlade: '#a16207',
    weaponHilt: '#fef3c7',
    cape: '#1f3326',
    isSkeleton: true,
    isArcher: true,
    outline: '#181617'
  },
  briar_brute: {
    skin: '#4d6b38',
    skinHi: '#6b8f4d',
    body: '#5c4028',
    bodyHi: '#7a5638',
    belt: '#2d1e12',
    buckle: '#a3e635',
    leg: '#4a3520',
    boot: '#2b1c10',
    eye: '#facc15',
    weaponBlade: '#78350f',
    weaponHilt: '#451a03',
    outline: '#141a0f'
  },
  orc_marauder: {
    skin: '#476e38',
    skinHi: '#5d8f49',
    body: '#993232',
    bodyHi: '#b93c3c',
    belt: '#362319',
    buckle: '#f59e0b',
    leg: '#3b2c2a',
    boot: '#261c1a',
    eye: '#ef4444',
    weaponBlade: '#cbd5e1',
    weaponHilt: '#5c3c22',
    outline: '#1a1111'
  },
  dread_knight: {
    skin: '#2e3440',
    skinHi: '#4c566a',
    body: '#2e3440',
    bodyHi: '#4c566a',
    belt: '#1c1926',
    buckle: '#c084fc',
    leg: '#3b4252',
    boot: '#1e222b',
    eye: '#d8b4fe',
    weaponBlade: '#a855f7',
    weaponHilt: '#94a3b8',
    cape: '#241830',
    horns: '#94a3b8',
    outline: '#120c1c'
  },
  golem: {
    skin: '#736c66',
    skinHi: '#968f88',
    body: '#69625d',
    bodyHi: '#8a827b',
    belt: '#57524e',
    buckle: '#ffd447',
    leg: '#57524e',
    boot: '#423e3b',
    eye: '#ffaa33',
    weaponBlade: '#7d7670',
    weaponHilt: '#5c5652',
    isGolem: true,
    outline: '#1a1715'
  },
  imp: {
    skin: '#cf3e2b',
    skinHi: '#eb5b3f',
    body: '#c73a28',
    bodyHi: '#ff982b',
    belt: '#8c281f',
    buckle: '#ffea70',
    leg: '#b83525',
    boot: '#2e1612',
    eye: '#ffe45e',
    weaponBlade: '#ff982b',
    weaponHilt: '#5c1a14',
    horns: '#381915',
    wings: '#5c1a14',
    outline: '#1f0c09'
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

  return applyPixelOutline(
    makeCanvas(32, 32, (ctx) => {
      // Optional wings (imp) or cape behind body on front/side views
      if (pal.wings && !isBack) {
        const flap = frame === 0 || frame === 2 ? -1 : 1;
        if (isSide) {
          px(ctx, 4, 10 + flap, pal.wings, 9, 9);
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
        px(ctx, bX, 22, pal.leg, legW, 5);
        px(ctx, bX - 1, 27, pal.boot, legW + 1, 3);
        px(ctx, fX, 22, pal.leg, legW, 5);
        px(ctx, fX, 27, pal.boot, legW + 1, 3);
      } else if (isFrontDiag || isBackDiag) {
        const lX = stepL ? 10 : stepR ? 13 : 11;
        const rX = stepL ? 18 : stepR ? 16 : 17;
        const lY = stepL ? 27 : stepR ? 26 : 27;
        const rY = stepR ? 27 : stepL ? 26 : 27;
        px(ctx, lX, 22, pal.leg, legW, 5);
        px(ctx, lX, lY, pal.boot, legW + 1, 3);
        px(ctx, rX, 22, pal.leg, legW, 5);
        px(ctx, rX, rY, pal.boot, legW + 1, 3);
      } else {
        const lLift = stepL ? -2 : 0;
        const rLift = stepR ? -2 : 0;
        const lx = pal.isGolem ? 9 : 11;
        const rx = pal.isGolem ? 18 : 18;
        px(ctx, lx, 22 + lLift, pal.leg, legW, 5);
        px(ctx, lx - 1, 27 + lLift, pal.boot, legW + 1, 3);
        px(ctx, rx, 22 + rLift, pal.leg, legW, 5);
        px(ctx, rx, 27 + rLift, pal.boot, legW + 1, 3);
      }

      // === 2. TORSO ===
      const tx = pal.isGolem ? 7 : isSide ? 11 : 10;
      const tw = pal.isGolem ? 18 : isSide ? 10 : 12;
      if (pal.isSkeleton) {
        px(ctx, 15, 13 + dip, pal.body, 2, 9);
        for (const ry of [14, 17, 20]) {
          px(ctx, isSide ? 12 : 11, ry + dip, pal.body, isSide ? 8 : 10, 2);
          px(ctx, isSide ? 13 : 12, ry + dip, pal.bodyHi, isSide ? 5 : 6, 1);
        }
      } else {
        px(ctx, tx, 14 + dip, pal.body, tw, 9);
        px(ctx, tx + 1, 14 + dip, pal.bodyHi, Math.max(4, tw - 4), 5);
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
        px(ctx, 25, 14 + dip - armSw, pal.bodyHi, 4, 11);
      } else {
        if (!isSide) {
          px(ctx, 7, 15 + dip + (stepL ? 1 : 0), pal.skin, 3, 6);
        }
        const wepX = isSide ? 21 + armSw : isBack ? 22 : 22;
        px(ctx, wepX, 15 + dip - (stepL ? 1 : 0), pal.skin, 3, 5);
        if (pal.isArcher) {
          px(ctx, wepX + 2, 10 + dip, pal.weaponBlade, 2, 12);
          px(ctx, wepX + 4, 12 + dip, pal.weaponHilt, 1, 8);
        } else if (!pal.wings) {
          px(ctx, wepX + 3, 9 + dip, pal.weaponBlade, 2, 10);
          px(ctx, wepX + 3, 9 + dip, '#ffffff', 1, 7);
          px(ctx, wepX + 2, 18 + dip, pal.weaponHilt, 4, 2);
        }
      }

      // === 4. HEAD (Distinct 5-view face/ears/horns/skull!) ===
      if (pal.ears) {
        if (isSide) {
          px(ctx, 8, 8 + dip, pal.skin, 4, 3);
        } else {
          px(ctx, 5, 8 + dip, pal.skin, 5, 3);
          px(ctx, 22, 8 + dip, pal.skin, 5, 3);
        }
      }
      if (pal.horns) {
        px(ctx, 9, 2 + dip, pal.horns, 3, 5);
        px(ctx, 20, 2 + dip, pal.horns, 3, 5);
      }
      if (pal.isGolem) {
        px(ctx, 10, 4 + dip, pal.skin, 12, 8);
        px(ctx, 11, 4 + dip, pal.skinHi, 8, 2);
      } else {
        fillPixelEllipse(ctx, 16, 9 + dip, 6, 5, pal.skin);
        fillPixelEllipse(ctx, 15, 8 + dip, 4, 3, pal.skinHi);
      }

      if (view === 'down') {
        px(ctx, 12, 9 + dip, pal.eye, 2, 2);
        px(ctx, 18, 9 + dip, pal.eye, 2, 2);
      } else if (view === 'down_diag') {
        px(ctx, 14, 9 + dip, pal.eye, 2, 2);
        px(ctx, 19, 9 + dip, pal.eye, 2, 2);
      } else if (view === 'side') {
        px(ctx, 18, 9 + dip, pal.eye, 2, 2);
      } else if (view === 'up_diag') {
        // 3/4 Back: tiny side-glint edge on right, rear skull/helm fills left!
        px(ctx, 21, 9 + dip, pal.eye, 1, 2);
      }

      // Back cape & wings layered cleanly OVER back torso on North & NE/NW!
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
  lruSet(monsterDirFlashCache, cacheKey, flash, MAX_MONSTER_DIR_CACHE);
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
