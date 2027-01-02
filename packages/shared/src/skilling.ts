import type {
  FishingToolStyle,
  ItemInstance,
  PlayerSkills,
  PlayerState,
  Rarity,
  ResourcePouchKind,
  ResourcePouchState,
  SkillingMasteryBand,
  ToolBeltMap,
  ToolBeltSlot,
  ToolKind
} from './types.js';
import { ITEM_TEMPLATES } from './items.js';

export interface FishCatchDef {
  templateId: string;
  reqLevel: number;
  xp: number;
  weight: number;
  difficulty: number; // 0.25 (easy) .. 0.90 (challenging)
  rarity: Rarity;
  /** Fishing tool styles that excel at catching this fish (grants wider zone & catch affinity). */
  preferredTools?: FishingToolStyle[];
}

export interface FishingSpotTierDef {
  tierId: string;
  name: string;
  reqLevel: number;
  /** Specific fishing tool style required to fish this spot (Net, Rod, Fly Rod, Spear, or Harpoon). */
  requiredToolStyle: FishingToolStyle;
  /** Exactly 1 Main Fish (index 0) + 1 Rare Bonus Fish (index 1). */
  catches: FishCatchDef[];
}

export interface WoodcuttingTreeTierDef {
  tierId: string;
  name: string;
  logTemplateId: string;
  reqLevel: number;
  xp: number;
  maxHp: number; // default standing log reserve
  minLogs: number; // minimum logs per tree before felling
  maxLogs: number; // maximum logs per tree before felling
  respawnMs: number;
  baseChopMs: number;
}

export type CookingStationTier = 1 | 2 | 3 | 4;

export interface CookingStationTierMeta {
  tier: CookingStationTier;
  name: string;
  shortName: string;
  color: string;
  locationHint: string;
  description: string;
}

export const COOKING_STATION_TIERS: Record<CookingStationTier, CookingStationTierMeta> = {
  1: {
    tier: 1,
    name: 'Campfire Pit',
    shortName: 'Tier 1 Campfire',
    color: '#fb923c',
    locationHint: 'any Campfire or higher-tier Kitchen',
    description: 'Simple open-fire camp cooking for Tier 1 dishes.'
  },
  2: {
    tier: 2,
    name: 'Brick Hearth Kitchen',
    shortName: 'Tier 2 Hearth',
    color: '#f59e0b',
    locationHint: 'Mirrorlake, Whisperwood, or Valenhold Plaza Brick Kitchen (Tier 2+)',
    description: 'Brick-terrace prep counter & hearth oven for Tier 1–2 dishes.'
  },
  3: {
    tier: 3,
    name: 'Indoor Grand Tavern Kitchen',
    shortName: 'Tier 3 Tavern Kitchen',
    color: '#38bdf8',
    locationHint: "Valenhold Adventurers' Hall Indoor Kitchen (Tier 3+)",
    description: 'Walk-around indoor tavern kitchen with prep island, hearth & spice range for Tier 1–3 dishes.'
  },
  4: {
    tier: 4,
    name: 'Master Culinary Kitchen',
    shortName: 'Tier 4 Master Kitchen',
    color: '#c084fc',
    locationHint: 'Starlight Cove Master Kitchen or Guild Hall Master Kitchen (Tier 4)',
    description: 'Grand master culinary hall unlocking all Tier 1–4 feasts & stews.'
  }
};

export function getCookingStationTier(nodeId?: string | null, tierId?: string | null): CookingStationTier {
  if (tierId === 'kitchen_t4' || nodeId === 'campfire_starlight_cove' || (nodeId && nodeId.endsWith('_hearth'))) {
    return 4;
  }
  if (
    tierId === 'kitchen_t3' ||
    nodeId === 'kitchen_valenhold_tavern' ||
    nodeId === 'kitchen_vanguard_mess' ||
    nodeId === 'kitchen_oasis_spice_hall'
  ) {
    return 3;
  }
  if (tierId === 'campfire_t1' || nodeId === 'tutorial_campfire_1' || nodeId === 'campfire_goblin_outpost') {
    return 1;
  }
  return 2;
}

export function isIndoorCookingStation(nodeId?: string | null, tierId?: string | null): boolean {
  return (
    tierId === 'kitchen_t3' ||
    nodeId === 'kitchen_valenhold_tavern' ||
    nodeId === 'kitchen_vanguard_mess' ||
    nodeId === 'kitchen_oasis_spice_hall' ||
    Boolean(nodeId && nodeId.endsWith('_hearth'))
  );
}

export function isGrandKitchenNode(nodeId?: string | null): boolean {
  if (!nodeId) return false;
  return (
    nodeId === 'campfire_valenhold' ||
    nodeId === 'campfire_whisperwood' ||
    nodeId === 'campfire_mirrorlake' ||
    nodeId === 'campfire_starlight_cove' ||
    nodeId === 'kitchen_valenhold_tavern' ||
    nodeId === 'kitchen_vanguard_mess' ||
    nodeId === 'kitchen_oasis_spice_hall' ||
    nodeId.endsWith('_hearth')
  );
}

