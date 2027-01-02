import { getCompletedLocalRequestCount } from './questBoard.js';
import type { PlayerState } from './types.js';

export interface CollectionLogCategoryDef {
  id: string;
  name: string;
  subtitle: string;
  templateIds: string[];
}

export const COLLECTION_LOG_CATEGORIES: CollectionLogCategoryDef[] = [
  {
    id: 'boss_and_rifts',
    name: 'Bosses & Arcane Rifts',
    subtitle: 'Signature relics, sets & high-tier drops from Crypt Warden, Archlich, Glacier Sovereign & Rifts',
    templateIds: [
      'briarstalker_hood',
      'briarstalker_jerkin',
      'briarstalker_boots',
      'briarstalker_quiver',
      'emerald_band',
      'citadel_broadsword',
      'citadel_spellstaff',
      'citadel_recurve',
      'citadel_breastplate',
      'citadel_signet',
      'moonlit_claymore',
      'archlich_scepter',
      'eclipse_warbow',
      'warden_plate',
      'crown_of_embers',
      'signet_of_lutik',
      'crypt_warden_cloak',
      'crypt_gauntlets',
      'starlight_mantle',
      'astral_gloves',
      'starlight_pendant',
      'slayer_helm',
      'slayer_helm_imbued',
      'slayer_helm_obsidian',
      'imbued_heart_charm',
      'blightwood_heartcore',
      'heartwood_greatsword',
      'heartwood_warbow',
      'heartwood_runestaff',
      'heartwood_sovereign_mantle',
      'archlich_phylactery_core',
      'phylactery_greatsword',
      'phylactery_warbow',
      'phylactery_runestaff',
      'warlord_ironfang_core',
      'ironfang_warcleaver',
      'ironfang_siegebow',
      'ironfang_hexstaff',
      'ashen_titan_core',
      'ashen_sovereign_blade',
      'ashen_sovereign_bow',
      'ashen_sovereign_staff'
    ]
  },
  {
    id: 'skilling_harvest',
    name: 'Fishing, Woodcutting & Cooking',
    subtitle: 'Catches, timber, and gourmet cooked dishes from Mirrorlake & Whisperwood',
    templateIds: [
      'raw_perch',
      'raw_trout',
      'raw_bass',
      'raw_golden_carp',
      'raw_moonfin',
      'raw_starlight_salmon',
      'oak_log',
      'birch_log',
      'willow_log',
      'elderwood_log',
      'grilled_perch',
      'angler_herb_skewer',
      'boar_roast_platter',
      'woodsmans_fish_chowder',
      'heartland_banquet',
      'starlight_salmon_stew',
      'obsidian_rod',
      'obsidian_axe'
    ]
  },
  {
    id: 'mining_smithing',
    name: 'Ironpeak Mining & Smithing',
    subtitle: 'Ores, ingots, monster craft reagents, and master-smithed gear from Heartland & Ironpeak',
    templateIds: [
      'copper_ore',
      'iron_ore',
      'mithril_ore',
      'starlight_ore',
      'bronze_bar',
      'iron_bar',
      'mithril_bar',
      'starlight_bar',
      'slime_gel_vial',
      'wild_boar_haunch',
      'coarse_boar_hide',
      'spider_silk_spool',
      'timberwolf_pelt',
      'golem_core_shard',
      'forged_bronze_broadsword',
      'silkstrung_oak_bow',
      'sunleaf_channeler_staff',
      'sharpening_whetstone',
      'mithril_warblade',
      'starlight_runestaff',
      'mithril_recurve_bow',
      'mithril_bastion_plate',
      'obsidian_pickaxe'
    ]
  },
  {
    id: 'pq_and_diaries',
    name: 'PQ Shop & Achievement Diaries',
    subtitle: 'Cooperative Party Quest exclusives, Masterwork Scrolls & Zone Diary Capes',
    templateIds: [
      'pq_token',
      'pq_ribbon_cap',
      'pq_guardian_ring',
      'pq_wing_cloak',
      'scroll_30_dark',
      'scroll_10_legend',
      'valenhold_diary_cape',
      'meadows_diary_cape',
      'heartland_diary_cape',
      'mirrorlake_diary_cape',
      'whisperwood_diary_cape',
      'ironpeak_diary_cape',
      'ironpeak_depths_diary_cape',
      'sunbrook_diary_cape',
      'blightwood_diary_cape',
      'frontier_bastion_diary_cape',
      'goblin_outpost_diary_cape',
      'timberlands_diary_cape',
      'bonechill_barrows_diary_cape',
      'ironfang_fortress_diary_cape',
      'ashen_ruins_diary_cape',
      'vanguard_camp_diary_cape',
      'cinder_flats_diary_cape',
      'foundry_approach_diary_cape',
      'slag_trenches_diary_cape',
      'ashen_citadel_raid_core',
      'oasis_haven_diary_cape',
      'caravan_road_diary_cape',
      'mirage_canyon_diary_cape',
      'obelisk_basin_diary_cape',
      'sunspire_approaches_diary_cape',
      'sunspire_vault_raid_core',
      'sunspire_solarblade',
      'sunspire_prismstaff',
      'sunspire_miragebow',
      'sunspire_archon_crown',
      'sunspire_archon_plate',
      'sunspire_archon_mantle',
      'sunspire_archon_signet'
    ]
  },
  {
    id: 'herblore_runes_biomes',
    name: 'Herblore, Runes & Outer Realms',
    subtitle: 'Wild herbs, brewed elixirs, attuned runes & rare Sunscorched / Frostpeak relics',
    templateIds: [
      'sunleaf_herb',
      'moonpetal_leaf',
      'emberroot',
      'desert_saffron',
      'frostbloom',
      'pure_rune_essence',
      'caldera_rune_essence',
      'tonic_prospector',
      'elixir_venomguard',
      'elixir_scholar',
      'elixir_frostfury',
      'waystone_rune',
      'aegis_ward_rune',
      'astral_overcharge_rune',
      'raw_oasis_koi',
      'scorpion_fang_blade',
      'solaris_rod',
      'dune_recurve',
      'dune_gauntlets',
      'scarab_amulet',
      'sunfire_band',
      'sunsteel_grimoire',
      'sunsteel_quiver',
      'sunfire_amulet',
      'glacier_greatsword',
      'glacier_longstaff',
      'aurora_greatbow',
      'frostcrown_mantle',
      'frostguard_cuirass',
      'frostguard_helm',
      'frostguard_boots',
      'frostguard_gauntlets',
      'glacial_aegis',
      'frostheart_amulet'
    ]
  },
  {
    id: 'obsidian_caldera_endgame',
    name: 'Obsidian Caldera & Endgame Relics',
    subtitle: '2nd Job volcanic weaponry, Subclass Apex weapons, Caldera materials & endgame runes',
    templateIds: [
      'caldera_sunblade',
      'caldera_emberstaff',
      'caldera_ashbow',
      'obsidian_grimoire',
      'obsidian_quiver',
      'dawnbreaker_hammer',
      'bloodreaver_greataxe',
      'cinderheart_scepter',
      'permafrost_orb_staff',
      'deadeye_siegebow',
      'nightveil_recurve',
      'caldera_obsidian_plate',
      'caldera_obsidian_helm',
      'caldera_magma_greaves',
      'caldera_cinder_gauntlets',
      'caldera_ash_mantle',
      'caldera_bulwark',
      'caldera_heart_amulet',
      'caldera_magma_band',
      'magma_ore',
      'obsidian_ore',
      'raw_cinderfish',
      'ashen_log',
      'emberbloom_herb',
      'obsidian_wrath_rune',
      'catacombs_diary_cape',
      'citadel_diary_cape',
      'dunes_diary_cape',
      'frostpeak_diary_cape',
      'caldera_diary_cape'
    ]
  },
  {
    id: 'companions_and_mounts',
    name: 'Companions & Mounts',
    subtitle: 'Loyal Sanctuary Pets and Realm Mounts unlocked across your journey',
    templateIds: [
      'pet:valen_pup',
      'pet:wheaten_terrier',
      'pet:balinese_cat',
      'pet:orange_cat',
      'pet:cornish_rex',
      'pet:silver_heron',
      'pet:timber_beaver',
      'pet:quarry_golem',
      'pet:hearth_fox',
      'pet:forge_sprite',
      'pet:dewdrop_frog',
      'pet:rune_owl',
      'pet:mini_rift_fiend',
      'pet:slayer_imp',
      'mount:meadow_pony',
      'mount:reef_turtle',
      'mount:iron_ram',
      'mount:sand_strider',
      'mount:frost_stag',
      'mount:rift_drake',
      'mount:arena_charger',
      'mount:magma_drake'
    ]
  }
];

