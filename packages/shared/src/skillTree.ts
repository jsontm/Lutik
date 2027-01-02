import { CLASS_DEFS } from './classes.js';
import type {
  ClassId,
  CoreStatAllocation,
  CoreStatKey,
  ItemInstance,
  ItemTemplate,
  JobTier,
  PlayerState,
  SubClassId,
  ThirdJobId
} from './types.js';

export const AP_PER_LEVEL = 5;
export const SP_PER_LEVEL = 2;
export const STARTING_SP = 2;
export const FIRST_JOB_BONUS_SP = 2;
export const SECOND_JOB_BONUS_SP = 2;
export const THIRD_JOB_BONUS_SP = 5;
export const FIRST_JOB_UNLOCK_LEVEL = 10;
export const SUBCLASS_UNLOCK_LEVEL = 30;
export const THIRD_JOB_UNLOCK_LEVEL = 70;

export function getPlayerJobTier(player: Pick<PlayerState, 'jobTier' | 'subClass' | 'thirdJob'>): JobTier {
  if (player.thirdJob || player.jobTier === 3) return 3;
  if (player.subClass) return 2;
  if (player.jobTier === 1 || player.jobTier === 2) return player.jobTier;
  return 0;
}

export function getPlayerJobDisplayName(
  player: Pick<PlayerState, 'classId' | 'jobTier' | 'subClass' | 'thirdJob'>
): string {
  const tier = getPlayerJobTier(player);
  if (tier >= 3 && player.thirdJob && THIRD_JOB_DEFS[player.thirdJob]) {
    return THIRD_JOB_DEFS[player.thirdJob].name;
  }
  if (tier >= 2 && player.subClass && SUBCLASS_DEFS[player.subClass]) {
    return SUBCLASS_DEFS[player.subClass].name;
  }
  if (tier >= 1) {
    return CLASS_DEFS[player.classId]?.name ?? 'Knight';
  }
  return 'Beginner';
}

export function getPlayerJobBadge(
  player: Pick<PlayerState, 'classId' | 'jobTier' | 'subClass' | 'thirdJob'>
): string {
  const tier = getPlayerJobTier(player);
  if (tier >= 3 && player.thirdJob && THIRD_JOB_DEFS[player.thirdJob]) {
    return THIRD_JOB_DEFS[player.thirdJob].badge;
  }
  if (tier >= 2 && player.subClass && SUBCLASS_DEFS[player.subClass]) {
    return SUBCLASS_DEFS[player.subClass].badge;
  }
  if (tier >= 1) {
    return player.classId === 'knight' ? 'K' : player.classId === 'wizard' ? 'W' : 'B';
  }
  return 'BG';
}

export const DEFAULT_CORE_STATS: CoreStatAllocation = {
  str: 4,
  dex: 4,
  int: 4,
  vit: 4
};

export const CORE_STAT_KEYS: CoreStatKey[] = ['str', 'dex', 'int', 'vit'];

export interface CoreStatMeta {
  key: CoreStatKey;
  label: string;
  fullName: string;
  color: string;
  summary: string;
}

export const CORE_STAT_META: Record<CoreStatKey, CoreStatMeta> = {
  str: {
    key: 'str',
    label: 'STR',
    fullName: 'Strength',
    color: '#f2785c',
    summary: '+1.1 ATK, +0.45 DEF, +2.5 HP per pt'
  },
  dex: {
    key: 'dex',
    label: 'DEX',
    fullName: 'Dexterity',
    color: '#6ee787',
    summary: '+0.8 ATK (+1.1 Bowman), +0.35% Crit, +0.5% Spd per pt'
  },
  int: {
    key: 'int',
    label: 'INT',
    fullName: 'Intelligence',
    color: '#63b8ff',
    summary: '+1.2 MAG, +6 MP, +0.2% Crit per pt'
  },
  vit: {
    key: 'vit',
    label: 'VIT',
    fullName: 'Vitality',
    color: '#f2c15a',
    summary: '+10 HP, +0.85 DEF, +0.4 HP/2s Regen per pt'
  }
};

export const AUTO_AP_WEIGHTS: Record<ClassId, Array<{ stat: CoreStatKey; weight: number }>> = {
  knight: [
    { stat: 'str', weight: 3 },
    { stat: 'vit', weight: 2 }
  ],
  wizard: [
    { stat: 'int', weight: 4 },
    { stat: 'vit', weight: 1 }
  ],
  ranger: [
    { stat: 'dex', weight: 3 },
    { stat: 'str', weight: 1 },
    { stat: 'vit', weight: 1 }
  ]
};

export interface SubClassDef {
  id: SubClassId;
  classId: ClassId;
  name: string;
  title: string;
  color: string;
  badge: string;
  description: string;
  perks: string[];
  bonuses: {
    attackPct?: number;
    magicPct?: number;
    defenseFlat?: number;
    maxHpFlat?: number;
    maxMpFlat?: number;
    critFlat?: number;
    critDamageBonus?: number;
    speedFlat?: number;
    moveSpeedBonus?: number;
    cooldownReduction?: number; // 0.10 = 10% shorter cooldowns
    shieldPowerPct?: number; // 0.25 = +25% shield power
    healPowerPct?: number; // 0.20 = +20% heal power
    attackRangeBonus?: number; // extra tile range
    aoeRadiusBonus?: number; // extra tile AoE radius
    lifeLeechOnCrit?: number; // e.g. 0.10 = heal 10% of crit damage
    passiveHpRegen?: number; // extra HP healed per 2s tick
  };
}

export const SUBCLASS_DEFS: Record<SubClassId, SubClassDef> = {
  paladin: {
    id: 'paladin',
    classId: 'knight',
    name: 'Paladin',
    title: 'Radiant Bulwark',
    color: '#ffe07a',
    badge: 'PLD',
    description: 'Sacred guardian who anchors party quests with unbreakable wards, consecrated steel, and soothing Holy Aura.',
    perks: [
      '+20% Attack Power, +6% Crit & -12% Cooldowns',
      '+25% Shield, +20% Heal Power, +12 DEF, +65 Max HP & +6 HP/2s',
      'Exclusive Abilities: Smite, Sanctuary & Purify (Lv.34)'
    ],
    bonuses: {
      attackPct: 0.2,
      critFlat: 6,
      cooldownReduction: 0.12,
      shieldPowerPct: 0.25,
      healPowerPct: 0.2,
      defenseFlat: 12,
      maxHpFlat: 65,
      passiveHpRegen: 6
    }
  },
  berserker: {
    id: 'berserker',
    classId: 'knight',
    name: 'Berserker',
    title: 'Fury Reaver',
    color: '#ff6b57',
    badge: 'BSK',
    description: 'Relentless vanguard trading cautious defense for devastating sword crits and battle haste.',
    perks: [
      '+32% Attack Power & +12% Crit (+25% Crit Dmg)',
      '+14% Attack Speed & +8% Move Speed',
      'Exclusive Abilities: Frenzy, Whirl & Rend (Lv.34)'
    ],
    bonuses: {
      attackPct: 0.32,
      critFlat: 12,
      critDamageBonus: 0.25,
      speedFlat: 14,
      moveSpeedBonus: 0.08
    }
  },
  pyromancer: {
    id: 'pyromancer',
    classId: 'wizard',
    name: 'Fire Mage (Pyromancer)',
    title: 'Cinder Archmage',
    color: '#ff8a3d',
    badge: 'FIRE',
    description: 'Pyromancer Archmage who superheats abilities into scorching Meteors and solar auras.',
    perks: [
      '+16% Magic Power & +6% Crit (+18% Crit Dmg)',
      '-8% All Ability Cooldowns',
      'Exclusive Abilities: Meteor, Mantle & Nova (Lv.34)'
    ],
    bonuses: {
      magicPct: 0.16,
      critFlat: 6,
      critDamageBonus: 0.18,
      cooldownReduction: 0.08
    }
  },
  cryomancer: {
    id: 'cryomancer',
    classId: 'wizard',
    name: 'Ice Mage (Cryomancer)',
    title: 'Frost Sovereign',
    color: '#7cd8ff',
    badge: 'ICE',
    description: 'Cryomancer Archmage mastering sprawling Blizzards and crystalline Glacier.',
    perks: [
      '+16% Magic Power, +100 Max MP & +25% Shield Power',
      '+12 DEF, -15% Cooldowns & +0.4 AoE Radius',
      'Exclusive Abilities: Blizzard, Glacier & Lance (Lv.34)'
    ],
    bonuses: {
      magicPct: 0.16,
      maxMpFlat: 100,
      defenseFlat: 12,
      shieldPowerPct: 0.25,
      cooldownReduction: 0.15,
      aoeRadiusBonus: 0.4
    }
  },
  sniper: {
    id: 'sniper',
    classId: 'ranger',
    name: 'Marksman (Sniper)',
    title: 'Deadeye Marksman',
    color: '#95f27c',
    badge: 'SNP',
    description: 'Long-range sharpshooter pinning monsters from afar with lethal pinpoint crits & party Sharp Eye.',
    perks: [
      '+1.6 Tile Attack Range & +18% Attack Power',
      '+14% Crit Chance & +30% Crit Dmg',
      'Exclusive Abilities: Snipe, Sharp Eye & Mark (Lv.34)'
    ],
    bonuses: {
      attackRangeBonus: 1.6,
      attackPct: 0.18,
      critFlat: 14,
      critDamageBonus: 0.3
    }
  },
  warden: {
    id: 'warden',
    classId: 'ranger',
    name: 'Shadow Warden',
    title: 'Wildwood Strider',
    color: '#4de3c1',
    badge: 'WRD',
    description: 'Swift skirmisher blending rapid 7-arrow volleys, life-leeching crits, and sylvan stealth.',
    perks: [
      '+12% Move Speed, +14% Atk Speed & -14% Cooldowns',
      '+80 Max HP & 10% Life Leech on Crits',
      'Exclusive Abilities: Barrage, Veil & Snare (Lv.34)'
    ],
    bonuses: {
      moveSpeedBonus: 0.12,
      speedFlat: 14,
      maxHpFlat: 80,
      cooldownReduction: 0.14,
      lifeLeechOnCrit: 0.1
    }
  }
};

export interface ThirdJobDef {
  id: ThirdJobId;
  classId: ClassId;
  requiredSubClass: SubClassId;
  name: string;
  title: string;
  raidRole: string;
  color: string;
  badge: string;
  crestGlyph: string;
  keystoneNodeId: string;
  keystoneName: string;
  keystoneSummary: string;
  phantomTemplateId: string;
  questId: string;
  description: string;
  perks: string[];
  bonuses: SubClassDef['bonuses'];
}

export const THIRD_JOB_DEFS: Record<ThirdJobId, ThirdJobDef> = {
  templar: {
    id: 'templar',
    classId: 'knight',
    requiredSubClass: 'paladin',
    name: 'Starloom Templar',
    title: 'Aegis of the First Guilds',
    raidRole: 'Main Tank & 8-Player Raid Aegis',
    color: '#fde047',
    badge: 'TMP',
    crestGlyph: '✦',
    keystoneNodeId: 'key_templar_bulwark',
    keystoneName: 'Unbreakable Bulwark',
    keystoneSummary: 'Blocking or shielding generates Starlight Charges; at 3 stacks your next Smite stuns + heals allies for 8% Max HP.',
    phantomTemplateId: 'phantom_templar',
    questId: 'quest_3rd_job_paladin',
    description:
      'Ascended Paladin who anchors 8-player Guild Raids beneath radiant Starloom domes, shattering threats with DEF-scaled Solar Hammerfall.',
    perks: [
      '+10% Attack Power, +8% Crit, -5% All Cooldowns',
      '+15% Shield & Heal Power, +24 DEF & +180 Max HP',
      'Lv.70 Kit: Solar Hammerfall, 8P Sanctuary Dome & Unbreakable Bulwark'
    ],
    bonuses: {
      attackPct: 0.1,
      critFlat: 8,
      cooldownReduction: 0.05,
      shieldPowerPct: 0.15,
      healPowerPct: 0.15,
      defenseFlat: 24,
      maxHpFlat: 180,
      passiveHpRegen: 8
    }
  },
  warlord: {
    id: 'warlord',
    classId: 'knight',
    requiredSubClass: 'berserker',
    name: 'Crimson Warlord',
    title: 'Unstoppable Siegebreaker',
    raidRole: 'Cleave Bruiser & Armor Shatter Carry',
    color: '#f43f5e',
    badge: 'WLD',
    crestGlyph: '⚔',
    keystoneNodeId: 'key_warlord_momentum',
    keystoneName: 'Blood-Forged Momentum',
    keystoneSummary: 'Kills or boss crits below 35% HP refund 30% cooldown on Whirlwind & Crimson Rend.',
    phantomTemplateId: 'phantom_warlord',
    questId: 'quest_3rd_job_berserker',
    description:
      'Awakened Berserker who sunders raid boss armor for every physical ally and enters an unstoppable Avatar of Fury execute overdrive.',
    perks: [
      '+16% Attack Power, +10% Crit (+18% Crit Dmg)',
      '+10% Attack Speed & +120 Max HP',
      'Lv.70 Kit: Sunder Earth (-15% Boss Armor), Avatar of Fury & Blood-Forged Momentum'
    ],
    bonuses: {
      attackPct: 0.16,
      critFlat: 10,
      critDamageBonus: 0.18,
      speedFlat: 10,
      maxHpFlat: 120
    }
  },
  archmage_fire: {
    id: 'archmage_fire',
    classId: 'wizard',
    requiredSubClass: 'pyromancer',
    name: 'Solar Archmage',
    title: 'Keeper of the Sunspire',
    raidRole: 'Sustained Burn & Magic Vulnerability',
    color: '#fb923c',
    badge: 'SOL',
    crestGlyph: '☀',
    keystoneNodeId: 'key_fire_cascade',
    keystoneName: 'Thermal Cascade',
    keystoneSummary: 'Every 3rd Fire spell leaves a 4s ember pool dealing DoT and granting +8% Crit Chance inside.',
    phantomTemplateId: 'phantom_archmage_fire',
    questId: 'quest_3rd_job_pyromancer',
    description:
      'Ascended Pyromancer who pulls packs into Solar Singularities (+12% Magic Vulnerability) before detonating stacked burns with Supernova Pillars.',
    perks: [
      '+18% Magic Power, +8% Crit (+18% Crit Dmg)',
      '+140 Max MP & -5% All Cooldowns',
      'Lv.70 Kit: Supernova Pillar, Solar Singularity & Thermal Cascade'
    ],
    bonuses: {
      magicPct: 0.18,
      critFlat: 8,
      critDamageBonus: 0.18,
      maxMpFlat: 140,
      cooldownReduction: 0.05
    }
  },
  archmage_ice: {
    id: 'archmage_ice',
    classId: 'wizard',
    requiredSubClass: 'cryomancer',
    name: 'Glacial Archmage',
    title: 'Sovereign of Absolute Zero',
    raidRole: 'Burst Control & 8-Player Crit Damage Field',
    color: '#38bdf8',
    badge: 'GLC',
    crestGlyph: '❄',
    keystoneNodeId: 'key_ice_resonance',
    keystoneName: 'Shatter Resonance',
    keystoneSummary: 'Shattering Freeze or hitting bosses with Ice spells restores 6% Max MP and reduces Frost Orb CD by 1.5s.',
    phantomTemplateId: 'phantom_archmage_ice',
    questId: 'quest_3rd_job_cryomancer',
    description:
      'Ascended Cryomancer who pierces chilled targets with Absolute Zero Lances and blankets raid arenas in +12% Crit Damage Rime Tempests.',
    perks: [
      '+15% Magic Power, +160 Max MP & +15% Shield Power',
      '+18 DEF, -6% Cooldowns & +0.4 AoE Radius',
      'Lv.70 Kit: Absolute Zero Lance, 8P Rime Tempest & Shatter Resonance'
    ],
    bonuses: {
      magicPct: 0.15,
      maxMpFlat: 160,
      defenseFlat: 18,
      shieldPowerPct: 0.15,
      cooldownReduction: 0.06,
      aoeRadiusBonus: 0.4
    }
  },
  marksman: {
    id: 'marksman',
    classId: 'ranger',
    requiredSubClass: 'sniper',
    name: 'Starlight Marksman',
    title: 'Horizon Railshot Master',
    raidRole: 'Boss Priority & 8-Player Weak-Point Marker',
    color: '#bef264',
    badge: 'MKM',
    crestGlyph: '◎',
    keystoneNodeId: 'key_marksman_cadence',
    keystoneName: 'Ballistic Cadence',
    keystoneSummary: 'Consecutive hits from >4.5 tiles stack +4% Attack Power (up to 5 stacks = +20%) & extend Snipe range +1 tile.',
    phantomTemplateId: 'phantom_marksman',
    questId: 'quest_3rd_job_sniper',
    description:
      'Ascended Sniper who paints raid bosses with True-Sight Volley (+10% Crit, +15% weak-point damage for all 8 raiders) and guarantees crits with Piercing Starbolt.',
    perks: [
      '+16% Attack Power, +10% Crit (+22% Crit Dmg)',
      '+0.6 Tile Attack Range',
      'Lv.70 Kit: Piercing Starbolt, 8P True-Sight Volley & Ballistic Cadence'
    ],
    bonuses: {
      attackPct: 0.16,
      critFlat: 10,
      critDamageBonus: 0.22,
      attackRangeBonus: 0.6
    }
  },
  pathfinder: {
    id: 'pathfinder',
    classId: 'ranger',
    requiredSubClass: 'warden',
    name: 'Eclipse Pathfinder',
    title: 'Herald of the Gale',
    raidRole: 'Venom Spread & 8-Player Raid Haste Banner',
    color: '#2dd4bf',
    badge: 'PTH',
    crestGlyph: '⚑',
    keystoneNodeId: 'key_pathfinder_reflex',
    keystoneName: 'Shadow-Step Reflex',
    keystoneSummary: 'Casting Shadow Veil or dashing fires twin shadow bolts that deal damage and refresh Venom duration.',
    phantomTemplateId: 'phantom_pathfinder',
    questId: 'quest_3rd_job_warden',
    description:
      'Ascended Shadow Warden who spreads toxins across packs with Blightstorm Arrows and plants a 12s Gale Banner supercharging all 8 raiders.',
    perks: [
      '+14% Attack Power, +12% Atk Speed & +8% Move Speed',
      '+120 Max HP, -6% Cooldowns & +4% Crit Life Leech',
      'Lv.70 Kit: Blightstorm Arrows, 8P Gale Banner & Shadow-Step Reflex'
    ],
    bonuses: {
      attackPct: 0.14,
      speedFlat: 12,
      moveSpeedBonus: 0.08,
      maxHpFlat: 120,
      cooldownReduction: 0.06,
      lifeLeechOnCrit: 0.04
    }
  }
};