export interface CookingRecipeDef {
  id: string;
  outputTemplateId: string;
  reqLevel: number;
  /** Minimum Cooking Station Tier required (higher-tier stations can always cook lower-tier dishes!). */
  reqStationTier: CookingStationTier;
  /** Base spectacle duration in ms — scales creatively with dish complexity & stat buffs! */
  cookDurationMs: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

export const FISHING_SPOT_MOVE_MIN_MS = 55_000;
export const FISHING_SPOT_MOVE_SPREAD_MS = 45_000;
export const FISHING_SPOT_MIN_CATCHES = 4;
export const FISHING_SPOT_EXTRA_CATCHES = 4;
export const FISHING_SPOT_ROAM_RADIUS = 7;

export function rollFishingSpotMoveDelayMs(rng: () => number = Math.random): number {
  return FISHING_SPOT_MOVE_MIN_MS + Math.floor(rng() * FISHING_SPOT_MOVE_SPREAD_MS);
}

export function rollFishingSpotCatchBudget(rng: () => number = Math.random): number {
  return FISHING_SPOT_MIN_CATCHES + Math.floor(rng() * FISHING_SPOT_EXTRA_CATCHES);
}

export const FISHING_SPOT_TIERS: Record<string, FishingSpotTierDef> = {
  shallow_fish: {
    tierId: 'shallow_fish',
    name: 'Rod Pool',
    reqLevel: 1,
    requiredToolStyle: 'rod',
    catches: [
      {
        templateId: 'raw_perch',
        reqLevel: 1,
        xp: 24,
        weight: 74,
        difficulty: 0.28,
        rarity: 'common',
        preferredTools: ['rod']
      },
      {
        templateId: 'raw_trout',
        reqLevel: 6,
        xp: 42,
        weight: 26,
        difficulty: 0.4,
        rarity: 'common',
        preferredTools: ['rod']
      }
    ]
  },
  net_fish: {
    tierId: 'net_fish',
    name: 'Net Shoal',
    reqLevel: 1,
    requiredToolStyle: 'net',
    catches: [
      {
        templateId: 'raw_perch',
        reqLevel: 1,
        xp: 26,
        weight: 74,
        difficulty: 0.28,
        rarity: 'common',
        preferredTools: ['net']
      },
      {
        templateId: 'raw_trout',
        reqLevel: 6,
        xp: 44,
        weight: 26,
        difficulty: 0.38,
        rarity: 'common',
        preferredTools: ['net']
      }
    ]
  },
  fly_fish: {
    tierId: 'fly_fish',
    name: 'Fly Eddy',
    reqLevel: 10,
    requiredToolStyle: 'fly_rod',
    catches: [
      {
        templateId: 'raw_trout',
        reqLevel: 10,
        xp: 54,
        weight: 72,
        difficulty: 0.44,
        rarity: 'common',
        preferredTools: ['fly_rod']
      },
      {
        templateId: 'raw_golden_carp',
        reqLevel: 18,
        xp: 102,
        weight: 28,
        difficulty: 0.64,
        rarity: 'uncommon',
        preferredTools: ['fly_rod']
      }
    ]
  },
  cove_fish: {
    tierId: 'cove_fish',
    name: 'Lilypad Cove',
    reqLevel: 15,
    requiredToolStyle: 'rod',
    catches: [
      {
        templateId: 'raw_bass',
        reqLevel: 15,
        xp: 78,
        weight: 72,
        difficulty: 0.52,
        rarity: 'uncommon',
        preferredTools: ['rod']
      },
      {
        templateId: 'raw_golden_carp',
        reqLevel: 18,
        xp: 104,
        weight: 28,
        difficulty: 0.64,
        rarity: 'uncommon',
        preferredTools: ['rod']
      }
    ]
  },
  spear_fish: {
    tierId: 'spear_fish',
    name: 'Spear Dropoff',
    reqLevel: 28,
    requiredToolStyle: 'spear',
    catches: [
      {
        templateId: 'raw_bass',
        reqLevel: 28,
        xp: 118,
        weight: 66,
        difficulty: 0.56,
        rarity: 'uncommon',
        preferredTools: ['spear']
      },
      {
        templateId: 'raw_moonfin',
        reqLevel: 36,
        xp: 175,
        weight: 34,
        difficulty: 0.76,
        rarity: 'rare',
        preferredTools: ['spear']
      }
    ]
  },
  deep_fish: {
    tierId: 'deep_fish',
    name: 'Harpoon Deep',
    reqLevel: 45,
    requiredToolStyle: 'harpoon',
    catches: [
      {
        templateId: 'raw_moonfin',
        reqLevel: 45,
        xp: 195,
        weight: 70,
        difficulty: 0.76,
        rarity: 'rare',
        preferredTools: ['harpoon']
      },
      {
        templateId: 'raw_starlight_salmon',
        reqLevel: 60,
        xp: 280,
        weight: 30,
        difficulty: 0.88,
        rarity: 'epic',
        preferredTools: ['harpoon']
      }
    ]
  },
  oasis_fish: {
    tierId: 'oasis_fish',
    name: 'Mirage Fly Oasis',
    reqLevel: 65,
    requiredToolStyle: 'fly_rod',
    catches: [
      {
        templateId: 'raw_oasis_koi',
        reqLevel: 65,
        xp: 265,
        weight: 74,
        difficulty: 0.78,
        rarity: 'rare',
        preferredTools: ['fly_rod']
      },
      {
        templateId: 'raw_starlight_salmon',
        reqLevel: 75,
        xp: 335,
        weight: 26,
        difficulty: 0.88,
        rarity: 'epic',
        preferredTools: ['fly_rod']
      }
    ]
  },
  caldera_fish: {
    tierId: 'caldera_fish',
    name: 'Caldera Harpoon Vent',
    reqLevel: 120,
    requiredToolStyle: 'harpoon',
    catches: [
      {
        templateId: 'raw_cinderfish',
        reqLevel: 120,
        xp: 485,
        weight: 74,
        difficulty: 0.92,
        rarity: 'epic',
        preferredTools: ['harpoon']
      },
      {
        templateId: 'raw_starlight_salmon',
        reqLevel: 105,
        xp: 355,
        weight: 26,
        difficulty: 0.86,
        rarity: 'epic',
        preferredTools: ['harpoon']
      }
    ]
  }
};

export const WOODCUTTING_TREE_TIERS: Record<string, WoodcuttingTreeTierDef> = {
  oak_tree: {
    tierId: 'oak_tree',
    name: 'Oak Tree',
    logTemplateId: 'oak_log',
    reqLevel: 1,
    xp: 26,
    maxHp: 1,
    minLogs: 1,
    maxLogs: 1,
    respawnMs: 16_000,
    baseChopMs: 920
  },
  pine_tree: {
    tierId: 'pine_tree',
    name: 'Heartland Pine',
    logTemplateId: 'pine_log',
    reqLevel: 6,
    xp: 38,
    maxHp: 2,
    minLogs: 1,
    maxLogs: 2,
    respawnMs: 18_000,
    baseChopMs: 935
  },
  birch_tree: {
    tierId: 'birch_tree',
    name: 'Silver Birch',
    logTemplateId: 'birch_log',
    reqLevel: 12,
    xp: 58,
    maxHp: 2,
    minLogs: 2,
    maxLogs: 3,
    respawnMs: 22_000,
    baseChopMs: 950
  },
  willow_tree: {
    tierId: 'willow_tree',
    name: 'Weeping Willow',
    logTemplateId: 'willow_log',
    reqLevel: 25,
    xp: 104,
    maxHp: 4,
    minLogs: 3,
    maxLogs: 5,
    respawnMs: 26_000,
    baseChopMs: 980
  },
  elderwood_tree: {
    tierId: 'elderwood_tree',
    name: 'Ancient Elderwood',
    logTemplateId: 'elderwood_log',
    reqLevel: 55,
    xp: 195,
    maxHp: 6,
    minLogs: 5,
    maxLogs: 7,
    respawnMs: 30_000,
    baseChopMs: 1020
  },
  ashen_tree: {
    tierId: 'ashen_tree',
    name: 'Ashen Ironwood',
    logTemplateId: 'ashen_log',
    reqLevel: 105,
    xp: 360,
    maxHp: 8,
    minLogs: 7,
    maxLogs: 10,
    respawnMs: 32_000,
    baseChopMs: 1060
  }
};

const RAW_COOKING_RECIPES: CookingRecipeDef[] = [
  {
    id: 'cook_grilled_perch',
    outputTemplateId: 'grilled_perch',
    reqLevel: 1,
    reqStationTier: 1,
    cookDurationMs: 6400,
    xp: 28,
    ingredients: [
      { templateId: 'raw_perch', quantity: 1 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Heals 95 HP (stronger than Crimson Potion).'
  },
  {
    id: 'cook_golden_flatbread',
    outputTemplateId: 'golden_wheat_flatbread',
    reqLevel: 2,
    reqStationTier: 1,
    cookDurationMs: 6200,
    xp: 34,
    ingredients: [
      { templateId: 'golden_wheat', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Heals 85 HP + Homestead Harvest (+8% Gather Speed for 8 min).'
  },
  {
    id: 'cook_angler_herb_skewer',
    outputTemplateId: 'angler_herb_skewer',
    reqLevel: 5,
    reqStationTier: 1,
    cookDurationMs: 6800,
    xp: 52,
    ingredients: [
      { templateId: 'raw_perch', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: "Restores 115 HP + Gatherer's Focus (+12% Gather Speed, +12% Double Harvest, +10% XP for 10 min)."
  },
  {
    id: 'cook_pine_smoked_perch',
    outputTemplateId: 'pine_smoked_perch',
    reqLevel: 6,
    reqStationTier: 1,
    cookDurationMs: 6800,
    xp: 58,
    ingredients: [
      { templateId: 'raw_perch', quantity: 1 },
      { templateId: 'pine_log', quantity: 1 }
    ],
    summary: 'Restores 110 HP + Pine-Smoke Vigor (+6 ATK/MAG & +4% Crit for 8 min).'
  },
  {
    id: 'cook_sunberry_galette',
    outputTemplateId: 'sunberry_hearth_galette',
    reqLevel: 7,
    reqStationTier: 2,
    cookDurationMs: 7000,
    xp: 66,
    ingredients: [
      { templateId: 'golden_wheat', quantity: 1 },
      { templateId: 'sunberry_cluster', quantity: 1 },
      { templateId: 'pine_log', quantity: 1 }
    ],
    summary: 'Heals 115 HP + Orchard Stride (+12% Move Speed & +10% XP for 8 min).'
  },
  {
    id: 'cook_seared_trout',
    outputTemplateId: 'seared_trout',
    reqLevel: 8,
    reqStationTier: 1,
    cookDurationMs: 6800,
    xp: 58,
    ingredients: [
      { templateId: 'raw_trout', quantity: 1 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Restores 125 HP & 45 MP.'
  },
  {
    id: 'cook_boar_roast',
    outputTemplateId: 'boar_roast_platter',
    reqLevel: 4,
    reqStationTier: 2,
    cookDurationMs: 7400,
    xp: 84,
    ingredients: [
      { templateId: 'wild_boar_haunch', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: "Restores 155 HP + Boar's Might (+10 ATK/MAG, +8 DEF, +8 HP/2s Regen for 10 min)."
  },
  {
    id: 'cook_honey_milk_custard',
    outputTemplateId: 'sweet_milk_berry_custard',
    reqLevel: 10,
    reqStationTier: 2,
    cookDurationMs: 7400,
    xp: 82,
    ingredients: [
      { templateId: 'fresh_milk', quantity: 1 },
      { templateId: 'ranch_egg', quantity: 1 },
      { templateId: 'sunberry_cluster', quantity: 1 },
      { templateId: 'pine_log', quantity: 1 }
    ],
    summary: 'Restores 120 HP & 75 MP + Creamery Focus (+10 MAG & +12 MP/2s Regen for 10 min).'
  },
  {
    id: 'cook_heartland_egg_skillet',
    outputTemplateId: 'hunters_boar_egg_skillet',
    reqLevel: 11,
    reqStationTier: 2,
    cookDurationMs: 7600,
    xp: 88,
    ingredients: [
      { templateId: 'wild_boar_haunch', quantity: 1 },
      { templateId: 'ranch_egg', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'pine_log', quantity: 1 }
    ],
    summary: 'Restores 165 HP + Iron Skillet Grit (+12 ATK, +10 DEF & +10 HP/2s Regen for 10 min).'
  },
  {
    id: 'cook_trout_pie',
    outputTemplateId: 'mirrorlake_trout_pie',
    reqLevel: 13,
    reqStationTier: 2,
    cookDurationMs: 7800,
    xp: 98,
    ingredients: [
      { templateId: 'raw_trout', quantity: 1 },
      { templateId: 'golden_wheat', quantity: 1 },
      { templateId: 'fresh_milk', quantity: 1 },
      { templateId: 'pine_log', quantity: 1 }
    ],
    summary: "Heals 155 HP + Barnaby's Catch (+14% Gather Speed & +14% Double Harvest for 10 min)."
  },
  {
    id: 'cook_briar_spiced_stew',
    outputTemplateId: 'shepherds_moonpetal_stew',
    reqLevel: 15,
    reqStationTier: 3,
    cookDurationMs: 9200,
    xp: 114,
    ingredients: [
      { templateId: 'savory_ranch_provisions', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Restores 185 HP + Tavern Resolve (+12% XP & +10 DEF for 12 min).'
  },
  {
    id: 'cook_smoked_bass',
    outputTemplateId: 'smoked_bass',
    reqLevel: 16,
    reqStationTier: 2,
    cookDurationMs: 7800,
    xp: 98,
    ingredients: [
      { templateId: 'raw_bass', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Heals 145 HP + Ironbark (+14 DEF for 60s).'
  },
  {
    id: 'cook_valenhold_banquet_loaf',
    outputTemplateId: 'valenhold_anchor_loaf',
    reqLevel: 18,
    reqStationTier: 3,
    cookDurationMs: 9600,
    xp: 145,
    ingredients: [
      { templateId: 'golden_wheat', quantity: 2 },
      { templateId: 'fresh_milk', quantity: 1 },
      { templateId: 'wild_boar_haunch', quantity: 1 },
      { templateId: 'sunberry_cluster', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Heals 225 HP & 70 MP + First Guild Feast (+14 ATK/MAG, +12 DEF, +6% Crit & +10 HP/2s Regen for 15 min).'
  },
  {
    id: 'cook_golden_carp_feast',
    outputTemplateId: 'golden_carp_feast',
    reqLevel: 20,
    reqStationTier: 2,
    cookDurationMs: 8400,
    xp: 125,
    ingredients: [
      { templateId: 'raw_golden_carp', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Heals 185 HP + Hearty Vigor (+10 ATK/MAG & +10 HP/2s Regen for 60s).'
  },
  {
    id: 'cook_ironfang_timber_skillet',
    outputTemplateId: 'ironfang_timber_skillet',
    reqLevel: 22,
    reqStationTier: 2,
    cookDurationMs: 8400,
    xp: 140,
    ingredients: [
      { templateId: 'savory_ranch_provisions', quantity: 1 },
      { templateId: 'wild_boar_haunch', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Heals 180 HP + Bastion Ration (+12 ATK, +12 DEF, +10 HP/2s Regen for 10 min).'
  },
  {
    id: 'cook_woodsmans_chowder',
    outputTemplateId: 'woodsmans_fish_chowder',
    reqLevel: 24,
    reqStationTier: 2,
    cookDurationMs: 9200,
    xp: 150,
    ingredients: [
      { templateId: 'raw_trout', quantity: 1 },
      { templateId: 'slime_gel_vial', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: "Restores 165 HP & 70 MP + Trailblazer's Stride (+15% Move Speed, +18% Gather Speed, +15% Double Harvest, +15% XP for 10 min)."
  },
  {
    id: 'cook_bastion_honey_flatbread',
    outputTemplateId: 'bastion_honey_flatbread',
    reqLevel: 26,
    reqStationTier: 2,
    cookDurationMs: 8800,
    xp: 168,
    ingredients: [
      { templateId: 'golden_wheat', quantity: 2 },
      { templateId: 'golden_honeycomb', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 165 HP & 75 MP + Honeyed Stride (+14% Move Speed, +16% Gather Speed, +12% XP for 10 min).'
  },
  {
    id: 'cook_heartland_banquet',
    outputTemplateId: 'heartland_banquet',
    reqLevel: 30,
    reqStationTier: 3,
    cookDurationMs: 10800,
    xp: 195,
    ingredients: [
      { templateId: 'raw_golden_carp', quantity: 1 },
      { templateId: 'wild_boar_haunch', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Restores 215 HP & 95 MP + Heartland Feast (+15 ATK/MAG, +12 DEF, +10% Crit, +12 HP/2s, +15% XP for 10 min).'
  },
  {
    id: 'cook_catacomb_herb_broth',
    outputTemplateId: 'catacomb_herb_broth',
    reqLevel: 34,
    reqStationTier: 3,
    cookDurationMs: 9200,
    xp: 210,
    ingredients: [
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 215 HP & 95 MP + Crypt Ward (+18 MAG, +16 DEF, +16 MP/2s Regen for 12 min).'
  },
  {
    id: 'cook_frontier_garrison_roast',
    outputTemplateId: 'frontier_garrison_roast',
    reqLevel: 36,
    reqStationTier: 3,
    cookDurationMs: 9800,
    xp: 235,
    ingredients: [
      { templateId: 'savory_ranch_provisions', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 },
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 255 HP & 80 MP + Garrison Valor (+18 ATK/MAG, +16 DEF, +8% Crit & +14 HP/2s Regen for 14 min).'
  },
  {
    id: 'cook_moonfin_fillet',
    outputTemplateId: 'moonfin_fillet',
    reqLevel: 38,
    reqStationTier: 3,
    cookDurationMs: 8800,
    xp: 225,
    ingredients: [
      { templateId: 'raw_moonfin', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 160 HP & 60 MP + Keen Instinct (+14% Crit & +14 ATK/MAG for 60s).'
  },
  // Era 3 Ashen Borderlands Raid Cooking Recipes (Lv.44, 50, 56)
  {
    id: 'cook_ashwatch_war_stew',
    outputTemplateId: 'ashwatch_war_stew',
    reqLevel: 44,
    reqStationTier: 3,
    cookDurationMs: 9600,
    xp: 270,
    ingredients: [
      { templateId: 'prime_ranch_cut', quantity: 1 },
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 290 HP & 95 MP + Ashwatch Grit (+22 ATK/MAG, +20 DEF, +16 HP/2s Regen for 14 min).'
  },
  {
    id: 'cook_cinder_spring_chowder',
    outputTemplateId: 'cinder_spring_chowder',
    reqLevel: 50,
    reqStationTier: 3,
    cookDurationMs: 9800,
    xp: 305,
    ingredients: [
      { templateId: 'raw_moonfin', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 },
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'elderwood_log', quantity: 1 }
    ],
    summary: 'Restores 280 HP & 140 MP + Thermal Bounty (+20% Gather Speed, +18% Double Harvest, +16% XP for 15 min).'
  },
  {
    id: 'cook_sovereign_raid_feast',
    outputTemplateId: 'sovereign_raid_feast',
    reqLevel: 56,
    reqStationTier: 3,
    cookDurationMs: 10600,
    xp: 355,
    ingredients: [
      { templateId: 'prime_ranch_cut', quantity: 1 },
      { templateId: 'raw_moonfin', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 },
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'elderwood_log', quantity: 1 }
    ],
    summary: 'Restores 360 HP & 160 MP + Sovereign Raid Feast (+28 ATK/MAG, +24 DEF, +12% Crit, +18 HP/2s Regen for 18 min).'
  },
  {
    id: 'cook_starlight_salmon_stew',
    outputTemplateId: 'starlight_salmon_stew',
    reqLevel: 60,
    reqStationTier: 4,
    cookDurationMs: 10200,
    xp: 310,
    ingredients: [
      { templateId: 'raw_starlight_salmon', quantity: 1 },
      { templateId: 'elderwood_log', quantity: 1 }
    ],
    summary: 'Restores 230 HP & 140 MP + Starlight Rush (+18% Move Speed, +18 ATK/MAG, +10 DEF for 75s).'
  },
  {
    id: 'cook_oasis_koi',
    outputTemplateId: 'spiced_oasis_koi',
    reqLevel: 68,
    reqStationTier: 3,
    cookDurationMs: 9200,
    xp: 345,
    ingredients: [
      { templateId: 'raw_oasis_koi', quantity: 1 },
      { templateId: 'willow_log', quantity: 1 }
    ],
    summary: 'Restores 205 HP & 85 MP + Desert Vigor (+16 ATK/MAG, +12 DEF, +12 HP/2s for 70s).'
  },
  {
    id: 'cook_cinderfish_feast',
    outputTemplateId: 'cinderfish_feast',
    reqLevel: 122,
    reqStationTier: 4,
    cookDurationMs: 10800,
    xp: 560,
    ingredients: [
      { templateId: 'raw_cinderfish', quantity: 1 },
      { templateId: 'ashen_log', quantity: 1 }
    ],
    summary: 'Restores 360 HP & 180 MP + Caldera Vigor (+26 ATK/MAG, +18 DEF, +16 HP/2s Regen for 90s).'
  },
  {
    id: 'cook_hearth_omelette',
    outputTemplateId: 'hearth_omelette',
    reqLevel: 8,
    reqStationTier: 1,
    cookDurationMs: 6200,
    xp: 65,
    ingredients: [
      { templateId: 'ranch_egg', quantity: 2 },
      { templateId: 'golden_wheat', quantity: 1 }
    ],
    summary: 'Restores 95 HP + Hearth Warmth (+6 DEF, +5 HP/2s for 6m).'
  },
  {
    id: 'cook_sunberry_tart',
    outputTemplateId: 'sunberry_tart',
    reqLevel: 16,
    reqStationTier: 2,
    cookDurationMs: 7400,
    xp: 125,
    ingredients: [
      { templateId: 'sunberry_cluster', quantity: 2 },
      { templateId: 'golden_wheat', quantity: 1 },
      { templateId: 'fresh_milk', quantity: 1 }
    ],
    summary: 'Restores 140 HP & 55 MP + Orchard Sprint (+10% Move Speed, +10% XP for 8m).'
  },
  {
    id: 'cook_hearty_ranch_stew',
    outputTemplateId: 'hearty_ranch_stew',
    reqLevel: 32,
    reqStationTier: 2,
    cookDurationMs: 8400,
    xp: 215,
    ingredients: [
      { templateId: 'savory_ranch_provisions', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 2 },
      { templateId: 'fresh_milk', quantity: 1 }
    ],
    summary: "Restores 215 HP + Rancher's Vigor (+14 ATK/MAG, +14 DEF, +12 HP/2s for 10m)."
  },
  {
    id: 'cook_honey_glazed_roast',
    outputTemplateId: 'honey_glazed_roast',
    reqLevel: 58,
    reqStationTier: 3,
    cookDurationMs: 9600,
    xp: 340,
    ingredients: [
      { templateId: 'prime_ranch_cut', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 2 }
    ],
    summary: 'Restores 295 HP & 80 MP + Golden Feast (+22 ATK/MAG, +16 DEF, +8% Crit for 12m).'
  },
  {
    id: 'cook_oasis_spiced_tagine',
    outputTemplateId: 'oasis_spiced_tagine',
    reqLevel: 64,
    reqStationTier: 3,
    cookDurationMs: 9800,
    xp: 390,
    ingredients: [
      { templateId: 'raw_oasis_koi', quantity: 2 },
      { templateId: 'desert_saffron', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 }
    ],
    summary: 'Era 4 Oasis Spice Hall specialty: restores 320 HP & 110 MP + Desert Warmth (+24 ATK/MAG, +18 DEF for 12m).'
  },
  {
    id: 'cook_sunspire_raid_feast',
    outputTemplateId: 'sunspire_raid_feast',
    reqLevel: 74,
    reqStationTier: 3,
    cookDurationMs: 10600,
    xp: 485,
    ingredients: [
      { templateId: 'raw_oasis_koi', quantity: 3 },
      { templateId: 'desert_saffron', quantity: 2 },
      { templateId: 'golden_honeycomb', quantity: 1 }
    ],
    summary: '8-Player Sunspire Raid Feast: restores 380 HP & 160 MP + Solar Zenith (+30 ATK/MAG, +22 DEF, +10% Crit for 15m).'
  },
  {
    id: 'cook_starlight_feast_platter',
    outputTemplateId: 'starlight_feast_platter',
    reqLevel: 96,
    reqStationTier: 4,
    cookDurationMs: 11200,
    xp: 520,
    ingredients: [
      { templateId: 'royal_ranch_feast_box', quantity: 1 },
      { templateId: 'starlight_lotus', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 2 }
    ],
    summary: 'Restores 410 HP & 210 MP + Starlight Abundance (+32 ATK/MAG, +24 DEF, +12% Crit, +15% Move Speed for 15m).'
  }
];

export const COOKING_RECIPES: CookingRecipeDef[] = RAW_COOKING_RECIPES.map((recipe) => ({
  ...recipe,
  cookDurationMs: Math.round((recipe.cookDurationMs * 0.8) / 100) * 100,
  xp: Math.round(recipe.xp * 1.2)
}));

export interface MiningOreTierDef {
  tierId: string;
  name: string;
  oreTemplateId: string;
  reqLevel: number;
  xp: number;
  maxHp: number;
  respawnMs: number;
  baseMineMs: number;
  veinColor: string;
}

export type SmithingStationRole = 'smelter' | 'anvil' | 'foundry';
export type SmithingStationTier = 1 | 2 | 3;
export type SmithingCraftDiscipline = 'smelt' | 'blade' | 'armor' | 'bow_staff' | 'utility';

export interface SmithingStationMeta {
  role: SmithingStationRole;
  tier: SmithingStationTier;
  name: string;
  shortName: string;
  color: string;
  isIndoor: boolean;
  canSmelt: boolean;
  canForge: boolean;
  maxForgeLevel: number;
  description: string;
  locationHint: string;
}

export const SMITHING_STATION_META: Record<'smelter' | 'quarry_anvil' | 'master_foundry', SmithingStationMeta> = {
  smelter: {
    role: 'smelter',
    tier: 1,
    name: 'Blast Smelter Furnace',
    shortName: 'Blast Smelter (Ore → Bars)',
    color: '#fb923c',
    isIndoor: false,
    canSmelt: true,
    canForge: false,
    maxForgeLevel: 0,
    description: 'High-heat stone blast furnace & ingot mold yard for smelting raw ores into gleaming metal bars.',
    locationHint: 'Ironpeak Quarry East Smelting Yard or any Forge Foundry'
  },
  quarry_anvil: {
    role: 'anvil',
    tier: 2,
    name: 'Quarry Forge & Anvil',
    shortName: 'Tier 2 Quarry Forge',
    color: '#f59e0b',
    isIndoor: false,
    canSmelt: true,
    canForge: true,
    maxForgeLevel: 55,
    description: 'Outdoor furnace, horned anvil & quench trough for smelting bars and forging Era 1–3 weapons, armor & tools (up to Smithing Lv.55).',
    locationHint: "Ironpeak Quarry Forge & Anvil or Orin's Grand Smithy (Valenhold)"
  },
  master_foundry: {
    role: 'foundry',
    tier: 3,
    name: 'Indoor Grand Master Foundry',
    shortName: 'Tier 3 Master Foundry',
    color: '#38bdf8',
    isIndoor: true,
    canSmelt: true,
    canForge: true,
    maxForgeLevel: 200,
    description: 'Walk-around indoor blacksmith hall with Blast Furnace, Mold Bench, Horned Anvil, Armor Mandrel & Grindstone — crafts every bar, weapon, armor & masterwork up to Lv.200!',
    locationHint: "Orin's Grand Smithy (Valenhold Indoor Foundry) or Guild Master Foundry"
  }
};

export function getSmithingStationMeta(nodeId?: string | null, tierId?: string | null): SmithingStationMeta {
  if (tierId === 'smelter_t1' || tierId === 'smelter_t2' || (nodeId && nodeId.startsWith('smelter_'))) {
    return SMITHING_STATION_META.smelter;
  }
  if (
    tierId === 'foundry_t3' ||
    nodeId === 'anvil_valenhold_forge' ||
    Boolean(nodeId && nodeId.endsWith('_anvil') && nodeId !== 'anvil_ironpeak')
  ) {
    return SMITHING_STATION_META.master_foundry;
  }
  return SMITHING_STATION_META.quarry_anvil;
}

export function isIndoorSmithingStation(nodeId?: string | null, tierId?: string | null): boolean {
  return getSmithingStationMeta(nodeId, tierId).isIndoor;
}

export function getSmithingCraftDiscipline(
  outputTemplateId: string,
  category?: 'smelt' | 'forge'
): SmithingCraftDiscipline {
  if (category === 'smelt' || /_bar$/.test(outputTemplateId)) return 'smelt';
  const id = outputTemplateId.toLowerCase();
  if (/(plate|helm|gauntlet|aegis|shield|bulwark|greaves|crown|mail|cuirass|armor|vest|jerkin|cloak|mantle)/.test(id)) {
    return 'armor';
  }
  if (/(blade|sword|axe|pickaxe|dagger|hammer|greataxe|claymore|longsword|warblade)/.test(id)) {
    return 'blade';
  }
  if (/(bow|recurve|staff|scepter|quiver|tome|grimoire|rod)/.test(id)) {
    return 'bow_staff';
  }
  return 'utility';
}

export const MAX_STATION_CRAFT_BATCH = 40;

export function getSmithingRecipeDurationMs(recipe: SmithingRecipeDef): number {
  const discipline = getSmithingCraftDiscipline(recipe.outputTemplateId, recipe.category);
  const eraStep = Math.floor(Math.max(0, recipe.reqLevel - 1) / 15);
  switch (discipline) {
    case 'smelt':
      return 5000 + Math.min(3400, eraStep * 520);
    case 'utility':
      return 5400 + Math.min(3200, eraStep * 480);
    case 'bow_staff':
      return 5800 + Math.min(3400, eraStep * 520);
    case 'blade':
      return 6200 + Math.min(3600, eraStep * 560);
    case 'armor':
      return 6400 + Math.min(3800, eraStep * 580);
  }
}

export function getHerbloreRecipeDurationMs(recipe: Pick<HerbloreRecipeDef, 'reqLevel'>): number {
  const eraStep = Math.floor(Math.max(0, recipe.reqLevel - 1) / 15);
  return 5200 + Math.min(3400, eraStep * 520);
}

export function getRunecraftingRecipeDurationMs(recipe: Pick<RunecraftingRecipeDef, 'reqLevel'>): number {
  const eraStep = Math.floor(Math.max(0, recipe.reqLevel - 1) / 15);
  return 5000 + Math.min(3400, eraStep * 520);
}

export function getFletchingRecipeDurationMs(recipe: Pick<FletchingRecipeDef, 'reqLevel' | 'category'>): number {
  const eraStep = Math.floor(Math.max(0, recipe.reqLevel - 1) / 15);
  if (recipe.category === 'arrows') {
    return 3800 + Math.min(2200, eraStep * 360);
  }
  return 5400 + Math.min(3600, eraStep * 520);
}

export function getCraftingRecipeDurationMs(recipe: Pick<CraftingRecipeDef, 'reqLevel' | 'category'>): number {
  const eraStep = Math.floor(Math.max(0, recipe.reqLevel - 1) / 15);
  if (recipe.category === 'gems') {
    return 3600 + Math.min(2200, eraStep * 340);
  }
  return 5200 + Math.min(3600, eraStep * 520);
}

/**
 * Computes per-item station crafting duration (Cooking, Smithing, Herblore, Runecrafting):
 * - At Δ = 0 (brand-new recipe tier): 1.22× deliberate rookie pace (~5.8–7.8s for Era 1 items).
 * - Smoothly tightens with mastery down to 0.85× at Δ = 22+, plus gentle gather-speed buff scaling.
 */
export function computeStationCraftDurationMs(
  baseDurationMs: number,
  skillLevel: number,
  reqLevel: number,
  gatherSpeedBonus = 0
): number {
  const delta = Math.max(0, skillLevel - reqLevel);
  const masteryMult = Math.max(0.85, 1.22 - Math.min(22, delta) * 0.017);
  const speedDiv = 1 + Math.max(0, Math.min(0.45, gatherSpeedBonus));
  return Math.max(2800, Math.round((baseDurationMs * masteryMult) / speedDiv));
}

export const BOSS_CORE_TEMPLATE_IDS: ReadonlySet<string> = new Set([
  'blightwood_heartcore',
  'warlord_ironfang_core',
  'archlich_phylactery_core',
  'ashen_titan_core',
  'ashen_citadel_raid_core',
  'sunspire_vault_raid_core'
]);

export function getSmithingRecipeStationReq(recipe: SmithingRecipeDef): {
  requiredRole: 'smelt' | 'forge';
  minTier: SmithingStationTier;
  badge: string;
  hint: string;
} {
  if (recipe.category === 'smelt') {
    return {
      requiredRole: 'smelt',
      minTier: 1,
      badge: 'Smelter / Foundry',
      hint: 'Ironpeak Blast Smelter or any Forge Foundry'
    };
  }
  const requiresBossCore = recipe.ingredients.some((ing) => BOSS_CORE_TEMPLATE_IDS.has(ing.templateId));
  if (recipe.reqLevel >= 60 || requiresBossCore) {
    return {
      requiredRole: 'forge',
      minTier: 3,
      badge: 'Tier 3 Master Foundry',
      hint: "Orin's Grand Smithy (Valenhold Indoor Foundry) or Guild Master Foundry"
    };
  }
  return {
    requiredRole: 'forge',
    minTier: 2,
    badge: 'Tier 2 Forge / Anvil',
    hint: "Ironpeak Quarry Forge & Anvil or Orin's Grand Smithy"
  };
}

export function canStationCraftSmithingRecipe(
  station: SmithingStationMeta,
  recipe: SmithingRecipeDef
): { ok: boolean; reason?: string } {
  const req = getSmithingRecipeStationReq(recipe);
  if (recipe.category === 'smelt') {
    if (!station.canSmelt) {
      return { ok: false, reason: `Requires a Blast Smelter or Foundry to smelt ores into bars (${req.hint}).` };
    }
    return { ok: true };
  }
  if (!station.canForge) {
    return {
      ok: false,
      reason: `This Blast Smelter only melts ores into bars — head to ${req.hint} to forge weapons & armor!`
    };
  }
  if (station.tier < req.minTier || recipe.reqLevel > station.maxForgeLevel) {
    return {
      ok: false,
      reason: `Requires a ${req.badge} — visit ${req.hint}!`
    };
  }
  return { ok: true };
}

export interface SmithingRecipeDef {
  id: string;
  category: 'smelt' | 'forge';
  outputTemplateId: string;
  outputQuantity?: number;
  reqLevel: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

export const MINING_ORE_TIERS: Record<string, MiningOreTierDef> = {
  copper_vein: {
    tierId: 'copper_vein',
    name: 'Copper Seam',
    oreTemplateId: 'copper_ore',
    reqLevel: 1,
    xp: 26,
    maxHp: 3,
    respawnMs: 16_000,
    baseMineMs: 920,
    veinColor: '#e08245'
  },
  silver_vein: {
    tierId: 'silver_vein',
    name: 'Quarry Tin-Silver Seam',
    oreTemplateId: 'quarry_tin_ore',
    reqLevel: 6,
    xp: 42,
    maxHp: 3,
    respawnMs: 18_000,
    baseMineMs: 935,
    veinColor: '#cbd5e1'
  },
  iron_vein: {
    tierId: 'iron_vein',
    name: 'Iron Vein',
    oreTemplateId: 'iron_ore',
    reqLevel: 12,
    xp: 64,
    maxHp: 4,
    respawnMs: 20_000,
    baseMineMs: 950,
    veinColor: '#9ca3af'
  },
  mithril_vein: {
    tierId: 'mithril_vein',
    name: 'Mithril Lode',
    oreTemplateId: 'mithril_ore',
    reqLevel: 30,
    xp: 128,
    maxHp: 4,
    respawnMs: 24_000,
    baseMineMs: 980,
    veinColor: '#38bdf8'
  },
  starlight_vein: {
    tierId: 'starlight_vein',
    name: 'Starlight Crystal Vein',
    oreTemplateId: 'starlight_ore',
    reqLevel: 65,
    xp: 240,
    maxHp: 5,
    respawnMs: 28_000,
    baseMineMs: 1020,
    veinColor: '#c084fc'
  },
  magma_vein: {
    tierId: 'magma_vein',
    name: 'Magma Ore Vein',
    oreTemplateId: 'magma_ore',
    reqLevel: 110,
    xp: 390,
    maxHp: 5,
    respawnMs: 28_000,
    baseMineMs: 1050,
    veinColor: '#fb923c'
  },
  obsidian_vein: {
    tierId: 'obsidian_vein',
    name: 'Obsidian Heart Vein',
    oreTemplateId: 'obsidian_ore',
    reqLevel: 130,
    xp: 535,
    maxHp: 6,
    respawnMs: 30_000,
    baseMineMs: 1080,
    veinColor: '#f43f5e'
  }
};

const RAW_SMITHING_RECIPES: SmithingRecipeDef[] = [
  {
    id: 'smelt_bronze_bar',
    category: 'smelt',
    outputTemplateId: 'bronze_bar',
    reqLevel: 1,
    xp: 26,
    ingredients: [{ templateId: 'copper_ore', quantity: 2 }],
    summary: 'Smelt 2 Copper Ore into a solid Bronze Bar.'
  },
  {
    id: 'smelt_tin_bronze_bar',
    category: 'smelt',
    outputTemplateId: 'bronze_bar',
    outputQuantity: 2,
    reqLevel: 6,
    xp: 48,
    ingredients: [
      { templateId: 'quarry_tin_ore', quantity: 1 },
      { templateId: 'copper_ore', quantity: 1 }
    ],
    summary: 'Alloy 1 Quarry Tin-Silver Ore + 1 Copper Ore into 2 high-yield Bronze Bars.'
  },
  {
    id: 'smelt_iron_bar',
    category: 'smelt',
    outputTemplateId: 'iron_bar',
    reqLevel: 12,
    xp: 62,
    ingredients: [{ templateId: 'iron_ore', quantity: 2 }],
    summary: 'Smelt 2 Iron Ore into a refined Iron Bar.'
  },
  {
    id: 'smelt_mithril_bar',
    category: 'smelt',
    outputTemplateId: 'mithril_bar',
    reqLevel: 30,
    xp: 122,
    ingredients: [{ templateId: 'mithril_ore', quantity: 2 }],
    summary: 'Smelt 2 Mithril Ore into an azure Mithril Bar.'
  },
  {
    id: 'smelt_starlight_bar',
    category: 'smelt',
    outputTemplateId: 'starlight_bar',
    reqLevel: 65,
    xp: 235,
    ingredients: [{ templateId: 'starlight_ore', quantity: 2 }],
    summary: 'Smelt 2 Starlight Ore into luminous Starlight Bullion.'
  },
  {
    id: 'smelt_magma_bar',
    category: 'smelt',
    outputTemplateId: 'magma_bar',
    reqLevel: 110,
    xp: 385,
    ingredients: [{ templateId: 'magma_ore', quantity: 2 }],
    summary: 'Smelt 2 Magma Ore into an incandescent Magma Bar.'
  },
  {
    id: 'smelt_obsidian_bar',
    category: 'smelt',
    outputTemplateId: 'obsidian_bar',
    reqLevel: 130,
    xp: 530,
    ingredients: [{ templateId: 'obsidian_ore', quantity: 2 }],
    summary: 'Smelt 2 Obsidian Heart Ore into a masterwork Obsidian Bar.'
  },
  {
    id: 'smith_whetstone',
    category: 'forge',
    outputTemplateId: 'sharpening_whetstone',
    reqLevel: 1,
    xp: 36,
    ingredients: [{ templateId: 'bronze_bar', quantity: 1 }],
    summary: 'Forge a Runed Whetstone (+14 ATK/MAG, +10% Crit for 90s).'
  },
  {
    id: 'forge_tin_riveted_buckler',
    category: 'forge',
    outputTemplateId: 'tin_riveted_buckler',
    reqLevel: 6,
    xp: 78,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'quarry_tin_ore', quantity: 2 }
    ],
    summary: 'Forge a Lv.6 Knight Tin-Riveted Bronze Buckler (+11 DEF, +38 Max HP, +3 ATK).'
  },
  {
    id: 'smith_starlight_stone',
    category: 'forge',
    outputTemplateId: 'starlight_stone',
    outputQuantity: 2,
    reqLevel: 12,
    xp: 86,
    ingredients: [{ templateId: 'iron_bar', quantity: 2 }],
    summary: 'Temper 2 Iron Bars into 2 Starlight Stones for +1..+10 Forge upgrades.'
  },
  {
    id: 'smith_mithril_warblade',
    category: 'forge',
    outputTemplateId: 'mithril_warblade',
    reqLevel: 30,
    xp: 165,
    ingredients: [{ templateId: 'mithril_bar', quantity: 3 }],
    summary: 'Forge a Rare+ Knight Mithril Warblade (+26 ATK, +6 DEF, +6% Crit).'
  },
  {
    id: 'smith_starlight_runestaff',
    category: 'forge',
    outputTemplateId: 'starlight_runestaff',
    reqLevel: 30,
    xp: 165,
    ingredients: [{ templateId: 'mithril_bar', quantity: 3 }],
    summary: 'Forge a Rare+ Wizard Starlight Runestaff (+30 MAG, +65 MP, +7% Crit).'
  },
  {
    id: 'smith_mithril_recurve_bow',
    category: 'forge',
    outputTemplateId: 'mithril_recurve_bow',
    reqLevel: 30,
    xp: 165,
    ingredients: [{ templateId: 'mithril_bar', quantity: 3 }],
    summary: 'Forge a Rare+ Bowman Mithril Recurve Bow (+27 ATK, +9 SPD, +9% Crit).'
  },
  {
    id: 'smith_mithril_bastion_plate',
    category: 'forge',
    outputTemplateId: 'mithril_bastion_plate',
    reqLevel: 34,
    xp: 195,
    ingredients: [{ templateId: 'mithril_bar', quantity: 4 }],
    summary: 'Forge an Epic Mithril Bastion Cuirass (+18 DEF, +110 HP, rolls ★ Aspect!).'
  },
  {
    id: 'smith_safe_charm',
    category: 'forge',
    outputTemplateId: 'safe_charm',
    reqLevel: 65,
    xp: 275,
    ingredients: [{ templateId: 'starlight_bar', quantity: 2 }],
    summary: 'Forge a Warding Charm to protect +5..+10 upgrades & 30% Dark Scrolls.'
  },
  {
    id: 'smith_scroll_60_atk',
    category: 'forge',
    outputTemplateId: 'scroll_60_atk',
    reqLevel: 65,
    xp: 275,
    ingredients: [{ templateId: 'starlight_bar', quantity: 2 }],
    summary: 'Inscribe a 60% Scroll for Weapon Power (+3 ATK/MAG per slot).'
  },
  {
    id: 'smith_sunsteel_longsword',
    category: 'forge',
    outputTemplateId: 'sunsteel_longsword',
    reqLevel: 110,
    xp: 430,
    ingredients: [{ templateId: 'magma_bar', quantity: 3 }],
    summary: 'Forge a Knight Sunsteel Bastard Sword (+42 ATK, +10 DEF, +11% Crit).'
  },
  {
    id: 'smith_sunsteel_staff',
    category: 'forge',
    outputTemplateId: 'sunsteel_staff',
    reqLevel: 110,
    xp: 430,
    ingredients: [{ templateId: 'magma_bar', quantity: 3 }],
    summary: 'Forge a Wizard Sunsteel Conduit Staff (+45 MAG, +95 MP, +11% Crit).'
  },
  {
    id: 'smith_sunsteel_longbow',
    category: 'forge',
    outputTemplateId: 'sunsteel_longbow',
    reqLevel: 110,
    xp: 430,
    ingredients: [{ templateId: 'magma_bar', quantity: 3 }],
    summary: 'Forge a Bowman Sunsteel Warbow (+41 ATK, +14% Crit, +12 SPD).'
  },
  {
    id: 'smith_sunsteel_plate',
    category: 'forge',
    outputTemplateId: 'sunsteel_plate',
    reqLevel: 114,
    xp: 475,
    ingredients: [{ templateId: 'magma_bar', quantity: 4 }],
    summary: 'Forge an Epic Sunsteel Vanguard Plate (+29 DEF, +165 HP).'
  },
  {
    id: 'smith_frostguard_helm',
    category: 'forge',
    outputTemplateId: 'frostguard_helm',
    reqLevel: 84,
    xp: 395,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 2 }
    ],
    summary: 'Forge the Frostguard Greathelm (Lv.84 Frostguard Regalia set piece).'
  },
  {
    id: 'smith_caldera_cinder_gauntlets',
    category: 'forge',
    outputTemplateId: 'caldera_cinder_gauntlets',
    reqLevel: 132,
    xp: 590,
    ingredients: [{ templateId: 'obsidian_bar', quantity: 3 }],
    summary: 'Forge Epic Cinderflame Gauntlets (Caldera Sovereign set piece).'
  },
  {
    id: 'smith_caldera_obsidian_helm',
    category: 'forge',
    outputTemplateId: 'caldera_obsidian_helm',
    reqLevel: 136,
    xp: 650,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 4 },
      { templateId: 'magma_bar', quantity: 2 }
    ],
    summary: 'Forge the Obsidian Sovereign Crown (Caldera Sovereign set piece).'
  },
  // === Woodcraft & Fletching (every log tier Oak -> Ashen!) ===
  {
    id: 'woodcraft_hunting_quiver',
    category: 'forge',
    outputTemplateId: 'hunting_quiver',
    reqLevel: 5,
    xp: 56,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Woodcraft a Bowman Hunting Quiver (Req 12 DEX — +6 ATK, +4% Crit, +4 SPD).'
  },
  {
    id: 'woodcraft_apprentice_tome',
    category: 'forge',
    outputTemplateId: 'apprentice_tome',
    reqLevel: 5,
    xp: 56,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Bind a Wizard Apprentice Grimoire (Req 12 INT — +6 MAG, +35 MP, +3% Crit).'
  },
  {
    id: 'woodcraft_sunsteel_quiver',
    category: 'forge',
    outputTemplateId: 'sunsteel_quiver',
    reqLevel: 72,
    xp: 440,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 4 },
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'starlight_fleece', quantity: 2 }
    ],
    summary: 'Fletch a Lv.74 Sunsteel Quiver (Req 115 DEX — +82 ATK, +11% Crit, +8 SPD).'
  },
  {
    id: 'woodcraft_sunsteel_grimoire',
    category: 'forge',
    outputTemplateId: 'sunsteel_grimoire',
    reqLevel: 72,
    xp: 440,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 4 },
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'pure_rune_essence', quantity: 4 },
      { templateId: 'starlight_rune', quantity: 3 }
    ],
    summary: 'Bind a Lv.74 Sunsteel Grimoire (Req 115 INT — +86 MAG, +331 MP, +10% Crit).'
  },
  {
    id: 'woodcraft_glacial_aegis',
    category: 'forge',
    outputTemplateId: 'glacial_aegis',
    reqLevel: 72,
    xp: 315,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 4 },
      { templateId: 'starlight_bar', quantity: 3 }
    ],
    summary: 'Reinforce a Knight Glacial Aegis Shield (+26 DEF, +160 HP).'
  },
  {
    id: 'woodcraft_obsidian_quiver',
    category: 'forge',
    outputTemplateId: 'obsidian_quiver',
    reqLevel: 130,
    xp: 560,
    ingredients: [
      { templateId: 'ashen_log', quantity: 4 },
      { templateId: 'obsidian_bar', quantity: 2 }
    ],
    summary: 'Fletch an Epic Obsidian Flame Quiver (+34 ATK, +13% Crit, +12 SPD).'
  },
  {
    id: 'woodcraft_obsidian_grimoire',
    category: 'forge',
    outputTemplateId: 'obsidian_grimoire',
    reqLevel: 130,
    xp: 560,
    ingredients: [
      { templateId: 'ashen_log', quantity: 4 },
      { templateId: 'caldera_rune_essence', quantity: 4 }
    ],
    summary: 'Bind an Epic Obsidian Spellbook (+38 MAG, +145 MP, +11% Crit).'
  },
  // === Era 7 Endgame Obsidian Smithing & Tier-5 Obsidian Tools ===
  {
    id: 'smith_obsidian_rod',
    category: 'forge',
    outputTemplateId: 'obsidian_rod',
    reqLevel: 125,
    xp: 540,
    ingredients: [
      { templateId: 'ashen_log', quantity: 3 },
      { templateId: 'obsidian_bar', quantity: 2 }
    ],
    summary: 'Craft the Tier-5 Obsidian Sovereign Rod (Fishing Lv.120, +38% Catch Speed & Luck).'
  },
  {
    id: 'smith_obsidian_axe',
    category: 'forge',
    outputTemplateId: 'obsidian_axe',
    reqLevel: 125,
    xp: 540,
    ingredients: [
      { templateId: 'ashen_log', quantity: 2 },
      { templateId: 'obsidian_bar', quantity: 3 }
    ],
    summary: 'Forge the Tier-5 Obsidian Sovereign Hatchet (Woodcutting Lv.110, fastest timber speed).'
  },
  {
    id: 'smith_obsidian_pickaxe',
    category: 'forge',
    outputTemplateId: 'obsidian_pickaxe',
    reqLevel: 130,
    xp: 580,
    ingredients: [
      { templateId: 'ashen_log', quantity: 2 },
      { templateId: 'obsidian_bar', quantity: 3 }
    ],
    summary: 'Forge the Tier-5 Obsidian Sovereign Pickaxe (Mining Lv.125, apex ore yield).'
  },
  {
    id: 'smith_caldera_sunblade',
    category: 'forge',
    outputTemplateId: 'caldera_sunblade',
    reqLevel: 132,
    xp: 620,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 4 },
      { templateId: 'magma_bar', quantity: 2 }
    ],
    summary: 'Forge an Epic Knight Caldera Sunblade (rolls ★ Legendary Aspect!).'
  },
  {
    id: 'smith_caldera_emberstaff',
    category: 'forge',
    outputTemplateId: 'caldera_emberstaff',
    reqLevel: 132,
    xp: 620,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 3 },
      { templateId: 'ashen_log', quantity: 3 }
    ],
    summary: 'Forge an Epic Wizard Caldera Emberstaff (rolls ★ Legendary Aspect!).'
  },
  {
    id: 'smith_caldera_ashbow',
    category: 'forge',
    outputTemplateId: 'caldera_ashbow',
    reqLevel: 132,
    xp: 620,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 3 },
      { templateId: 'ashen_log', quantity: 3 }
    ],
    summary: 'Forge an Epic Bowman Caldera Ashbow (rolls ★ Legendary Aspect!).'
  },
  {
    id: 'smith_caldera_obsidian_plate',
    category: 'forge',
    outputTemplateId: 'caldera_obsidian_plate',
    reqLevel: 136,
    xp: 680,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 5 },
      { templateId: 'magma_bar', quantity: 2 }
    ],
    summary: 'Forge the Epic Obsidian Sovereign Plate (Caldera Sovereign Set).'
  },
  // === Craftable Varying-Level & Difficulty-Scaled Gear Sets ===
  {
    id: 'craft_oak_runecowl',
    category: 'forge',
    outputTemplateId: 'oak_runecowl',
    reqLevel: 6,
    xp: 62,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Weave a Runewoven Oak Cowl (Runewoven Acolyte Set — Spell AoE & CDR).'
  },
  {
    id: 'craft_oak_rune_wraps',
    category: 'forge',
    outputTemplateId: 'oak_rune_wraps',
    reqLevel: 6,
    xp: 62,
    ingredients: [
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'rune_essence', quantity: 3 }
    ],
    summary: 'Weave Runewoven Casting Wraps (Runewoven Acolyte Set).'
  },
  {
    id: 'craft_oak_focus_charm',
    category: 'forge',
    outputTemplateId: 'oak_focus_charm',
    reqLevel: 6,
    xp: 68,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'rune_essence', quantity: 3 }
    ],
    summary: 'Bind a Heartwood Focus Pendant (Runewoven Acolyte Set).'
  },
  {
    id: 'craft_chef_hearth_apron',
    category: 'forge',
    outputTemplateId: 'chef_hearth_apron',
    reqLevel: 10,
    xp: 84,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'bronze_bar', quantity: 2 }
    ],
    summary: 'Tailor a Hearthstone Chef Apron (2pc Micro-Set: Skilling XP + Heal Power).'
  },
  {
    id: 'craft_chef_spice_amulet',
    category: 'forge',
    outputTemplateId: 'chef_spice_amulet',
    reqLevel: 10,
    xp: 84,
    ingredients: [
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Craft a Hearthstone Spice Locket (2pc Micro-Set: Double Gather + HP Regen).'
  },
  {
    id: 'smith_bronze_bulwark_helm',
    category: 'forge',
    outputTemplateId: 'bronze_bulwark_helm',
    reqLevel: 15,
    xp: 112,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 3 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Forge a Bronze Bulwark Barbute (Hard-Earned Heavy Tank Set).'
  },
  {
    id: 'smith_bronze_bulwark_plate',
    category: 'forge',
    outputTemplateId: 'bronze_bulwark_plate',
    reqLevel: 15,
    xp: 132,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 4 },
      { templateId: 'iron_bar', quantity: 2 }
    ],
    summary: 'Forge a Bronze Bulwark Cuirass (Hard-Earned Heavy Tank Set).'
  },
  {
    id: 'smith_bronze_bulwark_greaves',
    category: 'forge',
    outputTemplateId: 'bronze_bulwark_greaves',
    reqLevel: 15,
    xp: 112,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 3 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Forge Bronze Bulwark Greaves (Hard-Earned Heavy Tank Set).'
  },
  {
    id: 'smith_bronze_bulwark_shield',
    category: 'forge',
    outputTemplateId: 'bronze_bulwark_shield',
    reqLevel: 15,
    xp: 128,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 4 },
      { templateId: 'iron_bar', quantity: 2 }
    ],
    summary: 'Forge a Knight Bronze Bulwark Tower Shield (Heavy Tank Set).'
  },
  {
    id: 'craft_emberglass_diadem',
    category: 'forge',
    outputTemplateId: 'emberglass_diadem',
    reqLevel: 50,
    xp: 315,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 },
      { templateId: 'emberroot', quantity: 3 },
      { templateId: 'solar_rune', quantity: 3 }
    ],
    summary: 'Tailor & fuse a Lv.52 Emberglass Crown (Req 90 INT — Era 3 AoE Pyromancy Set).'
  },
  {
    id: 'craft_emberglass_robe',
    category: 'forge',
    outputTemplateId: 'emberglass_robe',
    reqLevel: 52,
    xp: 365,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'cut_diamond', quantity: 1 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'solar_rune', quantity: 4 }
    ],
    summary: 'Weave a Lv.52 Emberglass Spellweave Robe (Req 90 INT — Era 3 AoE Pyromancy Set).'
  },
  {
    id: 'craft_emberglass_signet',
    category: 'forge',
    outputTemplateId: 'emberglass_signet',
    reqLevel: 50,
    xp: 295,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 },
      { templateId: 'solar_rune', quantity: 3 }
    ],
    summary: 'Set a Lv.52 Emberglass Focus Ring (Req 90 INT — Era 3 AoE Pyromancy Set).'
  },
  {
    id: 'smith_sanctuary_helm',
    category: 'forge',
    outputTemplateId: 'sanctuary_helm',
    reqLevel: 32,
    xp: 310,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'cut_ruby', quantity: 1 },
      { templateId: 'rune_essence', quantity: 4 }
    ],
    summary: 'Forge a Lv.32 Mithril Sanctuary Crown (Era 2 Tank/Healer Set).'
  },
  {
    id: 'smith_sanctuary_aegis_plate',
    category: 'forge',
    outputTemplateId: 'sanctuary_aegis_plate',
    reqLevel: 34,
    xp: 365,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'cut_ruby', quantity: 2 },
      { templateId: 'rune_essence', quantity: 5 }
    ],
    summary: 'Forge a Lv.32 Mithril Sanctuary Aegis Plate (Era 2 Tank/Healer Set).'
  },
  {
    id: 'smith_sanctuary_gauntlets',
    category: 'forge',
    outputTemplateId: 'sanctuary_gauntlets',
    reqLevel: 32,
    xp: 295,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'cut_ruby', quantity: 1 },
      { templateId: 'rune_essence', quantity: 3 }
    ],
    summary: 'Forge Lv.32 Mithril Sanctuary Gauntlets (Era 2 Tank/Healer Set).'
  },
  {
    id: 'smith_sanctuary_mantle',
    category: 'forge',
    outputTemplateId: 'sanctuary_mantle',
    reqLevel: 32,
    xp: 305,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 },
      { templateId: 'rune_essence', quantity: 4 }
    ],
    summary: 'Tailor a Lv.32 Mithril Sanctuary Mantle (Era 2 Tank/Healer Set).'
  },
  // === Starfall & Early Era 1 Craftable Weapons & Starter Bronze Pioneer Armor ===
  {
    id: 'smith_starfall_bronze_sword',
    category: 'forge',
    outputTemplateId: 'starfall_bronze_sword',
    reqLevel: 1,
    xp: 42,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Forge a Lv.1+ Knight Bronze Shortsword (+7 ATK, +1 DEF, +12 HP — huge step up from Wooden Stick!).'
  },
  {
    id: 'smith_starfall_oak_shortbow',
    category: 'forge',
    outputTemplateId: 'starfall_oak_shortbow',
    reqLevel: 1,
    xp: 42,
    ingredients: [
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Craft a Lv.1+ Bowman Cured Oak Shortbow (+7 ATK, +4% Crit, +3 SPD — real bow upgrade over Slingshot!).'
  },
  {
    id: 'smith_starfall_bronze_staff',
    category: 'forge',
    outputTemplateId: 'starfall_bronze_staff',
    reqLevel: 1,
    xp: 42,
    ingredients: [
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Bind a Lv.1+ Wizard Runed Oak Staff (+8 MAG, +18 MP, +2% Crit — carved oak wood with bronze focus clasp!).'
  },
  {
    id: 'smith_bronze_traveler_helm',
    category: 'forge',
    outputTemplateId: 'bronze_traveler_helm',
    reqLevel: 2,
    xp: 46,
    ingredients: [{ templateId: 'bronze_bar', quantity: 2 }],
    summary: 'Forge a Lv.3 Bronze Pioneer Helm (Bronze Pioneer Set — wear once, craft extras for gold!).'
  },
  {
    id: 'smith_bronze_traveler_cuirass',
    category: 'forge',
    outputTemplateId: 'bronze_traveler_cuirass',
    reqLevel: 2,
    xp: 56,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 3 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Forge a Lv.3 Bronze Pioneer Brigandine (Bronze Pioneer Set — sturdy starter armor & steady profit).'
  },
  {
    id: 'smith_bronze_traveler_boots',
    category: 'forge',
    outputTemplateId: 'bronze_traveler_boots',
    reqLevel: 2,
    xp: 46,
    ingredients: [{ templateId: 'bronze_bar', quantity: 2 }],
    summary: 'Forge Lv.3 Bronze-Shod Boots (Bronze Pioneer Set — +4 DEF, +16 HP, +3 SPD).'
  },
  {
    id: 'smith_bronze_traveler_buckler',
    category: 'forge',
    outputTemplateId: 'bronze_traveler_buckler',
    reqLevel: 3,
    xp: 52,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Forge a Lv.4 Knight Reinforced Bronze Buckler (+7 DEF, +24 HP, +2 ATK — works before 1st Job!).'
  },
  // === Era 1 Heartland Loop: Craftable Beginner Upgrades, Mid-Era Armor, Tier 2 Tools & Iron Class Weapons ===
  {
    id: 'smith_bronze_broadsword',
    category: 'forge',
    outputTemplateId: 'forged_bronze_broadsword',
    reqLevel: 5,
    xp: 74,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 3 },
      { templateId: 'coarse_boar_hide', quantity: 1 }
    ],
    summary: 'Forge a Lv.5 Knight Forged Bronze Broadsword (+13 ATK, +3 DEF, +3% Crit — works before 1st Job!).'
  },
  {
    id: 'woodcraft_silkstrung_bow',
    category: 'forge',
    outputTemplateId: 'silkstrung_oak_bow',
    reqLevel: 5,
    xp: 74,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'String a Lv.5 Bowman Silk-Strung Oak Bow (+13 ATK, +6% Crit, +5 SPD — works before 1st Job!).'
  },
  {
    id: 'woodcraft_sunleaf_staff',
    category: 'forge',
    outputTemplateId: 'sunleaf_channeler_staff',
    reqLevel: 5,
    xp: 74,
    ingredients: [
      { templateId: 'oak_log', quantity: 3 },
      { templateId: 'rune_essence', quantity: 2 },
      { templateId: 'slime_gel_vial', quantity: 1 }
    ],
    summary: 'Carve a Lv.5 Wizard Sunleaf Channeler Staff (+14 MAG, +34 MP, +4% Crit — works before 1st Job!).'
  },
  {
    id: 'craft_boarhide_bracers',
    category: 'forge',
    outputTemplateId: 'boarhide_bracers',
    reqLevel: 6,
    xp: 76,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Strap Lv.4 Boarhide Wristguards (Boarhide Bruiser Set — deterministic craft & profitable resale).'
  },
  {
    id: 'smith_heartland_ward_helm',
    category: 'forge',
    outputTemplateId: 'heartland_ward_helm',
    reqLevel: 8,
    xp: 94,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'coarse_boar_hide', quantity: 1 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Forge a Lv.8 Heartland Forged Helm (Heartland Forged Mail Set — bridges Meadows into Briarwood!).'
  },
  {
    id: 'smith_heartland_ward_mail',
    category: 'forge',
    outputTemplateId: 'heartland_ward_mail',
    reqLevel: 8,
    xp: 110,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 3 },
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Forge a Lv.8 Heartland Forged Hauberk (Heartland Forged Mail Set — strong armor & strong market resale).'
  },
  {
    id: 'smith_heartland_ward_greaves',
    category: 'forge',
    outputTemplateId: 'heartland_ward_greaves',
    reqLevel: 8,
    xp: 94,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'coarse_boar_hide', quantity: 1 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Forge Lv.8 Heartland Forged Greaves (Heartland Forged Mail Set — +11 DEF, +42 HP, +5 SPD).'
  },
  {
    id: 'smith_tempered_iron_blade',
    category: 'forge',
    outputTemplateId: 'tempered_iron_blade',
    reqLevel: 12,
    xp: 124,
    ingredients: [
      { templateId: 'iron_bar', quantity: 3 },
      { templateId: 'coarse_boar_hide', quantity: 1 }
    ],
    summary: 'Forge a Lv.11 1st-Job Knight Tempered Iron Longsword (+23 ATK, +5 DEF, +4% Crit).'
  },
  {
    id: 'smith_birchwood_hunter_bow',
    category: 'forge',
    outputTemplateId: 'birchwood_hunter_bow',
    reqLevel: 12,
    xp: 124,
    ingredients: [
      { templateId: 'birch_log', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Fletch a Lv.11 1st-Job Bowman Birchwood Hunter Bow (+23 ATK, +7% Crit, +6 SPD).'
  },
  {
    id: 'smith_ironbound_arcane_staff',
    category: 'forge',
    outputTemplateId: 'ironbound_arcane_staff',
    reqLevel: 12,
    xp: 124,
    ingredients: [
      { templateId: 'birch_log', quantity: 2 },
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Carve a Lv.11 1st-Job Wizard Ironbound Arcane Staff (+26 MAG, +54 MP, +5% Crit).'
  },
  {
    id: 'smith_steel_woodaxe',
    category: 'forge',
    outputTemplateId: 'steel_woodaxe',
    reqLevel: 12,
    xp: 96,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'golem_core_shard', quantity: 1 }
    ],
    summary: 'Forge a Tier-2 Valenhold Woodaxe (Woodcutting Lv.12 — faster chops & higher log yield).'
  },
  {
    id: 'smith_iron_pickaxe',
    category: 'forge',
    outputTemplateId: 'iron_pickaxe',
    reqLevel: 12,
    xp: 96,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'golem_core_shard', quantity: 1 }
    ],
    summary: 'Forge a Tier-2 Tempered Iron Pickaxe (Mining Lv.12 — faster swings & richer seams).'
  },
  {
    id: 'smith_bronze_shears',
    category: 'forge',
    outputTemplateId: 'bronze_shears',
    reqLevel: 2,
    xp: 48,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Forge Tier-1 Bronze Herbalist Shears (Herblore Lv.1 — clips to Tool Belt for wild herb foraging).'
  },
  {
    id: 'smith_iron_shears',
    category: 'forge',
    outputTemplateId: 'iron_shears',
    reqLevel: 12,
    xp: 92,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Forge Tier-2 Tempered Iron Shears (Herblore Lv.12 — faster snips & +8% bonus herb yield).'
  },
  {
    id: 'smith_mithril_shears',
    category: 'forge',
    outputTemplateId: 'mithril_shears',
    reqLevel: 30,
    xp: 165,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'birch_log', quantity: 1 }
    ],
    summary: 'Forge Tier-3 Mithril Secateurs (Herblore Lv.30 — swift snips & +16% bonus herb yield).'
  },
  {
    id: 'woodcraft_riverwood_rod',
    category: 'forge',
    outputTemplateId: 'riverwood_rod',
    reqLevel: 14,
    xp: 102,
    ingredients: [
      { templateId: 'birch_log', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 2 }
    ],
    summary: 'Craft a Tier-2 Riverwood Pole (Fishing Lv.15 — silk-lined rod for faster bites).'
  },
  {
    id: 'woodcraft_willow_fly_rod',
    category: 'forge',
    outputTemplateId: 'willow_fly_rod',
    reqLevel: 10,
    xp: 92,
    ingredients: [
      { templateId: 'birch_log', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Craft a Tier-2 Willow Fly Rod (Fishing Lv.10 — unlocks Fly Eddy fishing spots!).'
  },
  {
    id: 'craft_boarhide_vest',
    category: 'forge',
    outputTemplateId: 'boarhide_vest',
    reqLevel: 7,
    xp: 88,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 3 },
      { templateId: 'bronze_bar', quantity: 2 }
    ],
    summary: 'Stitch a Lv.5 Boarhide Leather Vest (Boarhide Bruiser set piece — no RNG needed!).'
  },
  {
    id: 'craft_wolf_pelt_cloak',
    category: 'forge',
    outputTemplateId: 'wolf_pelt_cloak',
    reqLevel: 14,
    xp: 120,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 2 }
    ],
    summary: 'Tailor a Lv.11 Timberwolf Pelt Cloak (Timberwolf Pack set piece — deterministic craft).'
  },
  {
    id: 'craft_briarstalker_jerkin',
    category: 'forge',
    outputTemplateId: 'briarstalker_jerkin',
    reqLevel: 10,
    xp: 122,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 2 }
    ],
    summary: 'Tailor a Lv.10 Briarstalker Silk Jerkin (Req 22 DEX — Briarstalker Garb set piece).'
  },
  {
    id: 'smith_heartwood_greatsword',
    category: 'forge',
    outputTemplateId: 'heartwood_greatsword',
    reqLevel: 14,
    xp: 245,
    ingredients: [
      { templateId: 'iron_bar', quantity: 4 },
      { templateId: 'birch_log', quantity: 3 },
      { templateId: 'golem_core_shard', quantity: 2 },
      { templateId: 'blightwood_heartcore', quantity: 1 }
    ],
    summary: 'Masterwork Lv.16 Knight Heartwood Greatsword (Heartland Sovereign Set — requires Tier 3 Master Foundry!).'
  },
  {
    id: 'smith_heartwood_warbow',
    category: 'forge',
    outputTemplateId: 'heartwood_warbow',
    reqLevel: 14,
    xp: 245,
    ingredients: [
      { templateId: 'birch_log', quantity: 4 },
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'blightwood_heartcore', quantity: 1 }
    ],
    summary: 'Masterwork Lv.16 Bowman Heartwood Warbow (Heartland Sovereign Set — Fletching Bench!).'
  },
  {
    id: 'smith_heartwood_runestaff',
    category: 'forge',
    outputTemplateId: 'heartwood_runestaff',
    reqLevel: 14,
    xp: 245,
    ingredients: [
      { templateId: 'birch_log', quantity: 4 },
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'golem_core_shard', quantity: 2 },
      { templateId: 'blightwood_heartcore', quantity: 1 }
    ],
    summary: 'Masterwork Lv.16 Wizard Heartwood Runestaff (Heartland Sovereign Set — Arcane Altar!).'
  },
  {
    id: 'smith_heartwood_mantle',
    category: 'forge',
    outputTemplateId: 'heartwood_sovereign_mantle',
    reqLevel: 14,
    xp: 275,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'golem_core_shard', quantity: 2 },
      { templateId: 'blightwood_heartcore', quantity: 1 }
    ],
    summary: 'Masterwork Lv.18 Heartwood Sovereign Mantle (Completes 2pc Heartland Sovereign Set — Crafting Bench!).'
  },
  {
    id: 'smith_phylactery_greatsword',
    category: 'forge',
    outputTemplateId: 'phylactery_greatsword',
    reqLevel: 34,
    xp: 560,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'willow_log', quantity: 3 },
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'archlich_phylactery_core', quantity: 1 }
    ],
    summary: 'Era 2 Masterwork Lv.36 Knight Phylactery Cryptblade (Req 70 STR — Tier 3 Master Foundry!).'
  },
  {
    id: 'smith_phylactery_warbow',
    category: 'forge',
    outputTemplateId: 'phylactery_warbow',
    reqLevel: 34,
    xp: 560,
    ingredients: [
      { templateId: 'willow_log', quantity: 5 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 4 },
      { templateId: 'archlich_phylactery_core', quantity: 1 }
    ],
    summary: 'Era 2 Masterwork Lv.36 Bowman Phylactery Soulbow (Req 70 DEX — Fletching Bench!).'
  },
  {
    id: 'smith_phylactery_runestaff',
    category: 'forge',
    outputTemplateId: 'phylactery_runestaff',
    reqLevel: 34,
    xp: 560,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'rune_essence', quantity: 6 },
      { templateId: 'archlich_phylactery_core', quantity: 1 }
    ],
    summary: 'Era 2 Masterwork Lv.36 Wizard Phylactery Spirestaff (Req 70 INT — Arcane Altar!).'
  },
  {
    id: 'smith_frontier_artisan_hood',
    category: 'forge',
    outputTemplateId: 'frontier_artisan_hood',
    reqLevel: 22,
    xp: 310,
    ingredients: [
      { templateId: 'iron_bar', quantity: 3 },
      { templateId: 'birch_log', quantity: 3 },
      { templateId: 'timberwolf_pelt', quantity: 2 }
    ],
    summary: 'Era 2 Lv.24 Frontier Artisan Hood (Skilling Set 1/3 — Crafting Bench!).'
  },
  {
    id: 'smith_frontier_artisan_coat',
    category: 'forge',
    outputTemplateId: 'frontier_artisan_coat',
    reqLevel: 23,
    xp: 340,
    ingredients: [
      { templateId: 'iron_bar', quantity: 4 },
      { templateId: 'birch_log', quantity: 4 },
      { templateId: 'spider_silk_spool', quantity: 3 }
    ],
    summary: 'Era 2 Lv.24 Frontier Timberland Coat (Skilling Set 2/3 — Crafting Bench!).'
  },
  {
    id: 'smith_frontier_prospector_ring',
    category: 'forge',
    outputTemplateId: 'frontier_prospector_ring',
    reqLevel: 24,
    xp: 360,
    ingredients: [
      { templateId: 'iron_bar', quantity: 3 },
      { templateId: 'cut_emerald', quantity: 2 },
      { templateId: 'rune_essence', quantity: 3 }
    ],
    summary: "Era 2 Lv.24 Frontier Prospector's Ring (Completes 3pc Frontier Artisan Set — Crafting Bench!)."
  },
  {
    id: 'smith_ironfang_warcleaver',
    category: 'forge',
    outputTemplateId: 'ironfang_warcleaver',
    reqLevel: 35,
    xp: 610,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'iron_bar', quantity: 4 },
      { templateId: 'willow_log', quantity: 3 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: 'Era 2 Warlord Masterwork Lv.36 Knight Ironfang Sovereign Cleaver (Req 70 STR — Tier 3 Master Foundry!).'
  },
  {
    id: 'smith_ironfang_siegebow',
    category: 'forge',
    outputTemplateId: 'ironfang_siegebow',
    reqLevel: 35,
    xp: 610,
    ingredients: [
      { templateId: 'willow_log', quantity: 5 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: 'Era 2 Warlord Masterwork Lv.36 Bowman Ironfang Siege Longbow (Req 70 DEX — Fletching Bench!).'
  },
  {
    id: 'smith_ironfang_hexstaff',
    category: 'forge',
    outputTemplateId: 'ironfang_hexstaff',
    reqLevel: 35,
    xp: 610,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'emberroot', quantity: 5 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: 'Era 2 Warlord Masterwork Lv.36 Wizard Ironfang Sovereign Rod (Req 70 INT — Arcane Altar!).'
  },
  {
    id: 'smith_warlord_ironfang_crown',
    category: 'forge',
    outputTemplateId: 'warlord_ironfang_crown',
    reqLevel: 37,
    xp: 680,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'iron_bar', quantity: 4 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: "Era 2 Masterwork Lv.38 Warlord's Ironfang Crown (Warlord Set — Tier 3 Foundry!)."
  },
  {
    id: 'smith_warlord_ironfang_warplate',
    category: 'forge',
    outputTemplateId: 'warlord_ironfang_warplate',
    reqLevel: 38,
    xp: 740,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 6 },
      { templateId: 'iron_bar', quantity: 5 },
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: "Era 2 Masterwork Lv.38 Warlord's Ironfang Warplate (Warlord Set — Tier 3 Foundry!)."
  },
  // === Era 3 Ashen Borderlands Artificer & 8-Player Guild Raid Masterwork Smithing ===
  {
    id: 'smith_foundry_artificer_apron',
    category: 'forge',
    outputTemplateId: 'foundry_artificer_apron',
    reqLevel: 48,
    xp: 790,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 4 },
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'spun_flax', quantity: 2 }
    ],
    summary: 'Era 3 Lv.48 First-Foundry Artificer Coat (3pc Skilling & Arcane Forge Set!).'
  },
  {
    id: 'smith_sovereign_ashblade',
    category: 'forge',
    outputTemplateId: 'sovereign_ashblade',
    reqLevel: 56,
    xp: 1120,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 8 },
      { templateId: 'cut_diamond', quantity: 3 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'ashen_citadel_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.58 Knight Sovereign Ashblade (Req 97 STR — Tier 3 Master Foundry!).'
  },
  {
    id: 'smith_sovereign_cinderstaff',
    category: 'forge',
    outputTemplateId: 'sovereign_cinderstaff',
    reqLevel: 56,
    xp: 1120,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 5 },
      { templateId: 'mithril_bar', quantity: 4 },
      { templateId: 'cut_diamond', quantity: 2 },
      { templateId: 'pure_rune_essence', quantity: 4 },
      { templateId: 'ashen_citadel_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.58 Wizard Sovereign Cinder-Conduit Staff (Req 97 INT — Arcane Altar!).'
  },
  {
    id: 'smith_sovereign_basalt_bow',
    category: 'forge',
    outputTemplateId: 'sovereign_basalt_bow',
    reqLevel: 56,
    xp: 1120,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 5 },
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'cut_diamond', quantity: 2 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'ashen_citadel_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.58 Ranger Sovereign Basalt Recurve (Req 97 DEX — Fletching Bench!).'
  },
  {
    id: 'smith_emberforged_sovereign_crown',
    category: 'forge',
    outputTemplateId: 'emberforged_sovereign_crown',
    reqLevel: 57,
    xp: 1180,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 7 },
      { templateId: 'cut_diamond', quantity: 2 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'ashen_citadel_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.58 Emberforged Sovereign Crown (4pc Raid Set — Tier 3 Foundry!).'
  },
  {
    id: 'smith_emberforged_sovereign_plate',
    category: 'forge',
    outputTemplateId: 'emberforged_sovereign_plate',
    reqLevel: 58,
    xp: 1260,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 9 },
      { templateId: 'cut_diamond', quantity: 3 },
      { templateId: 'ember_fleece', quantity: 4 },
      { templateId: 'ashen_citadel_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.58 Emberforged Sovereign Warplate (4pc Raid Set — Tier 3 Foundry!).'
  },
  {
    id: 'smith_sunspire_solarblade',
    category: 'forge',
    outputTemplateId: 'sunspire_solarblade',
    reqLevel: 76,
    xp: 1620,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 7 },
      { templateId: 'starlight_bar', quantity: 5 },
      { templateId: 'sunspire_vault_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.78 Tier-3 Knight Sunspire Solarblade (Requires Tier 3 Master Foundry!).'
  },
  {
    id: 'smith_sunspire_prismstaff',
    category: 'forge',
    outputTemplateId: 'sunspire_prismstaff',
    reqLevel: 76,
    xp: 1620,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 6 },
      { templateId: 'starlight_bar', quantity: 5 },
      { templateId: 'pure_rune_essence', quantity: 6 },
      { templateId: 'sunspire_vault_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.78 Tier-3 Wizard Sunspire Prismstaff (Arcane Altar!).'
  },
  {
    id: 'smith_sunspire_miragebow',
    category: 'forge',
    outputTemplateId: 'sunspire_miragebow',
    reqLevel: 76,
    xp: 1620,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 6 },
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'starlight_bar', quantity: 4 },
      { templateId: 'sunspire_vault_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.78 Tier-3 Ranger Sunspire Miragebow (Fletching Bench!).'
  },
  {
    id: 'smith_sunspire_archon_crown',
    category: 'forge',
    outputTemplateId: 'sunspire_archon_crown',
    reqLevel: 77,
    xp: 1700,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 6 },
      { templateId: 'starlight_bar', quantity: 5 },
      { templateId: 'sunspire_vault_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.78 Sunspire Archon Crown (4pc Raid Set — Tier 3 Foundry!).'
  },
  {
    id: 'smith_sunspire_archon_plate',
    category: 'forge',
    outputTemplateId: 'sunspire_archon_plate',
    reqLevel: 78,
    xp: 1820,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 8 },
      { templateId: 'starlight_bar', quantity: 5 },
      { templateId: 'ember_fleece', quantity: 4 },
      { templateId: 'sunspire_vault_raid_core', quantity: 1 }
    ],
    summary: '8-Player Raid Masterwork Lv.78 Sunspire Archon Warplate (4pc Raid Set — Tier 3 Foundry!).'
  },
  {
    id: 'smith_ashen_sovereign_blade',
    category: 'forge',
    outputTemplateId: 'ashen_sovereign_blade',
    reqLevel: 52,
    xp: 980,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 7 },
      { templateId: 'cut_diamond', quantity: 2 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'ashen_titan_core', quantity: 1 }
    ],
    summary: 'Era 3 Masterwork Lv.56 Knight Ashen Sovereign Claymore (Req 95 STR — Tier 3 Master Foundry!).'
  },
  {
    id: 'smith_ashen_sovereign_bow',
    category: 'forge',
    outputTemplateId: 'ashen_sovereign_bow',
    reqLevel: 52,
    xp: 980,
    ingredients: [
      { templateId: 'willow_log', quantity: 6 },
      { templateId: 'mithril_bar', quantity: 4 },
      { templateId: 'cut_diamond', quantity: 2 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'ashen_titan_core', quantity: 1 }
    ],
    summary: 'Era 3 Masterwork Lv.56 Bowman Ashen Sovereign Warbow (Req 95 DEX — Fletching Bench!).'
  },
  {
    id: 'smith_ashen_sovereign_staff',
    category: 'forge',
    outputTemplateId: 'ashen_sovereign_staff',
    reqLevel: 52,
    xp: 980,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 4 },
      { templateId: 'cut_diamond', quantity: 2 },
      { templateId: 'rune_essence', quantity: 8 },
      { templateId: 'ashen_titan_core', quantity: 1 }
    ],
    summary: 'Era 3 Masterwork Lv.56 Wizard Ashen Sovereign Scepter (Req 95 INT — Arcane Altar!).'
  },
  // === Era 3 Ashen Borderlands Smithing Recipes (Lv.44–54) ===
  {
    id: 'smith_citadel_broadsword',
    category: 'forge',
    outputTemplateId: 'citadel_broadsword',
    reqLevel: 44,
    xp: 245,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 }
    ],
    summary: 'Forge an Era 3 Knight Citadel Broadsword for Ashen Ruins & Citadel.'
  },
  {
    id: 'smith_citadel_spellstaff',
    category: 'forge',
    outputTemplateId: 'citadel_spellstaff',
    reqLevel: 44,
    xp: 245,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'willow_log', quantity: 4 }
    ],
    summary: 'Bind an Era 3 Wizard Citadel Spellstaff with tempered mithril rings.'
  },
  {
    id: 'smith_citadel_recurve',
    category: 'forge',
    outputTemplateId: 'citadel_recurve',
    reqLevel: 44,
    xp: 245,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'willow_log', quantity: 4 }
    ],
    summary: 'Fletch an Era 3 Bowman Citadel Recurve reinforced with mithril limbs.'
  },
  {
    id: 'smith_citadel_breastplate',
    category: 'forge',
    outputTemplateId: 'citadel_breastplate',
    reqLevel: 52,
    xp: 280,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 4 },
      { templateId: 'iron_bar', quantity: 3 }
    ],
    summary: 'Forge an Era 3 Citadel Breastplate for Ashen Citadel & Sunscorched Dunes prep.'
  },
  // === Era 5 Frostpeak Glacier Smithing Recipes (Lv.84–94) ===
  {
    id: 'smith_glacier_greatsword',
    category: 'forge',
    outputTemplateId: 'glacier_greatsword',
    reqLevel: 84,
    xp: 390,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 3 }
    ],
    summary: 'Forge an Era 5 Knight Glacier Vanguard Greatsword (Lv.84 Epic).'
  },
  {
    id: 'smith_glacier_longstaff',
    category: 'forge',
    outputTemplateId: 'glacier_longstaff',
    reqLevel: 84,
    xp: 390,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'elderwood_log', quantity: 4 }
    ],
    summary: 'Craft an Era 5 Wizard Glacier Longstaff (Lv.84 Epic).'
  },
  {
    id: 'smith_aurora_greatbow',
    category: 'forge',
    outputTemplateId: 'aurora_greatbow',
    reqLevel: 84,
    xp: 390,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'elderwood_log', quantity: 4 }
    ],
    summary: 'Fletch an Era 5 Bowman Aurora Greatbow (Lv.84 Epic).'
  },
  {
    id: 'smith_frostguard_cuirass',
    category: 'forge',
    outputTemplateId: 'frostguard_cuirass',
    reqLevel: 92,
    xp: 435,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 3 }
    ],
    summary: 'Forge an Era 5 Frostguard Glacier Cuirass (Frostguard Regalia Set).'
  },
  // === Era 6 Starlight Shoals Smithing Recipes (Lv.104–114) ===
  {
    id: 'smith_astral_tideblade',
    category: 'forge',
    outputTemplateId: 'astral_tideblade',
    reqLevel: 106,
    xp: 495,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 4 },
      { templateId: 'pure_rune_essence', quantity: 4 }
    ],
    summary: 'Forge an Era 6 Knight Astral Tideblade (Lv.106 Epic).'
  },
  {
    id: 'smith_astral_tidestaff',
    category: 'forge',
    outputTemplateId: 'astral_tidestaff',
    reqLevel: 106,
    xp: 495,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 3 },
      { templateId: 'elderwood_log', quantity: 4 },
      { templateId: 'pure_rune_essence', quantity: 4 }
    ],
    summary: 'Bind an Era 6 Wizard Astral Tidestaff (Lv.106 Epic).'
  },
  {
    id: 'smith_astral_tidebow',
    category: 'forge',
    outputTemplateId: 'astral_tidebow',
    reqLevel: 106,
    xp: 495,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 3 },
      { templateId: 'elderwood_log', quantity: 4 },
      { templateId: 'pure_rune_essence', quantity: 3 }
    ],
    summary: 'Fletch an Era 6 Bowman Astral Tidebow (Lv.106 Epic).'
  },
  {
    id: 'smith_starlight_sovereign_plate',
    category: 'forge',
    outputTemplateId: 'starlight_sovereign_plate',
    reqLevel: 112,
    xp: 530,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 5 },
      { templateId: 'pure_rune_essence', quantity: 5 }
    ],
    summary: 'Forge an Era 6 Starlight Sovereign Cuirass (Starlight Sovereign Set).'
  },
  // === Era 8–10 Endgame Mastery Smithing (Lv.155–185) ===
  {
    id: 'smith_apex_whetstone_bundle',
    category: 'forge',
    outputTemplateId: 'sharpening_whetstone',
    outputQuantity: 3,
    reqLevel: 155,
    xp: 840,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 2 },
      { templateId: 'caldera_rune_essence', quantity: 3 }
    ],
    summary: 'Temper 3 Apex Whetstones for massive Lv.155–180 Smithing mastery XP.'
  },
  {
    id: 'smith_sovereign_starlight_stones',
    category: 'forge',
    outputTemplateId: 'starlight_stone',
    outputQuantity: 3,
    reqLevel: 180,
    xp: 1180,
    ingredients: [
      { templateId: 'obsidian_bar', quantity: 3 },
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'caldera_rune_essence', quantity: 4 }
    ],
    summary: 'Refine 3 Starlight Stones in the Master Foundry for Lv.180–200 Smithing mastery.'
  }
];

