import type {
  PlayerTutorialState,
  TutorialDirection,
  TutorialDockEntryId,
  TutorialMenuId,
  TutorialStepId,
  TutorialTownNpcId
} from './types.js';

export const TUTORIAL_MOVE_DIRECTIONS: TutorialDirection[] = ['up', 'down', 'left', 'right'];
export const TUTORIAL_MOVE_DIR_THRESHOLD = 0.4;
export const TUTORIAL_ATTACK_GOAL = 6;
export const TUTORIAL_COMBAT_ABILITY_GOAL = 3;

export const VALENHOLD_TUTORIAL_STEPS: TutorialStepId[] = [
  'town_pet_sanctuary',
  'town_bank',
  'town_forge',
  'town_library'
];

export const VALENHOLD_TUTORIAL_STEP_SET = new Set<string>(VALENHOLD_TUTORIAL_STEPS);

export const TUTORIAL_STEP_ORDER: TutorialStepId[] = [
  'move',
  'attack',
  'ability_move',
  'ability_combat',
  'menu_abilities',
  'menu_stats',
  'gather',
  'menu_skills',
  'menu_gear_bag',
  'menu_adventure',
  'menu_social',
  'menu_system',
  'depart',
  'town_pet_sanctuary',
  'town_bank',
  'town_forge',
  'town_library'
];

export interface TutorialTownStopDef {
  step: 'town_pet_sanctuary' | 'town_bank' | 'town_forge' | 'town_library';
  npcId: TutorialTownNpcId;
  npcName: string;
  npcShortName: string;
  placeName: string;
  shortLabel: string;
  interiorZoneId: string;
  portalId: string;
  modalId: 'pets' | 'bank' | 'forge' | 'codex';
  iconKey: 'npc_pet_keeper' | 'npc_banker' | 'npc_blacksmith' | 'npc_librarian';
  accentColor: string;
  directionHint: string;
  shortTip: string;
  bullets: string[];
}

export const TUTORIAL_TOWN_TOUR_STOPS: TutorialTownStopDef[] = [
  {
    step: 'town_pet_sanctuary',
    npcId: 'npc_pet_keeper',
    npcName: 'Keeper Willow',
    npcShortName: 'Willow',
    placeName: 'Valenhold Pet Sanctuary',
    shortLabel: 'Pet Sanctuary',
    interiorZoneId: 'valenhold_pet_sanctuary',
    portalId: 'portal_enter_valenhold_pet_sanctuary',
    modalId: 'pets',
    iconKey: 'npc_pet_keeper',
    accentColor: '#4ade80',
    directionHint: 'Walk north from the Harbor Dock to the timber-gambrel Pet Sanctuary barn.',
    shortTip: 'Follower Pets & Royal Mounts',
    bullets: [
      'Follower Pets: Adopt loyal companions from Keeper Willow that automatically pick up loot and feed you your Q-slot potion when HP drops low.',
      'Royal Stables: Adopt or swap steeds here for +30% to +50% movement speed across the realm.',
      'Quick Ride Anywhere: Once you own a steed, mount or dismount anywhere via ☰ Menu → Mount (or press V).'
    ]
  },
  {
    step: 'town_bank',
    npcId: 'npc_banker',
    npcName: 'Vaultkeeper Cedric',
    npcShortName: 'Cedric',
    placeName: 'Valenhold Royal Bank',
    shortLabel: 'Royal Bank',
    interiorZoneId: 'valenhold_bank',
    portalId: 'portal_enter_valenhold_bank',
    modalId: 'bank',
    iconKey: 'npc_banker',
    accentColor: '#facc15',
    directionHint: 'Head north past the west plaza to the domed marble Valenhold Royal Bank.',
    shortTip: '60-slot Vault storage & Quick-Stack',
    bullets: [
      'Safe Vault Storage: Deposit spare class gear, scrolls, fish, ores, and herbs in your 60-slot vault (expandable to 80 slots via Guild Perks).',
      'Quick-Stack & Auto-Sort: Click Quick-Stack to deposit matching stacks in one tap, or Sort Bank to organize gear by category and class.',
      'In-Person Service: Return to Vaultkeeper Cedric inside the Royal Bank whenever you want to store or withdraw items.'
    ]
  },
  {
    step: 'town_forge',
    npcId: 'npc_blacksmith',
    npcName: 'Orin the Forgemaster',
    npcShortName: 'Orin',
    placeName: "Orin's Smithy (Forge)",
    shortLabel: "Orin's Forge",
    interiorZoneId: 'valenhold_forge',
    portalId: 'portal_enter_valenhold_forge',
    modalId: 'forge',
    iconKey: 'npc_blacksmith',
    accentColor: '#fb923c',
    directionHint: "Walk northeast from the Bank to Orin's stone-chimney Forge with the glowing open hearth.",
    shortTip: 'Temper gear to +10 & slot Scrolls',
    bullets: [
      'Starlight Tempering: Spend Starlight Stones and gold with Orin to upgrade weapons and armor up to +10 for major combat stats.',
      'Scroll Slotting: Apply Upgrade Scrolls to boost ATK, DEF, Crit, or Magic Power — use a Warding Charm on risky Dark Scrolls to protect your item.',
      'Indoor Anvil: Orin also keeps a glowing Smithing Anvil right beside him for forging bars into new equipment.'
    ]
  },
  {
    step: 'town_library',
    npcId: 'npc_librarian',
    npcName: 'Archivist Aldous',
    npcShortName: 'Aldous',
    placeName: 'Valenhold Grand Library',
    shortLabel: 'Grand Library',
    interiorZoneId: 'valenhold_library',
    portalId: 'portal_enter_valenhold_library',
    modalId: 'codex',
    iconKey: 'npc_librarian',
    accentColor: '#60a5fa',
    directionHint: 'Cross Fountain Plaza southeast to the teal-roofed clock-gable Grand Library.',
    shortTip: 'Monster Bestiary & Drop Rates',
    bullets: [
      'Monster Bestiary: Track every monster and boss you have discovered across Lutik, plus species Mastery tiers (10 / 25 / 50 kills) for permanent Gold & Drop Rate bonuses.',
      'Rarity & Drop Rates: Switch to the Rarity & Rates tab to check exact drop percentages, minimum rarities, and class gear badges for every foe.',
      'Scholar Archives: Return to Archivist Aldous anytime to plan your next gear hunt!'
    ]
  }
];

