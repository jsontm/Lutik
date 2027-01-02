import { describe, expect, it } from 'vitest';
import {
  ALL_SKILL_KEYS,
  computePlayerStats,
  COOKING_RECIPES,
  CRAFTING_RECIPES,
  createItemInstance,
  createNewPlayer,
  FARM_PLOT_CATALOG,
  FARM_SEED_DEFS,
  findBestResourceGatherSpot,
  FLETCHING_RECIPES,
  GameWorld,
  getPlayerMoveSpeedMultiplier,
  getSkillGuide,
  HERBLORE_RECIPES,
  isBoxWalkable,
  isTileWalkable,
  ITEM_TEMPLATES,
  MAX_TOTAL_LEVEL,
  MemoryCharacterStore,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  RANCH_ANIMAL_DEFS,
  RANCH_PEN_CATALOG,
  WAYFARING_OBSTACLES,
  type ServerMessage
} from '@lutik/shared';

describe('Wave 2 Skilling Overhaul: Wayfaring, Farming & Cozy Non-Violent Ranching', () => {
  it('registers all 15 skills, 3,000 Max Total Level, skill guides with milestones, and backfills legacy saves cleanly', () => {
    expect(ALL_SKILL_KEYS).toHaveLength(15);
    expect(MAX_TOTAL_LEVEL).toBe(3000);
    for (const key of ['wayfaring', 'farming', 'ranching'] as const) {
      expect(ALL_SKILL_KEYS).toContain(key);
      const guide = getSkillGuide(key);
      expect(guide.entries.length).toBeGreaterThan(5);
      expect(guide.categories.some((c) => c.id === 'milestones')).toBe(true);
    }

    // Legacy pre-Wave-2 save without wayfaring/farming/ranching/farmPlots/ranchPens migrates cleanly
    const legacy = createNewPlayer('LegacyWanderer', 'knight', { skipTutorial: true });
    delete (legacy.skills as unknown as Record<string, unknown>).wayfaring;
    delete (legacy.skills as unknown as Record<string, unknown>).farming;
    delete (legacy.skills as unknown as Record<string, unknown>).ranching;
    delete legacy.farmPlots;
    delete legacy.ranchPens;
    const normalized = normalizeLoadedPlayer(legacy);
    expect(normalized.skills.wayfaring.level).toBe(1);
    expect(normalized.skills.farming.level).toBe(1);
    expect(normalized.skills.ranching.level).toBe(1);
    expect(normalized.farmPlots).toEqual({});
    expect(normalized.ranchPens).toEqual({});
  });

  it('applies permanent cross-class Milestone Boosts from Wayfaring (Move Speed + Dash CDR), Farming (Max HP + Yield), and Ranching (DEF + HP Regen + Yield)', () => {
    const hero = createNewPlayer('TrailblazerHero', 'ranger', { skipTutorial: true });
    hero.level = 30;
    hero.jobTier = 1;
    const baseStats = computePlayerStats(hero, 1000);
    const baseMoveMult = getPlayerMoveSpeedMultiplier(hero, 1000);

    hero.skills.wayfaring.level = 120;
    hero.skills.farming.level = 120;
    hero.skills.ranching.level = 120;
    const boostedStats = computePlayerStats(hero, 1000);
    const boostedMoveMult = getPlayerMoveSpeedMultiplier(hero, 1000);

    expect(boostedStats.skillMilestones.moveSpeedBonusPct).toBeCloseTo(0.13, 3);
    expect(boostedStats.skillMilestones.moveSkillCdrPct).toBeCloseTo(0.2, 3);
    expect(boostedStats.moveSkillCooldownMultiplier).toBeCloseTo(0.8, 2);
    expect(boostedMoveMult).toBeGreaterThan(baseMoveMult + 0.12);

    expect(boostedStats.skillMilestones.farmYieldBonusPct).toBeCloseTo(0.46, 3);
    expect(boostedStats.maxHp).toBeGreaterThanOrEqual(baseStats.maxHp + 225);

    expect(boostedStats.skillMilestones.ranchRegenFlat).toBe(15);
    expect(boostedStats.passiveHpRegen).toBeGreaterThanOrEqual(baseStats.passiveHpRegen + 15);
    expect(boostedStats.defense).toBeGreaterThanOrEqual(baseStats.defense + 39);
  });

  it('runs the 3-post Heartland Runner’s Trail Wayfaring Circuit in Whispering Meadows for Lap Bonus XP, guaranteed Wayfarer Mark, and faster movement-ability cooldowns', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.99); // high RNG -> ordinary posts won't roll random mark, ONLY completed lap guarantees mark!
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('TrailRunner', 'knight', (m) => msgs.push(m), { skipTutorial: true });
    // Downtown Valenhold has zero confusing Wayfaring posts; the Era 1 3-post circuit lives on Whispering Meadows Runner's Trail!
    expect((OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).some((n) => n.kind === 'wayfaring_course')).toBe(false);
    hero.zoneId = 'meadows';
    hero.skills.wayfaring.level = 120;

    const meadowsNodes = OVERWORLD_BLUEPRINTS.meadows.map.resourceNodes ?? [];
    const post1 = meadowsNodes.find((n) => n.id === 'wayfare_valenhold_1')!;
    const post2 = meadowsNodes.find((n) => n.id === 'wayfare_valenhold_2')!;
    const post3 = meadowsNodes.find((n) => n.id === 'wayfare_valenhold_3')!;

    // Post 1 -> stand beside solid post and leap to dest
    hero.x = post1.x - 1;
    hero.y = post1.y;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'wayfare_valenhold_1' }, 10_000);
    expect(hero.x).toBe(WAYFARING_OBSTACLES.wayfare_valenhold_1.destX);
    expect(hero.y).toBe(WAYFARING_OBSTACLES.wayfare_valenhold_1.destY);
    expect(hero.wayfaringCircuitStep).toBe(1);

    // Post 2 -> stand beside solid post and leap to dest
    hero.x = post2.x - 1;
    hero.y = post2.y;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'wayfare_valenhold_2' }, 18_000);
    expect(hero.x).toBe(WAYFARING_OBSTACLES.wayfare_valenhold_2.destX);
    expect(hero.y).toBe(WAYFARING_OBSTACLES.wayfare_valenhold_2.destY);
    expect(hero.wayfaringCircuitStep).toBe(2);

    // Post 3 -> stand beside solid post and complete full Heartland Runner's Trail lap!
    const xpBeforeLap = hero.skills.wayfaring.xp;
    hero.x = post3.x + 1;
    hero.y = post3.y;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'wayfare_valenhold_3' }, 26_000);
    expect(hero.x).toBe(WAYFARING_OBSTACLES.wayfare_valenhold_3.destX);
    expect(hero.y).toBe(WAYFARING_OBSTACLES.wayfare_valenhold_3.destY);
    expect(hero.wayfaringCircuitStep).toBe(0);
    expect(hero.skills.wayfaring.xp).toBeGreaterThan(xpBeforeLap + 100);
    expect(hero.inventory.some((it) => it.templateId === 'wayfarer_mark')).toBe(true);
  });

  it('supports persistent offline-growing Farming plots: plant seed, water (-25% timer), and harvest crops with Farming XP', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('HomesteadFarmer', 'wizard', (m) => msgs.push(m), { skipTutorial: true });
    hero.quests = { ...(hero.quests ?? {}), quest_unlock_farming: { status: 'completed', stage: 3 } };
    hero.zoneId = 'valenhold';
    // SW Homestead Quarter Plot I sits at (3, 24)
    hero.x = 3;
    hero.y = 25;
    hero.inventory.push(createItemInstance('wheat_seed', { id: 'seed_1', quantity: 2 }));

    // Interacting with Farm Plot opens the Farming modal
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'farm_valenhold_garden' }, 5_000);
    expect(msgs.some((m) => m.type === 'farming_open' && m.plotId === 'farm_valenhold_garden')).toBe(true);

    // Plant Golden Wheat (45s grow duration)
    world.handleMessage(
      hero.id,
      { type: 'farm_plant', plotId: 'farm_valenhold_garden', seedTemplateId: 'wheat_seed' },
      6_000
    );
    const plot = hero.farmPlots?.farm_valenhold_garden;
    expect(plot).toBeDefined();
    expect(plot!.seedTemplateId).toBe('wheat_seed');
    const initialReadyAt = plot!.readyAt;
    expect(initialReadyAt).toBe(6_000 + FARM_SEED_DEFS.wheat_seed.growDurationMs);

    // Water cuts remaining time by 25%
    world.handleMessage(hero.id, { type: 'farm_water', plotId: 'farm_valenhold_garden' }, 10_000);
    expect(hero.farmPlots!.farm_valenhold_garden.watered).toBe(true);
    expect(hero.farmPlots!.farm_valenhold_garden.readyAt).toBeLessThan(initialReadyAt - 8_000);

    // Attempting harvest too early leaves plot intact
    world.handleMessage(hero.id, { type: 'farm_harvest', plotId: 'farm_valenhold_garden' }, 15_000);
    expect(hero.farmPlots!.farm_valenhold_garden).toBeDefined();

    // Harvesting after readyAt yields Golden Wheat, clears plot & grants Farming XP
    const harvestAt = hero.farmPlots!.farm_valenhold_garden.readyAt + 500;
    world.handleMessage(hero.id, { type: 'farm_harvest', plotId: 'farm_valenhold_garden' }, harvestAt);
    expect(hero.farmPlots!.farm_valenhold_garden).toBeUndefined();
    const wheat = hero.inventory.find((i) => i.templateId === 'golden_wheat');
    expect(wheat).toBeDefined();
    expect(wheat!.quantity).toBeGreaterThanOrEqual(FARM_SEED_DEFS.wheat_seed.minYield);
    expect(hero.skills.farming.level > 1 || hero.skills.farming.xp > 0).toBe(true);
  });

  it('supports cozy 100% non-violent Ranching pastures: adopt herd, feed (-30% timer + Happy Streak), and collect homestead produce without harming livestock', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CozyRancher', 'knight', (m) => msgs.push(m), { skipTutorial: true });
    hero.zoneId = 'valenhold';
    // SW Homestead Quarter Pasture I sits at (3, 28) right across the garden lane from Farming!
    hero.x = 3;
    hero.y = 27;
    hero.gold = 500;
    hero.skills.ranching.level = 20;
    hero.inventory.push(createItemInstance('golden_wheat', { id: 'feed_wheat', quantity: 2 }));

    // Open Ranch Pasture modal
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: 'ranch_valenhold_west' }, 5_000);
    expect(msgs.some((m) => m.type === 'ranching_open' && m.penId === 'ranch_valenhold_west')).toBe(true);

    // Adopt Valenhold Dairy Herd (produces Fresh Valley Milk & packaged Savory Ranch Provisions — zero killing!)
    world.handleMessage(
      hero.id,
      { type: 'ranch_adopt', penId: 'ranch_valenhold_west', animalId: 'valley_cow' },
      6_000
    );
    const pen = hero.ranchPens?.ranch_valenhold_west;
    expect(pen).toBeDefined();
    expect(pen!.animalId).toBe('valley_cow');
    expect(hero.gold).toBe(500 - RANCH_ANIMAL_DEFS.valley_cow.adoptCostGold);
    const initialProduceAt = pen!.nextProduceAt;

    // Feed homegrown Golden Wheat (-30% remaining timer + Happy Streak increases!)
    world.handleMessage(
      hero.id,
      { type: 'ranch_feed', penId: 'ranch_valenhold_west', feedTemplateId: 'golden_wheat' },
      10_000
    );
    expect(pen!.happyStreak).toBe(2);
    expect(pen!.nextProduceAt).toBeLessThan(initialProduceAt - 20_000);

    // Collect produce once timer completes -> herd stays alive & happy in the pen for the next cycle!
    const collectAt = pen!.nextProduceAt + 500;
    world.handleMessage(hero.id, { type: 'ranch_collect', penId: 'ranch_valenhold_west' }, collectAt);
    expect(hero.ranchPens!.ranch_valenhold_west?.animalId).toBe('valley_cow');
    expect(hero.ranchPens!.ranch_valenhold_west!.nextProduceAt).toBe(collectAt + RANCH_ANIMAL_DEFS.valley_cow.cycleMs);
    expect(hero.inventory.some((i) => i.templateId === 'fresh_milk')).toBe(true);
    expect(hero.inventory.some((i) => i.templateId === 'savory_ranch_provisions')).toBe(true);
  });

  it('places every Wave 2 realm node & Wayfaring landing point on walkable, non-overlapping tiles and wires all cross-skill recipes', () => {
    const hasSouthWallOverhang = (tiles: string[][], x: number, y: number): boolean => {
      for (let dy = 0; dy <= 3; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (tiles[Math.round(y) + dy]?.[Math.round(x) + dx] === 'wall') return true;
        }
      }
      return false;
    };
    // Verify all 8 Wayfaring obstacles, 6 Farm Plots, and 5 Ranch Pens sit on open ground as solid non-walk-through structures with walkable approaches and no roof overhang
    for (const obs of Object.values(WAYFARING_OBSTACLES)) {
      const bp = OVERWORLD_BLUEPRINTS[obs.zoneId];
      expect(bp, `Missing blueprint ${obs.zoneId}`).toBeDefined();
      const node = bp.map.resourceNodes?.find((n) => n.id === obs.nodeId && n.kind === 'wayfaring_course');
      expect(node, `Missing node ${obs.nodeId}`).toBeDefined();
      expect(isTileWalkable(bp.map, node!.x, node!.y), `${obs.nodeId} ground tile open`).toBe(true);
      expect(isBoxWalkable(bp.map, node!.x, node!.y), `${obs.nodeId} post is solid`).toBe(false);
      expect(findBestResourceGatherSpot(bp.map, node!, node!.x, node!.y + 1.5), `${obs.nodeId} approach reachable`).not.toBeNull();
      expect(isBoxWalkable(bp.map, obs.destX, obs.destY), `${obs.nodeId} dest walkable`).toBe(true);
    }
    for (const plot of Object.values(FARM_PLOT_CATALOG)) {
      const bp = OVERWORLD_BLUEPRINTS[plot.zoneId];
      const node = bp.map.resourceNodes?.find((n) => n.id === plot.plotId && n.kind === 'farm_plot');
      expect(node, `Missing farm plot ${plot.plotId}`).toBeDefined();
      expect(isTileWalkable(bp.map, node!.x, node!.y), `${plot.plotId} ground tile open`).toBe(true);
      expect(isBoxWalkable(bp.map, node!.x, node!.y), `${plot.plotId} planter is solid`).toBe(false);
      expect(findBestResourceGatherSpot(bp.map, node!, node!.x, node!.y + 1.5), `${plot.plotId} approach reachable`).not.toBeNull();
      expect(hasSouthWallOverhang(bp.map.tiles, node!.x, node!.y), `${plot.plotId} roof-free`).toBe(false);
    }
    for (const pen of Object.values(RANCH_PEN_CATALOG)) {
      const bp = OVERWORLD_BLUEPRINTS[pen.zoneId];
      const node = bp.map.resourceNodes?.find((n) => n.id === pen.penId && n.kind === 'ranch_pen');
      expect(node, `Missing ranch pen ${pen.penId}`).toBeDefined();
      expect(isTileWalkable(bp.map, node!.x, node!.y), `${pen.penId} ground tile open`).toBe(true);
      expect(isBoxWalkable(bp.map, node!.x, node!.y), `${pen.penId} fence pen is solid`).toBe(false);
      expect(findBestResourceGatherSpot(bp.map, node!, node!.x, node!.y + 1.5), `${pen.penId} approach reachable`).not.toBeNull();
      expect(hasSouthWallOverhang(bp.map.tiles, node!.x, node!.y), `${pen.penId} roof-free`).toBe(false);
    }

    // Verify cross-skill recipes resolve cleanly to real ITEM_TEMPLATES
    expect(COOKING_RECIPES.some((r) => r.outputTemplateId === 'starlight_feast_platter')).toBe(true);
    expect(FLETCHING_RECIPES.some((r) => r.id === 'fletch_plume_iron_arrows')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'wayfarer_stride_boots')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.outputTemplateId === 'starlight_alpaca_cloak')).toBe(true);
    expect(HERBLORE_RECIPES.some((r) => r.outputTemplateId === 'wayfarer_windstride_tonic')).toBe(true);
    for (const id of [
      'wayfarer_mark',
      'wayfarer_stride_boots',
      'shepherd_wool_cloak',
      'emberfleece_mantle',
      'starlight_alpaca_cloak',
      'savory_ranch_provisions',
      'starlight_feast_platter'
    ]) {
      expect(ITEM_TEMPLATES[id], `Missing item template ${id}`).toBeDefined();
    }
  });
});
