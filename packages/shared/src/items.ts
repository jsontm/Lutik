import type { ItemInstance, ItemTemplate, Rarity, StatBlock } from './types.js';

export interface RarityMeta {
  id: Rarity;
  label: string;
  color: string;
  weight: number; // relative drop weight out of 100
  statMultiplier: number;
  bonusAffixCount: number;
}

export const RARITY_TABLE: Record<Rarity, RarityMeta> = {
  common: {
    id: 'common',
    label: 'Common',
    color: '#d8d2c5',
    weight: 56,
    statMultiplier: 1.0,
    bonusAffixCount: 0
  },
  uncommon: {
    id: 'uncommon',
    label: 'Uncommon',
    color: '#5ed17e',
    weight: 26,
    statMultiplier: 1.2,
    bonusAffixCount: 1
  },
  rare: {
    id: 'rare',
    label: 'Rare',
    color: '#52a7f2',
    weight: 12,
    statMultiplier: 1.45,
    bonusAffixCount: 2
  },
  epic: {
    id: 'epic',
    label: 'Epic',
    color: '#e67e22',
    weight: 4.8,
    statMultiplier: 1.75,
    bonusAffixCount: 3
  },
  mythic: {
    id: 'mythic',
    label: 'Mythic',
    color: '#ffd54f',
    weight: 1.2,
    statMultiplier: 2.2,
    bonusAffixCount: 4
  }
};

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'mythic'];

export interface UpgradeTier {
  targetLevel: number; // 1..10
  successRate: number; // 0..1
  goldCost: number;
  stoneCost: number;
  downgradeOnFail: boolean;
}

export const MAX_UPGRADE_LEVEL = 10;

export const UPGRADE_TIERS: UpgradeTier[] = [
  { targetLevel: 1, successRate: 1.0, goldCost: 30, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 2, successRate: 1.0, goldCost: 55, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 3, successRate: 0.95, goldCost: 90, stoneCost: 1, downgradeOnFail: false },
  { targetLevel: 4, successRate: 0.85, goldCost: 140, stoneCost: 2, downgradeOnFail: false },
  { targetLevel: 5, successRate: 0.72, goldCost: 210, stoneCost: 2, downgradeOnFail: true },
  { targetLevel: 6, successRate: 0.58, goldCost: 310, stoneCost: 3, downgradeOnFail: true },
  { targetLevel: 7, successRate: 0.45, goldCost: 450, stoneCost: 3, downgradeOnFail: true },
  { targetLevel: 8, successRate: 0.32, goldCost: 650, stoneCost: 4, downgradeOnFail: true },
  { targetLevel: 9, successRate: 0.22, goldCost: 920, stoneCost: 5, downgradeOnFail: true },
  { targetLevel: 10, successRate: 0.14, goldCost: 1300, stoneCost: 6, downgradeOnFail: true }
];

export function getUpgradeTier(currentLevel: number): UpgradeTier | null {
  if (currentLevel < 0 || currentLevel >= MAX_UPGRADE_LEVEL) return null;
  return UPGRADE_TIERS[currentLevel] ?? null;
}

