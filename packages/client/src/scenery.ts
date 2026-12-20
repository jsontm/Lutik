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
  | 'bow_rack'
  // Mining Quarry & Blacksmith Foundry Life Props
  | 'ore_minecart'
  | 'mine_rail_h'
  | 'coal_bin'
  | 'quench_trough'
  | 'grindstone'
  | 'ingot_stack'
  | 'mine_timber_arch';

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
    // Spacious Indoor Orin's Grand Smithy & Master Foundry (20x14) — all props sit cleanly outside the 6-tile checkered foundry deck!
    { kind: 'brazier', x: 4.0, y: 2.4 },
    { kind: 'brazier', x: 16.0, y: 2.4 },
    { kind: 'coal_bin', x: 7.4, y: 3.1 },
    { kind: 'coal_bin', x: 16.8, y: 3.1 },
    { kind: 'knight_armor_stand', x: 2.2, y: 3.6 },
    { kind: 'knight_armor_stand', x: 17.8, y: 3.6 },
    { kind: 'ingot_stack', x: 7.4, y: 5.8 },
    { kind: 'ingot_stack', x: 16.8, y: 5.8 },
    { kind: 'weapon_rack', x: 2.2, y: 6.8 },
    { kind: 'weapon_rack', x: 17.8, y: 6.8 },
    { kind: 'ore_minecart', x: 3.2, y: 9.8 },
    { kind: 'supply_crates', x: 16.8, y: 9.8 },
    { kind: 'brazier', x: 7.2, y: 10.6 },
    { kind: 'brazier', x: 12.8, y: 10.6 }
  ],
  ironpeak: [
    // Ground-layer steel minecart haulage rails connecting West Mining Pit -> Central Forge -> East Blast Smelting Yard -> Far-East Veins!
    { kind: 'mine_rail_h', x: 5.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 6.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 7.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 8.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 16.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 17.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 18.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 19.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 27.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 28.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 29.0, y: 12.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 30.0, y: 12.5, groundLayer: true },
    // Loaded ironbound ore minecarts along the quarry haulage line
    { kind: 'ore_minecart', x: 5.4, y: 12.4 },
    { kind: 'ore_minecart', x: 17.2, y: 12.4 },
    { kind: 'ore_minecart', x: 29.2, y: 12.4 },
    // Central Quarry Forge Courtyard (anvil_ironpeak at 10, 10)
    { kind: 'coal_bin', x: 7.8, y: 10.2 },
    { kind: 'ingot_stack', x: 12.8, y: 10.2 },
    { kind: 'weapon_rack', x: 15.6, y: 9.2 },
    { kind: 'brazier', x: 8.4, y: 8.6 },
    { kind: 'brazier', x: 16.0, y: 8.6 },
    // Dedicated East Blast Smelting Yard (smelter_ironpeak at 23, 10)
    { kind: 'coal_bin', x: 20.0, y: 10.2 },
    { kind: 'coal_bin', x: 26.2, y: 10.2 },
    { kind: 'ingot_stack', x: 20.4, y: 12.4 },
    { kind: 'ingot_stack', x: 26.0, y: 12.4 },
    { kind: 'brazier', x: 19.6, y: 8.4 },
    { kind: 'brazier', x: 26.6, y: 8.4 },
    { kind: 'brazier', x: 19.6, y: 13.1 },
    { kind: 'brazier', x: 26.6, y: 13.1 },
    // Timber mine-shaft braces, supply crates & quarry lanterns framing the outer mining alcoves
    { kind: 'mine_timber_arch', x: 3.2, y: 5.4 },
    { kind: 'mine_timber_arch', x: 22.8, y: 3.4 },
    { kind: 'mine_timber_arch', x: 34.4, y: 4.0 },
    { kind: 'supply_crates', x: 3.0, y: 11.4 },
    { kind: 'supply_crates', x: 30.8, y: 6.8 },
    { kind: 'brazier', x: 4.6, y: 5.8 },
    { kind: 'brazier', x: 21.0, y: 4.8 },
    { kind: 'brazier', x: 32.0, y: 7.0 }
  ],
  valenhold_hall: [
    // North Indoor Grand Tavern Kitchen flanking spice shelves & pantry crates (cleanly outside the checkered culinary terrace!)
    { kind: 'herb_shelf', x: 2.2, y: 1.8 },
    { kind: 'supply_crates', x: 3.5, y: 2.4 },
    { kind: 'supply_crates', x: 11.4, y: 2.4 },
    { kind: 'herb_shelf', x: 12.6, y: 1.8 },
    // South Tavern Dining Hall banquet tables & warm flickering braziers
    { kind: 'banquet_table', x: 3.4, y: 7.1 },
    { kind: 'banquet_table', x: 11.6, y: 7.1 },
    { kind: 'brazier', x: 2.4, y: 5.1 },
    { kind: 'brazier', x: 12.6, y: 5.1 },
    { kind: 'brazier', x: 5.0, y: 9.0 },
    { kind: 'brazier', x: 10.0, y: 9.0 }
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

function drawCottageWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  style: 'amber' | 'forge' | 'emerald' | 'salon'
): void {
  const O = '#1c140f';
  const glass =
    style === 'forge'
      ? '#f97316'
      : style === 'emerald'
        ? '#34d399'
        : style === 'salon'
          ? '#f5c2d9'
          : '#f5b942';
  const glow =
    style === 'forge'
      ? '#fef08a'
      : style === 'emerald'
        ? '#bbf7d0'
        : style === 'salon'
          ? '#fff1f7'
          : '#fef3c7';
  const shutter =
    style === 'salon'
      ? '#5e2d70'
      : style === 'emerald'
        ? '#265c3a'
        : style === 'forge'
          ? '#523424'
          : '#6b4122';

  // Flanking carved shutters
  px(ctx, wx - 2, wy + 1, O, 3, 10);
  px(ctx, wx - 1, wy + 2, shutter, 1, 8);
  px(ctx, wx + 11, wy + 1, O, 3, 10);
  px(ctx, wx + 12, wy + 2, shutter, 1, 8);

  // Recessed timber window frame & glowing paned glass
  px(ctx, wx, wy, O, 12, 11);
  px(ctx, wx + 1, wy + 1, '#5e381d', 10, 9);
  px(ctx, wx + 2, wy + 2, glass, 8, 7);
  px(ctx, wx + 2, wy + 2, glow, 3, 3);
  px(ctx, wx + 6, wy + 2, glow, 2, 2);
  // Crisp wooden muntins
  px(ctx, wx + 5, wy + 1, '#3b2110', 2, 9);
  px(ctx, wx + 1, wy + 5, '#3b2110', 10, 1);

  // Carved wooden sill + cozy flowerbox or ember grate
  px(ctx, wx - 1, wy + 10, O, 14, 3);
  px(ctx, wx, wy + 10, '#7d4e29', 12, 2);
  px(ctx, wx, wy + 10, '#a66e41', 10, 1);
  if (style === 'emerald' || style === 'salon' || style === 'amber') {
    px(ctx, wx + 1, wy + 9, '#2e6e3e', 10, 2);
    px(ctx, wx + 2, wy + 8, style === 'salon' ? '#f472b6' : '#facc15', 2, 2);
    px(ctx, wx + 6, wy + 8, style === 'emerald' ? '#a7f3d0' : '#fb7185', 2, 2);
    px(ctx, wx + 9, wy + 8, '#fde047', 1, 1);
  }
}

