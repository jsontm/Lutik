import type { ItemInstance, PlayerState, Rarity, ToolKind } from './types.js';
import { ITEM_TEMPLATES } from './items.js';

export interface FishCatchDef {
  templateId: string;
  reqLevel: number;
  xp: number;
  weight: number;
  difficulty: number; // 0.25 (easy) .. 0.90 (challenging)
  rarity: Rarity;
}

export interface FishingSpotTierDef {
  tierId: string;
  name: string;
  reqLevel: number;
  catches: FishCatchDef[];
}

export interface WoodcuttingTreeTierDef {
  tierId: string;
  name: string;
  logTemplateId: string;
  reqLevel: number;
  xp: number;
  maxHp: number; // chops needed
  respawnMs: number;
  baseChopMs: number;
}

export interface CookingRecipeDef {
  id: string;
  outputTemplateId: string;
  reqLevel: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

export const FISHING_SPOT_TIERS: Record<string, FishingSpotTierDef> = {
  shallow_fish: {
    tierId: 'shallow_fish',
    name: 'Shallow Pool',
    reqLevel: 1,
    catches: [
      { templateId: 'raw_perch', reqLevel: 1, xp: 22, weight: 68, difficulty: 0.28, rarity: 'common' },
      { templateId: 'raw_trout', reqLevel: 2, xp: 34, weight: 32, difficulty: 0.40, rarity: 'common' }
    ]
  },
  cove_fish: {
    tierId: 'cove_fish',
    name: 'Lilypad Cove',
    reqLevel: 3,
    catches: [
      { templateId: 'raw_trout', reqLevel: 2, xp: 34, weight: 34, difficulty: 0.40, rarity: 'common' },
      { templateId: 'raw_bass', reqLevel: 3, xp: 52, weight: 42, difficulty: 0.52, rarity: 'uncommon' },
      { templateId: 'raw_golden_carp', reqLevel: 4, xp: 74, weight: 24, difficulty: 0.64, rarity: 'uncommon' }
    ]
  },
  deep_fish: {
    tierId: 'deep_fish',
    name: 'Deep Pier Dropoff',
    reqLevel: 5,
    catches: [
      { templateId: 'raw_golden_carp', reqLevel: 4, xp: 74, weight: 30, difficulty: 0.64, rarity: 'uncommon' },
      { templateId: 'raw_moonfin', reqLevel: 5, xp: 98, weight: 46, difficulty: 0.76, rarity: 'rare' },
      { templateId: 'raw_starlight_salmon', reqLevel: 7, xp: 140, weight: 24, difficulty: 0.88, rarity: 'epic' }
    ]
  }
};

export const WOODCUTTING_TREE_TIERS: Record<string, WoodcuttingTreeTierDef> = {
  oak_tree: {
    tierId: 'oak_tree',
    name: 'Oak Tree',
    logTemplateId: 'oak_log',
    reqLevel: 1,
    xp: 24,
    maxHp: 3,
    respawnMs: 16_000,
    baseChopMs: 950
  },
  birch_tree: {
    tierId: 'birch_tree',
    name: 'Silver Birch',
    logTemplateId: 'birch_log',
    reqLevel: 3,
    xp: 46,
    maxHp: 4,
    respawnMs: 20_000,
    baseChopMs: 1050
  },
  willow_tree: {
    tierId: 'willow_tree',
    name: 'Weeping Willow',
    logTemplateId: 'willow_log',
    reqLevel: 5,
    xp: 74,
    maxHp: 4,
    respawnMs: 24_000,
    baseChopMs: 1120
  },
  elderwood_tree: {
    tierId: 'elderwood_tree',
    name: 'Ancient Elderwood',
    logTemplateId: 'elderwood_log',
    reqLevel: 7,
    xp: 118,
    maxHp: 5,
    respawnMs: 28_000,
    baseChopMs: 1200
  }
};

export const COOKING_RECIPES: CookingRecipeDef[] = [
  {
    id: 'cook_grilled_perch',
    outputTemplateId: 'grilled_perch',
    reqLevel: 1,
    xp: 26,
    ingredients: [
      { templateId: 'raw_perch', quantity: 1 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Heals 95 HP (stronger than Crimson Potion).'
  },
  {
    id: 'cook_seared_trout',
    outputTemplateId: 'seared_trout',
    reqLevel: 2,
    xp: 42,
    ingredients: [
      { templateId: 'raw_trout', quantity: 1 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Restores 125 HP & 45 MP.'
  },
  {
    id: 'cook_smoked_bass',
    outputTemplateId: 'smoked_bass',
    reqLevel: 3,
    xp: 64,
    ingredients: [
      { templateId: 'raw_bass', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Heals 145 HP + Ironbark (+14 DEF for 60s).'
  },
  {
    id: 'cook_golden_carp_feast',
    outputTemplateId: 'golden_carp_feast',
    reqLevel: 4,
    xp: 90,
    ingredients: [
      { templateId: 'raw_golden_carp', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Heals 185 HP + Hearty Vigor (+10 ATK/MAG & +10 HP/2s Regen for 60s).'
  },
  {
    id: 'cook_moonfin_fillet',
    outputTemplateId: 'moonfin_fillet',
    reqLevel: 5,
    xp: 120,
    ingredients: [
      { templateId: 'raw_moonfin', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 160 HP & 60 MP + Keen Instinct (+14% Crit & +14 ATK/MAG for 60s).'
  },
  {
    id: 'cook_starlight_salmon_stew',
    outputTemplateId: 'starlight_salmon_stew',
    reqLevel: 7,
    xp: 170,
    ingredients: [
      { templateId: 'raw_starlight_salmon', quantity: 1 },
      { templateId: 'elderwood_log', quantity: 1 }
    ],
    summary: 'Restores 230 HP & 140 MP + Starlight Rush (+18% Move Speed, +18 ATK/MAG, +10 DEF for 75s).'
  }
];

export const SKILLING_VENDOR_STOCK: Array<{ templateId: string; price: number }> = [
  { templateId: 'wooden_fishing_pole', price: 30 },
  { templateId: 'riverwood_rod', price: 180 },
  { templateId: 'starlight_rod', price: 450 },
  { templateId: 'iron_hatchet', price: 30 },
  { templateId: 'steel_woodaxe', price: 180 },
  { templateId: 'runic_lumberaxe', price: 450 },
  { templateId: 'angler_cape', price: 170 },
  { templateId: 'woodsman_grips', price: 160 },
  { templateId: 'harvesters_charm', price: 185 }
];

export function getBestToolInInventory(
  inventory: readonly ItemInstance[],
  toolKind: ToolKind,
  skillLevel: number
): { item: ItemInstance; tier: number } | null {
  let best: { item: ItemInstance; tier: number } | null = null;
  for (const item of inventory) {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl || tpl.toolKind !== toolKind) continue;
    const req = tpl.reqSkillLevel ?? 1;
    if (skillLevel < req) continue;
    const tier = tpl.toolTier ?? 1;
    if (!best || tier > best.tier) {
      best = { item, tier };
    }
  }
  return best;
}

export function rollFishForSpot(
  spotTierId: string,
  fishingLevel: number,
  poleTier: number,
  rng: () => number = Math.random
): FishCatchDef {
  const spot = FISHING_SPOT_TIERS[spotTierId] ?? FISHING_SPOT_TIERS.shallow_fish;
  const eligible = spot.catches.filter((c) => fishingLevel >= c.reqLevel);
  const pool = eligible.length > 0 ? eligible : [spot.catches[0]];

  // Higher fishing pole tier and fishing level boost rarer fish weights
  const luckBonus = (poleTier - 1) * 0.25 + Math.max(0, fishingLevel - spot.reqLevel) * 0.05;
  const weighted = pool.map((c, idx) => ({
    catchDef: c,
    weight: idx === 0 ? c.weight : c.weight * (1 + luckBonus * (idx + 0.5))
  }));
  const total = weighted.reduce((sum, w) => sum + w.weight, 0);
  let roll = rng() * total;
  for (const entry of weighted) {
    roll -= entry.weight;
    if (roll <= 0) return entry.catchDef;
  }
  return weighted[weighted.length - 1].catchDef;
}

export function getQuickConsumableSlots(player: Pick<PlayerState, 'quickConsumables'>): [string, string] {
  const raw = player.quickConsumables;
  const q = raw?.[0] && ITEM_TEMPLATES[raw[0]]?.kind === 'consumable' ? raw[0] : 'health_potion';
  const e = raw?.[1] && ITEM_TEMPLATES[raw[1]]?.kind === 'consumable' ? raw[1] : 'mana_potion';
  return [q, e];
}

export function getConsumableQuantity(player: Pick<PlayerState, 'inventory'>, templateId: string): number {
  let total = 0;
  for (const item of player.inventory) {
    if (item.templateId === templateId) {
      total += item.quantity;
    }
  }
  return total;
}
