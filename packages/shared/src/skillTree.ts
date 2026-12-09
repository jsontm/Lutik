import { CLASS_DEFS } from './classes.js';
import type { ClassId, CoreStatAllocation, CoreStatKey, ItemInstance, ItemTemplate, JobTier, PlayerState, SubClassId } from './types.js';

export const AP_PER_LEVEL = 5;
export const SP_PER_LEVEL = 1;
export const STARTING_SP = 1;
export const FIRST_JOB_UNLOCK_LEVEL = 10;
export const SUBCLASS_UNLOCK_LEVEL = 30;

export function getPlayerJobTier(player: Pick<PlayerState, 'jobTier' | 'subClass'>): JobTier {
  if (player.subClass) return 2;
  if (player.jobTier === 1 || player.jobTier === 2) return player.jobTier;
  return 0;
}

export function getPlayerJobDisplayName(player: Pick<PlayerState, 'classId' | 'jobTier' | 'subClass'>): string {
  const tier = getPlayerJobTier(player);
  if (tier >= 2 && player.subClass && SUBCLASS_DEFS[player.subClass]) {
    return SUBCLASS_DEFS[player.subClass].name;
  }
  if (tier >= 1) {
    return CLASS_DEFS[player.classId]?.name ?? 'Knight';
  }
  return 'Beginner';
}