export const THIRD_JOB_BY_SUBCLASS: Record<SubClassId, ThirdJobDef> = {
  paladin: THIRD_JOB_DEFS.templar,
  berserker: THIRD_JOB_DEFS.warlord,
  pyromancer: THIRD_JOB_DEFS.archmage_fire,
  cryomancer: THIRD_JOB_DEFS.archmage_ice,
  sniper: THIRD_JOB_DEFS.marksman,
  warden: THIRD_JOB_DEFS.pathfinder
};

export function getThirdJobForSubClass(subClass?: SubClassId | null): ThirdJobDef | null {
  return subClass ? (THIRD_JOB_BY_SUBCLASS[subClass] ?? null) : null;
}

export interface SkillBranchMeta {
  id: string;
  classId: ClassId | 'beginner';
  jobTier: JobTier;
  requiredSubClass?: SubClassId;
  requiredThirdJob?: ThirdJobId;
  unlockLevel: number;
  name: string;
  accent: string;
  spellId: string;
}

export const SKILL_BRANCHES: SkillBranchMeta[] = [
  // ==================== STARTER / BEGINNER (Lv.1–9 • 4 × 5 pts = 20 pts) ====================
  { id: 'bg_pebble', classId: 'beginner', jobTier: 0, unlockLevel: 1, name: 'Pebble', accent: '#d6cbb5', spellId: 'beginner_pebble_toss' },
  { id: 'bg_step', classId: 'beginner', jobTier: 0, unlockLevel: 1, name: 'Step', accent: '#6ee7b7', spellId: 'beginner_nimble_step' },
  { id: 'bg_patch', classId: 'beginner', jobTier: 0, unlockLevel: 1, name: 'Patch', accent: '#86efac', spellId: 'beginner_quick_patch' },
  { id: 'bg_bash', classId: 'beginner', jobTier: 0, unlockLevel: 4, name: 'Bash', accent: '#f5d08a', spellId: 'beginner_wild_swing' },

  // ==================== KNIGHT 1ST JOB (Lv.10–29 • 7 × 6 pts = 42 pts) ====================
  { id: 'kn_vanguard', classId: 'knight', jobTier: 1, unlockLevel: 10, name: 'Aegis', accent: '#f2c15a', spellId: 'knight_aegis_strike' },
  { id: 'kn_bastion', classId: 'knight', jobTier: 1, unlockLevel: 10, name: 'Block', accent: '#6bb8ff', spellId: 'knight_shield_block' },
  { id: 'kn_taunt', classId: 'knight', jobTier: 1, unlockLevel: 10, name: 'Taunt', accent: '#f59e0b', spellId: 'knight_mystic_taunt' },
  { id: 'kn_mend', classId: 'knight', jobTier: 1, unlockLevel: 10, name: 'Mend', accent: '#7be08a', spellId: 'knight_sanctuary_mend' },
  { id: 'kn_zeal', classId: 'knight', jobTier: 1, unlockLevel: 14, name: 'Cleave', accent: '#ff8a5b', spellId: 'knight_radiant_cleave' },
  { id: 'kn_circle', classId: 'knight', jobTier: 1, unlockLevel: 17, name: 'Circle', accent: '#facc15', spellId: 'knight_circle_of_protection' },
  { id: 'kn_warcry', classId: 'knight', jobTier: 1, unlockLevel: 20, name: 'War Cry', accent: '#fb923c', spellId: 'knight_war_cry' },

  // ==================== WIZARD 1ST JOB (Lv.10–29 • 7 × 6 pts = 42 pts) ====================
  { id: 'wz_arcana', classId: 'wizard', jobTier: 1, unlockLevel: 10, name: 'Bolt', accent: '#63b8ff', spellId: 'wizard_arcane_bolt' },
  { id: 'wz_rime', classId: 'wizard', jobTier: 1, unlockLevel: 10, name: 'Frost', accent: '#8ce3ff', spellId: 'wizard_frost_nova' },
  { id: 'wz_phase', classId: 'wizard', jobTier: 1, unlockLevel: 10, name: 'Blink', accent: '#c084fc', spellId: 'wizard_blink' },
  { id: 'wz_barrier', classId: 'wizard', jobTier: 1, unlockLevel: 14, name: 'Barrier', accent: '#73b3ff', spellId: 'wizard_mana_barrier' },
  { id: 'wz_brilliance', classId: 'wizard', jobTier: 1, unlockLevel: 16, name: 'Brilliance', accent: '#818cf8', spellId: 'wizard_arcane_brilliance' },
  { id: 'wz_starfall', classId: 'wizard', jobTier: 1, unlockLevel: 18, name: 'Starfall', accent: '#ffb74d', spellId: 'wizard_starfall' },
  { id: 'wz_well', classId: 'wizard', jobTier: 1, unlockLevel: 20, name: 'Well', accent: '#a78bfa', spellId: 'wizard_mana_well' },

  // ==================== BOWMAN 1ST JOB (Lv.10–29 • 7 × 6 pts = 42 pts) ====================
  { id: 'rg_marksman', classId: 'ranger', jobTier: 1, unlockLevel: 10, name: 'Pierce', accent: '#7ae08f', spellId: 'ranger_piercing_shot' },
  { id: 'rg_tempest', classId: 'ranger', jobTier: 1, unlockLevel: 10, name: 'Volley', accent: '#a3e670', spellId: 'ranger_volley' },
  { id: 'rg_wildcraft', classId: 'ranger', jobTier: 1, unlockLevel: 10, name: 'Roll', accent: '#4de3c1', spellId: 'ranger_dodge_roll' },
  { id: 'rg_mend', classId: 'ranger', jobTier: 1, unlockLevel: 14, name: 'Mend', accent: '#63d988', spellId: 'ranger_natures_mend' },
  { id: 'rg_thorns', classId: 'ranger', jobTier: 1, unlockLevel: 16, name: 'Thorns', accent: '#84cc16', spellId: 'ranger_thorn_rain' },
  { id: 'rg_haste', classId: 'ranger', jobTier: 1, unlockLevel: 17, name: 'Haste', accent: '#34d399', spellId: 'ranger_wind_haste' },
  { id: 'rg_focus', classId: 'ranger', jobTier: 1, unlockLevel: 20, name: 'Focus', accent: '#2dd4bf', spellId: 'ranger_shadowstep' },

  // ==================== 2ND JOB (Lv.30–40 • 3 × 7 pts = 21 pts per specialization) ====================
  { id: 'pld_smite', classId: 'knight', jobTier: 2, requiredSubClass: 'paladin', unlockLevel: 30, name: 'Smite', accent: '#fef08a', spellId: 'paladin_holy_smite' },
  { id: 'pld_aegis', classId: 'knight', jobTier: 2, requiredSubClass: 'paladin', unlockLevel: 30, name: 'Sanctuary', accent: '#fde047', spellId: 'paladin_divine_aegis' },
  { id: 'pld_purify', classId: 'knight', jobTier: 2, requiredSubClass: 'paladin', unlockLevel: 34, name: 'Purify', accent: '#fef9c3', spellId: 'paladin_aegis_consecration' },
  { id: 'bsk_bloodlust', classId: 'knight', jobTier: 2, requiredSubClass: 'berserker', unlockLevel: 30, name: 'Frenzy', accent: '#ef4444', spellId: 'berserker_bloodlust' },
  { id: 'bsk_whirl', classId: 'knight', jobTier: 2, requiredSubClass: 'berserker', unlockLevel: 30, name: 'Whirl', accent: '#f87171', spellId: 'berserker_whirlwind' },
  { id: 'bsk_rend', classId: 'knight', jobTier: 2, requiredSubClass: 'berserker', unlockLevel: 34, name: 'Rend', accent: '#dc2626', spellId: 'berserker_crimson_rend' },

  { id: 'pyro_meteor', classId: 'wizard', jobTier: 2, requiredSubClass: 'pyromancer', unlockLevel: 30, name: 'Meteor', accent: '#ff6b2b', spellId: 'pyro_inferno_meteor' },
  { id: 'pyro_mantle', classId: 'wizard', jobTier: 2, requiredSubClass: 'pyromancer', unlockLevel: 30, name: 'Mantle', accent: '#fb923c', spellId: 'pyro_flame_aura' },
  { id: 'pyro_nova', classId: 'wizard', jobTier: 2, requiredSubClass: 'pyromancer', unlockLevel: 34, name: 'Nova', accent: '#f97316', spellId: 'pyro_cinder_nova' },
  { id: 'cryo_blizzard', classId: 'wizard', jobTier: 2, requiredSubClass: 'cryomancer', unlockLevel: 30, name: 'Blizzard', accent: '#38bdf8', spellId: 'cryo_glacial_blizzard' },
  { id: 'cryo_armor', classId: 'wizard', jobTier: 2, requiredSubClass: 'cryomancer', unlockLevel: 30, name: 'Glacier', accent: '#7dd3fc', spellId: 'cryo_frost_armor' },
  { id: 'cryo_lance', classId: 'wizard', jobTier: 2, requiredSubClass: 'cryomancer', unlockLevel: 34, name: 'Lance', accent: '#bae6fd', spellId: 'cryo_shatter_lance' },

  { id: 'snp_deadeye', classId: 'ranger', jobTier: 2, requiredSubClass: 'sniper', unlockLevel: 30, name: 'Snipe', accent: '#bef264', spellId: 'sniper_deadeye_shot' },
  { id: 'snp_eyes', classId: 'ranger', jobTier: 2, requiredSubClass: 'sniper', unlockLevel: 30, name: 'Sharp Eye', accent: '#a3e635', spellId: 'sniper_eagle_eye' },
  { id: 'snp_mark', classId: 'ranger', jobTier: 2, requiredSubClass: 'sniper', unlockLevel: 34, name: 'Mark', accent: '#d9f99d', spellId: 'sniper_marked_barrage' },
  { id: 'wrd_barrage', classId: 'ranger', jobTier: 2, requiredSubClass: 'warden', unlockLevel: 30, name: 'Barrage', accent: '#2dd4bf', spellId: 'warden_venom_barrage' },
  { id: 'wrd_veil', classId: 'ranger', jobTier: 2, requiredSubClass: 'warden', unlockLevel: 30, name: 'Veil', accent: '#14b8a6', spellId: 'warden_shadow_veil' },
  { id: 'wrd_snare', classId: 'ranger', jobTier: 2, requiredSubClass: 'warden', unlockLevel: 34, name: 'Snare', accent: '#10b981', spellId: 'warden_eclipse_snare' },

  // ==================== 3RD JOB AWAKENING (Lv.70+ • 3 × 3 pts = 9 pts per awakening) ====================
  { id: 'tmp_hammerfall', classId: 'knight', jobTier: 3, requiredSubClass: 'paladin', requiredThirdJob: 'templar', unlockLevel: 70, name: 'Solar Hammerfall', accent: '#fde047', spellId: 'templar_solar_hammerfall' },
  { id: 'tmp_dome', classId: 'knight', jobTier: 3, requiredSubClass: 'paladin', requiredThirdJob: 'templar', unlockLevel: 70, name: 'Sanctuary Dome', accent: '#fef08a', spellId: 'templar_sanctuary_dome' },
  { id: 'tmp_keystone', classId: 'knight', jobTier: 3, requiredSubClass: 'paladin', requiredThirdJob: 'templar', unlockLevel: 70, name: 'Unbreakable Bulwark', accent: '#facc15', spellId: 'templar_solar_hammerfall' },

  { id: 'wld_sunder', classId: 'knight', jobTier: 3, requiredSubClass: 'berserker', requiredThirdJob: 'warlord', unlockLevel: 70, name: 'Sunder Earth', accent: '#f43f5e', spellId: 'warlord_sunder_earth' },
  { id: 'wld_avatar', classId: 'knight', jobTier: 3, requiredSubClass: 'berserker', requiredThirdJob: 'warlord', unlockLevel: 70, name: 'Avatar of Fury', accent: '#fb7185', spellId: 'warlord_avatar_of_fury' },
  { id: 'wld_keystone', classId: 'knight', jobTier: 3, requiredSubClass: 'berserker', requiredThirdJob: 'warlord', unlockLevel: 70, name: 'Blood-Forged Momentum', accent: '#e11d48', spellId: 'warlord_sunder_earth' },

  { id: 'sol_supernova', classId: 'wizard', jobTier: 3, requiredSubClass: 'pyromancer', requiredThirdJob: 'archmage_fire', unlockLevel: 70, name: 'Supernova Pillar', accent: '#fb923c', spellId: 'fire_supernova_pillar' },
  { id: 'sol_singularity', classId: 'wizard', jobTier: 3, requiredSubClass: 'pyromancer', requiredThirdJob: 'archmage_fire', unlockLevel: 70, name: 'Solar Singularity', accent: '#f97316', spellId: 'fire_solar_singularity' },
  { id: 'sol_keystone', classId: 'wizard', jobTier: 3, requiredSubClass: 'pyromancer', requiredThirdJob: 'archmage_fire', unlockLevel: 70, name: 'Thermal Cascade', accent: '#ea580c', spellId: 'fire_supernova_pillar' },

  { id: 'glc_lance', classId: 'wizard', jobTier: 3, requiredSubClass: 'cryomancer', requiredThirdJob: 'archmage_ice', unlockLevel: 70, name: 'Absolute Zero Lance', accent: '#38bdf8', spellId: 'ice_absolute_zero_lance' },
  { id: 'glc_tempest', classId: 'wizard', jobTier: 3, requiredSubClass: 'cryomancer', requiredThirdJob: 'archmage_ice', unlockLevel: 70, name: 'Rime Tempest', accent: '#7dd3fc', spellId: 'ice_rime_tempest' },
  { id: 'glc_keystone', classId: 'wizard', jobTier: 3, requiredSubClass: 'cryomancer', requiredThirdJob: 'archmage_ice', unlockLevel: 70, name: 'Shatter Resonance', accent: '#0284c7', spellId: 'ice_absolute_zero_lance' },

  { id: 'mkm_starbolt', classId: 'ranger', jobTier: 3, requiredSubClass: 'sniper', requiredThirdJob: 'marksman', unlockLevel: 70, name: 'Piercing Starbolt', accent: '#bef264', spellId: 'marksman_piercing_starbolt' },
  { id: 'mkm_truesight', classId: 'ranger', jobTier: 3, requiredSubClass: 'sniper', requiredThirdJob: 'marksman', unlockLevel: 70, name: 'True-Sight Volley', accent: '#a3e635', spellId: 'marksman_true_sight_volley' },
  { id: 'mkm_keystone', classId: 'ranger', jobTier: 3, requiredSubClass: 'sniper', requiredThirdJob: 'marksman', unlockLevel: 70, name: 'Ballistic Cadence', accent: '#84cc16', spellId: 'marksman_piercing_starbolt' },

  { id: 'pth_blightstorm', classId: 'ranger', jobTier: 3, requiredSubClass: 'warden', requiredThirdJob: 'pathfinder', unlockLevel: 70, name: 'Blightstorm Arrows', accent: '#2dd4bf', spellId: 'pathfinder_blightstorm_arrows' },
  { id: 'pth_banner', classId: 'ranger', jobTier: 3, requiredSubClass: 'warden', requiredThirdJob: 'pathfinder', unlockLevel: 70, name: 'Gale Banner', accent: '#14b8a6', spellId: 'pathfinder_gale_banner' },
  { id: 'pth_keystone', classId: 'ranger', jobTier: 3, requiredSubClass: 'warden', requiredThirdJob: 'pathfinder', unlockLevel: 70, name: 'Shadow-Step Reflex', accent: '#10b981', spellId: 'pathfinder_blightstorm_arrows' }
];

export const SKILL_BRANCH_MAP: Record<string, SkillBranchMeta> = Object.fromEntries(
  SKILL_BRANCHES.map((b) => [b.id, b])
);

export type SkillNodeKind = 'mastery' | 'mutator' | 'passive';

export interface SkillNodeDef {
  id: string;
  classId: ClassId | 'beginner';
  branchId: string;
  tier: 0 | 1 | 2; // 0 = Active Mastery, 1 = Exclusive Mutator Rune pair, 2 = Passive Synergy
  kind: SkillNodeKind;
  name: string;
  icon: string;
  maxRank: number;
  reqBranchPoints: number;
  exclusiveGroup?: string;
  spellId?: string;
  description: string;
}

