import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  applyQuestEvent,
  canStationCraftSmithingRecipe,
  computePlayerStats,
  COOKING_RECIPES,
  CRAFTING_RECIPES,
  createItemInstance,
  evaluateDiaryProgress,
  FLETCHING_RECIPES,
  GameWorld,
  getSmithingRecipeStationReq,
  getSmithingStationMeta,
  hasDiaryPerk,
  HERBLORE_RECIPES,
  ITEM_TEMPLATES,
  LAIR_BLUEPRINTS,
  MemoryCharacterStore,
  MONSTER_TEMPLATES,
  OVERWORLD_BLUEPRINTS,
  QUEST_CONVERSATION_SCRIPTS,
  QUEST_DEFINITIONS,
  RUNECRAFTING_RECIPES,
  SET_BONUS_DEFS,
  SMITHING_RECIPES,
  ZONE_DIARIES,
  ZONE_DIARY_MAP,
  type ServerMessage
} from '@lutik/shared';

describe('Era 1 Heartland Loop: Monster Reagents, Skilling Buffs, Boss-Core Masterworks, Discovery Caches & 9/9 Diaries', () => {
  it('wires all 7 signature Era 1 crafting & cooking reagents across overworld mobs, micro-lairs, and bosses', () => {
    const hasDrop = (monsterId: string, templateId: string) =>
      MONSTER_TEMPLATES[monsterId]?.drops.some((d) => d.templateId === templateId) ?? false;

    expect(hasDrop('emerald_slime', 'slime_gel_vial')).toBe(true);
    expect(hasDrop('crystal_slime', 'slime_gel_vial')).toBe(true);
    expect(hasDrop('crystal_slime', 'golem_core_shard')).toBe(true);
    expect(hasDrop('wild_boar', 'wild_boar_haunch')).toBe(true);
    expect(hasDrop('wild_boar', 'coarse_boar_hide')).toBe(true);
    expect(hasDrop('cellar_gnawer', 'wild_boar_haunch')).toBe(true);
    expect(hasDrop('briar_spider', 'spider_silk_spool')).toBe(true);
    expect(hasDrop('broodspinner', 'spider_silk_spool')).toBe(true);
    expect(hasDrop('timber_wolf', 'timberwolf_pelt')).toBe(true);
    expect(hasDrop('moss_golem', 'golem_core_shard')).toBe(true);
    expect(hasDrop('moss_troll', 'golem_core_shard')).toBe(true);
    expect(hasDrop('spore_warden', 'blightwood_heartcore')).toBe(true);
    expect(hasDrop('crypt_warden_boss', 'blightwood_heartcore')).toBe(true);

    const wbDrop = MONSTER_TEMPLATES.wb_blightwood_elder.drops.find((d) => d.templateId === 'blightwood_heartcore');
    expect(wbDrop?.chance).toBe(1.0);
    expect(ITEM_TEMPLATES.blightwood_heartcore.defaultRarity).toBe('epic');

    // Verify all new Cooking, Herblore, and Smithing recipes reference valid items
    for (const rec of [...COOKING_RECIPES, ...HERBLORE_RECIPES, ...SMITHING_RECIPES]) {
      expect(ITEM_TEMPLATES[rec.outputTemplateId], `Missing output ${rec.outputTemplateId}`).toBeDefined();
      for (const ing of rec.ingredients) {
        expect(ITEM_TEMPLATES[ing.templateId], `Missing ingredient ${ing.templateId}`).toBeDefined();
      }
    }
  });

  it('stacks skilling buff food + Prospector Tonic and visibly accelerates real gathering intervals in GameWorld', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('SkillerLoop', 'knight', (m) => msgs.push(m));
    hero.level = 6;
    hero.skills.woodcutting.level = 3;
    hero.discoveredZones = ['valenhold', 'whisperwood'];

    // Equip an Iron Hatchet on Tool Belt and warp to Whisperwood Grove
    const axe = createItemInstance('iron_hatchet', { id: 'axe_test_1' });
    hero.toolBelt = { ...hero.toolBelt, axe };
    world.handleMessage(hero.id, { type: 'fast_travel', targetZoneId: 'whisperwood' }, 1000);
    expect(hero.zoneId).toBe('whisperwood');

    const oakNode = (OVERWORLD_BLUEPRINTS.whisperwood.map.resourceNodes ?? []).find((n) => n.kind === 'tree')!;
    hero.x = oakNode.x - 1;
    hero.y = oakNode.y;

    // 1. Measure baseline unbuffed woodcutting interval
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oakNode.id }, 2000);
    const baseMsg = msgs.find((m) => m.type === 'woodcut_state');
    expect(baseMsg && baseMsg.type === 'woodcut_state' && baseMsg.session).toBeTruthy();
    const baseIntervalMs = baseMsg?.type === 'woodcut_state' && baseMsg.session ? baseMsg.session.chopIntervalMs : 9999;

    // 2. Eat Herb-Seared Perch Skewer (+12% Gather Speed, +12% Double Harvest) + drink Prospector's Tonic (+15% Gather Speed, +18% Double Harvest)
    const skewer = createItemInstance('angler_herb_skewer', { id: 'skewer_1', quantity: 1 });
    const tonic = createItemInstance('tonic_prospector', { id: 'tonic_1', quantity: 1 });
    hero.inventory.push(skewer, tonic);
    world.handleMessage(hero.id, { type: 'use_item', itemId: skewer.id }, 3000);
    world.handleMessage(hero.id, { type: 'use_item', itemId: tonic.id }, 3100);

    const stats = computePlayerStats(hero, 3200);
    expect(stats.gatherSpeedBonus).toBeCloseTo(0.27, 2);
    expect(stats.doubleGatherChance).toBeCloseTo(0.3, 2);

    // 3. Re-interact with the same oak tree (cancels old session then starts buffed session) and confirm chop interval visibly speeds up!
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oakNode.id }, 3500);
    const buffedMsg = msgs.find((m) => m.type === 'woodcut_state' && m.session !== null);
    expect(buffedMsg && buffedMsg.type === 'woodcut_state' && buffedMsg.session).toBeTruthy();
    const buffedIntervalMs =
      buffedMsg?.type === 'woodcut_state' && buffedMsg.session ? buffedMsg.session.chopIntervalMs : 9999;
    expect(buffedIntervalMs).toBeLessThan(baseIntervalMs);
    expect(buffedIntervalMs).toBeLessThanOrEqual(Math.round(baseIntervalMs / 1.24));
  });

  it('gates Boss-Core Heartwood Masterworks to Tier 3 Indoor Grand Foundry and activates the 2pc Heartland Sovereign set', () => {
    const quarryAnvil = getSmithingStationMeta('anvil_ironpeak', 'anvil_t2');
    const grandFoundry = getSmithingStationMeta('anvil_valenhold_forge', 'foundry_t3');
    const gsRec = SMITHING_RECIPES.find((r) => r.id === 'smith_heartwood_greatsword')!;
    expect(gsRec).toBeDefined();
    expect(getSmithingRecipeStationReq(gsRec).minTier).toBe(3);
    expect(canStationCraftSmithingRecipe(quarryAnvil, gsRec).ok).toBe(false);
    expect(canStationCraftSmithingRecipe(grandFoundry, gsRec).ok).toBe(true);

    // Cross-artisan Heartwood Masterworks now live in their dedicated artisan skills
    expect(FLETCHING_RECIPES.some((r) => r.id === 'smith_heartwood_warbow')).toBe(true);
    expect(RUNECRAFTING_RECIPES.some((r) => r.id === 'smith_heartwood_runestaff')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.id === 'smith_heartwood_mantle')).toBe(true);
    expect(ALL_ARTISAN_RECIPES.filter((r) => r.id.startsWith('smith_heartwood_')).length).toBeGreaterThanOrEqual(4);

    expect(SET_BONUS_DEFS.heartland_champion).toBeDefined();
    const sword = createItemInstance('heartwood_greatsword', { id: 'hw_sw_1', rarity: 'epic' });
    const mantle = createItemInstance('heartwood_sovereign_mantle', { id: 'hw_mn_1', rarity: 'epic' });
    expect(sword.setId).toBe('heartland_champion');
    expect(mantle.setId).toBe('heartland_champion');
  });

  it('rewards first-time Overworld Waystone discoveries and Secret Micro-Lair Discovery Caches without repeating', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('LairSeeker', 'ranger', (m) => msgs.push(m));
    hero.level = 5;
    const startGold = hero.gold;
    const startXp = hero.xp;

    // 1. Discover Whispering Meadows for the first time
    const toMeadows = OVERWORLD_BLUEPRINTS.valenhold.map.portals.find((p) => p.targetZoneId === 'meadows')!;
    hero.x = toMeadows.x;
    hero.y = toMeadows.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toMeadows.id }, 1000);
    expect(hero.zoneId).toBe('meadows');
    expect(hero.discoveredZones).toContain('meadows');
    expect(hero.gold).toBeGreaterThan(startGold);
    expect(hero.xp > startXp || hero.level > 5).toBe(true);

    // 2. Discover Secret Micro-Lair: Slime Crack!
    const toSlimeCrack = OVERWORLD_BLUEPRINTS.meadows.map.portals.find((p) => p.targetZoneId === 'lair_slime_crack')!;
    const goldBeforeLair = hero.gold;
    const stonesBeforeLair = hero.inventory
      .filter((i) => i.templateId === 'starlight_stone')
      .reduce((sum, i) => sum + i.quantity, 0);
    hero.x = toSlimeCrack.x;
    hero.y = toSlimeCrack.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toSlimeCrack.id }, 2500);

    expect(hero.zoneId).toBe('lair_slime_crack');
    expect(hero.discoveredZones).toContain('lair_slime_crack');
    expect(hero.gold).toBeGreaterThan(goldBeforeLair);
    const stonesAfterLair = hero.inventory
      .filter((i) => i.templateId === 'starlight_stone')
      .reduce((sum, i) => sum + i.quantity, 0);
    expect(stonesAfterLair).toBe(stonesBeforeLair + 1);
    expect(
      msgs.some(
        (m) =>
          m.type === 'toast' &&
          m.text.includes('Secret Lair Discovered') &&
          m.text.includes(`(1/${Object.keys(LAIR_BLUEPRINTS).length})`)
      )
    ).toBe(true);

    // 3. Re-entering Slime Crack does NOT double-award discovery gold or Starlight Stones
    const exitPortal = LAIR_BLUEPRINTS.lair_slime_crack.map.portals[0]!;
    hero.x = exitPortal.x;
    hero.y = exitPortal.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: exitPortal.id }, 4000);
    expect(hero.zoneId).toBe('meadows');

    const goldBeforeRepeat = hero.gold;
    hero.x = toSlimeCrack.x;
    hero.y = toSlimeCrack.y;
    world.handleMessage(hero.id, { type: 'use_portal', portalId: toSlimeCrack.id }, 5500);
    expect(hero.zoneId).toBe('lair_slime_crack');
    expect(hero.gold).toBe(goldBeforeRepeat);
  });

  it('completes all 9/9 Heartland Valleys Zone Diaries with active passive stat perks', async () => {
    const heartlandZones = [
      'valenhold',
      'meadows',
      'sunbrook_crossing',
      'briarwood_thicket',
      'mirrorlake',
      'whisperwood',
      'ironpeak',
      'ironpeak_depths',
      'blightwood_glade'
    ];
    for (const zid of heartlandZones) {
      const diary = ZONE_DIARIES.find((d) => d.zoneId === zid);
      expect(diary, `Missing Zone Diary for Heartland map ${zid}`).toBeDefined();
      expect(ITEM_TEMPLATES[diary!.rewardCapeTemplateId], `Missing cape for ${diary!.id}`).toBeDefined();
    }

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('DiaryMaster', 'wizard', () => {});
    const baseline = computePlayerStats(hero, 1000);

    // Satisfy and claim the 4 new Heartland Diaries
    hero.level = 16;
    hero.skills.smithing.level = 4;
    hero.discoveredZones = [
      'valenhold',
      'meadows',
      'lair_slime_crack',
      'sunbrook_crossing',
      'lair_goblin_hut',
      'ironpeak_depths',
      'lair_prospector_shaft',
      'blightwood_glade',
      'lair_blight_burrow'
    ];
    hero.bestiaryKills = {
      emerald_slime: 8,
      goblin_looter: 6,
      moss_golem: 5,
      spore_warden: 6
    };
    hero.diaryStats = {
      fishCaught: 5,
      logsChopped: 5,
      oresMined: 5,
      foodsCooked: 3,
      barsSmithed: 2,
      itemsEnhanced: 1
    };
    hero.townBoard = {
      dateKey: '2026-12-30',
      activeContracts: [],
      claimedIds: [],
      completedLocalIds: ['md_req_slime_cull', 'md_req_boar_stampede'],
      completedToday: 0,
      dailyChestClaimed: false,
      streak: 0
    };

    for (const diaryId of ['diary_meadows', 'diary_sunbrook', 'diary_ironpeak_depths', 'diary_blightwood']) {
      expect(evaluateDiaryProgress(hero, ZONE_DIARY_MAP[diaryId]).allDone, `${diaryId} should be ready`).toBe(true);
      world.handleMessage(hero.id, { type: 'claim_diary', diaryId }, 2000);
      expect(hero.claimedDiaries).toContain(diaryId);
    }

    expect(hasDiaryPerk(hero, 'meadows_trailblazer')).toBe(true);
    expect(hasDiaryPerk(hero, 'sunbrook_bountiful_harvest')).toBe(true);
    expect(hasDiaryPerk(hero, 'ironpeak_depths_mastery')).toBe(true);
    expect(hasDiaryPerk(hero, 'blightwood_boss_fortune')).toBe(true);

    const boosted = computePlayerStats(hero, 2100);
    expect(boosted.gatherSpeedBonus).toBeCloseTo(0.05, 2);
    expect(boosted.doubleGatherChance).toBeCloseTo(0.08, 2);
    expect(boosted.gatherXpMultiplier).toBeGreaterThanOrEqual(1.1);
    expect(boosted.moveSpeedBonus).toBeGreaterThanOrEqual(baseline.moveSpeedBonus + 0.05);
  });

  it('wires all 3 Era 1 cross-skill quests with NPC dialogues and multi-recipe Masterwork completion', async () => {
    const newQuestIds = [
      'quest_era1_hearth_and_hunt',
      'quest_era1_slime_crack_delve',
      'quest_era1_heartwood_masterwork'
    ];
    for (const qid of newQuestIds) {
      const q = QUEST_DEFINITIONS[qid];
      expect(q, `Missing quest ${qid}`).toBeDefined();
      expect(QUEST_CONVERSATION_SCRIPTS[`accept:${qid}`]?.length).toBeGreaterThan(0);
      const lastStage = q.stages[q.stages.length - 1]!;
      expect(QUEST_CONVERSATION_SCRIPTS[`stage:${qid}:${lastStage.id}`]?.length).toBeGreaterThan(0);
    }

    // Verify Heartwood Masterwork accepts forging ANY class masterwork (e.g., Heartwood Warbow)
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('HeartwoodSmith', 'ranger', () => {});
    hero.level = 16;
    hero.quests = {
      ...(hero.quests ?? {}),
      quest_era1_heartwood_masterwork: {
        status: 'in_progress',
        stage: 2, // forge_heartwood_masterwork
        startedAt: 1000
      }
    };

    const res = applyQuestEvent(hero, {
      kind: 'item_smithed',
      recipeId: 'smith_heartwood_warbow',
      outputTemplateId: 'heartwood_warbow'
    });
    expect(res.changed).toBe(true);
    expect(hero.quests.quest_era1_heartwood_masterwork.stage).toBe(3);
  });

  it('makes EVERY Era 1 craftable weapon/armor recipe profitable above raw ingredient sellValue and completes Forged for the Thicket', async () => {
    // 1. Verify Bronze Pioneer (Lv.3) & Heartland Forged Mail (Lv.8) fill the early Era 1 armor ladder
    expect(SET_BONUS_DEFS.bronze_pioneer).toBeDefined();
    expect(SET_BONUS_DEFS.heartland_forged).toBeDefined();
    for (const id of [
      'starfall_bronze_sword',
      'starfall_oak_shortbow',
      'starfall_bronze_staff',
      'bronze_traveler_helm',
      'bronze_traveler_cuirass',
      'bronze_traveler_boots',
      'bronze_traveler_buckler',
      'heartland_ward_helm',
      'heartland_ward_mail',
      'heartland_ward_greaves',
      'tempered_iron_blade',
      'birchwood_hunter_bow',
      'ironbound_arcane_staff'
    ]) {
      expect(ITEM_TEMPLATES[id], `Missing Era 1 craftable ${id}`).toBeDefined();
    }

    // 2. Craft-once-wear, craft-extras-sell economy invariant: every Era 1 gear recipe (reqLevel <= 15) MUST beat raw material sell value!
    const era1GearRecipes = SMITHING_RECIPES.filter((r) => {
      if (r.reqLevel > 15) return false;
      const out = ITEM_TEMPLATES[r.outputTemplateId];
      return Boolean(out?.slot) && !out.toolKind;
    });
    expect(era1GearRecipes.length).toBeGreaterThanOrEqual(16);
    for (const rec of era1GearRecipes) {
      const out = ITEM_TEMPLATES[rec.outputTemplateId];
      const rawCost = rec.ingredients.reduce(
        (sum, ing) => sum + (ITEM_TEMPLATES[ing.templateId]?.sellValue ?? 0) * ing.quantity,
        0
      );
      expect(
        out.sellValue,
        `Era 1 craftable ${rec.id} (${out.name}: ${out.sellValue}g) must beat raw ingredient value (${rawCost}g)`
      ).toBeGreaterThan(rawCost);
    }

    // 3. Forged for the Thicket (Lv.4+ Orin quest) bridges Ironpeak Copper -> Bronze Pioneer / Lv.5 upgrade -> Orin report
    const q = QUEST_DEFINITIONS.quest_era1_forged_for_briar;
    expect(q).toBeDefined();
    expect(QUEST_CONVERSATION_SCRIPTS['accept:quest_era1_forged_for_briar']?.length).toBeGreaterThan(0);
    expect(QUEST_CONVERSATION_SCRIPTS['stage:quest_era1_forged_for_briar:report_orin_forged']?.length).toBeGreaterThan(0);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const hero = await world.addPlayer('SmithEconomy', 'knight', () => {});
    hero.level = 5;
    hero.quests = {
      ...(hero.quests ?? {}),
      quest_era1_forged_for_briar: { status: 'in_progress', stage: 0, counters: {} }
    };
    for (let i = 0; i < 6; i++) {
      applyQuestEvent(hero, { kind: 'ore_mined', oreTemplateId: 'copper_ore', zoneId: 'ironpeak' });
    }
    expect(hero.quests.quest_era1_forged_for_briar.stage).toBe(1);

    applyQuestEvent(hero, {
      kind: 'item_smithed',
      recipeId: 'smith_bronze_traveler_cuirass',
      outputTemplateId: 'bronze_traveler_cuirass'
    });
    expect(hero.quests.quest_era1_forged_for_briar.stage).toBe(2);
  });
});
