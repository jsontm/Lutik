/**
 * Sharp-Bilinear Pixel-Art Scaling Helpers
 *
 * Eliminates non-integer nearest-neighbor pixel crawl ("shaky" shimmer) and harsh
 * stair-stepped aliasing ("sharp" edges) while keeping pixel-art texel interiors crisp
 * and vibrant across desktop (1x/2x) and Retina mobile (2x/3x) displays.
 *
 * How it works:
 * 1. Native pixel art (32px tiles/props/buildings, 48px characters) is integer-upscaled
 *    (2x or 3x) with nearest-neighbor into a crisp staging canvas so every art pixel has
 *    a razor-clean solid interior.
 * 2. That integer-prescaled canvas is then blitted onto the smoothly scrolling viewport
 *    with high-quality bilinear filtering (`imageSmoothingEnabled = true`), anti-aliasing
 *    ONLY the sub-pixel boundaries between texels and allowing smooth fractional camera
 *    scrolling with zero shimmer or pixel boiling.
 */

export interface StageCropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  preScale: number;
}

export interface StageCropResult extends StageCropRect {
  reused: boolean;
}

const MAX_SHARP_SPRITE_PIXELS = 262_144; // 512x512 cap so full-zone caches never enter the sprite WeakMap

/**
 * Picks the optimal integer nearest-neighbor pre-scale factor (2x or 3x) for the
 * viewport terrain staging buffer given CSS terrainScale (`ts / 32`) and canvas DPR.
 */
export function computeTerrainPreScale(terrainScale: number, dpr: number): number {
  const safeScale = Number.isFinite(terrainScale) && terrainScale > 0 ? terrainScale : 1;
  const safeDpr = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
  const physScale = safeScale * safeDpr;
  return Math.max(2, Math.min(3, Math.ceil(physScale)));
}

/**
 * Computes a padded integer source rectangle in `terrainCacheCanvas` space for the
 * viewport sharp-bilinear staging buffer. Reuses the existing staged rect whenever
 * the visible viewport still sits comfortably inside it (~90%+ of walking frames),
 * avoiding both per-frame staging copies and per-frame crop-origin shimmer.
 */
export function computePaddedStageCrop(params: {
  worldLeft: number;
  worldTop: number;
  viewW: number;
  viewH: number;
  originX: number;
  originY: number;
  terrainScale: number;
  cacheW: number;
  cacheH: number;
  preScale: number;
  prev: StageCropRect | null;
  padSrc?: number;
}): StageCropResult | null {
  const {
    worldLeft,
    worldTop,
    viewW,
    viewH,
    originX,
    originY,
    terrainScale,
    cacheW,
    cacheH,
    preScale,
    prev
  } = params;
  const padSrc = Math.max(4, params.padSrc ?? 16);

  if (cacheW <= 0 || cacheH <= 0 || terrainScale <= 0 || viewW <= 0 || viewH <= 0) {
    return null;
  }

  const visSx = Math.max(0, Math.floor((worldLeft - originX) / terrainScale) - 2);
  const visSy = Math.max(0, Math.floor((worldTop - originY) / terrainScale) - 2);
  const visSx2 = Math.min(cacheW, Math.ceil((worldLeft + viewW - originX) / terrainScale) + 2);
  const visSy2 = Math.min(cacheH, Math.ceil((worldTop + viewH - originY) / terrainScale) + 2);

  if (visSx2 <= visSx || visSy2 <= visSy) {
    return null;
  }

  if (
    prev &&
    prev.preScale === preScale &&
    prev.sx <= visSx &&
    prev.sy <= visSy &&
    prev.sx + prev.sw >= visSx2 &&
    prev.sy + prev.sh >= visSy2
  ) {
    return { ...prev, reused: true };
  }

  const sx = Math.max(0, visSx - padSrc);
  const sy = Math.max(0, visSy - padSrc);
  const sx2 = Math.min(cacheW, visSx2 + padSrc);
  const sy2 = Math.min(cacheH, visSy2 + padSrc);
  const sw = sx2 - sx;
  const sh = sy2 - sy;
  if (sw <= 0 || sh <= 0) return null;

  return { sx, sy, sw, sh, preScale, reused: false };
}

/**
 * Enables high-quality bilinear filtering on a 2D canvas context so integer-prescaled
 * pixel-art sprites and terrain glide smoothly at any fractional camera position or zoom.
 */
export function enableSharpSmoothing(ctx: CanvasRenderingContext2D): void {
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) {
    ctx.imageSmoothingQuality = 'high';
  }
}

/**
 * Returns a lazily cached exact 2x nearest-neighbor integer-upscaled copy of a sprite
 * canvas (stored in a WeakMap so evicted sprites are automatically garbage collected).
 * Drawing the 2x copy with `enableSharpSmoothing(ctx)` yields sharp-bilinear pixel art
 * with crisp texel interiors and silky-smooth, shimmer-free edges.
 */
export function getSharp2xSprite(
  src: HTMLCanvasElement,
  cache: WeakMap<HTMLCanvasElement, HTMLCanvasElement>
): HTMLCanvasElement {
  const w = src.width;
  const h = src.height;
  if (w <= 0 || h <= 0 || w * h > MAX_SHARP_SPRITE_PIXELS) {
    return src;
  }
  const existing = cache.get(src);
  if (existing && existing.width === w * 2 && existing.height === h * 2) {
    return existing;
  }
  if (typeof document === 'undefined') {
    return src;
  }
  const up = document.createElement('canvas');
  up.width = w * 2;
  up.height = h * 2;
  const uctx = up.getContext('2d');
  if (!uctx) return src;
  uctx.imageSmoothingEnabled = false;
  uctx.drawImage(src, 0, 0, w * 2, h * 2);
  cache.set(src, up);
  return up;
}
