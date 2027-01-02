import { CLASS_DEFS } from './classes.js';
import { computeGuildBonuses } from './guilds.js';
import {
  computeActiveSetBonuses,
  getEffectiveItemStats,
  getItemRequiredJobTier,
  ITEM_TEMPLATES,
  type ActiveSetSummary
} from './items.js';
import { MOUNT_DEFS } from './mounts.js';
import { getActivePetPerk } from './pets.js';
import {
  computeSkillMilestoneBonuses,
  getEquippedSkillingTool,
  TOOL_SKILL_MAP,
  type SkillMilestoneBonuses
} from './skilling.js';
import {
  AP_PER_LEVEL,
  checkItemStatRequirements,
  computeTalentModifiers,
  CORE_STAT_META,
  DEFAULT_CORE_STATS,
  FIRST_JOB_UNLOCK_LEVEL,
  getPlayerCoreStats,
  getPlayerJobTier,
  SP_PER_LEVEL,
  SUBCLASS_DEFS,
  SUBCLASS_UNLOCK_LEVEL,
  THIRD_JOB_UNLOCK_LEVEL
} from './skillTree.js';
import { getEffectiveBasicAttack, getEquippedWeaponArchetype } from './spells.js';
import type {
  ClassId,
  CoreStatAllocation,
  CoreStatKey,
  ItemInstance,
  ItemTemplate,
  JobTier,
  PlayerState,
  SkillProgress,
  SubClassId,
  WeaponArchetype
} from './types.js';

export interface DerivedCombatStats {
  maxHp: number;
  hpBreakdown: {
    base: number;
    gear: number;
    stats: number;
    skills: number;
  };
  maxMp: number;
  attackPower: number;
  magicPower: number;
  defense: number;
  damageReductionPct: number; // 0..0.60 from active buffs like Circle of Protection
  critChance: number; // 0..85
  critDamageMultiplier: number; // base 1.65
  attackCooldownMs: number;
  attackRange: number;
  isHoldingSkillingTool: boolean;
  isUnarmed: boolean;
  weaponArchetype: WeaponArchetype;
  cooldownMultiplier: number; // e.g. 0.85 = 15% CDR
  moveSkillCooldownMultiplier: number; // e.g. 0.72 = 28% movement-ability CDR from Wayfaring Milestones
  shieldPowerPct: number;
  healPowerPct: number;
  aoeRadiusBonus: number;
  lifeLeechOnCrit: number;
  passiveHpRegen: number;
  moveSpeedBonus: number;
  gatherXpMultiplier: number; // e.g. 1.20 = +20% gathering/cooking XP
  gatherSpeedBonus: number; // e.g. 0.15 = 15% faster fishing, woodcutting, mining, foraging & siphoning
  doubleGatherChance: number; // e.g. 0.25 = +25% bonus catch/log yield
  arrowSaveChance: number; // 0..0.88 from equipped Quiver + Fletching Milestones
  runeSaveChance: number; // 0..0.85 from equipped Grimoire + Runecrafting Milestones
  skillMilestones: SkillMilestoneBonuses;
  activeSets: ActiveSetSummary[];
  coreStats: CoreStatAllocation;
  primarySkillLevel: number;
  defenseSkillLevel: number;
}

export const MAX_CHARACTER_LEVEL = 200;
export const MAX_SKILL_LEVEL = 200;

export function xpForNextLevel(level: number): number {
  if (level >= MAX_CHARACTER_LEVEL) return 0;
  if (level <= 10) {
    return Math.round(220 * Math.pow(level, 1.62) + 80 * level);
  }
  const lv10Base = Math.round(220 * Math.pow(10, 1.62) + 80 * 10); // 9,971
  if (level < 20) {
    const over = level - 10;
    return Math.round(lv10Base + over * 1050 + Math.pow(over, 1.38) * 140);
  }
  // Era 2+ (Lv.20–200): smoothly stretched (~2.33x across Lv.20→40) for ~30–50h Era 2 runway while preserving Lv.1→20 (193,563 XP)
  const lv19Base = Math.round(lv10Base + 9 * 1050 + Math.pow(9, 1.38) * 140); // 22,325
  const over20 = level - 19;
  return Math.round(lv19Base + over20 * 4400 + Math.pow(over20, 1.48) * 620);
}

export function skillXpForNext(skillLevel: number): number {
  if (skillLevel >= MAX_SKILL_LEVEL) return 0;
  if (skillLevel <= 20) {
    return Math.round(35 * Math.pow(skillLevel, 1.38) + 20);
  }
  const lv20Base = Math.round(35 * Math.pow(20, 1.38) + 20);
  const over = skillLevel - 20;
  return Math.round(lv20Base + over * 260 + Math.pow(over, 1.52) * 32);
}

