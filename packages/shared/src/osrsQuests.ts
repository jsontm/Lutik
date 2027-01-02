import type { PlayerSkills, QuestPropVisualKind } from './types.js';

export interface QuestPropHook {
  questId: string;
  stageId: string;
  /** Optional item templateId required in backpack, pouch, or questItems */
  requiredItemId?: string;
  /** Quantity of requiredItemId needed (defaults to 1) */
  requiredItemQty?: number;
  /** Optional second required item (e.g. casting mold needing Copper Ore + Oak Log) */
  secondaryItemId?: string;
  secondaryItemQty?: number;
  /** Consume required items upon successful interaction */
  consumeItems?: boolean;
  /** Optional skill level requirement for the story moment */
  reqSkill?: keyof PlayerSkills;
  reqSkillLevel?: number;
  /** Optional quest/bag item granted on interaction */
  grantItemId?: string;
  grantItemQty?: number;
  /** Optional persistent flag toggled on PlayerState.questFlags */
  setFlag?: string;
  /** Floating world effect text & color */
  effectText: string;
  effectColor: string;
  /** Feedback toast shown to the player */
  toastText: string;
  /** Missing requirement hint shown when player tries without needed item/skill */
  missingHint?: string;
}

export interface QuestWorldPropDef {
  id: string;
  zoneId: string;
  x: number;
  y: number;
  name: string;
  visualKind: QuestPropVisualKind;
  /** Flavor text when anyone examines this object outside of an active quest hook */
  examineText: string;
  /** Optional persistent questFlag that changes the prop's visual stateTag */
  stateFlag?: string;
  stateTagWhenSet?: 'lit' | 'repaired' | 'opened';
  /** Quest hooks triggered when interacting while on a matching active quest stage */
  hooks: QuestPropHook[];
}

/**
 * Interactive OSRS-style storytelling world props placed across Heartland towns,
 * interiors, and wild landmarks. Every prop can be examined anytime for flavor text
 * and triggers handcrafted story actions, item uses, or clue discoveries during quests.
 */
