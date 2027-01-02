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
  // Bespoke Interior Profession Furniture (Royal Bank, General Shop, Library, Pet Sanctuary, Salon & Apothecary)
  | 'gold_bullion_stack'
  | 'ledger_desk'
  | 'velvet_stanchion'
  | 'shop_counter'
  | 'shop_display_rack'
  | 'study_table'
  | 'pet_bed_nest'
  | 'pet_grooming_table'
  | 'tailor_mannequin'
  | 'apothecary_bench'
  // Mining Quarry & Blacksmith Foundry Life Props
  | 'ore_minecart'
  | 'mine_rail_h'
  | 'coal_bin'
  | 'quench_trough'
  | 'grindstone'
  | 'ingot_stack'
  | 'mine_timber_arch'
  // Town Civic Architecture & Wilderness Adventure Storytelling Props
  | 'street_lamp'
  | 'market_stall'
  | 'flower_planter'
  | 'town_bench'
  | 'barrel_cluster'
  | 'ruin_arch'
  | 'ruin_pillar'
  | 'waymarker'
  | 'fallen_log'
  | 'hunter_tent'
  | 'lily_pads'
  | 'shipwreck_hull'
  | 'wreck_debris'
  // Grand Walk-Under Solid-Pillar Entryway Archways (Outdoor Lands & Building Interiors)
  | 'town_stone_arch'
  | 'grove_arbor_arch'
  | 'harbor_pier_arch'
  | 'interior_beam_arch'
  | 'desert_sandstone_arch'
  | 'frost_timber_arch'
  | 'obsidian_gate_arch'
  // Upgraded Forge, Royal Bank, Bakery, Old Millhouse & Ruined Chapel Craftsmanship Props
  | 'smith_tool_rack'
  | 'bellows_hearth'
  | 'workbench_tools'
  | 'teller_grille'
  | 'safe_deposit_wall'
  | 'bakery_oven'
  | 'dough_table'
  | 'millstone_wheel'
  | 'chapel_pew'
  // Modular Royal Bank Queue Stanchions, Teller Stations & Enriched Building Interior Props
  | 'velvet_post'
  | 'velvet_rope_h'
  | 'velvet_rope_v'
  | 'bank_teller_station'
  | 'bank_service_counter'
  | 'marble_planter'
  | 'grandfather_clock'
  | 'shop_register_counter'
  | 'ale_keg_rack'
  | 'tavern_stool'
  | 'pastry_display_case'
  | 'flour_sack_stack'
  | 'brass_globe'
  | 'styling_chair'
  | 'fabric_bolt_rack'
  | 'apothecary_cot'
  | 'oar_net_rack'
  | 'fish_ice_crate';

export interface WorldPropPlacement {
  kind: PropKind;
  x: number;
  y: number;
  /** If true, renders on ground layer beneath characters; if false, Y-sorts with entities */
  groundLayer?: boolean;
  /** Optional width/height in tiles (defaults to 1x1) */
  scaleTiles?: number;
  /** Optional total width in tiles for grand walk-under archways (defaults to ~3.4 tiles) */
  spanTiles?: number;
}

export interface WorldPropRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * Spacious, breathable village props framing landlocked Valenhold Haven's 12 buildings,
 * Fountain Plaza, Royal Bank Square, indoor Guild Workshops, SW Homestead Quarter & Castle Park Pond.
 * Shared across server and client so collisions match rendered structures 1:1.
 */
export const VALENHOLD_PROPS: WorldPropPlacement[] = [
  // Central Cobblestone Fountain Plaza — 4 corner wrought-iron street lamps & 2 welcoming oak benches
  { kind: 'street_lamp', x: 18.0, y: 12.6 },
  { kind: 'street_lamp', x: 25.0, y: 12.6 },
  { kind: 'street_lamp', x: 17.0, y: 18.2 },
  { kind: 'street_lamp', x: 25.0, y: 18.4 },
  { kind: 'town_bench', x: 18.1, y: 14.2 },
  { kind: 'town_bench', x: 25.0, y: 16.8 },

  // Capital avenue street lamps lining West, East, and South Stone Boulevards
  { kind: 'street_lamp', x: 3.1, y: 14.1 },
  { kind: 'street_lamp', x: 12.8, y: 14.1 },
  { kind: 'street_lamp', x: 31.4, y: 14.1 },
  { kind: 'street_lamp', x: 39.6, y: 14.1 },
  { kind: 'street_lamp', x: 20.1, y: 29.0 },

  // Grand carved limestone Valenhold gateway framing the fenced North Guild Hall avenue (centered flush on x=21..22 stone road)
  { kind: 'town_stone_arch', x: 21.5, y: 10.95, spanTiles: 3.36 },
  { kind: 'fence_h', x: 16.5, y: 10.97 },
  { kind: 'fence_h', x: 17.5, y: 10.97 },
  { kind: 'fence_h', x: 18.5, y: 10.97 },
  { kind: 'fence_h', x: 19.5, y: 10.97 },
  { kind: 'fence_h', x: 23.5, y: 10.97 },
  { kind: 'fence_h', x: 24.5, y: 10.97 },
  { kind: 'fence_h', x: 25.5, y: 10.97 },

  // Royal Bank grand marble forecourt torches, heraldic banners & entrance planters
  { kind: 'brazier', x: 6.1, y: 12.1 },
  { kind: 'brazier', x: 11.9, y: 12.1 },
  { kind: 'flower_planter', x: 5.2, y: 13.8 },
  { kind: 'flower_planter', x: 12.8, y: 13.8 },
  { kind: 'shield_banner', x: 6.3, y: 10.6 },
  { kind: 'shield_banner', x: 12.05, y: 10.6 },

  // Orin's Forge Courtyard — clean entrance braziers + quench trough & coal bin (foundry anvil & benches live indoors!)
  { kind: 'brazier', x: 12.2, y: 5.7 },
  { kind: 'brazier', x: 16.05, y: 5.7 },
  { kind: 'quench_trough', x: 11.4, y: 7.0 },
  { kind: 'coal_bin', x: 16.4, y: 7.0 },

  // Adventurers' Hall & Sanctuary Apothecary courtyards (Tavern Kitchen & Alchemy Cauldron live indoors!)
  { kind: 'brazier', x: 19.2, y: 4.8 },
  { kind: 'brazier', x: 23.8, y: 4.8 },
  { kind: 'shield_banner', x: 19.3, y: 3.6 },
  { kind: 'shield_banner', x: 23.6, y: 3.6 },
  { kind: 'brazier', x: 27.2, y: 5.7 },
  { kind: 'brazier', x: 31.05, y: 5.7 },

  // Archmage Selene's Arcane Tower glowing sapphire crystal obelisks (Arcane Altar lives indoors!)
  { kind: 'arcane_crystal', x: 36.1, y: 5.1 },
  { kind: 'arcane_crystal', x: 40.0, y: 5.1 },

  // Valenhold Pet Sanctuary welcoming courtyard braziers
  { kind: 'brazier', x: 4.2, y: 20.9 },
  { kind: 'brazier', x: 8.05, y: 20.9 },

  // Bram's Provisioner Shop, Mira's Boutique, Grand Exchange & Grand Library (clean minimal market framing)
  { kind: 'brazier', x: 26.2, y: 20.8 },
  { kind: 'brazier', x: 30.8, y: 20.8 },
  { kind: 'market_stall', x: 26.2, y: 23.0 },
  { kind: 'street_lamp', x: 12.2, y: 22.8 },
  { kind: 'market_stall', x: 25.4, y: 24.4 },
  { kind: 'street_lamp', x: 27.2, y: 27.8 },
  { kind: 'town_bench', x: 27.2, y: 29.0 },

  // Knight's Fortress gate braziers/banners & Ranger's Archery Range outdoor targets (Fletching Bench lives indoors!)
  { kind: 'brazier', x: 33.2, y: 21.0 },
  { kind: 'brazier', x: 38.0, y: 21.0 },
  { kind: 'shield_banner', x: 33.4, y: 19.6 },
  { kind: 'shield_banner', x: 38.05, y: 19.6 },
  { kind: 'archery_target', x: 35.3, y: 27.0 },
  { kind: 'archery_target', x: 36.6, y: 27.0 },

  // Dedicated SW Homestead Quarter (Farming Plots + Ranching Pastures together, cleanly fenced off from downtown!)
  { kind: 'fence_h', x: 2.0, y: 23.0 },
  { kind: 'fence_h', x: 3.0, y: 23.0 },
  { kind: 'fence_h', x: 4.0, y: 23.0 },
  { kind: 'fence_h', x: 5.0, y: 23.0 },
  { kind: 'fence_h', x: 6.0, y: 23.0 },
  { kind: 'fence_h', x: 7.0, y: 23.0 },
  { kind: 'fence_h', x: 8.0, y: 23.0 },
  { kind: 'fence_post', x: 9.3, y: 25.0 },
  { kind: 'fence_post', x: 9.3, y: 28.0 },
  { kind: 'waymarker', x: 9.4, y: 24.1 },
  { kind: 'street_lamp', x: 11.9, y: 25.3 },
  { kind: 'supply_crates', x: 1.5, y: 26.2 },
  { kind: 'barrel_cluster', x: 1.5, y: 27.4 },

  // Peaceful Inland Castle Park Pond (south-central park lawn; north shore at x=15,y=26 stays wide open for anglers!)
  { kind: 'town_bench', x: 18.6, y: 27.6 },

  // Light perimeter garden boulders, park stump & ground-layer wildflowers (zero lawn clutter!)
  { kind: 'stump', x: 3.1, y: 7.4 },
  { kind: 'rock', x: 6.1, y: 4.2 },
  { kind: 'rock', x: 41.2, y: 6.2 },
  { kind: 'flowers_gold', x: 6.2, y: 6.8, groundLayer: true },
  { kind: 'flowers_red', x: 26.4, y: 5.0, groundLayer: true },
  { kind: 'flowers_blue', x: 31.8, y: 5.2, groundLayer: true },
  { kind: 'flowers_gold', x: 4.4, y: 18.3, groundLayer: true },
  { kind: 'flowers_red', x: 18.2, y: 26.4, groundLayer: true },
  { kind: 'flowers_gold', x: 35.2, y: 29.6, groundLayer: true },
  { kind: 'fern', x: 3.2, y: 12.8, groundLayer: true },
  { kind: 'fern', x: 12.8, y: 28.8, groundLayer: true }
];

/**
 * Hand-placed interior furniture & warm sconces for each enterable Valenhold building,
 * Ironpeak Quarry, and Guild Halls. Shared with physics for truthful collisions.
 */