export function createInitialSkill(): SkillProgress {
  return {
    level: 1,
    xp: 0,
    xpToNext: skillXpForNext(1)
  };
}

export function computePlayerStats(player: PlayerState, nowMs = Date.now()): DerivedCombatStats {
  const cls = CLASS_DEFS[player.classId];
  const jobTier = getPlayerJobTier(player);
  const isBeginner = jobTier === 0;
  const core = getPlayerCoreStats(player);
  const talents = computeTalentModifiers(player);
  const setBonus = computeActiveSetBonuses(player.equipment);
  const guildBonus = computeGuildBonuses(player.guildLevel ?? 0, player.guildHallUpgrades);
  const milestones = computeSkillMilestoneBonuses(player.skills);

  let bonusAttack = (setBonus.stats.attack ?? 0) + guildBonus.attackFlat;
  let bonusMagic = (setBonus.stats.magic ?? 0) + guildBonus.magicFlat;
  let bonusDefense = (setBonus.stats.defense ?? 0) + guildBonus.defenseFlat + milestones.defenseFlat;
  let bonusHp = (setBonus.stats.maxHp ?? 0) + guildBonus.maxHpFlat;
  let bonusMp = (setBonus.stats.maxMp ?? 0) + milestones.maxMpFlat;
  let bonusCrit = (setBonus.stats.critChance ?? 0) + guildBonus.critFlat + milestones.critFlat;
  let bonusSpeed = setBonus.stats.speed ?? 0;
  let damageReductionPct = setBonus.damageReductionPct;

  let quiverArrowSave = 0;
  let tomeRuneSave = 0;
  const jewelryMult = 1 + milestones.jewelryStatBonusPct;

  for (const [slotKey, item] of Object.entries(player.equipment)) {
    if (!item) continue;
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (tpl?.arrowSaveChance) {
      quiverArrowSave = Math.max(quiverArrowSave, tpl.arrowSaveChance);
    }
    if (tpl?.runeSaveChance) {
      tomeRuneSave = Math.max(tomeRuneSave, tpl.runeSaveChance);
    }
    const st = getEffectiveItemStats(item);
    const isJewelry = slotKey === 'ring' || slotKey === 'amulet';
    const mult = isJewelry ? jewelryMult : 1;
    bonusAttack += Math.round((st.attack ?? 0) * mult);
    bonusMagic += Math.round((st.magic ?? 0) * mult);
    bonusDefense += Math.round((st.defense ?? 0) * mult);
    bonusHp += Math.round((st.maxHp ?? 0) * mult);
    bonusMp += Math.round((st.maxMp ?? 0) * mult);
    bonusCrit += Math.round((st.critChance ?? 0) * mult);
    bonusSpeed += Math.round((st.speed ?? 0) * mult);
  }

  let buffGatherSpeed = 0;
  let buffDoubleHarvest = 0;
  let buffCritDamage = 0;
  let buffDashCdr = 0;
  let hasBuffSpeed = false;
  for (const buff of player.buffs) {
    if (buff.expiresAt <= nowMs) continue;
    bonusCrit += buff.critBonus ?? 0;
    bonusDefense += buff.defenseBonus ?? 0;
    bonusAttack += buff.attackBonus ?? 0;
    bonusMagic += buff.magicBonus ?? 0;
    if (buff.speedBonus) {
      bonusSpeed += buff.speedBonus;
      if (buff.speedBonus > 0) hasBuffSpeed = true;
    }
    if (buff.critDamageBonus) {
      buffCritDamage += buff.critDamageBonus;
    }
    if (buff.dashCdrPct) {
      buffDashCdr += buff.dashCdrPct;
    }
    if (buff.damageReductionPct) {
      damageReductionPct += buff.damageReductionPct;
    }
    if (buff.gatherSpeedBonus) {
      buffGatherSpeed += buff.gatherSpeedBonus;
    }
    if (buff.doubleHarvestChance) {
      buffDoubleHarvest += buff.doubleHarvestChance;
    }
  }
  damageReductionPct = Math.min(0.6, Math.max(0, damageReductionPct));
  const claimedDiaries = player.claimedDiaries ?? [];
  const hasMeadowsDiary = claimedDiaries.includes('diary_meadows');
  const hasSunbrookDiary = claimedDiaries.includes('diary_sunbrook');
  const hasIronpeakDepthsDiary = claimedDiaries.includes('diary_ironpeak_depths');
  const hasBlightwoodDiary = claimedDiaries.includes('diary_blightwood');
  const hasBarrowsDiary = claimedDiaries.includes('diary_bonechill_barrows');
  const hasIronfangFortressDiary = claimedDiaries.includes('diary_ironfang_fortress');
  const hasAshenRuinsDiary = claimedDiaries.includes('diary_ruins');
  const hasSlagTrenchesDiary = claimedDiaries.includes('diary_slag_trenches');
  const hasOasisHavenDiary = claimedDiaries.includes('diary_oasis_haven');
  const hasCaravanRoadDiary = claimedDiaries.includes('diary_dune_caravan_road');
  const hasMirageCanyonDiary = claimedDiaries.includes('diary_mirage_canyon');
  const hasObeliskBasinDiary = claimedDiaries.includes('diary_sunken_obelisk_basin');
  const hasSunspireApproachesDiary = claimedDiaries.includes('diary_sunspire_approaches');

  // Core stat allocation bonuses (scaled from points invested above base 4)
  const strPts = Math.max(0, core.str - DEFAULT_CORE_STATS.str);
  const dexPts = Math.max(0, core.dex - DEFAULT_CORE_STATS.dex);
  const intPts = Math.max(0, core.int - DEFAULT_CORE_STATS.int);
  const vitPts = Math.max(0, core.vit - DEFAULT_CORE_STATS.vit);

  const apAttack = strPts * 1.1 + dexPts * (player.classId === 'ranger' ? 1.1 : 0.8);
  const apMagic = intPts * 1.2;
  const apDefense = strPts * 0.45 + vitPts * 0.85;
  const apHp = strPts * 2.5 + vitPts * 10;
  const apMp = intPts * 6;
  const apCrit = dexPts * 0.35 + intPts * 0.2;
  const apSpeed = dexPts * 0.35;
  const apRegen = Math.floor(vitPts * 0.4);

  const lvlDelta = Math.max(0, player.level - 1);
  const primarySkill = player.skills.combat ?? createInitialSkill();
  const defSkill = player.skills.defense ?? createInitialSkill();

  // Beginners (jobTier 0, Lv.1–9) are intentionally scrappier & weaker until advancing to 1st Job at Lv.10!
  const beginnerVitalMult = isBeginner ? 0.85 : 1;
  const beginnerOffenseMult = isBeginner ? 0.76 : 1;
  const maxHp = Math.round(
    cls.baseHp * beginnerVitalMult +
      lvlDelta * cls.hpPerLevel +
      bonusHp +
      apHp +
      talents.maxHpFlat +
      milestones.maxHpFlat +
      (hasBlightwoodDiary ? 20 : 0) +
      (hasBarrowsDiary ? 25 : 0) +
      (hasAshenRuinsDiary ? 35 : 0) +
      (hasSlagTrenchesDiary ? 40 : 0) +
      (hasOasisHavenDiary ? 45 : 0) +
      (hasSunspireApproachesDiary ? 55 : 0)
  );
  const maxMp = Math.round(
    cls.baseMp * beginnerVitalMult +
      lvlDelta * cls.mpPerLevel +
      bonusMp +
      apMp +
      talents.maxMpFlat +
      (hasOasisHavenDiary ? 35 : 0) +
      (hasObeliskBasinDiary ? 45 : 0)
  );

  // Combat skill training steadily scales offense & defense
  const skillPowerBonus = (primarySkill.level - 1) * 1.15;
  const skillDefenseBonus = (defSkill.level - 1) * 0.95;

  const rawAttack =
    cls.baseAttack * beginnerOffenseMult +
    lvlDelta * 1.5 +
    skillPowerBonus +
    bonusAttack +
    apAttack +
    talents.attackFlat +
    (hasObeliskBasinDiary ? 6 : 0);
  const rawMagic =
    cls.baseMagic * beginnerOffenseMult +
    lvlDelta * 1.65 +
    skillPowerBonus +
    bonusMagic +
    apMagic +
    talents.magicFlat +
    (hasObeliskBasinDiary ? 6 : 0);
  const attackPower = Math.round(rawAttack * (1 + talents.attackPct));
  const magicPower = Math.round(rawMagic * (1 + talents.magicPct));
  const defense = Math.round(
    cls.baseDefense * (isBeginner ? 0.82 : 1) + lvlDelta * 1.0 + skillDefenseBonus + bonusDefense + apDefense + talents.defenseFlat
  );
  const hasFrostpeakDiary = (player.claimedDiaries ?? []).includes('diary_frostpeak');
  const rawCrit =
    (isBeginner ? Math.min(8, cls.baseCrit) : cls.baseCrit) +
    bonusCrit +
    apCrit +
    talents.critFlat +
    Math.floor(primarySkill.level / 5) +
    (hasMirageCanyonDiary ? 3 : 0) +
    (hasFrostpeakDiary ? 4 : 0);
  // Diminishing returns above 35% so early buffs feel full-strength while stacked late gear soft-caps at 65%
  const effectiveCrit = rawCrit <= 35 ? rawCrit : 35 + (rawCrit - 35) * 0.3;
  const critChance = Math.min(65, Math.max(2, Math.round(effectiveCrit)));
  const totalSpeedBonus = bonusSpeed + apSpeed + talents.speedFlat;
  const speedFloor = player.thirdJob || hasBuffSpeed ? 0.6 : 0.68;
  const speedFactor = Math.max(speedFloor, 1 - totalSpeedBonus * 0.0065) * (isBeginner ? 1.08 : 1);
  const heldTool = getEquippedSkillingTool(player);
  const isHoldingSkillingTool = Boolean(heldTool);
  const weaponArchetype = getEquippedWeaponArchetype(player);
  const isUnarmed = weaponArchetype === 'unarmed';
  const baseAttackCooldownMs = Math.round(cls.attackCooldownMs * speedFactor);
  const attackCooldownMs = isUnarmed
    ? Math.max(360, Math.round(baseAttackCooldownMs * 0.84))
    : baseAttackCooldownMs;
  const effectiveBasic = getEffectiveBasicAttack(player);
  const baseRange = effectiveBasic.range;
  const attackRange = isHoldingSkillingTool
    ? 1.55
    : isUnarmed
      ? 1.45
      : Number((baseRange + talents.attackRangeBonus).toFixed(2));
  const rawCritDmg =
    1.5 +
    (talents.critDamageBonus + setBonus.critDamageBonus) * 0.7 +
    buffCritDamage +
    (hasFrostpeakDiary ? 0.08 : 0) +
    (hasIronfangFortressDiary ? 0.04 : 0) +
    (hasSlagTrenchesDiary ? 0.05 : 0) +
    (hasMirageCanyonDiary ? 0.04 : 0) +
    (hasSunspireApproachesDiary ? 0.06 : 0);
  const critDmgCap = player.thirdJob || buffCritDamage > 0 ? 2.3 : 2.15;
  const critDamageMultiplier = Number(Math.min(critDmgCap, rawCritDmg).toFixed(2));
  const totalCdr = Math.min(0.45, talents.cooldownReduction + setBonus.cooldownReduction);
  const cooldownMultiplier = Number((1 - totalCdr).toFixed(2));

  const hpGear = Math.round(bonusHp);
  const hpStats = Math.round(apHp);
  const hpSkills = Math.round(talents.maxHpFlat + milestones.maxHpFlat);
  const hpBase = Math.max(1, maxHp - hpGear - hpStats - hpSkills);

  const petPerk = getActivePetPerk(player);
  return {
    maxHp,
    hpBreakdown: {
      base: hpBase,
      gear: hpGear,
      stats: hpStats,
      skills: hpSkills
    },
    maxMp,
    attackPower,
    magicPower,
    defense,
    damageReductionPct,
    critChance,
    critDamageMultiplier,
    attackCooldownMs,
    attackRange,
    isHoldingSkillingTool,
    isUnarmed,
    weaponArchetype,
    cooldownMultiplier,
    moveSkillCooldownMultiplier: Number(Math.max(0.5, 1 - milestones.moveSkillCdrPct - buffDashCdr).toFixed(2)),
    shieldPowerPct: Number((talents.shieldPowerPct + setBonus.shieldPowerPct + milestones.enchantPowerBonusPct).toFixed(2)),
    healPowerPct: Number((talents.healPowerPct + setBonus.healPowerPct).toFixed(2)),
    aoeRadiusBonus: Number((talents.aoeRadiusBonus + setBonus.aoeRadiusBonus).toFixed(2)),
    lifeLeechOnCrit: Math.min(0.35, Number((talents.lifeLeechOnCrit + setBonus.lifeLeechOnCrit).toFixed(3))),
    passiveHpRegen: apRegen + talents.passiveHpRegen + setBonus.passiveHpRegen + milestones.ranchRegenFlat,
    moveSpeedBonus:
      talents.moveSpeedBonus +
      setBonus.moveSpeedBonus +
      (petPerk?.moveSpeedBonus ?? 0) +
      (hasMeadowsDiary ? 0.05 : 0) +
      (hasCaravanRoadDiary ? 0.04 : 0) +
      milestones.moveSpeedBonusPct,
    gatherXpMultiplier: Number(
      (1 + setBonus.gatherXpBonus + guildBonus.gatherXpBonus + (hasIronpeakDepthsDiary ? 0.1 : 0)).toFixed(2)
    ),
    gatherSpeedBonus: Number(Math.min(0.6, buffGatherSpeed + (hasMeadowsDiary ? 0.05 : 0)).toFixed(2)),
    doubleGatherChance: Number(
      Math.min(0.65, setBonus.doubleGatherChance + buffDoubleHarvest + (hasSunbrookDiary ? 0.08 : 0)).toFixed(3)
    ),
    arrowSaveChance: Number(Math.min(0.88, quiverArrowSave + milestones.arrowSaveBonusPct).toFixed(3)),
    runeSaveChance: Number(Math.min(0.85, tomeRuneSave + milestones.runeSaveBonusPct).toFixed(3)),
    skillMilestones: milestones,
    activeSets: setBonus.sets,
    coreStats: core,
    primarySkillLevel: primarySkill.level,
    defenseSkillLevel: defSkill.level
  };
}

