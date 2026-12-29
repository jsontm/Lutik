import { getPreviousUtcDateKey, getUtcDateKey } from './eventsAndBounties.js';
import type {
  PlayerSkills,
  PlayerState,
  PlayerTownBoardState,
  TownBoardActiveContract,
  TownBoardContractKind,
  TownBoardContractSlot
} from './types.js';

export type TownBoardMaterialTheme =
  | 'oak_gold'
  | 'driftwood'
  | 'mossy_cedar'
  | 'iron_slate'
  | 'sandstone'
  | 'frost_pine'
  | 'obsidian';

export interface TownBoardRewardItem {
  templateId: string;
  quantity: number;
}

export interface TownBoardContractTemplate {
  id: string;
  boardId: string;
  slot: TownBoardContractSlot;
  kind: TownBoardContractKind;
  title: string;
  /** Short creative parchment notice posted on the town board */
  description: string;
  /** Short area hint shown on the contract card */
  areaHint: string;
  target: number;
  /** Optional zone restriction(s); if omitted any matching zone counts */
  zoneIds?: string[];
  /** Optional monster template filter(s) for slay / lair / trophy contracts */
  monsterTemplateIds?: string[];
  /** For gather_trophy: flavorful monster trophy item name + drop chance (0..1) */
  trophyName?: string;
  trophyDropChance?: number;
  /** Optional specific resource/recipe item template filter */
  itemTemplateIds?: string[];
  /** Base rewards (scaled cleanly with board tier + player level) */
  baseGold: number;
  baseXp: number;
  bonusSkill?: 'fishing' | 'woodcutting' | 'cooking' | 'mining' | 'smithing' | 'herblore' | 'runecrafting';
  bonusSkillXp?: number;
  rewardItems?: TownBoardRewardItem[];
}

export interface TownBoardDef {
  id: string;
  zoneId: string;
  name: string;
  townName: string;
  subtitle: string;
  levelBand: string;
  minSuggestedLevel: number;
  maxSuggestedLevel: number;
  theme: TownBoardMaterialTheme;
  accentColor: string;
  contracts: TownBoardContractTemplate[];
}

export const MAX_ACTIVE_TOWN_BOARD_CONTRACTS = 4;
export const TOWN_BOARD_DAILY_CHEST_TARGET = 3;

export const TOWN_BOARD_DAILY_CHEST_REWARD = {
  baseGold: 240,
  baseXp: 320,
  starlightStones: 2,
  waystoneRunes: 2
} as const;

/**
 * All 7 regional Town & Settlement Quest Boards across Lutik.
 * Every town board rotates 3 varied local daily contracts per UTC day
 * (1 Combat/Lair + 1 Monster Trophy/Special + 1 Resource/Crafting Commission)
 * AND hosts that region's permanent Hunt Quests (lightening NPC quest clutter!).
 */
