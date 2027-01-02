import {
  addToResourcePouch,
  computePlayerStats,
  createItemInstance,
  createNewPlayer,
  ensureTownBoardState,
  GameWorld,
  generateId,
  getToolBeltSlotForTemplate,
  getTotalEarnedAp,
  getTotalEarnedSp,
  getTotalSpentAp,
  getTotalSpentSp,
  getZoneBlueprintById,
  ITEM_TEMPLATES,
  makeBoardTrackId,
  makeTownBoardContractKey,
  MOUNT_LIST,
  normalizeActionBars,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  PET_LIST,
  QUEST_DEFINITIONS,
  setTrackedQuestIds,
  skillXpForNext,
  SLAYER_TRACK_ID,
  STARTER_MAIN_STORY_QUEST_ID,
  xpForNextLevel,
  type CharacterSlotSummary,
  type CharacterStore,
  type ClassId,
  type EquipSlot,
  type ItemInstance,
  type JobTier,
  type PlayerState,
  type Rarity,
  type SkillKey,
  type SubClassId
} from '@lutik/shared';
import type { ActiveAccountSession } from './accountClient';
import type { LocalNetworkTransport } from './network';

const PLAYTEST_ACCOUNT_ID = 'playtest_slice1_account';
const PLAYTEST_STORAGE_KEY = 'lutik_combat_feel_slice1_roster_v17';
const PLAYTEST_MAX_CHARACTER_SLOTS = 15;
export const PLAYTEST_CHAR_XP_MULT = 10;
export const PLAYTEST_SKILL_XP_MULT = 4;

interface PlaytestRosterEntry {
  slotIndex: number;
  state: PlayerState;
  updatedAt: number;
}

function makeItem(templateId: string, quantity = 1, rarity?: Rarity): ItemInstance {
  const resolvedRarity = rarity ?? ITEM_TEMPLATES[templateId]?.defaultRarity ?? 'common';
  return createItemInstance(templateId, { id: generateId(), rarity: resolvedRarity, quantity });
}

function expandPresetItems(entries: Array<{ templateId: string; quantity?: number }> | undefined): ItemInstance[] {
  if (!entries) return [];
  const out: ItemInstance[] = [];
  for (const entry of entries) {
    const qty = Math.max(1, entry.quantity ?? 1);
    const tpl = ITEM_TEMPLATES[entry.templateId];
    if (tpl && !tpl.stackable && qty > 1) {
      for (let i = 0; i < qty; i++) {
        out.push(makeItem(entry.templateId, 1));
      }
    } else {
      out.push(makeItem(entry.templateId, qty));
    }
  }
  return out;
}

const ENDGAME_UNLOCK_QUEST_IDS = [
  'quest_line_and_lure',
  'quest_woodsmans_edge',
  'quest_pick_and_spark',
  'quest_starlight_cove'
] as const;

const MIDGAME_DISCOVERED_ZONES = [
  'valenhold',
  'mirrorlake',
  'whisperwood',
  'highland_watch',
  'ironpeak',
  'ironpeak_depths',
  'meadows',
  'meadows_quarry',
  'sunbrook_crossing',
  'briarwood_thicket',
  'briarwood_chapel_grounds',
  'blightwood_outskirts',
  'blightwood_glade',
  'goblin_outpost',
  'ruins',
  'sunken_catacombs',
  'ashen_citadel',
  'sunscorched_dunes'
] as const;

