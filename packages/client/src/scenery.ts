import { applyPixelOutline, fillPixelEllipse, hash2d, makeCanvas, px } from './pixelArt';

export type BuildingKind =
  | 'cottage_forge'
  | 'cottage_thatch'
  | 'cottage_sanctuary'
  | 'cottage_shop'
  | 'cottage_bank'
  | 'cottage_salon'
  | 'cottage_pet_sanctuary'
  | 'cottage_library'
  | 'tower_wizard'
  | 'fortress_knight'
  | 'tower_archery';

export interface WorldBuildingPlacement {
  kind: BuildingKind;
  /** Leftmost tile X of the solid footprint */
  x: number;
  /** Topmost tile Y of the solid footprint */
  y: number;
  /** Width in tiles (3 for cottages/towers, 4 for Knight's Fortress, 5 for Royal Bank) */
  w: number;
  /** Height in tiles of solid footprint (always 2) */
  h: number;
  hasChimneySmoke?: boolean;
  hasArcaneSparks?: boolean;
}

export type PropKind =
  | 'brazier'
  | 'fence_h'
  | 'fence_post'
  | 'stump'
  | 'rock'
  | 'fern'
  | 'flowers_red'
  | 'flowers_gold'
  | 'flowers_blue'
  // Cozy Interior & Courtyard Furniture Props
  | 'vault_door'
  | 'bank_counter'
  | 'coin_chest'
  | 'bookshelf'
  | 'weapon_rack'
  | 'supply_crates'
  | 'vanity_mirror'
  | 'herb_shelf'
  | 'banquet_table'
  | 'arcane_circle'
  | 'arcane_crystal'
  | 'spell_pedestal'
  | 'knight_armor_stand'
  | 'war_table'
  | 'shield_banner'
  | 'archery_target'
  | 'bow_rack';

export interface WorldPropPlacement {
  kind: PropKind;
  x: number;
  y: number;
  /** If true, renders on ground layer beneath characters; if false, Y-sorts with entities */
  groundLayer?: boolean;
  /** Optional width/height in tiles (defaults to 1x1) */
  scaleTiles?: number;
}

export interface SceneryAtlas {
  buildings: Map<BuildingKind, HTMLCanvasElement>;
  brazierFrames: HTMLCanvasElement[];
  props: Map<PropKind, HTMLCanvasElement>;
  boatHull: HTMLCanvasElement;
  boatSail: HTMLCanvasElement;
}

/**
 * Hand-placed Grand Valenhold Haven (44x32) buildings matching their solid 'wall' footprints in maps.ts.
 * Every building has an enterable doorway portal right beneath its arched door and a themed tappable signpost!
 */
export const VALENHOLD_BUILDINGS: WorldBuildingPlacement[] = [
  { kind: 'cottage_bank', x: 7, y: 10, w: 5, h: 2 },
  { kind: 'cottage_forge', x: 13, y: 4, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_thatch', x: 20, y: 3, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_sanctuary', x: 28, y: 4, w: 3, h: 2 },
  { kind: 'tower_wizard', x: 37, y: 3, w: 3, h: 2, hasArcaneSparks: true },
  { kind: 'cottage_pet_sanctuary', x: 5, y: 19, w: 3, h: 2 },
  { kind: 'cottage_shop', x: 27, y: 19, w: 3, h: 2, hasChimneySmoke: true },
  { kind: 'cottage_salon', x: 13, y: 21, w: 3, h: 2 },
  { kind: 'cottage_library', x: 28, y: 26, w: 3, h: 2 },
  { kind: 'fortress_knight', x: 34, y: 19, w: 4, h: 2 },
  { kind: 'tower_archery', x: 38, y: 25, w: 3, h: 2 }
];

/**
 * Spacious village props framing Grand Valenhold Haven's 11 buildings, Fountain Plaza,
 * Royal Bank Square, Pet Sanctuary, Grand Library, Lakeside Park, Sparring Yard,
 * Arcane Spire, Knight's Fortress & Archery Range.
 */
export const VALENHOLD_PROPS: WorldPropPlacement[] = [
  // Torch braziers lighting the central Fountain Plaza corners
  { kind: 'brazier', x: 19.0, y: 13.0 },
  { kind: 'brazier', x: 24.0, y: 13.0 },
  { kind: 'brazier', x: 19.0, y: 18.0 },
  { kind: 'brazier', x: 24.0, y: 18.0 },
  // Royal Bank grand marble plaza torches
  { kind: 'brazier', x: 6.1, y: 12.1 },
  { kind: 'brazier', x: 11.9, y: 12.1 },
  // Orin's Forge, Adventurers' Hall & Sanctuary torches
  { kind: 'brazier', x: 12.2, y: 5.7 },
  { kind: 'brazier', x: 15.9, y: 5.7 },
  { kind: 'brazier', x: 19.2, y: 4.8 },
  { kind: 'brazier', x: 23.8, y: 4.8 },
  { kind: 'brazier', x: 27.2, y: 5.7 },
  { kind: 'brazier', x: 30.9, y: 5.7 },
  // Archmage Selene's Magical Tower glowing sapphire crystal obelisks
  { kind: 'arcane_crystal', x: 36.1, y: 5.1 },
  { kind: 'arcane_crystal', x: 40.0, y: 5.1 },
  // Valenhold Pet Sanctuary welcoming courtyard braziers
  { kind: 'brazier', x: 4.2, y: 20.9 },
  { kind: 'brazier', x: 7.9, y: 20.9 },
  // Bram's Provisioner Shop, Mira's Boutique, Grand Exchange & Grand Library torches
  { kind: 'brazier', x: 26.2, y: 20.8 },
  { kind: 'brazier', x: 30.8, y: 20.8 },
  { kind: 'brazier', x: 12.2, y: 22.8 },
  { kind: 'brazier', x: 16.0, y: 22.8 },
  { kind: 'brazier', x: 22.1, y: 24.2 },
  { kind: 'brazier', x: 26.0, y: 24.2 },
  { kind: 'brazier', x: 27.2, y: 27.8 },
  { kind: 'brazier', x: 31.0, y: 27.8 },
  // Knight's Tiny Fortress gate braziers & Archery Tower outdoor targets + braziers
  { kind: 'brazier', x: 33.2, y: 21.0 },
  { kind: 'brazier', x: 38.0, y: 21.0 },
  { kind: 'archery_target', x: 35.3, y: 27.0 },
  { kind: 'archery_target', x: 36.6, y: 27.0 },
  { kind: 'brazier', x: 40.9, y: 27.0 },
  { kind: 'brazier', x: 36.1, y: 8.1 },
  // Valenhold Southwest Harbor Dock warm lantern brazier & dockside crates
  { kind: 'brazier', x: 10.2, y: 27.6 },
  { kind: 'supply_crates', x: 10.5, y: 29.3 },

  // Rustic wooden fences framing parks, sparring ring, and gardens
  { kind: 'fence_h', x: 6.0, y: 8.4 },
  { kind: 'fence_h', x: 7.0, y: 8.4 },
  { kind: 'fence_h', x: 12.0, y: 17.0 },
  { kind: 'fence_h', x: 17.0, y: 17.0 },
  { kind: 'fence_h', x: 3.0, y: 23.0 },
  { kind: 'fence_h', x: 4.0, y: 23.0 },
  { kind: 'fence_h', x: 32.0, y: 13.6 },
  { kind: 'fence_h', x: 33.0, y: 13.6 },
  { kind: 'fence_h', x: 37.0, y: 13.6 },
  { kind: 'fence_h', x: 38.0, y: 13.6 },

  // Ancient tree stumps & mossy garden boulders
  { kind: 'stump', x: 3.1, y: 7.4 },
  { kind: 'stump', x: 18.2, y: 9.2 },
  { kind: 'stump', x: 32.4, y: 25.4 },
  { kind: 'stump', x: 10.6, y: 22.4 },
  { kind: 'rock', x: 6.1, y: 4.2 },
  { kind: 'rock', x: 9.2, y: 6.3 },
  { kind: 'rock', x: 2.2, y: 16.5 },
  { kind: 'rock', x: 41.2, y: 6.2 },
  { kind: 'rock', x: 25.8, y: 11.4 },

  // Lush wildflower beds & woodland ferns (ground layer)
  { kind: 'flowers_gold', x: 17.4, y: 13.6, groundLayer: true },
  { kind: 'flowers_red', x: 25.4, y: 13.6, groundLayer: true },
  { kind: 'flowers_blue', x: 17.4, y: 17.4, groundLayer: true },
  { kind: 'flowers_gold', x: 25.4, y: 17.4, groundLayer: true },
  { kind: 'flowers_blue', x: 6.2, y: 6.8, groundLayer: true },
  { kind: 'flowers_red', x: 8.6, y: 4.6, groundLayer: true },
  { kind: 'flowers_gold', x: 16.8, y: 4.8, groundLayer: true },
  { kind: 'flowers_red', x: 26.4, y: 5.0, groundLayer: true },
  { kind: 'flowers_blue', x: 31.8, y: 5.2, groundLayer: true },
  { kind: 'flowers_gold', x: 4.4, y: 18.3, groundLayer: true },
  { kind: 'flowers_blue', x: 8.5, y: 18.4, groundLayer: true },
  { kind: 'flowers_gold', x: 10.2, y: 26.8, groundLayer: true },
  { kind: 'flowers_red', x: 17.6, y: 26.4, groundLayer: true },
  { kind: 'flowers_blue', x: 26.8, y: 25.4, groundLayer: true },
  { kind: 'flowers_gold', x: 35.2, y: 29.6, groundLayer: true },
  { kind: 'fern', x: 3.2, y: 12.8, groundLayer: true },
  { kind: 'fern', x: 11.2, y: 4.4, groundLayer: true },
  { kind: 'fern', x: 25.2, y: 4.4, groundLayer: true },
  { kind: 'fern', x: 36.1, y: 3.2, groundLayer: true },
  { kind: 'fern', x: 10.2, y: 20.6, groundLayer: true },
  { kind: 'fern', x: 18.6, y: 28.4, groundLayer: true },
  { kind: 'fern', x: 33.4, y: 28.4, groundLayer: true }
];

/**
 * Hand-placed interior furniture & warm sconces for each enterable Valenhold building!
 */
