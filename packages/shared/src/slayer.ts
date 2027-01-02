import { MONSTER_TEMPLATES } from './monsters.js';
import type { PlayerState, SlayerTaskState, SlayerUnlockId } from './types.js';

export interface SlayerTaskPoolEntry {
  monsterTemplateId: string;
  zoneId: string;
  zoneName: string;
  minHeroLevel: number;
  minSlayerLevel: number;
  minCount: number;
  maxCount: number;
  xpPerKill: number;
  superiorName: string;
  isBossTask?: boolean;
}

export const SLAYER_TASK_POOL: SlayerTaskPoolEntry[] = [
  // Era 1: Heartland Valleys (Lv.1–20)
  {
    monsterTemplateId: 'emerald_slime',
    zoneId: 'meadows',
    zoneName: 'Whispering Meadows',
    minHeroLevel: 1,
    minSlayerLevel: 1,
    minCount: 8,
    maxCount: 13,
    xpPerKill: 26,
    superiorName: 'Choking Emerald Ooze'
  },
  {
    monsterTemplateId: 'cellar_gnawer',
    zoneId: 'lair_mill_cellar',
    zoneName: 'Old Mill Cellar',
    minHeroLevel: 3,
    minSlayerLevel: 1,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 38,
    superiorName: 'Plaguefang Gnawer King'
  },
  {
    monsterTemplateId: 'wild_boar',
    zoneId: 'meadows',
    zoneName: 'Whispering Meadows',
    minHeroLevel: 4,
    minSlayerLevel: 1,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 55,
    superiorName: 'Bristleback Alpha Boar'
  },
  {
    monsterTemplateId: 'crystal_slime',
    zoneId: 'lair_slime_crack',
    zoneName: 'Slime Crack',
    minHeroLevel: 5,
    minSlayerLevel: 1,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 64,
    superiorName: 'Prismatic Crystal Ooze'
  },
  {
    monsterTemplateId: 'timber_beetle',
    zoneId: 'lair_whisper_hollow',
    zoneName: 'Mossy Tree Hollow',
    minHeroLevel: 7,
    minSlayerLevel: 2,
    minCount: 7,
    maxCount: 11,
    xpPerKill: 78,
    superiorName: 'Ironbark Stag Beetle'
  },
  {
    monsterTemplateId: 'quarry_bat',
    zoneId: 'ironpeak_depths',
    zoneName: 'Ironpeak Deep Shafts',
    minHeroLevel: 8,
    minSlayerLevel: 2,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 90,
    superiorName: 'Echo-Wing Dreadbat'
  },
  {
    monsterTemplateId: 'briar_spider',
    zoneId: 'briarwood_thicket',
    zoneName: 'Briarwood Thicket',
    minHeroLevel: 8,
    minSlayerLevel: 2,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 95,
    superiorName: 'Broodmother Briar'
  },
  {
    monsterTemplateId: 'goblin_looter',
    zoneId: 'lair_goblin_hut',
    zoneName: 'Goblin Raider Hut',
    minHeroLevel: 9,
    minSlayerLevel: 3,
    minCount: 7,
    maxCount: 11,
    xpPerKill: 105,
    superiorName: 'Ironfang Pillager Chief'
  },
  {
    monsterTemplateId: 'timber_wolf',
    zoneId: 'briarwood_thicket',
    zoneName: 'Briarwood Thicket',
    minHeroLevel: 11,
    minSlayerLevel: 3,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 125,
    superiorName: 'Dire Frostwolf'
  },
  {
    monsterTemplateId: 'moss_golem',
    zoneId: 'ironpeak_depths',
    zoneName: 'Ironpeak Deep Shafts',
    minHeroLevel: 11,
    minSlayerLevel: 3,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 132,
    superiorName: 'Runestone Quarry Colossus'
  },
  {
    monsterTemplateId: 'moss_troll',
    zoneId: 'blightwood_glade',
    zoneName: 'Blightwood Glade',
    minHeroLevel: 15,
    minSlayerLevel: 4,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 165,
    superiorName: 'Ancient Bramble Behemoth'
  },
  {
    monsterTemplateId: 'spore_warden',
    zoneId: 'blightwood_glade',
    zoneName: 'Blightwood Glade',
    minHeroLevel: 15,
    minSlayerLevel: 4,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 178,
    superiorName: 'Blightcap Arch-Warden'
  },
  {
    monsterTemplateId: 'elderwood_sentinel',
    zoneId: 'blightwood_glade',
    zoneName: 'Blightwood Glade',
    minHeroLevel: 18,
    minSlayerLevel: 5,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 195,
    superiorName: 'Heartwood Colossus'
  },
  // Era 2: Frontier Warfront & Crypts (Lv.21–40)
  {
    monsterTemplateId: 'goblin_bruiser',
    zoneId: 'ironfang_timberlands',
    zoneName: 'Ironfang Timberlands',
    minHeroLevel: 21,
    minSlayerLevel: 6,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 220,
    superiorName: 'Ironfang Crusher Chieftain'
  },
  {
    monsterTemplateId: 'goblin_shaman',
    zoneId: 'ironfang_timberlands',
    zoneName: 'Ironfang Timberlands',
    minHeroLevel: 24,
    minSlayerLevel: 7,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 245,
    superiorName: 'High Hex-Weaver'
  },
  {
    monsterTemplateId: 'goblin_scout',
    zoneId: 'goblin_outpost',
    zoneName: 'Goblin Outpost',
    minHeroLevel: 21,
    minSlayerLevel: 6,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 230,
    superiorName: 'Goblin Warlord'
  },
  {
    monsterTemplateId: 'frontier_direwolf',
    zoneId: 'ironfang_timberlands',
    zoneName: 'Ironfang Timberlands',
    minHeroLevel: 23,
    minSlayerLevel: 7,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 235,
    superiorName: 'Alpha Timber Direwolf'
  },
  {
    monsterTemplateId: 'ironfang_sapper',
    zoneId: 'lair_goblin_war_tunnel',
    zoneName: 'Goblin War-Tunnel',
    minHeroLevel: 26,
    minSlayerLevel: 8,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 265,
    superiorName: 'Blaster-Chief Sapper'
  },
  {
    monsterTemplateId: 'ironfang_siegebreaker',
    zoneId: 'ironfang_fortress',
    zoneName: 'Ironfang Fortress',
    minHeroLevel: 28,
    minSlayerLevel: 9,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 285,
    superiorName: 'Ironfang Battering Juggernaut'
  },
  {
    monsterTemplateId: 'barrow_ghoul',
    zoneId: 'bonechill_barrows',
    zoneName: 'Bonechill Barrows',
    minHeroLevel: 30,
    minSlayerLevel: 10,
    minCount: 8,
    maxCount: 13,
    xpPerKill: 305,
    superiorName: 'Barrow Wight Lord'
  },
  {
    monsterTemplateId: 'crypt_skeleton',
    zoneId: 'sunken_catacombs',
    zoneName: 'Sunken Catacombs',
    minHeroLevel: 31,
    minSlayerLevel: 10,
    minCount: 8,
    maxCount: 14,
    xpPerKill: 320,
    superiorName: 'Dread Crypt Champion'
  },
  {
    monsterTemplateId: 'crypt_wraith',
    zoneId: 'bonechill_barrows',
    zoneName: 'Bonechill Barrows',
    minHeroLevel: 32,
    minSlayerLevel: 11,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 335,
    superiorName: 'Banshee of the Barrows'
  },
  {
    monsterTemplateId: 'bone_archer',
    zoneId: 'sunken_catacombs',
    zoneName: 'Sunken Catacombs',
    minHeroLevel: 35,
    minSlayerLevel: 12,
    minCount: 8,
    maxCount: 14,
    xpPerKill: 365,
    superiorName: 'Cursed Bone Marksman'
  },
  {
    monsterTemplateId: 'dread_legionnaire',
    zoneId: 'ironfang_fortress',
    zoneName: 'Ironfang Fortress',
    minHeroLevel: 36,
    minSlayerLevel: 13,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 380,
    superiorName: 'Ironfang Praetorian Captain'
  },
  {
    monsterTemplateId: 'ossuary_reaver',
    zoneId: 'ironfang_fortress',
    zoneName: 'Ironfang Fortress',
    minHeroLevel: 37,
    minSlayerLevel: 13,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 395,
    superiorName: 'Sovereign Ossuary Executioner'
  },
  // Era 3: Ashen Borderlands (Lv.41–60)
  {
    monsterTemplateId: 'ashen_raider',
    zoneId: 'ruins',
    zoneName: 'Ashen Ruins',
    minHeroLevel: 41,
    minSlayerLevel: 15,
    minCount: 7,
    maxCount: 11,
    xpPerKill: 430,
    superiorName: 'Ashblood Reaver Captain'
  },
  {
    monsterTemplateId: 'orc_marauder',
    zoneId: 'ruins',
    zoneName: 'Ashen Ruins',
    minHeroLevel: 42,
    minSlayerLevel: 15,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 440,
    superiorName: 'Bloodtusk Warlord'
  },
  {
    monsterTemplateId: 'ash_stalker',
    zoneId: 'cinder_flats',
    zoneName: 'Cinder Flats',
    minHeroLevel: 44,
    minSlayerLevel: 17,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 475,
    superiorName: 'Cinder-Veil Apex Stalker'
  },
  {
    monsterTemplateId: 'ember_imp',
    zoneId: 'ruins',
    zoneName: 'Ashen Ruins',
    minHeroLevel: 45,
    minSlayerLevel: 18,
    minCount: 7,
    maxCount: 12,
    xpPerKill: 495,
    superiorName: 'Infernal Cinder Fiend'
  },
  {
    monsterTemplateId: 'slag_golem',
    zoneId: 'cinder_flats',
    zoneName: 'Cinder Flats',
    minHeroLevel: 46,
    minSlayerLevel: 18,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 515,
    superiorName: 'Molten Magma Behemoth'
  },
  {
    monsterTemplateId: 'foundry_automaton',
    zoneId: 'foundry_approach',
    zoneName: 'Foundry Viaduct',
    minHeroLevel: 49,
    minSlayerLevel: 20,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 545,
    superiorName: 'Prime Crucible Automaton'
  },
  {
    monsterTemplateId: 'dread_knight',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    minHeroLevel: 51,
    minSlayerLevel: 21,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 570,
    superiorName: 'Dread Sovereign'
  },
  {
    monsterTemplateId: 'choir_emberblade',
    zoneId: 'slag_trenches',
    zoneName: 'Slag Siege Trenches',
    minHeroLevel: 52,
    minSlayerLevel: 22,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 590,
    superiorName: 'High Choir Emberblade'
  },
  {
    monsterTemplateId: 'iron_golem',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    minHeroLevel: 55,
    minSlayerLevel: 24,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 640,
    superiorName: 'Colossal Obsidian Golem'
  },
  {
    monsterTemplateId: 'citadel_inquisitor',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Citadel',
    minHeroLevel: 57,
    minSlayerLevel: 25,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 685,
    superiorName: 'Arch-Inquisitor of the Choir'
  },
  // Era 4: Sunscorched Desert (Lv.61–80)
  {
    monsterTemplateId: 'dune_scorpion',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 61,
    minSlayerLevel: 28,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 720,
    superiorName: 'Dune Emperor Scorpion'
  },
  {
    monsterTemplateId: 'desert_raider',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 65,
    minSlayerLevel: 31,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 785,
    superiorName: 'Sunblade Corsair'
  },
  {
    monsterTemplateId: 'dune_hyena',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 61,
    minSlayerLevel: 28,
    minCount: 7,
    maxCount: 11,
    xpPerKill: 710,
    superiorName: 'Alpha Sand-Fang Matriarch'
  },
  {
    monsterTemplateId: 'sun_scarab',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 63,
    minSlayerLevel: 30,
    minCount: 7,
    maxCount: 11,
    xpPerKill: 745,
    superiorName: 'Gilded Sun-Scarab Matron'
  },
  {
    monsterTemplateId: 'caravan_brigand',
    zoneId: 'dune_caravan_road',
    zoneName: 'Dune Caravan Road',
    minHeroLevel: 65,
    minSlayerLevel: 31,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 790,
    superiorName: 'Red-Sash Caravan Captain'
  },
  {
    monsterTemplateId: 'sandstone_automaton',
    zoneId: 'dune_caravan_road',
    zoneName: 'Dune Caravan Road',
    minHeroLevel: 67,
    minSlayerLevel: 32,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 825,
    superiorName: 'Gilded Aqueduct Colossus'
  },
  {
    monsterTemplateId: 'dune_flameweaver',
    zoneId: 'dune_caravan_road',
    zoneName: 'Dune Caravan Road',
    minHeroLevel: 69,
    minSlayerLevel: 34,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 860,
    superiorName: 'Sirocco Flame-Caller'
  },
  {
    monsterTemplateId: 'sand_djinn',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunscorched Dunes',
    minHeroLevel: 69,
    minSlayerLevel: 34,
    minCount: 6,
    maxCount: 10,
    xpPerKill: 850,
    superiorName: 'Mirage Vizier Djinn'
  },
  {
    monsterTemplateId: 'canyon_wyvern',
    zoneId: 'mirage_canyon',
    zoneName: 'Mirage Canyon',
    minHeroLevel: 72,
    minSlayerLevel: 36,
    minCount: 6,
    maxCount: 9,
    xpPerKill: 905,
    superiorName: 'Crimson Gorge Sky-Wyvern'
  },
  {
    monsterTemplateId: 'mirage_siren',
    zoneId: 'mirage_canyon',
    zoneName: 'Mirage Canyon',
    minHeroLevel: 73,
    minSlayerLevel: 37,
    minCount: 6,
    maxCount: 9,
    xpPerKill: 925,
    superiorName: 'Prism-Song Mirage Sovereign'
  },
  {
    monsterTemplateId: 'mirage_stalker',
    zoneId: 'mirage_canyon',
    zoneName: 'Mirage Canyon',
    minHeroLevel: 74,
    minSlayerLevel: 38,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 940,
    superiorName: 'Phantom Mirage Stalker'
  },
  {
    monsterTemplateId: 'obelisk_sentinel',
    zoneId: 'sunken_obelisk_basin',
    zoneName: 'Sunken Obelisk Basin',
    minHeroLevel: 74,
    minSlayerLevel: 38,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 955,
    superiorName: 'Gilded Monolith Warden'
  },
  {
    monsterTemplateId: 'solar_acolyte',
    zoneId: 'sunken_obelisk_basin',
    zoneName: 'Sunken Obelisk Basin',
    minHeroLevel: 75,
    minSlayerLevel: 39,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 975,
    superiorName: 'High Cantor of the Sunspire'
  },
  {
    monsterTemplateId: 'sandstorm_elemental',
    zoneId: 'sunspire_approaches',
    zoneName: 'Sunspire Approaches',
    minHeroLevel: 77,
    minSlayerLevel: 40,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1005,
    superiorName: 'Haboob Tempest Sovereign'
  },
  {
    monsterTemplateId: 'sunspire_anubis_guard',
    zoneId: 'sunspire_approaches',
    zoneName: 'Sunspire Approaches',
    minHeroLevel: 78,
    minSlayerLevel: 41,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1030,
    superiorName: 'Jackal-Crowned Sunspire Champion'
  },
  {
    monsterTemplateId: 'sunspire_pyromancer',
    zoneId: 'sunspire_approaches',
    zoneName: 'Sunspire Approaches',
    minHeroLevel: 79,
    minSlayerLevel: 42,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1055,
    superiorName: 'Zenith Solar Magus'
  },
  // Era 5: Frostpeak Reaches (Lv.81–100)
  {
    monsterTemplateId: 'frost_yeti',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    minHeroLevel: 81,
    minSlayerLevel: 44,
    minCount: 5,
    maxCount: 9,
    xpPerKill: 1080,
    superiorName: 'Avalanche Matriarch Yeti'
  },
  {
    monsterTemplateId: 'frost_berserker',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    minHeroLevel: 85,
    minSlayerLevel: 48,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1160,
    superiorName: 'Frostfury Jarl'
  },
  {
    monsterTemplateId: 'glacier_wyrm',
    zoneId: 'frostpeak_summit',
    zoneName: 'Frostpeak Summit',
    minHeroLevel: 89,
    minSlayerLevel: 52,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1240,
    superiorName: 'Aurora Elder Wyrm'
  },
  {
    monsterTemplateId: 'rime_knight',
    zoneId: 'glacier_ridge',
    zoneName: 'Glacier Ridge',
    minHeroLevel: 94,
    minSlayerLevel: 56,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 1360,
    superiorName: 'Frostcrown Dreadlord'
  },
  // Era 6: Starlight Shoals (Lv.101–120)
  {
    monsterTemplateId: 'tidal_stalker',
    zoneId: 'starlight_shoals',
    zoneName: 'Starlight Shoals',
    minHeroLevel: 102,
    minSlayerLevel: 60,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1520,
    superiorName: 'Moonstone Reef Crusher'
  },
  {
    monsterTemplateId: 'abyssal_tidecaller',
    zoneId: 'starlight_shoals',
    zoneName: 'Starlight Shoals',
    minHeroLevel: 108,
    minSlayerLevel: 64,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1640,
    superiorName: 'Astral Maelstrom Weaver'
  },
  {
    monsterTemplateId: 'astral_leviathan_guard',
    zoneId: 'starlight_shoals',
    zoneName: 'Starlight Shoals',
    minHeroLevel: 114,
    minSlayerLevel: 68,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 1760,
    superiorName: 'Starlight Reef Sovereign'
  },
  // Era 7: Obsidian Caldera (Lv.121–140)
  {
    monsterTemplateId: 'caldera_magma_hound',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 121,
    minSlayerLevel: 72,
    minCount: 5,
    maxCount: 8,
    xpPerKill: 1850,
    superiorName: 'Infernal Alpha Hellhound'
  },
  {
    monsterTemplateId: 'caldera_ash_sentinel',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 126,
    minSlayerLevel: 76,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 2020,
    superiorName: 'Cinderplate Warden'
  },
  {
    monsterTemplateId: 'caldera_pyro_acolyte',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera',
    minHeroLevel: 130,
    minSlayerLevel: 80,
    minCount: 4,
    maxCount: 7,
    xpPerKill: 2180,
    superiorName: 'Arch-Pyromancer of Ignis'
  },
  {
    monsterTemplateId: 'caldera_infernal_behemoth',
    zoneId: 'caldera_core',
    zoneName: 'Caldera Core',
    minHeroLevel: 134,
    minSlayerLevel: 84,
    minCount: 3,
    maxCount: 6,
    xpPerKill: 2650,
    superiorName: 'Abyssal Magma Titan'
  },
  // Boss Slayer Contracts (unlocked via boss_slayer perk)
  {
    monsterTemplateId: 'ashen_warlord_boss',
    zoneId: 'ashen_citadel',
    zoneName: 'Ashen Bastion PQ',
    minHeroLevel: 48,
    minSlayerLevel: 22,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 2450,
    superiorName: 'Grand Ashen Siege Lord',
    isBossTask: true
  },
  {
    monsterTemplateId: 'pharaoh_archon_boss',
    zoneId: 'sunscorched_dunes',
    zoneName: 'Sunlit Temple PQ / Rift',
    minHeroLevel: 64,
    minSlayerLevel: 32,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 3200,
    superiorName: 'Solar Pharaoh Archon',
    isBossTask: true
  },
  {
    monsterTemplateId: 'glacier_sovereign_boss',
    zoneId: 'frostpeak_summit',
    zoneName: 'Glacier Citadel PQ / Rift',
    minHeroLevel: 84,
    minSlayerLevel: 48,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 4800,
    superiorName: 'Frostcrown Sovereign',
    isBossTask: true
  },
  {
    monsterTemplateId: 'wb_starlight_serpent',
    zoneId: 'starlight_shoals',
    zoneName: 'Starlight Shoals / Tier IX Rift',
    minHeroLevel: 112,
    minSlayerLevel: 66,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 6400,
    superiorName: 'Celestial Tide-Serpent',
    isBossTask: true
  },
  {
    monsterTemplateId: 'obsidian_overlord_boss',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Crucible PQ / Rift',
    minHeroLevel: 124,
    minSlayerLevel: 76,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 7600,
    superiorName: 'Infernal Overlord',
    isBossTask: true
  },
  {
    monsterTemplateId: 'wb_caldera_wyrm',
    zoneId: 'obsidian_caldera',
    zoneName: 'Obsidian Caldera / Ascension Rifts',
    minHeroLevel: 150,
    minSlayerLevel: 110,
    minCount: 1,
    maxCount: 2,
    xpPerKill: 11800,
    superiorName: 'Eternal Ignis Wyrmlord',
    isBossTask: true
  }
];

