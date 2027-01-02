import {
  createItemInstance,
  findBestResourceGatherSpot,
  GameWorld,
  getResourceNodeInteractRange,
  getZoneBlueprintById,
  isAtCleanResourceGatherSpot,
  isBoxWalkable,
  isCloseGatherNodeKind,
  MemoryCharacterStore,
  TUTORIAL_BLUEPRINTS,
  type ServerMessage,
  type ZoneMapData
} from '@lutik/shared';
import { describe, expect, it } from 'vitest';

describe('Flush Gathering Node Approach & Range (No Harvesting Air)', () => {
  it('enforces tight flush interact ranges for close gather nodes while keeping fishing & workstations accessible', () => {
    expect(isCloseGatherNodeKind('herb_patch')).toBe(true);
    expect(isCloseGatherNodeKind('ore_vein')).toBe(true);
    expect(isCloseGatherNodeKind('tree')).toBe(true);
    expect(isCloseGatherNodeKind('rune_essence_rock')).toBe(true);
    expect(isCloseGatherNodeKind('fishing_spot')).toBe(false);
    expect(isCloseGatherNodeKind('campfire')).toBe(false);

    expect(getResourceNodeInteractRange('herb_patch')).toBeLessThanOrEqual(1.25);
    expect(getResourceNodeInteractRange('ore_vein')).toBeLessThanOrEqual(1.25);
    expect(getResourceNodeInteractRange('tree')).toBeLessThanOrEqual(1.25);
    expect(getResourceNodeInteractRange('rune_essence_rock')).toBeLessThanOrEqual(1.25);
    expect(getResourceNodeInteractRange('fishing_spot')).toBeGreaterThanOrEqual(2.2);
    expect(getResourceNodeInteractRange('campfire')).toBeGreaterThanOrEqual(1.7);
  });

  it('walks the hero right up flush beside Valenhold Sunleaf Herb Patch instead of harvesting empty air 1.9 tiles away', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];
    const hero = await world.addPlayer('Helios', 'knight', (m) => messages.push(m));
    hero.skills.herblore.level = 2;
    hero.zoneId = 'valenhold';
    hero.discoveredZones = ['valenhold'];
    hero.inventory.push(createItemInstance('bronze_shears', { id: 'test_shears_helios', quantity: 1 }));

    const vhMap = getZoneBlueprintById('valenhold')!.map;
    const sunleaf = (vhMap.resourceNodes ?? []).find((n) => n.kind === 'herb_patch')!;
    expect(sunleaf).toBeDefined();

    // Place hero ~1.9 tiles south-east of Sunleaf Herb Patch (reproducing the exact user screenshot!)
    hero.x = sunleaf.x + 1.2;
    hero.y = sunleaf.y + 1.5;
    expect(Math.hypot(hero.x - sunleaf.x, hero.y - sunleaf.y)).toBeGreaterThan(1.8);

    // Request harvest from 1.9 tiles away -> must NOT start kneeling in mid-air immediately!
    let t = 1000;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: sunleaf.id }, t);
    expect(hero.activeSkill).toBeNull();

    // Tick simulation so hero walks right up flush beside the Sunleaf bush and THEN starts foraging!
    for (let i = 0; i < 40 && hero.activeSkill !== 'herblore'; i++) {
      t += 100;
      world.tick(t);
    }

    expect(hero.activeSkill).toBe('herblore');
    const finalDist = Math.hypot(hero.x - sunleaf.x, hero.y - sunleaf.y);
    expect(finalDist).toBeLessThanOrEqual(1.0);
    // Must stand cleanly on a walkable side flank (not overlapping a wall or 2 tiles away)
    expect(isBoxWalkable(vhMap, hero.x, hero.y)).toBe(true);
    expect(Math.abs(hero.x - sunleaf.x)).toBeGreaterThan(0.5);
  });

  it('walks flush onto a collision-free side flank beside Copper Ore Vein and Oak Tree before swinging tools', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const messages: ServerMessage[] = [];
    const hero = await world.addPlayer('Vaelen', 'knight', (m) => messages.push(m));
    hero.discoveredZones = ['valenhold', 'whisperwood', 'ironpeak'];
    hero.inventory.push(
      createItemInstance('bronze_pickaxe', { id: 'test_pick', quantity: 1 }),
      createItemInstance('iron_hatchet', { id: 'test_axe', quantity: 1 })
    );

    // 1. Copper Ore Vein in Ironpeak Quarry
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'ironpeak' }, 1000);
    const ipMap = getZoneBlueprintById('ironpeak')!.map;
    const copper = (ipMap.resourceNodes ?? []).find((n) => n.kind === 'ore_vein')!;
    const expectedOreSpot = findBestResourceGatherSpot(ipMap, copper, copper.x + 1.8, copper.y + 1.2);
    expect(expectedOreSpot).not.toBeNull();
    expect(isBoxWalkable(ipMap, expectedOreSpot!.x, expectedOreSpot!.y)).toBe(true);

    hero.x = copper.x + 1.6;
    hero.y = copper.y + 1.1;
    let t = 1500;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copper.id }, t);
    expect(hero.activeSkill).toBeNull();

    for (let i = 0; i < 45 && hero.activeSkill !== 'mining'; i++) {
      t += 100;
      world.tick(t);
    }
    expect(hero.activeSkill).toBe('mining');
    expect(Math.hypot(hero.x - copper.x, hero.y - copper.y)).toBeLessThanOrEqual(1.1);
    expect(isBoxWalkable(ipMap, hero.x, hero.y)).toBe(true);

    // 2. Oak Tree in Whisperwood
    t += 15_000;
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'whisperwood' }, t);
    expect(hero.zoneId).toBe('whisperwood');
    const wwMap = getZoneBlueprintById('whisperwood')!.map;
    const oak = (wwMap.resourceNodes ?? []).find((n) => n.kind === 'tree')!;
    hero.x = oak.x - 1.5;
    hero.y = oak.y + 1.2;
    t += 500;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oak.id }, t);
    expect(hero.activeSkill).toBeNull();

    for (let i = 0; i < 45 && hero.activeSkill !== 'woodcutting'; i++) {
      t += 100;
      world.tick(t);
    }
    expect(hero.activeSkill).toBe('woodcutting');
    expect(Math.hypot(hero.x - oak.x, hero.y - oak.y)).toBeLessThanOrEqual(1.1);
    expect(isBoxWalkable(wwMap, hero.x, hero.y)).toBe(true);
  });

  it('starts immediately without extra walking when already standing flush beside a gathering node', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('Lyra', 'knight', () => {});
    hero.skills.herblore.level = 2;
    hero.inventory.push(createItemInstance('bronze_shears', { id: 'test_shears_lyra', quantity: 1 }));
    const vhMap = getZoneBlueprintById('valenhold')!.map;
    const sunleaf = (vhMap.resourceNodes ?? []).find((n) => n.kind === 'herb_patch')!;

    hero.x = sunleaf.x - 0.8;
    hero.y = sunleaf.y;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: sunleaf.id }, 1000);
    expect(hero.activeSkill).toBe('herblore');
  });

  it('repositions players standing above, too far below, or too far sideways of a tree or copper vein onto a flush side flank before swinging', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('FlankWalker', 'knight', () => {});
    hero.discoveredZones = ['valenhold', 'whisperwood', 'ironpeak'];
    hero.inventory.push(
      createItemInstance('bronze_pickaxe', { id: 'flank_pick', quantity: 1 }),
      createItemInstance('iron_hatchet', { id: 'flank_axe', quantity: 1 })
    );

    // 1. Standing ABOVE a Whisperwood Oak Tree (node.y - 1): must walk around onto a flush left/right flank!
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'whisperwood' }, 500);
    const wwMap = getZoneBlueprintById('whisperwood')!.map;
    const oak = (wwMap.resourceNodes ?? []).find((n) => n.kind === 'tree')!;
    hero.x = oak.x;
    hero.y = oak.y - 1;
    let t = 1000;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oak.id }, t);
    expect(hero.activeSkill).toBeNull();
    for (let i = 0; i < 45 && hero.activeSkill !== 'woodcutting'; i++) {
      t += 100;
      world.tick(t);
    }
    expect(hero.activeSkill).toBe('woodcutting');
    expect(Math.abs(hero.x - oak.x)).toBeGreaterThanOrEqual(0.68);
    expect(Math.abs(hero.x - oak.x)).toBeLessThanOrEqual(1.04);
    expect(Math.abs(hero.y - (oak.y + 0.04))).toBeLessThanOrEqual(0.24);

    // 2. Standing TOO FAR RIGHT (node.x + 1.2) of an Ironpeak Copper Vein: must step in flush before mining!
    t += 15_000;
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'ironpeak' }, t);
    const ipMap = getZoneBlueprintById('ironpeak')!.map;
    const copper = (ipMap.resourceNodes ?? []).find((n) => n.kind === 'ore_vein')!;
    hero.x = copper.x + 1.2;
    hero.y = copper.y;
    t += 500;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copper.id }, t);
    expect(hero.activeSkill).toBeNull();
    for (let i = 0; i < 25 && hero.activeSkill !== 'mining'; i++) {
      t += 100;
      world.tick(t);
    }
    expect(hero.activeSkill).toBe('mining');
    expect(Math.abs(hero.x - copper.x)).toBeGreaterThanOrEqual(0.68);
    expect(Math.abs(hero.x - copper.x)).toBeLessThanOrEqual(1.04);
    expect(Math.abs(hero.y - (copper.y + 0.04))).toBeLessThanOrEqual(0.24);

    // 3. Standing TOO FAR DOWN (node.y + 1.15) below the Copper Vein: must walk up to a flush side flank!
    hero.x = copper.x;
    hero.y = copper.y + 1.15;
    t += 500;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: copper.id }, t);
    expect(hero.activeSkill).toBeNull();
    for (let i = 0; i < 45 && hero.activeSkill !== 'mining'; i++) {
      t += 100;
      world.tick(t);
    }
    expect(hero.activeSkill).toBe('mining');
    expect(Math.abs(hero.x - copper.x)).toBeGreaterThanOrEqual(0.68);
    expect(Math.abs(hero.x - copper.x)).toBeLessThanOrEqual(1.04);
    expect(Math.abs(hero.y - (copper.y + 0.04))).toBeLessThanOrEqual(0.24);
  });

  it('avoids standing directly south beneath a fishing spot when a clean side/diagonal/pier bank is adjacent, and falls back gracefully on a south-only peninsula', async () => {
    const groveMap = TUTORIAL_BLUEPRINTS.tutorial_grove.map;
    const spotUnderPier = { kind: 'fishing_spot' as const, x: 15, y: 30 };

    // 1. Exact Waterfall Pond bug layout: standing directly south at (15, 31) under water (15, 30) & pier (15, 29)
    expect(isAtCleanResourceGatherSpot(groveMap, spotUnderPier, 15, 31)).toBe(false);
    const preferred = findBestResourceGatherSpot(groveMap, spotUnderPier, 15, 31);
    expect(preferred).toEqual({ x: 16, y: 30 });
    expect(isAtCleanResourceGatherSpot(groveMap, spotUnderPier, preferred!.x, preferred!.y)).toBe(true);

    // Standing on the pier directly north (15, 29) is already a clean downward cast
    expect(isAtCleanResourceGatherSpot(groveMap, spotUnderPier, 15, 29)).toBe(true);

    // 2. Wide river: south-bank angler at (5, 7) below water channel row 6 steps 1 tile along the SAME south bank
    //    to a clean lower diagonal (4, 7) or (6, 7) instead of trying to cross/hike around to north shore (5, 5)!
    const makeRiverMap = (tiles: ZoneMapData['tiles']): ZoneMapData => ({
      id: 'test_river',
      name: 'Test River',
      subtitle: 'Unit test river map',
      width: tiles[0].length,
      height: tiles.length,
      isSafeZone: true,
      spawnX: 5,
      spawnY: 8,
      tiles,
      portals: [],
      npcs: []
    });
    const riverTiles: ZoneMapData['tiles'] = Array.from({ length: 12 }, (_, y) =>
      Array.from({ length: 12 }, () => (y === 6 ? 'water' : 'grass'))
    );
    const riverMap = makeRiverMap(riverTiles);
    const riverSpot = { kind: 'fishing_spot' as const, x: 5, y: 6 };
    expect(isAtCleanResourceGatherSpot(riverMap, riverSpot, 5, 7)).toBe(false);
    const southBankStep = findBestResourceGatherSpot(riverMap, riverSpot, 5, 7);
    expect(southBankStep).not.toBeNull();
    expect(southBankStep!.y).toBe(7);
    expect(Math.abs(southBankStep!.x - 5)).toBe(1);
    // Approaching from north shore still prefers the north bank (5, 5)
    expect(findBestResourceGatherSpot(riverMap, riverSpot, 5, 4)).toEqual({ x: 5, y: 5 });

    // 3. Last-resort south-only peninsula: all 7 cleaner tiles are water -> straight south (5, 7) stays reachable!
    const peninsulaTiles: ZoneMapData['tiles'] = Array.from({ length: 12 }, (_, y) =>
      Array.from({ length: 12 }, (_, x) => (x === 5 && y >= 7 ? 'grass' : 'water'))
    );
    const peninsulaMap = makeRiverMap(peninsulaTiles);
    expect(findBestResourceGatherSpot(peninsulaMap, riverSpot, 5, 7)).toEqual({ x: 5, y: 7 });
    expect(isAtCleanResourceGatherSpot(peninsulaMap, riverSpot, 5, 7)).toBe(true);

    // 4. End-to-end GameWorld check: hero standing directly south of a Waterfall Pond fishing spot
    //    auto-steps onto the clean side bank before casting!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('PondAngler', 'knight', () => {}, { startOnTutorial: true });
    hero.zoneId = 'tutorial_grove';
    hero.toolBelt = {
      ...hero.toolBelt,
      fish_net: createItemInstance('small_cast_net', { id: 'test_net_upward' })
    };
    const tutNode = (groveMap.resourceNodes ?? []).find((n) => n.id === 'tut_fish_net_2')!;
    expect(tutNode).toBeDefined();
    // Place hero directly south of tut_fish_net_2 (13, 29) -> if (13, 30) is water, move spot to (15, 30) test on live zone
    const groveZone = (world as unknown as { zones: Map<string, { resourceNodes: Array<{ id: string; x: number; y: number }> }> }).zones.get('tutorial_grove')!;
    const liveSpot = groveZone.resourceNodes.find((n) => n.id === tutNode.id)!;
    liveSpot.x = 15;
    liveSpot.y = 30;
    hero.x = 15;
    hero.y = 31;

    let t = 2000;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: liveSpot.id }, t);
    // Must NOT start fishing straight upward through head immediately!
    expect(hero.activeSkill).toBeNull();
    for (let i = 0; i < 30 && hero.activeSkill !== 'fishing'; i++) {
      t += 100;
      world.tick(t);
    }
    expect(hero.activeSkill).toBe('fishing');
    expect(Math.round(hero.x)).toBe(16);
    expect(Math.round(hero.y)).toBe(30);
  });
});
