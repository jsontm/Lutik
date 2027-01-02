import { ITEM_TEMPLATES } from './items.js';
import { getPlayerJobTier, hasMutator } from './skillTree.js';
import type {
  BasicAttackDef,
  ClassId,
  JobTier,
  PlayerState,
  SpellDef,
  SpellHitShape,
  SpellWeaponRequirement,
  SubClassId,
  ThirdJobId,
  WeaponArchetype
} from './types.js';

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
    range: 2.4,
    aoeRadius: 2.4,
    hitShape: 'cone',
    coneAngleDeg: 105,
    powerMultiplier: 1.35,
    kind: 'aimed_aoe',
    description: 'Beginner skill: Swings wildly in a 105° frontal cone (135% power) to knock back enemies in front of you.',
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
    range: 5.8,
    aoeRadius: 0,
    hitShape: 'line',
    lineWidth: 1.15,
    powerMultiplier: 1.85,
    kind: 'aimed_aoe',
    description: 'Fires an instant piercing golden spear-beam in a narrow straight corridor (185% power) and grants a brief ward.',
    color: '#f2b84b',
    icon: 'sword',
    shieldAmount: 22,
    pierce: true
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
    range: 2.9,
    aoeRadius: 2.9,
    hitShape: 'cone',
    coneAngleDeg: 135,
    powerMultiplier: 1.6,
    kind: 'aimed_aoe',
    description: 'Sweeps a wide 135° frontal golden cone strictly in front of you, cleaving all foes caught inside.',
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
  knight_lance_flurry: {
    id: 'knight_lance_flurry',
    classId: 'knight',
    jobTier: 1,
    name: 'Flurry',
    unlockLevel: 12,
    mpCost: 0,
    cooldownMs: 360,
    range: 2.9,
    aoeRadius: 0,
    hitShape: 'line',
    lineWidth: 0.95,
    powerMultiplier: 0.92,
    critBonus: 8,
    kind: 'aimed_aoe',
    isSpammable: true,
    description:
      'Spammable (0 MP): Rapid piercing spear-jabs in a narrow straight line (92% ATK, +8% Crit) that keep foes pushed back. Can replace your Main Attack!',
    color: '#93c5fd',
    icon: 'sword',
    pierce: true
  },
  knight_crushing_breaker: {
    id: 'knight_crushing_breaker',
    classId: 'knight',
    jobTier: 1,
    name: 'Breaker',
    unlockLevel: 15,
    mpCost: 4,
    cooldownMs: 640,
    range: 2.7,
    aoeRadius: 2.7,
    hitShape: 'cone',
    coneAngleDeg: 105,
    powerMultiplier: 1.55,
    critBonus: 14,
    kind: 'aimed_aoe',
    isSpammable: true,
    description:
      'Spammable (4 MP): Heavy overhead ground-shattering slam in a 105° frontal cone (155% ATK, +14% Crit) that staggers foes. Can replace your Main Attack!',
    color: '#fb923c',
    icon: 'cleave'
  },
  // Knight 2nd Job Exclusives (Paladin & Berserker • Lv.30+)
  paladin_holy_smite: {
    id: 'paladin_holy_smite',
    classId: 'knight',
    jobTier: 2,
    requiredSubClass: 'paladin',
    name: 'Smite',
    unlockLevel: 30,
    mpCost: 22,
    cooldownMs: 4600,
    range: 3.4,
    aoeRadius: 3.1,
    hitShape: 'cross',
    crossArmWidth: 1.35,
    powerMultiplier: 3.2,
    kind: 'aimed_aoe',
    description: '[Paladin] Calls heaven’s burning Cathedral Cross (+) for 320% ATK (+12% Crit) along all four arms and heals nearby allies.',
    color: '#fef08a',
    icon: 'cross',
    critBonus: 12,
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
      '[Paladin] Consecrates an 8-sided Cathedral Octagon Sanctuary (14s, 3.4t) blasting foes for 115% ATK on cast. Allies inside gain +28 ATK, +30 DEF, 30% DR & +14 HP/2s.',
    color: '#fde047',
    icon: 'shield_circle',
    shieldAmount: 65,
    auraRadius: 3.4,
    auraDurationMs: 14000,
    buffSpec: {
      id: 'aura_divine_sanctuary',
      name: 'Sanctuary',
      iconKey: 'shield_circle',
      description: 'Paladin Grand Sanctuary: +28 ATK, +30 DEF, 30% Damage Reduction, +14 HP/2s while inside.',
      attackBonus: 28,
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
    cooldownMs: 10500,
    range: 0,
    aoeRadius: 6.5,
    powerMultiplier: 0,
    kind: 'heal',
    cleansesDebuffs: true,
    description:
      '[Paladin] Purges Poison, Burn & Chill from nearby allies, restores 95 HP, weaves a +60 Aegis Ward, and sears nearby foes for 125% ATK holy damage.',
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
    range: 0,
    aoeRadius: 2.9,
    hitShape: 'circle',
    powerMultiplier: 2.55,
    kind: 'aoe',
    description: '[Berserker] Spins a full 360° crimson sawblade cyclone centered around yourself for 255% ATK.',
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
    cooldownMs: 4200,
    range: 4.5,
    aoeRadius: 4.5,
    hitShape: 'wedge',
    coneAngleDeg: 76,
    powerMultiplier: 2.5,
    kind: 'aimed_aoe',
    description:
      '[Berserker] Splits the earth in a jagged 76° crimson V-fissure wedge (250% ATK) that inflicts deep Bleed for 6s!',
    color: '#dc2626',
    icon: 'sword',
    critBonus: 18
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
    powerMultiplier: 2.25,
    kind: 'aimed_aoe',
    description: '[Fire Mage] Drops a cataclysmic volcanic meteor for 225% MAG damage (+20% Crit) in a 3.1-tile blast!',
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
    powerMultiplier: 1.95,
    kind: 'aimed_aoe',
    description:
      '[Fire Mage] Ignites a blistering 3.2-tile Cinder Nova (195% MAG) that triggers Solar Combustion on Burning foes and explosive combos on Bleed & Chill!',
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
  ranger_thorn_rain: {
    id: 'ranger_thorn_rain',
    classId: 'ranger',
    jobTier: 1,
    name: 'Thorns',
    unlockLevel: 16,
    mpCost: 16,
    cooldownMs: 6200,
    range: 7.4,
    aoeRadius: 2.35,
    powerMultiplier: 1.75,
    critBonus: 12,
    kind: 'aimed_aoe',
    description: 'Looses a high arc of barbed briar arrows onto the target zone (175% ATK AoE, +12% Crit) that staggers foes.',
    color: '#84cc16',
    icon: 'volley'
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
    powerMultiplier: 2.65,
    kind: 'skillshot',
    description: '[Marksman] Fires an ultra-long 10.5-tile piercing rail-arrow for 265% ATK (+45% Crit) with Deadeye Headshot bonus on Exposed foes!',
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
    aoeRadius: 2.1,
    powerMultiplier: 2.2,
    kind: 'skillshot',
    description:
      '[Marksman] Fires a Deadeye Hunter’s Mark shot (220% ATK) that bursts shrapnel in 2.1 tiles and Exposes every foe hit for 7s (+18% party damage)!',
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
  },

  // ==================== 3RD JOB AWAKENING ABILITIES (Lv.70+) ====================
  // Starloom Templar (Paladin -> templar)
  templar_solar_hammerfall: {
    id: 'templar_solar_hammerfall',
    classId: 'knight',
    jobTier: 3,
    requiredSubClass: 'paladin',
    requiredThirdJob: 'templar',
    name: 'Solar Hammerfall',
    unlockLevel: 70,
    mpCost: 28,
    cooldownMs: 6200,
    range: 2.6,
    aoeRadius: 2.85,
    hitShape: 'circle',
    powerMultiplier: 2.55,
    shieldAmount: 95,
    critBonus: 18,
    kind: 'aoe',
    description:
      '[Starloom Templar] Slams a consecrated solar hammer (255% ATK + DEF scaling AoE) that crushes nearby foes and refreshes your Aegis Shield.',
    color: '#fde047',
    icon: 'cleave'
  },
  templar_sanctuary_dome: {
    id: 'templar_sanctuary_dome',
    classId: 'knight',
    jobTier: 3,
    requiredSubClass: 'paladin',
    requiredThirdJob: 'templar',
    raidWide: true,
    name: 'Sanctuary Dome',
    unlockLevel: 70,
    mpCost: 34,
    cooldownMs: 22000,
    range: 0,
    aoeRadius: 4.5,
    auraRadius: 4.5,
    auraDurationMs: 6000,
    powerMultiplier: 0,
    shieldAmount: 110,
    kind: 'aura_circle',
    description:
      '[Starloom Templar] Raises a 6s 8-player Raid Sanctuary Dome: -25% damage taken + radiant HoT pulse (+48 HP/2s) for every ally inside!',
    color: '#fef08a',
    icon: 'shield_circle',
    buffSpec: {
      id: 'aura_templar_sanctuary_dome',
      name: 'Sanctuary Dome',
      iconKey: 'shield_circle',
      description: 'Starloom Templar 8-player Raid Dome: -25% incoming damage & +48 HP/2s radiant heal pulse.',
      damageReductionPct: 0.25,
      hpRegenPerTick: 48,
      defenseBonus: 18
    }
  },

  // Crimson Warlord (Berserker -> warlord)
  warlord_sunder_earth: {
    id: 'warlord_sunder_earth',
    classId: 'knight',
    jobTier: 3,
    requiredSubClass: 'berserker',
    requiredThirdJob: 'warlord',
    raidWide: true,
    name: 'Sunder Earth',
    unlockLevel: 70,
    mpCost: 26,
    cooldownMs: 7400,
    range: 3.2,
    aoeRadius: 3.2,
    hitShape: 'cone',
    coneAngleDeg: 130,
    powerMultiplier: 2.8,
    critBonus: 22,
    kind: 'aoe',
    description:
      '[Crimson Warlord] Splits the ground in a 3.2-tile shockwave (280% ATK) applying 15% Armor Shatter to hit foes for 8s!',
    color: '#f43f5e',
    icon: 'bash'
  },
  warlord_avatar_of_fury: {
    id: 'warlord_avatar_of_fury',
    classId: 'knight',
    jobTier: 3,
    requiredSubClass: 'berserker',
    requiredThirdJob: 'warlord',
    name: 'Avatar of Fury',
    unlockLevel: 70,
    mpCost: 30,
    cooldownMs: 24000,
    range: 0,
    aoeRadius: 0,
    powerMultiplier: 0,
    kind: 'self_buff',
    buffDurationMs: 10000,
    description:
      '[Crimson Warlord] 10s raid-burn window: +28% Attack Speed, +20% Lifesteal on all hits, +28 ATK, and unstoppable vs slows & knockback!',
    color: '#fb7185',
    icon: 'flame_aura',
    buffSpec: {
      id: 'self_avatar_of_fury',
      name: 'Avatar of Fury',
      iconKey: 'flame_aura',
      description: 'Crimson Warlord overdrive: +28% Attack Speed, +20% Lifesteal, +28 ATK, Unstoppable.',
      speedBonus: 28,
      attackBonus: 28,
      lifeLeechPct: 0.2,
      unstoppable: true
    }
  },

  // Solar Archmage (Pyromancer -> archmage_fire)
  fire_supernova_pillar: {
    id: 'fire_supernova_pillar',
    classId: 'wizard',
    jobTier: 3,
    requiredSubClass: 'pyromancer',
    requiredThirdJob: 'archmage_fire',
    name: 'Supernova Pillar',
    unlockLevel: 70,
    mpCost: 32,
    cooldownMs: 7200,
    range: 7.4,
    aoeRadius: 2.75,
    powerMultiplier: 2.85,
    critBonus: 20,
    kind: 'aimed_aoe',
    description:
      '[Solar Archmage] Ignites a towering solar pillar (285% MAG AoE) that detonates active Burn stacks for massive bonus eruption damage!',
    color: '#fb923c',
    icon: 'meteor'
  },
  fire_solar_singularity: {
    id: 'fire_solar_singularity',
    classId: 'wizard',
    jobTier: 3,
    requiredSubClass: 'pyromancer',
    requiredThirdJob: 'archmage_fire',
    raidWide: true,
    name: 'Solar Singularity',
    unlockLevel: 70,
    mpCost: 34,
    cooldownMs: 11000,
    range: 7.2,
    aoeRadius: 3.3,
    powerMultiplier: 1.95,
    critBonus: 14,
    kind: 'aimed_aoe',
    description:
      '[Solar Archmage] Collapses a gravity star (195% MAG) that pulls nearby adds inward and applies +12% Magic Vulnerability for 8s!',
    color: '#f97316',
    icon: 'flame_aura'
  },

  // Glacial Archmage (Cryomancer -> archmage_ice)
  ice_absolute_zero_lance: {
    id: 'ice_absolute_zero_lance',
    classId: 'wizard',
    jobTier: 3,
    requiredSubClass: 'cryomancer',
    requiredThirdJob: 'archmage_ice',
    name: 'Absolute Zero Lance',
    unlockLevel: 70,
    mpCost: 28,
    cooldownMs: 6000,
    range: 9.2,
    aoeRadius: 0,
    powerMultiplier: 2.65,
    critBonus: 22,
    kind: 'skillshot',
    description:
      '[Glacial Archmage] Fires a piercing absolute-zero frost beam (265% MAG) dealing +40% bonus damage to Chilled or Frozen targets!',
    color: '#38bdf8',
    icon: 'frost',
    projectileStyle: 'frost_orb',
    projectileSpeed: 18.5,
    projectileRadius: 0.56,
    pierce: true
  },
  ice_rime_tempest: {
    id: 'ice_rime_tempest',
    classId: 'wizard',
    jobTier: 3,
    requiredSubClass: 'cryomancer',
    requiredThirdJob: 'archmage_ice',
    raidWide: true,
    name: 'Rime Tempest',
    unlockLevel: 70,
    mpCost: 36,
    cooldownMs: 20000,
    range: 0,
    aoeRadius: 4.2,
    auraRadius: 4.2,
    auraDurationMs: 8000,
    powerMultiplier: 1.85,
    kind: 'aura_circle',
    description:
      '[Glacial Archmage] Conjures an 8s 8-player Rime Tempest: chills adds (-45% speed) and boosts all raid allies inside by +12% Crit Damage!',
    color: '#7dd3fc',
    icon: 'frost_armor',
    buffSpec: {
      id: 'aura_ice_rime_tempest',
      name: 'Rime Tempest',
      iconKey: 'frost_armor',
      description: 'Glacial Archmage 8-player Raid Field: +12% Crit Damage & +14 MAG while standing inside.',
      critDamageBonus: 0.12,
      magicBonus: 14
    }
  },

  // Starlight Marksman (Sniper -> marksman)
  marksman_piercing_starbolt: {
    id: 'marksman_piercing_starbolt',
    classId: 'ranger',
    jobTier: 3,
    requiredSubClass: 'sniper',
    requiredThirdJob: 'marksman',
    name: 'Piercing Starbolt',
    unlockLevel: 70,
    mpCost: 28,
    cooldownMs: 6400,
    range: 11.2,
    aoeRadius: 0,
    powerMultiplier: 2.9,
    critBonus: 35,
    kind: 'skillshot',
    description:
      '[Starlight Marksman] Fires a hypersonic piercing railbolt (290% ATK) across 11.2 tiles — guaranteed Critical Strike on Marked targets!',
    color: '#bef264',
    icon: 'arrow',
    projectileStyle: 'arrow',
    projectileSpeed: 21.5,
    projectileRadius: 0.56,
    pierce: true
  },
  marksman_true_sight_volley: {
    id: 'marksman_true_sight_volley',
    classId: 'ranger',
    jobTier: 3,
    requiredSubClass: 'sniper',
    requiredThirdJob: 'marksman',
    raidWide: true,
    name: 'True-Sight Volley',
    unlockLevel: 70,
    mpCost: 30,
    cooldownMs: 14000,
    range: 10.6,
    aoeRadius: 2.6,
    powerMultiplier: 2.25,
    critBonus: 25,
    kind: 'skillshot',
    description:
      '[Starlight Marksman] Paints targets with 8-player Raid Mark for 10s: all raiders gain +10% Crit Chance & +15% Weak-Point Damage!',
    color: '#a3e635',
    icon: 'hawk_eye',
    projectileStyle: 'arrow',
    projectileSpeed: 19.5,
    projectileRadius: 0.54,
    pierce: false
  },

  // Eclipse Pathfinder (Warden -> pathfinder)
  pathfinder_blightstorm_arrows: {
    id: 'pathfinder_blightstorm_arrows',
    classId: 'ranger',
    jobTier: 3,
    requiredSubClass: 'warden',
    requiredThirdJob: 'pathfinder',
    name: 'Blightstorm Arrows',
    unlockLevel: 70,
    mpCost: 28,
    cooldownMs: 6800,
    range: 7.8,
    aoeRadius: 3.1,
    powerMultiplier: 2.45,
    critBonus: 18,
    kind: 'aimed_aoe',
    description:
      '[Eclipse Pathfinder] Unleashes venomous eclipse arrows (245% ATK AoE) spreading active Venom/Shadow DoTs to up to 5 nearby foes with an instant tick!',
    color: '#2dd4bf',
    icon: 'volley'
  },
  pathfinder_gale_banner: {
    id: 'pathfinder_gale_banner',
    classId: 'ranger',
    jobTier: 3,
    requiredSubClass: 'warden',
    requiredThirdJob: 'pathfinder',
    raidWide: true,
    name: 'Gale Banner',
    unlockLevel: 70,
    mpCost: 32,
    cooldownMs: 22000,
    range: 0,
    aoeRadius: 5.0,
    auraRadius: 5.0,
    auraDurationMs: 12000,
    powerMultiplier: 0,
    kind: 'aura_circle',
    description:
      '[Eclipse Pathfinder] Plants a 12s 8-player Raid Gale Banner granting all raiders +18% Move Speed, +15% Attack Speed & -15% Dash CD!',
    color: '#14b8a6',
    icon: 'war_banner',
    buffSpec: {
      id: 'aura_pathfinder_gale_banner',
      name: 'Gale Banner',
      iconKey: 'war_banner',
      description: 'Eclipse Pathfinder 8-player Raid Banner: +18% Move Speed, +15% Attack Speed, -15% Dash Cooldown.',
      moveSpeedBonus: 0.18,
      speedBonus: 15,
      dashCdrPct: 0.15
    }
  }
};

export function getSpellJobTier(spell: SpellDef): JobTier {
  if (typeof spell.jobTier === 'number') return spell.jobTier;
  if (spell.classId === 'beginner') return 0;
  if (spell.requiredThirdJob) return 3;
  if (spell.requiredSubClass) return 2;
  return 1;
}

export function isSpellUnlockedForPlayer(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass'> & Partial<Pick<PlayerState, 'thirdJob'>>,
  spell: SpellDef
): boolean {
  if (spell.classId !== 'beginner' && spell.classId !== player.classId) return false;
  const tier = getSpellJobTier(spell);
  const playerTier = getPlayerJobTier(player);
  if (playerTier < tier) return false;
  if (spell.requiredSubClass && player.subClass !== spell.requiredSubClass) return false;
  if (spell.requiredThirdJob && player.thirdJob !== spell.requiredThirdJob) return false;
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

export function getThirdJobSpellsForClass(classId: ClassId, thirdJob?: ThirdJobId | null): SpellDef[] {
  return Object.values(SPELLS)
    .filter(
      (s) =>
        s.classId === classId &&
        getSpellJobTier(s) === 3 &&
        (!thirdJob || s.requiredThirdJob === thirdJob)
    )
    .sort((a, b) => a.unlockLevel - b.unlockLevel);
}

export function getSpellsForClass(
  classId: ClassId,
  subClass?: SubClassId | null,
  thirdJob?: ThirdJobId | null
): SpellDef[] {
  return [
    ...getBeginnerSpells(),
    ...getFirstJobSpellsForClass(classId),
    ...(subClass ? getSubClassSpells(subClass) : []),
    ...(thirdJob ? getThirdJobSpells(thirdJob) : [])
  ];
}

export function getSubClassSpells(subClass: SubClassId): SpellDef[] {
  return Object.values(SPELLS).filter((s) => s.requiredSubClass === subClass && !s.requiredThirdJob);
}

export function getThirdJobSpells(thirdJob: ThirdJobId): SpellDef[] {
  return Object.values(SPELLS).filter((s) => s.requiredThirdJob === thirdJob);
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
 * Returns true for directional movement/dodge abilities (Step, Roll, Arcane Blink)
 * that can be drag-aimed in any 360-degree direction with variable pull distance.
 */
export function isAimableMovementSpell(spell: SpellDef | undefined | null): boolean {
  if (!spell) return false;
  return spell.kind === 'blink' || spell.kind === 'dodge_roll';
}

/**
 * Returns true strictly for movement abilities (Step, Roll, Arcane Blink)
 * eligible for the dedicated right-side Movement Slots (never swapped on bar cycle).
 */
export function isMovementSlotSpell(spell: SpellDef | undefined | null): boolean {
  if (!spell) return false;
  return spell.kind === 'dodge_roll' || spell.kind === 'blink';
}

/** Minimum pull-to-aim distance ratio for movement abilities (32% = crisp micro-hop). */
export const MOVEMENT_PULL_MIN_RATIO = 0.32;

/**
 * Clamps an optional movement pull-distance ratio into [MOVEMENT_PULL_MIN_RATIO, 1.0].
 * Quick-taps omit the ratio and default to 1.0 (full dodge distance).
 */
export function clampMovementDistanceRatio(rawRatio: unknown): number {
  if (typeof rawRatio !== 'number' || !Number.isFinite(rawRatio)) return 1;
  return Math.max(MOVEMENT_PULL_MIN_RATIO, Math.min(1, rawRatio));
}

/**
 * Returns true for any directional ability (attack or movement/dodge) that uses
 * drag-to-aim + release-to-cast with drag-back-to-center cancellation.
 */
export function isAimableSpell(spell: SpellDef | undefined | null): boolean {
  return isAimableAttackSpell(spell) || isAimableMovementSpell(spell);
}

export interface EffectiveSpellGeometry {
  shape: SpellHitShape;
  /** Distance from caster along aim direction where the shape center sits (0 for self-centered circle, cone, wedge, line) */
  castDist: number;
  /** Radius for circle/cone/wedge, arm reach for cross, or corridor length for line */
  reach: number;
  /** Full sweep angle in degrees (used when shape === 'cone' or 'wedge') */
  coneAngleDeg: number;
  /** Full corridor width in tiles (used when shape === 'line') */
  lineWidth: number;
  /** Full arm width in tiles for N/S and E/W arms (used when shape === 'cross') */
  crossArmWidth: number;
  /** Optional far-tip detonation radius (e.g. Aegis Solar mutator) */
  tipExplosionRadius?: number;
  /** Effective mutator-aware visual color */
  color: string;
}

/**
 * Single source of truth for offensive AoE/shaped spell geometry — shared by the server hitbox
 * resolver, PvP duel hit detection, and the client's drag-to-aim preview reticle!
 */
export function resolveEffectiveSpellGeometry(
  spell: SpellDef,
  player?: Pick<PlayerState, 'skillRanks'> | null,
  aoeRadiusBonus = 0
): EffectiveSpellGeometry {
  const has = (mutId: string) => Boolean(player && hasMutator(player as PlayerState, mutId));
  let shape: SpellHitShape = spell.hitShape ?? 'circle';
  let castDist = spell.range <= 0 ? 0 : spell.range <= 2.6 ? 1.1 : Math.min(3.5, spell.range);
  let reach = (spell.aoeRadius > 0 ? spell.aoeRadius : spell.range) + aoeRadiusBonus;
  let coneAngleDeg = spell.coneAngleDeg ?? 120;
  let lineWidth = spell.lineWidth ?? 1.15;
  let crossArmWidth = spell.crossArmWidth ?? 1.35;
  let tipExplosionRadius: number | undefined;
  let color = spell.color;

  if (spell.id === 'knight_lance_flurry') {
    shape = 'line';
    castDist = 0;
    reach = spell.range;
    lineWidth = spell.lineWidth ?? 0.95;
  } else if (spell.id === 'knight_crushing_breaker') {
    shape = 'cone';
    castDist = 0;
    reach = spell.range + aoeRadiusBonus;
    coneAngleDeg = spell.coneAngleDeg ?? 105;
  } else if (spell.id === 'knight_aegis_strike') {
    shape = 'line';
    castDist = 0;
    reach = spell.range;
    lineWidth = spell.lineWidth ?? 1.15;
    if (has('kn_mut_wave_pierce')) {
      reach += 1.6;
      lineWidth += 0.5;
      color = '#fde68a';
    } else if (has('kn_mut_wave_nova')) {
      lineWidth += 0.1;
      tipExplosionRadius = 2.1 + aoeRadiusBonus;
      color = '#fb923c';
    }
  } else if (spell.id === 'berserker_crimson_rend') {
    shape = 'wedge';
    castDist = 0;
    reach = spell.range + aoeRadiusBonus;
    coneAngleDeg = spell.coneAngleDeg ?? 76;
    if (has('bsk_mut_rend_artery')) {
      reach += 0.6;
      coneAngleDeg = 96;
      color = '#ff2442';
    } else if (has('bsk_mut_rend_siphon')) {
      reach += 0.25;
      coneAngleDeg = 86;
      color = '#e11d74';
    }
  } else if (spell.id === 'knight_radiant_cleave') {
    castDist = 0;
    if (has('kn_mut_cleave_whirl')) {
      shape = 'circle';
      reach = spell.aoeRadius + 0.4 + aoeRadiusBonus;
      coneAngleDeg = 360;
      color = '#fde047';
    } else {
      shape = 'cone';
      reach = spell.aoeRadius + (has('kn_mut_cleave_leech') ? 0.15 : 0) + aoeRadiusBonus;
      coneAngleDeg = has('kn_mut_cleave_leech') ? 145 : (spell.coneAngleDeg ?? 135);
      if (has('kn_mut_cleave_leech')) color = '#fb7185';
    }
  } else if (spell.id === 'berserker_whirlwind') {
    shape = 'circle';
    castDist = 0;
    reach = spell.aoeRadius + aoeRadiusBonus;
    coneAngleDeg = 360;
    if (has('bsk_mut_whirl_vortex')) {
      reach += 0.9;
      color = '#fb923c';
    } else if (has('bsk_mut_whirl_reave')) {
      reach += 0.15;
      color = '#e11d48';
    }
  } else if (spell.id === 'paladin_holy_smite') {
    shape = 'cross';
    castDist = 2.2;
    reach = spell.aoeRadius + aoeRadiusBonus;
    crossArmWidth = spell.crossArmWidth ?? 1.35;
    if (has('pld_mut_smite_pillar')) {
      reach += 0.8;
      crossArmWidth = 1.85;
      color = '#fde047';
    } else if (has('pld_mut_smite_grace')) {
      reach += 0.15;
      crossArmWidth = 1.45;
      color = '#bef264';
    }
  } else if (spell.id === 'beginner_wild_swing') {
    if (has('bg_mut_bash_wide')) {
      shape = 'circle';
      castDist = 0;
      reach = spell.aoeRadius + 0.5 + aoeRadiusBonus;
      coneAngleDeg = 360;
      color = '#fde047';
    } else if (has('bg_mut_bash_crushing')) {
      shape = 'circle';
      castDist = 1.25;
      reach = 1.9 + aoeRadiusBonus;
      coneAngleDeg = 360;
      color = '#fbbf24';
    } else {
      shape = 'cone';
      castDist = 0;
      reach = spell.aoeRadius + aoeRadiusBonus;
      coneAngleDeg = spell.coneAngleDeg ?? 105;
    }
  } else if (spell.id === 'wizard_starfall' && has('wz_mut_starfall_shower')) {
    reach += 0.7;
  } else if (spell.id === 'pyro_inferno_meteor' && has('pyro_mut_meteor_cataclysm')) {
    reach += 0.9;
  } else if (spell.id === 'pyro_cinder_nova' && has('pyro_mut_nova_sunburst')) {
    reach += 1.0;
  } else if (spell.id === 'cryo_glacial_blizzard' && has('cryo_mut_blizzard_whiteout')) {
    reach += 0.9;
  } else if (spell.id === 'ranger_thorn_rain' && has('rg_mut_thorns_wide')) {
    reach += 0.9;
    color = '#86efac';
  } else if (spell.id === 'warden_eclipse_snare' && has('wrd_mut_snare_bloom')) {
    reach += 1.0;
  } else if (spell.id === 'templar_solar_hammerfall') {
    shape = 'circle';
    castDist = 1.1;
    reach = spell.aoeRadius + aoeRadiusBonus;
    coneAngleDeg = 360;
  } else if (spell.id === 'warlord_sunder_earth') {
    shape = 'cone';
    castDist = 0;
    reach = spell.aoeRadius + aoeRadiusBonus;
    coneAngleDeg = spell.coneAngleDeg ?? 130;
  }

  return {
    shape,
    castDist,
    reach,
    coneAngleDeg,
    lineWidth,
    crossArmWidth,
    tipExplosionRadius,
    color
  };
}

/**
 * Exact geometric hit check matching `EffectiveSpellGeometry` across circle, cone, wedge, line, and cross shapes.
 */
export function isPointInSpellHitbox(
  px: number,
  py: number,
  originX: number,
  originY: number,
  aimX: number,
  aimY: number,
  geom: EffectiveSpellGeometry,
  targetPad = 0.25
): boolean {
  const len = Math.hypot(aimX, aimY) || 1;
  const ux = aimX / len;
  const uy = aimY / len;
  const centerX = originX + ux * geom.castDist;
  const centerY = originY + uy * geom.castDist;

  if (geom.shape === 'circle') {
    return Math.hypot(px - centerX, py - centerY) <= geom.reach + targetPad;
  }

  if (geom.shape === 'line') {
    const dx = px - originX;
    const dy = py - originY;
    const along = dx * ux + dy * uy;
    const perp = Math.abs(-dx * uy + dy * ux);
    return along >= -0.35 && along <= geom.reach + targetPad && perp <= geom.lineWidth * 0.5 + targetPad;
  }

  if (geom.shape === 'cone' || geom.shape === 'wedge') {
    const dx = px - originX;
    const dy = py - originY;
    const dist = Math.hypot(dx, dy);
    if (dist > geom.reach + targetPad) return false;
    if (dist <= 0.55) return true;
    const dot = Math.max(-1, Math.min(1, (dx * ux + dy * uy) / dist));
    const halfAngleRad = ((geom.coneAngleDeg * 0.5) * Math.PI) / 180;
    const padAngleRad = Math.min(0.24, targetPad / Math.max(0.65, dist));
    return Math.acos(dot) <= halfAngleRad + padAngleRad;
  }

  if (geom.shape === 'cross') {
    const dx = Math.abs(px - centerX);
    const dy = Math.abs(py - centerY);
    const halfArm = geom.crossArmWidth * 0.5 + targetPad;
    const maxArmLen = geom.reach + targetPad;
    return (dx <= halfArm && dy <= maxArmLen) || (dy <= halfArm && dx <= maxArmLen);
  }

  return Math.hypot(px - centerX, py - centerY) <= geom.reach + targetPad;
}

// ==================== REPLACEABLE MAIN ATTACKS (BEGINNER -> 1ST JOB -> 2ND JOB) ====================
export const BASIC_ATTACKS: Record<string, BasicAttackDef> = {
  // --- Universal Unarmed Fighting (Bare Hands — foundation for future Brawler / Pugilist class!) ---
  basic_unarmed_punch: {
    id: 'basic_unarmed_punch',
    classId: 'any',
    jobTier: 0,
    unlockLevel: 1,
    name: 'Punch',
    shortName: 'Punch',
    description:
      'Unarmed Fighting: Fast 3-hit bare-knuckle combo (Left Jab → Right Cross → Rising Uppercut) for 78% ATK in close quarters when fighting without a weapon.',
    mode: 'melee',
    range: 1.45,
    powerMultiplier: 0.78,
    extraCrit: 3,
    color: '#f5d0a9',
    icon: 'fist'
  },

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
    description: '[Paladin] 2nd Job Main Attack: Holy 3-hit combo (Golden Cut → Shield Bash → Overhead Sun-Chop) for 174% ATK (+8% Crit) cleaving up to 2 foes and mending 6 HP on hit.',
    mode: 'melee',
    range: 2.15,
    powerMultiplier: 1.74,
    extraCrit: 8,
    cleaveTargets: 2,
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
    description: '[Berserker] 2nd Job Main Attack: Heavy 2-hit Greataxe combo (Wide Crimson Rip → Brutal Overhead Chop) for 138% ATK (+10% Crit) cleaving up to 3 foes.',
    mode: 'melee',
    range: 2.25,
    powerMultiplier: 1.38,
    extraCrit: 10,
    cleaveTargets: 3,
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
    description: '[Fire Mage] 2nd Job Main Attack: Blazing solar bolt for 118% MAG (5.8t range) that splashes embers in 1.75t.',
    mode: 'projectile',
    range: 5.8,
    powerMultiplier: 1.18,
    extraCrit: 6,
    splashRadius: 1.75,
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
    description: '[Marksman] 2nd Job Main Attack: High-velocity arrow for 118% ATK (+12% Crit, 8.6t range) that pierces enemies in line.',
    mode: 'projectile',
    range: 8.6,
    powerMultiplier: 1.18,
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

// ==================== WEAPON ARCHETYPES & ABILITY WEAPON RULES ====================
// Every weapon item maps cleanly to an archetype so combat skills require matching weapons
// (never firing invisible swords/axes/bows/staves bare-handed or with skilling tools!),
// while unarmed heroes automatically throw crisp 3-hit bare-knuckle punches.

export function getEquippedWeaponArchetype(
  player: Pick<PlayerState, 'equipment'>
): WeaponArchetype {
  const weapon = player.equipment?.weapon;
  if (!weapon) return 'unarmed';
  const tpl = ITEM_TEMPLATES[weapon.templateId];
  if (!tpl) return 'unarmed';
  if (tpl.kind === 'tool' || Boolean(tpl.toolKind)) return 'skilling_tool';

  const id = tpl.id.toLowerCase();
  if (tpl.classRestriction === 'knight') {
    if (id.includes('hammer')) return 'melee_hammer';
    if (id.includes('axe')) return 'melee_axe';
    if (id.includes('stick') || id.includes('branch')) return 'melee_stick';
    return 'melee_blade';
  }
  if (tpl.classRestriction === 'ranger') {
    if (id.includes('slingshot')) return 'slingshot';
    return 'bow';
  }
  if (tpl.classRestriction === 'wizard') {
    if (id.includes('wand')) return 'wand';
    return 'staff';
  }
  // Future class / neutral fallback by template id
  if (id.includes('hammer')) return 'melee_hammer';
  if (id.includes('axe')) return 'melee_axe';
  if (id.includes('bow') || id.includes('recurve')) return 'bow';
  if (id.includes('slingshot')) return 'slingshot';
  if (id.includes('wand')) return 'wand';
  if (id.includes('staff') || id.includes('scepter') || id.includes('spire') || id.includes('rod')) return 'staff';
  if (id.includes('stick') || id.includes('branch')) return 'melee_stick';
  return 'melee_blade';
}

export function isPlayerUnarmed(player: Pick<PlayerState, 'equipment'>): boolean {
  return getEquippedWeaponArchetype(player) === 'unarmed';
}

export function isMeleeCombatArchetype(arch: WeaponArchetype): boolean {
  return arch === 'melee_blade' || arch === 'melee_hammer' || arch === 'melee_axe' || arch === 'melee_stick';
}

export function isRangedCombatArchetype(arch: WeaponArchetype): boolean {
  return arch === 'bow' || arch === 'slingshot';
}

export function isMagicCombatArchetype(arch: WeaponArchetype): boolean {
  return arch === 'staff' || arch === 'wand';
}

export function isAnyCombatWeaponArchetype(arch: WeaponArchetype): boolean {
  return isMeleeCombatArchetype(arch) || isRangedCombatArchetype(arch) || isMagicCombatArchetype(arch);
}

const SPELL_WEAPON_REQUIREMENTS: Record<string, SpellWeaponRequirement> = {
  // Starter (Beginner)
  beginner_pebble_toss: 'none', // Tosses a pebble by hand
  beginner_nimble_step: 'none', // Footwork dodge hop
  beginner_quick_patch: 'none', // Bandage wrap
  beginner_wild_swing: 'any_combat_weapon', // Wide weapon swing

  // Knight / Paladin / Berserker
  knight_shield_block: 'shield_or_melee', // Kite shield or melee weapon parry
  knight_aegis_strike: 'melee_weapon',
  knight_sanctuary_mend: 'none',
  knight_mystic_taunt: 'none',
  knight_radiant_cleave: 'melee_weapon',
  knight_circle_of_protection: 'none',
  knight_war_cry: 'none',
  knight_lance_flurry: 'melee_weapon',
  knight_crushing_breaker: 'melee_weapon',
  paladin_holy_smite: 'melee_weapon',
  paladin_divine_aegis: 'none',
  paladin_aegis_consecration: 'none',
  berserker_bloodlust: 'none',
  berserker_whirlwind: 'melee_weapon',
  berserker_crimson_rend: 'melee_weapon',

  // Wizard / Pyromancer / Cryomancer
  wizard_arcane_bolt: 'magic_weapon',
  wizard_blink: 'none',
  wizard_frost_nova: 'magic_weapon',
  wizard_mana_barrier: 'none',
  wizard_arcane_brilliance: 'none',
  wizard_starfall: 'magic_weapon',
  wizard_mana_well: 'none',
  pyro_inferno_meteor: 'magic_weapon',
  pyro_flame_aura: 'none',
  pyro_cinder_nova: 'magic_weapon',
  cryo_glacial_blizzard: 'magic_weapon',
  cryo_frost_armor: 'none',
  cryo_shatter_lance: 'magic_weapon',

  // Bowman / Marksman / Shadow Warden
  ranger_piercing_shot: 'ranged_weapon',
  ranger_dodge_roll: 'none',
  ranger_volley: 'ranged_weapon',
  ranger_natures_mend: 'none',
  ranger_thorn_rain: 'ranged_weapon',
  ranger_wind_haste: 'none',
  ranger_shadowstep: 'none',
  sniper_deadeye_shot: 'ranged_weapon',
  sniper_eagle_eye: 'none',
  sniper_marked_barrage: 'ranged_weapon',
  warden_venom_barrage: 'ranged_weapon',
  warden_shadow_veil: 'none',
  warden_eclipse_snare: 'ranged_weapon',

  // 3rd Job Awakening (Lv.70+)
  templar_solar_hammerfall: 'melee_weapon',
  templar_sanctuary_dome: 'none',
  warlord_sunder_earth: 'melee_weapon',
  warlord_avatar_of_fury: 'none',
  fire_supernova_pillar: 'magic_weapon',
  fire_solar_singularity: 'magic_weapon',
  ice_absolute_zero_lance: 'magic_weapon',
  ice_rime_tempest: 'magic_weapon',
  marksman_piercing_starbolt: 'ranged_weapon',
  marksman_true_sight_volley: 'ranged_weapon',
  pathfinder_blightstorm_arrows: 'ranged_weapon',
  pathfinder_gale_banner: 'none'
};

export function getSpellWeaponRequirement(spell: Pick<SpellDef, 'id' | 'requiredWeapon'>): SpellWeaponRequirement {
  return spell.requiredWeapon ?? SPELL_WEAPON_REQUIREMENTS[spell.id] ?? 'none';
}

/**
 * Wizard spells cast using MP only (consumable spell-cast rune costs removed in Pass B).
 * Enchanting (internal key `runecrafting`) focuses on wards, travel scrolls, imbued staves,
 * grimoires, and gear enchantments valuable to every class.
 */
export const SPELL_RUNE_COSTS: Readonly<Record<string, { templateId: string; quantity: number }>> = {};

export function getSpellRuneCost(
  _spell: Pick<SpellDef, 'id' | 'classId' | 'runeCost'>
): { templateId: string; quantity: number } | null {
  return null;
}

export function doesSpellConsumeArrow(
  spell: Pick<SpellDef, 'id' | 'classId' | 'requiredWeapon' | 'usesAmmo'>
): boolean {
  if (typeof spell.usesAmmo === 'boolean') return spell.usesAmmo;
  return spell.classId === 'ranger' && getSpellWeaponRequirement(spell) === 'ranged_weapon';
}

export interface SpellWeaponCheckResult {
  ok: boolean;
  requirement: SpellWeaponRequirement;
  shortBadge: string;
  missingHint?: string;
}

export function checkSpellWeaponRequirement(
  player: Pick<PlayerState, 'equipment'>,
  spell: Pick<SpellDef, 'id' | 'name' | 'requiredWeapon'>
): SpellWeaponCheckResult {
  const requirement = getSpellWeaponRequirement(spell);
  const arch = getEquippedWeaponArchetype(player);
  const holdingTool = arch === 'skilling_tool';

  if (requirement === 'none') {
    return { ok: true, requirement, shortBadge: 'Unarmed OK' };
  }

  if (requirement === 'melee_weapon') {
    const ok = isMeleeCombatArchetype(arch);
    return {
      ok,
      requirement,
      shortBadge: 'Melee Weapon',
      missingHint: ok
        ? undefined
        : holdingTool
          ? `${spell.name} requires a Sword, Axe, Hammer, or Stick — swap off your skilling tool!`
          : `${spell.name} requires a Sword, Axe, Hammer, or Stick equipped!`
    };
  }

  if (requirement === 'shield_or_melee') {
    const hasOffhandShield = Boolean(player.equipment?.offhand);
    const ok = hasOffhandShield || isMeleeCombatArchetype(arch);
    return {
      ok,
      requirement,
      shortBadge: 'Shield / Melee',
      missingHint: ok
        ? undefined
        : holdingTool
          ? `${spell.name} requires a Shield or Melee Weapon — swap off your skilling tool!`
          : `${spell.name} requires a Shield or Melee Weapon equipped!`
    };
  }

  if (requirement === 'ranged_weapon') {
    const ok = isRangedCombatArchetype(arch);
    return {
      ok,
      requirement,
      shortBadge: 'Bow / Slingshot',
      missingHint: ok
        ? undefined
        : holdingTool
          ? `${spell.name} requires a Bow or Slingshot — swap off your skilling tool!`
          : `${spell.name} requires a Bow or Slingshot equipped!`
    };
  }

  if (requirement === 'magic_weapon') {
    const ok = isMagicCombatArchetype(arch);
    return {
      ok,
      requirement,
      shortBadge: 'Staff / Wand',
      missingHint: ok
        ? undefined
        : holdingTool
          ? `${spell.name} requires a Staff or Wand — swap off your skilling tool!`
          : `${spell.name} requires a Staff or Wand equipped!`
    };
  }

  // 'any_combat_weapon'
  const ok = isAnyCombatWeaponArchetype(arch);
  return {
    ok,
    requirement,
    shortBadge: 'Combat Weapon',
    missingHint: ok
      ? undefined
      : holdingTool
        ? `${spell.name} requires a Combat Weapon — swap off your skilling tool!`
        : `${spell.name} requires a Combat Weapon equipped!`
  };
}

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
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass'> & Partial<Pick<PlayerState, 'thirdJob'>>,
  atk: BasicAttackDef
): boolean {
  if (atk.classId !== 'any' && atk.classId !== player.classId) return false;
  const playerTier = getPlayerJobTier(player);
  if (playerTier < atk.jobTier) return false;
  if (atk.requiredSubClass && player.subClass !== atk.requiredSubClass) return false;
  return player.level >= atk.unlockLevel;
}

export function getEquippedBasicAttack(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'basicAttackId'> &
    Partial<Pick<PlayerState, 'thirdJob'>>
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

/**
 * Returns the live basic attack used in combat:
 * - Bare-handed (`!equipment.weapon`) -> Unarmed `basic_unarmed_punch` (3-hit Jab/Cross/Uppercut!)
 * - Armed with class weapon (or skilling tool) -> class basic attack
 */
export function getEffectiveBasicAttack(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'basicAttackId' | 'equipment'> &
    Partial<Pick<PlayerState, 'thirdJob'>>
): BasicAttackDef {
  if (isPlayerUnarmed(player)) {
    return BASIC_ATTACKS.basic_unarmed_punch;
  }
  return getEquippedBasicAttack(player);
}

/**
 * Returns true for offensive attack spells (spammable primary skills, skillshots, aimed AoEs, volleys)
 * that can be slotted onto the Big Red Main Attack button (with smart auto-fallback to weapon swings on CD/OOM!).
 */
export function isSpellBindableToMainAttack(spell: SpellDef | undefined | null): boolean {
  if (!spell) return false;
  return (
    spell.kind === 'aimed_aoe' ||
    spell.kind === 'aoe' ||
    spell.kind === 'skillshot' ||
    spell.kind === 'fan_shot' ||
    spell.kind === 'damage'
  );
}

/**
 * If the player slotted an offensive/spammable spell onto their Big Red Main Attack button,
 * returns that SpellDef; otherwise returns null (meaning a standard BasicAttackDef is equipped).
 */
export function getEquippedMainSpell(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'basicAttackId'> &
    Partial<Pick<PlayerState, 'thirdJob'>>
): SpellDef | null {
  if (!player.basicAttackId) return null;
  const sp = SPELLS[player.basicAttackId];
  if (!sp || !isSpellBindableToMainAttack(sp)) return null;
  if (!isSpellUnlockedForPlayer(player, sp)) return null;
  return sp;
}

/**
 * Returns the slotted Main Attack spell ONLY if the player's currently equipped weapon satisfies
 * its weapon requirement (e.g., an unarmed Knight with Flurry slotted falls back to Punch!).
 */
export function getEffectiveMainSpell(
  player: Pick<PlayerState, 'classId' | 'level' | 'jobTier' | 'subClass' | 'basicAttackId' | 'equipment'> &
    Partial<Pick<PlayerState, 'thirdJob'>>
): SpellDef | null {
  const sp = getEquippedMainSpell(player);
  if (!sp) return null;
  return checkSpellWeaponRequirement(player, sp).ok ? sp : null;
}