function buildShowcaseHero(config: {
  id: string;
  slotIndex: number;
  name: string;
  classId: ClassId;
  level: number;
  jobTier: JobTier;
  subClass?: SubClassId | null;
  basicAttackId: string;
  equipment: Partial<Record<EquipSlot, string>>;
  toolBelt?: string[];
  pouches?: Array<{ templateId: string; quantity: number }>;
  extraInventory?: Array<{ templateId: string; quantity?: number }>;
  actionBars: string[][];
  skillRanks?: Record<string, number>;
  lifeSkillLevels?: Partial<Record<SkillKey, number>>;
  zoneId?: string;
  x?: number;
  y?: number;
  dir?: 'up' | 'down' | 'left' | 'right';
  starterMainStory?: boolean;
}): PlaytestRosterEntry {
  const player = createNewPlayer(config.name, config.classId, { skipTutorial: true });
  player.id = config.id;
  player.accountId = PLAYTEST_ACCOUNT_ID;
  player.level = config.level;
  player.xp = 0;
  player.xpToNext = xpForNextLevel(config.level);
  player.jobTier = config.subClass ? 2 : config.jobTier;
  player.subClass = config.subClass ?? null;
  player.basicAttackId = config.basicAttackId;
  player.zoneId = config.zoneId ?? 'valenhold';
  // Default spawn: Valenhold's SW Sparring Yard (2 tiles east of both Training Golems at x=12, y=17 & y=19)
  player.x = config.x ?? 15;
  player.y = config.y ?? 18;
  player.dir = config.dir ?? 'left';
  player.aimX = player.dir === 'right' ? 1 : player.dir === 'left' ? -1 : 0;
  player.aimY = player.dir === 'down' ? 1 : player.dir === 'up' ? -1 : 0;
  player.gold = config.level >= 35 ? 50000 : config.level >= 15 ? 3500 : 1000;

  // Allocate authentic class-matched core stats for each showcase tier
  if (config.level >= 120) {
    if (config.classId === 'knight') {
      player.baseStats = { str: 260, int: 14, dex: 64, vit: 210 };
    } else if (config.classId === 'ranger') {
      player.baseStats = { str: 50, int: 14, dex: 290, vit: 194 };
    } else {
      player.baseStats = { str: 14, int: 300, dex: 52, vit: 182 };
    }
  } else if (config.level >= 65) {
    if (config.classId === 'knight') {
      player.baseStats = { str: 145, int: 10, dex: 38, vit: 120 };
    } else if (config.classId === 'ranger') {
      player.baseStats = { str: 30, int: 10, dex: 165, vit: 108 };
    } else {
      player.baseStats = { str: 10, int: 170, dex: 32, vit: 101 };
    }
  } else if (config.level >= 35) {
    // Full Lv.35 allocation (170 AP spent above base 4/4/4/4; Stat Reset Scrolls included in bag)
    if (config.classId === 'knight') {
      player.baseStats = { str: 84, int: 8, dex: 24, vit: 70 };
    } else if (config.classId === 'ranger') {
      player.baseStats = { str: 20, int: 8, dex: 98, vit: 60 };
    } else {
      player.baseStats = { str: 8, int: 102, dex: 20, vit: 56 };
    }
  } else if (config.level >= 20) {
    if (config.classId === 'knight') {
      player.baseStats = { str: 28, int: 6, dex: 12, vit: 26 };
    } else if (config.classId === 'ranger') {
      player.baseStats = { str: 10, int: 6, dex: 34, vit: 20 };
    } else {
      player.baseStats = { str: 6, int: 36, dex: 10, vit: 18 };
    }
  } else if (config.level >= 15) {
    // Authentic Lv.15 1st Job allocation (70 AP spent above base 4/4/4/4)
    if (config.classId === 'knight') {
      player.baseStats = { str: 36, int: 5, dex: 13, vit: 32 };
    } else if (config.classId === 'ranger') {
      player.baseStats = { str: 10, int: 5, dex: 44, vit: 27 };
    } else {
      player.baseStats = { str: 4, int: 46, dex: 10, vit: 26 };
    }
  } else if (config.level >= 10) {
    player.baseStats = { str: 14, int: 5, dex: 10, vit: 16 };
  } else if (config.level >= 4) {
    // Lv.4 Meadow Squire: balanced for Slimes & Wild Boars
    if (config.classId === 'ranger') {
      player.baseStats = { str: 5, int: 4, dex: 11, vit: 9 };
    } else if (config.classId === 'wizard') {
      player.baseStats = { str: 4, int: 12, dex: 6, vit: 7 };
    } else {
      player.baseStats = { str: 9, int: 4, dex: 7, vit: 9 };
    }
  } else {
    // Lv.2 Even-Level Starter: honest back-and-forth trading duel against Lv.1 Emerald Slimes!
    if (config.classId === 'ranger') {
      player.baseStats = { str: 4, int: 4, dex: 8, vit: 6 };
    } else if (config.classId === 'wizard') {
      player.baseStats = { str: 4, int: 8, dex: 5, vit: 5 };
    } else {
      player.baseStats = { str: 6, int: 4, dex: 6, vit: 6 };
    }
  }

  player.equipment = {};
  for (const [slot, templateId] of Object.entries(config.equipment) as Array<[EquipSlot, string | undefined]>) {
    if (templateId) {
      player.equipment[slot] = makeItem(templateId);
    }
  }

  player.toolBelt = {};
  const stowOnBelt = (templateId: string) => {
    const slot = getToolBeltSlotForTemplate(templateId);
    if (slot) {
      player.toolBelt![slot] = makeItem(templateId, 1);
    }
  };

  player.skillRanks = { ...(config.skillRanks ?? {}) };
  player.unspentAp = Math.max(0, getTotalEarnedAp(player.level) - getTotalSpentAp(player));
  player.unspentSp = Math.max(0, getTotalEarnedSp(player.level, player.jobTier) - getTotalSpentSp(player));
  player.actionBars = config.actionBars.map((bar) => [...bar]);
  player.activeActionBar = 0;
  normalizeActionBars(player);

  if (config.level >= 35) {
    // Unlock all overworld zones, skilling tiers, mounts, pets, and Rift tiers so testers can jump anywhere
    player.discoveredZones = Object.keys(OVERWORLD_BLUEPRINTS);
    player.highestRiftTier = 5;
    player.ownedMounts = MOUNT_LIST.map((m) => m.id);
    player.ownedPets = PET_LIST.map((p) => p.id);
    player.activePetId = 'valen_pup';
    player.quests = player.quests ?? {};
    for (const qid of ENDGAME_UNLOCK_QUEST_IDS) {
      const def = QUEST_DEFINITIONS[qid];
      if (def) {
        player.quests[qid] = { status: 'completed', stage: def.stages.length, completedAt: Date.now() };
      }
    }
    for (const skillKey of Object.keys(player.skills) as SkillKey[]) {
      const targetLevel = skillKey === 'combat' || skillKey === 'defense' ? 35 : 12;
      player.skills[skillKey] = {
        level: targetLevel,
        xp: 0,
        xpToNext: skillXpForNext(targetLevel)
      };
    }

    // Belt endgame tools cleanly so Backpack stays spacious!
    stowOnBelt('obsidian_rod');
    stowOnBelt('obsidian_axe');
    stowOnBelt('obsidian_pickaxe');
    player.inventory = [
      makeItem('cinderfish_feast', 20),
      makeItem('supreme_mana_potion', 30),
      makeItem('elixir_caldera', 5),
      makeItem('subclass_respec_scroll', 5),
      makeItem('sp_reset_scroll', 5),
      makeItem('ap_reset_scroll', 5),
      makeItem('town_return_scroll', 10),
      makeItem('starlight_stone', 20),
      makeItem('safe_charm', 10),
      makeItem('scroll_10_legend', 3),
      makeItem('wheat_seed', 5),
      makeItem('sunberry_seed', 4),
      makeItem('flax_seed', 4),
      makeItem('ranch_feed', 6),
      ...expandPresetItems(config.extraInventory)
    ];
    player.quickConsumables = ['cinderfish_feast', 'supreme_mana_potion'];
  } else if (config.level >= 15) {
    // Authentic Lv.15 1st-Job progression kit: unlocked mid-game zones, matching combat skills, & starter mount available
    player.discoveredZones = [...MIDGAME_DISCOVERED_ZONES];
    player.ownedMounts = ['meadow_pony'];
    for (const skillKey of ['combat', 'defense'] as SkillKey[]) {
      player.skills[skillKey] = {
        level: config.level,
        xp: 0,
        xpToNext: skillXpForNext(config.level)
      };
    }
    stowOnBelt('riverwood_rod');
    player.inventory = [
      makeItem('boar_roast_platter', 15),
      makeItem('mana_potion', 25),
      makeItem('elixir_might', 5),
      makeItem('town_return_scroll', 5),
      makeItem('sp_reset_scroll', 2),
      makeItem('ap_reset_scroll', 2),
      ...expandPresetItems(config.extraInventory)
    ];
    player.quickConsumables = ['boar_roast_platter', 'mana_potion'];
  } else {
    // Stock cooked food (Q) + crafted MP potions (E) + starter fishing pole on Tool Belt so testers can try every skill freely
    player.discoveredZones = ['valenhold', 'meadows', 'mirrorlake', 'whisperwood', 'ironpeak'];
    stowOnBelt('wooden_fishing_pole');
    player.inventory = [
      makeItem('grilled_perch', 15),
      makeItem('mana_potion', 15),
      makeItem('elixir_might', 3),
      ...expandPresetItems(config.extraInventory)
    ];
    player.quickConsumables = ['grilled_perch', 'mana_potion'];
  }

  for (const toolId of config.toolBelt ?? []) {
    stowOnBelt(toolId);
  }
  if (config.lifeSkillLevels) {
    for (const [k, lvl] of Object.entries(config.lifeSkillLevels) as Array<[SkillKey, number | undefined]>) {
      if (typeof lvl === 'number' && lvl > 0) {
        player.skills[k] = {
          level: lvl,
          xp: 0,
          xpToNext: skillXpForNext(lvl)
        };
      }
    }
    const discovered = (player.discoveredZones ??= []);
    for (const zid of ['valenhold', 'mirrorlake', 'whisperwood', 'ironpeak', 'starlight_cove']) {
      if (!discovered.includes(zid)) {
        discovered.push(zid);
      }
    }
    const quests = (player.quests ??= {});
    quests.quest_starlight_cove = {
      status: 'completed',
      stage: 3,
      completedAt: Date.now()
    };
    quests.quest_pick_and_spark = {
      status: 'completed',
      stage: 3,
      completedAt: Date.now()
    };
  }
  player.resourcePouches = {};
  for (const pEntry of config.pouches ?? []) {
    addToResourcePouch(player, pEntry.templateId, pEntry.quantity);
  }

  if (config.starterMainStory) {
    setTrackedQuestIds(player, []);
  }

  const stats = computePlayerStats(player);
  player.maxHp = stats.maxHp;
  player.hp = stats.maxHp;
  player.maxMp = stats.maxMp;
  player.mp = stats.maxMp;

  return {
    slotIndex: config.slotIndex,
    state: player,
    updatedAt: Date.now()
  };
}