export const SKILL_TREE_NODES: SkillNodeDef[] = [
  // ==================== STARTER / BEGINNER (Lv.1–9) ====================
  // Pebble Toss (5 pts)
  {
    id: 'bg_pebble_mastery',
    classId: 'beginner',
    branchId: 'bg_pebble',
    tier: 0,
    kind: 'mastery',
    name: 'Pebble',
    icon: 'pebble',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'beginner_pebble_toss',
    description: '+14% Pebble damage and -6% cooldown per rank.'
  },
  {
    id: 'bg_mut_pebble_skip',
    classId: 'beginner',
    branchId: 'bg_pebble',
    tier: 1,
    kind: 'mutator',
    name: 'Skip',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_pebble_mut',
    spellId: 'beginner_pebble_toss',
    description: 'Rune: Pebble pierces straight through foes and flies +1.5 tiles further.'
  },
  {
    id: 'bg_mut_pebble_heavy',
    classId: 'beginner',
    branchId: 'bg_pebble',
    tier: 1,
    kind: 'mutator',
    name: 'Cobble',
    icon: 'pebble',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_pebble_mut',
    spellId: 'beginner_pebble_toss',
    description: 'Rune: Pebble deals +35% damage and bursts in a 1.4-tile shockwave.'
  },
  {
    id: 'bg_pass_pebble',
    classId: 'beginner',
    branchId: 'bg_pebble',
    tier: 2,
    kind: 'passive',
    name: 'Aim',
    icon: 'hawk_eye',
    maxRank: 1,
    reqBranchPoints: 2,
    description: 'Passive: +4 Attack Power, +4 Magic Power, and +3% Crit Chance.'
  },

  // Nimble Step (5 pts)
  {
    id: 'bg_step_mastery',
    classId: 'beginner',
    branchId: 'bg_step',
    tier: 0,
    kind: 'mastery',
    name: 'Step',
    icon: 'feather',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'beginner_nimble_step',
    description: '+0.25 tile hop distance and -8% cooldown per rank.'
  },
  {
    id: 'bg_mut_step_swift',
    classId: 'beginner',
    branchId: 'bg_step',
    tier: 1,
    kind: 'mutator',
    name: 'Fleet',
    icon: 'wind_haste',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_step_mut',
    spellId: 'beginner_nimble_step',
    description: 'Rune: Hopping grants +18% Move Speed for 3s.'
  },
  {
    id: 'bg_mut_step_guard',
    classId: 'beginner',
    branchId: 'bg_step',
    tier: 1,
    kind: 'mutator',
    name: 'Guard',
    icon: 'shield',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_step_mut',
    spellId: 'beginner_nimble_step',
    description: 'Rune: Hopping grants a +24 Barrier and +120ms extra dodge i-frames.'
  },
  {
    id: 'bg_pass_step',
    classId: 'beginner',
    branchId: 'bg_step',
    tier: 2,
    kind: 'passive',
    name: 'Runner',
    icon: 'boots',
    maxRank: 1,
    reqBranchPoints: 2,
    description: 'Passive: +4% Move Speed and +4% Attack Speed.'
  },

  // Beginner's Recovery (5 pts)
  {
    id: 'bg_patch_mastery',
    classId: 'beginner',
    branchId: 'bg_patch',
    tier: 0,
    kind: 'mastery',
    name: 'Patch',
    icon: 'cross',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'beginner_quick_patch',
    description: "+18% Patch healing and -8% cooldown per rank."
  },
  {
    id: 'bg_mut_patch_shield',
    classId: 'beginner',
    branchId: 'bg_patch',
    tier: 1,
    kind: 'mutator',
    name: 'Bandage',
    icon: 'shield',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_patch_mut',
    spellId: 'beginner_quick_patch',
    description: "Rune: Casting Patch also grants a +32 HP protective ward."
  },
  {
    id: 'bg_mut_patch_mana',
    classId: 'beginner',
    branchId: 'bg_patch',
    tier: 1,
    kind: 'mutator',
    name: 'Breath',
    icon: 'mp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_patch_mut',
    spellId: 'beginner_quick_patch',
    description: "Rune: Casting Patch also restores +16 MP."
  },
  {
    id: 'bg_pass_patch',
    classId: 'beginner',
    branchId: 'bg_patch',
    tier: 2,
    kind: 'passive',
    name: 'Spirit',
    icon: 'leaf',
    maxRank: 1,
    reqBranchPoints: 2,
    description: 'Passive: +25 Max HP and +2 HP/2s passive regeneration.'
  },

  // Clumsy Bash (5 pts)
  {
    id: 'bg_bash_mastery',
    classId: 'beginner',
    branchId: 'bg_bash',
    tier: 0,
    kind: 'mastery',
    name: 'Bash',
    icon: 'bash',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'beginner_wild_swing',
    description: '+15% Bash damage and -6% cooldown per rank.'
  },
  {
    id: 'bg_mut_bash_wide',
    classId: 'beginner',
    branchId: 'bg_bash',
    tier: 1,
    kind: 'mutator',
    name: 'Spin',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_bash_mut',
    spellId: 'beginner_wild_swing',
    description: 'Rune: Swings in a full circle around you with +0.7 tile radius.'
  },
  {
    id: 'bg_mut_bash_crushing',
    classId: 'beginner',
    branchId: 'bg_bash',
    tier: 1,
    kind: 'mutator',
    name: 'Bonk',
    icon: 'bash',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bg_bash_mut',
    spellId: 'beginner_wild_swing',
    description: 'Rune: Bash gains +25% Crit Chance and +22% bonus damage.'
  },
  {
    id: 'bg_pass_bash',
    classId: 'beginner',
    branchId: 'bg_bash',
    tier: 2,
    kind: 'passive',
    name: 'Grit',
    icon: 'armor',
    maxRank: 1,
    reqBranchPoints: 2,
    description: 'Passive: +4 Defense and +18 Max HP.'
  },

  // ==================== KNIGHT 1ST JOB (7 × 6 pts = 42 pts) ====================
  // 1. Aegis Wave
  {
    id: 'kn_aegis_mastery',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 0,
    kind: 'mastery',
    name: 'Aegis',
    icon: 'sword',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_aegis_strike',
    description: '+14% Aegis damage & ward, -6% cooldown per rank.'
  },
  {
    id: 'kn_mut_wave_pierce',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 1,
    kind: 'mutator',
    name: 'Cleaver',
    icon: 'sword',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_aegis_mut',
    spellId: 'knight_aegis_strike',
    description: 'Rune: Aegis pierces every foe in its path & travels +1.6 tiles further.'
  },
  {
    id: 'kn_mut_wave_nova',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 1,
    kind: 'mutator',
    name: 'Solar',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_aegis_mut',
    spellId: 'knight_aegis_strike',
    description: 'Rune: Aegis detonates on contact in a 2.0-tile golden shockwave.'
  },
  {
    id: 'kn_pass_titan',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 2,
    kind: 'passive',
    name: 'Titan',
    icon: 'armor',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +7 Attack Power and +32 Max HP per rank.'
  },

  // 2. Shield Block
  {
    id: 'kn_block_mastery',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 0,
    kind: 'mastery',
    name: 'Block',
    icon: 'shield',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_shield_block',
    description: '+240ms Block duration, +18 Ward, and -7% cooldown per rank.'
  },
  {
    id: 'kn_mut_block_riposte',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 1,
    kind: 'mutator',
    name: 'Riposte',
    icon: 'sword',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_block_mut',
    spellId: 'knight_shield_block',
    description: 'Rune: Blocking an enemy projectile fires a 160% counter-wave back at the attacker.'
  },
  {
    id: 'kn_mut_block_ward',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 1,
    kind: 'mutator',
    name: 'Ward',
    icon: 'cross',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_block_mut',
    spellId: 'knight_shield_block',
    description: 'Rune: Raising Block heals +32 HP and grants +40 extra Barrier.'
  },
  {
    id: 'kn_pass_ironwall',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 2,
    kind: 'passive',
    name: 'Ironwall',
    icon: 'shield',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +7 Defense and +40 Max HP per rank.'
  },

  // 3. Provoking Taunt
  {
    id: 'kn_taunt_mastery',
    classId: 'knight',
    branchId: 'kn_taunt',
    tier: 0,
    kind: 'mastery',
    name: 'Taunt',
    icon: 'shield_circle',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_mystic_taunt',
    description: '+18% Taunt barrier & duration, -8% cooldown per rank.'
  },
  {
    id: 'kn_mut_taunt_bulwark',
    classId: 'knight',
    branchId: 'kn_taunt',
    tier: 1,
    kind: 'mutator',
    name: 'Bulwark',
    icon: 'shield',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_taunt_mut',
    spellId: 'knight_mystic_taunt',
    description: 'Rune: Taunt reaches +1.8 tiles wider and grants +40 extra Aegis Barrier.'
  },
  {
    id: 'kn_mut_taunt_shock',
    classId: 'knight',
    branchId: 'kn_taunt',
    tier: 1,
    kind: 'mutator',
    name: 'Shout',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_taunt_mut',
    spellId: 'knight_mystic_taunt',
    description: 'Rune: Taunting unleashes a 135% ATK shockwave hitting every taunted foe.'
  },
  {
    id: 'kn_pass_stalwart',
    classId: 'knight',
    branchId: 'kn_taunt',
    tier: 2,
    kind: 'passive',
    name: 'Stalwart',
    icon: 'armor',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6 Defense and +35 Max HP per rank.'
  },

  // 4. Sanctuary Mend
  {
    id: 'kn_mend_mastery',
    classId: 'knight',
    branchId: 'kn_mend',
    tier: 0,
    kind: 'mastery',
    name: 'Mend',
    icon: 'cross',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_sanctuary_mend',
    description: '+18% Mend healing and -8% cooldown per rank.'
  },
  {
    id: 'kn_mut_mend_aegis',
    classId: 'knight',
    branchId: 'kn_mend',
    tier: 1,
    kind: 'mutator',
    name: 'Aegis',
    icon: 'shield',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_mend_mut',
    spellId: 'knight_sanctuary_mend',
    description: 'Rune: Mend also weaves a +48 HP golden shield around you.'
  },
  {
    id: 'kn_mut_mend_beacon',
    classId: 'knight',
    branchId: 'kn_mend',
    tier: 1,
    kind: 'mutator',
    name: 'Beacon',
    icon: 'cross',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_mend_mut',
    spellId: 'knight_sanctuary_mend',
    description: 'Rune: Mend also heals nearby party allies within 5.5 tiles for 65% power.'
  },
  {
    id: 'kn_pass_devotion',
    classId: 'knight',
    branchId: 'kn_mend',
    tier: 2,
    kind: 'passive',
    name: 'Devote',
    icon: 'leaf',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10% Heal Power and +4 HP/2s passive regeneration per rank.'
  },

  // 5. Radiant Cleave
  {
    id: 'kn_cleave_mastery',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 0,
    kind: 'mastery',
    name: 'Cleave',
    icon: 'cleave',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_radiant_cleave',
    description: '+16% Cleave damage and -6% cooldown per rank.'
  },
  {
    id: 'kn_mut_cleave_whirl',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 1,
    kind: 'mutator',
    name: 'Whirl',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_cleave_mut',
    spellId: 'knight_radiant_cleave',
    description: 'Rune: Cleave whirls centered on you with +0.7 tile radius.'
  },
  {
    id: 'kn_mut_cleave_leech',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 1,
    kind: 'mutator',
    name: 'Blood',
    icon: 'hp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_cleave_mut',
    spellId: 'knight_radiant_cleave',
    description: 'Rune: Cleave gains +20% Crit Chance and heals 18% of damage dealt.'
  },
  {
    id: 'kn_pass_crusader',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 2,
    kind: 'passive',
    name: 'Zeal',
    icon: 'ring',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +5% Crit Chance and +6% Attack Speed per rank.'
  },

  // 6. Circle of Protection
  {
    id: 'kn_circle_mastery',
    classId: 'knight',
    branchId: 'kn_circle',
    tier: 0,
    kind: 'mastery',
    name: 'Circle',
    icon: 'shield_circle',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_circle_of_protection',
    description: '+2s Circle duration, +12% ward, and -7% cooldown per rank.'
  },
  {
    id: 'kn_mut_circle_wide',
    classId: 'knight',
    branchId: 'kn_circle',
    tier: 1,
    kind: 'mutator',
    name: 'Sanctify',
    icon: 'shield_circle',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_circle_mut',
    spellId: 'knight_circle_of_protection',
    description: 'Rune: Expands Circle radius by +0.8 tiles and grants +35 extra Shield on cast.'
  },
  {
    id: 'kn_mut_circle_pulse',
    classId: 'knight',
    branchId: 'kn_circle',
    tier: 1,
    kind: 'mutator',
    name: 'Pulse',
    icon: 'sword',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_circle_mut',
    spellId: 'knight_circle_of_protection',
    description: 'Rune: Placing the Circle blasts enemies inside for 140% ATK sacred damage.'
  },
  {
    id: 'kn_pass_guardian',
    classId: 'knight',
    branchId: 'kn_circle',
    tier: 2,
    kind: 'passive',
    name: 'Oath',
    icon: 'shield',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10% Shield Power and +5 Defense per rank.'
  },

  // 7. Valenhold War Cry
  {
    id: 'kn_warcry_mastery',
    classId: 'knight',
    branchId: 'kn_warcry',
    tier: 0,
    kind: 'mastery',
    name: 'War Cry',
    icon: 'war_banner',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'knight_war_cry',
    description: '+5s War Cry duration and -7% cooldown per rank.'
  },
  {
    id: 'kn_mut_warcry_valor',
    classId: 'knight',
    branchId: 'kn_warcry',
    tier: 1,
    kind: 'mutator',
    name: 'Valor',
    icon: 'war_banner',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_warcry_mut',
    spellId: 'knight_war_cry',
    description: 'Rune: War Cry grants an extra +10 ATK and +6% Crit Chance to the whole party.'
  },
  {
    id: 'kn_mut_warcry_rally',
    classId: 'knight',
    branchId: 'kn_warcry',
    tier: 1,
    kind: 'mutator',
    name: 'Rally',
    icon: 'cross',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_warcry_mut',
    spellId: 'knight_war_cry',
    description: 'Rune: Casting War Cry instantly restores +40 HP and +16 MP to all party allies in zone.'
  },
  {
    id: 'kn_pass_commander',
    classId: 'knight',
    branchId: 'kn_warcry',
    tier: 2,
    kind: 'passive',
    name: 'Might',
    icon: 'sword',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6 Attack Power and +4% Crit Chance per rank.'
  },

  // ==================== WIZARD 1ST JOB (7 × 6 pts = 42 pts) ====================
  // 1. Arcane Bolt
  {
    id: 'wz_bolt_mastery',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 0,
    kind: 'mastery',
    name: 'Bolt',
    icon: 'bolt',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_arcane_bolt',
    description: '+14% Bolt damage and -6% cooldown per rank.'
  },
  {
    id: 'wz_mut_bolt_twin',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 1,
    kind: 'mutator',
    name: 'Twinbolt',
    icon: 'bolt',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_bolt_mut',
    spellId: 'wizard_arcane_bolt',
    description: 'Rune: Fires twin parallel starlight lances at 72% power each.'
  },
  {
    id: 'wz_mut_bolt_inferno',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 1,
    kind: 'mutator',
    name: 'Inferno',
    icon: 'meteor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_bolt_mut',
    spellId: 'wizard_arcane_bolt',
    description: 'Rune: Bolt erupts on impact in a 1.9-tile scorching blast.'
  },
  {
    id: 'wz_pass_spellweave',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 2,
    kind: 'passive',
    name: 'Weave',
    icon: 'staff',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +8 Magic Power and +4% Crit Chance per rank.'
  },

  // 2. Frost Orb
  {
    id: 'wz_frost_mastery',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 0,
    kind: 'mastery',
    name: 'Frost',
    icon: 'frost',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_frost_nova',
    description: '+15% Frost damage, +0.24 AoE radius, and -6% cooldown per rank.'
  },
  {
    id: 'wz_mut_frost_pierce',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 1,
    kind: 'mutator',
    name: 'Glacial',
    icon: 'frost',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_frost_mut',
    spellId: 'wizard_frost_nova',
    description: 'Rune: Frost pierces through targets and detonates an ice nova on each foe hit.'
  },
  {
    id: 'wz_mut_frost_aegis',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 1,
    kind: 'mutator',
    name: 'Aegis',
    icon: 'orb',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_frost_mut',
    spellId: 'wizard_frost_nova',
    description: 'Rune: Casting Frost grants +45 Frost Barrier and refunds 12 MP.'
  },
  {
    id: 'wz_pass_manafont',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 2,
    kind: 'passive',
    name: 'Manafont',
    icon: 'mp_pot',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +45 Max MP and -5% All Cooldowns per rank.'
  },

  // 3. Arcane Blink
  {
    id: 'wz_blink_mastery',
    classId: 'wizard',
    branchId: 'wz_phase',
    tier: 0,
    kind: 'mastery',
    name: 'Blink',
    icon: 'orb',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_blink',
    description: '+0.40 tile Blink range and -8% cooldown per rank.'
  },
  {
    id: 'wz_mut_blink_decoy',
    classId: 'wizard',
    branchId: 'wz_phase',
    tier: 1,
    kind: 'mutator',
    name: 'Decoy',
    icon: 'frost',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_blink_mut',
    spellId: 'wizard_blink',
    description: 'Rune: Blinking leaves an explosive frost nova (145% MAG, radius 2.2) at your old tile.'
  },
  {
    id: 'wz_mut_blink_surge',
    classId: 'wizard',
    branchId: 'wz_phase',
    tier: 1,
    kind: 'mutator',
    name: 'Surge',
    icon: 'bolt',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_blink_mut',
    spellId: 'wizard_blink',
    description: 'Rune: Blinking energizes you with +22% Crit and +15 MAG for 4.5s.'
  },
  {
    id: 'wz_pass_astral',
    classId: 'wizard',
    branchId: 'wz_phase',
    tier: 2,
    kind: 'passive',
    name: 'Astral',
    icon: 'boots',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +14% Crit Damage and +5% Move Speed per rank.'
  },

  // 4. Mana Barrier
  {
    id: 'wz_barrier_mastery',
    classId: 'wizard',
    branchId: 'wz_barrier',
    tier: 0,
    kind: 'mastery',
    name: 'Barrier',
    icon: 'barrier',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_mana_barrier',
    description: '+18% Barrier shield & heal, -7% cooldown per rank.'
  },
  {
    id: 'wz_mut_barrier_mirror',
    classId: 'wizard',
    branchId: 'wz_barrier',
    tier: 1,
    kind: 'mutator',
    name: 'Mirror',
    icon: 'barrier',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_barrier_mut',
    spellId: 'wizard_mana_barrier',
    description: 'Rune: Barrier grants +30 extra Shield and restores +24 MP on cast.'
  },
  {
    id: 'wz_mut_barrier_burst',
    classId: 'wizard',
    branchId: 'wz_barrier',
    tier: 1,
    kind: 'mutator',
    name: 'Pulse',
    icon: 'bolt',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_barrier_mut',
    spellId: 'wizard_mana_barrier',
    description: 'Rune: Casting Barrier blasts nearby foes (2.4t) for 135% MAG damage.'
  },
  {
    id: 'wz_pass_aether',
    classId: 'wizard',
    branchId: 'wz_barrier',
    tier: 2,
    kind: 'passive',
    name: 'Aether',
    icon: 'shield',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10% Shield Power and +35 Max MP per rank.'
  },

  // 5. Arcane Brilliance
  {
    id: 'wz_brilliance_mastery',
    classId: 'wizard',
    branchId: 'wz_brilliance',
    tier: 0,
    kind: 'mastery',
    name: 'Brilliance',
    icon: 'arcane_brilliance',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_arcane_brilliance',
    description: '+5s Brilliance duration and -7% cooldown per rank.'
  },
  {
    id: 'wz_mut_brilliance_surge',
    classId: 'wizard',
    branchId: 'wz_brilliance',
    tier: 1,
    kind: 'mutator',
    name: 'Lumen',
    icon: 'arcane_brilliance',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_brilliance_mut',
    spellId: 'wizard_arcane_brilliance',
    description: 'Rune: Brilliance adds an extra +12 MAG and +6% Crit to all party allies.'
  },
  {
    id: 'wz_mut_brilliance_clarity',
    classId: 'wizard',
    branchId: 'wz_brilliance',
    tier: 1,
    kind: 'mutator',
    name: 'Clarity',
    icon: 'mp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_brilliance_mut',
    spellId: 'wizard_arcane_brilliance',
    description: 'Rune: Casting Brilliance instantly restores +30 MP to every party ally in zone.'
  },
  {
    id: 'wz_pass_insight',
    classId: 'wizard',
    branchId: 'wz_brilliance',
    tier: 2,
    kind: 'passive',
    name: 'Insight',
    icon: 'staff',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6 Magic Power and -4% All Cooldowns per rank.'
  },

  // 6. Astral Starfall
  {
    id: 'wz_starfall_mastery',
    classId: 'wizard',
    branchId: 'wz_starfall',
    tier: 0,
    kind: 'mastery',
    name: 'Starfall',
    icon: 'meteor',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_starfall',
    description: '+15% Starfall damage and -6% cooldown per rank.'
  },
  {
    id: 'wz_mut_starfall_shower',
    classId: 'wizard',
    branchId: 'wz_starfall',
    tier: 1,
    kind: 'mutator',
    name: 'Shower',
    icon: 'meteor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_starfall_mut',
    spellId: 'wizard_starfall',
    description: 'Rune: Expands Starfall blast radius by +0.7 tiles and adds +18% Crit Chance.'
  },
  {
    id: 'wz_mut_starfall_nova',
    classId: 'wizard',
    branchId: 'wz_starfall',
    tier: 1,
    kind: 'mutator',
    name: 'Nova',
    icon: 'flame_aura',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_starfall_mut',
    spellId: 'wizard_starfall',
    description: 'Rune: Starfall hits for +28% bonus damage and refunds 18 MP on cast.'
  },
  {
    id: 'wz_pass_celestial',
    classId: 'wizard',
    branchId: 'wz_starfall',
    tier: 2,
    kind: 'passive',
    name: 'Cosmos',
    icon: 'meteor',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +7 Magic Power and +12% Crit Damage per rank.'
  },

  // 7. Starlight Well
  {
    id: 'wz_well_mastery',
    classId: 'wizard',
    branchId: 'wz_well',
    tier: 0,
    kind: 'mastery',
    name: 'Well',
    icon: 'arcane_brilliance',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'wizard_mana_well',
    description: '+2s Well duration and -7% cooldown per rank.'
  },
  {
    id: 'wz_mut_well_wide',
    classId: 'wizard',
    branchId: 'wz_well',
    tier: 1,
    kind: 'mutator',
    name: 'Sanctum',
    icon: 'barrier',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_well_mut',
    spellId: 'wizard_mana_well',
    description: 'Rune: Expands Well radius by +0.7 tiles and grants +45 Shield on cast.'
  },
  {
    id: 'wz_mut_well_nova',
    classId: 'wizard',
    branchId: 'wz_well',
    tier: 1,
    kind: 'mutator',
    name: 'Cosmic',
    icon: 'bolt',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_well_mut',
    spellId: 'wizard_mana_well',
    description: 'Rune: Conjuring Well blasts enemies inside for 145% MAG damage.'
  },
  {
    id: 'wz_pass_conduit',
    classId: 'wizard',
    branchId: 'wz_well',
    tier: 2,
    kind: 'passive',
    name: 'Conduit',
    icon: 'orb',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +40 Max MP and +4% Crit Chance per rank.'
  },

  // ==================== BOWMAN 1ST JOB (6 × 7 pts = 42 pts) ====================
  // 1. Piercing Shot
  {
    id: 'rg_pierce_mastery',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 0,
    kind: 'mastery',
    name: 'Pierce',
    icon: 'arrow',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_piercing_shot',
    description: '+15% Pierce dmg, +6% crit, and -6% cooldown per rank.'
  },
  {
    id: 'rg_mut_pierce_sniper',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 1,
    kind: 'mutator',
    name: 'Railshot',
    icon: 'bow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_pierce_mut',
    spellId: 'ranger_piercing_shot',
    description: 'Rune: +3.0 tile range, +25% speed, and +20% bonus Crit Chance on Pierce.'
  },
  {
    id: 'rg_mut_pierce_ricochet',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 1,
    kind: 'mutator',
    name: 'Splinter',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_pierce_mut',
    spellId: 'ranger_piercing_shot',
    description: 'Rune: Pierce bursts a 1.8-tile thorn blast around every foe pierced.'
  },
  {
    id: 'rg_pass_deadeye',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 2,
    kind: 'passive',
    name: 'Deadeye',
    icon: 'bow',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +7 Attack Power and +5% Crit Chance per rank.'
  },

  // 2. Arrow Volley
  {
    id: 'rg_volley_mastery',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 0,
    kind: 'mastery',
    name: 'Volley',
    icon: 'volley',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_volley',
    description: '+15% Volley damage and -6% cooldown per rank.'
  },
  {
    id: 'rg_mut_volley_seven',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 1,
    kind: 'mutator',
    name: '7-Storm',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_volley_mut',
    spellId: 'ranger_volley',
    description: 'Rune: Expands Volley from 5 arrows to a sweeping 7-arrow fan.'
  },
  {
    id: 'rg_mut_volley_pierce',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 1,
    kind: 'mutator',
    name: 'Hail',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_volley_mut',
    spellId: 'ranger_volley',
    description: 'Rune: Tightens Volley to a 26° cone and makes every arrow pierce enemies.'
  },
  {
    id: 'rg_pass_quiver',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 2,
    kind: 'passive',
    name: 'Quiver',
    icon: 'boots',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +8% Attack Speed and +5% Move Speed per rank.'
  },

  // 3. Dodge Roll
  {
    id: 'rg_roll_mastery',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 0,
    kind: 'mastery',
    name: 'Roll',
    icon: 'feather',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_dodge_roll',
    description: '+0.35 tile roll distance, +70ms i-frames, and -8% cooldown per rank.'
  },
  {
    id: 'rg_mut_roll_ambush',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 1,
    kind: 'mutator',
    name: 'Ambush',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_roll_mut',
    spellId: 'ranger_dodge_roll',
    description: 'Rune: Rolling grants +30% Crit & +16 ATK for 4s and trims Pierce CD by 1.5s.'
  },
  {
    id: 'rg_mut_roll_caltrops',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 1,
    kind: 'mutator',
    name: 'Caltrops',
    icon: 'leaf',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_roll_mut',
    spellId: 'ranger_dodge_roll',
    description: 'Rune: Drops a 135% ATK thorn burst (radius 2.1) where you tumbled from.'
  },
  {
    id: 'rg_pass_predator',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 2,
    kind: 'passive',
    name: 'Predator',
    icon: 'leaf',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +5% Life Leech on Crits and +30 Max HP per rank.'
  },

  // 4. Nature's Mend
  {
    id: 'rg_mend_mastery',
    classId: 'ranger',
    branchId: 'rg_mend',
    tier: 0,
    kind: 'mastery',
    name: 'Mend',
    icon: 'leaf',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_natures_mend',
    description: "+20% Mend healing and -7% cooldown per rank."
  },
  {
    id: 'rg_mut_mend_ward',
    classId: 'ranger',
    branchId: 'rg_mend',
    tier: 1,
    kind: 'mutator',
    name: 'Bloom',
    icon: 'shield',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_mend_mut',
    spellId: 'ranger_natures_mend',
    description: "Rune: Mend also wraps you in a +50 HP living briar shield."
  },
  {
    id: 'rg_mut_mend_spring',
    classId: 'ranger',
    branchId: 'rg_mend',
    tier: 1,
    kind: 'mutator',
    name: 'Spring',
    icon: 'mp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_mend_mut',
    spellId: 'ranger_natures_mend',
    description: "Rune: Mend also restores +24 MP and grants +15% Move Speed for 4s."
  },
  {
    id: 'rg_pass_verdant',
    classId: 'ranger',
    branchId: 'rg_mend',
    tier: 2,
    kind: 'passive',
    name: 'Verdant',
    icon: 'leaf',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +32 Max HP and +10% Heal Power per rank.'
  },

  // 5. Thorn Rain (Lv.16 Offensive AoE)
  {
    id: 'rg_thorns_mastery',
    classId: 'ranger',
    branchId: 'rg_thorns',
    tier: 0,
    kind: 'mastery',
    name: 'Thorns',
    icon: 'volley',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_thorn_rain',
    description: '+16% Thorns AoE damage and -7% cooldown per rank.'
  },
  {
    id: 'rg_mut_thorns_venom',
    classId: 'ranger',
    branchId: 'rg_thorns',
    tier: 1,
    kind: 'mutator',
    name: 'Venom',
    icon: 'leaf',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_thorns_mut',
    spellId: 'ranger_thorn_rain',
    description: 'Rune: Barbed arrows coat every foe hit in 6s Briarthorn Poison.'
  },
  {
    id: 'rg_mut_thorns_wide',
    classId: 'ranger',
    branchId: 'rg_thorns',
    tier: 1,
    kind: 'mutator',
    name: 'Bramble',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_thorns_mut',
    spellId: 'ranger_thorn_rain',
    description: 'Rune: Expands Thorns AoE radius by +0.9 tiles and adds +18% Crit Chance.'
  },
  {
    id: 'rg_pass_barbed',
    classId: 'ranger',
    branchId: 'rg_thorns',
    tier: 2,
    kind: 'passive',
    name: 'Barbed',
    icon: 'arrow',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6 Attack Power and +0.25 AoE Radius per rank.'
  },

  // 6. Windstrider Haste
  {
    id: 'rg_haste_mastery',
    classId: 'ranger',
    branchId: 'rg_haste',
    tier: 0,
    kind: 'mastery',
    name: 'Haste',
    icon: 'wind_haste',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_wind_haste',
    description: '+5s Haste duration and -7% cooldown per rank.'
  },
  {
    id: 'rg_mut_haste_gale',
    classId: 'ranger',
    branchId: 'rg_haste',
    tier: 1,
    kind: 'mutator',
    name: 'Gale',
    icon: 'wind_haste',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_haste_mut',
    spellId: 'ranger_wind_haste',
    description: 'Rune: Haste adds +10% extra Move Speed and +10 ATK to the party.'
  },
  {
    id: 'rg_mut_haste_zephyr',
    classId: 'ranger',
    branchId: 'rg_haste',
    tier: 1,
    kind: 'mutator',
    name: 'Zephyr',
    icon: 'feather',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_haste_mut',
    spellId: 'ranger_wind_haste',
    description: 'Rune: Casting Haste restores +20 MP and adds +8% extra Crit Chance.'
  },
  {
    id: 'rg_pass_windborn',
    classId: 'ranger',
    branchId: 'rg_haste',
    tier: 2,
    kind: 'passive',
    name: 'Wind',
    icon: 'boots',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +4% Move Speed and -5% All Cooldowns per rank.'
  },

  // 7. Hawk Focus
  {
    id: 'rg_focus_mastery',
    classId: 'ranger',
    branchId: 'rg_focus',
    tier: 0,
    kind: 'mastery',
    name: 'Focus',
    icon: 'hawk_eye',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ranger_shadowstep',
    description: '+2s Focus duration, +12 Barrier, and -7% cooldown per rank.'
  },
  {
    id: 'rg_mut_focus_eagle',
    classId: 'ranger',
    branchId: 'rg_focus',
    tier: 1,
    kind: 'mutator',
    name: 'Eagle',
    icon: 'hawk_eye',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_focus_mut',
    spellId: 'ranger_shadowstep',
    description: 'Rune: Focus grants an extra +15% Crit Chance and +14 ATK while active.'
  },
  {
    id: 'rg_mut_focus_tempo',
    classId: 'ranger',
    branchId: 'rg_focus',
    tier: 1,
    kind: 'mutator',
    name: 'Tempo',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_focus_mut',
    spellId: 'ranger_shadowstep',
    description: 'Rune: Activating Focus trims Pierce, Volley & Thorns cooldowns by 2.0s.'
  },
  {
    id: 'rg_pass_hawkeye',
    classId: 'ranger',
    branchId: 'rg_focus',
    tier: 2,
    kind: 'passive',
    name: 'Sight',
    icon: 'bow',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6 Attack Power and +14% Crit Damage per rank.'
  },

  // ==================== 2ND JOB (Lv.30+ • 2 × 7 pts = 14 pts each) ====================
  // Paladin — Holy Smite
  {
    id: 'pld_smite_mastery',
    classId: 'knight',
    branchId: 'pld_smite',
    tier: 0,
    kind: 'mastery',
    name: 'Smite',
    icon: 'cross',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'paladin_holy_smite',
    description: '+12% Smite damage & heal, -5% cooldown per rank.'
  },
  {
    id: 'pld_mut_smite_pillar',
    classId: 'knight',
    branchId: 'pld_smite',
    tier: 1,
    kind: 'mutator',
    name: 'Pillar',
    icon: 'cross',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pld_smite_mut',
    spellId: 'paladin_holy_smite',
    description: 'Rune: Expands Smite radius by +0.8 tiles and adds +18% Crit Chance.'
  },
  {
    id: 'pld_mut_smite_grace',
    classId: 'knight',
    branchId: 'pld_smite',
    tier: 1,
    kind: 'mutator',
    name: 'Grace',
    icon: 'shield',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pld_smite_mut',
    spellId: 'paladin_holy_smite',
    description: 'Rune: Smite grants a +60 HP radiant ward and heals +35 extra HP.'
  },
  {
    id: 'pld_pass_light',
    classId: 'knight',
    branchId: 'pld_smite',
    tier: 2,
    kind: 'passive',
    name: 'Templar',
    icon: 'sword',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Attack Power and +12% Heal Power per rank.'
  },

  // Paladin — Divine Sanctuary
  {
    id: 'pld_aegis_mastery',
    classId: 'knight',
    branchId: 'pld_aegis',
    tier: 0,
    kind: 'mastery',
    name: 'Sanctuary',
    icon: 'shield_circle',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'paladin_divine_aegis',
    description: '+2s Sanctuary duration, +12% ward, and -6% cooldown per rank.'
  },
  {
    id: 'pld_mut_aegis_bastion',
    classId: 'knight',
    branchId: 'pld_aegis',
    tier: 1,
    kind: 'mutator',
    name: 'Bastion',
    icon: 'shield_circle',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pld_aegis_mut',
    spellId: 'paladin_divine_aegis',
    description: 'Rune: Sanctuary expands +0.9 tiles wider and grants +60 extra Shield on cast.'
  },
  {
    id: 'pld_mut_aegis_wrath',
    classId: 'knight',
    branchId: 'pld_aegis',
    tier: 1,
    kind: 'mutator',
    name: 'Wrath',
    icon: 'cross',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pld_aegis_mut',
    spellId: 'paladin_divine_aegis',
    description: 'Rune: Upgrades Sanctuary consecration blast to 215% ATK holy damage.'
  },
  {
    id: 'pld_pass_bulwark',
    classId: 'knight',
    branchId: 'pld_aegis',
    tier: 2,
    kind: 'passive',
    name: 'Bulwark',
    icon: 'shield',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Defense and +60 Max HP per rank.'
  },

  // Berserker — Bloodlust Frenzy
  {
    id: 'bsk_bloodlust_mastery',
    classId: 'knight',
    branchId: 'bsk_bloodlust',
    tier: 0,
    kind: 'mastery',
    name: 'Frenzy',
    icon: 'flame_aura',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'berserker_bloodlust',
    description: '+3s Bloodlust duration and -6% cooldown per rank.'
  },
  {
    id: 'bsk_mut_bloodlust_fury',
    classId: 'knight',
    branchId: 'bsk_bloodlust',
    tier: 1,
    kind: 'mutator',
    name: 'Fury',
    icon: 'flame_aura',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bsk_bloodlust_mut',
    spellId: 'berserker_bloodlust',
    description: 'Rune: Bloodlust grants an extra +16 ATK and +10% Crit Chance.'
  },
  {
    id: 'bsk_mut_bloodlust_siphon',
    classId: 'knight',
    branchId: 'bsk_bloodlust',
    tier: 1,
    kind: 'mutator',
    name: 'Surge',
    icon: 'hp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bsk_bloodlust_mut',
    spellId: 'berserker_bloodlust',
    description: 'Rune: Activating Bloodlust heals +65 HP and grants +55 Shield.'
  },
  {
    id: 'bsk_pass_rage',
    classId: 'knight',
    branchId: 'bsk_bloodlust',
    tier: 2,
    kind: 'passive',
    name: 'Warborn',
    icon: 'sword',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Attack Power and +14% Crit Damage per rank.'
  },

  // Berserker — Crimson Whirlwind
  {
    id: 'bsk_whirl_mastery',
    classId: 'knight',
    branchId: 'bsk_whirl',
    tier: 0,
    kind: 'mastery',
    name: 'Whirl',
    icon: 'cleave',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'berserker_whirlwind',
    description: '+12% Whirl damage and -5% cooldown per rank.'
  },
  {
    id: 'bsk_mut_whirl_vortex',
    classId: 'knight',
    branchId: 'bsk_whirl',
    tier: 1,
    kind: 'mutator',
    name: 'Vortex',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bsk_whirl_mut',
    spellId: 'berserker_whirlwind',
    description: 'Rune: Expands Whirlwind radius by +0.9 tiles and adds +20% Crit Chance.'
  },
  {
    id: 'bsk_mut_whirl_reave',
    classId: 'knight',
    branchId: 'bsk_whirl',
    tier: 1,
    kind: 'mutator',
    name: 'Reaver',
    icon: 'hp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bsk_whirl_mut',
    spellId: 'berserker_whirlwind',
    description: 'Rune: Whirl heals you for 20% of all damage dealt.'
  },
  {
    id: 'bsk_pass_carnage',
    classId: 'knight',
    branchId: 'bsk_whirl',
    tier: 2,
    kind: 'passive',
    name: 'Cleaver',
    icon: 'ring',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6% Crit Chance and +8% Attack Speed per rank.'
  },

  // Fire Mage (Pyromancer) — Inferno Meteor
  {
    id: 'pyro_meteor_mastery',
    classId: 'wizard',
    branchId: 'pyro_meteor',
    tier: 0,
    kind: 'mastery',
    name: 'Meteor',
    icon: 'meteor',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'pyro_inferno_meteor',
    description: '+12% Meteor damage and -5% cooldown per rank.'
  },
  {
    id: 'pyro_mut_meteor_cataclysm',
    classId: 'wizard',
    branchId: 'pyro_meteor',
    tier: 1,
    kind: 'mutator',
    name: 'Cataclysm',
    icon: 'meteor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pyro_meteor_mut',
    spellId: 'pyro_inferno_meteor',
    description: 'Rune: Expands Meteor blast radius by +0.9 tiles and +15% Crit.'
  },
  {
    id: 'pyro_mut_meteor_refund',
    classId: 'wizard',
    branchId: 'pyro_meteor',
    tier: 1,
    kind: 'mutator',
    name: 'Conduit',
    icon: 'flame_aura',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pyro_meteor_mut',
    spellId: 'pyro_inferno_meteor',
    description: 'Rune: Meteor deals +12% bonus damage and restores +22 MP on cast.'
  },
  {
    id: 'pyro_pass_cinder',
    classId: 'wizard',
    branchId: 'pyro_meteor',
    tier: 2,
    kind: 'passive',
    name: 'Cinder',
    icon: 'staff',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +8 Magic Power and +8% Crit Damage per rank.'
  },

  // Fire Mage (Pyromancer) — Blazing Mantle
  {
    id: 'pyro_mantle_mastery',
    classId: 'wizard',
    branchId: 'pyro_mantle',
    tier: 0,
    kind: 'mastery',
    name: 'Mantle',
    icon: 'flame_aura',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'pyro_flame_aura',
    description: '+4s Mantle duration and -6% cooldown per rank.'
  },
  {
    id: 'pyro_mut_mantle_flare',
    classId: 'wizard',
    branchId: 'pyro_mantle',
    tier: 1,
    kind: 'mutator',
    name: 'Sunfire',
    icon: 'meteor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pyro_mantle_mut',
    spellId: 'pyro_flame_aura',
    description: 'Rune: Igniting Mantle blasts nearby foes (2.6t) for 165% MAG fire damage.'
  },
  {
    id: 'pyro_mut_mantle_ward',
    classId: 'wizard',
    branchId: 'pyro_mantle',
    tier: 1,
    kind: 'mutator',
    name: 'Barrier',
    icon: 'barrier',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pyro_mantle_mut',
    spellId: 'pyro_flame_aura',
    description: 'Rune: Mantle also grants +65 Shield and +14 extra MAG.'
  },
  {
    id: 'pyro_pass_ignite',
    classId: 'wizard',
    branchId: 'pyro_mantle',
    tier: 2,
    kind: 'passive',
    name: 'Solar',
    icon: 'flame_aura',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6% Crit Chance and -5% All Cooldowns per rank.'
  },

  // Ice Mage (Cryomancer) — Glacial Blizzard
  {
    id: 'cryo_blizzard_mastery',
    classId: 'wizard',
    branchId: 'cryo_blizzard',
    tier: 0,
    kind: 'mastery',
    name: 'Blizzard',
    icon: 'frost',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'cryo_glacial_blizzard',
    description: '+12% Blizzard damage and -5% cooldown per rank.'
  },
  {
    id: 'cryo_mut_blizzard_whiteout',
    classId: 'wizard',
    branchId: 'cryo_blizzard',
    tier: 1,
    kind: 'mutator',
    name: 'Storm',
    icon: 'frost',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'cryo_blizzard_mut',
    spellId: 'cryo_glacial_blizzard',
    description: 'Rune: Expands Blizzard radius by +0.9 tiles and adds +18% Crit Chance.'
  },
  {
    id: 'cryo_mut_blizzard_chill',
    classId: 'wizard',
    branchId: 'cryo_blizzard',
    tier: 1,
    kind: 'mutator',
    name: 'Surge',
    icon: 'orb',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'cryo_blizzard_mut',
    spellId: 'cryo_glacial_blizzard',
    description: 'Rune: Casting Blizzard grants +55 Frost Shield and restores +20 MP.'
  },
  {
    id: 'cryo_pass_winter',
    classId: 'wizard',
    branchId: 'cryo_blizzard',
    tier: 2,
    kind: 'passive',
    name: 'Winter',
    icon: 'frost',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Magic Power and +0.25 AoE Radius per rank.'
  },

  // Ice Mage (Cryomancer) — Permafrost Armor
  {
    id: 'cryo_armor_mastery',
    classId: 'wizard',
    branchId: 'cryo_armor',
    tier: 0,
    kind: 'mastery',
    name: 'Glacier',
    icon: 'frost_armor',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'cryo_frost_armor',
    description: '+15% Permafrost Shield, +3s duration, and -6% cooldown per rank.'
  },
  {
    id: 'cryo_mut_armor_shatter',
    classId: 'wizard',
    branchId: 'cryo_armor',
    tier: 1,
    kind: 'mutator',
    name: 'Shatter',
    icon: 'frost',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'cryo_armor_mut',
    spellId: 'cryo_frost_armor',
    description: 'Rune: Casting Glacier blasts nearby foes (2.6t) for 155% MAG frost damage.'
  },
  {
    id: 'cryo_mut_armor_crystal',
    classId: 'wizard',
    branchId: 'cryo_armor',
    tier: 1,
    kind: 'mutator',
    name: 'Crystal',
    icon: 'frost_armor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'cryo_armor_mut',
    spellId: 'cryo_frost_armor',
    description: 'Rune: Glacier grants +50 extra Shield and restores +28 MP on cast.'
  },
  {
    id: 'cryo_pass_glacier',
    classId: 'wizard',
    branchId: 'cryo_armor',
    tier: 2,
    kind: 'passive',
    name: 'Shell',
    icon: 'shield',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +12% Shield Power and +55 Max MP per rank.'
  },

  // Marksman (Sniper) — Deadeye Snipe
  {
    id: 'snp_deadeye_mastery',
    classId: 'ranger',
    branchId: 'snp_deadeye',
    tier: 0,
    kind: 'mastery',
    name: 'Snipe',
    icon: 'arrow',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'sniper_deadeye_shot',
    description: '+12% Snipe damage and -5% cooldown per rank.'
  },
  {
    id: 'snp_mut_deadeye_rail',
    classId: 'ranger',
    branchId: 'snp_deadeye',
    tier: 1,
    kind: 'mutator',
    name: 'Horizon',
    icon: 'bow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'snp_deadeye_mut',
    spellId: 'sniper_deadeye_shot',
    description: 'Rune: +3.0 tile range and +25% bonus Crit Chance on Snipe.'
  },
  {
    id: 'snp_mut_deadeye_burst',
    classId: 'ranger',
    branchId: 'snp_deadeye',
    tier: 1,
    kind: 'mutator',
    name: 'Shock',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'snp_deadeye_mut',
    spellId: 'sniper_deadeye_shot',
    description: 'Rune: Snipe triggers a 2.3-tile concussive shockwave around every foe pierced while dealing full damage to the pierced target.'
  },
  {
    id: 'snp_pass_precision',
    classId: 'ranger',
    branchId: 'snp_deadeye',
    tier: 2,
    kind: 'passive',
    name: 'Lethal',
    icon: 'bow',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Attack Power and +15% Crit Damage per rank.'
  },

  // Marksman (Sniper) — Sharp Eyes
  {
    id: 'snp_eyes_mastery',
    classId: 'ranger',
    branchId: 'snp_eyes',
    tier: 0,
    kind: 'mastery',
    name: 'Sharp Eye',
    icon: 'hawk_eye',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'sniper_eagle_eye',
    description: '+5s Sharp Eye duration and -6% cooldown per rank.'
  },
  {
    id: 'snp_mut_eyes_apex',
    classId: 'ranger',
    branchId: 'snp_eyes',
    tier: 1,
    kind: 'mutator',
    name: 'Apex',
    icon: 'hawk_eye',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'snp_eyes_mut',
    spellId: 'sniper_eagle_eye',
    description: 'Rune: Sharp Eye adds an extra +10% Crit Chance and +10 ATK/MAG to the party.'
  },
  {
    id: 'snp_mut_eyes_refresh',
    classId: 'ranger',
    branchId: 'snp_eyes',
    tier: 1,
    kind: 'mutator',
    name: 'Tempo',
    icon: 'wind_haste',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'snp_eyes_mut',
    spellId: 'sniper_eagle_eye',
    description: 'Rune: Casting Sharp Eye trims Snipe CD by 2.5s and restores +20 MP.'
  },
  {
    id: 'snp_pass_reach',
    classId: 'ranger',
    branchId: 'snp_eyes',
    tier: 2,
    kind: 'passive',
    name: 'Reach',
    icon: 'hawk_eye',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +0.4 tile Attack Range and +5% Crit Chance per rank.'
  },

  // Shadow Warden — Venom Barrage
  {
    id: 'wrd_barrage_mastery',
    classId: 'ranger',
    branchId: 'wrd_barrage',
    tier: 0,
    kind: 'mastery',
    name: 'Barrage',
    icon: 'volley',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'warden_venom_barrage',
    description: '+12% Barrage damage and -5% cooldown per rank.'
  },
  {
    id: 'wrd_mut_barrage_fan',
    classId: 'ranger',
    branchId: 'wrd_barrage',
    tier: 1,
    kind: 'mutator',
    name: '9-Storm',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wrd_barrage_mut',
    spellId: 'warden_venom_barrage',
    description: 'Rune: Expands Barrage from 7 to 9 sweeping emerald arrows.'
  },
  {
    id: 'wrd_mut_barrage_pierce',
    classId: 'ranger',
    branchId: 'wrd_barrage',
    tier: 1,
    kind: 'mutator',
    name: 'Fangs',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wrd_barrage_mut',
    spellId: 'warden_venom_barrage',
    description: 'Rune: Every Barrage arrow pierces enemies and gains +15% Crit.'
  },
  {
    id: 'wrd_pass_venom',
    classId: 'ranger',
    branchId: 'wrd_barrage',
    tier: 2,
    kind: 'passive',
    name: 'Fletch',
    icon: 'boots',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +8% Attack Speed and +8 Attack Power per rank.'
  },

  // Shadow Warden — Shadow Veil
  {
    id: 'wrd_veil_mastery',
    classId: 'ranger',
    branchId: 'wrd_veil',
    tier: 0,
    kind: 'mastery',
    name: 'Veil',
    icon: 'wind_haste',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'warden_shadow_veil',
    description: '+3s Veil duration and -6% cooldown per rank.'
  },
  {
    id: 'wrd_mut_veil_ambush',
    classId: 'ranger',
    branchId: 'wrd_veil',
    tier: 1,
    kind: 'mutator',
    name: 'Ambush',
    icon: 'feather',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wrd_veil_mut',
    spellId: 'warden_shadow_veil',
    description: 'Rune: Veil adds +18% Crit Chance and trims Barrage CD by 2.0s.'
  },
  {
    id: 'wrd_mut_veil_bloom',
    classId: 'ranger',
    branchId: 'wrd_veil',
    tier: 1,
    kind: 'mutator',
    name: 'Briar',
    icon: 'leaf',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wrd_veil_mut',
    spellId: 'warden_shadow_veil',
    description: 'Rune: Activating Veil grants +65 Shield and heals +45 HP.'
  },
  {
    id: 'wrd_pass_stalker',
    classId: 'ranger',
    branchId: 'wrd_veil',
    tier: 2,
    kind: 'passive',
    name: 'Strider',
    icon: 'leaf',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +5% Move Speed and +5% Life Leech on Crits per rank.'
  },

  // Paladin (Lv.34) — Purify (Consecration Cleanse)
  {
    id: 'pld_purify_mastery',
    classId: 'knight',
    branchId: 'pld_purify',
    tier: 0,
    kind: 'mastery',
    name: 'Purify',
    icon: 'cross',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'paladin_aegis_consecration',
    description: '+15% Purify heal & ward power and -6% cooldown per rank.'
  },
  {
    id: 'pld_mut_purify_radiance',
    classId: 'knight',
    branchId: 'pld_purify',
    tier: 1,
    kind: 'mutator',
    name: 'Radiance',
    icon: 'shield_circle',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pld_purify_mut',
    spellId: 'paladin_aegis_consecration',
    description: 'Rune: Purify also shields nearby party allies within 6.5 tiles and grants 4s Purity Ward.'
  },
  {
    id: 'pld_mut_purify_rebuke',
    classId: 'knight',
    branchId: 'pld_purify',
    tier: 1,
    kind: 'mutator',
    name: 'Rebuke',
    icon: 'sword',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pld_purify_mut',
    spellId: 'paladin_aegis_consecration',
    description: 'Rune: Upgrades Purify radiant blast to a 205% ATK holy shockwave knocking back nearby enemies.'
  },
  {
    id: 'pld_pass_vanguard',
    classId: 'knight',
    branchId: 'pld_purify',
    tier: 2,
    kind: 'passive',
    name: 'Vanguard',
    icon: 'shield',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +6 Attack Power, +10 Defense, +10% Shield Power, and +50 Max HP per rank.'
  },

  // Berserker (Lv.34) — Crimson Rend
  {
    id: 'bsk_rend_mastery',
    classId: 'knight',
    branchId: 'bsk_rend',
    tier: 0,
    kind: 'mastery',
    name: 'Rend',
    icon: 'sword',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'berserker_crimson_rend',
    description: '+14% Rend damage & bleed potency and -5% cooldown per rank.'
  },
  {
    id: 'bsk_mut_rend_artery',
    classId: 'knight',
    branchId: 'bsk_rend',
    tier: 1,
    kind: 'mutator',
    name: 'Artery',
    icon: 'flame_aura',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bsk_rend_mut',
    spellId: 'berserker_crimson_rend',
    description: 'Rune: Rend extends Bleed to 9s and grants +15% Crit Chance against bleeding enemies.'
  },
  {
    id: 'bsk_mut_rend_siphon',
    classId: 'knight',
    branchId: 'bsk_rend',
    tier: 1,
    kind: 'mutator',
    name: 'Reave',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'bsk_rend_mut',
    spellId: 'berserker_crimson_rend',
    description: 'Rune: Each enemy hit by Rend restores 6% Max HP and trims Whirl cooldown by 1.2s.'
  },
  {
    id: 'bsk_pass_butcher',
    classId: 'knight',
    branchId: 'bsk_rend',
    tier: 2,
    kind: 'passive',
    name: 'Butcher',
    icon: 'sword',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +12 Attack Power and +5% Life Leech on Crits per rank.'
  },

  // Fire Mage (Lv.34) — Cinder Nova
  {
    id: 'pyro_nova_mastery',
    classId: 'wizard',
    branchId: 'pyro_nova',
    tier: 0,
    kind: 'mastery',
    name: 'Nova',
    icon: 'flame_aura',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'pyro_cinder_nova',
    description: '+14% Nova damage & burn blast and -5% cooldown per rank.'
  },
  {
    id: 'pyro_mut_nova_sunburst',
    classId: 'wizard',
    branchId: 'pyro_nova',
    tier: 1,
    kind: 'mutator',
    name: 'Sunburst',
    icon: 'meteor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pyro_nova_mut',
    spellId: 'pyro_cinder_nova',
    description: 'Rune: Expands Nova blast radius by +1.0 tile and boosts Crit Chance by +20%.'
  },
  {
    id: 'pyro_mut_nova_wildfire',
    classId: 'wizard',
    branchId: 'pyro_nova',
    tier: 1,
    kind: 'mutator',
    name: 'Wildfire',
    icon: 'flame_aura',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'pyro_nova_mut',
    spellId: 'pyro_cinder_nova',
    description: 'Rune: Casting Nova restores +22 MP and trims Meteor cooldown by 1.2s.'
  },
  {
    id: 'pyro_pass_inferno',
    classId: 'wizard',
    branchId: 'pyro_nova',
    tier: 2,
    kind: 'passive',
    name: 'Inferno',
    icon: 'meteor',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Magic Power and +8% Crit Damage per rank.'
  },

  // Ice Mage (Lv.34) — Shatter Lance
  {
    id: 'cryo_lance_mastery',
    classId: 'wizard',
    branchId: 'cryo_lance',
    tier: 0,
    kind: 'mastery',
    name: 'Lance',
    icon: 'bolt',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'cryo_shatter_lance',
    description: '+14% Lance damage and -6% cooldown per rank.'
  },
  {
    id: 'cryo_mut_lance_split',
    classId: 'wizard',
    branchId: 'cryo_lance',
    tier: 1,
    kind: 'mutator',
    name: 'Splinter',
    icon: 'frost',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'cryo_lance_mut',
    spellId: 'cryo_shatter_lance',
    description: 'Rune: Shattering a Chilled enemy bursts frost shrapnel in a 2.4-tile radius.'
  },
  {
    id: 'cryo_mut_lance_permafrost',
    classId: 'wizard',
    branchId: 'cryo_lance',
    tier: 1,
    kind: 'mutator',
    name: 'Rime',
    icon: 'frost_armor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'cryo_lance_mut',
    spellId: 'cryo_shatter_lance',
    description: 'Rune: Lance always inflicts Chill and weaves a +45 HP Frost Ward on hit.'
  },
  {
    id: 'cryo_pass_permafrost',
    classId: 'wizard',
    branchId: 'cryo_lance',
    tier: 2,
    kind: 'passive',
    name: 'Rimecore',
    icon: 'frost',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +11 Magic Power and -5% All Ability Cooldowns per rank.'
  },

  // Marksman (Lv.34) — Hunter's Mark Shot
  {
    id: 'snp_mark_mastery',
    classId: 'ranger',
    branchId: 'snp_mark',
    tier: 0,
    kind: 'mastery',
    name: 'Mark',
    icon: 'hawk_eye',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'sniper_marked_barrage',
    description: '+14% Mark damage & +1s Exposed duration, -5% cooldown per rank.'
  },
  {
    id: 'snp_mut_mark_pierce',
    classId: 'ranger',
    branchId: 'snp_mark',
    tier: 1,
    kind: 'mutator',
    name: 'Lineup',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'snp_mark_mut',
    spellId: 'sniper_marked_barrage',
    description: 'Rune: Mark pierces straight through all enemies in a line, Exposing every target hit.'
  },
  {
    id: 'snp_mut_mark_execute',
    classId: 'ranger',
    branchId: 'snp_mark',
    tier: 1,
    kind: 'mutator',
    name: 'Finisher',
    icon: 'bow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'snp_mark_mut',
    spellId: 'sniper_marked_barrage',
    description: 'Rune: Mark deals +35% bonus damage to enemies below 45% HP and trims Snipe CD by 2s.'
  },
  {
    id: 'snp_pass_bulls',
    classId: 'ranger',
    branchId: 'snp_mark',
    tier: 2,
    kind: 'passive',
    name: 'Bullseye',
    icon: 'hawk_eye',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +11 Attack Power and +6% Crit Chance per rank.'
  },

  // Shadow Warden (Lv.34) — Eclipse Snare
  {
    id: 'wrd_snare_mastery',
    classId: 'ranger',
    branchId: 'wrd_snare',
    tier: 0,
    kind: 'mastery',
    name: 'Snare',
    icon: 'leaf',
    maxRank: 4,
    reqBranchPoints: 0,
    spellId: 'warden_eclipse_snare',
    description: '+14% Snare damage & venom potency and -5% cooldown per rank.'
  },
  {
    id: 'wrd_mut_snare_bloom',
    classId: 'ranger',
    branchId: 'wrd_snare',
    tier: 1,
    kind: 'mutator',
    name: 'Bramble',
    icon: 'leaf',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wrd_snare_mut',
    spellId: 'warden_eclipse_snare',
    description: 'Rune: Expands Snare radius by +1.0 tile and heals you for +40 HP per cast.'
  },
  {
    id: 'wrd_mut_snare_night',
    classId: 'ranger',
    branchId: 'wrd_snare',
    tier: 1,
    kind: 'mutator',
    name: 'Nightfall',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wrd_snare_mut',
    spellId: 'warden_eclipse_snare',
    description: 'Rune: Snare also Exposes caught foes for 5s and trims Barrage cooldown by 2.0s.'
  },
  {
    id: 'wrd_pass_eclipse',
    classId: 'ranger',
    branchId: 'wrd_snare',
    tier: 2,
    kind: 'passive',
    name: 'Eclipse',
    icon: 'feather',
    maxRank: 2,
    reqBranchPoints: 2,
    description: 'Passive: +10 Attack Power and -5% All Ability Cooldowns per rank.'
  },

  // ==================== 3RD JOB AWAKENING NODES (Lv.70+ • 3 pts each = 9 pts per awakening) ====================
  // Starloom Templar (Paladin -> templar)
  {
    id: 'tmp_hammerfall_mastery',
    classId: 'knight',
    branchId: 'tmp_hammerfall',
    tier: 0,
    kind: 'mastery',
    name: 'Solar Hammerfall',
    icon: 'cleave',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'templar_solar_hammerfall',
    description: '+14% Solar Hammerfall holy cleave damage & ward refresh and -6% cooldown per rank.'
  },
  {
    id: 'tmp_dome_mastery',
    classId: 'knight',
    branchId: 'tmp_dome',
    tier: 0,
    kind: 'mastery',
    name: 'Sanctuary Dome',
    icon: 'shield_circle',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'templar_sanctuary_dome',
    description: '+1.5s Sanctuary Dome duration, +15% dome HoT power, and -6% cooldown per rank.'
  },
  {
    id: 'key_templar_bulwark',
    classId: 'knight',
    branchId: 'tmp_keystone',
    tier: 2,
    kind: 'passive',
    name: 'Unbreakable Bulwark',
    icon: 'shield',
    maxRank: 3,
    reqBranchPoints: 0,
    description:
      'Keystone: Blocking or gaining shields builds Starlight Charges; at 3 stacks your next Holy Smite stuns foes and heals nearby raid allies for 8% Max HP (+2% per rank), plus +10 DEF & +45 Max HP per rank.'
  },

  // Crimson Warlord (Berserker -> warlord)
  {
    id: 'wld_sunder_mastery',
    classId: 'knight',
    branchId: 'wld_sunder',
    tier: 0,
    kind: 'mastery',
    name: 'Sunder Earth',
    icon: 'bash',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'warlord_sunder_earth',
    description: '+14% Sunder Earth shockwave damage, +1s Armor Shatter duration, and -6% cooldown per rank.'
  },
  {
    id: 'wld_avatar_mastery',
    classId: 'knight',
    branchId: 'wld_avatar',
    tier: 0,
    kind: 'mastery',
    name: 'Avatar of Fury',
    icon: 'flame_aura',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'warlord_avatar_of_fury',
    description: '+1.5s Avatar of Fury burn window and -6% cooldown per rank.'
  },
  {
    id: 'key_warlord_momentum',
    classId: 'knight',
    branchId: 'wld_keystone',
    tier: 2,
    kind: 'passive',
    name: 'Blood-Forged Momentum',
    icon: 'sword',
    maxRank: 3,
    reqBranchPoints: 0,
    description:
      'Keystone: Kills or boss crits below 35% HP refund 30% (+5%/rank) cooldown on Whirlwind & Crimson Rend, plus +10 Attack Power & +3% Crit per rank.'
  },

  // Solar Archmage (Pyromancer -> archmage_fire)
  {
    id: 'sol_supernova_mastery',
    classId: 'wizard',
    branchId: 'sol_supernova',
    tier: 0,
    kind: 'mastery',
    name: 'Supernova Pillar',
    icon: 'meteor',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'fire_supernova_pillar',
    description: '+14% Supernova eruption & burn detonation damage and -6% cooldown per rank.'
  },
  {
    id: 'sol_singularity_mastery',
    classId: 'wizard',
    branchId: 'sol_singularity',
    tier: 0,
    kind: 'mastery',
    name: 'Solar Singularity',
    icon: 'flame_aura',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'fire_solar_singularity',
    description: '+14% Singularity gravity pulse damage, +1s Magic Vulnerability, and -6% cooldown per rank.'
  },
  {
    id: 'key_fire_cascade',
    classId: 'wizard',
    branchId: 'sol_keystone',
    tier: 2,
    kind: 'passive',
    name: 'Thermal Cascade',
    icon: 'burn',
    maxRank: 3,
    reqBranchPoints: 0,
    description:
      'Keystone: Every 3rd Fire spell leaves a 4s ember pool dealing DoT and granting +8% Crit Chance while standing inside, plus +10 Magic Power & +6% Crit Dmg per rank.'
  },

  // Glacial Archmage (Cryomancer -> archmage_ice)
  {
    id: 'glc_lance_mastery',
    classId: 'wizard',
    branchId: 'glc_lance',
    tier: 0,
    kind: 'mastery',
    name: 'Absolute Zero Lance',
    icon: 'frost',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ice_absolute_zero_lance',
    description: '+14% Absolute Zero Lance piercing beam damage and -6% cooldown per rank.'
  },
  {
    id: 'glc_tempest_mastery',
    classId: 'wizard',
    branchId: 'glc_tempest',
    tier: 0,
    kind: 'mastery',
    name: 'Rime Tempest',
    icon: 'frost_armor',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'ice_rime_tempest',
    description: '+1.5s Rime Tempest blizzard duration, +12% burst damage, and -6% cooldown per rank.'
  },
  {
    id: 'key_ice_resonance',
    classId: 'wizard',
    branchId: 'glc_keystone',
    tier: 2,
    kind: 'passive',
    name: 'Shatter Resonance',
    icon: 'orb',
    maxRank: 3,
    reqBranchPoints: 0,
    description:
      'Keystone: Shattering Chill/Freeze or hitting bosses with Ice spells restores 6% (+1%/rank) Max MP and cuts Frost Orb CD by 1.5s, plus +10 Magic Power & +35 Max MP per rank.'
  },

  // Starlight Marksman (Sniper -> marksman)
  {
    id: 'mkm_starbolt_mastery',
    classId: 'ranger',
    branchId: 'mkm_starbolt',
    tier: 0,
    kind: 'mastery',
    name: 'Piercing Starbolt',
    icon: 'arrow',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'marksman_piercing_starbolt',
    description: '+14% Piercing Starbolt railshot damage and -6% cooldown per rank.'
  },
  {
    id: 'mkm_truesight_mastery',
    classId: 'ranger',
    branchId: 'mkm_truesight',
    tier: 0,
    kind: 'mastery',
    name: 'True-Sight Volley',
    icon: 'hawk_eye',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'marksman_true_sight_volley',
    description: '+12% True-Sight Volley damage, +1s Raid Mark duration, and -6% cooldown per rank.'
  },
  {
    id: 'key_marksman_cadence',
    classId: 'ranger',
    branchId: 'mkm_keystone',
    tier: 2,
    kind: 'passive',
    name: 'Ballistic Cadence',
    icon: 'bow',
    maxRank: 3,
    reqBranchPoints: 0,
    description:
      'Keystone: Consecutive hits from >4.5 tiles stack +4% Attack Power (up to 5 stacks = +20%) and extend Snipe range +1 tile, plus +10 Attack Power & +6% Crit Dmg per rank.'
  },

  // Eclipse Pathfinder (Warden -> pathfinder)
  {
    id: 'pth_blightstorm_mastery',
    classId: 'ranger',
    branchId: 'pth_blightstorm',
    tier: 0,
    kind: 'mastery',
    name: 'Blightstorm Arrows',
    icon: 'volley',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'pathfinder_blightstorm_arrows',
    description: '+14% Blightstorm spread damage & venom burst and -6% cooldown per rank.'
  },
  {
    id: 'pth_banner_mastery',
    classId: 'ranger',
    branchId: 'pth_banner',
    tier: 0,
    kind: 'mastery',
    name: 'Gale Banner',
    icon: 'war_banner',
    maxRank: 3,
    reqBranchPoints: 0,
    spellId: 'pathfinder_gale_banner',
    description: '+1.5s Gale Banner raid haste duration and -6% cooldown per rank.'
  },
  {
    id: 'key_pathfinder_reflex',
    classId: 'ranger',
    branchId: 'pth_keystone',
    tier: 2,
    kind: 'passive',
    name: 'Shadow-Step Reflex',
    icon: 'wind_haste',
    maxRank: 3,
    reqBranchPoints: 0,
    description:
      'Keystone: Casting Shadow Veil or dashing fires twin shadow bolts that refresh Venom duration, plus +9 Attack Power & +4% Attack Speed per rank.'
  }
];

