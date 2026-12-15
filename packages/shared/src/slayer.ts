import { MONSTER_TEMPLATES } from './monsters.js';
import type { PlayerState, SlayerTaskState, SlayerUnlockId } from './types.js';

export interface SlayerTaskPoolEntry {
  monsterTemplateId: string;
  zoneId: string;
  zoneName: string;
  minHeroLevel: number;
  minSlayerLevel: number;
  minCount: number;
  maxCount: number;
  xpPerKill: number;
  superiorName: string;
  isBossTask?: boolean;
}

export const SLAYER_TASK_POOL: SlayerTaskPoolEntry[] = [
  {
    monsterTemplateId: 'emerald_slime',
    zoneId: 'meadows',
    zoneName: 'Whispering Meadows',
    minHeroLevel: 1,
    minSlayerLevel: 1,
    minCount: 8,
    maxCount: 13,
    xpPerKill: 26,
    superiorName: 'Choking Emerald Ooze'
  },
  {
    monsterTemplateId: 'wild_boar',
    zoneId: 'meadows',
    zoneName: 'Whispering Meadows',
    minHeroLevel: 1,
    minSlayerLevel: 1,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 38,
    superiorName: 'Bristleback Alpha Boar'
  },
  {
    monsterTemplateId: 'briar_spider',
    zoneId: 'briarwood_thicket',
    zoneName: 'Briarwood Thicket',
    minHeroLevel: 2,
    minSlayerLevel: 1,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 40,
    superiorName: 'Broodmother Briar'
  },
  {
    monsterTemplateId: 'timber_wolf',
    zoneId: 'briarwood_thicket',
    zoneName: 'Briarwood Thicket',
    minHeroLevel: 2,
    minSlayerLevel: 1,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 48,
    superiorName: 'Dire Frostwolf'
  },
  {
    monsterTemplateId: 'goblin_scout',
    zoneId: 'goblin_outpost',
    zoneName: 'Goblin Outpost',
    minHeroLevel: 4,
    minSlayerLevel: 1,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 52,
    superiorName: 'Goblin Warlord'
  },
  {
    monsterTemplateId: 'crypt_skeleton',
    zoneId: 'sunken_catacombs',
    zoneName: 'Sunken Catacombs',
    minHeroLevel: 6,
    minSlayerLevel: 2,
    minCount: 8,
    maxCount: 14,
    xpPerKill: 72,
    superiorName: 'Dread Crypt Champion'
  },
  {
    monsterTemplateId: 'bone_archer',
    zoneId: 'sunken_catacombs',
    zoneName: 'Sunken Catacombs',
    minHeroLevel: 7,
    minSlayerLevel: 2,
    minCount: 8,
    maxCount: 14,
    xpPerKill: 84,
    superiorName: 'Cursed Bone Marksman'
  },
  {
    monsterTemplateId: 'ember_imp',
    zoneId: 'ruins',
    zoneName: 'Ashen Ruins',
    minHeroLevel: 9,
    minSlayerLevel: 3,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 96,
    superiorName: 'Infernal Cinder Fiend'
  },
  {
    monsterTemplateId: 'iron_golem',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    minHeroLevel: 11,
    minSlayerLevel: 4,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 130,
    superiorName: 'Colossal Obsidian Golem'
  },
  {
    monsterTemplateId: 'dune_scorpion',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 13,
    minSlayerLevel: 4,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 155,
    superiorName: 'Dune Emperor Scorpion'
  },
  {
    monsterTemplateId: 'sand_djinn',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 15,
    minSlayerLevel: 5,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 175,
    superiorName: 'Mirage Vizier Djinn'
  },
  {
    monsterTemplateId: 'frost_yeti',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    minHeroLevel: 18,
    minSlayerLevel: 6,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 215,
    superiorName: 'Avalanche Matriarch Yeti'
  },
  {
    monsterTemplateId: 'glacier_wyrm',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    minHeroLevel: 20,
    minSlayerLevel: 7,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 245,
    superiorName: 'Aurora Elder Wyrm'
  },
  {
    monsterTemplateId: 'rime_knight',
    zoneId: 'glacier_ridge',
    zoneName: 'Glacier Ridge',
    minHeroLevel: 22,
    minSlayerLevel: 8,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 280,
    superiorName: 'Frostcrown Dreadlord'
  },
  {
    monsterTemplateId: 'caldera_magma_hound',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 30,
    minSlayerLevel: 9,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 340,
    superiorName: 'Infernal Alpha Hellhound'
  },
  {
    monsterTemplateId: 'caldera_ash_sentinel',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 32,
    minSlayerLevel: 10,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 390,
    superiorName: 'Cinderplate Warden'
  },
  {
    monsterTemplateId: 'orc_marauder',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    minHeroLevel: 12,
    minSlayerLevel: 4,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 115,
    superiorName: 'Bloodtusk Warlord'
  },
  {
    monsterTemplateId: 'dread_knight',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    minHeroLevel: 13,
    minSlayerLevel: 4,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 135,
    superiorName: 'Dread Sovereign'
  },
  {
    monsterTemplateId: 'desert_raider',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 16,
    minSlayerLevel: 5,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 165,
    superiorName: 'Sunblade Corsair'
  },
  {
    monsterTemplateId: 'mirage_stalker',
    zoneId: 'mirage_canyon',
    zoneName: 'Mirage Canyon',
    minHeroLevel: 18,
    minSlayerLevel: 6,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 195,
    superiorName: 'Phantom Mirage Stalker'
  },
  {
    monsterTemplateId: 'frost_berserker',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    minHeroLevel: 23,
    minSlayerLevel: 7,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 245,
    superiorName: 'Frostfury Jarl'
  },
  {
    monsterTemplateId: 'caldera_pyro_acolyte',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 34,
    minSlayerLevel: 11,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 450,
    superiorName: 'Arch-Pyromancer of Ignis'
  },
  {
    monsterTemplateId: 'caldera_infernal_behemoth',
    zoneId: 'caldera_core',
    zoneName: 'Caldera Core',
    minHeroLevel: 36,
    minSlayerLevel: 12,
    minCount: 3,
    maxCount: 6,
    xpPerKill: 560,
    superiorName: 'Abyssal Magma Titan'
  },
  // Boss Slayer Contracts (unlocked via boss_slayer perk)
  {
    monsterTemplateId: 'pharaoh_archon_boss',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunlit Temple PQ / Rift',
    minHeroLevel: 16,
    minSlayerLevel: 6,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 680,
    superiorName: 'Solar Pharaoh Archon',
    isBossTask: true
  },
  {
    monsterTemplateId: 'glacier_sovereign_boss',
    zoneId: 'frostpeak_summit',
    zoneName: 'Glacier Citadel PQ / Rift',
    minHeroLevel: 23,
    minSlayerLevel: 8,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 1050,
    superiorName: 'Frostcrown Sovereign',
    isBossTask: true
  },
  {
    monsterTemplateId: 'obsidian_overlord_boss',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Crucible PQ / Rift',
    minHeroLevel: 31,
    minSlayerLevel: 10,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 1650,
    superiorName: 'Infernal Overlord',
    isBossTask: true
  }
];