export const INTERIOR_PROPS: Record<string, WorldPropPlacement[]> = {
  valenhold_bank: [
    // Massive gilded steel bank vault door centered on the north stone wall
    { kind: 'vault_door', x: 7.5, y: 0.9 },
    // Mahogany teller counters flanking Vaultkeeper Cedric's teller window
    { kind: 'bank_counter', x: 4.0, y: 5.0 },
    { kind: 'bank_counter', x: 5.0, y: 5.0 },
    { kind: 'bank_counter', x: 6.0, y: 5.0 },
    { kind: 'bank_counter', x: 9.0, y: 5.0 },
    { kind: 'bank_counter', x: 10.0, y: 5.0 },
    { kind: 'bank_counter', x: 11.0, y: 5.0 },
    // Gleaming treasure chests & ledgers behind the counter and along the hall
    { kind: 'coin_chest', x: 2.2, y: 2.2 },
    { kind: 'coin_chest', x: 3.4, y: 2.2 },
    { kind: 'coin_chest', x: 12.4, y: 2.2 },
    { kind: 'coin_chest', x: 13.6, y: 2.2 },
    { kind: 'bookshelf', x: 1.4, y: 7.0 },
    { kind: 'bookshelf', x: 13.6, y: 7.0 },
    // Warm flickering brass braziers lighting the bank foyer
    { kind: 'brazier', x: 5.0, y: 2.0 },
    { kind: 'brazier', x: 10.0, y: 2.0 },
    { kind: 'brazier', x: 5.2, y: 9.0 },
    { kind: 'brazier', x: 9.8, y: 9.0 }
  ],
  valenhold_forge: [
    { kind: 'brazier', x: 3.0, y: 2.0 },
    { kind: 'brazier', x: 10.0, y: 2.0 },
    { kind: 'weapon_rack', x: 2.0, y: 4.5 },
    { kind: 'weapon_rack', x: 11.0, y: 4.5 },
    { kind: 'supply_crates', x: 2.0, y: 7.5 },
    { kind: 'supply_crates', x: 11.0, y: 7.5 }
  ],
  valenhold_hall: [
    { kind: 'banquet_table', x: 4.0, y: 4.0 },
    { kind: 'banquet_table', x: 11.0, y: 4.0 },
    { kind: 'bookshelf', x: 2.0, y: 1.8 },
    { kind: 'bookshelf', x: 13.0, y: 1.8 },
    { kind: 'weapon_rack', x: 7.5, y: 1.5 },
    { kind: 'brazier', x: 5.0, y: 2.0 },
    { kind: 'brazier', x: 10.0, y: 2.0 },
    { kind: 'brazier', x: 5.0, y: 8.8 },
    { kind: 'brazier', x: 10.0, y: 8.8 }
  ],
  valenhold_sanctuary: [
    { kind: 'herb_shelf', x: 2.2, y: 2.0 },
    { kind: 'herb_shelf', x: 10.8, y: 2.0 },
    { kind: 'bookshelf', x: 2.0, y: 6.2 },
    { kind: 'bookshelf', x: 11.0, y: 6.2 },
    { kind: 'brazier', x: 4.5, y: 2.2 },
    { kind: 'brazier', x: 8.5, y: 2.2 }
  ],
  valenhold_shop: [
    { kind: 'supply_crates', x: 2.2, y: 2.2 },
    { kind: 'supply_crates', x: 3.4, y: 2.2 },
    { kind: 'herb_shelf', x: 6.5, y: 1.8 },
    { kind: 'coin_chest', x: 10.5, y: 2.2 },
    { kind: 'bank_counter', x: 4.5, y: 4.8 },
    { kind: 'bank_counter', x: 5.5, y: 4.8 },
    { kind: 'bank_counter', x: 7.5, y: 4.8 },
    { kind: 'bank_counter', x: 8.5, y: 4.8 },
    { kind: 'brazier', x: 2.2, y: 7.8 },
    { kind: 'brazier', x: 10.8, y: 7.8 }
  ],
  valenhold_salon: [
    { kind: 'vanity_mirror', x: 6.5, y: 1.8 },
    { kind: 'vanity_mirror', x: 3.2, y: 2.2 },
    { kind: 'vanity_mirror', x: 9.8, y: 2.2 },
    { kind: 'herb_shelf', x: 2.0, y: 6.2 },
    { kind: 'bookshelf', x: 11.0, y: 6.2 },
    { kind: 'brazier', x: 4.5, y: 8.0 },
    { kind: 'brazier', x: 8.5, y: 8.0 }
  ],
  valenhold_wizard_tower: [
    // Luminous starlit summoning circle inlaid directly on the sanctum dais
    { kind: 'arcane_circle', x: 5.5, y: 3.5, groundLayer: true, scaleTiles: 3 },
    // Floating sapphire mana crystals flanking Archmage Selene
    { kind: 'arcane_crystal', x: 4.2, y: 2.2 },
    { kind: 'arcane_crystal', x: 8.8, y: 2.2 },
    { kind: 'arcane_crystal', x: 4.2, y: 8.4 },
    { kind: 'arcane_crystal', x: 8.8, y: 8.4 },
    // Open enchanted grimoire lecterns & stacked arcane libraries
    { kind: 'spell_pedestal', x: 3.0, y: 5.2 },
    { kind: 'spell_pedestal', x: 10.0, y: 5.2 },
    { kind: 'bookshelf', x: 1.5, y: 2.0 },
    { kind: 'bookshelf', x: 11.5, y: 2.0 },
    { kind: 'bookshelf', x: 1.5, y: 7.2 },
    { kind: 'bookshelf', x: 11.5, y: 7.2 },
    { kind: 'herb_shelf', x: 6.5, y: 1.3 }
  ],
  valenhold_knight_fortress: [
    // Gleaming plate armor stands & crimson Valenhold heraldic banners
    { kind: 'shield_banner', x: 5.5, y: 1.4 },
    { kind: 'shield_banner', x: 9.5, y: 1.4 },
    { kind: 'knight_armor_stand', x: 4.2, y: 2.4 },
    { kind: 'knight_armor_stand', x: 10.8, y: 2.4 },
    { kind: 'knight_armor_stand', x: 4.2, y: 8.6 },
    { kind: 'knight_armor_stand', x: 10.8, y: 8.6 },
    // Strategic war tables & forged steel racks
    { kind: 'war_table', x: 2.2, y: 5.4 },
    { kind: 'war_table', x: 12.8, y: 5.4 },
    { kind: 'weapon_rack', x: 1.4, y: 2.2 },
    { kind: 'weapon_rack', x: 13.6, y: 2.2 },
    // Roaring iron fortress braziers
    { kind: 'brazier', x: 5.5, y: 4.5 },
    { kind: 'brazier', x: 9.5, y: 4.5 },
    { kind: 'brazier', x: 5.5, y: 9.0 },
    { kind: 'brazier', x: 9.5, y: 9.0 }
  ],
  valenhold_archery_tower: [
    // Indoor bullseye straw targets along the north firing line
    { kind: 'archery_target', x: 3.2, y: 1.9 },
    { kind: 'archery_target', x: 9.8, y: 1.9 },
    // Ashwood recurve bow & quiver racks flanking Huntmaster Cael
    { kind: 'bow_rack', x: 1.6, y: 3.2 },
    { kind: 'bow_rack', x: 11.4, y: 3.2 },
    { kind: 'bow_rack', x: 1.6, y: 7.2 },
    { kind: 'bow_rack', x: 11.4, y: 7.2 },
    // Fletching supply crates, hunting charts & warm tower braziers
    { kind: 'supply_crates', x: 3.2, y: 8.5 },
    { kind: 'bookshelf', x: 9.8, y: 8.5 },
    { kind: 'brazier', x: 4.8, y: 4.6 },
    { kind: 'brazier', x: 8.2, y: 4.6 }
  ],
  valenhold_pet_sanctuary: [
    // Lush companion playpen flowerbeds & cozy wooden pen rails
    { kind: 'flowers_gold', x: 2.5, y: 4.4, groundLayer: true },
    { kind: 'flowers_blue', x: 3.8, y: 6.8, groundLayer: true },
    { kind: 'flowers_red', x: 11.6, y: 4.6, groundLayer: true },
    { kind: 'flowers_gold', x: 12.8, y: 6.9, groundLayer: true },
    { kind: 'fence_h', x: 2.0, y: 8.9 },
    { kind: 'fence_h', x: 3.0, y: 8.9 },
    { kind: 'fence_h', x: 4.0, y: 8.9 },
    { kind: 'fence_h', x: 11.0, y: 8.9 },
    { kind: 'fence_h', x: 12.0, y: 8.9 },
    { kind: 'fence_h', x: 13.0, y: 8.9 },
    // Companion care herbs, royal stable tack & warm sanctuary braziers
    { kind: 'herb_shelf', x: 5.5, y: 1.7 },
    { kind: 'herb_shelf', x: 10.5, y: 1.7 },
    { kind: 'supply_crates', x: 2.0, y: 2.1 },
    { kind: 'supply_crates', x: 13.6, y: 2.1 },
    { kind: 'brazier', x: 5.4, y: 4.2 },
    { kind: 'brazier', x: 10.6, y: 4.2 },
    { kind: 'brazier', x: 5.6, y: 9.2 },
    { kind: 'brazier', x: 10.4, y: 9.2 }
  ],
  valenhold_library: [
    // Floor-to-ceiling illuminated archive bookshelves lining the Grand Library
    { kind: 'bookshelf', x: 2.0, y: 1.6 },
    { kind: 'bookshelf', x: 4.0, y: 1.6 },
    { kind: 'bookshelf', x: 12.0, y: 1.6 },
    { kind: 'bookshelf', x: 14.0, y: 1.6 },
    { kind: 'bookshelf', x: 1.5, y: 4.5 },
    { kind: 'bookshelf', x: 1.5, y: 7.4 },
    { kind: 'bookshelf', x: 14.5, y: 4.5 },
    { kind: 'bookshelf', x: 14.5, y: 7.4 },
    // Illuminated Bestiary codex pedestals flanking Archivist Aldous
    { kind: 'spell_pedestal', x: 5.4, y: 3.8 },
    { kind: 'spell_pedestal', x: 10.6, y: 3.8 },
    // Quiet oak reading tables in the west & east study alcoves
    { kind: 'banquet_table', x: 3.8, y: 6.4 },
    { kind: 'banquet_table', x: 12.2, y: 6.4 },
    // Warm brass reading braziers lighting the scholar aisle
    { kind: 'brazier', x: 6.0, y: 2.1 },
    { kind: 'brazier', x: 10.0, y: 2.1 },
    { kind: 'brazier', x: 5.6, y: 9.2 },
    { kind: 'brazier', x: 10.4, y: 9.2 }
  ],
  guild_hall: [
    // Heraldic guild banners flanking the north hall dais
    { kind: 'shield_banner', x: 4.0, y: 1.5 },
    { kind: 'shield_banner', x: 8.0, y: 1.5 },
    { kind: 'shield_banner', x: 12.0, y: 1.5 },
    { kind: 'shield_banner', x: 16.0, y: 1.5 },
    // Guild vault chests & strategic war tables along the side alcoves
    { kind: 'coin_chest', x: 2.0, y: 2.3 },
    { kind: 'coin_chest', x: 17.5, y: 2.3 },
    { kind: 'war_table', x: 2.6, y: 5.8 },
    { kind: 'war_table', x: 17.2, y: 5.8 },
    { kind: 'weapon_rack', x: 1.8, y: 9.2 },
    { kind: 'bookshelf', x: 18.0, y: 9.2 },
    { kind: 'knight_armor_stand', x: 5.5, y: 2.4 },
    { kind: 'knight_armor_stand', x: 14.5, y: 2.4 },
    // Warm flickering guild sconces lighting the entire hall
    { kind: 'brazier', x: 3.5, y: 3.4 },
    { kind: 'brazier', x: 16.5, y: 3.4 },
    { kind: 'brazier', x: 4.0, y: 10.8 },
    { kind: 'brazier', x: 16.0, y: 10.8 }
  ]
};

