import { getCollectionLogSummary, hasDiaryPerk } from './diaries.js';
import { computeGuildBonuses } from './guilds.js';
import { getEffectiveItemStats, ITEM_TEMPLATES, MAX_BANK_SIZE } from './items.js';
import { getPlayerQuestPoints } from './quests.js';
import type {
  DamageSkinId,
  EquipSlot,
  ItemInstance,
  MonsterState,
  PlayerState,
  PublicPlayer,
  Rarity,
  StatBlock
} from './types.js';

export interface DamageSkinDef {
  id: DamageSkinId;
  name: string;
  tagline: string;
  unlockLabel: string;
  hitColor: string;
  critColor: string;
  critOutline: string;
  critPrefix: string;
  fontFamily: string;
  sampleText: string;
}

export const DAMAGE_SKINS: Record<DamageSkinId, DamageSkinDef> = {
  classic: {
    id: 'classic',
    name: 'Classic Gold',
    tagline: 'Timeless bright white hits & golden critical strikes.',
    unlockLabel: 'Unlocked by default',
    hitColor: '#fff6e0',
    critColor: '#ffd659',
    critOutline: '#2a1604',
    critPrefix: '✦',
    fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
    sampleText: '✦148!'
  },
  ember: {
    id: 'ember',
    name: 'Crimson Ember',
    tagline: 'Blazing magma hits with fiery sunburst critical strikes.',
    unlockLabel: 'Hero Lv.3 or 1 Completed Quest',
    hitColor: '#ff9654',
    critColor: '#ff4d3d',
    critOutline: '#260604',
    critPrefix: '🔥',
    fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
    sampleText: '🔥215!'
  },
  frost: {
    id: 'frost',
    name: 'Arcane Frost',
    tagline: 'Crystalline glacier blues & sparkling diamond crits.',
    unlockLabel: '1 Completed Quest or Magic/Fishing Lv.3',
    hitColor: '#9be7ff',
    critColor: '#38bdf8',
    critOutline: '#061a2e',
    critPrefix: '❄',
    fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
    sampleText: '❄184!'
  },
  retro: {
    id: 'retro',
    name: 'Retro 8-Bit',
    tagline: 'Chunky emerald-arcade pixel digits with hard ink shadows.',
    unlockLabel: '3 Collection Log Finds or 1 Zone Diary',
    hitColor: '#86efac',
    critColor: '#fde047',
    critOutline: '#051409',
    critPrefix: '★',
    fontFamily: '"Silkscreen", monospace',
    sampleText: '★199!'
  },
  starlight: {
    id: 'starlight',
    name: 'Starlight Prism',
    tagline: 'Radiant astral violet hits & celestial star-burst crits.',
    unlockLabel: 'Hero Lv.5, 5 Collection Log Finds, or 1 Zone Diary',
    hitColor: '#e8b4ff',
    critColor: '#f5d0fe',
    critOutline: '#250a38',
    critPrefix: '✧',
    fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
    sampleText: '✧310!'
  },
  gladiator: {
    id: 'gladiator',
    name: 'Gladiator Gold',
    tagline: 'Gilded colosseum impacts & blazing crimson-gold Arena Champion crits.',
    unlockLabel: 'Clear Wave 5 in the Endless Trial Arena',
    hitColor: '#fde047',
    critColor: '#fb7185',
    critOutline: '#3b0712',
    critPrefix: '⚔',
    fontFamily: '"Silkscreen", "JetBrains Mono", monospace',
    sampleText: '⚔420!'
  }
};

export const DAMAGE_SKIN_LIST: DamageSkinDef[] = [
  DAMAGE_SKINS.classic,
  DAMAGE_SKINS.ember,
  DAMAGE_SKINS.frost,
  DAMAGE_SKINS.retro,
  DAMAGE_SKINS.starlight,
  DAMAGE_SKINS.gladiator
];

export function isDamageSkinUnlocked(
  player: Pick<PlayerState, 'level' | 'skills' | 'quests' | 'collectionLog' | 'claimedDiaries' | 'bestTrialWave'>,
  skinId: DamageSkinId
): boolean {
  if (skinId === 'classic') return true;
  const completedQuests = getPlayerQuestPoints(player).completedCount;
  const clogFound = getCollectionLogSummary(player).discovered;
  const diaries = player.claimedDiaries?.length ?? 0;

  switch (skinId) {
    case 'ember':
      return player.level >= 3 || completedQuests >= 1;
    case 'frost':
      return (
        completedQuests >= 1 ||
        (player.skills.combat?.level ?? 1) >= 3 ||
        (player.skills.fishing?.level ?? 1) >= 3
      );
    case 'retro':
      return clogFound >= 3 || diaries >= 1;
    case 'starlight':
      return player.level >= 5 || clogFound >= 5 || diaries >= 1;
    case 'gladiator':
      return (player.bestTrialWave ?? 0) >= 5;
    default:
      return false;
  }
}