export function getPlayerMoveSpeedMultiplier(
  player: Pick<PlayerState, 'buffs'> &
    Partial<
      Pick<
        PlayerState,
        | 'classId'
        | 'skills'
        | 'skillRanks'
        | 'subClass'
        | 'thirdJob'
        | 'equipment'
        | 'activeMountId'
        | 'activePetId'
        | 'combatFeel'
        | 'combatAction'
        | 'claimedDiaries'
      >
    >,
  nowMs = Date.now()
): number {
  const isUnstoppable = player.buffs.some((b) => b.expiresAt > nowMs && b.unstoppable);
  let bonus = 0;
  for (const buff of player.buffs) {
    if (buff.expiresAt > nowMs && buff.moveSpeedBonus) {
      if (isUnstoppable && buff.moveSpeedBonus < 0) continue;
      bonus += buff.moveSpeedBonus;
    }
  }
  if (player.claimedDiaries?.includes('diary_meadows')) {
    bonus += 0.05;
  }
  if (player.skills) {
    bonus += computeSkillMilestoneBonuses(player.skills).moveSpeedBonusPct;
  }
  if (player.classId) {
    const talents = computeTalentModifiers({
      classId: player.classId,
      skillRanks: player.skillRanks,
      subClass: player.subClass,
      thirdJob: player.thirdJob
    });
    bonus += talents.moveSpeedBonus;
  }
  if (player.equipment) {
    bonus += computeActiveSetBonuses(player.equipment).moveSpeedBonus;
  }
  if (player.activePetId) {
    const petPerk = getActivePetPerk(player);
    if (petPerk?.moveSpeedBonus) bonus += petPerk.moveSpeedBonus;
  }
  if (player.activeMountId) {
    const mount = MOUNT_DEFS[player.activeMountId];
    if (mount) {
      bonus += mount.speedBonus;
    }
  }
  const baseMult = 1 + Math.min(0.9, Math.max(-0.45, bonus));
  if (player.combatFeel?.mode === 'weighty' && player.combatAction && nowMs < player.combatAction.endsAt) {
    const actionMult = Math.max(0, Math.min(1, player.combatAction.moveSpeedMult));
    return baseMult * actionMult;
  }
  return baseMult;
}