export const SLAYER_POOL_BY_MONSTER: Record<string, SlayerTaskPoolEntry> = Object.fromEntries(
  SLAYER_TASK_POOL.map((e) => [e.monsterTemplateId, e])
);

export const SLAYER_SKIP_COST = 15;
export const SLAYER_BLOCK_COST = 30;
export const SLAYER_MAX_BLOCKS = 4;
export const SUPERIOR_SPAWN_CHANCE = 0.08;
export const SUPERIOR_IMBUED_HEART_CHANCE = 0.16;
export const SLAYER_HELM_DMG_MULT = 1.15;
export const SLAYER_HELM_CRIT_BONUS = 10;

export interface SlayerUnlockDef {
  id: SlayerUnlockId;
  name: string;
  cost: number;
  badge: string;
  description: string;
}

export const SLAYER_UNLOCK_DEFS: Record<SlayerUnlockId, SlayerUnlockDef> = {
  slayer_helm: {
    id: 'slayer_helm',
    name: 'Slayer Helm Mastery',
    cost: 40,
    badge: '+15% DMG / +10% CRIT',
    description:
      'Forges an Epic Black Slayer Helm straight into your bag! While worn against your active Slayer task, grants +15% Damage and +10% Crit Chance.'
  },
  superior_foes: {
    id: 'superior_foes',
    name: 'Bigger & Badder',
    cost: 30,
    badge: 'Superior Spawns',
    description:
      'Task kills have an 8% chance to summon a glowing Superior Monster (10× Slayer XP, +10 Bonus Slayer Pts, guaranteed Rare+ gear & chance for Mythic Imbued Heart Charm!).'
  },
  task_extension: {
    id: 'task_extension',
    name: 'Extended Contracts',
    cost: 25,
    badge: '+40% Size • +25% Pts',
    description:
      'Extends newly assigned Slayer tasks by 40% for longer XP hunts and boosts completion Slayer Points by +25%.'
  },
  imbued_slayer_helm: {
    id: 'imbued_slayer_helm',
    name: 'Imbued Slayer Warhelm',
    cost: 75,
    badge: 'Lv.35 • +18% DMG',
    description:
      'Forges a Lv.35 Epic Imbued Slayer Warhelm directly into your bag! Boosts Slayer task damage to +18% and +12% Crit Chance with frontier stats.'
  },
  obsidian_slayer_helm: {
    id: 'obsidian_slayer_helm',
    name: 'Obsidian Sovereign Slayer Helm',
    cost: 135,
    badge: 'Lv.128 • +22% DMG',
    description:
      'Forges a Lv.128 Mythic Obsidian Sovereign Slayer Helm (counts toward Caldera Sovereign set)! Grants +22% Damage & +14% Crit Chance on Slayer tasks.'
  },
  boss_slayer: {
    id: 'boss_slayer',
    name: 'Boss Slayer Contracts',
    cost: 60,
    badge: 'Boss Tasks • 2× Pts',
    description:
      'Unlocks high-reward Dungeon & Rift Boss Slayer assignments (Pharaoh Archon, Glacier Sovereign, Obsidian Overlord) awarding double Slayer Points!'
  }
};

