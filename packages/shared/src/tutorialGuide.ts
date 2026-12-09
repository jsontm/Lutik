import type {
  PlayerTutorialState,
  TutorialDirection,
  TutorialDockEntryId,
  TutorialMenuId,
  TutorialStepId
} from './types.js';

export const TUTORIAL_MOVE_DIRECTIONS: TutorialDirection[] = ['up', 'down', 'left', 'right'];
export const TUTORIAL_MOVE_DIR_THRESHOLD = 0.4;
export const TUTORIAL_ATTACK_GOAL = 6;
export const TUTORIAL_COMBAT_ABILITY_GOAL = 3;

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
  'menu_town_codex',
  'menu_social',
  'menu_system',
  'depart'
];

export const TUTORIAL_MENU_IDS: TutorialMenuId[] = [
  'character',
  'inventory',
  'talents',
  'spells',
  'skills',
  'slayer',
  'world_map',
  'pets',
  'quests',
  'forge',
  'bank',
  'party',
  'guild',
  'friends',
  'codex',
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
 * Complete reference explaining EVERY single button in the 18-item Game Menu Dock.
 * Used by in-window Starfall Guide Banners, Menu Dock hover tips, and the 14-step Tutorial Tracker.
 */
export const TUTORIAL_MENU_GUIDES: Record<TutorialDockEntryId, TutorialMenuGuideDef> = {
  spells: {
    id: 'spells',
    label: 'Abilities',
    lessonStep: 'menu_abilities',
    shortTip: 'Job skills & radial Action Bars',
    tagline: 'Browse Beginner, 1st Job & 2nd Job abilities and customize your radial Action Bars.',
    bullets: [
      'Job-Tier Sections: Scroll down to preview your active Beginner abilities now, plus Lv.10 1st Job and Lv.30 2nd Job skills ahead.',
      'Custom Radial Bars: Click an ability (or potion/food), then click slot 1, 2, or 3 to bind it. Build up to 8 bars and swap mid-fight with Tab (or ⇄).',
      'Active Combat Roles: Mix burst attacks, movement dodges (to escape red boss telegraphs), and heals or shields.'
    ]
  },
  talents: {
    id: 'talents',
    label: 'Stats',
    hotkey: 'K',
    lessonStep: 'menu_stats',
    shortTip: 'Attribute/Skill Points & Job Trials',
    tagline: 'Spend Attribute Points (AP), unlock Ability Tree passives/mutators (SP), and track Job Advancement.',
    bullets: [
      'Core Stats (AP): Each level grants Attribute Points for STR (Melee ATK), DEX (Distance ATK & Crit), INT (Magic ATK & MP), and VIT (Max HP & DEF).',
      'Ability Tree (SP): Switch to the Ability Tree tab to spend Skill Points — you already start with 1 free SP to empower your skills & passives!',
      'Jobs Tab: Track your path from Beginner (Lv.1–9) → 1st Job (Lv.10 Knight/Wizard/Bowman) → 2nd Job Specialization (Lv.30) via Valenhold’s Class Masters in the Knight Fortress, Arcane Tower & Archery Tower.'
    ]
  },
  skills: {
    id: 'skills',
    label: 'Skills',
    lessonStep: 'menu_skills',
    shortTip: '12 Skills, Unlock Guides & Diaries',
    tagline: 'Track all 12 Combat & Life Skills, open Level Unlock Guides, Collection Log, Diaries & Hiscores.',
    bullets: [
      'Level Unlock Guides: Click any skill card (try Fishing!) to inspect every rod, tool, zone, and recipe unlocked by level.',
      '12 Combat & Life Skills: Melee, Magic, Distance & Defense level through fighting; Fishing, Woodcutting, Cooking, Mining, Smithing, Herblore, Runecrafting & Slayer level through skilling.',
      'More Tabs Above: Track rare drops in Collection Log, earn permanent passives in Zone Diaries, and check Realm Hiscores.'
    ]
  },
  character: {
    id: 'character',
    label: 'Character',
    hotkey: 'C',
    lessonStep: 'menu_gear_bag',
    shortTip: 'Worn gear, Cosmetics & Loadouts',
    tagline: 'Inspect worn equipment, total combat stats, Cosmetics/Titles, and 1-click Gear Loadouts.',
    bullets: [
      'Worn Equipment: Manage Weapon, Offhand, Armor, Helm, Gloves, Boots, Cape, Amulet & Ring — hover or tap any slot to compare stats.',
      'Style & Titles Tab: Equip earned Titles and visit Mira the Royal Stylist in Valenhold for custom hair styles & cloak dyes.',
      'Gear Loadout Presets: Save Combat vs Skilling gear sets at the bottom of this window to swap outfits in one click outside combat.'
    ]
  },
  inventory: {
    id: 'inventory',
    label: 'Bag',
    hotkey: 'I / B',
    lessonStep: 'menu_gear_bag',
    shortTip: 'Backpack, tools, flasks & Sell All',
    tagline: 'Manage your 32-slot Backpack, equip skilling tools, bind Q/E flasks, Auto-Sort, Lock & Sell loot.',
    bullets: [
      'Deliberate Tool Equipping: Fishing Poles, Woodcutting Hatchets & Mining Pickaxes must be held in your Weapon slot to gather (and deal tiny damage in combat).',
      'Quick Flasks & Smart Tools: Bind potions or cooked food to Q / E quick slots, click Auto-Sort to tidy stacks, and Lock Valuables before using Sell All or Sell Junk.',
      'Side-by-Side Mode: Click "+ Character" in this titlebar to keep your Bag and Worn Equipment open together!'
    ]
  },
  world_map: {
    id: 'world_map',
    label: 'World',
    hotkey: 'N',
    lessonStep: 'menu_adventure',
    shortTip: '17-zone Atlas & Waystone Travel',
    tagline: 'Explore the 17-zone Realm Atlas, inspect zone level ranges, and Waystone Fast Travel.',
    bullets: [
      '17 Connected Realms: Hover or tap any zone to preview its recommended level, biome theme, monsters, and gathering spots.',
      'Waystone Fast Travel: Walk into a zone once to discover it, then fast-travel directly there anytime (or warp home to Valenhold).',
      'One-Way Departure: Starfall Isle does not appear on the mainland map — once you sail to Valenhold Haven, you cannot return.'
    ]
  },
  quests: {
    id: 'quests',
    label: 'Quests',
    hotkey: 'J',
    lessonStep: 'menu_adventure',
    shortTip: 'Story quests, pins & Daily Bounties',
    tagline: 'Track Story & Tool-Unlock Quests, pin objectives to your HUD, and claim Daily Bounties.',
    bullets: [
      'Tool & Job Unlocks: Valenhold quests unlock your Fishing Pole, Woodcutting Hatchet, Mining Pickaxe, Apothecary Mortar, and Lv.10/Lv.30 Job Promotions.',
      'Pin to HUD: Pin any active quest for a subtle 1-line objective tracker without cluttering your screen.',
      'Daily Bounties Tab: Finish 3 rotating daily tasks for gold, XP, a 3/3 Bonus Chest, and daily streaks.'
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
  forge: {
    id: 'forge',
    label: 'Forge',
    lessonStep: 'menu_town_codex',
    shortTip: 'Enhance gear +1–10 & Scrolls',
    tagline: 'Enhance gear up to +10 at Orin the Forgemaster, apply Upgrade Scrolls, and guard with Safe Charms.',
    bullets: [
      'Gear Enhancement (+1 to +10): Upgrade weapons and armor using Gold & Enhancement Stones (+14% base stats per level).',
      'Upgrade Scrolls: Apply 30%, 60%, or 100% Scrolls to spend item scroll slots for permanent extra Attack, Defense, or Crit.',
      'Safe Charms: Enable a Safe Charm on risky high-level upgrades so a failed attempt never downgrades your gear.'
    ]
  },
  bank: {
    id: 'bank',
    label: 'Bank',
    lessonStep: 'menu_town_codex',
    shortTip: 'Town Vault & Grand Exchange',
    tagline: 'Store spare gear & materials in your 60–80 slot Valenhold Vault and browse the Grand Exchange.',
    bullets: [
      'Valenhold Bank Vault: Stash tools, potions, crafting ore/logs, and off-spec gear with Auto-Sort and Quick-Stack (respects locked items).',
      'Guild Vault Expansion: Leveling up a Guild expands your personal vault capacity from 60 → 70 → 80 slots.',
      'Grand Exchange Market: Buy and sell gear or materials realm-wide with offline mailbox payouts via Clerk Aurelia!'
    ]
  },
  pets: {
    id: 'pets',
    label: 'Pets',
    hotkey: 'V',
    lessonStep: 'menu_town_codex',
    shortTip: 'Follower Pets & Collectible Mounts',
    tagline: 'Summon passive Follower Pets and ride Collectible Mounts for rapid travel across zones.',
    bullets: [
      'Follower Pets: Unlock loyal companions through bosses, skilling, and quests for passive bonuses like bonus Gold, XP, or Drop Luck.',
      'Collectible Mounts: Ride mounts for a big speed boost between zones (combat is locked while mounted; tap the tiny HUD dismount button or press V to hop off).',
      'Rare Unlocks: Earn prestige mounts from World Bosses, Outer Realms Story Quests, and Endless Trial Wave 10!'
    ]
  },
  codex: {
    id: 'codex',
    label: 'Drops',
    lessonStep: 'menu_town_codex',
    shortTip: 'Monster Bestiary & Drop Tables',
    tagline: 'Inspect the Monster Bestiary (species kill mastery bonuses) and Drop Rate & Rarity Codex.',
    bullets: [
      'Monster Bestiary: Track kills per enemy species to unlock their exact loot tables and permanent +Gold / +Drop Rate mastery bonuses!',
      'Rarity Tiers: Review drop odds and stat multipliers from Common → Uncommon → Rare → Epic → Legendary → Mythic.',
      'Smart Farming: Check which monsters drop specific weapons, scrolls, or skilling rares before setting out.'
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
      'Full History Window: Open this window (or click ⤢ on the HUD chat box) for deeper message logs and channel tabs.',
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
    title: 'Abilities & Bars',
    featuredMenus: ['spells'],
    requiredMenus: ['spells'],
    requireMode: 'all'
  },
  menu_stats: {
    step: 'menu_stats',
    title: 'Stats & Job Tree',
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
    title: 'Town & Drops',
    featuredMenus: ['forge', 'bank', 'pets', 'codex'],
    requiredMenus: ['forge', 'bank', 'pets', 'codex'],
    requireMode: 'all'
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
  if (idx < 0 || idx >= TUTORIAL_STEP_ORDER.length - 1) return 'depart';
  return TUTORIAL_STEP_ORDER[idx + 1];
}

export function isValidTutorialStepId(raw: unknown): raw is TutorialStepId {
  return typeof raw === 'string' && TUTORIAL_STEP_ORDER.includes(raw as TutorialStepId);
}

export function isValidTutorialMenuId(raw: unknown): raw is TutorialMenuId {
  return typeof raw === 'string' && TUTORIAL_MENU_ID_SET.has(raw);
}