const FLETCHING_MIGRATED_IDS = new Set<string>([
  // Real Bows & Novice Wooden Staves (carved at the Fletching & Woodcraft Bench!)
  'smith_starfall_oak_shortbow',
  'smith_starfall_bronze_staff',
  'woodcraft_silkstrung_bow',
  'smith_birchwood_hunter_bow',
  'smith_heartwood_warbow',
  'smith_mithril_recurve_bow',
  'smith_phylactery_warbow',
  'smith_ironfang_siegebow',
  'smith_citadel_recurve',
  'smith_ashen_sovereign_bow',
  'smith_sovereign_basalt_bow',
  'smith_sunspire_miragebow',
  'smith_aurora_greatbow',
  'smith_astral_tidebow',
  'smith_sunsteel_longbow',
  'smith_caldera_ashbow',
  // Quivers
  'woodcraft_hunting_quiver',
  'woodcraft_sunsteel_quiver',
  'woodcraft_obsidian_quiver',
  // Wooden Fishing Rods
  'woodcraft_willow_fly_rod',
  'woodcraft_riverwood_rod',
  'smith_obsidian_rod'
]);

const CRAFTING_MIGRATED_IDS = new Set<string>([
  // Leather Armor, Fur Cloaks & Mantles
  'craft_boarhide_bracers',
  'craft_boarhide_vest',
  'craft_wolf_pelt_cloak',
  'craft_briarstalker_jerkin',
  'smith_heartwood_mantle',
  'smith_sanctuary_mantle',
  'smith_frontier_artisan_hood',
  'smith_frontier_artisan_coat',
  // Woven Cloth Robes & Aprons
  'craft_oak_runecowl',
  'craft_oak_rune_wraps',
  'craft_chef_hearth_apron',
  'craft_emberglass_robe',
  // Jewelry, Charms & Diadems
  'craft_oak_focus_charm',
  'craft_chef_spice_amulet',
  'craft_emberglass_diadem',
  'craft_emberglass_signet',
  'smith_frontier_prospector_ring'
]);

const RUNECRAFTING_MIGRATED_IDS = new Set<string>([
  // Wizard Grimoires / Spellbooks
  'woodcraft_apprentice_tome',
  'woodcraft_sunsteel_grimoire',
  'woodcraft_obsidian_grimoire',
  // Imbued Arcane Staves
  'woodcraft_sunleaf_staff',
  'smith_ironbound_arcane_staff',
  'smith_heartwood_runestaff',
  'smith_starlight_runestaff',
  'smith_phylactery_runestaff',
  'smith_ironfang_hexstaff',
  'smith_citadel_spellstaff',
  'smith_ashen_sovereign_staff',
  'smith_sovereign_cinderstaff',
  'smith_sunspire_prismstaff',
  'smith_glacier_longstaff',
  'smith_astral_tidestaff',
  'smith_sunsteel_staff',
  'smith_caldera_emberstaff',
  // Upgrade Scrolls moved to Runic Altar
  'smith_scroll_60_atk'
]);

// smith_safe_charm is already represented in Runecrafting as craft_safe_charm_rune
const SMITHING_RETIRED_DUPLICATE_IDS = new Set<string>(['smith_safe_charm']);

const EXTRA_SMITHING_RECIPES: SmithingRecipeDef[] = [
  // Arrowheads (Smithing feeds Bowman Fletching!)
  {
    id: 'smith_bronze_arrowheads',
    category: 'forge',
    outputTemplateId: 'bronze_arrowhead',
    outputQuantity: 15,
    reqLevel: 1,
    xp: 28,
    ingredients: [{ templateId: 'bronze_bar', quantity: 1 }],
    summary: 'Hammer 15 Bronze Arrowheads for Fletching Bronze Arrows.'
  },
  {
    id: 'smith_iron_arrowheads',
    category: 'forge',
    outputTemplateId: 'iron_arrowhead',
    outputQuantity: 15,
    reqLevel: 12,
    xp: 56,
    ingredients: [{ templateId: 'iron_bar', quantity: 1 }],
    summary: 'Hammer 15 Iron Arrowheads for Fletching Iron Arrows.'
  },
  {
    id: 'smith_mithril_arrowheads',
    category: 'forge',
    outputTemplateId: 'mithril_arrowhead',
    outputQuantity: 20,
    reqLevel: 30,
    xp: 120,
    ingredients: [{ templateId: 'mithril_bar', quantity: 1 }],
    summary: 'Hammer 20 Mithril Arrowheads for Fletching Mithril Arrows.'
  },
  {
    id: 'smith_starlight_arrowheads',
    category: 'forge',
    outputTemplateId: 'starlight_arrowhead',
    outputQuantity: 25,
    reqLevel: 65,
    xp: 225,
    ingredients: [{ templateId: 'starlight_bar', quantity: 1 }],
    summary: 'Hammer 25 Starlight Arrowheads for Fletching Starlight Arrows.'
  },
  {
    id: 'smith_obsidian_arrowheads',
    category: 'forge',
    outputTemplateId: 'obsidian_arrowhead',
    outputQuantity: 30,
    reqLevel: 120,
    xp: 410,
    ingredients: [{ templateId: 'obsidian_bar', quantity: 1 }],
    summary: 'Hammer 30 Obsidian Arrowheads for Fletching Caldera Obsidian Arrows.'
  },
  // Cross-Class Forged Metal Gear (Bowman & Wizard pieces so every class benefits from Smithing!)
  {
    id: 'smith_bronze_archer_bracers',
    category: 'forge',
    outputTemplateId: 'bronze_archer_bracers',
    reqLevel: 6,
    xp: 64,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 2 },
      { templateId: 'coarse_boar_hide', quantity: 1 }
    ],
    summary: 'Lv.6 Bowman forged bronze draw-bracers (Req 14 DEX — +ATK, +DEF, +Crit, +Speed).'
  },
  {
    id: 'smith_iron_runecirclet',
    category: 'forge',
    outputTemplateId: 'iron_runecirclet',
    reqLevel: 14,
    xp: 118,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Lv.14 Wizard forged iron channeling circlet (Req 30 INT — +Magic, +DEF, +Max MP).'
  },
  {
    id: 'smith_mithril_ranger_sabatons',
    category: 'forge',
    outputTemplateId: 'mithril_ranger_sabatons',
    reqLevel: 32,
    xp: 235,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'timberwolf_pelt', quantity: 1 }
    ],
    summary: 'Lv.32 Bowman forged mithril-shod boots (Req 65 DEX — +ATK, +DEF, +Crit, +Speed).'
  },
  {
    id: 'smith_starlight_spellcrown',
    category: 'forge',
    outputTemplateId: 'starlight_spellcrown',
    reqLevel: 68,
    xp: 495,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'pure_rune_essence', quantity: 2 }
    ],
    summary: 'Lv.68 Wizard anvil-forged starlight diadem (Req 110 INT — +Magic, +DEF, +Max MP, +Crit).'
  },
  // === STR-Gated Era 2 Knight Warplate Sets (Ironfang Vanguard Lv.25 & Valiant Bastion Lv.30) ===
  {
    id: 'smith_ironfang_vanguard_helm',
    category: 'forge',
    outputTemplateId: 'ironfang_vanguard_helm',
    reqLevel: 24,
    xp: 185,
    ingredients: [
      { templateId: 'iron_bar', quantity: 4 },
      { templateId: 'timberwolf_pelt', quantity: 2 }
    ],
    summary: 'Lv.25 Knight Ironfang Vanguard Helm (Req 52 STR — +30 DEF, +165 HP, +18 ATK).'
  },
  {
    id: 'smith_ironfang_vanguard_plate',
    category: 'forge',
    outputTemplateId: 'ironfang_vanguard_plate',
    reqLevel: 25,
    xp: 220,
    ingredients: [
      { templateId: 'iron_bar', quantity: 5 },
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'willow_log', quantity: 2 }
    ],
    summary: 'Lv.25 Knight Ironfang Vanguard Plate (Req 52 STR — +46 DEF, +245 HP, +20 ATK).'
  },
  {
    id: 'smith_ironfang_vanguard_greaves',
    category: 'forge',
    outputTemplateId: 'ironfang_vanguard_greaves',
    reqLevel: 24,
    xp: 180,
    ingredients: [
      { templateId: 'iron_bar', quantity: 4 },
      { templateId: 'timberwolf_pelt', quantity: 2 }
    ],
    summary: 'Lv.25 Knight Ironfang Vanguard Greaves (Req 52 STR — +26 DEF, +145 HP, +14 ATK).'
  },
  {
    id: 'smith_ironfang_vanguard_bulwark',
    category: 'forge',
    outputTemplateId: 'ironfang_vanguard_bulwark',
    reqLevel: 26,
    xp: 210,
    ingredients: [
      { templateId: 'iron_bar', quantity: 5 },
      { templateId: 'willow_log', quantity: 3 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Lv.25 Knight Ironfang Vanguard Bulwark (Req 52 STR — +42 DEF, +190 HP, +16 ATK).'
  },
  {
    id: 'smith_valiant_bastion_helm',
    category: 'forge',
    outputTemplateId: 'valiant_bastion_helm',
    reqLevel: 30,
    xp: 290,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Lv.30 2nd-Job Knight Greathelm (Req 66 STR — Valiant Bastion set: +24 ATK, +36 DEF, +195 HP).'
  },
  {
    id: 'smith_valiant_bastion_plate',
    category: 'forge',
    outputTemplateId: 'valiant_bastion_plate',
    reqLevel: 30,
    xp: 350,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 5 },
      { templateId: 'iron_bar', quantity: 3 },
      { templateId: 'cut_ruby', quantity: 2 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: 'Lv.30 2nd-Job Knight Warplate (Req 66 STR — Valiant Bastion set: +32 ATK, +56 DEF, +315 HP).'
  },
  {
    id: 'smith_valiant_bastion_gauntlets',
    category: 'forge',
    outputTemplateId: 'valiant_bastion_gauntlets',
    reqLevel: 30,
    xp: 265,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'timberwolf_pelt', quantity: 2 }
    ],
    summary: 'Lv.30 2nd-Job Knight Gauntlets (Req 66 STR — Valiant Bastion set: +24 ATK, +28 DEF, +165 HP).'
  },
  {
    id: 'smith_valiant_bastion_greaves',
    category: 'forge',
    outputTemplateId: 'valiant_bastion_greaves',
    reqLevel: 30,
    xp: 265,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 }
    ],
    summary: 'Lv.30 2nd-Job Knight Greaves (Req 66 STR — Valiant Bastion set: +22 ATK, +32 DEF, +175 HP).'
  }
];