export const SLAYER_POOL_BY_MONSTER: Record<string, SlayerTaskPoolEntry> = Object.fromEntries(
  SLAYER_TASK_POOL.map((e) => [e.monsterTemplateId, e])
);

export const SLAYER_SKIP_COST = 15;
export const SLAYER_BLOCK_COST = 30;
export const SLAYER_MAX_BLOCKS = 4;
export const SUPERIOR_SPAWN_CHANCE = 0.08;
export const SUPERIOR_IMBUED_HEART_CHANCE = 0.16;
export const SLAYER_HELM_DMG_MULT = 1.15;
export const SLAYER_HELM_CRIT_BONUS = 10;

export interface SlayerUnlockDef {
  id: SlayerUnlockId;
  name: string;
  cost: number;
  badge: string;
  description: string;
}

export const SLAYER_UNLOCK_DEFS: Record<SlayerUnlockId, SlayerUnlockDef> = {
  slayer_helm: {
    id: 'slayer_helm',
    name: 'Slayer Helm Mastery',
    cost: 40,
    badge: '+15% DMG / +10% CRIT',
    description:
      'Forges an Epic Black Slayer Helm straight into your bag! While worn against your active Slayer task, grants +15% Damage and +10% Crit Chance.'
  },
  superior_foes: {
    id: 'superior_foes',
    name: 'Bigger & Badder',
    cost: 30,
    badge: 'Superior Spawns',
    description:
      'Task kills have an 8% chance to summon a glowing Superior Monster (10× Slayer XP, +10 Bonus Slayer Pts, guaranteed Rare+ gear & chance for Mythic Imbued Heart Charm!).'
  },
  task_extension: {
    id: 'task_extension',
    name: 'Extended Contracts',
    cost: 25,
    badge: '+40% Size • +25% Pts',
    description:
      'Extends newly assigned Slayer tasks by 40% for longer XP hunts and boosts completion Slayer Points by +25%.'
  },
  imbued_slayer_helm: {
    id: 'imbued_slayer_helm',
    name: 'Imbued Slayer Warhelm',
    cost: 75,
    badge: 'Lv.20 • +18% DMG',
    description:
      'Forges a Lv.20 Epic Imbued Slayer Warhelm directly into your bag! Boosts Slayer task damage to +18% and +12% Crit Chance with frontier stats.'
  },
  obsidian_slayer_helm: {
    id: 'obsidian_slayer_helm',
    name: 'Obsidian Sovereign Slayer Helm',
    cost: 135,
    badge: 'Lv.32 • +22% DMG',
    description:
      'Forges a Lv.32 Mythic Obsidian Sovereign Slayer Helm (counts toward Caldera Sovereign set)! Grants +22% Damage & +14% Crit Chance on Slayer tasks.'
  },
  boss_slayer: {
    id: 'boss_slayer',
    name: 'Boss Slayer Contracts',
    cost: 60,
    badge: 'Boss Tasks • 2× Pts',
    description:
      'Unlocks high-reward Dungeon & Rift Boss Slayer assignments (Pharaoh Archon, Glacier Sovereign, Obsidian Overlord) awarding double Slayer Points!'
  }
};

