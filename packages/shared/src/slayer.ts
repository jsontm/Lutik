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
    monsterTemplateId: 'caldera_pyro_acolyte',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 34,
    minSlayerLevel: 11,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 450,
    superiorName: 'Arch-Pyromancer of Ignis'
  }
];

export const SLAYER_POOL_BY_MONSTER: Record<string, SlayerTaskPoolEntry> = Object.fromEntries(
  SLAYER_TASK_POOL.map((e) => [e.monsterTemplateId, e])
);

export const SLAYER_SKIP_COST = 15;
export const SLAYER_BLOCK_COST = 30;
export const SLAYER_MAX_BLOCKS = 3;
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
  }
};

export const SLAYER_UNLOCK_LIST: SlayerUnlockDef[] = [
  SLAYER_UNLOCK_DEFS.slayer_helm,
  SLAYER_UNLOCK_DEFS.superior_foes,
  SLAYER_UNLOCK_DEFS.task_extension
];

export const SLAYER_SHOP_STOCK: Array<{ templateId: string; pointCost: number; note: string; requiresUnlock?: SlayerUnlockId }> = [
  {
    templateId: 'slayer_helm',
    pointCost: 35,
    note: 'Epic Helm (+15% DMG & +10% CRIT on Slayer task)',
    requiresUnlock: 'slayer_helm'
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

export function getSlayerTaskPointReward(nextStreak: number, extended = false): number {
  const base = extended ? 12 : 10;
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

export function hasSlayerHelmBonus(
  player: Pick<PlayerState, 'slayerTask' | 'equipment'>,
  monsterTemplateId: string
): boolean {
  if (!isPlayerOnSlayerTaskFor(player, monsterTemplateId)) return false;
  return player.equipment.helm?.templateId === 'slayer_helm';
}

export function rollSlayerTask(
  player: Pick<PlayerState, 'level' | 'skills' | 'slayerBlockedMonsters' | 'slayerUnlocks'>,
  rng: () => number = Math.random,
  excludeMonsterId?: string
): SlayerTaskState {
  const slayerLv = player.skills.slayer?.level ?? 1;
  const blocked = new Set(player.slayerBlockedMonsters ?? []);

  let eligible = SLAYER_TASK_POOL.filter(
    (entry) =>
      player.level >= entry.minHeroLevel &&
      slayerLv >= entry.minSlayerLevel &&
      !blocked.has(entry.monsterTemplateId) &&
      entry.monsterTemplateId !== excludeMonsterId
  );

  // Fallbacks if user blocked almost everything at low level
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter(
      (entry) =>
        player.level >= entry.minHeroLevel &&
        slayerLv >= entry.minSlayerLevel &&
        !blocked.has(entry.monsterTemplateId)
    );
  }
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => !blocked.has(entry.monsterTemplateId));
  }
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL;
  }

  const pick = eligible[Math.min(eligible.length - 1, Math.floor(rng() * eligible.length))];
  const span = Math.max(1, pick.maxCount - pick.minCount + 1);
  let required = pick.minCount + Math.floor(rng() * span);
  const extended = Boolean(player.slayerUnlocks?.includes('task_extension'));
  if (extended) {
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
    extended
  };
}
