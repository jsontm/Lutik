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
  fallbackRangedRange: number; // Knight throwing dagger at short range for 30% dmg like classic retro MMOs
  attackCooldownMs: number;
  neverMisses: boolean;
  accentColor: string;
  starterWeaponId: string;
  starterOffhandId?: string;
  starterArmorId: string;
  starterSpells: string[];
}

export const CLASS_DEFS: Record<ClassId, ClassDefinition> = {
  knight: {
    id: 'knight',
    name: 'Mystical Knight',
    title: 'Aegis Vanguard',
    primarySkill: 'melee',
    description:
      'Armored frontline stalwart wielding rune-etched blades and shields. High HP, strong Defense scaling, and party taunt.',
    baseHp: 135,
    baseMp: 45,
    hpPerLevel: 24,
    mpPerLevel: 6,
    baseAttack: 14,
    baseDefense: 12,
    baseMagic: 6,
    baseCrit: 8,
    attackRange: 1,
    fallbackRangedRange: 3,
    attackCooldownMs: 950,
    neverMisses: false,
    accentColor: '#d99b43',
    starterWeaponId: 'iron_runeblade',
    starterOffhandId: 'oak_buckler',
    starterArmorId: 'squire_hauberk',
    starterSpells: ['knight_aegis_strike', 'knight_sanctuary_mend', 'knight_radiant_cleave']
  },
  wizard: {
    id: 'wizard',
    name: 'Wizard',
    title: 'Astral Arcanist',
    primarySkill: 'magic',
    description:
      'Long-range spellcaster whose astral bolts never miss. Excels at AoE dungeon clears and mana-barrier sustain.',
    baseHp: 85,
    baseMp: 110,
    hpPerLevel: 12,
    mpPerLevel: 20,
    baseAttack: 8,
    baseDefense: 6,
    baseMagic: 18,
    baseCrit: 10,
    attackRange: 5,
    fallbackRangedRange: 5,
    attackCooldownMs: 1050,
    neverMisses: true,
    accentColor: '#4fa3d1',
    starterWeaponId: 'apprentice_staff',
    starterArmorId: 'initiate_robe',
    starterSpells: ['wizard_arcane_bolt', 'wizard_frost_nova', 'wizard_mana_barrier']
  },
  ranger: {
    id: 'ranger',
    name: 'Ranger',
    title: 'Verdant Marksman',
    primarySkill: 'distance',
    description:
      'Swift bowman with high critical strikes, rapid fire cadence, and kiting mobility for bosses and open fields.',
    baseHp: 105,
    baseMp: 70,
    hpPerLevel: 17,
    mpPerLevel: 11,
    baseAttack: 15,
    baseDefense: 8,
    baseMagic: 7,
    baseCrit: 18,
    attackRange: 4,
    fallbackRangedRange: 4,
    attackCooldownMs: 780,
    neverMisses: false,
    accentColor: '#5cb874',
    starterWeaponId: 'ashwood_bow',
    starterArmorId: 'scout_jerkin',
    starterSpells: ['ranger_piercing_shot', 'ranger_volley', 'ranger_natures_mend']
  }
};

export const CLASS_LIST: ClassDefinition[] = [
  CLASS_DEFS.knight,
  CLASS_DEFS.wizard,
  CLASS_DEFS.ranger
];