function drawArchedDoorAndPlaque(
  ctx: CanvasRenderingContext2D,
  doorX: number,
  doorY: number,
  signType: 'window' | 'sword' | 'cross' | 'potion' | 'guild' | 'mirror'
): void {
  // Timber doorframe arch
  px(ctx, doorX - 2, doorY + 4, '#2b180d', 22, 19);
  px(ctx, doorX, doorY + 1, '#2b180d', 18, 22);
  px(ctx, doorX - 1, doorY + 4, '#59341b', 20, 18);
  px(ctx, doorX + 1, doorY + 2, '#59341b', 16, 20);
  // Recessed dark arched wooden door interior
  px(ctx, doorX + 1, doorY + 5, '#1d110a', 16, 17);
  px(ctx, doorX + 3, doorY + 3, '#1d110a', 12, 19);
  px(ctx, doorX + 2, doorY + 6, '#382113', 14, 16);
  px(ctx, doorX + 4, doorY + 4, '#382113', 10, 18);
  // Subtle wood planks & iron handle
  px(ctx, doorX + 6, doorY + 5, '#26150b', 1, 16);
  px(ctx, doorX + 11, doorY + 5, '#26150b', 1, 16);
  px(ctx, doorX + 13, doorY + 13, '#d9ad48', 2, 2);
  // Stone threshold step
  px(ctx, doorX - 2, doorY + 21, '#6e665e', 22, 2);
  px(ctx, doorX - 1, doorY + 21, '#8c8379', 20, 1);

  // Shop plaque / gable window directly above the arch
  if (signType === 'window') {
    // Round timber-mullioned attic window
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 7, 6, '#2b180d');
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 6, 5, '#6b4122');
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 4, 4, '#29221d');
    px(ctx, doorX + 7, doorY - 7, '#594c3d', 2, 2);
    px(ctx, doorX + 10, doorY - 7, '#4a3f33', 2, 2);
    px(ctx, doorX + 8, doorY - 9, '#6b4122', 2, 8);
    px(ctx, doorX + 5, doorY - 6, '#6b4122', 8, 2);
  } else {
    // Wooden sign plaque (or gilded royal plaque for guild/mirror)
    const frameFill = signType === 'mirror' ? '#d97706' : signType === 'guild' ? '#7c1d18' : '#c7b08e';
    const frameHi = signType === 'mirror' ? '#fde047' : signType === 'guild' ? '#b91c1c' : '#e3d2b6';
    px(ctx, doorX + 3, doorY - 8, '#26150b', 12, 10);
    px(ctx, doorX + 4, doorY - 7, frameFill, 10, 8);
    px(ctx, doorX + 4, doorY - 7, frameHi, 10, 1);
    if (signType === 'sword') {
      // Gleaming pixel sword emblem
      px(ctx, doorX + 8, doorY - 6, '#f2f7ff', 2, 4);
      px(ctx, doorX + 6, doorY - 3, '#e5b94c', 6, 1);
      px(ctx, doorX + 8, doorY - 2, '#59341b', 2, 2);
    } else if (signType === 'cross') {
      // Emerald healing emblem
      px(ctx, doorX + 8, doorY - 6, '#2f9952', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#2f9952', 6, 2);
      px(ctx, doorX + 8, doorY - 4, '#7bf09c', 2, 2);
    } else if (signType === 'potion') {
      // Bright ruby health potion emblem (just like the bottom-right shop!)
      px(ctx, doorX + 8, doorY - 6, '#87542c', 2, 1);
      px(ctx, doorX + 7, doorY - 5, '#e8f4fa', 4, 1);
      px(ctx, doorX + 6, doorY - 4, '#d9362e', 6, 4);
      px(ctx, doorX + 7, doorY - 3, '#ff7369', 2, 2);
    } else if (signType === 'guild') {
      // Radiant golden guild star crest on crimson banner plaque
      px(ctx, doorX + 8, doorY - 6, '#fde047', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#fde047', 6, 2);
      px(ctx, doorX + 7, doorY - 5, '#f59e0b', 4, 4);
      px(ctx, doorX + 8, doorY - 4, '#fffbeb', 2, 2);
    } else if (signType === 'mirror') {
      // Royal plum vanity mirror plaque with gilded oval frame & pink sparkle
      px(ctx, doorX + 5, doorY - 6, '#4c1d63', 8, 6);
      px(ctx, doorX + 6, doorY - 6, '#fde047', 6, 6);
      px(ctx, doorX + 7, doorY - 5, '#f5d0fe', 4, 4);
      px(ctx, doorX + 7, doorY - 5, '#ffffff', 2, 2);
      px(ctx, doorX + 9, doorY - 3, '#e879f9', 2, 2);
    }
  }
}

function drawTimberWallFacade(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number): void {
  // Base warm cream wattle-and-daub plaster
  px(ctx, x0, y0, '#26160c', w, h);
  px(ctx, x0 + 2, y0 + 1, '#cfc0a5', w - 4, h - 2);
  // Soft eave shadow at top & ground shade at bottom
  px(ctx, x0 + 2, y0 + 1, '#9c8a70', w - 4, 4);
  px(ctx, x0 + 2, y0 + h - 4, '#ab987d', w - 4, 3);
  // Subtle plaster texture speckles
  for (let i = 0; i < 16; i++) {
    const sx = x0 + 4 + (hash2d(i, x0, 611) % (w - 8));
    const sy = y0 + 5 + (hash2d(i, y0, 653) % (h - 9));
    px(ctx, sx, sy, i % 2 === 0 ? '#bfb095' : '#dfd2ba', 2, 1);
  }
  // Sturdy oak vertical corner posts & mid beams
  const beamXs = [x0 + 1, x0 + 20, x0 + w - 24, x0 + w - 5];
  for (const bx of beamXs) {
    px(ctx, bx, y0, '#301b0e', 5, h);
    px(ctx, bx + 1, y0, '#613a1e', 3, h - 1);
    px(ctx, bx + 1, y0, '#7a4b28', 1, h - 2);
  }
  // Diagonal medieval timber bracing on left & right wings
  for (let i = 0; i < 12; i++) {
    px(ctx, x0 + 5 + i, y0 + 4 + i, '#4a2b15', 3, 2);
    px(ctx, x0 + w - 8 - i, y0 + 4 + i, '#4a2b15', 3, 2);
  }
  // Heavy stone foundation plinth
  px(ctx, x0, y0 + h - 3, '#47413c', w, 3);
  px(ctx, x0 + 1, y0 + h - 3, '#696159', w - 2, 1);
}

function buildCrimsonShingleRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number
): void {
  // Heavy timber gable border & underside shadow
  px(ctx, x0 - 2, y0 + 2, '#21110b', w + 4, h + 1);
  px(ctx, x0, y0, '#21110b', w, h + 2);
  // Deep crimson roof base
  px(ctx, x0 + 2, y0 + 3, '#691712', w - 4, h - 4);

  // Hand-drawn overlapping rounded terracotta shingles with vertical slope shading!
  for (let row = 0; row < h - 7; row += 5) {
    const sy = y0 + 5 + row;
    const isBottomRow = row + 5 >= h - 7;
    const isMidBright = row >= 5 && row <= h - 18;
    const offset = (row / 5) % 2 === 0 ? 0 : 3;
    for (let x = x0 + 3 + offset; x < x0 + w - 6; x += 6) {
      const tint = hash2d(x, sy, 701) % 3;
      const body = isBottomRow
        ? '#8c2219'
        : tint === 0
          ? '#b33224'
          : tint === 1
            ? '#9c281d'
            : '#c43e2d';
      const hi = isBottomRow ? '#b53928' : isMidBright ? '#eb6c4e' : '#d6513a';
      // Scalloped curved shingle lip
      px(ctx, x, sy, body, 5, 3);
      px(ctx, x + 1, sy + 3, body, 3, 1);
      px(ctx, x + 1, sy, hi, 3, 1);
      px(ctx, x, sy + 3, '#420f0b', 1, 1);
      px(ctx, x + 4, sy + 3, '#420f0b', 1, 1);
      px(ctx, x + 1, sy + 4, '#3d0d0a', 3, 1);
    }
  }

  // Thick carved red-terracotta ridge cap beam across top peak
  px(ctx, x0 - 1, y0 + 1, '#290d0a', w + 2, 5);
  px(ctx, x0, y0 + 2, '#c94532', w, 3);
  px(ctx, x0 + 1, y0 + 2, '#eb785b', w - 2, 1);

  // Heavy oak gable beams along left & right eaves
  px(ctx, x0, y0 + 5, '#3b2110', 4, h - 4);
  px(ctx, x0 + 1, y0 + 5, '#6e4223', 2, h - 5);
  px(ctx, x0 + w - 4, y0 + 5, '#3b2110', 4, h - 4);
  px(ctx, x0 + w - 3, y0 + 5, '#6e4223', 2, h - 5);
}

function buildGoldenThatchRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  gabledPeak = false
): void {
  const cx = x0 + Math.floor(w / 2);

  if (gabledPeak) {
    // Classic arched fairytale cottage thatched roof with curved dark timber eave beam!
    for (let x = x0; x < x0 + w; x++) {
      const dist = Math.abs(x - cx) / (w / 2);
      const topOff = Math.round(dist * dist * 14);
      const colY = y0 + topOff;
      const colH = h - topOff;
      px(ctx, x, colY - 2, '#24140a', 1, colH + 5);
      for (let y = colY; y < colY + colH; y++) {
        const strand = hash2d(x, Math.floor(y / 3), 809) % 4;
        let col = strand === 0 ? '#e8c24f' : strand === 1 ? '#d4a335' : strand === 2 ? '#f5da6e' : '#bd8a26';
        // Warm shadow near bottom eave & right slope
        if (y > colY + colH - 5) col = '#8c5d19';
        else if (x > cx + 4 && strand === 1) col = '#bf8e28';
        px(ctx, x, y, col);
      }
      // Sculpted dark oak bargeboard along curved eave underside
      px(ctx, x, colY + colH, '#5c361a', 1, 2);
      if (x % 3 === 0) {
        px(ctx, x, colY + colH - 1, '#a6721f', 2, 2);
      }
    }
    // Central vertical oak ridge pole
    px(ctx, cx - 2, y0 - 2, '#24140a', 5, h + 3);
    px(ctx, cx - 1, y0 - 1, '#cfa04e', 3, h + 1);
    px(ctx, cx - 1, y0 - 1, '#ebd07f', 1, h);
  } else {
    // Broad cozy horizontal thatched cottage roof (like the bottom-right potion shop!)
    px(ctx, x0 - 1, y0 + 1, '#26180b', w + 2, h + 1);
    for (let x = x0 + 2; x < x0 + w - 2; x++) {
      for (let y = y0 + 3; y < y0 + h - 1; y++) {
        const strand = hash2d(x, Math.floor(y / 4), 853) % 4;
        let col = strand === 0 ? '#ebca59' : strand === 1 ? '#d6a638' : strand === 2 ? '#f7df79' : '#bf8c28';
        if (y > y0 + h - 6) col = '#8f5f1a';
        else if (y < y0 + 8 && strand !== 3) col = '#f7e07c';
        px(ctx, x, y, col);
      }
      if (x % 4 === 0) {
        px(ctx, x, y0 + h - 1, '#a87420', 2, 2);
      }
    }
    // Sturdy dark timber ridge & side beams
    px(ctx, x0, y0 + 1, '#331d0e', w, 4);
    px(ctx, x0 + 1, y0 + 2, '#7d4e29', w - 2, 2);
    px(ctx, x0, y0 + 3, '#331d0e', 4, h - 2);
    px(ctx, x0 + 1, y0 + 4, '#6b4120', 2, h - 4);
    px(ctx, x0 + w - 4, y0 + 3, '#331d0e', 4, h - 2);
    px(ctx, x0 + w - 3, y0 + 4, '#6b4120', 2, h - 4);
  }
}