export const SLAYER_UNLOCK_LIST: SlayerUnlockDef[] = [
  SLAYER_UNLOCK_DEFS.slayer_helm,
  SLAYER_UNLOCK_DEFS.superior_foes,
  SLAYER_UNLOCK_DEFS.task_extension,
  SLAYER_UNLOCK_DEFS.boss_slayer,
  SLAYER_UNLOCK_DEFS.imbued_slayer_helm,
  SLAYER_UNLOCK_DEFS.obsidian_slayer_helm
];

export const SLAYER_SHOP_STOCK: Array<{ templateId: string; pointCost: number; note: string; requiresUnlock?: SlayerUnlockId }> = [
  {
    templateId: 'slayer_helm',
    pointCost: 35,
    note: 'Epic Helm (+15% DMG & +10% CRIT on Slayer task)',
    requiresUnlock: 'slayer_helm'
  },
  {
    templateId: 'slayer_helm_imbued',
    pointCost: 70,
    note: 'Lv.35 Epic Imbued Slayer Helm (+18% DMG & +12% CRIT)',
    requiresUnlock: 'imbued_slayer_helm'
  },
  {
    templateId: 'slayer_helm_obsidian',
    pointCost: 130,
    note: 'Lv.128 Mythic Obsidian Slayer Helm (+22% DMG, Caldera Set)',
    requiresUnlock: 'obsidian_slayer_helm'
  },
  {
    templateId: 'imbued_heart_charm',
    pointCost: 120,
    note: 'Mythic Slayer Amulet (Also drops from Superior Foes!)'
  },
  {
    templateId: 'caldera_heart_amulet',
    pointCost: 140,
    note: 'Lv.128 Epic Caldera Amulet (Era 7 Sovereign Accessory)'
  },
  {
    templateId: 'obsidian_wrath_rune',
    pointCost: 45,
    note: 'Endgame Enchanting Imbue (+14 ATK/MAG, +7% Crit)'
  },
  {
    templateId: 'subclass_respec_scroll',
    pointCost: 50,
    note: 'Tome of Reawakening — Change your 2nd Job specialization'
  },
  {
    templateId: 'starlight_stone',
    pointCost: 8,
    note: 'Forge upgrade catalyst (+1 to +10)'
  },
  {
    templateId: 'safe_charm',
    pointCost: 15,
    note: 'Protects gear from Forge or Dark Scroll boom'
  },
  {
    templateId: 'scroll_30_dark',
    pointCost: 18,
    note: '30% Dark Chaos Scroll (+4 ATK/MAG)'
  }
];