export const TUTORIAL_TOWN_STOP_BY_STEP: Partial<Record<TutorialStepId, TutorialTownStopDef>> = Object.fromEntries(
  TUTORIAL_TOWN_TOUR_STOPS.map((s) => [s.step, s])
);

export const TUTORIAL_TOWN_STOP_BY_NPC: Record<TutorialTownNpcId, TutorialTownStopDef> = Object.fromEntries(
  TUTORIAL_TOWN_TOUR_STOPS.map((s) => [s.npcId, s])
) as Record<TutorialTownNpcId, TutorialTownStopDef>;

export const TUTORIAL_TOWN_NPC_ID_SET = new Set<string>(TUTORIAL_TOWN_TOUR_STOPS.map((s) => s.npcId));

export function isValenholdTutorialStep(raw: unknown): boolean {
  return typeof raw === 'string' && VALENHOLD_TUTORIAL_STEP_SET.has(raw);
}

export function isTutorialTownNpcId(raw: unknown): raw is TutorialTownNpcId {
  return typeof raw === 'string' && TUTORIAL_TOWN_NPC_ID_SET.has(raw);
}

export function getTutorialTownGuideByModal(modalId: string): TutorialTownStopDef | undefined {
  return TUTORIAL_TOWN_TOUR_STOPS.find((s) => s.modalId === modalId);
}

export const TUTORIAL_MENU_IDS: TutorialMenuId[] = [
  'character',
  'inventory',
  'talents',
  'spells',
  'skills',
  'slayer',
  'world_map',
  'quests',
  'party',
  'guild',
  'friends',
  'chat',
  'settings'
];

export const TUTORIAL_MENU_ID_SET = new Set<string>(TUTORIAL_MENU_IDS);

export interface TutorialMenuGuideDef {
  id: TutorialDockEntryId;
  label: string;
  hotkey?: string;
  lessonStep: TutorialStepId;
  shortTip: string;
  tagline: string;
  bullets: string[];
}

