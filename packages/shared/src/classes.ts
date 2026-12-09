import type { ClassId } from './types.js';

export interface ClassDefinition {
  id: ClassId;
  name: string;
  title: string;
  primarySkill: 'melee' | 'magic' | 'distance';
  description: string;
  baseHp: number;
  baseMp: number;
  hpPerLevel: number;
  mpPerLevel: number;
  baseAttack: number;
  baseDefense: number;
  baseMagic: number;
  baseCrit: number;
  attackRange: number;
  beginnerAttackRange: number;
  fallbackRangedRange: number; // Knight throwing dagger at short range for 30% dmg like classic retro MMOs
  attackCooldownMs: number;
  neverMisses: boolean;
  accentColor: string;
  /** Weak Lv.1–9 Beginner training weapon (Wooden Stick, Toy Wand, Slingshot) */
  beginnerWeaponId: string;
  /** Real 1st Job starter weapon awarded & unlocked at Lv.10 */
  starterWeaponId: string;
  starterOffhandId?: string;
  starterArmorId: string;
  /** Universal Lv.1 Beginner starter abilities */
  beginnerSpells: string[];
  /** Core 1st Job abilities auto-bound upon advancing at Lv.10 */
  starterSpells: string[];
}

export const BEGINNER_STARTER_SPELLS = [
  'beginner_pebble_toss',
  'beginner_nimble_step',
  'beginner_quick_patch'
];

export const CLASS_DEFS: Record<ClassId, ClassDefinition> = {
  knight: {
    id: 'knight',
    name: 'Knight',
    title: 'Aegis Vanguard',
    primarySkill: 'melee',
    description:
      'Starts as a Beginner with a Wooden Stick. Advance to 1st Job Knight at Lv.10 to wield real blades, shields & tanking skills.',
    baseHp: 135,
    baseMp: 45,
    hpPerLevel: 24,
    mpPerLevel: 6,
    baseAttack: 15,
    baseDefense: 12,
    baseMagic: 6,
    baseCrit: 8,
    attackRange: 1.9,
    beginnerAttackRange: 1.75,
    fallbackRangedRange: 1.9,
    attackCooldownMs: 820,
    neverMisses: false,
    accentColor: '#f2c15a',
    beginnerWeaponId: 'wooden_stick',
    starterWeaponId: 'iron_runeblade',
    starterOffhandId: 'oak_buckler',
    starterArmorId: 'squire_hauberk',
    beginnerSpells: BEGINNER_STARTER_SPELLS,
    starterSpells: ['knight_shield_block', 'knight_aegis_strike', 'knight_sanctuary_mend']
  },
  wizard: {
    id: 'wizard',
    name: 'Wizard',
    title: 'Astral Arcanist',
    primarySkill: 'magic',
    description:
      'Starts as a Beginner with a Toy Wand. Advance to 1st Job Wizard at Lv.10 to wield real staves, arcane lances & Blink.',
    baseHp: 85,
    baseMp: 110,
    hpPerLevel: 12,
    mpPerLevel: 20,
    baseAttack: 8,
    baseDefense: 6,
    baseMagic: 18,
    baseCrit: 10,
    attackRange: 5.2,
    beginnerAttackRange: 4.3,
    fallbackRangedRange: 5.2,
    attackCooldownMs: 920,
    neverMisses: true,
    accentColor: '#ff8a3d',
    beginnerWeaponId: 'toy_wand',
    starterWeaponId: 'apprentice_staff',
    starterArmorId: 'initiate_robe',
    beginnerSpells: BEGINNER_STARTER_SPELLS,
    starterSpells: ['wizard_arcane_bolt', 'wizard_blink', 'wizard_frost_nova']
  },
  ranger: {
    id: 'ranger',
    name: 'Bowman',
    title: 'Verdant Marksman',
    primarySkill: 'distance',
    description:
      'Starts as a Beginner with a Slingshot. Advance to 1st Job Bowman at Lv.10 to wield real bows, Dodge Roll & arrow volleys.',
    baseHp: 105,
    baseMp: 70,
    hpPerLevel: 17,
    mpPerLevel: 11,
    baseAttack: 15,
    baseDefense: 8,
    baseMagic: 7,
    baseCrit: 18,
    attackRange: 7.2,
    beginnerAttackRange: 5.4,
    fallbackRangedRange: 7.2,
    attackCooldownMs: 740,
    neverMisses: false,
    accentColor: '#7be08a',
    beginnerWeaponId: 'slingshot',
    starterWeaponId: 'ashwood_bow',
    starterArmorId: 'scout_jerkin',
    beginnerSpells: BEGINNER_STARTER_SPELLS,
    starterSpells: ['ranger_piercing_shot', 'ranger_dodge_roll', 'ranger_volley']
  }
};

export const CLASS_LIST: ClassDefinition[] = [
  CLASS_DEFS.knight,
  CLASS_DEFS.wizard,
  CLASS_DEFS.ranger
];