export const INTERIOR_PROPS: Record<string, WorldPropPlacement[]> = {
  valenhold_bank: [
    // Massive gilded steel bank vault door centered on the north stone wall + twin wall-mounted safe deposit lockbox banks
    { kind: 'vault_door', x: 7.5, y: 0.9 },
    { kind: 'safe_deposit_wall', x: 1.5, y: 1.05 },
    { kind: 'safe_deposit_wall', x: 2.6, y: 1.05 },
    { kind: 'safe_deposit_wall', x: 12.4, y: 1.05 },
    { kind: 'safe_deposit_wall', x: 13.5, y: 1.05 },
    // Gleaming gold bullion pallets, royal treasury chests & warm vault braziers behind the teller line
    { kind: 'coin_chest', x: 1.6, y: 2.0 },
    { kind: 'gold_bullion_stack', x: 2.9, y: 2.0 },
    { kind: 'brazier', x: 5.4, y: 1.9 },
    { kind: 'brazier', x: 9.6, y: 1.9 },
    { kind: 'gold_bullion_stack', x: 12.1, y: 2.0 },
    { kind: 'coin_chest', x: 13.4, y: 2.0 },
    // Back-office teller account desks flanking the vault floor
    { kind: 'ledger_desk', x: 1.6, y: 3.2 },
    { kind: 'ledger_desk', x: 13.4, y: 3.2 },
    // Continuous full-width mahogany & cream marble teller counter (x=1..14) with 2 active teller stations + Cedric's open VIP marble service window
    { kind: 'bank_counter', x: 1.0, y: 5.0 },
    { kind: 'bank_counter', x: 2.0, y: 5.0 },
    { kind: 'bank_counter', x: 3.0, y: 5.0 },
    { kind: 'bank_teller_station', x: 4.0, y: 5.0 },
    { kind: 'bank_counter', x: 5.0, y: 5.0 },
    { kind: 'bank_counter', x: 6.0, y: 5.0 },
    { kind: 'bank_service_counter', x: 7.0, y: 5.0 },
    { kind: 'bank_service_counter', x: 8.0, y: 5.0 },
    { kind: 'bank_counter', x: 9.0, y: 5.0 },
    { kind: 'bank_counter', x: 10.0, y: 5.0 },
    { kind: 'bank_teller_station', x: 11.0, y: 5.0 },
    { kind: 'bank_counter', x: 12.0, y: 5.0 },
    { kind: 'bank_counter', x: 13.0, y: 5.0 },
    { kind: 'bank_counter', x: 14.0, y: 5.0 },
    // Gilded brass teller grilles crowning the partition segments (leaving active teller windows & Cedric's VIP window open!)
    { kind: 'teller_grille', x: 1.0, y: 4.92 },
    { kind: 'teller_grille', x: 2.0, y: 4.92 },
    { kind: 'teller_grille', x: 3.0, y: 4.92 },
    { kind: 'teller_grille', x: 5.0, y: 4.92 },
    { kind: 'teller_grille', x: 6.0, y: 4.92 },
    { kind: 'teller_grille', x: 9.0, y: 4.92 },
    { kind: 'teller_grille', x: 10.0, y: 4.92 },
    { kind: 'teller_grille', x: 12.0, y: 4.92 },
    { kind: 'teller_grille', x: 13.0, y: 4.92 },
    { kind: 'teller_grille', x: 14.0, y: 4.92 },
    // Continuous 4-post brass-and-crimson velvet queue railings lining BOTH sides of the red carpet walkway (x=6 & x=9, y=5.8..8.8)
    { kind: 'velvet_post', x: 6.0, y: 5.8 },
    { kind: 'velvet_rope_v', x: 6.0, y: 6.3 },
    { kind: 'velvet_post', x: 6.0, y: 6.8 },
    { kind: 'velvet_rope_v', x: 6.0, y: 7.3 },
    { kind: 'velvet_post', x: 6.0, y: 7.8 },
    { kind: 'velvet_rope_v', x: 6.0, y: 8.3 },
    { kind: 'velvet_post', x: 6.0, y: 8.8 },
    { kind: 'velvet_post', x: 9.0, y: 5.8 },
    { kind: 'velvet_rope_v', x: 9.0, y: 6.3 },
    { kind: 'velvet_post', x: 9.0, y: 6.8 },
    { kind: 'velvet_rope_v', x: 9.0, y: 7.3 },
    { kind: 'velvet_post', x: 9.0, y: 7.8 },
    { kind: 'velvet_rope_v', x: 9.0, y: 8.3 },
    { kind: 'velvet_post', x: 9.0, y: 8.8 },
    // Horizontal velvet queue lanes branching cleanly from (6, 7.8) & (9, 7.8) to channel patrons toward West & East Tellers!
    { kind: 'velvet_rope_h', x: 5.5, y: 7.8 },
    { kind: 'velvet_post', x: 5.0, y: 7.8 },
    { kind: 'velvet_rope_h', x: 4.5, y: 7.8 },
    { kind: 'velvet_post', x: 4.0, y: 7.8 },
    { kind: 'velvet_rope_h', x: 9.5, y: 7.8 },
    { kind: 'velvet_post', x: 10.0, y: 7.8 },
    { kind: 'velvet_rope_h', x: 10.5, y: 7.8 },
    { kind: 'velvet_post', x: 11.0, y: 7.8 },
    // Marble lobby parlor planters, stately grandfather clock, client slip writing desks, waiting benches & foyer braziers
    { kind: 'marble_planter', x: 1.3, y: 6.0 },
    { kind: 'marble_planter', x: 13.7, y: 6.0 },
    { kind: 'ledger_desk', x: 1.5, y: 7.3 },
    { kind: 'ledger_desk', x: 13.5, y: 7.3 },
    { kind: 'grandfather_clock', x: 13.7, y: 8.6 },
    { kind: 'town_bench', x: 2.3, y: 9.6 },
    { kind: 'town_bench', x: 12.2, y: 9.6 },
    { kind: 'brazier', x: 4.2, y: 9.6 },
    { kind: 'brazier', x: 10.8, y: 9.6 },
    { kind: 'marble_planter', x: 5.3, y: 9.7 },
    { kind: 'marble_planter', x: 9.7, y: 9.7 }
  ],
  valenhold_forge: [
    // Spacious Indoor Orin's Grand Smithy & Master Foundry (20x14) — stocked with bellows, tool racks & armor workbenches!
    { kind: 'brazier', x: 4.0, y: 2.4 },
    { kind: 'smith_tool_rack', x: 5.4, y: 2.0 },
    { kind: 'bellows_hearth', x: 9.2, y: 2.5 },
    { kind: 'smith_tool_rack', x: 14.4, y: 2.0 },
    { kind: 'brazier', x: 16.0, y: 2.4 },
    { kind: 'coal_bin', x: 7.4, y: 3.1 },
    { kind: 'coal_bin', x: 16.8, y: 3.1 },
    { kind: 'knight_armor_stand', x: 2.2, y: 3.6 },
    { kind: 'knight_armor_stand', x: 17.8, y: 3.6 },
    { kind: 'ingot_stack', x: 7.4, y: 5.8 },
    { kind: 'ingot_stack', x: 16.8, y: 5.8 },
    { kind: 'grindstone', x: 6.0, y: 7.6 },
    { kind: 'quench_trough', x: 15.2, y: 7.6 },
    { kind: 'workbench_tools', x: 3.6, y: 8.2 },
    { kind: 'workbench_tools', x: 17.5, y: 8.2 },
    { kind: 'weapon_rack', x: 2.2, y: 6.8 },
    { kind: 'weapon_rack', x: 17.8, y: 6.8 },
    { kind: 'ore_minecart', x: 3.2, y: 9.8 },
    { kind: 'supply_crates', x: 16.8, y: 9.8 },
    { kind: 'barrel_cluster', x: 2.0, y: 11.2 },
    { kind: 'barrel_cluster', x: 17.6, y: 11.2 },
    { kind: 'brazier', x: 7.2, y: 10.6 },
    { kind: 'brazier', x: 12.8, y: 10.6 }
  ],
  ironpeak: [
    // Ground-layer steel minecart haulage rails connecting West Pit -> Quarry Forge (24,26) -> Gemcutter (35,25) -> Blast Smelter (46,26) -> East Veins
    { kind: 'mine_rail_h', x: 14.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 15.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 16.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 17.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 26.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 27.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 28.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 38.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 39.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 40.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 52.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 53.0, y: 28.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 54.0, y: 28.5, groundLayer: true },
    // Loaded ore minecarts along haulage line
    { kind: 'ore_minecart', x: 15.2, y: 28.4 },
    { kind: 'ore_minecart', x: 39.2, y: 28.4 },
    { kind: 'ore_minecart', x: 53.4, y: 28.4 },
    // Central Quarry Forge Courtyard (anvil_ironpeak at 24,26)
    { kind: 'coal_bin', x: 21.4, y: 25.2 },
    { kind: 'ingot_stack', x: 26.6, y: 25.2 },
    { kind: 'weapon_rack', x: 30.8, y: 23.6 },
    { kind: 'brazier', x: 21.2, y: 23.4 },
    { kind: 'brazier', x: 29.8, y: 23.4 },
    // East Blast Smelting Yard (smelter_ironpeak at 46,26)
    { kind: 'coal_bin', x: 43.2, y: 25.2 },
    { kind: 'coal_bin', x: 49.0, y: 25.2 },
    { kind: 'ingot_stack', x: 43.6, y: 28.2 },
    { kind: 'ingot_stack', x: 49.0, y: 28.2 },
    { kind: 'brazier', x: 42.8, y: 23.2 },
    { kind: 'brazier', x: 49.6, y: 23.2 },
    { kind: 'brazier', x: 42.8, y: 29.2 },
    { kind: 'brazier', x: 49.6, y: 29.2 },
    // Timber mine-shaft archway framing the Collapsed Mine Pocket (lair_prospector_shaft at 46,11)
    { kind: 'mine_timber_arch', x: 46.5, y: 12.2, spanTiles: 3.4 },
    // North Mountain Lift Station boarding gantry braziers & cargo crates (portal_ironpeak_frostpeak at 34,1)
    { kind: 'brazier', x: 32.0, y: 3.2 },
    { kind: 'brazier', x: 37.0, y: 3.2 },
    { kind: 'supply_crates', x: 31.2, y: 4.6 },
    { kind: 'supply_crates', x: 37.8, y: 4.6 },
    { kind: 'waymarker', x: 32.2, y: 44.2 },
    { kind: 'brazier', x: 31.8, y: 46.2 },
    { kind: 'brazier', x: 37.2, y: 46.2 },
    { kind: 'brazier', x: 68.4, y: 24.4 },
    { kind: 'brazier', x: 68.4, y: 29.2 }
  ],
  ironpeak_depths: [
    // Subterranean minecart haulage rails along West Haulage & East Deep Vein galleries (groundLayer: true — fully walkable!)
    { kind: 'mine_rail_h', x: 6.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 7.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 8.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 14.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 15.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 16.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 47.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 48.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 56.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 57.0, y: 24.5, groundLayer: true },
    { kind: 'ore_minecart', x: 7.4, y: 24.4 },
    { kind: 'ore_minecart', x: 56.4, y: 24.4 },
    // Glowing cavern braziers framing chamber mouths & Crystal Pool cross bridges
    { kind: 'brazier', x: 4.0, y: 22.2 },
    { kind: 'brazier', x: 4.0, y: 27.2 },
    { kind: 'brazier', x: 26.2, y: 22.4 },
    { kind: 'brazier', x: 26.2, y: 27.4 },
    { kind: 'brazier', x: 43.2, y: 22.4 },
    { kind: 'brazier', x: 43.2, y: 27.4 },
    { kind: 'brazier', x: 56.2, y: 46.2 },
    { kind: 'brazier', x: 61.2, y: 46.2 }
  ],
  sunbrook_crossing: [
    // Northern Copper & Iron Bluff Quarry Amphitheater mining gear (46..64, 4..10)
    { kind: 'ore_minecart', x: 50.6, y: 7.4 },
    { kind: 'coal_bin', x: 56.0, y: 8.2 },
    { kind: 'barrel_cluster', x: 47.6, y: 8.2 },
    // Sunbrook Hamlet Cottage porch lanterns & barrels (cottage walls at 16..18, 19..20)
    { kind: 'street_lamp', x: 15.2, y: 21.6 },
    { kind: 'street_lamp', x: 19.6, y: 21.6 },
    { kind: 'barrel_cluster', x: 19.4, y: 19.4 },
    { kind: 'waymarker', x: 20.6, y: 22.6 },
    // Scout Mara's Riverside Crossing camp (41, 24) & Hearth (43, 22)
    { kind: 'hunter_tent', x: 45.2, y: 21.8 },
    { kind: 'barrel_cluster', x: 40.4, y: 21.6 },
    { kind: 'waymarker', x: 39.2, y: 22.2 },
    { kind: 'brazier', x: 39.4, y: 26.6 },
    { kind: 'brazier', x: 45.0, y: 26.6 },
    // Bridgehead lanterns on Main King's Road Bridge & North Bluff Bridge
    { kind: 'brazier', x: 32.2, y: 23.2 },
    { kind: 'brazier', x: 37.8, y: 23.2 },
    { kind: 'brazier', x: 33.2, y: 14.2 },
    { kind: 'brazier', x: 38.6, y: 14.2 },
    // West orchard farmstead ruins & woodland fallen logs
    { kind: 'ruin_pillar', x: 9.2, y: 14.2 },
    { kind: 'ruin_pillar', x: 12.2, y: 31.2 },
    { kind: 'fallen_log', x: 13.4, y: 29.0 },
    { kind: 'fallen_log', x: 52.4, y: 36.2 },
    // Sunlit riverside wildflowers & orchard ferns (ground layer — walkable)
    { kind: 'flowers_gold', x: 12.0, y: 15.0, groundLayer: true },
    { kind: 'flowers_blue', x: 27.0, y: 28.0, groundLayer: true },
    { kind: 'flowers_red', x: 44.0, y: 28.0, groundLayer: true },
    { kind: 'flowers_gold', x: 49.0, y: 13.0, groundLayer: true },
    { kind: 'fern', x: 30.0, y: 39.0, groundLayer: true },
    { kind: 'fern', x: 57.0, y: 29.0, groundLayer: true }
  ],
  blightwood_outskirts: [
    // Warden Sylvi's ward-ring sanctuary camp (26,22) & hearth (28,22)
    { kind: 'hunter_tent', x: 25.0, y: 19.6 },
    { kind: 'brazier', x: 23.6, y: 20.4 },
    { kind: 'brazier', x: 29.8, y: 20.4 },
    { kind: 'brazier', x: 23.6, y: 24.4 },
    { kind: 'brazier', x: 29.8, y: 24.4 },
    { kind: 'waymarker', x: 22.8, y: 21.2 },
    { kind: 'barrel_cluster', x: 29.4, y: 23.2 },
    // Crooked fen border fence lines flanking the western mist-road
    { kind: 'fence_h', x: 8.0, y: 20.4 },
    { kind: 'fence_h', x: 9.0, y: 20.4 },
    { kind: 'fence_h', x: 14.0, y: 25.2 },
    { kind: 'fence_h', x: 15.0, y: 25.2 },
    { kind: 'fence_h', x: 38.0, y: 19.4 },
    { kind: 'fence_h', x: 39.0, y: 19.4 },
    // Fen ruins, stumps & fallen trunks
    { kind: 'ruin_pillar', x: 19.2, y: 15.4 },
    { kind: 'ruin_pillar', x: 43.2, y: 17.2 },
    { kind: 'fallen_log', x: 35.4, y: 28.4 },
    { kind: 'stump', x: 12.2, y: 18.2 },
    { kind: 'stump', x: 52.2, y: 19.2 },
    // Twilight ferns & pale bog flowers (ground layer — walkable)
    { kind: 'fern', x: 10.0, y: 25.0, groundLayer: true },
    { kind: 'fern', x: 31.0, y: 16.0, groundLayer: true },
    { kind: 'fern', x: 44.0, y: 27.0, groundLayer: true },
    { kind: 'fern', x: 56.0, y: 25.0, groundLayer: true },
    { kind: 'flowers_blue', x: 21.0, y: 15.0, groundLayer: true },
    { kind: 'flowers_blue', x: 48.0, y: 29.0, groundLayer: true }
  ],
  blightwood_glade: [
    // Ancient Stone Sanctum Island braziers & ruined pillars framing the central island (center 38.5, 26.5)
    { kind: 'brazier', x: 33.4, y: 22.6 },
    { kind: 'brazier', x: 44.2, y: 22.6 },
    { kind: 'brazier', x: 33.4, y: 30.8 },
    { kind: 'brazier', x: 44.2, y: 30.8 },
    // Bridgehead lanterns on West, North & East moat bridges
    { kind: 'brazier', x: 21.4, y: 25.2 },
    { kind: 'brazier', x: 21.4, y: 28.4 },
    { kind: 'brazier', x: 37.2, y: 14.4 },
    { kind: 'brazier', x: 40.4, y: 14.4 },
    { kind: 'brazier', x: 55.6, y: 25.2 },
    { kind: 'brazier', x: 55.6, y: 28.4 },
    // North ruined aqueduct pillars & cavern mouth torches (kept clear of lair exit landing at 58,15)
    { kind: 'ruin_pillar', x: 25.4, y: 7.4 },
    { kind: 'ruin_pillar', x: 43.4, y: 7.4 },
    { kind: 'brazier', x: 57.0, y: 13.6 },
    { kind: 'brazier', x: 62.6, y: 13.6 },
    // Dark fen ferns & roots (ground layer — walkable)
    { kind: 'fern', x: 10.0, y: 22.0, groundLayer: true },
    { kind: 'fern', x: 16.0, y: 35.0, groundLayer: true },
    { kind: 'fern', x: 52.0, y: 12.0, groundLayer: true },
    { kind: 'fern', x: 64.0, y: 30.0, groundLayer: true },
    { kind: 'fern', x: 32.0, y: 42.0, groundLayer: true }
  ],
  valenhold_hall: [
    // North Indoor Grand Tavern Kitchen — spice shelves, pantry crates & oak ale-tap keg racks!
    { kind: 'herb_shelf', x: 2.0, y: 1.8 },
    { kind: 'supply_crates', x: 3.3, y: 2.2 },
    { kind: 'supply_crates', x: 11.7, y: 2.2 },
    { kind: 'herb_shelf', x: 13.0, y: 1.8 },
    { kind: 'ale_keg_rack', x: 1.5, y: 4.1 },
    { kind: 'ale_keg_rack', x: 13.5, y: 4.1 },
    // South Tavern Dining Hall — banquet tables flanked with cushioned oak tavern stools, hearth barrels & standing clock
    { kind: 'banquet_table', x: 3.4, y: 7.1 },
    { kind: 'tavern_stool', x: 2.1, y: 7.2 },
    { kind: 'tavern_stool', x: 3.4, y: 6.0 },
    { kind: 'banquet_table', x: 11.6, y: 7.1 },
    { kind: 'tavern_stool', x: 12.9, y: 7.2 },
    { kind: 'tavern_stool', x: 11.6, y: 6.0 },
    { kind: 'barrel_cluster', x: 1.5, y: 9.4 },
    { kind: 'grandfather_clock', x: 13.6, y: 9.2 },
    { kind: 'brazier', x: 2.5, y: 5.2 },
    { kind: 'brazier', x: 12.5, y: 5.2 },
    { kind: 'brazier', x: 5.2, y: 9.3 },
    { kind: 'brazier', x: 9.8, y: 9.3 }
  ],
  valenhold_sanctuary: [
    // Botanical apothecary herb racks, remedy reference tomes, west mortar wing, recovery cots & clear East Alchemy Alcove (16x12)
    { kind: 'herb_shelf', x: 1.8, y: 1.8 },
    { kind: 'bookshelf', x: 3.4, y: 1.8 },
    { kind: 'bookshelf', x: 12.2, y: 1.8 },
    { kind: 'herb_shelf', x: 13.8, y: 1.8 },
    { kind: 'apothecary_bench', x: 1.8, y: 4.2 },
    { kind: 'apothecary_bench', x: 13.8, y: 3.6 },
    { kind: 'apothecary_cot', x: 1.8, y: 7.6 },
    { kind: 'town_bench', x: 3.6, y: 9.6 },
    { kind: 'town_bench', x: 12.0, y: 9.6 },
    { kind: 'barrel_cluster', x: 13.8, y: 9.4 },
    { kind: 'marble_planter', x: 5.4, y: 9.6 },
    { kind: 'marble_planter', x: 10.2, y: 9.6 },
    { kind: 'brazier', x: 5.4, y: 2.0 },
    { kind: 'brazier', x: 10.2, y: 2.0 }
  ],
  valenhold_shop: [
    // Stocked provisioner storeroom crates, potion & herb cabinet, vault strongbox & bookkeeping ledger behind the counter (16x12)
    { kind: 'supply_crates', x: 1.8, y: 1.8 },
    { kind: 'flour_sack_stack', x: 3.2, y: 1.9 },
    { kind: 'herb_shelf', x: 7.5, y: 1.5 },
    { kind: 'coin_chest', x: 11.2, y: 1.8 },
    { kind: 'supply_crates', x: 13.4, y: 1.8 },
    { kind: 'ledger_desk', x: 13.0, y: 3.3 },
    // Continuous warm honey-oak sales counter anchored by a gleaming brass cash register centerpiece!
    { kind: 'shop_counter', x: 2.5, y: 4.4 },
    { kind: 'shop_counter', x: 3.5, y: 4.4 },
    { kind: 'shop_counter', x: 4.5, y: 4.4 },
    { kind: 'shop_counter', x: 5.5, y: 4.4 },
    { kind: 'shop_counter', x: 6.5, y: 4.4 },
    { kind: 'shop_register_counter', x: 7.5, y: 4.4 },
    { kind: 'shop_counter', x: 8.5, y: 4.4 },
    { kind: 'shop_counter', x: 9.5, y: 4.4 },
    { kind: 'shop_counter', x: 10.5, y: 4.4 },
    { kind: 'shop_counter', x: 11.5, y: 4.4 },
    { kind: 'shop_counter', x: 12.5, y: 4.4 },
    // West merchandise display racks & East Jeweler Nook framing (completely clear of crafting bench at 12,7!)
    { kind: 'shop_display_rack', x: 1.6, y: 3.6 },
    { kind: 'shop_display_rack', x: 2.2, y: 6.4 },
    { kind: 'shop_display_rack', x: 3.8, y: 6.4 },
    { kind: 'barrel_cluster', x: 1.8, y: 9.4 },
    { kind: 'barrel_cluster', x: 13.8, y: 9.6 },
    { kind: 'marble_planter', x: 5.4, y: 9.6 },
    { kind: 'marble_planter', x: 10.0, y: 9.6 },
    { kind: 'brazier', x: 3.6, y: 9.4 },
    { kind: 'brazier', x: 14.0, y: 5.8 }
  ],
  valenhold_bakery: [
    // Brick dome bread ovens, stacked wheat-flour sacks, kneading benches, glass pastry display cases & cozy cafe benches
    { kind: 'bakery_oven', x: 2.5, y: 2.0 },
    { kind: 'bakery_oven', x: 12.5, y: 2.0 },
    { kind: 'flour_sack_stack', x: 10.3, y: 2.0 },
    { kind: 'flour_sack_stack', x: 1.5, y: 3.6 },
    { kind: 'dough_table', x: 2.8, y: 5.0 },
    { kind: 'dough_table', x: 12.2, y: 5.0 },
    { kind: 'pastry_display_case', x: 2.2, y: 7.4 },
    { kind: 'pastry_display_case', x: 3.6, y: 7.4 },
    { kind: 'pastry_display_case', x: 11.4, y: 7.4 },
    { kind: 'pastry_display_case', x: 12.8, y: 7.4 },
    { kind: 'town_bench', x: 2.6, y: 9.6 },
    { kind: 'town_bench', x: 12.4, y: 9.6 },
    { kind: 'marble_planter', x: 5.4, y: 9.6 },
    { kind: 'marble_planter', x: 9.6, y: 9.6 },
    { kind: 'brazier', x: 4.4, y: 9.2 },
    { kind: 'brazier', x: 10.6, y: 9.2 }
  ],
  meadows_old_mill: [
    // Grinding stone millwheel, overflowing burlap wheat-flour sacks, sorting bench & grain barrels (clear of Torn Sacks 4,4 & Loose Board 11,5)
    { kind: 'millstone_wheel', x: 7.0, y: 2.8 },
    { kind: 'flour_sack_stack', x: 1.8, y: 2.0 },
    { kind: 'flour_sack_stack', x: 3.0, y: 2.0 },
    { kind: 'flour_sack_stack', x: 11.8, y: 2.0 },
    { kind: 'dough_table', x: 10.3, y: 2.9 },
    { kind: 'barrel_cluster', x: 2.0, y: 7.8 },
    { kind: 'flour_sack_stack', x: 12.0, y: 7.8 },
    { kind: 'supply_crates', x: 10.6, y: 7.8 },
    { kind: 'brazier', x: 4.4, y: 8.1 },
    { kind: 'brazier', x: 9.6, y: 8.1 }
  ],
  briarwood_chapel: [
    // Weathered stone nave pews, moss-cracked pillars & sanctuary braziers (central aisle clear for Ward Brazier 7,6, Malrik 7,4 & Reliquary 7,2)
    { kind: 'ruin_pillar', x: 2.0, y: 2.2 },
    { kind: 'ruin_pillar', x: 12.0, y: 2.2 },
    { kind: 'ruin_pillar', x: 2.0, y: 9.4 },
    { kind: 'ruin_pillar', x: 12.0, y: 9.4 },
    { kind: 'brazier', x: 4.4, y: 2.2 },
    { kind: 'brazier', x: 9.6, y: 2.2 },
    { kind: 'chapel_pew', x: 2.8, y: 4.6 },
    { kind: 'chapel_pew', x: 2.8, y: 6.4 },
    { kind: 'chapel_pew', x: 2.8, y: 8.2 },
    { kind: 'chapel_pew', x: 11.2, y: 4.6 },
    { kind: 'chapel_pew', x: 11.2, y: 6.4 },
    { kind: 'chapel_pew', x: 11.2, y: 8.2 }
  ],
  valenhold_salon: [
    // Gilt royal vanity mirrors, plush velvet styling chairs, colorful silk bolt racks, tailor mannequins & boutique palms
    { kind: 'vanity_mirror', x: 6.5, y: 1.6 },
    { kind: 'vanity_mirror', x: 2.8, y: 1.9 },
    { kind: 'vanity_mirror', x: 10.2, y: 1.9 },
    { kind: 'styling_chair', x: 2.8, y: 3.1 },
    { kind: 'styling_chair', x: 10.2, y: 3.1 },
    { kind: 'fabric_bolt_rack', x: 1.6, y: 5.1 },
    { kind: 'fabric_bolt_rack', x: 11.4, y: 5.1 },
    { kind: 'tailor_mannequin', x: 1.8, y: 7.5 },
    { kind: 'tailor_mannequin', x: 11.2, y: 7.5 },
    { kind: 'town_bench', x: 3.6, y: 8.7 },
    { kind: 'town_bench', x: 9.4, y: 8.7 },
    { kind: 'marble_planter', x: 4.8, y: 8.7 },
    { kind: 'marble_planter', x: 8.2, y: 8.7 },
    { kind: 'brazier', x: 4.6, y: 2.1 },
    { kind: 'brazier', x: 8.4, y: 2.1 }
  ],
  valenhold_wizard_tower: [
    // Luminous starlit summoning circle inlaid directly on Archmage Selene's central dais (16x12 — ground layer, walkable!)
    { kind: 'arcane_circle', x: 6.5, y: 3.5, groundLayer: true, scaleTiles: 3 },
    // Floating sapphire mana crystals flanking Archmage Selene & the East Enchanting Dais (12, 6)
    { kind: 'arcane_crystal', x: 4.8, y: 2.1 },
    { kind: 'arcane_crystal', x: 10.8, y: 2.1 },
    { kind: 'arcane_crystal', x: 4.8, y: 8.8 },
    { kind: 'arcane_crystal', x: 11.0, y: 5.0 },
    { kind: 'arcane_crystal', x: 14.0, y: 5.0 },
    { kind: 'brass_globe', x: 2.8, y: 9.2 },
    { kind: 'brass_globe', x: 13.8, y: 9.2 },
    // West Arcane Study lectern & stacked libraries (East Enchanting Altar stays open on its own dais!)
    { kind: 'spell_pedestal', x: 2.8, y: 5.4 },
    { kind: 'bookshelf', x: 1.8, y: 2.0 },
    { kind: 'bookshelf', x: 13.8, y: 2.0 },
    { kind: 'bookshelf', x: 1.8, y: 7.6 },
    { kind: 'marble_planter', x: 5.4, y: 9.8 },
    { kind: 'marble_planter', x: 10.2, y: 9.8 },
    { kind: 'herb_shelf', x: 7.5, y: 1.3 }
  ],
  valenhold_knight_fortress: [
    // Gleaming plate armor stands & crimson Valenhold banners
    { kind: 'shield_banner', x: 5.5, y: 1.4 },
    { kind: 'shield_banner', x: 9.5, y: 1.4 },
    { kind: 'knight_armor_stand', x: 4.2, y: 2.4 },
    { kind: 'knight_armor_stand', x: 10.8, y: 2.4 },
    { kind: 'knight_armor_stand', x: 4.2, y: 8.6 },
    { kind: 'knight_armor_stand', x: 10.8, y: 8.6 },
    // Strategic war tables, forged steel racks, armory casks & briefing benches
    { kind: 'war_table', x: 2.2, y: 5.4 },
    { kind: 'war_table', x: 12.8, y: 5.4 },
    { kind: 'weapon_rack', x: 1.4, y: 2.2 },
    { kind: 'weapon_rack', x: 13.6, y: 2.2 },
    { kind: 'barrel_cluster', x: 1.6, y: 9.6 },
    { kind: 'barrel_cluster', x: 13.4, y: 9.6 },
    { kind: 'town_bench', x: 3.0, y: 9.6 },
    { kind: 'town_bench', x: 12.0, y: 9.6 },
    // Roaring iron fortress braziers
    { kind: 'brazier', x: 5.5, y: 4.5 },
    { kind: 'brazier', x: 9.5, y: 4.5 },
    { kind: 'brazier', x: 5.5, y: 9.0 },
    { kind: 'brazier', x: 9.5, y: 9.0 }
  ],
  valenhold_archery_tower: [
    // Indoor bullseye straw targets along the north firing line (16x12)
    { kind: 'archery_target', x: 3.5, y: 1.9 },
    { kind: 'archery_target', x: 11.5, y: 1.9 },
    // Ashwood recurve bow & quiver racks along far side walls (clear of West Bowyer Alcove Fletching Bench at 3,7)
    { kind: 'bow_rack', x: 1.6, y: 3.2 },
    { kind: 'bow_rack', x: 13.4, y: 3.2 },
    { kind: 'bow_rack', x: 1.6, y: 7.4 },
    { kind: 'bow_rack', x: 13.4, y: 7.4 },
    // Quiver barrels, hunting charts & warm tower braziers (central aisle 7..8 completely open!)
    { kind: 'barrel_cluster', x: 11.8, y: 9.4 },
    { kind: 'bookshelf', x: 13.6, y: 9.6 },
    { kind: 'supply_crates', x: 1.8, y: 9.6 },
    { kind: 'brazier', x: 5.4, y: 4.6 },
    { kind: 'brazier', x: 10.2, y: 4.6 }
  ],
  valenhold_pet_sanctuary: [
    // Cozy woven wicker pet beds & feeding bowls inside both sunlit grass playpens (groundLayer so pets curl right inside!)
    { kind: 'pet_bed_nest', x: 2.3, y: 3.9, groundLayer: true },
    { kind: 'pet_bed_nest', x: 3.6, y: 7.3, groundLayer: true },
    { kind: 'pet_bed_nest', x: 11.5, y: 3.9, groundLayer: true },
    { kind: 'pet_bed_nest', x: 12.7, y: 7.3, groundLayer: true },
    // Lush companion playpen flowerbeds & cozy wooden pen rails
    { kind: 'flowers_gold', x: 2.5, y: 5.5, groundLayer: true },
    { kind: 'flowers_blue', x: 3.8, y: 5.0, groundLayer: true },
    { kind: 'flowers_red', x: 11.6, y: 5.4, groundLayer: true },
    { kind: 'flowers_gold', x: 12.8, y: 5.1, groundLayer: true },
    { kind: 'fence_h', x: 2.0, y: 8.9 },
    { kind: 'fence_h', x: 3.0, y: 8.9 },
    { kind: 'fence_h', x: 4.0, y: 8.9 },
    { kind: 'fence_h', x: 11.0, y: 8.9 },
    { kind: 'fence_h', x: 12.0, y: 8.9 },
    { kind: 'fence_h', x: 13.0, y: 8.9 },
    // Companion grooming stations, treat shelves, conservatory palms & warm sanctuary braziers
    { kind: 'pet_grooming_table', x: 5.4, y: 3.6 },
    { kind: 'pet_grooming_table', x: 10.2, y: 3.6 },
    { kind: 'herb_shelf', x: 5.5, y: 1.7 },
    { kind: 'herb_shelf', x: 10.5, y: 1.7 },
    { kind: 'supply_crates', x: 2.0, y: 2.0 },
    { kind: 'supply_crates', x: 13.6, y: 2.0 },
    { kind: 'marble_planter', x: 1.3, y: 9.6 },
    { kind: 'marble_planter', x: 13.7, y: 9.6 },
    { kind: 'brazier', x: 5.6, y: 9.2 },
    { kind: 'brazier', x: 10.4, y: 9.2 }
  ],
  mirrorlake: [
    // Warm dockside street lamps & bait barrels framing Barnaby's Boathouse (wall 39..41, 10..11; door 40,12)
    { kind: 'street_lamp', x: 38.2, y: 12.2 },
    { kind: 'street_lamp', x: 42.4, y: 12.2 },
    { kind: 'barrel_cluster', x: 38.2, y: 10.6 },
    { kind: 'barrel_cluster', x: 42.4, y: 10.6 },
    // Mirrorlake Harbor Pier approach lamps & cargo crates flanking Warden Halden (35,18)
    { kind: 'street_lamp', x: 34.4, y: 16.8 },
    { kind: 'street_lamp', x: 34.4, y: 20.6 },
    { kind: 'supply_crates', x: 36.6, y: 16.6 },
    { kind: 'waymarker', x: 42.2, y: 16.8 },
    // Lakeside Hearth (42,26) & Harbor Watch Cottage (46..48, 24..25) promenade props
    { kind: 'brazier', x: 40.2, y: 26.2 },
    { kind: 'brazier', x: 44.2, y: 26.2 },
    { kind: 'banquet_table', x: 42.4, y: 28.4 },
    { kind: 'town_bench', x: 39.2, y: 28.2 },
    { kind: 'street_lamp', x: 45.2, y: 26.4 },
    { kind: 'street_lamp', x: 49.4, y: 26.4 },
    // South Starlight Charter Boat Pier (14..16, 28..32) lanterns & crates
    { kind: 'street_lamp', x: 13.2, y: 32.8 },
    { kind: 'street_lamp', x: 17.4, y: 32.8 },
    { kind: 'supply_crates', x: 17.8, y: 31.8 },
    // East Valenhold roadhead lamps & dry-shore natural details
    { kind: 'street_lamp', x: 53.2, y: 16.8 },
    { kind: 'street_lamp', x: 53.2, y: 20.6 },
    { kind: 'stump', x: 36.2, y: 4.2 },
    { kind: 'stump', x: 12.2, y: 4.2 },
    { kind: 'rock', x: 5.0, y: 5.2 },
    { kind: 'rock', x: 22.2, y: 3.4 },
    { kind: 'rock', x: 49.8, y: 33.2 },
    // Lush lakeside wildflowers & ferns (ground layer — strictly on dry shore)
    { kind: 'flowers_blue', x: 37.5, y: 7.5, groundLayer: true },
    { kind: 'flowers_gold', x: 45.2, y: 11.2, groundLayer: true },
    { kind: 'flowers_red', x: 39.2, y: 31.2, groundLayer: true },
    { kind: 'flowers_blue', x: 23.5, y: 35.2, groundLayer: true },
    { kind: 'flowers_gold', x: 13.6, y: 6.4, groundLayer: true },
    { kind: 'flowers_blue', x: 8.4, y: 6.8, groundLayer: true },
    { kind: 'fern', x: 4.2, y: 14.5, groundLayer: true },
    { kind: 'fern', x: 19.5, y: 34.4, groundLayer: true },
    { kind: 'fern', x: 49.5, y: 21.4, groundLayer: true },
    { kind: 'fern', x: 35.5, y: 34.8, groundLayer: true }
  ],
  whisperwood: [
    // Woodland arbor archway framing the north trailhead to Highland Watch (2-tile road x=32..33)
    { kind: 'grove_arbor_arch', x: 32.5, y: 8.5, spanTiles: 3.2 },
    // Forester Rowan's sunlit logging camp around (35, 21)
    { kind: 'hunter_tent', x: 31.2, y: 19.4 },
    { kind: 'brazier', x: 38.6, y: 19.4 },
    { kind: 'brazier', x: 31.8, y: 23.2 },
    { kind: 'brazier', x: 38.6, y: 23.2 },
    { kind: 'banquet_table', x: 37.8, y: 21.4 },
    { kind: 'barrel_cluster', x: 32.2, y: 21.6 },
    { kind: 'waymarker', x: 35.8, y: 24.4 },
    { kind: 'weapon_rack', x: 38.6, y: 20.4 },
    // Lanterns marking Whisperwood Silver Stream (x=43..45) footbridges & NE Deep Mines trailhead
    { kind: 'brazier', x: 50.2, y: 3.2 },
    { kind: 'brazier', x: 55.2, y: 3.2 },
    { kind: 'brazier', x: 41.8, y: 25.2 },
    { kind: 'brazier', x: 46.8, y: 25.2 },
    { kind: 'brazier', x: 41.8, y: 11.2 },
    { kind: 'brazier', x: 46.8, y: 11.2 },
    { kind: 'brazier', x: 41.8, y: 36.2 },
    { kind: 'brazier', x: 46.8, y: 36.2 },
    // Mossy fallen timber logs, chopped stumps & forest boulders
    { kind: 'fallen_log', x: 15.2, y: 25.2 },
    { kind: 'fallen_log', x: 52.4, y: 22.2 },
    { kind: 'fallen_log', x: 50.4, y: 34.4 },
    { kind: 'stump', x: 18.2, y: 19.0 },
    { kind: 'stump', x: 25.4, y: 17.2 },
    { kind: 'stump', x: 27.2, y: 31.0 },
    { kind: 'stump', x: 50.4, y: 19.6 },
    { kind: 'stump', x: 58.2, y: 17.2 },
    { kind: 'rock', x: 12.8, y: 9.4 },
    { kind: 'rock', x: 22.5, y: 8.2 },
    { kind: 'rock', x: 50.4, y: 12.2 },
    { kind: 'rock', x: 58.4, y: 29.0 },
    // Forest wildflowers & lush woodland ferns (ground layer — walkable)
    { kind: 'flowers_gold', x: 26.5, y: 20.8, groundLayer: true },
    { kind: 'flowers_blue', x: 36.5, y: 27.8, groundLayer: true },
    { kind: 'flowers_red', x: 29.5, y: 34.4, groundLayer: true },
    { kind: 'flowers_gold', x: 17.4, y: 16.5, groundLayer: true },
    { kind: 'flowers_blue', x: 10.5, y: 26.5, groundLayer: true },
    { kind: 'fern', x: 39.2, y: 15.5, groundLayer: true },
    { kind: 'fern', x: 48.5, y: 28.5, groundLayer: true },
    { kind: 'fern', x: 56.2, y: 28.5, groundLayer: true },
    { kind: 'fern', x: 19.5, y: 31.5, groundLayer: true }
  ],
  highland_watch: [
    // Alpine Timberline Watchpost Cottage (wall 27..29, 18..19) braziers, crates & waymarkers
    { kind: 'brazier', x: 26.2, y: 20.6 },
    { kind: 'brazier', x: 30.6, y: 20.6 },
    { kind: 'supply_crates', x: 26.2, y: 18.6 },
    { kind: 'barrel_cluster', x: 30.6, y: 18.6 },
    { kind: 'waymarker', x: 31.6, y: 21.8 },
    // Cascade Creek (y=28..29) bridgehead lanterns
    { kind: 'brazier', x: 30.8, y: 27.2 },
    { kind: 'brazier', x: 35.4, y: 27.2 },
    { kind: 'brazier', x: 15.2, y: 27.2 },
    { kind: 'brazier', x: 48.2, y: 27.2 },
    // Alpine ruins, fallen pine trunks & rocky ridge boulders
    { kind: 'ruin_pillar', x: 18.2, y: 14.2 },
    { kind: 'ruin_pillar', x: 46.2, y: 14.2 },
    { kind: 'fallen_log', x: 13.4, y: 34.4 },
    { kind: 'fallen_log', x: 51.4, y: 34.4 },
    { kind: 'rock', x: 11.2, y: 10.4 },
    { kind: 'rock', x: 54.2, y: 10.4 },
    { kind: 'rock', x: 22.2, y: 37.2 },
    { kind: 'rock', x: 43.2, y: 37.2 },
    // Highland wildflowers & alpine ferns (ground layer — walkable)
    { kind: 'flowers_blue', x: 24.0, y: 23.0, groundLayer: true },
    { kind: 'flowers_gold', x: 38.0, y: 23.0, groundLayer: true },
    { kind: 'fern', x: 16.0, y: 22.0, groundLayer: true },
    { kind: 'fern', x: 48.0, y: 22.0, groundLayer: true },
    { kind: 'fern', x: 26.0, y: 34.0, groundLayer: true },
    { kind: 'fern', x: 39.0, y: 34.0, groundLayer: true }
  ],
  meadows: [
    // Heartland Agility Park (Lv.1 Runner's Trail at 15,20 / 22,20 / 18,15) trailhead waymarker, arbor arch & flush spectator fences
    { kind: 'waymarker', x: 13.4, y: 22.6 },
    { kind: 'fence_h', x: 14.0, y: 13.2 },
    { kind: 'fence_h', x: 15.0, y: 13.2 },
    { kind: 'fence_h', x: 16.0, y: 13.2 },
    { kind: 'grove_arbor_arch', x: 18.0, y: 13.18, spanTiles: 3.16 },
    { kind: 'fence_h', x: 20.0, y: 13.2 },
    { kind: 'fence_h', x: 21.0, y: 13.2 },
    { kind: 'fence_h', x: 22.0, y: 13.2 },
    // Old Millhouse Crossroads Plaza (building wall 30..32, 23..24; door 31,25)
    { kind: 'brazier', x: 29.0, y: 26.2 },
    { kind: 'brazier', x: 34.2, y: 26.2 },
    { kind: 'barrel_cluster', x: 33.8, y: 24.2 },
    { kind: 'hunter_tent', x: 35.6, y: 26.6 },
    { kind: 'waymarker', x: 27.6, y: 26.8 },
    { kind: 'banquet_table', x: 27.8, y: 23.6 },
    // Ancient Watchtower Ruins framing Old Mill Cellar (38, 18)
    { kind: 'ruin_pillar', x: 35.2, y: 17.6 },
    { kind: 'ruin_pillar', x: 42.4, y: 17.6 },
    { kind: 'brazier', x: 36.2, y: 19.6 },
    { kind: 'brazier', x: 40.6, y: 19.6 },
    // Sunlit Brook (x=47..50) King's Road bridge lanterns & South Quarry fork waymarker
    { kind: 'brazier', x: 45.6, y: 27.0 },
    { kind: 'brazier', x: 51.8, y: 27.0 },
    { kind: 'waymarker', x: 18.6, y: 49.4 },
    { kind: 'brazier', x: 14.8, y: 52.4 },
    { kind: 'brazier', x: 19.2, y: 52.4 },
    // East Meadow ruins, mossy logs, stumps & boulders
    { kind: 'ruin_pillar', x: 65.2, y: 42.2 },
    { kind: 'ruin_pillar', x: 68.4, y: 45.4 },
    { kind: 'fallen_log', x: 11.5, y: 31.2 },
    { kind: 'fallen_log', x: 56.5, y: 36.2 },
    { kind: 'fallen_log', x: 61.2, y: 15.2 },
    { kind: 'stump', x: 21.2, y: 25.2 },
    { kind: 'stump', x: 29.2, y: 33.2 },
    { kind: 'stump', x: 54.2, y: 22.2 },
    { kind: 'stump', x: 64.2, y: 31.2 },
    { kind: 'rock', x: 10.2, y: 24.2 },
    { kind: 'rock', x: 31.2, y: 12.2 },
    { kind: 'rock', x: 59.2, y: 21.2 },
    { kind: 'rock', x: 67.2, y: 37.2 },
    // Curated meadow wildflower patches & clover ferns (ground layer — walkable)
    { kind: 'flowers_gold', x: 8.5, y: 26.5, groundLayer: true },
    { kind: 'flowers_blue', x: 14.5, y: 26.8, groundLayer: true },
    { kind: 'flowers_red', x: 24.5, y: 30.5, groundLayer: true },
    { kind: 'flowers_blue', x: 40.5, y: 32.5, groundLayer: true },
    { kind: 'flowers_gold', x: 28.5, y: 16.5, groundLayer: true },
    { kind: 'flowers_blue', x: 53.5, y: 25.5, groundLayer: true },
    { kind: 'flowers_gold', x: 63.5, y: 17.5, groundLayer: true },
    { kind: 'flowers_blue', x: 55.5, y: 41.5, groundLayer: true },
    { kind: 'fern', x: 20.5, y: 43.5, groundLayer: true },
    { kind: 'fern', x: 33.5, y: 39.5, groundLayer: true },
    { kind: 'fern', x: 42.5, y: 36.5, groundLayer: true },
    { kind: 'fern', x: 10.5, y: 33.5, groundLayer: true }
  ],
  meadows_quarry: [
    // North Quarry Gateway timber arch & Foreman's Shack yard (wall 28..30, 12..13)
    { kind: 'mine_timber_arch', x: 35.0, y: 5.2, spanTiles: 3.3 },
    { kind: 'brazier', x: 27.2, y: 14.6 },
    { kind: 'brazier', x: 31.6, y: 14.6 },
    { kind: 'coal_bin', x: 26.6, y: 12.6 },
    { kind: 'ingot_stack', x: 32.0, y: 12.6 },
    { kind: 'supply_crates', x: 27.0, y: 16.2 },
    { kind: 'waymarker', x: 32.6, y: 15.8 },
    // Quarry floor minecart haulage rails & loaded carts
    { kind: 'mine_rail_h', x: 18.0, y: 22.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 19.0, y: 22.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 20.0, y: 22.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 21.0, y: 22.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 46.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 47.0, y: 24.5, groundLayer: true },
    { kind: 'mine_rail_h', x: 48.0, y: 24.5, groundLayer: true },
    { kind: 'ore_minecart', x: 19.4, y: 22.4 },
    { kind: 'ore_minecart', x: 47.2, y: 24.4 },
    { kind: 'coal_bin', x: 16.4, y: 31.2 },
    { kind: 'barrel_cluster', x: 52.4, y: 18.2 },
    { kind: 'brazier', x: 33.4, y: 3.4 },
    { kind: 'brazier', x: 36.8, y: 3.4 },
    { kind: 'brazier', x: 64.4, y: 22.8 },
    { kind: 'brazier', x: 64.4, y: 26.8 },
    // Scrub quarry wildflowers & boulders
    { kind: 'rock', x: 11.2, y: 12.2 },
    { kind: 'rock', x: 58.2, y: 11.2 },
    { kind: 'rock', x: 55.2, y: 38.2 },
    { kind: 'fern', x: 14.0, y: 18.0, groundLayer: true },
    { kind: 'fern', x: 42.0, y: 36.0, groundLayer: true },
    { kind: 'flowers_gold', x: 24.0, y: 38.0, groundLayer: true }
  ],
  briarwood_thicket: [
    // Ranger Kaelen's Frontier Camp & King's Road Outpost around (38, 25)
    { kind: 'brazier', x: 35.4, y: 23.4 },
    { kind: 'brazier', x: 41.2, y: 23.4 },
    { kind: 'brazier', x: 35.4, y: 27.6 },
    { kind: 'brazier', x: 41.2, y: 27.6 },
    { kind: 'hunter_tent', x: 41.6, y: 24.8 },
    { kind: 'waymarker', x: 35.0, y: 25.0 },
    { kind: 'barrel_cluster', x: 40.6, y: 26.6 },
    { kind: 'bow_rack', x: 39.8, y: 23.0 },
    // Shaded Woodland Spring (23..26, 17..21) lanterns & reserved Lv.12 Treetop Clearing marker (48..62, 10..16)
    { kind: 'brazier', x: 22.2, y: 22.6 },
    { kind: 'brazier', x: 27.6, y: 22.6 },
    { kind: 'waymarker', x: 48.6, y: 17.4 },
    { kind: 'ruin_pillar', x: 58.4, y: 35.4 },
    { kind: 'ruin_pillar', x: 62.4, y: 39.4 },
    // Deep woodland fallen trunks, boulders & weathered stumps
    { kind: 'fallen_log', x: 13.2, y: 16.4 },
    { kind: 'fallen_log', x: 46.2, y: 21.2 },
    { kind: 'fallen_log', x: 50.2, y: 35.2 },
    { kind: 'rock', x: 56.2, y: 9.4 },
    { kind: 'rock', x: 68.2, y: 16.4 },
    { kind: 'rock', x: 47.2, y: 32.2 },
    { kind: 'stump', x: 14.2, y: 22.4 },
    { kind: 'stump', x: 21.2, y: 34.4 },
    { kind: 'stump', x: 45.2, y: 27.2 },
    { kind: 'stump', x: 58.2, y: 27.4 },
    // Shaded woodland ferns & moonlit blossoms (ground layer — walkable)
    { kind: 'fern', x: 11.5, y: 25.5, groundLayer: true },
    { kind: 'fern', x: 21.5, y: 31.5, groundLayer: true },
    { kind: 'fern', x: 31.5, y: 31.5, groundLayer: true },
    { kind: 'fern', x: 42.5, y: 31.5, groundLayer: true },
    { kind: 'fern', x: 47.5, y: 18.5, groundLayer: true },
    { kind: 'flowers_blue', x: 54.5, y: 23.5, groundLayer: true },
    { kind: 'flowers_blue', x: 64.5, y: 29.5, groundLayer: true },
    { kind: 'fern', x: 46.5, y: 42.5, groundLayer: true },
    { kind: 'fern', x: 22.5, y: 42.5, groundLayer: true },
    { kind: 'flowers_red', x: 67.5, y: 37.5, groundLayer: true }
  ],
  briarwood_chapel_grounds: [
    // Briarwood Ruined Chapel forecourt (wall 32..34, 12..13; door 33,14)
    { kind: 'brazier', x: 31.2, y: 14.8 },
    { kind: 'brazier', x: 35.6, y: 14.8 },
    { kind: 'ruin_pillar', x: 30.2, y: 16.8 },
    { kind: 'ruin_pillar', x: 36.6, y: 16.8 },
    // Spider Hollow cavern mouth torches (portal at 49,15)
    { kind: 'brazier', x: 47.4, y: 16.4 },
    { kind: 'brazier', x: 51.4, y: 16.4 },
    // South Guarded Frontier Gate -> Era 2 Goblin Outpost (portal at 42,48)
    { kind: 'ruin_arch', x: 43.0, y: 45.6, spanTiles: 3.4 },
    { kind: 'shield_banner', x: 40.4, y: 46.2 },
    { kind: 'shield_banner', x: 45.6, y: 46.2 },
    { kind: 'brazier', x: 40.4, y: 47.6 },
    { kind: 'brazier', x: 45.6, y: 47.6 },
    { kind: 'waymarker', x: 40.0, y: 43.6 },
    // Ancient Standing Stones SW clearing
    { kind: 'ruin_pillar', x: 16.2, y: 34.2 },
    { kind: 'ruin_pillar', x: 22.2, y: 34.2 },
    { kind: 'ruin_pillar', x: 19.2, y: 39.2 },
    { kind: 'fallen_log', x: 14.2, y: 19.4 },
    { kind: 'fallen_log', x: 58.2, y: 33.4 },
    // Woodland ferns & blossoms (ground layer — walkable)
    { kind: 'fern', x: 12.0, y: 27.0, groundLayer: true },
    { kind: 'fern', x: 26.0, y: 28.0, groundLayer: true },
    { kind: 'fern', x: 54.0, y: 22.0, groundLayer: true },
    { kind: 'flowers_blue', x: 19.0, y: 36.5, groundLayer: true },
    { kind: 'flowers_red', x: 61.0, y: 28.0, groundLayer: true }
  ],
  mirrorlake_boathouse: [
    // Authentic lakeside tackle cabin: crossed oars & hanging fishing nets, bait shelves, iced lake-trout crates & rod-mending bench!
    { kind: 'oar_net_rack', x: 1.8, y: 2.0 },
    { kind: 'oar_net_rack', x: 13.2, y: 2.0 },
    { kind: 'supply_crates', x: 3.1, y: 2.0 },
    { kind: 'herb_shelf', x: 5.4, y: 1.7 },
    { kind: 'herb_shelf', x: 10.6, y: 1.7 },
    // Iced silver trout crates & Finn's waxed rod-making workbench
    { kind: 'fish_ice_crate', x: 3.2, y: 4.6 },
    { kind: 'fish_ice_crate', x: 12.4, y: 4.6 },
    { kind: 'workbench_tools', x: 12.4, y: 6.4 },
    // Tarred bait barrels, nautical fishing almanac shelf, wooden bench & warm stove braziers
    { kind: 'barrel_cluster', x: 2.1, y: 9.4 },
    { kind: 'bookshelf', x: 13.6, y: 8.2 },
    { kind: 'barrel_cluster', x: 13.4, y: 9.5 },
    { kind: 'town_bench', x: 11.4, y: 9.5 },
    { kind: 'brazier', x: 5.8, y: 4.1 },
    { kind: 'brazier', x: 10.2, y: 4.1 },
    { kind: 'brazier', x: 5.8, y: 9.3 },
    { kind: 'brazier', x: 10.2, y: 9.3 }
  ],
  valenhold_library: [
    // Floor-to-ceiling illuminated archive bookshelves lining the Grand Library & framing Archivist Aldous
    { kind: 'bookshelf', x: 2.0, y: 1.6 },
    { kind: 'bookshelf', x: 4.0, y: 1.6 },
    { kind: 'bookshelf', x: 7.0, y: 1.5 },
    { kind: 'bookshelf', x: 8.2, y: 1.5 },
    { kind: 'bookshelf', x: 12.0, y: 1.6 },
    { kind: 'bookshelf', x: 14.0, y: 1.6 },
    { kind: 'bookshelf', x: 1.5, y: 4.5 },
    { kind: 'bookshelf', x: 1.5, y: 7.4 },
    { kind: 'bookshelf', x: 14.5, y: 4.5 },
    { kind: 'bookshelf', x: 14.5, y: 7.4 },
    // Illuminated Bestiary codex pedestals & archive scribe desks flanking Archivist Aldous
    { kind: 'spell_pedestal', x: 5.4, y: 3.8 },
    { kind: 'spell_pedestal', x: 10.6, y: 3.8 },
    { kind: 'ledger_desk', x: 3.3, y: 3.2 },
    { kind: 'ledger_desk', x: 12.7, y: 3.2 },
    // Quiet oak scholar reading tables & illuminated brass cartography globes flanking the central carpet
    { kind: 'study_table', x: 3.6, y: 6.3 },
    { kind: 'study_table', x: 11.8, y: 6.3 },
    { kind: 'brass_globe', x: 5.9, y: 6.0 },
    { kind: 'brass_globe', x: 9.5, y: 6.0 },
    // Reading benches, stately grandfather clock, conservatory planters & warm reading braziers
    { kind: 'marble_planter', x: 1.5, y: 9.5 },
    { kind: 'town_bench', x: 3.2, y: 9.5 },
    { kind: 'town_bench', x: 11.8, y: 9.5 },
    { kind: 'grandfather_clock', x: 14.1, y: 9.4 },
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
  ],
  lair_slime_crack: [
    { kind: 'arcane_crystal', x: 5.2, y: 2.2 },
    { kind: 'arcane_crystal', x: 16.0, y: 2.2 },
    { kind: 'rock', x: 2.2, y: 12.6 },
    { kind: 'rock', x: 19.0, y: 12.6 },
    { kind: 'brazier', x: 8.6, y: 13.4 },
    { kind: 'brazier', x: 12.4, y: 13.4 },
    { kind: 'fern', x: 3.0, y: 7.4, groundLayer: true },
    { kind: 'fern', x: 18.2, y: 7.4, groundLayer: true }
  ],
  lair_mill_cellar: [
    { kind: 'supply_crates', x: 2.0, y: 2.0 },
    { kind: 'supply_crates', x: 3.2, y: 2.0 },
    { kind: 'supply_crates', x: 16.0, y: 2.0 },
    { kind: 'supply_crates', x: 17.2, y: 2.0 },
    { kind: 'coin_chest', x: 9.5, y: 1.8 },
    { kind: 'brazier', x: 6.2, y: 2.2 },
    { kind: 'brazier', x: 13.0, y: 2.2 },
    { kind: 'brazier', x: 7.4, y: 12.4 },
    { kind: 'brazier', x: 11.6, y: 12.4 }
  ],
  lair_whisper_hollow: [
    { kind: 'stump', x: 2.2, y: 7.2 },
    { kind: 'stump', x: 17.0, y: 7.2 },
    { kind: 'rock', x: 2.4, y: 11.8 },
    { kind: 'rock', x: 16.8, y: 11.8 },
    { kind: 'brazier', x: 7.6, y: 12.4 },
    { kind: 'brazier', x: 11.4, y: 12.4 },
    { kind: 'fern', x: 3.4, y: 9.2, groundLayer: true },
    { kind: 'flowers_blue', x: 15.6, y: 5.6, groundLayer: true }
  ],
  lair_prospector_shaft: [
    { kind: 'mine_rail_h', x: 8.0, y: 11.0, groundLayer: true },
    { kind: 'mine_rail_h', x: 9.0, y: 11.0, groundLayer: true },
    { kind: 'mine_rail_h', x: 12.0, y: 11.0, groundLayer: true },
    { kind: 'mine_rail_h', x: 13.0, y: 11.0, groundLayer: true },
    { kind: 'ore_minecart', x: 2.4, y: 12.4 },
    { kind: 'coal_bin', x: 18.6, y: 12.4 },
    { kind: 'ingot_stack', x: 18.6, y: 8.8 },
    { kind: 'mine_timber_arch', x: 10.5, y: 13.4, spanTiles: 3.4 },
    { kind: 'brazier', x: 8.2, y: 13.8 },
    { kind: 'brazier', x: 12.8, y: 13.8 }
  ],
  lair_goblin_hut: [
    { kind: 'coin_chest', x: 2.2, y: 2.0 },
    { kind: 'supply_crates', x: 3.4, y: 2.0 },
    { kind: 'supply_crates', x: 2.0, y: 9.0 },
    { kind: 'weapon_rack', x: 17.2, y: 7.4 },
    { kind: 'brazier', x: 9.5, y: 2.0 },
    { kind: 'brazier', x: 7.4, y: 13.4 },
    { kind: 'brazier', x: 11.6, y: 13.4 }
  ],
  lair_spider_hollow: [
    { kind: 'rock', x: 2.4, y: 3.0 },
    { kind: 'rock', x: 20.6, y: 3.0 },
    { kind: 'stump', x: 2.6, y: 14.2 },
    { kind: 'rock', x: 20.4, y: 14.2 },
    { kind: 'brazier', x: 9.4, y: 15.4 },
    { kind: 'brazier', x: 13.6, y: 15.4 },
    { kind: 'fern', x: 4.0, y: 9.0, groundLayer: true },
    { kind: 'fern', x: 19.6, y: 7.0, groundLayer: true }
  ],
  lair_blight_burrow: [
    { kind: 'arcane_crystal', x: 5.4, y: 2.2 },
    { kind: 'arcane_crystal', x: 15.8, y: 2.2 },
    { kind: 'rock', x: 2.2, y: 8.0 },
    { kind: 'rock', x: 19.0, y: 11.8 },
    { kind: 'brazier', x: 8.4, y: 13.4 },
    { kind: 'brazier', x: 12.6, y: 13.4 },
    { kind: 'fern', x: 3.4, y: 13.2, groundLayer: true },
    { kind: 'fern', x: 17.6, y: 7.2, groundLayer: true }
  ],
  tutorial_island: [
    // The Wreck of the Dawnrunner beached right beside the western spawn cove + washed-up cargo!
    { kind: 'shipwreck_hull', x: 2.4, y: 9.2 },
    { kind: 'wreck_debris', x: 2.5, y: 13.0, groundLayer: true },
    { kind: 'wreck_debris', x: 5.2, y: 10.6, groundLayer: true },
    { kind: 'barrel_cluster', x: 5.4, y: 14.2 },
    { kind: 'supply_crates', x: 2.6, y: 14.4 },
    { kind: 'waymarker', x: 6.4, y: 10.0 },
    // Starfall Watchhouse cottage garden lawn, rustic wooden yard rails, planters, bench & trail lamps
    { kind: 'street_lamp', x: 8.2, y: 10.2 },
    { kind: 'street_lamp', x: 14.2, y: 10.2 },
    { kind: 'fence_h', x: 7.4, y: 8.6 },
    { kind: 'fence_h', x: 8.4, y: 8.6 },
    { kind: 'flower_planter', x: 9.4, y: 9.2 },
    { kind: 'flower_planter', x: 13.2, y: 9.2 },
    { kind: 'town_bench', x: 9.6, y: 13.8 },
    { kind: 'barrel_cluster', x: 13.6, y: 8.4 },
    { kind: 'flowers_gold', x: 9.0, y: 8.1, groundLayer: true },
    { kind: 'fern', x: 9.2, y: 7.0, groundLayer: true },
    { kind: 'flowers_blue', x: 13.2, y: 7.4, groundLayer: true },
    // Coastal woods fallen timber, weathered boulders, woodcut stump & dune wildflowers
    { kind: 'fallen_log', x: 7.0, y: 6.4 },
    { kind: 'rock', x: 2.6, y: 6.2 },
    { kind: 'rock', x: 7.6, y: 5.4 },
    { kind: 'stump', x: 14.4, y: 6.4 },
    { kind: 'fern', x: 6.8, y: 7.6, groundLayer: true },
    { kind: 'flowers_gold', x: 7.4, y: 8.8, groundLayer: true },
    { kind: 'flowers_blue', x: 7.2, y: 11.4, groundLayer: true },
    { kind: 'flowers_gold', x: 7.5, y: 14.2, groundLayer: true },
    { kind: 'flowers_blue', x: 12.6, y: 14.6, groundLayer: true },
    { kind: 'fern', x: 14.4, y: 8.2, groundLayer: true },
    // Militia Sparring Paddock: continuous split-rail fences tucked seamlessly into the timber paddock archway!
    { kind: 'fence_h', x: 16.6, y: 9.02 },
    { kind: 'fence_h', x: 17.6, y: 9.02 },
    { kind: 'fence_h', x: 18.6, y: 9.02 },
    { kind: 'fence_h', x: 19.6, y: 9.02 },
    { kind: 'grove_arbor_arch', x: 21.5, y: 9.0, spanTiles: 3.16 },
    { kind: 'brazier', x: 19.5, y: 9.85 },
    { kind: 'brazier', x: 23.5, y: 9.85 },
    { kind: 'fence_h', x: 23.4, y: 9.02 },
    { kind: 'fence_h', x: 24.4, y: 9.02 },
    { kind: 'fence_h', x: 25.4, y: 9.02 },
    { kind: 'fence_h', x: 26.4, y: 9.02 },
    { kind: 'weapon_rack', x: 17.0, y: 4.0 },
    { kind: 'bow_rack', x: 28.0, y: 4.0 },
    { kind: 'archery_target', x: 29.0, y: 6.0 },
    { kind: 'hunter_tent', x: 30.4, y: 7.4 },
    // East road archway lamps
    { kind: 'street_lamp', x: 33.0, y: 10.0 },
    { kind: 'street_lamp', x: 33.0, y: 14.0 }
  ],
  tutorial_grove: [
    // West & east trailhead street lamps, braziers & central crossroads waymarker
    { kind: 'street_lamp', x: 3.0, y: 15.8 },
    { kind: 'brazier', x: 3.0, y: 20.2 },
    { kind: 'street_lamp', x: 48.0, y: 15.8 },
    { kind: 'brazier', x: 48.0, y: 20.2 },
    { kind: 'waymarker', x: 25.0, y: 16.0 },
    { kind: 'town_bench', x: 22.8, y: 15.8 },
    // Pocket 1 (SW): Old Reed's Waterfall Pond & Angler Pier
    { kind: 'fence_post', x: 18.6, y: 24.4 },
    { kind: 'barrel_cluster', x: 21.8, y: 29.2 },
    { kind: 'town_bench', x: 19.6, y: 29.8 },
    { kind: 'street_lamp', x: 18.2, y: 25.4 },
    { kind: 'flowers_blue', x: 13.4, y: 23.8, groundLayer: true },
    { kind: 'flowers_gold', x: 16.8, y: 23.6, groundLayer: true },
    { kind: 'fern', x: 6.4, y: 23.4, groundLayer: true },
    // Pocket 2 (NW): Forester Callum's Whispering Timber Copse
    { kind: 'hunter_tent', x: 7.4, y: 7.0 },
    { kind: 'barrel_cluster', x: 9.2, y: 7.6 },
    { kind: 'stump', x: 13.8, y: 6.8 },
    { kind: 'fallen_log', x: 6.4, y: 13.6 },
    { kind: 'fern', x: 14.4, y: 11.8, groundLayer: true },
    { kind: 'flowers_gold', x: 8.6, y: 12.2, groundLayer: true },
    // Pocket 3 (SE): Pip's Lakeside Hearth Camp Kitchen — fenced cozy clearing with arbor entrance flush on x=36..37 path
    { kind: 'fence_h', x: 32.6, y: 23.22 },
    { kind: 'fence_h', x: 33.6, y: 23.22 },
    { kind: 'fence_h', x: 34.6, y: 23.22 },
    { kind: 'grove_arbor_arch', x: 36.5, y: 23.2, spanTiles: 3.16 },
    { kind: 'fence_h', x: 38.4, y: 23.22 },
    { kind: 'fence_h', x: 39.4, y: 23.22 },
    { kind: 'fence_h', x: 40.4, y: 23.22 },
    { kind: 'hunter_tent', x: 44.8, y: 27.2 },
    { kind: 'barrel_cluster', x: 34.4, y: 29.6 },
    { kind: 'town_bench', x: 37.4, y: 30.8 },
    { kind: 'banquet_table', x: 42.6, y: 30.4 },
    { kind: 'fallen_log', x: 47.4, y: 28.4 },
    { kind: 'flowers_gold', x: 31.4, y: 25.4, groundLayer: true },
    { kind: 'flowers_blue', x: 32.8, y: 28.2, groundLayer: true },
    { kind: 'fern', x: 44.2, y: 23.4, groundLayer: true },
    // Pocket 4 (NC): Prospector Taggart's Copper Cut Quarry Pit — mine timber gateway anchored flush with quarry rim fencing
    { kind: 'fence_h', x: 24.6, y: 11.42 },
    { kind: 'fence_h', x: 25.6, y: 11.42 },
    { kind: 'mine_timber_arch', x: 27.5, y: 11.4, spanTiles: 3.16 },
    { kind: 'fence_h', x: 29.4, y: 11.42 },
    { kind: 'fence_h', x: 30.4, y: 11.42 },
    { kind: 'brazier', x: 25.5, y: 12.15 },
    { kind: 'brazier', x: 29.5, y: 12.15 },
    { kind: 'ore_minecart', x: 31.6, y: 9.2 },
    // Pocket 5 (NE): Apprentice Bramwell's Copper Bluff Forge Terrace
    { kind: 'coal_bin', x: 42.0, y: 4.2 },
    { kind: 'ingot_stack', x: 47.4, y: 7.6 },
    { kind: 'quench_trough', x: 43.2, y: 8.6 },
    { kind: 'brazier', x: 40.2, y: 11.2 },
    { kind: 'brazier', x: 44.2, y: 11.2 },
    // Scenic central meadow accents separating the southern pond & camp
    { kind: 'flowers_gold', x: 25.2, y: 23.4, groundLayer: true },
    { kind: 'flowers_blue', x: 27.8, y: 26.2, groundLayer: true },
    { kind: 'fern', x: 24.0, y: 28.6, groundLayer: true }
  ],
  tutorial_ruins: [
    // Illuminated arcane floor circle in Talia's southern sanctuary (ground layer — walkable!)
    { kind: 'arcane_circle', x: 15.0, y: 16.0, groundLayer: true, scaleTiles: 3 },
    { kind: 'ruin_pillar', x: 9.2, y: 14.4 },
    { kind: 'ruin_pillar', x: 23.4, y: 14.4 },
    { kind: 'arcane_crystal', x: 10.4, y: 14.8 },
    { kind: 'arcane_crystal', x: 22.2, y: 14.6 },
    { kind: 'herb_shelf', x: 14.2, y: 13.8 },
    { kind: 'spell_pedestal', x: 18.2, y: 13.8 },
    { kind: 'waymarker', x: 13.6, y: 12.6 },
    // Ancient mossy northern ruin archway centered on the 2-tile x=16..17 glade trail & symmetric flanking columns
    { kind: 'ruin_arch', x: 16.5, y: 8.0, spanTiles: 3.32 },
    { kind: 'ruin_pillar', x: 14.0, y: 7.4 },
    { kind: 'ruin_pillar', x: 19.0, y: 7.4 },
    { kind: 'fallen_log', x: 5.4, y: 7.4 },
    { kind: 'fallen_log', x: 28.2, y: 7.4 },
    { kind: 'flowers_blue', x: 10.4, y: 17.5, groundLayer: true },
    { kind: 'flowers_gold', x: 22.2, y: 17.5, groundLayer: true },
    { kind: 'fern', x: 8.2, y: 9.0, groundLayer: true },
    { kind: 'fern', x: 25.0, y: 9.0, groundLayer: true },
    // Ruin glade mossy rocks & trail lamps
    { kind: 'rock', x: 7.2, y: 3.4 },
    { kind: 'rock', x: 27.6, y: 3.6 },
    { kind: 'street_lamp', x: 3.0, y: 9.0 },
    { kind: 'brazier', x: 3.0, y: 13.0 },
    { kind: 'street_lamp', x: 30.5, y: 9.0 },
    { kind: 'brazier', x: 30.5, y: 13.0 }
  ],
  tutorial_harbor: [
    // Starfall Harbor Town Square & Quay: Pinch Cove gateway snapped flush on the x=12..13 road with seamless harbor fences
    { kind: 'harbor_pier_arch', x: 12.5, y: 10.0, spanTiles: 3.16 },
    { kind: 'fence_h', x: 6.6, y: 10.02 },
    { kind: 'fence_h', x: 7.6, y: 10.02 },
    { kind: 'fence_h', x: 8.6, y: 10.02 },
    { kind: 'fence_h', x: 9.6, y: 10.02 },
    { kind: 'fence_h', x: 10.6, y: 10.02 },
    { kind: 'fence_h', x: 14.4, y: 10.02 },
    { kind: 'fence_h', x: 15.4, y: 10.02 },
    { kind: 'fence_h', x: 16.4, y: 10.02 },
    { kind: 'fence_h', x: 17.4, y: 10.02 },
    { kind: 'fence_h', x: 18.4, y: 10.02 },
    { kind: 'street_lamp', x: 6.2, y: 11.2 },
    { kind: 'street_lamp', x: 15.2, y: 11.2 },
    { kind: 'street_lamp', x: 25.4, y: 12.6 },
    { kind: 'street_lamp', x: 25.4, y: 16.4 },
    { kind: 'street_lamp', x: 11.8, y: 18.8 },
    { kind: 'fence_post', x: 26.2, y: 12.8 },
    { kind: 'fence_post', x: 26.2, y: 16.2 },
    // Maren's Provisioner Shopfront & Town Market Plaza accents
    { kind: 'market_stall', x: 12.8, y: 15.6 },
    { kind: 'supply_crates', x: 6.2, y: 17.6 },
    { kind: 'supply_crates', x: 27.1, y: 15.3 },
    { kind: 'flower_planter', x: 6.2, y: 15.6 },
    { kind: 'flower_planter', x: 14.0, y: 18.8 },
    { kind: 'town_bench', x: 15.8, y: 18.8 },
    { kind: 'town_bench', x: 23.4, y: 18.6 },
    { kind: 'barrel_cluster', x: 22.8, y: 16.6 },
    { kind: 'barrel_cluster', x: 25.5, y: 11.3 },
    { kind: 'barrel_cluster', x: 20.6, y: 10.4 },
    { kind: 'waymarker', x: 11.2, y: 11.2 },
    { kind: 'shield_banner', x: 25.8, y: 13.0 },
    { kind: 'shield_banner', x: 25.8, y: 15.9 },
    // Pinch Cove coastal boulders, warning braziers & drifted timber
    { kind: 'brazier', x: 10.5, y: 9.4 },
    { kind: 'brazier', x: 15.5, y: 9.4 },
    { kind: 'rock', x: 6.2, y: 3.2 },
    { kind: 'rock', x: 21.4, y: 3.4 },
    { kind: 'fallen_log', x: 2.6, y: 15.4 },
    { kind: 'flowers_gold', x: 4.8, y: 15.6, groundLayer: true },
    { kind: 'flowers_red', x: 5.2, y: 18.2, groundLayer: true },
    { kind: 'street_lamp', x: 3.0, y: 11.0 },
    { kind: 'brazier', x: 3.0, y: 14.8 }
  ],

  // === Era 2–7 Frontier & Endgame World Dressing (all 11 overworld zones) ===
  goblin_outpost: [
    // Northern vanguard watchpost flanking Captain Dren & Outpost Bounty Board
    { kind: 'brazier', x: 8.8, y: 2.2 },
    { kind: 'brazier', x: 17.4, y: 2.2 },
    { kind: 'shield_banner', x: 8.8, y: 3.6 },
    { kind: 'shield_banner', x: 17.4, y: 3.6 },
    { kind: 'supply_crates', x: 7.4, y: 2.4 },
    { kind: 'weapon_rack', x: 18.8, y: 2.4 },
    // Raider palisade accents, stolen crates & woodland stumps
    { kind: 'fence_h', x: 5.0, y: 4.0 },
    { kind: 'fence_h', x: 6.0, y: 4.0 },
    { kind: 'fence_h', x: 20.0, y: 4.0 },
    { kind: 'fence_h', x: 21.0, y: 4.0 },
    { kind: 'supply_crates', x: 12.2, y: 10.6 },
    { kind: 'supply_crates', x: 16.2, y: 10.6 },
    { kind: 'archery_target', x: 22.0, y: 6.2 },
    { kind: 'stump', x: 5.2, y: 14.2 },
    { kind: 'stump', x: 21.8, y: 14.2 },
    { kind: 'rock', x: 4.2, y: 12.2 },
    { kind: 'fern', x: 6.4, y: 12.4, groundLayer: true },
    { kind: 'fern', x: 21.2, y: 12.2, groundLayer: true }
  ],

  sunken_catacombs: [
    // Atmospheric crypt braziers, weathered banners & ancient stone reliquaries
    { kind: 'brazier', x: 23.0, y: 7.4 },
    { kind: 'brazier', x: 23.0, y: 11.6 },
    { kind: 'brazier', x: 4.2, y: 7.4 },
    { kind: 'brazier', x: 4.2, y: 11.6 },
    { kind: 'brazier', x: 11.2, y: 7.2 },
    { kind: 'brazier', x: 16.2, y: 7.2 },
    { kind: 'brazier', x: 11.2, y: 12.2 },
    { kind: 'brazier', x: 16.2, y: 12.2 },
    { kind: 'shield_banner', x: 9.0, y: 7.1 },
    { kind: 'shield_banner', x: 18.0, y: 7.1 },
    { kind: 'arcane_circle', x: 13.5, y: 9.5, groundLayer: true },
    { kind: 'supply_crates', x: 5.2, y: 3.4 },
    { kind: 'coin_chest', x: 22.2, y: 3.4 },
    { kind: 'rock', x: 4.4, y: 16.2 },
    { kind: 'rock', x: 23.2, y: 16.2 }
  ],

  frontier_outpost: [
    // Fortified Era 2 garrison plaza torches, banners, benches & supply racks
    { kind: 'brazier', x: 6.0, y: 10.0 },
    { kind: 'brazier', x: 6.0, y: 14.0 },
    { kind: 'brazier', x: 29.0, y: 10.0 },
    { kind: 'brazier', x: 29.0, y: 14.0 },
    { kind: 'shield_banner', x: 11.0, y: 6.0 },
    { kind: 'shield_banner', x: 14.0, y: 6.0 },
    { kind: 'shield_banner', x: 20.0, y: 6.0 },
    { kind: 'shield_banner', x: 23.0, y: 6.0 },
    { kind: 'supply_crates', x: 24.0, y: 16.0 },
    { kind: 'weapon_rack', x: 27.0, y: 16.0 },
    { kind: 'town_bench', x: 14.0, y: 15.0 },
    { kind: 'town_bench', x: 21.0, y: 15.0 },
    { kind: 'flowers_gold', x: 8.0, y: 18.0, groundLayer: true },
    { kind: 'flowers_blue', x: 26.0, y: 18.0, groundLayer: true }
  ],

  ironfang_timberlands: [
    // Tracker Halen's timberlands camp, felled logs, stumps & rocky river outcrops
    { kind: 'brazier', x: 14.0, y: 3.0 },
    { kind: 'brazier', x: 22.0, y: 3.0 },
    { kind: 'hunter_tent', x: 12.0, y: 3.0 },
    { kind: 'supply_crates', x: 14.0, y: 6.0 },
    { kind: 'stump', x: 8.0, y: 6.0 },
    { kind: 'stump', x: 16.0, y: 10.0 },
    { kind: 'fallen_log', x: 6.0, y: 12.0 },
    { kind: 'rock', x: 24.0, y: 19.0 },
    { kind: 'rock', x: 34.0, y: 23.0 },
    { kind: 'fern', x: 10.0, y: 12.0, groundLayer: true },
    { kind: 'fern', x: 22.0, y: 16.0, groundLayer: true }
  ],

  bonechill_barrows: [
    // Misty tomb lanterns, crumbling barrow pillars & central necromantic sigil
    { kind: 'brazier', x: 15.0, y: 6.0 },
    { kind: 'brazier', x: 20.0, y: 6.0 },
    { kind: 'brazier', x: 15.0, y: 16.0 },
    { kind: 'brazier', x: 20.0, y: 16.0 },
    { kind: 'ruin_pillar', x: 7.0, y: 4.0 },
    { kind: 'ruin_pillar', x: 28.0, y: 4.0 },
    { kind: 'ruin_pillar', x: 7.0, y: 20.0 },
    { kind: 'ruin_pillar', x: 28.0, y: 20.0 },
    { kind: 'rock', x: 5.0, y: 9.0 },
    { kind: 'rock', x: 30.0, y: 9.0 },
    { kind: 'arcane_circle', x: 17.5, y: 11.5, groundLayer: true }
  ],

  ironfang_fortress: [
    // Warlord Krag's fortified siege yard braziers, banners & arena circle
    { kind: 'brazier', x: 14.0, y: 7.0 },
    { kind: 'brazier', x: 24.0, y: 7.0 },
    { kind: 'brazier', x: 14.0, y: 19.0 },
    { kind: 'brazier', x: 24.0, y: 19.0 },
    { kind: 'shield_banner', x: 16.0, y: 7.0 },
    { kind: 'shield_banner', x: 22.0, y: 7.0 },
    { kind: 'weapon_rack', x: 9.0, y: 4.0 },
    { kind: 'supply_crates', x: 25.0, y: 4.0 },
    { kind: 'rock', x: 5.0, y: 13.0 },
    { kind: 'rock', x: 32.0, y: 16.0 },
    { kind: 'arcane_circle', x: 19.0, y: 13.0, groundLayer: true }
  ],

  frontier_outpost_barracks: [
    { kind: 'vault_door', x: 5.0, y: 1.0 },
    { kind: 'coin_chest', x: 2.5, y: 3.0 },
    { kind: 'gold_bullion_stack', x: 3.5, y: 3.0 },
    { kind: 'war_table', x: 13.0, y: 4.0 },
    { kind: 'shield_banner', x: 15.0, y: 2.5 },
    { kind: 'weapon_rack', x: 2.5, y: 8.0 },
    { kind: 'knight_armor_stand', x: 14.5, y: 8.0 },
    { kind: 'brazier', x: 6.0, y: 9.0 },
    { kind: 'brazier', x: 11.0, y: 9.0 }
  ],

  frontier_outpost_smithy: [
    { kind: 'smith_tool_rack', x: 2.5, y: 3.0 },
    { kind: 'ingot_stack', x: 14.5, y: 3.5 },
    { kind: 'coal_bin', x: 14.5, y: 5.5 },
    { kind: 'quench_trough', x: 14.5, y: 8.0 },
    { kind: 'weapon_rack', x: 2.5, y: 8.5 },
    { kind: 'brazier', x: 6.0, y: 9.5 },
    { kind: 'brazier', x: 11.0, y: 9.5 }
  ],

  frontier_outpost_tavern: [
    { kind: 'shop_display_rack', x: 2.5, y: 3.0 },
    { kind: 'ale_keg_rack', x: 14.5, y: 3.0 },
    { kind: 'banquet_table', x: 4.0, y: 8.5 },
    { kind: 'banquet_table', x: 12.5, y: 8.5 },
    { kind: 'supply_crates', x: 2.5, y: 10.5 },
    { kind: 'brazier', x: 6.5, y: 10.5 },
    { kind: 'brazier', x: 10.5, y: 10.5 }
  ],

  ruins: [
    // Shattered Citadel vanguard staging camp + volcanic obsidian gateway arch framing the 4-tile stone causeway
    { kind: 'obsidian_gate_arch', x: 11.5, y: 6.4, spanTiles: 4.0 },
    { kind: 'brazier', x: 6.4, y: 2.2 },
    { kind: 'brazier', x: 15.8, y: 2.2 },
    { kind: 'shield_banner', x: 6.4, y: 3.6 },
    { kind: 'shield_banner', x: 15.8, y: 3.6 },
    { kind: 'weapon_rack', x: 5.2, y: 2.4 },
    { kind: 'supply_crates', x: 17.2, y: 2.4 },
    { kind: 'war_table', x: 11.0, y: 4.4 },
    // Ruined courtyard torches, siege debris & war remnants
    { kind: 'brazier', x: 5.2, y: 8.0 },
    { kind: 'brazier', x: 19.2, y: 8.0 },
    { kind: 'brazier', x: 9.2, y: 16.2 },
    { kind: 'brazier', x: 13.2, y: 16.2 },
    { kind: 'rock', x: 4.2, y: 5.2 },
    { kind: 'rock', x: 20.8, y: 5.2 },
    { kind: 'knight_armor_stand', x: 18.4, y: 12.4 },
    { kind: 'coal_bin', x: 5.6, y: 12.6 }
  ],

  ashen_citadel: [
    // Cursed sanctum gatehouse obsidian gateway arch framing the 4-tile citadel causeway
    { kind: 'obsidian_gate_arch', x: 13.5, y: 6.2, spanTiles: 4.0 },
    { kind: 'brazier', x: 10.2, y: 2.2 },
    { kind: 'brazier', x: 16.2, y: 2.2 },
    { kind: 'brazier', x: 11.2, y: 16.2 },
    { kind: 'brazier', x: 16.2, y: 16.2 },
    { kind: 'brazier', x: 23.6, y: 7.4 },
    { kind: 'brazier', x: 23.6, y: 11.6 },
    { kind: 'shield_banner', x: 8.0, y: 6.1 },
    { kind: 'shield_banner', x: 19.0, y: 6.1 },
    { kind: 'knight_armor_stand', x: 6.2, y: 4.2 },
    { kind: 'knight_armor_stand', x: 21.2, y: 4.2 },
    { kind: 'weapon_rack', x: 6.2, y: 11.8 },
    { kind: 'ingot_stack', x: 21.2, y: 12.4 },
    { kind: 'arcane_circle', x: 13.5, y: 9.5, groundLayer: true },
    { kind: 'rock', x: 3.4, y: 15.8 }
  ],

  vanguard_camp: [
    // Era 3 Ashwatch Vanguard Camp safe plaza braziers, banners, supply stacks & benches
    { kind: 'brazier', x: 5.5, y: 10.5 },
    { kind: 'brazier', x: 5.5, y: 15.5 },
    { kind: 'brazier', x: 31.5, y: 10.5 },
    { kind: 'brazier', x: 31.5, y: 15.5 },
    { kind: 'shield_banner', x: 11.5, y: 6.0 },
    { kind: 'shield_banner', x: 15.0, y: 6.0 },
    { kind: 'shield_banner', x: 21.5, y: 6.0 },
    { kind: 'shield_banner', x: 25.0, y: 6.0 },
    { kind: 'war_table', x: 13.0, y: 10.0 },
    { kind: 'weapon_rack', x: 26.0, y: 10.0 },
    { kind: 'supply_crates', x: 25.5, y: 17.5 },
    { kind: 'town_bench', x: 15.0, y: 16.0 },
    { kind: 'town_bench', x: 22.0, y: 16.0 }
  ],

  vanguard_command_hall: [
    { kind: 'vault_door', x: 5.0, y: 1.0 },
    { kind: 'coin_chest', x: 2.5, y: 3.0 },
    { kind: 'gold_bullion_stack', x: 3.5, y: 3.0 },
    { kind: 'war_table', x: 13.0, y: 4.5 },
    { kind: 'shield_banner', x: 15.0, y: 2.5 },
    { kind: 'knight_armor_stand', x: 14.5, y: 8.5 },
    { kind: 'brazier', x: 6.0, y: 9.0 },
    { kind: 'brazier', x: 11.0, y: 9.0 }
  ],

  vanguard_foundry: [
    { kind: 'smith_tool_rack', x: 2.5, y: 3.0 },
    { kind: 'ingot_stack', x: 14.5, y: 3.5 },
    { kind: 'coal_bin', x: 14.5, y: 5.5 },
    { kind: 'quench_trough', x: 14.5, y: 8.0 },
    { kind: 'weapon_rack', x: 2.5, y: 8.5 },
    { kind: 'brazier', x: 6.0, y: 9.5 },
    { kind: 'brazier', x: 11.0, y: 9.5 }
  ],

  vanguard_mess_hall: [
    { kind: 'shop_display_rack', x: 2.5, y: 3.0 },
    { kind: 'ale_keg_rack', x: 14.5, y: 3.0 },
    { kind: 'banquet_table', x: 4.0, y: 8.5 },
    { kind: 'banquet_table', x: 12.5, y: 8.5 },
    { kind: 'supply_crates', x: 2.5, y: 10.5 },
    { kind: 'brazier', x: 6.5, y: 10.5 },
    { kind: 'brazier', x: 10.5, y: 10.5 }
  ],

  cinder_flats: [
    { kind: 'hunter_tent', x: 6.0, y: 4.0 },
    { kind: 'supply_crates', x: 8.5, y: 4.0 },
    { kind: 'brazier', x: 14.0, y: 5.0 },
    { kind: 'brazier', x: 22.0, y: 5.0 },
    { kind: 'ruin_pillar', x: 9.0, y: 14.0 },
    { kind: 'ruin_pillar', x: 29.0, y: 15.0 },
    { kind: 'rock', x: 5.0, y: 19.0 },
    { kind: 'rock', x: 33.0, y: 8.0 }
  ],

  foundry_approach: [
    { kind: 'brazier', x: 14.0, y: 7.0 },
    { kind: 'brazier', x: 23.0, y: 7.0 },
    { kind: 'brazier', x: 14.0, y: 17.0 },
    { kind: 'brazier', x: 23.0, y: 17.0 },
    { kind: 'ingot_stack', x: 6.0, y: 6.0 },
    { kind: 'coal_bin', x: 31.0, y: 6.0 },
    { kind: 'ruin_pillar', x: 8.0, y: 19.0 },
    { kind: 'ruin_pillar', x: 30.0, y: 19.0 }
  ],

  slag_trenches: [
    { kind: 'brazier', x: 10.0, y: 6.0 },
    { kind: 'brazier', x: 26.0, y: 6.0 },
    { kind: 'brazier', x: 10.0, y: 18.0 },
    { kind: 'brazier', x: 26.0, y: 18.0 },
    { kind: 'shield_banner', x: 16.0, y: 4.0 },
    { kind: 'shield_banner', x: 21.0, y: 4.0 },
    { kind: 'weapon_rack', x: 7.0, y: 4.0 },
    { kind: 'arcane_circle', x: 18.5, y: 12.0, groundLayer: true }
  ],

  sunscorched_dunes: [
    // Mirage Oasis nomad camp + carved golden sandstone gateway snug on the 2-tile x=12..13 oasis bridgehead
    { kind: 'desert_sandstone_arch', x: 12.5, y: 9.8, spanTiles: 3.16 },
    { kind: 'brazier', x: 9.0, y: 6.2 },
    { kind: 'brazier', x: 16.8, y: 6.2 },
    { kind: 'herb_shelf', x: 13.0, y: 4.8 },
    { kind: 'supply_crates', x: 16.8, y: 8.0 },
    { kind: 'supply_crates', x: 9.8, y: 8.8 },
    { kind: 'coin_chest', x: 17.2, y: 10.2 },
    // Desert trade road markers & sandstone boulders
    { kind: 'brazier', x: 4.4, y: 7.2 },
    { kind: 'brazier', x: 23.6, y: 7.6 },
    { kind: 'rock', x: 4.2, y: 3.6 },
    { kind: 'rock', x: 23.2, y: 3.6 },
    { kind: 'rock', x: 8.2, y: 16.2 },
    { kind: 'flowers_gold', x: 11.2, y: 10.6, groundLayer: true },
    { kind: 'flowers_gold', x: 14.4, y: 10.6, groundLayer: true }
  ],

  mirage_canyon: [
    // Red-sand canyon wayfinder lanterns, nomad supply caches & sandstone cover
    { kind: 'brazier', x: 4.6, y: 7.4 },
    { kind: 'brazier', x: 4.6, y: 11.4 },
    { kind: 'brazier', x: 12.2, y: 7.6 },
    { kind: 'brazier', x: 15.2, y: 11.4 },
    { kind: 'supply_crates', x: 5.2, y: 4.2 },
    { kind: 'coin_chest', x: 23.4, y: 4.2 },
    { kind: 'arcane_crystal', x: 9.4, y: 14.6 },
    { kind: 'rock', x: 4.0, y: 6.2 },
    { kind: 'rock', x: 22.8, y: 6.2 },
    { kind: 'rock', x: 16.4, y: 16.2 },
    { kind: 'flowers_gold', x: 8.4, y: 13.4, groundLayer: true }
  ],

  frostpeak_summit: [
    // Alpine Watch staging camp + snow-capped Nordic carved pine gateway spanning the 4-tile alpine ice bridge
    { kind: 'frost_timber_arch', x: 13.5, y: 7.6, spanTiles: 4.0 },
    { kind: 'brazier', x: 9.6, y: 3.2 },
    { kind: 'brazier', x: 16.6, y: 3.2 },
    { kind: 'shield_banner', x: 10.0, y: 4.6 },
    { kind: 'shield_banner', x: 17.2, y: 4.6 },
    { kind: 'supply_crates', x: 9.8, y: 5.6 },
    { kind: 'weapon_rack', x: 17.4, y: 5.6 },
    // Glacial path cairns & frost crystal spires
    { kind: 'arcane_crystal', x: 11.2, y: 7.8 },
    { kind: 'arcane_crystal', x: 16.2, y: 7.8 },
    { kind: 'brazier', x: 11.2, y: 16.2 },
    { kind: 'brazier', x: 23.6, y: 8.4 },
    { kind: 'rock', x: 4.2, y: 15.6 },
    { kind: 'rock', x: 21.8, y: 16.2 }
  ],

  glacier_ridge: [
    // High-altitude vanguard trail braziers, ice crystal outcrops & bastion banners
    { kind: 'brazier', x: 4.8, y: 8.0 },
    { kind: 'brazier', x: 4.8, y: 12.0 },
    { kind: 'brazier', x: 23.4, y: 8.0 },
    { kind: 'brazier', x: 23.4, y: 12.0 },
    { kind: 'shield_banner', x: 7.0, y: 5.2 },
    { kind: 'shield_banner', x: 20.0, y: 5.2 },
    { kind: 'arcane_crystal', x: 10.2, y: 7.2 },
    { kind: 'arcane_crystal', x: 17.2, y: 12.2 },
    { kind: 'supply_crates', x: 5.2, y: 6.2 },
    { kind: 'rock', x: 13.4, y: 3.2 },
    { kind: 'rock', x: 14.4, y: 16.2 }
  ],

  starlight_cove: [
    // Starlight Cove serene nautical pier gateway snug on the 2-tile x=23..24 South Charter Pier
    { kind: 'harbor_pier_arch', x: 23.5, y: 24.4, spanTiles: 3.16 },
    { kind: 'brazier', x: 21.4, y: 24.4 },
    { kind: 'brazier', x: 26.4, y: 24.4 },
    { kind: 'brazier', x: 21.2, y: 13.6 },
    { kind: 'brazier', x: 26.8, y: 13.6 },
    { kind: 'supply_crates', x: 20.6, y: 22.8 },
    { kind: 'supply_crates', x: 27.2, y: 22.8 },
    { kind: 'arcane_crystal', x: 21.2, y: 17.6 },
    { kind: 'arcane_crystal', x: 26.8, y: 17.6 },
    { kind: 'brazier', x: 10.6, y: 16.2 },
    { kind: 'brazier', x: 37.4, y: 14.2 },
    { kind: 'flowers_blue', x: 19.2, y: 19.8, groundLayer: true },
    { kind: 'flowers_blue', x: 28.8, y: 19.8, groundLayer: true },
    { kind: 'flowers_gold', x: 20.0, y: 11.8, groundLayer: true },
    { kind: 'flowers_gold', x: 28.0, y: 11.8, groundLayer: true }
  ],

  obsidian_caldera: [
    // Volcanic Rim Watch camp along the east-west magma road
    { kind: 'brazier', x: 3.2, y: 6.0 },
    { kind: 'brazier', x: 2.8, y: 14.4 },
    { kind: 'shield_banner', x: 5.6, y: 12.8 },
    { kind: 'coal_bin', x: 8.2, y: 8.4 },
    { kind: 'ingot_stack', x: 8.2, y: 12.4 },
    // Volcanic rim basalt boulders, foundry embers & east core gate torches
    { kind: 'brazier', x: 22.0, y: 8.2 },
    { kind: 'brazier', x: 21.4, y: 11.4 },
    { kind: 'brazier', x: 14.2, y: 7.2 },
    { kind: 'brazier', x: 14.2, y: 12.4 },
    { kind: 'rock', x: 12.4, y: 3.4 },
    { kind: 'rock', x: 18.4, y: 3.4 },
    { kind: 'rock', x: 11.2, y: 16.2 },
    { kind: 'rock', x: 19.2, y: 16.2 }
  ],

  caldera_core: [
    // Sovereign volcanic sanctum braziers, obsidian forge plinths & arcane sigil
    { kind: 'brazier', x: 5.8, y: 8.2 },
    { kind: 'brazier', x: 5.8, y: 11.6 },
    { kind: 'brazier', x: 11.2, y: 6.4 },
    { kind: 'brazier', x: 16.2, y: 6.4 },
    { kind: 'brazier', x: 11.2, y: 13.2 },
    { kind: 'brazier', x: 16.2, y: 13.2 },
    { kind: 'arcane_circle', x: 13.5, y: 9.5, groundLayer: true },
    { kind: 'spell_pedestal', x: 22.2, y: 5.2 },
    { kind: 'spell_pedestal', x: 22.2, y: 14.2 },
    { kind: 'ingot_stack', x: 9.4, y: 3.4 },
    { kind: 'coal_bin', x: 9.4, y: 16.2 },
    { kind: 'rock', x: 18.2, y: 3.4 },
    { kind: 'rock', x: 18.2, y: 16.2 }
  ],
  starlight_shoals: [
    // Astral Landing east pier lanterns & supply crates (pier x=43..49, y=17..18)
    { kind: 'brazier', x: 42.2, y: 16.2 },
    { kind: 'brazier', x: 42.2, y: 19.6 },
    { kind: 'supply_crates', x: 40.6, y: 15.8 },
    // Central Moonstone Sanctum crystals, braziers & coastal boulders (center 26, 18)
    { kind: 'brazier', x: 21.4, y: 14.4 },
    { kind: 'brazier', x: 30.6, y: 14.4 },
    { kind: 'brazier', x: 21.4, y: 21.6 },
    { kind: 'brazier', x: 30.6, y: 21.6 },
    { kind: 'arcane_crystal', x: 23.4, y: 15.8 },
    { kind: 'arcane_crystal', x: 28.6, y: 20.2 },
    { kind: 'rock', x: 12.2, y: 15.4 },
    { kind: 'rock', x: 12.2, y: 20.6 },
    { kind: 'flowers_blue', x: 22.2, y: 25.4, groundLayer: true },
    { kind: 'flowers_gold', x: 29.2, y: 25.4, groundLayer: true }
  ]
};