export const SLAYER_UNLOCK_LIST: SlayerUnlockDef[] = [
  SLAYER_UNLOCK_DEFS.slayer_helm,
  SLAYER_UNLOCK_DEFS.superior_foes,
  SLAYER_UNLOCK_DEFS.task_extension,
  SLAYER_UNLOCK_DEFS.boss_slayer,
  SLAYER_UNLOCK_DEFS.imbued_slayer_helm,
  SLAYER_UNLOCK_DEFS.obsidian_slayer_helm
];

export const SLAYER_SHOP_STOCK: Array<{ templateId: string; pointCost: number; note: string; requiresUnlock?: SlayerUnlockId }> = [
  {
    templateId: 'slayer_helm',
    pointCost: 35,
    note: 'Epic Helm (+15% DMG & +10% CRIT on Slayer task)',
    requiresUnlock: 'slayer_helm'
  },
  {
    templateId: 'slayer_helm_imbued',
    pointCost: 70,
    note: 'Lv.20 Epic Imbued Slayer Helm (+18% DMG & +12% CRIT)',
    requiresUnlock: 'imbued_slayer_helm'
  },
  {
    templateId: 'slayer_helm_obsidian',
    pointCost: 130,
    note: 'Lv.32 Mythic Obsidian Slayer Helm (+22% DMG, Caldera Set)',
    requiresUnlock: 'obsidian_slayer_helm'
  },
  {
    templateId: 'imbued_heart_charm',
    pointCost: 120,
    note: 'Mythic Slayer Amulet (Also drops from Superior Foes!)'
  },
  {
    templateId: 'caldera_heart_amulet',
    pointCost: 140,
    note: 'Lv.31 Epic Caldera Amulet (+20 ATK/MAG, +10% Crit)'
  },
  {
    templateId: 'obsidian_wrath_rune',
    pointCost: 45,
    note: 'Endgame Runecrafting Imbue (+14 ATK/MAG, +7% Crit)'
  },
  {
    templateId: 'subclass_respec_scroll',
    pointCost: 50,
    note: 'Tome of Reawakening — Change your 2nd Job specialization'
  },
  {
    templateId: 'starlight_stone',
    pointCost: 8,
    note: 'Forge upgrade catalyst (+1 to +10)'
  },
  {
    templateId: 'safe_charm',
    pointCost: 15,
    note: 'Protects gear from Forge or Dark Scroll boom'
  },
  {
    templateId: 'scroll_30_dark',
    pointCost: 18,
    note: '30% Dark Chaos Scroll (+4 ATK/MAG)'
  }
];

export function getSlayerTaskPointReward(nextStreak: number, extended = false, isBossTask = false): number {
  const base = (extended ? 12 : 10) * (isBossTask ? 2 : 1);
  if (nextStreak > 0 && nextStreak % 10 === 0) return base * 5;
  if (nextStreak > 0 && nextStreak % 5 === 0) return base * 3;
  return base;
}

