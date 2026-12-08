import type { ProjectileStyle, Rarity } from './types.js';

export interface LootDropEntry {
  templateId: string;
  chance: number; // 0..1 probability on kill
  minRarity?: Rarity;
  luckBoost?: number;
}

export interface EnemyProjectileSpec {
  style: ProjectileStyle;
  color: string;
  speed: number; // tiles per second (fair & dodgeable like RotMG!)
  range: number; // max travel distance in tiles
  radius: number; // hitbox radius in tiles
  count: number; // number of projectiles per volley
  spreadDeg: number; // total angular spread for fans
  radial?: boolean; // fires a full 360-degree ring
  altRadialCount?: number; // bosses alternate aimed fan + radial bullet ring!
}

export interface EnemyChargeSpec {
  minRange: number; // minimum distance to start a charge (tiles)
  maxRange: number; // maximum distance to start a charge (tiles)
  windupMs: number; // ground-lane telegraph duration before charging
  speed: number; // rush speed in tiles per second
  distance: number; // max rush distance in tiles
  cooldownMs: number; // cooldown between charges
  damageMult: number; // damage multiplier when trampling a player
  label?: string; // floating combat callout when launch begins
}

export interface EnemySlamSpec {
  range: number; // trigger distance from target (tiles)
  radius: number; // circular AoE blast radius (tiles)
  windupMs: number; // ground telegraph fill duration (ms)
  cooldownMs: number; // cooldown between slams (ms)
  damageMult: number; // damage multiplier on impact
  label: string; // telegraph/impact name
  color?: string; // shockwave tint
  anchorOnSelf?: boolean; // true = slams around itself (Golem), false = targets player ground (Boss)
}

