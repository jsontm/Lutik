import { describe, expect, it } from 'vitest';
import { TUTORIAL_GROVE_BLUEPRINT, type TileType } from '@lutik/shared';
import { buildOrganicTerrainImageData, isArchitecturalOverlayTile } from '../organicTerrain';

function makeStubContext(): CanvasRenderingContext2D {
  return {
    createImageData: (w: number, h: number) => ({
      width: w,
      height: h,
      data: new Uint8ClampedArray(w * h * 4)
    })
  } as unknown as CanvasRenderingContext2D;
}

describe('Continuous Sub-Tile 16-Bit Organic Terrain Baker', () => {
  it('cuts transparent curved water windows, paints turquoise shallows & seafoam, and meanders straight biome seams organically', () => {
    const w = 10;
    const h = 8;
    // Leftmost 3 columns water, next 3 columns sand, rightmost 4 columns grass
    const grid: TileType[][] = Array.from({ length: h }, () =>
      Array.from({ length: w }, (_, x): TileType => (x < 3 ? 'water' : x < 6 ? 'sand' : 'grass'))
    );

    const ctx = makeStubContext();
    const img = buildOrganicTerrainImageData(ctx, {
      width: w,
      height: h,
      isValenhold: false,
      isCaldera: false,
      effectiveGroundAt: (gx, gy) => (gy < 0 || gy >= h || gx < 0 || gx >= w ? null : grid[gy][gx])
    });

    expect(img.width).toBe(w * 32);
    expect(img.height).toBe(h * 32);

    const alphaAt = (px: number, py: number) => img.data[(py * img.width + px) * 4 + 3];
    const rgbAt = (px: number, py: number) => {
      const idx = (py * img.width + px) * 4;
      return [img.data[idx], img.data[idx + 1], img.data[idx + 2]] as const;
    };

    // Deep water interior (tile x=1, y=4) must be fully transparent so animated water underlay shines through
    expect(alphaAt(48, 144)).toBe(0);

    // Along the water-to-sand shoreline (around px=80..112), must have translucent shallow turquoise & opaque land
    let translucentCount = 0;
    let opaqueShoreCount = 0;
    const coastXs = new Set<number>();
    for (let py = 32; py < (h - 1) * 32; py += 4) {
      let firstOpaque = -1;
      for (let px = 72; px < 120; px++) {
        const a = alphaAt(px, py);
        if (a > 0 && a < 255) translucentCount++;
        if (a === 255) {
          opaqueShoreCount++;
          if (firstOpaque === -1) firstOpaque = px;
        }
      }
      if (firstOpaque !== -1) coastXs.add(firstOpaque);
    }
    expect(translucentCount).toBeGreaterThan(20);
    expect(opaqueShoreCount).toBeGreaterThan(100);
    // Domain-warped coastline must genuinely curve across rows instead of staying on a single vertical column!
    expect(coastXs.size).toBeGreaterThanOrEqual(4);

    // Along the sand-to-grass border (around px=176..210), verify green-vs-sand boundary meanders organically
    const grassStartXs = new Set<number>();
    for (let py = 32; py < (h - 1) * 32; py += 4) {
      for (let px = 172; px < 216; px++) {
        const [r, g] = rgbAt(px, py);
        if (g > r) {
          grassStartXs.add(px);
          break;
        }
      }
    }
    expect(grassStartXs.size).toBeGreaterThanOrEqual(5);
  });

  it('renders fine-scale multi-tone medieval flagstones and distinguishes architectural overlay tiles', () => {
    const w = 6;
    const h = 6;
    const grid: TileType[][] = Array.from({ length: h }, (_, y) =>
      Array.from({ length: w }, (_, x): TileType => (x >= 2 && x <= 4 && y >= 2 && y <= 4 ? 'stone' : 'grass'))
    );

    const ctx = makeStubContext();
    const img = buildOrganicTerrainImageData(ctx, {
      width: w,
      height: h,
      isValenhold: true,
      isCaldera: false,
      effectiveGroundAt: (gx, gy) => (gy < 0 || gy >= h || gx < 0 || gx >= w ? null : grid[gy][gx])
    });

    // Center stone courtyard (tile x=3, y=3 -> px 96..128, py 96..128) should contain multiple distinct masonry & bevel tones
    const distinctColors = new Set<string>();
    for (let py = 96; py < 128; py++) {
      for (let px = 96; px < 128; px++) {
        const idx = (py * img.width + px) * 4;
        expect(img.data[idx + 3]).toBe(255);
        distinctColors.add(`${img.data[idx]},${img.data[idx + 1]},${img.data[idx + 2]}`);
      }
    }
    expect(distinctColors.size).toBeGreaterThanOrEqual(6);

    // Architectural overlays vs organic terrain classification
    expect(isArchitecturalOverlayTile('bridge')).toBe(true);
    expect(isArchitecturalOverlayTile('cliff')).toBe(true);
    expect(isArchitecturalOverlayTile('wall')).toBe(true);
    expect(isArchitecturalOverlayTile('floor_crypt')).toBe(true);
    expect(isArchitecturalOverlayTile('floor_sanctum')).toBe(true);
    expect(isArchitecturalOverlayTile('lava_crack')).toBe(true);
    expect(isArchitecturalOverlayTile('grass')).toBe(false);
    expect(isArchitecturalOverlayTile('sand')).toBe(false);
    expect(isArchitecturalOverlayTile('path')).toBe(false);
    expect(isArchitecturalOverlayTile('stone')).toBe(false);
    expect(isArchitecturalOverlayTile('water')).toBe(false);
  });

  it('keeps Starfall Grove waterfall plunge tiles 100% open water underneath all 3 cascades without wetting north grass', () => {
    const { width, height, tiles } = TUTORIAL_GROVE_BLUEPRINT.map;
    // Starfall Grove waterfall cliffs sit centered over the wide pond heart with flanking water on both sides
    for (const cx of [9, 10, 11]) {
      expect(tiles[24][cx]).toBe('cliff');
      expect(tiles[25][cx]).toBe('water');
      expect(tiles[26][cx]).toBe('water');
    }
    expect(tiles[25][8]).toBe('water');
    expect(tiles[25][12]).toBe('water');

    const ctx = makeStubContext();
    const img = buildOrganicTerrainImageData(ctx, {
      width,
      height,
      isValenhold: false,
      isCaldera: false,
      stoneStyle: 'quarry',
      effectiveGroundAt: (gx, gy) => (gy < 0 || gy >= height || gx < 0 || gx >= width ? null : tiles[gy][gx])
    });

    const alphaAt = (px: number, py: number) => img.data[(py * img.width + px) * 4 + 3];

    // Across the full stream & splash footprint (lx 4..27, ly 0..20) of all 3 waterfall plunge tiles,
    // zero opaque land/grass/dirt pixels (alpha === 255) may protrude beneath the falling water!
    for (const cx of [9, 10, 11]) {
      let opaqueLandPixels = 0;
      for (let ly = 0; ly <= 20; ly++) {
        for (let lx = 4; lx <= 27; lx++) {
          if (alphaAt(cx * 32 + lx, 25 * 32 + ly) === 255) {
            opaqueLandPixels++;
          }
        }
      }
      expect(opaqueLandPixels).toBe(0);
    }

    // Dry grass immediately north of the waterfall cliffs (row 23) must remain 100% opaque dry meadow grass!
    for (const cx of [9, 10, 11]) {
      for (let ly = 0; ly < 32; ly += 4) {
        for (let lx = 0; lx < 32; lx += 4) {
          expect(alphaAt(cx * 32 + lx, 23 * 32 + ly)).toBe(255);
        }
      }
    }
  });
});