function drawArchedDoorAndPlaque(
  ctx: CanvasRenderingContext2D,
  doorX: number,
  doorY: number,
  signType: 'window' | 'sword' | 'cross' | 'potion' | 'guild' | 'mirror'
): void {
  const O = '#1c140f';
  // Sculpted stone & oak arched doorframe
  px(ctx, doorX - 2, doorY + 4, O, 22, 19);
  px(ctx, doorX, doorY + 1, O, 18, 22);
  px(ctx, doorX - 1, doorY + 4, '#6e4223', 20, 18);
  px(ctx, doorX + 1, doorY + 2, '#6e4223', 16, 20);
  px(ctx, doorX - 1, doorY + 4, '#965f35', 1, 17);
  px(ctx, doorX + 1, doorY + 2, '#965f35', 10, 1);

  // Recessed arched dark-oak door with wood grain planks & wrought-iron strap hinges
  px(ctx, doorX + 1, doorY + 5, O, 16, 17);
  px(ctx, doorX + 3, doorY + 3, O, 12, 19);
  px(ctx, doorX + 2, doorY + 6, '#472a17', 14, 16);
  px(ctx, doorX + 4, doorY + 4, '#472a17', 10, 18);
  px(ctx, doorX + 3, doorY + 6, '#5c371f', 3, 15);
  px(ctx, doorX + 6, doorY + 5, '#29170c', 1, 16);
  px(ctx, doorX + 11, doorY + 5, '#29170c', 1, 16);
  // Wrought-iron strap hinges & gleaming brass ring handle
  px(ctx, doorX + 2, doorY + 9, '#2b3038', 5, 1);
  px(ctx, doorX + 2, doorY + 16, '#2b3038', 5, 1);
  px(ctx, doorX + 12, doorY + 13, '#d99e2b', 3, 2);
  px(ctx, doorX + 13, doorY + 13, '#fef08a', 1, 1);

  // Cozy warm iron lantern sconce mounted just right of the doorway!
  px(ctx, doorX + 20, doorY + 8, O, 4, 6);
  px(ctx, doorX + 21, doorY + 9, '#f59e0b', 2, 4);
  px(ctx, doorX + 21, doorY + 10, '#fef9c3', 1, 2);

  // Beveled stone doorstep apron
  px(ctx, doorX - 3, doorY + 21, O, 24, 3);
  px(ctx, doorX - 2, doorY + 21, '#787168', 22, 2);
  px(ctx, doorX - 1, doorY + 21, '#a39b90', 18, 1);

  // Framed hanging shop crest plaque / attic window directly above arch
  if (signType === 'window') {
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 7, 6, O);
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 6, 5, '#734524');
    fillPixelEllipse(ctx, doorX + 9, doorY - 5, 4, 4, '#f5b942');
    px(ctx, doorX + 7, doorY - 7, '#fef3c7', 2, 2);
    px(ctx, doorX + 8, doorY - 9, '#4a2b15', 2, 8);
    px(ctx, doorX + 5, doorY - 6, '#4a2b15', 8, 2);
  } else {
    const frameFill = signType === 'mirror' ? '#d49b28' : signType === 'guild' ? '#7c1d18' : '#c7b08e';
    const frameHi = signType === 'mirror' ? '#fde047' : signType === 'guild' ? '#b91c1c' : '#e6d6bc';
    px(ctx, doorX + 3, doorY - 8, O, 12, 10);
    px(ctx, doorX + 4, doorY - 7, frameFill, 10, 8);
    px(ctx, doorX + 4, doorY - 7, frameHi, 10, 1);
    if (signType === 'sword') {
      px(ctx, doorX + 8, doorY - 6, '#f2f7ff', 2, 4);
      px(ctx, doorX + 6, doorY - 3, '#e5b94c', 6, 1);
      px(ctx, doorX + 8, doorY - 2, '#59341b', 2, 2);
    } else if (signType === 'cross') {
      px(ctx, doorX + 8, doorY - 6, '#2f9952', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#2f9952', 6, 2);
      px(ctx, doorX + 8, doorY - 4, '#86efac', 2, 2);
    } else if (signType === 'potion') {
      px(ctx, doorX + 8, doorY - 6, '#87542c', 2, 1);
      px(ctx, doorX + 7, doorY - 5, '#e8f4fa', 4, 1);
      px(ctx, doorX + 6, doorY - 4, '#d9362e', 6, 4);
      px(ctx, doorX + 7, doorY - 3, '#ff7369', 2, 2);
    } else if (signType === 'guild') {
      px(ctx, doorX + 8, doorY - 6, '#fde047', 2, 6);
      px(ctx, doorX + 6, doorY - 4, '#fde047', 6, 2);
      px(ctx, doorX + 7, doorY - 5, '#f59e0b', 4, 4);
      px(ctx, doorX + 8, doorY - 4, '#fffbeb', 2, 2);
    } else if (signType === 'mirror') {
      px(ctx, doorX + 5, doorY - 6, '#4c1d63', 8, 6);
      px(ctx, doorX + 6, doorY - 6, '#fde047', 6, 6);
      px(ctx, doorX + 7, doorY - 5, '#f5d0fe', 4, 4);
      px(ctx, doorX + 7, doorY - 5, '#ffffff', 2, 2);
      px(ctx, doorX + 9, doorY - 3, '#d946ef', 2, 2);
    }
  }
}

function drawTimberWallFacade(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  windowStyle: 'amber' | 'forge' | 'emerald' | 'salon' | 'none' = 'amber'
): void {
  const O = '#1c140f';
  // Warm aged wattle-and-daub cream-parchment plaster
  px(ctx, x0, y0, O, w, h);
  px(ctx, x0 + 1, y0 + 1, '#d6c6a9', w - 2, h - 2);
  // Deep overhanging roof eave shadow + gentle lower ground bounce shade
  px(ctx, x0 + 1, y0 + 1, '#8c7a60', w - 2, 4);
  px(ctx, x0 + 1, y0 + 5, '#b8a68a', w - 2, 2);
  px(ctx, x0 + 1, y0 + h - 7, '#bda98c', w - 2, 3);
  // Crisp 1px handcrafted stucco plaster grain (matches hero's crisp pixel density!)
  for (let i = 0; i < 26; i++) {
    const sx = x0 + 3 + (hash2d(i, x0, 611) % (w - 6));
    const sy = y0 + 6 + (hash2d(i, y0, 653) % (h - 12));
    px(ctx, sx, sy, i % 2 === 0 ? '#c2b093' : '#e6d9c1', 1, 1);
  }
  // Sturdy beveled dark-oak vertical corner & bay beams
  const beamXs = [x0 + 1, x0 + 23, x0 + w - 27, x0 + w - 5];
  for (const bx of beamXs) {
    px(ctx, bx, y0, O, 5, h - 4);
    px(ctx, bx + 1, y0, '#613a1e', 3, h - 5);
    px(ctx, bx + 1, y0, '#85532c', 1, h - 6);
  }
  // Horizontal mid-timber stringer & iron bolt accents
  px(ctx, x0 + 1, y0 + 1, O, w - 2, 2);
  px(ctx, x0 + 2, y0 + 1, '#5e381d', w - 4, 1);

  // Cozy paned cottage windows in left & right bays (or subtle diagonal bracing when none)
  if (windowStyle !== 'none') {
    drawCottageWindow(ctx, x0 + 8, y0 + 7, windowStyle);
    drawCottageWindow(ctx, x0 + w - 20, y0 + 7, windowStyle);
  } else {
    for (let i = 0; i < 12; i++) {
      px(ctx, x0 + 6 + i, y0 + 4 + i, '#4a2b15', 2, 2);
      px(ctx, x0 + w - 8 - i, y0 + 4 + i, '#4a2b15', 2, 2);
    }
  }

  // Hand-laid cobblestone masonry foundation skirting along the bottom edge
  px(ctx, x0, y0 + h - 5, O, w, 5);
  for (let sx = x0 + 1; sx < x0 + w - 2; sx += 6) {
    const bw = Math.min(5, x0 + w - 1 - sx);
    const tone = hash2d(sx, y0, 773) % 3;
    const fill = tone === 0 ? '#6e675f' : tone === 1 ? '#5e5850' : '#7d756c';
    px(ctx, sx, y0 + h - 4, fill, bw, 3);
    px(ctx, sx, y0 + h - 4, '#999086', Math.max(1, bw - 1), 1);
  }
}

function drawSculptedShingleRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  pal: {
    outline?: string;
    base: string;
    shingles: [string, string, string];
    hi: string;
    midHi: string;
    shadow: string;
    eaveShadow: string;
    ridge: string;
    ridgeHi: string;
    trimBeam?: string;
    trimHi?: string;
  }
): void {
  const O = pal.outline ?? '#1c140f';
  const taperMax = Math.min(7, Math.floor(w * 0.08));

  // Tapered hipped roof silhouette with crisp 1px dark rim
  for (let row = 0; row < h; row++) {
    const t = row / Math.max(1, h - 1);
    const inset = Math.round((1 - t) * taperMax);
    const left = x0 + inset;
    const rowW = w - inset * 2;
    px(ctx, left - 1, y0 + row, O, rowW + 2, 1);
    px(ctx, left + 1, y0 + row, pal.base, Math.max(1, rowW - 2), 1);
  }
  // Bottom eave cast lip
  px(ctx, x0 - 1, y0 + h, O, w + 2, 2);
  px(ctx, x0 + 1, y0 + h - 1, pal.eaveShadow, w - 2, 1);

  // Hand-crafted scalloped overlapping shingles with organic multi-tone depth
  for (let row = 4; row < h - 3; row += 4) {
    const sy = y0 + row;
    const t = row / Math.max(1, h - 1);
    const inset = Math.round((1 - t) * taperMax);
    const rowLeft = x0 + inset + 2;
    const rowRight = x0 + w - inset - 2;
    const isBottom = row + 4 >= h - 2;
    const isUpper = row <= Math.floor(h * 0.42);
    const shift = ((row - 4) / 4) % 2 === 0 ? 0 : 3;
    for (let sx = rowLeft + shift; sx < rowRight - 4; sx += 6) {
      const tint = hash2d(sx, sy, 709) % 3;
      const body = isBottom ? pal.shadow : pal.shingles[tint];
      const topHi = isBottom ? pal.shingles[0] : isUpper ? pal.hi : pal.midHi;
      px(ctx, sx, sy, body, 5, 3);
      px(ctx, sx + 1, sy + 3, body, 3, 1);
      px(ctx, sx + 1, sy, topHi, 3, 1);
      px(ctx, sx, sy + 3, pal.eaveShadow, 1, 1);
      px(ctx, sx + 4, sy + 3, pal.eaveShadow, 1, 1);
      px(ctx, sx + 1, sy + 4, pal.eaveShadow, 3, 1);
    }
  }

  // Carved ridge cap beam across top crest + subtle gable end-finials
  const topLeft = x0 + taperMax;
  const topW = w - taperMax * 2;
  px(ctx, topLeft - 2, y0 - 1, O, topW + 4, 5);
  px(ctx, topLeft - 1, y0, pal.ridge, topW + 2, 3);
  px(ctx, topLeft, y0, pal.ridgeHi, topW, 1);
  // Decorative corner ridge nubs
  px(ctx, topLeft - 2, y0 - 2, O, 4, 3);
  px(ctx, topLeft - 1, y0 - 1, pal.ridgeHi, 2, 1);
  px(ctx, topLeft + topW - 2, y0 - 2, O, 4, 3);
  px(ctx, topLeft + topW - 1, y0 - 1, pal.ridgeHi, 2, 1);

  // Diagonal timber bargeboards framing left & right roof slopes
  const bCol = pal.trimBeam ?? '#4f2f17';
  const bHi = pal.trimHi ?? '#7d4e29';
  for (let row = 2; row < h; row++) {
    const t = row / Math.max(1, h - 1);
    const inset = Math.round((1 - t) * taperMax);
    px(ctx, x0 + inset, y0 + row, O, 4, 1);
    px(ctx, x0 + inset + 1, y0 + row, bCol, 2, 1);
    px(ctx, x0 + inset + 1, y0 + row, bHi, 1, 1);
    px(ctx, x0 + w - inset - 4, y0 + row, O, 4, 1);
    px(ctx, x0 + w - inset - 3, y0 + row, bCol, 2, 1);
  }
}

function buildCrimsonShingleRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number
): void {
  drawSculptedShingleRoof(ctx, x0, y0, w, h, {
    base: '#6b1c15',
    shingles: ['#a63224', '#94281d', '#b83c2b'],
    hi: '#e37254',
    midHi: '#cc5339',
    shadow: '#7d2017',
    eaveShadow: '#3d0e0a',
    ridge: '#b83c2b',
    ridgeHi: '#eb7f63'
  });
}

function buildGoldenThatchRoof(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  w: number,
  h: number,
  gabledPeak = false
): void {
  const O = '#1c140f';
  const cx = x0 + Math.floor(w / 2);

  if (gabledPeak) {
    // Classic arched fairytale cottage thatched roof with curved dark timber eave beam!
    for (let x = x0; x < x0 + w; x++) {
      const dist = Math.abs(x - cx) / (w / 2);
      const topOff = Math.round(dist * dist * 14);
      const colY = y0 + topOff;
      const colH = h - topOff;
      px(ctx, x, colY - 2, O, 1, colH + 5);
      for (let y = colY; y < colY + colH; y++) {
        const strand = hash2d(x, Math.floor(y / 3), 809) % 4;
        let col = strand === 0 ? '#dfb84b' : strand === 1 ? '#c7972e' : strand === 2 ? '#edd068' : '#ad7d21';
        if (y > colY + colH - 5) col = '#805315';
        else if (x > cx + 4 && strand === 1) col = '#b38322';
        px(ctx, x, y, col);
      }
      px(ctx, x, colY + colH, '#5c361a', 1, 2);
      if (x % 3 === 0) {
        px(ctx, x, colY + colH - 1, '#9c6a1b', 2, 2);
      }
    }
    px(ctx, cx - 2, y0 - 2, O, 5, h + 3);
    px(ctx, cx - 1, y0 - 1, '#c79948', 3, h + 1);
    px(ctx, cx - 1, y0 - 1, '#e8cb78', 1, h);
  } else {
    // Sculpted tapered golden-wheat thatched cottage roof with scalloped straw eaves
    const taperMax = 6;
    for (let row = 0; row < h; row++) {
      const t = row / Math.max(1, h - 1);
      const inset = Math.round((1 - t) * taperMax);
      const left = x0 + inset;
      const rowW = w - inset * 2;
      px(ctx, left - 1, y0 + row, O, rowW + 2, 1);
      for (let x = left + 1; x < left + rowW - 1; x++) {
        const strand = hash2d(x, Math.floor((y0 + row) / 3), 853) % 4;
        let col = strand === 0 ? '#e0ba4c' : strand === 1 ? '#c99930' : strand === 2 ? '#f0d36e' : '#b08022';
        if (row > h - 6) col = '#825517';
        else if (row < 7 && strand !== 3) col = '#f2da7c';
        else if (row % 8 === 7 && strand % 2 === 0) col = '#9c6c1c';
        px(ctx, x, y0 + row, col);
      }
    }
    px(ctx, x0 - 1, y0 + h, O, w + 2, 2);
    for (let x = x0 + 2; x < x0 + w - 3; x += 4) {
      px(ctx, x, y0 + h - 1, '#9e6c1c', 2, 2);
    }
    // Sturdy dark timber ridge beam
    px(ctx, x0 + taperMax - 2, y0 - 1, O, w - taperMax * 2 + 4, 5);
    px(ctx, x0 + taperMax - 1, y0, '#784a26', w - taperMax * 2 + 2, 3);
    px(ctx, x0 + taperMax, y0, '#a66d3e', w - taperMax * 2, 1);
  }
}

function drawStoneChimney(ctx: CanvasRenderingContext2D, x0: number, y0: number, h: number): void {
  px(ctx, x0, y0, '#1c140f', 16, h);
  for (let row = 0; row < h - 4; row += 5) {
    const sy = y0 + 2 + row;
    const off = (row / 5) % 2 === 0 ? 0 : 4;
    px(ctx, x0 + 1, sy, '#6d6b68', 14, 4);
    px(ctx, x0 + 2, sy, '#999691', 6, 2);
    px(ctx, x0 + 10, sy, '#4f4d4a', 5, 4);
    px(ctx, x0 + 6 + off, sy, '#2b2927', 1, 4);
    px(ctx, x0 + 1, sy + 4, '#292725', 14, 1);
  }
  // Chimney rim, iron strap & dark soot flue
  px(ctx, x0 - 1, y0, '#1c140f', 18, 4);
  px(ctx, x0, y0 + 1, '#a8a49e', 16, 2);
  px(ctx, x0 + 3, y0 + 1, '#241f1c', 10, 1);
  px(ctx, x0, y0 + 12, '#2d2b29', 16, 2);
}

