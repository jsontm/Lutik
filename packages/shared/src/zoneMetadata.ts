import { getQuestWorldPropsForZone } from './osrsQuests.js';
import {
  getCookingStationTier,
  getSmithingStationMeta,
  isGrandKitchenNode,
  isIndoorCookingStation
} from './skilling.js';
import type { NpcState, PortalRect, PortalState, ResourceNodeState, TileType, ZoneMapData } from './types.js';
import { getWorldPropColliders, getZoneWorldProps } from './worldProps.js';

export interface ZoneNpcMetadata {
  id: string;
  name: string;
  role: NpcState['role'];
}

export interface ZoneMetadataEntry {
  id: string;
  name: string;
  subtitle: string;
  isSafeZone: boolean;
  isInterior: boolean;
  npcs: ZoneNpcMetadata[];
}

export const TUTORIAL_ISLAND_ZONE_ID = 'tutorial_island';
export const TUTORIAL_GROVE_ZONE_ID = 'tutorial_grove';
export const TUTORIAL_RUINS_ZONE_ID = 'tutorial_ruins';
export const TUTORIAL_HARBOR_ZONE_ID = 'tutorial_harbor';
export const TUTORIAL_ZONE_IDS = new Set<string>([
  TUTORIAL_ISLAND_ZONE_ID,
  TUTORIAL_GROVE_ZONE_ID,
  TUTORIAL_RUINS_ZONE_ID,
  TUTORIAL_HARBOR_ZONE_ID
]);
export function isTutorialZoneId(zoneId: string | undefined | null): boolean {
  return Boolean(zoneId && TUTORIAL_ZONE_IDS.has(zoneId));
}
export const PLAYER_SPEED_TILES_PER_SEC = 1.78;
/** Mainland arrival pier in Mirrorlake Shores where the Starfall Caravel moors beside the eastbound road to Valenhold. */
export const MIRRORLAKE_HARBOR_SPAWN = { x: 26, y: 18 } as const;
/** Central Fountain Plaza spawn inside landlocked Valenhold Haven. */
export const VALENHOLD_PLAZA_SPAWN = { x: 22, y: 17 } as const;
/** @deprecated Use MIRRORLAKE_HARBOR_SPAWN (Starfall Caravel now arrives at coastal Mirrorlake Harbor Pier). */
export const VALENHOLD_HARBOR_SPAWN = MIRRORLAKE_HARBOR_SPAWN;

