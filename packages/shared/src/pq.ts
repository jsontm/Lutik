import type { Rarity } from './types.js';

export type PqStageKind =
  | 'kill_count'
  | 'coupon_collect'
  | 'activate_obelisks'
  | 'rune_puzzle'
  | 'defeat_boss'
  | 'pass_collect'
  | 'search_reliquaries'
  | 'defeat_miniboss'
  | 'lantern_hunt'
  | 'weight_plates'
  | 'star_sequence'
  | 'miniboss_chimes'
  | 'bonus_room';

export interface PqStageDef {
  title: string;
  objectiveText: string;
  kind: PqStageKind;
  goal: number;
  spawns: Array<{ templateId: string; x: number; y: number }>;
  /** Optional zone title shown on HUD / portal when this stage owns its own connected map */
  roomName?: string;
}

export interface PqMilestoneRewardDef {
  id: string;
  requiredClears: number;
  /** If set, can be claimed repeatedly every N clears (e.g. 10, 20, 30...) */
  repeatableEvery?: number;
  templateId: string;
  title: string;
  note: string;
}

export interface PqDefinition {
  id: string;
  name: string;
  minLevel: number;
  recommendedLevelRange?: string;
  recommendedParty: string;
  durationMs: number;
  mapTemplateId: string;
  /** When true, every stage is its own connected one-way instanced chamber */
  multiZone?: boolean;
  description: string;
  rewardXp: number;
  rewardGold: number;
  rewardStones: number;
  rewardTokens: number;
  guaranteedMinRarity: Rarity;
  /** Exclusive rewards unlocked strictly by clearing this PQ multiple times */
  milestones?: PqMilestoneRewardDef[];
  /** True for 8-Player Multi-Party Guild Raids with weekly lockout core bonuses */
  isRaid?: boolean;
  /** Maximum players allowed per instance (defaults to 4 for PQs, 8 for Guild Raids) */
  maxPlayers?: number;
  /** Weekly lockout window in ms for guaranteed bonus Raid Core + bonus Raid Tokens */
  weeklyLockoutMs?: number;
  /** Guaranteed masterwork core awarded on the first raid clear each lockout window */
  raidMasterworkCoreTemplateId?: string;
  /** Extra PQ/Raid tokens awarded on the first raid clear each lockout window */
  weeklyBonusTokens?: number;
  stages: PqStageDef[];
}

export const MAX_RAID_PLAYERS = 8;
export const RAID_SHIELD_BREAK_VULN_MS = 8_000;

/**
 * Computes the deterministic ISO-8601 UTC calendar week key (e.g. "2027-W01"),
 * resetting every Monday at 00:00:00 UTC for weekly Raid Boss-Core lockouts.
 */
export function getIsoUtcWeekKey(nowMs: number): string {
  const d = new Date(nowMs);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  // ISO week date: Thursday decides the week-year; Monday = 1 .. Sunday = 7
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

/** Returns the UTC timestamp (ms) of the next Monday 00:00:00 UTC weekly Raid reset strictly after `nowMs`. */
export function getNextIsoUtcWeekResetMs(nowMs: number): number {
  const d = new Date(nowMs);
  const dayNum = d.getUTCDay() || 7; // Mon=1 .. Sun=7
  const daysUntilNextMonday = 8 - dayNum;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + daysUntilNextMonday, 0, 0, 0, 0);
}

/** Returns true if the player already claimed the guaranteed Weekly Raid Core for `raidId` in the current ISO UTC week. */
export function isRaidWeeklyCoreClaimed(
  raidWeeklyClears: Record<string, number> | undefined,
  raidId: string,
  nowMs: number
): boolean {
  const lastClearMs = raidWeeklyClears?.[raidId];
  if (!lastClearMs || !Number.isFinite(lastClearMs) || lastClearMs <= 0) return false;
  return getIsoUtcWeekKey(lastClearMs) === getIsoUtcWeekKey(nowMs);
}

/** Computes how many claims of `milestone` are currently ready for `clears` and `alreadyClaimed`. */
export function getAvailablePqMilestoneClaims(
  milestone: PqMilestoneRewardDef,
  clears: number,
  alreadyClaimed: number
): number {
  const safeClears = Math.max(0, Math.floor(clears || 0));
  const safeClaimed = Math.max(0, Math.floor(alreadyClaimed || 0));
  if (milestone.repeatableEvery && milestone.repeatableEvery > 0) {
    if (safeClears < milestone.requiredClears) return 0;
    const totalEarned = 1 + Math.floor((safeClears - milestone.requiredClears) / milestone.repeatableEvery);
    return Math.max(0, totalEarned - safeClaimed);
  }
  return safeClears >= milestone.requiredClears && safeClaimed < 1 ? 1 : 0;
}