export function getZoneWorldProps(zoneId: string): WorldPropPlacement[] | undefined {
  if (zoneId === 'valenhold') return VALENHOLD_PROPS;
  if (zoneId.startsWith('guild_hall_')) return INTERIOR_PROPS.guild_hall;
  return INTERIOR_PROPS[zoneId];
}

export type ArchwayPropKind =
  | 'mine_timber_arch'
  | 'ruin_arch'
  | 'town_stone_arch'
  | 'grove_arbor_arch'
  | 'harbor_pier_arch'
  | 'interior_beam_arch'
  | 'desert_sandstone_arch'
  | 'frost_timber_arch'
  | 'obsidian_gate_arch';

export const ARCHWAY_PROP_KINDS: ReadonlySet<PropKind> = new Set<PropKind>([
  'mine_timber_arch',
  'ruin_arch',
  'town_stone_arch',
  'grove_arbor_arch',
  'harbor_pier_arch',
  'interior_beam_arch',
  'desert_sandstone_arch',
  'frost_timber_arch',
  'obsidian_gate_arch'
]);

export function isArchwayPropKind(kind: PropKind): kind is ArchwayPropKind {
  return ARCHWAY_PROP_KINDS.has(kind);
}

export interface ArchwayGeometry {
  centerX: number;
  spanTiles: number;
  pillarW: number;
  leftMinX: number;
  leftMaxX: number;
  rightMinX: number;
  rightMaxX: number;
  minY: number;
  maxY: number;
}

