import type { PetId, Rarity } from './types.js';

export interface PetDef {
  id: PetId;
  name: string;
  rarity: Rarity;
  accentColor: string;
  tagline: string;
  sourceLabel: string;
  adoptCostGold?: number;
}

export const PET_DEFS: Record<PetId, PetDef> = {
  valen_pup: {
    id: 'valen_pup',
    name: 'Valen Pup',
    rarity: 'uncommon',
    accentColor: '#f5b041',
    tagline: 'Loyal golden retriever pup raised in Valenhold Haven. Loves chasing dropped coins and loot!',
    sourceLabel: 'Adopt in Valenhold (120g)',
    adoptCostGold: 120
  },
  wheaten_terrier: {
    id: 'wheaten_terrier',
    name: 'Wheaten Terrier',
    rarity: 'rare',
    accentColor: '#e8c484',
    tagline: 'Fluffy Soft Coated Wheaten Terrier with a honey-gold beard and joyful bounce. Loves greeting everyone in Valenhold!',
    sourceLabel: 'Adopt in Valenhold (260g)',
    adoptCostGold: 260
  },
  silver_heron: {
    id: 'silver_heron',
    name: 'Silver Heron',
    rarity: 'mythic',
    accentColor: '#38bdf8',
    tagline: 'Graceful lakeside wading bird that swoops in after a lucky catch.',
    sourceLabel: 'Rare Fishing Trophy Drop'
  },
  timber_beaver: {
    id: 'timber_beaver',
    name: 'Timber Beaver',
    rarity: 'mythic',
    accentColor: '#a87139',
    tagline: 'Plucky forest carpenter with buck teeth and a fondness for Elderwood splinters.',
    sourceLabel: 'Rare Woodcutting Trophy Drop'
  },
  quarry_golem: {
    id: 'quarry_golem',
    name: 'Pebble Golem',
    rarity: 'mythic',
    accentColor: '#fb923c',
    tagline: 'Tiny living runestone buddy cracked free from Ironpeak ore veins.',
    sourceLabel: 'Rare Mining Trophy Drop'
  },
  hearth_fox: {
    id: 'hearth_fox',
    name: 'Ember Hearth Fox',
    rarity: 'mythic',
    accentColor: '#ff7043',
    tagline: 'Warm-tailed ember fox drawn to the aroma of freshly grilled fish & stews.',
    sourceLabel: 'Rare Cooking Trophy Drop'
  },
  mini_rift_fiend: {
    id: 'mini_rift_fiend',
    name: 'Mini Rift Fiend',
    rarity: 'mythic',
    accentColor: '#c084fc',
    tagline: 'Floating miniature astral guardian tamed from cleared Bosses & Procedural Rifts.',
    sourceLabel: 'Rare Boss & Rift Guardian Drop'
  },
  slayer_imp: {
    id: 'slayer_imp',
    name: 'Crimson Slayer Imp',
    rarity: 'mythic',
    accentColor: '#f43f5e',
    tagline: 'Mischievous horned hunter familiar pried from vanquished Superior Slayer Monsters.',
    sourceLabel: 'Rare Superior Slayer Monster Drop'
  }
};

export const PET_LIST: PetDef[] = [
  PET_DEFS.valen_pup,
  PET_DEFS.wheaten_terrier,
  PET_DEFS.silver_heron,
  PET_DEFS.timber_beaver,
  PET_DEFS.quarry_golem,
  PET_DEFS.hearth_fox,
  PET_DEFS.mini_rift_fiend,
  PET_DEFS.slayer_imp
];

export const PET_AUTO_LOOT_RADIUS = 3.2;
export const PET_AUTO_FEED_COOLDOWN_MS = 2_500;
export const PET_FEED_THRESHOLDS = [0, 35, 50] as const;

export const PET_DROP_CHANCES = {
  fishing: 0.015,
  woodcutting: 0.015,
  mining: 0.015,
  cooking: 0.012,
  boss: 0.12,
  superior: 0.18
} as const;