function buildBuildings(): Map<BuildingKind, HTMLCanvasElement> {
  const map = new Map<BuildingKind, HTMLCanvasElement>();

  // 1. Orin's Forge (96x84): Terracotta clay shingles, glowing forge windows, stone chimney & sword crest!
  map.set(
    'cottage_forge',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 49, 80, 42, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 12, 52, 76, 28, 'forge');
      buildCrimsonShingleRoof(ctx, 10, 12, 80, 42);
      drawStoneChimney(ctx, 2, 4, 58);
      drawArchedDoorAndPlaque(ctx, 41, 57, 'sword');
    })
  );

  // 2. Valenhold Guild Hall (96x84): Arched golden thatched gable roof, warm guild windows & crimson-gold crest!
  map.set(
    'cottage_thatch',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 50, 76, 30, 'amber');
      buildGoldenThatchRoof(ctx, 6, 8, 84, 44, true);
      px(ctx, 26, 43, '#1c140f', 44, 10);
      px(ctx, 28, 45, '#d6c6a9', 40, 8);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'guild');
    })
  );

  // 3. Sanctuary Apothecary (96x84): Warm terracotta shingles, emerald stained windows & healing cross crest!
  map.set(
    'cottage_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'emerald');
      buildCrimsonShingleRoof(ctx, 6, 13, 84, 41);
      drawArchedDoorAndPlaque(ctx, 39, 57, 'cross');
    })
  );

  // 4. Bram's Provisioner Shop (96x84): Tapered golden thatched roof, cozy striped market awning & potion sign!
  map.set(
    'cottage_shop',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'amber');
      buildGoldenThatchRoof(ctx, 6, 13, 84, 41, false);
      // Striped crimson-and-cream market awnings above the shop windows
      for (const ax of [16, 64]) {
        px(ctx, ax, 54, '#1c140f', 16, 6);
        for (let sx = 0; sx < 14; sx += 4) {
          px(ctx, ax + 1 + sx, 55, '#b83227', 2, 4);
          if (sx + 2 < 14) px(ctx, ax + 3 + sx, 55, '#f0e6d2', 2, 4);
        }
      }
      drawArchedDoorAndPlaque(ctx, 39, 57, 'potion');
    })
  );

  // 5. Valenhold Royal Bank (160x88, 5x2 footprint): Dressed marble columns, tapered navy-slate roof, golden pediment & studded vault doors!
  map.set(
    'cottage_bank',
    makeCanvas(160, 88, (ctx) => {
      fillPixelEllipse(ctx, 80, 84, 74, 4, 'rgba(20,14,10,0.36)');
      // Carved cream-stone ashlar facade wall
      px(ctx, 10, 50, '#1c140f', 140, 34);
      px(ctx, 12, 52, '#d4cec0', 136, 30);
      px(ctx, 12, 52, '#9e9789', 136, 4);
      px(ctx, 12, 79, '#857e71', 136, 3);
      for (let ry = 58; ry < 79; ry += 5) {
        px(ctx, 12, ry, '#bdb6a8', 136, 1);
      }
      // Four grand fluted marble columns framing the entrance
      for (const cx of [18, 44, 106, 132]) {
        px(ctx, cx, 49, '#1c140f', 10, 34);
        px(ctx, cx + 1, 50, '#e8e3d6', 8, 32);
        px(ctx, cx + 2, 50, '#faf7f0', 3, 30);
        px(ctx, cx + 5, 50, '#c7c0b2', 1, 30);
        px(ctx, cx + 7, 50, '#aba496', 2, 31);
        px(ctx, cx - 1, 49, '#d49b28', 12, 3);
        px(ctx, cx, 49, '#fde047', 8, 1);
        px(ctx, cx - 1, 80, '#787268', 12, 3);
      }
      // Tapered royal navy-slate scalloped shingle roof with antique gold ridge!
      drawSculptedShingleRoof(ctx, 4, 12, 152, 40, {
        base: '#192640',
        shingles: ['#273b63', '#223357', '#2f4775'],
        hi: '#5d7db8',
        midHi: '#425e94',
        shadow: '#1a2742',
        eaveShadow: '#11192b',
        ridge: '#d49b28',
        ridgeHi: '#fef08a',
        trimBeam: '#2b3957',
        trimHi: '#536894'
      });
      // Classical golden pediment over doorway
      px(ctx, 50, 44, '#1c140f', 60, 10);
      px(ctx, 52, 45, '#d49b28', 56, 8);
      px(ctx, 56, 46, '#233252', 48, 6);
      px(ctx, 74, 46, '#fde047', 12, 6);
      px(ctx, 76, 47, '#fef9c3', 8, 4);
      px(ctx, 79, 48, '#b45309', 2, 2);
      // Grand arched brass-bound double vault doors
      px(ctx, 65, 55, '#1c140f', 30, 28);
      px(ctx, 67, 57, '#6b401d', 26, 26);
      px(ctx, 69, 59, '#855126', 10, 23);
      px(ctx, 81, 59, '#855126', 10, 23);
      px(ctx, 79, 57, '#1c140f', 2, 26);
      px(ctx, 75, 69, '#fde047', 3, 3);
      px(ctx, 82, 69, '#fde047', 3, 3);
      px(ctx, 60, 82, '#1c140f', 40, 3);
      px(ctx, 61, 82, '#9e978b', 38, 2);
      px(ctx, 62, 82, '#d6d1c4', 36, 1);
    })
  );

  // 6. Mira's Royal Boutique (96x84): Tapered royal mulberry-plum scalloped shingles, glowing salon bay windows & gilded mirror plaque!
  map.set(
    'cottage_salon',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'salon');
      drawSculptedShingleRoof(ctx, 6, 13, 84, 41, {
        base: '#3b194d',
        shingles: ['#5e2a75', '#522466', '#6e3487'],
        hi: '#a86cc2',
        midHi: '#8a4ea6',
        shadow: '#451d57',
        eaveShadow: '#260e33',
        ridge: '#d49b28',
        ridgeHi: '#fef08a',
        trimBeam: '#4f285c',
        trimHi: '#804794'
      });
      drawArchedDoorAndPlaque(ctx, 39, 57, 'mirror');
    })
  );

  // 7. Archmage Selene's Magical Tower (96x116, 3x2 footprint): Starry sapphire spire, glowing rune windows & crescent finial!
  map.set(
    'tower_wizard',
    makeCanvas(96, 116, (ctx) => {
      fillPixelEllipse(ctx, 48, 111, 36, 5, 'rgba(20,14,10,0.36)');
      // Cylindrical carved moonstone-indigo tower shaft (x=20..76, y=52..111)
      px(ctx, 18, 50, '#1c140f', 60, 62);
      px(ctx, 20, 52, '#4c5175', 56, 58);
      px(ctx, 20, 52, '#6f76a6', 14, 58);
      px(ctx, 22, 52, '#8f97cc', 5, 57);
      px(ctx, 60, 52, '#333754', 16, 58);
      px(ctx, 68, 52, '#24273d', 8, 58);
      for (let ry = 55; ry < 109; ry += 6) {
        const shift = ((ry - 55) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 20, ry + 5, '#292b45', 56, 1);
        for (let rx = 24 + shift; rx < 72; rx += 12) {
          px(ctx, rx, ry, '#292b45', 1, 5);
        }
      }
      px(ctx, 16, 106, '#1c140f', 64, 6);
      px(ctx, 18, 107, '#5e6487', 60, 3);
      px(ctx, 18, 79, '#1c140f', 60, 5);
      px(ctx, 20, 80, '#d4af37', 56, 3);
      px(ctx, 22, 81, '#60a5fa', 4, 1);
      px(ctx, 34, 81, '#c084fc', 4, 1);
      px(ctx, 46, 81, '#fef08a', 4, 1);
      px(ctx, 58, 81, '#c084fc', 4, 1);
      px(ctx, 70, 81, '#60a5fa', 4, 1);

      // Glowing arched sapphire-violet arcane window on upper story
      px(ctx, 41, 58, '#1c140f', 14, 18);
      px(ctx, 43, 56, '#1c140f', 10, 20);
      px(ctx, 43, 59, '#38bdf8', 10, 15);
      px(ctx, 45, 58, '#a855f7', 6, 14);
      px(ctx, 46, 61, '#e0f2fe', 4, 9);
      px(ctx, 47, 59, '#1c140f', 2, 15);
      px(ctx, 43, 66, '#1c140f', 10, 2);
      px(ctx, 27, 63, '#1c140f', 6, 11);
      px(ctx, 28, 64, '#7dd3fc', 4, 9);
      px(ctx, 29, 65, '#e0f2fe', 2, 6);
      px(ctx, 63, 63, '#1c140f', 6, 11);
      px(ctx, 64, 64, '#c084fc', 4, 9);
      px(ctx, 65, 65, '#f3e8ff', 2, 6);

      px(ctx, 14, 47, '#1c140f', 68, 7);
      px(ctx, 16, 48, '#737aa8', 64, 3);
      px(ctx, 16, 51, '#3d4163', 64, 2);

      for (let row = 0; row < 39; row++) {
        const t = row / 38;
        const halfW = Math.round(3 + t * 38);
        const y = 10 + row;
        const left = 48 - halfW;
        const width = halfW * 2;
        px(ctx, left - 2, y, '#1c140f', width + 4, 1);
        px(ctx, left, y, '#21386e', width, 1);
        const hiW = Math.max(1, Math.round(width * 0.36));
        const shW = Math.max(1, Math.round(width * 0.28));
        px(ctx, left, y, '#3458a8', hiW, 1);
        px(ctx, left + 1, y, '#527fd4', Math.max(1, Math.round(hiW * 0.4)), 1);
        px(ctx, left + width - shW, y, '#15254a', shW, 1);
      }
      px(ctx, 8, 46, '#d49b28', 80, 3);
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
      px(ctx, 47, 5, '#d97706', 2, 6);
      fillPixelEllipse(ctx, 48, 4, 4, 4, '#2563eb');
      fillPixelEllipse(ctx, 48, 4, 3, 3, '#7dd3fc');
      px(ctx, 47, 3, '#ffffff', 2, 2);

      drawArchedDoorAndPlaque(ctx, 39, 89, 'window');
      px(ctx, 41, 81, '#1c140f', 14, 10);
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
      fillPixelEllipse(ctx, 64, 91, 58, 5, 'rgba(20,14,10,0.36)');

      px(ctx, 26, 36, '#1c140f', 76, 56);
      px(ctx, 28, 38, '#6e7682', 72, 52);
      px(ctx, 28, 38, '#8a93a1', 72, 5);
      px(ctx, 28, 86, '#4c525c', 72, 4);
      for (let ry = 43; ry < 87; ry += 6) {
        const shift = ((ry - 43) / 6) % 2 === 0 ? 0 : 6;
        px(ctx, 28, ry + 5, '#3b404a', 72, 1);
        for (let rx = 32 + shift; rx < 96; rx += 12) {
          px(ctx, rx, ry, '#3b404a', 1, 5);
        }
      }
      for (let mx = 30; mx <= 88; mx += 14) {
        px(ctx, mx - 1, 29, '#1c140f', 10, 10);
        px(ctx, mx, 30, '#8f98a6', 8, 8);
        px(ctx, mx, 30, '#b5bec9', 8, 2);
      }

      for (const tx of [6, 96]) {
        px(ctx, tx, 18, '#1c140f', 26, 74);
        px(ctx, tx + 2, 20, '#78808c', 22, 70);
        px(ctx, tx + 2, 20, '#9ba4b2', 7, 69);
        px(ctx, tx + 18, 20, '#505661', 6, 69);
        for (let ry = 26; ry < 88; ry += 6) {
          px(ctx, tx + 2, ry + 5, '#3b404a', 22, 1);
          const ox = ((ry - 26) / 6) % 2 === 0 ? 9 : 15;
          px(ctx, tx + ox, ry, '#3b404a', 1, 5);
        }
        for (const mOff of [0, 9, 18]) {
          px(ctx, tx + mOff - 1, 11, '#1c140f', 9, 10);
          px(ctx, tx + mOff, 12, '#9ba4b2', 7, 8);
          px(ctx, tx + mOff, 12, '#c5cdd8', 7, 2);
        }
        px(ctx, tx - 1, 20, '#1c140f', 28, 4);
        px(ctx, tx, 21, '#adb6c4', 26, 2);
        px(ctx, tx + 11, 33, '#1c140f', 4, 13);
        px(ctx, tx + 10, 38, '#1c140f', 6, 3);
        px(ctx, tx + 11, 58, '#1c140f', 4, 12);
        px(ctx, tx + 12, 2, '#cbd5e1', 2, 10);
        px(ctx, tx + 14, 3, '#b91c1c', 10, 5);
        px(ctx, tx + 14, 4, '#ef4444', 8, 2);
        px(ctx, tx + 16, 5, '#fde047', 4, 1);
      }

      for (const bx of [36, 82]) {
        px(ctx, bx - 1, 43, '#1c140f', 12, 26);
        px(ctx, bx, 44, '#991b1b', 10, 22);
        px(ctx, bx + 1, 45, '#c9382e', 8, 19);
        px(ctx, bx + 2, 46, '#f59e0b', 6, 2);
        px(ctx, bx + 4, 49, '#fde047', 2, 10);
        px(ctx, bx + 2, 52, '#fde047', 6, 2);
        px(ctx, bx + 2, 65, '#991b1b', 6, 3);
        px(ctx, bx + 4, 68, '#991b1b', 2, 2);
      }

      px(ctx, 49, 60, '#1c140f', 30, 32);
      px(ctx, 51, 57, '#1c140f', 26, 35);
      px(ctx, 51, 61, '#949dab', 26, 30);
      px(ctx, 53, 59, '#949dab', 22, 32);
      px(ctx, 54, 64, '#1b1410', 20, 27);
      px(ctx, 56, 62, '#1b1410', 16, 29);
      px(ctx, 56, 66, '#362215', 16, 25);
      for (let gx = 56; gx <= 70; gx += 4) {
        px(ctx, gx, 62, '#475569', 2, 12);
        px(ctx, gx, 62, '#94a3b8', 1, 11);
      }
      px(ctx, 55, 67, '#64748b', 18, 2);
      px(ctx, 55, 72, '#475569', 18, 2);
      px(ctx, 48, 89, '#858e9c', 32, 3);
      px(ctx, 50, 89, '#b5bec9', 28, 1);

      px(ctx, 57, 42, '#1c140f', 14, 15);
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
      fillPixelEllipse(ctx, 48, 107, 38, 5, 'rgba(20,14,10,0.34)');

      px(ctx, 16, 66, '#1c140f', 64, 42);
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
      px(ctx, 18, 68, '#3b2110', 6, 38);
      px(ctx, 19, 68, '#6e4223', 4, 37);
      px(ctx, 72, 68, '#3b2110', 6, 38);
      px(ctx, 73, 68, '#6e4223', 4, 37);
      px(ctx, 29, 80, '#1c140f', 4, 12);
      px(ctx, 63, 80, '#1c140f', 4, 12);

      for (let i = 0; i < 6; i++) {
        px(ctx, 13 + i, 67 + i, '#4a2b15', 3, 2);
        px(ctx, 80 - i, 67 + i, '#4a2b15', 3, 2);
      }
      px(ctx, 10, 38, '#1c140f', 76, 31);
      px(ctx, 12, 40, '#85532c', 72, 27);
      px(ctx, 12, 40, '#a66b3c', 22, 26);
      px(ctx, 62, 40, '#633c1e', 22, 26);
      for (let py = 46; py < 66; py += 5) {
        px(ctx, 12, py, '#4a2b15', 72, 1);
      }
      px(ctx, 10, 56, '#2b180c', 76, 4);
      px(ctx, 12, 57, '#6e4223', 72, 2);
      for (const wx of [19, 41, 63]) {
        px(ctx, wx, 43, '#1c140f', 14, 12);
        px(ctx, wx + 1, 44, '#291c14', 12, 10);
        px(ctx, wx - 1, 54, '#a66b3c', 16, 2);
      }
      for (const bx of [21, 65]) {
        px(ctx, bx, 59, '#1c140f', 10, 18);
        px(ctx, bx + 1, 60, '#1b6e3a', 8, 15);
        px(ctx, bx + 2, 61, '#2d8f52', 6, 12);
        px(ctx, bx + 4, 63, '#fde047', 2, 8);
        px(ctx, bx + 3, 64, '#fde047', 4, 2);
      }

      for (let row = 0; row < 29; row++) {
        const t = row / 28;
        const halfW = Math.round(6 + t * 38);
        const y = 12 + row;
        const left = 48 - halfW;
        const width = halfW * 2;
        px(ctx, left - 2, y, '#1c140f', width + 4, 1);
        px(ctx, left, y, '#215c38', width, 1);
        const hiW = Math.max(1, Math.round(width * 0.35));
        const shW = Math.max(1, Math.round(width * 0.25));
        px(ctx, left, y, '#307d4e', hiW, 1);
        px(ctx, left + width - shW, y, '#143d24', shW, 1);
        if (row % 5 === 4) {
          px(ctx, left + 1, y, '#0f301c', width - 2, 1);
        }
      }
      px(ctx, 41, 11, '#4a2b15', 14, 3);
      px(ctx, 47, 2, '#b08968', 2, 10);
      px(ctx, 49, 3, '#1f7a42', 12, 5);
      px(ctx, 49, 4, '#4ade80', 10, 2);
      px(ctx, 52, 5, '#fde047', 5, 1);

      drawArchedDoorAndPlaque(ctx, 39, 85, 'window');
      px(ctx, 41, 76, '#1c140f', 14, 10);
      px(ctx, 42, 77, '#c7b08e', 12, 8);
      px(ctx, 44, 78, '#6b3e1f', 2, 6);
      px(ctx, 46, 78, '#6b3e1f', 1, 1);
      px(ctx, 46, 83, '#6b3e1f', 1, 1);
      px(ctx, 46, 79, '#f5f0e1', 1, 4);
      px(ctx, 45, 81, '#d97706', 7, 1);
      px(ctx, 51, 80, '#e2e8f0', 2, 3);
    })
  );

  // 10. Valenhold Pet Sanctuary (96x84, 3x2 footprint): Sculpted woodland-emerald shingled lodge, glowing flowerbox windows & paw crest!
  map.set(
    'cottage_pet_sanctuary',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      drawTimberWallFacade(ctx, 10, 52, 76, 28, 'emerald');
      drawSculptedShingleRoof(ctx, 6, 13, 84, 41, {
        base: '#174028',
        shingles: ['#24613d', '#1f5435', '#2c7349'],
        hi: '#59ad77',
        midHi: '#3d8f5d',
        shadow: '#19472c',
        eaveShadow: '#0e2b1a',
        ridge: '#b87d28',
        ridgeHi: '#f5d269',
        trimBeam: '#4f2f17',
        trimHi: '#7d4e29'
      });
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      // Crisp golden paw print sanctuary crest plaque above the arched door
      px(ctx, 41, 47, '#1c140f', 14, 11);
      px(ctx, 42, 48, '#174d2c', 12, 9);
      px(ctx, 43, 50, '#fde047', 2, 2);
      px(ctx, 46, 49, '#fef08a', 2, 2);
      px(ctx, 49, 49, '#fef08a', 2, 2);
      px(ctx, 51, 50, '#fde047', 2, 2);
      px(ctx, 45, 52, '#f59e0b', 6, 4);
      px(ctx, 46, 52, '#fde047', 4, 2);
    })
  );

  // 11. Valenhold Grand Library (96x84, 3x2 footprint): Tapered Oxford sapphire-slate shingles, warm dressed limestone pilasters, candlelit arched windows & open tome crest!
  map.set(
    'cottage_library',
    makeCanvas(96, 84, (ctx) => {
      fillPixelEllipse(ctx, 48, 80, 41, 4, 'rgba(20,14,10,0.34)');
      // Dressed warm scholar limestone facade with mortar seams & fluted pilasters
      px(ctx, 10, 52, '#1c140f', 76, 28);
      px(ctx, 11, 53, '#cfc8b8', 74, 26);
      px(ctx, 11, 53, '#969081', 74, 4);
      px(ctx, 11, 75, '#857f71', 74, 4);
      for (let ry = 59; ry < 75; ry += 5) {
        px(ctx, 11, ry, '#b5ae9e', 74, 1);
      }
      for (const cx of [13, 30, 60, 77]) {
        px(ctx, cx, 52, '#1c140f', 6, 27);
        px(ctx, cx + 1, 53, '#e3ded2', 4, 25);
        px(ctx, cx + 1, 53, '#f7f4eb', 2, 24);
        px(ctx, cx, 52, '#d49b28', 6, 2);
      }
      // Tall arched candlelit scholar windows between pilasters
      for (const wx of [21, 68]) {
        px(ctx, wx, 57, '#1c140f', 7, 14);
        px(ctx, wx + 1, 58, '#e89d2c', 5, 12);
        px(ctx, wx + 2, 59, '#fef3c7', 3, 8);
        px(ctx, wx + 1, 64, '#1c140f', 5, 1);
        px(ctx, wx + 3, 58, '#1c140f', 1, 12);
      }
      // Tapered Oxford sapphire-slate scalloped roof (rich medieval tones matching Valenhold!)
      drawSculptedShingleRoof(ctx, 6, 13, 84, 41, {
        base: '#19294d',
        shingles: ['#28427a', '#223869', '#314f8f'],
        hi: '#6489cc',
        midHi: '#4668ab',
        shadow: '#1b2c52',
        eaveShadow: '#101a33',
        ridge: '#d49b28',
        ridgeHi: '#fef08a',
        trimBeam: '#2a3a5e',
        trimHi: '#4f689c'
      });
      drawArchedDoorAndPlaque(ctx, 39, 57, 'window');
      // Illuminated golden Open Tome crest plaque centered above the archway
      px(ctx, 40, 46, '#1c140f', 16, 12);
      px(ctx, 41, 47, '#d49b28', 14, 10);
      px(ctx, 42, 48, '#1e3566', 12, 8);
      px(ctx, 43, 49, '#fef9c3', 4, 6);
      px(ctx, 49, 49, '#fef9c3', 4, 6);
      px(ctx, 47, 49, '#d97706', 2, 6);
      px(ctx, 44, 51, '#c9382e', 2, 1);
      px(ctx, 50, 51, '#2563eb', 2, 1);
    })
  );

  return map;
}

