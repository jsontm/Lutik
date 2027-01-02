import { describe, expect, it } from 'vitest';
import {
  COOKING_RECIPES,
  CRAFTING_RECIPES,
  FARM_PLOT_CATALOG,
  findBestResourceGatherSpot,
  GameWorld,
  HERBLORE_RECIPES,
  isBoxWalkable,
  isTileWalkable,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  RANCH_PEN_CATALOG,
  RUNE_IMBUE_DEFS,
  RUNECRAFTING_RECIPES,
  SLAYER_TASK_POOL,
  WAYFARING_OBSTACLES,
  type ServerMessage
} from '@lutik/shared';

describe('Era 2 Skilling Depth Parity (Lv.21–40)', () => {
  it('ships complete Era 2 Cooking, Herblore, Crafting, and Runecrafting Gear Imbue catalogs', () => {
    // 4 Era 2 Cooking recipes & buff meals
    const era2Meals = [
      'ironfang_timber_skillet',
      'bastion_honey_flatbread',
      'catacomb_herb_broth',
      'frontier_garrison_roast'
    ] as const;
    for (const id of era2Meals) {
      const tpl = ITEM_TEMPLATES[id];
      expect(tpl, `ITEM_TEMPLATES.${id}`).toBeDefined();
      expect(tpl.kind).toBe('consumable');
      const recipe = COOKING_RECIPES.find((r) => r.outputTemplateId === id);
      expect(recipe, `COOKING_RECIPES -> ${id}`).toBeDefined();
      expect(recipe!.reqLevel).toBeGreaterThanOrEqual(21);
      expect(recipe!.reqLevel).toBeLessThanOrEqual(40);
    }

    // 4 Era 2 Herblore brews
    const era2Brews = [
      'frontier_march_tonic',
      'ironfang_battle_draught',
      'barrow_purifier_elixir',
      'crypt_sage_infusion'
    ] as const;
    for (const id of era2Brews) {
      const tpl = ITEM_TEMPLATES[id];
      expect(tpl, `ITEM_TEMPLATES.${id}`).toBeDefined();
      expect(tpl.kind).toBe('consumable');
      const recipe = HERBLORE_RECIPES.find((r) => r.outputTemplateId === id);
      expect(recipe, `HERBLORE_RECIPES -> ${id}`).toBeDefined();
      expect(recipe!.reqLevel).toBeGreaterThanOrEqual(21);
      expect(recipe!.reqLevel).toBeLessThanOrEqual(40);
    }

    // 4 Era 2 Crafting gear pieces (valid EquipSlot including 'helm')
    const era2CraftGear = [
      { id: 'frontier_tracker_boots', slot: 'boots' },
      { id: 'barrow_silk_gloves', slot: 'gloves' },
      { id: 'ironfang_raider_cloak', slot: 'cape' },
      { id: 'catacomb_ruby_circlet', slot: 'helm' }
    ] as const;
    for (const { id, slot } of era2CraftGear) {
      const tpl = ITEM_TEMPLATES[id];
      expect(tpl, `ITEM_TEMPLATES.${id}`).toBeDefined();
      expect(tpl.kind).toBe('equipment');
      expect(tpl.slot).toBe(slot);
      const recipe = CRAFTING_RECIPES.find((r) => r.outputTemplateId === id);
      expect(recipe, `CRAFTING_RECIPES -> ${id}`).toBeDefined();
      expect(recipe!.reqLevel).toBeGreaterThanOrEqual(21);
      expect(recipe!.reqLevel).toBeLessThanOrEqual(40);
    }

    // 3 Era 2 Runecrafting Gear Imbues
    const era2Imbues = [
      'ironfang_fury_imbue_rune',
      'bastion_bulwark_imbue_rune',
      'catacomb_soul_imbue_rune'
    ] as const;
    for (const id of era2Imbues) {
      const tpl = ITEM_TEMPLATES[id];
      expect(tpl, `ITEM_TEMPLATES.${id}`).toBeDefined();
      expect(RUNE_IMBUE_DEFS[id], `RUNE_IMBUE_DEFS.${id}`).toBeDefined();
      const recipe = RUNECRAFTING_RECIPES.find((r) => r.outputTemplateId === id);
      expect(recipe, `RUNECRAFTING_RECIPES -> ${id}`).toBeDefined();
      expect(recipe!.reqLevel).toBeGreaterThanOrEqual(21);
      expect(recipe!.reqLevel).toBeLessThanOrEqual(40);
    }
  });

  it('places Era 2 Wayfaring circuits, Farm plot, Ranch pen, and field crafting stations on walkable map tiles', () => {
    // Frontier Bastion 3-post Wall-Run circuit + Bonechill Cairn Leap
    const bastionObstacles = ['wayfare_bastion_1', 'wayfare_bastion_2', 'wayfare_bastion_3'] as const;
    for (const obsId of bastionObstacles) {
      const def = WAYFARING_OBSTACLES[obsId];
      expect(def, `WAYFARING_OBSTACLES.${obsId}`).toBeDefined();
      expect(def.zoneId).toBe('frontier_outpost');
      const node = OVERWORLD_BLUEPRINTS.frontier_outpost.map.resourceNodes?.find((n) => n.id === obsId);
      expect(node, `frontier_outpost resourceNode ${obsId}`).toBeDefined();
      expect(isTileWalkable(OVERWORLD_BLUEPRINTS.frontier_outpost.map, node!.x, node!.y)).toBe(true);
      expect(findBestResourceGatherSpot(OVERWORLD_BLUEPRINTS.frontier_outpost.map, node!, node!.x, node!.y + 1.5)).not.toBeNull();
      expect(isBoxWalkable(OVERWORLD_BLUEPRINTS.frontier_outpost.map, def.destX, def.destY)).toBe(true);
    }

    const barrowsObs = WAYFARING_OBSTACLES.wayfare_barrows_chasm;
    expect(barrowsObs).toBeDefined();
    expect(barrowsObs.zoneId).toBe('bonechill_barrows');
    const barrowsNode = OVERWORLD_BLUEPRINTS.bonechill_barrows.map.resourceNodes?.find(
      (n) => n.id === 'wayfare_barrows_chasm'
    );
    expect(barrowsNode).toBeDefined();
    expect(isTileWalkable(OVERWORLD_BLUEPRINTS.bonechill_barrows.map, barrowsNode!.x, barrowsNode!.y)).toBe(true);
    expect(isBoxWalkable(OVERWORLD_BLUEPRINTS.bonechill_barrows.map, barrowsObs.destX, barrowsObs.destY)).toBe(true);

    // Timberlands Farm Plot & Field Cauldron
    const timberFarm = FARM_PLOT_CATALOG.farm_timberlands_clearing;
    expect(timberFarm).toBeDefined();
    expect(timberFarm.zoneId).toBe('ironfang_timberlands');
    const timberFarmNode = OVERWORLD_BLUEPRINTS.ironfang_timberlands.map.resourceNodes?.find(
      (n) => n.id === 'farm_timberlands_clearing'
    );
    expect(timberFarmNode).toBeDefined();
    expect(isTileWalkable(OVERWORLD_BLUEPRINTS.ironfang_timberlands.map, timberFarmNode!.x, timberFarmNode!.y)).toBe(
      true
    );

    const timberCauldron = OVERWORLD_BLUEPRINTS.ironfang_timberlands.map.resourceNodes?.find(
      (n) => n.id === 'cauldron_ironfang_timberlands'
    );
    expect(timberCauldron).toBeDefined();
    expect(isTileWalkable(OVERWORLD_BLUEPRINTS.ironfang_timberlands.map, timberCauldron!.x, timberCauldron!.y)).toBe(
      true
    );

    // Goblin Outpost Ranch Pen & Sunken Catacombs Arcane Altar
    const outpostPen = RANCH_PEN_CATALOG.ranch_goblin_outpost_pen;
    expect(outpostPen).toBeDefined();
    expect(outpostPen.zoneId).toBe('goblin_outpost');
    const outpostPenNode = OVERWORLD_BLUEPRINTS.goblin_outpost.map.resourceNodes?.find(
      (n) => n.id === 'ranch_goblin_outpost_pen'
    );
    expect(outpostPenNode).toBeDefined();
    expect(isTileWalkable(OVERWORLD_BLUEPRINTS.goblin_outpost.map, outpostPenNode!.x, outpostPenNode!.y)).toBe(true);

    const catacombsAltar = OVERWORLD_BLUEPRINTS.sunken_catacombs.map.resourceNodes?.find(
      (n) => n.id === 'altar_sunken_catacombs'
    );
    expect(catacombsAltar).toBeDefined();
    expect(isTileWalkable(OVERWORLD_BLUEPRINTS.sunken_catacombs.map, catacombsAltar!.x, catacombsAltar!.y)).toBe(true);
  });

  it('expands Era 2 Slayer pool to 12 tasks while preserving the 13-task Era 1 pool', () => {
    const era1Tasks = SLAYER_TASK_POOL.filter((t) => t.minHeroLevel <= 20);
    const era2Tasks = SLAYER_TASK_POOL.filter((t) => t.minHeroLevel >= 21 && t.minHeroLevel <= 40);
    expect(era1Tasks.length).toBe(13);
    expect(era2Tasks.length).toBe(12);
  });

  it('executes a full 3-post Frontier Bastion Wall-Run Wayfaring lap and awards XP + Wayfarer Mark', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.42);
    const sent: ServerMessage[] = [];
    const hero = await world.addPlayer('BastionRunner', 'ranger', (m) => sent.push(m));
    hero.level = 25;
    hero.skills.wayfaring.level = 25;
    hero.zoneId = 'frontier_outpost';

    const bastionMap = OVERWORLD_BLUEPRINTS.frontier_outpost.map;
    const posts = ['wayfare_bastion_1', 'wayfare_bastion_2', 'wayfare_bastion_3'].map(
      (id) => bastionMap.resourceNodes!.find((n) => n.id === id)!
    );
    const xpBefore = hero.skills.wayfaring.xp;
    const marksBefore = hero.inventory
      .filter((i) => i.templateId === 'wayfarer_mark')
      .reduce((acc, i) => acc + i.quantity, 0);

    let now = 10_000;
    for (const post of posts) {
      hero.x = post.x - 1;
      hero.y = post.y;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: post.id }, now);
      now += 8_000;
      world.tick(now);
    }

    const marksAfter = hero.inventory
      .filter((i) => i.templateId === 'wayfarer_mark')
      .reduce((acc, i) => acc + i.quantity, 0);
    expect(hero.skills.wayfaring.xp > xpBefore || hero.skills.wayfaring.level > 25).toBe(true);
    expect(marksAfter).toBeGreaterThan(marksBefore);
  });
});