export interface FletchingRecipeDef {
  id: string;
  category: 'arrows' | 'bows' | 'quivers' | 'staves' | 'gear';
  outputTemplateId: string;
  outputQuantity?: number;
  reqLevel: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

export interface CraftingRecipeDef {
  id: string;
  category: 'gems' | 'rings' | 'necklaces' | 'leather' | 'robes';
  outputTemplateId: string;
  outputQuantity?: number;
  reqLevel: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

/**
 * Slower, tactile foundry craft times are paired with generous Smithing XP —
 * now focused cleanly on Metalwork (bars, Knight arms/plate, metal tools,
 * arrowheads for Fletching, Bowman/Wizard forged metal gear, and upgrade stones).
 */
export const SMITHING_RECIPES: SmithingRecipeDef[] = [
  ...RAW_SMITHING_RECIPES.filter(
    (r) =>
      !FLETCHING_MIGRATED_IDS.has(r.id) &&
      !CRAFTING_MIGRATED_IDS.has(r.id) &&
      !RUNECRAFTING_MIGRATED_IDS.has(r.id) &&
      !SMITHING_RETIRED_DUPLICATE_IDS.has(r.id)
  ),
  ...EXTRA_SMITHING_RECIPES
].map((recipe) => {
  if (recipe.category === 'smelt') {
    return { ...recipe, xp: Math.round(recipe.xp * 1.25) };
  }
  const discipline = getSmithingCraftDiscipline(recipe.outputTemplateId, recipe.category);
  const mult = discipline === 'utility' ? 1.45 : 1.65;
  return { ...recipe, xp: Math.round(recipe.xp * mult) };
});

function classifyMigratedFletchingCategory(outputTemplateId: string): FletchingRecipeDef['category'] {
  if (outputTemplateId.includes('quiver')) return 'quivers';
  if (outputTemplateId.includes('staff')) return 'staves';
  if (outputTemplateId.includes('rod')) return 'gear';
  return 'bows';
}

const EXTRA_FLETCHING_RECIPES: FletchingRecipeDef[] = [
  {
    id: 'fletch_arrow_shafts',
    category: 'arrows',
    outputTemplateId: 'arrow_shaft',
    outputQuantity: 15,
    reqLevel: 1,
    xp: 24,
    ingredients: [{ templateId: 'oak_log', quantity: 1 }],
    summary: 'Whittle 15 Carved Arrow Shafts from an Oak Log.'
  },
  {
    id: 'fletch_bronze_arrows',
    category: 'arrows',
    outputTemplateId: 'bronze_arrow',
    outputQuantity: 15,
    reqLevel: 1,
    xp: 38,
    ingredients: [
      { templateId: 'arrow_shaft', quantity: 15 },
      { templateId: 'feather', quantity: 15 },
      { templateId: 'bronze_arrowhead', quantity: 15 }
    ],
    summary: 'Fletch 15 Bronze Arrows (+3 ATK in Ammo slot).'
  },
  {
    id: 'fletch_pine_arrows',
    category: 'arrows',
    outputTemplateId: 'bronze_arrow',
    outputQuantity: 24,
    reqLevel: 6,
    xp: 46,
    ingredients: [
      { templateId: 'pine_log', quantity: 1 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Fletch 24 straight-grained Heartland Pine Bronze Arrows in one bulk batch.'
  },
  {
    id: 'fletch_pine_longbow',
    category: 'bows',
    outputTemplateId: 'pine_longbow',
    reqLevel: 6,
    xp: 76,
    ingredients: [
      { templateId: 'pine_log', quantity: 2 },
      { templateId: 'spun_flax', quantity: 1 }
    ],
    summary: 'Carve a springy Lv.6 Heartland Pine Longbow (+16 ATK, +7% Crit, +6 Speed).'
  },
  {
    id: 'fletch_iron_arrows',
    category: 'arrows',
    outputTemplateId: 'iron_arrow',
    outputQuantity: 15,
    reqLevel: 12,
    xp: 78,
    ingredients: [
      { templateId: 'arrow_shaft', quantity: 15 },
      { templateId: 'feather', quantity: 15 },
      { templateId: 'iron_arrowhead', quantity: 15 }
    ],
    summary: 'Fletch 15 Iron Arrows (+7 ATK, +1% Crit in Ammo slot).'
  },
  {
    id: 'fletch_mithril_arrows',
    category: 'arrows',
    outputTemplateId: 'mithril_arrow',
    outputQuantity: 20,
    reqLevel: 30,
    xp: 165,
    ingredients: [
      { templateId: 'arrow_shaft', quantity: 20 },
      { templateId: 'feather', quantity: 20 },
      { templateId: 'mithril_arrowhead', quantity: 20 }
    ],
    summary: 'Fletch 20 Mithril Arrows (+14 ATK, +2% Crit, +2 Speed in Ammo slot).'
  },
  {
    id: 'fletch_starlight_arrows',
    category: 'arrows',
    outputTemplateId: 'starlight_arrow',
    outputQuantity: 25,
    reqLevel: 65,
    xp: 310,
    ingredients: [
      { templateId: 'arrow_shaft', quantity: 25 },
      { templateId: 'feather', quantity: 25 },
      { templateId: 'starlight_arrowhead', quantity: 25 }
    ],
    summary: 'Fletch 25 Starlight Arrows (+26 ATK, +4% Crit, +4 Speed in Ammo slot).'
  },
  {
    id: 'fletch_obsidian_arrows',
    category: 'arrows',
    outputTemplateId: 'obsidian_arrow',
    outputQuantity: 30,
    reqLevel: 120,
    xp: 560,
    ingredients: [
      { templateId: 'arrow_shaft', quantity: 30 },
      { templateId: 'feather', quantity: 30 },
      { templateId: 'obsidian_arrowhead', quantity: 30 }
    ],
    summary: 'Fletch 30 Obsidian Arrows (+42 ATK, +6% Crit, +6 Speed in Ammo slot).'
  },
  // Carved Staff Blanks (Fletching feeds Enchanting Wizard Staves!)
  {
    id: 'fletch_oak_staff_blank',
    category: 'staves',
    outputTemplateId: 'carved_oak_staff_blank',
    reqLevel: 3,
    xp: 44,
    ingredients: [{ templateId: 'oak_log', quantity: 2 }],
    summary: 'Carve a balanced Oak Staff Blank for Enchanting novice staves.'
  },
  {
    id: 'fletch_birch_staff_blank',
    category: 'staves',
    outputTemplateId: 'carved_birch_staff_blank',
    reqLevel: 12,
    xp: 92,
    ingredients: [{ templateId: 'birch_log', quantity: 2 }],
    summary: 'Carve a silvery Birch Staff Blank for mid-tier Enchanting staves.'
  },
  {
    id: 'fletch_ashwood_staff_blank',
    category: 'staves',
    outputTemplateId: 'carved_ashwood_staff_blank',
    reqLevel: 30,
    xp: 185,
    ingredients: [{ templateId: 'willow_log', quantity: 3 }],
    summary: 'Carve a seasoned Willow/Ashwood Staff Blank for high-tier Enchanting staves.'
  },
  {
    id: 'fletch_starlight_staff_blank',
    category: 'staves',
    outputTemplateId: 'carved_starlight_staff_blank',
    reqLevel: 65,
    xp: 380,
    ingredients: [{ templateId: 'elderwood_log', quantity: 3 }],
    summary: 'Carve an Elderwood Starlight Staff Blank for endgame Enchanting staves.'
  },
  // Cross-Class Fletching Gear (Knights & Universal!)
  {
    id: 'fletch_oak_war_grip',
    category: 'gear',
    outputTemplateId: 'carved_oak_war_grip',
    reqLevel: 8,
    xp: 82,
    ingredients: [
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Lv.8 Universal fletched grip wraps (+6 ATK/MAG, +3% Crit, +3 Speed).'
  },
  {
    id: 'fletch_hardwood_tower_shield',
    category: 'gear',
    outputTemplateId: 'hardwood_tower_shield',
    reqLevel: 14,
    xp: 138,
    ingredients: [
      { templateId: 'birch_log', quantity: 3 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Lv.14 Knight iron-banded birchwood tower shield (+18 DEF, +95 HP, +6 ATK).'
  },
  {
    id: 'fletch_heartwood_master_grip',
    category: 'gear',
    outputTemplateId: 'heartwood_master_grip',
    reqLevel: 36,
    xp: 295,
    ingredients: [
      { templateId: 'willow_log', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 1 }
    ],
    summary: 'Lv.36 Universal master combat grips (+22 ATK/MAG, +12 DEF, +6% Crit, +5 Speed).'
  },
  {
    id: 'fletch_ashwood_bulwark_shield',
    category: 'gear',
    outputTemplateId: 'ashwood_bulwark_shield',
    reqLevel: 48,
    xp: 390,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Lv.48 Knight mithril-rimmed bulwark shield (Req 85 STR — +58 DEF, +310 HP, +18 ATK).'
  },
  {
    id: 'fletch_plume_iron_arrows',
    category: 'arrows',
    outputTemplateId: 'iron_arrow',
    outputQuantity: 40,
    reqLevel: 18,
    xp: 125,
    ingredients: [
      { templateId: 'birch_log', quantity: 1 },
      { templateId: 'iron_bar', quantity: 1 },
      { templateId: 'plume_feather', quantity: 2 }
    ],
    summary: 'Fletch 40 Iron Arrows using Ranch Plume Feathers for high-yield Bowman resupply.'
  },
  {
    id: 'fletch_flax_mithril_arrows',
    category: 'arrows',
    outputTemplateId: 'mithril_arrow',
    outputQuantity: 50,
    reqLevel: 34,
    xp: 220,
    ingredients: [
      { templateId: 'willow_log', quantity: 1 },
      { templateId: 'mithril_bar', quantity: 1 },
      { templateId: 'plume_feather', quantity: 2 },
      { templateId: 'spun_flax', quantity: 1 }
    ],
    summary: 'Fletch 50 Mithril Arrows bound with Farm Spun Flax & Ranch Plume Feathers.'
  },
  {
    id: 'fletch_plume_starlight_arrows',
    category: 'arrows',
    outputTemplateId: 'starlight_arrow',
    outputQuantity: 60,
    reqLevel: 66,
    xp: 410,
    ingredients: [
      { templateId: 'elderwood_log', quantity: 1 },
      { templateId: 'starlight_bar', quantity: 1 },
      { templateId: 'plume_feather', quantity: 3 },
      { templateId: 'spun_flax', quantity: 2 }
    ],
    summary: 'Fletch 60 Starlight Arrows stabilized with Ranch Plumes & Silverflax lashings.'
  },
  // === DEX-Gated Ranger Progression Quivers (Fletching Bench) ===
  {
    id: 'fletch_briarstalker_quiver',
    category: 'quivers',
    outputTemplateId: 'briarstalker_quiver',
    reqLevel: 10,
    xp: 112,
    ingredients: [
      { templateId: 'pine_log', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Lv.11 Bowman Briarstalker Quiver (Req 24 DEX — Briarstalker set: +15 ATK, +6% Crit, +6 Speed).'
  },
  {
    id: 'fletch_timberland_stalker_quiver',
    category: 'quivers',
    outputTemplateId: 'timberland_stalker_quiver',
    reqLevel: 27,
    xp: 235,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'timberwolf_pelt', quantity: 2 },
      { templateId: 'iron_bar', quantity: 2 }
    ],
    summary: 'Lv.27 Bowman Timberland Stalker Quiver (Req 56 DEX — +32 ATK, +9% Crit, +8 Speed).'
  },
  {
    id: 'fletch_gale_quiver',
    category: 'quivers',
    outputTemplateId: 'gale_quiver',
    reqLevel: 30,
    xp: 295,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'plume_feather', quantity: 4 }
    ],
    summary: 'Lv.30 2nd-Job Bowman Gale Quiver (Req 62 DEX — +37 ATK, +11% Crit, +10 Speed, +92 HP).'
  }
];

export const FLETCHING_RECIPES: FletchingRecipeDef[] = [
  ...EXTRA_FLETCHING_RECIPES,
  ...RAW_SMITHING_RECIPES.filter((r) => FLETCHING_MIGRATED_IDS.has(r.id)).map((r) => ({
    id: r.id,
    category: classifyMigratedFletchingCategory(r.outputTemplateId),
    outputTemplateId: r.outputTemplateId,
    outputQuantity: r.outputQuantity,
    reqLevel: r.reqLevel,
    xp: Math.round(r.xp * 1.5),
    ingredients: r.ingredients,
    summary: r.summary
  }))
].sort((a, b) => a.reqLevel - b.reqLevel);

function classifyMigratedCraftingCategory(outputTemplateId: string): CraftingRecipeDef['category'] {
  if (outputTemplateId.includes('signet') || outputTemplateId.includes('ring')) return 'rings';
  if (
    outputTemplateId.includes('amulet') ||
    outputTemplateId.includes('charm') ||
    outputTemplateId.includes('necklace') ||
    outputTemplateId.includes('diadem')
  ) {
    return 'necklaces';
  }
  if (
    outputTemplateId.includes('robe') ||
    outputTemplateId.includes('runecowl') ||
    outputTemplateId.includes('rune_wraps') ||
    outputTemplateId.includes('apron') ||
    outputTemplateId.includes('mantle') ||
    outputTemplateId.includes('cloak') ||
    outputTemplateId.includes('staff')
  ) {
    return 'robes';
  }
  return 'leather';
}

const EXTRA_CRAFTING_RECIPES: CraftingRecipeDef[] = [
  // Gem Cutting (turns Mining Uncut Gems into faceted Jewels!)
  {
    id: 'craft_cut_sapphire',
    category: 'gems',
    outputTemplateId: 'cut_sapphire',
    reqLevel: 1,
    xp: 48,
    ingredients: [{ templateId: 'uncut_sapphire', quantity: 1 }],
    summary: 'Facet an Uncut Sapphire for Mana Rings & Channeling Necklaces.'
  },
  {
    id: 'craft_cut_emerald',
    category: 'gems',
    outputTemplateId: 'cut_emerald',
    reqLevel: 12,
    xp: 96,
    ingredients: [{ templateId: 'uncut_emerald', quantity: 1 }],
    summary: 'Facet an Uncut Emerald for Hawkeye Rings & Artisan Necklaces.'
  },
  {
    id: 'craft_cut_ruby',
    category: 'gems',
    outputTemplateId: 'cut_ruby',
    reqLevel: 25,
    xp: 175,
    ingredients: [{ templateId: 'uncut_ruby', quantity: 1 }],
    summary: 'Facet an Uncut Ruby for Vanguard Rings & Valor Necklaces.'
  },
  {
    id: 'craft_cut_diamond',
    category: 'gems',
    outputTemplateId: 'cut_diamond',
    reqLevel: 45,
    xp: 290,
    ingredients: [{ templateId: 'uncut_diamond', quantity: 1 }],
    summary: 'Facet an Uncut Diamond for Bulwark Rings & Sovereign Necklaces.'
  },
  {
    id: 'craft_cut_starlight_opal',
    category: 'gems',
    outputTemplateId: 'cut_starlight_opal',
    reqLevel: 75,
    xp: 485,
    ingredients: [{ templateId: 'uncut_starlight_opal', quantity: 1 }],
    summary: 'Facet an Uncut Starlight Opal for astral endgame Rings & Necklaces.'
  },
  {
    id: 'craft_cut_obsidian_heart',
    category: 'gems',
    outputTemplateId: 'cut_obsidian_heart',
    reqLevel: 120,
    xp: 780,
    ingredients: [{ templateId: 'uncut_obsidian_heart', quantity: 1 }],
    summary: 'Facet an Uncut Obsidian Heart for mythic Caldera jewelry.'
  },

  // Rings & Necklaces for ALL Classes (Smithing Bars + Cut Gems!)
  {
    id: 'craft_sapphire_mana_ring',
    category: 'rings',
    outputTemplateId: 'sapphire_mana_ring',
    reqLevel: 5,
    xp: 74,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 1 },
      { templateId: 'cut_sapphire', quantity: 1 }
    ],
    summary: 'Lv.5 Ring (+6 Magic, +32 Max MP, +2% Crit — scales with Crafting Milestones).'
  },
  {
    id: 'craft_sapphire_channel_amulet',
    category: 'necklaces',
    outputTemplateId: 'sapphire_channel_amulet',
    reqLevel: 5,
    xp: 86,
    ingredients: [
      { templateId: 'bronze_bar', quantity: 1 },
      { templateId: 'cut_sapphire', quantity: 1 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Lv.5 Necklace (+8 Magic, +44 Max MP, +4 DEF, +2% Crit).'
  },
  {
    id: 'craft_emerald_hawkeye_ring',
    category: 'rings',
    outputTemplateId: 'emerald_hawkeye_ring',
    reqLevel: 14,
    xp: 145,
    ingredients: [
      { templateId: 'iron_bar', quantity: 1 },
      { templateId: 'cut_emerald', quantity: 1 }
    ],
    summary: 'Lv.14 Ring (+11 ATK, +4% Crit, +4 Speed — prized by Bowmen & crit builds).'
  },
  {
    id: 'craft_emerald_artisan_necklace',
    category: 'necklaces',
    outputTemplateId: 'emerald_artisan_necklace',
    reqLevel: 14,
    xp: 168,
    ingredients: [
      { templateId: 'iron_bar', quantity: 1 },
      { templateId: 'cut_emerald', quantity: 1 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Lv.14 Universal Necklace (+9 ATK/MAG, +58 HP, +4 Speed, +3% Crit).'
  },
  {
    id: 'craft_ruby_vanguard_ring',
    category: 'rings',
    outputTemplateId: 'ruby_vanguard_ring',
    reqLevel: 26,
    xp: 255,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Lv.26 Ring (+18 ATK, +14 DEF, +115 HP, +4% Crit — prized by Knights & bruisers).'
  },
  {
    id: 'craft_ruby_valor_amulet',
    category: 'necklaces',
    outputTemplateId: 'ruby_valor_amulet',
    reqLevel: 26,
    xp: 290,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 },
      { templateId: 'timberwolf_pelt', quantity: 1 }
    ],
    summary: 'Lv.26 Universal Necklace (+21 ATK, +16 MAG, +16 DEF, +135 HP, +5% Crit).'
  },
  {
    id: 'craft_diamond_bulwark_ring',
    category: 'rings',
    outputTemplateId: 'diamond_bulwark_ring',
    reqLevel: 46,
    xp: 430,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Lv.46 Universal Ring (+32 ATK/MAG, +28 DEF, +215 HP, +6% Crit).'
  },
  {
    id: 'craft_diamond_sovereign_amulet',
    category: 'necklaces',
    outputTemplateId: 'diamond_sovereign_amulet',
    reqLevel: 46,
    xp: 485,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Lv.46 Universal Necklace (+38 ATK/MAG, +32 DEF, +255 HP, +140 MP, +7% Crit).'
  },
  {
    id: 'craft_starlight_opal_ring',
    category: 'rings',
    outputTemplateId: 'starlight_opal_ring',
    reqLevel: 76,
    xp: 720,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'cut_starlight_opal', quantity: 1 }
    ],
    summary: 'Lv.76 Universal Ring (+58 ATK/MAG, +36 DEF, +220 MP, +9% Crit, +7 Speed).'
  },
  {
    id: 'craft_starlight_opal_necklace',
    category: 'necklaces',
    outputTemplateId: 'starlight_opal_necklace',
    reqLevel: 76,
    xp: 810,
    ingredients: [
      { templateId: 'starlight_bar', quantity: 2 },
      { templateId: 'cut_starlight_opal', quantity: 1 },
      { templateId: 'pure_rune_essence', quantity: 2 }
    ],
    summary: 'Lv.76 Universal Necklace (+66 ATK/MAG, +44 DEF, +410 HP, +265 MP, +10% Crit).'
  },
  {
    id: 'craft_obsidian_heart_ring',
    category: 'rings',
    outputTemplateId: 'obsidian_heart_ring',
    reqLevel: 122,
    xp: 1120,
    ingredients: [
      { templateId: 'magma_bar', quantity: 2 },
      { templateId: 'cut_obsidian_heart', quantity: 1 }
    ],
    summary: 'Lv.122 Endgame Ring (+96 ATK/MAG, +62 DEF, +560 HP, +13% Crit, +9 Speed).'
  },
  {
    id: 'craft_obsidian_heart_amulet',
    category: 'necklaces',
    outputTemplateId: 'obsidian_heart_amulet',
    reqLevel: 122,
    xp: 1280,
    ingredients: [
      { templateId: 'magma_bar', quantity: 2 },
      { templateId: 'cut_obsidian_heart', quantity: 1 },
      { templateId: 'caldera_rune_essence', quantity: 2 }
    ],
    summary: 'Lv.122 Mythic Endgame Necklace (+108 ATK/MAG, +72 DEF, +680 HP, +390 MP, +14% Crit).'
  },

  // Universal Leather Boots, Gloves & Silk Mantle (gives Knights & all classes direct armor pieces from Crafting!)
  {
    id: 'craft_boarhide_warboots',
    category: 'leather',
    outputTemplateId: 'boarhide_warboots',
    reqLevel: 8,
    xp: 78,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Lv.8 Universal stitched boarhide boots (+9 DEF, +46 HP, +3 Speed).'
  },
  {
    id: 'craft_wolfhide_gauntlets',
    category: 'leather',
    outputTemplateId: 'wolfhide_gauntlets',
    reqLevel: 16,
    xp: 152,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 2 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Lv.16 Universal wolf-pelt battle gloves (+12 ATK/MAG/DEF, +72 HP, +4% Crit).'
  },
  {
    id: 'craft_starlight_silk_cloak',
    category: 'robes',
    outputTemplateId: 'starlight_silk_cloak',
    reqLevel: 70,
    xp: 620,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 4 },
      { templateId: 'starlight_bar', quantity: 1 },
      { templateId: 'pure_rune_essence', quantity: 2 }
    ],
    summary: 'Lv.70 Universal woven starlight cape (+48 ATK/MAG, +42 DEF, +330 HP, +185 MP).'
  },
  {
    id: 'craft_shepherd_wool_cloak',
    category: 'robes',
    outputTemplateId: 'shepherd_wool_cloak',
    reqLevel: 12,
    xp: 120,
    ingredients: [
      { templateId: 'soft_wool', quantity: 3 },
      { templateId: 'spun_flax', quantity: 2 }
    ],
    summary: 'Lv.12 Universal pasture-wool cloak (+11 DEF, +65 HP, +25 MP, +3 Speed).'
  },
  {
    id: 'craft_wayfarer_stride_boots',
    category: 'leather',
    outputTemplateId: 'wayfarer_stride_boots',
    reqLevel: 14,
    xp: 145,
    ingredients: [
      { templateId: 'wayfarer_mark', quantity: 3 },
      { templateId: 'soft_wool', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Lv.14 Universal Wayfarer trail boots (+14 DEF, +75 HP, +8 Speed, +4% Crit).'
  },
  // Era 2 Frontier & Crypts Crafting Gear (Lv.22, 29, 33, 37)
  {
    id: 'craft_frontier_tracker_boots',
    category: 'leather',
    outputTemplateId: 'frontier_tracker_boots',
    reqLevel: 22,
    xp: 225,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'wayfarer_mark', quantity: 2 }
    ],
    summary: 'Lv.22 Universal Frontier patrol boots (+18 DEF, +105 HP, +9 Speed, +5% Crit).'
  },
  {
    id: 'craft_barrow_silk_gloves',
    category: 'robes',
    outputTemplateId: 'barrow_silk_gloves',
    reqLevel: 29,
    xp: 295,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'spun_flax', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Lv.29 Universal Barrow-Silk battle gloves (+16 ATK, +20 MAG, +15 DEF, +85 MP, +6% Crit).'
  },
  {
    id: 'craft_ironfang_raider_cloak',
    category: 'leather',
    outputTemplateId: 'ironfang_raider_cloak',
    reqLevel: 33,
    xp: 340,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 4 },
      { templateId: 'soft_wool', quantity: 2 },
      { templateId: 'mithril_bar', quantity: 1 }
    ],
    summary: 'Lv.33 Universal Ironfang Raider cloak (+22 ATK, +18 MAG, +22 DEF, +155 HP, +6 Speed, +5% Crit).'
  },
  {
    id: 'craft_catacomb_ruby_circlet',
    category: 'robes',
    outputTemplateId: 'catacomb_ruby_circlet',
    reqLevel: 37,
    xp: 385,
    ingredients: [
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 },
      { templateId: 'rune_essence', quantity: 4 }
    ],
    summary: 'Lv.37 Universal Catacomb Ruby circlet (+20 ATK, +26 MAG, +24 DEF, +165 HP, +110 MP, +7% Crit).'
  },
  {
    id: 'craft_emberfleece_mantle',
    category: 'robes',
    outputTemplateId: 'emberfleece_mantle',
    reqLevel: 46,
    xp: 410,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'spun_flax', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 2 }
    ],
    summary: 'Lv.46 Universal Ember Ram mantle (+34 ATK/MAG, +32 DEF, +220 HP, +5% Crit).'
  },
  {
    id: 'craft_starlight_alpaca_cloak',
    category: 'robes',
    outputTemplateId: 'starlight_alpaca_cloak',
    reqLevel: 88,
    xp: 780,
    ingredients: [
      { templateId: 'starlight_fleece', quantity: 4 },
      { templateId: 'starlight_lotus', quantity: 2 },
      { templateId: 'starlight_bar', quantity: 2 }
    ],
    summary: 'Lv.88 Universal Starlight Alpaca cloak (+64 ATK/MAG, +58 DEF, +440 HP, +210 MP, +8% Crit).'
  },
  // === INT-Gated Mage Robe & Wizard Hat Tailoring (Era 1: Lv.2–9) ===
  {
    id: 'craft_starthread_novice_hat',
    category: 'robes',
    outputTemplateId: 'starthread_novice_hat',
    reqLevel: 2,
    xp: 44,
    ingredients: [
      { templateId: 'spun_flax', quantity: 2 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Lv.3 Wizard pointed hat (Req 8 INT — Starthread Novice set: +8 MAG, +32 MP, +2% Crit).'
  },
  {
    id: 'craft_starthread_novice_robe',
    category: 'robes',
    outputTemplateId: 'starthread_novice_robe',
    reqLevel: 2,
    xp: 56,
    ingredients: [
      { templateId: 'spun_flax', quantity: 3 },
      { templateId: 'soft_wool', quantity: 2 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Lv.3 Wizard floating linen robe (Req 8 INT — Starthread Novice set: +10 MAG, +44 MP, +7 DEF).'
  },
  {
    id: 'craft_starthread_novice_slippers',
    category: 'robes',
    outputTemplateId: 'starthread_novice_slippers',
    reqLevel: 2,
    xp: 42,
    ingredients: [
      { templateId: 'spun_flax', quantity: 2 },
      { templateId: 'rune_essence', quantity: 1 }
    ],
    summary: 'Lv.3 Wizard caster slippers (Req 8 INT — Starthread Novice set: +6 MAG, +24 MP, +3 Speed).'
  },
  {
    id: 'craft_oak_rune_vestment',
    category: 'robes',
    outputTemplateId: 'oak_rune_vestment',
    reqLevel: 6,
    xp: 78,
    ingredients: [
      { templateId: 'oak_log', quantity: 2 },
      { templateId: 'spun_flax', quantity: 2 },
      { templateId: 'rune_essence', quantity: 3 }
    ],
    summary: 'Lv.5 Runewoven Acolyte floating robe (Req 12 INT — completes Runewoven Acolyte set: +13 MAG, +56 MP).'
  },
  {
    id: 'craft_leysilk_scholar_hat',
    category: 'robes',
    outputTemplateId: 'leysilk_scholar_hat',
    reqLevel: 8,
    xp: 98,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'rune_essence', quantity: 3 },
      { templateId: 'cut_sapphire', quantity: 1 }
    ],
    summary: 'Lv.8 Wizard pointed scholar hat (Req 18 INT — Leysilk Scholar set: +15 MAG, +58 MP, +4% Crit).'
  },
  {
    id: 'craft_leysilk_scholar_robe',
    category: 'robes',
    outputTemplateId: 'leysilk_scholar_robe',
    reqLevel: 9,
    xp: 118,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'spun_flax', quantity: 2 },
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'cut_sapphire', quantity: 1 }
    ],
    summary: 'Lv.8 Wizard floating silk robe (Req 18 INT — Leysilk Scholar set: +19 MAG, +78 MP, +13 DEF).'
  },
  {
    id: 'craft_leysilk_scholar_gloves',
    category: 'robes',
    outputTemplateId: 'leysilk_scholar_gloves',
    reqLevel: 8,
    xp: 90,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'rune_essence', quantity: 2 }
    ],
    summary: 'Lv.8 Wizard casting gloves (Req 18 INT — Leysilk Scholar set: +12 MAG, +44 MP, +4% Crit).'
  },
  {
    id: 'craft_leysilk_scholar_slippers',
    category: 'robes',
    outputTemplateId: 'leysilk_scholar_slippers',
    reqLevel: 8,
    xp: 88,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'spun_flax', quantity: 2 }
    ],
    summary: 'Lv.8 Wizard silk slippers (Req 18 INT — Leysilk Scholar set: +8 MAG, +34 MP, +5 Speed).'
  },
  // === INT-Gated 1st-Job & 2nd-Job Mage Robe Tailoring (Crafting Bench: Robes, Lv.13–30) ===
  {
    id: 'craft_astral_weaver_hat',
    category: 'robes',
    outputTemplateId: 'astral_weaver_hat',
    reqLevel: 13,
    xp: 155,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'cut_emerald', quantity: 1 }
    ],
    summary: 'Lv.13 Wizard 1st-Job spire hat (Req 28 INT — Astral Weaver set: +16 MAG, +68 MP, +4% Crit).'
  },
  {
    id: 'craft_astral_weaver_robe',
    category: 'robes',
    outputTemplateId: 'astral_weaver_robe',
    reqLevel: 14,
    xp: 185,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 4 },
      { templateId: 'soft_wool', quantity: 3 },
      { templateId: 'rune_essence', quantity: 5 },
      { templateId: 'cut_emerald', quantity: 1 }
    ],
    summary: 'Lv.13 Wizard 1st-Job floating robe (Req 28 INT — Astral Weaver set: +20 MAG, +94 MP, +21 DEF).'
  },
  {
    id: 'craft_astral_weaver_wraps',
    category: 'robes',
    outputTemplateId: 'astral_weaver_wraps',
    reqLevel: 13,
    xp: 145,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'frost_rune', quantity: 2 }
    ],
    summary: 'Lv.13 Wizard 1st-Job spellwraps (Req 28 INT — Astral Weaver set: +14 MAG, +54 MP, +4% Crit).'
  },
  {
    id: 'craft_astral_weaver_boots',
    category: 'robes',
    outputTemplateId: 'astral_weaver_boots',
    reqLevel: 13,
    xp: 142,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'soft_wool', quantity: 2 },
      { templateId: 'rune_essence', quantity: 3 }
    ],
    summary: 'Lv.13 Wizard 1st-Job caster treads (Req 28 INT — Astral Weaver set: +12 MAG, +44 MP, +6 Speed).'
  },
  {
    id: 'craft_starlight_arcana_hat',
    category: 'robes',
    outputTemplateId: 'starlight_arcana_hat',
    reqLevel: 16,
    xp: 215,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'starlight_stone', quantity: 2 },
      { templateId: 'rune_essence', quantity: 5 },
      { templateId: 'cut_emerald', quantity: 1 }
    ],
    summary: 'Lv.16 Wizard celestial hat (Req 34 INT — Starlight Arcana set: +22 MAG, +88 MP, +5% Crit).'
  },
  {
    id: 'craft_starlight_arcana_robe',
    category: 'robes',
    outputTemplateId: 'starlight_arcana_robe',
    reqLevel: 16,
    xp: 255,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 4 },
      { templateId: 'starlight_stone', quantity: 2 },
      { templateId: 'rune_essence', quantity: 6 },
      { templateId: 'blightwood_heartcore', quantity: 1 }
    ],
    summary: 'Lv.16 Wizard celestial floating robe (Req 34 INT — Starlight Arcana set: +26 MAG, +118 MP, +26 DEF).'
  },
  {
    id: 'craft_hexweave_hood',
    category: 'robes',
    outputTemplateId: 'hexweave_hood',
    reqLevel: 26,
    xp: 230,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'astral_rune', quantity: 2 }
    ],
    summary: 'Lv.26 Caster Shamanic Hexweave Hood (Req 54 INT — +30 MAG, +95 MP, +7% Crit).'
  },
  {
    id: 'craft_hexweave_mantle',
    category: 'robes',
    outputTemplateId: 'hexweave_mantle',
    reqLevel: 26,
    xp: 265,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'emberroot', quantity: 3 },
      { templateId: 'astral_rune', quantity: 3 }
    ],
    summary: 'Lv.26 Caster Shamanic Hexweave Mantle (Req 54 INT — +38 MAG, +135 MP, +22 DEF).'
  },
  {
    id: 'craft_hexweave_grasp',
    category: 'robes',
    outputTemplateId: 'hexweave_grasp',
    reqLevel: 26,
    xp: 220,
    ingredients: [
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'astral_rune', quantity: 2 }
    ],
    summary: 'Lv.26 Caster Shamanic Hexweave Grasp (Req 54 INT — +28 MAG, +75 MP, +8% Crit).'
  },
  {
    id: 'craft_archmage_spire_hat',
    category: 'robes',
    outputTemplateId: 'archmage_spire_hat',
    reqLevel: 30,
    xp: 295,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'cut_ruby', quantity: 1 },
      { templateId: 'solar_rune', quantity: 3 }
    ],
    summary: 'Lv.30 2nd-Job Archmage spire hat (Req 66 INT — Archmage Spire set: +28 MAG, +118 MP, +6% Crit).'
  },
  {
    id: 'craft_archmage_spire_robe',
    category: 'robes',
    outputTemplateId: 'archmage_spire_robe',
    reqLevel: 30,
    xp: 355,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 4 },
      { templateId: 'spider_silk_spool', quantity: 4 },
      { templateId: 'cut_ruby', quantity: 2 },
      { templateId: 'solar_rune', quantity: 4 },
      { templateId: 'archlich_phylactery_core', quantity: 1 }
    ],
    summary: 'Lv.30 2nd-Job Archmage floating robe (Req 66 INT — Archmage Spire set: +36 MAG, +165 MP, +32 DEF).'
  },
  {
    id: 'craft_archmage_spire_gloves',
    category: 'robes',
    outputTemplateId: 'archmage_spire_gloves',
    reqLevel: 30,
    xp: 270,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'astral_rune', quantity: 3 }
    ],
    summary: 'Lv.30 2nd-Job Archmage casting cuffs (Req 66 INT — Archmage Spire set: +26 MAG, +92 MP, +6% Crit).'
  },
  {
    id: 'craft_archmage_spire_boots',
    category: 'robes',
    outputTemplateId: 'archmage_spire_boots',
    reqLevel: 30,
    xp: 265,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'soft_wool', quantity: 3 },
      { templateId: 'solar_rune', quantity: 2 }
    ],
    summary: 'Lv.30 2nd-Job Archmage levitation slippers (Req 66 INT — Archmage Spire set: +24 MAG, +85 MP, +6 Speed).'
  },
  // === DEX-Gated Ranger Leather & Brigandine Tailoring (Crafting Bench: Leather, Lv.2–48) ===
  {
    id: 'craft_meadowscout_hood',
    category: 'leather',
    outputTemplateId: 'meadowscout_hood',
    reqLevel: 2,
    xp: 44,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'spun_flax', quantity: 1 }
    ],
    summary: 'Lv.3 Ranger boarhide hood (Req 8 DEX — Meadowscout set: +5 ATK, +5 DEF, +22 HP, +2% Crit).'
  },
  {
    id: 'craft_meadowscout_jerkin',
    category: 'leather',
    outputTemplateId: 'meadowscout_jerkin',
    reqLevel: 2,
    xp: 56,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 3 },
      { templateId: 'spun_flax', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Lv.3 Ranger stitched jerkin (Req 8 DEX — Meadowscout set: +6 ATK, +8 DEF, +34 HP, +2 Speed).'
  },
  {
    id: 'craft_meadowscout_treads',
    category: 'leather',
    outputTemplateId: 'meadowscout_treads',
    reqLevel: 2,
    xp: 42,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'oak_log', quantity: 1 }
    ],
    summary: 'Lv.3 Ranger tracking boots (Req 8 DEX — Meadowscout set: +4 ATK, +5 DEF, +3 Speed).'
  },
  {
    id: 'craft_briarstalker_hood',
    category: 'leather',
    outputTemplateId: 'briarstalker_hood',
    reqLevel: 9,
    xp: 98,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'bronze_bar', quantity: 1 }
    ],
    summary: 'Lv.9 Ranger Briarstalker Hood (Req 20 DEX — Briarstalker set: +8 ATK, +11 DEF, +4% Crit).'
  },
  {
    id: 'craft_briarstalker_boots',
    category: 'leather',
    outputTemplateId: 'briarstalker_boots',
    reqLevel: 9,
    xp: 92,
    ingredients: [
      { templateId: 'coarse_boar_hide', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 2 }
    ],
    summary: 'Lv.9 Ranger Briarstalker Boots (Req 20 DEX — Briarstalker set: +10 DEF, +7 Speed, +3% Crit).'
  },
  {
    id: 'craft_thornwood_ranger_hood',
    category: 'leather',
    outputTemplateId: 'thornwood_ranger_hood',
    reqLevel: 13,
    xp: 155,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Lv.13 1st-Job Ranger hood (Req 28 DEX — Thornwood Ranger set: +15 ATK, +16 DEF, +5% Crit).'
  },
  {
    id: 'craft_thornwood_ranger_brigandine',
    category: 'leather',
    outputTemplateId: 'thornwood_ranger_brigandine',
    reqLevel: 14,
    xp: 185,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'spider_silk_spool', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'birch_log', quantity: 2 }
    ],
    summary: 'Lv.13 1st-Job Ranger brigandine (Req 28 DEX — Thornwood Ranger set: +19 ATK, +24 DEF, +96 HP).'
  },
  {
    id: 'craft_thornwood_ranger_bracers',
    category: 'leather',
    outputTemplateId: 'thornwood_ranger_bracers',
    reqLevel: 13,
    xp: 145,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 2 },
      { templateId: 'spider_silk_spool', quantity: 2 },
      { templateId: 'cut_emerald', quantity: 1 }
    ],
    summary: 'Lv.13 1st-Job Ranger draw bracers (Req 28 DEX — Thornwood Ranger set: +14 ATK, +4% Crit, +5 Speed).'
  },
  {
    id: 'craft_thornwood_ranger_boots',
    category: 'leather',
    outputTemplateId: 'thornwood_ranger_boots',
    reqLevel: 13,
    xp: 142,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 2 },
      { templateId: 'iron_bar', quantity: 1 },
      { templateId: 'birch_log', quantity: 2 }
    ],
    summary: 'Lv.13 1st-Job Ranger stalker boots (Req 28 DEX — Thornwood Ranger set: +12 ATK, +12 DEF, +5 Speed).'
  },
  {
    id: 'craft_timberland_stalker_cap',
    category: 'leather',
    outputTemplateId: 'timberland_stalker_cap',
    reqLevel: 26,
    xp: 225,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'willow_log', quantity: 2 }
    ],
    summary: 'Lv.27 Ranger Timberland Stalker Cap (Req 56 DEX — +28 ATK, +18 DEF, +8% Crit, +6 Speed).'
  },
  {
    id: 'craft_timberland_stalker_jerkin',
    category: 'leather',
    outputTemplateId: 'timberland_stalker_jerkin',
    reqLevel: 27,
    xp: 265,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 4 },
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'iron_bar', quantity: 3 },
      { templateId: 'willow_log', quantity: 2 }
    ],
    summary: 'Lv.27 Ranger Timberland Stalker Jerkin (Req 56 DEX — +34 ATK, +30 DEF, +180 HP, +7% Crit).'
  },
  {
    id: 'craft_timberland_stalker_treads',
    category: 'leather',
    outputTemplateId: 'timberland_stalker_treads',
    reqLevel: 26,
    xp: 220,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'iron_bar', quantity: 1 }
    ],
    summary: 'Lv.27 Ranger Timberland Stalker Treads (Req 56 DEX — +24 ATK, +18 DEF, +8 Speed).'
  },
  {
    id: 'craft_windrider_marksman_hood',
    category: 'leather',
    outputTemplateId: 'windrider_marksman_hood',
    reqLevel: 30,
    xp: 295,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Lv.30 2nd-Job Ranger hood (Req 66 DEX — Windrider Marksman set: +28 ATK, +24 DEF, +7% Crit).'
  },
  {
    id: 'craft_windrider_marksman_brigandine',
    category: 'leather',
    outputTemplateId: 'windrider_marksman_brigandine',
    reqLevel: 30,
    xp: 355,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 4 },
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'cut_ruby', quantity: 2 },
      { templateId: 'warlord_ironfang_core', quantity: 1 }
    ],
    summary: 'Lv.30 2nd-Job Ranger brigandine (Req 66 DEX — Windrider Marksman set: +36 ATK, +38 DEF, +210 HP).'
  },
  {
    id: 'craft_windrider_marksman_bracers',
    category: 'leather',
    outputTemplateId: 'windrider_marksman_bracers',
    reqLevel: 30,
    xp: 270,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'willow_log', quantity: 2 }
    ],
    summary: 'Lv.30 2nd-Job Ranger gale bracers (Req 66 DEX — Windrider Marksman set: +26 ATK, +8% Crit, +7 Speed).'
  },
  {
    id: 'craft_windrider_marksman_boots',
    category: 'leather',
    outputTemplateId: 'windrider_marksman_boots',
    reqLevel: 30,
    xp: 265,
    ingredients: [
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'ember_fleece', quantity: 2 },
      { templateId: 'mithril_bar', quantity: 2 }
    ],
    summary: 'Lv.30 2nd-Job Ranger stride boots (Req 66 DEX — Windrider Marksman set: +24 ATK, +24 DEF, +10 Speed).'
  },
  {
    id: 'craft_cinderstalker_hood',
    category: 'leather',
    outputTemplateId: 'cinderstalker_hood',
    reqLevel: 46,
    xp: 380,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'emberroot', quantity: 3 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Lv.48 Era 3 Ranger hood (Req 85 DEX — Cinderstalker set: +52 ATK, +36 DEF, +9% Crit).'
  },
  {
    id: 'craft_cinderstalker_vest',
    category: 'leather',
    outputTemplateId: 'cinderstalker_vest',
    reqLevel: 48,
    xp: 445,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 4 },
      { templateId: 'timberwolf_pelt', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 3 },
      { templateId: 'emberroot', quantity: 4 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Lv.48 Era 3 Ranger vest (Req 85 DEX — Cinderstalker set: +64 ATK, +52 DEF, +260 HP).'
  },
  {
    id: 'craft_cinderstalker_treads',
    category: 'leather',
    outputTemplateId: 'cinderstalker_treads',
    reqLevel: 46,
    xp: 365,
    ingredients: [
      { templateId: 'ember_fleece', quantity: 3 },
      { templateId: 'mithril_bar', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Lv.48 Era 3 Ranger treads (Req 85 DEX — Cinderstalker set: +48 ATK, +40 DEF, +11 Speed).'
  }
];

export const CRAFTING_RECIPES: CraftingRecipeDef[] = [
  ...EXTRA_CRAFTING_RECIPES,
  ...RAW_SMITHING_RECIPES.filter((r) => CRAFTING_MIGRATED_IDS.has(r.id)).map((r) => ({
    id: r.id,
    category: classifyMigratedCraftingCategory(r.outputTemplateId),
    outputTemplateId: r.outputTemplateId,
    outputQuantity: r.outputQuantity,
    reqLevel: r.reqLevel,
    xp: Math.round(r.xp * 1.5),
    ingredients: r.ingredients,
    summary: r.summary
  }))
].sort((a, b) => a.reqLevel - b.reqLevel);

const MIGRATED_RUNECRAFTING_RECIPES: RunecraftingRecipeDef[] = RAW_SMITHING_RECIPES.filter((r) =>
  RUNECRAFTING_MIGRATED_IDS.has(r.id)
).map((r) => ({
  id: r.id,
  outputTemplateId: r.outputTemplateId,
  outputQuantity: r.outputQuantity,
  reqLevel: r.reqLevel,
  xp: Math.round(r.xp * 1.4),
  ingredients: r.ingredients,
  summary: r.summary
}));

export interface HerbPatchTierDef {
  tierId: string;
  name: string;
  herbTemplateId: string;
  reqLevel: number;
  xp: number;
  respawnMs: number;
  accentColor: string;
}

export interface HerbloreRecipeDef {
  id: string;
  outputTemplateId: string;
  outputQuantity?: number;
  reqLevel: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

export interface RuneEssenceTierDef {
  tierId: string;
  name: string;
  essenceTemplateId: string;
  yieldMin: number;
  yieldMax: number;
  reqLevel: number;
  xp: number;
  respawnMs: number;
  accentColor: string;
}

export interface RunecraftingRecipeDef {
  id: string;
  outputTemplateId: string;
  outputQuantity?: number;
  reqLevel: number;
  xp: number;
  ingredients: Array<{ templateId: string; quantity: number }>;
  summary: string;
}

export const HERB_PATCH_TIERS: Record<string, HerbPatchTierDef> = {
  sunleaf_patch: {
    tierId: 'sunleaf_patch',
    name: 'Sunleaf Herb Patch',
    herbTemplateId: 'sunleaf_herb',
    reqLevel: 1,
    xp: 26,
    respawnMs: 14_000,
    accentColor: '#86efac'
  },
  moonpetal_patch: {
    tierId: 'moonpetal_patch',
    name: 'Moonpetal Bloom',
    herbTemplateId: 'moonpetal_leaf',
    reqLevel: 12,
    xp: 60,
    respawnMs: 18_000,
    accentColor: '#7dd3fc'
  },
  emberroot_patch: {
    tierId: 'emberroot_patch',
    name: 'Emberroot Cluster',
    herbTemplateId: 'emberroot',
    reqLevel: 25,
    xp: 112,
    respawnMs: 20_000,
    accentColor: '#fb923c'
  },
  saffron_patch: {
    tierId: 'saffron_patch',
    name: 'Desert Saffron Tuft',
    herbTemplateId: 'desert_saffron',
    reqLevel: 62,
    xp: 230,
    respawnMs: 22_000,
    accentColor: '#facc15'
  },
  frostbloom_patch: {
    tierId: 'frostbloom_patch',
    name: 'Frostbloom Blossom',
    herbTemplateId: 'frostbloom',
    reqLevel: 84,
    xp: 325,
    respawnMs: 25_000,
    accentColor: '#a5f3fc'
  },
  emberbloom_patch: {
    tierId: 'emberbloom_patch',
    name: 'Emberbloom Caldera Blossom',
    herbTemplateId: 'emberbloom_herb',
    reqLevel: 122,
    xp: 495,
    respawnMs: 26_000,
    accentColor: '#f97316'
  }
};

const RAW_HERBLORE_RECIPES: HerbloreRecipeDef[] = [
  {
    id: 'brew_mana_potion',
    outputTemplateId: 'mana_potion',
    outputQuantity: 2,
    reqLevel: 1,
    xp: 28,
    ingredients: [{ templateId: 'sunleaf_herb', quantity: 2 }],
    summary: 'Brew 2 Sapphire Mana Potions (+60 MP instantly — bind to your MP Quickslot E!).'
  },
  {
    id: 'brew_elixir_might',
    outputTemplateId: 'elixir_might',
    reqLevel: 1,
    xp: 32,
    ingredients: [{ templateId: 'sunleaf_herb', quantity: 2 }],
    summary: 'Stat-buff Elixir (+12 ATK & +6% Crit Chance for 90s). Drink straight from your Bag!'
  },
  {
    id: 'brew_swiftfoot_tonic',
    outputTemplateId: 'swiftfoot_trail_brew',
    reqLevel: 3,
    xp: 42,
    ingredients: [
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'sunberry_cluster', quantity: 1 }
    ],
    summary: 'Brisk road-runner brew granting +16% Move Speed for 8 min.'
  },
  {
    id: 'brew_tonic_prospector',
    outputTemplateId: 'tonic_prospector',
    reqLevel: 5,
    xp: 56,
    ingredients: [
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'slime_gel_vial', quantity: 1 }
    ],
    summary: '+15% Gather Speed & +18% Double Harvest across all gathering skills for 10 min! Stacks with Food.'
  },
  {
    id: 'brew_stonehide_brew',
    outputTemplateId: 'stonehide_draught',
    reqLevel: 7,
    xp: 64,
    ingredients: [
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'quarry_tin_ore', quantity: 1 }
    ],
    summary: 'Mineral-infused ward draught granting +12 DEF & a 100 HP Protective Shield for 6 min.'
  },
  {
    id: 'brew_scholars_tea',
    outputTemplateId: 'aldous_scholar_tea',
    reqLevel: 9,
    xp: 74,
    ingredients: [
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'golden_wheat', quantity: 1 }
    ],
    summary: 'Valenhold Library study tea granting +15% Combat & Skill XP for 10 min.'
  },
  {
    id: 'brew_anointed_briar_oil',
    outputTemplateId: 'anointed_briar_ward_oil',
    reqLevel: 11,
    xp: 88,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Consecrated Briarwood oil granting +14 ATK/MAG, +8% Crit & 120 HP Shield for 8 min.'
  },
  {
    id: 'brew_elixir_arcana',
    outputTemplateId: 'elixir_arcana',
    reqLevel: 12,
    xp: 72,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 }
    ],
    summary: '+14 MAG & +12 MP/2s Regen for 90s.'
  },
  {
    id: 'brew_heartland_gather_draught',
    outputTemplateId: 'heartland_gather_draught',
    reqLevel: 14,
    xp: 108,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'spun_flax', quantity: 1 }
    ],
    summary: 'Master gatherer brew granting +18% Gather Speed & +20% Double Harvest for 12 min.'
  },
  {
    id: 'brew_cleanse_draught',
    outputTemplateId: 'cleanse_draught',
    outputQuantity: 2,
    reqLevel: 16,
    xp: 86,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 }
    ],
    summary: 'Purges Poison, Burn & Chill, heals 120 HP, and grants 3s Purity Ward.'
  },
  {
    id: 'brew_elixir_venomguard',
    outputTemplateId: 'elixir_venomguard',
    reqLevel: 20,
    xp: 110,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'spider_silk_spool', quantity: 1 }
    ],
    summary: 'Cleanses debuffs, heals 130 HP, and grants +14 DEF, +10% Crit & +14% Move Speed for 10 min!'
  },
  {
    id: 'brew_frontier_march_tonic',
    outputTemplateId: 'frontier_march_tonic',
    reqLevel: 24,
    xp: 122,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 }
    ],
    summary: 'Brisk Frontier scout brew granting +18% Move Speed & +16% Gather Speed for 10 min.'
  },
  {
    id: 'brew_elixir_ironbark',
    outputTemplateId: 'elixir_ironbark',
    reqLevel: 26,
    xp: 128,
    ingredients: [
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'sunleaf_herb', quantity: 1 }
    ],
    summary: '+18 DEF & +12 HP/2s Regen for 90s.'
  },
  {
    id: 'brew_ironfang_battle_draught',
    outputTemplateId: 'ironfang_battle_draught',
    reqLevel: 28,
    xp: 145,
    ingredients: [
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 }
    ],
    summary: 'Fiery warfront brew granting +16 ATK/MAG & +10% Crit for 10 min.'
  },
  {
    id: 'brew_greater_health_potion',
    outputTemplateId: 'greater_health_potion',
    outputQuantity: 2,
    reqLevel: 32,
    xp: 155,
    ingredients: [
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 }
    ],
    summary: 'Brew 2 Greater Crimson Potions (+220 HP instantly).'
  },
  {
    id: 'brew_greater_mana_potion',
    outputTemplateId: 'greater_mana_potion',
    outputQuantity: 2,
    reqLevel: 32,
    xp: 155,
    ingredients: [{ templateId: 'moonpetal_leaf', quantity: 2 }],
    summary: 'Brew 2 Greater Azure Potions (+165 MP instantly).'
  },
  {
    id: 'brew_barrow_purifier_elixir',
    outputTemplateId: 'barrow_purifier_elixir',
    reqLevel: 35,
    xp: 174,
    ingredients: [
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 }
    ],
    summary: 'Restores 165 HP and grants +18 DEF, 160 HP Shield & +12 HP/2s Regen for 10 min.'
  },
  {
    id: 'brew_crypt_sage_infusion',
    outputTemplateId: 'crypt_sage_infusion',
    reqLevel: 38,
    xp: 188,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 2 },
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 }
    ],
    summary: 'Restores 125 MP and grants +20 MAG, +18% Combat & Skill XP & +16 MP/2s Regen for 12 min.'
  },
  {
    id: 'brew_elixir_scholar',
    outputTemplateId: 'elixir_scholar',
    reqLevel: 42,
    xp: 195,
    ingredients: [
      { templateId: 'moonpetal_leaf', quantity: 2 },
      { templateId: 'emberroot', quantity: 1 }
    ],
    summary: '+25% Character & Skill XP for 120s! Stacks with combat Elixirs.'
  },
  // Era 3 Ashen Borderlands Raid Herblore Brews (Lv.45, 52, 57)
  {
    id: 'brew_ashwatch_ward_flask',
    outputTemplateId: 'ashwatch_ward_flask',
    reqLevel: 45,
    xp: 225,
    ingredients: [
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'sweetroot_tuber', quantity: 1 }
    ],
    summary: 'Heals 210 HP and grants +24 DEF, 220 HP Shield & +14 HP/2s Regen for 12 min.'
  },
  {
    id: 'brew_foundry_haste_serum',
    outputTemplateId: 'foundry_haste_serum',
    reqLevel: 52,
    xp: 255,
    ingredients: [
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'golden_honeycomb', quantity: 1 },
      { templateId: 'wayfarer_mark', quantity: 1 }
    ],
    summary: 'Grants +22% Move Speed, +12% Crit & +20% Gather Speed for 12 min.'
  },
  {
    id: 'brew_citadel_raid_elixir',
    outputTemplateId: 'citadel_raid_elixir',
    reqLevel: 57,
    xp: 295,
    ingredients: [
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'moonpetal_leaf', quantity: 2 },
      { templateId: 'golden_honeycomb', quantity: 1 }
    ],
    summary: '8-Player Raid battle flask: +28 ATK/MAG, +20 DEF, +14% Crit & 260 HP Shield for 15 min!'
  },
  {
    id: 'brew_elixir_swiftfoot',
    outputTemplateId: 'elixir_swiftfoot',
    reqLevel: 64,
    xp: 260,
    ingredients: [
      { templateId: 'desert_saffron', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 1 }
    ],
    summary: '+22% Move Speed & +10% Crit Chance for 90s.'
  },
  {
    id: 'brew_elixir_frostfury',
    outputTemplateId: 'elixir_frostfury',
    reqLevel: 86,
    xp: 350,
    ingredients: [
      { templateId: 'frostbloom', quantity: 1 },
      { templateId: 'desert_saffron', quantity: 1 }
    ],
    summary: '+24 ATK/MAG, +16 DEF, +14% Crit & +14% Move Speed for 105s.'
  },
  {
    id: 'brew_supreme_health_potion',
    outputTemplateId: 'supreme_health_potion',
    outputQuantity: 2,
    reqLevel: 92,
    xp: 385,
    ingredients: [
      { templateId: 'frostbloom', quantity: 1 },
      { templateId: 'emberroot', quantity: 2 }
    ],
    summary: 'Brew 2 Supreme Caldera Potions (+420 HP instantly).'
  },
  {
    id: 'brew_supreme_mana_potion',
    outputTemplateId: 'supreme_mana_potion',
    outputQuantity: 2,
    reqLevel: 92,
    xp: 385,
    ingredients: [
      { templateId: 'frostbloom', quantity: 1 },
      { templateId: 'moonpetal_leaf', quantity: 2 }
    ],
    summary: 'Brew 2 Supreme Astral Potions (+310 MP instantly).'
  },
  {
    id: 'brew_elixir_caldera',
    outputTemplateId: 'elixir_caldera',
    reqLevel: 124,
    xp: 550,
    ingredients: [
      { templateId: 'emberbloom_herb', quantity: 2 },
      { templateId: 'frostbloom', quantity: 1 }
    ],
    summary: '+34 ATK/MAG, +22 DEF, +18% Crit & +16% Move Speed for 120s!'
  },
  {
    id: 'brew_apex_caldera_batch',
    outputTemplateId: 'elixir_caldera',
    outputQuantity: 3,
    reqLevel: 160,
    xp: 980,
    ingredients: [
      { templateId: 'emberbloom_herb', quantity: 4 },
      { templateId: 'frostbloom', quantity: 2 },
      { templateId: 'desert_saffron', quantity: 2 }
    ],
    summary: 'Distill 3 Caldera Sovereign Elixirs in one master batch for Lv.160–200 Herblore mastery.'
  },
  {
    id: 'brew_wayfarer_windstride_tonic',
    outputTemplateId: 'wayfarer_windstride_tonic',
    outputQuantity: 2,
    reqLevel: 16,
    xp: 145,
    ingredients: [
      { templateId: 'sunleaf_herb', quantity: 2 },
      { templateId: 'wayfarer_mark', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 }
    ],
    summary: 'Brew 2 Windstride Trail Tonics (+18% Move Speed, +16% Gather Speed, +10% XP for 8m).'
  },
  {
    id: 'brew_oasis_mirage_tonic',
    outputTemplateId: 'oasis_mirage_tonic',
    outputQuantity: 2,
    reqLevel: 66,
    xp: 310,
    ingredients: [
      { templateId: 'desert_saffron', quantity: 2 },
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'golden_honeycomb', quantity: 1 }
    ],
    summary: 'Brew 2 Oasis Mirage Tonics (+22 ATK/MAG, +16 DEF, +8% Crit & +12% Move Speed for 10m).'
  },
  {
    id: 'brew_sunspire_raid_elixir',
    outputTemplateId: 'sunspire_raid_elixir',
    outputQuantity: 2,
    reqLevel: 76,
    xp: 435,
    ingredients: [
      { templateId: 'desert_saffron', quantity: 3 },
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'pure_rune_essence', quantity: 2 }
    ],
    summary: 'Brew 2 Sunspire Zenith Elixirs (+32 ATK/MAG, +24 DEF, +12% Crit & +10% Speed for 15m).'
  }
];

