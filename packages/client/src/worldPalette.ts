/**
 * Lutik World Art Bible — Shared Material Palettes & Texel Standard.
 *
 * Every terrain tile, world prop, building, lair entrance, and character surface
 * pulls from these unified 5-step sunlit material ramps (top-left sunlight,
 * warm espresso/material-harmonized outlines, 32px per world tile texel density)
 * so every barrel, bench, fence, house, rock, road, and hero belongs to one world.
 */

export const WORLD_TEXEL_PER_TILE = 32;

export const WORLD_INK = {
  /** Primary warm espresso ink for hero silhouettes, buildings & crisp props */
  primary: '#1c140f',
  /** Slightly warmer dark oak ink for natural timber props */
  wood: '#21150d',
  /** Warm charcoal-stone ink for masonry, cobblestones & boulders */
  stone: '#211d1a',
  /** Deep wrought-iron ink for metalwork & braziers */
  iron: '#17191f',
  /** Deep woodland umber-green ink for foliage & moss */
  foliage: '#162918'
} as const;

/** Shared warm sunlit oak timber ramp (barrels, crates, benches, fences, racks, beams, docks). */
export const OAK_WOOD = {
  deep: '#381e0c',
  dark: '#5c3517',
  mid: '#824f26',
  lit: '#a66b38',
  hi: '#c98f55',
  glint: '#deb078'
} as const;

/** Weathered driftwood, cedar planks & aged frontier timber. */
export const AGED_WOOD = {
  deep: '#33251b',
  dark: '#574233',
  mid: '#7d624c',
  lit: '#a3866c',
  hi: '#c7ae93'
} as const;

/** Shared sunlit sandstone-granite stone ramp (cobblestones, Watchhouse plinth, lamp bases, boulders). */
export const WEATHERED_STONE = {
  deep: '#36312c',
  dark: '#524b43',
  mid: '#756d63',
  lit: '#9c9387',
  hi: '#c4bbb0'
} as const;

/** Deeper cool slate-granite ramp for caverns, ruins, mine cliffs & dungeons. */
export const DARK_SLATE_STONE = {
  deep: '#24252b',
  dark: '#3b3e47',
  mid: '#585c69',
  lit: '#7b8091',
  hi: '#a2a7b8'
} as const;

/** Forged dark wrought-iron ramp (barrel hoops, bench legs, lamp posts, hinges, braziers). */
export const WROUGHT_IRON = {
  deep: '#1e2128',
  dark: '#2f343f',
  mid: '#4b5363',
  lit: '#748094',
  hi: '#a3b1c6'
} as const;

/** Polished weapon/tool steel ramp (weapon rack swords, axes, knight gear, mine rails). */
export const FORGED_STEEL = {
  deep: '#3b4454',
  dark: '#64748b',
  mid: '#94a3b8',
  lit: '#cbd5e1',
  hi: '#f1f5f9'
} as const;

/** Warm forged brass & gold trim (sword guards, lantern finials, rivets, buckles). */
export const WARM_BRASS = {
  deep: '#78420c',
  dark: '#b46914',
  mid: '#d99326',
  lit: '#f5c249',
  hi: '#fef08a'
} as const;

/** Shared warm hearth, lantern & brazier firelight ramp. */
export const LANTERN_GLOW = {
  deep: '#b82914',
  ember: '#d94816',
  warm: '#f59e0b',
  bright: '#fde047',
  core: '#fffbeb'
} as const;

/** Woven frontier canvas & burlap ramp (hunter tents, sails, grain sacks, target cloth). */
export const CANVAS_CLOTH = {
  deep: '#6e583b',
  dark: '#967c56',
  mid: '#bfa57a',
  lit: '#dec9a0',
  hi: '#f0e2c2'
} as const;

/** Organic woodland moss & turf accent ramp (caves, rocks, foundations, ruins). */
export const MOSS_GREEN = {
  deep: '#1f421a',
  dark: '#346326',
  mid: '#4f8c35',
  lit: '#73b349',
  hi: '#9ad463'
} as const;

/** Sun-warmed wattle-and-daub plaster ramp (Watchhouse, Provisioner Shop, Guild Hall). */
export const WARM_STUCCO = {
  deep: '#8f7d63',
  dark: '#b8a486',
  mid: '#dfd1b8',
  lit: '#ede2cc',
  hi: '#f7f0df'
} as const;

/** Dressed civic limestone ramp (Royal Bank, Sanctuary Chapel, Salon quoins, Library trim). */
export const ROYAL_LIMESTONE = {
  deep: '#877b69',
  dark: '#b3a58e',
  mid: '#dad0bc',
  lit: '#ebe3d3',
  hi: '#f7f2e6'
} as const;

/** Coastal sea-weathered slate shingle ramp (Starfall Watchhouse, Boathouse). */
export const SEA_SLATE_ROOF = {
  deep: '#1a3340',
  dark: '#284c5e',
  mid: '#3b6a80',
  lit: '#5b8fa6',
  hi: '#82b6cc'
} as const;

/** Warm kiln-baked village terracotta & cedar shingle ramp (Provisioner Shop, Pet Barn). */
export const TERRACOTTA_ROOF = {
  deep: '#612316',
  dark: '#8a3522',
  mid: '#b34c32',
  lit: '#d46b4c',
  hi: '#e89474'
} as const;

/** Woven sunlit straw & thatch ramp (Adventurers' Guild Hall, Pet Barn hay & shelter). */
export const GOLDEN_THATCH = {
  deep: '#734f14',
  dark: '#9c7020',
  mid: '#cca03c',
  lit: '#e8c45f',
  hi: '#f7df8d'
} as const;