export const ALL_COLLECTION_LOG_IDS: string[] = Array.from(
  new Set(COLLECTION_LOG_CATEGORIES.flatMap((cat) => cat.templateIds))
);

export interface CollectionLogMilestoneDef {
  pct: number;
  label: string;
  dropLuckBonus: number;
  goldBonus: number;
  titleReward: string;
}

export const COLLECTION_LOG_MILESTONES: CollectionLogMilestoneDef[] = [
  { pct: 25, label: 'Curator (25%)', dropLuckBonus: 0.05, goldBonus: 0.03, titleReward: 'Relic Seeker' },
  { pct: 50, label: 'Archivist (50%)', dropLuckBonus: 0.1, goldBonus: 0.06, titleReward: 'Grand Archivist' },
  { pct: 75, label: 'Lorekeeper (75%)', dropLuckBonus: 0.16, goldBonus: 0.1, titleReward: 'Keeper of Lutik' },
  { pct: 100, label: 'Completionist (100%)', dropLuckBonus: 0.25, goldBonus: 0.15, titleReward: 'Master of the Codex' }
];

export function getCollectionLogBonus(
  player: Pick<PlayerState, 'collectionLog'> & Partial<Pick<PlayerState, 'ownedPets' | 'ownedMounts'>>
): {
  discovered: number;
  total: number;
  pct: number;
  dropLuckBonus: number;
  goldBonus: number;
  highestMilestone: CollectionLogMilestoneDef | null;
} {
  const { discovered, total } = getCollectionLogSummary(player);
  const pct = total > 0 ? Math.floor((discovered / total) * 100) : 0;
  let highest: CollectionLogMilestoneDef | null = null;
  for (const m of COLLECTION_LOG_MILESTONES) {
    if (pct >= m.pct) highest = m;
  }
  return {
    discovered,
    total,
    pct,
    dropLuckBonus: highest?.dropLuckBonus ?? 0,
    goldBonus: highest?.goldBonus ?? 0,
    highestMilestone: highest
  };
}

export type DiaryPerkId =
  | 'valenhold_sell_bonus'
  | 'meadows_trailblazer'
  | 'sunbrook_bountiful_harvest'
  | 'heartland_frontier_valor'
  | 'mirrorlake_fish_and_hearth'
  | 'whisperwood_double_logs'
  | 'ironpeak_double_bars'
  | 'ironpeak_depths_mastery'
  | 'blightwood_boss_fortune'
  | 'frontier_bastion_valor'
  | 'goblin_outpost_plunder'
  | 'timberlands_wild_harvest'
  | 'barrows_ward_resonance'
  | 'ironfang_fortress_conqueror'
  | 'catacombs_undead_ward'
  | 'ruins_vanguard_grit'
  | 'ashwatch_logistics'
  | 'cinder_thermal_harvest'
  | 'foundry_crucible_temper'
  | 'trench_siege_resolve'
  | 'citadel_siege_prowess'
  | 'dunes_desert_bounty'
  | 'oasis_sanctuary_vigor'
  | 'caravan_stride'
  | 'mirage_focus'
  | 'obelisk_resonance'
  | 'sunspire_radiance'
  | 'frostpeak_crit_mastery'
  | 'caldera_endgame_fortune';

export interface DiaryTaskDef {
  id: string;
  label: string;
  goal: number;
  current: (player: PlayerState) => number;
}

export interface ZoneDiaryDef {
  id: string;
  zoneId: string;
  name: string;
  color: string;
  perkId: DiaryPerkId;
  perkLabel: string;
  rewardGold: number;
  rewardXp: number;
  rewardCapeTemplateId: string;
  tasks: DiaryTaskDef[];
}

function completedQuestsCount(player: PlayerState): number {
  return Object.values(player.quests ?? {}).filter((q) => q.status === 'completed').length;
}

function uniqueCollectionCount(player: PlayerState): number {
  return getCollectionLogSummary(player).discovered;
}