export function getPlayerXpMultiplier(
  player: Pick<PlayerState, 'buffs'> & Partial<Pick<PlayerState, 'activePetId' | 'claimedDiaries'>>,
  nowMs = Date.now()
): number {
  let bonus = 0;
  for (const buff of player.buffs) {
    if (buff.expiresAt > nowMs && buff.xpBonusPct) {
      bonus += buff.xpBonusPct;
    }
  }
  if (player.claimedDiaries?.includes('diary_heartland')) {
    bonus += 0.06;
  }
  if (player.claimedDiaries?.includes('diary_caldera')) {
    bonus += 0.1;
  }
  return Number((1 + Math.min(1.0, Math.max(0, bonus))).toFixed(2));
}

export interface DamageRollResult {
  damage: number;
  isCrit: boolean;
  missed: boolean;
  glancing?: boolean;
}

export function rollPlayerDamage(
  player: PlayerState,
  targetDefense: number,
  options: {
    powerMultiplier?: number;
    extraCritChance?: number;
    guaranteedCrit?: boolean;
    isFallbackRanged?: boolean;
    targetLevel?: number;
    nowMs?: number;
    rng?: () => number;
  } = {}
): DamageRollResult {
  const rng = options.rng ?? Math.random;
  const cls = CLASS_DEFS[player.classId];
  const stats = computePlayerStats(player, options.nowMs);

  // Attacking while holding a skilling tool (Fishing Pole, Woodcutting Axe, Pickaxe) is allowed
  // but deals extremely low improvised damage so combat weapons remain essential for real fights!
  const heldTool = getEquippedSkillingTool(player);
  if (heldTool) {
    const mult = options.powerMultiplier ?? 1;
    const isCrit = options.guaranteedCrit || rng() * 100 < Math.min(20, Math.round(stats.critChance * 0.4));
    const baseToolDmg = 1 + (heldTool.tier >= 3 ? 1 : 0) + (rng() < 0.35 ? 1 : 0);
    const scaled = Math.round(baseToolDmg * Math.min(1.5, Math.max(0.75, mult)) * (isCrit ? 1.45 : 1));
    const damage = Math.max(1, Math.min(isCrit ? 5 : 3, scaled));
    return { damage, isCrit, missed: false };
  }

  const isMagic = player.classId === 'wizard';
  const offensiveStat = isMagic ? stats.magicPower : stats.attackPower;
  const levelGap =
    typeof options.targetLevel === 'number' && Number.isFinite(options.targetLevel)
      ? Math.max(0, Math.floor(options.targetLevel) - Math.max(1, Math.floor(player.level)))
      : 0;

  // Wizards never miss; melee/ranged have a modest miss chance against high-defense or much higher-level foes
  if (!cls.neverMisses && !options.powerMultiplier) {
    const defMiss = (targetDefense - offensiveStat * 0.25) * 0.004;
    const levelMiss = levelGap >= 5 ? Math.min(0.26, (levelGap - 4) * 0.025) : 0;
    const missChance = Math.min(0.35, Math.max(0.03, defMiss + levelMiss));
    if (rng() < missChance) {
      return { damage: 0, isCrit: false, missed: true };
    }
  }

  const mult = options.powerMultiplier ?? 1;
  const fallbackScale = options.isFallbackRanged ? 0.35 : 1;
  const variance = 0.88 + rng() * 0.24;

  // Percentage-based defense mitigation so armor stays meaningful across all Lv.1–40+ tiers
  const effectiveDef = isMagic ? Math.max(0, targetDefense) * 0.75 : Math.max(0, targetDefense);
  const armorFactor = 100 / (100 + effectiveDef * 1.1);

  // Under-level resistance: fighting monsters 3+ levels above your hero causes glancing, heavily resisted hits
  const overLevels = Math.max(0, levelGap - 2);
  const levelPenalty =
    overLevels > 0
      ? Math.max(0.14, 1 / (1 + overLevels * 0.16 + Math.pow(overLevels, 1.35) * 0.045))
      : 1;
  const glancing = levelGap >= 5;

  const raw = Math.max(2, offensiveStat * mult * fallbackScale * armorFactor * levelPenalty) * variance;

  // High-level enemies also resist critical weakpoint strikes from significantly under-leveled attackers
  const critPenalty = levelGap >= 5 ? (levelGap - 4) * 5 : 0;
  const critRate = Math.min(75, Math.max(2, stats.critChance + (options.extraCritChance ?? 0) - critPenalty));
  const isCrit = Boolean(options.guaranteedCrit) || rng() * 100 < critRate;
  const damage = Math.max(1, Math.round(isCrit ? raw * stats.critDamageMultiplier : raw));

  return { damage, isCrit, missed: false, glancing };
}

