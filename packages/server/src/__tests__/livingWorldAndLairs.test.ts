import { describe, expect, it } from 'vitest';
import {
  GameWorld,
  LAIR_BLUEPRINTS,
  LAIR_PARENT_ZONE,
  MemoryCharacterStore,
  NPC_CHARACTER_SCRIPTS,
  OVERWORLD_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  TUTORIAL_ISLAND_BLUEPRINT,
  findPath,
  isBoxWalkable,
  isPointInPortal
} from '@lutik/shared';
import type { ServerMessage } from '@lutik/shared';

describe('Living World Overhaul — Natural Borders, Mixed Choppable Trees, 7 Micro-Lairs & Wild Quest NPCs', () => {
  it('eliminates monotonous tree-wall perimeter borders across all overworld zones & Starfall Isle', () => {
    const mapsToCheck = [
      ...Object.values(OVERWORLD_BLUEPRINTS).map((bp) => bp.map),
      TUTORIAL_ISLAND_BLUEPRINT.map
    ];
    for (const map of mapsToCheck) {
      let perimeterTrees = 0;
      for (let x = 0; x < map.width; x++) {
        if (map.tiles[0][x] === 'tree') perimeterTrees++;
        if (map.tiles[map.height - 1][x] === 'tree') perimeterTrees++;
      }
      for (let y = 0; y < map.height; y++) {
        if (map.tiles[y][0] === 'tree') perimeterTrees++;
        if (map.tiles[y][map.width - 1] === 'tree') perimeterTrees++;
      }
      expect(perimeterTrees, `${map.id} must not use artificial tree-wall perimeter borders`).toBe(0);
    }
  });

  it('populates Heartland zones with lively mixed choppable tree species while preserving biome progression', () => {
    const meadowsTrees = (OVERWORLD_BLUEPRINTS.meadows.map.resourceNodes ?? []).filter((n) => n.kind === 'tree');
    expect(meadowsTrees.length).toBeGreaterThanOrEqual(15);
    const meadowsTiers = new Set(meadowsTrees.map((t) => t.tierId));
    expect(meadowsTiers.has('oak_tree')).toBe(true);
    expect(meadowsTiers.has('birch_tree')).toBe(true);
    expect(meadowsTiers.has('willow_tree')).toBe(true);
    // Meadows keeps beginner progression fair — no OP high-tier Elderwood/Ashen trees
    expect(meadowsTiers.has('elderwood_tree')).toBe(false);
    expect(meadowsTiers.has('ashen_tree')).toBe(false);

    // Higher-tier woods introduce Elderwood & rare Ashen timber
    const blightTrees = (OVERWORLD_BLUEPRINTS.blightwood_glade.map.resourceNodes ?? []).filter((n) => n.kind === 'tree');
    const blightTiers = new Set(blightTrees.map((t) => t.tierId));
    expect(blightTiers.has('elderwood_tree')).toBe(true);
    expect(blightTiers.has('ashen_tree')).toBe(true);

    // Starfall Isle now has choppable beginner oak trees & ocean shoreline
    const tutTrees = (TUTORIAL_ISLAND_BLUEPRINT.map.resourceNodes ?? []).filter((n) => n.kind === 'tree');
    expect(tutTrees.length).toBe(4);
    expect(TUTORIAL_ISLAND_BLUEPRINT.map.tiles[0][0]).toBe('water');
  });

  it('validates all 10 enterable micro-lairs (7 Era 1 + 3 Era 2) for reachable entrances, walkable interiors, zero bounce-back, and modest resource balance', () => {
    const lairEntries = Object.entries(LAIR_BLUEPRINTS);
    expect(lairEntries.length).toBe(16);

    for (const [lairId, lairBp] of lairEntries) {
      const parentId = LAIR_PARENT_ZONE[lairId];
      expect(parentId, `${lairId} parent mapping`).toBeTruthy();
      const parentBp = OVERWORLD_BLUEPRINTS[parentId];
      expect(parentBp, `${lairId} parent blueprint ${parentId}`).toBeTruthy();

      // 1. Parent zone has a reachable lair entrance portal
      const entrance = parentBp.map.portals.find((p) => p.targetZoneId === lairId && p.style === 'lair');
      expect(entrance, `${parentId} has style='lair' entrance to ${lairId}`).toBeTruthy();

      const entryPath = findPath(parentBp.map, parentBp.map.spawnX, parentBp.map.spawnY, entrance!.x, entrance!.y);
      expect(entryPath.length, `${parentId} spawn -> ${lairId} entrance path`).toBeGreaterThan(0);

      // 2. Entrance lands walkable inside the lair with ZERO bounce-back on the exit portal
      expect(lairBp.map.isInterior).toBe(true);
      expect(lairBp.map.isSafeZone).toBe(false);
      expect(isBoxWalkable(lairBp.map, entrance!.targetX, entrance!.targetY), `${lairId} entry landing walkable`).toBe(true);
      const exitPortal = lairBp.map.portals.find((p) => p.targetZoneId === parentId && p.style === 'lair');
      expect(exitPortal, `${lairId} has reciprocal exit portal to ${parentId}`).toBeTruthy();
      expect(
        isPointInPortal(entrance!.targetX, entrance!.targetY, exitPortal!),
        `${lairId} entry must not bounce back into exit`
      ).toBe(false);

      // 3. Exit lands walkable back in parent zone with ZERO bounce-back into the entrance!
      expect(
        isBoxWalkable(parentBp.map, exitPortal!.targetX, exitPortal!.targetY),
        `${lairId} exit landing (${exitPortal!.targetX},${exitPortal!.targetY}) walkable in ${parentId}`
      ).toBe(true);
      expect(
        isPointInPortal(exitPortal!.targetX, exitPortal!.targetY, entrance!),
        `${lairId} exit must not bounce back into ${entrance!.id}`
      ).toBe(false);

      // 4. Every monster spawn inside the lair is walkable & reachable from entry spawn
      expect(lairBp.spawns.length, `${lairId} has healthy farming pack`).toBeGreaterThanOrEqual(5);
      expect(lairBp.spawns.length, `${lairId} stays cozy, not overcrowded`).toBeLessThanOrEqual(8);
      for (const sp of lairBp.spawns) {
        expect(isBoxWalkable(lairBp.map, sp.x, sp.y), `${lairId} monster ${sp.templateId} (${sp.x},${sp.y}) walkable`).toBe(true);
        const mp = findPath(lairBp.map, entrance!.targetX, entrance!.targetY, sp.x, sp.y);
        expect(mp.length, `${lairId} monster ${sp.templateId} reachable`).toBeGreaterThan(0);
      }

      // 5. Resource nodes inside lairs stay modest (1-2 flavor nodes) and A*-reachable
      const nodes = lairBp.map.resourceNodes ?? [];
      expect(nodes.length).toBeGreaterThanOrEqual(1);
      expect(nodes.length).toBeLessThanOrEqual(2);
      for (const node of nodes) {
        const adj = [
          [node.x + 1, node.y],
          [node.x - 1, node.y],
          [node.x, node.y + 1],
          [node.x, node.y - 1]
        ].filter(([nx, ny]) => isBoxWalkable(lairBp.map, nx, ny));
        expect(adj.length, `${lairId}:${node.id} has walkable adjacent tile`).toBeGreaterThan(0);
        const [ax, ay] = adj[0]!;
        const np = findPath(lairBp.map, entrance!.targetX, entrance!.targetY, ax, ay);
        expect(np.length, `${lairId}:${node.id} reachable from entry`).toBeGreaterThan(0);
      }
    }
  });

  it('wires all 5 wild overworld quest NPCs with conversations, valid micro-lair quests, and live GameWorld lair entry/exit', async () => {
    const wildNpcs: Array<{ npcId: string; zoneId: string; questId: string; lairId: string }> = [
      { npcId: 'npc_miller_tobias', zoneId: 'meadows', questId: 'quest_lair_mill_cellar', lairId: 'lair_mill_cellar' },
      { npcId: 'npc_prospector_durn', zoneId: 'ironpeak', questId: 'quest_lair_prospector_shaft', lairId: 'lair_prospector_shaft' },
      { npcId: 'npc_scout_mara', zoneId: 'sunbrook_crossing', questId: 'quest_lair_goblin_hut', lairId: 'lair_goblin_hut' },
      { npcId: 'npc_ranger_kaelen', zoneId: 'briarwood_thicket', questId: 'quest_lair_spider_hollow', lairId: 'lair_spider_hollow' },
      { npcId: 'npc_warden_sylvi', zoneId: 'blightwood_outskirts', questId: 'quest_lair_blight_burrow', lairId: 'lair_blight_burrow' }
    ];

    for (const entry of wildNpcs) {
      const bp = OVERWORLD_BLUEPRINTS[entry.zoneId];
      const npc = bp.map.npcs.find((n) => n.id === entry.npcId);
      expect(npc, `${entry.npcId} present in ${entry.zoneId}`).toBeTruthy();
      expect(isBoxWalkable(bp.map, npc!.x, npc!.y), `${entry.npcId} stands on walkable ground`).toBe(true);
      expect(NPC_CHARACTER_SCRIPTS[entry.npcId]?.firstMeeting.length).toBeGreaterThan(0);
      expect(NPC_CHARACTER_SCRIPTS[entry.npcId]?.casualChat.length).toBeGreaterThan(0);

      const q = QUEST_DEFINITIONS[entry.questId];
      expect(q, `Quest ${entry.questId} exists`).toBeTruthy();
      expect(q.startNpcId).toBe(entry.npcId);
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${entry.questId}`]).toBeDefined();
      const lastStage = q.stages[q.stages.length - 1]!;
      expect(QUEST_CONVERSATION_SCRIPTS[`stage:${entry.questId}:${lastStage.id}`]).toBeDefined();
    }

    // Live end-to-end GameWorld test: enter Old Mill Cellar from Meadows, verify live monsters, then exit cleanly back to Meadows!
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('LairExplorer', 'knight', (m) => msgs.push(m));
    hero.level = 5;

    // Walk east out of Valenhold into Whispering Meadows
    hero.x = 42.5;
    hero.y = 16;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_to_meadows' }, 1000);
    expect(hero.zoneId).toBe('meadows');

    // Step up to Old Mill Cellar entrance inside the Watchtower Ruins stone courtyard and enter
    const millPortal = OVERWORLD_BLUEPRINTS.meadows.map.portals.find((p) => p.id === 'portal_enter_lair_mill_cellar')!;
    hero.x = millPortal.x;
    hero.y = millPortal.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_enter_lair_mill_cellar' }, 2500);
    expect(hero.zoneId).toBe('lair_mill_cellar');

    msgs.length = 0;
    world.tick(2600);
    const lairState = [...msgs].reverse().find((m) => m.type === 'state');
    expect(lairState && lairState.type === 'state' ? lairState.snapshot.monsters.length : 0).toBe(6);

    // Walk to south exit doorway and return to Whispering Meadows cleanly
    hero.x = 9.5;
    hero.y = 14.3;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: 'portal_exit_lair_mill_cellar' }, 4500);
    expect(hero.zoneId).toBe('meadows');
    expect(hero.y).toBeGreaterThan(17);
  });
});
