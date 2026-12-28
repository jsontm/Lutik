import { afterEach, describe, expect, it } from 'vitest';
import { renderNpcSprite48, type NpcPose, type NpcSpriteRole } from '../sprites';

const ALL_NPC_ROLES: NpcSpriteRole[] = [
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
  'librarian',
  'sea_captain'
];

const ALL_NPC_POSES: NpcPose[] = ['idle0', 'idle1', 'blink', 'work0', 'work1', 'walkL', 'walkR'];

interface PixelCanvas {
  width: number;
  height: number;
  _rgba: Uint8ClampedArray;
  getContext: () => PixelCtx;
}

interface PixelCtx {
  fillStyle: string;
  globalCompositeOperation: string;
  imageSmoothingEnabled: boolean;
  fillRect: (x: number, y: number, w: number, h: number) => void;
  clearRect: (x: number, y: number, w: number, h: number) => void;
  drawImage: (src: PixelCanvas, dx?: number, dy?: number) => void;
  getImageData: (x: number, y: number, w: number, h: number) => { data: Uint8ClampedArray; width: number; height: number };
  putImageData: (img: { data: Uint8ClampedArray }, dx: number, dy: number) => void;
  save: () => void;
  restore: () => void;
}

function parseColor(color: string): [number, number, number, number] {
  const hex = color.trim();
  if (hex.startsWith('#')) {
    const clean = hex.slice(1);
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
        255
      ];
    }
  }
  return [200, 200, 200, 255];
}

function createPixelCanvas(): PixelCanvas {
  let w = 48;
  let h = 48;
  let rgba = new Uint8ClampedArray(w * h * 4);
  const ensureSize = () => {
    if (rgba.length !== w * h * 4) {
      rgba = new Uint8ClampedArray(w * h * 4);
    }
  };
  const canvas: PixelCanvas = {
    get width() {
      return w;
    },
    set width(v: number) {
      w = v;
      ensureSize();
    },
    get height() {
      return h;
    },
    set height(v: number) {
      h = v;
      ensureSize();
    },
    get _rgba() {
      return rgba;
    },
    getContext: () => ctx
  };

  const ctx: PixelCtx = {
    fillStyle: '#000000',
    globalCompositeOperation: 'source-over',
    imageSmoothingEnabled: false,
    fillRect(rx, ry, rw, rh) {
      ensureSize();
      const [r, g, b, a] = parseColor(this.fillStyle);
      const x0 = Math.max(0, Math.floor(rx));
      const y0 = Math.max(0, Math.floor(ry));
      const x1 = Math.min(w, Math.floor(rx + rw));
      const y1 = Math.min(h, Math.floor(ry + rh));
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          const i = (py * w + px) * 4;
          rgba[i] = r;
          rgba[i + 1] = g;
          rgba[i + 2] = b;
          rgba[i + 3] = a;
        }
      }
    },
    clearRect(rx, ry, rw, rh) {
      ensureSize();
      const x0 = Math.max(0, Math.floor(rx));
      const y0 = Math.max(0, Math.floor(ry));
      const x1 = Math.min(w, Math.floor(rx + rw));
      const y1 = Math.min(h, Math.floor(ry + rh));
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          const i = (py * w + px) * 4;
          rgba[i + 3] = 0;
        }
      }
    },
    drawImage(src, dx = 0, dy = 0) {
      ensureSize();
      const sData = src._rgba;
      for (let sy = 0; sy < src.height; sy++) {
        const ty = Math.round(dy + sy);
        if (ty < 0 || ty >= h) continue;
        for (let sx = 0; sx < src.width; sx++) {
          const tx = Math.round(dx + sx);
          if (tx < 0 || tx >= w) continue;
          const si = (sy * src.width + sx) * 4;
          if (sData[si + 3] === 0) continue;
          const ti = (ty * w + tx) * 4;
          rgba[ti] = sData[si];
          rgba[ti + 1] = sData[si + 1];
          rgba[ti + 2] = sData[si + 2];
          rgba[ti + 3] = sData[si + 3];
        }
      }
    },
    getImageData(rx, ry, rw, rh) {
      ensureSize();
      const out = new Uint8ClampedArray(rw * rh * 4);
      for (let py = 0; py < rh; py++) {
        const sy = ry + py;
        if (sy < 0 || sy >= h) continue;
        for (let px = 0; px < rw; px++) {
          const sx = rx + px;
          if (sx < 0 || sx >= w) continue;
          const si = (sy * w + sx) * 4;
          const di = (py * rw + px) * 4;
          out[di] = rgba[si];
          out[di + 1] = rgba[si + 1];
          out[di + 2] = rgba[si + 2];
          out[di + 3] = rgba[si + 3];
        }
      }
      return { data: out, width: rw, height: rh };
    },
    putImageData(img, dx, dy) {
      ensureSize();
      for (let py = 0; py < h; py++) {
        const ty = dy + py;
        if (ty < 0 || ty >= h) continue;
        for (let px = 0; px < w; px++) {
          const tx = dx + px;
          if (tx < 0 || tx >= w) continue;
          const si = (py * w + px) * 4;
          const ti = (ty * w + tx) * 4;
          rgba[ti] = img.data[si];
          rgba[ti + 1] = img.data[si + 1];
          rgba[ti + 2] = img.data[si + 2];
          rgba[ti + 3] = img.data[si + 3];
        }
      }
    },
    save() {
      // noop
    },
    restore() {
      // noop
    }
  };
  return canvas;
}

