import { describe, expect, it } from 'vitest';
import {
  computeStationCraftDurationMs,
  COOKING_RECIPES,
  createItemInstance,
  GameWorld,
  getHerbloreRecipeDurationMs,
  getRunecraftingRecipeDurationMs,
  getSmithingRecipeDurationMs,
  HERBLORE_RECIPES,
  INTERIOR_BLUEPRINTS,
  MAX_STATION_CRAFT_BATCH,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  RUNECRAFTING_RECIPES,
  SMITHING_RECIPES,
  type ServerMessage
} from '@lutik/shared';

describe('Timed AFK station crafting (Cooking, Smithing, Herblore, Runecrafting)', () => {
  it('scales station craft durations with Relative Mastery while staying genuinely unhurried', () => {
    const perchRecipe = COOKING_RECIPES.find((r) => r.id === 'cook_grilled_perch')!;
    const perchBase = perchRecipe.cookDurationMs;
    const novicePerch = computeStationCraftDurationMs(perchBase, 1, 1);
    const skilledPerch = computeStationCraftDurationMs(perchBase, 11, 1);
    const masterPerch = computeStationCraftDurationMs(perchBase, 25, 1);

    expect(perchBase).toBeGreaterThanOrEqual(5000);
    expect(novicePerch).toBeGreaterThan(skilledPerch);
    expect(skilledPerch).toBeGreaterThan(masterPerch);
    expect(novicePerch).toBeGreaterThanOrEqual(6000);
    expect(masterPerch).toBeGreaterThanOrEqual(4200);

    const bronzeRecipe = SMITHING_RECIPES.find((r) => r.id === 'smelt_bronze_bar')!;
    const bronzeBase = getSmithingRecipeDurationMs(bronzeRecipe);
    expect(computeStationCraftDurationMs(bronzeBase, 1, 1)).toBeGreaterThanOrEqual(5800);
    expect(computeStationCraftDurationMs(bronzeBase, 40, 1)).toBeGreaterThanOrEqual(4200);

    // Forged weapons & armor take slightly longer to hammer/quench/grind and grant markedly higher leveling XP than bar smelting!
    const bronzeSword = SMITHING_RECIPES.find((r) => r.id === 'smith_starfall_bronze_sword')!;
    const mithrilBar = SMITHING_RECIPES.find((r) => r.id === 'smelt_mithril_bar')!;
    const mithrilBlade = SMITHING_RECIPES.find((r) => r.id === 'smith_mithril_warblade')!;
    expect(getSmithingRecipeDurationMs(bronzeSword)).toBeGreaterThan(bronzeBase);
    expect(bronzeSword.xp).toBeGreaterThanOrEqual(Math.round(bronzeRecipe.xp * 2));
    expect(mithrilBlade.xp).toBeGreaterThanOrEqual(Math.round(mithrilBar.xp * 1.7));

    const brewRecipe = HERBLORE_RECIPES.find((r) => r.id === 'brew_elixir_might')!;
    const brewBase = getHerbloreRecipeDurationMs(brewRecipe);
    expect(computeStationCraftDurationMs(brewBase, 1, 1)).toBeGreaterThanOrEqual(6000);

    const runeRecipe = RUNECRAFTING_RECIPES.find((r) => r.id === 'craft_waystone_rune')!;
    const runeBase = getRunecraftingRecipeDurationMs(runeRecipe);
    expect(computeStationCraftDurationMs(runeBase, 1, 1)).toBeGreaterThanOrEqual(6000);

    expect(MAX_STATION_CRAFT_BATCH).toBeGreaterThanOrEqual(40);
  });

  it('cooks a multi-item AFK batch one dish at a time without instant rewards at t=0', async () => {
    const store = new MemoryCharacterStore();
    // High RNG avoids Lv.1 cooking burn so all 3 dishes succeed cleanly
    const world = new GameWorld(store, () => 0.95);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('SlowChef', 'knight', (m) => msgs.push(m));

    const vhFire = (INTERIOR_BLUEPRINTS.valenhold_bakery.map.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    hero.zoneId = 'valenhold_bakery';
    hero.x = vhFire.x;
    hero.y = vhFire.y + 1;
    hero.skills.cooking.level = 1;
    hero.inventory.push(createItemInstance('raw_perch', { id: 'raw_1', quantity: 1 }));
    hero.inventory.push(createItemInstance('raw_perch', { id: 'raw_2', quantity: 1 }));
    hero.inventory.push(createItemInstance('raw_perch', { id: 'raw_3', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'log_1', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'log_2', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'log_3', quantity: 1 }));

    const t0 = 2000;
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 3 }, t0);

    // At t=0: hero is visibly cooking item 1/3, zero dishes awarded yet, raw materials still held until finish!
    expect(hero.activeSkill).toBe('cooking');
    expect(hero.skillBatchIndex).toBe(1);
    expect(hero.skillBatchTotal).toBe(3);
    expect(hero.inventory.filter((i) => i.templateId === 'grilled_perch')).toHaveLength(0);
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch')).toHaveLength(3);

    const firstDoneAt = hero.skillAnimUntil!;
    expect(firstDoneAt - t0).toBeGreaterThanOrEqual(6000);

    // Mid-cycle tick still awards nothing
    world.tick(t0 + 4000);
    expect(hero.inventory.filter((i) => i.templateId === 'grilled_perch')).toHaveLength(0);
    expect(hero.activeSkill).toBe('cooking');
    expect(hero.skillBatchIndex).toBe(1);

    // Dish 1 completes -> automatically starts dish 2/3 AFK!
    const t1 = firstDoneAt + 20;
    world.tick(t1);
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBe(1);
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch')).toHaveLength(2);
    expect(hero.activeSkill).toBe('cooking');
    expect(hero.skillBatchIndex).toBe(2);
    expect(hero.skillBatchTotal).toBe(3);

    // Dish 2 completes -> automatically starts dish 3/3 AFK!
    const t2 = hero.skillAnimUntil! + 20;
    world.tick(t2);
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBe(2);
    expect(hero.activeSkill).toBe('cooking');
    expect(hero.skillBatchIndex).toBe(3);
    expect(hero.skillBatchTotal).toBe(3);

    // Dish 3 completes -> queue finishes cleanly and clears activeSkill & batch counters
    const t3 = hero.skillAnimUntil! + 20;
    world.tick(t3);
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBe(3);
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch')).toHaveLength(0);
    expect(hero.activeSkill).toBeNull();
    expect(hero.skillBatchIndex).toBeNull();
    expect(hero.skillBatchTotal).toBeNull();
  });

  it('preserves remaining unconsumed ingredients when a player cancels or walks away mid-batch', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.95);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('CancelChef', 'knight', (m) => msgs.push(m));

    const vhFire = (INTERIOR_BLUEPRINTS.valenhold_bakery.map.resourceNodes ?? []).find((n) => n.kind === 'campfire')!;
    hero.zoneId = 'valenhold_bakery';
    hero.x = vhFire.x;
    hero.y = vhFire.y + 1;
    hero.inventory.push(createItemInstance('raw_perch', { id: 'cp1', quantity: 1 }));
    hero.inventory.push(createItemInstance('raw_perch', { id: 'cp2', quantity: 1 }));
    hero.inventory.push(createItemInstance('raw_perch', { id: 'cp3', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'cl1', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'cl2', quantity: 1 }));
    hero.inventory.push(createItemInstance('oak_log', { id: 'cl3', quantity: 1 }));

    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 3 }, 3000);
    const firstDone = hero.skillAnimUntil! + 20;
    world.tick(firstDone);

    // Dish 1 finished; now mid-way through Dish 2 -> player presses Cancel
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBe(1);
    expect(hero.skillBatchIndex).toBe(2);

    world.handleMessage(hero.id, { type: 'woodcut_cancel' }, firstDone + 1500);
    expect(hero.activeSkill).toBeNull();
    expect(hero.skillBatchIndex).toBeNull();
    expect(hero.skillBatchTotal).toBeNull();

    // Ticking far into the future awards no extra dishes, and the remaining 2 raw perch & logs stay intact!
    world.tick(firstDone + 30_000);
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBe(1);
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch')).toHaveLength(2);
    expect(hero.inventory.filter((i) => i.templateId === 'oak_log')).toHaveLength(2);

    // Walking away via move_to also cleanly interrupts an active batch without losing ingredients
    world.handleMessage(hero.id, { type: 'cook_recipe', recipeId: 'cook_grilled_perch', count: 2 }, firstDone + 31_000);
    expect(hero.activeSkill).toBe('cooking');
    world.handleMessage(hero.id, { type: 'move_to', x: hero.x + 2, y: hero.y + 1 }, firstDone + 32_000);
    expect(hero.activeSkill).toBeNull();
    world.tick(firstDone + 60_000);
    expect(hero.inventory.find((i) => i.templateId === 'grilled_perch')?.quantity).toBe(1);
    expect(hero.inventory.filter((i) => i.templateId === 'raw_perch')).toHaveLength(2);
  });

  it('runs timed AFK sessions on Smithing, Herblore, and Runecrafting stations before awarding output', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.9);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('StationArtisan', 'wizard', (m) => msgs.push(m));
    hero.quests = {
      ...(hero.quests ?? {}),
      quest_herbalist_mortar: { status: 'completed', stage: 2 },
      quest_runic_attunement: { status: 'completed', stage: 2 }
    };

    // 1. Smithing at Ironpeak Quarry Anvil
    const anvil = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).find((n) => n.kind === 'anvil')!;
    hero.zoneId = 'ironpeak';
    hero.x = anvil.x;
    hero.y = anvil.y + 1;
    hero.inventory.push(createItemInstance('copper_ore', { id: 'ore_batch', quantity: 4 }));

    let t = 4000;
    world.handleMessage(hero.id, { type: 'smith_recipe', recipeId: 'smelt_bronze_bar', count: 2 }, t);
    expect(hero.activeSkill).toBe('smithing');
    expect(hero.skillBatchIndex).toBe(1);
    expect(hero.skillBatchTotal).toBe(2);
    expect(hero.inventory.some((i) => i.templateId === 'bronze_bar')).toBe(false);

    t = hero.skillAnimUntil! + 20;
    world.tick(t);
    expect(hero.inventory.find((i) => i.templateId === 'bronze_bar')?.quantity).toBe(1);
    expect(hero.skillBatchIndex).toBe(2);

    t = hero.skillAnimUntil! + 20;
    world.tick(t);
    expect(hero.inventory.find((i) => i.templateId === 'bronze_bar')?.quantity).toBe(2);
    expect(hero.activeSkill).toBeNull();

    // 2. Herblore at indoor Sanctuary Apothecary Cauldron
    const cauldron = (INTERIOR_BLUEPRINTS.valenhold_sanctuary.map.resourceNodes ?? []).find((n) => n.kind === 'cauldron')!;
    hero.zoneId = 'valenhold_sanctuary';
    hero.x = cauldron.x;
    hero.y = cauldron.y + 1;
    hero.inventory.push(createItemInstance('sunleaf_herb', { id: 'herb_batch', quantity: 2 }));

    t += 500;
    world.handleMessage(hero.id, { type: 'brew_elixir', recipeId: 'brew_elixir_might', count: 1 }, t);
    expect(hero.activeSkill).toBe('herblore');
    expect(hero.skillBatchIndex).toBe(1);
    expect(hero.inventory.some((i) => i.templateId === 'elixir_might')).toBe(false);

    t = hero.skillAnimUntil! + 20;
    world.tick(t);
    expect(hero.inventory.some((i) => i.templateId === 'elixir_might')).toBe(true);
    expect(hero.activeSkill).toBeNull();

    // 3. Runecrafting / Enchanting at indoor Archmage's Arcane Tower Altar
    const altar = (INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map.resourceNodes ?? []).find((n) => n.kind === 'rune_altar')!;
    hero.zoneId = 'valenhold_wizard_tower';
    hero.x = altar.x;
    hero.y = altar.y + 1;
    hero.inventory.push(createItemInstance('rune_essence', { id: 'ess_batch', quantity: 2 }));

    t += 500;
    world.handleMessage(hero.id, { type: 'craft_rune', recipeId: 'craft_waystone_rune', count: 1 }, t);
    expect(hero.activeSkill).toBe('runecrafting');
    expect(hero.skillBatchIndex).toBe(1);
    expect(hero.inventory.some((i) => i.templateId === 'waystone_rune')).toBe(false);

    t = hero.skillAnimUntil! + 20;
    world.tick(t);
    expect(hero.inventory.find((i) => i.templateId === 'waystone_rune')?.quantity).toBe(2);
    expect(hero.activeSkill).toBeNull();
  });
});
