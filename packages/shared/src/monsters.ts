import type { Rarity } from './types.js';

export interface LootDropEntry {
  templateId: string;
  chance: number; // 0..1 probability on kill
  minRarity?: Rarity;
  luckBoost?: number;
}

export interface MonsterTemplate {
  id: string;
  name: string;
  level: number;
  maxHp: number;
  attack: number;
  defense: number;
  attackRange: number;
  attackCooldownMs: number;
  moveIntervalMs: number;
  aggroRange: number;
  xpReward: number;
  goldMin: number;
  goldMax: number;
  respawnMs: number;
  isBoss: boolean;
  isTrainingDummy?: boolean;
  sprite: string;
  drops: LootDropEntry[];
  zoneTags: string[];
}

export const MONSTER_TEMPLATES: Record<string, MonsterTemplate> = {
  training_dummy: {
    id: 'training_dummy',
    name: 'Training Golem',
    level: 1,
    maxHp: 500,
    attack: 4,
    defense: 2,
    attackRange: 1,
    attackCooldownMs: 1800,
    moveIntervalMs: 999999,
    aggroRange: 0,
    xpReward: 12,
    goldMin: 2,
    goldMax: 6,
    respawnMs: 3000,
    isBoss: false,
    isTrainingDummy: true,
    sprite: 'dummy',
    drops: [{ templateId: 'health_potion', chance: 0.25 }],
    zoneTags: ['valenhold']
  },
  emerald_slime: {
    id: 'emerald_slime',
    name: 'Emerald Slime',
    level: 1,
    maxHp: 75,
    attack: 9,
    defense: 3,
    attackRange: 1,
    attackCooldownMs: 1450,
    moveIntervalMs: 900,
    aggroRange: 3,
    xpReward: 28,
    goldMin: 8,
    goldMax: 16,
    respawnMs: 7000,
    isBoss: false,
    sprite: 'slime',
    drops: [
      { templateId: 'health_potion', chance: 0.28 },
      { templateId: 'starlight_stone', chance: 0.22 },
      { templateId: 'iron_coif', chance: 0.14 },
      { templateId: 'strider_boots', chance: 0.14 },
      { templateId: 'oak_buckler', chance: 0.1 }
    ],
    zoneTags: ['meadows']
  },
  briar_spider: {
    id: 'briar_spider',
    name: 'Briar Spider',
    level: 2,
    maxHp: 115,
    attack: 14,
    defense: 5,
    attackRange: 1,
    attackCooldownMs: 1250,
    moveIntervalMs: 750,
    aggroRange: 4,
    xpReward: 44,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 8000,
    isBoss: false,
    sprite: 'spider',
    drops: [
      { templateId: 'mana_potion', chance: 0.28 },
      { templateId: 'starlight_stone', chance: 0.28 },
      { templateId: 'ashwood_bow', chance: 0.12 },
      { templateId: 'apprentice_staff', chance: 0.12 },
      { templateId: 'iron_runeblade', chance: 0.12 },
      { templateId: 'signet_of_lutik', chance: 0.08, minRarity: 'uncommon' }
    ],
    zoneTags: ['meadows']
  },
  goblin_scout: {
    id: 'goblin_scout',
    name: 'Goblin Raider',
    level: 3,
    maxHp: 155,
    attack: 18,
    defense: 7,
    attackRange: 3,
    attackCooldownMs: 1350,
    moveIntervalMs: 720,
    aggroRange: 5,
    xpReward: 68,
    goldMin: 20,
    goldMax: 38,
    respawnMs: 9000,
    isBoss: false,
    sprite: 'goblin',
    drops: [
      { templateId: 'starlight_stone', chance: 0.35 },
      { templateId: 'valen_greatsword', chance: 0.12, luckBoost: 0.2 },
      { templateId: 'frostweave_spire', chance: 0.12, luckBoost: 0.2 },
      { templateId: 'windrunner_longbow', chance: 0.12, luckBoost: 0.2 },
      { templateId: 'signet_of_lutik', chance: 0.1, minRarity: 'uncommon' }
    ],
    zoneTags: ['meadows']
  },
  crypt_skeleton: {
    id: 'crypt_skeleton',
    name: 'Crypt Skeleton',
    level: 5,
    maxHp: 230,
    attack: 25,
    defense: 11,
    attackRange: 1,
    attackCooldownMs: 1200,
    moveIntervalMs: 700,
    aggroRange: 5,
    xpReward: 105,
    goldMin: 32,
    goldMax: 58,
    respawnMs: 9500,
    isBoss: false,
    sprite: 'skeleton',
    drops: [
      { templateId: 'starlight_stone', chance: 0.42 },
      { templateId: 'safe_charm', chance: 0.08 },
      { templateId: 'aegis_kite', chance: 0.13, minRarity: 'uncommon', luckBoost: 0.3 },
      { templateId: 'warden_plate', chance: 0.11, minRarity: 'uncommon', luckBoost: 0.3 },
      { templateId: 'crown_of_embers', chance: 0.11, minRarity: 'uncommon', luckBoost: 0.3 }
    ],
    zoneTags: ['ruins', 'pq_crypt']
  },
  ember_imp: {
    id: 'ember_imp',
    name: 'Ember Imp',
    level: 6,
    maxHp: 270,
    attack: 30,
    defense: 12,
    attackRange: 4,
    attackCooldownMs: 1300,
    moveIntervalMs: 680,
    aggroRange: 5,
    xpReward: 132,
    goldMin: 40,
    goldMax: 72,
    respawnMs: 10000,
    isBoss: false,
    sprite: 'imp',
    drops: [
      { templateId: 'mana_potion', chance: 0.35 },
      { templateId: 'starlight_stone', chance: 0.48 },
      { templateId: 'frostweave_spire', chance: 0.14, minRarity: 'uncommon', luckBoost: 0.35 },
      { templateId: 'windrunner_longbow', chance: 0.14, minRarity: 'uncommon', luckBoost: 0.35 },
      { templateId: 'valen_greatsword', chance: 0.14, minRarity: 'uncommon', luckBoost: 0.35 }
    ],
    zoneTags: ['ruins', 'pq_sanctum']
  },
  iron_golem: {
    id: 'iron_golem',
    name: 'Ashen Golem',
    level: 7,
    maxHp: 420,
    attack: 36,
    defense: 18,
    attackRange: 1,
    attackCooldownMs: 1500,
    moveIntervalMs: 880,
    aggroRange: 5,
    xpReward: 185,
    goldMin: 55,
    goldMax: 95,
    respawnMs: 12000,
    isBoss: false,
    sprite: 'golem',
    drops: [
      { templateId: 'starlight_stone', chance: 0.6 },
      { templateId: 'safe_charm', chance: 0.14 },
      { templateId: 'warden_plate', chance: 0.18, minRarity: 'rare', luckBoost: 0.5 },
      { templateId: 'moonlit_claymore', chance: 0.1, minRarity: 'rare', luckBoost: 0.45 },
      { templateId: 'eclipse_warbow', chance: 0.1, minRarity: 'rare', luckBoost: 0.45 },
      { templateId: 'archlich_scepter', chance: 0.1, minRarity: 'rare', luckBoost: 0.45 }
    ],
    zoneTags: ['ruins', 'pq_sanctum']
  },
  crypt_warden_boss: {
    id: 'crypt_warden_boss',
    name: "Lutik's Crypt Warden",
    level: 5,
    maxHp: 680,
    attack: 32,
    defense: 14,
    attackRange: 2,
    attackCooldownMs: 1350,
    moveIntervalMs: 740,
    aggroRange: 8,
    xpReward: 380,
    goldMin: 150,
    goldMax: 240,
    respawnMs: 0,
    isBoss: true,
    sprite: 'boss_warden',
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.65 },
      { templateId: 'moonlit_claymore', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'eclipse_warbow', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'archlich_scepter', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'warden_plate', chance: 0.45, minRarity: 'rare', luckBoost: 0.85 }
    ],
    zoneTags: ['pq_crypt']
  },
  abyssal_archlich_boss: {
    id: 'abyssal_archlich_boss',
    name: 'Abyssal Archlich',
    level: 8,
    maxHp: 1150,
    attack: 44,
    defense: 19,
    attackRange: 4,
    attackCooldownMs: 1300,
    moveIntervalMs: 720,
    aggroRange: 9,
    xpReward: 720,
    goldMin: 280,
    goldMax: 420,
    respawnMs: 0,
    isBoss: true,
    sprite: 'boss_lich',
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.9 },
      { templateId: 'archlich_scepter', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'moonlit_claymore', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'eclipse_warbow', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'crown_of_embers', chance: 0.55, minRarity: 'rare', luckBoost: 1.1 }
    ],
    zoneTags: ['pq_sanctum']
  }
};