export function rollMonsterDamage(
  monsterAttack: number,
  playerDefense: number,
  rng: () => number = Math.random,
  options?: { monsterLevel?: number; playerLevel?: number }
): number {
  const variance = 0.85 + rng() * 0.3;
  // Percentage armor mitigation ensures monsters scale dangerously while player DEF remains valuable
  const armorFactor = 100 / (100 + Math.max(0, playerDefense) * 0.35);
  let levelScale = 1;
  if (typeof options?.monsterLevel === 'number' && typeof options?.playerLevel === 'number') {
    const gap = options.monsterLevel - options.playerLevel;
    if (gap >= 3) {
      levelScale = 1 + Math.min(2.2, (gap - 2) * 0.11);
    } else if (gap <= -6) {
      levelScale = Math.max(0.45, 1 + (gap + 5) * 0.04);
    }
  }
  const mitigated = Math.max(2, monsterAttack * armorFactor * levelScale);
  return Math.max(1, Math.round(mitigated * variance));
}

export function grantSkillXp(skill: SkillProgress, amount: number): boolean {
  if (skill.level >= MAX_SKILL_LEVEL) {
    skill.xp = 0;
    skill.xpToNext = 0;
    return false;
  }
  let leveledUp = false;
  skill.xp += amount;
  while (skill.level < MAX_SKILL_LEVEL && skill.xp >= skill.xpToNext && skill.xpToNext > 0) {
    skill.xp -= skill.xpToNext;
    skill.level += 1;
    skill.xpToNext = skillXpForNext(skill.level);
    leveledUp = true;
  }
  if (skill.level >= MAX_SKILL_LEVEL) {
    skill.xp = 0;
    skill.xpToNext = 0;
  }
  return leveledUp;
}

