import { ITEM_TEMPLATES } from './items.js';
import { MONSTER_TEMPLATES, type MonsterTemplate } from './monsters.js';
import type { PlayerState, Rarity } from './types.js';
import { WORLD_BOSS_BY_TEMPLATE } from './worldBoss.js';

export interface BestiaryMilestone {
  tier: number;
  kills: number;
  label: string;
  bonusGoldPct: number;
  bonusDropPct: number;
}

export const BESTIARY_MILESTONES: BestiaryMilestone[] = [
  { tier: 1, kills: 10, label: 'Tracker', bonusGoldPct: 0.03, bonusDropPct: 0 },
  { tier: 2, kills: 25, label: 'Hunter', bonusGoldPct: 0.05, bonusDropPct: 0.05 },
  { tier: 3, kills: 50, label: 'Master', bonusGoldPct: 0.08, bonusDropPct: 0.1 }
];

export interface BestiarySpeciesBonus {
  kills: number;
  tier: number;
  tierLabel: string;
  goldMult: number;
  dropMult: number;
  nextKills: number | null;
}

export interface BestiaryDropView {
  templateId: string;
  name: string;
  icon: string;
  chancePct: number;
  rarity: Rarity;
  obtainedBefore: boolean;
}

export interface BestiaryEntry {
  templateId: string;
  name: string;
  sprite: string;
  level: number;
  maxHp: number;
  attack: number;
  defense: number;
  xpReward: number;
  goldMin: number;
  goldMax: number;
  isBoss: boolean;
  isWorldBoss: boolean;
  combatStyle: 'World Boss' | 'Boss' | 'Charger' | 'Ranged' | 'Melee';
  primaryZoneTag: string;
  zoneLabel: string;
  kills: number;
  discovered: boolean;
  bonus: BestiarySpeciesBonus;
  drops: BestiaryDropView[];
}

const ZONE_TAG_LABELS: Record<string, string> = {
  meadows: 'Whispering Meadows',
  briarwood_thicket: 'Briarwood Thicket',
  goblin_outpost: 'Goblin Outpost',
  sunken_catacombs: 'Sunken Catacombs',
  ruins: 'Ashen Ruins',
  ashen_citadel: 'Ashen Citadel',
  sunscorched_dunes: 'Sunscorched Dunes',
  mirage_canyon: 'Mirage Canyon',
  frostpeak_summit: 'Frostpeak Summit',
  glacier_ridge: 'Glacier Ridge',
  obsidian_caldera: 'Obsidian Caldera',
  caldera_core: 'Caldera Core',
  pq: 'Party Quests & Rifts',
  world_boss: 'World Boss'
};

const ZONE_SORT_ORDER: Record<string, number> = {
  meadows: 1,
  briarwood_thicket: 2,
  goblin_outpost: 3,
  sunken_catacombs: 4,
  ruins: 5,
  ashen_citadel: 6,
  sunscorched_dunes: 7,
  mirage_canyon: 8,
  frostpeak_summit: 9,
  glacier_ridge: 10,
  obsidian_caldera: 11,
  caldera_core: 12,
  pq: 13,
  world_boss: 14
};

export function getBestiarySpeciesBonus(
  player: Pick<PlayerState, 'bestiaryKills'>,
  monsterTemplateId: string
): BestiarySpeciesBonus {
  const kills = Math.max(0, player.bestiaryKills?.[monsterTemplateId] ?? 0);
  let active: BestiaryMilestone | null = null;
  let nextKills: number | null = BESTIARY_MILESTONES[0].kills;

  for (const m of BESTIARY_MILESTONES) {
    if (kills >= m.kills) {
      active = m;
      nextKills = null;
    } else if (nextKills === null || m.kills < nextKills) {
      nextKills = m.kills;
    }
  }

  return {
    kills,
    tier: active?.tier ?? 0,
    tierLabel: active?.label ?? (kills > 0 ? 'Discovered' : 'Undiscovered'),
    goldMult: 1 + (active?.bonusGoldPct ?? 0),
    dropMult: 1 + (active?.bonusDropPct ?? 0),
    nextKills
  };
}

function resolveCombatStyle(tpl: MonsterTemplate, isWorldBoss: boolean): BestiaryEntry['combatStyle'] {
  if (isWorldBoss) return 'World Boss';
  if (tpl.isBoss) return 'Boss';
  if (tpl.charge) return 'Charger';
  if (tpl.projectile) return 'Ranged';
  return 'Melee';
}

export function getBestiaryEntries(player: Pick<PlayerState, 'bestiaryKills' | 'collectionLog'>): BestiaryEntry[] {
  const entries: BestiaryEntry[] = [];
  for (const tpl of Object.values(MONSTER_TEMPLATES)) {
    if (tpl.isTrainingDummy || tpl.zoneTags.includes('tutorial_island')) continue;
    const isWorldBoss = Boolean(WORLD_BOSS_BY_TEMPLATE[tpl.id]);
    const primaryZoneTag = isWorldBoss
      ? 'world_boss'
      : tpl.zoneTags.find((tag) => tag in ZONE_TAG_LABELS) ?? tpl.zoneTags[0] ?? 'meadows';
    const kills = Math.max(0, player.bestiaryKills?.[tpl.id] ?? 0);
    const bonus = getBestiarySpeciesBonus(player, tpl.id);

    const drops: BestiaryDropView[] = tpl.drops
      .map((drop) => {
        const itemTpl = ITEM_TEMPLATES[drop.templateId];
        if (!itemTpl) return null;
        return {
          templateId: drop.templateId,
          name: itemTpl.name,
          icon: itemTpl.icon,
          chancePct: Math.max(0.1, Number((drop.chance * 100).toFixed(1))),
          rarity: drop.minRarity ?? itemTpl.defaultRarity ?? 'common',
          obtainedBefore: (player.collectionLog?.[drop.templateId] ?? 0) > 0
        };
      })
      .filter((d): d is BestiaryDropView => Boolean(d));

    entries.push({
      templateId: tpl.id,
      name: tpl.name,
      sprite: tpl.sprite,
      level: tpl.level,
      maxHp: tpl.maxHp,
      attack: tpl.attack,
      defense: tpl.defense,
      xpReward: tpl.xpReward,
      goldMin: tpl.goldMin,
      goldMax: tpl.goldMax,
      isBoss: tpl.isBoss,
      isWorldBoss,
      combatStyle: resolveCombatStyle(tpl, isWorldBoss),
      primaryZoneTag,
      zoneLabel: ZONE_TAG_LABELS[primaryZoneTag] ?? primaryZoneTag,
      kills,
      discovered: kills > 0,
      bonus,
      drops
    });
  }

  entries.sort((a, b) => {
    const za = ZONE_SORT_ORDER[a.primaryZoneTag] ?? 99;
    const zb = ZONE_SORT_ORDER[b.primaryZoneTag] ?? 99;
    if (za !== zb) return za - zb;
    if (a.level !== b.level) return a.level - b.level;
    return a.name.localeCompare(b.name);
  });
  return entries;
}

export function getBestiarySummary(player: Pick<PlayerState, 'bestiaryKills' | 'collectionLog'>): {
  discoveredCount: number;
  totalCount: number;
  masteredCount: number;
  totalKills: number;
} {
  const entries = getBestiaryEntries(player);
  let discoveredCount = 0;
  let masteredCount = 0;
  let totalKills = 0;
  for (const e of entries) {
    if (e.discovered) discoveredCount += 1;
    if (e.bonus.tier >= 3) masteredCount += 1;
    totalKills += e.kills;
  }
  return { discoveredCount, totalCount: entries.length, masteredCount, totalKills };
}