/**
 * Complete reference explaining EVERY menu button in the Game Menu Dock.
 * Used by in-window Starfall Guide Banners, Menu Dock hover tips, and the 13-step Tutorial Tracker.
 */
export const TUTORIAL_MENU_GUIDES: Record<TutorialDockEntryId, TutorialMenuGuideDef> = {
  spells: {
    id: 'spells',
    label: 'Abilities',
    hotkey: 'B',
    lessonStep: 'menu_abilities',
    shortTip: 'Action Bars, Main Attack & Ability Tree',
    tagline: 'Customize your Action Bars, swap your Main Attack, and invest Ability Points in the Ability Tree.',
    bullets: [
      'Abilities & Bars: Scroll Beginner, 1st Job & 2nd Job abilities, swap your Main Attack, and bind slots 1–3 across up to 8 radial bars (swap with Tab or ⇄).',
      'Ability Tree Tab: Switch to the Ability Tree tab to spend Ability Points — you start with free points to empower your abilities & unlock mutators!',
      'Unlocking Higher Trees: Higher job Ability Trees unlock once you visit your Class Master in Valenhold Haven for your Lv.10 1st Job and Lv.30 2nd Job.'
    ]
  },
  talents: {
    id: 'talents',
    label: 'Stats',
    hotkey: 'N',
    lessonStep: 'menu_stats',
    shortTip: 'Core Stats & Derived Combat Power',
    tagline: 'Spend Stat Points on STR, DEX, INT & VIT and inspect your live derived combat stats.',
    bullets: [
      'Core Stats: Each level grants +5 Stat Points for STR (Melee ATK), DEX (Distance ATK & Crit), INT (Magic ATK & MP), and VIT (Max HP & DEF).',
      'Auto-Assign & Reset: Use Auto-Assign for a class-tuned spread or grab a Stat Reset Scroll from the Quartermaster anytime.',
      'Job Advancement: Visit Valenhold’s Class Masters (Knight Fortress, Arcane Tower & Archery Tower) to preview & unlock your Lv.10 1st Job and Lv.30 2nd Job!'
    ]
  },
  skills: {
    id: 'skills',
    label: 'Skills',
    hotkey: 'K',
    lessonStep: 'menu_skills',
    shortTip: '15 Skills, Unlock Guides & Diaries',
    tagline: 'Track all 15 Combat & Life Skills, open Level Unlock Guides, Collection Log, Diaries & Hiscores.',
    bullets: [
      'Level Unlock Guides: Click any skill card (try Fishing!) to inspect every rod, tool, zone, and recipe unlocked by level.',
      '15 Combat & Life Skills: 8 Core Skills begin unlocked on Starfall Isle (Combat, Defense, Fishing, Woodcutting, Cooking, Mining, Smithing & Fletching), while 7 Mainland Skills (Herblore, Enchanting, Crafting, Wayfaring, Farming, Ranching & Slayer) unlock through short Valenhold adventures.',
      'More Tabs Above: Track rare drops in Collection Log, earn permanent passives in Zone Diaries, and check Realm Hiscores.'
    ]
  },
  character: {
    id: 'character',
    label: 'Character',
    hotkey: 'C',
    lessonStep: 'menu_gear_bag',
    shortTip: 'Worn gear, 8-Slot Tool Belt & Style',
    tagline: 'Inspect worn equipment, equip gathering tools onto your 8-slot Tool Belt, and customize Style & Loadouts.',
    bullets: [
      'Worn Equipment: Manage Weapon, Offhand, Armor, Helm, Eyewear, Gloves, Boots, Cape, Amulet & Ring — hover or tap any slot to compare stats.',
      '8-Slot Tool Belt: Equip Nets, Rods, Fly Rods, Spears, Harpoons, Axes, Pickaxes & Shears right on the Belt tab so they auto-draw while your weapon stays ready.',
      'Style & Loadouts: Equip earned Titles, visit Mira the Royal Stylist in Valenhold, and save 1-click Gear Loadouts.'
    ]
  },
  inventory: {
    id: 'inventory',
    label: 'Bag',
    hotkey: 'I',
    lessonStep: 'menu_gear_bag',
    shortTip: 'Backpack, Pouches, Sort & Flasks',
    tagline: 'Manage your 32-slot Backpack, inspect Resource Pouches, bind Q/E flasks, Auto-Sort & Lock valuables.',
    bullets: [
      '8-Slot Tool Belt: Clip Nets, Rods, Fly Rods, Spears, Harpoons, Axes, Pickaxes & Shears via Character (C) → Belt or Bag → To Tool Belt so your weapon stays equipped.',
      'Resource Pouches & Quick Flasks: Fish, logs, ores, herbs & rune essence tuck into your Pouches tab while potions & cooked food bind cleanly to Q / E quick slots.',
      'Smart Organization: Auto-Sort stacks, Lock valuables to keep them safe, and sell spare loot at town shops or on the Grand Exchange.'
    ]
  },
  world_map: {
    id: 'world_map',
    label: 'World',
    hotkey: 'M',
    lessonStep: 'menu_adventure',
    shortTip: 'Interactive Parchment Atlas & Fast Travel',
    tagline: 'Drill into regions across the Parchment Atlas, spot friends & quests, and Waystone Fast Travel.',
    bullets: [
      'Regional Drill-Down: Click any continent region (like Heartland Valleys) to zoom in and view every connected town, wild zone, and dungeon inside it.',
      'Waystone Fast Travel: Walk into a zone once to discover it, then fast-travel directly there anytime (or warp home to Valenhold).',
      'One-Way Departure: Starfall Archipelago is a starter haven — once you sail to Valenhold Haven, your mainland journey begins for good.'
    ]
  },
  quests: {
    id: 'quests',
    label: 'Quests',
    hotkey: 'J',
    lessonStep: 'menu_adventure',
    shortTip: 'Quests, Start NPCs, Pins & Bounties',
    tagline: 'Browse Active, Open & Completed quests, check each quest’s Start NPC & location, pin to HUD, and claim Daily Bounties.',
    bullets: [
      'See Where Quests Start: Tap any quest in the list (filter by All, Active, Open, or Done) to see its exact Start NPC, zone/landmark, requirements, and step-by-step journal.',
      'Pin to HUD & Arrows: Tap the Pin icon on any quest to track it on your top-left HUD and point your golden guidance arrow to the next objective.',
      'Daily Bounties Tab: On the mainland, check Town Board contracts, live World Events, and 3 rotating daily tasks for streak bonus chests.'
    ]
  },
  slayer: {
    id: 'slayer',
    label: 'Slayer',
    lessonStep: 'menu_adventure',
    shortTip: 'Hunting contracts, Streaks & Shop',
    tagline: 'Accept Slayer hunting assignments from Slayer Master Vex for Streaks & Slayer Shop rewards.',
    bullets: [
      'Slayer Contracts: Talk to Slayer Master Vex in Valenhold for targeted monster assignments with bonus Slayer XP & damage perks.',
      'Task Streaks: Completing tasks back-to-back grants big Slayer Point jackpots every 5th and 10th task.',
      'Slayer Rewards Shop: Spend Slayer Points on permanent perks, Slayer Helms, task extensions, and task blocks.'
    ]
  },
  party: {
    id: 'party',
    label: 'Party',
    lessonStep: 'menu_social',
    shortTip: '4-player Co-op, PQs & Rifts',
    tagline: 'Form 4-player Parties for bonus XP, Ready Checks, Party Quests, Procedural Rifts & Endless Trials.',
    bullets: [
      'Co-op Combat & XP Bonus: Party members earn bonus XP together — Knights can pull aggro with Taunt while Wizards & Bowmen fire safely.',
      'Party Quest Dungeons (PQs): High-density multi-stage team dungeons with puzzles, waves, and treasure bosses.',
      'Procedural Rifts & Endless Trials: Challenge scaling Rifts and wave-based Trial Arenas with Ready Checks for elite titles, skins & Mythic mounts.'
    ]
  },
  guild: {
    id: 'guild',
    label: 'Guild',
    lessonStep: 'menu_social',
    shortTip: 'Guild Perks, Milestones & Chat',
    tagline: 'Create or join a Guild for Lv.1–10 Realm Perks, Cooperative Milestones, and Guild Chat.',
    bullets: [
      'Guild Perks (Lv.1–10): Level your Guild together to unlock permanent +XP, +Gold, and +10/+20 Bank Vault slot perks.',
      'Cooperative Milestones: Contribute kills, bosses, and skilling harvests toward shared guild rewards and the Lv.10 Sovereign Banner.',
      'Guild Roster: Manage ranks, invite allies, and coordinate World Boss hunts in Guild Chat.'
    ]
  },
  friends: {
    id: 'friends',
    label: 'Friends',
    lessonStep: 'menu_social',
    shortTip: 'Friends, Inspect, Trade & Duels',
    tagline: 'Manage your Friends List, spot Nearby Heroes, Inspect builds, Safe Trade, or Duel 1v1.',
    bullets: [
      'Friends & Nearby Heroes: See online friends, their current zone, and send quick Whispers or Party invites.',
      'Inspect & Safe Trading: View another hero’s worn gear & cosmetics, or use confirmed two-step Trading for items and gold.',
      'Friendly 1v1 Duels: Challenge players in Valenhold Haven to non-lethal duels (ends at 1 HP with instant full heal) to track your W/L record!'
    ]
  },
  chat: {
    id: 'chat',
    label: 'Chat',
    lessonStep: 'menu_system',
    shortTip: 'Chat history & Pixel Emotes',
    tagline: 'Open full Realm, Party, Guild & Whisper chat history alongside animated Pixel Emotes.',
    bullets: [
      'Always-On HUD Chat: Use the collapsible translucent chat box at the bottom-left anytime for Global, Party, Guild, or /w Whispers.',
      'Full History Window: Click ⤢ on the bottom-left HUD chat box anytime for deeper message logs and channel tabs.',
      'Pixel Emotes: Trigger animated character emotes (/wave, /gg, /cheer, /heart, /star) from the emote tray or slash commands!'
    ]
  },
  settings: {
    id: 'settings',
    label: 'Settings',
    lessonStep: 'menu_system',
    shortTip: 'Audio, Minimap, Loot & HUD',
    tagline: 'Customize Music/SFX, Minimap size, Weather, Auto-Gold Pickup, Loot Filter & HUD layout.',
    bullets: [
      'Visual & Audio Controls: Adjust Music/SFX volume, resize or toggle the Minimap, toggle ambient biome Weather, and pick Desktop or Compact HUD.',
      'Loot Quality-of-Life: Turn on Auto-Gold Pickup and set a Minimum Loot Rarity Filter to hide low-tier clutter.',
      'Account Sync: Preferences persist automatically whenever you log in or switch characters.'
    ]
  },
  heroes: {
    id: 'heroes',
    label: 'Heroes',
    lessonStep: 'menu_system',
    shortTip: 'Switch heroes (5-slot roster)',
    tagline: 'Return to your 5-Slot Character Roster anytime to switch classes or forge a new hero.',
    bullets: [
      '5 Character Slots: Keep Knight, Wizard, and Bowman heroes on one account — progress saves automatically before switching.',
      'Account Settings: Access your Character Roster and account options anytime via the Heroes button in the bottom-right of the Menu Dock.'
    ]
  }
};

