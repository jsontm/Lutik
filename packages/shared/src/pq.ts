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
    name: 'Kerning Rune Vault PQ',
    minLevel: 2,
    recommendedParty: '1–4 Players',
    durationMs: 11 * 60 * 1000,
    mapTemplateId: 'pq_crypt',
    description:
      'MapleStory Kerning-inspired cooperative trial: collect 5 Vault Coupons, crack the 3-Plate Rune Combination Puzzle, defeat the Boss, and loot the 45s Bonus Room!',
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
  }
};

export const PQ_LIST: PqDefinition[] = [
  PQ_DEFINITIONS.moonlit_crypt,
  PQ_DEFINITIONS.kerning_vault,
  PQ_DEFINITIONS.sunken_sanctum
];
