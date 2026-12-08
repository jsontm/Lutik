import { getCollectionLogSummary, hasDiaryPerk } from './diaries.js';
import { getEffectiveItemStats } from './items.js';
import { getPlayerQuestPoints } from './quests.js';
import type { DamageSkinId, ItemInstance, PlayerState, StatBlock } from './types.js';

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
    tagline: 'Timeless bright white hits & golden MapleStory crits.',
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
        (player.skills.magic?.level ?? 1) >= 3 ||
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
  return !item.locked;
}

export function getBagSellAllSummary(
  player: Pick<PlayerState, 'inventory' | 'claimedDiaries'>
): { count: number; totalGold: number; itemIds: string[] } {
  const diaryMult = hasDiaryPerk(player, 'valenhold_sell_bonus') ? 1.15 : 1;
  let count = 0;
  let totalGold = 0;
  const itemIds: string[] = [];

  for (const item of player.inventory) {
    if (!isBagSellAllItem(item)) continue;
    const baseVal = Math.max(1, item.sellValue + item.upgradeLevel * 15);
    const unitVal = Math.max(1, Math.round(baseVal * diaryMult));
    const qty = Math.max(1, item.quantity);
    count += qty;
    totalGold += unitVal * qty;
    itemIds.push(item.id);
  }

  return { count, totalGold, itemIds };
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
