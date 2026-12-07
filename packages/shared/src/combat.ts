import { CLASS_DEFS } from './classes.js';
import { getEffectiveItemStats } from './items.js';
import type { PlayerState, SkillProgress } from './types.js';

export interface DerivedCombatStats {
  maxHp: number;
  maxMp: number;
  attackPower: number;
  magicPower: number;
  defense: number;
  critChance: number; // 0..85
  attackCooldownMs: number;
  primarySkillLevel: number;
  defenseSkillLevel: number;
}

export function xpForNextLevel(level: number): number {
  return Math.round(90 * Math.pow(level, 1.55) + 30 * level);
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

  let bonusAttack = 0;
  let bonusMagic = 0;
  let bonusDefense = 0;
  let bonusHp = 0;
  let bonusMp = 0;
  let bonusCrit = 0;
  let bonusSpeed = 0;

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
  }

  const lvlDelta = Math.max(0, player.level - 1);
  const primarySkill = player.skills[cls.primarySkill];
  const defSkill = player.skills.defense;

  const maxHp = cls.baseHp + lvlDelta * cls.hpPerLevel + bonusHp;
  const maxMp = cls.baseMp + lvlDelta * cls.mpPerLevel + bonusMp;

  // Skill training (Mirage Realms style) directly scales offense & defense
  const skillPowerBonus = (primarySkill.level - 1) * 2.6;
  const skillDefenseBonus = (defSkill.level - 1) * 2.1;

  const attackPower = Math.round(cls.baseAttack + lvlDelta * 2.2 + skillPowerBonus + bonusAttack);
  const magicPower = Math.round(cls.baseMagic + lvlDelta * 2.5 + skillPowerBonus + bonusMagic);
  const defense = Math.round(cls.baseDefense + lvlDelta * 1.4 + skillDefenseBonus + bonusDefense);
  const critChance = Math.min(85, Math.max(2, cls.baseCrit + bonusCrit + Math.floor(primarySkill.level / 4)));
  const speedFactor = Math.max(0.55, 1 - bonusSpeed * 0.01);
  const attackCooldownMs = Math.round(cls.attackCooldownMs * speedFactor);

  return {
    maxHp,
    maxMp,
    attackPower,
    magicPower,
    defense,
    critChance,
    attackCooldownMs,
    primarySkillLevel: primarySkill.level,
    defenseSkillLevel: defSkill.level
  };
}

export function getPlayerMoveSpeedMultiplier(player: Pick<PlayerState, 'buffs'>, nowMs = Date.now()): number {
  let bonus = 0;
  for (const buff of player.buffs) {
    if (buff.expiresAt > nowMs && buff.moveSpeedBonus) {
      bonus += buff.moveSpeedBonus;
    }
  }
  return 1 + Math.min(0.45, Math.max(0, bonus));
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
  const damage = Math.max(1, Math.round(isCrit ? raw * 1.65 : raw));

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
