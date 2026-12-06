import type { ClassId, SpellDef } from './types.js';

export const SPELLS: Record<string, SpellDef> = {
  // ==================== KNIGHT ====================
  knight_shield_block: {
    id: 'knight_shield_block',
    classId: 'knight',
    name: 'Shield Block',
    unlockLevel: 1,
    mpCost: 8,
    cooldownMs: 4200,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'block',
    description: 'Raises your kite shield for 1.8s, blocking incoming enemy projectiles and cutting melee damage by 75%.',
    color: '#6bb8ff',
    icon: 'shield',
    blockDurationMs: 1800,
    shieldAmount: 18
  },
  knight_aegis_strike: {
    id: 'knight_aegis_strike',
    classId: 'knight',
    name: 'Aegis Wave',
    unlockLevel: 1,
    mpCost: 10,
    cooldownMs: 3000,
    range: 4.2,
    aoeRadius: 0,
    powerMultiplier: 1.85,
    kind: 'skillshot',
    description: 'Slashes an aimed golden sword wave in the direction you face (185% power) and grants a brief ward.',
    color: '#f2b84b',
    icon: 'sword',
    shieldAmount: 22,
    projectileStyle: 'wave',
    projectileSpeed: 12.5,
    projectileRadius: 0.62
  },
  knight_sanctuary_mend: {
    id: 'knight_sanctuary_mend',
    classId: 'knight',
    name: 'Sanctuary Mend',
    unlockLevel: 1,
    mpCost: 16,
    cooldownMs: 7500,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'heal',
    description: 'Restores health with sacred light and fortifies armor for 6s.',
    color: '#7be08a',
    icon: 'cross',
    healAmount: 55,
    buffDurationMs: 6000
  },
  knight_radiant_cleave: {
    id: 'knight_radiant_cleave',
    classId: 'knight',
    name: 'Radiant Cleave',
    unlockLevel: 2,
    mpCost: 18,
    cooldownMs: 5200,
    range: 2.5,
    aoeRadius: 2.4,
    powerMultiplier: 1.6,
    kind: 'aimed_aoe',
    description: 'Sweeps a wide golden forward arc in the direction you face, hitting all foes caught inside.',
    color: '#ffcf66',
    icon: 'cleave'
  },
  knight_mystic_taunt: {
    id: 'knight_mystic_taunt',
    classId: 'knight',
    name: 'Mystic Taunt',
    unlockLevel: 4,
    mpCost: 14,
    cooldownMs: 8000,
    range: 4,
    aoeRadius: 4,
    powerMultiplier: 0.7,
    kind: 'taunt',
    description: 'Draws aggro from monsters within 4 tiles and raises an Aegis barrier.',
    color: '#f59e0b',
    icon: 'shield',
    shieldAmount: 55,
    buffDurationMs: 6000
  },

  // ==================== WIZARD ====================
  wizard_arcane_bolt: {
    id: 'wizard_arcane_bolt',
    classId: 'wizard',
    name: 'Arcane Bolt',
    unlockLevel: 1,
    mpCost: 14,
    cooldownMs: 2400,
    range: 6.8,
    aoeRadius: 0,
    powerMultiplier: 2.05,
    kind: 'skillshot',
    description: 'Fires an aimed starlight lance straight where you face (205% Magic damage on hit).',
    color: '#5ec8f2',
    icon: 'bolt',
    projectileStyle: 'bolt',
    projectileSpeed: 15.0,
    projectileRadius: 0.52
  },
  wizard_blink: {
    id: 'wizard_blink',
    classId: 'wizard',
    name: 'Arcane Blink',
    unlockLevel: 1,
    mpCost: 14,
    cooldownMs: 4000,
    range: 3.8,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'blink',
    description: 'Instantly teleports 3.8 tiles in the direction you face with brief invulnerability to dodge enemy fire.',
    color: '#80e5ff',
    icon: 'orb',
    dashDistance: 3.8,
    invulnDurationMs: 360
  },
  wizard_frost_nova: {
    id: 'wizard_frost_nova',
    classId: 'wizard',
    name: 'Frost Orb',
    unlockLevel: 1,
    mpCost: 22,
    cooldownMs: 5200,
    range: 5.8,
    aoeRadius: 2.2,
    powerMultiplier: 1.65,
    kind: 'skillshot',
    description: 'Hurls an aimed orb of rime that shatters on contact (or max range) to blast foes in radius 2.2.',
    color: '#8ce3ff',
    icon: 'frost',
    projectileStyle: 'frost_orb',
    projectileSpeed: 10.2,
    projectileRadius: 0.5
  },
  wizard_mana_barrier: {
    id: 'wizard_mana_barrier',
    classId: 'wizard',
    name: 'Mana Barrier',
    unlockLevel: 2,
    mpCost: 22,
    cooldownMs: 9000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'shield',
    description: 'Weaves MP into an arcane shield that absorbs incoming hits and heals slightly.',
    color: '#73b3ff',
    icon: 'orb',
    shieldAmount: 75,
    healAmount: 25
  },
  wizard_starfall: {
    id: 'wizard_starfall',
    classId: 'wizard',
    name: 'Astral Starfall',
    unlockLevel: 4,
    mpCost: 34,
    cooldownMs: 8200,
    range: 4.5,
    aoeRadius: 2.8,
    powerMultiplier: 2.25,
    kind: 'aimed_aoe',
    description: 'Calls down twin meteors ahead of where you face for heavy AoE damage.',
    color: '#ffb74d',
    icon: 'meteor'
  },

  // ==================== RANGER ====================
  ranger_piercing_shot: {
    id: 'ranger_piercing_shot',
    classId: 'ranger',
    name: 'Piercing Shot',
    unlockLevel: 1,
    mpCost: 12,
    cooldownMs: 2600,
    range: 8.5,
    aoeRadius: 0,
    powerMultiplier: 1.9,
    kind: 'skillshot',
    description: 'Fires a fast aimed arrow straight where you face, piercing every foe in its line (+30% crit).',
    color: '#7ae08f',
    icon: 'arrow',
    critBonus: 30,
    projectileStyle: 'arrow',
    projectileSpeed: 16.5,
    projectileRadius: 0.48,
    pierce: true
  },
  ranger_dodge_roll: {
    id: 'ranger_dodge_roll',
    classId: 'ranger',
    name: 'Dodge Roll',
    unlockLevel: 1,
    mpCost: 10,
    cooldownMs: 3400,
    range: 3.2,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'dodge_roll',
    description: 'Tumbles swiftly 3.2 tiles in your facing direction with invulnerability frames to phase through projectiles.',
    color: '#6ee7b7',
    icon: 'feather',
    dashDistance: 3.2,
    invulnDurationMs: 450
  },
  ranger_volley: {
    id: 'ranger_volley',
    classId: 'ranger',
    name: 'Arrow Volley',
    unlockLevel: 1,
    mpCost: 18,
    cooldownMs: 4800,
    range: 7.4,
    aoeRadius: 0,
    powerMultiplier: 1.35,
    kind: 'fan_shot',
    description: 'Looses an aimed 5-arrow fan spread in the direction you face.',
    color: '#a3e670',
    icon: 'volley',
    projectileStyle: 'arrow',
    projectileSpeed: 14.2,
    projectileRadius: 0.42,
    fanCount: 5,
    fanSpreadDeg: 44
  },
  ranger_natures_mend: {
    id: 'ranger_natures_mend',
    classId: 'ranger',
    name: "Nature's Mend",
    unlockLevel: 2,
    mpCost: 16,
    cooldownMs: 7500,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'heal',
    description: 'Draws forest vitality to heal HP and sharpen focus (+15% crit for 6s).',
    color: '#63d988',
    icon: 'leaf',
    healAmount: 48,
    critBonus: 15,
    buffDurationMs: 6000
  },
  ranger_shadowstep: {
    id: 'ranger_shadowstep',
    classId: 'ranger',
    name: 'Hawk Focus',
    unlockLevel: 4,
    mpCost: 18,
    cooldownMs: 9000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'dash_buff',
    description: 'Heightens senses for 8s: +25% Crit Chance, +20% Attack, and a light barrier.',
    color: '#4de3c1',
    icon: 'feather',
    critBonus: 25,
    shieldAmount: 30,
    buffDurationMs: 8000
  }
};