export const PQ_DEFINITIONS: Record<string, PqDefinition> = {
  fractured_belfry: {
    id: 'fractured_belfry',
    name: 'Fractured Belfry PQ',
    minLevel: 10,
    recommendedLevelRange: 'Lv.10–15',
    recommendedParty: 'Solo or 1–4 Players',
    durationMs: 25 * 60 * 1000,
    mapTemplateId: 'pq_belfry',
    multiZone: true,
    description:
      'Flagship 9-Zone One-Way Expedition (Lv.10–15): ascend the ancient clockwork spire through 9 connected chambers — Gear Pass Hunt, Reliquary Caskets, Twin Sentinels Miniboss, Shadowed Lantern Passage, Echoing Weight Plates, Ascending Star-Walk, Bell-Ringer Miniboss, Horologium Final Boss, and the 45s Gilded Bell-Vault!',
    rewardXp: 3600,
    rewardGold: 520,
    rewardStones: 4,
    rewardTokens: 5,
    guaranteedMinRarity: 'rare',
    milestones: [
      {
        id: 'belfry_monocle_3',
        requiredClears: 3,
        templateId: 'belfry_apprentice_monocle',
        title: '3 Clears — Belfry Apprentice Monocle',
        note: 'Rare Eyewear (+4 ATK/MAG/DEF, +35 HP, +2% Crit, +3% SPD • 5 Scroll Slots)'
      },
      {
        id: 'belfry_spectacles_10',
        requiredClears: 10,
        repeatableEvery: 10,
        templateId: 'cracked_astrolabe_spectacles',
        title: '10 Clears — Cracked Astrolabe Spectacles',
        note: 'Signature Epic Eyewear (+10 ATK/MAG, +8 DEF, +85 HP, +6% Crit/SPD, 7 Scroll Slots + ★ Aspect • Repeatable every 10 clears!)'
      },
      {
        id: 'belfry_gilded_25',
        requiredClears: 25,
        templateId: 'gilded_astrolabe_spectacles',
        title: '25 Clears — Gilded Astrolabe Spectacles',
        note: 'Mythic Veteran Eyewear (+16 ATK/MAG, +12 DEF, +135 HP, +9% Crit/SPD, 7 Scroll Slots + ★ Aspect)'
      }
    ],
    stages: [
      {
        title: 'Stage 1: Belfry Vestibule',
        roomName: 'Belfry Vestibule (1/9)',
        objectiveText: 'Slay Clockwork Rats & Gargoyles and collect 10 Belfry Gear Passes',
        kind: 'pass_collect',
        goal: 10,
        spawns: [
          { templateId: 'clockwork_rat', x: 5, y: 10 },
          { templateId: 'clockwork_rat', x: 8, y: 9 },
          { templateId: 'clockwork_rat', x: 15, y: 9 },
          { templateId: 'clockwork_rat', x: 18, y: 10 },
          { templateId: 'clockwork_rat', x: 7, y: 6 },
          { templateId: 'clockwork_rat', x: 16, y: 6 },
          { templateId: 'belfry_gargoyle', x: 5, y: 4 },
          { templateId: 'belfry_gargoyle', x: 11, y: 5 },
          { templateId: 'belfry_gargoyle', x: 18, y: 4 },
          { templateId: 'clockwork_rat', x: 12, y: 8 },
          { templateId: 'belfry_gargoyle', x: 9, y: 4 },
          { templateId: 'belfry_gargoyle', x: 14, y: 4 }
        ]
      },
      {
        title: 'Stage 2: Cracked Reliquaries',
        roomName: 'Vault of Cracked Reliquaries (2/9)',
        objectiveText: 'Crack open Reliquary Caskets to find 5 hidden Gear Passes (beware trapped mimics!)',
        kind: 'search_reliquaries',
        goal: 5,
        spawns: [
          { templateId: 'clockwork_rat', x: 10, y: 8 },
          { templateId: 'clockwork_rat', x: 13, y: 8 }
        ]
      },
      {
        title: 'Stage 3: Twin Sentinels Miniboss',
        roomName: 'Gallery of the Twin Sentinels (3/9)',
        objectiveText: 'Shatter the 2 Aegis Pylons to break his shield, then defeat the Brass Automaton Captain!',
        kind: 'defeat_miniboss',
        goal: 1,
        spawns: [
          { templateId: 'brass_automaton_captain', x: 13, y: 5 },
          { templateId: 'pendulum_construct', x: 7, y: 8 },
          { templateId: 'pendulum_construct', x: 18, y: 8 },
          { templateId: 'belfry_gargoyle', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 4: Shadowed Passage',
        roomName: 'The Shadowed Passage (4/9)',
        objectiveText: 'Fan out in the dark: ignite all 3 Brazier Lanterns and slay 6 Shadow Lurkers',
        kind: 'lantern_hunt',
        goal: 9,
        spawns: [
          { templateId: 'shadow_lurker', x: 5, y: 9 },
          { templateId: 'shadow_lurker', x: 9, y: 6 },
          { templateId: 'shadow_lurker', x: 13, y: 8 },
          { templateId: 'shadow_lurker', x: 17, y: 6 },
          { templateId: 'shadow_lurker', x: 20, y: 9 },
          { templateId: 'shadow_lurker', x: 13, y: 4 },
          { templateId: 'shadow_lurker', x: 7, y: 4 },
          { templateId: 'shadow_lurker', x: 19, y: 4 }
        ]
      },
      {
        title: 'Stage 5: Hall of Echoing Weights',
        roomName: 'Hall of Echoing Weights (5/9)',
        objectiveText: 'Weight 3 of the 5 Brass Plates (I–V) — tap plates to drop Brass Counterweights if <3 heroes — then tap the Astrolabe Arbiter!',
        kind: 'weight_plates',
        goal: 3,
        spawns: []
      },
      {
        title: 'Stage 6: Ascending Star-Walk',
        roomName: 'The Ascending Star-Walk (6/9)',
        objectiveText: 'Cross all 5 Astral Rows by finding the safe Star Tile (1–3) on each row — safe tiles glow gold for teammates!',
        kind: 'star_sequence',
        goal: 5,
        spawns: []
      },
      {
        title: 'Stage 7: Bell-Ringer Miniboss',
        roomName: 'Antechamber of the Bell-Ringer (7/9)',
        objectiveText: 'Defeat the Belfry Chronomancer! Ring Bronze Chimes I → II → III in order to stun & shatter him!',
        kind: 'miniboss_chimes',
        goal: 1,
        spawns: [
          { templateId: 'belfry_chronomancer', x: 13, y: 5 },
          { templateId: 'clockwork_knight', x: 8, y: 8 },
          { templateId: 'clockwork_knight', x: 17, y: 8 }
        ]
      },
      {
        title: 'Stage 8: Shattered Orrery (Final Boss)',
        roomName: 'The Shattered Orrery (8/9)',
        objectiveText: 'Vanquish Horologium, Sovereign of the Fracture to unlock the 45s Gilded Bell-Vault!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'horologium_boss', x: 14, y: 6 },
          { templateId: 'clockwork_knight', x: 8, y: 9 },
          { templateId: 'clockwork_knight', x: 19, y: 9 }
        ]
      },
      {
        title: 'Stage 9: Gilded Bell-Vault (Bonus)',
        roomName: 'The Gilded Bell-Vault (9/9)',
        objectiveText: 'Plunder as many Golden Vault Chests as you can before the 45s Bonus Timer expires!',
        kind: 'bonus_room',
        goal: 10,
        spawns: []
      }
    ]
  },
  moonlit_crypt: {
    id: 'moonlit_crypt',
    name: 'Moonlit Crypt PQ',
    minLevel: 6,
    recommendedParty: 'Solo or 1–4 Players',
    durationMs: 10 * 60 * 1000,
    mapTemplateId: 'pq_crypt',
    description:
      'Era 1 Starter Party Quest (Lv.6–10): shatter the Crypt Seal Guardians, attune all 3 Mystic Obelisks, topple the Crypt Shadow Acolyte, then raid the 45s Bonus Chest Room!',
    rewardXp: 2400,
    rewardGold: 280,
    rewardStones: 3,
    rewardTokens: 3,
    guaranteedMinRarity: 'rare',
    stages: [
      {
        title: 'Stage 1: Seal Breakers',
        objectiveText: 'Defeat 5 Crypt Guardians to unseal the inner chamber',
        kind: 'kill_count',
        goal: 5,
        spawns: [
          { templateId: 'wild_boar', x: 5, y: 10 },
          { templateId: 'wild_boar', x: 9, y: 9 },
          { templateId: 'quarry_bat', x: 13, y: 9 },
          { templateId: 'quarry_bat', x: 17, y: 10 },
          { templateId: 'briar_spider', x: 7, y: 7 },
          { templateId: 'briar_spider', x: 15, y: 7 },
          { templateId: 'quarry_bat', x: 11, y: 5 },
          { templateId: 'wild_boar', x: 11, y: 11 }
        ]
      },
      {
        title: 'Stage 2: Obelisk Trial',
        objectiveText: 'Tap all 3 glowing Mystic Obelisks while holding off guards',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'quarry_bat', x: 5, y: 6 },
          { templateId: 'briar_spider', x: 16, y: 6 },
          { templateId: 'wild_boar', x: 8, y: 9 },
          { templateId: 'quarry_bat', x: 14, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Crypt Shadow Acolyte',
        objectiveText: 'Defeat the Crypt Shadow Acolyte to unlock the 45s Bonus Treasure Room!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'crypt_acolyte_boss', x: 11, y: 5 },
          { templateId: 'quarry_bat', x: 7, y: 6 },
          { templateId: 'quarry_bat', x: 15, y: 6 },
          { templateId: 'briar_spider', x: 11, y: 9 }
        ]
      }
    ]
  },
  kerning_vault: {
    id: 'kerning_vault',
    name: 'Runic Vault PQ',
    minLevel: 14,
    recommendedParty: 'Solo or 1–4 Players',
    durationMs: 11 * 60 * 1000,
    mapTemplateId: 'pq_crypt',
    description:
      'Era 1 Capstone Vault Trial (Lv.14–19): collect 5 Vault Coupons, crack the 3-Plate Rune Combination Puzzle, defeat the Crypt Warden, and loot the 45s Bonus Room!',
    rewardXp: 4600,
    rewardGold: 480,
    rewardStones: 4,
    rewardTokens: 4,
    guaranteedMinRarity: 'rare',
    stages: [
      {
        title: 'Stage 1: Coupon Hunt',
        objectiveText: 'Defeat Vault Guardians & collect 5 Vault PQ Coupons',
        kind: 'coupon_collect',
        goal: 5,
        spawns: [
          { templateId: 'briar_spider', x: 5, y: 10 },
          { templateId: 'briar_spider', x: 17, y: 10 },
          { templateId: 'timber_wolf', x: 6, y: 8 },
          { templateId: 'timber_wolf', x: 16, y: 8 },
          { templateId: 'moss_troll', x: 9, y: 7 },
          { templateId: 'moss_troll', x: 13, y: 7 },
          { templateId: 'timber_wolf', x: 11, y: 6 },
          { templateId: 'deep_crawler', x: 8, y: 10 },
          { templateId: 'deep_crawler', x: 14, y: 10 }
        ]
      },
      {
        title: 'Stage 2: 3-Plate Rune Combination',
        objectiveText: 'Tap the 3 Rune Plates to align the secret Sun/Moon/Star combo (watch X/3 feedback!)',
        kind: 'rune_puzzle',
        goal: 3,
        spawns: [
          { templateId: 'timber_wolf', x: 5, y: 6 },
          { templateId: 'timber_wolf', x: 17, y: 6 },
          { templateId: 'deep_crawler', x: 9, y: 9 },
          { templateId: 'moss_troll', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Vault Guardian Boss',
        objectiveText: 'Defeat the Vault Crypt Warden to open the 45s Bonus Treasure Chests!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'crypt_warden_boss', x: 11, y: 5 },
          { templateId: 'timber_wolf', x: 7, y: 6 },
          { templateId: 'timber_wolf', x: 15, y: 6 },
          { templateId: 'moss_troll', x: 11, y: 9 }
        ]
      }
    ]
  },
  sunken_sanctum: {
    id: 'sunken_sanctum',
    name: 'Sunken Sanctum PQ',
    minLevel: 28,
    recommendedParty: '2–4 Players',
    durationMs: 12 * 60 * 1000,
    mapTemplateId: 'pq_sanctum',
    description:
      'Era 2 Frontier Sanctum Trial (Lv.28–40): gather 6 Sanctum Coupons, solve the 3-Plate Astral Rune Combination, vanquish the Abyssal Archlich, and raid the 45s Bonus Chest Room!',
    rewardXp: 24000,
    rewardGold: 720,
    rewardStones: 5,
    rewardTokens: 6,
    guaranteedMinRarity: 'epic',
    stages: [
      {
        title: 'Stage 1: Sanctum Coupons',
        objectiveText: 'Slay Sanctum Defenders & collect 6 Vault PQ Coupons',
        kind: 'coupon_collect',
        goal: 6,
        spawns: [
          { templateId: 'goblin_cutthroat', x: 6, y: 12 },
          { templateId: 'goblin_scout', x: 9, y: 12 },
          { templateId: 'meadow_skeleton', x: 13, y: 12 },
          { templateId: 'meadow_skeleton', x: 16, y: 11 },
          { templateId: 'crypt_skeleton', x: 7, y: 9 },
          { templateId: 'crypt_skeleton', x: 15, y: 9 },
          { templateId: 'bone_archer', x: 11, y: 10 },
          { templateId: 'bone_archer', x: 11, y: 8 },
          { templateId: 'crypt_skeleton', x: 7, y: 7 },
          { templateId: 'bone_archer', x: 15, y: 7 }
        ]
      },
      {
        title: 'Stage 2: Astral Rune Combination',
        objectiveText: 'Cycle the 3 Astral Rune Plates until all 3 runes match!',
        kind: 'rune_puzzle',
        goal: 3,
        spawns: [
          { templateId: 'crypt_skeleton', x: 6, y: 6 },
          { templateId: 'crypt_skeleton', x: 16, y: 6 },
          { templateId: 'meadow_skeleton', x: 9, y: 9 },
          { templateId: 'bone_archer', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Throne of the Archlich',
        objectiveText: 'Vanquish the Abyssal Archlich to unlock the 45s Mythic Bonus Room!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'abyssal_archlich_boss', x: 11, y: 5 },
          { templateId: 'crypt_skeleton', x: 7, y: 6 },
          { templateId: 'crypt_skeleton', x: 15, y: 6 },
          { templateId: 'bone_archer', x: 8, y: 9 },
          { templateId: 'bone_archer', x: 14, y: 9 }
        ]
      }
    ]
  },
  ironfang_warfront: {
    id: 'ironfang_warfront',
    name: 'Ironfang Warfront PQ',
    minLevel: 26,
    recommendedLevelRange: 'Lv.26–36',
    recommendedParty: 'Solo or 1–4 Players',
    durationMs: 22 * 60 * 1000,
    mapTemplateId: 'pq_warfront',
    multiZone: true,
    description:
      'Era 2 Flagship 6-Zone One-Way Siege Expedition (Lv.26–36): smash the Outer Siege Barricade, raid the Munitions Cache Yard, shatter Twin Shield Pylons to topple Siege-Captain Grak, silence 3 War-Horn Beacons, vanquish Overlord Vragh, and plunder the 45s Ironfang Spoils Vault!',
    rewardXp: 30000,
    rewardGold: 860,
    rewardStones: 6,
    rewardTokens: 7,
    guaranteedMinRarity: 'epic',
    milestones: [
      {
        id: 'warfront_goggles_3',
        requiredClears: 3,
        templateId: 'ironfang_scout_goggles',
        title: '3 Clears — Ironfang Scout Goggles',
        note: 'Rare Era 2 Eyewear (+12 ATK/MAG, +10 DEF, +95 HP, +5% Crit, +5% SPD • 5 Scroll Slots)'
      },
      {
        id: 'warfront_visor_10',
        requiredClears: 10,
        repeatableEvery: 10,
        templateId: 'warfront_tactician_visor',
        title: '10 Clears — Warfront Tactician Visor',
        note: 'Signature Epic Eyewear (+20 ATK/MAG, +15 DEF, +155 HP, +8% Crit/SPD, 7 Scroll Slots + ★ Aspect • Repeatable every 10 clears!)'
      },
      {
        id: 'warfront_sovereign_25',
        requiredClears: 25,
        templateId: 'sovereign_ironfang_visor',
        title: '25 Clears — Sovereign Ironfang Visor',
        note: 'Mythic Era 2 Veteran Eyewear (+28 ATK/MAG, +22 DEF, +225 HP, +11% Crit/SPD, 7 Scroll Slots + ★ Aspect)'
      }
    ],
    stages: [
      {
        title: 'Stage 1: Outer Siege Barricade',
        roomName: 'Outer Siege Barricade (1/6)',
        objectiveText: 'Breach the Ironfang barricade and defeat 10 Ironfang Bruisers, Sappers & Shamans',
        kind: 'kill_count',
        goal: 10,
        spawns: [
          { templateId: 'goblin_bruiser', x: 5, y: 10 },
          { templateId: 'goblin_bruiser', x: 8, y: 9 },
          { templateId: 'goblin_bruiser', x: 15, y: 9 },
          { templateId: 'goblin_bruiser', x: 18, y: 10 },
          { templateId: 'ironfang_sapper', x: 7, y: 6 },
          { templateId: 'ironfang_sapper', x: 16, y: 6 },
          { templateId: 'goblin_shaman', x: 5, y: 4 },
          { templateId: 'goblin_shaman', x: 11, y: 5 },
          { templateId: 'goblin_shaman', x: 18, y: 4 },
          { templateId: 'goblin_bruiser', x: 12, y: 8 },
          { templateId: 'ironfang_sapper', x: 9, y: 4 },
          { templateId: 'ironfang_sapper', x: 14, y: 4 }
        ]
      },
      {
        title: 'Stage 2: Munitions Cache Yard',
        roomName: 'Munitions Cache Yard (2/6)',
        objectiveText: 'Search Ironfang Munitions Crates to recover 5 Siege Detonators (beware rigged trap-ambushers!)',
        kind: 'search_reliquaries',
        goal: 5,
        spawns: [
          { templateId: 'ironfang_sapper', x: 10, y: 8 },
          { templateId: 'ironfang_sapper', x: 13, y: 8 }
        ]
      },
      {
        title: 'Stage 3: Siege Engine Foundry',
        roomName: 'Siege Engine Foundry (3/6)',
        objectiveText: 'Shatter the 2 Shield Pylons to break his 60% barrier, then defeat Siege-Captain Grak!',
        kind: 'defeat_miniboss',
        goal: 1,
        spawns: [
          { templateId: 'ironfang_siege_captain', x: 13, y: 5 },
          { templateId: 'ironfang_siegebreaker', x: 7, y: 8 },
          { templateId: 'ironfang_siegebreaker', x: 18, y: 8 },
          { templateId: 'goblin_shaman', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 4: War-Horn Ramparts',
        roomName: 'War-Horn Ramparts (4/6)',
        objectiveText: 'Silence all 3 Ironfang War-Beacons while fighting off Warhound & Shaman reinforcements!',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'ironfang_warhound', x: 6, y: 8 },
          { templateId: 'ironfang_warhound', x: 19, y: 8 },
          { templateId: 'goblin_shaman', x: 10, y: 5 },
          { templateId: 'goblin_shaman', x: 16, y: 5 },
          { templateId: 'ironfang_sapper', x: 13, y: 9 }
        ]
      },
      {
        title: "Stage 5: Warlord's Bastion Hall (Final Boss)",
        roomName: "Warlord's Bastion Hall (5/6)",
        objectiveText: 'Vanquish Overlord Vragh, Siege-Master of Ironfang to unlock the 45s Ironfang Spoils Vault!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'overlord_vragh_boss', x: 14, y: 6 },
          { templateId: 'ironfang_siegebreaker', x: 8, y: 9 },
          { templateId: 'ironfang_siegebreaker', x: 19, y: 9 }
        ]
      },
      {
        title: 'Stage 6: Ironfang Spoils Vault (Bonus)',
        roomName: 'Ironfang Spoils Vault (6/6)',
        objectiveText: 'Plunder as many Golden War-Chests as you can before the 45s Bonus Timer expires!',
        kind: 'bonus_room',
        goal: 10,
        spawns: []
      }
    ]
  },
  desert_temple: {
    id: 'desert_temple',
    name: 'Sunlit Temple PQ',
    minLevel: 60,
    recommendedParty: '2–4 Players',
    durationMs: 13 * 60 * 1000,
    mapTemplateId: 'pq_desert_temple',
    description:
      'Era 4 Sunscorched Stronghold (Lv.60–80): break the Sunblade Vanguard, attune 3 Solar Obelisks, topple the Sun Pharaoh Archon, and plunder the 45s Vault!',
    rewardXp: 76000,
    rewardGold: 1350,
    rewardStones: 7,
    rewardTokens: 9,
    guaranteedMinRarity: 'epic',
    stages: [
      {
        title: 'Stage 1: Dune Vanguard',
        objectiveText: 'Defeat 7 Temple Sentinels to unseal the inner solar court',
        kind: 'kill_count',
        goal: 7,
        spawns: [
          { templateId: 'dune_scorpion', x: 5, y: 11 },
          { templateId: 'dune_scorpion', x: 17, y: 11 },
          { templateId: 'desert_raider', x: 8, y: 10 },
          { templateId: 'desert_raider', x: 14, y: 10 },
          { templateId: 'sand_djinn', x: 11, y: 8 },
          { templateId: 'mirage_stalker', x: 7, y: 7 },
          { templateId: 'mirage_stalker', x: 15, y: 7 },
          { templateId: 'desert_raider', x: 11, y: 5 }
        ]
      },
      {
        title: 'Stage 2: Solar Obelisks',
        objectiveText: 'Attune all 3 Solar Obelisks while surviving Sand Djinn ambushes',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'desert_raider', x: 5, y: 6 },
          { templateId: 'desert_raider', x: 17, y: 6 },
          { templateId: 'sand_djinn', x: 8, y: 9 },
          { templateId: 'mirage_stalker', x: 14, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Pharaoh Archon',
        objectiveText: 'Defeat the Sun Pharaoh Archon (interrupt Solar Cataclysm!) to unlock the Bonus Room',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'pharaoh_archon_boss', x: 11, y: 5 },
          { templateId: 'desert_raider', x: 7, y: 6 },
          { templateId: 'desert_raider', x: 15, y: 6 },
          { templateId: 'sand_djinn', x: 11, y: 9 }
        ]
      }
    ]
  },
  glacier_citadel: {
    id: 'glacier_citadel',
    name: 'Glacier Citadel PQ',
    minLevel: 80,
    recommendedParty: '2–4 Players',
    durationMs: 13 * 60 * 1000,
    mapTemplateId: 'pq_glacier_citadel',
    description:
      'Era 5 Alpine Fortress Trial (Lv.80–100): shatter the Frostfang Guard, attune 3 Glacial Obelisks, vanquish the Glacier Sovereign, and plunder the 45s Vault!',
    rewardXp: 120000,
    rewardGold: 1950,
    rewardStones: 9,
    rewardTokens: 11,
    guaranteedMinRarity: 'epic',
    stages: [
      {
        title: 'Stage 1: Frostfang Vanguard',
        objectiveText: 'Defeat 7 Glacial Defenders to unseal the frozen keep',
        kind: 'kill_count',
        goal: 7,
        spawns: [
          { templateId: 'frost_yeti', x: 5, y: 11 },
          { templateId: 'frost_yeti', x: 17, y: 11 },
          { templateId: 'frost_berserker', x: 8, y: 10 },
          { templateId: 'frost_berserker', x: 14, y: 10 },
          { templateId: 'glacier_wyrm', x: 11, y: 8 },
          { templateId: 'rime_knight', x: 7, y: 7 },
          { templateId: 'rime_knight', x: 15, y: 7 },
          { templateId: 'frost_berserker', x: 11, y: 5 }
        ]
      },
      {
        title: 'Stage 2: Glacial Obelisks',
        objectiveText: 'Attune all 3 Glacial Obelisks while surviving Frost Wyrm volleys',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'frost_berserker', x: 5, y: 6 },
          { templateId: 'frost_berserker', x: 17, y: 6 },
          { templateId: 'glacier_wyrm', x: 8, y: 9 },
          { templateId: 'rime_knight', x: 14, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Throne of Frost',
        objectiveText: 'Defeat the Glacier Sovereign (interrupt Glacial Cataclysm!) to unlock the Bonus Room',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'glacier_sovereign_boss', x: 11, y: 5 },
          { templateId: 'frost_berserker', x: 7, y: 6 },
          { templateId: 'rime_knight', x: 15, y: 6 },
          { templateId: 'glacier_wyrm', x: 11, y: 9 }
        ]
      }
    ]
  },
  ashen_bastion: {
    id: 'ashen_bastion',
    name: 'Ashen Bastion PQ',
    minLevel: 45,
    recommendedParty: '2–4 Players',
    durationMs: 12 * 60 * 1000,
    mapTemplateId: 'pq_ashen_bastion',
    description:
      'Era 3 Warfront Citadel Trial (Lv.45–58): break the Orc & Dreadblade Vanguard, solve the 3-Plate Ashen Rune Lock, topple the Ashen Siege Warlord, and raid the 45s Bonus Vault!',
    rewardXp: 46000,
    rewardGold: 1080,
    rewardStones: 7,
    rewardTokens: 8,
    guaranteedMinRarity: 'epic',
    stages: [
      {
        title: 'Stage 1: Warfront Vanguard',
        objectiveText: 'Defeat 7 Ashen Bastion Defenders to breach the keep gate',
        kind: 'kill_count',
        goal: 7,
        spawns: [
          { templateId: 'orc_marauder', x: 5, y: 11 },
          { templateId: 'orc_marauder', x: 17, y: 11 },
          { templateId: 'ember_imp', x: 8, y: 10 },
          { templateId: 'ember_imp', x: 14, y: 10 },
          { templateId: 'dread_knight', x: 7, y: 7 },
          { templateId: 'dread_knight', x: 15, y: 7 },
          { templateId: 'iron_golem', x: 11, y: 8 },
          { templateId: 'orc_marauder', x: 11, y: 5 }
        ]
      },
      {
        title: 'Stage 2: Ashen Rune Lock',
        objectiveText: 'Align the 3 Ashen Rune Plates while surviving Dreadblade counterattacks',
        kind: 'rune_puzzle',
        goal: 3,
        spawns: [
          { templateId: 'orc_marauder', x: 6, y: 6 },
          { templateId: 'orc_marauder', x: 16, y: 6 },
          { templateId: 'ember_imp', x: 9, y: 9 },
          { templateId: 'dread_knight', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Siege Warlord',
        objectiveText: 'Defeat the Ashen Siege Warlord (interrupt Siege Cataclysm!) to unlock the Bonus Room',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'ashen_warlord_boss', x: 11, y: 5 },
          { templateId: 'dread_knight', x: 7, y: 6 },
          { templateId: 'dread_knight', x: 15, y: 6 },
          { templateId: 'ember_imp', x: 11, y: 9 }
        ]
      }
    ]
  },
  obsidian_crucible: {
    id: 'obsidian_crucible',
    name: 'Obsidian Crucible PQ',
    minLevel: 120,
    recommendedParty: '2–4 Players',
    durationMs: 14 * 60 * 1000,
    mapTemplateId: 'pq_obsidian_crucible',
    description:
      'Era 7 Volcanic Raid Trial (Lv.120–140): claim 7 Crucible Seals, solve the Volcanic 3-Plate Rune Lock, overthrow the Obsidian Overlord, and loot Mythic Chests!',
    rewardXp: 220000,
    rewardGold: 3200,
    rewardStones: 11,
    rewardTokens: 14,
    guaranteedMinRarity: 'epic',
    stages: [
      {
        title: 'Stage 1: Crucible Seals',
        objectiveText: 'Slay Caldera Guardians & collect 7 Vault PQ Coupons',
        kind: 'coupon_collect',
        goal: 7,
        spawns: [
          { templateId: 'caldera_magma_hound', x: 5, y: 11 },
          { templateId: 'caldera_magma_hound', x: 17, y: 11 },
          { templateId: 'caldera_ash_sentinel', x: 8, y: 10 },
          { templateId: 'caldera_ash_sentinel', x: 14, y: 10 },
          { templateId: 'caldera_pyro_acolyte', x: 7, y: 8 },
          { templateId: 'caldera_pyro_acolyte', x: 15, y: 8 },
          { templateId: 'caldera_ash_sentinel', x: 11, y: 7 },
          { templateId: 'caldera_magma_hound', x: 6, y: 6 },
          { templateId: 'caldera_magma_hound', x: 16, y: 6 }
        ]
      },
      {
        title: 'Stage 2: Volcanic Rune Lock',
        objectiveText: 'Align the 3 Volcanic Rune Plates while holding off Pyro Acolytes',
        kind: 'rune_puzzle',
        goal: 3,
        spawns: [
          { templateId: 'caldera_ash_sentinel', x: 6, y: 6 },
          { templateId: 'caldera_ash_sentinel', x: 16, y: 6 },
          { templateId: 'caldera_pyro_acolyte', x: 9, y: 9 },
          { templateId: 'caldera_pyro_acolyte', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Throne of Obsidian',
        objectiveText: 'Vanquish the Obsidian Overlord (watch Phase 2 & interrupts!) for the Mythic Bonus Room!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'obsidian_overlord_boss', x: 11, y: 5 },
          { templateId: 'caldera_ash_sentinel', x: 7, y: 6 },
          { templateId: 'caldera_ash_sentinel', x: 15, y: 6 },
          { templateId: 'caldera_pyro_acolyte', x: 8, y: 9 },
          { templateId: 'caldera_pyro_acolyte', x: 14, y: 9 }
        ]
      }
    ]
  },
  ashen_citadel_raid: {
    id: 'ashen_citadel_raid',
    name: 'Ashen Citadel Guild Raid',
    minLevel: 55,
    recommendedLevelRange: 'Lv.55–60',
    recommendedParty: '1–8 Players (Multi-Party & Guild Raid)',
    isRaid: true,
    maxPlayers: 8,
    weeklyLockoutMs: 7 * 24 * 60 * 60 * 1000,
    raidMasterworkCoreTemplateId: 'ashen_citadel_raid_core',
    weeklyBonusTokens: 8,
    durationMs: 30 * 60 * 1000,
    mapTemplateId: 'pq_ashen_citadel_raid',
    multiZone: true,
    description:
      'Lutik’s First 8-Player Multi-Party Guild Raid (Lv.55–60): muster up to 8 guildmates and party allies across 6 connected chambers — Outer Ash Gate Breach, Foundry Siege Reliquaries, Twin Crucible Pylons & Crucible Warden Kael-Vorn, Choir Ritual Sanctum, Ignis-Forged Sovereign Malakor, and the 60s Ash-Vault Raid Treasury! First clear each week (resets Monday 00:00 UTC) guarantees a Heart of the Ignis Sovereign Raid Core + 8 bonus Raid Tokens.',
    rewardXp: 78000,
    rewardGold: 2400,
    rewardStones: 8,
    rewardTokens: 12,
    guaranteedMinRarity: 'epic',
    milestones: [
      {
        id: 'ashen_raid_signet_3',
        requiredClears: 3,
        templateId: 'emberforged_sovereign_signet',
        title: '3 Raid Clears — Emberforged Sovereign Signet',
        note: 'Lv.58 Epic Raid Ring (Emberforged Sovereign Set — 2pc +45 ATK/MAG +260 HP, 3pc +10% Crit & +12% Boss DMG!)'
      },
      {
        id: 'ashen_raid_mantle_10',
        requiredClears: 10,
        repeatableEvery: 10,
        templateId: 'emberforged_sovereign_mantle',
        title: '10 Raid Clears — Emberforged Sovereign Mantle',
        note: 'Lv.58 Epic Raid Cape (+40 DEF, +420 HP, +32 ATK/MAG, +4% Crit — Repeatable every 10 clears!)'
      },
      {
        id: 'ashen_raid_crown_25',
        requiredClears: 25,
        templateId: 'emberforged_sovereign_crown',
        title: '25 Raid Clears — Emberforged Sovereign Crown',
        note: 'Lv.58 Legendary-Tier Raid Crown (+44 DEF, +460 HP, +36 ATK/MAG, +5% Crit — Flagship Era 3 Raid Trophy!)'
      }
    ],
    stages: [
      {
        title: 'Chamber 1: Outer Ash Gate',
        roomName: 'Outer Ash Gate (1/6)',
        objectiveText: 'Breach the Choir outer wall and defeat 12 Ashen Citadel Raid Defenders',
        kind: 'kill_count',
        goal: 12,
        spawns: [
          { templateId: 'ashen_raider', x: 5, y: 11 },
          { templateId: 'ashen_raider', x: 8, y: 10 },
          { templateId: 'choir_emberblade', x: 17, y: 10 },
          { templateId: 'choir_emberblade', x: 20, y: 11 },
          { templateId: 'obsidian_vanguard', x: 6, y: 7 },
          { templateId: 'obsidian_vanguard', x: 19, y: 7 },
          { templateId: 'citadel_inquisitor', x: 11, y: 6 },
          { templateId: 'citadel_inquisitor', x: 14, y: 6 },
          { templateId: 'choir_emberblade', x: 12, y: 9 },
          { templateId: 'choir_emberblade', x: 14, y: 9 },
          { templateId: 'obsidian_vanguard', x: 11, y: 4 },
          { templateId: 'obsidian_vanguard', x: 14, y: 4 },
          { templateId: 'citadel_inquisitor', x: 6, y: 4 },
          { templateId: 'citadel_inquisitor', x: 19, y: 4 }
        ]
      },
      {
        title: 'Chamber 2: Foundry Siege Reliquaries',
        roomName: 'Foundry Siege Reliquaries (2/6)',
        objectiveText: 'Crack open the 8 Cinder Reliquaries to recover 5 Ignis Seal Keys (watch for Choir pyromancer traps!)',
        kind: 'search_reliquaries',
        goal: 5,
        spawns: [
          { templateId: 'foundry_automaton', x: 11, y: 9 },
          { templateId: 'foundry_automaton', x: 14, y: 9 }
        ]
      },
      {
        title: "Chamber 3: Crucible Warden's Gallery",
        roomName: "Crucible Warden's Gallery (3/6)",
        objectiveText: 'Shatter the Twin Crucible Pylons to break his 60% shield, then defeat Crucible Warden Kael-Vorn!',
        kind: 'defeat_miniboss',
        goal: 1,
        spawns: [
          { templateId: 'raid_crucible_warden', x: 14, y: 6 },
          { templateId: 'foundry_automaton', x: 7, y: 9 },
          { templateId: 'foundry_automaton', x: 20, y: 9 },
          { templateId: 'choir_emberblade', x: 11, y: 10 },
          { templateId: 'choir_emberblade', x: 17, y: 10 }
        ]
      },
      {
        title: 'Chamber 4: Choir Ritual Sanctum',
        roomName: 'Choir Ritual Sanctum (4/6)',
        objectiveText: 'Silence all 3 Choir Ritual Obelisks while holding off Inquisitors, Bombardiers & Ash Wraiths!',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'citadel_inquisitor', x: 6, y: 9 },
          { templateId: 'citadel_inquisitor', x: 21, y: 9 },
          { templateId: 'ash_reliquary_wraith', x: 11, y: 6 },
          { templateId: 'ash_reliquary_wraith', x: 17, y: 6 },
          { templateId: 'siege_bombardier', x: 14, y: 10 },
          { templateId: 'obsidian_vanguard', x: 14, y: 7 }
        ]
      },
      {
        title: 'Chamber 5: Obsidian Throne of Malakor (Final Raid Boss)',
        roomName: 'Obsidian Throne of Malakor (5/6)',
        objectiveText: 'Vanquish Ignis-Forged Sovereign Malakor to stabilize Anchor #3 and open the 60s Ash-Vault Raid Treasury!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'raid_ignis_sovereign', x: 15, y: 7 },
          { templateId: 'obsidian_vanguard', x: 9, y: 10 },
          { templateId: 'obsidian_vanguard', x: 21, y: 10 },
          { templateId: 'citadel_inquisitor', x: 11, y: 12 },
          { templateId: 'citadel_inquisitor', x: 19, y: 12 }
        ]
      },
      {
        title: 'Chamber 6: Ash-Vault Raid Treasury (60s Bonus)',
        roomName: 'Ash-Vault Raid Treasury (6/6)',
        objectiveText: 'Plunder as many Obsidian Raid Vault Chests as your guild can crack before the 60s timer expires!',
        kind: 'bonus_room',
        goal: 10,
        spawns: []
      }
    ]
  },
  sunspire_vault_raid: {
    id: 'sunspire_vault_raid',
    name: 'Sunspire Vault Guild Raid',
    minLevel: 75,
    recommendedLevelRange: 'Lv.75–80',
    recommendedParty: '1–8 Players (Multi-Party & Guild Raid)',
    isRaid: true,
    maxPlayers: 8,
    weeklyLockoutMs: 7 * 24 * 60 * 60 * 1000,
    raidMasterworkCoreTemplateId: 'sunspire_vault_raid_core',
    weeklyBonusTokens: 10,
    durationMs: 32 * 60 * 1000,
    mapTemplateId: 'pq_sunspire_vault_raid',
    multiZone: true,
    description:
      'Lutik’s Second 8-Player Multi-Party Guild Raid (Lv.75–80): muster up to 8 guildmates and party allies across 6 gilded pyramid chambers — Sunspire Outer Colonnade, Hall of Solar Urns, Twin Solar Prism Pylons & Solar Sentinel Khepri, Obelisk Prism Sanctum, 3-Phase Sunspire Archon Solarius, and the 60s Gilded Sunspire Treasury! First clear each week (resets Monday 00:00 UTC) guarantees a Heart of the Sunspire Archon Raid Core + 10 bonus Raid Tokens.',
    rewardXp: 132000,
    rewardGold: 3600,
    rewardStones: 10,
    rewardTokens: 16,
    guaranteedMinRarity: 'epic',
    milestones: [
      {
        id: 'sunspire_raid_signet_3',
        requiredClears: 3,
        templateId: 'sunspire_archon_signet',
        title: '3 Raid Clears — Sunspire Archon Signet',
        note: 'Lv.78 Epic Raid Ring (Sunspire Archon Set — 2pc +62 ATK/MAG +360 HP, 3pc +12% Crit & +15% Boss DMG!)'
      },
      {
        id: 'sunspire_raid_mantle_10',
        requiredClears: 10,
        repeatableEvery: 10,
        templateId: 'sunspire_archon_mantle',
        title: '10 Raid Clears — Sunspire Archon Mantle',
        note: 'Lv.78 Epic Raid Cape (+54 DEF, +560 HP, +44 ATK/MAG, +5% Crit — Repeatable every 10 clears!)'
      },
      {
        id: 'sunspire_raid_crown_25',
        requiredClears: 25,
        templateId: 'sunspire_archon_crown',
        title: '25 Raid Clears — Sunspire Archon Crown',
        note: 'Lv.78 Legendary-Tier Raid Crown (+60 DEF, +620 HP, +48 ATK/MAG, +6% Crit — Flagship Era 4 Raid Trophy!)'
      }
    ],
    stages: [
      {
        title: 'Chamber 1: Sunspire Outer Colonnade',
        roomName: 'Sunspire Outer Colonnade (1/6)',
        objectiveText: 'Breach the gilded colonnade and defeat 12 Sunspire Vault Defenders',
        kind: 'kill_count',
        goal: 12,
        spawns: [
          { templateId: 'obelisk_sentinel', x: 5, y: 11 },
          { templateId: 'obelisk_sentinel', x: 8, y: 10 },
          { templateId: 'solar_acolyte', x: 17, y: 10 },
          { templateId: 'solar_acolyte', x: 20, y: 11 },
          { templateId: 'sunspire_anubis_guard', x: 6, y: 7 },
          { templateId: 'sunspire_anubis_guard', x: 19, y: 7 },
          { templateId: 'sunspire_pyromancer', x: 11, y: 6 },
          { templateId: 'sunspire_pyromancer', x: 14, y: 6 },
          { templateId: 'sandstorm_elemental', x: 12, y: 9 },
          { templateId: 'sandstorm_elemental', x: 14, y: 9 },
          { templateId: 'sunspire_anubis_guard', x: 11, y: 4 },
          { templateId: 'sunspire_anubis_guard', x: 14, y: 4 },
          { templateId: 'sunspire_pyromancer', x: 6, y: 4 },
          { templateId: 'sunspire_pyromancer', x: 19, y: 4 }
        ]
      },
      {
        title: 'Chamber 2: Hall of Solar Urns',
        roomName: 'Hall of Solar Urns (2/6)',
        objectiveText: 'Unseal the 8 gilded Solar Urns to recover 5 Solar Seal Keys (watch for Anubis ambush traps!)',
        kind: 'search_reliquaries',
        goal: 5,
        spawns: [
          { templateId: 'obelisk_sentinel', x: 11, y: 9 },
          { templateId: 'obelisk_sentinel', x: 14, y: 9 }
        ]
      },
      {
        title: 'Chamber 3: Chamber of the Solar Sentinel',
        roomName: 'Chamber of the Solar Sentinel (3/6)',
        objectiveText: 'Shatter the Twin Solar Prism Pylons to break his 60% solar shield, then defeat Solar Sentinel Khepri!',
        kind: 'defeat_miniboss',
        goal: 1,
        spawns: [
          { templateId: 'raid_solar_sentinel', x: 14, y: 6 },
          { templateId: 'obelisk_sentinel', x: 7, y: 9 },
          { templateId: 'obelisk_sentinel', x: 20, y: 9 },
          { templateId: 'solar_acolyte', x: 11, y: 10 },
          { templateId: 'solar_acolyte', x: 17, y: 10 }
        ]
      },
      {
        title: 'Chamber 4: Obelisk Prism Sanctum',
        roomName: 'Obelisk Prism Sanctum (4/6)',
        objectiveText: 'Align all 3 Solar Mirror Obelisks while holding off Anubis Guards, Pyromancers & Sandstorm Elementals!',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'sunspire_pyromancer', x: 6, y: 9 },
          { templateId: 'sunspire_pyromancer', x: 21, y: 9 },
          { templateId: 'sandstorm_elemental', x: 11, y: 6 },
          { templateId: 'sandstorm_elemental', x: 17, y: 6 },
          { templateId: 'solar_acolyte', x: 14, y: 10 },
          { templateId: 'sunspire_anubis_guard', x: 14, y: 7 }
        ]
      },
      {
        title: 'Chamber 5: Apex Sanctuary of Solarius (Final Raid Boss)',
        roomName: 'Apex Sanctuary of Solarius (5/6)',
        objectiveText: 'Vanquish Sunspire Archon Solarius to stabilize Anchor #4 and open the 60s Gilded Sunspire Treasury!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'raid_sunspire_archon', x: 15, y: 7 },
          { templateId: 'sunspire_anubis_guard', x: 9, y: 10 },
          { templateId: 'sunspire_anubis_guard', x: 21, y: 10 },
          { templateId: 'sunspire_pyromancer', x: 11, y: 12 },
          { templateId: 'sunspire_pyromancer', x: 19, y: 12 }
        ]
      },
      {
        title: 'Chamber 6: Gilded Sunspire Treasury (60s Bonus)',
        roomName: 'Gilded Sunspire Treasury (6/6)',
        objectiveText: 'Plunder as many Gilded Sunspire Raid Chests as your guild can crack before the 60s timer expires!',
        kind: 'bonus_room',
        goal: 10,
        spawns: []
      }
    ]
  }
};

export const PQ_LIST: PqDefinition[] = [
  PQ_DEFINITIONS.fractured_belfry,
  PQ_DEFINITIONS.moonlit_crypt,
  PQ_DEFINITIONS.kerning_vault,
  PQ_DEFINITIONS.ironfang_warfront,
  PQ_DEFINITIONS.sunken_sanctum,
  PQ_DEFINITIONS.ashen_bastion,
  PQ_DEFINITIONS.ashen_citadel_raid,
  PQ_DEFINITIONS.desert_temple,
  PQ_DEFINITIONS.sunspire_vault_raid,
  PQ_DEFINITIONS.glacier_citadel,
  PQ_DEFINITIONS.obsidian_crucible
];

export const RAID_LIST: PqDefinition[] = PQ_LIST.filter((p) => Boolean(p.isRaid));