export const TOWN_QUEST_BOARDS: Record<string, TownBoardDef> = {
  board_valenhold: {
    id: 'board_valenhold',
    zoneId: 'valenhold',
    name: 'Valenhold Task Board',
    townName: 'Valenhold Haven',
    subtitle: 'Heartland Capital Task Board • Daily Meadow Tasks, Lair Sweeps & Regional Warrants',
    levelBand: 'Lv. 1–40',
    minSuggestedLevel: 1,
    maxSuggestedLevel: 40,
    theme: 'oak_gold',
    accentColor: '#facc15',
    contracts: [
      {
        id: 'vh_slay_meadow_slimes',
        boardId: 'board_valenhold',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'East Gate Slime Patrol',
        description: 'Clear 10 Emerald or Crystal Slimes creeping toward Valenhold’s East Gate in Whispering Meadows or Slime Crack.',
        areaHint: 'Whispering Meadows / Slime Crack',
        target: 10,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 115,
        baseXp: 160,
        rewardItems: [{ templateId: 'health_potion', quantity: 3 }]
      },
      {
        id: 'vh_lair_mill_cellar',
        boardId: 'board_valenhold',
        slot: 'combat',
        kind: 'lair_sweep',
        title: 'Old Mill Cellar Sweep',
        description: 'Duck beneath the Old Mill Ruins in Whispering Meadows and clear 6 Cellar Gnawers from Tobias’s grain vault.',
        areaHint: 'Old Mill Cellar (Meadows)',
        target: 6,
        zoneIds: ['lair_mill_cellar'],
        monsterTemplateIds: ['cellar_gnawer'],
        baseGold: 135,
        baseXp: 195,
        rewardItems: [{ templateId: 'grilled_perch', quantity: 2 }]
      },
      {
        id: 'vh_trophy_boar_tusks',
        boardId: 'board_valenhold',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Tuskroot Ivory Bounty',
        description: 'Collect 5 Cracked Boar Tusks dropped by Wild Boars across Whispering Meadows or Sunbrook Crossing.',
        areaHint: 'Whispering Meadows / Sunbrook',
        target: 5,
        zoneIds: ['meadows', 'sunbrook_crossing'],
        monsterTemplateIds: ['wild_boar'],
        trophyName: 'Cracked Boar Tusk',
        trophyDropChance: 0.78,
        baseGold: 145,
        baseXp: 210,
        rewardItems: [{ templateId: 'health_potion', quantity: 4 }]
      },
      {
        id: 'vh_trophy_slime_pearls',
        boardId: 'board_valenhold',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Alchemist’s Dew Cores',
        description: 'Gather 5 Shimmering Slime Cores from Emerald or Crystal Slimes in Whispering Meadows or Slime Crack for Sanctuary salves.',
        areaHint: 'Whispering Meadows / Slime Crack',
        target: 5,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        trophyName: 'Shimmering Slime Core',
        trophyDropChance: 0.8,
        baseGold: 125,
        baseXp: 175,
        rewardItems: [{ templateId: 'mana_potion', quantity: 3 }]
      },
      {
        id: 'vh_resource_heartland_herbs',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'gather_herb',
        title: 'Sanctuary Herb Requisition',
        description: 'Forage 5 Sunleaf or Moonpetal herbs around Valenhold, Whispering Meadows, or Mirrorlake for Sister Elara’s apothecary.',
        areaHint: 'Valenhold / Meadows / Mirrorlake',
        target: 5,
        zoneIds: ['valenhold', 'meadows', 'mirrorlake', 'whisperwood', 'sunbrook_crossing', 'lair_slime_crack', 'lair_mill_cellar'],
        baseGold: 120,
        baseXp: 150,
        bonusSkill: 'herblore',
        bonusSkillXp: 75,
        rewardItems: [{ templateId: 'health_potion', quantity: 3 }]
      },
      {
        id: 'vh_craft_town_rations',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'cook_recipe',
        title: 'Guardhouse Hearth Rations',
        description: 'Cook 4 fresh meals at the Valenhold Plaza Kitchen, Tavern Kitchen, or any Heartland cooking hearth.',
        areaHint: 'Any Town Hearth or Kitchen',
        target: 4,
        baseGold: 130,
        baseXp: 165,
        bonusSkill: 'cooking',
        bonusSkillXp: 85,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 1 }]
      }
    ]
  },

  board_meadows: {
    id: 'board_meadows',
    zoneId: 'meadows',
    name: 'Meadows Hunter Post',
    townName: 'Whispering Meadows',
    subtitle: 'Era 1 Wild Hunting Post • Slime Shallows, Old Mill Cellar, Wild Boars & Heartland Foraging',
    levelBand: 'Lv. 1–12',
    minSuggestedLevel: 1,
    maxSuggestedLevel: 12,
    theme: 'driftwood',
    accentColor: '#38bdf8',
    contracts: [
      {
        id: 'md_lair_slime_crack',
        boardId: 'board_meadows',
        slot: 'combat',
        kind: 'lair_sweep',
        title: 'Slime Pond Fissure Cleanup',
        description: 'Step into Slime Crack beside Whispering Meadows’ southwest pond and defeat 10 Emerald or Crystal Slimes.',
        areaHint: 'Slime Crack (SW Meadows)',
        target: 10,
        zoneIds: ['lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 165,
        baseXp: 245,
        rewardItems: [{ templateId: 'grilled_perch', quantity: 3 }]
      },
      {
        id: 'md_slay_sunbrook_patrol',
        boardId: 'board_meadows',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Riverbank Boar Watch',
        description: 'Drive off 15 Wild Boars or Emerald Slimes along Whispering Meadows or Sunbrook Crossing’s riverbanks.',
        areaHint: 'Whispering Meadows / Sunbrook',
        target: 15,
        zoneIds: ['meadows', 'sunbrook_crossing'],
        baseGold: 185,
        baseXp: 280,
        rewardItems: [{ templateId: 'health_potion', quantity: 4 }]
      },
      {
        id: 'md_trophy_crystal_gel',
        boardId: 'board_meadows',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Luminous Bait Essence',
        description: 'Collect 5 Glowing Slime Globules from slimes in Slime Crack or Whispering Meadows to coat Old Barnaby’s night lures.',
        areaHint: 'Slime Crack / Meadows',
        target: 5,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        trophyName: 'Glowing Slime Globule',
        trophyDropChance: 0.82,
        baseGold: 155,
        baseXp: 225,
        rewardItems: [{ templateId: 'seared_trout', quantity: 2 }]
      },
      {
        id: 'md_trophy_gnawer_whiskers',
        boardId: 'board_meadows',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Fly-Tying Whisker Order',
        description: 'Gather 5 Wiry Gnawer Whiskers from Cellar Gnawers inside Old Mill Cellar for Mirrorlake fly-fishing lures.',
        areaHint: 'Old Mill Cellar (Meadows)',
        target: 5,
        zoneIds: ['lair_mill_cellar'],
        monsterTemplateIds: ['cellar_gnawer'],
        trophyName: 'Wiry Gnawer Whisker',
        trophyDropChance: 0.82,
        baseGold: 170,
        baseXp: 245,
        rewardItems: [{ templateId: 'seared_trout', quantity: 2 }]
      },
      {
        id: 'md_gather_lake_catch',
        boardId: 'board_meadows',
        slot: 'resource',
        kind: 'gather_fish',
        title: 'Smokehouse Pier Catch',
        description: 'Catch 6 fresh fish from Mirrorlake Shores, Whispering Meadows ponds, or Sunbrook Crossing.',
        areaHint: 'Mirrorlake / Meadows / Sunbrook',
        target: 6,
        zoneIds: ['mirrorlake', 'sunbrook_crossing', 'starlight_cove', 'meadows'],
        baseGold: 145,
        baseXp: 190,
        bonusSkill: 'fishing',
        bonusSkillXp: 110,
        rewardItems: [{ templateId: 'health_potion', quantity: 3 }]
      },
      {
        id: 'md_craft_lakeside_feast',
        boardId: 'board_meadows',
        slot: 'resource',
        kind: 'cook_recipe',
        title: 'Wayfarer Hearth Rations',
        description: 'Cook 4 hot fish or roast dishes at any Heartland cooking hearth or kitchen.',
        areaHint: 'Any Heartland Hearth',
        target: 4,
        baseGold: 155,
        baseXp: 205,
        bonusSkill: 'cooking',
        bonusSkillXp: 110,
        rewardItems: [{ templateId: 'mana_potion', quantity: 3 }]
      }
    ]
  },

  board_briarwood: {
    id: 'board_briarwood',
    zoneId: 'briarwood_thicket',
    name: 'Briarwood Frontier Board',
    townName: 'Briarwood Thicket',
    subtitle: 'Era 1 Deep Woods Watch • Briar Spiders, Timber Wolves, Hollow Sweeps & Frontier Supplies',
    levelBand: 'Lv. 9–20',
    minSuggestedLevel: 9,
    maxSuggestedLevel: 20,
    theme: 'mossy_cedar',
    accentColor: '#4ade80',
    contracts: [
      {
        id: 'bw_lair_mossy_hollow',
        boardId: 'board_briarwood',
        slot: 'combat',
        kind: 'lair_sweep',
        title: 'Hollow & Pocket Clearance',
        description: 'Clear 8 monsters inside Spider Hollow, Mossy Tree Hollow, or Collapsed Mine Pocket.',
        areaHint: 'Spider Hollow / Mossy Hollow / Mine Pocket',
        target: 8,
        zoneIds: ['lair_spider_hollow', 'lair_whisper_hollow', 'lair_prospector_shaft'],
        baseGold: 220,
        baseXp: 340,
        rewardItems: [{ templateId: 'health_potion', quantity: 4 }]
      },
      {
        id: 'bw_slay_briar_wolves',
        boardId: 'board_briarwood',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Briarwood Perimeter Watch',
        description: 'Defeat 20 Timber Wolves, Briar Spiders, or Moss Trolls in Briarwood Thicket or Blightwood Glade.',
        areaHint: 'Briarwood Thicket / Blightwood',
        target: 20,
        zoneIds: ['briarwood_thicket', 'blightwood_glade', 'lair_spider_hollow', 'lair_blight_burrow'],
        baseGold: 275,
        baseXp: 440,
        rewardItems: [{ templateId: 'seared_trout', quantity: 3 }]
      },
      {
        id: 'bw_trophy_spider_silk',
        boardId: 'board_briarwood',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Bowstring Silk Harvest',
        description: 'Gather 6 Silver Silk Glands from Briar Spiders or the Broodspinner across Briarwood Thicket or Spider Hollow.',
        areaHint: 'Briarwood / Spider Hollow',
        target: 6,
        zoneIds: ['briarwood_thicket', 'lair_spider_hollow'],
        monsterTemplateIds: ['briar_spider', 'broodspinner'],
        trophyName: 'Silver Silk Gland',
        trophyDropChance: 0.8,
        baseGold: 245,
        baseXp: 380,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 1 }]
      },
      {
        id: 'bw_trophy_wolf_fangs',
        boardId: 'board_briarwood',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Alpha Pack Fang Bounty',
        description: 'Collect 6 Razor Wolf Fangs from Timber Wolves stalking Briarwood Thicket or Ironpeak Deep Shafts.',
        areaHint: 'Briarwood Thicket / Deep Shafts',
        target: 6,
        zoneIds: ['briarwood_thicket', 'ironpeak_depths'],
        monsterTemplateIds: ['timber_wolf'],
        trophyName: 'Razor Wolf Fang',
        trophyDropChance: 0.82,
        baseGold: 255,
        baseXp: 395,
        rewardItems: [{ templateId: 'elixir_scholar', quantity: 1 }]
      },
      {
        id: 'bw_gather_timber',
        boardId: 'board_briarwood',
        slot: 'resource',
        kind: 'chop_tree',
        title: 'Frontier Watchtower Timber',
        description: 'Chop 6 trees across Whisperwood Grove, Sunbrook Crossing, or Briarwood Thicket to reinforce frontier stockades.',
        areaHint: 'Whisperwood / Sunbrook / Briarwood',
        target: 6,
        zoneIds: ['whisperwood', 'sunbrook_crossing', 'briarwood_thicket', 'blightwood_glade', 'meadows'],
        baseGold: 185,
        baseXp: 260,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 135,
        rewardItems: [{ templateId: 'health_potion', quantity: 3 }]
      },
      {
        id: 'bw_gather_ore_quota',
        boardId: 'board_briarwood',
        slot: 'resource',
        kind: 'mine_ore',
        title: 'Frontier Iron & Copper Quota',
        description: 'Mine 6 ore veins across Ironpeak Quarry, Briarwood ridges, or Ironpeak Deep Shafts.',
        areaHint: 'Ironpeak Quarry / Deep Shafts / Briarwood',
        target: 6,
        zoneIds: ['ironpeak', 'ironpeak_depths', 'briarwood_thicket', 'lair_prospector_shaft', 'sunbrook_crossing'],
        baseGold: 195,
        baseXp: 275,
        bonusSkill: 'mining',
        bonusSkillXp: 140,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 1 }]
      }
    ]
  },

  board_sunscorched_dunes: {
    id: 'board_sunscorched_dunes',
    zoneId: 'sunscorched_dunes',
    name: 'Oasis Caravan Task Board',
    townName: 'Sunscorched Oasis Camp',
    subtitle: 'Era 4 Desert Frontier Notices • Mirage Stalkers, Djinn Relics & Oasis Saffron',
    levelBand: 'Lv. 61–80',
    minSuggestedLevel: 61,
    maxSuggestedLevel: 80,
    theme: 'sandstone',
    accentColor: '#f59e0b',
    contracts: [
      {
        id: 'sd_slay_dunes_patrol',
        boardId: 'board_sunscorched_dunes',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Caravan Dune Sweep',
        description: 'Slay 12 monsters threatening the trade oasis across Sunscorched Dunes or Mirage Canyon.',
        areaHint: 'Sunscorched Dunes / Mirage Canyon',
        target: 12,
        zoneIds: ['sunscorched_dunes', 'mirage_canyon'],
        baseGold: 420,
        baseXp: 680,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      },
      {
        id: 'sd_slay_canyon_djinns',
        boardId: 'board_sunscorched_dunes',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Red-Sand Djinn Suppression',
        description: 'Defeat 8 Mirage Stalkers or Sand Djinns prowling Mirage Canyon.',
        areaHint: 'Mirage Canyon',
        target: 8,
        zoneIds: ['mirage_canyon', 'sunscorched_dunes'],
        monsterTemplateIds: ['mirage_stalker', 'sand_djinn'],
        baseGold: 460,
        baseXp: 740,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      },
      {
        id: 'sd_trophy_sunglass',
        boardId: 'board_sunscorched_dunes',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Djinn Sun-Glass Shards',
        description: 'Collect 6 Sun-Glass Shards from Sand Djinns or Mirage Stalkers across the desert frontier.',
        areaHint: 'Sunscorched Dunes / Mirage Canyon',
        target: 6,
        zoneIds: ['sunscorched_dunes', 'mirage_canyon'],
        trophyName: 'Sun-Glass Shard',
        trophyDropChance: 0.78,
        baseGold: 450,
        baseXp: 720,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 2 }]
      },
      {
        id: 'sd_trophy_amber_venom',
        boardId: 'board_sunscorched_dunes',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Zahra’s Desert Antidote Vials',
        description: 'Gather 5 Scorched Chitin Carapaces from desert beasts in Sunscorched Dunes or Mirage Canyon.',
        areaHint: 'Sunscorched Dunes / Mirage Canyon',
        target: 5,
        zoneIds: ['sunscorched_dunes', 'mirage_canyon'],
        trophyName: 'Scorched Chitin Carapace',
        trophyDropChance: 0.8,
        baseGold: 430,
        baseXp: 700,
        rewardItems: [{ templateId: 'elixir_scholar', quantity: 2 }]
      },
      {
        id: 'sd_gather_saffron',
        boardId: 'board_sunscorched_dunes',
        slot: 'resource',
        kind: 'gather_herb',
        title: 'Mirage Saffron Harvest',
        description: 'Forage 5 Desert Saffron blossoms across Sunscorched Dunes or Mirage Canyon.',
        areaHint: 'Sunscorched Dunes / Mirage Canyon',
        target: 5,
        zoneIds: ['sunscorched_dunes', 'mirage_canyon'],
        baseGold: 390,
        baseXp: 610,
        bonusSkill: 'herblore',
        bonusSkillXp: 260,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 1 }]
      },
      {
        id: 'sd_craft_sunfire_runes',
        boardId: 'board_sunscorched_dunes',
        slot: 'resource',
        kind: 'craft_rune',
        title: 'Sunfire Altar Attunement',
        description: 'Craft 5 runes at the Sunfire Runic Altar in Sunscorched Dunes or any Runic Altar.',
        areaHint: 'Sunfire Runic Altar (Oasis)',
        target: 5,
        baseGold: 410,
        baseXp: 640,
        bonusSkill: 'runecrafting',
        bonusSkillXp: 270,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 2 }]
      }
    ]
  },

  board_frostpeak: {
    id: 'board_frostpeak',
    zoneId: 'frostpeak_summit',
    name: 'Frostpeak Watch Board',
    townName: 'Frostpeak Watch Camp',
    subtitle: 'Era 5 Alpine Outpost Notices • Yeti Patrols, Wyrm Scales & Glacier Frostbloom',
    levelBand: 'Lv. 81–100',
    minSuggestedLevel: 81,
    maxSuggestedLevel: 100,
    theme: 'frost_pine',
    accentColor: '#7dd3fc',
    contracts: [
      {
        id: 'fp_slay_summit_patrol',
        boardId: 'board_frostpeak',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Summit Ridge Clearance',
        description: 'Defeat 12 alpine monsters across Frostpeak Summit or Glacier Ridge to keep the mountain pass open.',
        areaHint: 'Frostpeak Summit / Glacier Ridge',
        target: 12,
        zoneIds: ['frostpeak_summit', 'glacier_ridge'],
        baseGold: 540,
        baseXp: 880,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      },
      {
        id: 'fp_slay_glacier_vanguard',
        boardId: 'board_frostpeak',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Glacier Wyrm & Knight Watch',
        description: 'Defeat 8 Rime Knights or Glacier Wyrms patrolling Glacier Ridge or Frostpeak Summit.',
        areaHint: 'Glacier Ridge / Frostpeak Summit',
        target: 8,
        zoneIds: ['frostpeak_summit', 'glacier_ridge'],
        monsterTemplateIds: ['rime_knight', 'glacier_wyrm'],
        baseGold: 580,
        baseXp: 940,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 3 }]
      },
      {
        id: 'fp_trophy_frost_pelts',
        boardId: 'board_frostpeak',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Watch-Cloak Pelt Supply',
        description: 'Collect 5 Thick Frost Pelts from Frost Yetis, Rime Knights, or Glacier Wyrms for Frostwarden Eirik’s garrison.',
        areaHint: 'Frostpeak Summit / Glacier Ridge',
        target: 5,
        zoneIds: ['frostpeak_summit', 'glacier_ridge'],
        trophyName: 'Thick Frost Pelt',
        trophyDropChance: 0.78,
        baseGold: 560,
        baseXp: 910,
        rewardItems: [{ templateId: 'safe_charm', quantity: 1 }]
      },
      {
        id: 'fp_trophy_wyrm_scales',
        boardId: 'board_frostpeak',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Permafrost Scale Requisition',
        description: 'Gather 5 Crystalline Ice Scales from monsters on Frostpeak Summit or Glacier Ridge.',
        areaHint: 'Frostpeak Summit / Glacier Ridge',
        target: 5,
        zoneIds: ['frostpeak_summit', 'glacier_ridge'],
        trophyName: 'Crystalline Ice Scale',
        trophyDropChance: 0.8,
        baseGold: 575,
        baseXp: 930,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      },
      {
        id: 'fp_gather_frostbloom',
        boardId: 'board_frostpeak',
        slot: 'resource',
        kind: 'gather_herb',
        title: 'High-Altitude Frostbloom Run',
        description: 'Forage 5 Frostbloom Blossoms across Frostpeak Summit or Glacier Ridge.',
        areaHint: 'Frostpeak Summit / Glacier Ridge',
        target: 5,
        zoneIds: ['frostpeak_summit', 'glacier_ridge'],
        baseGold: 510,
        baseXp: 790,
        bonusSkill: 'herblore',
        bonusSkillXp: 340,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 2 }]
      },
      {
        id: 'fp_gather_pure_essence',
        boardId: 'board_frostpeak',
        slot: 'resource',
        kind: 'gather_essence',
        title: 'Astral Monolith Quarry',
        description: 'Harvest 5 Rune Essence from the Pure Astral Monoliths on Frostpeak Summit.',
        areaHint: 'Frostpeak Summit Monoliths',
        target: 5,
        zoneIds: ['frostpeak_summit', 'glacier_ridge'],
        baseGold: 520,
        baseXp: 810,
        bonusSkill: 'runecrafting',
        bonusSkillXp: 350,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      }
    ]
  },

  board_caldera: {
    id: 'board_caldera',
    zoneId: 'obsidian_caldera',
    name: 'Caldera Watch Board',
    townName: 'Volcanic Watch Outpost',
    subtitle: 'Era 7 Endgame Vanguard Notices • Magma Hounds, Infernal Behemoths & Obsidian Seams',
    levelBand: 'Lv. 121–140',
    minSuggestedLevel: 121,
    maxSuggestedLevel: 140,
    theme: 'obsidian',
    accentColor: '#f97316',
    contracts: [
      {
        id: 'cal_slay_rim_patrol',
        boardId: 'board_caldera',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Obsidian Rim Vanguard',
        description: 'Slay 12 volcanic foes across Obsidian Caldera or Caldera Core.',
        areaHint: 'Obsidian Caldera / Caldera Core',
        target: 12,
        zoneIds: ['obsidian_caldera', 'caldera_core'],
        baseGold: 740,
        baseXp: 1280,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 3 }]
      },
      {
        id: 'cal_slay_core_sentinels',
        boardId: 'board_caldera',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Caldera Core Containment',
        description: 'Defeat 8 Ash Sentinels or Infernal Behemoths inside Caldera Core.',
        areaHint: 'Caldera Core',
        target: 8,
        zoneIds: ['caldera_core'],
        monsterTemplateIds: ['caldera_ash_sentinel', 'caldera_infernal_behemoth'],
        baseGold: 820,
        baseXp: 1420,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 4 }]
      },
      {
        id: 'cal_trophy_cinder_hearts',
        boardId: 'board_caldera',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Magma Cinder Cores',
        description: 'Collect 5 Smoldering Cinder Cores from volcanic monsters across Obsidian Caldera or Caldera Core.',
        areaHint: 'Obsidian Caldera / Caldera Core',
        target: 5,
        zoneIds: ['obsidian_caldera', 'caldera_core'],
        trophyName: 'Smoldering Cinder Core',
        trophyDropChance: 0.78,
        baseGold: 780,
        baseXp: 1340,
        rewardItems: [{ templateId: 'safe_charm', quantity: 1 }]
      },
      {
        id: 'cal_trophy_obsidian_sigils',
        boardId: 'board_caldera',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Pyro Acolyte Ash Sigils',
        description: 'Gather 5 Charred Ash Sigils dropped by monsters patrolling Obsidian Caldera or Caldera Core.',
        areaHint: 'Obsidian Caldera / Caldera Core',
        target: 5,
        zoneIds: ['obsidian_caldera', 'caldera_core'],
        trophyName: 'Charred Ash Sigil',
        trophyDropChance: 0.8,
        baseGold: 790,
        baseXp: 1360,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 3 }]
      },
      {
        id: 'cal_gather_magma_ore',
        boardId: 'board_caldera',
        slot: 'resource',
        kind: 'mine_ore',
        title: 'Volcanic Magma & Obsidian Seam',
        description: 'Mine 5 Magma or Obsidian ore veins inside Obsidian Caldera or Caldera Core.',
        areaHint: 'Obsidian Caldera / Caldera Core',
        target: 5,
        zoneIds: ['obsidian_caldera', 'caldera_core'],
        baseGold: 710,
        baseXp: 1180,
        bonusSkill: 'mining',
        bonusSkillXp: 460,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 3 }]
      },
      {
        id: 'cal_gather_ashen_wood',
        boardId: 'board_caldera',
        slot: 'resource',
        kind: 'chop_tree',
        title: 'Ashen Ironwood Timber Cut',
        description: 'Chop 4 Ashen Ironwood trees along the scorched rim of Obsidian Caldera.',
        areaHint: 'Obsidian Caldera Rim',
        target: 4,
        zoneIds: ['obsidian_caldera', 'blightwood_glade', 'frostpeak_summit'],
        baseGold: 700,
        baseXp: 1160,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 450,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 3 }]
      }
    ]
  },

  board_goblin_outpost: {
    id: 'board_goblin_outpost',
    zoneId: 'goblin_outpost',
    name: 'Outpost Bounty Board',
    townName: 'Goblin Outpost',
    subtitle: 'Era 2 Frontier Contracts • Outpost Raiders, Sunken Catacombs Undead & Timber/Ore Requisitions',
    levelBand: 'Lv. 20–39',
    minSuggestedLevel: 20,
    maxSuggestedLevel: 39,
    theme: 'mossy_cedar',
    accentColor: '#a3e635',
    contracts: [
      {
        id: 'go_slay_outpost_raiders',
        boardId: 'board_goblin_outpost',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Stockade Raider Sweep',
        description: 'Clear 12 Goblin Cutthroats or Scouts harassing supply caravans around Goblin Outpost.',
        areaHint: 'Goblin Outpost (Lv. 21–30)',
        target: 12,
        zoneIds: ['goblin_outpost'],
        monsterTemplateIds: ['goblin_cutthroat', 'goblin_scout'],
        baseGold: 310,
        baseXp: 520,
        rewardItems: [{ templateId: 'greater_health_potion', quantity: 3 }]
      },
      {
        id: 'go_slay_catacombs_undead',
        boardId: 'board_goblin_outpost',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Catacomb Bone Patrol',
        description: 'Push back 12 restless Skeletons or Bone Archers lurking inside Sunken Catacombs.',
        areaHint: 'Sunken Catacombs (Lv. 31–40)',
        target: 12,
        zoneIds: ['sunken_catacombs'],
        monsterTemplateIds: ['meadow_skeleton', 'crypt_skeleton', 'bone_archer'],
        baseGold: 345,
        baseXp: 580,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      },
      {
        id: 'go_trophy_goblin_insignia',
        boardId: 'board_goblin_outpost',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Raider War-Tags',
        description: 'Collect 6 Iron Raider Tags from Goblin Cutthroats or Scouts at Goblin Outpost.',
        areaHint: 'Goblin Outpost',
        target: 6,
        zoneIds: ['goblin_outpost'],
        monsterTemplateIds: ['goblin_cutthroat', 'goblin_scout'],
        trophyName: 'Iron Raider Tag',
        trophyDropChance: 0.82,
        baseGold: 325,
        baseXp: 540,
        rewardItems: [{ templateId: 'greater_mana_potion', quantity: 3 }]
      },
      {
        id: 'go_trophy_crypt_runestones',
        boardId: 'board_goblin_outpost',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Sunken Crypt Bone Charms',
        description: 'Gather 6 Fractured Bone Charms from Skeletons or Bone Archers in Sunken Catacombs.',
        areaHint: 'Sunken Catacombs',
        target: 6,
        zoneIds: ['sunken_catacombs'],
        monsterTemplateIds: ['meadow_skeleton', 'crypt_skeleton', 'bone_archer'],
        trophyName: 'Fractured Bone Charm',
        trophyDropChance: 0.8,
        baseGold: 360,
        baseXp: 610,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 2 }]
      },
      {
        id: 'go_resource_outpost_timber',
        boardId: 'board_goblin_outpost',
        slot: 'resource',
        kind: 'chop_tree',
        title: 'Stockade Palisade Timber',
        description: 'Chop 5 Birch, Willow, or Elderwood trees around Goblin Outpost to reinforce Captain Dren’s barricade.',
        areaHint: 'Goblin Outpost',
        target: 5,
        zoneIds: ['goblin_outpost', 'whisperwood', 'blightwood_glade'],
        baseGold: 300,
        baseXp: 490,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 190,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 2 }]
      },
      {
        id: 'go_resource_catacomb_essence',
        boardId: 'board_goblin_outpost',
        slot: 'resource',
        kind: 'gather_essence',
        title: 'Crypt Monolith Essence',
        description: 'Chip 4 Rune Essence from the Catacomb Monolith or any frontier essence vein.',
        areaHint: 'Sunken Catacombs / Ruins',
        target: 4,
        zoneIds: ['sunken_catacombs', 'ruins', 'ashen_citadel', 'ironpeak'],
        baseGold: 315,
        baseXp: 510,
        bonusSkill: 'runecrafting',
        bonusSkillXp: 210,
        rewardItems: [{ templateId: 'waystone_rune', quantity: 2 }]
      }
    ]
  },

  board_ruins: {
    id: 'board_ruins',
    zoneId: 'ruins',
    name: 'Shattered Citadel Warboard',
    townName: 'Ashen Ruins',
    subtitle: 'Era 3 Warfront Orders • Orc Marauders, Ashen Citadel Vanguard & Mithril/Emberroot Supply Lines',
    levelBand: 'Lv. 40–59',
    minSuggestedLevel: 40,
    maxSuggestedLevel: 59,
    theme: 'iron_slate',
    accentColor: '#fb923c',
    contracts: [
      {
        id: 'rn_slay_ruins_warband',
        boardId: 'board_ruins',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Ashen Ruins Frontline Push',
        description: 'Defeat 12 Orc Marauders or Ember Imps contesting the courtyard of Ashen Ruins.',
        areaHint: 'Ashen Ruins (Lv. 41–50)',
        target: 12,
        zoneIds: ['ruins'],
        monsterTemplateIds: ['orc_marauder', 'ember_imp'],
        baseGold: 465,
        baseXp: 760,
        rewardItems: [{ templateId: 'greater_health_potion', quantity: 4 }]
      },
      {
        id: 'rn_slay_citadel_vanguard',
        boardId: 'board_ruins',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Citadel Siege Breakers',
        description: 'Topple 10 Crypt Dreadblades or Ashen Golems holding the gates of Ashen Citadel.',
        areaHint: 'Ashen Citadel (Lv. 51–60)',
        target: 10,
        zoneIds: ['ashen_citadel'],
        monsterTemplateIds: ['dread_knight', 'iron_golem'],
        baseGold: 515,
        baseXp: 840,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 3 }]
      },
      {
        id: 'rn_trophy_ember_sparks',
        boardId: 'board_ruins',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Cinder Core Collection',
        description: 'Collect 6 Smoldering Imp Embers from Ember Imps or Orc Marauders across Ashen Ruins.',
        areaHint: 'Ashen Ruins',
        target: 6,
        zoneIds: ['ruins'],
        monsterTemplateIds: ['orc_marauder', 'ember_imp'],
        trophyName: 'Smoldering Imp Ember',
        trophyDropChance: 0.82,
        baseGold: 480,
        baseXp: 790,
        rewardItems: [{ templateId: 'greater_mana_potion', quantity: 4 }]
      },
      {
        id: 'rn_trophy_citadel_plates',
        boardId: 'board_ruins',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Dreadblade Sigil Plates',
        description: 'Reclaim 5 Scorched Citadel Plates from Dreadblades or Ashen Golems in Ashen Citadel.',
        areaHint: 'Ashen Citadel',
        target: 5,
        zoneIds: ['ashen_citadel'],
        monsterTemplateIds: ['dread_knight', 'iron_golem'],
        trophyName: 'Scorched Citadel Plate',
        trophyDropChance: 0.8,
        baseGold: 530,
        baseXp: 870,
        rewardItems: [{ templateId: 'safe_charm', quantity: 1 }]
      },
      {
        id: 'rn_resource_emberroot_bundle',
        boardId: 'board_ruins',
        slot: 'resource',
        kind: 'gather_herb',
        title: 'Warfront Emberroot Salves',
        description: 'Forage 5 Emberroot sprigs across Ashen Ruins or Ashen Citadel for field medics.',
        areaHint: 'Ashen Ruins / Citadel',
        target: 5,
        zoneIds: ['ruins', 'ashen_citadel', 'sunken_catacombs'],
        baseGold: 455,
        baseXp: 740,
        bonusSkill: 'herblore',
        bonusSkillXp: 280,
        rewardItems: [{ templateId: 'elixir_might', quantity: 2 }]
      },
      {
        id: 'rn_resource_mithril_requisition',
        boardId: 'board_ruins',
        slot: 'resource',
        kind: 'mine_ore',
        title: 'Warfront Mithril Requisition',
        description: 'Mine 4 Mithril or Iron ore seams across Ashen Ruins, Ashen Citadel, or Ironpeak.',
        areaHint: 'Ashen Ruins / Citadel / Ironpeak',
        target: 4,
        zoneIds: ['ruins', 'ashen_citadel', 'sunken_catacombs', 'ironpeak', 'ironpeak_depths'],
        baseGold: 470,
        baseXp: 770,
        bonusSkill: 'mining',
        bonusSkillXp: 300,
        rewardItems: [{ templateId: 'starlight_stone', quantity: 3 }]
      }
    ]
  }
};