export const HERBLORE_RECIPES: HerbloreRecipeDef[] = RAW_HERBLORE_RECIPES.map((recipe) => ({
  ...recipe,
  xp: Math.round(recipe.xp * 1.25)
}));

export const RUNE_ESSENCE_TIERS: Record<string, RuneEssenceTierDef> = {
  rune_essence_rock: {
    tierId: 'rune_essence_rock',
    name: 'Rune Essence Monolith',
    essenceTemplateId: 'rune_essence',
    yieldMin: 2,
    yieldMax: 3,
    reqLevel: 1,
    xp: 28,
    respawnMs: 14_000,
    accentColor: '#a78bfa'
  },
  pure_essence_rock: {
    tierId: 'pure_essence_rock',
    name: 'Pure Astral Monolith',
    essenceTemplateId: 'pure_rune_essence',
    yieldMin: 3,
    yieldMax: 5,
    reqLevel: 60,
    xp: 225,
    respawnMs: 18_000,
    accentColor: '#38bdf8'
  },
  caldera_essence_rock: {
    tierId: 'caldera_essence_rock',
    name: 'Caldera Ley-Monolith',
    essenceTemplateId: 'caldera_rune_essence',
    yieldMin: 4,
    yieldMax: 6,
    reqLevel: 120,
    xp: 475,
    respawnMs: 24_000,
    accentColor: '#fb923c'
  }
};

const RAW_RUNECRAFTING_RECIPES: RunecraftingRecipeDef[] = [
  {
    id: 'craft_waystone_rune',
    outputTemplateId: 'waystone_rune',
    outputQuantity: 2,
    reqLevel: 1,
    xp: 36,
    ingredients: [{ templateId: 'rune_essence', quantity: 2 }],
    summary: 'Resets Home Teleport & Waystone cooldowns instantly + restores 50 MP.'
  },
  {
    id: 'craft_hearth_ward_rune',
    outputTemplateId: 'hearth_ward_rune',
    outputQuantity: 2,
    reqLevel: 6,
    xp: 54,
    ingredients: [
      { templateId: 'rune_essence', quantity: 2 },
      { templateId: 'slime_gel_vial', quantity: 1 }
    ],
    summary: 'Restores 45 HP & 35 MP plus +10 DEF & +6 HP/2s Regen for 45s. Stacks with Food & Elixirs!'
  },
  {
    id: 'craft_ember_surge_rune',
    outputTemplateId: 'ember_surge_rune',
    outputQuantity: 2,
    reqLevel: 12,
    xp: 74,
    ingredients: [
      { templateId: 'rune_essence', quantity: 3 },
      { templateId: 'sunleaf_herb', quantity: 1 }
    ],
    summary: '+18 ATK/MAG & +12% Crit for 45s. Stacks with Food & Elixirs!'
  },
  {
    id: 'craft_aegis_ward_rune',
    outputTemplateId: 'aegis_ward_rune',
    outputQuantity: 2,
    reqLevel: 28,
    xp: 138,
    ingredients: [
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'emberroot', quantity: 1 }
    ],
    summary: 'Instant 140 HP Barrier Shield & +16 DEF for 45s.'
  },
  {
    id: 'craft_safe_charm_rune',
    outputTemplateId: 'safe_charm',
    outputQuantity: 1,
    reqLevel: 62,
    xp: 255,
    ingredients: [
      { templateId: 'pure_rune_essence', quantity: 4 },
      { templateId: 'starlight_stone', quantity: 1 }
    ],
    summary: 'Synthesizes a Warding Charm protecting +5..+10 upgrades & 30% Dark Scrolls.'
  },
  {
    id: 'craft_astral_overcharge_rune',
    outputTemplateId: 'astral_overcharge_rune',
    outputQuantity: 2,
    reqLevel: 85,
    xp: 345,
    ingredients: [
      { templateId: 'pure_rune_essence', quantity: 4 },
      { templateId: 'frostbloom', quantity: 1 }
    ],
    summary: 'Restores 120 MP + grants +26 ATK/MAG, +16% Crit & +20% XP for 60s!'
  },
  {
    id: 'craft_frostbite_ward_rune',
    outputTemplateId: 'frostbite_ward_rune',
    outputQuantity: 2,
    reqLevel: 95,
    xp: 395,
    ingredients: [
      { templateId: 'pure_rune_essence', quantity: 5 },
      { templateId: 'frostbloom', quantity: 2 }
    ],
    summary: 'Grants 240 HP Shield & +24 DEF for 60s, or imbue at the Forge for +16 DEF / +85 HP.'
  },
  {
    id: 'craft_obsidian_wrath_rune',
    outputTemplateId: 'obsidian_wrath_rune',
    outputQuantity: 2,
    reqLevel: 125,
    xp: 565,
    ingredients: [
      { templateId: 'caldera_rune_essence', quantity: 5 },
      { templateId: 'emberbloom_herb', quantity: 2 }
    ],
    summary: 'Restores 180 MP + +34 ATK/MAG & +20% Crit for 60s, or imbue at Forge for +14 ATK/MAG, +7% Crit!'
  },
  {
    id: 'craft_sovereign_wrath_batch',
    outputTemplateId: 'obsidian_wrath_rune',
    outputQuantity: 4,
    reqLevel: 165,
    xp: 1080,
    ingredients: [
      { templateId: 'caldera_rune_essence', quantity: 8 },
      { templateId: 'pure_rune_essence', quantity: 4 },
      { templateId: 'emberbloom_herb', quantity: 3 }
    ],
    summary: 'Attune 4 Obsidian Wrath Runes simultaneously for Lv.165–200 Enchanting mastery.'
  }
];