export const ITEM_TEMPLATES: Record<string, ItemTemplate> = {
  // Consumables & Upgrade Materials
  health_potion: {
    id: 'health_potion',
    name: 'Crimson Potion',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'hp_pot',
    description: 'Restores 70 HP instantly.',
    sellValue: 12,
    stackable: true,
    healHp: 70
  },
  mana_potion: {
    id: 'mana_potion',
    name: 'Sapphire Potion',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'mp_pot',
    description: 'Restores 60 MP instantly.',
    sellValue: 12,
    stackable: true,
    healMp: 60
  },
  starlight_stone: {
    id: 'starlight_stone',
    name: 'Starlight Stone',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'stone',
    description: 'Forging catalyst used at the Blacksmith to upgrade gear from +0 to +10.',
    sellValue: 25,
    stackable: true
  },
  safe_charm: {
    id: 'safe_charm',
    name: 'Warding Charm',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'charm',
    description: 'Protects an item from downgrading if a +5 to +10 upgrade attempt fails.',
    sellValue: 90,
    stackable: true
  },
  ap_reset_scroll: {
    id: 'ap_reset_scroll',
    name: 'AP Reset Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_ap',
    description: 'Resets STR, DEX, INT, and VIT to base 4 and refunds all spent Ability Points (AP).',
    sellValue: 60,
    stackable: true,
    defaultRarity: 'rare'
  },
  sp_reset_scroll: {
    id: 'sp_reset_scroll',
    name: 'SP Reset Scroll',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'scroll_sp',
    description: 'Clears all Skill Tree ranks & Mutator Runes and refunds every spent Skill Point (SP).',
    sellValue: 60,
    stackable: true,
    defaultRarity: 'rare'
  },

  // Knight Weapons & Shields
  iron_runeblade: {
    id: 'iron_runeblade',
    name: 'Iron Runeblade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 1,
    baseStats: { attack: 10, maxHp: 12 },
    icon: 'sword',
    description: 'Balanced knight blade etched with starter runes.',
    sellValue: 30
  },
  valen_greatsword: {
    id: 'valen_greatsword',
    name: 'Valenhold Longsword',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 3,
    baseStats: { attack: 18, defense: 3, maxHp: 22 },
    icon: 'sword',
    description: 'Forged in Valenhold steel for seasoned knights.',
    sellValue: 80
  },
  moonlit_claymore: {
    id: 'moonlit_claymore',
    name: 'Moonlit Sovereign Blade',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'knight',
    minLevel: 5,
    reqStats: { str: 14 },
    baseStats: { attack: 28, defense: 6, maxHp: 38, critChance: 4 },
    icon: 'sword',
    description: 'Relic blade dropped from the Moonlit Crypt.',
    sellValue: 175
  },
  oak_buckler: {
    id: 'oak_buckler',
    name: 'Oak Buckler',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    minLevel: 1,
    baseStats: { defense: 7, maxHp: 15 },
    icon: 'shield',
    description: 'Sturdy wooden shield banded with bronze.',
    sellValue: 25
  },
  aegis_kite: {
    id: 'aegis_kite',
    name: 'Aegis Kite Shield',
    kind: 'equipment',
    slot: 'offhand',
    classRestriction: 'knight',
    minLevel: 4,
    baseStats: { defense: 16, maxHp: 40 },
    icon: 'shield',
    description: 'Heavy mystic shield built to tank dungeon bosses.',
    sellValue: 130
  },

  // Wizard Staves
  apprentice_staff: {
    id: 'apprentice_staff',
    name: 'Apprentice Staff',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 1,
    baseStats: { magic: 11, maxMp: 18 },
    icon: 'staff',
    description: 'Ash staff tipped with a glowing quartz prism.',
    sellValue: 30
  },
  frostweave_spire: {
    id: 'frostweave_spire',
    name: 'Frostweave Spire',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 3,
    baseStats: { magic: 20, maxMp: 35, critChance: 3 },
    icon: 'staff',
    description: 'Amplifies elemental spells with crystalline resonance.',
    sellValue: 85
  },
  archlich_scepter: {
    id: 'archlich_scepter',
    name: 'Astral Archlich Scepter',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'wizard',
    minLevel: 5,
    reqStats: { int: 14 },
    baseStats: { magic: 32, maxMp: 60, critChance: 6 },
    icon: 'staff',
    description: 'Pulses with ancient power from the Sunken Sanctum.',
    sellValue: 190
  },

  // Ranger Bows
  ashwood_bow: {
    id: 'ashwood_bow',
    name: 'Ashwood Shortbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 1,
    baseStats: { attack: 10, critChance: 4 },
    icon: 'bow',
    description: 'Nimble recurve bow favored by meadow scouts.',
    sellValue: 30
  },
  windrunner_longbow: {
    id: 'windrunner_longbow',
    name: 'Windrunner Longbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 3,
    baseStats: { attack: 18, critChance: 8, speed: 6 },
    icon: 'bow',
    description: 'Silently looses arrows across the ruins.',
    sellValue: 85
  },
  eclipse_warbow: {
    id: 'eclipse_warbow',
    name: 'Eclipse Warbow',
    kind: 'equipment',
    slot: 'weapon',
    classRestriction: 'ranger',
    minLevel: 5,
    reqStats: { dex: 14 },
    baseStats: { attack: 29, critChance: 12, speed: 10 },
    icon: 'bow',
    description: 'Masterwork bow forged from crypt-heart yew.',
    sellValue: 185
  },

  // Armor, Helms, Boots, Rings (Shared or Class-tuned)
  squire_hauberk: {
    id: 'squire_hauberk',
    name: 'Squire Hauberk',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    baseStats: { defense: 8, maxHp: 20 },
    icon: 'armor',
    description: 'Chainmail tunic offering dependable protection.',
    sellValue: 32
  },
  initiate_robe: {
    id: 'initiate_robe',
    name: 'Initiate Robe',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    baseStats: { defense: 4, magic: 4, maxMp: 24 },
    icon: 'armor',
    description: 'Woven mantle threaded with silver mana-silk.',
    sellValue: 32
  },
  scout_jerkin: {
    id: 'scout_jerkin',
    name: 'Scout Jerkin',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 1,
    baseStats: { defense: 6, attack: 3, critChance: 2 },
    icon: 'armor',
    description: 'Supple leather armor built for agility.',
    sellValue: 32
  },
  warden_plate: {
    id: 'warden_plate',
    name: 'Crypt Warden Cuirass',
    kind: 'equipment',
    slot: 'armor',
    minLevel: 4,
    baseStats: { defense: 16, maxHp: 55, magic: 6, attack: 5 },
    icon: 'armor',
    description: 'Enchanted chestguard claimed from dungeon guardians.',
    sellValue: 150
  },
  iron_coif: {
    id: 'iron_coif',
    name: 'Traveler Helm',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 1,
    baseStats: { defense: 5, maxHp: 14 },
    icon: 'helm',
    description: 'Riveted helm guarding against ambushes.',
    sellValue: 40
  },
  crown_of_embers: {
    id: 'crown_of_embers',
    name: 'Ashen Circlet',
    kind: 'equipment',
    slot: 'helm',
    minLevel: 4,
    baseStats: { defense: 9, magic: 8, attack: 7, maxHp: 28 },
    icon: 'helm',
    description: 'Warm bronze circlet radiating subtle battle focus.',
    sellValue: 135
  },
  strider_boots: {
    id: 'strider_boots',
    name: 'Strider Boots',
    kind: 'equipment',
    slot: 'boots',
    minLevel: 1,
    baseStats: { defense: 4, speed: 5, maxHp: 12 },
    icon: 'boots',
    description: 'Lightweight boots suited for long dungeon delves.',
    sellValue: 42
  },
  signet_of_lutik: {
    id: 'signet_of_lutik',
    name: 'Lutik Signet Ring',
    kind: 'equipment',
    slot: 'ring',
    minLevel: 2,
    baseStats: { attack: 5, magic: 5, defense: 4, critChance: 4 },
    icon: 'ring',
    description: 'Heirloom band prized by adventurers across the realm.',
    sellValue: 110
  },

  // Gathering Tools (Fishing Poles & Woodcutting Axes)
  wooden_fishing_pole: {
    id: 'wooden_fishing_pole',
    name: 'Ash Fishing Pole',
    kind: 'tool',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Supple ash rod for casting into lakes and ponds. Works straight from your Bag.',
    sellValue: 15,
    toolKind: 'fishing_pole',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  riverwood_rod: {
    id: 'riverwood_rod',
    name: 'Riverwood Pole',
    kind: 'tool',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Tier 2 Fishing Pole (Req Fishing Lv.3). Wider catch bar & higher chance for rare fish.',
    sellValue: 90,
    toolKind: 'fishing_pole',
    toolTier: 2,
    reqSkillLevel: 3,
    defaultRarity: 'uncommon'
  },
  starlight_rod: {
    id: 'starlight_rod',
    name: 'Starlight Angler Rod',
    kind: 'tool',
    minLevel: 1,
    baseStats: {},
    icon: 'fishing_pole',
    description: 'Tier 3 Master Pole (Req Fishing Lv.6). Huge catch bar & strong rare fish luck.',
    sellValue: 225,
    toolKind: 'fishing_pole',
    toolTier: 3,
    reqSkillLevel: 6,
    defaultRarity: 'rare'
  },
  iron_hatchet: {
    id: 'iron_hatchet',
    name: 'Iron Hatchet',
    kind: 'tool',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Sturdy felling hatchet for chopping timber in Whisperwood Grove. Works from your Bag.',
    sellValue: 15,
    toolKind: 'axe',
    toolTier: 1,
    reqSkillLevel: 1,
    defaultRarity: 'common'
  },
  steel_woodaxe: {
    id: 'steel_woodaxe',
    name: 'Valenhold Woodaxe',
    kind: 'tool',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Tier 2 Woodcutting Axe (Req Woodcutting Lv.3). Faster chops & bonus log yield.',
    sellValue: 90,
    toolKind: 'axe',
    toolTier: 2,
    reqSkillLevel: 3,
    defaultRarity: 'uncommon'
  },
  runic_lumberaxe: {
    id: 'runic_lumberaxe',
    name: 'Runic Elderaxe',
    kind: 'tool',
    minLevel: 1,
    baseStats: {},
    icon: 'axe',
    description: 'Tier 3 Master Axe (Req Woodcutting Lv.6). Blazing chop speed & high double-log chance.',
    sellValue: 225,
    toolKind: 'axe',
    toolTier: 3,
    reqSkillLevel: 6,
    defaultRarity: 'rare'
  },

  // Raw Fish
  raw_perch: {
    id: 'raw_perch',
    name: 'Raw Silver Perch',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Fresh lake perch. Cook at a campfire with an Oak Log to make Grilled Silver Perch.',
    sellValue: 10,
    stackable: true,
    defaultRarity: 'common'
  },
  raw_trout: {
    id: 'raw_trout',
    name: 'Raw Brook Trout',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Speckled stream trout. Cook over a campfire for restorative Seared Brook Trout.',
    sellValue: 16,
    stackable: true,
    defaultRarity: 'common'
  },
  raw_bass: {
    id: 'raw_bass',
    name: 'Raw River Bass',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Hearty emerald bass. Smoke with Birch Logs for Hearth-Smoked Bass (+DEF buff).',
    sellValue: 24,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  raw_golden_carp: {
    id: 'raw_golden_carp',
    name: 'Raw Golden Carp',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Shimmering golden carp prized by chefs for regenerating Golden Carp Feasts.',
    sellValue: 38,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  raw_moonfin: {
    id: 'raw_moonfin',
    name: 'Raw Moonfin Pike',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Rare lunar-scaled pike. Cook with Willow Logs for a crit-boosting Hunter Fillet.',
    sellValue: 55,
    stackable: true,
    defaultRarity: 'rare'
  },
  raw_starlight_salmon: {
    id: 'raw_starlight_salmon',
    name: 'Raw Starlight Salmon',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'fish',
    description: 'Legendary glowing salmon from Mirrorlake depths. Simmer with Elderwood for Starlight Stew.',
    sellValue: 85,
    stackable: true,
    defaultRarity: 'epic'
  },

  // Timber Logs
  oak_log: {
    id: 'oak_log',
    name: 'Oak Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Warm-burning oak firewood used for campfire cooking.',
    sellValue: 8,
    stackable: true,
    defaultRarity: 'common'
  },
  birch_log: {
    id: 'birch_log',
    name: 'Silver Birch Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Aromatic pale birch timber ideal for smoking hearty river fish.',
    sellValue: 16,
    stackable: true,
    defaultRarity: 'common'
  },
  willow_log: {
    id: 'willow_log',
    name: 'Willow Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Fragrant riverside willow wood that infuses gourmet fillets with keen focus.',
    sellValue: 28,
    stackable: true,
    defaultRarity: 'uncommon'
  },
  elderwood_log: {
    id: 'elderwood_log',
    name: 'Elderwood Log',
    kind: 'material',
    minLevel: 1,
    baseStats: {},
    icon: 'log',
    description: 'Ancient ember-hearted timber used to brew legendary Starlight Salmon Stew.',
    sellValue: 52,
    stackable: true,
    defaultRarity: 'rare'
  },

  // Cooked Foods (Bindable to Q / E Quick Consumable Slots & Action Bars!)
  grilled_perch: {
    id: 'grilled_perch',
    name: 'Grilled Silver Perch',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 95 HP instantly (stronger than a Crimson Potion).',
    sellValue: 22,
    stackable: true,
    healHp: 95,
    defaultRarity: 'common'
  },
  seared_trout: {
    id: 'seared_trout',
    name: 'Seared Brook Trout',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 125 HP & 45 MP instantly.',
    sellValue: 34,
    stackable: true,
    healHp: 125,
    healMp: 45,
    defaultRarity: 'common'
  },
  smoked_bass: {
    id: 'smoked_bass',
    name: 'Hearth-Smoked Bass',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 145 HP & grants Ironbark (+14 Defense for 60s).',
    sellValue: 52,
    stackable: true,
    healHp: 145,
    foodBuff: {
      id: 'food_buff',
      name: 'Ironbark',
      durationMs: 60_000,
      defenseBonus: 14
    },
    defaultRarity: 'uncommon'
  },
  golden_carp_feast: {
    id: 'golden_carp_feast',
    name: 'Golden Carp Feast',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 185 HP & grants Hearty Vigor (+10 ATK/MAG & +10 HP/2s Regen for 60s).',
    sellValue: 78,
    stackable: true,
    healHp: 185,
    foodBuff: {
      id: 'food_buff',
      name: 'Hearty Vigor',
      durationMs: 60_000,
      attackBonus: 10,
      magicBonus: 10,
      hpRegenPerTick: 10
    },
    defaultRarity: 'uncommon'
  },
  moonfin_fillet: {
    id: 'moonfin_fillet',
    name: 'Moonfin Hunter Fillet',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 160 HP & 60 MP + Keen Instinct (+14% Crit & +14 ATK/MAG for 60s).',
    sellValue: 110,
    stackable: true,
    healHp: 160,
    healMp: 60,
    foodBuff: {
      id: 'food_buff',
      name: 'Keen Instinct',
      durationMs: 60_000,
      attackBonus: 14,
      magicBonus: 14,
      critBonus: 14
    },
    defaultRarity: 'rare'
  },
  starlight_salmon_stew: {
    id: 'starlight_salmon_stew',
    name: 'Starlight Salmon Stew',
    kind: 'consumable',
    minLevel: 1,
    baseStats: {},
    icon: 'food',
    description: 'Restores 230 HP & 140 MP + Starlight Rush (+18% Move Speed, +18 ATK/MAG, +10 DEF for 75s).',
    sellValue: 175,
    stackable: true,
    healHp: 230,
    healMp: 140,
    foodBuff: {
      id: 'food_buff',
      name: 'Starlight Rush',
      durationMs: 75_000,
      attackBonus: 18,
      magicBonus: 18,
      defenseBonus: 10,
      moveSpeedBonus: 0.18
    },
    defaultRarity: 'epic'
  }
};

export const MERCHANT_STOCK: Array<{ templateId: string; price: number }> = [
  { templateId: 'health_potion', price: 25 },
  { templateId: 'mana_potion', price: 25 },
  { templateId: 'wooden_fishing_pole', price: 30 },
  { templateId: 'iron_hatchet', price: 30 },
  { templateId: 'starlight_stone', price: 75 },
  { templateId: 'safe_charm', price: 260 },
  { templateId: 'ap_reset_scroll', price: 120 },
  { templateId: 'sp_reset_scroll', price: 120 },
  { templateId: 'iron_coif', price: 95 },
  { templateId: 'strider_boots', price: 100 }
];

export function rollRarity(rng: () => number = Math.random, minRarity: Rarity = 'common', luckBoost = 0): Rarity {
  const minIdx = RARITY_ORDER.indexOf(minRarity);
  const candidates = RARITY_ORDER.slice(minIdx).map((r, idx) => {
    const meta = RARITY_TABLE[r];
    // Luck boost (e.g. from bosses/PQ) shifts higher rarities upward
    const adjustedWeight = idx === 0 ? Math.max(5, meta.weight * (1 - luckBoost * 0.4)) : meta.weight * (1 + luckBoost * (idx + 0.5));
    return { rarity: r, weight: adjustedWeight };
  });

  const total = candidates.reduce((sum, c) => sum + c.weight, 0);
  let roll = rng() * total;
  for (const c of candidates) {
    roll -= c.weight;
    if (roll <= 0) return c.rarity;
  }
  return candidates[candidates.length - 1].rarity;
}

const AFFIX_POOL: Array<keyof StatBlock> = ['attack', 'defense', 'magic', 'maxHp', 'maxMp', 'critChance', 'speed'];

export function createItemInstance(
  templateId: string,
  options: {
    id: string;
    rarity?: Rarity;
    quantity?: number;
    upgradeLevel?: number;
    rng?: () => number;
  }
): ItemInstance {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl) {
    throw new Error(`Unknown item template: ${templateId}`);
  }

  const rng = options.rng ?? Math.random;
  const rarity: Rarity =
    tpl.kind === 'equipment'
      ? (options.rarity ?? 'common')
      : (options.rarity ??
        tpl.defaultRarity ??
        (templateId === 'safe_charm' ? 'rare' : templateId === 'starlight_stone' ? 'uncommon' : 'common'));
  const meta = RARITY_TABLE[rarity];

  const scaledBase: StatBlock = {};
  if (tpl.kind === 'equipment') {
    for (const [k, v] of Object.entries(tpl.baseStats)) {
      if (typeof v === 'number') {
        const key = k as keyof StatBlock;
        scaledBase[key] = Math.max(1, Math.round(v * meta.statMultiplier));
      }
    }
  }

  const bonusStats: StatBlock = {};
  if (tpl.kind === 'equipment' && meta.bonusAffixCount > 0) {
    for (let i = 0; i < meta.bonusAffixCount; i++) {
      const stat = AFFIX_POOL[Math.floor(rng() * AFFIX_POOL.length)];
      const magnitude =
        stat === 'maxHp' || stat === 'maxMp'
          ? Math.round((8 + tpl.minLevel * 4) * (0.7 + rng() * 0.7))
          : stat === 'critChance' || stat === 'speed'
            ? Math.max(1, Math.round(1 + rng() * 3))
            : Math.max(1, Math.round((2 + tpl.minLevel * 1.4) * (0.7 + rng() * 0.7)));
      bonusStats[stat] = (bonusStats[stat] ?? 0) + magnitude;
    }
  }

  return {
    id: options.id,
    templateId: tpl.id,
    name: tpl.name,
    kind: tpl.kind,
    slot: tpl.slot,
    classRestriction: tpl.classRestriction,
    minLevel: tpl.minLevel,
    reqStats: tpl.reqStats ? { ...tpl.reqStats } : undefined,
    rarity,
    upgradeLevel: options.upgradeLevel ?? 0,
    baseStats: scaledBase,
    bonusStats,
    quantity: options.quantity ?? 1,
    icon: tpl.icon,
    description: tpl.description,
    sellValue: Math.round(tpl.sellValue * (tpl.kind === 'equipment' ? meta.statMultiplier : 1))
  };
}

/**
 * Computes effective stats for an item taking its enhancement level (+0..+10) into account.
 * Each enhancement level grants +12% to base stats and +1 flat bonus to primary stats.
 */
export function getEffectiveItemStats(item: ItemInstance): StatBlock {
  const result: StatBlock = {};
  const mult = 1 + item.upgradeLevel * 0.14;
  for (const [k, v] of Object.entries(item.baseStats)) {
    if (typeof v === 'number') {
      const key = k as keyof StatBlock;
      const flat = key === 'critChance' || key === 'speed' ? Math.floor(item.upgradeLevel / 3) : item.upgradeLevel;
      result[key] = Math.round(v * mult) + flat;
    }
  }
  for (const [k, v] of Object.entries(item.bonusStats)) {
    if (typeof v === 'number') {
      const key = k as keyof StatBlock;
      result[key] = (result[key] ?? 0) + v;
    }
  }
  return result;
}
