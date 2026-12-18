import { getPlayerJobTier } from './skillTree.js';
import type { BasicAttackDef, ClassId, JobTier, PlayerState, SpellDef, SubClassId } from './types.js';

export const SPELLS: Record<string, SpellDef> = {
  // ==================== STARTER (BEGINNER • Lv.1+) ====================
  beginner_pebble_toss: {
    id: 'beginner_pebble_toss',
    classId: 'beginner',
    jobTier: 0,
    name: 'Pebble',
    unlockLevel: 1,
    mpCost: 6,
    cooldownMs: 2600,
    range: 5.0,
    aoeRadius: 0,
    powerMultiplier: 1.25,
    kind: 'skillshot',
    description: 'Beginner skill: Tosses a snappy stone straight where you face (125% power). Usable by every Beginner.',
    color: '#d6cbb5',
    icon: 'pebble',
    projectileStyle: 'bolt',
    projectileSpeed: 12.2,
    projectileRadius: 0.44
  },
  beginner_nimble_step: {
    id: 'beginner_nimble_step',
    classId: 'beginner',
    jobTier: 0,
    name: 'Step',
    unlockLevel: 1,
    mpCost: 8,
    cooldownMs: 4600,
    range: 2.6,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'dodge_roll',
    description: 'Beginner skill: Hops swiftly 2.6 tiles in your facing direction with brief dodge i-frames.',
    color: '#a7f3d0',
    icon: 'feather',
    dashDistance: 2.6,
    invulnDurationMs: 320
  },
  beginner_quick_patch: {
    id: 'beginner_quick_patch',
    classId: 'beginner',
    jobTier: 0,
    name: 'Patch',
    unlockLevel: 1,
    mpCost: 10,
    cooldownMs: 8500,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'heal',
    description: 'Beginner skill: Bandages scrapes to restore a modest 32 HP and steady your footing for 4s.',
    color: '#86efac',
    icon: 'cross',
    healAmount: 32,
    buffDurationMs: 4000
  },
  beginner_wild_swing: {
    id: 'beginner_wild_swing',
    classId: 'beginner',
    jobTier: 0,
    name: 'Bash',
    unlockLevel: 4,
    mpCost: 12,
    cooldownMs: 5600,
    range: 2.0,
    aoeRadius: 1.9,
    powerMultiplier: 1.35,
    kind: 'aimed_aoe',
    description: 'Beginner skill: Swings wildly in a small forward arc (135% power) to knock back nearby monsters.',
    color: '#f5d08a',
    icon: 'cleave'
  },

  // ==================== KNIGHT (1ST JOB • Lv.10+) ====================
  knight_shield_block: {
    id: 'knight_shield_block',
    classId: 'knight',
    jobTier: 1,
    name: 'Block',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Aegis',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Mend',
    unlockLevel: 10,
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
  knight_mystic_taunt: {
    id: 'knight_mystic_taunt',
    classId: 'knight',
    jobTier: 1,
    name: 'Taunt',
    unlockLevel: 10,
    mpCost: 10,
    cooldownMs: 7000,
    range: 6.5,
    aoeRadius: 6.5,
    powerMultiplier: 0.65,
    kind: 'taunt',
    description:
      'Pulls aggro from all enemies within 6.5 tiles for 6s with massive threat, raising an Aegis barrier & Iron Resolve (+18 DEF, 15% DR, 2× Threat).',
    color: '#f59e0b',
    icon: 'shield',
    shieldAmount: 55,
    buffDurationMs: 6000,
    buffSpec: {
      id: 'tank_taunt_resolve',
      name: 'Iron Resolve',
      iconKey: 'shield_circle',
      description: 'Tank Stance: +18 DEF, 15% Damage Reduction & 2× Threat generation.',
      defenseBonus: 18,
      damageReductionPct: 0.15
    }
  },
  knight_radiant_cleave: {
    id: 'knight_radiant_cleave',
    classId: 'knight',
    jobTier: 1,
    name: 'Cleave',
    unlockLevel: 14,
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
  knight_circle_of_protection: {
    id: 'knight_circle_of_protection',
    classId: 'knight',
    jobTier: 1,
    name: 'Circle',
    unlockLevel: 17,
    mpCost: 20,
    cooldownMs: 14000,
    range: 0,
    aoeRadius: 2.8,
    powerMultiplier: 0,
    kind: 'aura_circle',
    description:
      'Consecrates a glowing protective circle for 12s. Party allies standing INSIDE gain +22 DEF, 25% Damage Reduction & +8 HP/2s.',
    color: '#facc15',
    icon: 'shield_circle',
    shieldAmount: 35,
    auraRadius: 2.8,
    auraDurationMs: 12000,
    buffSpec: {
      id: 'aura_protection',
      name: 'Circle',
      iconKey: 'shield_circle',
      description: 'Standing inside the Knight’s sacred ward: +22 DEF, 25% Damage Reduction, +8 HP/2s.',
      defenseBonus: 22,
      damageReductionPct: 0.25,
      hpRegenPerTick: 8
    }
  },
  knight_war_cry: {
    id: 'knight_war_cry',
    classId: 'knight',
    jobTier: 1,
    name: 'War Cry',
    unlockLevel: 20,
    mpCost: 22,
    cooldownMs: 18000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'party_buff',
    description:
      'Auto-applies to ALL party members in your zone for 30s: +18 ATK, +10 DEF & +8% Crit Chance.',
    color: '#fb923c',
    icon: 'war_banner',
    buffDurationMs: 30000,
    buffSpec: {
      id: 'party_war_cry',
      name: 'War Cry',
      iconKey: 'war_banner',
      description: 'Party-wide battle hymn: +18 ATK, +10 DEF, +8% Crit Chance.',
      attackBonus: 18,
      defenseBonus: 10,
      critBonus: 8
    }
  },
  // Knight 2nd Job Exclusives (Paladin & Berserker • Lv.30+)
  paladin_holy_smite: {
    id: 'paladin_holy_smite',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'paladin',
    name: 'Smite',
    unlockLevel: 30,
    mpCost: 24,
    cooldownMs: 6500,
    range: 3.4,
    aoeRadius: 2.6,
    powerMultiplier: 2.2,
    kind: 'aimed_aoe',
    description: '[Paladin] Calls a pillar of sacred light for 220% ATK AoE damage and heals nearby party allies.',
    color: '#fef08a',
    icon: 'cross',
    healAmount: 45
  },
  paladin_divine_aegis: {
    id: 'paladin_divine_aegis',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'paladin',
    name: 'Sanctuary',
    unlockLevel: 30,
    mpCost: 28,
    cooldownMs: 18000,
    range: 0,
    aoeRadius: 3.4,
    powerMultiplier: 0,
    kind: 'aura_circle',
    description:
      '[Paladin] Creates a radiant 14s Sanctuary Circle (3.4t). Party allies inside gain +30 DEF, 30% Damage Reduction & +14 HP/2s.',
    color: '#fde047',
    icon: 'shield_circle',
    shieldAmount: 65,
    auraRadius: 3.4,
    auraDurationMs: 14000,
    buffSpec: {
      id: 'aura_divine_sanctuary',
      name: 'Sanctuary',
      iconKey: 'shield_circle',
      description: 'Paladin Grand Sanctuary: +30 DEF, 30% Damage Reduction, +14 HP/2s while inside.',
      defenseBonus: 30,
      damageReductionPct: 0.3,
      hpRegenPerTick: 14
    }
  },
  paladin_aegis_consecration: {
    id: 'paladin_aegis_consecration',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'paladin',
    name: 'Purify',
    unlockLevel: 34,
    mpCost: 24,
    cooldownMs: 11000,
    range: 0,
    aoeRadius: 6.5,
    powerMultiplier: 0,
    kind: 'heal',
    cleansesDebuffs: true,
    description:
      '[Paladin] Purges Poison, Burn & Chill from yourself and nearby party allies while restoring 95 HP and weaving a +60 Aegis Ward.',
    color: '#fef08a',
    icon: 'cross',
    healAmount: 95,
    shieldAmount: 60,
    buffDurationMs: 5000
  },
  berserker_bloodlust: {
    id: 'berserker_bloodlust',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'berserker',
    name: 'Frenzy',
    unlockLevel: 30,
    mpCost: 20,
    cooldownMs: 16000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'self_buff',
    description: '[Berserker] Unleashes crimson rage for 20s: +28 ATK, +20% Move Speed & +18% Crit Chance.',
    color: '#ef4444',
    icon: 'flame_aura',
    buffDurationMs: 20000,
    buffSpec: {
      id: 'self_bloodlust',
      name: 'Frenzy',
      iconKey: 'flame_aura',
      description: 'Berserker rage: +28 ATK, +20% Move Speed, +18% Crit Chance.',
      attackBonus: 28,
      moveSpeedBonus: 0.2,
      critBonus: 18
    }
  },
  berserker_whirlwind: {
    id: 'berserker_whirlwind',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'berserker',
    name: 'Whirl',
    unlockLevel: 30,
    mpCost: 24,
    cooldownMs: 5800,
    range: 2.2,
    aoeRadius: 2.8,
    powerMultiplier: 2.35,
    kind: 'aimed_aoe',
    description: '[Berserker] Tears through all foes around your slash path in a 235% ATK crimson cyclone.',
    color: '#f87171',
    icon: 'cleave',
    critBonus: 15
  },
  berserker_crimson_rend: {
    id: 'berserker_crimson_rend',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'berserker',
    name: 'Rend',
    unlockLevel: 34,
    mpCost: 20,
    cooldownMs: 4800,
    range: 4.8,
    aoeRadius: 0,
    powerMultiplier: 2.3,
    kind: 'skillshot',
    description:
      '[Berserker] Cleaves a piercing crimson wave (230% ATK) that inflicts deep Bleed for 6s — combos with Fire & Arrow bursts!',
    color: '#dc2626',
    icon: 'sword',
    critBonus: 18,
    projectileStyle: 'rend_rift',
    projectileSpeed: 13.8,
    projectileRadius: 0.68,
    pierce: true
  },

  // ==================== WIZARD (1ST JOB • Lv.10+) ====================
  wizard_arcane_bolt: {
    id: 'wizard_arcane_bolt',
    classId: 'wizard',
    jobTier: 1,
    name: 'Bolt',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Blink',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Frost',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Barrier',
    unlockLevel: 14,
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
  wizard_arcane_brilliance: {
    id: 'wizard_arcane_brilliance',
    classId: 'wizard',
    jobTier: 1,
    name: 'Brilliance',
    unlockLevel: 16,
    mpCost: 24,
    cooldownMs: 20000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'party_buff',
    description:
      'Auto-applies to ALL party members in your zone for 35s: +20 MAG, +12 ATK & +8 MP/2s mana regeneration.',
    color: '#818cf8',
    icon: 'arcane_brilliance',
    buffDurationMs: 35000,
    buffSpec: {
      id: 'party_arcane_brilliance',
      name: 'Brilliance',
      iconKey: 'arcane_brilliance',
      description: 'Party-wide arcane insight: +20 MAG, +12 ATK, +8 MP/2s regeneration.',
      magicBonus: 20,
      attackBonus: 12,
      mpRegenPerTick: 8
    }
  },
  wizard_starfall: {
    id: 'wizard_starfall',
    classId: 'wizard',
    jobTier: 1,
    name: 'Starfall',
    unlockLevel: 18,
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
  wizard_mana_well: {
    id: 'wizard_mana_well',
    classId: 'wizard',
    jobTier: 1,
    name: 'Well',
    unlockLevel: 20,
    mpCost: 26,
    cooldownMs: 16000,
    range: 0,
    aoeRadius: 2.6,
    powerMultiplier: 0,
    kind: 'aura_circle',
    description:
      'Conjures a luminous astral circle for 12s. Party allies standing INSIDE gain +18 MAG/ATK, +14 MP/2s & +10% Crit.',
    color: '#a78bfa',
    icon: 'arcane_brilliance',
    auraRadius: 2.6,
    auraDurationMs: 12000,
    buffSpec: {
      id: 'aura_mana_well',
      name: 'Well',
      iconKey: 'arcane_brilliance',
      description: 'Standing in the Well: +18 MAG, +18 ATK, +14 MP/2s, +10% Crit.',
      magicBonus: 18,
      attackBonus: 18,
      mpRegenPerTick: 14,
      critBonus: 10
    }
  },
  // Wizard 2nd Job Exclusives: Fire Mage (Pyromancer) & Ice Mage (Cryomancer) • Lv.30+
  pyro_inferno_meteor: {
    id: 'pyro_inferno_meteor',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'pyromancer',
    name: 'Meteor',
    unlockLevel: 30,
    mpCost: 36,
    cooldownMs: 7500,
    range: 5.5,
    aoeRadius: 3.1,
    powerMultiplier: 2.55,
    kind: 'aimed_aoe',
    description: '[Fire Mage] Drops a cataclysmic volcanic meteor for 255% MAG damage (+20% Crit) in a 3.1-tile blast!',
    color: '#ff6b2b',
    icon: 'meteor',
    critBonus: 20
  },
  pyro_flame_aura: {
    id: 'pyro_flame_aura',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'pyromancer',
    name: 'Mantle',
    unlockLevel: 30,
    mpCost: 22,
    cooldownMs: 18000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'self_buff',
    description: '[Fire Mage] Wreathes yourself in solar fire for 25s: +26 MAG & +15% Crit Chance.',
    color: '#fb923c',
    icon: 'flame_aura',
    buffDurationMs: 25000,
    buffSpec: {
      id: 'self_flame_aura',
      name: 'Mantle',
      iconKey: 'flame_aura',
      description: 'Fire Mage solar shroud: +26 MAG, +15% Crit Chance.',
      magicBonus: 26,
      critBonus: 15
    }
  },
  pyro_cinder_nova: {
    id: 'pyro_cinder_nova',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'pyromancer',
    name: 'Nova',
    unlockLevel: 34,
    mpCost: 30,
    cooldownMs: 6200,
    range: 3.4,
    aoeRadius: 3.2,
    powerMultiplier: 2.35,
    kind: 'aimed_aoe',
    description:
      '[Fire Mage] Ignites a blistering 3.2-tile Cinder Nova (235% MAG) that scorches enemies and triggers explosive combo bursts on Bleed & Chill!',
    color: '#f97316',
    icon: 'flame_aura',
    critBonus: 16
  },
  cryo_glacial_blizzard: {
    id: 'cryo_glacial_blizzard',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'cryomancer',
    name: 'Blizzard',
    unlockLevel: 30,
    mpCost: 34,
    cooldownMs: 7200,
    range: 5.5,
    aoeRadius: 3.4,
    powerMultiplier: 2.2,
    kind: 'aimed_aoe',
    description: '[Ice Mage] Summons a sweeping 3.4-tile arctic storm dealing 220% MAG frost damage across the battlefield!',
    color: '#38bdf8',
    icon: 'frost',
    critBonus: 10
  },
  cryo_frost_armor: {
    id: 'cryo_frost_armor',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'cryomancer',
    name: 'Glacier',
    unlockLevel: 30,
    mpCost: 22,
    cooldownMs: 18000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'self_buff',
    description: '[Ice Mage] Encases you in glacial crystal for 25s: +90 Shield, +20 DEF & +18 MAG.',
    color: '#7dd3fc',
    icon: 'frost_armor',
    shieldAmount: 90,
    buffDurationMs: 25000,
    buffSpec: {
      id: 'self_frost_armor',
      name: 'Glacier',
      iconKey: 'frost_armor',
      description: 'Ice Mage crystalline ward: +20 DEF, +18 MAG, 15% Damage Reduction.',
      defenseBonus: 20,
      magicBonus: 18,
      damageReductionPct: 0.15
    }
  },
  cryo_shatter_lance: {
    id: 'cryo_shatter_lance',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'cryomancer',
    name: 'Lance',
    unlockLevel: 34,
    mpCost: 24,
    cooldownMs: 4600,
    range: 8.6,
    aoeRadius: 0,
    powerMultiplier: 2.45,
    kind: 'skillshot',
    description:
      '[Ice Mage] Launches a piercing permafrost lance (245% MAG, +25% Crit) that shatters Chilled targets for massive bonus impact!',
    color: '#7dd3fc',
    icon: 'bolt',
    critBonus: 25,
    projectileStyle: 'frost_orb',
    projectileSpeed: 17.2,
    projectileRadius: 0.5,
    pierce: true
  },

  // ==================== BOWMAN (1ST JOB • Lv.10+) ====================
  ranger_piercing_shot: {
    id: 'ranger_piercing_shot',
    classId: 'ranger',
    jobTier: 1,
    name: 'Pierce',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Roll',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Volley',
    unlockLevel: 10,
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
    jobTier: 1,
    name: 'Mend',
    unlockLevel: 14,
    mpCost: 16,
    cooldownMs: 7500,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'heal',
    cleansesDebuffs: true,
    description: 'Draws forest vitality to heal HP, cleanse Poison/Burn/Chill, and sharpen focus (+15% crit for 6s).',
    color: '#63d988',
    icon: 'leaf',
    healAmount: 48,
    critBonus: 15,
    buffDurationMs: 6000
  },
  ranger_wind_haste: {
    id: 'ranger_wind_haste',
    classId: 'ranger',
    jobTier: 1,
    name: 'Haste',
    unlockLevel: 17,
    mpCost: 20,
    cooldownMs: 20000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'party_buff',
    description:
      'Auto-applies to ALL party members in your zone for 35s: +22% Move Speed & +12% Crit Chance!',
    color: '#34d399',
    icon: 'wind_haste',
    buffDurationMs: 35000,
    buffSpec: {
      id: 'party_wind_haste',
      name: 'Haste',
      iconKey: 'wind_haste',
      description: 'Party-wide swift gale: +22% Move Speed, +12% Crit Chance.',
      moveSpeedBonus: 0.22,
      critBonus: 12
    }
  },
  ranger_shadowstep: {
    id: 'ranger_shadowstep',
    classId: 'ranger',
    jobTier: 1,
    name: 'Focus',
    unlockLevel: 20,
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
  },
  // Bowman 2nd Job Exclusives: Marksman (Sniper) & Shadow Warden (Warden) • Lv.30+
  sniper_deadeye_shot: {
    id: 'sniper_deadeye_shot',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'sniper',
    name: 'Snipe',
    unlockLevel: 30,
    mpCost: 24,
    cooldownMs: 5600,
    range: 10.5,
    aoeRadius: 0,
    powerMultiplier: 2.75,
    kind: 'skillshot',
    description: '[Marksman] Fires an ultra-long 10.5-tile piercing rail-arrow for 275% ATK (+45% Crit Chance)!',
    color: '#bef264',
    icon: 'arrow',
    critBonus: 45,
    projectileStyle: 'arrow',
    projectileSpeed: 20.0,
    projectileRadius: 0.52,
    pierce: true
  },
  sniper_eagle_eye: {
    id: 'sniper_eagle_eye',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'sniper',
    name: 'Sharp Eye',
    unlockLevel: 30,
    mpCost: 24,
    cooldownMs: 22000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'party_buff',
    description:
      '[Marksman] Iconic party-wide buff for 35s: +20% Crit Chance & +16 ATK/MAG to all party allies in your zone!',
    color: '#a3e635',
    icon: 'hawk_eye',
    buffDurationMs: 35000,
    buffSpec: {
      id: 'party_sharp_eyes',
      name: 'Sharp Eye',
      iconKey: 'hawk_eye',
      description: 'Marksman party-wide precision: +20% Crit Chance, +16 ATK, +16 MAG.',
      critBonus: 20,
      attackBonus: 16,
      magicBonus: 16
    }
  },
  sniper_marked_barrage: {
    id: 'sniper_marked_barrage',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'sniper',
    name: 'Mark',
    unlockLevel: 34,
    mpCost: 22,
    cooldownMs: 6400,
    range: 10.2,
    aoeRadius: 0,
    powerMultiplier: 2.3,
    kind: 'skillshot',
    description:
      '[Marksman] Fires a Deadeye Hunter’s Mark shot (230% ATK) that Exposes the target for 7s, boosting ALL party damage against it by +18%!',
    color: '#d9f99d',
    icon: 'hawk_eye',
    critBonus: 35,
    projectileStyle: 'arrow',
    projectileSpeed: 19.5,
    projectileRadius: 0.52,
    pierce: false
  },
  warden_venom_barrage: {
    id: 'warden_venom_barrage',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'warden',
    name: 'Barrage',
    unlockLevel: 30,
    mpCost: 24,
    cooldownMs: 5800,
    range: 7.8,
    aoeRadius: 0,
    powerMultiplier: 1.45,
    kind: 'fan_shot',
    description: '[Shadow Warden] Unleashes a sweeping 7-arrow emerald fan volley (145% ATK per arrow).',
    color: '#2dd4bf',
    icon: 'volley',
    projectileStyle: 'arrow',
    projectileSpeed: 15.6,
    projectileRadius: 0.44,
    fanCount: 7,
    fanSpreadDeg: 58
  },
  warden_shadow_veil: {
    id: 'warden_shadow_veil',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'warden',
    name: 'Veil',
    unlockLevel: 30,
    mpCost: 20,
    cooldownMs: 16000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'self_buff',
    description: '[Shadow Warden] Cloaks in sylvan mist for 18s: +25% Move Speed, +22 ATK, +12 DEF & brief evasion.',
    color: '#14b8a6',
    icon: 'wind_haste',
    invulnDurationMs: 600,
    buffDurationMs: 18000,
    buffSpec: {
      id: 'self_shadow_veil',
      name: 'Veil',
      iconKey: 'wind_haste',
      description: 'Shadow Warden mist cloak: +25% Move Speed, +22 ATK, +12 DEF.',
      moveSpeedBonus: 0.25,
      attackBonus: 22,
      defenseBonus: 12
    }
  },
  warden_eclipse_snare: {
    id: 'warden_eclipse_snare',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'warden',
    name: 'Snare',
    unlockLevel: 34,
    mpCost: 24,
    cooldownMs: 6800,
    range: 6.4,
    aoeRadius: 2.8,
    powerMultiplier: 2.15,
    kind: 'aimed_aoe',
    description:
      '[Shadow Warden] Springs an Eclipse Thorn Snare (215% ATK) that poisons & slows all enemies caught inside for 6s!',
    color: '#10b981',
    icon: 'leaf',
    critBonus: 20
  }
};

export function getSpellJobTier(spell: SpellDef): JobTier {
  if (typeof spell.jobTier === 'number') return spell.jobTier;
  if (spell.classId === 'beginner') return 0;
  if (spell.requiredSubClass) return 2;
  return 1;
}

export function isSpellUnlockedForPlayer(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass'>,
  spell: SpellDef
): boolean {
  if (spell.classId !== 'beginner' && spell.classId !== player.classId) return false;
  const tier = getSpellJobTier(spell);
  const playerTier = getPlayerJobTier(player);
  if (playerTier < tier) return false;
  if (spell.requiredSubClass && player.subClass !== spell.requiredSubClass) return false;
  return player.level >= spell.unlockLevel;
}

export function getBeginnerSpells(): SpellDef[] {
  return Object.values(SPELLS)
    .filter((s) => getSpellJobTier(s) === 0)
    .sort((a, b) => a.unlockLevel - b.unlockLevel);
}

export function getFirstJobSpellsForClass(classId: ClassId): SpellDef[] {
  return Object.values(SPELLS)
    .filter((s) => s.classId === classId && getSpellJobTier(s) === 1)
    .sort((a, b) => a.unlockLevel - b.unlockLevel);
}

export function getSecondJobSpellsForClass(classId: ClassId, subClass?: SubClassId | null): SpellDef[] {
  return Object.values(SPELLS)
    .filter(
      (s) =>
        s.classId === classId &&
        getSpellJobTier(s) === 2 &&
        (!subClass || s.requiredSubClass === subClass)
    )
    .sort((a, b) => a.unlockLevel - b.unlockLevel);
}

export function getSpellsForClass(classId: ClassId, subClass?: SubClassId | null): SpellDef[] {
  return [
    ...getBeginnerSpells(),
    ...getFirstJobSpellsForClass(classId),
    ...(subClass ? getSubClassSpells(subClass) : [])
  ];
}

export function getSubClassSpells(subClass: SubClassId): SpellDef[] {
  return Object.values(SPELLS).filter((s) => s.requiredSubClass === subClass);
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

// ==================== REPLACEABLE MAIN ATTACKS (BEGINNER -> 1ST JOB -> 2ND JOB) ====================
export const BASIC_ATTACKS: Record<string, BasicAttackDef> = {
  // --- Beginner (Lv.1–9) ---
  basic_knight_stick: {
    id: 'basic_knight_stick',
    classId: 'knight',
    jobTier: 0,
    unlockLevel: 1,
    name: 'Whack',
    shortName: 'Whack',
    description: 'Beginner Main Attack: Swings your wooden stick in a quick forward arc (100% ATK, 1.75t range).',
    mode: 'melee',
    range: 1.75,
    powerMultiplier: 1.0,
    color: '#d6b88d',
    icon: 'stick'
  },
  basic_wizard_wand: {
    id: 'basic_wizard_wand',
    classId: 'wizard',
    jobTier: 0,
    unlockLevel: 1,
    name: 'Spark',
    shortName: 'Spark',
    description: 'Beginner Main Attack: Flicks a bright golden spark from your toy wand (100% MAG, 4.3t range).',
    mode: 'projectile',
    range: 4.3,
    powerMultiplier: 1.0,
    color: '#fde047',
    icon: 'wand',
    projectileStyle: 'bolt',
    projectileSpeed: 9.5,
    projectileRadius: 0.38
  },
  basic_ranger_slingshot: {
    id: 'basic_ranger_slingshot',
    classId: 'ranger',
    jobTier: 0,
    unlockLevel: 1,
    name: 'Sling',
    shortName: 'Sling',
    description: 'Beginner Main Attack: Snaps a smooth pebble straight from your slingshot (100% ATK, 5.4t range).',
    mode: 'projectile',
    range: 5.4,
    powerMultiplier: 1.0,
    color: '#d6cbb5',
    icon: 'slingshot',
    projectileStyle: 'orb',
    projectileSpeed: 12.2,
    projectileRadius: 0.36
  },

  // --- 1st Job (Lv.10–29) ---
  basic_knight_blade: {
    id: 'basic_knight_blade',
    classId: 'knight',
    jobTier: 1,
    unlockLevel: 10,
    name: 'Slash',
    shortName: 'Slash',
    description: '1st Job Main Attack: Replaces your stick swing with tempered blade strikes (112% ATK, +4% Crit, 1.95t range).',
    mode: 'melee',
    range: 1.95,
    powerMultiplier: 1.12,
    extraCrit: 4,
    color: '#f5e1a4',
    icon: 'sword'
  },
  basic_wizard_firebolt: {
    id: 'basic_wizard_firebolt',
    classId: 'wizard',
    jobTier: 1,
    unlockLevel: 10,
    name: 'Firebolt',
    shortName: 'Firebolt',
    description: '1st Job Main Attack: Replaces toy sparks with a blazing staff firebolt (112% MAG, 5.4t range).',
    mode: 'projectile',
    range: 5.4,
    powerMultiplier: 1.12,
    color: '#ff7b2e',
    icon: 'fireball',
    projectileStyle: 'fireball',
    projectileSpeed: 11.0,
    projectileRadius: 0.46
  },
  basic_ranger_arrow: {
    id: 'basic_ranger_arrow',
    classId: 'ranger',
    jobTier: 1,
    unlockLevel: 10,
    name: 'Arrow',
    shortName: 'Arrow',
    description: '1st Job Main Attack: Replaces slingshot pebbles with true fletched arrows (112% ATK, +4% Crit, 7.2t range).',
    mode: 'projectile',
    range: 7.2,
    powerMultiplier: 1.12,
    extraCrit: 4,
    color: '#a8e882',
    icon: 'bow',
    projectileStyle: 'arrow',
    projectileSpeed: 14.2,
    projectileRadius: 0.42
  },

  // --- 2nd Job (Lv.30+) ---
  basic_paladin_smite: {
    id: 'basic_paladin_smite',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'paladin',
    unlockLevel: 30,
    name: 'Radiant',
    shortName: 'Radiant',
    description: '[Paladin] 2nd Job Main Attack: Holy blade strike for 122% ATK (2.15t range) that mends 6 HP on hit.',
    mode: 'melee',
    range: 2.15,
    powerMultiplier: 1.22,
    extraCrit: 6,
    onHitHeal: 6,
    color: '#fde047',
    icon: 'sword'
  },
  basic_berserker_cleave: {
    id: 'basic_berserker_cleave',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'berserker',
    unlockLevel: 30,
    name: 'Cleave',
    shortName: 'Cleave',
    description: '[Berserker] 2nd Job Main Attack: Savage wide-arc slash for 126% ATK (+10% Crit, 2.15t range) hitting up to 2 foes.',
    mode: 'melee',
    range: 2.15,
    powerMultiplier: 1.26,
    extraCrit: 10,
    cleaveTargets: 2,
    color: '#f87171',
    icon: 'cleave'
  },
  basic_pyro_flare: {
    id: 'basic_pyro_flare',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'pyromancer',
    unlockLevel: 30,
    name: 'Flare',
    shortName: 'Flare',
    description: '[Fire Mage] 2nd Job Main Attack: Blazing solar bolt for 124% MAG (5.8t range) that splashes embers in 1.45t.',
    mode: 'projectile',
    range: 5.8,
    powerMultiplier: 1.24,
    extraCrit: 6,
    splashRadius: 1.45,
    color: '#ff6b2b',
    icon: 'meteor',
    projectileStyle: 'fireball',
    projectileSpeed: 12.2,
    projectileRadius: 0.48
  },
  basic_cryo_lance: {
    id: 'basic_cryo_lance',
    classId: 'wizard',
    jobTier: 2,
    requiredSubClass: 'cryomancer',
    unlockLevel: 30,
    name: 'Shard',
    shortName: 'Shard',
    description: '[Ice Mage] 2nd Job Main Attack: Razor frost shard for 120% MAG (+10% Crit, 5.8t range) granting +10 Frost Ward on hit.',
    mode: 'projectile',
    range: 5.8,
    powerMultiplier: 1.2,
    extraCrit: 10,
    onHitShield: 10,
    color: '#7dd3fc',
    icon: 'frost',
    projectileStyle: 'frost_orb',
    projectileSpeed: 12.4,
    projectileRadius: 0.44
  },
  basic_sniper_deadeye: {
    id: 'basic_sniper_deadeye',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'sniper',
    unlockLevel: 30,
    name: 'Deadeye',
    shortName: 'Deadeye',
    description: '[Marksman] 2nd Job Main Attack: High-velocity arrow for 126% ATK (+12% Crit, 8.6t range) that pierces enemies in line.',
    mode: 'projectile',
    range: 8.6,
    powerMultiplier: 1.26,
    extraCrit: 12,
    pierce: true,
    color: '#bef264',
    icon: 'arrow',
    projectileStyle: 'arrow',
    projectileSpeed: 17.5,
    projectileRadius: 0.44
  },
  basic_warden_twinshot: {
    id: 'basic_warden_twinshot',
    classId: 'ranger',
    jobTier: 2,
    requiredSubClass: 'warden',
    unlockLevel: 30,
    name: 'Twinshot',
    shortName: 'Twinshot',
    description: '[Shadow Warden] 2nd Job Main Attack: Looses twin parallel arrows (2 × 68% ATK, 7.6t range) in one rapid volley.',
    mode: 'projectile',
    range: 7.6,
    powerMultiplier: 0.68,
    extraCrit: 6,
    multiShotCount: 2,
    color: '#2dd4bf',
    icon: 'volley',
    projectileStyle: 'arrow',
    projectileSpeed: 15.8,
    projectileRadius: 0.4
  }
};

export function getDefaultBasicAttackId(
  classId: ClassId,
  jobTier: JobTier = 0,
  subClass?: SubClassId | null
): string {
  if (jobTier >= 2 && subClass) {
    const subAtk = Object.values(BASIC_ATTACKS).find(
      (a) => a.classId === classId && a.jobTier === 2 && a.requiredSubClass === subClass
    );
    if (subAtk) return subAtk.id;
  }
  if (jobTier >= 1) {
    const firstAtk = Object.values(BASIC_ATTACKS).find((a) => a.classId === classId && a.jobTier === 1);
    if (firstAtk) return firstAtk.id;
  }
  const begAtk = Object.values(BASIC_ATTACKS).find((a) => a.classId === classId && a.jobTier === 0);
  return begAtk?.id ?? 'basic_knight_stick';
}

export function getBasicAttacksForClass(classId: ClassId, subClass?: SubClassId | null): BasicAttackDef[] {
  return Object.values(BASIC_ATTACKS)
    .filter((a) => a.classId === classId && (a.jobTier < 2 || !subClass || a.requiredSubClass === subClass))
    .sort((a, b) => a.jobTier - b.jobTier || a.unlockLevel - b.unlockLevel);
}

export function isBasicAttackUnlockedForPlayer(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass'>,
  atk: BasicAttackDef
): boolean {
  if (atk.classId !== player.classId) return false;
  const playerTier = getPlayerJobTier(player);
  if (playerTier < atk.jobTier) return false;
  if (atk.requiredSubClass && player.subClass !== atk.requiredSubClass) return false;
  return player.level >= atk.unlockLevel;
}

export function getEquippedBasicAttack(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'basicAttackId'>
): BasicAttackDef {
  if (player.basicAttackId) {
    const cur = BASIC_ATTACKS[player.basicAttackId];
    if (cur && isBasicAttackUnlockedForPlayer(player, cur)) {
      return cur;
    }
  }
  const tier = getPlayerJobTier(player);
  const fallbackId = getDefaultBasicAttackId(player.classId, tier, player.subClass);
  return BASIC_ATTACKS[fallbackId] ?? BASIC_ATTACKS.basic_knight_stick;
}

