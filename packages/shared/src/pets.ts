import type { ActiveSkillKind, PetId, PlayerState, Rarity } from './types.js';

export interface PetPerkSpec {
  summary: string;
  goldBonusPct?: number; // e.g. 0.05 = +5% gold drops
  dropLuckBonus?: number; // e.g. 0.05 = +5% rare+ drop luck
  moveSpeedBonus?: number; // e.g. 0.04 = +4% move speed
  combatXpBonusPct?: number; // e.g. 0.05 = +5% combat XP
  slayerPointsBonusPct?: number; // e.g. 0.15 = +15% bonus slayer points
  skillBonusKind?: ActiveSkillKind;
  skillXpBonusPct?: number; // e.g. 0.08 = +8% matching skill XP
  skillDoubleYieldChance?: number; // e.g. 0.06 = +6% bonus yield
}

export interface PetDef {
  id: PetId;
  name: string;
  rarity: Rarity;
  accentColor: string;
  tagline: string;
  sourceLabel: string;
  adoptCostGold?: number;
  perk: PetPerkSpec;
}

export const PET_DEFS: Record<PetId, PetDef> = {
  valen_pup: {
    id: 'valen_pup',
    name: 'Valen Pup',
    rarity: 'uncommon',
    accentColor: '#f5b041',
    tagline: 'Loyal golden retriever pup raised in Valenhold Haven. Loves chasing dropped coins and loot!',
    sourceLabel: 'Adopt in Valenhold (120g)',
    adoptCostGold: 120,
    perk: { summary: '+5% Gold from monsters & chests', goldBonusPct: 0.05 }
  },
  wheaten_terrier: {
    id: 'wheaten_terrier',
    name: 'Wheaten Terrier',
    rarity: 'rare',
    accentColor: '#e8c484',
    tagline: 'Fluffy Soft Coated Wheaten Terrier with a honey-gold beard and joyful bounce. Loves greeting everyone in Valenhold!',
    sourceLabel: 'Adopt in Valenhold (260g)',
    adoptCostGold: 260,
    perk: { summary: '+4% Rare+ Drop Luck & +4% Gold drops', dropLuckBonus: 0.04, goldBonusPct: 0.04 }
  },
  balinese_cat: {
    id: 'balinese_cat',
    name: 'Balinese Cat',
    rarity: 'rare',
    accentColor: '#7dd3fc',
    tagline: 'Graceful seal-point Balinese cat with silky ivory fur, piercing sapphire eyes, and a flowing plumed tail.',
    sourceLabel: 'Adopt in Valenhold (240g)',
    adoptCostGold: 240,
    perk: { summary: '+4% Move Speed & +4% Combat XP', moveSpeedBonus: 0.04, combatXpBonusPct: 0.04 }
  },
  orange_cat: {
    id: 'orange_cat',
    name: 'Orange Cat',
    rarity: 'uncommon',
    accentColor: '#f59233',
    tagline: 'Cheerful marmalade tabby with white mittens and boundless curiosity. Always first to pounce on shiny coins!',
    sourceLabel: 'Adopt in Valenhold (140g)',
    adoptCostGold: 140,
    perk: { summary: '+6% Gold drops from monsters', goldBonusPct: 0.06 }
  },
  cornish_rex: {
    id: 'cornish_rex',
    name: 'Cornish Rex',
    rarity: 'rare',
    accentColor: '#c4d64f',
    tagline: 'Sleek tuxedo Cornish Rex with huge ears, velvety wavy black-and-white curls, and luminous yellow-green eyes.',
    sourceLabel: 'Adopt in Valenhold (280g)',
    adoptCostGold: 280,
    perk: { summary: '+5% Move Speed & +4% Rare+ Drop Luck', moveSpeedBonus: 0.05, dropLuckBonus: 0.04 }
  },
  silver_heron: {
    id: 'silver_heron',
    name: 'Silver Heron',
    rarity: 'mythic',
    accentColor: '#38bdf8',
    tagline: 'Graceful lakeside wading bird that swoops in after a lucky catch.',
    sourceLabel: 'Rare Fishing Trophy Drop',
    perk: { summary: '+8% Fishing XP & +6% Double Catch chance', skillBonusKind: 'fishing', skillXpBonusPct: 0.08, skillDoubleYieldChance: 0.06 }
  },
  timber_beaver: {
    id: 'timber_beaver',
    name: 'Timber Beaver',
    rarity: 'mythic',
    accentColor: '#a87139',
    tagline: 'Plucky forest carpenter with buck teeth and a fondness for Elderwood splinters.',
    sourceLabel: 'Rare Woodcutting Trophy Drop',
    perk: { summary: '+8% Woodcutting XP & +6% Double Log chance', skillBonusKind: 'woodcutting', skillXpBonusPct: 0.08, skillDoubleYieldChance: 0.06 }
  },
  quarry_golem: {
    id: 'quarry_golem',
    name: 'Pebble Golem',
    rarity: 'mythic',
    accentColor: '#fb923c',
    tagline: 'Tiny living runestone buddy cracked free from Ironpeak ore veins.',
    sourceLabel: 'Rare Mining Trophy Drop',
    perk: { summary: '+8% Mining XP & +6% Double Ore chance', skillBonusKind: 'mining', skillXpBonusPct: 0.08, skillDoubleYieldChance: 0.06 }
  },
  hearth_fox: {
    id: 'hearth_fox',
    name: 'Ember Hearth Fox',
    rarity: 'mythic',
    accentColor: '#ff7043',
    tagline: 'Warm-tailed ember fox drawn to the aroma of freshly grilled fish & stews.',
    sourceLabel: 'Rare Cooking Trophy Drop',
    perk: { summary: '+10% Cooking XP & +6% Bonus Meal chance', skillBonusKind: 'cooking', skillXpBonusPct: 0.1, skillDoubleYieldChance: 0.06 }
  },
  mini_rift_fiend: {
    id: 'mini_rift_fiend',
    name: 'Mini Rift Fiend',
    rarity: 'mythic',
    accentColor: '#c084fc',
    tagline: 'Floating miniature astral guardian tamed from cleared Bosses & Procedural Rifts.',
    sourceLabel: 'Rare Boss & Rift Guardian Drop',
    perk: { summary: '+8% Rare+ Drop Luck & +6% Combat XP', dropLuckBonus: 0.08, combatXpBonusPct: 0.06 }
  },
  slayer_imp: {
    id: 'slayer_imp',
    name: 'Crimson Slayer Imp',
    rarity: 'mythic',
    accentColor: '#f43f5e',
    tagline: 'Mischievous horned hunter familiar pried from vanquished Superior Slayer Monsters.',
    sourceLabel: 'Rare Superior Slayer Monster Drop',
    perk: { summary: '+15% Slayer Points & +6% Combat XP', slayerPointsBonusPct: 0.15, combatXpBonusPct: 0.06 }
  },
  forge_sprite: {
    id: 'forge_sprite',
    name: 'Ember Forge Sprite',
    rarity: 'mythic',
    accentColor: '#f97316',
    tagline: 'Tiny molten anvil spirit born from sparks while hammering masterwork alloys.',
    sourceLabel: 'Rare Smithing Trophy Drop',
    perk: { summary: '+10% Smithing XP & +6% Bonus Bar chance', skillBonusKind: 'smithing', skillXpBonusPct: 0.1, skillDoubleYieldChance: 0.06 }
  },
  dewdrop_frog: {
    id: 'dewdrop_frog',
    name: 'Dewdrop Alchemy Frog',
    rarity: 'mythic',
    accentColor: '#4ade80',
    tagline: 'Emerald apothecary frog wearing a tiny leaf crown, drawn to freshly brewed elixirs.',
    sourceLabel: 'Rare Herblore Trophy Drop',
    perk: { summary: '+10% Herblore XP & +6% Double Herb/Brew chance', skillBonusKind: 'herblore', skillXpBonusPct: 0.1, skillDoubleYieldChance: 0.06 }
  },
  rune_owl: {
    id: 'rune_owl',
    name: 'Astral Rune Owl',
    rarity: 'mythic',
    accentColor: '#a78bfa',
    tagline: 'Silent violet owl with glowing glyph eyes that perches beside attuned leyline altars.',
    sourceLabel: 'Rare Enchanting Trophy Drop',
    perk: { summary: '+10% Enchanting XP & +8% Bonus Attunement chance', skillBonusKind: 'runecrafting', skillXpBonusPct: 0.1, skillDoubleYieldChance: 0.08 }
  }
};

export function getActivePetPerk(player: Pick<PlayerState, 'activePetId'>): PetPerkSpec | null {
  if (!player.activePetId) return null;
  return PET_DEFS[player.activePetId]?.perk ?? null;
}

export const PET_LIST: PetDef[] = [
  PET_DEFS.valen_pup,
  PET_DEFS.wheaten_terrier,
  PET_DEFS.balinese_cat,
  PET_DEFS.orange_cat,
  PET_DEFS.cornish_rex,
  PET_DEFS.silver_heron,
  PET_DEFS.timber_beaver,
  PET_DEFS.quarry_golem,
  PET_DEFS.hearth_fox,
  PET_DEFS.forge_sprite,
  PET_DEFS.dewdrop_frog,
  PET_DEFS.rune_owl,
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
  smithing: 0.015,
  herblore: 0.015,
  runecrafting: 0.015,
  boss: 0.12,
  superior: 0.18
} as const;
