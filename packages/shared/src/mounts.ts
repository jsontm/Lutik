import type { EmoteId, MountId, Rarity } from './types.js';

export interface MountDef {
  id: MountId;
  name: string;
  rarity: Rarity;
  accentColor: string;
  speedBonus: number; // additive multiplier bonus (e.g. 0.30 = +30% movement speed)
  tagline: string;
  sourceLabel: string;
  trailColor: string;
  adoptCostGold?: number;
}

export const MOUNT_DEFS: Record<MountId, MountDef> = {
  meadow_pony: {
    id: 'meadow_pony',
    name: 'Valenhold Meadow Pony',
    rarity: 'uncommon',
    accentColor: '#e2a354',
    speedBonus: 0.42,
    tagline: 'Sure-footed chestnut pony bred in Valenhold stables. Swift across cobblestone roads and grassy trails.',
    sourceLabel: 'Valenhold Stable (250g) or Valenhold Diary',
    trailColor: '#d9c29c',
    adoptCostGold: 250
  },
  reef_turtle: {
    id: 'reef_turtle',
    name: 'Starlight Reef Turtle',
    rarity: 'rare',
    accentColor: '#38bdf8',
    speedBonus: 0.48,
    tagline: 'Luminous azure shellback that glides effortlessly over shore pebbles with shimmering tide-spray.',
    sourceLabel: 'Mirror Lake Diary or Rare Fishing Drop',
    trailColor: '#7dd3fc'
  },
  iron_ram: {
    id: 'iron_ram',
    name: 'Ironpeak War Ram',
    rarity: 'epic',
    accentColor: '#fb923c',
    speedBonus: 0.52,
    tagline: 'Gilded-horned mountain ram shod in forged mithril hooves that kick up sparks on stone.',
    sourceLabel: 'Ironpeak Diary or Rare Mining Drop',
    trailColor: '#fdba74'
  },
  sand_strider: {
    id: 'sand_strider',
    name: 'Sunrunner Strider',
    rarity: 'epic',
    accentColor: '#f59e0b',
    speedBonus: 0.56,
    tagline: 'Long-legged golden dune runner prized by desert nomads and seasoned Slayer hunters.',
    sourceLabel: 'Rare Superior Slayer Drop / Desert Quest',
    trailColor: '#fcd34d'
  },
  frost_stag: {
    id: 'frost_stag',
    name: 'Glacier Frost Stag',
    rarity: 'mythic',
    accentColor: '#7dd3fc',
    speedBonus: 0.62,
    tagline: 'Crystalline-antlered alpine stag leaving a trail of drifting snow and aurora starlight.',
    sourceLabel: 'Super Rare Dungeon & World Boss Drop',
    trailColor: '#bae6fd'
  },
  rift_drake: {
    id: 'rift_drake',
    name: 'Abyssal Rift Drake',
    rarity: 'mythic',
    accentColor: '#c084fc',
    speedBonus: 0.7,
    tagline: 'Winged void-scaled drake tamed from the deepest Astral Rifts. Unmatched realm traversal speed.',
    sourceLabel: 'Rare Rift Tier 3+ Drop or Clear Rift Tier 5',
    trailColor: '#d8b4fe'
  },
  arena_charger: {
    id: 'arena_charger',
    name: 'Gilded Arena Charger',
    rarity: 'mythic',
    accentColor: '#fb7185',
    speedBonus: 0.66,
    tagline: 'Barded crimson-and-gold colosseum warhorse awarded only to legends of the Endless Trial Arena.',
    sourceLabel: 'Clear Wave 10 in the Endless Trial Arena',
    trailColor: '#fda4af'
  },
  magma_drake: {
    id: 'magma_drake',
    name: 'Caldera Magma Drake',
    rarity: 'mythic',
    accentColor: '#ef4444',
    speedBonus: 0.75,
    tagline: 'Obsidian-scaled volcanic drake leaving glowing magma embers across every road in Lutik.',
    sourceLabel: 'Obsidian Caldera Diary or Ignis World Boss Drop',
    trailColor: '#f97316'
  }
};

export const MOUNT_LIST: MountDef[] = [
  MOUNT_DEFS.meadow_pony,
  MOUNT_DEFS.reef_turtle,
  MOUNT_DEFS.iron_ram,
  MOUNT_DEFS.sand_strider,
  MOUNT_DEFS.frost_stag,
  MOUNT_DEFS.rift_drake,
  MOUNT_DEFS.arena_charger,
  MOUNT_DEFS.magma_drake
];

export const MOUNT_DROP_CHANCES = {
  fishing: 0.008,
  mining: 0.008,
  superior: 0.08,
  boss: 0.04,
  riftHigh: 0.03
} as const;

export interface EmoteDef {
  id: EmoteId;
  label: string;
  shortTag: string;
  accentColor: string;
  slashAliases: string[];
}

export const EMOTE_DEFS: Record<EmoteId, EmoteDef> = {
  wave: {
    id: 'wave',
    label: 'Wave',
    shortTag: 'HI!',
    accentColor: '#fde047',
    slashAliases: ['/wave', '/hi', '/hello']
  },
  cheer: {
    id: 'cheer',
    label: 'Cheer',
    shortTag: 'YAY!',
    accentColor: '#4ade80',
    slashAliases: ['/cheer', '/yay', '/woot']
  },
  heart: {
    id: 'heart',
    label: 'Heart',
    shortTag: '♥',
    accentColor: '#fb7185',
    slashAliases: ['/heart', '/love']
  },
  laugh: {
    id: 'laugh',
    label: 'Laugh',
    shortTag: 'HAHA',
    accentColor: '#fbbf24',
    slashAliases: ['/laugh', '/lol', '/haha']
  },
  sweat: {
    id: 'sweat',
    label: 'Sweatdrop',
    shortTag: 'PHEW',
    accentColor: '#38bdf8',
    slashAliases: ['/sweat', '/phew', '/oof']
  },
  gg: {
    id: 'gg',
    label: 'GG',
    shortTag: 'GG!',
    accentColor: '#f59e0b',
    slashAliases: ['/gg']
  },
  skull: {
    id: 'skull',
    label: 'Skull',
    shortTag: 'RIP',
    accentColor: '#cbd5e1',
    slashAliases: ['/skull', '/rip']
  },
  star: {
    id: 'star',
    label: 'Star',
    shortTag: '★',
    accentColor: '#c084fc',
    slashAliases: ['/star', '/flex']
  }
};

export const EMOTE_LIST: EmoteDef[] = [
  EMOTE_DEFS.wave,
  EMOTE_DEFS.cheer,
  EMOTE_DEFS.heart,
  EMOTE_DEFS.laugh,
  EMOTE_DEFS.sweat,
  EMOTE_DEFS.gg,
  EMOTE_DEFS.skull,
  EMOTE_DEFS.star
];

export const CHAT_EMOTE_SHORTCUTS: Record<string, EmoteId> = Object.fromEntries(
  EMOTE_LIST.flatMap((em) => em.slashAliases.map((alias) => [alias, em.id]))
);