function drawStoneChimney(ctx: CanvasRenderingContext2D, x0: number, y0: number, h: number): void {
  px(ctx, x0, y0, '#1e1d1c', 16, h);
  for (let row = 0; row < h - 4; row += 5) {
    const sy = y0 + 2 + row;
    const off = (row / 5) % 2 === 0 ? 0 : 4;
    px(ctx, x0 + 1, sy, '#6d737a', 14, 4);
    px(ctx, x0 + 2, sy, '#9aa1a8', 6, 2);
    px(ctx, x0 + 10, sy, '#52575e', 5, 4);
    px(ctx, x0 + 6 + off, sy, '#2e3136', 1, 4);
    px(ctx, x0 + 1, sy + 4, '#2a2d30', 14, 1);
  }
  // Chimney rim & dark flue
  px(ctx, x0 - 1, y0, '#1e1d1c', 18, 4);
  px(ctx, x0, y0 + 1, '#adb4bc', 16, 2);
  px(ctx, x0 + 3, y0 + 1, '#262321', 10, 1);
}

function buildBuildings(): Map<BuildingKind, HTMLCanvasElement> {
  const map = new Map<BuildingKind, HTMLCanvasElement>();

  // 1. Orin's Forge (96x84): Crimson clay shingles, tall stone chimney on left, sword sign!
  map.set(
    'cottage_forge',
    makeCanvas(96, 84, (ctx) => {
      // Soft ground contact shadow
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 82, 5);
      drawTimberWallFacade(ctx, 12, 52, 76, 28);
      buildCrimsonShingleRoof(ctx, 10, 12, 80, 44);
      drawStoneChimney(ctx, 2, 4, 58);
      drawArchedDoorAndPlaque(ctx, 41, 57, 'sword');
    })
  );

  // 2. Valenhold Guild Hall (96x84): Curved golden thatched gable roof + crimson-gold guild crest plaque!
  map.set(
    'cottage_thatch',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 50, 76, 30);
      buildGoldenThatchRoof(ctx, 6, 8, 84, 46, true);
      // Curved timber gable arch under the thatched peak
      px(ctx, 26, 44, '#361f0f', 44, 10);
      px(ctx, 28, 46, '#d4c4a8', 40, 8);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'guild');
    })
  );

  // 3. Sanctuary Apothecary (96x84): Crimson clay shingles + emerald healing cross plaque!
  map.set(
    'cottage_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      buildCrimsonShingleRoof(ctx, 6, 14, 84, 42);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'cross');
    })
  );

  // 4. Bram's Provisioner Shop (96x84): Broad golden thatched roof + red potion bottle sign!
  map.set(
    'cottage_shop',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      buildGoldenThatchRoof(ctx, 6, 14, 84, 42, false);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'potion');
    })
  );

  // 5. Valenhold Royal Bank (160x88, 5x2 footprint): Stately marble columns, sapphire-slate roof, golden vault plaque & double brass doors!
  map.set(
    'cottage_bank',
    makeCanvas(160, 88, (ctx) => {
      // Ground shadow
      px(ctx, 6, 83, 'rgba(0,0,0,0.32)', 148, 5);
      // Carved stone/marble facade wall
      px(ctx, 10, 50, '#242936', 140, 34);
      px(ctx, 12, 52, '#d6d1c4', 136, 30);
      px(ctx, 12, 52, '#aba496', 136, 4);
      px(ctx, 12, 79, '#918a7c', 136, 3);
      // Four grand fluted marble columns framing the entrance
      for (const cx of [18, 44, 106, 132]) {
        px(ctx, cx, 49, '#242936', 10, 34);
        px(ctx, cx + 1, 50, '#e8e4d8', 8, 32);
        px(ctx, cx + 2, 50, '#f7f5ee', 3, 30);
        px(ctx, cx + 7, 50, '#b8b1a3', 2, 31);
        // Gold capital & plinth
        px(ctx, cx - 1, 49, '#d9a441', 12, 3);
        px(ctx, cx - 1, 80, '#807a70', 12, 3);
      }
      // Royal navy-slate shingle roof with gold pediment trim!
      px(ctx, 4, 12, '#151b2b', 152, 41);
      px(ctx, 6, 14, '#243454', 148, 37);
      for (let ry = 16; ry < 49; ry += 5) {
        for (let rx = 8; rx < 150; rx += 8) {
          const shift = (ry / 5) % 2 === 0 ? 0 : 4;
          const sx = rx + shift;
          if (sx + 6 >= 152) continue;
          px(ctx, sx, ry, '#2f4570', 6, 4);
          px(ctx, sx, ry, '#456199', 6, 1);
          px(ctx, sx, ry + 4, '#18233b', 6, 1);
        }
      }
      // Golden roof ridge & classical triangular pediment over the doorway
      px(ctx, 6, 13, '#f5c542', 148, 3);
      px(ctx, 6, 13, '#fef08a', 148, 1);
      px(ctx, 50, 44, '#1b1d26', 60, 10);
      px(ctx, 52, 45, '#d4af37', 56, 8);
      px(ctx, 56, 46, '#23304f', 48, 6);
      // Gleaming gold coin vault emblem centered on pediment
      px(ctx, 74, 46, '#fde047', 12, 6);
      px(ctx, 76, 47, '#fef9c3', 8, 4);
      px(ctx, 79, 48, '#b45309', 2, 2);
      // Grand arched brass-bound double vault doors at center (x=66..94)
      px(ctx, 65, 55, '#2b1b0f', 30, 28);
      px(ctx, 67, 57, '#70441f', 26, 26);
      px(ctx, 69, 59, '#8c5527', 10, 23);
      px(ctx, 81, 59, '#8c5527', 10, 23);
      px(ctx, 79, 57, '#2b1b0f', 2, 26);
      // Golden door knockers & marble entry steps
      px(ctx, 75, 69, '#fde047', 3, 3);
      px(ctx, 82, 69, '#fde047', 3, 3);
      px(ctx, 60, 82, '#9e978b', 40, 3);
      px(ctx, 62, 82, '#d6d1c4', 36, 1);
    })
  );

  // 6. Mira's Royal Boutique (96x84): Plush royal plum shingles + gilded vanity mirror crest!
  map.set(
    'cottage_salon',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      // Plum-violet royal shingle roof
      px(ctx, 5, 13, '#1f1029', 86, 43);
      px(ctx, 7, 15, '#5b2178', 82, 39);
      for (let ry = 17; ry < 51; ry += 5) {
        for (let rx = 9; rx < 85; rx += 8) {
          const shift = (ry / 5) % 2 === 0 ? 0 : 4;
          const sx = rx + shift;
          if (sx + 6 >= 87) continue;
          px(ctx, sx, ry, '#7e30a3', 6, 4);
          px(ctx, sx, ry, '#a855f7', 6, 1);
          px(ctx, sx, ry + 4, '#3b154f', 6, 1);
        }
      }
      px(ctx, 7, 14, '#f5c542', 82, 2);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'mirror');
    })
  );

  // 7. Archmage Selene's Magical Tower (96x116, 3x2 footprint): Starry sapphire spire, glowing rune windows & crescent finial!
  map.set(
    'tower_wizard',
    makeCanvas(96, 116, (ctx) => {
      // Soft ground contact shadow
      px(ctx, 12, 110, 'rgba(0,0,0,0.32)', 72, 6);
      // Cylindrical carved moonstone-indigo tower shaft (x=20..76, y=52..111)
      px(ctx, 18, 50, '#161529', 60, 62);
      px(ctx, 20, 52, '#4a4e73', 56, 58);
      // Curved left highlight & right deep stone shadow for cylindrical roundness
      px(ctx, 20, 52, '#6c72a3', 14, 58);
      px(ctx, 22, 52, '#8b93c9', 5, 57);
      px(ctx, 60, 52, '#313452', 16, 58);
      px(ctx, 68, 52, '#22243b', 8, 58);
      // Ashlar stone courses
      for (let ry = 55; ry < 109; ry += 6) {
        const shift = ((ry - 55) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 20, ry + 5, '#292b45', 56, 1);
        for (let rx = 24 + shift; rx < 72; rx += 12) {
          px(ctx, rx, ry, '#292b45', 1, 5);
        }
      }
      // Heavy bevelled foundation plinth & carved golden runic belt midway up
      px(ctx, 16, 106, '#23253b', 64, 6);
      px(ctx, 18, 107, '#5a6085', 60, 3);
      px(ctx, 18, 79, '#1c1b33', 60, 5);
      px(ctx, 20, 80, '#d4af37', 56, 3);
      px(ctx, 22, 81, '#60a5fa', 4, 1);
      px(ctx, 34, 81, '#c084fc', 4, 1);
      px(ctx, 46, 81, '#fef08a', 4, 1);
      px(ctx, 58, 81, '#c084fc', 4, 1);
      px(ctx, 70, 81, '#60a5fa', 4, 1);

      // Glowing arched sapphire-violet arcane window on upper story
      px(ctx, 41, 58, '#19172e', 14, 18);
      px(ctx, 43, 56, '#19172e', 10, 20);
      px(ctx, 43, 59, '#38bdf8', 10, 15);
      px(ctx, 45, 58, '#a855f7', 6, 14);
      px(ctx, 46, 61, '#e0f2fe', 4, 9);
      px(ctx, 47, 59, '#19172e', 2, 15);
      px(ctx, 43, 66, '#19172e', 10, 2);
      // Flanking glowing mini-runic slit windows
      px(ctx, 27, 63, '#19172e', 6, 11);
      px(ctx, 28, 64, '#7dd3fc', 4, 9);
      px(ctx, 29, 65, '#e0f2fe', 2, 6);
      px(ctx, 63, 63, '#19172e', 6, 11);
      px(ctx, 64, 64, '#c084fc', 4, 9);
      px(ctx, 65, 65, '#f3e8ff', 2, 6);

      // Stone corbel gallery collar supporting the tall wizard spire
      px(ctx, 14, 47, '#161529', 68, 7);
      px(ctx, 16, 48, '#737aa8', 64, 3);
      px(ctx, 16, 51, '#3d4163', 64, 2);

      // Iconic tall pointed starry midnight-blue wizard spire roof (y=10..48)
      for (let row = 0; row < 39; row++) {
        const t = row / 38;
        const halfW = Math.round(3 + t * 38);
        const y = 10 + row;
        const left = 48 - halfW;
        const width = halfW * 2;
        px(ctx, left - 2, y, '#101326', width + 4, 1);
        px(ctx, left, y, '#1d336e', width, 1);
        // Illuminated left slope & shadowed right slope
        const hiW = Math.max(1, Math.round(width * 0.36));
        const shW = Math.max(1, Math.round(width * 0.28));
        px(ctx, left, y, '#2e52a8', hiW, 1);
        px(ctx, left + 1, y, '#4776db', Math.max(1, Math.round(hiW * 0.4)), 1);
        px(ctx, left + width - shW, y, '#14224a', shW, 1);
      }
      // Golden gilded roof rim & twinkling embroidered golden stars on spire
      px(ctx, 8, 46, '#d97706', 80, 3);
      px(ctx, 9, 46, '#fde047', 78, 1);
      for (const [sx, sy] of [
        [44, 22],
        [53, 27],
        [36, 33],
        [49, 36],
        [60, 39],
        [28, 41]
      ]) {
        px(ctx, sx, sy, '#fde047', 2, 2);
        px(ctx, sx - 1, sy, '#fef08a', 4, 1);
        px(ctx, sx, sy - 1, '#fef08a', 1, 4);
      }
      // Gleaming golden crescent & floating arcane orb spire finial (y=1..11)
      px(ctx, 47, 5, '#d97706', 2, 6);
      fillPixelEllipse(ctx, 48, 4, 4, 4, '#2563eb');
      fillPixelEllipse(ctx, 48, 4, 3, 3, '#7dd3fc');
      px(ctx, 47, 3, '#ffffff', 2, 2);

      // Ornate arched azure-oak entrance doorway + arcane star plaque
      drawArchedDoorAndPlaque(ctx, 39, 89, 'window');
      px(ctx, 41, 81, '#1d1c36', 14, 10);
      px(ctx, 42, 82, '#312e81', 12, 8);
      px(ctx, 47, 83, '#fde047', 2, 6);
      px(ctx, 45, 85, '#fde047', 6, 2);
      px(ctx, 47, 85, '#ffffff', 2, 2);
    })
  );

  // 8. Sir Gareth's Tiny Fortress (128x96, 4x2 footprint): Stone keep, twin crenellated turrets, crimson banners & portcullis!
  map.set(
    'fortress_knight',
    makeCanvas(128, 96, (ctx) => {
      // Heavy contact shadow
      px(ctx, 5, 90, 'rgba(0,0,0,0.34)', 118, 6);

      // Central stone fortress keep body (x=28..100, y=38..91)
      px(ctx, 26, 36, '#1a1d24', 76, 56);
      px(ctx, 28, 38, '#6e7682', 72, 52);
      px(ctx, 28, 38, '#8a93a1', 72, 5);
      px(ctx, 28, 86, '#4c525c', 72, 4);
      // Ashlar granite blockwork across keep wall
      for (let ry = 43; ry < 87; ry += 6) {
        const shift = ((ry - 43) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 28, ry + 5, '#3b404a', 72, 1);
        for (let rx = 32 + shift; rx < 96; rx += 12) {
          px(ctx, rx, ry, '#3b404a', 1, 5);
        }
      }
      // Central wall crenellations / stone merlons (y=30..38)
      for (let mx = 30; mx <= 88; mx += 14) {
        px(ctx, mx - 1, 29, '#1a1d24', 10, 10);
        px(ctx, mx, 30, '#8f98a6', 8, 8);
        px(ctx, mx, 30, '#b5bec9', 8, 2);
      }

      // Twin flanking square stone watch-turrets (left x=6..32, right x=96..122, y=18..91)
      for (const tx of [6, 96]) {
        px(ctx, tx, 18, '#181b21', 26, 74);
        px(ctx, tx + 2, 20, '#78808c', 22, 70);
        px(ctx, tx + 2, 20, '#9ba4b2', 7, 69);
        px(ctx, tx + 18, 20, '#505661', 6, 69);
        for (let ry = 26; ry < 88; ry += 6) {
          px(ctx, tx + 2, ry + 5, '#3b404a', 22, 1);
          const ox = ((ry - 26) / 6) % 2 === 0 ? 9 : 15;
          px(ctx, tx + ox, ry, '#3b404a', 1, 5);
        }
        // Turret crenellated merlons crowning the top (y=11..20)
        for (const mOff of [0, 9, 18]) {
          px(ctx, tx + mOff - 1, 11, '#181b21', 9, 10);
          px(ctx, tx + mOff, 12, '#9ba4b2', 7, 8);
          px(ctx, tx + mOff, 12, '#c5cdd8', 7, 2);
        }
        // Turret stone ledge collar
        px(ctx, tx - 1, 20, '#181b21', 28, 4);
        px(ctx, tx, 21, '#adb6c4', 26, 2);
        // Dark narrow vertical arrow slits
        px(ctx, tx + 11, 33, '#17191f', 4, 13);
        px(ctx, tx + 10, 38, '#17191f', 6, 3);
        px(ctx, tx + 11, 58, '#17191f', 4, 12);
        // Proud crimson & gold Valenhold turret flagpole pennants
        px(ctx, tx + 12, 2, '#cbd5e1', 2, 10);
        px(ctx, tx + 14, 3, '#b91c1c', 10, 5);
        px(ctx, tx + 14, 4, '#ef4444', 8, 2);
        px(ctx, tx + 16, 5, '#fde047', 4, 1);
      }

      // Twin royal crimson-and-gold tapestries hanging beside the gatehouse
      for (const bx of [36, 82]) {
        px(ctx, bx - 1, 43, '#1c1311', 12, 26);
        px(ctx, bx, 44, '#991b1b', 10, 22);
        px(ctx, bx + 1, 45, '#dc2626', 8, 19);
        px(ctx, bx + 2, 46, '#f59e0b', 6, 2);
        px(ctx, bx + 4, 49, '#fde047', 2, 10);
        px(ctx, bx + 2, 52, '#fde047', 6, 2);
        px(ctx, bx + 2, 65, '#991b1b', 6, 3);
        px(ctx, bx + 4, 68, '#991b1b', 2, 2);
      }

      // Heavy iron-bound arched Fortress Portcullis Gate centered at x=52..76 (center 64px!)
      px(ctx, 49, 60, '#181a20', 30, 32);
      px(ctx, 51, 57, '#181a20', 26, 35);
      // Carved stone voussoir arch surround
      px(ctx, 51, 61, '#949dab', 26, 30);
      px(ctx, 53, 59, '#949dab', 22, 32);
      // Deep inviting fortress gate interior
      px(ctx, 54, 64, '#1b1410', 20, 27);
      px(ctx, 56, 62, '#1b1410', 16, 29);
      px(ctx, 56, 66, '#362215', 16, 25);
      // Raised forged-iron portcullis grille across upper archway
      for (let gx = 56; gx <= 70; gx += 4) {
        px(ctx, gx, 62, '#475569', 2, 12);
        px(ctx, gx, 62, '#94a3b8', 1, 11);
      }
      px(ctx, 55, 67, '#64748b', 18, 2);
      px(ctx, 55, 72, '#475569', 18, 2);
      // Warm torchlight threshold step
      px(ctx, 48, 89, '#858e9c', 32, 3);
      px(ctx, 50, 89, '#b5bec9', 28, 1);

      // Golden-rimmed Knight's Heater Shield & Sword Crest above the gate
      px(ctx, 57, 42, '#181a20', 14, 15);
      px(ctx, 58, 43, '#f59e0b', 12, 11);
      px(ctx, 60, 54, '#f59e0b', 8, 2);
      px(ctx, 59, 44, '#1e3a8a', 10, 9);
      px(ctx, 61, 53, '#1e3a8a', 6, 2);
      px(ctx, 63, 44, '#f8fafc', 2, 10);
      px(ctx, 60, 47, '#fde047', 8, 2);
    })
  );

  // 9. Huntmaster Cael's Archery Tower (96x112, 3x2 footprint): Stone & timber ranger watchtower, battlements, emerald roof & bow crest!
  map.set(
    'tower_archery',
    makeCanvas(96, 112, (ctx) => {
      // Ground contact shadow
      px(ctx, 10, 106, 'rgba(0,0,0,0.32)', 76, 6);

      // Sturdy stone-and-timber lower watchtower base (x=18..78, y=68..107)
      px(ctx, 16, 66, '#1f1914', 64, 42);
      px(ctx, 18, 68, '#7a746b', 60, 38);
      px(ctx, 18, 68, '#968f84', 18, 37);
      px(ctx, 60, 68, '#59544d', 18, 37);
      for (let ry = 72; ry < 105; ry += 6) {
        const shift = ((ry - 72) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 18, ry + 5, '#423e38', 60, 1);
        for (let rx = 24 + shift; rx < 74; rx += 12) {
          px(ctx, rx, ry, '#423e38', 1, 5);
        }
      }
      // Heavy oak vertical corner posts bracing the stone base
      px(ctx, 18, 68, '#3b2110', 6, 38);
      px(ctx, 19, 68, '#6e4223', 4, 37);
      px(ctx, 72, 68, '#3b2110', 6, 38);
      px(ctx, 73, 68, '#6e4223', 4, 37);
      // Lower flanking arrow slits
      px(ctx, 29, 80, '#1c1510', 4, 12);
      px(ctx, 63, 80, '#1c1510', 4, 12);

      // Flared overhanging timber Archer's Watch Gallery (x=10..86, y=38..69)
      // Diagonal wooden corbel struts underneath the overhang
      for (let i = 0; i < 6; i++) {
        px(ctx, 13 + i, 67 + i, '#4a2b15', 3, 2);
        px(ctx, 80 - i, 67 + i, '#4a2b15', 3, 2);
      }
      px(ctx, 10, 38, '#21130a', 76, 31);
      px(ctx, 12, 40, '#85532c', 72, 27);
      px(ctx, 12, 40, '#a66b3c', 22, 26);
      px(ctx, 62, 40, '#633c1e', 22, 26);
      // Horizontal timber planking & cross-beams
      for (let py = 46; py < 66; py += 5) {
        px(ctx, 12, py, '#4a2b15', 72, 1);
      }
      px(ctx, 10, 56, '#2b180c', 76, 4);
      px(ctx, 12, 57, '#6e4223', 72, 2);
      // Three shadowed archery watch embrasures / firing windows along the gallery
      for (const wx of [19, 41, 63]) {
        px(ctx, wx, 43, '#17100b', 14, 12);
        px(ctx, wx + 1, 44, '#291c14', 12, 10);
        // Tiny notched wooden shutter sill
        px(ctx, wx - 1, 54, '#a66b3c', 16, 2);
      }
      // Emerald-and-gold Ranger Banners draped from the watch gallery
      for (const bx of [21, 65]) {
        px(ctx, bx, 59, '#132a1b', 10, 18);
        px(ctx, bx + 1, 60, '#15803d', 8, 15);
        px(ctx, bx + 2, 61, '#22c55e', 6, 12);
        px(ctx, bx + 4, 63, '#fde047', 2, 8);
        px(ctx, bx + 3, 64, '#fde047', 4, 2);
      }

      // Steep emerald-shingled watchtower hipped roof (y=12..41)
      for (let row = 0; row < 29; row++) {
        const t = row / 28;
        const halfW = Math.round(6 + t * 38);
        const y = 12 + row;
        const left = 48 - halfW;
        const width = halfW * 2;
        px(ctx, left - 2, y, '#0e2116', width + 4, 1);
        px(ctx, left, y, '#166534', width, 1);
        const hiW = Math.max(1, Math.round(width * 0.35));
        const shW = Math.max(1, Math.round(width * 0.25));
        px(ctx, left, y, '#228c4a', hiW, 1);
        px(ctx, left + width - shW, y, '#104726', shW, 1);
        if (row % 5 === 4) {
          px(ctx, left + 1, y, '#0d361d', width - 2, 1);
        }
      }
      // Wooden roof ridge beam & fluttering emerald-gold wind pennant at peak
      px(ctx, 41, 11, '#4a2b15', 14, 3);
      px(ctx, 47, 2, '#b08968', 2, 10);
      px(ctx, 49, 3, '#16a34a', 12, 5);
      px(ctx, 49, 4, '#4ade80', 10, 2);
      px(ctx, 52, 5, '#fde047', 5, 1);

      // Sturdy oak arched entrance door + wooden Bow & Arrow plaque above
      drawArchedDoorAndPlaque(ctx, 39, 85, 'window');
      px(ctx, 41, 76, '#26150b', 14, 10);
      px(ctx, 42, 77, '#c7b08e', 12, 8);
      // Crisp pixel recurve bow + golden arrow emblem on plaque
      px(ctx, 44, 78, '#6b3e1f', 2, 6);
      px(ctx, 46, 78, '#6b3e1f', 1, 1);
      px(ctx, 46, 83, '#6b3e1f', 1, 1);
      px(ctx, 46, 79, '#f5f0e1', 1, 4);
      px(ctx, 45, 81, '#d97706', 7, 1);
      px(ctx, 51, 80, '#e2e8f0', 2, 3);
    })
  );

  // 10. Valenhold Pet Sanctuary (96x84, 3x2 footprint): Forest-emerald shingled lodge, cozy timber facade & golden paw crest!
  map.set(
    'cottage_pet_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.28)', 80, 5);
      drawTimberWallFacade(ctx, 10, 52, 76, 28);
      // Warm woodland-emerald shingle roof with cedar ridge
      px(ctx, 5, 13, '#0e2416', 86, 43);
      px(ctx, 7, 15, '#166534', 82, 39);
      for (let ry = 17; ry < 51; ry += 5) {
        for (let rx = 9; rx < 85; rx += 8) {
          const shift = (ry / 5) % 2 === 0 ? 0 : 4;
          const sx = rx + shift;
          if (sx + 6 >= 87) continue;
          px(ctx, sx, ry, '#15803d', 6, 4);
          px(ctx, sx, ry, '#4ade80', 6, 1);
          px(ctx, sx, ry + 4, '#0f3d21', 6, 1);
        }
      }
      // Carved golden-cedar ridge & hanging lantern dormer
      px(ctx, 7, 14, '#d97706', 82, 2);
      px(ctx, 8, 14, '#fde047', 80, 1);
      // Warm glowing side cottage windows with emerald flowerboxes
      for (const wx of [18, 66]) {
        px(ctx, wx, 58, '#2b180d', 12, 11);
        px(ctx, wx + 1, 59, '#fbbf24', 10, 9);
        px(ctx, wx + 2, 60, '#fef08a', 4, 4);
        px(ctx, wx + 5, 59, '#2b180d', 2, 9);
        px(ctx, wx + 1, 63, '#2b180d', 10, 2);
        px(ctx, wx - 1, 69, '#166534', 14, 3);
        px(ctx, wx + 1, 68, '#facc15', 2, 2);
        px(ctx, wx + 6, 68, '#f472b6', 2, 2);
        px(ctx, wx + 10, 68, '#4ade80', 2, 2);
      }
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      // Crisp golden paw print sanctuary crest plaque above the arched door
      px(ctx, 41, 47, '#1b140d', 14, 11);
      px(ctx, 42, 48, '#14532d', 12, 9);
      px(ctx, 43, 50, '#fde047', 2, 2);
      px(ctx, 46, 49, '#fef08a', 2, 2);
      px(ctx, 49, 49, '#fef08a', 2, 2);
      px(ctx, 51, 50, '#fde047', 2, 2);
      px(ctx, 45, 52, '#f59e0b', 6, 4);
      px(ctx, 46, 52, '#fde047', 4, 2);
    })
  );

  // 11. Valenhold Grand Library (96x84, 3x2 footprint): Royal sapphire-indigo roof, scholarly stone columns & illuminated tome crest!
  map.set(
    'cottage_library',
    makeCanvas(96, 84, (ctx) => {
      px(ctx, 8, 79, 'rgba(0,0,0,0.30)', 80, 5);
      // Dressed scholar limestone facade with twin fluted stone pilasters
      px(ctx, 10, 52, '#1a2033', 76, 28);
      px(ctx, 12, 53, '#c8c5ba', 72, 26);
      px(ctx, 12, 53, '#9c988c', 72, 3);
      px(ctx, 12, 76, '#878377', 72, 3);
      for (const cx of [14, 31, 59, 76]) {
        px(ctx, cx, 52, '#1f2538', 6, 27);
        px(ctx, cx + 1, 53, '#e3e0d5', 4, 25);
        px(ctx, cx + 1, 53, '#f5f2e8', 2, 24);
        px(ctx, cx, 52, '#d9a441', 6, 2);
      }
      // Tall arched candlelit library windows between pilasters
      for (const wx of [22, 67]) {
        px(ctx, wx, 57, '#1a2033', 7, 14);
        px(ctx, wx + 1, 58, '#38bdf8', 5, 12);
        px(ctx, wx + 2, 59, '#fef08a', 3, 9);
        px(ctx, wx + 1, 64, '#1a2033', 5, 1);
      }
      // Royal sapphire-indigo pitched shingle roof with gilded archive ridge
      px(ctx, 5, 13, '#0f172a', 86, 42);
      px(ctx, 7, 15, '#1e3a8a', 82, 38);
      for (let ry = 17; ry < 50; ry += 5) {
        for (let rx = 9; rx < 85; rx += 8) {
          const shift = (ry / 5) % 2 === 0 ? 0 : 4;
          const sx = rx + shift;
          if (sx + 6 >= 87) continue;
          px(ctx, sx, ry, '#2546a8', 6, 4);
          px(ctx, sx, ry, '#60a5fa', 6, 1);
          px(ctx, sx, ry + 4, '#142559', 6, 1);
        }
      }
      // Gilded cresting & triangular classical scholarly pediment
      px(ctx, 7, 14, '#f5c542', 82, 2);
      px(ctx, 8, 14, '#fef08a', 80, 1);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      // Illuminated golden Open Tome crest plaque centered above the archway
      px(ctx, 40, 46, '#141b30', 16, 12);
      px(ctx, 41, 47, '#d4af37', 14, 10);
      px(ctx, 42, 48, '#1e3a8a', 12, 8);
      px(ctx, 43, 49, '#fef9c3', 4, 6);
      px(ctx, 49, 49, '#fef9c3', 4, 6);
      px(ctx, 47, 49, '#f59e0b', 2, 6);
      px(ctx, 44, 51, '#dc2626', 2, 1);
      px(ctx, 50, 51, '#2563eb', 2, 1);
    })
  );

  return map;
}

function buildBrazierFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  for (let f = 0; f < 2; f++) {
    const c = makeCanvas(32, 32, (ctx) => {
      // Carved stone pedestal base
      px(ctx, 11, 25, '#59524c', 10, 5);
      px(ctx, 12, 25, '#7a726a', 6, 2);
      px(ctx, 13, 19, '#69615a', 6, 6);
      px(ctx, 14, 19, '#8c837a', 2, 5);
      // Flared iron fire bowl
      px(ctx, 10, 16, '#423c38', 12, 4);
      px(ctx, 11, 17, '#5e5650', 10, 2);
      // Blazing animated pixel flame!
      const tipShift = f === 0 ? 0 : 1;
      px(ctx, 12, 12, '#d9541e', 8, 5);
      px(ctx, 13, 9, '#f28b24', 6, 7);
      px(ctx, 14 + tipShift, 6, '#f28b24', 3, 4);
      px(ctx, 14, 10, '#ffd447', 4, 6);
      px(ctx, 15 + tipShift, 8, '#ffd447', 2, 3);
      px(ctx, 15, 12, '#fff8bd', 2, 3);
    });
    applyPixelOutline(c, '#1f1610');
    frames.push(c);
  }
  return frames;
}

function buildProps(): Map<PropKind, HTMLCanvasElement> {
  const props = new Map<PropKind, HTMLCanvasElement>();

  // Horizontal wooden post-and-rail fence
  props.set(
    'fence_h',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Horizontal cedar rails
        px(ctx, 0, 14, '#8f6943', 32, 4);
        px(ctx, 0, 14, '#b3895d', 32, 1);
        px(ctx, 0, 17, '#614429', 32, 1);
        px(ctx, 0, 21, '#825e3b', 32, 4);
        px(ctx, 0, 21, '#a67d53', 32, 1);
        px(ctx, 0, 24, '#593d23', 32, 1);
        // Left & right chunky fence posts
        for (const bx of [2, 23]) {
          px(ctx, bx, 10, '#87623d', 7, 19);
          px(ctx, bx + 1, 10, '#b58e62', 4, 3);
          px(ctx, bx + 1, 13, '#9e764d', 2, 15);
          px(ctx, bx + 5, 11, '#5e4126', 2, 18);
        }
      }),
      '#24170c'
    )
  );

  // Standalone weathered fence post
  props.set(
    'fence_post',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 12, 11, '#87623d', 8, 19);
        px(ctx, 13, 11, '#b89165', 5, 3);
        px(ctx, 13, 14, '#9e764d', 3, 15);
        px(ctx, 17, 12, '#5e4126', 3, 18);
      }),
      '#24170c'
    )
  );

  // Ancient gnarled tree stump with cut growth rings
  props.set(
    'stump',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Splayed woody roots
        px(ctx, 5, 22, '#693d1e', 22, 6);
        px(ctx, 4, 25, '#542f16', 5, 4);
        px(ctx, 23, 25, '#4a2812', 5, 4);
        px(ctx, 12, 26, '#7d4b26', 8, 4);
        // Cylindrical bark trunk
        px(ctx, 7, 14, '#7d4a25', 18, 13);
        px(ctx, 8, 15, '#9e6234', 6, 11);
        px(ctx, 19, 15, '#593217', 6, 11);
        // Freshly cut golden-brown top surface with concentric tree rings
        fillPixelEllipse(ctx, 16, 14, 9, 5, '#b8824d');
        fillPixelEllipse(ctx, 16, 14, 7, 4, '#cfa06b');
        fillPixelEllipse(ctx, 16, 14, 5, 2, '#9e6a3b');
        fillPixelEllipse(ctx, 16, 14, 3, 1, '#cfa06b');
      }),
      '#21120a'
    )
  );

  // Mossy meadow boulder
  props.set(
    'rock',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        fillPixelEllipse(ctx, 16, 21, 10, 7, '#4d4c49');
        fillPixelEllipse(ctx, 15, 19, 9, 6, '#6e6d68');
        fillPixelEllipse(ctx, 13, 17, 6, 4, '#8f8e88');
        px(ctx, 10, 15, '#b0afa9', 4, 2);
        // Moss cap patch
        px(ctx, 17, 16, '#467d29', 5, 3);
        px(ctx, 18, 16, '#6cb03a', 3, 1);
      }),
      '#1e1c1a'
    )
  );

  // Lush woodland fern
  props.set(
    'fern',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 12, 22, '#244a16', 8, 4);
        // Radiating arched fern fronds
        px(ctx, 7, 18, '#366e22', 6, 4);
        px(ctx, 19, 18, '#366e22', 6, 4);
        px(ctx, 10, 13, '#49912c', 12, 8);
        px(ctx, 13, 10, '#5fb035', 6, 7);
        px(ctx, 8, 17, '#75c742', 3, 2);
        px(ctx, 21, 17, '#75c742', 3, 2);
        px(ctx, 14, 11, '#8ee055', 4, 2);
      }),
      '#162e0e'
    )
  );

  // Vibrant wildflower clusters (red, gold, blue)
  const makeFlowerPatch = (petal: string, hi: string, center: string) =>
    makeCanvas(32, 32, (ctx) => {
      const spots: Array<[number, number]> = [
        [7, 14],
        [17, 11],
        [13, 20],
        [22, 19]
      ];
      for (const [fx, fy] of spots) {
        px(ctx, fx - 1, fy + 2, '#254714', 5, 3);
        px(ctx, fx, fy + 1, '#3b6e20', 3, 3);
        px(ctx, fx - 1, fy, petal, 5, 3);
        px(ctx, fx, fy - 1, petal, 3, 5);
        px(ctx, fx, fy, hi, 2, 1);
        px(ctx, fx + 1, fy + 1, center, 1, 1);
      }
    });

  props.set('flowers_red', makeFlowerPatch('#d9485b', '#ff99a6', '#ffe478'));
  props.set('flowers_gold', makeFlowerPatch('#e89e24', '#ffe875', '#fff8d4'));
  props.set('flowers_blue', makeFlowerPatch('#4f9be8', '#b8e2ff', '#fff4a8'));

  // --- Cozy Enterable Interior Furniture Props ---
  // Massive gilded iron Royal Bank Vault Door
  props.set(
    'vault_door',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 2, '#475569', 26, 28);
        px(ctx, 5, 4, '#64748b', 22, 24);
        px(ctx, 6, 5, '#94a3b8', 20, 2);
        // Gold circular locking wheel
        fillPixelEllipse(ctx, 16, 16, 8, 8, '#b45309');
        fillPixelEllipse(ctx, 16, 16, 6, 6, '#facc15');
        fillPixelEllipse(ctx, 16, 16, 3, 3, '#475569');
        px(ctx, 15, 9, '#fef08a', 2, 14);
        px(ctx, 9, 15, '#fef08a', 14, 2);
        // Heavy corner bolts
        for (const [bx, by] of [
          [7, 7],
          [23, 7],
          [7, 23],
          [23, 23]
        ]) {
          px(ctx, bx, by, '#fde047', 2, 2);
        }
      }),
      '#141218'
    )
  );

  // Polished mahogany bank teller counter with brass bars
  props.set(
    'bank_counter',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 0, 12, '#6b3e1f', 32, 17);
        px(ctx, 0, 11, '#a66838', 32, 4);
        px(ctx, 0, 11, '#cfa06e', 32, 1);
        px(ctx, 2, 16, '#4a2912', 28, 10);
        px(ctx, 3, 17, '#7d4a26', 26, 8);
        // Vertical brass teller grille bars rising above counter
        for (let bx = 4; bx <= 26; bx += 6) {
          px(ctx, bx, 4, '#d97706', 2, 8);
          px(ctx, bx, 4, '#fde047', 1, 7);
        }
        px(ctx, 1, 3, '#f59e0b', 30, 2);
      }),
      '#1f130b'
    )
  );

  // Overflowing Royal Gold Coin Chest
  props.set(
    'coin_chest',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 5, 13, '#78350f', 22, 15);
        px(ctx, 6, 14, '#a16207', 20, 13);
        px(ctx, 5, 13, '#f59e0b', 22, 2);
        px(ctx, 5, 25, '#f59e0b', 22, 2);
        px(ctx, 14, 15, '#fde047', 4, 5);
        // Pile of gleaming gold coins peeking from lid
        px(ctx, 7, 10, '#facc15', 18, 4);
        px(ctx, 9, 8, '#fde047', 14, 3);
        px(ctx, 11, 9, '#fef9c3', 4, 2);
      }),
      '#1f130a'
    )
  );

  // Tall oak library / ledger bookshelf
  props.set(
    'bookshelf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 4, 3, '#6b3f1d', 24, 26);
        px(ctx, 6, 5, '#2b190d', 20, 21);
        const bookCols = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0284c7'];
        for (const shelfY of [6, 13, 20]) {
          for (let bx = 7, i = 0; bx < 24; bx += 3, i++) {
            px(ctx, bx, shelfY, bookCols[(i + shelfY) % bookCols.length], 2, 5);
          }
          px(ctx, 5, shelfY + 5, '#8c5527', 22, 2);
        }
      }),
      '#1b1008'
    )
  );

  // Blacksmith & Guild Hall steel weapon rack
  props.set(
    'weapon_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 5, 8, '#78350f', 3, 20);
        px(ctx, 24, 8, '#78350f', 3, 20);
        px(ctx, 5, 11, '#a16207', 22, 3);
        px(ctx, 5, 22, '#a16207', 22, 3);
        // Three gleaming forged swords upright on rack
        for (const sx of [10, 15, 20]) {
          px(ctx, sx, 4, '#e2e8f0', 2, 16);
          px(ctx, sx, 4, '#ffffff', 1, 14);
          px(ctx, sx - 1, 19, '#f59e0b', 4, 2);
          px(ctx, sx, 21, '#573216', 2, 4);
        }
      }),
      '#1a120c'
    )
  );

  // Stacked merchant supply crates & potion barrels
  props.set(
    'supply_crates',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 4, 14, '#854d0e', 13, 14);
        px(ctx, 5, 15, '#b45309', 11, 12);
        px(ctx, 5, 20, '#78350f', 11, 2);
        px(ctx, 16, 12, '#7c2d12', 12, 16);
        px(ctx, 17, 13, '#9a3412', 10, 14);
        px(ctx, 16, 16, '#94a3b8', 12, 2);
        px(ctx, 16, 23, '#94a3b8', 12, 2);
        // Tiny red potion bottle perched on top
        px(ctx, 8, 9, '#ef4444', 4, 5);
        px(ctx, 9, 8, '#e2e8f0', 2, 1);
      }),
      '#1e120a'
    )
  );

  // Royal Salon ornate gilt vanity mirror
  props.set(
    'vanity_mirror',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 8, 3, '#d97706', 16, 18);
        px(ctx, 10, 5, '#7dd3fc', 12, 14);
        px(ctx, 11, 6, '#e0f2fe', 4, 9);
        px(ctx, 6, 21, '#7e22ce', 20, 7);
        px(ctx, 7, 22, '#a855f7', 18, 2);
        px(ctx, 10, 23, '#fde047', 12, 1);
      }),
      '#1c1026'
    )
  );

  // Apothecary emerald herb & potion shelf
  props.set(
    'herb_shelf',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 4, 4, '#6b3f1d', 24, 25);
        px(ctx, 6, 6, '#26180c', 20, 21);
        for (const sy of [7, 14, 21]) {
          px(ctx, 7, sy, '#22c55e', 4, 4);
          px(ctx, 13, sy, '#ef4444', 4, 4);
          px(ctx, 19, sy, '#38bdf8', 4, 4);
          px(ctx, 8, sy + 1, '#bbf7d0', 1, 2);
          px(ctx, 14, sy + 1, '#fecaca', 1, 2);
          px(ctx, 20, sy + 1, '#e0f2fe', 1, 2);
          px(ctx, 5, sy + 4, '#925a2b', 22, 2);
        }
      }),
      '#1a1109'
    )
  );

  // Adventurers' Hall oak banquet table with mugs & candles
  props.set(
    'banquet_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        px(ctx, 3, 10, '#78350f', 26, 14);
        px(ctx, 4, 11, '#b45309', 24, 11);
        px(ctx, 4, 11, '#d97706', 24, 2);
        px(ctx, 5, 24, '#5c2b0e', 4, 5);
        px(ctx, 23, 24, '#5c2b0e', 4, 5);
        // Ale mugs & glowing candle centerpiece
        px(ctx, 8, 12, '#cbd5e1', 3, 4);
        px(ctx, 20, 13, '#cbd5e1', 3, 4);
        px(ctx, 15, 11, '#fef3c7', 2, 5);
        px(ctx, 15, 9, '#fde047', 2, 2);
      }),
      '#1f1209'
    )
  );

  // --- Class Master Hall Props (Arcane Tower, Knight Fortress, Archery Tower) ---

  // Luminous golden-violet inlaid Arcane Floor Circle (64x64 groundLayer)
  props.set(
    'arcane_circle',
    makeCanvas(64, 64, (ctx) => {
      const cx = 32;
      const cy = 32;
      // Outer subtle violet magic aura
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.stroke();

      // Inner gilded runic circle
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.stroke();

      // Interlaced 8-point arcane star geometry
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.72)';
      ctx.lineWidth = 1.5;
      for (const rot of [0, Math.PI / 4]) {
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const a = rot + (i * Math.PI) / 2;
          const x = cx + Math.cos(a) * 22;
          const y = cy + Math.sin(a) * 22;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      // Glowing cardinal rune nodes & central star
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rx = Math.round(cx + Math.cos(a) * 26);
        const ry = Math.round(cy + Math.sin(a) * 26);
        px(ctx, rx - 1, ry - 1, i % 2 === 0 ? '#fde047' : '#7dd3fc', 3, 3);
      }
      fillPixelEllipse(ctx, cx, cy, 5, 5, 'rgba(168, 85, 247, 0.55)');
      px(ctx, cx - 1, cy - 3, '#fef08a', 2, 6);
      px(ctx, cx - 3, cy - 1, '#fef08a', 6, 2);
    })
  );

  // Floating Sapphire-Amethyst Arcane Crystal Obelisk on a carved plinth
  props.set(
    'arcane_crystal',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Carved indigo stone pedestal
        px(ctx, 10, 24, '#475569', 12, 5);
        px(ctx, 11, 24, '#94a3b8', 8, 2);
        px(ctx, 12, 20, '#334155', 8, 5);
        px(ctx, 11, 20, '#d97706', 10, 2);
        // Hovering faceted arcane crystal
        px(ctx, 14, 4, '#7dd3fc', 4, 3);
        px(ctx, 12, 7, '#38bdf8', 8, 6);
        px(ctx, 13, 7, '#e0f2fe', 3, 5);
        px(ctx, 12, 13, '#8b5cf6', 8, 4);
        px(ctx, 14, 17, '#6d28d9', 4, 2);
        // Tiny orbiting spark pixel
        px(ctx, 8, 9, '#fef08a', 2, 2);
        px(ctx, 22, 11, '#bae6fd', 2, 2);
      }),
      '#151326'
    )
  );

  // Enchanted Open Spellbook Lectern
  props.set(
    'spell_pedestal',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Ornate oak & gold lectern base
        px(ctx, 10, 25, '#5c3419', 12, 4);
        px(ctx, 13, 15, '#784421', 6, 11);
        px(ctx, 14, 16, '#d97706', 4, 2);
        px(ctx, 8, 12, '#6b3b1c', 16, 4);
        // Open glowing parchment spellbook pages
        px(ctx, 7, 7, '#4c1d95', 18, 6);
        px(ctx, 8, 8, '#fef9c3', 7, 4);
        px(ctx, 17, 8, '#fef9c3', 7, 4);
        px(ctx, 15, 8, '#9333ea', 2, 5);
        // Arcane text glints
        px(ctx, 9, 9, '#38bdf8', 5, 1);
        px(ctx, 18, 9, '#a855f7', 5, 1);
        px(ctx, 9, 11, '#6366f1', 4, 1);
        px(ctx, 18, 11, '#38bdf8', 4, 1);
      }),
      '#1a1126'
    )
  );

  // Polished Knight Plate Armor Display Stand
  props.set(
    'knight_armor_stand',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Wooden stand base & pole
        px(ctx, 9, 26, '#6b3e1f', 14, 3);
        px(ctx, 15, 19, '#784421', 2, 8);
        // Crimson plumed knight helm
        px(ctx, 13, 3, '#dc2626', 6, 3);
        px(ctx, 12, 6, '#cbd5e1', 8, 6);
        px(ctx, 13, 6, '#f8fafc', 3, 4);
        px(ctx, 13, 9, '#1e293b', 6, 2);
        // Steel pauldrons & royal-crested breastplate
        px(ctx, 7, 12, '#94a3b8', 5, 6);
        px(ctx, 20, 12, '#94a3b8', 5, 6);
        px(ctx, 11, 12, '#cbd5e1', 10, 10);
        px(ctx, 12, 13, '#f8fafc', 4, 7);
        px(ctx, 15, 14, '#f59e0b', 2, 6);
        px(ctx, 13, 16, '#f59e0b', 6, 2);
        // Armored faulds
        px(ctx, 11, 22, '#64748b', 10, 3);
      }),
      '#181b24'
    )
  );

  // Fortress Strategic War Table with parchment battle map & pawns
  props.set(
    'war_table',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Sturdy fortress oak table
        px(ctx, 3, 9, '#5c3114', 26, 15);
        px(ctx, 4, 10, '#854d0e', 24, 12);
        px(ctx, 5, 24, '#45230d', 4, 5);
        px(ctx, 23, 24, '#45230d', 4, 5);
        // Unrolled Valenhold parchment battle map
        px(ctx, 6, 11, '#f5e6c8', 20, 10);
        px(ctx, 7, 12, '#e3cfa6', 18, 8);
        // Drawn river & terrain ink lines + red/blue tactical pawns
        px(ctx, 10, 13, '#38bdf8', 3, 6);
        px(ctx, 13, 16, '#38bdf8', 6, 2);
        px(ctx, 8, 13, '#dc2626', 2, 2);
        px(ctx, 20, 13, '#2563eb', 2, 2);
        px(ctx, 17, 17, '#dc2626', 2, 2);
        px(ctx, 21, 18, '#f59e0b', 2, 2);
      }),
      '#1e140c'
    )
  );

  // Royal Crimson & Gold Fortress Shield Banner Stand
  props.set(
    'shield_banner',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Iron banner crossbar & vertical crimson war standard
        px(ctx, 15, 2, '#94a3b8', 2, 27);
        px(ctx, 7, 4, '#cbd5e1', 18, 2);
        px(ctx, 9, 6, '#991b1b', 14, 19);
        px(ctx, 10, 7, '#dc2626', 12, 16);
        px(ctx, 11, 24, '#991b1b', 10, 2);
        px(ctx, 13, 26, '#991b1b', 6, 2);
        // Golden lion/sword crest & small steel shield boss
        px(ctx, 15, 9, '#fde047', 2, 10);
        px(ctx, 12, 12, '#fde047', 8, 2);
        px(ctx, 10, 7, '#f59e0b', 12, 1);
      }),
      '#1c1212'
    )
  );

  // Classic Medieval Straw Bullseye Archery Target on Wooden Tripod
  props.set(
    'archery_target',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Wooden A-frame easel tripod legs
        px(ctx, 15, 4, '#6b3e1f', 2, 24);
        px(ctx, 8, 22, '#6b3e1f', 3, 7);
        px(ctx, 21, 22, '#6b3e1f', 3, 7);
        px(ctx, 9, 24, '#8c5527', 14, 2);
        // Round straw target bale + concentric white/blue/red/gold bullseye rings!
        fillPixelEllipse(ctx, 16, 15, 10, 10, '#d9a441');
        fillPixelEllipse(ctx, 16, 15, 8, 8, '#f8fafc');
        fillPixelEllipse(ctx, 16, 15, 6, 6, '#2563eb');
        fillPixelEllipse(ctx, 16, 15, 4, 4, '#dc2626');
        fillPixelEllipse(ctx, 16, 15, 2, 2, '#fde047');
        // Two feathered arrows stuck proudly into the bullseye!
        px(ctx, 17, 13, '#78350f', 4, 1);
        px(ctx, 20, 12, '#78350f', 3, 1);
        px(ctx, 22, 11, '#ef4444', 3, 2);
        px(ctx, 16, 16, '#78350f', 5, 1);
        px(ctx, 21, 16, '#22c55e', 3, 2);
      }),
      '#1f150c'
    )
  );

  // Ranger Ashwood Bow & Arrow Quiver Rack
  props.set(
    'bow_rack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Timber ranger stand frame
        px(ctx, 5, 7, '#6b3e1f', 3, 21);
        px(ctx, 24, 7, '#6b3e1f', 3, 21);
        px(ctx, 5, 11, '#8c5527', 22, 2);
        px(ctx, 5, 22, '#8c5527', 22, 3);
        // Two strung ashwood recurve bows
        for (const bx of [10, 16]) {
          px(ctx, bx, 6, '#b45309', 2, 16);
          px(ctx, bx + 2, 7, '#d97706', 1, 2);
          px(ctx, bx + 2, 19, '#d97706', 1, 2);
          px(ctx, bx + 2, 9, '#f1f5f9', 1, 10);
        }
        // Leather quiver bristling with emerald-fletched arrows on right
        px(ctx, 20, 13, '#78350f', 4, 10);
        px(ctx, 20, 8, '#22c55e', 2, 5);
        px(ctx, 22, 9, '#fde047', 2, 4);
      }),
      '#1a120a'
    )
  );

  return props;
}

