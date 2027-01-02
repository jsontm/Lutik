import { computePlayerPowerLevel } from './bestiary.js';
import { computePlayerStats, xpForNextLevel } from './combat.js';
import { getEquippedTitleDef } from './cosmetics.js';
import { ITEM_TEMPLATES } from './items.js';
import { getZoneBlueprintById } from './maps.js';
import type { CharacterSlotSummary, PlayerState } from './types.js';

function resolveEquippedItemName(templateId: string | undefined, upgradeLevel?: number): string | undefined {
  if (!templateId) return undefined;
  const base = ITEM_TEMPLATES[templateId]?.name;
  if (!base) return undefined;
  return upgradeLevel && upgradeLevel > 0 ? `${base} +${upgradeLevel}` : base;
}

/**
 * Builds a rich, backward-compatible CharacterSlotSummary from a persisted PlayerState,
 * powering Lutik's MapleStory-style interactive character selection stage & stats card.
 */
export function buildCharacterSlotSummary(
  player: PlayerState,
  slotIndex: number,
  updatedAt: number,
  overrides?: { id?: string; name?: string }
): CharacterSlotSummary {
  const zoneMeta = getZoneBlueprintById(player.zoneId);
  const derived = computePlayerStats(player);
  const powerLevel = computePlayerPowerLevel(player);
  const titleDef = getEquippedTitleDef(player);

  let totalSkillLevel = 0;
  if (player.skills && typeof player.skills === 'object') {
    for (const sk of Object.values(player.skills)) {
      if (sk && typeof sk.level === 'number' && Number.isFinite(sk.level)) {
        totalSkillLevel += Math.max(1, Math.floor(sk.level));
      }
    }
  }

  let questsCompleted = 0;
  if (player.quests && typeof player.quests === 'object') {
    for (const q of Object.values(player.quests)) {
      if (q && q.status === 'completed') {
        questsCompleted += 1;
      }
    }
  }

  const eq = player.equipment ?? {};
  const equippedNames = {
    weapon: resolveEquippedItemName(eq.weapon?.templateId, eq.weapon?.upgradeLevel),
    offhand: resolveEquippedItemName(eq.offhand?.templateId, eq.offhand?.upgradeLevel),
    armor: resolveEquippedItemName(eq.armor?.templateId, eq.armor?.upgradeLevel),
    helm: resolveEquippedItemName(eq.helm?.templateId, eq.helm?.upgradeLevel),
    cape: resolveEquippedItemName(eq.cape?.templateId, eq.cape?.upgradeLevel)
  };

  const xpToNext =
    typeof player.xpToNext === 'number' && player.xpToNext > 0
      ? player.xpToNext
      : xpForNextLevel(player.level);

  return {
    id: overrides?.id ?? player.id,
    slotIndex,
    name: overrides?.name ?? player.name,
    classId: player.classId,
    jobTier: player.thirdJob ? 3 : player.subClass ? 2 : (player.jobTier ?? 0),
    subClass: player.subClass ?? null,
    thirdJob: player.thirdJob ?? null,
    level: player.level,
    zoneId: player.zoneId,
    zoneName: zoneMeta?.map.name ?? 'Valenhold Haven',
    gold: player.gold,
    weaponUpgrade: eq.weapon?.upgradeLevel ?? 0,
    equipped: {
      weapon: eq.weapon?.templateId,
      offhand: eq.offhand?.templateId,
      armor: eq.armor?.templateId,
      helm: eq.helm?.templateId,
      eyewear: eq.eyewear?.templateId,
      boots: eq.boots?.templateId,
      ring: eq.ring?.templateId,
      cape: eq.cape?.templateId,
      gloves: eq.gloves?.templateId,
      amulet: eq.amulet?.templateId
    },
    equippedNames,
    cosmetics: player.cosmetics ? { ...player.cosmetics } : undefined,
    stats: {
      maxHp: derived.maxHp,
      maxMp: derived.maxMp,
      attackPower: derived.attackPower,
      magicPower: derived.magicPower,
      defense: derived.defense,
      critChance: Math.round(derived.critChance),
      powerLevel,
      totalSkillLevel,
      xp: Math.max(0, Math.floor(player.xp ?? 0)),
      xpToNext,
      coreStats: { ...derived.coreStats },
      questsCompleted,
      bestTrialWave: Math.max(0, Math.floor(player.bestTrialWave ?? 0))
    },
    activePetId: player.activePetId ?? null,
    guildTag: player.guildTag ?? null,
    guildName: player.guildName ?? null,
    guildColor: player.guildColor ?? null,
    titleText: titleDef?.label ?? null,
    updatedAt
  };
}
