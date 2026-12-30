import { describe, expect, it } from 'vitest';
import {
  ALL_ARTISAN_RECIPES,
  CLASS_DEFS,
  computeFishingMasteryProfile,
  computePlayerStats,
  COOKING_RECIPES,
  createItemInstance,
  GameWorld,
  getPriorTierPointGate,
  getSkillBranchesForTier,
  getTierMaxPoints,
  getZoneBlueprintById,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  MERCHANT_STOCK,
  MONSTER_TEMPLATES,
  OVERWORLD_BLUEPRINTS,
  PQ_DEFINITIONS,
  QUEST_DEFINITIONS,
  QUEST_LIST,
  resolveEffectiveSpellGeometry,
  RUNECRAFTING_RECIPES,
  SLAYER_TASK_POOL,
  SMITHING_RECIPES,
  SPELLS,
  xpForNextLevel,
  type ServerMessage
} from '@lutik/shared';

const BEGINNER_TOY_IDS = new Set([
  'wooden_stick',
  'gnarled_oak_branch',
  'ironbark_stick',
  'toy_wand',
  'sparkler_toy_wand',
  'moonbeam_toy_wand',
  'slingshot',
  'oak_slingshot',
  'catacomb_slingshot',
  'pot_lid_buckler'
]);

describe('Wave 2: Era 1 Story Spine, ~35% Quest XP Curve, Combat/Class Balance & Skilling/PQ Feel', () => {
  it('links Ch. 1 -> Ch. 2 -> Ch. 3 -> Ch. 4 (1st Job) -> Ch. 4.5 (Belfry Echoes) -> Ch. 5 and budgets ~35% of Lv.1->20 XP across Era 1 quests', () => {
    const ch1 = QUEST_DEFINITIONS.quest_msq_01_valenhold_call;
    const ch2 = QUEST_DEFINITIONS.quest_msq_02_tools_of_trade;
    const ch3 = QUEST_DEFINITIONS.quest_msq_03_forge_and_fang;
    const ch4 = QUEST_DEFINITIONS.quest_first_job_trial;
    const ch45 = QUEST_DEFINITIONS.quest_msq_04b_belfry_echoes;
    const ch5 = QUEST_DEFINITIONS.quest_msq_04_goblin_front;

    expect(ch4.category).toBe('story');
    expect(ch4.requirements.minLevel).toBe(10);
    expect(ch4.nextQuestId).toBe(ch45.id);

    expect(ch45.category).toBe('story');
    expect(ch45.chapterLabel).toBe('Ch. 4.5');
    expect(ch45.requirements.minLevel).toBe(14);
    expect(ch45.nextQuestId).toBe(ch5.id);
    expect(ch1.nextQuestId).toBe(ch2.id);
    expect(ch2.nextQuestId).toBe(ch3.id);
    expect(ch3.nextQuestId).toBe(ch4.id);

    // Runecrafting Lv.6 intro quest & Hearth Ward Rune recipe exist
    const rcIntro = QUEST_DEFINITIONS.quest_runic_attunement;
    expect(rcIntro).toBeDefined();
    expect(rcIntro.requirements.minLevel).toBe(6);
    expect(RUNECRAFTING_RECIPES.some((r) => r.id === 'craft_hearth_ward_rune' && r.reqLevel === 6)).toBe(true);
    expect(ITEM_TEMPLATES.hearth_ward_rune).toBeDefined();

    // Era 1 quest XP totals ~35% of cumulative XP from Lv.1 to Lv.20
    let totalXpTo20 = 0;
    for (let lv = 1; lv < 20; lv++) totalXpTo20 += xpForNextLevel(lv);
    const era1QuestXp = QUEST_LIST.filter(
      (q) => q.isTutorialQuest || (q.requirements.minLevel ?? 1) < 20
    ).reduce((acc, q) => acc + (q.rewards.xp ?? 0), 0);
    const ratio = era1QuestXp / totalXpTo20;
    expect(ratio).toBeGreaterThanOrEqual(0.34);
    expect(ratio).toBeLessThanOrEqual(0.37);

    // Side quest walls relaxed: cook_boar_roast Lv.4 and Heartwood Masterwork Smithing Lv.14
    const boarRoast = COOKING_RECIPES.find((r) => r.id === 'cook_boar_roast')!;
    expect(boarRoast.reqLevel).toBe(4);
    for (const rid of [
      'smith_heartwood_greatsword',
      'smith_heartwood_warbow',
      'smith_heartwood_runestaff',
      'smith_heartwood_mantle'
    ]) {
      const rec = ALL_ARTISAN_RECIPES.find((r) => r.id === rid)!;
      expect(rec.reqLevel).toBe(14);
    }
  });

  it('guarantees Wild Boar Haunch on Stage 0 of Hearth & Boar Roast and auto-equips Rare 1st Job Trial weapon', async () => {
    const store = new MemoryCharacterStore();
    // RNG = 0.99 ensures normal non-guaranteed drops fail so the guaranteed haunch safeguard is exercised
    const world = new GameWorld(store, () => 0.99);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('EraOneHero', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });

    // 1. Hearth & Boar Roast Stage 0 -> Stage 1 grants guaranteed wild_boar_haunch
    hero.level = 5;
    hero.zoneId = 'meadows';
    hero.quests = {
      quest_era1_hearth_and_hunt: { status: 'in_progress', stage: 0, counters: { hunt_boars_for_roast: 2 } }
    };
    const meadowsZone = (world as unknown as { zones: Map<string, any> }).zones.get('meadows')!;
    const boar = Array.from(meadowsZone.monsters.values()).find((m: any) => m.templateId === 'wild_boar') as any;
    expect(boar).toBeDefined();
    boar.hp = 1;
    hero.x = boar.x - 1;
    hero.y = boar.y;
    hero.aimX = 1;
    hero.aimY = 0;
    world.handleMessage(hero.id, { type: 'target', monsterId: boar.id }, 1000);
    world.tick(1100);
    expect(hero.quests!.quest_era1_hearth_and_hunt.stage).toBe(1);
    expect(hero.inventory.some((i) => i.templateId === 'wild_boar_haunch')).toBe(true);

    // 2. Completing Ch. 4: First Job Trial at Lv.10 promotes Beginner -> 1st Job AND auto-equips Rare Valen Greatsword!
    hero.level = 10;
    hero.jobTier = 0;
    hero.zoneId = 'valenhold_knight_fortress';
    const gareth = getZoneBlueprintById('valenhold_knight_fortress')!.map.npcs.find((n) => n.id === 'npc_instructor_knight')!;
    hero.x = gareth.x;
    hero.y = gareth.y + 1;
    hero.quests!.quest_first_job_trial = { status: 'in_progress', stage: 2 };
    world.handleMessage(
      hero.id,
      { type: 'quest_dialogue_action', npcId: 'npc_instructor_knight', action: 'advance_quest', questId: 'quest_first_job_trial' },
      3000
    );
    expect(hero.jobTier).toBe(1);
    expect(hero.equipment.weapon?.templateId).toBe('valen_greatsword');
    expect(hero.equipment.weapon?.rarity).toBe('rare');
  });

  it('rebalances Era 1 zones/mobs, strips toy drops from Lv.12+ mobs, adds Bowman Lv.16 Thorns (42-pt tree) and softens DEX speed', async () => {
    // 1. Zone/mob identity: Deep Shafts cavern fauna, Blightwood Lv.15-20 bridge, Wolf Pounce, Moss Troll Slam
    const depthSpecies = new Set(OVERWORLD_BLUEPRINTS.ironpeak_depths.spawns.map((s) => s.templateId));
    expect(depthSpecies).toEqual(new Set(['quarry_bat', 'moss_golem', 'deep_crawler']));
    const blightSpecies = new Set(OVERWORLD_BLUEPRINTS.blightwood_glade.spawns.map((s) => s.templateId));
    expect(blightSpecies).toEqual(new Set(['moss_troll', 'spore_warden', 'elderwood_sentinel']));
    expect(MONSTER_TEMPLATES.spore_warden.level).toBe(18);
    expect(MONSTER_TEMPLATES.elderwood_sentinel.level).toBe(19);
    expect(MONSTER_TEMPLATES.timber_wolf.charge).toBeDefined();
    expect(MONSTER_TEMPLATES.moss_troll.slam).toBeDefined();

    // 2. Zero Beginner toy drops on any Lv.12+ monster
    for (const mon of Object.values(MONSTER_TEMPLATES)) {
      if (mon.level >= 12) {
        const toyDrops = mon.drops.filter((d) => BEGINNER_TOY_IDS.has(d.templateId));
        expect(toyDrops, `${mon.id} (Lv.${mon.level}) should not drop Beginner toys`).toHaveLength(0);
      }
    }

    // 3. Era 1 Slayer covers Lv.8 quarry_bat, Lv.15 moss_troll, Lv.18 elderwood_sentinel
    expect(SLAYER_TASK_POOL.some((t) => t.monsterTemplateId === 'quarry_bat')).toBe(true);
    expect(SLAYER_TASK_POOL.some((t) => t.monsterTemplateId === 'moss_troll')).toBe(true);
    expect(SLAYER_TASK_POOL.some((t) => t.monsterTemplateId === 'elderwood_sentinel')).toBe(true);

    // 4. Bowman 1st Job tree has 7 branches (42 pts, matching Knight/Wizard), keeps strict 20/20 Beginner gate, and includes Lv.16 Thorns
    expect(getSkillBranchesForTier('ranger', 1)).toHaveLength(7);
    expect(getTierMaxPoints('ranger', 1)).toBe(42);
    expect(getTierMaxPoints('knight', 1)).toBe(42);
    expect(getTierMaxPoints('wizard', 1)).toBe(42);
    expect(SPELLS.ranger_thorn_rain.unlockLevel).toBe(16);

    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.1);
    const archer = await world.addPlayer('ThornArcher', 'ranger', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    archer.level = 16;
    archer.jobTier = 1;
    // Strict 20/20 Beginner AP gate stays intact!
    const gate = getPriorTierPointGate(archer, 1);
    expect(gate.blocked).toBe(true);
    expect(gate.remaining).toBe(20);

    // DEX speed softening: even at 120 DEX, attack interval respects 0.68x floor of Ranger base (800ms)
    archer.baseStats = { str: 10, dex: 120, int: 10, vit: 20 };
    const highDexStats = computePlayerStats(archer, 1000);
    expect(highDexStats.attackCooldownMs).toBeGreaterThanOrEqual(
      Math.round(CLASS_DEFS.ranger.attackCooldownMs * 0.68)
    );

    // Thorns Wide Canopy mutator expands geometry reach, and Venom Briars applies Poison on cast
    const baseGeom = resolveEffectiveSpellGeometry(SPELLS.ranger_thorn_rain, archer, 0);
    archer.skillRanks = { rg_thorns_mastery: 3, rg_mut_thorns_wide: 1 };
    const wideGeom = resolveEffectiveSpellGeometry(SPELLS.ranger_thorn_rain, archer, 0);
    expect(wideGeom.reach).toBeGreaterThan(baseGeom.reach + 0.5);

    archer.skillRanks = { rg_thorns_mastery: 3, rg_mut_thorns_venom: 1 };
    archer.equipment.weapon = createItemInstance('windrunner_longbow', { id: 'bow_test', rarity: 'rare' });
    archer.equipment.ammo = createItemInstance('bronze_arrow', { id: 'arr_test', quantity: 50 });
    archer.mp = 200;
    archer.zoneId = 'meadows';
    const meadowsZone = (world as unknown as { zones: Map<string, any> }).zones.get('meadows')!;
    const targetBoar = Array.from(meadowsZone.monsters.values()).find((m: any) => m.templateId === 'wild_boar') as any;
    targetBoar.hp = 5000;
    targetBoar.maxHp = 5000;
    archer.x = targetBoar.x - 2;
    archer.y = targetBoar.y;
    archer.aimX = 1;
    archer.aimY = 0;
    world.handleMessage(
      archer.id,
      { type: 'set_action_bars', actionBars: [['ranger_thorn_rain', '', '', '', '']], activeActionBar: 0 },
      4900
    );
    world.handleMessage(
      archer.id,
      { type: 'cast_spell', spellId: 'ranger_thorn_rain', aimX: 1, aimY: 0 },
      5000
    );
    expect(targetBoar.hp).toBeLessThan(5000);
    expect(targetBoar.poisonedUntil ?? 0).toBeGreaterThan(5000);

    // Emerald Slime never poisons Lv.1 players, whereas Timber Wolf can inflict Rending Bleed
    const rookie = await world.addPlayer('NoSlimePoison', 'knight', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    rookie.zoneId = 'meadows';
    const rookieSp = (world as unknown as { players: Map<string, any> }).players.get(rookie.id)!;
    const slime = Array.from(meadowsZone.monsters.values()).find((m: any) => m.templateId === 'emerald_slime') as any;
    (world as any).maybeInflictMonsterDebuff(slime, rookieSp, meadowsZone, 6000);
    expect(rookie.buffs.some((b) => b.id === 'debuff_poison')).toBe(false);

    const briarZone = (world as unknown as { zones: Map<string, any> }).zones.get('briarwood_thicket')!;
    const wolf = Array.from(briarZone.monsters.values()).find((m: any) => m.templateId === 'timber_wolf') as any;
    (world as any).maybeInflictMonsterDebuff(wolf, rookieSp, briarZone, 7000);
    expect(rookie.buffs.some((b) => b.id === 'debuff_bleed')).toBe(true);
  });

  it('gates Greater/Supreme potions by level, grants Mining glance XP, defers Belfry Stage 9 45s timer, and prevents coupon_collect softlocks', async () => {
    // 1. Slower Δ=0 Fishing catch rate (~32%)
    const lv1Fish = computeFishingMasteryProfile({
      fishingLevel: 1,
      spotReqLevel: 1,
      toolTier: 1,
      fishDifficulty: 0.35,
      toolStyle: 'rod'
    });
    expect(lv1Fish.catchChancePct).toBeGreaterThanOrEqual(28);
    expect(lv1Fish.catchChancePct).toBeLessThanOrEqual(36);

    // 2. Bram shop minLevel gating (Lv.20 Greater, Lv.40 Supreme)
    expect(MERCHANT_STOCK.find((s) => s.templateId === 'greater_health_potion')?.minLevel).toBe(20);
    expect(MERCHANT_STOCK.find((s) => s.templateId === 'supreme_health_potion')?.minLevel).toBe(40);

    const store = new MemoryCharacterStore();
    // Low RNG (0.05) triggers Mining glance blow (damage === 0)
    const world = new GameWorld(store, () => 0.05);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ShopAndMiner', 'knight', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.gold = 5000;
    hero.level = 10;
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'greater_health_potion' }, 1000);
    expect(hero.inventory.some((i) => i.templateId === 'greater_health_potion')).toBe(false);
    expect(hero.gold).toBe(5000);

    hero.level = 20;
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'greater_health_potion' }, 1100);
    expect(hero.inventory.some((i) => i.templateId === 'greater_health_potion')).toBe(true);
    world.handleMessage(hero.id, { type: 'buy_item', templateId: 'supreme_health_potion' }, 1200);
    expect(hero.inventory.some((i) => i.templateId === 'supreme_health_potion')).toBe(false);

    // 3. Mining glancing blow awards Learning XP
    hero.zoneId = 'ironpeak';
    hero.skills.mining = { level: 1, xp: 0, xpToNext: 100 };
    hero.toolBelt = { pickaxe: createItemInstance('bronze_pickaxe', { id: 'pick_1' }) };
    const oreNode = OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes!.find((n) => n.kind === 'ore_vein')!;
    hero.x = oreNode.x - 1;
    hero.y = oreNode.y;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: oreNode.id }, 2000);
    world.tick(5000);
    expect(hero.skills.mining.xp).toBeGreaterThan(0);

    // 4. Era 1 PQs aligned: moonlit_crypt Lv.6, kerning_vault Lv.14 + coupon_collect anti-softlock respawn!
    expect(PQ_DEFINITIONS.moonlit_crypt.minLevel).toBe(6);
    expect(PQ_DEFINITIONS.kerning_vault.minLevel).toBe(14);
    hero.zoneId = 'valenhold';
    world.handleMessage(hero.id, { type: 'pq_enter', pqId: 'kerning_vault' }, 10_000);
    const kvZone = (world as unknown as { zones: Map<string, any> }).zones.get(hero.zoneId)!;
    expect(kvZone.pq.def.id).toBe('kerning_vault');
    // Simulate all Stage 1 monsters dead and all ground coupons vanished before reaching goal 5 -> reinforcements spawn!
    kvZone.monsters.clear();
    kvZone.loot.clear();
    kvZone.pq.progress = 2;
    world.tick(10_500);
    expect(kvZone.monsters.size).toBeGreaterThan(0);

    // 5. Fractured Belfry Stage 9 45s timer defers until entering Stage 9!
    const belfryHero = await world.addPlayer('BelfryTimer', 'knight', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    belfryHero.level = 15;
    world.handleMessage(belfryHero.id, { type: 'pq_enter', pqId: 'fractured_belfry' }, 20_000);
    const belfryZones = (world as unknown as { zones: Map<string, any> }).zones;
    const stage1Zone = belfryZones.get(belfryHero.zoneId)!;
    const stageZoneIds: string[] = stage1Zone.pq.stageZoneIds;
    const stage8Zone = belfryZones.get(stageZoneIds[7])!;
    const stage9Zone = belfryZones.get(stageZoneIds[8])!;

    // Complete PQ on Stage 8 (Horologium defeated): returnAt remains null until someone enters Stage 9!
    (world as any).completePq(stage8Zone, 25_000);
    expect(stage8Zone.pq.completed).toBe(true);
    expect(stage8Zone.pq.bonusRoomActive).toBe(true);
    expect(stage8Zone.pq.returnAt).toBeNull();

    // Walk into Stage 9 Bonus Vault -> 45s countdown starts now!
    const belfrySp = (world as any).players.get(belfryHero.id);
    (world as any).teleportPlayer(belfrySp, stage9Zone.id, stage9Zone.map.spawnX, stage9Zone.map.spawnY, 40_000);
    expect(stage9Zone.pq.returnAt).toBe(40_000 + 45_000);
  });
});