const EXTRA_RUNECRAFTING_RECIPES: RunecraftingRecipeDef[] = [
  // Arcane Enchanting Sigils (used for enchanting staves, wards, scrolls & guild rituals)
  {
    id: 'craft_spark_rune',
    outputTemplateId: 'spark_rune',
    outputQuantity: 20,
    reqLevel: 1,
    xp: 34,
    ingredients: [{ templateId: 'rune_essence', quantity: 1 }],
    summary: 'Attune 20 Spark Runes — novice arcane enchanting sigils forged from raw Rune Essence.'
  },
  {
    id: 'craft_frost_rune',
    outputTemplateId: 'frost_rune',
    outputQuantity: 20,
    reqLevel: 12,
    xp: 66,
    ingredients: [{ templateId: 'rune_essence', quantity: 1 }],
    summary: 'Attune 20 Frost Runes — chilled enchanting sigils infused with winter leyline essence.'
  },
  {
    id: 'craft_astral_rune',
    outputTemplateId: 'astral_rune',
    outputQuantity: 25,
    reqLevel: 20,
    xp: 118,
    ingredients: [{ templateId: 'rune_essence', quantity: 2 }],
    summary: 'Attune 25 Astral Runes — mid-tier cosmic enchanting sigils prized by enchanters.'
  },
  {
    id: 'craft_solar_rune',
    outputTemplateId: 'solar_rune',
    outputQuantity: 30,
    reqLevel: 30,
    xp: 185,
    ingredients: [
      { templateId: 'rune_essence', quantity: 2 },
      { templateId: 'emberroot', quantity: 1 }
    ],
    summary: 'Attune 30 Solar Runes — radiant sunfire enchanting sigils steeped in Emberroot.'
  },
  {
    id: 'craft_starlight_rune',
    outputTemplateId: 'starlight_rune',
    outputQuantity: 35,
    reqLevel: 65,
    xp: 345,
    ingredients: [{ templateId: 'pure_rune_essence', quantity: 2 }],
    summary: 'Attune 35 Starlight Runes — pinnacle astral enchanting sigils distilled from Pure Rune Essence.'
  },
  // Enchanted Upgrade Scrolls
  {
    id: 'rc_scroll_60_mag',
    outputTemplateId: 'scroll_60_mag',
    reqLevel: 35,
    xp: 220,
    ingredients: [
      { templateId: 'rune_essence', quantity: 5 },
      { templateId: 'cut_sapphire', quantity: 1 }
    ],
    summary: 'Inscribe a 60% Spellweave Scroll (+4 Magic, +18 Max MP).'
  },
  {
    id: 'rc_scroll_60_def',
    outputTemplateId: 'scroll_60_def',
    reqLevel: 35,
    xp: 220,
    ingredients: [
      { templateId: 'rune_essence', quantity: 5 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Inscribe a 60% Bulwark Ward Scroll (+4 Defense, +28 Max HP).'
  },
  // Cross-Class Runecrafting Gear (Knight & Bowman!)
  {
    id: 'rc_runic_ward_shield',
    outputTemplateId: 'runic_ward_shield',
    reqLevel: 24,
    xp: 245,
    ingredients: [
      { templateId: 'iron_bar', quantity: 2 },
      { templateId: 'rune_essence', quantity: 5 }
    ],
    summary: 'Lv.24 Knight consecrated shield (+30 DEF, +165 HP, +45 MP, +10 ATK).'
  },
  {
    id: 'rc_windrune_quiver_charm',
    outputTemplateId: 'windrune_quiver_charm',
    reqLevel: 24,
    xp: 245,
    ingredients: [
      { templateId: 'iron_bar', quantity: 1 },
      { templateId: 'cut_emerald', quantity: 1 },
      { templateId: 'rune_essence', quantity: 4 }
    ],
    summary: 'Lv.24 Bowman wind-imbued signet ring (+20 ATK, +6% Crit, +6 Speed).'
  },
  // Era 1 Starloom Gear-Imbue Runes (Lv.4, Lv.10, Lv.16)
  {
    id: 'craft_hearth_spark_imbue',
    outputTemplateId: 'hearth_spark_imbue_rune',
    reqLevel: 4,
    xp: 52,
    ingredients: [
      { templateId: 'rune_essence', quantity: 2 },
      { templateId: 'sunleaf_herb', quantity: 1 }
    ],
    summary: 'Attune a Hearthfire Imbue Rune (socket into gear at Lv.4 for +4 ATK, +4 MAG & +25 HP).'
  },
  {
    id: 'craft_wayfarer_gale_imbue',
    outputTemplateId: 'wayfarer_gale_imbue_rune',
    reqLevel: 10,
    xp: 96,
    ingredients: [
      { templateId: 'rune_essence', quantity: 3 },
      { templateId: 'spun_flax', quantity: 1 }
    ],
    summary: 'Attune a Gale Stride Imbue Rune (socket into gear at Lv.10 for +6% Speed, +4% Crit & +30 HP).'
  },
  {
    id: 'craft_starloom_ward_imbue',
    outputTemplateId: 'starloom_ward_imbue_rune',
    reqLevel: 16,
    xp: 158,
    ingredients: [
      { templateId: 'rune_essence', quantity: 4 },
      { templateId: 'moonpetal_leaf', quantity: 1 },
      { templateId: 'cut_sapphire', quantity: 1 }
    ],
    summary: 'Attune a Starloom Anchor Imbue Rune (socket into gear at Lv.16 for +8 ATK, +8 MAG, +8 DEF & +55 HP).'
  },
  // === INT-Gated Wizard Grimoire Enchanting (Arcane Altar, Lv.30) ===
  {
    id: 'rc_runic_grimoire',
    outputTemplateId: 'runic_grimoire',
    reqLevel: 30,
    xp: 295,
    ingredients: [
      { templateId: 'willow_log', quantity: 4 },
      { templateId: 'rune_essence', quantity: 6 },
      { templateId: 'solar_rune', quantity: 4 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Bind a Lv.30 2nd-Job Runic Grimoire (Req 62 INT — +45 MAG, +194 MP, +8% Crit, +12 DEF).'
  },
  // Era 2 Frontier & Crypts Gear-Imbue Runes (Lv.26, Lv.32, Lv.37)
  {
    id: 'craft_ironfang_fury_imbue',
    outputTemplateId: 'ironfang_fury_imbue_rune',
    reqLevel: 26,
    xp: 245,
    ingredients: [
      { templateId: 'rune_essence', quantity: 5 },
      { templateId: 'emberroot', quantity: 1 },
      { templateId: 'cut_emerald', quantity: 1 }
    ],
    summary: 'Attune an Ironfang Fury Imbue Rune (socket into gear at Lv.26 for +10 ATK, +10 MAG, +5% Crit & +45 HP).'
  },
  {
    id: 'craft_bastion_bulwark_imbue',
    outputTemplateId: 'bastion_bulwark_imbue_rune',
    reqLevel: 32,
    xp: 310,
    ingredients: [
      { templateId: 'rune_essence', quantity: 6 },
      { templateId: 'mithril_bar', quantity: 1 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Attune a Bastion Bulwark Imbue Rune (socket into gear at Lv.32 for +14 DEF, +90 HP & +4% Speed).'
  },
  {
    id: 'craft_catacomb_soul_imbue',
    outputTemplateId: 'catacomb_soul_imbue_rune',
    reqLevel: 37,
    xp: 365,
    ingredients: [
      { templateId: 'rune_essence', quantity: 7 },
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'cut_ruby', quantity: 1 }
    ],
    summary: 'Attune a Catacomb Soul Imbue Rune (socket into gear at Lv.37 for +12 ATK, +12 MAG, +6% Crit, +65 MP & +55 HP).'
  },
  // Era 3 Ashen Borderlands Raid Gear-Imbue Runes (Lv.46, Lv.55)
  {
    id: 'craft_cinderforge_imbue',
    outputTemplateId: 'cinderforge_imbue_rune',
    reqLevel: 46,
    xp: 485,
    ingredients: [
      { templateId: 'rune_essence', quantity: 8 },
      { templateId: 'emberroot', quantity: 2 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Attune a Cinderforge Imbue Rune (socket into gear at Lv.46 for +16 ATK, +16 MAG, +7% Crit & +80 HP).'
  },
  {
    id: 'craft_obsidian_raid_imbue',
    outputTemplateId: 'obsidian_raid_imbue_rune',
    reqLevel: 55,
    xp: 620,
    ingredients: [
      { templateId: 'pure_rune_essence', quantity: 4 },
      { templateId: 'emberroot', quantity: 3 },
      { templateId: 'cut_diamond', quantity: 1 }
    ],
    summary: 'Attune an Obsidian Sovereign Imbue Rune (socket into gear at Lv.55 for +20 ATK, +20 MAG, +16 DEF, +8% Crit & +110 HP).'
  },
  // Era 4 Sunscorched Desert Raid Gear-Imbue Rune (Lv.75)
  {
    id: 'craft_sunspire_raid_imbue',
    outputTemplateId: 'sunspire_raid_imbue_rune',
    reqLevel: 75,
    xp: 940,
    ingredients: [
      { templateId: 'pure_rune_essence', quantity: 6 },
      { templateId: 'desert_saffron', quantity: 4 },
      { templateId: 'cut_diamond', quantity: 2 }
    ],
    summary: 'Attune a Sunspire Zenith Imbue Rune (socket into gear at Lv.75 for +28 ATK, +28 MAG, +22 DEF, +10% Crit, +160 HP & +95 MP).'
  }
];

export const RUNECRAFTING_RECIPES: RunecraftingRecipeDef[] = [
  ...RAW_RUNECRAFTING_RECIPES.map((recipe) => ({
    ...recipe,
    xp: Math.round(recipe.xp * 1.25)
  })),
  ...EXTRA_RUNECRAFTING_RECIPES,
  ...MIGRATED_RUNECRAFTING_RECIPES
].sort((a, b) => a.reqLevel - b.reqLevel);

export type AnyArtisanRecipeDef =
  | SmithingRecipeDef
  | FletchingRecipeDef
  | CraftingRecipeDef
  | RunecraftingRecipeDef;

export const ALL_ARTISAN_RECIPES: AnyArtisanRecipeDef[] = [
  ...SMITHING_RECIPES,
  ...FLETCHING_RECIPES,
  ...CRAFTING_RECIPES,
  ...RUNECRAFTING_RECIPES
];

export const SKILLING_VENDOR_STOCK: Array<{ templateId: string; price: number }> = [
  { templateId: 'small_cast_net', price: 35 },
  { templateId: 'wooden_fishing_pole', price: 30 },
  { templateId: 'riverwood_rod', price: 180 },
  { templateId: 'willow_fly_rod', price: 165 },
  { templateId: 'barbed_fishing_spear', price: 240 },
  { templateId: 'starlight_rod', price: 450 },
  { templateId: 'iron_harpoon', price: 420 },
  { templateId: 'starlight_fishing_rod', price: 950 },
  { templateId: 'obsidian_rod', price: 2400 },
  { templateId: 'iron_hatchet', price: 30 },
  { templateId: 'steel_woodaxe', price: 180 },
  { templateId: 'runic_lumberaxe', price: 450 },
  { templateId: 'starlight_axe', price: 950 },
  { templateId: 'obsidian_axe', price: 2400 },
  { templateId: 'bronze_pickaxe', price: 30 },
  { templateId: 'iron_pickaxe', price: 180 },
  { templateId: 'mithril_pickaxe', price: 450 },
  { templateId: 'starlight_pickaxe', price: 950 },
  { templateId: 'obsidian_pickaxe', price: 2400 },
  { templateId: 'bronze_shears', price: 30 },
  { templateId: 'iron_shears', price: 180 },
  { templateId: 'mithril_shears', price: 450 },
  { templateId: 'starlight_shears', price: 950 },
  { templateId: 'obsidian_shears', price: 2400 },
  { templateId: 'angler_cape', price: 170 },
  { templateId: 'woodsman_grips', price: 160 },
  { templateId: 'harvesters_charm', price: 185 },
  { templateId: 'prospector_helm', price: 280 },
  { templateId: 'forgehand_apron', price: 300 },
  { templateId: 'smelter_gauntlets', price: 270 },
  { templateId: 'herbalist_hood', price: 280 },
  { templateId: 'runescribe_gloves', price: 270 },
  { templateId: 'alchemist_satchel', price: 300 },
  { templateId: 'wheat_seed', price: 10 },
  { templateId: 'sunberry_seed', price: 22 },
  { templateId: 'flax_seed', price: 35 },
  { templateId: 'sunleaf_seed', price: 55 },
  { templateId: 'sweetroot_seed', price: 85 },
  { templateId: 'ranch_feed', price: 12 }
];

export interface RelativeMasteryResult {
  rawDelta: number;
  toolBonus: number;
  effectiveDelta: number;
  band: SkillingMasteryBand;
  label: string;
}

const MASTERY_BAND_LABELS: Record<SkillingMasteryBand, string> = {
  novice: 'Novice',
  learning: 'Learning',
  skilled: 'Skilled',
  master: 'Master'
};

/**
 * Core Lv.1–200 Relative Mastery Curve (`Δ = Your Level − Content Req Level`).
 * Every fish, tree, ore, herb, dish, smithing recipe, and monster compares your
 * skill against its required level so breaking into any new tier feels genuinely
 * slow & clumsy until you train past it or upgrade your tools/stations.
 */
export function computeEffectiveMasteryDelta(
  skillLevel: number,
  reqLevel: number,
  toolTier = 1,
  bonusVirtualLevels = 0
): RelativeMasteryResult {
  const rawDelta = Math.max(0, skillLevel - Math.max(1, reqLevel));
  const toolBonus = Math.max(0, toolTier - 1) * 3.5 + Math.max(0, bonusVirtualLevels);
  const effectiveDelta = Number((rawDelta + toolBonus).toFixed(2));
  const band: SkillingMasteryBand =
    effectiveDelta >= 18
      ? 'master'
      : effectiveDelta >= 10
        ? 'skilled'
        : effectiveDelta >= 4
          ? 'learning'
          : 'novice';
  return {
    rawDelta,
    toolBonus,
    effectiveDelta,
    band,
    label: MASTERY_BAND_LABELS[band]
  };
}

export interface FishingMasteryProfile {
  mastery: RelativeMasteryResult;
  minWaitMs: number;
  spreadWaitMs: number;
  /** Probability that a cast nibbles/circles and fails to snag a hook or slip into the net. */
  noBiteChance: number;
  snagChancePct: number;
  /** Probability that a hooked fish thrashes free / escapes during the reel fight. */
  escapeChance: number;
  reelSuccessPct: number;
  /** Combined overall catch probability: (1 - noBiteChance) * (1 - escapeChance), as a percentage. */
  catchChancePct: number;
  reelDurationMs: number;
}

/**
 * Computes two-stage Fishing anticipation, snag rate, mid-fight escape rate, and tug-of-war duration
 * from the Lv.1–200 Relative Mastery Curve (`Δ = fishingLevel − spotReqLevel` + tool tier bonus):
 * - Δ = 0 (Novice): patient classic waits (~10.8–19.2s), ~38–49% missed-snag casts, ~45–56% mid-fight
 *   escapes (~31–34% overall catch rate on starter spots), and weighty ~4.8–6.3s fights!
 * - Δ = 10–15 (Skilled): steady waits (~5.5–10.5s), ~68–92% overall catch rate.
 * - Δ = 20+ (Master): snappy waits (~2.1–3.6s), 100% snag & 100% land, crisp ~1.5–2.2s reel!
 */
export function computeFishingMasteryProfile(opts: {
  fishingLevel: number;
  spotReqLevel: number;
  toolTier: number;
  fishDifficulty: number;
  toolStyle?: FishingToolStyle;
}): FishingMasteryProfile {
  const mastery = computeEffectiveMasteryDelta(opts.fishingLevel, opts.spotReqLevel, opts.toolTier);
  const clampedDiff = Math.max(0.2, Math.min(1, opts.fishDifficulty));
  const styleMult =
    opts.toolStyle === 'net'
      ? 0.97
      : opts.toolStyle === 'spear'
        ? 0.98
        : opts.toolStyle === 'fly_rod'
          ? 1.04
          : opts.toolStyle === 'harpoon'
            ? 1.12
            : 1.0;

  // Wait curve: 1.00x at Δ=0 (~10.8–19.2s total) down to 0.19x at Δ=24+ (snappy ~2.1–3.6s)
  const waitScale = Math.max(0.19, 1 - Math.min(24, mastery.effectiveDelta) * 0.034);
  const minWaitMs = Math.round(Math.max(1950, 10800 * waitScale * styleMult));
  const spreadWaitMs = Math.round(Math.max(1350, 8400 * waitScale * styleMult));

  // Stage 1 — Snag / Hook curve: ~38% (easy) to ~49% (rare) empty/missed snags at Δ=0 -> 0% once mastered (~Δ=18..22)
  const baseNoBite = 0.35 + clampedDiff * 0.14;
  const noBiteChance = Number(Math.max(0, Math.min(0.49, baseNoBite - mastery.effectiveDelta * 0.022)).toFixed(3));
  const snagChancePct = Math.round((1 - noBiteChance) * 100);

  // Stage 2 — Fight / Escape curve: ~45% (easy) to ~56% (rare) mid-fight escapes at Δ=0 -> 0% once mastered (~Δ=18..22)
  const baseEscape = 0.42 + clampedDiff * 0.14;
  const escapeChance = Number(Math.max(0, Math.min(0.56, baseEscape - mastery.effectiveDelta * 0.026)).toFixed(3));
  const reelSuccessPct = Math.round((1 - escapeChance) * 100);

  // Combined chance that a cast both snags a fish AND lands it safely (~31–34% at Lv.1, 100% when mastered)
  const catchChancePct = Math.round((1 - noBiteChance) * (1 - escapeChance) * 100);

  // Reel tug-of-war duration: tense & weighty at Δ=0 (~4.8–6.3s), crisp & confident at Δ=24+ (~1.45–2.1s)
  const baseReelMs = 4200 + clampedDiff * 2100;
  const reelScale = Math.max(0.32, 1 - Math.min(24, mastery.effectiveDelta) * 0.029);
  const reelDurationMs = Math.round(Math.max(1450, baseReelMs * reelScale));

  return {
    mastery,
    minWaitMs,
    spreadWaitMs,
    noBiteChance,
    snagChancePct,
    escapeChance,
    reelSuccessPct,
    catchChancePct,
    reelDurationMs
  };
}

/**
 * Computes relative-mastery swing interval (ms) for Woodcutting, Mining, Herblore & Runecrafting:
 * - Woodcutting & Mining keep a consistent, brisk active swing cadence at all levels (~1.00s/swing
 *   at Δ = 0 Novice tightening smoothly to ~0.70s/swing at Δ = 24+ Master) so your hero never freezes
 *   with their axe or pickaxe suspended overhead between blows. Slow early resource gathering comes
 *   from the Novice breakthrough chance (`computeGatherMasteryProfile`), speeding up steadily with mastery.
 * - Herblore / Runecrafting / generic: 1.95x slower deliberate rookie cadence tightening to 0.48x at Δ = 24+.
 */
export function computeGatherSwingIntervalMs(
  baseMs: number,
  skillLevel: number,
  reqLevel: number,
  toolTier = 1,
  mode?: GatherMode
): number {
  const mastery = computeEffectiveMasteryDelta(skillLevel, reqLevel, toolTier);
  if (mode === 'woodcutting' || mode === 'mining') {
    const swingPaceMult = Math.max(0.76, 1.08 - Math.min(24, mastery.effectiveDelta) * 0.0135);
    return Math.max(520, Math.round(baseMs * swingPaceMult));
  }
  const paceMult = Math.max(0.48, 1.95 - Math.min(24, mastery.effectiveDelta) * 0.062);
  return Math.max(460, Math.round(baseMs * paceMult));
}

/**
 * Lv.1–200 Relative Mastery Cooking burn curve:
 * - Consecrated Hearth in Starlight Cove ALWAYS has 0% burn risk.
 * - Starfall Grove (Tutorial Island) has a light, teachable 15% burn chance at minimum level
 *   (scaling cleanly down to 0% after 5 levels) so players see burning early without getting stuck.
 * - Main world: 44% burn chance right at minimum recipe level (Δ = 0, Tier 1 fire),
 *   scaling down smoothly over 18 effective mastery levels to 0% burn.
 * - Higher-tier Kitchen Stations grant +2.5 virtual mastery levels per tier above Tier 1.
 * - Mirrorlake Diary halves any remaining burn risk.
 * - Baker's Hearth Mitts (reward from The Missing Grain Ledger) reduce burn chance by an additional 10 percentage points.
 */
export function hasBakersHearthMitts(
  player: Pick<PlayerState, 'equipment' | 'inventory'> | null | undefined
): boolean {
  if (!player) return false;
  if (player.equipment?.gloves?.templateId === 'bakers_hearth_mitts') return true;
  return Boolean(player.inventory?.some((item) => item.templateId === 'bakers_hearth_mitts'));
}

export function getCookingBurnChance(
  cookingLevel: number,
  recipeReqLevel: number,
  zoneId: string,
  hasMirrorlakeDiary = false,
  stationTier = 1,
  hasBakersMitts = false
): number {
  if (zoneId === 'starlight_cove') return 0;
  const mittsReduction = hasBakersMitts ? 0.1 : 0;
  if (zoneId === 'tutorial_grove') {
    const rawDelta = Math.max(0, cookingLevel - Math.max(1, recipeReqLevel));
    const tutBurn = Math.max(0, 0.15 - rawDelta * 0.03 - mittsReduction);
    return Number((hasMirrorlakeDiary ? tutBurn * 0.5 : tutBurn).toFixed(3));
  }
  const stationBonus = Math.max(0, stationTier - 1) * 2.5;
  const mastery = computeEffectiveMasteryDelta(cookingLevel, recipeReqLevel, 1, stationBonus);
  const raw = Math.max(0, 0.44 - mastery.effectiveDelta * 0.025 - mittsReduction);
  return Number((hasMirrorlakeDiary ? raw * 0.5 : raw).toFixed(3));
}

export const TOOL_SKILL_MAP: Record<ToolKind, 'fishing' | 'woodcutting' | 'mining' | 'herblore'> = {
  fishing_pole: 'fishing',
  axe: 'woodcutting',
  pickaxe: 'mining',
  shears: 'herblore'
};

export function getFishingToolStyle(templateId?: string | null): FishingToolStyle {
  if (!templateId) return 'rod';
  const tpl = ITEM_TEMPLATES[templateId];
  if (tpl?.fishingToolStyle) return tpl.fishingToolStyle;
  if (templateId.includes('net')) return 'net';
  if (templateId.includes('fly')) return 'fly_rod';
  if (templateId.includes('spear')) return 'spear';
  if (templateId.includes('harpoon')) return 'harpoon';
  return 'rod';
}

export function getEquippedSkillingTool(
  player: Pick<PlayerState, 'equipment'>
): { item: ItemInstance; toolKind: ToolKind; tier: number; reqSkillLevel: number } | null {
  const weapon = player.equipment?.weapon;
  if (!weapon) return null;
  const tpl = ITEM_TEMPLATES[weapon.templateId];
  if (!tpl || tpl.kind !== 'tool' || !tpl.toolKind) return null;
  return {
    item: weapon,
    toolKind: tpl.toolKind,
    tier: tpl.toolTier ?? 1,
    reqSkillLevel: tpl.reqSkillLevel ?? 1
  };
}

export function getEquippedTool(
  player: Pick<PlayerState, 'equipment'>,
  toolKind: ToolKind,
  skillLevel: number
): { item: ItemInstance; tier: number } | null {
  const held = getEquippedSkillingTool(player);
  if (!held || held.toolKind !== toolKind) return null;
  if (skillLevel < held.reqSkillLevel) return null;
  return { item: held.item, tier: held.tier };
}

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

export function getEquippedFishingToolForStyle(
  player: Pick<PlayerState, 'equipment'>,
  requiredStyle: FishingToolStyle,
  fishingLevel: number
): { item: ItemInstance; tier: number; style: FishingToolStyle } | null {
  const held = getEquippedTool(player, 'fishing_pole', fishingLevel);
  if (!held) return null;
  const style = getFishingToolStyle(held.item.templateId);
  if (style !== requiredStyle) return null;
  return { item: held.item, tier: held.tier, style };
}

export function getBestFishingToolForStyle(
  inventory: readonly ItemInstance[],
  requiredStyle: FishingToolStyle,
  fishingLevel: number
): { item: ItemInstance; tier: number; style: FishingToolStyle } | null {
  let best: { item: ItemInstance; tier: number; style: FishingToolStyle } | null = null;
  for (const item of inventory) {
    const tpl = ITEM_TEMPLATES[item.templateId];
    if (!tpl || tpl.toolKind !== 'fishing_pole') continue;
    const style = getFishingToolStyle(item.templateId);
    if (style !== requiredStyle) continue;
    const req = tpl.reqSkillLevel ?? 1;
    if (fishingLevel < req) continue;
    const tier = tpl.toolTier ?? 1;
    if (!best || tier > best.tier) {
      best = { item, tier, style };
    }
  }
  return best;
}

export interface SkillProgressionEraDef {
  era: number;
  name: string;
  minLevel: number;
  maxLevel: number;
  regionName: string;
  color: string;
}

export const SKILL_PROGRESSION_ERAS: readonly SkillProgressionEraDef[] = [
  { era: 1, name: 'Novice', minLevel: 1, maxLevel: 20, regionName: 'Heartland Valleys', color: '#86efac' },
  { era: 2, name: 'Apprentice', minLevel: 21, maxLevel: 40, regionName: 'Frontier Warfront & Crypts', color: '#7dd3fc' },
  { era: 3, name: 'Journeyman', minLevel: 41, maxLevel: 60, regionName: 'Ashen Borderlands', color: '#fb923c' },
  { era: 4, name: 'Veteran', minLevel: 61, maxLevel: 80, regionName: 'Sunscorched Desert', color: '#fcd34d' },
  { era: 5, name: 'Expert', minLevel: 81, maxLevel: 100, regionName: 'Frostpeak Reaches', color: '#93c5fd' },
  { era: 6, name: 'Artisan', minLevel: 101, maxLevel: 120, regionName: 'Starlight Archipelago', color: '#c084fc' },
  { era: 7, name: 'Master', minLevel: 121, maxLevel: 140, regionName: 'Obsidian Caldera', color: '#f87171' },
  { era: 8, name: 'Grandmaster', minLevel: 141, maxLevel: 160, regionName: 'Sunken Abyssal Rift', color: '#2dd4bf' },
  { era: 9, name: 'Legend', minLevel: 161, maxLevel: 180, regionName: 'Celestial Highlands', color: '#fde047' },
  { era: 10, name: 'Mythic', minLevel: 181, maxLevel: 200, regionName: 'Eternium Sanctum', color: '#f472b6' }
];

export function getSkillEra(level: number): SkillProgressionEraDef {
  const clamped = Math.max(1, Math.min(200, Math.floor(level) || 1));
  return (
    SKILL_PROGRESSION_ERAS.find((e) => clamped >= e.minLevel && clamped <= e.maxLevel) ??
    SKILL_PROGRESSION_ERAS[SKILL_PROGRESSION_ERAS.length - 1]
  );
}

export const TOOL_BELT_SLOTS: readonly ToolBeltSlot[] = [
  'pickaxe',
  'axe',
  'shears',
  'fish_rod',
  'fish_net',
  'fish_fly_rod',
  'fish_spear',
  'fish_harpoon'
];

export interface ToolBeltSlotMeta {
  slot: ToolBeltSlot;
  label: string;
  shortLabel: string;
  skillName: string;
  placeholderIcon: string;
  color: string;
  tease: string;
}

export const TOOL_BELT_SLOT_META: Record<ToolBeltSlot, ToolBeltSlotMeta> = {
  pickaxe: {
    slot: 'pickaxe',
    label: 'Mining Pickaxe',
    shortLabel: 'Pickaxe',
    skillName: 'Mining',
    placeholderIcon: 'bronze_pickaxe',
    color: '#fb923c',
    tease: 'Cracks Copper, Iron, Mithril & Runite'
  },
  axe: {
    slot: 'axe',
    label: 'Woodcutting Axe',
    shortLabel: 'Axe',
    skillName: 'Woodcutting',
    placeholderIcon: 'iron_hatchet',
    color: '#86efac',
    tease: 'Fells Oak, Birch, Willow & Elderwood'
  },
  shears: {
    slot: 'shears',
    label: 'Herbalist Shears',
    shortLabel: 'Shears',
    skillName: 'Herblore',
    placeholderIcon: 'bronze_shears',
    color: '#4ade80',
    tease: 'Snips wild herbs & farm harvests (Lv.1+)'
  },
  fish_rod: {
    slot: 'fish_rod',
    label: 'Fishing Rod',
    shortLabel: 'Rod',
    skillName: 'Fishing',
    placeholderIcon: 'riverwood_rod',
    color: '#63d2ff',
    tease: 'Casts calm lakes & rivers (Lv.1+)'
  },
  fish_net: {
    slot: 'fish_net',
    label: 'Cast Net',
    shortLabel: 'Net',
    skillName: 'Fishing',
    placeholderIcon: 'small_cast_net',
    color: '#63d2ff',
    tease: 'Nets shallow piers & reed shoals (Lv.1+)'
  },
  fish_fly_rod: {
    slot: 'fish_fly_rod',
    label: 'Fly Fishing Rod',
    shortLabel: 'Fly Rod',
    skillName: 'Fishing',
    placeholderIcon: 'willow_fly_rod',
    color: '#63d2ff',
    tease: 'Fly-casts brisk streams & trout runs (Lv.10+)'
  },
  fish_spear: {
    slot: 'fish_spear',
    label: 'Fishing Spear',
    shortLabel: 'Spear',
    skillName: 'Fishing',
    placeholderIcon: 'barbed_fishing_spear',
    color: '#63d2ff',
    tease: 'Spears clear springs & drop-offs (Lv.28+)'
  },
  fish_harpoon: {
    slot: 'fish_harpoon',
    label: 'Whaler Harpoon',
    shortLabel: 'Harpoon',
    skillName: 'Fishing',
    placeholderIcon: 'iron_harpoon',
    color: '#63d2ff',
    tease: 'Hunts deep seas & giant catches (Lv.45+)'
  }
};

export function getToolBeltSlotForTemplate(templateId: string): ToolBeltSlot | null {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl || tpl.kind !== 'tool' || !tpl.toolKind) return null;
  if (tpl.toolKind === 'pickaxe') return 'pickaxe';
  if (tpl.toolKind === 'axe') return 'axe';
  if (tpl.toolKind === 'shears') return 'shears';
  if (tpl.toolKind === 'fishing_pole') {
    const style = getFishingToolStyle(templateId);
    switch (style) {
      case 'net':
        return 'fish_net';
      case 'fly_rod':
        return 'fish_fly_rod';
      case 'spear':
        return 'fish_spear';
      case 'harpoon':
        return 'fish_harpoon';
      case 'rod':
      default:
        return 'fish_rod';
    }
  }
  return null;
}

export function getToolBeltItems(toolBelt?: ToolBeltMap | null): ItemInstance[] {
  if (!toolBelt) return [];
  const items: ItemInstance[] = [];
  for (const slot of TOOL_BELT_SLOTS) {
    const item = toolBelt[slot];
    if (item) items.push(item);
  }
  return items;
}

/**
 * Resolves the highest-tier qualifying gathering tool from Equipped Weapon, Tool Belt, OR Backpack —
 * letting heroes keep their combat weapon equipped and their Backpack completely free of tool clutter!
 */
export function getBestAvailableTool(
  player: Pick<PlayerState, 'equipment' | 'inventory' | 'toolBelt'>,
  toolKind: ToolKind,
  skillLevel: number
): { item: ItemInstance; tier: number; fromBag: boolean; fromBelt: boolean } | null {
  const eq = getEquippedTool(player, toolKind, skillLevel);
  const belt = getBestToolInInventory(getToolBeltItems(player.toolBelt), toolKind, skillLevel);
  const bag = getBestToolInInventory(player.inventory, toolKind, skillLevel);

  let best: { item: ItemInstance; tier: number; fromBag: boolean; fromBelt: boolean } | null = null;
  if (eq) {
    best = { item: eq.item, tier: eq.tier, fromBag: false, fromBelt: false };
  }
  if (belt && (!best || belt.tier > best.tier)) {
    best = { item: belt.item, tier: belt.tier, fromBag: true, fromBelt: true };
  }
  if (bag && (!best || bag.tier > best.tier)) {
    best = { item: bag.item, tier: bag.tier, fromBag: true, fromBelt: false };
  }
  return best;
}

/**
 * Resolves the highest-tier matching-style fishing tool (Net, Rod, Fly Rod, Spear, or Harpoon)
 * from Equipped Weapon, Tool Belt, OR Backpack!
 */
export function getBestAvailableFishingToolForStyle(
  player: Pick<PlayerState, 'equipment' | 'inventory' | 'toolBelt'>,
  requiredStyle: FishingToolStyle,
  fishingLevel: number
): { item: ItemInstance; tier: number; style: FishingToolStyle; fromBag: boolean; fromBelt: boolean } | null {
  const eq = getEquippedFishingToolForStyle(player, requiredStyle, fishingLevel);
  const belt = getBestFishingToolForStyle(getToolBeltItems(player.toolBelt), requiredStyle, fishingLevel);
  const bag = getBestFishingToolForStyle(player.inventory, requiredStyle, fishingLevel);

  let best: { item: ItemInstance; tier: number; style: FishingToolStyle; fromBag: boolean; fromBelt: boolean } | null =
    null;
  if (eq) {
    best = { item: eq.item, tier: eq.tier, style: eq.style, fromBag: false, fromBelt: false };
  }
  if (belt && (!best || belt.tier > best.tier)) {
    best = { item: belt.item, tier: belt.tier, style: belt.style, fromBag: true, fromBelt: true };
  }
  if (bag && (!best || bag.tier > best.tier)) {
    best = { item: bag.item, tier: bag.tier, style: bag.style, fromBag: true, fromBelt: false };
  }
  return best;
}

export const RESOURCE_POUCH_KINDS: readonly ResourcePouchKind[] = ['fish', 'ore', 'log'];

export interface ResourcePouchMeta {
  kind: ResourcePouchKind;
  name: string;
  shortName: string;
  skillKey: 'fishing' | 'mining' | 'woodcutting';
  skillLabel: string;
  iconTemplateId: string;
  color: string;
  description: string;
}

export const RESOURCE_POUCH_META: Record<ResourcePouchKind, ResourcePouchMeta> = {
  fish: {
    kind: 'fish',
    name: "Angler's Creel",
    shortName: 'Creel',
    skillKey: 'fishing',
    skillLabel: 'Fishing',
    iconTemplateId: 'raw_perch',
    color: '#63d2ff',
    description: 'Auto-stores freshly caught raw fish and feeds Cooking stations directly.'
  },
  ore: {
    kind: 'ore',
    name: "Miner's Ore Sack",
    shortName: 'Ore Sack',
    skillKey: 'mining',
    skillLabel: 'Mining',
    iconTemplateId: 'copper_ore',
    color: '#fb923c',
    description: 'Auto-stores freshly mined raw ores and feeds Smelters & Forges directly.'
  },
  log: {
    kind: 'log',
    name: 'Timber Harness',
    shortName: 'Timber',
    skillKey: 'woodcutting',
    skillLabel: 'Woodcutting',
    iconTemplateId: 'oak_log',
    color: '#86efac',
    description: 'Auto-stores freshly chopped raw logs and feeds Cooking hearths directly.'
  }
};

const RESOURCE_POUCH_TIERS: readonly { minLevel: number; capacity: number }[] = [
  { minLevel: 1, capacity: 8 },
  { minLevel: 20, capacity: 12 },
  { minLevel: 40, capacity: 18 },
  { minLevel: 80, capacity: 24 },
  { minLevel: 120, capacity: 32 },
  { minLevel: 160, capacity: 44 }
];

export function getResourcePouchCapacity(skillLevel: number): {
  capacity: number;
  nextTierLevel: number | null;
  nextCapacity: number | null;
} {
  const lvl = Math.max(1, Math.floor(skillLevel) || 1);
  let idx = 0;
  for (let i = 0; i < RESOURCE_POUCH_TIERS.length; i++) {
    if (lvl >= RESOURCE_POUCH_TIERS[i].minLevel) idx = i;
  }
  const cur = RESOURCE_POUCH_TIERS[idx];
  const next = RESOURCE_POUCH_TIERS[idx + 1] ?? null;
  return {
    capacity: cur.capacity,
    nextTierLevel: next ? next.minLevel : null,
    nextCapacity: next ? next.capacity : null
  };
}

export function getResourcePouchKindForTemplate(templateId: string): ResourcePouchKind | null {
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl || tpl.kind !== 'material' || tpl.stackable) return null;
  if (tpl.icon === 'fish' || templateId.startsWith('raw_')) return 'fish';
  if (tpl.icon === 'ore' || templateId.endsWith('_ore')) return 'ore';
  if (tpl.icon === 'log' || templateId.endsWith('_log')) return 'log';
  return null;
}

export function isRawGatherableTemplate(templateId: string): boolean {
  return getResourcePouchKindForTemplate(templateId) !== null;
}

export function getResourcePouchUsed(
  pouches: ResourcePouchState | undefined,
  kind: ResourcePouchKind
): number {
  const bucket = pouches?.[kind];
  if (!bucket) return 0;
  let total = 0;
  for (const qty of Object.values(bucket)) {
    if (typeof qty === 'number' && qty > 0) total += qty;
  }
  return total;
}

export function getResourcePouchTotalUsed(pouches: ResourcePouchState | undefined): number {
  return (
    getResourcePouchUsed(pouches, 'fish') +
    getResourcePouchUsed(pouches, 'ore') +
    getResourcePouchUsed(pouches, 'log')
  );
}

export function getResourcePouchItemQty(
  pouches: ResourcePouchState | undefined,
  templateId: string
): number {
  const kind = getResourcePouchKindForTemplate(templateId);
  if (!kind) return 0;
  const qty = pouches?.[kind]?.[templateId];
  return typeof qty === 'number' && qty > 0 ? qty : 0;
}

export function addToResourcePouch(
  player: Pick<PlayerState, 'skills' | 'resourcePouches'>,
  templateId: string,
  amount: number
): number {
  const kind = getResourcePouchKindForTemplate(templateId);
  if (!kind || amount <= 0) return 0;
  const meta = RESOURCE_POUCH_META[kind];
  const skillLvl = player.skills?.[meta.skillKey]?.level ?? 1;
  const { capacity } = getResourcePouchCapacity(skillLvl);
  const used = getResourcePouchUsed(player.resourcePouches, kind);
  const free = Math.max(0, capacity - used);
  const toStore = Math.min(free, amount);
  if (toStore <= 0) return 0;
  if (!player.resourcePouches) player.resourcePouches = {};
  if (!player.resourcePouches[kind]) player.resourcePouches[kind] = {};
  player.resourcePouches[kind]![templateId] = (player.resourcePouches[kind]![templateId] ?? 0) + toStore;
  return toStore;
}

export function removeFromResourcePouch(
  player: Pick<PlayerState, 'resourcePouches'>,
  templateId: string,
  amount: number
): number {
  const kind = getResourcePouchKindForTemplate(templateId);
  if (!kind || amount <= 0) return 0;
  const bucket = player.resourcePouches?.[kind];
  if (!bucket) return 0;
  const have = bucket[templateId] ?? 0;
  if (have <= 0) return 0;
  const take = Math.min(have, amount);
  const left = have - take;
  if (left <= 0) {
    delete bucket[templateId];
  } else {
    bucket[templateId] = left;
  }
  return take;
}

export function getRequiredToolHintForStyle(style: FishingToolStyle): {
  label: string;
  exampleTool: string;
  minLevel: number;
} {
  switch (style) {
    case 'net':
      return { label: 'Cast Net', exampleTool: 'Woven Cast Net', minLevel: 1 };
    case 'fly_rod':
      return { label: 'Fly Rod', exampleTool: 'Willow Fly Rod', minLevel: 10 };
    case 'spear':
      return { label: 'Fishing Spear', exampleTool: 'Barbed Fishing Spear', minLevel: 28 };
    case 'harpoon':
      return { label: 'Harpoon', exampleTool: 'Iron Whaler Harpoon', minLevel: 45 };
    case 'rod':
    default:
      return { label: 'Fishing Rod', exampleTool: 'Ash Fishing Pole', minLevel: 1 };
  }
}

export function rollFishForSpot(
  spotTierId: string,
  fishingLevel: number,
  poleTier: number,
  rng: () => number = Math.random,
  extraLuckBonus = 0,
  toolStyle?: FishingToolStyle
): FishCatchDef {
  const spot = FISHING_SPOT_TIERS[spotTierId] ?? FISHING_SPOT_TIERS.shallow_fish;
  const eligible = spot.catches.filter((c) => fishingLevel >= c.reqLevel);
  const pool = eligible.length > 0 ? eligible : [spot.catches[0]];

  // Higher fishing tool tier, fishing level, Mirrorlake Diary, and preferred tool style boost matching fish weights
  const luckBonus = (poleTier - 1) * 0.25 + Math.max(0, fishingLevel - spot.reqLevel) * 0.05 + extraLuckBonus;
  const weighted = pool.map((c, idx) => {
    const baseWeight = idx === 0 ? c.weight : c.weight * (1 + luckBonus * (idx + 0.5));
    const styleMult = toolStyle && c.preferredTools?.includes(toolStyle) ? 1.75 : 1;
    return {
      catchDef: c,
      weight: baseWeight * styleMult
    };
  });
  const total = weighted.reduce((sum, w) => sum + w.weight, 0);
  let roll = rng() * total;
  for (const entry of weighted) {
    roll -= entry.weight;
    if (roll <= 0) return entry.catchDef;
  }
  return weighted[weighted.length - 1].catchDef;
}

export type ConsumableQuickSlotRole = 'food_hp' | 'mp_potion' | 'inventory_only';

/**
 * Classifies every consumable into Lutik's clear game-wide sustain pillar:
 * - `food_hp` (Food Quickslot Q / Slot 0): Cooked food (primary HP healing) & early/tiered HP restorative vials.
 * - `mp_potion` (MP Quickslot E / Slot 1): Crafted/tiered MP restorative potions (Sapphire, Greater Azure, Supreme Astral).
 * - `inventory_only` (Bag/Inventory only — no quickslots): Stat-buff Elixirs, Tonics, Runes, Whetstones & Scrolls.
 */
export function getConsumableQuickSlotRole(templateId: string | undefined | null): ConsumableQuickSlotRole | null {
  if (!templateId) return null;
  const tpl = ITEM_TEMPLATES[templateId];
  if (!tpl || tpl.kind !== 'consumable') return null;
  if (tpl.icon === 'food' || tpl.icon === 'hp_pot' || tpl.icon === 'potion_hp') {
    return 'food_hp';
  }
  if (tpl.icon === 'mp_pot' || tpl.icon === 'potion_mp') {
    return 'mp_potion';
  }
  return 'inventory_only';
}

export function canBindConsumableToQuickSlot(
  templateId: string | undefined | null,
  slotIndex: 0 | 1
): boolean {
  const role = getConsumableQuickSlotRole(templateId);
  if (slotIndex === 0) return role === 'food_hp';
  return role === 'mp_potion';
}

export function getQuickConsumableSlots(player: Pick<PlayerState, 'quickConsumables'>): [string, string] {
  const raw = player.quickConsumables;
  if (!Array.isArray(raw)) {
    return ['', ''];
  }
  const q = typeof raw[0] === 'string' && canBindConsumableToQuickSlot(raw[0], 0) ? raw[0] : '';
  const e = typeof raw[1] === 'string' && canBindConsumableToQuickSlot(raw[1], 1) ? raw[1] : '';
  return [q, e];
}

/**
 * Toggles a quickbar consumable slot (`0 = Q Food/HP`, `1 = E Mana/MP`):
 * - If `templateId` is empty OR already bound in `slotIndex`, clears the slot (`''`) so items can be
 *   taken off the bar cleanly without replacing them.
 * - Otherwise binds `templateId` into `slotIndex` (if valid for that slot role).
 */
export function toggleQuickConsumableSlot(
  currentSlots: readonly [string, string],
  slotIndex: 0 | 1,
  templateId: string
): [string, string] {
  const next: [string, string] = [currentSlots[0] ?? '', currentSlots[1] ?? ''];
  if (!templateId || next[slotIndex] === templateId) {
    next[slotIndex] = '';
    return next;
  }
  if (canBindConsumableToQuickSlot(templateId, slotIndex)) {
    next[slotIndex] = templateId;
  }
  return next;
}

/**
 * Orders Backpack items so bound Quickbar consumables always appear first (`Q` Food/HP first,
 * `E` Mana/MP second), followed by all remaining items in their existing relative order.
 */
export function orderBagItemsWithQuickSlotsFirst<T extends { kind: string; templateId: string }>(
  items: readonly T[],
  quickSlots: readonly [string, string]
): T[] {
  const [slotQ, slotE] = quickSlots;
  if (!slotQ && !slotE) return [...items];

  const getRank = (item: T): number => {
    if (item.kind !== 'consumable') return 2;
    const role = getConsumableQuickSlotRole(item.templateId);
    if (slotQ && role === 'food_hp' && item.templateId === slotQ) return 0;
    if (slotE && role === 'mp_potion' && item.templateId === slotE) return 1;
    return 2;
  };

  return items
    .map((item, idx) => ({ item, idx, rank: getRank(item) }))
    .sort((a, b) => a.rank - b.rank || a.idx - b.idx)
    .map((entry) => entry.item);
}

export function getConsumableQuantity(
  player: Pick<PlayerState, 'inventory' | 'resourcePouches'>,
  templateId: string
): number {
  if (!templateId) return 0;
  let total = getResourcePouchItemQty(player.resourcePouches, templateId);
  for (const item of player.inventory) {
    if (item.templateId === templateId) {
      total += item.quantity;
    }
  }
  return total;
}

export type GatherMode = 'woodcutting' | 'mining' | 'herblore' | 'runecrafting';

export interface GatherStrikeOutcome {
  outcome: 'glance' | 'hit' | 'heavy';
  damage: 0 | 1 | 2;
  callout: string;
  color: string;
  statusHint: string;
}

export interface GatherMasteryProfile {
  mastery: RelativeMasteryResult;
  glanceChance: number;
  heavyChance: number;
  cleanHitPct: number;
}

/**
 * Relative Mastery probabilities for Woodcutting, Mining, Herblore & Runecrafting:
 * - Woodcutting swings briskly (~1.00s/chop), so Δ = 0 (Novice) uses a 94% chipping-swing rate
 *   (6% log-split chance per chop → ~12s average per Lv.1 Oak Log while actively chopping!),
 *   tightening smoothly on a convex mastery curve to 5% glances (95% clean cuts) at Δ = 22+.
 * - Mining swings briskly (~1.00s/strike), so Δ = 0 (Novice) uses an 88% tough-rock glance rate
 *   (12% crack chance per strike across 3 HP → ~18s average per Lv.1 Copper Ore!),
 *   tightening smoothly on the same convex mastery curve to 5% glances (95% clean cracks) at Δ = 22+.
 * - Herblore/Runecrafting: Δ = 0 58% glancing rate, scaling linearly to 5% at Δ = 22+.
 */
export function computeGatherMasteryProfile(
  mode: GatherMode,
  skillLevel: number,
  toolTier: number,
  reqLevel: number
): GatherMasteryProfile {
  const mastery = computeEffectiveMasteryDelta(skillLevel, reqLevel, toolTier);
  let glanceChance: number;
  if (mode === 'woodcutting') {
    const progress = Math.min(1, mastery.effectiveDelta / 22);
    glanceChance = Number(Math.max(0.05, Math.min(0.94, 0.94 - 0.89 * Math.pow(progress, 1.35))).toFixed(3));
  } else if (mode === 'mining') {
    const progress = Math.min(1, mastery.effectiveDelta / 22);
    glanceChance = Number(Math.max(0.05, Math.min(0.88, 0.88 - 0.83 * Math.pow(progress, 1.35))).toFixed(3));
  } else {
    const baseGlance = 0.58;
    glanceChance = Number(Math.max(0.05, Math.min(0.75, baseGlance - mastery.effectiveDelta * 0.0305)).toFixed(3));
  }
  const heavyChance = Number(Math.max(0.03, Math.min(0.36, 0.03 + mastery.effectiveDelta * 0.015)).toFixed(3));
  const cleanHitPct = Math.round((1 - glanceChance) * 100);
  return { mastery, glanceChance, heavyChance, cleanHitPct };
}

/**
 * Rolls an organic, non-repetitive gathering blow using the Relative Mastery Curve
 * so freshly unlocked tiers feel genuinely slow & clumsy until you master them or
 * upgrade your axe/pickaxe.
 */
export function rollGatherStrikeOutcome(
  mode: GatherMode,
  skillLevel: number,
  toolTier: number,
  reqLevel: number,
  rng: () => number = Math.random
): GatherStrikeOutcome {
  const { glanceChance, heavyChance } = computeGatherMasteryProfile(mode, skillLevel, toolTier, reqLevel);

  const r = rng();
  const flavorIdx = Math.floor(rng() * 3) % 3;

  if (r < glanceChance) {
    if (mode === 'mining') {
      const calls = ['TINK!', 'GLANCE!', 'HARD ROCK!'];
      return {
        outcome: 'glance',
        damage: 0,
        callout: calls[flavorIdx],
        color: '#94a3b8',
        statusHint: 'Tough seam — glancing strike'
      };
    }
    if (mode === 'woodcutting') {
      const calls = ['THUD!', 'KNOT!', 'BARK!'];
      return {
        outcome: 'glance',
        damage: 0,
        callout: calls[flavorIdx],
        color: '#c8a97e',
        statusHint: 'Working through tough bark'
      };
    }
    if (mode === 'herblore') {
      const calls = ['TUG...', 'STIFF STEM', 'RUSTLE...'];
      return {
        outcome: 'glance',
        damage: 0,
        callout: calls[flavorIdx],
        color: '#a7f3d0',
        statusHint: 'Working loose a tough stem...'
      };
    }
    const calls = ['HUM...', 'RESIST...', 'STATIC...'];
    return {
      outcome: 'glance',
      damage: 0,
      callout: calls[flavorIdx],
      color: '#a5b4fc',
      statusHint: 'Attuning to monolith resonance...'
    };
  }

  if (r >= 1 - heavyChance) {
    if (mode === 'mining') {
      return {
        outcome: 'heavy',
        damage: 2,
        callout: 'VEIN SPLIT! 2×',
        color: '#fb923c',
        statusHint: 'Clean vein split!'
      };
    }
    if (mode === 'woodcutting') {
      return {
        outcome: 'heavy',
        damage: 2,
        callout: 'DEEP CUT! +XP',
        color: '#ffd54f',
        statusHint: 'Deep bite into heartwood!'
      };
    }
    if (mode === 'herblore') {
      return {
        outcome: 'heavy',
        damage: 2,
        callout: 'CLEAN ROOT! 2×',
        color: '#4ade80',
        statusHint: 'Clean root pull!'
      };
    }
    return {
      outcome: 'heavy',
      damage: 2,
      callout: 'SURGE! 2×',
      color: '#e879f9',
      statusHint: 'Resonant arcane surge!'
    };
  }

  if (mode === 'mining') {
    const calls = ['CLINK!', 'CHIP!', 'CRACK!'];
    return {
      outcome: 'hit',
      damage: 1,
      callout: calls[flavorIdx],
      color: '#cbd5e1',
      statusHint: 'Chipping loose ore...'
    };
  }
  if (mode === 'woodcutting') {
    const calls = ['CHOP!', 'HACK!', 'SPLIT!'];
    return {
      outcome: 'hit',
      damage: 1,
      callout: calls[flavorIdx],
      color: '#c8a97e',
      statusHint: 'Biting into the trunk...'
    };
  }
  if (mode === 'herblore') {
    const calls = ['SNIP!', 'CLIP!', 'PLUCK!'];
    return {
      outcome: 'hit',
      damage: 1,
      callout: calls[flavorIdx],
      color: '#86efac',
      statusHint: 'Trimming fresh leaves...'
    };
  }
  const calls = ['SIPHON!', 'DRAW!', 'PULSE!'];
  return {
    outcome: 'hit',
    damage: 1,
    callout: calls[flavorIdx],
    color: '#c084fc',
    statusHint: 'Drawing arcane essence...'
  };
}

/**
 * Computes next gather tick delay:
 * - Woodcutting & Mining lock to a rock-solid, consistent swing tempo with zero random overhead pauses.
 * - Herblore / Runecrafting / generic add subtle ±22% organic tempo variation (rng=0.5 returns exact 1.0x).
 */
export function rollGatherIntervalJitter(
  baseIntervalMs: number,
  outcome: 'glance' | 'hit' | 'heavy',
  rng: () => number = Math.random,
  mode?: GatherMode
): number {
  if (mode === 'woodcutting' || mode === 'mining') {
    return Math.max(400, Math.round(baseIntervalMs));
  }
  const jitterMult = 0.78 + rng() * 0.44;
  const outcomeMult = outcome === 'glance' ? 0.94 : outcome === 'heavy' ? 1.12 : 1.0;
  return Math.max(400, Math.round(baseIntervalMs * jitterMult * outcomeMult));
}

/**
 * Rolls how many logs a standing tree holds before felling, scaling strictly by tree tier:
 * - Oak Tree (Lv.1): always 1 log
 * - Silver Birch (Lv.12): 2–3 logs
 * - Weeping Willow (Lv.25): 3–5 logs
 * - Ancient Elderwood (Lv.55): 5–7 logs
 * - Ashen Ironwood (Lv.105): 7–10 logs
 */
export function rollTreeLogReserve(
  treeDef: Pick<WoodcuttingTreeTierDef, 'minLogs' | 'maxLogs'>,
  rng: () => number = Math.random
): number {
  const min = Math.max(1, Math.floor(treeDef.minLogs));
  const max = Math.max(min, Math.floor(treeDef.maxLogs));
  if (min === max) return min;
  const span = max - min;
  const r = Math.max(0, Math.min(0.999999, rng()));
  return min + Math.floor(r * (span + 1));
}

/**
 * Varies rock/tree/bush/monolith toughness on spawn or respawn so consecutive nodes never
 * take the exact same predictable number of blows.
 */
export function rollNodeToughness(
  baseHp: number,
  mode: GatherMode,
  rng: () => number = Math.random
): number {
  const r = rng();
  if (mode === 'herblore') {
    // 2..3 snips (occasionally 4 on thick patches)
    return r < 0.35 ? 2 : r < 0.85 ? 3 : 4;
  }
  if (mode === 'runecrafting') {
    // 2..4 arcane siphon draws
    return r < 0.25 ? 2 : r < 0.75 ? 3 : 4;
  }
  // Trees & Ore Veins: baseHp - 1 to baseHp + 2 (min 2; at rng=0.5 stays at baseHp for deterministic tests!)
  const delta = r < 0.22 ? -1 : r < 0.62 ? 0 : r < 0.86 ? 1 : 2;
  return Math.max(2, baseHp + delta);
}

// ==================== MINING BONUS UNCUT GEM DROPS ====================

const MINING_GEM_TABLE_BY_ORE: Record<
  string,
  { baseChance: number; gems: Array<{ templateId: string; weight: number }> }
> = {
  copper_vein: {
    baseChance: 0.14,
    gems: [
      { templateId: 'uncut_sapphire', weight: 76 },
      { templateId: 'uncut_emerald', weight: 24 }
    ]
  },
  silver_vein: {
    baseChance: 0.16,
    gems: [
      { templateId: 'uncut_sapphire', weight: 55 },
      { templateId: 'uncut_emerald', weight: 45 }
    ]
  },
  iron_vein: {
    baseChance: 0.17,
    gems: [
      { templateId: 'uncut_sapphire', weight: 32 },
      { templateId: 'uncut_emerald', weight: 48 },
      { templateId: 'uncut_ruby', weight: 20 }
    ]
  },
  mithril_vein: {
    baseChance: 0.2,
    gems: [
      { templateId: 'uncut_emerald', weight: 25 },
      { templateId: 'uncut_ruby', weight: 45 },
      { templateId: 'uncut_diamond', weight: 30 }
    ]
  },
  starlight_vein: {
    baseChance: 0.23,
    gems: [
      { templateId: 'uncut_ruby', weight: 20 },
      { templateId: 'uncut_diamond', weight: 42 },
      { templateId: 'uncut_starlight_opal', weight: 38 }
    ]
  },
  magma_vein: {
    baseChance: 0.25,
    gems: [
      { templateId: 'uncut_diamond', weight: 28 },
      { templateId: 'uncut_starlight_opal', weight: 46 },
      { templateId: 'uncut_obsidian_heart', weight: 26 }
    ]
  },
  obsidian_vein: {
    baseChance: 0.28,
    gems: [
      { templateId: 'uncut_starlight_opal', weight: 38 },
      { templateId: 'uncut_obsidian_heart', weight: 62 }
    ]
  }
};

/**
 * Rolls whether mining an ore vein uncovers a bonus Uncut Gem for Crafting Rings & Necklaces.
 */
export function rollMiningBonusGem(
  oreTierId: string,
  gemFindBonusPct = 0,
  rng: () => number = Math.random
): string | null {
  const table = MINING_GEM_TABLE_BY_ORE[oreTierId] ?? MINING_GEM_TABLE_BY_ORE.copper_vein;
  const chance = Math.min(0.55, table.baseChance + Math.max(0, gemFindBonusPct));
  if (rng() >= chance) return null;
  const totalWeight = table.gems.reduce((s, g) => s + g.weight, 0);
  let pick = rng() * totalWeight;
  for (const g of table.gems) {
    pick -= g.weight;
    if (pick <= 0) return g.templateId;
  }
  return table.gems[table.gems.length - 1]?.templateId ?? 'uncut_sapphire';
}

// ==================== PERMANENT SKILL MILESTONE BOOSTS ====================

export const SKILL_MILESTONE_LEVELS = [10, 25, 50, 80, 120, 160, 200] as const;

export interface SkillMilestoneTier {
  level: number;
  label: string;
}

export interface SkillMilestoneDef {
  skill: keyof PlayerSkills;
  title: string;
  summary: string;
  tiers: readonly SkillMilestoneTier[];
}

export interface SkillMilestoneBonuses {
  maxHpFlat: number;
  maxMpFlat: number;
  defenseFlat: number;
  critFlat: number;
  foodHealBonusPct: number;
  elixirDurationBonusPct: number;
  jewelryStatBonusPct: number;
  arrowSaveBonusPct: number;
  runeSaveBonusPct: number;
  enchantPowerBonusPct: number;
  gemFindBonusPct: number;
  upgradeSuccessBonusPct: number;
  bossDamageBonusPct: number;
  bonusLogChancePct: number;
  fishSpeedBonusPct: number;
  moveSpeedBonusPct: number;
  moveSkillCdrPct: number;
  farmYieldBonusPct: number;
  ranchYieldBonusPct: number;
  ranchRegenFlat: number;
  unlockedCount: number;
}

const MILESTONE_VALUES = {
  miningDefense: [2, 4, 7, 11, 16, 22, 30],
  miningGemPct: [0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14],
  woodcuttingHp: [10, 25, 45, 75, 115, 165, 225],
  woodcuttingLogPct: [0.03, 0.05, 0.08, 0.1, 0.13, 0.16, 0.2],
  fishingHp: [10, 25, 45, 75, 115, 165, 225],
  fishingSpeedPct: [0.03, 0.05, 0.08, 0.1, 0.13, 0.16, 0.2],
  cookingHealPct: [0.04, 0.07, 0.11, 0.15, 0.2, 0.25, 0.3],
  smithingDefense: [2, 5, 9, 14, 20, 28, 38],
  smithingUpgradePct: [0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14],
  fletchingCrit: [1, 2, 3, 4, 5, 6, 8],
  fletchingArrowSavePct: [0.05, 0.08, 0.11, 0.14, 0.18, 0.22, 0.25],
  craftingJewelryPct: [0.05, 0.1, 0.15, 0.22, 0.3, 0.38, 0.5],
  herbloreDurationPct: [0.08, 0.15, 0.22, 0.3, 0.4, 0.5, 0.6],
  runecraftingMp: [8, 18, 32, 50, 75, 105, 145],
  enchantPowerPct: [0.04, 0.07, 0.1, 0.14, 0.18, 0.22, 0.28],
  slayerBossPct: [0.02, 0.04, 0.06, 0.09, 0.12, 0.15, 0.2],
  wayfaringMovePct: [0.02, 0.04, 0.07, 0.1, 0.13, 0.15, 0.18],
  wayfaringCdrPct: [0.04, 0.08, 0.12, 0.16, 0.2, 0.24, 0.28],
  farmingHp: [20, 45, 85, 145, 225, 330, 460],
  farmingYieldPct: [0.08, 0.15, 0.24, 0.34, 0.46, 0.58, 0.7],
  ranchingDefense: [4, 9, 16, 26, 39, 55, 75],
  ranchingRegen: [2, 4, 7, 11, 15, 20, 25],
  ranchingYieldPct: [0.1, 0.18, 0.28, 0.38, 0.48, 0.6, 0.7]
} as const;

function countReachedMilestones(level: number): number {
  let count = 0;
  for (const lv of SKILL_MILESTONE_LEVELS) {
    if (level >= lv) count += 1;
  }
  return count;
}

export const SKILL_MILESTONE_DEFS: Partial<Record<keyof PlayerSkills, SkillMilestoneDef>> = {
  mining: {
    skill: 'mining',
    title: 'Stoneborn Resilience',
    summary: 'Grants permanent Defense & bonus Uncut Gem discovery while Mining.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.miningDefense[i]} DEF & +${Math.round(MILESTONE_VALUES.miningGemPct[i] * 100)}% Gem Find`
    }))
  },
  woodcutting: {
    skill: 'woodcutting',
    title: 'Heartwood Vigor',
    summary: 'Grants permanent Max HP & bonus log chance across all classes.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.woodcuttingHp[i]} Max HP & +${Math.round(MILESTONE_VALUES.woodcuttingLogPct[i] * 100)}% Bonus Logs`
    }))
  },
  fishing: {
    skill: 'fishing',
    title: 'Tideborn Stamina',
    summary: 'Grants permanent Max HP & brisker Fishing pace for every hero.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.fishingHp[i]} Max HP & +${Math.round(MILESTONE_VALUES.fishingSpeedPct[i] * 100)}% Catch Speed`
    }))
  },
  cooking: {
    skill: 'cooking',
    title: 'Gourmet Nourishment',
    summary: 'Increases HP restored by every cooked meal you eat in combat.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${Math.round(MILESTONE_VALUES.cookingHealPct[i] * 100)}% Food Healing`
    }))
  },
  smithing: {
    skill: 'smithing',
    title: 'Tempered Masterwork',
    summary: 'Grants permanent Defense & improves Starlight Stone enhancement odds.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.smithingDefense[i]} DEF & +${Math.round(MILESTONE_VALUES.smithingUpgradePct[i] * 100)}% Forge Success`
    }))
  },
  fletching: {
    skill: 'fletching',
    title: 'Keen Eye & True Flight',
    summary: 'Grants permanent Crit Chance for all classes & Arrow conservation for Bowmen.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.fletchingCrit[i]}% Crit & +${Math.round(MILESTONE_VALUES.fletchingArrowSavePct[i] * 100)}% Arrow Save`
    }))
  },
  crafting: {
    skill: 'crafting',
    title: 'Master Jeweler',
    summary: 'Amplifies all stats granted by equipped Rings & Necklaces for every class!',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${Math.round(MILESTONE_VALUES.craftingJewelryPct[i] * 100)}% Ring & Necklace Stats`
    }))
  },
  herblore: {
    skill: 'herblore',
    title: 'Alchemical Potency',
    summary: 'Extends timed Elixir duration & boosts MP Potion recovery.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${Math.round(MILESTONE_VALUES.herbloreDurationPct[i] * 100)}% Elixir Duration & MP Restore`
    }))
  },
  runecrafting: {
    skill: 'runecrafting',
    title: 'Arcane Enchanting',
    summary: 'Grants permanent Max MP & stronger Shield/Ward Power across every class.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.runecraftingMp[i]} Max MP & +${Math.round(MILESTONE_VALUES.enchantPowerPct[i] * 100)}% Ward Power`
    }))
  },
  slayer: {
    skill: 'slayer',
    title: 'Apex Hunter',
    summary: 'Increases damage dealt to Bosses, Elites & Superior monsters for all classes.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${Math.round(MILESTONE_VALUES.slayerBossPct[i] * 100)}% Boss & Elite Damage`
    }))
  },
  wayfaring: {
    skill: 'wayfaring',
    title: "Trailblazer's Stride",
    summary: 'Grants permanent Movement Speed & shorter Movement-Ability cooldowns across every class.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${Math.round(MILESTONE_VALUES.wayfaringMovePct[i] * 100)}% Move Speed & -${Math.round(MILESTONE_VALUES.wayfaringCdrPct[i] * 100)}% Dash CD`
    }))
  },
  farming: {
    skill: 'farming',
    title: 'Bountiful Harvest',
    summary: 'Grants permanent Max HP for all classes & bonus yield from Farm Plots and wild Herb Patches.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.farmingHp[i]} Max HP & +${Math.round(MILESTONE_VALUES.farmingYieldPct[i] * 100)}% Harvest Yield`
    }))
  },
  ranching: {
    skill: 'ranching',
    title: "Hearthkeeper's Bond",
    summary: 'Grants permanent Defense, Passive HP Regen & bonus produce from happy Ranch pastures.',
    tiers: SKILL_MILESTONE_LEVELS.map((level, i) => ({
      level,
      label: `+${MILESTONE_VALUES.ranchingDefense[i]} DEF, +${MILESTONE_VALUES.ranchingRegen[i]} HP/2s & +${Math.round(MILESTONE_VALUES.ranchingYieldPct[i] * 100)}% Ranch Yield`
    }))
  }
};

