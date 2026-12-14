import { PLAYER_SPEED_TILES_PER_SEC } from './maps.js';
import type { ProjectileStyle, Rarity } from './types.js';

export const MONSTER_IDLE_WALK_SPEED = 0.82; // calm slow stroll when unaggroed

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
  rangedHoldChance?: number; // 0..1 chance a ranged monster holds its ground instead of approaching when aggroed (1 = always holds, e.g. slimes)
  attackCooldownMs: number;
  moveIntervalMs: number;
  walkSpeed?: number; // continuous aggro walk speed in tiles/sec (defaults to PLAYER_SPEED_TILES_PER_SEC for melee)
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

/**
 * Returns the monster's continuous aggro walk speed in tiles/sec.
 * Melee monsters walk smoothly at the same speed as players (PLAYER_SPEED_TILES_PER_SEC),
 * ranged monsters stroll slightly slower to maintain spacing, and Haste elites move 22% faster.
 */
export function getMonsterWalkSpeed(tpl: MonsterTemplate, isHaste = false): number {
  if (tpl.isTrainingDummy) return 0;
  const base =
    tpl.walkSpeed ??
    (tpl.projectile ? 1.85 : tpl.isBoss ? 2.02 : PLAYER_SPEED_TILES_PER_SEC);
  return Number((base * (isHaste ? 1.22 : 1)).toFixed(3));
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
  tutorial_dummy: {
    id: 'tutorial_dummy',
    name: 'Straw Practice Dummy',
    level: 1,
    maxHp: 200,
    attack: 0,
    defense: 1,
    attackRange: 1.2,
    attackCooldownMs: 2500,
    moveIntervalMs: 999999,
    aggroRange: 0,
    xpReward: 12,
    goldMin: 2,
    goldMax: 5,
    respawnMs: 4000,
    isBoss: false,
    isTrainingDummy: true,
    sprite: 'dummy',
    combatRole: 'Tutorial Target',
    meleeColor: '#d9c6a3',
    drops: [],
    zoneTags: ['tutorial_island']
  },
  tutorial_slime: {
    id: 'tutorial_slime',
    name: 'Practice Moss Slime',
    level: 1,
    maxHp: 90,
    attack: 3,
    defense: 1,
    attackRange: 4.5,
    preferredRange: 4.2,
    rangedHoldChance: 1.0,
    attackCooldownMs: 2200,
    moveIntervalMs: 2100,
    aggroRange: 0,
    xpReward: 18,
    goldMin: 3,
    goldMax: 6,
    respawnMs: 6000,
    isBoss: false,
    sprite: 'slime',
    combatRole: 'Gentle Practice Slime',
    projectile: {
      style: 'slime',
      color: '#6dff78',
      speed: 2.4,
      range: 5.2,
      radius: 0.3,
      count: 1,
      spreadDeg: 0
    },
    drops: [{ templateId: 'health_potion', chance: 0.2 }],
    zoneTags: ['tutorial_island']
  },
  emerald_slime: {
    id: 'emerald_slime',
    name: 'Emerald Slime',
    level: 1,
    maxHp: 210,
    attack: 18,
    defense: 4,
    attackRange: 5.2,
    preferredRange: 4.8,
    rangedHoldChance: 1.0,
    attackCooldownMs: 1750,
    moveIntervalMs: 1840,
    aggroRange: 2.6,
    xpReward: 28,
    goldMin: 4,
    goldMax: 10,
    respawnMs: 17000,
    isBoss: false,
    sprite: 'slime',
    combatRole: 'Acid Slime Spitter',
    projectile: {
      style: 'slime',
      color: '#6dff78',
      speed: 2.8,
      range: 6.0,
      radius: 0.34,
      count: 1,
      spreadDeg: 0
    },
    drops: [
      { templateId: 'health_potion', chance: 0.16 },
      { templateId: 'starlight_stone', chance: 0.12 },
      { templateId: 'wooden_stick', chance: 0.045, luckBoost: 0.08 },
      { templateId: 'toy_wand', chance: 0.045, luckBoost: 0.08 },
      { templateId: 'slingshot', chance: 0.045, luckBoost: 0.08 },
      { templateId: 'iron_coif', chance: 0.035 },
      { templateId: 'strider_boots', chance: 0.035 }
    ],
    zoneTags: ['meadows']
  },
  meadow_skeleton: {
    id: 'meadow_skeleton',
    name: 'Skeleton Swordsman',
    level: 7,
    maxHp: 820,
    attack: 62,
    defense: 18,
    attackRange: 1.65,
    attackCooldownMs: 1380,
    moveIntervalMs: 1320,
    aggroRange: 3.0,
    xpReward: 145,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 18500,
    isBoss: false,
    sprite: 'skeleton_sword',
    combatRole: 'Melee Swordsman',
    meleeColor: '#e2e8f0',
    drops: [
      { templateId: 'health_potion', chance: 0.16 },
      { templateId: 'starlight_stone', chance: 0.14 },
      { templateId: 'ironbark_stick', chance: 0.045, luckBoost: 0.16 },
      { templateId: 'catacomb_slingshot', chance: 0.04, luckBoost: 0.16 },
      { templateId: 'iron_runeblade', chance: 0.03, luckBoost: 0.12 },
      { templateId: 'iron_coif', chance: 0.035 }
    ],
    zoneTags: ['sunken_catacombs', 'pq_crypt']
  },
  wild_boar: {
    id: 'wild_boar',
    name: 'Wild Boar',
    level: 2,
    maxHp: 280,
    attack: 24,
    defense: 6,
    attackRange: 1.55,
    attackCooldownMs: 1550,
    moveIntervalMs: 1480,
    aggroRange: 3.4,
    xpReward: 54,
    goldMin: 6,
    goldMax: 14,
    respawnMs: 19500,
    isBoss: false,
    sprite: 'boar',
    combatRole: 'Tusk Charger',
    meleeColor: '#f5d7a1',
    charge: {
      minRange: 1.7,
      maxRange: 5.5,
      windupMs: 850,
      speed: 7.4,
      distance: 5.2,
      cooldownMs: 9500,
      damageMult: 1.45,
      label: 'CHARGE!'
    },
    drops: [
      { templateId: 'health_potion', chance: 0.18 },
      { templateId: 'starlight_stone', chance: 0.14 },
      { templateId: 'wooden_stick', chance: 0.045, luckBoost: 0.12 },
      { templateId: 'toy_wand', chance: 0.04, luckBoost: 0.12 },
      { templateId: 'slingshot', chance: 0.04, luckBoost: 0.12 },
      { templateId: 'pot_lid_buckler', chance: 0.04, luckBoost: 0.1 },
      { templateId: 'iron_coif', chance: 0.035 },
      { templateId: 'strider_boots', chance: 0.035 }
    ],
    zoneTags: ['meadows']
  },
  briar_spider: {
    id: 'briar_spider',
    name: 'Briar Spider',
    level: 3,
    maxHp: 340,
    attack: 28,
    defense: 8,
    attackRange: 5.2,
    preferredRange: 4.6,
    rangedHoldChance: 0.65,
    attackCooldownMs: 1550,
    moveIntervalMs: 1560,
    aggroRange: 3.0,
    xpReward: 62,
    goldMin: 7,
    goldMax: 16,
    respawnMs: 19500,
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
      { templateId: 'mana_potion', chance: 0.16 },
      { templateId: 'starlight_stone', chance: 0.15 },
      { templateId: 'sparkler_toy_wand', chance: 0.045, luckBoost: 0.12 },
      { templateId: 'oak_slingshot', chance: 0.045, luckBoost: 0.12 },
      { templateId: 'gnarled_oak_branch', chance: 0.04, luckBoost: 0.12 },
      { templateId: 'signet_of_lutik', chance: 0.02 }
    ],
    zoneTags: ['briarwood_thicket']
  },
  timber_wolf: {
    id: 'timber_wolf',
    name: 'Timber Wolf',
    level: 3,
    maxHp: 380,
    attack: 31,
    defense: 9,
    attackRange: 1.55,
    attackCooldownMs: 1250,
    moveIntervalMs: 1180,
    aggroRange: 3.2,
    xpReward: 68,
    goldMin: 8,
    goldMax: 18,
    respawnMs: 20500,
    isBoss: false,
    sprite: 'wolf',
    combatRole: 'Melee Stalker',
    meleeColor: '#e2ebf5',
    drops: [
      { templateId: 'health_potion', chance: 0.16 },
      { templateId: 'starlight_stone', chance: 0.16 },
      { templateId: 'strider_boots', chance: 0.045 },
      { templateId: 'oak_slingshot', chance: 0.045, luckBoost: 0.12 },
      { templateId: 'gnarled_oak_branch', chance: 0.045, luckBoost: 0.12 },
      { templateId: 'signet_of_lutik', chance: 0.025 }
    ],
    zoneTags: ['briarwood_thicket']
  },
  goblin_cutthroat: {
    id: 'goblin_cutthroat',
    name: 'Goblin Footman',
    level: 5,
    maxHp: 620,
    attack: 46,
    defense: 14,
    attackRange: 1.6,
    attackCooldownMs: 1280,
    moveIntervalMs: 1260,
    aggroRange: 3.0,
    xpReward: 108,
    goldMin: 11,
    goldMax: 22,
    respawnMs: 20500,
    isBoss: false,
    sprite: 'goblin_melee',
    combatRole: 'Melee Cleaver Brawler',
    meleeColor: '#ffb74d',
    drops: [
      { templateId: 'health_potion', chance: 0.18 },
      { templateId: 'starlight_stone', chance: 0.18 },
      { templateId: 'gnarled_oak_branch', chance: 0.045, luckBoost: 0.14 },
      { templateId: 'ironbark_stick', chance: 0.038, luckBoost: 0.16 },
      { templateId: 'pot_lid_buckler', chance: 0.04, luckBoost: 0.12 },
      { templateId: 'signet_of_lutik', chance: 0.025 }
    ],
    zoneTags: ['goblin_outpost']
  },
  moss_troll: {
    id: 'moss_troll',
    name: 'Briar Brute',
    level: 4,
    maxHp: 500,
    attack: 38,
    defense: 12,
    attackRange: 1.8,
    attackCooldownMs: 1620,
    moveIntervalMs: 1520,
    aggroRange: 3.0,
    xpReward: 92,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 22500,
    isBoss: false,
    sprite: 'briar_brute',
    combatRole: 'Heavy Club Bruiser',
    meleeColor: '#a3e635',
    drops: [
      { templateId: 'health_potion', chance: 0.2 },
      { templateId: 'starlight_stone', chance: 0.2 },
      { templateId: 'gnarled_oak_branch', chance: 0.05, luckBoost: 0.15 },
      { templateId: 'sparkler_toy_wand', chance: 0.04, luckBoost: 0.15 },
      { templateId: 'pot_lid_buckler', chance: 0.045, luckBoost: 0.12 },
      { templateId: 'signet_of_lutik', chance: 0.03 }
    ],
    zoneTags: ['briarwood_thicket']
  },
  goblin_scout: {
    id: 'goblin_scout',
    name: 'Goblin Raider',
    level: 6,
    maxHp: 690,
    attack: 54,
    defense: 15,
    attackRange: 6.0,
    preferredRange: 5.2,
    rangedHoldChance: 0.6,
    attackCooldownMs: 1400,
    moveIntervalMs: 1440,
    aggroRange: 3.2,
    xpReward: 122,
    goldMin: 12,
    goldMax: 24,
    respawnMs: 22000,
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
      { templateId: 'starlight_stone', chance: 0.18 },
      { templateId: 'sparkler_toy_wand', chance: 0.04, luckBoost: 0.14 },
      { templateId: 'moonbeam_toy_wand', chance: 0.038, luckBoost: 0.16 },
      { templateId: 'oak_slingshot', chance: 0.04, luckBoost: 0.14 },
      { templateId: 'catacomb_slingshot', chance: 0.038, luckBoost: 0.16 },
      { templateId: 'signet_of_lutik', chance: 0.025 }
    ],
    zoneTags: ['goblin_outpost']
  },
  crypt_skeleton: {
    id: 'crypt_skeleton',
    name: 'Crypt Skeleton',
    level: 8,
    maxHp: 980,
    attack: 72,
    defense: 22,
    attackRange: 1.7,
    attackCooldownMs: 1350,
    moveIntervalMs: 1440,
    aggroRange: 3.2,
    xpReward: 180,
    goldMin: 16,
    goldMax: 30,
    respawnMs: 23000,
    isBoss: false,
    sprite: 'skeleton',
    combatRole: 'Melee Swordsman',
    meleeColor: '#dce6f2',
    drops: [
      { templateId: 'starlight_stone', chance: 0.24 },
      { templateId: 'safe_charm', chance: 0.04 },
      { templateId: 'scroll_60_atk', chance: 0.07 },
      { templateId: 'scroll_60_armor', chance: 0.07 },
      { templateId: 'ironbark_stick', chance: 0.045, luckBoost: 0.18 },
      { templateId: 'moonbeam_toy_wand', chance: 0.04, luckBoost: 0.18 },
      { templateId: 'oak_buckler', chance: 0.035, luckBoost: 0.15 },
      { templateId: 'warden_plate', chance: 0.032, luckBoost: 0.15 },
      { templateId: 'crown_of_embers', chance: 0.032, luckBoost: 0.15 },
      { templateId: 'crypt_gauntlets', chance: 0.03, luckBoost: 0.15 }
    ],
    zoneTags: ['sunken_catacombs', 'pq_crypt']
  },
  orc_marauder: {
    id: 'orc_marauder',
    name: 'Ashen Orc Marauder',
    level: 10,
    maxHp: 1450,
    attack: 105,
    defense: 28,
    attackRange: 1.8,
    attackCooldownMs: 1450,
    moveIntervalMs: 1360,
    aggroRange: 3.3,
    xpReward: 260,
    goldMin: 22,
    goldMax: 42,
    respawnMs: 24000,
    isBoss: false,
    sprite: 'orc_marauder',
    combatRole: 'Battleaxe Vanguard',
    meleeColor: '#f87171',
    drops: [
      { templateId: 'health_potion', chance: 0.2 },
      { templateId: 'starlight_stone', chance: 0.26 },
      { templateId: 'scroll_60_atk', chance: 0.08 },
      { templateId: 'iron_runeblade', chance: 0.04, luckBoost: 0.18 },
      { templateId: 'valen_greatsword', chance: 0.045, luckBoost: 0.18 },
      { templateId: 'aegis_kite', chance: 0.035, luckBoost: 0.16 },
      { templateId: 'warden_plate', chance: 0.04, luckBoost: 0.18 },
      { templateId: 'crypt_gauntlets', chance: 0.035, luckBoost: 0.18 }
    ],
    zoneTags: ['ruins', 'pq_sanctum']
  },
  dread_knight: {
    id: 'dread_knight',
    name: 'Crypt Dreadblade',
    level: 13,
    maxHp: 2050,
    attack: 142,
    defense: 36,
    attackRange: 1.85,
    attackCooldownMs: 1500,
    moveIntervalMs: 1420,
    aggroRange: 3.4,
    xpReward: 320,
    goldMin: 28,
    goldMax: 52,
    respawnMs: 26500,
    isBoss: false,
    sprite: 'dread_knight',
    combatRole: 'Cursed Greatsword Knight',
    meleeColor: '#c084fc',
    drops: [
      { templateId: 'starlight_stone', chance: 0.3 },
      { templateId: 'safe_charm', chance: 0.06 },
      { templateId: 'scroll_60_armor', chance: 0.08 },
      { templateId: 'moonlit_claymore', chance: 0.035, minRarity: 'uncommon', luckBoost: 0.22 },
      { templateId: 'warden_plate', chance: 0.048, minRarity: 'uncommon', luckBoost: 0.22 },
      { templateId: 'crown_of_embers', chance: 0.04, minRarity: 'uncommon', luckBoost: 0.22 }
    ],
    zoneTags: ['ashen_citadel', 'pq_sanctum']
  },
  bone_archer: {
    id: 'bone_archer',
    name: 'Bone Archer',
    level: 9,
    maxHp: 940,
    attack: 78,
    defense: 20,
    attackRange: 6.4,
    preferredRange: 5.5,
    rangedHoldChance: 0.75,
    attackCooldownMs: 1500,
    moveIntervalMs: 1500,
    aggroRange: 3.4,
    xpReward: 205,
    goldMin: 18,
    goldMax: 35,
    respawnMs: 23000,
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
      { templateId: 'mana_potion', chance: 0.18 },
      { templateId: 'starlight_stone', chance: 0.24 },
      { templateId: 'catacomb_slingshot', chance: 0.045, luckBoost: 0.18 },
      { templateId: 'moonbeam_toy_wand', chance: 0.04, luckBoost: 0.18 },
      { templateId: 'ashwood_bow', chance: 0.03, luckBoost: 0.15 },
      { templateId: 'apprentice_staff', chance: 0.03, luckBoost: 0.15 },
      { templateId: 'safe_charm', chance: 0.04 },
      { templateId: 'crown_of_embers', chance: 0.032, luckBoost: 0.15 }
    ],
    zoneTags: ['sunken_catacombs']
  },
  ember_imp: {
    id: 'ember_imp',
    name: 'Ember Imp',
    level: 12,
    maxHp: 1650,
    attack: 124,
    defense: 30,
    attackRange: 6.5,
    preferredRange: 5.6,
    rangedHoldChance: 0.65,
    attackCooldownMs: 1500,
    moveIntervalMs: 1360,
    aggroRange: 3.4,
    xpReward: 265,
    goldMin: 22,
    goldMax: 42,
    respawnMs: 24000,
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
      { templateId: 'mana_potion', chance: 0.2 },
      { templateId: 'starlight_stone', chance: 0.26 },
      { templateId: 'frostweave_spire', chance: 0.042, luckBoost: 0.18 },
      { templateId: 'windrunner_longbow', chance: 0.042, luckBoost: 0.18 },
      { templateId: 'valen_greatsword', chance: 0.042, luckBoost: 0.18 }
    ],
    zoneTags: ['ruins', 'pq_sanctum']
  },
  iron_golem: {
    id: 'iron_golem',
    name: 'Ashen Golem',
    level: 14,
    maxHp: 2400,
    attack: 160,
    defense: 44,
    attackRange: 1.85,
    attackCooldownMs: 1850,
    moveIntervalMs: 1800,
    aggroRange: 3.0,
    xpReward: 380,
    goldMin: 32,
    goldMax: 60,
    respawnMs: 29000,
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
      { templateId: 'starlight_stone', chance: 0.32 },
      { templateId: 'safe_charm', chance: 0.07 },
      { templateId: 'warden_plate', chance: 0.055, minRarity: 'uncommon', luckBoost: 0.25 },
      { templateId: 'moonlit_claymore', chance: 0.032, minRarity: 'uncommon', luckBoost: 0.25 },
      { templateId: 'eclipse_warbow', chance: 0.032, minRarity: 'uncommon', luckBoost: 0.25 },
      { templateId: 'archlich_scepter', chance: 0.032, minRarity: 'uncommon', luckBoost: 0.25 }
    ],
    zoneTags: ['ashen_citadel', 'pq_sanctum']
  },
  crypt_warden_boss: {
    id: 'crypt_warden_boss',
    name: "Lutik's Crypt Warden",
    level: 5,
    maxHp: 3200,
    attack: 62,
    defense: 22,
    attackRange: 6.5,
    attackCooldownMs: 1450,
    moveIntervalMs: 1520,
    aggroRange: 5.0,
    xpReward: 380,
    goldMin: 90,
    goldMax: 150,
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
      { templateId: 'starlight_stone', chance: 0.75 },
      { templateId: 'safe_charm', chance: 0.38 },
      { templateId: 'scroll_60_atk', chance: 0.3 },
      { templateId: 'scroll_30_dark', chance: 0.18 },
      { templateId: 'moonlit_claymore', chance: 0.16, minRarity: 'uncommon', luckBoost: 0.45 },
      { templateId: 'eclipse_warbow', chance: 0.16, minRarity: 'uncommon', luckBoost: 0.45 },
      { templateId: 'archlich_scepter', chance: 0.16, minRarity: 'uncommon', luckBoost: 0.45 },
      { templateId: 'warden_plate', chance: 0.18, minRarity: 'uncommon', luckBoost: 0.45 },
      { templateId: 'crypt_warden_cloak', chance: 0.16, minRarity: 'uncommon', luckBoost: 0.45 },
      { templateId: 'crypt_gauntlets', chance: 0.15, minRarity: 'uncommon', luckBoost: 0.45 }
    ],
    zoneTags: ['pq_crypt']
  },
  abyssal_archlich_boss: {
    id: 'abyssal_archlich_boss',
    name: 'Abyssal Archlich',
    level: 8,
    maxHp: 5600,
    attack: 95,
    defense: 30,
    attackRange: 7.5,
    attackCooldownMs: 1400,
    moveIntervalMs: 1480,
    aggroRange: 5.5,
    xpReward: 780,
    goldMin: 160,
    goldMax: 250,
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
      { templateId: 'starlight_stone', chance: 0.85 },
      { templateId: 'safe_charm', chance: 0.5 },
      { templateId: 'scroll_30_dark', chance: 0.28 },
      { templateId: 'scroll_10_legend', chance: 0.18 },
      { templateId: 'archlich_scepter', chance: 0.18, minRarity: 'rare', luckBoost: 0.65 },
      { templateId: 'moonlit_claymore', chance: 0.18, minRarity: 'rare', luckBoost: 0.65 },
      { templateId: 'eclipse_warbow', chance: 0.18, minRarity: 'rare', luckBoost: 0.65 },
      { templateId: 'crown_of_embers', chance: 0.2, minRarity: 'uncommon', luckBoost: 0.6 },
      { templateId: 'starlight_mantle', chance: 0.18, minRarity: 'rare', luckBoost: 0.6 },
      { templateId: 'astral_gloves', chance: 0.18, minRarity: 'rare', luckBoost: 0.6 },
      { templateId: 'starlight_pendant', chance: 0.18, minRarity: 'uncommon', luckBoost: 0.6 }
    ],
    zoneTags: ['pq_sanctum']
  },
  pharaoh_archon_boss: {
    id: 'pharaoh_archon_boss',
    name: 'Sun Pharaoh Archon',
    level: 18,
    maxHp: 14500,
    attack: 265,
    defense: 60,
    attackRange: 7.5,
    attackCooldownMs: 1380,
    moveIntervalMs: 1420,
    aggroRange: 5.8,
    xpReward: 1550,
    goldMin: 260,
    goldMax: 410,
    respawnMs: 0,
    isBoss: true,
    sprite: 'wb_dune_colossus',
    combatRole: 'PQ Boss • Solar Lances & Sandstorm Cataclysm',
    meleeColor: '#f59e0b',
    projectile: {
      style: 'orb',
      color: '#fbbf24',
      speed: 4.2,
      range: 9.0,
      radius: 0.4,
      count: 5,
      spreadDeg: 58,
      altRadialCount: 12
    },
    slam: {
      range: 7.2,
      radius: 2.35,
      windupMs: 1600,
      cooldownMs: 6200,
      damageMult: 1.6,
      label: 'Solar Cataclysm',
      color: '#f59e0b',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.9 },
      { templateId: 'safe_charm', chance: 0.55 },
      { templateId: 'scroll_30_dark', chance: 0.32 },
      { templateId: 'scroll_10_legend', chance: 0.2 },
      { templateId: 'scorpion_fang_blade', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'solaris_rod', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'dune_recurve', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'sunfire_amulet', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 }
    ],
    zoneTags: ['pq_desert_temple']
  },
  obsidian_overlord_boss: {
    id: 'obsidian_overlord_boss',
    name: 'Obsidian Overlord',
    level: 34,
    maxHp: 36000,
    attack: 680,
    defense: 118,
    attackRange: 8.0,
    attackCooldownMs: 1320,
    moveIntervalMs: 1360,
    aggroRange: 5.8,
    xpReward: 3400,
    goldMin: 520,
    goldMax: 780,
    respawnMs: 0,
    isBoss: true,
    sprite: 'caldera_infernal_behemoth',
    combatRole: 'Endgame PQ Boss • Magma Volley & Caldera Quake',
    meleeColor: '#ef4444',
    projectile: {
      style: 'fireball',
      color: '#f97316',
      speed: 4.5,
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
      cooldownMs: 5600,
      damageMult: 1.7,
      label: 'Caldera Cataclysm',
      color: '#ef4444',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.95 },
      { templateId: 'safe_charm', chance: 0.68 },
      { templateId: 'scroll_10_legend', chance: 0.35 },
      { templateId: 'caldera_sunblade', chance: 0.25, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'caldera_emberstaff', chance: 0.25, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'caldera_ashbow', chance: 0.25, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'caldera_obsidian_plate', chance: 0.22, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'caldera_magma_band', chance: 0.2, minRarity: 'epic', luckBoost: 0.75 }
    ],
    zoneTags: ['pq_obsidian_crucible']
  },
  treasure_goblin: {
    id: 'treasure_goblin',
    name: 'Gilded Treasure Goblin',
    level: 5,
    maxHp: 950,
    attack: 1,
    defense: 12,
    attackRange: 1.0,
    attackCooldownMs: 2500,
    moveIntervalMs: 680,
    walkSpeed: 2.55,
    aggroRange: 4.8,
    xpReward: 240,
    goldMin: 180,
    goldMax: 320,
    respawnMs: 0,
    isBoss: false,
    sprite: 'goblin',
    combatRole: 'Fleeing Loot Pinata',
    drops: [
      { templateId: 'starlight_stone', chance: 0.85 },
      { templateId: 'scroll_60_atk', chance: 0.45 },
      { templateId: 'scroll_30_dark', chance: 0.28 },
      { templateId: 'scroll_10_legend', chance: 0.15 },
      { templateId: 'signet_of_lutik', chance: 0.22, minRarity: 'rare', luckBoost: 0.65 },
      { templateId: 'starlight_mantle', chance: 0.18, minRarity: 'rare', luckBoost: 0.6 }
    ],
    zoneTags: ['rift']
  },

  // === Sunscorched Dunes (Lv.15–22) ===
  dune_scorpion: {
    id: 'dune_scorpion',
    name: 'Dune Scorpion',
    level: 15,
    maxHp: 2350,
    attack: 175,
    defense: 42,
    attackRange: 1.8,
    attackCooldownMs: 1320,
    moveIntervalMs: 1260,
    aggroRange: 3.3,
    xpReward: 520,
    goldMin: 36,
    goldMax: 66,
    respawnMs: 24_500,
    isBoss: false,
    sprite: 'scorpion',
    combatRole: 'Venomous Pincer Hunter',
    meleeColor: '#f59e0b',
    drops: [
      { templateId: 'starlight_stone', chance: 0.28 },
      { templateId: 'desert_saffron', chance: 0.24 },
      { templateId: 'rune_essence', chance: 0.22 },
      { templateId: 'scorpion_fang_blade', chance: 0.042, minRarity: 'uncommon', luckBoost: 0.2 },
      { templateId: 'dune_recurve', chance: 0.042, minRarity: 'uncommon', luckBoost: 0.2 },
      { templateId: 'sunfire_amulet', chance: 0.03, minRarity: 'uncommon', luckBoost: 0.2 }
    ],
    zoneTags: ['sunscorched_dunes']
  },
  desert_raider: {
    id: 'desert_raider',
    name: 'Sunblade Marauder',
    level: 17,
    maxHp: 2800,
    attack: 205,
    defense: 48,
    attackRange: 1.8,
    attackCooldownMs: 1280,
    moveIntervalMs: 1220,
    aggroRange: 3.4,
    xpReward: 610,
    goldMin: 42,
    goldMax: 76,
    respawnMs: 25_500,
    isBoss: false,
    sprite: 'desert_raider',
    combatRole: 'Scimitar Duelist',
    meleeColor: '#fbbf24',
    drops: [
      { templateId: 'health_potion', chance: 0.2 },
      { templateId: 'starlight_stone', chance: 0.3 },
      { templateId: 'desert_saffron', chance: 0.24 },
      { templateId: 'scroll_60_atk', chance: 0.09 },
      { templateId: 'scorpion_fang_blade', chance: 0.045, minRarity: 'uncommon', luckBoost: 0.22 },
      { templateId: 'dune_recurve', chance: 0.04, minRarity: 'uncommon', luckBoost: 0.22 },
      { templateId: 'sunfire_amulet', chance: 0.036, minRarity: 'uncommon', luckBoost: 0.22 }
    ],
    zoneTags: ['sunscorched_dunes']
  },
  sand_djinn: {
    id: 'sand_djinn',
    name: 'Sand Djinn',
    level: 18,
    maxHp: 2750,
    attack: 220,
    defense: 44,
    attackRange: 6.8,
    preferredRange: 5.8,
    rangedHoldChance: 0.7,
    attackCooldownMs: 1450,
    moveIntervalMs: 1380,
    aggroRange: 3.5,
    xpReward: 620,
    goldMin: 40,
    goldMax: 74,
    respawnMs: 25_500,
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
      { templateId: 'mana_potion', chance: 0.2 },
      { templateId: 'starlight_stone', chance: 0.3 },
      { templateId: 'rune_essence', chance: 0.28 },
      { templateId: 'scroll_60_atk', chance: 0.09 },
      { templateId: 'solaris_rod', chance: 0.045, minRarity: 'uncommon', luckBoost: 0.22 },
      { templateId: 'sunfire_amulet', chance: 0.042, minRarity: 'uncommon', luckBoost: 0.22 },
      { templateId: 'scorpion_fang_blade', chance: 0.032, minRarity: 'uncommon', luckBoost: 0.2 }
    ],
    zoneTags: ['sunscorched_dunes']
  },
  mirage_stalker: {
    id: 'mirage_stalker',
    name: 'Mirage Stalker',
    level: 20,
    maxHp: 3450,
    attack: 265,
    defense: 54,
    attackRange: 1.85,
    attackCooldownMs: 1450,
    moveIntervalMs: 1200,
    aggroRange: 3.5,
    xpReward: 740,
    goldMin: 48,
    goldMax: 88,
    respawnMs: 28_000,
    isBoss: false,
    sprite: 'stalker',
    combatRole: 'Desert Stalker',
    meleeColor: '#fcd34d',
    drops: [
      { templateId: 'starlight_stone', chance: 0.34 },
      { templateId: 'safe_charm', chance: 0.08 },
      { templateId: 'scroll_30_dark', chance: 0.07 },
      { templateId: 'scorpion_fang_blade', chance: 0.048, minRarity: 'rare', luckBoost: 0.25 },
      { templateId: 'solaris_rod', chance: 0.048, minRarity: 'rare', luckBoost: 0.25 },
      { templateId: 'dune_recurve', chance: 0.048, minRarity: 'rare', luckBoost: 0.25 },
      { templateId: 'sunfire_amulet', chance: 0.042, minRarity: 'rare', luckBoost: 0.25 }
    ],
    zoneTags: ['mirage_canyon']
  },

  // === Frostpeak Summit (Lv.22–30) ===
  frost_yeti: {
    id: 'frost_yeti',
    name: 'Frost Yeti',
    level: 22,
    maxHp: 4100,
    attack: 305,
    defense: 62,
    attackRange: 1.95,
    attackCooldownMs: 1700,
    moveIntervalMs: 1580,
    aggroRange: 3.3,
    xpReward: 920,
    goldMin: 56,
    goldMax: 98,
    respawnMs: 29_000,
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
      { templateId: 'starlight_stone', chance: 0.36 },
      { templateId: 'frostbloom', chance: 0.24 },
      { templateId: 'safe_charm', chance: 0.09 },
      { templateId: 'glacier_greatsword', chance: 0.04, minRarity: 'uncommon', luckBoost: 0.25 },
      { templateId: 'glacier_longstaff', chance: 0.04, minRarity: 'uncommon', luckBoost: 0.25 },
      { templateId: 'aurora_greatbow', chance: 0.04, minRarity: 'uncommon', luckBoost: 0.25 },
      { templateId: 'frostguard_boots', chance: 0.036, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'frostguard_helm', chance: 0.032, minRarity: 'rare', luckBoost: 0.3 }
    ],
    zoneTags: ['frostpeak_summit']
  },
  frost_berserker: {
    id: 'frost_berserker',
    name: 'Frostfang Berserker',
    level: 24,
    maxHp: 4600,
    attack: 345,
    defense: 68,
    attackRange: 1.9,
    attackCooldownMs: 1350,
    moveIntervalMs: 1280,
    aggroRange: 3.5,
    xpReward: 1060,
    goldMin: 64,
    goldMax: 112,
    respawnMs: 30_000,
    isBoss: false,
    sprite: 'frost_berserker',
    combatRole: 'Twin-Axe Ice Reaver',
    meleeColor: '#7dd3fc',
    drops: [
      { templateId: 'greater_health_potion', chance: 0.22 },
      { templateId: 'starlight_stone', chance: 0.38 },
      { templateId: 'frostbloom', chance: 0.24 },
      { templateId: 'safe_charm', chance: 0.1 },
      { templateId: 'glacier_greatsword', chance: 0.048, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'glacier_longstaff', chance: 0.048, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'aurora_greatbow', chance: 0.048, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'frostcrown_mantle', chance: 0.04, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'frostguard_gauntlets', chance: 0.04, minRarity: 'rare', luckBoost: 0.3 }
    ],
    zoneTags: ['frostpeak_summit']
  },
  glacier_wyrm: {
    id: 'glacier_wyrm',
    name: 'Glacier Wyrm',
    level: 25,
    maxHp: 4700,
    attack: 365,
    defense: 66,
    attackRange: 7.2,
    preferredRange: 6.2,
    rangedHoldChance: 0.7,
    attackCooldownMs: 1450,
    moveIntervalMs: 1420,
    aggroRange: 3.6,
    xpReward: 1100,
    goldMin: 62,
    goldMax: 110,
    respawnMs: 30_000,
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
      { templateId: 'starlight_stone', chance: 0.38 },
      { templateId: 'rune_essence', chance: 0.32 },
      { templateId: 'scroll_30_dark', chance: 0.09 },
      { templateId: 'glacier_longstaff', chance: 0.048, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'aurora_greatbow', chance: 0.048, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'frostcrown_mantle', chance: 0.036, minRarity: 'rare', luckBoost: 0.3 },
      { templateId: 'frostheart_amulet', chance: 0.036, minRarity: 'rare', luckBoost: 0.35 }
    ],
    zoneTags: ['frostpeak_summit']
  },
  rime_knight: {
    id: 'rime_knight',
    name: 'Rime Knight',
    level: 27,
    maxHp: 5500,
    attack: 410,
    defense: 78,
    attackRange: 2.0,
    attackCooldownMs: 1420,
    moveIntervalMs: 1280,
    aggroRange: 3.5,
    xpReward: 1280,
    goldMin: 76,
    goldMax: 132,
    respawnMs: 32_500,
    isBoss: false,
    sprite: 'rime_knight',
    combatRole: 'Frostplate Vanguard',
    meleeColor: '#38bdf8',
    drops: [
      { templateId: 'starlight_stone', chance: 0.42 },
      { templateId: 'safe_charm', chance: 0.12 },
      { templateId: 'scroll_10_legend', chance: 0.07 },
      { templateId: 'glacier_greatsword', chance: 0.055, minRarity: 'rare', luckBoost: 0.35 },
      { templateId: 'glacier_longstaff', chance: 0.055, minRarity: 'rare', luckBoost: 0.35 },
      { templateId: 'aurora_greatbow', chance: 0.055, minRarity: 'rare', luckBoost: 0.35 },
      { templateId: 'frostcrown_mantle', chance: 0.05, minRarity: 'rare', luckBoost: 0.35 },
      { templateId: 'glacial_aegis', chance: 0.045, minRarity: 'rare', luckBoost: 0.38 },
      { templateId: 'frostguard_boots', chance: 0.042, minRarity: 'rare', luckBoost: 0.35 }
    ],
    zoneTags: ['glacier_ridge']
  },

  // === Timed Overworld World Bosses ===
  wb_blightwood_elder: {
    id: 'wb_blightwood_elder',
    name: 'Elder Blightwood',
    level: 5,
    maxHp: 5800,
    attack: 58,
    defense: 20,
    attackRange: 6.5,
    attackCooldownMs: 1500,
    moveIntervalMs: 1620,
    aggroRange: 5.2,
    xpReward: 460,
    goldMin: 120,
    goldMax: 200,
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
      { templateId: 'starlight_stone', chance: 0.85 },
      { templateId: 'safe_charm', chance: 0.45 },
      { templateId: 'scroll_60_atk', chance: 0.32 },
      { templateId: 'valen_greatsword', chance: 0.18, minRarity: 'uncommon', luckBoost: 0.5 },
      { templateId: 'frostweave_spire', chance: 0.18, minRarity: 'uncommon', luckBoost: 0.5 },
      { templateId: 'windrunner_longbow', chance: 0.18, minRarity: 'uncommon', luckBoost: 0.5 },
      { templateId: 'signet_of_lutik', chance: 0.16, minRarity: 'rare', luckBoost: 0.55 }
    ],
    zoneTags: ['meadows', 'world_boss']
  },
  wb_ember_titan: {
    id: 'wb_ember_titan',
    name: 'Emberforged Titan',
    level: 8,
    maxHp: 10500,
    attack: 92,
    defense: 28,
    attackRange: 7.0,
    attackCooldownMs: 1450,
    moveIntervalMs: 1580,
    aggroRange: 5.5,
    xpReward: 740,
    goldMin: 180,
    goldMax: 280,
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
      { templateId: 'starlight_stone', chance: 0.9 },
      { templateId: 'safe_charm', chance: 0.52 },
      { templateId: 'scroll_30_dark', chance: 0.28 },
      { templateId: 'moonlit_claymore', chance: 0.2, minRarity: 'rare', luckBoost: 0.6 },
      { templateId: 'archlich_scepter', chance: 0.2, minRarity: 'rare', luckBoost: 0.6 },
      { templateId: 'eclipse_warbow', chance: 0.2, minRarity: 'rare', luckBoost: 0.6 },
      { templateId: 'warden_plate', chance: 0.2, minRarity: 'rare', luckBoost: 0.6 },
      { templateId: 'vanguard_gauntlets', chance: 0.18, minRarity: 'rare', luckBoost: 0.55 },
      { templateId: 'vanguard_cloak', chance: 0.18, minRarity: 'rare', luckBoost: 0.55 }
    ],
    zoneTags: ['ruins', 'world_boss']
  },
  wb_dune_colossus: {
    id: 'wb_dune_colossus',
    name: 'Colossus of the Dunes',
    level: 18,
    maxHp: 21500,
    attack: 260,
    defense: 58,
    attackRange: 7.5,
    attackCooldownMs: 1400,
    moveIntervalMs: 1500,
    aggroRange: 5.8,
    xpReward: 1450,
    goldMin: 240,
    goldMax: 370,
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
      { templateId: 'starlight_stone', chance: 0.9 },
      { templateId: 'safe_charm', chance: 0.55 },
      { templateId: 'scroll_10_legend', chance: 0.22 },
      { templateId: 'scorpion_fang_blade', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'sunfire_amulet', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'dune_sunhelm', chance: 0.22, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'dune_strider_boots', chance: 0.2, minRarity: 'rare', luckBoost: 0.7 },
      { templateId: 'sunforged_bulwark', chance: 0.18, minRarity: 'rare', luckBoost: 0.65 },
      { templateId: 'runic_grimoire', chance: 0.18, minRarity: 'rare', luckBoost: 0.65 },
      { templateId: 'gale_quiver', chance: 0.18, minRarity: 'rare', luckBoost: 0.65 }
    ],
    zoneTags: ['sunscorched_dunes', 'world_boss']
  },
  wb_glacier_leviathan: {
    id: 'wb_glacier_leviathan',
    name: 'Glacier Leviathan',
    level: 28,
    maxHp: 32000,
    attack: 480,
    defense: 90,
    attackRange: 8.0,
    attackCooldownMs: 1380,
    moveIntervalMs: 1460,
    aggroRange: 6.0,
    xpReward: 2200,
    goldMin: 320,
    goldMax: 490,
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
      { templateId: 'starlight_stone', chance: 0.95 },
      { templateId: 'safe_charm', chance: 0.65 },
      { templateId: 'scroll_10_legend', chance: 0.28 },
      { templateId: 'glacier_longstaff', chance: 0.22, minRarity: 'rare', luckBoost: 0.75 },
      { templateId: 'aurora_greatbow', chance: 0.22, minRarity: 'rare', luckBoost: 0.75 },
      { templateId: 'frostcrown_mantle', chance: 0.22, minRarity: 'rare', luckBoost: 0.75 },
      { templateId: 'frostguard_helm', chance: 0.22, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'glacial_aegis', chance: 0.2, minRarity: 'epic', luckBoost: 0.75 },
      { templateId: 'frostheart_amulet', chance: 0.2, minRarity: 'epic', luckBoost: 0.75 }
    ],
    zoneTags: ['frostpeak_summit', 'world_boss']
  },
  // ==================== OBSIDIAN CALDERA (2nd Job Endgame Lv.30–40) ====================
  caldera_magma_hound: {
    id: 'caldera_magma_hound',
    name: 'Magma Hound',
    level: 31,
    maxHp: 6400,
    attack: 510,
    defense: 86,
    attackRange: 1.55,
    attackCooldownMs: 1220,
    moveIntervalMs: 780,
    aggroRange: 3.4,
    xpReward: 1450,
    goldMin: 68,
    goldMax: 112,
    respawnMs: 28_000,
    isBoss: false,
    sprite: 'caldera_magma_hound',
    combatRole: 'Melee • Blazing Fang Stalker',
    meleeColor: '#fb923c',
    drops: [
      { templateId: 'supreme_health_potion', chance: 0.14 },
      { templateId: 'starlight_stone', chance: 0.14 },
      { templateId: 'caldera_ashbow', chance: 0.032, minRarity: 'rare', luckBoost: 0.35 },
      { templateId: 'caldera_obsidian_plate', chance: 0.026, minRarity: 'rare', luckBoost: 0.35 },
      { templateId: 'caldera_magma_greaves', chance: 0.028, minRarity: 'rare', luckBoost: 0.38 }
    ],
    zoneTags: ['obsidian_caldera']
  },
  caldera_ash_sentinel: {
    id: 'caldera_ash_sentinel',
    name: 'Ash Sentinel',
    level: 33,
    maxHp: 7200,
    attack: 565,
    defense: 98,
    attackRange: 1.65,
    attackCooldownMs: 1320,
    moveIntervalMs: 840,
    aggroRange: 3.4,
    xpReward: 1680,
    goldMin: 82,
    goldMax: 130,
    respawnMs: 30_000,
    isBoss: false,
    sprite: 'caldera_ash_sentinel',
    combatRole: 'Melee • Obsidian Greatsword Cleave',
    meleeColor: '#ef4444',
    drops: [
      { templateId: 'starlight_stone', chance: 0.18 },
      { templateId: 'scroll_60_atk', chance: 0.06 },
      { templateId: 'caldera_sunblade', chance: 0.036, minRarity: 'rare', luckBoost: 0.4 },
      { templateId: 'caldera_obsidian_plate', chance: 0.03, minRarity: 'rare', luckBoost: 0.4 },
      { templateId: 'caldera_obsidian_helm', chance: 0.028, minRarity: 'rare', luckBoost: 0.4 },
      { templateId: 'caldera_cinder_gauntlets', chance: 0.028, minRarity: 'rare', luckBoost: 0.4 }
    ],
    zoneTags: ['obsidian_caldera']
  },
  caldera_pyro_acolyte: {
    id: 'caldera_pyro_acolyte',
    name: 'Pyro Acolyte',
    level: 35,
    maxHp: 6900,
    attack: 610,
    defense: 90,
    attackRange: 6.2,
    preferredRange: 4.5,
    rangedHoldChance: 0.78,
    attackCooldownMs: 1550,
    moveIntervalMs: 1050,
    aggroRange: 3.5,
    xpReward: 1920,
    goldMin: 90,
    goldMax: 145,
    respawnMs: 30_000,
    isBoss: false,
    sprite: 'caldera_pyro_acolyte',
    combatRole: 'Ranged • Cinder Volley Caster',
    meleeColor: '#f97316',
    projectile: {
      style: 'fireball',
      color: '#fb923c',
      speed: 4.5,
      range: 7.4,
      radius: 0.34,
      count: 3,
      spreadDeg: 28
    },
    drops: [
      { templateId: 'supreme_mana_potion', chance: 0.16 },
      { templateId: 'starlight_stone', chance: 0.18 },
      { templateId: 'caldera_emberstaff', chance: 0.038, minRarity: 'rare', luckBoost: 0.42 },
      { templateId: 'caldera_ash_mantle', chance: 0.028, minRarity: 'epic', luckBoost: 0.45 },
      { templateId: 'caldera_magma_band', chance: 0.018, minRarity: 'epic', luckBoost: 0.5 }
    ],
    zoneTags: ['obsidian_caldera']
  },
  caldera_infernal_behemoth: {
    id: 'caldera_infernal_behemoth',
    name: 'Infernal Behemoth',
    level: 38,
    maxHp: 16500,
    attack: 720,
    defense: 118,
    attackRange: 1.9,
    attackCooldownMs: 1580,
    moveIntervalMs: 980,
    aggroRange: 3.6,
    xpReward: 2450,
    goldMin: 135,
    goldMax: 215,
    respawnMs: 42_000,
    isBoss: true,
    sprite: 'caldera_infernal_behemoth',
    combatRole: 'Boss • Molten Quake & Basalt Smash',
    meleeColor: '#dc2626',
    slam: {
      range: 3.8,
      radius: 2.35,
      windupMs: 1450,
      cooldownMs: 5800,
      damageMult: 1.55,
      label: 'Magma Eruption',
      color: '#ef4444',
      anchorOnSelf: true
    },
    drops: [
      { templateId: 'starlight_stone', chance: 0.45 },
      { templateId: 'safe_charm', chance: 0.18 },
      { templateId: 'scroll_10_legend', chance: 0.09 },
      { templateId: 'caldera_sunblade', chance: 0.075, minRarity: 'epic', luckBoost: 0.55 },
      { templateId: 'caldera_emberstaff', chance: 0.075, minRarity: 'epic', luckBoost: 0.55 },
      { templateId: 'caldera_ashbow', chance: 0.075, minRarity: 'epic', luckBoost: 0.55 },
      { templateId: 'caldera_bulwark', chance: 0.06, minRarity: 'epic', luckBoost: 0.6 },
      { templateId: 'caldera_heart_amulet', chance: 0.055, minRarity: 'epic', luckBoost: 0.6 },
      { templateId: 'caldera_magma_band', chance: 0.055, minRarity: 'epic', luckBoost: 0.65 }
    ],
    zoneTags: ['caldera_core']
  },
  wb_caldera_wyrm: {
    id: 'wb_caldera_wyrm',
    name: 'Ignis, Caldera Sovereign',
    level: 38,
    maxHp: 52000,
    attack: 780,
    defense: 132,
    attackRange: 8.5,
    attackCooldownMs: 1320,
    moveIntervalMs: 1420,
    aggroRange: 5.8,
    xpReward: 2250,
    goldMin: 480,
    goldMax: 720,
    respawnMs: 0,
    isBoss: true,
    sprite: 'wb_caldera_wyrm',
    combatRole: 'World Boss • Molten Breath Fan & Caldera Cataclysm',
    meleeColor: '#ef4444',
    projectile: {
      style: 'fireball',
      color: '#f97316',
      speed: 4.5,
      range: 9.8,
      radius: 0.44,
      count: 6,
      spreadDeg: 68,
      altRadialCount: 16
    },
    slam: {
      range: 7.8,
      radius: 2.75,
      windupMs: 1500,
      cooldownMs: 5400,
      damageMult: 1.7,
      label: 'Caldera Cataclysm',
      color: '#ef4444',
      anchorOnSelf: false
    },
    drops: [
      { templateId: 'starlight_stone', chance: 1.0 },
      { templateId: 'safe_charm', chance: 0.75 },
      { templateId: 'scroll_10_legend', chance: 0.35 },
      { templateId: 'caldera_sunblade', chance: 0.25, minRarity: 'epic', luckBoost: 0.8 },
      { templateId: 'caldera_emberstaff', chance: 0.25, minRarity: 'epic', luckBoost: 0.8 },
      { templateId: 'caldera_ashbow', chance: 0.25, minRarity: 'epic', luckBoost: 0.8 },
      { templateId: 'caldera_obsidian_helm', chance: 0.22, minRarity: 'epic', luckBoost: 0.8 },
      { templateId: 'caldera_bulwark', chance: 0.22, minRarity: 'epic', luckBoost: 0.85 },
      { templateId: 'caldera_heart_amulet', chance: 0.22, minRarity: 'epic', luckBoost: 0.85 },
      { templateId: 'caldera_magma_band', chance: 0.22, minRarity: 'mythic', luckBoost: 0.9 }
    ],
    zoneTags: ['obsidian_caldera', 'world_boss']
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

