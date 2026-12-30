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

export interface TownBoardConsumeItem {
  templateId: string;
  quantity: number;
}

export interface TownBoardContractTemplate {
  id: string;
  boardId: string;
  slot: TownBoardContractSlot;
  kind: TownBoardContractKind;
  title: string;
  /** Short contextual parchment notice posted on the town board */
  description: string;
  /** Short area hint shown on the contract card */
  areaHint: string;
  /** Real local NPC who signed and posted this notice */
  requesterName?: string;
  requesterRole?: string;
  /** True for one-time persistent Local Requests; false/omitted for rotating Daily Contracts */
  isLocalRequest?: boolean;
  /** Optional suggested/minimum level badge for scaling Local Requests */
  minLevel?: number;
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
  /** When set, claiming at the specific board consumes these gathered/crafted items from the bag (Delivery order) */
  consumeItems?: TownBoardConsumeItem[];
  /** Base rewards — strictly XP + Gold only (unique gear & unlocks belong to Quests and Zone Diaries) */
  baseGold: number;
  baseXp: number;
  bonusSkill?: keyof PlayerSkills;
  bonusSkillXp?: number;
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
  /** Rotating Daily Contracts pool (3 offered per UTC day) */
  contracts: TownBoardContractTemplate[];
  /** Persistent one-time scaling Local Requests specific to this town/area (tied to Zone Diaries) */
  localRequests?: TownBoardContractTemplate[];
}

export const MAX_ACTIVE_TOWN_BOARD_CONTRACTS = 4;
export const MAX_ACTIVE_LOCAL_BOARD_REQUESTS = 4;
export const TOWN_BOARD_DAILY_CHEST_TARGET = 3;

export const TOWN_BOARD_DAILY_CHEST_REWARD = {
  baseGold: 380,
  baseXp: 480
} as const;

/**
 * Regional Town & Settlement Task Boards across Lutik.
 * Every board pays XP + Gold only (items & unlocks live in Quests / Zone Diaries),
 * requires returning to that specific board to turn in, and offers:
 *   1. Daily Contracts — 3 brisk rotating local slips per day feeding the Daily Chest & streak.
 *   2. Local Requests — one-time scaling work orders signed by real local NPCs (Delivery orders
 *      consume requested supplies; Patrol/Clearing orders let you keep loot) tied to Zone Diaries.
 */
