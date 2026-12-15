import type { GuildEmblem, GuildState, GuildSummary } from './types.js';

export const MAX_PARTY_SIZE = 4;
export const MAX_GUILD_MEMBERS = 30;
export const GUILD_CREATE_COST = 100;
export const GUILD_RALLY_COOLDOWN_MS = 60_000;

export const GUILD_EMBLEMS: Array<{ id: GuildEmblem; label: string; symbol: string }> = [
  { id: 'shield', label: 'Aegis Shield', symbol: '🛡' },
  { id: 'sword', label: 'Crossed Blades', symbol: '⚔' },
  { id: 'flame', label: 'Ember Crest', symbol: '🔥' },
  { id: 'crown', label: 'Royal Crown', symbol: '♛' },
  { id: 'star', label: 'Astral Star', symbol: '✦' },
  { id: 'leaf', label: 'Verdant Leaf', symbol: '🍃' }
];

export const GUILD_COLORS: Array<{ hex: string; label: string }> = [
  { hex: '#f59e0b', label: 'Valen Gold' },
  { hex: '#38bdf8', label: 'Starlight Blue' },
  { hex: '#4ade80', label: 'Emerald Grove' },
  { hex: '#f43f5e', label: 'Crimson Dawn' },
  { hex: '#c084fc', label: 'Arcane Violet' },
  { hex: '#fb923c', label: 'Ironpeak Ember' }
];

export interface GuildPerkDef {
  level: number;
  name: string;
  icon: string;
  summary: string;
  combatXpBonus?: number;
  goldDropBonus?: number;
  attackFlat?: number;
  magicFlat?: number;
  maxHpFlat?: number;
  gatherXpBonus?: number;
  critFlat?: number;
  defenseFlat?: number;
  bonusBankSlots?: number;
  travelCooldownReduction?: number;
  dropLuckBonus?: number;
  forgeBonus?: number;
  unlocksBanner?: boolean;
}

export const GUILD_BANNER_DURATION_MS = 10 * 60_000;
export const GUILD_BANNER_COOLDOWN_MS = 30 * 60_000;
export const GUILD_BANNER_XP_BONUS = 0.1;
export const GUILD_BANNER_GOLD_BONUS = 0.1;

export interface GuildMilestoneDef {
  id: string;
  label: string;
  icon: string;
  stat: 'monstersSlain' | 'resourcesGathered' | 'questsCompleted';
  goal: number;
  guildXpReward: number;
}

export const GUILD_MILESTONE_DEFS: GuildMilestoneDef[] = [
  { id: 'guild_slay_25', label: 'Slay 25 Monsters Together', icon: '⚔', stat: 'monstersSlain', goal: 25, guildXpReward: 120 },
  { id: 'guild_slay_150', label: 'Slay 150 Monsters Together', icon: '💀', stat: 'monstersSlain', goal: 150, guildXpReward: 320 },
  { id: 'guild_slay_500', label: 'Slay 500 Monsters Together', icon: '🔥', stat: 'monstersSlain', goal: 500, guildXpReward: 680 },
  { id: 'guild_gather_20', label: 'Gather 20 Resources Together', icon: '⛏', stat: 'resourcesGathered', goal: 20, guildXpReward: 110 },
  { id: 'guild_gather_100', label: 'Gather 100 Resources Together', icon: '🌲', stat: 'resourcesGathered', goal: 100, guildXpReward: 280 },
  { id: 'guild_gather_400', label: 'Gather 400 Resources Together', icon: '💎', stat: 'resourcesGathered', goal: 400, guildXpReward: 620 },
  { id: 'guild_quests_5', label: 'Complete 5 Quests Together', icon: '📜', stat: 'questsCompleted', goal: 5, guildXpReward: 220 },
  { id: 'guild_quests_20', label: 'Complete 20 Quests Together', icon: '👑', stat: 'questsCompleted', goal: 20, guildXpReward: 560 }
];

export interface GuildHallUpgradeDef {
  id: 'alchemy_cauldron' | 'runic_altar' | 'master_forge' | 'war_banner';
  name: string;
  costTreasuryGold: number;
  minGuildLevel: number;
  summary: string;
  combatXpBonus?: number;
  gatherXpBonus?: number;
  forgeBonus?: number;
  attackFlat?: number;
  magicFlat?: number;
}