function buildBrazierFrames(): HTMLCanvasElement[] {
  const frames: HTMLCanvasElement[] = [];
  const O = '#1c140f';
  const tipShifts = [0, 1, 0, -1];
  const flameHeights = [0, 1, 2, 1];
  for (let f = 0; f < 4; f++) {
    const c = makeCanvas(32, 32, (ctx) => {
      // Sculpted octagonal stone pedestal with sunlit bevel & ashlar seam
      px(ctx, 10, 24, O, 12, 7);
      px(ctx, 11, 25, '#665e56', 10, 5);
      px(ctx, 11, 25, '#8c8379', 5, 2);
      px(ctx, 17, 26, '#4a433d', 4, 4);
      px(ctx, 12, 18, O, 8, 7);
      px(ctx, 13, 19, '#736a61', 6, 5);
      px(ctx, 13, 19, '#998f84', 2, 4);
      px(ctx, 17, 19, '#4f4841', 2, 5);

      // Flared dark wrought-iron fire bowl with warm bronze rivets
      px(ctx, 9, 14, O, 14, 6);
      px(ctx, 10, 15, '#3b3532', 12, 4);
      px(ctx, 10, 15, '#5e5550', 11, 1);
      px(ctx, 12, 17, '#d49b28', 1, 1);
      px(ctx, 16, 17, '#d49b28', 1, 1);
      px(ctx, 19, 17, '#d49b28', 1, 1);

      // Glowing ember coal bed inside the bowl
      px(ctx, 11, 14, '#b82914', 10, 2);
      px(ctx, 12, 14, '#f97316', 8, 1);

      // Smooth 4-frame crisp 1px pixel flame + floating spark ember!
      const ts = tipShifts[f];
      const fh = flameHeights[f];
      px(ctx, 11, 11, O, 10, 5);
      px(ctx, 12, 8 - Math.floor(fh / 2), O, 8, 6);
      px(ctx, 14 + ts, 5 - fh, O, 4, 5 + fh);
      px(ctx, 12, 11, '#d94816', 8, 4);
      px(ctx, 13, 9 - Math.floor(fh / 2), '#f27c1f', 6, 6);
      px(ctx, 14 + ts, 6 - fh, '#f59e0b', 3, 4 + fh);
      px(ctx, 14, 10, '#ffd447', 4, 5);
      px(ctx, 15 + ts, 8 - Math.floor(fh / 2), '#fef08a', 2, 3);
      px(ctx, 15, 12, '#fffbe0', 2, 3);
      // Rising single-pixel fire spark
      px(ctx, 14 + (f % 2 === 0 ? 3 : -2), 4 - f, f % 2 === 0 ? '#fde047' : '#fb923c', 1, 1);
    });
    frames.push(c);
  }
  return frames;
}

