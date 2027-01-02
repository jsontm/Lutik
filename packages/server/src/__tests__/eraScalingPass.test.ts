import { describe, expect, it } from 'vitest';
import {
  ITEM_TEMPLATES,
  MONSTER_TEMPLATES,
  OVERWORLD_BLUEPRINTS,
  PQ_DEFINITIONS,
  PQ_LIST,
  QUEST_DEFINITIONS,
  RIFT_TIERS,
  SET_BONUS_DEFS,
  SKILL_PROGRESSION_ERAS,
  SLAYER_TASK_POOL,
  WORLD_BOSS_ROTATION,
  WORLD_MAP_ZONE_MAP
} from '@lutik/shared';

function getZoneMonsterLevelRange(zoneId: string): { min: number; max: number } {
  const bp = OVERWORLD_BLUEPRINTS[zoneId];
  expect(bp, `Missing overworld blueprint ${zoneId}`).toBeDefined();
  const levels = bp.spawns
    .map((s) => MONSTER_TEMPLATES[s.templateId]?.level)
    .filter((lv): lv is number => typeof lv === 'number');
  expect(levels.length, `Zone ${zoneId} should have combat spawns`).toBeGreaterThan(0);
  return { min: Math.min(...levels), max: Math.max(...levels) };
}

describe('Era 1–7 (Lv.1–140) Monotonic Map, Monster, Dungeon & Gear Scaling', () => {
  it('progresses monotonically along the East/South continent road from Era 1 Meadows to Era 4 Mirage Canyon', () => {
    const eastSouthChain = [
      { id: 'meadows', era: 1, min: 1, max: 8 },
      { id: 'briarwood_thicket', era: 1, min: 9, max: 18 },
      { id: 'goblin_outpost', era: 2, min: 21, max: 30 },
      { id: 'sunken_catacombs', era: 2, min: 31, max: 40 },
      { id: 'ruins', era: 3, min: 41, max: 50 },
      { id: 'ashen_citadel', era: 3, min: 51, max: 60 },
      { id: 'sunscorched_dunes', era: 4, min: 61, max: 70 },
      { id: 'mirage_canyon', era: 4, min: 71, max: 80 }
    ] as const;

    let prevMin = 0;
    let prevMax = 0;
    for (const step of eastSouthChain) {
      const wm = WORLD_MAP_ZONE_MAP[step.id];
      expect(wm.era).toBe(step.era);
      const range = getZoneMonsterLevelRange(step.id);
      expect(range.min, `${step.id} min monster level`).toBeGreaterThanOrEqual(step.min - 1);
      expect(range.max, `${step.id} max monster level`).toBeGreaterThanOrEqual(step.min);
      expect(range.max, `${step.id} max monster level`).toBeLessThanOrEqual(step.max);
      expect(range.min, `${step.id} min must not drop below previous zone min`).toBeGreaterThan(prevMin);
      expect(range.max, `${step.id} max must strictly exceed previous zone max`).toBeGreaterThan(prevMax);
      prevMin = range.min;
      prevMax = range.max;
    }
  });

  it('progresses monotonically along the North alpine/volcanic chain from Era 5 Frostpeak to Era 7 Caldera Core', () => {
    const northChain = [
      { id: 'frostpeak_summit', era: 5, min: 81, max: 90 },
      { id: 'glacier_ridge', era: 5, min: 91, max: 100 },
      { id: 'obsidian_caldera', era: 7, min: 121, max: 132 },
      { id: 'caldera_core', era: 7, min: 128, max: 140 }
    ] as const;

    let prevMin = 80;
    let prevMax = 80;
    for (const step of northChain) {
      const wm = WORLD_MAP_ZONE_MAP[step.id];
      expect(wm.era).toBe(step.era);
      const range = getZoneMonsterLevelRange(step.id);
      expect(range.min, `${step.id} min monster level`).toBeGreaterThanOrEqual(step.min - 1);
      expect(range.max, `${step.id} max monster level`).toBeGreaterThanOrEqual(step.min);
      expect(range.max, `${step.id} max monster level`).toBeLessThanOrEqual(step.max);
      expect(range.min, `${step.id} min must not drop below previous zone min`).toBeGreaterThan(prevMin);
      expect(range.max, `${step.id} max must strictly exceed previous zone max`).toBeGreaterThan(prevMax);
      prevMin = range.min;
      prevMax = range.max;
    }
  });

  it('aligns SKILL_PROGRESSION_ERAS region names, World Bosses, PQs, and Rifts to Era 1–7 (Lv.1–140)', () => {
    expect(SKILL_PROGRESSION_ERAS[0].regionName).toBe('Heartland Valleys');
    expect(SKILL_PROGRESSION_ERAS[1].regionName).toBe('Frontier Warfront & Crypts');
    expect(SKILL_PROGRESSION_ERAS[2].regionName).toBe('Ashen Borderlands');
    expect(SKILL_PROGRESSION_ERAS[3].regionName).toBe('Sunscorched Desert');
    expect(SKILL_PROGRESSION_ERAS[4].regionName).toBe('Frostpeak Reaches');
    expect(SKILL_PROGRESSION_ERAS[6].regionName).toBe('Obsidian Caldera');

    // World Bosses rise strictly from Era 1 (Lv.18) through Era 2 (Lv.36) & Era 6 (Lv.118) to Era 7 (Lv.140)
    const wbLevels = WORLD_BOSS_ROTATION.map((b) => b.level);
    expect(wbLevels).toEqual([18, 36, 56, 78, 98, 118, 140]);

    // PQs cover Era 1 -> Era 2 -> Era 3 -> Era 4 -> Era 5 -> Era 7 cleanly
    expect(PQ_DEFINITIONS.moonlit_crypt.minLevel).toBe(6);
    expect(PQ_DEFINITIONS.kerning_vault.minLevel).toBe(14);
    expect(PQ_DEFINITIONS.sunken_sanctum.minLevel).toBe(28);
    expect(PQ_DEFINITIONS.ashen_bastion.minLevel).toBe(45);
    expect(PQ_DEFINITIONS.desert_temple.minLevel).toBe(60);
    expect(PQ_DEFINITIONS.glacier_citadel.minLevel).toBe(80);
    expect(PQ_DEFINITIONS.obsidian_crucible.minLevel).toBe(120);
    expect(PQ_LIST.some((p) => p.id === 'glacier_citadel')).toBe(true);
    expect(PQ_LIST.some((p) => p.id === 'ashen_bastion')).toBe(true);

    // Rift Tiers 1..14 rise strictly from Lv.12 to Lv.190
    for (let i = 1; i < RIFT_TIERS.length; i++) {
      expect(RIFT_TIERS[i].recommendedLevel).toBeGreaterThan(RIFT_TIERS[i - 1].recommendedLevel);
    }
    expect(RIFT_TIERS[0].recommendedLevel).toBe(12);
    expect(RIFT_TIERS[RIFT_TIERS.length - 1].recommendedLevel).toBe(190);
  });

  it('keeps Job Trials playable at their unlock levels and every Gear Set piece aligned with its set reqLevel', () => {
    // 1st Job Trial (Lv.10 Ch. 4) stays inside Era 1 (Briarwood + Deep Shafts); 2nd Job Trial (Lv.24-30) stays inside Era 2 (Outpost + Catacombs)
    expect(QUEST_DEFINITIONS.quest_first_job_trial.requirements.minLevel).toBe(10);
    const firstJobZones = QUEST_DEFINITIONS.quest_first_job_trial.stages
      .map((s) => ('zoneId' in s.objective ? s.objective.zoneId : null))
      .filter(Boolean);
    expect(firstJobZones).toEqual(['briarwood_thicket', 'ironpeak_depths']);

    expect(QUEST_DEFINITIONS.quest_second_job_trial.requirements.minLevel).toBe(24);
    const secondJobZones = QUEST_DEFINITIONS.quest_second_job_trial.stages
      .map((s) => ('zoneId' in s.objective ? s.objective.zoneId : null))
      .filter(Boolean);
    expect(secondJobZones).toEqual(['goblin_outpost', 'sunken_catacombs']);
    expect(ITEM_TEMPLATES.ascendant_signet.minLevel).toBe(30);

    // Every Gear Set piece's minLevel is >= the set's reqLevel and within +12 levels of reqLevel
    for (const def of Object.values(SET_BONUS_DEFS)) {
      for (const pieceId of def.pieceIds) {
        const tpl = ITEM_TEMPLATES[pieceId];
        expect(tpl, `Missing piece ${pieceId}`).toBeDefined();
        const ml = tpl.minLevel ?? 1;
        expect(ml, `${pieceId} (${ml}) below set ${def.id} reqLevel (${def.reqLevel})`).toBeGreaterThanOrEqual(
          def.reqLevel
        );
        expect(ml, `${pieceId} (${ml}) drifted too far from set ${def.id} reqLevel (${def.reqLevel})`).toBeLessThanOrEqual(
          def.reqLevel + 12
        );
      }
    }

    // Slayer contracts span cleanly from Lv.1 up to Lv.134
    const minSlayerHero = Math.min(...SLAYER_TASK_POOL.map((c) => c.minHeroLevel));
    const maxSlayerHero = Math.max(...SLAYER_TASK_POOL.map((c) => c.minHeroLevel));
    expect(minSlayerHero).toBe(1);
    expect(maxSlayerHero).toBeGreaterThanOrEqual(130);
  });
});
