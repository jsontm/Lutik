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
import { getEquippedSkillingTool, TOOL_SKILL_MAP } from './skilling.js';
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
  SUBCLASS_UNLOCK_LEVEL
} from './skillTree.js';
import { getEquippedBasicAttack } from './spells.js';
import type {
  ClassId,
  CoreStatAllocation,
  CoreStatKey,
  ItemInstance,
  ItemTemplate,
  PlayerState,
  SkillProgress
} from './types.js';

export interface DerivedCombatStats {
  maxHp: number;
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
  cooldownMultiplier: number; // e.g. 0.85 = 15% CDR
  shieldPowerPct: number;
  healPowerPct: number;
  aoeRadiusBonus: number;
  lifeLeechOnCrit: number;
  passiveHpRegen: number;
  moveSpeedBonus: number;
  gatherXpMultiplier: number; // e.g. 1.20 = +20% gathering/cooking XP
  doubleGatherChance: number; // e.g. 0.25 = +25% bonus catch/log yield
  activeSets: ActiveSetSummary[];
  coreStats: CoreStatAllocation;
  primarySkillLevel: number;
  defenseSkillLevel: number;
}

export function xpForNextLevel(level: number): number {
  if (level <= 10) {
    return Math.round(220 * Math.pow(level, 1.62) + 80 * level);
  }
  const lv10Base = Math.round(220 * Math.pow(10, 1.62) + 80 * 10); // 9,975
  const over = level - 10;
  return Math.round(lv10Base + over * 1050 + Math.pow(over, 1.38) * 140);
}