export const TOWN_QUEST_BOARDS: Record<string, TownBoardDef> = {
  board_starfall_harbor: {
    id: 'board_starfall_harbor',
    zoneId: 'tutorial_harbor',
    name: 'Starfall Harbor Task Board',
    townName: 'Starfall Harbor Town',
    subtitle: 'Harbor Notice Board • Learn Paid Town Work, HUD Task Tracking & Specific-Board Turn-Ins',
    levelBand: 'Lv. 1–4',
    minSuggestedLevel: 1,
    maxSuggestedLevel: 4,
    theme: 'driftwood',
    accentColor: '#38bdf8',
    contracts: [],
    localRequests: [
      {
        id: 'sf_req_pinch_crabs',
        boardId: 'board_starfall_harbor',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Shopkeeper Maren',
        requesterRole: 'Harbor Provisioner',
        title: 'Pinch Cove Crab Patrol',
        description: 'Tidepool Crabs keep snapping at our cargo crates near Pinch Cove — clear 2 crabs along the cove shore and return right here for your pay.',
        areaHint: 'Pinch Cove (Starfall Harbor)',
        target: 2,
        zoneIds: ['tutorial_harbor', 'tutorial_island'],
        monsterTemplateIds: ['tutorial_crab', 'tutorial_crab_boss', 'sand_crab', 'tidepool_crab'],
        baseGold: 55,
        baseXp: 70
      },
      {
        id: 'sf_req_galley_perch',
        boardId: 'board_starfall_harbor',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Harbormaster Voss',
        requesterRole: 'Starfall Harbormaster',
        title: 'Ferry Galley Fish Order',
        description: 'The Valenhold packet crew needs hot crossing rations — deliver 2 Grilled Perch right to this harbor board.',
        areaHint: 'Cook Grilled Perch • Turn in here',
        target: 2,
        consumeItems: [{ templateId: 'grilled_perch', quantity: 2 }],
        baseGold: 75,
        baseXp: 65,
        bonusSkill: 'cooking',
        bonusSkillXp: 55
      }
    ]
  },

  board_valenhold: {
    id: 'board_valenhold',
    zoneId: 'valenhold',
    name: 'Valenhold Task Board',
    townName: 'Valenhold Haven',
    subtitle: 'Heartland Capital Board • Daily Work & Local Town Requests (XP & Gold)',
    levelBand: 'Lv. 1–15',
    minSuggestedLevel: 1,
    maxSuggestedLevel: 15,
    theme: 'oak_gold',
    accentColor: '#facc15',
    contracts: [
      {
        id: 'vh_slay_meadow_slimes',
        boardId: 'board_valenhold',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Bram the Quartermaster',
        requesterRole: 'Valenhold Quartermaster',
        title: 'East Gate Slime Patrol',
        description: 'Clear 10 Emerald or Crystal Slimes creeping toward Valenhold’s East Gate in Whispering Meadows or Slime Crack.',
        areaHint: 'Whispering Meadows / Slime Crack',
        target: 10,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 135,
        baseXp: 185
      },
      {
        id: 'vh_lair_mill_cellar',
        boardId: 'board_valenhold',
        slot: 'combat',
        kind: 'lair_sweep',
        requesterName: 'Miller Tobias',
        requesterRole: 'Old Mill Keeper',
        title: 'Old Mill Cellar Sweep',
        description: 'Duck beneath the Old Mill Ruins in Whispering Meadows and clear 6 Cellar Gnawers from Tobias’s grain vault.',
        areaHint: 'Old Mill Cellar (Meadows)',
        target: 6,
        zoneIds: ['lair_mill_cellar'],
        monsterTemplateIds: ['cellar_gnawer'],
        baseGold: 155,
        baseXp: 215
      },
      {
        id: 'vh_trophy_boar_tusks',
        boardId: 'board_valenhold',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Orin the Forgemaster',
        requesterRole: 'Grand Smithy Master',
        title: 'Tuskroot Ivory Bounty',
        description: 'Collect 5 Cracked Boar Tusks dropped by Wild Boars across Whispering Meadows or Sunbrook Crossing for hilt pins.',
        areaHint: 'Whispering Meadows / Sunbrook',
        target: 5,
        zoneIds: ['meadows', 'sunbrook_crossing'],
        monsterTemplateIds: ['wild_boar'],
        trophyName: 'Cracked Boar Tusk',
        trophyDropChance: 0.78,
        baseGold: 165,
        baseXp: 230
      },
      {
        id: 'vh_trophy_slime_pearls',
        boardId: 'board_valenhold',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Sister Elara',
        requesterRole: 'Sanctuary Healer',
        title: 'Alchemist’s Dew Cores',
        description: 'Gather 5 Shimmering Slime Cores from Emerald or Crystal Slimes in Whispering Meadows or Slime Crack for Sanctuary salves.',
        areaHint: 'Whispering Meadows / Slime Crack',
        target: 5,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        trophyName: 'Shimmering Slime Core',
        trophyDropChance: 0.8,
        baseGold: 145,
        baseXp: 195
      },
      {
        id: 'vh_resource_heartland_herbs',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'gather_herb',
        requesterName: 'Herbalist Maren',
        requesterRole: 'Sanctuary Apothecary',
        title: 'Sanctuary Herb Foraging',
        description: 'Forage 5 Sunleaf or Moonpetal herbs around Valenhold, Whispering Meadows, or Mirrorlake (keep your herbs!).',
        areaHint: 'Valenhold / Meadows / Mirrorlake',
        target: 5,
        zoneIds: ['valenhold', 'meadows', 'mirrorlake', 'whisperwood', 'sunbrook_crossing', 'lair_slime_crack', 'lair_mill_cellar'],
        baseGold: 135,
        baseXp: 170,
        bonusSkill: 'herblore',
        bonusSkillXp: 95
      },
      {
        id: 'vh_craft_town_rations',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'cook_recipe',
        requesterName: 'Baker Hilda',
        requesterRole: 'Hilda’s Hearth & Bakery',
        title: 'Guardhouse Hearth Rations',
        description: 'Cook 4 fresh meals at Hilda’s Bakery, the Tavern Kitchen, or any Heartland cooking hearth (keep what you cook!).',
        areaHint: 'Any Town Hearth or Kitchen',
        target: 4,
        baseGold: 150,
        baseXp: 185,
        bonusSkill: 'cooking',
        bonusSkillXp: 105
      }
    ],
    localRequests: [
      {
        id: 'vh_req_east_gate_slimes',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Bram the Quartermaster',
        requesterRole: 'Valenhold Quartermaster',
        title: 'East Gate Road Clearance',
        description: 'Supply carts keep skidding on slime trails outside the East Gate — clear 20 Emerald or Crystal Slimes in Whispering Meadows or Slime Crack.',
        areaHint: 'Whispering Meadows / Slime Crack',
        minLevel: 1,
        target: 20,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 220,
        baseXp: 340
      },
      {
        id: 'vh_req_hilda_wheat',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Baker Hilda',
        requesterRole: 'Hilda’s Hearth & Bakery',
        title: 'Morning Bakery Wheat Order',
        description: 'Valenhold’s morning ovens are running bare — grow & deliver 10 Golden Wheat from any Heartland Farm Plot to the board.',
        areaHint: 'Valenhold Farm Plots • Delivery',
        minLevel: 2,
        target: 10,
        consumeItems: [{ templateId: 'golden_wheat', quantity: 10 }],
        baseGold: 280,
        baseXp: 240,
        bonusSkill: 'farming',
        bonusSkillXp: 210
      },
      {
        id: 'vh_req_orin_bronze',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Orin the Forgemaster',
        requesterRole: 'Grand Smithy Master',
        title: 'Foundry Bronze Ingot Requisition',
        description: 'Town watch spear collars need fresh bronze — smelt & deliver 8 Bronze Bars for Orin’s foundry ledger.',
        areaHint: 'Smelt Bronze Bars • Delivery',
        minLevel: 3,
        target: 8,
        consumeItems: [{ templateId: 'bronze_bar', quantity: 8 }],
        baseGold: 310,
        baseXp: 265,
        bonusSkill: 'smithing',
        bonusSkillXp: 225
      },
      {
        id: 'vh_req_cael_arrows',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Huntmaster Cael',
        requesterRole: 'Ranger Master',
        title: 'Archery Tower Quiver Restock',
        description: 'Recruits shot every practice shaft to splinters — fletch & deliver 30 Bronze Arrows to replenish the Archery Tower racks.',
        areaHint: 'Fletching Bench • Delivery',
        minLevel: 4,
        target: 30,
        consumeItems: [{ templateId: 'bronze_arrow', quantity: 30 }],
        baseGold: 330,
        baseXp: 285,
        bonusSkill: 'fletching',
        bonusSkillXp: 240
      },
      {
        id: 'vh_req_wayfarer_laps',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        kind: 'wayfare_lap',
        requesterName: 'Lyra the Gatekeeper',
        requesterRole: 'Valenhold Gatekeeper',
        title: 'Courier Trail Pace Inspection',
        description: 'We need fresh timing marks on Valenhold’s messenger route — complete 3 full laps of the 3-post Valenhold Trail Circuit.',
        areaHint: 'Valenhold Trail Posts I → II → III',
        minLevel: 2,
        target: 3,
        zoneIds: ['valenhold'],
        baseGold: 260,
        baseXp: 300,
        bonusSkill: 'wayfaring',
        bonusSkillXp: 270
      }
    ]
  },

  board_meadows: {
    id: 'board_meadows',
    zoneId: 'meadows',
    name: 'Meadows Hunter Post',
    townName: 'Whispering Meadows',
    subtitle: 'Heartland Meadows Board • Slime Shallows, Wild Boars, Old Mill Cellar & Herbs (XP & Gold)',
    levelBand: 'Lv. 2–10',
    minSuggestedLevel: 2,
    maxSuggestedLevel: 10,
    theme: 'driftwood',
    accentColor: '#4ade80',
    contracts: [
      {
        id: 'md_lair_slime_crack',
        boardId: 'board_meadows',
        slot: 'combat',
        kind: 'lair_sweep',
        requesterName: 'Miller Tobias',
        requesterRole: 'Old Mill Keeper',
        title: 'Slime Pond Fissure Cleanup',
        description: 'Step into Slime Crack beside Whispering Meadows’ southwest pond and defeat 10 Emerald or Crystal Slimes.',
        areaHint: 'Slime Crack (SW Meadows)',
        target: 10,
        zoneIds: ['lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 185,
        baseXp: 265
      },
      {
        id: 'md_slay_sunbrook_patrol',
        boardId: 'board_meadows',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Scout Mara',
        requesterRole: 'Sunbrook Outrider',
        title: 'Riverbank Boar Watch',
        description: 'Drive off 15 Wild Boars or Emerald Slimes along Whispering Meadows or Sunbrook Crossing’s riverbanks.',
        areaHint: 'Whispering Meadows / Sunbrook',
        target: 15,
        zoneIds: ['meadows', 'sunbrook_crossing'],
        baseGold: 210,
        baseXp: 305
      },
      {
        id: 'md_trophy_crystal_gel',
        boardId: 'board_meadows',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'Luminous Bait Essence',
        description: 'Collect 5 Glowing Slime Globules from slimes in Slime Crack or Whispering Meadows to coat Barnaby’s night lures.',
        areaHint: 'Slime Crack / Meadows',
        target: 5,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        trophyName: 'Glowing Slime Globule',
        trophyDropChance: 0.82,
        baseGold: 175,
        baseXp: 245
      },
      {
        id: 'md_trophy_gnawer_whiskers',
        boardId: 'board_meadows',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Dockhand Finn',
        requesterRole: 'Mirrorlake Boathouse',
        title: 'Fly-Tying Whisker Order',
        description: 'Gather 5 Wiry Gnawer Whiskers from Cellar Gnawers inside Old Mill Cellar for Mirrorlake fly-fishing lures.',
        areaHint: 'Old Mill Cellar (Meadows)',
        target: 5,
        zoneIds: ['lair_mill_cellar'],
        monsterTemplateIds: ['cellar_gnawer'],
        trophyName: 'Wiry Gnawer Whisker',
        trophyDropChance: 0.82,
        baseGold: 190,
        baseXp: 265
      },
      {
        id: 'md_gather_lake_catch',
        boardId: 'board_meadows',
        slot: 'resource',
        kind: 'gather_fish',
        requesterName: 'Miller Tobias',
        requesterRole: 'Old Mill Keeper',
        title: 'Meadow Pond Catch',
        description: 'Catch 6 fresh fish from Whispering Meadows ponds, Mirrorlake Shores, or Sunbrook Crossing (keep your catch!).',
        areaHint: 'Meadows / Mirrorlake / Sunbrook',
        target: 6,
        zoneIds: ['mirrorlake', 'sunbrook_crossing', 'starlight_cove', 'meadows'],
        baseGold: 165,
        baseXp: 215,
        bonusSkill: 'fishing',
        bonusSkillXp: 130
      },
      {
        id: 'md_craft_lakeside_feast',
        boardId: 'board_meadows',
        slot: 'resource',
        kind: 'cook_recipe',
        requesterName: 'Chef Garrick',
        requesterRole: 'Tavern Kitchen Master',
        title: 'Wayfarer Hearth Rations',
        description: 'Cook 4 hot fish or roast dishes at any Heartland cooking hearth or kitchen (keep every dish!).',
        areaHint: 'Any Heartland Hearth',
        target: 4,
        baseGold: 175,
        baseXp: 225,
        bonusSkill: 'cooking',
        bonusSkillXp: 130
      }
    ],
    localRequests: [
      {
        id: 'md_req_slime_cull',
        boardId: 'board_meadows',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Miller Tobias',
        requesterRole: 'Old Mill Keeper',
        title: 'South Mill Slime Tide',
        description: 'Slimes keep flooding the south mill lane — clear 24 Emerald or Crystal Slimes across Whispering Meadows or Slime Crack.',
        areaHint: 'Whispering Meadows / Slime Crack',
        minLevel: 2,
        target: 24,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 245,
        baseXp: 400
      },
      {
        id: 'md_req_boar_stampede',
        boardId: 'board_meadows',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Miller Tobias',
        requesterRole: 'Old Mill Keeper',
        title: 'Wild Boar Stampede Bounty',
        description: 'Wild Boars tore through the wheat fences again — drive off 22 Wild Boars in Whispering Meadows or Sunbrook Crossing.',
        areaHint: 'Whispering Meadows / Sunbrook',
        minLevel: 4,
        target: 22,
        zoneIds: ['meadows', 'sunbrook_crossing'],
        monsterTemplateIds: ['wild_boar'],
        baseGold: 295,
        baseXp: 495
      },
      {
        id: 'md_req_mill_cellar',
        boardId: 'board_meadows',
        slot: 'local',
        isLocalRequest: true,
        kind: 'lair_sweep',
        requesterName: 'Miller Tobias',
        requesterRole: 'Old Mill Keeper',
        title: 'Grain Vault Gnawer Sweep',
        description: 'Gnawers chewed straight through six flour barrels — clear 12 Cellar Gnawers inside the Old Mill Cellar.',
        areaHint: 'Old Mill Cellar (Meadows)',
        minLevel: 5,
        target: 12,
        zoneIds: ['lair_mill_cellar'],
        monsterTemplateIds: ['cellar_gnawer'],
        baseGold: 315,
        baseXp: 510
      },
      {
        id: 'md_req_sunleaf_bundle',
        boardId: 'board_meadows',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Sister Elara',
        requesterRole: 'Sanctuary Healer',
        title: 'Infirmary Sunleaf Delivery',
        description: 'Meadow poultices are running low — forage & deliver 10 Sunleaf Herbs to the Meadows Hunter Post drop-box.',
        areaHint: 'Meadows Herb Patches • Delivery',
        minLevel: 3,
        target: 10,
        consumeItems: [{ templateId: 'sunleaf_herb', quantity: 10 }],
        baseGold: 270,
        baseXp: 295,
        bonusSkill: 'herblore',
        bonusSkillXp: 245
      }
    ]
  },

  board_mirrorlake: {
    id: 'board_mirrorlake',
    zoneId: 'mirrorlake',
    name: 'Mirrorlake Dock Board',
    townName: 'Mirrorlake Shores',
    subtitle: 'Lakeside Pier Board • Fresh Fish Orders, Hearth Cooking & Shoreline Patrols (XP & Gold)',
    levelBand: 'Lv. 2–12',
    minSuggestedLevel: 2,
    maxSuggestedLevel: 12,
    theme: 'driftwood',
    accentColor: '#38bdf8',
    contracts: [
      {
        id: 'ml_daily_fish',
        boardId: 'board_mirrorlake',
        slot: 'resource',
        kind: 'gather_fish',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'Morning Pier Line Check',
        description: 'Reel in 6 fish from Mirrorlake Shores’ shallows or pier eddies (keep every catch!).',
        areaHint: 'Mirrorlake Shores',
        target: 6,
        zoneIds: ['mirrorlake', 'meadows', 'sunbrook_crossing', 'starlight_cove'],
        baseGold: 155,
        baseXp: 205,
        bonusSkill: 'fishing',
        bonusSkillXp: 135
      },
      {
        id: 'ml_daily_cook',
        boardId: 'board_mirrorlake',
        slot: 'trophy',
        kind: 'cook_recipe',
        requesterName: 'Dockhand Finn',
        requesterRole: 'Mirrorlake Boathouse',
        title: 'Boathouse Campfire Supper',
        description: 'Cook 5 hot meals over Mirrorlake’s shore campfire or any kitchen hearth (keep your food!).',
        areaHint: 'Mirrorlake Campfire / Any Hearth',
        target: 5,
        baseGold: 165,
        baseXp: 215,
        bonusSkill: 'cooking',
        bonusSkillXp: 145
      },
      {
        id: 'ml_daily_slime',
        boardId: 'board_mirrorlake',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'East Pond Slime Watch',
        description: 'Keep shoreline slimes away from the fish traps — defeat 10 Emerald or Crystal Slimes in Whispering Meadows or Slime Crack.',
        areaHint: 'Whispering Meadows / Slime Crack',
        target: 10,
        zoneIds: ['meadows', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 160,
        baseXp: 220
      },
      {
        id: 'ml_daily_firewood',
        boardId: 'board_mirrorlake',
        slot: 'resource',
        kind: 'chop_tree',
        requesterName: 'Dockhand Finn',
        requesterRole: 'Mirrorlake Boathouse',
        title: 'Lakeside Hearth Kindling',
        description: 'Chop 5 trees across Mirrorlake Shores or Whisperwood Grove to keep the shore campfire lit (keep your logs!).',
        areaHint: 'Mirrorlake Shores / Whisperwood',
        target: 5,
        zoneIds: ['mirrorlake', 'whisperwood', 'meadows', 'starlight_cove'],
        baseGold: 155,
        baseXp: 205,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 135
      }
    ],
    localRequests: [
      {
        id: 'ml_req_perch_crates',
        boardId: 'board_mirrorlake',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'Valenhold Fishmonger Perch Crate',
        description: 'Valenhold’s market stalls ordered fresh morning lake fish — catch & deliver 12 Raw Perch to the Dock Board.',
        areaHint: 'Mirrorlake Shores • Delivery',
        minLevel: 2,
        target: 12,
        consumeItems: [{ templateId: 'raw_perch', quantity: 12 }],
        baseGold: 260,
        baseXp: 255,
        bonusSkill: 'fishing',
        bonusSkillXp: 240
      },
      {
        id: 'ml_req_trout_crates',
        boardId: 'board_mirrorlake',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Dockhand Finn',
        requesterRole: 'Mirrorlake Boathouse',
        title: 'Smokehouse Silver Trout Order',
        description: 'The boathouse smokehouse racks are empty — catch & deliver 16 Raw Trout from Mirrorlake’s deeper currents.',
        areaHint: 'Mirrorlake Eddies • Delivery',
        minLevel: 6,
        target: 16,
        consumeItems: [{ templateId: 'raw_trout', quantity: 16 }],
        baseGold: 365,
        baseXp: 380,
        bonusSkill: 'fishing',
        bonusSkillXp: 340
      },
      {
        id: 'ml_req_hearth_cook',
        boardId: 'board_mirrorlake',
        slot: 'local',
        isLocalRequest: true,
        kind: 'cook_recipe',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'Shoreline Hearth Mastery',
        description: 'Every seasoned angler knows how to cook their catch — cook 12 dishes at Mirrorlake’s campfire or any town hearth (keep your food!).',
        areaHint: 'Any Hearth or Kitchen • Keep Food',
        minLevel: 3,
        target: 12,
        baseGold: 280,
        baseXp: 310,
        bonusSkill: 'cooking',
        bonusSkillXp: 290
      }
    ]
  },

  board_whisperwood: {
    id: 'board_whisperwood',
    zoneId: 'whisperwood',
    name: 'Whisperwood Ranger Board',
    townName: 'Whisperwood Grove',
    subtitle: 'Forest Camp Board • Timber Clearing, Birch Shipments & Woodcraft Orders (XP & Gold)',
    levelBand: 'Lv. 4–14',
    minSuggestedLevel: 4,
    maxSuggestedLevel: 14,
    theme: 'mossy_cedar',
    accentColor: '#4ade80',
    contracts: [
      {
        id: 'ww_daily_chop',
        boardId: 'board_whisperwood',
        slot: 'resource',
        kind: 'chop_tree',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'North Trail Windfall Clearing',
        description: 'Chop 6 trees across Whisperwood Grove or Sunbrook Crossing to keep logging lanes open (keep all logs!).',
        areaHint: 'Whisperwood Grove / Sunbrook',
        target: 6,
        zoneIds: ['whisperwood', 'sunbrook_crossing', 'meadows', 'briarwood_thicket'],
        baseGold: 175,
        baseXp: 225,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 155
      },
      {
        id: 'ww_daily_fletch',
        boardId: 'board_whisperwood',
        slot: 'trophy',
        kind: 'fletch_recipe',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Frontier Ranger',
        title: 'Camp Bench Woodcraft Drill',
        description: 'Complete 2 Fletching/Woodcraft crafts at Whisperwood’s Fletching Bench or the Archery Tower (keep your gear!).',
        areaHint: 'Whisperwood Fletching Bench',
        target: 2,
        baseGold: 185,
        baseXp: 235,
        bonusSkill: 'fletching',
        bonusSkillXp: 165
      },
      {
        id: 'ww_daily_hollow',
        boardId: 'board_whisperwood',
        slot: 'combat',
        kind: 'lair_sweep',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'Mossy Hollow Pest Sweep',
        description: 'Clear 8 prowlers inside Whisperwood’s Mossy Tree Hollow or Sunbrook Crossing.',
        areaHint: 'Mossy Tree Hollow / Sunbrook',
        target: 8,
        zoneIds: ['lair_whisper_hollow', 'sunbrook_crossing'],
        baseGold: 205,
        baseXp: 290
      },
      {
        id: 'ww_daily_herbs',
        boardId: 'board_whisperwood',
        slot: 'resource',
        kind: 'gather_herb',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'Canopy Herb Foraging Walk',
        description: 'Forage 4 wild herbs from forest or meadow patches along the ranger trails (keep every herb!).',
        areaHint: 'Whisperwood / Meadows Herb Patches',
        target: 4,
        baseGold: 170,
        baseXp: 220,
        bonusSkill: 'herblore',
        bonusSkillXp: 150
      }
    ],
    localRequests: [
      {
        id: 'ww_req_oak_clearing',
        boardId: 'board_whisperwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'chop_tree',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'Deadfall Oak Clearing',
        description: 'Overgrown oaks are encroaching on the logging paths — harvest 20 logs across Whisperwood Grove (keep every log you chop!).',
        areaHint: 'Whisperwood Grove • Keep Logs',
        minLevel: 4,
        target: 20,
        zoneIds: ['whisperwood', 'meadows', 'sunbrook_crossing', 'briarwood_thicket'],
        baseGold: 280,
        baseXp: 320,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 285
      },
      {
        id: 'ww_req_birch_timber',
        boardId: 'board_whisperwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'Watchtower Birch Beam Delivery',
        description: 'Briarwood’s frontier watchtowers need pale seasoned beams — chop & deliver 16 Birch Logs to the Ranger Board.',
        areaHint: 'Whisperwood Birch Stands • Delivery',
        minLevel: 7,
        target: 16,
        consumeItems: [{ templateId: 'birch_log', quantity: 16 }],
        baseGold: 385,
        baseXp: 405,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 360
      },
      {
        id: 'ww_req_fletch_batches',
        boardId: 'board_whisperwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'fletch_recipe',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Frontier Ranger',
        title: 'Ranger Camp Fletching Practice',
        description: 'Keep the camp’s woodcraft sharp — craft 5 batches of arrows, shafts, bows, shields, or grips at any Fletching Bench (keep what you make!).',
        areaHint: 'Any Fletching Bench • Keep Crafts',
        minLevel: 5,
        target: 5,
        baseGold: 310,
        baseXp: 340,
        bonusSkill: 'fletching',
        bonusSkillXp: 320
      }
    ]
  },

  board_ironpeak: {
    id: 'board_ironpeak',
    zoneId: 'ironpeak',
    name: 'Ironpeak Quarry Board',
    townName: 'Ironpeak Quarry',
    subtitle: 'Quarry Ledger Board • Ore Quotas, Ingot Deliveries & Deep Shaft Sweeps (XP & Gold)',
    levelBand: 'Lv. 5–16',
    minSuggestedLevel: 5,
    maxSuggestedLevel: 16,
    theme: 'iron_slate',
    accentColor: '#c084fc',
    contracts: [
      {
        id: 'ip_daily_mine',
        boardId: 'board_ironpeak',
        slot: 'resource',
        kind: 'mine_ore',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Quarry Seam Inspection',
        description: 'Mine 6 ore veins across Ironpeak Quarry, Deep Shafts, or the Collapsed Mine Pocket (keep your ore!).',
        areaHint: 'Ironpeak Quarry / Deep Shafts',
        target: 6,
        zoneIds: ['ironpeak', 'ironpeak_depths', 'lair_prospector_shaft', 'briarwood_thicket'],
        baseGold: 185,
        baseXp: 245,
        bonusSkill: 'mining',
        bonusSkillXp: 165
      },
      {
        id: 'ip_daily_smelt',
        boardId: 'board_ironpeak',
        slot: 'trophy',
        kind: 'smith_recipe',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Smelter Crucible Run',
        description: 'Smelt or forge 4 items at Ironpeak’s Smelter or Orin’s Grand Smithy (keep your ingots & gear!).',
        areaHint: 'Ironpeak Smelter / Orin’s Smithy',
        target: 4,
        baseGold: 195,
        baseXp: 260,
        bonusSkill: 'smithing',
        bonusSkillXp: 175
      },
      {
        id: 'ip_daily_depths',
        boardId: 'board_ironpeak',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Old Prospector Durn',
        requesterRole: 'Veteran Prospector',
        title: 'Deep Shaft Tunnel Patrol',
        description: 'Clear 12 Quarry Bats, Moss Golems, or Deep Crawlers inside Ironpeak Deep Shafts or Collapsed Mine Pocket.',
        areaHint: 'Ironpeak Deep Shafts / Mine Pocket',
        target: 12,
        zoneIds: ['ironpeak_depths', 'lair_prospector_shaft'],
        baseGold: 235,
        baseXp: 345
      },
      {
        id: 'ip_daily_gem_cut',
        boardId: 'board_ironpeak',
        slot: 'resource',
        kind: 'craft_recipe',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Quarry Gem & Jewelry Bench Drill',
        description: 'Cut gems or craft 2 Crafting Bench items using quarry ore & uncut stones (keep everything you craft!).',
        areaHint: 'Any Crafting Bench • Keep Crafts',
        target: 2,
        baseGold: 205,
        baseXp: 270,
        bonusSkill: 'crafting',
        bonusSkillXp: 185
      }
    ],
    localRequests: [
      {
        id: 'ip_req_copper_quota',
        boardId: 'board_ironpeak',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Quarry Copper Ore Shipment',
        description: 'Valenhold’s foundry wagons need fresh raw copper — mine & deliver 16 Copper Ore to the Ironpeak Quarry Board.',
        areaHint: 'Ironpeak Quarry • Delivery',
        minLevel: 5,
        target: 16,
        consumeItems: [{ templateId: 'copper_ore', quantity: 16 }],
        baseGold: 295,
        baseXp: 315,
        bonusSkill: 'mining',
        bonusSkillXp: 280
      },
      {
        id: 'ip_req_iron_ingots',
        boardId: 'board_ironpeak',
        slot: 'local',
        isLocalRequest: true,
        kind: 'deliver_items',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Deep-Shaft Iron Brace Order',
        description: 'Lower mine timbers need heavy iron braces — smelt & deliver 12 Iron Bars to the Quarry Board.',
        areaHint: 'Ironpeak Smelter • Delivery',
        minLevel: 8,
        target: 12,
        consumeItems: [{ templateId: 'iron_bar', quantity: 12 }],
        baseGold: 430,
        baseXp: 460,
        bonusSkill: 'smithing',
        bonusSkillXp: 410
      },
      {
        id: 'ip_req_depths_clear',
        boardId: 'board_ironpeak',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Old Prospector Durn',
        requesterRole: 'Veteran Prospector',
        title: 'Ironpeak Deep Shaft Clearance',
        description: 'Quarry Bats, Moss Golems, and Deep Crawlers drove my crew off the lower rail — defeat 28 foes in Ironpeak Deep Shafts or Collapsed Mine Pocket.',
        areaHint: 'Ironpeak Deep Shafts / Mine Pocket',
        minLevel: 9,
        target: 28,
        zoneIds: ['ironpeak_depths', 'lair_prospector_shaft'],
        baseGold: 460,
        baseXp: 685
      }
    ]
  },

  board_briarwood: {
    id: 'board_briarwood',
    zoneId: 'briarwood_thicket',
    name: 'Briarwood Frontier Board',
    townName: 'Briarwood Thicket',
    subtitle: 'Era 1 Deep Woods Watch • Spiders, Wolves, Trolls, Blightwood & Frontier Orders (XP & Gold)',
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
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Hollow & Pocket Clearance',
        description: 'Clear 8 monsters inside Spider Hollow, Mossy Tree Hollow, or Collapsed Mine Pocket.',
        areaHint: 'Spider Hollow / Mossy Hollow / Mine Pocket',
        target: 8,
        zoneIds: ['lair_spider_hollow', 'lair_whisper_hollow', 'lair_prospector_shaft'],
        baseGold: 245,
        baseXp: 375
      },
      {
        id: 'bw_slay_briar_wolves',
        boardId: 'board_briarwood',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Briarwood Perimeter Watch',
        description: 'Defeat 16 Timber Wolves, Briar Spiders, or Moss Trolls in Briarwood Thicket or Blightwood Glade.',
        areaHint: 'Briarwood Thicket / Blightwood',
        target: 16,
        zoneIds: ['briarwood_thicket', 'blightwood_glade', 'lair_spider_hollow', 'lair_blight_burrow'],
        baseGold: 295,
        baseXp: 465
      },
      {
        id: 'bw_trophy_spider_silk',
        boardId: 'board_briarwood',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Huntmaster Cael',
        requesterRole: 'Ranger Master',
        title: 'Bowstring Silk Harvest',
        description: 'Gather 6 Silver Silk Glands from Briar Spiders or the Broodspinner across Briarwood Thicket or Spider Hollow.',
        areaHint: 'Briarwood / Spider Hollow',
        target: 6,
        zoneIds: ['briarwood_thicket', 'lair_spider_hollow'],
        monsterTemplateIds: ['briar_spider', 'broodspinner'],
        trophyName: 'Silver Silk Gland',
        trophyDropChance: 0.8,
        baseGold: 270,
        baseXp: 410
      },
      {
        id: 'bw_trophy_wolf_fangs',
        boardId: 'board_briarwood',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Alpha Pack Fang Bounty',
        description: 'Collect 6 Razor Wolf Fangs from Timber Wolves stalking Briarwood Thicket or Ironpeak Deep Shafts.',
        areaHint: 'Briarwood Thicket / Deep Shafts',
        target: 6,
        zoneIds: ['briarwood_thicket', 'ironpeak_depths'],
        monsterTemplateIds: ['timber_wolf'],
        trophyName: 'Razor Wolf Fang',
        trophyDropChance: 0.82,
        baseGold: 280,
        baseXp: 425
      },
      {
        id: 'bw_gather_timber',
        boardId: 'board_briarwood',
        slot: 'resource',
        kind: 'chop_tree',
        requesterName: 'Warden Sylvi',
        requesterRole: 'Blightwood Warden',
        title: 'Frontier Watchtower Timber',
        description: 'Chop 6 trees across Whisperwood Grove, Sunbrook Crossing, or Briarwood Thicket (keep all logs!).',
        areaHint: 'Whisperwood / Sunbrook / Briarwood',
        target: 6,
        zoneIds: ['whisperwood', 'sunbrook_crossing', 'briarwood_thicket', 'blightwood_glade', 'meadows'],
        baseGold: 210,
        baseXp: 290,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 165
      },
      {
        id: 'bw_gather_ore_quota',
        boardId: 'board_briarwood',
        slot: 'resource',
        kind: 'mine_ore',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Frontier Iron & Copper Quota',
        description: 'Mine 6 ore veins across Ironpeak Quarry, Briarwood ridges, or Ironpeak Deep Shafts (keep all ore!).',
        areaHint: 'Ironpeak Quarry / Deep Shafts / Briarwood',
        target: 6,
        zoneIds: ['ironpeak', 'ironpeak_depths', 'briarwood_thicket', 'lair_prospector_shaft', 'sunbrook_crossing'],
        baseGold: 220,
        baseXp: 305,
        bonusSkill: 'mining',
        bonusSkillXp: 170
      }
    ],
    localRequests: [
      {
        id: 'bw_req_spider_purge',
        boardId: 'board_briarwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Briarwood Webline Purge',
        description: 'Briar Spiders spun curtains across every east scout trail — defeat 32 Briar Spiders across Briarwood Thicket, Sunbrook, or Spider Hollow.',
        areaHint: 'Briarwood Thicket / Spider Hollow',
        minLevel: 9,
        target: 32,
        zoneIds: ['briarwood_thicket', 'lair_spider_hollow', 'sunbrook_crossing'],
        monsterTemplateIds: ['briar_spider', 'broodspinner'],
        baseGold: 430,
        baseXp: 680
      },
      {
        id: 'bw_req_wolf_packs',
        boardId: 'board_briarwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Timber Wolf Pack Culling',
        description: 'Timber Wolves are stalking courier patrols at dusk — thin out 34 Timber Wolves in Briarwood Thicket.',
        areaHint: 'Briarwood Thicket',
        minLevel: 11,
        target: 34,
        zoneIds: ['briarwood_thicket'],
        monsterTemplateIds: ['timber_wolf'],
        baseGold: 495,
        baseXp: 790
      },
      {
        id: 'bw_req_moss_trolls',
        boardId: 'board_briarwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Warden Sylvi',
        requesterRole: 'Blightwood Warden',
        title: 'Moss Troll Boundary Defense',
        description: 'Heavy Moss Trolls keep smashing the frontier boundary stones — defeat 26 Moss Trolls in Briarwood Thicket or Blightwood Glade.',
        areaHint: 'Briarwood Thicket / Blightwood Glade',
        minLevel: 13,
        target: 26,
        zoneIds: ['briarwood_thicket', 'blightwood_glade'],
        monsterTemplateIds: ['moss_troll'],
        baseGold: 560,
        baseXp: 920
      },
      {
        id: 'bw_req_blight_wardens',
        boardId: 'board_briarwood',
        slot: 'local',
        isLocalRequest: true,
        kind: 'slay_monsters',
        requesterName: 'Warden Sylvi',
        requesterRole: 'Blightwood Warden',
        title: 'Blightwood Canopy Containment',
        description: 'Push back the creeping fungal rot at the edge of the valley — defeat 28 Spore Wardens or Elderwood Sentinels in Blightwood Glade or Blight Burrow.',
        areaHint: 'Blightwood Glade / Blight Burrow',
        minLevel: 15,
        target: 28,
        zoneIds: ['blightwood_glade', 'lair_blight_burrow'],
        monsterTemplateIds: ['spore_warden', 'elderwood_sentinel'],
        baseGold: 640,
        baseXp: 1080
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
        baseXp: 680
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
        baseXp: 740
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
        baseXp: 720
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
        baseXp: 700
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
        bonusSkillXp: 260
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
        bonusSkillXp: 270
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
        baseXp: 880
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
        baseXp: 940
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
        baseXp: 910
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
        baseXp: 930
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
        bonusSkillXp: 340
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
        bonusSkillXp: 350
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
        baseXp: 1280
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
        baseXp: 1420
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
        baseXp: 1340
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
        baseXp: 1360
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
        bonusSkillXp: 460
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
        bonusSkillXp: 450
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
        baseXp: 520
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
        baseXp: 580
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
        baseXp: 540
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
        baseXp: 610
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
        bonusSkillXp: 190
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
        bonusSkillXp: 210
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
        baseXp: 760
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
        baseXp: 840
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
        baseXp: 790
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
        baseXp: 870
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
        bonusSkillXp: 280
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
        bonusSkillXp: 300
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
    for (const req of board.localRequests ?? []) {
      map[req.id] = req;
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
 * Returns the 3 rotating daily contracts pinned to a specific Town Task Board for a UTC date:
 * ALWAYS 1 Combat/Lair + 1 Monster Trophy/Activity + 1 Resource/Crafting Commission for fresh variety!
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

/**
 * Returns the persistent one-time Local Requests posted on a specific Town Task Board.
 */
export function getTownBoardLocalRequests(boardId: string): TownBoardContractTemplate[] {
  return TOWN_QUEST_BOARDS[boardId]?.localRequests ?? [];
}

export function makeTownBoardContractKey(dateKey: string, boardId: string, templateId: string): string {
  return `${dateKey}:${boardId}:${templateId}`;
}

export function makeTownBoardLocalRequestKey(boardId: string, templateId: string): string {
  return `local:${boardId}:${templateId}`;
}

function countPlayerSupply(
  player: Pick<PlayerState, 'inventory' | 'resourcePouches'> | null | undefined,
  templateId: string
): number {
  if (!player) return 0;
  let owned = 0;
  if (Array.isArray(player.inventory)) {
    for (const item of player.inventory) {
      if (item.templateId === templateId) {
        owned += Math.max(1, item.quantity || 1);
      }
    }
  }
  if (player.resourcePouches) {
    for (const pouch of Object.values(player.resourcePouches)) {
      const qty = pouch?.[templateId];
      if (typeof qty === 'number' && qty > 0) {
        owned += Math.floor(qty);
      }
    }
  }
  return owned;
}

export function getTownBoardContractEffectiveProgress(
  player: Pick<PlayerState, 'inventory' | 'resourcePouches'> | null | undefined,
  active: Pick<TownBoardActiveContract, 'progress' | 'target' | 'templateId'>,
  tpl?: TownBoardContractTemplate
): number {
  const resolvedTpl = tpl ?? TOWN_BOARD_CONTRACT_BY_ID[active.templateId];
  if (resolvedTpl?.consumeItems && resolvedTpl.consumeItems.length > 0) {
    const primary = resolvedTpl.consumeItems[0]!;
    return Math.min(primary.quantity, countPlayerSupply(player, primary.templateId));
  }
  return Math.min(active.target, active.progress);
}

export function isTownBoardContractReady(
  player: Pick<PlayerState, 'inventory' | 'resourcePouches'> | null | undefined,
  active: Pick<TownBoardActiveContract, 'progress' | 'target' | 'claimed' | 'templateId'>,
  tpl?: TownBoardContractTemplate
): boolean {
  if (active.claimed) return false;
  const resolvedTpl = tpl ?? TOWN_BOARD_CONTRACT_BY_ID[active.templateId];
  if (resolvedTpl?.consumeItems && resolvedTpl.consumeItems.length > 0) {
    return resolvedTpl.consumeItems.every((req) => countPlayerSupply(player, req.templateId) >= req.quantity);
  }
  return active.progress >= active.target;
}

export function getCompletedLocalRequestCount(
  player: Pick<PlayerState, 'townBoard'> | null | undefined,
  boardId: string
): { completed: number; total: number } {
  const localReqs = getTownBoardLocalRequests(boardId);
  if (localReqs.length === 0) return { completed: 0, total: 0 };
  const done = new Set(player?.townBoard?.completedLocalIds ?? []);
  let completed = 0;
  for (const r of localReqs) {
    if (done.has(r.id)) completed++;
  }
  return { completed, total: localReqs.length };
}

export function ensureTownBoardState(
  existing: PlayerTownBoardState | undefined,
  nowMs = Date.now()
): PlayerTownBoardState {
  const today = getUtcDateKey(nowMs);
  const completedLocalIds = Array.isArray(existing?.completedLocalIds)
    ? Array.from(new Set(existing.completedLocalIds))
    : [];
  if (existing && existing.dateKey === today) {
    return {
      dateKey: today,
      activeContracts: Array.isArray(existing.activeContracts) ? existing.activeContracts : [],
      claimedIds: Array.isArray(existing.claimedIds) ? existing.claimedIds : [],
      completedLocalIds,
      completedToday: typeof existing.completedToday === 'number' ? existing.completedToday : 0,
      dailyChestClaimed: Boolean(existing.dailyChestClaimed),
      streak: typeof existing.streak === 'number' ? existing.streak : 0,
      lastChestDateKey: existing.lastChestDateKey ?? null
    };
  }
  const prevStreak = existing?.streak ?? 0;
  const yesterday = getPreviousUtcDateKey(today);
  const keepStreak = existing?.lastChestDateKey === yesterday || existing?.lastChestDateKey === today;
  // Preserve persistent in-progress Local Requests across UTC day rollovers!
  const preservedLocal = Array.isArray(existing?.activeContracts)
    ? existing.activeContracts.filter((c) => c.isLocalRequest && !c.claimed)
    : [];
  return {
    dateKey: today,
    activeContracts: preservedLocal,
    claimedIds: [],
    completedLocalIds,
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
  | { kind: 'item_fletched'; outputTemplateId?: string }
  | { kind: 'item_crafted'; outputTemplateId?: string }
  | { kind: 'elixir_brewed'; outputTemplateId?: string }
  | { kind: 'rune_crafted'; outputTemplateId?: string }
  | { kind: 'wayfare_lap'; zoneId: string }
  | { kind: 'farm_harvested'; cropTemplateId?: string; zoneId: string }
  | { kind: 'ranch_collected'; produceTemplateId?: string; zoneId: string };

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
    if (!tpl || tpl.kind === 'deliver_items') continue;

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
    } else if (event.kind === 'item_fletched' && tpl.kind === 'fletch_recipe') {
      matched = true;
    } else if (event.kind === 'item_crafted' && tpl.kind === 'craft_recipe') {
      matched = true;
    } else if (event.kind === 'elixir_brewed' && tpl.kind === 'brew_elixir') {
      matched = true;
    } else if (event.kind === 'rune_crafted' && tpl.kind === 'craft_rune') {
      matched = true;
    } else if (event.kind === 'wayfare_lap' && tpl.kind === 'wayfare_lap') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'farm_harvested' && tpl.kind === 'farm_harvest') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    } else if (event.kind === 'ranch_collected' && tpl.kind === 'ranch_collect') {
      if (!tpl.zoneIds || tpl.zoneIds.includes(event.zoneId)) matched = true;
    }

    if (!matched) continue;

    active.progress = Math.min(active.target, active.progress + 1);
    changed = true;

    const board = TOWN_QUEST_BOARDS[active.boardId];
    if (active.progress >= active.target) {
      toasts.push({
        text: `📜 Task Ready: "${tpl.title}"! Return to ${board?.name ?? 'the Task Board'} to turn in for XP & Gold.`,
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
  player: Pick<PlayerState, 'townBoard' | 'inventory'> | null | undefined,
  boardId: string,
  nowMs = Date.now()
): {
  turninReady: number;
  availableDaily: number;
  availableLocal: number;
  activeCount: number;
  chestReady: boolean;
} {
  if (!player) {
    return { turninReady: 0, availableDaily: 0, availableLocal: 0, activeCount: 0, chestReady: false };
  }
  const state = ensureTownBoardState(player.townBoard, nowMs);
  const offerings = getTownBoardDailyOfferings(boardId, state.dateKey);
  const localRequests = getTownBoardLocalRequests(boardId);
  const completedLocal = new Set(state.completedLocalIds ?? []);
  let turninReady = 0;
  let activeCount = 0;
  let availableDaily = 0;
  let availableLocal = 0;

  for (const tpl of offerings) {
    const key = makeTownBoardContractKey(state.dateKey, boardId, tpl.id);
    if (state.claimedIds.includes(key)) continue;
    const active = state.activeContracts.find((c) => c.id === key);
    if (active) {
      activeCount++;
      if (isTownBoardContractReady(player, active, tpl)) {
        turninReady++;
      }
    } else {
      availableDaily++;
    }
  }

  for (const req of localRequests) {
    if (completedLocal.has(req.id)) continue;
    const key = makeTownBoardLocalRequestKey(boardId, req.id);
    const active = state.activeContracts.find((c) => c.id === key || c.templateId === req.id);
    if (active) {
      activeCount++;
      if (isTownBoardContractReady(player, active, req)) {
        turninReady++;
      }
    } else {
      availableLocal++;
    }
  }

  const chestReady = !state.dailyChestClaimed && state.completedToday >= TOWN_BOARD_DAILY_CHEST_TARGET;
  return { turninReady, availableDaily, availableLocal, activeCount, chestReady };
}