function countOpaquePixelsInRect(canvas: PixelCanvas, x0: number, y0: number, x1: number, y1: number): number {
  let count = 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (canvas._rgba[(y * canvas.width + x) * 4 + 3] > 0) count++;
    }
  }
  return count;
}

afterEach(() => {
  delete (globalThis as { document?: unknown }).document;
});

describe('Living 48x48 NPC weapon & tool holds', () => {
  it('renders all 19 NPC roles across all 7 poses cleanly inside 48x48 bounds without clipping', () => {
    (globalThis as { document?: unknown }).document = {
      createElement: () => createPixelCanvas()
    };

    for (const role of ALL_NPC_ROLES) {
      for (const pose of ALL_NPC_POSES) {
        const sprite = renderNpcSprite48(role, pose) as unknown as PixelCanvas;
        expect(sprite.width).toBe(48);
        expect(sprite.height).toBe(48);
        const totalPixels = countOpaquePixelsInRect(sprite, 0, 0, 47, 47);
        expect(totalPixels).toBeGreaterThan(250);
        // Bottom row (y = 47) should stay clear so grounded boots & weapons never clip off the bottom edge
        expect(countOpaquePixelsInRect(sprite, 0, 47, 47, 47)).toBe(0);
      }
    }
  });

  it('has Captain Garrick / Knight Master hold his broadsword naturally down-outward at hip rather than a floating vertical blade', () => {
    (globalThis as { document?: unknown }).document = {
      createElement: () => createPixelCanvas()
    };

    const knightIdle = renderNpcSprite48('instructor_knight', 'idle0') as unknown as PixelCanvas;
    // Previously a giant vertical flagpole blade occupied x=35..39, y=7..19 beside his head — must be gone!
    expect(countOpaquePixelsInRect(knightIdle, 35, 7, 42, 18)).toBe(0);
    // Natural angled sword blade now extends cleanly down-outward from hip toward boot level (x=33..41, y=30..43)
    expect(countOpaquePixelsInRect(knightIdle, 33, 30, 42, 43)).toBeGreaterThan(25);
  });

  it('straps Slayer Master Vex greatsword cleanly across his back instead of floating beside his hand', () => {
    (globalThis as { document?: unknown }).document = {
      createElement: () => createPixelCanvas()
    };

    const slayerIdle = renderNpcSprite48('slayer', 'idle0') as unknown as PixelCanvas;
    // Back-sheathed hilt & crossguard peek cleanly above his right shoulder
    expect(countOpaquePixelsInRect(slayerIdle, 31, 9, 36, 17)).toBeGreaterThan(10);
    // Scabbard chape peeks past his left hip
    expect(countOpaquePixelsInRect(slayerIdle, 11, 34, 16, 40)).toBeGreaterThan(6);
    // No awkward vertical blade floating out to the far right of his torso
    expect(countOpaquePixelsInRect(slayerIdle, 37, 18, 43, 32)).toBe(0);
  });
});