export interface MonsterTemplate {
  id: string;
  name: string;
  level: number;
  maxHp: number;
  attack: number;
  defense: number;
  attackRange: number;
  preferredRange?: number; // ranged skirmishers keep comfortable spacing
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
  combatRole?: string;
  meleeColor?: string;
  projectile?: EnemyProjectileSpec;
  charge?: EnemyChargeSpec;
  slam?: EnemySlamSpec;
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
    attackRange: 1.4,
    attackCooldownMs: 1800,
    moveIntervalMs: 999999,
    aggroRange: 0,
    xpReward: 12,
    goldMin: 2,
    goldMax: 6,
    respawnMs: 6000,
    isBoss: false,
    isTrainingDummy: true,
    sprite: 'dummy',
    combatRole: 'Training Dummy',
    meleeColor: '#d9c6a3',
    drops: [{ templateId: 'health_potion', chance: 0.25 }],
    zoneTags: ['valenhold']
  },
  emerald_slime: {
    id: 'emerald_slime',
    name: 'Emerald Slime',
    level: 1,
    maxHp: 210,
    attack: 9,
    defense: 3,
    attackRange: 4.5,
    attackCooldownMs: 1750,
    moveIntervalMs: 1840,
    aggroRange: 5,
    xpReward: 28,
    goldMin: 8,
    goldMax: 16,
    respawnMs: 14000,
    isBoss: false,
    sprite: 'slime',
    combatRole: 'Acid Slime Spitter',
    projectile: {
      style: 'slime',
      color: '#6dff78',
      speed: 2.8,
      range: 5.5,
      radius: 0.34,
      count: 1,
      spreadDeg: 0
    },
    drops: [
      { templateId: 'health_potion', chance: 0.28 },
      { templateId: 'starlight_stone', chance: 0.22 },
      { templateId: 'iron_coif', chance: 0.14 },
      { templateId: 'strider_boots', chance: 0.14 },
      { templateId: 'oak_buckler', chance: 0.1 }
    ],
    zoneTags: ['meadows']
  },
  meadow_skeleton: {
    id: 'meadow_skeleton',
    name: 'Skeleton Swordsman',
    level: 2,
    maxHp: 310,
    attack: 13,
    defense: 5,
    attackRange: 1.65,
    attackCooldownMs: 1380,
    moveIntervalMs: 1320,
    aggroRange: 6.0,
    xpReward: 46,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 15000,
    isBoss: false,
    sprite: 'skeleton_sword',
    combatRole: 'Melee Swordsman',
    meleeColor: '#e2e8f0',
    drops: [
      { templateId: 'health_potion', chance: 0.28 },
      { templateId: 'starlight_stone', chance: 0.25 },
      { templateId: 'iron_runeblade', chance: 0.12 },
      { templateId: 'oak_buckler', chance: 0.14 },
      { templateId: 'iron_coif', chance: 0.12 }
    ],
    zoneTags: ['meadows']
  },
  wild_boar: {
    id: 'wild_boar',
    name: 'Wild Boar',
    level: 2,
    maxHp: 340,
    attack: 14,
    defense: 6,
    attackRange: 1.55,
    attackCooldownMs: 1550,
    moveIntervalMs: 1480,
    aggroRange: 5.8,
    xpReward: 54,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 16000,
    isBoss: false,
    sprite: 'boar',
    combatRole: 'Tusk Charger',
    meleeColor: '#f5d7a1',
    charge: {
      minRange: 1.7,
      maxRange: 5.5,
      windupMs: 750,
      speed: 7.8,
      distance: 5.2,
      cooldownMs: 4200,
      damageMult: 1.45,
      label: 'CHARGE!'
    },
    drops: [
      { templateId: 'health_potion', chance: 0.3 },
      { templateId: 'starlight_stone', chance: 0.26 },
      { templateId: 'oak_buckler', chance: 0.14 },
      { templateId: 'iron_coif', chance: 0.14 },
      { templateId: 'strider_boots', chance: 0.12 },
      { templateId: 'iron_runeblade', chance: 0.1 }
    ],
    zoneTags: ['meadows']
  },
  briar_spider: {
    id: 'briar_spider',
    name: 'Briar Spider',
    level: 2,
    maxHp: 300,
    attack: 14,
    defense: 5,
    attackRange: 5.2,
    attackCooldownMs: 1550,
    moveIntervalMs: 1560,
    aggroRange: 6,
    xpReward: 50,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 16000,
    isBoss: false,
    sprite: 'spider',
    combatRole: 'Silk Web Shooter',
    projectile: {
      style: 'web',
      color: '#edf2ff',
      speed: 3.3,
      range: 6.0,
      radius: 0.34,
      count: 2,
      spreadDeg: 20
    },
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
  timber_wolf: {
    id: 'timber_wolf',
    name: 'Timber Wolf',
    level: 3,
    maxHp: 370,
    attack: 17,
    defense: 5,
    attackRange: 1.55,
    attackCooldownMs: 1250,
    moveIntervalMs: 1180,
    aggroRange: 6.0,
    xpReward: 68,
    goldMin: 16,
    goldMax: 32,
    respawnMs: 17000,
    isBoss: false,
    sprite: 'wolf',
    combatRole: 'Melee Stalker',
    meleeColor: '#e2ebf5',
    drops: [
      { templateId: 'health_potion', chance: 0.26 },
      { templateId: 'starlight_stone', chance: 0.3 },
      { templateId: 'strider_boots', chance: 0.16 },
      { templateId: 'ashwood_bow', chance: 0.12 },
      { templateId: 'signet_of_lutik', chance: 0.09, minRarity: 'uncommon' }
    ],
    zoneTags: ['meadows']
  },
  goblin_cutthroat: {
    id: 'goblin_cutthroat',
    name: 'Goblin Footman',
    level: 3,
    maxHp: 390,
    attack: 18,
    defense: 7,
    attackRange: 1.6,
    attackCooldownMs: 1280,
    moveIntervalMs: 1260,
    aggroRange: 6.2,
    xpReward: 74,
    goldMin: 18,
    goldMax: 36,
    respawnMs: 17000,
    isBoss: false,
    sprite: 'goblin_melee',
    combatRole: 'Melee Cleaver Brawler',
    meleeColor: '#ffb74d',
    drops: [
      { templateId: 'health_potion', chance: 0.28 },
      { templateId: 'starlight_stone', chance: 0.34 },
      { templateId: 'iron_runeblade', chance: 0.14 },
      { templateId: 'valen_greatsword', chance: 0.1, luckBoost: 0.2 },
      { templateId: 'signet_of_lutik', chance: 0.09, minRarity: 'uncommon' }
    ],
    zoneTags: ['meadows']
  },
  moss_troll: {
    id: 'moss_troll',
    name: 'Briar Brute',
    level: 4,
    maxHp: 520,
    attack: 22,
    defense: 9,
    attackRange: 1.8,
    attackCooldownMs: 1620,
    moveIntervalMs: 1520,
    aggroRange: 6.0,
    xpReward: 92,
    goldMin: 24,
    goldMax: 44,
    respawnMs: 18500,
    isBoss: false,
    sprite: 'briar_brute',
    combatRole: 'Heavy Club Bruiser',
    meleeColor: '#a3e635',
    drops: [
      { templateId: 'health_potion', chance: 0.32 },
      { templateId: 'starlight_stone', chance: 0.38 },
      { templateId: 'valen_greatsword', chance: 0.14, luckBoost: 0.25 },
      { templateId: 'aegis_kite', chance: 0.12, minRarity: 'uncommon' },
      { templateId: 'signet_of_lutik', chance: 0.11, minRarity: 'uncommon' }
    ],
    zoneTags: ['meadows']
  },
  goblin_scout: {
    id: 'goblin_scout',
    name: 'Goblin Raider',
    level: 3,
    maxHp: 410,
    attack: 18,
    defense: 7,
    attackRange: 6.0,
    preferredRange: 4.0,
    attackCooldownMs: 1400,
    moveIntervalMs: 1440,
    aggroRange: 6.5,
    xpReward: 78,
    goldMin: 20,
    goldMax: 38,
    respawnMs: 18000,
    isBoss: false,
    sprite: 'goblin',
    combatRole: 'Dagger Skirmisher',
    projectile: {
      style: 'dagger',
      color: '#ff964f',
      speed: 4.0,
      range: 7.0,
      radius: 0.32,
      count: 1,
      spreadDeg: 0
    },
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
    maxHp: 620,
    attack: 25,
    defense: 11,
    attackRange: 1.7,
    attackCooldownMs: 1350,
    moveIntervalMs: 1440,
    aggroRange: 6.5,
    xpReward: 120,
    goldMin: 32,
    goldMax: 58,
    respawnMs: 19000,
    isBoss: false,
    sprite: 'skeleton',
    combatRole: 'Melee Swordsman',
    meleeColor: '#dce6f2',
    drops: [
      { templateId: 'starlight_stone', chance: 0.42 },
      { templateId: 'safe_charm', chance: 0.08 },
      { templateId: 'scroll_60_atk', chance: 0.14 },
      { templateId: 'scroll_60_armor', chance: 0.14 },
      { templateId: 'aegis_kite', chance: 0.13, minRarity: 'uncommon', luckBoost: 0.3 },
      { templateId: 'warden_plate', chance: 0.11, minRarity: 'uncommon', luckBoost: 0.3 },
      { templateId: 'crown_of_embers', chance: 0.11, minRarity: 'uncommon', luckBoost: 0.3 },
      { templateId: 'crypt_gauntlets', chance: 0.1, minRarity: 'uncommon', luckBoost: 0.3 }
    ],
    zoneTags: ['ruins', 'pq_crypt']
  },
  orc_marauder: {
    id: 'orc_marauder',
    name: 'Ashen Orc Marauder',
    level: 6,
    maxHp: 780,
    attack: 29,
    defense: 14,
    attackRange: 1.8,
    attackCooldownMs: 1450,
    moveIntervalMs: 1360,
    aggroRange: 6.6,
    xpReward: 148,
    goldMin: 42,
    goldMax: 74,
    respawnMs: 20000,
    isBoss: false,
    sprite: 'orc_marauder',
    combatRole: 'Battleaxe Vanguard',
    meleeColor: '#f87171',
    drops: [
      { templateId: 'health_potion', chance: 0.35 },
      { templateId: 'starlight_stone', chance: 0.48 },
      { templateId: 'scroll_60_atk', chance: 0.15 },
      { templateId: 'valen_greatsword', chance: 0.15, minRarity: 'uncommon', luckBoost: 0.35 },
      { templateId: 'warden_plate', chance: 0.13, minRarity: 'uncommon', luckBoost: 0.35 },
      { templateId: 'crypt_gauntlets', chance: 0.11, minRarity: 'uncommon', luckBoost: 0.35 }
    ],
    zoneTags: ['ruins', 'pq_sanctum']
  },
  dread_knight: {
    id: 'dread_knight',
    name: 'Crypt Dreadblade',
    level: 7,
    maxHp: 960,
    attack: 33,
    defense: 17,
    attackRange: 1.85,
    attackCooldownMs: 1500,
    moveIntervalMs: 1420,
    aggroRange: 6.8,
    xpReward: 178,
    goldMin: 50,
    goldMax: 88,
    respawnMs: 22000,
    isBoss: false,
    sprite: 'dread_knight',
    combatRole: 'Cursed Greatsword Knight',
    meleeColor: '#c084fc',
    drops: [
      { templateId: 'starlight_stone', chance: 0.56 },
      { templateId: 'safe_charm', chance: 0.12 },
      { templateId: 'scroll_60_armor', chance: 0.16 },
      { templateId: 'moonlit_claymore', chance: 0.12, minRarity: 'rare', luckBoost: 0.45 },
      { templateId: 'warden_plate', chance: 0.16, minRarity: 'rare', luckBoost: 0.45 },
      { templateId: 'crown_of_embers', chance: 0.14, minRarity: 'rare', luckBoost: 0.45 }
    ],
    zoneTags: ['ruins', 'pq_sanctum']
  },
  bone_archer: {
    id: 'bone_archer',
    name: 'Bone Archer',
    level: 5,
    maxHp: 520,
    attack: 23,
    defense: 9,
    attackRange: 6.4,
    preferredRange: 4.4,
    attackCooldownMs: 1500,
    moveIntervalMs: 1500,
    aggroRange: 6.8,
    xpReward: 126,
    goldMin: 34,
    goldMax: 60,
    respawnMs: 19000,
    isBoss: false,
    sprite: 'skeleton_archer',
    combatRole: 'Bone Arrow Sniper',
    projectile: {
      style: 'bone',
      color: '#c49bff',
      speed: 4.1,
      range: 7.2,
      radius: 0.32,
      count: 2,
      spreadDeg: 14
    },
    drops: [
      { templateId: 'mana_potion', chance: 0.3 },
      { templateId: 'starlight_stone', chance: 0.44 },
      { templateId: 'windrunner_longbow', chance: 0.14, minRarity: 'uncommon', luckBoost: 0.3 },
      { templateId: 'safe_charm', chance: 0.08 },
      { templateId: 'crown_of_embers', chance: 0.1, minRarity: 'uncommon', luckBoost: 0.3 }
    ],
    zoneTags: ['ruins']
  },
  ember_imp: {
    id: 'ember_imp',
    name: 'Ember Imp',
    level: 6,
    maxHp: 700,
    attack: 28,
    defense: 12,
    attackRange: 6.5,
    preferredRange: 4.5,
    attackCooldownMs: 1500,
    moveIntervalMs: 1360,
    aggroRange: 7,
    xpReward: 148,
    goldMin: 40,
    goldMax: 72,
    respawnMs: 20000,
    isBoss: false,
    sprite: 'imp',
    combatRole: 'Cinder Fireballer',
    projectile: {
      style: 'fireball',
      color: '#ff642e',
      speed: 3.5,
      range: 7.4,
      radius: 0.35,
      count: 3,
      spreadDeg: 36
    },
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
    maxHp: 1120,
    attack: 34,
    defense: 18,
    attackRange: 1.85,
    attackCooldownMs: 1850,
    moveIntervalMs: 1800,
    aggroRange: 6,
    xpReward: 210,
    goldMin: 55,
    goldMax: 95,
    respawnMs: 24000,
    isBoss: false,
    sprite: 'golem',
    combatRole: 'Seismic Slammer',
    meleeColor: '#ffaa33',
    slam: {
      range: 3.4,
      radius: 2.1,
      windupMs: 1350,
      cooldownMs: 5200,
      damageMult: 1.5,
      label: 'Seismic Slam',
      color: '#ff9436',
      anchorOnSelf: true
    },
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
    maxHp: 1550,
    attack: 30,
    defense: 14,
    attackRange: 6.5,
    attackCooldownMs: 1450,
    moveIntervalMs: 1520,
    aggroRange: 9,
    xpReward: 380,
    goldMin: 150,
    goldMax: 240,
    respawnMs: 0,
    isBoss: true,
    sprite: 'boss_warden',
    combatRole: 'Boss • Dread Orbs & Slam',
    meleeColor: '#ff5252',
    projectile: {
      style: 'orb',
      color: '#ff4757',
      speed: 3.6,
      range: 8.4,
      radius: 0.38,
      count: 5,
      spreadDeg: 52,
      altRadialCount: 10
    },
    slam: {
      range: 6.5,
      radius: 2.0,
      windupMs: 1650,
      cooldownMs: 6800,
      damageMult: 1.55,
      label: 'Abyssal Slam',
      color: '#ef5350',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.65 },
      { templateId: 'scroll_60_atk', chance: 0.55 },
      { templateId: 'scroll_30_dark', chance: 0.35 },
      { templateId: 'moonlit_claymore', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'eclipse_warbow', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'archlich_scepter', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'warden_plate', chance: 0.45, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'crypt_warden_cloak', chance: 0.42, minRarity: 'rare', luckBoost: 0.85 },
      { templateId: 'crypt_gauntlets', chance: 0.4, minRarity: 'rare', luckBoost: 0.85 }
    ],
    zoneTags: ['pq_crypt']
  },
  abyssal_archlich_boss: {
    id: 'abyssal_archlich_boss',
    name: 'Abyssal Archlich',
    level: 8,
    maxHp: 2550,
    attack: 42,
    defense: 19,
    attackRange: 7.5,
    attackCooldownMs: 1400,
    moveIntervalMs: 1480,
    aggroRange: 10,
    xpReward: 780,
    goldMin: 280,
    goldMax: 420,
    respawnMs: 0,
    isBoss: true,
    sprite: 'boss_lich',
    combatRole: 'Boss • Frost Lances & Nova',
    projectile: {
      style: 'bolt',
      color: '#5ec8f2',
      speed: 4.0,
      range: 9.0,
      radius: 0.38,
      count: 5,
      spreadDeg: 56,
      altRadialCount: 12
    },
    slam: {
      range: 7.0,
      radius: 2.2,
      windupMs: 1650,
      cooldownMs: 6800,
      damageMult: 1.55,
      label: 'Frost Cataclysm',
      color: '#5ec8f2',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.9 },
      { templateId: 'scroll_30_dark', chance: 0.55 },
      { templateId: 'scroll_10_legend', chance: 0.4 },
      { templateId: 'archlich_scepter', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'moonlit_claymore', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'eclipse_warbow', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'crown_of_embers', chance: 0.55, minRarity: 'rare', luckBoost: 1.1 },
      { templateId: 'starlight_mantle', chance: 0.48, minRarity: 'epic', luckBoost: 1.1 },
      { templateId: 'astral_gloves', chance: 0.48, minRarity: 'epic', luckBoost: 1.1 },
      { templateId: 'starlight_pendant', chance: 0.48, minRarity: 'rare', luckBoost: 1.1 }
    ],
    zoneTags: ['pq_sanctum']
  },
  treasure_goblin: {
    id: 'treasure_goblin',
    name: 'Gilded Treasure Goblin',
    level: 5,
    maxHp: 640,
    attack: 1,
    defense: 5,
    attackRange: 1.0,
    attackCooldownMs: 2500,
    moveIntervalMs: 680,
    aggroRange: 7.5,
    xpReward: 240,
    goldMin: 260,
    goldMax: 440,
    respawnMs: 0,
    isBoss: false,
    sprite: 'goblin',
    combatRole: 'Fleeing Loot Pinata',
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'scroll_60_atk', chance: 0.75 },
      { templateId: 'scroll_30_dark', chance: 0.55 },
      { templateId: 'scroll_10_legend', chance: 0.35 },
      { templateId: 'signet_of_lutik', chance: 0.55, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'starlight_mantle', chance: 0.45, minRarity: 'epic', luckBoost: 1.1 }
    ],
    zoneTags: ['rift']
  },

  // === Sunscorched Dunes (Lv.8–11) ===
  dune_scorpion: {
    id: 'dune_scorpion',
    name: 'Dune Scorpion',
    level: 8,
    maxHp: 1280,
    attack: 38,
    defense: 20,
    attackRange: 1.8,
    attackCooldownMs: 1320,
    moveIntervalMs: 1260,
    aggroRange: 6.5,
    xpReward: 250,
    goldMin: 68,
    goldMax: 115,
    respawnMs: 20_000,
    isBoss: false,
    sprite: 'scorpion',
    combatRole: 'Venomous Pincer Hunter',
    meleeColor: '#f59e0b',
    drops: [
      { templateId: 'starlight_stone', chance: 0.52 },
      { templateId: 'desert_saffron', chance: 0.34 },
      { templateId: 'rune_essence', chance: 0.32 },
      { templateId: 'scorpion_fang_blade', chance: 0.14, minRarity: 'rare', luckBoost: 0.45 },
      { templateId: 'sunfire_amulet', chance: 0.09, minRarity: 'rare', luckBoost: 0.45 }
    ],
    zoneTags: ['sunscorched_dunes']
  },
  desert_raider: {
    id: 'desert_raider',
    name: 'Sunblade Marauder',
    level: 9,
    maxHp: 1420,
    attack: 43,
    defense: 21,
    attackRange: 1.8,
    attackCooldownMs: 1280,
    moveIntervalMs: 1220,
    aggroRange: 6.8,
    xpReward: 290,
    goldMin: 82,
    goldMax: 140,
    respawnMs: 21_000,
    isBoss: false,
    sprite: 'desert_raider',
    combatRole: 'Scimitar Duelist',
    meleeColor: '#fbbf24',
    drops: [
      { templateId: 'health_potion', chance: 0.34 },
      { templateId: 'starlight_stone', chance: 0.56 },
      { templateId: 'desert_saffron', chance: 0.36 },
      { templateId: 'scroll_60_atk', chance: 0.18 },
      { templateId: 'scorpion_fang_blade', chance: 0.15, minRarity: 'rare', luckBoost: 0.5 },
      { templateId: 'sunfire_amulet', chance: 0.12, minRarity: 'rare', luckBoost: 0.5 }
    ],
    zoneTags: ['sunscorched_dunes']
  },
  sand_djinn: {
    id: 'sand_djinn',
    name: 'Sand Djinn',
    level: 9,
    maxHp: 1400,
    attack: 42,
    defense: 19,
    attackRange: 6.8,
    preferredRange: 4.6,
    attackCooldownMs: 1450,
    moveIntervalMs: 1380,
    aggroRange: 7.2,
    xpReward: 285,
    goldMin: 78,
    goldMax: 135,
    respawnMs: 21_000,
    isBoss: false,
    sprite: 'djinn',
    combatRole: 'Solar Mirage Caster',
    projectile: {
      style: 'orb',
      color: '#fbbf24',
      speed: 3.9,
      range: 7.6,
      radius: 0.35,
      count: 3,
      spreadDeg: 32
    },
    drops: [
      { templateId: 'mana_potion', chance: 0.35 },
      { templateId: 'starlight_stone', chance: 0.56 },
      { templateId: 'rune_essence', chance: 0.45 },
      { templateId: 'scroll_60_atk', chance: 0.18 },
      { templateId: 'sunfire_amulet', chance: 0.14, minRarity: 'rare', luckBoost: 0.5 },
      { templateId: 'scorpion_fang_blade', chance: 0.1, minRarity: 'rare', luckBoost: 0.45 }
    ],
    zoneTags: ['sunscorched_dunes']
  },
  mirage_stalker: {
    id: 'mirage_stalker',
    name: 'Mirage Stalker',
    level: 10,
    maxHp: 1620,
    attack: 46,
    defense: 22,
    attackRange: 1.85,
    attackCooldownMs: 1450,
    moveIntervalMs: 1200,
    aggroRange: 7.0,
    xpReward: 345,
    goldMin: 92,
    goldMax: 155,
    respawnMs: 23_000,
    isBoss: false,
    sprite: 'stalker',
    combatRole: 'Dune Dash Predator',
    meleeColor: '#fcd34d',
    charge: {
      minRange: 1.9,
      maxRange: 6.0,
      windupMs: 700,
      speed: 8.4,
      distance: 5.6,
      cooldownMs: 4000,
      damageMult: 1.5,
      label: 'MIRAGE DASH!'
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.62 },
      { templateId: 'safe_charm', chance: 0.16 },
      { templateId: 'scroll_30_dark', chance: 0.14 },
      { templateId: 'scorpion_fang_blade', chance: 0.16, minRarity: 'epic', luckBoost: 0.55 },
      { templateId: 'sunfire_amulet', chance: 0.14, minRarity: 'epic', luckBoost: 0.55 }
    ],
    zoneTags: ['sunscorched_dunes']
  },

  // === Frostpeak Summit (Lv.11–14) ===
  frost_yeti: {
    id: 'frost_yeti',
    name: 'Frost Yeti',
    level: 11,
    maxHp: 1950,
    attack: 52,
    defense: 25,
    attackRange: 1.95,
    attackCooldownMs: 1700,
    moveIntervalMs: 1580,
    aggroRange: 6.6,
    xpReward: 410,
    goldMin: 110,
    goldMax: 180,
    respawnMs: 24_000,
    isBoss: false,
    sprite: 'yeti',
    combatRole: 'Avalanche Crusher',
    meleeColor: '#bae6fd',
    slam: {
      range: 3.5,
      radius: 2.2,
      windupMs: 1300,
      cooldownMs: 4900,
      damageMult: 1.55,
      label: 'Avalanche Slam',
      color: '#7dd3fc',
      anchorOnSelf: true
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.66 },
      { templateId: 'frostbloom', chance: 0.36 },
      { templateId: 'safe_charm', chance: 0.18 },
      { templateId: 'glacier_longstaff', chance: 0.13, minRarity: 'rare', luckBoost: 0.55 },
      { templateId: 'aurora_greatbow', chance: 0.13, minRarity: 'rare', luckBoost: 0.55 }
    ],
    zoneTags: ['frostpeak_summit']
  },
  frost_berserker: {
    id: 'frost_berserker',
    name: 'Frostfang Berserker',
    level: 12,
    maxHp: 2150,
    attack: 58,
    defense: 27,
    attackRange: 1.9,
    attackCooldownMs: 1350,
    moveIntervalMs: 1280,
    aggroRange: 7.0,
    xpReward: 465,
    goldMin: 135,
    goldMax: 220,
    respawnMs: 25_000,
    isBoss: false,
    sprite: 'frost_berserker',
    combatRole: 'Twin-Axe Ice Reaver',
    meleeColor: '#7dd3fc',
    drops: [
      { templateId: 'health_potion', chance: 0.36 },
      { templateId: 'starlight_stone', chance: 0.72 },
      { templateId: 'frostbloom', chance: 0.36 },
      { templateId: 'safe_charm', chance: 0.2 },
      { templateId: 'glacier_longstaff', chance: 0.16, minRarity: 'epic', luckBoost: 0.65 },
      { templateId: 'aurora_greatbow', chance: 0.16, minRarity: 'epic', luckBoost: 0.65 },
      { templateId: 'frostcrown_mantle', chance: 0.13, minRarity: 'epic', luckBoost: 0.65 }
    ],
    zoneTags: ['frostpeak_summit']
  },
  glacier_wyrm: {
    id: 'glacier_wyrm',
    name: 'Glacier Wyrm',
    level: 12,
    maxHp: 2150,
    attack: 56,
    defense: 26,
    attackRange: 7.2,
    preferredRange: 4.8,
    attackCooldownMs: 1450,
    moveIntervalMs: 1420,
    aggroRange: 7.4,
    xpReward: 465,
    goldMin: 130,
    goldMax: 210,
    respawnMs: 25_000,
    isBoss: false,
    sprite: 'wyrm',
    combatRole: 'Frostbreath Wyrm',
    projectile: {
      style: 'frost_orb',
      color: '#7dd3fc',
      speed: 4.1,
      range: 8.2,
      radius: 0.36,
      count: 3,
      spreadDeg: 34
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.72 },
      { templateId: 'rune_essence', chance: 0.52 },
      { templateId: 'scroll_30_dark', chance: 0.18 },
      { templateId: 'glacier_longstaff', chance: 0.16, minRarity: 'epic', luckBoost: 0.65 },
      { templateId: 'aurora_greatbow', chance: 0.16, minRarity: 'epic', luckBoost: 0.65 },
      { templateId: 'frostcrown_mantle', chance: 0.11, minRarity: 'epic', luckBoost: 0.65 }
    ],
    zoneTags: ['frostpeak_summit']
  },
  rime_knight: {
    id: 'rime_knight',
    name: 'Rime Knight',
    level: 13,
    maxHp: 2500,
    attack: 62,
    defense: 30,
    attackRange: 2.0,
    attackCooldownMs: 1420,
    moveIntervalMs: 1280,
    aggroRange: 7.0,
    xpReward: 550,
    goldMin: 155,
    goldMax: 250,
    respawnMs: 27_000,
    isBoss: false,
    sprite: 'rime_knight',
    combatRole: 'Glacial Lance Vanguard',
    meleeColor: '#38bdf8',
    charge: {
      minRange: 2.0,
      maxRange: 6.2,
      windupMs: 720,
      speed: 8.6,
      distance: 5.8,
      cooldownMs: 4400,
      damageMult: 1.55,
      label: 'GLACIAL LANCE!'
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.8 },
      { templateId: 'safe_charm', chance: 0.24 },
      { templateId: 'scroll_10_legend', chance: 0.15 },
      { templateId: 'glacier_longstaff', chance: 0.18, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'aurora_greatbow', chance: 0.18, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'frostcrown_mantle', chance: 0.16, minRarity: 'epic', luckBoost: 0.75 }
    ],
    zoneTags: ['frostpeak_summit']
  },

  // === Timed Overworld World Bosses ===
  wb_blightwood_elder: {
    id: 'wb_blightwood_elder',
    name: 'Elder Blightwood',
    level: 5,
    maxHp: 3400,
    attack: 26,
    defense: 12,
    attackRange: 6.5,
    attackCooldownMs: 1500,
    moveIntervalMs: 1620,
    aggroRange: 9.5,
    xpReward: 460,
    goldMin: 180,
    goldMax: 280,
    respawnMs: 0,
    isBoss: true,
    sprite: 'wb_blightwood',
    combatRole: 'World Boss • Venom Volley & Blight Slam',
    meleeColor: '#4ade80',
    projectile: {
      style: 'venom',
      color: '#4ade80',
      speed: 3.4,
      range: 8.2,
      radius: 0.38,
      count: 5,
      spreadDeg: 54,
      altRadialCount: 10
    },
    slam: {
      range: 6.5,
      radius: 2.2,
      windupMs: 1650,
      cooldownMs: 6500,
      damageMult: 1.5,
      label: 'Blightwood Rupture',
      color: '#4ade80',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.75 },
      { templateId: 'scroll_60_atk', chance: 0.6 },
      { templateId: 'valen_greatsword', chance: 0.45, minRarity: 'rare', luckBoost: 0.9 },
      { templateId: 'frostweave_spire', chance: 0.45, minRarity: 'rare', luckBoost: 0.9 },
      { templateId: 'windrunner_longbow', chance: 0.45, minRarity: 'rare', luckBoost: 0.9 },
      { templateId: 'signet_of_lutik', chance: 0.4, minRarity: 'epic', luckBoost: 1.0 }
    ],
    zoneTags: ['meadows', 'world_boss']
  },
  wb_ember_titan: {
    id: 'wb_ember_titan',
    name: 'Emberforged Titan',
    level: 8,
    maxHp: 5200,
    attack: 38,
    defense: 18,
    attackRange: 7.0,
    attackCooldownMs: 1450,
    moveIntervalMs: 1580,
    aggroRange: 10,
    xpReward: 740,
    goldMin: 280,
    goldMax: 420,
    respawnMs: 0,
    isBoss: true,
    sprite: 'wb_ember_titan',
    combatRole: 'World Boss • Magma Ring & Molten Slam',
    meleeColor: '#fb923c',
    projectile: {
      style: 'fireball',
      color: '#fb923c',
      speed: 3.8,
      range: 8.6,
      radius: 0.4,
      count: 5,
      spreadDeg: 58,
      altRadialCount: 12
    },
    slam: {
      range: 6.8,
      radius: 2.3,
      windupMs: 1600,
      cooldownMs: 6200,
      damageMult: 1.55,
      label: 'Molten Cataclysm',
      color: '#f97316',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.85 },
      { templateId: 'scroll_30_dark', chance: 0.5 },
      { templateId: 'moonlit_claymore', chance: 0.45, minRarity: 'epic', luckBoost: 1.1 },
      { templateId: 'archlich_scepter', chance: 0.45, minRarity: 'epic', luckBoost: 1.1 },
      { templateId: 'eclipse_warbow', chance: 0.45, minRarity: 'epic', luckBoost: 1.1 },
      { templateId: 'warden_plate', chance: 0.45, minRarity: 'epic', luckBoost: 1.1 }
    ],
    zoneTags: ['ruins', 'world_boss']
  },
  wb_dune_colossus: {
    id: 'wb_dune_colossus',
    name: 'Colossus of the Dunes',
    level: 11,
    maxHp: 7100,
    attack: 48,
    defense: 23,
    attackRange: 7.5,
    attackCooldownMs: 1400,
    moveIntervalMs: 1500,
    aggroRange: 10.5,
    xpReward: 1020,
    goldMin: 380,
    goldMax: 560,
    respawnMs: 0,
    isBoss: true,
    sprite: 'wb_dune_colossus',
    combatRole: 'World Boss • Solar Burst & Sandstorm Slam',
    meleeColor: '#facc15',
    projectile: {
      style: 'orb',
      color: '#facc15',
      speed: 4.1,
      range: 9.0,
      radius: 0.4,
      count: 6,
      spreadDeg: 62,
      altRadialCount: 12
    },
    slam: {
      range: 7.2,
      radius: 2.4,
      windupMs: 1550,
      cooldownMs: 5900,
      damageMult: 1.6,
      label: 'Solar Quake',
      color: '#f59e0b',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.9 },
      { templateId: 'scroll_10_legend', chance: 0.4 },
      { templateId: 'scorpion_fang_blade', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'sunfire_amulet', chance: 0.5, minRarity: 'epic', luckBoost: 1.2 },
      { templateId: 'starlight_mantle', chance: 0.45, minRarity: 'epic', luckBoost: 1.1 }
    ],
    zoneTags: ['sunscorched_dunes', 'world_boss']
  },
  wb_glacier_leviathan: {
    id: 'wb_glacier_leviathan',
    name: 'Glacier Leviathan',
    level: 14,
    maxHp: 9000,
    attack: 58,
    defense: 28,
    attackRange: 8.0,
    attackCooldownMs: 1380,
    moveIntervalMs: 1460,
    aggroRange: 11,
    xpReward: 1350,
    goldMin: 500,
    goldMax: 750,
    respawnMs: 0,
    isBoss: true,
    sprite: 'wb_glacier_leviathan',
    combatRole: 'World Boss • Aurora Frost Orbs & Glacial Nova',
    meleeColor: '#7dd3fc',
    projectile: {
      style: 'frost_orb',
      color: '#7dd3fc',
      speed: 4.3,
      range: 9.5,
      radius: 0.42,
      count: 6,
      spreadDeg: 64,
      altRadialCount: 14
    },
    slam: {
      range: 7.5,
      radius: 2.6,
      windupMs: 1550,
      cooldownMs: 5700,
      damageMult: 1.65,
      label: 'Glacial Cataclysm',
      color: '#38bdf8',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 1.0 },
      { templateId: 'scroll_10_legend', chance: 0.55 },
      { templateId: 'glacier_longstaff', chance: 0.52, minRarity: 'epic', luckBoost: 1.3 },
      { templateId: 'aurora_greatbow', chance: 0.52, minRarity: 'epic', luckBoost: 1.3 },
      { templateId: 'frostcrown_mantle', chance: 0.52, minRarity: 'epic', luckBoost: 1.3 }
    ],
    zoneTags: ['frostpeak_summit', 'world_boss']
  }
};

export const ELITE_AFFIX_META: Record<
  'molten' | 'vampiric' | 'haste' | 'shielded' | 'mortar',
  { label: string; color: string; description: string }
> = {
  molten: { label: 'MOLTEN', color: '#fb923c', description: 'Explodes in flames upon death' },
  vampiric: { label: 'VAMPIRIC', color: '#f43f5e', description: 'Drains 25% of damage dealt as HP' },
  haste: { label: 'HASTE', color: '#38bdf8', description: 'Moves and attacks 32% faster' },
  shielded: { label: 'SHIELDED', color: '#c084fc', description: 'Protected by an arcane barrier' },
  mortar: { label: 'MORTAR', color: '#facc15', description: 'Lobs fiery mortar slams at ranged foes' }
};