/**
 * Safe junk filter for 1-tap "Sell Common Gear":
 * Only sells UNLOCKED, un-upgraded (+0), un-scrolled, Common-rarity equipment.
 * Never touches tools, potions, food, materials, scrolls, rare+ loot, or locked items.
 */
export function isJunkSellableItem(item: ItemInstance): boolean {
  if (item.locked) return false;
  if (item.kind !== 'equipment') return false;
  if (item.rarity !== 'common') return false;
  if (item.upgradeLevel > 0) return false;
  if ((item.scrollSuccesses ?? 0) > 0) return false;
  return true;
}

export function getJunkSellSummary(
  player: Pick<PlayerState, 'inventory' | 'claimedDiaries'>
): { count: number; totalGold: number; itemIds: string[] } {
  const diaryMult = hasDiaryPerk(player, 'valenhold_sell_bonus') ? 1.15 : 1;
  let count = 0;
  let totalGold = 0;
  const itemIds: string[] = [];

  for (const item of player.inventory) {
    if (!isJunkSellableItem(item)) continue;
    const baseVal = Math.max(1, item.sellValue + item.upgradeLevel * 15);
    const unitVal = Math.max(1, Math.round(baseVal * diaryMult));
    const qty = Math.max(1, item.quantity);
    count += qty;
    totalGold += unitVal * qty;
    itemIds.push(item.id);
  }

  return { count, totalGold, itemIds };
}

/**
 * Bag "Sell All" filter:
 * Sells every UNLOCKED item currently in the Bag (all rarities of gear, materials,
 * consumables, scrolls, tools). Always preserves Locked (🔒) items, equipped items,
 * and Quest Pouch items.
 */
export function isBagSellAllItem(item: ItemInstance): boolean {
  return !item.locked && item.kind !== 'quest';
}

const RARE_OR_HIGHER_RARITIES = new Set<Rarity>(['rare', 'epic', 'mythic']);

const RARITY_SORT_RANK: Record<Rarity, number> = {
  mythic: 5,
  epic: 4,
  rare: 3,
  uncommon: 2,
  common: 1
};

const KIND_SORT_RANK: Record<ItemInstance['kind'], number> = {
  tool: 0,
  equipment: 1,
  consumable: 2,
  material: 3,
  quest: 4
};

const SLOT_SORT_RANK: Record<EquipSlot, number> = {
  weapon: 0,
  offhand: 1,
  ammo: 2,
  helm: 3,
  eyewear: 4,
  armor: 5,
  cape: 6,
  gloves: 7,
  boots: 8,
  ring: 9,
  amulet: 10
};

/**
 * Identifies items worth protecting before a bulk "Sell All" action:
 * skilling tools, Rare+ items, upgraded (+1+) gear, or scrolled gear.
 */
export function isValuableBagItem(item: ItemInstance): boolean {
  if (item.kind === 'tool') return true;
  if (RARE_OR_HIGHER_RARITIES.has(item.rarity)) return true;
  if (item.upgradeLevel > 0 || (item.scrollSuccesses ?? 0) > 0) return true;
  return false;
}

export function getBagSellAllSummary(
  player: Pick<PlayerState, 'inventory' | 'claimedDiaries'>
): {
  count: number;
  totalGold: number;
  itemIds: string[];
  toolCount: number;
  rareOrHigherCount: number;
  upgradedCount: number;
  notableNames: string[];
} {
  const diaryMult = hasDiaryPerk(player, 'valenhold_sell_bonus') ? 1.15 : 1;
  let count = 0;
  let totalGold = 0;
  let toolCount = 0;
  let rareOrHigherCount = 0;
  let upgradedCount = 0;
  const itemIds: string[] = [];
  const notableNames: string[] = [];

  for (const item of player.inventory) {
    if (!isBagSellAllItem(item)) continue;
    const baseVal = Math.max(1, item.sellValue + item.upgradeLevel * 15);
    const unitVal = Math.max(1, Math.round(baseVal * diaryMult));
    const qty = Math.max(1, item.quantity);
    count += qty;
    totalGold += unitVal * qty;
    itemIds.push(item.id);

    let notable = false;
    if (item.kind === 'tool') {
      toolCount += qty;
      notable = true;
    }
    if (RARE_OR_HIGHER_RARITIES.has(item.rarity)) {
      rareOrHigherCount += qty;
      notable = true;
    }
    if (item.upgradeLevel > 0 || (item.scrollSuccesses ?? 0) > 0) {
      upgradedCount += qty;
      notable = true;
    }
    if (notable && notableNames.length < 3) {
      notableNames.push(item.upgradeLevel > 0 ? `${item.name} +${item.upgradeLevel}` : item.name);
    }
  }

  return { count, totalGold, itemIds, toolCount, rareOrHigherCount, upgradedCount, notableNames };
}