export function skillXpForNext(skillLevel: number): number {
  return Math.round(35 * Math.pow(skillLevel, 1.38) + 20);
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
  const guildBonus = computeGuildBonuses(player.guildLevel ?? 0);

  let bonusAttack = (setBonus.stats.attack ?? 0) + guildBonus.attackFlat;
  let bonusMagic = (setBonus.stats.magic ?? 0) + guildBonus.magicFlat;
  let bonusDefense = (setBonus.stats.defense ?? 0) + guildBonus.defenseFlat;
  let bonusHp = (setBonus.stats.maxHp ?? 0) + guildBonus.maxHpFlat;
  let bonusMp = setBonus.stats.maxMp ?? 0;
  let bonusCrit = (setBonus.stats.critChance ?? 0) + guildBonus.critFlat;
  let bonusSpeed = setBonus.stats.speed ?? 0;
  let damageReductionPct = 0;

  for (const item of Object.values(player.equipment)) {
    if (!item) continue;
    const st = getEffectiveItemStats(item);
    bonusAttack += st.attack ?? 0;
    bonusMagic += st.magic ?? 0;
    bonusDefense += st.defense ?? 0;
    bonusHp += st.maxHp ?? 0;
    bonusMp += st.maxMp ?? 0;
    bonusCrit += st.critChance ?? 0;
    bonusSpeed += st.speed ?? 0;
  }

  for (const buff of player.buffs) {
    if (buff.expiresAt <= nowMs) continue;
    bonusCrit += buff.critBonus ?? 0;
    bonusDefense += buff.defenseBonus ?? 0;
    bonusAttack += buff.attackBonus ?? 0;
    bonusMagic += buff.magicBonus ?? 0;
    if (buff.damageReductionPct) {
      damageReductionPct += buff.damageReductionPct;
    }
  }
  damageReductionPct = Math.min(0.6, Math.max(0, damageReductionPct));

  // MapleStory-inspired manual AP stat bonuses (scaled from points invested above base 4)
  const strPts = Math.max(0, core.str - DEFAULT_CORE_STATS.str);
  const dexPts = Math.max(0, core.dex - DEFAULT_CORE_STATS.dex);
  const intPts = Math.max(0, core.int - DEFAULT_CORE_STATS.int);
  const vitPts = Math.max(0, core.vit - DEFAULT_CORE_STATS.vit);

  const apAttack = strPts * 2.2 + dexPts * (player.classId === 'ranger' ? 2.2 : 1.6);
  const apMagic = intPts * 2.4;
  const apDefense = strPts * 0.6 + vitPts * 1.2;
  const apHp = strPts * 3 + vitPts * 14;
  const apMp = intPts * 8;
  const apCrit = dexPts * 0.7 + intPts * 0.4;
  const apSpeed = dexPts * 0.9;
  const apRegen = Math.floor(vitPts * 0.5);

  const lvlDelta = Math.max(0, player.level - 1);
  const primarySkill = player.skills[cls.primarySkill];
  const defSkill = player.skills.defense;

  // Beginners (jobTier 0, Lv.1–9) are intentionally scrappier & weaker until advancing to 1st Job at Lv.10!
  const beginnerVitalMult = isBeginner ? 0.85 : 1;
  const beginnerOffenseMult = isBeginner ? 0.76 : 1;
  const maxHp = Math.round((cls.baseHp * beginnerVitalMult) + lvlDelta * cls.hpPerLevel + bonusHp + apHp + talents.maxHpFlat);
  const maxMp = Math.round((cls.baseMp * beginnerVitalMult) + lvlDelta * cls.mpPerLevel + bonusMp + apMp + talents.maxMpFlat);

  // Skill training (Mirage Realms style) directly scales offense & defense
  const skillPowerBonus = (primarySkill.level - 1) * 2.6;
  const skillDefenseBonus = (defSkill.level - 1) * 2.1;

  const rawAttack = cls.baseAttack * beginnerOffenseMult + lvlDelta * 2.2 + skillPowerBonus + bonusAttack + apAttack + talents.attackFlat;
  const rawMagic = cls.baseMagic * beginnerOffenseMult + lvlDelta * 2.5 + skillPowerBonus + bonusMagic + apMagic + talents.magicFlat;
  const attackPower = Math.round(rawAttack * (1 + talents.attackPct));
  const magicPower = Math.round(rawMagic * (1 + talents.magicPct));
  const defense = Math.round(
    cls.baseDefense * (isBeginner ? 0.82 : 1) + lvlDelta * 1.4 + skillDefenseBonus + bonusDefense + apDefense + talents.defenseFlat
  );
  const hasFrostpeakDiary = (player.claimedDiaries ?? []).includes('diary_frostpeak');
  const critChance = Math.min(
    85,
    Math.max(
      2,
      Math.round(
        (isBeginner ? Math.min(8, cls.baseCrit) : cls.baseCrit) +
          bonusCrit +
          apCrit +
          talents.critFlat +
          Math.floor(primarySkill.level / 4) +
          (hasFrostpeakDiary ? 4 : 0)
      )
    )
  );
  const totalSpeedBonus = bonusSpeed + apSpeed + talents.speedFlat;
  const speedFactor = Math.max(0.5, 1 - totalSpeedBonus * 0.01) * (isBeginner ? 1.08 : 1);
  const attackCooldownMs = Math.round(cls.attackCooldownMs * speedFactor);
  const heldTool = getEquippedSkillingTool(player);
  const isHoldingSkillingTool = Boolean(heldTool);
  const equippedBasic = getEquippedBasicAttack(player);
  const baseRange = equippedBasic.range;
  const attackRange = isHoldingSkillingTool
    ? 1.55
    : Number((baseRange + talents.attackRangeBonus).toFixed(2));
  const critDamageMultiplier = Number(
    (1.65 + talents.critDamageBonus + setBonus.critDamageBonus + (hasFrostpeakDiary ? 0.08 : 0)).toFixed(2)
  );
  const totalCdr = Math.min(0.45, talents.cooldownReduction + setBonus.cooldownReduction);
  const cooldownMultiplier = Number((1 - totalCdr).toFixed(2));

  return {
    maxHp,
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
    cooldownMultiplier,
    shieldPowerPct: talents.shieldPowerPct + setBonus.shieldPowerPct,
    healPowerPct: talents.healPowerPct,
    aoeRadiusBonus: talents.aoeRadiusBonus,
    lifeLeechOnCrit: talents.lifeLeechOnCrit,
    passiveHpRegen: apRegen + talents.passiveHpRegen,
    moveSpeedBonus: talents.moveSpeedBonus + setBonus.moveSpeedBonus,
    gatherXpMultiplier: Number((1 + setBonus.gatherXpBonus + guildBonus.gatherXpBonus).toFixed(2)),
    doubleGatherChance: setBonus.doubleGatherChance,
    activeSets: setBonus.sets,
    coreStats: core,
    primarySkillLevel: primarySkill.level,
    defenseSkillLevel: defSkill.level
  };
}

export function getPlayerMoveSpeedMultiplier(
  player: Pick<PlayerState, 'buffs'> &
    Partial<Pick<PlayerState, 'classId' | 'skillRanks' | 'subClass' | 'equipment' | 'activeMountId'>>,
  nowMs = Date.now()
): number {
  let bonus = 0;
  for (const buff of player.buffs) {
    if (buff.expiresAt > nowMs && buff.moveSpeedBonus) {
      bonus += buff.moveSpeedBonus;
    }
  }
  if (player.classId) {
    const talents = computeTalentModifiers({
      classId: player.classId,
      skillRanks: player.skillRanks,
      subClass: player.subClass
    });
    bonus += talents.moveSpeedBonus;
  }
  if (player.equipment) {
    bonus += computeActiveSetBonuses(player.equipment).moveSpeedBonus;
  }
  if (player.activeMountId) {
    const mount = MOUNT_DEFS[player.activeMountId];
    if (mount) {
      bonus += mount.speedBonus;
    }
  }
  return 1 + Math.min(0.75, Math.max(-0.45, bonus));
}

export function getPlayerXpMultiplier(
  player: Pick<PlayerState, 'buffs'>,
  nowMs = Date.now()
): number {
  let bonus = 0;
  for (const buff of player.buffs) {
    if (buff.expiresAt > nowMs && buff.xpBonusPct) {
      bonus += buff.xpBonusPct;
    }
  }
  return Number((1 + Math.min(1.0, Math.max(0, bonus))).toFixed(2));
}