/**
 * Shared geometric truth for all grand walk-under entryway archways:
 * twin SOLID left/right flanking pillars framing the pathway curbs + a wide walkable central lane
 * beneath the overhead lintel/archway beam.
 */
export function getArchwayGeometry(prop: WorldPropPlacement): ArchwayGeometry {
  const spanTiles = Math.max(2.6, Math.min(4.8, prop.spanTiles ?? 3.4));
  const halfSpan = spanTiles * 0.5;
  const pillarW =
    prop.kind === 'ruin_arch' || prop.kind === 'town_stone_arch' || prop.kind === 'obsidian_gate_arch'
      ? 0.66
      : 0.58;
  const centerX = prop.x + 0.5;
  const leftMinX = centerX - halfSpan;
  const leftMaxX = leftMinX + pillarW;
  const rightMaxX = centerX + halfSpan;
  const rightMinX = rightMaxX - pillarW;
  return {
    centerX,
    spanTiles,
    pillarW,
    leftMinX,
    leftMaxX,
    rightMinX,
    rightMaxX,
    minY: prop.y + 0.44,
    maxY: prop.y + 0.96
  };
}

/**
 * Returns ALL solid collision boxes for a world prop (1 box for standard physical props,
 * 2 solid flanking pillar boxes for grand walk-under entryway archways so heroes walk cleanly
 * under the overhead beam while being solidly blocked by both side pillars).
 */
