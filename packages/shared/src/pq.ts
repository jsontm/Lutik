import type { Rarity } from './types.js';

export interface PqStageDef {
  title: string;
  objectiveText: string;
  kind: 'kill_count' | 'activate_obelisks' | 'defeat_boss';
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
      'MapleStory-inspired 3-stage party dungeon: shatter the Seal Guardians, activate all 3 Mystic Obelisks, and topple Lutik\'s Crypt Warden.',
    rewardXp: 320,
    rewardGold: 180,
    rewardStones: 3,
    guaranteedMinRarity: 'rare',
    stages: [
      {
        title: 'Stage 1: Seal Breakers',
        objectiveText: 'Defeat 5 Crypt Guardians to unseal the inner chamber',
        kind: 'kill_count',
        goal: 5,
        spawns: [
          { templateId: 'emerald_slime', x: 6, y: 9 },
          { templateId: 'emerald_slime', x: 15, y: 9 },
          { templateId: 'briar_spider', x: 9, y: 7 },
          { templateId: 'briar_spider', x: 13, y: 7 },
          { templateId: 'goblin_scout', x: 11, y: 5 }
        ]
      },
      {
        title: 'Stage 2: Obelisk Trial',
        objectiveText: 'Tap all 3 glowing Mystic Obelisks while holding off guards',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'goblin_scout', x: 5, y: 6 },
          { templateId: 'crypt_skeleton', x: 16, y: 6 }
        ]
      },
      {
        title: 'Stage 3: Warden of Lutik',
        objectiveText: 'Defeat Lutik\'s Crypt Warden! Watch out for red AoE slams!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'crypt_warden_boss', x: 11, y: 5 },
          { templateId: 'briar_spider', x: 8, y: 6 },
          { templateId: 'briar_spider', x: 14, y: 6 }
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
      'High-stakes ancestral sanctum guarded by Ember Imps, Ashen Golems, and the Abyssal Archlich. Drops Epic+ relics & Warding Charms.',
    rewardXp: 680,
    rewardGold: 360,
    rewardStones: 5,
    guaranteedMinRarity: 'epic',
    stages: [
      {
        title: 'Stage 1: Sanctum Vanguard',
        objectiveText: 'Eliminate 6 Sanctum Defenders to unlock the runes',
        kind: 'kill_count',
        goal: 6,
        spawns: [
          { templateId: 'crypt_skeleton', x: 6, y: 12 },
          { templateId: 'ember_imp', x: 11, y: 12 },
          { templateId: 'ember_imp', x: 15, y: 11 },
          { templateId: 'crypt_skeleton', x: 8, y: 9 },
          { templateId: 'iron_golem', x: 14, y: 9 },
          { templateId: 'ember_imp', x: 11, y: 8 }
        ]
      },
      {
        title: 'Stage 2: Astral Conduits',
        objectiveText: 'Attune all 3 Astral Obelisks across the sanctum',
        kind: 'activate_obelisks',
        goal: 3,
        spawns: [
          { templateId: 'ember_imp', x: 6, y: 6 },
          { templateId: 'iron_golem', x: 15, y: 6 }
        ]
      },
      {
        title: 'Stage 3: Throne of the Archlich',
        objectiveText: 'Vanquish the Abyssal Archlich to claim the Mythic Chest!',
        kind: 'defeat_boss',
        goal: 1,
        spawns: [
          { templateId: 'abyssal_archlich_boss', x: 11, y: 5 },
          { templateId: 'ember_imp', x: 8, y: 5 },
          { templateId: 'ember_imp', x: 14, y: 5 }
        ]
      }
    ]
  }
};

export const PQ_LIST: PqDefinition[] = [PQ_DEFINITIONS.moonlit_crypt, PQ_DEFINITIONS.sunken_sanctum];
