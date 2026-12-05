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
    name: 'Knight',
    title: 'Aegis Vanguard',
    primarySkill: 'melee',
    description:
      'Armored melee fighter with short-range sword swings, Shield Block against enemy projectiles, and aimed shockwaves.',
    baseHp: 135,
    baseMp: 45,
    hpPerLevel: 24,
    mpPerLevel: 6,
    baseAttack: 15,
    baseDefense: 12,
    baseMagic: 6,
    baseCrit: 8,
    attackRange: 1.9,
    fallbackRangedRange: 1.9,
    attackCooldownMs: 820,
    neverMisses: false,
    accentColor: '#f2c15a',
    starterWeaponId: 'iron_runeblade',
    starterOffhandId: 'oak_buckler',
    starterArmorId: 'squire_hauberk',
    starterSpells: ['knight_shield_block', 'knight_aegis_strike', 'knight_sanctuary_mend']
  },
  wizard: {
    id: 'wizard',
    name: 'Wizard',
    title: 'Astral Arcanist',
    primarySkill: 'magic',
    description:
      'Mid-range spellcaster slinging blazing fireballs, aimed arcane lances, and short-range Arcane Blink teleports.',
    baseHp: 85,
    baseMp: 110,
    hpPerLevel: 12,
    mpPerLevel: 20,
    baseAttack: 8,
    baseDefense: 6,
    baseMagic: 18,
    baseCrit: 10,
    attackRange: 5.2,
    fallbackRangedRange: 5.2,
    attackCooldownMs: 920,
    neverMisses: true,
    accentColor: '#ff8a3d',
    starterWeaponId: 'apprentice_staff',
    starterArmorId: 'initiate_robe',
    starterSpells: ['wizard_arcane_bolt', 'wizard_blink', 'wizard_frost_nova']
  },
  ranger: {
    id: 'ranger',
    name: 'Ranger',
    title: 'Verdant Marksman',
    primarySkill: 'distance',
    description:
      'Long-range bowman with rapid arrows, evasive Dodge Roll i-frames, and aimed piercing volleys.',
    baseHp: 105,
    baseMp: 70,
    hpPerLevel: 17,
    mpPerLevel: 11,
    baseAttack: 15,
    baseDefense: 8,
    baseMagic: 7,
    baseCrit: 18,
    attackRange: 7.2,
    fallbackRangedRange: 7.2,
    attackCooldownMs: 740,
    neverMisses: false,
    accentColor: '#7be08a',
    starterWeaponId: 'ashwood_bow',
    starterArmorId: 'scout_jerkin',
    starterSpells: ['ranger_piercing_shot', 'ranger_dodge_roll', 'ranger_volley']
  }
};

export const CLASS_LIST: ClassDefinition[] = [
  CLASS_DEFS.knight,
  CLASS_DEFS.wizard,
  CLASS_DEFS.ranger
];