export function isPlayerOnSlayerTaskFor(
  player: Pick<PlayerState, 'slayerTask'>,
  monsterTemplateId: string
): boolean {
  const task = player.slayerTask;
  if (!task) return false;
  return task.monsterTemplateId === monsterTemplateId && task.killed < task.required;
}

export function getSlayerHelmBonus(
  player: Pick<PlayerState, 'slayerTask' | 'equipment'>,
  monsterTemplateId: string
): { dmgMult: number; critBonus: number } | null {
  if (!isPlayerOnSlayerTaskFor(player, monsterTemplateId)) return null;
  const helmId = player.equipment.helm?.templateId;
  if (helmId === 'slayer_helm_obsidian') return { dmgMult: 1.22, critBonus: 14 };
  if (helmId === 'slayer_helm_imbued') return { dmgMult: 1.18, critBonus: 12 };
  if (helmId === 'slayer_helm') return { dmgMult: SLAYER_HELM_DMG_MULT, critBonus: SLAYER_HELM_CRIT_BONUS };
  return null;
}

export function hasSlayerHelmBonus(
  player: Pick<PlayerState, 'slayerTask' | 'equipment'>,
  monsterTemplateId: string
): boolean {
  return getSlayerHelmBonus(player, monsterTemplateId) !== null;
}

export function rollSlayerTask(
  player: Pick<PlayerState, 'level' | 'skills' | 'slayerBlockedMonsters' | 'slayerUnlocks'>,
  rng: () => number = Math.random,
  excludeMonsterId?: string
): SlayerTaskState {
  const slayerLv = player.skills.slayer?.level ?? 1;
  const blocked = new Set(player.slayerBlockedMonsters ?? []);
  const hasBossUnlock = Boolean(player.slayerUnlocks?.includes('boss_slayer'));

  const isUnlockedTask = (entry: SlayerTaskPoolEntry) =>
    (!entry.isBossTask || hasBossUnlock) &&
    player.level >= entry.minHeroLevel &&
    slayerLv >= entry.minSlayerLevel;

  let eligible = SLAYER_TASK_POOL.filter(
    (entry) =>
      isUnlockedTask(entry) &&
      !blocked.has(entry.monsterTemplateId) &&
      entry.monsterTemplateId !== excludeMonsterId
  );

  // Fallbacks if user blocked almost everything at low level
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => isUnlockedTask(entry) && !blocked.has(entry.monsterTemplateId));
  }
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => !entry.isBossTask && !blocked.has(entry.monsterTemplateId));
  }
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => !entry.isBossTask);
  }

  // Level-bracketed weighted roll: heavily prioritize age-appropriate frontier targets so Lv.30+ heroes
  // aren't constantly sent back to Lv.1 Slimes!
  const weighted = eligible.map((entry) => {
    const monLv = MONSTER_TEMPLATES[entry.monsterTemplateId]?.level ?? entry.minHeroLevel;
    const belowGap = player.level - monLv;
    let weight = 1;
    if (belowGap <= 6) {
      weight = entry.isBossTask ? 5 : 10;
    } else if (belowGap <= 12) {
      weight = 2.5;
    } else {
      weight = 0.25;
    }
    return { entry, weight };
  });
  const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
  let cursor = rng() * totalWeight;
  let pick = weighted[weighted.length - 1].entry;
  for (const w of weighted) {
    cursor -= w.weight;
    if (cursor <= 0) {
      pick = w.entry;
      break;
    }
  }

  const span = Math.max(1, pick.maxCount - pick.minCount + 1);
  let required = pick.minCount + Math.floor(rng() * span);
  const extended = Boolean(player.slayerUnlocks?.includes('task_extension'));
  if (extended && !pick.isBossTask) {
    required = Math.max(required + 3, Math.round(required * 1.4));
  }
  const tpl = MONSTER_TEMPLATES[pick.monsterTemplateId];

  return {
    monsterTemplateId: pick.monsterTemplateId,
    monsterName: tpl?.name ?? pick.monsterTemplateId,
    zoneId: pick.zoneId,
    zoneName: pick.zoneName,
    required,
    killed: 0,
    assignedAt: Date.now(),
    extended,
    ...(pick.isBossTask ? { isBossTask: true } : {})
  };
}