export const TOWN_BOARD_LIST: TownBoardDef[] = Object.values(TOWN_QUEST_BOARDS);

export const TOWN_BOARD_CONTRACT_BY_ID: Record<string, TownBoardContractTemplate> = (() => {
  const map: Record<string, TownBoardContractTemplate> = {};
  for (const board of TOWN_BOARD_LIST) {
    for (const c of board.contracts) {
      map[c.id] = c;
    }
  }
  return map;
})();

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Returns the 3 rotating daily contracts pinned to a specific Town Quest Board for a UTC date:
 * ALWAYS 1 Combat/Lair + 1 Monster Trophy + 1 Resource/Crafting Commission for fresh variety!
 */
export function getTownBoardDailyOfferings(
  boardId: string,
  dateKey = getUtcDateKey()
): TownBoardContractTemplate[] {
  const board = TOWN_QUEST_BOARDS[boardId];
  if (!board) return [];
  const slots: TownBoardContractSlot[] = ['combat', 'trophy', 'resource'];
  const picked: TownBoardContractTemplate[] = [];
  for (let sIdx = 0; sIdx < slots.length; sIdx++) {
    const slot = slots[sIdx]!;
    const pool = board.contracts.filter((c) => c.slot === slot);
    if (pool.length === 0) continue;
    const seed = hashSeed(`${dateKey}::${boardId}::${slot}`);
    picked.push(pool[seed % pool.length]!);
  }
  return picked;
}