export const ZONE_DIARIES: ZoneDiaryDef[] = [
  {
    id: 'diary_valenhold',
    zoneId: 'valenhold',
    name: 'Valenhold Haven Diary',
    color: '#f59e0b',
    perkId: 'valenhold_sell_bonus',
    perkLabel: '+15% Shop Sell Gold permanently',
    rewardGold: 220,
    rewardXp: 240,
    rewardCapeTemplateId: 'valenhold_diary_cape',
    tasks: [
      {
        id: 'vh_level',
        label: 'Reach Character Level 5',
        goal: 5,
        current: (p) => p.level
      },
      {
        id: 'vh_quests',
        label: 'Complete 2 Realm Quests',
        goal: 2,
        current: (p) => completedQuestsCount(p)
      },
      {
        id: 'vh_enhance',
        label: 'Temper or Scroll 1 piece of gear at Orin’s Forge',
        goal: 1,
        current: (p) => p.diaryStats?.itemsEnhanced ?? 0
      },
      {
        id: 'vh_board_local',
        label: 'Complete 2 Valenhold Town Local Requests on Valenhold’s Task Board',
        goal: 2,
        current: (p) => getCompletedLocalRequestCount(p, 'board_valenhold', 'valenhold').completed
      }
    ]
  },
  {
    id: 'diary_meadows',
    zoneId: 'meadows',
    name: 'Whispering Meadows Diary',
    color: '#4ade80',
    perkId: 'meadows_trailblazer',
    perkLabel: '+5% Gather Speed & +5% Move Speed permanently',
    rewardGold: 240,
    rewardXp: 280,
    rewardCapeTemplateId: 'meadows_diary_cape',
    tasks: [
      {
        id: 'mw_slay',
        label: 'Defeat 8 Emerald Slimes or Wild Boars in Whispering Meadows',
        goal: 8,
        current: (p) => (p.bestiaryKills?.emerald_slime ?? 0) + (p.bestiaryKills?.wild_boar ?? 0)
      },
      {
        id: 'mw_lair',
        label: 'Uncover a Meadows Secret Lair (Slime Crack or Old Mill Cellar)',
        goal: 1,
        current: (p) =>
          (p.discoveredZones ?? []).includes('lair_slime_crack') ||
          (p.discoveredZones ?? []).includes('lair_mill_cellar')
            ? 1
            : 0
      },
      {
        id: 'mw_cook',
        label: 'Cook 2 hearty dishes at a Campfire or Kitchen',
        goal: 2,
        current: (p) => p.diaryStats?.foodsCooked ?? 0
      },
      {
        id: 'mw_board_local',
        label: 'Complete 2 Whispering Meadows Local Requests on Valenhold’s Task Board',
        goal: 2,
        current: (p) => getCompletedLocalRequestCount(p, 'board_valenhold', 'meadows').completed
      }
    ]
  },
  {
    id: 'diary_sunbrook',
    zoneId: 'sunbrook_crossing',
    name: 'Sunbrook Crossing Diary',
    color: '#38bdf8',
    perkId: 'sunbrook_bountiful_harvest',
    perkLabel: '+8% Double Gather Chance across all gathering skills permanently',
    rewardGold: 320,
    rewardXp: 460,
    rewardCapeTemplateId: 'sunbrook_diary_cape',
    tasks: [
      {
        id: 'sb_discover',
        label: 'Discover Sunbrook Crossing & its Goblin Raider Hut hideout',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('sunbrook_crossing') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_goblin_hut') ? 1 : 0)
      },
      {
        id: 'sb_goblin',
        label: 'Defeat 6 Goblin Looters or Wild Boars',
        goal: 6,
        current: (p) => (p.bestiaryKills?.goblin_looter ?? 0) + (p.bestiaryKills?.wild_boar ?? 0)
      },
      {
        id: 'sb_gather',
        label: 'Harvest 10 total Fish, Logs, or Ores across Heartland Valleys',
        goal: 10,
        current: (p) =>
          (p.diaryStats?.fishCaught ?? 0) + (p.diaryStats?.logsChopped ?? 0) + (p.diaryStats?.oresMined ?? 0)
      }
    ]
  },
  {
    id: 'diary_heartland',
    zoneId: 'briarwood_thicket',
    name: 'Heartland Frontier Diary',
    color: '#84cc16',
    perkId: 'heartland_frontier_valor',
    perkLabel: '+6% Combat XP & +8% Monster Gold permanently',
    rewardGold: 420,
    rewardXp: 780,
    rewardCapeTemplateId: 'heartland_diary_cape',
    tasks: [
      {
        id: 'hl_level',
        label: 'Reach Character Level 12 (1st Job Veteran)',
        goal: 12,
        current: (p) => p.level
      },
      {
        id: 'hl_briar_goblin',
        label: 'Defeat 12 Briarwood Thicket or Blightwood Glade beasts',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.briar_spider ?? 0) +
          (p.bestiaryKills?.timber_wolf ?? 0) +
          (p.bestiaryKills?.moss_troll ?? 0) +
          (p.bestiaryKills?.spore_warden ?? 0)
      },
      {
        id: 'hl_depths',
        label: 'Defeat 10 Ironpeak Depths or Secret Lair foes',
        goal: 10,
        current: (p) =>
          (p.bestiaryKills?.quarry_bat ?? 0) +
          (p.bestiaryKills?.moss_golem ?? 0) +
          (p.bestiaryKills?.cellar_gnawer ?? 0) +
          (p.bestiaryKills?.goblin_looter ?? 0)
      },
      {
        id: 'hl_board_local',
        label: 'Complete 2 Briarwood Frontier Local Requests on Valenhold’s Task Board',
        goal: 2,
        current: (p) => getCompletedLocalRequestCount(p, 'board_valenhold', 'briarwood').completed
      }
    ]
  },
  {
    id: 'diary_mirrorlake',
    zoneId: 'mirrorlake',
    name: 'Mirrorlake Shores Diary',
    color: '#38bdf8',
    perkId: 'mirrorlake_fish_and_hearth',
    perkLabel: '+15% Rare Fish Luck & -50% Cooking Burn Risk permanently',
    rewardGold: 220,
    rewardXp: 240,
    rewardCapeTemplateId: 'mirrorlake_diary_cape',
    tasks: [
      {
        id: 'ml_fish_lvl',
        label: 'Reach Fishing Level 3',
        goal: 3,
        current: (p) => p.skills.fishing.level
      },
      {
        id: 'ml_catches',
        label: 'Catch 5 Fish across Mirrorlake or Starlight Cove',
        goal: 5,
        current: (p) => p.diaryStats?.fishCaught ?? 0
      },
      {
        id: 'ml_cook',
        label: 'Successfully Cook 3 Meals at a Hearth',
        goal: 3,
        current: (p) => p.diaryStats?.foodsCooked ?? 0
      },
      {
        id: 'ml_board_local',
        label: 'Complete 2 Mirrorlake Local Requests on Valenhold’s Task Board',
        goal: 2,
        current: (p) => getCompletedLocalRequestCount(p, 'board_valenhold', 'mirrorlake').completed
      }
    ]
  },
  {
    id: 'diary_whisperwood',
    zoneId: 'whisperwood',
    name: 'Whisperwood Grove Diary',
    color: '#4ade80',
    perkId: 'whisperwood_double_logs',
    perkLabel: '+15% Double Log Chop Chance permanently',
    rewardGold: 220,
    rewardXp: 240,
    rewardCapeTemplateId: 'whisperwood_diary_cape',
    tasks: [
      {
        id: 'ww_wc_lvl',
        label: 'Reach Woodcutting Level 3',
        goal: 3,
        current: (p) => p.skills.woodcutting.level
      },
      {
        id: 'ww_logs',
        label: 'Chop 5 Logs in Whisperwood Grove',
        goal: 5,
        current: (p) => p.diaryStats?.logsChopped ?? 0
      },
      {
        id: 'ww_clog',
        label: 'Unlock 4 unique Collection Log entries',
        goal: 4,
        current: (p) => uniqueCollectionCount(p)
      },
      {
        id: 'ww_board_local',
        label: 'Complete 2 Whisperwood Local Requests on Valenhold’s Task Board',
        goal: 2,
        current: (p) => getCompletedLocalRequestCount(p, 'board_valenhold', 'whisperwood').completed
      }
    ]
  },
  {
    id: 'diary_ironpeak',
    zoneId: 'ironpeak',
    name: 'Ironpeak Quarry Diary',
    color: '#c084fc',
    perkId: 'ironpeak_double_bars',
    perkLabel: '+20% Bonus Double Ingot Yield while Smelting permanently',
    rewardGold: 280,
    rewardXp: 320,
    rewardCapeTemplateId: 'ironpeak_diary_cape',
    tasks: [
      {
        id: 'ip_board_local',
        label: 'Complete 2 Ironpeak Quarry Local Requests on Valenhold’s Task Board',
        goal: 2,
        current: (p) => getCompletedLocalRequestCount(p, 'board_valenhold', 'ironpeak').completed
      },
      {
        id: 'ip_ores',
        label: 'Mine 5 Ores in Ironpeak Quarry',
        goal: 5,
        current: (p) => p.diaryStats?.oresMined ?? 0
      },
      {
        id: 'ip_smith',
        label: 'Smelt or Smith 2 Items at the Ironpeak Anvil',
        goal: 2,
        current: (p) => p.diaryStats?.barsSmithed ?? 0
      }
    ]
  },
  {
    id: 'diary_ironpeak_depths',
    zoneId: 'ironpeak_depths',
    name: 'Ironpeak Depths Diary',
    color: '#a78bfa',
    perkId: 'ironpeak_depths_mastery',
    perkLabel: '+10% Skilling XP across all gathering & crafting skills permanently',
    rewardGold: 380,
    rewardXp: 620,
    rewardCapeTemplateId: 'ironpeak_depths_diary_cape',
    tasks: [
      {
        id: 'id_discover',
        label: 'Explore Ironpeak Deep Shafts & the Collapsed Mine Pocket',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('ironpeak_depths') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_prospector_shaft') ? 1 : 0)
      },
      {
        id: 'id_golem',
        label: 'Defeat 5 Cavern Swoopers or Quarry Moss Golems',
        goal: 5,
        current: (p) => (p.bestiaryKills?.quarry_bat ?? 0) + (p.bestiaryKills?.moss_golem ?? 0)
      },
      {
        id: 'id_smith',
        label: 'Reach Smithing Level 4',
        goal: 4,
        current: (p) => p.skills.smithing.level
      }
    ]
  },
  {
    id: 'diary_blightwood',
    zoneId: 'blightwood_glade',
    name: 'Blightwood Glade Diary',
    color: '#10b981',
    perkId: 'blightwood_boss_fortune',
    perkLabel: '+20 Max HP & +10% Boss Drop Luck permanently',
    rewardGold: 520,
    rewardXp: 980,
    rewardCapeTemplateId: 'blightwood_diary_cape',
    tasks: [
      {
        id: 'bw_discover',
        label: 'Explore Blightwood Glade & uncover the Blighted Root Cavern',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('blightwood_glade') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_blight_burrow') ? 1 : 0)
      },
      {
        id: 'bw_slay',
        label: 'Defeat 6 Briar Brutes, Spore Wardens, or Elder Blightwood',
        goal: 6,
        current: (p) =>
          (p.bestiaryKills?.moss_troll ?? 0) +
          (p.bestiaryKills?.spore_warden ?? 0) +
          (p.bestiaryKills?.wb_blightwood_elder ?? 0)
      },
      {
        id: 'bw_heartcore',
        label: 'Claim an Elder Blightwood Heartcore or reach Level 16',
        goal: 1,
        current: (p) => ((p.collectionLog?.blightwood_heartcore ?? 0) > 0 || p.level >= 16 ? 1 : 0)
      }
    ]
  },
  {
    id: 'diary_frontier_bastion',
    zoneId: 'frontier_outpost',
    name: 'Frontier Bastion Diary',
    color: '#a3e635',
    perkId: 'frontier_bastion_valor',
    perkLabel: '+10% Skilling XP & +8% Boss/PQ Monster Gold permanently',
    rewardGold: 640,
    rewardXp: 1950,
    rewardCapeTemplateId: 'frontier_bastion_diary_cape',
    tasks: [
      {
        id: 'fb_explore',
        label: 'Discover Frontier Bastion, Ironfang Timberlands & Bonechill Barrows',
        goal: 3,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('frontier_outpost') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('ironfang_timberlands') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('bonechill_barrows') ? 1 : 0)
      },
      {
        id: 'fb_lair',
        label: 'Uncover an Era 2 Secret Lair (War-Tunnel, Ironfang Drift, or Bone Reliquary)',
        goal: 1,
        current: (p) =>
          (p.discoveredZones ?? []).includes('lair_goblin_war_tunnel') ||
          (p.discoveredZones ?? []).includes('lair_ironfang_mine') ||
          (p.discoveredZones ?? []).includes('lair_bone_reliquary')
            ? 1
            : 0
      },
      {
        id: 'fb_slay',
        label: 'Defeat 12 Ironfang Bruisers, Direwolves, Sappers, or Hex-Shamans',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.goblin_bruiser ?? 0) +
          (p.bestiaryKills?.frontier_direwolf ?? 0) +
          (p.bestiaryKills?.ironfang_sapper ?? 0) +
          (p.bestiaryKills?.goblin_shaman ?? 0)
      },
      {
        id: 'fb_warfront',
        label: 'Clear the Ironfang Warfront PQ or defeat Warlord Krag',
        goal: 1,
        current: (p) =>
          (p.pqClearsById?.ironfang_warfront ?? 0) > 0 || (p.bestiaryKills?.wb_goblin_warlord ?? 0) > 0 ? 1 : 0
      }
    ]
  },
  {
    id: 'diary_goblin_outpost',
    zoneId: 'goblin_outpost',
    name: 'Goblin Outpost Diary',
    color: '#84cc16',
    perkId: 'goblin_outpost_plunder',
    perkLabel: '+10% Frontier Monster Gold & +10% Crafting/Fletching XP permanently',
    rewardGold: 680,
    rewardXp: 2100,
    rewardCapeTemplateId: 'goblin_outpost_diary_cape',
    tasks: [
      {
        id: 'go_discover',
        label: 'Explore Goblin Outpost & uncover the Goblin War-Tunnel Lair',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('goblin_outpost') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_goblin_war_tunnel') ? 1 : 0)
      },
      {
        id: 'go_slay',
        label: 'Defeat 12 Goblin Footmen, Ironfang Bruisers, or Goblin Raiders',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.goblin_cutthroat ?? 0) +
          (p.bestiaryKills?.goblin_bruiser ?? 0) +
          (p.bestiaryKills?.goblin_scout ?? 0)
      },
      {
        id: 'go_craft',
        label: 'Reach Fletching or Crafting Level 14',
        goal: 14,
        current: (p) => Math.max(p.skills.fletching?.level ?? 1, p.skills.crafting?.level ?? 1)
      }
    ]
  },
  {
    id: 'diary_ironfang_timberlands',
    zoneId: 'ironfang_timberlands',
    name: 'Ironfang Timberlands Diary',
    color: '#22c55e',
    perkId: 'timberlands_wild_harvest',
    perkLabel: '+15% Bonus Woodcutting Harvest & +10% Wayfaring/Slayer XP permanently',
    rewardGold: 740,
    rewardXp: 2300,
    rewardCapeTemplateId: 'timberlands_diary_cape',
    tasks: [
      {
        id: 'it_discover',
        label: 'Explore Ironfang Timberlands & uncover the Collapsed Ironfang Drift',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('ironfang_timberlands') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_ironfang_mine') ? 1 : 0)
      },
      {
        id: 'it_slay',
        label: 'Defeat 10 Timberland Direwolves, Frontier Grizzlies, or Ironfang Sappers',
        goal: 10,
        current: (p) =>
          (p.bestiaryKills?.frontier_direwolf ?? 0) +
          (p.bestiaryKills?.frontier_grizzly ?? 0) +
          (p.bestiaryKills?.ironfang_sapper ?? 0)
      },
      {
        id: 'it_gather',
        label: 'Reach Woodcutting or Mining Level 18',
        goal: 18,
        current: (p) => Math.max(p.skills.woodcutting.level, p.skills.mining.level)
      }
    ]
  },
  {
    id: 'diary_bonechill_barrows',
    zoneId: 'bonechill_barrows',
    name: 'Bonechill Barrows Diary',
    color: '#a78bfa',
    perkId: 'barrows_ward_resonance',
    perkLabel: '+25 Max HP & +12% Herblore/Enchanting XP permanently',
    rewardGold: 880,
    rewardXp: 2800,
    rewardCapeTemplateId: 'bonechill_barrows_diary_cape',
    tasks: [
      {
        id: 'bb_discover',
        label: 'Explore Bonechill Barrows & uncover the Sealed Bone Reliquary',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('bonechill_barrows') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_bone_reliquary') ? 1 : 0)
      },
      {
        id: 'bb_slay',
        label: 'Defeat 12 Barrow Ghouls, Bonechill Wraiths, or Crypt Necromancers',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.barrow_ghoul ?? 0) +
          (p.bestiaryKills?.crypt_wraith ?? 0) +
          (p.bestiaryKills?.bone_necromancer ?? 0)
      },
      {
        id: 'bb_story',
        label: 'Complete "Lanterns of Bonechill Barrows" or "Frontier Ch. 4: Anchor of Bones"',
        goal: 1,
        current: (p) =>
          p.quests?.quest_e2_barrow_vigil?.status === 'completed' ||
          p.quests?.quest_e2_ch4_anchor_of_bones?.status === 'completed'
            ? 1
            : 0
      }
    ]
  },
  {
    id: 'diary_ironfang_fortress',
    zoneId: 'ironfang_fortress',
    name: 'Ironfang Fortress Diary',
    color: '#f43f5e',
    perkId: 'ironfang_fortress_conqueror',
    perkLabel: '+10% Boss Drop Luck & +4% Crit Damage permanently',
    rewardGold: 1050,
    rewardXp: 3400,
    rewardCapeTemplateId: 'ironfang_fortress_diary_cape',
    tasks: [
      {
        id: 'if_subclass',
        label: 'Reach Character Level 34 & Awaken a 2nd Job Subclass',
        goal: 34,
        current: (p) => (p.subClass ? p.level : Math.min(33, p.level))
      },
      {
        id: 'if_slay',
        label: 'Defeat 12 Ironfang Warhounds, Crypt Legionnaires, or Ossuary Reavers',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.ironfang_warhound ?? 0) +
          (p.bestiaryKills?.dread_legionnaire ?? 0) +
          (p.bestiaryKills?.ossuary_reaver ?? 0)
      },
      {
        id: 'if_apex',
        label: 'Defeat Warlord Krag or Clear the Ironfang Warfront PQ',
        goal: 1,
        current: (p) =>
          (p.bestiaryKills?.wb_goblin_warlord ?? 0) > 0 || (p.pqClearsById?.ironfang_warfront ?? 0) > 0 ? 1 : 0
      }
    ]
  },
  {
    id: 'diary_catacombs',
    zoneId: 'sunken_catacombs',
    name: 'Outpost & Catacombs Diary',
    color: '#94a3b8',
    perkId: 'catacombs_undead_ward',
    perkLabel: '+8% Combat XP in Era 2/3 Zones & +10% Monster Gold permanently',
    rewardGold: 780,
    rewardXp: 2400,
    rewardCapeTemplateId: 'catacombs_diary_cape',
    tasks: [
      {
        id: 'cat_level',
        label: 'Reach Character Level 26',
        goal: 26,
        current: (p) => p.level
      },
      {
        id: 'cat_outpost',
        label: 'Defeat 12 Goblin Cutthroats or Scouts at Goblin Outpost',
        goal: 12,
        current: (p) => (p.bestiaryKills?.goblin_cutthroat ?? 0) + (p.bestiaryKills?.goblin_scout ?? 0)
      },
      {
        id: 'cat_undead',
        label: 'Defeat 12 Skeletons or Bone Archers in Sunken Catacombs',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.meadow_skeleton ?? 0) +
          (p.bestiaryKills?.crypt_skeleton ?? 0) +
          (p.bestiaryKills?.bone_archer ?? 0)
      }
    ]
  },
  {
    id: 'diary_ruins',
    zoneId: 'ruins',
    name: 'Ashen Ruins Diary',
    color: '#f87171',
    perkId: 'ruins_vanguard_grit',
    perkLabel: '+35 Max HP & +10% Combat Gold in Era 3 Borderlands permanently',
    rewardGold: 1150,
    rewardXp: 4200,
    rewardCapeTemplateId: 'ashen_ruins_diary_cape',
    tasks: [
      {
        id: 'ar_discover',
        label: 'Explore Ashen Ruins & uncover the Sunken Cinder Vault',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('ruins') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_cinder_vault') ? 1 : 0)
      },
      {
        id: 'ar_slay',
        label: 'Defeat 12 Ashen Axe-Raiders, Orc Marauders, or Cinderjaw Ash-Hounds',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.ashen_raider ?? 0) +
          (p.bestiaryKills?.orc_marauder ?? 0) +
          (p.bestiaryKills?.cinder_hound ?? 0)
      },
      {
        id: 'ar_story',
        label: 'Complete "Ashen Ch. 1: Ashwatch Rally" or "Ashen Vanguard"',
        goal: 1,
        current: (p) =>
          p.quests?.quest_e3_ch1_ashwatch_rally?.status === 'completed' ||
          p.quests?.quest_ashen_vanguard?.status === 'completed'
            ? 1
            : 0
      }
    ]
  },
  {
    id: 'diary_vanguard_camp',
    zoneId: 'vanguard_camp',
    name: 'Ashwatch Vanguard Camp Diary',
    color: '#facc15',
    perkId: 'ashwatch_logistics',
    perkLabel: '+10% Cooking, Farming, Ranching & Wayfaring XP permanently',
    rewardGold: 1200,
    rewardXp: 4500,
    rewardCapeTemplateId: 'vanguard_camp_diary_cape',
    tasks: [
      {
        id: 'vc_explore',
        label: 'Visit Ashwatch Vanguard Camp & enter its Command Hall, Foundry & Canteen',
        goal: 3,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('vanguard_camp') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('vanguard_foundry') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('vanguard_mess_hall') ||
          (p.discoveredZones ?? []).includes('vanguard_command_hall')
            ? 1
            : 0)
      },
      {
        id: 'vc_skills',
        label: 'Reach Cooking, Smithing, or Wayfaring Level 36',
        goal: 36,
        current: (p) =>
          Math.max(p.skills.cooking.level, p.skills.smithing.level, p.skills.wayfaring?.level ?? 1)
      },
      {
        id: 'vc_bounties',
        label: 'Cook 12 meals or smelt/forge 12 bars & gear pieces across Lutik',
        goal: 12,
        current: (p) => (p.diaryStats?.foodsCooked ?? 0) + (p.diaryStats?.barsSmithed ?? 0)
      }
    ]
  },
  {
    id: 'diary_cinder_flats',
    zoneId: 'cinder_flats',
    name: 'Cinder Flats Diary',
    color: '#fb923c',
    perkId: 'cinder_thermal_harvest',
    perkLabel: '+12% Fishing & Herblore XP permanently',
    rewardGold: 1250,
    rewardXp: 4800,
    rewardCapeTemplateId: 'cinder_flats_diary_cape',
    tasks: [
      {
        id: 'cf_discover',
        label: 'Explore Cinder Flats',
        goal: 1,
        current: (p) => ((p.discoveredZones ?? []).includes('cinder_flats') ? 1 : 0)
      },
      {
        id: 'cf_slay',
        label: 'Defeat 12 Ash-Veil Stalkers, Molten Slag Golems, or Cinder-Pyromancers',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.ash_stalker ?? 0) +
          (p.bestiaryKills?.slag_golem ?? 0) +
          (p.bestiaryKills?.cinder_pyromancer ?? 0)
      },
      {
        id: 'cf_gather',
        label: 'Reach Fishing or Herblore Level 34',
        goal: 34,
        current: (p) => Math.max(p.skills.fishing.level, p.skills.herblore?.level ?? 1)
      }
    ]
  },
  {
    id: 'diary_foundry_approach',
    zoneId: 'foundry_approach',
    name: 'Foundry Viaduct Diary',
    color: '#f59e0b',
    perkId: 'foundry_crucible_temper',
    perkLabel: '+12% Mining, Smithing & Crafting XP permanently',
    rewardGold: 1320,
    rewardXp: 5100,
    rewardCapeTemplateId: 'foundry_approach_diary_cape',
    tasks: [
      {
        id: 'fa_discover',
        label: 'Explore Foundry Viaduct & uncover the Subterranean Slag Kiln',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('foundry_approach') ? 1 : 0) +
          ((p.discoveredZones ?? []).includes('lair_slag_kiln') ? 1 : 0)
      },
      {
        id: 'fa_slay',
        label: 'Defeat 12 Foundry Automatons, Choir Smelter Priests, or Basalt Wyrmlings',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.foundry_automaton ?? 0) +
          (p.bestiaryKills?.smelter_cultist ?? 0) +
          (p.bestiaryKills?.basalt_wyrmling ?? 0)
      },
      {
        id: 'fa_story',
        label: 'Complete "Ashen Ch. 2: The First Foundry Blueprints"',
        goal: 1,
        current: (p) => (p.quests?.quest_e3_ch2_foundry_blueprints?.status === 'completed' ? 1 : 0)
      }
    ]
  },
  {
    id: 'diary_slag_trenches',
    zoneId: 'slag_trenches',
    name: 'Slag Siege Trenches Diary',
    color: '#e879f9',
    perkId: 'trench_siege_resolve',
    perkLabel: '+40 Max HP, +5% Crit Damage & +12% Slayer XP permanently',
    rewardGold: 1450,
    rewardXp: 5600,
    rewardCapeTemplateId: 'slag_trenches_diary_cape',
    tasks: [
      {
        id: 'st_level',
        label: 'Reach Character Level 52 & Awaken a 2nd Job Subclass',
        goal: 52,
        current: (p) => (p.subClass ? p.level : Math.min(51, p.level))
      },
      {
        id: 'st_slay',
        label: 'Defeat 12 Choir Emberblades, Siege Bombardiers, or Slag-Trench Colossi',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.choir_emberblade ?? 0) +
          (p.bestiaryKills?.siege_bombardier ?? 0) +
          (p.bestiaryKills?.trench_colossus ?? 0)
      },
      {
        id: 'st_raid',
        label: 'Clear the 8-Player Ashen Citadel Raid or defeat the Emberforged Titan',
        goal: 1,
        current: (p) =>
          (p.pqClearsById?.ashen_citadel_raid ?? 0) > 0 || (p.bestiaryKills?.wb_ember_titan ?? 0) > 0 ? 1 : 0
      }
    ]
  },
  {
    id: 'diary_citadel',
    zoneId: 'ashen_citadel',
    name: 'Ashen Ruins & Citadel Diary',
    color: '#fb923c',
    perkId: 'citadel_siege_prowess',
    perkLabel: '+10% Boss Drop Luck & +10% Mining/Smithing XP permanently',
    rewardGold: 1350,
    rewardXp: 5400,
    rewardCapeTemplateId: 'citadel_diary_cape',
    tasks: [
      {
        id: 'cit_level',
        label: 'Reach Character Level 46',
        goal: 46,
        current: (p) => p.level
      },
      {
        id: 'cit_ruins',
        label: 'Defeat 12 Orc Marauders or Ember Imps in Ashen Ruins',
        goal: 12,
        current: (p) => (p.bestiaryKills?.orc_marauder ?? 0) + (p.bestiaryKills?.ember_imp ?? 0)
      },
      {
        id: 'cit_citadel',
        label: 'Defeat 10 Crypt Dreadblades or Iron Golems in Ashen Citadel',
        goal: 10,
        current: (p) => (p.bestiaryKills?.dread_knight ?? 0) + (p.bestiaryKills?.iron_golem ?? 0)
      }
    ]
  },
  {
    id: 'diary_dunes',
    zoneId: 'sunscorched_dunes',
    name: 'Sunscorched Dunes Diary',
    color: '#facc15',
    perkId: 'dunes_desert_bounty',
    perkLabel: '+15% Monster Gold, +15% Frontier XP & +10% Herblore/Enchanting XP permanently',
    rewardGold: 1850,
    rewardXp: 8200,
    rewardCapeTemplateId: 'dunes_diary_cape',
    tasks: [
      {
        id: 'dn_level',
        label: 'Reach Character Level 65',
        goal: 65,
        current: (p) => p.level
      },
      {
        id: 'dn_quest',
        label: 'Complete "Sands of the Compass"',
        goal: 1,
        current: (p) => (p.quests?.quest_sands_of_compass?.status === 'completed' ? 1 : 0)
      },
      {
        id: 'dn_slay',
        label: 'Defeat 12 Desert foes across Sunscorched Dunes or Mirage Canyon',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.dune_hyena ?? 0) +
          (p.bestiaryKills?.dune_scorpion ?? 0) +
          (p.bestiaryKills?.sun_scarab ?? 0) +
          (p.bestiaryKills?.desert_raider ?? 0) +
          (p.bestiaryKills?.sand_djinn ?? 0) +
          (p.bestiaryKills?.mirage_stalker ?? 0)
      }
    ]
  },
  {
    id: 'diary_oasis_haven',
    zoneId: 'oasis_haven',
    name: 'Sunspire Oasis Diary',
    color: '#facc15',
    perkId: 'oasis_sanctuary_vigor',
    perkLabel: '+45 Max HP, +35 Max MP & +10% Cooking/Herblore XP permanently',
    rewardGold: 1950,
    rewardXp: 8600,
    rewardCapeTemplateId: 'oasis_haven_diary_cape',
    tasks: [
      {
        id: 'oh_discover',
        label: 'Discover Sunspire Oasis & visit the Caravanserai, Sunforge, or Spice Hall',
        goal: 2,
        current: (p) =>
          ((p.discoveredZones ?? []).includes('oasis_haven') ? 1 : 0) +
          ((p.discoveredZones ?? []).some((z) =>
            z === 'oasis_caravanserai' || z === 'oasis_sunforge' || z === 'oasis_spice_hall'
          )
            ? 1
            : 0)
      },
      {
        id: 'oh_quest',
        label: 'Complete Act 4 Chapter 1 ("Sanctuary of the Sunspire Palms")',
        goal: 1,
        current: (p) => (p.quests?.quest_e4_ch1_oasis_sanctuary?.status === 'completed' ? 1 : 0)
      },
      {
        id: 'oh_skills',
        label: 'Reach Lv.60 in Cooking, Herblore, or Smithing',
        goal: 60,
        current: (p) =>
          Math.max(
            p.skills?.cooking?.level ?? 1,
            p.skills?.herblore?.level ?? 1,
            p.skills?.smithing?.level ?? 1
          )
      }
    ]
  },
  {
    id: 'diary_dune_caravan_road',
    zoneId: 'dune_caravan_road',
    name: 'Dune Caravan Road Diary',
    color: '#fb923c',
    perkId: 'caravan_stride',
    perkLabel: '+4% Permanent Move Speed & +12% Wayfaring/Mining XP',
    rewardGold: 2050,
    rewardXp: 9200,
    rewardCapeTemplateId: 'caravan_road_diary_cape',
    tasks: [
      {
        id: 'dcr_discover',
        label: 'Chart Dune Caravan Road',
        goal: 1,
        current: (p) => ((p.discoveredZones ?? []).includes('dune_caravan_road') ? 1 : 0)
      },
      {
        id: 'dcr_slay',
        label: 'Defeat 12 Caravan Brigands, Sandstone Automatons, or Dune Flameweavers',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.caravan_brigand ?? 0) +
          (p.bestiaryKills?.sandstone_automaton ?? 0) +
          (p.bestiaryKills?.dune_flameweaver ?? 0)
      },
      {
        id: 'dcr_quest',
        label: 'Complete Act 4 Chapter 2 ("Ambush on the Aqueduct")',
        goal: 1,
        current: (p) => (p.quests?.quest_e4_ch2_caravan_ambush?.status === 'completed' ? 1 : 0)
      }
    ]
  },
  {
    id: 'diary_mirage_canyon',
    zoneId: 'mirage_canyon',
    name: 'Mirage Canyon Diary',
    color: '#fbbf24',
    perkId: 'mirage_focus',
    perkLabel: '+3% Permanent Crit Chance & +4% Crit Damage',
    rewardGold: 2150,
    rewardXp: 9800,
    rewardCapeTemplateId: 'mirage_canyon_diary_cape',
    tasks: [
      {
        id: 'mc_level',
        label: 'Reach Character Level 70 & Awaken Your 3rd Job',
        goal: 70,
        current: (p) => (p.thirdJob ? p.level : Math.min(69, p.level))
      },
      {
        id: 'mc_slay',
        label: 'Defeat 12 Canyon Wyverns, Mirage Sirens, or Mirage Stalkers',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.canyon_wyvern ?? 0) +
          (p.bestiaryKills?.mirage_siren ?? 0) +
          (p.bestiaryKills?.mirage_stalker ?? 0)
      },
      {
        id: 'mc_lair',
        label: 'Delve into Sunken Mirage Cistern & slay the Cistern Leviathan (or 15 Canyon foes)',
        goal: 1,
        current: (p) =>
          (p.bestiaryKills?.cistern_leviathan ?? 0) > 0 ||
          (p.bestiaryKills?.canyon_wyvern ?? 0) +
            (p.bestiaryKills?.mirage_siren ?? 0) +
            (p.bestiaryKills?.mirage_stalker ?? 0) >=
            15
            ? 1
            : 0
      }
    ]
  },
  {
    id: 'diary_sunken_obelisk_basin',
    zoneId: 'sunken_obelisk_basin',
    name: 'Sunken Obelisk Basin Diary',
    color: '#eab308',
    perkId: 'obelisk_resonance',
    perkLabel: '+45 Max MP, +6 ATK/MAG & +12% Enchanting XP permanently',
    rewardGold: 2250,
    rewardXp: 10500,
    rewardCapeTemplateId: 'obelisk_basin_diary_cape',
    tasks: [
      {
        id: 'sob_discover',
        label: 'Discover Sunken Obelisk Basin',
        goal: 1,
        current: (p) => ((p.discoveredZones ?? []).includes('sunken_obelisk_basin') ? 1 : 0)
      },
      {
        id: 'sob_slay',
        label: 'Defeat 12 Obelisk Sentinels, Solar Acolytes, or Sandstorm Elementals',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.obelisk_sentinel ?? 0) +
          (p.bestiaryKills?.solar_acolyte ?? 0) +
          (p.bestiaryKills?.sandstorm_elemental ?? 0)
      },
      {
        id: 'sob_quest',
        label: 'Complete Act 4 Chapter 4 ("Monoliths of the Buried Sun")',
        goal: 1,
        current: (p) => (p.quests?.quest_e4_ch4_sunken_obelisks?.status === 'completed' ? 1 : 0)
      }
    ]
  },
  {
    id: 'diary_sunspire_approaches',
    zoneId: 'sunspire_approaches',
    name: 'Sunspire Approaches Diary',
    color: '#f97316',
    perkId: 'sunspire_radiance',
    perkLabel: '+55 Max HP, +6% Crit Damage & +12% Boss Drop Luck permanently',
    rewardGold: 2450,
    rewardXp: 11800,
    rewardCapeTemplateId: 'sunspire_approaches_diary_cape',
    tasks: [
      {
        id: 'sa_level',
        label: 'Reach Character Level 76',
        goal: 76,
        current: (p) => p.level
      },
      {
        id: 'sa_slay',
        label: 'Defeat 12 Sunspire Anubis Guards, Sunspire Pyromancers, or Sandstorm Elementals',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.sunspire_anubis_guard ?? 0) +
          (p.bestiaryKills?.sunspire_pyromancer ?? 0) +
          (p.bestiaryKills?.sandstorm_elemental ?? 0)
      },
      {
        id: 'sa_raid',
        label: 'Clear the 8-Player Sunspire Vault Raid or defeat the Dune Colossus',
        goal: 1,
        current: (p) =>
          (p.pqClearsById?.sunspire_vault_raid ?? 0) > 0 || (p.bestiaryKills?.wb_dune_colossus ?? 0) > 0 ? 1 : 0
      }
    ]
  },
  {
    id: 'diary_frostpeak',
    zoneId: 'frostpeak_summit',
    name: 'Frostpeak Summit Diary',
    color: '#7dd3fc',
    perkId: 'frostpeak_crit_mastery',
    perkLabel: '+4% Permanent Crit Chance & +15% Slayer XP',
    rewardGold: 2650,
    rewardXp: 14800,
    rewardCapeTemplateId: 'frostpeak_diary_cape',
    tasks: [
      {
        id: 'fp_level',
        label: 'Reach Character Level 85',
        goal: 85,
        current: (p) => p.level
      },
      {
        id: 'fp_quest',
        label: 'Complete "Crown of Frostpeak"',
        goal: 1,
        current: (p) => (p.quests?.quest_crown_of_frostpeak?.status === 'completed' ? 1 : 0)
      },
      {
        id: 'fp_slay',
        label: 'Defeat 12 Frostpeak or Glacier Ridge monsters',
        goal: 12,
        current: (p) =>
          (p.bestiaryKills?.frost_yeti ?? 0) +
          (p.bestiaryKills?.frost_berserker ?? 0) +
          (p.bestiaryKills?.glacier_wyrm ?? 0) +
          (p.bestiaryKills?.rime_knight ?? 0)
      }
    ]
  },
  {
    id: 'diary_caldera',
    zoneId: 'obsidian_caldera',
    name: 'Obsidian Caldera Diary',
    color: '#ef4444',
    perkId: 'caldera_endgame_fortune',
    perkLabel: '+20% Rare+ Drop Luck, +1 Bonus Starlight Stone from Bosses & unlocks Mythic Magma Drake Mount!',
    rewardGold: 4800,
    rewardXp: 32000,
    rewardCapeTemplateId: 'caldera_diary_cape',
    tasks: [
      {
        id: 'cal_level',
        label: 'Reach Character Level 125 & Claim 2nd Job',
        goal: 125,
        current: (p) => (p.subClass ? p.level : Math.min(124, p.level))
      },
      {
        id: 'cal_slay',
        label: 'Defeat 15 Obsidian Caldera or Caldera Core foes',
        goal: 15,
        current: (p) =>
          (p.bestiaryKills?.caldera_magma_hound ?? 0) +
          (p.bestiaryKills?.caldera_ash_sentinel ?? 0) +
          (p.bestiaryKills?.caldera_pyro_acolyte ?? 0) +
          (p.bestiaryKills?.caldera_infernal_behemoth ?? 0)
      },
      {
        id: 'cal_clog',
        label: 'Unlock 20 unique Collection Log entries',
        goal: 20,
        current: (p) => uniqueCollectionCount(p)
      }
    ]
  }
];