function createDefaultShowcaseRoster(): PlaytestRosterEntry[] {
  return [
    // === TIER 1: EARLY VALENHOLD & MEADOW STARTERS (Lv.2–4 • Post-Tutorial Main Story + Meadows) ===
    buildShowcaseHero({
      id: 'pt_meadow_rookie',
      slotIndex: 0,
      name: 'MeadowRookie',
      classId: 'knight',
      level: 2,
      jobTier: 0,
      basicAttackId: 'basic_knight_stick',
      zoneId: 'valenhold',
      x: 27,
      y: 22,
      dir: 'right',
      starterMainStory: true,
      equipment: {
        weapon: 'wooden_stick',
        armor: 'squire_hauberk'
      },
      extraInventory: [{ templateId: 'starlight_stone', quantity: 3 }],
      actionBars: [
        ['beginner_quick_patch', 'beginner_pebble_toss', ''],
        ['', '', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_meadow_archer',
      slotIndex: 1,
      name: 'MeadowArcher',
      classId: 'ranger',
      level: 2,
      jobTier: 0,
      basicAttackId: 'basic_ranger_slingshot',
      zoneId: 'meadows',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'slingshot',
        armor: 'scout_jerkin'
      },
      actionBars: [
        ['beginner_quick_patch', 'beginner_pebble_toss', ''],
        ['', '', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_meadow_spark',
      slotIndex: 2,
      name: 'MeadowSpark',
      classId: 'wizard',
      level: 2,
      jobTier: 0,
      basicAttackId: 'basic_wizard_wand',
      zoneId: 'meadows',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'toy_wand',
        armor: 'initiate_robe'
      },
      actionBars: [
        ['beginner_quick_patch', 'beginner_pebble_toss', ''],
        ['', '', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_bonk_squire',
      slotIndex: 3,
      name: 'BonkSquire',
      classId: 'knight',
      level: 4,
      jobTier: 0,
      basicAttackId: 'basic_knight_stick',
      zoneId: 'meadows',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'gnarled_oak_branch',
        offhand: 'pot_lid_buckler',
        armor: 'squire_hauberk'
      },
      skillRanks: {
        bg_bash_mastery: 1,
        bg_mut_bash_crushing: 1
      },
      actionBars: [
        ['beginner_wild_swing', 'beginner_quick_patch', 'beginner_pebble_toss'],
        ['', '', '']
      ]
    }),

    // === TIER 2: ERA 4 1ST JOB HEROES (Lv.68 • Sunscorched Dunes) ===
    buildShowcaseHero({
      id: 'pt_vanguard_knight',
      slotIndex: 4,
      name: 'VanguardKnight',
      classId: 'knight',
      level: 68,
      jobTier: 1,
      basicAttackId: 'basic_knight_blade',
      zoneId: 'sunscorched_dunes',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'scorpion_fang_blade',
        offhand: 'sunforged_bulwark',
        armor: 'warden_plate',
        helm: 'vanguard_helm',
        gloves: 'vanguard_gauntlets',
        boots: 'vanguard_greaves',
        cape: 'vanguard_cloak',
        ring: 'signet_of_lutik',
        amulet: 'desert_nomad_amulet'
      },
      actionBars: [
        ['knight_radiant_cleave', 'knight_aegis_strike', 'knight_shield_block'],
        ['knight_sanctuary_mend', 'knight_mystic_taunt', 'knight_lance_flurry'],
        ['knight_crushing_breaker', 'beginner_wild_swing', 'beginner_quick_patch']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_dune_bowman',
      slotIndex: 5,
      name: 'DuneBowman',
      classId: 'ranger',
      level: 68,
      jobTier: 1,
      basicAttackId: 'basic_ranger_arrow',
      zoneId: 'sunscorched_dunes',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'dune_recurve',
        offhand: 'gale_quiver',
        armor: 'scout_jerkin',
        gloves: 'vanguard_gauntlets',
        boots: 'vanguard_greaves',
        cape: 'vanguard_cloak',
        ring: 'signet_of_lutik',
        amulet: 'desert_nomad_amulet'
      },
      actionBars: [
        ['ranger_piercing_shot', 'ranger_volley', 'ranger_natures_mend'],
        ['beginner_quick_patch', 'beginner_pebble_toss', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_solaris_mage',
      slotIndex: 6,
      name: 'SolarisMage',
      classId: 'wizard',
      level: 68,
      jobTier: 1,
      basicAttackId: 'basic_wizard_firebolt',
      zoneId: 'sunscorched_dunes',
      x: 3,
      y: 9,
      dir: 'right',
      equipment: {
        weapon: 'solaris_rod',
        offhand: 'runic_grimoire',
        armor: 'initiate_robe',
        gloves: 'vanguard_gauntlets',
        boots: 'vanguard_greaves',
        cape: 'vanguard_cloak',
        ring: 'signet_of_lutik',
        amulet: 'desert_nomad_amulet'
      },
      actionBars: [
        ['wizard_arcane_bolt', 'wizard_frost_nova', 'wizard_mana_barrier'],
        ['beginner_quick_patch', 'beginner_pebble_toss', '']
      ]
    }),

    // === TIER 3: ERA 7 2ND JOB SHOWCASE (Lv.128 • Valenhold Haven) ===
    buildShowcaseHero({
      id: 'pt_sir_knight',
      slotIndex: 7,
      name: 'SirKnight',
      classId: 'knight',
      level: 128,
      jobTier: 2,
      subClass: 'paladin',
      basicAttackId: 'basic_paladin_smite',
      equipment: {
        weapon: 'caldera_sunblade',
        offhand: 'caldera_bulwark',
        armor: 'caldera_obsidian_plate',
        helm: 'caldera_obsidian_helm',
        gloves: 'caldera_cinder_gauntlets',
        boots: 'caldera_magma_greaves',
        cape: 'caldera_ash_mantle',
        ring: 'caldera_magma_band',
        amulet: 'caldera_heart_amulet'
      },
      extraInventory: [
        { templateId: 'dawnbreaker_hammer' },
        { templateId: 'bloodreaver_greataxe' }
      ],
      actionBars: [
        ['knight_radiant_cleave', 'paladin_holy_smite', 'knight_shield_block'],
        ['paladin_divine_aegis', 'paladin_aegis_consecration', 'knight_circle_of_protection'],
        ['knight_aegis_strike', 'knight_war_cry', 'knight_mystic_taunt'],
        ['knight_sanctuary_mend', 'beginner_wild_swing', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_blood_reaver',
      slotIndex: 8,
      name: 'BloodReaver',
      classId: 'knight',
      level: 128,
      jobTier: 2,
      subClass: 'berserker',
      basicAttackId: 'basic_berserker_cleave',
      equipment: {
        weapon: 'bloodreaver_greataxe',
        armor: 'caldera_obsidian_plate',
        helm: 'caldera_obsidian_helm',
        gloves: 'caldera_cinder_gauntlets',
        boots: 'caldera_magma_greaves',
        cape: 'caldera_ash_mantle',
        ring: 'caldera_magma_band',
        amulet: 'caldera_heart_amulet'
      },
      extraInventory: [
        { templateId: 'caldera_sunblade' },
        { templateId: 'caldera_bulwark' }
      ],
      actionBars: [
        ['berserker_crimson_rend', 'berserker_whirlwind', 'berserker_bloodlust'],
        ['knight_aegis_strike', 'knight_radiant_cleave', 'knight_war_cry'],
        ['knight_mystic_taunt', 'knight_shield_block', 'knight_sanctuary_mend'],
        ['knight_circle_of_protection', 'beginner_wild_swing', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_bow_master',
      slotIndex: 9,
      name: 'BowMaster',
      classId: 'ranger',
      level: 128,
      jobTier: 2,
      subClass: 'sniper',
      basicAttackId: 'basic_sniper_deadeye',
      equipment: {
        weapon: 'caldera_ashbow',
        offhand: 'obsidian_quiver',
        armor: 'caldera_obsidian_plate',
        helm: 'caldera_obsidian_helm',
        gloves: 'caldera_cinder_gauntlets',
        boots: 'caldera_magma_greaves',
        cape: 'caldera_ash_mantle',
        ring: 'caldera_magma_band',
        amulet: 'caldera_heart_amulet'
      },
      extraInventory: [
        { templateId: 'deadeye_siegebow' },
        { templateId: 'nightveil_recurve' }
      ],
      actionBars: [
        ['sniper_deadeye_shot', 'ranger_volley', 'sniper_marked_barrage'],
        ['sniper_eagle_eye', 'ranger_shadowstep', 'ranger_piercing_shot'],
        ['ranger_natures_mend', 'ranger_wind_haste', '']
      ]
    }),
    buildShowcaseHero({
      id: 'pt_arc_mage',
      slotIndex: 10,
      name: 'ArcMage',
      classId: 'wizard',
      level: 128,
      jobTier: 2,
      subClass: 'pyromancer',
      basicAttackId: 'basic_pyro_flare',
      equipment: {
        weapon: 'caldera_emberstaff',
        offhand: 'obsidian_grimoire',
        armor: 'caldera_obsidian_plate',
        helm: 'caldera_obsidian_helm',
        gloves: 'caldera_cinder_gauntlets',
        boots: 'caldera_magma_greaves',
        cape: 'caldera_ash_mantle',
        ring: 'caldera_magma_band',
        amulet: 'caldera_heart_amulet'
      },
      extraInventory: [
        { templateId: 'cinderheart_scepter' },
        { templateId: 'permafrost_orb_staff' }
      ],
      actionBars: [
        ['pyro_inferno_meteor', 'wizard_starfall', 'pyro_cinder_nova'],
        ['pyro_flame_aura', 'wizard_frost_nova', 'wizard_arcane_bolt'],
        ['wizard_mana_barrier', 'wizard_arcane_brilliance', 'wizard_mana_well']
      ]
    }),

    // === SKILLING TESTER (Lv.8 • Mirrorlake Shores Pier — 1-Tap Fishing Test!) ===
    buildShowcaseHero({
      id: 'pt_lake_angler',
      slotIndex: 11,
      name: 'LakeAngler',
      classId: 'knight',
      level: 8,
      jobTier: 0,
      basicAttackId: 'basic_knight_blade',
      zoneId: 'mirrorlake',
      x: 16,
      y: 8,
      dir: 'left',
      equipment: {
        weapon: 'iron_runeblade',
        armor: 'squire_hauberk',
        boots: 'strider_boots',
        cape: 'angler_cape'
      },
      toolBelt: [
        'starlight_rod',
        'small_cast_net',
        'willow_fly_rod',
        'barbed_fishing_spear',
        'iron_harpoon',
        'iron_hatchet',
        'bronze_pickaxe',
        'bronze_shears'
      ],
      pouches: [
        { templateId: 'raw_perch', quantity: 2 },
        { templateId: 'raw_trout', quantity: 1 },
        { templateId: 'raw_bass', quantity: 1 },
        { templateId: 'raw_golden_carp', quantity: 1 },
        { templateId: 'raw_moonfin', quantity: 1 },
        { templateId: 'raw_oasis_koi', quantity: 1 },
        { templateId: 'raw_cinderfish', quantity: 1 },
        { templateId: 'oak_log', quantity: 2 },
        { templateId: 'birch_log', quantity: 2 },
        { templateId: 'willow_log', quantity: 2 },
        { templateId: 'ashen_log', quantity: 2 },
        { templateId: 'copper_ore', quantity: 4 }
      ],
      extraInventory: [
        { templateId: 'raw_starlight_salmon', quantity: 1 },
        { templateId: 'raw_perch', quantity: 1 },
        { templateId: 'elderwood_log', quantity: 2 },
        { templateId: 'oak_log', quantity: 1 },
        { templateId: 'sunleaf_herb', quantity: 4 },
        { templateId: 'rune_essence', quantity: 6 }
      ],
      lifeSkillLevels: {
        fishing: 8,
        woodcutting: 4,
        mining: 4,
        cooking: 9,
        smithing: 4,
        herblore: 4,
        runecrafting: 4
      },
      actionBars: [
        ['beginner_wild_swing', 'beginner_quick_patch', 'beginner_pebble_toss'],
        ['', '', '']
      ]
    }),

    // === MASTER SMITHING & QUARRY TESTER (Lv.10 • Expanded Ironpeak Quarry — Blast Smelter + Quarry Forge + Valenhold Grand Foundry!) ===
    buildShowcaseHero({
      id: 'pt_forge_smith',
      slotIndex: 12,
      name: 'ForgeSmith',
      classId: 'knight',
      level: 10,
      jobTier: 0,
      basicAttackId: 'basic_knight_blade',
      zoneId: 'ironpeak',
      x: 19,
      y: 11,
      dir: 'right',
      equipment: {
        weapon: 'iron_runeblade',
        armor: 'squire_hauberk',
        boots: 'strider_boots',
        cape: 'ironpeak_diary_cape'
      },
      toolBelt: ['mithril_pickaxe', 'iron_hatchet', 'bronze_shears', 'riverwood_rod'],
      pouches: [
        { templateId: 'copper_ore', quantity: 2 },
        { templateId: 'iron_ore', quantity: 2 },
        { templateId: 'mithril_ore', quantity: 2 },
        { templateId: 'starlight_ore', quantity: 2 },
        { templateId: 'oak_log', quantity: 3 },
        { templateId: 'birch_log', quantity: 3 },
        { templateId: 'ashen_log', quantity: 2 }
      ],
      extraInventory: [
        { templateId: 'copper_ore', quantity: 2 },
        { templateId: 'iron_ore', quantity: 2 },
        { templateId: 'mithril_ore', quantity: 2 },
        { templateId: 'magma_ore', quantity: 2 },
        { templateId: 'obsidian_ore', quantity: 2 },
        { templateId: 'bronze_bar', quantity: 6 },
        { templateId: 'iron_bar', quantity: 6 },
        { templateId: 'mithril_bar', quantity: 10 },
        { templateId: 'starlight_bar', quantity: 8 },
        { templateId: 'magma_bar', quantity: 10 },
        { templateId: 'obsidian_bar', quantity: 10 },
        { templateId: 'rune_essence', quantity: 6 }
      ],
      lifeSkillLevels: {
        mining: 9,
        smithing: 12,
        woodcutting: 6,
        fishing: 6,
        cooking: 6,
        herblore: 4,
        runecrafting: 5
      },
      actionBars: [
        ['beginner_wild_swing', 'beginner_quick_patch', 'beginner_pebble_toss'],
        ['', '', '']
      ]
    }),

    // === STARFALL RUIN GLADE ALCHEMY TESTER (Lv.2 • Beside Mystic Talia & Starfall Alchemy Cauldron!) ===
    (() => {
      const p = createNewPlayer('StarfallBrew', 'knight', { startOnTutorial: true });
      p.id = 'pt_starfall_brew';
      p.accountId = PLAYTEST_ACCOUNT_ID;
      p.level = 2;
      p.xpToNext = xpForNextLevel(2);
      p.zoneId = 'tutorial_ruins';
      p.x = 19.6;
      p.y = 17.2;
      p.dir = 'up';
      p.aimX = 0;
      p.aimY = -1;
      p.equipment = {
        weapon: makeItem('starfall_bronze_sword'),
        armor: makeItem('squire_hauberk'),
        cape: makeItem('starfall_novice_cape'),
        gloves: makeItem('starfall_training_gloves'),
        ring: makeItem('starfall_bronze_ring')
      };
      p.inventory = [
        makeItem('grilled_perch', 3),
        makeItem('mana_potion', 3),
        makeItem('elixir_might', 1),
        makeItem('starlight_stone', 3),
        makeItem('town_return_scroll', 1)
      ];
      p.resourcePouches = {};
      p.quickConsumables = ['grilled_perch', ''];
      p.quests = {
        quest_tut_01_awakening: { status: 'completed', stage: 3, completedAt: Date.now() },
        quest_tut_02_training_yard: { status: 'completed', stage: 6, completedAt: Date.now() },
        quest_tut_03_grove_survival: { status: 'completed', stage: 9, completedAt: Date.now() },
        quest_tut_04_copper_and_anvil: { status: 'completed', stage: 7, completedAt: Date.now() },
        quest_tut_05_herbs_and_runes: { status: 'in_progress', stage: 0, counters: {}, startedAt: Date.now() }
      };
      setTrackedQuestIds(p, ['quest_tut_05_herbs_and_runes']);
      const st = computePlayerStats(p);
      p.maxHp = st.maxHp;
      p.hp = st.maxHp;
      p.maxMp = st.maxMp;
      p.mp = st.maxMp;
      return { slotIndex: 13, state: p, updatedAt: Date.now() };
    })()
  ];
}

function toSummary(entry: PlaytestRosterEntry): CharacterSlotSummary {
  const s = entry.state;
  const zoneMeta = getZoneBlueprintById(s.zoneId);
  return {
    id: s.id,
    slotIndex: entry.slotIndex,
    name: s.name,
    classId: s.classId,
    jobTier: s.subClass ? 2 : (s.jobTier ?? 0),
    subClass: s.subClass ?? null,
    level: s.level,
    zoneId: s.zoneId,
    zoneName: zoneMeta?.map.name ?? 'Valenhold Haven',
    gold: s.gold,
    weaponUpgrade: s.equipment.weapon?.upgradeLevel ?? 0,
    equipped: {
      weapon: s.equipment.weapon?.templateId,
      offhand: s.equipment.offhand?.templateId,
      armor: s.equipment.armor?.templateId,
      helm: s.equipment.helm?.templateId,
      boots: s.equipment.boots?.templateId,
      ring: s.equipment.ring?.templateId
    },
    updatedAt: entry.updatedAt
  };
}

class LocalPlaytestStore implements CharacterStore {
  private entries = new Map<string, PlaytestRosterEntry>();
  private sharedBank: ItemInstance[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      const raw = window.localStorage.getItem(PLAYTEST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PlaytestRosterEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.entries.clear();
          for (const item of parsed) {
            if (item && typeof item.slotIndex === 'number' && item.state?.id && item.state?.name) {
              const normalized = normalizeLoadedPlayer(item.state);
              normalized.accountId = PLAYTEST_ACCOUNT_ID;
              if (
                normalized.id === 'pt_sir_knight' &&
                Object.keys(normalized.bestiaryKills ?? {}).length === 0
              ) {
                normalized.bestiaryKills = {
                  emerald_slime: 13,
                  briar_spider: 35,
                  timber_wolf: 100
                };
                normalized.collectionLog = {
                  ...(normalized.collectionLog ?? {}),
                  health_potion: 4,
                  starlight_stone: 2
                };
              }
              this.entries.set(normalized.id, {
                slotIndex: item.slotIndex,
                state: normalized,
                updatedAt: item.updatedAt ?? Date.now()
              });
            }
          }
          if (this.entries.size > 0) {
            this.applyUrlPlaytestPreset();
            return;
          }
        }
      }
    } catch {
      // Ignore storage parsing errors and fall back to fresh showcase heroes
    }
    this.seedDefaults();
    this.applyUrlPlaytestPreset();
  }

  private applyUrlPlaytestPreset(): void {
    try {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const ptZone = params.get('ptZone');
      if (ptZone) {
        const bp = getZoneBlueprintById(ptZone);
        const knight = this.entries.get('pt_vanguard_knight');
        if (bp && knight) {
          knight.state.zoneId = bp.map.id;
          knight.state.x = bp.map.spawnX;
          knight.state.y = bp.map.spawnY;
          knight.state.dir = 'up';
          knight.state.aimX = 0;
          knight.state.aimY = -1;
          knight.state.discoveredZones = Object.keys(OVERWORLD_BLUEPRINTS);
          knight.updatedAt = Date.now();
        }
      }
      if (params.get('ptDailies') === '1') {
        const knight = this.entries.get('pt_vanguard_knight');
        if (knight) {
          const nowMs = Date.now();
          const tb = ensureTownBoardState(knight.state.townBoard, nowMs);
          const kSlimes = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', 'vh_slay_meadow_slimes');
          const kTusks = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', 'vh_trophy_boar_tusks');
          const kCellar = makeTownBoardContractKey(tb.dateKey, 'board_valenhold', 'vh_lair_mill_cellar');
          tb.activeContracts = [
            {
              id: kSlimes,
              boardId: 'board_valenhold',
              templateId: 'vh_slay_meadow_slimes',
              dateKey: tb.dateKey,
              progress: 4,
              target: 10,
              claimed: false,
              acceptedAt: nowMs - 60_000
            },
            {
              id: kTusks,
              boardId: 'board_valenhold',
              templateId: 'vh_trophy_boar_tusks',
              dateKey: tb.dateKey,
              progress: 3,
              target: 5,
              claimed: false,
              acceptedAt: nowMs - 50_000
            },
            {
              id: kCellar,
              boardId: 'board_valenhold',
              templateId: 'vh_lair_mill_cellar',
              dateKey: tb.dateKey,
              progress: 6,
              target: 6,
              claimed: false,
              acceptedAt: nowMs - 40_000
            }
          ];
          knight.state.townBoard = tb;
          knight.state.slayerTask = {
            monsterTemplateId: 'wild_boar',
            monsterName: 'Wild Boar',
            zoneId: 'meadows',
            zoneName: 'Whispering Meadows',
            required: 12,
            killed: 7,
            assignedAt: nowMs - 90_000
          };
          setTrackedQuestIds(knight.state, [
            makeBoardTrackId(kSlimes),
            makeBoardTrackId(kTusks),
            SLAYER_TRACK_ID,
            makeBoardTrackId(kCellar)
          ]);
          knight.updatedAt = nowMs;
        }
      }
      const preset = params.get('ptPreset');
      if (preset === 'landfall_halden') {
        const rookie = this.entries.get('pt_meadow_rookie');
        if (rookie) {
          const p = rookie.state;
          p.name = 'StarfallTraveler';
          p.classId = 'knight';
          p.basicAttackId = 'basic_knight_slash';
          p.level = 5;
          p.xpToNext = xpForNextLevel(5);
          p.zoneId = 'mirrorlake';
          p.x = 32;
          p.y = 18;
          p.dir = 'right';
          p.aimX = 1;
          p.aimY = 0;
          p.metNpcIds = [];
          p.quests = {};
          p.discoveredZones = ['mirrorlake', 'valenhold'];
          const st = computePlayerStats(p);
          p.maxHp = st.maxHp;
          p.hp = st.maxHp;
          p.maxMp = st.maxMp;
          p.mp = st.maxMp;
          rookie.updatedAt = Date.now();
        }
        return;
      }
      if (preset === 'elara_dialogue' || preset === 'hilda_dialogue' || preset === 'nw_corner') {
        const rookie = this.entries.get('pt_meadow_rookie');
        if (rookie) {
          const p = rookie.state;
          p.name = 'WizzyMindBomb';
          p.classId = 'wizard';
          p.basicAttackId = 'basic_wizard_wand';
          p.level = 5;
          p.xpToNext = xpForNextLevel(5);
          p.zoneId = preset === 'hilda_dialogue' ? 'valenhold_bakery' : 'valenhold';
          p.x = preset === 'hilda_dialogue' ? 8 : preset === 'nw_corner' ? 5 : 31;
          p.y = preset === 'hilda_dialogue' ? 5.4 : preset === 'nw_corner' ? 3 : 8.4;
          p.dir = preset === 'nw_corner' ? 'down' : 'up';
          p.aimX = 0;
          p.aimY = preset === 'nw_corner' ? 1 : -1;
          p.metNpcIds = [];
          p.quests = {};
          p.equipment = {
            ...p.equipment,
            weapon: makeItem('toy_wand'),
            armor: makeItem('initiate_robe')
          };
          const st = computePlayerStats(p);
          p.maxHp = st.maxHp;
          p.hp = st.maxHp;
          p.maxMp = st.maxMp;
          p.mp = st.maxMp;
          rookie.updatedAt = Date.now();
        }
        return;
      }
      if (preset !== 'harbor_ch6' && preset !== 'harbor_depart') return;
      const entry = this.entries.get('pt_starfall_brew');
      if (!entry) return;
      const p = entry.state;
      p.level = 6;
      p.xpToNext = xpForNextLevel(6);
      p.zoneId = 'tutorial_harbor';
      const isDepart = preset === 'harbor_depart';
      p.x = isDepart ? 25.6 : 15;
      p.y = isDepart ? 14.2 : 15;
      p.dir = isDepart ? 'right' : 'left';
      p.aimX = isDepart ? 1 : -1;
      p.aimY = 0;
      p.gold = isDepart ? 75 : 10;
      p.equipment = {
        weapon: makeItem('starfall_bronze_sword'),
        armor: makeItem('squire_hauberk'),
        cape: makeItem('starfall_novice_cape'),
        gloves: makeItem('starfall_training_gloves'),
        ring: makeItem('starfall_bronze_ring')
      };
      p.inventory = [
        makeItem('grilled_perch', 5),
        makeItem('mana_potion', 3),
        makeItem('elixir_might', 1),
        ...(isDepart ? [makeItem('town_return_scroll', 1)] : [])
      ];
      p.quickConsumables = ['grilled_perch', 'mana_potion'];
      p.metNpcIds = isDepart
        ? Array.from(new Set([...(p.metNpcIds ?? []), 'npc_tut_harbormaster', 'npc_tut_merchant']))
        : (p.metNpcIds ?? []).filter((id) => id !== 'npc_tut_merchant');
      p.quests = {
        quest_tut_01_awakening: { status: 'completed', stage: 3, completedAt: Date.now() },
        quest_tut_02_training_yard: { status: 'completed', stage: 6, completedAt: Date.now() },
        quest_tut_03_grove_survival: { status: 'completed', stage: 9, completedAt: Date.now() },
        quest_tut_04_copper_and_anvil: { status: 'completed', stage: 7, completedAt: Date.now() },
        quest_tut_05_herbs_and_runes: { status: 'completed', stage: 8, completedAt: Date.now() },
        quest_tut_06_harbor_trial: isDepart
          ? { status: 'completed', stage: 5, counters: {}, completedAt: Date.now() }
          : { status: 'in_progress', stage: 1, counters: {}, startedAt: Date.now() }
      };
      if (isDepart && p.tutorial) {
        p.tutorial = { ...p.tutorial, step: 'depart', completed: false, skipped: false };
      }
      setTrackedQuestIds(p, isDepart ? [] : ['quest_tut_06_harbor_trial']);
      const st = computePlayerStats(p);
      p.maxHp = st.maxHp;
      p.hp = st.maxHp;
      p.maxMp = st.maxMp;
      p.mp = st.maxMp;
    } catch {
      // Ignore URL parsing issues in non-browser test environments
    }
  }

  private persist(): void {
    try {
      const serialized = Array.from(this.entries.values()).map((entry) => ({
        slotIndex: entry.slotIndex,
        state: entry.state,
        updatedAt: entry.updatedAt
      }));
      window.localStorage.setItem(PLAYTEST_STORAGE_KEY, JSON.stringify(serialized));
    } catch {
      // Ignore quota / restricted browser storage
    }
  }

  seedDefaults(): void {
    this.entries.clear();
    for (const hero of createDefaultShowcaseRoster()) {
      if (hero.state.id === 'pt_sir_knight') {
        hero.state.bestiaryKills = {
          emerald_slime: 13,
          briar_spider: 35,
          timber_wolf: 100
        };
        hero.state.collectionLog = {
          ...(hero.state.collectionLog ?? {}),
          health_potion: 4,
          starlight_stone: 2
        };
      }
      this.entries.set(hero.state.id, hero);
    }
    this.persist();
  }

  getById(charId: string): PlaytestRosterEntry | null {
    return this.entries.get(charId) ?? null;
  }

  listSummaries(): CharacterSlotSummary[] {
    return Array.from(this.entries.values())
      .sort((a, b) => a.slotIndex - b.slotIndex)
      .map(toSummary);
  }

  createCharacter(input: {
    name: string;
    classId: ClassId;
    slotIndex: number;
    skipTutorial: boolean;
  }): { character: CharacterSlotSummary; characters: CharacterSlotSummary[] } {
    const cleanName = input.name.trim().slice(0, 18);
    if (cleanName.length < 2) {
      throw new Error('Please enter a character name (2–18 characters).');
    }
    if (input.slotIndex < 0 || input.slotIndex >= PLAYTEST_MAX_CHARACTER_SLOTS) {
      throw new Error('Invalid character slot.');
    }
    for (const existing of this.entries.values()) {
      if (existing.slotIndex === input.slotIndex) {
        throw new Error(`Slot ${input.slotIndex + 1} is already occupied.`);
      }
      if (existing.state.name.toLowerCase() === cleanName.toLowerCase()) {
        throw new Error(`A hero named "${cleanName}" already exists in your playtest roster.`);
      }
    }

    const state = createNewPlayer(cleanName, input.classId, {
      startOnTutorial: !input.skipTutorial,
      skipTutorial: input.skipTutorial
    });
    state.accountId = PLAYTEST_ACCOUNT_ID;
    if (input.skipTutorial) {
      state.zoneId = 'valenhold';
      state.x = 15;
      state.y = 18;
      state.dir = 'left';
      state.aimX = -1;
      state.aimY = 0;
    }
    const entry: PlaytestRosterEntry = {
      slotIndex: input.slotIndex,
      state,
      updatedAt: Date.now()
    };
    this.entries.set(state.id, entry);
    this.persist();
    return {
      character: toSummary(entry),
      characters: this.listSummaries()
    };
  }

  deleteCharacter(charId: string): CharacterSlotSummary[] {
    this.entries.delete(charId);
    this.persist();
    return this.listSummaries();
  }

  resetRoster(): { deletedCount: number; characters: CharacterSlotSummary[] } {
    const prevCount = this.entries.size;
    this.seedDefaults();
    return {
      deletedCount: prevCount,
      characters: this.listSummaries()
    };
  }

  async load(name: string): Promise<PlayerState | null> {
    const lower = name.toLowerCase();
    for (const entry of this.entries.values()) {
      if (entry.state.name.toLowerCase() === lower) {
        return structuredClone(entry.state);
      }
    }
    return null;
  }

  async save(player: PlayerState): Promise<void> {
    const existing = this.entries.get(player.id);
    if (!existing) return;
    const cleaned = structuredClone(player);
    delete cleaned.sharedBank;
    delete cleaned.buybackItems;
    delete cleaned.deathRecap;
    delete cleaned.unreadMarketMailCount;
    cleaned.hp = Math.max(1, cleaned.hp);
    cleaned.targetId = null;
    cleaned.isAttacking = false;
    cleaned.combatAction = null;
    existing.state = cleaned;
    existing.updatedAt = Date.now();
    this.persist();
  }

  async loadSharedBank(): Promise<ItemInstance[]> {
    return structuredClone(this.sharedBank);
  }

  async saveSharedBank(_accountId: string, items: ItemInstance[]): Promise<void> {
    this.sharedBank = structuredClone(items);
  }

  async listAllCharacters(): Promise<PlayerState[]> {
    return Array.from(this.entries.values()).map((e) => structuredClone(e.state));
  }
}

let storeSingleton: LocalPlaytestStore | null = null;
let worldSingleton: GameWorld | null = null;

function getStore(): LocalPlaytestStore {
  if (!storeSingleton) {
    storeSingleton = new LocalPlaytestStore();
  }
  return storeSingleton;
}

function getWorld(): GameWorld {
  if (!worldSingleton) {
    worldSingleton = new GameWorld(getStore(), Math.random, {
      xpMultiplier: PLAYTEST_CHAR_XP_MULT,
      skillXpMultiplier: PLAYTEST_SKILL_XP_MULT
    });
  }
  return worldSingleton;
}

export function getLocalPlaytestSession(): ActiveAccountSession {
  const now = Date.now();
  return {
    token: 'local-playtest-token',
    serverBaseUrl: 'local://playtest',
    account: {
      id: PLAYTEST_ACCOUNT_ID,
      email: `Test Server • ${PLAYTEST_CHAR_XP_MULT}× XP • ${PLAYTEST_SKILL_XP_MULT}× Skill XP`,
      displayName: 'Playtest Director',
      providers: ['email'],
      maxCharacterSlots: PLAYTEST_MAX_CHARACTER_SLOTS,
      createdAt: now,
      lastLoginAt: now
    },
    characters: getStore().listSummaries()
  };
}

export function createLocalPlaytestCharacter(input: {
  name: string;
  classId: ClassId;
  slotIndex: number;
  skipTutorial: boolean;
}): { character: CharacterSlotSummary; characters: CharacterSlotSummary[] } {
  return getStore().createCharacter(input);
}

export function deleteLocalPlaytestCharacter(charId: string): { characters: CharacterSlotSummary[] } {
  return { characters: getStore().deleteCharacter(charId) };
}

export function resetLocalPlaytestRoster(): { deletedCount: number; characters: CharacterSlotSummary[] } {
  return getStore().resetRoster();
}

export function createLocalPlaytestTransport(charId: string): LocalNetworkTransport {
  const store = getStore();
  const entry = store.getById(charId);
  if (!entry) {
    throw new Error('Selected playtest hero could not be found.');
  }

  const world = getWorld();
  let activePlayerId: string | null = null;
  let activeSend: ((msg: Parameters<Parameters<LocalNetworkTransport['start']>[0]>[0]) => void) | null = null;
  let stopped = false;

  return {
    async start(emit) {
      stopped = false;
      activePlayerId = entry.state.id;
      const sendCb = (msg: Parameters<typeof emit>[0]) => {
        if (stopped) return;
        emit(msg);
      };
      activeSend = sendCb;

      const freshState = structuredClone(entry.state);
      await world.addLoadedPlayer(freshState, sendCb, { isReturning: true });
      if (!stopped) {
        world.start(50);
        sendCb({
          type: 'toast',
          text: `Test Server Rates: ${PLAYTEST_CHAR_XP_MULT}× Character XP & ${PLAYTEST_SKILL_XP_MULT}× Skill XP (Lv.1 → 35 in ~30 min)!`,
          tone: 'info'
        });
      }
    },
    send(msg) {
      if (stopped || !activePlayerId) return;
      world.handleMessage(activePlayerId, msg, Date.now());
    },
    stop() {
      if (stopped) return;
      stopped = true;
      const pid = activePlayerId;
      const sendCb = activeSend;
      activePlayerId = null;
      activeSend = null;
      world.stop();
      if (pid) {
        const live = world.getPlayer(pid);
        if (live) {
          void store.save(live);
        }
        void world.removePlayer(pid, { expectedSend: sendCb ?? undefined, skipSave: true });
      }
    }
  };
}
