import { describe, expect, it } from 'vitest';
import {
  createNewPlayer,
  findNearestWalkablePos,
  findPath,
  getArchwayGeometry,
  findBestResourceGatherSpot,
  getResourceNodeColliders,
  getResourceNodeInteractRange,
  getWorldPropCollider,
  getWorldPropColliders,
  getZoneWorldProps,
  INTERIOR_BLUEPRINTS,
  isArchwayPropKind,
  isBoxWalkable,
  moveContinuous,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  QUEST_WORLD_PROPS,
  TUTORIAL_BLUEPRINTS,
  TUTORIAL_ISLAND_BLUEPRINT
} from '@lutik/shared';

describe('Solid Structure, Prop & Multi-Tile Workstation Collisions', () => {
  it('blocks walking through Valenhold fences, tree stumps, boulders, braziers, targets & crates while keeping wildflowers/ferns walkable', () => {
    const valenhold = OVERWORLD_BLUEPRINTS.valenhold.map;
    const props = getZoneWorldProps('valenhold')!;
    expect(props.length).toBeGreaterThan(40);

    // Every non-ground physical prop (fence_h, stump, rock, brazier, archery_target, supply_crates, arcane_crystal) blocks center-foot overlap
    const solidKinds = ['fence_h', 'stump', 'rock', 'brazier', 'archery_target', 'supply_crates', 'arcane_crystal'] as const;
    for (const kind of solidKinds) {
      const prop = props.find((p) => p.kind === kind);
      expect(prop, `Missing Valenhold prop ${kind}`).toBeDefined();
      const rect = getWorldPropCollider(prop!);
      expect(rect, `Expected collider for ${kind}`).not.toBeNull();
      const centerX = (rect!.minX + rect!.maxX) * 0.5 - 0.5;
      const centerY = (rect!.minY + rect!.maxY) * 0.5 - 0.81;
      expect(isBoxWalkable(valenhold, centerX, centerY), `Hero walked through ${kind} at (${prop!.x}, ${prop!.y})`).toBe(false);
    }

    // Consecutive SW Homestead Quarter fence segments (x=4.0, x=5.0, y=23.0) seal seamlessly with zero gap between posts!
    expect(isBoxWalkable(valenhold, 4.5, 23.0 - 0.1)).toBe(false);

    // Wildflowers and ferns remain 100% walkable!
    const flower = props.find((p) => p.kind === 'flowers_gold')!;
    expect(getWorldPropCollider(flower)).toBeNull();
    expect(isBoxWalkable(valenhold, flower.x, flower.y)).toBe(true);
  });

  it('blocks walking inside multi-tile Cooking Stations (incl. Lakeside Field Kitchen & Indoor Tavern Kitchen) and Smithing Foundries while keeping their front brick aprons walkable', () => {
    // 1. Mirrorlake Shores — Lakeside Field Kitchen (Tier 2, exact IMG_2101.png spot!)
    const mirrorlake = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    const kitchen = mirrorlake.resourceNodes!.find((n) => n.kind === 'campfire')!;
    expect(kitchen).toBeDefined();
    // Standing inside left wooden prep counter OR right brick oven MUST be blocked!
    expect(isBoxWalkable(mirrorlake, kitchen.x - 0.45, kitchen.y - 0.15)).toBe(false);
    expect(isBoxWalkable(mirrorlake, kitchen.x + 0.0, kitchen.y - 0.15)).toBe(false);
    expect(isBoxWalkable(mirrorlake, kitchen.x + 0.55, kitchen.y - 0.15)).toBe(false);
    // Front brick terrace south of the counter/oven stays 100% walkable!
    expect(isBoxWalkable(mirrorlake, kitchen.x, kitchen.y + 0.35)).toBe(true);
    expect(isBoxWalkable(mirrorlake, kitchen.x, kitchen.y + 1.12)).toBe(true);

    // 2. Indoor Grand Tavern Kitchen (valenhold_hall): West Butcher Island, Center Kitchen & East Copper Range all solid!
    const hall = INTERIOR_BLUEPRINTS.valenhold_hall.map;
    const hallKitchen = hall.resourceNodes!.find((n) => n.kind === 'campfire')!;
    expect(getResourceNodeColliders(hallKitchen).length).toBe(3);
    expect(isBoxWalkable(hall, hallKitchen.x - 1.5, hallKitchen.y - 0.15)).toBe(false);
    expect(isBoxWalkable(hall, hallKitchen.x, hallKitchen.y - 0.15)).toBe(false);
    expect(isBoxWalkable(hall, hallKitchen.x + 1.7, hallKitchen.y - 0.15)).toBe(false);
    expect(isBoxWalkable(hall, hallKitchen.x, hallKitchen.y + 1.12)).toBe(true);

    // 3. Indoor Grand Master Foundry (valenhold_forge): West Smelter, Anvil, Armorer's Bench, Grindstone & Quench Barrel all solid!
    const forge = INTERIOR_BLUEPRINTS.valenhold_forge.map;
    const foundry = forge.resourceNodes!.find((n) => n.kind === 'anvil')!;
    expect(getResourceNodeColliders(foundry).length).toBe(5);
    expect(isBoxWalkable(forge, foundry.x - 1.5, foundry.y - 0.15)).toBe(false);
    expect(isBoxWalkable(forge, foundry.x, foundry.y - 0.15)).toBe(false);
    expect(isBoxWalkable(forge, foundry.x + 1.25, foundry.y - 0.15)).toBe(false);
    expect(isBoxWalkable(forge, foundry.x, foundry.y + 1.18)).toBe(true);

    // 4. Ironpeak Foothills: ore minecarts, coal bins & ingot stacks solid, minecart rails walkable!
    const ironpeak = OVERWORLD_BLUEPRINTS.ironpeak.map;
    const ironProps = getZoneWorldProps('ironpeak')!;
    const cart = ironProps.find((p) => p.kind === 'ore_minecart')!;
    expect(isBoxWalkable(ironpeak, cart.x, cart.y - 0.1)).toBe(false);
    const openRail = ironProps.find(
      (p) =>
        p.kind === 'mine_rail_h' &&
        !ironProps.some((c) => c.kind === 'ore_minecart' && Math.hypot(c.x - p.x, c.y - p.y) < 1.5)
    )!;
    expect(openRail).toBeDefined();
    expect(getWorldPropCollider(openRail)).toBeNull();
    expect(isBoxWalkable(ironpeak, openRail.x, openRail.y)).toBe(true);
  });

  it('blocks bank counters & interior furniture while keeping EVERY zone spawn, portal arrival, and NPC cleanly reachable', () => {
    // Bank counters form a solid teller barrier in Royal Bank
    const bank = INTERIOR_BLUEPRINTS.valenhold_bank.map;
    expect(isBoxWalkable(bank, 5.0, 4.9)).toBe(false);
    expect(isBoxWalkable(bank, 10.0, 4.9)).toBe(false);

    // Continuous movement stops cleanly before Valenhold's SW Homestead Quarter fence rail (y=23.0) instead of crossing it
    const valenhold = OVERWORLD_BLUEPRINTS.valenhold.map;
    const moved = moveContinuous(valenhold, 5.0, 23.8, 0, -1, 1.0, 3.0);
    expect(moved.y).toBeGreaterThan(22.85);

    // BFS pathfinding routes around solid structures rather than stepping through them
    const path = findPath(valenhold, 6, 9, 6, 7);
    expect(path.length).toBeGreaterThan(0);
    for (const pt of path) {
      expect(isBoxWalkable(valenhold, pt.x, pt.y), `findPath stepped into blocked tile (${pt.x}, ${pt.y})`).toBe(true);
    }

    // Safety invariant across EVERY overworld, tutorial & interior blueprint:
    // 1. Zone spawn point MUST be walkable!
    // 2. Every portal's target spawn point in its target zone MUST be walkable!
    // 3. Every NPC & monster spawn MUST sit cleanly outside solid props/structures!
    const allBlueprints = [
      ...Object.values(TUTORIAL_BLUEPRINTS),
      ...Object.values(OVERWORLD_BLUEPRINTS),
      ...Object.values(INTERIOR_BLUEPRINTS)
    ];
    const mapById = new Map(allBlueprints.map((b) => [b.map.id, b.map]));

    for (const bp of allBlueprints) {
      const { map } = bp;
      expect(isBoxWalkable(map, map.spawnX, map.spawnY), `Spawn blocked in ${map.id} (${map.spawnX}, ${map.spawnY})`).toBe(true);
      for (const portal of map.portals) {
        const dest = mapById.get(portal.targetZoneId);
        if (!dest) continue;
        expect(
          isBoxWalkable(dest, portal.targetX, portal.targetY),
          `Portal ${portal.id} target (${portal.targetX}, ${portal.targetY}) blocked in ${dest.id}`
        ).toBe(true);
      }
      for (const npc of map.npcs) {
        if (npc.role === 'quest_board') {
          expect(
            isBoxWalkable(map, npc.x, npc.y),
            `Quest Board ${npc.id} (${npc.x}, ${npc.y}) in ${map.id} should be solid`
          ).toBe(false);
          expect(
            isBoxWalkable(map, npc.x, npc.y + 1),
            `Quest Board ${npc.id} front (${npc.x}, ${npc.y + 1}) in ${map.id} must stay walkable`
          ).toBe(true);
          continue;
        }
        expect(
          isBoxWalkable(map, npc.x, npc.y),
          `NPC ${npc.id} (${npc.x}, ${npc.y}) overlaps solid collider in ${map.id}`
        ).toBe(true);
      }
      for (const spawn of bp.spawns) {
        expect(
          isBoxWalkable(map, spawn.x, spawn.y),
          `Monster spawn ${spawn.templateId} (${spawn.x}, ${spawn.y}) overlaps solid collider in ${map.id}`
        ).toBe(true);
      }
    }
  });

  it('gently nudges saved heroes overlapping a newly solid kitchen/prop while still snapping legacy wall-tile saves to zone spawn', () => {
    const mirrorlake = OVERWORLD_BLUEPRINTS.mirrorlake.map;
    const kitchen = mirrorlake.resourceNodes!.find((n) => n.kind === 'campfire')!;

    // 1. Simulate Pooh saved right inside Lakeside Field Kitchen (exact IMG_2101.png spot!)
    const pooh = createNewPlayer('Pooh', 'knight', { startOnTutorial: true, skipTutorial: true });
    pooh.zoneId = 'mirrorlake';
    pooh.x = kitchen.x - 0.35;
    pooh.y = kitchen.y - 0.15;
    expect(isBoxWalkable(mirrorlake, pooh.x, pooh.y)).toBe(false);

    const normalized = normalizeLoadedPlayer(pooh);
    expect(isBoxWalkable(mirrorlake, normalized.x, normalized.y)).toBe(true);
    // Nudged cleanly right beside the kitchen (NOT teleported across the map!)
    expect(Math.hypot(normalized.x - kitchen.x, normalized.y - kitchen.y)).toBeLessThan(2.5);

    // 2. Legacy save standing on a solid building 'wall' tile still snaps to town spawn
    const valenhold = OVERWORLD_BLUEPRINTS.valenhold.map;
    const wallLegacy = createNewPlayer('OldKnight', 'knight', { startOnTutorial: true, skipTutorial: true });
    wallLegacy.zoneId = 'valenhold';
    wallLegacy.x = 35;
    wallLegacy.y = 19;
    const rescued = normalizeLoadedPlayer(wallLegacy);
    expect(rescued.x).toBe(valenhold.spawnX);
    expect(rescued.y).toBe(valenhold.spawnY);

    const direct = findNearestWalkablePos(mirrorlake, kitchen.x, kitchen.y - 0.1);
    expect(isBoxWalkable(mirrorlake, direct.x, direct.y)).toBe(true);
  });

  it('enforces solid flanking pillars and wide walkable central lanes on every curated entryway archway, with zero freestanding arches cluttering building interiors', () => {
    const checkArchwayInMap = (zoneId: string, map: typeof OVERWORLD_BLUEPRINTS.valenhold.map) => {
      const arches = (getZoneWorldProps(zoneId) ?? []).filter((p) => isArchwayPropKind(p.kind));
      expect(arches.length, `Expected at least one archway in ${zoneId}`).toBeGreaterThan(0);
      for (const arch of arches) {
        const colliders = getWorldPropColliders(arch);
        expect(colliders.length, `${zoneId} ${arch.kind} must expose 2 solid pillar colliders`).toBe(2);
        const geom = getArchwayGeometry(arch);
        const openCenterWidth = geom.rightMinX - geom.leftMaxX;
        expect(openCenterWidth, `${zoneId} ${arch.kind} open road lane must be >= 1.9 tiles`).toBeGreaterThanOrEqual(1.9);

        // Both left & right flanking pillars solidly block a hero attempting to walk through them!
        for (const pillar of colliders) {
          const px = (pillar.minX + pillar.maxX) * 0.5 - 0.5;
          const py = (pillar.minY + pillar.maxY) * 0.5 - 0.81;
          expect(
            isBoxWalkable(map, px, py),
            `Hero walked through solid pillar of ${arch.kind} in ${zoneId} at (${px.toFixed(2)}, ${py.toFixed(2)})`
          ).toBe(false);
        }

        // Open central pathway directly under the overhead beam remains 100% walkable!
        const centerFootX = geom.centerX - 0.5;
        const centerFootY = (geom.minY + geom.maxY) * 0.5 - 0.81;
        expect(
          isBoxWalkable(map, centerFootX, centerFootY),
          `Central lane blocked under ${arch.kind} in ${zoneId}`
        ).toBe(true);

        // Any flanking fence_h rows on the same horizontal line must plug seamlessly into the archway pillars with zero gap!
        const allZoneProps = getZoneWorldProps(zoneId) ?? [];
        const adjFences = allZoneProps.filter((p) => p.kind === 'fence_h' && Math.abs(p.y - arch.y) <= 0.3);
        const leftFences = adjFences.filter((f) => f.x + 0.5 < geom.centerX).sort((a, b) => b.x - a.x);
        const rightFences = adjFences.filter((f) => f.x + 0.5 > geom.centerX).sort((a, b) => a.x - b.x);
        if (leftFences.length > 0) {
          expect(
            leftFences[0].x + 1.0,
            `${zoneId} ${arch.kind} left fence leaves a gap before left pillar (${geom.leftMinX.toFixed(2)})`
          ).toBeGreaterThanOrEqual(geom.leftMinX + 0.05);
          expect(leftFences[0].y).toBeGreaterThanOrEqual(arch.y);
          expect(leftFences[0].y).toBeLessThan(arch.y + 0.04);
        }
        if (rightFences.length > 0) {
          expect(
            rightFences[0].x,
            `${zoneId} ${arch.kind} right fence leaves a gap after right pillar (${geom.rightMaxX.toFixed(2)})`
          ).toBeLessThanOrEqual(geom.rightMaxX - 0.05);
          expect(rightFences[0].y).toBeGreaterThanOrEqual(arch.y);
          expect(rightFences[0].y).toBeLessThan(arch.y + 0.04);
        }
      }
    };

    // Curated outdoor entryway archways anchored to real fences, quarries, piers, bridges & causeways
    checkArchwayInMap('tutorial_island', TUTORIAL_BLUEPRINTS.tutorial_island.map);
    checkArchwayInMap('tutorial_grove', TUTORIAL_BLUEPRINTS.tutorial_grove.map);
    checkArchwayInMap('tutorial_ruins', TUTORIAL_BLUEPRINTS.tutorial_ruins.map);
    checkArchwayInMap('tutorial_harbor', TUTORIAL_BLUEPRINTS.tutorial_harbor.map);
    checkArchwayInMap('valenhold', OVERWORLD_BLUEPRINTS.valenhold.map);
    checkArchwayInMap('whisperwood', OVERWORLD_BLUEPRINTS.whisperwood.map);
    checkArchwayInMap('ironpeak', OVERWORLD_BLUEPRINTS.ironpeak.map);
    checkArchwayInMap('meadows', OVERWORLD_BLUEPRINTS.meadows.map);
    checkArchwayInMap('starlight_cove', OVERWORLD_BLUEPRINTS.starlight_cove.map);
    checkArchwayInMap('ruins', OVERWORLD_BLUEPRINTS.ruins.map);
    checkArchwayInMap('ashen_citadel', OVERWORLD_BLUEPRINTS.ashen_citadel.map);
    checkArchwayInMap('sunscorched_dunes', OVERWORLD_BLUEPRINTS.sunscorched_dunes.map);
    checkArchwayInMap('frostpeak_summit', OVERWORLD_BLUEPRINTS.frostpeak_summit.map);

    // Building interiors remain clean and cozy with zero freestanding floor archways
    for (const interiorId of [...Object.keys(INTERIOR_BLUEPRINTS), 'guild_hall']) {
      const interiorArches = (getZoneWorldProps(interiorId) ?? []).filter((p) => isArchwayPropKind(p.kind));
      expect(interiorArches, `Unexpected freestanding archway inside building interior ${interiorId}`).toHaveLength(0);
    }
  });

  it('guarantees every fishing_spot across all zones sits strictly on solid water (never grass/land) with a walkable shore/pier approach', () => {
    const allBlueprints = [
      ...Object.values(TUTORIAL_BLUEPRINTS),
      ...Object.values(OVERWORLD_BLUEPRINTS),
      ...Object.values(INTERIOR_BLUEPRINTS)
    ];
    let totalFishingSpots = 0;
    const cardinal = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ] as const;
    for (const bp of allBlueprints) {
      const { map } = bp;
      for (const node of map.resourceNodes ?? []) {
        if (node.kind !== 'fishing_spot') continue;
        totalFishingSpots++;
        const tile = map.tiles[node.y]?.[node.x];
        expect(tile, `Fishing spot ${node.id} in ${map.id} at (${node.x},${node.y}) is on '${tile}', not water!`).toBe(
          'water'
        );
        const waterAdj = cardinal.filter(([dx, dy]) => map.tiles[node.y + dy]?.[node.x + dx] === 'water').length;
        expect(
          waterAdj,
          `Fishing spot ${node.id} in ${map.id} at (${node.x},${node.y}) sits on a thin 1-water corner (waterAdj=${waterAdj}) that organic shore rounding can cover`
        ).toBeGreaterThanOrEqual(2);
        const approach = findBestResourceGatherSpot(map, node, map.spawnX, map.spawnY);
        expect(
          approach,
          `Fishing spot ${node.id} in ${map.id} has no walkable adjacent bank/pier tile`
        ).not.toBeNull();
        expect(isBoxWalkable(map, approach!.x, approach!.y)).toBe(true);
      }
    }
    expect(totalFishingSpots).toBeGreaterThanOrEqual(20);
  });

  it('blocks walking through every crafting station (including cauldron side mortar & vial rack, kitchen shelves/posts, forge mold bench, benches, quest props & wide props) with reachable approaches', () => {
    // 1. Valenhold Sanctuary Apothecary Alchemy Cauldron — West Mortar (-0.88t), Center Cauldron, East Vial Rack (+0.88t) all solid!
    const sanctuary = INTERIOR_BLUEPRINTS.valenhold_sanctuary.map;
    const cauldron = sanctuary.resourceNodes!.find((n) => n.kind === 'cauldron')!;
    expect(getResourceNodeColliders(cauldron).length).toBe(3);
    expect(isBoxWalkable(sanctuary, cauldron.x - 0.88, cauldron.y)).toBe(false); // West stone mortar pedestal
    expect(isBoxWalkable(sanctuary, cauldron.x, cauldron.y)).toBe(false); // Center bubbling cauldron
    expect(isBoxWalkable(sanctuary, cauldron.x + 0.88, cauldron.y)).toBe(false); // East glass potion vial rack
    expect(isBoxWalkable(sanctuary, cauldron.x, cauldron.y + 1.0)).toBe(true); // Front floor apron stays walkable!

    // 2. Glade Watch Campfire (Compact Field Kitchen) — left pergola post, oven & east serving shelf all solid!
    const ruins = TUTORIAL_BLUEPRINTS.tutorial_ruins.map;
    const gladeCamp = ruins.resourceNodes!.find((n) => n.kind === 'campfire')!;
    expect(isBoxWalkable(ruins, gladeCamp.x - 1.15, gladeCamp.y - 0.25)).toBe(false); // Left pergola timber post
    expect(isBoxWalkable(ruins, gladeCamp.x, gladeCamp.y)).toBe(false); // Hearth oven
    expect(isBoxWalkable(ruins, gladeCamp.x + 1.0, gladeCamp.y)).toBe(false); // East serving shelf
    expect(isBoxWalkable(ruins, gladeCamp.x, gladeCamp.y + 1.0)).toBe(true);

    // 3. Starfall Grove Fletching Bench & Outdoor Quarry Forge + Valenhold Shop Crafting Bench (no gap across Cast-Iron Mold Bench!)
    const grove = TUTORIAL_BLUEPRINTS.tutorial_grove.map;
    const fletch = grove.resourceNodes!.find((n) => n.kind === 'fletching_bench')!;
    const forge = grove.resourceNodes!.find((n) => n.kind === 'anvil')!;
    const vhShop = INTERIOR_BLUEPRINTS.valenhold_shop.map;
    const craft = vhShop.resourceNodes!.find((n) => n.kind === 'crafting_bench')!;
    expect(isBoxWalkable(grove, fletch.x, fletch.y)).toBe(false);
    expect(isBoxWalkable(vhShop, craft.x, craft.y)).toBe(false);
    expect(isBoxWalkable(grove, forge.x - 0.96, forge.y)).toBe(false); // West Cast-Iron Ingot Mold Bench!
    expect(isBoxWalkable(grove, forge.x - 1.5, forge.y)).toBe(false); // West Quench Barrel
    expect(isBoxWalkable(grove, forge.x + 1.5, forge.y)).toBe(false); // East Grindstone

    // 4. Ironpeak Blast Smelter — Left Pumping Bellows + Kiln + East Quench Barrel all solid!
    const ironpeak = OVERWORLD_BLUEPRINTS.ironpeak.map;
    const smelter = ironpeak.resourceNodes!.find((n) => n.kind === 'anvil' && n.tierId === 'smelter_t2')!;
    expect(isBoxWalkable(ironpeak, smelter.x - 1.15, smelter.y)).toBe(false); // Left pumping bellows
    expect(isBoxWalkable(ironpeak, smelter.x, smelter.y)).toBe(false);
    expect(isBoxWalkable(ironpeak, smelter.x + 1.44, smelter.y)).toBe(false); // East quench barrel

    // 5. Physical OSRS Quest World Props (braziers, flour sacks, bells, mortars, reliquaries solid; floor loose_board walkable)
    const allBlueprints = [
      ...Object.values(TUTORIAL_BLUEPRINTS),
      ...Object.values(OVERWORLD_BLUEPRINTS),
      ...Object.values(INTERIOR_BLUEPRINTS)
    ];
    const mapById = new Map(allBlueprints.map((b) => [b.map.id, b.map]));
    for (const qp of QUEST_WORLD_PROPS) {
      const m = mapById.get(qp.zoneId);
      if (!m) continue;
      if (qp.visualKind === 'loose_board') {
        expect(isBoxWalkable(m, qp.x, qp.y), `Floor loose_board ${qp.id} should remain walkable`).toBe(true);
      } else {
        expect(isBoxWalkable(m, qp.x, qp.y), `Quest prop ${qp.id} (${qp.visualKind}) should block walking through it`).toBe(false);
      }
    }

    // 6. Every solid crafting station across ALL zones must expose at least 1 collider AND have a walkable interact spot!
    const solidStationKinds = new Set([
      'cauldron',
      'campfire',
      'anvil',
      'rune_altar',
      'fletching_bench',
      'crafting_bench',
      'farm_plot',
      'ranch_pen',
      'wayfaring_course'
    ]);
    for (const bp of allBlueprints) {
      for (const node of bp.map.resourceNodes ?? []) {
        if (!solidStationKinds.has(node.kind)) continue;
        const boxes = getResourceNodeColliders(node);
        expect(boxes.length, `${bp.map.id}/${node.id} (${node.kind}) must have >=1 solid collider`).toBeGreaterThanOrEqual(1);
        const approach = findBestResourceGatherSpot(bp.map, node, node.x, node.y + 2);
        expect(approach, `${bp.map.id}/${node.id} (${node.kind}) has no reachable approach tile`).not.toBeNull();
        expect(
          Math.hypot(approach!.x - node.x, approach!.y - node.y),
          `${bp.map.id}/${node.id} approach spot out of interact range`
        ).toBeLessThanOrEqual(getResourceNodeInteractRange(node.kind));
      }
    }
  });
});