export function getSlayerTaskPointReward(nextStreak: number, extended = false, isBossTask = false): number {
  const base = (extended ? 12 : 10) * (isBossTask ? 2 : 1);
  if (nextStreak > 0 && nextStreak % 10 === 0) return base * 5;
  if (nextStreak > 0 && nextStreak % 5 === 0) return base * 3;
  return base;
}

export function isPlayerOnSlayerTaskFor(
  player: Pick<PlayerState, 'slayerTask'>,
  monsterTemplateId: string
): boolean {
  const task = player.slayerTask;
  if (!task) return false;
  return task.monsterTemplateId === monsterTemplateId && task.killed < task.required;
}

export function getSlayerHelmBonus(
  player: Pick<PlayerState, 'slayerTask' | 'equipment'>,
  monsterTemplateId: string
): { dmgMult: number; critBonus: number } | null {
  if (!isPlayerOnSlayerTaskFor(player, monsterTemplateId)) return null;
  const helmId = player.equipment.helm?.templateId;
  if (helmId === 'slayer_helm_obsidian') return { dmgMult: 1.22, critBonus: 14 };
  if (helmId === 'slayer_helm_imbued') return { dmgMult: 1.18, critBonus: 12 };
  if (helmId === 'slayer_helm') return { dmgMult: SLAYER_HELM_DMG_MULT, critBonus: SLAYER_HELM_CRIT_BONUS };
  return null;
}