export function getPlayerJobBadge(player: Pick<PlayerState, 'classId' | 'jobTier' | 'subClass'>): string {
  const tier = getPlayerJobTier(player);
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
    summary: '+2.2 ATK, +0.6 DEF, +3 HP per pt'
  },
  dex: {
    key: 'dex',
    label: 'DEX',
    fullName: 'Dexterity',
    color: '#6ee787',
    summary: '+1.6 ATK (+2.2 Bowman), +0.7% Crit, +0.9% Spd per pt'
  },
  int: {
    key: 'int',
    label: 'INT',
    fullName: 'Intelligence',
    color: '#63b8ff',
    summary: '+2.4 MAG, +8 MP, +0.4% Crit per pt'
  },
  vit: {
    key: 'vit',
    label: 'VIT',
    fullName: 'Vitality',
    color: '#f2c15a',
    summary: '+14 HP, +1.2 DEF, +0.5 HP/2s Regen per pt'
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
    description: 'Sacred guardian who anchors party quests with unbreakable wards and soothing Holy Aura.',
    perks: [
      '+25% Shield & +20% Heal Power',
      '+12 DEF, +65 Max HP & Holy Aura (+6 HP/2s)',
      'Exclusive Abilities: Holy Smite & Divine Sanctuary Circle'
    ],
    bonuses: {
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
      '+22% Attack Power & +12% Crit (+25% Crit Dmg)',
      '+10% Attack Speed & +8% Move Speed',
      'Exclusive Abilities: Bloodlust Frenzy & Crimson Whirlwind'
    ],
    bonuses: {
      attackPct: 0.22,
      critFlat: 12,
      critDamageBonus: 0.25,
      speedFlat: 10,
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
    description: 'MapleStory-inspired Fire Archmage who superheats abilities into scorching Inferno Meteors and solar auras.',
    perks: [
      '+22% Magic Power & +12% Crit (+25% Crit Dmg)',
      '-10% All Ability Cooldowns',
      'Exclusive Abilities: Inferno Meteor & Blazing Mantle'
    ],
    bonuses: {
      magicPct: 0.22,
      critFlat: 12,
      critDamageBonus: 0.25,
      cooldownReduction: 0.1
    }
  },
  cryomancer: {
    id: 'cryomancer',
    classId: 'wizard',
    name: 'Ice Mage (Cryomancer)',
    title: 'Frost Sovereign',
    color: '#7cd8ff',
    badge: 'ICE',
    description: 'MapleStory-inspired Ice Archmage mastering sprawling Glacial Blizzards and crystalline Permafrost Armor.',
    perks: [
      '+16% Magic Power, +100 Max MP & +25% Shield Power',
      '+12 DEF, -15% Cooldowns & +0.4 AoE Radius',
      'Exclusive Abilities: Glacial Blizzard & Permafrost Armor'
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
    description: 'Long-range sharpshooter pinning monsters from afar with lethal pinpoint crits & party Sharp Eyes.',
    perks: [
      '+1.6 Tile Attack Range & +18% Attack Power',
      '+14% Crit Chance & +30% Crit Dmg',
      'Exclusive Abilities: Deadeye Snipe & Sharp Eyes (Party)'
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
      'Exclusive Abilities: Venom Barrage & Shadow Veil'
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

export interface SkillBranchMeta {
  id: string;
  classId: ClassId;
  name: string;
  subtitle: string;
  accent: string;
  spellId: string;
}

export const SKILL_BRANCHES: SkillBranchMeta[] = [
  // Knight
  { id: 'kn_vanguard', classId: 'knight', name: 'Vanguard', subtitle: 'Aegis Wave', accent: '#f2c15a', spellId: 'knight_aegis_strike' },
  { id: 'kn_bastion', classId: 'knight', name: 'Bastion', subtitle: 'Shield Block', accent: '#6bb8ff', spellId: 'knight_shield_block' },
  { id: 'kn_zeal', classId: 'knight', name: 'Zeal', subtitle: 'Radiant Cleave', accent: '#ff8a5b', spellId: 'knight_radiant_cleave' },
  // Wizard
  { id: 'wz_arcana', classId: 'wizard', name: 'Arcana', subtitle: 'Arcane Bolt', accent: '#63b8ff', spellId: 'wizard_arcane_bolt' },
  { id: 'wz_rime', classId: 'wizard', name: 'Rime', subtitle: 'Frost Orb', accent: '#8ce3ff', spellId: 'wizard_frost_nova' },
  { id: 'wz_phase', classId: 'wizard', name: 'Phase', subtitle: 'Arcane Blink', accent: '#c084fc', spellId: 'wizard_blink' },
  // Ranger
  { id: 'rg_marksman', classId: 'ranger', name: 'Marksman', subtitle: 'Piercing Shot', accent: '#7ae08f', spellId: 'ranger_piercing_shot' },
  { id: 'rg_tempest', classId: 'ranger', name: 'Tempest', subtitle: 'Arrow Volley', accent: '#a3e670', spellId: 'ranger_volley' },
  { id: 'rg_wildcraft', classId: 'ranger', name: 'Wildcraft', subtitle: 'Dodge Roll', accent: '#4de3c1', spellId: 'ranger_dodge_roll' }
];

export type SkillNodeKind = 'mastery' | 'mutator' | 'passive';

export interface SkillNodeDef {
  id: string;
  classId: ClassId;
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
  // ==================== KNIGHT ====================
  // Branch 1: Vanguard (Aegis Wave)
  {
    id: 'kn_aegis_mastery',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 0,
    kind: 'mastery',
    name: 'Aegis Wave Mastery',
    icon: 'sword',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'knight_aegis_strike',
    description: '+10% Aegis Wave damage & ward, -4% cooldown per rank.'
  },
  {
    id: 'kn_mut_wave_pierce',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 1,
    kind: 'mutator',
    name: 'Sovereign Cleaver',
    icon: 'sword',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_aegis_mut',
    spellId: 'knight_aegis_strike',
    description: 'Rune: Aegis Wave pierces every foe in its path & travels +1.6 tiles further.'
  },
  {
    id: 'kn_mut_wave_nova',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 1,
    kind: 'mutator',
    name: 'Solar Slam',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_aegis_mut',
    spellId: 'knight_aegis_strike',
    description: 'Rune: Aegis Wave detonates on contact in a 2.0-tile golden shockwave.'
  },
  {
    id: 'kn_pass_titan',
    classId: 'knight',
    branchId: 'kn_vanguard',
    tier: 2,
    kind: 'passive',
    name: "Titan's Might",
    icon: 'armor',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +5 Attack Power and +25 Max HP per rank.'
  },

  // Branch 2: Bastion (Shield Block)
  {
    id: 'kn_block_mastery',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 0,
    kind: 'mastery',
    name: 'Bastion Guard Mastery',
    icon: 'shield',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'knight_shield_block',
    description: '+180ms Block duration, +12 Ward, and -5% cooldown per rank.'
  },
  {
    id: 'kn_mut_block_riposte',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 1,
    kind: 'mutator',
    name: 'Thorn Riposte',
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
    name: 'Sanctuary Ward',
    icon: 'cross',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_block_mut',
    spellId: 'knight_shield_block',
    description: 'Rune: Raising Shield Block heals +32 HP and grants +40 extra Barrier.'
  },
  {
    id: 'kn_pass_ironwall',
    classId: 'knight',
    branchId: 'kn_bastion',
    tier: 2,
    kind: 'passive',
    name: 'Ironwall Discipline',
    icon: 'shield',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +5 Defense and +30 Max HP per rank.'
  },

  // Branch 3: Zeal (Radiant Cleave)
  {
    id: 'kn_cleave_mastery',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 0,
    kind: 'mastery',
    name: 'Radiant Cleave Mastery',
    icon: 'cleave',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'knight_radiant_cleave',
    description: '+12% Radiant Cleave damage and -4% cooldown per rank.'
  },
  {
    id: 'kn_mut_cleave_whirl',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 1,
    kind: 'mutator',
    name: '360° Tempest',
    icon: 'cleave',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_cleave_mut',
    spellId: 'knight_radiant_cleave',
    description: 'Rune: Radiant Cleave whirls centered on you with +0.7 tile radius.'
  },
  {
    id: 'kn_mut_cleave_leech',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 1,
    kind: 'mutator',
    name: 'Bloodletter',
    icon: 'hp_pot',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'kn_cleave_mut',
    spellId: 'knight_radiant_cleave',
    description: 'Rune: Radiant Cleave gains +20% Crit Chance and heals 18% of damage dealt.'
  },
  {
    id: 'kn_pass_crusader',
    classId: 'knight',
    branchId: 'kn_zeal',
    tier: 2,
    kind: 'passive',
    name: "Crusader's Zeal",
    icon: 'ring',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +4% Crit Chance and +5% Attack Speed per rank.'
  },

  // ==================== WIZARD ====================
  // Branch 1: Arcana (Arcane Bolt)
  {
    id: 'wz_bolt_mastery',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 0,
    kind: 'mastery',
    name: 'Arcane Bolt Mastery',
    icon: 'bolt',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'wizard_arcane_bolt',
    description: '+10% Arcane Bolt damage and -4% cooldown per rank.'
  },
  {
    id: 'wz_mut_bolt_twin',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 1,
    kind: 'mutator',
    name: 'Arcane Twinbolt',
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
    name: 'Inferno Lance',
    icon: 'meteor',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_bolt_mut',
    spellId: 'wizard_arcane_bolt',
    description: 'Rune: Arcane Bolt erupts on impact in a 1.9-tile scorching blast.'
  },
  {
    id: 'wz_pass_spellweave',
    classId: 'wizard',
    branchId: 'wz_arcana',
    tier: 2,
    kind: 'passive',
    name: 'Spellweaver',
    icon: 'staff',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +6 Magic Power and +3% Crit Chance per rank.'
  },

  // Branch 2: Rime (Frost Orb)
  {
    id: 'wz_frost_mastery',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 0,
    kind: 'mastery',
    name: 'Frost Orb Mastery',
    icon: 'frost',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'wizard_frost_nova',
    description: '+11% Frost Orb damage, +0.18 AoE radius, and -4% cooldown per rank.'
  },
  {
    id: 'wz_mut_frost_pierce',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 1,
    kind: 'mutator',
    name: 'Glacial Barrage',
    icon: 'frost',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_frost_mut',
    spellId: 'wizard_frost_nova',
    description: 'Rune: Frost Orb pierces through targets and detonates an ice nova on each foe hit.'
  },
  {
    id: 'wz_mut_frost_aegis',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 1,
    kind: 'mutator',
    name: 'Rime Aegis',
    icon: 'orb',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'wz_frost_mut',
    spellId: 'wizard_frost_nova',
    description: 'Rune: Casting Frost Orb grants +45 Frost Barrier and refunds 12 MP.'
  },
  {
    id: 'wz_pass_manafont',
    classId: 'wizard',
    branchId: 'wz_rime',
    tier: 2,
    kind: 'passive',
    name: 'Astral Manafont',
    icon: 'mp_pot',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +35 Max MP and -4% All Cooldowns per rank.'
  },

  // Branch 3: Phase (Arcane Blink)
  {
    id: 'wz_blink_mastery',
    classId: 'wizard',
    branchId: 'wz_phase',
    tier: 0,
    kind: 'mastery',
    name: 'Arcane Blink Mastery',
    icon: 'orb',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'wizard_blink',
    description: '+0.30 tile Blink range and -6% cooldown per rank.'
  },
  {
    id: 'wz_mut_blink_decoy',
    classId: 'wizard',
    branchId: 'wz_phase',
    tier: 1,
    kind: 'mutator',
    name: 'Frost Decoy',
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
    name: 'Phase Surge',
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
    name: 'Astral Focus',
    icon: 'boots',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +12% Crit Damage and +4% Move Speed per rank.'
  },

  // ==================== RANGER ====================
  // Branch 1: Marksman (Piercing Shot)
  {
    id: 'rg_pierce_mastery',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 0,
    kind: 'mastery',
    name: 'Piercing Shot Mastery',
    icon: 'arrow',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'ranger_piercing_shot',
    description: '+10% Piercing Shot dmg, +4% crit, and -4% cooldown per rank.'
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
    description: 'Rune: +3.0 tile range, +25% speed, and +20% bonus Crit Chance on Piercing Shot.'
  },
  {
    id: 'rg_mut_pierce_ricochet',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 1,
    kind: 'mutator',
    name: 'Splinterburst',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_pierce_mut',
    spellId: 'ranger_piercing_shot',
    description: 'Rune: Piercing Shot bursts a 1.8-tile thorn blast around every foe pierced.'
  },
  {
    id: 'rg_pass_deadeye',
    classId: 'ranger',
    branchId: 'rg_marksman',
    tier: 2,
    kind: 'passive',
    name: 'Deadeye Sight',
    icon: 'bow',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +5 Attack Power and +4% Crit Chance per rank.'
  },

  // Branch 2: Tempest (Arrow Volley)
  {
    id: 'rg_volley_mastery',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 0,
    kind: 'mastery',
    name: 'Arrow Volley Mastery',
    icon: 'volley',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'ranger_volley',
    description: '+10% Arrow Volley damage and -4% cooldown per rank.'
  },
  {
    id: 'rg_mut_volley_seven',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 1,
    kind: 'mutator',
    name: '7-Arrow Storm',
    icon: 'volley',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_volley_mut',
    spellId: 'ranger_volley',
    description: 'Rune: Expands Arrow Volley from 5 arrows to a sweeping 7-arrow fan.'
  },
  {
    id: 'rg_mut_volley_pierce',
    classId: 'ranger',
    branchId: 'rg_tempest',
    tier: 1,
    kind: 'mutator',
    name: 'Focused Hail',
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
    name: 'Quicksilver Draw',
    icon: 'boots',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +6% Attack Speed and +4% Move Speed per rank.'
  },

  // Branch 3: Wildcraft (Dodge Roll)
  {
    id: 'rg_roll_mastery',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 0,
    kind: 'mastery',
    name: 'Dodge Roll Mastery',
    icon: 'feather',
    maxRank: 5,
    reqBranchPoints: 0,
    spellId: 'ranger_dodge_roll',
    description: '+0.25 tile roll distance, +50ms i-frames, and -6% cooldown per rank.'
  },
  {
    id: 'rg_mut_roll_ambush',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 1,
    kind: 'mutator',
    name: 'Ambush Reload',
    icon: 'arrow',
    maxRank: 1,
    reqBranchPoints: 1,
    exclusiveGroup: 'rg_roll_mut',
    spellId: 'ranger_dodge_roll',
    description: 'Rune: Rolling grants +30% Crit & +16 ATK for 4s and trims Piercing Shot CD by 1.5s.'
  },
  {
    id: 'rg_mut_roll_caltrops',
    classId: 'ranger',
    branchId: 'rg_wildcraft',
    tier: 1,
    kind: 'mutator',
    name: 'Thorn Caltrops',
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
    name: "Predator's Vigor",
    icon: 'leaf',
    maxRank: 3,
    reqBranchPoints: 2,
    description: 'Passive: +4% Life Leech on Crits and +22 Max HP per rank.'
  }
];

export const SKILL_NODE_MAP: Record<string, SkillNodeDef> = Object.fromEntries(
  SKILL_TREE_NODES.map((n) => [n.id, n])
);

export function getSkillBranchesForClass(classId: ClassId): SkillBranchMeta[] {
  return SKILL_BRANCHES.filter((b) => b.classId === classId);
}

export function getSkillNodesForClass(classId: ClassId): SkillNodeDef[] {
  return SKILL_TREE_NODES.filter((n) => n.classId === classId);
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

export function getTotalEarnedSp(level: number): number {
  return STARTING_SP + Math.max(0, Math.floor(level) - 1) * SP_PER_LEVEL;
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

export function getBranchPointsSpent(player: Pick<PlayerState, 'skillRanks'>, branchId: string): number {
  let sum = 0;
  for (const node of SKILL_TREE_NODES) {
    if (node.branchId === branchId) {
      sum += getSkillRank(player, node.id);
    }
  }
  return sum;
}

export function canAllocateSkillNode(
  player: Pick<PlayerState, 'classId' | 'skillRanks' | 'unspentSp'>,
  nodeId: string
): { ok: boolean; reason?: string } {
  const node = SKILL_NODE_MAP[nodeId];
  if (!node) return { ok: false, reason: 'Unknown ability node.' };
  if (node.classId !== player.classId) return { ok: false, reason: 'This upgrade belongs to another class.' };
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
  player: Pick<PlayerState, 'classId' | 'skillRanks' | 'subClass'>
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

  // Knight passives
  const titan = getSkillRank(player, 'kn_pass_titan');
  if (titan > 0) {
    mods.attackFlat += titan * 5;
    mods.maxHpFlat += titan * 25;
  }
  const ironwall = getSkillRank(player, 'kn_pass_ironwall');
  if (ironwall > 0) {
    mods.defenseFlat += ironwall * 5;
    mods.maxHpFlat += ironwall * 30;
  }
  const crusader = getSkillRank(player, 'kn_pass_crusader');
  if (crusader > 0) {
    mods.critFlat += crusader * 4;
    mods.speedFlat += crusader * 5;
  }

  // Wizard passives
  const spellweave = getSkillRank(player, 'wz_pass_spellweave');
  if (spellweave > 0) {
    mods.magicFlat += spellweave * 6;
    mods.critFlat += spellweave * 3;
  }
  const manafont = getSkillRank(player, 'wz_pass_manafont');
  if (manafont > 0) {
    mods.maxMpFlat += manafont * 35;
    mods.cooldownReduction += manafont * 0.04;
  }
  const astral = getSkillRank(player, 'wz_pass_astral');
  if (astral > 0) {
    mods.critDamageBonus += astral * 0.12;
    mods.moveSpeedBonus += astral * 0.04;
  }

  // Ranger passives
  const deadeye = getSkillRank(player, 'rg_pass_deadeye');
  if (deadeye > 0) {
    mods.attackFlat += deadeye * 5;
    mods.critFlat += deadeye * 4;
  }
  const quiver = getSkillRank(player, 'rg_pass_quiver');
  if (quiver > 0) {
    mods.speedFlat += quiver * 6;
    mods.moveSpeedBonus += quiver * 0.04;
  }
  const predator = getSkillRank(player, 'rg_pass_predator');
  if (predator > 0) {
    mods.lifeLeechOnCrit += predator * 0.04;
    mods.maxHpFlat += predator * 22;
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

  mods.cooldownReduction = Math.min(0.45, Math.max(0, mods.cooldownReduction));
  return mods;
}