export const SKILL_NODE_MAP: Record<string, SkillNodeDef> = Object.fromEntries(
  SKILL_TREE_NODES.map((n) => [n.id, n])
);

export function getSkillBranchesForTier(
  classId: ClassId,
  tier: JobTier,
  subClass?: SubClassId | null,
  thirdJob?: ThirdJobId | null
): SkillBranchMeta[] {
  if (tier === 0) {
    return SKILL_BRANCHES.filter((b) => b.jobTier === 0);
  }
  if (tier === 1) {
    return SKILL_BRANCHES.filter((b) => b.jobTier === 1 && b.classId === classId);
  }
  if (tier === 3) {
    const resolvedThird = thirdJob ?? (subClass ? THIRD_JOB_BY_SUBCLASS[subClass]?.id : null);
    return SKILL_BRANCHES.filter(
      (b) =>
        b.jobTier === 3 &&
        b.classId === classId &&
        (!resolvedThird || b.requiredThirdJob === resolvedThird)
    );
  }
  return SKILL_BRANCHES.filter(
    (b) => b.jobTier === 2 && b.classId === classId && (!subClass || b.requiredSubClass === subClass)
  );
}

export function getSkillBranchesForClass(
  classId: ClassId,
  subClass?: SubClassId | null,
  thirdJob?: ThirdJobId | null
): SkillBranchMeta[] {
  return [
    ...getSkillBranchesForTier(classId, 0),
    ...getSkillBranchesForTier(classId, 1),
    ...(subClass ? getSkillBranchesForTier(classId, 2, subClass) : []),
    ...(thirdJob ? getSkillBranchesForTier(classId, 3, subClass, thirdJob) : [])
  ];
}

