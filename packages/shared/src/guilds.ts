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
  summary: string;
  combatXpBonus?: number;
  goldDropBonus?: number;
  attackFlat?: number;
  magicFlat?: number;
  maxHpFlat?: number;
  gatherXpBonus?: number;
  critFlat?: number;
  defenseFlat?: number;
}

export const GUILD_PERKS: GuildPerkDef[] = [
  {
    level: 1,
    name: 'Guild Fellowship',
    summary: '+5% Combat XP for all Guild members',
    combatXpBonus: 0.05
  },
  {
    level: 2,
    name: 'Guild Treasury',
    summary: '+8% Gold Drops from monsters & chests',
    goldDropBonus: 0.08
  },
  {
    level: 3,
    name: 'Guild Armory',
    summary: '+6 ATK / MAG & +35 Max HP permanently',
    attackFlat: 6,
    magicFlat: 6,
    maxHpFlat: 35
  },
  {
    level: 4,
    name: 'Guild Artisans',
    summary: '+10% Gathering, Cooking & Smithing XP',
    gatherXpBonus: 0.1
  },
  {
    level: 5,
    name: 'Guild Vanguard',
    summary: '+5% Crit Chance & +8 Defense permanently',
    critFlat: 5,
    defenseFlat: 8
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
  activePerks: GuildPerkDef[];
}

export function guildXpForNext(level: number): number {
  return Math.round(250 * Math.pow(Math.max(1, level), 1.45));
}

export function computeGuildBonuses(guildLevel: number): GuildComputedBonuses {
  const res: GuildComputedBonuses = {
    combatXpBonus: 0,
    goldDropBonus: 0,
    attackFlat: 0,
    magicFlat: 0,
    maxHpFlat: 0,
    gatherXpBonus: 0,
    critFlat: 0,
    defenseFlat: 0,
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
