import { describe, expect, it } from 'vitest';
import { computePaddedStageCrop, computeTerrainPreScale } from '../sharpPixel';

describe('sharpPixel sharp-bilinear terrain staging helpers', () => {
  it('chooses 2x pre-scale on 1x desktop and 3x pre-scale on 2x Retina displays', () => {
    // Desktop 1x: 44/32=1.375, 54/32=1.6875, 60/32=1.875 -> 2x crisp integer pre-scale
    expect(computeTerrainPreScale(44 / 32, 1)).toBe(2);
    expect(computeTerrainPreScale(54 / 32, 1)).toBe(2);
    expect(computeTerrainPreScale(60 / 32, 1)).toBe(2);

    // iPhone / MacBook Retina 2x: physScale = 2.75..3.75 -> capped cleanly at 3x
    expect(computeTerrainPreScale(44 / 32, 2)).toBe(3);
    expect(computeTerrainPreScale(54 / 32, 2)).toBe(3);
    expect(computeTerrainPreScale(60 / 32, 2)).toBe(3);
  });

  it('reuses the padded viewport terrain stage rect across smooth walking frames until crossing pad boundary', () => {
    const terrainScale = 44 / 32; // iPhone landscape non-integer ratio
    const common = {
      viewW: 844,
      viewH: 390,
      originX: -48 * terrainScale,
      originY: -40 * terrainScale,
      terrainScale,
      cacheW: 1800,
      cacheH: 1300,
      preScale: 3,
      padSrc: 16
    };

    const initial = computePaddedStageCrop({
      ...common,
      worldLeft: 320,
      worldTop: 220,
      prev: null
    });
    expect(initial).not.toBeNull();
    expect(initial!.reused).toBe(false);

    // Smooth walking 15 frames (~1.3 CSS px/frame = ~19.5 CSS px = ~14.2 src px < 16px pad)
    let reusedCount = 0;
    let prev = initial;
    for (let step = 1; step <= 14; step++) {
      const next = computePaddedStageCrop({
        ...common,
        worldLeft: 320 + step * 1.3,
        worldTop: 220 + step * 0.4,
        prev
      });
      expect(next).not.toBeNull();
      if (next!.reused) reusedCount++;
      prev = next;
    }
    expect(reusedCount).toBe(14);

    // Moving 30 CSS px (~21.8 src px > 16px pad) triggers one clean re-stage
    const restaged = computePaddedStageCrop({
      ...common,
      worldLeft: 320 + 30,
      worldTop: 220,
      prev
    });
    expect(restaged).not.toBeNull();
    expect(restaged!.reused).toBe(false);
    expect(restaged!.sx).toBeGreaterThan(initial!.sx);
  });
});