export const ZONE_DIARY_MAP: Record<string, ZoneDiaryDef> = Object.fromEntries(
  ZONE_DIARIES.map((d) => [d.id, d])
);

export function evaluateDiaryProgress(player: PlayerState, diary: ZoneDiaryDef): {
  completedCount: number;
  totalTasks: number;
  allDone: boolean;
  claimed: boolean;
  tasks: Array<{ id: string; label: string; current: number; goal: number; done: boolean }>;
} {
  const tasks = diary.tasks.map((t) => {
    const raw = Math.max(0, t.current(player));
    return {
      id: t.id,
      label: t.label,
      current: Math.min(t.goal, raw),
      goal: t.goal,
      done: raw >= t.goal
    };
  });
  const completedCount = tasks.filter((t) => t.done).length;
  const claimed = Boolean(player.claimedDiaries?.includes(diary.id));
  return {
    completedCount,
    totalTasks: tasks.length,
    allDone: completedCount === tasks.length,
    claimed,
    tasks
  };
}

export function hasDiaryPerk(player: Pick<PlayerState, 'claimedDiaries'>, perkId: DiaryPerkId): boolean {
  if (!player.claimedDiaries || player.claimedDiaries.length === 0) return false;
  for (const diaryId of player.claimedDiaries) {
    const def = ZONE_DIARY_MAP[diaryId];
    if (def?.perkId === perkId) return true;
  }
  return false;
}

