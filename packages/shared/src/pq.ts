import type { Rarity } from './types.js';

export interface PqStageDef {
  title: string;
  objectiveText: string;
  kind: 'kill_count' | 'coupon_collect' | 'activate_obelisks' | 'rune_puzzle' | 'defeat_boss';
  goal: number;
  spawns: Array<{ templateId: string; x: number; y: number }>;
}

export interface PqDefinition {
  id: string;
  name: string;
  minLevel: number;
  recommendedParty: string;
  durationMs: number;
  mapTemplateId: string;
  description: string;
  rewardXp: number;
  rewardGold: number;
  rewardStones: number;
  rewardTokens: number;
  guaranteedMinRarity: Rarity;
  stages: PqStageDef[];
}

export const PQ_DEFINITIONS: Record<string, PqDefinition> = {
  moonlit_crypt: {
    id: 'moonlit_crypt',
    name: 'Moonlit Crypt PQ',
    minLevel: 1,
    recommendedParty: '1–4 Players',
    durationMs: 10 * 60 * 1000,
    mapTemplateId: 'pq_crypt',
    description:
      'Classic 3-stage party dungeon: shatter the Seal Guardians, attune all 3 Mystic Obelisks, topple the Crypt Warden, then raid the 45s Bonus Chest Room!',
    rewardXp: 320,
    rewardGold: 180,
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
          { templateId: 'meadow_skeleton', x: 5, y: 10 },
          { templateId: 'meadow_skeleton', x: 9, y: 9 },
          { templateId: 'meadow_skeleton', x: 13, y: 9 },
          { templateId: 'meadow_skeleton', x: 17, y: 10 },
          { templateId: 'crypt_skeleton', x: 7, y: 7 },
          { templateId: 'crypt_skeleton', x: 15, y: 7 },
          { templateId: 'bone_archer', x: 11, y: 5 },
          { templateId: 'briar_spider', x: 11, y: 11 }
        ]
      },
      {
        title: 'Stage 2: Obelisk Trial',
        objectiveText: 'Tap all 3 glowing Mystic Obelisks while holding off guards',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'meadow_skeleton', x: 5, y: 6 },
          { templateId: 'crypt_skeleton', x: 16, y: 6 },
          { templateId: 'meadow_skeleton', x: 8, y: 9 },
          { templateId: 'bone_archer', x: 14, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Warden of Lutik',
        objectiveText: 'Defeat Lutik’s Crypt Warden to unlock the 45s Bonus Treasure Room!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'crypt_warden_boss', x: 11, y: 5 },
          { templateId: 'meadow_skeleton', x: 7, y: 6 },
          { templateId: 'meadow_skeleton', x: 15, y: 6 },
          { templateId: 'bone_archer', x: 11, y: 9 }
        ]
      }
    ]
  },
  kerning_vault: {
    id: 'kerning_vault',
    name: 'Runic Vault PQ',
    minLevel: 2,
    recommendedParty: '1–4 Players',
    durationMs: 11 * 60 * 1000,
    mapTemplateId: 'pq_crypt',
    description:
      'Cooperative dungeon trial: collect 5 Vault Coupons, crack the 3-Plate Rune Combination Puzzle, defeat the Boss, and loot the 45s Bonus Room!',
    rewardXp: 460,
    rewardGold: 260,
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
          { templateId: 'goblin_cutthroat', x: 5, y: 10 },
          { templateId: 'goblin_cutthroat', x: 17, y: 10 },
          { templateId: 'goblin_scout', x: 6, y: 8 },
          { templateId: 'goblin_scout', x: 16, y: 8 },
          { templateId: 'timber_wolf', x: 9, y: 7 },
          { templateId: 'timber_wolf', x: 13, y: 7 },
          { templateId: 'crypt_skeleton', x: 11, y: 6 },
          { templateId: 'meadow_skeleton', x: 8, y: 10 },
          { templateId: 'meadow_skeleton', x: 14, y: 10 }
        ]
      },
      {
        title: 'Stage 2: 3-Plate Rune Combination',
        objectiveText: 'Tap the 3 Rune Plates to align the secret Sun/Moon/Star combo (watch X/3 feedback!)',
        kind: 'rune_puzzle',
        goal: 3,
        spawns: [
          { templateId: 'goblin_cutthroat', x: 5, y: 6 },
          { templateId: 'goblin_cutthroat', x: 17, y: 6 },
          { templateId: 'crypt_skeleton', x: 9, y: 9 },
          { templateId: 'bone_archer', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Vault Guardian Boss',
        objectiveText: 'Defeat the Vault Crypt Warden to open the 45s Bonus Treasure Chests!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'crypt_warden_boss', x: 11, y: 5 },
          { templateId: 'crypt_skeleton', x: 7, y: 6 },
          { templateId: 'crypt_skeleton', x: 15, y: 6 },
          { templateId: 'bone_archer', x: 11, y: 9 }
        ]
      }
    ]
  },
  sunken_sanctum: {
    id: 'sunken_sanctum',
    name: 'Sunken Sanctum PQ',
    minLevel: 4,
    recommendedParty: '2–4 Players',
    durationMs: 12 * 60 * 1000,
    mapTemplateId: 'pq_sanctum',
    description:
      'High-stakes ancestral sanctum: gather 6 Sanctum Coupons, solve the 3-Plate Astral Rune Combination, vanquish the Abyssal Archlich, and raid the 45s Bonus Chest Room!',
    rewardXp: 680,
    rewardGold: 360,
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
          { templateId: 'crypt_skeleton', x: 6, y: 12 },
          { templateId: 'orc_marauder', x: 9, y: 12 },
          { templateId: 'orc_marauder', x: 13, y: 12 },
          { templateId: 'ember_imp', x: 16, y: 11 },
          { templateId: 'dread_knight', x: 7, y: 9 },
          { templateId: 'iron_golem', x: 15, y: 9 },
          { templateId: 'crypt_skeleton', x: 11, y: 10 },
          { templateId: 'ember_imp', x: 11, y: 8 },
          { templateId: 'bone_archer', x: 7, y: 7 },
          { templateId: 'dread_knight', x: 15, y: 7 }
        ]
      },
      {
        title: 'Stage 2: Astral Rune Combination',
        objectiveText: 'Cycle the 3 Astral Rune Plates until all 3 runes match!',
        kind: 'rune_puzzle',
        goal: 3,
        spawns: [
          { templateId: 'dread_knight', x: 6, y: 6 },
          { templateId: 'iron_golem', x: 16, y: 6 },
          { templateId: 'orc_marauder', x: 9, y: 9 },
          { templateId: 'ember_imp', x: 13, y: 9 }
        ]
      },
      {
        title: 'Stage 3: Throne of the Archlich',
        objectiveText: 'Vanquish the Abyssal Archlich to unlock the 45s Mythic Bonus Room!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'abyssal_archlich_boss', x: 11, y: 5 },
          { templateId: 'dread_knight', x: 7, y: 6 },
          { templateId: 'dread_knight', x: 15, y: 6 },
          { templateId: 'ember_imp', x: 8, y: 9 },
          { templateId: 'ember_imp', x: 14, y: 9 }
        ]
      }
    ]
  },
  desert_temple: {
    id: 'desert_temple',
    name: 'Sunlit Temple PQ',
    minLevel: 15,
    recommendedParty: '2–4 Players',
    durationMs: 13 * 60 * 1000,
    mapTemplateId: 'pq_desert_temple',
    description:
      'Mid-game desert stronghold (Lv.15+): break the Sunblade Vanguard, attune 3 Solar Obelisks, topple the Sun Pharaoh Archon, and plunder the 45s Vault!',
    rewardXp: 1650,
    rewardGold: 720,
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
    minLevel: 22,
    recommendedParty: '2–4 Players',
    durationMs: 13 * 60 * 1000,
    mapTemplateId: 'pq_glacier_citadel',
    description:
      'High-alpine fortress trial (Lv.22+): shatter the Frostfang Guard, attune 3 Glacial Obelisks, vanquish the Glacier Sovereign, and plunder the 45s Vault!',
    rewardXp: 2450,
    rewardGold: 1080,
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
  obsidian_crucible: {
    id: 'obsidian_crucible',
    name: 'Obsidian Crucible PQ',
    minLevel: 30,
    recommendedParty: '2–4 Players',
    durationMs: 14 * 60 * 1000,
    mapTemplateId: 'pq_obsidian_crucible',
    description:
      '2nd Job endgame raid trial (Lv.30+): claim 7 Crucible Seals, solve the Volcanic 3-Plate Rune Lock, overthrow the Obsidian Overlord, and loot Mythic Chests!',
    rewardXp: 3600,
    rewardGold: 1500,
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
  }
};

export const PQ_LIST: PqDefinition[] = [
  PQ_DEFINITIONS.moonlit_crypt,
  PQ_DEFINITIONS.kerning_vault,
  PQ_DEFINITIONS.sunken_sanctum,
  PQ_DEFINITIONS.desert_temple,
  PQ_DEFINITIONS.obsidian_crucible
];
