import { describe, expect, it } from 'vitest';
import { INTERIOR_BLUEPRINTS, LAIR_BLUEPRINTS, OVERWORLD_BLUEPRINTS, ZONE_METADATA } from '@lutik/shared';
import { computeSpatialMix } from '../audio';
import { DEFAULT_KEYBINDS, KEYBIND_LABELS } from '../ui/modalShared';

describe('Wave 3 Client Polish — Zone Metadata, Keybinds & Spatial SFX', () => {
  it('keeps lightweight ZONE_METADATA strictly synchronized with OVERWORLD_BLUEPRINTS, INTERIOR_BLUEPRINTS, and LAIR_BLUEPRINTS', () => {
    const expectedIds = new Set([
      ...Object.keys(OVERWORLD_BLUEPRINTS),
      ...Object.keys(INTERIOR_BLUEPRINTS),
      ...Object.keys(LAIR_BLUEPRINTS)
    ]);
    const metaIds = new Set(Object.keys(ZONE_METADATA));
    expect(metaIds).toEqual(expectedIds);

    for (const [id, bp] of Object.entries(OVERWORLD_BLUEPRINTS)) {
      const meta = ZONE_METADATA[id];
      expect(meta).toBeDefined();
      expect(meta.name).toBe(bp.map.name);
      expect(meta.isSafeZone).toBe(bp.map.isSafeZone);
      expect(meta.isInterior).toBe(false);
    }

    for (const [id, bp] of [...Object.entries(INTERIOR_BLUEPRINTS), ...Object.entries(LAIR_BLUEPRINTS)]) {
      const meta = ZONE_METADATA[id];
      expect(meta).toBeDefined();
      expect(meta.name).toBe(bp.map.name);
      expect(meta.isInterior).toBe(true);
      expect(meta.npcs.map((n) => n.name)).toEqual(bp.map.npcs.map((n) => n.name));
    }
  });

  it('defines unique default keys for all 14 customizable keyboard shortcuts including M/K/B/P', () => {
    expect(KEYBIND_LABELS.length).toBe(14);
    expect(DEFAULT_KEYBINDS.world_map).toBe('m');
    expect(DEFAULT_KEYBINDS.skills).toBe('k');
    expect(DEFAULT_KEYBINDS.abilities).toBe('b');
    expect(DEFAULT_KEYBINDS.pets).toBe('p');

    const keys = KEYBIND_LABELS.map((entry) => DEFAULT_KEYBINDS[entry.id]);
    expect(new Set(keys).size).toBe(KEYBIND_LABELS.length);
  });

  it('computes accurate stereo pan and distance attenuation for spatialized SFX', () => {
    const center = computeSpatialMix({ worldX: 10, worldY: 10, listenerX: 10, listenerY: 10 });
    expect(center.pan).toBe(0);
    expect(center.atten).toBe(1);

    const right = computeSpatialMix({ worldX: 15, worldY: 10, listenerX: 10, listenerY: 10 });
    expect(right.pan).toBeCloseTo(0.5, 2);
    expect(right.atten).toBeLessThan(1);
    expect(right.atten).toBeGreaterThan(0.5);

    const farLeft = computeSpatialMix({ worldX: -20, worldY: 10, listenerX: 10, listenerY: 10 });
    expect(farLeft.pan).toBe(-0.85);
    expect(farLeft.atten).toBe(0.16);
  });
});