export interface TutorialStepRequirement {
  step: TutorialStepId;
  title: string;
  /** Menus belonging to this lesson (highlighted in #menu-dock & shown in the tracker) */
  featuredMenus: TutorialDockEntryId[];
  /** Menus the player must open before they can confirm this step ('all' vs 'any') */
  requiredMenus: TutorialMenuId[];
  requireMode: 'action' | 'all' | 'any';
  /** If true, step also requires clicking a Skill card to inspect its Level Unlock Guide */
  requiresSkillGuide?: boolean;
}

export const TUTORIAL_STEP_REQUIREMENTS: Record<TutorialStepId, TutorialStepRequirement> = {
  move: {
    step: 'move',
    title: 'Movement & Controls',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  attack: {
    step: 'attack',
    title: 'Basic Combat',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  ability_move: {
    step: 'ability_move',
    title: 'Movement Ability',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  ability_combat: {
    step: 'ability_combat',
    title: 'Combat Ability',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  menu_abilities: {
    step: 'menu_abilities',
    title: 'Abilities & Tree',
    featuredMenus: ['spells'],
    requiredMenus: ['spells'],
    requireMode: 'all'
  },
  menu_stats: {
    step: 'menu_stats',
    title: 'Character Stats',
    featuredMenus: ['talents'],
    requiredMenus: ['talents'],
    requireMode: 'all'
  },
  gather: {
    step: 'gather',
    title: 'Life Skills',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  menu_skills: {
    step: 'menu_skills',
    title: 'Skills & Unlocks',
    featuredMenus: ['skills'],
    requiredMenus: ['skills'],
    requireMode: 'all',
    requiresSkillGuide: true
  },
  menu_gear_bag: {
    step: 'menu_gear_bag',
    title: 'Character & Bag',
    featuredMenus: ['character', 'inventory'],
    requiredMenus: ['character', 'inventory'],
    requireMode: 'all'
  },
  menu_adventure: {
    step: 'menu_adventure',
    title: 'World & Quests',
    featuredMenus: ['world_map', 'quests', 'slayer'],
    requiredMenus: ['world_map', 'quests', 'slayer'],
    requireMode: 'all'
  },
  menu_town_codex: {
    step: 'menu_town_codex',
    title: 'Valenhold Masters',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  menu_social: {
    step: 'menu_social',
    title: 'Social & Guilds',
    featuredMenus: ['party', 'guild', 'friends'],
    requiredMenus: ['party', 'guild', 'friends'],
    requireMode: 'all'
  },
  menu_system: {
    step: 'menu_system',
    title: 'Chat & Settings',
    featuredMenus: ['chat', 'settings', 'heroes'],
    requiredMenus: ['chat', 'settings'],
    requireMode: 'all'
  },
  depart: {
    step: 'depart',
    title: 'Board the Boat',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  town_pet_sanctuary: {
    step: 'town_pet_sanctuary',
    title: 'Pet Sanctuary',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  town_bank: {
    step: 'town_bank',
    title: 'Royal Bank',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  town_forge: {
    step: 'town_forge',
    title: "Orin's Forge",
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  },
  town_library: {
    step: 'town_library',
    title: 'Grand Library',
    featuredMenus: [],
    requiredMenus: [],
    requireMode: 'action'
  }
};

export function isTutorialStepReadyToAck(tut: PlayerTutorialState | undefined, step: TutorialStepId): boolean {
  if (!tut || tut.completed || tut.step !== step) return false;
  const req = TUTORIAL_STEP_REQUIREMENTS[step];
  if (!req || req.requireMode === 'action') return false;
  const visited = new Set(tut.visitedMenus ?? []);
  const menusReady =
    req.requireMode === 'all'
      ? req.requiredMenus.every((m) => visited.has(m))
      : req.requiredMenus.some((m) => visited.has(m));
  if (!menusReady) return false;
  if (req.requiresSkillGuide && !tut.skillGuideOpened) return false;
  return true;
}

export function getNextTutorialStep(step: TutorialStepId): TutorialStepId {
  const idx = TUTORIAL_STEP_ORDER.indexOf(step);
  if (idx < 0 || idx >= TUTORIAL_STEP_ORDER.length - 1) {
    return TUTORIAL_STEP_ORDER[TUTORIAL_STEP_ORDER.length - 1];
  }
  return TUTORIAL_STEP_ORDER[idx + 1];
}

export function isValidTutorialStepId(raw: unknown): raw is TutorialStepId {
  return typeof raw === 'string' && TUTORIAL_STEP_ORDER.includes(raw as TutorialStepId);
}

export function isValidTutorialMenuId(raw: unknown): raw is TutorialMenuId {
  return typeof raw === 'string' && TUTORIAL_MENU_ID_SET.has(raw);
}

export interface StarfallChapterMeta {
  chapter: number;
  questId: string;
  shortTitle: string;
  zoneId: 'tutorial_island' | 'tutorial_grove' | 'tutorial_ruins' | 'tutorial_harbor';
  zoneName: string;
  npcId: string;
  npcName: string;
  controlTip: string;
  /** Menu IDs that the active stage might ask the player to open (used for gentle non-spam spotlighting). */
  stageMenuSpotlights?: Record<string, TutorialMenuId[]>;
}

export const STARFALL_CHAPTER_META: StarfallChapterMeta[] = [
  {
    chapter: 1,
    questId: 'quest_tut_01_awakening',
    shortTitle: 'Waking on the Shore',
    zoneId: 'tutorial_island',
    zoneName: 'Starfall Landing',
    npcId: 'npc_tutorial_guide',
    npcName: 'Elder Lyra',
    controlTip: 'Move with WASD or Joystick • Open Quests (J) or tap your tracker to see where quests start',
    stageMenuSpotlights: {
      equip_novice_cape: ['inventory', 'character'],
      inspect_quest_journal: ['quests']
    }
  },
  {
    chapter: 2,
    questId: 'quest_tut_02_training_yard',
    shortTitle: 'Blade, Spell & Step',
    zoneId: 'tutorial_island',
    zoneName: 'Starfall Landing',
    npcId: 'npc_tut_captain',
    npcName: 'Captain Garrick',
    controlTip: 'Attack with Space/Whack • Dash with Step (Shift) • Aim Pebble (Slot 1)',
    stageMenuSpotlights: {
      spend_ability_point: ['spells'],
      spend_stat_point: ['talents']
    }
  },
  {
    chapter: 3,
    questId: 'quest_tut_03_grove_survival',
    shortTitle: 'Shore, Timber & Hearth',
    zoneId: 'tutorial_grove',
    zoneName: 'Starfall Grove',
    npcId: 'npc_tut_angler',
    npcName: 'Old Reed the Angler',
    controlTip: 'Meet Reed (Fish), Callum (Logs) & Pip (Cook) • Equip tools to Tool Belt from Bag (I) • Bind Food to Q!',
    stageMenuSpotlights: {
      equip_reed_net: ['inventory'],
      inspect_tool_belt: ['character'],
      equip_callum_hatchet: ['inventory'],
      inspect_resource_pouches: ['inventory'],
      bind_food_quickslot: ['inventory']
    }
  },
  {
    chapter: 4,
    questId: 'quest_tut_04_copper_and_anvil',
    shortTitle: 'Quarry & Bronze Anvil',
    zoneId: 'tutorial_grove',
    zoneName: 'Starfall Grove',
    npcId: 'npc_tut_miner',
    npcName: 'Prospector Taggart',
    controlTip: 'Mine Copper with Taggart • Smelt Bronze at the Anvil, then forge your blade or carve your bow/staff at the Fletching Bench!',
    stageMenuSpotlights: {
      equip_taggart_pickaxe: ['inventory'],
      equip_bronze_weapon: ['inventory', 'character'],
      inspect_skills_guide: ['skills']
    }
  },
  {
    chapter: 5,
    questId: 'quest_tut_05_herbs_and_runes',
    shortTitle: 'Ruin Glade Proving Ground',
    zoneId: 'tutorial_ruins',
    zoneName: 'Starfall Ruin Glade',
    npcId: 'npc_tut_mystic',
    npcName: 'Mystic Talia',
    controlTip: 'Take Talia’s Sapphire Potions (Bind E) & Elixir of Might (Drink from Bag) • Clear the Northern Ruins!',
    stageMenuSpotlights: {
      bind_mp_quickslot: ['inventory'],
      drink_first_elixir: ['inventory']
    }
  },
  {
    chapter: 6,
    questId: 'quest_tut_06_harbor_trial',
    shortTitle: 'Harbor Town & Pinch Cove',
    zoneId: 'tutorial_harbor',
    zoneName: 'Starfall Harbor',
    npcId: 'npc_tut_harbormaster',
    npcName: 'Harbormaster Voss',
    controlTip:
      'Accept & turn in BOTH Harbor Tasks (Patrol + Delivery) at the Task Board • Trade with Maren • Step out of King Pinch’s red ring • Board Sailboat!',
    stageMenuSpotlights: {
      chart_world_map: ['world_map']
    }
  }
];

export const STARFALL_TUTORIAL_QUEST_ORDER: string[] = STARFALL_CHAPTER_META.map((c) => c.questId);

export const STARFALL_CHAPTER_BY_QUEST_ID: Record<string, StarfallChapterMeta> = Object.fromEntries(
  STARFALL_CHAPTER_META.map((c) => [c.questId, c])
);

export const STARFALL_PRACTICE_TOOL_IDS = new Set<string>([
  'starfall_practice_net',
  'starfall_practice_hatchet',
  'starfall_practice_pickaxe',
  'starfall_practice_shears'
]);