const CLASS_SORT_RANK: Record<string, number> = {
  knight: 1,
  wizard: 2,
  ranger: 3
};

/**
 * Deterministically compacts split stackable items and sorts the player's Bag:
 * Skilling Tools -> Equipment (usable by player's class first, then by rarity, upgrade, slot, class) -> Consumables -> Materials/Scrolls.
 * Locked items sort first inside their category so favorites stay easy to find.
 */
export function sortPlayerInventory(inventory: ItemInstance[], preferredClassId?: string): ItemInstance[] {
  // 1. Compact any split stacks of identical stackable items (preserving locked separation)
  const merged: ItemInstance[] = [];
  for (const item of inventory) {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (tpl?.stackable) {
      const existing = merged.find(
        (m) =>
          m.templateId === item.templateId &&
          m.rarity === item.rarity &&
          Boolean(m.locked) === Boolean(item.locked)
      );
      if (existing) {
        existing.quantity += Math.max(1, item.quantity);
      } else {
        merged.push({ ...item, quantity: Math.max(1, item.quantity) });
      }
    } else {
      merged.push(item);
    }
  }

  // 2. Sort cleanly by category -> locked -> class usability -> rarity/tier/slot/class -> name
  merged.sort((a, b) => {
    const kindDiff = (KIND_SORT_RANK[a.kind] ?? 9) - (KIND_SORT_RANK[b.kind] ?? 9);
    if (kindDiff !== 0) return kindDiff;

    const lockDiff = (b.locked ? 1 : 0) - (a.locked ? 1 : 0);
    if (lockDiff !== 0) return lockDiff;

    if (a.kind === 'tool' && b.kind === 'tool') {
      const tplA = ITEM_TEMPLATES[a.templateId];
      const tplB = ITEM_TEMPLATES[b.templateId];
      const toolKindDiff = (tplA?.toolKind ?? '').localeCompare(tplB?.toolKind ?? '');
      if (toolKindDiff !== 0) return toolKindDiff;
      const tierDiff = (tplB?.toolTier ?? 0) - (tplA?.toolTier ?? 0);
      if (tierDiff !== 0) return tierDiff;
    }

    if (a.kind === 'equipment' && b.kind === 'equipment') {
      const clsA = a.classRestriction ?? ITEM_TEMPLATES[a.templateId]?.classRestriction;
      const clsB = b.classRestriction ?? ITEM_TEMPLATES[b.templateId]?.classRestriction;
      if (preferredClassId) {
        const usableA = !clsA || clsA === preferredClassId ? 0 : 1;
        const usableB = !clsB || clsB === preferredClassId ? 0 : 1;
        if (usableA !== usableB) return usableA - usableB;
      }
    }

    const rarDiff = (RARITY_SORT_RANK[b.rarity] ?? 0) - (RARITY_SORT_RANK[a.rarity] ?? 0);
    if (rarDiff !== 0) return rarDiff;

    const upgDiff = (b.upgradeLevel ?? 0) - (a.upgradeLevel ?? 0);
    if (upgDiff !== 0) return upgDiff;

    if (a.kind === 'equipment' && b.kind === 'equipment') {
      const slotA = a.slot ? (SLOT_SORT_RANK[a.slot] ?? 99) : 99;
      const slotB = b.slot ? (SLOT_SORT_RANK[b.slot] ?? 99) : 99;
      if (slotA !== slotB) return slotA - slotB;

      const clsA = a.classRestriction ?? ITEM_TEMPLATES[a.templateId]?.classRestriction;
      const clsB = b.classRestriction ?? ITEM_TEMPLATES[b.templateId]?.classRestriction;
      const clsRankA = clsA ? (CLASS_SORT_RANK[clsA] ?? 9) : 0;
      const clsRankB = clsB ? (CLASS_SORT_RANK[clsB] ?? 9) : 0;
      if (clsRankA !== clsRankB) return clsRankA - clsRankB;
    }

    const nameDiff = a.name.localeCompare(b.name);
    if (nameDiff !== 0) return nameDiff;
    return b.quantity - a.quantity;
  });

  return merged;
}

export interface StatDeltaEntry {
  key: keyof StatBlock;
  label: string;
  delta: number;
  formatted: string;
}