export const GUILD_HALL_UPGRADES: GuildHallUpgradeDef[] = [
  {
    id: 'alchemy_cauldron',
    name: 'Guild Alchemy Cauldron',
    costTreasuryGold: 1200,
    minGuildLevel: 2,
    summary: 'Installs a Herblore Cauldron in your Guild Hall & grants all members +6% Skilling XP.',
    gatherXpBonus: 0.06
  },
  {
    id: 'runic_altar',
    name: 'Guild Runic Altar',
    costTreasuryGold: 1800,
    minGuildLevel: 3,
    summary: 'Installs a Runecrafting Altar in your Guild Hall & grants all members +8 MAG and +4% Skilling XP.',
    magicFlat: 8,
    gatherXpBonus: 0.04
  },
  {
    id: 'master_forge',
    name: 'Masterwork Guild Forge',
    costTreasuryGold: 2600,
    minGuildLevel: 4,
    summary: 'Upgrades the Guild Hall Forge for +4% global Forge success rate & +8 ATK for all members.',
    forgeBonus: 0.04,
    attackFlat: 8
  },
  {
    id: 'war_banner',
    name: 'Sovereign War Standard',
    costTreasuryGold: 3800,
    minGuildLevel: 5,
    summary: 'Raises a permanent Guild War Standard granting +8% Combat XP & +6 ATK/MAG to every member.',
    combatXpBonus: 0.08,
    attackFlat: 6,
    magicFlat: 6
  }
];

export const GUILD_HALL_UPGRADE_MAP = Object.fromEntries(
  GUILD_HALL_UPGRADES.map((u) => [u.id, u])
) as Record<GuildHallUpgradeDef['id'], GuildHallUpgradeDef>;

export const GUILD_PERKS: GuildPerkDef[] = [
  {
    level: 1,
    name: 'Guild Fellowship',
    icon: '⚔',
    summary: '+5% Combat XP for all Guild members',
    combatXpBonus: 0.05
  },
  {
    level: 2,
    name: 'Guild Treasury',
    icon: '🪙',
    summary: '+8% Gold Drops from monsters & chests',
    goldDropBonus: 0.08
  },
  {
    level: 3,
    name: 'Guild Armory',
    icon: '🛡',
    summary: '+6 ATK / MAG & +35 Max HP permanently',
    attackFlat: 6,
    magicFlat: 6,
    maxHpFlat: 35
  },
  {
    level: 4,
    name: 'Guild Artisans',
    icon: '🏦',
    summary: '+10% Skilling XP & +10 Bank Vault Slots',
    gatherXpBonus: 0.1,
    bonusBankSlots: 10
  },
  {
    level: 5,
    name: 'Guild Vanguard',
    icon: '✦',
    summary: '+5% Crit Chance & +8 Defense permanently',
    critFlat: 5,
    defenseFlat: 8
  },
  {
    level: 6,
    name: 'Guild Cartographers',
    icon: '🧭',
    summary: '-35% Waystone & Home Teleport cooldowns',
    travelCooldownReduction: 0.35
  },
  {
    level: 7,
    name: 'Guild Fortune',
    icon: '🍀',
    summary: '+10% Rare Equipment Drop Luck',
    dropLuckBonus: 0.1
  },
  {
    level: 8,
    name: 'Guild Vaultmasters',
    icon: '⚒',
    summary: '+10 Bank Slots (80 max) & +5% Forge Success',
    bonusBankSlots: 10,
    forgeBonus: 0.05
  },
  {
    level: 9,
    name: 'Guild Warcry',
    icon: '🔥',
    summary: '+10 ATK / MAG & +65 Max HP permanently',
    attackFlat: 10,
    magicFlat: 10,
    maxHpFlat: 65
  },
  {
    level: 10,
    name: 'Sovereign Banner',
    icon: '🚩',
    summary: 'Unlock Guild Banner Rally (+10% XP & Gold aura)',
    unlocksBanner: true
  }
];

export interface GuildComputedBonuses {
  combatXpBonus: number;
  goldDropBonus: number;
  attackFlat: number;
  magicFlat: number;
  maxHpFlat: number;
  gatherXpBonus: number;
  critFlat: number;
  defenseFlat: number;
  bonusBankSlots: number;
  travelCooldownReduction: number;
  dropLuckBonus: number;
  forgeBonus: number;
  unlocksBanner: boolean;
  activePerks: GuildPerkDef[];
}

export function guildXpForNext(level: number): number {
  return Math.round(250 * Math.pow(Math.max(1, level), 1.45));
}

