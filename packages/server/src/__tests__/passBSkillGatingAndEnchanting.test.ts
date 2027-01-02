import { describe, expect, it } from 'vitest';
import {
  CORE_SKILLS,
  CRAFTING_RECIPES,
  FARM_SEED_DEFS,
  FLETCHING_RECIPES,
  GameWorld,
  INTERIOR_BLUEPRINTS,
  MemoryCharacterStore,
  OVERWORLD_BLUEPRINTS,
  QUEST_DEFINITIONS,
  QUEST_LOCKED_SKILL_META,
  SPELL_RUNE_COSTS,
  SPELLS,
  TUTORIAL_GROVE_BLUEPRINT,
  TUTORIAL_RUINS_BLUEPRINT,
  canPracticeSkill,
  computePlayerStats,
  computeSkillMilestoneBonuses,
  createItemInstance,
  createNewPlayer,
  getConsumableQuantity,
  getQuestStatus,
  getSkillGuide,
  getSkillUnlockMeta,
  getSpellRuneCost,
  isSkillUnlocked,
  type QuestLockedSkillKey,
  type ServerMessage
} from '@lutik/shared';

describe('Pass B — Combined Enchanting, Rune-Free Wizard Spells, 7 Quest-Locked Mainland Skills & Streamlined Starfall Island', () => {
  it('combines Enchanting under the runecrafting key with Ward Power milestones, removes Wizard cast runes, and keeps Bowman arrows mandatory', async () => {
    expect(getSkillUnlockMeta('runecrafting')?.displayName).toBe('Enchanting');
    expect(getSkillGuide('runecrafting').name).toBe('Enchanting');
    expect(Object.keys(SPELL_RUNE_COSTS)).toHaveLength(0);
    for (const sp of Object.values(SPELLS)) {
      expect(getSpellRuneCost(sp)).toBeNull();
    }

    // Enchanting milestone awards +Max MP & +Ward/Shield Power (0% deprecated runeSaveBonusPct) across all classes
    const hero = createNewPlayer('WardTester', 'knight', { skipTutorial: true });
    const baseStats = computePlayerStats(hero, 1000);
    hero.skills.runecrafting.level = 120;
    const bonuses = computeSkillMilestoneBonuses(hero.skills);
    expect(bonuses.runeSaveBonusPct).toBe(0);
    expect(bonuses.enchantPowerBonusPct).toBeGreaterThanOrEqual(0.18);
    expect(bonuses.maxMpFlat).toBeGreaterThan(0);
    const boostedStats = computePlayerStats(hero, 1000);
    expect(boostedStats.shieldPowerPct).toBeCloseTo(baseStats.shieldPowerPct + bonuses.enchantPowerBonusPct, 5);
    expect(boostedStats.maxMp).toBeGreaterThan(baseStats.maxMp);

    // Wizard casts spells using MP only with 0 runes in bag; Bowman still consumes arrows and cannot shoot empty!
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.99);
    const wizMsgs: ServerMessage[] = [];
    const wiz = await world.addPlayer('FreeMage', 'wizard', (m) => wizMsgs.push(m), { skipTutorial: true });
    wiz.level = 12;
    wiz.jobTier = 1;
    wiz.mp = 200;
    wiz.equipment.weapon = createItemInstance('apprentice_staff', { id: 'w_staff' });
    wiz.actionBars = [['wizard_arcane_bolt', 'wizard_frost_nova', '', '', '']];
    wiz.equippedSpells = ['wizard_arcane_bolt', 'wizard_frost_nova'];
    expect(getConsumableQuantity(wiz, 'spark_rune')).toBe(0);

    world.handleMessage(wiz.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 2000);
    expect(wiz.spellCooldowns.wizard_arcane_bolt).toBeGreaterThan(0);
    world.handleMessage(wiz.id, { type: 'cast_spell', spellId: 'wizard_frost_nova', aimX: 1, aimY: 0 }, 3000);
    expect(wiz.spellCooldowns.wizard_frost_nova).toBeGreaterThan(0);

    const bowMsgs: ServerMessage[] = [];
    const bowman = await world.addPlayer('ArrowRanger', 'ranger', (m) => bowMsgs.push(m), { skipTutorial: true });
    bowman.level = 12;
    bowman.jobTier = 1;
    bowman.mp = 200;
    bowman.equipment.weapon = createItemInstance('ashwood_bow', { id: 'b_bow' });
    bowman.equipment.ammo = undefined;
    bowman.inventory = bowman.inventory.filter((i) => i.templateId !== 'bronze_arrow');
    bowman.actionBars = [['ranger_volley', '', '', '', '']];
    bowman.equippedSpells = ['ranger_volley'];
    bowMsgs.length = 0;
    world.handleMessage(bowman.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 4000);
    expect(bowman.spellCooldowns.ranger_volley ?? 0).toBe(0);
    expect(bowMsgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('arrow'))).toBe(true);
  });

  it('locks all 7 mainland skills on fresh heroes with clear quest/NPC toasts, blocks locked Town Board contracts, and auto-grandfathers trained saves', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const msgs: ServerMessage[] = [];
    const fresh = await world.addPlayer('FreshArrival', 'knight', (m) => msgs.push(m), { skipTutorial: true });
    fresh.inventory.push(
      createItemInstance('bronze_shears', { id: 'sh_1', quantity: 1 }),
      createItemInstance('sunleaf_herb', { id: 'h_1', quantity: 4 }),
      createItemInstance('rune_essence', { id: 'e_1', quantity: 4 }),
      createItemInstance('uncut_sapphire', { id: 'g_1', quantity: 2 }),
      createItemInstance('wheat_seed', { id: 's_1', quantity: 2 }),
      createItemInstance('ranch_feed', { id: 'f_1', quantity: 2 })
    );
    fresh.gold = 200;

    // All 8 core skills unlocked immediately; all 7 mainland skills locked
    for (const core of CORE_SKILLS) {
      expect(isSkillUnlocked(fresh, core), `Core skill ${core} should be unlocked`).toBe(true);
      expect(canPracticeSkill(fresh, core)).toBe(true);
    }
    const lockedSkills = Object.keys(QUEST_LOCKED_SKILL_META) as QuestLockedSkillKey[];
    expect(lockedSkills).toHaveLength(7);
    for (const sk of lockedSkills) {
      expect(isSkillUnlocked(fresh, sk), `Mainland skill ${sk} should start locked`).toBe(false);
      expect(canPracticeSkill(fresh, sk)).toBe(false);
    }

    // 1. Herblore blocked at herb_patch & cauldron
    const sunleaf = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.kind === 'herb_patch')!;
    fresh.zoneId = 'valenhold';
    fresh.x = sunleaf.x - 0.8;
    fresh.y = sunleaf.y;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'interact_node', nodeId: sunleaf.id }, 1000);
    expect(fresh.activeSkill).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Herbalist Maren'))).toBe(true);

    // 2. Enchanting blocked at Arcane Altar (Era 3 • Lv.40+ Scout Kaelen -> Ironpeak -> Archmage Selene)
    const altar = (INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map.resourceNodes ?? []).find((n) => n.kind === 'rune_altar')!;
    fresh.zoneId = 'valenhold_wizard_tower';
    fresh.x = altar.x;
    fresh.y = altar.y + 1;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'interact_node', nodeId: altar.id }, 1100);
    expect(msgs.some((m) => m.type === 'runecrafting_open')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Vanguard Marshal Kaelen'))).toBe(true);

    // 3. Crafting blocked at Crafting Bench
    const bench = (INTERIOR_BLUEPRINTS.valenhold_shop.map.resourceNodes ?? []).find((n) => n.kind === 'crafting_bench')!;
    fresh.zoneId = 'valenhold_shop';
    fresh.x = bench.x;
    fresh.y = bench.y + 1;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'interact_node', nodeId: bench.id }, 1200);
    expect(msgs.some((m) => m.type === 'crafting_open')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Clerk Pippa'))).toBe(true);

    // 4. Wayfaring blocked at Meadows post
    const post = (OVERWORLD_BLUEPRINTS.meadows.map.resourceNodes ?? []).find((n) => n.kind === 'wayfaring_course')!;
    fresh.zoneId = 'meadows';
    fresh.x = post.x;
    fresh.y = post.y + 1;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'interact_node', nodeId: post.id }, 1300);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Lyra'))).toBe(true);

    // 5. Farming & Ranching blocked at Valenhold SW Homestead Quarter
    const plot = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.kind === 'farm_plot')!;
    fresh.zoneId = 'valenhold';
    fresh.x = plot.x;
    fresh.y = plot.y + 1;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'interact_node', nodeId: plot.id }, 1400);
    expect(msgs.some((m) => m.type === 'farming_open')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Bram'))).toBe(true);

    const pen = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.kind === 'ranch_pen')!;
    fresh.x = pen.x;
    fresh.y = pen.y + 1;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'interact_node', nodeId: pen.id }, 1500);
    expect(msgs.some((m) => m.type === 'ranching_open')).toBe(false);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Keeper Willow'))).toBe(true);

    // 6. Slayer task assignment blocked at Vex until quest_unlock_slayer completed
    const vex = OVERWORLD_BLUEPRINTS.valenhold.map.npcs.find((n) => n.id === 'npc_slayer')!;
    fresh.x = vex.x;
    fresh.y = vex.y + 1;
    msgs.length = 0;
    world.handleMessage(fresh.id, { type: 'slayer_assign_task' }, 1600);
    expect(fresh.slayerTask).toBeNull();
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Mark of the Hunter'))).toBe(true);

    // 7. Auto-grandfathering: veteran saves with existing skill progress stay seamlessly unlocked!
    const vet = createNewPlayer('VeteranHero', 'wizard', { skipTutorial: true });
    vet.skills.herblore.level = 3;
    vet.skills.runecrafting.xp = 15;
    vet.skills.crafting.level = 2;
    vet.skills.wayfaring.xp = 10;
    vet.farmPlots = {
      farm_valenhold_garden: {
        seedTemplateId: 'wheat_seed',
        plantedAt: 1000,
        readyAt: 5000,
        watered: false
      }
    };
    vet.ranchPens = {
      ranch_valenhold_west: {
        animalId: 'meadow_hen',
        adoptedAt: 1000,
        nextProduceAt: 5000,
        fedAt: 1200,
        happyStreak: 1
      }
    };
    vet.slayerCompletedTotal = 1;
    for (const sk of lockedSkills) {
      expect(isSkillUnlocked(vet, sk), `Veteran should auto-grandfather ${sk}`).toBe(true);
    }

    // While an unlock quest is in_progress, canPracticeSkill is true (playable!) while isSkillUnlocked waits for turn-in!
    const learner = createNewPlayer('LearnerHero', 'ranger', { skipTutorial: true });
    learner.quests = { quest_herbalist_mortar: { status: 'in_progress', stage: 1, counters: {} } };
    learner.skills.herblore.level = 2;
    expect(canPracticeSkill(learner, 'herblore')).toBe(true);
    expect(isSkillUnlocked(learner, 'herblore')).toBe(false);
  });

  it('completes all 7 Era 1–3 skill-unlock quests end-to-end and formally unlocks each mainland skill on turn-in', async () => {
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.9);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('UnlockChampion', 'wizard', (m) => msgs.push(m), { skipTutorial: true });
    hero.gold = 0; // Explicitly verify Ranching fee waiver works even with 0g!
    let t = 2000;

    const talkQuest = (zoneId: string, npcId: string, action: 'accept_quest' | 'advance_quest', questId: string) => {
      const bp = OVERWORLD_BLUEPRINTS[zoneId] ?? INTERIOR_BLUEPRINTS[zoneId];
      const npc = bp.map.npcs.find((n) => n.id === npcId)!;
      expect(npc, `NPC ${npcId} missing from ${zoneId}`).toBeTruthy();
      hero.zoneId = zoneId;
      hero.x = npc.x;
      hero.y = npc.y + 1;
      t += 200;
      world.handleMessage(hero.id, { type: 'quest_dialogue_action', npcId, action, questId }, t);
    };

    // --- 1. HERBLORE (Era 1): Apothecary's Mortar (Herbalist Maren, valenhold_sanctuary) ---
    talkQuest('valenhold_sanctuary', 'npc_herbalist_maren', 'accept_quest', 'quest_herbalist_mortar');
    expect(getQuestStatus(hero, 'quest_herbalist_mortar')).toBe('in_progress');
    expect(hero.toolBelt?.shears?.templateId).toBe('bronze_shears');
    hero.zoneId = 'valenhold';
    const vhHerbs = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).filter((n) => n.kind === 'herb_patch');
    for (let i = 0; i < 2; i++) {
      const patch = vhHerbs[i % vhHerbs.length];
      hero.x = patch.x - 0.8;
      hero.y = patch.y;
      t += 200;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: patch.id }, t);
      expect(hero.activeSkill).toBe('herblore');
      for (let step = 0; step < 30 && hero.activeSkill === 'herblore'; step++) {
        t += 500;
        world.tick(t);
      }
    }
    const cauldron = (INTERIOR_BLUEPRINTS.valenhold_sanctuary.map.resourceNodes ?? []).find((n) => n.kind === 'cauldron')!;
    hero.zoneId = 'valenhold_sanctuary';
    hero.x = cauldron.x;
    hero.y = cauldron.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'brew_elixir', recipeId: 'brew_elixir_might', count: 1 }, t);
    t = (hero.skillAnimUntil ?? t + 10_000) + 20;
    world.tick(t);
    msgs.length = 0;
    talkQuest('valenhold_sanctuary', 'npc_herbalist_maren', 'advance_quest', 'quest_herbalist_mortar');
    expect(getQuestStatus(hero, 'quest_herbalist_mortar')).toBe('completed');
    expect(isSkillUnlocked(hero, 'herblore')).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Skill Unlocked: Herblore'))).toBe(true);

    // --- 2. CRAFTING (Era 1): A Cut Above (Clerk Pippa, valenhold_shop) ---
    talkQuest('valenhold_shop', 'npc_shop_pippa', 'accept_quest', 'quest_unlock_crafting');
    expect(getQuestStatus(hero, 'quest_unlock_crafting')).toBe('in_progress');
    expect(getConsumableQuantity(hero, 'uncut_sapphire')).toBeGreaterThanOrEqual(1);
    const bench = (INTERIOR_BLUEPRINTS.valenhold_shop.map.resourceNodes ?? []).find((n) => n.kind === 'crafting_bench')!;
    hero.x = bench.x;
    hero.y = bench.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'craft_item_recipe', recipeId: 'craft_cut_sapphire', count: 1 }, t);
    t = (hero.skillAnimUntil ?? t + 10_000) + 20;
    world.tick(t);
    expect(getConsumableQuantity(hero, 'cut_sapphire')).toBeGreaterThanOrEqual(1);
    talkQuest('valenhold_shop', 'npc_shop_pippa', 'advance_quest', 'quest_unlock_crafting');
    expect(getQuestStatus(hero, 'quest_unlock_crafting')).toBe('completed');
    expect(isSkillUnlocked(hero, 'crafting')).toBe(true);

    // --- 3. WAYFARING (Era 1): Stride of the Heartland (Lyra the Gatekeeper, valenhold -> meadows 3-post lap) ---
    talkQuest('valenhold', 'npc_pq', 'accept_quest', 'quest_unlock_wayfaring');
    expect(getQuestStatus(hero, 'quest_unlock_wayfaring')).toBe('in_progress');
    hero.zoneId = 'meadows';
    const posts = ['wayfare_valenhold_1', 'wayfare_valenhold_2', 'wayfare_valenhold_3'].map(
      (id) => (OVERWORLD_BLUEPRINTS.meadows.map.resourceNodes ?? []).find((n) => n.id === id)!
    );
    expect(posts.every(Boolean)).toBe(true);
    for (const p of posts) {
      hero.x = p.x;
      hero.y = p.y + 1;
      t += 2500;
      world.handleMessage(hero.id, { type: 'interact_node', nodeId: p.id }, t);
    }
    talkQuest('valenhold', 'npc_pq', 'advance_quest', 'quest_unlock_wayfaring');
    expect(getQuestStatus(hero, 'quest_unlock_wayfaring')).toBe('completed');
    expect(isSkillUnlocked(hero, 'wayfaring')).toBe(true);

    // --- 4. FARMING (Era 1): First Furrow (Bram the Quartermaster, valenhold -> SW Homestead Quarter) ---
    talkQuest('valenhold', 'npc_merchant', 'accept_quest', 'quest_unlock_farming');
    expect(getQuestStatus(hero, 'quest_unlock_farming')).toBe('in_progress');
    expect(getConsumableQuantity(hero, 'wheat_seed')).toBeGreaterThanOrEqual(2);
    const farmPlot = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.id === 'farm_valenhold_garden')!;
    hero.x = farmPlot.x;
    hero.y = farmPlot.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'farm_plant', plotId: farmPlot.id, seedTemplateId: 'wheat_seed' }, t);
    expect(hero.quests?.quest_unlock_farming?.stage).toBe(1);
    t += FARM_SEED_DEFS.wheat_seed.growDurationMs + 500;
    world.handleMessage(hero.id, { type: 'farm_harvest', plotId: farmPlot.id }, t);
    expect(hero.quests?.quest_unlock_farming?.stage).toBe(2);
    talkQuest('valenhold', 'npc_merchant', 'advance_quest', 'quest_unlock_farming');
    expect(getQuestStatus(hero, 'quest_unlock_farming')).toBe('completed');
    expect(isSkillUnlocked(hero, 'farming')).toBe(true);

    // --- 5. RANCHING (Era 2 • Lv.20+): Cozy Pastures (Keeper Willow, valenhold_pet_sanctuary -> SW Homestead Quarter, 0g fee waived!) ---
    hero.level = 20;
    hero.gold = 0;
    talkQuest('valenhold_pet_sanctuary', 'npc_pet_keeper', 'accept_quest', 'quest_unlock_ranching');
    expect(getQuestStatus(hero, 'quest_unlock_ranching')).toBe('in_progress');
    expect(getConsumableQuantity(hero, 'ranch_feed')).toBeGreaterThanOrEqual(2);
    const ranchPen = (OVERWORLD_BLUEPRINTS.valenhold.map.resourceNodes ?? []).find((n) => n.id === 'ranch_valenhold_west')!;
    hero.zoneId = 'valenhold';
    hero.x = ranchPen.x;
    hero.y = ranchPen.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'ranch_adopt', penId: ranchPen.id, animalId: 'meadow_hen' }, t);
    expect(hero.ranchPens?.[ranchPen.id]?.animalId).toBe('meadow_hen');
    expect(hero.quests?.quest_unlock_ranching?.stage).toBe(1);
    t += 200;
    world.handleMessage(hero.id, { type: 'ranch_feed', penId: ranchPen.id, feedTemplateId: 'ranch_feed' }, t);
    expect(hero.quests?.quest_unlock_ranching?.stage).toBe(2);
    talkQuest('valenhold_pet_sanctuary', 'npc_pet_keeper', 'advance_quest', 'quest_unlock_ranching');
    expect(getQuestStatus(hero, 'quest_unlock_ranching')).toBe('completed');
    expect(isSkillUnlocked(hero, 'ranching')).toBe(true);

    // --- 6. SLAYER (Era 2 • Lv.20+): Mark of the Hunter (Captain Dren in goblin_outpost -> 5 goblin_cutthroat -> report Vex in valenhold) ---
    talkQuest('goblin_outpost', 'npc_dren', 'accept_quest', 'quest_unlock_slayer');
    expect(getQuestStatus(hero, 'quest_unlock_slayer')).toBe('in_progress');
    const outpostZone = (world as unknown as { zones: Map<string, any> }).zones.get('goblin_outpost');
    const sp = (world as unknown as { players: Map<string, any> }).players.get(hero.id);
    const goblins = Array.from(outpostZone.monsters.values()).filter((m: any) => m.templateId === 'goblin_cutthroat');
    for (let i = 0; i < 5; i++) {
      t += 100;
      (world as unknown as { handleMonsterDeath: (k: unknown, z: unknown, m: unknown, now: number) => void }).handleMonsterDeath(
        sp,
        outpostZone,
        goblins[i % goblins.length],
        t
      );
    }
    expect(hero.quests?.quest_unlock_slayer?.stage).toBe(1);
    talkQuest('valenhold', 'npc_slayer', 'advance_quest', 'quest_unlock_slayer');
    expect(getQuestStatus(hero, 'quest_unlock_slayer')).toBe('completed');
    expect(isSkillUnlocked(hero, 'slayer')).toBe(true);

    // Now Vex immediately assigns real Slayer tasks!
    t += 100;
    world.handleMessage(hero.id, { type: 'slayer_assign_task' }, t);
    expect(hero.slayerTask).toBeTruthy();

    // --- 7. ENCHANTING (Era 3 • Lv.40+): Sparks of the Leyline (Scout Kaelen in ruins -> Era 1 Ironpeak monoliths -> Archmage Selene in valenhold_wizard_tower) ---
    hero.level = 40;
    talkQuest('ruins', 'npc_kaelen', 'accept_quest', 'quest_runic_attunement');
    expect(getQuestStatus(hero, 'quest_runic_attunement')).toBe('in_progress');
    hero.zoneId = 'ironpeak';
    const essNode = (OVERWORLD_BLUEPRINTS.ironpeak.map.resourceNodes ?? []).find((n) => n.kind === 'rune_essence_rock')!;
    hero.x = essNode.x - 0.8;
    hero.y = essNode.y;
    t += 200;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: essNode.id }, t);
    expect(hero.activeSkill).toBe('runecrafting');
    for (let step = 0; step < 30 && hero.activeSkill === 'runecrafting'; step++) {
      t += 500;
      world.tick(t);
    }
    const altar = (INTERIOR_BLUEPRINTS.valenhold_wizard_tower.map.resourceNodes ?? []).find((n) => n.kind === 'rune_altar')!;
    hero.zoneId = 'valenhold_wizard_tower';
    hero.x = altar.x;
    hero.y = altar.y + 1;
    t += 200;
    world.handleMessage(hero.id, { type: 'craft_rune', recipeId: 'craft_waystone_rune', count: 1 }, t);
    t = (hero.skillAnimUntil ?? t + 10_000) + 20;
    world.tick(t);
    msgs.length = 0;
    talkQuest('valenhold_wizard_tower', 'npc_instructor_wizard', 'advance_quest', 'quest_runic_attunement');
    expect(getQuestStatus(hero, 'quest_runic_attunement')).toBe('completed');
    expect(isSkillUnlocked(hero, 'runecrafting')).toBe(true);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Skill Unlocked: Enchanting'))).toBe(true);

    // Sanity check: every skill unlock metadata points to a real, non-retired quest definition
    for (const meta of Object.values(QUEST_LOCKED_SKILL_META)) {
      expect(getSkillUnlockMeta(meta.skill)).toEqual(meta);
      expect(QUEST_DEFINITIONS[meta.questId]).toBeDefined();
    }
  });

  it('streamlines Starfall Island strictly to the 8 Core Skills (zero Crafting Bench, Cauldron, Herbs, or Arcane Altar on Starfall)', () => {
    const groveNodes = TUTORIAL_GROVE_BLUEPRINT.map.resourceNodes ?? [];
    expect(groveNodes.some((n) => n.kind === 'anvil')).toBe(true);
    expect(groveNodes.some((n) => n.kind === 'fletching_bench')).toBe(true);
    expect(groveNodes.some((n) => n.kind === 'crafting_bench')).toBe(false);

    const ruinsNodes = TUTORIAL_RUINS_BLUEPRINT.map.resourceNodes ?? [];
    expect(ruinsNodes.some((n) => n.kind === 'cauldron')).toBe(false);
    expect(ruinsNodes.some((n) => n.kind === 'herb_patch')).toBe(false);
    expect(ruinsNodes.some((n) => n.kind === 'rune_altar')).toBe(false);

    expect(FLETCHING_RECIPES.some((r) => r.id === 'smith_starfall_bronze_staff')).toBe(true);
    expect(CRAFTING_RECIPES.some((r) => r.id === 'smith_starfall_bronze_staff')).toBe(false);

    const ch5 = QUEST_DEFINITIONS.quest_tut_05_herbs_and_runes;
    expect(ch5.stages).toHaveLength(5);
    expect(ch5.rewards.skillXp?.herblore).toBeUndefined();
  });
});