export function grantCharacterXp(
  player: PlayerState,
  amount: number
): { leveledUp: boolean; levelsGained: number; hitCap: boolean } {
  if (player.level >= MAX_CHARACTER_LEVEL) {
    player.xp = 0;
    player.xpToNext = 0;
    return { leveledUp: false, levelsGained: 0, hitCap: false };
  }
  let levelsGained = 0;
  player.xp += amount;
  while (player.level < MAX_CHARACTER_LEVEL && player.xp >= player.xpToNext && player.xpToNext > 0) {
    player.xp -= player.xpToNext;
    player.level += 1;
    player.xpToNext = xpForNextLevel(player.level);
    player.unspentAp = (player.unspentAp ?? 0) + AP_PER_LEVEL;
    player.unspentSp = (player.unspentSp ?? 0) + SP_PER_LEVEL;
    levelsGained += 1;
  }
  const hitCap = levelsGained > 0 && player.level >= MAX_CHARACTER_LEVEL;
  if (player.level >= MAX_CHARACTER_LEVEL) {
    player.xp = 0;
    player.xpToNext = 0;
  }
  if (levelsGained > 0) {
    const derived = computePlayerStats(player);
    player.maxHp = derived.maxHp;
    player.maxMp = derived.maxMp;
    player.hp = player.maxHp;
    player.mp = player.maxMp;
  }
  return { leveledUp: levelsGained > 0, levelsGained, hitCap };
}

