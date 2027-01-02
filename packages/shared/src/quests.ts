import { ITEM_TEMPLATES } from './items.js';
import { countBoardTasksAccepted, countBoardTasksClaimed } from './questBoard.js';
import {
  buildQuestAcceptConversation,
  buildQuestFirstMeetingBridgeLine,
  buildQuestProgressConversation,
  buildQuestStageConversation,
  buildStageFirstMeetingBridgeLine,
  getNpcAfterIntroGreeting,
  getNpcCasualChatBeats,
  getNpcFirstMeetingBeats,
  getQuestAcceptContinuation,
  getQuestOfferPromptLabel,
  getQuestStageContinuation
} from './npcDialogues.js';
import { SUBCLASS_DEFS } from './skillTree.js';
import type {
  ClassId,
  MountId,
  NpcDialogueChoice,
  NpcDialoguePayload,
  NpcState,
  PlayerSkills,
  PlayerState,
  QuestCategory,
  QuestDifficulty,
  QuestLength,
  QuestProgressRecord,
  QuestStatus,
  QuestUnlockId,
  SubClassId
} from './types.js';

export const JOB_INSTRUCTOR_NPC_BY_CLASS: Record<ClassId, string> = {
  knight: 'npc_instructor_knight',
  wizard: 'npc_instructor_wizard',
  ranger: 'npc_instructor_ranger'
};

export const JOB_INSTRUCTOR_NPC_NAMES: Record<ClassId, string> = {
  knight: 'Sir Gareth',
  wizard: 'Archmage Selene',
  ranger: 'Huntmaster Cael'
};

export const JOB_INSTRUCTOR_HALL_NAMES: Record<ClassId, string> = {
  knight: "Knight's Fortress (SE Valenhold)",
  wizard: 'Arcane Tower (NE Valenhold)',
  ranger: 'Archery Tower (SE Valenhold)'
};

export function getJobInstructorNpcId(classId: ClassId): string {
  return JOB_INSTRUCTOR_NPC_BY_CLASS[classId];
}

export function doesQuestNpcMatch(
  player: Pick<PlayerState, 'classId'>,
  questNpcId: string,
  actualNpcId: string
): boolean {
  if (questNpcId === 'npc_job_instructor') {
    return actualNpcId === JOB_INSTRUCTOR_NPC_BY_CLASS[player.classId];
  }
  return questNpcId === actualNpcId;
}

export type SkillKey = keyof PlayerSkills;

export type QuestStageObjective =
  | {
      kind: 'talk_npc';
      npcId: string;
      buttonLabel: string;
      npcReply: string;
    }
  | {
      kind: 'deliver_item';
      npcId: string;
      itemTemplateId: string;
      count: number;
      consume?: boolean;
      buttonLabel: string;
      missingHint: string;
      npcReply: string;
    }
  | {
      kind: 'kill_monster';
      monsterTemplateId?: string;
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'gather_fish';
      fishTemplateId?: string;
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'chop_tree';
      logTemplateId?: string;
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'cook_recipe';
      recipeId?: string;
      outputTemplateId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'mine_ore';
      oreTemplateId?: string;
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'smith_recipe';
      recipeId?: string;
      recipeIds?: string[];
      outputTemplateId?: string;
      matchPlayerClass?: boolean;
      count: number;
      targetName: string;
    }
  | {
      kind: 'gather_herb';
      herbTemplateId?: string;
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'brew_elixir';
      recipeId?: string;
      outputTemplateId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'craft_rune';
      recipeId?: string;
      outputTemplateId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'visit_zone';
      zoneId: string;
      zoneName: string;
    }
  | {
      kind: 'upgrade_item';
      count: number;
      targetName: string;
    }
  | {
      kind: 'complete_pq';
      pqId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'equip_item';
      itemTemplateId?: string;
      itemTemplateIds?: string[];
      requireToolBelt?: boolean;
      matchPlayerClass?: boolean;
      targetName: string;
    }
  | {
      kind: 'attack_dummy';
      count: number;
      targetName: string;
    }
  | {
      kind: 'use_move_ability';
      count: number;
      targetName: string;
    }
  | {
      kind: 'hit_combat_ability';
      count: number;
      targetName: string;
    }
  | {
      kind: 'spend_sp';
      count: number;
      targetName: string;
    }
  | {
      kind: 'spend_ap';
      count: number;
      targetName: string;
    }
  | {
      kind: 'open_skill_guide';
      targetName: string;
    }
  | {
      kind: 'open_world_map';
      targetName: string;
    }
  | {
      kind: 'open_pouch_tab';
      targetName: string;
    }
  | {
      kind: 'open_tool_belt_tab';
      targetName: string;
    }
  | {
      kind: 'open_quest_journal';
      targetName: string;
    }
  | {
      kind: 'bind_quick_consumable';
      itemTemplateId?: string;
      itemTemplateIds?: string[];
      targetName: string;
    }
  | {
      kind: 'use_item';
      itemTemplateId?: string;
      itemTemplateIds?: string[];
      targetName: string;
    }
  | {
      kind: 'gather_essence';
      essenceTemplateId?: string;
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'sell_item_shop';
      count: number;
      targetName: string;
    }
  | {
      kind: 'buy_item_shop';
      count: number;
      targetName: string;
    }
  | {
      kind: 'inspect_prop';
      propId: string;
      zoneId: string;
      targetName: string;
    }
  | {
      kind: 'dialogue_riddle';
      npcId: string;
      npcName: string;
      zoneId: string;
      prompt: string;
      options: Array<{
        id: string;
        label: string;
        correct: boolean;
        reply: string;
        requiredItemId?: string;
        consumeItem?: boolean;
      }>;
      targetName: string;
    }
  | {
      kind: 'board_accept';
      boardId?: string;
      count?: number;
      targetName: string;
    }
  | {
      kind: 'board_claim';
      boardId?: string;
      count?: number;
      targetName: string;
    }
  | {
      kind: 'craft_item';
      recipeId?: string;
      outputTemplateId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'wayfaring_lap';
      zoneId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'farm_plant';
      seedTemplateId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'farm_harvest';
      cropTemplateId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'ranch_adopt';
      animalId?: string;
      count: number;
      targetName: string;
    }
  | {
      kind: 'ranch_feed';
      animalId?: string;
      count: number;
      targetName: string;
    };

export interface QuestStageDef {
  id: string;
  journalEntry: string; // Past/active OSRS journal line (struck through once completed)
  objectiveLabel: string; // Concise live objective prompt
  /** Optional explicit direction revealed only if the player clicks "Show Hint" in the Quest Journal */
  hintText?: string;
  objective: QuestStageObjective;
}

export interface QuestRequirements {
  minLevel?: number;
  minQuestPoints?: number;
  subClass?: SubClassId;
  skills?: Partial<Record<SkillKey, number>>;
  completedQuests?: string[];
}

export interface QuestRewards {
  questPoints: number;
  gold?: number;
  xp?: number;
  skillXp?: Partial<Record<SkillKey, number>>;
  items?: Array<{ templateId: string; quantity?: number }>;
  classItems?: Partial<Record<ClassId, Array<{ templateId: string; quantity?: number }>>>;
  unlocks?: QuestUnlockId[];
  rewardMountId?: MountId;
  summaryLines: string[];
}

export interface QuestGrantedItemSpec {
  templateId: string;
  quantity?: number;
  slotIntoToolBelt?: boolean;
}

export interface QuestDefinition {
  id: string;
  order: number;
  name: string;
  difficulty: QuestDifficulty;
  length?: QuestLength;
  regionLabel?: string;
  category: QuestCategory;
  storyLine?: 'main' | 'side';
  chapterLabel?: string;
  isGrindHunt?: boolean;
  isTutorialQuest?: boolean;
  /** True for handcrafted OSRS-style story/mystery adventures with world props, riddles & clue-based journals */
  isOsrsQuest?: boolean;
  nextQuestId?: string;
  questPoints: number;
  shortSummary: string;
  startNpcId: string;
  startNpcName: string;
  startZoneId: string;
  startLocationHint: string;
  startHint: string;
  requirements: QuestRequirements;
  onAcceptItems?: QuestGrantedItemSpec[];
  onStageItems?: Record<string, QuestGrantedItemSpec[]>;
  acceptDialogue: {
    greeting: string;
    acceptLabel: string;
    acceptedReply: string;
  };
  stages: QuestStageDef[];
  rewards: QuestRewards;
  completionSummary: string;
}

export const STARTER_MAIN_STORY_QUEST_ID = 'quest_msq_01_valenhold_call';
export const STARFALL_FIRST_QUEST_ID = 'quest_tut_01_awakening';
export const STARFALL_FINAL_QUEST_ID = 'quest_tut_06_harbor_trial';

export interface QuestUnlockMeta {
  id: QuestUnlockId;
  label: string;
  questId: string;
  questName: string;
  startHint: string;
}

export const QUEST_UNLOCK_METADATA: Record<string, QuestUnlockMeta> = {
  fishing_poles: {
    id: 'fishing_poles',
    label: 'Fishing Poles (Ash, Riverwood & Starlight Rods)',
    questId: 'quest_line_and_lure',
    questName: 'Line & Lure',
    startHint: 'Speak to Old Barnaby the Angler at Mirrorlake Shores (west of Valenhold).'
  },
  woodcutting_axes: {
    id: 'woodcutting_axes',
    label: 'Woodcutting Axes (Iron, Steel & Runic Axes)',
    questId: 'quest_woodsmans_edge',
    questName: "The Woodsman's Edge",
    startHint: 'Speak to Forester Rowan in Whisperwood Grove (north-east of Valenhold).'
  },
  mining_picks: {
    id: 'mining_picks',
    label: 'Mining Pickaxes (Bronze, Iron, Mithril & Starlight Picks)',
    questId: 'quest_pick_and_spark',
    questName: 'Pick & Spark',
    startHint: 'Speak to Master Miner Torin in Ironpeak Quarry (north-west of Valenhold).'
  },
  zone_starlight_cove: {
    id: 'zone_starlight_cove',
    label: 'Starlight Cove Sanctuary (Mirrorlake South Pier Portal)',
    questId: 'quest_starlight_cove',
    questName: 'Lantern of Starlight Cove',
    startHint: 'Speak to Sister Elara in Valenhold Haven once you have your Fishing Pole and Axe.'
  },
  skill_herblore: {
    id: 'skill_herblore',
    label: 'Skill Unlocked: Herblore (Foraging & Alchemy Cauldron)',
    questId: 'quest_herbalist_mortar',
    questName: "Apothecary's Mortar",
    startHint: 'Speak to Herbalist Maren inside Valenhold Sanctuary & Apothecary.'
  },
  skill_runecrafting: {
    id: 'skill_runecrafting',
    label: 'Skill Unlocked: Enchanting (Wards, Scrolls, Staves & Imbues)',
    questId: 'quest_runic_attunement',
    questName: 'Sparks of the Leyline',
    startHint: 'At Lv. 40+, speak to Vanguard Marshal Kaelen in Ashen Ruins (Era 3), then return to Ironpeak & Valenhold Wizard Tower.'
  },
  skill_crafting: {
    id: 'skill_crafting',
    label: 'Skill Unlocked: Crafting (Gem Cutting, Rings, Amulets & Cloaks)',
    questId: 'quest_unlock_crafting',
    questName: 'A Cut Above',
    startHint: 'Speak to Clerk Pippa inside the Valenhold General Store.'
  },
  skill_wayfaring: {
    id: 'skill_wayfaring',
    label: 'Skill Unlocked: Wayfaring (Trail Circuits, Shortcuts & Move Speed)',
    questId: 'quest_unlock_wayfaring',
    questName: 'Stride of the Heartland',
    startHint: 'Speak to Lyra the Gatekeeper in Valenhold Haven Plaza.'
  },
  skill_farming: {
    id: 'skill_farming',
    label: 'Skill Unlocked: Farming (Personal Homestead Plots & Crops)',
    questId: 'quest_unlock_farming',
    questName: 'First Furrow',
    startHint: 'Speak to Bram the Quartermaster in Valenhold Haven Market Square.'
  },
  skill_ranching: {
    id: 'skill_ranching',
    label: 'Skill Unlocked: Ranching (Non-Violent Pastures, Eggs, Wool & Milk)',
    questId: 'quest_unlock_ranching',
    questName: 'Cozy Pastures',
    startHint: 'At Lv. 20+, return to Keeper Willow inside the Valenhold Pet Sanctuary to unlock the SW Homestead Pastures.'
  },
  skill_slayer: {
    id: 'skill_slayer',
    label: 'Skill Unlocked: Slayer (Hunting Contracts, Streaks & Slayer Shop)',
    questId: 'quest_unlock_slayer',
    questName: 'Mark of the Hunter',
    startHint: 'At Lv. 20+, speak to Scout Captain Dren in Goblin Outpost (Era 2) and report to Vex the Slayer Master in Valenhold.'
  }
};

export const QUEST_DEFINITIONS: Record<string, QuestDefinition> = {
  // ==================== ERA 1 MAIN STORY CAMPAIGN (Lv.1–10 GUIDED PATHWAY) ====================
  quest_msq_01_valenhold_call: {
    id: 'quest_msq_01_valenhold_call',
    order: 0.1,
    name: 'Ch. 1: Welcome to Valenhold',
    difficulty: 'novice',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Ch. 1',
    nextQuestId: 'quest_msq_02_tools_of_trade',
    questPoints: 1,
    shortSummary:
      'Meet Valenhold’s core townsfolk (Bram, Cedric’s Royal Bank, Aurelia’s Grand Exchange & Orin’s Smithy), clear 15 Emerald Slimes in Whispering Meadows, and deliver 6 Slime Cores to Sister Elara.',
    startNpcId: 'npc_merchant',
    startNpcName: 'Bram the Quartermaster',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Market Square',
    startHint:
      'Speak to Bram the Quartermaster in Valenhold Market Square to get your bearings in town and start your mainland journey.',
    requirements: {},
    acceptDialogue: {
      greeting:
        'Stepping off the harbor planks into Valenhold for the first time? Before you march past the East Gate, let me introduce you to the folks who keep this town breathing—the Royal Bank, the Grand Exchange, and Orin’s Smithy—then we’ll put your gear to work out in Whispering Meadows.',
      acceptLabel: 'Begin Main Story: Ch. 1 — Welcome to Valenhold',
      acceptedReply:
        'Start right up the west lane at Valenhold Royal Bank with Vaultkeeper Cedric, swing by Clerk Aurelia at the Grand Exchange, and step into Orin’s Smithy—then head out the East Gate into Whispering Meadows!'
    },
    stages: [
      {
        id: 'meet_bram',
        journalEntry:
          'I have arrived in Valenhold Haven! Bram the Quartermaster is waving me over from his stall in Market Square to help me get my bearings.',
        objectiveLabel: 'Speak to Bram the Quartermaster in Market Square',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_merchant',
          buttonLabel: '[Ch. 1] Meet Bram & learn the lay of Valenhold',
          npcReply:
            'Glad you stopped by! Before you march outside the walls, drop in on Vaultkeeper Cedric inside the Royal Bank to the west—you’ll want a safe vault before your pockets burst with loot.'
        }
      },
      {
        id: 'meet_cedric_bank',
        journalEntry:
          'Bram suggested introducing myself around Valenhold before heading out to the Meadows. First stop: Vaultkeeper Cedric inside the Valenhold Royal Bank (west side of town).',
        objectiveLabel: 'Meet Vaultkeeper Cedric inside Valenhold Royal Bank',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_banker',
          buttonLabel: '[Ch. 1] Meet Vaultkeeper Cedric at the Royal Bank',
          npcReply:
            'Your 60-slot vault is open whenever you need to stash ores, fish, or spare gear. Step back onto the square next and introduce yourself to Clerk Aurelia at the Grand Exchange!'
        }
      },
      {
        id: 'meet_aurelia_exchange',
        journalEntry:
          'Vaultkeeper Cedric opened my Royal Vault! Next, I should meet Clerk Aurelia at the Grand Exchange in Valenhold Square to see how player trading and selling crafted goods work.',
        objectiveLabel: 'Meet Clerk Aurelia at the Grand Exchange (Valenhold Square)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_exchange',
          buttonLabel: '[Ch. 1] Meet Clerk Aurelia at the Grand Exchange',
          npcReply:
            'Once you’ve forged armor for yourself, extra blades, plates, and fresh catches sell like hotcakes right here. Duck into Orin’s Smithy north of the square next—he’s been eager to check your steel!'
        }
      },
      {
        id: 'meet_orin_smithy',
        journalEntry:
          'Clerk Aurelia showed me how the Grand Exchange turns extra crafted gear and resources into gold. Last town stop before the Meadows: visit Orin the Forgemaster inside Orin’s Smithy (north Valenhold).',
        objectiveLabel: "Meet Orin the Forgemaster inside Orin's Smithy",
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_blacksmith',
          buttonLabel: "[Ch. 1] Visit Orin inside Orin's Smithy",
          npcReply:
            'Now you know where to bank, trade, and forge! Before you head out the East Gate into Whispering Meadows, glance at the Valenhold Quest Board by the Fountain Plaza for extra hunting bounties—then put down 15 Emerald Slimes and carry 6 Meadow Slime Cores back to Sister Elara!'
        }
      },
      {
        id: 'meadow_slimes',
        journalEntry:
          'I’ve met Bram, Cedric, Aurelia, and Orin across Valenhold! Now it’s time to head out the East Gate into Whispering Meadows, defeat 15 Emerald Slimes, and collect 6 Meadow Slime Cores for Sister Elara (I can also grab hunting bounties from the Valenhold Quest Board along the way).',
        objectiveLabel: 'Defeat 15 Emerald Slimes in Whispering Meadows',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'emerald_slime',
          zoneId: 'meadows',
          count: 15,
          targetName: 'Emerald Slimes'
        }
      },
      {
        id: 'deliver_gel_elara',
        journalEntry:
          'I cleared out the Emerald Slimes outside the East Gate! Now I should bring 6 Meadow Slime Cores to Sister Elara beside Valenhold Sanctuary Fountain.',
        objectiveLabel: 'Deliver 6 Meadow Slime Cores to Sister Elara in Valenhold',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_healer',
          itemTemplateId: 'quest_meadow_slime_gel',
          count: 6,
          consume: true,
          buttonLabel: '[Ch. 1] Deliver 6 Meadow Slime Cores to Sister Elara',
          missingHint:
            'Keep fighting Emerald Slimes in Whispering Meadows until you have 6 Meadow Slime Cores in your Quest tab!',
          npcReply:
            'Wait—look at the pale violet veins inside these cores... Take this Valenhold Cloak and potions, catch your breath, and speak with me again—we need to check Mirrorlake, Whisperwood, and Ironpeak right away.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 210,
      xp: 950,
      items: [
        { templateId: 'traveler_cloak', quantity: 1 },
        { templateId: 'health_potion', quantity: 5 },
        { templateId: 'mana_potion', quantity: 3 }
      ],
      summaryLines: [
        '1 Quest Point & 950 Hero XP',
        'Lv.1 Valenhold Cloak (Back Slot Gear)',
        '5× Crimson Potion, 3× Sapphire Potion & 210 Gold'
      ]
    },
    completionSummary:
      'You met Valenhold’s key townsfolk, thinned the Whispering Meadows slimes, and uncovered the first sign of the valley’s violet taint with Sister Elara!'
  },

  quest_msq_02_tools_of_trade: {
    id: 'quest_msq_02_tools_of_trade',
    order: 0.2,
    name: 'Ch. 2: Tools of the Realm',
    difficulty: 'novice',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Ch. 2',
    nextQuestId: 'quest_msq_03_forge_and_fang',
    questPoints: 1,
    shortSummary:
      'Trace the cold violet tremor through Mirrorlake, Whisperwood, and Ironpeak—test each craft hands-on with Barnaby, Finn, Rowan, and Torin, and bring live ore to Orin’s Smithy.',
    startNpcId: 'npc_healer',
    startNpcName: 'Sister Elara',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Sanctuary Fountain',
    startHint:
      'Speak to Sister Elara beside Valenhold Fountain after completing Ch. 1: Welcome to Valenhold (Lv. 2+).',
    requirements: {
      minLevel: 2,
      completedQuests: ['quest_msq_01_valenhold_call']
    },
    onStageItems: {
      visit_finn_boathouse: [{ templateId: 'barnaby_driftwood_rod', quantity: 1, slotIntoToolBelt: true }],
      meet_rowan: [{ templateId: 'rowan_field_hatchet', quantity: 1, slotIntoToolBelt: true }],
      meet_torin: [{ templateId: 'torin_prospector_pick', quantity: 1, slotIntoToolBelt: true }]
    },
    acceptDialogue: {
      greeting:
        'Those Meadow Slime Cores you brought me weren’t ordinary ooze—they carry a cold violet taint, as if something deep beneath the valley is souring our waters and shaking the bedrock. Valenhold needs clean rations, sound gate timber, and tested steel. Take my sealed survey west to Old Barnaby at Mirrorlake Shores first!',
      acceptLabel: 'Begin Main Story: Ch. 2 — Tools of the Realm',
      acceptedReply:
        'Start west at Mirrorlake Shores with Old Barnaby. Check the lake shoals with him, follow the trail north to Forester Rowan in Whisperwood, and see Master Miner Torin in Ironpeak Quarry!'
    },
    stages: [
      {
        id: 'meet_barnaby',
        journalEntry:
          'Sister Elara noticed a cold violet taint inside the Meadow Slime Cores. She asked me to bring her field survey west to Old Barnaby at Mirrorlake Shores.',
        objectiveLabel: 'Speak with Old Barnaby at Mirrorlake Shores (west)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_angler',
          buttonLabel: "[Ch. 2] Show Sister Elara's Field Survey to Old Barnaby",
          npcReply:
            'Cold silver silt fouled my west nets last night! Duck into Barnaby’s Boathouse right behind me—young Finn has the silt jar and my spare Driftwood Rod waiting for you.'
        }
      },
      {
        id: 'visit_finn_boathouse',
        journalEntry:
          'Old Barnaby told me freezing silver silt rose out of Mirrorlake’s west trench last night. He asked me to step inside Barnaby’s Boathouse right behind him to inspect the silt and borrow his spare rod from Dockhand Finn.',
        objectiveLabel: "Meet Dockhand Finn inside Barnaby's Boathouse",
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_finn_boathouse',
          buttonLabel: "[Ch. 2] Inspect the cold silt & claim Barnaby's Driftwood Rod",
          npcReply:
            'Weird, right? Even next to the stove that silt stays ice-cold! Here—clip Barnaby’s Driftwood Rod onto your belt, step out onto the East Pier, and haul up a live fish for him!'
        }
      },
      {
        id: 'catch_mirrorlake_fish',
        journalEntry:
          'Dockhand Finn clipped Barnaby’s Driftwood Rod onto my Tool Belt and showed me the freezing ash-silt. Now I should step back outside onto Mirrorlake’s East Pier and catch a live fish so Barnaby can inspect the gills.',
        objectiveLabel: 'Catch 1 fish off Mirrorlake Pier',
        objective: {
          kind: 'gather_fish',
          zoneId: 'mirrorlake',
          count: 1,
          targetName: 'Mirrorlake Catch'
        }
      },
      {
        id: 'report_barnaby_catch',
        journalEntry:
          'I pulled a fresh catch right off Mirrorlake Pier! Let me bring it over to Old Barnaby so he can check whether the shallow shoals are safe for Valenhold.',
        objectiveLabel: 'Show your fresh catch to Old Barnaby',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_angler',
          buttonLabel: '[Ch. 2] Show your fresh Mirrorlake catch to Barnaby',
          npcReply:
            'Bright gills and clear eyes—the shallow shoals are clean! Keep that Driftwood Rod, and hurry north-east to Forester Rowan in Whisperwood Grove—that icy silt washed straight down his creek!'
        }
      },
      {
        id: 'meet_rowan',
        journalEntry:
          'Mirrorlake’s shallow fish are clean, but Barnaby thinks the freezing ash-silt washed down from the northern stream. I need to warn Forester Rowan in Whisperwood Grove (north-east of Valenhold).',
        objectiveLabel: 'Warn Forester Rowan in Whisperwood Grove',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_woodsman',
          buttonLabel: "[Ch. 2] Warn Forester Rowan about Mirrorlake's cold silt",
          npcReply:
            'So the creek really IS carrying ash-blight... Take my Field Hatchet—step over to the sunlit southern oaks and fell 2 fresh Oak Logs so we can check if the heartwood is still strong for Valenhold’s East Gate!'
        }
      },
      {
        id: 'chop_whisperwood_oak',
        journalEntry:
          'Forester Rowan clipped his Field Hatchet onto my Tool Belt. He wants me to fell 2 fresh Oak Logs in Whisperwood Grove so we can inspect the timber grain for Valenhold’s East Gate beams.',
        objectiveLabel: 'Chop 2 Oak Logs in Whisperwood Grove',
        objective: {
          kind: 'chop_tree',
          zoneId: 'whisperwood',
          count: 2,
          targetName: 'Whisperwood Oak Logs'
        }
      },
      {
        id: 'report_rowan_timber',
        journalEntry:
          'I split 2 fresh Oak Logs in Whisperwood Grove! I should bring them back to Forester Rowan so he can test the heartwood.',
        objectiveLabel: 'Have Forester Rowan inspect your Oak Logs',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_woodsman',
          buttonLabel: '[Ch. 2] Show your fresh Oak Logs to Forester Rowan',
          npcReply:
            'Solid golden heartwood—Valenhold’s East Gate will hold! Keep that Field Hatchet, head south back through Valenhold, and take the Northwest Gate up to Master Miner Torin in Ironpeak Quarry. Avoid the west ravine here—that drops straight into the dangerous Deep Shafts!'
        }
      },
      {
        id: 'meet_torin',
        journalEntry:
          'Forester Rowan confirmed the southern oaks are strong, but the northern creek roots are brittle and gray. He sent me back south through Valenhold and out the Northwest Gate to Ironpeak Quarry to ask Master Miner Torin if the bedrock beneath the valley is trembling.',
        objectiveLabel: 'Speak with Master Miner Torin in Ironpeak Quarry',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_miner',
          buttonLabel: '[Ch. 2] Ask Master Torin about the valley tremors',
          npcReply:
            'Every dusk the bedrock hums like a struck bell, and the copper veins are sweating pale violet flecks! Take my Prospector Pick, head down the ramp, and mine 2 fresh Copper Ore straight from the seam!'
        }
      },
      {
        id: 'mine_ironpeak_copper',
        journalEntry:
          'Master Miner Torin clipped his Prospector Pick onto my Tool Belt! He wants me to mine 2 fresh Copper Ore from Ironpeak Quarry’s veins so we can inspect the strange violet flecks.',
        objectiveLabel: 'Mine 2 Copper Ore in Ironpeak Quarry',
        objective: {
          kind: 'mine_ore',
          zoneId: 'ironpeak',
          count: 2,
          targetName: 'Ironpeak Copper Ore'
        }
      },
      {
        id: 'report_torin_ore',
        journalEntry:
          'I chipped 2 fresh Copper Ore right off the Ironpeak vein—and pale violet sparks glint inside the stone! Let me show Master Miner Torin.',
        objectiveLabel: 'Show your freshly mined Copper Ore to Torin',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_miner',
          buttonLabel: '[Ch. 2] Show your violet-flecked Copper Ore to Torin',
          npcReply:
            'Look at those violet sparks—that’s the same taint Elara saw in the slimes! Take this wrapped Ironpeak Ore Sample straight to Orin inside Orin’s Smithy in Valenhold!'
        }
      },
      {
        id: 'deliver_sample_orin',
        journalEntry:
          'Master Miner Torin wrapped the violet-flecked Ironpeak Ore Sample for furnace testing. I need to rush it to Orin the Forgemaster inside Orin’s Smithy in Valenhold.',
        objectiveLabel: "Deliver the Ironpeak Ore Sample to Orin inside Orin's Smithy",
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_blacksmith',
          itemTemplateId: 'quest_quarry_sample',
          count: 1,
          consume: true,
          buttonLabel: '[Ch. 2] Test the Ironpeak Ore Sample in Orin’s Furnace',
          missingHint: 'Speak to Master Miner Torin in Ironpeak Quarry after mining Copper Ore to receive the wrapped Ore Sample.',
          npcReply:
            'Crypt-resonance... the sealed heartstone beneath the Sunken Catacombs is stirring again! Take these 3 Starlight Stones and smoked rations—once you hit Lv. 4, forge yourself real mainland bronze upgrades right here at my anvil, then come back at Lv. 6 to temper your steel for Briarwood!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 220,
      xp: 1250,
      skillXp: { fishing: 35, woodcutting: 35, mining: 35 },
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'grilled_perch', quantity: 2 }
      ],
      summaryLines: [
        '1 Quest Point, 1,250 Hero XP & +35 Fishing / Woodcutting / Mining XP',
        '3× Starlight Stone (for tempering gear at Orin’s Forge!)',
        '2× Grilled Perch & 220 Gold'
      ]
    },
    completionSummary:
      'You investigated Barnaby’s Boathouse, fished Mirrorlake Pier, felled Whisperwood Oak, mined violet-flecked Ironpeak Copper, and uncovered the Crypt-resonance waking beneath Valenhold!'
  },

  quest_msq_03_forge_and_fang: {
    id: 'quest_msq_03_forge_and_fang',
    order: 3.3,
    name: 'Tempered Steel & Briar Fangs',
    difficulty: 'novice',
    length: 'medium',
    regionLabel: 'Heartland Valleys • Era 1',
    category: 'combat',
    storyLine: 'side',
    questPoints: 2,
    shortSummary:
      'Temper a piece of gear at Orin’s Starlight Forge, push past Whispering Meadows into Briarwood Thicket, survive 25 thicket beasts, and report to Vex the Slayer Master.',
    startNpcId: 'npc_blacksmith',
    startNpcName: 'Orin the Forgemaster',
    startZoneId: 'valenhold_forge',
    startLocationHint: "Valenhold Haven — Orin's Smithy (Forge)",
    startHint:
      "Speak to Orin the Forgemaster inside Orin's Smithy at Level 6+.",
    requirements: {
      minLevel: 6
    },
    acceptDialogue: {
      greeting:
        'Whispering Meadows is soft turf next to the bramble hollow east of the brook. Timber Wolves and Briar Spiders split cheap iron in two—draw a fresh edge on my anvil first, then put your steel to work across Briarwood Thicket until twenty-five beasts are down.',
      acceptLabel: 'Accept Quest: Tempered Steel & Briar Fangs',
      acceptedReply:
        'Temper any gear piece +1 at my Starlight Forge, then march into Briarwood Thicket and cull 25 beasts before reporting to Vex the Slayer Master.'
    },
    stages: [
      {
        id: 'temper_gear',
        journalEntry:
          'Orin told me to temper any piece of equipment at his Starlight Forge (+1 or higher) before venturing into Briarwood Thicket.',
        objectiveLabel: "Upgrade any gear piece +1 at Orin's Starlight Forge",
        objective: {
          kind: 'upgrade_item',
          count: 1,
          targetName: 'Gear Tempering'
        }
      },
      {
        id: 'enter_briarwood',
        journalEntry:
          'My gear is tempered! Now I must travel east through Whispering Meadows and cross into Briarwood Thicket (Lv. 9–18).',
        objectiveLabel: 'Enter Briarwood Thicket (east of Whispering Meadows)',
        objective: {
          kind: 'visit_zone',
          zoneId: 'briarwood_thicket',
          zoneName: 'Briarwood Thicket'
        }
      },
      {
        id: 'clear_briarwood',
        journalEntry:
          'I have reached Briarwood Thicket! I need to defeat 25 Timber Wolves, Briar Spiders, or Briar Brutes to prove my tempered gear.',
        objectiveLabel: 'Defeat 25 monsters in Briarwood Thicket',
        objective: {
          kind: 'kill_monster',
          zoneId: 'briarwood_thicket',
          count: 25,
          targetName: 'Briarwood Foes'
        }
      },
      {
        id: 'report_vex',
        journalEntry:
          'Briarwood Thicket could not stop me! Orin said to report my hunt to Vex the Slayer Master in Valenhold’s East Square.',
        objectiveLabel: 'Report to Vex the Slayer Master in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_slayer',
          buttonLabel: '[Quest] Report your Briarwood hunt to Vex',
          npcReply:
            'Twenty-five beasts in the brambles—now THAT is how you break in fresh steel! Take this 60% Weapon Scroll and Starlight Stones. Visit your Class Master at Lv.10 for your First Job Trial, and check in with Lyra once you are ready to brave the Fractured Belfry!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 440,
      xp: 4200,
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: [
        '2 Quest Points & 4,200 Hero XP',
        '1× 60% Weapon Scroll (Bonus Attack/Magic!)',
        '3× Starlight Stone & 440 Gold'
      ]
    },
    completionSummary:
      'You tempered your gear at Orin’s Forge, conquered 25 beasts of Briarwood Thicket, and earned Vex the Slayer Master’s respect!'
  },

  quest_msq_04b_belfry_echoes: {
    id: 'quest_msq_04b_belfry_echoes',
    order: 3.4,
    name: 'Echoes of the Belfry',
    difficulty: 'intermediate',
    length: 'long',
    regionLabel: 'Heartland Valleys • Era 1',
    category: 'story',
    storyLine: 'side',
    questPoints: 2,
    shortSummary:
      'Trace the violet tremor through Ironpeak Deep Shafts and Blightwood Glade, then conquer the Fractured Belfry Party Quest (Lv. 10–15, solo or party).',
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — North Gatehouse',
    startHint:
      'Speak to Lyra the Gatekeeper in northern Valenhold Haven after completing First Job Trial (Lv. 14+).',
    requirements: {
      minLevel: 14,
      completedQuests: ['quest_first_job_trial']
    },
    acceptDialogue: {
      greeting:
        'Now that you stand sworn in your 1st Job, we can finally trace the violet resonance echoing under the Heartland! It is stirring cavern beasts inside Ironpeak Deep Shafts, corrupting Blightwood Glade, and rattling the sealed Fractured Belfry clocktower.',
      acceptLabel: 'Accept Quest: Echoes of the Belfry',
      acceptedReply:
        'Clear 8 foes in Ironpeak Deep Shafts, push back 8 monsters in Blightwood Glade, then speak with me to clear the Fractured Belfry Party Quest (solo or party)!'
    },
    stages: [
      {
        id: 'clear_deep_shafts_ch45',
        journalEntry:
          'Lyra asked me to descend into Ironpeak Deep Shafts (Lv. 10–15) and defeat 8 cavern monsters stirred up by the violet tremor.',
        objectiveLabel: 'Defeat 8 monsters in Ironpeak Deep Shafts',
        objective: {
          kind: 'kill_monster',
          zoneId: 'ironpeak_depths',
          count: 8,
          targetName: 'Deep Shafts Foes'
        }
      },
      {
        id: 'clear_blightwood_ch45',
        journalEntry:
          'Ironpeak Deep Shafts is steadied! Next, march east past Briarwood into Blightwood Glade (Lv. 15–20) and defeat 8 corrupted woodland foes.',
        objectiveLabel: 'Defeat 8 monsters in Blightwood Glade',
        objective: {
          kind: 'kill_monster',
          zoneId: 'blightwood_glade',
          count: 8,
          targetName: 'Blightwood Glade Foes'
        }
      },
      {
        id: 'clear_belfry_pq_ch45',
        journalEntry:
          'Both outer strongholds are quieted! Now speak with Lyra the Gatekeeper in Valenhold to enter and complete the Fractured Belfry Party Quest (Lv. 10–15, solo or party).',
        objectiveLabel: 'Complete the Fractured Belfry Party Quest (via Lyra)',
        objective: {
          kind: 'complete_pq',
          pqId: 'fractured_belfry',
          count: 1,
          targetName: 'Fractured Belfry PQ'
        }
      },
      {
        id: 'report_lyra_ch45',
        journalEntry:
          'Horologium has fallen and the Fractured Belfry is silenced! Return to Lyra the Gatekeeper in Valenhold Haven.',
        objectiveLabel: 'Return to Lyra the Gatekeeper in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Quest] Report Fractured Belfry Silenced',
          npcReply:
            'The Heartland can finally breathe! Take these Starlight Stones, a 60% Weapon Scroll, and Heartland Feasts—Vex the Slayer Master will need your blade once you are ready to march south toward the Goblin Outpost at Lv.20!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 850,
      xp: 9500,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'scroll_60_atk', quantity: 1 },
        { templateId: 'heartland_banquet', quantity: 2 }
      ],
      summaryLines: [
        '2 Quest Points & 9,500 Hero XP',
        '4× Starlight Stone & 1× 60% Weapon Scroll',
        '2× Heartland Feast Banquet & 850 Gold'
      ]
    },
    completionSummary:
      'You steadied Ironpeak Deep Shafts and Blightwood Glade, conquered the Fractured Belfry Party Quest, and stilled the Heartland tremor!'
  },

  quest_msq_04_goblin_front: {
    id: 'quest_msq_04_goblin_front',
    order: 3.45,
    name: 'Breaking the Goblin Warband',
    difficulty: 'intermediate',
    length: 'medium',
    regionLabel: 'Goblin Frontier • Era 2',
    category: 'combat',
    storyLine: 'side',
    questPoints: 2,
    shortSummary:
      'Assault the Goblin Outpost south of Briarwood Thicket, defeat 35 Goblin Raiders, and reclaim 6 stolen Valenhold Supply Crates for Bram.',
    startNpcId: 'npc_slayer',
    startNpcName: 'Vex the Slayer Master',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Slayer Lodge (East Square)',
    startHint:
      'Speak to Vex the Slayer Master in Valenhold Haven at Level 20+.',
    requirements: {
      minLevel: 20
    },
    acceptDialogue: {
      greeting:
        'Bram’s supply caravans keep getting ambushed along the southern trail. Goblin Footmen and Raiders have built a stockade right past Briarwood Thicket. March into Goblin Outpost, cut down 35 raiders, and haul 6 stolen Valenhold Supply Crates back to Bram!',
      acceptLabel: 'Accept Quest: Breaking the Goblin Warband',
      acceptedReply:
        'Head through Briarwood Thicket into Goblin Outpost (Lv. 21–30). Defeat 35 raiders, reclaim 6 Supply Crates in your Quest Bag, and return them to Bram!'
    },
    stages: [
      {
        id: 'slay_goblins',
        journalEntry:
          'Vex sent me into Goblin Outpost (south of Briarwood Thicket) to defeat 35 raiders and recover 6 stolen Valenhold Supply Crates.',
        objectiveLabel: 'Defeat 35 raiders in Goblin Outpost',
        objective: {
          kind: 'kill_monster',
          zoneId: 'goblin_outpost',
          count: 35,
          targetName: 'Goblin Outpost Raiders'
        }
      },
      {
        id: 'deliver_crates_bram',
        journalEntry:
          'I broke the Goblin Outpost skirmishers! Now I should deliver 6 reclaimed Valenhold Supply Crates to Bram the Quartermaster.',
        objectiveLabel: 'Deliver 6 Valenhold Supply Crates to Bram in Valenhold',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_merchant',
          itemTemplateId: 'quest_stolen_supply_crate',
          count: 6,
          consume: true,
          buttonLabel: '[Quest] Return 6 Valenhold Supply Crates to Bram',
          missingHint:
            'Defeat raiders in Goblin Outpost until you have 6 Valenhold Supply Crates in your Quest tab!',
          npcReply:
            'You saved half my inventory AND the southern road! Take these Starlight Stones, a Warding Charm, and potions. Lyra the Gatekeeper by the North Gatehouse is asking for you — she’s organizing an expedition into the Sunken Catacombs and Sunken Sanctum!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 820,
      xp: 7500,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'safe_charm', quantity: 1 },
        { templateId: 'health_potion', quantity: 6 }
      ],
      summaryLines: [
        '2 Quest Points & 7,500 Hero XP',
        '4× Starlight Stone & 1× Warding Charm',
        '6× Crimson Potion & 820 Gold'
      ]
    },
    completionSummary:
      'You shattered the Goblin Outpost warband and returned Bram’s stolen supply crates, opening the road to Sunken Catacombs!'
  },

  quest_msq_05_crypt_expedition: {
    id: 'quest_msq_05_crypt_expedition',
    order: 3.55,
    name: 'Trial of the Sunken Sanctum',
    difficulty: 'intermediate',
    length: 'long',
    regionLabel: 'Sunken Catacombs • Era 2',
    category: 'story',
    storyLine: 'side',
    questPoints: 3,
    shortSummary:
      'Brave the Sunken Catacombs, clear 30 undead, complete the Sunken Sanctum Party Quest (Lv. 28–40, solo or with friends!), and topple the Abyssal Archlich!',
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — North Gatehouse',
    startHint:
      'Speak to Lyra the Gatekeeper in northern Valenhold Haven after completing Breaking the Goblin Warband (Lv. 28+).',
    requirements: {
      minLevel: 28,
      completedQuests: ['quest_msq_04_goblin_front']
    },
    acceptDialogue: {
      greeting:
        'You have come far since Starfall Isle — now faces a true crypt trial! Undead stir in the Sunken Catacombs beyond Goblin Outpost, and the Abyssal Archlich commands them from inside the Sunken Sanctum Party Quest. Purge 30 undead in the Catacombs, then enter the Sunken Sanctum PQ (Lv. 28–40, solo or with a party!) and defeat its boss!',
      acceptLabel: 'Accept Quest: Trial of the Sunken Sanctum',
      acceptedReply:
        'Clear 30 undead in Sunken Catacombs (Lv. 31–40) first, then speak with me to launch the Sunken Sanctum Party Quest and topple the Abyssal Archlich!'
    },
    stages: [
      {
        id: 'purge_catacombs_msq',
        journalEntry:
          'Lyra sent me beyond Goblin Outpost into Sunken Catacombs (Lv. 31–40) to thin out 30 restless undead.',
        objectiveLabel: 'Defeat 30 undead in Sunken Catacombs',
        objective: {
          kind: 'kill_monster',
          zoneId: 'sunken_catacombs',
          count: 30,
          targetName: 'Sunken Catacombs Undead'
        }
      },
      {
        id: 'clear_moonlit_pq',
        journalEntry:
          'The outer Catacombs are cleared! Now I must speak with Lyra the Gatekeeper to enter the Sunken Sanctum Party Quest (Lv. 28–40, solo or party) and defeat the Abyssal Archlich.',
        objectiveLabel: 'Complete the Sunken Sanctum Party Quest (via Lyra)',
        objective: {
          kind: 'complete_pq',
          pqId: 'sunken_sanctum',
          count: 1,
          targetName: 'Sunken Sanctum PQ'
        }
      },
      {
        id: 'report_lyra_msq',
        journalEntry:
          'The Abyssal Archlich has fallen and the Sunken Sanctum is cleared! I should return to Lyra the Gatekeeper to claim my reward.',
        objectiveLabel: 'Return to Lyra the Gatekeeper in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Ch. 6] Claim Crypt Champion Ring from Lyra',
          npcReply:
            'Incredible! You purged the Sunken Catacombs and brought down the Abyssal Archlich inside the Sunken Sanctum. Accept this Crypt Guardian Ring — your Class Master and the southern Ashen Ruins await!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 1250,
      xp: 12500,
      items: [
        { templateId: 'pq_guardian_ring', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 5 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: [
        '3 Quest Points & 12,500 Hero XP',
        'Rare Crypt Guardian Ring (PQ Champion Ring)',
        '5× Starlight Stone, 1× Warding Charm & 1,250 Gold'
      ]
    },
    completionSummary:
      'You purged the Sunken Catacombs, conquered the Sunken Sanctum Party Quest, and earned the Crypt Guardian Ring!'
  },

  quest_line_and_lure: {
    id: 'quest_line_and_lure',
    order: 1,
    name: 'Line & Lure',
    difficulty: 'novice',
    category: 'skilling',
    questPoints: 1,
    shortSummary: 'Recover Old Barnaby’s lost brass lures from Whispering Meadows slimes to earn your Angler’s Guild Ash Fishing Pole and unlock his full tackle shop.',
    startNpcId: 'npc_angler',
    startNpcName: 'Old Barnaby the Angler',
    startZoneId: 'mirrorlake',
    startLocationHint: 'Mirrorlake Shores (East Shore)',
    startHint: 'I can start this quest by speaking to Old Barnaby the Angler on the eastern shore of Mirrorlake Shores (west of Valenhold).',
    requirements: {},
    acceptDialogue: {
      greeting:
        "Thinking of earning your full Angler's Guild charter on Mirrorlake? I'd rig you a proper Ash Fishing Pole right now, only a pack of meadow slimes crept onto my drying rack last night and gulped down half my brass spoons—and my last spool of linen line went brittle in the frost.",
      acceptLabel: 'Start Quest: Line & Lure',
      acceptedReply:
        'Good lad! Clear out 12 Emerald Slimes in Whispering Meadows to dig my brass lures back out, then stop by Bram in Valenhold for fresh waxed twine.'
    },
    stages: [
      {
        id: 'slimes',
        journalEntry:
          'Old Barnaby asked me to clear out 12 Emerald Slimes in Whispering Meadows (east of Valenhold) to recover his swallowed brass lures.',
        objectiveLabel: 'Defeat 12 Emerald Slimes in Whispering Meadows',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'emerald_slime',
          zoneId: 'meadows',
          count: 12,
          targetName: 'Emerald Slimes'
        }
      },
      {
        id: 'bram_line',
        journalEntry:
          'I recovered Barnaby’s brass lures! Next, I should speak with Bram the Quartermaster in Valenhold Haven for a spool of waxed fishing line.',
        objectiveLabel: 'Get Waxed Fishing Line from Bram the Quartermaster (Valenhold)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_merchant',
          buttonLabel: '[Line & Lure] Ask Bram for Barnaby’s Waxed Twine',
          npcReply:
            'Barnaby snapped another line? Haha—here, take a spool of my finest waxed twine on the house. Tell the old sea dog to save me a perch!'
        }
      },
      {
        id: 'barnaby_return',
        journalEntry:
          'Bram gave me a spool of waxed twine. I should return to Old Barnaby the Angler at Mirrorlake Shores to assemble my Ash Fishing Pole.',
        objectiveLabel: 'Return to Old Barnaby at Mirrorlake Shores',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_angler',
          buttonLabel: '[Line & Lure] Hand Barnaby the Brass Lures & Waxed Twine',
          npcReply:
            'Fine work! With those lures and Bram’s twine, this Guild-grade Ash Fishing Pole is yours—and my full angling shop of Nets, Fly Rods, Spears, and Harpoons is now open whenever your Fishing climbs!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 110,
      xp: 650,
      skillXp: { fishing: 85 },
      items: [{ templateId: 'wooden_fishing_pole', quantity: 1 }],
      unlocks: ['fishing_poles'],
      summaryLines: [
        '1 Quest Point & 650 Hero XP',
        "Ash Fishing Pole (Angler's Guild Rod)",
        'Unlocks Barnaby’s Full Tackle Shop (Nets, Rods, Fly Rods & Spears)',
        '85 Fishing XP & 110 Gold'
      ]
    },
    completionSummary:
      'You recovered Old Barnaby’s brass lures, fetched waxed twine from Bram, and earned your Guild-grade Ash Fishing Pole—unlocking Barnaby’s full tackle shop across the realm!'
  },

  quest_woodsmans_edge: {
    id: 'quest_woodsmans_edge',
    order: 2,
    name: "The Woodsman's Edge",
    difficulty: 'novice',
    category: 'skilling',
    questPoints: 1,
    shortSummary: 'Commission a tempered iron head from Orin and harvest 6 spools of Briar Spider Silk to bind your Timber Guild Iron Hatchet and unlock higher-tier axes.',
    startNpcId: 'npc_woodsman',
    startNpcName: 'Forester Rowan',
    startZoneId: 'whisperwood',
    startLocationHint: 'Whisperwood Grove (Central Camp)',
    startHint: 'I can start this quest by speaking to Forester Rowan at the central camp in Whisperwood Grove (north-east of Valenhold).',
    requirements: {},
    acceptDialogue: {
      greeting:
        "A light field hatchet handles soft oak, sure—but deep Whisperwood hardwood splits light iron clean in two. If you want a real Timber Guild Iron Hatchet and access to Steel & Runic axes, ask Orin to quench a proper iron wedge first.",
      acceptLabel: "Start Quest: The Woodsman's Edge",
      acceptedReply:
        'Head down to Orin’s Smithy in Valenhold first—tell him Rowan needs one of his high-carbon hatchet wedges.'
    },
    stages: [
      {
        id: 'orin_head',
        journalEntry:
          'Forester Rowan sent me to speak with Orin the Forgemaster inside Orin’s Smithy in Valenhold about forging a tempered hatchet head.',
        objectiveLabel: "Speak to Orin inside Orin's Smithy (Valenhold)",
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_blacksmith',
          buttonLabel: "[Woodsman's Edge] Request a Tempered Hatchet Head for Rowan",
          npcReply:
            "Rowan's sending fresh timber hands again? Good—I kept an iron wedge cooling in the oil trough just for him. One catch: bare ash slips straight out of sweaty palms. Bring Rowan 6 spools of Briar Spider Silk from Lv.5 Timber Beetles in Whisperwood Grove or Briar Spiders in Briarwood Thicket so he can whip-wrap the grip tight."
        }
      },
      {
        id: 'rowan_return',
        journalEntry:
          'Orin gave me the tempered iron hatchet head, but the ash handle needs tough grip wrapping. I should gather 6 spools of Briar Spider Silk (dropped by Lv.5 Timber Beetles right in Whisperwood Grove, or Briar Spiders in Briarwood Thicket / Spider Hollow) and bring them to Forester Rowan.',
        objectiveLabel: 'Deliver 6 Briar Spider Silk to Forester Rowan (Whisperwood)',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_woodsman',
          itemTemplateId: 'spider_silk_spool',
          count: 6,
          consume: true,
          buttonLabel: "[Woodsman's Edge] Deliver 6 Briar Spider Silk & Hatchet Head to Rowan",
          missingHint:
            'Gather 6× Briar Spider Silk from Timber Beetles in Whisperwood Grove (Lv.5) or Briar Spiders in Briarwood Thicket / Spider Hollow—extra spools also craft bows, rods & armor!',
          npcReply:
            'Now THAT is silk worth its weight in iron—tacky in rain, smooth in dry air, and every bowyer and angler in Valenhold begs for spare spools! Take this Iron Hatchet and welcome to the Timber Guild.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 165,
      xp: 1400,
      skillXp: { woodcutting: 95 },
      items: [{ templateId: 'iron_hatchet', quantity: 1 }],
      unlocks: ['woodcutting_axes'],
      summaryLines: [
        '1 Quest Point & 1,400 Hero XP',
        'Iron Hatchet (Timber Guild Axe)',
        'Unlocks Rowan’s Timber Guild Axes (Steel, Runic & Starlight)',
        '95 Woodcutting XP & 165 Gold'
      ]
    },
    completionSummary:
      'With Orin’s tempered steel and 6 spools of real Briar Spider Silk, Forester Rowan bound your Timber Guild Iron Hatchet—unlocking Rowan’s full line of Timber Guild axes!'
  },

  quest_starlight_cove: {
    id: 'quest_starlight_cove',
    order: 3,
    name: 'Lantern of Starlight Cove',
    difficulty: 'intermediate',
    category: 'exploration',
    questPoints: 2,
    shortSummary:
      'Combine fishing, woodcutting, and campfire cooking to rekindle the sealed Moonlit Crossing on Mirrorlake’s South Pier.',
    startNpcId: 'npc_healer',
    startNpcName: 'Sister Elara',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven (Sanctuary)',
    startHint:
      'Speak to Sister Elara in Valenhold Haven once you reach Fishing & Woodcutting Lv. 5 and complete "The Silent Bell of Mirrorlake".',
    requirements: {
      skills: { fishing: 5, woodcutting: 5 },
      completedQuests: ['quest_osrs_silent_bell']
    },
    acceptDialogue: {
      greeting:
        'Now that you wield both rod and axe, listen closely: the ancient crossing on Mirrorlake’s southern pier leads to Starlight Cove—a secluded twilight sanctuary. Its lantern only awakens for a true hearth offering cooked by your own hands.',
      acceptLabel: 'Start Quest: Lantern of Starlight Cove',
      acceptedReply:
        'Catch a Silver Perch, chop fresh Oak Timber, grill them together over any campfire hearth, and bring the warm dish back to me.'
    },
    stages: [
      {
        id: 'catch_perch',
        journalEntry:
          'Sister Elara told me of the sealed crossing to Starlight Cove. First, I must catch a Raw Silver Perch from Mirrorlake Shores or the Village Pond.',
        objectiveLabel: 'Catch a Raw Silver Perch',
        objective: {
          kind: 'gather_fish',
          fishTemplateId: 'raw_perch',
          count: 1,
          targetName: 'Raw Silver Perch'
        }
      },
      {
        id: 'chop_oak',
        journalEntry:
          'I caught a fresh Silver Perch. Next, I need to chop an Oak Log in Whisperwood Grove to kindle a cooking fire.',
        objectiveLabel: 'Chop an Oak Log in Whisperwood Grove',
        objective: {
          kind: 'chop_tree',
          logTemplateId: 'oak_log',
          count: 1,
          targetName: 'Oak Log'
        }
      },
      {
        id: 'cook_perch',
        journalEntry:
          'With both Silver Perch and Oak Timber gathered, I should cook Grilled Silver Perch at any Campfire Hearth.',
        objectiveLabel: 'Cook Grilled Silver Perch at a Campfire Hearth',
        objective: {
          kind: 'cook_recipe',
          recipeId: 'cook_grilled_perch',
          outputTemplateId: 'grilled_perch',
          count: 1,
          targetName: 'Grilled Silver Perch'
        }
      },
      {
        id: 'deliver_perch',
        journalEntry:
          'My Grilled Silver Perch is freshly cooked and steaming! I should deliver it to Sister Elara in Valenhold Haven to rekindle the Moonlit Crossing.',
        objectiveLabel: 'Deliver Grilled Silver Perch to Sister Elara (Valenhold)',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_healer',
          itemTemplateId: 'grilled_perch',
          count: 1,
          consume: true,
          buttonLabel: '[Lantern of Starlight Cove] Offer Grilled Silver Perch to Sister Elara',
          missingHint: 'You need 1× Grilled Silver Perch in your Bag to make the hearth offering.',
          npcReply:
            'The warmth of your craft stirs the old ward! Look—the Moonlit Crossing on Mirrorlake’s southern pier now shines open. Starlight Cove awaits you!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 210,
      xp: 1100,
      skillXp: { cooking: 140 },
      items: [{ templateId: 'seared_trout', quantity: 2 }],
      unlocks: ['zone_starlight_cove'],
      summaryLines: [
        '2 Quest Points & 1,100 Hero XP',
        'Unlocks Starlight Cove (Mirrorlake South Pier Portal)',
        '2× Seared Brook Trout (bindable to Q / E)',
        '140 Cooking XP & 210 Gold'
      ]
    },
    completionSummary:
      'Your hearth offering rekindled the Moonlit Crossing! The sealed portal on Mirrorlake Shores’ southern pier now opens to Starlight Cove—home to deep-water pools, Elderwood groves, and the Starlight Hearth.'
  },

  quest_pick_and_spark: {
    id: 'quest_pick_and_spark',
    order: 4,
    name: 'Pick & Spark',
    difficulty: 'novice',
    category: 'skilling',
    questPoints: 1,
    shortSummary: 'Help Master Miner Torin forge a heavy Guild Quarry Pickaxe with Orin’s bronze head and 5 Timberwolf Pelts to unlock Iron, Mithril, and Starlight picks.',
    startNpcId: 'npc_miner',
    startNpcName: 'Master Miner Torin',
    startZoneId: 'ironpeak',
    startLocationHint: 'Ironpeak Quarry (Central Furnace)',
    startHint: 'I can start this quest by speaking to Master Miner Torin in Ironpeak Quarry (north-west of Valenhold).',
    requirements: {},
    acceptDialogue: {
      greeting:
        'Ready to graduate to full Ironpeak Guild steel, eh? A stubborn iron shelf snapped two of my spare picks clean through this week. Fetch a heavy quenched head from Orin and wolf-hide wraps for the haft, and a Guild Bronze Pickaxe plus my full quarry outfitter stock are yours.',
      acceptLabel: 'Start Quest: Pick & Spark',
      acceptedReply:
        'Start south at Orin’s Smithy in Valenhold—tell him Torin needs his heavy quarry temper.'
    },
    stages: [
      {
        id: 'orin_pickhead',
        journalEntry:
          'Master Miner Torin asked me to fetch a quenched bronze pick head from Orin the Forgemaster inside Orin’s Smithy in Valenhold.',
        objectiveLabel: "Ask Orin for a Quenched Pick Head (Orin's Smithy)",
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_blacksmith',
          buttonLabel: '[Pick & Spark] Request Torin’s Quenched Pick Head',
          npcReply:
            'Torin sheared another pick on the iron shelves? Hah—I pour them double-thick just for him. Take this bronze head, and bring Torin 5 Timberwolf Pelts from Lv.8 Cavern Swoopers in Ironpeak or Timber Wolves in Briarwood Thicket so the shock won’t splinter his hickory handle.'
        }
      },
      {
        id: 'torin_return',
        journalEntry:
          'Orin forged the bronze pick head! Now I should gather 5 Timberwolf Pelts (dropped by Lv.8 Cavern Swoopers in Ironpeak / Collapsed Mine Pocket or Timber Wolves in Briarwood Thicket) and deliver them to Master Miner Torin in Ironpeak Quarry.',
        objectiveLabel: 'Deliver 5 Timberwolf Pelts to Master Miner Torin (Ironpeak)',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_miner',
          itemTemplateId: 'timberwolf_pelt',
          count: 5,
          consume: true,
          buttonLabel: '[Pick & Spark] Deliver 5 Timberwolf Pelts & Pick Head to Torin',
          missingHint:
            'Gather 5× Timberwolf Pelt from Cavern Swoopers in Ironpeak (Lv.8) or Timber Wolves in Briarwood Thicket—extra pelts also craft Timberwolf Cloaks & Briarstalker armor!',
          npcReply:
            'Thick winter pelts and Orin’s heavy bronze—sturdy as mountain granite! Here is your Guild Bronze Pickaxe, and my quarry outfitter stock of Iron, Mithril, and Starlight picks is open whenever your Mining climbs!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 185,
      xp: 1600,
      skillXp: { mining: 95, smithing: 65 },
      items: [{ templateId: 'bronze_pickaxe', quantity: 1 }],
      unlocks: ['mining_picks'],
      summaryLines: [
        '1 Quest Point & 1,600 Hero XP',
        'Bronze Pickaxe (Quarry Guild Pick)',
        'Unlocks Torin’s Outfitter Pickaxes (Iron, Mithril & Starlight)',
        '95 Mining XP, 65 Smithing XP & 185 Gold'
      ]
    },
    completionSummary:
      'You assembled a Guild Bronze Pickaxe with Orin’s tempered head and 5 Timberwolf Pelts—unlocking Torin’s full line of Iron, Mithril, and Starlight pickaxes across Ironpeak Quarry!'
  },

  quest_herbalist_mortar: {
    id: 'quest_herbalist_mortar',
    order: 5,
    name: "Apothecary's Mortar",
    difficulty: 'novice',
    length: 'short',
    category: 'skilling',
    storyLine: 'side',
    questPoints: 1,
    shortSummary:
      'Forage wild Sunleaf Herbs and brew your first Elixir of Might at the Sanctuary Alchemy Cauldron with Herbalist Maren to unlock Herblore.',
    startNpcId: 'npc_herbalist_maren',
    startNpcName: 'Herbalist Maren',
    startZoneId: 'valenhold_sanctuary',
    startLocationHint: 'Valenhold Sanctuary & Apothecary (North Plaza)',
    startHint: 'Speak to Herbalist Maren inside Valenhold Sanctuary & Apothecary to unlock Herblore.',
    requirements: {},
    onAcceptItems: [{ templateId: 'bronze_shears', quantity: 1, slotIntoToolBelt: true }],
    acceptDialogue: {
      greeting:
        'My copper cauldron is simmering again! Wild Sunleaf Herbs grow right in Valenhold Haven and out in Whispering Meadows. Ready to unlock Herblore and brew your first battle elixir?',
      acceptLabel: "Start Quest: Apothecary's Mortar",
      acceptedReply:
        "I've clipped Bronze Shears onto your Tool Belt! Forage 2 Sunleaf Herbs from the green herb patches in Valenhold Haven or Whispering Meadows, then brew an Elixir of Might at my Alchemy Cauldron right here."
    },
    stages: [
      {
        id: 'forage_sunleaf',
        journalEntry:
          'Herbalist Maren gave me Bronze Shears and asked me to forage 2 Sunleaf Herbs from the green herb patches in Valenhold Haven or Whispering Meadows.',
        objectiveLabel: 'Forage 2 Sunleaf Herbs',
        objective: {
          kind: 'gather_herb',
          herbTemplateId: 'sunleaf_herb',
          count: 2,
          targetName: 'Sunleaf Herbs'
        }
      },
      {
        id: 'brew_might',
        journalEntry:
          'I gathered fresh Sunleaf Herbs. Next, I should brew an Elixir of Might at the Alchemy Cauldron inside Valenhold Sanctuary.',
        objectiveLabel: 'Brew 1 Elixir of Might at an Alchemy Cauldron',
        objective: {
          kind: 'brew_elixir',
          recipeId: 'brew_elixir_might',
          outputTemplateId: 'elixir_might',
          count: 1,
          targetName: 'Elixir of Might'
        }
      },
      {
        id: 'bram_return',
        journalEntry:
          'My Elixir of Might is brewed and glowing! I should return to Herbalist Maren inside Valenhold Sanctuary.',
        objectiveLabel: 'Return to Herbalist Maren in Valenhold Sanctuary',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_herbalist_maren',
          buttonLabel: "[Apothecary's Mortar] Present the Freshly Brewed Elixir",
          npcReply:
            'Pure golden clarity! Herblore is now unlocked—take these Scholar Elixirs (+25% XP) and Sapphire Mana Potions for your adventures!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 90,
      xp: 650,
      skillXp: { herblore: 95 },
      items: [
        { templateId: 'elixir_scholar', quantity: 2 },
        { templateId: 'mana_potion', quantity: 3 }
      ],
      unlocks: ['skill_herblore'],
      summaryLines: [
        'Unlocks Skill: Herblore (Foraging & Alchemy Cauldron)',
        '1 Quest Point & 650 Hero XP',
        '+95 Herblore XP & 90 Gold',
        '2× Elixir of the Scholar (+25% All XP!) & 3× Sapphire Potion'
      ]
    },
    completionSummary:
      'You mastered the basics of Herblore at the Valenhold Sanctuary Apothecary, unlocking Herblore and earning Scholar Elixirs from Herbalist Maren!'
  },

  quest_runic_attunement: {
    id: 'quest_runic_attunement',
    order: 11.2,
    name: 'Sparks of the Leyline',
    difficulty: 'intermediate',
    length: 'short',
    category: 'skilling',
    storyLine: 'side',
    questPoints: 2,
    shortSummary:
      'At Level 40+, answer Vanguard Marshal Kaelen’s call in Ashen Ruins, return to Era 1 Ironpeak Foothills to harvest 3 raw Rune Essence from glowing monoliths, and attune your first enchantment at the Valenhold Wizard Tower with Archmage Selene to unlock Enchanting.',
    startNpcId: 'npc_kaelen',
    startNpcName: 'Vanguard Marshal Kaelen',
    startZoneId: 'ruins',
    startLocationHint: 'Ashen Ruins (Era 3 · Returns to Ironpeak & Valenhold)',
    startHint: 'At Lv. 40+, speak to Vanguard Marshal Kaelen in Ashen Ruins to unlock Enchanting.',
    requirements: { minLevel: 40 },
    acceptDialogue: {
      greeting:
        'Ashen Citadel’s molten strikes shred plain steel, hero! Every class—Knight, Bowman, and Wizard—needs Enchanting for shielding Hearth Wards, Waystone travel runes, imbued staves, and weapon sigils. Ready to learn the leyline craft?',
      acceptLabel: 'Start Quest: Sparks of the Leyline',
      acceptedReply:
        'Return north to Heartland’s Ironpeak Foothills and harvest 3 raw Rune Essence from the glowing Rune Essence Monoliths—the purest leyline veins in the realm still hum there! Then bring them to Archmage Selene’s Arcane Altar inside the Valenhold Wizard Tower to attune your first enchantment.'
    },
    stages: [
      {
        id: 'gather_rune_essence_intro',
        journalEntry:
          'Vanguard Marshal Kaelen sent me back to Era 1 Ironpeak Foothills to harvest 3 raw Rune Essence from the glowing Rune Essence Monoliths.',
        objectiveLabel: 'Harvest 3 Rune Essence from Rune Essence Monoliths (Ironpeak)',
        objective: {
          kind: 'gather_essence',
          essenceTemplateId: 'rune_essence',
          count: 3,
          targetName: 'Rune Essence'
        }
      },
      {
        id: 'craft_first_rune_intro',
        journalEntry:
          'I gathered raw Rune Essence from Ironpeak! Return to the Arcane Altar inside the Valenhold Wizard Tower and complete 1 enchantment.',
        objectiveLabel: 'Enchant 1 Rune at Valenhold Wizard Tower Arcane Altar',
        objective: {
          kind: 'craft_rune',
          count: 1,
          targetName: 'Enchanted Rune'
        }
      },
      {
        id: 'report_elara_runes',
        journalEntry:
          'My first enchantment resonates with steady starlight! Report to Archmage Selene inside the Valenhold Wizard Tower.',
        objectiveLabel: 'Speak to Archmage Selene in Valenhold Wizard Tower',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_wizard',
          buttonLabel: '[Sparks of the Leyline] Present Kaelen’s dispatch & your enchantment',
          npcReply:
            'Marshal Kaelen knew right where to send you—Ironpeak’s monoliths still hold the clearest resonance in Lutik! Enchanting is now unlocked—keep these Hearth Ward Runes (+8 DEF & 55 Shield!) and Waystone Runes for the Ashen warfront!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 420,
      xp: 4200,
      skillXp: { runecrafting: 220 },
      items: [
        { templateId: 'hearth_ward_rune', quantity: 2 },
        { templateId: 'waystone_rune', quantity: 2 }
      ],
      unlocks: ['skill_runecrafting'],
      summaryLines: [
        'Unlocks Skill: Enchanting (Era 3 · Wards, Scrolls, Staves & Imbues)',
        '2 Quest Points & 4,200 Hero XP',
        '+220 Enchanting XP & 420 Gold',
        '2× Hearth Ward Rune (+8 DEF & 55 Shield!) & 2× Waystone Rune'
      ]
    },
    completionSummary:
      'You answered Marshal Kaelen’s call in Ashen Ruins, returned to Ironpeak Foothills for Rune Essence, and completed your first enchantment at the Valenhold Wizard Tower, unlocking Enchanting!'
  },

  quest_unlock_crafting: {
    id: 'quest_unlock_crafting',
    order: 5.2,
    name: 'A Cut Above',
    difficulty: 'novice',
    length: 'short',
    category: 'skilling',
    storyLine: 'side',
    questPoints: 1,
    shortSummary:
      'Cut your first Sapphire at the Jeweler & Crafting Bench inside Valenhold General Store with Clerk Pippa to unlock Crafting.',
    startNpcId: 'npc_shop_pippa',
    startNpcName: 'Clerk Pippa',
    startZoneId: 'valenhold_shop',
    startLocationHint: 'Valenhold General Store (East Market)',
    startHint: 'Speak to Clerk Pippa inside the Valenhold General Store to unlock Crafting.',
    requirements: {},
    onAcceptItems: [{ templateId: 'uncut_sapphire', quantity: 1 }],
    acceptDialogue: {
      greeting:
        'See our Jeweler & Crafting Bench over on the east wall? Every class equips gem-cut Rings, Necklaces, and tailored Cloaks—want to learn Crafting right now?',
      acceptLabel: 'Start Quest: A Cut Above',
      acceptedReply:
        'Take this Uncut Sapphire on the house! Step over to our Jeweler Bench on the east wall, cut it into a gleaming Cut Sapphire, and show me your handiwork!'
    },
    stages: [
      {
        id: 'cut_first_sapphire',
        journalEntry:
          'Clerk Pippa handed me an Uncut Sapphire. I should step over to the Jeweler & Crafting Bench inside the General Store and cut 1 Sapphire.',
        objectiveLabel: 'Cut 1 Sapphire at the Jeweler & Crafting Bench',
        objective: {
          kind: 'craft_item',
          recipeId: 'craft_cut_sapphire',
          outputTemplateId: 'cut_sapphire',
          count: 1,
          targetName: 'Cut Sapphire'
        }
      },
      {
        id: 'report_pippa_crafting',
        journalEntry:
          'My Cut Sapphire gleams with clean facets! I should show Clerk Pippa inside the Valenhold General Store.',
        objectiveLabel: 'Return to Clerk Pippa in Valenhold General Store',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_shop_pippa',
          buttonLabel: '[A Cut Above] Show Clerk Pippa your Cut Sapphire',
          npcReply:
            'Crisp facets and zero clouding! Crafting is officially unlocked—take this Uncut Ruby and Bronze Bar to craft your first piece of jewelry next!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 110,
      xp: 600,
      skillXp: { crafting: 95 },
      items: [
        { templateId: 'uncut_ruby', quantity: 1 },
        { templateId: 'bronze_bar', quantity: 1 }
      ],
      unlocks: ['skill_crafting'],
      summaryLines: [
        'Unlocks Skill: Crafting (Gem Cutting, Rings, Amulets & Cloaks)',
        '1 Quest Point & 600 Hero XP',
        '+95 Crafting XP & 110 Gold',
        '1× Uncut Ruby & 1× Bronze Bar'
      ]
    },
    completionSummary:
      'You cut your first Sapphire at the Valenhold General Store Jeweler Bench for Clerk Pippa, unlocking Crafting!'
  },

  quest_unlock_wayfaring: {
    id: 'quest_unlock_wayfaring',
    order: 5.3,
    name: 'Stride of the Heartland',
    difficulty: 'novice',
    length: 'short',
    category: 'skilling',
    storyLine: 'side',
    questPoints: 1,
    shortSummary:
      "Complete one 3-post lap of the Heartland Runner's Trail in West Meadows for Lyra the Gatekeeper to unlock Wayfaring.",
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven (North Plaza)',
    startHint: 'Speak to Lyra the Gatekeeper in Valenhold Haven Plaza to unlock Wayfaring.',
    requirements: {},
    acceptDialogue: {
      greeting:
        "We set up the Heartland Runner's Trail just outside in West Meadows so adventurers can master regional shortcuts and earn permanent Movement Speed & Dash Cooldown Reduction. Ready to unlock Wayfaring?",
      acceptLabel: 'Start Quest: Stride of the Heartland',
      acceptedReply:
        "Step east into West Meadows and vault all 3 Heartland Trail Posts in order (I → II → III) to finish a full lap, then report back to me!"
    },
    stages: [
      {
        id: 'run_heartland_lap',
        journalEntry:
          "Lyra the Gatekeeper challenged me to run 1 full lap of the Heartland Runner's Trail (Trail Posts I → II → III) in West Meadows.",
        objectiveLabel: "Complete 1 lap of the Heartland Runner's Trail (West Meadows)",
        objective: {
          kind: 'wayfaring_lap',
          zoneId: 'meadows',
          count: 1,
          targetName: "Heartland Runner's Trail Lap"
        }
      },
      {
        id: 'report_lyra_wayfaring',
        journalEntry:
          "I completed a full lap of the Heartland Runner's Trail! Return to Lyra the Gatekeeper in Valenhold Haven Plaza.",
        objectiveLabel: 'Return to Lyra the Gatekeeper in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Stride of the Heartland] Report your finished trail lap',
          npcReply:
            "Fast, clean stride! Wayfaring is officially unlocked—take these Wayfarer's Marks and watch for trail shortcuts across every region!"
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 110,
      xp: 650,
      skillXp: { wayfaring: 110 },
      items: [{ templateId: 'wayfarer_mark', quantity: 2 }],
      unlocks: ['skill_wayfaring'],
      summaryLines: [
        'Unlocks Skill: Wayfaring (Trail Circuits, Shortcuts & Move Speed)',
        '1 Quest Point & 650 Hero XP',
        '+110 Wayfaring XP & 110 Gold',
        "2× Wayfarer's Mark"
      ]
    },
    completionSummary:
      "You completed a full lap of the Heartland Runner's Trail in West Meadows for Lyra the Gatekeeper, unlocking Wayfaring!"
  },

  quest_unlock_farming: {
    id: 'quest_unlock_farming',
    order: 5.4,
    name: 'First Furrow',
    difficulty: 'novice',
    length: 'short',
    category: 'skilling',
    storyLine: 'side',
    questPoints: 1,
    shortSummary:
      "Plant and harvest Golden Wheat in Valenhold's Southwest Homestead Quarter for Bram the Quartermaster to unlock Farming.",
    startNpcId: 'npc_merchant',
    startNpcName: 'Bram the Quartermaster',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven (Market Square)',
    startHint: 'Speak to Bram the Quartermaster in Valenhold Haven Market Square to unlock Farming.',
    requirements: {},
    onAcceptItems: [{ templateId: 'wheat_seed', quantity: 2 }],
    acceptDialogue: {
      greeting:
        "Have you seen the personal Garden Plots in Valenhold's Southwest Homestead Quarter? Crops grow in real time—even offline—supplying Cooking, Herblore, and Ranch feed. Want to unlock Farming?",
      acceptLabel: 'Start Quest: First Furrow',
      acceptedReply:
        'Take these 2 Golden Wheat Seeds! Walk southwest to the Homestead Garden Plots, plant Golden Wheat, harvest it once ripe (45s—water it to grow even faster!), and report back!'
    },
    stages: [
      {
        id: 'plant_golden_wheat',
        journalEntry:
          "Bram the Quartermaster handed me 2 Golden Wheat Seeds. I should plant Golden Wheat in a Homestead Garden Plot in Valenhold's SW Homestead Quarter.",
        objectiveLabel: 'Plant Golden Wheat in a Homestead Garden Plot',
        objective: {
          kind: 'farm_plant',
          seedTemplateId: 'wheat_seed',
          count: 1,
          targetName: 'Golden Wheat'
        }
      },
      {
        id: 'harvest_golden_wheat',
        journalEntry:
          'My Golden Wheat is growing in the Homestead Garden! Water it to speed growth, then harvest 1 ripe Golden Wheat plot.',
        objectiveLabel: 'Harvest 1 ripe Golden Wheat crop (45s)',
        objective: {
          kind: 'farm_harvest',
          cropTemplateId: 'golden_wheat',
          count: 1,
          targetName: 'Golden Wheat'
        }
      },
      {
        id: 'report_bram_farming',
        journalEntry:
          'I harvested my first bundle of Golden Wheat! Return to Bram the Quartermaster in Valenhold Haven Market Square.',
        objectiveLabel: 'Return to Bram the Quartermaster in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_merchant',
          buttonLabel: '[First Furrow] Show Bram your Golden Wheat harvest',
          npcReply:
            'Plump golden sheaves! Farming is officially unlocked—take these extra Sunberry and Wheat seeds to keep your Homestead Plots thriving!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 100,
      xp: 650,
      skillXp: { farming: 105 },
      items: [
        { templateId: 'sunberry_seed', quantity: 2 },
        { templateId: 'wheat_seed', quantity: 2 }
      ],
      unlocks: ['skill_farming'],
      summaryLines: [
        'Unlocks Skill: Farming (Personal Homestead Plots & Crops)',
        '1 Quest Point & 650 Hero XP',
        '+105 Farming XP & 100 Gold',
        '2× Sunberry Seeds & 2× Golden Wheat Seeds'
      ]
    },
    completionSummary:
      "You planted and harvested Golden Wheat in Valenhold's SW Homestead Quarter for Bram the Quartermaster, unlocking Farming!"
  },

  quest_unlock_ranching: {
    id: 'quest_unlock_ranching',
    order: 9.2,
    name: 'Cozy Pastures',
    difficulty: 'intermediate',
    length: 'short',
    category: 'skilling',
    storyLine: 'side',
    questPoints: 2,
    shortSummary:
      "At Level 20+, return to Keeper Willow inside Valenhold's Pet Sanctuary to unlock Valenhold's Southwest Homestead Pastures and adopt & feed a Meadow Hen Flock.",
    startNpcId: 'npc_pet_keeper',
    startNpcName: 'Keeper Willow',
    startZoneId: 'valenhold_pet_sanctuary',
    startLocationHint: 'Valenhold Pet Sanctuary (Return at Lv. 20+)',
    startHint: 'At Lv. 20+, return to Keeper Willow inside the Valenhold Pet Sanctuary to unlock Ranching.',
    requirements: { minLevel: 20 },
    onAcceptItems: [{ templateId: 'ranch_feed', quantity: 2 }],
    acceptDialogue: {
      greeting:
        "Welcome back from the frontier, seasoned adventurer! Now that you've earned your spurs at Level 20+, Valenhold's sunny Southwest Homestead Pastures are ready for your own flock—never harmed, and they gladly share Farmfresh Eggs, Feathers, Wool, Milk & Honey. Ready to unlock Ranching?",
      acceptLabel: 'Start Quest: Cozy Pastures',
      acceptedReply:
        "Take 2 bags of Ranch Feed—and I've waived the 45g adoption fee for your first Meadow Hen Flock! Step down to a Homestead Pasture in SW Valenhold, adopt a Meadow Hen Flock, feed them, and come back to tell me!"
    },
    stages: [
      {
        id: 'adopt_meadow_hens',
        journalEntry:
          "Keeper Willow waived the adoption fee for my first Meadow Hen Flock! Head to a Homestead Pasture in Valenhold's SW Homestead Quarter and adopt a Meadow Hen Flock.",
        objectiveLabel: 'Adopt a Meadow Hen Flock at a Homestead Pasture (Fee Waived!)',
        objective: {
          kind: 'ranch_adopt',
          animalId: 'meadow_hen',
          count: 1,
          targetName: 'Meadow Hen Flock'
        }
      },
      {
        id: 'feed_meadow_hens',
        journalEntry:
          'My Meadow Hen Flock settled into the pasture! Feed them with Ranch Feed so they begin producing Farmfresh Eggs and Plume Feathers.',
        objectiveLabel: 'Feed your Meadow Hen Flock with Ranch Feed',
        objective: {
          kind: 'ranch_feed',
          animalId: 'meadow_hen',
          count: 1,
          targetName: 'Meadow Hen Flock'
        }
      },
      {
        id: 'report_willow_ranching',
        journalEntry:
          'My Meadow Hen Flock is fed and happy! Return to Keeper Willow inside the Valenhold Pet Sanctuary.',
        objectiveLabel: 'Return to Keeper Willow in Valenhold Pet Sanctuary',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pet_keeper',
          buttonLabel: '[Cozy Pastures] Tell Keeper Willow about your happy flock',
          npcReply:
            'They already adore you! Ranching is officially unlocked—take these extra bags of Ranch Feed and check back on your Valenhold pasture whenever you return from frontier expeditions!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 260,
      xp: 2200,
      skillXp: { ranching: 150 },
      items: [{ templateId: 'ranch_feed', quantity: 3 }],
      unlocks: ['skill_ranching'],
      summaryLines: [
        'Unlocks Skill: Ranching (Era 2 · Non-Violent Pastures, Eggs, Wool & Milk)',
        '2 Quest Points & 2,200 Hero XP',
        '+150 Ranching XP & 260 Gold',
        '3× Ranch Feed'
      ]
    },
    completionSummary:
      "You returned to Valenhold at Lv. 20+ and adopted a cheerful Meadow Hen Flock in the SW Homestead Quarter for Keeper Willow, unlocking Ranching!"
  },

  quest_unlock_slayer: {
    id: 'quest_unlock_slayer',
    order: 9.1,
    name: 'Mark of the Hunter',
    difficulty: 'intermediate',
    length: 'short',
    category: 'combat',
    storyLine: 'side',
    questPoints: 2,
    shortSummary:
      'At Level 20+, prove your frontier mettle for Scout Captain Dren in Goblin Outpost by clearing 5 Goblin Cutthroats, then bring his recommendation back to Vex the Slayer Master in Valenhold Haven to unlock Slayer.',
    startNpcId: 'npc_dren',
    startNpcName: 'Scout Captain Dren',
    startZoneId: 'goblin_outpost',
    startLocationHint: 'Goblin Outpost (Era 2 · Reports to Vex in Valenhold)',
    startHint: 'At Lv. 20+, speak to Scout Captain Dren in Goblin Outpost (Era 2) to unlock Slayer.',
    requirements: { minLevel: 20 },
    acceptDialogue: {
      greeting:
        "You made it past the Guarded Frontier Gate at Level 20+—good! Vex the Slayer Master back in Valenhold only inducts proven frontier hunters into the Slayer Guild. Clear 5 Goblin Cutthroats around my stockade and I'll sign your Slayer writ straight to Vex!",
      acceptLabel: 'Start Quest: Mark of the Hunter',
      acceptedReply:
        'Cut down 5 Goblin Cutthroats right here in Goblin Outpost, then carry my frontier mark back north to Vex the Slayer Master in Valenhold Haven!'
    },
    stages: [
      {
        id: 'hunt_meadow_slimes',
        journalEntry:
          'Scout Captain Dren in Goblin Outpost gave me my Slayer Guild initiation hunt: defeat 5 Goblin Cutthroats inside Goblin Outpost.',
        objectiveLabel: 'Defeat 5 Goblin Cutthroats in Goblin Outpost',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'goblin_cutthroat',
          zoneId: 'goblin_outpost',
          count: 5,
          targetName: 'Goblin Cutthroats'
        }
      },
      {
        id: 'report_vex_slayer',
        journalEntry:
          'I cleared 5 Goblin Cutthroats in Goblin Outpost and earned Captain Dren’s writ! Return north to Vex the Slayer Master in Valenhold Haven.',
        objectiveLabel: 'Bring Dren’s writ to Vex the Slayer Master in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_slayer',
          buttonLabel: '[Mark of the Hunter] Present Captain Dren’s Frontier Writ',
          npcReply:
            'Captain Dren’s seal and fresh cutthroat notches—that is the grit I wait for! Welcome to the Slayer Guild—Slayer is officially unlocked across Heartland and every frontier beyond!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 280,
      xp: 2400,
      skillXp: { slayer: 160 },
      items: [{ templateId: 'health_potion', quantity: 3 }],
      unlocks: ['skill_slayer'],
      summaryLines: [
        'Unlocks Skill: Slayer (Era 2 · Hunting Contracts, Streaks & Slayer Shop)',
        '2 Quest Points & 2,400 Hero XP',
        '+160 Slayer XP & 280 Gold',
        '3× Crimson Potion'
      ]
    },
    completionSummary:
      'You proved your mettle for Scout Captain Dren in Goblin Outpost and brought his writ back to Vex in Valenhold, unlocking Slayer contracts!'
  },

  quest_msq_ashen_vanguard: {
    id: 'quest_msq_ashen_vanguard',
    order: 5.5,
    name: 'March of the Ashen Vanguard',
    difficulty: 'intermediate',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Ch. 6.5',
    nextQuestId: 'quest_sands_of_compass',
    questPoints: 2,
    shortSummary:
      'Era 3 Warfront Storyline: rally with Vanguard Marshal Kaelen in Ashen Ruins, shatter the Orc Marauder vanguard, push into Ashen Citadel, and open the eastern gate to Sunscorched Dunes.',
    startNpcId: 'npc_kaelen',
    startNpcName: 'Vanguard Marshal Kaelen',
    startZoneId: 'ruins',
    startLocationHint: 'Ashen Ruins — Northern Vanguard Camp',
    startHint:
      'Travel south from Valenhold Haven into Ashen Ruins (Lv. 41–50) and speak to Vanguard Marshal Kaelen once you reach Level 42.',
    requirements: {
      minLevel: 42
    },
    acceptDialogue: {
      greeting:
        'Good steel arrives at last! Orc Marauders and Ember Imps have overrun Ashen Ruins, and Dreadblades hold Ashen Citadel to the south—cutting off our caravan road to Sunscorched Dunes. Will you spearhead the breakthrough?',
      acceptLabel: 'Begin Era 3 Story: March of the Ashen Vanguard',
      acceptedReply:
        'Break the Orc Marauders and Ember Imps here in Ashen Ruins first, then press south into Ashen Citadel and report back once the road east stands open!'
    },
    stages: [
      {
        id: 'clear_ruins_front',
        journalEntry:
          'Vanguard Marshal Kaelen asked me to push back 8 Orc Marauders or Ember Imps contesting the courtyard of Ashen Ruins.',
        objectiveLabel: 'Defeat 8 foes in Ashen Ruins',
        objective: {
          kind: 'kill_monster',
          zoneId: 'ruins',
          count: 8,
          targetName: 'Ashen Ruins Foes'
        }
      },
      {
        id: 'breach_ashen_citadel',
        journalEntry:
          'Ashen Ruins is steadied! Next I must march south into Ashen Citadel and defeat 6 Crypt Dreadblades or Ashen Golems blocking the eastern desert gate.',
        objectiveLabel: 'Defeat 6 foes in Ashen Citadel',
        objective: {
          kind: 'kill_monster',
          zoneId: 'ashen_citadel',
          count: 6,
          targetName: 'Ashen Citadel Vanguard'
        }
      },
      {
        id: 'report_kaelen_vanguard',
        journalEntry:
          'The Ashen Citadel blockade is broken and the eastern road to Sunscorched Dunes is clear! I should report back to Vanguard Marshal Kaelen in Ashen Ruins.',
        objectiveLabel: 'Return to Vanguard Marshal Kaelen in Ashen Ruins',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_kaelen',
          buttonLabel: '[Ashen Vanguard] Report Citadel Road Secured',
          npcReply:
            'Masterfully fought! Our desert couriers can ride east into Sunscorched Dunes once more. Take this Emberforged Titan Core and Vanguard cache—Lyra at Valenhold Guild Hall has urgent word from Nomad Sage Zahra!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1350,
      xp: 4800,
      skillXp: { smithing: 220 },
      items: [
        { templateId: 'ashen_titan_core', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: [
        '2 Quest Points & 4,800 Character XP',
        '1× Emberforged Titan Core (Forges Lv.56 Era 3 Masterworks!)',
        '4× Starlight Stone, 1× Warding Charm, 220 Smithing XP & 1,350 Gold'
      ]
    },
    completionSummary:
      'You broke the Ashen Ruins and Ashen Citadel blockade alongside Vanguard Marshal Kaelen, earning an Emberforged Titan Core and clearing the caravan pass to Sunscorched Dunes!'
  },

  quest_sands_of_compass: {
    id: 'quest_sands_of_compass',
    order: 6,
    name: 'Sands of the Compass',
    difficulty: 'intermediate',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Ch. 7',
    nextQuestId: 'quest_e4_ch1_oasis_sanctuary',
    questPoints: 2,
    shortSummary:
      'Chapter I of the Outer Realms saga: journey through Ashen Ruins and Ashen Citadel into the Sunscorched Dunes, aid Nomad Sage Zahra, and earn the Sunrunner Strider mount!',
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven (Guild Hall)',
    startHint:
      'I can begin Chapter I of the Outer Realms storyline by speaking to Lyra the Gatekeeper in northern Valenhold Haven once I reach Level 60.',
    requirements: {
      minLevel: 60
    },
    acceptDialogue: {
      greeting:
        'A desert courier arrived at dawn from beyond the Ashen Citadel! Nomad Sage Zahra reports that the Sunfire Compass of the Mirage Oasis has been fractured by Dune Scorpions and rogue Sand Djinns.',
      acceptLabel: 'Start Story Quest: Sands of the Compass',
      acceptedReply:
        'Travel south through Ashen Ruins and Ashen Citadel, then cross east into Sunscorched Dunes. Find Nomad Sage Zahra at the Mirage Oasis!'
    },
    stages: [
      {
        id: 'meet_zahra',
        journalEntry:
          'Lyra the Gatekeeper asked me to travel through Ashen Citadel into Sunscorched Dunes and meet Nomad Sage Zahra at the Mirage Oasis.',
        objectiveLabel: 'Speak to Nomad Sage Zahra in Sunscorched Dunes',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[Sands of the Compass] Report from Valenhold Guild Hall',
          npcReply:
            'Blessed be the breeze that brought you! Dune Scorpions stole the compass needle into the outer sands, and Sand Djinns guard the crystal bezel. Clear 3 Dune Scorpions first!'
        }
      },
      {
        id: 'kill_scorpions',
        journalEntry:
          'Nomad Sage Zahra sent me into the outer dunes to defeat 3 Dune Scorpions and recover the solar needle.',
        objectiveLabel: 'Defeat 3 Dune Scorpions in Sunscorched Dunes',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'dune_scorpion',
          zoneId: 'sunscorched_dunes',
          count: 3,
          targetName: 'Dune Scorpions'
        }
      },
      {
        id: 'kill_djinns',
        journalEntry:
          'I recovered the solar needle from the Dune Scorpions! Next, I must defeat 2 Sand Djinns to reclaim the crystal bezel.',
        objectiveLabel: 'Defeat 2 Sand Djinns in Sunscorched Dunes',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'sand_djinn',
          zoneId: 'sunscorched_dunes',
          count: 2,
          targetName: 'Sand Djinns'
        }
      },
      {
        id: 'return_zahra',
        journalEntry:
          'Both pieces of the Sunfire Compass are in my hands! I should return to Nomad Sage Zahra at the Mirage Oasis.',
        objectiveLabel: 'Return to Nomad Sage Zahra in Sunscorched Dunes',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[Sands of the Compass] Restore the Sunfire Compass',
          npcReply:
            'The compass aligns once more—pointing straight north toward the frozen crown of Frostpeak Summit! Take this Sunfire Compass Amulet and my swiftest Sunrunner Strider mount!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1650,
      xp: 6200,
      skillXp: { herblore: 260 },
      items: [{ templateId: 'sunfire_amulet', quantity: 1 }],
      rewardMountId: 'sand_strider',
      summaryLines: [
        '2 Quest Points & 6,200 Character XP',
        'Mount Unlocked: Sunrunner Strider (+40% Move Speed!)',
        'Epic Lv.66 Sunfire Compass Amulet',
        '260 Herblore XP & 1,650 Gold'
      ]
    },
    completionSummary:
      'You restored the Sunfire Compass for Nomad Sage Zahra, unlocking the swift Sunrunner Strider mount and pointing the way north to Frostpeak Summit!'
  },

  quest_crown_of_frostpeak: {
    id: 'quest_crown_of_frostpeak',
    order: 7,
    name: 'Crown of Frostpeak',
    difficulty: 'experienced',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Ch. 8',
    nextQuestId: 'quest_caldera_reckoning',
    questPoints: 3,
    shortSummary:
      'Chapter II of the Outer Realms saga: ascend to Frostpeak Summit, stand with Frostwarden Eirik against Glacier Wyrms, and claim the Epic Frostcrown Mantle.',
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes (Mirage Oasis)',
    startHint:
      'I can start Chapter II by speaking to Nomad Sage Zahra in Sunscorched Dunes at Level 80+ after completing "Sands of the Compass".',
    requirements: {
      minLevel: 80,
      completedQuests: ['quest_sands_of_compass']
    },
    acceptDialogue: {
      greeting:
        'Look at the Sunfire Compass—its needle trembles toward the northern peaks! A glacial storm gathers atop Frostpeak Summit. Frostwarden Eirik needs a champion to break the wyrm blockade and seal the alpine altar.',
      acceptLabel: 'Start Story Quest: Crown of Frostpeak',
      acceptedReply:
        'Climb north from Ironpeak Quarry up the alpine pass and speak to Frostwarden Eirik on Frostpeak Summit!'
    },
    stages: [
      {
        id: 'meet_eirik',
        journalEntry:
          'Nomad Sage Zahra sent me north via Ironpeak Quarry to Frostpeak Summit to meet Frostwarden Eirik at the Alpine Watch.',
        objectiveLabel: 'Speak to Frostwarden Eirik on Frostpeak Summit',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_eirik',
          buttonLabel: '[Crown of Frostpeak] Offer Aid from Zahra & Valenhold',
          npcReply:
            'Thank the aurora! Frost Yetis have smashed the outer cairns and Glacier Wyrms circle the peak. Push back 3 Frost Yetis first so our expedition can breathe!'
        }
      },
      {
        id: 'kill_yetis',
        journalEntry:
          'Frostwarden Eirik asked me to defeat 3 Frost Yetis across the snowfields of Frostpeak Summit.',
        objectiveLabel: 'Defeat 3 Frost Yetis on Frostpeak Summit',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'frost_yeti',
          zoneId: 'frostpeak_summit',
          count: 3,
          targetName: 'Frost Yetis'
        }
      },
      {
        id: 'kill_wyrms',
        journalEntry:
          'The Frost Yetis retreated! Next, I must defeat 2 Glacier Wyrms circling the frozen alpine lake.',
        objectiveLabel: 'Defeat 2 Glacier Wyrms on Frostpeak Summit',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'glacier_wyrm',
          zoneId: 'frostpeak_summit',
          count: 2,
          targetName: 'Glacier Wyrms'
        }
      },
      {
        id: 'attune_rune',
        journalEntry:
          'With the wyrms broken, I need to enchant a sigil at an Arcane Altar (such as the Frostpeak Arcane Altar or Valenhold Altar) to stabilize the summit beacon.',
        objectiveLabel: 'Enchant 1 recipe at any Arcane Altar',
        objective: {
          kind: 'craft_rune',
          count: 1,
          targetName: 'Arcane Enchantment'
        }
      },
      {
        id: 'return_eirik',
        journalEntry:
          'The summit rune resonates with clear starlight! I should return to Frostwarden Eirik to complete the expedition.',
        objectiveLabel: 'Return to Frostwarden Eirik on Frostpeak Summit',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_eirik',
          buttonLabel: '[Crown of Frostpeak] Ignite the Frostpeak Beacon',
          npcReply:
            'The aurora shines calm across the peaks! You have defended Valenhold from desert sands to alpine frost. Wear this Frostcrown Summit Mantle with pride, champion!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 2600,
      xp: 12400,
      skillXp: { runecrafting: 320, herblore: 260 },
      items: [
        { templateId: 'frostcrown_mantle', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: [
        '3 Quest Points & 12,400 Character XP',
        'Epic Lv.92 Frostcrown Summit Mantle (Cape)',
        '3× Starlight Stone & 1× Warding Charm',
        '320 Enchanting XP, 260 Herblore XP & 2,600 Gold'
      ]
    },
    completionSummary:
      'You broke the Frostpeak storm alongside Frostwarden Eirik, stabilizing the alpine Arcane Altar and earning the Epic Frostcrown Summit Mantle!'
  },

  quest_first_job_trial: {
    id: 'quest_first_job_trial',
    order: 0.35,
    name: 'First Job Trial — Proof of Mastery',
    category: 'story',
    difficulty: 'intermediate',
    length: 'medium',
    storyLine: 'side',
    questPoints: 2,
    startNpcId: 'npc_job_instructor',
    startNpcName: 'Valenhold Class Master',
    startZoneId: 'valenhold',
    startLocationHint: "Valenhold Haven — Knight's Fortress (SE), Arcane Tower (NE), or Archery Tower (SE)",
    startHint:
      "Enter your Class Master's hall in Valenhold at Level 10+: Sir Gareth's Fortress (SE), Archmage Selene's Arcane Tower (NE), or Huntmaster Cael's Archery Tower (SE).",
    shortSummary:
      'Prove your readiness across Briarwood Thicket and Ironpeak Deep Shafts to graduate from Beginner to 1st Job with a Rare class weapon & promotion.',
    requirements: {
      minLevel: 10
    },
    acceptDialogue: {
      greeting:
        'You have reached Level 10 and outgrown your Beginner training gear! Step into your 1st Job trial—prove your mettle in Briarwood Thicket and Ironpeak Deep Shafts, and I will promote you to 1st Job with a Rare class weapon!',
      acceptLabel: 'Begin Quest: First Job Trial',
      acceptedReply:
        'First, defeat 6 monsters in Briarwood Thicket, then descend into Ironpeak Deep Shafts and clear 4 cavern beasts before returning to me!'
    },
    stages: [
      {
        id: 'briarwood_trial',
        journalEntry:
          'My Valenhold Class Master tasked me with defeating 6 monsters in Briarwood Thicket east of Whispering Meadows to prove Beginner mastery.',
        objectiveLabel: 'Defeat 6 monsters in Briarwood Thicket',
        objective: {
          kind: 'kill_monster',
          zoneId: 'briarwood_thicket',
          count: 6,
          targetName: 'Briarwood Foes'
        }
      },
      {
        id: 'depths_trial',
        journalEntry:
          'I proved myself in Briarwood Thicket! Next, I must descend into Ironpeak Deep Shafts (north of Ironpeak Quarry) and defeat 4 cavern monsters.',
        objectiveLabel: 'Defeat 4 monsters in Ironpeak Deep Shafts',
        objective: {
          kind: 'kill_monster',
          zoneId: 'ironpeak_depths',
          count: 4,
          targetName: 'Deep Shafts Foes'
        }
      },
      {
        id: 'return_instructor_1st',
        journalEntry:
          'Both combat trials are complete! I should return to my Class Master inside their Valenhold Fortress or Tower to claim my 1st Job promotion and Rare weapon.',
        objectiveLabel: 'Return to your Class Master in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_job_instructor',
          buttonLabel: '[Ch. 4] Complete 1st Job Trial & Claim Promotion',
          npcReply:
            'Well fought, initiate! You have earned your place among the sworn 1st Job vanguard of Valenhold. Wield this Rare trial weapon with honor—and report to Lyra the Gatekeeper at Level 14 for Ch. 4.5!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 420,
      xp: 6500,
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'health_potion', quantity: 4 }
      ],
      summaryLines: [
        '2 Quest Points & 6,500 Hero XP',
        'Rare Lv.10 Class-Tailored 1st Job Weapon + Automatic 1st Job Promotion',
        '3× Starlight Stone, 4× Health Potions & 420 Gold'
      ]
    },
    completionSummary:
      'You passed Ch. 4: First Job Trial across Briarwood Thicket and Ironpeak Deep Shafts, earning your 1st Job promotion and Rare class weapon!'
  },

  quest_second_job_trial: {
    id: 'quest_second_job_trial',
    order: 9,
    name: 'Second Job Trial: Ascendant Rite',
    category: 'combat',
    difficulty: 'master',
    questPoints: 3,
    startNpcId: 'npc_job_instructor',
    startNpcName: 'Valenhold Class Master',
    startZoneId: 'valenhold',
    startLocationHint: "Valenhold Haven — Knight's Fortress (SE), Arcane Tower (NE), or Archery Tower (SE)",
    startHint:
      "Return to your Class Master inside Sir Gareth's Fortress, Archmage Selene's Arcane Tower, or Huntmaster Cael's Archery Tower after Level 24.",
    shortSummary:
      'Conquer the Goblin Outpost and Sunken Catacombs to prove yourself worthy of Lv.30 2nd Job Specialization and earn the Epic Ascendant Mastery Signet.',
    requirements: {
      minLevel: 24,
      completedQuests: ['quest_first_job_trial']
    },
    acceptDialogue: {
      greeting:
        'You stand on the threshold of Lv.30 2nd Job Specialization! Few heroes break the Frontier Warfront & Crypts. Triumph across both the Goblin Outpost and Sunken Catacombs, and claim the Ascendant Mastery Signet!',
      acceptLabel: 'Begin 2nd Job Trial: Ascendant Rite',
      acceptedReply:
        'Journey south past Briarwood Thicket into Goblin Outpost (Lv.21–30) and defeat 5 raiders first, then descend into Sunken Catacombs (Lv.31–40)!'
    },
    stages: [
      {
        id: 'outpost_rite',
        journalEntry:
          'My Class Master challenged me to prove my strength in Goblin Outpost by defeating 5 frontier raiders.',
        objectiveLabel: 'Defeat 5 monsters in Goblin Outpost',
        objective: {
          kind: 'kill_monster',
          zoneId: 'goblin_outpost',
          count: 5,
          targetName: 'Goblin Outpost Foes'
        }
      },
      {
        id: 'catacombs_rite',
        journalEntry:
          'The Outpost yielded! Now I must descend into Sunken Catacombs and defeat 5 undead guardians.',
        objectiveLabel: 'Defeat 5 monsters in Sunken Catacombs',
        objective: {
          kind: 'kill_monster',
          zoneId: 'sunken_catacombs',
          count: 5,
          targetName: 'Sunken Catacombs Foes'
        }
      },
      {
        id: 'return_instructor_2nd',
        journalEntry:
          'Both Frontier trials are vanquished! I should return to my Class Master inside their Valenhold Fortress or Tower to receive the Ascendant Mastery Signet.',
        objectiveLabel: 'Return to your Class Master in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_job_instructor',
          buttonLabel: '[2nd Job Trial] Claim the Ascendant Mastery Signet',
          npcReply:
            'Extraordinary! You have conquered the Goblin Outpost and Sunken Catacombs alike. Wear the Lv.30 Ascendant Mastery Signet and claim your 2nd Job Specialization at Level 30!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 1100,
      xp: 9000,
      items: [
        { templateId: 'ascendant_signet', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: [
        '3 Quest Points & 9,000 Hero XP',
        'Epic Lv.30 Ascendant Mastery Signet (Ring)',
        '3× Starlight Stone, 1× Warding Charm & 1,100 Gold'
      ]
    },
    completionSummary:
      'You conquered the Goblin Outpost and Sunken Catacombs in the Second Job Trial, earning the Epic Ascendant Mastery Signet!'
  },
  quest_goblin_raiders: {
    id: 'quest_goblin_raiders',
    order: 10,
    name: 'Raiders of the Outpost',
    category: 'combat',
    difficulty: 'novice',
    questPoints: 2,
    startNpcId: 'npc_slayer',
    startNpcName: 'Vex the Slayer Master',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Slayer Lodge (East Square)',
    startHint: 'Speak to Vex the Slayer Master in Valenhold Haven at Level 21+.',
    shortSummary:
      'Push into Goblin Outpost beyond Briarwood Thicket and drive back the cutthroat warband threatening trade caravans.',
    requirements: { minLevel: 21 },
    acceptDialogue: {
      greeting:
        'Goblin Cutthroats are fortifying the Outpost south of Briarwood Thicket. March in and clear 6 raiders so Valenhold trade routes stay open!',
      acceptLabel: 'Accept: Raiders of the Outpost',
      acceptedReply: 'Sharp blades, hero! Clear 6 foes inside Goblin Outpost and report back to me.'
    },
    stages: [
      {
        id: 'clear_outpost',
        journalEntry: 'Vex asked me to travel to Goblin Outpost and defeat 6 raiders.',
        objectiveLabel: 'Defeat 6 monsters in Goblin Outpost',
        objective: {
          kind: 'kill_monster',
          zoneId: 'goblin_outpost',
          count: 6,
          targetName: 'Goblin Outpost Foes'
        }
      },
      {
        id: 'report_vex_outpost',
        journalEntry: 'The Goblin Outpost raiders are scattered. I should report back to Vex in Valenhold.',
        objectiveLabel: 'Return to Vex the Slayer Master in Valenhold',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_slayer',
          buttonLabel: '[Quest] Report Goblin Outpost cleared',
          npcReply: 'Clean work! Take this Cutthroat Bandana and gold bounty — you are ready for deeper crypts.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 520,
      xp: 4000,
      items: [
        { templateId: 'cutthroat_bandana', quantity: 1 },
        { templateId: 'health_potion', quantity: 4 }
      ],
      summaryLines: ['2 Quest Points & 4,000 Hero XP', 'Lv.22 Cutthroat Bandana (Set Piece)', '4× Crimson Potion & 520 Gold']
    },
    completionSummary: 'You broke the Goblin Outpost raid and claimed a Cutthroat Bandana!'
  },
  quest_catacomb_seals: {
    id: 'quest_catacomb_seals',
    order: 11,
    name: 'Seals of the Sunken Catacombs',
    category: 'combat',
    difficulty: 'intermediate',
    questPoints: 2,
    startNpcId: 'npc_healer',
    startNpcName: 'Sister Elara',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Sanctuary Fountain',
    startHint: 'Speak to Sister Elara beside Valenhold Fountain at Level 31+.',
    shortSummary:
      'Descend into the Sunken Catacombs beyond Goblin Outpost to quiet restless skeletons and bone archers.',
    requirements: { minLevel: 31 },
    acceptDialogue: {
      greeting:
        'A cold tremor rises from the Sunken Catacombs beyond Goblin Outpost. Ancient wards keeping the dead at peace are fraying. Please put 8 undead foes to rest so I can reconsecrate the seals!',
      acceptLabel: 'Accept: Seals of the Sunken Catacombs',
      acceptedReply: 'Walk in the light. Banish 8 foes in Sunken Catacombs and return safely.'
    },
    stages: [
      {
        id: 'purge_catacombs',
        journalEntry: 'Sister Elara asked me to defeat 8 undead foes inside Sunken Catacombs.',
        objectiveLabel: 'Defeat 8 monsters in Sunken Catacombs',
        objective: {
          kind: 'kill_monster',
          zoneId: 'sunken_catacombs',
          count: 8,
          targetName: 'Sunken Catacombs Foes'
        }
      },
      {
        id: 'return_elara_catacombs',
        journalEntry: 'The Catacombs grow quiet again. I should return to Sister Elara in Valenhold.',
        objectiveLabel: 'Return to Sister Elara in Valenhold',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_healer',
          buttonLabel: '[Quest] Report the Catacombs quieted',
          npcReply: 'Bless you, traveler. Take these Cleanse Draughts and an Emerald Ring for the battles ahead!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 780,
      xp: 7200,
      items: [
        { templateId: 'emerald_band', quantity: 1 },
        { templateId: 'cleanse_draught', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 7,200 Hero XP', 'Rare Emerald Signet Band', '3× Purity Cleanse Draught & 780 Gold']
    },
    completionSummary: 'You restored the wards of Sunken Catacombs and received the Emerald Signet Band!'
  },
  quest_canyon_mirage: {
    id: 'quest_canyon_mirage',
    order: 12,
    name: 'Echoes of Mirage Canyon',
    category: 'exploration',
    difficulty: 'experienced',
    questPoints: 2,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes — Desert Oasis Camp',
    startHint: 'Visit Nomad Sage Zahra in Sunscorched Dunes at Level 70+.',
    shortSummary:
      'Venture deeper from Sunscorched Dunes into Mirage Canyon to quell Sand Djinns and mirage stalkers.',
    requirements: { minLevel: 70 },
    acceptDialogue: {
      greeting:
        'The shimmering cliffs of Mirage Canyon hide furious Sand Djinns whipping dust storms toward our oasis. Cross into Mirage Canyon and defeat 8 enemies there before the mirage swallows our trail markers!',
      acceptLabel: 'Accept: Echoes of Mirage Canyon',
      acceptedReply: 'Keep water and Cleanse Draughts close! Defeat 8 foes in Mirage Canyon and return to me.'
    },
    stages: [
      {
        id: 'clear_mirage_canyon',
        journalEntry: 'Nomad Sage Zahra asked me to defeat 8 foes inside Mirage Canyon.',
        objectiveLabel: 'Defeat 8 monsters in Mirage Canyon',
        objective: {
          kind: 'kill_monster',
          zoneId: 'mirage_canyon',
          count: 8,
          targetName: 'Mirage Canyon Foes'
        }
      },
      {
        id: 'return_zahra_canyon',
        journalEntry: 'The dust storms in Mirage Canyon have calmed. I should return to Nomad Sage Zahra.',
        objectiveLabel: 'Return to Nomad Sage Zahra in Sunscorched Dunes',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[Quest] Report Mirage Canyon pacified',
          npcReply: 'May the desert stars guard you! Wear these Mirage Strider Boots with honor.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2150,
      xp: 9200,
      items: [
        { templateId: 'dune_strider_boots', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 9,200 Hero XP', 'Rare Lv.68 Mirage Strider Boots', '3× Starlight Stone & 2,150 Gold']
    },
    completionSummary: 'You pacified Mirage Canyon and earned the Mirage Strider Boots!'
  },
  quest_glacier_watch: {
    id: 'quest_glacier_watch',
    order: 13,
    name: 'Watch on Glacier Ridge',
    category: 'exploration',
    difficulty: 'experienced',
    questPoints: 2,
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — North Gatehouse',
    startHint: 'Speak to Lyra the Gatekeeper in Valenhold Haven at Level 90+.',
    shortSummary:
      'Scout the frozen pass of Glacier Ridge before the Obsidian Caldera gate and thin out the Rime Knights.',
    requirements: { minLevel: 90 },
    acceptDialogue: {
      greeting:
        'Our scouts report Rime Knights and Glacier Wyrms blocking the high pass on Glacier Ridge leading to Obsidian Caldera. Climb past Frostpeak Summit onto Glacier Ridge and defeat 8 alpine veterans!',
      acceptLabel: 'Accept: Watch on Glacier Ridge',
      acceptedReply: 'Bundle up! Defeat 8 monsters on Glacier Ridge and return to me in Valenhold.'
    },
    stages: [
      {
        id: 'clear_glacier_ridge',
        journalEntry: 'Lyra asked me to defeat 8 monsters along Glacier Ridge.',
        objectiveLabel: 'Defeat 8 monsters in Glacier Ridge',
        objective: {
          kind: 'kill_monster',
          zoneId: 'glacier_ridge',
          count: 8,
          targetName: 'Glacier Ridge Foes'
        }
      },
      {
        id: 'return_lyra_glacier',
        journalEntry: 'The Glacier Ridge pass is open! I should return to Lyra the Gatekeeper in Valenhold.',
        objectiveLabel: 'Return to Lyra the Gatekeeper in Valenhold',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Quest] Report Glacier Ridge secured',
          npcReply: 'Outstanding! Take these Frostguard War-Gauntlets — the road to Obsidian Caldera is now open to you.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3200,
      xp: 15500,
      items: [
        { templateId: 'frostguard_gauntlets', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 4 }
      ],
      summaryLines: ['2 Quest Points & 15,500 Hero XP', 'Epic Lv.88 Frostguard War-Gauntlets', '4× Starlight Stone & 3,200 Gold']
    },
    completionSummary: 'You broke through Glacier Ridge and earned the Epic Frostguard War-Gauntlets!'
  },
  quest_caldera_reckoning: {
    id: 'quest_caldera_reckoning',
    order: 14,
    name: 'Reckoning of the Obsidian Caldera',
    category: 'story',
    difficulty: 'master',
    storyLine: 'main',
    chapterLabel: 'Ch. 9',
    nextQuestId: 'quest_ignis_reckoning',
    questPoints: 3,
    startNpcId: 'npc_slayer',
    startNpcName: 'Vex the Slayer Master',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Slayer Lodge (East Square)',
    startHint: 'Speak to Vex the Slayer Master in Valenhold Haven at Level 120+.',
    shortSummary:
      "Lead a 2nd-Job assault across Obsidian Caldera and into Caldera Core to shatter Ignis's volcanic vanguard.",
    requirements: { minLevel: 120 },
    acceptDialogue: {
      greeting:
        "You stand among Valenhold's finest. Beyond Glacier Ridge lies Obsidian Caldera — and deeper still, the searing Caldera Core. Slay 8 volcanic foes in Obsidian Caldera, then defeat 6 defenders in Caldera Core!",
      acceptLabel: 'Accept: Reckoning of the Obsidian Caldera',
      acceptedReply: 'Bring Supreme Potions and Cleanse Draughts! Break the Caldera vanguard and claim a Sovereign relic.'
    },
    stages: [
      {
        id: 'caldera_outer',
        journalEntry: 'Vex challenged me to defeat 8 volcanic foes in Obsidian Caldera.',
        objectiveLabel: 'Defeat 8 monsters in Obsidian Caldera',
        objective: {
          kind: 'kill_monster',
          zoneId: 'obsidian_caldera',
          count: 8,
          targetName: 'Obsidian Caldera Foes'
        }
      },
      {
        id: 'caldera_inner',
        journalEntry: 'Now I must enter Caldera Core to the east and defeat 6 volcanic guardians.',
        objectiveLabel: 'Defeat 6 monsters in Caldera Core',
        objective: {
          kind: 'kill_monster',
          zoneId: 'caldera_core',
          count: 6,
          targetName: 'Caldera Core Foes'
        }
      },
      {
        id: 'return_vex_caldera',
        journalEntry: 'The Caldera vanguard is broken! I should return to Vex the Slayer Master in Valenhold.',
        objectiveLabel: 'Return to Vex the Slayer Master in Valenhold',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_slayer',
          buttonLabel: '[Quest] Claim the Ashfire Sovereign Mantle',
          npcReply: 'Legendary! Few return from Caldera Core unscathed. Wear this Ashfire Sovereign Mantle — you have earned it!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 5400,
      xp: 28000,
      items: [
        { templateId: 'caldera_ash_mantle', quantity: 1 },
        { templateId: 'subclass_respec_scroll', quantity: 1 },
        { templateId: 'safe_charm', quantity: 2 }
      ],
      summaryLines: [
        '3 Quest Points & 28,000 Hero XP',
        'Epic Lv.124 Ashfire Sovereign Mantle (Caldera Sovereign Set)',
        '1× Tome of Reawakening (2nd Job Respec), 2× Warding Charm & 5,400 Gold'
      ]
    },
    completionSummary:
      'You conquered Obsidian Caldera and Caldera Core, claiming the Epic Ashfire Sovereign Mantle and a Tome of Reawakening!'
  },
  quest_briar_hunt: {
    id: 'quest_briar_hunt',
    order: 15,
    name: 'Fangs of Briarwood',
    category: 'combat',
    difficulty: 'novice',
    questPoints: 1,
    startNpcId: 'npc_woodsman',
    startNpcName: 'Forester Rowan',
    startZoneId: 'whisperwood',
    startLocationHint: 'Whisperwood Grove (Central Camp)',
    startHint: 'Speak to Forester Rowan in Whisperwood Grove at Level 9+.',
    shortSummary: 'Collect 4 Briarwolf Fangs from Briarwood Thicket beasts so Rowan can ward the timber trail.',
    requirements: { minLevel: 9 },
    acceptDialogue: {
      greeting:
        'Packs of Timber Wolves and Briar Brutes have crept out of Briarwood Thicket east of Whispering Meadows. Bring me 4 Briarwolf Fangs in your Quest Bag and I will sew you a Briarstalker Tunic!',
      acceptLabel: 'Accept: Fangs of Briarwood',
      acceptedReply: 'Hunt wolves or brutes in Briarwood Thicket — their fangs go straight into your Quest Bag!'
    },
    stages: [
      {
        id: 'deliver_briar_fangs',
        journalEntry: 'Forester Rowan asked me to collect 4 Briarwolf Fangs from monsters in Briarwood Thicket.',
        objectiveLabel: 'Collect & deliver 4 Briarwolf Fangs to Forester Rowan',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_woodsman',
          itemTemplateId: 'quest_briar_fang',
          count: 4,
          consume: true,
          buttonLabel: '[Fangs of Briarwood] Deliver 4 Briarwolf Fangs',
          missingHint: 'Defeat Timber Wolves, Briar Spiders, or Briar Brutes in Briarwood Thicket for 4 Briarwolf Fangs.',
          npcReply: 'Fine trophies! Here is a freshly stitched Briarstalker Tunic to keep those thorns off your ribs.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 260,
      xp: 2400,
      items: [
        { templateId: 'briarstalker_jerkin', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 1 }
      ],
      summaryLines: ['1 Quest Point & 2,400 Hero XP', 'Lv.10 Briarstalker Jerkin (Set Piece)', '1× Starlight Stone & 260 Gold']
    },
    completionSummary: 'You thinned the Briarwood pack for Forester Rowan and earned the Briarstalker Jerkin!'
  },
  quest_ashen_vanguard: {
    id: 'quest_ashen_vanguard',
    order: 16,
    name: 'Sigils of the Ashen Citadel',
    category: 'combat',
    difficulty: 'intermediate',
    questPoints: 2,
    startNpcId: 'npc_slayer',
    startNpcName: 'Vex the Slayer Master',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Slayer Lodge (East Square)',
    startHint: 'Speak to Vex the Slayer Master in Valenhold Haven at Level 45+.',
    shortSummary: 'Infiltrate Ashen Citadel south of Ashen Ruins and reclaim 4 Ashen Citadel Sigils from Dreadblades and Golems.',
    requirements: { minLevel: 45 },
    acceptDialogue: {
      greeting:
        'The cursed garrison inside Ashen Citadel is rallying beneath Crypt Dreadblades and Ashen Golems. Reclaim 4 Ashen Citadel Sigils from the keep and bring them to me!',
      acceptLabel: 'Accept: Sigils of the Ashen Citadel',
      acceptedReply: 'Cross south through Ashen Ruins into Ashen Citadel and pry 4 Ashen Citadel Sigils from its guardians.'
    },
    stages: [
      {
        id: 'deliver_citadel_sigils',
        journalEntry: 'Vex asked me to recover 4 Ashen Citadel Sigils from enemies inside Ashen Citadel.',
        objectiveLabel: 'Collect & deliver 4 Ashen Citadel Sigils to Vex',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_slayer',
          itemTemplateId: 'quest_citadel_sigil',
          count: 4,
          consume: true,
          buttonLabel: '[Sigils of Ashen Citadel] Deliver 4 Citadel Sigils',
          missingHint: 'Defeat Crypt Dreadblades or Ashen Golems in Ashen Citadel to collect 4 Ashen Citadel Sigils.',
          npcReply: 'Well struck! Take this Vanguard Crested Helm and a Citadel Signet for the road into the desert.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1350,
      xp: 4800,
      items: [
        { templateId: 'vanguard_helm', quantity: 1 },
        { templateId: 'citadel_signet', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 4,800 Hero XP', 'Lv.24 Vanguard Helm & Lv.52 Citadel Signet Ring', '1,350 Gold']
    },
    completionSummary: 'You shattered the Ashen Citadel rally and claimed the Vanguard Helm and Citadel Signet!'
  },
  quest_mirage_relics: {
    id: 'quest_mirage_relics',
    order: 17,
    name: 'Prisms of the Mirage',
    category: 'exploration',
    difficulty: 'experienced',
    questPoints: 2,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes — Mirage Oasis',
    startHint: 'Speak to Nomad Sage Zahra in Sunscorched Dunes at Level 72+.',
    shortSummary: 'Gather 4 Mirage Sun-Prisms from Mirage Canyon stalkers and djinns to focus the oasis beacons.',
    requirements: { minLevel: 72 },
    acceptDialogue: {
      greeting:
        'Mirage Stalkers hoard crystalline Sun-Prisms along the red cliffs of Mirage Canyon. Bring me 4 Mirage Sun-Prisms so our caravans can read true horizons again!',
      acceptLabel: 'Accept: Prisms of the Mirage',
      acceptedReply: 'Hunt Mirage Stalkers and Sand Djinns in Mirage Canyon for 4 Mirage Sun-Prisms.'
    },
    stages: [
      {
        id: 'deliver_mirage_prisms',
        journalEntry: 'Nomad Sage Zahra asked me to recover 4 Mirage Sun-Prisms from Mirage Canyon.',
        objectiveLabel: 'Collect & deliver 4 Mirage Sun-Prisms to Zahra',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_zahra',
          itemTemplateId: 'quest_mirage_prism',
          count: 4,
          consume: true,
          buttonLabel: '[Prisms of the Mirage] Deliver 4 Mirage Sun-Prisms',
          missingHint: 'Defeat foes in Mirage Canyon to collect 4 Mirage Sun-Prisms.',
          npcReply: 'Pure desert starlight! Wear this Sunfire Signet Band with the gratitude of every oasis nomad.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2350,
      xp: 10200,
      items: [
        { templateId: 'sunfire_band', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 10,200 Hero XP', 'Rare Lv.70 Sunfire Signet Band', '3× Starlight Stone & 2,350 Gold']
    },
    completionSummary: 'You restored the Mirage Canyon prisms for Zahra and earned the Sunfire Signet Band!'
  },
  quest_glacier_shards: {
    id: 'quest_glacier_shards',
    order: 18,
    name: 'Shards of the Glacier',
    category: 'combat',
    difficulty: 'experienced',
    questPoints: 2,
    startNpcId: 'npc_eirik',
    startNpcName: 'Frostwarden Eirik',
    startZoneId: 'frostpeak_summit',
    startLocationHint: 'Frostpeak Summit — Alpine Watch',
    startHint: 'Speak to Frostwarden Eirik on Frostpeak Summit at Level 92+.',
    shortSummary: 'Harvest 4 Permafrost Core Shards from Rime Knights and Glacier Wyrms along Glacier Ridge.',
    requirements: { minLevel: 92 },
    acceptDialogue: {
      greeting:
        'Our summit wards are cracking under the volcanic heat spilling out of Obsidian Caldera. Bring me 4 Permafrost Core Shards from Glacier Ridge so I can reinforce our Frostguard armor!',
      acceptLabel: 'Accept: Shards of the Glacier',
      acceptedReply: 'Head east onto Glacier Ridge and gather 4 Permafrost Core Shards from its defenders.'
    },
    stages: [
      {
        id: 'deliver_glacier_shards',
        journalEntry: 'Frostwarden Eirik asked me to gather 4 Permafrost Core Shards on Glacier Ridge.',
        objectiveLabel: 'Collect & deliver 4 Permafrost Core Shards to Eirik',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_eirik',
          itemTemplateId: 'quest_glacier_shard',
          count: 4,
          consume: true,
          buttonLabel: '[Shards of the Glacier] Deliver 4 Permafrost Shards',
          missingHint: 'Defeat Rime Knights or Glacier Wyrms on Glacier Ridge for 4 Permafrost Core Shards.',
          npcReply: 'Flawless rime-crystal! This Frostguard Cuirass will hold back even the fires of the Caldera.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3550,
      xp: 16800,
      items: [
        { templateId: 'frostguard_cuirass', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 4 }
      ],
      summaryLines: ['2 Quest Points & 16,800 Hero XP', 'Epic Lv.84 Frostguard Cuirass (Set Piece)', '4× Starlight Stone & 3,550 Gold']
    },
    completionSummary: 'You reinforced Frostpeak Summit with Permafrost Shards and received the Frostguard Cuirass!'
  },
  quest_caldera_heart: {
    id: 'quest_caldera_heart',
    order: 19,
    name: 'Heart of the Caldera',
    category: 'combat',
    difficulty: 'master',
    questPoints: 3,
    startNpcId: 'npc_blacksmith',
    startNpcName: 'Orin the Forgemaster',
    startZoneId: 'valenhold_forge',
    startLocationHint: "Valenhold Haven — Orin's Smithy",
    startHint: "Speak to Orin the Forgemaster inside Orin's Smithy at Level 130+.",
    shortSummary: 'Recover 5 Caldera Ember Cores from Caldera Core sentinels and behemoths to temper masterwork obsidian.',
    requirements: { minLevel: 130 },
    acceptDialogue: {
      greeting:
        'True obsidian cannot be quenched in common coal! Venture into the deepest Caldera Core and bring me 5 living Caldera Ember Cores — I will share my finest Obsidian Bars and a Masterwork 10% Legend Scroll!',
      acceptLabel: 'Accept: Heart of the Caldera',
      acceptedReply: 'Slay Ash Sentinels and Infernal Behemoths inside Caldera Core to harvest 5 Caldera Ember Cores.'
    },
    stages: [
      {
        id: 'deliver_ember_cores',
        journalEntry: 'Orin asked me to harvest 5 Caldera Ember Cores from enemies inside Caldera Core.',
        objectiveLabel: 'Collect & deliver 5 Caldera Ember Cores to Orin',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_blacksmith',
          itemTemplateId: 'quest_caldera_ember_core',
          count: 5,
          consume: true,
          buttonLabel: '[Heart of the Caldera] Deliver 5 Caldera Ember Cores',
          missingHint: 'Defeat monsters inside Caldera Core to collect 5 Caldera Ember Cores.',
          npcReply: 'By the stars — feel that heat! Take these Obsidian Bars and my rarest 10% Masterwork Legend Scroll!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6400,
      xp: 32500,
      skillXp: { smithing: 650 },
      items: [
        { templateId: 'obsidian_bar', quantity: 4 },
        { templateId: 'scroll_10_legend', quantity: 1 }
      ],
      summaryLines: ['3 Quest Points & 32,500 Hero XP', '4× Obsidian Bar & 1× 10% Masterwork Legend Scroll', '650 Smithing XP & 6,400 Gold']
    },
    completionSummary: 'You fueled Orin’s Master Forge with Caldera Ember Cores and earned Obsidian Bars & a Legend Scroll!'
  },
  quest_ignis_reckoning: {
    id: 'quest_ignis_reckoning',
    order: 20,
    name: 'Crown of the Caldera',
    category: 'story',
    difficulty: 'master',
    storyLine: 'main',
    chapterLabel: 'Ch. 10',
    questPoints: 3,
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — North Gatehouse',
    startHint: 'Speak to Lyra the Gatekeeper in Valenhold Haven at Level 134+ after completing "Reckoning of the Obsidian Caldera".',
    shortSummary: 'Era 7 Finale: topple 3 Infernal Behemoths in Caldera Core and seal the volcanic rift with a Runic attunement.',
    requirements: {
      minLevel: 134,
      completedQuests: ['quest_caldera_reckoning']
    },
    acceptDialogue: {
      greeting:
        'The volcanic ley-lines beneath Caldera Core surge toward eruption. Only a seasoned 2nd-Job champion can topple 3 Infernal Behemoths and attune a fresh rune to seal the Sovereign Rift!',
      acceptLabel: 'Accept Story Finale: Crown of the Caldera',
      acceptedReply: 'Defeat 3 Infernal Behemoths in Caldera Core, enchant a sealing rune at any Arcane Altar, then return to me!'
    },
    stages: [
      {
        id: 'slay_behemoths',
        journalEntry: 'Lyra tasked me with defeating 3 Infernal Behemoths in Caldera Core.',
        objectiveLabel: 'Defeat 3 Infernal Behemoths in Caldera Core',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'caldera_infernal_behemoth',
          zoneId: 'caldera_core',
          count: 3,
          targetName: 'Infernal Behemoths'
        }
      },
      {
        id: 'seal_caldera_rune',
        journalEntry: 'The Behemoths have fallen! Now I must enchant any item or sigil at an Arcane Altar to bind the rift.',
        objectiveLabel: 'Enchant 1 recipe at any Arcane Altar',
        objective: {
          kind: 'craft_rune',
          count: 1,
          targetName: 'Rift-Sealing Rune'
        }
      },
      {
        id: 'return_lyra_caldera',
        journalEntry: 'The Caldera ley-lines have steadied! I should return to Lyra the Gatekeeper in Valenhold.',
        objectiveLabel: 'Return to Lyra the Gatekeeper in Valenhold',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Crown of the Caldera] Report the Volcanic Rift Sealed',
          npcReply: 'All of Valenhold owes you a debt! Accept this Caldera Heart Amulet — true Sovereign of the Realm.'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 8400,
      xp: 42000,
      items: [
        { templateId: 'caldera_heart_amulet', quantity: 1 },
        { templateId: 'safe_charm', quantity: 2 }
      ],
      summaryLines: ['3 Quest Points & 42,000 Hero XP', 'Epic Lv.128 Caldera Heart Amulet', '2× Warding Charm & 8,400 Gold']
    },
    completionSummary: 'You conquered the Infernal Behemoths of Caldera Core and claimed the Caldera Heart Amulet!'
  },

  // ==================== TOWN & FRONTIER QUEST BOARD HUNT BOUNTIES (Era 1–2) ====================
  quest_side_meadow_slime_cull: {
    id: 'quest_side_meadow_slime_cull',
    order: 21,
    name: 'Hunt: Slime Tide Cleanup',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 1,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Quest Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Fountain Plaza Quest Board',
    startHint: 'Check the Valenhold Quest Board by the Fountain Plaza to accept this 25-kill Whispering Meadows hunting bounty.',
    shortSummary:
      'Long-form hunting bounty: thin out 25 Emerald Slimes in Whispering Meadows while grinding for early drops and XP.',
    requirements: {},
    acceptDialogue: {
      greeting:
        'POSTED BY THE VALENHOLD GUARD: Emerald Slimes keep spilling right up to the east road. Put down 25 Emerald Slimes in Whispering Meadows and claim your payout in gold, potions, and Starlight Stones right at the Quest Board!',
      acceptLabel: 'Accept Hunt: Slime Tide Cleanup (25 Slimes)',
      acceptedReply:
        'Bounty claimed! Knock out 25 Emerald Slimes in Whispering Meadows while you farm drops, then return to the Valenhold Quest Board to collect.'
    },
    stages: [
      {
        id: 'cull_20_slimes',
        journalEntry:
          'I pulled a standing Hunt Bounty from the Valenhold Quest Board: defeat 25 Emerald Slimes in Whispering Meadows.',
        objectiveLabel: 'Defeat 25 Emerald Slimes in Whispering Meadows',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'emerald_slime',
          zoneId: 'meadows',
          count: 25,
          targetName: 'Emerald Slimes'
        }
      },
      {
        id: 'report_bram_slime_cull',
        journalEntry: 'I cleared 25 Emerald Slimes! I should return to the Valenhold Quest Board to claim my hunting bounty.',
        objectiveLabel: 'Claim reward at Valenhold Quest Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Hunt Bounty] Claim Slime Tide Cleanup Payout',
          npcReply: 'Twenty-five slimes down — the east road looks spotless! Your bounty gold, Starlight Stones, and potions are paid in full.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 280,
      xp: 1200,
      items: [
        { templateId: 'starlight_stone', quantity: 2 },
        { templateId: 'health_potion', quantity: 6 }
      ],
      summaryLines: ['1 Quest Point & 1,200 Hero XP', '2× Starlight Stone & 6× Crimson Potion', '280 Gold Bounty']
    },
    completionSummary: 'You cleared 25 Emerald Slimes from Whispering Meadows and collected the Valenhold Quest Board bounty!'
  },

  quest_side_boar_tusk_bounty: {
    id: 'quest_side_boar_tusk_bounty',
    order: 22,
    name: 'Hunt: Wild Boar Stampede',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 1,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Task Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Town Square Task Board',
    startHint: 'Check the Valenhold Task Board in Valenhold Haven at Level 4+ for this 30-kill Wild Boar grinding hunt.',
    shortSummary:
      'Long-form hunting bounty: defeat 30 Wild Boars in Whispering Meadows and turn in 10 Cracked Boar Tusks at the board for a 100% Weapon Scroll!',
    requirements: { minLevel: 4 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE MERCHANTS GUILD: Wild Boars in the deeper end of Whispering Meadows have been smashing our supply wagons! Clear 30 Wild Boars and drop off 10 Cracked Boar Tusks at the Valenhold Task Board for a guaranteed 100% Weapon Scroll and Starlight Stones.',
      acceptLabel: 'Accept Hunt: Wild Boar Stampede (30 Boars)',
      acceptedReply: 'Hunt 30 Wild Boars in Whispering Meadows and collect 10 Cracked Boar Tusks in your Quest Bag!'
    },
    stages: [
      {
        id: 'cull_25_boars',
        journalEntry:
          'I took a Merchants Guild Hunt Bounty from the Valenhold Task Board: defeat 30 Wild Boars in Whispering Meadows and gather 10 Cracked Boar Tusks.',
        objectiveLabel: 'Defeat 30 Wild Boars in Whispering Meadows',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'wild_boar',
          zoneId: 'meadows',
          count: 30,
          targetName: 'Wild Boars'
        }
      },
      {
        id: 'deliver_boar_tusks',
        journalEntry:
          'I broke the Wild Boar stampede! Now I should turn in 10 Cracked Boar Tusks at the Valenhold Task Board.',
        objectiveLabel: 'Turn in 10 Cracked Boar Tusks at Valenhold Task Board',
        objective: {
          kind: 'deliver_item',
          npcId: 'board_valenhold',
          itemTemplateId: 'quest_boar_tusk',
          count: 10,
          consume: true,
          buttonLabel: '[Hunt Bounty] Turn in 10 Cracked Boar Tusks',
          missingHint: 'Keep hunting Wild Boars in Whispering Meadows until you have 10 Cracked Boar Tusks in your Quest tab!',
          npcReply: 'Now that’s a hunter’s haul! Take your 100% Weapon Scroll, Starlight Stones, and gold — every coin earned.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 420,
      xp: 2200,
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'scroll_100_atk', quantity: 1 }
      ],
      summaryLines: ['1 Quest Point & 2,200 Hero XP', '1× 100% Weapon Scroll (Guaranteed Upgrade!)', '3× Starlight Stone & 420 Gold']
    },
    completionSummary: 'You culled 30 Wild Boars and turned in 10 Cracked Boar Tusks at the Valenhold Task Board for a 100% Weapon Scroll!'
  },

  quest_side_briarwood_purge: {
    id: 'quest_side_briarwood_purge',
    order: 23,
    name: 'Hunt: Briarwood Pack Purge',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Task Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Town Square Task Board',
    startHint: 'Check the Valenhold Task Board in Valenhold Haven at Level 10+ for this 40-kill grinding bounty.',
    shortSummary:
      'Long-form hunting bounty: drive back 40 Timber Wolves, Briar Spiders, and Brutes in Briarwood Thicket to keep the Heartland frontier safe.',
    requirements: { minLevel: 10 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE HEARTLAND RANGERS: Packs of wolves and spiders inside Briarwood Thicket keep creeping toward the logging roads! Thin out 40 beasts in Briarwood Thicket and collect Starlight Stones and a Warding Charm at the Valenhold Task Board.',
      acceptLabel: 'Accept Hunt: Briarwood Pack Purge (40 Kills)',
      acceptedReply: 'Clear 40 monsters inside Briarwood Thicket and return to the Valenhold Task Board for your bounty!'
    },
    stages: [
      {
        id: 'cull_30_briarwood',
        journalEntry: 'I pulled a frontier Hunt Bounty from the Valenhold Task Board: defeat 40 monsters inside Briarwood Thicket.',
        objectiveLabel: 'Defeat 40 monsters in Briarwood Thicket',
        objective: {
          kind: 'kill_monster',
          zoneId: 'briarwood_thicket',
          count: 40,
          targetName: 'Briarwood Monsters'
        }
      },
      {
        id: 'report_rowan_briar_purge',
        journalEntry: 'I defeated 40 monsters in Briarwood Thicket! I should return to the Valenhold Task Board to claim my reward.',
        objectiveLabel: 'Claim reward at Valenhold Task Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Hunt Bounty] Claim Briarwood Pack Purge Reward',
          npcReply: 'Forty beasts down! The Heartland trails can breathe easy again — your Warding Charm, Starlight Stones, and gold are stamped paid!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 740,
      xp: 3600,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 3,600 Hero XP', '4× Starlight Stone & 1× Warding Charm', '740 Gold Bounty']
    },
    completionSummary: 'You purged 40 Briarwood Thicket monsters from the Briarwood Frontier Board, earning Starlight Stones & a Warding Charm!'
  },

  quest_side_goblin_warfront_cull: {
    id: 'quest_side_goblin_warfront_cull',
    order: 24,
    name: 'Hunt: 50 Goblin Raiders',
    category: 'combat',
    difficulty: 'intermediate',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Quest Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Fountain Plaza Quest Board',
    startHint: 'Check the Valenhold Quest Board at Level 22+ for this 50-kill Goblin Outpost warfront contract.',
    shortSummary:
      'Long-form hunting bounty: wage a full campaign against 50 raiders inside Goblin Outpost for massive XP, Starlight Stones, and a 60% Weapon Scroll.',
    requirements: { minLevel: 22 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE SLAYER LODGE: A quick raid won’t break a goblin clan — take this standing warfront warrant from the board! Put down 50 monsters in Goblin Outpost while farming gear drops for serious gold, XP, and forge stones.',
      acceptLabel: 'Accept Hunt: 50 Goblin Raiders',
      acceptedReply: 'Warrant signed! Stack 50 kills in Goblin Outpost, then claim your warfront payout at the Valenhold Quest Board.'
    },
    stages: [
      {
        id: 'cull_35_goblins',
        journalEntry: 'I pulled a warfront Hunt Warrant from the Valenhold Quest Board: defeat 50 monsters in Goblin Outpost.',
        objectiveLabel: 'Defeat 50 monsters in Goblin Outpost',
        objective: {
          kind: 'kill_monster',
          zoneId: 'goblin_outpost',
          count: 50,
          targetName: 'Goblin Outpost Raiders'
        }
      },
      {
        id: 'report_vex_goblin_cull',
        journalEntry: 'I defeated 50 raiders in Goblin Outpost! I should return to the Valenhold Quest Board to claim my warfront payout.',
        objectiveLabel: 'Claim reward at Valenhold Quest Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Hunt Bounty] Claim 50 Goblin Raiders Payout',
          npcReply: 'Fifty goblins laid flat! Your Slayer Lodge warfront bounty — stones, weapon scroll, and gold — is ready!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1320,
      xp: 11000,
      items: [
        { templateId: 'starlight_stone', quantity: 5 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 11,000 Hero XP', '5× Starlight Stone & 1× 60% Weapon Scroll', '1,320 Gold Bounty']
    },
    completionSummary: 'You crushed 50 Goblin Outpost raiders from the Valenhold Quest Board, banking huge XP, Starlight Stones, and a 60% Weapon Scroll!'
  },

  quest_side_catacomb_crusade: {
    id: 'quest_side_catacomb_crusade',
    order: 25,
    name: 'Hunt: Undead Crusade',
    category: 'combat',
    difficulty: 'intermediate',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Quest Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Fountain Plaza Quest Board',
    startHint: 'Check the Valenhold Quest Board at Level 32+ for this 60-kill Sunken Catacombs grinding crusade.',
    shortSummary:
      'Long-form hunting bounty: banish 60 restless undead inside Sunken Catacombs (Lv.31–40) to power up your 2nd Job specialization with huge XP & forge supplies!',
    requirements: { minLevel: 32 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE SANCTUARY ORDER: Restless skeletons and bone archers overflow the Sunken Catacombs. Banish 60 undead in the Catacombs while hunting for Rare drops and claim the Sanctuary bounty right at the Valenhold Quest Board!',
      acceptLabel: 'Accept Hunt: Undead Crusade (60 Undead)',
      acceptedReply: 'Crusade warrant claimed! Put 60 undead to rest in Sunken Catacombs and return to the Valenhold Quest Board.'
    },
    stages: [
      {
        id: 'cull_40_catacombs',
        journalEntry: 'I pulled a Sanctuary Crusade warrant from the Valenhold Quest Board: banish 60 undead inside Sunken Catacombs.',
        objectiveLabel: 'Defeat 60 undead in Sunken Catacombs',
        objective: {
          kind: 'kill_monster',
          zoneId: 'sunken_catacombs',
          count: 60,
          targetName: 'Sunken Catacombs Undead'
        }
      },
      {
        id: 'report_elara_crusade',
        journalEntry: 'I banished 60 undead in Sunken Catacombs! I should return to the Valenhold Quest Board to claim my Sanctuary payout.',
        objectiveLabel: 'Claim reward at Valenhold Quest Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Hunt Bounty] Claim Undead Crusade Blessing',
          npcReply: 'Sixty restless spirits laid to peace! Take your Sanctuary Starlight Stones, Warding Charm, and Armor Scroll!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1950,
      xp: 18500,
      items: [
        { templateId: 'starlight_stone', quantity: 6 },
        { templateId: 'safe_charm', quantity: 1 },
        { templateId: 'scroll_60_armor', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 18,500 Hero XP', '6× Starlight Stone, 1× Warding Charm & 1× 60% Armor Scroll', '1,950 Gold Bounty']
    },
    completionSummary: 'You completed the 60-kill Undead Crusade from the Valenhold Quest Board, powering your Frontier campaign!'
  },

  quest_lair_mill_cellar: {
    id: 'quest_lair_mill_cellar',
    order: 26,
    name: 'Cellar Sweep',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    questPoints: 1,
    startNpcId: 'npc_miller_tobias',
    startNpcName: 'Miller Tobias',
    startZoneId: 'meadows',
    startLocationHint: 'Whispering Meadows — Old Mill Crossroads',
    startHint: 'Speak to Miller Tobias outside the Old Mill ruins in Whispering Meadows (Lv. 2+).',
    shortSummary:
      'Step down into the Old Mill Cellar right behind Tobias and clear out 6 Cellar Gnawers tearing through his grain sacks.',
    requirements: { minLevel: 2 },
    acceptDialogue: {
      greeting:
        'Thank the stars—someone with a sturdy weapon! Cellar Gnawers burrowed straight under my old stone mill. Duck down the cellar hatch right beside me and clear out 6 of the pests before my flour stores are ruined!',
      acceptLabel: 'Accept: Cellar Sweep (6 Cellar Gnawers)',
      acceptedReply: 'You are a lifesaver! The Old Mill Cellar doors are right behind me—watch your ankles down there!'
    },
    stages: [
      {
        id: 'clear_mill_cellar_gnawers',
        journalEntry: 'Miller Tobias asked me to climb down into the Old Mill Cellar in Whispering Meadows and defeat 6 Cellar Gnawers.',
        objectiveLabel: 'Defeat 6 Cellar Gnawers in Old Mill Cellar',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'cellar_gnawer',
          zoneId: 'lair_mill_cellar',
          count: 6,
          targetName: 'Cellar Gnawer'
        }
      },
      {
        id: 'report_miller_tobias',
        journalEntry: 'I drove back the Cellar Gnawers in the Old Mill Cellar! I should let Miller Tobias know.',
        objectiveLabel: 'Return to Miller Tobias in Whispering Meadows',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_miller_tobias',
          buttonLabel: '[Side Quest] Report Cellar Cleared',
          npcReply: 'Not a single gnawer chewing my grain sacks! Take this pouch of gold, hearty grilled perch, and healing potions—may the road treat you kindly!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 130,
      xp: 900,
      items: [
        { templateId: 'health_potion', quantity: 4 },
        { templateId: 'grilled_perch', quantity: 3 }
      ],
      summaryLines: ['1 Quest Point & 900 Hero XP', '4× Health Potion & 3× Grilled Perch', '130 Gold']
    },
    completionSummary: 'You cleared the Cellar Gnawers out of the Old Mill Cellar for Miller Tobias!'
  },

  quest_lair_prospector_shaft: {
    id: 'quest_lair_prospector_shaft',
    order: 27,
    name: 'The Collapsed Drift',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    questPoints: 1,
    startNpcId: 'npc_prospector_durn',
    startNpcName: 'Old Prospector Durn',
    startZoneId: 'ironpeak',
    startLocationHint: 'Ironpeak Quarry — North Mine Shaft',
    startHint: 'Speak to Old Prospector Durn beside the Collapsed Mine Pocket in northern Ironpeak Quarry (Lv. 7+).',
    shortSummary:
      'Venture into the Collapsed Mine Pocket beside Durn, drive off 5 Cavern Swoopers, and shatter the Quarry Moss Golem guarding his old ore vein.',
    requirements: { minLevel: 7 },
    acceptDialogue: {
      greeting:
        'See that timbered drift behind me? My favorite copper and iron pocket caved in—and now Cavern Swoopers and a big Quarry Moss Golem moved in! Clear out 5 swoopers and crack that golem, and I will share my mining stash.',
      acceptLabel: 'Accept: The Collapsed Drift',
      acceptedReply: 'Watch your helmet! Swoopers dive fast, and that Moss Golem hits like a quarry cart!'
    },
    stages: [
      {
        id: 'clear_quarry_bats',
        journalEntry: 'Old Prospector Durn asked me to enter the Collapsed Mine Pocket in Ironpeak Quarry and defeat 5 Cavern Swoopers.',
        objectiveLabel: 'Defeat 5 Cavern Swoopers in Collapsed Mine Pocket',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'quarry_bat',
          zoneId: 'lair_prospector_shaft',
          count: 5,
          targetName: 'Cavern Swooper'
        }
      },
      {
        id: 'clear_moss_golem',
        journalEntry: 'The swoopers are scattered! Now shatter the Quarry Moss Golem deeper inside the Collapsed Mine Pocket.',
        objectiveLabel: 'Defeat 1 Quarry Moss Golem in Collapsed Mine Pocket',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'moss_golem',
          zoneId: 'lair_prospector_shaft',
          count: 1,
          targetName: 'Quarry Moss Golem'
        }
      },
      {
        id: 'report_prospector_durn',
        journalEntry: 'The Collapsed Mine Pocket is clear! I should return to Old Prospector Durn outside the shaft.',
        objectiveLabel: 'Return to Old Prospector Durn in Ironpeak Quarry',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_prospector_durn',
          buttonLabel: '[Side Quest] Claim Prospector Stash',
          npcReply: 'Hah! You cracked that moss-backed brute clean open! Here—take these Starlight Stones and a 60% Weapon Scroll I found in the deep seam!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 310,
      xp: 2200,
      items: [
        { templateId: 'starlight_stone', quantity: 2 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: ['1 Quest Point & 2,200 Hero XP', '2× Starlight Stone & 1× 60% Weapon Scroll', '310 Gold']
    },
    completionSummary: 'You cleared the Collapsed Mine Pocket and shattered the Quarry Moss Golem for Old Prospector Durn!'
  },

  quest_lair_goblin_hut: {
    id: 'quest_lair_goblin_hut',
    order: 28,
    name: 'Raiders of Sunbrook',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    questPoints: 1,
    startNpcId: 'npc_scout_mara',
    startNpcName: 'Scout Mara',
    startZoneId: 'sunbrook_crossing',
    startLocationHint: 'Sunbrook Crossing — Stone Bridge Plaza',
    startHint: 'Speak to Scout Mara by the Sunbrook Crossing bridge plaza (Lv. 8+).',
    shortSummary:
      'Raid the smoky Goblin Raider Hut on Sunbrook Crossing’s eastern ridge and defeat 6 Goblin Looters stealing valley caravans.',
    requirements: { minLevel: 8 },
    acceptDialogue: {
      greeting:
        'Glad you crossed the bridge, adventurer. Goblin Looters built a smoky hideout hut up on the east ridge and have been pilfering supply wagons at dusk. Duck inside their hut and route 6 Goblin Looters!',
      acceptLabel: 'Accept: Raiders of Sunbrook (6 Goblin Looters)',
      acceptedReply: 'Good hunting! Head east past the bridge to the timber Raider Hut and hit them before they can scatter.'
    },
    stages: [
      {
        id: 'clear_goblin_looters',
        journalEntry: 'Scout Mara asked me to enter the Goblin Raider Hut on Sunbrook Crossing’s eastern ridge and defeat 6 Goblin Looters.',
        objectiveLabel: 'Defeat 6 Goblin Looters in Goblin Raider Hut',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'goblin_looter',
          zoneId: 'lair_goblin_hut',
          count: 6,
          targetName: 'Goblin Looter'
        }
      },
      {
        id: 'report_scout_mara',
        journalEntry: 'I broke up the Goblin Looter gang inside their Raider Hut! I should report back to Scout Mara.',
        objectiveLabel: 'Return to Scout Mara in Sunbrook Crossing',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_scout_mara',
          buttonLabel: '[Side Quest] Report Raider Hut Cleared',
          npcReply: 'Clean work! The caravans can cross Sunbrook safely again. Take this bounty, seared trout, and scholar elixirs from the watch post!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 360,
      xp: 2600,
      items: [
        { templateId: 'seared_trout', quantity: 3 },
        { templateId: 'elixir_scholar', quantity: 2 }
      ],
      summaryLines: ['1 Quest Point & 2,600 Hero XP', '3× Seared Trout & 2× Scholar Elixir', '360 Gold']
    },
    completionSummary: 'You cleared the Goblin Raider Hut on the Sunbrook ridge for Scout Mara!'
  },

  quest_lair_spider_hollow: {
    id: 'quest_lair_spider_hollow',
    order: 29,
    name: 'Queen of the Silk Hollow',
    category: 'combat',
    difficulty: 'intermediate',
    storyLine: 'side',
    questPoints: 2,
    startNpcId: 'npc_ranger_kaelen',
    startNpcName: 'Ranger Kaelen',
    startZoneId: 'briarwood_thicket',
    startLocationHint: "Briarwood Gate & King's Road — Central Watch Clearing",
    startHint: 'Speak to Ranger Kaelen in the central clearing of Briarwood Gate (Lv. 11+).',
    shortSummary:
      'Follow the east King’s Road into Briarwood Chapel & Hollow, step inside Spider Hollow, thin out 5 Briar Spiders, and defeat the Broodspinner weaving webs across the hollow.',
    requirements: { minLevel: 11 },
    acceptDialogue: {
      greeting:
        'See those silver webs drifting down the road from Briarwood Chapel & Hollow to the east? A massive Broodspinner claimed Spider Hollow past the ruined chapel and her clutch is spilling onto the King’s Road. Clear 5 Briar Spiders inside the hollow and take down the Broodspinner!',
      acceptLabel: 'Accept: Queen of the Silk Hollow',
      acceptedReply: 'Keep moving inside the hollow so her venom never corners you—I will watch the road from here!'
    },
    stages: [
      {
        id: 'cull_hollow_spiders',
        journalEntry:
          'Ranger Kaelen asked me to travel east to Briarwood Chapel & Hollow, enter Spider Hollow, and defeat 5 Briar Spiders.',
        objectiveLabel: 'Defeat 5 Briar Spiders in Spider Hollow',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'briar_spider',
          zoneId: 'lair_spider_hollow',
          count: 5,
          targetName: 'Briar Spider'
        }
      },
      {
        id: 'slay_broodspinner',
        journalEntry: 'Now track down and defeat the Broodspinner deep inside Spider Hollow!',
        objectiveLabel: 'Defeat 1 Broodspinner in Spider Hollow',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'broodspinner',
          zoneId: 'lair_spider_hollow',
          count: 1,
          targetName: 'Broodspinner'
        }
      },
      {
        id: 'report_ranger_kaelen',
        journalEntry: 'The Broodspinner has fallen! I should report back to Ranger Kaelen in Briarwood Gate.',
        objectiveLabel: 'Return to Ranger Kaelen in Briarwood Gate',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_ranger_kaelen',
          buttonLabel: '[Side Quest] Claim Silk Hollow Bounty',
          npcReply:
            'You took down the Broodspinner single-handed! Briarwood breathes easier tonight—take these Starlight Stones, a Warding Charm, and your full ranger bounty!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 520,
      xp: 3400,
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 3,400 Hero XP', '3× Starlight Stone & 1× Warding Charm', '520 Gold']
    },
    completionSummary: 'You slew the Broodspinner inside Spider Hollow for Ranger Kaelen!'
  },

  quest_lair_blight_burrow: {
    id: 'quest_lair_blight_burrow',
    order: 30,
    name: 'Roots of the Blight',
    category: 'combat',
    difficulty: 'intermediate',
    storyLine: 'side',
    questPoints: 2,
    startNpcId: 'npc_warden_sylvi',
    startNpcName: 'Warden Sylvi',
    startZoneId: 'blightwood_outskirts',
    startLocationHint: 'Blightwood Outskirts — Warden Sylvi’s Ward Camp',
    startHint: 'Speak to Warden Sylvi at her lantern ward-camp in Blightwood Outskirts (Lv. 14+).',
    shortSummary:
      'Press east into Blightwood Heart, descend into the glowing Blighted Root Cavern on the east ridge, and purge 4 Blight Spore Wardens choking the ancient elderwoods.',
    requirements: { minLevel: 14 },
    acceptDialogue: {
      greeting:
        'Look at the violet glow seeping east out of Blightwood Heart—the Blighted Root Cavern is pulsing with fungal magic. Press past my ward-ring, descend beneath the roots, and purge 4 Blight Spore Wardens before their spores ruin the entire valley!',
      acceptLabel: 'Accept: Roots of the Blight (4 Spore Wardens)',
      acceptedReply: 'May the grove shield you! Bring fire or radiant strikes—their fungal bark fears clean flame.'
    },
    stages: [
      {
        id: 'purge_spore_wardens',
        journalEntry:
          'Warden Sylvi asked me to travel east from Blightwood Outskirts into Blightwood Heart, descend into the Blighted Root Cavern, and defeat 4 Blight Spore Wardens.',
        objectiveLabel: 'Defeat 4 Blight Spore Wardens in Blighted Root Cavern',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'spore_warden',
          zoneId: 'lair_blight_burrow',
          count: 4,
          targetName: 'Blight Spore Warden'
        }
      },
      {
        id: 'report_warden_sylvi',
        journalEntry:
          'I purged 4 Blight Spore Wardens inside the Blighted Root Cavern! I should return to Warden Sylvi in Blightwood Outskirts.',
        objectiveLabel: 'Return to Warden Sylvi in Blightwood Outskirts',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_sylvi',
          buttonLabel: '[Side Quest] Report Blight Purged',
          npcReply:
            'Already the air around the moat feels lighter! Accept these Starlight Stones, Waystone Runes, and my gratitude—the elderwoods will remember your name.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 740,
      xp: 4200,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'waystone_rune', quantity: 3 },
        { templateId: 'scroll_60_armor', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 4,200 Hero XP', '4× Starlight Stone, 3× Waystone Rune & 1× 60% Armor Scroll', '740 Gold']
    },
    completionSummary: 'You purged the Blight Spore Wardens inside the Blighted Root Cavern for Warden Sylvi!'
  },

  // ==================== REGIONAL TOWN BOARD HUNT BOUNTIES (Heartland → Caldera) ====================
  quest_hunt_mirrorlake_haul: {
    id: 'quest_hunt_mirrorlake_haul',
    order: 31,
    name: 'Hunt: Mirrorlake Smokehouse Haul',
    category: 'skilling',
    difficulty: 'novice',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 1,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Quest Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Fountain Plaza Quest Board',
    startHint: 'Check the Valenhold Quest Board in Fountain Plaza to accept this lakeside fishing & cooking contract.',
    shortSummary:
      'Town board warrant: catch 10 fish around Mirrorlake Shores and cook 5 fish meals at a hearth kitchen for gold, Fishing & Cooking XP, and Starlight Stones.',
    requirements: {},
    acceptDialogue: {
      greeting:
        'POSTED BY THE LAKESIDE SMOKEHOUSE: Haul 10 fresh catches from Mirrorlake Shores and cook 5 fish dishes at the lakeside hearth, then sign off at the Valenhold Quest Board!',
      acceptLabel: 'Accept Hunt: Mirrorlake Smokehouse Haul',
      acceptedReply: 'Warrant pinned! Catch 10 fish at Mirrorlake Shores and cook 5 hot meals.'
    },
    stages: [
      {
        id: 'catch_mirrorlake_10',
        journalEntry: 'I accepted a lakeside supply warrant from the Valenhold Quest Board: catch 10 fish at Mirrorlake Shores.',
        objectiveLabel: 'Catch 10 fish at Mirrorlake Shores',
        objective: {
          kind: 'gather_fish',
          zoneId: 'mirrorlake',
          count: 10,
          targetName: 'Mirrorlake Fish'
        }
      },
      {
        id: 'cook_mirrorlake_5',
        journalEntry: 'I hauled 10 fresh catches! Now I should cook 5 meals at the Mirrorlake brick kitchen or any hearth.',
        objectiveLabel: 'Cook 5 fish meals at a cooking station',
        objective: {
          kind: 'cook_recipe',
          count: 5,
          targetName: 'Cooked Fish Meals'
        }
      },
      {
        id: 'claim_mirrorlake_board',
        journalEntry: 'All 10 fish caught and 5 meals cooked! I can claim my payout at the Valenhold Quest Board.',
        objectiveLabel: 'Claim reward at Valenhold Quest Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Board Warrant] Claim Smokehouse Haul Payout',
          npcReply: 'Valenhold Quest Board stamped PAID! Enjoy your Fishing & Cooking XP, Starlight Stones, and gold.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 260,
      xp: 1000,
      skillXp: { fishing: 220, cooking: 200 },
      items: [
        { templateId: 'starlight_stone', quantity: 2 },
        { templateId: 'grilled_perch', quantity: 4 }
      ],
      summaryLines: ['1 Quest Point & 1,000 Hero XP', '+220 Fishing XP & +200 Cooking XP', '2× Starlight Stone & 260 Gold']
    },
    completionSummary: 'You filled the Mirrorlake Smokehouse Haul warrant at the Valenhold Quest Board!'
  },

  quest_hunt_ironpeak_depths: {
    id: 'quest_hunt_ironpeak_depths',
    order: 32,
    name: 'Hunt: Ironpeak Shaft Clearance',
    category: 'combat',
    difficulty: 'novice',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_valenhold',
    startNpcName: 'Valenhold Quest Board',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Fountain Plaza Quest Board',
    startHint: 'Check the Valenhold Quest Board at Level 10+ for this ore-hauling & Deep Shafts monster clearance warrant.',
    shortSummary:
      'Town board warrant: mine 12 ores in Ironpeak, then clear 30 monsters inside Ironpeak Deep Shafts for Mining XP, Starlight Stones, and a 60% Weapon Scroll.',
    requirements: { minLevel: 10 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE QUARRY FOREMEN: Mine 12 ore seams and push into Ironpeak Deep Shafts to clear 30 cavern monsters blocking the lower mithril galleries!',
      acceptLabel: 'Accept Hunt: Ironpeak Shaft Clearance (30 Kills)',
      acceptedReply: 'Warrant signed! Mine 12 ores, clear 30 Deep Shafts foes, and claim your payout at the Valenhold Quest Board.'
    },
    stages: [
      {
        id: 'mine_ironpeak_10',
        journalEntry: 'I pulled a Quarry Foreman warrant from the Valenhold Quest Board: mine 12 ore seams.',
        objectiveLabel: 'Mine 12 ore veins',
        objective: {
          kind: 'mine_ore',
          count: 12,
          targetName: 'Ironpeak Ores'
        }
      },
      {
        id: 'clear_ironpeak_depths_18',
        journalEntry: 'I mined 12 ore veins! Next, push into Ironpeak Deep Shafts and clear 30 monsters.',
        objectiveLabel: 'Defeat 30 monsters in Ironpeak Deep Shafts',
        objective: {
          kind: 'kill_monster',
          zoneId: 'ironpeak_depths',
          count: 30,
          targetName: 'Deep Shafts Monsters'
        }
      },
      {
        id: 'claim_ironpeak_board',
        journalEntry: 'The Deep Shafts galleries are clear! Return to the Valenhold Quest Board to claim my reward.',
        objectiveLabel: 'Claim reward at Valenhold Quest Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Board Warrant] Claim Shaft Clearance Payout',
          npcReply: 'Valenhold Quest Board stamped PAID! Take your Mining XP, Starlight Stones, 60% Weapon Scroll, and gold.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 840,
      xp: 3600,
      skillXp: { mining: 420, smithing: 280 },
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 3,600 Hero XP', '+420 Mining & +280 Smithing XP', '4× Starlight Stone, 1× 60% Weapon Scroll & 840 Gold']
    },
    completionSummary: 'You cleared 30 Ironpeak Deep Shafts foes and collected the Valenhold Quest Board payout!'
  },

  quest_hunt_dunes_mirage: {
    id: 'quest_hunt_dunes_mirage',
    order: 33,
    name: 'Hunt: Caravan Trail Purge',
    category: 'combat',
    difficulty: 'intermediate',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_sunscorched_dunes',
    startNpcName: 'Oasis Caravan Quest Board',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes — Oasis Sanctuary Board',
    startHint: 'Check the Oasis Caravan Quest Board in Sunscorched Dunes at Level 62+ for this 25-kill desert hunt.',
    shortSummary:
      'Regional board warrant: clear 25 desert foes across Sunscorched Dunes to secure the oasis caravan trails for high-tier XP, Starlight Stones, and a Warding Charm.',
    requirements: { minLevel: 62 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE OASIS CARAVANS: Desert stalkers and Sand Djinns are ambushing supply trains. Clear 25 monsters across Sunscorched Dunes and claim your bounty at the Oasis Board!',
      acceptLabel: 'Accept Hunt: Caravan Trail Purge (25 Kills)',
      acceptedReply: 'Warrant sealed! Put down 25 Sunscorched Dunes monsters and collect at the Oasis Board.'
    },
    stages: [
      {
        id: 'cull_dunes_25',
        journalEntry: 'I pulled a caravan hunt warrant from the Oasis Caravan Quest Board: defeat 25 monsters in Sunscorched Dunes.',
        objectiveLabel: 'Defeat 25 monsters in Sunscorched Dunes',
        objective: {
          kind: 'kill_monster',
          zoneId: 'sunscorched_dunes',
          count: 25,
          targetName: 'Sunscorched Dunes Monsters'
        }
      },
      {
        id: 'claim_dunes_board',
        journalEntry: 'I cleared 25 foes across Sunscorched Dunes! Return to the Oasis Caravan Quest Board to claim my reward.',
        objectiveLabel: 'Claim reward at Oasis Caravan Quest Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_sunscorched_dunes',
          buttonLabel: '[Board Warrant] Claim Caravan Trail Purge Payout',
          npcReply: 'Oasis Caravan Quest Board stamped PAID! The desert spice trains travel safe thanks to you.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2400,
      xp: 9800,
      items: [
        { templateId: 'starlight_stone', quantity: 5 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 9,800 Hero XP', '5× Starlight Stone & 1× Warding Charm', '2,400 Gold Bounty']
    },
    completionSummary: 'You secured the Sunscorched Dunes caravan routes and collected the Oasis Quest Board bounty!'
  },

  quest_hunt_frostpeak_vanguard: {
    id: 'quest_hunt_frostpeak_vanguard',
    order: 34,
    name: 'Hunt: Summit Watch Vanguard',
    category: 'combat',
    difficulty: 'experienced',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_frostpeak',
    startNpcName: 'Frostpeak Watch Board',
    startZoneId: 'frostpeak_summit',
    startLocationHint: 'Frostpeak Summit — Alpine Camp Board',
    startHint: 'Check the Frostpeak Watch Board at Level 82+ for this 25-kill Frostpeak Summit hunt.',
    shortSummary:
      'Regional board warrant: push back 25 alpine beasts on Frostpeak Summit for massive Hero XP, Starlight Stones, and a 60% Weapon Scroll.',
    requirements: { minLevel: 82 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE SUMMIT WATCH: Frost Yetis and Glacier Wyrms are closing in on the camp. Defeat 25 foes on Frostpeak Summit and collect your Vanguard payout at the board!',
      acceptLabel: 'Accept Hunt: Summit Watch Vanguard (25 Kills)',
      acceptedReply: 'Warrant pinned! Defeat 25 Frostpeak Summit monsters and return to the Watch Board.'
    },
    stages: [
      {
        id: 'cull_frostpeak_25',
        journalEntry: 'I pulled an alpine warrant from the Frostpeak Watch Board: defeat 25 monsters on Frostpeak Summit.',
        objectiveLabel: 'Defeat 25 monsters on Frostpeak Summit',
        objective: {
          kind: 'kill_monster',
          zoneId: 'frostpeak_summit',
          count: 25,
          targetName: 'Frostpeak Summit Monsters'
        }
      },
      {
        id: 'claim_frostpeak_board',
        journalEntry: 'I cleared 25 foes on Frostpeak Summit! Return to the Frostpeak Watch Board to claim my reward.',
        objectiveLabel: 'Claim reward at Frostpeak Watch Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_frostpeak',
          buttonLabel: '[Board Warrant] Claim Summit Watch Vanguard Payout',
          npcReply: 'Frostpeak Watch Board stamped PAID! The alpine pass stands secure.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3600,
      xp: 18500,
      items: [
        { templateId: 'starlight_stone', quantity: 6 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 18,500 Hero XP', '6× Starlight Stone & 1× 60% Weapon Scroll', '3,600 Gold Bounty']
    },
    completionSummary: 'You held the alpine ridge and collected the Frostpeak Watch Board vanguard bounty!'
  },

  quest_hunt_caldera_dominion: {
    id: 'quest_hunt_caldera_dominion',
    order: 35,
    name: 'Hunt: Caldera Rim Dominion',
    category: 'combat',
    difficulty: 'master',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_caldera',
    startNpcName: 'Caldera Watch Board',
    startZoneId: 'obsidian_caldera',
    startLocationHint: 'Obsidian Caldera — Watch Brazier Board',
    startHint: 'Check the Caldera Watch Board in Obsidian Caldera at Level 122+ for this 25-kill volcanic hunt.',
    shortSummary:
      'Regional board warrant: banish 25 volcanic monsters across Obsidian Caldera for apex Hero XP, Starlight Stones, and Warding Charms.',
    requirements: { minLevel: 122 },
    acceptDialogue: {
      greeting:
        'POSTED BY THE CALDERA WATCH: Magma Hounds and Pyro Acolytes are overwhelming the rim. Banish 25 volcanic foes across Obsidian Caldera and collect an apex bounty at the Watch Board!',
      acceptLabel: 'Accept Hunt: Caldera Rim Dominion (25 Kills)',
      acceptedReply: 'Basalt warrant claimed! Banish 25 Obsidian Caldera monsters and claim at the Watch Board.'
    },
    stages: [
      {
        id: 'cull_caldera_25',
        journalEntry: 'I pulled a volcanic warrant from the Caldera Watch Board: defeat 25 monsters in Obsidian Caldera.',
        objectiveLabel: 'Defeat 25 monsters in Obsidian Caldera',
        objective: {
          kind: 'kill_monster',
          zoneId: 'obsidian_caldera',
          count: 25,
          targetName: 'Obsidian Caldera Monsters'
        }
      },
      {
        id: 'claim_caldera_board',
        journalEntry: 'I banished 25 volcanic foes in Obsidian Caldera! Return to the Caldera Watch Board to claim my reward.',
        objectiveLabel: 'Claim reward at Caldera Watch Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_caldera',
          buttonLabel: '[Board Warrant] Claim Caldera Rim Dominion Payout',
          npcReply: 'Caldera Watch Board stamped PAID! Your mastery over the volcanic rim is unmatched.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 5800,
      xp: 36000,
      items: [
        { templateId: 'starlight_stone', quantity: 8 },
        { templateId: 'safe_charm', quantity: 2 }
      ],
      summaryLines: ['2 Quest Points & 36,000 Hero XP', '8× Starlight Stone & 2× Warding Charm', '5,800 Gold Bounty']
    },
    completionSummary: 'You dominated the volcanic rim and claimed the Caldera Watch Board bounty!'
  },

  quest_hunt_outpost_catacombs: {
    id: 'quest_hunt_outpost_catacombs',
    order: 35.1,
    name: 'Hunt: Outpost & Catacomb Reckoning',
    category: 'combat',
    difficulty: 'intermediate',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_goblin_outpost',
    startNpcName: 'Outpost Bounty Board',
    startZoneId: 'goblin_outpost',
    startLocationHint: 'Goblin Outpost — North Watchpost Board',
    startHint: 'Check the Outpost Bounty Board in Goblin Outpost at Level 22+ for this 25-kill Era 2 frontier hunt.',
    shortSummary:
      'Regional board warrant: thin out 25 raiders at Goblin Outpost for generous Era 2 Hero XP, Starlight Stones, and a 60% Weapon Scroll.',
    requirements: { minLevel: 22 },
    acceptDialogue: {
      greeting:
        'POSTED BY SCOUT CAPTAIN DREN: Goblin raiders keep swarming the timber stockade! Defeat 25 monsters in Goblin Outpost and collect your frontier payout at the board.',
      acceptLabel: 'Accept Hunt: Outpost & Catacomb Reckoning (25 Kills)',
      acceptedReply: 'Warrant pinned! Defeat 25 Goblin Outpost foes and claim your bounty at the board.'
    },
    stages: [
      {
        id: 'cull_outpost_25',
        journalEntry: 'I pulled an Era 2 warrant from the Outpost Bounty Board: defeat 25 monsters in Goblin Outpost.',
        objectiveLabel: 'Defeat 25 monsters in Goblin Outpost',
        objective: {
          kind: 'kill_monster',
          zoneId: 'goblin_outpost',
          count: 25,
          targetName: 'Goblin Outpost Raiders'
        }
      },
      {
        id: 'claim_outpost_board',
        journalEntry: 'I cleared 25 raiders at Goblin Outpost! Return to the Outpost Bounty Board to claim my reward.',
        objectiveLabel: 'Claim reward at Outpost Bounty Board',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_goblin_outpost',
          buttonLabel: '[Board Warrant] Claim Outpost Frontier Payout',
          npcReply: 'Outpost Bounty Board stamped PAID! Scout Captain Dren sends his regards.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1150,
      xp: 13000,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 13,000 Hero XP', '4× Starlight Stone & 1× 60% Weapon Scroll', '1,150 Gold Bounty']
    },
    completionSummary: 'You broke the Goblin Outpost stockade push and claimed the Outpost Bounty Board warrant!'
  },

  quest_hunt_ruins_citadel: {
    id: 'quest_hunt_ruins_citadel',
    order: 35.2,
    name: 'Hunt: Shattered Ruins Warfront',
    category: 'combat',
    difficulty: 'experienced',
    storyLine: 'side',
    isGrindHunt: true,
    questPoints: 2,
    startNpcId: 'board_ruins',
    startNpcName: 'Shattered Citadel Warboard',
    startZoneId: 'ruins',
    startLocationHint: 'Ashen Ruins — Northern Vanguard Warboard',
    startHint: 'Check the Shattered Citadel Warboard in Ashen Ruins at Level 44+ for this 25-kill Era 3 hunt.',
    shortSummary:
      'Regional board warrant: push back 25 Orc Marauders and Ember Imps in Ashen Ruins for strong Era 3 Hero XP, Starlight Stones, and a Warding Charm.',
    requirements: { minLevel: 44 },
    acceptDialogue: {
      greeting:
        'POSTED BY MARSHAL KAELEN: Orc warbands and Ember Imps are choking the ruins courtyard. Defeat 25 monsters in Ashen Ruins and collect your warfront payout at the board!',
      acceptLabel: 'Accept Hunt: Shattered Ruins Warfront (25 Kills)',
      acceptedReply: 'Warfront order signed! Defeat 25 Ashen Ruins foes and report back to the board.'
    },
    stages: [
      {
        id: 'cull_ruins_25',
        journalEntry: 'I pulled an Era 3 warfront warrant from the Shattered Citadel Warboard: defeat 25 monsters in Ashen Ruins.',
        objectiveLabel: 'Defeat 25 monsters in Ashen Ruins',
        objective: {
          kind: 'kill_monster',
          zoneId: 'ruins',
          count: 25,
          targetName: 'Ashen Ruins Warband'
        }
      },
      {
        id: 'claim_ruins_board',
        journalEntry: 'I drove back 25 foes across Ashen Ruins! Return to the Shattered Citadel Warboard to claim my reward.',
        objectiveLabel: 'Claim reward at Shattered Citadel Warboard',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_ruins',
          buttonLabel: '[Board Warrant] Claim Warfront Bounty Payout',
          npcReply: 'Shattered Citadel Warboard stamped PAID! The vanguard pushes south with your momentum.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2100,
      xp: 9800,
      items: [
        { templateId: 'starlight_stone', quantity: 5 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 9,800 Hero XP', '5× Starlight Stone & 1× Warding Charm', '2,100 Gold Bounty']
    },
    completionSummary: 'You shattered the Ashen Ruins frontline and claimed the Warboard bounty!'
  },

  // ==================== ERA 1 HEARTLAND CROSS-SKILL & EXPLORATION QUESTS ====================
  quest_era1_hearth_and_hunt: {
    id: 'quest_era1_hearth_and_hunt',
    order: 36,
    name: 'Hearth & Boar Roast',
    category: 'skilling',
    difficulty: 'novice',
    storyLine: 'side',
    questPoints: 1,
    startNpcId: 'npc_miller_tobias',
    startNpcName: 'Miller Tobias',
    startZoneId: 'meadows',
    startLocationHint: 'Whispering Meadows — Old Mill Crossroads',
    startHint: 'Speak to Miller Tobias outside the Old Mill ruins in Whispering Meadows (Lv. 4+).',
    shortSummary:
      'Hunt Wild Boars for fresh boar haunches, forage Sunleaf Herbs, and cook a Hearty Boar Roast at a Tier 2 Brick Kitchen to learn how combat drops power up Cooking.',
    requirements: { minLevel: 4 },
    acceptDialogue: {
      greeting:
        'Wild Boars in the north meadow drop prime haunches—pair one with Sunleaf Herbs and oak firewood at a Brick Kitchen and you have a feast that boosts ATK, DEF, and regeneration!',
      acceptLabel: 'Accept: Hearth & Boar Roast',
      acceptedReply: 'Hunt 3 Wild Boars, forage 2 Sunleaf Herbs, and cook 1 Hearty Boar Roast at a Tier 2 Brick Kitchen!'
    },
    stages: [
      {
        id: 'hunt_boars_for_roast',
        journalEntry: 'Miller Tobias told me Wild Boars drop fresh haunches for Cooking. I should defeat 3 Wild Boars in Whispering Meadows.',
        objectiveLabel: 'Defeat 3 Wild Boars in Whispering Meadows',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'wild_boar',
          count: 3,
          targetName: 'Wild Boar'
        }
      },
      {
        id: 'gather_sunleaf_for_roast',
        journalEntry: 'Now I need 2 fresh Sunleaf Herbs to season the boar roast.',
        objectiveLabel: 'Gather 2 Sunleaf Herbs from Herb Patches',
        objective: {
          kind: 'gather_herb',
          herbTemplateId: 'sunleaf_herb',
          count: 2,
          targetName: 'Sunleaf Herb'
        }
      },
      {
        id: 'cook_boar_roast_dish',
        journalEntry:
          "I have boar hunting and herb foraging down! Now cook 1 Hearty Boar Roast (Cooking Lv. 4+) at a Tier 2+ Brick Kitchen (Hilda's Bakery, Valenhold's Tavern Kitchen, Mirrorlake, or Whisperwood).",
        objectiveLabel: 'Cook 1 Hearty Boar Roast (Cooking Lv. 4+) at a Brick Kitchen',
        objective: {
          kind: 'cook_recipe',
          recipeId: 'cook_boar_roast',
          outputTemplateId: 'boar_roast_platter',
          count: 1,
          targetName: 'Hearty Boar Roast'
        }
      },
      {
        id: 'report_tobias_roast',
        journalEntry: 'I cooked a sizzling Hearty Boar Roast! Return to Miller Tobias outside the Old Mill in Whispering Meadows.',
        objectiveLabel: 'Return to Miller Tobias in Whispering Meadows',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_miller_tobias',
          buttonLabel: '[Cross-Skill Quest] Report Boar Roast Cooked',
          npcReply: 'I could smell that Sunleaf sear from the Old Mill! Take these Herb-Seared Skewers and extra Boar Roasts for your adventures.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 220,
      xp: 1400,
      skillXp: { cooking: 160, herblore: 100 },
      items: [
        { templateId: 'angler_herb_skewer', quantity: 2 },
        { templateId: 'boar_roast_platter', quantity: 2 }
      ],
      summaryLines: [
        '1 Quest Point & 1,400 Hero XP',
        '+160 Cooking XP & +100 Herblore XP',
        '2× Herb-Seared Perch Skewer & 2× Hearty Boar Roast',
        '220 Gold'
      ]
    },
    completionSummary: 'You hunted Wild Boars, foraged Sunleaf, and cooked a Hearty Boar Roast for Miller Tobias!'
  },

  quest_era1_slime_crack_delve: {
    id: 'quest_era1_slime_crack_delve',
    order: 37,
    name: 'Crystals of Slime Crack',
    category: 'skilling',
    difficulty: 'novice',
    storyLine: 'side',
    questPoints: 1,
    startNpcId: 'npc_healer',
    startNpcName: 'Sister Elara',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Sanctuary Square',
    startHint: 'Speak to Sister Elara by the Valenhold Sanctuary Fountain (Lv. 5+).',
    shortSummary:
      'Uncover the hidden Slime Crack fissure in southwest Whispering Meadows, defeat 4 Crystal Slimes for Viscous Slime Gel, and brew a Prospector’s Fortune Tonic at the Cauldron.',
    requirements: { minLevel: 5 },
    acceptDialogue: {
      greeting:
        'Scouts spotted a glowing fissure called Slime Crack along Whispering Meadows’ southwest cliffs! Crystal Slimes inside drop pure Viscous Slime Gel—perfect for brewing Prospector’s Fortune Tonics that supercharge every gathering skill.',
      acceptLabel: 'Accept: Crystals of Slime Crack',
      acceptedReply:
        'Find Slime Crack in southwest Whispering Meadows, clear 4 Crystal Slimes, and brew 1 Prospector’s Fortune Tonic inside the Sanctuary Apothecary right beside us!'
    },
    stages: [
      {
        id: 'visit_slime_crack',
        journalEntry: 'Sister Elara asked me to find the hidden Slime Crack cavern along Whispering Meadows’ southwest cliffs.',
        objectiveLabel: 'Discover and enter Slime Crack (SW Whispering Meadows)',
        objective: {
          kind: 'visit_zone',
          zoneId: 'lair_slime_crack',
          zoneName: 'Slime Crack'
        }
      },
      {
        id: 'slay_crystal_slimes',
        journalEntry: 'I found Slime Crack! Now defeat 4 Crystal Slimes inside to collect Viscous Slime Gel.',
        objectiveLabel: 'Defeat 4 Crystal Slimes inside Slime Crack',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'crystal_slime',
          zoneId: 'lair_slime_crack',
          count: 4,
          targetName: 'Crystal Slime'
        }
      },
      {
        id: 'brew_prospector_tonic',
        journalEntry: 'With Viscous Slime Gel and a Sunleaf Herb in hand, brew 1 Prospector’s Fortune Tonic at a Herblore Cauldron.',
        objectiveLabel: 'Brew 1 Prospector’s Fortune Tonic at a Cauldron',
        objective: {
          kind: 'brew_elixir',
          recipeId: 'brew_tonic_prospector',
          outputTemplateId: 'tonic_prospector',
          count: 1,
          targetName: "Prospector's Fortune Tonic"
        }
      },
      {
        id: 'report_elara_slime_crack',
        journalEntry: 'I brewed a shimmering Prospector’s Fortune Tonic! Return to Sister Elara in Valenhold Haven.',
        objectiveLabel: 'Return to Sister Elara in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_healer',
          buttonLabel: '[Cross-Skill Quest] Show Prospector Tonic',
          npcReply: 'Flawless brewing! Keep two extra Prospector’s Tonics and Starlight Stones—remember, tonics stack right on top of cooked food!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 260,
      xp: 1800,
      skillXp: { herblore: 180 },
      items: [
        { templateId: 'tonic_prospector', quantity: 2 },
        { templateId: 'starlight_stone', quantity: 2 }
      ],
      summaryLines: [
        '1 Quest Point & 1,800 Hero XP',
        '+180 Herblore XP',
        "2× Prospector's Fortune Tonic & 2× Starlight Stone",
        '260 Gold'
      ]
    },
    completionSummary: 'You uncovered Slime Crack, felled Crystal Slimes, and brewed a Prospector’s Fortune Tonic for Sister Elara!'
  },

  quest_era1_heartwood_masterwork: {
    id: 'quest_era1_heartwood_masterwork',
    order: 38,
    name: 'Heartwood Masterwork',
    category: 'skilling',
    difficulty: 'intermediate',
    storyLine: 'side',
    questPoints: 2,
    startNpcId: 'npc_warden_sylvi',
    startNpcName: 'Warden Sylvi',
    startZoneId: 'blightwood_glade',
    startLocationHint: 'Blightwood Glade — North Ring Trail',
    startHint: 'Speak to Warden Sylvi along the north trail of Blightwood Glade (Lv. 14+).',
    shortSummary:
      'Uncover Blighted Root Cavern, claim an Elder Blightwood Heartcore from Blightwood’s guardians or Elder Blightwood, bring it to Orin’s Tier 3 Indoor Grand Smithy, and forge a Heartland Sovereign Masterwork (Smithing Lv. 14+)!',
    requirements: { minLevel: 14 },
    acceptDialogue: {
      greeting:
        'An Elder Blightwood Heartcore—dropped by Elder Blightwood, Blight Spore Wardens, or the Crypt Warden—can be tempered inside Orin’s Tier 3 Indoor Grand Smithy (Smithing Lv. 14+) into a Heartland Sovereign Masterwork!',
      acceptLabel: 'Accept: Heartwood Masterwork',
      acceptedReply: 'Uncover Blighted Root Cavern, carry an Elder Blightwood Heartcore to Orin in Valenhold, and forge a Heartland Sovereign Masterwork (Smithing Lv. 14+)!'
    },
    stages: [
      {
        id: 'visit_blight_burrow_masterwork',
        journalEntry: 'Warden Sylvi sent me to uncover the Blighted Root Cavern along Blightwood Glade’s eastern ridge.',
        objectiveLabel: 'Discover and enter Blighted Root Cavern (Blightwood Glade)',
        objective: {
          kind: 'visit_zone',
          zoneId: 'lair_blight_burrow',
          zoneName: 'Blighted Root Cavern'
        }
      },
      {
        id: 'deliver_heartcore_to_orin',
        journalEntry: 'Now earn an Elder Blightwood Heartcore (from Blight Spore Wardens, Elder Blightwood, or the Crypt Warden) and show it to Forgemaster Orin inside his Valenhold Grand Smithy.',
        objectiveLabel: 'Show 1 Elder Blightwood Heartcore to Forgemaster Orin (Valenhold)',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_blacksmith',
          itemTemplateId: 'blightwood_heartcore',
          count: 1,
          consume: false,
          buttonLabel: '[Masterwork Quest] Show Elder Blightwood Heartcore',
          missingHint: 'Bring an Elder Blightwood Heartcore from Elder Blightwood, Blight Spore Wardens (Blighted Root Cavern), or Crypt Warden!',
          npcReply: 'By the bellows, it’s humming with ancient sap-fire! Keep it in your pack and step up to my Tier 3 Grand Anvil right here (Smithing Lv. 14+) to forge your Heartland Sovereign Masterwork!'
        }
      },
      {
        id: 'forge_heartwood_masterwork',
        journalEntry: 'Orin inspected my Heartcore! Forge any Heartland Sovereign Masterwork (Greatsword, Warbow, Runestaff, or Sovereign Mantle — Smithing Lv. 14+) at Orin’s Tier 3 Indoor Grand Foundry.',
        objectiveLabel: "Forge a Heartland Sovereign Masterwork (Smithing Lv. 14+)",
        objective: {
          kind: 'smith_recipe',
          recipeIds: [
            'smith_heartwood_greatsword',
            'smith_heartwood_warbow',
            'smith_heartwood_runestaff',
            'smith_heartwood_mantle'
          ],
          count: 1,
          targetName: 'Heartland Sovereign Masterwork'
        }
      },
      {
        id: 'report_sylvi_masterwork',
        journalEntry: 'I forged a Heartland Sovereign Masterwork in Orin’s Grand Foundry! Return to Warden Sylvi in Blightwood Glade.',
        objectiveLabel: 'Return to Warden Sylvi in Blightwood Glade',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_sylvi',
          buttonLabel: '[Masterwork Quest] Present Heartwood Masterwork',
          npcReply: 'Magnificent—the living grain of the elderwoods sings along the edge! You have truly mastered Heartland Valleys.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 950,
      xp: 4000,
      skillXp: { smithing: 420 },
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'heartland_banquet', quantity: 2 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: [
        '2 Quest Points & 4,000 Hero XP',
        '+420 Smithing XP',
        '4× Starlight Stone, 2× Heartland Feast Banquet & 1× Warding Charm',
        '950 Gold'
      ]
    },
    completionSummary: 'You forged a Heartland Sovereign Masterwork in Orin’s Tier 3 Grand Foundry using an Elder Blightwood Heartcore!'
  },

  quest_era1_forged_for_briar: {
    id: 'quest_era1_forged_for_briar',
    order: 35.5,
    name: 'Forged for the Thicket',
    category: 'skilling',
    difficulty: 'novice',
    storyLine: 'side',
    questPoints: 1,
    startNpcId: 'npc_blacksmith',
    startNpcName: 'Orin the Forgemaster',
    startZoneId: 'valenhold_forge',
    startLocationHint: "Valenhold Haven — Orin's Smithy",
    startHint: "Speak to Orin the Forgemaster inside Orin's Smithy once you reach Level 4.",
    shortSummary:
      'Bridge the road from Whispering Meadows to Briarwood: gather Ironpeak copper, forge a Bronze Pioneer armor piece or Lv.5 mainland weapon upgrade at Orin’s Anvil, and learn how extra crafts fuel your purse.',
    requirements: { minLevel: 4 },
    acceptDialogue: {
      greeting:
        'A Starfall shortsword gets you through the Meadows, sure—but the wolves and spiders past the brook chew right through light starter metal. Smelt fresh Ironpeak bronze and hammer yourself real mainland steel or armor right here on my anvil.',
      acceptLabel: 'Accept: Forged for the Thicket',
      acceptedReply:
        'Head up to Ironpeak Quarry for 6 Copper Ore, smelt Bronze Bars, and forge a Bronze Pioneer armor piece or Lv.5 mainland weapon upgrade at my anvil!'
    },
    stages: [
      {
        id: 'mine_mainland_copper',
        journalEntry:
          'Orin wants me to mine 6 fresh Copper Ore up in Ironpeak Quarry (north-west of Valenhold) to stock my forging bench.',
        objectiveLabel: 'Mine 6 Copper Ore in Ironpeak Quarry',
        objective: {
          kind: 'mine_ore',
          oreTemplateId: 'copper_ore',
          zoneId: 'ironpeak',
          count: 6,
          targetName: 'Ironpeak Copper Ore'
        }
      },
      {
        id: 'forge_mainland_upgrade',
        journalEntry:
          'With mainland ore ready, smelt Bronze Bars and forge any Bronze Pioneer armor piece, Lv.5 power weapon (Forged Bronze Broadsword, Silk-Strung Oak Bow, or Sunleaf Channeler Staff), or Heartland Forged gear at the Forge!',
        objectiveLabel: 'Forge a Bronze Pioneer piece or Lv.5+ Upgrade Gear',
        objective: {
          kind: 'smith_recipe',
          recipeIds: [
            'smith_bronze_traveler_helm',
            'smith_bronze_traveler_cuirass',
            'smith_bronze_traveler_boots',
            'smith_bronze_traveler_buckler',
            'smith_bronze_broadsword',
            'woodcraft_silkstrung_bow',
            'woodcraft_sunleaf_staff',
            'craft_boarhide_bracers',
            'craft_boarhide_vest',
            'smith_heartland_ward_helm',
            'smith_heartland_ward_mail',
            'smith_heartland_ward_greaves'
          ],
          count: 1,
          targetName: 'Forged Mainland Gear'
        }
      },
      {
        id: 'report_orin_forged',
        journalEntry:
          'Freshly forged mainland gear in hand! Let me show Orin the Forgemaster inside Orin’s Smithy.',
        objectiveLabel: "Show your forged gear to Orin inside Orin's Smithy",
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_blacksmith',
          buttonLabel: '[Forged for the Thicket] Show Orin your mainland craftwork',
          npcReply:
            'Now THAT has ring to it! Wear your best set into Briarwood and the PQs—and whenever you mine extra ore to level Smithing, hammer spare pieces and sell them to Bram or on Aurelia’s Grand Exchange for clean profit!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 260,
      xp: 1600,
      skillXp: { mining: 120, smithing: 180 },
      items: [
        { templateId: 'bronze_bar', quantity: 3 },
        { templateId: 'starlight_stone', quantity: 2 }
      ],
      summaryLines: [
        '1 Quest Point & 1,600 Hero XP',
        '+180 Smithing XP & +120 Mining XP',
        '3× Bronze Bar, 2× Starlight Stone & 260 Gold'
      ]
    },
    completionSummary:
      'You mined Ironpeak Copper, forged real mainland combat gear, and learned how crafting spare sets turns skilling into steady gold!'
  },

  // ==================== STARFALL ARCHIPELAGO PROLOGUE (4-MAP HANDS-ON TUTORIAL) ====================
  quest_tut_01_awakening: {
    id: 'quest_tut_01_awakening',
    order: 901,
    name: 'Starfall Ch. 1: Waking on the Shore',
    difficulty: 'novice',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Starfall 1/6',
    isTutorialQuest: true,
    nextQuestId: 'quest_tut_02_training_yard',
    questPoints: 0,
    shortSummary: 'Leave the storm-broken Dawnrunner behind, dry off with Elder Lyra at Starfall Watchhouse, and check her Watchhouse Ledger in Quests (J) to see who along the east road needs help.',
    startNpcId: 'npc_tutorial_guide',
    startNpcName: 'Elder Lyra',
    startZoneId: 'tutorial_island',
    startLocationHint: 'Starfall Landing • Watchhouse Square',
    startHint: 'Head east from the Dawnrunner wreckage into Starfall Watchhouse Square and speak with Elder Lyra.',
    requirements: {},
    onStageItems: {
      meet_lyra: [{ templateId: 'starfall_novice_cape', quantity: 1 }]
    },
    acceptDialogue: {
      greeting:
        'Easy there—your fingers are blue from the surf! That freak violet squall broke the Dawnrunner on our reef before dawn. Step up to the watchhouse hearth and let’s wrap something dry over your shoulders.',
      acceptLabel: 'Speak with Elder Lyra',
      acceptedReply: 'I pulled a fresh wool Starfall Novice Cape out of the cedar chest for you—slip it on from your Bag before the sea breeze chills you through.'
    },
    stages: [
      {
        id: 'meet_lyra',
        journalEntry: 'A freak violet squall broke the Valenhold ferry Dawnrunner on Starfall’s reef before dawn. Elder Lyra is waving from the warm brazier in Watchhouse Square just east of the wreckage.',
        objectiveLabel: 'Head east from the wreck & speak with Elder Lyra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tutorial_guide',
          buttonLabel: 'Speak with Elder Lyra',
          npcReply:
            'You took the worst of that squall and still walked up under your own steam. Slip this dry wool Starfall Novice Cape on from your Bag—and I’ve jotted down every neighbor who needs help after the storm in my watchhouse ledger.'
        }
      },
      {
        id: 'equip_novice_cape',
        journalEntry:
          'Elder Lyra tucked a warm Starfall Novice Cape into my Bag! I should open Bag (I) and fasten it on before the reef wind cuts through me.',
        objectiveLabel: 'Open Bag (I) & equip Starfall Novice Cape',
        objective: {
          kind: 'equip_item',
          itemTemplateId: 'starfall_novice_cape',
          targetName: 'Starfall Novice Cape'
        }
      },
      {
        id: 'inspect_quest_journal',
        journalEntry:
          'Dry wool feels a world better! Elder Lyra noted everyone along the east road digging out from the storm—open Quests (J) or tap the top-left Quest Tracker and inspect a quest to see its Start NPC, location, and HUD Pin.',
        objectiveLabel: 'Open Quests (J) & inspect a quest',
        objective: {
          kind: 'open_quest_journal',
          targetName: 'Quest Journal'
        }
      },
      {
        id: 'report_lyra_gear',
        journalEntry: 'I’ve got the Watchhouse Ledger straight in my Quests journal. Let me check back with Elder Lyra to see who needs a hand first.',
        objectiveLabel: 'Speak with Elder Lyra again',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tutorial_guide',
          buttonLabel: 'Show Elder Lyra the cape fits',
          npcReply:
            'Color back in your cheeks at last! Captain Garrick just sent word from the Training Yard north-east of here—the Dawnrunner’s salt-beef casks washed into Tidepool Cove, and reef critters have his salvage boys pinned off the beach.'
        }
      }
    ],
    rewards: {
      questPoints: 0,
      gold: 35,
      xp: 380,
      summaryLines: ['Level Up to Lv. 2 (+5 Stat Points & +1 Ability Point)', '35 Gold', 'Unlocks Captain Garrick’s Training Yard']
    },
    completionSummary: 'You dried off at Starfall Watchhouse, studied Elder Lyra’s storm-relief ledger, and earned your first level up!'
  },

  quest_tut_02_training_yard: {
    id: 'quest_tut_02_training_yard',
    order: 902,
    name: 'Starfall Ch. 2: Stick, Step & Survival',
    difficulty: 'novice',
    category: 'combat',
    storyLine: 'main',
    chapterLabel: 'Starfall 2/6',
    isTutorialQuest: true,
    nextQuestId: 'quest_tut_03_grove_survival',
    questPoints: 0,
    shortSummary:
      'Prove your stance and Step footwork on Captain Garrick’s training dummies, invest your fresh Level 2 points, and drive 6 reef critters off the Dawnrunner’s stranded supply casks in Tidepool Cove.',
    startNpcId: 'npc_tut_captain',
    startNpcName: 'Captain Garrick',
    startZoneId: 'tutorial_island',
    startLocationHint: 'Starfall Landing • North-East Training Yard',
    startHint: 'Speak with Captain Garrick in the fenced Training Yard north-east of Elder Lyra.',
    requirements: { completedQuests: ['quest_tut_01_awakening'] },
    acceptDialogue: {
      greeting:
        'Half the Dawnrunner’s supply casks washed into Tidepool Cove, and now Tidepool Slimes and Sand Crabs have my salvage crew pinned off the sand! Before I let you wade in waving driftwood, prove your footing on my straw dummies.',
      acceptLabel: 'Begin Combat Training',
      acceptedReply: 'Good spine! Give those straw dummies four honest strikes first so I can see how you keep your weight.'
    },
    stages: [
      {
        id: 'hit_dummies',
        journalEntry: 'Captain Garrick refuses to send me toward Tidepool Cove’s snapping claws unprepared—land 4 solid strikes on his Straw Practice Dummies first.',
        objectiveLabel: 'Land 4 attacks on Straw Practice Dummies',
        objective: {
          kind: 'attack_dummy',
          count: 4,
          targetName: 'Dummy Strikes'
        }
      },
      {
        id: 'cast_step',
        journalEntry: 'Garrick wants to see me dodge clean past a crab lunge—test my Step dodge (Shift / Step button).',
        objectiveLabel: 'Use your Step dodge ability (Shift / Step)',
        objective: {
          kind: 'use_move_ability',
          count: 1,
          targetName: 'Step Dodge'
        }
      },
      {
        id: 'cast_combat_ability',
        journalEntry:
          'Next drill: aim and land 3 hits with Pebble (Slot 1 — tap or hold-and-aim the ability button) so I can pick off skittering crabs.',
        objectiveLabel: 'Hit targets 3 times with Pebble (Slot 1)',
        objective: {
          kind: 'hit_combat_ability',
          count: 3,
          targetName: 'Combat Ability Hits'
        }
      },
      {
        id: 'spend_ability_point',
        journalEntry:
          'Surviving the wreck sharpened my instincts—open Abilities and invest my Ability Point before hitting the sand.',
        objectiveLabel: 'Open Abilities & spend 1 Ability Point',
        objective: {
          kind: 'spend_sp',
          count: 1,
          targetName: 'Ability Point Spent'
        }
      },
      {
        id: 'spend_stat_point',
        journalEntry:
          'Put my fresh Level 2 Stat Points to work too—open Stats / Character and build up my attributes.',
        objectiveLabel: 'Open Stats & spend Stat Points',
        objective: {
          kind: 'spend_ap',
          count: 1,
          targetName: 'Stat Points Spent'
        }
      },
      {
        id: 'clear_tidepool_cove',
        journalEntry:
          'Stance checked and points spent! Head south to Tidepool Cove and drive 6 Tidepool Slimes or Sand Crabs away from the Dawnrunner’s stranded supply casks.',
        objectiveLabel: 'Clear 6 critters from Tidepool Cove',
        objective: {
          kind: 'kill_monster',
          zoneId: 'tutorial_island',
          count: 6,
          targetName: 'Tidepool Critters'
        }
      },
      {
        id: 'report_garrick',
        journalEntry: 'The supply casks in Tidepool Cove are clear for Garrick’s salvage crew—though my bruised knuckles are begging for a forged weapon! Report back to Captain Garrick.',
        objectiveLabel: 'Report back to Captain Garrick',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_captain',
          buttonLabel: 'Report Tidepool Cove cleared',
          npcReply:
            'Look down the shingle—my salvage crew is already rolling those salt-beef barrels to high ground! Take proper Starter Armor and my spare Starfall Training Gloves off the rack, then head east to Starfall Grove—Old Reed twisted his knee in the gale and Pip’s camp larder is running bare.'
        }
      }
    ],
    rewards: {
      questPoints: 0,
      gold: 50,
      xp: 340,
      items: [{ templateId: 'starfall_training_gloves', quantity: 1 }],
      classItems: {
        knight: [{ templateId: 'squire_hauberk', quantity: 1 }],
        wizard: [{ templateId: 'initiate_robe', quantity: 1 }],
        ranger: [{ templateId: 'scout_jerkin', quantity: 1 }]
      },
      summaryLines: [
        'Your First Starter Chest Armor (Squire Hauberk / Initiate Robe / Scout Jerkin)',
        'Starfall Training Gloves (+2 ATK/MAG, +1 DEF)',
        '50 Gold & 340 Hero XP',
        'Road East → Starfall Grove'
      ]
    },
    completionSummary:
      'You cleared the Dawnrunner’s supply casks in Tidepool Cove and earned your first Chest Armor and Training Gloves from Captain Garrick!'
  },

  quest_tut_03_grove_survival: {
    id: 'quest_tut_03_grove_survival',
    order: 903,
    name: 'Starfall Ch. 3: Shore, Timber & Hearth',
    difficulty: 'novice',
    category: 'skilling',
    storyLine: 'main',
    chapterLabel: 'Starfall 3/6',
    isTutorialQuest: true,
    nextQuestId: 'quest_tut_04_copper_and_anvil',
    questPoints: 0,
    shortSummary:
      'Help restock Starfall Grove’s storm-emptied camp larder—borrow injured Old Reed’s Net for fresh perch, split dry oak after Callum’s woodshed collapsed, and roast Grilled Silver Perch with Pip for your Food Quickslot (Q).',
    startNpcId: 'npc_tut_angler',
    startNpcName: 'Old Reed the Angler',
    startZoneId: 'tutorial_grove',
    startLocationHint: 'Starfall Grove • Waterfall Pond Pier (South-West)',
    startHint: 'Take the east road from Starfall Landing into Starfall Grove and follow the south fork to Old Reed by the waterfall pond.',
    requirements: { completedQuests: ['quest_tut_02_training_yard'] },
    onAcceptItems: [{ templateId: 'starfall_practice_net', quantity: 1 }],
    onStageItems: {
      meet_woodsman_callum: [{ templateId: 'starfall_practice_hatchet', quantity: 1 }]
    },
    acceptDialogue: {
      greeting:
        'Twisted my knee hauling creels out of that violet surge, and with Voss’s ferry crew stuck on shore Pip’s camp kettle is bone dry! I tucked my lucky Practice Net into your Bag—equip it to your Tool Belt from Bag (I) so you can haul fresh perch without stowing your weapon.',
      acceptLabel: 'Take Old Reed’s Practice Net',
      acceptedReply:
        'My Net is in your Bag! Open Bag (I), tap Starfall Practice Net, and hit To Tool Belt — then peek at Character (C) → Belt once to see all 7 Tool Belt slots before casting off my pier!'
    },
    stages: [
      {
        id: 'equip_reed_net',
        journalEntry:
          'Old Reed wrenched his knee in the gale and loaned me his Starfall Practice Net so Pip’s camp kitchen gets fresh perch. Open Bag (I), tap Starfall Practice Net, and hit To Tool Belt.',
        objectiveLabel: 'Equip Net to Tool Belt from Bag (I)',
        objective: {
          kind: 'equip_item',
          itemTemplateId: 'starfall_practice_net',
          requireToolBelt: true,
          targetName: 'Starfall Practice Net'
        }
      },
      {
        id: 'inspect_tool_belt',
        journalEntry:
          'Reed’s Practice Net snapped right onto my Tool Belt! Open Character (C) → Belt once to see all 7 gathering tool slots and features before casting off the pier.',
        objectiveLabel: 'Inspect Tool Belt (Character → Belt)',
        objective: {
          kind: 'open_tool_belt_tab',
          targetName: 'Tool Belt'
        }
      },
      {
        id: 'catch_grove_fish',
        journalEntry:
          'Reed’s Practice Net is clipped cleanly to my Tool Belt while my weapon stays ready! Step onto Waterfall Pond Pier and haul 4 fresh fish for the stranded crew.',
        objectiveLabel: 'Net 4 fish from Waterfall Pond Pier',
        objective: {
          kind: 'gather_fish',
          zoneId: 'tutorial_grove',
          count: 4,
          targetName: 'Starfall Fish'
        }
      },
      {
        id: 'meet_woodsman_callum',
        journalEntry:
          'Fresh perch hauled for Pip’s kettle! Word is the storm dropped a branch through Forester Callum’s woodshed—hike north into Whispering Timber Copse and see if he needs help splitting dry oak.',
        objectiveLabel: 'Speak with Forester Callum (NW Copse)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_woodsman',
          buttonLabel: 'Offer Callum a hand with dry oak',
          npcReply:
            'A wind-snapped oak bough punched right through my woodshed and soaked every split cord inside! I tucked my Practice Hatchet into your Bag—equip it to your Tool Belt right from Bag (I) and split 4 dry Oak Logs before Pip’s coals die!'
        }
      },
      {
        id: 'equip_callum_hatchet',
        journalEntry:
          'Forester Callum loaned me his Starfall Practice Hatchet so we can replace his soaked cordwood! Open Bag (I), tap Starfall Practice Hatchet, and hit To Tool Belt.',
        objectiveLabel: 'Equip Hatchet to Tool Belt from Bag',
        objective: {
          kind: 'equip_item',
          itemTemplateId: 'starfall_practice_hatchet',
          requireToolBelt: true,
          targetName: 'Starfall Practice Hatchet'
        }
      },
      {
        id: 'chop_grove_oak',
        journalEntry:
          'Hatchet belted! Split 4 dry Oak Logs from the sunlit oaks in Whispering Timber Copse so Pip’s hearth burns hot through supper.',
        objectiveLabel: 'Chop 4 Oak Logs in Timber Copse',
        objective: {
          kind: 'chop_tree',
          zoneId: 'tutorial_grove',
          count: 4,
          targetName: 'Oak Logs'
        }
      },
      {
        id: 'inspect_resource_pouches',
        journalEntry:
          'Notice all that wet perch and split oak didn’t jam up my 32-slot Backpack! Open Bag (I) → Pouches to see how Resource Pouches hold raw catches, timber, and ore neatly for crafting.',
        objectiveLabel: 'Open Bag (I) → Pouches tab',
        objective: {
          kind: 'open_pouch_tab',
          targetName: 'Resource Pouches'
        }
      },
      {
        id: 'meet_cook_pip',
        journalEntry:
          'Fresh silver perch and dry heartwood packed neatly in my Resource Pouches! Carry them southeast across the meadow to Pip the Camp Cook before the ferry crew riots.',
        objectiveLabel: 'Speak with Pip the Camp Cook (SE Camp)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_pip',
          buttonLabel: 'Bring Pip fresh perch & dry oak',
          npcReply:
            'Bless your boots—silver perch and dry heartwood just before the coals gave out! Hot cooked food is what keeps a real adventurer alive in battle—step up to my Hearthside Kitchen behind me and roast 2 Grilled Silver Perch!'
        }
      },
      {
        id: 'cook_hearth_meal',
        journalEntry:
          'Step up to Pip’s Starfall Hearthside Kitchen and roast 2 Grilled Silver Perch — hot cooked food is my lifeline for HP healing in battle!',
        objectiveLabel: 'Cook 2 Grilled Perch at Pip’s Kitchen',
        objective: {
          kind: 'cook_recipe',
          count: 2,
          targetName: 'Cooked Meals'
        }
      },
      {
        id: 'bind_food_quickslot',
        journalEntry:
          'Two sizzling Grilled Perch fresh off the grate! Open Bag (I), tap Grilled Silver Perch, and bind it to my Food Quickslot (Q) for 1-tap HP healing mid-fight.',
        objectiveLabel: 'Bind Grilled Perch to Food Quickslot (Q)',
        objective: {
          kind: 'bind_quick_consumable',
          itemTemplateIds: [
            'grilled_perch',
            'seared_trout',
            'smoked_bass',
            'golden_carp_feast',
            'angler_herb_skewer',
            'boar_roast_platter'
          ],
          targetName: 'Grilled Perch'
        }
      },
      {
        id: 'report_pip',
        journalEntry: 'Supper is roaring on the hearth and Grilled Perch is loaded into my Food Quickslot (Q)! Check back with Pip before heading up to Copper Cut Quarry.',
        objectiveLabel: 'Speak with Pip the Camp Cook',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_pip',
          buttonLabel: 'Show Pip my Food Quickslot (Q)',
          npcReply:
            'Golden skin and the ferry deckhands are grinning again! Tuck two extra Grilled Perch in your pack—then take the north mine arch to Copper Cut Quarry. The storm snapped Taggart’s ore-cart axle, yet cracked open a gleaming new copper vein right behind him!'
        }
      }
    ],
    rewards: {
      questPoints: 0,
      gold: 50,
      xp: 320,
      skillXp: { fishing: 60, woodcutting: 60, cooking: 65 },
      items: [{ templateId: 'grilled_perch', quantity: 2 }],
      summaryLines: ['Fishing, Woodcutting & Cooking XP Boost', '2× Grilled Perch, 50 Gold & 320 Hero XP', 'North Quarry Arch → Prospector Taggart']
    },
    completionSummary:
      'You restocked Starfall Grove’s storm-emptied camp larder with Old Reed, Forester Callum, and Pip—mastering your Tool Belt, Resource Pouches, Hearth Cooking, and Food Quickslot (Q)!'
  },

  quest_tut_04_copper_and_anvil: {
    id: 'quest_tut_04_copper_and_anvil',
    order: 904,
    name: 'Starfall Ch. 4: Quarry & Bronze Anvil',
    difficulty: 'novice',
    category: 'skilling',
    storyLine: 'main',
    chapterLabel: 'Starfall 4/6',
    isTutorialQuest: true,
    nextQuestId: 'quest_tut_05_herbs_and_runes',
    questPoints: 0,
    shortSummary:
      'Help Prospector Taggart mine a fresh storm-split copper vein while he patches his broken cart axle, then carry the ore to Apprentice Bramwell to pour Bronze Bars and forge your first real Bronze Weapon.',
    startNpcId: 'npc_tut_miner',
    startNpcName: 'Prospector Taggart',
    startZoneId: 'tutorial_grove',
    startLocationHint: 'Starfall Grove • Copper Cut Quarry (North-Central)',
    startHint: 'Walk north from the Grove central crossroads through the timber mine arch and speak with Prospector Taggart.',
    requirements: { completedQuests: ['quest_tut_03_grove_survival'] },
    onAcceptItems: [{ templateId: 'starfall_practice_pickaxe', quantity: 1 }],
    onStageItems: {
      meet_smith_bramwell: [{ templateId: 'oak_log', quantity: 2 }]
    },
    acceptDialogue: {
      greeting:
        'Storm dropped loose shale square onto my ore-cart axle—YET look what it split open in the cliff face: the purest ribbon of Starfall Copper in ten winters! Equip my spare Practice Pickaxe to your Tool Belt from Bag (I) and chip 6 Copper Ore free before rain washes mud back over it!',
      acceptLabel: 'Take Taggart’s Pickaxe & Mine Copper',
      acceptedReply:
        'Pickaxe is in your Bag! Open Bag (I), tap Starfall Practice Pickaxe, and hit To Tool Belt — then chip 6 chunks of virgin Copper Ore off that fresh quarry wall.'
    },
    stages: [
      {
        id: 'equip_taggart_pickaxe',
        journalEntry:
          'Prospector Taggart is stuck splinting his broken cart axle and loaned me his Practice Pickaxe so the newly exposed copper vein doesn’t get buried. Open Bag (I), tap Starfall Practice Pickaxe, and hit To Tool Belt.',
        objectiveLabel: 'Equip Pickaxe to Tool Belt from Bag',
        objective: {
          kind: 'equip_item',
          itemTemplateId: 'starfall_practice_pickaxe',
          requireToolBelt: true,
          targetName: 'Starfall Practice Pickaxe'
        }
      },
      {
        id: 'mine_copper',
        journalEntry: 'Pickaxe belted! Chip 6 chunks of virgin Copper Ore off Taggart’s storm-split cliff seam before loose scree covers it.',
        objectiveLabel: 'Mine 6 Copper Ore in Copper Cut Quarry',
        objective: {
          kind: 'mine_ore',
          zoneId: 'tutorial_grove',
          count: 6,
          targetName: 'Copper Ore'
        }
      },
      {
        id: 'meet_smith_bramwell',
        journalEntry:
          'Six gleaming chunks of pure Starfall Copper in my Pouch! Carry them east along the quarry ridge to Apprentice Bramwell—he’s been itching to forge a real weapon instead of iron nails.',
        objectiveLabel: 'Carry ore east to Apprentice Bramwell',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_smith',
          buttonLabel: 'Bring Bramwell fresh vein copper',
          npcReply:
            'Look at the fire in that ore! I tossed two seasoned oak blanks into your Pouch so you can see both core benches of a Lutik workshop: smelt bars & forge blades, armor, and arrowheads at the Anvil; and carve wooden bows, arrows, fishing rods, weapon grips, and oak caster staves at the Fletching & Woodcraft Bench! Smelt 2 Bronze Bars first, then craft your class weapon at its matching bench!'
        }
      },
      {
        id: 'smelt_bronze_bars',
        journalEntry:
          'Bramwell’s bellows are roaring! Step to the Starfall Quarry Forge & Anvil and smelt 2 clean Bronze Bars from Taggart’s fresh Copper Ore.',
        objectiveLabel: 'Smelt 2 Bronze Bars at the Forge',
        objective: {
          kind: 'smith_recipe',
          recipeId: 'smelt_bronze_bar',
          count: 2,
          targetName: 'Bronze Bars'
        }
      },
      {
        id: 'forge_bronze_weapon',
        journalEntry:
          'Two glowing Bronze Bars cooled and ready! Step to my class’s workshop bench — Anvil (Knight: Bronze Shortsword) or Fletching & Woodcraft Bench (Bowman: Cured Oak Shortbow, Wizard: Runed Oak Staff) — and craft my first real weapon!',
        objectiveLabel: 'Craft your class Starter Weapon at its Workshop Bench',
        objective: {
          kind: 'smith_recipe',
          recipeIds: [
            'smith_starfall_bronze_sword',
            'smith_starfall_oak_shortbow',
            'smith_starfall_bronze_staff'
          ],
          matchPlayerClass: true,
          count: 1,
          targetName: 'Class Starter Weapon'
        }
      },
      {
        id: 'equip_bronze_weapon',
        journalEntry:
          'My own handcrafted Starfall weapon—fresh off the workshop bench! Open Bag (I) and equip it in place of that salt-soaked starter stick.',
        objectiveLabel: 'Open Bag (I) & equip your Crafted Weapon',
        objective: {
          kind: 'equip_item',
          itemTemplateIds: [
            'starfall_bronze_sword',
            'starfall_oak_shortbow',
            'starfall_bronze_staff'
          ],
          matchPlayerClass: true,
          targetName: 'Class Starter Weapon'
        }
      },
      {
        id: 'inspect_skills_guide',
        journalEntry:
          'Bramwell mentioned that higher skill ranks unlock whole armor sets, jewelry, shields, and permanent Milestone Boosts—open Skills (K) and tap any skill card to preview upcoming unlocks.',
        objectiveLabel: 'Open Skills (K) & tap Unlock Guide',
        objective: {
          kind: 'open_skill_guide',
          targetName: 'Skills Unlock Guide'
        }
      },
      {
        id: 'report_bramwell',
        journalEntry: 'My newly crafted weapon feels incredible in hand! Show Apprentice Bramwell before checking on Mystic Talia in Starfall Ruin Glade.',
        objectiveLabel: 'Show your Crafted Weapon to Bramwell',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_smith',
          buttonLabel: 'Show Bramwell my forged Bronze Weapon',
          npcReply:
            'Master Orin back in Valenhold would grin ear to ear seeing work like that! Take this Starfall Bronze Ring I hammered at sunrise, and hurry east to Starfall Ruin Glade—Mystic Talia’s ward-lanterns flickered violet during the squall and she hasn’t sent word since dawn.'
        }
      }
    ],
    rewards: {
      questPoints: 0,
      gold: 60,
      xp: 380,
      skillXp: { mining: 90, smithing: 120 },
      items: [{ templateId: 'starfall_bronze_ring', quantity: 1 }],
      summaryLines: [
        'Your Own Forged Bronze Weapon Equipped!',
        'Starfall Bronze Ring (+2 DEF, +14 HP, +2% Crit)',
        'Mining & Smithing Lv.2+, 60 Gold & 380 Hero XP'
      ]
    },
    completionSummary:
      'You rescued Taggart’s storm-split copper seam, forged your first real Bronze Weapon with Apprentice Bramwell, and earned his Starfall Bronze Ring!'
  },

  quest_tut_05_herbs_and_runes: {
    id: 'quest_tut_05_herbs_and_runes',
    order: 905,
    name: 'Starfall Ch. 5: Ruin Glade Proving Ground',
    difficulty: 'novice',
    category: 'combat',
    storyLine: 'main',
    chapterLabel: 'Starfall 5/6',
    isTutorialQuest: true,
    nextQuestId: 'quest_tut_06_harbor_trial',
    questPoints: 0,
    shortSummary:
      'Take Mystic Talia’s ready-brewed Sapphire Potions (E) and Elixir of Might, bind your MP quickslot, buff up from your Bag, and drive storm-driven Starfall Beetles and ward-draining Moss Wisps out of the cracked northern ruins.',
    startNpcId: 'npc_tut_mystic',
    startNpcName: 'Mystic Talia',
    startZoneId: 'tutorial_ruins',
    startLocationHint: 'Starfall Ruin Glade • Southern Sanctuary Ring',
    startHint: 'Cross east from Starfall Grove into Starfall Ruin Glade and check on Mystic Talia in the southern sanctuary ring.',
    requirements: { completedQuests: ['quest_tut_04_copper_and_anvil'] },
    onAcceptItems: [
      { templateId: 'mana_potion', quantity: 3 },
      { templateId: 'elixir_might', quantity: 1 }
    ],
    acceptDialogue: {
      greeting:
        'A cold violet bolt from that storm cracked our northern ward-stones! Armored Starfall Beetles are pouring out of the roots while rogue Moss Wisps drain the lanterns that keep reef-fog off Starfall Harbor!',
      acceptLabel: 'Take Talia’s Supplies & Clear Ruins',
      acceptedReply:
        'I tucked 3 Sapphire Mana Potions and a fresh Elixir of Might into your Bag! Bind Sapphire Potion to MP Quickslot (E), drink the Elixir of Might straight from Bag (I), and drive those beetles and wisps off our ward-stones!'
    },
    stages: [
      {
        id: 'bind_mp_quickslot',
        journalEntry:
          'Mystic Talia handed me 3 Sapphire Mana Potions! Open Bag (I), tap Sapphire Potion, and bind it to my MP Quickslot (E) so I can refill mana mid-fight with one tap.',
        objectiveLabel: 'Bind Sapphire Potion to MP Quickslot (E)',
        objective: {
          kind: 'bind_quick_consumable',
          itemTemplateIds: ['mana_potion', 'greater_mana_potion', 'supreme_mana_potion'],
          targetName: 'Sapphire Potion'
        }
      },
      {
        id: 'drink_first_elixir',
        journalEntry:
          'MP Quickslot (E) is ready! Unlike Food (Q) and Mana Potions (E), lasting stat-buff Elixirs are drunk straight from my Bag before battle—open Bag (I) and drink Elixir of Might (+12 ATK & +6% Crit) before marching north!',
        objectiveLabel: 'Drink Elixir of Might from Bag (I)',
        objective: {
          kind: 'use_item',
          itemTemplateIds: ['elixir_might', 'elixir_arcana', 'elixir_ironbark', 'tonic_prospector'],
          targetName: 'Elixir of Might'
        }
      },
      {
        id: 'defeat_ruin_beetles',
        journalEntry:
          'Elixir surging, Grilled Perch on Q, Sapphire Potions on E, and my crafted Starfall weapon in hand! March through the northern arch and drive back 4 armored Starfall Beetles.',
        objectiveLabel: 'Drive off 4 Starfall Beetles (North Ruins)',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'tutorial_beetle',
          zoneId: 'tutorial_ruins',
          count: 4,
          targetName: 'Starfall Beetles'
        }
      },
      {
        id: 'defeat_ruin_wisps',
        journalEntry:
          'The armored beetles are routed! Now disperse 3 rogue Moss Wisps siphoning the cracked northern ward-stones so the reef-fog lifts off Starfall Harbor.',
        objectiveLabel: 'Disperse 3 Moss Wisps (North Ruins)',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'tutorial_wisp',
          zoneId: 'tutorial_ruins',
          count: 3,
          targetName: 'Moss Wisps'
        }
      },
      {
        id: 'report_talia',
        journalEntry: 'The trembling in the cracked ward-stones has quieted and the reef-fog is clearing! Return to Mystic Talia.',
        objectiveLabel: 'Speak with Mystic Talia',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_mystic',
          buttonLabel: 'Report the northern ward-stones safe',
          npcReply:
            'Look east—the white reef-fog is already lifting off Starfall Harbor! Take spare Sapphire Potions and another Elixir of Might for Pinch Cove—and once you land in Valenhold, visit Herbalist Maren, Archmage Selene, and Clerk Pippa to unlock Herblore, Enchanting, and Crafting!'
        }
      }
    ],
    rewards: {
      questPoints: 0,
      gold: 65,
      xp: 400,
      items: [
        { templateId: 'mana_potion', quantity: 2 },
        { templateId: 'elixir_might', quantity: 1 }
      ],
      summaryLines: ['2× Sapphire Potion & 1× Elixir of Might', '65 Gold & 400 Hero XP', 'Road East → Starfall Harbor']
    },
    completionSummary:
      'You mastered battle consumables (MP on E & Elixirs from Bag) and steadied Mystic Talia’s cracked northern ward-stones to clear Starfall Harbor’s reef-fog!'
  },

  quest_tut_06_harbor_trial: {
    id: 'quest_tut_06_harbor_trial',
    order: 906,
    name: 'Starfall Ch. 6: Harbor Town & Pinch Cove',
    difficulty: 'novice',
    category: 'combat',
    storyLine: 'main',
    chapterLabel: 'Starfall 6/6',
    isTutorialQuest: true,
    questPoints: 0,
    shortSummary:
      'Chart Valenhold on your World Map (M), visit Shopkeeper Maren in Starfall Harbor Town Square to learn selling loot & buying supplies, topple King Pinch in Pinch Cove to recover Voss’s stolen brass sextant, and sail for Valenhold Haven!',
    startNpcId: 'npc_tut_harbormaster',
    startNpcName: 'Harbormaster Voss',
    startZoneId: 'tutorial_harbor',
    startLocationHint: 'Starfall Harbor • East Pier & Town Square',
    startHint: 'Head east from Starfall Ruin Glade into Starfall Harbor and talk to Harbormaster Voss by the pier.',
    requirements: { completedQuests: ['quest_tut_05_herbs_and_runes'] },
    onStageItems: {
      visit_harbor_merchant: [{ templateId: 'starfall_salvage_goblet', quantity: 1 }]
    },
    acceptDialogue: {
      greeting:
        'Talia’s wards burned the fog clean off the breakwater and the east wind’s rising—only the storm surge dragged King Pinch into Pinch Cove! Before you march up there, chart Valenhold on your map and stop by Shopkeeper Maren in our Harbor Town Square to trade in salvage and stock supplies.',
      acceptLabel: 'Accept the Harbor Trial',
      acceptedReply:
        'Sight the Valenhold crossing on your World Map (M) first—then walk across Starfall Harbor Town Square to Shopkeeper Maren’s shop before challenging King Pinch!'
    },
    stages: [
      {
        id: 'chart_world_map',
        journalEntry: 'Before casting off across the reef, Harbormaster Voss wants me to open the World Map (M) and sight our crossing to Valenhold Haven.',
        objectiveLabel: 'Open the World Map (M) to inspect Valenhold',
        objective: {
          kind: 'open_world_map',
          targetName: 'World Map Charted'
        }
      },
      {
        id: 'visit_harbor_merchant',
        journalEntry:
          'Valenhold charted! Walk across Starfall Harbor Town Square and speak with Shopkeeper Maren outside her Provisioner Shop to learn how town shops work.',
        objectiveLabel: 'Visit Shopkeeper Maren (Harbor Town Square)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_merchant',
          buttonLabel: 'Meet Shopkeeper Maren at her Harbor Shop',
          npcReply:
            'Welcome to Starfall Harbor Town Square! Voss’s crew pulled this Reef-Washed Silver Goblet from the Dawnrunner’s cabin—I tucked it in your Bag. Open my Shop, switch to the Sell tab to trade it for 35 Gold, then pick up a supply from Shop Stock!'
        }
      },
      {
        id: 'sell_at_harbor_shop',
        journalEntry:
          'In Lutik, loot is sold at Town Shops (or Valenhold’s Grand Exchange)—never from the middle of the wilds. Open Shopkeeper Maren’s Shop, switch to the Sell tab, and sell the Reef-Washed Silver Goblet (or any item) for Gold!',
        objectiveLabel: 'Sell an item at Maren’s Harbor Shop (Sell tab)',
        objective: {
          kind: 'sell_item_shop',
          count: 1,
          targetName: 'Item Sold at Town Shop'
        }
      },
      {
        id: 'buy_at_harbor_shop',
        journalEntry:
          'Easy gold—and anything sold by mistake stays safe in Buyback! Now switch to Maren’s Shop Stock tab and buy a useful supply (like arrows, a Town Return Scroll, or a potion) for the road.',
        objectiveLabel: 'Buy a supply from Maren’s Shop (Shop Stock tab)',
        objective: {
          kind: 'buy_item_shop',
          count: 1,
          targetName: 'Supply Bought at Town Shop'
        }
      },
      {
        id: 'accept_harbor_board',
        journalEntry:
          'Every hub town in Lutik posts paid Local Requests & Daily Contracts on its wooden Task Board for pure XP & Gold. Open the Starfall Harbor Task Board and accept BOTH requests — Maren’s Pinch Cove Crab Patrol (a Patrol task where you keep all loot) and Voss’s Ferry Galley Fish Order (a Delivery task that consumes 2 Grilled Perch from your Bag on turn-in). Accepted tasks pin straight onto your 4-slot HUD Task Tracker!',
        objectiveLabel: 'Accept both Harbor Tasks at Starfall Harbor Task Board',
        objective: {
          kind: 'board_accept',
          boardId: 'board_starfall_harbor',
          count: 2,
          targetName: 'Harbor Board Tasks'
        }
      },
      {
        id: 'defeat_king_pinch',
        journalEntry:
          'Both Harbor Tasks are pinned live on my HUD Task Tracker (and I can pin/unpin or drop tasks anytime from the Tasks tab in Q)! March north through the Pier Arch into Pinch Cove, clear the Shore Crabs for Maren’s patrol, and topple King Pinch (Lv.4 Mini-Boss) to recover Voss’s stolen brass storm-sextant!',
        objectiveLabel: 'Defeat King Pinch & clear Crabs in Pinch Cove',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'tutorial_crab_boss',
          zoneId: 'tutorial_harbor',
          count: 1,
          targetName: 'King Pinch'
        }
      },
      {
        id: 'claim_harbor_board',
        journalEntry:
          'Task Board payouts are always claimed back at the exact board where you picked them up! Return to the Starfall Harbor Task Board to deliver and turn in BOTH requests — Maren’s Crab Patrol (loot kept!) and Voss’s Ferry Galley Fish Order (delivers 2 Grilled Perch for Gold, XP & bonus Cooking XP). On mainland hubs like Valenhold you’ll also find 3 rotating Daily Contracts and a Daily Bonus Chest!',
        objectiveLabel: 'Deliver & turn in both tasks at Starfall Harbor Task Board',
        objective: {
          kind: 'board_claim',
          boardId: 'board_starfall_harbor',
          count: 2,
          targetName: 'Harbor Tasks Turned In'
        }
      },
      {
        id: 'stamp_passage_charter',
        journalEntry: 'King Pinch is down, BOTH Starfall Harbor Task Board requests are delivered and paid out, and Harbormaster Voss’s brass storm-sextant is safe in hand! Return to the East Pier to stamp my Passage Charter and sail freely into Valenhold Haven!',
        objectiveLabel: 'Return Voss’s Sextant to unlock the Sailboat',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tut_harbormaster',
          buttonLabel: 'Return Voss’s Sextant & Claim Charter',
          npcReply:
            'MY SEXTANT—NOT EVEN A SCRATCH ON THE GLASS! And my galley crew’s got fresh grilled perch while Maren’s crates are safe—you’ve got the hang of town Task Boards already! Once you dock at Valenhold Haven the realm is completely yours—check hub Task Boards for Local Requests & Daily Contracts, talk to folks with golden icons for real adventures, or head straight out into Heartland Valleys!'
        }
      }
    ],
    rewards: {
      questPoints: 0,
      gold: 140,
      xp: 480,
      items: [
        { templateId: 'starlight_stone', quantity: 2 },
        { templateId: 'grilled_perch', quantity: 3 }
      ],
      summaryLines: ['Unlocks Valenhold Sailboat on the East Pier', '2× Starlight Stone & 3× Grilled Perch', '140 Gold & 480 Hero XP']
    },
    completionSummary: 'You traded in Starfall Harbor Town Square, recovered Harbormaster Voss’s brass sextant from King Pinch, and earned your Valenhold Passage Charter!'
  },

  // ==================== OPTIONAL VALENHOLD LANDMARKS SIDE QUEST ====================
  quest_valenhold_grand_tour: {
    id: 'quest_valenhold_grand_tour',
    order: 0.25,
    name: 'Valenhold Landmarks Tour',
    difficulty: 'novice',
    category: 'exploration',
    storyLine: 'side',
    questPoints: 1,
    shortSummary:
      'Optional guided tour around Valenhold’s unique guild landmarks: the Pet Sanctuary, Grand Library, Town Quest Board, and your Class Hall Master.',
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven • North-Central Plaza',
    startHint: 'Speak with Lyra the Gatekeeper in Valenhold Plaza for an optional tour of town services beyond Ch. 1.',
    requirements: {},
    acceptDialogue: {
      greeting:
        'Glad to see a fresh face walking Valenhold’s cobblestones! Since Bram already shows you the Bank, Exchange, and Forge, want a quick tour of the Pet Sanctuary, Grand Library, Quest Board, and your Class Hall for extra gold and Starlight Stones?',
      acceptLabel: 'Sure, show me around Valenhold!',
      acceptedReply:
        'Awesome! Start at the south-west corner of town and say hello to Keeper Willow inside the Pet Sanctuary.'
    },
    stages: [
      {
        id: 'meet_willow',
        journalEntry: 'Lyra suggested visiting Keeper Willow inside the Pet Sanctuary in south-west Valenhold.',
        objectiveLabel: 'Visit Keeper Willow (Pet Sanctuary, SW Valenhold)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pet_keeper',
          buttonLabel: '[Welcome Tour] Say hello to Keeper Willow',
          npcReply:
            'Welcome to Valenhold, friend! Whenever you earn pets or mounts on your adventures, stop by my sanctuary—next, head south-east across the square to Archivist Aldous inside the Grand Library!'
        }
      },
      {
        id: 'meet_aldous',
        journalEntry: 'Keeper Willow showed me the Pet Sanctuary! Next, visit Archivist Aldous inside the Grand Library south of the square.',
        objectiveLabel: 'Visit Archivist Aldous (Grand Library, South Valenhold)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_librarian',
          buttonLabel: '[Welcome Tour] Meet Archivist Aldous',
          npcReply:
            'Ah, a curious mind! Every monster you slay fills in our Bestiary Codex—hit 100 kills to reveal every drop rate and weakness. Step back into Fountain Plaza next and check the Valenhold Quest Board!'
        }
      },
      {
        id: 'check_quest_board',
        journalEntry: 'Archivist Aldous unlocked the Bestiary Codex! Next, inspect the Valenhold Quest Board beside Fountain Plaza to see daily hunting and gathering contracts.',
        objectiveLabel: 'Inspect the Valenhold Quest Board (Fountain Plaza)',
        objective: {
          kind: 'talk_npc',
          npcId: 'board_valenhold',
          buttonLabel: '[Welcome Tour] Inspect the Valenhold Quest Board',
          npcReply:
            'Daily Hunt Warrants and skilling contracts post right here every morning—claim 3 in a day for a Bonus Supply Chest! Last stop on Lyra’s list: introduce yourself to your Class Hall Master!'
        }
      },
      {
        id: 'meet_class_master',
        journalEntry: 'I checked the Valenhold Quest Board! Final stop before returning to Lyra: visit my Class Hall Master in Valenhold to see where Lv.10 1st Job and Lv.30 2nd Job advancements happen.',
        objectiveLabel: 'Visit your Class Hall Master (Valenhold Class Hall)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_job_instructor',
          buttonLabel: '[Welcome Tour] Introduce yourself to your Class Master',
          npcReply:
            'Well met, recruit! Train hard across the Heartland and return to this hall at Level 10 for your 1st Job Trial—and again at Level 30 for your 2nd Job specialization. Report back to Lyra in the plaza!'
        }
      },
      {
        id: 'report_lyra_tour',
        journalEntry: 'I visited the Pet Sanctuary, Grand Library, Quest Board, and my Class Hall! Return to Lyra the Gatekeeper for my welcome gift.',
        objectiveLabel: 'Return to Lyra the Gatekeeper (Valenhold Plaza)',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: 'Finish my Valenhold Welcome Tour',
          npcReply:
            'Now you know every corner of Valenhold Haven! Here’s your welcome pouch of gold and Starlight Stones—go make your name across the Heartland!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 150,
      xp: 500,
      items: [{ templateId: 'starlight_stone', quantity: 2 }],
      summaryLines: ['1 Quest Point & 500 Hero XP', '2× Starlight Stone & 150 Gold', 'Familiar with all 4 Valenhold Services']
    },
    completionSummary: 'You toured Valenhold’s Pet Sanctuary, Royal Bank, Forge, and Grand Library!'
  },

  // ==================== WAVE 1 OSRS-STYLE HEARTLAND ADVENTURE QUESTS ====================
  quest_osrs_missing_grain_ledger: {
    id: 'quest_osrs_missing_grain_ledger',
    order: 2.1,
    name: 'The Missing Grain Ledger',
    difficulty: 'novice',
    category: 'story',
    storyLine: 'side',
    isOsrsQuest: true,
    questPoints: 1,
    shortSummary:
      "Baker Hilda's royal grain ledger vanished overnight—search the Old Millhouse, outsmart or bribe a sneaky goblin lookout, and recover the accounts.",
    startNpcId: 'npc_baker_hilda',
    startNpcName: 'Baker Hilda',
    startZoneId: 'valenhold_bakery',
    startLocationHint: "Valenhold Haven — Hilda's Hearth & Bakery (East Gate)",
    startHint: "Step inside Hilda's Hearth & Bakery near Valenhold's East Gate and ask Baker Hilda why her ovens are quiet.",
    requirements: {},
    acceptDialogue: {
      greeting:
        "Oh, thank goodness! Someone pilfered my Royal Grain Ledger last night—yet the bakery door wasn't even forced! Only flour-dusted prints leading out the East Gate toward the Old Mill...",
      acceptLabel: 'I’ll track down your grain ledger, Hilda!',
      acceptedReply:
        "Bless you! Start inside the Old Millhouse out in Whispering Meadows—if anyone rifled through our grain sacks, they left a clue behind."
    },
    stages: [
      {
        id: 'search_mill_sacks',
        journalEntry:
          "Baker Hilda's grain ledger vanished without a broken lock. She spotted flour prints heading out the East Gate toward the Old Millhouse in Whispering Meadows.",
        objectiveLabel: 'Search the Torn Flour Sacks inside the Old Millhouse',
        hintText: 'Leave Valenhold through the East Gate into Whispering Meadows, enter the Old Millhouse just west of Miller Tobias, and click the Torn Flour Sacks in the northwest corner.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_mill_torn_sacks',
          zoneId: 'meadows_old_mill',
          targetName: 'Torn Flour Sacks'
        }
      },
      {
        id: 'confront_goblin_snag',
        journalEntry:
          'I pulled a flour-dusted Torn Green Hood Scrap from the mill sacks! A sneaky goblin lookout must be skulking right behind the Old Mill outside.',
        objectiveLabel: 'Confront Sneaky Snag outside the Old Mill',
        hintText: 'Step back outside the Old Millhouse and speak to Sneaky Snag lurking just west of the mill walls. Bring a Grilled Silver Perch to bribe him—or bluff him with the Valenhold Watch!',
        objective: {
          kind: 'dialogue_riddle',
          npcId: 'npc_goblin_snag',
          npcName: 'Sneaky Snag',
          zoneId: 'meadows',
          prompt:
            "Ack—human! Snag didn't steal no shiny bakery book! Just—er—sniffing fresh wheat! What do you want with Snag?",
          options: [
            {
              id: 'bribe_perch',
              label: 'Offer him a warm Grilled Silver Perch for the truth',
              correct: true,
              requiredItemId: 'grilled_perch',
              consumeItem: true,
              reply:
                "Ooh, crispy river perch!! *chomp* Deal! Snag stuffed the boring paper book under the LOOSE FLOORBOARD on the east side inside the Old Millhouse!"
            },
            {
              id: 'bluff_watch',
              label: 'Hold up the Torn Green Hood Scrap: "The Valenhold Watch already has your scent—spill it!"',
              correct: true,
              reply:
                "Eek! Don't call the tall iron-hats! Snag only wanted a flour loaf, not numbers! I shoved the ledger under the LOOSE OAK FLOORBOARD inside the Old Millhouse!"
            },
            {
              id: 'accuse_blindly',
              label: 'Shout: "Empty your pockets right now, goblin!"',
              correct: false,
              reply:
                "Hehehe! Pockets got nothing but beetles and lint! Try thinking a bit sharper—or bring Snag something tasty!"
            }
          ],
          targetName: 'Sneaky Snag'
        }
      },
      {
        id: 'recover_ledger',
        journalEntry:
          "Sneaky Snag confessed he hid Hilda's book beneath a loose oak floorboard on the east side inside the Old Millhouse.",
        objectiveLabel: 'Pry up the Loose Oak Floorboard inside the Old Millhouse',
        hintText: 'Go back inside the Old Millhouse and click the Loose Oak Floorboard along the east grain wall to recover Hilda’s Grain Ledger.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_mill_loose_board',
          zoneId: 'meadows_old_mill',
          targetName: 'Loose Oak Floorboard'
        }
      },
      {
        id: 'return_ledger_hilda',
        journalEntry:
          "I recovered Hilda's Royal Grain Ledger from under the loose millhouse floorboard! I should bring it back to Baker Hilda in Valenhold.",
        objectiveLabel: "Deliver Hilda's Royal Grain Ledger to Baker Hilda",
        hintText: "Return to Valenhold Haven, enter Hilda's Hearth & Bakery near the East Gate, and hand the ledger back to Baker Hilda.",
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_baker_hilda',
          itemTemplateId: 'quest_item_grain_ledger',
          count: 1,
          buttonLabel: "Hand over Hilda's Royal Grain Ledger",
          missingHint: "You still need Hilda's Royal Grain Ledger from under the loose floorboard in the Old Millhouse.",
          npcReply:
            "Every single flour tally is still legible—even with a smudge of goblin dust! Take my spare Baker's Hearth Mitts; you'll barely ever scorch a dish again!"
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 120,
      xp: 250,
      skillXp: { cooking: 320 },
      items: [{ templateId: 'bakers_hearth_mitts', quantity: 1 }],
      summaryLines: [
        '1 Quest Point • 250 Hero XP • +320 Cooking XP',
        "Baker's Hearth Mitts (-10% Cooking burn chance!)",
        '120 Gold'
      ]
    },
    completionSummary:
      "You solved the Old Mill flour mystery, recovered Baker Hilda's Royal Grain Ledger, and earned Baker's Hearth Mitts (-10% burn chance)!"
  },

  quest_osrs_whispers_in_stacks: {
    id: 'quest_osrs_whispers_in_stacks',
    order: 2.2,
    name: 'Whispers in the Stacks',
    difficulty: 'novice',
    category: 'story',
    storyLine: 'side',
    isOsrsQuest: true,
    questPoints: 1,
    shortSummary:
      "Search Valenhold Grand Library's eastern archives, answer Archivist Aldous's Founder's Riddle, inspect the Royal Bank's ledgers, and unearth a hidden signet in Whisperwood.",
    startNpcId: 'npc_librarian',
    startNpcName: 'Archivist Aldous',
    startZoneId: 'valenhold_library',
    startLocationHint: 'Valenhold Haven — Grand Library (Southeast Square)',
    startHint: 'Enter Valenhold Grand Library in the southeast square and ask Archivist Aldous about the Founder’s Cipher.',
    requirements: {},
    acceptDialogue: {
      greeting:
        "Ah, a curious mind! I've been restoring the First Charter of Valenhold, and its margins speak of a hidden Founder's Signet—if only the matching cipher page hadn't slipped behind our eastern stacks.",
      acceptLabel: 'I’ll search the eastern stacks and follow the cipher!',
      acceptedReply:
        'Splendid! Comb through the Eastern Archive Stacks right here in the library, then bring whatever parchment you unearth back to my lectern.'
    },
    stages: [
      {
        id: 'search_library_stacks',
        journalEntry:
          "Archivist Aldous suspects the missing half of the Founder's Cipher slipped behind the Eastern Archive Stacks inside Valenhold Grand Library.",
        objectiveLabel: 'Search the Eastern Archive Stacks in Valenhold Grand Library',
        hintText: 'Walk over to the northeast shelves inside Valenhold Grand Library and click the Eastern Archive Stacks.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_library_eastern_stacks',
          zoneId: 'valenhold_library',
          targetName: 'Eastern Archive Stacks'
        }
      },
      {
        id: 'solve_aldous_riddle',
        journalEntry:
          "I found the Torn Founder's Cipher! Its inked verse poses a riddle about where the founder's key note is kept inside Valenhold.",
        objectiveLabel: "Answer Archivist Aldous's Founder's Riddle",
        hintText: 'Speak with Archivist Aldous and pick the building in Valenhold that guards every coin with iron and ink (Valenhold Royal Bank).',
        objective: {
          kind: 'dialogue_riddle',
          npcId: 'npc_librarian',
          npcName: 'Archivist Aldous',
          zoneId: 'valenhold_library',
          prompt:
            'Listen closely to the cipher’s verse: "I guard every coin without lifting a sword, keep the city’s promise in iron and ink, and weigh honest gold behind brass bars." Where did the Founders record their secret?',
          options: [
            {
              id: 'riddle_forge',
              label: "Inside Orin's Grand Foundry, beneath the bellows.",
              correct: false,
              reply:
                'Hmm—plenty of iron there, true, but Orin guards hammers, not every coin behind brass bars! Read the verse once more.'
            },
            {
              id: 'riddle_bank',
              label: 'Inside Valenhold Royal Bank, in the Royal Vault Manifest!',
              correct: true,
              reply:
                'Brilliant deduction! Iron vault doors, brass teller bars, and ink-bound treasury ledgers! Head into Valenhold Royal Bank and inspect the Royal Vault Manifest on the west desk.'
            },
            {
              id: 'riddle_tavern',
              label: "Inside the Adventurers' Hall Tavern, behind the spice rack.",
              correct: false,
              reply:
                'Ha! The tavern keeps fine stews, not the city’s gold behind brass bars. Give the riddle another thought!'
            }
          ],
          targetName: 'Archivist Aldous'
        }
      },
      {
        id: 'inspect_bank_manifest',
        journalEntry:
          'Archivist Aldous confirmed the riddle points to Valenhold Royal Bank. I should examine the Royal Vault Manifest Desk inside the bank lobby.',
        objectiveLabel: 'Inspect the Royal Vault Manifest Desk inside Valenhold Royal Bank',
        hintText: 'Enter Valenhold Royal Bank on the west side of the plaza and click the Royal Vault Manifest Desk along the west lobby wall.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_bank_manifest',
          zoneId: 'valenhold_bank',
          targetName: 'Royal Vault Manifest Desk'
        }
      },
      {
        id: 'search_hollow_stump',
        journalEntry:
          'A hidden margin note in the bank manifest reads: "Signet buried beneath the carved hollow stump across the Whisperwood stream."',
        objectiveLabel: 'Search the Mossy Carved Stump in Whisperwood Grove',
        hintText: 'Leave Valenhold via the North-East road into Whisperwood Grove, cross toward the Silver Stream clearing around (37, 19), and click the Mossy Carved Stump.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_whisperwood_hollow_stump',
          zoneId: 'whisperwood',
          targetName: 'Mossy Carved Stump'
        }
      },
      {
        id: 'return_signet_aldous',
        journalEntry:
          "I unearthed the Valenhold Founder's Signet from inside the hollow stump in Whisperwood! Archivist Aldous will be thrilled to see it.",
        objectiveLabel: "Bring the Valenhold Founder's Signet to Archivist Aldous",
        hintText: 'Return to Valenhold Grand Library and deliver the Valenhold Founder’s Signet to Archivist Aldous.',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_librarian',
          itemTemplateId: 'quest_item_founders_signet',
          count: 1,
          buttonLabel: "Present the Valenhold Founder's Signet",
          missingHint: "You still need the Valenhold Founder's Signet from the Mossy Carved Stump in Whisperwood Grove.",
          npcReply:
            'By the First Charter—the brass crest is untouched by time! You have the keen eye of a true scholar. Please, accept my brass-rimmed Archivist’s Reading Spectacles!'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 150,
      xp: 350,
      skillXp: { runecrafting: 350 },
      items: [{ templateId: 'archivist_spectacles', quantity: 1 }],
      summaryLines: [
        '1 Quest Point • 350 Hero XP • +350 Enchanting XP',
        "Archivist's Reading Spectacles (+7 MAG, +30 MP)",
        '150 Gold'
      ]
    },
    completionSummary:
      "You decoded the Founder's Cipher across Valenhold's Library, Royal Bank, and Whisperwood Grove, earning Archivist's Reading Spectacles!"
  },

  quest_osrs_silent_bell: {
    id: 'quest_osrs_silent_bell',
    order: 2.3,
    name: 'The Silent Bell of Mirrorlake',
    difficulty: 'novice',
    category: 'story',
    storyLine: 'side',
    isOsrsQuest: true,
    questPoints: 2,
    shortSummary:
      "Help Net-Mender Finn restore Mirrorlake's broken fog-bell by studying Orin's foundry blueprints, casting a Tempered Bell Clapper, and ringing the bell across the water.",
    startNpcId: 'npc_finn_boathouse',
    startNpcName: 'Net-Mender Finn',
    startZoneId: 'mirrorlake_boathouse',
    startLocationHint: "Mirrorlake Shores — Barnaby's Boathouse Interior",
    startHint: "Head west from Valenhold to Mirrorlake Shores, step inside Barnaby's Boathouse, and talk to Net-Mender Finn.",
    requirements: {},
    acceptDialogue: {
      greeting:
        "Hear how quiet the pier is? Last winter's ice-gale snapped the iron tongue right out of Mirrorlake's Fog-Bell! When evening mist rolls off the water, skiffs can't find the dock.",
      acceptLabel: 'I’ll forge a new clapper and get the fog-bell ringing!',
      acceptedReply:
        "You're a lifesaver! Orin cast the original bell in Valenhold's Grand Foundry—head inside his smithy and read his Foundry Blueprints to see what metal it needs."
    },
    stages: [
      {
        id: 'read_forge_blueprints',
        journalEntry:
          "Mirrorlake's Fog-Bell lost its clapper in a gale. Net-Mender Finn says Orin kept the bell's original alloy blueprints inside Valenhold's Grand Foundry.",
        objectiveLabel: "Inspect Orin's Foundry Blueprints inside Valenhold Forge",
        hintText: "Enter Orin's Grand Smithy & Foundry in northwest Valenhold and click Orin's Foundry Blueprints beside the west coal bin.",
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_forge_ledger',
          zoneId: 'valenhold_forge',
          targetName: "Orin's Foundry Blueprints"
        }
      },
      {
        id: 'cast_bell_clapper',
        journalEntry:
          "Orin's blueprints call for 2× Copper Ore and 1× Oak Log poured into his Bell Casting Mold beside the quench trough inside the Foundry.",
        objectiveLabel: 'Cast the Tempered Bell Clapper at the Bell Casting Mold (2× Copper Ore, 1× Oak Log)',
        hintText: 'Carry 2× Copper Ore (mined in Ironpeak Quarry or Whispering Meadows) and 1× Oak Log, then click the Bell Casting Mold near the east quench trough inside Valenhold Forge.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_forge_quench_mold',
          zoneId: 'valenhold_forge',
          targetName: 'Bell Casting Mold'
        }
      },
      {
        id: 'mount_pier_bell',
        journalEntry:
          'I poured and quenched a gleaming Tempered Bell Clapper! Now I should carry it back to Mirrorlake Shores and fit it into the Cracked Fog-Bell on the East Pier.',
        objectiveLabel: 'Mount & ring the Mirrorlake Fog-Bell on East Pier',
        hintText: 'Travel west from Valenhold to Mirrorlake Shores, walk onto the East Pier, and click the Mirrorlake Fog-Bell to bolt the clapper in and ring it.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_mirrorlake_bell',
          zoneId: 'mirrorlake',
          targetName: 'Mirrorlake Fog-Bell'
        }
      },
      {
        id: 'report_finn_bell',
        journalEntry:
          'The Fog-Bell rang out clear and true across Mirrorlake! I should step back inside the Boathouse and tell Net-Mender Finn.',
        objectiveLabel: 'Tell Net-Mender Finn inside Mirrorlake Boathouse',
        hintText: "Enter Barnaby's Boathouse on the north shore of Mirrorlake and speak with Net-Mender Finn.",
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_finn_boathouse',
          buttonLabel: 'Mirrorlake’s Fog-Bell rings true again!',
          npcReply:
            'I heard that chime rattle every oar on the rack! Every angler on the lake owes you one—wear this Bellkeeper’s Brass Lure cut from the leftover bell bronze!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 220,
      xp: 450,
      skillXp: { fishing: 400, smithing: 350 },
      items: [{ templateId: 'bellkeepers_charm', quantity: 1 }],
      summaryLines: [
        '2 Quest Points • 450 Hero XP • +400 Fishing & +350 Smithing XP',
        "Bellkeeper's Brass Lure (Unique Amulet)",
        '220 Gold'
      ]
    },
    completionSummary:
      "You cast a new Tempered Bell Clapper in Orin's Foundry and restored Mirrorlake's Fog-Bell, earning the Bellkeeper's Brass Lure!"
  },

  quest_osrs_shadow_of_briar: {
    id: 'quest_osrs_shadow_of_briar',
    order: 2.4,
    name: 'Shadow of the Briar',
    difficulty: 'intermediate',
    category: 'combat',
    storyLine: 'side',
    isOsrsQuest: true,
    questPoints: 2,
    shortSummary:
      "A classic wraith-hunt: bless Sunleaf Oil in Valenhold's Sanctuary Apothecary, have Orin forge a Silvered Briar Stake, kindle the Ward Brazier inside Briarwood Ruined Chapel, and banish Lord Malrik.",
    startNpcId: 'npc_herbalist_maren',
    startNpcName: 'Herbalist Maren',
    startZoneId: 'valenhold_sanctuary',
    startLocationHint: 'Valenhold Haven — Sanctuary Apothecary Interior',
    startHint: 'Enter the Sanctuary Apothecary in northeast Valenhold and speak with Herbalist Maren about the cursed chapel in Briarwood.',
    requirements: {
      minLevel: 5
    },
    acceptDialogue: {
      greeting:
        "Thank the light you're here—a cold violet mist has settled over the old Ruined Chapel deep in Briarwood Thicket. Woodcutters whisper that Lord Malrik's wraith has woken, and ordinary iron barely scratches him!",
      acceptLabel: 'Tell me how to break his ward—I’ll banish him!',
      acceptedReply:
        'Bring 1× Sunleaf Herb to our Consecrated Herbal Mortar right here in the Apothecary to press Sunleaf Oil. Orin in the Foundry can bind that oil onto a Silvered Briar Stake!'
    },
    stages: [
      {
        id: 'brew_sunleaf_oil',
        journalEntry:
          "Herbalist Maren warned that ordinary steel barely harms Lord Malrik's shadow ward. First, I need to press 1× Sunleaf Herb in the Consecrated Herbal Mortar inside Valenhold's Sanctuary Apothecary.",
        objectiveLabel: 'Press Consecrated Sunleaf Oil at the Sanctuary Mortar (1× Sunleaf Herb)',
        hintText: 'Forage 1× Sunleaf Herb beside Valenhold or Whispering Meadows waterbanks, then click the Consecrated Herbal Mortar inside Valenhold Sanctuary Apothecary.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_sanctuary_mortar',
          zoneId: 'valenhold_sanctuary',
          targetName: 'Consecrated Herbal Mortar'
        }
      },
      {
        id: 'orin_silver_stake',
        journalEntry:
          "I pressed a vial of Consecrated Sunleaf Oil! Now I should take it to Orin the Forgemaster inside Valenhold's Grand Foundry to coat a Silvered Briar Stake.",
        objectiveLabel: 'Bring Consecrated Sunleaf Oil to Orin the Forgemaster',
        hintText: "Enter Orin's Grand Smithy & Foundry in northwest Valenhold and hand the Consecrated Sunleaf Oil to Orin.",
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_blacksmith',
          itemTemplateId: 'quest_item_sunleaf_oil',
          count: 1,
          buttonLabel: 'Have Orin anoint a Silvered Briar Stake',
          missingHint: 'You need Consecrated Sunleaf Oil from the Sanctuary Apothecary mortar first.',
          npcReply:
            "Hoo—listen to that silver hiss in Sunleaf Oil! Take this Silvered Briar Stake and pack an Oak Log to light the Chapel's Ancient Ward Brazier before you strike Malrik!"
        }
      },
      {
        id: 'light_chapel_brazier',
        journalEntry:
          "Orin forged me a Silvered Briar Stake! I should travel east into Briarwood Thicket, enter the Ruined Chapel, and kindle its Ancient Ward Brazier with 1× Oak Log to shatter Malrik's shadow veil.",
        objectiveLabel: 'Light the Ancient Ward Brazier inside Briarwood Ruined Chapel (1× Oak Log)',
        hintText: 'Travel east through Whispering Meadows into Briarwood Thicket, enter the Briarwood Ruined Chapel in the north clearing, and click the Ancient Ward Brazier while carrying 1× Oak Log.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_chapel_ward_brazier',
          zoneId: 'briarwood_chapel',
          targetName: 'Ancient Ward Brazier'
        }
      },
      {
        id: 'defeat_briar_wraith',
        journalEntry:
          "The golden Ward Brazier blazes inside Briarwood Ruined Chapel and Malrik's shadow shroud is broken! Now I must banish Lord Malrik, the Briar Wraith!",
        objectiveLabel: 'Defeat Lord Malrik, the Briar Wraith inside Briarwood Ruined Chapel',
        hintText: 'Fight and defeat Lord Malrik inside Briarwood Ruined Chapel (your Silvered Briar Stake & lit Ward Brazier deal heavy bonus damage against him!).',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'briar_wraith_boss',
          zoneId: 'briarwood_chapel',
          count: 1,
          targetName: 'Lord Malrik, the Briar Wraith'
        }
      },
      {
        id: 'claim_chapel_reliquary',
        journalEntry:
          'Lord Malrik dissolved into violet ash! I should inspect the Cracked Silver Reliquary at the chapel altar to retrieve his signet as proof.',
        objectiveLabel: 'Inspect the Cracked Silver Reliquary inside Briarwood Ruined Chapel',
        hintText: 'Walk north to the altar inside Briarwood Ruined Chapel and click the Cracked Silver Reliquary.',
        objective: {
          kind: 'inspect_prop',
          propId: 'prop_chapel_reliquary',
          zoneId: 'briarwood_chapel',
          targetName: 'Cracked Silver Reliquary'
        }
      },
      {
        id: 'return_maren_signet',
        journalEntry:
          "I claimed Malrik's Shattered Signet from the chapel reliquary. I should return to Herbalist Maren in Valenhold's Sanctuary Apothecary.",
        objectiveLabel: "Deliver Malrik's Shattered Signet to Herbalist Maren",
        hintText: "Return to Valenhold Sanctuary Apothecary and deliver Malrik's Shattered Signet to Herbalist Maren.",
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_herbalist_maren',
          itemTemplateId: 'quest_item_wraith_signet',
          count: 1,
          buttonLabel: "Present Malrik's Shattered Signet",
          missingHint: "You still need Malrik's Shattered Signet from the altar reliquary inside Briarwood Ruined Chapel.",
          npcReply:
            'The thicket breathes easy once more! Take this Wraithbane Sanctuary Pendant—every herbalist and traveler on the Briarwood road is in your debt.'
        }
      }
    ],
    onStageItems: {
      orin_silver_stake: [{ templateId: 'quest_item_silver_stake', quantity: 1 }]
    },
    rewards: {
      questPoints: 2,
      gold: 350,
      xp: 800,
      skillXp: { herblore: 500 },
      items: [{ templateId: 'wraithbane_pendant', quantity: 1 }],
      summaryLines: [
        '2 Quest Points • 800 Hero XP • +500 Herblore XP',
        'Wraithbane Sanctuary Pendant (Rare Amulet)',
        '350 Gold'
      ]
    },
    completionSummary:
      'You blessed Sunleaf Oil, anointed a Silvered Briar Stake, kindled the Chapel Ward Brazier, and banished Lord Malrik from Briarwood!'
  },

  // === Era 2: Frontier & Crypts Story, Exploration, Skilling, Lair, PQ & World Boss Quests (Lv.21–38) ===
  quest_e2_bastion_arrival: {
    id: 'quest_e2_bastion_arrival',
    order: 60,
    name: 'Banner of Frontier Bastion',
    category: 'combat',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_dren',
    startNpcName: 'Scout Captain Dren',
    startZoneId: 'goblin_outpost',
    startLocationHint: 'Goblin Outpost — North Watchpost',
    startHint: 'Speak to Scout Captain Dren at Goblin Outpost at Level 21+.',
    shortSummary:
      'Carry Captain Dren’s scouting dispatch east into Frontier Bastion, report to Marshal Vance inside the Command Hall, and secure the timber road.',
    requirements: { minLevel: 21 },
    acceptDialogue: {
      greeting:
        'Marshal Vance just finished raising Frontier Bastion east of our stockade! Carry my patrol ledger inside the Bastion Command Hall, then help drive off Bruisers harassing the gate road.',
      acceptLabel: 'Accept: Banner of Frontier Bastion',
      acceptedReply: 'Head straight through the east gate into Frontier Bastion and find Marshal Vance inside the Command Hall!'
    },
    stages: [
      {
        id: 'visit_bastion',
        journalEntry: 'Captain Dren sent me east to discover Frontier Bastion and report to Marshal Vance.',
        objectiveLabel: 'Travel east from Goblin Outpost to Frontier Bastion',
        objective: { kind: 'visit_zone', zoneId: 'frontier_outpost', zoneName: 'Frontier Bastion' }
      },
      {
        id: 'report_marshal_vance',
        journalEntry: 'I reached Frontier Bastion! I should enter the Command Hall & Vault and deliver Captain Dren’s dispatch to Marshal Vance.',
        objectiveLabel: 'Speak with Marshal Vance inside Bastion Command Hall & Vault',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_marshal_vance',
          buttonLabel: "[Quest] Deliver Captain Dren's Frontier Dispatch",
          npcReply: 'Good timing! Take a breather at our Vault and Foundry, then prove your steel against 8 Ironfang Bruisers patrolling our frontier roads.'
        }
      },
      {
        id: 'cull_bruisers',
        journalEntry: 'Marshal Vance tasked me with clearing 8 Ironfang Bruisers along Goblin Outpost or Ironfang Timberlands.',
        objectiveLabel: 'Defeat 8 Ironfang Bruisers',
        objective: { kind: 'kill_monster', monsterTemplateId: 'goblin_bruiser', count: 8, targetName: 'Ironfang Bruisers' }
      },
      {
        id: 'finish_vance_banner',
        journalEntry: 'The Bruiser patrols are broken. I should report back to Marshal Vance in Frontier Bastion Command Hall.',
        objectiveLabel: 'Return to Marshal Vance in Bastion Command Hall & Vault',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_marshal_vance',
          buttonLabel: '[Quest] Report the Bastion road secured',
          npcReply: 'Well struck! Frontier Bastion stands stronger with you on the line. Take this Ironfang Vanguard Greathelm and Garrison pay.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 620,
      xp: 6000,
      items: [
        { templateId: 'ironfang_vanguard_helm', quantity: 1 },
        { templateId: 'health_potion', quantity: 5 }
      ],
      summaryLines: ['2 Quest Points & 6,000 Hero XP', 'Lv.25 Ironfang Vanguard Greathelm (Set Piece)', '5× Crimson Potion & 620 Gold']
    },
    completionSummary: 'You delivered Dren’s dispatch to Marshal Vance and secured Frontier Bastion’s gates!'
  },

  quest_e2_timberland_scouts: {
    id: 'quest_e2_timberland_scouts',
    order: 61,
    name: 'Shadows in the Timberlands',
    category: 'combat',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_tracker_halen',
    startNpcName: 'Tracker Halen',
    startZoneId: 'ironfang_timberlands',
    startLocationHint: 'Ironfang Timberlands — North Logging Watch',
    startHint: 'Speak to Tracker Halen in Ironfang Timberlands at Level 22+.',
    shortSummary:
      'Help Tracker Halen clear Direwolf packs and Frontier Grizzlies blocking Ironfang Timberlands logging trails.',
    requirements: { minLevel: 22 },
    acceptDialogue: {
      greeting:
        'Direwolves and hungry Grizzlies have cut off our willow-logging tracks south of Frontier Bastion! Help thin their packs and bring me fresh Timberwolf Pelts for scout cloaks.',
      acceptLabel: 'Accept: Shadows in the Timberlands',
      acceptedReply: 'Keep your eyes on the treeline—clear those Direwolves and bring me 4 Timberwolf Pelts!'
    },
    stages: [
      {
        id: 'slay_direwolves',
        journalEntry: 'Tracker Halen asked me to drive back 10 Timberland Direwolves in Ironfang Timberlands.',
        objectiveLabel: 'Defeat 10 Timberland Direwolves',
        objective: { kind: 'kill_monster', monsterTemplateId: 'frontier_direwolf', zoneId: 'ironfang_timberlands', count: 10, targetName: 'Timberland Direwolves' }
      },
      {
        id: 'slay_grizzlies',
        journalEntry: 'Now I should drive back 6 Frontier Grizzlies patrolling the deeper timberlands.',
        objectiveLabel: 'Defeat 6 Frontier Grizzlies',
        objective: { kind: 'kill_monster', monsterTemplateId: 'frontier_grizzly', zoneId: 'ironfang_timberlands', count: 6, targetName: 'Frontier Grizzlies' }
      },
      {
        id: 'deliver_pelts_halen',
        journalEntry: 'The predators are thinned out. I should deliver 4 Timberwolf Pelts to Tracker Halen.',
        objectiveLabel: 'Deliver 4 Timberwolf Pelts to Tracker Halen',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_tracker_halen',
          itemTemplateId: 'timberwolf_pelt',
          count: 4,
          consume: true,
          buttonLabel: '[Quest] Deliver 4 Timberwolf Pelts',
          missingHint: 'Gather 4 Timberwolf Pelts from Timberland Direwolves first.',
          npcReply: 'Prime winter pelts—my scouts will stay warm on night watch! Take these Timberland Stalker Treads and timber bounty.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 680,
      xp: 6800,
      skillXp: { woodcutting: 360 },
      items: [{ templateId: 'timberland_stalker_treads', quantity: 1 }],
      summaryLines: ['2 Quest Points & 6,800 Hero XP', '+360 Woodcutting XP', 'Lv.27 Timberland Stalker Treads & 680 Gold']
    },
    completionSummary: 'You cleared the Ironfang Timberlands hunting lanes for Tracker Halen!'
  },

  quest_e2_war_tunnel_sabotage: {
    id: 'quest_e2_war_tunnel_sabotage',
    order: 62,
    name: 'Under the Palisade',
    category: 'combat',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_dren',
    startNpcName: 'Scout Captain Dren',
    startZoneId: 'goblin_outpost',
    startLocationHint: 'Goblin Outpost — North Watchpost',
    startHint: 'Speak to Scout Captain Dren at Goblin Outpost at Level 24+.',
    shortSummary:
      'Infiltrate the hidden Goblin War-Tunnel beneath Goblin Outpost and wipe out the Sapper demolition crew.',
    requirements: { minLevel: 24 },
    acceptDialogue: {
      greeting:
        'Our night sentries heard picks hammering underneath the southeast stockade! Ironfang Sappers dug a hidden War-Tunnel right under our boots—descend into their burrow and shut them down.',
      acceptLabel: 'Accept: Under the Palisade',
      acceptedReply: 'Watch the powder kegs! Slip into the Goblin War-Tunnel in the southeast stockade and clear out their Sappers.'
    },
    stages: [
      {
        id: 'enter_war_tunnel',
        journalEntry: 'Captain Dren told me to uncover the hidden Goblin War-Tunnel in the southeast corner of Goblin Outpost.',
        objectiveLabel: 'Discover the Goblin War-Tunnel Lair',
        objective: { kind: 'visit_zone', zoneId: 'lair_goblin_war_tunnel', zoneName: 'Goblin War-Tunnel' }
      },
      {
        id: 'clear_war_tunnel',
        journalEntry: 'I found the War-Tunnel! I must defeat 10 Ironfang Sappers, Bruisers, or Shamans inside.',
        objectiveLabel: 'Defeat 10 foes inside Goblin War-Tunnel',
        objective: { kind: 'kill_monster', zoneId: 'lair_goblin_war_tunnel', count: 10, targetName: 'Goblin War-Tunnel Raiders' }
      },
      {
        id: 'report_dren_tunnel',
        journalEntry: 'The War-Tunnel demolition crew is routed. I should report back to Captain Dren.',
        objectiveLabel: 'Return to Scout Captain Dren at Goblin Outpost',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_dren',
          buttonLabel: '[Quest] Report the War-Tunnel neutralized',
          npcReply: 'Saved our palisades from going sky-high! Take this Cutthroat Lucky Signet and Starlight Stones.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 720,
      xp: 7600,
      items: [
        { templateId: 'cutthroat_signet', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 2 }
      ],
      summaryLines: ['2 Quest Points & 7,600 Hero XP', 'Lv.22 Cutthroat Lucky Signet (Set Piece)', '2× Starlight Stone & 720 Gold']
    },
    completionSummary: 'You uncovered and cleared the hidden Goblin War-Tunnel beneath Goblin Outpost!'
  },

  quest_e2_foundry_requisition: {
    id: 'quest_e2_foundry_requisition',
    order: 63,
    name: 'Forging the Frontier Line',
    category: 'skilling',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_frontier_smith',
    startNpcName: 'Forgemaster Kora',
    startZoneId: 'frontier_outpost_smithy',
    startLocationHint: 'Frontier Bastion — Ironfang Field Foundry',
    startHint: 'Speak to Forgemaster Kora inside Ironfang Field Foundry at Level 24+.',
    shortSummary:
      'Mine Iron seams in the Timberlands, smelt bars at Kora’s Field Foundry, and earn your first piece of the Era 2 Frontier Artisan skilling set.',
    requirements: { minLevel: 24 },
    acceptDialogue: {
      greeting:
        'My new Field Foundry burns just as hot as Orin’s Grand Smithy, but the Timberland veins are barely tapped! Mine fresh ore, fire the crucible here, and I will fit you with Frontier Artisan gear.',
      acceptLabel: 'Accept: Forging the Frontier Line',
      acceptedReply: 'Bring your pickaxe to the Timberlands veins, smelt 4 bars at my Foundry, and bring me 4 Iron Bars!'
    },
    stages: [
      {
        id: 'mine_frontier_ore',
        journalEntry: 'Forgemaster Kora asked me to mine 6 ore veins across the Frontier.',
        objectiveLabel: 'Mine 6 Ore Veins',
        objective: { kind: 'mine_ore', count: 6, targetName: 'Frontier Ore Veins' }
      },
      {
        id: 'smith_at_foundry',
        journalEntry: 'Now I should smelt or forge 4 items at Kora’s Field Foundry or any Forge.',
        objectiveLabel: 'Smelt or Forge 4 items',
        objective: { kind: 'smith_recipe', count: 4, targetName: 'Smelted Bars or Forged Gear' }
      },
      {
        id: 'deliver_kora_bars',
        journalEntry: 'I should deliver 4 Iron Bars to Forgemaster Kora inside Ironfang Field Foundry.',
        objectiveLabel: 'Deliver 4 Iron Bars to Forgemaster Kora',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_frontier_smith',
          itemTemplateId: 'iron_bar',
          count: 4,
          consume: true,
          buttonLabel: '[Quest] Deliver 4 Iron Bars to Kora',
          missingHint: 'Smelt 4 Iron Bars before reporting back to Forgemaster Kora.',
          npcReply: 'Clean, bright steel—no slag in sight! Take this Frontier Artisan Hood and keep my Field Foundry roaring.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 740,
      xp: 7000,
      skillXp: { mining: 420, smithing: 480 },
      items: [{ templateId: 'frontier_artisan_hood', quantity: 1 }],
      summaryLines: ['2 Quest Points & 7,000 Hero XP', '+420 Mining & +480 Smithing XP', 'Lv.24 Frontier Artisan Hood (Skilling Set) & 740 Gold']
    },
    completionSummary: 'You stocked Forgemaster Kora’s Field Foundry and earned the Frontier Artisan Hood!'
  },

  quest_e2_hex_totems: {
    id: 'quest_e2_hex_totems',
    order: 64,
    name: 'Cleansing the Hex-Totems',
    category: 'skilling',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_frontier_healer',
    startNpcName: 'Sister Lydia',
    startZoneId: 'frontier_outpost',
    startLocationHint: 'Frontier Bastion — Central Fountain',
    startHint: 'Speak to Sister Lydia in Frontier Bastion at Level 25+.',
    shortSummary:
      'Silence Ironfang Hex-Shamans poisoning the Timberlands streams and forage fresh Emberroot herbs for Sister Lydia’s wards.',
    requirements: { minLevel: 25 },
    acceptDialogue: {
      greeting:
        'Ironfang Hex-Shamans have been soaking venom-totems along the Timberlands banks! Break their coven and bring me fresh Emberroot so I can distill clean ward-tonics for our scouts.',
      acceptLabel: 'Accept: Cleansing the Hex-Totems',
      acceptedReply: 'May the Bastion light shield you—defeat 8 Ironfang Hex-Shamans and bring me 5 Emberroot sprigs.'
    },
    stages: [
      {
        id: 'slay_hex_shamans',
        journalEntry: 'Sister Lydia asked me to defeat 8 Ironfang Hex-Shamans.',
        objectiveLabel: 'Defeat 8 Ironfang Hex-Shamans',
        objective: { kind: 'kill_monster', monsterTemplateId: 'goblin_shaman', count: 8, targetName: 'Ironfang Hex-Shamans' }
      },
      {
        id: 'forage_emberroot',
        journalEntry: 'Now I should forage 5 herbs across Ironfang Timberlands, Barrows, or Catacombs.',
        objectiveLabel: 'Forage 5 Wild Herbs',
        objective: { kind: 'gather_herb', count: 5, targetName: 'Frontier Herbs' }
      },
      {
        id: 'deliver_lydia_emberroot',
        journalEntry: 'I have the Emberroot ready. I should bring 5 Emberroot to Sister Lydia in Frontier Bastion.',
        objectiveLabel: 'Deliver 5 Emberroot to Sister Lydia',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_frontier_healer',
          itemTemplateId: 'emberroot',
          count: 5,
          consume: true,
          buttonLabel: '[Quest] Deliver 5 Emberroot to Sister Lydia',
          missingHint: 'Gather 5 Emberroot from Timberlands, Barrows, Catacombs, or Hex-Shaman drops first.',
          npcReply: 'Warm and bright! The hex-blight is already lifting from the river. Accept this Hexweave Cowl and Purity Cleanse Draughts.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 780,
      xp: 8000,
      skillXp: { herblore: 500 },
      items: [
        { templateId: 'hexweave_hood', quantity: 1 },
        { templateId: 'cleanse_draught', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 8,000 Hero XP', '+500 Herblore XP', 'Lv.26 Hexweave Cowl (Set Piece) & 3× Purity Cleanse']
    },
    completionSummary: 'You broke the Ironfang Hex-Shaman coven and supplied Sister Lydia’s Bastion infirmary!'
  },

  quest_e2_ironfang_warfront_pq: {
    id: 'quest_e2_ironfang_warfront_pq',
    order: 65,
    name: 'Storming the Ironfang Warfront',
    category: 'combat',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 3,
    startNpcId: 'npc_frontier_pq_guide',
    startNpcName: 'Sergeant Torv',
    startZoneId: 'frontier_outpost',
    startLocationHint: 'Frontier Bastion — Warfront Staging Banner',
    startHint: 'Speak to Sergeant Torv in Frontier Bastion at Level 26+.',
    shortSummary:
      'Lead a solo or 1–4 hero assault through all 6 interconnected chambers of the Ironfang Warfront PQ and topple Overlord Vragh.',
    requirements: { minLevel: 26 },
    acceptDialogue: {
      greeting:
        'Overlord Vragh built a six-chamber siege line behind Ironfang ridge! Enter our flagship Ironfang Warfront PQ—solo or with up to four heroes—shatter Siege-Captain Grak’s pylons, silence the War-Beacons, and bring down Vragh!',
      acceptLabel: 'Accept: Storming the Ironfang Warfront',
      acceptedReply: 'Queue up at the Party Quest panel for Ironfang Warfront PQ—fight through all 6 chambers and report back to me!'
    },
    stages: [
      {
        id: 'clear_warfront_pq',
        journalEntry: 'Sergeant Torv challenged me to conquer the 6-zone Ironfang Warfront PQ.',
        objectiveLabel: 'Complete the Ironfang Warfront PQ (1 clear)',
        objective: { kind: 'complete_pq', pqId: 'ironfang_warfront', count: 1, targetName: 'Ironfang Warfront PQ' }
      },
      {
        id: 'report_torv_warfront',
        journalEntry: 'Overlord Vragh is defeated and the Spoils Vault is plundered! I should report back to Sergeant Torv in Frontier Bastion.',
        objectiveLabel: 'Return to Sergeant Torv in Frontier Bastion',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_frontier_pq_guide',
          buttonLabel: '[Quest] Report Ironfang Warfront PQ conquered',
          npcReply: 'SIX CHAMBERS CLEARED! Remember—3, 10, and 25 Warfront clears unlock exclusive Ironfang Eyewear visors too. Take these Siegebreaker Gauntlets and PQ Tokens!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 960,
      xp: 11500,
      items: [
        { templateId: 'siegebreaker_gauntlets', quantity: 1 },
        { templateId: 'pq_token', quantity: 6 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['3 Quest Points & 11,500 Hero XP', 'Lv.30 Warfront Siegebreaker Gauntlets (Epic Set Piece)', '6× PQ Token, 3× Starlight Stone & 960 Gold']
    },
    completionSummary: 'You led the assault through all 6 chambers of the Ironfang Warfront PQ!'
  },

  quest_e2_ironfang_mine_lair: {
    id: 'quest_e2_ironfang_mine_lair',
    order: 66,
    name: 'The Collapsed Ironfang Drift',
    category: 'combat',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_tracker_halen',
    startNpcName: 'Tracker Halen',
    startZoneId: 'ironfang_timberlands',
    startLocationHint: 'Ironfang Timberlands — North Logging Watch',
    startHint: 'Speak to Tracker Halen in Ironfang Timberlands at Level 27+.',
    shortSummary:
      'Cross the east river bridge in Ironfang Timberlands, enter the Collapsed Ironfang Drift lair, and clear the Deep-Drift Broodlings hoarding Mithril.',
    requirements: { minLevel: 27 },
    acceptDialogue: {
      greeting:
        'Cross the east timber bridge and you will spot a shored-up mine mouth—the Collapsed Ironfang Drift. Deep-Drift Broodlings and Siegebreakers claimed its Mithril seams. Go flush them out!',
      acceptLabel: 'Accept: The Collapsed Ironfang Drift',
      acceptedReply: 'Cross the east bridge in Ironfang Timberlands, descend into the Collapsed Ironfang Drift, and clear 10 monsters inside!'
    },
    stages: [
      {
        id: 'enter_ironfang_mine',
        journalEntry: 'Tracker Halen marked the Collapsed Ironfang Drift across the east river bridge in Ironfang Timberlands.',
        objectiveLabel: 'Discover the Collapsed Ironfang Drift Lair',
        objective: { kind: 'visit_zone', zoneId: 'lair_ironfang_mine', zoneName: 'Collapsed Ironfang Drift' }
      },
      {
        id: 'clear_ironfang_mine',
        journalEntry: 'I must clear 10 Deep-Drift Broodlings, Sappers, or Siegebreakers inside Collapsed Ironfang Drift.',
        objectiveLabel: 'Defeat 10 foes inside Collapsed Ironfang Drift',
        objective: { kind: 'kill_monster', zoneId: 'lair_ironfang_mine', count: 10, targetName: 'Collapsed Ironfang Drift Foes' }
      },
      {
        id: 'report_halen_mine',
        journalEntry: 'The Mithril drift is clear! I should return to Tracker Halen in Ironfang Timberlands.',
        objectiveLabel: 'Return to Tracker Halen in Ironfang Timberlands',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tracker_halen',
          buttonLabel: '[Quest] Report Collapsed Ironfang Drift cleared',
          npcReply: 'Our prospectors can work that Mithril seam in peace now! Take this Timberland Stalker Quiver and gold bounty.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 840,
      xp: 9200,
      skillXp: { mining: 450 },
      items: [{ templateId: 'timberland_stalker_quiver', quantity: 1 }],
      summaryLines: ['2 Quest Points & 9,200 Hero XP', '+450 Mining XP', 'Lv.27 Timberland Stalker Quiver & 840 Gold']
    },
    completionSummary: 'You cleared the Collapsed Ironfang Drift lair for Frontier Bastion’s miners!'
  },

  quest_e2_quartermaster_feast: {
    id: 'quest_e2_quartermaster_feast',
    order: 67,
    name: 'Rations for the Garrison',
    category: 'skilling',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_frontier_merchant',
    startNpcName: 'Quartermaster Bren',
    startZoneId: 'frontier_outpost_tavern',
    startLocationHint: 'Frontier Bastion — The Iron Mug Mess Hall',
    startHint: 'Speak to Quartermaster Bren inside The Iron Mug Mess Hall at Level 27+.',
    shortSummary:
      'Fish the cold rapids of Ironfang Timberlands and fire hot meals in the Iron Mug Mess Kitchen to keep the Era 2 garrison fed.',
    requirements: { minLevel: 27 },
    acceptDialogue: {
      greeting:
        'An army marches on its stomach, and my pantry is scraped clean! Cast a line into the Ironfang Timberlands river, roast fresh rations on our Mess Kitchen range, and bring me a few Willow Logs for the stove.',
      acceptLabel: 'Accept: Rations for the Garrison',
      acceptedReply: 'Catch 6 river fish, cook 6 hot dishes, and drop off 6 Willow Logs right here in the Iron Mug!'
    },
    stages: [
      {
        id: 'fish_timberlands',
        journalEntry: 'Quartermaster Bren asked me to catch 6 fish from the Ironfang Timberlands river or Heartland waters.',
        objectiveLabel: 'Catch 6 Fish',
        objective: { kind: 'gather_fish', count: 6, targetName: 'Fresh Frontier Fish' }
      },
      {
        id: 'cook_garrison_meals',
        journalEntry: 'Now I should cook 6 dishes at the Iron Mug Mess Kitchen or any hearth.',
        objectiveLabel: 'Cook 6 Dishes',
        objective: { kind: 'cook_recipe', count: 6, targetName: 'Cooked Rations' }
      },
      {
        id: 'deliver_bren_willow',
        journalEntry: 'I should bring 6 Willow Logs to Quartermaster Bren for the Mess Hall brick oven.',
        objectiveLabel: 'Deliver 6 Willow Logs to Quartermaster Bren',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_frontier_merchant',
          itemTemplateId: 'willow_log',
          count: 6,
          consume: true,
          buttonLabel: '[Quest] Deliver 6 Willow Logs to Bren',
          missingHint: 'Chop 6 Willow Logs in Ironfang Timberlands or Goblin Outpost first.',
          npcReply: 'Smells like victory already! Take this Frontier Timberland Coat—perfect for long gathering hauls.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 820,
      xp: 8400,
      skillXp: { fishing: 480, cooking: 520 },
      items: [{ templateId: 'frontier_artisan_coat', quantity: 1 }],
      summaryLines: ['2 Quest Points & 8,400 Hero XP', '+480 Fishing & +520 Cooking XP', 'Lv.24 Frontier Timberland Coat (Skilling Set) & 820 Gold']
    },
    completionSummary: 'You restocked the Iron Mug Mess Hall and earned the Frontier Timberland Coat!'
  },

  quest_e2_siegebreaker_wall: {
    id: 'quest_e2_siegebreaker_wall',
    order: 68,
    name: 'Breaking the Siege Line',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_marshal_vance',
    startNpcName: 'Marshal Vance',
    startZoneId: 'frontier_outpost_barracks',
    startLocationHint: 'Frontier Bastion — Command Hall & Vault',
    startHint: 'Speak to Marshal Vance inside Bastion Command Hall at Level 29+.',
    shortSummary:
      'March west from Ironfang Timberlands to scout Ironfang Fortress and shatter the Siegebreaker ram crews guarding its gates.',
    requirements: { minLevel: 29 },
    acceptDialogue: {
      greeting:
        'Our outriders report Ironfang Siegebreakers assembling battering rams at Ironfang Fortress west of the Timberlands. Cross into the Fortress, break 8 Siegebreakers, and check in with Siege-Breaker Garrik at the north rampart!',
      acceptLabel: 'Accept: Breaking the Siege Line',
      acceptedReply: 'March west out of Ironfang Timberlands into Ironfang Fortress, smash 8 Siegebreakers, and report back to me!'
    },
    stages: [
      {
        id: 'visit_fortress',
        journalEntry: 'Marshal Vance ordered me to scout Ironfang Fortress west of Ironfang Timberlands.',
        objectiveLabel: 'Discover Ironfang Fortress',
        objective: { kind: 'visit_zone', zoneId: 'ironfang_fortress', zoneName: 'Ironfang Fortress' }
      },
      {
        id: 'slay_siegebreakers',
        journalEntry: 'I reached Ironfang Fortress! Now I must defeat 8 Ironfang Siegebreakers.',
        objectiveLabel: 'Defeat 8 Ironfang Siegebreakers',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ironfang_siegebreaker', count: 8, targetName: 'Ironfang Siegebreakers' }
      },
      {
        id: 'report_vance_siege',
        journalEntry: 'The battering ram crews are broken. I should return to Marshal Vance in Frontier Bastion.',
        objectiveLabel: 'Return to Marshal Vance in Bastion Command Hall & Vault',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_marshal_vance',
          buttonLabel: '[Quest] Report the Siegebreaker line broken',
          npcReply: 'Splendid! Their rams won’t roll this season. Take this Ironfang Vanguard Cuirass and keep pushing toward Warlord Krag.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 940,
      xp: 10500,
      items: [{ templateId: 'ironfang_vanguard_plate', quantity: 1 }],
      summaryLines: ['2 Quest Points & 10,500 Hero XP', 'Lv.25 Ironfang Vanguard Cuirass (Set Piece)', '940 Gold']
    },
    completionSummary: 'You scouted Ironfang Fortress and broke the Ironfang Siegebreaker line!'
  },

  quest_e2_barrow_vigil: {
    id: 'quest_e2_barrow_vigil',
    order: 69,
    name: 'Lanterns of Bonechill Barrows',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_gravewarden_orla',
    startNpcName: 'Gravewarden Orla',
    startZoneId: 'bonechill_barrows',
    startLocationHint: 'Bonechill Barrows — North Cairn Watch',
    startHint: 'Speak to Gravewarden Orla in Bonechill Barrows at Level 31+.',
    shortSummary:
      'Aid Gravewarden Orla in quieting the restless Barrow Ghouls and Bonechill Wraiths rising between Goblin Outpost and Sunken Catacombs.',
    requirements: { minLevel: 31 },
    acceptDialogue: {
      greeting:
        'Since the southern crypt seals cracked, Barrow Ghouls and frost-veiled Wraiths stalk every cairn path! Help me push them back beneath the stone before travelers lose the road to Sunken Catacombs.',
      acceptLabel: 'Accept: Lanterns of Bonechill Barrows',
      acceptedReply: 'Keep radiant or fire steel close—banish 8 Barrow Ghouls and 6 Bonechill Wraiths, then return to my watch.'
    },
    stages: [
      {
        id: 'slay_barrow_ghouls',
        journalEntry: 'Gravewarden Orla asked me to put 8 Barrow Ghouls to rest in Bonechill Barrows.',
        objectiveLabel: 'Defeat 8 Barrow Ghouls',
        objective: { kind: 'kill_monster', monsterTemplateId: 'barrow_ghoul', zoneId: 'bonechill_barrows', count: 8, targetName: 'Barrow Ghouls' }
      },
      {
        id: 'slay_crypt_wraiths',
        journalEntry: 'Now I must banish 6 Bonechill Wraiths drifting through Bonechill Barrows or Sunken Catacombs.',
        objectiveLabel: 'Defeat 6 Bonechill Wraiths',
        objective: { kind: 'kill_monster', monsterTemplateId: 'crypt_wraith', count: 6, targetName: 'Bonechill Wraiths' }
      },
      {
        id: 'report_orla_vigil',
        journalEntry: 'The barrow lanes are calmer. I should return to Gravewarden Orla.',
        objectiveLabel: 'Return to Gravewarden Orla in Bonechill Barrows',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_gravewarden_orla',
          buttonLabel: '[Quest] Report the Bonechill cairns quieted',
          npcReply: 'The fog already thins around the north cairns. Take this Barrowbound Deathmask and my thanks.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1040,
      xp: 12500,
      items: [
        { templateId: 'barrowbound_mask', quantity: 1 },
        { templateId: 'cleanse_draught', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 12,500 Hero XP', 'Lv.34 Barrowbound Deathmask (Epic Set Piece)', '3× Purity Cleanse & 1,040 Gold']
    },
    completionSummary: 'You quieted the Barrow Ghouls and Bonechill Wraiths for Gravewarden Orla!'
  },

  quest_e2_necromancer_grimoire: {
    id: 'quest_e2_necromancer_grimoire',
    order: 70,
    name: 'Tome of the Pale Choir',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_frontier_archivist',
    startNpcName: 'Archivist Mira',
    startZoneId: 'frontier_outpost',
    startLocationHint: 'Frontier Bastion — South Plaza',
    startHint: 'Speak to Archivist Mira in Frontier Bastion at Level 33+.',
    shortSummary:
      'Disrupt the Crypt Necromancers raising skeletons in Bonechill Barrows and bring fresh Rune Essence to Archivist Mira to counter-ward their rites.',
    requirements: { minLevel: 33 },
    acceptDialogue: {
      greeting:
        'A coven calling itself the Pale Choir is chanting through Bonechill Barrows and Sunken Catacombs! Silence their Crypt Necromancers and bring me 8 Rune Essence so I can seal their ritual circles.',
      acceptLabel: 'Accept: Tome of the Pale Choir',
      acceptedReply: 'Defeat 8 Crypt Necromancers and bring me 8 Rune Essence from the Barrow or Catacomb monoliths!'
    },
    stages: [
      {
        id: 'slay_necromancers',
        journalEntry: 'Archivist Mira asked me to defeat 8 Crypt Necromancers across Bonechill Barrows or Sunken Catacombs.',
        objectiveLabel: 'Defeat 8 Crypt Necromancers',
        objective: { kind: 'kill_monster', monsterTemplateId: 'bone_necromancer', count: 8, targetName: 'Crypt Necromancers' }
      },
      {
        id: 'deliver_mira_essence',
        journalEntry: 'Now I should deliver 8 Rune Essence to Archivist Mira in Frontier Bastion.',
        objectiveLabel: 'Deliver 8 Rune Essence to Archivist Mira',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_frontier_archivist',
          itemTemplateId: 'rune_essence',
          count: 8,
          consume: true,
          buttonLabel: '[Quest] Deliver 8 Rune Essence to Mira',
          missingHint: 'Chip 8 Rune Essence from the Barrow or Catacomb Rune Monoliths first.',
          npcReply: 'Pure resonant crystal—that will lock the Pale Choir’s chants shut! Wear this Barrowbound Soulband with pride.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1120,
      xp: 13500,
      skillXp: { runecrafting: 580 },
      items: [{ templateId: 'barrowbound_band', quantity: 1 }],
      summaryLines: ['2 Quest Points & 13,500 Hero XP', '+580 Enchanting XP', 'Lv.34 Barrowbound Soulband (Epic Set Piece) & 1,120 Gold']
    },
    completionSummary: 'You silenced the Pale Choir’s Crypt Necromancers and delivered Rune Essence to Archivist Mira!'
  },

  quest_e2_sunken_sanctum_trial: {
    id: 'quest_e2_sunken_sanctum_trial',
    order: 71,
    name: 'Vault of the Sunken Sanctum',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_frontier_archivist',
    startNpcName: 'Archivist Mira',
    startZoneId: 'frontier_outpost',
    startLocationHint: 'Frontier Bastion — South Plaza',
    startHint: 'Speak to Archivist Mira in Frontier Bastion at Level 32+.',
    shortSummary:
      'Enter the Sunken Sanctum Party Quest, align the Astral Rune Combination, and vanquish the Abyssal Archlich.',
    requirements: { minLevel: 32 },
    acceptDialogue: {
      greeting:
        'Deep beneath Sunken Catacombs lies the Sunken Sanctum where the Abyssal Archlich guards its Phylactery Core. Rally allies—or prove your 2nd Job mastery—and clear the Sunken Sanctum PQ!',
      acceptLabel: 'Accept: Vault of the Sunken Sanctum',
      acceptedReply: 'Queue into Sunken Sanctum PQ from the Party Quest panel, defeat the Abyssal Archlich, and return to me!'
    },
    stages: [
      {
        id: 'clear_sanctum_pq',
        journalEntry: 'Archivist Mira tasked me with clearing the Sunken Sanctum PQ.',
        objectiveLabel: 'Complete the Sunken Sanctum PQ (1 clear)',
        objective: { kind: 'complete_pq', pqId: 'sunken_sanctum', count: 1, targetName: 'Sunken Sanctum PQ' }
      },
      {
        id: 'report_mira_sanctum',
        journalEntry: 'The Abyssal Archlich has fallen! I should report back to Archivist Mira in Frontier Bastion.',
        objectiveLabel: 'Return to Archivist Mira in Frontier Bastion',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_frontier_archivist',
          buttonLabel: '[Quest] Report the Abyssal Archlich vanquished',
          npcReply: 'Remarkable! Any Phylactery Core you claim from the Archlich can be forged into Lv.36 Masterworks at Kora’s Field Foundry. Take this Barrowbound Revenant Shroud!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1180,
      xp: 14500,
      items: [
        { templateId: 'barrowbound_shroud', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 14,500 Hero XP', 'Lv.34 Barrowbound Revenant Shroud (Epic Set Piece)', '3× Starlight Stone & 1,180 Gold']
    },
    completionSummary: 'You conquered the Sunken Sanctum PQ and banished the Abyssal Archlich!'
  },

  quest_e2_bone_reliquary_lair: {
    id: 'quest_e2_bone_reliquary_lair',
    order: 72,
    name: 'The Sealed Bone Reliquary',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_gravewarden_orla',
    startNpcName: 'Gravewarden Orla',
    startZoneId: 'bonechill_barrows',
    startLocationHint: 'Bonechill Barrows — North Cairn Watch',
    startHint: 'Speak to Gravewarden Orla in Bonechill Barrows at Level 35+.',
    shortSummary:
      'Infiltrate the hidden Sealed Bone Reliquary north of Sunken Catacombs and purge the Ossuary Reavers guarding its ancient ossuary.',
    requirements: { minLevel: 35 },
    acceptDialogue: {
      greeting:
        'A hidden ossuary vault—the Sealed Bone Reliquary—opened along the northern wall of Sunken Catacombs! Ossuary Reavers are marshaling inside. Descend, cut them down, and seal the vault.',
      acceptLabel: 'Accept: The Sealed Bone Reliquary',
      acceptedReply: 'Find the Sealed Bone Reliquary in northern Sunken Catacombs and clear 10 undead foes inside!'
    },
    stages: [
      {
        id: 'enter_bone_reliquary',
        journalEntry: 'Gravewarden Orla told me to uncover the Sealed Bone Reliquary in northern Sunken Catacombs.',
        objectiveLabel: 'Discover the Sealed Bone Reliquary Lair',
        objective: { kind: 'visit_zone', zoneId: 'lair_bone_reliquary', zoneName: 'Sealed Bone Reliquary' }
      },
      {
        id: 'clear_bone_reliquary',
        journalEntry: 'I entered the Sealed Bone Reliquary! I must defeat 10 Wraiths, Necromancers, or Ossuary Reavers inside.',
        objectiveLabel: 'Defeat 10 foes inside Sealed Bone Reliquary',
        objective: { kind: 'kill_monster', zoneId: 'lair_bone_reliquary', count: 10, targetName: 'Bone Reliquary Undead' }
      },
      {
        id: 'report_orla_reliquary',
        journalEntry: 'The Sealed Bone Reliquary is purged. I should report back to Gravewarden Orla.',
        objectiveLabel: 'Return to Gravewarden Orla in Bonechill Barrows',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_gravewarden_orla',
          buttonLabel: '[Quest] Report the Bone Reliquary purged',
          npcReply: 'Few live to step out of that ossuary! Take these Barrowbound Greaves—you have earned every thread of silver on them.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1280,
      xp: 15500,
      items: [
        { templateId: 'barrowbound_greaves', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 15,500 Hero XP', 'Lv.34 Barrowbound Greaves (Epic Set Piece)', '3× Starlight Stone & 1,280 Gold']
    },
    completionSummary: 'You uncovered and purged the Sealed Bone Reliquary beneath Sunken Catacombs!'
  },

  quest_e2_fortress_assault: {
    id: 'quest_e2_fortress_assault',
    order: 73,
    name: 'Gates of Ironfang Fortress',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_siegebreaker_garrik',
    startNpcName: 'Siege-Breaker Garrik',
    startZoneId: 'ironfang_fortress',
    startLocationHint: 'Ironfang Fortress — North Siege Gate',
    startHint: 'Speak to Siege-Breaker Garrik inside Ironfang Fortress at Level 35+.',
    shortSummary:
      'Cut through the Ironfang Warhounds and Crypt Legionnaires holding Ironfang Fortress so the vanguard can contest Warlord Krag’s arena.',
    requirements: { minLevel: 35 },
    acceptDialogue: {
      greeting:
        'Look across that courtyard—Ironfang Warhounds and Crypt Legionnaires form an iron ring around Warlord Krag’s dais! Break their vanguard and carve us a staging lane straight to the center.',
      acceptLabel: 'Accept: Gates of Ironfang Fortress',
      acceptedReply: 'Clear 8 Ironfang Warhounds and 8 Crypt Legionnaires right here in Ironfang Fortress, then report back!'
    },
    stages: [
      {
        id: 'slay_warhounds',
        journalEntry: 'Siege-Breaker Garrik asked me to defeat 8 Ironfang Warhounds in Ironfang Fortress.',
        objectiveLabel: 'Defeat 8 Ironfang Warhounds',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ironfang_warhound', zoneId: 'ironfang_fortress', count: 8, targetName: 'Ironfang Warhounds' }
      },
      {
        id: 'slay_legionnaires',
        journalEntry: 'Now I must break 8 Crypt Legionnaires holding the inner ramparts of Ironfang Fortress.',
        objectiveLabel: 'Defeat 8 Crypt Legionnaires',
        objective: { kind: 'kill_monster', monsterTemplateId: 'dread_legionnaire', zoneId: 'ironfang_fortress', count: 8, targetName: 'Crypt Legionnaires' }
      },
      {
        id: 'report_garrik_gates',
        journalEntry: 'The inner ramparts are breached! I should report back to Siege-Breaker Garrik.',
        objectiveLabel: 'Return to Siege-Breaker Garrik in Ironfang Fortress',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_siegebreaker_garrik',
          buttonLabel: '[Quest] Report the Fortress courtyard breached',
          npcReply: 'NOW we have room to swing! Take this Warfront Siegebreaker Helm and get ready for Warlord Krag himself!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1360,
      xp: 17000,
      items: [{ templateId: 'siegebreaker_helm', quantity: 1 }],
      summaryLines: ['2 Quest Points & 17,000 Hero XP', 'Lv.30 Warfront Siegebreaker Helm (Epic Set Piece)', '1,360 Gold']
    },
    completionSummary: 'You breached the inner courtyard of Ironfang Fortress for Siege-Breaker Garrik!'
  },

  quest_e2_warlord_crown: {
    id: 'quest_e2_warlord_crown',
    order: 74,
    name: 'Fall of the Ironfang Sovereign',
    category: 'combat',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 3,
    startNpcId: 'npc_marshal_vance',
    startNpcName: 'Marshal Vance',
    startZoneId: 'frontier_outpost_barracks',
    startLocationHint: 'Frontier Bastion — Command Hall & Vault',
    startHint: 'Speak to Marshal Vance inside Bastion Command Hall at Level 36+.',
    shortSummary:
      'Break the Ossuary Reaver honor guard inside Ironfang Fortress, confront the Era 2 World Boss Warlord Krag (or Overlord Vragh), and claim the Ironfang Sovereign bounty.',
    requirements: { minLevel: 36 },
    acceptDialogue: {
      greeting:
        'This is the hour we built Frontier Bastion for! Break Warlord Krag’s Ossuary Reaver honor guard in Ironfang Fortress, then present a Warlord Ironfang Core—dropped by Warlord Krag or Overlord Vragh—to prove the Ironfang threat is shattered!',
      acceptLabel: 'Accept: Fall of the Ironfang Sovereign',
      acceptedReply: 'Defeat 6 Ossuary Reavers in Ironfang Fortress, claim a Warlord Ironfang Core (you keep the core!), and return to my war room!'
    },
    stages: [
      {
        id: 'slay_fortress_reavers',
        journalEntry: 'Marshal Vance ordered me to defeat 6 Ossuary Reavers in Ironfang Fortress or the Bone Reliquary.',
        objectiveLabel: 'Defeat 6 Ossuary Reavers',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ossuary_reaver', count: 6, targetName: 'Ossuary Reavers' }
      },
      {
        id: 'show_warlord_core',
        journalEntry: 'Now I must obtain a Warlord Ironfang Core from World Boss Warlord Krag (Ironfang Fortress) or Overlord Vragh (Ironfang Warfront PQ) and show it to Marshal Vance.',
        objectiveLabel: 'Show 1 Warlord Ironfang Core to Marshal Vance (not consumed)',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_marshal_vance',
          itemTemplateId: 'warlord_ironfang_core',
          count: 1,
          consume: false,
          buttonLabel: '[Quest] Present the Warlord Ironfang Core',
          missingHint: 'Claim a Warlord Ironfang Core from Warlord Krag (Ironfang Fortress World Boss) or Overlord Vragh (Ironfang Warfront PQ).',
          npcReply: 'By the Crown—you truly broke the Ironfang Sovereign! Keep that Core for Forgemaster Kora’s Tier 3 Foundry, and accept this Warlord’s Ironfang Mantle!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 1680,
      xp: 21000,
      items: [
        { templateId: 'warlord_ironfang_mantle', quantity: 1 },
        { templateId: 'safe_charm', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 4 }
      ],
      summaryLines: ['3 Quest Points & 21,000 Hero XP', "Lv.38 Warlord's Ironfang Mantle (Epic Set Piece)", '1× Warding Charm, 4× Starlight Stone & 1,680 Gold']
    },
    completionSummary: 'You broke the Ironfang Fortress honor guard and proved the fall of the Ironfang Sovereign!'
  },

  quest_e2_frontier_masterwork: {
    id: 'quest_e2_frontier_masterwork',
    order: 75,
    name: 'Masterwork of the Second Era',
    category: 'skilling',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2',
    questPoints: 2,
    startNpcId: 'npc_frontier_smith',
    startNpcName: 'Forgemaster Kora',
    startZoneId: 'frontier_outpost_smithy',
    startLocationHint: 'Frontier Bastion — Ironfang Field Foundry',
    startHint: 'Speak to Forgemaster Kora inside Ironfang Field Foundry at Level 37+.',
    shortSummary:
      'Gather Era 2 Mithril & Elderwood, temper your battle gear at Kora’s Field Foundry, and prepare your steel for the Ashen Borderlands of Era 3.',
    requirements: { minLevel: 37 },
    acceptDialogue: {
      greeting:
        'You have conquered the Frontier and survived the Crypts—now it is time to forge true Second-Era steel before marching west into Ashen Ruins! Mine Mithril, temper a piece of gear, and bring me Mithril Bars for our masterwork quench.',
      acceptLabel: 'Accept: Masterwork of the Second Era',
      acceptedReply: 'Mine 6 ore veins, enhance or temper 1 piece of gear, and deliver 5 Mithril Bars to my Field Foundry!'
    },
    stages: [
      {
        id: 'mine_era2_mithril',
        journalEntry: 'Forgemaster Kora asked me to mine 6 Mithril or frontier ore seams.',
        objectiveLabel: 'Mine 6 Ore Veins',
        objective: { kind: 'mine_ore', count: 6, targetName: 'Mithril or Frontier Veins' }
      },
      {
        id: 'temper_era2_gear',
        journalEntry: 'Now I should temper or enhance 1 piece of equipment at Forgemaster Kora or Orin.',
        objectiveLabel: 'Enhance 1 piece of Equipment',
        objective: { kind: 'upgrade_item', count: 1, targetName: 'Tempered Equipment' }
      },
      {
        id: 'deliver_kora_mithril',
        journalEntry: 'I should deliver 5 Mithril Bars to Forgemaster Kora in Ironfang Field Foundry.',
        objectiveLabel: 'Deliver 5 Mithril Bars to Forgemaster Kora',
        objective: {
          kind: 'deliver_item',
          npcId: 'npc_frontier_smith',
          itemTemplateId: 'mithril_bar',
          count: 5,
          consume: true,
          buttonLabel: '[Quest] Deliver 5 Mithril Bars to Kora',
          missingHint: 'Smelt 5 Mithril Bars before returning to Forgemaster Kora.',
          npcReply: 'Masterwork grade—every spark sings! Take this Frontier Prospector’s Ring and Starlight Stones; Ashen Ruins won’t know what hit it!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1520,
      xp: 18500,
      skillXp: { mining: 680, smithing: 820 },
      items: [
        { templateId: 'frontier_prospector_ring', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 4 }
      ],
      summaryLines: ['2 Quest Points & 18,500 Hero XP', '+680 Mining & +820 Smithing XP', "Lv.24 Frontier Prospector's Ring (Set Piece) & 4× Starlight Stone"]
    },
    completionSummary: 'You mastered Era 2 Mithril metallurgy at Forgemaster Kora’s Ironfang Field Foundry!'
  },

  // === Era 1 Starloom Main Storyline — Heartland Valleys Saga (Ch. 1, 2, 4, 5, 7; weaves with Ch. 3, 1st Job & Ch. 6 Belfry) ===
  quest_e1_ch1_landfall_bell: {
    id: 'quest_e1_ch1_landfall_bell',
    order: 1.1,
    name: 'Heartland Ch. 1: The Violet Scorch',
    category: 'story',
    difficulty: 'novice',
    length: 'short',
    regionLabel: 'Heartland Valleys • Era 1 Story',
    questPoints: 2,
    startNpcId: 'npc_angler',
    startNpcName: 'Old Barnaby the Angler',
    startZoneId: 'mirrorlake',
    startLocationHint: 'Mirrorlake Shores — Main Pier',
    startHint: 'Speak to Old Barnaby on the Mirrorlake Shores pier after arriving from Starfall Isle.',
    shortSummary:
      'Inspect the strange violet scorch marks on Mirrorlake’s snapped Fog-Bell with Dockhand Finn, then carry Barnaby’s warning into Valenhold Haven to Lyra the Gatekeeper.',
    requirements: { minLevel: 1 },
    acceptDialogue: {
      greeting:
        'Fresh off the Starfall crossing, eh? Hear that quiet over the lake? When Mirrorlake’s Fog-Bell snapped in the gale, Dockhand Finn found purple scorch rings burned right into the iron mount. Go see Finn inside the Boathouse—then carry word straight to Lyra the Gatekeeper in Valenhold!',
      acceptLabel: 'Accept: Heartland Ch. 1 — The Violet Scorch',
      acceptedReply: 'Duck inside my Boathouse on the north shore to inspect the bell mount with Finn, then head east to Valenhold Haven!'
    },
    stages: [
      {
        id: 'speak_finn_bell',
        journalEntry: 'Old Barnaby noticed violet scorch marks on Mirrorlake’s snapped Fog-Bell. I should check the bell mount with Dockhand Finn inside Barnaby’s Boathouse.',
        objectiveLabel: 'Speak with Dockhand Finn inside Barnaby’s Boathouse',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_finn_boathouse',
          buttonLabel: '[Story] Inspect the violet scorch marks on the Fog-Bell',
          npcReply: 'Cold to the touch, like lightning that froze! And a soft-spoken stranger in a pale cloak was sketching the pier right before the storm hit. Take this rubbing straight to Lyra the Gatekeeper in Valenhold Haven!'
        }
      },
      {
        id: 'visit_valenhold_plaza',
        journalEntry: 'Finn gave me a charcoal rubbing of the violet scorch marks and mentioned a pale-cloaked stranger. I should travel east into Valenhold Haven.',
        objectiveLabel: 'Travel east to Valenhold Haven',
        objective: { kind: 'visit_zone', zoneId: 'valenhold', zoneName: 'Valenhold Haven' }
      },
      {
        id: 'report_lyra_scorch',
        journalEntry: 'I reached Valenhold Haven! I should show Finn’s violet scorch rubbing to Lyra the Gatekeeper in the plaza.',
        objectiveLabel: 'Report to Lyra the Gatekeeper in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Story] Show Lyra the violet scorch rubbing from Mirrorlake',
          npcReply: 'Violet squalls off Aunt Lyra’s reef on Starfall, and now violet scorch marks on Mirrorlake’s Fog-Bell? That is no ordinary weather. Visit Archivist Aldous in our Grand Library—he is restoring the First Charter right now!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 180,
      xp: 420,
      skillXp: { fishing: 100 },
      items: [
        { templateId: 'health_potion', quantity: 3 },
        { templateId: 'mana_potion', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 420 Hero XP', '+100 Fishing XP', '3× Crimson Potion & 3× Sapphire Potion', '180 Gold']
    },
    completionSummary: 'You linked Starfall’s violet squall to Mirrorlake’s scorched Fog-Bell and alerted Lyra the Gatekeeper in Valenhold!'
  },

  quest_e1_ch2_first_charter: {
    id: 'quest_e1_ch2_first_charter',
    order: 1.2,
    name: 'Heartland Ch. 2: The Pale Cartographer',
    category: 'story',
    difficulty: 'novice',
    length: 'medium',
    regionLabel: 'Heartland Valleys • Era 1 Story',
    questPoints: 2,
    startNpcId: 'npc_librarian',
    startNpcName: 'Archivist Aldous (Grand Librarian)',
    startZoneId: 'valenhold_library',
    startLocationHint: 'Valenhold Grand Library',
    startHint: 'Speak with Archivist Aldous inside Valenhold Grand Library (Lv. 3+).',
    shortSummary:
      'Meet the polite visiting scholar Vesper inside Valenhold Grand Library, clear storm-felled timber off the First Guild boundary cairn in Whisperwood Grove, and uncover the secret of the Starloom.',
    requirements: { minLevel: 3 },
    acceptDialogue: {
      greeting:
        'Lyra sent word about those violet scorch marks! I was just cross-referencing Valenhold’s First Charter with a remarkably polite visiting scholar—Vesper, over in the western alcove. Chat with Vesper first, then hike up to Whisperwood Grove to clear storm-fallen branches off our First Guild boundary cairn.',
      acceptLabel: 'Accept: Heartland Ch. 2 — The Pale Cartographer',
      acceptedReply: 'Say hello to Vesper by the western reading tables first, then head north to Whisperwood Grove!'
    },
    stages: [
      {
        id: 'meet_vesper_stacks',
        journalEntry: 'Archivist Aldous introduced me to Vesper, a traveling cartographer studying First Guild maps in Valenhold Grand Library.',
        objectiveLabel: 'Speak with Vesper, the Pale Cartographer in Valenhold Grand Library',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vesper_cartographer',
          buttonLabel: '[Story] Ask Vesper about the First Guild maps & Starloom',
          npcReply: 'How delightful to meet a field explorer! The First Guilds anchored all of Lutik with seven tuning-pins—from Mirrorlake’s bells to the Fractured Belfry. Check the cairn in Whisperwood Grove, and do let me know if Briarwood’s old chapel hums at dusk.'
        }
      },
      {
        id: 'scout_whisperwood_arch',
        journalEntry: 'Vesper told me about the First Guilds’ Seven Anchor-Pins. I should head north to Whisperwood Grove to check the boundary cairn.',
        objectiveLabel: 'Visit Whisperwood Grove',
        objective: { kind: 'visit_zone', zoneId: 'whisperwood', zoneName: 'Whisperwood Grove' }
      },
      {
        id: 'gather_whisperwood_logs',
        journalEntry: 'Storm-broken timber covers the old First Guild cairn in Whisperwood Grove. I should chop 4 trees in the grove to clear the leyline marker.',
        objectiveLabel: 'Chop 4 trees in Whisperwood Grove',
        objective: { kind: 'chop_tree', zoneId: 'whisperwood', count: 4, targetName: 'Whisperwood Trees' }
      },
      {
        id: 'report_aldous_charter',
        journalEntry: 'The First Guild cairn beneath Whisperwood is etched with seven anchor symbols—the Starloom! I should report back to Archivist Aldous.',
        objectiveLabel: 'Return to Archivist Aldous in Valenhold Grand Library',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_librarian',
          buttonLabel: '[Story] Report the Seven Anchor carvings beneath Whisperwood',
          npcReply: 'Seven Anchor-Pins stitched across the continent—the Starloom isn’t myth after all! Someone is testing the Heartland’s first pin. Temper good steel with Orin and watch Briarwood Thicket closely!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 280,
      xp: 720,
      skillXp: { woodcutting: 150 },
      items: [{ templateId: 'starlight_stone', quantity: 2 }],
      summaryLines: ['2 Quest Points & 720 Hero XP', '+150 Woodcutting XP', '2× Starlight Stone & 280 Gold']
    },
    completionSummary: 'You met Vesper, cleared the Whisperwood First Guild cairn, and uncovered the ancient lore of the Starloom!'
  },

  quest_e1_ch4_briar_reckoning: {
    id: 'quest_e1_ch4_briar_reckoning',
    order: 3.35,
    name: 'Heartland Ch. 4: Whispers in the Violet Mist',
    category: 'story',
    difficulty: 'intermediate',
    length: 'medium',
    regionLabel: 'Heartland Valleys • Era 1 Story',
    questPoints: 2,
    startNpcId: 'npc_herbalist_maren',
    startNpcName: 'Herbalist Maren',
    startZoneId: 'valenhold_sanctuary',
    startLocationHint: 'Valenhold Sanctuary Apothecary',
    startHint: 'Speak with Herbalist Maren inside Valenhold Sanctuary Apothecary (Lv. 9+).',
    shortSummary:
      'Forage fresh herbs for Maren’s consecrated ward lantern, carry it to Ranger Kaelen in Briarwood Thicket, clear the mist-maddened spiders, and uncover a violet-wax survey seal.',
    requirements: { minLevel: 9 },
    acceptDialogue: {
      greeting:
        'A cold violet mist is seeping out of Briarwood’s old Ruined Chapel, driving the thicket wildlife into a frenzy! Forage 3 wild herbs so I can charge a ward lantern, carry it east to Ranger Kaelen, and help him find out who disturbed the chapel.',
      acceptLabel: 'Accept: Heartland Ch. 4 — Whispers in the Violet Mist',
      acceptedReply: 'Gather 3 wild herbs anywhere in the Heartland, then carry my ward lantern straight to Ranger Kaelen in Briarwood Thicket!'
    },
    stages: [
      {
        id: 'gather_briar_sunleaf',
        journalEntry: 'Herbalist Maren needs 3 freshly foraged wild herbs to charge her consecrated Briarwood ward lantern.',
        objectiveLabel: 'Forage 3 Wild Herb Patches anywhere in the Heartland',
        objective: { kind: 'gather_herb', count: 3, targetName: 'Wild Herbs' }
      },
      {
        id: 'brief_kaelen_briar',
        journalEntry: 'The herbs are packed! I should carry Herbalist Maren’s ward lantern to Ranger Kaelen in Briarwood Thicket.',
        objectiveLabel: 'Deliver Maren’s Ward Lantern to Ranger Kaelen in Briarwood Thicket',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_ranger_kaelen',
          buttonLabel: '[Story] Deliver Maren’s Briarwood Ward Lantern',
          npcReply: 'Bless Maren—this lantern cuts right through the chill! Just before dusk I spotted a polite traveler in a pale starlight cloak leaving the Ruined Chapel. Help thin 6 Briar Spiders crowding the chapel trail so we can search what they dropped!'
        }
      },
      {
        id: 'cull_briar_spiders',
        journalEntry: 'Ranger Kaelen saw a pale-cloaked stranger near the Ruined Chapel! I need to clear 6 Briar Spiders along the thicket trail.',
        objectiveLabel: 'Defeat 6 Briar Spiders in Briarwood Thicket',
        objective: { kind: 'kill_monster', monsterTemplateId: 'briar_spider', count: 6, targetName: 'Briar Spiders' }
      },
      {
        id: 'report_kaelen_seal',
        journalEntry: 'The chapel trail is clear and I spotted a wax survey seal stamped with a fractured bell! I should show it to Ranger Kaelen.',
        objectiveLabel: 'Report back to Ranger Kaelen in Briarwood Thicket',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_ranger_kaelen',
          buttonLabel: '[Story] Show Kaelen the Violet-Wax Survey Seal',
          npcReply: 'A violet-wax bell seal—same crest as the scholar visiting Valenhold’s Library?! Somebody deliberately woke Briarwood’s mist. Earn your 1st Job promotion and warn Warden Sylvi in Blightwood Glade—the earth is trembling north toward Ironpeak!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 440,
      xp: 1320,
      skillXp: { herblore: 180 },
      items: [
        { templateId: 'elixir_might', quantity: 2 },
        { templateId: 'starlight_stone', quantity: 2 }
      ],
      summaryLines: ['2 Quest Points & 1,320 Hero XP', '+180 Herblore XP', '2× Elixir of Might, 2× Starlight Stone & 440 Gold']
    },
    completionSummary: 'You traced the pale-cloaked stranger’s violet-wax seal in Briarwood Thicket and linked the chapel mist to Valenhold’s mysterious cartographer!'
  },

  quest_e1_ch5_blighted_root: {
    id: 'quest_e1_ch5_blighted_root',
    order: 3.38,
    name: 'Heartland Ch. 5: Roots of the Tremor',
    category: 'story',
    difficulty: 'intermediate',
    length: 'medium',
    regionLabel: 'Heartland Valleys • Era 1 Story',
    questPoints: 2,
    startNpcId: 'npc_warden_sylvi',
    startNpcName: 'Warden Sylvi',
    startZoneId: 'blightwood_glade',
    startLocationHint: 'Blightwood Glade — Elderwood Overlook',
    startHint: 'Speak with Warden Sylvi in Blightwood Glade (Lv. 13+).',
    shortSummary:
      'Trace the Heartland’s subterranean violet pulse across Ironpeak Deep Shafts and Blightwood Glade, gather resonance-charged ore, and uncover Anchor #1: the Fractured Belfry.',
    requirements: { minLevel: 13 },
    acceptDialogue: {
      greeting:
        'Ranger Kaelen’s courier wasn’t exaggerating—the violet pulse running beneath these elderwoods is rattling stone all the way into Ironpeak Deep Shafts! Scout the Deep Shafts, calm 6 tremor-maddened Moss Trolls here in Blightwood, and mine 4 ore veins so we can triangulate the epicenter.',
      acceptLabel: 'Accept: Heartland Ch. 5 — Roots of the Tremor',
      acceptedReply: 'Check Ironpeak Deep Shafts, mine 4 ore veins, and quell 6 Moss Trolls in Blightwood Glade!'
    },
    stages: [
      {
        id: 'delve_ironpeak_depths',
        journalEntry: 'Warden Sylvi asked me to trace the subterranean ley-tremor into Ironpeak Deep Shafts.',
        objectiveLabel: 'Scout Ironpeak Deep Shafts',
        objective: { kind: 'visit_zone', zoneId: 'ironpeak_depths', zoneName: 'Ironpeak Deep Shafts' }
      },
      {
        id: 'mine_depths_ore',
        journalEntry: 'The stone in Ironpeak hums with faint violet static! I should mine 4 ore veins to collect resonance samples for Warden Sylvi.',
        objectiveLabel: 'Mine 4 Ore Veins (Ironpeak, Deep Shafts, or Sunbrook)',
        objective: { kind: 'mine_ore', count: 4, targetName: 'Ore Veins' }
      },
      {
        id: 'slay_moss_trolls',
        journalEntry: 'I have the resonance samples. Next, I must calm 6 Moss Trolls driven berserk by the tremor in Blightwood Glade.',
        objectiveLabel: 'Defeat 6 Moss Trolls in Blightwood Glade',
        objective: { kind: 'kill_monster', monsterTemplateId: 'moss_troll', count: 6, targetName: 'Moss Trolls' }
      },
      {
        id: 'report_sylvi_belfry_key',
        journalEntry: 'The tremor radiates directly from the old clocktower Anchor! I should report back to Warden Sylvi in Blightwood Glade.',
        objectiveLabel: 'Return to Warden Sylvi in Blightwood Glade',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_sylvi',
          buttonLabel: '[Story] Deliver the resonance readings to Warden Sylvi',
          npcReply: 'Just as Archivist Aldous feared—every ley-line points straight into Anchor #1: the Fractured Belfry! Hurry back to Lyra the Gatekeeper in Valenhold for Echoes of the Belfry and quiet Horologium before the whole valley splits!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 600,
      xp: 1900,
      skillXp: { mining: 220 },
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 1,900 Hero XP', '+220 Mining XP', '3× Starlight Stone, 1× Warding Charm & 600 Gold']
    },
    completionSummary: 'You triangulated the Heartland tremor to Anchor #1—the Fractured Belfry—setting the stage for the Era 1 climax!'
  },

  quest_e1_ch7_road_south: {
    id: 'quest_e1_ch7_road_south',
    order: 3.42,
    name: 'Heartland Ch. 7: The Vanished Cartographer',
    category: 'story',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Heartland Valleys • Era 1 Finale',
    nextQuestId: 'quest_e2_ch1_broken_seal',
    questPoints: 3,
    startNpcId: 'npc_pq',
    startNpcName: 'Lyra the Gatekeeper',
    startZoneId: 'valenhold',
    startLocationHint: 'Valenhold Haven — Central Plaza',
    startHint: 'Speak with Lyra the Gatekeeper in Valenhold Haven at Lv. 18+ to conclude Era 1 and launch into Era 2.',
    shortSummary:
      'After steadying the Heartland against the violet tremor, confront Vesper inside Valenhold Grand Library—only to uncover a farewell cipher and a cracked Crypt Seal leading south into Era 2.',
    requirements: { minLevel: 18 },
    acceptDialogue: {
      greeting:
        'The Heartland’s ley-lines finally breathe easy again, champion—yet Kaelen’s wax seal still points straight to our polite visitor in the Grand Library. Go check on Archivist Aldous at once and see what Vesper has to say for himself!',
      acceptLabel: 'Accept: Heartland Ch. 7 — The Vanished Cartographer',
      acceptedReply: 'Hurry inside Valenhold Grand Library and speak with Archivist Aldous!'
    },
    stages: [
      {
        id: 'confront_aldous_vesper',
        journalEntry: 'Lyra sent me to Valenhold Grand Library to confront Vesper about the violet-wax seal and the Belfry tremor.',
        objectiveLabel: 'Speak with Archivist Aldous inside Valenhold Grand Library',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_librarian',
          buttonLabel: '[Story] Ask Aldous where Vesper went',
          npcReply: 'Gone before dawn! Vesper left only a neat thank-you card—and accidentally dropped this cracked Crypt Seal from the southern catacombs. He copied the map of Anchor #2! Warn Vex the Slayer Master outside right away!'
        }
      },
      {
        id: 'warn_vex_south',
        journalEntry: 'Vesper vanished south with the First Charter’s map of Anchor #2! I must warn Vex the Slayer Master in Valenhold Haven.',
        objectiveLabel: 'Warn Vex the Slayer Master in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_slayer',
          buttonLabel: '[Story] Show Vex the cracked southern Crypt Seal',
          npcReply: 'That explains why Ironfang raiders suddenly flooded Goblin Outpost and why the Sunken Catacombs are crawling with bone-wraiths! Marshal Vance just raised Frontier Bastion east of the Outpost. Report back to Lyra—Era 2 is calling!'
        }
      },
      {
        id: 'finish_lyra_era1',
        journalEntry: 'Vex confirmed the southern frontier is boiling over. I should report back to Lyra the Gatekeeper to claim my Heartland Steward honors.',
        objectiveLabel: 'Return to Lyra the Gatekeeper in Valenhold Haven',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_pq',
          buttonLabel: '[Story] Report Vesper’s flight south into Era 2',
          npcReply: 'So Vesper—the Stitch-Breaker—is hunting every Anchor-Pin of the Starloom! You have defended the Heartland with distinction, Steward. March south past Briarwood into Goblin Outpost and Frontier Bastion, and stop whatever Vesper has woken in Era 2!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 900,
      xp: 2650,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['3 Quest Points & 2,650 Hero XP', '4× Starlight Stone & 1× Warding Charm', '900 Gold & Era 2 Frontier Handoff']
    },
    completionSummary: 'You unmasked Vesper’s trail south to Anchor #2 and completed the Era 1 Heartland Saga—onward to Frontier & Crypts!'
  },

  // === Era 2 Starloom Main Storyline — Act 2: The Broken Crypt Seal (Ch. 1–5, Lv.20–38) ===
  quest_e2_ch1_broken_seal: {
    id: 'quest_e2_ch1_broken_seal',
    order: 3.44,
    name: 'Frontier Ch. 1: The Broken Crypt Seal',
    category: 'story',
    difficulty: 'intermediate',
    length: 'short',
    regionLabel: 'Frontier & Crypts • Era 2 Story',
    nextQuestId: 'quest_e2_ch2_vespers_whisper',
    questPoints: 2,
    startNpcId: 'npc_dren',
    startNpcName: 'Scout Captain Dren',
    startZoneId: 'goblin_outpost',
    startLocationHint: 'Goblin Outpost — North Palisade Watch',
    startHint: 'Speak with Scout Captain Dren in Goblin Outpost (Lv. 20+) to pick up Vesper’s southern trail.',
    shortSummary:
      'Follow Vesper’s cracked Crypt Seal south into Goblin Outpost, break the Ironfang vanguard blocking the road, and report to Marshal Vance inside Frontier Bastion.',
    requirements: { minLevel: 20 },
    acceptDialogue: {
      greeting:
        'You came straight down from Valenhold, eh? A soft-spoken scholar in a pale starlight cloak rode right past our palisade two nights back—and hours later Warlord Krag’s Ironfang clans surged out of the timberlands! Help me punch through 6 Goblin Footmen choking the east road, then get inside Frontier Bastion and warn Marshal Vance!',
      acceptLabel: 'Accept: Frontier Ch. 1 — The Broken Crypt Seal',
      acceptedReply: 'Clear 6 Goblin Footmen here at the Outpost, then take the east road into Frontier Bastion Command Hall to brief Marshal Vance!'
    },
    stages: [
      {
        id: 'clear_outpost_footmen',
        journalEntry: 'Scout Captain Dren confirmed Vesper passed through Goblin Outpost two nights ago. I need to defeat 6 Goblin Footmen blocking the eastern garrison road.',
        objectiveLabel: 'Defeat 6 Goblin Footmen in Goblin Outpost',
        objective: { kind: 'kill_monster', monsterTemplateId: 'goblin_cutthroat', count: 6, targetName: 'Goblin Footmen' }
      },
      {
        id: 'enter_frontier_bastion',
        journalEntry: 'The eastern road is clear! I should march east into Frontier Bastion to rally with the southern garrison.',
        objectiveLabel: 'Travel east to Frontier Bastion',
        objective: { kind: 'visit_zone', zoneId: 'frontier_outpost', zoneName: 'Frontier Bastion' }
      },
      {
        id: 'brief_vance_vesper',
        journalEntry: 'I reached Frontier Bastion! I should enter the Bastion Command Hall & Vault and brief Marshal Vance on Vesper and Anchor #2.',
        objectiveLabel: 'Report to Marshal Vance inside Bastion Command Hall',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_marshal_vance',
          buttonLabel: '[Story] Warn Marshal Vance about Vesper & the Starloom Anchor',
          npcReply: 'So the Pale Cartographer who rattled Valenhold’s Belfry is the very envoy who handed Warlord Krag our patrol charts! Archivist Mira outside just pulled a violet-wax dispatch off a captured Ironfang courier—go speak with her at once!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 950,
      xp: 8500,
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'health_potion', quantity: 5 }
      ],
      summaryLines: ['2 Quest Points & 8,500 Hero XP', '3× Starlight Stone, 5× Crimson Potion & 950 Gold']
    },
    completionSummary: 'You tracked Vesper’s passage past Goblin Outpost and alerted Marshal Vance inside Frontier Bastion!'
  },

  quest_e2_ch2_vespers_whisper: {
    id: 'quest_e2_ch2_vespers_whisper',
    order: 3.48,
    name: 'Frontier Ch. 2: Vesper’s Whisper',
    category: 'story',
    difficulty: 'intermediate',
    length: 'medium',
    regionLabel: 'Frontier & Crypts • Era 2 Story',
    nextQuestId: 'quest_e2_ch3_warfront_breach',
    questPoints: 2,
    startNpcId: 'npc_frontier_archivist',
    startNpcName: 'Archivist Mira',
    startZoneId: 'frontier_outpost',
    startLocationHint: 'Frontier Bastion — Central Square',
    startHint: 'Speak with Archivist Mira in Frontier Bastion (Lv. 24+) after Frontier Ch. 1.',
    shortSummary:
      'Trace Vesper’s violet-wax dispatch into Ironfang Timberlands with Tracker Halen, inspect mithril veins drained by Ironfang Sappers, and uncover the breach of Anchor #2.',
    requirements: { minLevel: 24, completedQuests: ['quest_e2_ch1_broken_seal'] },
    acceptDialogue: {
      greeting:
        'Aldous taught me to recognize First Guild ink anywhere—and this captured dispatch carries Vesper’s exact violet seal! He promised Warlord Krag the mithril bluffs of Ironfang Timberlands in exchange for blasting the ancient foundation pillars beneath our valley. Meet Tracker Halen south in the Timberlands, inspect the ore veins, and stop the Sappers!',
      acceptLabel: 'Accept: Frontier Ch. 2 — Vesper’s Whisper',
      acceptedReply: 'Head south into Ironfang Timberlands and meet Tracker Halen along the river trail!'
    },
    stages: [
      {
        id: 'meet_halen_timberlands',
        journalEntry: 'Archivist Mira decoded Vesper’s Ironfang dispatch. I should meet Tracker Halen south in Ironfang Timberlands.',
        objectiveLabel: 'Speak with Tracker Halen in Ironfang Timberlands',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_tracker_halen',
          buttonLabel: '[Story] Show Halen Mira’s decoded violet-wax dispatch',
          npcReply: 'I knew those sapper blasts weren’t ordinary mining! Every bluff in these woods has been humming with purple static since midnight. Sample 4 ore veins and knock out 6 Ironfang Sappers before they collapse the whole ridge!'
        }
      },
      {
        id: 'sample_timberland_veins',
        journalEntry: 'Tracker Halen noticed violet static humming through the rocks. I should mine 4 ore veins to gather ley-resonance samples.',
        objectiveLabel: 'Mine 4 Ore Veins in the Frontier',
        objective: { kind: 'mine_ore', count: 4, targetName: 'Ore Veins' }
      },
      {
        id: 'stop_ironfang_sappers',
        journalEntry: 'The ore samples carry the same cold violet pulse as the Fractured Belfry! Next, I must defeat 6 Ironfang Sappers in Ironfang Timberlands.',
        objectiveLabel: 'Defeat 6 Ironfang Sappers in Ironfang Timberlands',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ironfang_sapper', count: 6, targetName: 'Ironfang Sappers' }
      },
      {
        id: 'report_mira_anchor2',
        journalEntry: 'I halted the Ironfang Sappers and recovered scorched ley-ore samples. I should return to Archivist Mira in Frontier Bastion.',
        objectiveLabel: 'Return to Archivist Mira in Frontier Bastion',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_frontier_archivist',
          buttonLabel: '[Story] Deliver the violet-charged ore samples to Mira',
          npcReply: 'Just as I feared—Vesper used Krag’s sappers to crack Anchor #2: the Crypt Seals! Worse, Overlord Vragh is marching siege engines right down the Ironfang Warfront to pin Marshal Vance down while Vesper slips into the crypts. Report to Vance right away!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1150,
      xp: 10500,
      skillXp: { mining: 450 },
      items: [
        { templateId: 'starlight_stone', quantity: 3 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 10,500 Hero XP', '+450 Mining XP', '3× Starlight Stone, 1× Warding Charm & 1,150 Gold']
    },
    completionSummary: 'You exposed Vesper’s pact with the Ironfang Sappers and confirmed the fracture of Anchor #2!'
  },

  quest_e2_ch3_warfront_breach: {
    id: 'quest_e2_ch3_warfront_breach',
    order: 3.52,
    name: 'Frontier Ch. 3: The Ironfang Gambit',
    category: 'story',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Frontier & Crypts • Era 2 Story',
    nextQuestId: 'quest_e2_ch4_anchor_of_bones',
    questPoints: 3,
    startNpcId: 'npc_marshal_vance',
    startNpcName: 'Marshal Vance',
    startZoneId: 'frontier_outpost_barracks',
    startLocationHint: 'Frontier Bastion — Command Hall & Vault',
    startHint: 'Speak with Marshal Vance inside Bastion Command Hall (Lv. 27+) after Frontier Ch. 2.',
    shortSummary:
      'Break Vesper’s diversionary siege by rallying with Sergeant Torv, storming the 6-zone Ironfang Warfront Party Quest to topple Overlord Vragh, and opening the road to Bonechill Barrows.',
    requirements: { minLevel: 27, completedQuests: ['quest_e2_ch2_vespers_whisper'] },
    acceptDialogue: {
      greeting:
        'Vesper played us cleanly—while he slips toward the ancient tombs, Overlord Vragh’s siege columns are hammering our western line! We break the distraction right here. Coordinate with Sergeant Torv on the square, storm the 6-chamber Ironfang Warfront PQ, and bring me Vragh’s banner!',
      acceptLabel: 'Accept: Frontier Ch. 3 — The Ironfang Gambit',
      acceptedReply: 'Step outside and check in with Sergeant Torv to launch the Ironfang Warfront assault!'
    },
    stages: [
      {
        id: 'brief_torv_assault',
        journalEntry: 'Marshal Vance ordered a counter-assault on Overlord Vragh’s siege line. I should speak with Sergeant Torv in Frontier Bastion Square.',
        objectiveLabel: 'Speak with Sergeant Torv in Frontier Bastion',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_frontier_pq_guide',
          buttonLabel: '[Story] Plan the Ironfang Warfront breakthrough with Torv',
          npcReply: 'Six fortified chambers straight into Overlord Vragh’s command keep—one way forward, no retreat! Rally a party or test your 2nd Job mettle, clear the Ironfang Warfront PQ, and shatter Krag’s siege wall!'
        }
      },
      {
        id: 'clear_warfront_story',
        journalEntry: 'Sergeant Torv opened the staging gate! I must storm the 6-zone Ironfang Warfront Party Quest and defeat Overlord Vragh.',
        objectiveLabel: 'Complete the Ironfang Warfront Party Quest (Lv. 26–36)',
        objective: { kind: 'complete_pq', pqId: 'ironfang_warfront', count: 1, targetName: 'Ironfang Warfront PQ' }
      },
      {
        id: 'report_vance_breakthrough',
        journalEntry: 'Overlord Vragh’s siege line is shattered! I should report back to Marshal Vance inside Bastion Command Hall.',
        objectiveLabel: 'Return to Marshal Vance inside Bastion Command Hall',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_marshal_vance',
          buttonLabel: '[Story] Report Overlord Vragh’s defeat to Marshal Vance',
          npcReply: 'Magnificent work, champion! With Vragh routed, the Bastion stands firm—now race west into Bonechill Barrows and assist Gravewarden Orla before Vesper unravels Anchor #2 completely!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 1450,
      xp: 13500,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'scroll_60_atk', quantity: 1 }
      ],
      summaryLines: ['3 Quest Points & 13,500 Hero XP', '4× Starlight Stone, 1× 60% Weapon Scroll & 1,450 Gold']
    },
    completionSummary: 'You crushed Overlord Vragh’s diversionary siege across the Ironfang Warfront and opened the advance into Bonechill Barrows!'
  },

  quest_e2_ch4_anchor_of_bones: {
    id: 'quest_e2_ch4_anchor_of_bones',
    order: 3.58,
    name: 'Frontier Ch. 4: Anchor of Bones',
    category: 'story',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Frontier & Crypts • Era 2 Story',
    nextQuestId: 'quest_e2_ch5_founders_cipher',
    questPoints: 3,
    startNpcId: 'npc_gravewarden_orla',
    startNpcName: 'Gravewarden Orla',
    startZoneId: 'bonechill_barrows',
    startLocationHint: 'Bonechill Barrows — Vigil Cairn',
    startHint: 'Speak with Gravewarden Orla in Bonechill Barrows (Lv. 32+) after Frontier Ch. 3.',
    shortSummary:
      'Enter mist-shrouded Bonechill Barrows with Gravewarden Orla, banish the Wraiths and Crypt Necromancers awakened by Vesper’s rituals, and seize a clue pointing to Warlord Krag’s citadel.',
    requirements: { minLevel: 32, completedQuests: ['quest_e2_ch3_warfront_breach'] },
    acceptDialogue: {
      greeting:
        'Thank the lanterns you broke through! The pale-cloaked stranger stood right beside our barrow monolith an hour ago—whispering a chord that cracked the Crypt Seals and roused Archlich Malakor’s coven below! Help me banish 6 Bonechill Wraiths and 6 Crypt Necromancers before the second Anchor-Pin snaps clean in two!',
      acceptLabel: 'Accept: Frontier Ch. 4 — Anchor of Bones',
      acceptedReply: 'Clear 6 Bonechill Wraiths and 6 Crypt Necromancers across the barrows and catacombs, then hurry back to my vigil cairn!'
    },
    stages: [
      {
        id: 'banish_barrow_wraiths',
        journalEntry: 'Vesper’s ritual cracked the Crypt Seals in Bonechill Barrows! I need to banish 6 Bonechill Wraiths haunting the tombs.',
        objectiveLabel: 'Defeat 6 Bonechill Wraiths in Bonechill Barrows',
        objective: { kind: 'kill_monster', monsterTemplateId: 'crypt_wraith', count: 6, targetName: 'Bonechill Wraiths' }
      },
      {
        id: 'silence_crypt_necromancers',
        journalEntry: 'The wraiths are thinning, but Crypt Necromancers are still feeding violet energy into the broken seal. I must defeat 6 Crypt Necromancers.',
        objectiveLabel: 'Defeat 6 Crypt Necromancers in Bonechill Barrows or Sunken Catacombs',
        objective: { kind: 'kill_monster', monsterTemplateId: 'bone_necromancer', count: 6, targetName: 'Crypt Necromancers' }
      },
      {
        id: 'report_orla_cipher_trail',
        journalEntry: 'The necromantic ritual is broken and I found a violet ribbon leading south toward Ironfang Fortress! I should report back to Gravewarden Orla.',
        objectiveLabel: 'Return to Gravewarden Orla in Bonechill Barrows',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_gravewarden_orla',
          buttonLabel: '[Story] Report the broken ritual & violet ribbon to Orla',
          npcReply: 'The Anchor-Pin is holding—barely! Vesper already fled west toward the Ashen border, leaving a gilded half-cipher locked inside Warlord Krag’s inner citadel! March south to Ironfang Fortress and meet Siege-Breaker Garrik before Krag burns it!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 1650,
      xp: 15500,
      items: [
        { templateId: 'starlight_stone', quantity: 4 },
        { templateId: 'safe_charm', quantity: 1 }
      ],
      summaryLines: ['3 Quest Points & 15,500 Hero XP', '4× Starlight Stone, 1× Warding Charm & 1,650 Gold']
    },
    completionSummary: 'You broke Vesper’s necromantic ritual in Bonechill Barrows and traced the Founders’ Half-Cipher to Ironfang Fortress!'
  },

  quest_e2_ch5_founders_cipher: {
    id: 'quest_e2_ch5_founders_cipher',
    order: 3.62,
    name: 'Frontier Ch. 5: The Founders’ Half-Cipher',
    category: 'story',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Frontier & Crypts • Era 2 Finale',
    questPoints: 3,
    startNpcId: 'npc_siegebreaker_garrik',
    startNpcName: 'Siege-Breaker Garrik',
    startZoneId: 'ironfang_fortress',
    startLocationHint: 'Ironfang Fortress — Siege Staging Ridge',
    startHint: 'Speak with Siege-Breaker Garrik in Ironfang Fortress (Lv. 36+) to conclude the Era 2 Frontier Saga.',
    shortSummary:
      'Storm Warlord Krag’s inner elite guard inside Ironfang Fortress to reclaim the Founders’ Half-Cipher, decode all seven Anchor-Pins with Archivist Mira, and carry word west to Vanguard Marshal Kaelen in Ashen Ruins.',
    requirements: { minLevel: 36, completedQuests: ['quest_e2_ch4_anchor_of_bones'] },
    acceptDialogue: {
      greeting:
        'Orla’s runner beat you here by five minutes! Warlord Krag’s armored Crypt Legionnaires are guarding the war-chest where Vesper stashed a bronze Founders’ Half-Cipher before slipping west! Break 6 Crypt Legionnaires right here in Ironfang Fortress, grab that cipher, and race it back to Archivist Mira!',
      acceptLabel: 'Accept: Frontier Ch. 5 — The Founders’ Half-Cipher',
      acceptedReply: 'Cut through 6 Crypt Legionnaires inside Ironfang Fortress, then take the Founders’ Half-Cipher to Archivist Mira in Frontier Bastion!'
    },
    stages: [
      {
        id: 'break_fortress_legionnaires',
        journalEntry: 'Siege-Breaker Garrik pinpointed the cipher vault inside Ironfang Fortress. I must defeat 6 Crypt Legionnaires guarding the keep.',
        objectiveLabel: 'Defeat 6 Crypt Legionnaires in Ironfang Fortress',
        objective: { kind: 'kill_monster', monsterTemplateId: 'dread_legionnaire', count: 6, targetName: 'Crypt Legionnaires' }
      },
      {
        id: 'decode_cipher_mira',
        journalEntry: 'I recovered the bronze Founders’ Half-Cipher from Ironfang Fortress! I should bring it to Archivist Mira in Frontier Bastion to decode Vesper’s next destination.',
        objectiveLabel: 'Deliver the Founders’ Half-Cipher to Archivist Mira in Frontier Bastion',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_frontier_archivist',
          buttonLabel: '[Story] Decode the Founders’ Half-Cipher with Archivist Mira',
          npcReply: 'By the First Guilds—it maps all seven Anchor-Pins of the Starloom! Anchor #2 is steady now, but Vesper’s next target is Anchor #3: the Ash Crucible in Ashen Borderlands! Take this cipher west past Sunken Catacombs to Vanguard Marshal Kaelen in Ashen Ruins!'
        }
      },
      {
        id: 'handoff_kaelen_ashen',
        journalEntry: 'Archivist Mira decoded all seven Anchor-Pins—Vesper is marching for Anchor #3 in Ashen Borderlands! I must carry the Half-Cipher west through Sunken Catacombs to Vanguard Marshal Kaelen in Ashen Ruins.',
        objectiveLabel: 'Report to Vanguard Marshal Kaelen in Ashen Ruins',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_kaelen',
          buttonLabel: '[Story] Deliver the Founders’ Half-Cipher to Marshal Kaelen',
          npcReply: 'Hah—look how far we’ve both come since Briarwood Thicket, Steward! You saved the Heartland, held Frontier Bastion, and brought us the map of the Starloom. Rest your blade—the war for Anchor #3 in Ashen Borderlands begins!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 2100,
      xp: 19000,
      items: [
        { templateId: 'starlight_stone', quantity: 5 },
        { templateId: 'safe_charm', quantity: 1 },
        { templateId: 'scroll_60_armor', quantity: 1 }
      ],
      summaryLines: ['3 Quest Points & 19,000 Hero XP', '5× Starlight Stone, 1× Warding Charm & 1× 60% Armor Scroll', '2,100 Gold & Era 3 Ashen Handoff']
    },
    completionSummary: 'You recovered the Founders’ Half-Cipher, stabilized Anchor #2, and completed the Era 2 Frontier Saga—onward to Ashen Borderlands!',
    nextQuestId: 'quest_e3_ch1_ashwatch_rally'
  },

  // ============================================================================
  // ACT 3 STARLOOM MAIN STORYLINE (5 CHAPTERS, Lv.41–58 — ASHEN BORDERLANDS)
  // ============================================================================
  quest_e3_ch1_ashwatch_rally: {
    id: 'quest_e3_ch1_ashwatch_rally',
    order: 4.01,
    name: 'Ashen Ch. 1: The Ashwatch Rally',
    category: 'story',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Ashen Borderlands • Era 3 Story',
    questPoints: 3,
    startNpcId: 'npc_kaelen',
    startNpcName: 'Vanguard Marshal Kaelen',
    startZoneId: 'ruins',
    startLocationHint: 'Ashen Ruins — Northern Vanguard Staging',
    startHint: 'Speak with Vanguard Marshal Kaelen in Ashen Ruins (Lv. 41+) to begin the Act 3 Starloom campaign.',
    shortSummary:
      'Break the Ashen Axe-Raider skirmishers pressing the shattered aqueduct, reach the fortified Ashwatch Vanguard Camp to the north, and brief Scout Torva and Archivist Selina on the Third Anchor.',
    requirements: { minLevel: 41 },
    acceptDialogue: {
      greeting:
        'Vesper’s Choir moved faster than we feared, Steward! Ashen Axe-Raiders are hammering our eastern causeway while smoke pours off the First Foundry south of camp. Clear 6 Ashen Axe-Raiders in Ashen Ruins, push north through the gate into Ashwatch Vanguard Camp, and brief Scout Torva!',
      acceptLabel: 'Accept: Ashen Ch. 1 — The Ashwatch Rally',
      acceptedReply: 'Break 6 Ashen Axe-Raiders here in Ashen Ruins, then march north into Ashwatch Vanguard Camp and report to Scout Torva!'
    },
    stages: [
      {
        id: 'clear_ashen_raiders',
        journalEntry: 'Marshal Kaelen ordered an immediate sweep of the Ashen Ruins perimeter. I must defeat 6 Ashen Axe-Raiders.',
        objectiveLabel: 'Defeat 6 Ashen Axe-Raiders in Ashen Ruins',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ashen_raider', count: 6, targetName: 'Ashen Axe-Raiders' }
      },
      {
        id: 'enter_vanguard_camp',
        journalEntry: 'The aqueduct approach is clear! I should march north through the stone gate into Ashwatch Vanguard Camp.',
        objectiveLabel: 'Enter Ashwatch Vanguard Camp north of Ashen Ruins',
        objective: { kind: 'visit_zone', zoneId: 'vanguard_camp', zoneName: 'Ashwatch Vanguard Camp' }
      },
      {
        id: 'brief_torva_selina',
        journalEntry: 'I have reached Ashwatch Vanguard Camp. Now I must report Marshal Kaelen’s dispatch to Scout Torva in the plaza.',
        objectiveLabel: 'Brief Scout Torva in Ashwatch Vanguard Camp',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_scout_torva',
          buttonLabel: '[Story] Deliver Marshal Kaelen’s Anchor #3 Dispatch',
          npcReply: 'Good timing, hero! Archivist Selina just decrypted a tablet from the First Foundry inside Command Hall—step inside and hear what Vesper is building beneath the Citadel!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 2200,
      xp: 22000,
      items: [
        { templateId: 'vanguard_sentinel_helm', quantity: 1 },
        { templateId: 'ashwatch_war_stew', quantity: 2 }
      ],
      summaryLines: ['3 Quest Points & 22,000 Hero XP', 'Ashwatch Sentinel Visor & 2× Ashwatch War-Stew', '2,200 Gold & Unlocks Ashen Ch. 2']
    },
    completionSummary: 'You broke the aqueduct raiders and rallied Ashwatch Vanguard Camp for the campaign against Anchor #3!',
    nextQuestId: 'quest_e3_ch2_foundry_blueprints'
  },

  quest_e3_ch2_foundry_blueprints: {
    id: 'quest_e3_ch2_foundry_blueprints',
    order: 4.02,
    name: 'Ashen Ch. 2: The First Foundry Blueprints',
    category: 'story',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Ashen Borderlands • Era 3 Story',
    questPoints: 3,
    startNpcId: 'npc_vanguard_archivist',
    startNpcName: 'Archivist Selina',
    startZoneId: 'vanguard_command_hall',
    startLocationHint: 'Ashwatch Command Hall & Vault',
    startHint: 'Speak with Archivist Selina inside Ashwatch Command Hall (Lv. 45+) after completing Ashen Ch. 1.',
    shortSummary:
      'Consult Crucible Engineer Dain in Cinder Flats, salvage the First Foundry Anchor Schematics from Foundry Crucible Automatons along Foundry Viaduct, and deliver them to Forgemaster Brek.',
    requirements: { minLevel: 45, completedQuests: ['quest_e3_ch1_ashwatch_rally'] },
    acceptDialogue: {
      greeting:
        'Our charred Founders’ tablet confirms it: Anchor #3 isn’t a bell or a cairn—it’s the primordial Crucible Engine beneath Ashen Citadel! Meet Crucible Engineer Dain in Cinder Flats, recover Anchor Schematics from 6 Foundry Automatons on Foundry Viaduct, and rush them to Forgemaster Brek!',
      acceptLabel: 'Accept: Ashen Ch. 2 — The First Foundry Blueprints',
      acceptedReply: 'Consult Crucible Engineer Dain in Cinder Flats, defeat 6 Foundry Automatons on Foundry Viaduct, then report to Forgemaster Brek!'
    },
    stages: [
      {
        id: 'consult_engineer_dain',
        journalEntry: 'Archivist Selina sent me west through Ashen Ruins into Cinder Flats to meet Crucible Engineer Dain.',
        objectiveLabel: 'Speak with Crucible Engineer Dain in Cinder Flats',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_engineer_dain',
          buttonLabel: '[Story] Ask Dain about the First Foundry Anchor Schematics',
          npcReply: 'The Choir hijacked the First Foundry’s brass guardians! Push east onto Foundry Viaduct and dismantle 6 Foundry Crucible Automatons—their core plates carry the exact schematic!'
        }
      },
      {
        id: 'dismantle_foundry_automatons',
        journalEntry: 'Engineer Dain revealed that Foundry Crucible Automatons hold the Anchor #3 core blueprints. I must defeat 6 on Foundry Viaduct.',
        objectiveLabel: 'Defeat 6 Foundry Crucible Automatons on Foundry Viaduct',
        objective: { kind: 'kill_monster', monsterTemplateId: 'foundry_automaton', count: 6, targetName: 'Foundry Crucible Automatons' }
      },
      {
        id: 'deliver_schematics_brek',
        journalEntry: 'I salvaged the First Foundry core plates! I should carry them to Forgemaster Brek inside Vanguard Crucible Foundry.',
        objectiveLabel: 'Deliver the Foundry Schematics to Forgemaster Brek',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_smith',
          buttonLabel: '[Story] Hand over the First Foundry Blueprints',
          npcReply: 'By the hammer—look at these venting conduits! Vesper’s Choir is pumping raw trench-heat straight into the Citadel Anchor from Slag Siege Trenches. We need to cut those braziers before they blow!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 2600,
      xp: 28000,
      items: [
        { templateId: 'foundry_artificer_visor', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 4 }
      ],
      summaryLines: ['3 Quest Points & 28,000 Hero XP', 'Foundry Artificer Goggles & 4× Starlight Stone', '2,600 Gold & Unlocks Ashen Ch. 3']
    },
    completionSummary: 'You recovered the First Foundry Anchor Schematics and exposed the Choir’s thermal siphon in Slag Siege Trenches!',
    nextQuestId: 'quest_e3_ch3_trench_sabotage'
  },

  quest_e3_ch3_trench_sabotage: {
    id: 'quest_e3_ch3_trench_sabotage',
    order: 4.03,
    name: 'Ashen Ch. 3: Sabotage in the Slag Trenches',
    category: 'story',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Ashen Borderlands • Era 3 Story',
    questPoints: 3,
    startNpcId: 'npc_vanguard_smith',
    startNpcName: 'Forgemaster Brek',
    startZoneId: 'vanguard_foundry',
    startLocationHint: 'Vanguard Crucible Foundry',
    startHint: 'Speak with Forgemaster Brek inside Vanguard Crucible Foundry (Lv. 50+) after completing Ashen Ch. 2.',
    shortSummary:
      'March east from Ashwatch Camp into Slag Siege Trenches, coordinate with Trench Warden Varek, crush the Choir Emberblades and Siege Bombardiers feeding the ritual braziers, and cut the siphon.',
    requirements: { minLevel: 50, completedQuests: ['quest_e3_ch2_foundry_blueprints'] },
    acceptDialogue: {
      greeting:
        'I’ve forged quenching spikes that’ll snap those Choir ritual conduits clean in half! Carry them east into Slag Siege Trenches to Trench Warden Varek, smash 6 Choir Emberblades and 5 Ashen Siege Bombardiers, and collapse their trench siphon!',
      acceptLabel: 'Accept: Ashen Ch. 3 — Sabotage in the Slag Trenches',
      acceptedReply: 'Report to Trench Warden Varek in Slag Siege Trenches, clear 6 Choir Emberblades & 5 Siege Bombardiers, then return to Varek!'
    },
    stages: [
      {
        id: 'meet_warden_varek',
        journalEntry: 'Forgemaster Brek sent me east to Slag Siege Trenches with quenching spikes for Trench Warden Varek.',
        objectiveLabel: 'Report to Trench Warden Varek in Slag Siege Trenches',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_varek',
          buttonLabel: '[Story] Deliver Brek’s Quenching Spikes to Varek',
          npcReply: 'Just in time! The Choir’s Emberblade zealots are guarding the east ritual trench—cut down 6 Choir Emberblades first so our sappers can advance!'
        }
      },
      {
        id: 'slay_choir_emberblades',
        journalEntry: 'Trench Warden Varek needs the Choir Emberblade zealots cleared off the siphon braziers.',
        objectiveLabel: 'Defeat 6 Choir Emberblade Zealots in Slag Siege Trenches',
        objective: { kind: 'kill_monster', monsterTemplateId: 'choir_emberblade', count: 6, targetName: 'Choir Emberblade Zealots' }
      },
      {
        id: 'slay_siege_bombardiers',
        journalEntry: 'The Emberblades are broken—now I must silence 5 Ashen Siege Bombardiers shelling the Vanguard line.',
        objectiveLabel: 'Defeat 5 Ashen Siege Bombardiers in Slag Siege Trenches',
        objective: { kind: 'kill_monster', monsterTemplateId: 'siege_bombardier', count: 5, targetName: 'Ashen Siege Bombardiers' }
      },
      {
        id: 'confirm_siphon_cut',
        journalEntry: 'Both the zealots and artillery batteries are silenced! I should report back to Trench Warden Varek.',
        objectiveLabel: 'Report back to Trench Warden Varek',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_varek',
          buttonLabel: '[Story] Report the Trench Siphon Shattered',
          npcReply: 'The violet glow is dying across the whole trench! Marshal Kaelen just sounded the advance horn—head back to Kaelen in Ashen Ruins for the assault on Ashen Citadel!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 3100,
      xp: 34000,
      items: [
        { templateId: 'slag_juggernaut_gauntlets', quantity: 1 },
        { templateId: 'ashwatch_ward_flask', quantity: 2 }
      ],
      summaryLines: ['3 Quest Points & 34,000 Hero XP', 'Slag-Iron Crush Gauntlets & 2× Thermal Ward Flask', '3,100 Gold & Unlocks Ashen Ch. 4']
    },
    completionSummary: 'You shattered the Choir’s thermal siphon in Slag Siege Trenches and cleared the road to Ashen Citadel!',
    nextQuestId: 'quest_e3_ch4_emberforged_crucible'
  },

  quest_e3_ch4_emberforged_crucible: {
    id: 'quest_e3_ch4_emberforged_crucible',
    order: 4.04,
    name: 'Ashen Ch. 4: The Emberforged Crucible',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Ashen Borderlands • Era 3 Story',
    questPoints: 4,
    startNpcId: 'npc_kaelen',
    startNpcName: 'Vanguard Marshal Kaelen',
    startZoneId: 'ruins',
    startLocationHint: 'Ashen Ruins — Northern Vanguard Staging',
    startHint: 'Speak with Vanguard Marshal Kaelen in Ashen Ruins (Lv. 54+) after completing Ashen Ch. 3.',
    shortSummary:
      'Coordinate the Citadel assault with Raid Herald Valen in Ashwatch Camp, break through the Choir Citadel Inquisitors and Obsidian Vanguards in Ashen Citadel, and link up with Siege Captain Rourke at the Raid Gate.',
    requirements: { minLevel: 54, completedQuests: ['quest_e3_ch3_trench_sabotage'] },
    acceptDialogue: {
      greeting:
        'Varek’s signal flare lit up the sky! With the trenches cut, Vesper has retreated inside Ashen Citadel’s obsidian vault and awakened Ignis-Forged Sovereign Malakor to guard the Third Anchor. Rally with Raid Herald Valen in Ashwatch Camp, break the Citadel’s Choir Inquisitors and Obsidian Vanguards, and reach Siege Captain Rourke!',
      acceptLabel: 'Accept: Ashen Ch. 4 — The Emberforged Crucible',
      acceptedReply: 'Check in with Raid Herald Valen in Ashwatch Camp, break 5 Citadel Inquisitors & 5 Obsidian Vanguards in Ashen Citadel, then report to Siege Captain Rourke!'
    },
    stages: [
      {
        id: 'rally_raid_herald',
        journalEntry: 'Marshal Kaelen wants me to review the Citadel breach plan with Raid Herald Valen in Ashwatch Vanguard Camp.',
        objectiveLabel: 'Speak with Raid Herald Valen in Ashwatch Vanguard Camp',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_raid_herald_valen',
          buttonLabel: '[Story] Review the Ashen Citadel Breach Plan',
          npcReply: 'Our scouts found the inner sanctum seal—an 8-player Guild Raid force can crack Malakor’s throne, but first we must clear the outer Citadel keep of Choir Inquisitors and Obsidian Vanguards!'
        }
      },
      {
        id: 'clear_citadel_inquisitors',
        journalEntry: 'I must silence 5 Choir Citadel Inquisitors chanting inside the Sealed Ash Reliquary beneath Ashen Citadel.',
        objectiveLabel: 'Defeat 5 Choir Citadel Inquisitors in Sealed Ash Reliquary (Ashen Citadel)',
        objective: { kind: 'kill_monster', monsterTemplateId: 'citadel_inquisitor', count: 5, targetName: 'Choir Citadel Inquisitors' }
      },
      {
        id: 'clear_obsidian_vanguards',
        journalEntry: 'With the Inquisitors down, 5 Obsidian Honor Vanguards block the approach to Siege Captain Rourke.',
        objectiveLabel: 'Defeat 5 Obsidian Honor Vanguards in Ashen Citadel',
        objective: { kind: 'kill_monster', monsterTemplateId: 'obsidian_vanguard', count: 5, targetName: 'Obsidian Honor Vanguards' }
      },
      {
        id: 'link_captain_rourke',
        journalEntry: 'The outer keep is broken! I must report to Siege Captain Rourke beside the Ashen Citadel Raid Gate.',
        objectiveLabel: 'Report to Siege Captain Rourke in Ashen Citadel',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_citadel_raid_herald',
          buttonLabel: '[Story] Signal the Ashen Citadel Raid Gate Open',
          npcReply: 'The Obsidian Gate is unbarred, hero! Malakor’s crucible roars below—assemble your allies or guildmates and prepare for the final battle for Anchor #3!'
        }
      }
    ],
    rewards: {
      questPoints: 4,
      gold: 3800,
      xp: 42000,
      items: [
        { templateId: 'citadel_siegelord_amulet', quantity: 1 },
        { templateId: 'citadel_raid_elixir', quantity: 2 }
      ],
      summaryLines: ['4 Quest Points & 42,000 Hero XP', 'Citadel Siege-Lord Medallion & 2× Citadel Raid Elixir', '3,800 Gold & Unlocks Ashen Ch. 5 Finale']
    },
    completionSummary: 'You broke the outer defenses of Ashen Citadel and unbarred the Obsidian Gate to the Third Anchor!',
    nextQuestId: 'quest_e3_ch5_third_anchor'
  },

  quest_e3_ch5_third_anchor: {
    id: 'quest_e3_ch5_third_anchor',
    order: 4.05,
    name: 'Ashen Ch. 5: Shard of the Third Anchor',
    category: 'story',
    difficulty: 'master',
    length: 'long',
    regionLabel: 'Ashen Borderlands • Era 3 Finale',
    questPoints: 5,
    startNpcId: 'npc_citadel_raid_herald',
    startNpcName: 'Siege Captain Rourke',
    startZoneId: 'ashen_citadel',
    startLocationHint: 'Ashen Citadel — Obsidian Raid Gate',
    startHint: 'Speak with Siege Captain Rourke in Ashen Citadel (Lv. 57+) after completing Ashen Ch. 4.',
    shortSummary:
      'Enter the 8-Player Ashen Citadel Guild Raid to topple Ignis-Forged Sovereign Malakor, stabilize Anchor #3 with Marshal Kaelen, and carry the Starloom Compass east into Sunscorched Dunes to Nomad Sage Zahra.',
    requirements: { minLevel: 57, completedQuests: ['quest_e3_ch4_emberforged_crucible'] },
    acceptDialogue: {
      greeting:
        'This is it, Steward! Ignis-Forged Sovereign Malakor is overloading the Third Starloom Anchor inside the Citadel vault while Vesper escapes east toward the Sunscorched Desert. Clear the 8-Player Ashen Citadel Raid, deliver the Stabilized Anchor Shard to Marshal Kaelen, and pursue Vesper east to Nomad Sage Zahra!',
      acceptLabel: 'Accept: Ashen Ch. 5 — Shard of the Third Anchor',
      acceptedReply: 'Clear the 8-Player Ashen Citadel Guild Raid, report to Marshal Kaelen, then march east into Sunscorched Dunes to meet Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'clear_ashen_citadel_raid',
        journalEntry: 'Siege Captain Rourke unbarred the raid vault. I must rally my guild or party and clear the Ashen Citadel Raid!',
        objectiveLabel: 'Clear the Ashen Citadel Raid (8-Player Guild Raid)',
        objective: { kind: 'complete_pq', pqId: 'ashen_citadel_raid', count: 1, targetName: 'Ashen Citadel Raid' }
      },
      {
        id: 'deliver_anchor_kaelen',
        journalEntry: 'Ignis-Forged Sovereign Malakor has fallen and Anchor #3 is steady! I must report our victory to Marshal Kaelen in Ashen Ruins.',
        objectiveLabel: 'Report to Vanguard Marshal Kaelen in Ashen Ruins',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_kaelen',
          buttonLabel: '[Story] Deliver the Stabilized Third Anchor Report',
          npcReply: 'You did it, Steward—Anchor #3 sings clear across the entire borderlands! Vesper’s trail heads straight east through the Citadel gate into the Sunscorched Desert. Ride east and find Nomad Sage Zahra at the Oasis!'
        }
      },
      {
        id: 'handoff_zahra_desert',
        journalEntry: 'Marshal Kaelen confirmed Vesper fled east toward Anchor #4. I must travel through Ashen Citadel’s eastern gate into Sunscorched Dunes and meet Nomad Sage Zahra.',
        objectiveLabel: 'Speak with Nomad Sage Zahra in Sunscorched Dunes',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[Story] Warn Nomad Sage Zahra of Vesper’s Flight',
          npcReply: 'The desert winds carried word of your victory at Ashen Citadel, Steward. Rest beneath the oasis palms—the Sunscorched Dunes hold Anchor #4, and your journey toward 3rd Job Awakening begins here!'
        }
      }
    ],
    rewards: {
      questPoints: 5,
      gold: 5200,
      xp: 56000,
      items: [
        { templateId: 'ashen_citadel_raid_core', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 6 },
        { templateId: 'safe_charm', quantity: 2 }
      ],
      summaryLines: ['5 Quest Points & 56,000 Hero XP', '1× Heart of the Ignis Sovereign, 6× Starlight Stone & 2× Warding Charm', '5,200 Gold & Era 4 Sunscorched Desert Handoff']
    },
    completionSummary: 'You conquered the Ashen Citadel Raid, stabilized Anchor #3, and completed Act 3 of the Starloom Saga—onward to Era 4 Sunscorched Desert!',
    nextQuestId: 'quest_sands_of_compass'
  },

  // ============================================================================
  // 15 ERA 3 REGIONAL, MICRO-LAIR, SKILLING & RAID SIDE QUESTS (23+ TOTAL ERA 3!)
  // ============================================================================
  quest_e3_ruins_aqueduct_sweep: {
    id: 'quest_e3_ruins_aqueduct_sweep',
    order: 4.11,
    name: 'Hounds of the Shattered Aqueduct',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Ashen Ruins • Era 3',
    questPoints: 2,
    startNpcId: 'npc_kaelen',
    startNpcName: 'Vanguard Marshal Kaelen',
    startZoneId: 'ruins',
    startLocationHint: 'Ashen Ruins',
    startHint: 'Speak with Vanguard Marshal Kaelen in Ashen Ruins (Lv. 41+).',
    shortSummary: 'Cull the Cinderjaw Ash-Hounds and Orc Marauders harassing Ashwatch supply runners crossing Ashen Ruins.',
    requirements: { minLevel: 41 },
    acceptDialogue: {
      greeting: 'Supply carts from Sunken Catacombs keep getting jumped by Cinderjaw Ash-Hounds along the aqueduct! Put down 6 Cinderjaw Ash-Hounds and 5 Orc Marauders in Ashen Ruins and report back.',
      acceptLabel: 'Accept: Hounds of the Shattered Aqueduct',
      acceptedReply: 'Clear 6 Cinderjaw Ash-Hounds and 5 Orc Marauders in Ashen Ruins, then return to Marshal Kaelen.'
    },
    stages: [
      {
        id: 'cull_cinder_hounds',
        journalEntry: 'Marshal Kaelen needs the supply road cleared of 6 Cinderjaw Ash-Hounds.',
        objectiveLabel: 'Defeat 6 Cinderjaw Ash-Hounds in Ashen Ruins',
        objective: { kind: 'kill_monster', monsterTemplateId: 'cinder_hound', count: 6, targetName: 'Cinderjaw Ash-Hounds' }
      },
      {
        id: 'cull_orc_marauders',
        journalEntry: 'Now I should drive off 5 Orc Marauders ambushing the aqueduct arches.',
        objectiveLabel: 'Defeat 5 Orc Marauders in Ashen Ruins',
        objective: { kind: 'kill_monster', monsterTemplateId: 'orc_marauder', count: 5, targetName: 'Orc Marauders' }
      },
      {
        id: 'return_kaelen_sweep',
        journalEntry: 'The aqueduct lane is safe again. I should report back to Marshal Kaelen.',
        objectiveLabel: 'Report to Vanguard Marshal Kaelen',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_kaelen',
          buttonLabel: 'Report the Aqueduct Supply Road Clear',
          npcReply: 'Clean work! Our caravans can roll straight from Frontier Bastion to Ashwatch now—take these Vanguard greaves.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1650,
      xp: 16500,
      items: [{ templateId: 'vanguard_sentinel_greaves', quantity: 1 }],
      summaryLines: ['2 Quest Points & 16,500 Hero XP', 'Ashwatch Sentinel Greaves & 1,650 Gold']
    },
    completionSummary: 'You cleared the Ashwatch supply road through Ashen Ruins.'
  },

  quest_e3_ashwatch_rampart_drill: {
    id: 'quest_e3_ashwatch_rampart_drill',
    order: 4.12,
    name: 'Ashwatch Parapet Sprint',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Ashwatch Vanguard Camp • Era 3',
    questPoints: 1,
    startNpcId: 'npc_vanguard_scout_torva',
    startNpcName: 'Scout Torva',
    startZoneId: 'vanguard_camp',
    startLocationHint: 'Ashwatch Vanguard Camp',
    startHint: 'Speak with Scout Torva in Ashwatch Vanguard Camp (Lv. 42+).',
    shortSummary: 'Run a complete lap of the 3-post Ashwatch Rampart Wayfaring Circuit to prove your agility under fire.',
    requirements: { minLevel: 42 },
    acceptDialogue: {
      greeting: 'If you can’t vault a siege barricade at full tilt, Malakor’s mortar shells will eat you alive! Run one full lap of our 3-post Ashwatch Rampart Circuit right here in camp and report back to me.',
      acceptLabel: 'Accept: Ashwatch Parapet Sprint',
      acceptedReply: 'Complete 1 full lap of the Ashwatch Rampart Wayfaring Circuit, then return to Scout Torva!'
    },
    stages: [
      {
        id: 'run_ashwatch_lap',
        journalEntry: 'Scout Torva challenged me to finish 1 lap of the 3-post Ashwatch Rampart Circuit.',
        objectiveLabel: 'Complete 1 Ashwatch Rampart Wayfaring Lap',
        objective: { kind: 'wayfaring_lap', zoneId: 'vanguard_camp', count: 1, targetName: 'Ashwatch Rampart Circuit' }
      },
      {
        id: 'return_torva_drill',
        journalEntry: 'I finished the Ashwatch Rampart lap! I should report back to Scout Torva.',
        objectiveLabel: 'Report to Scout Torva in Ashwatch Vanguard Camp',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_scout_torva',
          buttonLabel: 'Report Rampart Circuit Complete',
          npcReply: 'Fastest parapet time all week! Take these Wayfarer Marks and a Foundry Overclock Serum.'
        }
      }
    ],
    rewards: {
      questPoints: 1,
      gold: 1400,
      xp: 14500,
      items: [
        { templateId: 'wayfarer_mark', quantity: 4 },
        { templateId: 'foundry_haste_serum', quantity: 2 }
      ],
      summaryLines: ['1 Quest Point & 14,500 Hero XP', '4× Wayfarer Mark & 2× Foundry Overclock Serum', '1,400 Gold']
    },
    completionSummary: 'You conquered the Ashwatch Rampart Wayfaring Circuit.'
  },

  quest_e3_cinder_vault_delve: {
    id: 'quest_e3_cinder_vault_delve',
    order: 4.13,
    name: 'Secrets of the Sunken Cinder Vault',
    category: 'combat',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Ashen Ruins • Hidden Lair',
    questPoints: 2,
    startNpcId: 'npc_vanguard_scout_torva',
    startNpcName: 'Scout Torva',
    startZoneId: 'vanguard_camp',
    startLocationHint: 'Ashwatch Vanguard Camp',
    startHint: 'Speak with Scout Torva in Ashwatch Vanguard Camp (Lv. 44+).',
    shortSummary: 'Uncover the hidden Sunken Cinder Vault beneath Ashen Ruins and defeat the Choir Cinder-Pyromancers stashing munitions inside.',
    requirements: { minLevel: 44 },
    acceptDialogue: {
      greeting: 'My outriders spotted Choir pyromancers slipping through a collapsed drain on the southwest side of Ashen Ruins—a hidden Sunken Cinder Vault! Find that entrance, clear 6 Choir Cinder-Pyromancers, and report back.',
      acceptLabel: 'Accept: Secrets of the Sunken Cinder Vault',
      acceptedReply: 'Uncover Sunken Cinder Vault in SW Ashen Ruins, defeat 6 Choir Cinder-Pyromancers, and return to Scout Torva!'
    },
    stages: [
      {
        id: 'enter_cinder_vault',
        journalEntry: 'Scout Torva spotted a hidden lair entrance in southwest Ashen Ruins called Sunken Cinder Vault.',
        objectiveLabel: 'Uncover the Sunken Cinder Vault hidden lair',
        objective: { kind: 'visit_zone', zoneId: 'lair_cinder_vault', zoneName: 'Sunken Cinder Vault' }
      },
      {
        id: 'clear_vault_pyromancers',
        journalEntry: 'Inside Sunken Cinder Vault, Choir Cinder-Pyromancers are fueling caches. I must defeat 6.',
        objectiveLabel: 'Defeat 6 Choir Cinder-Pyromancers',
        objective: { kind: 'kill_monster', monsterTemplateId: 'cinder_pyromancer', count: 6, targetName: 'Choir Cinder-Pyromancers' }
      },
      {
        id: 'return_torva_vault',
        journalEntry: 'The Cinder Vault pyromancers are cleared! I should report back to Scout Torva.',
        objectiveLabel: 'Report back to Scout Torva',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_scout_torva',
          buttonLabel: 'Report Sunken Cinder Vault Cleared',
          npcReply: 'One less Choir ambush nest behind our lines! Take this Cinderstep Stalker Hood for your trouble.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1850,
      xp: 19500,
      items: [{ templateId: 'cinderstep_hood', quantity: 1 }],
      summaryLines: ['2 Quest Points & 19,500 Hero XP', 'Cinderstep Stalker Hood & 1,850 Gold']
    },
    completionSummary: 'You uncovered and cleared the hidden Sunken Cinder Vault beneath Ashen Ruins.'
  },

  quest_e3_mirella_raid_rations: {
    id: 'quest_e3_mirella_raid_rations',
    order: 4.14,
    name: 'Hot Kettles for the Vanguard',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Ashwatch Canteen • Era 3 Skilling',
    questPoints: 2,
    startNpcId: 'npc_vanguard_chef',
    startNpcName: 'Ash-Chef Mirella',
    startZoneId: 'vanguard_mess_hall',
    startLocationHint: 'Ashwatch Canteen & Provisions',
    startHint: 'Speak with Ash-Chef Mirella inside Ashwatch Canteen (Lv. 44+).',
    shortSummary: 'Forage fresh Emberroot in the borderlands and help Ash-Chef Mirella stock Ashwatch Canteen with warm raid rations.',
    requirements: { minLevel: 44 },
    acceptDialogue: {
      greeting: 'Eight hungry raiders burn through three kettles of stew in ten minutes flat! Forage 5 fresh Emberroot clusters out in the borderlands and cook 3 dishes at any hearth or my Tier 3 Canteen Kitchen, then check back in.',
      acceptLabel: 'Accept: Hot Kettles for the Vanguard',
      acceptedReply: 'Forage 5 Emberroot, cook 3 dishes, and report back to Ash-Chef Mirella!'
    },
    stages: [
      {
        id: 'forage_emberroot_mirella',
        journalEntry: 'Ash-Chef Mirella needs 5 fresh Emberroot clusters for her Ashwatch War-Stew.',
        objectiveLabel: 'Forage 5 Emberroot patches',
        objective: { kind: 'gather_herb', count: 5, targetName: 'Emberroot or Herbs' }
      },
      {
        id: 'cook_rations_mirella',
        journalEntry: 'Now I should cook 3 dishes at Ashwatch Canteen or any Hearth.',
        objectiveLabel: 'Cook 3 dishes at a Kitchen or Hearth',
        objective: { kind: 'cook_recipe', count: 3, targetName: 'Cooked Rations' }
      },
      {
        id: 'return_mirella_rations',
        journalEntry: 'The herbs and hot rations are ready—time to return to Ash-Chef Mirella.',
        objectiveLabel: 'Report to Ash-Chef Mirella in Ashwatch Canteen',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_chef',
          buttonLabel: 'Deliver the Vanguard Rations Report',
          npcReply: 'Smells like victory already! Take a stack of my Sovereign Raid Feast platters for your guild!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1750,
      xp: 18500,
      items: [
        { templateId: 'ashwatch_war_stew', quantity: 3 },
        { templateId: 'sovereign_raid_feast', quantity: 2 }
      ],
      summaryLines: ['2 Quest Points & 18,500 Hero XP', '3× Ashwatch War-Stew & 2× Sovereign Raid Feast', '1,750 Gold']
    },
    completionSummary: 'You helped Ash-Chef Mirella stock Ashwatch Canteen for the Citadel campaign.'
  },

  quest_e3_cinder_spring_survey: {
    id: 'quest_e3_cinder_spring_survey',
    order: 4.15,
    name: 'Mineral Springs & Ash Stalkers',
    category: 'combat',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Cinder Flats • Era 3',
    questPoints: 2,
    startNpcId: 'npc_engineer_dain',
    startNpcName: 'Crucible Engineer Dain',
    startZoneId: 'cinder_flats',
    startLocationHint: 'Cinder Flats — Survey Camp',
    startHint: 'Speak with Crucible Engineer Dain in Cinder Flats (Lv. 45+).',
    shortSummary: 'Drive back the Ash-Veil Stalkers and Molten Slag Golems crowding the Cinder Flats mineral hot springs.',
    requirements: { minLevel: 45 },
    acceptDialogue: {
      greeting: 'My thermal gauges beside the hot springs keep getting smashed by Ash-Veil Stalkers and lumbering Molten Slag Golems! Clear 6 Ash-Veil Stalkers and 5 Molten Slag Golems here in Cinder Flats so I can finish my survey.',
      acceptLabel: 'Accept: Mineral Springs & Ash Stalkers',
      acceptedReply: 'Defeat 6 Ash-Veil Stalkers and 5 Molten Slag Golems in Cinder Flats, then return to Crucible Engineer Dain!'
    },
    stages: [
      {
        id: 'clear_ash_stalkers',
        journalEntry: 'Crucible Engineer Dain needs 6 Ash-Veil Stalkers cleared from Cinder Flats.',
        objectiveLabel: 'Defeat 6 Ash-Veil Stalkers in Cinder Flats',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ash_stalker', count: 6, targetName: 'Ash-Veil Stalkers' }
      },
      {
        id: 'clear_slag_golems',
        journalEntry: 'Now I must smash 5 Molten Slag Golems blocking the hot-spring gauges.',
        objectiveLabel: 'Defeat 5 Molten Slag Golems in Cinder Flats',
        objective: { kind: 'kill_monster', monsterTemplateId: 'slag_golem', count: 5, targetName: 'Molten Slag Golems' }
      },
      {
        id: 'return_dain_survey',
        journalEntry: 'Both the stalkers and golems are down. I should report back to Crucible Engineer Dain.',
        objectiveLabel: 'Report to Crucible Engineer Dain',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_engineer_dain',
          buttonLabel: 'Report the Cinder Flats Springs Clear',
          npcReply: 'My gauges are holding steady again—and look what I fished out of the coolant sump: a pristine Cinderstep Jerkin!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1950,
      xp: 20500,
      items: [{ templateId: 'cinderstep_jerkin', quantity: 1 }],
      summaryLines: ['2 Quest Points & 20,500 Hero XP', 'Cinderstep Stalker Jerkin & 1,950 Gold']
    },
    completionSummary: 'You secured the Cinder Flats mineral hot springs for Crucible Engineer Dain.'
  },

  quest_e3_healer_tessa_ember_balm: {
    id: 'quest_e3_healer_tessa_ember_balm',
    order: 4.16,
    name: 'Salves Against the Cinder-Burn',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Ashwatch Vanguard Camp • Era 3 Herblore',
    questPoints: 2,
    startNpcId: 'npc_vanguard_healer',
    startNpcName: 'Vanguard Healer Tessa',
    startZoneId: 'vanguard_camp',
    startLocationHint: 'Ashwatch Vanguard Camp Plaza',
    startHint: 'Speak with Vanguard Healer Tessa in Ashwatch Vanguard Camp (Lv. 46+).',
    shortSummary: 'Brew 3 Herblore flasks at the Ashwatch Field Cauldron and supply Vanguard Healer Tessa’s triage tent.',
    requirements: { minLevel: 46 },
    acceptDialogue: {
      greeting: 'Our triage crates are nearly dry after yesterday’s viaduct skirmish! Brew 3 Herblore potions or ward flasks at our Ashwatch Field Cauldron and return to me—I’ll share my thermal ward formula in thanks.',
      acceptLabel: 'Accept: Salves Against the Cinder-Burn',
      acceptedReply: 'Brew 3 Herblore potions or flasks at any Cauldron, then return to Vanguard Healer Tessa!'
    },
    stages: [
      {
        id: 'brew_tessa_flasks',
        journalEntry: 'Vanguard Healer Tessa needs me to brew 3 Herblore potions or flasks.',
        objectiveLabel: 'Brew 3 Herblore potions or flasks',
        objective: { kind: 'brew_elixir', count: 3, targetName: 'Herblore Brews' }
      },
      {
        id: 'return_tessa_balm',
        journalEntry: 'I finished brewing the flasks—time to report back to Vanguard Healer Tessa.',
        objectiveLabel: 'Report to Vanguard Healer Tessa',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_healer',
          buttonLabel: 'Deliver the Triage Brews Report',
          npcReply: 'Bless you, hero! Take these Thermal Ward Flasks and a Cinderforge Imbue Rune for the battles ahead.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 1850,
      xp: 19500,
      items: [
        { templateId: 'ashwatch_ward_flask', quantity: 3 },
        { templateId: 'cinderforge_imbue_rune', quantity: 1 }
      ],
      summaryLines: ['2 Quest Points & 19,500 Hero XP', '3× Thermal Ward Flask & 1× Cinderforge Imbue Rune', '1,850 Gold']
    },
    completionSummary: 'You restocked Vanguard Healer Tessa’s Ashwatch triage station.'
  },

  quest_e3_brek_crucible_steel: {
    id: 'quest_e3_brek_crucible_steel',
    order: 4.17,
    name: 'Mithril for the Crucible',
    category: 'combat',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Vanguard Crucible Foundry • Era 3 Smithing',
    questPoints: 2,
    startNpcId: 'npc_vanguard_smith',
    startNpcName: 'Forgemaster Brek',
    startZoneId: 'vanguard_foundry',
    startLocationHint: 'Vanguard Crucible Foundry',
    startHint: 'Speak with Forgemaster Brek inside Vanguard Crucible Foundry (Lv. 47+).',
    shortSummary: 'Mine 6 ore veins across the Ashen Borderlands and smelt or forge 3 items at Brek’s Tier 3 Crucible Foundry.',
    requirements: { minLevel: 47 },
    acceptDialogue: {
      greeting: 'Every spearhead we hammer out of volcanic mithril saves a Vanguard soldier’s life! Mine 6 ore seams across Cinder Flats or Foundry Viaduct, smelt or forge 3 items right here at my Crucible Foundry, and show me your handiwork.',
      acceptLabel: 'Accept: Mithril for the Crucible',
      acceptedReply: 'Mine 6 ore seams, smelt or forge 3 items at the Foundry, then report back to Forgemaster Brek!'
    },
    stages: [
      {
        id: 'mine_borderlands_ore',
        journalEntry: 'Forgemaster Brek asked me to mine 6 ore veins across the Ashen Borderlands.',
        objectiveLabel: 'Mine 6 ore veins',
        objective: { kind: 'mine_ore', count: 6, targetName: 'Ore Veins' }
      },
      {
        id: 'forge_crucible_bars',
        journalEntry: 'Now I should smelt or forge 3 bars or gear pieces at Brek’s Crucible Foundry.',
        objectiveLabel: 'Smelt or forge 3 Smithing items',
        objective: { kind: 'smith_recipe', count: 3, targetName: 'Smithed Items' }
      },
      {
        id: 'return_brek_steel',
        journalEntry: 'The volcanic ore is forged—time to show Forgemaster Brek.',
        objectiveLabel: 'Report to Forgemaster Brek',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_smith',
          buttonLabel: 'Show Brek Your Forged Stock',
          npcReply: 'Fine grain and zero slag bubbles! Take these Foundry Artificer Tongs-Gloves—you’ve earned a spot at my anvil anytime.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2100,
      xp: 22000,
      items: [
        { templateId: 'foundry_artificer_gloves', quantity: 1 },
        { templateId: 'mithril_bar', quantity: 4 }
      ],
      summaryLines: ['2 Quest Points & 22,000 Hero XP', 'Foundry Artificer Tongs-Gloves & 4× Mithril Bar', '2,100 Gold']
    },
    completionSummary: 'You proved your smithing mettle at Forgemaster Brek’s Vanguard Crucible Foundry.'
  },

  quest_e3_selina_foundry_codex: {
    id: 'quest_e3_selina_foundry_codex',
    order: 4.18,
    name: 'Hymns of the Smelter Choir',
    category: 'combat',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Ashwatch Command Hall • Era 3 Lore',
    questPoints: 2,
    startNpcId: 'npc_vanguard_archivist',
    startNpcName: 'Archivist Selina',
    startZoneId: 'vanguard_command_hall',
    startLocationHint: 'Ashwatch Command Hall & Vault',
    startHint: 'Speak with Archivist Selina inside Ashwatch Command Hall (Lv. 48+).',
    shortSummary: 'Intercept the Choir Smelter Priests chanting along Foundry Viaduct and recover their ritual codex for Archivist Selina.',
    requirements: { minLevel: 48 },
    acceptDialogue: {
      greeting: 'The Choir Smelter Priests along Foundry Viaduct carry brass hymn-plates explaining how they twist Starloom ley-lines into fire. Defeat 6 Choir Smelter Priests on Foundry Viaduct and bring your findings back to me.',
      acceptLabel: 'Accept: Hymns of the Smelter Choir',
      acceptedReply: 'Defeat 6 Choir Smelter Priests on Foundry Viaduct, then report back to Archivist Selina!'
    },
    stages: [
      {
        id: 'slay_smelter_cultists',
        journalEntry: 'Archivist Selina needs me to defeat 6 Choir Smelter Priests on Foundry Viaduct.',
        objectiveLabel: 'Defeat 6 Choir Smelter Priests on Foundry Viaduct',
        objective: { kind: 'kill_monster', monsterTemplateId: 'smelter_cultist', count: 6, targetName: 'Choir Smelter Priests' }
      },
      {
        id: 'return_selina_codex',
        journalEntry: 'I recovered the Choir’s brass hymn-plates! I should bring them to Archivist Selina.',
        objectiveLabel: 'Return to Archivist Selina in Ashwatch Command Hall',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_archivist',
          buttonLabel: 'Deliver the Smelter Choir Hymn-Plates',
          npcReply: 'Extraordinary—their counter-harmony reveals the exact weaknesses of the Citadel’s guardians! Take this Emberweaver Signet from our vault.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2250,
      xp: 23500,
      items: [{ templateId: 'choir_emberweaver_ring', quantity: 1 }],
      summaryLines: ['2 Quest Points & 23,500 Hero XP', 'Choir Emberweaver Signet & 2,250 Gold']
    },
    completionSummary: 'You recovered the Choir Smelter hymn-plates for Archivist Selina.'
  },

  quest_e3_slag_kiln_breach: {
    id: 'quest_e3_slag_kiln_breach',
    order: 4.19,
    name: 'Into the Subterranean Slag Kiln',
    category: 'combat',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Foundry Viaduct • Hidden Lair',
    questPoints: 2,
    startNpcId: 'npc_engineer_dain',
    startNpcName: 'Crucible Engineer Dain',
    startZoneId: 'cinder_flats',
    startLocationHint: 'Cinder Flats — Survey Camp',
    startHint: 'Speak with Crucible Engineer Dain in Cinder Flats (Lv. 50+).',
    shortSummary: 'Uncover the hidden Subterranean Slag Kiln beneath Foundry Viaduct and wreck the Foundry Automatons and Smelter Priests operating its furnace.',
    requirements: { minLevel: 50 },
    acceptDialogue: {
      greeting: 'My coolant readings show an illegal furnace blazing right beneath the southeastern piers of Foundry Viaduct—the Subterranean Slag Kiln! Find that breach, defeat 5 Foundry Automatons and 5 Choir Smelter Priests, and shut it down!',
      acceptLabel: 'Accept: Into the Subterranean Slag Kiln',
      acceptedReply: 'Uncover Subterranean Slag Kiln off Foundry Viaduct, defeat 5 Foundry Automatons & 5 Smelter Priests, then report to Dain!'
    },
    stages: [
      {
        id: 'enter_slag_kiln',
        journalEntry: 'Crucible Engineer Dain pinpointed a hidden furnace lair in southeast Foundry Viaduct: Subterranean Slag Kiln.',
        objectiveLabel: 'Uncover the Subterranean Slag Kiln hidden lair',
        objective: { kind: 'visit_zone', zoneId: 'lair_slag_kiln', zoneName: 'Subterranean Slag Kiln' }
      },
      {
        id: 'clear_kiln_automatons',
        journalEntry: 'Inside the Slag Kiln, I must dismantle 5 Foundry Crucible Automatons.',
        objectiveLabel: 'Defeat 5 Foundry Crucible Automatons',
        objective: { kind: 'kill_monster', monsterTemplateId: 'foundry_automaton', count: 5, targetName: 'Foundry Crucible Automatons' }
      },
      {
        id: 'clear_kiln_priests',
        journalEntry: 'Now I must clear 5 Choir Smelter Priests stoking the kiln.',
        objectiveLabel: 'Defeat 5 Choir Smelter Priests',
        objective: { kind: 'kill_monster', monsterTemplateId: 'smelter_cultist', count: 5, targetName: 'Choir Smelter Priests' }
      },
      {
        id: 'return_dain_kiln',
        journalEntry: 'The Subterranean Slag Kiln is cold! I should report back to Crucible Engineer Dain.',
        objectiveLabel: 'Report to Crucible Engineer Dain',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_engineer_dain',
          buttonLabel: 'Report the Slag Kiln Shut Down',
          npcReply: 'Pressure just dropped forty percent across the whole gorge! Take this Slag-Iron Juggernaut Greathelm I salvaged.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2550,
      xp: 26500,
      items: [{ templateId: 'slag_juggernaut_helm', quantity: 1 }],
      summaryLines: ['2 Quest Points & 26,500 Hero XP', 'Slag-Iron Juggernaut Greathelm & 2,550 Gold']
    },
    completionSummary: 'You uncovered and shut down the Subterranean Slag Kiln beneath Foundry Viaduct.'
  },

  quest_e3_viaduct_wyrm_hunt: {
    id: 'quest_e3_viaduct_wyrm_hunt',
    order: 4.2,
    name: 'Wings Over the Basalt Gorge',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Foundry Viaduct • Era 3',
    questPoints: 2,
    startNpcId: 'npc_warden_varek',
    startNpcName: 'Trench Warden Varek',
    startZoneId: 'slag_trenches',
    startLocationHint: 'Slag Siege Trenches',
    startHint: 'Speak with Trench Warden Varek in Slag Siege Trenches (Lv. 51+).',
    shortSummary: 'Thin out the Basalt Magma Wyrmlings nesting along the cliffs of Foundry Viaduct and Slag Siege Trenches.',
    requirements: { minLevel: 51 },
    acceptDialogue: {
      greeting: 'Basalt Magma Wyrmlings keep swooping out of the gorge to roast our courier wagons! Bring down 6 Basalt Magma Wyrmlings along Foundry Viaduct or Slag Siege Trenches and report back.',
      acceptLabel: 'Accept: Wings Over the Basalt Gorge',
      acceptedReply: 'Defeat 6 Basalt Magma Wyrmlings, then report back to Trench Warden Varek!'
    },
    stages: [
      {
        id: 'hunt_basalt_wyrmlings',
        journalEntry: 'Trench Warden Varek asked me to hunt 6 Basalt Magma Wyrmlings.',
        objectiveLabel: 'Defeat 6 Basalt Magma Wyrmlings',
        objective: { kind: 'kill_monster', monsterTemplateId: 'basalt_wyrmling', count: 6, targetName: 'Basalt Magma Wyrmlings' }
      },
      {
        id: 'return_varek_wyrms',
        journalEntry: 'Six Basalt Magma Wyrmlings are down. I should report back to Trench Warden Varek.',
        objectiveLabel: 'Report to Trench Warden Varek',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_varek',
          buttonLabel: 'Report the Basalt Gorge Skies Clear',
          npcReply: 'Our signal couriers can breathe again! Take these Cinderstep Prowler Boots and Starlight Stones.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2450,
      xp: 25500,
      items: [
        { templateId: 'cinderstep_boots', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['2 Quest Points & 25,500 Hero XP', 'Cinderstep Prowler Boots & 3× Starlight Stone', '2,450 Gold']
    },
    completionSummary: 'You cleared the Basalt Magma Wyrmlings menacing the viaduct couriers.'
  },

  quest_e3_trench_artillery_check: {
    id: 'quest_e3_trench_artillery_check',
    order: 4.21,
    name: 'Breaking the Trench Colossi',
    category: 'combat',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Slag Siege Trenches • Era 3',
    questPoints: 2,
    startNpcId: 'npc_warden_varek',
    startNpcName: 'Trench Warden Varek',
    startZoneId: 'slag_trenches',
    startLocationHint: 'Slag Siege Trenches',
    startHint: 'Speak with Trench Warden Varek in Slag Siege Trenches (Lv. 53+).',
    shortSummary: 'Shatter the Slag-Trench Colossi anchoring the Choir’s heavy shield-wall in Slag Siege Trenches.',
    requirements: { minLevel: 53 },
    acceptDialogue: {
      greeting: 'Every time we try to push south toward Ashen Citadel, towering Slag-Trench Colossi slam their iron shields together and stall the line! Topple 6 Slag-Trench Colossi in Slag Siege Trenches so our vanguard can punch through.',
      acceptLabel: 'Accept: Breaking the Trench Colossi',
      acceptedReply: 'Defeat 6 Slag-Trench Colossi in Slag Siege Trenches, then return to Trench Warden Varek!'
    },
    stages: [
      {
        id: 'topple_trench_colossi',
        journalEntry: 'Trench Warden Varek needs 6 Slag-Trench Colossi broken in Slag Siege Trenches.',
        objectiveLabel: 'Defeat 6 Slag-Trench Colossi in Slag Siege Trenches',
        objective: { kind: 'kill_monster', monsterTemplateId: 'trench_colossus', count: 6, targetName: 'Slag-Trench Colossi' }
      },
      {
        id: 'return_varek_colossi',
        journalEntry: 'The Choir shield-wall is broken! Time to report back to Trench Warden Varek.',
        objectiveLabel: 'Report to Trench Warden Varek',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_warden_varek',
          buttonLabel: 'Report the Trench Colossi Toppled',
          npcReply: 'You cracked their strongest wall wide open! Take this Slag-Iron Juggernaut Cuirass with the Vanguard’s gratitude.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 2800,
      xp: 29500,
      items: [{ templateId: 'slag_juggernaut_cuirass', quantity: 1 }],
      summaryLines: ['2 Quest Points & 29,500 Hero XP', 'Slag-Iron Juggernaut Cuirass & 2,800 Gold']
    },
    completionSummary: 'You shattered the Choir’s Slag-Trench Colossi shield-wall.'
  },

  quest_e3_ash_reliquary_seals: {
    id: 'quest_e3_ash_reliquary_seals',
    order: 4.22,
    name: 'Wraiths of the Sealed Ash Reliquary',
    category: 'combat',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Ashen Citadel • Hidden Lair',
    questPoints: 3,
    startNpcId: 'npc_vanguard_archivist',
    startNpcName: 'Archivist Selina',
    startZoneId: 'vanguard_command_hall',
    startLocationHint: 'Ashwatch Command Hall & Vault',
    startHint: 'Speak with Archivist Selina inside Ashwatch Command Hall (Lv. 55+).',
    shortSummary: 'Uncover the Sealed Ash Reliquary hidden inside northwest Ashen Citadel and lay 6 Ash-Reliquary Wraiths to rest.',
    requirements: { minLevel: 55 },
    acceptDialogue: {
      greeting: 'Beneath the northwestern wing of Ashen Citadel lies a Sealed Ash Reliquary where First-Foundry spirits were trapped when the Choir twisted Anchor #3. Uncover that hidden lair, calm 6 Ash-Reliquary Wraiths, and return to me.',
      acceptLabel: 'Accept: Wraiths of the Sealed Ash Reliquary',
      acceptedReply: 'Uncover Sealed Ash Reliquary in NW Ashen Citadel, defeat 6 Ash-Reliquary Wraiths, then return to Archivist Selina!'
    },
    stages: [
      {
        id: 'enter_ash_reliquary',
        journalEntry: 'Archivist Selina located a hidden lair in northwest Ashen Citadel: Sealed Ash Reliquary.',
        objectiveLabel: 'Uncover the Sealed Ash Reliquary hidden lair',
        objective: { kind: 'visit_zone', zoneId: 'lair_ash_reliquary', zoneName: 'Sealed Ash Reliquary' }
      },
      {
        id: 'clear_reliquary_wraiths',
        journalEntry: 'Inside the Sealed Ash Reliquary, I must lay 6 Ash-Reliquary Wraiths to rest.',
        objectiveLabel: 'Defeat 6 Ash-Reliquary Wraiths',
        objective: { kind: 'kill_monster', monsterTemplateId: 'ash_reliquary_wraith', count: 6, targetName: 'Ash-Reliquary Wraiths' }
      },
      {
        id: 'return_selina_reliquary',
        journalEntry: 'The reliquary spirits are free! I should report back to Archivist Selina.',
        objectiveLabel: 'Report to Archivist Selina in Ashwatch Command Hall',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_archivist',
          buttonLabel: 'Report the Ash Reliquary Cleansed',
          npcReply: 'May the First Foundry founders rest at last. Take this Choir Emberweaver Circlet and Obsidian Imbue Rune.'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 3150,
      xp: 33500,
      items: [
        { templateId: 'choir_emberweaver_crown', quantity: 1 },
        { templateId: 'obsidian_raid_imbue_rune', quantity: 1 }
      ],
      summaryLines: ['3 Quest Points & 33,500 Hero XP', 'Choir Emberweaver Circlet & Obsidian Sovereign Imbue Rune', '3,150 Gold']
    },
    completionSummary: 'You uncovered and cleansed the Sealed Ash Reliquary beneath Ashen Citadel.'
  },

  quest_e3_citadel_honor_guard: {
    id: 'quest_e3_citadel_honor_guard',
    order: 4.23,
    name: 'Keepers of the Obsidian Gate',
    category: 'combat',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Ashen Citadel • Era 3',
    questPoints: 2,
    startNpcId: 'npc_citadel_raid_herald',
    startNpcName: 'Siege Captain Rourke',
    startZoneId: 'ashen_citadel',
    startLocationHint: 'Ashen Citadel — Obsidian Raid Gate',
    startHint: 'Speak with Siege Captain Rourke in Ashen Citadel (Lv. 56+).',
    shortSummary: 'Break the Dread Knights and Iron Golems patrolling Ashen Citadel’s inner causeway.',
    requirements: { minLevel: 56 },
    acceptDialogue: {
      greeting: 'Reinforcements trying to reach our Raid Gate keep running headlong into Crypt Dreadblades and Ashen Golems! Clear 5 Crypt Dreadblades and 5 Ashen Golems right here in Ashen Citadel so our raid staging stays clear.',
      acceptLabel: 'Accept: Keepers of the Obsidian Gate',
      acceptedReply: 'Defeat 5 Crypt Dreadblades and 5 Ashen Golems in Ashen Citadel, then report to Siege Captain Rourke!'
    },
    stages: [
      {
        id: 'clear_dread_knights_citadel',
        journalEntry: 'Siege Captain Rourke needs 5 Crypt Dreadblades cleared from Ashen Citadel.',
        objectiveLabel: 'Defeat 5 Crypt Dreadblades in Ashen Citadel',
        objective: { kind: 'kill_monster', monsterTemplateId: 'dread_knight', count: 5, targetName: 'Crypt Dreadblades' }
      },
      {
        id: 'clear_iron_golems_citadel',
        journalEntry: 'Now I must defeat 5 Ashen Golems guarding the central dais.',
        objectiveLabel: 'Defeat 5 Ashen Golems in Ashen Citadel',
        objective: { kind: 'kill_monster', monsterTemplateId: 'iron_golem', count: 5, targetName: 'Ashen Golems' }
      },
      {
        id: 'return_rourke_guard',
        journalEntry: 'The Citadel causeway is secure! I should report back to Siege Captain Rourke.',
        objectiveLabel: 'Report to Siege Captain Rourke',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_citadel_raid_herald',
          buttonLabel: 'Report the Obsidian Gate Staging Clear',
          npcReply: 'Every guild squad marching south owes you one! Take this Citadel Siege-Lord Barbute.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3300,
      xp: 35000,
      items: [{ templateId: 'citadel_siegelord_helm', quantity: 1 }],
      summaryLines: ['2 Quest Points & 35,000 Hero XP', 'Citadel Siege-Lord Barbute & 3,300 Gold']
    },
    completionSummary: 'You secured the raid staging causeway inside Ashen Citadel.'
  },

  quest_e3_raid_herald_mustering: {
    id: 'quest_e3_raid_herald_mustering',
    order: 4.24,
    name: 'Muster of Eight: The Ashen Citadel Raid',
    category: 'combat',
    difficulty: 'master',
    length: 'long',
    regionLabel: 'Ashwatch Vanguard Camp • 8-Player Guild Raid',
    questPoints: 3,
    startNpcId: 'npc_raid_herald_valen',
    startNpcName: 'Raid Herald Valen',
    startZoneId: 'vanguard_camp',
    startLocationHint: 'Ashwatch Vanguard Camp — Raid Staging Plaza',
    startHint: 'Speak with Raid Herald Valen in Ashwatch Vanguard Camp (Lv. 55+).',
    shortSummary: 'Lead or join an 8-player Guild Raid (or brave solo/party challenge) through all 6 chambers of the Ashen Citadel Raid.',
    requirements: { minLevel: 55 },
    acceptDialogue: {
      greeting: 'For the first time in Lutik’s history, our war-horns can rally up to EIGHT guildmates and party allies into a single raid wing! Enter the Ashen Citadel Raid, topple Crucible Warden Kael-Vorn and Ignis Sovereign Malakor, and report back to me for a Raid Captain’s cache!',
      acceptLabel: 'Accept: Muster of Eight — Ashen Citadel Raid',
      acceptedReply: 'Clear the 8-Player Ashen Citadel Raid, then report back to Raid Herald Valen!'
    },
    stages: [
      {
        id: 'complete_citadel_raid_muster',
        journalEntry: 'Raid Herald Valen challenged me to clear the 8-Player Ashen Citadel Guild Raid.',
        objectiveLabel: 'Clear the Ashen Citadel Raid',
        objective: { kind: 'complete_pq', pqId: 'ashen_citadel_raid', count: 1, targetName: 'Ashen Citadel Raid' }
      },
      {
        id: 'return_valen_muster',
        journalEntry: 'The Ashen Citadel Raid is cleared! I should report back to Raid Herald Valen.',
        objectiveLabel: 'Report to Raid Herald Valen in Ashwatch Vanguard Camp',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_raid_herald_valen',
          buttonLabel: 'Claim the Raid Captain’s Cache',
          npcReply: 'Bards in Valenhold will sing of this raid for ten eras! Take this Emberforged Sovereign Signet and Warding Charms!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 4200,
      xp: 44000,
      items: [
        { templateId: 'emberforged_sovereign_signet', quantity: 1 },
        { templateId: 'safe_charm', quantity: 2 }
      ],
      summaryLines: ['3 Quest Points & 44,000 Hero XP', 'Emberforged Sovereign Signet & 2× Warding Charm', '4,200 Gold']
    },
    completionSummary: 'You led the charge through Lutik’s first 8-Player Guild Raid: Ashen Citadel Raid!'
  },

  quest_e3_sovereign_core_legacy: {
    id: 'quest_e3_sovereign_core_legacy',
    order: 4.25,
    name: 'Masterwork of the Ignis Sovereign',
    category: 'combat',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Vanguard Crucible Foundry • Raid Masterwork',
    questPoints: 3,
    startNpcId: 'npc_vanguard_smith',
    startNpcName: 'Forgemaster Brek',
    startZoneId: 'vanguard_foundry',
    startLocationHint: 'Vanguard Crucible Foundry',
    startHint: 'Speak with Forgemaster Brek inside Vanguard Crucible Foundry (Lv. 58+).',
    shortSummary: 'Bring down Ignis-Forged Sovereign Malakor inside the Ashen Citadel Raid and learn Brek’s Raid Masterwork forging rites.',
    requirements: { minLevel: 58 },
    acceptDialogue: {
      greeting: 'You’ve heard rumors of the Heart of the Ignis Sovereign—a blazing raid core hot enough to temper Sovereign Ashblades and Emberforged Warplate! Defeat Ignis-Forged Sovereign Malakor inside the Ashen Citadel Raid and return to my forge.',
      acceptLabel: 'Accept: Masterwork of the Ignis Sovereign',
      acceptedReply: 'Defeat Ignis-Forged Sovereign Malakor inside the Ashen Citadel Raid, then report back to Forgemaster Brek!'
    },
    stages: [
      {
        id: 'slay_ignis_sovereign',
        journalEntry: 'Forgemaster Brek wants proof that Ignis-Forged Sovereign Malakor has fallen in the Ashen Citadel Raid.',
        objectiveLabel: 'Defeat Ignis-Forged Sovereign Malakor in Ashen Citadel Raid',
        objective: { kind: 'kill_monster', monsterTemplateId: 'raid_ignis_sovereign', count: 1, targetName: 'Ignis-Forged Sovereign Malakor' }
      },
      {
        id: 'return_brek_legacy',
        journalEntry: 'Ignis-Forged Sovereign Malakor is defeated! I should return to Forgemaster Brek.',
        objectiveLabel: 'Report to Forgemaster Brek in Vanguard Crucible Foundry',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_vanguard_smith',
          buttonLabel: 'Report Malakor’s Fall to Forgemaster Brek',
          npcReply: 'Now THAT is a true masterwork core! Take this Emberforged Sovereign Mantle and Starlight Bullion—my Tier 3 Foundry is yours!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 4600,
      xp: 48000,
      items: [
        { templateId: 'emberforged_sovereign_mantle', quantity: 1 },
        { templateId: 'starlight_bar', quantity: 4 }
      ],
      summaryLines: ['3 Quest Points & 48,000 Hero XP', 'Emberforged Sovereign Mantle & 4× Starlight Bullion', '4,600 Gold']
    },
    completionSummary: 'You felled Ignis-Forged Sovereign Malakor and unlocked the Era 3 Raid Masterwork legacy!'
  },

  // ============================================================================
  // LV.70 3RD JOB AWAKENING TRIAL QUESTS (6 SUBCLASS ASCENSIONS)
  // ============================================================================
  quest_3rd_job_paladin: {
    id: 'quest_3rd_job_paladin',
    order: 5.71,
    name: 'Awakening of the Starloom Templar',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunscorched Dunes • Lv.70 3rd Job',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes as a Lv.70+ Paladin.',
    shortSummary:
      'Attune your Paladin oath with Sir Gareth, defeat the Starloom Templar Phantom inside the solo Mirror Trial, and return to Nomad Sage Zahra to awaken your Lv.70 3rd Job.',
    requirements: { minLevel: 70, subClass: 'paladin' },
    acceptDialogue: {
      greeting:
        'Your Paladin radiance resonates with the Starloom Monolith buried beneath these dunes! Consult Sir Gareth in Valenhold, enter the solo Mirror Sanctum to vanquish your Starloom Templar Phantom, then return to me for the Rite of Awakening.',
      acceptLabel: 'Accept: 3rd Job — Awakening of the Starloom Templar',
      acceptedReply:
        'Speak with Sir Gareth, defeat the Starloom Templar Phantom inside your Mirror Trial, and return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'attune_gareth_templar',
        journalEntry:
          'Nomad Sage Zahra bade me consult Sir Gareth in Valenhold’s Knight Fortress to attune my Starloom Mirror Crest.',
        objectiveLabel: 'Consult Sir Gareth in Valenhold Knight Fortress',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_knight',
          buttonLabel: '[3rd Job] Attune the Starloom Templar Crest',
          npcReply:
            'Your shield has weathered every storm since Starfall Isle. Take this Starloom resonance—open your Mirror Trial from the Abilities panel or Zahra and best your Templar Phantom!'
        }
      },
      {
        id: 'defeat_phantom_templar',
        journalEntry:
          'My Mirror Crest is attuned! I must enter the solo Mirror Sanctum Trial and defeat the Starloom Templar Phantom.',
        objectiveLabel: 'Defeat the Starloom Templar Phantom in the Mirror Trial',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'phantom_templar',
          count: 1,
          targetName: 'Starloom Templar Phantom'
        }
      },
      {
        id: 'rite_zahra_templar',
        journalEntry:
          'The Starloom Templar Phantom yielded! I must present my Awakening Seal to Nomad Sage Zahra in Sunscorched Dunes.',
        objectiveLabel: 'Complete the Rite of Awakening with Nomad Sage Zahra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[3rd Job] Ascend as Starloom Templar',
          npcReply:
            'Rise, Starloom Templar! Solar Hammerfall, your 8-player Sanctuary Dome, and the Unbreakable Bulwark keystone are yours!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6000,
      xp: 75000,
      items: [{ templateId: 'starlight_stone', quantity: 5 }],
      summaryLines: [
        '3rd Job Awakening: Starloom Templar (+5 Bonus Ability Points)',
        'Unlocks Solar Hammerfall, Sanctuary Dome (8P) & Unbreakable Bulwark',
        '3 Quest Points, 75,000 Hero XP & 6,000 Gold'
      ]
    },
    completionSummary: 'You ascended to Lv.70 3rd Job: Starloom Templar!'
  },

  quest_3rd_job_berserker: {
    id: 'quest_3rd_job_berserker',
    order: 5.72,
    name: 'Awakening of the Crimson Warlord',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunscorched Dunes • Lv.70 3rd Job',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes as a Lv.70+ Berserker.',
    shortSummary:
      'Attune your Berserker fury with Sir Gareth, defeat the Crimson Warlord Phantom inside the solo Mirror Trial, and return to Nomad Sage Zahra to awaken your Lv.70 3rd Job.',
    requirements: { minLevel: 70, subClass: 'berserker' },
    acceptDialogue: {
      greeting:
        'Your Berserker bloodlust shakes the Starloom Monolith itself! Speak with Sir Gareth in Valenhold, overcome your Crimson Warlord Phantom in the Mirror Sanctum, then return to me to seal your Awakening.',
      acceptLabel: 'Accept: 3rd Job — Awakening of the Crimson Warlord',
      acceptedReply:
        'Speak with Sir Gareth, defeat the Crimson Warlord Phantom inside your Mirror Trial, and return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'attune_gareth_warlord',
        journalEntry:
          'Nomad Sage Zahra bade me consult Sir Gareth in Valenhold’s Knight Fortress to focus my Berserker rage into a Mirror Crest.',
        objectiveLabel: 'Consult Sir Gareth in Valenhold Knight Fortress',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_knight',
          buttonLabel: '[3rd Job] Attune the Crimson Warlord Crest',
          npcReply:
            'Raw fury breaks iron; disciplined fury breaks sovereigns. Enter your Mirror Trial and prove you command the Crimson Warlord within!'
        }
      },
      {
        id: 'defeat_phantom_warlord',
        journalEntry:
          'My Mirror Crest burns bright! I must enter the solo Mirror Sanctum Trial and defeat the Crimson Warlord Phantom.',
        objectiveLabel: 'Defeat the Crimson Warlord Phantom in the Mirror Trial',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'phantom_warlord',
          count: 1,
          targetName: 'Crimson Warlord Phantom'
        }
      },
      {
        id: 'rite_zahra_warlord',
        journalEntry:
          'The Crimson Warlord Phantom fell! I must return to Nomad Sage Zahra in Sunscorched Dunes for the Rite of Awakening.',
        objectiveLabel: 'Complete the Rite of Awakening with Nomad Sage Zahra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[3rd Job] Ascend as Crimson Warlord',
          npcReply:
            'Rise, Crimson Warlord! Sunder Earth, Avatar of Fury, and Blood-Forged Momentum now answer your blade!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6000,
      xp: 75000,
      items: [{ templateId: 'starlight_stone', quantity: 5 }],
      summaryLines: [
        '3rd Job Awakening: Crimson Warlord (+5 Bonus Ability Points)',
        'Unlocks Sunder Earth, Avatar of Fury & Blood-Forged Momentum',
        '3 Quest Points, 75,000 Hero XP & 6,000 Gold'
      ]
    },
    completionSummary: 'You ascended to Lv.70 3rd Job: Crimson Warlord!'
  },

  quest_3rd_job_pyromancer: {
    id: 'quest_3rd_job_pyromancer',
    order: 5.73,
    name: 'Awakening of the Solar Archmage',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunscorched Dunes • Lv.70 3rd Job',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes as a Lv.70+ Pyromancer.',
    shortSummary:
      'Consult Archmage Selene in Valenhold, defeat the Solar Archmage Phantom inside the solo Mirror Trial, and return to Nomad Sage Zahra to awaken your Lv.70 3rd Job.',
    requirements: { minLevel: 70, subClass: 'pyromancer' },
    acceptDialogue: {
      greeting:
        'The desert sun bends toward your Pyromancer flame! Seek Archmage Selene in Valenhold, vanquish the Solar Archmage Phantom inside the Mirror Sanctum, and return to me to awaken the Sunspire’s fire.',
      acceptLabel: 'Accept: 3rd Job — Awakening of the Solar Archmage',
      acceptedReply:
        'Speak with Archmage Selene, defeat the Solar Archmage Phantom inside your Mirror Trial, and return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'attune_selene_fire',
        journalEntry:
          'Nomad Sage Zahra asked me to consult Archmage Selene inside Valenhold’s Arcane Tower to attune my Solar Mirror Crest.',
        objectiveLabel: 'Consult Archmage Selene in Valenhold Arcane Tower',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_wizard',
          buttonLabel: '[3rd Job] Attune the Solar Archmage Crest',
          npcReply:
            'Your embercraft now rivals the First Guilds! Step into the Mirror Sanctum and outshine your Solar Archmage Phantom!'
        }
      },
      {
        id: 'defeat_phantom_fire',
        journalEntry:
          'My Solar Crest is attuned! I must enter the solo Mirror Sanctum Trial and defeat the Solar Archmage Phantom.',
        objectiveLabel: 'Defeat the Solar Archmage Phantom in the Mirror Trial',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'phantom_archmage_fire',
          count: 1,
          targetName: 'Solar Archmage Phantom'
        }
      },
      {
        id: 'rite_zahra_fire',
        journalEntry:
          'The Solar Archmage Phantom collapsed into ash! I must return to Nomad Sage Zahra in Sunscorched Dunes.',
        objectiveLabel: 'Complete the Rite of Awakening with Nomad Sage Zahra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[3rd Job] Ascend as Solar Archmage',
          npcReply:
            'Rise, Solar Archmage! Supernova Pillar, Solar Singularity, and Thermal Cascade blaze at your command!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6000,
      xp: 75000,
      items: [{ templateId: 'starlight_stone', quantity: 5 }],
      summaryLines: [
        '3rd Job Awakening: Solar Archmage (+5 Bonus Ability Points)',
        'Unlocks Supernova Pillar, Solar Singularity & Thermal Cascade',
        '3 Quest Points, 75,000 Hero XP & 6,000 Gold'
      ]
    },
    completionSummary: 'You ascended to Lv.70 3rd Job: Solar Archmage!'
  },

  quest_3rd_job_cryomancer: {
    id: 'quest_3rd_job_cryomancer',
    order: 5.74,
    name: 'Awakening of the Glacial Archmage',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunscorched Dunes • Lv.70 3rd Job',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes as a Lv.70+ Cryomancer.',
    shortSummary:
      'Consult Archmage Selene in Valenhold, defeat the Glacial Archmage Phantom inside the solo Mirror Trial, and return to Nomad Sage Zahra to awaken your Lv.70 3rd Job.',
    requirements: { minLevel: 70, subClass: 'cryomancer' },
    acceptDialogue: {
      greeting:
        'Even under scorching dunes, your Cryomancer rime freezes the desert air! Consult Archmage Selene in Valenhold, conquer the Glacial Archmage Phantom in the Mirror Sanctum, then return to me.',
      acceptLabel: 'Accept: 3rd Job — Awakening of the Glacial Archmage',
      acceptedReply:
        'Speak with Archmage Selene, defeat the Glacial Archmage Phantom inside your Mirror Trial, and return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'attune_selene_ice',
        journalEntry:
          'Nomad Sage Zahra asked me to consult Archmage Selene in Valenhold’s Arcane Tower to attune my Glacial Mirror Crest.',
        objectiveLabel: 'Consult Archmage Selene in Valenhold Arcane Tower',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_wizard',
          buttonLabel: '[3rd Job] Attune the Glacial Archmage Crest',
          npcReply:
            'Stillness is the sharpest spell of all. Enter your Mirror Trial and shatter the Glacial Archmage Phantom!'
        }
      },
      {
        id: 'defeat_phantom_ice',
        journalEntry:
          'My Glacial Crest hums with starlight frost! I must defeat the Glacial Archmage Phantom inside the solo Mirror Trial.',
        objectiveLabel: 'Defeat the Glacial Archmage Phantom in the Mirror Trial',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'phantom_archmage_ice',
          count: 1,
          targetName: 'Glacial Archmage Phantom'
        }
      },
      {
        id: 'rite_zahra_ice',
        journalEntry:
          'The Glacial Archmage Phantom shattered! I must return to Nomad Sage Zahra in Sunscorched Dunes.',
        objectiveLabel: 'Complete the Rite of Awakening with Nomad Sage Zahra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[3rd Job] Ascend as Glacial Archmage',
          npcReply:
            'Rise, Glacial Archmage! Absolute Zero Lance, 8-player Rime Tempest, and Shatter Resonance are yours!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6000,
      xp: 75000,
      items: [{ templateId: 'starlight_stone', quantity: 5 }],
      summaryLines: [
        '3rd Job Awakening: Glacial Archmage (+5 Bonus Ability Points)',
        'Unlocks Absolute Zero Lance, Rime Tempest (8P) & Shatter Resonance',
        '3 Quest Points, 75,000 Hero XP & 6,000 Gold'
      ]
    },
    completionSummary: 'You ascended to Lv.70 3rd Job: Glacial Archmage!'
  },

  quest_3rd_job_sniper: {
    id: 'quest_3rd_job_sniper',
    order: 5.75,
    name: 'Awakening of the Starlight Marksman',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunscorched Dunes • Lv.70 3rd Job',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes as a Lv.70+ Marksman (Sniper).',
    shortSummary:
      'Consult Huntmaster Cael in Valenhold, defeat the Starlight Marksman Phantom inside the solo Mirror Trial, and return to Nomad Sage Zahra to awaken your Lv.70 3rd Job.',
    requirements: { minLevel: 70, subClass: 'sniper' },
    acceptDialogue: {
      greeting:
        'Your eye sees straight through desert mirages! Consult Huntmaster Cael in Valenhold, duel your Starlight Marksman Phantom in the Mirror Sanctum, and return to me to seal your 3rd Job Awakening.',
      acceptLabel: 'Accept: 3rd Job — Awakening of the Starlight Marksman',
      acceptedReply:
        'Speak with Huntmaster Cael, defeat the Starlight Marksman Phantom inside your Mirror Trial, and return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'attune_cael_marksman',
        journalEntry:
          'Nomad Sage Zahra asked me to consult Huntmaster Cael in Valenhold’s Bowman Lodge to attune my Starlight Mirror Crest.',
        objectiveLabel: 'Consult Huntmaster Cael in Valenhold Bowman Lodge',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_ranger',
          buttonLabel: '[3rd Job] Attune the Starlight Marksman Crest',
          npcReply:
            'Steady breath, steady draw. Step into the Mirror Sanctum and outshoot your Starlight Marksman Phantom!'
        }
      },
      {
        id: 'defeat_phantom_marksman',
        journalEntry:
          'My Mirror Crest is sighted! I must defeat the Starlight Marksman Phantom inside the solo Mirror Trial.',
        objectiveLabel: 'Defeat the Starlight Marksman Phantom in the Mirror Trial',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'phantom_marksman',
          count: 1,
          targetName: 'Starlight Marksman Phantom'
        }
      },
      {
        id: 'rite_zahra_marksman',
        journalEntry:
          'The Starlight Marksman Phantom yielded! I must return to Nomad Sage Zahra in Sunscorched Dunes.',
        objectiveLabel: 'Complete the Rite of Awakening with Nomad Sage Zahra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[3rd Job] Ascend as Starlight Marksman',
          npcReply:
            'Rise, Starlight Marksman! Piercing Starbolt, 8-player True-Sight Volley, and Ballistic Cadence are yours!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6000,
      xp: 75000,
      items: [{ templateId: 'starlight_stone', quantity: 5 }],
      summaryLines: [
        '3rd Job Awakening: Starlight Marksman (+5 Bonus Ability Points)',
        'Unlocks Piercing Starbolt, True-Sight Volley (8P) & Ballistic Cadence',
        '3 Quest Points, 75,000 Hero XP & 6,000 Gold'
      ]
    },
    completionSummary: 'You ascended to Lv.70 3rd Job: Starlight Marksman!'
  },

  quest_3rd_job_warden: {
    id: 'quest_3rd_job_warden',
    order: 5.76,
    name: 'Awakening of the Eclipse Pathfinder',
    category: 'story',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunscorched Dunes • Lv.70 3rd Job',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes as a Lv.70+ Shadow Warden.',
    shortSummary:
      'Consult Huntmaster Cael in Valenhold, defeat the Eclipse Pathfinder Phantom inside the solo Mirror Trial, and return to Nomad Sage Zahra to awaken your Lv.70 3rd Job.',
    requirements: { minLevel: 70, subClass: 'warden' },
    acceptDialogue: {
      greeting:
        'You walk the dunes like a whisper on the gale! Consult Huntmaster Cael in Valenhold, conquer your Eclipse Pathfinder Phantom in the Mirror Sanctum, and return to me to claim your 3rd Job Awakening.',
      acceptLabel: 'Accept: 3rd Job — Awakening of the Eclipse Pathfinder',
      acceptedReply:
        'Speak with Huntmaster Cael, defeat the Eclipse Pathfinder Phantom inside your Mirror Trial, and return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'attune_cael_pathfinder',
        journalEntry:
          'Nomad Sage Zahra asked me to consult Huntmaster Cael in Valenhold’s Bowman Lodge to attune my Eclipse Mirror Crest.',
        objectiveLabel: 'Consult Huntmaster Cael in Valenhold Bowman Lodge',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_instructor_ranger',
          buttonLabel: '[3rd Job] Attune the Eclipse Pathfinder Crest',
          npcReply:
            'No trail outruns you now. Enter your Mirror Sanctum and claim the mantle of Eclipse Pathfinder!'
        }
      },
      {
        id: 'defeat_phantom_pathfinder',
        journalEntry:
          'My Eclipse Crest pulses! I must defeat the Eclipse Pathfinder Phantom inside the solo Mirror Trial.',
        objectiveLabel: 'Defeat the Eclipse Pathfinder Phantom in the Mirror Trial',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'phantom_pathfinder',
          count: 1,
          targetName: 'Eclipse Pathfinder Phantom'
        }
      },
      {
        id: 'rite_zahra_pathfinder',
        journalEntry:
          'The Eclipse Pathfinder Phantom fell! I must return to Nomad Sage Zahra in Sunscorched Dunes.',
        objectiveLabel: 'Complete the Rite of Awakening with Nomad Sage Zahra',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[3rd Job] Ascend as Eclipse Pathfinder',
          npcReply:
            'Rise, Eclipse Pathfinder! Blightstorm Arrows, 8-player Gale Banner, and Shadow-Step Reflex are yours!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6000,
      xp: 75000,
      items: [{ templateId: 'starlight_stone', quantity: 5 }],
      summaryLines: [
        '3rd Job Awakening: Eclipse Pathfinder (+5 Bonus Ability Points)',
        'Unlocks Blightstorm Arrows, Gale Banner (8P) & Shadow-Step Reflex',
        '3 Quest Points, 75,000 Hero XP & 6,000 Gold'
      ]
    },
    completionSummary: 'You ascended to Lv.70 3rd Job: Eclipse Pathfinder!'
  },

  // ============================================================================
  // ACT 4: SUNSCORCHED DESERT MAIN STORYLINE (5 CHAPTERS, LV.61–80)
  // ============================================================================
  quest_e4_ch1_oasis_sanctuary: {
    id: 'quest_e4_ch1_oasis_sanctuary',
    order: 6.01,
    name: 'Sunscorched Ch. 1: Sanctuary of the Sunspire Palms',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Act 4 • Ch. 1',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Sunscorched Desert • Era 4',
    questPoints: 3,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes (Nomad Oasis)',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes at Lv.61+ after completing "Sands of the Compass".',
    shortSummary:
      'Follow the northern caravan road to Sunspire Oasis, meet Dune Scout Nadia, drive back Dune Hyenas threatening the wells, and report to Sun-Herald Tariq.',
    requirements: { minLevel: 61, completedQuests: ['quest_sands_of_compass'] },
    acceptDialogue: {
      greeting:
        'Now that the Sunfire Compass shines again, look north toward the palm groves! Sunspire Oasis is our caravan refuge against Vesper’s desert agents—travel north, meet Dune Scout Nadia, thin the Dune Hyenas harassing our water-bearers, and check in with Sun-Herald Tariq.',
      acceptLabel: 'Accept: Sunscorched Ch. 1 — Sanctuary of the Sunspire Palms',
      acceptedReply: 'Head straight north out of Sunscorched Dunes into Sunspire Oasis and find Dune Scout Nadia by the plaza!'
    },
    stages: [
      {
        id: 'meet_nadia_oasis',
        journalEntry: 'Nomad Sage Zahra sent me north to Sunspire Oasis to meet Dune Scout Nadia and assess the caravan defenses.',
        objectiveLabel: 'Speak with Dune Scout Nadia in Sunspire Oasis',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_scout_nadia',
          buttonLabel: '[Story] Deliver Sage Zahra’s Oasis Dispatch',
          npcReply:
            'Glad to have a seasoned Steward beneath our palms! Packs of Dune Hyenas have been snapping at our water carts south of the gate. Clear 6 Dune Hyenas in Sunscorched Dunes, then report to Sun-Herald Tariq!'
        }
      },
      {
        id: 'clear_dunes_hyenas',
        journalEntry: 'Dune Scout Nadia asked me to drive back 6 Dune Hyenas prowling Sunscorched Dunes.',
        objectiveLabel: 'Defeat 6 Dune Hyenas in Sunscorched Dunes',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'dune_hyena',
          zoneId: 'sunscorched_dunes',
          count: 6,
          targetName: 'Dune Hyenas'
        }
      },
      {
        id: 'report_tariq_oasis',
        journalEntry: 'The water carts are safe from the hyena packs. I should report back to Sun-Herald Tariq in Sunspire Oasis.',
        objectiveLabel: 'Report to Sun-Herald Tariq in Sunspire Oasis',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_raid_herald',
          buttonLabel: '[Story] Confirm the Oasis Perimeter is Secure',
          npcReply:
            'Well fought, Steward! With Sunspire Oasis supplied, our sights turn east along the Dune Caravan Road toward the Fourth Starloom Anchor. Take this Oasis Nomad Tunic and spiced tagines for the march!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 4200,
      xp: 58000,
      items: [
        { templateId: 'oasis_nomad_tunic', quantity: 1 },
        { templateId: 'oasis_spiced_tagine', quantity: 2 }
      ],
      summaryLines: ['3 Quest Points & 58,000 Hero XP', 'Oasis Nomad Linen Tunic & 2× Oasis Spiced Tagine', '4,200 Gold & Unlocks Sunscorched Ch. 2']
    },
    completionSummary: 'You established contact with Sunspire Oasis and secured the caravan wells for Act 4!',
    nextQuestId: 'quest_e4_ch2_caravan_ambush'
  },

  quest_e4_ch2_caravan_ambush: {
    id: 'quest_e4_ch2_caravan_ambush',
    order: 6.02,
    name: 'Sunscorched Ch. 2: Ambush on the Aqueduct',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Act 4 • Ch. 2',
    difficulty: 'experienced',
    length: 'medium',
    regionLabel: 'Dune Caravan Road • Era 4',
    questPoints: 3,
    startNpcId: 'npc_oasis_scout_nadia',
    startNpcName: 'Dune Scout Nadia',
    startZoneId: 'oasis_haven',
    startLocationHint: 'Sunspire Oasis (Central Plaza)',
    startHint: 'Speak with Dune Scout Nadia in Sunspire Oasis (Lv.65+) after completing Sunscorched Ch. 1.',
    shortSummary:
      'Ride east onto Dune Caravan Road, aid Caravan Master Rashid against Caravan Brigands and awakened Sandstone Automatons, and reopen the trade aqueduct.',
    requirements: { minLevel: 65, completedQuests: ['quest_e4_ch1_oasis_sanctuary'] },
    acceptDialogue: {
      greeting:
        'A flare just went up east along Dune Caravan Road! Caravan Master Rashid’s supply train ran straight into brigands—and worse, their gunpowder woke the old Sandstone Automatons under the aqueduct arches.',
      acceptLabel: 'Accept: Sunscorched Ch. 2 — Ambush on the Aqueduct',
      acceptedReply: 'Take the east gate out of Sunspire Oasis onto Dune Caravan Road and find Caravan Master Rashid!'
    },
    stages: [
      {
        id: 'meet_rashid_road',
        journalEntry: 'Dune Scout Nadia sent me east to Dune Caravan Road to assist Caravan Master Rashid.',
        objectiveLabel: 'Speak with Caravan Master Rashid on Dune Caravan Road',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_caravan_master_rashid',
          buttonLabel: '[Story] Offer Escort for the Stranded Caravan',
          npcReply:
            'Thank the stars! Those Caravan Brigands hijacked our spice wagons and shattered the aqueduct wards, rousing the Sandstone Automatons. Clear 6 Brigands and 5 Sandstone Automatons so my drivers can roll!'
        }
      },
      {
        id: 'clear_caravan_brigands',
        journalEntry: 'Caravan Master Rashid needs 6 Caravan Brigands driven off Dune Caravan Road.',
        objectiveLabel: 'Defeat 6 Caravan Brigands on Dune Caravan Road',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'caravan_brigand',
          zoneId: 'dune_caravan_road',
          count: 6,
          targetName: 'Caravan Brigands'
        }
      },
      {
        id: 'disable_sandstone_automatons',
        journalEntry: 'With the brigands scattering, I must dismantle 5 Sandstone Automatons blocking the aqueduct arches.',
        objectiveLabel: 'Defeat 5 Sandstone Automatons on Dune Caravan Road',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'sandstone_automaton',
          zoneId: 'dune_caravan_road',
          count: 5,
          targetName: 'Sandstone Automatons'
        }
      },
      {
        id: 'report_rashid_road',
        journalEntry: 'The aqueduct trade route is clear! I should check back in with Caravan Master Rashid.',
        objectiveLabel: 'Report to Caravan Master Rashid on Dune Caravan Road',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_caravan_master_rashid',
          buttonLabel: '[Story] Report the Aqueduct Route Reopened',
          npcReply:
            'My wagons are rolling again—and we pulled a prism-lens note from the brigand leader! Vesper’s scouts went south into Mirage Canyon. Take this Caravan Outrider Coat and speak with Surveyor Leila down in the red gorge!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 4800,
      xp: 68000,
      items: [
        { templateId: 'caravan_outrider_coat', quantity: 1 },
        { templateId: 'oasis_mirage_tonic', quantity: 2 }
      ],
      summaryLines: ['3 Quest Points & 68,000 Hero XP', 'Caravan Outrider Duster Coat & 2× Oasis Mirage Tonic', '4,800 Gold & Unlocks Sunscorched Ch. 3']
    },
    completionSummary: 'You cleared the Dune Caravan Road ambush and traced Vesper’s prism scouts south to Mirage Canyon!',
    nextQuestId: 'quest_e4_ch3_mirage_lenses'
  },

  quest_e4_ch3_mirage_lenses: {
    id: 'quest_e4_ch3_mirage_lenses',
    order: 6.03,
    name: 'Sunscorched Ch. 3: Lenses of the Red Gorge',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Act 4 • Ch. 3',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Mirage Canyon • Era 4',
    questPoints: 4,
    startNpcId: 'npc_caravan_master_rashid',
    startNpcName: 'Caravan Master Rashid',
    startZoneId: 'dune_caravan_road',
    startLocationHint: 'Dune Caravan Road (Aqueduct Post)',
    startHint: 'Speak with Caravan Master Rashid on Dune Caravan Road (Lv.70+) after completing Sunscorched Ch. 2.',
    shortSummary:
      'Descend south into Mirage Canyon, assist Mirage Surveyor Leila in dispelling illusions cast by Canyon Wyverns and Mirage Sirens, and trace the solar leyline to Sunken Obelisk Basin.',
    requirements: { minLevel: 70, completedQuests: ['quest_e4_ch2_caravan_ambush'] },
    acceptDialogue: {
      greeting:
        'Surveyor Leila sent word from Mirage Canyon south of the aqueduct—the heat-mirages are solidifying into deadly traps, and Canyon Wyverns are circling the lens-mirrors. Head south and help her break the mirage veil!',
      acceptLabel: 'Accept: Sunscorched Ch. 3 — Lenses of the Red Gorge',
      acceptedReply: 'Take the south canyon pass from Dune Caravan Road into Mirage Canyon and find Mirage Surveyor Leila!'
    },
    stages: [
      {
        id: 'meet_leila_canyon',
        journalEntry: 'Caravan Master Rashid directed me south into Mirage Canyon to meet Mirage Surveyor Leila.',
        objectiveLabel: 'Speak with Mirage Surveyor Leila in Mirage Canyon',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_mirage_surveyor_leila',
          buttonLabel: '[Story] Ask About the Mirage Prism Lenses',
          npcReply:
            'Thank goodness you made it through the heat-haze! Canyon Wyverns shattered my survey tripod, and Mirage Sirens are singing the canyon’s buried solar mirrors out of tune. Slay 5 Canyon Wyverns and 5 Mirage Sirens so I can chart the beam!'
        }
      },
      {
        id: 'slay_canyon_wyverns',
        journalEntry: 'Mirage Surveyor Leila needs 5 Canyon Wyverns cleared from the red-sand cliffs.',
        objectiveLabel: 'Defeat 5 Canyon Wyverns in Mirage Canyon',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'canyon_wyvern',
          zoneId: 'mirage_canyon',
          count: 5,
          targetName: 'Canyon Wyverns'
        }
      },
      {
        id: 'slay_mirage_sirens',
        journalEntry: 'Next I must defeat 5 Mirage Sirens distorting the solar reflections in Mirage Canyon.',
        objectiveLabel: 'Defeat 5 Mirage Sirens in Mirage Canyon',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'mirage_siren',
          zoneId: 'mirage_canyon',
          count: 5,
          targetName: 'Mirage Sirens'
        }
      },
      {
        id: 'report_leila_canyon',
        journalEntry: 'The canyon mirages have settled! I should report back to Mirage Surveyor Leila.',
        objectiveLabel: 'Report to Mirage Surveyor Leila in Mirage Canyon',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_mirage_surveyor_leila',
          buttonLabel: '[Story] Inspect the Aligned Solar Sightline',
          npcReply:
            'Look at that golden beam—it aims northeast straight into Sunken Obelisk Basin! Scholar Farid is waiting there to decipher the Anchor locks. Wear this Mirage Weaver Silk Robe with pride!'
        }
      }
    ],
    rewards: {
      questPoints: 4,
      gold: 5600,
      xp: 82000,
      items: [
        { templateId: 'mirage_weaver_robe', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 3 }
      ],
      summaryLines: ['4 Quest Points & 82,000 Hero XP', 'Mirage Weaver Silk Robe & 3× Starlight Stone', '5,600 Gold & Unlocks Sunscorched Ch. 4']
    },
    completionSummary: 'You broke the mirage veil over Mirage Canyon and triangulated the Fourth Anchor toward Sunken Obelisk Basin!',
    nextQuestId: 'quest_e4_ch4_sunken_obelisks'
  },

  quest_e4_ch4_sunken_obelisks: {
    id: 'quest_e4_ch4_sunken_obelisks',
    order: 6.04,
    name: 'Sunscorched Ch. 4: Monoliths of the Buried Sun',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Act 4 • Ch. 4',
    difficulty: 'master',
    length: 'medium',
    regionLabel: 'Sunken Obelisk Basin • Era 4',
    questPoints: 4,
    startNpcId: 'npc_mirage_surveyor_leila',
    startNpcName: 'Mirage Surveyor Leila',
    startZoneId: 'mirage_canyon',
    startLocationHint: 'Mirage Canyon (North Overlook)',
    startHint: 'Speak with Mirage Surveyor Leila in Mirage Canyon (Lv.73+) after completing Sunscorched Ch. 3.',
    shortSummary:
      'Enter Sunken Obelisk Basin, aid Obelisk Scholar Farid against Obelisk Sentinels and Solar Acolytes, and deliver the Solar Key-Cipher south to Pyramid Warden Kadir at Sunspire Approaches.',
    requirements: { minLevel: 73, completedQuests: ['quest_e4_ch3_mirage_lenses'] },
    acceptDialogue: {
      greeting:
        'My mirror-triangulation proves Vesper’s Solar Acolytes have already tapped the obelisk circuit in Sunken Obelisk Basin! Go north through Caravan Road and east into Sunken Obelisk Basin to aid Scholar Farid before the pyramid vault seals shut.',
      acceptLabel: 'Accept: Sunscorched Ch. 4 — Monoliths of the Buried Sun',
      acceptedReply: 'Reach Sunken Obelisk Basin east of Dune Caravan Road and speak with Obelisk Scholar Farid!'
    },
    stages: [
      {
        id: 'meet_farid_basin',
        journalEntry: 'Mirage Surveyor Leila sent me to Sunken Obelisk Basin to meet Obelisk Scholar Farid.',
        objectiveLabel: 'Speak with Obelisk Scholar Farid in Sunken Obelisk Basin',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_obelisk_scholar_farid',
          buttonLabel: '[Story] Deliver Leila’s Mirror Triangulation',
          npcReply:
            'Extraordinary precision! Every monolith here resonates with the Sunspire Pyramid south of the basin—but Obelisk Sentinels and Vesper’s Solar Acolytes guard the cipher tablets. Clear 6 Sentinels and 6 Solar Acolytes!'
        }
      },
      {
        id: 'clear_obelisk_sentinels',
        journalEntry: 'Obelisk Scholar Farid asked me to defeat 6 Obelisk Sentinels patrolling the sunken court.',
        objectiveLabel: 'Defeat 6 Obelisk Sentinels in Sunken Obelisk Basin',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'obelisk_sentinel',
          zoneId: 'sunken_obelisk_basin',
          count: 6,
          targetName: 'Obelisk Sentinels'
        }
      },
      {
        id: 'clear_solar_acolytes',
        journalEntry: 'Next I must defeat 6 Solar Acolytes channeling corrupt Starloom energy into the monoliths.',
        objectiveLabel: 'Defeat 6 Solar Acolytes in Sunken Obelisk Basin',
        objective: {
          kind: 'kill_monster',
          monsterTemplateId: 'solar_acolyte',
          zoneId: 'sunken_obelisk_basin',
          count: 6,
          targetName: 'Solar Acolytes'
        }
      },
      {
        id: 'report_kadir_approaches',
        journalEntry: 'With the obelisk cipher secured, I must march south into Sunspire Approaches and deliver it to Pyramid Warden Kadir.',
        objectiveLabel: 'Deliver the Solar Cipher to Pyramid Warden Kadir in Sunspire Approaches',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_sunspire_raid_herald',
          buttonLabel: '[Story] Present the Sunken Obelisk Solar Cipher',
          npcReply:
            'The gilded Sunspire Gate trembles open! Archon Solarius holds the Fourth Starloom Anchor inside the Apex Sanctuary—muster your allies and guildmates for the Sunspire Vault Raid!'
        }
      }
    ],
    rewards: {
      questPoints: 4,
      gold: 6400,
      xp: 96000,
      items: [
        { templateId: 'obelisk_warden_amulet', quantity: 1 },
        { templateId: 'sunspire_raid_elixir', quantity: 2 }
      ],
      summaryLines: ['4 Quest Points & 96,000 Hero XP', 'Obelisk Warden Solar Amulet & 2× Sunspire Zenith Elixir', '6,400 Gold & Unlocks Sunscorched Ch. 5 Finale']
    },
    completionSummary: 'You deciphered the Sunken Obelisk monoliths and unbarred the Sunspire Vault Raid Gate!',
    nextQuestId: 'quest_e4_ch5_fourth_anchor'
  },

  quest_e4_ch5_fourth_anchor: {
    id: 'quest_e4_ch5_fourth_anchor',
    order: 6.05,
    name: 'Sunscorched Ch. 5: Heart of the Fourth Anchor',
    category: 'story',
    storyLine: 'main',
    chapterLabel: 'Act 4 • Ch. 5',
    difficulty: 'master',
    length: 'long',
    regionLabel: 'Sunscorched Desert • Era 4 Finale',
    questPoints: 5,
    startNpcId: 'npc_sunspire_raid_herald',
    startNpcName: 'Pyramid Warden Kadir',
    startZoneId: 'sunspire_approaches',
    startLocationHint: 'Sunspire Approaches — Pyramid Raid Gate',
    startHint: 'Speak with Pyramid Warden Kadir in Sunspire Approaches (Lv.76+) after completing Sunscorched Ch. 4.',
    shortSummary:
      'Enter the 8-Player Sunspire Vault Guild Raid to vanquish Solar Sentinel Khepri and Archon Solarius, stabilize Anchor #4 with Sun-Herald Tariq, and return to Nomad Sage Zahra for the northern Frostpeak handoff.',
    requirements: { minLevel: 76, completedQuests: ['quest_e4_ch4_sunken_obelisks'] },
    acceptDialogue: {
      greeting:
        'The moment of truth is upon us, Steward! Sunspire Archon Solarius is scorching the Fourth Starloom Anchor from his Apex Sanctuary while Vesper flees north toward Frostpeak’s glaciers. Clear the 8-Player Sunspire Vault Raid, report to Sun-Herald Tariq, and meet Sage Zahra!',
      acceptLabel: 'Accept: Sunscorched Ch. 5 — Heart of the Fourth Anchor',
      acceptedReply: 'Clear the 8-Player Sunspire Vault Guild Raid, report to Sun-Herald Tariq in Sunspire Oasis, then return to Nomad Sage Zahra!'
    },
    stages: [
      {
        id: 'clear_sunspire_vault_raid',
        journalEntry: 'Pyramid Warden Kadir unsealed the gilded gates. I must rally my guild or party and conquer the 8-Player Sunspire Vault Guild Raid!',
        objectiveLabel: 'Clear the Sunspire Vault Raid (8-Player Guild Raid)',
        objective: { kind: 'complete_pq', pqId: 'sunspire_vault_raid', count: 1, targetName: 'Sunspire Vault Raid' }
      },
      {
        id: 'deliver_anchor_tariq',
        journalEntry: 'Archon Solarius has fallen and Anchor #4 shines pure gold! I must deliver the victory report to Sun-Herald Tariq in Sunspire Oasis.',
        objectiveLabel: 'Report to Sun-Herald Tariq in Sunspire Oasis',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_raid_herald',
          buttonLabel: '[Story] Deliver the Stabilized Fourth Anchor Report',
          npcReply:
            'The whole oasis felt the sandstorms break the instant Solarius fell! Carry this Heart of the Sunspire Archon south to Nomad Sage Zahra—she says your Sunfire Compass now points straight for Frostpeak Summit!'
        }
      },
      {
        id: 'handoff_zahra_frostpeak',
        journalEntry: 'Sun-Herald Tariq cheered our Sunspire victory. I should return to Nomad Sage Zahra in Sunscorched Dunes to chart the northern ascent to Frostpeak.',
        objectiveLabel: 'Speak with Nomad Sage Zahra in Sunscorched Dunes',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[Story] Report the Fourth Anchor Stabilized',
          npcReply:
            'Peace returns to the golden sands, Steward—four Starloom Anchors now sing in harmony! When you are ready for the frozen peaks, speak with me again to begin "Crown of Frostpeak" in Era 5!'
        }
      }
    ],
    rewards: {
      questPoints: 5,
      gold: 8500,
      xp: 125000,
      items: [
        { templateId: 'sunspire_vault_raid_core', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 8 },
        { templateId: 'safe_charm', quantity: 3 }
      ],
      summaryLines: ['5 Quest Points & 125,000 Hero XP', '1× Heart of the Sunspire Archon, 8× Starlight Stone & 3× Warding Charm', '8,500 Gold & Era 5 Frostpeak Handoff']
    },
    completionSummary: 'You conquered the 8-Player Sunspire Vault Raid, stabilized Anchor #4, and completed Act 4 of the Starloom Saga!',
    nextQuestId: 'quest_crown_of_frostpeak'
  },

  // ============================================================================
  // 12 ERA 4 REGIONAL, HIDDEN LAIR, SKILLING & RAID SIDE QUESTS
  // ============================================================================
  quest_e4_scarab_vault_delve: {
    id: 'quest_e4_scarab_vault_delve',
    order: 6.11,
    name: 'Queen of the Scarab Vault',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Sunscorched Dunes • Era 4',
    questPoints: 2,
    startNpcId: 'npc_zahra',
    startNpcName: 'Nomad Sage Zahra',
    startZoneId: 'sunscorched_dunes',
    startLocationHint: 'Sunscorched Dunes (Nomad Oasis)',
    startHint: 'Speak with Nomad Sage Zahra in Sunscorched Dunes at Lv.63+.',
    shortSummary: 'Descend into the Buried Scarab Vault beneath southeastern Sunscorched Dunes and topple the Scarab Broodmother.',
    requirements: { minLevel: 63 },
    acceptDialogue: {
      greeting: 'Golden Sun Scarabs have tunneled a whole catacomb beneath the southeastern dunes! Their Scarab Broodmother threatens our saffron fields—will you delve into the Buried Scarab Vault?',
      acceptLabel: 'Accept: Queen of the Scarab Vault',
      acceptedReply: 'Enter the Buried Scarab Vault in southeastern Sunscorched Dunes, thin 6 Sun Scarabs, and defeat the Scarab Broodmother!'
    },
    stages: [
      {
        id: 'slay_vault_scarabs',
        journalEntry: 'Nomad Sage Zahra sent me into the Buried Scarab Vault to clear 6 Sun Scarabs.',
        objectiveLabel: 'Defeat 6 Sun Scarabs in Sunscorched Dunes or Scarab Vault',
        objective: { kind: 'kill_monster', monsterTemplateId: 'sun_scarab', count: 6, targetName: 'Sun Scarabs' }
      },
      {
        id: 'slay_broodmother',
        journalEntry: 'Now I must vanquish the Scarab Broodmother deep inside the Buried Scarab Vault.',
        objectiveLabel: 'Defeat the Scarab Broodmother in Buried Scarab Vault',
        objective: { kind: 'kill_monster', monsterTemplateId: 'scarab_broodmother', zoneId: 'lair_scarab_vault', count: 1, targetName: 'Scarab Broodmother' }
      },
      {
        id: 'report_zahra_scarab',
        journalEntry: 'The Scarab Broodmother is defeated! I should report back to Nomad Sage Zahra.',
        objectiveLabel: 'Return to Nomad Sage Zahra in Sunscorched Dunes',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_zahra',
          buttonLabel: '[Side] Report the Scarab Vault Cleared',
          npcReply: 'Our saffron terraces can breathe again! Our nomad armorers shaped this gilded Scarab Carapace Plate in your honor.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3400,
      xp: 48000,
      items: [{ templateId: 'scarab_carapace_plate', quantity: 1 }],
      summaryLines: ['2 Quest Points & 48,000 Hero XP', 'Scarab Carapace Breastplate (Lv.68 Set)', '3,400 Gold']
    },
    completionSummary: 'You cleared the Buried Scarab Vault and defeated the Scarab Broodmother!'
  },

  quest_e4_oasis_palm_circuit: {
    id: 'quest_e4_oasis_palm_circuit',
    order: 6.12,
    name: 'Steps of the Sunspire Palms',
    category: 'skilling',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Sunspire Oasis • Era 4',
    questPoints: 2,
    startNpcId: 'npc_oasis_scout_nadia',
    startNpcName: 'Dune Scout Nadia',
    startZoneId: 'oasis_haven',
    startLocationHint: 'Sunspire Oasis (Central Plaza)',
    startHint: 'Speak with Dune Scout Nadia in Sunspire Oasis at Lv.62+.',
    shortSummary: 'Run a full lap of the Sunspire Palm Wayfaring Circuit inside Sunspire Oasis and prove your desert footing.',
    requirements: { minLevel: 62 },
    acceptDialogue: {
      greeting: 'Deep sand swallows slow boots, hero! Run a full lap of our 3-post Sunspire Palm Circuit right here in Sunspire Oasis and I’ll fit you with authentic Oasis Nomad Sandals.',
      acceptLabel: 'Accept: Steps of the Sunspire Palms',
      acceptedReply: 'Tap Palm Circuit Posts I, II, and III in order around Sunspire Oasis, then report back to me!'
    },
    stages: [
      {
        id: 'run_oasis_circuit',
        journalEntry: 'Dune Scout Nadia challenged me to finish 1 lap of the Sunspire Palm Circuit in Sunspire Oasis.',
        objectiveLabel: 'Complete 1 Wayfaring Lap in Sunspire Oasis',
        objective: { kind: 'wayfaring_lap', zoneId: 'oasis_haven', count: 1, targetName: 'Sunspire Palm Circuit Lap' }
      },
      {
        id: 'report_nadia_circuit',
        journalEntry: 'I finished the Sunspire Palm Circuit! Time to report back to Dune Scout Nadia.',
        objectiveLabel: 'Return to Dune Scout Nadia in Sunspire Oasis',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_scout_nadia',
          buttonLabel: '[Skilling] Report Palm Circuit Completed',
          npcReply: 'Swift as a desert wind! Lace up these Oasis Nomad Sandals—you’ll glide right over the shifting dunes.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3100,
      xp: 42000,
      skillXp: { wayfaring: 1400 },
      items: [{ templateId: 'oasis_nomad_sandals', quantity: 1 }],
      summaryLines: ['2 Quest Points & 42,000 Hero XP', 'Oasis Nomad Sandals & 1,400 Wayfaring XP', '3,100 Gold']
    },
    completionSummary: 'You mastered the Sunspire Oasis Palm Wayfaring Circuit!'
  },

  quest_e4_amara_sun_salve: {
    id: 'quest_e4_amara_sun_salve',
    order: 6.13,
    name: "Amara's Oasis Sun-Salve",
    category: 'skilling',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Sunspire Oasis • Era 4',
    questPoints: 2,
    startNpcId: 'npc_oasis_healer',
    startNpcName: 'Oasis Healer Amara',
    startZoneId: 'oasis_haven',
    startLocationHint: 'Sunspire Oasis (Healing Spring)',
    startHint: 'Speak with Oasis Healer Amara in Sunspire Oasis at Lv.64+.',
    shortSummary: 'Gather 4 fresh Desert Saffron tufts and brew an elixir at the Oasis Spice Cauldron for Oasis Healer Amara.',
    requirements: { minLevel: 64 },
    acceptDialogue: {
      greeting: 'Caravan scouts keep limping back from the aqueduct with heat-blisters! Harvest 4 Desert Saffron tufts and brew a fresh elixir at our Oasis Cauldron so I can restock the infirmary.',
      acceptLabel: "Accept: Amara's Oasis Sun-Salve",
      acceptedReply: 'Gather 4 Desert Saffron anywhere in the desert, brew 1 elixir at a cauldron, and bring word back to me!'
    },
    stages: [
      {
        id: 'gather_desert_saffron',
        journalEntry: 'Oasis Healer Amara asked me to harvest 4 Desert Saffron tufts across the Sunscorched Desert.',
        objectiveLabel: 'Gather 4 Desert Saffron',
        objective: { kind: 'gather_herb', herbTemplateId: 'desert_saffron', count: 4, targetName: 'Desert Saffron' }
      },
      {
        id: 'brew_desert_tonic',
        journalEntry: 'Now I should brew 1 elixir or tonic at the Oasis Spice Cauldron.',
        objectiveLabel: 'Brew 1 Herblore Elixir or Tonic',
        objective: { kind: 'brew_elixir', count: 1, targetName: 'Herblore Elixir' }
      },
      {
        id: 'report_amara_salve',
        journalEntry: 'The saffron distillate is ready! I should report back to Oasis Healer Amara.',
        objectiveLabel: 'Return to Oasis Healer Amara in Sunspire Oasis',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_healer',
          buttonLabel: '[Skilling] Deliver the Fresh Sun-Salve Batch',
          npcReply: 'Fragrant and cool as evening rain! Keep three vials of my finest Oasis Mirage Tonic for your own pack.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3300,
      xp: 45000,
      skillXp: { herblore: 1500 },
      items: [{ templateId: 'oasis_mirage_tonic', quantity: 3 }],
      summaryLines: ['2 Quest Points & 45,000 Hero XP', '3× Oasis Mirage Tonic & 1,500 Herblore XP', '3,300 Gold']
    },
    completionSummary: 'You restocked Oasis Healer Amara’s infirmary with saffron sun-salve!'
  },

  quest_e4_chef_spice_feast: {
    id: 'quest_e4_chef_spice_feast',
    order: 6.14,
    name: 'Banquet of the Spice Hall',
    category: 'skilling',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Sunspire Oasis • Era 4',
    questPoints: 2,
    startNpcId: 'npc_oasis_chef',
    startNpcName: 'Spice-Chef Layla',
    startZoneId: 'oasis_spice_hall',
    startLocationHint: 'Oasis Spice Hall (Sunspire Oasis)',
    startHint: 'Speak with Spice-Chef Layla inside Oasis Spice Hall at Lv.65+.',
    shortSummary: 'Test Spice-Chef Layla’s Tier 3 Spice Hall Kitchen by cooking 2 hot dishes for the outgoing raiding caravans.',
    requirements: { minLevel: 65 },
    acceptDialogue: {
      greeting: 'My clay ovens are blazing hot and eight hungry raiders just ordered supper! Step up to my Tier 3 Spice Hall Kitchen behind me, cook 2 hearty dishes, and I’ll share my secret Sunspire Raid Feast platters!',
      acceptLabel: 'Accept: Banquet of the Spice Hall',
      acceptedReply: 'Cook any 2 dishes at my Tier 3 Spice Hall Kitchen and let me sample the aroma!'
    },
    stages: [
      {
        id: 'cook_spice_dishes',
        journalEntry: 'Spice-Chef Layla asked me to cook 2 dishes at her Tier 3 Oasis Spice Hall Kitchen.',
        objectiveLabel: 'Cook 2 Dishes at a Kitchen or Hearth',
        objective: { kind: 'cook_recipe', count: 2, targetName: 'Cooked Dishes' }
      },
      {
        id: 'report_layla_feast',
        journalEntry: 'The Spice Hall smells incredible! I should speak with Spice-Chef Layla.',
        objectiveLabel: 'Return to Spice-Chef Layla in Oasis Spice Hall',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_chef',
          buttonLabel: '[Skilling] Present the Fresh Spice Hall Dishes',
          npcReply: 'Magnificent seasoning! Take three Sunspire Raid Feasts—your whole guild will fight twice as fierce on a full stomach!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3500,
      xp: 47000,
      skillXp: { cooking: 1600 },
      items: [{ templateId: 'sunspire_raid_feast', quantity: 3 }],
      summaryLines: ['2 Quest Points & 47,000 Hero XP', '3× Sunspire Raid Feast & 1,600 Cooking XP', '3,500 Gold']
    },
    completionSummary: 'You cooked a royal banquet inside the Oasis Spice Hall!'
  },

  quest_e4_smith_sunsteel_temper: {
    id: 'quest_e4_smith_sunsteel_temper',
    order: 6.15,
    name: 'Mirrors of the Sunforge',
    category: 'skilling',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Sunspire Oasis • Era 4',
    questPoints: 2,
    startNpcId: 'npc_oasis_smith',
    startNpcName: 'Sun-Smith Khalil',
    startZoneId: 'oasis_sunforge',
    startLocationHint: 'Oasis Sunforge (Sunspire Oasis)',
    startHint: 'Speak with Sun-Smith Khalil inside Oasis Sunforge at Lv.67+.',
    shortSummary: 'Mine 4 ore seams across the Sunscorched Desert to feed Sun-Smith Khalil’s Tier 3 Solar Foundry.',
    requirements: { minLevel: 67 },
    acceptDialogue: {
      greeting: 'Desert sunfire mirrors melt ore cleaner than any coal blast, hero—if we have the ingots to feed them! Mine 4 Mithril or Starlight seams out along Caravan Road or Mirage Canyon and report back to my Sunforge.',
      acceptLabel: 'Accept: Mirrors of the Sunforge',
      acceptedReply: 'Mine 4 ore seams in the desert and return to me here inside the Oasis Sunforge!'
    },
    stages: [
      {
        id: 'mine_desert_ore',
        journalEntry: 'Sun-Smith Khalil asked me to mine 4 ore veins for the Oasis Sunforge.',
        objectiveLabel: 'Mine 4 Ore Veins',
        objective: { kind: 'mine_ore', count: 4, targetName: 'Ore Veins' }
      },
      {
        id: 'report_khalil_sunsteel',
        journalEntry: 'I harvested fresh desert ore for Khalil’s foundry. Time to return to Oasis Sunforge.',
        objectiveLabel: 'Return to Sun-Smith Khalil in Oasis Sunforge',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_smith',
          buttonLabel: '[Skilling] Deliver the Desert Ore Survey',
          npcReply: 'Pure sun-baked veins—that’ll keep the Tier 3 mirrors humming all week! Take this Scarab Carapace Greathelm fresh off my anvil.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 3800,
      xp: 52000,
      skillXp: { mining: 1200, smithing: 1200 },
      items: [{ templateId: 'scarab_carapace_helm', quantity: 1 }],
      summaryLines: ['2 Quest Points & 52,000 Hero XP', 'Scarab Carapace Greathelm & +1,200 Mining/Smithing XP', '3,800 Gold']
    },
    completionSummary: 'You supplied Sun-Smith Khalil’s Tier 3 Oasis Sunforge!'
  },

  quest_e4_rashid_aqueduct_toll: {
    id: 'quest_e4_rashid_aqueduct_toll',
    order: 6.16,
    name: 'Flames Beneath the Aqueduct',
    category: 'combat',
    difficulty: 'experienced',
    length: 'short',
    regionLabel: 'Dune Caravan Road • Era 4',
    questPoints: 2,
    startNpcId: 'npc_caravan_master_rashid',
    startNpcName: 'Caravan Master Rashid',
    startZoneId: 'dune_caravan_road',
    startLocationHint: 'Dune Caravan Road (Aqueduct Post)',
    startHint: 'Speak with Caravan Master Rashid on Dune Caravan Road at Lv.68+.',
    shortSummary: 'Drive out 6 Dune Flameweavers scorching caravan canvas along eastern Dune Caravan Road.',
    requirements: { minLevel: 68 },
    acceptDialogue: {
      greeting: 'Even with the brigands routed, rogue Dune Flameweavers are slinging fire-bolts from the eastern arches! Clear 6 of them off Dune Caravan Road and my caravan syndicate will pay handsomely.',
      acceptLabel: 'Accept: Flames Beneath the Aqueduct',
      acceptedReply: 'Defeat 6 Dune Flameweavers on Dune Caravan Road and report back to me at the post!'
    },
    stages: [
      {
        id: 'slay_flameweavers',
        journalEntry: 'Caravan Master Rashid hired me to eliminate 6 Dune Flameweavers along Dune Caravan Road.',
        objectiveLabel: 'Defeat 6 Dune Flameweavers on Dune Caravan Road',
        objective: { kind: 'kill_monster', monsterTemplateId: 'dune_flameweaver', zoneId: 'dune_caravan_road', count: 6, targetName: 'Dune Flameweavers' }
      },
      {
        id: 'report_rashid_flames',
        journalEntry: 'The Flameweavers are routed! I should collect my reward from Caravan Master Rashid.',
        objectiveLabel: 'Return to Caravan Master Rashid on Dune Caravan Road',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_caravan_master_rashid',
          buttonLabel: '[Side] Report the Flameweavers Cleared',
          npcReply: 'Not a singed tarp left on the aqueduct! Wear this Caravan Outrider Signet—every merchant in the desert will recognize it.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 4100,
      xp: 56000,
      items: [{ templateId: 'caravan_outrider_ring', quantity: 1 }],
      summaryLines: ['2 Quest Points & 56,000 Hero XP', 'Caravan Outrider Signet (Lv.66 Set)', '4,100 Gold']
    },
    completionSummary: 'You cleared the Dune Flameweavers from Dune Caravan Road!'
  },

  quest_e4_leila_mirage_cistern: {
    id: 'quest_e4_leila_mirage_cistern',
    order: 6.17,
    name: 'Depths of the Mirage Cistern',
    category: 'combat',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Mirage Canyon • Era 4',
    questPoints: 3,
    startNpcId: 'npc_mirage_surveyor_leila',
    startNpcName: 'Mirage Surveyor Leila',
    startZoneId: 'mirage_canyon',
    startLocationHint: 'Mirage Canyon (North Overlook)',
    startHint: 'Speak with Mirage Surveyor Leila in Mirage Canyon at Lv.73+.',
    shortSummary: 'Delve into the Sunken Mirage Cistern beneath Mirage Canyon and slay the Cistern Leviathan.',
    requirements: { minLevel: 73 },
    acceptDialogue: {
      greeting: 'I found the hidden breach leading down into the Sunken Mirage Cistern in southeastern Mirage Canyon! An ancient Cistern Leviathan coils around the prism-reservoir below—can you put an end to it?',
      acceptLabel: 'Accept: Depths of the Mirage Cistern',
      acceptedReply: 'Enter the Sunken Mirage Cistern in southeastern Mirage Canyon, clear 4 Mirage Sirens, and defeat the Cistern Leviathan!'
    },
    stages: [
      {
        id: 'slay_cistern_sirens',
        journalEntry: 'Mirage Surveyor Leila asked me to defeat 4 Mirage Sirens haunting the canyon and cistern.',
        objectiveLabel: 'Defeat 4 Mirage Sirens',
        objective: { kind: 'kill_monster', monsterTemplateId: 'mirage_siren', count: 4, targetName: 'Mirage Sirens' }
      },
      {
        id: 'slay_cistern_leviathan',
        journalEntry: 'Now I must vanquish the Cistern Leviathan inside the Sunken Mirage Cistern.',
        objectiveLabel: 'Defeat the Cistern Leviathan in Sunken Mirage Cistern',
        objective: { kind: 'kill_monster', monsterTemplateId: 'cistern_leviathan', zoneId: 'lair_mirage_cistern', count: 1, targetName: 'Cistern Leviathan' }
      },
      {
        id: 'report_leila_cistern',
        journalEntry: 'The Cistern Leviathan is slain! I should return to Mirage Surveyor Leila.',
        objectiveLabel: 'Return to Mirage Surveyor Leila in Mirage Canyon',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_mirage_surveyor_leila',
          buttonLabel: '[Side] Report the Cistern Leviathan Slain',
          npcReply: 'The prism-water runs crystal clear again! Take this Mirage Weaver Veil—my finest woven refraction cowl.'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 5200,
      xp: 72000,
      items: [{ templateId: 'mirage_weaver_veil', quantity: 1 }],
      summaryLines: ['3 Quest Points & 72,000 Hero XP', 'Mirage Weaver Prism Veil (Lv.72 Set)', '5,200 Gold']
    },
    completionSummary: 'You conquered the Sunken Mirage Cistern and slew the Cistern Leviathan!'
  },

  quest_e4_farid_obelisk_glyphs: {
    id: 'quest_e4_farid_obelisk_glyphs',
    order: 6.18,
    name: 'Echoes of the Sandstorm',
    category: 'combat',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Sunken Obelisk Basin • Era 4',
    questPoints: 2,
    startNpcId: 'npc_obelisk_scholar_farid',
    startNpcName: 'Obelisk Scholar Farid',
    startZoneId: 'sunken_obelisk_basin',
    startLocationHint: 'Sunken Obelisk Basin (North Ridge)',
    startHint: 'Speak with Obelisk Scholar Farid in Sunken Obelisk Basin at Lv.75+.',
    shortSummary: 'Disperse 6 Sandstorm Elementals tearing through Obelisk Scholar Farid’s glyph rubbings in Sunken Obelisk Basin.',
    requirements: { minLevel: 75 },
    acceptDialogue: {
      greeting: 'Every time I lay parchment against the obelisk runes, howling Sandstorm Elementals shred my notes to chaff! Disperse 6 Sandstorm Elementals across Sunken Obelisk Basin so I can finish my translation.',
      acceptLabel: 'Accept: Echoes of the Sandstorm',
      acceptedReply: 'Defeat 6 Sandstorm Elementals in Sunken Obelisk Basin and report back to me!'
    },
    stages: [
      {
        id: 'slay_sandstorm_elementals',
        journalEntry: 'Obelisk Scholar Farid needs 6 Sandstorm Elementals cleared from Sunken Obelisk Basin.',
        objectiveLabel: 'Defeat 6 Sandstorm Elementals in Sunken Obelisk Basin',
        objective: { kind: 'kill_monster', monsterTemplateId: 'sandstorm_elemental', zoneId: 'sunken_obelisk_basin', count: 6, targetName: 'Sandstorm Elementals' }
      },
      {
        id: 'report_farid_storm',
        journalEntry: 'The howling gales have calmed across the basin. I should return to Obelisk Scholar Farid.',
        objectiveLabel: 'Return to Obelisk Scholar Farid in Sunken Obelisk Basin',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_obelisk_scholar_farid',
          buttonLabel: '[Side] Report the Sandstorm Elementals Dispersed',
          npcReply: 'Still air at last! Take these Sandstorm Stalker Boots we uncovered in the buried vault—light as dust and tough as sandstone.'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 5400,
      xp: 76000,
      items: [{ templateId: 'sandstorm_stalker_boots', quantity: 1 }],
      summaryLines: ['2 Quest Points & 76,000 Hero XP', 'Sandstorm Stalker Boots (Lv.76 Set)', '5,400 Gold']
    },
    completionSummary: 'You dispersed the Sandstorm Elementals across Sunken Obelisk Basin!'
  },

  quest_e4_sunspire_crypt_seals: {
    id: 'quest_e4_sunspire_crypt_seals',
    order: 6.19,
    name: 'Shade of the Buried Pharaoh',
    category: 'combat',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Sunken Obelisk Basin • Era 4',
    questPoints: 3,
    startNpcId: 'npc_obelisk_scholar_farid',
    startNpcName: 'Obelisk Scholar Farid',
    startZoneId: 'sunken_obelisk_basin',
    startLocationHint: 'Sunken Obelisk Basin (North Ridge)',
    startHint: 'Speak with Obelisk Scholar Farid in Sunken Obelisk Basin at Lv.77+.',
    shortSummary: 'Enter the hidden Sunspire Pharaoh Crypt beneath Sunken Obelisk Basin and lay the Crypt Pharaoh Shade to rest.',
    requirements: { minLevel: 77 },
    acceptDialogue: {
      greeting: 'Beneath the southeastern obelisk steps lies the Sunspire Pharaoh Crypt! An undying Crypt Pharaoh Shade commands the Anubis tomb-guards down there. Put his shade to rest before he reinforces Solarius!',
      acceptLabel: 'Accept: Shade of the Buried Pharaoh',
      acceptedReply: 'Descend into Sunspire Pharaoh Crypt in southeastern Sunken Obelisk Basin, defeat 4 Anubis Guards and the Crypt Pharaoh Shade, then report back!'
    },
    stages: [
      {
        id: 'slay_crypt_anubis',
        journalEntry: 'Obelisk Scholar Farid sent me to clear 4 Sunspire Anubis Guards defending the buried crypt.',
        objectiveLabel: 'Defeat 4 Sunspire Anubis Guards',
        objective: { kind: 'kill_monster', monsterTemplateId: 'sunspire_anubis_guard', count: 4, targetName: 'Sunspire Anubis Guards' }
      },
      {
        id: 'slay_pharaoh_shade',
        journalEntry: 'Now I must lay the Crypt Pharaoh Shade to rest inside Sunspire Pharaoh Crypt.',
        objectiveLabel: 'Defeat the Crypt Pharaoh Shade in Sunspire Pharaoh Crypt',
        objective: { kind: 'kill_monster', monsterTemplateId: 'crypt_pharaoh_shade', zoneId: 'lair_sunspire_crypt', count: 1, targetName: 'Crypt Pharaoh Shade' }
      },
      {
        id: 'report_farid_crypt',
        journalEntry: 'The Crypt Pharaoh Shade has dissolved into golden dust! I should report back to Obelisk Scholar Farid.',
        objectiveLabel: 'Return to Obelisk Scholar Farid in Sunken Obelisk Basin',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_obelisk_scholar_farid',
          buttonLabel: '[Side] Report the Pharaoh Crypt Cleansed',
          npcReply: 'A thousand-year curse lifted in a single battle! Accept this Obelisk Warden Sun-Crown—the scholars of Lutik owe you a debt.'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6200,
      xp: 86000,
      items: [{ templateId: 'obelisk_warden_crown', quantity: 1 }],
      summaryLines: ['3 Quest Points & 86,000 Hero XP', 'Obelisk Warden Sun-Crown (Lv.74 Set)', '6,200 Gold']
    },
    completionSummary: 'You cleansed the Sunspire Pharaoh Crypt and laid the Crypt Pharaoh Shade to rest!'
  },

  quest_e4_archivist_starloom_scrolls: {
    id: 'quest_e4_archivist_starloom_scrolls',
    order: 6.20,
    name: 'Papyri of the Fourth Anchor',
    category: 'skilling',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Sunspire Oasis • Era 4',
    questPoints: 2,
    startNpcId: 'npc_oasis_archivist',
    startNpcName: 'Archivist Samir',
    startZoneId: 'oasis_caravanserai',
    startLocationHint: 'Sunspire Caravanserai & Vault (Sunspire Oasis)',
    startHint: 'Speak with Archivist Samir inside Sunspire Caravanserai at Lv.74+.',
    shortSummary: 'Consult Obelisk Scholar Farid on the Fourth Anchor papyri and attune 2 Enchanting runes for Archivist Samir.',
    requirements: { minLevel: 74 },
    acceptDialogue: {
      greeting: 'I found Starloom papyri describing a Sunspire Zenith Imbue Rune, Steward! Cross-check my cipher with Obelisk Scholar Farid in Sunken Obelisk Basin, attune 2 runes at any Starloom Altar, and I will gift you a finished Sunspire Zenith Imbue Rune!',
      acceptLabel: 'Accept: Papyri of the Fourth Anchor',
      acceptedReply: 'Consult Obelisk Scholar Farid in Sunken Obelisk Basin, attune 2 runes, and return to me in Sunspire Caravanserai!'
    },
    stages: [
      {
        id: 'consult_farid_papyri',
        journalEntry: 'Archivist Samir asked me to verify his Fourth Anchor cipher with Obelisk Scholar Farid in Sunken Obelisk Basin.',
        objectiveLabel: 'Consult Obelisk Scholar Farid in Sunken Obelisk Basin',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_obelisk_scholar_farid',
          buttonLabel: '[Skilling] Cross-Check Samir’s Starloom Papyri',
          npcReply: 'Samir’s ink still shines true! The harmonic ratio matches the basin monoliths—attune 2 runes at any Starloom Altar to prove the resonance, then bring the notes back to Samir.'
        }
      },
      {
        id: 'craft_desert_runes',
        journalEntry: 'Farid verified Samir’s papyri. Next I must attune 2 runes at a Starloom Arcane Altar.',
        objectiveLabel: 'Craft 2 Runes at an Arcane Altar',
        objective: { kind: 'craft_rune', count: 2, targetName: 'Enchanted Runes' }
      },
      {
        id: 'report_samir_papyri',
        journalEntry: 'The Starloom resonance held! I should return to Archivist Samir in Sunspire Caravanserai.',
        objectiveLabel: 'Return to Archivist Samir in Sunspire Caravanserai',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_archivist',
          buttonLabel: '[Skilling] Return the Verified Anchor Papyri',
          npcReply: 'Marvelous! Socket this Sunspire Zenith Imbue Rune straight into your best Lv.75+ gear—+28 ATK/MAG and +10% Crit!'
        }
      }
    ],
    rewards: {
      questPoints: 2,
      gold: 5800,
      xp: 78000,
      skillXp: { runecrafting: 2100 },
      items: [{ templateId: 'sunspire_raid_imbue_rune', quantity: 1 }],
      summaryLines: ['2 Quest Points & 78,000 Hero XP', '1× Sunspire Zenith Imbue Rune & 2,100 Enchanting XP', '5,800 Gold']
    },
    completionSummary: 'You verified the Fourth Anchor papyri and earned a Sunspire Zenith Imbue Rune!'
  },

  quest_e4_tariq_raid_muster: {
    id: 'quest_e4_tariq_raid_muster',
    order: 6.21,
    name: 'Vanguard of the Pyramid Gate',
    category: 'combat',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Sunspire Approaches • Era 4',
    questPoints: 3,
    startNpcId: 'npc_oasis_raid_herald',
    startNpcName: 'Sun-Herald Tariq',
    startZoneId: 'oasis_haven',
    startLocationHint: 'Sunspire Oasis (Central Plaza)',
    startHint: 'Speak with Sun-Herald Tariq in Sunspire Oasis at Lv.76+.',
    shortSummary: 'Clear the pyramid causeway in Sunspire Approaches by defeating 5 Anubis Guards and 5 Sunspire Pyromancers for Pyramid Warden Kadir.',
    requirements: { minLevel: 76 },
    acceptDialogue: {
      greeting: 'Eight-player guild companies marching to Sunspire Approaches keep getting pinned down on the causeway before they can even form up! Clear 5 Anubis Guards and 5 Sunspire Pyromancers out there and check in with Pyramid Warden Kadir.',
      acceptLabel: 'Accept: Vanguard of the Pyramid Gate',
      acceptedReply: 'Clear 5 Anubis Guards and 5 Sunspire Pyromancers in Sunspire Approaches, then report to Pyramid Warden Kadir!'
    },
    stages: [
      {
        id: 'clear_causeway_anubis',
        journalEntry: 'Sun-Herald Tariq asked me to clear 5 Sunspire Anubis Guards patrolling Sunspire Approaches.',
        objectiveLabel: 'Defeat 5 Sunspire Anubis Guards in Sunspire Approaches',
        objective: { kind: 'kill_monster', monsterTemplateId: 'sunspire_anubis_guard', zoneId: 'sunspire_approaches', count: 5, targetName: 'Sunspire Anubis Guards' }
      },
      {
        id: 'clear_causeway_pyros',
        journalEntry: 'Next I must defeat 5 Sunspire Pyromancers along the pyramid causeway.',
        objectiveLabel: 'Defeat 5 Sunspire Pyromancers in Sunspire Approaches',
        objective: { kind: 'kill_monster', monsterTemplateId: 'sunspire_pyromancer', zoneId: 'sunspire_approaches', count: 5, targetName: 'Sunspire Pyromancers' }
      },
      {
        id: 'report_kadir_muster',
        journalEntry: 'The pyramid causeway is open for raiding squads! I should report to Pyramid Warden Kadir.',
        objectiveLabel: 'Report to Pyramid Warden Kadir in Sunspire Approaches',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_sunspire_raid_herald',
          buttonLabel: '[Side] Confirm the Pyramid Causeway is Clear',
          npcReply: 'Our raiding banner flies unchallenged at the steps! Equip these Sunspire Templar Gauntlets before you face Khepri and Solarius!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 6400,
      xp: 88000,
      items: [{ templateId: 'sunspire_templar_gauntlets', quantity: 1 }],
      summaryLines: ['3 Quest Points & 88,000 Hero XP', 'Sunspire Templar Gauntlets (Lv.77 Set)', '6,400 Gold']
    },
    completionSummary: 'You cleared the Sunspire Approaches causeway for incoming 8-player raiding companies!'
  },

  quest_e4_archon_core_legacy: {
    id: 'quest_e4_archon_core_legacy',
    order: 6.22,
    name: 'Zenith of Solarius',
    category: 'combat',
    difficulty: 'master',
    length: 'short',
    regionLabel: 'Sunspire Vault Raid • Era 4',
    questPoints: 3,
    startNpcId: 'npc_sunspire_raid_herald',
    startNpcName: 'Pyramid Warden Kadir',
    startZoneId: 'sunspire_approaches',
    startLocationHint: 'Sunspire Approaches — Pyramid Raid Gate',
    startHint: 'Speak with Pyramid Warden Kadir in Sunspire Approaches at Lv.78+.',
    shortSummary: 'Slay Sunspire Archon Solarius inside the 8-Player Sunspire Vault Guild Raid and deliver his Zenith telemetry to Sun-Smith Khalil at Oasis Sunforge.',
    requirements: { minLevel: 78 },
    acceptDialogue: {
      greeting: 'Sun-Smith Khalil swears that witnessing Archon Solarius’s Zenith Supernova firsthand is the last secret he needs to perfect Tier-3 Sunspire Masterwork forging! Topple Solarius inside the Sunspire Vault Raid and report to Khalil in Oasis Sunforge.',
      acceptLabel: 'Accept: Zenith of Solarius',
      acceptedReply: 'Vanquish Sunspire Archon Solarius inside the 8-Player Sunspire Vault Raid, then report to Sun-Smith Khalil in Oasis Sunforge!'
    },
    stages: [
      {
        id: 'slay_archon_solarius',
        journalEntry: 'Pyramid Warden Kadir challenged me to defeat Sunspire Archon Solarius inside the Sunspire Vault Guild Raid.',
        objectiveLabel: 'Defeat Sunspire Archon Solarius in Sunspire Vault Raid',
        objective: { kind: 'kill_monster', monsterTemplateId: 'raid_sunspire_archon', count: 1, targetName: 'Sunspire Archon Solarius' }
      },
      {
        id: 'report_khalil_archon',
        journalEntry: 'Sunspire Archon Solarius has fallen! I must bring word of his Zenith flare to Sun-Smith Khalil in Oasis Sunforge.',
        objectiveLabel: 'Report to Sun-Smith Khalil in Oasis Sunforge',
        objective: {
          kind: 'talk_npc',
          npcId: 'npc_oasis_smith',
          buttonLabel: '[Raid] Share Solarius’s Zenith Forging Secret',
          npcReply: 'By the twin suns—that harmonic quench will forge blades worthy of a 3rd Job Master! Take this Sunspire Templar Signet and five Starlight Stones!'
        }
      }
    ],
    rewards: {
      questPoints: 3,
      gold: 7400,
      xp: 105000,
      items: [
        { templateId: 'sunspire_templar_signet', quantity: 1 },
        { templateId: 'starlight_stone', quantity: 5 }
      ],
      summaryLines: ['3 Quest Points & 105,000 Hero XP', 'Sunspire Templar Signet & 5× Starlight Stone', '7,400 Gold']
    },
    completionSummary: 'You vanquished Sunspire Archon Solarius and unlocked Sun-Smith Khalil’s Zenith Masterwork secrets!'
  }
};

export interface QuestItemDropRule {
  questId: string;
  itemTemplateId: string;
  zoneIds?: string[];
  monsterTemplateIds?: string[];
  maxRequired: number;
  chance: number;
}

export const QUEST_ITEM_DROP_RULES: QuestItemDropRule[] = [
  {
    questId: 'quest_msq_01_valenhold_call',
    itemTemplateId: 'quest_meadow_slime_gel',
    zoneIds: ['meadows'],
    monsterTemplateIds: ['emerald_slime'],
    maxRequired: 6,
    chance: 0.9
  },
  {
    questId: 'quest_msq_04_goblin_front',
    itemTemplateId: 'quest_stolen_supply_crate',
    zoneIds: ['goblin_outpost'],
    maxRequired: 6,
    chance: 0.85
  },
  {
    questId: 'quest_side_boar_tusk_bounty',
    itemTemplateId: 'quest_boar_tusk',
    zoneIds: ['meadows'],
    monsterTemplateIds: ['wild_boar'],
    maxRequired: 10,
    chance: 0.68
  },
  {
    questId: 'quest_briar_hunt',
    itemTemplateId: 'quest_briar_fang',
    zoneIds: ['briarwood_thicket'],
    maxRequired: 4,
    chance: 0.85
  },
  {
    questId: 'quest_ashen_vanguard',
    itemTemplateId: 'quest_citadel_sigil',
    zoneIds: ['ashen_citadel'],
    maxRequired: 4,
    chance: 0.85
  },
  {
    questId: 'quest_mirage_relics',
    itemTemplateId: 'quest_mirage_prism',
    zoneIds: ['mirage_canyon'],
    maxRequired: 4,
    chance: 0.85
  },
  {
    questId: 'quest_glacier_shards',
    itemTemplateId: 'quest_glacier_shard',
    zoneIds: ['glacier_ridge'],
    maxRequired: 4,
    chance: 0.85
  },
  {
    questId: 'quest_caldera_heart',
    itemTemplateId: 'quest_caldera_ember_core',
    zoneIds: ['caldera_core'],
    maxRequired: 5,
    chance: 0.85
  }
];

/**
 * Pass 1A Quest Log Sweep:
 * All 12 `Hunt:` board grinds, 9 flat kill-count NPC bounties, the forced Valenhold arrival/tour rail,
 * and the 5 basic tutorial-repeat skill chores live cleanly on the Town Task Boards instead of cluttering
 * NPCs or the Quest Journal. Kept in QUEST_DEFINITIONS only for backward-safe legacy save loading.
 */
export const RETIRED_QUEST_IDS: ReadonlySet<string> = new Set([
  // 12 Hunt quests (now Local Requests & Daily Contracts on Town Task Boards)
  'quest_side_meadow_slime_cull',
  'quest_side_boar_tusk_bounty',
  'quest_side_briarwood_purge',
  'quest_side_goblin_warfront_cull',
  'quest_side_catacomb_crusade',
  'quest_hunt_mirrorlake_haul',
  'quest_hunt_ironpeak_depths',
  'quest_hunt_dunes_mirage',
  'quest_hunt_frostpeak_vanguard',
  'quest_hunt_caldera_dominion',
  'quest_hunt_outpost_catacombs',
  'quest_hunt_ruins_citadel',
  // 9 flat 1-2 stage kill/collect NPC quests
  'quest_briar_hunt',
  'quest_goblin_raiders',
  'quest_catacomb_seals',
  'quest_ashen_vanguard',
  'quest_mirage_relics',
  'quest_glacier_shards',
  'quest_caldera_heart',
  'quest_canyon_mirage',
  'quest_glacier_watch',
  // Forced arrival / linear chapter tours (replaced by open Valenhold Pier arrival + Bram's non-quest greeting)
  'quest_msq_01_valenhold_call',
  'quest_msq_02_tools_of_trade',
  'quest_valenhold_grand_tour',
  // 3 basic tutorial-repeat gathering chores (covered by Starfall Tutorial + Local Task Boards)
  'quest_line_and_lure',
  'quest_woodsmans_edge',
  'quest_pick_and_spark'
]);

export function isQuestRetired(questId: string): boolean {
  return RETIRED_QUEST_IDS.has(questId);
}

export const QUEST_LIST: QuestDefinition[] = Object.values(QUEST_DEFINITIONS)
  .filter((q) => !RETIRED_QUEST_IDS.has(q.id))
  .sort((a, b) => a.order - b.order);

/** Only true Quests (excluding Starfall Tutorial & retired quests) award Quest Points. */
export const TOTAL_QUEST_POINTS = QUEST_LIST.reduce(
  (sum, q) => sum + (q.isTutorialQuest || q.isGrindHunt ? 0 : q.questPoints),
  0
);

export function getQuestLength(quest: Pick<QuestDefinition, 'length' | 'stages'>): QuestLength {
  if (quest.length) return quest.length;
  const count = quest.stages.length;
  if (count <= 3) return 'short';
  if (count <= 5) return 'medium';
  return 'long';
}

export function getQuestRegionLabel(quest: Pick<QuestDefinition, 'regionLabel' | 'startZoneId' | 'requirements' | 'isTutorialQuest'>): string {
  if (quest.regionLabel) return quest.regionLabel;
  if (quest.isTutorialQuest) return 'Starfall Archipelago • Onboarding';
  const minLv = quest.requirements?.minLevel ?? 1;
  const z = quest.startZoneId;
  if (z === 'obsidian_caldera' || z === 'caldera_core' || minLv >= 100) return 'Obsidian Caldera • Era 6+';
  if (z === 'frostpeak_summit' || z === 'glacier_ridge' || minLv >= 80) return 'Frostpeak Reaches • Era 5';
  if (
    z === 'sunscorched_dunes' ||
    z === 'oasis_haven' ||
    z === 'oasis_caravanserai' ||
    z === 'oasis_sunforge' ||
    z === 'oasis_spice_hall' ||
    z === 'dune_caravan_road' ||
    z === 'mirage_canyon' ||
    z === 'sunken_obelisk_basin' ||
    z === 'sunspire_approaches' ||
    minLv >= 55
  ) {
    return 'Sunscorched Desert • Era 4';
  }
  if (z === 'ruins' || z === 'ashen_citadel' || minLv >= 38) return 'Ashen Borderlands • Era 3';
  if (
    z === 'goblin_outpost' ||
    z === 'frontier_outpost' ||
    z === 'frontier_outpost_barracks' ||
    z === 'frontier_outpost_smithy' ||
    z === 'frontier_outpost_tavern' ||
    z === 'ironfang_timberlands' ||
    z === 'bonechill_barrows' ||
    z === 'ironfang_fortress' ||
    z === 'sunken_catacombs' ||
    minLv >= 20
  ) {
    return 'Frontier & Crypts • Era 2';
  }
  return 'Heartland Valleys • Era 1';
}

/**
 * Consolidates all internal Starfall Archipelago onboarding segments into ONE single unified
 * "Starfall Awakening" progress summary for the Quest Journal & UI.
 */
export function getStarfallUnifiedProgress(
  player: Pick<PlayerState, 'quests' | 'tutorial'>
): {
  name: string;
  status: QuestStatus;
  completedStages: number;
  totalStages: number;
  completedChapters: number;
  totalChapters: number;
  activeChapter: QuestDefinition | null;
  activeChapterId: string | null;
  activeStage: QuestStageDef | null;
  earnedQp: number;
  totalQp: number;
} {
  const tutQuests = QUEST_LIST.filter((q) => q.isTutorialQuest);
  const totalStages = tutQuests.reduce((sum, q) => sum + q.stages.length, 0);
  const totalChapters = tutQuests.length;
  const totalQp = tutQuests.reduce((sum, q) => sum + q.questPoints, 0);
  let completedStages = 0;
  let completedChapters = 0;
  let earnedQp = 0;
  let activeChapter: QuestDefinition | null = null;
  let activeStage: QuestStageDef | null = null;

  for (const q of tutQuests) {
    const rec = player.quests?.[q.id];
    if (rec?.status === 'completed') {
      completedStages += q.stages.length;
      completedChapters += 1;
      earnedQp += q.questPoints;
    } else if (rec?.status === 'in_progress') {
      completedStages += Math.min(q.stages.length, Math.max(0, rec.stage));
      if (!activeChapter) {
        activeChapter = q;
        activeStage = q.stages[rec.stage] ?? null;
      }
    }
  }

  const allCompleted =
    Boolean(player.tutorial?.completed) ||
    (tutQuests.length > 0 && tutQuests.every((q) => player.quests?.[q.id]?.status === 'completed'));

  if (allCompleted) {
    return {
      name: 'Starfall Awakening',
      status: 'completed',
      completedStages: totalStages,
      totalStages,
      completedChapters: totalChapters,
      totalChapters,
      activeChapter: null,
      activeChapterId: null,
      activeStage: null,
      earnedQp: totalQp,
      totalQp
    };
  }
  const fallbackNext = activeChapter ?? tutQuests.find((q) => player.quests?.[q.id]?.status !== 'completed') ?? null;
  return {
    name: 'Starfall Awakening',
    status: activeChapter || completedStages > 0 ? 'in_progress' : 'not_started',
    completedStages,
    totalStages,
    completedChapters,
    totalChapters,
    activeChapter: fallbackNext,
    activeChapterId: fallbackNext?.id ?? null,
    activeStage,
    earnedQp,
    totalQp
  };
}

/**
 * Returns the player's current active mainland story quest, or null (open OSRS style — no forced MSQ rail).
 */
export function getNextMainStoryQuest(player: Pick<PlayerState, 'quests'>): QuestDefinition | null {
  const mainQuests = QUEST_LIST.filter((q) => q.storyLine === 'main' && !q.isTutorialQuest);
  const active = mainQuests.find((q) => getQuestStatus(player, q.id) === 'in_progress');
  if (active) return active;
  return mainQuests.find((q) => getQuestStatus(player, q.id) === 'not_started') ?? null;
}

/**
 * Returns the player's current active Starfall Archipelago tutorial chapter, or the next unstarted Starfall chapter.
 */
export function getNextTutorialQuest(player: Pick<PlayerState, 'quests'>): QuestDefinition | null {
  const tutorialQuests = QUEST_LIST.filter((q) => q.isTutorialQuest);
  const active = tutorialQuests.find((q) => getQuestStatus(player, q.id) === 'in_progress');
  if (active) return active;
  return tutorialQuests.find((q) => getQuestStatus(player, q.id) === 'not_started') ?? null;
}

const SKILL_DISPLAY_NAMES: Record<SkillKey, string> = {
  combat: 'Combat',
  defense: 'Defense',
  fishing: 'Fishing',
  woodcutting: 'Woodcutting',
  cooking: 'Cooking',
  mining: 'Mining',
  smithing: 'Smithing',
  fletching: 'Fletching',
  crafting: 'Crafting',
  wayfaring: 'Wayfaring',
  farming: 'Farming',
  ranching: 'Ranching',
  slayer: 'Slayer',
  herblore: 'Herblore',
  runecrafting: 'Enchanting'
};

export function getQuestUnlockLabel(unlockId: QuestUnlockId): string {
  return QUEST_UNLOCK_METADATA[unlockId]?.label ?? unlockId;
}

export function getQuestProgress(
  player: Pick<PlayerState, 'quests'>,
  questId: string
): QuestProgressRecord {
  const rec = player.quests?.[questId];
  if (!rec) {
    return { status: 'not_started', stage: 0 };
  }
  return rec;
}

export function getQuestStatus(player: Pick<PlayerState, 'quests'>, questId: string): QuestStatus {
  return player.quests?.[questId]?.status ?? 'not_started';
}

export function getPlayerQuestPoints(player: Pick<PlayerState, 'quests'>): {
  earned: number;
  total: number;
  completedCount: number;
  inProgressCount: number;
  totalCount: number;
} {
  let earned = 0;
  let completedCount = 0;
  let inProgressCount = 0;
  let totalCount = 0;
  for (const q of QUEST_LIST) {
    if (q.isTutorialQuest || q.isGrindHunt) continue;
    totalCount += 1;
    const st = getQuestStatus(player, q.id);
    if (st === 'completed') {
      earned += q.questPoints;
      completedCount += 1;
    } else if (st === 'in_progress') {
      inProgressCount += 1;
    }
  }
  return {
    earned,
    total: TOTAL_QUEST_POINTS,
    completedCount,
    inProgressCount,
    totalCount
  };
}

export function hasQuestUnlock(player: Pick<PlayerState, 'quests'>, unlockId: QuestUnlockId): boolean {
  // Gathering tools are unlocked openly by skill level & gold now that Tutorial Island teaches gathering basics.
  if (unlockId === 'fishing_poles' || unlockId === 'woodcutting_axes' || unlockId === 'mining_picks') {
    return true;
  }
  const quests = player.quests;
  if (!quests) return false;
  for (const [questId, progress] of Object.entries(quests)) {
    if (progress.status !== 'completed') continue;
    const def = QUEST_DEFINITIONS[questId];
    if (def?.rewards.unlocks?.includes(unlockId)) {
      return true;
    }
  }
  return false;
}

export function getRequiredQuestUnlockForTemplate(_templateId: string): QuestUnlockId | null {
  // Standard gathering tools are gated cleanly by skill level + gold rather than retired starter chores.
  return null;
}

export function checkQuestRequirements(
  player: Pick<PlayerState, 'level' | 'skills' | 'quests'> & Partial<Pick<PlayerState, 'subClass'>>,
  quest: QuestDefinition
): { met: boolean; checks: Array<{ label: string; met: boolean }> } {
  const checks: Array<{ label: string; met: boolean }> = [];
  const req = quest.requirements;

  if (req.minLevel && req.minLevel > 1) {
    checks.push({
      label: `Combat Level ${req.minLevel}`,
      met: player.level >= req.minLevel
    });
  }
  if (req.subClass) {
    const subName = SUBCLASS_DEFS[req.subClass]?.name ?? req.subClass;
    checks.push({
      label: `2nd Job: ${subName}`,
      met: player.subClass === req.subClass
    });
  }
  if (req.minQuestPoints && req.minQuestPoints > 0) {
    const qp = getPlayerQuestPoints(player).earned;
    checks.push({
      label: `${req.minQuestPoints} Quest Points`,
      met: qp >= req.minQuestPoints
    });
  }
  if (req.skills) {
    for (const [skillKey, minLvl] of Object.entries(req.skills) as Array<[SkillKey, number]>) {
      const curLvl = player.skills[skillKey]?.level ?? 1;
      checks.push({
        label: `${SKILL_DISPLAY_NAMES[skillKey]} Lv.${minLvl}`,
        met: curLvl >= minLvl
      });
    }
  }
  if (req.completedQuests) {
    for (const preId of req.completedQuests) {
      const preQuest = QUEST_DEFINITIONS[preId];
      checks.push({
        label: `Quest: ${preQuest?.name ?? preId}`,
        met: getQuestStatus(player, preId) === 'completed'
      });
    }
  }

  return {
    met: checks.every((c) => c.met),
    checks
  };
}

export function getOwnedQuestOrBagItemCount(
  player: Pick<PlayerState, 'inventory' | 'questItems'>,
  templateId: string
): number {
  const fromBag = player.inventory.reduce(
    (sum, item) => (item.templateId === templateId ? sum + item.quantity : sum),
    0
  );
  const fromQuest = (player.questItems ?? []).reduce(
    (sum, item) => (item.templateId === templateId || item.id === templateId ? sum + item.quantity : sum),
    0
  );
  return fromBag + fromQuest;
}

export function getStageProgressCounts(
  player: Pick<PlayerState, 'inventory' | 'quests' | 'questItems'> & Partial<Pick<PlayerState, 'townBoard'>>,
  quest: QuestDefinition,
  stageIndex: number
): { current: number; target: number } | null {
  const stage = quest.stages[stageIndex];
  if (!stage) return null;
  const obj = stage.objective;
  const rec = getQuestProgress(player, quest.id);
  if (
    obj.kind === 'kill_monster' ||
    obj.kind === 'gather_fish' ||
    obj.kind === 'chop_tree' ||
    obj.kind === 'cook_recipe' ||
    obj.kind === 'mine_ore' ||
    obj.kind === 'smith_recipe' ||
    obj.kind === 'gather_herb' ||
    obj.kind === 'brew_elixir' ||
    obj.kind === 'craft_rune' ||
    obj.kind === 'craft_item' ||
    obj.kind === 'wayfaring_lap' ||
    obj.kind === 'farm_plant' ||
    obj.kind === 'farm_harvest' ||
    obj.kind === 'ranch_adopt' ||
    obj.kind === 'ranch_feed' ||
    obj.kind === 'upgrade_item' ||
    obj.kind === 'complete_pq' ||
    obj.kind === 'attack_dummy' ||
    obj.kind === 'use_move_ability' ||
    obj.kind === 'hit_combat_ability' ||
    obj.kind === 'spend_sp' ||
    obj.kind === 'spend_ap' ||
    obj.kind === 'gather_essence'
  ) {
    const cur = rec.counters?.[stage.id] ?? 0;
    return { current: Math.min(obj.count, cur), target: obj.count };
  }
  if (obj.kind === 'board_accept') {
    const target = Math.max(1, obj.count ?? 1);
    const cur = Math.max(rec.counters?.[stage.id] ?? 0, countBoardTasksAccepted(player, obj.boardId));
    return { current: Math.min(target, cur), target };
  }
  if (obj.kind === 'board_claim') {
    const target = Math.max(1, obj.count ?? 1);
    const cur = Math.max(rec.counters?.[stage.id] ?? 0, countBoardTasksClaimed(player, obj.boardId));
    return { current: Math.min(target, cur), target };
  }
  if (obj.kind === 'deliver_item') {
    const owned = getOwnedQuestOrBagItemCount(player, obj.itemTemplateId);
    return { current: Math.min(obj.count, owned), target: obj.count };
  }
  return null;
}

export type NpcQuestMarker = 'turnin' | 'available' | 'progress' | null;

export interface NpcQuestMarkerDetail {
  kind: Exclude<NpcQuestMarker, null>;
  storyLine: 'main' | 'hunt' | 'side';
  questId: string;
}

export function getNpcQuestMarkerDetail(
  player: Pick<PlayerState, 'classId' | 'level' | 'skills' | 'quests' | 'inventory' | 'questItems'>,
  npcId: string
): NpcQuestMarkerDetail | null {
  let best: { detail: NpcQuestMarkerDetail; priority: number } | null = null;
  const consider = (kind: Exclude<NpcQuestMarker, null>, quest: QuestDefinition, priority: number): void => {
    if (!best || priority > best.priority) {
      const storyLine: 'main' | 'hunt' | 'side' =
        quest.storyLine === 'main' ? 'main' : quest.isGrindHunt ? 'hunt' : 'side';
      best = { detail: { kind, storyLine, questId: quest.id }, priority };
    }
  };

  for (const quest of QUEST_LIST) {
    const rec = getQuestProgress(player, quest.id);
    const isMain = quest.storyLine === 'main';
    const isHunt = Boolean(quest.isGrindHunt);

    if (rec.status === 'in_progress') {
      const stage = quest.stages[rec.stage];
      if (!stage) continue;
      const obj = stage.objective;
      if (
        (obj.kind === 'talk_npc' || obj.kind === 'dialogue_riddle') &&
        doesQuestNpcMatch(player, obj.npcId, npcId)
      ) {
        consider('turnin', quest, isMain ? 100 : isHunt ? 90 : 88);
      } else if (obj.kind === 'deliver_item' && doesQuestNpcMatch(player, obj.npcId, npcId)) {
        const owned = getOwnedQuestOrBagItemCount(player, obj.itemTemplateId);
        if (owned >= obj.count) {
          consider('turnin', quest, isMain ? 100 : isHunt ? 90 : 88);
        } else {
          consider('progress', quest, isMain ? 35 : 20);
        }
      } else if (doesQuestNpcMatch(player, quest.startNpcId, npcId)) {
        consider('progress', quest, isMain ? 30 : 15);
      }
    } else if (rec.status === 'not_started' && doesQuestNpcMatch(player, quest.startNpcId, npcId)) {
      if (checkQuestRequirements(player, quest).met) {
        consider('available', quest, isMain ? 85 : isHunt ? 65 : 60);
      }
    }
  }

  return best ? (best as { detail: NpcQuestMarkerDetail; priority: number }).detail : null;
}

export function getNpcQuestMarker(
  player: Pick<PlayerState, 'classId' | 'level' | 'skills' | 'quests' | 'inventory' | 'questItems'>,
  npcId: string
): NpcQuestMarker {
  return getNpcQuestMarkerDetail(player, npcId)?.kind ?? null;
}

const STARFALL_MENTOR_NO_SERVICE_IDS = new Set([
  'npc_tut_captain',
  'npc_tut_angler',
  'npc_tut_woodsman',
  'npc_tut_pip',
  'npc_tut_miner',
  'npc_tut_smith',
  'npc_tut_mystic',
  'npc_finn_boathouse',
  'npc_baker_hilda',
  'npc_goblin_snag',
  'npc_herbalist_maren',
  'npc_tavern_chef_garrick'
]);

function getNpcServiceButtonLabel(npc: NpcState): string {
  switch (npc.role) {
    case 'blacksmith':
      return 'Open Starlight Forge (+10)';
    case 'merchant':
      return 'Browse General Store';
    case 'skilling_vendor':
      return 'Browse Outfitter Tools';
    case 'cook':
      return 'Chat with Camp Cook';
    case 'woodsman':
      return 'Chat with Forester';
    case 'miner':
      return 'Browse Quarry Pickaxes & Outfitter';
    case 'pq_guide':
      return 'Open Party Quests & Token Shop';
    case 'healer':
      return 'Restore Full HP & MP';
    case 'banker':
      return 'Open Bank Vault (60 Slots)';
    case 'slayer_master':
      return 'Open Slayer Contracts & Rewards';
    case 'apothecary':
      return 'Brew Elixirs (Herblore Cauldron)';
    case 'explorer':
      return 'Enchant at Arcane Altar';
    case 'exchange_clerk':
      return 'Open Grand Exchange (Player Market)';
    case 'job_instructor':
      return 'View 1st & 2nd Job Paths';
    case 'stylist':
      return 'Open Wardrobe & Titles';
    case 'pet_keeper':
      return 'Open Pet & Mount Sanctuary';
    case 'librarian':
      return 'Open Monster Bestiary & Drop Codex';
    default:
      return 'Continue';
  }
}

/**
 * Checks whether interacting with an NPC should open a Quest Dialogue modal
 * (available quest, active stage turn-in/talk, or quest reminder) before jumping to the NPC's service.
 */
export function buildNpcDialogue(
  player: Pick<PlayerState, 'classId' | 'level' | 'skills' | 'quests' | 'inventory' | 'questItems'> &
    Partial<Pick<PlayerState, 'name' | 'metNpcIds' | 'tutorial' | 'equipment' | 'toolBelt'>>,
  npc: NpcState
): NpcDialoguePayload | null {
  const choices: NpcDialogueChoice[] = [];
  let greeting = npc.dialogue;
  let questBadge: string | undefined;
  let primaryQuestName: string | undefined;
  const heroIdentity = {
    name: player.name ?? 'Adventurer',
    classId: player.classId,
    metNpcIds: player.metNpcIds,
    quests: player.quests,
    tutorial: player.tutorial,
    level: player.level,
    equipment: player.equipment,
    toolBelt: player.toolBelt,
    inventory: player.inventory
  };

  // 1. Active quest stages targeting this NPC (highest priority!)
  for (const quest of QUEST_LIST) {
    const rec = getQuestProgress(player, quest.id);
    if (rec.status !== 'in_progress') continue;
    const stage = quest.stages[rec.stage];
    if (!stage) continue;
    const obj = stage.objective;

    if (obj.kind === 'talk_npc' && doesQuestNpcMatch(player, obj.npcId, npc.id)) {
      const prefix = quest.isTutorialQuest
        ? 'Starfall Trial'
        : quest.storyLine === 'main'
          ? 'Main Story'
          : quest.isGrindHunt
            ? 'Board Task'
            : 'Quest Step';
      const badge = `${prefix} • ${quest.name}`;
      if (!questBadge) {
        questBadge = badge;
        primaryQuestName = quest.name;
        greeting = `Good to see you, ${heroIdentity.name}! Ready to talk about "${quest.name}"?`;
      }
      const conversation = buildQuestStageConversation(
        heroIdentity,
        quest,
        stage,
        rec.stage >= quest.stages.length - 1
      );
      const { continuationConversation, topicContinuations } = getQuestStageContinuation(
        heroIdentity,
        quest.id,
        stage.id,
        conversation
      );
      choices.push({
        id: `adv_${quest.id}_${stage.id}`,
        label: obj.buttonLabel,
        action: 'advance_quest',
        questId: quest.id,
        tone: 'turnin',
        badge,
        conversation,
        continuationConversation,
        topicContinuations
      });
    } else if (obj.kind === 'dialogue_riddle' && doesQuestNpcMatch(player, obj.npcId, npc.id)) {
      const badge = `Quest Choice • ${quest.name}`;
      if (!questBadge) {
        questBadge = badge;
        primaryQuestName = quest.name;
        greeting = obj.prompt;
      }
      for (const opt of obj.options) {
        const needsItem = Boolean(opt.requiredItemId);
        const hasItem = !opt.requiredItemId || getOwnedQuestOrBagItemCount(player, opt.requiredItemId) >= 1;
        const reqTpl = opt.requiredItemId ? ITEM_TEMPLATES[opt.requiredItemId] : undefined;
        choices.push({
          id: `rid_${quest.id}_${stage.id}_${opt.id}`,
          label: opt.label,
          action: 'advance_quest',
          questId: quest.id,
          riddleOptionId: opt.id,
          tone: 'quest',
          badge,
          disabled: needsItem && !hasItem,
          hint: needsItem && !hasItem ? `Requires 1× ${reqTpl?.name ?? opt.requiredItemId} in your Bag` : undefined
        });
      }
    } else if (obj.kind === 'deliver_item' && doesQuestNpcMatch(player, obj.npcId, npc.id)) {
      const owned = getOwnedQuestOrBagItemCount(player, obj.itemTemplateId);
      const ready = owned >= obj.count;
      const prefix = quest.isTutorialQuest
        ? 'Starfall Turn-In'
        : quest.storyLine === 'main'
          ? 'Main Story Turn-In'
          : 'Quest Turn-In';
      const badge = `${prefix} • ${quest.name}`;
      if (!questBadge) {
        questBadge = badge;
        primaryQuestName = quest.name;
        greeting = ready
          ? `Looks like you've got everything ready for "${quest.name}", ${heroIdentity.name}!`
          : obj.missingHint;
      }
      const conversation = ready
        ? buildQuestStageConversation(heroIdentity, quest, stage, rec.stage >= quest.stages.length - 1)
        : undefined;
      const continuation = conversation
        ? getQuestStageContinuation(heroIdentity, quest.id, stage.id, conversation)
        : undefined;
      choices.push({
        id: `del_${quest.id}_${stage.id}`,
        label: obj.buttonLabel,
        action: 'advance_quest',
        questId: quest.id,
        tone: 'turnin',
        badge,
        disabled: !ready,
        hint: ready ? undefined : obj.missingHint,
        conversation,
        continuationConversation: continuation?.continuationConversation,
        topicContinuations: continuation?.topicContinuations
      });
    }
  }

  // 2. Unstarted eligible quests offered by this NPC (skip locked quests so normal NPC services stay 1-tap!)
  for (const quest of QUEST_LIST) {
    const rec = getQuestProgress(player, quest.id);
    if (rec.status !== 'not_started' || !doesQuestNpcMatch(player, quest.startNpcId, npc.id)) continue;
    const reqCheck = checkQuestRequirements(player, quest);
    if (!reqCheck.met) continue;

    const prefix = quest.isTutorialQuest
      ? 'Starfall Trial'
      : quest.storyLine === 'main'
        ? 'Main Story'
        : quest.isGrindHunt
          ? 'Board Task'
          : 'New Quest';
    const qpSuffix = quest.isTutorialQuest || quest.isGrindHunt ? '' : ` (${quest.questPoints} QP)`;
    const badge = `${prefix} • ${quest.name}${qpSuffix}`;
    if (!questBadge) {
      questBadge = badge;
      primaryQuestName = quest.name;
      greeting = quest.acceptDialogue.greeting;
    }

    const conversation = buildQuestAcceptConversation(heroIdentity, quest);
    const { continuationConversation, topicContinuations } = getQuestAcceptContinuation(
      heroIdentity,
      quest.id,
      conversation
    );
    choices.push({
      id: `acc_${quest.id}`,
      label: getQuestOfferPromptLabel(quest, false),
      action: 'accept_quest',
      questId: quest.id,
      tone: 'quest',
      badge,
      disabled: false,
      conversation,
      continuationConversation,
      topicContinuations,
      isTutorialChoice: Boolean(quest.isTutorialQuest)
    });
  }

  // 3. In-progress quest check-in conversation for quests started by this NPC OR where this NPC already finished an earlier stage
  for (const quest of QUEST_LIST) {
    const rec = getQuestProgress(player, quest.id);
    if (rec.status !== 'in_progress') continue;
    const isStarter = doesQuestNpcMatch(player, quest.startNpcId, npc.id);
    const helpedEarlier =
      !isStarter &&
      quest.stages.slice(0, rec.stage).some((prev) => {
        const po = prev.objective;
        return (
          (po.kind === 'talk_npc' || po.kind === 'deliver_item' || po.kind === 'dialogue_riddle') &&
          doesQuestNpcMatch(player, po.npcId, npc.id)
        );
      });
    if (!isStarter && !helpedEarlier) continue;

    const stage = quest.stages[rec.stage];
    if (!stage) continue;
    const obj = stage.objective;
    // Skip if already listed as a ready turn-in/talk/riddle button for this same NPC
    if ((obj.kind === 'talk_npc' || obj.kind === 'dialogue_riddle') && doesQuestNpcMatch(player, obj.npcId, npc.id)) continue;
    if (obj.kind === 'deliver_item' && doesQuestNpcMatch(player, obj.npcId, npc.id)) {
      const owned = getOwnedQuestOrBagItemCount(player, obj.itemTemplateId);
      if (owned >= obj.count) continue;
    }

    const counts = getStageProgressCounts(player, quest, rec.stage);
    const progressSuffix = counts ? ` (${counts.current}/${counts.target})` : '';
    const badge = `${quest.isTutorialQuest ? 'Starfall Trial' : quest.storyLine === 'main' ? 'Main Story' : 'In Progress'} • ${quest.name}`;
    const mode = isStarter ? 'giver' : 'past_ally';
    if (!questBadge) {
      questBadge = badge;
      primaryQuestName = quest.name;
      greeting = isStarter
        ? `How goes "${quest.name}", ${heroIdentity.name}? Next step: ${stage.objectiveLabel}${progressSuffix}.`
        : `We've wrapped up our part of "${quest.name}", ${heroIdentity.name}—next up for you: ${stage.objectiveLabel}${progressSuffix}.`;
    }
    choices.push({
      id: `prog_${quest.id}`,
      label: isStarter ? `Ask about ${quest.name}` : `Check in on ${quest.name}`,
      action: 'chat',
      questId: quest.id,
      tone: 'secondary',
      badge,
      hint: `${stage.objectiveLabel}${progressSuffix}`,
      conversation: buildQuestProgressConversation(heroIdentity, quest, stage, progressSuffix, mode)
    });
  }

  const canSkipStarfallViaVoss =
    npc.id === 'npc_tut_harbormaster' &&
    !player.tutorial?.completed &&
    getQuestStatus(player, STARFALL_FINAL_QUEST_ID) !== 'completed';

  // Only intercept with dialogue modal when this NPC has a quest interaction (new quest, turn-in, active reminder, or Voss early ferry skip)
  if (choices.length === 0 && !questBadge && !canSkipStarfallViaVoss) {
    return null;
  }
  if (canSkipStarfallViaVoss && !questBadge) {
    questBadge = 'Starfall Harbor Passage';
  }

  let introBeats = getNpcFirstMeetingBeats(heroIdentity, npc.id);
  const chatBeats = getNpcCasualChatBeats(heroIdentity, npc.id);

  // If this is a first meeting AND the hero already has a ready active quest step/turn-in OR an
  // eligible new quest with this NPC, weave the primary quest reply directly into the opening intro
  // beat so it flows as ONE unbroken conversation (while keeping casual intro replies right below
  // that feed into topic-aware continuations if the hero chats first!).
  if (introBeats && introBeats.length > 0) {
    const readyQuestSteps = choices.filter((ch) => ch.action === 'advance_quest' && !ch.disabled);
    const availableQuests = choices.filter((ch) => ch.action === 'accept_quest' && !ch.disabled);

    if (readyQuestSteps.length > 0) {
      const firstBeat = { ...introBeats[0] };
      const existingReplies = firstBeat.replies ? [...firstBeat.replies] : [];
      const questReplies = readyQuestSteps.slice(0, 2).map((ch) => {
        const linkedQuest = ch.questId ? QUEST_DEFINITIONS[ch.questId] : undefined;
        const firstScriptSpeaker = (ch.continuationConversation ?? ch.conversation)?.[0]?.speaker;
        const bridgeLine =
          linkedQuest && firstScriptSpeaker !== 'player'
            ? buildStageFirstMeetingBridgeLine(heroIdentity, linkedQuest, npc, firstBeat.text)
            : '';
        return {
          id: `intro_chain_${ch.id}`,
          label: ch.label.replace(/^\[[^\]]+\]\s*/, '').trim() || ch.label,
          playerLine: bridgeLine,
          npcReaction: '',
          followUpChoiceId: ch.id,
          tone: 'turnin' as const,
          badge: ch.badge?.startsWith('Starfall')
            ? 'Starfall Trial'
            : ch.badge?.startsWith('Main Story')
              ? 'Main Story'
              : 'Quest'
        };
      });
      // Keep up to 1–2 warm intro replies beneath so the reply stack fits cleanly on phone screens
      const maxCasualReplies = Math.max(1, 3 - questReplies.length);
      firstBeat.replies = [...questReplies, ...existingReplies.slice(0, maxCasualReplies)];
      introBeats = [firstBeat, ...introBeats.slice(1)];
    } else if (availableQuests.length > 0) {
      const primaryOffer = availableQuests[0];
      const primaryQuest = primaryOffer.questId ? QUEST_DEFINITIONS[primaryOffer.questId] : undefined;
      const firstBeat = { ...introBeats[0] };
      const existingReplies = firstBeat.replies ? [...firstBeat.replies] : [];
      const offerReply = {
        id: `intro_chain_${primaryOffer.id}`,
        label: primaryQuest ? getQuestOfferPromptLabel(primaryQuest, true) : primaryOffer.label,
        playerLine: primaryQuest
          ? buildQuestFirstMeetingBridgeLine(heroIdentity, primaryQuest, npc, firstBeat.text)
          : '',
        npcReaction: '',
        followUpChoiceId: primaryOffer.id,
        tone: 'quest' as const,
        badge: primaryOffer.badge?.startsWith('Starfall')
          ? 'Starfall Trial'
          : primaryOffer.badge?.startsWith('Main Story')
            ? 'Main Story'
            : 'New Quest'
      };
      firstBeat.replies = [offerReply, ...existingReplies.slice(0, 2)];
      introBeats = [firstBeat, ...introBeats.slice(1)];
    }
  }

  // Offer immediate access to the NPC's normal shop/forge/healer/PQ/job service (skip for dedicated Starfall quest mentors)
  if (!STARFALL_MENTOR_NO_SERVICE_IDS.has(npc.id)) {
    choices.push({
      id: `svc_${npc.id}`,
      label: getNpcServiceButtonLabel(npc),
      action: 'open_service',
      tone: 'primary'
    });
  }
  if (chatBeats && chatBeats.length > 0) {
    const shortNpcName =
      npc.name
        .split('(')[0]
        .split(/\s+the\s+/i)[0]
        .replace(
          /^(Sister|Brother|Vaultkeeper|Clerk|Sir|Dame|Lady|Lord|Archmage|Huntmaster|Slayer\s+Master|Master|Captain|Keeper|Stylist|Librarian|Archivist|Angler|Woodsman|Forester|Miner|Quartermaster|Blacksmith|Elder|Old|Apprentice|Mystic|Harbormaster|Dockhand|Prospector|Shopkeeper|Baker|Miller|Scout|Ranger|Warden|Herbalist|Nomad\s+Sage|Frostwarden)\s+/i,
          ''
        )
        .trim()
        .split(/\s+/)[0] || npc.name;
    choices.push({
      id: `chat_${npc.id}`,
      label: `Chat with ${shortNpcName}`,
      action: 'chat',
      tone: 'secondary',
      conversation: chatBeats
    });
  }
  if (canSkipStarfallViaVoss) {
    choices.push({
      id: 'tutorial_skip',
      label: 'Skip Starfall Isle — Sail straight to Valenhold',
      action: 'tutorial_skip',
      tone: 'secondary',
      hint: 'Skip remaining Starfall trials and arrive in Valenhold with starter armor & Q/E supplies.'
    });
  }
  choices.push({
    id: 'close',
    label: 'Maybe later',
    action: 'close',
    tone: 'secondary'
  });

  return {
    npc,
    greeting,
    afterIntroGreeting: getNpcAfterIntroGreeting(heroIdentity, npc.id, primaryQuestName),
    questBadge,
    choices,
    introBeats,
    chatBeats,
    isFirstMeeting: Boolean(introBeats && introBeats.length > 0)
  };
}

export type QuestWorldEvent =
  | { kind: 'monster_kill'; monsterTemplateId: string; zoneId: string }
  | { kind: 'fish_caught'; fishTemplateId: string; zoneId: string }
  | { kind: 'tree_chopped'; logTemplateId: string; zoneId: string }
  | { kind: 'recipe_cooked'; recipeId: string; outputTemplateId: string }
  | { kind: 'ore_mined'; oreTemplateId: string; zoneId: string }
  | { kind: 'item_smithed'; recipeId: string; outputTemplateId: string }
  | { kind: 'herb_gathered'; herbTemplateId: string; zoneId: string }
  | { kind: 'elixir_brewed'; recipeId: string; outputTemplateId: string }
  | { kind: 'rune_crafted'; recipeId: string; outputTemplateId: string }
  | { kind: 'zone_entered'; zoneId: string }
  | { kind: 'item_upgraded'; itemTemplateId: string; newLevel: number }
  | { kind: 'pq_completed'; pqId: string }
  | { kind: 'item_equipped'; itemTemplateId: string; viaToolBelt?: boolean }
  | { kind: 'dummy_attacked' }
  | { kind: 'move_ability_used'; spellId?: string }
  | { kind: 'combat_ability_hit'; spellId?: string }
  | { kind: 'sp_spent' }
  | { kind: 'ap_spent' }
  | { kind: 'skill_guide_opened' }
  | { kind: 'world_map_opened' }
  | { kind: 'pouch_tab_opened' }
  | { kind: 'tool_belt_tab_opened' }
  | { kind: 'quest_journal_opened' }
  | { kind: 'quick_consumable_bound'; itemTemplateId: string }
  | { kind: 'item_used'; itemTemplateId: string }
  | { kind: 'essence_gathered'; essenceTemplateId: string; zoneId: string }
  | { kind: 'item_sold'; itemTemplateId: string; goldEarned: number }
  | { kind: 'item_bought'; itemTemplateId: string; goldSpent: number }
  | { kind: 'prop_interacted'; propId: string }
  | { kind: 'board_accept'; boardId: string; contractId: string }
  | { kind: 'board_claim'; boardId: string; contractId: string }
  | { kind: 'item_crafted'; recipeId: string; outputTemplateId: string }
  | { kind: 'wayfaring_lap_completed'; zoneId: string }
  | { kind: 'farm_planted'; seedTemplateId: string }
  | { kind: 'farm_harvested'; cropTemplateId: string }
  | { kind: 'ranch_adopted'; animalId: string }
  | { kind: 'ranch_fed'; animalId: string };

/**
 * Pure event-driven progression hook designed to scale cleanly to 100+ quests:
 * iterates ONLY over the player's currently `in_progress` quests (`O(active)`).
 */
export function applyQuestEvent(
  player: PlayerState,
  event: QuestWorldEvent
): {
  changed: boolean;
  toasts: Array<{ text: string; tone: 'info' | 'success' }>;
} {
  const quests = player.quests;
  if (!quests) return { changed: false, toasts: [] };

  let changed = false;
  const toasts: Array<{ text: string; tone: 'info' | 'success' }> = [];

  for (const [questId, rec] of Object.entries(quests)) {
    if (rec.status !== 'in_progress') continue;
    const def = QUEST_DEFINITIONS[questId];
    if (!def) continue;
    const stage = def.stages[rec.stage];
    if (!stage) continue;

    const obj = stage.objective;
    let matched = false;
    let targetCount = 1;
    let targetLabel = '';

    if (event.kind === 'monster_kill' && obj.kind === 'kill_monster') {
      const monOk = !obj.monsterTemplateId || obj.monsterTemplateId === event.monsterTemplateId;
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (monOk && zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'fish_caught' && obj.kind === 'gather_fish') {
      const fishOk = !obj.fishTemplateId || obj.fishTemplateId === event.fishTemplateId;
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (fishOk && zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'tree_chopped' && obj.kind === 'chop_tree') {
      const logOk = !obj.logTemplateId || obj.logTemplateId === event.logTemplateId;
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (logOk && zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'recipe_cooked' && obj.kind === 'cook_recipe') {
      const recOk = !obj.recipeId || obj.recipeId === event.recipeId;
      const outOk = !obj.outputTemplateId || obj.outputTemplateId === event.outputTemplateId;
      if (recOk && outOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'ore_mined' && obj.kind === 'mine_ore') {
      const oreOk = !obj.oreTemplateId || obj.oreTemplateId === event.oreTemplateId;
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (oreOk && zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'item_smithed' && obj.kind === 'smith_recipe') {
      const recOk = !obj.recipeId || obj.recipeId === event.recipeId;
      const anyRecOk = !obj.recipeIds || obj.recipeIds.includes(event.recipeId);
      const outOk = !obj.outputTemplateId || obj.outputTemplateId === event.outputTemplateId;
      const outClass = event.outputTemplateId ? ITEM_TEMPLATES[event.outputTemplateId]?.classRestriction : undefined;
      const classOk = !obj.matchPlayerClass || !outClass || outClass === player.classId;
      if (recOk && anyRecOk && outOk && classOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'herb_gathered' && obj.kind === 'gather_herb') {
      const herbOk = !obj.herbTemplateId || obj.herbTemplateId === event.herbTemplateId;
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (herbOk && zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'elixir_brewed' && obj.kind === 'brew_elixir') {
      const recOk = !obj.recipeId || obj.recipeId === event.recipeId;
      const outOk = !obj.outputTemplateId || obj.outputTemplateId === event.outputTemplateId;
      if (recOk && outOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'rune_crafted' && obj.kind === 'craft_rune') {
      const recOk = !obj.recipeId || obj.recipeId === event.recipeId;
      const outOk = !obj.outputTemplateId || obj.outputTemplateId === event.outputTemplateId;
      if (recOk && outOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'item_crafted' && obj.kind === 'craft_item') {
      const recOk = !obj.recipeId || obj.recipeId === event.recipeId;
      const outOk = !obj.outputTemplateId || obj.outputTemplateId === event.outputTemplateId;
      if (recOk && outOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'wayfaring_lap_completed' && obj.kind === 'wayfaring_lap') {
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'farm_planted' && obj.kind === 'farm_plant') {
      const seedOk = !obj.seedTemplateId || obj.seedTemplateId === event.seedTemplateId;
      if (seedOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'farm_harvested' && obj.kind === 'farm_harvest') {
      const cropOk = !obj.cropTemplateId || obj.cropTemplateId === event.cropTemplateId;
      if (cropOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'ranch_adopted' && obj.kind === 'ranch_adopt') {
      const animalOk = !obj.animalId || obj.animalId === event.animalId;
      if (animalOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'ranch_fed' && obj.kind === 'ranch_feed') {
      const animalOk = !obj.animalId || obj.animalId === event.animalId;
      if (animalOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'zone_entered' && obj.kind === 'visit_zone') {
      if (obj.zoneId === event.zoneId) {
        matched = true;
        targetCount = 1;
        targetLabel = obj.zoneName;
      }
    } else if (event.kind === 'item_upgraded' && obj.kind === 'upgrade_item') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'pq_completed' && obj.kind === 'complete_pq') {
      const pqOk = !obj.pqId || obj.pqId === event.pqId;
      if (pqOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'item_equipped' && obj.kind === 'equip_item') {
      const singleOk = !obj.itemTemplateId || obj.itemTemplateId === event.itemTemplateId;
      const multiOk = !obj.itemTemplateIds || obj.itemTemplateIds.includes(event.itemTemplateId);
      const beltOk = !obj.requireToolBelt || Boolean(event.viaToolBelt);
      const eqClass = ITEM_TEMPLATES[event.itemTemplateId]?.classRestriction;
      const classOk = !obj.matchPlayerClass || !eqClass || eqClass === player.classId;
      if (singleOk && multiOk && beltOk && classOk) {
        matched = true;
        targetCount = 1;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'dummy_attacked' && obj.kind === 'attack_dummy') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'move_ability_used' && obj.kind === 'use_move_ability') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'combat_ability_hit' && obj.kind === 'hit_combat_ability') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'sp_spent' && obj.kind === 'spend_sp') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'ap_spent' && obj.kind === 'spend_ap') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'skill_guide_opened' && obj.kind === 'open_skill_guide') {
      matched = true;
      targetCount = 1;
      targetLabel = obj.targetName;
    } else if (event.kind === 'world_map_opened' && obj.kind === 'open_world_map') {
      matched = true;
      targetCount = 1;
      targetLabel = obj.targetName;
    } else if (event.kind === 'pouch_tab_opened' && obj.kind === 'open_pouch_tab') {
      matched = true;
      targetCount = 1;
      targetLabel = obj.targetName;
    } else if (event.kind === 'tool_belt_tab_opened' && obj.kind === 'open_tool_belt_tab') {
      matched = true;
      targetCount = 1;
      targetLabel = obj.targetName;
    } else if (event.kind === 'quest_journal_opened' && obj.kind === 'open_quest_journal') {
      matched = true;
      targetCount = 1;
      targetLabel = obj.targetName;
    } else if (event.kind === 'quick_consumable_bound' && obj.kind === 'bind_quick_consumable') {
      const singleOk = !obj.itemTemplateId || obj.itemTemplateId === event.itemTemplateId;
      const multiOk = !obj.itemTemplateIds || obj.itemTemplateIds.includes(event.itemTemplateId);
      if (singleOk && multiOk) {
        matched = true;
        targetCount = 1;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'item_used' && obj.kind === 'use_item') {
      const singleOk = !obj.itemTemplateId || obj.itemTemplateId === event.itemTemplateId;
      const multiOk = !obj.itemTemplateIds || obj.itemTemplateIds.includes(event.itemTemplateId);
      if (singleOk && multiOk) {
        matched = true;
        targetCount = 1;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'essence_gathered' && obj.kind === 'gather_essence') {
      const essOk = !obj.essenceTemplateId || obj.essenceTemplateId === event.essenceTemplateId;
      const zoneOk = !obj.zoneId || obj.zoneId === event.zoneId;
      if (essOk && zoneOk) {
        matched = true;
        targetCount = obj.count;
        targetLabel = obj.targetName;
      }
    } else if (event.kind === 'item_sold' && obj.kind === 'sell_item_shop') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'item_bought' && obj.kind === 'buy_item_shop') {
      matched = true;
      targetCount = obj.count;
      targetLabel = obj.targetName;
    } else if (event.kind === 'prop_interacted' && obj.kind === 'inspect_prop') {
      if (obj.propId === event.propId) {
        matched = true;
        targetCount = 1;
        targetLabel = obj.targetName;
      }
    }
    let explicitNextVal: number | null = null;
    if (event.kind === 'board_accept' && obj.kind === 'board_accept') {
      const boardOk = !obj.boardId || obj.boardId === event.boardId;
      if (boardOk) {
        matched = true;
        targetCount = Math.max(1, obj.count ?? 1);
        targetLabel = obj.targetName;
        explicitNextVal = Math.max(1, countBoardTasksAccepted(player, obj.boardId));
      }
    } else if (event.kind === 'board_claim' && obj.kind === 'board_claim') {
      const boardOk = !obj.boardId || obj.boardId === event.boardId;
      if (boardOk) {
        matched = true;
        targetCount = Math.max(1, obj.count ?? 1);
        targetLabel = obj.targetName;
        explicitNextVal = Math.max(1, countBoardTasksClaimed(player, obj.boardId));
      }
    }

    if (!matched) continue;

    if (!rec.counters) rec.counters = {};
    const nextVal = Math.min(
      targetCount,
      explicitNextVal !== null ? explicitNextVal : (rec.counters[stage.id] ?? 0) + 1
    );
    rec.counters[stage.id] = nextVal;
    changed = true;

    if (nextVal >= targetCount && rec.stage + 1 < def.stages.length) {
      rec.stage += 1;
      const nextStage = def.stages[rec.stage];
      toasts.push({
        text: `Quest Updated (${def.name}): ${nextStage.objectiveLabel}`,
        tone: 'success'
      });
    } else {
      toasts.push({
        text: `${def.name}: ${targetLabel} (${nextVal}/${targetCount})`,
        tone: 'info'
      });
    }
  }

  return { changed, toasts };
}
