import { describe, expect, it } from 'vitest';
import {
  computePlayerStats,
  createNewPlayer,
  GEAR_TIER_BANDS,
  getCharacterProgressionSummary,
  getGearTierBandForLevel,
  getNextGearTierBand,
  grantCharacterXp,
  grantSkillXp,
  MAX_CHARACTER_LEVEL,
  MAX_SKILL_LEVEL,
  MAX_TOTAL_LEVEL,
  type SkillKey
} from '@lutik/shared';

describe('Unified Lv.200 Combat & Total Level + Every-10-Levels Gear Tier Architecture', () => {
  it('enforces unified Lv.200 caps across Character Combat Level, all 12 Skills, and 2,400 Total Level with stable high-level stat math', () => {
    expect(MAX_CHARACTER_LEVEL).toBe(200);
    expect(MAX_SKILL_LEVEL).toBe(200);
    expect(MAX_TOTAL_LEVEL).toBe(2400);

    const hero = createNewPlayer('MaxedChampion', 'knight', { skipTutorial: true });
    expect(getCharacterProgressionSummary(hero)).toMatchObject({
      combatLevel: 1,
      maxCombatLevel: 200,
      totalLevel: 12,
      maxTotalLevel: 2400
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

    // Level all 12 skills to Lv.200 -> Total Level === 2,400
    for (const skKey of Object.keys(hero.skills) as SkillKey[]) {
      let sg = 0;
      while (hero.skills[skKey].level < MAX_SKILL_LEVEL && sg++ < 500) {
        grantSkillXp(hero.skills[skKey], hero.skills[skKey].xpToNext);
      }
      expect(hero.skills[skKey].level).toBe(200);
    }

    const summary = getCharacterProgressionSummary(hero);
    expect(summary.totalLevel).toBe(2400);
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

  it('defines 21 Every-10-Levels Gear Tiers (Lv.1 Starter + Lv.10..200) mapped 2-per-Era across all 4 BiS source pillars', () => {
    expect(GEAR_TIER_BANDS).toHaveLength(21);
    expect(GEAR_TIER_BANDS[0].reqLevel).toBe(1);
    expect(GEAR_TIER_BANDS[1].reqLevel).toBe(10);
    expect(GEAR_TIER_BANDS[20].reqLevel).toBe(200);

    // Verify strictly increasing stat budgets & every 10-level step + all 4 pillars populated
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
});