export function chebyshevDistance(ax: number, ay: number, bx: number, by: number): number {
  return Math.max(Math.abs(ax - bx), Math.abs(ay - by));
}

export interface FacingCandidateTarget {
  id: string;
  x: number;
  y: number;
  hp: number;
}

/**
 * Selects the closest live monster within the player's forward facing cone.
 * Used both to display the live targeting chevron over the enemy's head and
 * to lock onto that enemy when the Auto-Attack button (or Spacebar) is pressed.
 */
export function findFacingTargetMonster<T extends FacingCandidateTarget>(
  px: number,
  py: number,
  aimX: number,
  aimY: number,
  monsters: readonly T[],
  attackRange: number
): T | null {
  const aimMag = Math.hypot(aimX, aimY);
  const fx = aimMag >= 0.05 ? aimX / aimMag : 1;
  const fy = aimMag >= 0.05 ? aimY / aimMag : 0;

  const maxDetectRange = Math.max(attackRange + 3.5, 6.5);
  const minFacingDot = 0.35; // ~±69.5° generous forward arc
  const pointBlankRadius = 0.85; // always allow enemies practically overlapping the player

  let best: T | null = null;
  let bestDist = Infinity;
  let bestDot = -2;

  for (const mon of monsters) {
    if (mon.hp <= 0) continue;
    const dx = mon.x - px;
    const dy = mon.y - py;
    const dist = Math.hypot(dx, dy);
    if (dist > maxDetectRange) continue;

    const dot = dist > 0.001 ? (dx / dist) * fx + (dy / dist) * fy : 1;
    if (dist > pointBlankRadius && dot < minFacingDot) continue;

    if (!best || dist < bestDist - 0.15 || (Math.abs(dist - bestDist) <= 0.15 && dot > bestDot)) {
      best = mon;
      bestDist = dist;
      bestDot = dot;
    }
  }

  return best;
}

export interface ItemEquipRequirementCheck {
  ok: boolean;
  reasons: string[];
  isEquippable: boolean;
  requiredClass: ClassId | null;
  requiredSubClass?: SubClassId | null;
  requiredJobTier: JobTier;
  minLevel: number;
  requiredSkill: { key: keyof PlayerState['skills']; label: string; level: number; have: number } | null;
  missingStats: Array<{ stat: CoreStatKey; need: number; have: number }>;
  classMet: boolean;
  jobMet: boolean;
  subClassMet: boolean;
  levelMet: boolean;
  skillMet: boolean;
  statsMet: boolean;
}

/**
 * Unified equip requirement checker used by both server validation and client UI tags/popups.
 * Evaluates class, job tier (Beginner/1st Job/2nd Job/3rd Job), subclass, character level, skilling tool level,
 * and core stat requirements, returning every unmet reason clearly.
 */