export function isCollectionLogEntryUnlocked(
  player: Pick<PlayerState, 'collectionLog'> & Partial<Pick<PlayerState, 'ownedPets' | 'ownedMounts'>>,
  entryId: string
): boolean {
  if (entryId.startsWith('pet:')) {
    const petId = entryId.slice(4);
    if ((player.ownedPets ?? []).includes(petId as never)) return true;
  } else if (entryId.startsWith('mount:')) {
    const mountId = entryId.slice(6);
    if ((player.ownedMounts ?? []).includes(mountId as never)) return true;
  }
  return (player.collectionLog?.[entryId] ?? 0) > 0;
}

export function getCollectionLogSummary(
  player: Pick<PlayerState, 'collectionLog'> & Partial<Pick<PlayerState, 'ownedPets' | 'ownedMounts'>>
): {
  discovered: number;
  total: number;
} {
  let discovered = 0;
  for (const id of ALL_COLLECTION_LOG_IDS) {
    if (isCollectionLogEntryUnlocked(player, id)) discovered++;
  }
  return { discovered, total: ALL_COLLECTION_LOG_IDS.length };
}

export function recordCollectionLogItem(player: PlayerState, templateId: string, quantity = 1): boolean {
  if (!ALL_COLLECTION_LOG_IDS.includes(templateId)) return false;
  if (!player.collectionLog) player.collectionLog = {};
  const prev = player.collectionLog[templateId] ?? 0;
  player.collectionLog[templateId] = prev + Math.max(1, quantity);
  return prev === 0;
}