export const QUEST_WORLD_PROPS: ReadonlyArray<QuestWorldPropDef> = [
  // === Quest 1: The Missing Grain Ledger (Old Millhouse Interior) ===
  {
    id: 'prop_mill_torn_sacks',
    zoneId: 'meadows_old_mill',
    x: 4,
    y: 4,
    name: 'Torn Flour Sacks',
    visualKind: 'flour_sacks',
    examineText: 'Heavy burlap sacks of Valenhold wheat flour. One has been ripped open from the side, spilling white dust across the boards.',
    hooks: [
      {
        questId: 'quest_osrs_missing_grain_ledger',
        stageId: 'search_mill_sacks',
        grantItemId: 'quest_item_dyed_scrap',
        grantItemQty: 1,
        effectText: 'CLUE FOUND!',
        effectColor: '#fde047',
        toastText: 'You dig through the spilled flour and pull out a Torn Green Hood Scrap! Someone small was sneaking around outside the mill.'
      }
    ]
  },
  {
    id: 'prop_mill_loose_board',
    zoneId: 'meadows_old_mill',
    x: 11,
    y: 5,
    name: 'Loose Oak Floorboard',
    visualKind: 'loose_board',
    examineText: 'A creaky floorboard near the east grain hopper. Scuff marks and floury fingerprints line the seam.',
    stateFlag: 'mill_board_opened',
    stateTagWhenSet: 'opened',
    hooks: [
      {
        questId: 'quest_osrs_missing_grain_ledger',
        stageId: 'recover_ledger',
        grantItemId: 'quest_item_grain_ledger',
        grantItemQty: 1,
        setFlag: 'mill_board_opened',
        effectText: 'LEDGER FOUND!',
        effectColor: '#fde047',
        toastText: "You pry up the loose oak board and recover Hilda's Royal Grain Ledger—dusted with flour, but every page intact!"
      }
    ]
  },

  // === Quest 2: Whispers in the Stacks (Library -> Royal Bank -> Whisperwood) ===
  {
    id: 'prop_library_eastern_stacks',
    zoneId: 'valenhold_library',
    x: 12,
    y: 3,
    name: 'Eastern Archive Stacks',
    visualKind: 'archive_shelf',
    examineText: 'Towering oak shelves packed with centuries-old Valenhold charters, tax rolls, and brass-clasped codices.',
    hooks: [
      {
        questId: 'quest_osrs_whispers_in_stacks',
        stageId: 'search_library_stacks',
        grantItemId: 'quest_item_cipher_page',
        grantItemQty: 1,
        effectText: 'CIPHER FOUND!',
        effectColor: '#93c5fd',
        toastText: 'Tucked behind a dusty tax charter, you discover a Torn Founder’s Cipher! Bring it back to Archivist Aldous.'
      }
    ]
  },
  {
    id: 'prop_bank_manifest',
    zoneId: 'valenhold_bank',
    x: 3,
    y: 7,
    name: 'Royal Vault Manifest Desk',
    visualKind: 'ledger_book',
    examineText: 'An iron-bound treasury ledger chained to the west marble desk, recording Valenhold vaults back to the city’s founding.',
    hooks: [
      {
        questId: 'quest_osrs_whispers_in_stacks',
        stageId: 'inspect_bank_manifest',
        effectText: 'NOTE DECODED!',
        effectColor: '#fde047',
        toastText: 'Inside the back margin, a faded ink entry reads: "Signet buried beneath the carved hollow stump across the Whisperwood stream."'
      }
    ]
  },
  {
    id: 'prop_whisperwood_hollow_stump',
    zoneId: 'whisperwood',
    x: 48,
    y: 28,
    name: 'Mossy Carved Stump',
    visualKind: 'hollow_stump',
    examineText: 'An ancient oak stump etched with the faded crest of Valenhold’s founders. Its center is hollowed out beneath thick moss.',
    stateFlag: 'whisperwood_stump_opened',
    stateTagWhenSet: 'opened',
    hooks: [
      {
        questId: 'quest_osrs_whispers_in_stacks',
        stageId: 'search_hollow_stump',
        grantItemId: 'quest_item_founders_signet',
        grantItemQty: 1,
        setFlag: 'whisperwood_stump_opened',
        effectText: 'SIGNET FOUND!',
        effectColor: '#fde047',
        toastText: "Beneath the moss inside the stump rests a waxed pouch containing the Valenhold Founder's Signet!"
      }
    ]
  },

  // === Quest 3: The Silent Bell of Mirrorlake (Forge -> Mirrorlake Pier) ===
  {
    id: 'prop_forge_ledger',
    zoneId: 'valenhold_forge',
    x: 7,
    y: 4,
    name: "Orin's Foundry Blueprints",
    visualKind: 'ledger_book',
    examineText: 'Chalk-dusted vellum schematics pinned beside the coal bins—detailing sword temper curves, bronze alloys, and Mirrorlake’s fog-bell bell-casting ratios.',
    hooks: [
      {
        questId: 'quest_osrs_silent_bell',
        stageId: 'read_forge_blueprints',
        effectText: 'SPECS STUDIED!',
        effectColor: '#fbbf24',
        toastText: 'Orin’s notes specify 2× Copper Ore and 1× Oak Log poured into his Bell Casting Mold beside the quench trough!'
      }
    ]
  },
  {
    id: 'prop_forge_quench_mold',
    zoneId: 'valenhold_forge',
    x: 13,
    y: 6,
    name: 'Bell Casting Mold',
    visualKind: 'casting_mold',
    examineText: 'A heavy sand-cast iron mold positioned beside the quench trough for pouring resonant bronze bell clappers.',
    hooks: [
      {
        questId: 'quest_osrs_silent_bell',
        stageId: 'cast_bell_clapper',
        requiredItemId: 'copper_ore',
        requiredItemQty: 2,
        secondaryItemId: 'oak_log',
        secondaryItemQty: 1,
        consumeItems: true,
        grantItemId: 'quest_item_bell_clapper',
        grantItemQty: 1,
        effectText: 'CLAPPER CAST!',
        effectColor: '#fb923c',
        toastText: 'Molten bronze hisses in the quench trough—you pull out a gleaming Tempered Bell Clapper! Mount it on Mirrorlake Pier’s fog-bell.',
        missingHint: 'You need 2× Copper Ore and 1× Oak Log in your bag or pouches to cast the Tempered Bell Clapper.'
      }
    ]
  },
  {
    id: 'prop_mirrorlake_bell',
    zoneId: 'mirrorlake',
    x: 24,
    y: 18,
    name: 'Mirrorlake Fog-Bell',
    visualKind: 'pier_bell',
    examineText: 'A weathered bronze fog-bell hanging above the East Pier timber post. Its iron tongue snapped off in last winter’s gale.',
    stateFlag: 'mirrorlake_bell_repaired',
    stateTagWhenSet: 'repaired',
    hooks: [
      {
        questId: 'quest_osrs_silent_bell',
        stageId: 'mount_pier_bell',
        requiredItemId: 'quest_item_bell_clapper',
        requiredItemQty: 1,
        consumeItems: true,
        setFlag: 'mirrorlake_bell_repaired',
        effectText: 'BONG!!',
        effectColor: '#fde047',
        toastText: 'You bolt the Tempered Bell Clapper into place and tug the rope—a deep golden chime rolls clear across Mirrorlake! Tell Net-Mender Finn inside the Boathouse.',
        missingHint: 'You need the Tempered Bell Clapper cast at Orin’s Foundry to repair Mirrorlake’s Fog-Bell.'
      }
    ]
  },

  // === Quest 4: Shadow of the Briar (Sanctuary Apothecary -> Briarwood Ruined Chapel) ===
  {
    id: 'prop_sanctuary_mortar',
    zoneId: 'valenhold_sanctuary',
    x: 3,
    y: 5,
    name: 'Consecrated Herbal Mortar',
    visualKind: 'herbal_mortar',
    examineText: 'A pale marble mortar etched with sanctuary wards, stained golden-green from crushing luminous Sunleaf petals.',
    hooks: [
      {
        questId: 'quest_osrs_shadow_of_briar',
        stageId: 'brew_sunleaf_oil',
        requiredItemId: 'sunleaf_herb',
        requiredItemQty: 1,
        consumeItems: true,
        grantItemId: 'quest_item_sunleaf_oil',
        grantItemQty: 1,
        effectText: 'OIL BLESSED!',
        effectColor: '#4ade80',
        toastText: 'You grind the Sunleaf Herb with blessed spring water into a vial of Consecrated Sunleaf Oil! Bring it to Orin in the Foundry to coat a silvered stake.',
        missingHint: 'Bring 1× Sunleaf Herb (foraged by Whispering Meadows or Valenhold waterbanks) to compound the Consecrated Sunleaf Oil.'
      }
    ]
  },
  {
    id: 'prop_chapel_ward_brazier',
    zoneId: 'briarwood_chapel',
    x: 7,
    y: 6,
    name: 'Ancient Ward Brazier',
    visualKind: 'ward_brazier',
    examineText: 'A tarnished brass sanctuary brazier standing cold in the center aisle. Cold violet mist clings to the chapel altar north of it.',
    stateFlag: 'chapel_brazier_lit',
    stateTagWhenSet: 'lit',
    hooks: [
      {
        questId: 'quest_osrs_shadow_of_briar',
        stageId: 'light_chapel_brazier',
        requiredItemId: 'oak_log',
        requiredItemQty: 1,
        consumeItems: true,
        setFlag: 'chapel_brazier_lit',
        effectText: 'WARD LIT!',
        effectColor: '#fbbf24',
        toastText: 'Golden ward-fire roars to life, burning away Lord Malrik’s shadow veil! Strike down the Briar Wraith with your Silvered Stake!',
        missingHint: 'Bring 1× Oak Log in your bag or Timber Harness to kindle the Ancient Ward Brazier.'
      }
    ]
  },
  {
    id: 'prop_chapel_reliquary',
    zoneId: 'briarwood_chapel',
    x: 7,
    y: 2,
    name: 'Cracked Silver Reliquary',
    visualKind: 'reliquary',
    examineText: 'A moss-draped stone altar reliquary engraved with the ancient wardens of Briarwood.',
    stateFlag: 'chapel_reliquary_opened',
    stateTagWhenSet: 'opened',
    hooks: [
      {
        questId: 'quest_osrs_shadow_of_briar',
        stageId: 'claim_chapel_reliquary',
        grantItemId: 'quest_item_wraith_signet',
        grantItemQty: 1,
        setFlag: 'chapel_reliquary_opened',
        effectText: 'RELIC CLAIMED!',
        effectColor: '#c084fc',
        toastText: "Inside the reliquary you recover Malrik's Shattered Signet. Return it to Herbalist Maren in Valenhold's Sanctuary Apothecary!"
      }
    ]
  }
];

export const QUEST_WORLD_PROP_BY_ID: Record<string, QuestWorldPropDef> = Object.fromEntries(
  QUEST_WORLD_PROPS.map((p) => [p.id, p])
);

const EMPTY_QUEST_PROPS: readonly QuestWorldPropDef[] = [];
const QUEST_WORLD_PROPS_BY_ZONE: Record<string, QuestWorldPropDef[]> = {};
for (const p of QUEST_WORLD_PROPS) {
  (QUEST_WORLD_PROPS_BY_ZONE[p.zoneId] ??= []).push(p);
}

export function getQuestWorldPropsForZone(zoneId: string): readonly QuestWorldPropDef[] {
  return QUEST_WORLD_PROPS_BY_ZONE[zoneId] ?? EMPTY_QUEST_PROPS;
}