export function getSpellsForClass(classId: ClassId): SpellDef[] {
  return Object.values(SPELLS).filter((s) => s.classId === classId);
}

/**
 * Returns true for offensive directional abilities (skillshots, fan volleys, aimed AoEs)
 * that use Brawl Stars-style drag-to-aim and fire on release rather than instant cast.
 */
export function isAimableAttackSpell(spell: SpellDef | undefined | null): boolean {
  if (!spell) return false;
  return (
    spell.kind === 'skillshot' ||
    spell.kind === 'fan_shot' ||
    spell.kind === 'aimed_aoe' ||
    spell.kind === 'damage' ||
    spell.kind === 'aoe'
  );
}

/**
 * Returns true for directional movement/dodge abilities (Arcane Blink, Dodge Roll)
 * that can be drag-aimed in any 360-degree direction independent of movement stick.
 */
export function isAimableMovementSpell(spell: SpellDef | undefined | null): boolean {
  if (!spell) return false;
  return spell.kind === 'blink' || spell.kind === 'dodge_roll';
}

/**
 * Returns true for any directional ability (attack or movement/dodge) that uses
 * drag-to-aim + release-to-cast with drag-back-to-center cancellation.
 */
export function isAimableSpell(spell: SpellDef | undefined | null): boolean {
  return isAimableAttackSpell(spell) || isAimableMovementSpell(spell);
}