export function getSkillNodesForClass(
  classId: ClassId,
  subClass?: SubClassId | null,
  thirdJob?: ThirdJobId | null
): SkillNodeDef[] {
  const branchIds = new Set(
    [
      ...getSkillBranchesForTier(classId, 0),
      ...getSkillBranchesForTier(classId, 1),
      ...getSkillBranchesForTier(classId, 2, subClass),
      ...(thirdJob || subClass ? getSkillBranchesForTier(classId, 3, subClass, thirdJob) : [])
    ].map((b) => b.id)
  );
  return SKILL_TREE_NODES.filter((n) => branchIds.has(n.branchId));
}

export function getBranchMaxPoints(branchId: string): number {
  const nodes = SKILL_TREE_NODES.filter((n) => n.branchId === branchId);
  let total = 0;
  const countedGroups = new Set<string>();
  for (const n of nodes) {
    if (n.exclusiveGroup) {
      if (countedGroups.has(n.exclusiveGroup)) continue;
      countedGroups.add(n.exclusiveGroup);
    }
    total += n.maxRank;
  }
  return total;
}

export function getTierMaxPoints(
  classId: ClassId,
  tier: JobTier,
  subClass?: SubClassId | null,
  thirdJob?: ThirdJobId | null
): number {
  const branches = getSkillBranchesForTier(classId, tier, subClass, thirdJob);
  return branches.reduce((sum, b) => sum + getBranchMaxPoints(b.id), 0);
}

