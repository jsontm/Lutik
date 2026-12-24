import { describe, expect, it } from 'vitest';
import { INTERIOR_BLUEPRINTS, OVERWORLD_BLUEPRINTS, TUTORIAL_HARBOR_BLUEPRINT } from '@lutik/shared';
import {
  buildInteractiveGrassSpots,
  buildWaterDepthGrid,
  HdAtmosphereEngine,
  resolveHdLightingProfile
} from '../hdAtmosphere';
import { resolveHdTerrainKey } from '../hdArtPack';

describe('HD-2D Retro Graphics Pass — Lighting, Water Depth & Living World', () => {
  it('maps every core overworld, coastal, alpine, and dungeon tile to a seamless HD macro-tile texture', () => {
    expect(resolveHdTerrainKey('grass')).toBe('grass');
    expect(resolveHdTerrainKey('tree')).toBe('grass');
    expect(resolveHdTerrainKey('path')).toBe('dirt');
    expect(resolveHdTerrainKey('stone')).toBe('stone');
    expect(resolveHdTerrainKey('fountain')).toBe('stone');
    expect(resolveHdTerrainKey('sand')).toBe('sand');
    expect(resolveHdTerrainKey('snow')).toBe('snow');
    expect(resolveHdTerrainKey('floor_crypt')).toBe('dungeon');
    expect(resolveHdTerrainKey('bridge')).toBe('wood_bridge');
    expect(resolveHdTerrainKey('cliff')).toBe('cliff');
    expect(resolveHdTerrainKey('water')).toBe('water');
  });

  it('resolves distinct lighting profiles across morning, golden, day, night, interiors, dungeons, and caldera', () => {
    const morning = resolveHdLightingProfile('valenhold', false, 'morning');
    const day = resolveHdLightingProfile('valenhold', false, 'day');
    const golden = resolveHdLightingProfile('valenhold', false, 'golden');
    const night = resolveHdLightingProfile('valenhold', false, 'night');
    const interior = resolveHdLightingProfile('valenhold_forge', true, 'day');
    const caldera = resolveHdLightingProfile('obsidian_caldera', false, 'day');
    const dungeon = resolveHdLightingProfile('sunken_catacombs', false, 'day');

    expect(morning.resolvedMood).toBe('morning');
    expect(morning.sunbeamAlpha).toBeGreaterThan(0.1);
    expect(morning.cloudShadowAlpha).toBeGreaterThan(0);

    expect(day.resolvedMood).toBe('day');
    expect(day.lightmapStrength).toBeLessThan(morning.lightmapStrength);

    expect(golden.resolvedMood).toBe('golden');
    expect(golden.shadowDx).toBeGreaterThan(morning.shadowDx);
    expect(golden.lightmapStrength).toBeGreaterThan(morning.lightmapStrength);
    expect(golden.ambientR - golden.ambientB).toBeGreaterThan(90);
    expect(golden.fireflyWeight).toBeGreaterThan(morning.fireflyWeight);

    expect(night.resolvedMood).toBe('night');
    expect(night.lightmapStrength).toBeGreaterThan(0.8);
    expect(night.cloudShadowAlpha).toBe(0);
    expect(night.pointLightScale).toBeGreaterThan(1);

    expect(interior.cloudShadowAlpha).toBe(0);
    expect(interior.lightmapStrength).toBeGreaterThan(0.5);

    expect(caldera.ambientR).toBeGreaterThan(caldera.ambientB);
    expect(dungeon.ambientB).toBeGreaterThan(dungeon.ambientR);
  });

  it('computes shallow (depth 1) vs deep (depth 2+) water rings accurately for harbor & coastal maps', () => {
    const harbor = TUTORIAL_HARBOR_BLUEPRINT.map;
    const grid = buildWaterDepthGrid(harbor);
    expect(grid.length).toBe(harbor.width * harbor.height);

    let shallowCount = 0;
    let deepCount = 0;
    for (let y = 0; y < harbor.height; y++) {
      for (let x = 0; x < harbor.width; x++) {
        if (harbor.tiles[y][x] !== 'water') {
          expect(grid[y * harbor.width + x]).toBe(0);
        } else {
          const d = grid[y * harbor.width + x];
          if (d === 1) shallowCount++;
          else if (d >= 2) deepCount++;
        }
      }
    }
    expect(shallowCount).toBeGreaterThan(10);
    expect(deepCount).toBeGreaterThan(10);
  });

  it('generates deterministic interactive meadow grass outdoors and none inside interiors', () => {
    const meadows = OVERWORLD_BLUEPRINTS.meadows.map;
    const bank = INTERIOR_BLUEPRINTS.valenhold_bank.map;

    const a = buildInteractiveGrassSpots(meadows);
    const b = buildInteractiveGrassSpots(meadows);
    expect(a.length).toBeGreaterThan(30);
    expect(a).toEqual(b);
    expect(buildInteractiveGrassSpots(bank)).toHaveLength(0);

    // Engine sync & step tracking works cleanly across zones
    const engine = new HdAtmosphereEngine();
    engine.syncZone(TUTORIAL_HARBOR_BLUEPRINT.map);
    engine.recordPlayerStep(TUTORIAL_HARBOR_BLUEPRINT.map, 10, 5, 1, 0, 1000);
    engine.recordPlayerStep(TUTORIAL_HARBOR_BLUEPRINT.map, 11, 5, 1, 0, 1500);
    engine.spawnWaterRipple(28, 12, 1600);
  });
});