export function getWorldPropColliders(prop: WorldPropPlacement): WorldPropRect[] {
  if (prop.groundLayer) return [];
  if (isArchwayPropKind(prop.kind)) {
    const g = getArchwayGeometry(prop);
    return [
      { minX: g.leftMinX, maxX: g.leftMaxX, minY: g.minY, maxY: g.maxY },
      { minX: g.rightMinX, maxX: g.rightMaxX, minY: g.minY, maxY: g.maxY }
    ];
  }
  const single = getWorldPropCollider(prop);
  return single ? [single] : [];
}

/**
 * Returns the tight grounded collision footprint for single-box physical structures (fences, tree stumps,
 * boulders, braziers, counters, tables, crates, shelves, racks, targets, minecarts, etc.),
 * or null for walkable ground-layer flora, floor circles, rails, and multi-pillar archways
 * (use `getWorldPropColliders` to get both solid archway pillars).
 */
export function getWorldPropCollider(prop: WorldPropPlacement): WorldPropRect | null {
  if (prop.groundLayer) return null;
  const px = prop.x;
  const py = prop.y;
  switch (prop.kind) {
    case 'fern':
    case 'flowers_red':
    case 'flowers_gold':
    case 'flowers_blue':
    case 'mine_rail_h':
    case 'arcane_circle':
    case 'mine_timber_arch':
    case 'ruin_arch':
    case 'town_stone_arch':
    case 'grove_arbor_arch':
    case 'harbor_pier_arch':
    case 'interior_beam_arch':
    case 'desert_sandstone_arch':
    case 'frost_timber_arch':
    case 'obsidian_gate_arch':
    case 'lily_pads':
    case 'wreck_debris':
      return null;

    case 'shipwreck_hull':
      return { minX: px - 0.72, maxX: px + 1.72, minY: py + 0.12, maxY: py + 0.94 };

    case 'fence_h':
      // Spans full 1.0 tile horizontally so adjacent fence segments seal cleanly with no walk-through gaps
      return { minX: px + 0.0, maxX: px + 1.0, minY: py + 0.56, maxY: py + 0.94 };
    case 'fence_post':
    case 'street_lamp':
    case 'waymarker':
    case 'shield_banner':
      return { minX: px + 0.26, maxX: px + 0.74, minY: py + 0.54, maxY: py + 0.94 };
    case 'ruin_pillar':
      return { minX: px + 0.22, maxX: px + 0.78, minY: py + 0.48, maxY: py + 0.94 };
    case 'stump':
      return { minX: px + 0.16, maxX: px + 0.84, minY: py + 0.50, maxY: py + 0.94 };
    case 'rock':
      return { minX: px + 0.14, maxX: px + 0.86, minY: py + 0.46, maxY: py + 0.94 };
    case 'barrel_cluster':
      // 38x32 clustered oak barrels (~1.19 tiles wide)
      return { minX: px - 0.04, maxX: px + 1.04, minY: py + 0.46, maxY: py + 0.94 };
    case 'flower_planter':
      // 36x32 sandstone trough (~1.125 tiles wide)
      return { minX: px - 0.02, maxX: px + 1.02, minY: py + 0.48, maxY: py + 0.94 };
    case 'town_bench':
      // 42x32 oak bench (~1.31 tiles wide)
      return { minX: px - 0.10, maxX: px + 1.10, minY: py + 0.48, maxY: py + 0.94 };
    case 'fallen_log':
      // 48x32 moss-draped timber log (~1.5 tiles wide)
      return { minX: px - 0.20, maxX: px + 1.20, minY: py + 0.48, maxY: py + 0.94 };
    case 'market_stall':
    case 'hunter_tent':
      // 54x46 market stall & 54x42 ridge tent (~1.69 tiles wide)
      return { minX: px - 0.28, maxX: px + 1.28, minY: py + 0.36, maxY: py + 0.94 };
    case 'brazier':
      // Tight pedestal base so heroes cannot walk into open flames while keeping doorway lanes spacious
      return { minX: px + 0.28, maxX: px + 0.72, minY: py + 0.58, maxY: py + 0.94 };
    case 'bank_counter':
    case 'bank_teller_station':
    case 'bank_service_counter':
    case 'shop_counter':
    case 'shop_register_counter':
      // Spans full 1.0 tile horizontally so counter segments form a continuous solid barrier
      return { minX: px + 0.0, maxX: px + 1.0, minY: py + 0.44, maxY: py + 0.94 };
    case 'velvet_rope_h':
      // Continuous horizontal velvet queue barrier connecting adjacent brass posts
      return { minX: px + 0.0, maxX: px + 1.0, minY: py + 0.58, maxY: py + 0.88 };
    case 'velvet_rope_v':
      // Continuous vertical velvet queue barrier lining carpet walkways
      return { minX: px + 0.34, maxX: px + 0.66, minY: py + 0.08, maxY: py + 1.08 };
    case 'velvet_post':
      // Tight weighted brass stanchion base
      return { minX: px + 0.32, maxX: px + 0.68, minY: py + 0.58, maxY: py + 0.94 };
    case 'vault_door':
      // Grand 2.15-tile vault door frame embedded into bank north wall
      return { minX: px - 0.52, maxX: px + 1.52, minY: py + 0.22, maxY: py + 0.88 };
    case 'banquet_table':
    case 'war_table':
    case 'ledger_desk':
    case 'study_table':
    case 'pet_grooming_table':
    case 'apothecary_bench':
    case 'workbench_tools':
    case 'dough_table':
    case 'chapel_pew':
    case 'ale_keg_rack':
    case 'pastry_display_case':
    case 'apothecary_cot':
    case 'fish_ice_crate':
      return { minX: px + 0.08, maxX: px + 0.92, minY: py + 0.44, maxY: py + 0.94 };
    case 'supply_crates':
    case 'coin_chest':
    case 'gold_bullion_stack':
    case 'coal_bin':
    case 'ingot_stack':
    case 'ore_minecart':
    case 'quench_trough':
    case 'grindstone':
    case 'bellows_hearth':
    case 'bakery_oven':
    case 'millstone_wheel':
    case 'flour_sack_stack':
      return { minX: px + 0.14, maxX: px + 0.86, minY: py + 0.48, maxY: py + 0.94 };
    case 'bookshelf':
    case 'herb_shelf':
    case 'shop_display_rack':
    case 'vanity_mirror':
    case 'weapon_rack':
    case 'bow_rack':
    case 'smith_tool_rack':
    case 'grandfather_clock':
    case 'fabric_bolt_rack':
    case 'oar_net_rack':
      return { minX: px + 0.14, maxX: px + 0.86, minY: py + 0.42, maxY: py + 0.94 };
    case 'teller_grille':
    case 'safe_deposit_wall':
      // Mounted atop bank counters / north vault masonry — zero extra floor collision footprint
      return null;
    case 'knight_armor_stand':
    case 'tailor_mannequin':
    case 'velvet_stanchion':
    case 'spell_pedestal':
    case 'arcane_crystal':
    case 'archery_target':
    case 'marble_planter':
    case 'brass_globe':
    case 'styling_chair':
    case 'tavern_stool':
      return { minX: px + 0.22, maxX: px + 0.78, minY: py + 0.52, maxY: py + 0.94 };
    case 'pet_bed_nest':
      return null;
    default:
      return null;
  }
}