export function makeTownBoardContractKey(dateKey: string, boardId: string, templateId: string): string {
  return `${dateKey}:${boardId}:${templateId}`;
}

export function ensureTownBoardState(
  existing: PlayerTownBoardState | undefined,
  nowMs = Date.now()
): PlayerTownBoardState {
  const today = getUtcDateKey(nowMs);
  if (existing && existing.dateKey === today) {
    return {
      dateKey: today,
      activeContracts: Array.isArray(existing.activeContracts) ? existing.activeContracts : [],
      claimedIds: Array.isArray(existing.claimedIds) ? existing.claimedIds : [],
      completedToday: typeof existing.completedToday === 'number' ? existing.completedToday : 0,
      dailyChestClaimed: Boolean(existing.dailyChestClaimed),
      streak: typeof existing.streak === 'number' ? existing.streak : 0,
      lastChestDateKey: existing.lastChestDateKey ?? null
    };
  }
  const prevStreak = existing?.streak ?? 0;
  const yesterday = getPreviousUtcDateKey(today);
  const keepStreak = existing?.lastChestDateKey === yesterday || existing?.lastChestDateKey === today;
  return {
    dateKey: today,
    activeContracts: [],
    claimedIds: [],
    completedToday: 0,
    dailyChestClaimed: false,
    streak: keepStreak ? prevStreak : 0,
    lastChestDateKey: existing?.lastChestDateKey ?? null
  };
}

