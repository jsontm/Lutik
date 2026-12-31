import { describe, expect, it } from 'vitest';
import {
  ALL_SKILL_KEYS,
  computePlayerStats,
  computeSkillMilestoneBonuses,
  CRAFTING_RECIPES,
  createItemInstance,
  createNewPlayer,
  FLETCHING_RECIPES,
  GameWorld,
  getConsumableQuantity,
  getSkillGuide,
  getSkillMilestoneSummary,
  getZoneBlueprintById,
  ITEM_TEMPLATES,
  MemoryCharacterStore,
  normalizeLoadedPlayer,
  rollMiningBonusGem,
  RUNECRAFTING_RECIPES,
  SMITHING_RECIPES,
  type PlayerState,
  type ServerMessage
} from '@lutik/shared';

describe('Wave 1 Skilling Overhaul: Fletching, Crafting (Gems & Jewelry), Milestone Boosts, Arrows & Spell Runes', () => {
  it('registers all 15 unified skills (Combat + Defense + 13 life skills), permanent Milestone Boosts, and Crafting jewelry stat scaling', () => {
    expect(ALL_SKILL_KEYS).toHaveLength(15);
    expect(ALL_SKILL_KEYS).toContain('combat');
    expect(ALL_SKILL_KEYS).toContain('defense');
    expect(ALL_SKILL_KEYS).toContain('fletching');
    expect(ALL_SKILL_KEYS).toContain('crafting');
    expect(ALL_SKILL_KEYS).toContain('wayfaring');
    expect(ALL_SKILL_KEYS).toContain('farming');
    expect(ALL_SKILL_KEYS).toContain('ranching');

    const knight = createNewPlayer('JewelKnight', 'knight', { skipTutorial: true });
    knight.level = 40;
    knight.jobTier = 1;
    knight.equipment.ring = createItemInstance('ruby_vanguard_ring', { id: 'ring_1', rarity: 'common' });
    knight.equipment.amulet = createItemInstance('ruby_valor_amulet', { id: 'ammy_1', rarity: 'common' });

    const baseStats = computePlayerStats(knight, 1000);
    expect(baseStats.skillMilestones.jewelryStatBonusPct).toBe(0);

    // Level life skills to Lv.120 and confirm permanent cross-class Milestone Boosts activate
    knight.skills.mining.level = 120;
    knight.skills.woodcutting.level = 120;
    knight.skills.fishing.level = 120;
    knight.skills.cooking.level = 120;
    knight.skills.smithing.level = 120;
    knight.skills.fletching.level = 120;
    knight.skills.crafting.level = 120;
    knight.skills.herblore.level = 120;
    knight.skills.runecrafting.level = 120;
    knight.skills.slayer.level = 120;

    const bonuses = computeSkillMilestoneBonuses(knight.skills);
    expect(bonuses.maxHpFlat).toBeGreaterThan(0);
    expect(bonuses.maxMpFlat).toBeGreaterThan(0);
    expect(bonuses.defenseFlat).toBeGreaterThan(0);
    expect(bonuses.critFlat).toBeGreaterThan(0);
    expect(bonuses.foodHealBonusPct).toBeGreaterThan(0);
    expect(bonuses.upgradeSuccessBonusPct).toBeGreaterThan(0);
    expect(bonuses.arrowSaveBonusPct).toBeGreaterThan(0);
    expect(bonuses.jewelryStatBonusPct).toBeGreaterThanOrEqual(0.25);
    expect(bonuses.elixirDurationBonusPct).toBeGreaterThan(0);
    expect(bonuses.runeSaveBonusPct).toBeGreaterThan(0);
    expect(bonuses.bossDamageBonusPct).toBeGreaterThan(0);

    const boostedStats = computePlayerStats(knight, 1000);
    expect(boostedStats.maxHp).toBeGreaterThan(baseStats.maxHp + bonuses.maxHpFlat);
    expect(boostedStats.attackPower).toBeGreaterThan(baseStats.attackPower); // Ruby ring + amulet scaled up by Crafting!
    expect(boostedStats.defense).toBeGreaterThan(baseStats.defense);
    expect(boostedStats.critChance).toBeGreaterThan(baseStats.critChance);

    const craftSummary = getSkillMilestoneSummary('crafting', 120);
    expect(craftSummary?.current?.level).toBe(120);
    expect(craftSummary?.next?.level).toBe(160);

    // Every new skill guide includes recipes + milestones category
    expect(getSkillGuide('fletching').categories.some((c) => c.id === 'milestones')).toBe(true);
    expect(getSkillGuide('crafting').categories.some((c) => c.id === 'milestones')).toBe(true);
  });

  it('supports Fletching & Crafting benches end-to-end (arrows, gem cutting, universal rings & necklaces)', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.5);
    const msgs: ServerMessage[] = [];
    const hero = await world.addPlayer('ArtisanHero', 'wizard', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    hero.zoneId = 'valenhold';
    hero.level = 10;
    hero.skills.fletching.level = 20;
    hero.skills.crafting.level = 25;

    // Outdoor Valenhold plaza stays uncluttered: Fletching & Crafting benches live indoors inside Archery Tower & Bram's Shop!
    const valenholdNodes = getZoneBlueprintById('valenhold')!.map.resourceNodes ?? [];
    expect(valenholdNodes.some((n) => n.kind === 'fletching_bench' || n.kind === 'crafting_bench')).toBe(false);

    const archeryNodes = getZoneBlueprintById('valenhold_archery_tower')!.map.resourceNodes ?? [];
    const shopNodes = getZoneBlueprintById('valenhold_shop')!.map.resourceNodes ?? [];
    const fletchBench = archeryNodes.find((n) => n.kind === 'fletching_bench')!;
    const craftBench = shopNodes.find((n) => n.kind === 'crafting_bench')!;
    expect(fletchBench).toBeDefined();
    expect(craftBench).toBeDefined();

    // 1. Open indoor Fletching Bench in Ranger's Archery Tower & fletch Bronze Arrows
    hero.zoneId = 'valenhold_archery_tower';
    hero.x = fletchBench.x;
    hero.y = fletchBench.y + 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: fletchBench.id }, 1000);
    expect(msgs.some((m) => m.type === 'fletching_open')).toBe(true);

    hero.inventory.push(
      createItemInstance('arrow_shaft', { id: 'shafts', quantity: 20 }),
      createItemInstance('feather', { id: 'feathers', quantity: 20 }),
      createItemInstance('bronze_arrowhead', { id: 'heads', quantity: 20 })
    );
    world.handleMessage(hero.id, { type: 'fletch_recipe', recipeId: 'fletch_bronze_arrows', count: 1 }, 1200);
    world.tick(6500);
    expect(getConsumableQuantity(hero, 'bronze_arrow')).toBeGreaterThanOrEqual(15);
    expect(hero.skills.fletching.xp).toBeGreaterThan(0);
    expect(hero.diaryStats?.itemsFletched ?? 0).toBeGreaterThanOrEqual(15);

    // 2. Open indoor Crafting Bench in Bram's Provisioner Store, cut Uncut Sapphire, craft Sapphire Mana Ring & equip on a Wizard
    hero.zoneId = 'valenhold_shop';
    hero.x = craftBench.x;
    hero.y = craftBench.y - 1;
    msgs.length = 0;
    world.handleMessage(hero.id, { type: 'interact_node', nodeId: craftBench.id }, 7000);
    expect(msgs.some((m) => m.type === 'crafting_open')).toBe(true);

    hero.inventory.push(
      createItemInstance('uncut_sapphire', { id: 'gem_raw', quantity: 2 }),
      createItemInstance('bronze_bar', { id: 'bar_1', quantity: 4 })
    );
    world.handleMessage(hero.id, { type: 'craft_item_recipe', recipeId: 'craft_cut_sapphire', count: 1 }, 7200);
    world.tick(12500);
    expect(getConsumableQuantity(hero, 'cut_sapphire')).toBe(1);

    world.handleMessage(hero.id, { type: 'craft_item_recipe', recipeId: 'craft_sapphire_mana_ring', count: 1 }, 13000);
    world.tick(19000);
    const craftedRing = hero.inventory.find((i) => i.templateId === 'sapphire_mana_ring');
    expect(craftedRing).toBeDefined();
    expect(ITEM_TEMPLATES.sapphire_mana_ring.classRestriction).toBeUndefined();

    // Equip universal ring directly onto Wizard
    world.handleMessage(hero.id, { type: 'equip_item', itemId: craftedRing!.id }, 19500);
    expect(hero.equipment.ring?.templateId).toBe('sapphire_mana_ring');
  });

  it('enforces Bowman Arrow consumption, Quiver conservation, stack merging, and free Beginner Slingshot', async () => {
    const store = new MemoryCharacterStore();
    // RNG = 0.99 guarantees arrow save roll fails when testing consumption
    const world = new GameWorld(store, () => 0.99);
    const msgs: ServerMessage[] = [];
    const archer = await world.addPlayer('ArrowRanger', 'ranger', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    archer.level = 10;
    archer.jobTier = 0;

    // 1. Fresh Bowman starts with 60x Bronze Arrows; advancing to 1st Job grants +150x (= 210 total)!
    expect(archer.equipment.ammo?.templateId).toBe('bronze_arrow');
    expect(archer.equipment.ammo?.quantity).toBe(60);
    world.handleMessage(archer.id, { type: 'advance_first_job' }, 1000);
    expect(archer.jobTier).toBe(1);
    expect(archer.equipment.ammo?.templateId).toBe('bronze_arrow');
    expect(archer.equipment.ammo?.quantity).toBe(210);

    // 2. Equipping extra identical arrows merges into existing ammo stack
    const extraArrows = createItemInstance('bronze_arrow', { id: 'extra_arr', quantity: 25 });
    archer.inventory.push(extraArrows);
    world.handleMessage(archer.id, { type: 'equip_item', itemId: extraArrows.id }, 1200);
    expect(archer.equipment.ammo?.quantity).toBe(235);

    // 3. Firing ranger_volley consumes 1 arrow (with RNG 0.99)
    archer.mp = 200;
    archer.actionBars = [['ranger_volley', 'ranger_dodge_roll', '', '', '']];
    archer.equippedSpells = ['ranger_volley', 'ranger_dodge_roll'];
    world.handleMessage(archer.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 2000);
    expect(archer.equipment.ammo?.quantity).toBe(234);

    // 4. Running completely out of arrows blocks ranger_volley with warning toast, while Dodge Roll stays free
    archer.equipment.ammo = undefined;
    archer.inventory = archer.inventory.filter((i) => i.templateId !== 'bronze_arrow');
    msgs.length = 0;
    world.handleMessage(archer.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 9000);
    expect(msgs.some((m) => m.type === 'toast' && m.text.toLowerCase().includes('arrow'))).toBe(true);
    world.handleMessage(archer.id, { type: 'cast_spell', spellId: 'ranger_dodge_roll', aimX: 1, aimY: 0 }, 9200);
    expect(archer.spellCooldowns.ranger_dodge_roll).toBeGreaterThan(0);

    // 5. Quiver arrow save protects arrows when RNG < arrowSaveChance!
    const luckyWorld = new GameWorld(new MemoryCharacterStore(), () => 0.1);
    const luckyArcher = await luckyWorld.addPlayer('QuiverLucky', 'ranger', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    luckyArcher.level = 15;
    luckyArcher.jobTier = 1;
    luckyArcher.mp = 200;
    luckyArcher.equipment.weapon = createItemInstance('ashwood_bow', { id: 'bow1' });
    luckyArcher.equipment.offhand = createItemInstance('hunting_quiver', { id: 'quiv1' }); // 45% save!
    luckyArcher.equipment.ammo = createItemInstance('bronze_arrow', { id: 'arr1', quantity: 20 });
    luckyArcher.actionBars = [['ranger_volley', '', '', '', '']];
    luckyArcher.equippedSpells = ['ranger_volley'];
    luckyWorld.handleMessage(luckyArcher.id, { type: 'cast_spell', spellId: 'ranger_volley', aimX: 1, aimY: 0 }, 1000);
    expect(luckyArcher.equipment.ammo?.quantity).toBe(20); // Saved by Hunting Quiver!
  });

  it('enforces Wizard Spell Runes, Grimoire conservation, and Starlight Rune +10% universal wildcard', async () => {
    const store = new MemoryCharacterStore();
    const world = new GameWorld(store, () => 0.99);
    const msgs: ServerMessage[] = [];
    const wiz = await world.addPlayer('RuneWizard', 'wizard', (m) => msgs.push(m), {
      startOnTutorial: true,
      skipTutorial: true
    });
    wiz.level = 10;
    wiz.jobTier = 0;

    // 1. Fresh Wizard starts with 150x Spark Runes; advancing to 1st Job gifts +150x Spark (= 300) + 80x Frost Runes
    expect(getConsumableQuantity(wiz, 'spark_rune')).toBe(150);
    world.handleMessage(wiz.id, { type: 'advance_first_job' }, 1000);
    expect(getConsumableQuantity(wiz, 'spark_rune')).toBe(300);
    expect(getConsumableQuantity(wiz, 'frost_rune')).toBe(80);

    // 2. Casting wizard_arcane_bolt consumes 1 Spark Rune (RNG 0.99 fails save roll)
    wiz.mp = 200;
    wiz.actionBars = [['wizard_arcane_bolt', 'wizard_frost_nova', 'wizard_blink', '', '']];
    wiz.equippedSpells = ['wizard_arcane_bolt', 'wizard_frost_nova', 'wizard_blink'];
    world.handleMessage(wiz.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 2000);
    expect(getConsumableQuantity(wiz, 'spark_rune')).toBe(299);

    // 3. Removing all runes blocks Arcane Bolt with a clear toast, while Arcane Blink stays free!
    wiz.inventory = wiz.inventory.filter((i) => i.templateId !== 'spark_rune' && i.templateId !== 'frost_rune');
    msgs.length = 0;
    world.handleMessage(wiz.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 7000);
    expect(msgs.some((m) => m.type === 'toast' && m.text.includes('Spark Rune'))).toBe(true);
    world.handleMessage(wiz.id, { type: 'cast_spell', spellId: 'wizard_blink', aimX: 1, aimY: 0 }, 7200);
    expect(wiz.spellCooldowns.wizard_blink).toBeGreaterThan(0);

    // 4. Holding Starlight Runes substitutes cleanly for Frost Nova (and consumes 1 Starlight Rune)
    wiz.inventory.push(createItemInstance('starlight_rune', { id: 'star_1', quantity: 5 }));
    world.handleMessage(wiz.id, { type: 'cast_spell', spellId: 'wizard_frost_nova', aimX: 1, aimY: 0 }, 8000);
    expect(wiz.spellCooldowns.wizard_frost_nova).toBeGreaterThan(0);
    expect(getConsumableQuantity(wiz, 'starlight_rune')).toBe(4);

    // 5. Grimoire saves Spell Runes when RNG < runeSaveChance
    const luckyWorld = new GameWorld(new MemoryCharacterStore(), () => 0.1);
    const luckyWiz = await luckyWorld.addPlayer('TomeLucky', 'wizard', () => {}, {
      startOnTutorial: true,
      skipTutorial: true
    });
    luckyWiz.level = 15;
    luckyWiz.jobTier = 1;
    luckyWiz.mp = 200;
    luckyWiz.equipment.weapon = createItemInstance('apprentice_staff', { id: 'st1' });
    luckyWiz.equipment.offhand = createItemInstance('apprentice_tome', { id: 'tm1' }); // 30% save!
    luckyWiz.inventory.push(createItemInstance('spark_rune', { id: 'sp1', quantity: 10 }));
    luckyWiz.actionBars = [['wizard_arcane_bolt', '', '', '', '']];
    luckyWiz.equippedSpells = ['wizard_arcane_bolt'];
    luckyWorld.handleMessage(luckyWiz.id, { type: 'cast_spell', spellId: 'wizard_arcane_bolt', aimX: 1, aimY: 0 }, 1000);
    expect(getConsumableQuantity(luckyWiz, 'spark_rune')).toBe(160); // 150 starter + 10 added, saved by Apprentice Tome!
  });

  it('drops tier-scaled Uncut Gems from Mining veins and keeps Smithing, Fletching, Crafting & Runecrafting recipes cleanly partitioned', () => {
    const seq = (vals: number[]) => {
      let i = 0;
      return () => vals[i++ % vals.length]!;
    };
    expect(rollMiningBonusGem('copper_vein', 0, seq([0.01, 0.2]))).toBe('uncut_sapphire');
    expect(rollMiningBonusGem('iron_vein', 0, seq([0.01, 0.5]))).toBe('uncut_emerald');
    expect(rollMiningBonusGem('mithril_vein', 0, seq([0.01, 0.5]))).toBe('uncut_ruby');
    expect(rollMiningBonusGem('starlight_vein', 0, seq([0.01, 0.5]))).toBe('uncut_diamond');
    expect(rollMiningBonusGem('obsidian_vein', 0, seq([0.01, 0.5]))).toBe('uncut_obsidian_heart');
    expect(rollMiningBonusGem('copper_vein', 0, () => 0.99)).toBeNull();

    // Every artisan discipline owns healthy, distinct recipe rosters
    expect(SMITHING_RECIPES.length).toBeGreaterThanOrEqual(45);
    expect(FLETCHING_RECIPES.length).toBeGreaterThanOrEqual(25);
    expect(CRAFTING_RECIPES.length).toBeGreaterThanOrEqual(30);
    expect(RUNECRAFTING_RECIPES.length).toBeGreaterThanOrEqual(30);
  });

  it('migrates legacy melee/magic/distance saves into unified Combat skill without losing progress and separates Character Level vs Combat Skill hiscores', async () => {
    const makeLegacyHero = (
      name: string,
      classId: 'knight' | 'wizard' | 'ranger',
      legacySkills: Record<string, { level: number; xp: number; xpToNext: number }>
    ): PlayerState => {
      const base = createNewPlayer(name, classId, { skipTutorial: true });
      const raw = base.skills as unknown as Record<string, unknown>;
      delete raw.combat;
      Object.assign(raw, legacySkills);
      return normalizeLoadedPlayer(base);
    };

    const legacyKnight = makeLegacyHero('OldKnight', 'knight', {
      melee: { level: 42, xp: 550, xpToNext: 1000 },
      magic: { level: 1, xp: 0, xpToNext: 55 },
      distance: { level: 1, xp: 0, xpToNext: 55 }
    });
    expect(legacyKnight.skills.combat.level).toBe(42);
    expect(legacyKnight.skills.combat.xp).toBe(550);
    expect('melee' in legacyKnight.skills).toBe(false);
    expect('magic' in legacyKnight.skills).toBe(false);
    expect('distance' in legacyKnight.skills).toBe(false);

    const legacyWizard = makeLegacyHero('OldWizard', 'wizard', {
      melee: { level: 1, xp: 0, xpToNext: 55 },
      magic: { level: 37, xp: 310, xpToNext: 1000 },
      distance: { level: 1, xp: 0, xpToNext: 55 }
    });
    expect(legacyWizard.skills.combat.level).toBe(37);
    expect(legacyWizard.skills.combat.xp).toBe(310);

    const legacyBowman = makeLegacyHero('OldBowman', 'ranger', {
      melee: { level: 1, xp: 0, xpToNext: 55 },
      magic: { level: 1, xp: 0, xpToNext: 55 },
      distance: { level: 51, xp: 820, xpToNext: 1000 }
    });
    expect(legacyBowman.skills.combat.level).toBe(51);
    expect(legacyBowman.skills.combat.xp).toBe(820);

    // Hiscores: 'combat' ranks Hero Level while 'combat_skill' ranks unified Combat Skill (and legacy melee/magic/distance redirect cleanly)
    const world = new GameWorld(new MemoryCharacterStore(), () => 0.5);
    const p1 = await world.addPlayer('HighHeroLowSkill', 'knight', () => {}, { skipTutorial: true });
    p1.level = 50;
    p1.skills.combat.level = 12;
    const p2 = await world.addPlayer('LowHeroHighSkill', 'ranger', () => {}, { skipTutorial: true });
    p2.level = 20;
    p2.skills.combat.level = 65;

    const heroLevelBoard = await world.computeHiscores('combat');
    expect(heroLevelBoard.entries[0]?.name).toBe('HighHeroLowSkill');

    const combatSkillBoard = await world.computeHiscores('combat_skill');
    expect(combatSkillBoard.entries[0]?.name).toBe('LowHeroHighSkill');
    expect(combatSkillBoard.entries[0]?.primaryValue).toBe(65);

    const legacyQuery = await world.computeHiscores('distance' as unknown as 'combat_skill');
    expect(legacyQuery.category).toBe('combat_skill');
    expect(legacyQuery.entries[0]?.name).toBe('LowHeroHighSkill');
  });
});