/**
 * Ground-layer moored Valenhold Caravel / Sailboat hull, wooden boarding gangplank & open walkable plank deck.
 * Anchored in Starfall Isle's East Harbor (x=23.4..27.4, y=8.35..11.35) so heroes walk straight from the pier onto the deck!
 */
function buildBoatHull(): HTMLCanvasElement {
  return makeCanvas(128, 96, (ctx) => {
    // Shimmering white-cyan sea foam & water wake lapping beneath the wooden hull
    fillPixelEllipse(ctx, 68, 56, 52, 34, 'rgba(186, 230, 253, 0.28)');
    fillPixelEllipse(ctx, 68, 54, 46, 28, 'rgba(224, 242, 254, 0.22)');

    // Sturdy dark-outlined oak ship hull silhouette pointing east (left stern x=18, right tapered prow x=116)
    // Outer dark ink hull border
    fillPixelEllipse(ctx, 64, 52, 48, 28, '#1f1209');
    // Tapered eastern bow prow & bowsprit beam extending right
    px(ctx, 96, 44, '#1f1209', 20, 16);
    px(ctx, 110, 47, '#1f1209', 16, 8);
    // Rich dark cedar outer hull sides
    fillPixelEllipse(ctx, 64, 51, 45, 25, '#6b3a19');
    fillPixelEllipse(ctx, 64, 49, 44, 23, '#854a21');
    // Highlighted top oak gunwale rim & golden trim stripe
    fillPixelEllipse(ctx, 64, 48, 42, 21, '#a86532');
    // Inner recessed walkable honey-oak planked ship deck (right where the player walks!)
    fillPixelEllipse(ctx, 62, 48, 37, 17, '#c78c52');
    fillPixelEllipse(ctx, 62, 48, 35, 15, '#d69d62');
    // Horizontal plank seams across the walkable deck
    for (let py = 36; py <= 60; py += 4) {
      px(ctx, 29, py, '#9c6734', 66, 1);
    }
    // Vertical deck plank joints & nail dots
    for (let px0 = 36; px0 <= 86; px0 += 12) {
      px(ctx, px0, 36, '#9c6734', 1, 24);
    }
    // Raised gilded bowsprit timber & golden figurehead star at far right prow
    px(ctx, 102, 48, '#784421', 21, 5);
    px(ctx, 103, 48, '#b3743b', 19, 2);
    px(ctx, 121, 47, '#f59e0b', 4, 6);
    px(ctx, 122, 48, '#fef08a', 2, 3);

    // Warm stern captain's rail & glowing golden harbor lantern at left-rear corner
    px(ctx, 18, 33, '#4a2811', 6, 30);
    px(ctx, 19, 34, '#8c5326', 4, 28);
    px(ctx, 16, 31, '#f59e0b', 5, 6);
    px(ctx, 17, 32, '#fef08a', 3, 4);

    // Broad timber Boarding Gangplank bridging seamlessly from the East Harbor Pier (x=0..28) right onto the deck!
    px(ctx, 0, 38, '#1f1209', 30, 22);
    px(ctx, 1, 40, '#8f592c', 28, 18);
    px(ctx, 1, 40, '#c2834a', 28, 3);
    px(ctx, 1, 55, '#663c1b', 28, 3);
    for (let gx = 4; gx < 28; gx += 5) {
      px(ctx, gx, 41, '#573215', 1, 16);
    }
    // Twin mooring ropes & brass bollards tying gangplank to deck
    px(ctx, 24, 36, '#fde047', 3, 3);
    px(ctx, 24, 59, '#fde047', 3, 3);
    px(ctx, 4, 37, '#d4b483', 20, 2);
    px(ctx, 4, 59, '#d4b483', 20, 2);

    // Coiled golden hemp rope on front starboard deck
    fillPixelEllipse(ctx, 88, 54, 5, 4, '#d9a441');
    fillPixelEllipse(ctx, 88, 54, 3, 2, '#9c6734');
  });
}