export function getTierPointsSpent(
  player: Pick<PlayerState, 'classId' | 'subClass' | 'skillRanks'> & Partial<Pick<PlayerState, 'thirdJob'>>,
  tier: JobTier
): number {
  const branches = getSkillBranchesForTier(player.classId, tier, player.subClass, player.thirdJob);
  return branches.reduce((sum, b) => sum + getBranchPointsSpent(player, b.id), 0);
}

export function getSubClassesForClass(classId: ClassId): SubClassDef[] {
  return Object.values(SUBCLASS_DEFS).filter((sc) => sc.classId === classId);
}

export function getPlayerCoreStats(player: Pick<PlayerState, 'baseStats'>): CoreStatAllocation {
  const b = player.baseStats;
  return {
    str: Math.max(DEFAULT_CORE_STATS.str, Math.floor(b?.str ?? DEFAULT_CORE_STATS.str)),
    dex: Math.max(DEFAULT_CORE_STATS.dex, Math.floor(b?.dex ?? DEFAULT_CORE_STATS.dex)),
    int: Math.max(DEFAULT_CORE_STATS.int, Math.floor(b?.int ?? DEFAULT_CORE_STATS.int)),
    vit: Math.max(DEFAULT_CORE_STATS.vit, Math.floor(b?.vit ?? DEFAULT_CORE_STATS.vit))
  };
}

export function getTotalSpentAp(player: Pick<PlayerState, 'baseStats'>): number {
  const core = getPlayerCoreStats(player);
  return (
    Math.max(0, core.str - DEFAULT_CORE_STATS.str) +
    Math.max(0, core.dex - DEFAULT_CORE_STATS.dex) +
    Math.max(0, core.int - DEFAULT_CORE_STATS.int) +
    Math.max(0, core.vit - DEFAULT_CORE_STATS.vit)
  );
}

export function getTotalEarnedAp(level: number): number {
  return Math.max(0, Math.floor(level) - 1) * AP_PER_LEVEL;
}

export function getTotalEarnedSp(level: number, jobTier: JobTier = 0): number {
  const base = STARTING_SP + Math.max(0, Math.floor(level) - 1) * SP_PER_LEVEL;
  const bonus1 = jobTier >= 1 ? FIRST_JOB_BONUS_SP : 0;
  const bonus2 = jobTier >= 2 ? SECOND_JOB_BONUS_SP : 0;
  const bonus3 = jobTier >= 3 ? THIRD_JOB_BONUS_SP : 0;
  return base + bonus1 + bonus2 + bonus3;
}

export function getTotalSpentSp(player: Pick<PlayerState, 'skillRanks'>): number {
  const ranks = player.skillRanks;
  if (!ranks) return 0;
  let total = 0;
  for (const val of Object.values(ranks)) {
    if (typeof val === 'number' && val > 0) total += Math.floor(val);
  }
  return total;
}