export const ZONE_METADATA: Record<string, ZoneMetadataEntry> = {
  valenhold: {
    id: 'valenhold',
    name: 'Valenhold Haven',
    subtitle: 'Landlocked Walled Capital • Indoor Workshops, Royal Bank & SW Homestead Quarter',
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_pq', name: 'Lyra the Gatekeeper', role: 'pq_guide' },
      { id: 'npc_healer', name: 'Sister Elara', role: 'healer' },
      { id: 'npc_slayer', name: 'Vex the Slayer Master', role: 'slayer_master' },
      { id: 'npc_stylist', name: 'Mira the Royal Stylist', role: 'stylist' },
      { id: 'npc_exchange', name: 'Clerk Aurelia (Grand Exchange)', role: 'exchange_clerk' },
      { id: 'npc_merchant', name: 'Bram the Quartermaster', role: 'merchant' },
      { id: 'board_valenhold', name: 'Valenhold Task Board', role: 'quest_board' }
    ]
  },
  mirrorlake: {
    id: 'mirrorlake',
    name: 'Mirrorlake Harbor',
    subtitle: "Coastal Harbor & Bay • Caravel Pier, Warden Halden, Barnaby's Boathouse & Starlight Charter",
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_harbor_warden', name: 'Warden Halden', role: 'explorer' },
      { id: 'npc_angler', name: 'Old Barnaby the Angler', role: 'skilling_vendor' }
    ]
  },
  whisperwood: {
    id: 'whisperwood',
    name: 'Whisperwood Edge',
    subtitle: 'Peaceful Forest • Sunlit Timberlands, Silver Stream & Rowan’s Logging Camp',
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_woodsman', name: 'Forester Rowan', role: 'skilling_vendor' }
    ]
  },
  highland_watch: {
    id: 'highland_watch',
    name: 'Highland Watch & Timberline',
    subtitle: 'Era 1 Alpine Ridge • Lv. 5–12 Ruined Watchpost, Cascade Crossing & Timberline Wolves',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  ironpeak: {
    id: 'ironpeak',
    name: 'Ironpeak Foothills',
    subtitle: 'Mining Foothills • Switchback Quarry, Blast Smelter, Rune Monoliths & Mountain Lift Hub',
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_miner', name: 'Master Miner Torin', role: 'miner' },
      { id: 'npc_prospector_durn', name: 'Old Prospector Durn', role: 'explorer' }
    ]
  },
  ironpeak_depths: {
    id: 'ironpeak_depths',
    name: 'Ironpeak Deep Mines',
    subtitle: 'Era 1 Wild Cavern • Lv. 10–15 Rich Mithril/Iron Galleries, Crystal Pool & Rune Shafts',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  starlight_cove: {
    id: 'starlight_cove',
    name: 'Starlight Cove',
    subtitle: 'Quest-Unlocked Sanctuary • Moonlit Piers, Ancient Elderwoods & 0%-Burn Starlight Kitchen',
    isSafeZone: true,
    isInterior: false,
    npcs: []
  },
  starlight_shoals: {
    id: 'starlight_shoals',
    name: 'Starlight Shoals',
    subtitle: 'Era 6 Astral Reef • Lv. 101–120 Tidal Stalkers, Tidecallers & Astral Leviathan Guards',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  meadows: {
    id: 'meadows',
    name: 'West Meadows & Old Mill',
    subtitle: 'Era 1 Heartland Valley • Lv. 1–8 Slime Lagoon, Old Mill, Heartland Trail & Boar Thickets',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_miller_tobias', name: 'Miller Tobias', role: 'explorer' },
      { id: 'npc_goblin_snag', name: 'Sneaky Snag', role: 'explorer' }
    ]
  },
  meadows_quarry: {
    id: 'meadows_quarry',
    name: 'Meadows Bronze Quarry',
    subtitle: 'Era 1 Open-Pit Quarry • Lv. 2–5 Stepped Copper & Tin Terraces, Sluices & Quarry Shack',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  sunbrook_crossing: {
    id: 'sunbrook_crossing',
    name: 'Sunbrook Village & Crossing',
    subtitle: 'Era 1 River Hamlet • Lv. 4–10 Arched River Bridges, Cottage, Ore Bluffs & Raider Hut',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_scout_mara', name: 'Scout Mara', role: 'explorer' }]
  },
  briarwood_thicket: {
    id: 'briarwood_thicket',
    name: "Briarwood Gate & King's Road",
    subtitle: 'Era 1 Deep Woodland • Lv. 9–14 Shaded Spring, Ranger Kaelen’s Camp & Canopy Ridge',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_ranger_kaelen', name: 'Ranger Kaelen', role: 'explorer' }
    ]
  },
  briarwood_chapel_grounds: {
    id: 'briarwood_chapel_grounds',
    name: 'Briarwood Chapel & Hollow',
    subtitle: 'Era 1 Haunted Sanctum • Lv. 11–16 Ruined Chapel, Spider Hollow & Guarded Frontier Gate',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  blightwood_outskirts: {
    id: 'blightwood_outskirts',
    name: 'Blightwood Outskirts',
    subtitle: 'Era 1 Twilight Edge • Lv. 13–17 Crooked Fences, Warden Sylvi’s Ward-Ring & Fen Roots',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_warden_sylvi', name: 'Warden Sylvi', role: 'explorer' }]
  },
  blightwood_glade: {
    id: 'blightwood_glade',
    name: 'Blightwood Heart',
    subtitle: 'Era 1 Climax Dark Forest • Lv. 15–20 Aqueduct Ruins, Ancient Stone Sanctum & Deep Moat',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  goblin_outpost: {
    id: 'goblin_outpost',
    name: 'Goblin Outpost',
    subtitle: 'Era 2 Raider Stockade • Lv. 21–30 Goblin Footmen, Bruisers, Shamans & Raiders',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_dren', name: 'Scout Captain Dren', role: 'explorer' },
      { id: 'board_goblin_outpost', name: 'Outpost Bounty Board', role: 'quest_board' }
    ]
  },
  frontier_outpost: {
    id: 'frontier_outpost',
    name: 'Frontier Bastion',
    subtitle: 'Era 2 Forward Garrison Hub (Safe) • Vault, Master Foundry, Mess Hall & Warfront Command',
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_frontier_healer', name: 'Sister Lydia', role: 'healer' },
      { id: 'npc_frontier_pq_guide', name: 'Sergeant Torv', role: 'pq_guide' },
      { id: 'npc_frontier_archivist', name: 'Archivist Mira', role: 'librarian' }
    ]
  },
  ironfang_timberlands: {
    id: 'ironfang_timberlands',
    name: 'Ironfang Timberlands',
    subtitle: 'Era 2 Frontier Wilds • Lv. 22–30 Direwolves, Grizzlies, Bruisers, Sappers & Rich Timber/Ore',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_tracker_halen', name: 'Tracker Halen', role: 'explorer' }]
  },
  bonechill_barrows: {
    id: 'bonechill_barrows',
    name: 'Bonechill Barrows',
    subtitle: 'Era 2 Mist-Shrouded Tombs • Lv. 31–38 Barrow Ghouls, Wraiths, Necromancers & Gargoyles',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_gravewarden_orla', name: 'Gravewarden Orla', role: 'explorer' }]
  },
  ironfang_fortress: {
    id: 'ironfang_fortress',
    name: 'Ironfang Fortress',
    subtitle: 'Era 2 Apex Siege Keep • Lv. 33–40 Elites & Warlord Krag World Boss Arena (Lv. 36)',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_siegebreaker_garrik', name: 'Siege-Breaker Garrik', role: 'explorer' }]
  },
  sunken_catacombs: {
    id: 'sunken_catacombs',
    name: 'Sunken Catacombs',
    subtitle: 'Era 2 Undead Crypts • Lv. 31–40 Skeleton Swordsmen, Wraiths, Necromancers & Bone Archers',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  ruins: {
    id: 'ruins',
    name: 'Ashen Ruins',
    subtitle: 'Era 3 Warfront Battlegrounds • Lv. 41–50 Ashen Raiders, Orc Marauders, Cinder Hounds & Ember Imps',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_kaelen', name: 'Vanguard Marshal Kaelen', role: 'explorer' },
      { id: 'board_ruins', name: 'Shattered Citadel Warboard', role: 'quest_board' }
    ]
  },
  vanguard_camp: {
    id: 'vanguard_camp',
    name: 'Ashwatch Vanguard Camp',
    subtitle: 'Era 3 Forward Military Hub (Safe) • Command Vault, Crucible Foundry, Canteen & 8-Player Raid Staging',
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_vanguard_healer', name: 'Vanguard Healer Tessa', role: 'healer' },
      { id: 'npc_raid_herald_valen', name: 'Raid Herald Valen', role: 'pq_guide' },
      { id: 'npc_vanguard_scout_torva', name: 'Scout Torva', role: 'explorer' },
      { id: 'board_vanguard_camp', name: 'Ashwatch Vanguard Warboard', role: 'quest_board' }
    ]
  },
  cinder_flats: {
    id: 'cinder_flats',
    name: 'Cinder Flats',
    subtitle: 'Era 3 Scorched Ash Plains • Lv. 44–49 Ash Stalkers, Slag Golems, Pyromancers & Mineral Hot Springs',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_engineer_dain', name: 'Crucible Engineer Dain', role: 'explorer' }]
  },
  foundry_approach: {
    id: 'foundry_approach',
    name: 'Foundry Viaduct',
    subtitle: 'Era 3 Basalt Magma Viaduct • Lv. 48–53 Foundry Automatons, Smelter Cultists & Basalt Wyrmlings',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  slag_trenches: {
    id: 'slag_trenches',
    name: 'Slag Siege Trenches',
    subtitle: 'Era 3 Fortified Siege Front • Lv. 51–56 Choir Emberblades, Siege Bombardiers & Trench Colossi',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_warden_varek', name: 'Trench Warden Varek', role: 'explorer' }]
  },
  ashen_citadel: {
    id: 'ashen_citadel',
    name: 'Ashen Citadel',
    subtitle: 'Era 3 Cursed Sanctum Keep • Lv. 52–60 Dread Knights, Inquisitors, Ashen Golems & 8-Player Raid Gate',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_citadel_raid_herald', name: 'Siege Captain Rourke', role: 'pq_guide' }]
  },
  sunscorched_dunes: {
    id: 'sunscorched_dunes',
    name: 'Sunscorched Dunes',
    subtitle: 'Era 4 Desert Frontier • Lv. 61–67 Dune Hyenas, Scorpions, Scarabs & Nomad Oasis',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_zahra', name: 'Nomad Sage Zahra', role: 'apothecary' },
      { id: 'board_sunscorched_dunes', name: 'Oasis Caravan Task Board', role: 'quest_board' }
    ]
  },
  oasis_haven: {
    id: 'oasis_haven',
    name: 'Sunspire Oasis',
    subtitle: 'Era 4 Safe Caravan Hub • Caravanserai Vault, Tier 3 Sunforge, Spice Hall & 8-Player Raid Staging',
    isSafeZone: true,
    isInterior: false,
    npcs: [
      { id: 'npc_oasis_healer', name: 'Oasis Healer Amara', role: 'healer' },
      { id: 'npc_oasis_raid_herald', name: 'Sun-Herald Tariq', role: 'pq_guide' },
      { id: 'npc_oasis_scout_nadia', name: 'Dune Scout Nadia', role: 'explorer' },
      { id: 'board_oasis_haven', name: 'Sunspire Oasis Caravan Board', role: 'quest_board' }
    ]
  },
  dune_caravan_road: {
    id: 'dune_caravan_road',
    name: 'Dune Caravan Road',
    subtitle: 'Era 4 Trade Aqueduct • Lv. 65–70 Caravan Brigands, Sandstone Automatons & Flameweavers',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_caravan_master_rashid', name: 'Caravan Master Rashid', role: 'explorer' }]
  },
  mirage_canyon: {
    id: 'mirage_canyon',
    name: 'Mirage Canyon',
    subtitle: 'Era 4 Red-Sand Badlands • Lv. 71–76 Canyon Wyverns, Mirage Sirens, Stalkers & Cistern Lair',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_mirage_surveyor_leila', name: 'Mirage Surveyor Leila', role: 'explorer' }]
  },
  sunken_obelisk_basin: {
    id: 'sunken_obelisk_basin',
    name: 'Sunken Obelisk Basin',
    subtitle: 'Era 4 Buried Solar Ruins • Lv. 73–78 Obelisk Sentinels, Solar Acolytes & Sandstorm Elementals',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_obelisk_scholar_farid', name: 'Obelisk Scholar Farid', role: 'explorer' }]
  },
  sunspire_approaches: {
    id: 'sunspire_approaches',
    name: 'Sunspire Approaches',
    subtitle: 'Era 4 Pyramid Causeway • Lv. 76–80 Anubis Guards, Pyromancers & 8-Player Sunspire Raid Gate',
    isSafeZone: false,
    isInterior: false,
    npcs: [{ id: 'npc_sunspire_raid_herald', name: 'Pyramid Warden Kadir', role: 'pq_guide' }]
  },
  frostpeak_summit: {
    id: 'frostpeak_summit',
    name: 'Frostpeak Summit',
    subtitle: 'Era 5 Alpine Proving Grounds • Lv. 81–90 Frost Yetis & Glacier Wyrms',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_eirik', name: 'Frostwarden Eirik', role: 'explorer' },
      { id: 'board_frostpeak', name: 'Frostpeak Watch Board', role: 'quest_board' }
    ]
  },
  glacier_ridge: {
    id: 'glacier_ridge',
    name: 'Glacier Ridge',
    subtitle: 'Era 5 Frozen Vanguard Pass • Lv. 91–100 Rime Knights & Glacier Wyrms',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  obsidian_caldera: {
    id: 'obsidian_caldera',
    name: 'Obsidian Caldera',
    subtitle: 'Era 7 Volcanic Rim • Lv. 121–132 Magma Hounds & Pyro Acolytes',
    isSafeZone: false,
    isInterior: false,
    npcs: [
      { id: 'npc_ash_watcher', name: 'Ash-Watcher Ignis', role: 'explorer' },
      { id: 'board_caldera', name: 'Caldera Watch Board', role: 'quest_board' }
    ]
  },
  caldera_core: {
    id: 'caldera_core',
    name: 'Caldera Core',
    subtitle: 'Era 7 Volcanic Apex Lair • Lv. 133–140 Ash Sentinels & Infernal Behemoths',
    isSafeZone: false,
    isInterior: false,
    npcs: []
  },
  valenhold_bank: {
    id: 'valenhold_bank',
    name: 'Valenhold Royal Bank',
    subtitle: 'Safe Vault • Speak with Vaultkeeper Cedric to Store & Withdraw Items',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_banker', name: 'Vaultkeeper Cedric', role: 'banker' }]
  },
  valenhold_forge: {
    id: 'valenhold_forge',
    name: "Orin's Grand Smithy & Foundry",
    subtitle: 'Indoor Master Foundry (Tier 3) • Walk-Around Smelter, Horned Anvil, Armor Bench & Gear Enhancing',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_blacksmith', name: 'Orin the Forgemaster', role: 'blacksmith' }]
  },
  valenhold_pet_sanctuary: {
    id: 'valenhold_pet_sanctuary',
    name: 'Valenhold Pet Sanctuary',
    subtitle: 'Companion Lodge & Royal Stables • Speak with Keeper Willow for Pets & Mounts',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_pet_keeper', name: 'Keeper Willow (Pet Sanctuary)', role: 'pet_keeper' }]
  },
  mirrorlake_boathouse: {
    id: 'mirrorlake_boathouse',
    name: "Barnaby's Boathouse",
    subtitle: 'Lakeside Tackle Cabin • Weathered Nets, Spare Rods & Cold Silt Bench',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_finn_boathouse', name: 'Dockhand Finn', role: 'skilling_vendor' }]
  },
  valenhold_library: {
    id: 'valenhold_library',
    name: 'Valenhold Grand Library',
    subtitle: 'Archives of Lutik • Speak with Archivist Aldous for Monster Bestiary & Drop Rates',
    isSafeZone: true,
    isInterior: true,
    npcs: [
      { id: 'npc_librarian', name: 'Archivist Aldous (Grand Librarian)', role: 'librarian' },
      { id: 'npc_vesper_cartographer', name: 'Vesper, the Pale Cartographer', role: 'explorer' }
    ]
  },
  valenhold_hall: {
    id: 'valenhold_hall',
    name: "Valenhold Adventurers' Hall & Tavern Kitchen",
    subtitle: 'Indoor Grand Tavern Kitchen (Tier 3) • Multi-Station Culinary Wing & Banquet Hall',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_tavern_chef_garrick', name: 'Chef Aldric', role: 'explorer' }]
  },
  valenhold_sanctuary: {
    id: 'valenhold_sanctuary',
    name: 'Sanctuary Apothecary',
    subtitle: 'Herblore & Healing Hall • Alchemy Cauldron, Restoration Basin & Herbal Mortar',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_herbalist_maren', name: 'Herbalist Maren', role: 'explorer' }]
  },
  valenhold_shop: {
    id: 'valenhold_shop',
    name: "Bram's Provisioner Store",
    subtitle: 'General Store & Workshop • Jeweler Crafting Bench, Potions & Supplies',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_shop_pippa', name: 'Clerk Pippa', role: 'merchant' }]
  },
  valenhold_salon: {
    id: 'valenhold_salon',
    name: "Mira's Royal Boutique",
    subtitle: 'Royal Salon Interior • Haircuts, Cloak Dyes & Heraldic Titles',
    isSafeZone: true,
    isInterior: true,
    npcs: []
  },
  valenhold_bakery: {
    id: 'valenhold_bakery',
    name: "Hilda's Hearth & Bakery",
    subtitle: 'East Gate Bakery • Brick Hearth Ovens, Flour Tables & Fresh Loaves',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_baker_hilda', name: 'Baker Hilda', role: 'explorer' }]
  },
  meadows_old_mill: {
    id: 'meadows_old_mill',
    name: 'The Old Millhouse',
    subtitle: 'Whispering Meadows Granary • Millstone Wheel, Flour Sacks & Creaky Boards',
    isSafeZone: true,
    isInterior: true,
    npcs: []
  },
  briarwood_chapel: {
    id: 'briarwood_chapel',
    name: 'Briarwood Ruined Chapel',
    subtitle: 'Haunted Woodland Sanctum • Ancient Ward Brazier & Lord Malrik’s Altar',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  valenhold_wizard_tower: {
    id: 'valenhold_wizard_tower',
    name: "Archmage's Arcane Tower",
    subtitle: 'Arcane Sanctum • Arcane Enchanting Altar & Archmage Selene’s Study',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_instructor_wizard', name: 'Archmage Selene (Wizard Master)', role: 'job_instructor' }]
  },
  valenhold_knight_fortress: {
    id: 'valenhold_knight_fortress',
    name: "Knight's Fortress",
    subtitle: 'Valenhold Bastion Keep • Speak with Sir Gareth for Knight Mastery',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_instructor_knight', name: 'Sir Gareth (Knight Master)', role: 'job_instructor' }]
  },
  valenhold_archery_tower: {
    id: 'valenhold_archery_tower',
    name: "Ranger's Archery Tower",
    subtitle: 'Watchtower Range • Speak with Huntmaster Cael for Bowman Mastery',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_instructor_ranger', name: 'Huntmaster Cael (Bowman Master)', role: 'job_instructor' }]
  },
  lair_slime_crack: {
    id: 'lair_slime_crack',
    name: 'Slime Crack',
    subtitle: 'Hidden Cave Pocket • Lv. 2–5 Emerald & Crystal Slimes',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_mill_cellar: {
    id: 'lair_mill_cellar',
    name: 'Old Mill Cellar',
    subtitle: 'Underground Granary Vault • Lv. 3–5 Cellar Gnawers',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_whisper_hollow: {
    id: 'lair_whisper_hollow',
    name: 'Mossy Tree Hollow',
    subtitle: 'Heartwood Root Den • Lv. 4–6 Timber Beetles',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_prospector_shaft: {
    id: 'lair_prospector_shaft',
    name: 'Collapsed Mine Pocket',
    subtitle: 'Forgotten Quarry Drift • Lv. 8–11 Quarry Bats & Moss Golem',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_goblin_hut: {
    id: 'lair_goblin_hut',
    name: 'Goblin Raider Hut',
    subtitle: 'Smoky Bandit Hideout • Lv. 8–11 Goblin Looters',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_spider_hollow: {
    id: 'lair_spider_hollow',
    name: 'Spider Hollow',
    subtitle: 'Web-Draped Silk Cavern • Lv. 11–15 Briar Spiders & Broodspinner',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_blight_burrow: {
    id: 'lair_blight_burrow',
    name: 'Blighted Root Cavern',
    subtitle: 'Twilight Fungal Sanctum • Lv. 15–18 Moss Trolls & Spore Wardens',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  frontier_outpost_barracks: {
    id: 'frontier_outpost_barracks',
    name: 'Bastion Command Hall & Vault',
    subtitle: 'Frontier Garrison Vault & War Room • Speak with Vaultkeeper Holt or Marshal Vance',
    isSafeZone: true,
    isInterior: true,
    npcs: [
      { id: 'npc_frontier_banker', name: 'Vaultkeeper Holt', role: 'banker' },
      { id: 'npc_marshal_vance', name: 'Marshal Vance', role: 'explorer' }
    ]
  },
  frontier_outpost_smithy: {
    id: 'frontier_outpost_smithy',
    name: 'Ironfang Field Foundry',
    subtitle: 'Era 2 Master Foundry (Tier 3) • Mithril Smelting, Boss-Core Masterworks & Gear Enhancing',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_frontier_smith', name: 'Forgemaster Kora', role: 'blacksmith' }]
  },
  frontier_outpost_tavern: {
    id: 'frontier_outpost_tavern',
    name: 'The Iron Mug Mess Hall',
    subtitle: 'Frontier Provisioner & Garrison Kitchen (Tier 2) • Potions, Supplies & Hot Rations',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_frontier_merchant', name: 'Quartermaster Bren', role: 'merchant' }]
  },
  lair_goblin_war_tunnel: {
    id: 'lair_goblin_war_tunnel',
    name: 'Goblin War-Tunnel',
    subtitle: 'Smoky Sapper Burrow • Lv. 24–28 Ironfang Bruisers, Sappers & Hex-Shamans',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_ironfang_mine: {
    id: 'lair_ironfang_mine',
    name: 'Collapsed Ironfang Drift',
    subtitle: 'Reinforced Raider Mine • Lv. 27–32 Sappers, Siegebreakers & Deep-Drift Broodlings',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_bone_reliquary: {
    id: 'lair_bone_reliquary',
    name: 'Sealed Bone Reliquary',
    subtitle: 'Subterranean Ossuary Sanctum • Lv. 35–40 Wraiths, Necromancers & Ossuary Reavers',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  vanguard_command_hall: {
    id: 'vanguard_command_hall',
    name: 'Ashwatch Command Hall & Vault',
    subtitle: 'Era 3 Vanguard Vault & Archive • Speak with Quartermaster Orlov or Archivist Selina',
    isSafeZone: true,
    isInterior: true,
    npcs: [
      { id: 'npc_vanguard_banker', name: 'Quartermaster Orlov', role: 'banker' },
      { id: 'npc_vanguard_archivist', name: 'Archivist Selina', role: 'librarian' }
    ]
  },
  vanguard_foundry: {
    id: 'vanguard_foundry',
    name: 'Vanguard Crucible Foundry',
    subtitle: 'Era 3 Master Foundry (Tier 3) • Mithril/Starlight Smelting, Raid Cores & Gear Tempering',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_vanguard_smith', name: 'Forgemaster Brek', role: 'blacksmith' }]
  },
  vanguard_mess_hall: {
    id: 'vanguard_mess_hall',
    name: 'Ashwatch Canteen & Provisions',
    subtitle: 'Era 3 Forward Provisioner & Grand Kitchen (Tier 3) • War-Rations, Potions & Feasts',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_vanguard_chef', name: 'Ash-Chef Mirella', role: 'merchant' }]
  },
  lair_cinder_vault: {
    id: 'lair_cinder_vault',
    name: 'Sunken Cinder Vault',
    subtitle: 'Hidden Aqueduct Catacomb • Lv. 44–49 Ashen Raiders, Ash Stalkers & Cinder Pyromancers',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_slag_kiln: {
    id: 'lair_slag_kiln',
    name: 'Subterranean Slag Kiln',
    subtitle: 'Hidden Basalt Forge Cavern • Lv. 50–55 Foundry Automatons, Smelter Cultists & Emberblades',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_ash_reliquary: {
    id: 'lair_ash_reliquary',
    name: 'Sealed Ash Reliquary',
    subtitle: 'Citadel Undercroft Sanctum • Lv. 55–60 Trench Colossi, Ash Reliquary Wraiths & Inquisitors',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  oasis_caravanserai: {
    id: 'oasis_caravanserai',
    name: 'Sunspire Caravanserai & Vault',
    subtitle: 'Era 4 Oasis Vault & Starloom Archive • Speak with Vaultkeeper Yasmin or Archivist Samir',
    isSafeZone: true,
    isInterior: true,
    npcs: [
      { id: 'npc_oasis_banker', name: 'Vaultkeeper Yasmin', role: 'banker' },
      { id: 'npc_oasis_archivist', name: 'Archivist Samir', role: 'librarian' }
    ]
  },
  oasis_sunforge: {
    id: 'oasis_sunforge',
    name: 'Oasis Sunforge',
    subtitle: 'Era 4 Master Foundry (Tier 3) • Sunsteel Smelting, Raid Masterwork Weapons & Gear Tempering',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_oasis_smith', name: 'Sun-Smith Khalil', role: 'blacksmith' }]
  },
  oasis_spice_hall: {
    id: 'oasis_spice_hall',
    name: 'Oasis Spice Hall & Provisions',
    subtitle: 'Era 4 Grand Kitchen (Tier 3) & Caravan Provisioner • Spiced Tagines, Raid Feasts & Supplies',
    isSafeZone: true,
    isInterior: true,
    npcs: [{ id: 'npc_oasis_chef', name: 'Spice-Chef Layla', role: 'merchant' }]
  },
  lair_scarab_vault: {
    id: 'lair_scarab_vault',
    name: 'Buried Scarab Vault',
    subtitle: 'Hidden Dune Catacomb • Lv. 63–66 Sun Scarabs, Dune Scorpions & Scarab Broodmother',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_mirage_cistern: {
    id: 'lair_mirage_cistern',
    name: 'Sunken Mirage Cistern',
    subtitle: 'Hidden Canyon Reservoir • Lv. 72–75 Mirage Sirens, Canyon Wyverns & Cistern Leviathan',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  },
  lair_sunspire_crypt: {
    id: 'lair_sunspire_crypt',
    name: 'Sunspire Pharaoh Crypt',
    subtitle: 'Hidden Obelisk Undercroft • Lv. 75–78 Obelisk Sentinels, Anubis Guards & Crypt Pharaoh Shade',
    isSafeZone: false,
    isInterior: true,
    npcs: []
  }
};

export const LAIR_PARENT_ZONE: Record<string, string> = {
  lair_slime_crack: 'meadows',
  lair_mill_cellar: 'meadows',
  lair_whisper_hollow: 'whisperwood',
  lair_prospector_shaft: 'ironpeak',
  lair_goblin_hut: 'sunbrook_crossing',
  lair_spider_hollow: 'briarwood_chapel_grounds',
  lair_blight_burrow: 'blightwood_glade',
  lair_goblin_war_tunnel: 'goblin_outpost',
  lair_ironfang_mine: 'ironfang_timberlands',
  lair_bone_reliquary: 'sunken_catacombs',
  lair_cinder_vault: 'ruins',
  lair_slag_kiln: 'foundry_approach',
  lair_ash_reliquary: 'ashen_citadel',
  lair_scarab_vault: 'sunscorched_dunes',
  lair_mirage_cistern: 'mirage_canyon',
  lair_sunspire_crypt: 'sunken_obelisk_basin'
};

/** Maps every enterable building interior (including Valenhold halls, Mirrorlake Boathouse & quest buildings) to its parent overworld zone. */
export const INTERIOR_PARENT_ZONE: Record<string, string> = {
  valenhold_bank: 'valenhold',
  valenhold_forge: 'valenhold',
  valenhold_pet_sanctuary: 'valenhold',
  valenhold_library: 'valenhold',
  valenhold_hall: 'valenhold',
  valenhold_sanctuary: 'valenhold',
  valenhold_shop: 'valenhold',
  valenhold_salon: 'valenhold',
  valenhold_bakery: 'valenhold',
  valenhold_wizard_tower: 'valenhold',
  valenhold_knight_fortress: 'valenhold',
  valenhold_archery_tower: 'valenhold',
  mirrorlake_boathouse: 'mirrorlake',
  meadows_old_mill: 'meadows',
  briarwood_chapel: 'briarwood_chapel_grounds',
  frontier_outpost_barracks: 'frontier_outpost',
  frontier_outpost_smithy: 'frontier_outpost',
  frontier_outpost_tavern: 'frontier_outpost',
  vanguard_command_hall: 'vanguard_camp',
  vanguard_foundry: 'vanguard_camp',
  vanguard_mess_hall: 'vanguard_camp',
  oasis_caravanserai: 'oasis_haven',
  oasis_sunforge: 'oasis_haven',
  oasis_spice_hall: 'oasis_haven'
};

/** Returns true if a zoneId is an enterable building interior, Guild Hall, or hidden lair sub-zone. */
export function isInteriorZone(zoneId: string | null | undefined): boolean {
  if (!zoneId) return false;
  if (INTERIOR_PARENT_ZONE[zoneId] || LAIR_PARENT_ZONE[zoneId]) return true;
  if (zoneId.startsWith('valenhold_') || zoneId.startsWith('guild_hall_')) return true;
  return Boolean(ZONE_METADATA[zoneId]?.isInterior);
}

/** Returns true if a zoneId is an enterable building interior (excluding underground lairs). */
export function isBuildingInteriorZone(zoneId: string | null | undefined): boolean {
  if (!zoneId) return false;
  if (LAIR_PARENT_ZONE[zoneId]) return false;
  return Boolean(
    INTERIOR_PARENT_ZONE[zoneId] ||
      zoneId.startsWith('valenhold_') ||
      zoneId.startsWith('guild_hall_') ||
      ZONE_METADATA[zoneId]?.isInterior
  );
}

/** Resolves any building interior, Guild Hall, or hidden lair zoneId to its parent overworld zoneId. */
export function getParentOverworldZone(zoneId: string | null | undefined): string {
  if (!zoneId) return 'valenhold';
  if (INTERIOR_PARENT_ZONE[zoneId]) return INTERIOR_PARENT_ZONE[zoneId];
  if (LAIR_PARENT_ZONE[zoneId]) return LAIR_PARENT_ZONE[zoneId];
  if (zoneId.startsWith('valenhold_') || zoneId.startsWith('guild_hall_')) return 'valenhold';
  return zoneId;
}

export function getPortalRect(portal: PortalState): PortalRect {
  if (portal.rect) return portal.rect;
  return {
    minX: portal.x - 0.1,
    minY: portal.y - 0.1,
    maxX: portal.x + 1.1,
    maxY: portal.y + 1.1
  };
}

export function isPointInPortal(px: number, py: number, portal: PortalState): boolean {
  if (portal.rect) {
    const cx = px + 0.5;
    const cy = portal.style === 'door' && portal.edge === 'north' ? py + 0.8 : py + 0.5;
    return cx >= portal.rect.minX && cx <= portal.rect.maxX && cy >= portal.rect.minY && cy <= portal.rect.maxY;
  }
  return Math.hypot(portal.x - px, portal.y - py) <= 0.62;
}

export function distanceToPortal(px: number, py: number, portal: PortalState): number {
  const r = getPortalRect(portal);
  const cx = px + 0.5;
  const cy = portal.style === 'door' && portal.edge === 'north' ? py + 0.8 : py + 0.5;
  const clampedX = Math.max(r.minX, Math.min(r.maxX, cx));
  const clampedY = Math.max(r.minY, Math.min(r.maxY, cy));
  return Math.hypot(cx - clampedX, cy - clampedY);
}

export type SignpostTheme = 'wood' | 'driftwood' | 'bone' | 'ice' | 'stone' | 'sandstone' | 'starlight' | 'obsidian';

export function getZoneSignpostTheme(
  map: Pick<ZoneMapData, 'id' | 'tiles' | 'isInstance' | 'isProceduralRift'>
): SignpostTheme {
  switch (map.id) {
    case 'valenhold':
    case 'tutorial_island':
    case 'meadows':
    case 'sunbrook_crossing':
    case 'whisperwood':
    case 'briarwood_thicket':
    case 'briarwood_chapel_grounds':
    case 'blightwood_outskirts':
    case 'blightwood_glade':
    case 'goblin_outpost':
    case 'frontier_outpost':
    case 'ironfang_timberlands':
      return 'wood';
    case 'mirrorlake':
      return 'driftwood';
    case 'ruins':
    case 'sunken_catacombs':
    case 'bonechill_barrows':
    case 'ashen_citadel':
    case 'slag_trenches':
      return 'bone';
    case 'frostpeak_summit':
    case 'glacier_ridge':
      return 'ice';
    case 'ironpeak':
    case 'ironpeak_depths':
    case 'meadows_quarry':
    case 'highland_watch':
    case 'ironfang_fortress':
    case 'vanguard_camp':
    case 'cinder_flats':
    case 'foundry_approach':
      return 'stone';
    case 'sunscorched_dunes':
    case 'oasis_haven':
    case 'dune_caravan_road':
    case 'mirage_canyon':
    case 'sunken_obelisk_basin':
    case 'sunspire_approaches':
      return 'sandstone';
    case 'starlight_cove':
    case 'starlight_shoals':
      return 'starlight';
    case 'obsidian_caldera':
    case 'caldera_core':
      return 'obsidian';
    default: {
      let cryptCount = 0;
      let sanctumCount = 0;
      let snowIceCount = 0;
      let sandCount = 0;
      for (const row of map.tiles) {
        for (const tile of row) {
          if (tile === 'floor_crypt') cryptCount++;
          else if (tile === 'floor_sanctum') sanctumCount++;
          else if (tile === 'snow' || tile === 'ice') snowIceCount++;
          else if (tile === 'sand') sandCount++;
        }
      }
      if (snowIceCount > 0 && snowIceCount >= Math.max(cryptCount, sanctumCount, sandCount)) return 'ice';
      if (cryptCount > 0 && cryptCount >= sanctumCount) return 'bone';
      if (sanctumCount > 0) return 'starlight';
      if (sandCount > 0) return 'sandstone';
      return map.isInstance || map.isProceduralRift ? 'bone' : 'wood';
    }
  }
}

export interface PortalSignpostPos {
  x: number;
  y: number;
  direction: 'north' | 'south' | 'east' | 'west';
}

export interface SolidTileRect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const SOLID_TILES = new Set<TileType>(['water', 'wall', 'cliff', 'tree', 'fountain']);
// Foot-anchored collision box matching visual boots & ground shadow (x+0.5, y+0.96)
// so tall 2.5D structures (trees, fountains, cottages) never create invisible walls in front of them!
const PLAYER_FOOT_HALF_W = 0.25;
const PLAYER_FOOT_MIN_Y = 0.66;
const PLAYER_FOOT_MAX_Y = 0.96;

export function getPlayerFootBox(x: number, y: number): SolidTileRect {
  return {
    minX: x + 0.5 - PLAYER_FOOT_HALF_W,
    maxX: x + 0.5 + PLAYER_FOOT_HALF_W,
    minY: y + PLAYER_FOOT_MIN_Y,
    maxY: y + PLAYER_FOOT_MAX_Y
  };
}

/**
 * Returns the exact visual base collision rectangle for a solid tile in world tile coords,
 * or null if the tile is walkable. Adjacent solid tiles seal their shared edges so forest
 * borders and walls remain 100% leak-proof while exposed edges hug the real trunk, basin, or wall!
 */
export function getSolidTileCollider(map: ZoneMapData, tx: number, ty: number): SolidTileRect | null {
  if (tx < 0 || ty < 0 || tx >= map.width || ty >= map.height) {
    return { minX: tx, minY: ty, maxX: tx + 1, maxY: ty + 1 };
  }
  const tile = map.tiles[ty][tx];
  if (!SOLID_TILES.has(tile)) return null;

  const sealsEdge = (nx: number, ny: number): boolean =>
    nx < 0 || ny < 0 || nx >= map.width || ny >= map.height || SOLID_TILES.has(map.tiles[ny][nx]);

  let leftInset = 0;
  let rightInset = 0;
  let topInset = 0;
  let bottomInset = 0;

  if (tile === 'tree') {
    // Matches 44x56 tree trunk + root base (x: +0.24..+0.76, y: +0.56..+0.94); canopy overhead stays clear!
    leftInset = 0.24;
    rightInset = 0.24;
    topInset = 0.56;
    bottomInset = 0.06;
  } else if (tile === 'fountain') {
    // Matches 32x32 elliptical carved stone fountain basin (x: +0.08..+0.92, y: +0.20..+0.86)
    leftInset = 0.08;
    rightInset = 0.08;
    topInset = 0.2;
    bottomInset = 0.14;
  } else if (tile === 'wall') {
    if (map.id === 'valenhold') {
      // Valenhold outdoor cottage/tower timber facade & roof overhang margins
      leftInset = 0.18;
      rightInset = 0.18;
      topInset = 0.25;
      bottomInset = 0.1;
    } else {
      // Dungeon & interior masonry walls
      leftInset = 0.04;
      rightInset = 0.04;
      topInset = 0.06;
      bottomInset = 0.04;
    }
  } else if (tile === 'water') {
    // Tight shoreline inset matching scalloped grassy bank lip so boots stay dry right up to the bank
    leftInset = 0.06;
    rightInset = 0.06;
    topInset = 0.06;
    bottomInset = 0.06;
  }

  return {
    minX: sealsEdge(tx - 1, ty) ? tx : tx + leftInset,
    maxX: sealsEdge(tx + 1, ty) ? tx + 1 : tx + 1 - rightInset,
    minY: sealsEdge(tx, ty - 1) ? ty : ty + topInset,
    maxY: sealsEdge(tx, ty + 1) ? ty + 1 : ty + 1 - bottomInset
  };
}

export function getResourceNodeColliders(
  node: Pick<ResourceNodeState, 'kind' | 'x' | 'y' | 'hp' | 'depletedUntil'> &
    Partial<Pick<ResourceNodeState, 'id' | 'tierId'>>,
  nowMs?: number
): SolidTileRect[] {
  const depleted = node.hp <= 0 || (typeof nowMs === 'number' && node.depletedUntil > nowMs);
  const nx = node.x;
  const ny = node.y;
  switch (node.kind) {
    case 'tree':
      // Harvestable timber tree trunk base (or compact stump when felled)
      return [
        depleted
          ? { minX: nx + 0.24, maxX: nx + 0.76, minY: ny + 0.56, maxY: ny + 0.92 }
          : { minX: nx + 0.24, maxX: nx + 0.76, minY: ny + 0.56, maxY: ny + 0.94 }
      ];
    case 'ore_vein':
      return [
        depleted
          ? { minX: nx + 0.24, maxX: nx + 0.76, minY: ny + 0.56, maxY: ny + 0.9 }
          : { minX: nx + 0.14, maxX: nx + 0.86, minY: ny + 0.42, maxY: ny + 0.92 }
      ];
    case 'rune_essence_rock':
      return [
        depleted
          ? { minX: nx + 0.24, maxX: nx + 0.76, minY: ny + 0.56, maxY: ny + 0.9 }
          : { minX: nx + 0.18, maxX: nx + 0.82, minY: ny + 0.44, maxY: ny + 0.92 }
      ];
    case 'rune_altar': {
      // 44x44 carved stone altar dais (~1.375 tiles wide), plus twin flanking ice crystal spires on Frostpeak Summit
      const altarBoxes: SolidTileRect[] = [
        { minX: nx - 0.14, maxX: nx + 1.14, minY: ny + 0.34, maxY: ny + 0.94 }
      ];
      if (node.id === 'altar_frostpeak') {
        altarBoxes.unshift({ minX: nx - 0.42, maxX: nx - 0.12, minY: ny + 0.44, maxY: ny + 0.94 });
        altarBoxes.push({ minX: nx + 1.12, maxX: nx + 1.42, minY: ny + 0.44, maxY: ny + 0.94 });
      }
      return altarBoxes;
    }
    case 'cauldron':
      // Unified 3-workstation Alchemy Cauldron: West Stone Mortar Pedestal (-0.88t), Center Cauldron, East Potion Vial Rack (+0.88t)
      return [
        { minX: nx - 0.60, maxX: nx - 0.14, minY: ny + 0.42, maxY: ny + 0.94 },
        { minX: nx + 0.12, maxX: nx + 0.88, minY: ny + 0.40, maxY: ny + 0.94 },
        { minX: nx + 1.14, maxX: nx + 1.62, minY: ny + 0.38, maxY: ny + 0.94 }
      ];
    case 'fletching_bench':
      // 44x38 bowyer & arrowsmith timber workbench (~1.375 tiles wide)
      return [{ minX: nx - 0.14, maxX: nx + 1.14, minY: ny + 0.36, maxY: ny + 0.94 }];
    case 'crafting_bench':
      // 44x38 jeweler & artisan crafting bench (~1.375 tiles wide)
      return [{ minX: nx - 0.14, maxX: nx + 1.14, minY: ny + 0.36, maxY: ny + 0.94 }];
    case 'wayfaring_course':
      // 40x44 Wayfaring trail obstacle post & hurdle frame
      return [{ minX: nx + 0.04, maxX: nx + 0.96, minY: ny + 0.44, maxY: ny + 0.94 }];
    case 'farm_plot':
      // 48x38 raised timber farming planter bed (~1.5 tiles wide)
      return [{ minX: nx - 0.20, maxX: nx + 1.20, minY: ny + 0.28, maxY: ny + 0.94 }];
    case 'ranch_pen':
      // 50x42 fenced pasture livestock pen (~1.56 tiles wide)
      return [{ minX: nx - 0.24, maxX: nx + 1.24, minY: ny + 0.24, maxY: ny + 0.94 }];
    case 'campfire': {
      const stationTier = getCookingStationTier(node.id, node.tierId);
      if (stationTier <= 1) {
        // Tier 1 Wilderness Campfire: West Chopping Block / Prep Stump (-0.62t) + Center Fire Ring
        return [
          { minX: nx - 0.36, maxX: nx + 0.10, minY: ny + 0.48, maxY: ny + 0.92 },
          { minX: nx + 0.12, maxX: nx + 0.88, minY: ny + 0.36, maxY: ny + 0.92 }
        ];
      }
      const isIndoor = isIndoorCookingStation(node.id, node.tierId);
      const isGrand = isGrandKitchenNode(node.id);
      if (isIndoor) {
        // Indoor Grand Tavern / Guild Master Kitchen: West Butcher Prep Island + Central Hearth Kitchen + East Copper Cauldron Range
        return [
          { minX: nx - 1.62, maxX: nx - 0.53, minY: ny + 0.12, maxY: ny + 0.92 },
          { minX: nx - 0.60, maxX: nx + 1.60, minY: ny + 0.12, maxY: ny + 0.92 },
          { minX: nx + 1.63, maxX: nx + 2.72, minY: ny + 0.12, maxY: ny + 0.92 }
        ];
      }
      if (isGrand) {
        // Grand Outdoor Brick Kitchen (72x48 prep counter + brick hearth oven + flanking pergola timber posts; front brick apron stays walkable!)
        return [{ minX: nx - 0.84, maxX: nx + 1.84, minY: ny + 0.12, maxY: ny + 0.92 }];
      }
      // Compact Field Kitchen (54x44 prep counter + stone field oven) + Left Driftwood Pergola Post + East Serving Shelf & Right Post
      return [
        { minX: nx - 0.76, maxX: nx - 0.56, minY: ny + 0.14, maxY: ny + 0.78 },
        { minX: nx - 0.34, maxX: nx + 1.34, minY: ny + 0.14, maxY: ny + 0.92 },
        { minX: nx + 1.22, maxX: nx + 1.76, minY: ny + 0.18, maxY: ny + 0.92 }
      ];
    }
    case 'anvil': {
      const smithMeta = getSmithingStationMeta(node.id, node.tierId);
      if (smithMeta.isIndoor) {
        // Indoor Grand Master Foundry: West Bellows+Blast Smelter + Center Anvil/Forge + East Armorer's Bench + Far-East Grindstone + Front-East Quench Barrel
        return [
          { minX: nx - 2.34, maxX: nx - 0.18, minY: ny + 0.12, maxY: ny + 0.92 },
          { minX: nx - 0.22, maxX: nx + 1.22, minY: ny + 0.16, maxY: ny + 0.92 },
          { minX: nx + 1.23, maxX: nx + 2.27, minY: ny + 0.18, maxY: ny + 0.92 },
          { minX: nx + 2.36, maxX: nx + 3.16, minY: ny + 0.30, maxY: ny + 0.84 },
          { minX: nx + 2.52, maxX: nx + 3.32, minY: ny + 1.18, maxY: ny + 1.68 }
        ];
      }
      if (smithMeta.role === 'smelter') {
        // Outdoor Blast Smelter: Left Pumping Bellows + Blast Smelter Kiln & Ingot Mold Table + East Oak Quench Barrel
        return [
          { minX: nx - 0.98, maxX: nx - 0.44, minY: ny + 0.40, maxY: ny + 0.92 },
          { minX: nx - 0.48, maxX: nx + 1.48, minY: ny + 0.12, maxY: ny + 0.92 },
          { minX: nx + 1.54, maxX: nx + 2.34, minY: ny + 0.40, maxY: ny + 0.94 }
        ];
      }
      // Outdoor Quarry Forge & Anvil: West Quench Barrel + Cast-Iron Mold Bench + Center Furnace/Anvil + East Armor Stake & Sandstone Grindstone
      return [
        { minX: nx - 1.50, maxX: nx - 0.20, minY: ny + 0.36, maxY: ny + 0.94 },
        { minX: nx - 0.24, maxX: nx + 1.24, minY: ny + 0.16, maxY: ny + 0.92 },
        { minX: nx + 1.24, maxX: nx + 2.48, minY: ny + 0.36, maxY: ny + 0.94 }
      ];
    }
    case 'fishing_spot':
    case 'herb_patch':
    default:
      return [];
  }
}

export function getResourceNodeCollider(
  node: Pick<ResourceNodeState, 'kind' | 'x' | 'y' | 'hp' | 'depletedUntil'> &
    Partial<Pick<ResourceNodeState, 'id' | 'tierId'>>,
  nowMs?: number
): SolidTileRect | null {
  const list = getResourceNodeColliders(node, nowMs);
  if (list.length === 0) return null;
  if (list.length === 1) return list[0];
  // Return the central workstation rect when callers expect a single bounding box
  return list[1] ?? list[0];
}

export function isTileWalkable(map: ZoneMapData, x: number, y: number): boolean {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= map.width || iy >= map.height) return false;
  return !SOLID_TILES.has(map.tiles[iy][ix]);
}

export function isBoxWalkable(map: ZoneMapData, x: number, y: number): boolean {
  const foot = getPlayerFootBox(x, y);
  if (foot.minX < 0 || foot.maxX > map.width || foot.minY < 0 || foot.maxY > map.height) {
    return false;
  }
  // Keep hero's upper body on-map along open north roads
  if (y < -0.18) {
    return false;
  }
  const startTx = Math.floor(foot.minX);
  const endTx = Math.floor(Math.max(foot.minX, foot.maxX - 1e-6));
  const startTy = Math.floor(foot.minY);
  const endTy = Math.floor(Math.max(foot.minY, foot.maxY - 1e-6));

  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const solid = getSolidTileCollider(map, tx, ty);
      if (!solid) continue;
      if (foot.maxX > solid.minX && foot.minX < solid.maxX && foot.maxY > solid.minY && foot.minY < solid.maxY) {
        return false;
      }
    }
  }

  // Physical skilling & crafting structures (trees, rocks, altars, cauldrons + side mortar/rack, benches, farm plots, ranch pens, kitchens & foundries)
  const nodes = map.resourceNodes;
  if (nodes && nodes.length > 0) {
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      const padX = node.kind === 'campfire' || node.kind === 'anvil' ? 3.6 : 2.0;
      const padY = node.kind === 'anvil' ? 2.0 : 1.2;
      if (
        node.x + padX < foot.minX ||
        node.x - padX > foot.maxX ||
        node.y + padY < foot.minY ||
        node.y - 0.5 > foot.maxY
      ) {
        continue;
      }
      const solids = getResourceNodeColliders(node);
      for (let s = 0; s < solids.length; s++) {
        const solid = solids[s];
        if (foot.maxX > solid.minX && foot.minX < solid.maxX && foot.maxY > solid.minY && foot.minY < solid.maxY) {
          return false;
        }
      }
    }
  }

  // Physical world & interior props (fences, tree stumps, boulders, braziers, counters, tables, crates, shelves, racks, minecarts, and solid archway pillars!)
  const props = getZoneWorldProps(map.id);
  if (props && props.length > 0) {
    for (let i = 0; i < props.length; i++) {
      const prop = props[i];
      if (prop.groundLayer) continue;
      if (prop.x + 3.4 < foot.minX || prop.x - 2.4 > foot.maxX || prop.y + 1.2 < foot.minY || prop.y > foot.maxY) {
        continue;
      }
      const solids = getWorldPropColliders(prop);
      for (let s = 0; s < solids.length; s++) {
        const solid = solids[s];
        if (foot.maxX > solid.minX && foot.minX < solid.maxX && foot.maxY > solid.minY && foot.minY < solid.maxY) {
          return false;
        }
      }
    }
  }

  // Physical Wooden Town Quest Boards (double-posted timber noticeboards mounted on stone plinths)
  if (map.npcs && map.npcs.length > 0) {
    for (let i = 0; i < map.npcs.length; i++) {
      const npc = map.npcs[i];
      if (npc.role !== 'quest_board') continue;
      if (npc.x + 1.4 < foot.minX || npc.x - 0.4 > foot.maxX || npc.y + 1.1 < foot.minY || npc.y > foot.maxY) {
        continue;
      }
      if (
        foot.maxX > npc.x - 0.04 &&
        foot.minX < npc.x + 1.04 &&
        foot.maxY > npc.y + 0.54 &&
        foot.minY < npc.y + 0.95
      ) {
        return false;
      }
    }
  }

  // Physical OSRS Interactive Quest World Props (braziers, chests, bells, flour sacks, shelves, mortars — floor loose_board stays walkable!)
  const questProps = getQuestWorldPropsForZone(map.id);
  if (questProps.length > 0) {
    for (let i = 0; i < questProps.length; i++) {
      const qp = questProps[i];
      if (qp.visualKind === 'loose_board') continue;
      if (qp.x + 1.1 < foot.minX || qp.x - 0.2 > foot.maxX || qp.y + 1.1 < foot.minY || qp.y > foot.maxY) {
        continue;
      }
      if (
        foot.maxX > qp.x + 0.16 &&
        foot.minX < qp.x + 0.84 &&
        foot.maxY > qp.y + 0.44 &&
        foot.minY < qp.y + 0.92
      ) {
        return false;
      }
    }
  }

  // Physical Standing Obelisks, Reliquaries, Lanterns, Pylons & Bells (floor weight_plate & star_tile stay walkable!)
  if (map.obelisks && map.obelisks.length > 0) {
    for (let i = 0; i < map.obelisks.length; i++) {
      const ob = map.obelisks[i];
      if (ob.kind === 'weight_plate' || ob.kind === 'star_tile') continue;
      if (ob.x + 1.1 < foot.minX || ob.x - 0.2 > foot.maxX || ob.y + 1.1 < foot.minY || ob.y > foot.maxY) {
        continue;
      }
      if (
        foot.maxX > ob.x + 0.18 &&
        foot.minX < ob.x + 0.82 &&
        foot.maxY > ob.y + 0.46 &&
        foot.minY < ob.y + 0.92
      ) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Finds the nearest walkable coordinate around (x, y) so returning players whose saved
 * location overlaps a newly solid structure are gently nudged onto the closest open spot
 * instead of getting stuck or teleported across the map.
 */
export function findNearestWalkablePos(map: ZoneMapData, x: number, y: number): { x: number; y: number } {
  if (Number.isFinite(x) && Number.isFinite(y) && isBoxWalkable(map, x, y)) {
    return { x, y };
  }
  if (Number.isFinite(x) && Number.isFinite(y)) {
    // Prefer nudging south first (front apron of kitchens/counters/walls), then spiral radially
    const radii = [0.4, 0.75, 1.1, 1.5, 2.0, 2.6, 3.2];
    const dirs: Array<[number, number]> = [
      [0, 1],
      [-0.5, 1],
      [0.5, 1],
      [-1, 0],
      [1, 0],
      [0, -1],
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1]
    ];
    for (const r of radii) {
      for (const [dx, dy] of dirs) {
        const mag = Math.hypot(dx, dy);
        const cx = x + (dx / mag) * r;
        const cy = y + (dy / mag) * r;
        if (isBoxWalkable(map, cx, cy)) {
          return { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)) };
        }
      }
    }
  }
  return { x: map.spawnX, y: map.spawnY };
}

export function isCloseGatherNodeKind(kind: ResourceNodeState['kind']): boolean {
  return kind === 'herb_patch' || kind === 'ore_vein' || kind === 'tree' || kind === 'rune_essence_rock';
}

export function getResourceNodeInteractRange(kind: ResourceNodeState['kind']): number {
  if (kind === 'fishing_spot') return 2.35;
  if (
    kind === 'campfire' ||
    kind === 'anvil' ||
    kind === 'cauldron' ||
    kind === 'rune_altar' ||
    kind === 'fletching_bench' ||
    kind === 'crafting_bench' ||
    kind === 'farm_plot' ||
    kind === 'ranch_pen' ||
    kind === 'wayfaring_course'
  ) {
    return 1.85;
  }
  return 1.22;
}

/**
 * Returns true only when a player is already standing in a clean, flush harvesting position
 * beside a resource node so horizontal axe/pickaxe/forage animations visibly contact the target
 * (never above/behind a tree or rock, too far below, or too far left/right).
 */
export function isAtCleanResourceGatherSpot(
  map: ZoneMapData,
  node: Pick<ResourceNodeState, 'kind' | 'x' | 'y'>,
  x: number,
  y: number
): boolean {
  const dist = Math.hypot(x - node.x, y - node.y);
  if (node.kind === 'fishing_spot') {
    if (dist > getResourceNodeInteractRange(node.kind)) return false;
    // Avoid fishing directly upward from right underneath a spot when a clean side/pier/north spot is 1-2 steps away
    const isDirectlySouthUnderSpot = y > node.y + 0.35 && Math.abs(x - node.x) < 0.72;
    if (isDirectlySouthUnderSpot) {
      const better = findBestResourceGatherSpot(map, node, x, y);
      if (
        better &&
        (better.y <= node.y + 0.35 || Math.abs(better.x - node.x) >= 0.72) &&
        Math.hypot(better.x - x, better.y - y) <= 2.6
      ) {
        return false;
      }
    }
    return true;
  }
  if (!isCloseGatherNodeKind(node.kind)) {
    return dist <= getResourceNodeInteractRange(node.kind);
  }
  const minSideX = node.kind === 'herb_patch' ? 0.54 : 0.68;
  const maxSideX = 1.04;
  const maxSideDy = 0.24;
  if (
    Math.abs(x - node.x) >= minSideX &&
    Math.abs(x - node.x) <= maxSideX &&
    Math.abs(y - (node.y + 0.04)) <= maxSideDy &&
    isBoxWalkable(map, x, y)
  ) {
    return true;
  }
  const best = findBestResourceGatherSpot(map, node, x, y);
  if (!best) return dist <= getResourceNodeInteractRange(node.kind);
  return Math.hypot(x - best.x, y - best.y) <= 0.2;
}

/**
 * Picks the cleanest walkable standing spot flush beside a resource node so players visibly
 * kneel beside herbs, swing directly into ore veins/trees/rune rocks, or cast from clean
 * side/north/diagonal shorelines and piers rather than standing directly beneath a fishing spot.
 */
export function findBestResourceGatherSpot(
  map: ZoneMapData,
  node: Pick<ResourceNodeState, 'kind' | 'x' | 'y'>,
  fromX: number,
  fromY: number
): { x: number; y: number } | null {
  const pickClosestWalkable = (points: Array<{ x: number; y: number }>): { x: number; y: number } | null => {
    const valid = points.filter((p) => isBoxWalkable(map, p.x, p.y));
    if (valid.length === 0) return null;
    valid.sort((a, b) => Math.hypot(a.x - fromX, a.y - fromY) - Math.hypot(b.x - fromX, b.y - fromY));
    return { x: Number(valid[0].x.toFixed(2)), y: Number(valid[0].y.toFixed(2)) };
  };

  if (isCloseGatherNodeKind(node.kind)) {
    const sideOffset =
      node.kind === 'herb_patch'
        ? 0.74
        : node.kind === 'tree'
          ? 0.86
          : node.kind === 'rune_essence_rock'
            ? 0.88
            : 0.9;
    const sideYOffset = 0.04;

    // 1. Primary: flush horizontal left/right flanks so tools/hands visibly contact the trunk or ore face
    const primaryFlank = pickClosestWalkable([
      { x: node.x - sideOffset, y: node.y + sideYOffset },
      { x: node.x + sideOffset, y: node.y + sideYOffset }
    ]);
    if (primaryFlank) return primaryFlank;

    // 2. Nearby horizontal flank tolerances (if a neighbor prop/cliff barely grazes the exact offset)
    const nearbySideFlank = pickClosestWalkable([
      { x: node.x - (sideOffset - 0.1), y: node.y + sideYOffset },
      { x: node.x + (sideOffset - 0.1), y: node.y + sideYOffset },
      { x: node.x - (sideOffset + 0.08), y: node.y + sideYOffset },
      { x: node.x + (sideOffset + 0.08), y: node.y + sideYOffset },
      { x: node.x - 1, y: node.y },
      { x: node.x + 1, y: node.y }
    ]);
    if (nearbySideFlank) return nearbySideFlank;

    // 3. Slightly shifted side flanks (still squarely beside the node, never above or too far below!)
    const shiftedSideFlank = pickClosestWalkable([
      { x: node.x - sideOffset, y: node.y + 0.18 },
      { x: node.x + sideOffset, y: node.y + 0.18 },
      { x: node.x - sideOffset, y: node.y - 0.12 },
      { x: node.x + sideOffset, y: node.y - 0.12 }
    ]);
    if (shiftedSideFlank) return shiftedSideFlank;

    // 4. Front/South flank ONLY when both left and right sides are completely walled off
    const southFlank = pickClosestWalkable(
      node.kind === 'herb_patch'
        ? [
            { x: node.x, y: node.y + 0.72 },
            { x: node.x, y: node.y + 1 }
          ]
        : [
            { x: node.x, y: node.y + 0.86 },
            { x: node.x, y: node.y + 0.96 },
            { x: node.x, y: node.y + 1 }
          ]
    );
    if (southFlank) return southFlank;

    // 5. Tight lower diagonals before ever resorting to standing north/behind a tree or rock
    const lowerDiag = pickClosestWalkable([
      { x: node.x - 0.78, y: node.y + 0.72 },
      { x: node.x + 0.78, y: node.y + 0.72 },
      { x: node.x - 1, y: node.y + 1 },
      { x: node.x + 1, y: node.y + 1 }
    ]);
    if (lowerDiag) return lowerDiag;

    // 6. Last-resort north fallback ONLY if west, east, and south are all physically blocked
    return pickClosestWalkable([
      { x: node.x, y: node.y - 0.82 },
      { x: node.x, y: node.y - 1 },
      { x: node.x - 0.78, y: node.y - 0.78 },
      { x: node.x + 0.78, y: node.y - 0.78 },
      { x: node.x - 1, y: node.y - 1 },
      { x: node.x + 1, y: node.y - 1 }
    ]);
  }

  if (node.kind === 'fishing_spot') {
    // 1. Cleanest 2.5D fishing angles: flush West/East shoreline or pier (unobstructed side-cast)
    const sideBank = pickClosestWalkable([
      { x: node.x - 1, y: node.y },
      { x: node.x + 1, y: node.y }
    ]);
    if (sideBank) return sideBank;

    const northCandidates = [
      { x: node.x, y: node.y - 1 },
      { x: node.x - 1, y: node.y - 1 },
      { x: node.x + 1, y: node.y - 1 }
    ];
    const lowerDiagCandidates = [
      { x: node.x - 1, y: node.y + 1 },
      { x: node.x + 1, y: node.y + 1 }
    ];

    // 2. If already on the south bank, step 1 tile sideways to a clean lower diagonal on the SAME
    //    shoreline before trying to hike around a river/pond to the opposite north bank!
    if (fromY > node.y + 0.35) {
      const lowerDiagBank = pickClosestWalkable(lowerDiagCandidates);
      if (lowerDiagBank) return lowerDiagBank;

      const northBank = pickClosestWalkable(northCandidates);
      if (northBank) return northBank;
    } else {
      // Approaching from north/pier/side: prefer north bank & upper diagonals (casting cleanly downward)
      const northBank = pickClosestWalkable(northCandidates);
      if (northBank) return northBank;

      const lowerDiagBank = pickClosestWalkable(lowerDiagCandidates);
      if (lowerDiagBank) return lowerDiagBank;
    }

    // 3. Straight south ONLY if all 7 cleaner shoreline angles are blocked/water
    return pickClosestWalkable([{ x: node.x, y: node.y + 1 }]);
  }

  if (isBoxWalkable(map, node.x, node.y)) {
    return { x: node.x, y: node.y };
  }

  const adjacent: Array<{ x: number; y: number }> = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      adjacent.push({ x: node.x + dx, y: node.y + dy });
    }
  }
  return pickClosestWalkable(adjacent);
}

export function getPortalSignpostPos(map: ZoneMapData, portal: PortalState): PortalSignpostPos {
  const r = getPortalRect(portal);
  const edge = portal.edge ?? 'west';

  const candidates: Array<{ x: number; y: number }> = [];
  if (portal.style === 'door') {
    candidates.push(
      { x: r.maxX + 0.48, y: r.minY + 0.58 },
      { x: r.minX - 0.48, y: r.minY + 0.58 },
      { x: r.maxX + 0.56, y: r.maxY + 0.25 },
      { x: r.minX - 0.56, y: r.maxY + 0.25 }
    );
  } else if (edge === 'west') {
    candidates.push(
      { x: r.maxX + 0.48, y: r.minY - 0.34 },
      { x: r.maxX + 0.48, y: r.maxY + 0.34 },
      { x: r.maxX + 0.42, y: r.minY + 0.32 },
      { x: r.maxX + 0.42, y: r.maxY - 0.32 }
    );
  } else if (edge === 'east') {
    candidates.push(
      { x: r.minX - 0.48, y: r.minY - 0.34 },
      { x: r.minX - 0.48, y: r.maxY + 0.34 },
      { x: r.minX - 0.42, y: r.minY + 0.32 },
      { x: r.minX - 0.42, y: r.maxY - 0.32 }
    );
  } else if (edge === 'north') {
    candidates.push(
      { x: r.minX - 0.38, y: r.maxY + 0.48 },
      { x: r.maxX + 0.38, y: r.maxY + 0.48 },
      { x: r.maxX - 0.28, y: r.maxY + 0.48 },
      { x: r.minX + 0.28, y: r.maxY + 0.48 }
    );
  } else {
    candidates.push(
      { x: r.maxX + 0.38, y: r.minY - 0.62 },
      { x: r.minX - 0.38, y: r.minY - 0.62 },
      { x: r.maxX - 0.38, y: r.minY - 0.55 },
      { x: r.minX + 0.38, y: r.minY - 0.55 }
    );
  }

  const isInsideRect = (x: number, y: number): boolean =>
    x >= r.minX - 0.05 && x <= r.maxX + 0.05 && y >= r.minY - 0.05 && y <= r.maxY + 0.05;

  const isBlockedByEntity = (x: number, y: number): boolean => {
    for (const npc of map.npcs) {
      if (Math.hypot(x - (npc.x + 0.5), y - (npc.y + 0.5)) < 0.75) return true;
    }
    for (const node of map.resourceNodes ?? []) {
      if (Math.hypot(x - (node.x + 0.5), y - (node.y + 0.5)) < 0.75) return true;
    }
    return false;
  };

  let best: { x: number; y: number; score: number } | null = null;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    if (c.x < 0.45 || c.x > map.width - 0.45 || c.y < 0.45 || c.y > map.height - 0.45) continue;
    if (isInsideRect(c.x, c.y)) continue;
    if (!isTileWalkable(map, c.x, c.y)) continue;
    if (isBlockedByEntity(c.x, c.y)) continue;

    const southClear = isTileWalkable(map, c.x, Math.min(map.height - 0.1, c.y + 0.65)) ? 1 : 0;
    const score = (candidates.length - i) * 2 + southClear;
    if (!best || score > best.score) {
      best = { x: c.x, y: c.y, score };
    }
  }

  if (best) {
    return { x: best.x, y: best.y, direction: edge };
  }

  const cx = (r.minX + r.maxX) * 0.5;
  const cy = (r.minY + r.maxY) * 0.5;
  const fx =
    edge === 'west'
      ? Math.min(map.width - 0.5, r.maxX + 0.5)
      : edge === 'east'
        ? Math.max(0.5, r.minX - 0.5)
        : cx;
  const fy =
    edge === 'north'
      ? Math.min(map.height - 0.5, r.maxY + 0.5)
      : edge === 'south'
        ? Math.max(0.5, r.minY - 0.5)
        : cy;
  return { x: fx, y: fy, direction: edge };
}

export function moveContinuous(
  map: ZoneMapData,
  x: number,
  y: number,
  vx: number,
  vy: number,
  dtSec: number,
  speed = PLAYER_SPEED_TILES_PER_SEC
): { x: number; y: number } {
  const mag = Math.hypot(vx, vy);
  if (mag < 0.001 || dtSec <= 0) return { x, y };

  const clampedMag = Math.min(1, mag);
  const nx = (vx / mag) * clampedMag;
  const ny = (vy / mag) * clampedMag;
  const stepDist = speed * dtSec;

  const steps = Math.max(1, Math.ceil(stepDist / 0.22));
  const subDx = (nx * stepDist) / steps;
  const subDy = (ny * stepDist) / steps;

  let curX = x;
  let curY = y;

  for (let i = 0; i < steps; i++) {
    if (subDx !== 0) {
      const candX = curX + subDx;
      if (isBoxWalkable(map, candX, curY)) {
        curX = candX;
      } else if (Math.abs(subDy) < 0.001) {
        const nudge = Math.min(0.16, Math.abs(subDx) * 1.15);
        if (isBoxWalkable(map, candX, curY + nudge)) {
          curY += nudge;
          curX = candX;
        } else if (isBoxWalkable(map, candX, curY - nudge)) {
          curY -= nudge;
          curX = candX;
        }
      }
    }

    if (subDy !== 0) {
      const candY = curY + subDy;
      if (isBoxWalkable(map, curX, candY)) {
        curY = candY;
      } else if (Math.abs(subDx) < 0.001) {
        const nudge = Math.min(0.16, Math.abs(subDy) * 1.15);
        if (isBoxWalkable(map, curX + nudge, candY)) {
          curX += nudge;
          curY = candY;
        } else if (isBoxWalkable(map, curX - nudge, candY)) {
          curX -= nudge;
          curY = candY;
        }
      }
    }
  }

  return { x: curX, y: curY };
}