function buildProps(): Map<PropKind, HTMLCanvasElement> {
  const props = new Map<PropKind, HTMLCanvasElement>();
  const O = '#1c140f';

  // Horizontal wooden post-and-rail oak fence (seamless across adjacent tiles, warm cottage-oak palette)
  props.set(
    'fence_h',
    makeCanvas(32, 32, (ctx) => {
      // Soft grounded contact shadow under both posts & subtle rail shadow
      px(ctx, 2, 28, 'rgba(28, 20, 15, 0.34)', 9, 2);
      px(ctx, 21, 28, 'rgba(28, 20, 15, 0.34)', 9, 2);
      px(ctx, 0, 28, 'rgba(28, 20, 15, 0.14)', 32, 1);

      // Upper split-rail oak crossbeam (open left/right edges so adjacent fence_h tiles join seamlessly!)
      px(ctx, 0, 13, O, 32, 1);
      px(ctx, 0, 14, '#b37d4b', 32, 1);
      px(ctx, 0, 15, '#8a572e', 32, 2);
      px(ctx, 11, 16, '#6e4220', 9, 1);
      px(ctx, 0, 17, '#5c371b', 32, 1);
      px(ctx, 0, 18, O, 32, 1);

      // Lower split-rail oak crossbeam
      px(ctx, 0, 20, O, 32, 1);
      px(ctx, 0, 21, '#a67242', 32, 1);
      px(ctx, 0, 22, '#7d4e28', 32, 2);
      px(ctx, 12, 23, '#633b1c', 8, 1);
      px(ctx, 0, 24, '#543218', 32, 1);
      px(ctx, 0, 25, O, 32, 1);

      // Left & right sturdy chamfered oak posts with explicit interior + exterior #1c140f outlines
      for (const bx of [3, 22]) {
        // Dark join shadow where rails slot behind/into each post
        px(ctx, bx - 1, 14, '#452711', 1, 4);
        px(ctx, bx + 7, 14, '#452711', 1, 4);
        px(ctx, bx - 1, 21, '#3d220e', 1, 4);
        px(ctx, bx + 7, 21, '#3d220e', 1, 4);

        // Post silhouette outline with chamfered bevel cap
        px(ctx, bx + 1, 8, O, 5, 1);
        px(ctx, bx, 9, O, 7, 20);

        // Sunlit beveled post head
        px(ctx, bx + 1, 9, '#c48f5c', 5, 1);
        px(ctx, bx + 1, 10, '#a67141', 4, 1);
        px(ctx, bx + 5, 10, '#784a24', 1, 1);
        px(ctx, bx + 1, 11, '#4f2e15', 5, 1);

        // Vertical post shaft (matches Valenhold cottage timbering)
        px(ctx, bx + 1, 12, '#9e693c', 2, 16);
        px(ctx, bx + 3, 12, '#7d4e28', 2, 16);
        px(ctx, bx + 5, 12, '#59351a', 1, 16);
        // Subtle 1px vertical wood-grain fissure
        px(ctx, bx + 3, 13, '#5e381b', 1, 6);
        px(ctx, bx + 4, 20, '#543218', 1, 7);

        // Forged iron nail studs fastening rails to post
        px(ctx, bx + 2, 15, O, 2, 2);
        px(ctx, bx + 2, 15, '#a8a29e', 1, 1);
        px(ctx, bx + 2, 22, O, 2, 2);
        px(ctx, bx + 2, 22, '#a8a29e', 1, 1);

        // Grounding meadow grass tufts hugging the foot of each post
        px(ctx, bx - 1, 27, '#386120', 2, 2);
        px(ctx, bx, 26, '#6ca33b', 1, 2);
        px(ctx, bx + 6, 27, '#386120', 2, 2);
        px(ctx, bx + 6, 26, '#5c9436', 1, 2);
        px(ctx, bx + 2, 28, '#4a7a28', 3, 1);
      }
    })
  );

  // Standalone weathered corner / gate oak fence post
  props.set(
    'fence_post',
    makeCanvas(32, 32, (ctx) => {
      px(ctx, 11, 28, 'rgba(28, 20, 15, 0.36)', 10, 2);
      // Chamfered post outline
      px(ctx, 13, 8, O, 6, 1);
      px(ctx, 12, 9, O, 8, 20);
      // Beveled top cap
      px(ctx, 13, 9, '#c48f5c', 6, 1);
      px(ctx, 13, 10, '#a67141', 5, 1);
      px(ctx, 18, 10, '#784a24', 1, 1);
      px(ctx, 13, 11, '#4f2e15', 6, 1);
      // Wood shaft + grain
      px(ctx, 13, 12, '#9e693c', 2, 16);
      px(ctx, 15, 12, '#7d4e28', 3, 16);
      px(ctx, 18, 12, '#59351a', 1, 16);
      px(ctx, 16, 14, '#5e381b', 1, 11);
      // Forged iron reinforcing band + stud
      px(ctx, 13, 15, '#3b3734', 6, 2);
      px(ctx, 14, 15, '#8c857d', 2, 1);
      px(ctx, 15, 16, O, 1, 1);
      // Hugging meadow grass tufts
      px(ctx, 11, 27, '#386120', 2, 2);
      px(ctx, 12, 26, '#6ca33b', 1, 2);
      px(ctx, 19, 27, '#386120', 2, 2);
      px(ctx, 19, 26, '#5c9436', 1, 2);
    })
  );

  // Ancient gnarled oak stump with crisp cut growth rings & hugging grass
  props.set(
    'stump',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Splayed woody roots gripping the meadow
        px(ctx, 6, 22, '#593419', 20, 6);
        px(ctx, 4, 25, '#4a2912', 5, 4);
        px(ctx, 5, 25, '#734522', 3, 2);
        px(ctx, 23, 25, '#422410', 5, 4);
        px(ctx, 23, 25, '#663c1c', 2, 2);
        px(ctx, 12, 26, '#784824', 8, 4);
        px(ctx, 13, 26, '#9c6336', 4, 2);
        // Cylindrical fissured bark trunk
        px(ctx, 7, 14, '#734522', 18, 13);
        px(ctx, 8, 15, '#9c6336', 6, 11);
        px(ctx, 19, 15, '#543016', 6, 11);
        // Dark vertical bark cracks
        px(ctx, 12, 18, '#3d220e', 1, 7);
        px(ctx, 17, 19, '#3d220e', 1, 6);
        px(ctx, 21, 18, '#331c0c', 1, 6);
        // Subtle moss tuft on shaded root
        px(ctx, 7, 23, '#3d6923', 3, 2);
        px(ctx, 8, 23, '#679e39', 2, 1);
        // Cut heartwood top with dark bark-to-cut rim & concentric growth rings
        fillPixelEllipse(ctx, 16, 14, 9, 5, '#4a2912');
        fillPixelEllipse(ctx, 16, 14, 8, 4, '#c7935b');
        fillPixelEllipse(ctx, 16, 14, 6, 3, '#e0b780');
        fillPixelEllipse(ctx, 16, 14, 4, 2, '#9e6b3b');
        fillPixelEllipse(ctx, 16, 14, 2, 1, '#e0b780');
        // Hugging grass wisps at base
        px(ctx, 9, 28, '#4a7a28', 2, 1);
        px(ctx, 20, 28, '#3d6923', 2, 1);
      }),
      O
    )
  );

  // Sculpted multi-faceted mossy meadow boulder seated firmly into Valenhold ground
  props.set(
    'rock',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Broad flat-seated shaded lower boulder base planted into ground
        px(ctx, 5, 25, '#3b352f', 22, 4);
        px(ctx, 6, 21, '#4f4840', 20, 7);
        px(ctx, 5, 27, '#2d2823', 22, 2);
        // Main weathered sandstone-slate stone face
        fillPixelEllipse(ctx, 15, 20, 9, 6, '#70695f');
        px(ctx, 8, 18, '#70695f', 15, 6);
        // Sculpted angular sunlit upper-left facet plane
        fillPixelEllipse(ctx, 13, 17, 6, 4, '#8f877b');
        px(ctx, 9, 15, '#b0a89b', 5, 2);
        px(ctx, 10, 14, '#c4bcb0', 3, 1);
        // Crisp 1px rock facet fracture line
        px(ctx, 16, 19, '#3b352f', 2, 1);
        px(ctx, 17, 20, '#3b352f', 1, 5);
        px(ctx, 15, 23, '#3b352f', 2, 1);
        // Lush layered emerald moss cap draping over right shoulder
        px(ctx, 17, 16, '#345c1e', 6, 4);
        px(ctx, 18, 15, '#4e852c', 5, 3);
        px(ctx, 19, 15, '#73ad40', 3, 1);
        px(ctx, 21, 19, '#345c1e', 2, 2);
        // Grounding meadow grass blades hugging boulder base
        px(ctx, 5, 27, '#3b6621', 3, 2);
        px(ctx, 6, 26, '#679c3a', 1, 2);
        px(ctx, 24, 27, '#3b6621', 3, 2);
        px(ctx, 25, 26, '#5a8f32', 1, 2);
      }),
      O
    )
  );

  // Delicate arched woodland fern with frond veins & calm meadow greens
  props.set(
    'fern',
    makeCanvas(32, 32, (ctx) => {
      // Soft grounded base shadow & dark stem core
      px(ctx, 12, 24, 'rgba(28, 20, 15, 0.25)', 8, 2);
      px(ctx, 13, 22, '#1f3d16', 6, 3);
      // Sweeping left & right arched fronds
      px(ctx, 6, 19, '#2b571d', 7, 3);
      px(ctx, 5, 20, '#3e7828', 4, 2);
      px(ctx, 7, 18, '#62a33a', 4, 1);
      px(ctx, 19, 19, '#2b571d', 7, 3);
      px(ctx, 23, 20, '#3e7828', 4, 2);
      px(ctx, 21, 18, '#62a33a', 4, 1);
      // Upper diagonal & central rising fronds
      px(ctx, 9, 14, '#366b24', 14, 8);
      px(ctx, 12, 10, '#4c8c2f', 8, 7);
      px(ctx, 14, 9, '#73b843', 4, 3);
      px(ctx, 10, 14, '#62a33a', 4, 2);
      px(ctx, 18, 14, '#589935', 4, 2);
      // Crisp dark frond rib veins + sunlit tips
      px(ctx, 15, 12, '#224517', 2, 10);
      px(ctx, 10, 17, '#224517', 4, 1);
      px(ctx, 18, 17, '#224517', 4, 1);
      px(ctx, 15, 9, '#8fd156', 2, 1);
      px(ctx, 6, 19, '#7fc24a', 2, 1);
      px(ctx, 24, 19, '#7fc24a', 2, 1);
    })
  );

  // Delicate hand-outlined meadow wildflower sprays matching cottage flowerboxes
  const makeFlowerPatch = (petalDark: string, petal: string, hi: string, center: string) =>
    makeCanvas(32, 32, (ctx) => {
      const spots: Array<[number, number]> = [
        [8, 15],
        [18, 12],
        [13, 21],
        [23, 20]
      ];
      for (const [fx, fy] of spots) {
        // Subtle dark base & leafy rosette
        px(ctx, fx - 1, fy + 2, '#234215', 5, 2);
        px(ctx, fx, fy + 1, '#3d6e22', 3, 2);
        px(ctx, fx + 1, fy + 2, '#5c9635', 1, 1);
        // Soft warm-ink shadow rim under blossom so flowers read crisply without looking heavy
        px(ctx, fx - 1, fy + 1, '#2b1e16', 5, 1);
        px(ctx, fx, fy + 2, '#2b1e16', 3, 1);
        // Sculpted 3x3 pixel blossom with shaded lower petals & sunlit top-left petal
        px(ctx, fx - 1, fy, petalDark, 5, 1);
        px(ctx, fx, fy - 1, petal, 3, 3);
        px(ctx, fx - 1, fy, petal, 1, 1);
        px(ctx, fx + 3, fy, petalDark, 1, 1);
        px(ctx, fx, fy - 1, hi, 2, 1);
        px(ctx, fx + 1, fy, center, 1, 1);
      }
    });

  props.set('flowers_red', makeFlowerPatch('#a83244', '#d94c60', '#ff9ea9', '#ffe885'));
  props.set('flowers_gold', makeFlowerPatch('#b87518', '#e8a22a', '#ffeb85', '#fffbe0'));
  props.set('flowers_blue', makeFlowerPatch('#356fb0', '#549ce3', '#bae3ff', '#fff4ad'));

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

  // Ground-layer Iron & Oak Minecart Haulage Track (tiles seamlessly edge-to-edge!)
  props.set(
    'mine_rail_h',
    makeCanvas(32, 32, (ctx) => {
      // Weathered timber railroad cross-ties seated into gravel
      for (const tx of [2, 8, 14, 20, 26]) {
        px(ctx, tx, 11, '#291a0e', 4, 13);
        px(ctx, tx + 1, 12, '#6b4226', 2, 11);
        px(ctx, tx + 1, 12, '#8c5a33', 1, 9);
      }
      // Twin gleaming iron rails + rivets
      px(ctx, 0, 13, '#334155', 32, 2);
      px(ctx, 0, 13, '#94a3b8', 32, 1);
      px(ctx, 0, 20, '#334155', 32, 2);
      px(ctx, 0, 20, '#94a3b8', 32, 1);
    })
  );

  // Iron-Bound Oak Ore Minecart heaped with shimmering Copper, Iron & Mithril chunks
  props.set(
    'ore_minecart',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heaped mineral ore mound rising above cart rim
        px(ctx, 7, 10, '#475569', 18, 6);
        px(ctx, 9, 8, '#64748b', 14, 5);
        px(ctx, 10, 9, '#e08245', 4, 3); // copper chunk
        px(ctx, 11, 9, '#fdba74', 2, 1);
        px(ctx, 15, 8, '#38bdf8', 4, 3); // mithril crystal
        px(ctx, 16, 8, '#e0f2fe', 2, 1);
        px(ctx, 19, 10, '#cbd5e1', 4, 3); // iron ore
        // Trapezoidal riveted iron-and-oak cart hopper
        px(ctx, 4, 14, '#5c3419', 24, 10);
        px(ctx, 5, 15, '#7c4824', 22, 8);
        px(ctx, 4, 14, '#334155', 24, 2); // top iron rim
        px(ctx, 5, 14, '#64748b', 22, 1);
        px(ctx, 4, 22, '#334155', 24, 2); // bottom iron frame
        px(ctx, 11, 15, '#334155', 2, 8); // iron vertical straps
        px(ctx, 19, 15, '#334155', 2, 8);
        // Twin spoked cast-iron wheels seated cleanly on rail at row 29
        for (const wx of [9, 22]) {
          fillPixelEllipse(ctx, wx, 26, 3, 3, '#1e293b');
          fillPixelEllipse(ctx, wx, 26, 2, 2, '#64748b');
          px(ctx, wx, 26, '#e2e8f0', 1, 1);
        }
      }),
      '#1a1410'
    )
  );

  // Heavy Stone-Walled Coal & Coke Hopper with glowing ember dust & coal shovel
  props.set(
    'coal_bin',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Dark heaped anthracite coal mound
        px(ctx, 6, 10, '#1c1917', 19, 8);
        px(ctx, 8, 8, '#292524', 15, 6);
        px(ctx, 10, 9, '#44403c', 4, 2);
        px(ctx, 17, 10, '#44403c', 4, 2);
        px(ctx, 14, 12, '#ea580c', 3, 2); // hot ember coal glint
        px(ctx, 15, 12, '#fde047', 1, 1);
        // Stone & timber coal bin trough seated flush at row 29
        px(ctx, 4, 16, '#44403c', 23, 13);
        px(ctx, 5, 16, '#57534e', 21, 3);
        px(ctx, 4, 27, '#292524', 23, 2);
        px(ctx, 5, 21, '#292524', 21, 1);
        px(ctx, 15, 17, '#292524', 1, 11);
        // Leaning iron coal shovel on right side
        px(ctx, 25, 9, '#8c5527', 2, 13);
        px(ctx, 23, 21, '#475569', 6, 6);
        px(ctx, 24, 22, '#94a3b8', 4, 2);
      }),
      '#1a1410'
    )
  );

  // Oak Water & Oil Quenching Barrel with cool shimmering water & perched blacksmith tongs
  props.set(
    'quench_trough',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Iron-hooped oak stave barrel
        px(ctx, 7, 12, '#5c3419', 18, 17);
        px(ctx, 8, 12, '#854d27', 14, 16);
        px(ctx, 7, 16, '#334155', 18, 2); // upper iron hoop
        px(ctx, 7, 24, '#334155', 18, 2); // lower iron hoop
        px(ctx, 7, 27, '#3b200e', 18, 2);
        // Cool quenching water surface inside open rim
        fillPixelEllipse(ctx, 16, 12, 8, 3, '#0284c7');
        fillPixelEllipse(ctx, 16, 12, 6, 2, '#38bdf8');
        px(ctx, 13, 11, '#e0f2fe', 4, 1);
        // Blacksmith tongs resting across top right edge
        px(ctx, 19, 9, '#475569', 7, 2);
        px(ctx, 20, 9, '#94a3b8', 5, 1);
      }),
      '#1a1410'
    )
  );

  // Pedaled Sandstone Blade-Honing Grindstone Wheel in Heavy Oak Frame
  props.set(
    'grindstone',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Oak A-frame stand legs & crossbar
        px(ctx, 7, 16, '#5c3419', 3, 13);
        px(ctx, 22, 16, '#5c3419', 3, 13);
        px(ctx, 7, 24, '#854d27', 18, 3);
        // Heavy circular sandstone sharpening wheel
        fillPixelEllipse(ctx, 16, 15, 8, 8, '#a8a29e');
        fillPixelEllipse(ctx, 16, 15, 7, 7, '#d6d3d1');
        fillPixelEllipse(ctx, 16, 15, 4, 4, '#e7e5e4');
        px(ctx, 15, 14, '#334155', 3, 3); // steel axle hub
        px(ctx, 16, 15, '#94a3b8', 1, 1);
        // Wooden foot treadle lever & water drip tray beneath wheel
        px(ctx, 11, 21, '#0284c7', 10, 2);
        px(ctx, 23, 15, '#94a3b8', 3, 2); // crank handle
      }),
      '#1a1410'
    )
  );

  // Shimmering Pyramid of Freshly Smelted Bronze, Steel & Mithril Ingots on Oak Pallet
  props.set(
    'ingot_stack',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Heavy oak timber pallet base flush at row 29
        px(ctx, 4, 24, '#5c3419', 24, 5);
        px(ctx, 5, 24, '#8c5527', 22, 2);
        px(ctx, 4, 27, '#3b200e', 24, 2);
        // Bottom row: 3 gleaming bronze/iron bars
        for (const bx of [6, 13, 20]) {
          px(ctx, bx, 20, '#b45309', 6, 4);
          px(ctx, bx + 1, 20, '#f59e0b', 4, 2);
          px(ctx, bx + 1, 20, '#fef08a', 2, 1);
        }
        // Middle row: 2 gleaming forged steel bars
        for (const bx of [9, 17]) {
          px(ctx, bx, 16, '#64748b', 6, 4);
          px(ctx, bx + 1, 16, '#cbd5e1', 4, 2);
          px(ctx, bx + 1, 16, '#ffffff', 2, 1);
        }
        // Top crown ingot: luminous azure mithril bar!
        px(ctx, 13, 12, '#0284c7', 6, 4);
        px(ctx, 14, 12, '#38bdf8', 4, 2);
        px(ctx, 14, 12, '#e0f2fe', 2, 1);
      }),
      '#1a1410'
    )
  );

  // Braced Highland Mine-Shaft Timber Arch & Hanging Brass Miner's Lantern
  props.set(
    'mine_timber_arch',
    applyPixelOutline(
      makeCanvas(32, 32, (ctx) => {
        // Twin massive oak vertical mine-support posts
        px(ctx, 4, 5, '#4a2811', 5, 24);
        px(ctx, 5, 5, '#7c4824', 3, 23);
        px(ctx, 23, 5, '#4a2811', 5, 24);
        px(ctx, 24, 5, '#7c4824', 3, 23);
        // Heavy cross-beam lintel + diagonal corner braces + iron bolts
        px(ctx, 2, 4, '#5c3419', 28, 5);
        px(ctx, 3, 5, '#8c5527', 26, 2);
        px(ctx, 8, 9, '#6b3e1f', 3, 4);
        px(ctx, 21, 9, '#6b3e1f', 3, 4);
        px(ctx, 5, 6, '#94a3b8', 2, 2);
        px(ctx, 25, 6, '#94a3b8', 2, 2);
        // Warm glowing brass miner's lantern suspended from the arch center!
        px(ctx, 15, 9, '#334155', 2, 3);
        px(ctx, 13, 12, '#d97706', 6, 6);
        px(ctx, 14, 13, '#fde047', 4, 4);
        px(ctx, 15, 14, '#ffffff', 2, 2);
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