export function getSkillRank(player: Pick<PlayerState, 'skillRanks'>, nodeId: string): number {
  return Math.max(0, Math.floor(player.skillRanks?.[nodeId] ?? 0));
}

export function hasMutator(player: Pick<PlayerState, 'skillRanks'>, nodeId: string): boolean {
  return getSkillRank(player, nodeId) > 0;
}

export function getActiveSpellMutatorId(
  player: Pick<PlayerState, 'skillRanks'>,
  spellId: string
): string | undefined {
  for (const node of SKILL_TREE_NODES) {
    if (node.kind === 'mutator' && node.spellId === spellId && getSkillRank(player, node.id) > 0) {
      return node.id;
    }
  }
  return undefined;
}

export function getBranchPointsSpent(player: Pick<PlayerState, 'skillRanks'>, branchId: string): number {
  let sum = 0;
  for (const node of SKILL_TREE_NODES) {
    if (node.branchId === branchId) {
      sum += getSkillRank(player, node.id);
    }
  }
  return sum;
}

export interface PriorTierPointGate {
  blocked: boolean;
  requiredTier?: JobTier;
  requiredTierLabel?: string;
  targetTierLabel?: string;
  remaining?: number;
  message?: string;
}

/**
 * Forces heroes to spend all available Ability Points from earlier job tiers
 * before investing points into a newer job tier's Ability Tree.
 * - 1st Job requires maxing Beginner abilities (20/20 pts)
 * - 2nd Job requires maxing Beginner (20/20 pts) and 1st Job abilities (42/42 pts)
 * - 3rd Job requires maxing Beginner (20/20), 1st Job (42/42), and 2nd Job (21/21)
 */
export function getPriorTierPointGate(
  player: Pick<PlayerState, 'classId' | 'skillRanks'> & Partial<Pick<PlayerState, 'subClass' | 'thirdJob'>>,
  targetTier: JobTier
): PriorTierPointGate {
  if (targetTier <= 0) return { blocked: false };

  const targetLabel = targetTier === 1 ? '1st Job' : targetTier === 2 ? '2nd Job' : '3rd Job';
  const max0 = getTierMaxPoints(player.classId, 0);
  const spent0 = getTierPointsSpent(
    { classId: player.classId, subClass: player.subClass, skillRanks: player.skillRanks },
    0
  );
  if (spent0 < max0) {
    const remaining = max0 - spent0;
    return {
      blocked: true,
      requiredTier: 0,
      requiredTierLabel: 'Beginner',
      targetTierLabel: targetLabel,
      remaining,
      message: `Spend ${remaining} more ability point${remaining === 1 ? '' : 's'} on Beginner abilities before you can apply points to ${targetLabel} abilities.`
    };
  }

  if (targetTier >= 2) {
    const max1 = getTierMaxPoints(player.classId, 1);
    const spent1 = getTierPointsSpent(
      { classId: player.classId, subClass: player.subClass, skillRanks: player.skillRanks },
      1
    );
    if (spent1 < max1) {
      const remaining = max1 - spent1;
      return {
        blocked: true,
        requiredTier: 1,
        requiredTierLabel: '1st Job',
        targetTierLabel: targetLabel,
        remaining,
        message: `Spend ${remaining} more ability point${remaining === 1 ? '' : 's'} on 1st Job abilities before you can apply points to ${targetLabel} abilities.`
      };
    }
  }

  if (targetTier >= 3 && player.subClass) {
    const max2 = getTierMaxPoints(player.classId, 2, player.subClass);
    const spent2 = getTierPointsSpent(
      { classId: player.classId, subClass: player.subClass, skillRanks: player.skillRanks },
      2
    );
    if (spent2 < max2) {
      const remaining = max2 - spent2;
      return {
        blocked: true,
        requiredTier: 2,
        requiredTierLabel: '2nd Job',
        targetTierLabel: targetLabel,
        remaining,
        message: `Spend ${remaining} more ability point${remaining === 1 ? '' : 's'} on 2nd Job abilities before you can apply points to ${targetLabel} abilities.`
      };
    }
  }

  return { blocked: false };
}

export const PARAGON_UNLOCK_LEVEL = 40;

export interface ParagonBranchDef {
  id: string;
  name: string;
  subtitle: string;
  accent: string;
  unlockLevel: number;
}

export interface ParagonNodeDef {
  id: string;
  branchId: string;
  slot: 'root' | 'left' | 'right';
  kind: 'passive';
  name: string;
  maxRank: number;
  reqBranchPoints: number;
  description: string;
}

export const PARAGON_BRANCHES: ParagonBranchDef[] = [
  {
    id: 'paragon_warlord',
    name: "Warlord's Edge",
    subtitle: 'Raw Weapon, Spell & Critical Power',
    accent: '#f97316',
    unlockLevel: PARAGON_UNLOCK_LEVEL
  },
  {
    id: 'paragon_bastion',
    name: 'Aegis Bastion',
    subtitle: 'Vitality, Armor, Warding & Regeneration',
    accent: '#38bdf8',
    unlockLevel: PARAGON_UNLOCK_LEVEL
  },
  {
    id: 'paragon_conduit',
    name: 'Arcane Conduit',
    subtitle: 'Mana Pool, Haste, Tempo & Crit Sustain',
    accent: '#c084fc',
    unlockLevel: PARAGON_UNLOCK_LEVEL
  },
  {
    id: 'paragon_strider',
    name: "Strider's Grace",
    subtitle: 'Precision, Mobility, Range & AoE Reach',
    accent: '#4ade80',
    unlockLevel: PARAGON_UNLOCK_LEVEL
  }
];

export const PARAGON_BRANCH_MAP: Record<string, ParagonBranchDef> = Object.fromEntries(
  PARAGON_BRANCHES.map((b) => [b.id, b])
);

export const PARAGON_NODES: ParagonNodeDef[] = [
  // Warlord's Edge (100 pts max)
  {
    id: 'pg_warlord_might',
    branchId: 'paragon_warlord',
    slot: 'root',
    kind: 'passive',
    name: 'Apex Might',
    maxRank: 40,
    reqBranchPoints: 0,
    description: 'Paragon: +2 Attack Power and +2 Magic Power per rank.'
  },
  {
    id: 'pg_warlord_crit',
    branchId: 'paragon_warlord',
    slot: 'left',
    kind: 'passive',
    name: 'Execution',
    maxRank: 30,
    reqBranchPoints: 10,
    description: 'Paragon: +0.5% Crit Chance and +1% Crit Damage per rank.'
  },
  {
    id: 'pg_warlord_ferocity',
    branchId: 'paragon_warlord',
    slot: 'right',
    kind: 'passive',
    name: 'Ferocity',
    maxRank: 30,
    reqBranchPoints: 25,
    description: 'Paragon: +0.4% Attack Power and +0.4% Magic Power per rank.'
  },

  // Aegis Bastion (100 pts max)
  {
    id: 'pg_bastion_vit',
    branchId: 'paragon_bastion',
    slot: 'root',
    kind: 'passive',
    name: 'Titan Heart',
    maxRank: 40,
    reqBranchPoints: 0,
    description: 'Paragon: +22 Max HP and +1.5 Defense per rank.'
  },
  {
    id: 'pg_bastion_ward',
    branchId: 'paragon_bastion',
    slot: 'left',
    kind: 'passive',
    name: 'Sanctum',
    maxRank: 30,
    reqBranchPoints: 10,
    description: 'Paragon: +1% Shield Power, +1% Heal Power, and +1 HP/2s Regen per rank.'
  },
  {
    id: 'pg_bastion_fort',
    branchId: 'paragon_bastion',
    slot: 'right',
    kind: 'passive',
    name: 'Bulwark',
    maxRank: 30,
    reqBranchPoints: 25,
    description: 'Paragon: +18 Max HP and +2 Defense per rank.'
  },

  // Arcane Conduit (100 pts max)
  {
    id: 'pg_conduit_focus',
    branchId: 'paragon_conduit',
    slot: 'root',
    kind: 'passive',
    name: 'Leyfont',
    maxRank: 40,
    reqBranchPoints: 0,
    description: 'Paragon: +12 Max MP, +1.5 Attack Power, and +1.5 Magic Power per rank.'
  },
  {
    id: 'pg_conduit_tempo',
    branchId: 'paragon_conduit',
    slot: 'left',
    kind: 'passive',
    name: 'Alacrity',
    maxRank: 30,
    reqBranchPoints: 10,
    description: 'Paragon: +0.5% Attack Speed and -0.35% Ability Cooldowns per rank.'
  },
  {
    id: 'pg_conduit_leech',
    branchId: 'paragon_conduit',
    slot: 'right',
    kind: 'passive',
    name: 'Siphon',
    maxRank: 30,
    reqBranchPoints: 25,
    description: 'Paragon: +0.25% Crit Life Leech and +10 Max MP per rank.'
  },

  // Strider's Grace (100 pts max)
  {
    id: 'pg_strider_edge',
    branchId: 'paragon_strider',
    slot: 'root',
    kind: 'passive',
    name: 'Deadeye',
    maxRank: 40,
    reqBranchPoints: 0,
    description: 'Paragon: +1.5 Attack Power, +1.5 Magic Power, and +0.4% Crit Damage per rank.'
  },
  {
    id: 'pg_strider_agility',
    branchId: 'paragon_strider',
    slot: 'left',
    kind: 'passive',
    name: 'Zephyr',
    maxRank: 30,
    reqBranchPoints: 10,
    description: 'Paragon: +0.3% Move Speed and +0.6% Attack Speed per rank.'
  },
  {
    id: 'pg_strider_reach',
    branchId: 'paragon_strider',
    slot: 'right',
    kind: 'passive',
    name: 'Horizon',
    maxRank: 30,
    reqBranchPoints: 25,
    description: 'Paragon: +0.025 Tile Attack Range and +0.02 Tile AoE Radius per rank.'
  }
];

export const PARAGON_NODE_MAP: Record<string, ParagonNodeDef> = Object.fromEntries(
  PARAGON_NODES.map((n) => [n.id, n])
);

export function getParagonBranchMaxPoints(branchId: string): number {
  let total = 0;
  for (const n of PARAGON_NODES) {
    if (n.branchId === branchId) total += n.maxRank;
  }
  return total;
}

export function getParagonBranchPointsSpent(player: Pick<PlayerState, 'skillRanks'>, branchId: string): number {
  let total = 0;
  for (const n of PARAGON_NODES) {
    if (n.branchId === branchId) total += getSkillRank(player, n.id);
  }
  return total;
}

export function getParagonMaxPoints(): number {
  return PARAGON_NODES.reduce((sum, n) => sum + n.maxRank, 0);
}

export function getParagonPointsSpent(player: Pick<PlayerState, 'skillRanks'>): number {
  return PARAGON_NODES.reduce((sum, n) => sum + getSkillRank(player, n.id), 0);
}

export function getParagonPointGate(
  player: Pick<PlayerState, 'classId' | 'skillRanks'> & Partial<Pick<PlayerState, 'level' | 'jobTier' | 'subClass'>>
): PriorTierPointGate {
  const tier = getPlayerJobTier({ jobTier: player.jobTier, subClass: player.subClass });
  if (tier < 2 || !player.subClass) {
    return {
      blocked: true,
      requiredTier: 2,
      requiredTierLabel: '2nd Job',
      targetTierLabel: 'Paragon Mastery',
      message: `Unlock 2nd Job Advancement (Lv.${SUBCLASS_UNLOCK_LEVEL}) and reach Lv.${PARAGON_UNLOCK_LEVEL} to unlock Paragon Mastery.`
    };
  }
  if (typeof player.level === 'number' && player.level < PARAGON_UNLOCK_LEVEL) {
    return {
      blocked: true,
      requiredTier: 2,
      requiredTierLabel: '2nd Job',
      targetTierLabel: 'Paragon Mastery',
      message: `Reach Character Level ${PARAGON_UNLOCK_LEVEL} to unlock Paragon Mastery.`
    };
  }
  const prior2 = getPriorTierPointGate(player, 2);
  if (prior2.blocked) {
    return {
      ...prior2,
      targetTierLabel: 'Paragon Mastery',
      message: `Spend ${prior2.remaining} more ability point${prior2.remaining === 1 ? '' : 's'} on ${prior2.requiredTierLabel} abilities before you can apply points to Paragon Mastery.`
    };
  }
  const max2 = getTierMaxPoints(player.classId, 2, player.subClass);
  const spent2 = getTierPointsSpent(
    { classId: player.classId, subClass: player.subClass, skillRanks: player.skillRanks },
    2
  );
  if (spent2 < max2) {
    const remaining = max2 - spent2;
    return {
      blocked: true,
      requiredTier: 2,
      requiredTierLabel: '2nd Job',
      targetTierLabel: 'Paragon Mastery',
      remaining,
      message: `Spend ${remaining} more ability point${remaining === 1 ? '' : 's'} on 2nd Job abilities before you can apply points to Paragon Mastery.`
    };
  }
  return { blocked: false };
}

export function canAllocateSkillNode(
  player: Pick<PlayerState, 'classId' | 'skillRanks' | 'unspentSp'> &
    Partial<Pick<PlayerState, 'level' | 'jobTier' | 'subClass' | 'thirdJob'>>,
  nodeId: string
): { ok: boolean; reason?: string } {
  const paragonNode = PARAGON_NODE_MAP[nodeId];
  if (paragonNode) {
    const gate = getParagonPointGate(player);
    if (gate.blocked) {
      return { ok: false, reason: gate.message ?? `Unlocks at Level ${PARAGON_UNLOCK_LEVEL}.` };
    }
    if ((player.unspentSp ?? 0) <= 0) return { ok: false, reason: 'No Ability Points available.' };
    const currentRank = getSkillRank(player, nodeId);
    if (currentRank >= paragonNode.maxRank) return { ok: false, reason: 'Already at max rank.' };
    const branchSpent = getParagonBranchPointsSpent(player, paragonNode.branchId);
    if (branchSpent < paragonNode.reqBranchPoints) {
      return {
        ok: false,
        reason: `Requires ${paragonNode.reqBranchPoints} Ability Point${paragonNode.reqBranchPoints === 1 ? '' : 's'} invested in this Paragon branch.`
      };
    }
    return { ok: true };
  }

  const node = SKILL_NODE_MAP[nodeId];
  if (!node) return { ok: false, reason: 'Unknown ability node.' };
  if (node.classId !== 'beginner' && node.classId !== player.classId) {
    return { ok: false, reason: 'This upgrade belongs to another class.' };
  }

  const branch = SKILL_BRANCH_MAP[node.branchId];
  if (branch) {
    const playerTier = getPlayerJobTier({
      jobTier: player.jobTier,
      subClass: player.subClass,
      thirdJob: player.thirdJob
    });
    if (branch.jobTier > playerTier) {
      return {
        ok: false,
        reason:
          branch.jobTier === 1
            ? `Requires 1st Job Advancement (Lv.${FIRST_JOB_UNLOCK_LEVEL}).`
            : branch.jobTier === 3
              ? `Requires 3rd Job Awakening (Lv.${THIRD_JOB_UNLOCK_LEVEL}).`
              : `Requires 2nd Job Advancement (Lv.${SUBCLASS_UNLOCK_LEVEL}).`
      };
    }
    if (branch.requiredSubClass && player.subClass !== branch.requiredSubClass) {
      const subName = SUBCLASS_DEFS[branch.requiredSubClass]?.name ?? '2nd Job';
      return { ok: false, reason: `Requires ${subName} 2nd Job.` };
    }
    if (branch.requiredThirdJob && player.thirdJob !== branch.requiredThirdJob) {
      const thirdName = THIRD_JOB_DEFS[branch.requiredThirdJob]?.name ?? '3rd Job';
      return { ok: false, reason: `Requires ${thirdName} 3rd Job Awakening.` };
    }
    const priorGate = getPriorTierPointGate(player, branch.jobTier);
    if (priorGate.blocked) {
      return { ok: false, reason: priorGate.message };
    }
    if (typeof player.level === 'number' && player.level < branch.unlockLevel) {
      return { ok: false, reason: `Unlocks at Level ${branch.unlockLevel}.` };
    }
  }

  if ((player.unspentSp ?? 0) <= 0) return { ok: false, reason: 'No Ability Points available.' };

  const currentRank = getSkillRank(player, nodeId);
  if (currentRank >= node.maxRank) return { ok: false, reason: 'Already at max rank.' };

  const branchSpent = getBranchPointsSpent(player, node.branchId);
  if (branchSpent < node.reqBranchPoints) {
    return {
      ok: false,
      reason: `Requires ${node.reqBranchPoints} Ability Point${node.reqBranchPoints === 1 ? '' : 's'} invested in this branch.`
    };
  }

  if (node.exclusiveGroup) {
    const rival = SKILL_TREE_NODES.find(
      (other) => other.id !== node.id && other.exclusiveGroup === node.exclusiveGroup && getSkillRank(player, other.id) > 0
    );
    if (rival) {
      return { ok: false, reason: `Exclusive with ${rival.name} (use Ability Reset Scroll to swap).` };
    }
  }

  return { ok: true };
}

export function checkItemStatRequirements(
  player: Pick<PlayerState, 'baseStats'>,
  item: Pick<ItemInstance, 'reqStats'> | Pick<ItemTemplate, 'reqStats'>
): { ok: boolean; missing: Array<{ stat: CoreStatKey; have: number; need: number }> } {
  const req = item.reqStats;
  if (!req) return { ok: true, missing: [] };
  const core = getPlayerCoreStats(player);
  const missing: Array<{ stat: CoreStatKey; have: number; need: number }> = [];
  for (const key of CORE_STAT_KEYS) {
    const need = req[key];
    if (typeof need === 'number' && need > 0 && core[key] < need) {
      missing.push({ stat: key, have: core[key], need });
    }
  }
  return { ok: missing.length === 0, missing };
}