export function scaleTownBoardReward(
  template: Pick<TownBoardContractTemplate, 'baseGold' | 'baseXp' | 'bonusSkillXp'>,
  playerLevel: number
): { gold: number; xp: number; skillXp: number } {
  const lv = Math.max(1, Math.floor(playerLevel));
  const goldMult = 1 + (lv - 1) * 0.045;
  const xpMult = 1 + (lv - 1) * 0.075 + Math.pow(Math.max(0, lv - 12), 1.35) * 0.035;
  return {
    gold: Math.round(template.baseGold * goldMult),
    xp: Math.round(template.baseXp * xpMult),
    skillXp: template.bonusSkillXp ? Math.round(template.bonusSkillXp * (1 + (lv - 1) * 0.03)) : 0
  };
}

export type TownBoardProgressEvent =
  | { kind: 'monster_kill'; monsterTemplateId: string; zoneId: string; rng?: () => number }
  | { kind: 'fish_caught'; fishTemplateId?: string; zoneId: string }
  | { kind: 'tree_chopped'; logTemplateId?: string; zoneId: string }
  | { kind: 'ore_mined'; oreTemplateId?: string; zoneId: string }
  | { kind: 'herb_gathered'; herbTemplateId?: string; zoneId: string }
  | { kind: 'essence_gathered'; zoneId: string }
  | { kind: 'recipe_cooked'; outputTemplateId?: string }
  | { kind: 'item_smithed'; outputTemplateId?: string }
  | { kind: 'elixir_brewed'; outputTemplateId?: string }
  | { kind: 'rune_crafted'; outputTemplateId?: string };