export function computeSkillMilestoneBonuses(skills?: Partial<PlayerSkills> | null): SkillMilestoneBonuses {
  const s = skills ?? {};
  const mIdx = countReachedMilestones(s.mining?.level ?? 1) - 1;
  const wIdx = countReachedMilestones(s.woodcutting?.level ?? 1) - 1;
  const fIdx = countReachedMilestones(s.fishing?.level ?? 1) - 1;
  const cIdx = countReachedMilestones(s.cooking?.level ?? 1) - 1;
  const smIdx = countReachedMilestones(s.smithing?.level ?? 1) - 1;
  const flIdx = countReachedMilestones(s.fletching?.level ?? 1) - 1;
  const crIdx = countReachedMilestones(s.crafting?.level ?? 1) - 1;
  const hIdx = countReachedMilestones(s.herblore?.level ?? 1) - 1;
  const rcIdx = countReachedMilestones(s.runecrafting?.level ?? 1) - 1;
  const slIdx = countReachedMilestones(s.slayer?.level ?? 1) - 1;
  const wfIdx = countReachedMilestones(s.wayfaring?.level ?? 1) - 1;
  const fmIdx = countReachedMilestones(s.farming?.level ?? 1) - 1;
  const rnIdx = countReachedMilestones(s.ranching?.level ?? 1) - 1;

  const unlockedCount =
    (mIdx + 1) +
    (wIdx + 1) +
    (fIdx + 1) +
    (cIdx + 1) +
    (smIdx + 1) +
    (flIdx + 1) +
    (crIdx + 1) +
    (hIdx + 1) +
    (rcIdx + 1) +
    (slIdx + 1) +
    (wfIdx + 1) +
    (fmIdx + 1) +
    (rnIdx + 1);

  return {
    maxHpFlat:
      (wIdx >= 0 ? MILESTONE_VALUES.woodcuttingHp[wIdx] : 0) +
      (fIdx >= 0 ? MILESTONE_VALUES.fishingHp[fIdx] : 0) +
      (fmIdx >= 0 ? MILESTONE_VALUES.farmingHp[fmIdx] : 0),
    maxMpFlat: rcIdx >= 0 ? MILESTONE_VALUES.runecraftingMp[rcIdx] : 0,
    defenseFlat:
      (mIdx >= 0 ? MILESTONE_VALUES.miningDefense[mIdx] : 0) +
      (smIdx >= 0 ? MILESTONE_VALUES.smithingDefense[smIdx] : 0) +
      (rnIdx >= 0 ? MILESTONE_VALUES.ranchingDefense[rnIdx] : 0),
    critFlat: flIdx >= 0 ? MILESTONE_VALUES.fletchingCrit[flIdx] : 0,
    foodHealBonusPct: cIdx >= 0 ? MILESTONE_VALUES.cookingHealPct[cIdx] : 0,
    elixirDurationBonusPct: hIdx >= 0 ? MILESTONE_VALUES.herbloreDurationPct[hIdx] : 0,
    jewelryStatBonusPct: crIdx >= 0 ? MILESTONE_VALUES.craftingJewelryPct[crIdx] : 0,
    arrowSaveBonusPct: flIdx >= 0 ? MILESTONE_VALUES.fletchingArrowSavePct[flIdx] : 0,
    runeSaveBonusPct: 0,
    enchantPowerBonusPct: rcIdx >= 0 ? MILESTONE_VALUES.enchantPowerPct[rcIdx] : 0,
    gemFindBonusPct: mIdx >= 0 ? MILESTONE_VALUES.miningGemPct[mIdx] : 0,
    upgradeSuccessBonusPct: smIdx >= 0 ? MILESTONE_VALUES.smithingUpgradePct[smIdx] : 0,
    bossDamageBonusPct: slIdx >= 0 ? MILESTONE_VALUES.slayerBossPct[slIdx] : 0,
    bonusLogChancePct: wIdx >= 0 ? MILESTONE_VALUES.woodcuttingLogPct[wIdx] : 0,
    fishSpeedBonusPct: fIdx >= 0 ? MILESTONE_VALUES.fishingSpeedPct[fIdx] : 0,
    moveSpeedBonusPct: wfIdx >= 0 ? MILESTONE_VALUES.wayfaringMovePct[wfIdx] : 0,
    moveSkillCdrPct: wfIdx >= 0 ? MILESTONE_VALUES.wayfaringCdrPct[wfIdx] : 0,
    farmYieldBonusPct: fmIdx >= 0 ? MILESTONE_VALUES.farmingYieldPct[fmIdx] : 0,
    ranchYieldBonusPct: rnIdx >= 0 ? MILESTONE_VALUES.ranchingYieldPct[rnIdx] : 0,
    ranchRegenFlat: rnIdx >= 0 ? MILESTONE_VALUES.ranchingRegen[rnIdx] : 0,
    unlockedCount
  };
}

export function getSkillMilestoneSummary(
  skill: keyof PlayerSkills,
  level: number
): { current: SkillMilestoneTier | null; next: SkillMilestoneTier | null; title: string; summary: string } | null {
  const def = SKILL_MILESTONE_DEFS[skill];
  if (!def) return null;
  let current: SkillMilestoneTier | null = null;
  let next: SkillMilestoneTier | null = null;
  for (const tier of def.tiers) {
    if (level >= tier.level) {
      current = tier;
    } else if (!next) {
      next = tier;
    }
  }
  return { current, next, title: def.title, summary: def.summary };
}

// ==================== WAVE 2: WAYFARING, FARMING & NON-VIOLENT RANCHING ====================

export interface WayfaringObstacleDef {
  nodeId: string;
  zoneId: string;
  name: string;
  actionVerb: string;
  reqLevel: number;
  xp: number;
  lapBonusXp?: number;
  markChance: number; // 0..1 chance to award a Wayfarer's Mark
  destX: number;
  destY: number;
  /** 1..3 for the 3-post Valenhold Town Trail Circuit (omit for standalone regional shortcuts). */
  circuitIndex?: 1 | 2 | 3;
  location: string;
  summary: string;
}

