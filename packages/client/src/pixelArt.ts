export type Palette = Record<string, string>;

export function makeCanvas(
  w: number,
  h: number,
  draw?: (ctx: CanvasRenderingContext2D) => void
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  if (draw) draw(ctx);
  return canvas;
}

export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  w = 1,
  h = 1
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

export function hash2d(x: number, y: number, seed = 0): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return (n ^ (n >>> 16)) >>> 0;
}

export function hashFloat(x: number, y: number, seed = 0): number {
  return (hash2d(x, y, seed) % 10000) / 10000;
}

/**
 * Draws a razor-sharp pixel-art ellipse (no Canvas2D anti-aliasing blur).
 */
export function fillPixelEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string
): void {
  ctx.fillStyle = color;
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const rx2 = rx * rx;
  const ry2 = ry * ry;
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    const dy2 = (dy * dy) / ry2;
    if (dy2 > 1) continue;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      if ((dx * dx) / rx2 + dy2 <= 1) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

export function bakeSprite(rows: string[], palette: Palette): HTMLCanvasElement {
  const h = rows.length;
  const w = rows[0].length;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

/**
 * Adds a crisp 1px 4-connected dark pixel-art outline around opaque pixels in place.
 * Keeps classic 16-bit RPG sprites and props super legible against lush grass & soil.
 */
export function applyPixelOutline(
  canvas: HTMLCanvasElement,
  outlineColor = '#1c140f',
  skipBottomRow = false
): HTMLCanvasElement {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof ctx.getImageData !== 'function') return canvas;
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  const isOpaque = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    return data[(y * w + x) * 4 + 3] > 20;
  };

  const toOutline: Array<[number, number]> = [];
  for (let y = 0; y < h; y++) {
    if (skipBottomRow && y === h - 1) continue;
    for (let x = 0; x < w; x++) {
      if (isOpaque(x, y)) continue;
      if (
        isOpaque(x - 1, y) ||
        isOpaque(x + 1, y) ||
        isOpaque(x, y - 1) ||
        isOpaque(x, y + 1)
      ) {
        toOutline.push([x, y]);
      }
    }
  }

  ctx.fillStyle = outlineColor;
  for (const [x, y] of toOutline) {
    ctx.fillRect(x, y, 1, 1);
  }
  return canvas;
}
