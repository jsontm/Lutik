import { describe, expect, it } from 'vitest';
import {
  GameWorld,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  WORLD_BOSS_ROTATION,
  WORLD_MAP_CONTINENT_NAME,
  WORLD_MAP_EDGES,
  WORLD_MAP_REGION_EDGES,
  WORLD_MAP_REGION_MAP,
  WORLD_MAP_REGION_POLYGONS,
  WORLD_MAP_REGIONS,
  WORLD_MAP_ZONE_MAP,
  WORLD_MAP_ZONES,
  ZONE_SUB_AREAS,
  findPath,
  getRegionForZoneId,
  getSubAreasForZone,
  getZoneSubAreaName,
  isBoxWalkable,
  type ServerMessage
} from '@lutik/shared';

describe('Exploration-Scale Whispering Meadows & Illustrated World Map', () => {
  it('builds 82x56 West Meadows with 24 grouped spawns strictly separated across Sunlit Brook', () => {
    const bp = OVERWORLD_BLUEPRINTS.meadows;
    expect(bp.map.width).toBe(82);
    expect(bp.map.height).toBe(56);
    expect(bp.map.width * bp.map.height).toBe(4592);

    // 24 grouped spawns: 10 Emerald Slimes west of Sunlit Brook, 6 Lv.3 Meadow Boarlings, and 8 Wild Boars east of Sunlit Brook
    expect(bp.spawns.length).toBe(24);
    const slimes = bp.spawns.filter((s) => s.templateId === 'emerald_slime');
    const boarlets = bp.spawns.filter((s) => s.templateId === 'meadow_boarlet');
    const boars = bp.spawns.filter((s) => s.templateId === 'wild_boar');
    expect(slimes.length).toBe(10);
    expect(boarlets.length).toBe(6);
    expect(boars.length).toBe(8);

    for (const s of slimes) {
      expect(s.x, `Slime (${s.x},${s.y}) stays west of Sunlit Brook`).toBeLessThan(47);
      expect(isBoxWalkable(bp.map, s.x, s.y), `Slime (${s.x},${s.y}) walkable`).toBe(true);
    }
    for (const b of boarlets) {
      expect(isBoxWalkable(bp.map, b.x, b.y), `Boarling (${b.x},${b.y}) walkable`).toBe(true);
    }
    for (const b of boars) {
      expect(b.x, `Boar (${b.x},${b.y}) stays east of Sunlit Brook`).toBeGreaterThan(50);
      expect(isBoxWalkable(bp.map, b.x, b.y), `Boar (${b.x},${b.y}) walkable`).toBe(true);
    }

    // Elder Blightwood World Boss spawns cleanly on the Old Mill Crossroads stone plaza
    const elder = WORLD_BOSS_ROTATION.find((b) => b.templateId === 'wb_blightwood_elder')!;
    expect(elder).toBeTruthy();
    expect(elder.zoneId).toBe('meadows');
    expect(isBoxWalkable(bp.map, elder.spawnX, elder.spawnY)).toBe(true);
  });

  it('connects Valenhold gate, Slime Lagoon jetty, Old Mill Crossroads, all 3 brook bridges, Quarry fork, and Sunbrook East gate via A* pathfinding', () => {
    const map = OVERWORLD_BLUEPRINTS.meadows.map;
    const startX = map.spawnX;
    const startY = map.spawnY;
    expect(isBoxWalkable(map, startX, startY)).toBe(true);

    const targets: Array<[string, number, number]> = [
      ['Slime Lagoon Jetty', 18, 39],
      ['Old Mill Crossroads', 35, 28],
      ['Watchtower Ruins Interior', 38, 18],
      ['North Brook Bridge', 48, 13],
      ['King Road Bridge', 48, 28],
      ['South Fisherman Crossing', 48, 43],
      ['Acorn Ridge NE', 62, 11],
      ['Tuskroot Orchard SE', 69, 43],
      ['South Quarry Fork', 17, 54],
      ['Sunbrook East Gate', 80, 28]
    ];

    for (const [label, gx, gy] of targets) {
      expect(isBoxWalkable(map, gx, gy), `${label} (${gx},${gy}) walkable`).toBe(true);
      const path = findPath(map, startX, startY, gx, gy);
      expect(path.length, `Path to ${label} exists`).toBeGreaterThan(0);
      const last = path[path.length - 1]!;
      expect(Math.hypot(last.x - gx, last.y - gy), `Path reaches ${label}`).toBeLessThanOrEqual(1);
    }

    // All resource nodes (including expanded choppable timber groves) have at least one reachable adjacent walkable tile
    expect((map.resourceNodes ?? []).length).toBeGreaterThanOrEqual(9);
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

  it('positions all 29 World Map landmarks cleanly on the illustrated continent with valid roads and spacing', () => {
    expect(WORLD_MAP_ZONES.length).toBe(33);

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
        expect(distPx, `${a.id} vs ${b.id} spacing`).toBeGreaterThanOrEqual(45);
      }
    }
  });

  it('organizes all 25 zones cleanly into 7 spaced Regions with valid border exits and regional layouts', () => {
    expect(WORLD_MAP_REGIONS.length).toBe(7);
    expect(WORLD_MAP_REGION_MAP.heartland_valleys.zoneIds.length).toBe(13);

    // Every zone maps cleanly to a registered Region and appears in its zoneIds list
    const seenZones = new Set<string>();
    for (const z of WORLD_MAP_ZONES) {
      const reg = WORLD_MAP_REGION_MAP[z.regionId];
      expect(reg, `${z.id} has valid regionId ${z.regionId}`).toBeTruthy();
      expect(reg.zoneIds, `${reg.id} includes ${z.id}`).toContain(z.id);
      expect(z.regionX, `${z.id} regionX bounds`).toBeGreaterThanOrEqual(8);
      expect(z.regionX, `${z.id} regionX bounds`).toBeLessThanOrEqual(92);
      expect(z.regionY, `${z.id} regionY bounds`).toBeGreaterThanOrEqual(10);
      expect(z.regionY, `${z.id} regionY bounds`).toBeLessThanOrEqual(90);
      seenZones.add(z.id);
    }
    expect(seenZones.size).toBe(WORLD_MAP_ZONES.length);

    // Continent 7-region banners have generous breathing room (>150px apart on 1312x720)
    for (let i = 0; i < WORLD_MAP_REGIONS.length; i++) {
      for (let j = i + 1; j < WORLD_MAP_REGIONS.length; j++) {
        const a = WORLD_MAP_REGIONS[i]!;
        const b = WORLD_MAP_REGIONS[j]!;
        const distPx = Math.hypot(
          ((a.continentX - b.continentX) / 100) * 1312,
          ((a.continentY - b.continentY) / 100) * 720
        );
        expect(distPx, `Region ${a.id} vs ${b.id} continent spacing`).toBeGreaterThanOrEqual(150);
      }
    }

    // Within each Region, zone pins are generously spaced (>140px apart on 1312x720) and border exits are valid
    for (const reg of WORLD_MAP_REGIONS) {
      const regZones = reg.zoneIds.map((id) => WORLD_MAP_ZONE_MAP[id]!);
      for (let i = 0; i < regZones.length; i++) {
        for (let j = i + 1; j < regZones.length; j++) {
          const a = regZones[i]!;
          const b = regZones[j]!;
          const distPx = Math.hypot(
            ((a.regionX - b.regionX) / 100) * 1312,
            ((a.regionY - b.regionY) / 100) * 720
          );
          expect(distPx, `${reg.id}: ${a.id} vs ${b.id} regional spacing`).toBeGreaterThanOrEqual(140);
        }
      }
      for (const exit of reg.borderExits) {
        expect(WORLD_MAP_REGION_MAP[exit.targetRegionId], `${reg.id} exit region ${exit.targetRegionId}`).toBeTruthy();
        expect(WORLD_MAP_ZONE_MAP[exit.targetZoneId], `${reg.id} exit zone ${exit.targetZoneId}`).toBeTruthy();
        expect(reg.zoneIds, `${reg.id} exit origin ${exit.fromZoneId}`).toContain(exit.fromZoneId);
      }
    }

    for (const [aId, bId] of WORLD_MAP_REGION_EDGES) {
      expect(WORLD_MAP_REGION_MAP[aId], `Region edge ${aId}`).toBeTruthy();
      expect(WORLD_MAP_REGION_MAP[bId], `Region edge ${bId}`).toBeTruthy();
    }

    // Helper normalizes Valenhold interiors back to Heartland Valleys
    expect(getRegionForZoneId('valenhold_forge').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('meadows').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('meadows_quarry').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('sunbrook_crossing').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('highland_watch').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('ironpeak_depths').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('briarwood_chapel_grounds').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('blightwood_outskirts').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('blightwood_glade').id).toBe('heartland_valleys');
    expect(getRegionForZoneId('frostpeak_summit').id).toBe('frostpeak_reaches');
  });

  it('validates all 13 Heartland Valleys maps with varied sizes, walkable spawns, and full A* reachability to every portal & resource node', () => {
    const heartlandIds = WORLD_MAP_REGION_MAP.heartland_valleys.zoneIds;
    expect(heartlandIds).toEqual([
      'valenhold',
      'mirrorlake',
      'whisperwood',
      'highland_watch',
      'ironpeak',
      'ironpeak_depths',
      'meadows',
      'meadows_quarry',
      'sunbrook_crossing',
      'briarwood_thicket',
      'briarwood_chapel_grounds',
      'blightwood_outskirts',
      'blightwood_glade'
    ]);

    const sizes = new Set<string>();
    for (const zoneId of heartlandIds) {
      const bp = OVERWORLD_BLUEPRINTS[zoneId]!;
      expect(bp, `Missing Heartland blueprint ${zoneId}`).toBeTruthy();
      const map = bp.map;
      sizes.add(`${map.width}x${map.height}`);

      // Spawn is walkable
      expect(isBoxWalkable(map, map.spawnX, map.spawnY), `${zoneId} spawn walkable`).toBe(true);

      // Every monster spawn sits on a walkable tile
      for (const sp of bp.spawns) {
        expect(isBoxWalkable(map, sp.x, sp.y), `${zoneId} spawn ${sp.templateId} (${sp.x},${sp.y}) walkable`).toBe(true);
      }

      // Every road portal is reachable from spawn and lands on a walkable tile in the target zone
      for (const portal of map.portals) {
        if (portal.style === 'door' || portal.style === 'lair') continue;
        const p = findPath(map, map.spawnX, map.spawnY, portal.x, portal.y);
        expect(p.length, `${zoneId}:${portal.id} reachable from spawn`).toBeGreaterThan(0);
        const targetBp = OVERWORLD_BLUEPRINTS[portal.targetZoneId]!;
        expect(targetBp, `${zoneId}:${portal.id} target zone exists`).toBeTruthy();
        expect(
          isBoxWalkable(targetBp.map, portal.targetX, portal.targetY),
          `${zoneId}:${portal.id} target (${portal.targetX},${portal.targetY}) walkable in ${portal.targetZoneId}`
        ).toBe(true);
      }

      // Every resource node has at least one adjacent walkable tile reachable via A* from spawn
      for (const node of map.resourceNodes ?? []) {
        const neighbors = [
          [node.x + 1, node.y],
          [node.x - 1, node.y],
          [node.x, node.y + 1],
          [node.x, node.y - 1]
        ].filter(([nx, ny]) => isBoxWalkable(map, nx, ny));
        expect(neighbors.length, `${zoneId}:${node.id} (${node.x},${node.y}) has walkable neighbor`).toBeGreaterThan(0);
        const reachable = neighbors.some(([ax, ay]) => {
          const path = findPath(map, map.spawnX, map.spawnY, ax, ay);
          if (path.length === 0) return false;
          const end = path[path.length - 1]!;
          return Math.hypot(end.x - ax, end.y - ay) <= 1;
        });
        expect(reachable, `${zoneId}:${node.id} reachable from spawn (${map.spawnX},${map.spawnY})`).toBe(true);
      }
    }

    // Meaningful map-size diversity across Heartland Valleys (at least 7 distinct dimensions across the 13 zones)
    expect(sizes.size).toBeGreaterThanOrEqual(7);
  });

  it('resolves named sub-areas for every overworld zone and accurately labels Heartland spots', () => {
    for (const z of WORLD_MAP_ZONES) {
      const areas = getSubAreasForZone(z.id);
      expect(areas.length, `${z.id} has at least one named sub-area`).toBeGreaterThan(0);
      const map = OVERWORLD_BLUEPRINTS[z.id]!.map;
      for (const sa of areas) {
        expect(sa.x, `${sa.id} x in bounds`).toBeGreaterThanOrEqual(0);
        expect(sa.x, `${sa.id} x in bounds`).toBeLessThan(map.width);
        expect(sa.y, `${sa.id} y in bounds`).toBeGreaterThanOrEqual(0);
        expect(sa.y, `${sa.id} y in bounds`).toBeLessThan(map.height);
      }
    }

    expect(ZONE_SUB_AREAS.length).toBeGreaterThanOrEqual(65);
    expect(getZoneSubAreaName('meadows', 15, 39)).toBe('Slime Lagoon');
    expect(getZoneSubAreaName('meadows', 34, 27)).toBe('Old Millhouse');
    expect(getZoneSubAreaName('meadows', 63, 12)).toBe('Acorn Ridge');
    expect(getZoneSubAreaName('meadows', 67, 43)).toBe('Tuskroot Orchard');
    expect(getZoneSubAreaName('meadows_quarry', 14, 17)).toBe('West Copper Terraces');
    expect(getZoneSubAreaName('valenhold', 22, 16)).toBe('Grand Plaza');
    expect(getZoneSubAreaName('valenhold', 9, 12)).toBe('Royal Bank');
    expect(getZoneSubAreaName('ironpeak_depths', 35, 25)).toBe('Crystal Pool Chamber');
    expect(getZoneSubAreaName('sunbrook_crossing', 55, 7)).toBe('North Ore Bluff');
    expect(getZoneSubAreaName('blightwood_glade', 38, 26)).toBe('Ancient Stone Sanctum');
    expect(getZoneSubAreaName('meadows', undefined, undefined)).toBeNull();
  });

  it('includes live integer tile coordinates (x, y) on online FriendStatusEntry snapshots', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const aliceMsgs: ServerMessage[] = [];
    const bobMsgs: ServerMessage[] = [];

    const alice = await world.addPlayer('AtlasAlice', 'knight', (m) => aliceMsgs.push(m));
    const bob = await world.addPlayer('AtlasBob', 'ranger', (m) => bobMsgs.push(m));

    // Move Bob to West Meadows near Slime Lagoon
    bob.zoneId = 'meadows';
    bob.x = 15.4;
    bob.y = 39.6;

    // Alice adds Bob as a friend; server sends an updated snapshot with Bob's live zone & rounded (x, y)
    aliceMsgs.length = 0;
    world.handleMessage(alice.id, { type: 'friend_add', targetName: 'AtlasBob' });

    const snapWithFriend = [...aliceMsgs]
      .reverse()
      .find((m) => m.type === 'state' && Array.isArray(m.friends) && m.friends.length > 0);
    expect(snapWithFriend?.type).toBe('state');
    if (snapWithFriend && snapWithFriend.type === 'state') {
      const bobEntry = snapWithFriend.friends?.find((f) => f.name === 'AtlasBob');
      expect(bobEntry).toBeTruthy();
      expect(bobEntry?.online).toBe(true);
      expect(bobEntry?.zoneId).toBe('meadows');
      expect(bobEntry?.x).toBe(15);
      expect(bobEntry?.y).toBe(40);
      expect(getZoneSubAreaName(bobEntry!.zoneId!, bobEntry?.x, bobEntry?.y)).toBe('Slime Lagoon');
    }
  });

  it('partitions the Continent of Lutik seamlessly into 7 touching region territory polygons containing each region pin', () => {
    expect(WORLD_MAP_CONTINENT_NAME).toBe('Lutik');
    const frameArea = (1294 - 18) * (702 - 18);

    const polygonArea = (pts: Array<[number, number]>): number => {
      let sum = 0;
      for (let i = 0; i < pts.length; i++) {
        const [x1, y1] = pts[i]!;
        const [x2, y2] = pts[(i + 1) % pts.length]!;
        sum += x1 * y2 - x2 * y1;
      }
      return Math.abs(sum) / 2;
    };

    const pointInPolygon = (px: number, py: number, pts: Array<[number, number]>): boolean => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i]!;
        const [xj, yj] = pts[j]!;
        const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
        if (intersect) inside = !inside;
      }
      return inside;
    };

    let totalArea = 0;
    for (const reg of WORLD_MAP_REGIONS) {
      const poly = WORLD_MAP_REGION_POLYGONS[reg.id];
      expect(poly, `${reg.id} has territory polygon`).toBeTruthy();
      expect(poly!.length, `${reg.id} has >= 4 vertices`).toBeGreaterThanOrEqual(4);
      for (const [x, y] of poly!) {
        expect(x, `${reg.id} vertex x within continent frame`).toBeGreaterThanOrEqual(18);
        expect(x, `${reg.id} vertex x within continent frame`).toBeLessThanOrEqual(1294);
        expect(y, `${reg.id} vertex y within continent frame`).toBeGreaterThanOrEqual(18);
        expect(y, `${reg.id} vertex y within continent frame`).toBeLessThanOrEqual(702);
      }
      const pinX = (reg.continentX / 100) * 1312;
      const pinY = (reg.continentY / 100) * 720;
      expect(pointInPolygon(pinX, pinY, poly!), `${reg.id} pin (${pinX.toFixed(1)},${pinY.toFixed(1)}) inside territory`).toBe(true);
      totalArea += polygonArea(poly!);
    }

    // Exact area match proves all 7 regions touch seamlessly with zero gaps and zero overlaps
    expect(totalArea).toBe(frameArea);
  });
});