export const WAYFARING_OBSTACLES: Record<string, WayfaringObstacleDef> = {
  wayfare_valenhold_1: {
    nodeId: 'wayfare_valenhold_1',
    zoneId: 'meadows',
    name: 'Heartland Trail Post I',
    actionVerb: 'vaulted the Meadow Runner Hurdle',
    reqLevel: 1,
    xp: 36,
    markChance: 0.25,
    destX: 20,
    destY: 20,
    circuitIndex: 1,
    location: 'West Meadows • Heartland Agility Park (Circuit 1/3)',
    summary: 'Start of the Heartland Runner’s Trail just east of Valenhold — vault east along the grassy sprint lane.'
  },
  wayfare_valenhold_2: {
    nodeId: 'wayfare_valenhold_2',
    zoneId: 'meadows',
    name: 'Heartland Trail Post II',
    actionVerb: 'leapt the Clover Ridge Rail',
    reqLevel: 1,
    xp: 42,
    markChance: 0.3,
    destX: 22,
    destY: 16,
    circuitIndex: 2,
    location: 'West Meadows • Heartland Agility Park (Circuit 2/3)',
    summary: 'Second post of the Heartland Runner’s Trail — spring north up the clover ridge.'
  },
  wayfare_valenhold_3: {
    nodeId: 'wayfare_valenhold_3',
    zoneId: 'meadows',
    name: 'Heartland Trail Post III',
    actionVerb: 'sprang over the Millside Berm',
    reqLevel: 1,
    xp: 48,
    lapBonusXp: 95,
    markChance: 0.45,
    destX: 14,
    destY: 19,
    circuitIndex: 3,
    location: 'West Meadows • Heartland Agility Park (Circuit 3/3)',
    summary: 'Finish the 3-post Heartland Runner’s Trail in order for +95 Lap Bonus XP & guaranteed Wayfarer Mark!'
  },
  wayfare_mirrorlake_pier: {
    nodeId: 'wayfare_mirrorlake_pier',
    zoneId: 'mirrorlake',
    name: 'Mirrorlake Shore Pier Vault',
    actionVerb: 'vaulted down the Mirrorlake Shore Pier',
    reqLevel: 5,
    xp: 64,
    markChance: 0.35,
    destX: 4,
    destY: 17,
    location: 'Mirrorlake Shore',
    summary: 'Weathered timber pier run speeding anglers swiftly along Mirrorlake’s western shoreline.'
  },
  wayfare_meadows_brook: {
    nodeId: 'wayfare_meadows_brook',
    zoneId: 'meadows',
    name: 'Meadows Brook Stepping-Stones',
    actionVerb: 'bounded across the Brook Stones',
    reqLevel: 8,
    xp: 84,
    markChance: 0.4,
    destX: 51,
    destY: 14,
    location: 'West Meadows & Old Mill',
    summary: 'Agile stepping-stone crossing speeding travel east across Sunlit Brook toward Sunbrook Crossing.'
  },
  wayfare_ironpeak_handhold: {
    nodeId: 'wayfare_ironpeak_handhold',
    zoneId: 'ironpeak',
    name: 'Ironpeak Switchback Handhold',
    actionVerb: 'scaled the Ironpeak Switchback Handholds',
    reqLevel: 10,
    xp: 102,
    markChance: 0.42,
    destX: 11,
    destY: 6,
    location: 'Ironpeak Mines',
    summary: 'Pitoned quarry handholds scaling directly up the cliff face to upper Copper & Tin-Silver ledges.'
  },
  wayfare_whisper_1: {
    nodeId: 'wayfare_whisper_1',
    zoneId: 'whisperwood',
    name: 'Whisperwood Canopy Post I',
    actionVerb: 'vaulted the Whisperwood Canopy Beam',
    reqLevel: 12,
    xp: 108,
    markChance: 0.42,
    destX: 38,
    destY: 2,
    circuitIndex: 1,
    location: 'Whisperwood Glade • Canopy Circuit (Circuit 1/3)',
    summary: 'Start of the Lv.12 Whisperwood Canopy Circuit — spring east along the pine bough walkway.'
  },
  wayfare_whisper_2: {
    nodeId: 'wayfare_whisper_2',
    zoneId: 'whisperwood',
    name: 'Whisperwood Canopy Post II',
    actionVerb: 'leapt across the Silver Birch Strut',
    reqLevel: 12,
    xp: 118,
    markChance: 0.46,
    destX: 46,
    destY: 2,
    circuitIndex: 2,
    location: 'Whisperwood Glade • Canopy Circuit (Circuit 2/3)',
    summary: 'Second post of the Whisperwood Canopy Circuit — vault across the high birch timber beam.'
  },
  wayfare_whisper_3: {
    nodeId: 'wayfare_whisper_3',
    zoneId: 'whisperwood',
    name: 'Whisperwood Canopy Post III',
    actionVerb: 'glided down the Canopy Rope-Drop',
    reqLevel: 12,
    xp: 128,
    lapBonusXp: 150,
    markChance: 0.58,
    destX: 32,
    destY: 2,
    circuitIndex: 3,
    location: 'Whisperwood Glade • Canopy Circuit (Circuit 3/3)',
    summary: 'Finish the 3-post Whisperwood Canopy Circuit in order for +150 Lap Bonus XP & guaranteed Wayfarer Mark!'
  },
  wayfare_briarwood_vine: {
    nodeId: 'wayfare_briarwood_vine',
    zoneId: 'briarwood_thicket',
    name: 'Briarwood Ridge Vine-Swing',
    actionVerb: 'swung across the Briarwood Ridge Vine',
    reqLevel: 15,
    xp: 132,
    markChance: 0.48,
    destX: 38,
    destY: 2,
    location: 'Briarwood Thicket',
    summary: 'Stout ranger vine-line arcing east over the thorn-choked Briarwood ridge.'
  },
  wayfare_whisperwood_canopy: {
    nodeId: 'wayfare_whisperwood_canopy',
    zoneId: 'whisperwood',
    name: 'Whisperwood Canopy Zipline',
    actionVerb: 'zipped across the Whisperwood Canopy',
    reqLevel: 18,
    xp: 145,
    markChance: 0.5,
    destX: 31,
    destY: 17,
    location: 'Whisperwood Edge',
    summary: 'Forest canopy rope-line launching scouts north into the Birch & Elderwood groves.'
  },
  wayfare_bastion_1: {
    nodeId: 'wayfare_bastion_1',
    zoneId: 'frontier_outpost',
    name: 'Bastion Wall-Run Post I',
    actionVerb: 'vaulted the Bastion South Parapet',
    reqLevel: 22,
    xp: 165,
    markChance: 0.5,
    destX: 14,
    destY: 19,
    circuitIndex: 1,
    location: 'Frontier Bastion • Wall-Run Circuit (Circuit 1/3)',
    summary: 'Start of the Lv.22 Frontier Bastion Wall-Run Circuit — sprint east across the southern stone battlements.'
  },
  wayfare_bastion_2: {
    nodeId: 'wayfare_bastion_2',
    zoneId: 'frontier_outpost',
    name: 'Bastion Wall-Run Post II',
    actionVerb: 'hurdled the Bastion Guard Barricade',
    reqLevel: 22,
    xp: 178,
    markChance: 0.54,
    destX: 26,
    destY: 19,
    circuitIndex: 2,
    location: 'Frontier Bastion • Wall-Run Circuit (Circuit 2/3)',
    summary: 'Second post of the Frontier Bastion Wall-Run Circuit — vault east toward the garrison flank.'
  },
  wayfare_bastion_3: {
    nodeId: 'wayfare_bastion_3',
    zoneId: 'frontier_outpost',
    name: 'Bastion Wall-Run Post III',
    actionVerb: 'bounded up the East Battlement Walk',
    reqLevel: 22,
    xp: 192,
    lapBonusXp: 230,
    markChance: 0.65,
    destX: 24,
    destY: 10,
    circuitIndex: 3,
    location: 'Frontier Bastion • Wall-Run Circuit (Circuit 3/3)',
    summary: 'Finish the 3-post Frontier Bastion Wall-Run Circuit in order for +230 Lap Bonus XP & guaranteed Wayfarer Mark!'
  },
  wayfare_timberlands_river: {
    nodeId: 'wayfare_timberlands_river',
    zoneId: 'ironfang_timberlands',
    name: 'Ironfang Timber-Log Leap',
    actionVerb: 'leapt across the Ironfang Timber-Log Bridge',
    reqLevel: 24,
    xp: 185,
    markChance: 0.54,
    destX: 26,
    destY: 6,
    location: 'Ironfang Timberlands',
    summary: 'Felled frontier pine log shortcut vaulting scouts straight across the Ironfang warpath.'
  },
  wayfare_barrows_chasm: {
    nodeId: 'wayfare_barrows_chasm',
    zoneId: 'bonechill_barrows',
    name: 'Bonechill Cairn Leap',
    actionVerb: 'leapt across the Bonechill Cairn Terrace',
    reqLevel: 30,
    xp: 215,
    markChance: 0.58,
    destX: 21,
    destY: 11,
    location: 'Bonechill Barrows',
    summary: 'Agile tomb-ridge vault cutting directly east across the mist-shrouded central barrow terrace.'
  },
  wayfare_ironpeak_ridge: {
    nodeId: 'wayfare_ironpeak_ridge',
    zoneId: 'ironpeak',
    name: 'Ironpeak Ridge Grapple',
    actionVerb: 'grappled up Ironpeak Ridge',
    reqLevel: 32,
    xp: 225,
    markChance: 0.58,
    destX: 32,
    destY: 10,
    location: 'Ironpeak Foothills',
    summary: 'Iron piton & rope hoist vaulting miners straight up toward Collapsed Mine Pocket & Mountain Lift.'
  },
  wayfare_ashwatch_1: {
    nodeId: 'wayfare_ashwatch_1',
    zoneId: 'vanguard_camp',
    name: 'Ashwatch Rampart Post I',
    actionVerb: 'vaulted the Ashwatch Bastion Berm',
    reqLevel: 42,
    xp: 255,
    markChance: 0.6,
    destX: 15,
    destY: 20,
    circuitIndex: 1,
    location: 'Ashwatch Vanguard Camp • Rampart Circuit (Circuit 1/3)',
    summary: 'Start of the Lv.42 Ashwatch Rampart Circuit — sprint east along the volcanic stone parapets.'
  },
  wayfare_ashwatch_2: {
    nodeId: 'wayfare_ashwatch_2',
    zoneId: 'vanguard_camp',
    name: 'Ashwatch Rampart Post II',
    actionVerb: 'hurdled the Siege Supply Barricade',
    reqLevel: 42,
    xp: 270,
    markChance: 0.64,
    destX: 29,
    destY: 20,
    circuitIndex: 2,
    location: 'Ashwatch Vanguard Camp • Rampart Circuit (Circuit 2/3)',
    summary: 'Second post of the Ashwatch Rampart Circuit — vault across the east artillery flank.'
  },
  wayfare_ashwatch_3: {
    nodeId: 'wayfare_ashwatch_3',
    zoneId: 'vanguard_camp',
    name: 'Ashwatch Rampart Post III',
    actionVerb: 'scaled the Ashwatch Watch-Walk',
    reqLevel: 42,
    xp: 285,
    lapBonusXp: 360,
    markChance: 0.72,
    destX: 31,
    destY: 9,
    circuitIndex: 3,
    location: 'Ashwatch Vanguard Camp • Rampart Circuit (Circuit 3/3)',
    summary: 'Finish the 3-post Ashwatch Rampart Circuit in order for +360 Lap Bonus XP & guaranteed Wayfarer Mark!'
  },
  wayfare_foundry_gorge: {
    nodeId: 'wayfare_foundry_gorge',
    zoneId: 'foundry_approach',
    name: 'Foundry Magma Gorge Leap',
    actionVerb: 'leapt across the Foundry Magma Viaduct',
    reqLevel: 48,
    xp: 315,
    markChance: 0.68,
    destX: 24,
    destY: 12,
    location: 'Foundry Viaduct',
    summary: 'High-stakes grappling line soaring east across the glowing basalt viaduct chasm!'
  },
  wayfare_oasis_1: {
    nodeId: 'wayfare_oasis_1',
    zoneId: 'oasis_haven',
    name: 'Sunspire Palm Circuit I',
    actionVerb: 'vaulted the Oasis Courtyard Wall',
    reqLevel: 62,
    xp: 360,
    markChance: 0.64,
    destX: 15,
    destY: 20,
    circuitIndex: 1,
    location: 'Sunspire Oasis • Palm Circuit (Circuit 1/3)',
    summary: 'Start of the Lv.62 Sunspire Oasis Palm Circuit — dash east across the sandstone colonnade.'
  },
  wayfare_oasis_2: {
    nodeId: 'wayfare_oasis_2',
    zoneId: 'oasis_haven',
    name: 'Sunspire Palm Circuit II',
    actionVerb: 'hurdled the Spice Caravan Awning',
    reqLevel: 62,
    xp: 380,
    markChance: 0.68,
    destX: 29,
    destY: 20,
    circuitIndex: 2,
    location: 'Sunspire Oasis • Palm Circuit (Circuit 2/3)',
    summary: 'Second post of the Sunspire Oasis Palm Circuit — bound across the caravan market flank.'
  },
  wayfare_oasis_3: {
    nodeId: 'wayfare_oasis_3',
    zoneId: 'oasis_haven',
    name: 'Sunspire Palm Circuit III',
    actionVerb: 'scaled the Sunspire Oasis Terrace',
    reqLevel: 62,
    xp: 405,
    lapBonusXp: 520,
    markChance: 0.76,
    destX: 31,
    destY: 9,
    circuitIndex: 3,
    location: 'Sunspire Oasis • Palm Circuit (Circuit 3/3)',
    summary: 'Finish the 3-post Sunspire Oasis Palm Circuit in order for +520 Lap Bonus XP & guaranteed Wayfarer Mark!'
  },
  wayfare_aqueduct_span: {
    nodeId: 'wayfare_aqueduct_span',
    zoneId: 'dune_caravan_road',
    name: 'Aqueduct Span Leap',
    actionVerb: 'vaulted the Broken Sandstone Aqueduct',
    reqLevel: 68,
    xp: 445,
    markChance: 0.74,
    destX: 25,
    destY: 11,
    location: 'Dune Caravan Road',
    summary: 'Soaring sandstone arch leap over the Caravan Road aqueduct ravine!'
  },
  wayfare_dunes_glider: {
    nodeId: 'wayfare_dunes_glider',
    zoneId: 'sunscorched_dunes',
    name: 'Sunscorched Oasis Glider',
    actionVerb: 'glided across the Sunscorched Oasis',
    reqLevel: 58,
    xp: 360,
    markChance: 0.72,
    destX: 20,
    destY: 8,
    location: 'Sunscorched Dunes',
    summary: 'Thermal wind-sail shortcut soaring straight across the desert oasis in one leap!'
  },
  wayfare_frostpeak_bridge: {
    nodeId: 'wayfare_frostpeak_bridge',
    zoneId: 'frostpeak_summit',
    name: 'Frostpeak Ice-Crest Leap',
    actionVerb: 'soared over the Frostpeak Ice-Crest',
    reqLevel: 78,
    xp: 495,
    markChance: 0.85,
    destX: 17,
    destY: 11,
    location: 'Frostpeak Summit',
    summary: 'High-altitude alpine leap crossing the Frostpeak snow ridge toward Glacier Citadel.'
  }
};

export interface FarmSeedDef {
  seedTemplateId: string;
  cropName: string;
  outputTemplateId: string;
  reqLevel: number;
  growDurationMs: number;
  plantXp: number;
  harvestXp: number;
  minYield: number;
  maxYield: number;
  accentColor: string;
  summary: string;
}

export const FARM_SEED_DEFS: Record<string, FarmSeedDef> = {
  wheat_seed: {
    seedTemplateId: 'wheat_seed',
    cropName: 'Golden Wheat',
    outputTemplateId: 'golden_wheat',
    reqLevel: 1,
    growDurationMs: 45_000,
    plantXp: 16,
    harvestXp: 58,
    minYield: 3,
    maxYield: 5,
    accentColor: '#facc15',
    summary: 'Fast 45s grain crop — bake Omelettes & Tarts or feed your Ranch pastures.'
  },
  sunberry_seed: {
    seedTemplateId: 'sunberry_seed',
    cropName: 'Sunberry Bush',
    outputTemplateId: 'sunberry_cluster',
    reqLevel: 5,
    growDurationMs: 65_000,
    plantXp: 24,
    harvestXp: 92,
    minYield: 3,
    maxYield: 5,
    accentColor: '#fb7185',
    summary: 'Sweet 65s orchard berry patch yielding Sunberry Clusters for Sunberry Cream Tarts.'
  },
  flax_seed: {
    seedTemplateId: 'flax_seed',
    cropName: 'Silverflax Bloom',
    outputTemplateId: 'spun_flax',
    reqLevel: 12,
    growDurationMs: 90_000,
    plantXp: 36,
    harvestXp: 138,
    minYield: 3,
    maxYield: 4,
    accentColor: '#93c5fd',
    summary: 'Resilient 90s fiber crop yielding Spun Flax for Fletching arrow bundles & Crafting cloaks.'
  },
  sunleaf_seed: {
    seedTemplateId: 'sunleaf_seed',
    cropName: 'Cultivated Sunleaf',
    outputTemplateId: 'sunleaf_herb',
    reqLevel: 18,
    growDurationMs: 110_000,
    plantXp: 46,
    harvestXp: 180,
    minYield: 3,
    maxYield: 5,
    accentColor: '#4ade80',
    summary: 'Rich 110s herb bed producing reliable bulk Sunleaf Herbs for Herblore.'
  },
  sweetroot_seed: {
    seedTemplateId: 'sweetroot_seed',
    cropName: 'Hearth Sweetroot',
    outputTemplateId: 'sweetroot_tuber',
    reqLevel: 28,
    growDurationMs: 140_000,
    plantXp: 64,
    harvestXp: 255,
    minYield: 3,
    maxYield: 5,
    accentColor: '#fb923c',
    summary: 'Hearty 140s root crop for Hearty Ranch Stews, Honey Roasts & premium Ranch feed.'
  },
  moonpetal_seed: {
    seedTemplateId: 'moonpetal_seed',
    cropName: 'Moonpetal Bed',
    outputTemplateId: 'moonpetal_leaf',
    reqLevel: 42,
    growDurationMs: 180_000,
    plantXp: 92,
    harvestXp: 360,
    minYield: 3,
    maxYield: 5,
    accentColor: '#7dd3fc',
    summary: 'Luminous 3m nocturnal herb bed yielding Moonpetal Leaves for elixirs & mana potions.'
  },
  emberroot_seed: {
    seedTemplateId: 'emberroot_seed',
    cropName: 'Emberroot Patch',
    outputTemplateId: 'emberroot',
    reqLevel: 64,
    growDurationMs: 240_000,
    plantXp: 135,
    harvestXp: 510,
    minYield: 3,
    maxYield: 5,
    accentColor: '#f97316',
    summary: 'Warm 4m volcanic herb crop supplying Emberroots for high-tier Herblore brews.'
  },
  starlight_lotus_seed: {
    seedTemplateId: 'starlight_lotus_seed',
    cropName: 'Starlight Lotus',
    outputTemplateId: 'starlight_lotus',
    reqLevel: 90,
    growDurationMs: 300_000,
    plantXp: 210,
    harvestXp: 780,
    minYield: 2,
    maxYield: 4,
    accentColor: '#c084fc',
    summary: 'Radiant 5m mythic lotus prized for Starlight Harvest Platters & Starlight Alpaca Cloaks.'
  }
};

export interface FarmPlotDef {
  plotId: string;
  zoneId: string;
  name: string;
  reqLevel: number;
  location: string;
}

export const FARM_PLOT_CATALOG: Record<string, FarmPlotDef> = {
  farm_valenhold_garden: {
    plotId: 'farm_valenhold_garden',
    zoneId: 'valenhold',
    name: 'Homestead Garden Plot I',
    reqLevel: 1,
    location: 'Valenhold Haven (SW Homestead Quarter)'
  },
  farm_valenhold_south: {
    plotId: 'farm_valenhold_south',
    zoneId: 'valenhold',
    name: 'Homestead Garden Plot II',
    reqLevel: 1,
    location: 'Valenhold Haven (SW Homestead Quarter)'
  },
  farm_sunbrook_terrace: {
    plotId: 'farm_sunbrook_terrace',
    zoneId: 'sunbrook_crossing',
    name: 'Sunbrook Crossing Terrace',
    reqLevel: 6,
    location: 'Sunbrook Crossing'
  },
  farm_meadows_allotment: {
    plotId: 'farm_meadows_allotment',
    zoneId: 'meadows',
    name: 'Meadows Sunlit Soil Bed',
    reqLevel: 8,
    location: 'Whispering Meadows'
  },
  farm_mirrorlake_garden: {
    plotId: 'farm_mirrorlake_garden',
    zoneId: 'mirrorlake',
    name: 'Mirrorlake Shore Garden',
    reqLevel: 12,
    location: 'Mirrorlake Shore'
  },
  farm_whisperwood_glade: {
    plotId: 'farm_whisperwood_glade',
    zoneId: 'whisperwood',
    name: 'Whisperwood Forest Loam Plot',
    reqLevel: 18,
    location: 'Whisperwood Glade'
  },
  farm_frontier_allotment: {
    plotId: 'farm_frontier_allotment',
    zoneId: 'frontier_outpost',
    name: 'Frontier Outpost Allotment',
    reqLevel: 24,
    location: 'Frontier Outpost'
  },
  farm_timberlands_clearing: {
    plotId: 'farm_timberlands_clearing',
    zoneId: 'ironfang_timberlands',
    name: 'Timberlands Loam Clearing',
    reqLevel: 28,
    location: 'Ironfang Timberlands'
  },
  farm_vanguard_terrace: {
    plotId: 'farm_vanguard_terrace',
    zoneId: 'vanguard_camp',
    name: 'Ashwatch Supply Terrace',
    reqLevel: 42,
    location: 'Ashwatch Vanguard Camp'
  },
  farm_cinder_ashbed: {
    plotId: 'farm_cinder_ashbed',
    zoneId: 'cinder_flats',
    name: 'Cinder Flats Volcanic Ashbed',
    reqLevel: 46,
    location: 'Cinder Flats'
  },
  farm_dunes_oasis: {
    plotId: 'farm_dunes_oasis',
    zoneId: 'sunscorched_dunes',
    name: 'Sunscorched Oasis Terrace',
    reqLevel: 45,
    location: 'Sunscorched Dunes'
  },
  farm_oasis_terrace: {
    plotId: 'farm_oasis_terrace',
    zoneId: 'oasis_haven',
    name: 'Sunspire Saffron Terrace',
    reqLevel: 62,
    location: 'Sunspire Oasis'
  },
  farm_frostpeak_hothouse: {
    plotId: 'farm_frostpeak_hothouse',
    zoneId: 'frostpeak_summit',
    name: 'Frostpeak Alpine Hothouse',
    reqLevel: 75,
    location: 'Frostpeak Summit'
  }
};

export function rollGatheringSeedBonus(
  contentReqLevel: number,
  rng: () => number = Math.random
): string | null {
  if (rng() >= 0.18) return null;
  if (contentReqLevel >= 80) {
    return rng() < 0.45 ? 'starlight_lotus_seed' : 'emberroot_seed';
  }
  if (contentReqLevel >= 55) {
    return rng() < 0.55 ? 'emberroot_seed' : 'moonpetal_seed';
  }
  if (contentReqLevel >= 25) {
    return rng() < 0.5 ? 'moonpetal_seed' : 'sweetroot_seed';
  }
  if (contentReqLevel >= 10) {
    const r = rng();
    return r < 0.4 ? 'sunleaf_seed' : r < 0.75 ? 'flax_seed' : 'sweetroot_seed';
  }
  const r = rng();
  return r < 0.4 ? 'wheat_seed' : r < 0.75 ? 'sunberry_seed' : 'flax_seed';
}

export const RANCH_FEED_ITEMS = ['ranch_feed', 'golden_wheat', 'sweetroot_tuber'] as const;

export interface RanchAnimalDef {
  id: string;
  name: string;
  reqLevel: number;
  adoptCostGold: number;
  cycleMs: number;
  careXp: number;
  collectXp: number;
  color: string;
  accentColor: string;
  produce: Array<{ templateId: string; minQty: number; maxQty: number }>;
  summary: string;
}

export const RANCH_ANIMAL_DEFS: Record<string, RanchAnimalDef> = {
  meadow_hen: {
    id: 'meadow_hen',
    name: 'Meadow Hen Flock',
    reqLevel: 1,
    adoptCostGold: 45,
    cycleMs: 55_000,
    careXp: 20,
    collectXp: 68,
    color: '#fef3c7',
    accentColor: '#f97316',
    produce: [
      { templateId: 'ranch_egg', minQty: 2, maxQty: 3 },
      { templateId: 'plume_feather', minQty: 1, maxQty: 2 }
    ],
    summary: 'Cheerful hens laying Farmfresh Eggs & molting Plume Feathers for Cooking & Fletching.'
  },
  woolly_sheep: {
    id: 'woolly_sheep',
    name: 'Woolly Pasture Sheep',
    reqLevel: 8,
    adoptCostGold: 95,
    cycleMs: 75_000,
    careXp: 30,
    collectXp: 108,
    color: '#f8fafc',
    accentColor: '#94a3b8',
    produce: [{ templateId: 'soft_wool', minQty: 2, maxQty: 3 }],
    summary: 'Fluffy sheep sheared gently for Soft Pasture Wool — craft Shepherd Cloaks & Wayfarer Boots!'
  },
  valley_cow: {
    id: 'valley_cow',
    name: 'Valenhold Dairy Herd',
    reqLevel: 16,
    adoptCostGold: 185,
    cycleMs: 105_000,
    careXp: 45,
    collectXp: 168,
    color: '#f1f5f9',
    accentColor: '#475569',
    produce: [
      { templateId: 'fresh_milk', minQty: 2, maxQty: 3 },
      { templateId: 'savory_ranch_provisions', minQty: 1, maxQty: 2 }
    ],
    summary: 'Beloved homestead herd supplying Fresh Milk & packaged Savory Ranch Provisions (100% non-violent!).'
  },
  wildflower_bees: {
    id: 'wildflower_bees',
    name: 'Wildflower Apiary Hive',
    reqLevel: 26,
    adoptCostGold: 280,
    cycleMs: 120_000,
    careXp: 60,
    collectXp: 235,
    color: '#fde047',
    accentColor: '#d97706',
    produce: [{ templateId: 'golden_honeycomb', minQty: 2, maxQty: 3 }],
    summary: 'Humming garden hives producing fragrant Wildflower Honeycomb for Herblore Tonics & Honey Roasts.'
  },
  sky_goose: {
    id: 'sky_goose',
    name: 'Skycrest Goose Flock',
    reqLevel: 38,
    adoptCostGold: 420,
    cycleMs: 145_000,
    careXp: 82,
    collectXp: 325,
    color: '#e0f2fe',
    accentColor: '#38bdf8',
    produce: [
      { templateId: 'plume_feather', minQty: 3, maxQty: 5 },
      { templateId: 'prime_ranch_cut', minQty: 1, maxQty: 2 }
    ],
    summary: 'Majestic geese shedding Plume Feathers for Bowman arrows & supplying Prime Ranch Cuts.'
  },
  ember_ram: {
    id: 'ember_ram',
    name: 'Emberhorn Mountain Ram',
    reqLevel: 54,
    adoptCostGold: 680,
    cycleMs: 180_000,
    careXp: 118,
    collectXp: 465,
    color: '#fdba74',
    accentColor: '#ea580c',
    produce: [
      { templateId: 'ember_fleece', minQty: 2, maxQty: 3 },
      { templateId: 'prime_ranch_cut', minQty: 1, maxQty: 2 }
    ],
    summary: 'Warm highland rams sheared for Ember Fleece (Emberfleece Mantle) & Prime Ranch Cuts.'
  },
  starlight_alpaca: {
    id: 'starlight_alpaca',
    name: 'Starlight Alpine Alpaca',
    reqLevel: 76,
    adoptCostGold: 1200,
    cycleMs: 220_000,
    careXp: 175,
    collectXp: 680,
    color: '#e9d5ff',
    accentColor: '#a855f7',
    produce: [
      { templateId: 'starlight_fleece', minQty: 2, maxQty: 3 },
      { templateId: 'royal_ranch_feast_box', minQty: 1, maxQty: 2 }
    ],
    summary: 'Radiant alpine alpacas producing Starlight Fleece & Royal Ranch Feast Boxes for Sovereign banquets!'
  }
};

export interface RanchPenDef {
  penId: string;
  zoneId: string;
  name: string;
  reqLevel: number;
  location: string;
}

export const RANCH_PEN_CATALOG: Record<string, RanchPenDef> = {
  ranch_valenhold_west: {
    penId: 'ranch_valenhold_west',
    zoneId: 'valenhold',
    name: 'Homestead Pasture I',
    reqLevel: 1,
    location: 'Valenhold Haven (SW Homestead Quarter)'
  },
  ranch_valenhold_east: {
    penId: 'ranch_valenhold_east',
    zoneId: 'valenhold',
    name: 'Homestead Pasture II',
    reqLevel: 1,
    location: 'Valenhold Haven (SW Homestead Quarter)'
  },
  ranch_sunbrook_coop: {
    penId: 'ranch_sunbrook_coop',
    zoneId: 'sunbrook_crossing',
    name: 'Sunbrook Crossing Coop',
    reqLevel: 6,
    location: 'Sunbrook Crossing'
  },
  ranch_meadows_pasture: {
    penId: 'ranch_meadows_pasture',
    zoneId: 'meadows',
    name: 'Meadows Clover Paddock',
    reqLevel: 10,
    location: 'Whispering Meadows'
  },
  ranch_briarwood_glade: {
    penId: 'ranch_briarwood_glade',
    zoneId: 'briarwood_thicket',
    name: 'Briarwood Glade Enclosure',
    reqLevel: 16,
    location: 'Briarwood Thicket'
  },
  ranch_whisperwood_paddock: {
    penId: 'ranch_whisperwood_paddock',
    zoneId: 'whisperwood',
    name: 'Whisperwood Orchard Pasture',
    reqLevel: 24,
    location: 'Whisperwood Glade'
  },
  ranch_frontier_corral: {
    penId: 'ranch_frontier_corral',
    zoneId: 'frontier_outpost',
    name: 'Frontier Outpost Corral',
    reqLevel: 26,
    location: 'Frontier Outpost'
  },
  ranch_goblin_outpost_pen: {
    penId: 'ranch_goblin_outpost_pen',
    zoneId: 'goblin_outpost',
    name: 'Outpost Scout Stables',
    reqLevel: 28,
    location: 'Goblin Outpost'
  },
  ranch_vanguard_stables: {
    penId: 'ranch_vanguard_stables',
    zoneId: 'vanguard_camp',
    name: 'Ashwatch War-Ram Stables',
    reqLevel: 44,
    location: 'Ashwatch Vanguard Camp'
  },
  ranch_cinder_paddock: {
    penId: 'ranch_cinder_paddock',
    zoneId: 'cinder_flats',
    name: 'Cinder Flats Highland Paddock',
    reqLevel: 48,
    location: 'Cinder Flats'
  },
  ranch_oasis_stables: {
    penId: 'ranch_oasis_stables',
    zoneId: 'oasis_haven',
    name: 'Sunspire Camel Stables',
    reqLevel: 64,
    location: 'Sunspire Oasis'
  },
  ranch_frostpeak_alpaca: {
    penId: 'ranch_frostpeak_alpaca',
    zoneId: 'frostpeak_summit',
    name: 'Frostpeak Alpine Sanctuary Pen',
    reqLevel: 65,
    location: 'Frostpeak Summit'
  }
};

// ==================== PASS B: MAINLAND SKILL UNLOCK REGISTRY ====================

export type CoreSkillKey =
  | 'combat'
  | 'defense'
  | 'fishing'
  | 'woodcutting'
  | 'cooking'
  | 'mining'
  | 'smithing'
  | 'fletching';

export type QuestLockedSkillKey =
  | 'herblore'
  | 'runecrafting'
  | 'crafting'
  | 'wayfaring'
  | 'farming'
  | 'ranching'
  | 'slayer';

export interface SkillUnlockMeta {
  skill: QuestLockedSkillKey;
  displayName: string;
  unlockEra: 1 | 2 | 3;
  eraLabel: string;
  minLevel?: number;
  questId: string;
  questTitle: string;
  npcId: string;
  npcName: string;
  zoneId: string;
  locationLabel: string;
  summary: string;
}

export const CORE_SKILLS: readonly CoreSkillKey[] = [
  'combat',
  'defense',
  'fishing',
  'woodcutting',
  'cooking',
  'mining',
  'smithing',
  'fletching'
] as const;

const CORE_SKILL_SET = new Set<string>(CORE_SKILLS);

export const QUEST_LOCKED_SKILL_META: Record<QuestLockedSkillKey, SkillUnlockMeta> = {
  herblore: {
    skill: 'herblore',
    displayName: 'Herblore',
    unlockEra: 1,
    eraLabel: 'Era 1 · Heartland Valleys',
    questId: 'quest_herbalist_mortar',
    questTitle: "Apothecary's Mortar",
    npcId: 'npc_herbalist_maren',
    npcName: 'Herbalist Maren',
    zoneId: 'valenhold_sanctuary',
    locationLabel: 'Valenhold Sanctuary & Apothecary',
    summary: 'Speak to Herbalist Maren inside Valenhold Sanctuary to forage Sunleaf & brew your first Elixir.'
  },
  runecrafting: {
    skill: 'runecrafting',
    displayName: 'Enchanting',
    unlockEra: 3,
    eraLabel: 'Era 3 · Ashen Borderlands (Lv. 40+)',
    minLevel: 40,
    questId: 'quest_runic_attunement',
    questTitle: 'Sparks of the Leyline',
    npcId: 'npc_kaelen',
    npcName: 'Vanguard Marshal Kaelen',
    zoneId: 'ruins',
    locationLabel: 'Ashen Ruins (Era 3 · Returns to Ironpeak & Valenhold)',
    summary:
      'At Lv. 40+, speak to Vanguard Marshal Kaelen in Ashen Ruins, harvest Rune Essence from Era 1 Ironpeak Monoliths, and attune at Valenhold Wizard Tower with Archmage Selene.'
  },
  crafting: {
    skill: 'crafting',
    displayName: 'Crafting',
    unlockEra: 1,
    eraLabel: 'Era 1 · Heartland Valleys',
    questId: 'quest_unlock_crafting',
    questTitle: 'A Cut Above',
    npcId: 'npc_shop_pippa',
    npcName: 'Clerk Pippa',
    zoneId: 'valenhold_shop',
    locationLabel: 'Valenhold General Store',
    summary: 'Speak to Clerk Pippa inside the General Store to cut your first Sapphire at the Jeweler Bench.'
  },
  wayfaring: {
    skill: 'wayfaring',
    displayName: 'Wayfaring',
    unlockEra: 1,
    eraLabel: 'Era 1 · Heartland Valleys',
    questId: 'quest_unlock_wayfaring',
    questTitle: 'Stride of the Heartland',
    npcId: 'npc_pq',
    npcName: 'Lyra the Gatekeeper',
    zoneId: 'valenhold',
    locationLabel: 'Valenhold Haven Plaza',
    summary: 'Speak to Lyra the Gatekeeper in Valenhold Haven to complete a lap of the Heartland Runner’s Trail in West Meadows.'
  },
  farming: {
    skill: 'farming',
    displayName: 'Farming',
    unlockEra: 1,
    eraLabel: 'Era 1 · Heartland Valleys',
    questId: 'quest_unlock_farming',
    questTitle: 'First Furrow',
    npcId: 'npc_merchant',
    npcName: 'Bram the Quartermaster',
    zoneId: 'valenhold',
    locationLabel: 'Valenhold Haven Market Square',
    summary: 'Speak to Bram the Quartermaster in Valenhold Haven to plant & harvest Golden Wheat in the Homestead Quarter.'
  },
  ranching: {
    skill: 'ranching',
    displayName: 'Ranching',
    unlockEra: 2,
    eraLabel: 'Era 2 · Frontier & Crypts (Lv. 20+)',
    minLevel: 20,
    questId: 'quest_unlock_ranching',
    questTitle: 'Cozy Pastures',
    npcId: 'npc_pet_keeper',
    npcName: 'Keeper Willow',
    zoneId: 'valenhold_pet_sanctuary',
    locationLabel: 'Valenhold Pet Sanctuary (Return at Lv. 20+)',
    summary:
      'At Lv. 20+, return to Keeper Willow inside Valenhold Pet Sanctuary to unlock the SW Homestead Pastures & care for a Meadow Hen Flock.'
  },
  slayer: {
    skill: 'slayer',
    displayName: 'Slayer',
    unlockEra: 2,
    eraLabel: 'Era 2 · Frontier & Crypts (Lv. 20+)',
    minLevel: 20,
    questId: 'quest_unlock_slayer',
    questTitle: 'Mark of the Hunter',
    npcId: 'npc_dren',
    npcName: 'Scout Captain Dren',
    zoneId: 'goblin_outpost',
    locationLabel: 'Goblin Outpost (Era 2 · Reports to Vex in Valenhold)',
    summary:
      'At Lv. 20+, speak to Scout Captain Dren in Goblin Outpost to clear 5 Goblin Cutthroats, then report to Vex in Valenhold to unlock Slayer contracts.'
  }
};

export function isCoreSkill(skill: keyof PlayerSkills): skill is CoreSkillKey {
  return CORE_SKILL_SET.has(skill);
}

export function getSkillUnlockMeta(skill: keyof PlayerSkills): SkillUnlockMeta | null {
  if (isCoreSkill(skill)) return null;
  return QUEST_LOCKED_SKILL_META[skill as QuestLockedSkillKey] ?? null;
}

export function getSkillUnlockMetaByQuestId(questId: string): SkillUnlockMeta | null {
  for (const meta of Object.values(QUEST_LOCKED_SKILL_META)) {
    if (meta.questId === questId) return meta;
  }
  return null;
}

export type SkillUnlockCheckPlayer = Pick<PlayerState, 'skills'> &
  Partial<
    Pick<
      PlayerState,
      | 'quests'
      | 'farmPlots'
      | 'ranchPens'
      | 'wayfaringCircuitStep'
      | 'slayerTask'
      | 'slayerCompletedTotal'
      | 'slayerPoints'
    >
  >;

export function isSkillUnlocked(player: SkillUnlockCheckPlayer, skill: keyof PlayerSkills): boolean {
  if (isCoreSkill(skill)) return true;
  const meta = getSkillUnlockMeta(skill);
  if (!meta) return true;
  const questStatus = player.quests?.[meta.questId]?.status;
  if (questStatus === 'completed') return true;
  // Keep formal unlock pending while actively working through the intro quest
  // (canPracticeSkill returns true during in_progress so every quest objective works!).
  if (questStatus === 'in_progress') return false;
  // Grandfather existing veteran saves that already trained or began this skill prior to Pass B.
  const prog = player.skills?.[skill];
  if (prog && (prog.level > 1 || prog.xp > 0)) return true;
  if (skill === 'farming' && player.farmPlots && Object.keys(player.farmPlots).length > 0) return true;
  if (skill === 'ranching' && player.ranchPens && Object.keys(player.ranchPens).length > 0) return true;
  if (skill === 'wayfaring' && (player.wayfaringCircuitStep ?? 0) > 0) return true;
  if (
    skill === 'slayer' &&
    (Boolean(player.slayerTask) || (player.slayerCompletedTotal ?? 0) > 0 || (player.slayerPoints ?? 0) > 0)
  ) {
    return true;
  }
  return false;
}

export function canPracticeSkill(player: SkillUnlockCheckPlayer, skill: keyof PlayerSkills): boolean {
  if (isSkillUnlocked(player, skill)) return true;
  const meta = getSkillUnlockMeta(skill);
  if (!meta) return true;
  return player.quests?.[meta.questId]?.status === 'in_progress';
}


