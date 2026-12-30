import { describe, expect, it } from 'vitest';
import {
  computeDifficultyScaledBudget,
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  GEAR_DIFFICULTY_META,
  GEAR_TIER_BANDS,
  getAllGearSetsSorted,
  getCharacterProgressionSummary,
  getGearSetsForBand,
  getGearTierBandForLevel,
  getNextGearTierBand,
  grantCharacterXp,
  grantSkillXp,
  ITEM_TEMPLATES,
  MAX_CHARACTER_LEVEL,
  MAX_SKILL_LEVEL,
  MAX_TOTAL_LEVEL,
  ALL_ARTISAN_RECIPES,
  MONSTER_TEMPLATES,
  SET_BONUS_DEFS,
  type SkillKey
} from '@lutik/shared';

describe('Unified Lv.200 Combat & Total Level + Multi-Set Difficulty-Scaled Gear Architecture', () => {
  it('enforces unified Lv.200 caps across Character Combat Level, all 14 Skills, and 2,800 Total Level with stable high-level stat math', () => {
    expect(MAX_CHARACTER_LEVEL).toBe(200);
    expect(MAX_SKILL_LEVEL).toBe(200);
    expect(MAX_TOTAL_LEVEL).toBe(2800);

    const hero = createNewPlayer('MaxedChampion', 'knight', { skipTutorial: true });
    expect(getCharacterProgressionSummary(hero)).toMatchObject({
      combatLevel: 1,
      maxCombatLevel: 200,
      totalLevel: 14,
      maxTotalLevel: 2800
    });

    // Level character cleanly all the way to Lv.200
    let guard = 0;
    while (hero.level < MAX_CHARACTER_LEVEL && guard++ < 500) {
      grantCharacterXp(hero, hero.xpToNext);
    }
    expect(hero.level).toBe(200);
    expect(hero.xpToNext).toBe(0);

    // Extra XP at Lv.200 stays capped cleanly
    const extra = grantCharacterXp(hero, 999_999);
    expect(extra.leveledUp).toBe(false);
    expect(hero.level).toBe(200);

    // Level all 14 skills to Lv.200 -> Total Level === 2,800
    for (const skKey of Object.keys(hero.skills) as SkillKey[]) {
      let sg = 0;
      while (hero.skills[skKey].level < MAX_SKILL_LEVEL && sg++ < 500) {
        grantSkillXp(hero.skills[skKey], hero.skills[skKey].xpToNext);
      }
      expect(hero.skills[skKey].level).toBe(200);
    }

    const summary = getCharacterProgressionSummary(hero);
    expect(summary.totalLevel).toBe(2800);
    expect(summary.era.era).toBe(10);
    expect(summary.currentGearTier.reqLevel).toBe(200);
    expect(summary.nextGearTier).toBeNull();

    // Verify derived combat stats stay bounded & finite at Lv.200!
    const stats = computePlayerStats(hero);
    expect(Number.isFinite(stats.maxHp)).toBe(true);
    expect(stats.maxHp).toBeGreaterThan(2000);
    expect(stats.attackPower).toBeGreaterThan(400);
    expect(stats.critChance).toBeLessThanOrEqual(65);
    expect(stats.cooldownMultiplier).toBeGreaterThanOrEqual(0.55);
  });

  it('defines 21 Power Reference Bands (Lv.1-9 + Lv.10..200) and supports difficulty-scaled budgets at ANY organic level', () => {
    expect(GEAR_TIER_BANDS).toHaveLength(21);
    expect(GEAR_TIER_BANDS[0].reqLevel).toBe(1);
    expect(GEAR_TIER_BANDS[0].levelRangeLabel).toBe('Lv.1–9');
    expect(GEAR_TIER_BANDS[1].reqLevel).toBe(10);
    expect(GEAR_TIER_BANDS[1].levelRangeLabel).toBe('Lv.10–19');
    expect(GEAR_TIER_BANDS[20].reqLevel).toBe(200);
    expect(GEAR_TIER_BANDS[20].levelRangeLabel).toBe('Lv.200');

    // Verify strictly increasing reference budgets & all 4 pillars populated
    for (let i = 1; i < GEAR_TIER_BANDS.length; i++) {
      const prev = GEAR_TIER_BANDS[i - 1];
      const cur = GEAR_TIER_BANDS[i];
      expect(cur.reqLevel).toBe(i * 10);
      expect(cur.era).toBe(Math.ceil(cur.reqLevel / 20));
      expect(cur.statBudget.weaponPower).toBeGreaterThan(prev.statBudget.weaponPower);
      expect(cur.statBudget.armorDefense).toBeGreaterThan(prev.statBudget.armorDefense);
      expect(cur.statBudget.armorHp).toBeGreaterThan(prev.statBudget.armorHp);
      expect(cur.sources.monsters.length).toBeGreaterThan(5);
      expect(cur.sources.pq_dungeon.length).toBeGreaterThan(5);
      expect(cur.sources.boss_raid.length).toBeGreaterThan(5);
      expect(cur.sources.crafting.length).toBeGreaterThan(5);
    }

    // Difficulty scaling lets hard-to-craft / boss sets punch cleanly above standard sets at the same or higher level!
    const std14 = computeDifficultyScaledBudget(14, 'accessible');
    const chal14 = computeDifficultyScaledBudget(14, 'challenge');
    const mw18 = computeDifficultyScaledBudget(18, 'masterwork');
    const std22 = computeDifficultyScaledBudget(22, 'accessible');

    expect(chal14.weaponPower).toBeGreaterThan(std14.weaponPower);
    expect(chal14.effectiveLevel).toBe(14 + GEAR_DIFFICULTY_META.challenge.effectiveLevelBonus);
    expect(mw18.armorDefense).toBeGreaterThan(std22.armorDefense);
    expect(mw18.effectiveLevel).toBe(24);

    // Spot-check level band lookup & next milestone
    expect(getGearTierBandForLevel(1).reqLevel).toBe(1);
    expect(getGearTierBandForLevel(9).reqLevel).toBe(1);
    expect(getNextGearTierBand(9)?.reqLevel).toBe(10);
    expect(getGearTierBandForLevel(10).reqLevel).toBe(10);
    expect(getGearTierBandForLevel(35).reqLevel).toBe(30);
    expect(getNextGearTierBand(35)?.reqLevel).toBe(40);
    expect(getGearTierBandForLevel(200).reqLevel).toBe(200);
    expect(getNextGearTierBand(200)).toBeNull();
  });

  it('ships 19 diverse varying-level gear sets with valid items, real drops/recipes, and live combat perk stacking', () => {
    const allSets = getAllGearSetsSorted();
    expect(allSets.length).toBeGreaterThanOrEqual(19);

    // Confirm sets sit on many organic varying levels (not locked to multiples of 10)
    const nonTenLevels = new Set(allSets.map((s) => s.reqLevel).filter((lv) => lv > 1 && lv % 10 !== 0));
    expect(nonTenLevels.size).toBeGreaterThanOrEqual(10);

    // Band 0 (Lv.1-9) & Band 1 (Lv.10-19) each hold multiple distinct competing sets,
    // while higher-era sets span cleanly out across Era 2–7 (up to Band 12, Lv.120-129)!
    expect(getGearSetsForBand(0).length).toBeGreaterThanOrEqual(8);
    expect(getGearSetsForBand(1).length).toBeGreaterThanOrEqual(4);
    expect(getGearSetsForBand(12).length).toBeGreaterThanOrEqual(1);

    // Every single set piece exists in ITEM_TEMPLATES and links back to its setId
    for (const def of allSets) {
      expect(def.roleTag.length).toBeGreaterThan(4);
      expect(def.howToObtain.length).toBeGreaterThan(6);
      expect(def.pieceIds.length).toBeGreaterThanOrEqual(2);
      for (const pieceId of def.pieceIds) {
        const tpl = ITEM_TEMPLATES[pieceId];
        expect(tpl, `missing ITEM_TEMPLATES.${pieceId}`).toBeDefined();
        expect(tpl.setId).toBe(def.id);
      }
    }

    // Confirm all 10 newly added sets have real monster drops or crafting recipes
    const droppedIds = new Set(
      Object.values(MONSTER_TEMPLATES).flatMap((m) => m.drops.map((d) => d.templateId))
    );
    const craftedIds = new Set(ALL_ARTISAN_RECIPES.map((r) => r.outputTemplateId));
    const newSetIds = [
      'slime_touched',
      'boarhide_bruiser',
      'oak_acolyte',
      'wolf_stalker',
      'bronze_bulwark',
      'goblin_cutthroat',
      'hearthstone_chef',
      'ashen_raider',
      'emberglass_pyre',
      'mithril_sanctuary'
    ] as const;
    for (const sid of newSetIds) {
      for (const pieceId of SET_BONUS_DEFS[sid].pieceIds) {
        expect(
          droppedIds.has(pieceId) || craftedIds.has(pieceId),
          `piece ${pieceId} from set ${sid} must have a monster drop or crafting recipe`
        ).toBe(true);
      }
    }

    // Mix-and-match live combat test: 2pc Slime-Touched + 2pc Bronze Bulwark + 3pc Runewoven Acolyte!
    const hero = createNewPlayer('MixMatchHero', 'knight', { skipTutorial: true });
    const baseStats = computePlayerStats(hero);

    hero.equipment.ring = createItemInstance('slime_gel_ring', { id: 't_ring' });
    hero.equipment.boots = createItemInstance('slime_spongy_boots', { id: 't_boots' });
    hero.equipment.armor = createItemInstance('bronze_bulwark_plate', { id: 't_plate' });
    hero.equipment.offhand = createItemInstance('bronze_bulwark_shield', { id: 't_shield' });
    hero.equipment.helm = createItemInstance('oak_runecowl', { id: 't_helm' });
    hero.equipment.gloves = createItemInstance('oak_rune_wraps', { id: 't_gloves' });
    hero.equipment.amulet = createItemInstance('oak_focus_charm', { id: 't_amulet' });

    const mixedStats = computePlayerStats(hero);
    expect(mixedStats.activeSets.length).toBe(3);
    expect(mixedStats.passiveHpRegen).toBeGreaterThanOrEqual(baseStats.passiveHpRegen + 4);
    expect(mixedStats.damageReductionPct).toBeCloseTo(0.06, 2);
    expect(mixedStats.healPowerPct).toBeCloseTo(0.27, 2); // 0.12 (Slime) + 0.15 (Runewoven)
    expect(mixedStats.aoeRadiusBonus).toBeCloseTo(0.45, 2); // Runewoven 3pc

    // Verify Timberwolf Fang 3pc grants real lifeLeechOnCrit
    const wolfHero = createNewPlayer('WolfBuild', 'ranger', { skipTutorial: true });
    wolfHero.equipment.cape = createItemInstance('wolf_pelt_cloak', { id: 'w_cape' });
    wolfHero.equipment.gloves = createItemInstance('wolf_fang_gloves', { id: 'w_gloves' });
    wolfHero.equipment.boots = createItemInstance('wolf_stride_boots', { id: 'w_boots' });
    const wolfStats = computePlayerStats(wolfHero);
    expect(wolfStats.lifeLeechOnCrit).toBeCloseTo(0.1, 2);
  });
});