export interface TalentModifiers {
  attackFlat: number;
  magicFlat: number;
  defenseFlat: number;
  maxHpFlat: number;
  maxMpFlat: number;
  critFlat: number;
  speedFlat: number;
  attackPct: number;
  magicPct: number;
  critDamageBonus: number;
  moveSpeedBonus: number;
  cooldownReduction: number;
  shieldPowerPct: number;
  healPowerPct: number;
  attackRangeBonus: number;
  aoeRadiusBonus: number;
  lifeLeechOnCrit: number;
  passiveHpRegen: number;
}

export function computeTalentModifiers(
  player: Pick<PlayerState, 'classId' | 'skillRanks' | 'subClass'> & Partial<Pick<PlayerState, 'thirdJob'>>
): TalentModifiers {
  const mods: TalentModifiers = {
    attackFlat: 0,
    magicFlat: 0,
    defenseFlat: 0,
    maxHpFlat: 0,
    maxMpFlat: 0,
    critFlat: 0,
    speedFlat: 0,
    attackPct: 0,
    magicPct: 0,
    critDamageBonus: 0,
    moveSpeedBonus: 0,
    cooldownReduction: 0,
    shieldPowerPct: 0,
    healPowerPct: 0,
    attackRangeBonus: 0,
    aoeRadiusBonus: 0,
    lifeLeechOnCrit: 0,
    passiveHpRegen: 0
  };

  // Starter / Beginner passives
  const bgPebble = getSkillRank(player, 'bg_pass_pebble');
  if (bgPebble > 0) {
    mods.attackFlat += bgPebble * 4;
    mods.magicFlat += bgPebble * 4;
    mods.critFlat += bgPebble * 3;
  }
  const bgStep = getSkillRank(player, 'bg_pass_step');
  if (bgStep > 0) {
    mods.moveSpeedBonus += bgStep * 0.04;
    mods.speedFlat += bgStep * 4;
  }
  const bgPatch = getSkillRank(player, 'bg_pass_patch');
  if (bgPatch > 0) {
    mods.maxHpFlat += bgPatch * 25;
    mods.passiveHpRegen += bgPatch * 2;
  }
  const bgBash = getSkillRank(player, 'bg_pass_bash');
  if (bgBash > 0) {
    mods.defenseFlat += bgBash * 4;
    mods.maxHpFlat += bgBash * 18;
  }

  // Knight 1st Job passives
  const titan = getSkillRank(player, 'kn_pass_titan');
  if (titan > 0) {
    mods.attackFlat += titan * 7;
    mods.maxHpFlat += titan * 32;
  }
  const ironwall = getSkillRank(player, 'kn_pass_ironwall');
  if (ironwall > 0) {
    mods.defenseFlat += ironwall * 7;
    mods.maxHpFlat += ironwall * 40;
  }
  const stalwart = getSkillRank(player, 'kn_pass_stalwart');
  if (stalwart > 0) {
    mods.defenseFlat += stalwart * 6;
    mods.maxHpFlat += stalwart * 35;
  }
  const devotion = getSkillRank(player, 'kn_pass_devotion');
  if (devotion > 0) {
    mods.healPowerPct += devotion * 0.1;
    mods.passiveHpRegen += devotion * 4;
  }
  const crusader = getSkillRank(player, 'kn_pass_crusader');
  if (crusader > 0) {
    mods.critFlat += crusader * 5;
    mods.speedFlat += crusader * 6;
  }
  const guardian = getSkillRank(player, 'kn_pass_guardian');
  if (guardian > 0) {
    mods.shieldPowerPct += guardian * 0.1;
    mods.defenseFlat += guardian * 5;
  }
  const commander = getSkillRank(player, 'kn_pass_commander');
  if (commander > 0) {
    mods.attackFlat += commander * 6;
    mods.critFlat += commander * 4;
  }

  // Wizard 1st Job passives
  const spellweave = getSkillRank(player, 'wz_pass_spellweave');
  if (spellweave > 0) {
    mods.magicFlat += spellweave * 8;
    mods.critFlat += spellweave * 4;
  }
  const manafont = getSkillRank(player, 'wz_pass_manafont');
  if (manafont > 0) {
    mods.maxMpFlat += manafont * 45;
    mods.cooldownReduction += manafont * 0.05;
  }
  const astral = getSkillRank(player, 'wz_pass_astral');
  if (astral > 0) {
    mods.critDamageBonus += astral * 0.14;
    mods.moveSpeedBonus += astral * 0.05;
  }
  const aether = getSkillRank(player, 'wz_pass_aether');
  if (aether > 0) {
    mods.shieldPowerPct += aether * 0.1;
    mods.maxMpFlat += aether * 35;
  }
  const insight = getSkillRank(player, 'wz_pass_insight');
  if (insight > 0) {
    mods.magicFlat += insight * 6;
    mods.cooldownReduction += insight * 0.04;
  }
  const celestial = getSkillRank(player, 'wz_pass_celestial');
  if (celestial > 0) {
    mods.magicFlat += celestial * 7;
    mods.critDamageBonus += celestial * 0.12;
  }
  const conduit = getSkillRank(player, 'wz_pass_conduit');
  if (conduit > 0) {
    mods.maxMpFlat += conduit * 40;
    mods.critFlat += conduit * 4;
  }

  // Bowman 1st Job passives
  const deadeye = getSkillRank(player, 'rg_pass_deadeye');
  if (deadeye > 0) {
    mods.attackFlat += deadeye * 7;
    mods.critFlat += deadeye * 5;
  }
  const quiver = getSkillRank(player, 'rg_pass_quiver');
  if (quiver > 0) {
    mods.speedFlat += quiver * 8;
    mods.moveSpeedBonus += quiver * 0.05;
  }
  const predator = getSkillRank(player, 'rg_pass_predator');
  if (predator > 0) {
    mods.lifeLeechOnCrit += predator * 0.05;
    mods.maxHpFlat += predator * 30;
  }
  const verdant = getSkillRank(player, 'rg_pass_verdant');
  if (verdant > 0) {
    mods.maxHpFlat += verdant * 32;
    mods.healPowerPct += verdant * 0.1;
  }
  const barbed = getSkillRank(player, 'rg_pass_barbed');
  if (barbed > 0) {
    mods.attackFlat += barbed * 6;
    mods.aoeRadiusBonus += barbed * 0.25;
  }
  const windborn = getSkillRank(player, 'rg_pass_windborn');
  if (windborn > 0) {
    mods.moveSpeedBonus += windborn * 0.04;
    mods.cooldownReduction += windborn * 0.05;
  }
  const hawkeye = getSkillRank(player, 'rg_pass_hawkeye');
  if (hawkeye > 0) {
    mods.attackFlat += hawkeye * 6;
    mods.critDamageBonus += hawkeye * 0.14;
  }

  // 2nd Job passives
  const pldLight = getSkillRank(player, 'pld_pass_light');
  if (pldLight > 0) {
    mods.attackFlat += pldLight * 10;
    mods.healPowerPct += pldLight * 0.12;
  }
  const pldBulwark = getSkillRank(player, 'pld_pass_bulwark');
  if (pldBulwark > 0) {
    mods.defenseFlat += pldBulwark * 10;
    mods.maxHpFlat += pldBulwark * 60;
  }
  const bskRage = getSkillRank(player, 'bsk_pass_rage');
  if (bskRage > 0) {
    mods.attackFlat += bskRage * 10;
    mods.critDamageBonus += bskRage * 0.14;
  }
  const bskCarnage = getSkillRank(player, 'bsk_pass_carnage');
  if (bskCarnage > 0) {
    mods.critFlat += bskCarnage * 6;
    mods.speedFlat += bskCarnage * 8;
  }
  const pyroCinder = getSkillRank(player, 'pyro_pass_cinder');
  if (pyroCinder > 0) {
    mods.magicFlat += pyroCinder * 8;
    mods.critDamageBonus += pyroCinder * 0.08;
  }
  const pyroIgnite = getSkillRank(player, 'pyro_pass_ignite');
  if (pyroIgnite > 0) {
    mods.critFlat += pyroIgnite * 6;
    mods.cooldownReduction += pyroIgnite * 0.05;
  }
  const cryoWinter = getSkillRank(player, 'cryo_pass_winter');
  if (cryoWinter > 0) {
    mods.magicFlat += cryoWinter * 10;
    mods.aoeRadiusBonus += cryoWinter * 0.25;
  }
  const cryoGlacier = getSkillRank(player, 'cryo_pass_glacier');
  if (cryoGlacier > 0) {
    mods.shieldPowerPct += cryoGlacier * 0.12;
    mods.maxMpFlat += cryoGlacier * 55;
  }
  const snpPrec = getSkillRank(player, 'snp_pass_precision');
  if (snpPrec > 0) {
    mods.attackFlat += snpPrec * 10;
    mods.critDamageBonus += snpPrec * 0.15;
  }
  const snpReach = getSkillRank(player, 'snp_pass_reach');
  if (snpReach > 0) {
    mods.attackRangeBonus += snpReach * 0.4;
    mods.critFlat += snpReach * 5;
  }
  const wrdVenom = getSkillRank(player, 'wrd_pass_venom');
  if (wrdVenom > 0) {
    mods.speedFlat += wrdVenom * 8;
    mods.attackFlat += wrdVenom * 8;
  }
  const wrdStalker = getSkillRank(player, 'wrd_pass_stalker');
  if (wrdStalker > 0) {
    mods.moveSpeedBonus += wrdStalker * 0.05;
    mods.lifeLeechOnCrit += wrdStalker * 0.05;
  }
  const pldVanguard = getSkillRank(player, 'pld_pass_vanguard');
  if (pldVanguard > 0) {
    mods.attackFlat += pldVanguard * 6;
    mods.defenseFlat += pldVanguard * 10;
    mods.shieldPowerPct += pldVanguard * 0.1;
    mods.maxHpFlat += pldVanguard * 50;
  }
  const bskButcher = getSkillRank(player, 'bsk_pass_butcher');
  if (bskButcher > 0) {
    mods.attackFlat += bskButcher * 12;
    mods.lifeLeechOnCrit += bskButcher * 0.05;
  }
  const pyroInferno = getSkillRank(player, 'pyro_pass_inferno');
  if (pyroInferno > 0) {
    mods.magicFlat += pyroInferno * 10;
    mods.critDamageBonus += pyroInferno * 0.08;
  }
  const cryoPermafrost = getSkillRank(player, 'cryo_pass_permafrost');
  if (cryoPermafrost > 0) {
    mods.magicFlat += cryoPermafrost * 11;
    mods.cooldownReduction += cryoPermafrost * 0.05;
  }
  const snpBulls = getSkillRank(player, 'snp_pass_bulls');
  if (snpBulls > 0) {
    mods.attackFlat += snpBulls * 11;
    mods.critFlat += snpBulls * 6;
  }
  const wrdEclipse = getSkillRank(player, 'wrd_pass_eclipse');
  if (wrdEclipse > 0) {
    mods.attackFlat += wrdEclipse * 10;
    mods.cooldownReduction += wrdEclipse * 0.05;
  }

  // 3rd Job Keystone Passive stat scaling
  const keyTemplar = getSkillRank(player, 'key_templar_bulwark');
  if (keyTemplar > 0) {
    mods.defenseFlat += keyTemplar * 10;
    mods.maxHpFlat += keyTemplar * 45;
  }
  const keyWarlord = getSkillRank(player, 'key_warlord_momentum');
  if (keyWarlord > 0) {
    mods.attackFlat += keyWarlord * 10;
    mods.critFlat += keyWarlord * 3;
  }
  const keyFire = getSkillRank(player, 'key_fire_cascade');
  if (keyFire > 0) {
    mods.magicFlat += keyFire * 10;
    mods.critDamageBonus += keyFire * 0.06;
  }
  const keyIce = getSkillRank(player, 'key_ice_resonance');
  if (keyIce > 0) {
    mods.magicFlat += keyIce * 10;
    mods.maxMpFlat += keyIce * 35;
  }
  const keyMarksman = getSkillRank(player, 'key_marksman_cadence');
  if (keyMarksman > 0) {
    mods.attackFlat += keyMarksman * 10;
    mods.critDamageBonus += keyMarksman * 0.06;
  }
  const keyPathfinder = getSkillRank(player, 'key_pathfinder_reflex');
  if (keyPathfinder > 0) {
    mods.attackFlat += keyPathfinder * 9;
    mods.speedFlat += keyPathfinder * 4;
  }

  // Paragon Mastery (Lv.40–200 endgame ability point sink)
  const pgMight = getSkillRank(player, 'pg_warlord_might');
  if (pgMight > 0) {
    mods.attackFlat += pgMight * 2;
    mods.magicFlat += pgMight * 2;
  }
  const pgCrit = getSkillRank(player, 'pg_warlord_crit');
  if (pgCrit > 0) {
    mods.critFlat += pgCrit * 0.5;
    mods.critDamageBonus += pgCrit * 0.01;
  }
  const pgFerocity = getSkillRank(player, 'pg_warlord_ferocity');
  if (pgFerocity > 0) {
    mods.attackPct += pgFerocity * 0.004;
    mods.magicPct += pgFerocity * 0.004;
  }
  const pgVit = getSkillRank(player, 'pg_bastion_vit');
  if (pgVit > 0) {
    mods.maxHpFlat += pgVit * 22;
    mods.defenseFlat += pgVit * 1.5;
  }
  const pgWard = getSkillRank(player, 'pg_bastion_ward');
  if (pgWard > 0) {
    mods.shieldPowerPct += pgWard * 0.01;
    mods.healPowerPct += pgWard * 0.01;
    mods.passiveHpRegen += pgWard * 1;
  }
  const pgFort = getSkillRank(player, 'pg_bastion_fort');
  if (pgFort > 0) {
    mods.maxHpFlat += pgFort * 18;
    mods.defenseFlat += pgFort * 2;
  }
  const pgFocus = getSkillRank(player, 'pg_conduit_focus');
  if (pgFocus > 0) {
    mods.maxMpFlat += pgFocus * 12;
    mods.attackFlat += pgFocus * 1.5;
    mods.magicFlat += pgFocus * 1.5;
  }
  const pgTempo = getSkillRank(player, 'pg_conduit_tempo');
  if (pgTempo > 0) {
    mods.speedFlat += pgTempo * 0.5;
    mods.cooldownReduction += pgTempo * 0.0035;
  }
  const pgLeech = getSkillRank(player, 'pg_conduit_leech');
  if (pgLeech > 0) {
    mods.lifeLeechOnCrit += pgLeech * 0.0025;
    mods.maxMpFlat += pgLeech * 10;
  }
  const pgEdge = getSkillRank(player, 'pg_strider_edge');
  if (pgEdge > 0) {
    mods.attackFlat += pgEdge * 1.5;
    mods.magicFlat += pgEdge * 1.5;
    mods.critDamageBonus += pgEdge * 0.004;
  }
  const pgAgility = getSkillRank(player, 'pg_strider_agility');
  if (pgAgility > 0) {
    mods.moveSpeedBonus += pgAgility * 0.003;
    mods.speedFlat += pgAgility * 0.6;
  }
  const pgReach = getSkillRank(player, 'pg_strider_reach');
  if (pgReach > 0) {
    mods.attackRangeBonus += pgReach * 0.025;
    mods.aoeRadiusBonus += pgReach * 0.02;
  }

  // 2nd Job Advancement bonuses
  const sub = player.subClass ? SUBCLASS_DEFS[player.subClass] : undefined;
  if (sub && sub.classId === player.classId) {
    const b = sub.bonuses;
    mods.attackPct += b.attackPct ?? 0;
    mods.magicPct += b.magicPct ?? 0;
    mods.defenseFlat += b.defenseFlat ?? 0;
    mods.maxHpFlat += b.maxHpFlat ?? 0;
    mods.maxMpFlat += b.maxMpFlat ?? 0;
    mods.critFlat += b.critFlat ?? 0;
    mods.critDamageBonus += b.critDamageBonus ?? 0;
    mods.speedFlat += b.speedFlat ?? 0;
    mods.moveSpeedBonus += b.moveSpeedBonus ?? 0;
    mods.cooldownReduction += b.cooldownReduction ?? 0;
    mods.shieldPowerPct += b.shieldPowerPct ?? 0;
    mods.healPowerPct += b.healPowerPct ?? 0;
    mods.attackRangeBonus += b.attackRangeBonus ?? 0;
    mods.aoeRadiusBonus += b.aoeRadiusBonus ?? 0;
    mods.lifeLeechOnCrit += b.lifeLeechOnCrit ?? 0;
    mods.passiveHpRegen += b.passiveHpRegen ?? 0;
  }

  // 3rd Job Awakening bonuses (Lv.70+)
  const third = player.thirdJob ? THIRD_JOB_DEFS[player.thirdJob] : undefined;
  if (third && third.classId === player.classId && third.requiredSubClass === player.subClass) {
    const b = third.bonuses;
    mods.attackPct += b.attackPct ?? 0;
    mods.magicPct += b.magicPct ?? 0;
    mods.defenseFlat += b.defenseFlat ?? 0;
    mods.maxHpFlat += b.maxHpFlat ?? 0;
    mods.maxMpFlat += b.maxMpFlat ?? 0;
    mods.critFlat += b.critFlat ?? 0;
    mods.critDamageBonus += b.critDamageBonus ?? 0;
    mods.speedFlat += b.speedFlat ?? 0;
    mods.moveSpeedBonus += b.moveSpeedBonus ?? 0;
    mods.cooldownReduction += b.cooldownReduction ?? 0;
    mods.shieldPowerPct += b.shieldPowerPct ?? 0;
    mods.healPowerPct += b.healPowerPct ?? 0;
    mods.attackRangeBonus += b.attackRangeBonus ?? 0;
    mods.aoeRadiusBonus += b.aoeRadiusBonus ?? 0;
    mods.lifeLeechOnCrit += b.lifeLeechOnCrit ?? 0;
    mods.passiveHpRegen += b.passiveHpRegen ?? 0;
  }

  mods.cooldownReduction = Math.min(0.45, Math.max(0, mods.cooldownReduction));
  return mods;
}