export function checkItemEquipRequirements(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'thirdJob' | 'baseStats' | 'skills'>,
  itemOrTpl:
    | string
    | Pick<ItemInstance, 'templateId' | 'name' | 'kind' | 'slot' | 'classRestriction' | 'requiredJobTier' | 'minLevel' | 'reqStats'>
    | ItemTemplate
): ItemEquipRequirementCheck {
  const tpl: ItemTemplate | undefined =
    typeof itemOrTpl === 'string'
      ? ITEM_TEMPLATES[itemOrTpl]
      : 'templateId' in itemOrTpl
        ? ITEM_TEMPLATES[itemOrTpl.templateId]
        : itemOrTpl;

  const templateId =
    typeof itemOrTpl === 'string'
      ? itemOrTpl
      : 'templateId' in itemOrTpl
        ? itemOrTpl.templateId
        : itemOrTpl.id;
  const kind = typeof itemOrTpl === 'string' ? (tpl?.kind ?? 'material') : itemOrTpl.kind;
  const slot = typeof itemOrTpl === 'string' ? tpl?.slot : (itemOrTpl.slot ?? tpl?.slot);
  const name = typeof itemOrTpl === 'string' ? (tpl?.name ?? templateId) : itemOrTpl.name;
  const classRestriction =
    typeof itemOrTpl === 'string' ? tpl?.classRestriction : (itemOrTpl.classRestriction ?? tpl?.classRestriction);
  const subClassRestriction = tpl?.subClassRestriction ?? null;
  const minLevel = Math.max(
    1,
    typeof itemOrTpl === 'string' ? (tpl?.minLevel ?? 1) : (itemOrTpl.minLevel ?? tpl?.minLevel ?? 1)
  );
  const reqStats = typeof itemOrTpl === 'string' ? tpl?.reqStats : (itemOrTpl.reqStats ?? tpl?.reqStats);
  const rawReqJobTier =
    typeof itemOrTpl === 'string' ? tpl?.requiredJobTier : (itemOrTpl.requiredJobTier ?? tpl?.requiredJobTier);
  const requiredJobTier = getItemRequiredJobTier({
    templateId,
    kind,
    slot,
    classRestriction,
    requiredJobTier: subClassRestriction ? Math.max(2, rawReqJobTier ?? 2) as JobTier : rawReqJobTier
  });

  const isEquippable = (kind === 'equipment' || kind === 'tool') && Boolean(slot);
  const reasons: string[] = [];

  const classMet = !classRestriction || classRestriction === player.classId;
  if (isEquippable && !classMet && classRestriction) {
    reasons.push(
      `Only ${CLASS_DEFS[classRestriction].name}s can equip ${name} (you are a ${CLASS_DEFS[player.classId].name}).`
    );
  }

  const jobMet = requiredJobTier === 0 || getPlayerJobTier(player) >= requiredJobTier;
  if (isEquippable && !jobMet) {
    const jobClassName = CLASS_DEFS[classRestriction ?? player.classId].name;
    reasons.push(
      requiredJobTier === 1
        ? `Requires 1st Job (${jobClassName}, Lv.${FIRST_JOB_UNLOCK_LEVEL}) — visit your Class Master in Valenhold.`
        : requiredJobTier === 3
          ? `Requires 3rd Job Awakening (Lv.${THIRD_JOB_UNLOCK_LEVEL}) — complete the Mirror Trial via Nomad Sage Zahra.`
          : `Requires 2nd Job (Lv.${SUBCLASS_UNLOCK_LEVEL}) — visit your Class Master in Valenhold.`
    );
  }

  const subClassMet = !subClassRestriction || player.subClass === subClassRestriction;
  if (isEquippable && jobMet && !subClassMet && subClassRestriction) {
    const subName = SUBCLASS_DEFS[subClassRestriction]?.name ?? subClassRestriction;
    reasons.push(`Requires ${subName} 2nd Job specialization to equip ${name}.`);
  }

  const levelMet = kind !== 'equipment' || player.level >= minLevel;
  if (isEquippable && !levelMet) {
    reasons.push(`Requires Character Level ${minLevel} (you are Level ${player.level}).`);
  }

  let requiredSkill: ItemEquipRequirementCheck['requiredSkill'] = null;
  let skillMet = true;
  if (kind === 'tool' && tpl?.toolKind) {
    const skillKey = TOOL_SKILL_MAP[tpl.toolKind];
    const reqLvl = Math.max(1, tpl.reqSkillLevel ?? 1);
    const haveLvl = player.skills[skillKey]?.level ?? 1;
    const label = skillKey[0].toUpperCase() + skillKey.slice(1);
    requiredSkill = { key: skillKey, label, level: reqLvl, have: haveLvl };
    if (haveLvl < reqLvl) {
      skillMet = false;
      reasons.push(`Requires ${label} Lv.${reqLvl} (you are Lv.${haveLvl}).`);
    }
  }

  const statCheck = checkItemStatRequirements(player, { reqStats });
  const statsMet = kind !== 'equipment' || statCheck.ok;
  if (isEquippable && !statsMet) {
    const reqText = statCheck.missing
      .map((m) => `${m.need} ${CORE_STAT_META[m.stat].label} (have ${m.have})`)
      .join(', ');
    reasons.push(`Requires ${reqText}.`);
  }

  return {
    ok: reasons.length === 0,
    reasons,
    isEquippable,
    requiredClass: classRestriction ?? null,
    requiredSubClass: subClassRestriction,
    requiredJobTier,
    minLevel,
    requiredSkill,
    missingStats: statCheck.missing,
    classMet,
    jobMet,
    subClassMet,
    levelMet,
    skillMet,
    statsMet
  };
}