export function hasSlayerHelmBonus(
  player: Pick<PlayerState, 'slayerTask' | 'equipment'>,
  monsterTemplateId: string
): boolean {
  return getSlayerHelmBonus(player, monsterTemplateId) !== null;
}

export function rollSlayerTask(
  player: Pick<PlayerState, 'level' | 'skills' | 'slayerBlockedMonsters' | 'slayerUnlocks'>,
  rng: () => number = Math.random,
  excludeMonsterId?: string
): SlayerTaskState {
  const slayerLv = player.skills.slayer?.level ?? 1;
  const blocked = new Set(player.slayerBlockedMonsters ?? []);
  const hasBossUnlock = Boolean(player.slayerUnlocks?.includes('boss_slayer'));

  const isUnlockedTask = (entry: SlayerTaskPoolEntry) =>
    (!entry.isBossTask || hasBossUnlock) &&
    player.level >= entry.minHeroLevel &&
    slayerLv >= entry.minSlayerLevel;

  let eligible = SLAYER_TASK_POOL.filter(
    (entry) =>
      isUnlockedTask(entry) &&
      !blocked.has(entry.monsterTemplateId) &&
      entry.monsterTemplateId !== excludeMonsterId
  );

  // Fallbacks if user blocked almost everything at low level
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => isUnlockedTask(entry) && !blocked.has(entry.monsterTemplateId));
  }
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => !entry.isBossTask && !blocked.has(entry.monsterTemplateId));
  }
  if (eligible.length === 0) {
    eligible = SLAYER_TASK_POOL.filter((entry) => !entry.isBossTask);
  }

  // Level-bracketed weighted roll: heavily prioritize age-appropriate frontier targets so Lv.30+ heroes
  // aren't constantly sent back to Lv.1 Slimes!
  const weighted = eligible.map((entry) => {
    const monLv = MONSTER_TEMPLATES[entry.monsterTemplateId]?.level ?? entry.minHeroLevel;
    const belowGap = player.level - monLv;
    let weight = 1;
    if (belowGap <= 6) {
      weight = entry.isBossTask ? 5 : 10;
    } else if (belowGap <= 12) {
      weight = 2.5;
    } else {
      weight = 0.25;
    }
    return { entry, weight };
  });
  const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
  let cursor = rng() * totalWeight;
  let pick = weighted[weighted.length - 1].entry;
  for (const w of weighted) {
    cursor -= w.weight;
    if (cursor <= 0) {
      pick = w.entry;
      break;
    }
  }

  const span = Math.max(1, pick.maxCount - pick.minCount + 1);
  let required = pick.minCount + Math.floor(rng() * span);
  const extended = Boolean(player.slayerUnlocks?.includes('task_extension'));
  if (extended && !pick.isBossTask) {
    required = Math.max(required + 3, Math.round(required * 1.4));
  }
  const tpl = MONSTER_TEMPLATES[pick.monsterTemplateId];

  return {
    monsterTemplateId: pick.monsterTemplateId,
    monsterName: tpl?.name ?? pick.monsterTemplateId,
    zoneId: pick.zoneId,
    zoneName: pick.zoneName,
    required,
    killed: 0,
    assignedAt: Date.now(),
    extended,
    ...(pick.isBossTask ? { isBossTask: true } : {})
  };
}
