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
  /** Regional zone group tag for Era hub boards covering multiple surrounding zones (e.g. 'valenhold', 'meadows', 'mirrorlake') */
  regionTag?: string;
  /** Human-readable region filter label for Era hub boards (e.g. 'Mirrorlake', 'Ironpeak') */
  regionLabel?: string;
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
    subtitle: 'Era 1 Heartland Hub Board • Daily Work & Regional Requests (Valenhold, Meadows, Lake, Woods, Quarry & Briarwood)',
    levelBand: 'Lv. 1–20',
    minSuggestedLevel: 1,
    maxSuggestedLevel: 20,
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
        description: 'Clear 10 Emerald or Crystal Slimes creeping toward Valenhold’s East Gate in West Meadows, Bronze Quarry, or Slime Crack.',
        areaHint: 'West Meadows / Bronze Quarry / Slime Crack',
        target: 10,
        zoneIds: ['meadows', 'meadows_quarry', 'lair_slime_crack'],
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
        description: 'Duck beneath the Old Mill Ruins in West Meadows and clear 6 Cellar Gnawers from Tobias’s grain vault.',
        areaHint: 'Old Mill Cellar (West Meadows)',
        target: 6,
        zoneIds: ['lair_mill_cellar'],
        monsterTemplateIds: ['cellar_gnawer'],
        baseGold: 155,
        baseXp: 215
      },
      {
        id: 'vh_slay_briar_patrol',
        boardId: 'board_valenhold',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Briarwood Road Patrol',
        description: 'Keep the eastern trade road safe — defeat 12 Briar Spiders, Timber Wolves, or Wild Boars across Briarwood, Sunbrook, or Highland Watch.',
        areaHint: 'Briarwood / Sunbrook / Highland Watch',
        target: 12,
        zoneIds: ['briarwood_thicket', 'briarwood_chapel_grounds', 'sunbrook_crossing', 'highland_watch', 'lair_spider_hollow'],
        monsterTemplateIds: ['briar_spider', 'timber_wolf', 'wild_boar'],
        baseGold: 195,
        baseXp: 270
      },
      {
        id: 'vh_trophy_boar_tusks',
        boardId: 'board_valenhold',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Orin the Forgemaster',
        requesterRole: 'Grand Smithy Master',
        title: 'Tuskroot Ivory Bounty',
        description: 'Collect 5 Cracked Boar Tusks dropped by Wild Boars across West Meadows, Sunbrook Crossing, or Highland Watch for hilt pins.',
        areaHint: 'West Meadows / Sunbrook / Highland Watch',
        target: 5,
        zoneIds: ['meadows', 'sunbrook_crossing', 'highland_watch'],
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
        description: 'Gather 5 Shimmering Slime Cores from Emerald or Crystal Slimes in West Meadows, Bronze Quarry, or Slime Crack for Sanctuary salves.',
        areaHint: 'West Meadows / Bronze Quarry / Slime Crack',
        target: 5,
        zoneIds: ['meadows', 'meadows_quarry', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        trophyName: 'Shimmering Slime Core',
        trophyDropChance: 0.8,
        baseGold: 145,
        baseXp: 195
      },
      {
        id: 'vh_trophy_quarry_smelt',
        boardId: 'board_valenhold',
        slot: 'trophy',
        kind: 'smith_recipe',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Smelter Crucible Run',
        description: 'Smelt or forge 4 bars or items at Orin’s Grand Smithy or Ironpeak’s Smelter (keep everything you smith!).',
        areaHint: 'Orin’s Smithy / Ironpeak Smelter',
        target: 4,
        baseGold: 175,
        baseXp: 225,
        bonusSkill: 'smithing',
        bonusSkillXp: 145
      },
      {
        id: 'vh_resource_heartland_herbs',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'gather_herb',
        requesterName: 'Herbalist Maren',
        requesterRole: 'Sanctuary Apothecary',
        title: 'Sanctuary Herb Foraging',
        description: 'Forage 5 Sunleaf or Moonpetal herbs across Heartland Valleys (keep your herbs!).',
        areaHint: 'Valenhold / Meadows / Mirrorlake / Blightwood',
        target: 5,
        zoneIds: [
          'valenhold',
          'meadows',
          'meadows_quarry',
          'mirrorlake',
          'whisperwood',
          'highland_watch',
          'sunbrook_crossing',
          'briarwood_thicket',
          'briarwood_chapel_grounds',
          'blightwood_outskirts',
          'blightwood_glade',
          'lair_slime_crack',
          'lair_mill_cellar'
        ],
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
      },
      {
        id: 'vh_resource_lake_catch',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'gather_fish',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'Mirrorlake Morning Line Check',
        description: 'Reel in 6 fish from Mirrorlake Harbor’s pier eddies, Sunbrook River, or Valenhold’s pond (keep every catch!).',
        areaHint: 'Mirrorlake Harbor / Sunbrook / Valenhold Pond',
        target: 6,
        zoneIds: ['valenhold', 'mirrorlake', 'meadows', 'sunbrook_crossing', 'blightwood_outskirts', 'blightwood_glade', 'starlight_cove'],
        baseGold: 155,
        baseXp: 205,
        bonusSkill: 'fishing',
        bonusSkillXp: 135
      },
      {
        id: 'vh_resource_woods_timber',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'chop_tree',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'Whisperwood Trail Windfall',
        description: 'Chop 6 trees across Whisperwood Edge, Highland Watch, Sunbrook, or Briarwood to keep logging lanes open (keep all logs!).',
        areaHint: 'Whisperwood / Highland Watch / Sunbrook',
        target: 6,
        zoneIds: ['whisperwood', 'highland_watch', 'sunbrook_crossing', 'meadows', 'briarwood_thicket', 'briarwood_chapel_grounds', 'blightwood_outskirts'],
        baseGold: 170,
        baseXp: 220,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 150
      },
      {
        id: 'vh_resource_ironpeak_ore',
        boardId: 'board_valenhold',
        slot: 'resource',
        kind: 'mine_ore',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Ironpeak Seam Inspection',
        description: 'Mine 6 ore veins across Meadows Bronze Quarry, Highland Watch, Ironpeak Foothills, or Ironpeak Deep Mines (keep all ore!).',
        areaHint: 'Bronze Quarry / Ironpeak Foothills & Mines',
        target: 6,
        zoneIds: ['meadows_quarry', 'highland_watch', 'ironpeak', 'ironpeak_depths', 'lair_prospector_shaft', 'sunbrook_crossing', 'briarwood_thicket'],
        baseGold: 185,
        baseXp: 245,
        bonusSkill: 'mining',
        bonusSkillXp: 165
      }
    ],
    localRequests: [
      // ---- VALENHOLD TOWN (Lv. 1–4) ----
      {
        id: 'vh_req_east_gate_slimes',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'valenhold',
        regionLabel: 'Valenhold',
        kind: 'slay_monsters',
        requesterName: 'Bram the Quartermaster',
        requesterRole: 'Valenhold Quartermaster',
        title: 'East Gate Road Clearance',
        description: 'Supply carts keep skidding on slime trails outside the East Gate — clear 20 Emerald or Crystal Slimes in West Meadows, Bronze Quarry, or Slime Crack.',
        areaHint: 'West Meadows / Bronze Quarry / Slime Crack',
        minLevel: 1,
        target: 20,
        zoneIds: ['meadows', 'meadows_quarry', 'lair_slime_crack'],
        monsterTemplateIds: ['emerald_slime', 'crystal_slime'],
        baseGold: 220,
        baseXp: 340
      },
      {
        id: 'vh_req_hilda_wheat',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'valenhold',
        regionLabel: 'Valenhold',
        kind: 'deliver_items',
        requesterName: 'Baker Hilda',
        requesterRole: 'Hilda’s Hearth & Bakery',
        title: 'Morning Bakery Wheat Order',
        description: 'Valenhold’s morning ovens are running bare — grow & deliver 10 Golden Wheat from any Heartland Farm Plot to Valenhold’s Task Board.',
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
        id: 'vh_req_wayfarer_laps',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'valenhold',
        regionLabel: 'Valenhold',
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
      },
      {
        id: 'vh_req_orin_bronze',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'valenhold',
        regionLabel: 'Valenhold',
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
        regionTag: 'valenhold',
        regionLabel: 'Valenhold',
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
      // ---- WHISPERING MEADOWS (Lv. 2–5) ----
      {
        id: 'md_req_slime_cull',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'meadows',
        regionLabel: 'Meadows',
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
        id: 'md_req_sunleaf_bundle',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'meadows',
        regionLabel: 'Meadows',
        kind: 'deliver_items',
        requesterName: 'Sister Elara',
        requesterRole: 'Sanctuary Healer',
        title: 'Infirmary Sunleaf Delivery',
        description: 'Meadow poultices are running low — forage & deliver 10 Sunleaf Herbs to Valenhold’s Task Board.',
        areaHint: 'Meadows Herb Patches • Delivery',
        minLevel: 3,
        target: 10,
        consumeItems: [{ templateId: 'sunleaf_herb', quantity: 10 }],
        baseGold: 270,
        baseXp: 295,
        bonusSkill: 'herblore',
        bonusSkillXp: 245
      },
      {
        id: 'md_req_boar_stampede',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'meadows',
        regionLabel: 'Meadows',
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
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'meadows',
        regionLabel: 'Meadows',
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
      // ---- MIRRORLAKE SHORES (Lv. 2–6) ----
      {
        id: 'ml_req_perch_crates',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'mirrorlake',
        regionLabel: 'Mirrorlake',
        kind: 'deliver_items',
        requesterName: 'Old Barnaby',
        requesterRole: 'Mirrorlake Angler',
        title: 'Valenhold Fishmonger Perch Crate',
        description: 'Valenhold’s market stalls ordered fresh morning lake fish — catch & deliver 12 Raw Perch from Mirrorlake Shores to Valenhold’s Task Board.',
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
        id: 'ml_req_hearth_cook',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'mirrorlake',
        regionLabel: 'Mirrorlake',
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
      },
      {
        id: 'ml_req_trout_crates',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'mirrorlake',
        regionLabel: 'Mirrorlake',
        kind: 'deliver_items',
        requesterName: 'Dockhand Finn',
        requesterRole: 'Mirrorlake Boathouse',
        title: 'Smokehouse Silver Trout Order',
        description: 'The boathouse smokehouse racks are empty — catch & deliver 16 Raw Trout from Mirrorlake’s deeper currents to Valenhold’s Task Board.',
        areaHint: 'Mirrorlake Eddies • Delivery',
        minLevel: 6,
        target: 16,
        consumeItems: [{ templateId: 'raw_trout', quantity: 16 }],
        baseGold: 365,
        baseXp: 380,
        bonusSkill: 'fishing',
        bonusSkillXp: 340
      },
      // ---- WHISPERWOOD GROVE (Lv. 4–7) ----
      {
        id: 'ww_req_oak_clearing',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'whisperwood',
        regionLabel: 'Whisperwood',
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
        id: 'ww_req_fletch_batches',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'whisperwood',
        regionLabel: 'Whisperwood',
        kind: 'fletch_recipe',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Frontier Ranger',
        title: 'Ranger Camp Fletching Practice',
        description: 'Keep the valley’s woodcraft sharp — craft 5 batches of arrows, shafts, bows, shields, or grips at any Fletching Bench (keep what you make!).',
        areaHint: 'Any Fletching Bench • Keep Crafts',
        minLevel: 5,
        target: 5,
        baseGold: 310,
        baseXp: 340,
        bonusSkill: 'fletching',
        bonusSkillXp: 320
      },
      {
        id: 'ww_req_birch_timber',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'whisperwood',
        regionLabel: 'Whisperwood',
        kind: 'deliver_items',
        requesterName: 'Forester Rowan',
        requesterRole: 'Whisperwood Forester',
        title: 'Watchtower Birch Beam Delivery',
        description: 'Briarwood’s frontier watchtowers need pale seasoned beams — chop & deliver 16 Birch Logs from Whisperwood to Valenhold’s Task Board.',
        areaHint: 'Whisperwood Birch Stands • Delivery',
        minLevel: 7,
        target: 16,
        consumeItems: [{ templateId: 'birch_log', quantity: 16 }],
        baseGold: 385,
        baseXp: 405,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 360
      },
      // ---- IRONPEAK QUARRY (Lv. 5–9) ----
      {
        id: 'ip_req_copper_quota',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironpeak',
        regionLabel: 'Ironpeak',
        kind: 'deliver_items',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Quarry Copper Ore Shipment',
        description: 'Valenhold’s foundry wagons need fresh raw copper — mine & deliver 16 Copper Ore from Ironpeak Quarry to Valenhold’s Task Board.',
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
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironpeak',
        regionLabel: 'Ironpeak',
        kind: 'deliver_items',
        requesterName: 'Master Miner Torin',
        requesterRole: 'Quarry Foreman',
        title: 'Deep-Shaft Iron Brace Order',
        description: 'Lower mine timbers need heavy iron braces — smelt & deliver 12 Iron Bars to Valenhold’s Task Board.',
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
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironpeak',
        regionLabel: 'Ironpeak',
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
      },
      // ---- BRIARWOOD & BLIGHTWOOD FRONTIER (Lv. 9–15) ----
      {
        id: 'bw_req_spider_purge',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'briarwood',
        regionLabel: 'Briarwood',
        kind: 'slay_monsters',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Briarwood Webline Purge',
        description: 'Briar Spiders spun curtains across every east scout trail — defeat 32 Briar Spiders across Briarwood Gate, Briarwood Chapel & Hollow, Sunbrook, or Spider Hollow.',
        areaHint: 'Briarwood / Chapel & Hollow / Spider Hollow',
        minLevel: 9,
        target: 32,
        zoneIds: ['briarwood_thicket', 'briarwood_chapel_grounds', 'lair_spider_hollow', 'sunbrook_crossing'],
        monsterTemplateIds: ['briar_spider', 'broodspinner'],
        baseGold: 430,
        baseXp: 680
      },
      {
        id: 'bw_req_wolf_packs',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'briarwood',
        regionLabel: 'Briarwood',
        kind: 'slay_monsters',
        requesterName: 'Ranger Kaelen',
        requesterRole: 'Briarwood Ranger',
        title: 'Timber Wolf Pack Culling',
        description: 'Timber Wolves are stalking courier patrols at dusk — thin out 34 Timber Wolves across Briarwood, Highland Watch, or Blightwood Outskirts.',
        areaHint: 'Briarwood / Highland Watch / Outskirts',
        minLevel: 11,
        target: 34,
        zoneIds: ['briarwood_thicket', 'briarwood_chapel_grounds', 'blightwood_outskirts', 'highland_watch'],
        monsterTemplateIds: ['timber_wolf'],
        baseGold: 495,
        baseXp: 790
      },
      {
        id: 'bw_req_moss_trolls',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'briarwood',
        regionLabel: 'Briarwood',
        kind: 'slay_monsters',
        requesterName: 'Warden Sylvi',
        requesterRole: 'Blightwood Warden',
        title: 'Moss Troll Boundary Defense',
        description: 'Heavy Moss Trolls keep smashing the frontier boundary stones — defeat 26 Moss Trolls in Briarwood or Blightwood.',
        areaHint: 'Briarwood / Blightwood Outskirts & Heart',
        minLevel: 13,
        target: 26,
        zoneIds: ['briarwood_thicket', 'briarwood_chapel_grounds', 'blightwood_outskirts', 'blightwood_glade'],
        monsterTemplateIds: ['moss_troll'],
        baseGold: 560,
        baseXp: 920
      },
      {
        id: 'bw_req_blight_wardens',
        boardId: 'board_valenhold',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'briarwood',
        regionLabel: 'Briarwood',
        kind: 'slay_monsters',
        requesterName: 'Warden Sylvi',
        requesterRole: 'Blightwood Warden',
        title: 'Blightwood Canopy Containment',
        description: 'Push back the creeping fungal rot at the edge of the valley — defeat 28 Spore Wardens or Elderwood Sentinels in Blightwood Outskirts, Blightwood Heart, or Blight Burrow.',
        areaHint: 'Blightwood Outskirts / Heart / Burrow',
        minLevel: 15,
        target: 28,
        zoneIds: ['blightwood_outskirts', 'blightwood_glade', 'lair_blight_burrow'],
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
    subtitle: 'Era 2 Frontier & Crypts Hub Board • Daily Contracts & Regional Requests (Bastion, Timberlands, Outpost, Barrows, Catacombs & Fortress)',
    levelBand: 'Lv. 20–40',
    minSuggestedLevel: 20,
    maxSuggestedLevel: 40,
    theme: 'mossy_cedar',
    accentColor: '#a3e635',
    contracts: [
      {
        id: 'go_slay_outpost_raiders',
        boardId: 'board_goblin_outpost',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Scout Captain Dren',
        requesterRole: 'Outpost Commander',
        title: 'Stockade Raider Sweep',
        description: 'Clear 12 Goblin Footmen, Bruisers, Shamans, or Raiders around Goblin Outpost or Goblin War-Tunnel.',
        areaHint: 'Goblin Outpost / War-Tunnel (Lv. 21–30)',
        target: 12,
        zoneIds: ['goblin_outpost', 'lair_goblin_war_tunnel'],
        monsterTemplateIds: ['goblin_cutthroat', 'goblin_scout', 'goblin_bruiser', 'goblin_shaman'],
        baseGold: 310,
        baseXp: 520
      },
      {
        id: 'go_slay_timberland_wilds',
        boardId: 'board_goblin_outpost',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Tracker Halen',
        requesterRole: 'Timberlands Ranger',
        title: 'Timberlands Predator Patrol',
        description: 'Drive back 12 Timberland Direwolves, Frontier Grizzlies, or Ironfang Sappers stalking Ironfang Timberlands.',
        areaHint: 'Ironfang Timberlands (Lv. 22–30)',
        target: 12,
        zoneIds: ['ironfang_timberlands', 'lair_ironfang_mine'],
        monsterTemplateIds: ['frontier_direwolf', 'frontier_grizzly', 'ironfang_sapper', 'goblin_bruiser'],
        baseGold: 335,
        baseXp: 560
      },
      {
        id: 'go_slay_catacombs_undead',
        boardId: 'board_goblin_outpost',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Gravewarden Orla',
        requesterRole: 'Bonechill Warden',
        title: 'Catacomb & Barrow Purge',
        description: 'Push back 12 restless Skeletons, Barrow Ghouls, Wraiths, or Bone Archers across Bonechill Barrows or Sunken Catacombs.',
        areaHint: 'Bonechill Barrows / Catacombs (Lv. 31–40)',
        target: 12,
        zoneIds: ['sunken_catacombs', 'bonechill_barrows', 'lair_bone_reliquary'],
        monsterTemplateIds: ['meadow_skeleton', 'crypt_skeleton', 'bone_archer', 'barrow_ghoul', 'crypt_wraith', 'bone_necromancer'],
        baseGold: 365,
        baseXp: 620
      },
      {
        id: 'go_slay_fortress_vanguard',
        boardId: 'board_goblin_outpost',
        slot: 'combat',
        kind: 'slay_monsters',
        requesterName: 'Siege-Breaker Garrik',
        requesterRole: 'Fortress Vanguard',
        title: 'Ironfang Siege Yard Push',
        description: 'Topple 10 Ironfang Siegebreakers, Warhounds, Crypt Legionnaires, or Ossuary Reavers inside Ironfang Fortress.',
        areaHint: 'Ironfang Fortress (Lv. 33–40)',
        target: 10,
        zoneIds: ['ironfang_fortress'],
        monsterTemplateIds: ['ironfang_siegebreaker', 'ironfang_warhound', 'dread_legionnaire', 'ossuary_reaver'],
        baseGold: 395,
        baseXp: 690
      },
      {
        id: 'go_trophy_goblin_insignia',
        boardId: 'board_goblin_outpost',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Marshal Vance',
        requesterRole: 'Frontier Bastion Marshal',
        title: 'Raider War-Tags',
        description: 'Collect 6 Iron Raider Tags from Goblin raiders across Goblin Outpost or Ironfang Timberlands.',
        areaHint: 'Goblin Outpost / Timberlands',
        target: 6,
        zoneIds: ['goblin_outpost', 'ironfang_timberlands', 'lair_goblin_war_tunnel'],
        monsterTemplateIds: ['goblin_cutthroat', 'goblin_scout', 'goblin_bruiser', 'ironfang_sapper', 'goblin_shaman'],
        trophyName: 'Iron Raider Tag',
        trophyDropChance: 0.82,
        baseGold: 325,
        baseXp: 540
      },
      {
        id: 'go_trophy_hex_fetishes',
        boardId: 'board_goblin_outpost',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Sister Lydia',
        requesterRole: 'Bastion Priestess',
        title: 'Hex-Shaman Fetishes',
        description: 'Reclaim 5 Cursed Hex Fetishes from Ironfang Hex-Shamans or Sappers across Timberlands & War-Tunnel.',
        areaHint: 'Ironfang Timberlands / War-Tunnel',
        target: 5,
        zoneIds: ['ironfang_timberlands', 'goblin_outpost', 'lair_goblin_war_tunnel'],
        monsterTemplateIds: ['goblin_shaman', 'ironfang_sapper'],
        trophyName: 'Cursed Hex Fetish',
        trophyDropChance: 0.84,
        baseGold: 350,
        baseXp: 585
      },
      {
        id: 'go_trophy_crypt_runestones',
        boardId: 'board_goblin_outpost',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Archivist Mira',
        requesterRole: 'Frontier Archivist',
        title: 'Sunken Crypt Bone Charms',
        description: 'Gather 6 Fractured Bone Charms from undead across Bonechill Barrows or Sunken Catacombs.',
        areaHint: 'Bonechill Barrows / Catacombs',
        target: 6,
        zoneIds: ['sunken_catacombs', 'bonechill_barrows', 'lair_bone_reliquary'],
        monsterTemplateIds: ['meadow_skeleton', 'crypt_skeleton', 'bone_archer', 'barrow_ghoul', 'crypt_wraith', 'bone_necromancer'],
        trophyName: 'Fractured Bone Charm',
        trophyDropChance: 0.8,
        baseGold: 370,
        baseXp: 625
      },
      {
        id: 'go_trophy_fortress_seals',
        boardId: 'board_goblin_outpost',
        slot: 'trophy',
        kind: 'gather_trophy',
        requesterName: 'Siege-Breaker Garrik',
        requesterRole: 'Fortress Vanguard',
        title: 'Ironfang Siege Plates',
        description: 'Claim 5 Riveted Siege Plates from Ironfang Fortress elites to weaken Warlord Krag’s armory.',
        areaHint: 'Ironfang Fortress',
        target: 5,
        zoneIds: ['ironfang_fortress'],
        monsterTemplateIds: ['ironfang_siegebreaker', 'ironfang_warhound', 'dread_legionnaire', 'ossuary_reaver'],
        trophyName: 'Riveted Siege Plate',
        trophyDropChance: 0.82,
        baseGold: 410,
        baseXp: 710
      },
      {
        id: 'go_resource_outpost_timber',
        boardId: 'board_goblin_outpost',
        slot: 'resource',
        kind: 'chop_tree',
        requesterName: 'Tracker Halen',
        requesterRole: 'Timberlands Ranger',
        title: 'Stockade Palisade Timber',
        description: 'Chop 5 Birch, Willow, or Elderwood trees around Goblin Outpost, Frontier Bastion, or Ironfang Timberlands.',
        areaHint: 'Timberlands / Goblin Outpost',
        target: 5,
        zoneIds: ['goblin_outpost', 'frontier_outpost', 'ironfang_timberlands', 'bonechill_barrows', 'whisperwood', 'blightwood_glade'],
        baseGold: 305,
        baseXp: 500,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 210
      },
      {
        id: 'go_resource_frontier_mithril',
        boardId: 'board_goblin_outpost',
        slot: 'resource',
        kind: 'mine_ore',
        requesterName: 'Forgemaster Kora',
        requesterRole: 'Field Foundry Master',
        title: 'Frontier Ore Requisition',
        description: 'Mine 5 Iron or Mithril seams across Ironfang Timberlands, Bonechill Barrows, Fortress, or Collapsed Drift.',
        areaHint: 'Timberlands / Barrows / Fortress',
        target: 5,
        zoneIds: ['ironfang_timberlands', 'bonechill_barrows', 'ironfang_fortress', 'sunken_catacombs', 'lair_ironfang_mine', 'lair_goblin_war_tunnel'],
        baseGold: 340,
        baseXp: 550,
        bonusSkill: 'mining',
        bonusSkillXp: 235
      },
      {
        id: 'go_resource_timberland_fish',
        boardId: 'board_goblin_outpost',
        slot: 'resource',
        kind: 'gather_fish',
        requesterName: 'Quartermaster Bren',
        requesterRole: 'Iron Mug Mess Hall',
        title: 'Rapid River Mess Catch',
        description: 'Catch 6 fresh fish from the Ironfang Timberlands river eddies for Frontier Bastion’s mess kitchen.',
        areaHint: 'Ironfang Timberlands River',
        target: 6,
        zoneIds: ['ironfang_timberlands', 'mirrorlake'],
        baseGold: 320,
        baseXp: 525,
        bonusSkill: 'fishing',
        bonusSkillXp: 220
      },
      {
        id: 'go_resource_catacomb_essence',
        boardId: 'board_goblin_outpost',
        slot: 'resource',
        kind: 'gather_essence',
        requesterName: 'Archivist Mira',
        requesterRole: 'Frontier Archivist',
        title: 'Crypt Monolith Essence',
        description: 'Chip 4 Rune Essence from the Catacomb, Barrow, or Bone Reliquary monoliths.',
        areaHint: 'Barrows / Catacombs / Reliquary',
        target: 4,
        zoneIds: ['sunken_catacombs', 'bonechill_barrows', 'lair_bone_reliquary', 'ruins', 'ashen_citadel', 'ironpeak'],
        baseGold: 325,
        baseXp: 520,
        bonusSkill: 'runecrafting',
        bonusSkillXp: 220
      }
    ],
    localRequests: [
      // ---- FRONTIER BASTION & GOBLIN OUTPOST (Lv. 21–26) ----
      {
        id: 'e2_req_palisade_cull',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'goblin_outpost',
        regionLabel: 'Goblin Outpost',
        kind: 'slay_monsters',
        requesterName: 'Scout Captain Dren',
        requesterRole: 'Outpost Commander',
        title: 'Palisade Line Clearance',
        description: 'Raider patrols keep probing the north Briarwood gate — clear 20 Goblin Footmen, Bruisers, or Raiders around Goblin Outpost.',
        areaHint: 'Goblin Outpost (Lv. 21–28)',
        minLevel: 21,
        target: 20,
        zoneIds: ['goblin_outpost'],
        monsterTemplateIds: ['goblin_cutthroat', 'goblin_bruiser', 'goblin_scout', 'goblin_shaman'],
        baseGold: 480,
        baseXp: 1150
      },
      {
        id: 'e2_req_war_tunnel_sweep',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'goblin_outpost',
        regionLabel: 'Goblin Outpost',
        kind: 'lair_sweep',
        requesterName: 'Scout Captain Dren',
        requesterRole: 'Outpost Commander',
        title: 'War-Tunnel Sapper Sweep',
        description: 'Slip into the Goblin War-Tunnel beneath the southeast stockade and clear 12 Ironfang Bruisers, Sappers, or Hex-Shamans.',
        areaHint: 'Goblin War-Tunnel Lair (Lv. 24–28)',
        minLevel: 24,
        target: 12,
        zoneIds: ['lair_goblin_war_tunnel'],
        monsterTemplateIds: ['goblin_bruiser', 'ironfang_sapper', 'goblin_shaman'],
        baseGold: 560,
        baseXp: 1380
      },
      {
        id: 'e2_req_kora_iron_bars',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'frontier_outpost',
        regionLabel: 'Frontier Bastion',
        kind: 'deliver_items',
        requesterName: 'Forgemaster Kora',
        requesterRole: 'Field Foundry Master',
        title: 'Field Foundry Iron Shipment',
        description: 'Our spear-tips and shield rims are worn thin — smelt & deliver 10 Iron Bars for Kora’s Field Foundry.',
        areaHint: 'Smelt Iron Bars • Delivery',
        minLevel: 22,
        target: 10,
        consumeItems: [{ templateId: 'iron_bar', quantity: 10 }],
        baseGold: 540,
        baseXp: 1100,
        bonusSkill: 'smithing',
        bonusSkillXp: 420
      },
      {
        id: 'e2_req_bren_rations',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'frontier_outpost',
        regionLabel: 'Frontier Bastion',
        kind: 'cook_recipe',
        requesterName: 'Quartermaster Bren',
        requesterRole: 'Iron Mug Mess Hall',
        title: 'Iron Mug Garrison Supper',
        description: 'Keep the Bastion watch well-fed — cook 12 dishes at the Iron Mug Mess Kitchen or Bastion hearth (keep all your food!).',
        areaHint: 'Frontier Bastion Kitchen • Keep Food',
        minLevel: 22,
        target: 12,
        baseGold: 490,
        baseXp: 1050,
        bonusSkill: 'cooking',
        bonusSkillXp: 400
      },
      // ---- IRONFANG TIMBERLANDS (Lv. 23–30) ----
      {
        id: 'e2_req_direwolf_pack',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironfang_timberlands',
        regionLabel: 'Timberlands',
        kind: 'slay_monsters',
        requesterName: 'Tracker Halen',
        requesterRole: 'Timberlands Ranger',
        title: 'Direwolf & Grizzly Cull',
        description: 'Logging wagons can’t cross the south clearing — drive back 18 Timberland Direwolves or Frontier Grizzlies.',
        areaHint: 'Ironfang Timberlands (Lv. 24–27)',
        minLevel: 24,
        target: 18,
        zoneIds: ['ironfang_timberlands'],
        monsterTemplateIds: ['frontier_direwolf', 'frontier_grizzly'],
        baseGold: 560,
        baseXp: 1420
      },
      {
        id: 'e2_req_willow_timber',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironfang_timberlands',
        regionLabel: 'Timberlands',
        kind: 'deliver_items',
        requesterName: 'Tracker Halen',
        requesterRole: 'Timberlands Ranger',
        title: 'Bridge Repair Willow Beams',
        description: 'Sappers scorched the east river bridge — chop & deliver 12 Willow Logs to reinforce Frontier crossings.',
        areaHint: 'Timberlands Willows • Delivery',
        minLevel: 25,
        target: 12,
        consumeItems: [{ templateId: 'willow_log', quantity: 12 }],
        baseGold: 610,
        baseXp: 1350,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 460
      },
      {
        id: 'e2_req_ironfang_drift_sweep',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironfang_timberlands',
        regionLabel: 'Timberlands',
        kind: 'lair_sweep',
        requesterName: 'Tracker Halen',
        requesterRole: 'Timberlands Ranger',
        title: 'Collapsed Drift Clearing',
        description: 'Clean out 12 Sappers, Siegebreakers, or Deep-Drift Broodlings inside the Collapsed Ironfang Drift.',
        areaHint: 'Collapsed Ironfang Drift Lair (Lv. 27–32)',
        minLevel: 27,
        target: 12,
        zoneIds: ['lair_ironfang_mine'],
        monsterTemplateIds: ['ironfang_sapper', 'ironfang_siegebreaker', 'mine_crawler_hulk'],
        baseGold: 640,
        baseXp: 1650
      },
      // ---- BONECHILL BARROWS & SUNKEN CATACOMBS (Lv. 31–38) ----
      {
        id: 'e2_req_barrow_watch',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'bonechill_barrows',
        regionLabel: 'Barrows',
        kind: 'slay_monsters',
        requesterName: 'Gravewarden Orla',
        requesterRole: 'Bonechill Warden',
        title: 'Bonechill Cairn Vigil',
        description: 'Keep the northern cairn road open by defeating 20 Barrow Ghouls, Bonechill Wraiths, or Gargoyles.',
        areaHint: 'Bonechill Barrows (Lv. 31–37)',
        minLevel: 31,
        target: 20,
        zoneIds: ['bonechill_barrows'],
        monsterTemplateIds: ['barrow_ghoul', 'crypt_wraith', 'bone_necromancer', 'catacomb_gargoyle'],
        baseGold: 720,
        baseXp: 1950
      },
      {
        id: 'e2_req_emberroot_poultice',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'bonechill_barrows',
        regionLabel: 'Barrows',
        kind: 'deliver_items',
        requesterName: 'Sister Lydia',
        requesterRole: 'Bastion Priestess',
        title: 'Ward-Fire Emberroot Bundle',
        description: 'Frostbite from Bonechill Wraiths requires warm salves — forage & deliver 10 Emberroot sprigs.',
        areaHint: 'Barrows / Catacombs Herbs • Delivery',
        minLevel: 31,
        target: 10,
        consumeItems: [{ templateId: 'emberroot', quantity: 10 }],
        baseGold: 690,
        baseXp: 1620,
        bonusSkill: 'herblore',
        bonusSkillXp: 520
      },
      {
        id: 'e2_req_catacomb_crusade',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'sunken_catacombs',
        regionLabel: 'Catacombs',
        kind: 'slay_monsters',
        requesterName: 'Archivist Mira',
        requesterRole: 'Frontier Archivist',
        title: 'Hall of Bones Reclamation',
        description: 'Clear 22 Skeletons, Bone Archers, Wraiths, or Crypt Necromancers inside Sunken Catacombs.',
        areaHint: 'Sunken Catacombs (Lv. 32–38)',
        minLevel: 32,
        target: 22,
        zoneIds: ['sunken_catacombs'],
        monsterTemplateIds: ['meadow_skeleton', 'crypt_skeleton', 'bone_archer', 'crypt_wraith', 'bone_necromancer'],
        baseGold: 760,
        baseXp: 2150
      },
      {
        id: 'e2_req_reliquary_sweep',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'sunken_catacombs',
        regionLabel: 'Catacombs',
        kind: 'lair_sweep',
        requesterName: 'Gravewarden Orla',
        requesterRole: 'Bonechill Warden',
        title: 'Sealed Reliquary Containment',
        description: 'Enter the Sealed Bone Reliquary north of Sunken Catacombs and banish 12 Wraiths, Necromancers, or Ossuary Reavers.',
        areaHint: 'Sealed Bone Reliquary Lair (Lv. 35–40)',
        minLevel: 35,
        target: 12,
        zoneIds: ['lair_bone_reliquary'],
        monsterTemplateIds: ['crypt_wraith', 'bone_necromancer', 'ossuary_reaver'],
        baseGold: 840,
        baseXp: 2450
      },
      // ---- IRONFANG FORTRESS (Lv. 33–40) ----
      {
        id: 'e2_req_kora_mithril_bars',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironfang_fortress',
        regionLabel: 'Fortress',
        kind: 'deliver_items',
        requesterName: 'Forgemaster Kora',
        requesterRole: 'Field Foundry Master',
        title: 'Fortress Mithril Plate Order',
        description: 'Our vanguard needs Mithril reinforcements for the Fortress assault — smelt & deliver 8 Mithril Bars.',
        areaHint: 'Smelt Mithril Bars • Delivery',
        minLevel: 33,
        target: 8,
        consumeItems: [{ templateId: 'mithril_bar', quantity: 8 }],
        baseGold: 860,
        baseXp: 2100,
        bonusSkill: 'smithing',
        bonusSkillXp: 640
      },
      {
        id: 'e2_req_fortress_siege_cull',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironfang_fortress',
        regionLabel: 'Fortress',
        kind: 'slay_monsters',
        requesterName: 'Siege-Breaker Garrik',
        requesterRole: 'Fortress Vanguard',
        title: 'Siege Yard Vanguard Cull',
        description: 'Break the inner garrison of Ironfang Fortress — defeat 20 Siegebreakers, Warhounds, Legionnaires, or Reavers.',
        areaHint: 'Ironfang Fortress (Lv. 33–40)',
        minLevel: 34,
        target: 20,
        zoneIds: ['ironfang_fortress'],
        monsterTemplateIds: ['ironfang_siegebreaker', 'ironfang_warhound', 'dread_legionnaire', 'ossuary_reaver'],
        baseGold: 910,
        baseXp: 2680
      },
      {
        id: 'e2_req_marshal_reaver_hunt',
        boardId: 'board_goblin_outpost',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ironfang_fortress',
        regionLabel: 'Fortress',
        kind: 'slay_monsters',
        requesterName: 'Marshal Vance',
        requesterRole: 'Frontier Bastion Marshal',
        title: 'Apex Ossuary Executioners',
        description: 'Ossuary Reavers guard Warlord Krag’s inner courtyard and the Bone Reliquary — slay 10 Ossuary Reavers.',
        areaHint: 'Ironfang Fortress / Bone Reliquary (Lv. 39)',
        minLevel: 37,
        target: 10,
        zoneIds: ['ironfang_fortress', 'lair_bone_reliquary'],
        monsterTemplateIds: ['ossuary_reaver'],
        baseGold: 980,
        baseXp: 2950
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
        description: 'Mine 4 Mithril or Starlight ore seams across Ashen Borderlands.',
        areaHint: 'Ashen Ruins / Blackslag Rim / Citadel',
        target: 4,
        zoneIds: ['ruins', 'cinder_flats', 'slag_quarry', 'crucible_approaches', 'ashen_citadel', 'lair_ember_foundry_vault', 'lair_crucible_sanctum'],
        baseGold: 470,
        baseXp: 770,
        bonusSkill: 'mining',
        bonusSkillXp: 300
      },
      {
        id: 'rn_slay_cinderstep_siege',
        boardId: 'board_ruins',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Cinderstep Trench Sweep',
        description: 'Clear 12 Orc Siege Berserkers, Ashen Pyromancers, or Cinderstep Bombardiers in Cinderstep Siegefield.',
        areaHint: 'Cinderstep Siegefield (Lv. 43–51)',
        target: 12,
        zoneIds: ['cinder_flats', 'lair_ember_foundry_vault'],
        monsterTemplateIds: ['ashen_berserker', 'siege_pyromancer', 'ember_sapper'],
        baseGold: 525,
        baseXp: 890
      },
      {
        id: 'rn_slay_blackslag_quarry',
        boardId: 'board_ruins',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Blackslag Rim Pacification',
        description: 'Defeat 12 Blackslag Stalkers, Ashwing Cinderdrakes, Sentinels, or Revenants along Blackslag Caldera Rim.',
        areaHint: 'Blackslag Caldera Rim (Lv. 48–56)',
        target: 12,
        zoneIds: ['slag_quarry', 'lair_ash_catacomb'],
        monsterTemplateIds: ['slag_stalker', 'cinder_drake', 'obsidian_sentinel', 'ash_revenant'],
        baseGold: 560,
        baseXp: 950
      },
      {
        id: 'rn_slay_crucible_bridge',
        boardId: 'board_ruins',
        slot: 'combat',
        kind: 'slay_monsters',
        title: 'Obsidian Causeway Hold',
        description: 'Defeat 10 Crucible War-Knights, Spellweavers, or Magma Colossi on Ash Crucible Causeway.',
        areaHint: 'Ash Crucible Causeway (Lv. 53–60)',
        target: 10,
        zoneIds: ['crucible_approaches', 'lair_crucible_sanctum'],
        monsterTemplateIds: ['crucible_vanguard', 'ash_spellweaver', 'magma_colossus'],
        baseGold: 590,
        baseXp: 1020
      },
      {
        id: 'rn_trophy_cinder_scales',
        boardId: 'board_ruins',
        slot: 'trophy',
        kind: 'gather_trophy',
        title: 'Cinderdrake Flame Scales',
        description: 'Collect 5 Scorched Drake Scales from Ashwing Cinderdrakes or Blackslag Sentinels.',
        areaHint: 'Blackslag Caldera Rim',
        target: 5,
        zoneIds: ['slag_quarry', 'crucible_approaches'],
        monsterTemplateIds: ['cinder_drake', 'obsidian_sentinel'],
        trophyName: 'Scorched Drake Scale',
        trophyDropChance: 0.82,
        baseGold: 550,
        baseXp: 930
      },
      {
        id: 'rn_resource_elderwood_timber',
        boardId: 'board_ruins',
        slot: 'resource',
        kind: 'chop_tree',
        title: 'Vanguard Siege Timber',
        description: 'Chop 5 Willow or Elderwood trees around Vanguard Base or Cinderstep Siegefield.',
        areaHint: 'Vanguard Base / Cinderstep Siegefield',
        target: 5,
        zoneIds: ['vanguard_base', 'cinder_flats'],
        baseGold: 495,
        baseXp: 820,
        bonusSkill: 'woodcutting',
        bonusSkillXp: 340
      },
      {
        id: 'rn_resource_crucible_essence',
        boardId: 'board_ruins',
        slot: 'resource',
        kind: 'gather_essence',
        title: 'Crucible Leyline Siphoning',
        description: 'Gather 5 Rune Essence charges across Ashen Ruins, Blackslag Rim, Causeway, or Ashen Citadel.',
        areaHint: 'Ashen Borderlands Monoliths',
        target: 5,
        zoneIds: ['ruins', 'slag_quarry', 'crucible_approaches', 'ashen_citadel', 'lair_ash_catacomb'],
        baseGold: 510,
        baseXp: 850,
        bonusSkill: 'runecrafting',
        bonusSkillXp: 360
      }
    ],
    localRequests: [
      {
        id: 'e3_req_ruins_skirmishers',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ruins',
        regionLabel: 'Ashen Ruins',
        kind: 'slay_monsters',
        requesterName: 'Vanguard Marshal Kaelen',
        requesterRole: 'Warfront Commander',
        title: 'Crossroads Skirmisher Sweep',
        description: 'Clear 14 Ashen Skirmishers, Cinderstep Warhounds, or Orc Marauders crowding Ashen Ruins.',
        areaHint: 'Ashen Ruins (Lv. 41–50)',
        minLevel: 40,
        target: 14,
        zoneIds: ['ruins', 'cinder_flats'],
        monsterTemplateIds: ['ashen_scout', 'cinder_hound', 'orc_marauder'],
        baseGold: 920,
        baseXp: 3400
      },
      {
        id: 'e3_req_valen_supply_bars',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'vanguard_base',
        regionLabel: 'Vanguard Base',
        kind: 'deliver_items',
        requesterName: 'Forgemaster Torvald',
        requesterRole: 'Ash-Foundry Master',
        title: 'Ash-Foundry Mithril Ingots',
        description: 'Deliver 8 smelted Mithril Bars to reinforce Vanguard Base’s siege shields.',
        areaHint: 'Smelt Mithril Bars • Delivery',
        minLevel: 41,
        target: 8,
        consumeItems: [{ templateId: 'mithril_bar', quantity: 8 }],
        baseGold: 980,
        baseXp: 3200,
        bonusSkill: 'smithing',
        bonusSkillXp: 820
      },
      {
        id: 'e3_req_sera_emberroot_salves',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'vanguard_base',
        regionLabel: 'Vanguard Base',
        kind: 'deliver_items',
        requesterName: 'Quartermaster Sera',
        requesterRole: 'Vanguard Provisioner',
        title: 'Apothecary Emberroot Bundles',
        description: 'Deliver 10 Emberroot sprigs for burn salves inside Vanguard Apothecary & Mess.',
        areaHint: 'Forage Emberroot • Delivery',
        minLevel: 42,
        target: 10,
        consumeItems: [{ templateId: 'emberroot', quantity: 10 }],
        baseGold: 960,
        baseXp: 3150,
        bonusSkill: 'herblore',
        bonusSkillXp: 820
      },
      {
        id: 'e3_req_cinder_berserkers',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'cinder_flats',
        regionLabel: 'Siegefield',
        kind: 'slay_monsters',
        requesterName: 'Siege Engineer Brenna',
        requesterRole: 'Trench Engineer',
        title: 'Trench Berserker Break',
        description: 'Break 16 Orc Siege Berserkers or Ashen Pyromancers across Cinderstep Siegefield.',
        areaHint: 'Cinderstep Siegefield (Lv. 43–51)',
        minLevel: 43,
        target: 16,
        zoneIds: ['cinder_flats'],
        monsterTemplateIds: ['ashen_berserker', 'siege_pyromancer'],
        baseGold: 1080,
        baseXp: 3950
      },
      {
        id: 'e3_req_cinder_bombardiers',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'cinder_flats',
        regionLabel: 'Siegefield',
        kind: 'slay_monsters',
        requesterName: 'Siege Engineer Brenna',
        requesterRole: 'Trench Engineer',
        title: 'Blast Keg Counter-Battery',
        description: 'Eliminate 14 Cinderstep Bombardiers or Ember Imps shelling the northern line.',
        areaHint: 'Cinderstep Siegefield / Ruins',
        minLevel: 45,
        target: 14,
        zoneIds: ['cinder_flats', 'ruins'],
        monsterTemplateIds: ['ember_sapper', 'ember_imp'],
        baseGold: 1120,
        baseXp: 4200
      },
      {
        id: 'e3_req_lair_foundry_vault',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'cinder_flats',
        regionLabel: 'Foundry Vault',
        kind: 'lair_sweep',
        requesterName: 'Raid Marshal Valen',
        requesterRole: 'Vanguard Base Marshal',
        title: 'Ember Foundry Vault Raid',
        description: 'Descend into the Ember Foundry Vault lair and defeat 12 underground raiders or the Molten Foundry Juggernaut.',
        areaHint: 'Ember Foundry Vault Lair (Lv. 45–51)',
        minLevel: 46,
        target: 12,
        zoneIds: ['lair_ember_foundry_vault'],
        monsterTemplateIds: ['ashen_berserker', 'siege_pyromancer', 'ember_sapper', 'foundry_juggernaut'],
        baseGold: 1220,
        baseXp: 4600
      },
      {
        id: 'e3_req_kor_starlight_ore',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'slag_quarry',
        regionLabel: 'Blackslag Rim',
        kind: 'mine_ore',
        requesterName: 'Prospector Kor',
        requesterRole: 'Caldera Prospector',
        title: 'Caldera Rim Ore Survey',
        description: 'Mine 10 ore seams along Blackslag Caldera Rim or Ash Crucible Causeway.',
        areaHint: 'Blackslag Caldera Rim • Mining',
        minLevel: 48,
        target: 10,
        zoneIds: ['slag_quarry', 'crucible_approaches', 'lair_crucible_sanctum'],
        baseGold: 1160,
        baseXp: 4100,
        bonusSkill: 'mining',
        bonusSkillXp: 950
      },
      {
        id: 'e3_req_blackslag_drakes',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'slag_quarry',
        regionLabel: 'Blackslag Rim',
        kind: 'slay_monsters',
        requesterName: 'Prospector Kor',
        requesterRole: 'Caldera Prospector',
        title: 'Caldera Terrace Cull',
        description: 'Defeat 16 Blackslag Stalkers, Ashwing Cinderdrakes, or Blackslag Sentinels.',
        areaHint: 'Blackslag Caldera Rim (Lv. 48–56)',
        minLevel: 49,
        target: 16,
        zoneIds: ['slag_quarry'],
        monsterTemplateIds: ['slag_stalker', 'cinder_drake', 'obsidian_sentinel'],
        baseGold: 1260,
        baseXp: 4850
      },
      {
        id: 'e3_req_lair_ash_catacomb',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'slag_quarry',
        regionLabel: 'Ossuary Lair',
        kind: 'lair_sweep',
        requesterName: 'Scholar Thaddeus',
        requesterRole: 'Starloom Archivist',
        title: 'Cinderbound Ossuary Purge',
        description: 'Enter the Cinderbound Ossuary east of Blackslag Rim and banish 12 Sentinels, Revenants, or the Necrolord.',
        areaHint: 'Cinderbound Ossuary Lair (Lv. 50–56)',
        minLevel: 51,
        target: 12,
        zoneIds: ['lair_ash_catacomb'],
        monsterTemplateIds: ['obsidian_sentinel', 'ash_revenant', 'ember_necrolord'],
        baseGold: 1340,
        baseXp: 5200
      },
      {
        id: 'e3_req_crucible_knights',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'crucible_approaches',
        regionLabel: 'Crucible Bridge',
        kind: 'slay_monsters',
        requesterName: 'Crucible Warden Lysa',
        requesterRole: 'Bridge Warden',
        title: 'Causeway Vanguard Clash',
        description: 'Defeat 16 Crucible War-Knights or Crucible Spellweavers holding the Obsidian Causeway.',
        areaHint: 'Ash Crucible Causeway (Lv. 53–60)',
        minLevel: 53,
        target: 16,
        zoneIds: ['crucible_approaches'],
        monsterTemplateIds: ['crucible_vanguard', 'ash_spellweaver'],
        baseGold: 1420,
        baseXp: 5600
      },
      {
        id: 'e3_req_crucible_colossi',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'crucible_approaches',
        regionLabel: 'Crucible Bridge',
        kind: 'slay_monsters',
        requesterName: 'Crucible Warden Lysa',
        requesterRole: 'Bridge Warden',
        title: 'Obsidian Span Colossi',
        description: 'Shatter 10 Crucible Magma Colossi or Iron Golems threatening the bridge arches.',
        areaHint: 'Ash Crucible Causeway / Citadel',
        minLevel: 55,
        target: 10,
        zoneIds: ['crucible_approaches', 'ashen_citadel'],
        monsterTemplateIds: ['magma_colossus', 'iron_golem'],
        baseGold: 1480,
        baseXp: 5900
      },
      {
        id: 'e3_req_lair_crucible_sanctum',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'crucible_approaches',
        regionLabel: 'Crucible Sanctum',
        kind: 'lair_sweep',
        requesterName: 'Crucible Warden Lysa',
        requesterRole: 'Bridge Warden',
        title: 'Inner Crucible Sanctum Sweep',
        description: 'Enter the Inner Crucible Sanctum lair and defeat 12 Sanctum guardians or the Crucible Arch-Warden.',
        areaHint: 'Inner Crucible Sanctum Lair (Lv. 56–60)',
        minLevel: 56,
        target: 12,
        zoneIds: ['lair_crucible_sanctum'],
        monsterTemplateIds: ['magma_colossus', 'citadel_executioner', 'ash_spellweaver', 'crucible_archwarden'],
        baseGold: 1620,
        baseXp: 6500
      },
      {
        id: 'e3_req_citadel_executioners',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ashen_citadel',
        regionLabel: 'Ashen Citadel',
        kind: 'slay_monsters',
        requesterName: 'Citadel Watcher Drake',
        requesterRole: 'Citadel Scout',
        title: 'Citadel Inner Keep Cull',
        description: 'Break the inner fortress garrison—defeat 18 Crypt Dreadblades, Executioners, or Iron Golems in Ashen Citadel.',
        areaHint: 'Ashen Citadel (Lv. 51–60)',
        minLevel: 54,
        target: 18,
        zoneIds: ['ashen_citadel'],
        monsterTemplateIds: ['dread_knight', 'citadel_executioner', 'iron_golem'],
        baseGold: 1580,
        baseXp: 6350
      },
      {
        id: 'e3_req_starlight_bar_forge',
        boardId: 'board_ruins',
        slot: 'local',
        isLocalRequest: true,
        regionTag: 'ashen_citadel',
        regionLabel: 'Ashen Citadel',
        kind: 'deliver_items',
        requesterName: 'Forgemaster Torvald',
        requesterRole: 'Ash-Foundry Master',
        title: 'Starlight Siege Tempering',
        description: 'Smelt & deliver 4 Starlight Bars to temper Vanguard weapons for the Citadel assault.',
        areaHint: 'Smelt Starlight Bars • Delivery',
        minLevel: 55,
        target: 4,
        consumeItems: [{ templateId: 'starlight_bar', quantity: 4 }],
        baseGold: 1650,
        baseXp: 6100,
        bonusSkill: 'smithing',
        bonusSkillXp: 1200
      }
    ]
  }
};

export const TOWN_BOARD_LIST: TownBoardDef[] = Object.values(TOWN_QUEST_BOARDS);

/** Maps retired Era 1 satellite boards to their consolidated Era 1 Hub Board (Valenhold Haven). */
export const CONSOLIDATED_BOARD_ID_MAP: Record<string, string> = {
  board_meadows: 'board_valenhold',
  board_mirrorlake: 'board_valenhold',
  board_whisperwood: 'board_valenhold',
  board_ironpeak: 'board_valenhold',
  board_briarwood: 'board_valenhold'
};

export function resolveCanonicalTownBoardId(boardId: string): string {
  return CONSOLIDATED_BOARD_ID_MAP[boardId] ?? boardId;
}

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
  const canonicalId = resolveCanonicalTownBoardId(boardId);
  const board = TOWN_QUEST_BOARDS[canonicalId];
  if (!board) return [];
  const slots: TownBoardContractSlot[] = ['combat', 'trophy', 'resource'];
  const picked: TownBoardContractTemplate[] = [];
  for (let sIdx = 0; sIdx < slots.length; sIdx++) {
    const slot = slots[sIdx]!;
    const pool = board.contracts.filter((c) => c.slot === slot);
    if (pool.length === 0) continue;
    const seed = hashSeed(`${dateKey}::${canonicalId}::${slot}`);
    picked.push(pool[seed % pool.length]!);
  }
  return picked;
}

/**
 * Returns the persistent one-time Local Requests posted on a specific Town Task Board.
 */
export function getTownBoardLocalRequests(boardId: string): TownBoardContractTemplate[] {
  return TOWN_QUEST_BOARDS[resolveCanonicalTownBoardId(boardId)]?.localRequests ?? [];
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
  boardId: string,
  regionTag?: string
): { completed: number; total: number } {
  const canonicalBoardId = resolveCanonicalTownBoardId(boardId);
  let localReqs = getTownBoardLocalRequests(canonicalBoardId);
  if (regionTag) {
    localReqs = localReqs.filter((r) => r.regionTag === regionTag);
  }
  if (localReqs.length === 0) return { completed: 0, total: 0 };
  const done = new Set(player?.townBoard?.completedLocalIds ?? []);
  let completed = 0;
  for (const r of localReqs) {
    if (done.has(r.id) || done.has(makeTownBoardLocalRequestKey(canonicalBoardId, r.id))) {
      completed++;
    }
  }
  return { completed, total: localReqs.length };
}

function normalizeActiveContracts(
  contracts: TownBoardActiveContract[] | undefined,
  today: string
): TownBoardActiveContract[] {
  if (!Array.isArray(contracts) || contracts.length === 0) return [];
  const seen = new Set<string>();
  const out: TownBoardActiveContract[] = [];
  for (const c of contracts) {
    const canonicalBoardId = resolveCanonicalTownBoardId(c.boardId);
    let next = c;
    if (canonicalBoardId !== c.boardId) {
      const tpl = TOWN_BOARD_CONTRACT_BY_ID[c.templateId];
      // Drop retired satellite dailies that no longer exist on the consolidated hub board
      if (!tpl) continue;
      const isLocal = Boolean(c.isLocalRequest || tpl.isLocalRequest);
      next = {
        ...c,
        boardId: canonicalBoardId,
        isLocalRequest: isLocal,
        id: isLocal
          ? makeTownBoardLocalRequestKey(canonicalBoardId, c.templateId)
          : makeTownBoardContractKey(today, canonicalBoardId, c.templateId)
      };
    }
    if (seen.has(next.id)) continue;
    seen.add(next.id);
    out.push(next);
  }
  return out;
}

export function ensureTownBoardState(
  existing: PlayerTownBoardState | undefined,
  nowMs = Date.now()
): PlayerTownBoardState {
  const today = getUtcDateKey(nowMs);
  const completedLocalIds = Array.isArray(existing?.completedLocalIds)
    ? Array.from(new Set(existing.completedLocalIds))
    : [];
  const normalizedActive = normalizeActiveContracts(existing?.activeContracts, today);
  if (existing && existing.dateKey === today) {
    return {
      dateKey: today,
      activeContracts: normalizedActive,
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
  const preservedLocal = normalizedActive.filter((c) => c.isLocalRequest && !c.claimed);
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

/**
 * Counts distinct Task Board contracts/requests from `boardId` (or any board if omitted)
 * that the player has already turned in & claimed.
 */
export function countBoardTasksClaimed(
  player: Partial<Pick<PlayerState, 'townBoard'>> | null | undefined,
  boardId?: string
): number {
  const tb = player?.townBoard;
  if (!tb) return 0;
  const claimed = new Set<string>();
  for (const tplId of tb.completedLocalIds ?? []) {
    const tpl = TOWN_BOARD_CONTRACT_BY_ID[tplId];
    if (!boardId || tpl?.boardId === boardId) {
      claimed.add(tplId);
    }
  }
  for (const key of tb.claimedIds ?? []) {
    const parts = key.split(':');
    if (parts.length >= 3) {
      const keyBoardId = parts[1];
      const tplId = parts.slice(2).join(':');
      if (!boardId || keyBoardId === boardId) {
        claimed.add(tplId);
      }
    }
  }
  return claimed.size;
}

/**
 * Counts distinct Task Board contracts/requests from `boardId` (or any board if omitted)
 * that the player currently holds active OR has already turned in & claimed.
 */
export function countBoardTasksAccepted(
  player: Partial<Pick<PlayerState, 'townBoard'>> | null | undefined,
  boardId?: string
): number {
  const tb = player?.townBoard;
  if (!tb) return 0;
  const accepted = new Set<string>();
  for (const tplId of tb.completedLocalIds ?? []) {
    const tpl = TOWN_BOARD_CONTRACT_BY_ID[tplId];
    if (!boardId || tpl?.boardId === boardId) {
      accepted.add(tplId);
    }
  }
  for (const key of tb.claimedIds ?? []) {
    const parts = key.split(':');
    if (parts.length >= 3) {
      const keyBoardId = parts[1];
      const tplId = parts.slice(2).join(':');
      if (!boardId || keyBoardId === boardId) {
        accepted.add(tplId);
      }
    }
  }
  for (const active of tb.activeContracts ?? []) {
    if (!boardId || active.boardId === boardId) {
      accepted.add(active.templateId);
    }
  }
  return accepted.size;
}