const STAT_COMPARE_FIELDS: Array<{ key: keyof StatBlock; label: string; suffix?: string }> = [
  { key: 'attack', label: 'ATK' },
  { key: 'magic', label: 'MAG' },
  { key: 'defense', label: 'DEF' },
  { key: 'maxHp', label: 'HP' },
  { key: 'maxMp', label: 'MP' },
  { key: 'critChance', label: 'CRIT', suffix: '%' },
  { key: 'speed', label: 'SPD', suffix: '%' }
];

export function computeEquipmentComparison(
  candidateStats: StatBlock,
  equippedItem: ItemInstance | undefined
): StatDeltaEntry[] {
  const equippedStats: StatBlock = equippedItem ? getEffectiveItemStats(equippedItem) : {};
  const deltas: StatDeltaEntry[] = [];

  for (const field of STAT_COMPARE_FIELDS) {
    const nextVal = candidateStats[field.key] ?? 0;
    const curVal = equippedStats[field.key] ?? 0;
    const diff = nextVal - curVal;
    if (diff === 0) continue;
    const sign = diff > 0 ? '+' : '';
    deltas.push({
      key: field.key,
      label: field.label,
      delta: diff,
      formatted: `${sign}${diff}${field.suffix ?? ''} ${field.label}`
    });
  }

  return deltas;
}

export type TargetAggroTone = 'self' | 'taunt' | 'other';

export interface TargetAggroBadge {
  text: string;
  tone: TargetAggroTone;
  tooltip: string;
  targetName: string;
  isSelf: boolean;
  isTaunted: boolean;
}

/**
 * Computes the Option A inline micro-tag readout for an enemy's current aggro target.
 * Returns null when the monster is calm (unaggroed) or a training dummy so the target pill stays uncluttered.
 */
export function getMonsterAggroBadge(
  mon: Pick<MonsterState, 'targetPlayerId' | 'targetPlayerName' | 'tauntedById' | 'tauntUntil' | 'isTrainingDummy'>,
  selfPlayerId: string | null | undefined,
  serverTime: number,
  zonePlayers?: ReadonlyArray<Pick<PublicPlayer, 'id' | 'name'>>
): TargetAggroBadge | null {
  if (mon.isTrainingDummy || !mon.targetPlayerId) return null;

  const isSelf = Boolean(selfPlayerId) && mon.targetPlayerId === selfPlayerId;
  const isTaunted =
    Boolean(mon.tauntedById) &&
    mon.tauntedById === mon.targetPlayerId &&
    serverTime < (mon.tauntUntil ?? 0);

  const resolvedName =
    mon.targetPlayerName?.trim() ||
    zonePlayers?.find((p) => p.id === mon.targetPlayerId)?.name?.trim() ||
    (isSelf ? 'You' : 'Ally');

  if (isSelf) {
    return isTaunted
      ? {
          text: '🛡 You',
          tone: 'taunt',
          tooltip: 'Taunted by You (forced aggro)',
          targetName: resolvedName,
          isSelf: true,
          isTaunted: true
        }
      : {
          text: '🎯 You',
          tone: 'self',
          tooltip: 'Focused on You',
          targetName: resolvedName,
          isSelf: true,
          isTaunted: false
        };
  }

  return isTaunted
    ? {
        text: `🛡 ${resolvedName}`,
        tone: 'taunt',
        tooltip: `Taunted by ${resolvedName}`,
        targetName: resolvedName,
        isSelf: false,
        isTaunted: true
      }
    : {
        text: `🎯 ${resolvedName}`,
        tone: 'other',
        tooltip: `Focused on ${resolvedName}`,
        targetName: resolvedName,
        isSelf: false,
        isTaunted: false
      };
}

const LOOT_RARITY_ORDER: Record<Rarity, number> = {
  common: 0,
  uncommon: 1,
  rare: 2,
  epic: 3,
  mythic: 4
};

/** Returns a player's effective Bank Vault stack capacity (base 60 + Guild Vault perks up to 80). */
export function getPlayerMaxBankSlots(player: Pick<PlayerState, 'guildLevel'> | null | undefined): number {
  const bonus = computeGuildBonuses(player?.guildLevel ?? 0).bonusBankSlots;
  return MAX_BANK_SIZE + bonus;
}

/** Returns true if an item rarity meets or exceeds the player's configured minimum loot filter rarity. */
export function meetsLootRarityFilter(rarity: Rarity, minRarity: Rarity | undefined): boolean {
  if (!minRarity || minRarity === 'common') return true;
  return (LOOT_RARITY_ORDER[rarity] ?? 0) >= (LOOT_RARITY_ORDER[minRarity] ?? 0);
}


