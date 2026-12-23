import { describe, expect, it } from 'vitest';
import {
  OVERWORLD_BLUEPRINTS,
  WORLD_BOSS_ROTATION,
  WORLD_MAP_EDGES,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_ZONES,
  findPath,
  isBoxWalkable
} from '@lutik/shared';

describe('Exploration-Scale Whispering Meadows & Illustrated World Map', () => {
  it('builds 68x46 Whispering Meadows with 20 grouped spawns strictly separated across Sunlit Brook', () => {
    const bp = OVERWORLD_BLUEPRINTS.meadows;
    expect(bp.map.width).toBe(68);
    expect(bp.map.height).toBe(46);
    expect(bp.map.width * bp.map.height).toBe(3128);

    // 20 grouped spawns: 10 Emerald Slimes west of Sunlit Brook, 10 Wild Boars east of Sunlit Brook
    expect(bp.spawns.length).toBe(20);
    const slimes = bp.spawns.filter((s) => s.templateId === 'emerald_slime');
    const boars = bp.spawns.filter((s) => s.templateId === 'wild_boar');
    expect(slimes.length).toBe(10);
    expect(boars.length).toBe(10);

    for (const s of slimes) {
      expect(s.x, `Slime (${s.x},${s.y}) stays west of Sunlit Brook`).toBeLessThan(37);
      expect(isBoxWalkable(bp.map, s.x, s.y), `Slime (${s.x},${s.y}) walkable`).toBe(true);
    }
    for (const b of boars) {
      expect(b.x, `Boar (${b.x},${b.y}) stays east of Sunlit Brook`).toBeGreaterThan(40);
      expect(isBoxWalkable(bp.map, b.x, b.y), `Boar (${b.x},${b.y}) walkable`).toBe(true);
    }

    // Elder Blightwood World Boss spawns cleanly on the Old Mill Crossroads stone plaza
    const elder = WORLD_BOSS_ROTATION.find((b) => b.templateId === 'wb_blightwood_elder')!;
    expect(elder).toBeTruthy();
    expect(elder.zoneId).toBe('meadows');
    expect(isBoxWalkable(bp.map, elder.spawnX, elder.spawnY)).toBe(true);
  });

  it('connects Valenhold gate, Slime Pond jetty, Old Mill Crossroads, all 3 brook bridges, and Briarwood gate via A* pathfinding', () => {
    const map = OVERWORLD_BLUEPRINTS.meadows.map;
    const startX = map.spawnX;
    const startY = map.spawnY;
    expect(isBoxWalkable(map, startX, startY)).toBe(true);

    const targets: Array<[string, number, number]> = [
      ['Slime Pond Jetty', 17, 34],
      ['Old Mill Crossroads', 32, 22],
      ['Watchtower Ruins Interior', 31, 16],
      ['North Brook Bridge', 38, 10],
      ['King Road Bridge', 39, 22],
      ['South Fisherman Crossing', 38, 35],
      ['Acorn Ridge NE', 52, 7],
      ['Tuskroot Orchard SE', 59, 33],
      ['Briarwood East Gate', 66, 22]
    ];

    for (const [label, gx, gy] of targets) {
      expect(isBoxWalkable(map, gx, gy), `${label} (${gx},${gy}) walkable`).toBe(true);
      const path = findPath(map, startX, startY, gx, gy);
      expect(path.length, `Path to ${label} exists`).toBeGreaterThan(0);
      const last = path[path.length - 1]!;
      expect(Math.hypot(last.x - gx, last.y - gy), `Path reaches ${label}`).toBeLessThanOrEqual(1);
    }

    // All 9 resource nodes have at least one reachable adjacent walkable tile
    expect((map.resourceNodes ?? []).length).toBe(9);
    for (const node of map.resourceNodes ?? []) {
      const neighbors = [
        [node.x + 1, node.y],
        [node.x - 1, node.y],
        [node.x, node.y + 1],
        [node.x, node.y - 1]
      ].filter(([nx, ny]) => isBoxWalkable(map, nx, ny));
      expect(neighbors.length, `${node.id} has adjacent walkable tile`).toBeGreaterThan(0);
      const [ax, ay] = neighbors[0]!;
      const p = findPath(map, startX, startY, ax, ay);
      expect(p.length, `${node.id} reachable from spawn`).toBeGreaterThan(0);
      const end = p[p.length - 1]!;
      expect(Math.hypot(end.x - ax, end.y - ay), `${node.id} exact arrival`).toBeLessThanOrEqual(1);
    }
  });

  it('positions all 17 World Map landmarks cleanly on the illustrated continent with valid roads and spacing', () => {
    expect(WORLD_MAP_ZONES.length).toBe(17);

    for (const z of WORLD_MAP_ZONES) {
      expect(z.mapX, `${z.id} mapX bounds`).toBeGreaterThanOrEqual(5);
      expect(z.mapX, `${z.id} mapX bounds`).toBeLessThanOrEqual(95);
      expect(z.mapY, `${z.id} mapY bounds`).toBeGreaterThanOrEqual(8);
      expect(z.mapY, `${z.id} mapY bounds`).toBeLessThanOrEqual(92);
    }

    for (const [fromId, toId] of WORLD_MAP_EDGES) {
      expect(WORLD_MAP_ZONE_MAP[fromId], `Edge source ${fromId} exists`).toBeTruthy();
      expect(WORLD_MAP_ZONE_MAP[toId], `Edge target ${toId} exists`).toBeTruthy();
    }

    // No two landmarks collide on top of each other on the 1000x620 illustrated canvas
    for (let i = 0; i < WORLD_MAP_ZONES.length; i++) {
      for (let j = i + 1; j < WORLD_MAP_ZONES.length; j++) {
        const a = WORLD_MAP_ZONES[i]!;
        const b = WORLD_MAP_ZONES[j]!;
        const dxPx = ((a.mapX - b.mapX) / 100) * 1000;
        const dyPx = ((a.mapY - b.mapY) / 100) * 620;
        const distPx = Math.hypot(dxPx, dyPx);
        expect(distPx, `${a.id} vs ${b.id} spacing`).toBeGreaterThanOrEqual(62);
      }
    }
  });
});