/**
 * Foreground mast, billowing cream canvas sail with Valenhold golden crest & fluttering pennant.
 * Y-sorted above the northern gunwale so the player stands clearly visible on deck in front of the mast!
 */
function buildBoatSail(): HTMLCanvasElement {
  return makeCanvas(128, 112, (ctx) => {
    // Tall sturdy central oak mast rising from the northern midship deck (x=64, y=14..102)
    px(ctx, 60, 12, '#1f1209', 8, 92);
    px(ctx, 62, 13, '#784421', 4, 90);
    px(ctx, 62, 13, '#a66533', 2, 88);

    // Rigging shrouds & stays anchoring mast to bow & stern
    ctx.strokeStyle = 'rgba(218, 198, 160, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(64, 18);
    ctx.lineTo(116, 98);
    ctx.moveTo(64, 22);
    ctx.lineTo(24, 96);
    ctx.stroke();

    // Wooden upper & lower yardarms
    px(ctx, 30, 24, '#1f1209', 68, 6);
    px(ctx, 31, 25, '#8c5527', 66, 4);
    px(ctx, 31, 25, '#b8763e', 66, 1);

    // Billowing cream canvas mainsail curving eastward in the ocean breeze!
    for (let row = 0; row < 54; row++) {
      const t = row / 53;
      const curve = Math.sin(t * Math.PI) * 14;
      const y = 29 + row;
      const left = Math.round(34 + curve * 0.45);
      const right = Math.round(96 + curve);
      const w = right - left;
      px(ctx, left - 2, y, '#241a12', w + 4, 1);
      px(ctx, left, y, '#f5ecd4', w, 1);
      // Warm sunlit belly highlight & shaded left edge fold
      px(ctx, left, y, '#d4c39e', Math.max(4, Math.round(w * 0.22)), 1);
      px(ctx, left + Math.round(w * 0.45), y, '#fffbf0', Math.max(6, Math.round(w * 0.3)), 1);
      // Subtle horizontal stitched sail panels
      if (row === 18 || row === 36) {
        px(ctx, left + 1, y, '#c4b189', w - 2, 1);
      }
    }
    // Lower wooden boom holding the foot of the sail
    px(ctx, 33, 82, '#1f1209', 66, 5);
    px(ctx, 34, 83, '#784421', 64, 3);

    // Proud Valenhold Golden Star & Royal Blue Emblem painted on the billowing sail!
    const ex = 72;
    const ey = 54;
    fillPixelEllipse(ctx, ex, ey, 11, 11, '#1e3a8a');
    fillPixelEllipse(ctx, ex, ey, 9, 9, '#2563eb');
    px(ctx, ex - 2, ey - 7, '#fde047', 4, 14);
    px(ctx, ex - 7, ey - 2, '#fde047', 14, 4);
    px(ctx, ex - 4, ey - 4, '#f59e0b', 8, 8);
    px(ctx, ex - 2, ey - 2, '#fef9c3', 4, 4);

    // Crow's nest wooden basket & fluttering crimson-gold Valenhold masthead pennant!
    px(ctx, 56, 19, '#1f1209', 16, 6);
    px(ctx, 57, 20, '#9c6234', 14, 4);
    px(ctx, 64, 5, '#1f1209', 24, 9);
    px(ctx, 65, 6, '#b91c1c', 21, 7);
    px(ctx, 65, 7, '#ef4444', 18, 3);
    px(ctx, 68, 8, '#fde047', 10, 2);
  });
}

export function buildSceneryAtlas(): SceneryAtlas {
  return {
    buildings: buildBuildings(),
    brazierFrames: buildBrazierFrames(),
    props: buildProps(),
    boatHull: buildBoatHull(),
    boatSail: buildBoatSail()
  };
}