export function applyTownBoardEvent(
  player: Pick<PlayerState, 'townBoard'>,
  event: TownBoardProgressEvent,
  nowMs = Date.now()
): { changed: boolean; toasts: Array<{ text: string; tone: 'info' | 'success' }> } {
  const state = ensureTownBoardState(player.townBoard, nowMs);
  player.townBoard = state;
  if (state.activeContracts.length === 0) {
    return { changed: false, toasts: [] };
  }

  let changed = false;
  const toasts: Array<{ text: string; tone: 'info' | 'success' }> = [];

  for (const active of state.activeContracts) {
    if (active.claimed || active.progress >= active.target) continue;
    const tpl = TOWN_BOARD_CONTRACT_BY_ID[active.templateId];
    if (!tpl) continue;

    let matched = false;
    let progressLabel = tpl.title;

    if (event.kind === 'monster_kill') {
      const zoneOk = !tpl.zoneIds || tpl.zoneIds.includes(event.zoneId);
      const monOk = !tpl.monsterTemplateIds || tpl.monsterTemplateIds.includes(event.monsterTemplateId);
      if (zoneOk && monOk) {
        if (tpl.kind === 'slay_monsters' || tpl.kind === 'lair_sweep') {
          matched = true;
        } else if (tpl.kind === 'gather_trophy') {
          const roll = event.rng ? event.rng() : Math.random();
          const dropChance = tpl.trophyDropChance ?? 0.8;
          if (roll <= dropChance) {
            matched = true;
            progressLabel = tpl.trophyName ? `${tpl.title} • ${tpl.trophyName}` : tpl.title;
          }
        }
      }
    } else if (event.kind === 'fish_caught' && tpl.kind === 'gather_fish') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'tree_chopped' && tpl.kind === 'chop_tree') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'ore_mined' && tpl.kind === 'mine_ore') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'herb_gathered' && tpl.kind === 'gather_herb') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'essence_gathered' && tpl.kind === 'gather_essence') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'recipe_cooked' && tpl.kind === 'cook_recipe') {
      matched = true;
    } else if (event.kind === 'item_smithed' && tpl.kind === 'smith_recipe') {
      matched = true;
    } else if (event.kind === 'elixir_brewed' && tpl.kind === 'brew_elixir') {
      matched = true;
    } else if (event.kind === 'rune_crafted' && tpl.kind === 'craft_rune') {
      matched = true;
    }

    if (!matched) continue;

    active.progress = Math.min(active.target, active.progress + 1);
    changed = true;

    const board = TOWN_QUEST_BOARDS[active.boardId];
    if (active.progress >= active.target) {
      toasts.push({
        text: `📜 Contract Complete: "${tpl.title}"! Return to ${board?.name ?? 'Town Quest Board'} to claim reward.`,
        tone: 'success'
      });
    } else {
      toasts.push({
        text: `📜 ${progressLabel} (${active.progress}/${active.target})`,
        tone: 'info'
      });
    }
  }

  return { changed, toasts };
}

export function getTownBoardReadyCount(
  player: Pick<PlayerState, 'townBoard'> | null | undefined,
  boardId: string,
  nowMs = Date.now()
): { turninReady: number; availableDaily: number; activeCount: number; chestReady: boolean } {
  if (!player) return { turninReady: 0, availableDaily: 0, activeCount: 0, chestReady: false };
  const state = ensureTownBoardState(player.townBoard, nowMs);
  const offerings = getTownBoardDailyOfferings(boardId, state.dateKey);
  let turninReady = 0;
  let activeCount = 0;
  let availableDaily = 0;

  for (const tpl of offerings) {
    const key = makeTownBoardContractKey(state.dateKey, boardId, tpl.id);
    if (state.claimedIds.includes(key)) continue;
    const active = state.activeContracts.find((c) => c.id === key);
    if (active) {
      activeCount++;
      if (active.progress >= active.target && !active.claimed) {
        turninReady++;
      }
    } else {
      availableDaily++;
    }
  }
  const chestReady = !state.dailyChestClaimed && state.completedToday >= TOWN_BOARD_DAILY_CHEST_TARGET;
  return { turninReady, availableDaily, activeCount, chestReady };
}