export function computeGuildBonuses(
  guildLevel: number,
  hallUpgrades?: Array<'alchemy_cauldron' | 'runic_altar' | 'master_forge' | 'war_banner'>
): GuildComputedBonuses {
  const res: GuildComputedBonuses = {
    combatXpBonus: 0,
    goldDropBonus: 0,
    attackFlat: 0,
    magicFlat: 0,
    maxHpFlat: 0,
    gatherXpBonus: 0,
    critFlat: 0,
    defenseFlat: 0,
    bonusBankSlots: 0,
    travelCooldownReduction: 0,
    dropLuckBonus: 0,
    forgeBonus: 0,
    unlocksBanner: false,
    activePerks: []
  };
  if (guildLevel <= 0) return res;
  for (const perk of GUILD_PERKS) {
    if (guildLevel >= perk.level) {
      res.activePerks.push(perk);
      res.combatXpBonus += perk.combatXpBonus ?? 0;
      res.goldDropBonus += perk.goldDropBonus ?? 0;
      res.attackFlat += perk.attackFlat ?? 0;
      res.magicFlat += perk.magicFlat ?? 0;
      res.maxHpFlat += perk.maxHpFlat ?? 0;
      res.gatherXpBonus += perk.gatherXpBonus ?? 0;
      res.critFlat += perk.critFlat ?? 0;
      res.defenseFlat += perk.defenseFlat ?? 0;
      res.bonusBankSlots += perk.bonusBankSlots ?? 0;
      res.travelCooldownReduction = Math.min(0.6, res.travelCooldownReduction + (perk.travelCooldownReduction ?? 0));
      res.dropLuckBonus += perk.dropLuckBonus ?? 0;
      res.forgeBonus += perk.forgeBonus ?? 0;
      if (perk.unlocksBanner) res.unlocksBanner = true;
    }
  }
  if (Array.isArray(hallUpgrades)) {
    for (const id of hallUpgrades) {
      const upg = GUILD_HALL_UPGRADE_MAP[id];
      if (!upg) continue;
      res.combatXpBonus += upg.combatXpBonus ?? 0;
      res.gatherXpBonus += upg.gatherXpBonus ?? 0;
      res.forgeBonus += upg.forgeBonus ?? 0;
      res.attackFlat += upg.attackFlat ?? 0;
      res.magicFlat += upg.magicFlat ?? 0;
    }
  }
  return res;
}

export function grantGuildXp(guild: GuildState, amount: number): boolean {
  if (amount <= 0) return false;
  let leveledUp = false;
  guild.xp += Math.round(amount);
  while (guild.level < 10 && guild.xp >= guild.xpToNext) {
    guild.xp -= guild.xpToNext;
    guild.level += 1;
    guild.xpToNext = guildXpForNext(guild.level);
    leveledUp = true;
  }
  return leveledUp;
}

export function toGuildSummary(guild: GuildState): GuildSummary {
  const leader = guild.members.find((m) => m.id === guild.leaderId);
  return {
    id: guild.id,
    name: guild.name,
    tag: guild.tag,
    emblem: guild.emblem,
    color: guild.color,
    level: guild.level,
    memberCount: guild.members.length,
    maxMembers: MAX_GUILD_MEMBERS,
    leaderName: leader?.name ?? 'Unknown'
  };
}

export function sanitizeGuildName(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9 '\-]/g, '').trim().slice(0, 22);
}

export function sanitizeGuildTag(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5);
}

/**
 * Scaling Cooperative Party XP Bonus (capped at 4 players):
 * - 1 player (Solo): 1.00× pool (100% each)
 * - 2 players: +20% bonus -> 1.20× pool (60% each)
 * - 3 players: +45% bonus -> 1.45× pool (~48.3% each)
 * - 4 players: +80% bonus -> 1.80× pool (45% each)
 */
export function getPartyXpPoolMultiplier(partySizeInZone: number): number {
  const n = Math.max(1, Math.min(MAX_PARTY_SIZE, Math.floor(partySizeInZone)));
  if (n === 1) return 1.0;
  if (n === 2) return 1.2;
  if (n === 3) return 1.45;
  return 1.8;
}

export function getPartyXpBonusPct(partySizeInZone: number): number {
  return Math.round((getPartyXpPoolMultiplier(partySizeInZone) - 1) * 100);
}

export const MAX_GUILD_BANK_SIZE = 30;
export const GUILD_HALL_BRAZIER_COOLDOWN_MS = 10 * 60_000;
export const GUILD_HALL_BRAZIER_DURATION_MS = 10 * 60_000;

export function getIsoWeekKey(nowMs: number): string {
  const d = new Date(nowMs);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function ensureGuildWeeklyBounties(
  current: GuildState['weeklyBounties'],
  nowMs: number
): NonNullable<GuildState['weeklyBounties']> {
  const weekKey = getIsoWeekKey(nowMs);
  if (current && current.weekKey === weekKey && Array.isArray(current.bounties) && current.bounties.length > 0) {
    return current;
  }
  return {
    weekKey,
    bounties: [
      {
        id: 'weekly_slay',
        metric: 'monstersSlain',
        title: 'Guild Vanguard',
        target: 60,
        progress: 0,
        rewardGuildXp: 180,
        rewardTreasuryGold: 600,
        claimed: false
      },
      {
        id: 'weekly_gather',
        metric: 'resourcesGathered',
        title: 'Stockpile Harvest',
        target: 40,
        progress: 0,
        rewardGuildXp: 150,
        rewardTreasuryGold: 500,
        claimed: false
      },
      {
        id: 'weekly_quests',
        metric: 'questsCompleted',
        title: 'Chronicle Seekers',
        target: 4,
        progress: 0,
        rewardGuildXp: 200,
        rewardTreasuryGold: 750,
        claimed: false
      }
    ]
  };
}