export interface DamageRollResult {
  damage: number;
  isCrit: boolean;
  missed: boolean;
}

export function rollPlayerDamage(
  player: PlayerState,
  targetDefense: number,
  options: {
    powerMultiplier?: number;
    extraCritChance?: number;
    isFallbackRanged?: boolean;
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
    const isCrit = rng() * 100 < Math.min(20, Math.round(stats.critChance * 0.4));
    const baseToolDmg = 1 + (heldTool.tier >= 3 ? 1 : 0) + (rng() < 0.35 ? 1 : 0);
    const scaled = Math.round(baseToolDmg * Math.min(1.5, Math.max(0.75, mult)) * (isCrit ? 1.45 : 1));
    const damage = Math.max(1, Math.min(isCrit ? 5 : 3, scaled));
    return { damage, isCrit, missed: false };
  }

  const isMagic = player.classId === 'wizard';
  const offensiveStat = isMagic ? stats.magicPower : stats.attackPower;

  // Classic Mirage Realms feel: Wizards never miss; melee/ranged have small miss chance against higher defense
  if (!cls.neverMisses && !options.powerMultiplier) {
    const missChance = Math.min(0.18, Math.max(0.03, (targetDefense - offensiveStat * 0.4) * 0.01));
    if (rng() < missChance) {
      return { damage: 0, isCrit: false, missed: true };
    }
  }

  const mult = options.powerMultiplier ?? 1;
  const fallbackScale = options.isFallbackRanged ? 0.35 : 1;
  const variance = 0.88 + rng() * 0.24;

  // Wizards bypass part of physical defense
  const effectiveDef = isMagic ? targetDefense * 0.3 : targetDefense * 0.55;
  const raw = Math.max(2, offensiveStat * mult * fallbackScale - effectiveDef) * variance;

  const critRate = Math.min(90, stats.critChance + (options.extraCritChance ?? 0));
  const isCrit = rng() * 100 < critRate;
  const damage = Math.max(1, Math.round(isCrit ? raw * stats.critDamageMultiplier : raw));

  return { damage, isCrit, missed: false };
}

export function rollMonsterDamage(
  monsterAttack: number,
  playerDefense: number,
  rng: () => number = Math.random
): number {
  const variance = 0.85 + rng() * 0.3;
  const mitigated = Math.max(1, monsterAttack - playerDefense * 0.58);
  return Math.max(1, Math.round(mitigated * variance));
}

export function grantSkillXp(skill: SkillProgress, amount: number): boolean {
  let leveledUp = false;
  skill.xp += amount;
  while (skill.xp >= skill.xpToNext) {
    skill.xp -= skill.xpToNext;
    skill.level += 1;
    skill.xpToNext = skillXpForNext(skill.level);
    leveledUp = true;
  }
  return leveledUp;
}

export function grantCharacterXp(player: PlayerState, amount: number): { leveledUp: boolean; levelsGained: number } {
  let levelsGained = 0;
  player.xp += amount;
  while (player.xp >= player.xpToNext) {
    player.xp -= player.xpToNext;
    player.level += 1;
    player.xpToNext = xpForNextLevel(player.level);
    player.unspentAp = (player.unspentAp ?? 0) + AP_PER_LEVEL;
    player.unspentSp = (player.unspentSp ?? 0) + SP_PER_LEVEL;
    levelsGained += 1;
  }
  if (levelsGained > 0) {
    const derived = computePlayerStats(player);
    player.maxHp = derived.maxHp;
    player.maxMp = derived.maxMp;
    player.hp = player.maxHp;
    player.mp = player.maxMp;
  }
  return { leveledUp: levelsGained > 0, levelsGained };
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
  requiredJobTier: 0 | 1 | 2;
  minLevel: number;
  requiredSkill: { key: keyof PlayerState['skills']; label: string; level: number; have: number } | null;
  missingStats: Array<{ stat: CoreStatKey; need: number; have: number }>;
  classMet: boolean;
  jobMet: boolean;
  levelMet: boolean;
  skillMet: boolean;
  statsMet: boolean;
}

/**
 * Unified equip requirement checker used by both server validation and client UI tags/popups.
 * Evaluates class, job tier (Beginner/1st Job/2nd Job), character level, skilling tool level,
 * and core stat requirements, returning every unmet reason clearly.
 */
export function checkItemEquipRequirements(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'baseStats' | 'skills'>,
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
    requiredJobTier: rawReqJobTier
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
        ? `Requires 1st Job (${jobClassName}, Lv.${FIRST_JOB_UNLOCK_LEVEL}) — advance in Menu → Jobs.`
        : `Requires 2nd Job (Lv.${SUBCLASS_UNLOCK_LEVEL}) — specialize in Menu → Jobs.`
    );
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
    requiredJobTier,
    minLevel,
    requiredSkill,
    missingStats: statCheck.missing,
    classMet,
    jobMet,
    levelMet,
    skillMet,
    statsMet
  };
}
